const {test} = require('node:test'), assert = require('node:assert/strict'),fs=require('node:fs');
const P = fs.existsSync(__dirname+'/../src/party.js')?require('../src/party.js'):{};
const S=require('../src/flight.js');
function shot(game,deliver=true){
  const c=S.courses[game.now().level],f=S.launch(c,...(deliver?c.help:[12,30]));
  while(!f.end)S.step(f);return f;
}
test('One shared village: rotate after delivery; retry or pass the same house after a miss; bank only once',()=>{
  assert.ok(P.make,'missing turn manager');const game=P.make('team',3,true);
  assert.equal(game.now().seat,0);assert.equal(game.total,12);
  const miss=shot(game,false);game.settle(miss);assert.equal(game.turn,0);
  assert.equal(game.now().seat,0);assert.equal(game.totals().gifts,0);
  game.advance('pass');assert.equal(game.now().seat,1);assert.equal(game.now().level,0);
  const success=shot(game);game.settle(success);game.settle(success);assert.equal(game.totals().gifts,1);
  game.advance();assert.equal(game.now().seat,2);assert.equal(game.now().level,1);
  game.settle(shot(game,false));game.advance('retry');assert.equal(game.now().seat,2);
  while(!game.done && game.turn<12){game.settle(shot(game));game.advance()}
  assert.ok(game.done);assert.equal(game.totals().gifts,12);assert.deepEqual(game.scores.map(s=>s.gifts),[4,4,4]);
});

test('Cup: equal rota with rotating first player, one score per seat per course, zero is an attempt; ties survive',()=>{
  for(const count of [2,3,4,5,6,7,8])for(const long of [false,true]){
    const g=P.make('cup',count,long),rounds=long?6:3;assert.equal(g.total,count*rounds);
    for(let round=0;round<rounds;round++){
      const seats=new Set(),level=g.now().level;
      assert.equal(g.now().seat,round%count);
      for(let i=0;i<count;i++){
        const turn=g.now();assert.equal(turn.level,level);seats.add(turn.seat);
        const f=shot(g,round!==0);g.settle(f);g.settle(f);
        if(!round)assert.equal(g.result.points,0);
        const next=g.follow();g.advance('retry');assert.deepEqual(next,g.now());
      }
      assert.equal(seats.size,count);
    }
    assert.ok(g.done);assert.ok(g.scores.every(s=>s.flights===rounds && s.points===g.scores[0].points));assert.equal(g.winners().length,count);
  }
});

test('Cup credits each bell even on a miss; center is worth more; winners swap with the pilots',()=>{
  for(const best of [0,1]){
    const g=P.make('cup',2,false);
    for(let i=0;i<g.total;i++){
      const c=S.courses[g.now().level],turn=g.now().seat;
      const f=S.launch(c,...(turn===best?c.help:[44,72]));while(!f.end)S.step(f);
      const r=g.settle(f);assert.equal(r.points,20*f.bells+(r.hit?100+Math.round(50*(1-f.near/c.goal[2])):0));g.advance();
    }
    assert.deepEqual(g.winners().map(w=>w.seat),[best]);
  }
});

test('High score: one pilot, the same six flights, one try at each, scored like the Cup',()=>{
  assert.ok(P.solo,'missing high-score route');
  const g=P.make('solo',5,false),seen=[];let points=0;
  assert.equal(g.count,1);assert.equal(g.total,6);
  for(const deliver of [true,false,true,true,false,true]){
    const f=shot(g,deliver);seen.push(g.now().level);points+=g.settle(f).points;g.advance('retry');
  }
  assert.ok(g.done);assert.deepEqual(seen,P.solo);assert.ok(points>=400);
  assert.deepEqual(g.scores.map(s=>[s.flights,s.gifts,s.points]),[[6,4,points]]);
});
