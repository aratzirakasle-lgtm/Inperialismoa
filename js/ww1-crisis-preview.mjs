import {preloadNext,confirmReset,imageRetry} from "./ww1-m1-flow.mjs";
import {readDraft,writeDraft} from "./ww1-m1-storage.mjs?v=1";
import {showBosniaPreview} from "./ww1-bosnia-preview.mjs?v=m1-flow2";
const protectorateMap=new URL("../assets/ww1-bolbora/maroko-1912.svg",import.meta.url).href;
import {PROTECTORATES,PROTECTORATE_LABELS,emptyProtectorates,cleanProtectorates,readyProtectorates,checkProtectorates} from "./ww1-crisis-protectorates.mjs?v=1";
import {QUESTIONS,emptyState,cleanState,choose,place,unplace,ready,verify as check,statement} from "./ww1-crisis-1906-logic.mjs?v=1";
import {enhanceResearchArt} from "./ww1-research-hd.mjs?v=1";
import {crisisVignette,crisisLabel,preloadCrisisVignettes} from "./ww1-crisis-visuals.mjs?v=4";
const artwork=new URL("../assets/europa-bolbora-upela.webp",import.meta.url).href;
const W=1648,H=928,KEY="inperialismoa:ww1:bolbora:1906:v1:";
const box=(n,[x,y,w,h])=>{Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n};
function button(cls,label){const b=document.createElement("button");b.type="button";b.className=cls;b.setAttribute("aria-label",label);return b}
function element(tag,cls,content){const n=document.createElement(tag);n.className=cls;if(content!==undefined)n.textContent=content;return n}
function paper(image,rect=[1010,580,207,54]){
 const [x,y,w,h]=rect,c=document.createElement("canvas");c.width=w*2;c.height=h*2;
 c.getContext("2d").drawImage(image,x*image.naturalWidth/W,y*image.naturalHeight/H,w*image.naturalWidth/W,h*image.naturalHeight/H,0,0,c.width,c.height);
 return 'url("'+c.toDataURL("image/png")+'")';
}
function makeChoice(key,number,question,placeholder,onOpen){
 const label=element("div","wb-field");
 const caption=element("span","wb-field-label",number+". "+question);
 const control=button("wb-choice-trigger",question);control.dataset.wbChoice=key;control.setAttribute("aria-haspopup","dialog");control.setAttribute("aria-expanded","false");
 const content=element("span","wb-choice-value",placeholder);
 const arrow=element("span","wb-choice-arrow","▾");arrow.setAttribute("aria-hidden","true");
 control.append(content,arrow);control.addEventListener("click",()=>onOpen(key,control));
 label.append(caption,control);
 return {label,control,content,placeholder};
}
export function showCrisisPreview(root,{scope=null,preview=false,onBack,onExit}={}){
 const stage=element("div","wa-static-stage wa-crisis-stage");
 const image=element("img","wa-static-art");image.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · Europa, bolbora-upela · Marokoko gatazka (1906). Jean Moreau trenean.";image.draggable=false;image.hidden=true;
 const overlay=element("div","wa-static-overlay wb-overlay");overlay.hidden=true;
 stage.append(image,overlay);
 // Follow the stepped outline of the printed 1906 plaque, not a rectangular halo.
 const ns="http://www.w3.org/2000/svg";
 const yearGlow=document.createElementNS(ns,"svg");
 yearGlow.setAttribute("viewBox","0 0 1648 928");yearGlow.setAttribute("class","wb-year-light");
 yearGlow.setAttribute("aria-hidden","true");yearGlow.dataset.wbYear="1906";
 const shape="M1110 241 L1119 237 L1188 237 L1193 243 L1201 243 L1205 250 L1205 264 L1198 269 L1196 276 L1188 279 L1119 279 L1114 273 L1106 271 L1103 263 L1103 252 L1109 248 Z";
 for(const cls of ["wb-year-ambient","wb-year-gold","wb-year-core"]){
  const path=document.createElementNS(ns,"path");path.setAttribute("d",shape);path.setAttribute("class",cls);path.setAttribute("fill","none");yearGlow.append(path);
 }
 overlay.append(yearGlow);
 const bar=element("footer","wr-toolbar wa-crisis-toolbar");
 const back=button("wa-static-back","3. ariketara itzuli");back.dataset.crisisBack="";back.textContent="← 3. ariketa";back.addEventListener("click",onBack);
 const status=element("p","wr-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const reset=button("wa-static-back","Berriro hasi");reset.dataset.crisisReset="";reset.textContent="↺ Berriro hasi";
 const exit=button("wa-static-back","Operazio gelara");exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 const next=button("wa-static-back wr-next","4–5. galderak");next.dataset.wbNext="";next.hidden=true;
 const nextMemory=button("wa-static-back wr-next","1908 · Ekialdeko Auzia");nextMemory.dataset.wbNextMemory="1908";nextMemory.textContent="1908 →";nextMemory.hidden=true;
 bar.append(back,status,reset,exit,next,nextMemory);
 function returnToMorocco(){
  root.setAttribute("aria-label","4. ariketa · 1. oroitzapena · Marokoko gatazka");root.replaceChildren(stage,bar);render();
  (nextMemory.hidden?next:nextMemory).focus({preventScroll:true});
 }
 nextMemory.addEventListener("click",()=>{
  if(!loaded||(!extraPassed&&!preview))return;
  closeMenu();closeMap(false);dragging=false;phase=extraPassed?1:phase;message="";
  showBosniaPreview(root,{scope,preview,onBack:returnToMorocco,onExit});
 });
 root.setAttribute("aria-label","4. ariketa · 1. oroitzapena · Marokoko gatazka");root.replaceChildren(stage,bar);
 const key=!preview&&scope?KEY+scope:null;
 let state=emptyState(),passed=false,loaded=false,message="",dragging=false,openKey=null,openTrigger=null,phase=0,extra=emptyProtectorates(),extraPassed=false;
 try{if(key){const saved=JSON.parse(readDraft(key));state=cleanState(saved?.state);passed=saved?.passed===true&&check(state);extra=passed?cleanProtectorates(saved?.extra):emptyProtectorates();extraPassed=passed&&saved?.extraPassed===true&&checkProtectorates(extra);phase=passed?1:0}}catch{}
 const save=()=>{try{if(key)writeDraft(key,JSON.stringify({state,passed,extra,extraPassed}))}catch{}};
 // Replace only the printed instructions, solution card and right-hand answers.
 // The original illustration, portrait, diary, window, map and outer frames stay in place.
 const instruction=element("div","wb-paper wb-instruction");
 instruction.append(element("span","","1–2. Osatu gertakaria eta kokatu eskuineko laukian."),element("span","","3. Lotu Marokoko krisia dagokion gertakariarekin."));
 overlay.append(box(instruction,[572,578,654,63]));
 const card=element("div","wb-paper wb-compose");overlay.append(box(card,[608,658,305,105]));
 function change(key,id){if(!loaded||passed)return;state=choose(state,key,id);message="";save();render()}
 const actor=makeChoice("actor","1","Nork?","Hautatu protagonista…",openMenu);
 const action=makeChoice("action","2","Zer?","Hautatu gertakaria…",openMenu);
 const backdrop=button("wb-menu-backdrop","Aukerak itxi");backdrop.hidden=true;backdrop.tabIndex=-1;
 const menu=element("section","wb-paper wb-illustrated-menu");menu.hidden=true;menu.setAttribute("role","dialog");menu.setAttribute("aria-modal","true");menu.id="wb-choice-dialog";
 actor.control.setAttribute("aria-controls",menu.id);action.control.setAttribute("aria-controls",menu.id);
 overlay.append(backdrop,box(menu,[496,288,744,345]));
 backdrop.addEventListener("click",()=>closeMenu(true));
 function closeMenu(focus=false){
  if(openTrigger)openTrigger.setAttribute("aria-expanded","false");
  const trigger=openTrigger;openKey=null;openTrigger=null;menu.hidden=true;backdrop.hidden=true;menu.replaceChildren();
  if(focus)trigger?.focus({preventScroll:true});
 }
 function openMenu(key,trigger){
  if(!loaded||passed||phase!==0)return;
  if(openKey===key){closeMenu(true);return}
  closeMenu();openKey=key;openTrigger=trigger;trigger.setAttribute("aria-expanded","true");
  const top=element("div","wb-menu-heading");
  const title=element("div","wb-menu-title");
  const numeral=element("span","wb-menu-number",key==="actor"?"1":"2");
  const wording=element("span","wb-menu-wording");
  wording.append(element("strong","wb-menu-question",key==="actor"?"Nork?":"Zer?"),element("span","wb-menu-subtitle",key==="actor"?"Hautatu protagonista":"Hautatu gertakaria"));
  title.append(numeral,wording);
  const dismiss=button("wb-menu-dismiss","Itxi");dismiss.textContent="×";dismiss.addEventListener("click",()=>closeMenu(true));top.append(title,dismiss);
  menu.setAttribute("aria-label",key==="actor"?"1. Nork? · Hautatu protagonista":"2. Zer? · Hautatu gertakaria");
  const options=element("div","wb-illustrated-options");
  for(const item of QUESTIONS[key]){
   const b=button("wb-illustrated-option",item.label);b.dataset.wbOption=item.id;b.dataset.wbOptionKey=key;
   b.setAttribute("aria-pressed",String(state[key]===item.id));b.classList.toggle("selected",state[key]===item.id);
   const mat=element("span","wb-print-mat");mat.append(crisisVignette(item.id));
   const caption=crisisLabel(item);
   b.append(mat,caption);
   b.addEventListener("click",()=>{closeMenu(true);change(key,item.id)});
   options.append(b);
  }
  menu.append(top,options);menu.hidden=false;backdrop.hidden=false;
  (options.querySelector('[aria-pressed="true"]')||options.firstElementChild).focus({preventScroll:true});
 }
 menu.addEventListener("keydown",e=>{
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeMenu(true);return}
  const controls=[...menu.querySelectorAll("button")],i=controls.indexOf(document.activeElement);
  if(e.key==="Tab"){e.preventDefault();controls[(i+(e.shiftKey?-1:1)+controls.length)%controls.length].focus()}
  if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){
   e.preventDefault();const opts=controls.slice(1),pos=opts.indexOf(document.activeElement),step=["ArrowRight","ArrowDown"].includes(e.key)?1:-1;opts[(Math.max(0,pos)+step+opts.length)%opts.length].focus();
  }
 });
 const grip=button("wb-grip","Arrastatu edo kokatu gertakaria");grip.dataset.wbDrag="";grip.textContent="Kokatu gertakaria  →";
 card.append(actor.label,action.label,grip);
 const target=button("wr-target wb-target","Kokatu gertaera nagusia hemen");target.dataset.wbTarget="";
 overlay.append(box(target,[945,642,285,121]));
 // Keep the original parchment outline, three printed option borders and radio rings.
 const heading=element("div","wb-paper wb-question wb-event-heading");
 heading.append(element("span","wb-number","3"),element("span","","Zein gertakarirekin lotzen da Marokoko krisia?"));
 overlay.append(box(heading,[1261,332,305,65]));
 const eventButtons=[];
 QUESTIONS.event.forEach((item,i)=>{
  const b=button("wb-event-option wb-printed-option",item.label);b.dataset.wbEvent=item.id;
  b.append(element("span","wb-radio"),element("span","wb-paper wb-event-label",item.label));
  b.addEventListener("click",()=>change("event",item.id));overlay.append(box(b,[1259,407+i*72,305,63]));eventButtons.push({b,item});
 });
 const verify=button("wr-verify wb-verify","Erantzuna egiaztatu");verify.dataset.wbVerify="";
 overlay.append(box(verify,[1280,750,350,113]));
 // Second half of the same Moroccan memory, with the original 1912 map if the
 // optional graphics pack is installed. Students can always consult slide 55.
 const panel=element("section","wb-paper wb-protectorates");panel.hidden=true;panel.dataset.wbProtectorates="";panel.setAttribute("aria-label","Marokoko protektoratuak · 1912ko mapa");
 const panelHeader=element("div","wb-protectorate-header");
 panelHeader.append(element("strong","","Marokoko protektoratuak"),element("span","","1912ko mapa · 4–5. galderak"));
 const reflection=element("p","wb-jean-reflection","«1906ko krisia ulertu dut. 1912ko mapak Marokoren banaketa erakusten dit.»");
 const panelBody=element("div","wb-protectorate-body");
 const mapArea=element("div","wb-protectorate-map");
 const originalMap=element("img","wb-map-1912");
 originalMap.src=protectorateMap;originalMap.alt="1912ko Marokoko mapa politikoa, 55. diapositibako mapatik berreraikia.";originalMap.draggable=false;
 const mapZoom=button("wb-map-zoom","Mapa handitu");mapZoom.textContent="⊕ Mapa handitu";mapZoom.setAttribute("aria-haspopup","dialog");
 mapArea.append(originalMap,mapZoom,element("span","wb-map-credit","55. diapositibako mapa · Berreraikuntza"));
 const mapDialog=element("div","wb-map-dialog");mapDialog.hidden=true;mapDialog.setAttribute("role","dialog");mapDialog.setAttribute("aria-modal","true");mapDialog.setAttribute("aria-label","1912ko Marokoko mapa handitua");
 const zoomPaper=element("div","wb-paper wb-map-zoom-paper");
 const zoomTitle=element("div","wb-map-zoom-title","Maroko · 1912");
 const zoomClose=button("wb-menu-dismiss","Mapa itxi");zoomClose.textContent="×";zoomTitle.append(zoomClose);
 const zoomImage=originalMap.cloneNode(true);zoomImage.className="wb-map-zoom-image";
 zoomPaper.append(zoomTitle,zoomImage);mapDialog.append(zoomPaper);overlay.append(mapDialog);
 function closeMap(focus=true){mapDialog.hidden=true;if(focus)mapZoom.focus({preventScroll:true})}
 mapZoom.addEventListener("click",()=>{if(phase!==1)return;mapDialog.hidden=false;zoomClose.focus({preventScroll:true})});
 zoomClose.addEventListener("click",()=>closeMap());
 mapDialog.addEventListener("click",e=>{if(e.target===mapDialog)closeMap()});
 mapDialog.addEventListener("keydown",e=>{if(e.key==="Escape"||e.key==="Tab"){e.preventDefault();e.stopPropagation();if(e.key==="Escape")closeMap();else zoomClose.focus()}});
 const questionArea=element("div","wb-protectorate-questions");
 const extraButtons=[];
 const flag=(id)=>{
  // Modern simple country-color cues only; not a claim about a historical protectorate flag.
  const f=element("span","wb-protectorate-flag");f.dataset.flag=id;f.setAttribute("aria-hidden","true");return f;
 };
 for(const q of PROTECTORATES){
  const section=element("section","wb-protectorate-question");
  const title=element("div","wb-protectorate-question-title");
  title.append(element("span","wb-number",String(q.number)),element("strong","",q.label));
  const options=element("div","wb-protectorate-options");options.setAttribute("role","group");options.setAttribute("aria-label",q.label);
  for(const id of q.options){
   const b=button("wb-protectorate-option",PROTECTORATE_LABELS[id]);b.dataset.wbExtra=q.id;b.dataset.wbExtraAnswer=id;
   const name=element("span","wb-protectorate-name");
   name.append(element("span","","Marokoko protektoratu"),element("strong","",id==="frantsesa"?"frantsesa":"espainiarra"));
   b.append(flag(id),name);
   b.addEventListener("click",()=>{if(!loaded||phase!==1||extraPassed)return;extra={...extra,[q.id]:id};message="";save();render()});
   options.append(b);extraButtons.push({b,q,id});
  }
  section.append(title,options);questionArea.append(section);
 }
 questionArea.prepend(reflection);
 panelBody.append(mapArea,questionArea);panel.append(panelHeader,panelBody);
 overlay.append(box(panel,[501,296,1084,485]));
 overlay.append(mapDialog);
 const firstControls=[instruction,card,target,heading,...eventButtons.map(x=>x.b)];
 const firstLayer=element("div","wb-first-layer");
 firstLayer.append(...firstControls);overlay.insertBefore(firstLayer,panel);
 const secondLayer=element("div","wb-second-layer");
 secondLayer.append(panel);overlay.insertBefore(secondLayer,mapDialog);
 // Restore the exact printed verification plaque over the new map panel:
 // the panel overlaps the upper rim of the plaque, which otherwise clips the text.
 const verifyArt=element("span","wb-verify-art");verifyArt.setAttribute("aria-hidden","true");verify.append(verifyArt);
 next.addEventListener("click",()=>{if(!loaded||!passed)return;closeMenu();closeMap(false);phase=phase===0?1:0;message="";render();(phase===1?extraButtons[0].b:next).focus({preventScroll:true})});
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
 verify.addEventListener("click",()=>{
  if(!loaded)return;
  if(phase===1){
   if(!passed||extraPassed||!readyProtectorates(extra))return;
   extraPassed=checkProtectorates(extra);
   message=extraPassed?"✓ Marokoko oroitzapena gaindituta.":"Berrikusi erantzun guztiak eta saiatu berriro.";
  }else{
   if(passed||!ready(state))return;
   passed=check(state);
   message=passed?"✓ 1–3. galderak gaindituta. Jarraitu 4. eta 5. galderekin.":"Berrikusi erantzun guztiak eta saiatu berriro.";
  }
  save();render();
 });
 reset.addEventListener("click",()=>{if(!confirmReset(passed||extraPassed,preview))return;closeMenu();closeMap(false);state=emptyState();passed=false;extra=emptyProtectorates();extraPassed=false;phase=0;message="";dragging=false;save();render()});
 function render(){
  for(const [key,field] of [["actor",actor],["action",action]]){
   const id=state[key],item=QUESTIONS[key].find(x=>x.id===id);
   field.control.dataset.value=id;field.control.disabled=!loaded||passed;
   field.control.setAttribute("aria-label",(key==="actor"?"Nork?":"Zer?")+" · "+(item?.label||field.placeholder));
   field.content.replaceChildren();
   if(item)field.content.append(crisisVignette(id),element("span","wb-choice-text",item.label));
   else field.content.append(element("span","wb-choice-placeholder",field.placeholder));
  }
  grip.disabled=!loaded||passed||!state.actor||!state.action||state.placed;
  grip.draggable=!grip.disabled;
  grip.textContent=state.placed?"Kokatuta ✓":"Kokatu gertakaria  →";
  target.replaceChildren();target.classList.toggle("filled",state.placed);
  target.disabled=!loaded||passed||(!state.actor||!state.action);
  target.setAttribute("aria-label",state.placed?statement(state)+" · Kendu":"Kokatu gertaera nagusia hemen");
  if(state.placed)target.append(element("span","wb-paper wb-placed",statement(state)));
  for(const {b,item} of eventButtons){
   const selected=state.event===item.id;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected));b.disabled=!loaded||passed;
  }
  stage.dataset.wbPhase=String(phase);
  firstLayer.hidden=phase!==0;firstLayer.inert=phase!==0;
  secondLayer.hidden=phase!==1;secondLayer.inert=phase!==1;
  for(const control of firstControls)control.hidden=phase!==0;
  panel.hidden=phase!==1;
  if(phase===0&&!mapDialog.hidden)closeMap(false);
  for(const {b,q,id} of extraButtons){
   const selected=extra[q.id]===id;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected));b.disabled=!loaded||extraPassed;
  }
  verify.disabled=!loaded||(phase===0?(passed||!ready(state)):(!passed||extraPassed||!readyProtectorates(extra)));
  verify.classList.toggle("verified",phase===0?passed:extraPassed);
  next.hidden=!(loaded&&passed);next.textContent=phase===0?"4–5. galderak →":"← 1–3. galderak";
  next.setAttribute("aria-label",phase===0?"Marokoko protektoratuak · 4–5. galderak":"Itzuli 1–3. galderetara");
  nextMemory.hidden=!(loaded&&(extraPassed||preview));
  reset.disabled=!loaded;
  const count=Number(!!state.actor)+Number(!!state.action)+Number(!!state.event)+Number(!!extra.iparra)+Number(!!extra.hedadura);
  status.textContent=message||(!loaded?"Irudia kargatzen…":extraPassed?"✓ Marokoko oroitzapena gaindituta.":phase===0&&passed?"✓ 1–3. galderak gaindituta. Jarraitu 4. eta 5. galderekin.":(preview?"Irakaslearen aurrebista · ":"")+(phase===0&&!state.placed?"Bete bi laukiak. Sakatu «Kokatu gertakaria» edo arrastatu txartela.":count+"/5 galdera erantzunda"));
  status.classList.toggle("success",extraPassed||(phase===0&&passed));
 }
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!mapDialog.hidden)closeMap();else if(openKey)closeMenu(true);else if(phase===1){phase=0;message="";render();next.focus({preventScroll:true})}else onBack?.()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 render();
 image.onload=()=>{
  if(!stage.isConnected)return;
  if(image.naturalWidth!==1672||image.naturalHeight!==941){message="Irudiaren neurria ez da zuzena.";retry.show();render();return}
  try{
   stage.style.setProperty("--wb-paper",paper(image,[1000,580,170,54]));
   stage.style.setProperty("--wb-verify-art",paper(image,[1280,750,350,113]));
  }catch{}
  loaded=true;retry.hide();preloadNext(stage,"ekialdeko-auzia-kontzeptua.png");render();overlay.hidden=false;image.hidden=false;
  const enhance=()=>{if(stage.isConnected&&enhanceResearchArt(image,stage))image.style.visibility="hidden"};
  if(typeof requestIdleCallback==="function")requestIdleCallback(enhance,{timeout:1000});else requestAnimationFrame(enhance);
 };
 image.onerror=()=>{if(stage.isConnected){message="Irudia ezin izan da kargatu.";retry.show();render()}};
 preloadCrisisVignettes();const retry=imageRetry(bar,()=>{message="";render();image.removeAttribute("src");image.src=artwork});
 image.src=artwork;back.focus({preventScroll:true});
}
