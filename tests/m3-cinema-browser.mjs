import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = process.env.CINEMA_ORIGIN || 'http://127.0.0.1:8765';
const path = '/berlingo-areto-sekretua.html';
const url = origin + path + '?preview=1&station=cinema';
const output = process.env.CINEMA_OUTPUT || 'test-output';
const browser = await chromium.launch({
  headless:true, executablePath:process.env.CINEMA_CHROMIUM,
  channel:process.env.SMOKE_USE_CHROME === '1' ? 'chrome' : undefined, args:['--no-sandbox'],
});
const visualFixture = {t_a_sender:'ru',t_a_siberia:'siberia',t_a_direction:'himalaya-india',t_a_china:'china',t_b_sender:'us',t_b_occupation:'philippines-puerto-rico',t_b_cuba:'control',t_b_war:'war-1898',t_c_sender:'jp',t_c_annex:'formosa-korea',t_c_manchuria:'manchuria',t_c_rivals:'china-russia'};
const mock = role => `window.supabase={createClient:()=>({
  rpc:async(name,args)=>({data:name==='mission3_check_cinema_decision'&&${JSON.stringify(visualFixture)}[args.p_field]===args.p_value,error:null}),
  auth:{getUser:async()=>({data:{user:${role ? '{id:"preview-test"}' : 'null'}},error:null})},
  from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:${JSON.stringify(role)}},error:null})})})})
})};`;

try {
  await mkdir(output,{recursive:true});
  for (const role of ['student',null,'teacher']) {
    const gate = await browser.newPage();
    await gate.route('https://cdn.jsdelivr.net/**',route => route.fulfill({contentType:'application/javascript',body:mock(role)}));
    await gate.goto(role === 'teacher' ? origin + path + '?station=cinema' : url);
    await gate.waitForURL('**/index.html');
    assert.equal(await gate.locator('.m3-cinema').count(),0);
    await gate.close();
  }
  const page = await browser.newPage({
    viewport:{width:1440,height:960},
    ...(process.env.CINEMA_VIDEO === '1' && {recordVideo:{dir:output,size:{width:1440,height:960}}}),
  });
  const errors = [];
  let authChecks = 0;
  page.on('pageerror',error => errors.push(error.message));
  await page.route('https://cdn.jsdelivr.net/**',route => {
    authChecks++;
    return route.fulfill({contentType:'application/javascript',body:mock('teacher')});
  });
  await page.goto(url);
  const root = page.locator('.m3-cinema');
  const screen = root.locator('[data-cinema-screen]');
  await root.waitFor();
  assert.equal(await root.getAttribute('data-cinema-build'),'urratsez2');
  const verifyLabels=async()=>{const options=await root.locator('[data-cinema-option]').evaluateAll(els=>els.map(el=>({label:el.getAttribute('aria-label'),text:el.textContent.trim()})));assert.equal(options.length,12);assert.ok(options.every(o=>o.text===o.label&&o.text.length>1),JSON.stringify(options));await root.locator('[data-cinema-option]').evaluateAll(async els=>{for(const el of els){const imgs=[...el.querySelectorAll('.cinema-answer-image')];if(!imgs.length)throw Error('Missing illustrated answer: '+el.dataset.cinemaOption);if(el.querySelector('.cinema-choice-lamp'))throw Error('Unnecessary indicator on answer: '+el.dataset.cinemaOption);await Promise.all(imgs.map(async img=>{for(let attempt=0;attempt<2;attempt++){try{await img.decode();return;}catch(error){if(attempt===1)throw error;await new Promise(resolve=>setTimeout(resolve,200));}}}));if(imgs.some(img=>!img.naturalWidth||img.alt!==''))throw Error('Invalid answer art');}});};
  await verifyLabels();
  const assets = {
    room:[1672,941], train:[1432,876], 'train-wheel':[136,136], ship:[1414,1036],
    'reel-front':[230,230], 'reel-back':[217,217], projector:[825,1083],
    walnut:[740,106], dial:[117,117], button:[58,58],
  };
  await root.evaluate(async (_, assets) => {
    await Promise.all(Object.entries(assets).map(async ([key,[width,height]]) => {
      const img = new Image();
      img.src = './assets/m3-cinema/premium/' + key + '.webp';
      await img.decode();
      if (img.naturalWidth !== width || img.naturalHeight !== height) throw Error('Invalid artwork: ' + key);
    }));
  },assets);
  const projector = root.locator('.cinema-projector');
  assert.equal(await projector.count(),1);
  assert.equal(await projector.locator('.cinema-projector-body').isVisible(),false);
  assert.equal(await projector.locator('.cinema-reel:visible').count(),2);
  const visibleChoices = async () => {
    const faults = await root.locator('.cinema-control').evaluateAll(controls => controls.flatMap(control => {
      const outer = control.getBoundingClientRect();
      const actions = control.closest('.cinema-desk').querySelector('[data-cinema-reset]').getBoundingClientRect();
      const lockedMobile = matchMedia('(max-width:480px)').matches && control.dataset.result === 'locked';
      if (lockedMobile ? outer.top < actions.bottom - 1 : outer.bottom > actions.top + 1) {
        return ['Overlapping controls: ' + control.dataset.cinemaField];
      }
      return [...control.querySelectorAll('h3,output:not(.cinema-accessible-choice),button')].filter(el => {
        const bounds = el.getBoundingClientRect();
        return bounds.top < outer.top - 1 || bounds.bottom > outer.bottom + 1 ||
          bounds.left < outer.left - 1 || bounds.right > outer.right + 1 ||
          (el.textContent.trim() && el.scrollWidth > el.clientWidth + 1);
      }).map(el => {const b=el.getBoundingClientRect();return {field:control.dataset.cinemaField,element:el.textContent?.trim()||el.getAttribute('aria-label'),overflow:[b.top-outer.top,b.bottom-outer.bottom,b.left-outer.left,b.right-outer.right],scroll:el.scrollWidth-el.clientWidth};});
    }));
    assert.deepEqual(faults,[]);
    const issues = await root.locator('[data-cinema-option]').evaluateAll(buttons => buttons.flatMap(button => {
      const art=button.querySelector('.cinema-answer-art'), label=button.querySelector('.cinema-answer-label');
      const b=button.getBoundingClientRect(), a=art.getBoundingClientRect(), l=label.getBoundingClientRect();
      const tolerance=2;
      return a.width < 23 || a.height < 12 || a.right > l.left+tolerance || l.right>b.right+tolerance ||
        l.top<b.top-tolerance || l.bottom>b.bottom+tolerance || l.scrollWidth>l.clientWidth+tolerance
        ? [{id:button.dataset.cinemaOption,button:[b.width,b.height],art:[a.width,a.height],label:[l.width,l.height],overflow:[l.top-b.top,l.bottom-b.bottom]}] : [];
    }));
    assert.deepEqual(issues,[]);
  };

  const image = () => screen.evaluate(async el => {
    const src = getComputedStyle(el).getPropertyValue('--shot').trim().slice(5,-2);
    if (!src) throw Error('Missing scene source');
    const img = new Image();
    img.src = src;
    try { await img.decode(); } catch { throw Error('Undecodable backdrop: ' + src); }
    return src.endsWith('.svg') ? img.naturalWidth > 0 : img.naturalWidth >= 800;
  });
  const shot = async name => {
    assert.equal(await image(),true);
    await page.screenshot({path:`${output}/m3-cinema-${name}.png`});
  };
  const choose = (field, option) => root.locator(`[data-cinema-field="${field}"] [data-cinema-option="${option}"]`).click();
  const control = field => root.locator(`[data-cinema-field="${field}"]`);
  const act = field => control(field).locator('[data-cinema-act]').click();
  const watch = async field => { await page.waitForFunction(id=>document.querySelector('[data-cinema-field="'+id+'"]').dataset.watched==='true',field,{timeout:15000}); };
  const count = root.locator('[data-cinema-decisions]');
  const check = root.locator('[data-cinema-check]');
  const skip = root.locator('[data-cinema-skip]');
  const pause = root.locator('[data-cinema-pause]');
  const next = root.locator('[data-cinema-next]');
  const identity = root.getByRole('button',{name:'EGIAZTATU POTENTZIA',exact:true});
  const replayIntro = root.getByRole('button',{name:'SARRERA BERRIRO IKUSI',exact:true});
  const clue = screen.locator('.cinema-intro-clue p');
  const activeStep = root.locator('.cinema-flow [aria-current="step"]');
  const feedback = root.locator('.cinema-identity-feedback');
  const verifyIntro = async (frame, text) => {
    assert.equal(await screen.getAttribute('data-intro'),'true');
    assert.equal(await root.getAttribute('data-running'),'true');
    assert.equal(await activeStep.getAttribute('data-flow-step'),'intro');
    assert.equal(await clue.textContent(),text);
    assert.equal(await clue.isVisible(),true);
    assert.ok((await screen.evaluate(el => el.style.getPropertyValue('--shot'))).includes(frame + '.webp'));
    assert.equal(await root.locator('.cinema-control[data-result="locked"]').count(),3);
    assert.equal(await root.locator('.cinema-control[data-result="locked"] button:not(:disabled)').count(),0);
    assert.equal(await root.getByText('Lehenik potentzia asmatu behar duzu.',{exact:true}).isVisible(),true);
    assert.equal(await identity.isDisabled(),true);
    assert.equal(await check.isVisible(),false);
  };
  const guide = root.locator('.cinema-guide-dialog');
  await guide.waitFor({state:'visible'});
  assert.equal(await guide.locator('li').count(),4);
  const guideArt = guide.locator('.cinema-guide-art');
  assert.equal(await guideArt.count(),4);
  await guideArt.evaluateAll(async imgs => {
    await Promise.all(imgs.map(async img => {
      await img.decode();
      if (!img.naturalWidth || !img.naturalHeight) throw Error('Guide image unavailable: ' + img.src);
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d'); ctx.drawImage(img,0,0);
      if (!ctx.getImageData(0,0,c.width,c.height).data.some((a,i)=>i%4===3&&a<255)) throw Error('Missing transparency: '+img.src);
    }));
  });
  for (const [width,height] of [[1280,720],[390,844],[1440,960]]) {
    await page.setViewportSize({width,height});
    const layout = await guide.evaluate(el => ({
      width:el.scrollWidth<=el.clientWidth+1,
      art:[...el.querySelectorAll('.cinema-guide-art')].every(img=>{const a=img.getBoundingClientRect(),b=img.nextElementSibling.getBoundingClientRect();return a.width>=48&&a.right<=b.left+1;})
    }));
    assert.deepEqual(layout,{width:true,art:true});
    await page.screenshot({path:`${output}/m3-cinema-00-guia-ilustrada-${width}.png`});
  }
  await page.screenshot({path:`${output}/m3-cinema-00-argibideak.png`});
  await root.locator('[data-cinema-help-close]').click();
  await page.waitForFunction(() => document.querySelector('[data-cinema-screen]').dataset.intro === 'true');
  await verifyIntro('siberia','Nire inperioa Asiako kontinentean barrena hedatu zen, batez ere lurrez.');
  await page.waitForTimeout(500);
  await shot('01-intro-a');
  assert.equal(await root.locator('.cinema-film-label').allTextContents().then(a => a.join(',')),'A FILMA,B FILMA,C FILMA');
  assert.equal(await root.locator('[data-cinema-film="b"]').isDisabled(),true);
  assert.equal(await page.locator('#m3-dialog-header [data-m3-room="6"]').isDisabled(),false);
  assert.equal(await root.locator('[data-cinema-final]').isDisabled(),true);
  await page.waitForFunction(() => document.querySelector('[data-cinema-screen]').dataset.intro === 'false');
  assert.equal(await activeStep.getAttribute('data-flow-step'),'identity');
  assert.equal(await clue.isVisible(),true);
  await choose('t_a_sender','jp');
  const wrongChoice = control('t_a_sender').locator('[data-cinema-option="jp"]');
  assert.equal(await wrongChoice.getAttribute('data-verdict'),'neutral');
  assert.equal(await identity.isDisabled(),true);
  await act('t_a_sender');
  assert.equal(await identity.isDisabled(),true);
  assert.equal(await skip.isDisabled(),true);
  await watch('t_a_sender');
  await identity.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  assert.equal(await wrongChoice.getAttribute('data-verdict'),'wrong');
  assert.equal(await feedback.textContent(),'Ez da zuzena. Irakurri pista berriro eta saiatu berriz.');
  assert.equal(await root.locator('[data-result="wrong"].cinema-montage-frame').count(),1);
  assert.equal(await root.locator('.cinema-control[data-result="locked"] button:not(:disabled)').count(),0);
  assert.equal(await check.isVisible(),false);
  await shot('10-potencia-incorrecta');
  await replayIntro.click();
  await verifyIntro('siberia','Nire inperioa Asiako kontinentean barrena hedatu zen, batez ere lurrez.');
  await skip.click();
  assert.equal(await feedback.getAttribute('data-status'),'wrong');

  const dial = control('t_a_sender').locator('[data-cinema-dial]');
  await dial.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  assert.notEqual(await dial.evaluate(el => getComputedStyle(el).outlineStyle),'none');
  await dial.press('ArrowRight');
  assert.equal(await control('t_a_sender').locator('output').textContent(),'Errusia');
  assert.equal(await control('t_a_sender').getAttribute('data-result'),'selected');
  await act('t_a_sender');
  await watch('t_a_sender');
  await identity.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  assert.equal(await control('t_a_sender').locator('[data-cinema-option="ru"]').getAttribute('data-verdict'),'right');
  assert.match(await feedback.textContent(),/1\/4 zuzen.*Zer hartu/);
  assert.equal(await root.locator('[data-cinema-film="a"] .cinema-film-label').textContent(),'Errusia');
  assert.match(await root.locator('[data-cinema-edit-title]').textContent(),/^Errusia/);
  assert.equal(await activeStep.getAttribute('data-flow-step'),'film');
  assert.equal(await root.locator('.cinema-control[data-result="locked"]').count(),2);
  assert.equal(await control('t_a_sender').locator('[data-cinema-dial]').isDisabled(),true);
  assert.equal(await root.locator('[data-cinema-count]').textContent(),'0 / 3 film berreskuratuta');
  assert.equal(await identity.isVisible(),false);
  assert.equal(await check.isVisible(),true);
  await shot('02-potencia-identificada');
  assert.equal(await check.isDisabled(),true);
  for(const [id,label] of [['formosa','Formosa'],['puerto-rico','Puerto Rico']]){
    await choose('t_a_siberia',id);
    await act('t_a_siberia');
    assert.match(await screen.evaluate(el=>el.style.getPropertyValue('--shot')),new RegExp('/'+id+'\\.webp'));
    assert.equal(await screen.locator('.cinema-symbol').evaluate(el=>el.childElementCount),0);
    assert.equal(await screen.getAttribute('data-draft'),'true');
    assert.equal(await screen.locator('.cinema-caption strong').textContent(),label);
    await shot('02b-hartu-'+id);
    await watch('t_a_siberia');
    await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
    assert.equal(await control('t_a_siberia').getAttribute('data-result'),'wrong');
    assert.equal(await control('t_a_direction').locator('[data-cinema-option]').first().isDisabled(),true);
  }
  await choose('t_a_siberia','siberia');
  const lever = control('t_a_siberia').locator('[data-cinema-act]');
  const box = await lever.boundingBox();
  await page.mouse.move(box.x + box.width/2,box.y + box.height/2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width/2 + 29,box.y + box.height/2 - 14,{steps:4});
  await page.mouse.up();
  await page.waitForFunction(() => document.querySelector('.m3-cinema').dataset.running === 'true');
  assert.equal(await screen.locator('.cinema-symbol').evaluate(el=>el.childElementCount),0);
  const train = screen.locator('.cinema-train');
  assert.match(await train.locator('img').getAttribute('src'),/premium\/train\.webp$/);
  const wheel = screen.locator('.cinema-train-wheel');
  const reels = root.locator('.cinema-reel i');
  const transform = el => el.evaluate(node => getComputedStyle(node).transform);
  const wheelStart = await transform(wheel);
  const reelStarts = await Promise.all([0,1].map(i => transform(reels.nth(i))));
  const trainStart = (await train.boundingBox()).x;
  await page.waitForTimeout(520);
  assert.ok((await train.boundingBox()).x > trainStart + 10);
  assert.notEqual(await transform(wheel),wheelStart);
  for (const [i,start] of reelStarts.entries()) assert.notEqual(await transform(reels.nth(i)),start);
  assert.ok(await screen.locator('.cinema-steam i').first().evaluate(el => Number(getComputedStyle(el).opacity)) > 0);
  await pause.click();
  await shot('03-locomotora');
  assert.equal(await root.getAttribute('data-paused'),'true');
  const trainTransform = () => train.evaluate(el => getComputedStyle(el).transform);
  await page.waitForTimeout(35);
  const pausedTransform = await trainTransform();
  await page.waitForTimeout(170);
  assert.equal(await trainTransform(),pausedTransform);
  await root.locator('[data-cinema-notes]').click();
  assert.equal(await root.locator('.cinema-notes-dialog').isVisible(),true);
  await root.locator('[data-notes-file]').setInputFiles({name:'ikasgelako-apunteak.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4')});
  assert.match(await root.locator('[data-notes-link]').getAttribute('href'),/^blob:.*#page=22$/);
  await root.locator('[data-notes-close]').click();
  assert.equal(await count.textContent(),'2 / 12 erabaki osatuta');
  await pause.click();
  await watch('t_a_siberia');
  await root.locator('[data-cinema-replay]').click();
  assert.equal(await screen.getAttribute('data-motion'),'true');
  await page.locator('#return').click();
  await root.waitFor({state:'detached'});
  await page.locator('#m3-room-header [data-m3-room="5"]').click();
  assert.equal(await count.textContent(),'2 / 12 erabaki osatuta');
  assert.equal(await root.getAttribute('data-running'),'false');
  assert.equal(await control('t_a_direction').locator('[data-cinema-option]').first().isDisabled(),true);
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  assert.equal(await control('t_a_siberia').getAttribute('data-result'),'right');
  await choose('t_a_direction','himalaya-india');
  await act('t_a_direction');
  await page.waitForSelector('.cinema-effect--direction');
  await watch('t_a_direction');
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await choose('t_a_china','cape-verde');
  await act('t_a_china');
  assert.match(await screen.evaluate(el=>el.style.getPropertyValue('--shot')),/cape-verde\.webp|The_Valley_at_Paul/);
  assert.equal(await screen.locator('.cinema-map').isVisible(),false);
  await page.waitForTimeout(540);
  await shot('03b-cabo-verde-paisaje');
  await watch('t_a_china');
  await choose('t_a_china','china');
  await act('t_a_china');
  await page.waitForSelector('.cinema-effect--arrive');
  assert.equal(await check.isDisabled(),true);
  await watch('t_a_china');
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  assert.equal(await root.locator('[data-cinema-count]').textContent(),'1 / 3 film berreskuratuta');
  assert.equal(await control('t_a_siberia').locator('[data-cinema-dial]').isDisabled(),true);
  await shot('11-primer-sello');
  await next.click();

  await verifyLabels();
  await visibleChoices();
  await verifyIntro('cuba','Nire hedapena Karibera eta Ozeano Barera iritsi zen.');
  await shot('04-intro-b-caribe');
  await page.waitForFunction(() => document.querySelector('[data-cinema-screen]').style.getPropertyValue('--shot').includes('philippines.webp'));
  await verifyIntro('philippines','Nire hedapena Karibera eta Ozeano Barera iritsi zen.');
  await page.waitForTimeout(550);
  await shot('04b-intro-b-pacifico');
  await skip.click();
  await choose('t_b_sender','us');
  await root.locator('[data-cinema-film="a"]').click();
  assert.equal(await screen.getAttribute('data-intro'),'false');
  await root.locator('[data-cinema-film="b"]').click();
  assert.equal(await screen.getAttribute('data-intro'),'false');
  assert.equal(await control('t_b_sender').locator('[data-cinema-option="us"]').getAttribute('aria-pressed'),'true');
  assert.equal(await root.locator('.cinema-control[data-result="locked"]').count(),3);
  await act('t_b_sender');
  await watch('t_b_sender');
  await identity.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await choose('t_b_occupation','philippines-puerto-rico');
  await act('t_b_occupation');
  const ship = screen.locator('.cinema-ship');
  assert.match(await ship.locator('.cinema-premium-vehicle-image').getAttribute('src'),/premium\/ship\.webp$/);
  assert.match(await ship.locator('.cinema-reflection').getAttribute('src'),/premium\/ship\.webp$/);
  const boatStart = (await ship.boundingBox()).x;
  await page.waitForTimeout(630);
  assert.ok((await ship.boundingBox()).x > boatStart + 10);
  assert.ok(await screen.locator('.cinema-wake').evaluate(el => Number(getComputedStyle(el).opacity)) > 0);
  await pause.click();
  await shot('05-barco');
  await pause.click();
  await watch('t_b_occupation');
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await choose('t_b_cuba','annex');
  assert.equal(await screen.locator('.cinema-effect--annex').count(),0);
  assert.equal(await screen.locator('.cinema-draft').isVisible(),true);
  await watch('t_b_cuba');
  assert.equal(await check.isDisabled(),false);
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  assert.equal(await control('t_b_cuba').getAttribute('data-result'),'wrong');
  assert.equal(await control('t_b_war').locator('[data-cinema-option]').first().isDisabled(),true);
  assert.equal(await root.locator('[data-cinema-film="c"]').isDisabled(),true);
  await choose('t_b_cuba','control');
  await page.waitForTimeout(650);
  assert.equal(await screen.locator('.cinema-effect--control').count(),1);
  await pause.click();
  await shot('06-control-cuba');
  await pause.click();
  await watch('t_b_cuba');
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await choose('t_b_war','war-1898');
  await act('t_b_war');
  await watch('t_b_war');
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await screen.getByText('Filipinak',{exact:true}).waitFor();
  await screen.getByText('Puerto Rico',{exact:true}).waitFor();
  await pause.click();
  await shot('06b-puerto-rico-verificado');
  await next.click();

  await verifyLabels();
  await visibleChoices();
  await verifyIntro('japan','Asiako ekialdeko uharteetatik abiatu zen nire hedapena.');
  await page.waitForTimeout(500);
  await shot('07-intro-c');
  await skip.click();
  await choose('t_c_sender','jp');
  await act('t_c_sender');
  await watch('t_c_sender');
  await identity.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await choose('t_c_annex','formosa-korea');
  await act('t_c_annex');
  await page.waitForTimeout(650);
  await pause.click();
  await shot('08-anexion');
  await pause.click();
  await watch('t_c_annex');
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await choose('t_c_manchuria','manchuria');
  await act('t_c_manchuria');
  await page.waitForTimeout(650);
  await pause.click();
  await shot('09-protectorado');
  await pause.click();
  await watch('t_c_manchuria');
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await choose('t_c_rivals','china-russia');
  await act('t_c_rivals');
  assert.equal(await screen.locator('.cinema-map').isVisible(),false);
  assert.match(await screen.evaluate(el=>el.style.getPropertyValue('--shot')),/china.webp/);
  await page.setViewportSize({width:1280,height:720});
  await visibleChoices();
  await page.waitForTimeout(550);
  await shot('09b-mandos-1280');
  await watch('t_c_rivals');
  await page.setViewportSize({width:1440,height:960});
  await check.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
  await screen.locator('.cinema-caption strong').filter({hasText:/^Japonia$/}).waitFor();
  await page.waitForTimeout(550);
  await pause.click();
  await shot('07b-japon-proyeccion');
  await skip.click();
  assert.equal(await root.locator('[data-cinema-count]').textContent(),'3 / 3 film berreskuratuta');
  assert.equal(await count.textContent(),'12 / 12 erabaki osatuta');
  assert.equal(await page.locator('#m3-dialog-header [data-m3-room="6"]').isDisabled(),false);
  await shot('12-tres-sellos');
  await root.locator('[data-cinema-final]').click();
  await page.waitForTimeout(500);
  await shot('13-proyeccion-final');
  await skip.click();
  await screen.getByText('HIRU FILMAK BERRESKURATUTA').waitFor();
  await shot('13b-placa-final');
  // Exercise the ending on the second pass without recording another full screening.
  if (page.video()) await page.clock.install();
  await root.locator('[data-cinema-final]').click();
  if (page.video()) await page.clock.runFor(27000);
  await screen.getByText('HIRU FILMAK BERRESKURATUTA').waitFor({timeout:32000});
  assert.equal(await root.locator('.cinema-seal:visible').count(),3);

  await root.locator('[data-cinema-reset]').click();
  await root.locator('.cinema-reset-dialog [value="cancel"]').click();
  assert.equal(await root.locator('.cinema-seal:visible').count(),3);
  await root.locator('[data-cinema-reset]').click();
  await root.locator('.cinema-reset-dialog [value="confirm"]').click();
  await root.getByText('0 / 12 erabaki osatuta',{exact:true}).waitFor();
  assert.equal(await count.textContent(),'0 / 12 erabaki osatuta');
  for (const [width,height] of [[1920,1080],[1440,960],[1366,768],[1280,720],[1024,768],[820,600],[390,844]]) {
    await page.setViewportSize({width,height});
    await page.locator('#station').evaluate(el => { el.scrollTop = 0; });
    assert.equal(await root.evaluate(el => el.scrollWidth > el.clientWidth + 1),false,`Overflow at ${width}`);
    if (width >= 1280) {
      const [frame, actions] = await Promise.all([page.locator('#station').boundingBox(),root.locator('.cinema-actions').boundingBox()]);
      assert.ok(actions.y + actions.height <= frame.y + frame.height,`Controls require scrolling at ${width} × ${height}`);
    }
    await visibleChoices();
    if (width === 1024) assert.equal(await projector.locator('.cinema-projector-body').isVisible(),true);
    if (width === 1280) {
      const [projection, knob] = await Promise.all([
        screen.boundingBox(),control('t_a_sender').locator('[data-cinema-dial]').boundingBox(),
      ]);
      assert.ok(projection.width >= 590 && projection.height >= 295,'Projection aperture lost usable space');
      assert.ok(knob.width >= 42 && knob.height >= 42,'Dial target is too small');
      const plate=await control('t_a_sender').locator('[data-cinema-option]').first().boundingBox();assert.ok(plate.width>65&&plate.height>=20,'Choice plate too small');
    }
    if (width !== 390) await shot(`14-${width}x${height}`);
    if (width === 390) {
      await shot('15-movil');
      await control('t_a_sender').locator('[data-cinema-dial]').click();
      assert.equal(await count.textContent(),'1 / 12 erabaki osatuta');
      await identity.scrollIntoViewIfNeeded();
      await shot('15b-movil-consola');
      await choose('t_a_sender','ru');
      await act('t_a_sender');
      await watch('t_a_sender');
      await identity.click();await page.waitForFunction(()=>document.querySelector('.m3-cinema')?.dataset.verifying!=='true');
      assert.equal(await activeStep.getAttribute('data-flow-step'),'film');
    }
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await choose('t_a_siberia','siberia');
  await act('t_a_siberia');
  assert.equal(await screen.getAttribute('data-motion'),'false');
  assert.ok(authChecks > 0);
  assert.deepEqual(errors,[]);
  await page.close();
  if (page.video()) await page.video().saveAs(`${output}/m3-cinema-demo.webm`);
  console.log('Cinema: teacher gate, 12 decisions, playback, reset, responsive layout and browser captures verified.');
} finally {
  await browser.close();
}
