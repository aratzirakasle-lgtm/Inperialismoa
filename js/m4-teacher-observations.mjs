import {formatElapsed} from './m3-teacher-observations.mjs?v=phase7-3';
const rooms=['Boterearen makina','Inperioaren balantza','Itxuraren atzean','Mugen ebakuntza','Naturaren orbainak','Isilarazi gabeko ahotsak'];
const phases=[
 ['Configurar','Corregir','Transformar'],
 ['Recursos','Balanza','Afirmaciones y pruebas'],
 ['Localizar pistas','Relacionar','Interpretar'],
 ['Mapas','Cadena causal','Escenas políticas'],
 ['Bosque','Río','Bisonte','Reto final'],
 ['Boxers','Little Big Horn','Mural']
];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const count=v=>Math.max(0,Number(v)||0);
export function classifyMission4Team(rows){
 const current=[...rows].sort((a,b)=>a.exercise-b.exercise).find(r=>!r.completed);
 if(!current)return {label:'Finalizado',tone:'done',rank:5,current:null};
 if(!current.eligible)return {label:'Pendiente de M3',tone:'neutral',rank:6,current};
 if(!current.class_open)return {label:'Clase cerrada',tone:'neutral',rank:6,current};
 if(current.minutes_since_activity==null)return {label:'Sin iniciar',tone:'neutral',rank:4,current};
 const age=count(current.minutes_since_progress),idle=count(current.minutes_since_activity),errors=count(current.errors_since_progress);
 if(idle>=10)return {label:'Sin actividad registrada',tone:'neutral',rank:2,current};
 if(age>=10&&(errors>=5||age>=15))return {label:'Posible atasco',tone:'alert',rank:0,current};
 if(age>=5&&(errors>=3||age>=8))return {label:'Observar',tone:'watch',rank:1,current};
 return {label:'En curso',tone:'normal',rank:3,current};
}
function timer(row,running=false,anchor=Date.now()){
 if(row?.elapsed_seconds==null)return '—';
 const sec=count(row.elapsed_seconds);
 return '<span class="m3-elapsed"'+(running?' data-m3-timer="'+Math.floor(sec)+'" data-m3-anchor="'+Math.floor(anchor)+'"':'')+'>'+formatElapsed(sec)+'</span>';
}
export function renderMission4Observations(rows,{classId=null,error=false,anchor=Date.now()}={}){
 if(error)return '<p class="card-sub" role="status">Seguimiento no disponible. No se muestran estimaciones; los sellos y la apertura siguen funcionando.</p>';
 const groups=new Map();
 for(const r of Array.isArray(rows)?rows:[]){if(classId&&String(r.class_id)!==String(classId))continue;if(!groups.has(r.team_id))groups.set(r.team_id,[]);groups.get(r.team_id).push(r)}
 const teams=[...groups.values()].filter(r=>r.length===6&&new Set(r.map(x=>Number(x.exercise))).size===6).map(rows=>({rows,info:classifyMission4Team(rows)})).sort((a,b)=>a.info.rank-b.info.rank||String(a.rows[0].team_name).localeCompare(String(b.rows[0].team_name)));
 const n=t=>teams.filter(x=>x.info.tone===t).length;
 const summary='<div class="m3-observation-summary"><span><strong>'+teams.length+'</strong> equipos</span><span><strong>'+n('alert')+'</strong> posible atasco</span><span><strong>'+n('watch')+'</strong> observar</span><span><strong>'+n('done')+'</strong> finalizados</span></div>';
 const table='<div class="table-scroll"><table class="m3-observation-table"><thead><tr><th>Equipo</th><th>Estado / ejercicio y fase</th><th>Tiempo en ejercicio</th>'+rooms.map((r,i)=>'<th title="'+esc(r)+'">'+(i+1)+'. '+esc(r)+'</th>').join('')+'</tr></thead><tbody>'+teams.map(({rows,info})=>{
 const first=rows[0],r=info.current,phase=r?phases[r.exercise-1]?.[r.phase-1]:null;
 return '<tr><td><strong>'+esc(first.team_name)+'</strong><small>'+esc(first.class_name)+'</small></td><td><span class="m3-observation-status '+info.tone+'">'+info.label+'</span>'+(r&&r.eligible&&r.class_open?'<small>'+esc(rooms[r.exercise-1])+(phase?' · '+esc(phase):'')+'</small><small>'+(r.minutes_since_activity==null?'Sin actividad':'Última actividad hace '+count(r.minutes_since_activity)+' min')+'</small>':'')+'</td><td>'+timer(r,!!(r?.eligible&&r?.class_open),anchor)+'</td>'+[...rows].sort((a,b)=>a.exercise-b.exercise).map(x=>'<td><strong>'+(x.completed?'✓ ':'')+(count(x.checks)+count(x.submissions))+'</strong><small>'+(count(x.check_errors)+count(x.submission_errors))+' no superados</small><small>'+count(x.checks)+' parc. / '+count(x.submissions)+' fin.</small>'+(x.completed?'<small>Tiempo: '+timer(x)+'</small>':'')+'</td>').join('')+'</tr>';
 }).join('')+'</tbody></table></div>';
 return summary+(teams.length?table:'<p class="empty">No hay equipos en la selección.</p>')+'<p class="card-sub m3-observation-explainer">Actualización cada 15 s. Amarillo: 3 comprobaciones fallidas y 5 min sin avanzar, o 8 min sin avance. Rojo: 5 fallos y 10 min, o 15 min sin avance con actividad reciente. Sin actividad durante 10 min se muestra por separado. Se cuentan comprobaciones parciales registradas y finales del servidor, no cada clic; no hay penalización. Los tiempos se cuentan desde la primera apertura registrada, incluidas las pausas, y se fijan al sellar. La fase corresponde al último borrador guardado (en Naturaren orbainak, la siguiente estación pendiente). Las alertas son orientativas, no diagnósticos.</p>';
}
