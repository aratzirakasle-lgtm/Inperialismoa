import test from "node:test";import assert from "node:assert/strict";
import {emptyProtectorates,cleanProtectorates,readyProtectorates,checkProtectorates} from "../js/ww1-crisis-protectorates.mjs";
test("slide 55 map: northern and largest protectorates",()=>{
 assert.equal(readyProtectorates(emptyProtectorates()),false);
 assert.equal(checkProtectorates({iparra:"espainiarra",hedadura:"frantsesa"}),true);
 assert.equal(checkProtectorates({iparra:"frantsesa",hedadura:"frantsesa"}),false);
 assert.equal(checkProtectorates({iparra:"espainiarra",hedadura:"espainiarra"}),false);
 assert.deepEqual(cleanProtectorates({iparra:"invalid",hedadura:"frantsesa"}),{iparra:"",hedadura:"frantsesa"});
});
