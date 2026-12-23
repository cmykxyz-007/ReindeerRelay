// The high-contrast green spring and rotating candy are gameplay objects, unlike the distant clouds and flakes.
function obstacles(b){
  const {g,path,line,oval,dot,box,at,grad,rad,glow,star,twinkle}=b;
  function cloud(x,y,w,hit){at(x,y,w/100,0,()=>{
    const ink='#103658';
    if(!hit)glow(0,20,105,'#8efdfc4c');
    oval(0,54,85,11,'#1520516d');
    path('M-69 52 C-106 54 -116 20 -89 12 Q-82 0 -59 7 Q-43 -7 -24 5 Q-1 -8 21 3 Q40 -6 55 6 Q82 -3 90 16 C121 33 93 60 62 52 Q47 72 25 57 Q0 73 -22 58 Q-48 70 -69 52Z',grad(0,6,0,66,'#fffdeb','#b7f8ff','#71a5da'),ink,4);
    path('M-89 17 Q-69 13 -51 17 T-19 16 T13 17 T45 17 T84 18 Q67 33 39 28 Q13 39 -4 31 Q-52 41 -89 17Z','#fff');
    box(-98,1,196,20,10,hit?'#77abc8':'#55f1ce',ink,4);
    line('M-88 7H88','#eafffe',4);
    for(let n=-1;n<2;n++)at(39*n,15,.86,0,()=>{
      line('M-10 2 L0 -7 L10 2',ink,6);line('M-10 2 L0 -7 L10 2',hit?'#d5ecf8':'#fff48d',3);
    });
    for(const n of [-1,1]){oval(27*n,40,4.2,6,ink);oval(39*n,45,6,3,'#ff90a0')}
    line('M-8 43 Q0 52 8 43',ink,3.5);
  })}
  function mint(x,y,r,t,spent){at(x,y,r/45,(spent?1.5:.45)*t,()=>{
    dot(0,0,48,'#ef3555','#3e2447',4);dot(0,0,43,'#fff3ce');
    for(let i=0;i<8;i++)at(0,0,1,i*TAU/8,()=>{
      path('M0 0 Q-5 -29 14 -41 A43 43 0 0 1 31 -30 Q7 -18 0 0Z','#f53649');
    });
    dot(0,0,39,null,'#ffffff52',3);line('M-37 0 A37 37 0 0 1 -10 -36','#fff9edcf',5);
    dot(0,0,5,'#fffcdb');
  })}
  return (course,f,t)=>{
    if(course.cloud)cloud(...course.cloud,!!f?.bounced);
    if(course.mint)mint(...course.mint,t,f?.hitMint);
  };
}
