'use strict';
// A pilot earns the delivery at contact. Only the handoff button changes seats.
const Party=(()=>{
  const all=[0,1,2,3,4,5,6,7,8,9,10,11];
  // One route for every high score, so any two runs can be compared.
  const solo=[0,1,3,5,6,11];
  function make(mode,count,long){
    const alone=mode==='solo',cup=alone||mode==='cup';if(alone)count=1;
    const levels=alone?solo:cup?(long?[0,2,3,6,8,10]:[0,3,6]):long?all:[0,1,3,5,6,9,2,8].slice(0,Math.max(6,count));
    const scores=Array.from({length:count},(_,seat)=>({seat,gifts:0,bells:0,points:0,flights:0}));
    let turn=0,pilot=0,result=null;
    const total=levels.length*(cup?count:1);
    function now(n=turn,seat=pilot){
      if(n>=total)return null;
      const round=cup?Math.floor(n/count):n;
      return {level:levels[round],round,seat:cup?(n+round)%count:seat};
    }
    function settle(f){
      if(!f.end || turn>=total || result)return result;
      const s=scores[now().seat],hit=f.end==='gift';
      s.flights++;if(hit)s.gifts++;
      if(hit||cup)s.bells+=f.bells;
      const accuracy=hit?Math.max(0,Math.round(50*(1-f.near/f.c.goal[2]))):0;
      const points=cup?(hit?100:0)+f.bells*20+accuracy:0;
      s.points+=points;result={hit,bells:f.bells,seat:s.seat,accuracy,points};return result;
    }
    function follow(kind){
      if(!result)return now();
      const n=turn+Number(cup||result.hit),pass=result.hit||kind==='pass';
      return now(n,(pilot+Number(pass))%count);
    }
    function advance(kind){
      if(!result)return;const next=follow(kind);
      if(cup||result.hit)turn++;
      if(next)pilot=next.seat;result=null;
    }
    function totals(){return scores.reduce((n,s)=>({gifts:n.gifts+s.gifts,bells:n.bells+s.bells}),{gifts:0,bells:0})}
    function winners(){const max=Math.max(...scores.map(s=>s.points));return scores.filter(s=>s.points===max)}
    return {mode,cup,alone,count,long,levels,scores,total,now,settle,follow,advance,totals,winners,
      get done(){return turn===total},get turn(){return turn},get result(){return result}};
  }
  return {make,solo};
})();
if(typeof module!=='undefined')module.exports=Party;