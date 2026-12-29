// The customers. People.draw paints one customer; People.STYLES has the looks.
// Illustrated: drawn at full size, in layers that are painted once; only the arms and the face are painted again for each frame.
// The other looks are games of the 80s and 90s: the same drawing made very small, with fewer colours, and then big again without smoothing.
const People=(()=>{
const LOOK={
 tommy:{kid:1,coat:'#e8503a',in:'#ffd566',hair:'#c9772d',skin:'#f3c29c',hat:'cap',hc:'#2f7de1',cut:'messy',eye:'#3f7fc4',freck:1},
 poppy:{kid:1,coat:'#f2b134',in:'#ffffff',hair:'#7a3b1d',skin:'#f6cfae',long:1,bow:'#e8503a',cut:'side',eye:'#4f9a5a',freck:1,girl:1},
 walter:{coat:'#7b6540',in:'#b7452f',plaid:1,hair:'#e8e8ee',skin:'#e6b08c',beard:1,hat:'cowboy',hc:'#8a5a2b',cut:'slick',eye:'#5f86a8',old:1},
 lupita:{coat:'#8a2f6b',in:'#fbe7c6',hair:'#cfd0da',skin:'#b97a50',shawl:'#e2543f',braid:1,wide:1,cut:'side',eye:'#5a3a22',old:1,girl:1,lip:'#b8434f'},
 claire:{coat:'#2a2c60',in:'#ffffff',stripes:'#2a2c60',hair:'#6a3a20',skin:'#f3c9a8',bob:1,scarf:'#c22f3d',hat:'beret',hc:'#c22f3d',slim:1,cut:'bangs',eye:'#7a5a34',girl:1,lip:'#c9304a'},
 klaus:{coat:'#56616f',in:'#ffffff',tie:'#1f7a68',hair:'#b9a27a',skin:'#eebd99',hat:'fedora',hc:'#3e4754',cut:'part',eye:'#5b8a9a',glass:'#3a3a48',nose:1},
 enzo:{coat:'#3f7b50',in:'#fff6df',hair:'#dcdce4',skin:'#d99a6c',wide:1,hat:'flat',hc:'#6a5842',bowtie:'#c3362e',cut:'slick',eye:'#6a4a2a',old:1,nose:1,must:1},
 yuki:{coat:'#2b4590',in:'#ffffff',sailor:1,hair:'#2b2740',skin:'#f4d0b0',long:1,slim:1,cut:'bangs',eye:'#5a4a8a',girl:1},
 boris:{coat:'#6b4430',in:'#3e4060',fur:'#c9a878',hair:'#7a5638',skin:'#efc09c',beard:1,wide:1,hat:'fur',hc:'#c9a878',cut:'slick',eye:'#4f7fb0',nose:1},
 bia:{coat:'#f2c21a',in:'#1f9a54',hair:'#3a241c',skin:'#9a5f3b',curly:1,slim:1,eye:'#4a2c18',girl:1,lip:'#c2503f'},
 fergus:{coat:'#2f6d60',in:'#efe2c4',knit:1,hair:'#c8562a',skin:'#f3c6a6',beard:1,wide:1,hat:'beanie',hc:'#c8a23a',cut:'messy',eye:'#4a9a7a',nose:1},
 aoife:{coat:'#2f9a63',in:'#fff6df',hair:'#c4502a',skin:'#f8d6bd',long:1,wavy:1,slim:1,cut:'side',eye:'#3fa06a',girl:1,freck:1,lip:'#cf5f5a'},
 arjun:{coat:'#3f58a0',in:'#dfe9ff',tie:'#e08a1e',hair:'#2b2433',skin:'#8f5a36',cut:'part',eye:'#4a2f1c',thick:1},
 bruce:{coat:'#c08a4a',in:'#e9f1f5',hair:'#d9b36a',skin:'#dd9f73',hat:'cowboy',hc:'#a8743a',wide:1,cut:'messy',eye:'#4a90c8',stub:1},
 thandi:{coat:'#d9542b',in:'#fbd25e',print:'#1f6aa0',hair:'#2a1c18',skin:'#6f442a',beads:1,hat:'wrap',hc:'#1f6aa0',slim:1,eye:'#3a2214',girl:1,lip:'#a8323f'},
 edith:{coat:'#a9a3cf',in:'#ffffff',hair:'#f0f0f5',skin:'#f3d0b8',pearls:1,buns:1,slim:1,hat:'pill',hc:'#7b72b8',cut:'side',eye:'#6f8fc0',old:1,girl:1,glass:'#b8892f',lip:'#c9606a'},
 sal:{coat:'#3a3a48',in:'#ffffff',apron:1,hair:'#352c2c',skin:'#dba27c',wide:1,cut:'slick',eye:'#4a3420',nose:1,thick:1,must:1,stub:1},
 minjun:{coat:'#c9b79a',in:'#33364a',turtle:1,hair:'#2a2633',skin:'#f0c8a4',cut:'part',eye:'#3a2a24',glass:'#23232f'},
 mei:{kid:1,coat:'#d63a4a',in:'#ffffff',hair:'#2b2436',skin:'#f4d2b0',buns:1,bow:'#ffd566',cut:'bangs',eye:'#4a2f28',girl:1},
 jake:{coat:'#7a8a4a',in:'#e9e9ee',hood:1,hair:'#d9a860',skin:'#f2c6a2',strings:1,cut:'messy',eye:'#5a9ac0'}};
// q: how many small pixels for one unit of the room · make: how the colours are reduced
const STYLES={
 anime:{name:'Illustrated',note:'Fine lines, new',fine:1,q:.6},
 '16bit':{name:'16-bit',note:'Console, 1992',q:.27,line:1,make:(d,x,y)=>d.map(v=>Math.round(v/36.4)*36.4)},
 '8bit':{name:'8-bit',note:'Console, 1986',q:.135,line:1,nes:1},
 vga:{name:'PC adventure',note:'Computer, 1991',q:.36,line:0,dither:1},
 poly:{name:'Low-poly 3D',note:'3D console, 1996',q:.42,line:0,poly:1}};
const NES=['#7c7c7c','#0000bc','#4428bc','#940084','#a81000','#503000','#006800','#004058','#000000','#bcbcbc','#0078f8','#0058f8','#6844fc','#d800cc','#e40058','#f83800','#e45c10','#ac7c00','#00b800','#00a844','#008888','#f8f8f8','#3cbcfc','#6888fc','#9878f8','#f878f8','#f85898','#f87858','#fca044','#f8b800','#b8f818','#58d854','#58f898','#00e8d8','#787878','#fcfcfc','#a4e4fc','#b8b8f8','#d8b8f8','#f8b8f8','#f8a4c0','#f0d0b0','#fce0a8','#f8d878'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),tint=(h,a)=>{const t=a<1?[18,14,52]:[255,240,205],k=a<1?1-a:a-1;return'rgb('+rgb(h).map((v,i)=>Math.round(v+(t[i]-v)*k)).join()+')'};
const X0=-240,Y0=-730,BW=480,BH=910,small=document.createElement('canvas'),sx=small.getContext('2d',{willReadFrequently:true});let c=sx;
let fine=false,PX=1; // fine: thin outlines and soft shade; PX: how many pixels one unit has
const LINE='#33203f',edge=(p,w=2.2)=>{c.strokeStyle=LINE;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(p)};
const ell=(x,y,rx,ry,f,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,a,0,7);c.fill()};
const path=(d,f,w=2.2)=>{const p=new Path2D(d);c.fillStyle=f;c.fill(p);if(fine&&w)edge(p,w);return p};
const stroke=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(d))};
const soft=(p,b,f)=>{c.save();c.clip(p);if(fine)c.filter=`blur(${(b*PX).toFixed(1)}px)`;f();c.restore()};
const ball=(x,y,rx,ry,h)=>{const g=c.createRadialGradient(x-rx*.35,y-ry*.4,rx*.1,x,y,Math.max(rx,ry)*1.15);g.addColorStop(0,tint(h,1.35));g.addColorStop(.45,h);g.addColorStop(1,tint(h,fine?.68:.5));ell(x,y,rx,ry,g);if(fine){c.strokeStyle=LINE;c.lineWidth=rx>14?2:1.2;c.stroke()}};
const across=(w,h)=>{const g=c.createLinearGradient(-w,0,w,0);if(fine){g.addColorStop(0,tint(h,.9));g.addColorStop(.25,tint(h,1.16));g.addColorStop(.55,h);g.addColorStop(1,tint(h,.68));return g}g.addColorStop(0,tint(h,.8));g.addColorStop(.22,tint(h,1.28));g.addColorStop(.5,h);g.addColorStop(.8,tint(h,.62));g.addColorStop(1,tint(h,.42));return g};
const limb=(pts,r0,r1,h)=>{ // a sleeve: thick at the shoulder, thinner at the wrist
  const n=fine?26:14,B=t=>{const u=1-t;return[u*u*pts[0]+2*u*t*pts[2]+t*t*pts[4],u*u*pts[1]+2*u*t*pts[3]+t*t*pts[5]]};if(fine)for(let i=0;i<=n;i++){const t=i/n,[x,y]=B(t);ell(x,y,r0+(r1-r0)*t+2.2,r0+(r1-r0)*t+2.2,LINE)}
  for(const[o,k]of fine?[[0,.78],[-.1,1],[-.26,1.14]]:[[0,.55],[-.12,1],[-.3,1.3]])for(let i=0;i<=n*2;i++){const t=i/n/2,[x,y]=B(t),r=(r0+(r1-r0)*t)*(o?o>-.2?.84:.4:1);ell(x+o*r0,y+o*r0*.6,r,r,k===1?h:tint(h,k))}
  if(fine){const[x,y]=B(.96),[a,b]=B(.8),d=Math.atan2(y-b,x-a);c.save();c.translate(x,y);c.rotate(d);path(`M-5 ${-r1-3}H7V${r1+3}H-5Z`,tint(h,.8),1.8);c.restore()}};
const letter=(x,y,s,a)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle=fine?LINE:'#7d5a34';c.fillRect(-87,-57,174,114);c.fillStyle='#fff3d6';c.fillRect(-84,-54,168,108);c.strokeStyle='#c39a62';c.lineWidth=fine?3:7;c.beginPath();c.moveTo(-84,-52);c.lineTo(0,14);c.lineTo(84,-52);c.stroke();ball(0,10,17,17,'#d22f3d');c.restore()};
// a hand: open (waves) or holding the paper
const hand=(x,y,L,a=0,open=0)=>{if(!fine){ball(x,y,26,24,L.skin);return}c.save();c.translate(x,y);c.rotate(a);const g=tint(L.skin,1.1),e=(x,y,rx,ry,r)=>{ell(x,y,rx,ry,g,r);c.strokeStyle='#8a4a3a';c.lineWidth=1.7;c.stroke()};
  if(open){for(let i=0;i<4;i++)e(-13+i*9,-27-(i===1||i===2?6:0),5.6,17,(i-1.5)*.13);e(20,-3,6,14,.8);ell(0,0,19,20,g);c.stroke();ell(0,-6,16,14,g)}else{e(0,2,21,19,0);for(let i=0;i<4;i++)e(-12+i*8.5,-9+Math.abs(i-1.5)*1.5,5.4,11,(i-1.5)*.1)}c.restore()};

const fur=(P,r,h)=>{if(fine)for(const[x,y]of P)ell(x,y,r+2,r+2,LINE);for(const[x,y]of P)ell(x,y,r,r,h);for(const[x,y]of P)for(let i=0;i<4;i++){const a=i*1.7+x;stroke(`M${x+Math.cos(a)*r*.2} ${y+Math.sin(a)*r*.2}l${Math.cos(a)*r*.6} ${Math.sin(a)*r*.6+3}`,i&1?tint(h,1.4):tint(h,.72),fine?2:4)}};

/* ---- the layers of a customer, from back to front ---- */
const width=L=>L.wide?150:L.slim?112:128;
const big=L=>L.kid?1.3:1.17,onHead=(L,f)=>{c.save();c.translate(0,-390);c.scale(big(L),big(L));c.translate(0,390);f();c.restore()};
function hairBehind(L){const H=L.hair;
  if(L.long){const u=L.wavy?122:96,p=path(`M-68-520Q-106-400-${u}-262Q-${u-20}-226-60-240Q-36-222 0-240Q36-222 60-240Q${u-20}-226 ${u}-262Q106-400 68-520Z`,across(110,tint2(H,.84)));soft(p,3,()=>{for(const x of[-92,-74,-54,54,74,92])stroke(`M${x*.8} -450Q${x*(L.wavy?1.4:1.1)} -350 ${x} -240`,x%4?tint(H,.6):tint(H,1.25),5)})}
  if(L.curly)for(const[x,y,r]of[[-70,-480,50],[70,-480,50],[-88,-424,46],[88,-424,46],[-74,-374,40],[74,-374,40],[0,-560,54],[-48,-540,50],[48,-540,50]])ball(x,y,r,r,H)}
const tint2=(h,a)=>'#'+rgb(h).map(v=>Math.round(v*a).toString(16).padStart(2,'0')).join('');
function arms(L,o){ // behind the body: the arm that waves, and for the children both
  const w=width(L),s=L.coat,k=o.wave||0,sw=Math.sin(o.time*9)*16;
  if(L.hood)path('M-92-350Q-104-430-62-446H62Q104-430 92-350Z',tint2(s,.7));
  if(o.back){limb([w-20,-296,w+36,-160,w-14,-20],42,28,s);limb([-w+20,-296,-w-36,-160,-w+14,-20],42,28,s);return}
  const lo=L.kid?[84,-262]:[w-14,-20],x=lo[0]+(w+44+sw-lo[0])*k,y=lo[1]+(-428-lo[1])*k;
  limb([w-22,-292,w+(L.kid?46:36)+k*26,L.kid?-226:-160-k*30,x,y],L.kid?36:42,L.kid?25:28,s);if(k>.5)hand(x+6,y-24,L,.15+sw*.012,1);
  if(L.kid)limb([-w+22,-292,-w-46,-226,-84,-262],36,25,s);else limb([-w+20,-296,-w-38,-200,-w-14,-150],42,30,s)}
function body(L,back){
  const w=width(L),s=L.coat,H=L.hair,p=path(`M-40-378Q-${w-22}-356-${w}-306Q-${w+5}-200-${w-10}-60L-${w+2} 180H${w+2}L${w-10}-60Q${w+5}-200 ${w}-306Q${w-22}-356 40-378Z`,across(w,s));
  c.save();c.clip(p);
  if(L.plaid){c.lineWidth=8;for(let i=-160;i<170;i+=40){c.strokeStyle='rgba(40,20,10,.35)';c.beginPath();c.moveTo(i,-390);c.lineTo(i,180);c.moveTo(-170,i-120);c.lineTo(170,i-120);c.moveTo(-170,i-320);c.lineTo(170,i-320);c.stroke()}c.lineWidth=fine?2.5:4;c.strokeStyle='rgba(255,220,150,.4)';for(let i=-140;i<170;i+=40){c.beginPath();c.moveTo(i,-390);c.lineTo(i,180);c.moveTo(-170,i-320);c.lineTo(170,i-320);c.stroke()}}
  if(L.print)for(let j=0;j<11;j++)for(let i=-3;i<4;i++){c.save();c.translate(i*52+(j&1)*26,-350+j*46);c.rotate(.785);c.fillStyle=j%2?L.print:'#fbd25e';c.fillRect(-11,-11,22,22);if(fine){c.fillStyle='#fff6df';c.fillRect(-4,-4,8,8)}c.restore()}
  if(L.knit){c.strokeStyle='rgba(10,30,30,.4)';c.lineWidth=fine?3.5:7;for(let i=-150;i<160;i+=fine?22:30){c.beginPath();c.moveTo(i,-380);for(let j=-380,n=0;j<180;j+=fine?14:22,n++)c.lineTo(i+(n&1?7:-7),j);c.stroke()}}
  c.restore();
  // folds of the cloth, the shadow of the head and light from the lamps
  soft(p,fine?6:0,()=>{for(const d of[`M${-w+30}-250Q${-w+66}-210 ${-w+54}-150`,`M${w-34}-240Q${w-66}-190 ${w-52}-110`,`M${-w+24}-60Q-40-40-20-76`])stroke(d,'rgba(18,14,52,.3)',9);ell(0,-366,96,42,'rgba(18,14,52,.34)');if(fine){stroke(`M${-w+8}-300Q${-w+2}-200 ${-w+14}-80`,'rgba(255,240,205,.35)',12);stroke(`M${w-6}-310Q${w}-200 ${w-12}-60`,'rgba(18,14,52,.34)',26)}});
  if(!back){
    if(!L.hood&&!L.knit){const q=path('M-44-382L0-150L44-382Z',L.in);path('M10-382L0-150L44-382Z',tint(L.in,fine?.9:.78),0);if(L.stripes){c.save();c.clip(q);for(let j=0;j<8;j++){c.fillStyle=L.stripes;c.fillRect(-44,-366+j*28,88,11)}c.restore()}if(fine)soft(q,5,()=>ell(0,-376,60,26,'rgba(30,16,60,.35)'));
      path('M-44-386L-84-330L-54-306L-60-290L-3-146L-22-250Z',tint(s,1.2));path('M44-386L84-330L54-306L60-290L3-146L22-250Z',tint(s,fine?.8:.55));for(const y of[-112,-44,24])ball(6,y,fine?7:10,fine?7:10,'#ffd566')}
    if(L.turtle)path('M-38-404H38V-352Q0-332-38-352Z',tint(L.in,1.2));
    if(L.knit){path('M-50-396H50V-356Q0-330-50-356Z',tint(s,1.25));if(fine)for(let i=-40;i<50;i+=11)stroke(`M${i} -392V${-352+Math.abs(i)*-.1}`,'rgba(10,30,30,.35)',2)}
    if(L.tie){path('M-15-366H15L9-342L21-206L0-176L-21-206L-9-342Z',L.tie);path('M2-366H15L9-342L21-206L0-176Z',tint(L.tie,.75),0)}
    if(L.bowtie){path('M0-352L-36-372V-332ZM0-352L36-372V-332Z',L.bowtie);if(fine)ball(0,-352,8,9,L.bowtie)}
    if(L.sailor){path('M-66-372L0-258L66-372L88-314L0-214L-88-314Z','#f4f4fb');path('M-60-356L0-250L60-356L66-344L0-234L-66-344Z','#4a6cd0',0);path('M0-250L-30-192L-4-216L0-186L6-216L30-192Z','#e04050')}
    if(L.strings){path('M-24-362H-16V-270H-24ZM16-362H24V-292H16Z','#fff',1.4);stroke('M-70-90Q-60-130-30-134H30Q60-130 70-90',tint(s,.5),fine?4:9)}
    if(L.apron){path('M-66-270H66L92 180H-92Z','#f7f3ea');path('M20-270H66L92 180H40Z','#dedbe6',0);path('M-66-270L-44-370H-32L-46-270ZM66-270L44-370H32L46-270Z','#f7f3ea')}
    if(L.fur)for(const q of[1,-1])fur([...Array(15)].map((_,i)=>[q*(62-i*3.4)+(i&1?3:-3),-374+i*17]),21,L.fur)
    if(L.shawl){const q=path(`M-50-388Q-${w+16}-350-${w+14}-190Q-70-220 0-110Q70-220 ${w+14}-190Q${w+16}-350 50-388Q0-330-50-388Z`,across(w,L.shawl));if(fine)soft(q,5,()=>{for(const x of[-90,-46,46,90])stroke(`M${x*.5} -360Q${x} -290 ${x*1.1} -190`,'rgba(60,10,30,.35)',8)});c.strokeStyle='#fbd25e';c.lineWidth=fine?4:8;for(let i=-5;i<6;i++){c.beginPath();c.moveTo(i*27,-142-Math.abs(i)*10);c.lineTo(i*27,-114-Math.abs(i)*10);c.stroke()}for(let i=-4;i<5;i++)ball(i*28,-196-Math.abs(i)*16,8,8,'#fbd25e')}
  }else if(L.shawl)path(`M-50-388Q-${w+16}-350-${w+14}-190Q0-70 ${w+14}-190Q${w+16}-350 50-388Z`,across(w,L.shawl));
  if(!L.turtle&&!L.knit){const q=path('M-28-370V-424H28V-370Q0-338-28-370Z',tint(L.skin,fine?.94:.7),fine?1.8:0);if(!back)soft(q,5,()=>ell(4,-404,40,24,'rgba(110,40,50,.4)'))}
  if(!back&&(L.pearls||L.beads))for(let i=-5;i<6;i++)ball(i*12,-318-i*i*2,9,9,L.beads?['#ffd566','#2f7de1','#e8e8f4'][(i+6)%3]:'#ffffff');
  if(L.scarf){path('M20-346L56-216L12-208L-4-336Z',tint(L.scarf,.85));path('M-56-400Q0-372 56-400Q70-352 42-340Q0-322-42-340Q-70-352-56-400Z',across(60,L.scarf));if(fine){stroke('M-50-384Q0-352 50-384M-46-366Q0-336 46-364','rgba(70,8,24,.45)',2.5)}}
}
const jaw=L=>L.kid?47:L.wide?54:L.girl?40:47;
function head(L){const j=jaw(L),S=L.skin; // ears, skin, soft shade, beard
  for(const q of[-1,1]){path(`M${q*58}-476C${q*76}-492 ${q*80}-470 ${q*72}-454C${q*68}-442 ${q*62}-440 ${q*56}-446Z`,tint(S,q<0?1:.82),fine?1.8:0);if(L.girl&&!L.kid)ball(q*69,-436,4.5,5.5,'#ffd566')}
  const p=path(`M-61-500C-64-462-${j+12}-432-${j}-414C-${j*.62}-394-14-387 0-387C14-387 ${j*.62}-394 ${j}-414C${j+12}-432 64-462 61-500C60-552 32-568 0-568C-32-568-60-552-61-500Z`,across(80,S));
  soft(p,8,()=>{ell(0,-524,74,fine?34:26,'rgba(112,40,62,.34)');stroke('M62-520C66-460 56-420 30-394','rgba(112,40,62,.26)',22);if(fine)for(const q of[-1,1])ell(q*36,-440,15,9,L.girl||L.kid?'rgba(240,90,90,.36)':'rgba(220,80,60,.2)')});
  if(L.freck)for(const[x,y]of[[-42,-444],[-34,-438],[-28,-446],[28,-446],[34,-438],[42,-444],[-6,-448],[6,-446]])ell(x,y,1.9,1.9,'rgba(176,90,50,.75)');
  if(L.stub)soft(p,5,()=>{stroke(`M-${j+8}-440C-${j}-404-24-388 0-388C24-388 ${j}-404 ${j+8}-440`,'rgba(50,34,40,.34)',30)});
  if(L.old&&fine){for(const q of[-1,1]){stroke(`M${q*20} ${-446}Q${q*30} -442 ${q*40} -447`,'rgba(130,60,60,.4)',1.5);stroke(`M${q*15} -434Q${q*25} -424 ${q*25} -412`,'rgba(130,60,60,.42)',1.6);stroke(`M${q*48} -464L${q*56} -468M${q*48} -459L${q*56} -457`,'rgba(130,60,60,.4)',1.4)}}
  if(L.beard){const q=path(`M-${j+15}-476C-70-420-54-370-22-356Q0-346 22-356C54-370 70-420 ${j+15}-476C52-444 42-436 28-434Q0-444-28-434C-42-436-52-444-${j+15}-476Z`,across(66,L.hair));if(fine)soft(q,1,()=>{for(let i=-5;i<6;i++)stroke(`M${i*11} ${-430+Math.abs(i)*-2}Q${i*10} -396 ${i*6} -360`,i%2?tint(L.hair,1.4):tint(L.hair,.7),2)})}
}
const FACE0={mouth:0,round:0,blink:0,brow:0,worry:0,happy:0,smile:.3,look:0,down:0,turn:0};
function face(L,o){const S=L.skin,H=L.old&&L.hair||L.hair,a=L.kid?[13.5,16]:L.girl?[12.5,14]:L.old?[9.5,9]:[10.5,11.5],[ew,eh]=L.old&&L.girl?[10.5,10.5]:a,y0=-463,tx=o.turn*9,dk=tint(H,.6);
  for(const q of[-1,1]){const x=q*26.5+tx,w=ew*(1-Math.max(0,q*o.turn)*.16),open=(1-o.blink)*(1+o.brow*.1-o.worry*.06);
    if(o.happy>.5||open<.22){const u=o.happy>.5?-eh*.75:eh*.4;stroke(`M${x-w} ${y0+2}Q${x} ${y0+2+u*1.3} ${x+w} ${y0+2}`,'#2b1a2e',3.4);if(L.girl)stroke(`M${x+q*w} ${y0+2}l${q*5} -3`,'#2b1a2e',2.4)}
    else{const h=eh*open,white=new Path2D(`M${x-w} ${y0+2}Q${x-w*.75} ${y0-h} ${x} ${y0-h}Q${x+w*.75} ${y0-h} ${x+w} ${y0+1}Q${x+w*.6} ${y0+h*.8} ${x} ${y0+h*.82}Q${x-w*.6} ${y0+h*.8} ${x-w} ${y0+2}Z`);
      c.fillStyle='#fffdfa';c.fill(white);c.save();c.clip(white);const ix=x+o.look*w*.34+tx*.18,iy=y0-.5+o.down*3.4,ir=w*.64,ih=eh*.8,g=c.createLinearGradient(0,iy-ih,0,iy+ih);g.addColorStop(0,tint(L.eye,.32));g.addColorStop(.5,L.eye);g.addColorStop(1,tint(L.eye,1.55));ell(ix,iy,ir,ih,g);ell(ix,iy-.5,ir*.46,ih*.48,'#1a0f22');if(fine){c.strokeStyle=tint(L.eye,.3);c.lineWidth=1.3;c.beginPath();c.ellipse(ix,iy,ir,ih,0,0,7);c.stroke()}
      ell(ix-ir*.34,iy-ih*.4,ir*.32,ih*.27,'#fff');ell(ix+ir*.36,iy+ih*.36,ir*.16,ih*.13,'rgba(255,255,255,.85)');ell(x,y0-h,w*1.1,h*.34,'rgba(70,40,90,.3)');c.restore();
      stroke(`M${x-w-1} ${y0+2}Q${x-w*.75} ${y0-h-.5} ${x} ${y0-h}Q${x+w*.75} ${y0-h-.5} ${x+w+1} ${y0+1}`,'#2b1a2e',L.girl?3.6:3);if(L.girl)stroke(`M${x+q*w} ${y0}q${q*4} -2 ${q*6} -6M${x+q*w*.75} ${y0-h*.6}q${q*3} -3 ${q*4} -6`,'#2b1a2e',2);
      if(fine){stroke(`M${x-w*.5} ${y0+h*.84}Q${x} ${y0+h*.98} ${x+w*.55} ${y0+h*.82}`,'rgba(110,50,60,.55)',1.3);stroke(`M${x-w*.8} ${y0-h-3}Q${x} ${y0-h-7} ${x+w*.8} ${y0-h-3}`,'rgba(130,60,60,.4)',1.3)}}
    // eyebrows
    const by=y0-eh-9-o.brow*6,bi=by-o.worry*6+(o.worry?0:1),bw=L.girl||L.kid?3.4:L.thick?6.5:L.old?5.5:5;stroke(`M${x-q*w*.95} ${bi}Q${x+q*w*.2} ${by-4-o.brow*2} ${x+q*w*1.25} ${by+3+o.worry*4}`,L.old?tint(H,.85):dk,bw)}
  if(L.glass){for(const q of[-1,1]){c.strokeStyle=L.glass;c.lineWidth=fine?2.8:5;c.beginPath();c.ellipse(q*26.5+tx,y0,18,16.5,0,0,7);c.stroke();if(fine)ell(q*26.5+tx,y0,18,16.5,'rgba(220,240,255,.12)');stroke(`M${q*44.5+tx} ${y0-3}L${q*62} ${y0-6}`,L.glass,2.4)}stroke(`M${-8.5+tx} ${y0-2}Q${tx} ${y0-7} ${8.5+tx} ${y0-2}`,L.glass,2.6)}
  // nose and mouth
  const nx=tx*1.35;if(L.nose||L.old&&!L.girl){if(fine)ell(nx+1,-440,9,7.5,'rgba(220,90,70,.22)');stroke(`M${nx+3} -456Q${nx+13} -440 ${nx+8} -435Q${nx} -430 ${nx-8} -435`,'rgba(120,52,48,.75)',2.2)}else stroke(L.girl||L.kid?`M${nx+1} -441Q${nx+5} -437 ${nx-1} -436`:`M${nx+3} -450Q${nx+8} -438 ${nx-2} -436`,'rgba(120,52,48,.7)',2);
  const mx=tx*1.1,my=-415,m=o.mouth,w=(10+m*1.9+o.smile*4+o.happy*3)*(1-o.round*.42),h=m*4.6+o.round*m*1.2,lip=L.lip;
  if(m<.35&&o.happy<.5)stroke(`M${mx-w} ${my-o.smile*3+o.worry*4}Q${mx} ${my+o.smile*8-o.worry*6} ${mx+w} ${my-o.smile*3+o.worry*4}`,lip||'#8a3a3a',lip?4:2.7);
  else{const H1=Math.max(h,o.happy*11),p=new Path2D(`M${mx-w} ${my-o.smile*2}Q${mx} ${my-1-o.round*5} ${mx+w} ${my-o.smile*2}Q${mx+w*.85} ${my+H1} ${mx} ${my+H1}Q${mx-w*.85} ${my+H1} ${mx-w} ${my-o.smile*2}Z`);c.fillStyle='#6e1a2a';c.fill(p);c.save();c.clip(p);if(o.round<.6){c.fillStyle='#fff';c.fillRect(mx-w,my-6,2*w,6+H1*.24)}ell(mx,my+H1*1.02,w*.62,H1*.42,'#ec7d86');c.restore();c.strokeStyle=lip||'#7a2c34';c.lineWidth=lip?3.6:2;c.stroke(p)}
  if(fine&&!L.beard)stroke(`M${mx-5} ${my+13+h*.7}Q${mx} ${my+15+h*.7} ${mx+5} ${my+13+h*.7}`,'rgba(130,60,60,.35)',1.5);
  if(L.must||L.beard){const u=nx*.9;path(`M${u} -430C${u-10} -439 ${u-30} -434 ${u-37} -417C${u-24} -422 ${u-8} -418 ${u} -423C${u+8} -418 ${u+24} -422 ${u+37} -417C${u+30} -434 ${u+10} -439 ${u} -430Z`,tint(L.hair,1.1),1.6)}
}
const CUT={part:'C64-486 58-502 50-512C30-514 6-526-14-544C-26-522-44-508-54-502C-60-488-63-476-66-462Z',bangs:'C64-482 62-490 56-500L48-482L38-506L26-484L13-508L0-485L-14-508L-26-484L-38-506L-48-482L-56-500C-62-490-64-482-66-462Z',slick:'C62-490 58-516 42-530C16-542-16-542-42-530C-58-516-62-490-66-462Z',messy:'C62-482 60-496 53-508L45-490L30-516L19-494L2-520L-12-496L-28-518L-40-492L-54-508C-60-496-64-482-66-462Z',side:'C62-474 60-494 44-510C26-518 12-524 4-533C-8-524-24-518-42-508C-60-494-62-474-66-462Z'};
function hair(L){const H=L.hair,K=L.hc,B=(y,h)=>{c.fillStyle=tint(K,.45);c.fillRect(-64,y,128,h)}; // hair in front of the face, and the hat
  if(L.long)for(const q of[-1,1]){const p=path(`M${q*62}-506C${q*88}-450 ${q*(L.wavy?92:80)}-390 ${q*(L.wavy?70:74)}-322C${q*58}-344 ${q*56}-400 ${q*59}-452Z`,across(100,H));soft(p,1,()=>stroke(`M${q*68}-480Q${q*80}-410 ${q*70}-340`,tint(H,1.4),2.5))}
  if(L.bob)for(const q of[-1,1])path(`M${q*62}-514Q${q*100}-430 ${q*82}-388Q${q*62}-384 ${q*48}-398Q${q*62}-450 ${q*54}-520Z`,across(90,H));
  if(L.cut){const p=path(`M-66-462C-80-560-44-594 0-594C44-594 80-560 66-462${CUT[L.cut]}`,across(74,H));soft(p,fine?1.2:0,()=>{for(let i=-5;i<6;i++)stroke(`M${i*3} -590Q${i*13} -560 ${i*12.500} -494`,i%2?tint(H,.66):tint(H,1.32),fine?2.4:5)});if(fine)soft(p,5,()=>stroke('M-48-538Q-10-574 46-542','rgba(255,255,255,.5)',9))}
  if(L.curly){path('M-68-480C-78-560-44-590 0-590C44-590 78-560 68-480C62-505 40-526 0-528C-40-526-62-505-68-480Z',H,0);for(let i=-4;i<5;i++)ball(i*16,-528+Math.abs(i)*8,16,15,H)}
  if(L.braid)for(let i=0;i<7;i++)ball(-72-Math.sin(i*1.2)*7,-446+i*27,21-i,17,H);
  if(L.buns)if(L.kid)for(const x of[-58,58]){ball(x,-566,28,28,H);if(fine)stroke(`M${x-14} -572Q${x} -584 ${x+14} -570`,tint(H,1.5),2.4)}else ball(0,-592,34,24,H);
  if(L.bow)for(const x of L.buns?[-58,58]:[40]){path(`M${x}-550L${x-30}-572V-526ZM${x}-550L${x+30}-572V-526Z`,L.bow);if(fine)ball(x,-550,6,7,L.bow)}
  if(L.hat==='cap'){path('M-72-506Q-74-592 0-594Q74-592 72-506Q0-522-72-506Z',across(74,K));path('M-68-514Q0-538 98-504Q30-486-68-514Z',tint(K,.7));if(fine){stroke('M0-592V-520','rgba(10,20,60,.4)',1.8);ball(0,-594,6,4,K)}}
  if(L.hat==='cowboy'){path('M-64-512Q-68-616-28-616Q0-598 28-616Q68-616 64-512Z',across(66,K));B(-536,18);path('M-142-534Q-70-506 0-510Q70-506 142-534Q124-490 0-488Q-124-490-142-534Z',across(142,K))}
  if(L.hat==='fedora'){path('M-60-514Q-62-600-24-606Q0-594 24-606Q62-600 60-514Z',across(62,K));B(-538,20);path('M-106-514Q0-532 106-514Q90-490 0-492Q-90-490-106-514Z',across(106,K))}
  if(L.hat==='beret'){path('M-90-520Q-86-594 10-598Q104-586 84-522Q0-540-90-520Z',across(92,K));c.fillStyle=K;c.fillRect(0,-608,8,14)}
  if(L.hat==='flat'){path('M-84-514Q-76-584 0-586Q76-584 84-514Q0-530-84-514Z',across(84,K));path('M-70-518Q0-534 78-512Q30-496-70-518Z',tint(K,.7))}
  if(L.hat==='fur'){path('M-74-524Q-80-612 0-614Q80-612 74-524Z',across(76,'#8a5a3a'));fur([...Array(11)].map((_,i)=>[(i-5)*14.6,-522+(i&1?4:-3)]),17,K)}
  if(L.hat==='beanie'){path('M-70-512Q-72-596 0-598Q72-596 70-512Z',across(72,K));path('M-75-532H75V-502H-75Z',across(76,'#a87f22'));if(fine)for(let i=-66;i<74;i+=11)stroke(`M${i} -529V-505`,'rgba(60,40,0,.35)',2);ball(0,-606,18,18,'#f4ead0')}
  if(L.hat==='wrap'){path('M-70-504Q-100-606 0-622Q100-606 70-504Q0-544-70-504Z',across(84,K));stroke('M-70-526Q0-566 72-606M-80-566Q-10-566 40-616','#fbd25e',fine?6:10)}
  if(L.hat==='pill'){path('M-50-558Q-50-600 0-602Q50-600 50-558Q0-568-50-558Z',across(52,K));ball(40,-580,13,13,'#ffd566')}
}
function hands(L,o){if(o.back)return;const w=width(L);
  if(L.kid){if(o.env)letter(0,-286,.8,0);hand(-76,-272,L,.5);if(!(o.wave>.05))hand(76,-272,L,-.5);return}
  const ax=-w+46-60*o.arm,ay=-168-62*o.arm;if(o.env)letter(ax+34,ay-26,.86,-.1);limb([-w-14,-176,-w-10,ay+30,ax-34,ay],31,25,L.coat);hand(ax-24,ay-4,L,.35)}
const backHead=L=>{ball(0,-478,68,80,L.hair)};
function flat(L,o){o={...FACE0,time:0,...o};const tip=f=>{c.save();c.translate(0,-390);c.rotate(o.tilt||0);c.translate(0,390);onHead(L,f);c.restore()};
  tip(()=>hairBehind(L));arms(L,o);body(L,o.back);if(o.back)tip(()=>{backHead(L);if(L.long)hairBehind(L);const{cut,long,bob,...M}=L;hair(M)});else tip(()=>{head(L);face(L,o);hair(L)});hands(L,o)}
// the same, but the layers that do not change are kept as pictures
const kept={};let keptQ=0;
function layers(ctx,id,o){const L=LOOK[id];if(keptQ!==PX){for(const k in kept)delete kept[k];keptQ=PX}
  const get=(n,f)=>{const k=id+n;if(!kept[k]){const all=Object.keys(kept);if(all.length>28)for(const q of all.slice(0,8))delete kept[q];const v=kept[k]=document.createElement('canvas');v.width=Math.ceil(BW*PX);v.height=Math.ceil(BH*PX);const b=c;c=v.getContext('2d');c.setTransform(PX,0,0,PX,-X0*PX,-Y0*PX);f();c=b}return kept[k]};
  c=ctx;o={...FACE0,time:0,...o};const put=v=>c.drawImage(v,X0,Y0,BW,BH),tip=f=>{c.save();c.translate(0,-390);c.rotate(o.tilt||0);c.translate(0,390);f();c.restore()},b=o.back?'b':'';
  tip(()=>put(get('hb',()=>onHead(L,()=>hairBehind(L)))));arms(L,o);put(get('body'+b,()=>body(L,o.back)));
  if(o.back)tip(()=>put(get('back',()=>onHead(L,()=>{backHead(L);if(L.long)hairBehind(L);const{cut,long,bob,...M}=L;hair(M)}))));
  else tip(()=>{put(get('head',()=>onHead(L,()=>head(L))));onHead(L,()=>face(L,o));put(get('hair',()=>onHead(L,()=>hair(L))))});hands(L,o)}

/* low-poly: rings of points around an axis, painted from back to front with one flat colour for each face */
function poly(L,o){
  const F=[],w=(L.wide?150:L.slim?112:128),s=L.coat,H=L.hair,yaw=(o.back?Math.PI:0)+(o.back?1:.4)*(o.turn||0)+.12,cy=Math.cos(yaw),sy=Math.sin(yaw);
  const rot=([x,y,z])=>[x*cy+z*sy,y,-x*sy+z*cy];
  const face=(pts,h,flip)=>{const p=pts.map(rot),a=p[0],b=p[1],d=p[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);if(n[2]<0){if(!flip)return;n=n.map(q=>-q)}const k=Math.max(0,-n[0]*.5-n[1]*.62+n[2]*.6);F.push([p.reduce((m,q)=>m+q[2],0)/p.length,p,tint(h,.42+k*.86)])};
  // rings: [y, half width, half depth, x, z]
  const N=8,rings=(R,h,push=0)=>{const P=R.map(r=>[...Array(N)].map((_,i)=>{const a=(i+.5)/N*6.2832;return[(r[3]||0)+Math.cos(a)*r[1],r[0],(r[4]||0)+Math.sin(a)*r[2]+push]}));for(let j=0;j+1<P.length;j++)for(let i=0;i<N;i++){const k=(i+1)%N;face([P[j][i],P[j][k],P[j+1][k],P[j+1][i]].reverse(),typeof h==='function'?h(j,i):h)}};
  const tube=(pts,rad,h)=>{const M=6,P=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);const D=d.map(v=>v/l);let u=[D[1],-D[0],0];const lu=Math.hypot(...u);u=lu<.1?[1,0,0]:u.map(v=>v/lu);const v=[D[1]*u[2]-D[2]*u[1],D[2]*u[0]-D[0]*u[2],D[0]*u[1]-D[1]*u[0]];return[...Array(M)].map((_,k)=>{const a=k/M*6.2832;return p.map((q,z)=>q+(u[z]*Math.cos(a)+v[z]*Math.sin(a))*rad[i])})});for(let j=0;j+1<P.length;j++)for(let i=0;i<M;i++){const k=(i+1)%M;face([P[j][i],P[j][k],P[j+1][k],P[j+1][i]],h,1)}};
  const box=(x,y,z,a,b,d,h)=>rings([[y-b,.1,.1,x,z],[y-b,a,d,x,z],[y+b,a,d,x,z],[y+b,.1,.1,x,z]],h);
  const pt=(j,i)=>L.plaid&&(i+j)%2?tint(s,.75).replace(/rgb\((.*)\)/,(m,q)=>'#'+q.split(',').map(v=>(+v).toString(16).padStart(2,'0')).join('')):L.print&&(i+j)%2?L.print:s;
  rings([[-384,34,30],[-366,w*.55,46],[-322,w,64],[-220,w*.98,74],[-60,w*.88,70],[60,w*.98,78],[180,w*1.05,84]],pt);
  rings([[-430,28,26],[-372,30,28]],L.turtle?L.in:L.skin);
  rings([[-572,.1,.1],[-560,40,42],[-520,64,64],[-470,66,66],[-425,52,56,0,4],[-396,26,34,0,10],[-392,.1,.1,0,10]],o.back?H:L.skin);
  if(!L.hat||L.hat==='pill'||L.hat==='beret'||L.hat==='cap')rings([[-590,.1,.1,0,-8],[-574,48,48,0,-8],[-530,76,72,0,-8],[-496,76,64,0,-18]],H);
  rings([[-520,72,50,0,-28],[-450,74,50,0,-30],[L.bob?-392:-420,L.bob?84:62,44,0,-30]],H);
  if(L.long)rings([[-450,76,34,0,-52],[-350,L.wavy?104:84,32,0,-66],[-250,L.wavy?92:66,24,0,-76]],H);
  if(L.curly)for(const[x,y,r]of[[-72,-500,46],[72,-500,46],[-84,-430,44],[84,-430,44],[0,-576,52]])rings([[y-r,.1,.1,x,-10],[y-r*.5,r*.85,r*.8,x,-10],[y+r*.4,r*.9,r*.85,x,-10],[y+r,.1,.1,x,-10]],H);
  if(L.beard)rings([[-456,56,30,0,40],[-420,54,30,0,44],[-384,34,26,0,44],[-352,.1,.1,0,40]],H);
  if(L.buns)for(const x of L.kid?[-60,60]:[0])rings([[-604,.1,.1,x,-10],[-590,26,26,x,-10],[-556,28,28,x,-10],[-536,.1,.1,x,-10]],H);
  if(L.braid)tube([[-70,-450,10],[-92,-380,30],[-84,-310,60],[-90,-250,70]],[20,19,15,5],H);
  if(L.bow)for(const x of L.buns?[-60,60]:[40])for(const q of[-1,1])face([[x,-556,40],[x+q*32,-580,40],[x+q*32,-530,40]],L.bow,1);
  const K=L.hc;if(L.hat){const dome=(t,b,r)=>rings([[t,.1,.1],[t+6,r*.7,r*.7],[(t+b)/2,r*.95,r*.95],[b,r,r]],K),brim=(y,r)=>rings([[y-7,60,60],[y,r,r*.8],[y+6,60,60]],K);
    ({cap(){dome(-592,-512,74);rings([[-522,50,20,0,70],[-512,62,46,0,84],[-508,50,20,0,70]],K)},cowboy(){dome(-616,-512,66);brim(-512,142)},fedora(){dome(-604,-512,64);brim(-508,106)},beret(){rings([[-596,.1,.1],[-584,74,70,8],[-546,92,86,8],[-522,68,66]],K)},flat(){rings([[-588,.1,.1],[-576,60,62],[-532,82,84,0,8],[-512,74,82,0,14]],K)},fur(){dome(-616,-540,70);rings([[-548,80,78],[-540,90,88],[-508,90,88],[-500,78,76]],K)},beanie(){dome(-600,-526,72);rings([[-530,78,76],[-498,78,76]],'#a87f22')},wrap(){rings([[-640,.1,.1,0,-20],[-618,54,54,0,-16],[-570,88,84,0,-10],[-506,70,68]],(j,i)=>(i+j)%2?K:'#fbd25e')},pill(){rings([[-606,.1,.1],[-604,46,44],[-570,50,48]],K)}})[L.hat]()}
  // clothes
  const front=(P,h,z=80)=>face(P.map(([x,y,d=0])=>[x,y,z+d]),h,1);
  if(!o.back){const m=(o.mouth||0)*4,lid=o.blink>.6||o.happy>.5;for(const q of[-1,1]){const x=q*26,q4=(a,b,t,u,h,z)=>front([[x-a,t],[x+a,t],[x+b,u],[x-b,u]],h,z);if(lid)q4(12,12,-466,-461,'#2b1a2e',74);else{q4(12,10,-476,-456,'#ffffff',72);q4(6,6,-475,-457,L.eye,78);q4(3,3,-470,-461,'#1a0f22',84)}q4(13,12,-490-(o.brow||0)*6,-484-(o.brow||0)*6,'#4a2f28',76)}
    front([[-14-m*.4,-420],[14+m*.4,-420],[8+m*.3,-414+m*1.2],[-8-m*.3,-414+m*1.2]],m>1?'#6e1a2a':'#a04a44',78);front([[-7,-438],[7,-438],[0,-456]],L.skin,84)}
  if(!L.knit&&!L.hood){front([[-42,-374,-28],[42,-374,-28],[0,-160,8]],L.in);front([[-42,-378,-26],[-80,-320,-10],[-6,-150,12]],s);front([[42,-378,-26],[80,-320,-10],[6,-150,12]],s)}
  if(L.tie)front([[-13,-360,0],[13,-360,0],[19,-210,14],[0,-180,14],[-19,-210,14]],L.tie,82);if(L.bowtie)for(const q of[-1,1])front([[0,-352],[q*36,-372],[q*36,-332]],L.bowtie,86);
  if(L.sailor){front([[-70,-370,-24],[0,-262,8],[0,-214,8],[-86,-314,-14]],'#f4f4fb',84);front([[70,-370,-24],[0,-262,8],[0,-214,8],[86,-314,-14]],'#f4f4fb',84);front([[0,-256],[-30,-192],[30,-192]],'#e04050',96)}
  if(L.apron)front([[-66,-270],[66,-270],[92,170],[-92,170]],'#f7f3ea',88);
  if(L.fur)rings([[-392,54,50],[-376,78,70],[-346,70,72],[-334,40,50]],L.fur);if(L.knit)rings([[-404,44,40],[-390,54,48],[-356,56,52]],s);if(L.scarf){rings([[-404,46,42],[-388,60,56],[-352,58,56]],L.scarf);front([[8,-360],[40,-356],[50,-220],[14,-214]],L.scarf,92)}
  if(L.shawl)rings([[-390,44,38],[-350,w*.85,66],[-270,w*1.1,92],[-196,w*1.12,98]],(j,i)=>j===2&&i%2?'#fbd25e':L.shawl);if(L.hood)rings([[-400,66,60,0,-10],[-372,86,70,0,-8],[-344,60,58]],s);
  if(L.pearls||L.beads)for(let i=-4;i<5;i++)front([[i*13-8,-318-i*i*3],[i*13+8,-318-i*i*3],[i*13,-302-i*i*3]],L.beads?['#ffd566','#2f7de1'][(i+4)%2]:'#ffffff',92);
  const hand=(x,y,z)=>rings([[y-24,.1,.1,x,z],[y-14,24,22,x,z],[y+12,24,22,x,z],[y+24,.1,.1,x,z]],L.skin);let env=null;
  if(o.back){for(const q of[-1,1]){tube([[q*(w-14),-318,0],[q*(w+26),-180,6],[q*(w+14),-40,20]],[40,34,24],s);hand(q*(w+14),-18,22)}}
  else if(L.kid){for(const q of[-1,1]){tube([[q*(w-14),-312,0],[q*(w+40),-240,60],[q*84,-262,120]],[36,32,24],s);hand(q*80,-276,132)}env=[0,-286,.8,0]}
  else{tube([[w-14,-318,0],[w+34,-170,20],[w-10,-30,110]],[42,36,25],s);hand(w-18,-14,122);const ax=-w+46-72*o.arm,ay=-64-54*o.arm;tube([[-w+14,-318,0],[-w-42,-180,24],[ax,ay,120]],[42,36,26],s);hand(ax-6,ay,136);env=[ax-34,ay-30,1,-.12]}
  F.sort((a,b)=>a[0]-b[0]);const J=v=>Math.round(v*.42)/.42;let sent=!(o.env&&env);
  for(const[z,p,h]of F){if(!sent&&z>(L.kid?118:104)){letter(...env);sent=true}c.fillStyle=c.strokeStyle=h;c.lineWidth=1.6;c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](J(q[0]),J(q[1]+q[2]*.1)));c.closePath();c.fill();c.stroke()}if(!sent)letter(...env);
}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],cache={};
function nes(r,g,b){const k=(r>>3)<<10|(g>>3)<<5|b>>3;if(cache[k])return cache[k];let m=1e9,o=NES[0];for(const q of NES){const grey=Math.max(...q)-Math.min(...q)<9&&q[0]>20&&q[0]<235,d=2*(r-q[0])**2+4*(g-q[1])**2+3*(b-q[2])**2+(grey?60*(Math.max(r,g,b)-Math.min(r,g,b))**1.35:0);if(d<m){m=d;o=q}}return cache[k]=o}
function draw(ctx,id,o,x,y,s,style){
  const S=STYLES[style];if(S.fine){fine=true;const m=ctx.getTransform();PX=Math.min(2.2,Math.round(Math.hypot(m.a,m.b)*(o.at||s)*20)/20)||.1;ctx.save();ctx.translate(x,y);ctx.scale(s,s);layers(ctx,id,o);ctx.restore();return}fine=false;PX=S.q;
  const q=S.q*(s<.5?.75:1),w=Math.ceil(BW*q),h=Math.ceil(BH*q);if(small.width!==w||small.height!==h){small.width=w;small.height=h}c=sx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(q,0,0,q,-X0*q,-Y0*q);(S.poly?poly:flat)(LOOK[id],o);
  const im=c.getImageData(0,0,w,h),d=im.data,a=new Uint8Array(w*h);
  for(let i=0,n=0;n<a.length;n++,i+=4){if(d[i+3]<128){d[i+3]=0;continue}a[n]=1;d[i+3]=255;let r=d[i],g=d[i+1],b=d[i+2];
    if(S.nes){const k=((n%w+(n/w|0))&1?-10:10);[r,g,b]=nes(Math.max(0,Math.min(255,r+k)),Math.max(0,Math.min(255,g+k)),Math.max(0,Math.min(255,b+k)))}
    else{const L=S.dither?51:S.poly?17:36.43,t=S.dither?(BAYER[(n%w&3)+((n/w|0)&3)*4]/16-.47)*L:S.poly?(BAYER[(n%w&3)+((n/w|0)&3)*4]/16-.5)*L:0;r=Math.round((r+t)/L)*L;g=Math.round((g+t)/L)*L;b=Math.round((b+t)/L)*L}
    d[i]=r;d[i+1]=g;d[i+2]=b}
  if(S.line)for(let n=0;n<a.length;n++)if(!a[n]){const u=n%w;if((u&&a[n-1])||(u<w-1&&a[n+1])||a[n-w]||a[n+w]){const i=n*4;d[i]=16;d[i+1]=10;d[i+2]=40;d[i+3]=255}}
  c.putImageData(im,0,0);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(small,x+X0*s,y+Y0*s,w/q*s,h/q*s);ctx.restore();
}
return{LOOK,STYLES,draw}})();
