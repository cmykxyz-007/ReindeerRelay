// Small event-driven animations. Motion is a pure function of the game clock;
// a scene change or a slow frame can never create another score or sound.
function effects(b){
  const {g,at,grad,glow,dot,twinkle,star,oval,line,box}=b;
  function shower(x,y,age,size=1,palette=['#ffdc45','#fff492','#faffee','#ffdc45']){
    if(age<0||age>1)return;
    const r=seed(416);
    at(x,y,size,0,()=>{
      g.globalAlpha=clamp((1-age)/.34,0,1);
      const spread=(1-(1-age)**3)*144+12;
      for(let n=0;n<42;n++){
        const rot=n*2.4,len=spread*(.45+r()*.72),dx=Math.cos(rot)*len,dy=Math.sin(rot)*len-65*age+93*age**2;
        const tint=palette[n%palette.length];
        if(n%4===0){glow(dx,dy,18,tint+'9a');star(dx,dy,9+Math.cos(age*12+n)*2,tint,'#fff1a2',2,age*3+n*.8)}
        else if(n%2===0)twinkle(dx,dy,6+r()*5,tint,rot);
        else dot(dx,dy,2+r()*2,tint);
      }
    });
  }
  function draw(a){
    if(a.still)return;
    const icing=['#ffdc4f','#fffada','#74fff2','#ffdb45'];
    for(const event of a.fx||[]){
      const {x,y,type}=event,age=a.time-event.when;
      if(type==='gift'){shower(x,y,age/1.02,1.06);continue}
      if(type==='lit'){shower(x,y-23,age/.74,.68,icing);continue}
      if(type==='mint'){shower(x,y,age/.49,.48,['#ff5d60','#fff3b3','#ff9d9d']);continue}
      const u=age/.52;if(u<0||u>1)continue;
      at(x,y,1,0,()=>{
        g.globalAlpha=(1-u)**.64;
        if(type==='hop'||type==='cloud'){
          const color=type==='hop'?'#fff381':'#56f9df';
          for(let i=0;i<3;i++)oval(0,14+i*16+u*45,(1-u)*45+14-i*7,8,null,color,4-i*.8);
          for(let i=0;i<7;i++)twinkle((i-3)*21,(i%3)*19-u*70,6,color);
        }else if(type==='launch'||type==='snow'){
          for(let n=0;n<22;n++){
            const dir=Math.PI*(1+n/21),speed=(n%4)*25+39;
            dot(Math.cos(dir)*speed*u,Math.sin(dir)*speed*u+32*u*u,2+(n%7)*2,'#e2fbff');
          }
        }else{
          const q=1-(1-u)**3;dot(0,0,13+46*q,null,'#ffe06b',4*(1.1-u));
          for(let i=0;i<9;i++){
            const angle=TAU*i/9,dist=q*(39+i%3*15);
            twinkle(Math.cos(angle)*dist,Math.sin(angle)*dist-29*u,6+i%3*2,i%2?'#fff':'#ffe53a',u);
          }
        }
      });
    }
  }
  return {draw,shower};
}
