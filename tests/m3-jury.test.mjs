import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CASES,EVIDENCE,TOTAL,editDraft,fieldId,normalizeDraft,progress} from '../js/m3-jury.mjs';
import {createJurySession} from '../js/m3-jury-session.mjs';
import {juryGrade} from '../scripts/m3-jury-grade.mjs';
import {itineraryState} from '../js/m3-itinerary.mjs';

function fixture() {
  return Object.fromEntries(CASES.flatMap((item,i)=>[
    [fieldId(item,'verdict'),i%2?'gezurra':'egia'],
    [fieldId(item,'argument'),item.arguments[i%item.arguments.length][0]],
    [fieldId(item,'evidence'),item.evidence.slice(0,item.count)],
  ]));
}

test('six cases render eighteen units with the prescribed source pages and exact evidence counts',()=>{
  assert.equal(TOTAL,18);
  assert.deepEqual(CASES.map(item=>item.count),[2,3,1,2,2,1]);
  assert.equal(Object.keys(EVIDENCE).length,12);
  assert.deepEqual([...new Set(Object.values(EVIDENCE).map(item=>item.page))],[18,19,20,21,22]);
  const item=CASES[0];
  let draft=editDraft({},item,'evidence',item.evidence[0]);
  assert.equal(progress(draft),0);
  draft=editDraft(draft,item,'evidence',item.evidence[1]);
  assert.equal(progress(draft),1);
  assert.equal(editDraft(draft,item,'evidence',item.evidence[2]),draft);
  draft=editDraft(draft,item,'evidence',item.evidence[0]);
  assert.equal(progress(draft),0);
  assert.deepEqual(normalizeDraft({j1_evidence:['E18','E18','E99']}),{j1_evidence:['E18']});
});

test('global grading checks every case, accepts reordered sets and rejects extras and duplicates',()=>{
  const key=fixture(), grade=juryGrade(key);
  assert.equal(grade(key),true);
  for (const item of CASES) {
    const v=fieldId(item,'verdict'), a=fieldId(item,'argument'), e=fieldId(item,'evidence');
    assert.equal(grade({...key,[v]:key[v]==='egia'?'gezurra':'egia'}),false);
    assert.equal(grade({...key,[a]:item.arguments.find(([id])=>id!==key[a])[0]}),false);
    assert.equal(grade({...key,[e]:[...key[e]].reverse()}),true);
    assert.equal(grade({...key,[e]:[...key[e].slice(1),item.evidence.find(id=>!key[e].includes(id))]}),false);
    assert.equal(grade({...key,[e]:[...key[e],key[e][0]]}),false);
    assert.equal(grade({...key,[e]:key[e].slice(1)}),false);
  }
  assert.equal(grade({...key,team_id:'forged'}),false);
  assert.throws(()=>juryGrade({}));
});

test('teacher preview never calls the team adapter and only accepts preview confirmations once',async()=>{
  let writes=0, calls=0;
  const session=createJurySession({preview:true,transport:{
    load(){writes++;}, save(){writes++;},
    async verify() {
      calls++;
      return {status:'approved',receipt:{scope:calls===1?'mission':'preview',rooms:[1,2,3,4,5,6],completedAt:'2026-11-28T15:00:00.000Z'}};
    },
  }});
  await session.load();
  assert.equal(await session.submit(),'incomplete');
  session.edit(fixture());
  session.reset();
  assert.equal(progress(session.state.draft),0);
  session.undo();
  assert.equal(progress(session.state.draft),18);
  assert.equal(await session.submit(),'unavailable');
  const first=session.submit(), repeated=session.submit();
  assert.equal(first,repeated);
  assert.equal(await first,'approved');
  assert.equal(await session.submit(),'approved');
  assert.equal(calls,2);
  assert.equal(writes,0);
});

test('team drafts survive a disconnect, merge independent edits, and ask about conflicts',async()=>{
  let server={status:'saved',revision:0,draft:{}}, online=true, cache;
  const transport={
    async load(){if (!online) throw Error('offline'); return server;},
    async save(data){
      if (!online) throw Error('offline');
      if (data.revision!==server.revision) return {...server,status:'conflict'};
      server={status:'saved',revision:data.revision+1,draft:data.draft};
      return server;
    },
  };
  const pending={read:()=>cache,write:value=>{cache=value;},clear:()=>{cache=undefined;}};
  let session=createJurySession({transport,pending});
  await session.load();
  session.edit({j1_verdict:'egia'});
  online=false;
  assert.equal(await session.flush(),false);
  assert.equal(session.state.save,'error');
  session=createJurySession({transport,pending});
  await session.load();
  assert.equal(session.state.draft.j1_verdict,'egia');
  online=true;
  server={status:'saved',revision:1,draft:{j2_verdict:'gezurra'}};
  assert.equal(await session.flush(),true);
  assert.deepEqual(server.draft,{j1_verdict:'egia',j2_verdict:'gezurra'});
  assert.equal(cache,undefined);
  session.edit({...session.state.draft,j3_verdict:'egia'});
  server={status:'saved',revision:3,draft:{...server.draft,j3_verdict:'gezurra'}};
  assert.equal(await session.flush(),false);
  assert.equal(session.state.save,'conflict');
  assert.deepEqual(session.state.conflict.keys,['j3_verdict']);
  session.resolve('remote');
  await session.flush();
  assert.equal(session.state.draft.j3_verdict,'gezurra');
  assert.equal(session.state.save,'confirmed');
});

test('room six remains unavailable unless the host explicitly enables it',()=>{
  assert.equal(itineraryState(1,false,false,true,{cinemaDone:true}).rooms[5].available,false);
  const last=itineraryState(6,false,false,true,{juryAvailable:true}).rooms[5];
  assert.equal(last.current,true);
  assert.equal(last.available,true);
  assert.equal(last.complete,false);
});
