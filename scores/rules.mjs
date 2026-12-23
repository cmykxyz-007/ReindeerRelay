// The service never believes a score. It flies the run again with the game's own code.
import Sky from '../src/flight.js';
import Party from '../src/party.js';
const whole=(n,low,high)=>Number.isInteger(n)&&n>=low&&n<=high;
function relay(flights){
  const game=Party.make('solo');
  if(!Array.isArray(flights)||flights.length!==game.total)return null;
  for(const flight of flights){
    if(!Array.isArray(flight)||flight.length!==3)return null;
    const [angle,power,hop]=flight;
    if(!whole(angle,12,66)||!whole(power,30,100)||!whole(hop,-1,Sky.HZ*5))return null;
    const f=Sky.launch(Sky.courses[game.now().level],angle,power);
    while(!f.end)Sky.step(f,f.ticks===hop);
    game.settle(f);game.advance();
  }
  return game.scores[0].points;
}
// To give another game a scoreboard, add a function here that turns its run into points, or null.
export const games={'reindeer-relay':relay};

// Letters nobody should meet on a family scoreboard, in ROT13 so nobody meets them here either.
const rude=new Set('AMV ANM ATE ATN AVT CAF CAQ CEA CGN CGZ CHF CHG CQW CVF CVW CWN ECR FHK FHX FKB FRK FUG FYG GGN GJG GRG GVG IET INT JBC JGS KKK NAB NAY NFF NMM NYI PAG PBW PBX PBÑ PGZ PHA PHY PHZ PUT PÑB QLX QPX QVP QVX SHD SHK SHP SHX SNT SPX STG SXA SXH THX UBR UCG UQC UWC WBG WGB WNC WVM XHY XLF XLX XXX XZF ZEQ ZYS'.split(' '));
const rot=s=>s.replace(/[A-Z]/g,c=>String.fromCharCode((c.charCodeAt(0)-52)%26+65));
export const allowed=initials=>typeof initials==='string'&&/^[A-ZÑ]{3}$/.test(initials)&&!rude.has(rot(initials));
