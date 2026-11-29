import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {QUIZ,SLOTS,CARTOON_PAGES} from '../js/m3-cartoon.mjs';
import {FIELDS} from '../js/m3-fachoda.mjs';
import {CLUES,IDENTITIES,TERRITORIES} from '../js/m3-enigma.mjs';
import {CASES,fieldId} from '../js/m3-jury.mjs';
import {juryGrade} from '../scripts/m3-jury-grade.mjs';

const origin=process.env.M3_ORIGIN || 'http://127.0.0.1:8773';
const output=process.env.M3_OUTPUT || 'test-output';
const routeUrl=origin+'/berlingo-areto-sekretua.html?preview=1&tour=1&station=jury&phase=3';
const browser=await chromium.launch({executablePath:process.env.M3_CHROMIUM,headless:true,args:['--no-sandbox']});
const fixture=Object.fromEntries(CASES.flatMap(item=>[
  [fieldId(item,'verdict'),'egia'],
  [fieldId(item,'argument'),item.arguments[0][0]],
  [fieldId(item,'evidence'),item.evidence.slice(0,item.count)],
]));
const grade=juryGrade(fixture);

function auth(role) {
  return `window.supabase={createClient:()=>({
    auth:{getUser:async()=>({data:{user:{id:"tour-qa"}}}),getSession:async()=>({data:{session:{access_token:"tour-fixture"}}})},
    from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:${JSON.stringify(role)}}})})})})
  })};`;
}

await mkdir(output,{recursive:true});
try {
  const student=await browser.newPage();
  await student.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:auth('student')}));
  await student.goto(routeUrl,{waitUntil:'domcontentloaded'});
  await student.waitForURL('**/index.html');
  assert.equal(await student.locator('#berlin:visible').count(),0);
  await student.close();

  const page=await browser.newPage({viewport:{width:1440,height:960}});
  page.setDefaultTimeout(12000);
  const failures=[];
  const optionalAtlasArt=/\/assets\/m3-atlas-(library|frame|grain|engravings|seal|wood)67\.webp$/;
  page.on('pageerror',error=>failures.push(error.message));
  page.on('response',res=>{
    if (!res.url().startsWith(origin)||res.status()<400||res.url().endsWith('/favicon.ico')) return;
    // V74 deliberately supports the public-art fallback when the optional V67 pack is absent.
    if (res.status()===404&&optionalAtlasArt.test(res.url())) return;
    failures.push(res.status()+' '+res.url());
  });
  await page.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:auth('teacher')}));
  let validations=0;
  await page.route('**/__room6_preview/verify',route=>{
    validations++;
    assert.equal(route.request().headers().authorization,'Bearer tour-fixture');
    const {draft}=route.request().postDataJSON();
    return route.fulfill({json:grade(draft)?
      {status:'approved',receipt:{scope:'preview',rooms:[1,2,3,4,5,6],completedAt:'2026-11-28T15:00:00.000Z'}}:
      {status:'rejected'}});
  });
  await page.goto(routeUrl);
  const station=page.locator('#station');
  const data=(key,value)=>page.locator('[data-'+key+(value===undefined?'':'="'+value+'"')+']');
  const click=(key,value)=>data(key,value).click();
  async function state(count,available,active) {
    const expected=Array.from({length:available},(_,i)=>i+1);
    await page.waitForFunction(({count,active})=>{
      const header=document.querySelector('#station')?.open?'#m3-dialog-header':'#m3-room-header';
      const node=document.querySelector(header);
      return node?.querySelector('.m3-progress43')?.textContent===count+' / 6' &&
        Number(node.querySelector('[aria-current="step"]')?.dataset.m3Room)===active;
    },{count,active});
    const activeHeader=active===1&&!(await station.evaluate(el=>el.open))?page.locator('#m3-room-header'):page.locator('#m3-dialog-header');
    assert.deepEqual(await activeHeader.locator('[data-m3-room]:enabled').evaluateAll(els=>els.map(el=>Number(el.dataset.m3Room))),expected);
    assert.equal(await activeHeader.locator('.is-complete[data-m3-room]').count(),count);
  }
  async function room(number) {
    const open=await station.evaluate(el=>el.open);
    await page.locator((open?'#m3-dialog-header':'#m3-room-header')+' [data-m3-room="'+number+'"]').click();
  }
  async function shot(name) {
    await page.evaluate(()=>Promise.all([...document.images].filter(img=>img.getBoundingClientRect().width).map(img=>img.decode().catch(()=>{}))));
    await page.screenshot({path:output+'/'+name+'.png'});
  }

  await state(0,1,1);
  assert.equal(await station.evaluate(el=>el.open),false,'Direct jury link must not bypass the guided route');
  assert.equal(await page.locator('#next-exercise').isDisabled(),true);
  await shot('00-inicio-medallones');

  await click('open','act');
  for (const clause of ['date','agents','goal']) await data('clause',clause).check();
  for (const [i,choice] of ['expansion','tension','berlin'].entries()) await data('chain',i).selectOption(choice);
  await click('act-seal');
  await state(0,1,1);
  await shot('01-berlin-akta');
  await click('act-seal');
  await click('audit-scope','almost');
  for (const id of [1,3]) await page.locator('button[data-audit-arrow="'+id+'"]').click();
  await click('audit-swap');
  await click('audit-seal');
  await state(0,1,1);
  await shot('02-berlin-mapa');
  await click('audit-seal');
  for (const clue of QUIZ) {
    await click('quiz-clue',clue.id);
    await click('quiz-answer',clue.expected);
  }
  await click('quiz-seal');
  await click('quiz-seal');
  for (const part of CARTOON_PAGES) {
    for (const id of part.slots) {
      await click('karik-card',SLOTS.find(item=>item.id===id).expected);
      await click('karik-slot',id);
    }
    await click('karik-seal');
  }
  await state(1,2,1);
  await shot('03-berlin-karikatura');
  await click('karik-seal');
  await page.locator('#verify').click();
  await room(2);

  await state(1,2,2);
  assert.equal(await data('fach-page',1).isDisabled(),true);
  for (const [color,points,country] of [['red',['N','S'],'uk'],['blue',['W','E'],'fr']]) {
    await click('fach-color',color);
    for (const point of points) await click('fach-point',point);
    await click('fach-flag',country);
    await click('fach-axis',color);
  }
  await click('fach-seal');
  await shot('04-fachoda-ejes');
  await click('fach-next');
  await page.locator('.fach-region[data-fach-region="sudan"]').click();
  await click('fach-year','1898');
  await click('fach-seal');
  await shot('05-fachoda-sudan');
  await page.locator('#station-body[aria-busy="true"]').waitFor({state:'hidden'});
  await click('fach-next');
  await data('fach-slot','cause').waitFor();
  for (const item of FIELDS) {
    await click('fach-slot',item.id);
    await page.locator('[data-fach-fragment="'+item.expected+'"][data-field="'+item.id+'"]').click();
    await click('fach-slot',item.id);
  }
  await click('fach-seal');
  await state(2,3,2);
  await shot('06-fachoda-telegrama');

  await room(3);
  await state(2,3,3);
  await page.locator('[data-atlas-build="74"]').waitFor();
  assert.equal(await page.locator('.atlas74-cartouche-inner').count(),10);
  const atlas={india:'uk',egypt:'uk',suez:'uk',algeria:'fr',tunisia:'fr',morocco:'fr',indochina:'fr',swafrica:'de',cameroon:'de',eafrica:'de'};
  for (const [id,value] of Object.entries(atlas)) await data('atlas-territory',id).selectOption(value);
  for (const [id,value] of Object.entries({uk:'ns',fr:'ew',de:'late'})) await data('atlas-strategy',id).selectOption(value);
  for (const id of ['fr','uk']) await click('atlas-rival',id);
  await state(2,3,3);
  await click('atlas-seal');
  await state(3,4,3);
  await shot('07-atlas-sellado');

  await room(4);
  await state(3,4,4);
  for (const [box,clue] of Object.entries(CLUES)) {
    await click('enigma-clue',box);
    await click('enigma-envelope',box);
    await data('enigma-reading').selectOption('yes');
    await data('enigma-comprehension').selectOption(clue.answer);
    if (box==='A') await shot('08-enigma-expediente');
    await click('enigma-continue');
  }
  for (const [box,id] of Object.entries(IDENTITIES)) await data('enigma-id',box).selectOption(id);
  await click('enigma-check-identities');
  for (const item of TERRITORIES) {
    await click('enigma-card',item.id);
    await click('enigma-box',item.box);
  }
  await click('enigma-seal');
  await state(4,5,4);
  await shot('09-enigma-sellado');

  await room(5);
  await page.locator('.cinema-guide-dialog').waitFor();
  assert.equal(await page.locator('.cinema-guide-art').count(),4);
  await shot('10-cine-guia');
  await click('cinema-help-close');
  const films=[
    ['a','ru',{siberia:'siberia',direction:'himalaya-india',china:'china'}],
    ['b','us',{occupation:'philippines-puerto-rico',cuba:'control',war:'war-1898'}],
    ['c','jp',{annex:'formosa-korea',manchuria:'manchuria',rivals:'china-russia'}],
  ];
  const cinemaOption=(field,option)=>page.locator('[data-cinema-field="'+field+'"] [data-cinema-option="'+option+'"]').click();
  for (const [film,country,fields] of films) {
    const clip=data('cinema-screen');
    if (await clip.getAttribute('data-intro')==='true') await click('cinema-skip');
    await cinemaOption('t_'+film+'_sender',country);
    await page.getByRole('button',{name:'EGIAZTATU POTENTZIA',exact:true}).click();
    for (const [field,answer] of Object.entries(fields)) await cinemaOption('t_'+film+'_'+field,answer);
    await click('cinema-check');
    if (film!=='c') await state(4,5,5);
    await shot('11-cine-film-'+film);
    if (film!=='c') await click('cinema-next');
  }
  await state(5,6,5);
  await click('cinema-final');
  await click('cinema-skip');
  await page.getByText('HIRU FILMAK BERRESKURATUTA',{exact:true}).waitFor();
  await shot('12-cine-tres-sellos');

  await room(3);
  await state(5,6,3);
  assert.equal(await data('atlas-territory','india').inputValue(),'uk');
  await room(6);
  await state(5,6,6);
  await shot('13-jurado-entrada');
  await click('jury','enter');
  await click('jury','instructions');
  await page.getByRole('button',{name:'Ulertuta, jarraitu'}).click();
  await shot('14-jurado-archivo');
  for (const [i,item] of CASES.entries()) {
    await page.locator('.jury-folder[data-index="'+i+'"]').click();
    const choice=(kind,id)=>page.locator('[data-jury="choose"][data-kind="'+kind+'"][data-id="'+id+'"]').click();
    await choice('verdict',fixture[fieldId(item,'verdict')]);
    for (const id of fixture[fieldId(item,'evidence')]) await choice('evidence',id);
    await choice('argument',fixture[fieldId(item,'argument')]);
    await click('jury','archive');
  }
  await room(5);
  assert.match(await data('cinema-decisions').textContent(),/12 \/ 12/);
  await room(6);
  assert.equal(await page.locator('.jury-meter progress').getAttribute('value'),'18');
  await click('jury','review');
  await shot('15-jurado-revision');
  await click('jury','verify');
  await page.locator('.jury-folder-seal').first().waitFor();
  await state(6,6,6);
  await page.locator('.jury-folder-seal').last().evaluate(el=>Promise.all(el.getAnimations().map(animation=>animation.finished)));
  await shot('16-ceremonia');
  await page.locator('.jury-final-passport').waitFor();
  assert.equal(await page.locator('.mp-earned').count(),0,'The preview must not award the real passport');
  await page.getByText('Irakaslearen baimenaren zain',{exact:false}).waitFor();
  await state(6,6,6);
  await shot('17-salon-y-pasaporte');
  await room(2);
  await state(6,6,2);
  assert.equal(await page.locator('.fach-scene').getAttribute('data-phase'),'2');
  assert.equal(await page.locator('.fach-tg-slot55.is-filled').count(),3);
  await room(6);
  await page.locator('.jury-final-passport').waitFor();
  await state(6,6,6);
  await page.setViewportSize({width:390,height:844});
  await shot('18-salon-movil');
  assert.equal(validations,1);
  assert.deepEqual(failures,[]);
  console.log('M3 tour: six rooms, sequential gates, six medallions, retained answers and simulated ceremony verified');
} finally {
  await browser.close();
}
