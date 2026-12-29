// Alba from behind. She is not drawn with code: she is the 1990s anime drawing made in Midjourney, cut in pieces by arte/alba-noventas/pieza.py.
// Every piece keeps the place it had in the drawing, so all the numbers here are points of that drawing (1024 x 1024).
// Alba.draw(ctx, t, state): origin = the middle of her neck in the room. state: typing hands, wind, and what she is doing.
const Alba=(()=>{
let c;const K=1.445,NX=470,NY=280,DX=-16,DY=-135; // K: drawing to room; NX, NY: her neck in the drawing; DX, DY: where it goes
const PIECES={cuerpo:[330,255,310,385],cabeza:[360,80,270,216],pluma:[540,8,170,132],punta:[340,256,110,64],'brazo-d':[540,315,90,230],'brazo-i':[310,315,100,215],'ante-d':[590,380,65,150],mano:[-63,-98.5,126,126],'manga-d':[-65,-128,130,151.5],'manga-i':[-65,-122,130,145.5]};
const A={},ready=Promise.all(Object.keys(PIECES).map(n=>new Promise(r=>{const i=A[n]=new Image();i.onload=i.onerror=r;i.src=`art/noventas-${n}.webp`})));
const mix=(a,b,k)=>a+(b-a)*k,mid=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k)],clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),soft=x=>{x=clamp(x);return x*x*(3-2*x)};
const piece=n=>{const i=A[n],[x,y,w,h]=PIECES[n];if(i.naturalWidth)c.drawImage(i,x,y,w,h)};
const turn=(x,y,r)=>{c.translate(x,y);c.rotate(r);c.translate(-x,-y)};
const room=([x,y])=>[(x-NX)*K+DX,(y-NY)*K+DY],page=([x,y])=>[(x-DX)/K+NX,(y-DY)/K+NY];
// arms: shoulder, elbow and hand as they are in the drawing
const ARM={1:{s:[574,350],e:[598,512],h:[620,418],k:'d'},'-1':{s:[368,345],e:[352,500],h:[400,430],k:'i'}};
// an arm that moves: the drawn sleeve from shoulder to elbow, the same sleeve made narrower for the forearm, and her glove
function arm(q,E,H){
  const a=ARM[q],ang=(p,r)=>Math.atan2(r[1]-p[1],r[0]-p[0]),len=(p,r)=>Math.hypot(r[0]-p[0],r[1]-p[1]);
  const f=ang(E,H),W=[H[0]-Math.cos(f)*30,H[1]-Math.sin(f)*30];
  c.save();c.translate(...W);c.rotate(f+Math.PI/2);c.scale(q,1);piece('mano');c.restore();
  c.save();c.translate(...E);c.rotate(f+Math.PI/2);c.scale(.92,(len(E,W)+3)/(q>0?128:122));piece('manga-'+a.k);c.restore();
  c.save();c.translate(...a.s);c.rotate(ang(a.s,E));c.scale(len(a.s,E)/len(a.s,a.e),1);c.rotate(-ang(a.s,a.e));c.translate(-a.s[0],-a.s[1]);piece('brazo-'+a.k);c.restore()}

/* s: hit (0 to 1), left (which hand), key (-1 to 1), nod ; act: {name, k} name: drink, eat, scratch, feather, drawer */
function draw(ctx,t,s){
  c=ctx;c.save();const wind=Math.sin(t*1.3)+Math.sin(t*2.9)*.3,X=s.act,k=X?X.k:0,up=X?soft(Math.min(k/.2,(1-k)/.2)):0,name=X?.name,meal=name==='drink'||name==='eat',side=name==='drink'?-1:1,late=name==='scratch'||name==='feather',a=ARM[side];
  c.translate(DX,DY+Math.sin(t*1.7)*1.6);c.scale(K,K);c.translate(-NX,-NY);
  let E,H;if(X){
    const T=page(s.reach||[side*280,-140]),go=(p,r,u,v)=>mid(p,r,soft((k-u)/(v-u)));
    if(late){const L=name==='scratch';E=mid(a.e,L?[652,250]:[668,262],up);H=mid(a.h,L?[505+Math.sin(k*70)*7,160+Math.cos(k*70)*5]:[596+Math.sin(k*40)*4,150+Math.cos(k*40)*3],up);
      const o=Math.sin(up*Math.PI)*46;E[0]+=o;H[0]+=o*1.3} // the arm goes around, not through her
    else if(name==='drawer'){const V=page(s.from),e1=[652,425],e2=[655,440];H=k<.2?go(a.h,V,0,.2):k<.4?[V[0]+Math.sin(k*60)*5,V[1]]:k<.68?go(V,T,.4,.68):k<.78?T:go(T,a.h,.78,1);E=k<.4?go(a.e,e1,0,.2):k<.78?go(e1,e2,.4,.68):go(e2,a.e,.78,1)}
    else{const D=name==='drink',e1=D?[300,432]:[655,448],e2=D?[292,402]:[652,420],M=D?[396,258]:[566,262];
      H=k<.12?go(a.h,T,0,.12):k<.24?T:k<.38?go(T,M,.24,.38):k<.72?[M[0],M[1]+Math.sin(k*50)*(D?.4:2)]:k<.86?go(M,T,.72,.86):go(T,a.h,.86,1);
      E=k<.24?go(a.e,e1,0,.12):k<.72?go(e1,e2,.24,.38):k<.86?go(e2,e1,.72,.86):go(e1,a.e,.86,1)}}
  draw.hand=X?room(H):null;
  const tapR=!s.left?s.hit||0:0,tapL=s.left?s.hit||0:0,sip=name==='drink'?soft(Math.min((k-.38)/.08,(.74-k)/.08)):0,bite=name==='eat'&&k>.42&&k<.72?Math.sin(k*60)*.02:0;
  // she leans a little to the side she reaches for
  if(X&&!late)turn(470,620,side*.02*up);
  if(X&&!late){arm(side,E,H);c.save();c.translate(NX,NY);c.scale(1/K,1/K);c.translate(-DX,-DY);s.held?.(room(H),k);c.restore();}
  // head: it nods with each key, goes back to drink and moves a little with every bite
  c.save();c.translate(0,(s.nod||0)*3+sip*2);turn(500,268,Math.sin(t*.7)*.012+sip*.06+bite+(name==='scratch'?up*-.04+Math.sin(k*70)*.008*up:0)+(name==='feather'?up*-.02:0));
  piece('cabeza');turn(576,130,wind*.03+(name==='feather'?Math.sin(k*40)*.12*up:0));piece('pluma');c.restore();
  // resting arms, with the hand that types
  if(!(X&&side<0)){c.save();turn(368,345,tapL*.012);piece('brazo-i');c.restore()}
  if(!(X&&side>0)){c.save();turn(606,505,(s.key||0)*.03);c.translate(0,tapR*5);c.save();c.translate(624,444);c.rotate(-.1+tapR*.05);piece('mano');c.restore();piece('ante-d');c.restore();c.save();turn(574,350,-tapR*.008);piece('brazo-d');c.restore()}
  c.save();turn(446,278,wind*.035);piece('punta');c.restore();
  piece('cuerpo');
  if(X&&late)arm(side,E,H);
  c.restore();
}
return{draw,ready,redo(){}};
})();
