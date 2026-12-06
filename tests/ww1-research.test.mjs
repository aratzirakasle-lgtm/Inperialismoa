import test from "node:test";
import assert from "node:assert/strict";
import {DOCUMENTS,OPTIONS,ANSWERS,emptyResearch,cleanResearch,moveResearch,researchReady,verifyResearch} from "../js/ww1-research-logic.mjs";
test("strict PDF-derived exercise, four distinct documents and three distinct consequences",()=>{
 assert.equal(DOCUMENTS.length,4);assert.equal(OPTIONS.length,3);
 assert.equal(verifyResearch(ANSWERS),true);assert.equal(researchReady(emptyResearch()),false);
 assert.equal(verifyResearch({...ANSWERS,chrono:["industria","lurraldeak","errebantxismoa","bateratzea"]}),false);
 assert.equal(verifyResearch({...ANSWERS,chain:["lehia","mendekua","potentzia"]}),false);
 assert.equal(researchReady({chrono:["bateratzea","lurraldeak","lurraldeak","industria"],chain:ANSWERS.chain}),false);
});
test("reject cross-pool moves, swap occupied slots, remove and sanitize",()=>{
 let s=moveResearch(emptyResearch(),"chrono","mendekua",0);assert.deepEqual(s,emptyResearch());
 s=moveResearch(s,"chrono","bateratzea",0);s=moveResearch(s,"chrono","lurraldeak",1);
 s=moveResearch(s,"chrono","bateratzea",1);assert.deepEqual(s.chrono.slice(0,2),["lurraldeak","bateratzea"]);
 s=moveResearch(s,"chrono","bateratzea",-1);assert.equal(s.chrono[1],null);
 assert.deepEqual(cleanResearch({chrono:["industria","industria","bogus"],chain:["mendekua","bateratzea"]}),{chrono:["industria",null,null,null],chain:["mendekua",null,null]});
});
