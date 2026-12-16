import {preloadNext,confirmReset,imageRetry} from "./ww1-m1-flow.mjs";
import {inLost,verifyBalkanDraft} from "./ww1-balkan-logic.mjs";
import {readDraft,writeDraft} from "./ww1-m1-storage.mjs?v=1";
import {showReflection} from "./ww1-reflection.mjs?v=m1-flow2";
// Interactive overlays on the approved original artwork; coordinates refer to its 1672 × 880 body.
const headerArtwork=new URL("../assets/europa-bolbora-upela.webp",import.meta.url).href;
const bodyArtwork=new URL("../assets/balkanetako-gerrak-kontzeptua.png",import.meta.url).href;
const W=1672,H=880;
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(label,callback){const n=el("button","wa-static-back",label);n.type="button";n.addEventListener("click",()=>callback?.());return n}
function box(n,[x,y,w,h]){Object.assign(n.style,{position:"absolute",left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n}
export function showBalkanPreview(root,{scope=null,preview=false,onBack,onExit,onNext}={}){
 const stage=el("div","wa-static-stage wa-crisis-stage wa-balkan-stage");
 Object.assign(stage.style,{overflow:"hidden",background:"#422618"});
 const header=el("div","wa-balkan-header");
 Object.assign(header.style,{position:"absolute",inset:"0 0 auto",height:"19.2%",overflow:"hidden"});
 const top=el("img","");top.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · Europa, bolbora-upela";top.draggable=false;
 Object.assign(top.style,{display:"block",width:"100%",height:"auto",pointerEvents:"none"});header.append(top);
 const art=el("img","wa-static-art wa-balkan-art");
 art.alt="3. oroitzapena · Balkanetako Gerrak (1912–1913). 1912–1913an Balkanetako Ligak Otomandar Inperioari eraso zion, eta hark Europan zituen lurralde gehienak galdu zituen.";art.draggable=false;
 Object.assign(art.style,{position:"absolute",left:"0",top:"19.2%",width:"100%",height:"80.8%",objectFit:"fill"});
 const overlay=el("div","bk-overlay");
 Object.assign(overlay.style,{position:"absolute",left:"0",top:"19.2%",width:"100%",height:"80.8%",zIndex:"30",pointerEvents:"auto",containerType:"inline-size"});
 const css=el("style","");
 css.textContent=`
 .bk-overlay .bk-hit{appearance:none;display:block;margin:0;padding:0;border:2px solid #a3692180;border-radius:8px;background:transparent;pointer-events:auto;box-shadow:none;cursor:pointer;color:#fff4d3;touch-action:manipulation}
 .bk-overlay .bk-hit:not(:disabled){pointer-events:auto}
 .bk-overlay .bk-hit:hover:not(:disabled){background:#fff1b320;border-color:#f8e0a2}
 .bk-overlay .bk-hit:focus-visible,.bk-overlay input:focus-visible{outline:3px solid #fff4d3;outline-offset:2px}
 .bk-overlay .bk-hit[aria-pressed=true]{border:3px solid #a36921;box-shadow:inset 0 0 0 2px #fff3c2,0 0 0 2px #613a1d;background:#f8d67825}
 .bk-overlay .bk-hit[data-result=correct]{border-color:#426b36;background:#63874730;box-shadow:inset 0 0 0 2px #e5f0cc}
 .bk-overlay .bk-hit[data-result=wrong]{border-color:#982e25;background:#a32e2533;box-shadow:inset 0 0 0 2px #ffd6b7}
 .bk-overlay .bk-mark{position:absolute;right:3%;top:3%;display:grid;place-items:center;min-width:1.9cqw;height:1.9cqw;padding:0 .2cqw;border:1px solid #f4e3b2;border-radius:50%;font:bold 1.35cqw Georgia,serif;background:#80521c;color:#fff4d3;pointer-events:none}
 .bk-overlay [data-result=correct] .bk-mark{background:#426b36}.bk-overlay [data-result=wrong] .bk-mark{background:#982e25}
 .bk-overlay .bk-action:disabled{cursor:not-allowed;background:#2e1e1547}
 .bk-overlay .bk-map-instruction{display:flex;align-items:center;justify-content:center;text-align:center;padding:0 .3cqw;font:bold .94cqw/1.1 Georgia,serif;color:#653a22;background:linear-gradient(100deg,#eed5a800,#ead2a6e8 8%,#ead2a6e8 92%,#eed5a800);pointer-events:none}
 .bk-overlay .bk-mapframe{pointer-events:auto}
 .bk-overlay .bk-original-grip{appearance:none;padding:0;margin:0;border:1px solid transparent;border-radius:50%;background:transparent;box-shadow:none;cursor:ew-resize;touch-action:none;pointer-events:auto;z-index:6}
 .bk-overlay .bk-original-grip:hover,.bk-overlay .bk-original-grip:focus-visible{outline:2px solid #f3d9a0;outline-offset:1px}
 .bk-overlay .bk-territory{appearance:none;display:block;padding:0;margin:0;border:1px solid transparent;border-radius:4px;background:transparent;box-shadow:none;cursor:crosshair;pointer-events:auto;touch-action:manipulation;min-width:0;min-height:0}
 .bk-overlay .bk-territory:disabled{cursor:default}
 .bk-overlay .bk-territory:not(:disabled):hover,.bk-overlay .bk-territory:focus-visible{border:2px solid #d5b36a;outline:1px solid #fff2cc;outline-offset:1px}
 .bk-overlay .bk-pin{position:absolute;width:1.75cqw;height:1.75cqw;transform:translate(-50%,-50%);display:grid;place-items:center;border:2px solid #fff1c8;border-radius:50%;background:#80521c;color:#fff4d3;font:bold 1.15cqw Georgia,serif;box-shadow:0 0 0 2px #56361e,0 .15cqw .25cqw #29170f;pointer-events:none}
 .bk-overlay .bk-pin[data-result=correct]{background:#426b36;box-shadow:0 0 0 2px #426b36}.bk-overlay .bk-pin[data-result=wrong]{background:#982e25;box-shadow:0 0 0 2px #982e25}
 .bk-overlay .bk-cross{position:absolute;transform:translate(-50%,-50%);color:#fff3ca;text-shadow:0 1px 3px #24150c;font:bold 2cqw Georgia,serif;pointer-events:none;display:none}
 .bk-overlay .bk-territory:focus-visible .bk-cross{display:block}
 .bk-overlay .bk-curtain{display:grid;place-items:center;overflow:hidden;background:repeating-linear-gradient(105deg,#d7b680 0,#e9cf9d 3px,#edd5a7 5px,#dfbd87 8px);border-left:2px solid #875b32;box-shadow:inset 0 0 1.5cqw #79533255;pointer-events:none}
 .bk-overlay .bk-curtain-label{color:#634026;text-align:center;font:bold 1.2cqw Georgia,serif;padding:0 .5cqw}
 .bk-overlay .bk-slide-control{display:flex;align-items:center;gap:.45cqw;background:linear-gradient(#f4e0b5,#d6ad75);border:1px solid #825e35;border-radius:.32cqw;padding:.18cqw .45cqw;box-shadow:0 .12cqw .25cqw #38251688;color:#56371f;font:bold .9cqw Georgia,serif;pointer-events:auto;z-index:5}
 .bk-overlay .bk-range{appearance:auto;position:static;flex:1;min-width:0;width:100%;height:1.4cqw;margin:0;opacity:1;accent-color:#79502a;cursor:ew-resize;touch-action:pan-y;pointer-events:auto}
 .bk-overlay .bk-map-instruction[data-result=wrong]{color:#982e25}.bk-overlay .bk-map-instruction[data-result=correct]{color:#426b36}
 .bk-overlay .bk-mapframe:focus-within{outline:3px solid #fff4d3;outline-offset:2px}
 .bk-overlay .bk-year{position:absolute;top:0;bottom:0;display:grid;place-content:center;text-align:center;padding:1%;font:bold 1.6cqw Georgia,serif;color:#59351f;line-height:1.2;background:linear-gradient(125deg,#d9bb84,#f4dfb0,#d6b17b)}
 .bk-overlay .bk-year small{font-size:.92cqw;font-weight:normal}
 `;
 const bar=el("footer","wr-toolbar wa-crisis-toolbar");
 const back=button("← 1908",onBack),exit=button("Operazio gelara",onExit);
 const status=el("p","wr-status","Irudia kargatzen…");status.setAttribute("role","status");status.setAttribute("aria-live","polite");bar.append(back,status,exit);
 let loaded=0,failed=false,selected={7:null,9:null},position=0,visited=false,mapPoint=null,cursor={x:944,y:446},checked=false,passed=false;
 const choices=[];
 const groups=[
 [7,[[747,86,260,160,"liga","Balkanetako Liga"],[1033,87,250,159,"austria","Austria-Hungariar Inperioa"],[1308,87,250,159,"errusia","Errusiar Inperioa"]]],
 [9,[[780,614,230,142,"otomandar","Otomandar Inperioa"],[1046,614,235,142,"austria","Austria-Hungariar Inperioa"],[1313,614,231,142,"errusia","Errusiar Inperioa"]]]
 ];
 const correct={7:"liga",9:"otomandar"};
 function hit(rect,label,cb){const b=el("button","bk-hit");b.type="button";b.setAttribute("aria-label",label);b.title=label;b.addEventListener("click",cb);overlay.append(box(b,rect));return b}
 for(const [q,items] of groups){for(const [x,y,w,h,id,label] of items){
  const b=hit([x,y,w,h],q+". "+label,()=>{if(passed)return;selected[q]=id;checked=false;passed=false;render()});
  b.dataset.balkanQuestion=String(q);b.dataset.balkanAnswer=id;
  const mark=el("span","bk-mark","");mark.setAttribute("aria-hidden","true");b.append(mark);choices.push({q,id,b,mark});
 }}
 // The original maps have different scales: reveal the 1913 panel without
 // pretending that their pixels are geographically co-registered.
 const instruction=box(el("div","bk-map-instruction"),[1010,305,548,31]);overlay.append(instruction);
 const mapframe=box(el("div","bk-mapframe"),[737,350,822,192]);overlay.append(mapframe);
 const before=el("button","bk-territory");before.type="button";before.dataset.balkanTerritory="";
 before.setAttribute("aria-label","8. 1911ko mapa: hautatu 1913an galdutako lurralde bat. Mugitu geziekin eta sakatu Sartu.");
 Object.assign(before.style,{position:"absolute",left:"0",top:"0",width:100*414/822+"%",height:"100%"});mapframe.append(before);
 const mark=el("span","bk-pin");mark.hidden=true;mark.setAttribute("aria-hidden","true");before.append(mark);
 const cross=el("span","bk-cross","＋");cross.setAttribute("aria-hidden","true");before.append(cross);
 // Interior of the red European territory in the printed 1911 illustration,
 // excluding the remaining eastern Thracian strip and Anatolia. This is a
 // pedagogical hit region for this artwork, not a georeferenced boundary.

 function locate(n,p){n.style.left=100*(p.x-737)/414+"%";n.style.top=100*(p.y-350)/192+"%"}
 function selectPoint(p){if(passed||!visited||loaded!==2||failed)return;mapPoint={x:p.x,y:p.y};cursor={...p};checked=false;passed=false;render()}
 before.addEventListener("click",e=>{if(e.detail===0){selectPoint(cursor);return}const b=before.getBoundingClientRect();if(!b.width||!b.height)return;selectPoint({x:737+414*(e.clientX-b.left)/b.width,y:350+192*(e.clientY-b.top)/b.height})});
 before.addEventListener("keydown",e=>{const step=e.shiftKey?24:7;const d={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];if(!d)return;e.preventDefault();cursor={x:Math.max(740,Math.min(1148,cursor.x+d[0])),y:Math.max(353,Math.min(539,cursor.y+d[1]))};locate(cross,cursor)});
 const curtain=el("div","bk-curtain");Object.assign(curtain.style,{position:"absolute",left:100*430/822+"%",top:"0",width:100*392/822+"%",height:"100%"});mapframe.append(curtain);
 const curtainLabel=el("span","bk-curtain-label","Sakatu 1913 edo mugitu graduatzailea");curtain.append(curtainLabel);
 const control=el("div","bk-slide-control");Object.assign(control.style,{position:"absolute",left:100*430/822+"%",bottom:"1%",width:100*392/822+"%"});mapframe.append(control);
 const startYear=el("span","","1911"),endYear=el("button","","1913");
 endYear.type="button";endYear.dataset.balkanEnd="";
 endYear.style.cssText="font:inherit;color:#fff4d8;background:#653b20;border:1px solid #d5ac67;border-radius:4px;cursor:pointer;padding:2px 6px";
 endYear.setAttribute("aria-label","Erakutsi 1913ko mapa");
 endYear.onclick=()=>setPosition(100);
 control.append(startYear);
 const range=el("input","bk-range");range.type="range";range.min="0";range.max="100";range.step="1";range.value="0";range.dataset.balkanSlider="";range.setAttribute("aria-label","8. Erakutsi 1913ko mapa");control.append(range,endYear);
 function compare(){curtain.style.clipPath="inset(0 0 0 "+position+"%)";curtainLabel.style.opacity=position>45?"0":"1";range.setAttribute("aria-valuetext",position+"% · 1913");if(position===100)visited=true}
 range.addEventListener("input",()=>{position=Number(range.value);compare();render()});
 // The handle painted between the original maps is also a real drag target.
 const grip=box(el("button","bk-original-grip"),[1128,407,62,69]);grip.type="button";grip.setAttribute("aria-label","1913ko mapa erakusteko heldulekua");grip.title="Arrastatu eskuinera";overlay.append(grip);
 let drag=null;
 function setPosition(v){const nextPosition=Math.max(0,Math.min(100,Math.round(v)));if(nextPosition===position)return;position=nextPosition;range.value=String(position);compare();render()}
 grip.addEventListener("pointerdown",e=>{drag={id:e.pointerId,x:e.clientX,from:position};grip.setPointerCapture(e.pointerId)});
 let pendingPosition=null,frameId=0;
 function flushPosition(){if(frameId)cancelAnimationFrame(frameId);frameId=0;if(pendingPosition!==null){const value=pendingPosition;pendingPosition=null;setPosition(value)}}
 grip.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const w=mapframe.getBoundingClientRect().width*392/822;if(w<=0)return;pendingPosition=drag.from+(e.clientX-drag.x)*100/w;if(!frameId)frameId=requestAnimationFrame(flushPosition)});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])grip.addEventListener(type,()=>{flushPosition();drag=null});
 grip.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"||e.key==="Home"||e.key==="End"){e.preventDefault();setPosition(e.key==="Home"?0:e.key==="End"?100:position+(e.key==="ArrowRight"?10:-10))}});
 grip.addEventListener("click",e=>{if(e.detail===0)range.focus()});

 const printedBack=hit([67,793,286,77],"Aurreko oroitzapena (1908)",onBack);printedBack.dataset.balkanBack="";
 const verify=hit([640,794,270,77],"Egiaztatu",()=>{if(!ready())return;checked=true;passed=selected[7]===correct[7]&&selected[9]===correct[9]&&inLost(mapPoint);render()});verify.classList.add("bk-action");verify.dataset.balkanVerify="";
 const reset=hit([982,806,194,52],"Berriz saiatu",()=>{if(!confirmReset(passed,preview))return;selected={7:null,9:null};position=0;visited=false;mapPoint=null;cursor={x:944,y:446};checked=false;passed=false;range.value="0";compare();render()});reset.dataset.balkanReset="";
 const openReflection=()=>{if(loaded!==2||failed||(!passed&&!preview))return;if(onNext){onNext();return}showReflection(root,{scope,preview,onExit,onBack:()=>{root.setAttribute("aria-label","4. ariketa · 3. oroitzapena · Balkanetako Gerrak");root.replaceChildren(stage,bar);render();next.focus({preventScroll:true})}})};
 const next=hit([1320,794,301,77],"Hurrengo urratsa (Azken hausnarketa)",openReflection);next.classList.add("bk-action");next.dataset.balkanNext="";
 const key=!preview&&scope?"inperialismoa:ww1:bolbora:1913:v1:"+scope:null;
 let lastSaved=null;
 function save(){if(!key)return;const value=JSON.stringify({selected,position,visited,mapPoint,passed});if(value===lastSaved)return;if(writeDraft(key,value))lastSaved=value;}
 function restore(){
  try{const v=JSON.parse(readDraft(key));if(!v)return;
   for(const [q,items] of groups)if(items.some(i=>i[4]===v.selected?.[q]))selected[q]=v.selected[q];
   position=Number.isFinite(v.position)?Math.min(100,Math.max(0,v.position)):0;visited=v.visited===true||position===100;
   if(visited&&Number.isFinite(v.mapPoint?.x)&&Number.isFinite(v.mapPoint?.y)&&v.mapPoint.x>=737&&v.mapPoint.x<=1151&&v.mapPoint.y>=350&&v.mapPoint.y<=542){mapPoint={x:v.mapPoint.x,y:v.mapPoint.y};cursor={...mapPoint}}
   passed=verifyBalkanDraft({passed:v.passed,selected,visited,mapPoint});
   range.value=String(position);
  }catch{}
 }
 restore();
 function ready(){return loaded===2&&!failed&&!!selected[7]&&!!selected[9]&&visited&&!!mapPoint}
 function render(){
  const active=loaded===2&&!failed;
  for(const {q,id,b,mark} of choices){const sel=selected[q]===id;b.disabled=!active||passed;b.setAttribute("aria-pressed",String(sel));delete b.dataset.result;mark.hidden=false;mark.textContent=sel?"●":"○"}
  endYear.disabled=!active;range.disabled=!active;grip.disabled=!active;before.disabled=!active||!visited||passed;verify.disabled=passed||!ready();reset.disabled=!active;next.disabled=!active||(!passed&&!preview);
  mark.hidden=!mapPoint;locate(cross,cursor);
  if(mapPoint){locate(mark,mapPoint);mark.textContent="●";delete mark.dataset.result}
  delete instruction.dataset.result;
  instruction.textContent=!visited?"1. Erakutsi 1913ko mapa.":!mapPoint?"2. Markatu galdutako eremu bat 1911ko mapan.":"Eremua markatuta. Sakatu Egiaztatu.";

  const count=Number(!!selected[7])+Number(!!mapPoint)+Number(!!selected[9]);
  status.textContent=failed?"Irudia ezin izan da kargatu.":!active?"Irudia kargatzen…":passed?"✓ Bikain! Balkanetako Gerrak gaindituta."+" Azken hausnarketa prest.":checked?"Berrikusi erantzun guztiak eta saiatu berriro.":"1912–1913 · Interaktiboa · "+count+"/3 galdera beteta"+(mapPoint?" · 8. eremua markatuta.":visited?" · 8. Sakatu mapa, edo erabili geziak eta Sartu tekla.":" · 8. Sakatu 1913 edo mugitu graduatzailea.");
  status.classList.toggle("success",passed);if(active)save();
 }
 stage.append(header,art,overlay,css);root.setAttribute("aria-label","4. ariketa · 3. oroitzapena · Balkanetako Gerrak");root.replaceChildren(stage,bar);
 const completed=new Set();
 function imageReady(im){if(completed.has(im))return;completed.add(im);loaded=completed.size;if(loaded===2){failed=false;retry.hide();preloadNext(stage,"azken-hausnarketa-kontzeptua.png")}render()}
 const retry=imageRetry(bar,()=>{failed=false;render();for(const [im,src] of [[top,headerArtwork],[art,bodyArtwork]])if(!completed.has(im)){im.removeAttribute("src");im.src=src}});
 function loadArtwork(im,src){im.addEventListener("load",()=>imageReady(im));im.addEventListener("error",()=>{failed=true;retry.show();render()});im.src=src;if(im.complete&&im.naturalWidth>0)imageReady(im)}
 loadArtwork(top,headerArtwork);loadArtwork(art,bodyArtwork);
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onBack?.()}};stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 compare();render();back.focus({preventScroll:true});
}
