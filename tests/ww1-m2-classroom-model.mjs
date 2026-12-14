// Consumes the actual synthetic PostgreSQL results from the preceding test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildWarM2TeacherModel as build,renderWarM2Board} from '../js/ww1-m2-teacher-board.mjs';
import {renderRubric} from '../js/ww1-m2-rubric.mjs';
import {exportWarM2Csv} from '../js/ww1-m2-teacher-export.mjs';
const snapshots=JSON.parse(readFileSync('/tmp/ww1-classroom-snapshots.json','utf8'));
assert.equal(snapshots.length,2);
let total=0;
for(const [i,s] of snapshots.entries()){
 const m=build(s),d=new Map();
 for(const a of s.assessments){if(!d.has(a.team_id))d.set(a.team_id,new Map());d.get(a.team_id).set(a.exercise,a.level)}
 assert.deepEqual(m.rows.map(r=>r.done),s.expected);
 assert.equal(m.summary.teams,5);
 assert.equal(m.summary.sealed,1);
 assert.equal(m.summary.total,30);
 assert.equal(m.summary.active,5);
 assert.equal(m.rows.reduce((a,t)=>a+t.exercises.reduce((b,e)=>b+e.checks,0),0),10);
 assert.equal(m.rows.reduce((a,t)=>a+t.exercises.reduce((b,e)=>b+e.incorrect,0),0),5);
 assert.equal(m.rows.reduce((a,t)=>a+t.exercises.reduce((b,e)=>b+e.technical,0),0),5);
 assert.equal(m.rows.filter(r=>r.sealState==='awaiting').length,i===0?1:0);
 assert.ok(m.rows.every(r=>!r.inconsistent));
 const other=snapshots[1-i].teams;
 const html=renderWarM2Board(m);
 const csv=exportWarM2Csv(m,d);
 assert.equal(csv.split('\r\n').length,32); // header + 30 rows + trailing newline
 for(const t of other){assert.ok(!html.includes(t.id));assert.ok(!csv.includes('"'+t.name+'"'))}
 assert.ok(!csv.includes('completed_by')&&!csv.includes('event_id')&&!csv.includes('revision'));
 assert.equal((csv.match(/"Logrado"/g)||[]).length,i===0?1:0);
 assert.match(renderRubric(m.rows[0],d),i===0?/value="achieved" selected/:/value="unobserved" selected/);
 const partial=build({...s,progress:[],drafts:[],seals:[],observations:[],known:{}});
 assert.ok(partial.rows.every(t=>t.exercises.every(e=>e.state==='unknown'&&e.checks===null)));
 assert.match(exportWarM2Csv(partial),/Parcial; vacíos = desconocidos/);
 total+=m.summary.completed;
 console.log('CLASSROOM_MODEL_OK',i+1,JSON.stringify(m.summary),'30 CSV rows, authorized snapshot');
}
assert.equal(total,33);
console.log('CLASSROOM_PANEL_EXPORT_OK 10 teams, 60 CSV rows across two teachers');
