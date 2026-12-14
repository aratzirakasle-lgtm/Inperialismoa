import {labels} from './ww1-m2-teacher-board.mjs';
import {levels} from './ww1-m2-rubric.mjs';
const sealLabels={sealed:'Confirmado',awaiting:'6/6; sello pendiente',pending:'Sin confirmar',unknown:'Sin datos'};
const header=['Clase','Equipo','Ejercicio','Actividad','Estado','Fecha confirmación UTC','Envíos oficiales','Comprobaciones locales','Incorrectas','Incidencias técnicas','Valoración manual','Sello','Fecha sello UTC','Último registro UTC','Cobertura de consulta','Origen'];
// Every cell quoted; neutralize spreadsheet formula prefixes, including leading whitespace.
export function csvCell(value){
 let s=String(value??'');
 if(/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(s))s="'"+s;
 return '"'+s.replace(/"/g,'""')+'"';
}
export function exportWarM2Csv(model,assessments=new Map()){
 const complete=['progress','drafts','seals','formative'].every(k=>model.known[k]===true);
 const rows=model.rows.flatMap(t=>t.exercises.map(e=>[
 t.className,t.name,'2.'+e.n,e.name,labels[e.state],e.completed,e.attempts,e.checks,e.incorrect,e.technical,
 levels.find(l=>l.id===assessments.get(t.id)?.get(e.n))?.label||'Sin evidencia observada',
 sealLabels[t.sealState],t.seal,t.last,complete?'Completa':'Parcial; vacíos = desconocidos','DATOS FICTICIOS · PRUEBA'
 ]));
 return '\uFEFF'+[header,...rows].map(r=>r.map(csvCell).join(';')).join('\r\n')+'\r\n';
}
