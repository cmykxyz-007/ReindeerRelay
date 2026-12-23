// Is anything on this screen cut off, overlapping, unlabeled or too small to tap?
const all=[[320,568],[375,667],[390,844],[768,1024],[568,320],[640,360],[667,375],[844,390],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1080]];
const sizes=process.env.QUICK?all.filter(c=>process.env.QUICK.split(",").includes(String(c[0]))):all;
function measure([w,h,screen]){
  const issues=[];const hits=new Map(),cls=document.body.dataset.scene;
  function record(error){issues.push(`${w}×${h} ${screen}: ${error}`)}
  if(innerWidth!==w||innerHeight!==h||document.documentElement.scrollWidth>w)record('wrong viewport');
  for(const el of document.querySelectorAll('#ui button,#ui input,.tip,.address,.meter,.pilot,.inflight,.adjust,.veil,.sheet,.row,.setup-row,.ranks>div,.place,.failed,.note:not(:empty)')){
    const r=el.getBoundingClientRect(),id=el.dataset.action||el.className||el.tagName;
    if(!r.width||!r.height){record('hidden '+id);continue}
    // A text field may scroll a long name inside itself; its box must still fit.
    if(r.left<-.6||r.right>w+.6||(el.tagName!=='INPUT'&&el.scrollWidth>el.clientWidth+2))record('horizontal '+id+' '+[r.left,r.right,el.scrollWidth,el.clientWidth].map(Math.round));
    if(!el.closest('.veil')&&(r.bottom>h+.5||r.top<-.5))record('not in viewport '+id);
    if(el.matches('input,button:not([disabled])')){
      if(!el.getAttribute('aria-label')&&!el.textContent.trim())record('label '+id);
      if(r.width<43.9||r.height<43.9)record('target '+id+' '+[r.width,r.height]);
      if(r.bottom<=h&&r.top>=0&&!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))record('blocked '+id);
    }
    if(el.matches('button,.tip,.address,.pilot,.meter')){
      for(const [other,s] of hits){
        if(Math.min(s.right,r.right)-Math.max(s.left,r.left)>1 && Math.min(s.bottom,r.bottom)-Math.max(s.top,r.top)>1)record(`overlap ${id}+${other}`);
      }hits.set(id,r);
    }
  }
  const v=document.querySelector('.veil');
  if(v&&v.scrollWidth>v.clientWidth)record('panel spills horizontally');
  const start=document.querySelector('[data-action="start"]');if(start&&start.getBoundingClientRect().bottom>h-5)record('start below fold');
  return {issues,cls,buttons:document.querySelectorAll('button').length,scroll:v?v.scrollHeight-v.clientHeight:0};
}
module.exports={sizes,measure};
