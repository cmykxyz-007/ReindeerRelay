// Offline route design aid: read crossing heights using the actual rule engine.
const S=require('../src/flight.js');
let trips=[
[42,88,0],[52,89,0],[34,97,-92],[38,67,0,[645,420,101]],[47,70,95,[766,410,106]],
[54,87,140],[55,96,0,null,[585,284,46]],[30,92,95,null,[535,215,49],86],
[50,93,-102,null,[545,315,48]],[37,69,-38,[675,425,112],[632,208,46]],
[40,78,90,null,[735,415,42],77],[53,82,-60,[730,410,116],[495,318,42],164]
];
if(process.argv[2])trips=JSON.parse(process.argv[2]);
for(const [a,p,wind,cloud,mint,hop] of trips){
  let f=S.launch({wind,cloud,mint,bells:[],goal:[2400,200,1]},a,p),xs=[360,425,490,550,600,660,720,780,840,895,940,990,1040,1090,1140],log=[],heights=[];
  while(!f.end){for(let e of S.step(f,f.ticks===hop))if(e.type!=='snow')log.push(e.type+'@'+Math.round(e.x)+','+Math.round(e.y));
    if(f.x>=xs[0])heights.push(xs.shift()+':'+Math.round(f.y));}
  console.log(a,p,wind,hop||'-',log.join(' '),'|',heights.join(' '));
}
