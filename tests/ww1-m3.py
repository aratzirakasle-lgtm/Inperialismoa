"""Run from repository root with a local HTTP server on port 8833 and Playwright."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,re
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
  page.screenshot(path='docs/ww1-m3/'+name+'.jpg',quality=84)
 def check(t):
  click('check')
  assert page.locator('#feedback').inner_text()==t
 def assign(j,k):
  click('pick'+str(j));click('set'+str(k))
 def layout():
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.wait_for_function('[...document.images].every(i=>i.complete&&i.naturalWidth)')
 shot('start')
 click('open');click('start')
 assert page.locator('nav button:disabled').count()==5
 for i,key in enumerate(keys):
  print(i,flush=True)
  layout()
  if i%3==0:shot('scene'+str(i//3+1))
  click('phase'+str(i))
  layout()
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
   if i==10:click('layer1')
   for j,k in enumerate(key):assign(j,k if j else (k+1)%2)
   check('Berrikusi erantzun guztiak eta saiatu berriro.')
   assign(0,key[0])
  if i in (8,17):page.fill('textarea','Nire gogoeta <b>…</b>')
  if i in (3,6,10,17):shot('desk'+str(i))
  check('Atala gaindituta.')
  if i==4:
   page.reload()
   assert page.locator('.active').get_attribute('data-act')=='phase5'
  else:click('next')
  assert not errors,errors
 assert page.locator('.ending').count()==1 and not page.locator('.stamp').count()
 page.reload();page.click('#book');click('read2')
 assert '<b>' in page.inner_text('#myNote')
 page.click('#dismiss')
 for w in (390,768):
  page.set_viewport_size(dict(width=w,height=844))
  for i in range(18):
   click('go'+str(i//3));layout()
   if i==2:shot('device'+str(w))
   click('phase'+str(i));layout()
   if i==10:shot('map'+str(w))
 assert not errors,errors
 b.close()
