import {buildWarM2TeacherModel,renderWarM2Board} from './ww1-m2-teacher-board.mjs';
import {renderRubric,setRubricLevel} from './ww1-m2-rubric.mjs';
import {exportWarM2Csv} from './ww1-m2-teacher-export.mjs';
import {sample} from './ww1-m2-teacher-fixture.mjs';
const root=document.querySelector('#ww1-board'),filter=document.querySelector('#fixture-class'),scenario=document.querySelector('#fixture-scenario'),status=document.querySelector('#fixture-status');
let selectedId='',visibleIds=[];
const assessments=new Map(),release=new Map(sample.classes.map(c=>[c.id,false]));
let currentModel=null;
const toggle=document.querySelector('#fixture-toggle'),releaseStatus=document.querySelector('#fixture-release');
for(const c of sample.classes){const o=document.createElement('option');o.value=c.id;o.textContent=c.name;filter.append(o)}
function show(){
 const partial=scenario.value==='partial';
 const data=partial?{...sample,progress:[],drafts:sample.drafts,seals:[],observations:[],known:{progress:false,drafts:true,seals:false,formative:false}}:sample;
 const model=buildWarM2TeacherModel({...data,classId:filter.value});
 if(!model.rows.some(r=>r.id===selectedId))selectedId=model.rows[0]?.id||'';
 visibleIds=model.rows.map(r=>r.id);
 currentModel=model;
 const chosen=sample.classes.find(c=>c.id===filter.value);
 toggle.disabled=!chosen||partial;
 toggle.textContent=chosen&&release.get(chosen.id)?'Cerrar misión (simulación)':'Abrir misión (simulación)';
 releaseStatus.textContent=partial?'Consulta incompleta: control de apertura deshabilitado.':chosen?chosen.name+' · '+(release.get(chosen.id)?'Abierta':'Cerrada'):'Selecciona una sola clase ficticia para cambiar su estado.';
 root.innerHTML=renderWarM2Board(model,{selectedId})+renderRubric(model.rows.find(r=>r.id===selectedId),assessments);
 status.textContent=model.summary.teams+' equipos ficticios · '+(partial?'consulta parcial simulada':'consulta completa simulada');
}
filter.addEventListener('change',()=>{selectedId='';show()});
scenario.addEventListener('change',show);
root.addEventListener('click',e=>{const b=e.target.closest('button[data-team]');if(!b)return;selectedId=b.dataset.team;show();[...root.querySelectorAll('button[data-team]')].find(x=>x.dataset.team===selectedId)?.focus({preventScroll:true})});
root.addEventListener('change',e=>{
 const select=e.target.closest('select[data-rubric-exercise]');if(!select)return;
 const exercise=Number(select.dataset.rubricExercise);
 if(!setRubricLevel(assessments,selectedId,exercise,select.value,visibleIds))return;
 const label=select.options[select.selectedIndex].textContent;
 select.closest('details').querySelector('summary span').textContent='· '+label;
});
root.addEventListener('click',e=>{if(e.target.id!=='rubric-reset'||!visibleIds.includes(selectedId))return;assessments.delete(selectedId);show();root.querySelector('#rubric-reset')?.focus()});
toggle.addEventListener('click',()=>{if(toggle.disabled||!release.has(filter.value))return;release.set(filter.value,!release.get(filter.value));show();toggle.focus()});
document.querySelector('#fixture-export').addEventListener('click',()=>{
 if(!currentModel)return;
 const blob=new Blob([exportWarM2Csv(currentModel,assessments)],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='ww1-m2-resultados-FICTICIOS.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
document.querySelector('#fixture-refresh').addEventListener('click',show);
show();
