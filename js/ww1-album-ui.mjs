import {CARDS,EXERCISES,emptySlots,cleanSlots,moveCard,readyToVerify,verifyAlbum} from "./ww1-album-logic.mjs?v=1";
const css=new URL("../assets/ww1-album.css?v=3",import.meta.url).href;
const draftPrefix="inperialismoa:ww1:album:first-screen:v1:";
const cardById=id=>CARDS.find(c=>c.id===id);
function ensureStyle(){if(document.getElementById("ww1-album-style"))return;const link=document.createElement("link");link.id="ww1-album-style";link.rel="stylesheet";link.href=css;document.head.append(link);}
function restore(scope){try{return scope?cleanSlots(JSON.parse(sessionStorage.getItem(draftPrefix+scope))):emptySlots()}catch{return emptySlots()}}
function save(scope,slots){try{if(scope)sessionStorage.setItem(draftPrefix+scope,JSON.stringify(slots))}catch{}}
function portrait(kind,label){return '<div class="wa-photo wa-'+kind+'" role="img" aria-label="'+label+'"><div class="wa-photo-art"></div></div>'}
const markers='<span class="wa-progress-dot current"></span>'+Array(5).fill('<span class="wa-progress-dot"></span>').join("");
const group=(key,label,icon,from)=>'<section class="wa-group wa-'+key+'" aria-label="'+label+'"><h2><span aria-hidden="true">'+icon+'</span>'+label+'</h2><div class="wa-slots">'+[from,from+1,from+2].map(i=>'<button type="button" class="wa-slot" data-slot="'+i+'" aria-label="'+label+' · '+(i-from+1)+'. lekua"></button>').join("")+'</div></section>';
export function openWarAlbum(host,{scope=null,preview=false,onClose}={}){
 if(host.querySelector(".ww1-album"))return;
 ensureStyle();
 const trigger=document.activeElement,older=[...host.children].map(node=>({node,inert:node.inert}));
 older.forEach(({node})=>{node.inert=true});
 const root=document.createElement("section");root.className="ww1-album";root.lang="eu";root.setAttribute("aria-label","1. ariketa · Alemaniaren gorakada");
 root.innerHTML='<div class="wa-book"><aside class="wa-leather"><div class="wa-brand">SOLDADU BATEN<br>EGUNKARIA <em>Jean Moreau</em></div>'+portrait("jean","Jean Moreau, fikziozko soldaduaren irudikapena")+'<div class="wa-mission"><strong>1. MISIOA<br>GERRAREN<br>ATARIAN</strong><small>(1871–1914)</small></div><nav class="wa-nav" aria-label="Misioaren ariketak">'+EXERCISES.map((title,i)=>'<div class="wa-nav-item '+(i===0?"active":"locked")+'" '+(i===0?'aria-current="step"':'aria-disabled="true"')+'><span class="wa-number">'+(i+1)+'</span><span>'+title+'</span>'+(i?'<span class="wa-sr"> · Oraindik ez dago eskuragarri</span>':'')+'</div>').join("")+'</nav><button type="button" class="wa-return" data-close>← Operazio gelara</button></aside><main class="wa-page"><header class="wa-header"><h1 tabindex="-1"><span class="wa-title-number">1</span><span class="wa-title-text">Alemaniaren gorakada</span></h1><div class="wa-progress" aria-label="1. ariketa, seietatik"><strong>Aurrerapena</strong><div><span class="wa-dots" aria-hidden="true">'+markers+'</span><b>1 / 6</b></div></div></header><section class="wa-instruction"><h2><span aria-hidden="true">◎</span> Proba: Sailkatu eta lotu</h2><p>Arrastatu beheko kontzeptuak dagokien multzora eta osatu loturak.</p></section><div class="wa-board">'+portrait("bismarck","Bismarcken irudikapena") +group("de","Alemaniaren gorakada","♜",0)+'<div class="wa-arrow" aria-hidden="true">↔</div>'+group("fr","Frantziaren errebantxismoa","⚜",3)+portrait("industry","Industria garaiko irudikapena")+'</div><div class="wa-bottom"><div class="wa-deck-label">Kontzeptuak<small>(arrastatu)</small><span aria-hidden="true">↪</span></div><div class="wa-deck" aria-label="Sailkatu beharreko kontzeptuak">'+CARDS.map(c=>'<button type="button" class="wa-card" data-card="'+c.id+'"><span class="wa-grip" aria-hidden="true">⠿</span><span>'+c.label+'</span></button>').join("")+'</div><button type="button" class="wa-verify" data-verify><span aria-hidden="true">✓</span>Egiaztatu</button></div><footer class="wa-footer"><button type="button" class="wa-plain" data-reset>↺ Berriro hasi</button><p class="wa-message" role="status" aria-live="polite"></p><span class="wa-note">'+(preview?'Irakaslearen aurrebista · Ez da gordetzen':'Proba · Gailu honetako zirriborroa')+'</span></footer><span class="wa-sr">Irudiak diseinuaren ilustrazioak dira, ez iturri historikoak. Apunteak: 40., 43. eta 47–49. diapositibak.</span></main></div>';
 host.append(root);
 let slots=restore(preview?null:scope),selected=null,passed=false,message="";
 const deck=root.querySelector(".wa-deck"),verify=root.querySelector("[data-verify]"),status=root.querySelector(".wa-message");
 const close=()=>{root.remove();older.forEach(({node,inert})=>{if(node.isConnected)node.inert=inert});if(trigger?.isConnected)trigger.focus({preventScroll:true});onClose?.()};
 function render(){
  root.querySelectorAll("[data-slot]").forEach(node=>{
   const index=Number(node.dataset.slot),id=slots[index],card=cardById(id);
   node.textContent=card?card.label:"";
   node.classList.toggle("filled",!!card);
   node.classList.toggle("selected",id!==null&&selected===id);
   node.setAttribute("aria-pressed",String(id!==null&&selected===id));
   node.setAttribute("aria-label",(index<3?"Alemaniaren gorakada":"Frantziaren errebantxismoa")+" · "+((index%3)+1)+". lekua"+(card?" · "+card.label:" · Hutsik"));
   node.draggable=!!card&&!passed;
   node.disabled=passed;
  });
  deck.querySelectorAll("[data-card]").forEach(node=>{
   const id=node.dataset.card,placed=slots.includes(id);
   node.classList.toggle("placed",placed);
   node.classList.toggle("selected",!placed&&selected===id);
   node.setAttribute("aria-pressed",String(!placed&&selected===id));
   node.setAttribute("aria-label",cardById(id).label+(placed?" · Itzuli kontzeptuetara":" · Hautatu"));
   node.draggable=!placed&&!passed;node.disabled=passed;
  });
  verify.disabled=passed||!readyToVerify(slots);
  verify.classList.toggle("verified",passed);
  status.textContent=message;
  status.classList.toggle("success",passed);
 }
 function change(id,index){
  if(passed||!cardById(id))return;
  slots=moveCard(slots,id,index);selected=null;message="";
  save(preview?null:scope,slots);render();
 }
 root.addEventListener("click",event=>{
  const button=event.target.closest("button");if(!button||!root.contains(button))return;
  if(button.hasAttribute("data-close")){close();return}
  if(button.hasAttribute("data-reset")){slots=emptySlots();selected=null;passed=false;message="";save(preview?null:scope,slots);render();return}
  if(button.hasAttribute("data-verify")){
   if(!readyToVerify(slots)||passed)return;
   passed=verifyAlbum(slots);selected=null;
   message=passed?"✓ Proba gaindituta.":"Ez da zuzena. Saiatu berriro.";
   render();return;
  }
  if(passed)return;
  if(button.dataset.card){
   const id=button.dataset.card;
   if(slots.includes(id)){change(id,-1);return;}
   selected=selected===id?null:id;render();return;
  }
  if(button.dataset.slot!==undefined){
   const i=Number(button.dataset.slot);
   if(selected){change(selected,i);return;}
   if(slots[i]){selected=slots[i];render();}
  }
 });
 root.addEventListener("keydown",event=>{if(event.key==="Escape"){event.preventDefault();event.stopPropagation();if(selected){selected=null;render()}else close()}});
 root.addEventListener("dragstart",event=>{
  const node=event.target.closest("[data-card],[data-slot]");
  if(!node||passed||!event.dataTransfer)return;
  const id=node.dataset.card??slots[Number(node.dataset.slot)];
  if(!cardById(id))return;
  event.dataTransfer.setData("text/plain",id);event.dataTransfer.effectAllowed="move";
 });
 root.addEventListener("dragover",event=>{
  if(!passed&&event.target.closest("[data-slot],.wa-deck")){event.preventDefault();if(event.dataTransfer)event.dataTransfer.dropEffect="move";}
 });
 root.addEventListener("drop",event=>{
  const target=event.target.closest("[data-slot],.wa-deck");if(!target||passed)return;
  event.preventDefault();const id=event.dataTransfer?.getData("text/plain");
  if(cardById(id))change(id,target.dataset.slot===undefined?-1:Number(target.dataset.slot));
 });
 render();root.querySelector("h1").focus({preventScroll:true});
 // Latest user-approved image replaces the old activity only after loading.
 // No interactive zones are added to this artwork at this stage.
 const approved=new Image();
 approved.alt="1. misioa · Gerraren atarian. 1. ariketa · Alemaniaren gorakada. Soldadu baten egunkaria.";
 approved.draggable=false;
 approved.className="wa-static-art";
 approved.onload=()=>{
  if(!root.isConnected||approved.naturalWidth!==1672||approved.naturalHeight!==941)return;
  selected=null;
  const stage=document.createElement("div");stage.className="wa-static-stage";
  const overlay=document.createElement("div");overlay.className="wa-static-overlay";overlay.setAttribute("aria-hidden","true");
  stage.append(approved,overlay);
  const back=document.createElement("button");back.type="button";back.className="wa-static-back";back.setAttribute("data-close","");back.textContent="← Operazio gelara";
  root.classList.add("wa-static");root.replaceChildren(stage,back);back.focus({preventScroll:true});
 };
 approved.src=new URL("../assets/alemaniaren-gorakada.webp",import.meta.url).href;
}
