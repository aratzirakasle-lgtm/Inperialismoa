import test from 'node:test';
import assert from 'node:assert/strict';
import {csvCell,exportWarM2Csv} from '../js/ww1-m2-teacher-export.mjs';
import {buildWarM2TeacherModel as build} from '../js/ww1-m2-teacher-board.mjs';
import {sample} from '../js/ww1-m2-teacher-fixture.mjs';
test('export only visible classes, six rows per team and no members',()=>{const csv=exportWarM2Csv(build({...sample,classId:'demo-a'}));assert.equal(csv.split('\r\n').length,20);assert.match(csv,/1\. taldea/);assert.doesNotMatch(csv,/4\. taldea|Integrante|team_id/);assert.ok(csv.startsWith('\uFEFF'));assert.match(csv,/DATOS FICTICIOS/)});
test('neutralizes formula prefixes, control characters and quotes',()=>{for(const s of ['=1+1',' +SUM(A1)','\t@x','\n-1','＋foo'])assert.ok(csvCell(s).startsWith('"\''));assert.equal(csvCell('a;"b"'),'"a;""b"""')});
test('partial records retain unknowns and explicit coverage',()=>{const csv=exportWarM2Csv(build({...sample,known:{},progress:[],drafts:[],seals:[],observations:[]}));assert.match(csv,/Parcial; vacíos = desconocidos/);assert.match(csv,/Sin datos confirmados/);assert.match(csv,/"";"";"";"";""/);assert.doesNotMatch(csv,/Superado oficialmente/)});
test('manual assessment exported independently without deriving a grade',()=>{const m=build(sample);const d=new Map([['a',new Map([[1,'advanced']])]]);const csv=exportWarM2Csv(m,d);assert.equal((csv.match(/"Avanzado"/g)||[]).length,1);assert.equal((csv.match(/"Sin evidencia observada"/g)||[]).length,35)});
