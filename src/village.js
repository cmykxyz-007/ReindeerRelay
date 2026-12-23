// Layered paper theatre. Cache the snowy town once per change of scene.
// Keep the pale moon clear of every bell, wreath and mint the player has to read.
function moonSpot(c,n){
  const usual=[1106-((n*135)%720),157+(n%2)*13];
  const things=[...c.bells.map(([x,y])=>[x,y,30]),[c.goal[0],c.goal[1],c.goal[2]+22]];if(c.mint)things.push(c.mint);
  const room=([x,y])=>Math.min(...things.map(([u,v,r])=>Math.hypot(x-u,y-v)-r-60));
  if(room(usual)>=24)return usual;
  let best=usual;for(let x=250;x<=1130;x+=10)for(const y of [150,170])if(room([x,y])>room(best)+.5)best=[x,y];
  return best;
}
function village(b){
  const {g,path,line,oval,dot,box,at,grad,rad,glow,star,twinkle,text}=b;
  const ink='#14294f', snow='#edfcff';
  const skies=[['#0b1646','#17417d','#387faf','#96e3e7','#ffcc9c'],['#19104c','#3f327c','#8968af','#f2acc0','#ffce9a'],['#081c43','#075173','#127b94','#83e9db','#ffea9d'],['#201046','#512761','#a55576','#ff9870','#ffe4a5']];
  function moon(x,y,k){at(x,y,k,0,()=>{
    glow(0,0,330,'#d2fff267');glow(0,0,200,'#ebffe296');
    dot(0,0,117,'#c6ffe824');dot(0,0,104,'#dcfff443');
    dot(0,0,98,grad(-64,-70,68,78,'#ffffe6','#fff4c6','#ffdaa2'),'#fffcd9',3);
    for(const [u,v,r] of [[-52,-45,18],[-30,-60,7],[-75,-9,8],[-60,36,11],[65,5,21],[70,-24,5],[49,40,9],[26,77,8],[-35,51,6]])dot(u,v,r,'#ebb57c30');
    line('M-83 -17 A85 85 0 0 1 -15 -84','#fffefa94',5);
  })}
  function pine(x,y,k,frost=true,light=false,tone=0){at(x,y,k,0,()=>{
    const deep=['#0a3050','#193868','#155465'][tone],mid=['#09516a','#315683','#13828b'][tone];
    box(-6,-44,12,52,4,'#512b45');
    for(let i=0;i<4;i++)at(0,-23-i*33,1-.158*i,0,()=>{
      path('M0 -103 Q-21 -46 -52 -12 Q-64 5 -35 1 Q-26 13 0 6 Q29 14 35 3 Q64 6 54 -10 Q21 -47 0 -103Z',grad(-45,-50,20,3,mid,deep));
      if(frost){
        path('M0 -108 Q-20 -58 -55 -20 Q-63 -4 -39 -11 Q-28 1 -8 -10 Q3 -5 14 -17 Q29 -8 39 -16 Q59 -10 53 -24 Q19 -60 0 -108Z',grad(-1,-59,5,-8,'#a5d9ef','#729ece'));
        path('M-1 -109 Q-18 -63 -52 -25 Q-54 -15 -31 -21 Q-21 -29 -12 -24 Q-7 -31 -2 -31 Q7 -25 13 -38 Q26 -30 33 -34 Q30 -47 16 -71Z',grad(0,-92,-13,-30,snow,'#d6f8ff'));
        path('M10 -59 Q26 -27 42 -26 Q28 -43 10 -59','#b9e7fa');
      }
      if(light){line('M-36 -6 Q5 16 37 -8','#062d47',2.5);for(let j=-2;j<=2;j++){
        const a=j*16,dy=6-j*j*2.2,t=['#ffe178','#ff604b','#4affe2'][(j+i+5)%3];glow(a,dy,14,t+'ac');dot(a,dy,3.5,t);dot(a-1,dy-1,1.6,'#fffdda');
      }}
    });if(light){glow(0,-176,44,'#ffca4bbd');star(0,-176,14,'#ffdb57','#ffee92',2);twinkle(-2,-178,6)}
  })}
  function windowPane(x,y,w,h,lit,arch=false){at(x,y,w/24,0,()=>{
    if(lit)glow(0,0,34,'#ffb84673');
    box(-14,-19,28,38,arch?[13,13,3,3]:4,'#331f40','#80404b',3);
    box(-10,-15,20,30,arch?[10,10,1,1]:1,lit?grad(0,-15,4,14,'#ffffbd','#ffb947','#ff7525'):'#376189');
    line('M0 -15 V15 M-10 -2 H10','#7c3a41',2.6);box(-17,15,34,5,2,'#dfedff');
  },h/36)}
  function cottage(x,y,k,hue=0,lit=true){at(x,y,k,0,()=>{
    const face=['#d45348','#1e8c98','#995389','#dc7743'][hue%4];
    box(-44,-74,92,78,3,grad(0,-74,0,3,'#782f48',face,'#682a43'),ink,4);
    path('M-45 -66 L-1 -122 L49 -67Z',face,ink,3);
    box(21,-115,18,36,2,'#974349',ink,3);box(18,-118,24,7,3,snow);
    path('M-59 -66 L-19 -121 Q-1 -144 16 -123 L61 -66 Q64 -53 49 -58 L0 -109 L-45 -57 Q-58 -53 -59 -66Z','#692c47',ink,4);
    path('M-59 -66 L-15 -123 Q0 -142 17 -122 L61 -67 Q64 -56 50 -61 L0 -112 L-45 -61 Q-61 -53 -59 -66Z','#87b6df');
    path('M-62 -66 L-15 -126 Q0 -145 17 -125 L60 -73 Q67 -61 54 -64 L27 -95 Q21 -88 12 -102 Q10 -114 -1 -112 Q-10 -110 -19 -98 Q-32 -94 -39 -76 Q-61 -55 -62 -66Z',snow);
    dot(0,-77,12,'#512341');dot(0,-77,9,lit?'#ffd875':'#417096');line('M0 -85 V-68 M-8 -77 H8','#823749',2);
    windowPane(-22,-35,19,32,lit,true);windowPane(20,-35,19,32,lit,true);
    path('M-53 -6 Q-31 -14 4 -6 Q26 -3 43 -10 L61 7 H-61Z','#c5e8fd');
  })}
  function lamp(x,y,k){at(x,y,k,0,()=>{
    box(-4,-114,8,115,4,'#142445');box(-8,-29,16,31,5,'#162449');
    glow(0,-121,86,'#ffbc4f55');glow(0,-121,43,'#ff9a2bd7');
    path('M-12 -132 H12 L8 -105 H-8Z','#ffdd63','#291d3c',3);
    line('M-1 -127 V-109','#fffac8',6);path('M-19 -132 L0 -151 L19 -132Z',ink);dot(0,-150,4,ink);
    line('M-17 -133 Q-11 -144 -1 -145 Q11 -142 17 -133',snow,5);
  })}
  function town(theme=0,home=false,n=0){
    const r=seed(1099+n*97),s=skies[theme];
    g.fillStyle=grad(0,-35,0,550,s[0],s[1],s[2],s[3],s[4]);g.fillRect(-1580,-1800,4440,3600);
    at(0,0,1,0,()=>{
      g.globalCompositeOperation='screen';
      for(let i=0;i<55;i++)at(0,-i*3.9,1,0,()=>line('M-340 385 Q-50 68 355 233 T990 147 Q1170 -4 1510 37',theme%2?'#ffc4aa06':'#45ffd608',3.6));
      path('M-340 385 Q-50 68 355 233 T990 147 Q1170 -4 1510 37 L1510 -208 Q1134 -161 923 -49 T355 100 Q-10 -169 -340 385',grad(0,-45,0,269,'#46e7ea00',theme%2?'#d87ce226':'#31ead633','#36ffd207'));
      for(let i=0;i<210;i++){const x=r()*1970-345,y=r()*407-32;dot(x,y,.3+r()*1.53,`rgba(255,255,245,${.31+r()*.6})`);if(i%16===0){glow(x,y,17,'#cdedff7a');twinkle(x,y,3+r()*5)}}
    });
    if(home)moon(948,273,1.82);else moon(...moonSpot(Sky.courses[n],n),.61);
    for(const [x,y,k] of [[-25,304,1],[408,355,.76],[824,344,1.3],[1140,233,1],[-380,234,1]])at(x,y,k,0,()=>path('M-88 10 Q-56 3 -32 3 Q-17 -19 21 -8 Q43 -48 79 -27 Q103 -20 111 -9 Q156 -10 162 3 L226 10 Q56 16 -88 10','#d1eeff34'));
    for(let i=-3;i<10;i++){
      const x=i*205+r()*65, y=282+r()*109+(home?38:0);
      at(x,y,1.45+r()*.64,0,()=>{
        path('M-148 141 L-58 59 L-38 49 L-8 4 Q0 -5 9 3 L50 49 L75 60 L150 141Z',grad(0,6,0,124,theme%2?'#846498':'#518cbc',theme%2?'#443b76':'#235279'));
        path('M-115 113 L-58 59 L-38 49 L-8 4 Q0 -5 8 3 L50 49 L74 60 L47 53 L22 40 L8 47 L-8 29 L-23 54 L-23 45 L-50 73 L-45 60Z',grad(0,0,0,76,'#e0faff','#77b6d9'));
        path('M2 4 L50 49 L75 60 L121 112 L39 66 L23 40 L27 51Z','#16377448');
      });
    }
    for(let row=0;row<(home?3:2);row++){
      const base=home?486+row*46:448+row*67;
      for(let x=-750;x<2070;x+=14+r()*19){const y=base+Math.cos(x/151+row)*19;pine(x,y,.13+row*.054+r()*.27,false,false,1)}
      for(let x=-620;x<1940;x+=(home?40:68)+row*20+r()*(home?34:52))cottage(x,base+9+r()*25,.32+row*(home?.104:.18)+r()*.24,Math.floor(r()*4),r()>.17);
    }
    if(!home){
      // Moonlight on a little clock tower, striped lighthouse, candy arch or bell tower.
      const lx=[676,396,786,403,491,688,387,866,722,805,508,802][n];
      at(lx,517,.8,0,()=>{
        if(theme===2){
          for(const dir of [1,-1])at(27*dir,0,dir,0,()=>{
            const d='M0 0 V-95 C0-151 61-148 61-98';line(d,ink,22);line(d,snow,17);
            for(let j=0;j<4;j++)at(0,-15-j*23,1,0,()=>line('M-5 2 L5 -3','#ec4753',8));
            line('M-4 -115 L8 -110 M9 -132 L18 -121 M33 -136 L33 -125 M61 -122 L47 -117','#ec4753',8);
          },1);
          return;
        }
        path('M-37 0 L-26 -122 H26 L37 0Z',theme===1?'#e9e6de':'#963d50',ink,4);
        if(theme===1)path('M-28 -90 H28 L31 -67 H-31Z M-33 -38 H33 L36 -14 H-36Z','#cf4144');
        box(-33,-135,66,14,3,'#4c304f',ink,3);
        box(-24,-159,48,32,2,'#a63947',ink,4);
        if(theme!==1)path('M-36 -154 Q-11 -175 0 -212 Q14 -175 36 -154Z','#365d89',ink,3);
        else path('M-32 -155 L0 -179 L32 -155Z','#a7364a',ink,3);
        line('M-34 -155 H34',snow,7);
        for(let i=-1;i<=1;i++)windowPane(i*15,-140,10,19,true,true);
        glow(0,-140,58,'#ffb13a86');windowPane(0,-32,19,39,true,true);
        if(theme!==1){dot(0,-92,24,'#ffc778',ink,4);line('M-2 -109 L0 -92 L13 -85',ink,4);glow(0,-92,33,'#ffdf9560')}
        if(theme===3)star(0,-203,18,'#ffdd48','#fff7cc',2);
      });
      const tone=['#426596','#625684','#2a6982','#644271'][theme];
      g.fillStyle=grad(0,257,0,550,tone+'00',tone+'57',tone+'73');g.fillRect(-1560,257,4300,315);
    }
    path('M-1500 440 Q-24 446 264 520 T759 534 Q1277 455 1720 501 L2790 441 V1800 H-1500Z',grad(0,479,0,720,'#b5e9fd','#659dd5','#18325d'));
    for(let i=0;i<48;i++){const x=-205+r()*1740,y=543+r()*163;oval(x,y,8+r()*56,1+r()*2,'#e1fcff4d')}
    if(home){
      for(const [x,y,k,h] of [[80,661,1.76,1],[308,616,.85,3],[630,616,1.08,0],[783,619,1.43,3],[1014,622,1.13,1],[1194,631,2,0]])cottage(x,y,k,h);
      path('M-700 575 Q100 559 358 646 Q747 553 1061 626 Q1451 536 1940 590 L1940 1700 H-700Z',grad(0,581,0,795,'#f4fcff','#a7d9fc','#456faa'));
      for(const [x,y,k] of [[-118,709,2.24],[45,681,1.84],[172,686,.89],[587,656,.98],[946,647,.77],[1103,690,1.26],[1280,737,2.3],[1433,733,1.6]])pine(x,y,k,true,true);
      lamp(716,682,.99);lamp(1028,694,1.26);
      path('M-800 578 Q91 583 330 697 Q621 625 904 724 Q1453 566 2072 606 L2072 1700 H-800Z',grad(0,634,0,808,'#fff','#c4e8ff','#6095cf'));
      for(let i=0;i<90;i++)dot(r()*1440-80,679+r()*73,1+r()*2,'#ffffffad');
    }else{
      for(const [x,y,k] of [[-13,565,1.38],[70,526,.91],[334,575,.52],[711,570,.48],[1202,566,1.04],[1291,575,1.65]])pine(x,y,k,true,x===1202);
      path('M-820 467 Q-70 412 282 556 Q490 527 808 560 T1275 508 L2200 360 V1570 H-820Z',grad(0,524,13,690,'#ebfbff','#91c8e8','#31568b'));
    }
  }
  return {town,pine,moon,lamp,windowPane};
}
if(typeof module!=='undefined')module.exports={moonSpot};
