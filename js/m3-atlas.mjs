export const POWERS={uk:{name:'Britainia Handia',color:'#d75a4d',pattern:'diagonal'},fr:{name:'Frantzia',color:'#527ec5',pattern:'dots'},de:{name:'Alemania',color:'#c9a236',pattern:'vertical'}};
export const TERRITORIES=[
['india','India','temple'],['egypt','Egipto','pyramid'],['suez','Suezko kanala','ship'],['algeria','Aljeria','arch'],['tunisia','Tunisia','arch'],['morocco','Marokoko protektoratua (20. diap.)','fort'],['indochina','Indotxina','temple'],['swafrica','Hego-mendebaldeko Afrika','tree'],['cameroon','Kamerun','tree'],['eafrica','Ekialdeko Afrika','tree']].map(([id,name,icon])=>({id,name,icon}));
export const STRATEGIES=[['ns','Iparraldea–Hegoaldea'],['ew','Ekialdea–Mendebaldea'],['late','Berandu sartzea']];
const validPower=p=>Object.hasOwn(POWERS,p);
export function createAtlas(){return {territories:{},strategies:{},rivalry:[],checked:false};}
export function snapshot(s){return {territories:{...s.territories},strategies:{...s.strategies},rivalry:[...s.rivalry],checked:s.checked};}
export function restore(s,v){Object.assign(s,snapshot(v),{checked:false});}
export function assign(s,id,p){if(!TERRITORIES.some(t=>t.id===id)||p!==''&&!validPower(p))return false;if((s.territories[id]||'')===p)return false;if(p)s.territories[id]=p;else delete s.territories[id];s.checked=false;return true;}
export function strategy(s,p,v){if(!validPower(p)||v!==''&&!STRATEGIES.some(([id])=>id===v))return false;if((s.strategies[p]||'')===v)return false;if(v)s.strategies[p]=v;else delete s.strategies[p];s.checked=false;return true;}
export function rivalry(s,p){if(!validPower(p))return false;if(s.rivalry.includes(p))s.rivalry=s.rivalry.filter(x=>x!==p);else if(s.rivalry.length<2)s.rivalry.push(p);else return false;s.checked=false;return true;}
export function progress(s){return TERRITORIES.filter(t=>validPower(s.territories[t.id])).length+Object.keys(POWERS).filter(p=>STRATEGIES.some(([id])=>id===s.strategies[p])).length+Number(s.rivalry.length===2);}
// Completeness is not correctness. checked is an attempted canonical submission, never an award.
export const ready=s=>progress(s)===14;
export const finished=s=>s.checked&&ready(s);
export function seal(s){if(!ready(s))return false;s.checked=true;return true;}
