import {W,H,QUESTIONS,ICONS,empty,clean,ready,verify,choose} from "./ww1-sarajevo-logic.mjs?v=1";
// GitHub's uploaded filename literally contains percent signs; encode each percent once.
export const ARTWORK=new URL("../assets/telegrama_sarajevotarra_infografia_historikoa_%25D0%25B8%25D0%25BD%25D1%2582.png",import.meta.url).href;
const KEY="inperialismoa:ww1:sarajevo:reading:v1:";
const LABEL="5. ariketa · Sarajevoko telegrama · 1. atala";
const el=(tag,cls="",text)=>{const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n};
const button=(cls,label,fn)=>{const n=el("button",cls);n.type="button";n.setAttribute("aria-label",label);n.addEventListener("click",fn);return n};
function box(n,[x,y,w,h]){Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n}
export function showSarajevo(root,{scope=null,preview=false,onBack,onExit,onNext}={}){
 const key=!preview&&scope?KEY+scope:null;
 let state=empty(),passed=false,loaded=false,failed=false,openId=null,message="";
 try{if(key){const v=JSON.parse(sessionStorage.getItem(key));state=clean(v?.state);passed=v?.passed===true&&verify(state)}}catch{}
 const save=()=>{try{if(key)sessionStorage.setItem(key,JSON.stringify({state,passed}))}catch{}};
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
 .sj-stage .sj-value{position:absolute;left:2%;right:2%;top:24%;bottom:4%;display:flex;align-items:center;justify-content:center;gap:.45cqw;color:#372416;font:bold 1.22cqw/1.12 Georgia,serif;text-align:left;white-space:normal;pointer-events:none}
 .sj-stage .sj-value .sj-placeholder{font:italic 1.15cqw Georgia;color:#876642}
 .sj-stage .sj-iconset{display:flex;align-items:center;justify-content:center;flex:0 0 4.1cqw;height:2.55cqw}
 .sj-stage .sj-iconset img{display:block;max-width:100%;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .07cqw .04cqw #61422845)}
 .sj-stage .sj-iconset.sj-pair img{width:53%;margin:0 -.13cqw}
 .sj-stage .sj-menu{z-index:12;padding:.26cqw .45cqw .36cqw;border:.17cqw solid #8a643e;border-radius:.65cqw;box-shadow:0 .22cqw .45cqw #28180fa0,inset 0 0 0 .11cqw #fff1cd;background:#ead4ac;color:#38271b;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
 .sj-stage .sj-menu-title{font:bold italic 1.05cqw/1.1 Georgia,serif;color:#6b4828;padding:.15cqw .3cqw .35cqw;border-bottom:1px solid #9a764655}
 .sj-stage .sj-option{appearance:none;position:relative;display:flex;align-items:center;gap:.45cqw;flex:1;min-height:0;min-width:0;width:100%;padding:.17cqw .32cqw;background:transparent;color:#372719;border:0;border-bottom:1px solid #a68b5c77;border-radius:0;text-align:left;font:bold 1.12cqw/1.1 Georgia,serif;letter-spacing:normal;white-space:normal;text-transform:none;box-shadow:none;cursor:pointer}
 .sj-stage .sj-option:last-child{border-bottom:0}
 .sj-stage .sj-option:hover,.sj-stage .sj-option[aria-pressed=true]{background:#e8c58a80;box-shadow:inset 0 0 0 1px #b58b4f}
 .sj-stage .sj-option span:last-child{flex:1;min-width:0}
 .sj-stage .sj-option .sj-iconset{height:2.4cqw}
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
 const reset=button("wa-static-back","Berriro hasi",()=>{state=empty();passed=false;message="";closeMenu(false);save();render()});reset.textContent="↺ Berriro hasi";reset.dataset.sarajevoReset="";
 const exit=button("wa-static-back","Operazio gelara",()=>onExit?.());exit.textContent="Operazio gelara";
 const next=button("wa-static-back wr-next","Telegramen kronologia",()=>{if(loaded&&(passed||preview))onNext?.()});next.textContent="Telegramen kronologia →";next.hidden=true;
 bar.append(back,status,reset,exit,next);
 const icons=new Map();let texture="";
 function crop(src,dst){const sx=art.naturalWidth/W,sy=art.naturalHeight/H;ctx.drawImage(art,src[0]*sx,src[1]*sy,src[2]*sx,src[3]*sy,...dst)}
 // Retain every original outer frame; cover only the printed, permanently open options.
 function paint(){
  if(!loaded)return;
  ctx.clearRect(0,0,W,H);crop([0,0,W,H],[0,0,W,H]);
  for(const q of QUESTIONS){const [x,y,w,h]=q.rect;ctx.save();ctx.beginPath();ctx.roundRect(x+5,y+23,w-10,h-29,3);ctx.clip();ctx.fillStyle="#ead1a8";ctx.fillRect(x+5,y+23,w-10,h-29);crop([1122,524,105,19],[x+5,y+23,w-10,h-29]);ctx.restore()}
  // The generated mockup accidentally printed 1940. Correct the date on the newspaper,
  // not the original PNG, with a matching sample of the newspaper's own paper.
  crop([438,283,208,10],[438,289,218,19]);
  ctx.save();ctx.fillStyle="#35271c";ctx.font="bold 13px 'Times New Roman',serif";ctx.textBaseline="middle";ctx.fillText("1914KO EKAINAREN 29A, ASTELHENA",443,298);
  // Repair the malformed fourth question without disturbing its printed number/icon/frame.
  crop([1136,826,90,16],[1023,759,212,80]);ctx.fillStyle="#302419";ctx.font="bold 17px 'Times New Roman',serif";
  ["Zer eragin izan zuen atentatuak","Austria-Hungariaren eta Serbiaren","arteko harremanetan?"].forEach((s,i)=>ctx.fillText(s,1028,778+i*19,204));ctx.restore();
  if(passed){ctx.save();ctx.strokeStyle="#426b36";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(1310,856,300,63,8);ctx.stroke();ctx.restore()}
 }
 // Extract the approved mini-illustrations; remove the surrounding cream paper by
 // edge-connected flood fill, not a global chroma key (which would erase light details).
 function extract(rect){
  const [x,y,w,h]=rect,c=document.createElement("canvas");c.width=w*3;c.height=h*3;const g=c.getContext("2d"),sx=art.naturalWidth/W,sy=art.naturalHeight/H;
  g.imageSmoothingQuality="high";g.drawImage(art,x*sx,y*sy,w*sx,h*sy,0,0,c.width,c.height);
  const im=g.getImageData(0,0,c.width,c.height),d=im.data,C=c.width,R=c.height,seen=new Uint8Array(C*R),queue=[];
  const paper=i=>{const j=i*4,r=d[j],a=d[j+1],b=d[j+2];return r>156&&a>132&&b>89&&r-a<78&&a-b<84};
  function add(i){if(i<0||i>=seen.length||seen[i]||!paper(i))return;seen[i]=1;queue.push(i)}
  for(let a=0;a<C;a++){add(a);add((R-1)*C+a)}for(let b=0;b<R;b++){add(b*C);add(b*C+C-1)}
  for(let k=0;k<queue.length;k++){const i=queue[k];d[i*4+3]=0;if(i%C)add(i-1);if(i%C<C-1)add(i+1);add(i-C);add(i+C)}
  g.putImageData(im,0,0);return c.toDataURL("image/png");
 }
 // Larger portrait cutouts from the newspaper and unlabeled photos, with transparent
 // corners and no name captions. Small ornamental icons are taken from the mockup.
 function portrait(rect,shape){
  const [x,y,w,h]=rect,c=document.createElement("canvas");c.width=144;c.height=144;const g=c.getContext("2d"),sx=art.naturalWidth/W,sy=art.naturalHeight/H;
  g.beginPath();shape.forEach(([a,b],i)=>i?g.lineTo(a*144,b*144):g.moveTo(a*144,b*144));g.closePath();g.clip();g.imageSmoothingQuality="high";g.drawImage(art,x*sx,y*sy,w*sx,h*sy,0,0,144,144);return c.toDataURL("image/png");
 }
 function prepare(){
  for(const [id,r] of Object.entries(ICONS))icons.set(id,extract(r));
  const bust=[[.03,.96],[.06,.78],[.22,.67],[.29,.50],[.27,.28],[.35,.10],[.49,.03],[.66,.08],[.76,.26],[.75,.48],[.70,.65],[.90,.77],[.98,.96]];
  icons.set("archduke",portrait([873,224,111,137],bust));icons.set("princip",portrait([1018,228,112,137],bust));
  icons.set("sophie",portrait([449,473,120,165],[[.02,.96],[.10,.81],[.27,.66],[.26,.40],[.04,.34],[.02,.20],[.40,.04],[.78,.05],[.98,.20],[.84,.39],[.76,.42],[.75,.66],[.94,.83],[.99,.96]]));
  const c=document.createElement("canvas");c.width=180;c.height=90;const g=c.getContext("2d");g.drawImage(art,1122*art.naturalWidth/W,524*art.naturalHeight/H,105*art.naturalWidth/W,19*art.naturalHeight/H,0,0,180,90);texture=c.toDataURL("image/png");
 }
 function iconset(ids){const n=el("span","sj-iconset"+(ids.length>1?" sj-pair":""));n.setAttribute("aria-hidden","true");for(const id of ids){const i=el("img");i.alt="";i.draggable=false;if(icons.has(id))i.src=icons.get(id);n.append(i)}return n}
 const fields=new Map();
 const menu=el("div","sj-menu");menu.hidden=true;menu.id="sj-options";menu.setAttribute("role","group");layer.append(menu);
 function closeMenu(focus=true){const id=openId;openId=null;menu.hidden=true;menu.replaceChildren();if(id){fields.get(id)?.b.setAttribute("aria-expanded","false");if(focus)fields.get(id)?.b.focus({preventScroll:true})}}
 function openMenu(q,focus=false){
  if(!loaded||passed)return;
  if(openId===q.id){closeMenu();return}closeMenu(false);openId=q.id;
  const [x,y,w,h]=q.rect;const top=q.id==="effect"?y-151:y+22;box(menu,[x,top,w,234]);menu.style.backgroundImage="url("+texture+")";menu.style.backgroundSize="100% 100%";
  menu.setAttribute("aria-label",q.question);const head=el("div","sj-menu-title","Aukeratu erantzuna…");menu.append(head);
  for(const o of q.options){const b=button("sj-option",o.label,()=>{state=choose(state,q.id,o.id);message="";save();closeMenu();render()});b.dataset.sarajevoOption=o.id;b.setAttribute("aria-pressed",String(state[q.id]===o.id));b.append(iconset(o.icons),el("span","",o.label));menu.append(b)}
  menu.hidden=false;fields.get(q.id).b.setAttribute("aria-expanded","true");if(focus)menu.querySelector("button")?.focus({preventScroll:true});
 }
 for(const q of QUESTIONS){
  const b=box(button("sj-field",q.question,()=>openMenu(q,true)),q.rect);b.dataset.sarajevoQuestion=q.id;b.setAttribute("aria-haspopup","true");b.setAttribute("aria-controls",menu.id);b.setAttribute("aria-expanded","false");
  const content=el("span","sj-value");b.append(content);b.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();openMenu(q,true)}});
  fields.set(q.id,{b,content});layer.append(b);
 }
 menu.addEventListener("keydown",e=>{const opts=[...menu.querySelectorAll("button")],i=opts.indexOf(document.activeElement);if(e.key==="ArrowDown"||e.key==="ArrowUp"||e.key==="Home"||e.key==="End"){e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?opts.length-1:(i+(e.key==="ArrowDown"?1:-1)+opts.length)%opts.length;opts[n]?.focus({preventScroll:true})}else if(e.key==="Tab"){closeMenu(false)}});
 const check=box(button("sj-verify","Egiaztatu",()=>{if(!loaded||!ready(state)||passed)return;closeMenu(false);passed=verify(state);message=passed?"✓ Bikain! Sarajevoko albistea ulertu duzu.":"Erantzuna ez da zuzena. Berrikusi erantzunak eta saiatu berriz.";save();render()}),[1307,853,308,70]);check.dataset.sarajevoVerify="";layer.append(check);
 stage.addEventListener("pointerdown",e=>{if(openId&&!e.target.closest(".sj-menu,.sj-field"))closeMenu(false)});
 stage.addEventListener("keydown",e=>{if(e.key==="Escape"&&openId){e.preventDefault();e.stopPropagation();closeMenu()}});
 function render(){
  const active=loaded&&!failed;
  for(const q of QUESTIONS){const {b,content}=fields.get(q.id),o=q.options.find(o=>o.id===state[q.id]);b.disabled=!active||passed;b.setAttribute("aria-label",q.question+" · "+(o?o.label:"Aukeratu erantzuna"));content.replaceChildren();if(o){content.append(iconset(o.icons),el("span","",o.label))}else content.append(el("span","sj-placeholder","—"))}
  check.disabled=!active||!ready(state)||passed;reset.disabled=!active;next.hidden=!onNext||!active||(!preview&&!passed);
  status.textContent=failed?"Irudia ezin izan da kargatu.":!loaded?"Irudia kargatzen…":message||(passed?"✓ Sarajevoko albistea gaindituta.":Object.values(state).filter(Boolean).length+"/4 galdera beteta");
  status.classList.toggle("success",passed);paint();
 }
 root.setAttribute("aria-label",LABEL);root.replaceChildren(stage,bar);
 const load=()=>{if(loaded)return;try{prepare();loaded=true;render()}catch(e){failed=true;render();console.error(e)}};
 art.addEventListener("load",load,{once:true});art.addEventListener("error",()=>{failed=true;render()},{once:true});art.src=ARTWORK;if(art.complete&&art.naturalWidth)load();render();back.focus({preventScroll:true});
}
