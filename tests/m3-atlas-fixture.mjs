// Synthetic grading fixture: deliberately not the historical answer key.
import {TERRITORIES} from '../js/m3-atlas.mjs';
export const choices=Object.fromEntries(TERRITORIES.map(t=>[t.id,'de']));
export const strategies={uk:'ew',fr:'late',de:'ns'};
export const rivals=['fr','uk'];
export function fakeGrade(d){return d.checked===true&&TERRITORIES.every(t=>d['territory_'+t.id]===choices[t.id])&&Object.entries(strategies).every(([p,v])=>d['strategy_'+p]===v)&&JSON.stringify(d.rivalry)===JSON.stringify(rivals);}
