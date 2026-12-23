// Measured, never inferred from image dimensions. All states are entered via controls.
const {main,open,dir}=require('./browser.cjs');const {freeze,step}=require('./clock.cjs');const {sizes,measure}=require('./measure.cjs');const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
main(async b=>{
 const issues=[],casesRun=[];
 for(const [w,h] of sizes){
  const {page,click,action,clean,snap,errors}=await open(b,w,h,{reducedMotion:'reduce',hasTouch:w<1000},freeze);
  async function check(screen,picture=false){
    await step(page,24);
    const data=await page.evaluate(measure,[w,h,screen]);
    if(data.issues.length)issues.push(...data.issues);casesRun.push([w,h,screen,data.cls,data.buttons,data.scroll]);
    if(picture||data.issues.length)await snap(`geometry-${w}-${h}-${screen}`);
  }
  const interest=[320,390,568,844,1280].includes(w);
  await check('home',interest);await click('language');await check('es');await click('help');await check('help',interest);await click('back');await click('play');await click('cup');await check('cup',interest);
  await click('team');await check('team');await click('names');await check('edit');
  await page.locator('input').first().fill('WWWWW <&> ÁÉÍ');await click('saveNames');await click('start');await check('aim',interest);
  await click('fly');await check('flight');await click('pause');await check('pause');await click('resume');await step(page,3800);await check('handoff');
  await click('next');await click('fly');await step(page,4300);await check('miss');await click('assist');await check('helped');
  await click('pause');await click('quit');await check('confirm');await click('confirm');await click('play');for(let i=2;i<8;i++)await click('plus');await click('names');await check('names-8',interest);await click('saveNames');
  await click('cup');await click('short');await click('start');for(let i=0;i<24;i++){await click('fly');await step(page,4300);if(i===0)await check('cup-turn',interest);await click('next')}
  if(await page.locator('.winners').count()){issues.push(`${w}×${h} finish: eight-way tie repeats the scoreboard`)}
  await check('finish',interest);await click('card');await check('card',interest);
  await click('back');await click('home');await click('play');await click('solo');await check('solo-setup',interest);await click('start');await check('solo-aim');
  for(let i=0;i<6;i++){await click('fly');await step(page,6500);if(i===0)await check('solo-turn');await click('next')}
  await check('solo-finish',interest);await clean();
 }
 fs.writeFileSync(path.join(dir,'geometry.json'),JSON.stringify({issues,casesRun},null,2));console.log(`${casesRun.length} states across ${sizes.length} layouts, ${issues.length} problems`,issues.slice(0,28));assert.equal(issues.length,0);
});