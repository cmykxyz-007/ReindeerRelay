// A silent looping picture of one turn: pull, release, hop, deliver.
// Dynamic lines use direct canvas calls so they never fill the shared path cache.
function lesson(canvas){
  const g=canvas.getContext('2d',{alpha:false}),b=brush(g),{at,path,line,dot,oval,grad,glow,twinkle}=b;
  const deer=character(b),{bell}=trinkets(b),{wreath,sleigh,chimney}=props(b),{pine}=village(b),fx=effects(b);
  const ink='#102445',S=[96,136],H=[330,118],E=[545,84],LOOP=4.5;
  const arc=(p,q,h,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u-4*h*u*(1-u)];
  const ease=u=>u*u*(3-2*u);
  const first=u=>arc(S,H,60,u),second=u=>arc(H,E,36,u);
  const ring=first(.5);
  function hand(x,y,pressed){at(x,y,pressed?.6:.66,-.16,()=>{
    path('M-6 40 L-6 8 Q-6 0 1 0 Q8 0 8 8 L8 29 Q14 23 20 30 Q27 25 32 32 Q40 29 42 38 L42 56 Q41 74 26 80 L6 80 Q-4 78 -12 64 L-22 48 Q-25 40 -18 38 Q-12 37 -6 46Z','#fffdf2',ink,5);
    line('M20 32 V46 M32 34 V47',ink,3);
  })}
  function dots(fn,from,to,color){for(let u=from;u<=to;u+=.068){const [x,y]=fn(u);dot(x,y,3.3,color,'#123655a0',1.6)}}
  return time=>{
    const still=time===null,t=still?1.32:time%LOOP;
    const pull=still?1:ease(clamp((t-.25)/.9,0,1)),flying=t>=1.45,done=t>=3.3;
    g.setTransform(2,0,0,2,0,0);
    g.fillStyle=grad(0,0,0,205,'#14306c','#2c6da5','#8bdde5');g.fillRect(0,0,640,210);
    const r=seed(77);for(let i=0;i<44;i++)dot(r()*640,r()*126,.5+r()*1.2,'#f6ffffb0');
    twinkle(268,28,5);twinkle(432,42,6);twinkle(28,40,5);
    pine(432,190,.46);pine(616,196,.74,true,true);pine(18,184,.5);
    at(E[0],162,.5,0,()=>chimney(0,0,done&&t>3.75));
    path('M0 178 Q140 164 320 183 T640 176 V210 H0Z',grad(0,168,0,210,'#f3fdff','#a9daf5'));
    at(S[0],168,.62,0,()=>sleigh(0,0));
    if(!flying){dots(first,.14,.14+.86*pull,'#fffff2')}
    if(still)dots(second,.1,.8,'#7dfbe4');
    if(t<1.95)bell(ring[0],ring[1],.92,0);
    wreath(E[0],E[1],34,still?0:t,done);
    if(!flying){
      deer(S[0]-17*pull,S[1]+7*pull,.285,-.05*pull,still?0:t,0,false,true);
      const from=[250,104],to=[from[0]-84*pull,from[1]+50*pull];
      g.save();g.strokeStyle='#ffdc59';g.lineWidth=6;g.setLineDash([1,11]);g.beginPath();g.moveTo(...from);g.lineTo(...to);g.stroke();g.restore();
      dot(from[0],from[1],7,'#ffdc5966','#fff4b8',2);hand(to[0],to[1],pull>0);
    }else if(!done){
      const hop=t>=2.45,u=hop?(t-2.45)/.85:t-1.45,fn=hop?second:first;
      const [x,y]=fn(u),[nx,ny]=fn(Math.min(1.02,u+.02));
      for(let i=1;i<9;i++){const v=u-i*.045;if(v>0){const [a,c]=fn(v);dot(a,c+8,4-i*.4,'#ffe278')}}
      deer(x,y,.285,clamp(Math.atan2(ny-y,nx-x)*.5,-.4,.5),t,0,true,true);
    }else{
      const v=t-3.3;deer(E[0]+v*250,E[1]-v*70,.275,-.24,t,0,true,false,true);
      fx.shower(E[0],E[1],v/1.05,.58);
    }
    if(still||(t>2.2&&t<2.95)){
      const q=still?.45:clamp((t-2.4)/.5,0,1);
      if(still||t>2.4){g.save();g.globalAlpha=1-q*.75;dot(H[0],H[1]+20,16+q*22,null,'#8dffe9',4);g.restore()}
      hand(H[0]+3,H[1]+(still?31:t<2.4?44:27),!still&&t>2.4);
    }
  };
}
