import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderVestibuloC} from '../js/vestibulo-c-auth.js';
const states=html=>[...html.matchAll(/class="c-museo-status-footer" data-banner="([1-4])"[^>]*><img[^>]*><svg class="c-museo-status-ink"[^>]*><text[^>]*>([A-Z]+)<\/text><\/svg>/g)].map(m=>[Number(m[1]),m[2]]);


test('Egoera 0/4: lehen misioa erabilgarri, bigarrena itxita',()=>{
 const html=renderVestibuloC({teamName:'Ikerlariak',completedIds:[]});
 assert.match(html,/0 \/ 4 misio osatuta · 0 %/);
 assert.match(html,/c-museo-book-progress[^>]*>0 \/ 4/);
 assert.match(html,/c-museo-m1[^>]*data-mission="1"/);
 assert.match(html,/c-museo-m2[^>]*disabled/);
 assert.match(html,/c-museo-m3[^>]*disabled/);
 assert.match(html,/c-museo-m4[^>]*disabled/);
 assert.deepEqual(states(html),[[1,'HASI'],[2,'BLOKEATUTA'],[3,'BLOKEATUTA'],[4,'BLOKEATUTA']]);
 assert.doesNotMatch(html,/c-museo-brass|c-museo-status1|c-museo-status2/);
 assert.doesNotMatch(html,/c-museo-flag-pin|c-museo-banner-retouch/);
 assert.doesNotMatch(html,/c-museo-banner-dim|c-museo-second-dim/);
 assert.match(html,/Hurrengo erronka:.*1\. Misioa:/s);
});

test('Egoera 1/4: argazkiaren jatorrizko %25 dago; ez dago tinta bikoiztuta',()=>{
 const html=renderVestibuloC({teamName:'Atlas',completedIds:[1]});
 assert.match(html,/1 \/ 4 misio osatuta · 25 %/);
 assert.match(html,/class="c-museo-book-progress">1 \/ 4/);
 assert.match(html,/class="c-museo-book-bar"><i style="width:25%"/);
 assert.match(html,/class="c-museo-book-next"/);
 assert.match(html,/c-museo-m2[^>]*data-mission="2"/);
 assert.deepEqual(states(html),[[1,'OSATUTA'],[2,'HASI'],[3,'BLOKEATUTA'],[4,'BLOKEATUTA']]);
 assert.match(html,/Inperialismoaren faktoreak/);
});

test('Egoera 2/4: hurrengo misioak oraindik argitaratu gabe',()=>{
 const html=renderVestibuloC({teamName:'Nilo',completedIds:[1,2]});
 assert.match(html,/2 \/ 4 misio osatuta · 50 %/);
 assert.match(html,/class="c-museo-book-bar"><i style="width:50%"/);
 assert.doesNotMatch(html,/c-museo-flag-pin/);
 assert.match(html,/3\. Misioa:/);
 assert.match(html,/c-museo-m3[^>]*disabled/);
 assert.match(html,/c-museo-m4[^>]*disabled/);
 assert.match(html,/c-museo-mobile-missions/);
 assert.match(html,/c-museo-preview-tag|c-museo-toolbar/);
});

test('Ikasleen izenak HTML gisa ez dira interpretatzen',()=>{
 const html=renderVestibuloC({teamName:'<script>erasoa</script>',completedIds:[]});
 assert.doesNotMatch(html,/<script>/);
 assert.match(html,/&lt;script&gt;/);
});

test('Irakaslearen aurrebista eta kontrolak bereizita daude',()=>{
 const prev=renderVestibuloC({teamName:'Atlas',completedIds:[1],preview:true});
 const student=renderVestibuloC({teamName:'Atlas',completedIds:[1],preview:false});
 assert.match(prev,/IRAKASLEAREN AURREBISTA/);
 assert.match(prev,/data-view="teacher"/);
 assert.doesNotMatch(student,/data-view="teacher"/);
 assert.match(prev,/Aurreko ikuspegia/);
 assert.doesNotMatch(student,/\b(Profesor|Alumno|Siguiente|Bloqueada)\b/);
 assert.match(student,/data-c-logout="1"/);
 assert.match(student,/c-museo-toolbar-team/);
});


test('Pergamino restaurado: imagen WebP íntegra, transparente y compacta',()=>{
 const css=readFileSync(new URL('../assets/vestibulo-c-auth.css',import.meta.url),'utf8');
 const match=css.match(/C_MUSEO_BOOK_ERASE_V3[\s\S]*?data:image\/webp;base64,([A-Za-z0-9+/=]+)/);
 assert.ok(match,'Se conserva la limpieza localizada de la tinta original');
 const bytes=Buffer.from(match[1],'base64');
 assert.equal(bytes.subarray(0,4).toString('ascii'),'RIFF');
 assert.equal(bytes.subarray(8,12).toString('ascii'),'WEBP');
 assert.equal(bytes.readUInt32LE(4)+8,bytes.length,'El WebP está completo');
 assert.ok(bytes.length<=3500,'La corrección visual no debe añadir una imagen pesada');
});


test('Lau estandarteen argiztapena egiaztatutako egoeraren araberakoa da',()=>{
 const css=readFileSync(new URL('../assets/vestibulo-c-auth.css',import.meta.url),'utf8');
 const module=readFileSync(new URL('../js/vestibulo-c-auth.js',import.meta.url),'utf8');
 const app=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
 assert.match(css,/\.c-museo-portal:enabled:is\(:hover,:focus-visible\)::before/);
 assert.match(module,/museo-c-cartela-comun\.svg/);
 assert.doesNotMatch(module,/c-museo-flag-pin|c-museo-brass|c-museo-banner-retouch/);
 assert.match(css,/\.c-museo-portal\.is-available:enabled::before/);
 assert.doesNotMatch(module,/c-museo-brass|c-museo-engraved-medal|c-museo-banner-repair/);
 assert.match(css,/\.c-museo-hotspots \.c-museo-portal\.is-next:enabled::before/);
 assert.match(css,/\.c-museo-hotspots \.c-museo-portal:is\(\.is-locked,\.is-upcoming\):disabled::before/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(module,/data-state="/);
 assert.match(module,/data-c-logout="1"/);
 assert.match(app,/if\(b\.hasAttribute\("data-c-logout"\)\)/);
 assert.match(app,/\$\("#logout-btn"\)\.click\(\)/);
 assert.match(css,/#app-shell\.museo-c-enabled \.topbar\{display:none!important\}/);
});


test('All four banners always use one single illustrated component, including completed missions',()=>{
 const asset=readFileSync(new URL('../assets/museo-c-cartela-comun.svg',import.meta.url),'utf8');
 assert.match(asset,/viewBox="0 0 190 58"/);assert.doesNotMatch(asset,/<text|BLOKEATUTA|OSATUTA|IREKITA|HASI/);
 for(const completedIds of [[],[1],[1,2],[1,2,3],[1,2,3,4],[4]])for(const preview of [true,false]){
  const h=renderVestibuloC({completedIds,preview,mission2Open:true,mission3Open:true,mission4Open:true});
  assert.equal((h.match(/class="c-museo-status-footer"/g)||[]).length,4);
  assert.equal((h.match(/museo-c-cartela-comun\.svg/g)||[]).length,4);
  assert.deepEqual(states(h).filter(([,label])=>label==='OSATUTA').map(([id])=>id),completedIds);
  assert.doesNotMatch(h,/museo-c-osatuta|c-museo-inscription|c-museo-engraved-medal/);
  assert.equal((h.match(/class="c-museo-original-ink-cleanup"/g)||[]).length,1);
 }
});
test('Itxiera: lehen misioa amaituta ere bigarrena ezin da ireki',()=>{
 const html=renderVestibuloC({teamName:'Atlas',completedIds:[1],mission2Open:false});
 assert.match(html,/c-museo-m2[^>]*disabled/);
 assert.match(html,/c-museo-book2[^>]*disabled/);
 assert.doesNotMatch(html,/data-mission="2"/);
 assert.match(html,/1 \/ 4 misio osatuta/);
});


test('HASI únicamente en la próxima misión habilitada; cierre y sellos se conservan',()=>{
 for(const [completedIds,mission2Open,active] of [[[],true,1],[[],false,1],[[1],true,2],[[1],false,0],[[1,2],true,0],[[1,2],false,0]]){
  const html=renderVestibuloC({completedIds,mission2Open});
  const labels=states(html).filter(([,label])=>label==='HASI').map(([id])=>id);
  assert.deepEqual(labels,active?[active]:[]);
  const available=[...html.matchAll(/c-museo-m([12]) is-available is-next/g)].map(m=>Number(m[1]));
  assert.deepEqual(available,active?[active]:[]);
  assert.match(html,/c-museo-m3[^>]*disabled/);
  assert.match(html,/c-museo-m4[^>]*disabled/);
  if(!mission2Open)assert.doesNotMatch(html,/data-mission="2"/);
 }
});

test('M3 is enabled only after M2 and server authorization; completed third stamp survives closure',()=>{
 const open=renderVestibuloC({completedIds:[1,2],mission3Open:true});
 assert.match(open,/c-museo-m3[^>]*data-mission="3"/);assert.match(open,/c-museo-book2[^>]*data-mission="3"/);
 assert.doesNotMatch(renderVestibuloC({completedIds:[1],mission3Open:true}),/data-mission="3"/);
 const closed=renderVestibuloC({completedIds:[1,2,3],mission3Open:false});assert.match(closed,/3 \/ 4 misio osatuta · 75 %/);assert.match(closed,/c-museo-m3[^>]*data-state="complete" disabled/);assert.match(closed,/c-museo-m4[^>]*disabled/);
});

test('M3 cartouche reflects actual authorization',()=>{const open=renderVestibuloC({completedIds:[1,2],mission3Open:true});assert.equal(states(open)[2][1],'HASI');assert.match(open,/c-museo-m3[^>]*data-mission="3"/);const waiting=renderVestibuloC({completedIds:[1],mission3Open:true});assert.equal(states(waiting)[2][1],'BLOKEATUTA');assert.doesNotMatch(waiting,/data-mission="3"/);});

test('M4 follows authoritative authorization; exceptions never award previous missions',()=>{const open=renderVestibuloC({completedIds:[1,2,3],mission4Open:true});assert.match(open,/c-museo-m4[^>]*data-mission="4"/);assert.match(open,/c-museo-book2[^>]*data-mission="4"/);assert.doesNotMatch(renderVestibuloC({completedIds:[1,2],mission4Open:false}),/data-mission="4"/);const exceptional=renderVestibuloC({completedIds:[1,2],mission4Open:true});assert.match(exceptional,/c-museo-m4[^>]*data-mission="4"/);assert.match(exceptional,/c-museo-book2[^>]*data-mission="4"/);assert.match(exceptional,/2 \/ 4 misio osatuta/);assert.match(renderVestibuloC({completedIds:[4],mission4Open:false}),/1 \/ 4 misio osatuta/);const completed=renderVestibuloC({completedIds:[1,2,3,4],mission4Open:false});assert.match(completed,/4 \/ 4 misio osatuta · 100 %/);assert.match(completed,/c-museo-m4 is-complete/)});

test('Fourth cartouche follows the server and previous earned seals',()=>{const open=renderVestibuloC({mission4Open:true});assert.equal(states(open)[3][1],'HASI');assert.match(open,/c-museo-mobile-mission[^>]*m4-released[^>]*data-mission="4"/);const closed=renderVestibuloC({mission4Open:false});assert.equal(states(closed)[3][1],'BLOKEATUTA');assert.doesNotMatch(closed,/c-museo-m4-release-notice/);const complete=renderVestibuloC({completedIds:[4]});assert.equal(states(complete)[3][1],'OSATUTA');assert.match(complete,/c-museo-m4[^>]*disabled/)});

test('Teacher preview opens every painted portal without awarding seals',()=>{const h=renderVestibuloC({preview:true,completedIds:[],mission2Open:false,mission3Open:false,mission4Open:false});for(const n of [1,2,3,4])assert.match(h,new RegExp('c-museo-m'+n+'[^>]*data-mission="'+n+'"'));assert.match(h,/0 \/ 4 misio osatuta/);assert.match(h,/IRAKASLEAREN AURREBISTA/)});

test('The compact state plaque does not hide the historical scene or the original banner tips',()=>{
 const css=readFileSync(new URL('../assets/vestibulo-pulido-propuesta-20261125.css',import.meta.url),'utf8');
 const match=css.match(/\.c-museo-home \.c-museo-status-footer\s*\{[^}]*?top:([\d.]+)%;width:([\d.]+)%;height:([\d.]+)%/);
 assert.ok(match);const [,top,width,height]=match.map(Number);assert.ok(top>=51.8&&top+height<=58.2);assert.ok(height<=6.1&&width<=11);
 assert.ok(width*height<=.40*11.6*14.6,'At least 60 percent less covered bounding-box area than the previous footer');
});
