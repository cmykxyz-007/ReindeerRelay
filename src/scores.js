// The public scoreboard. The download has no address for it, so that copy never goes online.
function scoreboard(address){
  async function ask(options){
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),9000);
    try{
      const reply=await fetch(address,{signal:stop.signal,credentials:'omit',...options}),body=await reply.json();
      if(!reply.ok)throw Object.assign(Error('scores '+reply.status),{status:reply.status});
      return body;
    }finally{clearTimeout(timer)}
  }
  return address?{top:()=>ask(),post:(initials,flights)=>ask({method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({initials,flights})})}:null;
}
// Whatever is typed, as three plain capitals. Ñ is its own letter; other accents come off.
function letters(typed){
  return [...typed.normalize('NFC').toUpperCase()].map(c=>c==='Ñ'?c:c.normalize('NFD')[0]).join('').replace(/[^A-ZÑ]/g,'').slice(0,3);
}
if(typeof module!=='undefined')module.exports={letters};
