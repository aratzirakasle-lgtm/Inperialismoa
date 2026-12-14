// The original PNGs remain intact. The art is the surface of the same
// exercise, not a second, freely navigable slideshow.
import {artwork as game} from './ww1-m2-e2.mjs?v=2';
import {EVENTS,REPORTS,DIARY,mapResults,orderResults,linkResults,isCorrect} from './ww1-m2-e2-logic.mjs';
const $=id=>document.getElementById(id);
const view=$('reference-view'),stage=$('stage'),canvas=$('reference-canvas'),ctx=canvas.getContext('2d'),layer=$('artwork-controls');
const W=1672,H=754,HH=Math.round(W*941/1672*.135);
const titles=['Sarrera · Bi fronte, gerra bakarra','Bi fronteak kokatu','Gertaerak eta ondorioak','Jeanen partea','Ariketa osatuta!','Egunkaria (2.2)'];
const heights=[284,284,271,271,291,291];
// 2x backing store keeps the painted header and composited art sharp on high-DPI screens.
ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
const load=url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url});
const header=load('./assets/ww1-m2-e1-01.png');
const bodies=titles.map((_,i)=>load('./assets/ww1-m2-e2-0'+(i+1)+'.png'));
for(const p of [header,...bodies])p.catch(()=>{});
let revision=0,activeEvent=null,lastPage=-1;
function headerPaint(image){
 ctx.drawImage(image,0,0,image.width,image.width*941/1672*.135,0,0,W,HH);
 const x=W*.382,y=HH*.38,w=W*.401,h=HH*.60;
 const bg=ctx.createLinearGradient(0,y,0,y+h);bg.addColorStop(0,'#84241d');bg.addColorStop(1,'#7a201b');ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);
 const pad=W*.011,r=W*.033/2;
 for(let i=0;i<6;i++){
  const cx=x+pad+r+i*(w-2*pad-2*r)/5,cy=y+h/2;
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=i===1?'#a76714':'#34251d';
  if(i===1){ctx.shadowColor='#ffb82e';ctx.shadowBlur=W*.007}
  ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=i===1?'#ffe8a0':'#bb9d6f';ctx.lineWidth=W*.0013;ctx.stroke();
  ctx.fillStyle=i===1?'#fff4ce':'#ddc8a7';ctx.font='bold '+(W*.019)+'px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),cx,cy);ctx.restore();
 }
}
function place(el,rect,page){
 const [x,y,w,h]=rect,ih=heights[page];
 Object.assign(el.style,{left:(x/766*100)+'%',top:(y/ih*100)+'%',width:(w/766*100)+'%',height:(h/ih*100)+'%'});
 layer.append(el);return el;
}
function control(id,label,rect,page,cls,fn){
 const b=document.createElement('button');b.type='button';b.id='art-'+id;b.className='art-control '+cls;b.setAttribute('aria-label',label);b.title=label;b.addEventListener('click',fn);return place(b,rect,page);
}
function paper(id,text,rect,page,cls){
 const e=document.createElement('div');e.id='art-'+id;e.className='art-paper '+cls;e.textContent=text;return place(e,rect,page);
}
function stamp(b,text){const s=document.createElement('span');s.className='art-stamp';s.textContent=text;s.setAttribute('aria-hidden','true');b.append(s)}
function mark(b,selected){b.setAttribute('aria-pressed',String(selected));if(selected)b.classList.add('art-selected')}
function drop(b,type,fn){b.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes(type)){e.preventDefault();b.classList.add('art-hover')}});b.addEventListener('dragleave',()=>b.classList.remove('art-hover'));b.addEventListener('drop',e=>{e.preventDefault();b.classList.remove('art-hover');const id=e.dataTransfer.getData(type);if(id)fn(id)})}
function drag(b,type,id){b.draggable=true;b.addEventListener('dragstart',e=>{e.dataTransfer.setData(type,id);e.dataTransfer.effectAllowed='move'})}
const mapCards=[['west',[624,14,134,54]],['east',[624,74,134,54]],['tannenberg',[624,134,134,50]],['masurian',[624,191,134,50]]];
const targets=[[235,92,108,46],[501,19,98,46],[408,76,82,24],[458,161,98,25]];
function map(s){
 mapCards.forEach(([id,rect])=>{
  const b=control('token-'+id,game.labels[id],rect,1,'art-original',()=>game.chooseMap(id));mark(b,game.selected===id);b.disabled=s.passed[0];if(s.map.includes(id))stamp(b,'✓');if(!b.disabled)drag(b,'application/x-ww1-map',id);
 });
 targets.forEach((rect,i)=>{
  const id=s.map[i];const b=control('target-'+i,(i+1)+'. kokalekua · '+(id?game.labels[id]:'Hutsik'),rect,1,'art-map-target',()=>game.placeMap(i));
  b.textContent=id?game.labels[id]:'＋';b.dataset.token=id||'';if(game.checked)b.classList.add(mapResults(s)[i]?'art-good':'art-bad');b.disabled=s.passed[0];if(!b.disabled){drop(b,'application/x-ww1-map',x=>game.placeMap(i,x));if(id)drag(b,'application/x-ww1-map',id)}
 });
}
const eventRects=[[254,42,252,45],[254,92,252,44],[254,142,252,45],[254,193,252,55]];
const effectRects=[[519,43,236,44],[519,93,236,43],[519,142,236,49],[519,198,236,47]];
const effectOrder=['ru','de','loss','fr'];
function crop(b,rect,page){
 const [x,y,w,h]=rect,ih=heights[page];
 b.style.backgroundImage='url("./assets/ww1-m2-e2-03.png")';
 b.style.backgroundSize=(766/w*100)+'% '+(ih/h*100)+'%';
 b.style.backgroundPosition=(x/(766-w)*100)+'% '+(y/(ih-h)*100)+'%';
}
function events(s){
 s.order.forEach((id,i)=>{
  const event=EVENTS.find(e=>e.id===id),source=EVENTS.indexOf(event),b=control('event-'+id,(i+1)+'. '+event.text+' · ↑ ↓',eventRects[i],2,'art-event',()=>{activeEvent=activeEvent===id?null:id;render()});
  crop(b,eventRects[source],2);mark(b,activeEvent===id);if(game.checked)b.classList.add(orderResults(s)[i]?'art-good':'art-bad');b.disabled=s.passed[1];if(s.links[id])stamp(b,String(i+1));
  if(!b.disabled){
   drag(b,'application/x-ww1-event',id);drop(b,'application/x-ww1-event',x=>game.moveEvent(x,i));
   b.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();game.moveEvent(id,i+(e.key==='ArrowUp'?-1:1))}});
   // The printed drag grip doubles as a pair of discreet paper-edge controls.
   if(i>0)control('up-'+id,event.text+' · gora',[254,eventRects[i][1],28,eventRects[i][3]/2],2,'art-nudge',()=>game.moveEvent(id,i-1)).textContent='↑';
   if(i<3)control('down-'+id,event.text+' · behera',[254,eventRects[i][1]+eventRects[i][3]/2,28,eventRects[i][3]/2],2,'art-nudge',()=>game.moveEvent(id,i+1)).textContent='↓';
  }
 });
 effectOrder.forEach((id,i)=>{
  const event=EVENTS.find(e=>e.id===id),b=control('effect-'+id,event.effect,effectRects[i],2,'art-effect',()=>{if(!activeEvent){$('reference-status').textContent='Hautatu lehenik gertaera bat.';return}const from=activeEvent;activeEvent=null;game.linkEvent(from,id)});
  crop(b,effectRects[i],2);
  const t=document.createElement('span');t.className='art-effect-copy';t.textContent=event.effect;b.append(t);
  const from=s.order.find(x=>s.links[x]===id);if(from){stamp(b,String(s.order.indexOf(from)+1));if(game.checked)b.classList.add(linkResults(s)[EVENTS.findIndex(e=>e.id===from)]?'art-good':'art-bad')}b.disabled=s.passed[1];
  if(!b.disabled)drop(b,'application/x-ww1-event',x=>{activeEvent=null;game.linkEvent(x,id)});
 });
}
function report(s){
 const rects=[[544,22,214,72],[544,101,214,60],[544,168,214,60]];
 REPORTS.forEach((text,i)=>{
  const b=control('report-'+i,text,rects[i],3,'art-report',()=>game.pickReport(i));
  const ring=document.createElement('span');ring.className='art-radio';ring.setAttribute('aria-hidden','true');b.append(ring);
  const t=document.createElement('span');t.textContent=text;b.append(t);mark(b,s.report===i);if(game.checked&&s.report===i)b.classList.add(isCorrect(s,2)?'art-good':'art-bad');b.disabled=s.passed[2];
 });
 if(s.report!==null){
  const p=REPORTS[s.report].split(' / ').map(x=>x[0].toLowerCase()+x.slice(1));
  paper('filled-letter','Ekialdean, errusiarrek '+p[0]+' hasi zuten, baina Tannenbergen eta Masuriar lakuetan '+p[1]+' izan zituzten. Hala ere, Alemaniak '+p[2]+', eta '+p[3],[245,83,283,118],3,'art-handwriting');
 }
}
function scene(s){
 const p=s.page;
 if(p===0)control('start','Hasi ariketa',[395,244,197,38],0,'art-original',()=>game.next());
 if(p===1){paper('phase-one','1. fasea',[19,4,105,34],1,'art-phase');map(s)}
 if(p===2)events(s);
 if(p===3)report(s);
 if(p===4)control('continue','Jarraitu',[362,214,206,47],4,'art-original',()=>game.next());
 if(p===5)paper('diary-copy',DIARY,[310,65,278,171],5,'art-handwriting diary-copy');
}
function render(){
 if(view.hidden)return;
 const s=game.state,idx=s.page,current=++revision,focusId=document.activeElement?.id;
 if(idx!==lastPage){activeEvent=null;lastPage=idx}
 canvas.setAttribute('aria-label',titles[idx]);$('reference-count').textContent=(idx+1)+' / 6';
 $('reference-back').textContent=idx?'← Atzera':'← 1. ariketa';
 $('reference-next').textContent=idx===0?'Hasi ariketa →':idx===5?'Operazio gelara →':idx===4?'Jarraitu →':s.passed[idx-1]?'Hurrengoa →':'Egiaztatu';
 $('reference-reset').hidden=idx===0||idx>=4;
 $('reference-status').textContent=game.feedback||(idx===2&&!s.passed[1]?'Hautatu edo arrastatu gertaera, eta lotu ondorioarekin. ↑ ↓: ordenatu.':idx===1&&!s.passed[0]?'Hautatu kartela eta kokatu mapan.':idx>=4?'✓ Ariketa gaindituta.':idx>0&&s.passed[idx-1]?'✓ Fasea gaindituta.':'');
 layer.replaceChildren();scene(s);
 if(focusId?.startsWith('art-'))($(focusId)||$('reference-next')).focus({preventScroll:true});
 Promise.all([header,bodies[idx]]).then(([head,body])=>{
  if(current!==revision||view.hidden)return;
  ctx.drawImage(body,0,HH,W,H-HH);headerPaint(head);canvas.dataset.page=String(idx);$('reference-next').disabled=false;
 }).catch(()=>{
  if(current!==revision)return;
  layer.replaceChildren();$('reference-status').textContent='Ezin izan da irudia kargatu. Kargatu berriro orria.';$('reference-next').disabled=true;
 });
}
function startArtwork(){view.hidden=false;stage.hidden=true;render()}
layer.style.top=(HH/H*100)+'%';
$('reference-next').addEventListener('click',()=>game.next());
$('reference-back').addEventListener('click',()=>game.back());
$('reference-exit').addEventListener('click',()=>game.exit());
$('reference-reset').addEventListener('click',()=>{activeEvent=null;game.reset()});
$('reference-help').addEventListener('click',()=>game.help());
window.addEventListener('ww1-e2-state',render);
startArtwork();
