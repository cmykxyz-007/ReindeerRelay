// The real scoreboard service, on this computer or published. It takes its own row off at the end.
// SCORES=http://127.0.0.1:8799 KEY=... node qa/service.cjs
const assert=require('node:assert/strict'),Sky=require('../src/flight.js'),Party=require('../src/party.js');
const address=new URL('/reindeer-relay',process.env.SCORES).href,key=process.env.KEY,page='https://cmykxyz-007.github.io',who='QZQ';
async function ask(method='GET',{body,path='',headers={}}={}){
  const reply=await fetch(address+path,{method,headers:{origin:page,...(body?{'content-type':'application/json'}:{}),...headers},body:body&&JSON.stringify(body)}),text=await reply.text();
  return {status:reply.status,headers:reply.headers,body:text?JSON.parse(text):null};
}
const row=table=>table.filter(r=>r.initials===who);
(async()=>{
  assert.ok(key,'KEY is needed to clean up');
  const flights=Party.solo.map(n=>[...Sky.courses[n].help,-1]),game=Party.make('solo');
  for(const [angle,power,hop] of flights){const f=Sky.launch(Sky.courses[game.now().level],angle,power);while(!f.end)Sky.step(f,f.ticks===hop);game.settle(f);game.advance()}
  const points=game.scores[0].points,first=await ask();
  assert.equal(first.status,200);assert.equal(first.headers.get('access-control-allow-origin'),page);assert.deepEqual(row(first.body.top),[]);
  const pre=await ask('OPTIONS',{headers:{'access-control-request-method':'POST','access-control-request-headers':'content-type'}});
  assert.equal(pre.status,204);assert.match(pre.headers.get('access-control-allow-methods'),/POST/);
  try{
    const sent=await ask('POST',{body:{initials:who,flights,points:99999}});assert.equal(sent.status,200,JSON.stringify(sent.body));
    assert.equal(sent.body.you.points,points,'the service and the game agree');assert.ok(sent.body.you.rank>=1);
    if(sent.body.you.rank<=10)assert.deepEqual(row((await ask()).body.top),[{initials:who,points}]);
    assert.equal((await ask('POST',{body:{initials:who,flights:flights.slice(1)}})).status,400);
    assert.equal((await ask('POST',{body:{initials:'qz',flights}})).status,422);
    assert.equal((await ask('DELETE',{path:'/'+who})).status,403);
  }finally{assert.deepEqual((await ask('DELETE',{path:'/'+who,headers:{authorization:'Bearer '+key}})).body,{removed:1})}
  assert.deepEqual(row((await ask()).body.top),[]);
  const flood=await Promise.all(Array.from({length:30},()=>ask('POST',{body:{initials:'no'}}))),slowed=flood.filter(r=>r.status===429).length;
  assert.ok(flood.every(r=>[422,429].includes(r.status)));if(/127\.0\.0\.1/.test(address))assert.ok(slowed>0,'floods are slowed');
  console.log('PASS service',address,points+' points agreed,',slowed+'/30 flood posts slowed');
})().catch(e=>{console.error(e);process.exit(1)});
