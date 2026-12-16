import {normalizeDate} from "./ww1-m1-date.mjs";
const prefixes={research:"research:v1:",diplomacy:"diplomazia:v1:",alliances:"aliantzak:v1:",treaties:"aliantzen-sorrera:v1:",morocco:"bolbora:1906:v1:",bosnia:"bolbora:1908:v1:",balkans:"bolbora:1913:v1:",reflection:"bolbora:reflection:v2:",sarajevo:"sarajevo:reading:v1:",chronology:"sarajevo:chronology:v1:",mobilization:"mobilization:v1:"};
const keyFor=(name,scope)=>"inperialismoa:ww1:"+prefixes[name]+scope;
function owner(){
 if(typeof window==="undefined")return globalThis;
 try{if(window.parent.location.origin===location.origin)return window.parent}catch{}
 return window;
}
const fallback=()=>owner().__ww1Temporary??=new Map();
export function readDraft(key){
 if(!key)return null;
 if(fallback().has(key))return fallback().get(key);
 try{
  const v=localStorage.getItem(key);
  if(v!==null){
   try{
    const pending=JSON.parse(sessionStorage.getItem(key+":pending"));
    if(pending?.base===v&&typeof pending.value==="string")return pending.value;
   }catch{}
   return v;
  }
 }catch{}
 try{return sessionStorage.getItem(key)}catch{return null}
}
export function writeDraft(key,value,silent=false){
 if(!key)return false;
 const changed=readDraft(key)!==value;
 let stored=false;
 try{localStorage.setItem(key,value);stored=true;fallback().delete(key)}catch{
  fallback().set(key,value);
 }
 try{
  // Retain the last durable copy even if only session storage accepts the edit.
  // Ignore a pending copy if another tab has since updated the durable draft.
  let base=null;
  if(!stored)try{base=localStorage.getItem(key)}catch{}
  if(base!=null)sessionStorage.setItem(key+":pending",JSON.stringify({base,value}));
  else{
   sessionStorage.setItem(key,value);
   try{sessionStorage.removeItem(key+":pending")}catch{}
  }
  stored=true;
  fallback().delete(key);
 }catch{}
 if(changed&&!silent&&typeof window!=="undefined")owner().dispatchEvent(new CustomEvent("ww1-m1-save",{detail:{key,stored}}));
 return stored;
}
export function collectMission1(scope){
 if(!scope)return null;
 return Object.fromEntries(Object.keys(prefixes).map(name=>{
  const key=keyFor(name,scope);
  try{
   const d=JSON.parse(readDraft(key));
   if(name==="balkans"&&d?.position===100&&d.visited!==true){d.visited=true;writeDraft(key,JSON.stringify(d),true)}
   if(name==="chronology"&&Array.isArray(d?.answers))for(const a of d.answers)a.date=normalizeDate(a.date);
   return [name,d];
  }catch{return [name,null]}
 }));
}
export function restoreDrafts(scope,answers){
 for(const name of Object.keys(prefixes)){
  const d=answers?.[name];
  if(d&&typeof d==="object")writeDraft(keyFor(name,scope),JSON.stringify(d),true);
 }
}
