import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES,readyDiplomacy,verifyDiplomacy,exhibitComplete} from '../js/m4-bakearen-haustura.mjs';
test('III: incomplete and wrong answers cannot complete the exhibit',()=>{
 const s={passed:[true,true,false,false],diplomacy:['rivalry','tension',null]};
 assert.equal(readyDiplomacy(s),false);assert.equal(verifyDiplomacy(s),false);
 s.diplomacy[2]='only';assert.equal(readyDiplomacy(s),true);assert.equal(verifyDiplomacy(s),false);assert.equal(exhibitComplete(s),false)
});
test('III: the war link is one contributing factor, not a sole cause; summary is not a fourth assessed phase',()=>{
 const s={passed:[true,true,false,false],diplomacy:SCENES.map(x=>x.answer)};
 assert.equal(verifyDiplomacy(s),true);assert.equal(exhibitComplete(s),true);assert.deepEqual(s.passed,[true,true,true,false]);
});
test('III: prior phases cannot be skipped',()=>{
 const s={passed:[true,false,false,false],diplomacy:SCENES.map(x=>x.answer)};
 assert.equal(verifyDiplomacy(s),false);assert.equal(exhibitComplete(s),false)
});
