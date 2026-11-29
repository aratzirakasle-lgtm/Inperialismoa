// Synthetic oracle: deliberately altered identities, clues and territory distribution.
// This module is used only by tests, never imported by the browser application.
import * as R from '../js/m3-enigma.mjs';
import {enigmaDraft} from '../js/m3-enigma-draft.mjs';
export * from '../js/m3-enigma.mjs';
export const IDENTITIES={A:'be',B:'es',C:'pt',D:'it'};
export const CLUES=Object.fromEntries(R.BOXES.map(b=>[b,{...R.CLUES[b],answer:R.CLUES[b].options[1][0]}]));
export const TERRITORIES=R.TERRITORIES.map((t,i)=>({...t,box:['A','B','D','B','C','D','C','C','B','D','C'][i]}));
export const fixture={identities:IDENTITIES,clues:Object.fromEntries(R.BOXES.map(b=>[b,CLUES[b].answer])),territories:Object.fromEntries(TERRITORIES.map(t=>[t.id,t.box])),capacities:R.COUNTRY_TERRITORY_COUNT};
export function fakeCheck(stage,box,d,k=fixture){
 const ids=Object.fromEntries(Object.keys(k.identities).map(b=>[b,d['identity_'+b]===k.identities[b]]));
 if(stage==='clue')return {approved:d['read_'+box]==='yes'&&d['clue_'+box]===k.clues[box]};
 if(stage==='identities')return {approved:Object.values(ids).every(Boolean),identities:ids};
 const boxes={};
 for(const b of Object.keys(k.identities)){const country=d['identity_'+b],total=k.capacities[country]||0,assigned=Object.keys(k.territories).filter(t=>d['territory_'+t]===b),right=assigned.filter(t=>k.identities[k.territories[t]]===country).length;boxes[b]={right,wrong:assigned.length-right,missing:Math.max(0,total-assigned.length),total,overflow:Math.max(0,assigned.length-total),identityCorrect:ids[b]};}
 return {approved:Object.values(boxes).every(x=>x.identityCorrect&&x.right===x.total&&!x.wrong&&!x.missing&&!x.overflow),boxes};
}
export const confirmClue=(s,b)=>R.confirmClue(s,b,fakeCheck('clue',b,enigmaDraft(s)).approved);
export const checkIdentities=s=>R.checkIdentities(s,fakeCheck('identities',null,enigmaDraft(s)).identities);
export const seal=s=>R.seal(s,fakeCheck('inventory',null,enigmaDraft(s)).boxes);
