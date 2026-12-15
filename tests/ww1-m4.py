"""Smoke test of the teacher edition, course reader, 18 student tasks and classroom bridge."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
out=Path('test-output/ww1-m4')
keys=json.loads(re.search("constant jsonb := '([^']+)'",Path('supabase/migrations/20261215220000_ww1_m4.sql').read_text())[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_default_timeout(4000)
 def shot(n):
  page.evaluate('Promise.all(Array.from(document.images, i=>i.decode()))')
  page.screenshot(path=str(out/(str(n)+'.jpg')),quality=87,full_page=True)
 def do(a):page.locator('[data-a="'+str(a)+'"]:visible').first.click()
 def go(n):page.select_option('#jump',str(n))
 def size(n):
  w,h=page.evaluate('[document.body.scrollWidth,document.body.scrollHeight]')
  if w>page.viewport_size['width'] or h>page.viewport_size['height']+2:print('size',n,w,h)
  assert w<page.viewport_size['width']+3,(n,w,h)
 page.context.set_offline(True)
 page.goto((out/'Irakaslea.html').resolve().as_uri())
 assert page.locator('#jump option').count()==28,errors
 for n in range(28):
  go(n);shot(n);size(n)
  page.click('#read')
  page.locator('.paperView img').evaluate('el=>el.decode()')
  page.click('#x')
 for w in [390,768]:
  page.set_viewport_size(dict(width=w,height=844))
  for n in range(28):
   go(n);size(n)
   if n in [2,4,9,13,16,24]:shot('mobile'+str(w)+'-'+str(n))
 assert not errors,errors
 page.set_viewport_size(dict(width=1366,height=768))
 page.goto((out/'Praktika.html').resolve().as_uri())
 for n in [1,2,3]:do('go:'+str(n))
 for i,key in enumerate(keys):
  print('phase',i,flush=True)
  if i%3==0:do('go:'+str(4+4*(i//3)))
  do('check')
  assert 'Osatu' in page.inner_text('#feedback')
  for r,k in enumerate(key):
   if i in (0,1,2,3,4,7,8,9,10,15,17) or (i==16 and r<3):do('pick:'+str(r))
   if i==10:do('answer')
   if i in [5,6,11,12,13] or i==14 and r==5 or i==16 and r>=3:
    for _ in range(([2,1,1,2,1][r] if i==12 else k+1)):do('turn:'+str(r))
   elif i==16:do('place:'+str(k))
   else:
    if i==14:do('ink:'+str(k))
    do('set:'+str(r)+':'+str(k))
    if i==0:do('capture')
  if i==0:
   do('pick:0');do('set:0:0');do('capture');do('check')
   assert 'Berrikusi' in page.inner_text('#feedback')
   do('pick:0');do('set:0:1');do('capture')
   page.reload();page.locator('.panorama').wait_for()
  if i==17:
   do('letter');page.fill('textarea','Bakea <b>…</b>');page.click('#x')
  shot('done'+str(i));do('check')
  assert page.locator('dialog[open]').count(),(i,errors)
  if i==16:
   assert page.locator('.exhibit strong').all_text_contents()==['Japoniako ordezkaritza','Emakume aliatuen konferentzia','Panafrikar Kongresua']
   for row,term in enumerate(['Arraza-berdintasuna','Sufragioa','Du Bois']):
    assert term in page.locator('.exhibit article').nth(row).inner_text()
  if i in [0,1,13,16]:shot('success'+str(i))
  page.locator('dialog [data-a=advance]').click()
 assert 'Leihoak' in page.inner_text('main') and not page.locator('.stamp').count()
 page.click('#case');do('museum')
 assert page.locator('.exhibit article').count()==3
 page.click('#x');do('letter')
 assert page.locator('textarea').input_value()=='Bakea <b>…</b>'
 assert not errors,errors
 page.context.set_offline(False)
 page.goto('http://127.0.0.1:8833/tests/ww1-m4-frame.html')
 def enter():
  page.locator('.world-m4').press('Enter')
  f=page.frame_locator('.ww1-m4-frame')
  f.locator('h1').wait_for()
  return f
 page.evaluate("start(null,true)")
 f=enter()
 f.locator('#jump').select_option('26')
 assert not page.evaluate('calls')
 page.evaluate("start('a:b')")
 f=enter()
 assert not f.locator('aside').is_visible()
 assert not errors,errors
 b.close()
