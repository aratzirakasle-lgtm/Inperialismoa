import test from "node:test";import assert from "node:assert/strict";
import {COUNTRIES,emptyState,cleanState,move,remove,ready,verify} from "../js/ww1-alliance-logic.mjs";
const correct={aliantza:["italia","alemania","austria"],entente:["errusia","frantzia","britainia"]};
test("prewar alliances, any order, complete and unique",()=>{
 assert.equal(COUNTRIES.length,6);assert.equal(verify(correct),true);assert.equal(verify({...correct,aliantza:["austria","italia","alemania"]}),true);
 assert.equal(ready(emptyState()),false);assert.equal(verify({...correct,aliantza:["italia","alemania","alemania"]}),false);
 assert.equal(verify(move(correct,"entente",0,"italia")),false);
});
test("moving cards swaps and prevents invalid placement or duplicates",()=>{
 const wrong=move(correct,"entente",0,"italia");assert.equal(wrong.aliantza[0],"errusia");assert.equal(wrong.entente[0],"italia");
 assert.equal(verify(move(wrong,"aliantza",0,"italia")),true);
 assert.deepEqual(move(wrong,"unknown",0,"italia"),wrong);assert.deepEqual(move(wrong,"aliantza",8,"italia"),wrong);assert.deepEqual(move(wrong,"aliantza",0,"unknown"),wrong);
 assert.equal(remove(correct,"italia").aliantza[0],null);
 assert.deepEqual(cleanState({aliantza:["italia","italia","x"],entente:["italia","frantzia"]}),{aliantza:["italia",null,null],entente:[null,"frantzia",null]});
});
