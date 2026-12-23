// Helpers for checking the web page: a small web server, and the scoreboard's real code on a private table.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const docs=path.resolve(__dirname,'../docs'),kinds={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg'},game='https://cmykxyz-007.github.io';
function serve(){
  const server=http.createServer((ask,reply)=>{
    const name=new URL(ask.url,'http://local').pathname,file=path.join(docs,name==='/'?'index.html':path.basename(name));
    if(!fs.existsSync(file)){reply.writeHead(404).end();return}
    reply.writeHead(200,{'content-type':kinds[path.extname(file)]||'text/plain'}).end(fs.readFileSync(file));
  });
  return new Promise(ok=>server.listen(0,'127.0.0.1',()=>ok({site:`http://127.0.0.1:${server.address().port}/`,close:()=>server.close()})));
}
// Cloudflare's database call, on top of Node's.
function memory(){
  const {DatabaseSync}=require('node:sqlite'),db=new DatabaseSync(':memory:');
  return {exec(query,...values){const rows=db.prepare(query).all(...values).map(r=>({...r}));return {toArray:()=>rows,one(){assert.equal(rows.length,1);return rows[0]}}}};
}
async function service(over={}){
  const {handle}=await import('../scores/service.mjs'),b=await import('../scores/board.mjs'),sql=memory();b.open(sql);let clock=0;
  const table={top:async()=>b.top(sql),post:async(i,p,r)=>({you:b.post(sql,i,p,r,++clock),top:b.top(sql)}),remove:async i=>b.remove(sql,i)};
  return request=>handle(request,{board:()=>table,allow:async()=>true,key:'a-long-key',...over});
}
// Answers the page's calls to the published scoreboard with the code in this folder. Nothing leaves the computer.
async function connect(context,answer,{cut=()=>false,fake=()=>null,asked=[]}={}){
  await context.route(/^https:\/\/arcade-scores\./,async route=>{
    const q=route.request();asked.push(q.method());if(cut())return route.abort();
    const reply=fake()?new Response(JSON.stringify(fake())):await answer(new Request(q.url(),{method:q.method(),headers:{origin:game,'content-type':'application/json'},body:q.postData()??undefined}));
    await route.fulfill({status:reply.status,headers:{'content-type':'application/json','access-control-allow-origin':'*'},body:await reply.text()});
  });
}
module.exports={serve,memory,service,connect,game,docs};
