import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const read=file=>readFileSync(resolve(root,file),'utf8');

test('El museo C es la vista principal del alumno autenticado; el profesor conserva su panel',()=>{
 const app=read('js/app.js');
 const page=read('index.html');
 assert.match(app,/import \{ renderVestibuloC \} from "\.\/vestibulo-c-auth\.js\?v=cartela-unica3"/);
 assert.match(app,/new URLSearchParams\(location\.search\)\.get\("museo"\)!=="anterior"/);
 assert.match(app,/if\(conceptCHome && \(viewTeamId\(\)\|\|teacherPreview\)\)/);
 assert.match(app,/completedIds=\[1,2,3,4\]\.filter\(missionId=>completed\(id,missionId\)\)/);
 assert.match(app,/classList\.toggle\("museo-c-enabled",!isTeacher\(\)&&currentMission===0&&conceptCHome/);
 assert.match(page,/assets\/vestibulo-c-auth\.css/);
 assert.match(app,/function renderTeacher\(\)/);
 assert.match(app,/teacherPreview=false/);
});

test('La réplica se alimenta de los datos existentes y nunca escribe ni solicita credenciales',()=>{
 const module=read('js/vestibulo-c-auth.js');
 assert.match(module,/completedIds=\[\]/);
 assert.match(module,/teamName/);
 assert.match(module,/src="\.\/assets\/museo-c-vestibulo-original\.png"/);
 assert.match(module,/data-c-globe="1"/);
 assert.match(module,/data-mission="1"/);
 assert.match(module,/data-mission="2"/);
 assert.match(module,/3\. misioa:/);
 assert.doesNotMatch(module,/createClient\s*\(|\.rpc\s*\(|localStorage|fetch\s*\(/);
 assert.match(module,/canEnter3\?/);
 assert.match(module,/canEnter4\?/);
});

test('La interfaz nueva y la navegación general se presentan en euskera',()=>{
 const page=read('index.html');
 const module=read('js/vestibulo-c-auth.js');
 assert.match(page,/<html lang="eu">/);
 assert.match(page,/ZURE ESPEDIZIOA/);
 assert.match(page,/MISIOA HONETAKO TALDEAK/);
 assert.match(module,/Aurreko ikuspegia/);
 assert.match(module,/Irakaslearen panela/);
 assert.match(module,/IRAKASLEAREN AURREBISTA/);
 assert.doesNotMatch(module,/\bVista del alumno\b/);
});
