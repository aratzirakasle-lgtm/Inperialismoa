import {buildWarM2TeacherModel,renderWarM2Board} from './ww1-m2-teacher-board.mjs';
import {sample} from './ww1-m2-teacher-fixture.mjs';
const root=document.querySelector('#ww1-board'),filter=document.querySelector('#fixture-class'),scenario=document.querySelector('#fixture-scenario'),status=document.querySelector('#fixture-status');
let selectedId='';
for(const c of sample.classes){const o=document.createElement('option');o.value=c.id;o.textContent=c.name;filter.append(o)}
function show(){
 const partial=scenario.value==='partial';
 const data=partial?{...sample,progress:[],drafts:sample.drafts,seals:[],observations:[],known:{progress:false,drafts:true,seals:false,formative:false}}:sample;
 const model=buildWarM2TeacherModel({...data,classId:filter.value});
 if(!model.rows.some(r=>r.id===selectedId))selectedId=model.rows[0]?.id||'';
 root.innerHTML=renderWarM2Board(model,{selectedId});
 status.textContent=model.summary.teams+' equipos ficticios · '+(partial?'consulta parcial simulada':'consulta completa simulada');
}
filter.addEventListener('change',()=>{selectedId='';show()});
scenario.addEventListener('change',show);
root.addEventListener('click',e=>{const b=e.target.closest('button[data-team]');if(!b)return;selectedId=b.dataset.team;show();[...root.querySelectorAll('button[data-team]')].find(x=>x.dataset.team===selectedId)?.focus({preventScroll:true})});
document.querySelector('#fixture-refresh').addEventListener('click',show);
show();
