import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,MAP_ANSWER,ORDER,REPORT_ANSWER,isCorrect,restoreState} from '../js/ww1-m2-e2-logic.mjs';
test('all three phases require correct answers',()=>{const s=fresh();assert.equal(isCorrect(s,0),false);s.map=[...MAP_ANSWER];assert.equal(isCorrect(s,0),true);s.order=[...ORDER];s.links=Object.fromEntries(ORDER.map(id=>[id,id]));assert.equal(isCorrect(s,1),true);s.links.fr='ru';assert.equal(isCorrect(s,1),false);s.report=REPORT_ANSWER;assert.equal(isCorrect(s,2),true)});
test('restore rejects invalid completion and locked pages',()=>{const s=fresh();s.passed=[true,true,true];s.page=5;assert.equal(restoreState(s).page,1);s.map=[...MAP_ANSWER];s.order=[...ORDER];s.links=Object.fromEntries(ORDER.map(id=>[id,id]));s.report=REPORT_ANSWER;assert.equal(restoreState(s).page,5);assert.deepEqual(restoreState(s).passed,[true,true,true])});
