import {createEnigma,BOXES,COUNTRIES,CLUES,TERRITORIES,clueReady,cluesDone,identitiesConfirmed,expectedSlotsForBox} from './m3-enigma.mjs';
export function enigmaDraft(s){
 const d={identities_checked:identitiesConfirmed(s),checked:!!s.checked};
 for(const b of BOXES){
  if(s.identities[b])d['identity_'+b]=s.identities[b];
  if(s.opened[b])d['opened_'+b]=true;
  if(s.read[b])d['read_'+b]=s.read[b];
  if(s.answers[b])d['clue_'+b]=s.answers[b];
  if(s.verified[b])d['verified_'+b]=true;
 }
 for(const t of TERRITORIES)if(s.territories[t.id])d['territory_'+t.id]=s.territories[t.id];
 return d;
}
export function restoreEnigmaDraft(s,d={},completed=false){
 const next=createEnigma();
 for(const b of BOXES){
  const p=d['identity_'+b];if(typeof p==='string'&&Object.hasOwn(COUNTRIES,p))next.identities[b]=p;
  if(d['opened_'+b]===true)next.opened[b]=true;
  if(['yes','no'].includes(d['read_'+b]))next.read[b]=d['read_'+b];
  if(CLUES[b].options.some(([id])=>id===d['clue_'+b]))next.answers[b]=d['clue_'+b];
  if(d['verified_'+b]===true&&clueReady(next,b)){next.verified[b]=true;next.opened[b]=true;}
 }
 for(const t of TERRITORIES)if(BOXES.includes(d['territory_'+t.id]))next.territories[t.id]=d['territory_'+t.id];
 next.identitiesChecked=d.identities_checked===true&&cluesDone(next)&&BOXES.every(b=>next.identities[b]);
 if(next.identitiesChecked)next.identityResults=Object.fromEntries(BOXES.map(b=>[b,true]));
 next.checked=d.checked===true&&cluesDone(next)&&identitiesConfirmed(next);
 if(next.checked&&completed)next.scores=Object.fromEntries(BOXES.map(b=>{const total=expectedSlotsForBox(next,b);return [b,{right:total,wrong:0,missing:0,total,overflow:0,identityCorrect:true}];}));
 Object.assign(s,next);return s;
}
