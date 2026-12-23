const {main,open}=require('./browser.cjs');const assert=require('node:assert/strict');
main(async b=>{
 const {page,clean}=await open(b);const events=['click','launch','bell','hop','cloud','mint','frost','snow','gift','finish','music','silent','unknown','burst'];
 const samples=await page.evaluate(async events=>{
   if(typeof sleighBells!=='function')return [];
   const all=[];
   for(const key of events){
     const rate=24000,ctx=new OfflineAudioContext(2,rate*2,rate),bus=sleighBells();bus.unlock(ctx);bus.unlock(ctx);
     if(key==='music'){bus.scene('aim');bus.tick()}
     else if(key==='silent'){bus.mute(true);bus.play('finish')}
     else if(key==='burst'){for(let i=0;i<30;i++)bus.play('bell',1)}
     else bus.play(key,1);
     const pcm=await ctx.startRendering();let active=0,peak=0;
     for(let ch=0;ch<2;ch++)for(const v of pcm.getChannelData(ch)){if(!Number.isFinite(v))throw Error('bad sample');if(Math.abs(v)>.0001)active++;peak=Math.max(peak,Math.abs(v))}
     all.push([key,active,+peak.toFixed(5)]);
   }
   return all;
 },events);
 assert.equal(samples.length,events.length,'missing production Web Audio engine');console.log(samples);
 for(const [key,active,peak] of samples){assert.ok(peak<.95,key+' clipping');assert.ok(['silent','unknown'].includes(key)?active===0:active>20,key+' energy')}
 await clean();
});
