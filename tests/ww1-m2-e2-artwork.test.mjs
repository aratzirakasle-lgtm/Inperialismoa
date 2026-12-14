import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('the six original illustrations are one interactive validated exercise',()=>{
 const art=read('js/ww1-m2-e2-reference.mjs'),main=read('js/ww1-m2-e2.mjs'),html=read('bi-fronte-gerra-bakarra.html');
 assert.match(art,/import \{artwork as game\}/);
 assert.match(art,/game\.state/);
 assert.match(art,/game\.next\(\)/);
 assert.match(art,/game\.placeMap/);
 assert.match(art,/game\.moveEvent/);
 assert.match(art,/game\.linkEvent/);
 assert.match(art,/game\.pickReport/);
 assert.match(art,/paper\('diary-copy',DIARY/);
 assert.match(art,/-hd\.png/);
 assert.match(art,/ctx\.drawImage\(hq\.surface/);
 assert.doesNotMatch(art,/headerPaint|paintProgress/);
 assert.doesNotMatch(art,/page\+\+|function forward\(/);
 assert.match(main,/window\.dispatchEvent\(new Event\('ww1-e2-state'\)\)/);
 assert.match(html,/id="artwork-controls"/);
 assert.doesNotMatch(html,/reference-image-action/);
});

test('one student route, with a 2x canvas and no mode switch',()=>{
 const html=read('bi-fronte-gerra-bakarra.html'),art=read('js/ww1-m2-e2-reference.mjs');
 assert.match(html,/width="3344" height="1508"/);
 assert.match(html,/id="stage" class="stage" hidden inert/);
 assert.doesNotMatch(html,/id="reference-(play|open)"|Ariketa interaktiboa<\/button>/);
 assert.doesNotMatch(art,/setMode\(/);
});

test('all six uploaded full plates are available',()=>{
 for(let i=1;i<=6;i++){const png=readFileSync(new URL('../assets/ww1-m2-e2-0'+i+'-hd.png',import.meta.url));assert.ok(png.length>100000);assert.equal(png.readUInt32BE(16),i%2===1?767:765);assert.equal(png.readUInt32BE(20),i<=2?342:i<=4?329:347)}
});

test('exercise 2 shares the original exercise 1 header and improves body clarity without moving controls',()=>{
 const html=read('bi-fronte-gerra-bakarra.html'),art=read('js/ww1-m2-e2-reference.mjs'),css=read('assets/ww1-m2-e2-reference.css');
 assert.match(html,/class="m2-header artwork-shared-header" data-exercise="2"/);
 assert.match(html,/<span class="active">2<\/span>/);
 assert.match(art,/function sharpen\(img,p\)/);
 assert.match(art,/sourceHeader\[page\]/);
 assert.match(art,/canvas\.dataset\.enhancement='3x-unsharp'/);
 assert.match(css,/\.art-printed-ink/);
 assert.match(css,/Arial Narrow/);
});

test('the full shared header includes the original title band and only changes the first two indicators',()=>{
 const html=read('bi-fronte-gerra-bakarra.html'),art=read('js/ww1-m2-e2-reference.mjs'),css=read('assets/ww1-m2-e2-reference.css'),one=read('fronterako-bidean.html');
 assert.match(one,/class="m2-header-title"/);
 assert.match(html,/class="m2-header-title artwork-header-title"/);
 assert.match(html,/<strong>2\. Bi fronte, gerra bakarra<\/strong>/);
 assert.match(html,/class="artwork-header-band"/);
 assert.match(html,/data-number="2">2/);
 assert.match(art,/headerHeight=iw=>iw\*\.1168/);
 assert.match(css,/\.artwork-header-band/);
 assert.match(css,/background-position:-39\.1148cqw -2\.6316cqw/);
});
