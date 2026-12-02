import {readyDiplomacy,verifyDiplomacy,exhibitComplete} from './m4-bakearen-haustura.mjs';

export const GROUPS=['A','B','C'];
export const VILLAGES={A:[[112,67],[212,66],[187,105]],B:[[65,160],[110,200],[143,226]],C:[[233,163],[272,205],[305,223]]};
export const MAPS=['a','b'];
export const MARKS=['split','join','same'];
export function region(map,point){return map==='a'?(point[0]<180?0:1):map==='b'?(point[1]<137?0:1):null}
export function expected(map,group){
 if(!MAPS.includes(map)||!GROUPS.includes(group))return [];
 const zones=new Set(VILLAGES[group].map(p=>region(map,p)));
 const split=zones.size>1;
 const join=GROUPS.some(g=>g!==group&&VILLAGES[g].some(p=>zones.has(region(map,p))));
 return split||join?[...(split?['split']:[]),...(join?['join']:[])]:['same'];
}
export function sameSet(a,b){return Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&b.every(x=>a.includes(x))}
export function toggleMark(old,mark){if(!MARKS.includes(mark))return old;if(old.includes(mark))return old.filter(x=>x!==mark);return mark==='same'?['same']:[...old.filter(x=>x!=='same'),mark]}
export const CAUSE=['border','forced','risk'];
export const CASES=['Ruanda','Liberia'];
export function exact(a,b){return Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>x===b[i])}
export function fresh(){return {phase:1,passed:[false,false,false],map:'original',seen:[],marks:{a:{A:[],B:[],C:[]},b:{A:[],B:[],C:[]}},cause:[],cases:[],diplomacy:[null,null,null],exhibitScene:0}}
export function canEnter(s,p){return Number.isInteger(p)&&p>=1&&p<=3&&s.passed.slice(0,p-1).every(Boolean)}
export function ready(s,p){
 if(p===1)return s.seen.includes('original')&&MAPS.every(m=>s.seen.includes(m)&&GROUPS.every(g=>s.marks[m][g].length>0));
 if(p===2)return s.cause.length===3&&s.cases.length===2;
 if(p===3)return readyDiplomacy(s);
 return false;
}
export function verify(s,p,preview=false){
 if((!preview&&!canEnter(s,p))||!ready(s,p))return false;
 if(p===3)return verifyDiplomacy(s,preview);
 const ok=p===1?MAPS.every(m=>GROUPS.every(g=>sameSet(s.marks[m][g],expected(m,g)))):exact(s.cause,CAUSE)&&sameSet(s.cases,CASES);
 if(ok)s.passed[p-1]=true;
 return ok;
}

// The completion exhibit is a separate, non-assessed view.
export const canShowSummary=s=>exhibitComplete(s);
