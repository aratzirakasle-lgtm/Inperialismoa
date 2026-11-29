import test from 'node:test';
import assert from 'node:assert/strict';
import {CASES} from '../js/m3-jury.mjs';
import {argumentIcon,ARGUMENT_ICON_IDS} from '../js/m3-jury-argument-icons.mjs';
test('Cada respuesta de Argudioa tiene un icono vectorial temático y decorativo',()=>{
 const ids=CASES.flatMap(c=>c.arguments.map(([id])=>id));
 assert.equal(ids.length,18);
 assert.deepEqual([...ARGUMENT_ICON_IDS].sort(),ids.sort());
 for(const id of ids){const icon=argumentIcon(id);assert.ok(icon.startsWith('<svg'));assert.ok(icon.includes('aria-hidden="true"'));assert.ok(icon.endsWith('</svg>'));}
});
