import {preloadNext,confirmReset,imageRetry} from "./ww1-m1-flow.mjs";
import {readDraft,writeDraft} from "./ww1-m1-storage.mjs?v=1";
import {showBalkanPreview} from "./ww1-balkan-preview.mjs?v=m1-flow2";
import {paintBosniaSheets} from "./ww1-bosnia-print.mjs?v=1908polish3";
import {illustratedAnswer} from "./ww1-bosnia-visuals.mjs?v=2";
import {MAP_RECT,BOSNIA,ILLUSTRATED_MAP_RECT,ILLUSTRATED_BOSNIA,OPTIONS,emptyState,restoreMapState,cleanPoint,mapPoint,ready,verify as check} from "./ww1-bosnia-logic.mjs?v=1908polish3";
const artwork=new URL("../assets/ekialdeko-auzia-kontzeptua.png",import.meta.url).href;
const headerArtwork=new URL("../assets/europa-bolbora-upela.webp",import.meta.url).href;
const mapArtwork=new URL("../assets/ww1-bolbora/1908/ekialdeko-auzia-mapa-eu.svg",import.meta.url).href;
const illustratedMapArtwork=new URL("../assets/ww1-bolbora/1908/ekialdeko-auzia-ilustrazioa.png",import.meta.url).href;
const W=1648,H=928,NS="http://www.w3.org/2000/svg",KEY="inperialismoa:ww1:bolbora:1908:v1:";
const box=(n,[x,y,w,h])=>{Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n};
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(cls,label){const b=el("button",cls);b.type="button";b.setAttribute("aria-label",label);return b}
function svg(tag,attrs){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
function crop(image,rect){const [x,y,w,h]=rect,c=document.createElement("canvas");c.width=w*2;c.height=h*2;const ctx=c.getContext("2d");ctx.imageSmoothingQuality="high";ctx.drawImage(image,x*image.naturalWidth/W,y*image.naturalHeight/H,w*image.naturalWidth/W,h*image.naturalHeight/H,0,0,c.width,c.height);return c.toDataURL("image/png")}
export function showBosniaPreview(root,{scope=null,preview=false,onBack,onExit}={}){
 const stage=el("div","wa-static-stage wa-crisis-stage wa-bosnia-stage");
 const image=el("img","wa-static-art");image.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · 2. oroitzapena · Ekialdeko Auzia (1908)";image.draggable=false;image.hidden=true;
 const overlay=el("div","wa-static-overlay wx-overlay");overlay.hidden=true;
 const bar=el("footer","wr-toolbar wa-crisis-toolbar wa-bosnia-toolbar");
 const back=button("wa-static-back","1. oroitzapenera itzuli");back.textContent="← 1. oroitzapena";back.dataset.bosniaBack="";back.addEventListener("click",()=>onBack?.());
 const status=el("p","wr-status","Irudia kargatzen…");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const reset=button("wa-static-back","Berriro hasi");reset.textContent="↺ Berriro hasi";reset.dataset.bosniaReset="";
 const exit=button("wa-static-back","Operazio gelara");exit.textContent="Operazio gelara";exit.addEventListener("click",()=>onExit?.());
 const next=button("wa-static-back wr-next","1912–1913 · Balkanetako Gerrak");next.textContent="1912–1913 →";next.dataset.bosniaNextMemory="1912-1913";next.hidden=true;
 next.addEventListener("click",()=>{if(!loaded||(!passed&&!preview))return;
  showBalkanPreview(root,{scope,preview,onBack:()=>{root.setAttribute("aria-label","4. ariketa · 2. oroitzapena · Ekialdeko Auzia");root.replaceChildren(stage,bar);render();next.focus({preventScroll:true})},onExit});
 });
 bar.append(back,status,reset,exit,next);stage.append(image,overlay);
 root.setAttribute("aria-label","4. ariketa · 2. oroitzapena · Ekialdeko Auzia");root.replaceChildren(stage,bar);
 const key=!preview&&scope?KEY+scope:null;
 let state=emptyState(),passed=false,loaded=false,message="",cursor={x:448,y:395};
 let saved=null,mapVersion=1,mapRect=MAP_RECT,polygon=BOSNIA;
 try{if(key)saved=JSON.parse(readDraft(key))}catch{}
 const save=()=>{try{if(key)writeDraft(key,JSON.stringify({state,passed,mapVersion}))}catch{}};
 const maps=[];
 function choosePoint(p){if(!loaded||passed||!cleanPoint(p))return;state={...state,point:p};cursor={...p};message="";save();render()}
 function mapSurface(cls){
  const area=button("wx-map-surface "+cls,"6. Non dago Bosnia-Herzegovina? Hautatu mapan. Geziekin mugitu eta Sartu sakatu.");
  const ink=svg("svg",{viewBox:"0 0 896 790",preserveAspectRatio:"none","aria-hidden":"true"});
  const shape=svg("polygon",{points:BOSNIA.map(p=>p.join(",")).join(" "),class:"wx-bosnia-outline"});shape.style.display="none";
  const cross=svg("g",{class:"wx-cursor"});cross.append(svg("circle",{r:12,fill:"none",stroke:"#fff4d3","stroke-width":4}),svg("path",{d:"M-19 0H19M0 -19V19",stroke:"#77331f","stroke-width":3}));
  const pin=svg("g",{class:"wx-pin"});pin.append(svg("ellipse",{cx:2,cy:1,rx:11,ry:4,fill:"#432b1e",opacity:".26"}),svg("path",{d:"M0 0L-3 -21L3 -21Z",fill:"#673a23",stroke:"#fff0c1","stroke-width":1}),svg("circle",{cx:0,cy:-23,r:8,fill:"#8f3025",stroke:"#f5dba4","stroke-width":2.5}),svg("circle",{cx:-2.5,cy:-26,r:2.4,fill:"#f1ab80"}));
  ink.append(shape,cross,pin);area.append(ink);maps.push({area,shape,cross,pin});
  area.addEventListener("click",e=>{if(e.detail===0){choosePoint(cursor);return}const point=mapPoint(e.clientX,e.clientY,ink.getBoundingClientRect());if(point)choosePoint(point)});
  area.addEventListener("keydown",e=>{if(!loaded||passed)return;const d=e.shiftKey?30:8;const delta={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];if(delta){e.preventDefault();cursor={x:Math.max(4,Math.min(892,cursor.x+delta[0])),y:Math.max(4,Math.min(786,cursor.y+delta[1]))};render()}});
  return area;
 }
 const mainMap=mapSurface("wx-main-map");mainMap.dataset.wxMap="";Object.assign(mainMap.style,{backgroundImage:'url("'+mapArtwork+'")',backgroundSize:"100% 100%",backgroundRepeat:"no-repeat"});overlay.append(box(mainMap,MAP_RECT));
 const zoom=button("wx-zoom","Mapa handitu");zoom.dataset.wxZoom="";zoom.title="Mapa handitu";
 const glass=svg("svg",{viewBox:"0 0 32 32","aria-hidden":"true"});glass.append(svg("circle",{cx:13,cy:12,r:7,fill:"none",stroke:"currentColor","stroke-width":2}),svg("path",{d:"M18 18L26 26M9 12H17M13 8V16",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round"}));zoom.append(glass);overlay.append(box(zoom,[550,356,38,38]));
 const dialog=el("div","wx-map-dialog");dialog.hidden=true;dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");dialog.setAttribute("aria-label","Ekialdeko Auzia · mapa handitua");
 const zoomPaper=el("section","wx-map-paper"),head=el("div","wx-zoom-head");head.append(el("strong","","6. Non dago Bosnia-Herzegovina?"));
 const close=button("wx-zoom-close","Mapa itxi");close.textContent="×";head.append(close);
 const frame=el("div","wx-map-frame"),enlarged=el("img","wx-map-image");enlarged.alt="Ekialdeko Auziaren mapa historiko eskematikoa, 1875–1908; Balkanetako estatuak, inperioak eta eskualdeak euskaraz";enlarged.draggable=false;
 const zoomSurface=mapSurface("wx-large-map");zoomSurface.dataset.wxZoomMap="";frame.append(enlarged,zoomSurface);
 const done=button("wx-zoom-done","Itzuli ariketara");done.textContent="Itzuli ariketara →";
 const foot=el("div","wx-zoom-foot");foot.append(el("span","","Hautatu puntu bat mapan, edo erabili geziak eta Sartu tekla."),done);zoomPaper.append(head,frame,foot);dialog.append(zoomPaper);
 function closeZoom(){dialog.hidden=true;zoom.focus({preventScroll:true})}
 zoom.addEventListener("click",()=>{if(!loaded)return;dialog.hidden=false;(passed?close:zoomSurface).focus({preventScroll:true})});
 close.addEventListener("click",closeZoom);done.addEventListener("click",closeZoom);
 dialog.addEventListener("click",e=>{if(e.target===dialog)closeZoom()});
 dialog.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeZoom()}else if(e.key==="Tab"){const list=[close,...(passed?[]:[zoomSurface]),done],i=list.indexOf(document.activeElement);e.preventDefault();list[(i+(e.shiftKey?-1:1)+list.length)%list.length].focus()}});
 const answers=[],rows={empire:[367,152],event:[580,157]};
 for(const [group,items] of Object.entries(OPTIONS))items.forEach(([id,label],i)=>{
  const b=button("wx-answer",label);b.dataset.wxQuestion=group;b.dataset.wxAnswer=id;
  b.classList.add("wx-illustrated-answer");illustratedAnswer(b,id,label);
  b.addEventListener("click",()=>{if(!loaded||passed)return;state={...state,[group]:id};message="";save();render()});
  overlay.append(box(b,[1124+i*148,rows[group][0],140,rows[group][1]]));answers.push({b,group,id});
 });
 const verify=button("wr-verify wx-verify","Erantzuna egiaztatu");verify.dataset.wxVerify="";overlay.append(box(verify,[1280,750,350,113]));
 overlay.append(dialog);
 verify.addEventListener("click",()=>{if(!loaded||passed||!ready(state))return;passed=check(state,polygon);message=passed?"✓ Ekialdeko Auziaren oroitzapena gaindituta.":"Berrikusi erantzun guztiak eta saiatu berriro.";save();render()});
 reset.addEventListener("click",()=>{if(!confirmReset(passed,preview))return;state=emptyState();passed=false;message="";cursor={x:448,y:395};save();render()});
 function render(){
  for(const {area,shape,cross,pin} of maps){area.disabled=!loaded||passed;area.setAttribute("aria-pressed",String(!!state.point));shape.style.display=passed?"":"none";cross.setAttribute("transform","translate("+cursor.x+" "+cursor.y+")");pin.style.display=state.point?"":"none";if(state.point)pin.setAttribute("transform","translate("+state.point.x+" "+state.point.y+")")}
  for(const {b,group,id} of answers){const selected=state[group]===id;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected));b.disabled=!loaded||passed;b.classList.toggle("wx-correct",passed&&selected)}
  verify.disabled=!loaded||passed||!ready(state);verify.classList.toggle("verified",passed);zoom.disabled=!loaded;reset.disabled=!loaded;
  next.hidden=!(loaded&&(passed||preview));bar.style.gridTemplateColumns=next.hidden?"":"auto minmax(0,1fr) auto auto auto";
  const count=Number(!!state.point)+Number(!!state.empire)+Number(!!state.event);
  status.textContent=message||(!loaded?"Irudia kargatzen…":passed?"✓ Ekialdeko Auziaren oroitzapena gaindituta.":(preview?"Irakaslearen aurrebista · ":"")+count+"/3 · Sakatu mapa, edo mugitu geziz eta sakatu Sartu.");status.classList.toggle("success",passed);
 }
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!dialog.hidden)closeZoom();else onBack?.()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);render();
 image.onload=async()=>{if(!stage.isConnected)return;if(image.naturalWidth!==1672||image.naturalHeight!==941){message="Irudiaren neurria ez da zuzena.";retry.show();render();return}
  try{stage.style.setProperty("--wx-paper",'url("'+crop(image,[1045,382,35,92])+'")');// Prefer the approved original illustration when available, otherwise retain the current SVG.
  try{enlarged.src=illustratedMapArtwork;await enlarged.decode();if(enlarged.naturalWidth!==1536||enlarged.naturalHeight!==1024)throw Error("Unexpected map dimensions");mapVersion=2}catch{enlarged.src=mapArtwork;await enlarged.decode()}
  if(!stage.isConnected)return;
  if(mapVersion===2){
   mapRect=ILLUSTRATED_MAP_RECT;polygon=ILLUSTRATED_BOSNIA;mainMap.dataset.wxMapVersion="2";
   box(mainMap,mapRect);mainMap.style.backgroundImage='url("'+illustratedMapArtwork+'")';
   box(zoom,[550,348,38,38]);zoomPaper.style.width="76%";frame.style.aspectRatio="3 / 2";
   enlarged.alt="Ekialdeko Auziaren mapa ilustratua, 1908; Balkanetako estatuak eta inperioak euskaraz";
   for(const {shape} of maps)shape.setAttribute("points",polygon.map(q=>q.join(",")).join(" "));
  }
  ({state,passed}=restoreMapState(saved,mapVersion));if(state.point)cursor={...state.point};if(saved)save();}catch{message="Mapa ezin izan da kargatu.";retry.show();render();return}
  const header=new Image();header.src=headerArtwork;try{await header.decode()}catch{}if(!stage.isConnected)return;
  try{const printed=paintBosniaSheets(image,enlarged,mapRect,header.naturalWidth?header:null);if(printed)stage.insertBefore(printed,overlay)}catch{/* Retain the approved PNG if canvas is unavailable. */}
  loaded=true;retry.hide();preloadNext(stage,"balkanetako-gerrak-kontzeptua.png");render();overlay.hidden=false;image.hidden=false;
 };
 image.onerror=()=>{if(stage.isConnected){message="1908ko irudia ezin izan da kargatu.";retry.show();render()}};const retry=imageRetry(bar,()=>{message="";render();image.removeAttribute("src");image.src=artwork});
 image.src=artwork;back.focus({preventScroll:true});
}
