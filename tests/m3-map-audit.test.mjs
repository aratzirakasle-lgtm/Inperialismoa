import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudit,changeScope,reverseArrow,swapLegend,complete,snapshotAudit,restoreAudit} from '../js/m3-map-audit.mjs';
import {auditScore as score,sealAudit as seal} from './m3-berlin-fixture.mjs';
test('initial map is wrong and cannot pass',()=>{const s=createAudit();assert.deepEqual(score(s),{scope:0,arrows:2,legend:0});assert.equal(seal(s),false);});
test('a complete synthetic verdict is accepted only on explicit validation',()=>{const s=createAudit();changeScope(s,'all');reverseArrow(s,1);reverseArrow(s,3);swapLegend(s);assert.deepEqual(score(s),{scope:1,arrows:4,legend:1});assert.equal(complete(s),false);assert.equal(seal(s),true);});
test('wrong scope, reversal and legend edits invalidate seal',()=>{const s=createAudit();changeScope(s,'all');reverseArrow(s,1);reverseArrow(s,3);swapLegend(s);seal(s);changeScope(s,'small');assert.equal(seal(s),false);changeScope(s,'all');seal(s);reverseArrow(s,2);assert.equal(complete(s),false);reverseArrow(s,2);seal(s);swapLegend(s);assert.equal(seal(s),false);});

test('undo snapshots do not alias arrays, reset restores the original puzzle and requires explicit validation',()=>{const s=createAudit(),before=snapshotAudit(s);changeScope(s,'all');reverseArrow(s,1);swapLegend(s);assert.deepEqual(before,createAudit());restoreAudit(s,before);assert.deepEqual(s,createAudit());reverseArrow(s,3);assert.deepEqual(before.directions,createAudit().directions);changeScope(s,'all');reverseArrow(s,1);swapLegend(s);assert.equal(seal(s),true);const verified=snapshotAudit(s);restoreAudit(s,verified);assert.equal(complete(s),false);assert.equal(seal(s),true);restoreAudit(s,createAudit());assert.deepEqual(s,createAudit());});

test('all six decisions can be corrected in any order and require one final seal',()=>{const s=createAudit();swapLegend(s);reverseArrow(s,3);changeScope(s,'all');reverseArrow(s,1);assert.deepEqual(score(s),{scope:1,arrows:4,legend:1});assert.equal(complete(s),false);assert.equal(seal(s),true);});
