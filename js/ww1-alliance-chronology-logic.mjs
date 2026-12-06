// Source exclusively: classroom PDF slides 45 and 51.
// 1887 is the date printed in slide 45; deliberately do not silently change the teaching source.
export const TREATIES=Object.freeze([
 {id:"enperadoreak",label:"Hiru Enperadoreen Ententea",year:1873,countries:["alemania","austria","errusia"]},
 {id:"bikoitza",label:"Aliantza Bikoitza",year:1879,countries:["alemania","austria"]},
 {id:"hirukoitza",label:"Aliantza Hirukoitza",year:1887,countries:["alemania","austria","italia"]},
 {id:"franko",label:"Franko-errusiar ituna",year:1892,countries:["frantzia","errusia"]},
 {id:"cordiale",label:"Entente Cordiale",year:1904,countries:["frantzia","britainia"]},
 {id:"anglo",label:"Anglo-errusiar ituna",year:1907,countries:["britainia","errusia"]}
].map(x=>Object.freeze({...x,countries:Object.freeze(x.countries)})));
export const YEARS=Object.freeze(TREATIES.map(t=>t.year));
export const treaty=id=>TREATIES.find(t=>t.id===id);
export const emptyState=()=>Array(6).fill(null);
export function cleanState(input){
 const seen=new Set();return emptyState().map((_,i)=>{const id=input?.[i];if(!treaty(id)||seen.has(id))return null;seen.add(id);return id});
}
export function move(input,index,id){
 const state=cleanState(input);if(!treaty(id)||!Number.isInteger(index)||index<0||index>=6)return state;
 const from=state.indexOf(id);if(from===index)return state;
 if(from>=0)state[from]=state[index];state[index]=id;return state;
}
export function remove(input,id){return cleanState(input).map(v=>v===id?null:v)}
export const ready=input=>cleanState(input).every(Boolean);
export const verify=input=>ready(input)&&cleanState(input).every((id,i)=>treaty(id).year===YEARS[i]);
export const SOURCE_ORDER=Object.freeze(["cordiale","hirukoitza","anglo","enperadoreak","franko","bikoitza"]);
