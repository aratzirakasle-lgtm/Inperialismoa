import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const css=readFileSync(new URL('../assets/ww1-m2-cartelas.css',import.meta.url),'utf8').split('/* Fase 6.2:')[1];
function luminance(hex){
 const n=hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
 return .2126*n[0]+.7152*n[1]+.0722*n[2];
}
function ratio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function blend(hex,alpha){return hex.match(/../g).map(x=>Math.floor(parseInt(x,16)*alpha).toString(16).padStart(2,'0')).join('')}
// Worst case for dark text: the translucent parchment lies over pure black.
const darkParchment=blend('f3deb7',232/255);
for(const [name,fg,bg] of [
 ['review','17364a','f7e5bf'],
 ['review locked','17364a','ffefcd'],
 ['map','302215',darkParchment],
 ['printed card','382315',darkParchment],
 ['notebook selected fragment','17364a',darkParchment],
 ['map tag','17364a','f6dfa8'],
 ['press caption','ffe7c0','302016'],
 ['used map card','fff3ce','203f4b'],
 ['selected report','fff3ce','274d59'],
]){
 test('Fase 6.2 · '+name+' >= 4.5:1',()=>{assert.ok(css.includes('#'+fg));assert.ok(ratio(fg,bg)>=4.5,name+' '+ratio(fg,bg));console.log(name+' '+ratio(fg,bg).toFixed(2)+':1')});
}
