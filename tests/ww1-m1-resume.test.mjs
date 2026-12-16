import test from "node:test";
import assert from "node:assert/strict";
import {resumeCheckpoint,CHECKPOINTS} from "../js/ww1-m1-resume.mjs";
import {ANSWERS} from "../js/ww1-research-logic.mjs";
import {TREATIES} from "../js/ww1-alliance-chronology-logic.mjs";
import {ANSWER} from "../js/ww1-reflection-logic.mjs";
import {QUESTIONS} from "../js/ww1-sarajevo-logic.mjs";
import {collectMission1,readDraft,writeDraft} from "../js/ww1-m1-storage.mjs";
const verified=state=>({state,passed:true});
const all=()=>({
 research:verified(ANSWERS),
 diplomacy:verified({realpolitik:["oreka","isolatu","balkanak"],weltpolitik:["koloniak","nagusitasuna","oldarkorra"],dates:["tronua","dimisioa"]}),
 alliances:verified({aliantza:["alemania","austria","italia"],entente:["britainia","frantzia","errusia"]}),
 treaties:verified(TREATIES.map(t=>t.id)),
 morocco:{...verified({actor:"gilen",action:"independentzia",event:"algeciras",placed:true}),extraPassed:true,extra:{iparra:"espainiarra",hedadura:"frantsesa"}},
 bosnia:{...verified({point:{x:220,y:280},empire:"austria",event:"anexioa"}),mapVersion:1},
 balkans:{passed:true,visited:true,position:100,selected:{7:"liga",9:"otomandar"},mapPoint:{x:930,y:420}},
 reflection:verified(ANSWER),
 sarajevo:verified(Object.fromEntries(QUESTIONS.map(q=>[q.id,q.answer])))
});
test("Resume first unverified checkpoint even when later drafts are complete",()=>{
 assert.equal(resumeCheckpoint(null),"research");
 assert.equal(resumeCheckpoint(all()),"chronology");
 for(const [name] of CHECKPOINTS){const d=all();delete d[name];assert.equal(resumeCheckpoint(d),name);}
});
test("A passed flag alone cannot skip a checkpoint",()=>{
 for(const [name] of CHECKPOINTS){const d=all();d[name]={passed:true};assert.equal(resumeCheckpoint(d),name);}
 const d=all();d.morocco.extraPassed=false;assert.equal(resumeCheckpoint(d),"morocco");
 const b=all();b.bosnia={...verified({point:{x:257,y:386},empire:"austria",event:"anexioa"}),mapVersion:2};assert.equal(resumeCheckpoint(b),"chronology");
 b.balkans.mapPoint={x:1000,y:500};assert.equal(resumeCheckpoint(b),"balkans");
 const wrong=all();wrong.research={...wrong.research,passed:false};assert.equal(resumeCheckpoint(wrong),"research");
});
test("Legacy drafts stay isolated by student and team; corrupt values do not unlock progress",()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null};
 const oldLocal=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
 const oldSession=Object.getOwnPropertyDescriptor(globalThis,"sessionStorage");
 try{
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:storage});
  Object.defineProperty(globalThis,"sessionStorage",{configurable:true,value:storage});
  data.set("inperialismoa:ww1:research:v1:student:team",JSON.stringify(all().research));
  data.set("inperialismoa:ww1:diplomazia:v1:student:team","{bad json");
  assert.equal(resumeCheckpoint(collectMission1("student:team")),"diplomacy");
  assert.equal(resumeCheckpoint(collectMission1("other:team")),"research");
  assert.equal(resumeCheckpoint(collectMission1("student:other")),"research");
 }finally{
  if(oldLocal)Object.defineProperty(globalThis,"localStorage",oldLocal);else delete globalThis.localStorage;
  if(oldSession)Object.defineProperty(globalThis,"sessionStorage",oldSession);else delete globalThis.sessionStorage;
 }
});
test("normalize legacy 100% Balkan visits before skipping and submitting",()=>{
 const key="inperialismoa:ww1:bolbora:1913:v1:s:t";
 const storage=new Map([[key,JSON.stringify({position:100,passed:false})]]);
 const prev=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
 Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
 try{
  assert.equal(collectMission1("s:t").balkans.visited,true);
  assert.equal(JSON.parse(storage.get(key)).visited,true);
  assert.equal(collectMission1("s:other").balkans,null);
 }finally{if(prev)Object.defineProperty(globalThis,"localStorage",prev);else delete globalThis.localStorage}
});

test("a full browser keeps the last durable copy and the current in-memory edit",()=>{
 const key="inperialismoa:ww1:research:v1:quota-test";
 const local=new Map([[key,"prior"]]);
 const stores=["localStorage","sessionStorage"];
 const previous=stores.map(k=>Object.getOwnPropertyDescriptor(globalThis,k));
 const full={setItem(){throw new Error("quota")},getItem:k=>local.get(k),removeItem:k=>local.delete(k)};
 try{
  for(const name of stores)Object.defineProperty(globalThis,name,{value:full,configurable:true});
  assert.equal(writeDraft(key,"latest"),false);
  assert.equal(local.get(key),"prior");
  assert.equal(readDraft(key),"latest");
  const tab=new Map();
  Object.defineProperty(globalThis,"sessionStorage",{configurable:true,value:{
   getItem:k=>tab.get(k)??null,setItem:(k,v)=>tab.set(k,v),removeItem:k=>tab.delete(k)
  }});
  assert.equal(writeDraft(key,"session edit"),true);
  assert.equal(local.get(key),"prior");
  assert.equal(readDraft(key),"session edit");
  local.set(key,"other tab");
  assert.equal(readDraft(key),"other tab");
 }finally{
  globalThis.__ww1Temporary?.delete(key);
  stores.forEach((name,i)=>{if(previous[i])Object.defineProperty(globalThis,name,previous[i]);else delete globalThis[name]});
 }
});
