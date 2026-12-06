import test from "node:test";import assert from "node:assert/strict";
import {emptyState,cleanState,choose,place,unplace,ready,verify,statement} from "../js/ww1-crisis-1906-logic.mjs";
const right={actor:"gilen",action:"independentzia",event:"algeciras",placed:true};
test("three answers match the PDF, no premature verification",()=>{
 assert.equal(verify(right),true);assert.equal(verify({...right,actor:"austria"}),false);
 assert.equal(verify({...right,action:"anexioa"}),false);assert.equal(verify({...right,event:"ekialdea"}),false);
 assert.equal(ready(emptyState()),false);assert.equal(ready(unplace(right)),false);
 assert.equal(statement(right),"Gilen II.ak Marokoren independentzia aldarrikatu zuen.");
});
test("editing a placed sentence requires replacing it; invalid saved values are removed",()=>{
 const s=choose(right,"actor","liga");assert.equal(s.placed,false);assert.equal(ready(s),false);
 assert.equal(place(s).placed,true);assert.equal(verify(place(s)),false);
 assert.equal(verify(place(choose(s,"actor","gilen"))),true);
 assert.equal(choose(right,"event","ekialdea").placed,true);
 assert.deepEqual(cleanState({actor:"?",action:"?",event:"?",placed:true}),emptyState());
 assert.deepEqual(choose(right,"unknown","gilen"),right);
});
