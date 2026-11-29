import test from 'node:test';
import assert from 'node:assert/strict';
import {CASES} from '../js/m3-jury.mjs';
import {createJurySession} from '../js/m3-jury-session.mjs';
const draft=()=>Object.fromEntries(CASES.flatMap(c=>[
 [c.id+'_verdict','egia'],[c.id+'_evidence',c.evidence.slice(0,c.count).sort()],[c.id+'_argument',c.arguments[0][0]]
]));
test('conflict during verification adopts confirmed revision and never retries automatically',async()=>{
 const original=draft(),remote={...original,j1_verdict:'gezurra'};
 let checks=0;
 const session=createJurySession({transport:{
  load:async()=>({status:'loaded',revision:1,draft:original}),
  save:async()=>{throw Error('unexpected save')},
  verify:async()=>{checks++;return {status:'conflict',revision:2,draft:remote}}
 }});
 await session.load();
 assert.equal(await session.submit(),'save-error');
 assert.equal(session.state.draft.j1_verdict,'gezurra');
 assert.equal(session.state.receipt,null);
 assert.equal(checks,1);
});
test('refresh applies teammate updates without writing them back',async()=>{
 let current={status:'loaded',revision:0,draft:{}},writes=0;
 const session=createJurySession({transport:{
  load:async()=>current,
  save:async()=>{writes++;throw Error('unexpected save')}
 }});
 await session.load();
 current={status:'loaded',revision:1,draft:{j1_verdict:'egia'}};
 assert.equal(await session.refresh(),true);
 assert.equal(session.state.draft.j1_verdict,'egia');
 assert.equal(writes,0);
});
test('a stale refresh must not undo a confirmed draft',async()=>{
 let current={status:'loaded',revision:2,draft:{j1_verdict:'egia'}};
 const session=createJurySession({transport:{load:async()=>current}});
 await session.load();
 current={status:'loaded',revision:1,draft:{j1_verdict:'gezurra'}};
 assert.equal(await session.refresh(),false);
 assert.equal(session.state.draft.j1_verdict,'egia');
});
