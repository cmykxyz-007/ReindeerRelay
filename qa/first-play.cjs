const {main,open}=require('./browser.cjs');const assert=require('node:assert/strict');const {freeze,step}=require('./clock.cjs');
main(async b=>{
 for(const rm of ['reduce','no-preference']){
  const {page,state,click,snap,clean}=await open(b,1280,720,{reducedMotion:rm},freeze);
  await step(page);await click('help');await step(page,30);
  const lesson=page.locator('#lesson');assert.equal(await lesson.count(),1,'no visual lesson for nonreaders');
  const pixels=()=>lesson.evaluate(c=>c.toDataURL());const start=await pixels();assert.ok(start.length>10000);
  await snap(`guide-${rm}`);await step(page,1980);const other=await pixels();assert.equal(start===other,rm==='reduce');
  await step(page,300);await snap(`guide-hop-${rm}`);await step(page,1900);await click('back');
  await page.keyboard.press('Enter');await state('setup');await page.keyboard.press('Enter');await state('aim');await step(page,100);await snap(`entry-${rm}`);
  await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowUp');for(let i=0;i<16;i++)await page.keyboard.press('ArrowLeft');
  await page.keyboard.down('Space');await step(page,0);await step(page,750);await page.keyboard.press('h');await page.keyboard.up('Space');await step(page,3500);await state('success');
  await page.keyboard.down('Enter');await state('aim');await page.keyboard.down('Enter');await page.keyboard.up('Enter');await state('aim');
  await page.keyboard.press('Space');await step(page,4400);await state('miss');await page.keyboard.press('Enter');await state('aim');
  await page.keyboard.press('Escape');await click('help');await page.keyboard.press('Escape');await state('pause');await click('quit');await page.keyboard.press('Escape');await state('pause');await click('resume');await state('aim');await clean();
 }
});
