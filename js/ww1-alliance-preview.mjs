import {prepareAllianceFlags} from "./ww1-alliance-flags.mjs?v=2";
import {TERRITORIES,MAP_CLIP} from "./ww1-alliance-map.mjs?v=2";
import {COUNTRIES,TARGETS,GROUPS,country,emptyState,cleanState,location,move,remove,ready,verify as check} from "./ww1-alliance-logic.mjs?v=1";
import {enhanceResearchArt} from "./ww1-research-hd.mjs?v=1";
const artwork=new URL("../assets/aliantza-sekretuak.png",import.meta.url).href;
const W=1648,H=928,NS="http://www.w3.org/2000/svg";
const KEY="inperialismoa:ww1:aliantzak:v1:";
const replacementFlags=Object.freeze({
 austria:new URL("../assets/ww1-aliantzak/austria.webp",import.meta.url).href,
 errusia:new URL("../assets/ww1-aliantzak/errusia.webp",import.meta.url).href
});
const box=(n,[x,y,w,h])=>{Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n};
function button(cls,label){const b=document.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);return b}
function svg(tag,attrs={}){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
function flag(card,flagArt){
 const n=document.createElement("img");n.className="wa-flag";n.src=flagArt.get(card.id).url;n.alt="";n.draggable=false;return n;
}
const names={aliantza:"Aliantza Hirukoitza",entente:"Entente Hirukoitza"};
const colors={aliantza:"#922e28",entente:"#315775"};
function dragSlip(stage,overlay,e,card,flagArt){
 const width=Math.round(stage.clientWidth*233/W),height=Math.round(stage.clientWidth*80/W);if(width<20||height<10)return;
 const dpr=Math.min(window.devicePixelRatio||1,2),c=document.createElement("canvas");c.width=Math.round(width*dpr);c.height=Math.round(height*dpr);
 c.style.cssText="position:fixed;left:-1000px;top:0;width:"+width+"px;height:"+height+"px;pointer-events:none";
 const ctx=c.getContext("2d");if(!ctx)return;ctx.scale(dpr,dpr);
 ctx.beginPath();ctx.roundRect(.5,.5,width-1,height-1,Math.max(3,width*.025));ctx.fillStyle="#efdab0";ctx.fill();ctx.strokeStyle="#9f7b4a";ctx.stroke();
 const fw=134,fh=88,maxW=width*.30,maxH=height*.72,s=Math.min(maxW/fw,maxH/fh),dw=fw*s,dh=fh*s;
 const dx=(width*.36-dw)/2,dy=(height-dh)/2;
 ctx.imageSmoothingQuality="high";ctx.drawImage(flagArt.get(card.id).canvas,dx,dy,dw,dh);
 ctx.font="bold "+Math.max(8,height*.25)+"px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#302419";
 const label=card.label,maxText=width*.59;let lines=[label];
 if(ctx.measureText(label).width>maxText){lines=label==="Austria-Hungaria"?["Austria-","Hungaria"]:label.split(" ")}
 lines.forEach((s,i)=>ctx.fillText(s,width*.665,height/2+(i-(lines.length-1)/2)*height*.27,maxText));
 overlay.append(c);e.dataTransfer.setDragImage(c,width/2,height/2);requestAnimationFrame(()=>c.remove());
}
export function showAlliancePreview(root,{scope=null,preview=false,onBack,onExit}={}){
 const stage=document.createElement("div");stage.className="wa-static-stage wa-alliance-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · 1. misioa · 3. ariketa · Aliantza sekretuak. Europako mapa eskematikoa eta bi aliantzen espedienteak.";image.draggable=false;
 const overlay=document.createElement("div");overlay.className="wa-static-overlay wa-alliance-overlay";overlay.hidden=true;
 stage.append(image,overlay);
 const bar=document.createElement("footer");bar.className="wr-toolbar wa-alliance-toolbar";
 const back=button("wa-static-back","2. ariketara itzuli");back.dataset.allianceBack="";back.textContent="← 2. ariketa";back.addEventListener("click",onBack);
 const status=document.createElement("p");status.className="wr-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const reset=button("wa-static-back","Berriro hasi");reset.textContent="↺ Berriro hasi";reset.dataset.allianceReset="";
 const exit=button("wa-static-back","Operazio gelara");exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 bar.append(back,status,reset,exit);
 root.setAttribute("aria-label","3. ariketa · Aliantza sekretuak");root.replaceChildren(stage,bar);
 const key=!preview&&scope?KEY+scope:null;
 let state=emptyState(),selected=null,dragged=null,passed=false,loaded=false,message="";
 try{if(key){const saved=JSON.parse(sessionStorage.getItem(key));state=cleanState(saved?.state);passed=saved?.passed===true&&check(state)}}catch{}
 const save=()=>{try{if(key)sessionStorage.setItem(key,JSON.stringify({state,passed}))}catch{}};
 // The original illustration is unchanged. Mask the revealing colors only in
 // the map area. Its printed boundaries are schematic, not assessed polygons.
 const mapArt=svg("svg",{class:"wa-map-neutral",viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"none","aria-hidden":"true"});
 const defs=svg("defs"),clip=svg("clipPath",{id:"wa-map-clip"});
 clip.append(svg("path",{d:MAP_CLIP,transform:"translate(550 200)"}));
 // Also cover every drawn territory so no original alliance color leaks at a traced edge.
 for(const d of Object.values(TERRITORIES))clip.append(svg("path",{d,transform:"translate(550 200)"}));
 const filter=svg("filter",{id:"wa-map-neutral-filter","color-interpolation-filters":"sRGB"});
 filter.append(svg("feColorMatrix",{type:"matrix",values:".28 .56 .16 0 .025 .26 .52 .15 0 .015 .22 .44 .12 0 .005 0 0 0 1 0"}));
 defs.append(clip,filter);mapArt.append(defs,svg("image",{href:artwork,width:W,height:H,preserveAspectRatio:"none","clip-path":"url(#wa-map-clip)",filter:"url(#wa-map-neutral-filter)"}));
 overlay.append(mapArt);
 const territoryLayer=svg("svg",{class:"wa-map-territories",viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"none","aria-hidden":"true"});
 const territoryNodes=new Map(),territoryDefs=svg("defs");
 territoryLayer.append(territoryDefs);
 for(const card of COUNTRIES){
  // Clip each fill independently; subtract all other countries and keep an
  // extra inward safety margin so antialiasing cannot spill across boundaries.
  const mask=svg("mask",{id:"wa-interior-"+card.id,maskUnits:"userSpaceOnUse",x:0,y:0,width:750,height:555});
  mask.append(svg("rect",{x:0,y:0,width:750,height:555,fill:"black"}));
  mask.append(svg("path",{d:TERRITORIES[card.id],fill:"white",stroke:"black","stroke-width":2.4,"stroke-linejoin":"round"}));
  for(const other of COUNTRIES)if(other.id!==card.id)mask.append(svg("path",{d:TERRITORIES[other.id],fill:"black",stroke:"black","stroke-width":2}));
  territoryDefs.append(mask);
  const path=svg("path",{d:TERRITORIES[card.id],transform:"translate(550 200)","data-wa-territory":card.id,"data-alliance":"",fill:"transparent",stroke:"none",mask:"url(#wa-interior-"+card.id+")"});
  territoryNodes.set(card.id,path);territoryLayer.append(path);
 }
 overlay.append(territoryLayer);
 const connections=svg("svg",{class:"wa-map-connections",viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"none","aria-hidden":"true"});overlay.append(connections);
 const pins=svg("svg",{class:"wa-map-pins",viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"none","aria-hidden":"true"});overlay.append(pins);
 const count=document.createElement("span");count.className="wa-country-count";count.textContent="(6)";overlay.append(box(count,[412,816,47,27]));
 const sources=[],targets=[];let flagArt=new Map();
 for(const card of COUNTRIES){
  for(const [kind,rect] of [["flag",card.source],["map",card.map]]){
   const b=button("wr-source wa-country-source wa-country-"+kind,card.label);b.dataset.waCountry=card.id;b.dataset.waOrigin=kind;
   // The original three reference flags stay untouched in the tray.
   // The other flags receive a matching printed-paper patch once art is ready.
   overlay.append(box(b,rect));sources.push({b,card,kind});
  }
 }
 for(const group of GROUPS)TARGETS[group].forEach((rect,i)=>{
  const b=button("wr-target wa-alliance-target",names[group]+" · "+(i+1)+". lekua");b.dataset.waGroup=group;b.dataset.waIndex=String(i);overlay.append(box(b,rect));targets.push({b,group,i});
 });
 const verify=button("wr-verify wa-alliance-verify","Erantzuna egiaztatu");verify.dataset.waVerify="";overlay.append(box(verify,[1355,781,278,101]));
 function drawMap(){
  connections.replaceChildren();pins.replaceChildren();
  for(const card of COUNTRIES){
   const assigned=location(state,card.id)?.group||"",path=territoryNodes.get(card.id);
   path.setAttribute("data-alliance",assigned);
   path.setAttribute("fill",assigned?(assigned==="aliantza"?"#c9473a":"#377fae"):"transparent");
   path.setAttribute("fill-opacity",assigned?".55":"0");
   // No outward stroke, shadow or glow: color is confined to the interior mask.
   path.setAttribute("stroke","none");
  }
  // No correctness cue until the entire answer has been verified.
  if(passed){
   for(const g of GROUPS){
    const cards=state[g].map(country);
    for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
     const [x1,y1]=cards[i].pin,[x2,y2]=cards[j].pin;
     connections.append(svg("line",{x1,y1,x2,y2,stroke:"#f5e1b4","stroke-width":5,opacity:.85,"stroke-linecap":"round"}),svg("line",{x1,y1,x2,y2,stroke:colors[g],"stroke-width":2.7,"stroke-dasharray":"7 5","stroke-linecap":"round"}));
    }
   }
  }
  for(const card of COUNTRIES){
   const [x,y]=card.pin,from=location(state,card.id),fill=from?colors[from.group]:"#786747";
   const mark=svg("g");
   if(selected===card.id)mark.append(svg("circle",{cx:x,cy:y,r:19,fill:"#f6d88c",opacity:.50}),svg("circle",{cx:x,cy:y,r:15,fill:"none",stroke:"#ffe1a0","stroke-width":2}));
   mark.append(svg("circle",{cx:x+1,cy:y+2,r:10,fill:"#322519",opacity:.48}),svg("circle",{cx:x,cy:y,r:9.5,fill,stroke:"#e6c58e","stroke-width":1.7}),svg("circle",{cx:x-2.6,cy:y-3.1,r:2.4,fill:"#fff1d2",opacity:.75}));
   pins.append(mark);
  }
 }
 function render(){
  for(const {b,card,kind} of sources){
   const used=!!location(state,card.id);b.classList.toggle("used",used&&kind==="flag");b.classList.toggle("selected",selected===card.id);
   b.setAttribute("aria-pressed",String(selected===card.id));b.setAttribute("aria-label",card.label+(kind==="map"?" · Mapa":" · Bandera")+(used?" · Esleituta":""));
   b.disabled=!loaded||passed;b.draggable=loaded&&!passed;
  }
  for(const {b,group,i} of targets){
   const id=state[group][i],card=country(id);b.replaceChildren();b.classList.toggle("filled",!!card);b.classList.toggle("selected",!!card&&selected===id);
   b.setAttribute("aria-label",names[group]+" · "+(i+1)+". lekua · "+(card?.label||"Hutsik"));b.setAttribute("aria-pressed",String(!!card&&selected===id));
   b.disabled=!loaded||passed;b.draggable=loaded&&!passed&&!!card;
   if(card){const token=document.createElement("span");token.className="wr-token wa-alliance-token";const label=document.createElement("span");label.className="wa-alliance-label";label.textContent=card.label;if(loaded)token.append(flag(card,flagArt));token.append(label);b.append(token)}
  }
  drawMap();verify.disabled=!loaded||passed||!ready(state);verify.classList.toggle("verified",passed);reset.disabled=!loaded;
  status.textContent=message||(!loaded?"Irudia kargatzen…":passed?"✓ Proba gaindituta.":(preview?"Irakaslearen aurrebista · ":"")+"Gerra aurreko aliantzak · Hautatu mapan edo arrastatu banderak.");
  status.classList.toggle("success",passed);
 }
 function change(group,i,id){if(!loaded||passed||!country(id))return;state=move(state,group,i,id);selected=null;message="";save();render()}
 reset.addEventListener("click",()=>{state=emptyState();passed=false;selected=null;dragged=null;message="";save();render()});
 overlay.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||!loaded||passed)return;
  if(b.hasAttribute("data-wa-verify")){if(!ready(state))return;passed=check(state);selected=null;message=passed?"✓ Proba gaindituta.":"Ez da zuzena. Saiatu berriro.";save();render();return}
  if(b.dataset.waCountry){const id=b.dataset.waCountry;if(b.dataset.waOrigin==="flag"&&location(state,id)){state=remove(state,id);selected=null;save()}else selected=selected===id?null:id;message="";render();return}
  if(b.dataset.waGroup){const g=b.dataset.waGroup,i=Number(b.dataset.waIndex);if(selected){change(g,i,selected);return}if(state[g][i]){selected=state[g][i];message="";render()}}
 });
 overlay.addEventListener("dragstart",e=>{
  const b=e.target.closest("[data-wa-country],[data-wa-group]");if(!b||!loaded||passed||!e.dataTransfer)return;
  const id=b.dataset.waCountry??state[b.dataset.waGroup]?.[Number(b.dataset.waIndex)],card=country(id);
  if(!card){e.preventDefault();return}dragged=id;selected=id;e.dataTransfer.setData("text/plain",id);e.dataTransfer.effectAllowed="move";
  try{dragSlip(stage,overlay,e,card,flagArt)}catch{}
 });
 overlay.addEventListener("dragover",e=>{const b=e.target.closest("[data-wa-group]");if(!b||!dragged||passed)return;e.preventDefault();b.classList.add("over");e.dataTransfer.dropEffect="move"});
 overlay.addEventListener("dragleave",e=>e.target.closest("[data-wa-group]")?.classList.remove("over"));
 overlay.addEventListener("drop",e=>{const b=e.target.closest("[data-wa-group]");if(!b||!dragged||passed)return;e.preventDefault();b.classList.remove("over");change(b.dataset.waGroup,Number(b.dataset.waIndex),dragged);dragged=null});
 overlay.addEventListener("dragend",()=>{dragged=null;overlay.querySelectorAll(".over").forEach(n=>n.classList.remove("over"));render()});
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(selected){selected=null;render()}else onBack?.()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 render();
 image.onload=async()=>{
  if(!stage.isConnected)return;
  if(image.naturalWidth!==1670||image.naturalHeight!==941){message="Irudiaren neurria ez da zuzena.";render();return}
  try{
   flagArt=await prepareAllianceFlags(image,COUNTRIES,replacementFlags);
   if(!stage.isConnected)return;
   for(const {b,card,kind} of sources){
    const patch=flagArt.get(card.id)?.patch;if(kind!=="flag"||!patch)continue;
    const img=document.createElement("img");img.className="wa-printed-flag-patch";img.src=patch.url;img.alt="";img.draggable=false;
    const [x,y,w,h]=patch.rect,[sx,sy,sw,sh]=card.source;
    Object.assign(img.style,{left:((x-sx)/sw*100)+"%",top:((y-sy)/sh*100)+"%",width:(w/sw*100)+"%",height:(h/sh*100)+"%"});
    b.append(img);
   }
  }catch{message="Banderak ezin izan dira kargatu.";render();return}
  loaded=true;overlay.hidden=false;render();
  const enhance=()=>{if(stage.isConnected)enhanceResearchArt(image,stage)};
  if(typeof requestIdleCallback==="function")requestIdleCallback(enhance,{timeout:1000});else requestAnimationFrame(enhance);
 };
 image.onerror=()=>{if(stage.isConnected){message="Irudia ezin izan da kargatu.";render()}};
 image.src=artwork;back.focus({preventScroll:true});
}
