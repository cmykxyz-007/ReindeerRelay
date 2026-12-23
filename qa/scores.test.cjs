// The scoreboard without Cloudflare: its rules, table and replies on Node's own database.
const {test}=require('node:test'),assert=require('node:assert/strict'),{memory,service:local,game}=require('./web.cjs');
const Sky=require('../src/flight.js'),Party=require('../src/party.js');
const load=name=>import(`../scores/${name}.mjs`);
const rot=s=>s.replace(/[A-Z]/g,c=>String.fromCharCode((c.charCodeAt(0)-52)%26+65));
// A run exactly as the game plays it, with its real points.
function fly(aims=Party.solo.map(n=>[...Sky.courses[n].help,-1])){
  const game=Party.make('solo');
  for(const [angle,power,hop] of aims){
    const f=Sky.launch(Sky.courses[game.now().level],angle,power);while(!f.end)Sky.step(f,f.ticks===hop);
    game.settle(f);game.advance();
  }
  return {flights:aims,points:game.scores[0].points};
}
const starts=hop=>fly(Party.solo.map(n=>[...Sky.courses[n].start,hop]));

test('A run is scored by flying it again, hops included',async()=>{
  const score=(await load('rules')).games['reindeer-relay'];
  for(const run of [fly(),starts(-1),starts(0),starts(40)])assert.equal(score(run.flights),run.points);
  assert.ok(fly().points>=600);assert.notEqual(starts(40).points,starts(-1).points);
});

test('A run the game cannot produce is refused',async()=>{
  const score=(await load('rules')).games['reindeer-relay'],good=fly().flights,swap=(i,f)=>good.map((x,n)=>n===i?f:x);
  for(const bad of [undefined,null,{},'x',[],good.slice(1),[...good,good[0]],swap(0,[42,88]),swap(0,[42,88,-1,0]),swap(0,null),swap(1,[42.5,88,-1]),swap(2,[11,88,-1]),swap(2,[67,88,-1]),swap(3,[42,29,-1]),swap(3,[42,101,-1]),swap(4,[42,88,-2]),swap(4,[42,88,601]),swap(5,['42',88,-1]),swap(5,[NaN,88,-1]),swap(5,[42,88,null])])assert.equal(score(bad),null,JSON.stringify(bad));
});

test('Initials are three letters, Ñ included, and never rude',async()=>{
  const {allowed}=await load('rules');
  for(const yes of ['ABC','ÑAÑ','LUZ','ANA','ZZZ'])assert.ok(allowed(yes),yes);
  for(const no of ['','AB','ABCD','abc','A1C','A C','ÁBC','<B>',undefined,null,7,['A','B','C']])assert.ok(!allowed(no),String(no));
  for(const no of ['SHX','PHY','FRK','CHG','NFF','GVG'])assert.ok(!allowed(rot(no)),no);
});

test('The table keeps the best run for each set of initials; the first to reach a score stays ahead',async()=>{
  const b=await load('board'),sql=memory();b.open(sql);b.open(sql);assert.deepEqual(b.top(sql),[]);
  const post=(...row)=>{const {best,rank}=b.post(sql,...row);return [best,rank]};
  assert.deepEqual(b.post(sql,'ANA',300,'[]',1000),{initials:'ANA',points:300,best:300,rank:1});
  assert.deepEqual(post('LUZ',500,'[]',2000),[500,1]);assert.deepEqual(post('ÑOÑ',300,'[]',3000),[300,3]);
  assert.deepEqual(post('ANA',200,'[]',4000),[300,2],'a worse run changes nothing');
  assert.deepEqual(post('ANA',300,'[]',5000),[300,2],'nor does the same one again');
  assert.deepEqual(post('ÑOÑ',800,'[]',6000),[800,1]);
  assert.deepEqual(b.top(sql),[{initials:'ÑOÑ',points:800},{initials:'LUZ',points:500},{initials:'ANA',points:300}]);
  assert.equal(b.remove(sql,'LUZ'),1);assert.equal(b.remove(sql,'LUZ'),0);assert.equal(b.top(sql).length,2);
  for(let i=0;i<15;i++)b.post(sql,'A'+String.fromCharCode(65+i)+'Z',100+i,'[]',7000+i);
  assert.equal(b.top(sql).length,10);assert.equal(b.post(sql,'AAZ',90,'[]',9000).rank,17);
});

async function service(over){
  const answer=await local(over);
  return async(method='GET',{path='/reindeer-relay',body,headers={}}={})=>{
    const reply=await answer(new Request('https://scores.example'+path,{method,headers:{origin:game,...headers},body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body)})),text=await reply.text();
    return {status:reply.status,headers:reply.headers,body:text?JSON.parse(text):null};
  };
}
test('Post a run and read it back; points sent by the page are ignored',async()=>{
  const ask=await service(),run=fly();assert.deepEqual((await ask()).body,{top:[]});
  const sent=await ask('POST',{body:{initials:'LUZ',flights:run.flights,points:99999}});
  assert.equal(sent.status,200);assert.deepEqual(sent.body,{you:{initials:'LUZ',points:run.points,best:run.points,rank:1},top:[{initials:'LUZ',points:run.points}]});
  const read=await ask();assert.deepEqual(read.body.top,sent.body.top);assert.equal(read.headers.get('cache-control'),'no-store');
});
test('Bad letters, bad runs, junk and floods are turned away without touching the table',async()=>{
  const ask=await service(),flights=fly().flights;
  const says=async(status,error,...call)=>{const r=await ask(...call);assert.deepEqual([r.status,r.body],[status,{error}])};
  await says(422,'initials','POST',{body:{initials:rot('SHX'),flights}});await says(422,'initials','POST',{body:'null'});
  await says(400,'run','POST',{body:{initials:'LUZ',flights:flights.slice(1)}});await says(400,'run','POST',{body:'{oops'});
  await says(413,'size','POST',{body:' '.repeat(5000)});await says(404,'game','GET',{path:'/chess'});await says(404,'game','GET',{path:'/constructor'});await says(404,'game','GET',{path:'/'});
  await says(405,'method','PUT',{body:'{}'});await says(405,'method','GET',{path:'/reindeer-relay/LUZ'});assert.deepEqual((await ask()).body,{top:[]});
  const busy=await service({allow:async()=>false}),r=await busy('POST',{body:{initials:'LUZ',flights}});assert.deepEqual([r.status,r.body],[429,{error:'slow'}]);
  const broken=await service({board(){throw Error('down')}}),b=await broken();assert.deepEqual([b.status,b.body],[503,{error:'busy'}]);
});
test('Only the game page may use it from a browser',async()=>{
  const ask=await service(),pre=await ask('OPTIONS');assert.equal(pre.status,204);
  assert.equal(pre.headers.get('access-control-allow-origin'),game);assert.match(pre.headers.get('access-control-allow-headers'),/content-type/);
  assert.equal((await ask('GET',{headers:{origin:'https://elsewhere.example'}})).headers.get('access-control-allow-origin'),null);
});
test('Taking a row off needs the key',async()=>{
  const ask=await service(),path='/reindeer-relay/'+encodeURIComponent('ÑOÑ');await ask('POST',{body:{initials:'ÑOÑ',flights:fly().flights}});
  for(const headers of [{},{authorization:'Bearer wrong'},{authorization:'a-long-key'}])assert.equal((await ask('DELETE',{path,headers})).status,403);
  assert.equal((await ask()).body.top.length,1);
  assert.deepEqual((await ask('DELETE',{path,headers:{authorization:'Bearer a-long-key'}})).body,{removed:1});assert.deepEqual((await ask()).body,{top:[]});
  const open=await service({key:undefined});assert.equal((await open('DELETE',{path,headers:{authorization:'Bearer undefined'}})).status,403);
});
test('Typed letters become three plain capitals, and Ñ stays Ñ',()=>{
  const {letters}=require('../src/scores.js');
  for(const [typed,want] of [['luz','LUZ'],['ñoñ','ÑOÑ'],['n\u0303a\u0301b','ÑAB'],[' j.d.t ','JDT'],['é1ü','EU'],['abcdef','ABC'],['','']])assert.equal(letters(typed),want,typed);
});
