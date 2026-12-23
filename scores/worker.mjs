// Cloudflare's side: one small database per game, opened by name.
import {DurableObject} from 'cloudflare:workers';
import * as table from './board.mjs';
import {handle} from './service.mjs';
export class Board extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;table.open(this.sql)}
  top(){return table.top(this.sql)}
  post(initials,points,run){return {you:table.post(this.sql,initials,points,run,Date.now()),top:table.top(this.sql)}}
  remove(initials){return table.remove(this.sql,initials)}
}
export default {
  fetch(request,env){
    // The visitor's address is only used to slow down floods. It is never stored.
    const visitor=request.headers.get('cf-connecting-ip')||'local',gate=request.method==='GET'?env.READS:env.POSTS;
    return handle(request,{board:name=>env.BOARDS.get(env.BOARDS.idFromName(name)),allow:async()=>(await gate.limit({key:visitor})).success,key:env.KEY});
  }
};
