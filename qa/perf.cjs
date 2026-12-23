const assert=require('node:assert/strict'),{open,main,dir}=require('./browser.cjs'),fs=require('node:fs'),path=require('node:path');
// Does not alter requestAnimationFrame. Count actual calls to paint the stage backing layer.
// Keep the counter name distinct: a named init function shadows an identically named global.
function countPaints(){const draw=CanvasRenderingContext2D.prototype.drawImage;window.stagePaints=0;CanvasRenderingContext2D.prototype.drawImage=function(...args){if(this.canvas.id==='stage')window.stagePaints++;return draw.apply(this,args)}}
async function pace(page,n=95){return page.evaluate(async n=>{
 let samples=[];for(let i=0;i<n+12;i++){let t=await new Promise(requestAnimationFrame);if(i>=12)samples.push([t,window.stagePaints||0])}
 const d=samples.slice(1).map(([t],i)=>t-samples[i][0]).sort((a,b)=>a-b);
 return {visibility:document.visibilityState,window:[innerWidth,innerHeight],canvas:document.querySelector('canvas')?.width||0,frames:samples.length,elapsed:Math.round(samples.at(-1)[0]-samples[0][0]),median:+d[Math.floor(.5*d.length)].toFixed(2),p95:+d[Math.floor(.95*d.length)].toFixed(2),draws:samples.at(-1)[1]-samples[0][1]};
},n)}
main(async browser=>{
 const blank=await browser.newPage({viewport:{width:1280,height:720},offline:true});let record={blank:await pace(blank)};await blank.close();
 for(const rm of ['no-preference','reduce']){
  const {page,click,clean,state}=await open(browser,1280,720,{reducedMotion:rm},countPaints);
  record[rm+' home']=await pace(page);await click('play');await click('start');await state('aim');record[rm+' aim']=await pace(page);await click('fly');await state('flight');record[rm+' in motion']=await pace(page,37);await state('success');await click('next');await click('pause');record[rm+' pause']=await pace(page,48);await clean();
 }
 fs.writeFileSync(path.join(dir,'native.json'),JSON.stringify(record,null,2));console.table(record);
 for(let [id,row] of Object.entries(record)){
   assert.equal(row.visibility,'visible');assert.ok(row.median>0);
   if(id.endsWith('pause')||['reduce aim','reduce home'].includes(id))assert.ok(row.draws<2,`static scene redraws continuously: ${id} ${row.draws}`);
   if(id.includes('in motion'))assert.ok(row.draws>12,`no animation on ${id}`);
 }
});