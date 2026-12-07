import test from "node:test";import assert from "node:assert/strict";import {insideBosnia,verify,ready,emptyState} from "../js/ww1-bosnia-logic.mjs";test("PDF 54–56: correct location and answers",()=>{const r={point:{x:220,y:280},empire:"austria",event:"anexioa"};assert.equal(verify(r),true);for(const p of [{x:320,y:280},{x:120,y:310},{x:250,y:180},{x:250,y:380}])assert.equal(insideBosnia(p),false);assert.equal(verify({...r,empire:"errusia"}),false);assert.equal(verify({...r,event:"maroko"}),false);assert.equal(ready(emptyState()),false)});
import {readFileSync} from "node:fs";
import {BOSNIA,MAP_RECT} from "../js/ww1-bosnia-logic.mjs";
test("Euskarazko mapa: jatorrizko hautaketa-eremuarekin bat dator",()=>{
 const svg=readFileSync(new URL("../assets/ww1-bolbora/1908/ekialdeko-auzia-mapa-eu.svg",import.meta.url),"utf8");
 const preview=readFileSync(new URL("../js/ww1-bosnia-preview.mjs",import.meta.url),"utf8");
 assert.ok(svg.includes('viewBox="0 0 '+MAP_RECT[2]+' '+MAP_RECT[3]+'"'));
 assert.equal(svg.match(/id="bosnia"[^>]*points="([^"]+)"/)[1],BOSNIA.map(([x,y])=>x/2+","+y/2).join(" "));
 for(const name of ["EKIALDEKO AUZIA","IKURRAK","Itsaso Beltza","GREZIA","ERRUMANIA","BULGARIA"])assert.ok(svg.includes(name));
 assert.doesNotMatch(svg,/LA CUESTI[ÓO]N DE ORIENTE|MAR NEGRO|IMPERIO RUSO/);
 assert.ok(preview.includes("backgroundImage:")&&preview.includes("enlarged.src=mapArtwork"));
});
