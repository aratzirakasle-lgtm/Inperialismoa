import test from 'node:test';
import {validWarMission2Draft,createWarMission2DraftStore} from '../js/ww1-m2-draft-store.mjs';

function blankE1() {
  return {step:0,a:[[null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]],passed:[false,false,false,false],causalPassed:false,review:[[null,null],[null,null],[null,null]]};
}

function blankE2() {
  return {page:0,map:[null,null,null,null],order:['loss','fr','de','ru'],links:{},report:null,passed:[false,false,false]};
}

function blankBook() {
  return {done:0,answers:[4,4,4,5,4,4,5,4,3,5,4,4].map(n=>Array(n).fill(null))};
}

function check(condition,label) { if (!condition) throw new Error(label); }

async function rejects(fn,label) {
  let rejected=false;try{await fn()}catch{rejected=true}
  check(rejected,label);
}

async function testShape(){
  for(const [section,state] of [[1,blankE1()],[2,blankE2()],[3,blankBook()]]) {
    check(validWarMission2Draft(section,state),'Blank state '+section);
    check(!validWarMission2Draft(section,{...state,note:'private'}),'Reject free text field '+section);
    check(!validWarMission2Draft(section,{...state,student_id:'private'}),'Reject unrelated field '+section);
  }
  const a=blankE1();a.a[0][0]='both';a.review[0]=[2,'D'];check(validWarMission2Draft(1,a),'Allow provisional wrong choices');
  a.a[0][1]='free text';check(!validWarMission2Draft(1,a),'Reject arbitrary card');
  const b=blankE2();b.links.fr='';check(validWarMission2Draft(2,b),'Allow cleared link');b.links.other='fr';check(!validWarMission2Draft(2,b),'Reject unknown link key');
  const c=blankBook();c.answers[9][3]=2;check(!validWarMission2Draft(3,c),'Reject invalid choice range');c.answers[9][3]=null;c.answers[0].pop();check(!validWarMission2Draft(3,c),'Reject wrong tuple size');
  check(!validWarMission2Draft(4,blankBook()),'Reject unknown section');
}

async function testPreview(){
  const client={from(){throw new Error('unexpected read')},rpc(){throw new Error('unexpected write')}};
  for(const options of [{preview:true,enabled:true},{enabled:false},{}]){
    const store=createWarMission2DraftStore({client,teamId:'team',...options});
    check((await store.load()).status==='disabled','No preview read');
    check((await store.save(1,blankE1(),0)).status==='disabled','No preview write');
  }
}

async function testStore(){
  const calls=[];let current=null;
  const client={
    from(table){
      calls.push(['from',table]);
      return {select(fields){calls.push(['select',fields]);return {async eq(field,team){
        calls.push(['eq',field,team]);return {data:current?[{section:1,...current}]:[],error:null};
      }}}};
    },
    async rpc(name,args){
      calls.push(['rpc',name,args]);
      const old=current?.revision??0;
      if(args.p_expected_revision!==old)return {data:{status:'conflict',format_version:1,revision:old,state:current?.state??null},error:null};
      current={format_version:1,revision:old+1,state:args.p_state};
      return {data:{status:'saved',...current},error:null};
    }
  };
  const first=createWarMission2DraftStore({client,teamId:'team-a',enabled:true});
  check(Object.keys((await first.load()).drafts).length===0,'Empty initial state');
  const state=blankE1();state.a[0][0]='both';
  check((await first.save(1,state,0)).revision===1,'Initial revision');
  check(calls.at(-1)[1]==='ww1_m2_save_draft','Correct RPC name');
  check(calls.at(-1)[2].p_team_id==='team-a','Bind expected team');
  state.a[0][0]='fra';
  check(current.state.a[0][0]==='both','Snapshot not mutable');
  const other=createWarMission2DraftStore({client,teamId:'team-a',enabled:true});
  const restored=(await other.load()).drafts[1];
  check(restored.revision===1&&restored.state.a[0][0]==='both','Restore on another session');
  const conflict=await other.save(1,state,0);
  check(conflict.status==='conflict'&&conflict.revision===1&&current.state.a[0][0]==='both','Reject outdated revision');
  check((await other.save(1,state,1)).revision===2,'Write on current revision');
  const count=calls.length;
  await rejects(()=>first.save(1,{...state,note:'private'},2),'Reject invalid input');
  await rejects(()=>first.save(1,state,-1),'Reject negative revision');
  check(calls.length===count,'No RPC for invalid data');
  check(calls.some(c=>c[0]==='eq'&&c[1]==='team_id'&&c[2]==='team-a'),'Read scoped to team');
}

async function testErrors(){
  const client={from(){return {select(){return {async eq(){return {data:null,error:new Error('offline')}}}}}},async rpc(){return {data:null,error:new Error('offline')}}};
  const store=createWarMission2DraftStore({client,teamId:'team',enabled:true});
  await rejects(()=>store.load(),'Surface read error');
  await rejects(()=>store.save(1,blankE1(),0),'Surface write error');
  client.rpc=async()=>({data:{status:'completed'},error:null});
  check((await store.save(1,blankE1(),0)).status==='completed','Respect official completion');
  client.rpc=async()=>({data:{status:'saved',format_version:1,revision:99,state:blankE1()},error:null});
  await rejects(()=>store.save(1,blankE1(),0),'Reject wrong saved revision');
}

test('testShape',testShape);
test('testPreview',testPreview);
test('testStore',testStore);
test('testErrors',testErrors);
