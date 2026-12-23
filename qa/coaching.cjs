const {main,open}=require('./browser.cjs');const {freeze,step}=require('./clock.cjs');const assert=require('node:assert/strict');
main(async b=>{
 const {page,click,action,state,snap,clean}=await open(b,1280,720,{reducedMotion:'reduce'},freeze);
 const ready=async()=>step(page,30),shoot=async()=>{await click('fly');await step(page,4900)};
 const next=async()=>{await click('next');await ready()};
 await ready();await click('play');await click('start');await shoot();await next();
 await shoot();await state('miss');const tip=await page.locator('.receipt p').first().innerText();
 assert.match(tip,/higher|more power/i,'recommends less power when arriving below the wreath');
 await snap('fixed-lesson');await click('assist');await ready();await snap('assist');await shoot();await state('success');await next();
 await click('pause');await click('quit');await click('confirm');await click('play');await click('cup');await click('short');await click('start');
 const drag=async()=>{await page.mouse.move(195,445);await page.mouse.down();await page.mouse.move(77,551);await ready()};
 await drag();await snap('cup-guide');
 const bright=await page.evaluate(()=>{let c=document.querySelector('#stage').getContext('2d'),d=c.getImageData(810,262,64,61).data,k=0;for(let i=0;i<d.length;i+=4)if(d[i]>240&&d[i+1]>240&&d[i+2]>222)k++;return k});
 assert.ok(bright<48,`Cup leaks late trajectory ${bright}`);
 await page.mouse.up();await step(page,4500);await state('success');assert.match(await page.locator('.points').innerText(),/\+20[0-9]|\+210/);
 await next();await shoot();await next();for(let i=0;i<4;i++){await shoot();await next()}
 await state('finish');await snap('cup-win');assert.match(await page.locator('.winners').innerText(),/Player 1/);await clean();
});
