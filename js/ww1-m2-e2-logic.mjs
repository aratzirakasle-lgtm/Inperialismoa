export const TOKENS=['west','east','tannenberg','masurian'];
export const MAP_ANSWER=['west','east','tannenberg','masurian'];
export const EVENTS=[
 {id:'fr',text:'Frantziak Errusiari laguntza eskatu zion.',effect:'Errusiak Alemaniaren aurkako erasoa bizkortu zuen.'},
 {id:'ru',text:'Errusiak Alemaniaren aurkako ofentsiba hasi zuen.',effect:'Alemaniaren ekialdeko fronteko presioa handitu zen.'},
 {id:'de',text:'Alemaniak tropak ekialdera bidaltzea erabaki zuen.',effect:'Lekualdatzeak mendebaldeko fronteko presioa arintzen lagundu zuen.'},
 {id:'loss',text:'Errusiak porrot gogorrak jasan zituen (Tannenberg eta Masuriako lakuak).',effect:'Ekialdeko frontean Alemaniak garaipen handiak lortu zituen.'}
];
export const ORDER=EVENTS.map(e=>e.id);
export const REPORTS=[
 'Ofentsiba / porrotak / tropak mendebaldera bidali behar izan zituen / horrek Frantziari presio handiagoa eragin zion.',
 'Ofentsiba / porrotak / tropak ekialdera bidali behar izan zituen / horrek Frantziari lagundu zion.',
 'Ofentsiba / garaipenak / tropak ekialdera bidali behar izan zituen / horrek Frantziari lagundu zion.'
];
export const REPORT_ANSWER=1;
export const DIARY='Orain badakit: bi fronte, gerra bakarra. Errusiak Alemaniari eraso egin zion, baina Tannenbergen eta Masuriako lakuetan porrot egin zuen. Alemaniak tropak ekialdera bidali behar izan zituen, eta horrek mendebaldeko fronteko presioa arintzen lagundu zuen. Urruneko gertaeren eragina ere nabari dugu hemen, lubakietan.';
export const fresh=()=>({page:0,map:[null,null,null,null],order:['loss','fr','de','ru'],links:{},report:null,passed:[false,false,false]});
export const mapResults=s=>MAP_ANSWER.map((id,i)=>s.map[i]===id);
export const orderResults=s=>ORDER.map((id,i)=>s.order[i]===id);
export const linkResults=s=>ORDER.map(id=>s.links[id]===id);
export const isCorrect=(s,p)=>p===0?mapResults(s).every(Boolean):p===1?[...orderResults(s),...linkResults(s)].every(Boolean):s.report===REPORT_ANSWER;
export function restoreState(raw){
 const s=fresh();if(!raw||typeof raw!=='object')return s;
 const seen=new Set();s.map=s.map.map((_,i)=>{const x=raw.map?.[i];if(TOKENS.includes(x)&&!seen.has(x)){seen.add(x);return x}return null});
 if(Array.isArray(raw.order)&&raw.order.length===ORDER.length&&ORDER.every(id=>raw.order.includes(id)))s.order=[...raw.order];
 for(const id of ORDER)if(ORDER.includes(raw.links?.[id]))s.links[id]=raw.links[id];
 if(Number.isInteger(raw.report)&&raw.report>=0&&raw.report<REPORTS.length)s.report=raw.report;
 for(let i=0;i<3;i++)s.passed[i]=Boolean(raw.passed?.[i]&&(i===0||s.passed[i-1])&&isCorrect(s,i));
 const cap=s.passed.every(Boolean)?5:s.passed.findIndex(x=>!x)+1;
 s.page=Math.min(cap,Math.max(0,Number.isInteger(raw.page)?raw.page:0));return s;
}
