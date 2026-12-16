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
await account();
console.log("Auth OK");
import {spawn} from "node:child_process";
const origin="http://127.0.0.1:8081";
const server=spawn("python3",["-m","http.server","8081","--bind","127.0.0.1"],{stdio:"ignore"});
const browser=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--disable-dev-shm-usage"]});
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
async function run(profile){
 const user=await account();
 let ctx,page,root,step=0;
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
  if(!ctx)ctx=await browser.newContext({viewport:tab?{width:1024,height:768}:{width:1366,height:768},hasTouch:tab,isMobile:tab,reducedMotion:"reduce"});
  if(!page){
   page=await ctx.newPage();page.setDefaultTimeout(12000);
   page.on("pageerror",e=>console.log(profile,"pageerror",e.message.slice(0,200)));
  }
  root=page;
  await page.goto(origin+"/qa-login.html");
  for(const name of ["email","password"]){
   if(keyboard){await focus("[name="+name+"]");await page.keyboard.type(user[name])}
   else await locator("[name="+name+"]").fill(user[name]);
  }
  await hit("form button");await hit(".world-war");await hit('[data-world-action="mission1"]:visible');
 }
 const shot=async label=>page.screenshot({path:"evidence/"+profile+"-"+label+".jpg",quality:86});
 const next=async (v,n)=>{
  step++;await hit(v);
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
 await shot("seal");await hit("#next");
 await page.frameLocator(".ww1-m2-frame").locator("body").waitFor();
 assert(page.frames().some(f=>f.url().includes("fronterako-bidean")));
 console.log("PASS",profile,step);
 }catch(e){console.error("FAIL",profile,step,e.message.slice(0,900));await shot("failure");throw e}
 finally{await ctx?.close()}
}
try{await run("first")}finally{await browser.close();server.kill()}
