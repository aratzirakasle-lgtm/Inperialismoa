/* Read-only atlas. Existing server records are the only source of timestamps. */
import {renderMuseumPassport,confirmedStamp,stampLabel} from './museum-passport.js?v=20261125-signatures29';
import {renderAtlasPhoto} from './atlas-photo.js?v=m3-museoa2';
export {activateAtlasPhoto} from './atlas-photo.js?v=m3-museoa2';
const titles=['Aurrekarriak eta oinarriak','Inperialismoaren faktoreak','Inperioen banaketa','Inperioen itzalak'];
const files=[['Potentzien galeriaren inbentarioa','Bi sistemen txostena','Inperialismoaren kontzeptu-fitxa','Inperioen espedienteak','Azken sintesiaren zigilua'],['Kausen kabinetea','Kapitalaren ibilbideak','Migrazioen liburua','Boterearen artxiboa','Esploratzaileen espedientea']];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
files.push(['Berlingo areto sekretua','Fachodako bidegurutzea','Inperioen atlas ezkutua','Lau inperioen enigma','Inperialismoa mugimenduan','Historiaren epaimahaia']);
files.push(['Boterearen makina','Inperioaren balantza','Itxuraren atzean','Mugen ebakuntza','Naturaren orbainak','Isilarazi gabeko ahotsak']);
const ids=[1,2,3,4,5],roomIds=[1,2,3,4,5,6],roman=['I','II','III','IV'];
export function completionRows(rows,team,allowed=ids){
 if(!Array.isArray(rows))return null;
 const confirmed=new Map();
 for(const row of rows){
  if(String(row.team_id)!==String(team)||!allowed.includes(Number(row.exercise)))continue;
  const n=Number(row.exercise),stamp=confirmedStamp(row.completed_at),old=confirmed.get(n);
  if(!confirmed.has(n)||stamp&&(!old||stamp<old))confirmed.set(n,stamp);
 }
 return confirmed;
}
export function expeditionSummary({team,m1=null,m2=null,m1Flags=null,m3=null,m4=null,missionDates=null,mission2Open=false,mission3Open=false,mission4Open=false}={}){
 const one=completionRows(m1,team),two=completionRows(m2,team),three=completionRows(m3,team,roomIds),four=completionRows(m4,team,roomIds);
 const dates=new Map((Array.isArray(missionDates)?missionDates:[]).map(r=>[Number(r.mission_id),confirmedStamp(r.completed_at)]));
 const own=Array.isArray(m1Flags)?m1Flags.find(r=>String(r.team_id)===String(team)):null;
 const done1=one?.has(5)||own?.mission_completed===true;
 const steps1=done1?ids:own?ids.filter(n=>own['exercise_'+n]===true||one?.has(n)):null;
 const steps2=two?[...two.keys()].sort((a,b)=>a-b):null;
 const done2=steps2?.length===5;
 const done3=three?.size===6&&!!dates.get(3);
 const done4=four?.size===6&&!!dates.get(4);
 const completedIds=[...(done1?[1]:[]),...(done2?[2]:[]),...(done3?[3]:[]),...(done4?[4]:[])];
 const completedAt={1:done1?dates.get(1)||one?.get(5)||null:null,2:done2?(dates.get(2)||([...two.values()].every(Boolean)?[...two.values()].sort().at(-1):null)):null};
 if(done3)completedAt[3]=dates.get(3);if(done4)completedAt[4]=dates.get(4);
 const known1=!!own||!!done1,known2=!!two;
 const next=known1&&!done1?1:done1&&known2&&!done2&&mission2Open?2:done1&&done2&&!done3&&mission3Open&&three?3:done3&&!done4&&mission4Open&&four?4:0;
 return {completedIds,completedAt,steps:[steps1,steps2,three?[...three.keys()].sort((a,b)=>a-b):null,four&&(mission4Open||four.size)?[...four.keys()].sort((a,b)=>a-b):null],known:[known1,known2,!!three&&Array.isArray(missionDates),!!four&&Array.isArray(missionDates)],next};
}
export async function readExpedition(client,team,{mission2Open=false,mission3Open=false,mission4Open=false}={}){
 const read=async f=>{try{const r=await f();return r.error?null:Array.isArray(r.data)?r.data:null}catch{return null}};
 const [m1,m2,m1Flags,m3,m4,missionDates]=await Promise.all([
  read(()=>client.from('mission1_exercise_completions').select('team_id,exercise,completed_at').eq('team_id',team)),
  read(()=>client.from('mission2_exercise_completions').select('team_id,exercise,completed_at').eq('team_id',team)),
  read(()=>client.rpc('mission1_class_progress_members',{})),
  read(()=>client.from('mission3_exercise_completions').select('team_id,exercise,completed_at').eq('team_id',team)),
  read(()=>client.from('mission4_exercise_completions').select('team_id,exercise,completed_at').eq('team_id',team)),
  read(()=>client.rpc('museum_own_mission_dates',{}))
 ]);
 return expeditionSummary({team,m1,m2,m1Flags,m3,m4,missionDates,mission2Open,mission3Open,mission4Open});
}
export function renderExpedition({teamName='Taldea',memberNames=[],summary=null,preview=false,demo=false,layout='classic'}={}){
 const s=summary||{completedIds:[],completedAt:{},steps:[null,null,null,null],known:[false,false,false,false],next:0};
 const partial=!s.known[0]||!s.known[1]||((s.next===3||!!s.steps[2]?.length)&&!s.known[2]),mc=s.completedIds.length,ec=s.steps.reduce((a,b)=>a+(b?.length||0),0),totalExercises=s.next===4||s.completedIds.includes(4)||!!s.steps[3]?.length?22:16;
 const count=n=>partial?'Gutxienez '+n:n;
 const compass='<svg class="atlas-compass" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#493921" stroke="#d9b66d" stroke-width="2"/><circle cx="50" cy="50" r="39" fill="#e4c48b" stroke="#98713c" stroke-width="2"/><path d="M50 14l7 29 29 7-29 7-7 29-7-29-29-7 29-7Z" fill="#76522d" stroke="#493921"/><path d="M50 18l-7 32h7Z" fill="#8c3829"/><circle cx="50" cy="50" r="4" fill="#c0a05c"/><text x="50" y="11" text-anchor="middle" font-size="8" fill="#f1d99d">N</text></svg>';
 const lock='<svg class="atlas-lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="4" y="9" width="16" height="13" rx="2" fill="currentColor"/><path d="M12 14v4" stroke="#302a20" stroke-width="2"/></svg>';
 const art=['atlas-mission-vivid-1.webp','atlas-mission-vivid-2.webp','atlas-mission-vivid-3.webp','atlas-mission-vivid-4.webp'];
 const missions=titles.map((title,i)=>{
  const n=i+1,done=s.completedIds.includes(n),steps=s.steps[i],active=s.next===n;
  const state=done?'OSATUTA':active?(steps?.length?'MARTXAN':'HASI'):n===4?'PRESTATZEN':!s.known[i]?'EGIAZTATU GABE':'BLOKEATUTA';
  const cls=done?'done':active?'active':n>=3||s.known[i]?'locked':'unknown';
  const stamp=done&&!preview&&!demo?stampLabel(s.completedAt[n]):null;
  return '<article class="atlas-mission is-'+cls+'"><header class="atlas-mission-name">'+n+'. MISIOA</header><div class="atlas-mission-art" aria-hidden="true"><img src="./assets/'+art[i]+'" alt="" loading="eager">'+(cls==='locked'?'<span class="atlas-lock-badge">'+lock+'</span>':done?'<span class="atlas-seal-check">✓</span>':'')+'</div><div class="atlas-mission-content"><h3>'+esc(title)+'</h3>'+
   '<div class="atlas-state">'+(done?'✓ ':active?'✧ ':'')+state+'</div>'+
   (n<=3||s.steps[3]||s.next===4?'<ol class="atlas-steps" aria-label="Ariketen aurrerapena">'+(n>=3?roomIds:ids).map(k=>'<li class="'+(steps?.includes(k)?'sealed':'')+'" title="'+esc(files[i][k-1])+'"><span aria-hidden="true">'+(steps?.includes(k)?'✓':steps?k:'?')+'</span><span class="atlas-sr">'+esc(files[i][k-1])+' · '+(steps?.includes(k)?'Zigilatua':steps?'Zain':'Egiaztatu gabe')+'</span></li>').join('')+'</ol><p>'+(steps?steps.length+' / '+(n>=3?6:5)+' ariketa':'Egiaztatu gabe')+'</p>':'<p>Aretoa prestatzen ari gara.</p>')+
   (stamp?'<time datetime="'+esc(stamp.iso)+'">'+esc(stamp.date)+' · '+esc(stamp.time)+' h</time>':'')+'</div></article>';
 }).join('');
 const archive=files.slice(0,totalExercises===22?4:3).map((list,i)=>'<section class="atlas-file"><h4>'+roman[i]+'. MISIOA</h4><ol>'+list.map((name,j)=>'<li class="'+(s.steps[i]?.includes(j+1)?'sealed':'')+'"><span>'+ (s.steps[i]?.includes(j+1)?'✓':s.steps[i]?'○':'?')+'</span>'+esc(name)+'</li>').join('')+'</ol></section>').join('');
 const next=s.next, pending=next?(next>=3?roomIds:ids).find(k=>!s.steps[next-1]?.includes(k))||1:0;
 const canContinue=[1,2,3,4].includes(next);
 if(layout==='photo'&&next!==3&&next!==4&&!s.completedIds.includes(3)&&!s.completedIds.includes(4)&&!s.steps[2]?.length&&!s.steps[3]?.length)return renderAtlasPhoto({teamName,memberNames,s,partial,mc,ec,preview,demo,archive,next,pending,canContinue,dateLabels:{1:stampLabel(s.completedAt[1]),2:stampLabel(s.completedAt[2])},titles,files,loading:!summary});
 const action=canContinue?'<button type="button" class="atlas-continue" data-atlas-continue="'+next+'" data-atlas-step="'+pending+'"><span aria-hidden="true">✥</span> '+(s.steps[next-1]?.length?'JARRAITU':'HASI')+' <span aria-hidden="true">›</span></button><p>'+next+'. MISIOA · '+pending+'. ARIKETA</p>':'<button type="button" class="atlas-continue atlas-return" data-atlas-close>← Museora itzuli</button><p>'+(partial?'AURRERAPENA EGIAZTATZEN':'HURRENGO ARETOA · PRESTATZEN')+'</p>';
 return '<div class="atlas-reference-shell"><section class="museum-expedition atlas-concept-one" lang="eu"><div class="atlas-brand">✦ &nbsp; Inperialismoa &nbsp; ✦</div><div class="atlas-display"><header class="atlas-header">'+compass+'<h2 id="modal-title">Ikertzailearen atlasa</h2></header>'+
 (preview||demo?'<p class="atlas-notice">AURREBISTA / SIMULAZIOA · Ez da ezer gordetzen.</p>':!summary?'<p role="status" class="atlas-notice">Aurrerapena kargatzen…</p>':partial?'<p role="status" class="atlas-notice">Datu batzuk egiaztatu gabe daude.</p>':'')+
 '<div class="atlas-desk"><div class="atlas-passport">'+renderMuseumPassport({teamName,memberNames,completedIds:s.completedIds,completedAt:s.completedAt,otherUnknown:partial,preview:preview||demo,variant:'atlas',nextMission:s.next})+'</div><div class="atlas-right"><div class="atlas-map-and-progress"><div class="atlas-map" aria-hidden="true"><img src="./assets/atlas-mapa-referencia-hd.webp" alt="" width="433" height="218"></div><section class="atlas-totals"><h3>ESPEDIZIOAREN<br>AURRERAPENA</h3><div class="atlas-progress-row"><div><span>⚑ &nbsp; Misio osatuta</span><strong>'+count(mc)+' / 4</strong></div><meter aria-label="Misio osatuak" min="0" max="4" value="'+mc+'"></meter><small>'+mc*25+' %</small></div><div class="atlas-progress-row"><div><span>▤ &nbsp; Ariketa osatuta</span><strong>'+count(ec)+' / '+totalExercises+'</strong></div><meter aria-label="Ariketa osatuak" min="0" max="'+totalExercises+'" value="'+ec+'"></meter><small>'+Math.round(ec/totalExercises*100)+' % · '+totalExercises+' prestatuta</small></div><p>Euskadiko tokiko ordua</p></section></div><h3 class="atlas-section-title">IKERKETAREN IBILBIDEA</h3><div class="atlas-missions">'+missions+'</div></div></div>'+
 '<div class="atlas-table"><div class="atlas-desk-objects" aria-hidden="true"><img src="./assets/atlas-brujula-foto-hd.webp" alt=""></div><details class="atlas-archive"><summary><span class="atlas-archive-flourish" aria-hidden="true">✦</span><strong>IKERKETA-ESPEDIENTEAK</strong><span>'+count(ec)+' zigilu · Ireki artxiboa →</span></summary><div>'+archive+'</div></details><footer class="atlas-actions">'+action+(canContinue?'<button type="button" class="atlas-back" data-atlas-close>← Museora itzuli</button>':'')+'</footer></div></div></section></div>';
}
