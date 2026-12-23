const assert=require('node:assert/strict');const {main,open}=require('./browser.cjs');const {freeze,step}=require('./clock.cjs');
main(async b=>{
 const {page,click,state,clean,snap,action}=await open(b,1280,720,{reducedMotion:'reduce'},freeze);
 const key=s=>page.keyboard.press(s),num=async id=>Number((await page.locator('#'+id).innerText()).replace(/[^0-9]/g,''));
 await step(page);await click('play');await click('start');await state('aim');
 assert.equal(await page.locator('#angle').count(),1,'no alternate way to set angle');
 await key('ArrowUp');await click('higher');await key('ArrowLeft');await click('weaker');assert.equal(await num('angle'),44);assert.equal(await num('power'),86);
 await page.mouse.move(196,442);await page.mouse.down();await page.mouse.move(67,509);await key('Escape');await page.mouse.up();await state('aim');assert.equal(await num('angle'),44);
 for(let i=0;i<14;i++)await key('ArrowLeft');assert.equal(await num('power'),72);
 await page.keyboard.down('Space');await step(page,0);await step(page,750);await state('flight');await page.keyboard.down('Space');assert.equal(await action('hop').isEnabled(),true);await page.keyboard.up('Space');
 await key('Space');await step(page,20);assert.ok(await action('hop').isDisabled());await snap('hop');await key('Escape');await state('pause');
 const buffer=()=>page.evaluate(()=>document.querySelector('canvas').toDataURL());const before=await buffer();await step(page,2000);assert.ok(before===await buffer());await click('resume');await step(page,0);await step(page,50);assert.ok(before!==await buffer());
 await step(page,4000);await state('success');await clean();
});
