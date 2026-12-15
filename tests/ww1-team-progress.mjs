import assert from 'node:assert/strict';
import {createWarProgressSync,warProgressSnapshot} from '../js/ww1-team-progress.mjs';
import {renderWarTeacherBoard} from '../js/ww1-teacher-board.mjs';
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null};globalThis.sessionStorage={getItem:()=>null};
const scope='a:b';
store.set('inperialismoa:ww1:m2:book:v1:'+scope,JSON.stringify({answers:[[1]],note:'PRIVATE'}));
store.set('inperialismoa:ww1:bolbora:reflection:v2:'+scope,JSON.stringify({state:['x'],note:'PRIVATE'}));
assert.ok(!JSON.stringify(warProgressSnapshot(1,scope)).includes('PRIVATE'));
assert.ok(!JSON.stringify(warProgressSnapshot(2,scope)).includes('PRIVATE'));
let active=scope,fail=true,calls=[];
const sync=createWarProgressSync({activeScope:()=>active,send:async(m,d,s)=>{calls.push(m);return !fail}});
await sync(scope);fail=false;await sync(scope);await sync(scope);assert.deepEqual(calls,[1,2,1,2]);
active='c:d';await sync(scope);assert.equal(calls.length,4);
const html=renderWarTeacherBoard([{id:'b',name:'<team>'}],{data:[{team_id:'b',mission_id:2,completed_at:'2026-01-01'}]},{data:[{team_id:'b',mission_id:1,passed:5,submissions:4}]},{error:true},new Set(['b']));
assert.ok(html.includes('45% · 5/11'));assert.ok(html.includes('100% · 19/19'));assert.ok(html.includes('No disponible'));assert.ok(html.includes('&lt;team&gt;'));assert.ok(!html.includes('<team>'));assert.ok(html.includes('data-war-team="b" open'));
console.log('WW1 snapshot privacy, retry, deduplication, scope and board OK');

const delayed=renderWarTeacherBoard([{id:'b',name:'Equipo'}],{data:[]},{data:[{team_id:'b',mission_id:1,passed:1,started_at:'2026-12-15T10:00:00Z',advanced_at:'2026-12-15T10:01:00Z',updated_at:'2026-12-15T10:07:00Z'}]},{data:[]});assert.ok(delayed.includes('más de 5 min'));

const noM3Delay=renderWarTeacherBoard([{id:'b',name:'Equipo'}],{data:[]},{data:[]},{data:[{team_id:'b',passed:8,started_at:'2026-12-15T10:00:00Z',updated_at:'2026-12-15T10:20:00Z'}]});assert.ok(!noM3Delay.includes('más de 5 min'));
