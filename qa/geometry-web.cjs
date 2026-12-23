// The same measurements on the screens only the web page has: Spanish at every size, English at four.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {launch,dir,sha}=require('./browser.cjs'),{freeze,step}=require('./clock.cjs'),{serve,service,connect,docs}=require('./web.cjs'),{sizes,measure}=require('./measure.cjs');
const Sky=require('../src/flight.js'),Party=require('../src/party.js');
(async()=>{
  const browser=await launch(),server=await serve(),issues=[];let states=0;
  try{
    const answer=await service(),flights=Party.solo.map(n=>[...Sky.courses[n].help,-1]);
    for(const initials of ['ANA','LUZ','BEN','ÑOÑ','WWW','TOM','EVA','MIA','LEO','SAM'])assert.equal((await answer(new Request('https://scores.example/reindeer-relay',{method:'POST',body:JSON.stringify({initials,flights})}))).status,200);
    for(const [w,h] of sizes)for(const locale of ['es-MX','en-US']){
      const picture=[320,390,844,1280].includes(w);if(locale==='en-US'&&!picture)continue;
      let cut=false;const context=await browser.newContext({viewport:{width:w,height:h},locale,reducedMotion:'reduce',hasTouch:w<1000}),page=await context.newPage();page.setDefaultTimeout(6000);
      await connect(context,answer,{cut:()=>cut});await page.addInitScript(freeze);await page.goto(server.site);await page.evaluate(()=>document.fonts.ready.then(()=>true));
      const click=a=>page.locator(`[data-action="${a}"]:visible`).click(),there=s=>page.locator(s).first().waitFor();
      async function check(name){
        await step(page,24);const found=(await page.evaluate(measure,[w,h,name])).issues;states++;issues.push(...found);
        if(picture||found.length)await page.screenshot({path:path.join(dir,`web-${w}-${locale.slice(0,2)}-${name}.png`)});
      }
      await step(page);await check('home');
      const even=async(what,edge)=>{const seen=await page.locator(what).evaluateAll((all,edge)=>all.map(e=>Math.round(e.getBoundingClientRect()[edge])),edge);if(seen.length<2||new Set(seen).size>1)issues.push(`${w}×${h} ${locale} ${what} ${edge} differ: ${seen}`)};
      await even('.home-actions .sub','top');cut=true;await click('top');await there('.failed');await check('no-connection');cut=false;await click('top');await there('.ranks');await check('top');
      await click('back');await click('play');await click('solo');await check('solo');await even('.modes .option','height');await click('start');
      for(let i=0;i<6;i++){await click('fly');await step(page,6500);if(i===0)await check('turn');await click('next')}
      await check('finish');await click('initials');await check('initials');await page.locator('#initials').fill('zzz');cut=true;await click('send');await there('#note:not(:empty)');await check('note');
      cut=false;await click('send');await there('.place');await check('placed');
      const mine=await page.locator('.ranks>.me').evaluateAll(all=>all.map(r=>[...r.children].map(c=>c.textContent).join(' ')));if(mine.join()!=='11 ZZZ 80 pts')issues.push(`${w}×${h} number 11 is not shown: ${mine}`);
      if(w>h&&h<=520){await click('back');await click('top');await there('.ranks');const [one,two]=await page.locator('.ranks>div').evaluateAll(all=>all.map(r=>r.getBoundingClientRect().left));if(one!==two)issues.push(`${w}×${h} ranks read across`)}await context.close();
    }
    console.log(`${states} states, ${issues.length} problems`,issues.slice(0,20));assert.equal(issues.length,0);
    console.log('PASS',sha(fs.readFileSync(path.join(docs,'index.html'))));
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
