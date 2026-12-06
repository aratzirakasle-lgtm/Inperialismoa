import test from "node:test";
import assert from "node:assert/strict";
import {CARDS,emptySlots,cleanSlots,moveCard,readyToVerify,verifyAlbum} from "../js/ww1-album-logic.mjs";
const correct=["bateratzea","industria","lehia","gerra","lurraldeak","errebantxismoa"];
test("the approved six cards are unique and incomplete boards cannot pass",()=>{
 assert.equal(CARDS.length,6);assert.equal(new Set(CARDS.map(c=>c.id)).size,6);
 assert.equal(readyToVerify(emptySlots()),false);
 assert.equal(verifyAlbum(correct.slice(0,5)),false);
 assert.equal(verifyAlbum(["bateratzea","industria","lehia","gerra","gerra","errebantxismoa"]),false);
});
test("group membership not arbitrary row order determines correctness",()=>{
 assert.equal(verifyAlbum(correct),true);
 assert.equal(verifyAlbum(["lehia","bateratzea","industria","errebantxismoa","gerra","lurraldeak"]),true);
 assert.equal(verifyAlbum(["gerra","industria","lehia","bateratzea","lurraldeak","errebantxismoa"]),false);
});
test("moving cards swaps slots, returns replaced cards to the deck and prevents duplicate IDs",()=>{
 let s=moveCard(emptySlots(),"industria",0);
 s=moveCard(s,"bateratzea",1);s=moveCard(s,"industria",1);
 assert.deepEqual(s.slice(0,2),["bateratzea","industria"]);
 s=moveCard(s,"lehia",0);assert.deepEqual(s.slice(0,2),["lehia","industria"]);
 s=moveCard(s,"industria",-1);assert.equal(s[1],null);
 assert.deepEqual(moveCard(s,"unknown",0),s);assert.deepEqual(moveCard(s,"lehia",7),s);
 assert.deepEqual(cleanSlots(["lehia","lehia","unknown"]),["lehia",null,null,null,null,null]);
});
