const assert=require('node:assert/strict');const {main,open}=require('./browser.cjs');
main(async b=>{
 for(const [w,h] of [[390,844],[844,390],[768,1024]]){
  const {page,action,clean,snap,state}=await open(b,w,h,{hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const tap=name=>action(name).tap();
  await tap('language');await tap('play');await tap('short');await tap('start');await state('aim');
  const cdp=await page.context().newCDPSession(page),s=Math.max(.6,Math.min(w/1280,h/720)),cx=w/2,cy=h/2;
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,identifier:1}]});
  await touch('touchStart',cx,cy);await touch('touchMove',cx-85*s,cy+76*s);await touch('touchCancel');await state('aim');
  assert.equal(await page.locator('#power').innerText(),'88%');
  await touch('touchStart',cx,cy);for(let n=1;n<=8;n++)await touch('touchMove',cx-118*s*n/8,cy+106*s*n/8);await snap('touch-'+w);
  await touch('touchEnd');await state('flight');await state('success');assert.match(await page.locator('h2').innerText(),/Entregado/i);await tap('next');await tap('higher');await tap('stronger');
  assert.equal(await page.locator('#angle').innerText(),'40°');assert.equal(await page.locator('#power').innerText(),'81%');await tap('pause');await tap('resume');await state('aim');
  await tap('fly');await state('flight');await page.touchscreen.tap(cx,cy);await page.waitForSelector('button[data-action="hop"]:disabled');await clean();console.log('Touch path OK',w,h);
 }
});
