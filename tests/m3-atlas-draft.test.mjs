import test from 'node:test';
import assert from 'node:assert/strict';
import {createAtlas,TERRITORIES,finished} from '../js/m3-atlas.mjs';
import {choices,strategies} from './m3-atlas-fixture.mjs';
import {atlasDraft,restoreAtlasDraft} from '../js/m3-atlas-draft.mjs';
import {mergeMission3Drafts} from '../js/m3-team-store.mjs';
test('14 decisions roundtrip, rivalry order irrelevant, layers and UI state excluded',()=>{
 const s=createAtlas();s.territories=Object.fromEntries(TERRITORIES.map(t=>[t.id,choices[t.id]]));s.strategies={...strategies};s.rivalry=['uk','fr'];s.checked=true;s.layers={uk:false};
 const d=atlasDraft(s);assert.equal(Object.keys(d).length,15);assert.deepEqual(d.rivalry,['fr','uk']);assert.equal('layers' in d,false);const restored=restoreAtlasDraft(createAtlas(),d);assert.equal(finished(restored),true);assert.deepEqual(atlasDraft(restored),d);
});
test('malformed incomplete answers cannot mark a submission ready',()=>{
 const s=restoreAtlasDraft(createAtlas(),{territory_india:'invalid',strategy_fr:'invalid',rivalry:['uk','uk','invalid'],checked:true});assert.deepEqual(s.territories,{});assert.deepEqual(s.strategies,{});assert.deepEqual(s.rivalry,['uk']);assert.equal(s.checked,false);
});
test('different territory fields merge without conflict; disagreement stays explicit',()=>{
 const a=atlasDraft(createAtlas());const x=mergeMission3Drafts(a,{...a,territory_india:'uk'},{...a,territory_algeria:'fr'});assert.deepEqual(x.conflicts,[]);assert.equal(x.draft.territory_india,'uk');assert.equal(x.draft.territory_algeria,'fr');
 const y=mergeMission3Drafts(a,{...a,territory_india:'uk'},{...a,territory_india:'fr'});assert.deepEqual(y.conflicts,['territory_india']);
});
