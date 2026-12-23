const assert=require('node:assert/strict');const {main,open}=require('./browser.cjs');
main(async b=>{
  for(const reducedMotion of ['reduce','no-preference']){
    for(const [w,h] of [[1280,720],[390,844],[844,390]]){
      const {page,click,snap,clean}=await open(b,w,h,{reducedMotion});
      for (const screen of ['home','aim']){
        if(screen==='aim'){await click('play');await click('start')}
        const drawn=await page.evaluate(()=>document.querySelector('#stage').toDataURL().length);
        const frame=await snap(`visible-${w}-${reducedMotion}-${screen}`);
        assert.ok(drawn>w*h*.23,`empty render buffer: ${screen} ${w} ${reducedMotion}`);
        assert.ok(frame.length>w*h*.11,`empty composite: ${screen} ${w} ${reducedMotion} ${frame.length}`);
      }
      await clean();
    }
  }
});
