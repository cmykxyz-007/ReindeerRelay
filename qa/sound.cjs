const {main,open}=require('./browser.cjs');const assert=require('node:assert/strict');
function monitor(){
  window.sounds={contexts:0,voices:0,live:null};const Real=window.AudioContext;
  window.AudioContext=class extends Real{constructor(...args){super(...args);sounds.contexts++;sounds.live=this}createOscillator(){sounds.voices++;return super.createOscillator()}};
}
main(async b=>{
  const {page,click,action,clean,state}=await open(b,1280,720,{},monitor);
  const read=()=>page.evaluate(()=>[sounds.contexts,sounds.voices,sounds.live?.state||'absent']);
  assert.deepEqual(await read(),[0,0,'absent']);await click('play');await click('start');
  assert.equal((await read())[0],1,'one mixer activated');
  const started=await read();await click('fly');await state('success');const ended=await read();
  assert.equal(ended[2],'running');assert.ok(ended[1]>=started[1]+9);console.log('trusted input live mixer',started,ended);
  await click('next');await click('pause');await click('sound');await click('resume');const before=await read();await click('fly');await state('miss');const after=await read();assert.deepEqual(after,before);
  await click('retry');await click('pause');await click('sound');await click('resume');await click('fly');await state('miss');assert.ok((await read())[1]>after[1]);assert.equal((await read())[0],1);await clean();
  const failed=await open(b,1280,720,{},()=>{window.AudioContext=class{constructor(){throw Error('simulated silent device')}}});
  await failed.click('play');await failed.click('start');await failed.click('fly');await failed.state('success');await failed.clean();
});
