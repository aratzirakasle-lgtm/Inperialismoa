import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from './m3-enigma-fixture.mjs';
import {enigmaDraft,restoreEnigmaDraft} from '../js/m3-enigma-draft.mjs';
import {mergeMission3Drafts} from '../js/m3-team-store.mjs';
import {itineraryState} from '../js/m3-itinerary.mjs';
test('complete draft persists four clues, identities and eleven photographs',()=>{
 const s=M.createEnigma();
 for(const b of M.BOXES){s.opened[b]=true;M.acknowledge(s,b,'read','yes');M.acknowledge(s,b,'answers',M.CLUES[b].answer);M.confirmClue(s,b);M.identify(s,b,M.IDENTITIES[b]);}
 M.checkIdentities(s);for(const t of M.TERRITORIES)M.assign(s,t.id,t.box);assert.equal(M.seal(s),true);
 const d=enigmaDraft(s);assert.equal(Object.keys(d).length,33);const r=restoreEnigmaDraft(M.createEnigma(),d,true);assert.equal(M.finished(r),true);assert.deepEqual(enigmaDraft(r),d);
});
test('invalid clue verification cannot unlock the inventory',()=>{
 const s=restoreEnigmaDraft(M.createEnigma(),{opened_A:true,read_A:'no',clue_A:'two',verified_A:true,identity_A:'be',identities_checked:true,checked:true});
 assert.equal(M.cluesDone(s),false);assert.equal(M.canAssign(s),false);assert.equal(s.checked,false);assert.equal(s.verified.A,undefined);
});
test('separate photographs merge while competing assignments conflict',()=>{
 const d=enigmaDraft(M.createEnigma());const x=mergeMission3Drafts(d,{...d,territory_congo:'A'},{...d,territory_eritrea:'B'});assert.deepEqual(x.conflicts,[]);assert.equal(x.draft.territory_congo,'A');assert.equal(x.draft.territory_eritrea,'B');
 assert.deepEqual(mergeMission3Drafts(d,{...d,territory_congo:'A'},{...d,territory_congo:'B'}).conflicts,['territory_congo']);
});
test('Enigma unlocks only after three confirmed rooms',()=>{
 const opts={integratedThrough:4,atlasAvailable:true,enigmaAvailable:true,atlasDone:true};
 assert.equal(itineraryState(3,true,true,false,opts).rooms[3].available,true);
 assert.equal(itineraryState(3,true,true,false,{...opts,atlasDone:false}).rooms[3].available,false);
 assert.equal(itineraryState(3,true,false,false,opts).rooms[3].available,false);
 assert.equal(itineraryState(4,true,true,false,opts).rooms[4].available,false);
});
