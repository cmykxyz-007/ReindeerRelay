function props(b){
  const {g,path,line,oval,dot,box,at,grad,rad,glow,star,twinkle,text}=b;
  const {windowPane}=village(b);const ink='#102445',snow='#ecfcff';
  function roof(x,y,k,on=false){at(x,y,k,0,()=>{
    box(-192,5,384,280,11,grad(0,0,0,177,'#6b253c','#ac484c','#48284a'),ink,6);
    for(let i=0;i<6;i++)box(-187,28+i*26,374,22,4,'#551c3929');
    windowPane(-110,111,67,91,on,true);windowPane(110,111,67,91,on,true);
    path('M-253 39 L-194 -24 H181 L249 39Z','#771f39',ink,6);
    box(-252,22,506,24,9,'#982a43',ink,5);
    path('M-249 20 Q-220 -30 -181 -36 L171 -36 Q191 -38 251 18 Q264 51 215 39 Q198 64 154 32 Q109 45 84 34 Q60 42 28 33 Q0 41 -30 34 Q-67 44 -99 28 Q-128 41 -154 31 Q-201 59 -208 35 Q-260 52 -249 20Z',grad(0,-28,0,45,'#ffffff','#deefff','#8cbfe6'),ink,4);
    for(let i=-2;i<=2;i++)at(i*88,45,1,0,()=>{
      line('M-44 0 Q0 41 44 0',ink,3.5);
      for(let j=-2;j<=2;j++){
        let x=j*16,y=25-j*j*2.65,c=['#ff5550','#ffdd53','#3bfde3'][(j+i+6)%3];glow(x,y,15,c+'9c');oval(x,y,4,6,c);dot(x-1,y-2,1.7,'#fff');
      }
    });
  })}
  function chimney(x,y,on){at(x,y,1,0,()=>{
    box(-53,-3,106,142,2,grad(-49,0,56,0,'#b64544','#e97254','#813142'),ink,5);
    for(let j=0;j<5;j++){const y=j*25+21;g.fillStyle='#812a4087';g.fillRect(-51,y,103,4);g.fillRect(j%2?-26:3,y,4,25)}
    box(-69,-9,138,29,6,'#b63646',ink,5);box(-72,-14,144,21,8,snow,ink,4);
    box(-52,-13,104,10,5,on?'#fff98e':'#522338');if(on)glow(0,-13,122,'#ffca37c8');
    star(0,55,21,'#fbb227',ink,3);twinkle(-6,49,6);
  })}
  function wreath(x,y,r,t=0,on=false){at(x,y,r/55,0,()=>{
    const pl='#331f43', red='#ed2e46';
    glow(0,0,114,on?'#fff88be6':'#ffdc527a');
    dot(0,0,57,'#11345534',pl,25);dot(0,0,56,null,'#07504b',20);
    for(let i=0;i<20;i++)at(0,0,1,TAU*i/20,()=>{
      path('M-16 -56 Q-15 -65 4 -71 L0 -65 L16 -66 L5 -57 L16 -56 L4 -49 L7 -44 Q-10 -44 -16 -56Z',i%2?'#079b68':'#007b58','#065044',1.7);
      line('M-10 -55 L3 -60 M-5 -57 L-2 -65','#6ccf7b',2);
      if(i%2===0){dot(0,-57,6,red,pl,1.5);dot(-2,-59,2,'#ffbaa0')}else{glow(0,-56,15,'#ffdd48a7');dot(0,-56,4.2,'#fff693')}
    });
    dot(0,0,44,null,'#ffec76',3);
    at(0,-58,1,0,()=>{
      path('M-6 1 L-29 23 L-18 21 L-16 33 L0 9 L19 31 L20 19 L32 24 L9 2Z','#c92244',pl,2.6);
      path('M0 -6 Q-40 -40 -34 -6 Q-41 17 0 2 Q41 17 34 -6 Q40 -40 0 -6Z',red,pl,3);
      line('M-28 -14 Q-25 -19 -13 -11 M15 -10 Q26 -19 29 -14','#ff8f79',3);
      box(-9,-12,18,20,5,'#ff5252',pl,2.4);
    });
    if(!on){glow(0,0,36,'#ffd94aab');star(0,0,18+Math.sin(t*3)*2,'#ffdc57','#fffbc8',3,.05*Math.sin(t*3));twinkle(-6,-5,6);}
    else line('M-17 1 L-5 14 L20 -14','#fff9db',9);
  })}
  function sleigh(x,y){at(x,y,1,0,()=>{
    oval(-16,48,134,11,'#215a925c');
    let runners='M-65 18 L-77 42 M42 11 L55 42 M-117 42 H77 C129 42 109 -5 90 14';
    line(runners,ink,13);line(runners,'#ffaf2f',7);line(runners,'#ffe383',3);
    path('M-113 -48 Q-79 -15 -18 -16 L75 -19 Q104 -35 103 -11 Q104 -3 90 -7 Q86 25 40 27 H-48 Q-100 28 -113 -48Z',grad(0,-35,0,26,'#fd6440','#d22943','#8f163b'),ink,5);
    line('M-108 -42 Q-89 -6 -20 -9 L75 -12','#ffce55',6);
    line('M-83 0 Q-49 28 17 17 Q48 6 57 10','#f57f37',3);
    star(0,5,15,'#ffdc56','#83243d',2);twinkle(-4,0,5);
    dot(-111,-46,11,'#ffcd51',ink,4);dot(-114,-50,3,'#fffbe7');
  })}
  return {roof,chimney,wreath,sleigh};
}
