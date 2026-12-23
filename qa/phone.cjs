// The shared link: a picture for chat apps, the phone's language, and a whole delivery by touch.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {launch,dir,sha}=require('./browser.cjs'),{serve,docs}=require('./web.cjs');
const {devices}=require(process.env.RELAY_PLAYWRIGHT||'playwright');
(async()=>{
  // SITE checks the published page. Without it, the copy in docs/ is served from this computer.
  const server=process.env.SITE?null:await serve(),site=process.env.SITE||server.site,browser=await launch();
  try{
    const reply=await fetch(site);assert.equal(reply.status,200,'the page is there');
    const bytes=Buffer.from(await reply.arrayBuffer()),start=bytes.subarray(0,4096).toString();
    assert.equal(sha(bytes),sha(fs.readFileSync(path.join(docs,'index.html'))),'the page served is the page built');
    const tag=name=>start.match(new RegExp(`property="${name}" content="([^"]+)"`))?.[1];
    assert.equal(tag('og:title'),'Reindeer Relay');assert.match(tag('og:description')||'',/family.*familia/);
    assert.equal(tag('og:url'),'https://cmykxyz-007.github.io/ReindeerRelay/');assert.equal(tag('og:image'),tag('og:url')+'title.jpg');
    const picture=await fetch(new URL('title.jpg',site)),size=(await picture.arrayBuffer()).byteLength;
    assert.ok(picture.ok&&/image\/jpeg/.test(picture.headers.get('content-type'))&&size<300000,'preview picture '+size);
    for(const [name,locale,play] of [['iPhone SE','es-MX','Jugar'],['iPhone 15','en-US','Play'],['iPhone 15 landscape','es-US','Jugar'],['Pixel 7','fr-FR','Play']]){
      const {defaultBrowserType,...phone}=devices[name],context=await browser.newContext({...phone,locale}),page=await context.newPage();
      const errors=[],asked=[];page.setDefaultTimeout(9000);
      page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
      page.on('request',r=>{if(!/^(data|blob):/.test(r.url()))asked.push(r.url())});
      const state=s=>page.waitForSelector(`body[data-scene="${s}"]`),tap=a=>page.locator(`[data-action="${a}"]:visible`).tap();
      const snap=s=>page.screenshot({path:path.join(dir,`phone-${name.replace(/ /g,'-')}-${s}.png`)});
      await page.goto(site);await page.evaluate(()=>document.fonts.ready.then(()=>true));await snap('home');
      assert.equal(await page.locator('[data-action="play"]').innerText(),play,'starts in the language of the phone');
      await tap('play');await tap('start');await state('aim');await snap('aim');
      const {width:w,height:h}=page.viewportSize(),s=Math.max(.6,Math.min(w/1280,h/720)),cdp=await context.newCDPSession(page);
      const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,identifier:1}]});
      const pull=async(x,y)=>{await touch('touchMove',w/2-x,h/2+y);return parseInt(await page.locator('#power').innerText())};
      await touch('touchStart',w/2,h/2);const near=await pull(60,54),next=await pull(62,56);
      assert.ok(near<=75&&next-near<=3,`a finger can aim finely: ${near}% then ${next}%`);
      for(let n=1;n<=8;n++)await pull(118*s*n/8,106*s*n/8);
      await touch('touchEnd');await state('flight');await state('success');await snap('delivered');
      assert.deepEqual(errors,[]);assert.deepEqual(asked,[site],'nothing else is loaded or sent');await context.close();console.log('Delivered by touch on',name,w+'x'+h,locale);
    }
    console.log('PASS',site,sha(bytes));
  }finally{await browser.close();server?.close()}
})().catch(e=>{console.error(e);process.exit(1)});
