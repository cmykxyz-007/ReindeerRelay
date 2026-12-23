// Responsive canvas compositor. Physics never reads a canvas coordinate.
function theatre(canvas){
  const g=canvas.getContext('2d',{alpha:false}),b=brush(g),{at,grad,rad,oval,glow,dot,box,path,line,text,star,twinkle}=b;
  const fx=effects(b),specials=obstacles(b),deer=character(b),{bell,parcel}=trinkets(b),{wreath}=props(b);
  const back=document.createElement('canvas'),bg=back.getContext('2d',{alpha:false}),bb=brush(bg),v=village(bb),p=props(bb);
  let width,height,dpr,ox,oy,k,tall,logoK,logoY,deerK,deerY,cache='';
  const flakes=[],r=seed(2204);for(let i=0;i<126;i++)flakes.push([r(),r(),r(),r()*6]);
  function resize(){
    width=innerWidth;height=innerHeight;dpr=Math.min(2,devicePixelRatio||1,2380/width,1920/height);
    canvas.width=back.width=Math.round(width*dpr);canvas.height=back.height=Math.round(height*dpr);
    g.lineCap=bg.lineCap='round';g.lineJoin=bg.lineJoin='round';
    k=Math.min(width/1280,height/720);ox=(width-k*1280)/2;oy=(height-k*720)/2;tall=width/height<1.08;
    // Keep the title, antlers and corner buttons apart on every shape of screen.
    logoK=Math.min(width/715,height/1240);logoY=Math.max(height*.224,62+172*logoK);
    deerK=tall?Math.min(width/525,height/860):k;
    deerY=tall?Math.max(height*.505,logoY+150*logoK+186*deerK):oy+(height<430?368:340)*k;
    const root=document.documentElement.style;
    root.setProperty('--cx',(tall?width*.5:ox+353*k)+'px');root.setProperty('--cy',(tall?height*.795:oy+514*k)+'px');
    root.setProperty('--unit',Math.min(tall?width/494:k,height/530,1.48));
    cache='';
  }
  function logo(b,x,y,scale){
    const {g,at,path,line,grad,text,dot,star,twinkle}=b;const ink='#101e49';
    at(x,y,scale,-.071,()=>{
      function word(s,y,size,f,base){
        text(s,1,y+15,size,ink,ink,22,'Lilita','center',608);
        text(s,1,y+8,size,base,base,11,'Lilita','center',608);
        text(s,0,y,size,f,ink,10,'Lilita','center',608);
      }
      word('REINDEER',-61,127,grad(0,-98,0,-13,'#ffffff','#f6feff','#9deaff'),'#3788c5');
      word('RELAY',56,178,grad(0,-10,0,113,'#fff9a6','#ffda4c','#ff9b22'),'#da4334');
      // snow caps, holly, little star cuts
      at(-270,-100,.93,.015,()=>{
        path('M-12 5 Q-15 -8 3 -9 Q14 -24 44 -14 Q58 -20 68 -14 Q87 -16 95 -5 C99 4 89 5 80 1 Q70 0 69 9 Q62 17 57 8 Q55 1 41 1 Q28 9 14 4 Q8 6 7 17 Q-2 26 -5 12Z','#e0faff',ink,4.5);
        line('M-5 0 Q7 -7 17 -6 Q32 -16 46 -10 Q64 -14 79 -8','#fff',8);
      });
      at(244,-104,1,.2,()=>{
        path('M0 -2 Q-14 -4 -21 -21 Q-38 -27 -47 -27 Q-38 -41 -41 -54 Q-24 -47 -14 -55 Q-18 -35 1 -36 L7 -5 Q12 -29 32 -32 L35 -46 Q46 -37 66 -42 Q60 -25 73 -14 Q57 -17 54 -5 Q33 -10 19 7Z','#0fa873',ink,5);
        line('M-30 -42 L3 -5 M15 -5 L55 -30','#77d77f',4);
        for(const [x,y] of [[-7,1],[14,2],[4,-15]]){dot(x,y,12,'#ef2941',ink,4);dot(x-3,y-4,3.8,'#ffac8e')}
      });
      for(const [x,y,s] of [[-262,60,13],[265,30,10],[211,127,9],[-130,-135,7],[141,-126,6],[-300,-8,6]])twinkle(x,y,s,'#ffffcc');
    });
  }
  function prepare(a,home){
    const finish=a.game?.done;
    const id=[home,a.level,finish,a.lit,a.lang].join('/');if(id===cache)return;
    cache=id;bg.setTransform(dpr,0,0,dpr,0,0);bg.fillStyle='#101f4c';bg.fillRect(0,0,width,height);
    if(tall&&home){const q=Math.max(width/975,height/1010);bg.translate(width*.5-q*945,height*.47-q*267);bg.scale(q,q)}
    else{bg.translate(ox,oy);bg.scale(k,k)}
    v.town(home?0:Math.floor(a.level/3)%4,home,home?0:a.level);
    if(finish){
      const treats=trinkets(bb);
      bb.glow(952,234,245,'#ffe27b63');
      v.pine(950,669,2.93,true,true);
      for(let i=0;i<6;i++)treats.parcel(788+i*62,647+18*(i%2),1.21+(i%3)*.11,.08*(i%2?1:-1),i%4);
      return;
    }
    if(home){
      // fade behind type; leave the town and moon visible
      bb.glow(318,263,437,'#07144569');
      if(tall){bg.setTransform(dpr,0,0,dpr,0,0);logo(bb,width*.5,logoY,logoK)}
      else logo(bb,353,242,1);
    }else{
      const [x,y,rad]=a.c.goal;const hit=a.lit;
      p.roof(114,557,1,true);p.sleigh(Sky.X,487);
      const cy=Math.max(421,y+rad+63);
      p.roof(x,cy+113,1.02,hit);p.chimney(x,cy,hit);
      bg.fillStyle=bb.grad(0,552,0,733,'#0c214800','#0c2148be','#0c2148fb');bg.fillRect(-1600,552,4450,1800);
    }
  }
  function cover(t){
    at(tall?width*.53:ox+968*k,deerY,deerK,0,()=>{
      at(0,Math.sin(t*2)*8,tall?1.05:1.45,-.105,()=>{
        for(let i=0;i<3;i++)at(0,7*i,1,.031*i,()=>line('M-330 82 Q-242 114 -176 66 T4 10',grad(-313,96,-55,0,'#fff99e00','#ffdb52bb','#ffffcf'),6-i*1.6));
        for(let i=0;i<28;i++){
          let u=(i*.371+t*.28)%1,x=-82-240*u,y=19+76*u+Math.cos(i*14.29)*u*48;
          if(i%4===0)star(x,y,3+6*(1-u),'#ffde66','#fffbcd',2.2,t+u*11);else twinkle(x,y,2+(1-u)*4);
        }
        deer(0,0,1,0,t,0,true,true);
      });
      for(const [x,y,m] of [[-245,-133,16],[216,-93,9],[133,146,15],[-198,-174,7],[246,47,14]]){glow(x,y,m*3,'#ffffab5e');twinkle(x,y,m*(.92+.14*Math.sin(t*2+x)))}
    });
  }
  function play(a,t){
    const c=a.c,f=a.f,[x,y,r]=c.goal,completed=f?.end==='gift',u=a.after||0;
    specials(c,f,t);
    if(!f){
      const pts=a.preview.path;
      const horizon=Sky.X+(x-Sky.X)*.68;
      for(let i=11;i<pts.length;i+=5){
        const [px,py]=pts[i];
        if(a.game.cup && (px>=horizon||pts[i-1][0]>px))break;
        if(Math.hypot(px-x,py-y)<r+5)continue;
        const fade=a.game.cup?clamp((horizon-px)/100,.25,1):1;
        const radius=(3.8+(i%20===11?1.7:.4))*fade;
        dot(px,py,radius,'#fffff2','#123655a0',2.4*fade);
      }
    }
    for(let i=0;i<c.bells.length;i++)if(!((f?.mask||0)&1<<i))bell(...c.bells[i],1.08,Math.sin(t*2+i)*.09);
    wreath(x,y,r,t,completed);
    if(!f){
      const pull=a.pull||[0,0];
      deer(Sky.X-pull[0]*.27,Sky.Y+pull[1]*.14+Math.sin(t*3)*2,.414,-pull[1]*.0009,t,a.seat,false,true);
    }else{
      for(let i=0;i<a.tail.length&&u<.23;i++){
        const d=i/a.tail.length,[tx,ty]=a.tail[i];dot(tx,ty,1+6*d,'#ffe278');if(i%4===0)twinkle(tx,ty-5+8*Math.sin(i),3+6*d);
      }
      if(completed){
        const q=clamp(u/.64,0,1),cy=Math.max(421,y+r+63);
        if(q<1)parcel(x,y+(cy-y)*q*q,.88*(1-q**4),q*.38,a.seat%2===1?1:0);
        deer(f.x+u*426,f.y-255*u*u,.395,-.25,t,a.seat,true,false,true);
      }else{
        deer(f.x,f.y+(f.end?Math.min(17,u*70):0),.395,clamp(Math.atan2(f.vy,f.vx)*.43,-.42,.56),t,a.seat,true,true,!!f.end);
      }
    }
  }
  function draw(a){
    const t=a.still?0:a.time;const home=!a.c;
    prepare(a,home);g.setTransform(1,0,0,1,0,0);g.drawImage(back,0,0);g.setTransform(dpr,0,0,dpr,0,0);
    if(a.game?.done){
      if(!a.still)at(ox,oy,k,0,()=>{
        for(let j=0;j<3;j++){
          let age=(t*.64+j/3)%1;
          fx.shower([728,1167,937][j],[190,235,103][j],age,.72,['#ffe076','#99fff2','#ffffff','#ff6a82']);
        }
      });
    }else if(home)cover(t);else at(ox,oy,k,0,()=>{play(a,t);fx.draw(a)});
    for(const [u,v,z,p] of flakes){
      let y=(v*height+t*(9+z*18))%(height+7)-4;
      dot(u*width+Math.sin(t*.55+p)*18,y,.4+z*2.1,`rgba(248,254,255,${.33+z*.46})`);
    }
  }
  resize();
  return {draw,resize,reset(){cache=''},scale:()=>k};
}