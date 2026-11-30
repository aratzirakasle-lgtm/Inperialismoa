const rooms=['Berlín','Fachoda','Atlas','Enigma','Cine','Tribunal'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function classifyTeam(rows){
 const ordered=[...rows].sort((a,b)=>a.exercise-b.exercise),current=ordered.find(r=>!r.completed);
 if(!current)return {label:'Finalizado',tone:'done',rank:5,current:null};
 if(!current.eligible)return {label:'Pendiente de M2',tone:'neutral',rank:6,current};
 if(!current.class_open)return {label:'Clase cerrada',tone:'neutral',rank:6,current};
 if(current.minutes_since_activity==null)return {label:'Sin iniciar',tone:'neutral',rank:4,current};
 const age=Number(current.minutes_since_progress??0),idle=Number(current.minutes_since_activity),errors=Number(current.errors_since_progress||0);
 if(idle>=10)return {label:'Sin actividad registrada',tone:'neutral',rank:2,current};
 if(age>=10&&errors>=5)return {label:'Posible atasco',tone:'alert',rank:0,current};
 if(age>=5&&errors>=3)return {label:'Observar',tone:'watch',rank:1,current};
 return {label:'En curso',tone:'normal',rank:3,current};
}
export function renderMission3Observations(rows,{classId=null,error=false}={}){
 const heading='<h4>Seguimiento formativo · Intentos y posibles dificultades</h4>';
 if(error)return heading+'<p class="card-sub" role="status">Seguimiento no disponible; no se muestran estimaciones. Los sellos y la apertura siguen funcionando.</p>';
 const groups=new Map();
 for(const r of Array.isArray(rows)?rows:[]){if(classId&&String(r.class_id)!==String(classId))continue;if(!groups.has(r.team_id))groups.set(r.team_id,[]);groups.get(r.team_id).push(r);}
 const teams=[...groups.values()].filter(r=>r.length===6&&new Set(r.map(x=>Number(x.exercise))).size===6).map(r=>({rows:r,info:classifyTeam(r)})).sort((a,b)=>a.info.rank-b.info.rank||String(a.rows[0].team_name).localeCompare(String(b.rows[0].team_name)));
 const n=t=>teams.filter(x=>x.info.tone===t).length;
 const summary='<div class="m3-observation-summary"><span><strong>'+teams.length+'</strong> equipos</span><span><strong>'+n('alert')+'</strong> posible atasco</span><span><strong>'+n('watch')+'</strong> observar</span><span><strong>'+n('done')+'</strong> finalizados</span></div>';
 const table='<div class="table-scroll"><table class="m3-observation-table"><thead><tr><th>Equipo</th><th>Estado / sala actual</th>'+rooms.map(r=>'<th>'+r+'</th>').join('')+'</tr></thead><tbody>'+teams.map(({rows,info})=>{const first=rows[0],r=info.current;return '<tr><td><strong>'+esc(first.team_name)+'</strong><small>'+esc(first.class_name)+'</small></td><td><span class="m3-observation-status '+info.tone+'">'+info.label+'</span>'+(r&&r.eligible&&r.class_open?'<small>'+rooms[r.exercise-1]+(r.minutes_since_activity==null?' · sin actividad': ' · última actividad hace '+Number(r.minutes_since_activity)+' min')+'</small>':'')+'</td>'+[...rows].sort((a,b)=>a.exercise-b.exercise).map(x=>'<td><strong>'+(x.completed?'✓ ':'')+Number(x.checks+x.submissions)+'</strong><small>'+Number(x.check_errors+x.submission_errors)+' no superados</small><small>'+Number(x.checks)+' parc. / '+Number(x.submissions)+' fin.</small></td>').join('')+'</tr>';}).join('')+'</tbody></table></div>';
 return heading+summary+'<p class="card-sub">Actualización cada 15 s. Se cuentan comprobaciones procesadas desde la activación, no clics ni errores de red o conflictos. Una repetición evaluada puede contar otra vez. No hay penalización. Aviso amarillo: ≥3 errores y 5 min sin un nuevo paso confirmado; rojo: ≥5 y 10 min. Sin actividad no demuestra desconexión.</p>'+(teams.length?table:'<p class="empty">No hay equipos en la selección.</p>');
}
