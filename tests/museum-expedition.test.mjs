import test from 'node:test';import assert from 'node:assert/strict';
import {expeditionSummary,renderExpedition,readExpedition} from '../js/museum-expedition.js';import {renderMuseumPassport,stampLabel} from '../js/museum-passport.js';
const stamp='2026-11-24T10:13:05Z',team='atlas',rows=Array.from({length:5},(_,i)=>({team_id:team,exercise:i+1,completed_at:stamp}));
test('Only confirmed steps award mission stamps, never another team or legacy badge',()=>{
 const s=expeditionSummary({team,m1:[rows[4]],m2:[...rows.slice(0,4),{...rows[4],team_id:'other'}],m1Flags:[{team_id:team,mission_completed:true}],mission2Open:true});
 assert.deepEqual(s.completedIds,[1]);assert.equal(s.next,2);assert.equal(s.completedAt[1],'2026-11-24T10:13:05.000Z');assert.equal(s.completedAt[2],null);
 const html=renderExpedition({summary:s,teamName:'<Atlas>'});assert.match(html,/&lt;Atlas&gt;/);assert.match(html,/9 \/ 16/);assert.match(html,/data-atlas-continue="2"/);assert.doesNotMatch(html,/data-atlas-continue="[34]"/);
});
test('Date uses Madrid and original timestamp; no fabricated legacy or preview dates',()=>{
 assert.equal(stampLabel(stamp).time,'11:13:05');const won=renderMuseumPassport({completedIds:[1],completedAt:{1:stamp,2:stamp}});
 assert.equal((won.match(/<time /g)||[]).length,1);assert.match(won,/11:13:05/);
 assert.doesNotMatch(renderMuseumPassport({preview:true,completedIds:[1],completedAt:{1:stamp}}),/<time /);
 assert.match(renderMuseumPassport({completedIds:[1]}),/Data egiaztatu gabe/);
 const s=expeditionSummary({team,m1:[rows[4]],m2:rows,mission2Open:false});assert.deepEqual(s.completedIds,[1,2]);assert.equal(s.next,0);assert.ok(s.completedAt[2]);
});
test('Unknown data are not zero and no unavailable mission can be started',()=>{const s=expeditionSummary({team,m1:null,m2:null});const html=renderExpedition({summary:s});assert.match(html,/Gutxienez/);assert.doesNotMatch(html,/data-atlas-continue/);});
test('Reads only requested team timestamps and existing flags, no writes',async()=>{const calls=[];const db={from(table){return {select(fields){calls.push([table,fields]);return this},async eq(field,id){assert.equal(field,'team_id');assert.equal(id,team);return {data:table.includes('mission1')?[rows[4]]:rows}}}},async rpc(name){assert.ok(['mission1_class_progress_members','museum_own_mission_dates'].includes(name));return {data:[]}}};const s=await readExpedition(db,team,{mission2Open:true});assert.deepEqual(s.completedIds,[1,2]);assert.equal(calls.length,4);});

test('Third stamp requires six own confirmed exercises and the original server timestamp',()=>{
 const m3=Array.from({length:6},(_,i)=>({team_id:team,exercise:i+1,completed_at:stamp})),final='2026-11-29T20:00:00.123Z';
 const dates=[{mission_id:3,completed_at:final}];
 const input={team,m1:[rows[4]],m2:rows,m3,missionDates:dates,mission3Open:true};
 const s=expeditionSummary(input);assert.deepEqual(s.completedIds,[1,2,3]);assert.equal(s.completedAt[3],final);assert.equal(s.next,0);
 const html=renderExpedition({summary:s,layout:'photo'});assert.match(html,/atlas-book-spread/);assert.match(html,/16 \/ 16/);assert.match(html,/6 \/ 6 ariketa/);assert.match(html,/2026-11-29T20:00:00.123Z/);assert.equal((html.match(/<li class="mp-slot atlas-seal mp-earned/g)||[]).length,3);
 for(const d of [{...input,m3:m3.slice(0,5)},{...input,m3:[...m3.slice(0,5),{...m3[5],team_id:'other'}]},{...input,missionDates:[]}])assert.ok(!expeditionSummary(d).completedIds.includes(3));
 const active=expeditionSummary({...input,m3:m3.slice(0,4),missionDates:[]});assert.equal(active.next,3);assert.match(renderExpedition({summary:active,layout:'photo'}),/data-atlas-continue="3" data-atlas-step="5"/);
 assert.equal(expeditionSummary({...input,m3:[],missionDates:[],mission3Open:false}).next,0);
});

test('Fourth stamp requires six official exercises and mission timestamp; resume is gated',()=>{const m3=Array.from({length:6},(_,i)=>({team_id:team,exercise:i+1,completed_at:stamp})),m4=m3.map(r=>({...r})),dates=[{mission_id:3,completed_at:stamp},{mission_id:4,completed_at:stamp}];const input={team,m1:[rows[4]],m2:rows,m3,m4,missionDates:dates,mission4Open:true};const s=expeditionSummary(input);assert.deepEqual(s.completedIds,[1,2,3,4]);assert.match(renderExpedition({summary:s}),/22 \/ 22/);const partial=expeditionSummary({...input,m4:m4.slice(0,2),missionDates:dates.slice(0,1)});assert.equal(partial.next,4);assert.match(renderExpedition({summary:partial}),/data-atlas-continue="4" data-atlas-step="3"/);assert.equal(expeditionSummary({...input,m4:m4.slice(0,2),mission4Open:false}).next,0);});

test('Exceptional M4 access preserves incomplete previous missions and earns only its own dated seal',()=>{const m4=Array.from({length:6},(_,i)=>({team_id:team,exercise:i+1,completed_at:stamp}));const input={team,m1:[],m2:[],m3:[],m4:m4.slice(0,2),missionDates:[],mission4Open:true};const s=expeditionSummary(input);assert.equal(s.next,4);assert.deepEqual(s.completedIds,[]);assert.match(renderExpedition({summary:s}),/data-atlas-continue="4" data-atlas-step="3"/);const done=expeditionSummary({...input,m4,missionDates:[{mission_id:4,completed_at:stamp}]});assert.deepEqual(done.completedIds,[4]);assert.equal(done.completedAt[4],new Date(stamp).toISOString());assert.notEqual(done.next,4);});
