import {newspaperReader,documentGallery} from "./ww1-m1-reader.mjs?v=3";
import {preloadNext,confirmReset,imageRetry} from "./ww1-m1-flow.mjs";
import {readDraft,writeDraft} from "./ww1-m1-storage.mjs?v=1";
import {W,H,QUESTIONS,empty,clean,ready,verify,choose} from "./ww1-sarajevo-logic.mjs?v=1";
import {illustrationUrl,loadOriginalIllustrations} from "./ww1-sarajevo-illustrations.mjs?v=3";
// GitHub's uploaded filename literally contains percent signs; encode each percent once.
export const ARTWORK=new URL("../assets/telegrama_sarajevotarra_infografia_historikoa_%25D0%25B8%25D0%25BD%25D1%2582.png",import.meta.url).href;
const KEY="inperialismoa:ww1:sarajevo:reading:v1:";
const LABEL="5. ariketa · Sarajevoko telegrama · 1. atala";
const el=(tag,cls="",text)=>{const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n};
const button=(cls,label,fn)=>{const n=el("button",cls);n.type="button";n.setAttribute("aria-label",label);n.addEventListener("click",fn);return n};
function box(n,[x,y,w,h]){Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n}
export function showSarajevo(root,{scope=null,preview=false,onBack,onExit,onNext,resumeChronology=false}={}){
 const key=!preview&&scope?KEY+scope:null;
 let state=empty(),passed=false,loaded=false,failed=false,openId=null,message="";
 try{if(key){const v=JSON.parse(readDraft(key));state=clean(v?.state);passed=v?.passed===true&&verify(state)}}catch{}
 const save=()=>{try{if(key)writeDraft(key,JSON.stringify({state,passed}))}catch{}};
 const stage=el("div","wa-static-stage wa-crisis-stage sj-stage");
 const art=el("img","sj-art");art.alt="Soldadu baten egunkaria · 5. ariketa · Sarajevoko telegrama";art.draggable=false;
 const canvas=el("canvas","sj-paint");canvas.width=W*2;canvas.height=H*2;canvas.setAttribute("aria-hidden","true");const ctx=canvas.getContext("2d");ctx.scale(2,2);ctx.imageSmoothingQuality="high";
 const layer=el("div","sj-layer");
 const css=el("style");css.textContent=`
 .sj-stage{overflow:hidden;background:#30251a;color:#352518;font-family:Georgia,"Times New Roman",serif}
 .sj-stage .sj-art,.sj-stage .sj-paint,.sj-stage .sj-layer{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0}
 .sj-stage .sj-art,.sj-stage .sj-paint{object-fit:fill;pointer-events:none}
 .sj-stage .sj-layer{z-index:5;pointer-events:none}
 .sj-stage .sj-field,.sj-stage .sj-verify,.sj-stage .sj-menu{position:absolute;pointer-events:auto;box-sizing:border-box}
 .sj-stage .sj-field,.sj-stage .sj-verify{appearance:none;display:block;padding:0;margin:0;background:transparent;border:0;border-radius:.65cqw;box-shadow:none;color:transparent;cursor:pointer;min-width:0;min-height:0;text-transform:none}
 .sj-stage .sj-field:hover:not(:disabled),.sj-stage .sj-field[aria-expanded=true]{box-shadow:inset 0 0 0 2px #98703c77}
 .sj-stage .sj-field:focus-visible,.sj-stage .sj-verify:focus-visible,.sj-stage .sj-option:focus-visible{outline:2px solid #fff4d1;outline-offset:1px;box-shadow:0 0 0 3px #8b5a2c;z-index:1}
 .sj-stage .sj-field:disabled,.sj-stage .sj-verify:disabled{cursor:default}
 .sj-stage .sj-value{position:absolute;left:2%;right:2%;top:24%;bottom:4%;display:flex;align-items:center;justify-content:center;gap:.45cqw;color:#372416;font:bold 1.15cqw/1.12 Georgia,serif;text-align:left;white-space:normal;pointer-events:none}
 .sj-stage .sj-value .sj-placeholder{font:italic 1.15cqw Georgia;color:#876642}
 .sj-stage .sj-iconset{display:flex;align-items:center;justify-content:center;flex:0 0 4.9cqw;height:3.5cqw}
 .sj-stage .sj-iconset img{display:block;max-width:100%;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .07cqw .04cqw #61422845)}
 .sj-stage .sj-iconset.sj-pair img{width:53%;margin:0 -.15cqw}
 .sj-stage .sj-menu{z-index:12;padding:.35cqw .45cqw .4cqw;border:.17cqw solid #8a643e;border-radius:.65cqw;box-shadow:0 .22cqw .45cqw #28180fa0,inset 0 0 0 .11cqw #fff1cd;background:#ead4ac;color:#38271b;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
 .sj-stage .sj-menu-title{font:bold italic 1.05cqw/1.1 Georgia,serif;color:#6b4828;padding:.15cqw .3cqw .35cqw;border-bottom:1px solid #9a764688}
 .sj-stage .sj-option{appearance:none;position:relative;display:flex;align-items:center;gap:.45cqw;flex:1;min-height:0;min-width:0;width:100%;padding:.25cqw .3cqw;background:transparent;color:#372719;border:0;border-bottom:1px solid #a68b5c77;border-radius:0;text-align:left;font:bold 1.17cqw/1.18 Georgia,serif;letter-spacing:normal;white-space:normal;text-transform:none;box-shadow:none;cursor:pointer}
 .sj-stage .sj-option:last-child{border-bottom:0}
 .sj-stage .sj-option:hover,.sj-stage .sj-option[aria-pressed=true]{background:#e8c58a80;box-shadow:inset 0 0 0 1px #b58b4f}
 .sj-stage .sj-option-label{flex:1;min-width:0;overflow-wrap:break-word}
 .sj-stage .sj-letter{flex:0 0 1.45cqw;font:bold 1.15cqw Georgia,serif;color:#873d2c;text-align:center;align-self:center}
 .sj-stage .sj-option .sj-iconset{height:3.65cqw;flex-basis:5.25cqw}
 .sj-stage .sj-option .sj-iconset img{max-height:100%;max-width:100%;object-fit:contain}
 .sj-stage .sj-menu-title{padding:.25cqw .35cqw .45cqw}
 .sj-stage .sj-value .sj-iconset{height:3.25cqw;flex-basis:4.6cqw}
 .sj-stage .sj-value .sj-letter{flex-basis:1.35cqw}
 
 .sj-stage .sj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
 .sj-stage [hidden]{display:none!important}
 .sj-stage .sj-verify:hover:not(:disabled){box-shadow:inset 0 0 0 2px #ffe0ad88}
 .sj-toolbar{display:flex!important;align-items:center;gap:8px}.sj-toolbar .wr-status{flex:1}
 `;
 stage.append(art,canvas,layer,css);
 const sr=el("div","sj-sr","1914ko ekainaren 28an, Sarajevon (Bosnia), Frantzisko Fernando artxidukea, Austria-Hungariar Inperioaren oinordekoa, eta haren emaztea Sofia Chotek hil zituzten. Gavrilo Princip serbiar nazionalistak egin zuen atentatua. Gertakariak Austria-Hungariaren eta Serbiaren arteko tentsioa areagotu zuen. Albiste didaktikoa, 58. diapositiban oinarritua.");stage.append(sr);
 const bar=el("footer","wr-toolbar wa-crisis-toolbar sj-toolbar");
 const back=button("wa-static-back","4. ariketara itzuli",()=>onBack?.());back.textContent="← 4. ariketa";
 const status=el("p","wr-status","Irudia kargatzen…");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const reset=button("wa-static-back","Berriro hasi",()=>{if(!confirmReset(passed,preview))return;state=empty();passed=false;message="";closeMenu(false);save();render()});reset.textContent="↺ Berriro hasi";reset.dataset.sarajevoReset="";
 const exit=button("wa-static-back","Operazio gelara",()=>onExit?.());exit.textContent="Operazio gelara";
 function openChronology(resume=false){
  if(!loaded||(!passed&&!preview))return;
  if(onNext){onNext();return}
  closeMenu(false);
  const frame=el("iframe","sj-chronology-frame");
  frame.title="5. ariketa · Sarajevoko telegrama · 2. atala";
  frame.src=new URL("../sarajevoko-telegrama-kronologia.html?v=m1qa1",import.meta.url).href;
  Object.assign(frame.style,{width:"100%",height:"100dvh",flex:"0 0 auto",border:"0",display:"block",background:"#201813"});
  let mobilization=null;
  const cleanup=()=>{window.removeEventListener("message",receive);observer.disconnect()};
  function openMobilization(){
   if(mobilization)return;
   mobilization=el("iframe","sj-mobilization-frame");
   mobilization.title="6. ariketa · Mobilizazio-agindua";
   mobilization.src=new URL("../mobilizazio-agindua.html?v=m1qa1",import.meta.url).href;
   Object.assign(mobilization.style,{width:"100%",height:"100dvh",flex:"0 0 auto",border:"0",display:"block",background:"#201813"});
   mobilization.addEventListener("load",()=>mobilization?.contentWindow?.postMessage({type:"ww1-mobilization-init",scope,preview},location.origin),{once:true});
   frame.hidden=true;frame.style.display="none";root.append(mobilization);
   root.setAttribute("aria-label","6. ariketa · Mobilizazio-agindua");
  }
  const receive=e=>{
   if(e.origin!==location.origin)return;
   if(e.source===frame.contentWindow&&e.data?.type==="ww1-sarajevo-chronology"){
    if(mobilization)return;
    if(e.data.action==="back"){cleanup();root.setAttribute("aria-label",LABEL);root.replaceChildren(stage,bar);render();next.focus({preventScroll:true})}
    else if(e.data.action==="exit"){cleanup();onExit?.()}
    else if(e.data.action==="next")openMobilization();
   }else if(mobilization&&e.source===mobilization.contentWindow&&e.data?.type==="ww1-mobilization"){
    if(e.data.action==="back"){mobilization.remove();mobilization=null;frame.hidden=false;frame.style.display="block";root.setAttribute("aria-label","5. ariketa · Sarajevoko telegrama · 2. atala");frame.focus()}
    else if(e.data.action==="exit"){cleanup();onExit?.()}
    else if(e.data.action==="second"){cleanup();root.dispatchEvent(new Event("ww1-m1-second"))}
    else if(e.data.action==="complete"){
     const target=e.source;
     root.dispatchEvent(new CustomEvent("ww1-m1-complete",{bubbles:true,detail:{reply:(state,stamp)=>target.postMessage({type:"ww1-mobilization-registration",state,stamp},location.origin)}}));
    }
   }
  };
  const observer=new MutationObserver(()=>{if(!frame.isConnected)cleanup()});
  frame.addEventListener("load",()=>frame.contentWindow?.postMessage({type:"ww1-sarajevo-chronology-init",scope,preview,resumeNext:resume===true&&!preview},location.origin),{once:true});
  window.addEventListener("message",receive);
  root.setAttribute("aria-label","5. ariketa · Sarajevoko telegrama · 2. atala");
  root.replaceChildren(frame);
  observer.observe(document.documentElement,{childList:true,subtree:true});
 }
 const next=button("wa-static-back wr-next","Telegramen kronologia",()=>openChronology());next.textContent="Telegramen kronologia →";next.hidden=true;
 const reader=button("wa-static-back","Albistea irakurri",()=>newspaperReader(root,art,{label:"Sarajevoko albistea",crop:[292,210,550,510]},W,H,sr.textContent));reader.textContent="Albistea ＋";reader.dataset.m1Reader="";
 // The two tabs sit on the document edges; the original artwork remains visible.
 const newsTab=box(button("sj-document-tab","Albistea handitu",()=>reader.click()),[690,220,133,30]);
 newsTab.textContent="Albistea ＋";newsTab.dataset.sjDocument="news";
 const wireTab=box(button("sj-document-tab","Telegrama handitu",()=>documentGallery(root,art,[{label:"Telegrama · Fikzio didaktikoa",crop:[399,729,477,191]}],W,H,{title:"Sarajevoko telegrama",subtitle:"Telegrama · Fikzio didaktikoa"})),[683,895,136,28]);
 wireTab.textContent="Telegrama ＋";wireTab.dataset.sjDocument="wire";
 layer.append(newsTab,wireTab);
 bar.append(back,status,reader,reset,exit,next);
 let texture="",originals=new Map(),loading=false;
 function crop(src,dst){const sx=art.naturalWidth/W,sy=art.naturalHeight/H;ctx.drawImage(art,src[0]*sx,src[1]*sy,src[2]*sx,src[3]*sy,...dst)}
 // Retain every original outer frame; cover only the printed, permanently open options.
 function paint(){
  if(!loaded)return;
  ctx.clearRect(0,0,W,H);crop([0,0,W,H],[0,0,W,H]);
  for(const q of QUESTIONS){const [x,y,w,h]=q.rect;ctx.save();ctx.beginPath();ctx.roundRect(x+5,y+23,w-10,h-29,3);ctx.clip();ctx.fillStyle="#ead1a8";ctx.fillRect(x+5,y+23,w-10,h-29);crop([1122,524,105,19],[x+5,y+23,w-10,h-29]);ctx.restore()}
  // The generated mockup accidentally printed 1940. Correct the date on the newspaper,
  // not the original PNG, with a matching sample of the newspaper's own paper.
  crop([662,286,29,13],[442,293,29,14]);
  ctx.save();ctx.fillStyle="#35271c";ctx.font="bold 14px 'Times New Roman',serif";ctx.textBaseline="middle";ctx.fillText("1914",443,300,28);
  // Repair the malformed fourth question without disturbing its printed number/icon/frame.
  crop([1136,826,90,16],[1023,759,212,80]);ctx.fillStyle="#302419";ctx.font="bold 17px 'Times New Roman',serif";
  ["Zer eragin izan zuen atentatuak","Austria-Hungariaren eta Serbiaren","arteko harremanetan?"].forEach((s,i)=>ctx.fillText(s,1028,778+i*19,204));ctx.restore();
  if(passed){ctx.save();ctx.strokeStyle="#426b36";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(1310,856,300,63,8);ctx.stroke();ctx.restore()}
 }
 // The option artwork is independent SVG, not an enlarged crop of the background.
 function prepare(){
  const c=document.createElement("canvas");c.width=180;c.height=90;const g=c.getContext("2d");g.drawImage(art,1122*art.naturalWidth/W,524*art.naturalHeight/H,105*art.naturalWidth/W,19*art.naturalHeight/H,0,0,180,90);texture=c.toDataURL("image/png");
 }
 function iconset(option){const original=originals.get(option.id),ids=option.icons;const n=el("span","sj-iconset"+(!original&&ids.length>1?" sj-pair":""));n.setAttribute("aria-hidden","true");for(const src of original?[original]:ids.map(illustrationUrl)){const i=el("img");i.alt="";i.draggable=false;i.src=src;n.append(i)}return n}
 const letter=(q,o)=>String.fromCharCode(65+q.options.indexOf(o))+")";
  const fields=new Map();
 const menu=el("div","sj-menu");menu.hidden=true;menu.id="sj-options";menu.setAttribute("role","group");layer.append(menu);
 function closeMenu(focus=true){const id=openId;openId=null;menu.hidden=true;menu.replaceChildren();if(id){fields.get(id)?.b.setAttribute("aria-expanded","false");if(focus)fields.get(id)?.b.focus({preventScroll:true})}}
 function openMenu(q,focus=false){
  if(!loaded||passed)return;
  if(openId===q.id){closeMenu();return}closeMenu(false);openId=q.id;
  const [x,y,w,h]=q.rect;const mh=336,mw=404;const top=Math.min(y+22,H-mh-18);box(menu,[x+w-mw,top,mw,mh]);menu.style.backgroundImage="url("+texture+")";menu.style.backgroundSize="100% 100%";
  menu.setAttribute("aria-label",q.question);const head=el("div","sj-menu-title","Aukeratu erantzuna…");menu.append(head);
  for(const o of q.options){const b=button("sj-option",letter(q,o)+" "+o.label,()=>{state=choose(state,q.id,o.id);message="";save();closeMenu();render()});b.dataset.sarajevoOption=o.id;b.setAttribute("aria-pressed",String(state[q.id]===o.id));b.append(el("span","sj-letter",letter(q,o)),iconset(o),el("span","sj-option-label",o.label));menu.append(b)}
  menu.hidden=false;fields.get(q.id).b.setAttribute("aria-expanded","true");if(focus)menu.querySelector("button")?.focus({preventScroll:true});
 }
 for(const q of QUESTIONS){
  const b=box(button("sj-field",q.question,()=>openMenu(q,true)),q.rect);b.dataset.sarajevoQuestion=q.id;b.setAttribute("aria-haspopup","true");b.setAttribute("aria-controls",menu.id);b.setAttribute("aria-expanded","false");
  const content=el("span","sj-value");b.append(content);b.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();openMenu(q,true)}});
  fields.set(q.id,{b,content});layer.append(b);
 }
 menu.addEventListener("keydown",e=>{const opts=[...menu.querySelectorAll("button")],i=opts.indexOf(document.activeElement);if(e.key==="ArrowDown"||e.key==="ArrowUp"||e.key==="Home"||e.key==="End"){e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?opts.length-1:(i+(e.key==="ArrowDown"?1:-1)+opts.length)%opts.length;opts[n]?.focus({preventScroll:true})}else if(e.key==="Tab"){
   // Tab traverses every option. Leave the menu at either end.
   const next=i+(e.shiftKey?-1:1);
   if(opts[next]){e.preventDefault();opts[next].focus()}
   else{e.preventDefault();closeMenu()}
  }});
 const check=box(button("sj-verify","Egiaztatu",()=>{if(!loaded||!ready(state)||passed)return;closeMenu(false);passed=verify(state);message=passed?"✓ Bikain! Sarajevoko albistea ulertu duzu.":"Berrikusi erantzun guztiak eta saiatu berriro.";save();render()}),[1307,853,308,70]);check.dataset.sarajevoVerify="";layer.append(check);
 stage.addEventListener("pointerdown",e=>{if(openId&&!e.target.closest(".sj-menu,.sj-field"))closeMenu(false)});
 const escape=e=>{if(e.key!=="Escape"||e.defaultPrevented)return;e.preventDefault();e.stopPropagation();if(openId)closeMenu();else onBack?.()};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 function render(){
  const active=loaded&&!failed;
  newsTab.hidden=wireTab.hidden=!active;reader.disabled=!active;
  for(const q of QUESTIONS){const {b,content}=fields.get(q.id),o=q.options.find(o=>o.id===state[q.id]);b.disabled=!active||passed;b.setAttribute("aria-label",q.question+" · "+(o?o.label:"Aukeratu erantzuna"));content.replaceChildren();if(o){content.append(el("span","sj-letter",letter(q,o)),iconset(o),el("span","sj-option-label",o.label))}else content.append(el("span","sj-placeholder","Hautatu"))}
  check.disabled=!active||!ready(state)||passed;reset.disabled=!active;next.hidden=!active||(!preview&&!passed);
  status.textContent=failed?"Irudia ezin izan da kargatu.":!loaded?"Irudia kargatzen…":message||(passed?"✓ Sarajevoko albistea gaindituta.":Object.values(state).filter(Boolean).length+"/4 · Sakatu laukia aukerak ikusteko. Sakatu berriro erantzuna aldatzeko.");
  status.classList.toggle("success",passed);paint();
 }
 root.setAttribute("aria-label",LABEL);root.replaceChildren(stage,bar);
 const load=async()=>{if(loaded||loading)return;loading=true;try{prepare();try{originals=await loadOriginalIllustrations()}catch{originals=new Map()}stage.dataset.sarajevoIllustrations=originals.size===16?"original":"fallback";loaded=true;retry.hide();render();preloadNext(stage,"ww1-m1-e5-kronologia.webp");if(resumeChronology&&passed&&!preview&&stage.parentNode===root){resumeChronology=false;openChronology(true)}}catch(e){failed=true;retry.show();render();console.error(e)}finally{loading=false}};
 const retry=imageRetry(bar,()=>{failed=false;render();art.removeAttribute("src");art.src=ARTWORK});
 art.style.visibility="hidden";
 art.addEventListener("load",load);art.addEventListener("error",()=>{failed=true;retry.show();render()});art.src=ARTWORK;if(art.complete&&art.naturalWidth)load();render();back.focus({preventScroll:true});
}
