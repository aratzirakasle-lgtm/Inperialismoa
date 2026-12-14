// Pure teacher-view model; no client, database, browser storage or answer keys.
import {phaseNames} from './ww1-m2-formative.mjs';
import {chapters} from './ww1-m2-pages.mjs';
export const exerciseNames=Object.freeze(['Fronterako bidean','Bi fronte, gerra bakarra',...chapters.map(c=>c[0])]);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stamp=v=>typeof v==='string'&&v&&Number.isFinite(Date.parse(v))?v:null;
const date=v=>stamp(v)?new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(v)):'—';
const latest=values=>values.filter(stamp).sort((a,b)=>Date.parse(b)-Date.parse(a))[0]||null;
const count=v=>Number.isSafeInteger(v)&&v>=0?v:null;
export const labels={done:'Superado oficialmente',active:'Actividad registrada; no superado',pending:'Sin actividad registrada',unknown:'Sin datos confirmados'};
const symbols={done:'✓',active:'◐',pending:'○',unknown:'?'};
// Explicit completeness flags are supplied only by the data adapter. Missing rows
// from an unavailable query never mean zero. Section 3 drafts do not identify
// exercise 3, 4, 5 or 6: never distribute a single notebook timestamp among them.
export function buildWarM2TeacherModel({teams=[],classes=[],progress=[],drafts=[],seals=[],observations=[],known={},classId='',lastSync=null}={}){
 const allowedClasses=new Set(classes.map(c=>c.id));
 const visible=teams.filter(t=>allowedClasses.has(t.class_id)&&(!classId||t.class_id===classId));
 const rows=visible.map(t=>{
   const grades=progress.filter(r=>r.team_id===t.id&&Number.isInteger(r.exercise)&&r.exercise>=1&&r.exercise<=6);
   const ds=drafts.filter(r=>r.team_id===t.id&&[1,2,3].includes(r.section)&&stamp(r.updated_at));
   const sealRows=seals.filter(r=>r.team_id===t.id&&r.mission_id===2);
   const seal=latest(sealRows.map(r=>r.completed_at));
   const exercises=exerciseNames.map((name,i)=>{
     const n=i+1,r=grades.find(g=>g.exercise===n),completed=stamp(r?.completed_at),attempts=known.progress===true?(r?count(r.attempt_count):0):null;
     const observed=observations.filter(o=>o.team_id===t.id&&o.exercise===n);
     const activity=latest([r?.last_attempt_at,completed,...ds.filter(d=>n<=2&&d.section===n).map(d=>d.updated_at),...observed.filter(o=>Number.isInteger(o.phase)&&o.phase>=1&&o.phase<=phaseNames[i].length&&count(o.checks)>0).map(o=>o.last_received)]);
     const state=completed?'done':known.progress!==true?'unknown':activity?'active':known.drafts!==true?'unknown':'pending';
     const phases=phaseNames[i].map((label,j)=>{const o=observed.find(o=>o.phase===j+1);
       const checks=o?count(o.checks):known.formative===true?0:null;
       const incorrect=o?count(o.incorrect):known.formative===true?0:null;
       const valid=checks!==null&&incorrect!==null&&incorrect<=checks;
       return {label,checks:valid?checks:null,incorrect:valid?incorrect:null};
     });
     const total=key=>known.formative===true&&phases.every(p=>p[key]!==null)?phases.reduce((a,p)=>a+p[key],0):null;
     const tech=observed.find(o=>o.phase===0);
     return {n,name,state,attempts,activity,completed,phases,checks:total('checks'),incorrect:total('incorrect'),technical:known.formative===true?(tech?count(tech.technical):0):null};
   });
   const done=exercises.filter(e=>e.state==='done').length;
   const prefix=exercises.findIndex(e=>e.state!=='done');
   const notebookActivity=latest(ds.filter(d=>d.section===3).map(d=>d.updated_at));
   const last=latest([...exercises.map(e=>e.activity),notebookActivity,seal]);
   const inconsistent=exercises.some((e,i)=>e.state==='done'&&exercises.slice(0,i).some(b=>b.state!=='done'))&&known.progress===true;
   const sealState=seal?'sealed':known.seals!==true?'unknown':done===6?'awaiting':'pending';
   return {id:t.id,name:t.name,classId:t.class_id,className:classes.find(c=>c.id===t.class_id)?.name||'',members:Array.isArray(t.members)?t.members:[],exercises,done,next:known.progress===true&&!inconsistent&&!seal&&prefix!==-1?exercises[prefix].name:null,notebookActivity,last,seal,sealState,inconsistent,officialSubmissions:known.progress===true&&exercises.every(e=>e.attempts!==null)?exercises.reduce((a,e)=>a+e.attempts,0):null};
 });
 return {rows,classes,known,lastSync:stamp(lastSync),summary:{teams:rows.length,completed:rows.reduce((a,r)=>a+r.done,0),total:6*rows.length,sealed:rows.filter(r=>r.seal).length,active:rows.filter(r=>r.last).length}};
}
const sealLabel={sealed:'Sello confirmado',awaiting:'6/6 · Sello pendiente',pending:'Sin sello confirmado',unknown:'Sello sin datos'};
const number=v=>v===null?'—':String(v);
const formativeDetail=e=>'<small>Comprobaciones locales registradas: '+number(e.checks)+' · Incorrectas: '+number(e.incorrect)+' · Incidencias de envío: '+number(e.technical)+'</small><ul class="ww1-formative-phases">'+e.phases.map(p=>'<li>'+esc(p.label)+': '+number(p.incorrect)+' incorrectas / '+number(p.checks)+' comprobaciones</li>').join('')+'</ul>';
const mark=e=>'<span class="teacher-live-mark is-'+({done:'done',active:'draft',pending:'pending',unknown:'unknown'}[e.state])+'" role="img" aria-label="'+esc('2.'+e.n+' · '+e.name+' · '+labels[e.state])+'" title="'+esc(e.name+' · '+labels[e.state])+'">'+symbols[e.state]+'</span>';
export function renderWarM2Board(model,{selectedId=''}={}){
 const {rows,summary:s,known}=model;
 const selected=rows.find(r=>r.id===selectedId)||rows[0];
 const partial=Object.keys({progress:1,drafts:1,seals:1}).some(k=>known[k]!==true);
 const table='<div class="table-scroll" tabindex="0" role="region" aria-label="Seguimiento por equipo"><table class="teacher-live-grid"><caption>Progreso confirmado de los seis ejercicios</caption><thead><tr><th scope="col">Equipo</th>'+exerciseNames.map((n,i)=>'<th scope="col" title="'+esc(n)+'" aria-label="'+esc('2.'+(i+1)+' · '+n)+'">2.'+(i+1)+'</th>').join('')+'<th scope="col">Sello</th><th scope="col">Envíos oficiales</th><th scope="col">Último registro</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row"><button type="button" class="btn outline ww1-team-select" data-team="'+esc(r.id)+'" aria-pressed="'+(selected?.id===r.id)+'">'+esc(r.name)+'</button><span class="teacher-live-members">'+esc(r.className)+'</span></th>'+r.exercises.map(e=>'<td>'+mark(e)+'</td>').join('')+'<td>'+esc(sealLabel[r.sealState])+(r.seal?'<small>'+esc(date(r.seal))+'</small>':'')+'</td><td>'+number(r.officialSubmissions)+'</td><td>'+esc(date(r.last))+'</td></tr>').join('')+'</tbody></table></div>';
 const detail=selected?'<section class="ww1-teacher-detail" aria-labelledby="team-detail-title"><h3 id="team-detail-title" tabindex="-1">'+esc(selected.name)+' · Detalle</h3><p>'+esc(selected.className)+' · '+esc(selected.members.join(', '))+'</p><p><strong>'+selected.done+'/6</strong> superados · '+esc(sealLabel[selected.sealState])+(selected.next?' · Siguiente ejercicio sin confirmar: '+esc(selected.next):'')+'</p>'+(selected.inconsistent?'<p class="notice amber">Registros no consecutivos. Revisar la integridad del progreso antes de interpretarlo.</p>':'')+(selected.seal&&selected.done!==6?'<p class="notice amber">Sello registrado sin seis confirmaciones disponibles. No se inventan ejercicios superados.</p>':'')+'<ol class="ww1-teacher-exercises">'+selected.exercises.map(e=>'<li>'+mark(e)+'<div><strong>2.'+e.n+' · '+esc(e.name)+'</strong><small>'+esc(labels[e.state])+' · Envíos oficiales: '+number(e.attempts)+(e.completed?' · Fecha: '+esc(date(e.completed)):'')+'</small>'+formativeDetail(e)+'</div></li>').join('')+'</ol><p>Última escritura del cuaderno (2.3–2.6): '+esc(date(selected.notebookActivity))+'. No identifica por sí sola el ejercicio actual.</p></section>':'<p>No hay equipos en esta selección.</p>';
 return '<div class="teacher-live-stats"><span>Equipos: '+s.teams+'</span><span>Ejercicios confirmados: '+s.completed+'/'+s.total+'</span><span>Sellos registrados: '+s.sealed+'/'+s.teams+'</span><span>Equipos con registros: '+s.active+'</span></div>'+(partial?'<p class="notice amber" role="status">Consulta parcial o no disponible. Los datos desconocidos se muestran con ? o —; los totales son confirmaciones disponibles, no estimaciones.</p>':'')+ (known.formative!==true?'<p class="notice amber" role="status">Registro formativo sin datos completos; los totales desconocidos se muestran con —.</p>':'')+table+'<p class="teacher-live-note">✓ Superado oficialmente · ◐ Actividad registrada sin superación · ○ Sin actividad registrada · ? Sin datos confirmados.</p>'+detail+'<p class="teacher-live-note">Las comprobaciones locales son señales declaradas por el cliente, no calificaciones ni registros exhaustivos. Las incidencias de envío no son errores pedagógicos. Los envíos oficiales no incluyen todas las comprobaciones locales. Las fechas son registros guardados, no presencia en línea, tiempo de trabajo ni contribución individual. Última consulta: '+esc(date(model.lastSync))+'</p>';
}
