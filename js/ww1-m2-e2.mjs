import {localCheck} from './ww1-m2-formative.mjs';
import {TERRITORIES} from './ww1-alliance-map.mjs';
import {TOKENS,EVENTS,REPORTS,DIARY,fresh,mapResults,orderResults,linkResults,isCorrect,restoreState} from './ww1-m2-e2-logic.mjs';
const $=id=>document.getElementById(id),scene=$('scene'),next=$('next'),status=$('status');
const labels={west:'Mendebaldeko frontea',east:'Ekialdeko frontea',tannenberg:'Tannenberg',masurian:'Masuriako lakuak'};
const icons={west:'◆ M',east:'◆ E',tannenberg:'T',masurian:'ML'};
const pages=['intro','map','events','report','complete','diary'];
let s=fresh(),selected=null,feedback='',checked=false,initialized=false,key=parent===window?'inperialismoa:ww1:m2:e2:standalone:v1':null;
let shared=false,syncText='',formative=false;
function load(draft){try{if(key)s=restoreState(draft??JSON.parse(sessionStorage.getItem(key)))}catch{}}
function save(){try{if(key)sessionStorage.setItem(key,JSON.stringify(s))}catch{}if(shared&&key)parent.postMessage({type:'ww1-m2-e2',action:'draft',state:s},location.origin)}
function send(action){if(parent!==window)parent.postMessage({type:'ww1-m2-e2',action,answers:{map:s.map,order:s.order,links:s.links,report:s.report}},location.origin);else if(action==='next')location.assign('./lubakien-infernua.html');else if(action==='back')location.assign('./fronterako-bidean.html');else if(action==='exit')location.assign('./index.html#teacherpreviewworlds')}
function node(tag,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
function button(text,fn,cls=''){const e=node('button',cls,text);e.type='button';e.addEventListener('click',fn);return e}
function paper(title,phase,content){const e=node('section','paper instructions');if(phase)e.append(node('span','eyebrow',phase));const h=node('h2','',title);h.id='scene-title';e.append(h,node('p','',content));return e}
function focus(id){document.getElementById(id)?.focus({preventScroll:true})}
function edit(id,index){if(s.passed[0]||!TOKENS.includes(id))return;const old=s.map.indexOf(id);if(old>=0)s.map[old]=null;if(index!==null)s.map[index]=id;selected=null;feedback='';checked=false;save();render(index===null?'token-'+id:'target-'+index)}
function drawIntro(){const e=node('section','paper');e.append(node('span','eyebrow','2.2'));const h=node('h1','','Bi fronte, gerra bakarra');h.id='scene-title';e.append(h,node('p','','Estazioan nago, eta oraintsu telegrama bat jaso dut: errusiarrek ofentsiba handia hasi dute alemaniarren aurka. Ekialdean gertatzen denak ez al du Mendebaldeko frontean ere eraginik?'),node('div','telegram','TÉLÉGRAMME · 1914ko iraila'),node('p','question','Zer gertatu da bi fronteetan? Nola lotzen dira elkarren artean?'));scene.append(e)}
function drawMap(){
 scene.append(paper('Bi fronteak kokatu','1. fasea','Kokatu bi fronteak, Tannenberg eta Masuriako lakuak. Kontsultatu Laguntza. Hautatu kartela eta sakatu dagokion kokalekua.'));
 const board=node('div','map-board');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 750 555');svg.setAttribute('aria-label','1914ko Europako mapa eskematikoa');svg.setAttribute('role','img');
 const colors={britainia:'#cbb990',frantzia:'#839dab',alemania:'#b87c69',austria:'#c9b797',italia:'#d4c29d',errusia:'#b88776'};
 for(const [id,d] of Object.entries(TERRITORIES)){const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);p.setAttribute('fill',colors[id]||'#cbb990');p.setAttribute('stroke','#6a5945');p.setAttribute('stroke-width','1.5');svg.append(p)}
 for(const [x,y,t] of [[152,175,'BRITAINIA'],[172,330,'FRANTZIA'],[320,216,'ALEMANIA'],[520,180,'ERRUSIA'],[410,322,'AUSTRIA-HUNGARIA'],[303,412,'ITALIA']]){const n=document.createElementNS(svg.namespaceURI,'text');n.setAttribute('x',x);n.setAttribute('y',y);n.textContent=t;svg.append(n)}
 board.append(svg);
 const coords=[[269,265],[510,244],[405,140],[478,173]]; for(const [x,y,a,b] of [[427,177,405,140],[445,188,478,173]]){const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d','M'+x+' '+y+' L'+a+' '+b);line.setAttribute('stroke','#fff3d0');line.setAttribute('stroke-width','2');svg.append(line);const dot=document.createElementNS(svg.namespaceURI,'circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','4');dot.setAttribute('fill','#fff3d0');svg.append(dot)}
 coords.forEach(([x,y],i)=>{const id=s.map[i];const b=button(id?icons[id]:'+',()=>{if(selected)edit(selected,i);else if(id)edit(id,null)},'target'+(i>=2?' point':'')+(id?' filled':''));b.id='target-'+i;b.style.left=(x/750*100)+'%';b.style.top=(y/555*100)+'%';b.title=(i+1)+'. kokalekua'+(id?' · '+labels[id]:'');b.setAttribute('aria-label',b.title);b.disabled=s.passed[0];if(checked)b.classList.add(mapResults(s)[i]?'result-good':'result-bad');b.addEventListener('dragover',e=>{if(!s.passed[0])e.preventDefault()});b.addEventListener('drop',e=>{e.preventDefault();edit(e.dataTransfer.getData('text/plain'),i)});if(id)b.style.color=id==='west'?'#225c83':id==='east'?'#a53b32':'#38291f';board.append(b)});
 board.append(node('span','map-caption','1914 · Mapa eskematikoa · Ez eskalan'));scene.append(board);
 const bank=node('div','choices');for(const id of ['east','masurian','west','tannenberg']){const b=button('',()=>{selected=selected===id?null:id;feedback='';render('token-'+id)},'choice');b.id='token-'+id;b.append(node('span','pin '+id,icons[id]),node('span','',labels[id]));b.setAttribute('aria-pressed',String(selected===id));b.dataset.used=String(s.map.includes(id));b.disabled=s.passed[0];b.draggable=!s.passed[0];b.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',id));bank.append(b)}scene.append(bank)
}
function move(id,to){if(s.passed[1]||!s.order.includes(id)||to<0||to>=s.order.length)return;const from=s.order.indexOf(id);s.order.splice(from,1);s.order.splice(to,0,id);checked=false;feedback='';save();render('move-'+id)}
function drawEvents(){
 scene.append(paper('Gertaerak eta ondorioak','2. fasea','Ordenatu gertaerak denboran eta lotu ondorioekin. Kontsultatu Laguntzako erreferentzia. Erabili geziak edo arrastatu kartelak.'));
 const board=node('section','paper');const head=node('div','event-head');head.append(node('b','','Gertaerak (ordenatu)'),node('b','','Ondorioak (lotu)'));board.append(head);
 s.order.forEach((id,i)=>{const e=EVENTS.find(e=>e.id===id),row=node('div','event-row'),card=node('div','event-card');card.draggable=!s.passed[1];card.addEventListener('dragstart',ev=>{ev.dataTransfer.setData('text/plain',id);card.classList.add('dragging')});card.addEventListener('dragend',()=>card.classList.remove('dragging'));card.addEventListener('dragover',ev=>{if(!s.passed[1])ev.preventDefault()});card.addEventListener('drop',ev=>{ev.preventDefault();move(ev.dataTransfer.getData('text/plain'),i)});card.append(node('span','',(i+1)+'. '+e.text));const up=button('↑',()=>move(id,i-1),'move'),down=button('↓',()=>move(id,i+1),'move');up.id='move-'+id;up.setAttribute('aria-label',e.text+' · gora');down.setAttribute('aria-label',e.text+' · behera');up.disabled=i===0||s.passed[1];down.disabled=i===3||s.passed[1];card.append(up,down);
 const select=node('select');select.id='effect-'+id;select.setAttribute('aria-label',e.text+' · Ondorioa');select.append(new Option('Hautatu ondorioa…',''));for(const j of [2,0,3,1])select.append(new Option(EVENTS[j].effect,EVENTS[j].id));select.value=s.links[id]||'';select.disabled=s.passed[1];select.addEventListener('change',()=>{s.links[id]=select.value;feedback='';checked=false;save();render(select.id)});if(checked){card.classList.add(orderResults(s)[i]?'result-good':'result-bad');select.classList.add(linkResults(s)[EVENTS.indexOf(e)]?'result-good':'result-bad')}row.append(card,select);board.append(row)});scene.append(board)
}
function drawReport(){scene.append(paper('Jeanen txostena','3. fasea','Osatu Jeanen txostena: hautatu Errusiaren ofentsibaren emaitza eta Frantzian izan zuen eragina azaltzen dituen aukera.'));
 const letter=node('section','paper letter');letter.append(node('h2','','Jean Moreauren txostena'),node('p','date','1914ko iraila'),node('p','','Ekialdean, errusiarrek __________ hasi zuten, baina Tannenbergen eta Masuriako lakuetan __________ izan zituzten. Hala ere, Alemaniak ____________________, eta ____________________.'));scene.append(letter);
 const choices=node('div','choices');REPORTS.forEach((t,i)=>{const l=node('label','radio'),input=node('input');input.type='radio';input.name='report';input.value=String(i);input.id='report-'+i;input.checked=s.report===i;input.disabled=s.passed[2];input.addEventListener('change',()=>{s.report=i;feedback='';checked=false;save();render(input.id)});l.append(input,node('span','',t));if(checked&&s.report===i)l.classList.add(isCorrect(s,2)?'result-good':'result-bad');choices.append(l)});scene.append(choices)
}
function drawComplete(){const e=node('section','paper');const h=node('h2','banner','✓ Ariketa osatuta!');h.id='scene-title';e.append(h,node('p','','Ongi egina, Jean.'),node('p','','Orain argiago dut: Ekialdean gertatutakoak eragina izan zuen mendebaldeko frontean. Gerra ez da leku bakarreko gatazka bat, baizik eta fronte askoren arteko sare bat.'));scene.append(e)}
function drawDiary(){const b=node('section','book'),left=node('div','paper'),right=node('div','paper letter');const h=node('h2','','Egunkaria (2.2)');h.id='scene-title';left.append(h,node('div','book-illustration'));right.append(node('h2','','1914ko iraila, estazioan'),node('p','',DIARY));b.append(left,right);scene.append(b)}
let browsing=false;
window.addEventListener('message',e=>{
 if(!browsing||e.source!==parent||e.origin!==location.origin||e.data?.type!=='ww1-m2-preview')return;
 const page=e.data.page;
 if(!Number.isInteger(page)||page<0||page>=pages.length)return;
 $('help-dialog').close();
 show(page);
});
function show(page){s.page=page;
 if(browsing)parent.postMessage({type:'ww1-m2-position',page},location.origin);
selected=null;feedback='';checked=false;save();render()}
function render(id){scene.replaceChildren();scene.className=pages[s.page];[drawIntro,drawMap,drawEvents,drawReport,drawComplete,drawDiary][s.page]();
 const dots=$('progress');dots.replaceChildren();s.passed.forEach((passed,i)=>{const d=node('span','dot'+(passed?' done':s.page===i+1?' active':''),passed?'✓':String(i+1));d.setAttribute('aria-label',(i+1)+'. fasea'+(passed?' gaindituta':''));dots.append(d)});
 $('diary').disabled=!s.passed.every(Boolean);$('reset').hidden=s.page===0||s.page>=4;next.hidden=false;next.textContent=s.page===0?'Hasi ariketa →':s.page===4?'Jarraitu →':s.page===5?'2.3 Lubakien labirintoa →':s.passed[s.page-1]?'Hurrengoa →':'Egiaztatu';$('back').textContent=s.page===0?'← 1. ariketa':'← Atzera';
 status.textContent=feedback||(s.page>=4?'✓ 2. ariketa gaindituta.':s.page>0&&s.passed[s.page-1]?'✓ Fasea gaindituta.':selected?labels[selected]+' · Hautatu kokalekua.':'');if(id)focus(id);
 window.dispatchEvent(new Event('ww1-e2-state'));
}
next.addEventListener('click',()=>{const p=s.page;if(p===0||p===4){show(p+1);return}if(p===5){send('next');return}if(s.passed[p-1]){show(p+1);return}
 const filled=p===1?s.map.every(Boolean):p===2?EVENTS.every(e=>s.links[e.id]):s.report!==null;if(!filled){feedback='Osatu erantzun guztiak egiaztatu aurretik.';render('next');return}checked=true;
 const correct=isCorrect(s,p-1);localCheck(formative&&!browsing,'ww1-m2-e2',2,p,correct);
 if(correct){s.passed[p-1]=true;feedback='✓ Fasea gaindituta.';save();if(p===3){show(4);send('complete');return}}
 else feedback='Berrikusi erantzunak eta saiatu berriro.';render('next')
});
$('back').addEventListener('click',()=>s.page===0?send('back'):show(s.page-1));$('exit').addEventListener('click',()=>send('exit'));$('diary').addEventListener('click',()=>{if(s.passed.every(Boolean))show(5)});$('help').addEventListener('click',()=>$('help-dialog').showModal());
$('reset').addEventListener('click',()=>{const p=s.page;if(p<1||p>3)return;const f=fresh();if(p===1)s.map=f.map;if(p<=2){s.order=f.order;s.links=f.links}if(p<=3)s.report=null;for(let i=p-1;i<3;i++)s.passed[i]=false;show(p)});
window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='ww1-m2-e2-init'||initialized)return;initialized=true;browsing=e.data.preview===true;formative=!browsing&&e.data.formative===true;if(!e.data.preview&&typeof e.data.scope==='string'&&e.data.scope){key='inperialismoa:ww1:m2:e2:v1:'+e.data.scope;shared=e.data.sync===true;syncText=shared&&typeof e.data.message==='string'?e.data.message:'';load(shared?e.data.draft:undefined)}render();if(shared)save();if(e.data.resume!==false&&s.page===5&&s.passed.every(Boolean))send('next')});
window.addEventListener('message',e=>{if(!shared||e.source!==parent||e.origin!==location.origin||e.data?.type!=='ww1-m2-sync-status')return;const p=$('reference-status'),before=syncText;syncText=typeof e.data.message==='string'?e.data.message:'';if(p){if(before&&p.textContent.endsWith(' · '+before))p.textContent=p.textContent.slice(0,-before.length-3);if(syncText)p.textContent+=' · '+syncText}});
window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data?.type==='ww1-m2-grade-result'&&e.data.exercise===2){feedback=e.data.message;render();}});
load();render();

// Both visual presentations use the same validated state, controls and session.
export const artwork={
 get state(){return structuredClone(s)},
 get selected(){return selected},
 get feedback(){return feedback},
 get syncText(){return shared?syncText:''},
 get checked(){return checked},
 labels,
 chooseMap(id){if(s.page!==1||s.passed[0]||!TOKENS.includes(id))return;selected=selected===id?null:id;feedback='';render()},
 placeMap(index,id=selected){if(s.page!==1||!Number.isInteger(index)||index<0||index>=4)return;if(id)edit(id,index);else if(s.map[index])edit(s.map[index],null)},
 moveEvent(id,to){if(s.page===2)move(id,to)},
 linkEvent(id,effect){if(s.page!==2||s.passed[1]||!EVENTS.some(e=>e.id===id)||!EVENTS.some(e=>e.id===effect))return;for(const k of Object.keys(s.links))if(s.links[k]===effect)delete s.links[k];s.links[id]=effect;checked=false;feedback='';save();render()},
 pickReport(i){if(s.page!==3||s.passed[2]||!Number.isInteger(i)||i<0||i>=REPORTS.length)return;s.report=i;feedback='';checked=false;save();render()},
 diary(){$('diary').click()},next(){next.click()},back(){$('back').click()},reset(){$('reset').click()},exit(){$('exit').click()},help(){$('help').click()}
};
