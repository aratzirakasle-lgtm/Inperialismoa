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
export function verifyDiplomacy(s){if(!s.passed[0]||!s.passed[1]||!readyDiplomacy(s))return false;const ok=SCENES.every((q,i)=>s.diplomacy[i]===q.answer);if(ok)s.passed[2]=true;return ok}
const illustrations=[
 '<svg viewBox="0 0 360 160" aria-hidden="true"><rect width="360" height="160" fill="#b9a17c"/><path d="M0 25H360M0 65H360M0 105H360M0 145H360M45 0V160M115 0V160M185 0V160M255 0V160M325 0V160" stroke="#7b6546" opacity=".23"/><path d="M142 19L199 16 226 39 252 47 240 65 215 79 208 102 192 137 174 148 157 128 156 99 135 86 119 58 128 35Z" fill="#e1c79b" stroke="#6b4c32" stroke-width="2"/><path d="M130 36L191 42 204 17M191 42L185 90 215 79M185 90L156 99M185 90L192 137M130 67L191 42" stroke="#a26749" stroke-width="2" fill="none" stroke-dasharray="5 3"/><g stroke="#743e2b" stroke-width="5" fill="#743e2b"><path d="M25 42L128 58"/><path d="M116 47L136 60 113 68Z"/><path d="M337 33L232 59"/><path d="M246 46L224 61 250 66Z"/><path d="M297 144L214 104"/><path d="M228 101L207 100 219 119Z"/></g><circle cx="45" cy="122" r="22" fill="none" stroke="#715338" stroke-width="2"/><path d="M45 97V147M20 122H70M45 105L50 122 45 140 40 122Z" fill="#715338"/></svg>',
 '<svg viewBox="0 0 360 160" aria-hidden="true"><rect width="360" height="160" fill="#998065"/><path d="M22 15H338V112H22Z" fill="#d2bd97" stroke="#59402b" stroke-width="4"/><path d="M178 16V90M65 16V90M295 16V90" stroke="#8c7352" stroke-width="3"/><ellipse cx="180" cy="126" rx="146" ry="31" fill="#593b29" stroke="#35271f" stroke-width="3"/><g fill="#382c25"><circle cx="74" cy="55" r="17"/><path d="M38 116Q39 76 74 75Q105 76 113 116Z"/><circle cx="286" cy="55" r="17"/><path d="M248 116Q250 76 286 75Q321 78 328 116Z"/><circle cx="176" cy="48" r="15"/><path d="M146 99Q147 68 176 68Q205 68 207 99Z"/></g><path d="M91 85L145 103M268 85L216 103" stroke="#b48e66" stroke-width="10" stroke-linecap="round"/><path d="M143 106L169 98 180 104 157 115Z M184 107L216 98 230 112 199 119Z" fill="#ebd5ac"/><path d="M171 19L180 33 189 18" fill="none" stroke="#9c4937" stroke-width="3"/></svg>',
 '<svg viewBox="0 0 360 160" aria-hidden="true"><rect width="360" height="160" fill="#b59b81"/><path d="M0 100Q55 74 104 95T207 88T360 91V160H0Z" fill="#86705b"/><path d="M0 129L76 112 132 126 197 112 272 126 360 112V160H0Z" fill="#564639"/><g fill="#49382b"><path d="M35 116V72L57 62 80 74V116H68V94H53V116Z"/><path d="M103 115V51H118L128 39 139 51H149V115H135V83H119V115Z"/><path d="M233 117V70L255 58 285 77V117H269V93H252V117Z"/><path d="M306 121V84L331 77 346 85V121Z"/></g><path d="M154 139Q187 97 215 69" stroke="#d7bb8b" stroke-width="4" fill="none"/><g fill="#d7bb8b"><path d="M184 111Q158 91 166 75Q185 82 184 111"/><path d="M194 99Q221 91 230 77Q214 72 194 99"/><path d="M205 86Q188 68 198 52Q215 63 205 86"/></g><path d="M188 110L201 97" stroke="#a14c37" stroke-width="5"/></svg>'
];
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
export function renderDiplomacy(host,s,{redraw,focus}){
 if(!Array.isArray(s.diplomacy))s.diplomacy=[null,null,null];
 const active=Number.isInteger(s.exhibitScene)?s.exhibitScene:0,done=s.passed[2];
 host.classList.add('diplomacy-exhibit');host.append(el('h2','III. FASEA · Bakearen haustura'));
 host.append(el('p','Aztertu hiru eszenak. Sakatu bakoitza, hautatu apunteek babesten duten interpretazioa eta egiaztatu hiru loturak.','dip-instructions'));
 const gallery=el('div',null,'dip-gallery');
 SCENES.forEach((q,i)=>{const b=el('button',null,'dip-frame'+(active===i?' active':''));b.id='dip-scene-'+i;b.type='button';b.setAttribute('aria-pressed',String(active===i));const art=el('div',null,'dip-art');art.innerHTML=illustrations[i];b.append(art,el('span',(i+1)+'. '+q.title,'dip-label'),el('span',s.diplomacy[i]?'✓ Hautatuta':'Aztertu eszena','dip-inspect'));b.onclick=()=>{s.exhibitScene=i;redraw();focus(b.id)};gallery.append(b)});host.append(gallery);
 const panel=el('section',null,'dip-panel');panel.append(el('h3',SCENES[active].prompt));const options=el('div',null,'dip-options');
 SCENES[active].options.forEach(([id,label])=>{const b=el('button',label,'dip-option');b.id='dip-option-'+id;b.type='button';b.disabled=done;b.setAttribute('aria-pressed',String(s.diplomacy[active]===id));b.onclick=()=>{if(done)return;s.diplomacy[active]=id;redraw();focus(b.id)};options.append(b)});panel.append(options);host.append(panel);
 host.append(el('p','Interpretazioak: '+s.diplomacy.filter(Boolean).length+' / 3 · Ilustrazio sinbolikoak, ez dokumentu historikoak.','dip-count'));
}
export function renderConclusion(host){
 host.classList.add('exhibit-conclusion');host.append(el('h2','Amaiera · Mugen ebakuntza'));
 const grid=el('div',null,'dip-summary');
 for(const [title,copy] of [
 ['I · Mugen laborategia','Muga artifizialek komunitateen segregazioa edo batasun behartua eragin dezakete.'],
 ['II · Hausturaren aztarnak','Apunteetan Ruanda eta Liberia aipatzen dira; mugek gatazkak sor edo larriagotu ditzakete, baina ez dira azalpen bakarra.'],
 ['III · Bakearen haustura','Kolonien kontrolerako lehiak tentsio diplomatikoak areagotu zituen, Lehen Mundu Gerraren pizgarrietako bat.']]){
 const card=el('article',null,'dip-summary-card');card.append(el('h3',title),el('p',copy));grid.append(card)}
 host.append(grid);const finish=el('div',null,'dip-finish');finish.append(el('div','✓','medal'),el('h3','Ariketa gaindituta · 3 / 3'),el('p','Hausnarketa: nola eragin dezakete aurreko gizarte-egiturak kontuan hartu gabe ezarritako mugek komunitateen arteko harremanetan?'));host.append(finish);
}
