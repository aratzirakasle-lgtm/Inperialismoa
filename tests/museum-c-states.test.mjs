import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderVestibuloC} from '../js/vestibulo-c-auth.js';

test('Egoera 0/4: lehen misioa erabilgarri, bigarrena itxita',()=>{
 const html=renderVestibuloC({teamName:'Ikerlariak',completedIds:[]});
 assert.match(html,/0 \/ 4 misio osatuta · 0 %/);
 assert.match(html,/c-museo-book-progress[^>]*>0 \/ 4/);
 assert.match(html,/c-museo-m1[^>]*data-mission="1"/);
 assert.match(html,/c-museo-m2[^>]*disabled/);
 assert.match(html,/c-museo-m3[^>]*disabled/);
 assert.match(html,/c-museo-m4[^>]*disabled/);
 assert.match(html,/c-museo-inscription-1 is-next[^>]*>HASI</);
 assert.match(html,/c-museo-inscription-2 is-locked[^>]*>.*BLOKEATUTA/s);
 assert.doesNotMatch(html,/c-museo-brass|c-museo-status1|c-museo-status2/);
 assert.match(html,/museo-c-restauracion-mision1\.svg/);
 assert.match(html,/museo-c-restauracion-mision2\.svg/);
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
 assert.match(html,/museo-c-restauracion-mision2\.svg/);
 assert.doesNotMatch(html,/museo-c-restauracion-mision1\.svg/);
 assert.match(html,/c-museo-inscription-2 is-next[^>]*>HASI</);
 assert.doesNotMatch(html,/c-museo-inscription-1/);
 assert.match(html,/Inperialismoaren faktoreak/);
});

test('Egoera 2/4: hurrengo misioak oraindik argitaratu gabe',()=>{
 const html=renderVestibuloC({teamName:'Nilo',completedIds:[1,2]});
 assert.match(html,/2 \/ 4 misio osatuta · 50 %/);
 assert.match(html,/class="c-museo-book-bar"><i style="width:50%"/);
 assert.doesNotMatch(html,/museo-c-restauracion-mision1\.svg/);
 assert.match(html,/museo-c-osatuta-mision2\.svg/);
 assert.doesNotMatch(html,/museo-c-restauracion-mision2\.svg/);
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
 assert.match(css,/\.c-museo-banner-repair/);
 assert.doesNotMatch(module,/c-museo-flag-pin|c-museo-brass|c-museo-banner-retouch/);
 assert.match(css,/\.c-museo-portal\.is-available:enabled::before/);
 assert.match(module,/museo-c-restauracion-mision1\.svg/);
 assert.match(module,/museo-c-restauracion-mision2\.svg/);
 assert.doesNotMatch(module,/c-museo-brass/); // M3/M4 now use engraved OSATUTA, M1/M2 retain original photographic lettering.
 assert.match(css,/\.c-museo-hotspots \.c-museo-portal\.is-next:enabled::before/);
 assert.match(css,/\.c-museo-hotspots \.c-museo-portal:is\(\.is-locked,\.is-upcoming\):disabled::before/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(module,/data-state="/);
 assert.match(module,/data-c-logout="1"/);
 assert.match(app,/if\(b\.hasAttribute\("data-c-logout"\)\)/);
 assert.match(app,/\$\("#logout-btn"\)\.click\(\)/);
 assert.match(css,/#app-shell\.museo-c-enabled \.topbar\{display:none!important\}/);
});


test('Estandarteak: jatorrizko irudiaren materiala bakarrik zaharberritu, inoiz ez beste txaparik',()=>{
 const names=['mision1','mision2'];
 for(const name of names){
   const file=readFileSync(new URL('../assets/museo-c-restauracion-'+name+'.svg',import.meta.url),'utf8');
   assert.match(file,/viewBox="0 0 1672 941"/);
   assert.doesNotMatch(file,/<text[\s>]/i);
   assert.match(file,/data:image\/webp;base64,/);
   const raw=Buffer.from(file.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)[1],'base64');
   assert.equal(raw.subarray(0,4).toString('ascii'),'RIFF');
   assert.equal(raw.subarray(8,12).toString('ascii'),'WEBP');
   assert.equal(raw.readUInt32LE(4)+8,raw.length);
   assert.ok(raw.length<4000,'Zaharberritzearen geruza txikia izan behar da');
 }
 const original=renderVestibuloC({teamName:'Atlas',completedIds:[1]});
 assert.doesNotMatch(original,/museo-c-restauracion-mision1/);
 assert.match(original,/museo-c-restauracion-mision2/,'Se sustituye solo JARRAITU por HASI');
 const blank=renderVestibuloC({teamName:'Nilo',completedIds:[]});
 assert.equal((blank.match(/c-museo-banner-repair/g)||[]).length,2);
 const completed=renderVestibuloC({teamName:'Nilo',completedIds:[1,2]});
 assert.equal((completed.match(/c-museo-banner-repair/g)||[]).length,1);
 assert.doesNotMatch(completed,/c-museo-flag-pin|HASI →/);
});


test('Bi misioak OSATUTA: bigarrenean jatorrizko tipografiaren tinta fotografikoa, ez HTML testua',()=>{
 const completed=renderVestibuloC({teamName:'Nilo',completedIds:[1,2]});
 const available=renderVestibuloC({teamName:'Nilo',completedIds:[1]});
 const blocked=renderVestibuloC({teamName:'Nilo',completedIds:[]});
 assert.match(completed,/museo-c-osatuta-mision2\.svg/);
 assert.doesNotMatch(available,/museo-c-osatuta-mision2\.svg/);
 assert.doesNotMatch(blocked,/museo-c-osatuta-mision2\.svg/);
 assert.doesNotMatch(completed,/c-museo-brass|c-museo-flag-pin|>OSATUTA<\/span>/);
 const asset=readFileSync(new URL('../assets/museo-c-osatuta-mision2.svg',import.meta.url),'utf8');
 assert.match(asset,/viewBox="0 0 1672 941"/);
 assert.match(asset,/data:image\/webp;base64,/);
 assert.doesNotMatch(asset,/<text(?:\s|>)/i,'El texto se debe integrar en la pintura, no imprimir con CSS');
 const b64=asset.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)?.[1];
 assert.ok(b64);
 const bytes=Buffer.from(b64,'base64');
 assert.equal(bytes.subarray(0,4).toString('ascii'),'RIFF');
 assert.equal(bytes.subarray(8,12).toString('ascii'),'WEBP');
 assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
 assert.ok(bytes.length<4000,'La inscripción debe ser una capa fotográfica mínima');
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
  const labels=[...html.matchAll(/c-museo-inscription-([12]) is-next[^>]*>HASI</g)].map(m=>Number(m[1]));
  assert.deepEqual(labels,active?[active]:[]);
  const available=[...html.matchAll(/c-museo-m([12]) is-available is-next/g)].map(m=>Number(m[1]));
  assert.deepEqual(available,active?[active]:[]);
  assert.match(html,/c-museo-m3[^>]*disabled/);
  assert.match(html,/c-museo-m4[^>]*disabled/);
  if(completedIds.includes(2))assert.match(html,/museo-c-osatuta-mision2/);
  if(!mission2Open)assert.doesNotMatch(html,/data-mission="2"/);
 }
});

test('M3 is enabled only after M2 and server authorization; completed third stamp survives closure',()=>{
 const open=renderVestibuloC({completedIds:[1,2],mission3Open:true});
 assert.match(open,/c-museo-m3[^>]*data-mission="3"/);assert.match(open,/c-museo-book2[^>]*data-mission="3"/);
 assert.doesNotMatch(renderVestibuloC({completedIds:[1],mission3Open:true}),/data-mission="3"/);
 const closed=renderVestibuloC({completedIds:[1,2,3],mission3Open:false});assert.match(closed,/3 \/ 4 misio osatuta · 75 %/);assert.match(closed,/c-museo-m3[^>]*data-state="complete" disabled/);assert.match(closed,/c-museo-m4[^>]*disabled/);
});

test('M3 medals reflect actual authorization',()=>{const open=renderVestibuloC({completedIds:[1,2],mission3Open:true});assert.match(open,/c-museo-m3-live c-museo-engraved-medal is-open[^>]*><b>IREKITA<\/b><i>HASI/);assert.match(open,/c-museo-m3[^>]*data-mission="3"/);const waiting=renderVestibuloC({completedIds:[1],mission3Open:true});assert.match(waiting,/c-museo-m3-live c-museo-engraved-medal is-locked/);assert.doesNotMatch(waiting,/data-mission="3"/);});

test('M4 follows authoritative authorization; exceptions never award previous missions',()=>{const open=renderVestibuloC({completedIds:[1,2,3],mission4Open:true});assert.match(open,/c-museo-m4[^>]*data-mission="4"/);assert.match(open,/c-museo-book2[^>]*data-mission="4"/);assert.doesNotMatch(renderVestibuloC({completedIds:[1,2],mission4Open:false}),/data-mission="4"/);const exceptional=renderVestibuloC({completedIds:[1,2],mission4Open:true});assert.match(exceptional,/c-museo-m4[^>]*data-mission="4"/);assert.match(exceptional,/c-museo-book2[^>]*data-mission="4"/);assert.match(exceptional,/2 \/ 4 misio osatuta/);assert.match(renderVestibuloC({completedIds:[4],mission4Open:false}),/1 \/ 4 misio osatuta/);const completed=renderVestibuloC({completedIds:[1,2,3,4],mission4Open:false});assert.match(completed,/4 \/ 4 misio osatuta · 100 %/);assert.match(completed,/c-museo-m4 is-complete/)});

test('Engraved fourth medal follows server authorization and previous earned seals',()=>{const open=renderVestibuloC({mission4Open:true});assert.match(open,/c-museo-m4-live c-museo-engraved-medal is-open[^>]*><b>IREKITA<\/b><i>HASI/);assert.match(open,/c-museo-mobile-mission[^>]*m4-released[^>]*data-mission="4"/);const closed=renderVestibuloC({mission4Open:false});assert.match(closed,/c-museo-m4-live c-museo-engraved-medal is-locked/);assert.doesNotMatch(closed,/c-museo-m4-release-notice/);const complete=renderVestibuloC({completedIds:[4]});assert.match(complete,/c-museo-m4-live c-museo-engraved-medal is-complete/);assert.match(complete,/c-museo-m4[^>]*disabled/)});

test('Teacher preview opens every painted portal without awarding seals',()=>{const h=renderVestibuloC({preview:true,completedIds:[],mission2Open:false,mission3Open:false,mission4Open:false});for(const n of [1,2,3,4])assert.match(h,new RegExp('c-museo-m'+n+'[^>]*data-mission="'+n+'"'));assert.match(h,/0 \/ 4 misio osatuta/);assert.match(h,/IRAKASLEAREN AURREBISTA/)});
