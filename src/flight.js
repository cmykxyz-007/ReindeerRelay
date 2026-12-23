'use strict';
// Only this module advances a flight. Art, prediction and sound consume its results.
const Sky = (() => {
  const HZ=120, DT=1/HZ, X=195, Y=445, GRAVITY=670;
  // Goal: center and catch radius. Help is a clear route, not a perfect score.
  const courses=[
    {name:['Holly Lane','Calle Acebo'],goal:[960,350,68],bells:[[365,321],[580,249],[780,264]],start:[42,88],help:[42,88]},
    {name:['Starlight Hill','Colina Estrella'],goal:[842,225,64],bells:[[365,266],[550,172],[696,167]],start:[39,80],help:[52,89]},
    {name:['Snowbell Bay','Bahía Cascabel'],goal:[1060,401,61],bells:[[388,336],[630,275],[843,299]],wind:-92,start:[47,78],help:[34,97]},
    {name:['Marshmallow Sky','Nubes de azúcar'],goal:[1050,306,62],bells:[[385,352],[594,385],[840,310]],cloud:[645,420,101],start:[46,85],help:[38,67]},
    {name:['Sugarplum Pass','Paso Confite'],goal:[1100,289,56],bells:[[425,301],[655,333],[915,342]],cloud:[766,410,106],wind:95,start:[38,81],help:[47,70]},
    {name:['North Wind','Viento del norte'],goal:[944,227,55],bells:[[364,264],[570,166],[774,170]],wind:140,start:[34,74],help:[54,87]},
    {name:['Peppermint Peak','Pico Menta'],goal:[1030,321,56],bells:[[396,249],[600,156],[827,181]],mint:[580,300,48],start:[37,87],help:[51,92]},
    {name:['Ribbon Run','Pista de listones'],goal:[1030,343,53],bells:[[420,339],[673,341],[873,319]],wind:47,mint:[660,231,42],start:[42,84],help:[54,88]},
    {name:['Frosty Fjord','Fiordo de hielo'],goal:[935,345,51],bells:[[360,277],[553,172],[781,198]],wind:-102,mint:[545,315,48],start:[40,82],help:[50,93]},
    {name:['Cocoa Crossing','Puente de cacao'],goal:[1090,339,54],bells:[[389,354],[611,389],[870,306]],wind:-38,cloud:[675,425,112],mint:[632,208,46],start:[44,89],help:[37,69]},
    {name:['Aurora Arch','Arco boreal'],goal:[1102,281,49],bells:[[374,338],[551,305],[842,220]],wind:90,mint:[735,414,42],start:[35,80],help:[51,92]},
    {name:['Midnight Star','Estrella de Navidad'],goal:[1050,203,51],bells:[[426,342],[668,411],[885,274]],wind:-36,cloud:[645,427,110],mint:[631,248,39],start:[40,85],help:[50,100]}
  ];
  function launch(c,angle,power) {
    const a=angle*Math.PI/180, speed=power*8.8;
    return {c,x:X,y:Y,vx:Math.cos(a)*speed,vy:-Math.sin(a)*speed,
      ticks:0,bells:0,mask:0,near:Infinity,end:null};
  }
  function step(f,hop=false) {
    if(f.end) return [];
    let events=[];
    if(hop && !f.hopped){
      f.hopped=true; f.vy-=300;
      events.push({type:'hop',x:f.x,y:f.y});
    }
    f.ticks++;
    const wind=f.c.wind||0,oldY=f.y,oldX=f.x;
    f.x+=f.vx*DT+wind*DT*DT/2;f.vx+=wind*DT;
    f.y+=f.vy*DT+GRAVITY*DT*DT/2;f.vy+=GRAVITY*DT;
    if(f.y<92){ f.y=92; f.vy=Math.abs(f.vy)*.15; events.push({type:'frost',x:f.x,y:f.y}); }
    if(f.c.cloud && !f.bounced){
      const [x,y,reach]=f.c.cloud;
      if(oldY<y && f.y>=y && Math.abs(f.x-x)<=reach){
        f.y=y;f.vy=-415;f.bounced=true;events.push({type:'cloud',x:f.x,y});
      }
    }
    if(f.c.mint && !f.hitMint){
      const [x,y,radius]=f.c.mint,dx=f.x-x,dy=f.y-y,d=Math.hypot(dx,dy)||1;
      if(d<=radius+20){
        const nx=dx/d,ny=dy/d,v=f.vx*nx+f.vy*ny;
        if(v<0){
          f.vx-=1.86*nx*v;f.vy-=1.86*ny*v;f.hitMint=true;
          events.push({type:'mint',x:f.x,y:f.y});
        }
      }
    }
    f.c.bells.forEach(([x,y],i)=>{
      if(!(f.mask&(1<<i)) && Math.hypot(f.x-x,f.y-y)<=38){
        f.mask|=1<<i;f.bells++;events.push({type:'bell',x,y,count:f.bells});
      }
    });
    // Score the closest approach over the whole segment, not the nearest frame.
    const [gx,gy,r]=f.c.goal,sx=f.x-oldX,sy=f.y-oldY;
    const u=Math.min(1,Math.max(0,((gx-oldX)*sx+(gy-oldY)*sy)/(sx*sx+sy*sy||1)));
    const d=Math.hypot(gx-oldX-sx*u,gy-oldY-sy*u);
    if(f.near<=r && d>=f.near) f.end='gift';
    else if(f.y>=545 || f.x>=1320 || f.x<=-40 || f.ticks>=HZ*5) f.end='snow';
    f.near=Math.min(f.near,d);
    if(f.end) events.push({type:f.end,x:f.x,y:f.y});
    return events;
  }
  function trace(c,a,p){
    const f=launch(c,a,p),path=[[X,Y]];
    while(!f.end){step(f);path.push([f.x,f.y]);}
    return {path,end:f.end,ticks:f.ticks,near:f.near,bells:f.bells};
  }
  function coach(c,angle,power){
    // A landing point alone cannot say whether the pilot passed over or under.
    // Test modest changes first, then the authored flight. No calculation runs per paint.
    function works(a,p,margin=.82){
      if(a<12||a>66||p<30||p>100)return false;
      const f=launch(c,a,p);while(!f.end)step(f);
      return f.end==='gift' && f.near<=margin*c.goal[2];
    }
    if(works(angle,power,1))return [angle,power];
    for(let n=1;n<=9;n++){
      for(const [u,v] of [[0,n],[0,-n],[n,0],[-n,0],[n,n],[-n,n],[n,-n],[-n,-n]]){
        if(works(angle+u,power+v))return [angle+u,power+v];
      }
    }
    if(works(...c.help,1))return c.help.slice();
    for(let p=100;p>=30;p--)for(let a=12;a<=66;a++)if(works(a,p))return [a,p];
    throw Error('No clear line');
  }
  return {courses,launch,step,trace,coach,HZ,X,Y};
})();
if (typeof module!=='undefined') module.exports=Sky;
