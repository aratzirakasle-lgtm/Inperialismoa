import {collectMission1,readDraft,writeDraft,restoreDrafts} from "./ww1-m1-storage.mjs?v=1";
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
 if(!a.chronology?.passed||!isCorrect(a.chronology.answers))return n;
 if(!a.mobilization?.passed1||!correct(1,a.mobilization.one))return n+1;
 return n+2+Number(!!a.mobilization.passed2&&correct(2,a.mobilization.two));
}
export function mission1Session(activeScope,rpc){
 let timer,working=false,again=false;
 const meta=s=>"ww1:m1:revision:"+s;
 const dirty=s=>"ww1:m1:pending:"+s;
 const queue=(wait=300)=>{clearTimeout(timer);timer=setTimeout(()=>void sync(false),wait)};
 async function sync(open){
  const s=activeScope();
  if(!s)return;
  if(working){again=true;return}
  working=true;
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
    const local=collectMission1(s);
    if(remote.answers&&(depth(remote.answers)>depth(local)||
      (depth(remote.answers)===depth(local)&&remote.revision>revision&&readDraft(dirty(s))!=="1"))){
     if(!open)return;
     restoreDrafts(s,remote.answers);
     writeDraft(dirty(s),"0",true);
    }
    revision=remote.revision;
    writeDraft(meta(s),String(revision),true);
   }
   const answers=collectMission1(s);
   if(!Object.values(answers).some(Boolean)||(revision&&readDraft(dirty(s))!=="1"))return;
   const result=await call({p_answers:answers,p_revision:revision});
   if(result.saved){
    writeDraft(meta(s),String(result.revision),true);
    if(JSON.stringify(answers)===JSON.stringify(collectMission1(s)))writeDraft(dirty(s),"0",true);
   }else if(depth(answers)>depth(result.answers)){
    writeDraft(meta(s),String(result.revision),true);again=true;
   }
  }catch{if(activeScope()===s)queue(8000)}
  finally{working=false;if(again){again=false;queue()}}
 }
 window.addEventListener("ww1-m1-save",e=>{
  const s=activeScope();
  if(!s||!e.detail.key.endsWith(":"+s))return;
  writeDraft(dirty(s),"1",true);queue();
 });
 window.addEventListener("online",()=>queue(0));
 return {
  prepareWarMission1:()=>sync(true),
  completeWarMission1:async()=>{
   const s=activeScope();if(!s)return null;
   const {data,error}=await rpc("ww1_complete_mission1",{p_answers:collectMission1(s)});
   if(error)throw error;
   return activeScope()===s?data:null;
  }
 };
}
