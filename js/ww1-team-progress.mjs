// Only structured fields used by server-side evaluators. Never include free-text diary notes.
import {collectMission1} from './ww1-m1-storage.mjs?v=1';
import {readProgress} from './ww1-m2-storage.mjs?v=1';
const fields=(x,keys)=>x&&typeof x==='object'?Object.fromEntries(keys.map(k=>[k,x[k]??null])):null;
const state=(x,keys)=>x?{state:keys?fields(x.state,keys):x.state??null}:null;
export function warProgressSnapshot(mission,scope){
 if(!scope)return null;
 if(mission===1){
  const d=collectMission1(scope);
  if(!Object.values(d||{}).some(Boolean))return null;
  return {research:state(d.research,['chrono','chain']),diplomacy:state(d.diplomacy,['realpolitik','weltpolitik','dates']),
   alliances:state(d.alliances,['aliantza','entente']),treaties:state(d.treaties),morocco:d.morocco?{...state(d.morocco,['actor','action','event','placed']),extra:fields(d.morocco.extra,['iparra','hedadura'])}:null,
   bosnia:d.bosnia?{mapVersion:d.bosnia.mapVersion,state:{...fields(d.bosnia.state,['empire','event']),point:fields(d.bosnia.state?.point,['x','y'])}}:null,
   balkans:d.balkans?{selected:fields(d.balkans.selected,['7','9']),visited:d.balkans.visited,mapPoint:fields(d.balkans.mapPoint,['x','y'])}:null,
   reflection:state(d.reflection),sarajevo:state(d.sarajevo,['victims','city','author','effect']),
   chronology:d.chronology?{answers:Array.isArray(d.chronology.answers)?d.chronology.answers.map(v=>fields(v,['id','date','rank'])):null}:null,
   mobilization:d.mobilization?{one:fields(d.mobilization.one,['uk','be','fr','de','ru']),two:fields(d.mobilization.two,['ai1','ai2','ai3','al1','al2','ci1','ci2','cl1','cl2'])}:null};
 }
 if(mission!==2)return null;
 const read=p=>{try{return JSON.parse(readProgress('inperialismoa:ww1:m2:'+p+':'+scope))}catch{return null}};
 const a=read('e1:v2'),b=read('e2:v1'),c=read('book:v1');
 if(!a&&!b&&!c)return null;
 return [fields(a,['a','review']),fields(b,['map','order','links','report']),c?.answers??null];
}
// At most one request per mission in flight; retry on the next poll if it fails.
export function createWarProgressSync({snapshot=warProgressSnapshot,send,activeScope}){
 const slots=new Map();
 return async function sync(scope){
  if(!scope||activeScope()!==scope)return;
  for(const key of slots.keys())if(!key.startsWith(scope+'|'))slots.delete(key);
  await Promise.all([1,2].map(async mission=>{
   const key=scope+'|'+mission,slot=slots.get(key)||{last:null,busy:false};slots.set(key,slot);
   if(slot.busy)return;
   const data=snapshot(mission,scope);if(!data)return;
   const json=JSON.stringify(data);if(json===slot.last)return;
   slot.busy=true;
   try{if(activeScope()!==scope)return;const ok=await send(mission,data,scope);if(ok&&activeScope()===scope)slot.last=json}
   catch{}finally{slot.busy=false}
  }));
 }
}
