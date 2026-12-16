import {preloadNext,confirmReset,imageRetry} from "./ww1-m1-flow.mjs";
import {readDraft,writeDraft} from "./ww1-m1-storage.mjs?v=1";
import {showCrisisPreview} from "./ww1-crisis-preview.mjs?v=m1-flow2";
import {TREATIES,YEARS,SOURCE_ORDER,treaty,emptyState,cleanState,move,remove,ready,verify as check} from "./ww1-alliance-chronology-logic.mjs?v=1";
import {COUNTRIES,country} from "./ww1-alliance-logic.mjs?v=1";
import {prepareAllianceFlags} from "./ww1-alliance-flags.mjs?v=2";
import {enhanceResearchArt} from "./ww1-research-hd.mjs?v=1";
const artwork=new URL("../assets/aliantzen-sorrera.png",import.meta.url).href;
const mapArt=new URL("../assets/aliantza-sekretuak.png",import.meta.url).href;
const replacements={austria:new URL("../assets/ww1-aliantzak/austria.webp",import.meta.url).href,errusia:new URL("../assets/ww1-aliantzak/errusia.webp",import.meta.url).href};
const W=1648,H=928,KEY="inperialismoa:ww1:aliantzen-sorrera:v1:";
// All boxes registered against the approved 1648 × 928 proportional reference.
const SLOTS=[
 {rect:[480,382,302,66],label:[490,326,285,45]},
 {rect:[813,382,283,66],label:[829,326,253,45]},
 {rect:[1137,382,290,66],label:[1149,326,268,45]},
 {rect:[487,641,288,66],label:[506,584,252,45]},
 {rect:[813,641,283,66],label:[838,584,239,45]},
 {rect:[1135,641,292,66],label:[1151,584,248,45]}
];
const TRAY=[[461,742,143,156],[613,742,132,156],[755,742,143,156],[907,742,133,156],[1047,742,134,156],[1189,742,137,156]];
const box=(n,[x,y,w,h])=>{Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n};
function button(cls,label){const b=document.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);return b}
function load(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error("Image unavailable"));i.src=src})}
function paper(image){
 // Extract genuine blank parchment from a printed destination (no borders or text).
 const c=document.createElement("canvas");c.width=540;c.height=100;
 c.getContext("2d").drawImage(image,500*image.naturalWidth/W,390*image.naturalHeight/H,270*image.naturalWidth/W,50*image.naturalHeight/H,0,0,540,100);
 return 'url("'+c.toDataURL("image/png")+'")';
}
function flagRow(t,art){
 const row=document.createElement("span");row.className="wc-flags";row.dataset.flagCount=String(t.countries.length);row.setAttribute("aria-hidden","true");
 for(const id of t.countries){
  const fabric=document.createElement("span");fabric.className="wc-flag-fabric";fabric.dataset.flagCountry=id;
  const img=document.createElement("img");img.src=art.get(id).url;img.alt="";img.draggable=false;
  fabric.append(img);row.append(fabric);
 }
 return row;
}
const signatories=t=>t.countries.map(id=>country(id).label).join(" · ");
function treatyContent(t,art,cls){
 const content=document.createElement("span");content.className=cls;
 const label=document.createElement("span");label.className="wc-treaty-name";
 // Printed typography: break narrow tray titles at the same natural word boundaries
 // as the original illustration, not through the middle of a historical name.
 const lines={
  enperadoreak:["Hiru","Enperadoreen","Ententea"],
  bikoitza:["Aliantza","Bikoitza"],
  hirukoitza:["Aliantza","Hirukoitza"],
  franko:["Franko-","errusiar","ituna"],
  cordiale:["Entente","Cordiale"],
  anglo:["Anglo-","errusiar","ituna"]
 };
 if(cls==="wc-tray-content"){
  for(const line of lines[t.id]){const n=document.createElement("span");n.textContent=line;label.append(n)}
 }else label.textContent=t.label;
 content.append(flagRow(t,art),label);return content;
}
function dragCard(stage,overlay,event,t,art){
 const width=Math.max(130,Math.round(stage.clientWidth*285/W)),height=Math.round(width*66/285);
 const clone=treatyContent(t,art,"wc-drag-slip");
 clone.style.cssText="position:fixed;left:-2000px;top:0;width:"+width+"px;height:"+height+"px;font-size:"+Math.max(11,width*.065)+"px";
 overlay.append(clone);event.dataTransfer.setDragImage(clone,width/2,height/2);requestAnimationFrame(()=>clone.remove());
}
export function showAllianceChronologyPreview(root,{scope=null,preview=false,onBack,onExit}={}){
 const stage=document.createElement("div");stage.className="wa-static-stage wa-alliance-stage wa-chronology-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · 1. misioa · 3. ariketa · 2. atala · Aliantzen sorrera. Bi kronologia diplomatiko eta sei hitzarmen.";image.draggable=false;image.hidden=true;
 const overlay=document.createElement("div");overlay.className="wa-static-overlay wc-overlay";overlay.hidden=true;
 stage.append(image,overlay);
 const bar=document.createElement("footer");bar.className="wr-toolbar wa-chronology-toolbar";
 const back=button("wa-static-back","1. atalera itzuli");back.dataset.chronologyBack="";back.textContent="← 1. atala · Mapa";back.addEventListener("click",onBack);
 const status=document.createElement("p");status.className="wr-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const reset=button("wa-static-back","Berriro hasi");reset.dataset.chronologyReset="";reset.textContent="↺ Berriro hasi";
 const exit=button("wa-static-back","Operazio gelara");exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 const next=button("wa-static-back wr-next","4. ariketa · Europa, bolbora-upela");next.textContent="4. ariketa →";next.dataset.nextExercise="4";next.hidden=true;
 bar.append(back,status,reset,exit,next);
 function returnToChronology(){root.setAttribute("aria-label","3. ariketa · 2. atala · Aliantzen sorrera");root.replaceChildren(stage,bar);render();next.focus({preventScroll:true})}
 next.addEventListener("click",()=>{if(!loaded||(!passed&&!preview))return;selected=null;dragged=null;showCrisisPreview(root,{scope,preview,onBack:returnToChronology,onExit})});
 root.setAttribute("aria-label","3. ariketa · 2. atala · Aliantzen sorrera");root.replaceChildren(stage,bar);
 const key=!preview&&scope?KEY+scope:null;
 let state=emptyState(),selected=null,dragged=null,passed=false,loaded=false,message="",art;
 try{if(key){const saved=JSON.parse(readDraft(key));state=cleanState(saved?.state);passed=saved?.passed===true&&check(state)}}catch{}
 const save=()=>{try{if(key)writeDraft(key,JSON.stringify({state,passed}))}catch{}};
 // Replace the printed map objective, and cover every printed solution.
 const objective=document.createElement("div");objective.className="wc-paper wc-objective";
 objective.textContent="Ordenatu hitzarmenak kronologikoki, bi aliantza-blokeak nola sortu ziren ulertzeko.";
 const year=document.createElement("span");
 year.textContent="1882";
 year.title="1882an sortu zen, eta 1887an berritu zuten.";
 year.style.cssText="position:absolute;display:grid;place-items:center;background:linear-gradient(#f9e4b7,#e9c78e);color:#251509;border-radius:12%;font:bold min(1.75vw,2.95vh)/1 Georgia";
 overlay.append(box(year,[1214,262,91,31]));
 overlay.append(box(objective,[1172,132,387,50]));
 const labels=[],targets=[],sources=[];
 SLOTS.forEach(({rect,label},i)=>{
  const note=document.createElement("div");note.className="wc-paper wc-signatories";
  overlay.append(box(note,label));labels.push(note);
  const b=button("wr-target wc-target",YEARS[i]+" · Hitzarmena");b.dataset.wcTarget=String(i);
  overlay.append(box(b,rect));targets.push(b);
 });
 SOURCE_ORDER.forEach((id,i)=>{
  const t=treaty(id),b=button("wr-source wc-source",t.label);b.dataset.wcSource=id;
  overlay.append(box(b,TRAY[i]));sources.push({b,t});
 });
 const verify=button("wr-verify wc-verify","Erantzuna egiaztatu");verify.dataset.wcVerify="";
 overlay.append(box(verify,[1355,780,277,100]));
 function render(){
  for(const {b,t} of sources){
   b.classList.toggle("used",state.includes(t.id));b.classList.toggle("selected",selected===t.id);
   b.setAttribute("aria-pressed",String(selected===t.id));b.setAttribute("aria-label",t.label+" · "+signatories(t)+(state.includes(t.id)?" · Kendu edo mugitu":" · Hautatu edo arrastatu"));
   b.disabled=!loaded||passed;b.draggable=loaded&&!passed;
  }
  targets.forEach((b,i)=>{
   const t=treaty(state[i]);b.replaceChildren();b.classList.toggle("filled",!!t);b.classList.toggle("selected",!!t&&selected===t.id);
   b.setAttribute("aria-pressed",String(!!t&&selected===t.id));b.setAttribute("aria-label",YEARS[i]+" · "+(t?t.label+" · "+signatories(t):"Hitzarmena · Hutsik"));
   b.disabled=!loaded||passed;b.draggable=loaded&&!passed&&!!t;
   // The participant label follows the student's chosen treaty, never the answer key.
   labels[i].textContent=t?signatories(t):"Sinatzaileak";
   labels[i].classList.toggle("wc-assigned",!!t);
   if(t&&loaded)b.append(treatyContent(t,art,"wr-token wc-token"));
  });
  verify.disabled=!loaded||passed||!ready(state);verify.classList.toggle("verified",passed);
  status.textContent=message||(!loaded?"Irudia kargatzen…":passed?"✓ 3. ariketa gaindituta.":(preview?"Irakaslearen aurrebista · ":"")+"2. atala · Hautatu edo arrastatu sei hitzarmenak dagozkien datetara.");
  status.classList.toggle("success",passed);reset.disabled=!loaded;next.hidden=!(loaded&&(passed||preview));
 }
 function change(i,id){if(!loaded||passed||!treaty(id))return;state=move(state,i,id);selected=null;message="";save();render()}
 reset.addEventListener("click",()=>{if(!confirmReset(passed,preview))return;state=emptyState();passed=false;selected=null;dragged=null;message="";save();render()});
 overlay.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||!loaded||passed)return;
  if(b.hasAttribute("data-wc-verify")){if(!ready(state))return;passed=check(state);selected=null;message=passed?"✓ 3. ariketa gaindituta.":"Berrikusi erantzun guztiak eta saiatu berriro.";save();render();return}
  if(b.dataset.wcSource){const id=b.dataset.wcSource;if(state.includes(id)){state=remove(state,id);selected=null;save()}else selected=selected===id?null:id;message="";render();return}
  if(b.dataset.wcTarget!==undefined){const i=Number(b.dataset.wcTarget);if(selected){change(i,selected);return}if(state[i]){selected=state[i];message="";render()}}
 });
 overlay.addEventListener("dragstart",e=>{
  const b=e.target.closest("[data-wc-source],[data-wc-target]");if(!b||!loaded||passed||!e.dataTransfer)return;
  const id=b.dataset.wcSource??state[Number(b.dataset.wcTarget)],t=treaty(id);if(!t){e.preventDefault();return}
  dragged=id;selected=id;e.dataTransfer.setData("text/plain",id);e.dataTransfer.effectAllowed="move";
  try{dragCard(stage,overlay,e,t,art)}catch{}
 });
 overlay.addEventListener("dragover",e=>{const b=e.target.closest("[data-wc-target]");if(!b||!dragged||passed)return;e.preventDefault();b.classList.add("over");e.dataTransfer.dropEffect="move"});
 overlay.addEventListener("dragleave",e=>e.target.closest("[data-wc-target]")?.classList.remove("over"));
 overlay.addEventListener("drop",e=>{const b=e.target.closest("[data-wc-target]");if(!b||!dragged||passed)return;e.preventDefault();b.classList.remove("over");change(Number(b.dataset.wcTarget),dragged);dragged=null});
 overlay.addEventListener("dragend",()=>{dragged=null;overlay.querySelectorAll(".over").forEach(n=>n.classList.remove("over"));render()});
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(selected){selected=null;render()}else onBack?.()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 render();
 image.onload=async()=>{
  if(!stage.isConnected)return;
  if(image.naturalWidth!==1670||image.naturalHeight!==941){message="Irudiaren neurria ez da zuzena.";retry.show();render();return}
  try{
   // Use exactly the same six historical flags as the preceding interactive map.
   art=await prepareAllianceFlags(await load(mapArt),COUNTRIES,replacements);
   if(!stage.isConnected)return;
   stage.style.setProperty("--wc-paper",paper(image));
   for(const {b,t} of sources)b.append(treatyContent(t,art,"wc-tray-content"));
  }catch{message="Hitzarmenak ezin izan dira kargatu.";retry.show();render();return}
  // Reveal the artwork only with its answer-covering overlay already prepared.
  loaded=true;retry.hide();preloadNext(stage,"europa-bolbora-upela.webp");render();overlay.hidden=false;image.hidden=false;
  const enhance=()=>{if(stage.isConnected)enhanceResearchArt(image,stage)};
  if(typeof requestIdleCallback==="function")requestIdleCallback(enhance,{timeout:1000});else requestAnimationFrame(enhance);
 };
 image.onerror=()=>{if(stage.isConnected){message="Irudia ezin izan da kargatu.";retry.show();render()}};
 const retry=imageRetry(bar,()=>{message="";render();image.removeAttribute("src");image.src=artwork});
 image.src=artwork;back.focus({preventScroll:true});
}
