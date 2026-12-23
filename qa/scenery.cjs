const assert=require('node:assert/strict');const {main,open}=require('./browser.cjs');const {freeze,step}=require('./clock.cjs');
// Pixel tests use distinctive cocoa-cloud icing and peppermint reds, not hidden state.
main(async b=>{
 const {page,click,clean,state,snap}=await open(b,1280,720,{reducedMotion:'reduce'},freeze);
 const fly=async()=>{await click('fly');await step(page,4750)};
 await step(page);await click('play');await click('short');await click('start');await fly();await click('next');
 for(let n=1;n<5;n++){
   await step(page);await state('aim');
   if(n===2||n===4){
     const [x,y,w,h]=n===2?[570,424,150,39]:[541,262,78,76];
     const pixels=await page.evaluate(([x,y,w,h,n])=>{
       const data=document.querySelector('#stage').getContext('2d').getImageData(x,y,w,h).data;let colored=0;
       for(let k=0;k<data.length;k+=4){let [r,g,b]=[data[k],data[k+1],data[k+2]];
         if(n===2?r<135&&g>182&&b>165:r>203&&g<108&&b<115)colored++;}
       return colored;
     },[x,y,w,h,n]);
     console.log('course',n,'color pixels',pixels);await snap(n===2?'cloud':'mint');assert.ok(pixels>530,`missing ${n===2?'bounce cloud':'red mint'} in reachable flight`);
   }
   await fly();await state('miss');await click('assist');await fly();await state('success');await click('next');
 }
 await clean();
});
