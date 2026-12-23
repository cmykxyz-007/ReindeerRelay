'use strict';
// Original six-eighths music box and tiny synthesized sleigh instruments.
// One context per open game. No auto-play, timers, microphone or sample files.
function sleighBells(){
  let ctx=null,bus=null,off=false,tune=true,blocked=false,paused=false,beat=0,next=0,playing=false;
  const voices=new Set();
  const song=[
    [50,57,66,74,0,78,76,74,0],[45,52,61,73,0,69,0,64,0],
    [47,54,62,71,74,0,78,0,81],[43,50,59,79,0,76,74,0,0],
    [40,47,55,67,0,71,74,76,0],[45,52,61,73,0,69,76,0,0],
    [50,57,66,78,0,81,83,81,78],[43,50,59,79,76,0,74,0,0],
    [47,54,62,71,0,74,78,0,76],[42,49,57,73,0,69,0,66,0],
    [43,50,59,67,0,71,74,0,79],[45,52,61,76,73,0,69,0,0],
    [50,57,66,74,78,0,81,0,78],[47,54,62,83,0,81,78,76,0],
    [45,52,61,73,0,69,76,0,73],[50,57,66,74,0,0,0,0,0]
  ];
  const hz=midi=>440*2**((midi-69)/12);
  function unlock(provided){
    if(blocked||off)return;
    try{
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext;
        ctx=provided||new Audio();bus=ctx.createGain();bus.gain.value=.48;bus.connect(ctx.destination);
      }
      if(!provided&&ctx.state!=='running')ctx.resume().catch(()=>{});
    }catch{blocked=true;ctx=null;bus=null}
  }
  function stop(){
    for(const v of voices){try{v.stop()}catch{}}
    voices.clear();next=0;
  }
  function tone(start,end,delay,length,volume,type='sine'){
    if(!ctx||paused||off||voices.size>=28)return;
    const at=ctx.currentTime+delay,o=ctx.createOscillator(),gain=ctx.createGain();o.type=type;
    o.frequency.setValueAtTime(start,at);if(end!==start)o.frequency.exponentialRampToValueAtTime(end,at+length*.73);
    gain.gain.setValueAtTime(.00001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.008);
    gain.gain.exponentialRampToValueAtTime(.00001,at+length);
    o.connect(gain);gain.connect(bus);voices.add(o);
    o.onended=()=>{voices.delete(o);o.disconnect();gain.disconnect()};o.start(at);o.stop(at+length+.01);
  }
  function chime(n,d=0,vol=.086,len=.55){
    const f=hz(n);tone(f,f,d,len,vol);tone(f*2.01,f*2,d,len*.43,vol*.29);
  }
  function play(key,count=1){
    if(!ctx||off||paused)return;
    switch(key){
      case 'click':tone(665,855,0,.089,.055);break;
      case 'launch':tone(175,606,0,.27,.095,'triangle');chime(74,.076,.06,.38);chime(81,.16,.06,.3);break;
      case 'hop':tone(380,780,0,.19,.093);chime(85,.072,.08,.4);break;
      case 'bell':{const n=[81,85,88][(count-1)%3];chime(n,0,.101,.66);tone(hz(n)*2.76,hz(n)*2.7,0,.087,.018);break}
      case 'cloud':tone(190,540,0,.22,.11,'triangle');chime(78,.095,.06);break;
      case 'mint':tone(527,208,0,.15,.1,'triangle');tone(431,726,.06,.18,.081);break;
      case 'frost':chime(90,0,.056,.34);break;
      case 'snow':tone(189,66,0,.19,.14);tone(223,141,.06,.24,.07,'triangle');break;
      case 'gift':[74,78,81,86].forEach((n,i)=>chime(n,i*.097,.087,i===3?.91:.52));break;
      case 'finish':[62,69,74,78,76,81,78,86].forEach((n,i)=>chime(n,i*.14,.105,.81));break;
    }
  }
  function scene(key){
    const shouldPause=['pause','confirm','help'].includes(key);
    if(shouldPause!==paused){paused=shouldPause;if(paused)stop()}
    const active=['aim','flight'].includes(key);
    if(!playing&&active)next=0;
    playing=active;
    if(key==='home')beat=0;
  }
  function tick(){
    if(!ctx||!playing||!tune||paused||off)return;
    const now=ctx.currentTime;if(next<now-.08)next=now;
    while(next<=now+.07){
      const bar=song[Math.floor(beat/6)%song.length],i=beat%6,d=Math.max(0,next-now);
      if(bar[i+3])chime(bar[i+3],d,.033,.68);
      if(i===0)tone(hz(bar[0]),hz(bar[0]),d,.9,.046,'triangle');
      if(i===2||i===4){let f=hz(bar[i/2]);tone(f,f,d,.52,.029,'triangle')}
      next+=.265;beat=(beat+1)%(song.length*6);
    }
  }
  function mute(v){off=!!v;if(off)stop()}
  function music(v){tune=!!v;if(!tune)stop()}
  return {unlock,scene,tick,play,mute,music,stop};
}
