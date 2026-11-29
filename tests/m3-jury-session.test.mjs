import test from 'node:test';
import assert from 'node:assert/strict';
import {createJurySession} from '../js/m3-jury-session.mjs';
import {CASES,fieldId,TOTAL,progress} from '../js/m3-jury.mjs';
const full=Object.fromEntries(CASES.flatMap(c=>[[fieldId(c,'verdict'),'egia'],[fieldId(c,'argument'),c.arguments[0][0]],[fieldId(c,'evidence'),[c.evidence[0]]]]));
test('a filled preview is not a verified mission or passport award',async()=>{
 const s=createJurySession({preview:true});
 assert.equal(s.canVerify(),false);assert.equal(await s.submit(),'incomplete');
 s.edit(full);assert.equal(progress(s.state.draft),TOTAL);
 assert.equal(await s.submit(),'unavailable');assert.equal(s.state.receipt,null);
});
test('a verification denial or malformed approval cannot produce a receipt',async()=>{
 let response={status:'rejected'};
 const s=createJurySession({preview:true,transport:{verify:async()=>response}});
 s.edit(full);assert.equal(s.canVerify(),true);assert.equal(await s.submit(),'rejected');
 response={status:'approved',receipt:{scope:'mission',rooms:[1,2,3,4,5,6],completedAt:'2026-11-29T18:00:00Z'}};
 assert.equal(await s.submit(),'unavailable');assert.equal(s.state.receipt,null);
 response={status:'approved',receipt:{scope:'preview',rooms:[1,2,3,4,5],completedAt:'2026-11-29T18:00:00Z'}};
 assert.equal(await s.submit(),'unavailable');assert.equal(s.state.receipt,null);
});
test('a valid authorized preview receipt is not a real mission receipt',async()=>{
 const receipt={scope:'preview',rooms:[1,2,3,4,5,6],completedAt:'2026-11-29T18:00:00Z'};
 const s=createJurySession({preview:true,transport:{verify:async()=>({status:'approved',receipt})}});
 s.edit(full);assert.equal(await s.submit(),'approved');assert.equal(s.state.receipt.scope,'preview');
 s.reset();assert.equal(progress(s.state.draft),TOTAL);
});
