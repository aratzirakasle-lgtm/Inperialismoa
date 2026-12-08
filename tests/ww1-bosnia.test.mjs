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

import {ILLUSTRATED_BOSNIA,ILLUSTRATED_MAP_RECT,restoreMapState} from "../js/ww1-bosnia-logic.mjs";
test("Illustrated map: correct normalized coordinates and legacy fallback",()=>{
 const old={point:{x:220,y:280},empire:"austria",event:"anexioa"};
 const current={point:{x:257,y:386},empire:"austria",event:"anexioa"};
 assert.equal(verify(old),true);assert.equal(verify(current,ILLUSTRATED_BOSNIA),true);
 for(const point of [{x:360,y:410},{x:120,y:310},{x:250,y:180},{x:420,y:550}])assert.equal(insideBosnia(point,ILLUSTRATED_BOSNIA),false);
 assert.equal(restoreMapState({state:old,passed:true},2).passed,true);
 assert.equal(restoreMapState({state:current,passed:true,mapVersion:2},1).passed,true);
 assert.equal(restoreMapState({state:old,passed:false},2).state.point,null);
 assert.ok(Math.abs(ILLUSTRATED_MAP_RECT[2]/ILLUSTRATED_MAP_RECT[3]-1.5)<1e-8);
});

import {mapPoint} from "../js/ww1-bosnia-logic.mjs";
test("All of illustrated Bosnia including its printed boundary is selectable at any scale",()=>{
 for(const [x,y] of ILLUSTRATED_BOSNIA)assert.equal(insideBosnia({x,y},ILLUSTRATED_BOSNIA),true);
 for(const [x,y] of [[215,350],[257,386],[304,410],[250,443],[200,377],[280,366]]){
  assert.equal(insideBosnia({x,y},ILLUSTRATED_BOSNIA),true);
  for(const rect of [{left:100,top:200,width:320,height:213},{left:10,top:30,width:960,height:640}]){
   const point=mapPoint(rect.left+x/896*rect.width,rect.top+y/790*rect.height,rect);
   assert.equal(insideBosnia(point,ILLUSTRATED_BOSNIA),true);
  }
 }
 for(const [x,y] of [[360,410],[150,390],[250,490],[250,280]])assert.equal(insideBosnia({x,y},ILLUSTRATED_BOSNIA),false);
});
