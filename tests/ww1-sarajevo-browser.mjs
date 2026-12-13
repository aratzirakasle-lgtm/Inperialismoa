import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const BASE=process.env.SMOKE_BASE_URL||"http://127.0.0.1:8765/";
const browser=await chromium.launch({headless:true,channel:process.env.SMOKE_USE_CHROME==="1"?"chrome":undefined,args:["--no-sandbox"]});
try{
 const page=await browser.newPage({viewport:{width:1672,height:1000}});
 const errors=[];page.on("pageerror",e=>errors.push(String(e)));
 // Prefer the actual atlas; use a transparent, deterministic fixture if it has not yet been uploaded.
 await page.route("**/assets/sarajevo-ilustrazioak.png",async route=>{
  const response=await route.fetch();
  if(response.ok()){await route.fulfill({response});return}
  const circles=Array.from({length:16},(_,i)=>'<circle cx="'+((i%4)*300+150)+'" cy="'+(Math.floor(i/4)*300+150)+'" r="115" fill="hsl('+(i*21)+',70%,45%)"/>').join("");
  await route.fulfill({status:200,contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200">'+circles+'</svg>'});
 });
 await page.goto(new URL("sarajevoko-telegrama.html",BASE).href);
 const fields=page.locator("[data-sarajevo-question]"),menu=page.locator(".sj-menu"),check=page.locator("[data-sarajevo-verify]");
 await fields.first().waitFor();await page.waitForFunction(()=>!document.querySelector("[data-sarajevo-question]").disabled);
 assert.equal(await fields.count(),4);assert.equal(await page.locator(".sj-stage").getAttribute("data-sarajevo-illustrations"),"original");assert.equal(await menu.isVisible(),false);assert.equal(await check.isDisabled(),true);
 assert.equal(await page.locator(".sj-art").evaluate(n=>n.naturalWidth),1672);
 await mkdir("test-output",{recursive:true});await page.screenshot({path:"test-output/ww1-sarajevo-start.png"});
 async function select(q,id){
  await page.locator('[data-sarajevo-question="'+q+'"]').click();
  assert.equal(await menu.isVisible(),true);assert.equal(await menu.locator("button").count(),4);
  assert.deepEqual(await menu.locator(".sj-letter").allTextContents(),["A)","B)","C)","D)"]);assert.equal(await menu.locator("img").count(),4);
  await page.waitForFunction(()=>[...document.querySelectorAll(".sj-menu img")].every(i=>i.complete&&i.naturalWidth===300&&i.naturalHeight===300));
  assert.ok(await menu.locator("button").evaluateAll(nodes=>nodes.every(n=>n.scrollHeight<=n.clientHeight+1&&n.scrollWidth<=n.clientWidth+1)));
  const transparent=await menu.locator("img").evaluateAll(images=>images.every(im=>{if(!im.complete||!im.naturalWidth)return false;const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext("2d");g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data;return d.some((v,i)=>i%4===3&&v===0)}));
  if(!transparent){await page.waitForFunction(()=>[...document.querySelectorAll(".sj-menu img")].every(i=>i.complete&&i.naturalWidth));assert.ok(await menu.locator("img").evaluateAll(images=>images.every(im=>{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext("2d");g.drawImage(im,0,0);return g.getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v===0)})))}
  await menu.locator('[data-sarajevo-option="'+id+'"]').click();assert.equal(await menu.isVisible(),false);
 }
 await fields.first().click();await page.screenshot({path:"test-output/ww1-sarajevo-dropdown.png"});await page.keyboard.press("Escape");assert.equal(await menu.isVisible(),false);
 await select("victims","bikotea");await select("city","paris");await select("author","princip");await select("effect","tentsioa");assert.equal(await check.isEnabled(),true);
 await check.click();assert.match(await page.locator(".wr-status").innerText(),/Berrikusi erantzun guztiak/);
 assert.equal(await page.locator(".sj-stage [aria-invalid=true], .sj-stage [data-result], .sj-stage .wrong, .sj-stage .incorrect").count(),0);
 assert.equal(await fields.first().isEnabled(),true);
 await select("city","sarajevo");await check.click();assert.match(await page.locator(".wr-status").innerText(),/Bikain/);assert.equal(await fields.first().isDisabled(),true);
 await page.screenshot({path:"test-output/ww1-sarajevo-complete.png"});
 await page.locator("[data-sarajevo-reset]").click();assert.equal(await fields.first().isEnabled(),true);assert.equal(await check.isDisabled(),true);
 // Preview navigation from reflection to Sarajevo and back without recording progress.
 await page.goto(new URL("azken-hausnarketa.html",BASE).href);
 await page.locator("[data-reflection-next]").click();await page.locator("[data-sarajevo-question]").first().waitFor();
 assert.equal(await page.evaluate(()=>Object.keys(sessionStorage).filter(k=>k.includes(":sarajevo:")).length),0);
 await page.keyboard.press("Escape");
 await page.locator("[data-reflection-slot]").first().waitFor();assert.deepEqual(errors,[]);
 // Exercise 1 controller must not intercept Escape from nested screens.
 await page.evaluate(async()=>{
  const host=document.getElementById("world-screen");host.replaceChildren();
  const {openWarAlbum}=await import("./js/ww1-album-ui.mjs");
  openWarAlbum(host,{preview:true});
 });
 const first=page.locator(".ww1-album");
 await page.waitForFunction(()=>!document.querySelector("[data-source]").disabled);
 assert.match(await first.locator(".wr-status").innerText(),/0\/7/);
 const source=first.locator('[data-source="bateratzea"]');
 const target=first.locator('[data-kind="chrono"][data-target="0"]');
 await source.click();await target.click();assert.match(await first.locator(".wr-status").innerText(),/1\/7/);
 await target.focus();await page.keyboard.press("Delete");assert.match(await first.locator(".wr-status").innerText(),/0\/7/);
 await source.click();await target.click();
 await first.locator('[data-next-exercise="2"]').click();
 await first.locator('[data-next-exercise="3"]').click();
 await first.getByRole("button",{name:"2. ariketara itzuli",exact:true}).focus();
 await page.keyboard.press("Escape");
 assert.match(await first.getAttribute("aria-label"),/^2\. ariketa/);
 await first.getByRole("button",{name:"1. ariketara itzuli",exact:true}).focus();
 await page.keyboard.press("Escape");
 assert.match(await first.getAttribute("aria-label"),/^1\. ariketa/);
 assert.match(await first.locator(".wr-status").innerText(),/1\/7/);
 await page.keyboard.press("Escape");await first.waitFor({state:"detached"});
 assert.deepEqual(errors,[]);
 // Resume directly from exercise 2 using a verified draft, not a navigation flag.
 await page.evaluate(async()=>{
  const {ANSWERS}=await import("./js/ww1-research-logic.mjs");
  const {openWarAlbum}=await import("./js/ww1-album-ui.mjs");
  const host=document.getElementById("world-screen"),scope="test-student:test-team";
  localStorage.setItem("inperialismoa:ww1:research:v1:"+scope,JSON.stringify({state:ANSWERS,passed:true}));
  openWarAlbum(host,{scope});
 });
 assert.match(await first.getAttribute("aria-label"),/^2\. ariketa/);
 await first.getByRole("button",{name:"1. ariketara itzuli",exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('[data-next-exercise="2"]')?.hidden===false);
 assert.match(await first.locator(".wr-status").innerText(),/gaindituta/);
 page.once("dialog",dialog=>dialog.dismiss());
 await first.locator("[data-reset]").click();
 assert.match(await first.locator(".wr-status").innerText(),/gaindituta/);
 await page.keyboard.press("Escape");await first.waitFor({state:"detached"});
 await page.evaluate(async()=>{
  const {openWarAlbum}=await import("./js/ww1-album-ui.mjs");
  openWarAlbum(document.getElementById("world-screen"),{scope:"other-student:test-team"});
 });
 assert.match(await first.getAttribute("aria-label"),/^1\. ariketa/);
 await page.waitForFunction(()=>!document.querySelector("[data-source]").disabled);
 assert.match(await first.locator(".wr-status").innerText(),/0\/7/);
 await page.keyboard.press("Escape");await first.waitFor({state:"detached"});
 assert.deepEqual(errors,[]);
 // Resume from a completed prefix; the last two exercises are solved through real controls.
 await page.evaluate(async()=>{
  const {ANSWERS}=await import("./js/ww1-research-logic.mjs");
  const {ANSWER}=await import("./js/ww1-reflection-logic.mjs");
  const {TREATIES}=await import("./js/ww1-alliance-chronology-logic.mjs");
  const {QUESTIONS}=await import("./js/ww1-sarajevo-logic.mjs");
  const {openWarAlbum}=await import("./js/ww1-album-ui.mjs");
  const scope="final-student:final-team",v=state=>({state,passed:true});
  const drafts={
   "research:v1:":v(ANSWERS),
   "diplomazia:v1:":v({realpolitik:["oreka","isolatu","balkanak"],weltpolitik:["koloniak","nagusitasuna","oldarkorra"],dates:["tronua","dimisioa"]}),
   "aliantzak:v1:":v({aliantza:["alemania","austria","italia"],entente:["britainia","frantzia","errusia"]}),
   "aliantzen-sorrera:v1:":v(TREATIES.map(t=>t.id)),
   "bolbora:1906:v1:":{...v({actor:"gilen",action:"independentzia",event:"algeciras",placed:true}),extraPassed:true,extra:{iparra:"espainiarra",hedadura:"frantsesa"}},
   "bolbora:1908:v1:":{...v({point:{x:220,y:280},empire:"austria",event:"anexioa"}),mapVersion:1},
   "bolbora:1913:v1:":{passed:true,visited:true,position:100,selected:{7:"liga",9:"otomandar"},mapPoint:{x:930,y:420}},
   "bolbora:reflection:v2:":v(ANSWER),
   "sarajevo:reading:v1:":v(Object.fromEntries(QUESTIONS.map(q=>[q.id,q.answer]))),
   "sarajevo:chronology:v1:":{passed:true,answers:[]},
   "mobilization:v1:":{phase:3,passed1:true,passed2:true,one:{},two:{}}
  };
  for(const [key,value] of Object.entries(drafts))localStorage.setItem("inperialismoa:ww1:"+key+scope,JSON.stringify(value));
  window.__ww1RegistrationCalls=0;
  window.__openFinalMission=()=>openWarAlbum(document.getElementById("world-screen"),{scope,onComplete:async()=>{window.__ww1RegistrationCalls++;if(window.__ww1RegistrationCalls===1)throw Error("simulated offline");return "2026-12-09T12:00:00Z"}});
  window.__openFinalMission();
 });
 const chrono=page.frameLocator(".sj-chronology-frame");
 await chrono.locator('#stage[data-ready="true"]').waitFor();
 assert.equal(await chrono.locator("#next-exercise").isVisible(),false,"A forged passed flag does not unlock exercise 6");
 const dates=["1914-06-28","1914-07-23","1914-07-28","1914-07-30","1914-08-01","1914-08-03"];
 const ids=["atentatua","ultimatuma","serbia","errusia","alemania","frantzia"];
 for(let i=0;i<ids.length;i++){await chrono.locator('input[name="'+ids[i]+'-date"]').fill(dates[i]);await chrono.locator('input[name="'+ids[i]+'-rank"]').fill(String(i+1))}
 await chrono.locator('input[name="atentatua-rank"]').fill("2");
 await chrono.locator(".verify").click();assert.match(await chrono.locator("#status").innerText(),/Berrikusi erantzun guztiak/);
 assert.equal(await chrono.locator("#next-exercise").isVisible(),false);
 await chrono.locator('input[name="atentatua-rank"]').fill("1");
 await chrono.locator(".verify").click();await chrono.locator("#next-exercise").click();
 const mob=page.frameLocator(".sj-mobilization-frame");
 await mob.locator('#stage[data-ready="true"][data-phase="1"]').waitFor();
 assert.equal(await mob.locator("#next").isVisible(),false,"Invalid restored final draft cannot skip the activities");
 async function putPairs(pairs){for(const [id,dest] of pairs){await mob.locator('[data-key="s-'+id+'"]').click();await mob.locator('[data-key="t-'+dest+'"]').click()}}
 await putPairs([["uk-war","uk"],["be-inv","be"],["fr-mob","fr"],["de-mob","de"],["ult","ru"]]);
 await mob.locator('[data-key="verify"]').click();await mob.locator("#next").click();
 await mob.locator('#stage[data-ready="true"][data-phase="2"]').waitFor();
 await putPairs([["ru","ai1"],["uk","ai2"],["rs","ai3"],["it","al1"],["us","al2"],["de","ci1"],["ah","ci2"],["ot","cl1"],["bg","cl2"]]);
 await mob.locator('[data-key="verify"]').click();await mob.locator("#next").click();
 await mob.locator('#stage[data-ready="true"][data-phase="3"]').waitFor();
 await mob.locator("#register").waitFor({state:"visible"});
 assert.match(await mob.locator("#status").innerText(),/Erregistroa ez da baieztatu/);
 await mob.locator("#register").click();await page.waitForFunction(()=>document.querySelector(".sj-mobilization-frame")?.contentDocument?.getElementById("status")?.textContent.includes("Zigilu ofiziala gordeta"));
 assert.equal(await page.evaluate(()=>window.__ww1RegistrationCalls),2);
 await mob.locator("#exit").click();await first.waitFor({state:"detached"});
 await page.evaluate(()=>window.__openFinalMission());
 await mob.locator('#stage[data-ready="true"][data-phase="3"]').waitFor();
 await page.waitForFunction(()=>document.querySelector(".sj-mobilization-frame")?.contentDocument?.getElementById("status")?.textContent.includes("Zigilu ofiziala gordeta"));
 assert.equal(await page.evaluate(()=>window.__ww1RegistrationCalls),3);
 await mob.locator("#exit").click();await first.waitFor({state:"detached"});
 assert.deepEqual(errors,[]);
 console.log("WW1: verified resume, invalid draft gates, final controls and registration retry OK");
 console.log("WW1: browser controls, validation, reset, nested navigation and keyboard OK");
}finally{await browser.close()}
