import {feedbackChoice} from './m4-feedback.mjs?v=1';
// Mugen ebakuntza · III. fasea. Source: class notes, slide 27.
// The three illustrations are symbolic, not documentary images.
export const SCENES=[
 {title:'Kolonien kontrola',prompt:'Zerk eragin zuen potentzien arteko lehia?',options:[
 ['commercial','Kolonien arteko merkataritza-harremanek, batez ere.'],
 ['rivalry','Kolonia berriak kontrolatzeko potentzien interes kontrajarriek.'],
 ['agreement','Kolonien kontrolari buruzko potentzien arteko adostasunak.']],answer:'rivalry'},
 {title:'Potentzien arteko harremanak',prompt:'Zein ondorio politiko lotzen dute apunteek lehia horrekin?',options:[
 ['tension','Potentzien arteko tentsio diplomatikoen areagotzea.'],
 ['local','Kolonietako mugen aldaketa bakarrik, metropolien arteko harremanik aldatu gabe.'],
 ['stable','Potentzien arteko harreman diplomatikoen egonkortzea.']],answer:'tension'},
 {title:'Bakearen haustura',prompt:'Zein lotura dago lehia kolonialaren eta Lehen Mundu Gerraren artean?',options:[
 ['only','Lehia koloniala nahikoa da gerra osoa azaltzeko.'],
 ['separate','Lehia koloniala eta gerra bi prozesu independente izan ziren.'],
 ['factor','Lehia koloniala eta tentsio diplomatikoak gerraren pizgarrietako bat izan ziren.']],answer:'factor'}
];
export const readyDiplomacy=s=>SCENES.every((q,i)=>q.options.some(o=>o[0]===s.diplomacy?.[i]));
export const exhibitComplete=s=>Array.isArray(s.passed)&&s.passed.length===3&&s.passed.every(Boolean);
export function verifyDiplomacy(s,preview=false){if((!preview&&(!s.passed[0]||!s.passed[1]))||!readyDiplomacy(s))return false;const ok=SCENES.every((q,i)=>s.diplomacy[i]===q.answer);if(ok)s.passed[2]=true;return ok}
export const DIPLOMACY_ART=Object.freeze(['kolonien-kontrola','potentzien-harremanak','bakearen-haustura'].map(name=>'./assets/m4-diplomazia/'+name+'.svg'));
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
export function renderDiplomacy(host,s,{redraw,focus}){
 if(!Array.isArray(s.diplomacy))s.diplomacy=[null,null,null];
 const active=Number.isInteger(s.exhibitScene)?s.exhibitScene:0,done=s.passed[2];
 host.classList.add('diplomacy-exhibit');host.append(el('h2','III. FASEA · Bakearen haustura'));
 host.append(el('p','Aztertu hiru eszenak. Sakatu bakoitza, hautatu apunteek babesten duten interpretazioa eta egiaztatu hiru loturak.','dip-instructions'));
 const gallery=el('div',null,'dip-gallery');
 SCENES.forEach((q,i)=>{const b=el('button',null,'dip-frame'+(active===i?' active':''));b.id='dip-scene-'+i;b.type='button';b.setAttribute('aria-pressed',String(active===i));const art=el('div',null,'dip-art');const image=el('img');image.src=DIPLOMACY_ART[i];image.width=720;image.height=320;image.alt='';image.draggable=false;art.append(image);b.append(art,el('span',(i+1)+'. '+q.title,'dip-label'),el('span',s.diplomacy[i]?(s.diplomacy[i]===q.answer?'✓ Zuzena':'✗ Okerra'):'Aztertu eszena','dip-inspect'));feedbackChoice(b,s.diplomacy[i]?s.diplomacy[i]===q.answer:null,{label:q.title});b.onclick=()=>{s.exhibitScene=i;redraw();focus(b.id)};gallery.append(b)});host.append(gallery);
 const panel=el('section',null,'dip-panel');panel.append(el('h3',SCENES[active].prompt));const options=el('div',null,'dip-options');
 SCENES[active].options.forEach(([id,label])=>{const b=el('button',label,'dip-option');b.id='dip-option-'+id;b.type='button';b.disabled=done;b.setAttribute('aria-pressed',String(s.diplomacy[active]===id));feedbackChoice(b,s.diplomacy[active]===id?id===SCENES[active].answer:null,{label,fill:true});b.onclick=()=>{if(done)return;s.diplomacy[active]=id;redraw();focus(b.id)};options.append(b)});panel.append(options);host.append(panel);
 host.append(el('p','Interpretazioak: '+s.diplomacy.filter(Boolean).length+' / 3 · Ilustrazio sinbolikoak, ez dokumentu historikoak.','dip-count'));
}
export function renderConclusion(host,complete=true){
 host.classList.add('exhibit-conclusion');host.append(el('h2','Amaiera · Mugen ebakuntza'));
 const grid=el('div',null,'dip-summary');
 for(const [title,copy] of [
 ['I · Mugen laborategia','Muga artifizialek komunitateen segregazioa edo batasun behartua eragin dezakete.'],
 ['II · Hausturaren aztarnak','Apunteetan Ruanda eta Liberia aipatzen dira; mugek gatazkak sor edo larriagotu ditzakete, baina ez dira azalpen bakarra.'],
 ['III · Bakearen haustura','Kolonien kontrolerako lehiak tentsio diplomatikoak areagotu zituen, Lehen Mundu Gerraren pizgarrietako bat.']]){
 const card=el('article',null,'dip-summary-card');card.append(el('h3',title),el('p',copy));grid.append(card)}
 host.append(grid);const finish=el('div',null,'dip-finish');finish.append(el('div',complete?'✓':'◇','medal'),el('h3',complete?'Ariketa gaindituta · 3 / 3':'Irakaslearen aurrebista · Laburpena'),el('p','Hausnarketa: nola eragin dezakete aurreko gizarte-egiturak kontuan hartu gabe ezarritako mugek komunitateen arteko harremanetan?'));host.append(finish);
}
