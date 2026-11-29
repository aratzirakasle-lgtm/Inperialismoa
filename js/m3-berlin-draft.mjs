// Stable answer fields for Berlin; navigation, drag selection, undo history and animations are local.
import {createAudit,SCOPES} from './m3-map-audit.mjs';
import {createCartoon,QUIZ,CARTOON_PAGES,CLUES} from './m3-cartoon.mjs';
const clauses=['date','agents','goal','wrongDate','wrongScope','wrongGoal'];
const chains=[['expansion','end','religion'],['tension','peace','independence'],['berlin','fashoda','war']];
const unique=(x,allowed)=>Array.isArray(x)?[...new Set(x.filter(v=>allowed.includes(v)))]:[];
const choice=(x,allowed,fallback='')=>allowed.includes(x)?x:fallback;
export function berlinDraft(data){
 const d={act_clauses:[...data.act].sort(),act_checked:!!data.actChecked,map_scope:data.audit.scope,map_legend:[...data.audit.legend],map_checked:!!data.audit.checked,quiz_checked:!!data.cartoon.quizChecked,cartoon_checked:!!data.cartoon.checked};
 data.chain.forEach((value,n)=>{if(value)d['chain_'+n]=value;});
 data.audit.directions.forEach((value,n)=>{d['arrow_'+n]=!!value;});
 for(const q of QUIZ)if(data.cartoon.quizAnswers[q.id])d['quiz_'+q.id]=data.cartoon.quizAnswers[q.id];
 for(const p of CARTOON_PAGES)for(const slot of p.slots)if(data.cartoon.answers[slot])d['cartoon_'+slot]=data.cartoon.answers[slot];
 return d;
}
export function restoreBerlinDraft(data,d={}){
 data.act=new Set(unique(d.act_clauses,clauses).slice(0,3));data.actChecked=d.act_checked===true;
 data.chain=chains.map((options,n)=>choice(d['chain_'+n],options));
 const a=createAudit();
 a.scope=choice(d.map_scope,SCOPES,a.scope);
 a.directions=a.directions.map((v,n)=>typeof d['arrow_'+n]==='boolean'?d['arrow_'+n]:v);
 if(Array.isArray(d.map_legend)&&d.map_legend.length===2&&unique(d.map_legend,['authority','control']).length===2)a.legend=[...d.map_legend];
 a.checked=d.map_checked===true;data.audit=a;
 const old=data.cartoon,c=createCartoon();
 c.seen=new Set([...old?.seen||[]].filter(x=>CLUES.some(k=>k.id===x)));c.active=old?.active??null;c.quizActive=old?.quizActive??null;
 for(const q of QUIZ){const v=choice(d['quiz_'+q.id],q.options.map(x=>x[0]));if(v)c.quizAnswers[q.id]=v;}
 for(const p of CARTOON_PAGES)for(const slot of p.slots){const v=choice(d['cartoon_'+slot],p.cards);if(v)c.answers[slot]=v;}
 c.quizChecked=d.quiz_checked===true;c.checked=d.cartoon_checked===true;data.cartoon=c;
 return data;
}
