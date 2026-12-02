// Feedback is derived only from server verdicts on the submitted values, not from answer keys.
export function createFeedback(){
 const marks=new Map();
 return {remember(draft,results){for(const [key,ok] of Object.entries(results||{}))if(typeof ok==='boolean')marks.set(key,{value:JSON.stringify(draft[key]),ok});},get(key,draft){const m=marks.get(key);if(!m)return null;if(m.value!==JSON.stringify(draft[key])){marks.delete(key);return null}return m.ok},clear(){marks.clear()}};
}
export function mark(node,ok){if(!node)return;const value=ok===true?'correct':ok===false?'incorrect':null;
 if(value){node.dataset.m3Feedback=value;node.title=(node.dataset.m3OriginalTitle??(node.dataset.m3OriginalTitle=node.title||''))+(node.dataset.m3OriginalTitle?' · ':'')+(ok?'✓ Zuzena':'✗ Okerra');}else{delete node.dataset.m3Feedback;if(node.dataset.m3OriginalTitle!==undefined){node.title=node.dataset.m3OriginalTitle;delete node.dataset.m3OriginalTitle;}}
}
export function legend(node){if(!node)return;const parent=node.parentElement;if(!parent||parent.querySelector('.m3-feedback-legend'))return;const el=document.createElement('small');el.className='m3-feedback-legend';el.innerHTML='<span>✓ Berdea: zuzena</span> · <span>✗ Gorria: okerra</span>';node.after(el);}
