const assert=require('node:assert/strict');const {main,open}=require('./browser.cjs');
main(async b=>{
  const {page,click,state,clean,snap}=await open(b);
  await state('home');await click('play');await click('start');await state('aim');
  await snap('play');await page.mouse.move(195,445);await page.mouse.down();await page.mouse.move(141,474);await page.mouse.up();
  await state('flight');await state('miss');await snap('miss');await click('retry');await state('aim');
  await page.mouse.move(195,445);await page.mouse.down();await page.mouse.move(77,551,{steps:9});await page.mouse.up();
  await state('flight');await state('success');assert.match(await page.locator('#ui').innerText(),/Delivered!/);
  await snap('delivery');await click('next');await state('aim');await page.keyboard.press('Escape');await state('pause');
  await click('quit');await click('confirm');await state('home');await clean();
});
