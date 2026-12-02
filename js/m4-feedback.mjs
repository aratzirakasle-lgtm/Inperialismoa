// Shared immediate feedback for Mission 4. Neutral items reveal nothing until chosen.
export function feedbackChoice(node,correct,{label='',fill=false}={}){
 if(!node)return;
 if(correct==null){delete node.dataset.m4Answer;delete node.dataset.m4Fill}
 else{node.dataset.m4Answer=correct?'correct':'incorrect';if(fill)node.dataset.m4Fill='true';else delete node.dataset.m4Fill}
 const base=label||node.dataset.m4BaseLabel||node.getAttribute('aria-label')||node.textContent.trim();
 if(base){node.dataset.m4BaseLabel=base;node.setAttribute('aria-label',base+(correct==null?'':correct?' · Zuzena':' · Okerra'))}
}
export const feedbackText=correct=>correct?'✓ Zuzena':'✗ Okerra';
export function installFeedbackStyles(){
 if(document.getElementById('m4-answer-style'))return;
 const style=document.createElement('style');style.id='m4-answer-style';style.textContent=`
 [data-m4-answer="correct"]{--m4-answer:#a6e39c;--m4-answer-bg:#245d37}
 [data-m4-answer="incorrect"]{--m4-answer:#ff9e8d;--m4-answer-bg:#922f2b}
 body [data-m4-answer]{outline:3px solid var(--m4-answer)!important;outline-offset:-3px!important;box-shadow:inset 0 0 0 2px var(--m4-answer),0 0 9px var(--m4-answer)!important}
 body [data-m4-answer="incorrect"]{outline-style:dashed!important}
 body [data-m4-answer][data-m4-fill]{background:var(--m4-answer-bg)!important;color:#fff!important}
 body [data-m4-answer][data-m4-fill] :is(.choice-label,.option-copy,.claim-body,.wheel-label,.plaque-text,.toggle-mark,.mark){color:#fff!important}
 body [data-m4-answer]:focus-visible{outline-offset:3px!important}
 .m4-feedback-guide{font:600 14px/1.45 Georgia,serif;color:#f5e5bb;background:#20372c;border:1px solid #a68a58;padding:8px 12px;border-radius:4px;margin:6px auto;max-width:1450px;text-align:center}
 .m4-feedback-guide strong{color:#b4edaf}
 .m4-feedback-guide em{color:#ffc0b0;font-style:normal}
 .m4-clue-target{position:absolute!important;transform:translate(-50%,-50%);width:30px;height:30px;border-radius:50%;border:2px solid #ffebac!important;background:#593e24b8!important;color:#fff3cb!important;box-shadow:0 0 12px #ffe08d!important;display:grid;place-items:center;pointer-events:auto!important;cursor:pointer;z-index:5;font-weight:bold}
 .m4-clue-target:focus-visible{outline:3px solid white;outline-offset:3px}
 .m4-feedback-context{margin:8px 0;font:inherit;line-height:1.4}
 `;document.head.append(style)
}
export function feedbackGuide(host,copy){
 if(!host||host.querySelector('.m4-feedback-guide'))return;
 const guide=document.createElement('p');guide.className='m4-feedback-guide';guide.textContent=copy+' · ';
 const good=document.createElement('strong');good.textContent='✓ Berdea: zuzena';const bad=document.createElement('em');bad.textContent='✗ Gorria: okerra';guide.append(good,' · ',bad);host.append(guide)
}
if(typeof document!=='undefined')installFeedbackStyles();
