// The post office: everything that is drawn. The room is 1600 x 900 units; We look from right behind Alba: she, the typewriter and the customer are at x 800.
// It is painted in layers, from far to near: sky and street, people outside, wall and window, customer, glass and counter, desk, Alba.
// The view moves a little with the pointer and each layer moves a different distance (DEPTH), so the office looks deep.
const Scene=(()=>{
const cv=document.getElementById('cv'),cx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK='#1d1a33',W=1600,H=1100,COUNTER=520,SPOT=800;
const img=f=>{const i=new Image();i.src=f;return i},LOGO=img('logo.webp'),DESK=img('desk.webp'),FLY=img('tross-fly.webp'),TROSS=img('tross.webp'),ART={};for(const n of['maquina','teclas','carro','taza','radio','dona0','dona1','dona2','dona3','dona4','suelta0','suelta1','suelta2','suelta3','choco0','choco1','choco2','choco3','concha0','concha1','concha2','concha3','galleta0','galleta1','galleta2','galleta3','pastelito0','pastelito1','pastelito2','pastelito3','lampara0','lampara1','campana','lapices','paquete','sello','cartas','cajon'])ART[n]=img(`art/${n}.webp`);
const pic=(i,x,y,h)=>{if(i.complete&&i.naturalWidth){const w=h*i.naturalWidth/i.naturalHeight;c.drawImage(i,x-w/2,y-h,w,h)}};
let vw=0,vh=0,k=1,ox=0,oy=0,dpr=1,room=null,t=0,camx=0,camy=0,aimx=0,aimy=0,aimed=0;
const DEPTH={street:17,wall:9,who:5,glass:2,desk:-4,alba:-10};
const layer=n=>{const d=DEPTH[n],q=calm?0:st.shake*7;cx.setTransform(dpr*k,0,0,dpr*k,dpr*(ox+camx*d*k+Math.sin(t*90)*q),dpr*(oy+camy*d*k*.5+Math.cos(t*70)*q))};
const st={lamp:true,bite:0,sweet:0,power:null,weather:'snow',before:null,fade:1,lips:null,mood:null,moodT:0,wave:0,act:null,call:null,tune:null,used:{},who:null,walk:0,dir:0,done:null,talk:0,keys:0,hit:0,hand:0,line:0,give:0,seal:null,shake:0,door:0,lean:0,nod:0};
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x),mixn=(a,b,x)=>a+(b-a)*x;
/* ---- small drawing tools ---- */
let c=cx;
const P=(d,fill,line=INK,w=4)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(line&&w){c.strokeStyle=line;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(p)}return p};
const inside=(d,f)=>{c.save();c.clip(new Path2D(d));f();c.restore()};
const R=(x,y,w,h,fill,line=INK,lw=4,r=6)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(line&&lw){c.strokeStyle=line;c.lineWidth=lw;c.stroke()}};
const O=(x,y,rx,ry,fill,line=INK,lw=4,a=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,a,0,7);if(fill){c.fillStyle=fill;c.fill()}if(line&&lw){c.strokeStyle=line;c.lineWidth=lw;c.stroke()}};
const grad=(x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g};
const glow=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---- the room, painted once ---- */
const WEATHER={ // sky, far and near houses, windows with light, ground, what falls, light inside the office
 snow:{sky:['#27346f','#5b5aa3','#e58a72','#ffc27a'],far:'#4c4d8c',near:'#2e2f63',lit:.42,floor:'#d9def2',cap:1,shade:'#1f1f4a',lamp:1},
 sun:{sky:['#3f9be0','#8fd0f4','#d9f1fb','#fff1cf'],far:'#93a9cf',near:'#6e86b4',lit:.05,floor:'#cdbd9c',trees:'#5f9a54',shade:'#33466f',in:'rgba(255,240,200,.10)',shaft:1},
 fall:{sky:['#e88a4a','#f5b56a','#fbd596','#ffeccb'],far:'#a9776a',near:'#7f4e4c',lit:.2,floor:'#c39a6a',trees:'#d9762b',shade:'#4a2b3a',in:'rgba(255,190,110,.10)',shaft:1},
 rain:{sky:['#39455f','#586880','#7e8fa0','#a9b6bd'],far:'#56647f',near:'#38455f',lit:.5,floor:'#5d6c82',wet:1,shade:'#1d2840',in:'rgba(60,90,150,.10)',lamp:1},
 storm:{sky:['#171c33','#2b3350','#454e6c','#6a708a'],far:'#343c5b',near:'#1f263f',lit:.55,floor:'#3b455e',wet:1,shade:'#0f1428',in:'rgba(30,40,110,.16)',lamp:1},
 night:{sky:['#050822','#0f1644','#252a68','#4a3f7f'],far:'#23285a',near:'#12163a',lit:.6,floor:'#3a3f70',shade:'#090b22',in:'rgba(20,20,90,.14)',lamp:1,stars:1}};
const VIEWS={};
function street(name){if(VIEWS[name])return VIEWS[name];const w=WEATHER[name],v=document.createElement('canvas'),old=c;v.width=W*1.25;v.height=640*1.25;c=v.getContext('2d');c.scale(1.25,1.25);
  c.fillStyle=grad(0,90,0,590,...w.sky);c.fillRect(0,60,W,580);seed=7;
  if(w.stars){for(let i=0;i<190;i++){c.globalAlpha=.4+rnd()*.6;O(rnd()*W,70+rnd()*300,.8+rnd()*1.5,.8+rnd()*1.5,'#fff',null)}c.globalAlpha=1;glow(650,185,130,'rgba(255,246,210,.4)');O(650,185,34,34,'#fff3cf',null);O(640,177,6,6,'rgba(210,190,150,.6)',null);O(662,195,9,8,'rgba(210,190,150,.5)',null)}
  if(name==='sun'){glow(650,180,260,'rgba(255,250,215,.95)');O(650,180,36,36,'#fffbe2',null)}if(name==='fall')glow(1080,330,330,'rgba(255,236,170,.8)');
  const row=(y,cols,wmin,h0,h1,lit)=>{let x=-20;while(x<1620){const a=wmin+rnd()*80,h=h0+rnd()*(h1-h0),roof=26+rnd()*30;c.fillStyle=grad(0,y-h,0,y,cols,cols);c.fillRect(x,y-h,a,h);c.beginPath();c.moveTo(x-6,y-h);c.lineTo(x+a/2,y-h-roof);c.lineTo(x+a+6,y-h);c.fill();
    if(w.cap){c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.moveTo(x-6,y-h);c.lineTo(x+a/2,y-h-roof-2);c.lineTo(x+a+6,y-h);c.lineTo(x+a/2,y-h-roof+12);c.fill()}else{c.fillStyle='rgba(20,10,40,.2)';c.beginPath();c.moveTo(x+a/2,y-h-roof);c.lineTo(x+a+6,y-h);c.lineTo(x+a/2,y-h);c.fill()}
    c.fillStyle='rgba(20,10,40,.12)';c.fillRect(x+a*.72,y-h,a*.28,h);c.fillStyle=cols;c.fillRect(x+a*.66,y-h-roof*.9,13,26);
    for(let i=16;i<a-20;i+=30)for(let j=18;j<h-30;j+=40){const on=rnd()<lit;c.fillStyle=on?(rnd()<.75?'#ffd27a':'#ffae5c'):'rgba(20,16,50,.24)';c.fillRect(x+i,y-h+j,13,19);if(on){c.fillStyle='rgba(120,60,30,.5)';c.fillRect(x+i+6,y-h+j,1.5,19);c.fillRect(x+i,y-h+j+9,13,1.5)}}x+=a+4}};
  row(520,w.far,90,150,270,w.lit*.8);c.fillStyle=`rgba(255,255,255,${name==='storm'||name==='night'?.02:.1})`;c.fillRect(0,300,W,230);row(565,w.near,120,80,190,w.lit*1.1);
  if(w.trees)for(const x of[330,610,980,1180,1420]){R(x-5,470,10,90,'#5a3a2c',null,0,2);for(let i=0;i<9;i++){const a=rnd()*6.3,b=rnd()*34;O(x+Math.cos(a)*b,448+Math.sin(a)*b*.8,24+rnd()*10,20+rnd()*8,i%3?w.trees:'rgba(255,240,160,.35)',null)}}
  c.fillStyle=w.floor;c.beginPath();c.moveTo(0,548);c.quadraticCurveTo(500,528,900,550);c.quadraticCurveTo(1300,566,1600,544);c.lineTo(1600,640);c.lineTo(0,640);c.fill();if(w.wet)for(let i=0;i<40;i++){c.fillStyle=`rgba(255,214,140,${.05+rnd()*.13})`;c.fillRect(rnd()*W,552+rnd()*44,20+rnd()*60,2)}
  c.fillStyle='#1b1b3d';c.fillRect(596,250,9,320);R(578,210,44,48,w.lamp?'#ffe39c':'#c9d3dc','#1b1b3d',6,6);if(w.lamp)glow(600,234,150,'rgba(255,214,120,.55)');
  c=old;return VIEWS[name]=v}
function glassSign(){ // painted on the outside of the glass, so from inside we read it backwards
  c.save();c.translate(420,0);c.scale(-1,1);c.textAlign='center';c.lineJoin='round';
  const word=(s,y,size,arc)=>{c.font=`${size}px "Rye","Rockwell",serif`;const ws=[...s].map(l=>c.measureText(l).width+7),tw=ws.reduce((a,b)=>a+b);let x=-tw/2;[...s].forEach((l,i)=>{const m=x+ws[i]/2;c.save();c.translate(m,y+arc*(m/tw*2)**2);c.rotate(arc*m/tw/tw*6);c.fillStyle='rgba(20,18,50,.55)';c.fillText(l,-4,5);c.lineWidth=7;c.strokeStyle='#7c4312';c.strokeText(l,0,0);c.fillStyle='#ffd566';c.fillText(l,0,0);c.restore();x+=ws[i]})};
  word('POST',212,78,12);word('OFFICE',296,70,0);
  c.strokeStyle='#ffd566';c.lineWidth=5;for(const s of[-1,1]){c.beginPath();c.moveTo(s*30,322);c.quadraticCurveTo(s*80,317,s*140,326);c.stroke()}O(0,323,8,8,'#ffd566',null);c.restore();
}
function paintRoom(){
  room=document.createElement('canvas');room.width=W*1.25;room.height=900*1.25;const old=c;c=room.getContext('2d');c.scale(1.25,1.25);
  glassSign();
  // shine on the glass
  c.fillStyle='rgba(255,255,255,.07)';for(const x of[150,240,860,1120]){c.beginPath();c.moveTo(x+150,90);c.lineTo(x+210,90);c.lineTo(x-60,600);c.lineTo(x-120,600);c.fill()}
  // the wall around the window: holes for the window and the door
  const hole=new Path2D('M-20-20H1620V640H-20ZM250 96V560H1230V96ZM1330 110V640H1540V110Z');c.fillStyle='#1f5a58';c.fill(hole,'evenodd');c.save();c.clip(hole,'evenodd');c.fillStyle='rgba(255,255,255,.05)';for(let x=0;x<1600;x+=44)c.fillRect(x,0,20,640);c.restore();
  const frame='#7a4322';for(const[x,y,w,h]of[[232,80,1016,24],[232,548,1016,30],[232,80,24,490],[1224,80,24,490]])R(x,y,w,h,frame,INK,4,3);
  // brass mail boxes on the left wall
  R(20,120,196,450,'#5a3018',INK,5,6);for(let i=0;i<3;i++)for(let j=0;j<7;j++){const x=32+i*59,y=132+j*61;R(x,y,53,55,grad(x,y,x+53,y+55,'#e9b757','#b97b28'),'#5a3018',3,4);R(x+11,y+9,31,14,'#3b2417','#7c4c1a',2,2);O(x+27,y+38,5,5,'#5a3018',null);if((i*3+j)%4===1){c.fillStyle='#fff6df';c.fillRect(x+13,y+11,24,9)}}
  // the floor behind the counter
  c.fillStyle='#3c2a35';c.fillRect(-20,600,1640,60);
  c=old;
}
function doorLeaf(open){ // 0 closed, 1 open
  const w=210*(1-.62*open),x=1330;c.save();P(`M${x} 110H${x+w}V640H${x}Z M${x+w*.14} 150V430H${x+w*.86}V150Z`,null,null);const d=new Path2D(`M${x} 110H${x+w}V640H${x}ZM${x+w*.14} 150V430H${x+w*.86}V150Z`);c.fillStyle=open>.3?'#6b2d1c':'#8f3f25';c.fill(d,'evenodd');c.strokeStyle=INK;c.lineWidth=4;c.stroke(d);
  c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x+w*.2,150,w*.2,280);R(x+w*.18,470,w*.64,130,'#7a3420',INK,3,4);O(x+w*.9,455,8*(1-.4*open),10,'#ffd566',INK,3);
  if(open<.5){c.save();c.translate(x+w/2,300);c.scale(-(1-.62*open),1);R(-48,-22,96,40,'#fff6df',INK,3,5);c.fillStyle='#b3261e';c.font='26px "Rye","Rockwell",serif';c.textAlign='center';c.fillText('OPEN',0,8);c.restore()}c.restore();
  R(1312,92,18,548,'#7a4322',INK,4,3);R(1540,92,18,548,'#7a4322',INK,4,3);R(1312,84,246,24,'#7a4322',INK,4,3);
  const s=Math.sin(t*22)*.5*st.bell;c.save();c.translate(1435,108);c.rotate(s);P('M-4 0H4V10Q18 14 20 38H-20Q-18 14-4 10Z','#ffd566',INK,3);O(0,42,6,6,'#b97b28',INK,3);c.restore();
}
// shadows in the street: different people, and some things on wheels
const WALK=[],shade=()=>WEATHER[st.weather].shade;let wait=0;
const SHAPES={
 man(b){ell2(0,-150,17,21);rr(-27,-130,54,96,18);c.fillRect(-24,-172,48,8);c.fillRect(-15,-192,30,24);legs(b)},
 woman(b){ell2(0,-146,16,19);ell2(-6,-150,21,20);tri(-16,-128,16,-128,40,-34,-40,-34);legs(b,.7)},
 umbrella(b){ell2(0,-146,16,19);rr(-24,-126,48,92,16);c.fillRect(20,-196,5,90);c.beginPath();c.arc(22,-186,62,Math.PI,0);c.fill();legs(b)},
 child(b){for(const x of[-34,34]){const t=x<0?1:.62;c.save();c.translate(x,0);c.scale(t,t);ell2(0,-146,18,21);rr(-25,-126,50,92,16);legs(b+(x>0?1:0));c.restore()}c.fillRect(-20,-74,44,7)},
 dog(b){c.save();c.translate(-34,0);SHAPES.man(b);c.restore();rr(34,-48,58,24,11);ell2(98,-56,15,12);c.fillRect(104,-58,16,8);for(const x of[40,82])c.fillRect(x+Math.sin(b*2+x)*5,-30,7,30);c.lineWidth=3;c.beginPath();c.moveTo(-10,-80);c.quadraticCurveTo(30,-50,72,-46);c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(36,-42);c.quadraticCurveTo(20,-60,26+Math.sin(b*3)*6,-70);c.stroke()},
 bike(b){c.lineWidth=5;for(const x of[-46,46]){c.beginPath();c.arc(x,-32,31,0,7);c.stroke()}c.beginPath();c.moveTo(-46,-32);c.lineTo(-12,-74);c.lineTo(34,-74);c.lineTo(46,-32);c.moveTo(-12,-74);c.lineTo(4,-30);c.lineTo(34,-74);c.lineTo(32,-94);c.stroke();ell2(8,-162,16,19);c.lineWidth=26;c.beginPath();c.moveTo(-12,-92);c.lineTo(4,-128);c.stroke();c.lineWidth=11;c.beginPath();c.moveTo(4,-124);c.lineTo(32,-94);c.moveTo(-10,-84);c.lineTo(16+Math.sin(b*2)*8,-58);c.lineTo(4+Math.sin(b*2)*10,-24);c.stroke()},
 car(b){rr(-150,-70,300,54,20);c.beginPath();c.moveTo(-92,-66);c.quadraticCurveTo(-70,-124,-30,-124);c.lineTo(40,-124);c.quadraticCurveTo(78,-120,98,-66);c.fill();for(const x of[-88,88])ell2(x,-16,25,25);c.fillStyle='rgba(255,220,130,.9)';ell2(146,-50,8,9);c.fillStyle='rgba(255,220,130,.16)';tri(150,-56,150,-44,330,-4,330,-104);c.fillStyle='rgba(255,214,140,.35)';tri(-74,-72,-30,-114,2,-114,2,-72);tri(12,-72,12,-114,42,-114,72,-72);c.fillStyle=shade()},
 tross(){c.globalAlpha=1;pic(FLY,0,-250+Math.sin(t*3)*14,92)},
 old(b){c.save();c.rotate(.1);ell2(8,-134,16,19);rr(-24,-116,48,84,18);c.fillRect(-14,-156,44,8);c.restore();c.lineWidth=5;c.beginPath();c.moveTo(30,-70);c.lineTo(40+Math.sin(b)*8,0);c.stroke();legs(b,.6)}};
const ell2=(x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()},rr=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},tri=(...p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
const legs=(b,k=1)=>{c.lineWidth=15;for(const q of[-1,1]){c.beginPath();c.moveTo(q*7,-42);c.lineTo(q*7+Math.sin(b)*q*17*k,-3);c.stroke()}};
function passers(){
  const wet=WEATHER[st.weather].wet,kinds=Object.keys(SHAPES).filter(q=>wet?!['bike','dog'].includes(q):q!=='umbrella'||st.weather==='snow');if(wet)kinds.push('umbrella','umbrella','umbrella');if(t>wait&&WALK.length<3){const last=WALK.at(-1)?.k;let k;do k=kinds[Math.random()*kinds.length|0];while(k===last||k==='tross');const d=Math.random()<.5?1:-1,v=k==='car'?250:k==='bike'||k==='tross'?130:k==='old'?28:44+Math.random()*26;WALK.push({k,d,v,x:d>0?60:1640,far:Math.random()<.35});wait=t+4+Math.random()*7}
  for(let i=WALK.length;i--;){const w=WALK[i];w.x+=w.d*w.v*step;if(w.x<-200||w.x>1900){WALK.splice(i,1);continue}const z=w.far?.72:1;c.save();c.globalAlpha=w.far?.55:.85;c.translate(w.x,(w.far?536:566)-(w.k==='car'||w.k==='tross'?0:Math.abs(Math.sin(w.x*.06))*4));c.scale(z*w.d,z);c.fillStyle=c.strokeStyle=shade();c.lineCap='round';SHAPES[w.k](w.x*.07*w.d);c.restore()}}
let step=.016;
const FLAKES=[...Array(70)].map(()=>[Math.random()*1000,Math.random()*480,1.5+Math.random()*3,20+Math.random()*40]);
const CLOUDS=[[300,170,1,7],[720,140,.7,5],[1240,210,1.2,9]],LEAVES=[...Array(26)].map(()=>[Math.random()*1500,Math.random()*480,40+Math.random()*50,Math.random()*6]),RUN=[...Array(26)].map(()=>[256+Math.random()*960,Math.random()*420,8+Math.random()*22,2+Math.random()*2.6]);let bolt=null,nextBolt=6,star=0;
// what moves outside: clouds, birds, leaves, rain, lightning, stars, snow
function falls(name,a){const w=WEATHER[name];c.save();c.globalAlpha=a;
  if(name==='sun'||name==='fall')for(const[x,y,z,v]of CLOUDS){const u=(x+t*v)%1700-60;c.fillStyle='rgba(255,255,255,.82)';for(const[p,q,r]of[[-50,6,24],[-20,-10,32],[18,-6,30],[50,8,22]]){c.beginPath();c.arc(u+p*z,y+q*z,r*z,0,7);c.fill()}c.fillRect(u-54*z,y+6*z,108*z,22*z)}
  if(name==='sun')for(let i=0;i<4;i++){const x=(t*46+i*46)%2300-200,y=250+Math.sin(t+i)*12+i*9,f=Math.sin(t*9+i)*8;P(`M${x-13} ${y-f}Q${x-5} ${y-5} ${x} ${y}Q${x+5} ${y-5} ${x+13} ${y-f}`,null,'#3b4a70',2.6)}
  if(name==='fall')for(const f of LEAVES){const y=104+(f[1]+t*f[2])%470,x=(f[0]+t*70+Math.sin(t*1.4+f[3])*46)%1560+30;c.save();c.translate(x,y);c.rotate(t*1.6+f[3]);c.scale(1,.5+.5*Math.abs(Math.sin(t*2+f[3])));P('M-9 0Q0-8 9 0Q0 8-9 0Z',f[3]>3?'#c8481e':'#f0a92e','rgba(90,40,10,.6)',1);c.restore()}
  if(w.wet){c.strokeStyle='rgba(205,222,245,.5)';c.lineWidth=2;c.beginPath();for(let i=0;i<(name==='storm'?130:85);i++){const y=104+(i*97+t*(620+i%5*60))%470,x=250+(i*211.7-y*.22+1600)%1300;c.moveTo(x,y);c.lineTo(x-5,y+24)}c.stroke()}
  if(name==='storm'&&!calm){if(t>nextBolt){let x=350+Math.random()*800,y=100,d=`M${x} ${y}`;while(y<430){x+=(Math.random()-.5)*70;y+=30+Math.random()*30;d+=`L${x} ${y}`}bolt={d,k:1};nextBolt=t+9+Math.random()*9}if(bolt){bolt.k-=step*1.6;if(bolt.k<=0)bolt=null;else{c.globalAlpha=a*bolt.k;c.fillStyle='rgba(190,205,255,.28)';c.fillRect(0,60,W,560);P(bolt.d,null,'rgba(200,215,255,.6)',9);P(bolt.d,null,'#fff',3)}}}
  if(w.stars){const q=(t%11)/11;if(q<.09&&!calm){const x=420+q*3600,y=130+q*900;P(`M${x} ${y}L${x-70} ${y-18}`,null,'rgba(255,255,255,.8)',2.5)}for(let i=0;i<9;i++)O(290+i*103,130+(i*67)%150,1.6+Math.sin(t*3+i*2)*1,1.6+Math.sin(t*3+i*2)*1,'#fff',null)}
  if(name==='snow'){c.fillStyle='rgba(255,255,255,.88)';for(const f of FLAKES){const y=104+(f[1]+t*f[3])%470,x=250+(f[0]*1.32+Math.sin(t*.6+f[1])*16)%1290;c.beginPath();c.arc(x,y,f[2],0,7);c.fill()}}c.restore()}
function outside(){layer('street');c.save();c.beginPath();c.rect(236,84,1000,490);c.rect(1320,100,230,545);c.clip();const n=st.weather,o=st.fade<1&&st.before;c.drawImage(street(o||n),0,0,W,640);if(o){c.globalAlpha=st.fade;c.drawImage(street(n),0,0,W,640);c.globalAlpha=1;falls(o,1-st.fade)}passers();falls(n,o?st.fade:1);c.restore()}
// on the window: snow on the ledge, or drops that run down
function onGlass(){const n=st.weather,w=WEATHER[n],a=st.fade<1?st.fade:1;c.save();c.globalAlpha=a;if(w.cap){c.fillStyle='#fff';for(let x=250,i=0;x<1225;x+=36,i++){c.beginPath();c.ellipse(x+18,550,26,7+i*7%5,0,Math.PI,0);c.fill()}}
  if(w.wet)for(const d of RUN){const y=108+(d[1]+t*d[2])%420;c.strokeStyle='rgba(225,238,255,.22)';c.lineWidth=d[3]*.7;c.beginPath();c.moveTo(d[0]+Math.sin(y*.05)*3,y-34);c.lineTo(d[0]+Math.sin(y*.07)*3,y);c.stroke();O(d[0]+Math.sin(y*.07)*3,y,d[3],d[3]*1.3,'rgba(235,245,255,.6)',null)}c.restore()}

/* ---- the envelope ---- */
function envelope(x,y,s,a){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);R(-88,-58,176,116,'#fff3d6',INK,4,5);P('M-86-54L0 14L86-54',null,'#b98d52',3);O(0,8,15,15,'#c22f3d',INK,3);c.restore()}

/* ---- the counter with its security glass, the desk, the typewriter and Alba ---- */
function beam(){c.fillStyle='rgba(20,14,40,.28)';c.fillRect(-1600,100,4800,20);R(-1600,-60,4800,164,grad(0,0,0,104,'#6a3819','#8d5027'),INK,5,0);c.fillStyle='rgba(0,0,0,.16)';c.fillRect(-1600,74,4800,10);R(-1600,96,4800,9,'#e2aa48',INK,2,0);
  // the lamps: rendered in 3D, hanging from the beam
  for(const x of[330,1270]){const i=ART[st.lamp?'lampara1':'lampara0'],sw=calm?0:Math.sin(t*.9+x)*.012+(st.lampT||0)*Math.sin(t*9)*.05;if(shown(i)){const h=196,w=h*i.naturalWidth/i.naturalHeight;c.save();c.translate(x,92);c.rotate(sw);c.drawImage(i,-w/2,-26,w,h);if(st.lamp){c.globalCompositeOperation='lighter';glow(0,h-62,150,'rgba(255,190,90,.34)');c.globalCompositeOperation='source-over'}c.restore()}}}
// the security glass: clean, so we can see the face, with the logo engraved on one side
function glass(){
  c.fillStyle='rgba(190,225,255,.07)';c.fillRect(244,104,964,404);
  c.save();c.globalAlpha=.94;R(1000,116,196,82,'rgba(236,244,252,.8)','rgba(255,255,255,.85)',3,12);c.drawImage(BLUE,1016,126,164,36.8);c.fillStyle='#1c2f7a';c.textAlign='center';c.font='italic 800 14.5px Nunito,sans-serif';c.fillText('Words that open roads',1098,184);c.restore();
  // reflections
  for(const[a,b]of[[430,60],[520,22],[1080,70]])P(`M${a+110} 104H${a+110+b}L${a+b-60} 506H${a-60}Z`,'rgba(255,255,255,.1)',null);
  // speaking hole
  c.save();c.translate(238,118);c.translate(800,352);c.scale(.72,.72);c.translate(-800,-352);O(800,352,35,35,'rgba(226,170,72,.95)',INK,4);O(800,352,26,26,'#7a5a22',null);for(let i=0;i<7;i++){const q=i/6*6.283,r=i<6?15:0;O(800+Math.cos(q)*r,352+Math.sin(q)*r,4.6,4.6,'#1d1a33',null)}c.restore();
  // a paper stuck on the glass
  c.save();c.translate(1118,262);c.rotate(.05);c.scale(.92,.92);R(-62,-46,124,96,'#fff6df',INK,3,3);c.fillStyle='#b3261e';c.font='22px Rye,serif';c.textAlign='center';c.fillText('PLEASE',0,-14);c.fillStyle=INK;c.font='800 17px Nunito,sans-serif';c.fillText('speak slowly',0,10);c.fillText('and clearly',0,31);c.fillStyle='rgba(255,220,130,.85)';c.fillRect(-22,-56,44,16);c.restore();
  for(const q of[236,1200])R(q,100,16,410,grad(q,0,q+16,0,'#f3cd74','#a9772a'),INK,4,3);
}
function counter(){R(-1600,COUNTER-14,4800,30,'#a9632f',INK,5,0);c.fillStyle='rgba(255,220,150,.35)';c.fillRect(-1600,COUNTER-9,4800,6);R(-1600,COUNTER+16,4800,110,grad(0,536,0,650,'#6a3819','#4a2513'),INK,5,0);for(let x=-1460;x<3000;x+=200)R(x,COUNTER+30,168,72,null,'rgba(0,0,0,.3)',4,4);
  sprite(ART.paquete,1366,520,170);sprite(ART.lapices,292,524,140);sprite(ART.campana,1160,526-(st.bell>.8?3:0),96);
  // brass tray under the glass, where the letters pass
  P('M690 506H910L934 532H666Z',grad(0,506,0,532,'#f3cd74','#b07d2c'),INK,4);P('M706 511H894L908 524H692Z','#6d4a18',null)}
function desk(){
  c.fillStyle='#8a4a22';c.fillRect(-1600,632,4800,2000);if(DESK.complete&&DESK.naturalWidth){c.imageSmoothingEnabled=true;for(const x of[-1500,0,1500])c.drawImage(DESK,x+50,632,1502,1100-632+40)}
  c.fillStyle=grad(0,632,0,672,'rgba(20,8,4,.5)','rgba(20,8,4,0)');c.fillRect(-1600,632,4800,40);P('M-1600 632H3200',null,INK,4);
  // a green leather mat under the typewriter
  P('M548 672H1052L1138 958H462Z',grad(0,672,0,958,'#1d5552','#123b3a'),'rgba(10,20,20,.7)',3);P('M560 683H1040L1120 946H480Z',null,'#c9973f',2.5);
  // letters, stamps and ink
  sprite(ART.cartas,1330,790,196);sprite(ART.sello,1322,930,176);
  // the pool of light of the lamps
  if(st.lamp){glow(800,760,560,'rgba(255,196,110,.2)')}
  if(WEATHER[st.weather].shaft){c.save();c.globalAlpha=(st.fade<1?st.fade:1)*.9;for(const x of[430,700,980])P(`M${x} 632H${x+150}L${x+10} 1100H${x-190}Z`,'rgba(255,236,180,.09)',null);c.restore()}}
/* ---- the typewriter: rendered in 3D (arte/objetos.py). maquina = body, teclas = the same with every key down, carro = the carriage ---- */
const TW={x:494,y:424,w:612,h:471},KEYS={"1":[0.2362,0.5298],"2":[0.2936,0.5298],"3":[0.351,0.5298],"4":[0.4084,0.5298],"5":[0.4658,0.5298],"6":[0.5232,0.5298],"7":[0.5806,0.5298],"8":[0.638,0.5298],"9":[0.6955,0.5298],"0":[0.7529,0.5298],"Q":[0.244,0.6097],"W":[0.3021,0.6097],"E":[0.3602,0.6097],"R":[0.4183,0.6097],"T":[0.4765,0.6097],"Y":[0.5346,0.6097],"U":[0.5927,0.6097],"I":[0.6508,0.6097],"O":[0.709,0.6097],"P":[0.7671,0.6097],"A":[0.2589,0.6915],"S":[0.3178,0.6915],"D":[0.3767,0.6915],"F":[0.4355,0.6915],"G":[0.4944,0.6915],"H":[0.5533,0.6915],"J":[0.6121,0.6915],"K":[0.671,0.6915],"L":[0.7298,0.6915],"Z":[0.2672,0.7754],"X":[0.3268,0.7754],"C":[0.3864,0.7754],"V":[0.4461,0.7754],"B":[0.5057,0.7754],"N":[0.5653,0.7754],"M":[0.6249,0.7754],",":[0.6845,0.7754],".":[0.7442,0.7754],"_papel":[0.5,0.1158],"_golpe":[0.5,0.1817],"_cesta":[0.5,0.3219]," ":[0.5,0.8557]},at=(p,q=TW)=>[q.x+p[0]*q.w,q.y+p[1]*q.h],shown=i=>i&&i.complete&&i.naturalWidth;
function typewriter(){
  if(!shown(ART.maquina))return;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const off=st.ring?mixn(-34,30,ease(1-st.ring)):30-(st.line%34)*1.9,[px,py]=at(KEYS._papel),up=Math.min(26,st.line*.4),w=88;
  // the paper goes behind the roller
  P(`M${px+off-w} ${py+26}L${px+off-w+3} ${py-40-up}Q${px+off} ${py-47-up} ${px+off+w-3} ${py-40-up}L${px+off+w} ${py+26}Z`,grad(px+off-w,0,px+off+w,0,'#e9dfc9','#fffaf0','#efe6d2'),'#6d6253',1.6);c.fillStyle='#4b4860';for(let r=0,n=st.line;n>0&&r<4;r++,n-=34){const len=Math.min(n,34);c.fillRect(px+off-68,py-30-(Math.ceil(st.line/34)-1-r)*13,len*4,3)}
  c.drawImage(ART.maquina,TW.x,TW.y,TW.w,TW.h);
  if(st.hit>.25&&KEYS[st.key]&&shown(ART.teclas)){const[x,y]=at(KEYS[st.key]);c.save();c.beginPath();if(st.key===' ')c.rect(x-104,y-14,208,30);else c.ellipse(x,y+2,14.5,13,0,0,7);c.clip();c.drawImage(ART.teclas,TW.x,TW.y,TW.w,TW.h);c.restore()}
  if(shown(ART.carro))c.drawImage(ART.carro,TW.x+off,TW.y,TW.w,TW.h);
  if(st.hit>.3){const a=at(KEYS._cesta),b=at(KEYS._golpe);P(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,null,'#3a3d49',5);P(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,null,'#e9edf2',2.6)}
}
/* ---- things she can use. Each one has a place, a size and what happens ---- */
const MUG={x:484,y:752,h:206},DONUT={x:1112,y:762,h:172},RADIO={x:446,y:522,h:232},NECK=[800,838];
const KNOB=[[.141,.239],[.308,.239]],SWEETS=['donut','chocolate donut','concha','cookie','cupcake'],SWEET=['suelta','choco','concha','galleta','pastelito'];
// how far each sweet is drawn above the plate, and its size
const sweet=(x,y,bite,s=1,a=0)=>{const i=ART[SWEET[st.sweet]+Math.min(3,bite)],tall=st.sweet===4;sprite(i,x,y-(tall?12*s:0),DONUT.h*s*(tall?1.35:1),a)};
const sprite=(i,x,y,h,a=0)=>{if(!shown(i))return;const w=h*i.naturalWidth/i.naturalHeight;c.save();c.translate(x,y);c.rotate(a);c.drawImage(i,-w/2,-h,w,h);c.restore()};

function things0(dt){ // on the counter
  // the radio, with its dial
  sprite(ART.radio,RADIO.x,RADIO.y,RADIO.h);const dx=RADIO.x+RADIO.h*(.262),dy=RADIO.y-RADIO.h*(.385),dw=RADIO.h*.262,dh=RADIO.h*.168;
  c.save();c.beginPath();c.rect(dx-dw/2,dy-dh/2,dw,dh);c.clip();if(st.tune!==null){glow(dx,dy,dw*.8,'rgba(255,236,170,.75)')}else{c.fillStyle='rgba(60,30,10,.55)';c.fillRect(dx-dw/2,dy-dh/2,dw,dh)}c.fillStyle='#4a2208';for(let i=0;i<17;i++)c.fillRect(dx-dw*.42+i*dw*.0525,dy-dh*.12,1,i%4?4:8);const f=st.tune===null?87:st.freq||87;st.needle=(st.needle||87)+(f-(st.needle||87))*Math.min(1,dt*5);st.vol=(st.vol||0)+((st.tune===null?0:1)-(st.vol||0))*Math.min(1,dt*7);c.fillStyle='#c81e1e';c.fillRect(dx-dw*.42+(st.needle-87)/21*dw*.84-1,dy-dh*.4,2,dh*.8);c.restore();
  // the two knobs: the first turns it on and off, the second looks for a station
  KNOB.forEach(([a,b],i)=>{const x=RADIO.x+RADIO.h*a,y=RADIO.y-RADIO.h*b,q=i?(st.needle-87)*.27-2.4:-2.4+st.vol*3;c.strokeStyle='#ffe9b0';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(x+Math.sin(q)*2,y-Math.cos(q)*2);c.lineTo(x+Math.sin(q)*7.5,y-Math.cos(q)*7.5);c.stroke()});if(st.tune!==null)O(RADIO.x+RADIO.h*.2245,RADIO.y-RADIO.h*.3,2.6,2.6,'#ff5a3c',null);
  if(st.tune!==null&&!st.quiet&&!calm)for(let i=0;i<3;i++){const q=(t*.45+i/3)%1,x=RADIO.x-60+i*36+Math.sin(t*2+i*2)*8,y=RADIO.y-112-q*62;c.globalAlpha=Math.sin(q*3.14)*.9;c.fillStyle='#ffd566';c.font='700 24px Nunito,sans-serif';c.textAlign='center';c.fillText(i%2?'♪':'♫',x,y);c.globalAlpha=1}
}
function things(dt){
  const A=st.act;if(A){A.k+=dt/A.d;for(const e of A.at)if(!e.ok&&A.k>=e[0]){e.ok=1;e[1]()}if(A.k>=1)st.act=null}
  st.ring=Math.max(0,(st.ring||0)-dt*1.6);st.lampT=Math.max(0,(st.lampT||0)-dt*.7);
  // when the plate is empty she looks for something else in the drawer
  if(st.bite>3&&!st.act&&!st.seal){st.hungry=(st.hungry||0)+dt;if(st.hungry>2.2&&st.sfx)drawer(st.sfx)}else st.hungry=0;
  // the mug and the donut are on the desk unless she has them in her hand
  const hold=A&&A.k>.12&&A.k<.86;if(!(hold&&A.name==='drink')){sprite(ART.taza,MUG.x,MUG.y,MUG.h);if(!calm)for(const q of[-1,1])P(`M${MUG.x-12+q*13} ${MUG.y-184}Q${MUG.x-12+q*13+Math.sin(t*1.6+q)*13} ${MUG.y-208} ${MUG.x-12+q*13} ${MUG.y-234}`,null,'rgba(255,255,255,.2)',6)}
  const inHand=A&&(A.name==='eat'&&hold||A.name==='drawer'&&A.k<.74);if(st.sweet===0&&!inHand)sprite(ART['dona'+st.bite],DONUT.x,DONUT.y,DONUT.h);else{sprite(ART.dona4,DONUT.x,DONUT.y,DONUT.h);if(!inHand&&st.bite<4){O(DONUT.x,DONUT.y-DONUT.h*.42,48,20,'rgba(40,16,10,.22)',null);sweet(DONUT.x,DONUT.y,st.bite)}}
  // a soft light shows what can be touched, until it is used once
  if(!st.seal)for(const[n,x,y]of[['power',RADIO.x+RADIO.h*.141,RADIO.y-RADIO.h*.239],['radio',RADIO.x+RADIO.h*.308,RADIO.y-RADIO.h*.239],['mug',MUG.x-14,MUG.y-100],['donut',DONUT.x,DONUT.y-90],['head',800,NECK[1]-300]])if(!st.used[n]){const q=(Math.sin(t*2.6+x)+1)/2;c.globalAlpha=.35+.5*q;c.strokeStyle='#fff3b0';c.lineWidth=3;c.beginPath();c.arc(x,y,13+q*7,0,7);c.stroke();c.globalAlpha=.9;if(n!=='power'&&n!=='radio')O(x,y,4,4,'#fff3b0',null);c.globalAlpha=1}
}
function person(){
  c.save();c.translate(...NECK);c.scale(1.06,1.06);const D=st.act?.name==='drawer';if(D){const q=st.act.k,z=ease(Math.min(q/.16,(.62-q)/.12));if(z>0){c.save();c.scale(1/1.06,1/1.06);sprite(ART.cajon,318,(H-NECK[1])+250-238*z,270);c.restore()}}
  const h=st.act&&(st.act.name==='drink'?[MUG.x+34-NECK[0],MUG.y-88-NECK[1]]:[DONUT.x-34-NECK[0],DONUT.y-60-NECK[1]]).map(v=>v/1.06);
  Alba.draw(c,calm?0:t,{hit:st.hit,left:st.hand,key:st.keyx||0,finger:st.finger||0,nod:st.nod,act:st.act,reach:h,from:[296,176],held:([x,y],q)=>{if(D){if(q>.34&&q<.74)sweet(x+4,y+58,0,.94);return}if(q<.12||q>.86)return;if(st.act.name==='drink')sprite(ART.taza,x-30,y+84,MUG.h,q>.4&&q<.7?.5*ease(Math.min((q-.4)/.08,(.7-q)/.08)):0);else if(st.bite<4||st.act.was<3)sweet(x+(q>.24&&q<.8?-26*ease(Math.min((q-.24)/.14,(.8-q)/.08)):22),y+(q>.24&&q<.8?40:62),q<.5?st.act.was:st.act.was+1,.94)}});c.restore();
  if(st.crumbs)for(const p of st.crumbs){p.y+=p.v*step*60;p.v+=.25*step*60;p.x+=p.u*step*60;O(p.x,p.y,p.r,p.r*.8,p.c,null)}
}
// comic words, for the sounds that you can see
function pop(text,x,y,a,d,col){st.pop={text,x,y,a,d,col,t:0}}
function pops(){const m=st.pop;if(m){m.t+=step;const k=m.t/m.d;if(k>=1)st.pop=null;else{const z=calm?1:ease(Math.min(k*7,1))*(1+.12*Math.max(0,1-Math.abs(k-.16)*9));c.save();c.translate(m.x,m.y-(calm?0:k*26));c.rotate(m.a);c.scale(z,z);c.globalAlpha=Math.min(1,(1-k)*4);c.font='40px Rye,serif';c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=9;c.strokeText(m.text,0,0);c.fillStyle=m.col;c.fillText(m.text,0,0);c.restore()}}
  if(st.puff>0&&!calm){st.puff-=step*.7;const k=1-st.puff;for(let i=0;i<3;i++){c.globalAlpha=Math.max(0,.4*(1-k));O(NECK[0]-180-k*70-i*16,NECK[1]-215-k*50+i*9,10+k*18-i*3,8+k*13-i*2,'#fff',null)}c.globalAlpha=1}}
function toast(){pops();const m=st.toast;if(!m)return;m.t-=step;if(m.t<=0){st.toast=null;return}c.save();c.globalAlpha=Math.min(1,m.t*3);c.font='800 20px Nunito,sans-serif';c.textAlign='center';const w=c.measureText(m.text).width+34;R(m.x-w/2,m.y-24,w,38,'#fffaf0',INK,3,10);c.fillStyle=INK;c.fillText(m.text,m.x,m.y+2);c.restore()}
// what is under the pointer
const near=(x,y,a,b,r,s=r)=>((x-a)/r)**2+((y-b)/s)**2<1;
function hit(px,py){if(st.seal)return null;const r=cv.getBoundingClientRect(),X=(px-r.left-ox)/k,Y=(py-r.top-oy)/k;let x=X-camx*DEPTH.alba,y=Y-camy*DEPTH.alba*.5;
  if(near(x,y,NECK[0]+225,NECK[1]-450,115,72))return'feathers';if(near(x,y,NECK[0]+10,NECK[1]-290,175,130))return'head';x=X-camx*DEPTH.desk;y=Y-camy*DEPTH.desk*.5;if(near(x,y,MUG.x,MUG.y-100,72,104))return'mug';if(near(x,y,DONUT.x,DONUT.y-86,84,66))return'donut';for(const i of[0,1])if(near(x,y,RADIO.x+RADIO.h*KNOB[i][0]+(i?8:-8),RADIO.y-RADIO.h*KNOB[i][1],26,32))return i?'radio':'power';if(near(x,y,RADIO.x+RADIO.h*.262,RADIO.y-RADIO.h*.385,42,24))return'radio';if(near(x,y,RADIO.x-34,RADIO.y-70,92,80))return'power';if(y>430&&y<545&&x>640&&x<960)return"carriage";if(near(x,y,1160,488,48,42))return'bell';if(near(x,y,330,196,76,56)||near(x,y,1270,196,76,56))return'lamp';if(st.who&&!st.dir&&near(x,y,SPOT,300,120,190))return'who';if(y>110&&y<430&&((x>256&&x<600)||(x>1000&&x<1210)))return'window';return null}
// begin(name, seconds, [moment, function]...): one thing at a time
const begin=(name,d,...at)=>{st.act={name,k:0,d:calm?d*.7:d,at:at.map(a=>[...a]),was:st.bite}};
function drawer(fx){st.sweet=(st.sweet+1)%SWEETS.length;begin('drawer',3.4,[.05,fx.drawer],[.5,fx.drawer],[.74,()=>{fx.cup();st.bite=0;st.toast={text:`A ${SWEETS[st.sweet]}!`,x:DONUT.x-20,y:DONUT.y-150,t:1.8}}]);st.hungry=0}
function act(n,fx){
  if(!n)return false;st.used[n]=1;st.sfx=fx;if(n==='who'){mood('happy',1.3);return true}if(n==='power'){fx.power();return true}
  if(n==='lamp'){st.lamp=!st.lamp;st.lampT=1;fx.click();return true}if(n==='bell'){st.bell=1;fx.bell();return true}if(n==='carriage'){st.ring=1;fx.carriage();return true}
  if(n==='window'){if(!WALK.some(w=>w.k==='tross'))WALK.push({k:'tross',d:1,v:210,x:120,far:false});fx.whoosh();return true}
  if(n==='radio'){fx.radio();return true}
  if(st.act)return false;
  if(n==='mug')begin('drink',3.8,[.14,fx.cup],[.44,()=>{fx.sip();pop('Sluuurp!',NECK[0]-250,NECK[1]-330,-.14,1.3,'#8fd3ff')}],[.76,()=>{pop('Ahh…',NECK[0]-240,NECK[1]-300,.06,1,'#fff3c9');st.puff=1}],[.86,fx.cup]);
  if(n==='donut'){if(st.bite>3){drawer(fx);return true}begin('eat',3.2,[.46,()=>{fx.crunch();pop('Crunch!',NECK[0]+262,NECK[1]-290,.1,1,'#ffb3c7');st.bite++;st.crumbs=calm?null:[...Array(9)].map(()=>({x:NECK[0]+110+Math.random()*50,y:NECK[1]-175,u:Math.random()*3-.6,v:-1-Math.random()*2,r:2+Math.random()*3,c:Math.random()<.4?['#e0567c','#4a2412','#f29ab0','#3a1a0c','#fff0dc'][st.sweet]:'#c98a45'}))}],[.8,fx.chew]);if(st.bite===3)st.act.d*=.8}
  if(n==='head')begin('scratch',2.2,[.3,fx.scratch],[.5,fx.scratch]);if(n==='feathers')begin('feather',2.4,[.3,fx.feather],[.55,fx.feather]);return true}
/* ---- closing, stamping and sending the letter ---- */
const MARKS=[[-10,-6,-.12,m=>{O(0,0,62,62,null,'#1c2f7a',6);O(0,0,44,44,null,'#1c2f7a',4);txt('OFFICE',30,'#1c2f7a',13);c.drawImage(BLUE,-39,-26,78,17.5);txt('POST',12,'#1c2f7a',16)}],[138,-66,.08,()=>{R(-74,-26,148,52,null,'#c22f3d',6,5);txt('AIR MAIL',10,'#c22f3d',29)}],[-40,96,-.05,()=>{R(-104,-24,208,48,null,'#1f7a5a',6,5);txt('FIRST CLASS',10,'#1f7a5a',27)}],[-196,30,.1,()=>{R(-50,-24,100,48,null,'#c22f3d',6,5);txt('PAID',11,'#c22f3d',31)}],[190,64,-.16,()=>{O(0,0,56,42,null,'#1c2f7a',6);txt('SENT',11,'#1c2f7a',31)}]];
const txt=(s,y,col,size)=>{c.fillStyle=col;c.font=`${size}px "Rye",serif`;c.textAlign='center';c.fillText(s,0,y)};
// her hand with the stamp: a posed 3D hand inked like the rest of Alba (arte/mano-sello)
const HAND=new Image();HAND.src='art/mano-sello.webp';
// times in seconds: the letter goes in, the flap closes, five stamps, away
// the logo in blue ink, for the envelope and the stamp
const BLUE=document.createElement('canvas');BLUE.width=828;BLUE.height=186;const ink=()=>{const b=BLUE.getContext('2d');b.clearRect(0,0,828,186);b.globalCompositeOperation='source-over';b.drawImage(LOGO,0,0,828,186);b.globalCompositeOperation='source-in';b.fillStyle='#1c2f7a';b.fillRect(0,0,828,186)};LOGO.addEventListener('load',ink);if(LOGO.complete&&LOGO.naturalWidth)ink();
const TM={in:.75,flap:1.05,first:1.3,gap:.34,away:3.15,end:3.75};
function sealing(){
  const q=st.seal,a=q.t,cxm=(vw/2-ox)/k,cy=Math.max(330,Math.min(520,(vh/2-oy)/k)),z=Math.min(1.45,vw/k/680);let dx=0;for(let i=0;i<5;i++)if(!q.hits[i]&&a>=TM.first+i*TM.gap){q.hits[i]=1;st.shake=1;q.onHit?.(i)}
  c.fillStyle=`rgba(24,14,40,${.62*ease(a*5)*(1-ease((a-TM.away-.3)*4))})`;c.fillRect(-1600,-400,4800,2900);
  if(a>TM.away)dx=ease((a-TM.away)/.55)*(vw/k/2+420)*1;
  c.save();c.translate(cxm+dx,cy+(1-ease(a*4))*560);c.scale(z,z);c.rotate(-.03+dx*.0002);
  const flap=ease((a-TM.in)/(TM.flap-TM.in)),into=ease((a-.2)/(TM.in-.2));
  P('M-260-150H260V170H-260Z','#e2bf85');if(flap<.5)P(`M-260-150L0 ${-150-190*(1-2*flap)}L260-150Z`,'#f0d7a4');
  if(into<1||flap<.5){c.save();c.beginPath();c.rect(-300,-900,600,1068);c.clip();c.translate(0,-300*(1-into));R(-228,-130,456,270,'#fffaf0',INK,4,3);c.fillStyle='#5b5870';for(let i=0;i<5;i++)c.fillRect(-190,-92+i*34,i===4?210:370,7);c.restore()}
  const front=ease((flap-.5)*2);
  if(front<=0){P('M-260-150L0 50L260-150V170H-260Z','#fff3d6');P('M-260 170L-40 14M260 170L40 14',null,'#b98d52',4)}
  else{R(-260,-150,520,320,'#fff3d6',INK,5,8);c.save();c.beginPath();c.roundRect(-258,-148,516,316,7);c.clip();for(let i=-300;i<300;i+=52){c.fillStyle=i/52&1?'#c22f3d':'#2f6cc0';for(const y of[-150,154]){c.beginPath();c.moveTo(i,y);c.lineTo(i+26,y);c.lineTo(i+16,y+16);c.lineTo(i-10,y+16);c.fill()}}c.restore();
    c.drawImage(BLUE,-236,-122,196,44);c.fillStyle='#1c2f7a';c.font='italic 700 15px Nunito,sans-serif';c.textAlign='left';c.fillText('Words that open roads',-232,-60);
    R(158,-130,84,100,'#fff',INK,2.5,2);R(164,-124,72,88,'#8fd0ee',null,0,0);pic(TROSS,200,-52,62);c.fillStyle='#1c2f7a';c.font='800 11px Nunito,sans-serif';c.textAlign='center';c.fillText('TROSS AIR',200,-40);
    MARKS.forEach(([x,y,r,f],i)=>{if(q.hits[i]){c.save();c.translate(x,y);c.rotate(r);c.globalAlpha=.88;f();c.restore()}});
    // the hand with the stamp
    if(a>TM.flap&&a<TM.away){const n=(a-TM.first)/TM.gap,i=Math.max(0,Math.min(4,Math.round(n))),d=Math.min(1,Math.abs(n-i)*2),j=Math.max(0,Math.min(4,n)),lo=Math.floor(j),hi=Math.min(4,lo+1),m=ease(j-lo),x=mixn(MARKS[lo][0],MARKS[hi][0],m),y=mixn(MARKS[lo][1],MARKS[hi][1],m)-150*Math.sin(d*Math.PI/2)-(n>4?(n-4)*500:0)-(n<0?-n*160:0);
      c.save();c.translate(x,y);if(HAND.naturalWidth)c.drawImage(HAND,-110*.96,-305*.96,990*.96,1110*.96);c.restore()}}
  c.restore();
  if(a>=TM.end){const f=q.done;st.seal=null;f?.()}
}
/* ---- the face of the customer: it blinks, looks around, talks with the recording and reacts ---- */
const mood=(n,d)=>{st.mood=n;st.moodT=d},F={mouth:0,round:0,blink:0,brow:0,worry:0,happy:0,smile:.3,look:0,down:0,turn:0,tilt:0,arm:0,wave:0};let blinkAt=2,lookAt=0,gaze=[0,.5];
function living(dt){
  if(st.moodT>0&&(st.moodT-=dt)<=0)st.mood=null;if(t>blinkAt+.16)blinkAt=t+1.6+Math.random()*3.4;if(t>lookAt){gaze=st.talk?[Math.random()*.7-.35,.35]:[[0,.7],[0,.5],[-.7,.1],[.6,.1],[0,.6]][Math.random()*5|0];lookAt=t+1.2+Math.random()*2.4}
  const v=st.talk?(st.lips?st.lips():Math.sin(t*13)>0?2:0):0,m=st.mood,go=(n,x,v)=>F[n]+=(x-F[n])*Math.min(1,dt*v);
  go('mouth',v&3,26);go('round',v>3?1:0,20);F.blink=t>blinkAt?1:0;go('happy',m==='happy'?1:0,14);go('worry',m==='worry'?1:0,9);go('smile',m==='happy'?1:m==='worry'?-.1:.45,8);go('brow',m==='worry'?.6:m==='happy'?.8:st.talk?.3+.5*Math.max(0,Math.sin(t*1.7)):0,7);
  go('look',gaze[0],9);go('down',gaze[1],9);go('turn',st.dir?-.7*(1-ease(st.walk)*.9)*st.dir:gaze[0]*.6+Math.sin(t*.8)*.1,6);go('tilt',m==='worry'?.07:Math.sin(t*(st.talk?2.3:.9))*(st.talk?.035:.016),7);go('arm',Math.max(st.give,st.talk?.35+.25*Math.sin(t*3.1):0),7);go('wave',st.wave,6);return F}
function draw(dt){
  if(!vw)return;step=dt;t+=calm?dt*.3:dt;c=cx;st.hit=Math.max(0,st.hit-dt*9);st.shake=Math.max(0,st.shake-dt*6);st.bell=Math.max(0,(st.bell||0)-dt*.8);st.nod=Math.max(0,st.nod-dt*3);
  if(st.dir){st.walk+=st.dir*dt/(calm?.5:1.8);if(st.walk>=1||st.walk<=0){st.walk=st.walk>=1?1:0;const out=st.dir<0;st.dir=0;if(out)st.who=null;const f=st.done;st.done=null;f?.()}}
  st.door+=((st.who&&st.dir&&st.walk<.38?1:0)-st.door)*Math.min(1,dt*7);
  // the view follows the pointer, slowly; with no pointer it moves a little by itself
  aimed=Math.max(0,aimed-dt*.25);const idle=1-Math.min(1,aimed),gx=aimx*(1-idle)+Math.sin(t*.32)*.55*idle,gy=aimy*(1-idle)+Math.sin(t*.23)*.4*idle;if(calm)camx=camy=0;else{camx+=(gx-camx)*Math.min(1,dt*2.6);camy+=(gy-camy)*Math.min(1,dt*2.6)}
  if(st.fade<1)st.fade=Math.min(1,st.fade+dt/2.6);
  cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#4a2513';cx.fillRect(0,0,vw,vh);layer('wall');c.fillStyle='#1f5a58';c.fillRect(-1600,-300,1620,960);c.fillRect(1580,-300,1620,960);
  outside();layer('wall');c.drawImage(room,0,0,W,900);onGlass();doorLeaf(st.door);
  layer('who');if(st.who){const L=People.LOOK[st.who],fine=People.STYLES[style].fine,e=ease(st.walk),S1=L.kid?.72:.8,s=mixn(.58,S1,e),x=mixn(1432,SPOT,e),old=Math.floor(t*10)/10,n=st.walk*22,bob=st.dir?Math.abs(Math.sin((fine?n:Math.floor(n))/22*24))*11*s:fine?Math.sin(t*1.9)*1.6:Math.round(Math.sin(old*1.9))*2,y=mixn(430,612,e)+(L.kid?mixn(60,56,e):0);
    People.draw(c,st.who,{...living(dt),back:st.dir<0,env:!st.gone,time:t,at:S1},x,y-bob,s,style)}
  const w=WEATHER[st.weather];if(w.in){c.save();c.globalAlpha=st.fade;c.fillStyle=w.in;c.fillRect(-1600,-300,4800,960);c.restore()}
  layer('glass');glass();beam();counter();things0(dt);layer('desk');desk();typewriter();things(dt);
  if(st.fly){st.fly.t+=dt/.65;const e=ease(st.fly.t);envelope(mixn(800,1010,e),mixn(500,740,e)-Math.sin(e*3.14)*60,mixn(.7,1.1,e),mixn(0,.14,e));if(st.fly.t>=1){const f=st.fly.done;st.fly=null;f?.()}}
  layer('glass');if(st.talk&&!st.seal){const x=1068,y=396;P(`M${x-78} ${y-38}Q${x-78} ${y-56} ${x-58} ${y-56}H${x+58}Q${x+78} ${y-56} ${x+78} ${y-38}V${y+20}Q${x+78} ${y+38} ${x+58} ${y+38}H${x-58}Q${x-78} ${y+38} ${x-78} ${y+20}V${y+4}L${x-118} ${y-22}L${x-78} ${y-18}Z`,'#fff',INK,5);for(let i=-3;i<4;i++){const q=10+Math.abs(Math.sin(t*9+i*1.3))*26;R(x+i*17-4,y-9-q/2,8,q,'#e8452c',null,0,4)}}
  layer('alba');person();
  if(!st.lamp){c.fillStyle='rgba(14,10,46,.5)';c.fillRect(-1600,-300,4800,2900)}
  layer('desk');toast();
  if(st.seal){st.seal.t+=dt;sealing()}
}
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;dpr=Math.min(2,devicePixelRatio||1);vw=r.width;vh=r.height;cv.width=vw*dpr;cv.height=vh*dpr;k=Math.max(vh/H,vw/W);if(k*H>vh*1.12)k=vh*1.12/H;if(vw/k<740)k=vw/740;
  ox=vw/2-800*k;oy=Math.min(0,Math.max(vh-H*k,60-104*k))} // the beam at the top always has room for the score
let style='anime';
const SKIES=Object.keys(WEATHER);
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{aimx=Math.max(-1,Math.min(1,e.clientX/innerWidth*2-1));aimy=Math.max(-1,Math.min(1,e.clientY/innerHeight*2-1));aimed=3},{passive:true});
return{st,draw,size,hit,act,mood,SKIES,
  sky(n){if(!WEATHER[n]||n===st.weather)return;st.before=st.weather;st.weather=n;st.fade=calm?1:0},
  boot(){paintRoom();size()},
  look(s){if(People.STYLES[s])style=s},
  enter(id,f){Object.assign(st,{who:id,walk:0,dir:1,done:f,gone:false,give:0,wave:0,mood:null,moodT:0,bell:1,line:0});F.happy=F.wave=F.mouth=F.arm=0},
  leave(f){st.bell=0;st.wave=0;st.dir=-1;st.done=f},
  key(ch){st.hit=1;const u=ch.toUpperCase(),K=KEYS[u]||KEYS[' '];st.key=KEYS[u]?u:' ';st.keyx=(K[0]-.5)*2;st.hand=u===' '?!st.hand:K[0]<.5;st.finger=(K[0]*37|0)%4},
  give(f){st.give=1;setTimeout(()=>{st.gone=true;st.fly={t:0,done:f}},260)},
  seal(onHit,done){st.seal={t:0,hits:[],onHit,done}},still(o){Object.assign(st,o)}}
})();
