import {collectMission1,readDraft,writeDraft,restoreDrafts} from "./ww1-m1-storage.mjs?v=1";
import {warProgressSnapshot} from "./ww1-team-progress.mjs";
import {CHECKPOINTS} from "./ww1-m1-resume.mjs";
import {verify} from "./ww1-crisis-1906-logic.mjs?v=1";

import {correct,isCorrect} from "./ww1-m1-final.mjs";
export function depth(a){
 let n=0;
 for(const [name,check] of CHECKPOINTS){
  const d=a?.[name];
  if(name==="morocco"){
   if(!d?.passed||!verify(d.state))return n;
   n++;
  }
  if(!check(d))return n;
  n++;
 }
 if(a.chronology?.passed!==true||!isCorrect(a.chronology.answers))return n;
 if(a.mobilization?.passed1!==true||!correct(1,a.mobilization.one))return n+1;
 return n+2+Number(a.mobilization.passed2===true&&correct(2,a.mobilization.two));
}
// Limit the network payload to the same fields as teacher tracking, plus
// navigation flags and slider position. Exclude diary text and unknown fields.
function snapshot(scope){
 const source=collectMission1(scope);
 const projected=warProgressSnapshot(1,scope);
 if(!projected)return source;
 for(const [name,d] of Object.entries(projected)){
  if(!d)continue;
  const raw=source[name];
  if(name==="mobilization"){
   d.passed1=raw.passed1===true;d.passed2=raw.passed2===true;
  }else d.passed=raw.passed===true;
  if(name==="morocco")d.extraPassed=raw.extraPassed===true;
  if(name==="balkans")d.position=raw.position;
 }
 return projected;
}
export function mission1Session(activeScope,rpc){
 let timer,working=null,again=false;
 const notice=text=>{
  const id="ww1-m1-save-status";
  document.getElementById(id)?.remove();
  if(!text)return;
  const n=document.createElement("aside");n.id=id;n.lang="eu";n.setAttribute("role","status");
  n.style.cssText="position:fixed;top:.5rem;right:.5rem;z-index:20050;background:#44291a;color:#fff4d8;font:15px Georgia;padding:.55rem;border:1px solid #d5ac67;pointer-events:none;max-width:23em";
  n.textContent=text;document.body.append(n);setTimeout(()=>n.remove(),5500);
 };
 const meta=s=>"ww1:m1:revision:"+s;
 const dirty=s=>"ww1:m1:pending:"+s;
 const queue=(wait=300)=>{clearTimeout(timer);timer=setTimeout(()=>void sync(false),wait)};
 async function sync(open){
  const s=activeScope();
  if(!s)return;
  if(working){
   if(!open){again=true;return}
   await working;
   if(activeScope()!==s)return;
  }
  let finish;
  working=new Promise(resolve=>{finish=resolve});
  const call=async args=>{
   let timeout;
   try{
    const r=await Promise.race([rpc("ww1_m1_draft",{p_scope:s,...args}),new Promise((_,reject)=>{timeout=setTimeout(reject,4500)})]);
    if(r.error||!r.data||activeScope()!==s)throw Error("draft unavailable");
    return r.data;
   }finally{clearTimeout(timeout)}
  };
  try{
   let revision=Number(readDraft(meta(s))||0);
   if(open||!revision){
    const remote=await call({});
    const local=snapshot(s);
    if(remote.answers&&(depth(remote.answers)>depth(local)||
      (depth(remote.answers)===depth(local)&&remote.revision>revision&&readDraft(dirty(s))!=="1"))){
     if(!open){
      notice("Beste gailu batean aurrerago iritsi zara. Ireki misioa berriro.");
      return;
     }
     restoreDrafts(s,remote.answers);
     writeDraft(dirty(s),"0",true);
    }
    if(depth(local)>depth(remote.answers))writeDraft(dirty(s),"1",true);
    revision=remote.revision;
    writeDraft(meta(s),String(revision),true);
   }
   const answers=snapshot(s);
   if(!Object.values(answers).some(Boolean)||(revision&&readDraft(dirty(s))!=="1"))return;
   const result=await call({p_answers:answers,p_revision:revision});
   if(result.saved){
    notice("");
    writeDraft(meta(s),String(result.revision),true);
    if(JSON.stringify(answers)===JSON.stringify(snapshot(s)))writeDraft(dirty(s),"0",true);
   }else if(depth(answers)>depth(result.answers)){
    writeDraft(meta(s),String(result.revision),true);again=true;
   }else notice("Beste gailu batean aldaketak daude. Ireki misioa berriro.");
  }catch{
   if(activeScope()===s){
    if(open||readDraft(dirty(s))==="1")notice("Sinkronizazioa egiteke dago. Ez aldatu gailuz konexioa berreskuratu arte.");
    queue(15000);
   }
  }
  finally{finish();working=null;if(again){again=false;queue()}}
 }
 window.addEventListener("ww1-m1-save",e=>{
  const s=activeScope();
  if(!s||!e.detail.key.endsWith(":"+s))return;
  if(!e.detail.stored)notice("Arakatzaileak ezin du lana gorde. Ez itxi orria sinkronizatu arte.");
  writeDraft(dirty(s),"1",true);
  queue(200);
 });
 window.addEventListener("online",()=>queue(0));
 return {
  prepareWarMission1:()=>sync(true),
  completeWarMission1:async()=>{
   const s=activeScope();if(!s)return null;
   const {data,error}=await rpc("ww1_complete_mission1",{p_answers:snapshot(s)});
   if(error)throw error;
   return activeScope()===s?data:null;
  }
 };
}
