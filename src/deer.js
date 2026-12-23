// Pip and the crew. Each scarf, charm, hoof and expression is drawn here.
const scarves=[['#ff4d50','#bd193d'],['#25dabb','#007682'],['#b48aff','#6545bf'],['#ffb324','#db5524'],['#f178cd','#bd2878'],['#5bcaff','#2962cb'],['#9fd450','#368547'],['#ff785e','#b83827']];
function character(b){
  const {path,line,dot,oval,at,grad,rad,glow,star,twinkle}=b;
  const {parcel}=trinkets(b);
  const ink='#472540', coffee='#7e392b', cream='#fff0c3', light='#ffe6a8', white='#fff9df';
  function deer(x,y,s,tilt,t=0,seat=0,flying=true,carrying=true,joy=false){
    at(x,y,s,tilt,()=>{
      const [bright,dark]=scarves[seat%8],coat=grad(-15,-40,-30,75,'#ffbf61','#e38137','#a64832');
      const kick=flying?Math.sin(t*8)*.09:0, wave=Math.sin(t*5+.5);
      const leg=(x,y,k,angle,shade)=>at(x,y,k,angle,()=>{
        path('M-16 -4 Q-17 -18 1 -19 C22 -21 16 6 11 26 L11 50 Q0 68 -14 51 L-12 23 Q-16 10 -16 -4Z',shade?'#ab4e36':grad(-12,23,17,23,'#d76934','#ffaf52'),ink,4.7);
        path('M-12 28 Q1 33 11 26 L11 43 L-13 44Z',shade?'#dc9c69':cream);
        path('M-13 37 Q-3 42 11 35 Q25 39 24 53 Q23 60 3 60 Q-14 62 -16 51Z',grad(0,30,10,56,'#91505a','#452037'),ink,4.3);
        line('M11 42 Q16 43 17 48','#e69979',3.3);
      });
      // Far legs, tail and body
      leg(-80,40,.92,flying?1.18-kick:-.2,true);leg(5,35,.94,flying?-.54+kick:-.09,true);
      at(-100,12,1,wave*.09,()=>{
        path('M6 1 Q-15 -25 -42 -18 Q-35 2 -43 -1 Q-42 20 -5 22Z',cream,ink,5);
        path('M-31 -7 Q-16 -7 -3 13 L-23 11 Q-13 5 -31 -7','#efaf69');
      });
      path('M-108 49 C-138 8 -94 -39 -44 -29 Q-8 -26 26 -37 C70 -7 54 47 16 65 C-11 83 -87 80 -108 49Z',coat,ink,5.5);
      path('M-96 47 Q-66 67 -34 44 L10 21 L28 50 Q5 87 -73 68Z',grad(0,28,0,76,cream,'#d49361'));
      line('M-111 21 Q-109 4 -95 -3','#ffde8b',4);
      leg(-76,49,1,flying?1.72+kick:.19,false);
      path('M-97 50 Q-108 21 -80 22 Q-57 24 -55 47 L-66 51Z',grad(-90,26,-78,53,'#ea8b3f','#e98436'));
      oval(-87,16,6,4.2,cream);oval(-74,7,4.6,3.5,cream);oval(-66,20,4.2,3.3,cream);
      path('M-55 -25 Q-47 13 -61 54 L-44 59 Q-27 17 -38 -25Z','#8b3e2c',ink,3.4);
      line('M-49 -3 Q-46 25 -55 47','#ec9a54',2.5);
      if(carrying)parcel(-80,-39,.99,-.23,seat%2===1?1:0);
      leg(11,49,1,flying?-1.56-kick:.14,false);
      path('M-8 1 Q-13 33 -24 38 L-13 39 L-22 52 L-11 50 Q-5 66 5 66 L15 58 L19 65 Q37 56 34 31 L47 32 Q44 8 29 -2Z',grad(0,14,0,68,'#efbd79',cream,'#fff9ea'),ink,4.4);
      // Woollen scarf with two loose ends
      at(0,8,1,.035*wave,()=>{
        path('M-13 1 Q-62 -25 -103 -9 C-128 6 -144 -29 -177 -18 L-166 -2 L-179 9 Q-157 3 -135 14 C-101 35 -61 -5 -18 23Z',dark,ink,4.8);
        line('M-161 -16 L-164 5 M-154 -14 L-157 4',light,3);
        at(-9,6,1,.045*wave,()=>{
          path('M0 0 C-53 -9 -64 -43 -112 -37 C-147 -33 -153 -7 -205 -37 L-197 -14 L-215 -5 C-174 20 -147 10 -110 -4 C-75 -14 -50 29 -1 24Z',grad(-120,-36,-121,23,bright,dark),ink,5.2);
          path('M-178 -23 Q-178 -9 -189 3 L-176 7 Q-167 -4 -166 -21Z M-161 -20 Q-160 -4 -168 7 L-161 6 Q-154 -5 -155 -21Z',cream);
          line('M-137 -22 C-96 -44 -71 -25 -51 -14','#ffffff65',4);
          star(-111,-20,9,cream,null,0,-.21);
        });
      });
      path('M-15 -5 C0 -20 30 -8 57 4 Q64 24 36 32 L12 35 Q-27 32 -26 13 Q-26 4 -15 -5Z',grad(0,-5,0,35,bright,bright,dark),ink,5);
      line('M-10 9 Q10 24 39 18','#fff3c4',6);
      dot(14,33,13,'#e88817',ink,3.5);dot(14,31,10,grad(7,24,20,38,'#fffac1','#ffc530','#e98113'));
      dot(16,34,3,'#9d4626');line('M16 35 L17 41','#9d4626',2.8);dot(10,27,2.6,'#ffffff');
      // Ears, antlers, and a dangling brass star
      at(59,-54,1,tilt*-.23+wave*.018,()=>{
        const antler=(x,y,k,angle)=>at(x,y,k,angle,()=>{
          let d='M0 7 Q2 -24 -21 -37 Q-43 -49 -38 -75 M-22 -38 Q-14 -50 -18 -67 M-33 -53 Q-53 -53 -59 -70';
          line(d,ink,18);line(d,'#c2783a',11);at(-1,-2,1,0,()=>line(d,grad(0,-76,0,-10,'#ffec9b','#ffbd56','#e29143'),7));
          line('M-40 -69 Q-40 -63 -38 -59 M-19 -62 L-19 -58',white,2.6);
        },Math.abs(k));
        path('M38 -23 C43 -62 81 -68 94 -71 Q102 -38 70 -19 L49 -13Z',coat,ink,5);
        path('M55 -25 Q61 -53 86 -60 Q85 -36 55 -25','#ffab8a');
        antler(25,-38,-.86,.23);antler(-33,-42,1,-.1);
        line('M-74 -101 Q-73 -93 -77 -79',ink,3);
        star(-77,-73,12,'#ffca30',ink,4,.08);twinkle(-80,-76,3);
        path('M-48 -36 C-69 -66 -95 -57 -111 -54 C-107 -28 -91 -5 -59 -6Z',grad(-92,-56,-80,0,'#ffbf63','#cd5a2e'),ink,5.5);
        path('M-61 -22 Q-78 -48 -99 -47 Q-92 -23 -61 -18Z','#ffab88',coffee,3);
        path('M-67 -5 C-67 -50 -29 -72 15 -66 C52 -63 73 -33 75 -5 L84 20 Q98 53 48 68 Q16 82 -21 66 Q-56 60 -67 31 L-76 29 L-67 17 L-77 12Z',rad(-8,-20,85,'#ffc369','#eb8a3e','#b84c31'),ink,5.5);
        path('M-64 27 L-72 26 L-63 15 Q-46 13 -38 22 Q-22 32 0 20 Q35 -1 68 5 Q87 13 88 32 Q86 57 42 68 Q9 78 -26 62 Q-56 55 -64 27Z',grad(0,11,0,76,'#fff7d6','#ffe5a8','#e9a469'));
        path('M-46 -47 Q-29 -68 -7 -65 L-14 -79 Q-1 -82 14 -69 Q16 -79 31 -81 Q23 -68 36 -57 Q20 -36 2 -42 L-3 -48 Q-21 -35 -36 -42 L-26 -51Z','#ffce78',ink,4.6);
        line('M-46 -38 Q-53 -32 -56 -22','#ffd487',5);
        // Eyes and brows
        line('M-30 -25 Q-22 -34 -9 -30 M40 -36 Q49 -40 55 -32','#673127',5.2);
        function eye(ex,ey,k){at(ex,ey,k,0,()=>{
          if(joy){line('M-12 1 Q-2 -17 11 1',ink,6);return;}
          oval(0,0,13.5,19,white,ink,3.7);oval(3,1,11,16.8,grad(0,-12,0,17,'#291a36','#432039','#a45639'));
          oval(4,-2,8.2,11,'#281933');dot(6,-8,4.8,'#fff');dot(-.4,3,2.4,'#fffeee');
        })}
        eye(-14,-1,1);eye(50,-8,.85);
        oval(-37,20,12,7.5,'#ef715b');oval(68,9,6,4,'#ef715b');
        dot(-42,16,2.2,white);dot(-34,18,2,white);dot(-37,23,1.4,white);
        path('M9 38 Q27 45 49 32 C43 60 19 67 9 38Z','#661f32',ink,3.8);
        path('M18 49 Q26 42 38 49 Q26 60 18 49','#ff7571');
        path('M17 10 Q31 -5 54 -2 Q82 -2 86 15 C89 38 62 39 44 35 Q26 47 7 36',white,coffee,3.4);
        line('M9 34 L6 39',coffee,3.1);
        path('M39 6 C38 -7 70 -14 81 -5 C91 4 77 19 65 21 Q46 21 39 6Z',grad(0,-9,0,19,'#76454e','#301f39'),ink,3.7);
        oval(57,-2,8,3.5,'#ddb1a4',null,0,-.22);dot(69,-4,2,'#fff6dc');
        dot(26,21,1.7,'#d0844c');dot(33,26,1.7,'#d0844c');dot(36,18,1.7,'#d0844c');
      });
    });
  }
  return deer;
}
