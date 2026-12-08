import test from "node:test";
import assert from "node:assert/strict";
import {CARDS,ORDER,ANSWER,empty,clean,place,remove,ready,verify} from "../js/ww1-reflection-logic.mjs";
test("Question 10 requires all three historical relationships",()=>{
 assert.equal(ORDER.length,6);assert.equal(new Set(ORDER).size,6);
 assert.ok(ORDER.every(id=>CARDS[id]));
 assert.equal(ready(empty()),false);assert.equal(verify(empty()),false);
 assert.equal(ready(ANSWER),true);assert.equal(verify(ANSWER),true);
 assert.equal(verify(["berriak","tradizionalak","gatazka"]),false);
 assert.equal(verify(["tradizionalak","berriak","bakea"]),false);
});
test("Invalid and duplicate cards cannot be restored",()=>{
 assert.deepEqual(clean(["tradizionalak","tradizionalak","invalid"]),["tradizionalak",null,null]);
 assert.deepEqual(clean(null),empty());
 assert.equal(ready(["tradizionalak","tradizionalak","gatazka"]),false);
});
test("Cards can be placed, replaced and removed",()=>{
 let s=place(empty(),"bakea",2);s=place(s,"tradizionalak",0);s=place(s,"berriak",1);
 assert.equal(ready(s),true);assert.equal(verify(s),false);
 s=place(s,"gatazka",2);assert.equal(verify(s),true);
 s=remove(s,1);assert.equal(ready(s),false);
 assert.deepEqual(place(s,"unknown",1),s);
 assert.deepEqual(place(s,"berriak",3),s);
});
