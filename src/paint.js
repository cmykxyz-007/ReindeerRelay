'use strict';
// Small shared vector vocabulary. All coordinates are logical, not device pixels.
const PI=Math.PI, TAU=2*PI;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);}
const paths=new Map();
function brush(g){
  g.lineJoin='round';g.lineCap='round';
  function fillStroke(p,f,s,w){
    if(f){g.fillStyle=f;g.fill(p)}
    if(s){g.strokeStyle=s;g.lineWidth=w||1;g.stroke(p)}
  }
  function path(d,f,s,w){let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size<1200)paths.set(d,p)}fillStroke(p,f,s,w);}
  function line(d,s,w){path(d,null,s,w)}
  function oval(x,y,a,b,f,s,w,r=0){let p=new Path2D();p.ellipse(x,y,a,b,r,0,TAU);fillStroke(p,f,s,w)}
  function dot(x,y,a,f,s,w){oval(x,y,a,a,f,s,w)}
  function box(x,y,w,h,r,f,s,sw){let p=new Path2D();p.roundRect(x,y,w,h,r);fillStroke(p,f,s,sw)}
  function at(x,y,k,r,fn,ky=k){g.save();g.translate(x,y);g.rotate(r);g.scale(k,ky);fn();g.restore()}
  function stops(z,p){p.forEach((color,i)=>{if(Array.isArray(color))z.addColorStop(color[0],color[1]);else z.addColorStop(i/(p.length-1),color)});return z}
  function grad(x,y,a,b,...p){return stops(g.createLinearGradient(x,y,a,b),p)}
  function rad(x,y,a,...p){return stops(g.createRadialGradient(x,y,0,x,y,a),p)}
  function glow(x,y,a,t){dot(x,y,a,rad(x,y,a,t,t.slice(0,7)+'00'))}
  function star(x,y,k,f,s,w,r=0){at(x,y,k/20,r,()=>path('M-3 -18 Q0 -24 3 -18 L8 -8 L19 -6 Q24 -5 20 0 L12 8 L14 19 Q14 23 9 21 L0 16 L-9 21 Q-14 23 -14 19 L-12 8 L-20 0 Q-24 -5 -19 -6 L-8 -8Z',f,s,w))}
  function twinkle(x,y,k,f='#fffbd5',r=0){at(x,y,k/10,r,()=>path('M0-13 Q1-1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13Z',f))}
  function text(str,x,y,size,fill,edge=null,w=0,font='Lilita',align='center',max=9999){g.save();g.font=(font==='Nunito'?'900 ':'')+size+'px '+font+',sans-serif';g.textAlign=align;g.textBaseline='middle';if(edge){g.lineWidth=w;g.strokeStyle=edge;g.strokeText(str,x,y,max)}g.fillStyle=fill;g.fillText(str,x,y,max);g.restore()}
  return {g,path,line,oval,dot,box,at,grad,rad,glow,star,twinkle,text};
}
function trinkets(b){
  const {g,path,line,oval,dot,box,at,grad,rad,glow,star,twinkle}=b;
  const plum='#632342';
  function bell(x,y,k=1,r=0){at(x,y,k,r,()=>{
    glow(0,0,54,'#ffe27191');
    dot(0,-19,5,'#ffae23','#854327',2);dot(0,-19,2,'#834426');
    dot(0,15,5,'#ef7b22','#854327',2);
    path('M-18 10 C-10 5 -17 -15 0 -15 C17 -15 10 5 18 10Z',grad(-16,-6,17,6,'#e58922','#fff08b','#ffc429','#db6811'),'#7a3327',2.5);
    line('M-7 -5 Q-7 -9 -3 -10','#fffde4',3);
    box(-19,8,38,7,3.5,grad(0,8,0,16,'#fff2a5','#ffb32f'),'#853827',2);
    path('M0-17 C-4 -29 -20 -27 -15 -16 Q-12 -10 0 -17 C5 -29 20 -26 15 -16 Q12 -10 0 -17Z','#ef3450','#872442',2);
    dot(0,-17,3.6,'#ff5c54','#94273e',1.6);
    twinkle(15,-10,5);});}
  function parcel(x,y,k=1,r=0,tint=0){at(x,y,k,r,()=>{
    const a=['#20ceae','#fc5352','#9c83ff','#ffc636'][tint],d=['#08717a','#b02347','#664897','#de722f'][tint];
    const ribbon=tint===1?'#ffe360':'#fff2a5';
    box(-28,-22,56,49,5,grad(0,-23,10,29,a,d),plum,3);
    line('M-23 22 L-23 3 M22 4 L22 21','#ffffff42',2);
    box(-6,-20,12,46,1,ribbon);box(0,-20,4,46,1,'#efa23b');
    box(-28,-16,56,9,1,'#55153946');
    box(-31,-25,62,14,3,a,plum,3);box(-7,-23,14,11,1,ribbon);line('M-26 -21 H-13','#ffffffa3',2);
    path('M0-25 C-5-51 -32-50 -20-32 Q-14-25 0-25 C7-52 31-49 22-34 Q17-26 0-25Z',ribbon,plum,3);
    path('M-4-27 Q-13-41 -17-38 Q-20-33 -4-27 M6-27 Q16-41 18-38 Q22-33 6-27','#ed952a');
    box(-6,-33,12,10,4,'#ffbe2a',plum,2.5);twinkle(16,6,4,'#ffffffad');
  })}
  return {bell,parcel};
}
