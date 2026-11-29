import test from 'node:test';
import assert from 'node:assert/strict';
import {berlinDraft,restoreBerlinDraft} from '../js/m3-berlin-draft.mjs';
import {createAudit,complete} from '../js/m3-map-audit.mjs';
import {createCartoon,completeCartoon} from '../js/m3-cartoon.mjs';
import {QUIZ,SLOTS,sealQuiz,sealCartoon,sealAudit,acts,chain} from './m3-berlin-fixture.mjs';
import {itineraryState} from '../js/m3-itinerary.mjs';
const fresh=()=>({act:new Set(),actChecked:false,chain:['','',''],audit:createAudit(),cartoon:createCartoon()});
test('partial draft roundtrip, no transient control state',()=>{
 const d=fresh();d.act.add('date');d.chain[0]='expansion';d.audit.scope='almost';d.cartoon.quizAnswers[QUIZ[0].id]=QUIZ[0].options[0][0];d.cartoon.selected='division';d.cartoon.active='cake';
 const snapshot=berlinDraft(d),loaded=restoreBerlinDraft(fresh(),snapshot);
 assert.deepEqual(berlinDraft(loaded),snapshot);assert.equal(loaded.cartoon.selected,null);assert.equal(loaded.cartoon.active,null);assert.equal(loaded.actChecked,false);
});
test('invalid fields do not crash the room or mark it locally correct',()=>{
 const d=restoreBerlinDraft(fresh(),{act_clauses:['date','date','invalid'],chain_0:'invalid',map_scope:'bogus',arrow_0:'true',map_legend:['control','control'],quiz_checked:true,cartoon_checked:true,cartoon_who:'invalid'});
 assert.deepEqual([...d.act],['date']);assert.equal(d.chain[0],'');assert.equal(d.audit.scope,'small');assert.equal(complete(d.audit),false);assert.equal(completeCartoon(d.cartoon),false);
});
test('checked states and all existing answer fields survive restoration',()=>{
 const d=fresh();d.act=new Set(acts);d.actChecked=true;d.chain=[...chain];d.audit={scope:'all',directions:[true,true,true,true],legend:['control','authority'],checked:true};sealAudit(d.audit);d.cartoon.quizAnswers=Object.fromEntries(QUIZ.map(q=>[q.id,q.expected]));d.cartoon.answers=Object.fromEntries(SLOTS.map(q=>[q.id,q.expected]));sealQuiz(d.cartoon);sealCartoon(d.cartoon);
 const loaded=restoreBerlinDraft(fresh(),berlinDraft(d));assert.equal(complete(loaded.audit),true);assert.equal(completeCartoon(loaded.cartoon),true);assert.deepEqual(berlinDraft(loaded),berlinDraft(d));
});
test('only integrated rooms can be entered by students even after a confirmed seal',()=>{
 const s=itineraryState(1,true,false,false,{integratedThrough:1,atlasAvailable:true});assert.equal(s.count,1);assert.equal(s.rooms[0].available,true);assert.equal(s.rooms.slice(1).some(r=>r.available),false);
});
