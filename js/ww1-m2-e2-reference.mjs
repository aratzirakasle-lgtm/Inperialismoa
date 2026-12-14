// The teacher’s six reference plates supply the original registered artwork.
import {artwork as game} from './ww1-m2-e2.mjs?v=grade44';
import {EVENTS,REPORTS,DIARY} from './ww1-m2-e2-logic.mjs';
const $=id=>document.getElementById(id);
const view=$('reference-view'),canvas=$('reference-canvas'),ctx=canvas.getContext('2d'),layer=$('artwork-controls'),figure=canvas.parentElement;
const W=3344;
// The identical mission header is rendered by the shared CSS component, at
// exactly the aspect used in Fronterako bidean. Only the old blue header is cropped.
const sourceHeader=[57,57,56,56,55,55];
// Same red masthead and parchment title as 2.1. Reserve the entire title band
// before the illustration so no interactive object sits underneath it.
const headerHeight=iw=>iw*.1168;
const frameHeight=(iw,ih,p)=>ih-sourceHeader[p]+headerHeight(iw);
const SCALE=3,enhanced=new Map();
const CACHE_LIMIT=2;
function cached(p){const item=enhanced.get(p);if(item){enhanced.delete(p);enhanced.set(p,item)}return item}
function releaseOld(){while(enhanced.size>CACHE_LIMIT){const key=enhanced.keys().next().value,item=enhanced.get(key);enhanced.delete(key);item.surface.width=0;item.surface.height=0;item.url=null}}
function sharpen(img,p){
 const hit=cached(p);if(hit)return hit;
 const surface=document.createElement('canvas'),sw=img.naturalWidth*SCALE,sh=img.naturalHeight*SCALE;
 surface.width=sw;surface.height=sh;
 const c=surface.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(img,0,0,sw,sh);
 // Controlled unsharp mask after resampling. Preserve source art, colours and text.
 const data=c.getImageData(0,0,sw,sh),pixels=data.data,original=new Uint8ClampedArray(pixels),stride=sw*4,delta=8;
 for(let y=2;y<sh-2;y++)for(let x=2;x<sw-2;x++){
  const k=y*stride+x*4;
  for(let ch=0;ch<3;ch++){const i=k+ch,v=original[i],blur=(original[i-delta]+original[i+delta]+original[i-2*stride]+original[i+2*stride])/4,d=v-blur;if(Math.abs(d)>2)pixels[i]=v+Math.max(-18,Math.min(18,d*.34));}
 }
 c.putImageData(data,0,0);
 const result={surface,url:p===2?surface.toDataURL('image/png'):null};
 enhanced.set(p,result);releaseOld();
 return result;
}
export const plates=[[767,342],[765,342],[767,329],[765,329],[767,347],[765,347]];
const titles=['Sarrera · Bi fronte, gerra bakarra','Bi fronteak kokatu','Gertaerak eta ondorioak','Jeanen txostena','Ariketa osatuta!','Egunkaria (2.2)'];
const sources=titles.map((_,i)=>'./assets/ww1-m2-e2-0'+(i+1)+'-hd.png');
// Only request the active plate. Share concurrent loads; do not retain all decoded sources.
const pending=new Map();
function load(p){if(pending.has(p))return pending.get(p);const request=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=sources[p]});pending.set(p,request);request.then(()=>pending.delete(p),()=>pending.delete(p));return request}
let paintedPage=-1;
let revision=0,activeEvent=null,lastPage=-1;
function place(el,rect,page){
 const [x,y,w,h]=rect,[iw,ih]=plates[page],fh=frameHeight(iw,ih,page),fy=y-sourceHeader[page]+headerHeight(iw);
 Object.assign(el.style,{left:(x/iw*100)+'%',top:(fy/fh*100)+'%',width:(w/iw*100)+'%',height:(h/fh*100)+'%'});
 layer.append(el);return el;
}
function control(id,label,rect,page,cls,fn){
 const b=document.createElement('button');b.type='button';b.id='art-'+id;b.className='art-control '+cls;b.setAttribute('aria-label',label);b.title=label;b.addEventListener('click',fn);return place(b,rect,page);
}
function paper(id,text,rect,page,cls){
 const e=document.createElement('div');e.id='art-'+id;e.className='art-paper '+cls;e.textContent=text;return place(e,rect,page);
}
function printed(b,txt,cls){const t=document.createElement('span');t.className='art-printed '+cls;const inner=document.createElement('span');inner.className='art-printed-ink';inner.textContent=txt;t.append(inner);b.append(t);return t}
function stamp(b,text){const s=document.createElement('span');s.className='art-stamp';s.textContent=text;s.setAttribute('aria-hidden','true');b.append(s)}
function mark(b,selected){b.setAttribute('aria-pressed',String(selected));if(selected)b.classList.add('art-selected')}
function drop(b,type,fn){b.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes(type)){e.preventDefault();e.dataTransfer.dropEffect='move';b.classList.add('art-hover')}});b.addEventListener('dragleave',()=>b.classList.remove('art-hover'));b.addEventListener('drop',e=>{e.preventDefault();b.classList.remove('art-hover');const id=e.dataTransfer.getData(type);if(id)fn(id)})}
function drag(b,type,id){b.draggable=true;b.addEventListener('dragstart',e=>{e.dataTransfer.setData(type,id);e.dataTransfer.effectAllowed='move';b.classList.add('art-lift')});b.addEventListener('dragend',()=>b.classList.remove('art-lift'))}
function crop(b,rect,page){
 const [x,y,w,h]=rect,[iw,ih]=plates[page];
 b.style.backgroundImage='url("'+(enhanced.get(page)?.url||sources[page])+'")';
 b.style.backgroundSize=(iw/w*100)+'% '+(ih/h*100)+'%';
 b.style.backgroundPosition=(x/(iw-w)*100)+'% '+(y/(ih-h)*100)+'%';
}
// Map labels in the original illustration are already solved. Replace just
// the four label faces, keeping the cartographic lines, pins and geography.
const mapCards=[['west',[624,72,134,54]],['east',[624,132,134,54]],['tannenberg',[624,192,134,49]],['masurian',[624,249,134,49]]];
const targets=[[235,151,108,44],[501,77,98,45],[409,134,80,22],[459,219,96,23]];
// Describe the same spatial relationships visible on the map, never the expected labels.
const mapPositions=['Frantzia eta Alemaniaren arteko eremua','Alemania eta Errusiaren arteko eremua','Ekialdeko Prusiako goiko ezkerreko kokalekua','Ekialdeko Prusiako beheko eskuineko kokalekua'];
function map(s){
 mapCards.forEach(([id,rect])=>{
  const b=control('token-'+id,game.labels[id],rect,1,'art-original art-token',()=>game.chooseMap(id));printed(b,game.labels[id],'art-token-copy');mark(b,game.selected===id);b.disabled=s.passed[0];if(s.map.includes(id)){b.classList.add('art-used');stamp(b,'✓');b.setAttribute('aria-label',game.labels[id]+' · '+(s.map.indexOf(id)+1)+'. kokalekuan')}if(!b.disabled)drag(b,'application/x-ww1-map',id);
 });
 targets.forEach((rect,i)=>{
  const id=s.map[i];const b=control('target-'+i,(i+1)+'. kokalekua · '+mapPositions[i]+' · '+(id?game.labels[id]:'Hutsik'),rect,1,'art-map-target '+(i<2?'art-front':'art-place'),()=>game.placeMap(i));
  b.style.setProperty('--map-y', (rect[1]-sourceHeader[1]+headerHeight(765))/765*175+'cqw');
  b.dataset.token=id||'';b.dataset.empty=String(!id);
  if(id){const icon=document.createElement('span');icon.className='art-pin';icon.textContent=id==='west'||id==='east'?'♦':'○';icon.setAttribute('aria-hidden','true');b.append(icon,document.createTextNode(game.labels[id]))}
  else b.textContent='· · ·';
  b.disabled=s.passed[0];if(!b.disabled){drop(b,'application/x-ww1-map',x=>game.placeMap(i,x));if(id)drag(b,'application/x-ww1-map',id)}
 });
}
const eventRects=[[254,99,252,45],[254,149,252,45],[254,199,252,45],[254,249,252,56]];
const effectRects=[[519,99,236,45],[519,150,236,44],[519,199,236,50],[519,255,236,48]];
const effectOrder=['ru','de','loss','fr'];
function events(s){
 const cords=document.createElementNS("http://www.w3.org/2000/svg","svg");
 cords.setAttribute("class","cords");cords.setAttribute("aria-hidden","true");cords.setAttribute("viewBox","0 0 767 329");
 // Connections occupy a gutter across the desk, independent of the order of the cards.
 const offset=headerHeight(767)-sourceHeader[2];
 cords.setAttribute("viewBox","0 0 767 "+frameHeight(767,329,2));
 s.order.forEach((id,i)=>{
  const to=effectOrder.indexOf(s.links[id]);if(to<0)return;
  const y=eventRects[i][1]+eventRects[i][3]/2+offset, end=effectRects[to][1]+effectRects[to][3]/2+offset;
  const path=document.createElementNS(cords.namespaceURI,'path');
  path.setAttribute('d','M 484 '+y+' L 539 '+end);
  path.setAttribute('stroke',['#d85430','#eab952','#5fabb7','#e8d7a2'][i]);cords.append(path);
 });
 layer.append(cords);
 s.order.forEach((id,i)=>{
  const event=EVENTS.find(e=>e.id===id),source=EVENTS.indexOf(event),b=control('event-'+id,(i+1)+'. '+event.text+' · '+(s.links[id]?EVENTS.find(e=>e.id===s.links[id]).effect:'Ondoriorik lotu gabe')+' · Gora edo behera geziekin ordenatu',eventRects[i],2,'art-event',()=>{activeEvent=activeEvent===id?null:id;render()});
  b.style.width="30%";crop(b,eventRects[source],2);printed(b,event.text,'art-event-copy');mark(b,activeEvent===id);b.disabled=s.passed[1];if(s.links[id])stamp(b,String(i+1));
  if(!b.disabled){
   drag(b,'application/x-ww1-event',id);drop(b,'application/x-ww1-event',x=>game.moveEvent(x,i));
   b.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();game.moveEvent(id,i+(e.key==='ArrowUp'?-1:1))}});
   const [x,y,w,h]=eventRects[i];
   if(i>0)control('up-'+id,event.text+' · gora',[x+3,y+1,24,h/2-1],2,'art-nudge',()=>game.moveEvent(id,i-1)).textContent='↑';
   if(i<3)control('down-'+id,event.text+' · behera',[x+3,y+h/2,24,h/2-1],2,'art-nudge',()=>game.moveEvent(id,i+1)).textContent='↓';
  }
 });
 effectOrder.forEach((id,i)=>{
  const event=EVENTS.find(e=>e.id===id),b=control('effect-'+id,event.effect,effectRects[i],2,'art-effect',()=>{if(!activeEvent){$('reference-status').textContent='Hautatu lehenik gertaera bat.';return}const from=activeEvent;activeEvent=null;game.linkEvent(from,id)});
  // Three printed consequences are semantically identical; the fourth
  // is corrected to the actual answer set without replacing the card.
  b.style.left="70.25%";b.style.width="28.4%";printed(b,event.effect,'art-effect-copy');
  const from=s.order.find(x=>s.links[x]===id);if(from){stamp(b,String(s.order.indexOf(from)+1));b.setAttribute('aria-label',event.effect+' · '+(s.order.indexOf(from)+1)+'. gertaerari lotuta')}b.disabled=s.passed[1];
  if(!b.disabled)drop(b,'application/x-ww1-event',x=>{activeEvent=null;game.linkEvent(x,id)});
 });
}
const reportRects=[[544,80,214,72],[544,159,214,60],[544,226,214,62]];
const blanks=[[402,139,84,17],[304,186,79,17],[251,211,180,18],[251,235,188,18]];
function report(s){
 REPORTS.forEach((text,i)=>{
  const b=control('report-'+i,text,reportRects[i],3,'art-report',()=>game.pickReport(i));
  const ring=document.createElement('span');ring.className='art-radio';ring.setAttribute('aria-hidden','true');b.append(ring);
  printed(b,text,'art-report-copy');mark(b,s.report===i);b.disabled=s.passed[2];
 });
 if(s.report!==null){
  const p=REPORTS[s.report].split(' / ').map(x=>x[0].toLowerCase()+x.slice(1).replace(/\.$/,''));
  // Fill the four existing manuscript lines, not a new paper panel.
  const group=document.createElement('div');group.id='art-filled-letter';group.className='art-reading';group.textContent='Ekialdean, errusiarrek '+p[0]+' hasi zuten, baina Tannenbergen eta Masuriako lakuetan '+p[1]+' izan zituzten. Hala ere, Alemaniak '+p[2]+', eta '+p[3]+'.';layer.append(group);
  p.forEach((t,i)=>{const e=paper('ink-'+i,t,blanks[i],3,'art-ink');const max=i<2?12:22;e.style.fontSize=Math.min(1.75, max/t.length*1.3)+'cqw'});
 }
}
function nextLabel(s){return s.page===0?'Hasi ariketa':s.page===5?'2.3 Lubakien labirintoa':s.page===4?'Jarraitu':s.passed[s.page-1]?'Hurrengoa':'Egiaztatu'}
function navigation(s){
 const p=s.page,next=$('art-next'),archive=$('art-archive');
 $('artwork-subtitle').textContent=['Sarrera','Bi fronteak kokatu','Gertaerak eta ondorioak','Jeanen txostena','Ariketa osatuta!','Jeanen egunkaria'][p];
 next.hidden=p===0||p===4;next.textContent=nextLabel(s)+' →';next.setAttribute('aria-label',nextLabel(s));
 archive.setAttribute('aria-disabled',String(!s.passed.every(Boolean)));
 document.querySelector('.artwork-shared-header').dataset.complete=String(s.passed.every(Boolean));
}
// The text embedded in the original plates is typeset again on the field stationery.
// The original map, photos and draggable objects retain their registered coordinates.
const briefs=[
 ['Bi fronte, gerra bakarra','Estazioan nago, eta oraintsu telegrama bat jaso dut: errusiarrek ofentsiba handia hasi dute Alemaniaren aurka. Ekialdean gertatzen denak ez al du Mendebaldeko frontean ere eraginik?'],
 ['Bi fronteak kokatu','Kokatu bi fronteak, Tannenberg eta Masuriako lakuak. Kontsultatu Laguntza.'],
 ['Gertaerak eta ondorioak','Ordenatu gertaerak denboran eta lotu ondorioekin. Kontsultatu Laguntzako erreferentzia.'],
 ['Jeanen txostena','Osatu Jeanen txostena: hautatu Errusiaren ofentsibaren emaitza eta Frantzian izan zuen eragina azaltzen dituen aukera.'],
 ['Ariketa osatuta!','Ongi egina, Jean.\nOrain argiago dut: Ekialdean gertatutakoak eragina izan zuen mendebaldeko frontean. Gerra ez da leku bakarreko gatazka bat, baizik eta fronte askoren arteko sare bat.']
];
function makeInspectable(node,title,copy){
 const b=document.createElement('button');b.type='button';b.className='examine';b.textContent='＋';b.setAttribute('aria-label',title);
 b.onclick=()=>{const dialog=document.createElement('dialog');dialog.className='dispatch-view';
 const close=document.createElement('button');close.textContent='Itxi ×';close.onclick=()=>dialog.close();
 const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=copy;
 h.id='art-inspection-title';dialog.setAttribute('aria-labelledby',h.id);dialog.append(close,h,p);layer.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();if(b.isConnected)b.focus({preventScroll:true})});dialog.showModal()};
 node.append(b);
}
function ornament(cls,text=''){
 const e=document.createElement('div');e.className=cls;e.textContent=text;layer.append(e);return e;
}
function scene(s){
 const p=s.page;navigation(s);
 figure.dataset.scene=p;figure.dataset.solved=String(!!s.passed[p-1]);
 ornament('landscape');
 if(p!==5){
  const [title,copy]=briefs[p];
  const note=ornament('brief');
  const h=document.createElement('h2'),body=document.createElement('p');
  h.id='art-page-title';h.tabIndex=-1;h.textContent=title;body.textContent=copy;note.append(h,body);
  if(p===0){
   const q=document.createElement('strong');
   q.textContent='Zer gertatu da bi frontetan? Nola lotzen dira elkarrekin?';
   note.append(q);
  }
  if(p===2||p===3)ornament('phase-ribbon',p+'. fasea');
 }
 if(p===0||p===4){
  ornament('field-portrait');
  const souvenir=ornament(p===0?'wire':'clipping');
  makeInspectable(souvenir,p===0?'Telegrama':'1914',p===0?briefs[0][1]:DIARY);
  const start=p===0,label=start?'Hasi ariketa':'Jarraitu';
  control(start?'start':'continue',label,[428,267,157,39],p,'art-original start-button',()=>game.next()).textContent=label+' →';
 }
 if(p===1){paper('phase-one','1. fasea',[19,64,105,33],1,'art-phase');map(s)}
 if(p===2){
  ornament('event-heading','Gertaerak (ordenatu)');
  ornament('effect-heading','Ondorioak (lotu)');
  events(s);
  // A row keeps the two controls and their move buttons together on narrow screens.
  s.order.forEach((id,i)=>{
   const row=ornament('pair-row');
   for(const name of ['event-'+id,'up-'+id,'down-'+id,'effect-'+effectOrder[i]]){
    const item=layer.querySelector('#art-'+name);
    if(item)row.append(item);
   }
  });
 }
 if(p===3){
  ornament('dispatch');
  const sheet=ornament('manuscript');
  const h=document.createElement('h2');h.textContent='Jean Moreauren txostena';sheet.append(h);
  const date=document.createElement('em');date.textContent='1914ko iraila';sheet.append(date);
  const parts=s.report===null?[]:REPORTS[s.report].split(' / ').map(t=>t[0].toLowerCase()+t.slice(1).replace(/\.$/,''));
  ['Ekialdean, errusiarrek ',' hasi zuten, baina Tannenbergen eta Masuriako lakuetan ',' izan zituzten. Hala ere, Alemaniak ', ' eta '].forEach((t,i)=>{
   sheet.append(t);const v=document.createElement('span');v.textContent=parts[i]||'……………';sheet.append(v);
  });
  sheet.append('.');
  report(s);
 }
 if(p===5){
  ornament('open-book');ornament('album-photo');
  const ticket=ornament('rail-ticket','REIMS    •    MARNE    /    1914');
  makeInspectable(ticket,'Jeanen egunkaria · 1914','Gerra laburra izango zela uste genuen. Alemaniarrak Marnen geldiarazi ditugu, baina gerra ez da amaitu. Ez dakit zer dugun zain hemendik aurrera.');
  makeInspectable(ornament('wire'),'Telegrama',DIARY);
  const title=ornament('album-title','Egunkaria (2.2)');title.id='art-page-title';title.setAttribute('role','heading');title.setAttribute('aria-level','2');title.tabIndex=-1;ornament('entry-date','1914ko iraila, estazioan');
  paper('diary-copy',DIARY,[317,124,269,152],5,'art-handwriting diary-copy');
 }
}
function render(){
 if(view.hidden)return;
 const s=game.state,idx=s.page,current=++revision,focusId=document.activeElement?.id,[iw,ih]=plates[idx];
 const changedPage=idx!==lastPage;
 if(changedPage){activeEvent=null;lastPage=idx}
 canvas.setAttribute('aria-label',titles[idx]);$('reference-count').textContent=(idx+1)+' / 6';
 $('reference-back').textContent=idx?'← Atzera':'← 1. ariketa';
 $('reference-reset').hidden=idx===0||idx>=4||s.passed[idx-1];
 $('reference-status').textContent=game.feedback||(idx>=4?'✓ Ariketa gaindituta.':idx>0&&s.passed[idx-1]?'✓ Fasea gaindituta.':idx===2?'Hautatu edo arrastatu gertaera, eta lotu ondorioarekin. ↑ ↓: ordenatu.':idx===1?'Hautatu kartela eta kokatu mapan.':idx===3?'Hautatu aukera bat eta egiaztatu txostena.':'');
 if(idx===1&&game.selected&&!s.passed[0])$('reference-status').textContent=game.labels[game.selected]+' · Hautatu kokalekua.';
 if(game.syncText)$('reference-status').textContent+=' · '+game.syncText;
 layer.replaceChildren();
 const hit=cached(idx);
 const ready=hit?Promise.resolve(null):load(idx);
 ready.then(img=>{
  if(current!==revision||view.hidden)return;
  if(img&&(img.naturalWidth!==iw||img.naturalHeight!==ih))throw Error('Reference dimensions changed');
  const hq=cached(idx)||sharpen(img,idx);
  // The illustration never depends on selected cards: only the HTML overlay does.
  if(paintedPage!==idx){
   const fh=frameHeight(iw,ih,idx),hh=headerHeight(iw),top=sourceHeader[idx];
   canvas.width=W;canvas.height=Math.round(W*fh/iw);figure.style.aspectRatio=iw+'/'+fh;
   ctx.setTransform(canvas.width/iw,0,0,canvas.height/fh,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.fillStyle='#74241d';ctx.fillRect(0,0,iw,hh);
   ctx.drawImage(hq.surface,0,top*SCALE,iw*SCALE,(ih-top)*SCALE,0,hh,iw,ih-top);
   paintedPage=idx;
  }
  scene(s);canvas.dataset.page=String(idx);canvas.dataset.source=sources[idx];canvas.dataset.enhancement='3x-unsharp';
  // Restore focus only if the rerender removed it, or the user's navigation control became hidden.
  const active=document.activeElement, lost=active===document.body||!active||active.hidden||active.disabled;
  if(changedPage&&(lost||focusId==='art-next'||focusId==='reference-back'||focusId==='art-archive')&&focusId) $('art-page-title')?.focus({preventScroll:true});
  else if(focusId?.startsWith('art-')&&lost){const target=$(focusId),next=$('art-next');if(target&&!target.disabled&&!target.hidden)target.focus({preventScroll:true});else if(!next.hidden&&!next.disabled)next.focus({preventScroll:true});else $('art-page-title')?.focus({preventScroll:true});}
 }).catch(()=>{
  if(current!==revision)return;
  layer.replaceChildren();$('reference-status').textContent='Ezin izan da irudia kargatu. Kargatu berriro orria.';
 });
}
function startArtwork(){view.hidden=false;render()}
$('art-next').addEventListener('click',()=>game.next());
$('art-help').addEventListener('click',()=>game.help());
$('art-home').addEventListener('click',()=>game.exit());
$('art-archive').addEventListener('click',()=>{if(game.state.passed.every(Boolean))game.diary();else $('reference-status').textContent='Egunkaria ariketa gainditzean irekiko da.'});
$('reference-back').addEventListener('click',()=>game.back());
$('reference-reset').addEventListener('click',()=>{activeEvent=null;game.reset()});
window.addEventListener('ww1-e2-state',render);
startArtwork();
