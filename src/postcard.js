// The souvenir is painted into a private local canvas. Export is a separate gesture.
function paintCard(canvas,a,label){
  const g=canvas.getContext('2d',{alpha:false}),b=brush(g),{at,box,line,dot,oval,path,grad,glow,star,text,twinkle}=b;
  const art=village(b),deer=character(b),{bell,parcel}=trinkets(b),m=a.game;
  const tr=(en,es)=>a.lang?es:en,ink='#0d2248',snow='#fffae5';
  const count=m.count,rows=count>4?2:1,per=Math.ceil(count/rows),total=m.totals();
  g.scale(1.25,1.25);art.town(0,true,36);
  g.fillStyle=grad(0,0,0,791,'#09153f4f','#07315a64','#15285f63','#23325724');g.fillRect(0,0,1280,800);
  const random=seed(344);
  for(let j=0;j<175;j++){let x=random()*1280,y=random()*790;dot(x,y,random()*2+.7,'#efffffaf');if(j%12===0)twinkle(x,y,5+random()*5)}
  box(14,14,1252,772,28,null,'#fffae7',18);box(24,24,1232,752,19,null,'#ffca55',4);
  for(const x of [0,1280])at(x,0,x?-1:1,0,()=>{
    path('M8 12 H308 Q227 37 197 60 Q103 76 0 201Z','#0c3856');
    for(let i=0;i<6;i++)at(i*40+3,131-i*21,1,.07*i-.5,()=>{
      path('M-14 1 L-61 -11 L-44 -16 L-84 -39 L-45 -39 L-62 -70 L-27 -46 L-17 -73 L-6 -37 L14 -45 L7 -17 L29 -16Z','#017561','#193254',3.2);
      line('M-46 -43 L-11 -7','#59c799',4);
      if(i%2===0){dot(6,6,15,'#e2334d','#6a1d41',3);dot(9,1,5,'#ffae81')}
    });
    bell(144,100,1.3,.31);
  },1);
  const greet=tr('Merry Christmas!','¡Feliz Navidad!');
  text(greet,640,98,83,'#164783',ink,16,'Lilita','center',845);
  text(greet,640,90,83,grad(0,55,0,130,'#ffffff','#fff9e2','#fff0b4'),ink,6,'Lilita','center',845);
  const sub=m.alone?tr(`High score   •   ${m.scores[0].points} pts`,`Récord   •   ${m.scores[0].points} pts`):m.cup?tr(`Snow Cup   •   ${m.levels.length} rounds`,`Copa de nieve   •   ${m.levels.length} rondas`):tr(`${total.gifts} gifts delivered   •   ${total.bells} bells`,`${total.gifts} regalos entregados   •   ${total.bells} campanas`);
  box(334,145,612,56,28,'#11294fed','#ffdb7b',2.5);
  text(sub,640,174,28,'#fff8ce',null,0,'Nunito','center',548);
  const gap=per===1?400:Math.min(1170/per,434),size=rows===2?.89:per===4?1.05:per===3?1.32:1.58;
  for(let seat=0;seat<count;seat++){
    const row=Math.floor(seat/per),n=Math.min(per,count-row*per),col=seat%per;
    const x=640+(col-(n-1)/2)*gap,y=rows===2?311+row*239:411;
    at(x,y,size,0,()=>{
      const [high,low]=scarves[seat];
      dot(0,5,104,ink,ink,6);dot(0,0,102,grad(-46,-99,82,96,high,low),'#fff0ab',6);
      dot(0,0,91,'#c5ffff36',snow,1.4);glow(-3,-36,125,'#fff5b7b4');
      g.save();g.beginPath();g.arc(0,0,99,0,TAU);g.clip();
      const flip=col>=Math.ceil(n/2)?-1:1;
      at(0,0,flip,0,()=>deer(-37,46,.767,[.04,-.08,.07,-.04][seat%4],.5*seat,seat,false,false,seat===2||seat===5),1);
      g.restore();
      for(const [u,v] of [[-81,-80],[87,-22],[104,-49]])twinkle(u,v,8,'#fffedb',.28);
      const name=label(seat);
      box(-123,76,246,54,22,ink,'#ffdf80',3);
      text(name,0,104,27,snow,null,0,'Nunito','center',220);
      if(m.cup&&m.winners().some(w=>w.seat===seat)){star(-90,-56,20,'#ffde47',ink,3);twinkle(-94,-63,7)}
    });
  }
  if(count<4){for(const [x,h] of [[98,1.6],[1196,1.87]])art.pine(x,706,h,true,true)}
  for(const [x,y,k,j] of [[97,713,1.4,0],[167,734,1.24,1],[1105,726,1.48,2],[1174,734,1.1,3]])parcel(x,y,k,j%2?.07:-.09,j);
  at(640,727,1,0,()=>{
    path('M-260 -18 L-157 -18 L-157 27 L-252 27 L-238 6Z M260 -18 L157 -18 L157 27 L252 27 L238 6Z','#bb2442',ink,4);
    box(-196,-32,392,58,13,'#e63145',ink,5);box(-189,-25,378,44,8,null,'#ffb976',1.6);
    text('REINDEER RELAY',0,-2,33,'#fff5cd','#9a1e3f',3);star(-155,-2,10,'#ffdd58');star(155,-2,10,'#ffdd58');
  });
  return canvas;
}
