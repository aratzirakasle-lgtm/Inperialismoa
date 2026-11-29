import {CASES,fieldId,normalizeDraft,progress,TOTAL,same} from '../js/m3-jury.mjs';

function strictDraft(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const draft = normalizeDraft(raw);
  const keys = CASES.flatMap(item => ['verdict','evidence','argument'].map(kind => fieldId(item,kind)));
  for (const [key,value] of Object.entries(raw)) {
    if (!keys.includes(key) || !Object.hasOwn(draft,key) ||
        !same(Array.isArray(value) ? [...value].sort() : value,draft[key])) return null;
  }
  return progress(draft) === TOTAL ? draft : null;
}

// Run on the server only. Supply the authorized answer key outside the served tree.
export function juryGrade(key) {
  const expected = strictDraft(key);
  if (!expected) throw Error('The private jury key is invalid or incomplete');
  return raw => {
    const draft = strictDraft(raw);
    return Boolean(draft && Object.keys(expected).every(id => same(expected[id],draft[id])));
  };
}
