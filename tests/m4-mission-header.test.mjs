import test from 'node:test';
import assert from 'node:assert/strict';
import {M4_EXERCISES,readMission4Progress,changeMission4Progress,mission4State} from '../js/m4-mission-header.mjs';
function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}}
test('three official exercise links',()=>{assert.deepEqual(M4_EXERCISES.map(e=>e.number),[1,2,3]);assert.equal(M4_EXERCISES[1].title,'Inperioaren balantza')});
test('completion accumulates by teacher and survives navigation',()=>{const store=memory();changeMission4Progress(store,'a',1,true);changeMission4Progress(store,'a',2,true);assert.deepEqual([...readMission4Progress(store,'a')],[1,2]);assert.equal(readMission4Progress(store,'b').size,0);assert.deepEqual(mission4State(2,2,readMission4Progress(store,'a')),{current:true,complete:true});changeMission4Progress(store,'a',1,false);assert.deepEqual([...readMission4Progress(store,'a')],[2])});
test('invalid saved values ignored',()=>{const store=memory();store.setItem('m4-preview-completion-v1:a','[1,1,7,"2",null]');assert.deepEqual([...readMission4Progress(store,'a')],[1]);store.setItem('m4-preview-completion-v1:a','{}');assert.equal(readMission4Progress(store,'a').size,0)});
