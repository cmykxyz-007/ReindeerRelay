const {main,open}=require('./browser.cjs');
main(async b=>{
 for (const [w,h,tag] of [[1280,720,'hd'],[390,844,'phone'],[844,390,'wide'],[1024,768,'tablet']]){
  const {snap,click,page,clean,errors}=await open(b,w,h,{reducedMotion:'reduce'});
  await snap('home-'+tag);console.log(tag,errors,await page.locator('body').innerText());
  await click('play');await snap('setup-'+tag);await click('start');await snap('aim-'+tag);
  await clean();
 }
});
