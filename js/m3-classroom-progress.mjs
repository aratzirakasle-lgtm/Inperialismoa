/* Mission 3 uses the same eye, team emblem and confirmed-progress renderer as missions 1/2.
 * Preview must not fabricate a class or query another mission as a substitute.
 * A future authorized host may inject loadRows; it must return server-confirmed rows only.
 */
import {progressEyeMarkup,renderMission1ClassProgress} from './classroom-progress.js?v=m4-taldeak1';
export function mountMission3ClassProgress(target,{preview=true,loadRows,teamId=null,classId=null,missionId=3}={}){
  if(!target||target.querySelector('.m3-class-toggle'))return;
  const mission=missionId===4?4:3;
  if(!preview&&(typeof loadRows!=='function'||!teamId))return;
  const trigger=document.createElement('button');
  trigger.type='button';trigger.className='m1-class-toggle m3-class-toggle';
  trigger.title='Ikusi gelako taldeen aurrerapena';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML=progressEyeMarkup+'<span>Taldeen aurrerapena</span>';
  target.append(trigger);
  const dialog=document.createElement('dialog');
  dialog.className='m3-class-dialog';
  dialog.setAttribute('aria-label','Taldeen aurrerapena');
  dialog.innerHTML='<div class="m1-class-panel-head"><strong>'+mission+'. MISIOA · TALDEAK</strong><button type="button" class="m1-class-close" aria-label="Itxi">×</button></div><div class="m1-class-panel-body"><div class="m3-class-board" aria-live="polite"></div></div>';
  document.body.append(dialog);
  const board=dialog.querySelector('.m3-class-board');
  const close=dialog.querySelector('.m1-class-close');
  let rows=[],refreshing=false,error=false,timer,ownClass=classId;
  function paint(){
    if(preview){
      board.innerHTML='<div class="m3-class-preview"><p><strong>Irakaslearen aurrebista</strong></p><p>Ikasleen benetako aurrerapena '+mission+'. misioaren zerbitzariko egiaztapena erabilgarri dagoenean agertuko da.</p><div class="m1-class-grid m3-class-grid-preview" aria-label="Sei ariketa eta misioa"><span>TALDEA</span>'+[1,2,3,4,5,6,'M'].map(n=>'<span>'+n+'</span>').join('')+'</div><p class="m1-class-info">Ez dago egiaztatutako taldeen daturik aurrebista honetan.</p></div>';
    }else{
      board.innerHTML=renderMission1ClassProgress(rows,{ownTeamId:teamId,classId:ownClass,missionId:mission,showEmblems:true,error});
    }
  }
  async function refresh(){
    if(preview||refreshing||!dialog.open||document.hidden)return;
    refreshing=true;
    try{const data=await loadRows();const list=Array.isArray(data)?data:[];ownClass=classId||list.find(row=>String(row.team_id)===String(teamId))?.class_id||null;rows=ownClass?list.filter(row=>String(row.class_id)===String(ownClass)):[];error=!ownClass;}catch{error=true;}
    finally{refreshing=false;if(dialog.open)paint();}
  }
  trigger.addEventListener('click',()=>{if(dialog.open)return;paint();dialog.showModal();close.focus();void refresh();if(!preview)timer=setInterval(refresh,15000);});
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{clearInterval(timer);if(trigger.isConnected)trigger.focus({preventScroll:true});});
  function cleanup(){clearInterval(timer);if(dialog.open)dialog.close();dialog.remove();trigger.remove();window.removeEventListener('pagehide',onHide)}
  function onHide(e){if(!e.persisted)cleanup();else if(dialog.open)dialog.close()}
  window.addEventListener('pagehide',onHide);
  return cleanup;
}
