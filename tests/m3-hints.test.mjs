import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HINT_SECONDS,HINTS,availableLevel} from '../js/m3-hints.mjs';
test('M3: half-time thresholds, exact boundary seconds in all six exercises',()=>{
 assert.deepEqual(HINT_SECONDS,[[450,660,900],[240,360,540],[300,450,660],[360,540,750],[600,840,1140],[540,750,1050]]);
 HINT_SECONDS.forEach((levels,i)=>levels.forEach((s,j)=>{
 assert.equal(availableLevel(i+1,s-1),j);assert.equal(availableLevel(i+1,s),j+1);
 }));
 assert.equal(availableLevel(0,10000),0);assert.equal(availableLevel(1,NaN),0);
});
test('M3: three distinct optional hints for each context and synchronized server thresholds',()=>{
 const sql=readFileSync(new URL('../supabase/mission3_hints_proposal.sql',import.meta.url),'utf8');
 for(const [i,stages] of Object.entries(HINTS)){
 assert.ok(sql.includes('ARRAY['+HINT_SECONDS[Number(i)-1].join(',')+']'));
 for(const [stage,texts] of Object.entries(stages)){
 assert.ok(sql.includes("'"+stage+"'"));assert.equal(texts.length,3);assert.equal(new Set(texts).size,3);
 assert.ok(texts.every(t=>t.length>25));
 }}
 assert.match(sql,/private\.mission3_require_team\(p_exercise\)/);
 assert.match(sql,/ON CONFLICT DO NOTHING/);
 assert.match(sql,/mission3_exercise_completions/);
});
