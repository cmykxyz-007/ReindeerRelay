const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const H = fs.existsSync(__dirname+'/../src/flight.js') ? require('../src/flight.js') : {};
function run(course,angle,power,hop=-1){
  const f = H.launch(course,angle,power);const events=[];
  for (let n=0;!f.end && n<900;n++) events.push(...H.step(f,n===hop));
  assert.ok(f.end,'every flight must land');return {f,events};
}
test('First route: an accurate launch rings the three bells and arrives at the wreath once',()=>{
  assert.ok(H.courses,'missing Christmas route');
  const {f,events}=run(H.courses[0],42,88);
  assert.equal(f.end,'gift');assert.equal(f.bells,3);
  assert.deepEqual(events.map(e=>e.type),['bell','bell','bell','gift']);
  assert.deepEqual(H.step(f,true),[]);
});

test('A short shot settles in the snow; a fresh launch is not contaminated by the miss',()=>{
  const c=H.courses[0],{f,events}=run(c,44,72);
  assert.equal(f.end,'snow');assert.equal(events.at(-1).type,'snow');
  assert.equal(run(c,42,88).f.bells,3);
});

test('One well-timed hop saves the short flight, and holding cannot spend it twice',()=>{
  const c=H.courses[0];const {f,events}=run(c,44,72,90);assert.equal(f.end,'gift');
  assert.equal(events.filter(e=>e.type==='hop').length,1);
  const held=H.launch(c,44,72);const log=[];
  for(let i=0;i<600&&!held.end;i++)log.push(...H.step(held,i>=90));
  assert.equal(held.end,'gift');assert.deepEqual(log,events);
});

test('The aiming dots and live arc use the same ticks, even at the top of the sky',()=>{
  assert.equal(typeof H.trace,'function');
  for(const [a,p] of [[42,88],[44,72],[65,100]]) {
    const preview=H.trace(H.courses[0],a,p);const {f}=run(H.courses[0],a,p);
    assert.equal(preview.end,f.end);assert.equal(preview.ticks,f.ticks);
    assert.deepEqual(preview.path.at(-1),[f.x,f.y]);
    assert.ok(preview.path.every(([x,y])=>y>=92));
  }
});

test('Silver winds change horizontal travel but never buy height',()=>{
  const sample=w=>{const f=H.launch({...H.courses[0],wind:w},43,80); for(let i=0;i<H.HZ;i++)H.step(f);return f};
  const a=sample(0),l=sample(-100),r=sample(100);assert.ok(r.x>a.x&&l.x<a.x);
  assert.ok(Math.abs((r.x-a.x)-50)<.001);assert.equal(a.y,l.y);
});

test('A soft cloud catches a descending flight once but allows the outbound flight through',()=>{
  const c={...H.courses[0],cloud:[623,420,98]};
  let list=run(c,36,64).events;
  assert.equal(list.filter(e=>e.type==='cloud').length,1);
  assert.equal(run({...c,cloud:[218,423,42]},53,99).events.find(e=>e.type==='cloud'),undefined);
});

test('A peppermint bumper changes the route, but brushing past it is harmless',()=>{
  const c=H.courses[0],block={...c,mint:[580,249,43]};
  const {f,events}=run(block,42,88);
  assert.equal(events.filter(e=>e.type==='mint').length,1);assert.equal(f.end,'snow');
  assert.equal(run({...c,mint:[580,380,43]},42,88).f.end,'gift');
});

test('Each stop is distinct, has two names and a safe unassisted no-hop delivery; start does not solve later puzzles',()=>{
  assert.equal(H.courses.length,12);
  assert.equal(new Set(H.courses.map(c=>c.name[0])).size,12);
  for(const [i,c] of H.courses.entries()){
    assert.ok(c.name[1]);assert.equal(c.bells.length,3);
    const {f}=run(c,...c.help);
    assert.equal(f.end,'gift',c.name[0]+' hint');
    if(i)assert.equal(run(c,...c.start).f.end,'snow',c.name[0]+' initial aim');
  }
});

test('An all-bells path exists for each house; three trick shots have a co-pilot window',()=>{
  const routes=[[42,88],[52,89],[34,97],[38,67],[47,70],[54,87],[51,92],[35,80,96],[50,93],[37,69],[40,78,77],[38,69,175]];
  for(const [i,c] of H.courses.entries()){
    const [a,p,h]=routes[i];
    for(const t of (h?[h-5,h,h+5]:[-1])){
      const {f}=run(c,a,p,t);assert.equal(f.end,'gift',`course ${i+1} @${t}`);assert.equal(f.bells,3,`all bells ${i+1} @${t}`);
    }
  }
});

test('Coach uses a verified no-hop line and preserves an already winning aim',()=>{
  assert.equal(typeof H.coach,'function');
  for(const c of H.courses){
    for(const a of [12,24,37,48,55,66])for(const p of [30,63,78,85,91,100]){
      const start=run(c,a,p).f;
      const target=H.coach(c,a,p);assert.equal(run(c,...target).f.end,'gift',c.name[0]);
      if(start.end==='gift')assert.deepEqual(target,[a,p]);
    }
  }
});

test('A center crossing halfway between two ticks still earns full accuracy at any speed',()=>{
  for(const p of [70,85,100]){
    const c={goal:[2000,160,52],bells:[]},f=H.launch(c,39,p);
    for(let i=0;i<94;i++)H.step(f);
    const {x,y}=f;H.step(f);const level={goal:[(f.x+x)/2,(f.y+y)/2,52],bells:[]};
    const got=run(level,39,p).f;assert.equal(got.end,'gift');assert.ok(got.near<.01,`false offset ${got.near}`);
  }
});
