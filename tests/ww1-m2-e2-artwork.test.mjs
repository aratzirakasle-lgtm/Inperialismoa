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
 assert.doesNotMatch(art,/page\+\+|function forward\(/);
 assert.match(main,/window\.dispatchEvent\(new Event\('ww1-e2-state'\)\)/);
 assert.match(html,/id="artwork-controls"/);
 assert.doesNotMatch(html,/reference-image-action/);
});
