// English and Mexican Spanish share controls and rules. Family names are never markup.
const safe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function menus(a){
  const t=(en,es)=>a.lang?es:en;
  const label=i=>a.names[i]||t(`Player ${i+1}`,`Jugador ${i+1}`);
  const pilot=i=>`<bdi>${safe(label(i))}</bdi>`;
  const disc=i=>`<span aria-hidden="true" class="disc" style="--scarf:${scarves[i][0]};--low:${scarves[i][1]}">${i+1}</span>`;
  const btn=(action,content,cls='',opt='')=>`<button type="button" data-action="${action}" class="${cls}" ${opt}>${content}</button>`;
  const round=(action,symbol,name,disabled=false)=>btn(action,icon(symbol),'round',`aria-label="${name}" title="${name}" ${disabled?'disabled':''}`);
  const pick=(action,content,on)=>btn(action,content,'option',`aria-pressed="${on}"`);
  const back=()=>round('back','back',t('Back','Volver'));
  const row=s=>`<div class="row">${s}</div>`;
  const sheet=(title,body,cls='',intro='')=>`<div class="veil"><section class="sheet ${cls}" aria-labelledby="sheet-title">${intro}<h2 id="sheet-title">${title}</h2>${body}</section></div>`;
  const language=()=>btn('language',icon('lang')+t('Español','English'),'lang');
  const full=()=>document.fullscreenEnabled?round('fullscreen',document.fullscreenElement?'small':'full',document.fullscreenElement?t('Exit full screen','Salir de pantalla completa'):t('Full screen','Pantalla completa')):'';
  const sound=()=>round('sound',a.muted?'mute':'sound',a.muted?t('Turn on sound','Activar sonido'):t('Mute sound','Silenciar'));
  const music=()=>btn('music',t('Music: ','Música: ')+(a.music?t('On','Sí'):t('Off','No')),'plain',`aria-pressed="${a.music}"`);
  const tools=()=>`<div class="corners">${language()}${sound()}${full()}</div>`;
  function home(){
    const help=btn('help',icon('help')+t('How to play','Cómo jugar'),'sub');
    return `<h1 class="sr">Reindeer Relay</h1><div class="home-actions">${btn('play',icon('play')+t('Play','Jugar'),'hot')}${a.online?row(help+btn('top',icon('star')+t('Top scores','Mejores puntajes'),'sub')):help}</div>${tools()}`;
  }
  function setup(){
    const cup=a.mode==='cup',solo=a.mode==='solo',unit=cup?t('rounds','rondas'):t('homes','casas');
    const choices=`<div class="options modes">${pick('team',icon('gift')+t('Together','En equipo'),a.mode==='team')}${pick('cup',icon('cup')+t('Snow Cup','Copa de nieve'),cup)}${pick('solo',icon('star')+t('High score','Récord'),solo)}</div>`;
    const desc=solo?t('Six flights, one try at each. Everyone gets the same route, so you can compare scores.','Seis vuelos, un intento en cada uno. La ruta es igual para todos, así que pueden comparar puntajes.'):cup?t('One flight each, with a shorter guide. Earn 100 per gift, 20 per bell and up to 50 for accuracy.','Un vuelo por turno con guía corta. Suma 100 por regalo, 20 por campana y hasta 50 por precisión.'):t('Take turns delivering gifts through the wreaths. Retry as often as you like.','Túrnense para entregar regalos por las coronas. Pueden volver a intentar sin límite.');
    const pilots=`<div class="setup-row"><strong>${t('Players','Jugadores')}</strong><div class="counter">${round('minus','minus',t('Remove a player','Quitar un jugador'),a.count===(cup?2:1))}<b id="count">${a.count}</b>${round('plus','plus',t('Add a player','Agregar un jugador'),a.count===8)}</div>${btn('names',`${icon('pencil')}<span>${t('Names','Nombres')}</span>`,'plain',`aria-label="${t('Names','Nombres')}"`)}</div>`;
    const sizes=`<div class="setup-row"><strong>${t('Route','Ruta')}</strong><div class="options compact">${pick('short',`${cup?3:Math.max(6,a.count)} ${unit}`,!a.long)}${pick('long',`${cup?6:12} ${unit}`,a.long)}</div></div>`;
    const scoring=`<p class="desc">${t('Earn 100 per gift, 20 per bell and up to 50 for accuracy.','Suma 100 por regalo, 20 por campana y hasta 50 por precisión.')}${a.online?t(' At the end you can post your score with three letters.',' Al final puedes publicar tu puntaje con tres letras.'):''}</p>`;
    return sheet(t('Your flight crew','Tu equipo de vuelo'),`${choices}<p class="desc">${desc}</p>${solo?scoring:pilots+sizes}<div class="actions">${back()}${btn('start',t('Start','Empezar')+icon('next'),'hot')}</div>`,'setup');
  }
  function edit(){
    let fields='';for(let i=0;i<a.count;i++){
      const ref=t('Player ','Jugador ')+(i+1);
      fields+=`<label>${disc(i)}<input data-seat="${i}" maxlength="14" spellcheck="false" autocomplete="off" aria-label="${ref}" value="${safe(a.names[i])}" placeholder="${ref}" dir="auto"></label>`;
    }
    return sheet(t('Pilot names','Nombres del equipo'),`<p>${t('Optional nicknames will appear on your postcard.','Los apodos son opcionales y aparecerán en tu postal.')}</p><div class="names">${fields}</div><div class="actions">${back()}${btn('saveNames',t('Done','Listo')+icon('check'),'hot')}</div>`,'names-page');
  }
  function help(){
    const parts=[
      ['aim',t('Pull and release','Jala y suelta'),t('Pull left and down. A longer pull goes farther.','Jala a la izquierda y abajo. Entre más jales, más lejos llegas.')],
      ['gift',t('Aim for the star','Apunta a la estrella'),t('Fly through the wreath to deliver. Bells are a bonus.','Cruza la corona para entregar. Las campanas son un extra.')],
      ['hop',t('Hop once','Salta una vez'),t('Too low? Tap in midair, or let a friend press Space.','¿Vas bajo? Toca en pleno vuelo o que alguien pulse Espacio.')]
    ];
    const picture=t('Pull back, release, hop in midair and drop the gift through the wreath.','Jala, suelta, salta en el aire y entrega el regalo por la corona.');
    return sheet(t('How to play','Cómo jugar'),`<canvas id="lesson" width="1280" height="420" role="img" aria-label="${picture}"></canvas><div class="guide">${parts.map(([i,h,d])=>`<div><span>${icon(i)}</span><p><strong>${h}</strong>${d}</p></div>`).join('')}</div><p class="keys">${t('Keyboard: arrows to aim, Space to fly or hop, Esc to pause.','Teclado: flechas para apuntar, Espacio para volar o saltar, Esc para pausar.')}</p>${btn('back',t('Got it','Entendido'),'hot')}`,'guide-page');
  }
  function tip(){
    if(a.assist)return t('Lined up! Press Fly without hopping.','¡En posición! Vuela sin saltar.');
    if(a.c.cloud && (a.level===3||a.level===9))return t('Land on the cloud to bounce up.','Cae en la nube para rebotar.');
    if(a.c.mint&&a.level===11)return t('For all three bells, hop after the cloud.','Para las tres campanas, salta después de la nube.');
    if(a.c.mint)return t('Fly around the peppermint bumper.','Esquiva el dulce de menta.');
    if(a.c.wind)return a.c.wind<0?t('Headwind! Try a stronger pull.','Viento en contra. Jala con más fuerza.'):t('A tailwind gives you extra distance.','El viento a favor te lleva más lejos.');
    return a.level===1?t('Aim higher for the golden bells.','Apunta más alto para tocar las campanas.'):t('Pull left and down. Release to fly through the wreath.','Jala a la izquierda y abajo. Suelta para cruzar la corona.');
  }
  function adjust(key){
    const up=key==='angle';
    return `<div class="adjust">${round(up?'lower':'weaker',up?'down':'minus',up?t('Lower angle','Bajar ángulo'):t('Less power','Menos fuerza'))}<div><small>${up?t('Angle','Ángulo'):t('Power','Fuerza')}</small><b id="${key}">${a[key]}${up?'°':'%'}</b></div>${round(up?'higher':'stronger',up?'up':'plus',up?t('Raise angle','Subir ángulo'):t('More power','Más fuerza'))}</div>`;
  }
  function status(){
    const {seat,level,game,c}=a,cup=game.cup,roundNo=game.now().round+1;
    const description=game.alone?t('Flight','Vuelo'):cup?t('Round','Ronda'):t('Home','Casa');
    const who=`<div class="pilot">${disc(seat)}<div><small>${cup?`${game.scores[seat].points} pts`:t('Pilot','Piloto')}</small><strong id="who">${pilot(seat)}</strong></div></div>`;
    const route=`<div class="address"><small>${description} ${roundNo} / ${game.levels.length}</small><strong>${c.name[a.lang]}</strong></div>`;
    const wind=c.wind?`<span class="wind" aria-label="${c.wind>0?t('Tailwind','Viento a favor'):t('Headwind','Viento en contra')}">${c.wind>0?icon('wind')+' →':'← '+icon('wind')}</span>`:'';
    const meter=`<div class="meter">${icon('bell')} <b><span id="bells">${a.f?.bells||0}</span>/3</b></div>`;
    const top=`<div class="hud">${who}${route}<div class="game-options">${meter}${round('pause','pause',t('Pause','Pausa'))}</div></div>`;
    if(a.scene==='landing')return top;
    if(a.scene==='aim')return `${top}<div class="tip">${wind}<span id="tip">${tip()}</span></div><div class="dock">${adjust('angle')}${adjust('power')}${btn('fly',icon('fly')+t('Fly!','¡Vuela!'),'hot')}</div>`;
    const used=a.f?.hopped;
    return `${top}<div class="dock air"><strong id="inflight">${used?t('Hop used','Salto usado'):t('Need a lift? Tap the sky or press Space.','¿Falta altura? Toca el cielo o pulsa Espacio.')}</strong>${btn('hop',icon('hop')+t('Hop!','¡Salta!'),'hot',used?'disabled':'')}</div>`;
  }
  function result(){
    const m=a.game,q=m.result,cup=m.cup,next=m.follow(),miss=!q.hit;
    const bells=`<div class="rings" aria-label="${q.bells}/3 ${t('bells','campanas')}">${[1,2,3].map(n=>`<span class="${q.bells<n?'empty':''}">${icon('bell')}</span>`).join('')}</div>`;
    const pts=cup?`<p class="points">+${q.points} pts</p><p class="math">${icon('gift')} ${q.hit?100:0} &nbsp;+&nbsp; ${icon('bell')} ${q.bells*20} &nbsp;+&nbsp; ${icon('aim')} ${q.accuracy}</p>`:bells;
    let body='';
    if(miss&&!cup){
      const [ang,pow]=a.suggestion;
      const advice=[];
      if(ang!==a.angle)advice.push(ang>a.angle?t('aim higher','apunta más alto'):t('aim lower','apunta más bajo'));
      if(pow!==a.power)advice.push(pow>a.power?t('use more power','usa más fuerza'):t('use less power','usa menos fuerza'));
      const hint=advice.length?t('Next time, ','La próxima vez, ')+advice.join(t(' and ',' y '))+'.':t('Good aim! Try it again without the hop.','¡Buen tiro! Prueba otra vez sin saltar.');
      body=`<p>${hint}</p>${btn('retry',icon('repeat')+t('Try again','Reintentar'),'hot')}${row(btn('assist',icon('aim')+t('Line it up','Ajustar tiro'),'plain')+(m.count>1?btn('pass',t('Pass turn','Pasar turno')+icon('next'),'plain'):''))}`;
    }else{
      const handoff=next&&!m.alone?`<p class="handoff">${next.seat===q.seat?t('You’re up again','Te toca otra vez'):t('Pass to','Sigue')} ${disc(next.seat)} ${pilot(next.seat)}</p>`:'';
      body=pts+handoff+btn('next',(next?t('Next flight','Siguiente vuelo'):t('See results','Ver resultados'))+icon('next'),'hot');
    }
    const kicker=`<div class="overline">${a.c.name[a.lang]} &nbsp;·&nbsp; ${pilot(a.seat)}</div>`;
    return sheet(miss?t('Soft landing!','¡Aterrizaje suave!'):t('Delivered!','¡Entregado!'),body,'receipt',kicker);
  }
  function board(){
    const m=a.game,cup=m.cup,scores=m.scores.slice();if(cup)scores.sort((x,y)=>y.points-x.points);
    return `<div class="board">${scores.map(s=>`<div>${disc(s.seat)}<strong>${pilot(s.seat)}</strong><span>${cup?s.points+' pts':icon('gift')+s.gifts+' '+icon('bell')+s.bells}</span></div>`).join('')}</div>`;
  }
  function finish(){
    const m=a.game,cup=m.cup,winners=m.winners(),total=m.totals();if(m.alone)return soloFinish();
    const title=cup?(winners.length===1?t('Snow Cup champion!','¡Ganó la Copa de nieve!'):t('It’s a tie!','¡Empate!')):t('Merry Christmas!','¡Feliz Navidad!');
    const summary=cup?(winners.length>3?'':`<p class="winners">${winners.map(s=>`<span>${pilot(s.seat)}</span>`).join(' · ')}</p>`):`<p class="summary">${icon('gift')} ${total.gifts}/${m.total} &nbsp; ${icon('bell')} ${total.bells}/${m.total*3}</p>`;
    return sheet(title,`${summary}${board()}${btn('card',icon('gift')+t('Christmas postcard','Postal de Navidad'),'plain')}<div class="actions">${round('home','home',t('Main menu','Menú principal'))}${btn('rematch',icon('repeat')+t('Play again','Otra partida'),'hot')}</div>`,'result-page',`<div class="crest">${icon(cup?'cup':'gift')}</div>`);
  }
  function soloFinish(){
    const m=a.game,s=m.scores[0],unsent=a.online&&!a.sent;
    const post=unsent?btn('initials',icon('star')+t('Post my score','Publicar mi puntaje'),'hot'):'';
    const more=(a.online?btn('top',icon('cup')+t('Top scores','Mejores puntajes'),'plain'):'')+btn('card',icon('gift')+t('Christmas postcard','Postal de Navidad'),'plain');
    const again=btn('rematch',icon('repeat')+t('Play again','Otra partida'),unsent?'plain':'hot');
    return sheet(`${s.points} pts`,`<p class="summary">${icon('gift')} ${s.gifts}/${m.total} &nbsp; ${icon('bell')} ${s.bells}/${m.total*3}</p>${post}${row(more)}<div class="actions">${round('home','home',t('Main menu','Menú principal'))}${again}</div>`,'result-page solo-page',`<div class="overline">${t('Your score','Tu puntaje')}</div>`);
  }
  const silent=()=>t('The scoreboard didn’t answer. Check your connection and try again.','La tabla no respondió. Revisa tu conexión e inténtalo de nuevo.');
  function initials(){
    const notes={short:t('Use three letters, A to Z.','Usa tres letras, de la A a la Z.'),letters:t('Please pick different letters.','Elige otras letras, por favor.'),slow:t('Lots of scores just arrived. Wait a minute and try again.','Llegaron muchos puntajes. Espera un minuto e inténtalo de nuevo.'),offline:silent()};
    const busy=a.sending?'disabled':'';
    return sheet(t('Your initials','Tus iniciales'),`<p id="public">${t('These three letters and your score go on a public list.','Estas tres letras y tu puntaje saldrán en una lista pública.')}</p><input id="initials" class="letters" maxlength="3" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="ABC" aria-label="${t('Three initials','Tres iniciales')}" aria-describedby="public note" value="${safe(a.initials)}" ${busy}><p id="note" class="note">${notes[a.note]||''}</p><div class="actions">${back()}${btn('send',a.sending?t('Sending…','Enviando…'):t('Post','Publicar')+icon('next'),'hot',busy)}</div>`,'initials-page');
  }
  const line=(n,who,points,me)=>`<div role="listitem" class="${me?'me':''}"><b>${n}</b><strong>${safe(who)}</strong><span>${Number(points)||0} pts</span></div>`;
  function table(){
    const {rows,fresh,failed}=a.table||{},you=a.sent;let list,place='';
    if(failed)list=`<p class="failed">${silent()}</p>${btn('top',icon('repeat')+t('Try again','Reintentar'),'plain')}`;
    else if(!rows)list=`<p>${t('Loading…','Cargando…')}</p>`;
    else if(!rows.length)list=`<p>${t('No scores yet. Yours could be the first.','Todavía no hay puntajes. El tuyo puede ser el primero.')}</p>`;
    else list=`<div class="board ranks ${rows.length>5?'two':''}" role="list">${rows.map((r,i)=>line(i+1,r.initials,r.points,you?.initials===r.initials)).join('')}</div>`;
    if(fresh&&you.rank>10)list+=`<div class="board ranks" role="list">${line(you.rank,you.initials,you.best,true)}</div>`;
    if(fresh)place=`<p class="place">${you.points<you.best?t(`Your best is still ${you.best}. You’re number ${you.rank}.`,`Tu mejor marca sigue siendo ${you.best}. Vas en el lugar ${you.rank}.`):t(`You’re number ${you.rank}!`,`¡Quedaste en el lugar ${you.rank}!`)}</p>`;
    return sheet(t('Top scores','Mejores puntajes'),`${place}${list}<div class="actions">${back()}${btn('race',icon('play')+(fresh?t('Play again','Otra partida'):t('Play','Jugar')),'hot')}</div>`,'table-page');
  }
  function screen(){
    switch(a.scene){
      case 'card':return `<div class="veil card-view"><section class="card-screen"><h2 class="sr">${t('Christmas postcard','Postal de Navidad')}</h2><canvas id="card" width="1600" height="1000" role="img" aria-label="${t('Merry Christmas','Feliz Navidad')}: ${a.game.scores.map(s=>safe(label(s.seat))).join(', ')}"></canvas><p>${t('Includes your nicknames. Save a picture to this device.','Incluye sus apodos. Guarda una imagen en este dispositivo.')}</p><div class="actions">${back()}${btn('download',icon('save')+t('Save postcard','Guardar postal'),'hot')}</div></section></div>`;
      case 'initials':return initials();case 'top':return table();case 'home':return home();case 'setup':return setup();case 'names':return edit();case 'help':return help();
      case 'pause':return sheet(t('Paused','Pausa'),`${board()}${btn('resume',icon('play')+t('Resume','Continuar'),'hot')}${row(btn('help',t('How to play','Cómo jugar'),'plain')+btn('quit',t('End game','Salir'),'plain'))}${row(sound()+music()+language()+full())}`,'pauses');
      case 'confirm':return sheet(t('End this game?','¿Terminar la partida?'),`<p>${t('This round and your scores will be lost.','Se perderán la ronda y los puntos.')}</p>${btn('resume',t('Keep playing','Seguir jugando'),'hot')}${btn('confirm',t('End game','Terminar'),'plain')}`);
      case 'aim':case 'flight':case 'landing':return status();
      case 'miss':case 'success':return result();case 'finish':return finish();
      default:throw Error('Unknown view');
    }
  }
  return {t,screen,label,tip};
}