// The whole conversation: read the table, post a run and, with the key, take a row off.
import {games,allowed} from './rules.mjs';
const page='https://cmykxyz-007.github.io';
class Refusal extends Error{constructor(status,reason){super(reason);this.status=status}}
async function read(request){
  // A run is about 120 bytes. Stop long before anything large has arrived.
  const reader=request.body?.getReader(),decoder=new TextDecoder();let text='',size=0;
  while(reader){
    const {done,value}=await reader.read();if(done)break;
    if((size+=value.byteLength)>600){await reader.cancel();throw new Refusal(413,'size')}
    text+=decoder.decode(value,{stream:true});
  }
  try{return JSON.parse(text)??{}}catch{throw new Refusal(400,'run')}
}
async function same(a,b){
  const digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
  const [x,y]=await Promise.all([digest(a),digest(b)]);let gap=0;for(let i=0;i<x.length;i++)gap|=x[i]^y[i];return gap===0;
}
export async function handle(request,{board,allow,key}){
  const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',vary:'Origin'};
  if(request.headers.get('origin')===page)headers['access-control-allow-origin']=page;
  const reply=(status,body)=>new Response(JSON.stringify(body),{status,headers});
  try{
    const [,name,row]=new URL(request.url).pathname.match(/^\/([a-z-]{1,40})(?:\/([^/]{1,30}))?$/)||[];
    if(!name||!Object.hasOwn(games,name))throw new Refusal(404,'game');
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'access-control-allow-methods':'GET, POST','access-control-allow-headers':'content-type','access-control-max-age':'86400'}});
    if(!await allow())throw new Refusal(429,'slow');
    if(request.method==='GET'&&!row)return reply(200,{top:await board(name).top()});
    if(request.method==='POST'&&!row){
      const {initials,flights}=await read(request);
      if(!allowed(initials))throw new Refusal(422,'initials');
      const points=games[name](flights);if(points===null)throw new Refusal(400,'run');
      return reply(200,await board(name).post(initials,points,JSON.stringify(flights)));
    }
    if(request.method==='DELETE'&&row){
      if(!key||!await same(request.headers.get('authorization')||'','Bearer '+key))throw new Refusal(403,'key');
      return reply(200,{removed:await board(name).remove(decodeURIComponent(row))});
    }
    throw new Refusal(405,'method');
  }catch(error){
    if(error instanceof Refusal)return reply(error.status,{error:error.message});
    console.error(error);return reply(503,{error:'busy'});
  }
}
