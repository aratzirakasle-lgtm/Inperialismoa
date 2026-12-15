import {documentGallery} from "./ww1-m1-reader.mjs?v=4";
import {preloadNext,confirmReset,imageRetry} from "./ww1-m1-flow.mjs";
import {readDraft,writeDraft} from "./ww1-m1-storage.mjs?v=1";
import {showAlliancePreview} from "./ww1-alliance-preview.mjs?v=m1-flow2";
import {CARDS,TARGETS,ZONES,getCard,allowed,emptyState,cleanState,location,removeCard,moveCard,isReady,verifyState} from "./ww1-diplomazia-logic.mjs?v=1";
import {enhanceResearchArt} from "./ww1-research-hd.mjs?v=1";
const artwork=new URL("../assets/diplomaziaren-artxiboa.png",import.meta.url).href;
const W=1648,H=928;
const portraits=Object.freeze({
 dimisioa:new URL("../assets/ww1-diplomazia/bismarck.webp",import.meta.url).href,
 tronua:new URL("../assets/ww1-diplomazia/gilen.webp",import.meta.url).href
});
const KEY="inperialismoa:ww1:diplomazia:v1:";
const box=(n,[x,y,w,h])=>{Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n};
function button(cls,label){const b=document.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);return b}
// Crop using an SVG viewport: uniform scaling, not separate X/Y background sizing.
function crop([x,y,w,h]){
 const ns="http://www.w3.org/2000/svg";
 const svg=document.createElementNS(ns,"svg");svg.setAttribute("class","wd-thumb");svg.setAttribute("viewBox",[x,y,w,h].join(" "));svg.setAttribute("preserveAspectRatio","xMidYMid meet");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");
 const picture=document.createElementNS(ns,"image");picture.setAttribute("href",artwork);picture.setAttribute("width",String(W));picture.setAttribute("height",String(H));picture.setAttribute("preserveAspectRatio","none");svg.append(picture);return svg;
}
// Make the native drag preview the same landscape-shaped paper card as its destination.
function dragCard(image,stage,overlay,event,card){
 const width=Math.max(52,Math.round(stage.clientWidth*141/W));
 const height=Math.round(width*129/141),c=document.createElement("canvas");
 const dpr=Math.min(window.devicePixelRatio||1,2);
 c.width=Math.round(width*dpr);c.height=Math.round(height*dpr);
 c.style.cssText="position:fixed;left:-1000px;top:0;width:"+width+"px;height:"+height+"px;pointer-events:none";
 const ctx=c.getContext("2d");if(!ctx)return;
 ctx.scale(dpr,dpr);const pad=Math.max(2,width*.04),r=Math.max(3,width*.045);
 ctx.beginPath();ctx.roundRect(.5,.5,width-1,height-1,r);
 const fill=ctx.createLinearGradient(0,0,width,height);fill.addColorStop(0,"#f8e9c9");fill.addColorStop(1,"#e2c99a");ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle="#a78654";ctx.stroke();
 const font=Math.max(7,width*.111);ctx.font="bold "+font+"px Georgia";const maxWidth=width-2*pad;
 const words=card.label.split(" "),lines=[];let line="";
 for(const word of words){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>maxWidth){lines.push(line);line=word}else line=next}
 if(line)lines.push(line);
 const lineHeight=font*1.13,textHeight=lines.length*lineHeight;
 const [x,y,w,h]=card.crop,availableH=Math.max(8,height-3*pad-textHeight),scale=Math.min(maxWidth/w,availableH/h);
 const dw=w*scale,dh=h*scale;
 ctx.imageSmoothingQuality="high";ctx.drawImage(image,x*image.naturalWidth/W,y*image.naturalHeight/H,w*image.naturalWidth/W,h*image.naturalHeight/H,(width-dw)/2,pad+(availableH-dh)/2,dw,dh);
 ctx.textAlign="center";ctx.textBaseline="top";ctx.fillStyle="#2d2318";
 lines.forEach((text,i)=>ctx.fillText(text,width/2,height-pad-textHeight+i*lineHeight,maxWidth));
 overlay.append(c);event.dataTransfer.setDragImage(c,width/2,height/2);requestAnimationFrame(()=>c.remove());
}
const zoneLabel=(z,i)=>z==="dates"?(i===0?"1888":"1890"):(z==="realpolitik"?"Realpolitik":"Weltpolitik")+" · "+(i+1)+". lekua";
export function showDiplomacyPreview(root,{scope=null,preview=false,onBack,onExit}={}){
 const stage=document.createElement("div");stage.className="wa-static-stage wd-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · 1. misioa · 2. ariketa · Diplomaziaren artxiboa. Realpolitik eta Weltpolitik espedienteak.";image.draggable=false;
 const overlay=document.createElement("div");overlay.className="wa-static-overlay wd-overlay";overlay.hidden=true;
 stage.append(image,overlay);
 const bar=document.createElement("footer");bar.className="wr-toolbar wd-toolbar";
 const back=button("wa-static-back","1. ariketara itzuli");back.textContent="← 1. ariketa";back.addEventListener("click",onBack);
 const status=document.createElement("p");status.className="wr-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const reset=button("wa-static-back","Berriro hasi");reset.textContent="↺ Berriro hasi";
 const exit=button("wa-static-back","Operazio gelara");exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 const next=button("wa-static-back wr-next","3. ariketa · Aliantza sekretuak");next.textContent="3. ariketa →";next.dataset.nextExercise="3";next.hidden=true;
 const reader=button("wa-static-back","Agiriak handitu");reader.textContent="Agiriak ＋";reader.dataset.m1Reader="";reader.onclick=()=>documentGallery(root,image,CARDS.filter(c=>c.crop),W,H,{title:"Diplomaziaren artxiboa · Agiriak"});
 bar.append(back,status,reader,reset,exit,next);
 root.setAttribute("aria-label","2. ariketa · Diplomaziaren artxiboa");root.replaceChildren(stage,bar);
 const key=!preview&&scope?KEY+scope:null;
 let state=emptyState(),selected=null,dragged=null,passed=false,loaded=false,message="",dateMenu=null;
 try{if(key){const saved=JSON.parse(readDraft(key));state=cleanState(saved?.state);passed=saved?.passed===true&&verifyState(state)}}catch{}
 const save=()=>{try{if(key)writeDraft(key,JSON.stringify({state,passed}))}catch{}};
 function returnToSecond(){root.setAttribute("aria-label","2. ariketa · Diplomaziaren artxiboa");root.replaceChildren(stage,bar);render();next.focus({preventScroll:true})}
 next.addEventListener("click",()=>{if(!loaded||(!passed&&!preview))return;closeMenu();selected=null;showAlliancePreview(root,{scope,preview,onBack:returnToSecond,onExit})});
 const sources=[],targets=[];
 for(const card of CARDS.filter(c=>c.group!=="dates")){
  const b=button("wr-source wd-source",card.label);b.dataset.wdSource=card.id;overlay.append(box(b,card.rect));sources.push({b,card});
 }
 for(const zone of ZONES)TARGETS[zone].forEach((rect,i)=>{
  const b=button("wr-target wd-target wd-"+zone,zoneLabel(zone,i));b.dataset.wdZone=zone;b.dataset.wdIndex=String(i);
  if(zone==="dates")b.setAttribute("aria-haspopup","dialog");
  overlay.append(box(b,rect));targets.push({b,zone,i});
 });
 const verify=button("wr-verify wd-verify","Erantzuna egiaztatu");verify.dataset.wdVerify="";overlay.append(box(verify,[1293,819,316,89]));
 function closeMenu(focus=false){if(!dateMenu)return;const {menu,trigger}=dateMenu;menu.remove();dateMenu=null;trigger.setAttribute("aria-expanded","false");if(focus)trigger.focus()}
 function openMenu(i,trigger){
  if(dateMenu?.i===i){closeMenu(true);return}closeMenu();selected=null;render();
  const menu=document.createElement("section");menu.className="wd-date-menu";menu.setAttribute("role","dialog");menu.setAttribute("aria-label",zoneLabel("dates",i)+" · Gertakaria aukeratu");
  const heading=document.createElement("div");heading.className="wd-date-heading";heading.textContent=zoneLabel("dates",i)+" · Aukeratu gertakaria";
  const dismiss=button("wd-date-dismiss","Itxi");dismiss.textContent="×";dismiss.addEventListener("click",()=>closeMenu(true));heading.append(dismiss);menu.append(heading);
  for(const card of CARDS.filter(c=>c.group==="dates")){
   const b=button("wd-event-card",card.label);b.dataset.wdEvent=card.id;
   const portrait=document.createElement("img");portrait.className="wd-event-portrait";portrait.src=portraits[card.id];portrait.alt="";portrait.draggable=false;portrait.width=78;portrait.height=108;
   const label=document.createElement("span");label.className="wd-event-text";label.textContent=card.label;b.append(portrait,label);
   const from=location(state,card.id);if(from)b.classList.add("assigned");
   b.addEventListener("click",()=>{change("dates",i,card.id);trigger.focus()});menu.append(b);
  }
  if(state.dates[i]){const clear=button("wd-date-clear","Kendu");clear.textContent="↺ Kendu";clear.addEventListener("click",()=>{state=removeCard(state,state.dates[i]);message="";save();closeMenu();render();trigger.focus()});menu.append(clear)}
  overlay.append(menu);dateMenu={menu,trigger,i};trigger.setAttribute("aria-expanded","true");menu.querySelector(".wd-event-card").focus();
 }
 function render(){
  reader.disabled=!loaded;
  for(const {b,card} of sources){
   const used=!!location(state,card.id);b.classList.toggle("used",used);b.classList.toggle("selected",selected===card.id);
   b.setAttribute("aria-pressed",String(selected===card.id));b.setAttribute("aria-label",card.label+(used?" · Kendu edo mugitu":" · Hautatu edo arrastatu"));
   b.disabled=!loaded||passed;b.draggable=loaded&&!passed;
  }
  for(const {b,zone,i} of targets){
   const id=state[zone][i],card=getCard(id);b.replaceChildren();b.classList.toggle("filled",!!card);b.classList.toggle("selected",!!card&&selected===id);
   b.setAttribute("aria-label",zoneLabel(zone,i)+" · "+(card?.label||"Hutsik"));b.setAttribute("aria-pressed",String(!!card&&selected===id));
   b.disabled=!loaded||passed;b.draggable=loaded&&!passed&&!!card&&zone!=="dates";
   if(zone==="dates")b.setAttribute("aria-expanded",String(dateMenu?.i===i));
   if(card){
    const token=document.createElement("span");token.className="wr-token wd-token";
    if(zone!=="dates"){const picture=crop(card.crop);const caption=document.createElement("span");caption.className="wd-caption";caption.textContent=card.label;token.append(picture,caption)}
    else token.textContent=card.label;
    b.append(token);
   }
  }
  verify.disabled=!loaded||passed||!isReady(state);verify.classList.toggle("verified",passed);
  status.textContent=message||(!loaded?"Irudia kargatzen…":passed?"✓ Proba gaindituta.":(preview?"Irakaslearen aurrebista · ":"")+"Sailkatu dokumentuak eta sakatu daten laukietan gertakaria aukeratzeko.");
  status.classList.toggle("success",passed);reset.disabled=!loaded;next.hidden=!(loaded&&(passed||preview));
 }
 function change(zone,i,id){
  if(!loaded||passed||!allowed(zone,id))return;
  state=moveCard(state,zone,i,id);selected=null;message="";closeMenu();save();render();
 }
 reset.addEventListener("click",()=>{if(!confirmReset(passed,preview))return;state=emptyState();passed=false;selected=null;message="";closeMenu();save();render()});
 overlay.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||!loaded||passed)return;
  if(dateMenu&&!dateMenu.menu.contains(b))closeMenu();
  if(b.hasAttribute("data-wd-verify")){
   if(!isReady(state))return;passed=verifyState(state);selected=null;message=passed?"✓ Proba gaindituta.":"Berrikusi erantzun guztiak eta saiatu berriro.";save();render();return;
  }
  if(b.dataset.wdSource){const id=b.dataset.wdSource;if(location(state,id)){state=removeCard(state,id);selected=null;save()}else selected=selected===id?null:id;message="";render();return}
  if(b.dataset.wdZone){
   const zone=b.dataset.wdZone,i=Number(b.dataset.wdIndex);
   if(zone==="dates"){openMenu(i,b);return}
   if(selected){change(zone,i,selected);return}
   if(state[zone][i]){selected=state[zone][i];message="";render()}
  }
 });
 overlay.addEventListener("dragstart",e=>{
  const b=e.target.closest("[data-wd-source],[data-wd-zone]");if(!b||!loaded||passed||!e.dataTransfer)return;
  const id=b.dataset.wdSource??state[b.dataset.wdZone]?.[Number(b.dataset.wdIndex)],card=getCard(id);
  if(!card||card.group==="dates"){e.preventDefault();return}
  closeMenu();dragged=id;selected=id;e.dataTransfer.setData("text/plain",id);e.dataTransfer.effectAllowed="move";
  try{dragCard(image,stage,overlay,e,card)}catch{}
 });
 overlay.addEventListener("dragover",e=>{const b=e.target.closest("[data-wd-zone]");if(!b||!dragged||passed||!allowed(b.dataset.wdZone,dragged))return;e.preventDefault();b.classList.add("over");e.dataTransfer.dropEffect="move"});
 overlay.addEventListener("dragleave",e=>e.target.closest("[data-wd-zone]")?.classList.remove("over"));
 overlay.addEventListener("drop",e=>{const b=e.target.closest("[data-wd-zone]");if(!b||!dragged||passed||!allowed(b.dataset.wdZone,dragged))return;e.preventDefault();b.classList.remove("over");change(b.dataset.wdZone,Number(b.dataset.wdIndex),dragged);dragged=null});
 overlay.addEventListener("dragend",()=>{dragged=null;overlay.querySelectorAll(".over").forEach(n=>n.classList.remove("over"));render()});
 const escape=e=>{if(e.key!=="Escape"||e.defaultPrevented)return;e.preventDefault();e.stopPropagation();if(dateMenu)closeMenu(true);else if(selected){selected=null;message="";render()}else onBack?.()};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 render();
 image.onload=()=>{if(!stage.isConnected)return;if(image.naturalWidth!==1672||image.naturalHeight!==941){message="Irudiaren neurria ez da zuzena.";retry.show();render();return}loaded=true;retry.hide();preloadNext(stage,"aliantza-sekretuak.png");overlay.hidden=false;render();const enhance=()=>{if(stage.isConnected)enhanceResearchArt(image,stage)};if(typeof requestIdleCallback==="function")requestIdleCallback(enhance,{timeout:1000});else requestAnimationFrame(enhance)};
 image.onerror=()=>{if(stage.isConnected){message="Irudia ezin izan da kargatu.";retry.show();render()}};
 const retry=imageRetry(bar,()=>{message="";render();image.removeAttribute("src");image.src=artwork});
 image.src=artwork;back.focus({preventScroll:true});
}
