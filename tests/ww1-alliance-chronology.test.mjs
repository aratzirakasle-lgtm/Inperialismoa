import test from "node:test";import assert from "node:assert/strict";
import {TREATIES,YEARS,SOURCE_ORDER,emptyState,cleanState,move,remove,ready,verify} from "../js/ww1-alliance-chronology-logic.mjs";
const correct=TREATIES.map(t=>t.id);
test("exact PDF sequence, with the printed date 1887",()=>{
 assert.deepEqual(YEARS,[1873,1879,1887,1892,1904,1907]);assert.equal(verify(correct),true);
 assert.equal(verify(SOURCE_ORDER),false);assert.equal(new Set(SOURCE_ORDER).size,6);
 assert.equal(ready(emptyState()),false);assert.equal(verify(move(correct,1,"enperadoreak")),false);
});
test("swap, remove, reject invalid moves and duplicates",()=>{
 const wrong=move(correct,1,"enperadoreak");assert.deepEqual(wrong.slice(0,2),["bikoitza","enperadoreak"]);
 assert.equal(verify(move(wrong,0,"enperadoreak")),true);assert.deepEqual(move(wrong,10,"enperadoreak"),wrong);
 assert.deepEqual(move(wrong,0,"unknown"),wrong);assert.equal(remove(correct,"anglo")[5],null);
 assert.deepEqual(cleanState(["cordiale","cordiale","bogus"]),["cordiale",null,null,null,null,null]);
});
