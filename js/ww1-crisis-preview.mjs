import {QUESTIONS,emptyState,cleanState,choose,place,unplace,ready,verify as check,statement} from "./ww1-crisis-1906-logic.mjs?v=1";
import {enhanceResearchArt} from "./ww1-research-hd.mjs?v=1";
const artwork=new URL("../assets/europa-bolbora-upela.webp",import.meta.url).href;
const W=1648,H=928,KEY="inperialismoa:ww1:bolbora:1906:v1:";
const box=(n,[x,y,w,h])=>{Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n};
function button(cls,label){const b=document.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);return b}
function element(tag,cls,content){const n=document.createElement(tag);n.className=cls;if(content!==undefined)n.textContent=content;return n}
function paper(image){
 // Sample blank paper inside the original dashed destination, not a modern flat fill.
 const c=document.createElement("canvas");c.width=128;c.height=36;
 c.getContext("2d").drawImage(image,961*image.naturalWidth/W,653*image.naturalHeight/H,64*image.naturalWidth/W,18*image.naturalHeight/H,0,0,128,36);
 return 'url("'+c.toDataURL("image/png")+'")';
}
function makeSelect(key,number,question,placeholder,onChange){
 const label=element("label","wb-field");
 const caption=element("span","wb-field-label",number+". "+question);
 const select=element("select","wb-select");select.dataset.wbChoice=key;select.setAttribute("aria-label",question);
 const blank=new Option(placeholder,"");select.append(blank);
 for(const item of QUESTIONS[key])select.append(new Option(item.label,item.id));
 select.addEventListener("change",()=>onChange(key,select.value));label.append(caption,select);return {label,select};
}
export function showCrisisPreview(root,{scope=null,preview=false,onBack,onExit}={}){
 const stage=element("div","wa-static-stage wa-crisis-stage");
 const image=element("img","wa-static-art");image.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · Europa, bolbora-upela · Marokoko gatazka (1906). Jean Moreau trenean.";image.draggable=false;image.hidden=true;
 const overlay=element("div","wa-static-overlay wb-overlay");overlay.hidden=true;
 stage.append(image,overlay);
 const bar=element("footer","wr-toolbar wa-crisis-toolbar");
 const back=button("wa-static-back","3. ariketara itzuli");back.dataset.crisisBack="";back.textContent="← 3. ariketa";back.addEventListener("click",onBack);
 const status=element("p","wr-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const reset=button("wa-static-back","Berriro hasi");reset.dataset.crisisReset="";reset.textContent="↺ Berriro hasi";
 const exit=button("wa-static-back","Operazio gelara");exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 bar.append(back,status,reset,exit);
 root.setAttribute("aria-label","4. ariketa · 1. oroitzapena · Marokoko gatazka");root.replaceChildren(stage,bar);
 const key=!preview&&scope?KEY+scope:null;
 let state=emptyState(),passed=false,loaded=false,message="",dragging=false;
 try{if(key){const saved=JSON.parse(sessionStorage.getItem(key));state=cleanState(saved?.state);passed=saved?.passed===true&&check(state)}}catch{}
 const save=()=>{try{if(key)sessionStorage.setItem(key,JSON.stringify({state,passed}))}catch{}};
 // Replace only the printed instructions, solution card and right-hand answers.
 // The original illustration, portrait, diary, window, map and outer frames stay in place.
 const instruction=element("div","wb-paper wb-instruction");
 instruction.append(element("span","","1–2. Osatu gertakaria eta kokatu eskuineko laukian."),element("span","","3. Lotu Marokoko krisia dagokion gertakariarekin."));
 overlay.append(box(instruction,[572,578,654,63]));
 const card=element("div","wb-paper wb-compose");overlay.append(box(card,[608,658,305,105]));
 function change(key,id){if(!loaded||passed)return;state=choose(state,key,id);message="";save();render()}
 const actor=makeSelect("actor","1","Nork?","Hautatu protagonista…",change);
 const action=makeSelect("action","2","Zer?","Hautatu aldarrikapena…",change);
 const grip=button("wb-grip","Arrastatu edo kokatu gertakaria");grip.dataset.wbDrag="";grip.textContent="Kokatu gertakaria  →";
 card.append(actor.label,action.label,grip);
 const target=button("wr-target wb-target","Hemen kokatu gertakari nagusia");target.dataset.wbTarget="";
 overlay.append(box(target,[945,642,285,121]));
 const panel=element("div","wb-paper wb-event-panel");
 const heading=element("div","wb-question");heading.append(element("span","wb-number","3"),element("span","","Zein gertakarirekin lotzen da Marokoko krisia?"));
 const choices=element("div","wb-event-choices");choices.setAttribute("role","group");choices.setAttribute("aria-label","3. galdera");
 const eventButtons=[];
 for(const item of QUESTIONS.event){
  const b=button("wb-event-option",item.label);b.dataset.wbEvent=item.id;b.append(element("span","wb-radio"),element("span","wb-event-label",item.label));b.addEventListener("click",()=>change("event",item.id));choices.append(b);eventButtons.push({b,item});
 }
 panel.append(heading,choices);overlay.append(box(panel,[1253,326,318,295]));
 const verify=button("wr-verify wb-verify","Erantzuna egiaztatu");verify.dataset.wbVerify="";
 overlay.append(box(verify,[1280,750,350,113]));
 // The upcoming memories remain unimplemented; do not make a decorative tab an active link.
 function put(){if(!loaded||passed||!state.actor||!state.action)return;state=place(state);message="";save();render()}
 grip.addEventListener("click",put);
 target.addEventListener("click",()=>{if(!loaded||passed)return;if(state.placed){state=unplace(state);message="";save();render()}else put()});
 grip.addEventListener("dragstart",e=>{
  if(!loaded||passed||!state.actor||!state.action||!e.dataTransfer){e.preventDefault();return}
  dragging=true;e.dataTransfer.setData("text/plain","wb-statement");e.dataTransfer.effectAllowed="move";
  const slip=element("span","wb-drag-slip",statement(state));
  slip.style.width=Math.round(stage.clientWidth*285/W)+"px";slip.style.height=Math.round(stage.clientWidth*121/W)+"px";
  overlay.append(slip);e.dataTransfer.setDragImage(slip,slip.offsetWidth/2,slip.offsetHeight/2);requestAnimationFrame(()=>slip.remove());
 });
 target.addEventListener("dragover",e=>{if(!dragging||passed)return;e.preventDefault();e.dataTransfer.dropEffect="move";target.classList.add("over")});
 target.addEventListener("dragleave",()=>target.classList.remove("over"));
 target.addEventListener("drop",e=>{if(!dragging||passed)return;e.preventDefault();dragging=false;target.classList.remove("over");put()});
 grip.addEventListener("dragend",()=>{dragging=false;target.classList.remove("over")});
 verify.addEventListener("click",()=>{if(!loaded||passed||!ready(state))return;passed=check(state);message=passed?"✓ 1906ko oroitzapena gaindituta.":"Ez da zuzena. Berrikusi erantzunak eta saiatu berriro.";save();render()});
 reset.addEventListener("click",()=>{state=emptyState();passed=false;message="";dragging=false;save();render()});
 function render(){
  actor.select.value=state.actor;action.select.value=state.action;
  actor.select.disabled=action.select.disabled=!loaded||passed;
  grip.disabled=!loaded||passed||!state.actor||!state.action||state.placed;
  grip.draggable=!grip.disabled;
  grip.textContent=state.placed?"Kokatuta ✓":"Kokatu gertakaria  →";
  target.replaceChildren();target.classList.toggle("filled",state.placed);
  target.disabled=!loaded||passed||(!state.actor||!state.action);
  target.setAttribute("aria-label",state.placed?statement(state)+" · Kendu":"Hemen kokatu gertakari nagusia");
  if(state.placed)target.append(element("span","wb-paper wb-placed",statement(state)));
  for(const {b,item} of eventButtons){
   const selected=state.event===item.id;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected));b.disabled=!loaded||passed;
  }
  verify.disabled=!loaded||passed||!ready(state);verify.classList.toggle("verified",passed);
  reset.disabled=!loaded;
  status.textContent=message||(!loaded?"Irudia kargatzen…":passed?"✓ 1906ko oroitzapena gaindituta.":(preview?"Irakaslearen aurrebista · ":"")+"1. oroitzapena · "+(Number(!!state.actor)+Number(!!state.action)+Number(!!state.event))+"/3 galdera beteta");
  status.classList.toggle("success",passed);
 }
 const escape=e=>{if(e.key==="Escape"&&e.target.tagName!=="SELECT"){e.preventDefault();e.stopPropagation();onBack?.()}else if(e.key==="Escape")e.stopPropagation()};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 render();
 image.onload=()=>{
  if(!stage.isConnected)return;
  if(image.naturalWidth!==1672||image.naturalHeight!==941){message="Irudiaren neurria ez da zuzena.";render();return}
  try{stage.style.setProperty("--wb-paper",paper(image))}catch{}
  loaded=true;render();overlay.hidden=false;image.hidden=false;
  const enhance=()=>{if(stage.isConnected)enhanceResearchArt(image,stage)};
  if(typeof requestIdleCallback==="function")requestIdleCallback(enhance,{timeout:1000});else requestAnimationFrame(enhance);
 };
 image.onerror=()=>{if(stage.isConnected){message="Irudia ezin izan da kargatu.";render()}};
 image.src=artwork;back.focus({preventScroll:true});
}
