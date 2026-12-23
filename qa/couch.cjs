const assert=require('node:assert/strict');const {main,open}=require('./browser.cjs');const {freeze,step}=require('./clock.cjs');
main(async b=>{
  const {page,click,action,state,snap,clean}=await open(b,1280,720,{reducedMotion:'reduce'},freeze);
  const txt=()=>page.locator('#ui').innerText();
  const jump=async(ms=4400)=>step(page,ms);
  const draw=async n=>{await jump(12);await snap(n)};
  const player=()=>page.locator('#who').innerText();
  await step(page);await click('play');await state('setup');
  assert.equal(await action('team').count(),1,'missing team game selector');
  await click('plus');await click('names');
  for(const [i,name] of ['Sofi','Gus','Nico'].entries())await page.locator('input').nth(i).fill(name);
  await click('saveNames');await click('short');await draw('crew');await click('start');await state('aim');
  assert.equal(await player(),'Sofi');await draw('ready');await page.keyboard.press('Space');await jump();await state('success');await draw('pass');
  assert.match(await txt(),/Gus/);await click('next');assert.equal(await player(),'Gus');
  await click('fly');await jump();await state('miss');await draw('soft');await click('pass');
  assert.equal(await player(),'Nico');await click('fly');await jump();await state('miss');
  await click('assist');await state('aim');await click('fly');await jump();await state('success');await click('next');
  for(let n=2;n<6;n++){
    await state('aim');await draw('stop-'+n);await click('fly');await jump();await state('miss');await click('assist');await click('fly');await jump();await state('success');await click('next');
  }
  await state('finish');await draw('family-finish');assert.match(await txt(),/6\s*\/\s*6/);assert.match(await txt(),/Sofi/);
  await click('rematch');await state('aim');assert.equal(await player(),'Sofi');await page.keyboard.press('Escape');await click('quit');await click('confirm');
  await click('play');await click('minus');await click('cup');await click('short');await draw('cup-setup');await click('start');
  const sequence=[];
  for(let i=0;i<6;i++){
    await state('aim');sequence.push(await player());await page.keyboard.press('Space');await jump();
    assert.equal(await action('assist').count(),0);assert.equal(await action('retry').count(),0);await click('next');
  }
  assert.deepEqual(sequence,['Sofi','Gus','Gus','Sofi','Sofi','Gus']);
  await state('finish');assert.match(await page.locator('h2').innerText(),/tie/i);await draw('cup-tie');
  await click('home');await click('language');await state('home');assert.equal(await action('play').innerText(),'Jugar');await click('help');
  assert.match(await txt(),/corona/i);await click('back');await click('play');await click('team');await click('start');
  await state('aim');await draw('listos');await click('fly');await jump();await state('success');assert.match(await txt(),/Entregado/i);await clean();
});
