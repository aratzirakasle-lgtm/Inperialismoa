import assert from 'node:assert/strict';
import test from 'node:test';
import {CASES,TOTAL,caseProgress,editDraft,fieldId,normalizeDraft,progress} from '../js/m3-jury.mjs';
import {sourceArt,TRANSCRIPT} from '../js/m3-jury-sources.mjs';
import {existsSync} from 'node:fs';

test('Los seis expedientes tienen tres fuentes y solo se puede elegir una',()=>{
  assert.equal(CASES.length,6);
  let draft={};
  for(const item of CASES){
    assert.equal(item.evidence.length,3);
    assert.equal(item.count,1);
    assert.equal(new Set(item.evidence).size,3);
    for(const id of item.evidence){assert.ok(TRANSCRIPT[id]);assert.ok(existsSync(sourceArt(id)),sourceArt(id));}
    const key=fieldId(item,'evidence');
    draft=editDraft(draft,item,'verdict','egia');
    draft=editDraft(draft,item,'argument',item.arguments[0][0]);
    assert.equal(caseProgress(draft,item),2);
    draft=editDraft(draft,item,'evidence',item.evidence[0]);
    assert.deepEqual(draft[key],[item.evidence[0]]);
    draft=editDraft(draft,item,'evidence',item.evidence[1]);
    assert.deepEqual(draft[key],[item.evidence[1]]);
    assert.equal(caseProgress(draft,item),3);
    assert.equal(editDraft(draft,item,'evidence',item.evidence[1]),draft);
    assert.equal(editDraft(draft,item,'evidence','invalid'),draft);
    assert.equal(normalizeDraft({[key]:item.evidence})[key],undefined);
    assert.deepEqual(normalizeDraft(draft)[key],draft[key]);
  }
  assert.equal(progress(draft),TOTAL);
});
