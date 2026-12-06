// Source: classroom PDF, slides 40, 43, 47–49. No outside facts.
export const DOCUMENTS=Object.freeze([
 {id:"bateratzea",label:"Alemaniaren bateratzea",short:"Bateratzea",rect:[314,292,289,265],crop:[329,305,258,178]},
 {id:"lurraldeak",label:"Alsazia eta Lorena galtzea",short:"Lurraldeak",rect:[605,292,270,265],crop:[620,304,237,180]},
 {id:"industria",label:"Industria-hazkundea",short:"Industria",rect:[314,566,292,261],crop:[329,581,260,175]},
 {id:"errebantxismoa",label:"Frantziaren errebantxismoa",short:"Errebantxismoa",rect:[608,567,267,261],crop:[624,582,234,174]}
].map(Object.freeze));
export const OPTIONS=Object.freeze([
 {id:"mendekua",label:"Frantziaren errebantxismoa",rect:[916,710,194,83]},
 {id:"potentzia",label:"Europako potentzia nagusi bihurtzea",rect:[1118,710,206,83]},
 {id:"lehia",label:"Britainia Handiarekiko industria-lehia",rect:[1333,708,197,84]}
].map(Object.freeze));
export const TARGETS=Object.freeze({
 chrono:[[981,344,81,66],[1124,344,80,66],[1266,345,81,65],[1408,345,81,65]],
 chain:[[1231,480,275,47],[1231,539,275,47],[1231,599,275,46]]
});
export const ANSWERS=Object.freeze({chrono:Object.freeze(["bateratzea","lurraldeak","errebantxismoa","industria"]),chain:Object.freeze(["potentzia","mendekua","lehia"])});
export const pool=kind=>kind==="chrono"?DOCUMENTS:kind==="chain"?OPTIONS:[];
export const emptyResearch=()=>({chrono:Array(4).fill(null),chain:Array(3).fill(null)});
export function cleanResearch(input){
 const state=emptyResearch();
 for(const kind of ["chrono","chain"]){
  const seen=new Set(),allowed=new Set(pool(kind).map(x=>x.id));
  state[kind]=state[kind].map((_,i)=>{const id=input?.[kind]?.[i];if(!allowed.has(id)||seen.has(id))return null;seen.add(id);return id;});
 }
 return state;
}
export function moveResearch(input,kind,id,index){
 const state=cleanResearch(input),list=state[kind];
 if(!list||!pool(kind).some(x=>x.id===id)||!Number.isInteger(index)||index < -1||index>=list.length)return state;
 const prev=list.indexOf(id);
 if(index===prev)return state;
 if(index===-1){if(prev>=0)list[prev]=null;return state;}
 const displaced=list[index];if(prev>=0)list[prev]=displaced;list[index]=id;return state;
}
export function researchReady(input){const s=cleanResearch(input);return [...s.chrono,...s.chain].every(Boolean)}
export function verifyResearch(input){const s=cleanResearch(input);return researchReady(s)&&["chrono","chain"].every(k=>s[k].every((id,i)=>id===ANSWERS[k][i]))}
