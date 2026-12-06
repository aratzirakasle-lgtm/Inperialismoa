import {CARDS,TARGETS,ZONES,getCard,allowed,emptyState,cleanState,location,removeCard,moveCard,isReady,verifyState} from "./ww1-diplomazia-logic.mjs?v=1";
import {enhanceResearchArt} from "./ww1-research-hd.mjs?v=1";
const artwork=new URL("../assets/diplomaziaren-artxiboa.png",import.meta.url).href;
const W=1648,H=928;
const KEY="inperialismoa:ww1:diplomazia:v1:";
const box=(n,[x,y,w,h])=>{Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n};
function button(cls,label){const b=document.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);return b}
function crop(n,[x,y,w,h]){n.style.backgroundImage='url("'+artwork+'")';n.style.backgroundSize=W/w*100+"% "+H/h*100+"%";n.style.backgroundPosition=x/(W-w)*100+"% "+y/(H-h)*100+"%";return n}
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
 bar.append(back,status,reset,exit);
 root.setAttribute("aria-label","2. ariketa · Diplomaziaren artxiboa");root.replaceChildren(stage,bar);
 const key=!preview&&scope?KEY+scope:null;
 let state=emptyState(),selected=null,dragged=null,passed=false,loaded=false,message="",dateMenu=null;
 try{if(key){const saved=JSON.parse(sessionStorage.getItem(key));state=cleanState(saved?.state);passed=saved?.passed===true&&verifyState(state)}}catch{}
 const save=()=>{try{if(key)sessionStorage.setItem(key,JSON.stringify({state,passed}))}catch{}};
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
   const b=button("wd-event-card",card.label);b.textContent=card.label;b.dataset.wdEvent=card.id;
   const from=location(state,card.id);if(from)b.classList.add("assigned");
   b.addEventListener("click",()=>{change("dates",i,card.id);trigger.focus()});menu.append(b);
  }
  if(state.dates[i]){const clear=button("wd-date-clear","Kendu");clear.textContent="↺ Kendu";clear.addEventListener("click",()=>{state=removeCard(state,state.dates[i]);message="";save();closeMenu();render();trigger.focus()});menu.append(clear)}
  overlay.append(menu);dateMenu={menu,trigger,i};trigger.setAttribute("aria-expanded","true");menu.querySelector(".wd-event-card").focus();
 }
 function render(){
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
    if(zone!=="dates"){const picture=document.createElement("span");picture.className="wd-thumb";crop(picture,card.crop);const caption=document.createElement("span");caption.className="wd-caption";caption.textContent=card.label;token.append(picture,caption)}
    else token.textContent=card.label;
    b.append(token);
   }
  }
  verify.disabled=!loaded||passed||!isReady(state);verify.classList.toggle("verified",passed);
  status.textContent=message||(!loaded?"Irudia kargatzen…":passed?"✓ Proba gaindituta.":(preview?"Irakaslearen aurrebista · ":"")+"Sailkatu dokumentuak eta sakatu daten laukietan gertakaria aukeratzeko.");
  status.classList.toggle("success",passed);reset.disabled=!loaded;
 }
 function change(zone,i,id){
  if(!loaded||passed||!allowed(zone,id))return;
  state=moveCard(state,zone,i,id);selected=null;message="";closeMenu();save();render();
 }
 reset.addEventListener("click",()=>{state=emptyState();passed=false;selected=null;message="";closeMenu();save();render()});
 overlay.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||!loaded||passed)return;
  if(dateMenu&&!dateMenu.menu.contains(b))closeMenu();
  if(b.hasAttribute("data-wd-verify")){
   if(!isReady(state))return;passed=verifyState(state);selected=null;message=passed?"✓ Proba gaindituta.":"Ez da zuzena. Saiatu berriro.";save();render();return;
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
  try{const [x,y,w,h]=card.rect,c=document.createElement("canvas");const width=Math.max(70,Math.round(stage.clientWidth*w/W));c.width=width;c.height=Math.round(width*h/w);const ctx=c.getContext("2d");ctx.drawImage(image,x*image.naturalWidth/W,y*image.naturalHeight/H,w*image.naturalWidth/W,h*image.naturalHeight/H,0,0,c.width,c.height);c.style.cssText="position:fixed;left:-1000px;top:0";overlay.append(c);e.dataTransfer.setDragImage(c,c.width/2,c.height/2);requestAnimationFrame(()=>c.remove())}catch{}
 });
 overlay.addEventListener("dragover",e=>{const b=e.target.closest("[data-wd-zone]");if(!b||!dragged||passed||!allowed(b.dataset.wdZone,dragged))return;e.preventDefault();b.classList.add("over");e.dataTransfer.dropEffect="move"});
 overlay.addEventListener("dragleave",e=>e.target.closest("[data-wd-zone]")?.classList.remove("over"));
 overlay.addEventListener("drop",e=>{const b=e.target.closest("[data-wd-zone]");if(!b||!dragged||passed||!allowed(b.dataset.wdZone,dragged))return;e.preventDefault();b.classList.remove("over");change(b.dataset.wdZone,Number(b.dataset.wdIndex),dragged);dragged=null});
 overlay.addEventListener("dragend",()=>{dragged=null;overlay.querySelectorAll(".over").forEach(n=>n.classList.remove("over"));render()});
 stage.addEventListener("keydown",e=>{if(e.key==="Escape"&&(dateMenu||selected)){e.preventDefault();e.stopPropagation();if(dateMenu)closeMenu(true);else{selected=null;render()}}});
 render();
 image.onload=()=>{if(!stage.isConnected)return;if(image.naturalWidth!==1672||image.naturalHeight!==941){message="Irudiaren neurria ez da zuzena.";render();return}loaded=true;overlay.hidden=false;render();const enhance=()=>{if(stage.isConnected)enhanceResearchArt(image,stage)};if(typeof requestIdleCallback==="function")requestIdleCallback(enhance,{timeout:1000});else requestAnimationFrame(enhance)};
 image.onerror=()=>{if(stage.isConnected){message="Irudia ezin izan da kargatu.";render()}};
 image.src=artwork;back.focus({preventScroll:true});
}
