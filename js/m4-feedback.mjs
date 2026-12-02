// Post-check guidance only: never choose answers, write progress or grant seals.
export function wrongIndexes(actual,expected){return expected.map((value,i)=>actual[i]===value?-1:i).filter(i=>i>=0)}
export function clearReview(){
 for(const el of document.querySelectorAll('[data-m4-review]')){el.removeAttribute('data-m4-review');el.removeAttribute('aria-invalid')}
 document.getElementById('m4-review-feedback')?.remove()
}
export function showReview(entries,{panel=true}={}){
 clearReview();
 if(!entries.length)return;
 for(const {selector} of entries)if(selector)for(const el of document.querySelectorAll(selector)){el.dataset.m4Review='wrong';el.setAttribute('aria-invalid','true')}
 if(!panel)return;
 const box=document.createElement('section');box.id='m4-review-feedback';box.className='m4-review-feedback';box.setAttribute('role','status');box.setAttribute('aria-live','polite');box.setAttribute('aria-atomic','true');
 const title=document.createElement('strong');title.textContent='BERRIKUSI · '+entries.length+' atal';
 const list=document.createElement('p');list.textContent=entries.map(e=>e.label).join(' · ');
 const tip=document.createElement('p');tip.textContent='Markatutako erantzunak berrikusi eta egiaztatu berriro. Gainerako erantzunak ez aldatu beharrik gabe.';
 box.append(title,list,tip);
 const host=document.getElementById('m4-header-host');const header=document.querySelector('.m4-mission-header');
 if(host&&!host.hidden)host.append(box);else if(header)header.after(box);else (document.getElementById('viewport')||document.getElementById('room')||document.body.firstElementChild)?.before(box);
}
