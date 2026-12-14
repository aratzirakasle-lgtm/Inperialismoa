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
 assert.match(art,/ctx\.drawImage\(img,0,0,iw,ih\)/);
 assert.doesNotMatch(art,/headerPaint|ww1-m2-e1-01/);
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
