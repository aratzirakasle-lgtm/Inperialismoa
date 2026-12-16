import {chromium} from "playwright";
import {execFileSync} from "node:child_process";
import {randomUUID} from "node:crypto";
import {mkdirSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY,DB_URL}=process.env;
for(const url of [API_URL,DB_URL])assert.equal(new URL(url).hostname,"127.0.0.1");
const sql=s=>execFileSync("psql",[DB_URL,"-XAt","-v","ON_ERROR_STOP=1"],{input:s,encoding:"utf8"}).trim();
async function account(){
 const team=randomUUID(),email=team+"@example.org",password=randomUUID();
 const r=await fetch(API_URL+"/auth/v1/admin/users",{method:"POST",headers:{apikey:SERVICE_ROLE_KEY,Authorization:"Bearer "+SERVICE_ROLE_KEY,"Content-Type":"application/json"},body:JSON.stringify({email,password,email_confirm:true})});
 assert.equal(r.status,200);const {id}=await r.json();assert.match(id,/^[a-f0-9-]{36}$/);
 sql(`insert into public.teams values('${team}');insert into fixture.members values('${id}','${team}');`);
 return {team,email,password};
}
mkdirSync("evidence",{recursive:true});

import {spawn} from "node:child_process";
const origin="http://127.0.0.1:8081";
const server=spawn("python3",["-m","http.server","8081","--bind","127.0.0.1"],{stdio:"ignore"});
const browser=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage","--renderer-process-limit=4"]});
writeFileSync("qa-login.html",`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><input name=email><input type=password name=password><button>Sartu</button></form>
<script type=module>
import {showWorldScreen} from "./js/world-selector.mjs";
import {mission1Session} from "./js/ww1-m1-session.mjs";
const headers={apikey:"${ANON_KEY}","Content-Type":"application/json"};
async function post(path,data){
 const r=await fetch("${API_URL}"+path,{method:"POST",headers,body:JSON.stringify(data)});
 if(!r.ok)throw Error(path+" "+r.status);
 return r.json();
}
document.querySelector("form").onsubmit=async e=>{
 e.preventDefault();
 const login=await post("/auth/v1/token?grant_type=password",Object.fromEntries(new FormData(e.target)));
 headers.Authorization="Bearer "+login.access_token;
 const scope=login.user.id+":"+await post("/rest/v1/rpc/my_team",{});
 const session=mission1Session(()=>scope,async(name,args)=>({data:await post("/rest/v1/rpc/"+name,args)}));
 e.target.remove();
 showWorldScreen("selector",{war:()=>showWorldScreen("war",{warDraftScope:scope,...session})});
};
</script>`);
const attr=(k,v)=>v===undefined?'[data-'+k+']':'[data-'+k+'="'+v+'"]';
async function run(profile,barrier,shared){
 const user=await account();
 let ctx=shared,page,root,step=0,sealRequested=false;
 const classroom=profile.startsWith("class-");
 const count=()=>sql("select count(*) from ww1_mission_completions where mission_id=1 and team_id='"+user.team+"'");
 const tab=profile==="tablet",keyboard=profile==="keyboard";
 const locator=s=>root.locator(s);
 async function focus(s){
  const el=locator(s);await el.waitFor();
  for(let i=0;i<80;i++){
   if(await el.evaluate(e=>e===e.ownerDocument.activeElement))return;
   await page.keyboard.press("Tab");
  }
  throw Error("Unreachable with Tab "+s);
 }
 async function hit(s,pos){
  if(keyboard){await focus(s);await page.keyboard.press("Enter")}
  else await locator(s)[tab?"tap":"click"]({position:pos});
 }
 const act=(k,v)=>hit(attr(k,v));
 async function login(){
  if(!ctx)ctx=await browser.newContext({viewport:tab?{width:1024,height:768}:{width:1366,height:768},deviceScaleFactor:classroom?0.5:1,hasTouch:tab,isMobile:tab,reducedMotion:"reduce"});
  if(!page){
   page=await ctx.newPage();page.setDefaultTimeout(classroom?90000:30000);
   page.on("request",r=>{if(r.url().includes("ww1-m1-e6-03.png"))sealRequested=true});
   page.on("pageerror",e=>console.log(profile,"pageerror",e.message.slice(0,200)));
  }
  root=page;
  if(page.url()===origin+"/qa-login.html")await page.reload();else await page.goto(origin+"/qa-login.html");
  for(const name of ["email","password"]){
   if(keyboard){await focus("[name="+name+"]");await page.keyboard.type(user[name])}
   else await locator("[name="+name+"]").fill(user[name]);
  }
  await hit("form button");await hit(".world-war");await hit('[data-world-action="mission1"]:visible');
 }
 const shot=async label=>page.screenshot({path:"evidence/"+profile+"-"+label+".jpg",quality:86});
 async function change(wrong){
  const pair=async(a,b)=>{await hit(a);await hit(b)};
  const turn=async(a,b,x,y)=>{
   await act("key","t-"+a);await act("key","t-"+b);
   await pair(attr("key","s-"+x),attr("key","t-"+(wrong?b:a)));
   await pair(attr("key","s-"+y),attr("key","t-"+(wrong?a:b)));
  };
  switch(step){
   case 1:return pair(attr("kind","chrono")+attr("target",0),attr("kind","chrono")+attr("target",1));
   case 2:return pair(attr("wd-zone","realpolitik")+attr("wd-index",0),attr("wd-zone","weltpolitik")+attr("wd-index",0));
   case 3:return pair(attr("wa-group","aliantza")+attr("wa-index",0),attr("wa-group","entente")+attr("wa-index",0));
   case 4:return pair(attr("wc-target",0),attr("wc-target",1));
   case 5:return act("wb-event",wrong?"balkanak":"algeciras");
   case 6:return hit(attr("wb-extra","iparra")+attr("wb-extra-answer",wrong?"frantsesa":"espainiarra"));
   case 7:return point("wx-map",wrong?.69:257/896,386/790,[]);
   case 8:return point("balkan-territory",wrong?.1:183/414,62/192,[]);
   case 9:return pair(attr("reflection-card",wrong?"bakea":"tradizionalak"),attr("reflection-slot",0));
   case 10:return pair(attr("sarajevo-question","city"),attr("sarajevo-option",wrong?"paris":"sarajevo"));
   case 11:return locator('[name="atentatua-date"]').fill(wrong?"1/2/1914":"28/06/1914");
   case 12:return turn("uk","be","uk-war","be-inv");
   case 13:return turn("ai1","ci1","ru","de");
  }
 }
 const next=async (v,n)=>{
  step++;
  if(["errors","edit"].includes(profile)){
   await change(true);
   if(profile==="errors"){
    await hit(v);
    assert(await locator(v).isEnabled(),"wrong response accepted "+step);
    assert(!(await locator(n).isVisible()&&await locator(n).isEnabled()));
   }
   await change(false);
  }
  await hit(v);
  await locator(n).waitFor();
  if((classroom&&[3,6,9,12].includes(step))||profile==="reload"||(step===6&&["device","return"].includes(profile))){
   if(profile==="device"){
    for(let i=0;i<60;i++){
     if(sql("select answers#>>'{morocco,extraPassed}' from ww1_private.m1_drafts where team='"+user.team+"'")==="true")break;
     await page.waitForTimeout(100);
    }
    await ctx.close();ctx=null;page=null;
   }
   if(profile==="return"){await page.close();page=null}
   await login();
   if(step===11)root=page.frameLocator(".sj-chronology-frame");
   if(step>=12)root=page.frameLocator(".sj-mobilization-frame");
   return;
  }
  if(classroom&&step===13)await barrier(1);
  if(step===13&&profile==="offline"){
   assert.equal(count(),"0");assert(!sealRequested);
   await ctx.setOffline(true);
   await hit(n);await locator("#register").waitFor();
   assert.equal(count(),"0");assert(!sealRequested);
   await shot("offline");
   // Cross the original 12s deadline during a real, slower retry.
   // The retry itself stays below the parent's 10s RPC timeout.
   await page.waitForTimeout(7000);
   await page.route("**/rest/v1/rpc/ww1_complete_mission1",async route=>{
    await page.waitForTimeout(6500);
    await route.continue();
   },{times:1});
   await ctx.setOffline(false);
   return;
  }
  if(profile==="first")await shot(String(step).padStart(2,"0"));
  await hit(n);
 };
 async function place(src,dest,group,items){
  for(const [i,id] of items.entries()){
   await hit(src(id));await hit(dest(group,i));
  }
 }
 async function point(k,x,y,keys){
  if(keyboard){await focus(attr(k));for(const key of keys)await page.keyboard.press(key);await page.keyboard.press("Enter");return}
  const b=await locator(attr(k)).boundingBox();await hit(attr(k),{x:b.width*x,y:b.height*y});
 }
 try{
 await login();
 if(barrier)await barrier(0);
 for(const [g,list] of Object.entries({chrono:["bateratzea","lurraldeak","errebantxismoa","industria"],chain:["potentzia","mendekua","lehia"]}))
  await place(id=>attr("source",id),(g,i)=>attr("kind",g)+attr("target",i),g,list);
 await next(attr("verify"),attr("next-exercise",2));
 for(const [g,list] of Object.entries({realpolitik:["oreka","isolatu","balkanak"],weltpolitik:["koloniak","nagusitasuna","oldarkorra"]}))
  await place(id=>attr("wd-source",id),(g,i)=>attr("wd-zone",g)+attr("wd-index",i),g,list);
 for(const [i,id] of ["tronua","dimisioa"].entries()){await hit(attr("wd-zone","dates")+attr("wd-index",i));await act("wd-event",id)}
 await next(attr("wd-verify"),attr("next-exercise",3));
 for(const [g,list] of Object.entries({aliantza:["alemania","austria","italia"],entente:["britainia","frantzia","errusia"]}))
  await place(id=>attr("wa-country",id)+attr("wa-origin","flag"),(g,i)=>attr("wa-group",g)+attr("wa-index",i),g,list);
 await next(attr("wa-verify"),attr("next-alliance-part"));
 await place(id=>attr("wc-source",id),(_,i)=>attr("wc-target",i),null,["enperadoreak","bikoitza","hirukoitza","franko","cordiale","anglo"]);
 await next(attr("wc-verify"),attr("next-exercise",4));
 for(const [k,v] of Object.entries({actor:"gilen",action:"independentzia"})){await act("wb-choice",k);await act("wb-option",v)}
 if(profile==="first")await locator(attr("wb-drag")).dragTo(locator(attr("wb-target")));
 else await act("wb-drag");
 await act("wb-event","algeciras");
 await next(attr("wb-verify"),attr("wb-next"));
 for(const [k,v] of Object.entries({iparra:"espainiarra",hedadura:"frantsesa"}))await hit(attr("wb-extra",k)+attr("wb-extra-answer",v));
 await next(attr("wb-verify"),attr("wb-next-memory"));
 await act("wx-answer","austria");await act("wx-answer","anexioa");
 await point("wx-map",257/896,386/790,Array(6).fill("Shift+ArrowLeft"));
 await next(attr("wx-verify"),attr("bosnia-next-memory"));
 await act("balkan-answer","liga");await act("balkan-answer","otomandar");await act("balkan-end");
 await point("balkan-territory",183/414,62/192,["Shift+ArrowUp","Shift+ArrowLeft"]);
 await next(attr("balkan-verify"),attr("balkan-next"));
 await place(id=>attr("reflection-card",id),(_,i)=>attr("reflection-slot",i),null,["tradizionalak","berriak","hedapena","lehia","gerra"]);
 await next(attr("reflection-verify"),attr("reflection-next"));
 for(const [k,v] of Object.entries({victims:"bikotea",city:"sarajevo",author:"princip",effect:"tentsioa"})){await act("sarajevo-question",k);await act("sarajevo-option",v)}
 await next(attr("sarajevo-verify"),'button:has-text("Telegramen kronologia")');
 root=page.frameLocator(".sj-chronology-frame");
 for(const [i,[id,date]] of Object.entries({atentatua:"28/6/1914",ultimatuma:"23.07.1914",serbia:"1914-07-28",errusia:"30 7 1914",alemania:"1-8-14",frantzia:"1914/8/3"}).entries()){
  for(const [k,v] of [["rank",String(i+1)],["date",date]]){
   const s='input[name="'+id+'-'+k+'"]';
   if(keyboard){await focus(s);await page.keyboard.type(v)}else await locator(s).fill(v);
  }
 }
 await next(".verify","#next-exercise");
 root=page.frameLocator(".sj-mobilization-frame");
 for(const answers of [{uk:"uk-war",be:"be-inv",fr:"fr-mob",de:"de-mob",ru:"ult"},{ai1:"ru",ai2:"uk",ai3:"rs",al1:"it",al2:"us",ci1:"de",ci2:"ah",cl1:"ot",cl2:"bg"}]){
  for(const [k,v] of Object.entries(answers)){await act("key","s-"+v);await act("key","t-"+k)}
  await next(attr("key","verify"),"#next");
 }
 await locator('#stage[data-phase="3"][data-ready="true"]').waitFor();
 assert.equal(sql("select count(*) from ww1_mission_completions where mission_id=1 and team_id='"+user.team+"'"),"1");
 if(!classroom)await shot("seal");await hit("#next");
 await page.frameLocator(".ww1-m2-frame").locator('.stage[data-ready="true"]').waitFor();
 if(profile==="first")await shot("m2");
 assert(page.frames().some(f=>f.url().includes("fronterako-bidean")));
 console.log("PASS",profile,step);
 }catch(e){console.error("FAIL",profile,step,e.message.slice(0,900));await shot("failure");throw e}
 finally{if(shared)await page?.close();else await ctx?.close()}
}
try{
 await run("first");
 const results=await Promise.allSettled(["keyboard","tablet","reload","device","return","offline","errors","edit","no-drag","chromebook"].map(p=>run(p)));
 const failures=results.filter(r=>r.status==="rejected").length;
 // Each page authenticates independently. Share only Chrome's asset cache
 // and scoped browser storage. Reload through the selector to free canvases.
 const shared=await browser.newContext({viewport:{width:1366,height:768},deviceScaleFactor:0.5,reducedMotion:"reduce"});
 const gates=[0,1].map(()=>{
  let release,waiting=0;
  const start=new Promise(resolve=>{release=resolve});
  return ()=>{if(++waiting===30)release();return start};
 });
 await Promise.all(Array.from({length:30},(_,i)=>run("class-"+i,n=>gates[n](),shared)));
 await shared.close();
 assert.equal(failures,0,"profiles failed");
}finally{await browser.close();server.kill()}
