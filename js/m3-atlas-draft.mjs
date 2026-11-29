import {createAtlas,TERRITORIES,POWERS,STRATEGIES,correct} from './m3-atlas.mjs';
export function atlasDraft(s){
 const d={rivalry:[...s.rivalry].sort(),checked:!!s.checked};
 for(const t of TERRITORIES)if(s.territories[t.id])d['territory_'+t.id]=s.territories[t.id];
 for(const p of Object.keys(POWERS))if(s.strategies[p])d['strategy_'+p]=s.strategies[p];
 return d;
}
export function restoreAtlasDraft(s,d={}){
 const next=createAtlas(),validPower=p=>typeof p==='string'&&Object.hasOwn(POWERS,p);
 for(const t of TERRITORIES){const p=d['territory_'+t.id];if(validPower(p))next.territories[t.id]=p;}
 for(const p of Object.keys(POWERS)){const v=d['strategy_'+p];if(STRATEGIES.some(([id])=>id===v))next.strategies[p]=v;}
 next.rivalry=Array.isArray(d.rivalry)?[...new Set(d.rivalry.filter(validPower))].slice(0,2):[];
 next.checked=d.checked===true&&correct(next);
 Object.assign(s,next);return s;
}
