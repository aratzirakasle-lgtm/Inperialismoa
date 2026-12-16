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
