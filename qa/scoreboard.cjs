// High score from start to finish: on the download, then on the web page with the scoreboard's real code behind it.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {launch,open,dir,sha}=require('./browser.cjs'),{freeze,step}=require('./clock.cjs'),{serve,service,connect,docs}=require('./web.cjs');
const {devices}=require(process.env.RELAY_PLAYWRIGHT||'playwright');
const rot=s=>s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97));
async function run(page,act,hop=-1){
  for(let i=0;i<6;i++){
    await page.waitForSelector('body[data-scene="aim"]');assert.match(await page.locator('.address').innerText(),new RegExp(i+1+' / 6'));
    await act('fly');if(i===hop){await step(page,480);await act('hop')}
    await step(page,6500);await act('next');
  }
  await page.waitForSelector('body[data-scene="finish"]');return Number((await page.locator('h2').innerText()).match(/\d+/)[0]);
}
(async()=>{
  const browser=await launch(),server=await serve();
  try{
    // The download has the mode, offers no scoreboard and sends nothing.
    const off=await open(browser,1280,720,{reducedMotion:'reduce'},freeze);await step(off.page);assert.equal(await off.action('top').count(),0);
    await off.click('play');await off.click('solo');assert.equal(await off.page.locator('#count').count(),0,'one pilot, so no player count');await off.snap('solo-setup');
    await off.click('start');await run(off.page,off.click);assert.equal(await off.action('initials').count(),0);assert.equal(await off.action('top').count(),0);await off.snap('solo-finish-download');await off.clean();

    let cut=false,fake=null;const asked=[],errors=[],elsewhere=[],{defaultBrowserType,...phone}=devices['iPhone 15'];
    const context=await browser.newContext({...phone,locale:'es-MX',reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(6000);
    page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!/^(data:|blob:|https:\/\/arcade-scores\.)/.test(r.url())&&r.url()!==server.site)elsewhere.push(r.url())});
    await connect(context,await service(),{cut:()=>cut,fake:()=>fake,asked});await page.addInitScript(freeze);await page.goto(server.site);await page.evaluate(()=>document.fonts.ready.then(()=>true));
    const tap=a=>page.locator(`[data-action="${a}"]:visible`).tap(),state=s=>page.waitForSelector(`body[data-scene="${s}"]`),says=text=>page.getByText(text).first().waitFor();
    const snap=async s=>{await step(page,24);await page.screenshot({path:path.join(dir,`board-${s}.png`)})};
    const rows=()=>page.locator('.ranks>div').evaluateAll(all=>all.map(r=>[...r.children].map(c=>c.textContent)));
    const box=page.locator('#initials'),note=page.locator('#note'),posts=()=>asked.filter(m=>m==='POST').length;
    await step(page);assert.deepEqual(asked,[],'nothing is asked until someone looks');await snap('home');
    await tap('top');await says('Todavía no hay puntajes');await snap('empty');await tap('race');const first=await run(page,tap,1);
    await snap('finish');await tap('initials');await says('lista pública');await snap('initials');
    await box.fill('lu');await tap('send');assert.match(await note.innerText(),/tres letras/i);assert.equal(posts(),0,'two letters are not sent');
    await box.fill(rot('shx'));await tap('send');await says('Elige otras letras');await snap('note');
    cut=true;await box.fill('luz');await tap('send');await says('La tabla no respondió');assert.equal(await box.inputValue(),'LUZ');cut=false;
    await tap('send');await state('top');assert.deepEqual(await rows(),[['1','LUZ',first+' pts']],'the scoreboard and the game agree on the points');
    assert.equal(await page.locator('.ranks>.me').count(),1);assert.match(await page.locator('.place').innerText(),/lugar 1/);await snap('placed');
    await tap('back');await state('finish');assert.equal(await page.locator('[data-action="initials"]').count(),0,'a run is posted once');
    await tap('rematch');const second=await run(page,tap),best=Math.max(first,second);await tap('initials');assert.equal(await box.inputValue(),'LUZ');await tap('send');await state('top');
    assert.deepEqual(await rows(),[['1','LUZ',best+' pts']]);if(second<first)assert.match(await page.locator('.place').innerText(),new RegExp('sigue siendo '+first));
    await tap('race');await run(page,tap);await tap('initials');await box.fill('ñoñ');await tap('send');await state('top');assert.deepEqual((await rows()).map(r=>r[1]).sort(),['LUZ','ÑOÑ']);
    fake={top:[{initials:'<img src=x onerror="window.hurt=1">',points:'<b>9</b>'}]};await tap('back');await tap('home');await tap('top');await page.locator('.ranks>div').first().waitFor();
    assert.equal(await page.locator('#ui img,.ranks span *').count(),0,'a reply is only ever text');assert.equal(await page.evaluate(()=>window.hurt),undefined);
    fake=null;cut=true;await tap('back');await tap('top');await page.locator('.failed').waitFor();cut=false;await tap('top');await page.locator('.ranks').waitFor();assert.equal((await rows()).length,2,'trying again works');
    assert.deepEqual(errors,[]);assert.deepEqual(elsewhere,[]);console.log('First run',first,'second',second,'| calls',asked.length);
    console.log('PASS',sha(fs.readFileSync(path.join(docs,'index.html'))));
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
