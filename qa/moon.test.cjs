const {test}=require('node:test'),assert=require('node:assert/strict');
const V=require('../src/village.js'),S=require('../src/flight.js');
test('The moon never sits behind a bell, wreath or peppermint',()=>{
  assert.equal(typeof V.moonSpot,'function');
  S.courses.forEach((c,n)=>{
    const [x,y]=V.moonSpot(c,n);
    assert.ok(x>=250&&x<=1130&&y>=140&&y<=185,c.name[0]+' moon leaves the open sky');
    const things=[...c.bells.map(b=>[...b,30]),[c.goal[0],c.goal[1],c.goal[2]+22]];if(c.mint)things.push(c.mint);
    for(const [u,v,r] of things)assert.ok(Math.hypot(x-u,y-v)-r-60>=14,`${c.name[0]}: only ${Math.round(Math.hypot(x-u,y-v)-r-60)} clear`);
  });
});
