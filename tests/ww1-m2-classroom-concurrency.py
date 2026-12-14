"""ONLY run after the WW1 fixture in the disposable CI database.
30 synthetic student identities; real PostgreSQL connections and transactions.
No Supabase endpoint, service credentials, or real pupils.
"""
import concurrent.futures as cf
import json
import os
import pathlib
import subprocess
import threading
import time
import uuid

assert os.environ.get("WW1_FIXTURE_ONLY") == "1"
CMD = ["psql", "-X", "-qAt", "-h", "127.0.0.1", "-p", "5432", "-U", "postgres", "-d", "ww1_fixture", "-v", "ON_ERROR_STOP=1"]
def check(ok, label):
    if not ok:
        raise AssertionError(label)
    print("CLASSROOM_PASS " + label, flush=True)
def sql(q, uid=None, deny=False, app="ww1-classroom"):
    if uid:
        q = "BEGIN; SET LOCAL ROLE authenticated; SET LOCAL test.uid TO '%s'; %s; COMMIT;" % (uid, q)
    r = subprocess.run(CMD, input="\\set VERBOSITY verbose\n" + q + "\n", text=True,
                       capture_output=True, timeout=30, env={**os.environ,"PGAPPNAME":app})
    if deny:
        assert r.returncode != 0 and "42501" in r.stderr, (r.returncode,r.stdout,r.stderr)
        return "denied"
    assert r.returncode == 0, (q[:300],r.stderr)
    return r.stdout.strip()
def quoted(x): return "'" + x.replace("'","''") + "'"
def js(x): return quoted(json.dumps(x,separators=(",",":"))) + "::jsonb"
def uid(kind,n): return str(uuid.UUID("70000000-0000-4000-8000-%012d" % (kind*1000+n)))
teachers=["20000000-0000-4000-8000-000000000003","20000000-0000-4000-8000-000000000004"]
classes=[uid(1,i+1) for i in range(2)]
teams=[uid(2,i+1) for i in range(10)]
students=[(uid(3,3*t+s+1),t,s) for t in range(10) for s in range(3)]
check(sql("SELECT current_database()")=="ww1_fixture","disposable database identified")
setup=[]
for i,c in enumerate(classes):
    setup.append("INSERT INTO public.classes(id,teacher_id,access_open) VALUES('%s','%s',true)"%(c,teachers[i]))
for t,team in enumerate(teams):
    setup.append("INSERT INTO public.teams(id,class_id) VALUES('%s','%s')"%(team,classes[t//5]))
for user,t,s in students:
    setup.append("INSERT INTO public.profiles(id,team_id,role) VALUES('%s','%s','student')"%(user,teams[t]))
# Replace only the fixture ownership helper; real deployment helper is not touched.
setup.append("""CREATE OR REPLACE FUNCTION public.teacher_owns_team(p_team uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM public.teams t JOIN public.classes c ON c.id=t.class_id
 JOIN public.profiles p ON p.id=c.teacher_id
 WHERE t.id=p_team AND p.id=auth.uid() AND p.role='teacher') $$""")
sql(";\n".join(setup)+";")
check(sql("SELECT count(*) FROM public.profiles WHERE id::text LIKE '70000000-%'")=="30","30 fictional student accounts in ten teams")
for i in range(2):
    assert sql("SELECT public.ww1_m2_teacher_class_status('%s')"%classes[i],teachers[i])=="f"
assert sql("SELECT public.ww1_m2_teacher_set_access('%s',true)"%classes[0],teachers[0])=="t"
check(all(sql("SELECT public.ww1_m2_access_status()",u)==("t" if t<5 else "f") for u,t,s in students),"opening first class leaves second class closed")
sql("SELECT public.ww1_m2_teacher_set_access('%s',true)"%classes[1],teachers[0],deny=True)
assert sql("SELECT public.ww1_m2_teacher_set_access('%s',true)"%classes[1],teachers[1])=="t"
check(True,"foreign teacher cannot release another class")

def parallel(items, call):
    barrier=threading.Barrier(len(items),timeout=20)
    def worker(x):
        barrier.wait()
        return call(x)
    with cf.ThreadPoolExecutor(max_workers=len(items)) as pool:
        return list(pool.map(worker,items))

def draft(t,step,revision):
    state={"step":step,"a":[[None]*3,[None]*4,[None]*4,[None]*4],
           "passed":[False]*4,"causalPassed":False,"review":[[None,None] for _ in range(3)]}
    return "public.ww1_m2_save_draft('%s',1,1,%s,%d)"%(teams[t],js(state),revision)

def first_write(x):
    user,t,s=x
    # Hold a real transaction briefly to expose concurrent sessions.
    q="SELECT jsonb_build_object('pid',pg_backend_pid(),'reply',%s); SELECT pg_sleep(0.35)"%draft(t,s,0)
    return json.loads(sql(q,user).splitlines()[0])
r=parallel(students,first_write)
check(len(set(v["pid"] for v in r))==30,"30 distinct PostgreSQL backends submitted concurrent initial drafts")
winners=[]
for t in range(10):
    batch=r[3*t:3*t+3]
    assert sorted(x["reply"]["status"] for x in batch)==["conflict","conflict","saved"]
    assert all(x["reply"]["revision"]==1 for x in batch)
    winners.append(next(s for s,x in enumerate(batch) if x["reply"]["status"]=="saved"))
check(True,"10 successful initial drafts; 20 stale revisions rejected without overwrite")
retry=[students[3*t+((winners[t]+1)%3)] for t in range(10)]
r=parallel(retry,lambda x:json.loads(sql("SELECT "+draft(x[1],3,1),x[0])))
check(all(x["status"]=="saved" and x["revision"]==2 for x in r),"ten cooperative retries accepted at revision two")
check(all(sql("SELECT count(*) FROM public.ww1_mission2_team_drafts WHERE team_id='%s'"%teams[(t+1)%10],u)=="0" for u,t,s in students),"30 student sessions cannot read another team's draft")
sql("SELECT "+draft(1,0,2),students[0][0],deny=True)
check(True,"foreign draft write rejected")

# Each team has one incorrect signal delivered twice concurrently and one
# distinct successful signal, plus one separate technical event.
def observe(x):
    u,t,s=x
    e=uid(4,2*t+1+(s==2))
    kind="passed" if s==2 else "incorrect"
    return sql("SELECT public.ww1_m2_record_formative('%s','%s',1,1,'%s')"%(teams[t],e,kind),u)
r=parallel(students,observe)
check(all(sorted(r[3*t:3*t+3])==["accepted","accepted","duplicate"] for t in range(10)),"30 concurrent signals: 20 unique, ten duplicate deliveries")
for t in range(10):
    assert sql("SELECT public.ww1_m2_record_formative('%s','%s',1,0,'technical')"%(teams[t],uid(5,t+1)),students[t*3][0])=="accepted"
check(True,"ten technical incidents recorded separately from incorrect answers")

# Full six-exercise key comes from the actual grading proposal, not a second invented key.
source=pathlib.Path("supabase/ww1_mission2_grading_proposal.sql").read_text()
keys=json.loads(source.split("v_expected constant jsonb := '",1)[1].split("'::jsonb",1)[0])
assert len(keys)==6
target=[6,6,4,2,0,6,5,3,1,0]
def submit(x,exercise,answers):
    u,t,s=x
    return json.loads(sql("SELECT public.ww1_m2_submit_exercise('%s',%d,%s)"%(teams[t],exercise,js(answers)),u))
check(submit(students[0],2,keys[1])["status"]=="locked","exercise order enforced before first completion")
check(submit(students[0],1,{})["status"]=="rejected","incorrect official submission not completed")
for exercise in range(1,7):
    batch=[x for x in students if target[x[1]]>=exercise]
    results=parallel(batch,lambda x:submit(x,exercise,keys[exercise-1]))
    assert all(v["status"]=="completed" and v["exercise"]==exercise for v in results)
    assert all(v["attempt_count"]==(2 if x[1]==0 and exercise==1 else 1) for x,v in zip(batch,results))
    check(True,"exercise %d: %d simultaneous correct submissions converge idempotently"%(exercise,len(batch)))
check(sum(target)==33,"33 distinct official exercise completions expected")
def seal(x):
    u,t,s=x
    return sql("SELECT public.ww1_m2_confirm_seal('%s')"%teams[t],u)
r=parallel([x for x in students if x[1] in (0,5)],seal)
check(all(r) and len(set(r[:3]))==1 and len(set(r[3:]))==1,"six parallel seal requests create two stable official seals")
check(seal(students[6])=="","incomplete team cannot obtain seal")
# Team 1 intentionally has all six but no seal request.

# Real teacher concurrency: both tabs try to save revision zero.
q=lambda level: "SELECT public.ww1_m2_teacher_save_rubric('%s',1,'%s',0)"%(teams[0],level)
r=parallel(["developing","advanced"],lambda level:json.loads(sql(q(level),teachers[0])))
check(sorted(x["status"] for x in r)==["conflict","saved"],"two teacher sessions: one rubric save and one stale-revision conflict")
assert sql("SELECT public.ww1_m2_teacher_save_rubric('%s',1,'achieved',1)->>'status'"%teams[0],teachers[0])=="saved"
sql("SELECT * FROM public.ww1_m2_teacher_rubric('%s')"%teams[0],students[0][0],deny=True)
sql("SELECT * FROM public.ww1_m2_teacher_rubric('%s')"%teams[0],teachers[1],deny=True)
sql("SELECT * FROM public.ww1_m2_teacher_formative('%s')"%teams[0],teachers[1],deny=True)
sql("SELECT public.ww1_m2_teacher_save_rubric('%s',1,'initial',0)"%teams[0],students[0][0],deny=True)
check(True,"rubric and formative aggregates are unavailable to unauthorized sessions")

# Closing must serialize with an in-flight student write. A database-observed
# lock wait proves that closure did not merely happen in a serial Python loop.
writer=students[12]  # class A, team 4 (uncompleted, revision 2)
def holding_write():
    return sql("SELECT "+draft(writer[1],1,2)+"; SELECT pg_sleep(4)",writer[0],app="ww1-holding-write")
def close_class():
    return sql("SELECT public.ww1_m2_teacher_set_access('%s',false)"%classes[0],teachers[0],app="ww1-closing-class")
def wait_for(query,seconds=10):
    deadline=time.monotonic()+seconds
    while time.monotonic()<deadline:
        if sql(query)=="t": return True
        time.sleep(0.08)
    return False
with cf.ThreadPoolExecutor(max_workers=2) as pool:
    write=pool.submit(holding_write)
    assert wait_for("SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE application_name='ww1-holding-write' AND wait_event='PgSleep')")
    close=pool.submit(close_class)
    check(wait_for("SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE application_name='ww1-closing-class' AND wait_event_type='Lock')"),"database observed teacher closure waiting for student transaction lock")
    assert json.loads(write.result().splitlines()[0])["revision"]==3
    assert close.result()=="f"
sql("SELECT "+draft(writer[1],2,3),writer[0],deny=True)
sql("SELECT public.ww1_m2_submit_exercise('%s',1,%s)"%(teams[writer[1]],js(keys[0])),writer[0],deny=True)
sql("SELECT public.ww1_m2_record_formative('%s','%s',1,1,'incorrect')"%(teams[writer[1]],uid(6,1)),writer[0],deny=True)
sql("SELECT public.ww1_m2_confirm_seal('%s')"%teams[writer[1]],writer[0],deny=True)
sql("SELECT public.ww1_complete_mission2('[]')",writer[0],deny=True)
check(True,"after close all five official write paths reject new calls")
check(sql("SELECT public.ww1_m2_access_status()",students[15][0])=="t","closing class A does not close class B")
assert sql("SELECT public.ww1_m2_teacher_set_access('%s',true)"%classes[0],teachers[0])=="t"
check(json.loads(sql("SELECT "+draft(writer[1],2,3),writer[0]))["revision"]==4,"reopening resumes same draft revision without reset")
sql("UPDATE public.classes SET access_open=false WHERE id='%s'"%classes[0])
check(sql("SELECT public.ww1_m2_access_status()",writer[0])=="f","general class closure overrides mission release")
sql("SELECT "+draft(writer[1],3,4),writer[0],deny=True)
sql("UPDATE public.classes SET access_open=true WHERE id='%s'"%classes[0])
check(True,"general class guard enforced on writes")

# Build only authorized snapshots, using the real RLS tables/RPCs of the fixture.
def json_rows(query,u): return json.loads(sql("SELECT coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) FROM ("+query+") q",u))
snapshots=[]
all_ids=",".join(quoted(t)+"::uuid" for t in teams)
for i,u in enumerate(teachers):
    own=teams[i*5:i*5+5]
    progress=json_rows("SELECT team_id,exercise,attempt_count,last_attempt_at,completed_at FROM public.ww1_mission2_exercise_progress WHERE team_id IN ("+all_ids+")",u)
    drafts=json_rows("SELECT team_id,section,updated_at,revision FROM public.ww1_mission2_team_drafts WHERE team_id IN ("+all_ids+")",u)
    seals=json_rows("SELECT team_id,mission_id,completed_at FROM public.ww1_mission_completions WHERE mission_id=2 AND team_id IN ("+all_ids+")",u)
    observations=[]; assessments=[]
    for t in own:
        observations+=json_rows("SELECT * FROM public.ww1_m2_teacher_formative('%s')"%t,u)
        assessments+=json_rows("SELECT '%s' AS team_id,r.* FROM public.ww1_m2_teacher_rubric('%s') r"%(t,t),u)
    assert all(r["team_id"] in own for r in progress+drafts+seals+observations+assessments)
    assert len(drafts)==5 and len(seals)==1
    assert len(progress)==sum(target[i*5:i*5+5])
    assert sum(o["checks"] for o in observations)==10 and sum(o["incorrect"] for o in observations)==5
    assert sum(o["technical"] for o in observations)==5
    snapshots.append(dict(classes=[dict(id=classes[i],name="DBH 4"+("A" if i==0 else "B")+" ficticia")],
        teams=[dict(id=t,class_id=classes[i],name="Equipo ficticio "+str(i*5+j+1),members=[]) for j,t in enumerate(own)],
        progress=progress,drafts=drafts,seals=seals,observations=observations,assessments=assessments,
        known=dict(progress=True,drafts=True,seals=True,formative=True),expected=target[i*5:i*5+5]))
check(True,"teacher snapshots: only owned teams, 33 confirmed exercises, 2 seals, 20 checks, 10 incorrect, 10 technical")
check(snapshots[0]["assessments"][0]["level"]=="achieved" and snapshots[0]["assessments"][0]["revision"]==2 and not snapshots[1]["assessments"],"rubric revision and class isolation preserved")
pathlib.Path("/tmp/ww1-classroom-snapshots.json").write_text(json.dumps(snapshots),encoding="utf-8")
print("CLASSROOM_CONCURRENCY_OK",flush=True)
