// All historical answer content comes from classroom PDF slides 54–55.
// Alternative statements refer to the other two crises described on slide 54.
export const QUESTIONS=Object.freeze({
 actor:Object.freeze([{id:"austria",label:"Austria-Hungariar Inperioak"},{id:"gilen",label:"Gilen II.ak"},{id:"liga",label:"Balkanetako Ligak"}]),
 action:Object.freeze([{id:"anexioa",label:"Bosnia-Herzegovina anexionatzea",sentence:"Bosnia-Herzegovina anexionatu zuen."},{id:"kanporatzea",label:"Otomandar Inperioa kanporatzea",sentence:"Otomandar Inperioa kanporatu zuen."},{id:"independentzia",label:"Marokoren independentzia",sentence:"Marokoren independentzia aldarrikatu zuen."}]),
 event:Object.freeze([{id:"balkanak",label:"Balkanetako Gerrak"},{id:"algeciras",label:"Algecirasko Konferentzia"},{id:"ekialdea",label:"Ekialdeko Auzia"}])
});
export const emptyState=()=>({actor:"",action:"",event:"",placed:false});
export function cleanState(input){
 const state=emptyState();
 for(const key of ["actor","action","event"])if(QUESTIONS[key].some(v=>v.id===input?.[key]))state[key]=input[key];
 state.placed=!!(state.actor&&state.action&&input?.placed===true);return state;
}
export function choose(input,key,id){
 const s=cleanState(input);if(!Object.hasOwn(QUESTIONS,key)||!(id===""||QUESTIONS[key].some(x=>x.id===id)))return s;
 if(s[key]!==id&&key!=="event")s.placed=false;
 s[key]=id;return s;
}
export function place(input){const s=cleanState(input);s.placed=!!(s.actor&&s.action);return s}
export function unplace(input){return {...cleanState(input),placed:false}}
export function ready(input){const s=cleanState(input);return !!(s.actor&&s.action&&s.event&&s.placed)}
export function verify(input){const s=cleanState(input);return ready(s)&&s.actor==="gilen"&&s.action==="independentzia"&&s.event==="algeciras"}
export function statement(input){const s=cleanState(input);const a=QUESTIONS.actor.find(x=>x.id===s.actor),b=QUESTIONS.action.find(x=>x.id===s.action);return a&&b?a.label+" "+b.sentence:""}
