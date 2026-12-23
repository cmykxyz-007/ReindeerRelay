const {main,open,dir}=require('./browser.cjs');const assert=require('node:assert/strict');const {freeze,step}=require('./clock.cjs');
main(async b=>{
 const evidence={};
 for(const motion of ['no-preference','reduce']){
   const {page,click,snap,clean,state}=await open(b,1280,720,{reducedMotion:motion},freeze);
   const shot=async (s,ms)=>{await step(page,ms);await snap(`${motion}-${s}`)};
   await step(page);await click('play');await click('start');await shot('start',30);await click('fly');await step(page,0);
   await shot('departure',150);await shot('first-bell',240);await shot('third-bell',660);await shot('drop',490);await state('landing');await shot('spark',440);
   evidence[motion]=await page.evaluate(()=>{
     let c=document.querySelector('#stage').getContext('2d');const data=c.getImageData(763,232,380,325).data;let colored=0;for(let i=0;i<data.length;i+=4)if(data[i]>246&&data[i+1]>215&&data[i+2]<138)colored++;return colored;
   });
   await step(page,900);await state('success');await clean();
 }
 console.log('gold at celebration',evidence);assert.ok(evidence['no-preference']>evidence.reduce+170,'no extra festive payoff on delivery');
});
