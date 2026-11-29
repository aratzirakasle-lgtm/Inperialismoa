// Synthetic grading fixture. Its choices intentionally differ from the academic key.
import * as C from '../js/m3-cartoon.mjs';
import * as A from '../js/m3-map-audit.mjs';
export const QUIZ=C.QUIZ.map(q=>({...q,expected:{politician:'napoleon',beneficiaries:'germanyportugal',continent:'america'}[q.id]}));
export const SLOTS=C.SLOTS.map(s=>({...s,expected:{who:'local',action:'critique',message:'division',evidence:'literal',meaning:'limits',boundary:'symbol'}[s.id]}));
export const quizScore=s=>QUIZ.filter(q=>s.quizAnswers[q.id]===q.expected).length;
export const quizVerdict=s=>Object.fromEntries(QUIZ.map(q=>[q.id,s.quizAnswers[q.id]===q.expected]));
export const cartoonScore=s=>SLOTS.filter(q=>s.answers[q.id]===q.expected).length;
export const auditScore=s=>({scope:Number(s.scope==='all'),arrows:s.directions.filter(Boolean).length,legend:Number(s.legend[0]==='control'&&s.legend[1]==='authority')});
export const sealQuiz=s=>C.sealQuiz(s,quizVerdict(s));
export const sealCartoon=s=>C.sealCartoon(s,cartoonScore(s));
export const sealAudit=s=>A.seal(s,auditScore(s));
export const acts=['date','wrongDate','wrongGoal'],chain=['expansion','peace','fashoda'];
export function fakeBerlin(stage,d){
 if(stage==='act'){const clauses=(d.act_clauses||[]).filter(v=>acts.includes(v)).length,n=chain.filter((v,i)=>v===d['chain_'+i]).length;return {approved:clauses===3&&n===3,clauses,chain:n};}
 if(stage==='map'){const score=auditScore({scope:d.map_scope,directions:Array.from({length:4},(_,i)=>d['arrow_'+i]),legend:d.map_legend});return {approved:score.scope+score.arrows+score.legend===6,score};}
 if(stage==='quiz'){const quiz=quizVerdict({quizAnswers:Object.fromEntries(QUIZ.map(q=>[q.id,d['quiz_'+q.id]]))});return {approved:Object.values(quiz).every(Boolean),quiz};}
 const count=cartoonScore({answers:Object.fromEntries(SLOTS.map(s=>[s.id,d['cartoon_'+s.id]]))});return {approved:count===6,count};
}
