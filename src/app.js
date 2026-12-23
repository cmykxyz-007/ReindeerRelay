// One active pilot, one fixed clock. Results wait for an explicit handoff.
(() => {
  const canvas=document.querySelector('#stage'),ui=document.querySelector('#ui'),live=document.querySelector('#live');
  const stage=theatre(canvas),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const a={scene:'home',time:0,still:reduced.matches,seat:0,level:0,c:null,f:null,lang:/^es\b/i.test(navigator.language)?1:0,
    count:2,mode:'team',long:true,names:Array(8).fill(''),game:null};
  a.muted=false;a.music=true;
  const audio=sleighBells(),board=scoreboard(SCORES);a.online=!!board;a.initials='';
  const {screen,t,tip,label}=menus(a);
  function unlock(e){if(e.isTrusted&&!a.muted)audio.unlock()}
  addEventListener('pointerdown',unlock,{capture:true,passive:true});
  addEventListener('keydown',unlock,true);
  const active=()=>['aim','flight','landing'].includes(a.scene);
  let drag=null,last=0,debt=0,fromPause='aim',pendingHop=false,hopFinger=null,helpFrom='home';
  let usingTab=false,dirty=true,teach=null,lessonTime=0,topFrom='home';
  ui.tabIndex=-1;
  function set(s,refocus=''){
    const changed=a.scene!==s;a.scene=s;document.body.dataset.scene=s;document.documentElement.lang=a.lang?'es':'en';
    ui.innerHTML=screen();live.textContent=ui.innerText;audio.scene(s);
    ui.classList.toggle('greeting',s==='finish');
    dirty=true;if(s==='help'){teach=lesson(ui.querySelector('#lesson'));lessonTime=0}
    if(s==='card')paintCard(ui.querySelector('#card'),a,label);
    if(changed&&s==='finish'&&refocus!=='card')audio.play('finish');
    if(changed){last=0;debt=0;hopFinger=null}
    const target=refocus&&ui.querySelector(`[data-action="${refocus}"]:not(:disabled)`);
    if(target&&usingTab)target.focus({preventScroll:true});else ui.focus({preventScroll:true});
    if(!changed)ui.querySelector('.sheet')?.getAnimations().forEach(n=>n.finish());
    if(s==='initials'&&matchMedia('(hover:hover)').matches)ui.querySelector('#initials').focus();
  }
  function aim(angle,power){
    a.angle=clamp(Math.round(angle),12,66);a.power=clamp(Math.round(power),30,100);
    a.preview=Sky.trace(a.c,a.angle,a.power);dirty=true;
    if(a.scene==='aim'){
      ui.querySelector('#angle').textContent=a.angle+'°';ui.querySelector('#power').textContent=a.power+'%';
      ui.querySelector('#tip').textContent=tip();
    }
  }
  function ready(kind='fresh'){
    const turn=a.game.now();a.level=turn.level;a.seat=turn.seat;a.c=Sky.courses[a.level];
    a.f=null;a.tail=[];a.fx=[];a.pull=null;a.after=0;a.lit=false;pendingHop=false;a.assist=kind==='assist';
    const initial=a.assist?a.suggestion:kind==='retry'?[a.angle,a.power]:(a.game.cup&&a.level===0?[38,76]:a.c.start);
    aim(...initial);set('aim');
  }
  function start(){a.game=Party.make(a.mode,a.count,a.long);a.flights=[];a.sent=null;ready()}
  function advance(kind){
    if(!a.game?.result)return;
    a.game.advance(kind);
    if(a.game.done){a.c=null;a.f=null;a.lit=false;set('finish')}
    else ready(kind);
  }
  function burst(event){if(!a.still)a.fx.push({...event,when:a.time})}
  function fly(){if(a.scene!=='aim'||drag)return;a.f=Sky.launch(a.c,a.angle,a.power);a.hopAt=-1;a.pull=null;set('flight');burst({type:'launch',x:Sky.X-30,y:Sky.Y+34});audio.play('launch')}
  function hop(){if(a.scene==='flight'&&!a.f.hopped)pendingHop=true}
  function cancel(){if(!drag)return;const {angle,power,assist}=drag;drag=null;a.assist=assist;a.pull=null;document.body.classList.remove('pulling');aim(angle,power)}
  function pause(){if(active()){cancel();pendingHop=false;fromPause=a.scene;set('pause')}}
  function back(){
    if(drag){cancel();return}
    if(active()){pause();return}
    switch(a.scene){case 'card':set('finish','card');break;case 'initials':set('finish','initials');break;case 'top':set(topFrom,'top');break;case 'names':set('setup','names');break;case 'setup':set('home','play');break;case 'help':set(helpFrom,'help');break;case 'pause':set(fromPause);break;case 'confirm':set('pause','quit');break}
  }
  const adjusts={lower:[-1,0],higher:[1,0],weaker:[0,-1],stronger:[0,1]};
  function adjust(cmd){
    if(drag||a.scene!=='aim')return;
    a.assist=false;const [u,v]=adjusts[cmd];aim(a.angle+u,a.power+v);
    live.textContent=`${a.angle}°, ${a.power}%`;
  }
  function openTable(){
    if(a.scene!=='top')topFrom=a.scene;
    const asked=a.table={};set('top');
    board.top().then(r=>({rows:r.top}),()=>({failed:true})).then(found=>{if(a.table===asked){a.table=found;if(a.scene==='top')set('top')}});
  }
  // The run stays here until the scoreboard has it, so a bad connection never costs a score.
  function send(){
    if(a.sending)return;
    const game=a.game;a.initials=letters(ui.querySelector('#initials').value);a.note=a.initials.length<3?'short':'';
    if(a.note){set('initials');return}
    a.sending=true;set('initials');
    board.post(a.initials,a.flights).then(r=>{
      if(a.game!==game)return;
      const {points,best,rank}=r.you;a.sent={initials:a.initials,points:+points,best:+best,rank:+rank};a.table={rows:r.top,fresh:true};
    },e=>{a.note={422:'letters',429:'slow'}[e.status]||'offline'}).then(()=>{
      a.sending=false;if(a.game!==game)return;
      if(a.scene==='initials'){topFrom='finish';set(a.sent?'top':'initials')}else if(a.scene==='finish')set('finish');
    });
  }
  function act(cmd){
    if(drag&&cmd!=='pause')return;
    if(adjusts[cmd]){adjust(cmd);return}
    switch(cmd){
      case 'card':set('card');break;
      case 'download':{
        const link=document.createElement('a');link.download=t('Reindeer Relay - Christmas.png','Reindeer Relay - Navidad.png');
        link.href=ui.querySelector('#card').toDataURL('image/png');document.body.appendChild(link);link.click();link.remove();break;
      }
      case 'sound':a.muted=!a.muted;audio.mute(a.muted);if(!a.muted)audio.unlock();set(a.scene,cmd);break;
      case 'music':a.music=!a.music;audio.music(a.music);set(a.scene,cmd);break;
      case 'language':a.lang=1-a.lang;set(a.scene,cmd);break;
      case 'fullscreen':{
        const change=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
        change?.catch(()=>live.textContent=t('Full screen unavailable','Pantalla completa no disponible'));break;
      }
      case 'play':set('setup');break;
      case 'team':case 'cup':case 'solo':a.mode=cmd;if(cmd==='cup')a.count=Math.max(2,a.count);set('setup',cmd);break;
      case 'plus':case 'minus':a.count=clamp(a.count+(cmd==='plus'?1:-1),a.mode==='cup'?2:1,8);set('setup',cmd);break;
      case 'names':set('names');break;
      case 'saveNames':
        for(const input of ui.querySelectorAll('input'))a.names[Number(input.dataset.seat)]=input.value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,14);
        set('setup','names');break;
      case 'short':case 'long':a.long=cmd==='long';set('setup',cmd);break;
      case 'start':case 'rematch':start();break;
      case 'race':a.mode='solo';start();break;
      case 'top':openTable();break;
      case 'initials':a.note='';set('initials');break;
      case 'send':send();break;
      case 'assist':case 'retry':case 'pass':case 'next':advance(cmd);break;
      case 'fly':fly();break;
      case 'hop':hop();break;
      case 'back':back();break;
      case 'help':helpFrom=a.scene;set('help');break;
      case 'pause':pause();break;
      case 'resume':set(fromPause);break;
      case 'quit':set('confirm');break;
      case 'confirm':case 'home':a.c=null;a.f=null;a.seat=0;a.game=null;set('home');break;
    }
  }
  ui.addEventListener('click',e=>{
    const button=e.target.closest('button');if(!button||button.disabled)return;
    if(e.detail>0){usingTab=false;button.blur()}
    if(!['sound','music','fly','hop'].includes(button.dataset.action))audio.play('click');
    act(button.dataset.action);
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    if(a.scene==='flight'){hopFinger=e.pointerId;canvas.setPointerCapture(e.pointerId);return}
    if(a.scene!=='aim')return;
    canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:a.angle,power:a.power,assist:a.assist};document.body.classList.add('pulling');
  });
  function move(e){
    if(!drag||e.pointerId!==drag.id)return false;
    // The picture shrinks on a small screen but fingers do not, so a pull never gets more sensitive than this.
    const reach=Math.max(stage.scale(),.6),dx=(drag.x-e.clientX)/reach,dy=(e.clientY-drag.y)/reach;
    if(dx<10||Math.hypot(dx,dy)<22){a.assist=drag.assist;a.pull=null;aim(drag.angle,drag.power);return false}
    const angle=Math.atan2(dy,dx)*180/Math.PI,power=Math.hypot(dx,dy)/1.8;
    a.assist=false;aim(angle,power);a.pull=[Math.min(180,dx),clamp(dy,0,180)];return true;
  }
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',e=>{
    if(!e.isPrimary||e.button!==0)return;
    if(a.scene==='flight'&&e.pointerId===hopFinger){hopFinger=null;hop();return}
    if(!drag||e.pointerId!==drag.id)return;const fire=move(e);drag=null;document.body.classList.remove('pulling');if(fire)fly();
  });
  for(const type of ['lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{
    if(e.pointerId===drag?.id)cancel();if(e.pointerId===hopFinger)hopFinger=null;
  });
  const keys={ArrowUp:'higher',ArrowDown:'lower',ArrowRight:'stronger',ArrowLeft:'weaker'};
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    if(e.key==='Tab'){usingTab=true;return}
    if(e.key==='Escape'){if(!e.repeat)back();return}
    if(e.target.tagName==='INPUT'){if(e.key==='Enter'&&a.scene==='initials'){e.preventDefault();act('send')}return}
    if(e.repeat&&[' ','Enter'].includes(e.key)){e.preventDefault();return}
    if(a.scene==='aim'&&keys[e.key]){e.preventDefault();adjust(keys[e.key]);return}
    if(e.code==='KeyH'&&a.scene==='flight'){e.preventDefault();if(!e.repeat)hop();return}
    if(e.code==='Space'&&!drag&&['aim','flight'].includes(a.scene)&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!e.repeat)(a.scene==='aim'?fly:hop)();return;
    }
    if(e.key==='Enter'&&!e.repeat&&e.target.tagName!=='BUTTON'&&!drag){e.preventDefault();ui.querySelector('button.hot:not(:disabled)')?.click()}
  });
  addEventListener('blur',()=>{pause();audio.stop()});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  document.addEventListener('fullscreenchange',()=>{if(['home','pause'].includes(a.scene))set(a.scene,'fullscreen')});
  addEventListener('resize',()=>{cancel();stage.resize();stage.draw(a)});
  reduced.addEventListener('change',e=>{a.still=e.matches;dirty=true});
  function tick(){
    a.time+=1/Sky.HZ;
    if(a.scene==='flight'){
      const f=a.f;if(f.ticks%2===0){a.tail.push([f.x,f.y]);if(a.tail.length>22)a.tail.shift()}
      if(pendingHop&&!f.hopped)a.hopAt=f.ticks;
      const events=Sky.step(f,pendingHop);pendingHop=false;
      for(const e of events){
        burst(e);audio.play(e.type,e.count);
        if(e.type==='bell')ui.querySelector('#bells').textContent=f.bells;
        if(e.type==='hop'){
          ui.querySelector('[data-action=hop]').disabled=true;ui.querySelector('#inflight').textContent=t('Hop used','Salto usado');
        }
      }
      if(f.end){
        if(f.end==='snow'&&!a.game.cup)a.suggestion=Sky.coach(a.c,a.angle,a.power);
        a.game.settle(f);if(a.game.alone)a.flights.push([a.angle,a.power,a.hopAt]);a.after=0;set('landing');
      }
    }else if(a.scene==='landing'){
      a.after+=1/Sky.HZ;if(a.f.end==='gift'&&!a.lit&&a.after>.54){
        const [x,y,r]=a.c.goal;a.lit=true;burst({type:'lit',x,y:Math.max(421,y+r+63)});
      }
      if(a.after>.92)set(a.f.end==='gift'?'success':'miss');
    }
  }
  function frame(now){
    const elapsed=last?Math.min((now-last)/1000,.1):0;last=now;
    const frozen=['pause','confirm'].includes(a.scene)||(a.scene==='help'&&!!a.c);
    if(!frozen){debt+=elapsed;while(debt>=1/Sky.HZ){debt-=1/Sky.HZ;tick()}}
    // Repaint a still picture only when something in it changed.
    const quiet=frozen||(a.still&&!['flight','landing'].includes(a.scene));
    if(a.scene==='help'&&(dirty||!a.still)){lessonTime+=elapsed;teach(a.still?null:lessonTime)}
    if(dirty||!quiet){dirty=false;stage.draw(a)}
    audio.tick();requestAnimationFrame(frame);
  }
  set('home');document.fonts.load('32px Lilita').then(()=>{stage.reset();dirty=true});requestAnimationFrame(frame);
})();