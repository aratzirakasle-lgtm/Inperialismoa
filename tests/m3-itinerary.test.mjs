import test from 'node:test';import assert from 'node:assert/strict';import {itineraryState,itineraryMarkup} from '../js/m3-itinerary.mjs';
test('current exercise is distinct from verified progress',()=>{for(const [current,berlin,fachoda,direct,count] of [[1,false,false,false,0],[2,true,false,false,1],[2,false,false,true,0],[2,true,true,false,2],[1,true,true,false,2]]){const s=itineraryState(current,berlin,fachoda,direct);assert.equal(s.count,count);assert.equal(s.rooms.filter(r=>r.current).length,1);assert.equal(s.rooms[current-1].current,true);assert.equal(s.rooms.slice(2).every(r=>!r.available),true);}assert.equal(itineraryState(1,false,false).rooms[1].available,false);assert.equal(itineraryState(1,true,false).rooms[1].available,true);assert.equal(itineraryState(1,false,false,true).rooms[1].available,true);assert.match(itineraryMarkup(2,true,false),/aria-current="step"/);});

test('atlas availability and seal are separate from earlier rooms',()=>{const o={atlasAvailable:true};assert.equal(itineraryState(1,false,false,false,o).rooms[2].available,false);assert.equal(itineraryState(1,true,true,false,o).rooms[2].available,true);assert.equal(itineraryState(3,false,false,true,o).rooms[2].available,true);assert.equal(itineraryState(3,false,false,true,o).count,0);assert.equal(itineraryState(3,true,true,false,{...o,atlasDone:true}).count,3);});

test('enigma scenery preview is teacher-only and never counts as completed',()=>{const opts={atlasAvailable:true,atlasDone:true,enigmaPreview:true};assert.equal(itineraryState(4,true,true,true,opts).rooms[3].available,true);assert.equal(itineraryState(4,true,true,true,opts).rooms[3].current,true);assert.equal(itineraryState(4,true,true,true,opts).count,3);assert.equal(itineraryState(1,true,true,false,opts).rooms[3].available,false);assert.equal(itineraryState(1,true,true,true,{}).rooms[3].available,false);});

test('teacher enigma completion appears only when verified',()=>{assert.equal(itineraryState(4,true,true,true,{atlasAvailable:true,atlasDone:true,enigmaPreview:true,enigmaDone:true}).count,4);});

test('the guided route requires consecutive seals and ignores preview shortcuts',()=>{
  const preview={guided:true,atlasAvailable:true,enigmaPreview:true,cinemaPreview:true,juryAvailable:true};
  const unlocked=state=>state.rooms.filter(room=>room.available).map(room=>room.id);
  assert.deepEqual(unlocked(itineraryState(1,false,false,true,preview)),[1]);
  assert.deepEqual(unlocked(itineraryState(4,true,true,true,{...preview,atlasDone:true})),[1,2,3,4]);
  assert.deepEqual(unlocked(itineraryState(5,true,true,true,{...preview,atlasDone:true,enigmaDone:true})),[1,2,3,4,5]);
  const outOfOrder=itineraryState(2,true,false,true,{...preview,atlasDone:true,enigmaDone:true,cinemaDone:true,juryDone:true});
  assert.deepEqual(unlocked(outOfOrder),[1,2]);
  assert.equal(outOfOrder.rooms[5].complete,false);
});

test('the sixth medallion counts only a guided verdict with five sealed prerequisites',()=>{
  const stages={atlasAvailable:true,enigmaPreview:true,cinemaPreview:true,atlasDone:true,enigmaDone:true,cinemaDone:true,juryAvailable:true};
  assert.equal(itineraryState(6,true,true,true,{...stages,guided:true}).count,5);
  assert.equal(itineraryState(6,true,true,true,{...stages,guided:true,juryDone:true}).count,6);
  assert.equal(itineraryState(6,true,true,true,{...stages,juryDone:true}).count,5);
});
