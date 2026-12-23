const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');const {main,open,dir}=require('./browser.cjs');const {freeze,step}=require('./clock.cjs');
main(async b=>{
  const names=['Clara','Joaquín','Luna','Paco','Ari','René','Chispa','Nieve'];
  const sizes=process.env.ALL_CARDS?[1,2,3,4,5,6,7,8]:[8];
  for(const count of sizes){
    const {page,click,action,state,clean,snap}=await open(b,1280,720,{reducedMotion:'reduce',acceptDownloads:true},freeze);
    await step(page);if(count%2===0)await click('language');await click('play');await click('short');
    if(count===1)await click('minus');for(let i=2;i<count;i++)await click('plus');
    await click('names');for(let i=0;i<count;i++)await page.locator('input').nth(i).fill(names[i]);await click('saveNames');await click('start');
    for(let i=0;i<Math.max(6,count);i++){
      await click('fly');await step(page,4800);
      if(i>0){await state('miss');await click('assist');await click('fly');await step(page,4800)}
      await state('success');await click('next');
    }
    await step(page,30);await state('finish');await snap(`finish-${count}`);
    assert.ok(await action('rematch').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight-8),'play again below screen at largest party size');
    assert.equal(await action('card').count(),1,'no illustrated take-home reward');
    for(const name of names.slice(0,count))assert.ok((await page.locator('.board').innerText()).includes(name));
    await click('card');await step(page,60);await state('card');await snap('preview-'+count);
    const expected=Buffer.from((await page.locator('#card').evaluate(c=>c.toDataURL())).split(',')[1],'base64');
    const pending=page.waitForEvent('download');await click('download');const d=await pending;
    assert.equal(await d.failure(),null);assert.ok(d.suggestedFilename().endsWith('.png'));
    const output=path.join(dir,`postcard-${count}.png`);await d.saveAs(output);const bytes=fs.readFileSync(output);assert.ok(bytes.equals(expected));assert.equal(bytes.readUInt32BE(16),1600);assert.equal(bytes.readUInt32BE(20),1000);assert.ok(bytes.length>150000);
    await click('back');await state('finish');await click('rematch');await state('aim');assert.equal(await page.locator('#who').innerText(),names[0]);
    await clean();console.log('postcard',count,d.suggestedFilename(),bytes.length);
  }
});
