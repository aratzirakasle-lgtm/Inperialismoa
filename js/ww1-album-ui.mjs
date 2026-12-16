import {documentGallery} from "./ww1-m1-reader.mjs?v=3";
import {preloadNext,confirmReset,imageRetry,singleFlight} from "./ww1-m1-flow.mjs";
import {readDraft,writeDraft,collectMission1} from "./ww1-m1-storage.mjs?v=1";
import {showDiplomacyPreview} from "./ww1-diplomacy-preview.mjs?v=m1visual5";
import {resumeCheckpoint,CHECKPOINTS} from "./ww1-m1-resume.mjs";
import {showAlliancePreview} from "./ww1-alliance-preview.mjs?v=m1-flow2";
import {showAllianceChronologyPreview} from "./ww1-alliance-chronology-preview.mjs?v=m1-flow2";
import {showCrisisPreview} from "./ww1-crisis-preview.mjs?v=m1-flow2";
import {showBosniaPreview} from "./ww1-bosnia-preview.mjs?v=m1-flow2";
import {showBalkanPreview} from "./ww1-balkan-preview.mjs?v=m1-flow2";
import {showReflection} from "./ww1-reflection.mjs?v=m1-flow2";
import {showSarajevo} from "./ww1-sarajevo-preview.mjs?v=m1visual5";
import {enhanceResearchArt} from "./ww1-research-hd.mjs?v=1";
import {DOCUMENTS,OPTIONS,TARGETS,pool,emptyResearch,cleanResearch,moveResearch,researchReady,verifyResearch} from "./ww1-research-logic.mjs?v=1";
const css=new URL("../assets/ww1-album.css?v=m1visual6",import.meta.url).href;
const art=new URL("../assets/alemaniaren-gorakada.webp",import.meta.url).href;
const keyPrefix="inperialismoa:ww1:research:v1:";
const W=1648,H=928; // coordinates measured on the proportional 1648 × 928 reference
const byId=(kind,id)=>pool(kind).find(x=>x.id===id);
function ensureStyle(){const existing=document.getElementById("ww1-album-style");if(existing){existing.href=css;return}const link=document.createElement("link");link.id="ww1-album-style";link.rel="stylesheet";link.href=css;document.head.append(link)}
function box(node,[x,y,w,h]){Object.assign(node.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return node}
function button(cls,label){const b=document.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);return b}
function crop(node,[x,y,w,h]){
 node.style.backgroundImage='url("'+art+'")';
 node.style.backgroundSize=(W/w*100)+"% "+(H/h*100)+"%";
 node.style.backgroundPosition=(x/(W-w)*100)+"% "+(y/(H-h)*100)+"%";
 return node;
}
function patch(overlay,cls,rect,text){const n=document.createElement("div");n.className=cls;n.textContent=text;overlay.append(box(n,rect));return n}
export function openWarAlbum(host,{scope=null,preview=false,onClose,onComplete,onSecond}={}){
 if(host.querySelector(".ww1-album"))return;
 ensureStyle();
 const trigger=document.activeElement,older=[...host.children].map(node=>({node,inert:node.inert}));
 older.forEach(({node})=>{node.inert=true});
 const root=document.createElement("section");root.className="ww1-album wa-static wa-research";root.lang="eu";root.setAttribute("aria-label","1. ariketa · Alemaniaren gorakada");
 const stage=document.createElement("div");stage.className="wa-static-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · Gerraren atarian · Alemaniaren gorakada. Lau dokumentu eta ikerketa-panela.";image.draggable=false;
 const overlay=document.createElement("div");overlay.className="wa-static-overlay wa-research-overlay";stage.append(image,overlay);
 const bar=document.createElement("footer");bar.className="wr-toolbar";
 const back=button("wa-static-back","Operazio gelara");back.dataset.close="";back.textContent="← Operazio gelara";
 const reset=button("wa-static-back","Berriro hasi");reset.dataset.reset="";reset.textContent="↺ Berriro hasi";
 const status=document.createElement("p");status.className="wa-message wr-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.textContent="Irudia kargatzen…";
 const next=button("wa-static-back wr-next","2. ariketa · Diplomaziaren artxiboa");next.textContent="2. ariketa →";next.dataset.nextExercise="2";next.hidden=true;
 const reader=button("wa-static-back","Agiriak handitu");reader.textContent="Agiriak ＋";reader.dataset.m1Reader="";reader.onclick=()=>documentGallery(root,image,DOCUMENTS,W,H,{title:"Alemaniaren gorakada · Ikerketa-agiriak"});
 bar.append(back,status,reader,reset,next);root.append(stage,bar);host.append(root);
 const scopeKey=!preview&&scope?keyPrefix+scope:null;
 let state=emptyResearch(),selected=null,dragged=null,passed=false,message="",loaded=false;
 const isFirstScreen=()=>stage.parentNode===root;
 try{if(scopeKey){const saved=JSON.parse(readDraft(scopeKey));state=cleanResearch(saved?.state??saved);passed=saved?.passed===true&&verifyResearch(state)}}catch{}
 const save=()=>{try{if(scopeKey)writeDraft(scopeKey,JSON.stringify({state,passed}))}catch{}};
 let official=false;
 const register=singleFlight(async()=>{
  let timer;
  try{return await Promise.race([onComplete(),new Promise((_,reject)=>{timer=setTimeout(reject,10000)})])}
  finally{clearTimeout(timer)}
 });
 root.addEventListener("ww1-m1-second",()=>{if(official&&root.isConnected){close();onSecond?.()}});
 root.addEventListener("ww1-m1-complete",async event=>{
  const reply=event.detail?.reply;
  if(typeof reply!=="function")return;
  if(preview){reply("preview");return}
  if(!scope||typeof onComplete!=="function"){reply("error");return}
  try{const stamp=await register();official=typeof stamp==="string"&&Number.isFinite(Date.parse(stamp));reply(official?"registered":"unverified",official?stamp:null)}catch{reply("error")}
 });
 const close=()=>{root.remove();older.forEach(({node,inert})=>{if(node.isConnected)node.inert=inert});if(trigger?.isConnected)trigger.focus({preventScroll:true});onClose?.()};
 function returnToFirst(){root.setAttribute("aria-label","1. ariketa · Alemaniaren gorakada");root.replaceChildren(stage,bar);render();(next.hidden?back:next).focus({preventScroll:true});}
 function openSecond(){if(!loaded||(!passed&&!preview))return;selected=null;dragged=null;showDiplomacyPreview(root,{scope,preview,onBack:returnToFirst,onExit:close});}
 const screens={diplomacy:showDiplomacyPreview,alliances:showAlliancePreview,treaties:showAllianceChronologyPreview,morocco:showCrisisPreview,bosnia:showBosniaPreview,balkans:showBalkanPreview,reflection:showReflection,sarajevo:showSarajevo,chronology:showSarajevo};
 const order=[...CHECKPOINTS.map(([name])=>name),"chronology"];
 function openCheckpoint(name){
  if(name==="research"||!screens[name]){returnToFirst();return}
  const index=order.indexOf(name);
  // Back reconstructs the preceding screen from the same scoped draft.
  screens[name](root,{scope,preview,onBack:()=>openCheckpoint(order[index-1]),onExit:close,...(name==="chronology"?{resumeChronology:true,onBack:()=>openCheckpoint("reflection")}:{})});
 }
 const sources=[],targets=[];
 // The art stays untouched. The only copy adjustments are paper/ink overlays to
 // avoid assessing information that is not supported by the PDF.
 patch(overlay,"wr-instruction",[976,305,530,34],"Ordenatu hiru gertaerak. Jarri lehia 4. laukian.");
 patch(overlay,"wr-separator",[1371,362,31,29],"·");
 for(const [kind,items] of [["chrono",DOCUMENTS],["chain",OPTIONS]]){
  for(const item of items){
   const b=button("wr-source wr-"+kind,item.label);
   b.dataset.source=item.id;b.dataset.kind=kind;b.draggable=true;
   if(kind==="chain"){const label=document.createElement("span");label.className="wr-option-label";label.textContent=item.label;b.append(label)}
   overlay.append(box(b,item.rect));sources.push({b,kind,item});
  }
  TARGETS[kind].forEach((rect,i)=>{
   const b=button("wr-target wr-"+kind,(kind==="chrono"?"Dokumentua":"Ondorioa")+" · "+(i+1)+". lekua");
   b.dataset.kind=kind;b.dataset.target=String(i);
   overlay.append(box(b,rect));targets.push({b,kind,i});
  });
 }
 const verify=button("wr-verify","Erantzuna egiaztatu");verify.dataset.verify="";overlay.append(box(verify,[1330,819,302,88]));
 function render(){
  for(const {b,kind,item} of sources){
   const used=state[kind].includes(item.id);b.classList.toggle("used",used);b.classList.toggle("selected",selected?.kind===kind&&selected.id===item.id);
   b.setAttribute("aria-pressed",String(selected?.kind===kind&&selected.id===item.id));b.setAttribute("aria-label",item.label+(used?" · Kendu edo mugitu":" · Hautatu edo arrastatu"));
   b.disabled=!loaded||passed;b.draggable=loaded&&!passed;
  }
  for(const {b,kind,i} of targets){
   const id=state[kind][i],item=byId(kind,id);b.replaceChildren();
   b.classList.toggle("filled",!!item);b.classList.toggle("selected",!!item&&selected?.kind===kind&&selected.id===id);
   b.setAttribute("aria-pressed",String(!!item&&selected?.kind===kind&&selected.id===id));
   b.setAttribute("aria-label",(kind==="chrono"?"Dokumentua":"Ondorioa")+" · "+(i+1)+". lekua · "+(item?.label||"Hutsik"));
   b.disabled=!loaded||passed;b.draggable=loaded&&!passed&&!!item;
   if(item){const token=document.createElement("span");token.className="wr-token";
    if(kind==="chrono"){const thumb=document.createElement("span");thumb.className="wr-thumb";crop(thumb,item.crop);const caption=document.createElement("span");caption.className="wr-caption";caption.textContent=item.short;token.append(thumb,caption)}else{token.textContent=item.label}
    b.append(token);
   }
  }
  verify.disabled=!loaded||passed||!researchReady(state);verify.classList.toggle("verified",passed);
  const filled=state.chrono.filter(Boolean).length+state.chain.filter(Boolean).length;
  status.textContent=message||(passed?"✓ Proba gaindituta.":!loaded?"Irudia kargatzen…":(preview?"Irakaslearen aurrebista · ":"")+filled+"/7 fitxa kokatuta · "+(selected?byId(selected.kind,selected.id).label+" · Hautatu dagokion laukia.":"Hautatu fitxa eta gero laukia, edo arrastatu fitxa."));
  status.classList.toggle("success",passed);reset.disabled=!loaded;next.hidden=!(loaded&&(passed||preview));
 }
 function change(kind,id,i){
  if(!loaded||passed||!byId(kind,id))return;
  state=moveResearch(state,kind,id,i);selected=null;message="";save();render();
 }
 root.addEventListener("click",event=>{
  const b=event.target.closest("button");if(!isFirstScreen()||!b||!root.contains(b))return;
  if(b.hasAttribute("data-close")){close();return}
  if(!loaded)return;
  if(b.dataset.nextExercise==="2"){openSecond();return}
  if(b.hasAttribute("data-reset")){if(!confirmReset(passed,preview))return;state=emptyResearch();selected=null;passed=false;message="";save();render();return}
  if(b.hasAttribute("data-verify")){if(!researchReady(state)||passed)return;passed=verifyResearch(state);selected=null;message=passed?"✓ Proba gaindituta.":"Berrikusi erantzun guztiak eta saiatu berriro.";save();render();if(passed)next.focus({preventScroll:true});return}
  if(passed)return;
  const kind=b.dataset.kind;
  if(b.dataset.source){const id=b.dataset.source;if(state[kind].includes(id)){change(kind,id,-1);return}selected=selected?.kind===kind&&selected.id===id?null:{kind,id};message="";render();return}
  if(b.dataset.target!==undefined){const i=Number(b.dataset.target);if(selected?.kind===kind){change(kind,selected.id,i);return}if(selected){message="Hautatu laukia.";render();return}if(state[kind][i]){selected={kind,id:state[kind][i]};message="";render()}}
 });
 root.addEventListener("keydown",event=>{
  if(!isFirstScreen()||event.defaultPrevented)return;
  if(event.key==="Escape"){event.preventDefault();event.stopPropagation();if(selected){selected=null;message="";render()}else close();return}
  if((event.key==="Delete"||event.key==="Backspace")&&loaded&&!passed){const b=event.target.closest("[data-target]");if(b&&overlay.contains(b)){const kind=b.dataset.kind,id=state[kind][Number(b.dataset.target)];if(id){event.preventDefault();change(kind,id,-1)}}}
 });
 overlay.addEventListener("dragstart",event=>{
  const b=event.target.closest("[data-source],[data-target]");if(!b||!loaded||passed||!event.dataTransfer)return;
  const kind=b.dataset.kind,id=b.dataset.source??state[kind][Number(b.dataset.target)];const item=byId(kind,id);if(!item){event.preventDefault();return}
  dragged={kind,id};selected={kind,id};event.dataTransfer.setData("text/plain",kind+":"+id);event.dataTransfer.effectAllowed="move";
  if(kind==="chrono"&&image.complete&&image.naturalWidth){
   const [x,y,w,h]=item.crop,canvas=document.createElement("canvas");canvas.width=108;canvas.height=77;const ctx=canvas.getContext("2d");
   if(ctx){ctx.drawImage(image,x*image.naturalWidth/W,y*image.naturalHeight/H,w*image.naturalWidth/W,h*image.naturalHeight/H,0,0,108,77);canvas.style.cssText="position:fixed;left:-200px;top:0";root.append(canvas);event.dataTransfer.setDragImage(canvas,54,38);requestAnimationFrame(()=>canvas.remove());}
  }
 });
 overlay.addEventListener("dragover",event=>{const b=event.target.closest("[data-target]");if(!b||!dragged||b.dataset.kind!==dragged.kind||passed)return;event.preventDefault();b.classList.add("over");if(event.dataTransfer)event.dataTransfer.dropEffect="move"});
 overlay.addEventListener("dragleave",event=>event.target.closest("[data-target]")?.classList.remove("over"));
 overlay.addEventListener("drop",event=>{const b=event.target.closest("[data-target]");if(!b||passed||!dragged||b.dataset.kind!==dragged.kind)return;event.preventDefault();b.classList.remove("over");change(dragged.kind,dragged.id,Number(b.dataset.target));dragged=null});
 overlay.addEventListener("dragend",()=>{dragged=null;overlay.querySelectorAll(".over").forEach(b=>b.classList.remove("over"));render()});
 overlay.hidden=true;render();
 image.onload=()=>{if(!root.isConnected)return;if(image.naturalWidth!==1672||image.naturalHeight!==941){message="Irudiaren neurria ez da zuzena.";retry.show();render();return}loaded=true;retry.hide();preloadNext(stage,"diplomaziaren-artxiboa.png");overlay.hidden=false;render();const enhance=()=>{if(stage.isConnected)enhanceResearchArt(image,stage)};if(typeof requestIdleCallback==="function")requestIdleCallback(enhance,{timeout:1000});else requestAnimationFrame(enhance)};
 image.onerror=()=>{message="Irudia ezin izan da kargatu. Saiatu berriro.";retry.show();render()};
 const retry=imageRetry(bar,()=>{message="";render();image.removeAttribute("src");image.src=art});
 image.src=art;back.focus({preventScroll:true});
 if(scopeKey){const checkpoint=resumeCheckpoint(collectMission1(scope));if(checkpoint!=="research")openCheckpoint(checkpoint)}
}
