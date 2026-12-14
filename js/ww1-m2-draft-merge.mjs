// Merge independent notebook choices only, never progression, resets or duplicate cards.
export function mergeWarMission2Notebook(base,local,remote,pages){
  if(!base||!local||!remote||!Array.isArray(pages)||base.done!==local.done||base.done!==remote.done||
    ![base,local,remote].every(s=>Array.isArray(s.answers)&&s.answers.length===pages.length))return null;
  const answers=[];
  for(let j=0;j<pages.length;j++){
    const p=pages[j],b=base.answers[j],l=local.answers[j],r=remote.answers[j];
    if(![b,l,r].every(a=>Array.isArray(a)&&a.length===p.rows.length))return null;
    const merged=[];
    for(let i=0;i<b.length;i++){
      if(j<base.done&&(l[i]!==b[i]||r[i]!==b[i]))return null;
      if(l[i]!==b[i]&&r[i]!==b[i]&&l[i]!==r[i])return null;
      merged[i]=l[i]===b[i]?r[i]:l[i];
    }
    const bank=merged.filter((v,i)=>v!==null&&p.rows[i].length===2);
    if(new Set(bank).size!==bank.length)return null;
    answers.push(merged);
  }
  return {answers,done:base.done};
}
