import {createFachoda,COLORS,COUNTRIES,POINTS,REGIONS,FIELDS,phaseCorrect} from './m3-fachoda.mjs';
const axis=a=>({points:[...a.points].sort(),country:a.country});
export function fachodaDraft(s){
 const d={red_axis:axis(s.axes.red),blue_axis:axis(s.axes.blue),region:s.region,year:s.year,phase_0:!!s.sealed[0],phase_1:!!s.sealed[1],phase_2:!!s.sealed[2]};
 for(const field of FIELDS)if(s.answers[field.id])d['answer_'+field.id]=s.answers[field.id];
 return d;
}
export function restoreFachodaDraft(s,d={},resume=false){
 const next=createFachoda();
 for(const c of COLORS){
  const a=d[c+'_axis'];const points=Array.isArray(a?.points)?[...new Set(a.points.filter(p=>Object.hasOwn(POINTS,p)))].slice(0,2):[];
  next.axes[c]={points,country:points.length===2&&COUNTRIES.includes(a?.country)?a.country:null};
 }
 next.region=Object.hasOwn(REGIONS,d.region)?d.region:null;next.year=['1885','1898','1914'].includes(d.year)?d.year:null;
 for(const field of FIELDS){const value=d['answer_'+field.id];if(field.options.some(([id])=>id===value))next.answers[field.id]=value;}
 for(let p=0;p<3;p++)next.sealed[p]=d['phase_'+p]===true&&phaseCorrect(next,p)&&(p===0||next.sealed[p-1]);
 next.unlocked=next.sealed[0]?(next.sealed[1]?2:1):0;
 next.phase=resume?next.unlocked:Math.min(s.phase,next.unlocked);
 next.active=COLORS.includes(s.active)?s.active:'red';
 Object.assign(s,next);return s;
}
