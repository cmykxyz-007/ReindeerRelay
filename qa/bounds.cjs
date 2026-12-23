const assert=require('node:assert/strict'),{open,main}=require('./browser.cjs');
main(async b=>{
 let {page,click,state,action,clean,snap}=await open(b);
 const key=k=>page.keyboard.press(k);
 await key('Tab');assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'play');await key('Enter');await state('setup');
 await click('names');await page.locator('input').first().fill('A <img> & H');await key('Space');await key('ArrowLeft');await key('h');await key('Enter');await state('names');await click('saveNames');await click('start');
 assert.equal(await page.locator('#who img').count(),0);assert.match(await page.locator('#who').innerText(),/^A <img>/);
 await page.mouse.move(195,445);await page.mouse.down();await page.mouse.move(124,523);await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.mouse.up();await state('pause');await click('resume');assert.equal(await page.locator('#angle').innerText(),'42°');
 await click('fly');await state('flight');await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await state('pause');await click('resume');await state('success');await click('next');
 await click('pause');await click('quit');await click('confirm');await state('home');
 if(await action('fullscreen').count()){
  for(const [i,expected] of ['Exit full screen','Full screen'].entries()){
    await click('fullscreen');await page.locator(`button[aria-label="${expected}"]`).waitFor({state:'visible'});assert.equal(await page.evaluate(()=>!!document.fullscreenElement),i===0);
  }
 }
 await click('play');await click('minus');await click('cup');assert.equal(await page.locator('#count').innerText(),'2');for(let i=2;i<8;i++)await click('plus');assert.ok(await action('plus').isDisabled());
 await click('names');await snap('eight');await key('Escape');await click('start');await state('aim');await clean();
});
