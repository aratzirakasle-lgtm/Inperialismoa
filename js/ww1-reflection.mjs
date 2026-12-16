import {preloadNext,confirmReset,imageRetry} from "./ww1-m1-flow.mjs";
import {readDraft,writeDraft} from "./ww1-m1-storage.mjs?v=1";
import {showSarajevo} from "./ww1-sarajevo-preview.mjs?v=m1visual2";
import {W,H,CARDS,ORDER,BANK,SLOTS,empty,clean,place,remove,ready,verify} from "./ww1-reflection-logic.mjs?v=2";
const artwork=new URL("../assets/azken-hausnarketa-kontzeptua.png",import.meta.url).href;
const KEY="inperialismoa:ww1:bolbora:reflection:v2:";
const QUESTION="10. Zer lotura zegoen potentzia tradizionalen, estatu berrien eta hedapen inperialistaren artean?";
const SENTENCES=["kolonia eta itsasbide nagusiak kontrolatzen zituzten.","beren indarra eta prestigioa handitu nahi zituzten.","Horren ondorioz, … bizkortu zen.","Gainera, … areagotu egin zen.","Azkenean, Europa … bihurtu zen."];
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(cls,label,fn){const b=el("button",cls);b.type="button";b.setAttribute("aria-label",label);b.addEventListener("click",fn);return b}
function box(n,[x,y,w,h]){Object.assign(n.style,{left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n}
export function showReflection(root,{scope=null,preview=false,onBack,onExit}={}){
 const label="4. ariketa · Azken hausnarketa · Jean-en gogoeta";
 const key=!preview&&scope?KEY+scope:null;
 let state=empty(),passed=false,selected=null,message="",loaded=false,failed=false,checked=false;
 try{if(key){const saved=JSON.parse(readDraft(key));state=clean(saved?.state);passed=saved?.passed===true&&verify(state)}}catch{}
 function save(){try{if(key)writeDraft(key,JSON.stringify({state,passed}))}catch{}}
 const stage=el("div","wa-static-stage wa-crisis-stage wj-stage");
 const art=el("img","wj-art");art.alt=label+" · "+QUESTION;art.draggable=false;
 // A single painted surface contains every visible change. The original artwork
 // remains untouched; transparent native buttons only supply hit regions.
 const canvas=el("canvas","wj-paint");canvas.width=W*2;canvas.height=H*2;canvas.setAttribute("aria-hidden","true");
 const ctx=canvas.getContext("2d");ctx.scale(2,2);ctx.imageSmoothingQuality="high";
 const layer=el("div","wj-layer");
 const css=el("style","");
 css.textContent=`
 .wj-stage{position:relative;overflow:hidden;background:#2d261d;aspect-ratio:1672/941}
 .wj-stage .wj-art,.wj-stage .wj-paint,.wj-stage .wj-layer{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0}
 .wj-stage .wj-art,.wj-stage .wj-paint{pointer-events:none;object-fit:fill}
 .wj-stage .wj-layer{z-index:5}
 .wj-stage .wj-hit{position:absolute;display:block;appearance:none;margin:0;padding:0;min-width:0;min-height:0;border:0;border-radius:4px;background:transparent;box-shadow:none;color:transparent;cursor:pointer;touch-action:manipulation}
 .wj-stage .wj-hit[data-reflection-card],.wj-stage .wj-hit[data-reflection-slot]{touch-action:none;cursor:grab}
 .wj-stage .wj-hit:disabled{cursor:default;opacity:1;background:transparent}
 .wj-stage .wj-hit:focus-visible{outline:2px solid #fff4cd;outline-offset:2px;box-shadow:0 0 0 4px #764722}
 .wj-stage .wj-hit:hover:not(:disabled){box-shadow:inset 0 0 0 2px #a2703566}
 .wj-stage .wj-hit:active:not(:disabled){cursor:grabbing}
 .wj-stage .wj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
 .wj-stage [hidden]{display:none!important}
 `;
 const question=el("p","wj-sr",QUESTION+" Osatu Jean-en egunkaria, kartelak egokituz.");
 stage.append(art,canvas,layer,question,css);
 const status=el("p","wr-status","Irudia kargatzen…");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const bar=el("footer","wr-toolbar wa-crisis-toolbar");
 const back=button("wa-static-back","Aurreko oroitzapena",()=>onBack?.());back.textContent="← 1912–1913";
 const exit=button("wa-static-back","Operazio gelara",()=>onExit?.());exit.textContent="Operazio gelara";
 const next=button("wa-static-back wr-next","5. ariketa · Sarajevoko telegrama",()=>{
  if(!loaded||failed||(!passed&&!preview))return;
  showSarajevo(root,{scope,preview,onExit,onBack:()=>{root.setAttribute("aria-label",label);root.replaceChildren(stage,bar);render();next.focus({preventScroll:true})}});
 });next.textContent="5. ariketa →";next.dataset.reflectionNext="";next.hidden=true;
 bar.style.display="flex";bar.style.alignItems="center";status.style.flex="1";bar.append(back,status,exit,next);
 function crop(src,dst){const sx=art.naturalWidth/W,sy=art.naturalHeight/H;ctx.drawImage(art,src[0]*sx,src[1]*sy,src[2]*sx,src[3]*sy,...dst)}
 // Keep the original header artwork and its painted numbered medallions.
 // Move the gold emphasis from exercise 1 to exercise 4, using the same artwork.
 function paintExerciseFour(){
  const y=37.5,one=973,four=1166;
  const sky=document.createElement("canvas");sky.width=132;sky.height=132;
  const p=sky.getContext("2d"),sx=art.naturalWidth/W,sy=art.naturalHeight/H;
  p.drawImage(art,918*sx,4*sy,28*sx,66*sy,0,0,132,132);
  p.globalCompositeOperation="destination-in";
  const fade=p.createRadialGradient(66,66,50,66,66,66);fade.addColorStop(0,"#fff");fade.addColorStop(1,"transparent");p.fillStyle=fade;p.fillRect(0,0,132,132);
  ctx.drawImage(sky,one-33,y-33,66,66);
  // Restore the neutral connector previously tinted by the gold marker.
  crop([1061,32,15,12],[one,32,49,12]);
  function medallion(src,dst,r,active,digit){
   ctx.save();ctx.beginPath();ctx.arc(dst,y,r,0,Math.PI*2);ctx.clip();
   crop([src-r,y-r,2*r,2*r],[dst-r,y-r,2*r,2*r]);
   // Sample the empty ink beside the original numeral, then print the new one.
   const px=Math.round((dst-11)*2),py=Math.round((y-12)*2),pw=44,ph=48;
   const ink=ctx.getImageData(px,py,pw,ph),pixels=ink.data;
   for(let row=0;row<ph;row++){
    const left=row*pw*4,right=left+(pw-1)*4;
    for(let col=1;col<pw-1;col++){
     const blend=Math.min(1,col/5,(pw-1-col)/5,row/3,(ph-1-row)/3),t=col/(pw-1),i=left+col*4;
     for(let k=0;k<3;k++)pixels[i+k]=Math.round(pixels[i+k]*(1-blend)+(pixels[left+k]*(1-t)+pixels[right+k]*t)*blend);
    }
   }
   ctx.putImageData(ink,px,py);
   ctx.font="bold 24px Georgia, serif";ctx.textAlign="center";ctx.textBaseline="middle";
   ctx.shadowColor=active?"#51350d":"#1f3444";ctx.shadowBlur=1;ctx.fillStyle=active?"#fff1c8":"#f1f1e7";
   ctx.fillText(digit,dst,y+1);ctx.restore();
  }
  medallion(four,one,19.5,false,"1");
  medallion(one,four,25.5,true,"4");
 }
 function outline(rect,color,alpha=1){const [x,y,w,h]=rect;ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x+2,y+2,w-4,h-4,7);ctx.stroke();ctx.restore()}
 function paperCard(rect,id){
  const [x,y,w,h]=rect,c=CARDS[id],r=3;
  ctx.save();
  // Chamfered paper edge and warm printed-paper texture sampled from the art.
  ctx.beginPath();ctx.moveTo(x+r,y+1);ctx.lineTo(x+w-r,y+1);ctx.lineTo(x+w-1,y+r);ctx.lineTo(x+w-1,y+h-r);ctx.lineTo(x+w-r,y+h-1);ctx.lineTo(x+r,y+h-1);ctx.lineTo(x+1,y+h-r);ctx.lineTo(x+1,y+r);ctx.closePath();
  ctx.shadowColor="#4a301866";ctx.shadowBlur=3;ctx.shadowOffsetY=1;ctx.fillStyle="#eac68b";ctx.fill();ctx.shadowColor="transparent";ctx.clip();
  crop([1222,418,101,6],[x+1,y+1,w-2,h-2]);
  const iconW=Math.min(43,Math.round((h-6)*c.icon[2]/c.icon[3]));
  crop(c.icon,[x+5,y+3,iconW,h-6]);
  const tx=x+iconW+9,max=w-iconW-14;
  let size=21;ctx.font="bold "+size+"px Georgia, serif";
  while(size>16&&ctx.measureText(c.label).width>max){size--;ctx.font="bold "+size+"px Georgia, serif"}
  ctx.fillStyle="#302317";ctx.textAlign="center";ctx.textBaseline="middle";
  if(ctx.measureText(c.label).width<=max){ctx.fillText(c.label,tx+max/2,y+h/2+1)}
  else{
   size=Math.min(18,Math.floor((h-5)/2));ctx.font="bold "+size+"px Georgia, serif";
   const words=c.label.split(" ");let best=[c.label,""],score=Infinity;
   for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(" "),b=words.slice(i).join(" "),v=Math.max(ctx.measureText(a).width,ctx.measureText(b).width);if(v<score){score=v;best=[a,b]}}
   ctx.fillText(best[0],tx+max/2,y+h/2-size*.46,max);ctx.fillText(best[1],tx+max/2,y+h/2+size*.46,max);
  }
  ctx.restore();outline(rect,"#9f7641");
 }
 function paint(){
  if(!loaded)return;
  ctx.clearRect(0,0,W,H);crop([0,0,W,H],[0,0,W,H]);paintExerciseFour();
  ORDER.forEach((id,i)=>{
   const rect=BANK[i];crop(CARDS[id].rect,rect);
   if(state.includes(id)){
    // Leave the original printed position visible as a subdued card silhouette.
    ctx.save();ctx.fillStyle="#e8c99a";ctx.globalAlpha=.72;const [x,y,w,h]=rect;ctx.beginPath();ctx.roundRect(x+2,y+2,w-4,h-4,8);ctx.fill();ctx.restore();
   }
   if(selected===id&&!state.includes(id))outline(rect,"#89501f");
  });
  SLOTS.forEach((rect,i)=>{if(state[i])paperCard(rect,state[i]);if(selected&&!passed&&!state[i])outline(rect,"#a36f36",.75);if(selected&&state[i]===selected)outline(rect,"#89501f")});
  if(passed){outline([1102,812,285,79],"#53713d");ctx.save();ctx.fillStyle="#426b36";ctx.beginPath();ctx.arc(1366,828,13,0,Math.PI*2);ctx.fill();ctx.font="bold 19px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff4d3";ctx.fillText("✓",1366,828);ctx.restore()}
 }
 function change(id,i){if(!loaded||passed||!ORDER.includes(id))return;state=place(state,id,i);selected=null;message="";checked=false;save();render()}
 function giveBack(id){if(!loaded||passed||!ORDER.includes(id))return;const i=state.indexOf(id);if(i>=0){state=remove(state,i);selected=null;message="";checked=false;save();render()}}
 function choose(id){if(!loaded||passed)return;selected=selected===id?null:id;render()}
 const hits=[],slots=[],cards=[];
 function hit(rect,label,fn){const b=box(button("wj-hit",label,fn),rect);layer.append(b);hits.push(b);return b}
 function drag(b,id){
  b.addEventListener("dragstart",e=>{const value=id();if(!loaded||passed||!value){e.preventDefault();return}e.dataTransfer.setData("text/plain",value);e.dataTransfer.effectAllowed="move";
   const c=CARDS[value],ghost=document.createElement("canvas");ghost.width=180;ghost.height=68;const g=ghost.getContext("2d"),[x,y,w,h]=c.rect;g.drawImage(art,x*art.naturalWidth/W,y*art.naturalHeight/H,w*art.naturalWidth/W,h*art.naturalHeight/H,0,0,180,68);ghost.style.cssText="position:fixed;left:-1000px;top:0";document.body.append(ghost);e.dataTransfer.setDragImage(ghost,90,34);setTimeout(()=>ghost.remove(),0);
   selected=value;render()});
  b.addEventListener("dragend",()=>{selected=null;render()});
  // Touch/pen drag as well as native mouse drag; a short tap remains a click.
  let start=null;
  b.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"||!id()||passed||!loaded)return;start={id:e.pointerId,x:e.clientX,y:e.clientY,value:id(),moved:false};b.setPointerCapture(e.pointerId)});
  b.addEventListener("pointermove",e=>{if(!start||start.id!==e.pointerId)return;if(!start.moved&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8){start.moved=true;selected=start.value;render()}});
  b.addEventListener("pointerup",e=>{if(!start||start.id!==e.pointerId)return;const s=start;start=null;if(!s.moved)return;e.preventDefault();const target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".wj-hit");if(target?.dataset.reflectionSlot!==undefined)change(s.value,Number(target.dataset.reflectionSlot));else if(target?.dataset.reflectionCard!==undefined)giveBack(s.value);else{selected=null;render()}suppressClick=true;setTimeout(()=>{suppressClick=false},300)});
  b.addEventListener("pointercancel",()=>{start=null;selected=null;render()});
 }
 let suppressClick=false;
 function drop(b,fn){b.addEventListener("dragover",e=>{if(loaded&&!passed)e.preventDefault()});b.addEventListener("drop",e=>{e.preventDefault();fn(e.dataTransfer?.getData("text/plain"))})}
 ORDER.forEach((id,i)=>{
  const b=hit(BANK[i],CARDS[id].label,()=>{if(suppressClick)return;if(state.includes(id)){if(selected)giveBack(selected);else giveBack(id)}else if(selected&&state.includes(selected))giveBack(selected);else choose(id)});
  b.dataset.reflectionCard=id;drag(b,()=>state.includes(id)?null:id);drop(b,giveBack);cards.push([id,b]);
 });
 SLOTS.forEach((rect,i)=>{
  const b=hit(rect,"",()=>{if(suppressClick||passed)return;if(selected&&selected!==state[i])change(selected,i);else if(state[i])giveBack(state[i])});
  b.dataset.reflectionSlot=String(i);drag(b,()=>state[i]);drop(b,id=>change(id,i));
  b.addEventListener("keydown",e=>{if((e.key==="Delete"||e.key==="Backspace")&&state[i]){e.preventDefault();giveBack(state[i])}});slots.push(b);
 });
 const check=hit([1103,812,284,80],"Egiaztatu",()=>{if(!ready(state)||passed)return;checked=true;passed=verify(state);selected=null;message=passed?"✓ Bikain! Jeanen gogoeta osatu duzu.":"Berrikusi erantzun guztiak eta saiatu berriro.";save();render()});check.dataset.reflectionVerify="";
 const reset=hit([1412,821,222,62],"Berriro hasi",()=>{if(!confirmReset(passed,preview))return;state=empty();passed=false;checked=false;selected=null;message="";save();render()});reset.dataset.reflectionReset="";
 function render(){
  const active=loaded&&!failed;
  cards.forEach(([id,b])=>{b.disabled=!active||passed;b.draggable=active&&!passed&&!state.includes(id);b.setAttribute("aria-pressed",String(selected===id));b.setAttribute("aria-label",CARDS[id].label+(state.includes(id)?" · erabilita":""))});
  slots.forEach((b,i)=>{b.disabled=!active||passed;b.draggable=active&&!passed&&!!state[i];b.setAttribute("aria-label",(i+1)+". hutsunea · "+SENTENCES[i]+" · "+(state[i]?CARDS[state[i]].label:"hutsik"))});
  check.disabled=!active||passed||!ready(state);reset.disabled=!active;next.hidden=!active||(!preview&&!passed);
  status.textContent=failed?"Irudia ezin izan da kargatu.":!loaded?"Irudia kargatzen…":message||(passed?"✓ Azken hausnarketa gaindituta.":state.filter(Boolean).length+"/5 · Hautatu fitxa eta gero hutsunea. Sakatu berriro fitxa kentzeko.");
  status.classList.toggle("success",passed);paint();
 }
 root.setAttribute("aria-label",label);root.replaceChildren(stage,bar);
 const escape=e=>{if(e.key==="Escape"&&!e.defaultPrevented){e.preventDefault();e.stopPropagation();if(selected){selected=null;message="";render()}else onBack?.()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 const retry=imageRetry(bar,()=>{failed=false;render();art.removeAttribute("src");art.src=artwork});
 art.style.visibility="hidden";
 art.addEventListener("load",()=>{failed=false;loaded=true;retry.hide();render();preloadNext(stage,"telegrama_sarajevotarra_infografia_historikoa_%25D0%25B8%25D0%25BD%25D1%2582.png")});art.addEventListener("error",()=>{failed=true;retry.show();render()});art.src=artwork;
 if(art.complete&&art.naturalWidth){loaded=true}render();back.focus({preventScroll:true});
}
