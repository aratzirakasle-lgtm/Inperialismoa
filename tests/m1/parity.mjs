// SQL fixtures never enter the browser. Compare the same functions used on screen.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {depth} from "../../js/ww1-m1-session.mjs";
import {BOSNIA,ILLUSTRATED_BOSNIA} from "../../js/ww1-bosnia-logic.mjs";
const base=JSON.parse(readFileSync("tests/ww1-team-progress.sql","utf8").match(/declare a jsonb:='([^']+)'/)[1]);
for(const d of Object.values(base))d.passed=true;
base.morocco.extraPassed=base.mobilization.passed1=base.mobilization.passed2=true;
const rows=[];
function sample(mut,expected){
 const a=structuredClone(base);
 mut(a);
 const n=depth(a);
 if(expected!==undefined)assert.equal(n,expected);
 rows.push({a,n});
}
sample(()=>{},13);
function visit(obj,path=[]){
 for(const [k,v] of Object.entries(obj)){
  if(k.startsWith("passed")||k==="extraPassed")continue;
  if(v&&typeof v==="object")visit(v,[...path,k]);
  else for(const val of [null,false,"unknown"]){
   sample(a=>{path.reduce((x,k)=>x[k],a)[k]=val});
  }
 }
}
visit(base);
function permutations(arr){
 return !arr.length?[[]]:arr.flatMap((v,i)=>permutations(arr.filter((_,j)=>i!==j)).map(p=>[v,...p]));
}
for(const [unit,group] of [["alliances","aliantza"],["alliances","entente"],["diplomacy","realpolitik"],["diplomacy","weltpolitik"]]){
 for(const p of permutations(base[unit].state[group]))sample(a=>a[unit].state[group]=p,13);
 sample(a=>a[unit].state[group][1]=a[unit].state[group][0],unit==="alliances"?2:1);
}
for(const keys of [["ai1","ai2","ai3"],["al1","al2"],["ci1","ci2"],["cl1","cl2"]]){
 for(const p of permutations(keys))sample(a=>keys.forEach((k,i)=>a.mobilization.two[k]=base.mobilization.two[p[i]]),13);
 sample(a=>a.mobilization.two[keys[0]]=a.mobilization.two[keys[1]],12);
}
sample(a=>{delete a.balkans.visited;a.balkans.position=100},13);
sample(a=>{delete a.balkans.visited;a.balkans.position=99},7);
for(const raw of ["28/6/1914","1914.06.28","28-06-14"," 28 06 1914 ","1914/6/28"]){
 sample(a=>{const c=a.chronology.answers;c[0].date=raw;c[0].rank=1;c.reverse()},13);
}
for(const raw of ["31/06/1914","28/06/1915","06/28/1914","1914-6-2"])sample(a=>a.chronology.answers[0].date=raw,10);
for(const [version,poly] of [[1,BOSNIA],[2,ILLUSTRATED_BOSNIA]]){
 for(const [x,y] of poly)for(const offset of [-9,-3,0,3,9])sample(a=>{a.bosnia.mapVersion=version;a.bosnia.state.point={x:x+offset,y}});
}
for(let x=850;x<1010;x+=5)for(let y=370;y<=490;y+=5)sample(a=>a.balkans.mapPoint={x,y});
for(let i=0;i<14;i++)assert(rows.some(r=>r.n===i),"missing prefix "+i);
const {DB_URL}=process.env;
assert.equal(new URL(DB_URL).hostname,"127.0.0.1");
const input=`with cases as (select value->'a' a,(value->>'n')::int n,ordinality i
 from jsonb_array_elements($cases$${JSON.stringify(rows)}$cases$) with ordinality)
select i,n,ww1_private.m1_units(a) from cases where ww1_private.m1_units(a)<>n
 or ww1_private.m1_valid(a) is distinct from (n=13)
 or ww1_private.m1_prefix(a)<>n-(n>=5)::int-(n>=12)::int;`;
const result=execFileSync("psql",[DB_URL,"-XAt","-v","ON_ERROR_STOP=1"],{input,encoding:"utf8"});
assert.equal(result,"");
console.log("Parity OK",rows.length,"cases, all 14 prefix lengths");
