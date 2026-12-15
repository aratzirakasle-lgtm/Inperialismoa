"""Run from repository root with a local HTTP server on port 8833 and Playwright."""
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import json,re
Path("test-output/ww1-m3").mkdir(parents=True,exist_ok=True)
keys=json.loads(re.search("constant jsonb := '([^']+)'",Path("supabase/migrations/20261215140000_ww1_m3.sql").read_text())[1])
url='http://127.0.0.1:8833/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.set_default_timeout(7000)
 page.goto(url+'urte-erabakigarria.html')
 def click(a):page.locator('[data-act="'+a+'"]').first.click()
 def shot(name):
  page.evaluate("Promise.all(Array.from(document.images, i => i.decode()))")
  page.screenshot(path='test-output/ww1-m3/'+name+'.jpg',quality=84)
 def check(t):
  click('check')
  assert page.locator('#feedback').inner_text()==t
 def assign(j,k):
  click('pick'+str(j));click('set'+str(k))
 def layout():
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.wait_for_function('[...document.images].every(i=>i.complete&&i.naturalWidth)')
 page.click('#sound')
 assert page.get_attribute('#sound','aria-pressed')=='true'
 page.click('#sound')
 shot('start')
 click('open');click('start')
 assert page.locator('nav button:disabled').count()==5
 for i,key in enumerate(keys):
  print(i,flush=True)
  layout()
  if i%3==0:shot('scene'+str(i//3+1))
  click('phase'+str(i))
  layout()
  if i==0:
   page.evaluate('''() => Promise.all(Array.from({length:6},(_,i)=>{
    const image=new Image()
    image.src=getComputedStyle(document.querySelector('main')).getPropertyValue('--paper'+i).split('"')[1]
    return image.decode()
   }))''')
  page.evaluate('''() => Promise.all(['--stock','--folio','--wood'].map(key=>{
   const image=new Image()
   image.src=getComputedStyle(document.querySelector('main')).getPropertyValue(key).split('"')[1]
   return image.decode()
  }))''')
  if i in (0,1,6,8,15):shot('startDesk'+str(i))
  assert page.locator('.brief section').evaluate('el => getComputedStyle(el).borderImageSource !== "none"')
  for item in page.locator('.letter,.folder,.target,.slip,.mapcase,.fragments').all():
   assert item.evaluate('el => getComputedStyle(el).borderImageSource !== "none"')
  if i in (3,10,12):
   click('unroll')
   page.locator('#mapZoom').press('End')
   assert page.locator('#spread .mapWindow').evaluate('el=>el.scrollWidth>el.clientWidth')
   page.locator('#mapZoom').press('Home')
   if i==10:page.locator('#bigCompare').press('End')
   if i==12:click('folioLayer2')
   shot('atlas'+str(i))
   click('resume')
  click('doc')
  page.locator('#magnify').press('ArrowRight')
  click('flip')
  assert page.locator('.verso').count()==1
  click('resume')
  click('source0')
  click('source1')
  if i==6:shot('sources')
  click('resume')
  check('Osatu eremu guztiak.')
  if i in (0,9,12,15):
   for j,k in enumerate(key[::-1]):
    click('order'+str(k))
    if i==0 and j==0:
     page.reload()
     assert page.locator('.file button:enabled').count()==1
   check('Berrikusi erantzun guztiak eta saiatu berriro.')
   for _ in key:click('remove0')
   for k in key:click('order'+str(k))
  else:
   if i==10:click('layer1');page.locator('#compare').press('Home');page.locator('#compare').press('End')
   for j,k in enumerate(key):assign(j,k if j else (k+1)%2)
   check('Berrikusi erantzun guztiak eta saiatu berriro.')
   assign(0,key[0])
  if i in (8,17):page.click("summary");page.fill('textarea','Zer aldatuko da Éliseren tailerrean?' if i==8 else 'Nolakoa izango da etxerako bidea?')
  page.evaluate("window.scrollTo(0,0)")
  if i in (8,17):
   assert page.locator('textarea').evaluate('el=>el.getBoundingClientRect().bottom<=document.querySelector(".bar").getBoundingClientRect().top')
  shot('desk'+str(i))
  if i in (8,17):page.fill('textarea','Nire gogoeta <b>…</b>')
  check('Atala gaindituta.')
  if i==4:
   page.reload()
   assert page.locator('.active').get_attribute('data-act')=='phase5'
  else:click('next')
  assert not errors,errors
 assert page.locator('.ending').count()==1 and not page.locator('.stamp').count()
 shot("end")
 page.reload();page.click('#book');click('leaf2');shot('diary');page.locator('dialog [data-act=read2]').click()
 assert '<b>' in page.inner_text('#myNote')
 page.click('#dismiss')
 for w in (390,768):
  page.set_viewport_size(dict(width=w,height=844))
  for i in range(18):
   click('go'+str(i//3));layout()
   if i==2:shot('device'+str(w))
   click('phase'+str(i));layout()
   if i==10:
    page.locator('.atlas').scroll_into_view_if_needed()
    shot('map'+str(w))
 assert not errors,errors
 page.set_viewport_size(dict(width=1366,height=768))
 page.goto(url+'tests/ww1-m3-frame.html')
 def enter():
  page.locator('.world-m3').focus()
  page.keyboard.press('Enter')
  return page.frame_locator('.ww1-m3-frame')
 frame=enter()
 frame.locator('.wax').wait_for()
 frame.locator('.wax').click()
 frame.locator('[data-act=start]').click()
 frame.locator('.pin.active').click()
 frame.locator('[data-act=order1]').click()
 page.reload()
 frame=enter()
 frame.locator('.file button:enabled').wait_for()
 page.evaluate("start('c:b')")
 enter().locator('.wax').wait_for()
 page.evaluate("start('a:d')")
 enter().locator('.wax').wait_for()
 page.evaluate("start(null,true)")
 frame=enter()
 frame.locator('[data-act=go5]').click()
 frame.locator('[data-act=phase17]').first.click()
 assert frame.locator('#views option').count()==26
 for screen in range(26):
  frame.locator('#views').select_option(str(screen))
  assert frame.locator('#views').input_value()==str(screen)
 assert frame.locator('.ending').count()==1
 assert frame.locator('.finalMemory').count()==6
 assert not page.evaluate('calls')
 page.evaluate("""() => {
  localStorage.setItem('ww1:m3:v1:a:b',localStorage.getItem('ww1:m3:v1:practice'))
  window.offline=true
  start('a:b')
 }""")
 frame=enter()
 frame.locator('#status [data-act=retry]').wait_for()
 assert not frame.locator('.stamp').count()
 # Saving or revisiting a task must not hide a failed server confirmation.
 frame.locator('[data-act=go2]').click()
 frame.locator('[data-act=phase8]').first.click()
 frame.locator('summary').click()
 frame.locator('textarea').fill('Gogoeta berria')
 frame.locator('#status [data-act=retry]').wait_for()
 page.evaluate('window.offline=false;window.rejectStamp=true')
 frame.locator('#status [data-act=retry]').click()
 frame.locator('#status [data-act=retry]').wait_for()
 assert not frame.locator('.stamp').count()
 page.evaluate('window.rejectStamp=false')
 frame.locator('#status [data-act=retry]').click()
 frame.locator('[data-act=go5]').click()
 frame.locator('[data-act=phase17]').first.click()
 frame.locator('[data-act=next]').click()
 frame.locator('.stamp').wait_for()
 frame.locator('#leave').click()
 page.locator('.ww1-m3-frame').wait_for(state='detached')
 assert not errors,errors
 # Full student journey through the actual parent-frame bridge, not a seeded completed draft.
 page.evaluate("start('student:full')")
 frame=enter()
 frame.locator('.wax').click()
 frame.locator('[data-act=start]').click()
 for i,correct in enumerate(keys):
  frame.locator('[data-act=phase'+str(i)+']').first.click()
  if i==0:
   frame.locator('[data-act=order1]').click()
   page.once('dialog',lambda dialog:dialog.dismiss())
   frame.locator('[data-act=reset]').click()
   assert frame.locator('.file button:enabled').count()==1
   page.once('dialog',lambda dialog:dialog.accept())
   frame.locator('[data-act=reset]').click()
   assert frame.locator('.file button:enabled').count()==0
  if i in (0,9,12,15):
   for k in correct:frame.locator('[data-act=order'+str(k)+']').click()
  else:
   for j,k in enumerate(correct):
    frame.locator('[data-act=pick'+str(j)+']').first.click()
    frame.locator('[data-act=set'+str(k)+']').first.click()
  frame.locator('[data-act=check]').click()
  if i<17:
   expect(frame.locator('#status')).to_contain_text(str(i+1)+'/18 atal baieztatuta',timeout=7000)
  frame.locator('[data-act=next]').click()
 frame.locator('.stamp').wait_for()
 assert frame.locator('.finalMemory').count()==6
 # Replay a completed task without changing the saved prefix or sending results.
 before=page.evaluate("localStorage.getItem('ww1:m3:v1:student:full')")
 calls=page.evaluate('calls')
 frame.locator('[data-act=go0]').click()
 frame.locator('[data-act=phase0]').first.click()
 page.once('dialog',lambda dialog:dialog.accept())
 frame.locator('[data-act=reset]').click()
 assert frame.locator('.file button:enabled').count()==0
 for k in keys[0]:frame.locator('[data-act=order'+str(k)+']').click()
 frame.locator('[data-act=check]').click()
 expect(frame.locator('#feedback')).to_contain_text('Praktika osatuta')
 assert page.evaluate("localStorage.getItem('ww1:m3:v1:student:full')")==before
 assert page.evaluate('calls')==calls
 frame.locator('#leave').click()
 page.locator('.ww1-m3-frame').wait_for(state='detached')
 # Fallback to session storage when durable storage refuses writes.
 page.add_init_script("""(() => {
  const write=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){
   if(this===localStorage&&k==='ww1:m3:v1:student:fallback')throw new Error('Storage unavailable')
   return write.call(this,k,v)
  }
 })()""")
 page.evaluate("start('student:fallback')")
 frame=enter()
 frame.locator('.wax').click()
 frame.locator('[data-act=start]').click()
 frame.locator('[data-act=phase0]').first.click()
 frame.locator('[data-act=order1]').click()
 assert 'Saio honetan gordeta' in frame.locator('#status').inner_text()
 frame.locator('#leave').click()
 page.locator('.ww1-m3-frame').wait_for(state='detached')
 frame=enter()
 frame.locator('.file button:enabled').wait_for()
 assert not errors,errors
 # The practice copy must run from disk with no network or server.
 page.context.set_offline(True)
 page.goto(Path('test-output/ww1-m3/Jeanen-egunkaria-2.html').resolve().as_uri())
 click('open');click('start')
 layout()
 page.locator('.pin.active').press('Enter')
 page.locator('[data-act=order1]').drag_to(page.locator('[data-slot="0"]'))
 assert page.locator('.filed').count()==1
 page.locator('[data-act=remove0]').press('Enter')
 assert page.locator('.filed').count()==0
 page.click('[data-act=close]')
 page.locator('.pin.extra').click()
 page.locator('#dismiss').press('Escape')
 page.set_viewport_size(dict(width=390,height=844))
 click('phase0')
 for k in keys[0]:click('order'+str(k))
 check('Atala gaindituta.')
 click('next');layout();shot('phone')
 assert not errors,errors
 # Navigate every teacher screen without answers or a network connection.
 page.set_viewport_size(dict(width=1440,height=900))
 page.goto(Path('test-output/ww1-m3/Moreau-Irakaslea.html').resolve().as_uri())
 assert page.locator('#views option').count()==26
 for screen in range(1,26):
  page.click('#nextView')
  assert page.locator('#views').input_value()==str(screen)
  if screen in (1,5,9,13,17,21,25):continue
  layout()
  if screen==12:shot('teacherLetter')
  if screen in (4,8,12,16,20,24):shot('chapter'+str(screen//4))
  click('inspectObject' if screen%2==0 else 'study')
  page.locator('dialog .detailPhoto').wait_for()
  layout()
  if screen==12:shot('teacherEvidence')
  if screen==12:page.click('#dismiss')
  else:click('resume')
 assert page.locator('.ending').count()==1
 page.set_viewport_size(dict(width=390,height=844))
 for k in ['6','15','18']:
  page.select_option('#views',k)
  click('unroll')
  page.locator('#mapZoom').press('End')
  layout()
  click('resume')
 page.select_option('#views','12')
 click('study');layout();shot('letterMobile')
 page.click('#dismiss')
 page.click('#prevView')
 assert page.locator('#views').input_value()=='11'
 # The closing panorama must not be squeezed by the six memories.
 for w,h in [(1440,900),(1366,768),(768,1024),(390,844)]:
  page.set_viewport_size(dict(width=w,height=h))
  for screen in range(26):
   page.select_option('#views',str(screen))
   layout()
   if screen==23 and w==390:
    assert page.locator('.folder').evaluate_all("els=>els.every(el=>el.getBoundingClientRect().width>200&&el.getBoundingClientRect().height<150)")
   if screen==25:
    assert page.locator('.ending').evaluate("""el=>{
     const a=el.querySelector('article').getBoundingClientRect(),b=el.getBoundingClientRect()
     return a.top>=b.top-1&&a.bottom<=b.bottom+1
    }""")
    assert page.locator('.finalArchive').evaluate("el=>el.getBoundingClientRect().top>=document.querySelector('.epilogue').getBoundingClientRect().bottom-1")
    page.screenshot(path='test-output/ww1-m3/final'+str(w)+'.jpg',quality=84,full_page=True)
 assert not errors,errors
 b.close()
