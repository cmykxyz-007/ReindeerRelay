// The shared link: a picture for chat apps, and a whole delivery by touch at phone sizes.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {launch,dir,sha,base}=require('./browser.cjs');
const {devices}=require(process.env.RELAY_PLAYWRIGHT||'playwright');
const docs=path.join(base,'docs'),kinds={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg'};
function serve(){
  const server=http.createServer((ask,reply)=>{
    const name=new URL(ask.url,'http://local').pathname,file=path.join(docs,name==='/'?'index.html':path.basename(name));
    if(!fs.existsSync(file)){reply.writeHead(404).end();return}
    reply.writeHead(200,{'content-type':kinds[path.extname(file)]||'text/plain'}).end(fs.readFileSync(file));
  });
  return new Promise(ok=>server.listen(0,'127.0.0.1',()=>ok(server)));
}
(async()=>{
  // SITE checks the published page. Without it, the copy in docs/ is served from this computer.
  const server=process.env.SITE?null:await serve(),site=process.env.SITE||`http://127.0.0.1:${server.address().port}/`;
  const browser=await launch();
  try{
    const reply=await fetch(site);assert.equal(reply.status,200,'the page is there');
    const bytes=Buffer.from(await reply.arrayBuffer()),start=bytes.subarray(0,4096).toString();
    assert.equal(sha(bytes),sha(fs.readFileSync(path.join(docs,'index.html'))),'the page served is the page built');
    const tag=name=>start.match(new RegExp(`property="${name}" content="([^"]+)"`))?.[1];
    assert.equal(tag('og:title'),'Reindeer Relay');assert.match(tag('og:description')||'',/family.*familia/);
    assert.equal(tag('og:url'),'https://cmykxyz-007.github.io/ReindeerRelay/');assert.equal(tag('og:image'),tag('og:url')+'title.jpg');
    const picture=await fetch(new URL('title.jpg',site)),size=(await picture.arrayBuffer()).byteLength;
    assert.ok(picture.ok&&/image\/jpeg/.test(picture.headers.get('content-type'))&&size<300000,'preview picture '+size);
    for(const name of ['iPhone SE','iPhone 15','iPhone 15 landscape','Pixel 7']){
      const {defaultBrowserType,...phone}=devices[name],context=await browser.newContext(phone),page=await context.newPage();
      const errors=[],asked=[];page.setDefaultTimeout(9000);
      page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
      page.on('request',r=>{if(!/^(data|blob):/.test(r.url()))asked.push(r.url())});
      const state=s=>page.waitForSelector(`body[data-scene="${s}"]`),tap=a=>page.locator(`[data-action="${a}"]:visible`).tap();
      const snap=s=>page.screenshot({path:path.join(dir,`phone-${name.replace(/ /g,'-')}-${s}.png`)});
      await page.goto(site);await page.evaluate(()=>document.fonts.ready.then(()=>true));await snap('home');
      await tap('play');await tap('start');await state('aim');await snap('aim');
      const {width:w,height:h}=page.viewportSize(),s=Math.min(w/1280,h/720),cdp=await context.newCDPSession(page);
      const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,identifier:1}]});
      await touch('touchStart',w/2,h/2);for(let n=1;n<=8;n++)await touch('touchMove',w/2-118*s*n/8,h/2+106*s*n/8);
      await touch('touchEnd');await state('flight');await state('success');await snap('delivered');
      assert.deepEqual(errors,[]);assert.deepEqual(asked,[site]);await context.close();console.log('Delivered by touch on',name,w+'x'+h);
    }
    console.log('PASS',site,sha(bytes));
  }finally{await browser.close();server?.close()}
})().catch(e=>{console.error(e);process.exit(1)});
