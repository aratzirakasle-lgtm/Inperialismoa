import test from "node:test";
import assert from "node:assert/strict";
import {singleFlight,confirmReset} from "../js/ww1-m1-flow.mjs";
import {readFileSync} from "node:fs";
test("Concurrent registration calls share one request and can retry after rejection",async()=>{
 let calls=0,resolve,reject;
 const register=singleFlight(()=>{calls++;return new Promise((ok,no)=>{resolve=ok;reject=no})});
 const a=register(),b=register();assert.equal(a,b);
 await Promise.resolve();assert.equal(calls,1);resolve("stamp");assert.equal(await a,"stamp");
 const c=register();await Promise.resolve();assert.equal(calls,2);reject(Error("network"));await assert.rejects(c,/network/);
 const d=register();await Promise.resolve();assert.equal(calls,3);resolve("stamp");assert.equal(await d,"stamp");
});
test("Explicit confirmation protects passed work without interrupting preview",()=>{
 const original=globalThis.confirm;let calls=0;
 try{globalThis.confirm=()=>{calls++;return false};
  assert.equal(confirmReset(false,false),true);assert.equal(confirmReset(true,true),true);assert.equal(calls,0);
  assert.equal(confirmReset(true,false),false);assert.equal(calls,1);
 }finally{if(original===undefined)delete globalThis.confirm;else globalThis.confirm=original}
});
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("WW1 grading shows a global retry message and does not expose per-answer grading",()=>{
 for(const path of ["js/ww1-album-ui.mjs","js/ww1-diplomacy-preview.mjs","js/ww1-alliance-preview.mjs","js/ww1-alliance-chronology-preview.mjs","js/ww1-crisis-preview.mjs","js/ww1-bosnia-preview.mjs","js/ww1-balkan-preview.mjs","js/ww1-reflection.mjs","js/ww1-sarajevo-preview.mjs","sarajevoko-telegrama-kronologia.html","mobilizazio-agindua.html"]){
  const source=read(path);
  assert.match(source,/Berrikusi erantzun guztiak eta saiatu berriro/,path);
  assert.doesNotMatch(source,/\.dataset\.result\s*=|\.setAttribute\(["']aria-invalid["'],|\b(?:wrong|incorrect)\.length\s*\+/,path);
 }
});
