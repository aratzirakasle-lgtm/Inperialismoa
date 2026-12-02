import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SCENES,DIPLOMACY_ART,readyDiplomacy,verifyDiplomacy,exhibitComplete} from '../js/m4-bakearen-haustura.mjs';
test('III: incomplete and wrong answers cannot complete the exhibit',()=>{
 const s={passed:[true,true,false],diplomacy:['rivalry','tension',null]};
 assert.equal(readyDiplomacy(s),false);assert.equal(verifyDiplomacy(s),false);
 s.diplomacy[2]='only';assert.equal(readyDiplomacy(s),true);assert.equal(verifyDiplomacy(s),false);assert.equal(exhibitComplete(s),false)
});
test('III: the war link is one contributing factor, not a sole cause; summary is not a fourth assessed phase',()=>{
 const s={passed:[true,true,false],diplomacy:SCENES.map(x=>x.answer)};
 assert.equal(verifyDiplomacy(s),true);assert.equal(exhibitComplete(s),true);assert.deepEqual(s.passed,[true,true,true]);
});
test('III: prior phases cannot be skipped',()=>{
 const s={passed:[true,false,false],diplomacy:SCENES.map(x=>x.answer)};
 assert.equal(verifyDiplomacy(s),false);assert.equal(exhibitComplete(s),false)
});

test('All three diplomatic exhibits use matching high-resolution symbolic engravings',()=>{assert.equal(DIPLOMACY_ART.length,3);assert.equal(new Set(DIPLOMACY_ART).size,3);for(const path of DIPLOMACY_ART){const svg=readFileSync(new URL('../'+path,import.meta.url),'utf8');assert.match(svg,/viewBox="0 0 720 320"/);assert.ok(svg.length>1800);assert.doesNotMatch(svg,/<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/)}});
