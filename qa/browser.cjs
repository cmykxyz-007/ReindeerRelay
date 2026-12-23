const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
// Set RELAY_PLAYWRIGHT to a Playwright folder if it is not installed next to the game.
const {chromium}=require(process.env.RELAY_PLAYWRIGHT||'playwright');
const base=path.resolve(__dirname,'..');
const entry=path.resolve(process.env.GAME_ENTRY||path.join(base,'Reindeer Relay.html'));
const dir=process.env.QA_OUT||path.join(base,'evidence');fs.mkdirSync(dir,{recursive:true});
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const url=pathToFileURL(entry).href;
async function launch(){
  const browser=await chromium.launch({headless:true,args:['--enable-automation','--mute-audio']});
  const flags=(await(await browser.newBrowserCDPSession()).send('Browser.getBrowserCommandLine')).arguments;
  assert.ok(flags.includes('--mute-audio') && flags[0].includes('chrome-headless-shell'));
  return browser;
}
async function open(b,w=1280,h=720,opts={},init){
  assert.ok(fs.existsSync(entry),'missing direct-open player file');
  const context=await b.newContext({viewport:{width:w,height:h},offline:true,...opts});
  const page=await context.newPage(),errors=[],requests=[];page.setDefaultTimeout(4100);
  page.on('pageerror',err=>errors.push(err.stack));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('request',r=>{if(!r.url().startsWith('data:'))requests.push(r.url())});
  page.on('requestfailed',r=>errors.push(String(r.failure()?.errorText)+r.url().slice(0,80)));
  if(init)await page.addInitScript(init);
  await page.goto(url,{waitUntil:'load'});
  assert.equal(page.url(),url);assert.equal(await page.title(),'Reindeer Relay');
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  assert.deepEqual(await page.evaluate(()=>[innerWidth,innerHeight]),[w,h]);
  async function snap(name){await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))));return page.screenshot({path:path.join(dir,name+'.png')});}
  async function clean(){assert.deepEqual(errors,[]);assert.deepEqual(requests,[url]);await context.close()}
  const action=name=>page.locator(`[data-action="${name}"]:visible`);
  const click=async name=>action(name).click();
  const state=async name=>page.waitForSelector(`body[data-scene="${name}"]`);
  return {page,context,snap,action,click,state,errors,requests,clean};
}
async function main(fn){const b=await launch();try{await fn(b);console.log('PASS',b.version(),entry,sha(fs.readFileSync(entry)))}finally{await b.close()}}
module.exports={open,main,launch,entry,url,dir,sha,base};
