// Measured, never inferred from image dimensions. All states are entered via controls.
const {main,open,dir}=require('./browser.cjs');const {freeze,step}=require('./clock.cjs');const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const all=[[320,568],[375,667],[390,844],[768,1024],[568,320],[640,360],[667,375],[844,390],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1080]];
const cases=process.env.QUICK?all.filter(c=>process.env.QUICK.split(",").includes(String(c[0]))):all;
main(async b=>{
 const issues=[],casesRun=[];
 for(const [w,h] of cases){
  const {page,click,action,clean,snap,errors}=await open(b,w,h,{reducedMotion:'reduce',hasTouch:w<1000},freeze);
  async function check(screen,picture=false){
    await step(page,24);
    const data=await page.evaluate(([w,h,screen])=>{
      const issues=[];const hits=new Map(),cls=document.body.dataset.scene;
      function record(error){issues.push(`${w}×${h} ${screen}: ${error}`)}
      if(innerWidth!==w||innerHeight!==h||document.documentElement.scrollWidth>w)record('wrong viewport');
      for(const el of document.querySelectorAll('#ui button,#ui input,.tip,.address,.meter,.pilot,.inflight,.adjust,.veil,.sheet,.row,.setup-row')){
        const r=el.getBoundingClientRect(),id=el.dataset.action||el.className||el.tagName;
        if(!r.width||!r.height){record('hidden '+id);continue}
        // A text field may scroll a long name inside itself; its box must still fit.
        if(r.left<-.6||r.right>w+.6||(el.tagName!=='INPUT'&&el.scrollWidth>el.clientWidth+2))record('horizontal '+id+' '+[r.left,r.right,el.scrollWidth,el.clientWidth].map(Math.round));
        if(!el.closest('.veil')&&(r.bottom>h+.5||r.top<-.5))record('not in viewport '+id);
        if(el.matches('input,button:not([disabled])')){
          if(!el.getAttribute('aria-label')&&!el.textContent.trim())record('label '+id);
          if(r.width<43.9||r.height<43.9)record('target '+id+' '+[r.width,r.height]);
          if(r.bottom<=h&&r.top>=0&&!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))record('blocked '+id);
        }
        if(el.matches('button,.tip,.address,.pilot,.meter')){
          for(const [other,s] of hits){
            if(Math.min(s.right,r.right)-Math.max(s.left,r.left)>1 && Math.min(s.bottom,r.bottom)-Math.max(s.top,r.top)>1)record(`overlap ${id}+${other}`);
          }hits.set(id,r);
        }
      }
      const v=document.querySelector('.veil');
      if(v&&v.scrollWidth>v.clientWidth)record('panel spills horizontally');
      const start=document.querySelector('[data-action="start"]');if(start&&start.getBoundingClientRect().bottom>h-5)record('start below fold');
      return {issues,cls,buttons:document.querySelectorAll('button').length,scroll:v?v.scrollHeight-v.clientHeight:0};
    },[w,h,screen]);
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
  await check('finish',interest);await click('card');await check('card',interest);await clean();
 }
 fs.writeFileSync(path.join(dir,'geometry.json'),JSON.stringify({issues,casesRun},null,2));console.log(`${casesRun.length} states across ${cases.length} layouts, ${issues.length} problems`,issues.slice(0,28));assert.equal(issues.length,0);
});