import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/m3-cinema.mjs';
import {cinemaDraft,restoreCinemaDraft} from '../js/m3-cinema-draft.mjs';
import {itineraryState} from '../js/m3-itinerary.mjs';
const key={t_a_sender:'ru',t_a_siberia:'siberia',t_a_direction:'himalaya-india',t_a_china:'china',t_b_sender:'us',t_b_occupation:'philippines-puerto-rico',t_b_cuba:'control',t_b_war:'war-1898',t_c_sender:'jp',t_c_annex:'formosa-korea',t_c_manchuria:'manchuria',t_c_rivals:'china-russia'};
test('all twelve decisions and watched scenes roundtrip in order',()=>{
 const s=M.createCinema();
 for(const f of M.FILMS){M.selectFilm(s,f.id);M.markIntroSeen(s,f.id);for(const [i,q] of f.fields.entries()){M.configure(s,q.id,key[q.id]);M.markPreviewSeen(s,q.id,key[q.id]);assert.equal(i?M.checkFilm(s,f.id,true):M.checkIdentity(s,f.id,true),true);}}
 const d=cinemaDraft(s),r=restoreCinemaDraft(M.createCinema(),d,true);
 assert.equal(Object.keys(d).length,39);assert.equal(M.finished(r),true);assert.equal(r.active,'c');assert.deepEqual(cinemaDraft(r),d);
});
test('rejected identity and unwatched scene never unlock later fields',()=>{
 const d={intro_a:true,answer_t_a_sender:'jp',watched_t_a_sender:'jp',result_t_a_sender:'wrong',answer_t_a_siberia:'siberia',intro_b:true};
 const r=restoreCinemaDraft(M.createCinema(),d,true);assert.equal(r.results.t_a_sender,'wrong');assert.equal(r.answers.t_a_siberia,undefined);assert.equal(M.available(r,'b'),false);
 const p=restoreCinemaDraft(M.createCinema(),{intro_a:true,answer_t_a_sender:'ru',result_t_a_sender:'right'},true);assert.equal(p.results.t_a_sender,undefined);assert.equal(M.currentField(p).id,'t_a_sender');
});
test('selected option and viewing progress survive without falsely confirming',()=>{
 const s=M.createCinema();M.markIntroSeen(s,'a');M.configure(s,'t_a_sender','ru');M.markPreviewSeen(s,'t_a_sender','ru');
 const d=cinemaDraft(s);const r=restoreCinemaDraft(M.createCinema(),d);assert.deepEqual(cinemaDraft(r),d);assert.equal(M.readyToCheck(r,M.FILMS[0],true),true);assert.equal(M.available(r,'b'),false);
});
test('fifth room requires server-confirmed four rooms, sixth stays unavailable',()=>{
 const o={integratedThrough:5,atlasDone:true,enigmaDone:true,cinemaAvailable:true,cinemaDone:true};
 assert.equal(itineraryState(5,true,true,false,o).rooms[4].available,true);assert.equal(itineraryState(5,true,true,false,o).count,5);
 assert.equal(itineraryState(4,true,true,false,{...o,enigmaDone:false}).rooms[4].available,false);assert.equal(itineraryState(5,true,true,false,o).rooms[5].available,false);
});
