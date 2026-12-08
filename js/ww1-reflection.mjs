import {CARDS,ORDER,empty,clean,place,remove,ready,verify} from "./ww1-reflection-logic.mjs";
const artwork=new URL("../assets/europa-bolbora-upela.webp",import.meta.url).href;
const KEY="inperialismoa:ww1:bolbora:reflection:v1:";
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(cls,label,fn){const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b}
export function showReflection(root,{scope=null,preview=false,onBack,onExit}={}){
 const label="4. ariketa · Azken hausnarketa · Jean-en gogoeta";
 const key=!preview&&scope?KEY+scope:null;
 let state=empty(),passed=false,selected=null,message="";
 try{if(key){const saved=JSON.parse(sessionStorage.getItem(key));state=clean(saved?.state);passed=saved?.passed===true&&verify(state)}}catch{}
 function save(){try{if(key)sessionStorage.setItem(key,JSON.stringify({state,passed}))}catch{}}
 const stage=el("div","wa-static-stage wa-crisis-stage wj-stage");
 const art=el("img","wj-art");art.src=artwork;art.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · Europa, bolbora-upela. Jean Moreau trenean.";art.draggable=false;
 const caption=el("aside","wj-portrait-caption");
 caption.append(el("small","","JEAN MOREAU · EGUNKARIA"),el("h3","","Hiru oroitzapen, gogoeta bat"),el("p","","Maroko, Bosnia eta Balkanak… Zer lotura zegoen gertakari horien artean?"));
 const panel=el("section","wj-paper");
 const head=el("header","wj-heading");
 head.append(el("span","wj-kicker","4. AZKEN HAUSNARKETA"),el("h2","","Jean-en gogoeta"));
 const question=el("p","wj-question","10. Zer lotura zegoen potentzia tradizionalen, estatu berrien eta hedapen inperialistaren artean?");
 const directions=el("p","wj-directions","Osatu Jean-en egunkaria. Arrastatu txartela bat hutsune bakoitzera, edo hautatu eta sakatu hutsunea.");
 const journal=el("div","wj-journal");
 journal.append(el("div","wj-date","Jean Moreauren egunkaria"));
 const slots=[];
 function change(id,i){if(passed)return;state=place(state,id,i);selected=null;message="";save();render()}
 function slot(i){
  const b=button("wj-slot","",()=>{if(passed)return;if(selected){change(selected,i)}else if(state[i]){state=remove(state,i);message="";save();render()}});
  b.dataset.reflectionSlot=String(i);b.addEventListener("dragover",e=>{if(!passed)e.preventDefault()});
  b.addEventListener("drop",e=>{e.preventDefault();change(e.dataTransfer?.getData("text/plain"),i)});
  slots.push(b);return b;
 }
 const p1=el("p","");p1.append(slot(0),document.createTextNode(" beren nagusitasun koloniala mantendu nahi zuten. "));
 const p2=el("p","");p2.append(slot(1),document.createTextNode(", berriz, koloniak eta eragin-eremuak eskuratu nahi zituzten."));
 const p3=el("p","");p3.append(document.createTextNode("Horren ondorioz, "),slot(2),document.createTextNode(", eta Europako tentsioak handitu ziren."));
 journal.append(p1,p2,p3,el("div","wj-signature","Jean"));
 const bank=el("div","wj-bank");bank.setAttribute("role","group");bank.setAttribute("aria-label","Txartelak");
 const cards=ORDER.map(id=>{
  const b=button("wj-card",CARDS[id],()=>{if(passed||state.includes(id))return;selected=selected===id?null:id;render()});
  b.dataset.reflectionCard=id;b.draggable=true;
  b.addEventListener("dragstart",e=>{if(passed||state.includes(id)){e.preventDefault();return}e.dataTransfer.setData("text/plain",id);e.dataTransfer.effectAllowed="move";selected=id;render()});
  b.addEventListener("dragend",()=>{selected=null;render()});
  bank.append(b);return [id,b];
 });
 const actions=el("div","wj-actions");
 const check=button("wj-check","Egiaztatu",()=>{if(!ready(state)||passed)return;passed=verify(state);selected=null;message=passed?"✓ Bikain! Jean-en gogoeta osatu duzu.":"Erantzuna ez da zuzena. Berrikusi txartelak eta saiatu berriz.";save();render()});
 check.dataset.reflectionVerify="";
 const reset=button("wj-reset","↺ Berriro hasi",()=>{state=empty();passed=false;selected=null;message="";save();render()});reset.dataset.reflectionReset="";
 actions.append(reset,check);
 const feedback=el("p","wj-feedback");feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");
 panel.append(head,question,directions,journal,el("h3","wj-bank-title","TXARTELAK"),bank,actions,feedback);
 const style=el("style","");
 style.textContent=`
 .wj-stage{overflow:hidden;background:#422618;color:#3b2417;font-family:Georgia,"Times New Roman",serif}
 .wj-stage .wj-art{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none}
 .wj-stage .wj-portrait-caption{position:absolute;left:1.6%;top:65%;width:36.4%;bottom:3%;padding:1.5cqw 2cqw;background:linear-gradient(125deg,#d9ba84,#f4dfb6 45%,#d1ac76);border:.3cqw double #815127;box-shadow:0 .4cqw 1cqw #25160fcc;color:#56331c}
 .wj-portrait-caption small{font:bold 1cqw Georgia;letter-spacing:.13em;color:#79512f}
 .wj-portrait-caption h3{margin:.65cqw 0;font:bold 1.8cqw/1.1 Georgia}
 .wj-portrait-caption p{font:italic 1.5cqw/1.35 Georgia;margin:.4cqw 0}
 .wj-stage .wj-paper{position:absolute;left:39%;right:1.4%;top:19.2%;bottom:2%;display:flex;flex-direction:column;gap:.45cqw;padding:1.15cqw 1.5cqw .8cqw;overflow:auto;background:radial-gradient(ellipse at center,#f7e6be 0,#e8ca96 70%,#cda46b 100%);border:.45cqw ridge #87552c;box-shadow:inset 0 0 1.4cqw #8a542b55,0 .4cqw 1.1cqw #1d100bbb}
 .wj-heading{text-align:center;border-bottom:1px solid #977244;padding-bottom:.35cqw}
 .wj-kicker{display:block;color:#843c28;font:bold 1.1cqw Georgia;letter-spacing:.13em}
 .wj-heading h2{font:bold 2.45cqw/1.05 Georgia;margin:.12cqw 0}
 .wj-question{font:bold 1.42cqw/1.22 Georgia;margin:0;color:#60331e}
 .wj-directions{font:1.03cqw/1.2 Georgia;margin:0}
 .wj-journal{position:relative;background:repeating-linear-gradient(to bottom,#f6e5bb 0,#f6e5bb 2.35cqw,#c4a577 2.4cqw,#f6e5bb 2.45cqw);padding:.6cqw 1.2cqw .25cqw;border:1px solid #b98e54;border-left:.42cqw double #996134;box-shadow:0 .17cqw .45cqw #6b452a44}
 .wj-journal .wj-date{font:italic bold 1.15cqw Georgia;color:#82502a;margin-bottom:.3cqw}
 .wj-journal p{font:italic 1.39cqw/1.5 Georgia;margin:.25cqw 0}
 .wj-stage .wj-slot{display:inline-block;vertical-align:baseline;min-width:12cqw;min-height:1.95cqw;padding:.15cqw .45cqw;border:1px dashed #956c39;border-radius:.2cqw;background:#e2c89b99;color:#633f24;font:bold 1.24cqw/1.2 Georgia;cursor:pointer;white-space:normal}
 .wj-stage .wj-slot[data-filled=true]{border-style:solid;background:linear-gradient(#f6e1b4,#d6ad70);box-shadow:0 .1cqw .18cqw #57351a55}
 .wj-stage .wj-slot[data-target=true]{outline:2px solid #986a32;outline-offset:1px}
 .wj-signature{text-align:right;font:italic 1.45cqw Georgia;color:#704321}
 .wj-bank-title{font:bold 1.05cqw Georgia;letter-spacing:.12em;margin:.2cqw 0 0;color:#76502b}
 .wj-bank{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.45cqw}
 .wj-stage .wj-card{position:relative;min-height:2.55cqw;padding:.35cqw .45cqw;border:.18cqw double #906334;border-radius:.24cqw;background:linear-gradient(140deg,#f9e8c0,#dfbc81);box-shadow:0 .15cqw .28cqw #6c492849;color:#472e1c;font:bold 1.04cqw/1.12 Georgia;white-space:normal;cursor:grab}
 .wj-stage .wj-card[aria-pressed=true]{outline:2px solid #824d24;background:#f7d999}
 .wj-stage .wj-card:disabled{opacity:.42;cursor:default}
 .wj-actions{display:flex;justify-content:space-between;gap:.5cqw;margin-top:auto}
 .wj-stage .wj-actions button{border:.2cqw double #926333;border-radius:.25cqw;padding:.35cqw 1.3cqw;font:bold 1.2cqw Georgia;cursor:pointer;background:linear-gradient(#f4dfb5,#d4ad75);color:#4d2e19}
 .wj-stage .wj-actions .wj-check{background:linear-gradient(#9b713a,#63401f);color:#fff3d4}
 .wj-stage .wj-actions button:disabled{opacity:.45;cursor:default}
 .wj-feedback{font:bold 1.03cqw/1.15 Georgia;margin:0;min-height:1.2cqw;text-align:center;color:#733423}
 .wj-feedback[data-passed=true]{color:#35572f}
 .wj-stage button:focus-visible{outline:3px solid #7e4525;outline-offset:2px}
 `;
 const bar=el("footer","wr-toolbar wa-crisis-toolbar");
 const back=button("wa-static-back","← 1912–1913",()=>onBack?.());
 const status=el("p","wr-status","10. galdera · Azken hausnarketa");
 const exit=button("wa-static-back","Operazio gelara",()=>onExit?.());bar.append(back,status,exit);
 function render(){
  for(let i=0;i<slots.length;i++){const b=slots[i],id=state[i];b.textContent=id?CARDS[id]:"— "+(i+1)+" —";b.dataset.filled=String(!!id);b.dataset.target=String(!!selected);b.setAttribute("aria-label",(i+1)+". hutsunea: "+(id?CARDS[id]:"hutsik"));b.disabled=passed}
  for(const [id,b] of cards){b.disabled=passed||state.includes(id);b.draggable=!b.disabled;b.setAttribute("aria-pressed",String(selected===id))}
  check.disabled=passed||!ready(state);
  feedback.textContent=message||(passed?"✓ Bikain! Jean-en gogoeta osatu duzu.":"");feedback.dataset.passed=String(passed);
  status.textContent=passed?"✓ Azken hausnarketa gaindituta.":state.filter(Boolean).length+"/3 hutsune beteta";status.classList.toggle("success",passed);
 }
 stage.append(art,caption,panel,style);root.setAttribute("aria-label",label);root.replaceChildren(stage,bar);
 stage.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();if(selected){selected=null;render()}else onBack?.()}});
 render();back.focus({preventScroll:true});
}
