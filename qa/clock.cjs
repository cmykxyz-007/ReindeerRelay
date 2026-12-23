// This test-only clock holds the game loop. Browser layout, button events and compositing stay native.
function freeze(){
  const native=window.requestAnimationFrame.bind(window);let pending=[],now=1000;
  window.requestAnimationFrame=callback=>{
    if(callback.name!=='frame')return native(callback);
    pending.push(callback);return -1;
  };
  window.advance=(ms,step=80)=>{
    const end=now+ms;
    do{
      if(pending.length!==1)throw Error('unexpected frame callbacks '+pending.length);
      now=Math.min(now+step,end);const batch=pending;pending=[];batch.forEach(f=>f(now));
    }while(now<end);
  };
}
const step=(page,ms=0)=>page.evaluate(ms=>window.advance(ms),ms);
module.exports={freeze,step};
