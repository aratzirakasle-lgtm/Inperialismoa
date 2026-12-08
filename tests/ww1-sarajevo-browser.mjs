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
 await check.click();assert.match(await page.locator(".wr-status").innerText(),/ez da zuzena/);
 await select("city","sarajevo");await check.click();assert.match(await page.locator(".wr-status").innerText(),/Bikain/);assert.equal(await fields.first().isDisabled(),true);
 await page.screenshot({path:"test-output/ww1-sarajevo-complete.png"});
 await page.locator("[data-sarajevo-reset]").click();assert.equal(await fields.first().isEnabled(),true);assert.equal(await check.isDisabled(),true);
 // Preview navigation from reflection to Sarajevo and back without recording progress.
 await page.goto(new URL("azken-hausnarketa.html",BASE).href);
 await page.locator("[data-reflection-next]").click();await page.locator("[data-sarajevo-question]").first().waitFor();
 assert.equal(await page.evaluate(()=>Object.keys(sessionStorage).filter(k=>k.includes(":sarajevo:")).length),0);
 await page.getByRole("button",{name:"4. ariketara itzuli",exact:true}).click();
 await page.locator("[data-reflection-slot]").first().waitFor();assert.deepEqual(errors,[]);
 console.log("Sarajevoko telegrama: browser controls, transparency, validation, reset, navigation OK");
}finally{await browser.close()}
