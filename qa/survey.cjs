const S=require('../src/flight.js');
const report=[];
for(let i=0;i<S.courses.length;i++){
  const c=S.courses[i],arms=[];
  function fly(a,p,hop=-1){const f=S.launch(c,a,p);while(!f.end)S.step(f,f.ticks===hop);return f}
  function near(ap){const f=fly(...ap);return `${f.end}/${f.bells}/${Math.round(f.near)}`}
  for(let a=12;a<=66;a++)for(let p=30;p<=100;p++){
    const f=fly(a,p);if(f.end==='gift')arms.push({a,p,b:f.bells,d:Math.round(f.near),cloud:!!f.bounced,mint:!!f.hitMint});
  }
  arms.sort((u,v)=>u.d-v.d);const ideal=arms.filter(f=>f.b===3);
  console.log(i+1,'home',near(c.start),'help',near(c.help),'42,88',near([42,88]),'ways',arms.length,'all',ideal.length,'best',JSON.stringify(ideal[0]||arms[0]),'easy',JSON.stringify(arms.find(f=>f.b<=1&&!f.mint)));
}
