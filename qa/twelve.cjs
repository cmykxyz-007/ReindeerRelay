// The long route through the real screens: every house is reachable, readable and finishable.
const assert=require('node:assert/strict');const {main,open}=require('./browser.cjs');const {freeze,step}=require('./clock.cjs');
main(async b=>{
  const {page,click,state,snap,clean}=await open(b,1280,720,{reducedMotion:'reduce'},freeze);
  await step(page);await click('play');await click('start');
  const seen=[],helped=[],pilots=[];
  for(let n=0;n<12;n++){
    await state('aim');await step(page,30);await snap(`house-${n+1}`);
    seen.push(await page.locator('.address strong').innerText());pilots.push(await page.locator('#who').innerText());
    assert.match(await page.locator('.address small').innerText(),new RegExp(`${n+1} / 12`,'i'));
    await click('fly');await step(page,5200);
    if(await page.evaluate(()=>document.body.dataset.scene)==='miss'){helped.push(n+1);await click('assist');await step(page,30);await click('fly');await step(page,5200)}
    await state('success');await click('next');
  }
  await state('finish');assert.match(await page.locator('.summary').innerText(),/12\s*\/\s*12/);
  assert.equal(new Set(seen).size,12);assert.deepEqual(pilots,Array.from({length:12},(_,i)=>`Player ${i%2+1}`));
  console.log('houses',seen.join(', '),'| default aim missed at',helped.join(','));await clean();
});
