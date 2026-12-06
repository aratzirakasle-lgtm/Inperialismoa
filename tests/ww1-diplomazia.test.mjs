import test from "node:test";import assert from "node:assert/strict";
import {CARDS,emptyState,cleanState,moveCard,removeCard,isReady,verifyState} from "../js/ww1-diplomazia-logic.mjs";
const correct={realpolitik:["balkanak","oreka","isolatu"],weltpolitik:["oldarkorra","koloniak","nagusitasuna"],dates:["tronua","dimisioa"]};
test("any order within a policy is accepted, dates require correct matching",()=>{
 assert.equal(CARDS.length,8);assert.equal(verifyState(correct),true);assert.equal(verifyState({...correct,dates:["dimisioa","tronua"]}),false);
 assert.equal(verifyState({...correct,realpolitik:["balkanak","oreka","koloniak"],weltpolitik:["oldarkorra","isolatu","nagusitasuna"]}),false);
 assert.equal(isReady(emptyState()),false);assert.equal(isReady({...correct,realpolitik:["oreka","oreka","isolatu"]}),false);
});
test("moves validate pools, swap, remove, and sanitize corrupted state",()=>{
 let s=moveCard(correct,"weltpolitik",0,"balkanak");assert.equal(s.realpolitik[0],"oldarkorra");assert.equal(s.weltpolitik[0],"balkanak");assert.equal(verifyState(s),false);
 assert.deepEqual(moveCard(s,"dates",0,"oreka"),s);assert.deepEqual(moveCard(s,"realpolitik",0,"tronua"),s);
 assert.deepEqual(moveCard(s,"unknown",0,"oreka"),s);assert.deepEqual(moveCard(s,"realpolitik",9,"oreka"),s);
 s=moveCard(s,"realpolitik",0,"balkanak");assert.equal(verifyState(s),true);
 assert.equal(removeCard(s,"tronua").dates[0],null);
 assert.deepEqual(cleanState({realpolitik:["oreka","oreka","dimisioa"],dates:["tronua","oreka"]}),{realpolitik:["oreka",null,null],weltpolitik:[null,null,null],dates:["tronua",null]});
});
