// FreeWay Post Office: a customer dictates, the student types it, reads it aloud and the letter is stamped and sent.
{
const $=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// level: [name, note, extra listens, may slow down, points for each word]
const LEVELS={easy:['Easy','4 to 6 words',99,true,10],normal:['Normal','8 to 11 words',3,true,15],hard:['Hard','17 to 21 words',2,false,20],expert:['Expert','28 to 34 words',2,false,25]};
const ROUND=10,MARK=[['High',100],['Cruise',95],['Low',90]],READ=.8; // READ: how much of the letter the microphone must understand
let level=LEVELS[store.get('fwplay_post_level','')]?store.get('fwplay_post_level',''):'easy',mute=store.get('fwplay_mute',false),G=null,ac=null,sound=null;
const S=Scene.st;let look=People.STYLES[store.get('fwplay_post_style','')]?store.get('fwplay_post_style',''):'anime';Scene.look(look);

/* ---- sound ---- */
const audio=()=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac};
const env=(v,d,at)=>{const g=ac.createGain(),t=ac.currentTime+at;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(ac.destination);return g};
const tone=(f,d,v=.12,at=0,type='sine',to)=>{if(mute)return;audio();const o=ac.createOscillator(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(env(v,d,at));o.start(t);o.stop(t+d)};
let hiss=null;const noise=(d,v,freq,at=0)=>{if(mute)return;audio();if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const b=hiss.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=hiss;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;s.connect(f);f.connect(env(v,d,at));s.start(ac.currentTime+at,Math.random()*.2,d)};
// recorded effects, made by radio/efectos.py
const clips={},clip=(n,v)=>{if(mute)return;audio();(clips[n]=clips[n]||fetch(`radio/fx/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).catch(()=>{delete clips[n];return null})).then(b=>{if(!b)return;const q=ac.createBufferSource(),g=ac.createGain();q.buffer=b;g.gain.value=v;q.connect(g);g.connect(ac.destination);q.start()})};
const FX={key(){noise(.045,.5,2600+Math.random()*900);tone(190,.05,.1,0,'triangle',90)},bell(){tone(1568,.7,.09);tone(2093,.9,.08,.13)},ding(){tone(2637,.9,.1)},thud(){tone(130,.2,.55,0,'sine',42);noise(.09,.6,500)},whoosh(){noise(.4,.3,900)},wrong(){tone(196,.22,.09,0,'sawtooth');tone(155,.32,.09,.18,'sawtooth')},right(){[523,659,784].forEach((f,i)=>tone(f,.25,.1,i*.08))},paper(){noise(.16,.28,4200)},click(){noise(.03,.5,1800);tone(900,.03,.05,0,'square')},carriage(){noise(.4,.22,1500);tone(2637,.8,.09,.36)},dial(){for(let i=0;i<4;i++)noise(.13,.16,900+Math.random()*3200,i*.08);tone(1400,.3,.02,0,'sine',420)},drawer(){noise(.34,.34,420);noise(.06,.4,900,.3);tone(120,.12,.25,.3,'sine',60)},cup(){tone(1250,.12,.07);noise(.04,.3,3000)},sip(){clip('sip',.75)},crunch(){clip('bite',.8)},chew(){clip('chew',.6)},knob(){clip('knob',.9)},press(){clip('press',.9)},scratch(){for(let i=0;i<5;i++)noise(.05,.16,3300,i*.09)},feather(){for(let i=0;i<3;i++)noise(.12,.12,5200,i*.13)}};
// one recording at a time; talk: the customer's speech bubble moves
function play(file,{rate=1,talk=false,then}={}){hush();if(mute&&!talk){then?.();return}const a=sound=new Audio(`voice/${file}.mp3`);a.preservesPitch=true;a.playbackRate=rate;S.talk=talk?1:0;const lips=MOUTH[file];S.lips=lips?()=>a.paused?0:+(lips[a.currentTime*12|0]||0):null;const end=()=>{if(sound!==a)return;S.talk=0;sound=null;then?.()};a.onended=end;a.onerror=()=>{if(sound===a&&talk&&G?.step!=='send')say('The recording did not load. Press Hear it again.','bad');end()};a.play().catch(()=>{if(sound===a&&talk&&G?.step!=='send')say('Press Hear it again to listen.','bad');end()})}
// the spelled words of a customer come in one file, voice/ID-spell.mp3; SPELL says where each one starts and how many bytes it has
const packs={},pack=id=>packs[id]=packs[id]||fetch(`voice/${id}-spell.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete packs[id];return null});
function playWord(id,w){hush();audio();const me=sound={pause(){try{src?.stop()}catch(e){}}};let src=null;S.talk=0;S.lips=null;const fail=()=>{if(sound===me){hush();say('The recording did not load. Press Hear it again.','bad')}};
  pack(id).then(b=>{const p=SPELL[id]?.[w];if(!b||!p)return fail();return new Promise((ok,no)=>ac.decodeAudioData(b.slice(p[0],p[0]+p[1]),ok,no)).then(d=>{if(sound!==me)return;src=ac.createBufferSource();src.buffer=d;src.connect(ac.destination);S.talk=1;src.onended=()=>{if(sound===me){S.talk=0;sound=null}};src.start()})}).catch(fail)}
function hush(){const a=sound;sound=null;S.talk=0;if(a){a.onended=a.onerror=null;a.pause()}}

// a word that has no clear recording is not offered
for(const c of CLIENTS)for(const k in c.spell)c.spell[k]=c.spell[k].filter(w=>SPELL[c.id]?.[w]);
/* ---- the radio: one station for each decade. It goes quiet while anybody speaks or the microphone listens ---- */
const NAMES=[['swing40','Swing Street','1940s, swing',88.1],['bolero50','Bolero Nights','1950s, bolero',90.5],['surf60','Surf Radio','1960s, surf rock',92.3],['rock70','Highway Rock','1970s, rock',93.7],['salsa70','Salsa Caliente','1970s, salsa',95.3],['disco70','Disco Lights','1970s, disco',96.9],['synth80','Neon FM','1980s, synth pop',98.5],['cumbia90','Cumbia Total','1990s, cumbia',100.1],['bachata90','Bachata Azul','1990s, bachata',101.7],['pop00','Pop 2000','2000s, dance pop',103.3],['lofi20','Lo-fi Desk','Today, lo-fi',104.9],['news','Time Radio','News from any year',107.3]];
const NEWS=['1789-paris','1815-waterloo','1876-boston','1886-newyork','1889-paris','1903-kittyhawk','1910-mexico','1912-atlantic','1922-egypt','1928-london','1945-tokyo','1953-everest','1957-moscow','1968-mexico','1969-moon','1989-berlin','1994-southafrica'];
let station=store.get('fwplay_post_radio',1),out=null,tuned=null,turn=0;const songs={};if(station!==null&&!NAMES[station])station=1;S.tune=station;S.freq=station===null?87:NAMES[station][3];
const quiet=()=>!G||document.hidden||S.talk||!!sound&&sound!==true||listening||G.step==='send';
const song=n=>songs[n]=songs[n]||fetch(`radio/${NAMES[n][0]}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).catch(()=>{delete songs[n];return null});
let lastOn=station??1;
function tune(n,noisy=true){station=n;if(n!==null)lastOn=n;S.tune=n;if(n!==null)S.freq=NAMES[n][3];store.set('fwplay_post_radio',n);const me=++turn;audio();if(!out){out=ac.createGain();out.gain.value=0;out.connect(ac.destination)}try{tuned?.stop()}catch(e){}tuned=null;newsOff();if(noisy){FX.knob();if(n!==null)FX.dial()}
  S.toast={text:n===null?'Radio off':`${NAMES[n][3]}  ${NAMES[n][1]}, ${NAMES[n][2].split(',')[0]}`,x:470,y:388,t:2.4};radioUI();if(n===null)return;if(NAMES[n][0]==='news'){tuned={stop(){}};newsOn(noisy?.6:.1);return}
  song(n).then(b=>{if(me!==turn)return;if(!b){S.toast={text:'This station did not load',x:470,y:388,t:2.4};return}const q=tuned=ac.createBufferSource();q.buffer=b;q.loop=true;
    // the mp3 adds a little silence at both ends: the loop leaves it out
    const d=b.getChannelData(0),w=b.length/ac.sampleRate;let a=0;while(a<d.length*.01&&Math.abs(d[a])<.0015)a++;q.loopStart=Math.min(.06,a/ac.sampleRate);q.loopEnd=w;q.connect(out);q.start(ac.currentTime+(noisy?.35:0),q.loopStart)})}
// Time Radio: a bulletin of short stories in a new order every time. A story that somebody interrupts starts again when it is quiet
let paper=null;const story=f=>songs[f]=songs[f]||fetch(`radio/news/${f}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).catch(()=>{delete songs[f];return null});
function newsOff(){const p=paper;paper=null;if(p?.src)try{p.src.onended=null;p.src.stop()}catch(e){}}
function newsOn(wait){const L=mix([...NEWS]);paper={list:['intro',...L.slice(0,6),'intro2',...L.slice(6)],i:0,at:performance.now()+wait*1000,src:null,busy:false}}
function newsStep(q){const p=paper;if(!p)return;if(q){if(p.src){try{p.src.onended=null;p.src.stop(ac.currentTime+.08)}catch(e){}p.src=null}p.at=performance.now()+900;return}
  if(p.src||p.busy||performance.now()<p.at)return;p.busy=true;const f=p.list[p.i%p.list.length];story(f).then(b=>{p.busy=false;if(paper!==p)return;if(!b){p.i++;p.at=performance.now()+4000;return}if(quiet())return;const z=p.src=ac.createBufferSource();z.buffer=b;z.connect(out);z.onended=()=>{p.src=null;p.i++;p.at=performance.now()+1100};z.start();story(p.list[(p.i+1)%p.list.length])})}
setInterval(()=>{if(!out)return;newsStep(quiet());const q=quiet();S.quiet=q;out.gain.setTargetAtTime(q?0:paper?.7:.42,ac.currentTime,q?.06:.45)},120);
function radioUI(){const b=$('music');b.textContent='Radio';b.setAttribute('aria-pressed',station!==null);document.querySelectorAll('#radio button').forEach((x,i)=>x.setAttribute('aria-pressed',(i<NAMES.length?i:null)===station))}
$('radio').innerHTML=NAMES.map(n=>`<button type="button"><b>${n[3]}</b> ${n[1]}<small>${n[2]}</small></button>`).join('')+'<button type="button"><b>Off</b> Silence</button>';
document.querySelectorAll('#radio button').forEach((b,i)=>b.onclick=()=>{tune(i<NAMES.length?i:null);$('radio').hidden=true;$('music').focus()});
$('music').onclick=()=>{FX.press();$('radio').hidden=!$('radio').hidden;$('music').setAttribute('aria-expanded',!$('radio').hidden);if(!$('radio').hidden)$('radio').querySelector('[aria-pressed=true]')?.focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('radio').hidden=true});document.addEventListener('pointerdown',e=>{if(!e.target.closest('#radio,#music'))$('radio').hidden=true});
// what Alba can do when somebody touches her things
const TOUCH={bell:()=>FX.bell(),click:()=>FX.click(),whoosh:()=>FX.whoosh(),cup:()=>FX.cup(),sip:()=>FX.sip(),crunch:()=>FX.crunch(),chew:()=>FX.chew(),scratch:()=>FX.scratch(),feather:()=>FX.feather(),carriage:()=>FX.carriage(),drawer:()=>FX.drawer(),radio:()=>tune(station===null?lastOn:(station+1)%NAMES.length),power:()=>{tune(station===null?lastOn:null)}};
$('cv').addEventListener('pointermove',e=>{$('cv').style.cursor=Scene.hit(e.clientX,e.clientY)?'pointer':''});$('cv').addEventListener('pointerdown',e=>{const n=Scene.hit(e.clientX,e.clientY);if(n){audio();Scene.act(n,TOUCH);if(G?.step==='type'&&matchMedia('(pointer:fine)').matches)setTimeout(()=>$('t').focus())}});

/* ---- comparing words ---- */
const words=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\$(\d+)/g,'$1 dollars').replace(/\b99\b/g,'ninety nine').replace(/\bdr\b/g,'doctor').replace(/[’`´]/g,"'").replace(/n't\b/g,' not').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ll\b/g,' will').replace(/'ve\b/g,' have').replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).map(w=>w.replace(/^'+|'+$/g,'')).filter(Boolean);
const NUMBERS={1:'one',2:'two',3:'three',4:'four',5:'five',7:'seven',10:'ten',14:'fourteen',40:'forty',60:'sixty'},SAME=[['favorite','favourite'],['read','red'],['your',"you're",'youre'],['there','their'],['by','buy','bye'],['won','one'],['hour','our'],['roses','rose'],['to','too','two'],['grandma','grandmom'],['whales','wales'],['ate','eight'],['sea','see'],['would','wood'],['new','knew'],['know','no'],['right','write'],['four','for'],['made','maid'],['hear','here'],['week','weak'],['son','sun']];
const plain=w=>NUMBERS[w]||w,typed=w=>plain(w)==='favourite'?'favorite':plain(w);
const near=(a,b)=>{if(a===b||SAME.some(g=>g.includes(a)&&g.includes(b)))return true;if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;let i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++}else{if(++d>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}}return d+(a.length-i)+(b.length-j)<=1};
// lines up two lists of words; returns for each word of the letter the position of its match, or -1
function match(want,got,eq){const n=want.length,m=got.length,T=[...Array(n+1)].map(()=>new Int16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=eq(want[i],got[j])?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);const r=Array(n).fill(-1);let i=0,j=0;while(i<n&&j<m)if(eq(want[i],got[j])&&T[i][j]===T[i+1][j+1]+1)r[i++]=j++;else if(T[i+1][j]>=T[i][j+1])i++;else j++;return r}
const eqTyped=(a,b)=>typed(a)===typed(b);

/* ---- the microphone: Claude's dictation inside the app, the browser's own anywhere else ---- */
let dict=null,ear=null,onWords=null,onEnd=null,listening=false;const Ear=window.SpeechRecognition||window.webkitSpeechRecognition;
try{window.claude?.use?.('dictation')?.then(d=>{if(!d)return;dict=d;d.onPartial(e=>onWords?.(e.text,false));d.onFinal(e=>onWords?.(e.text,true));d.onState(e=>{if(e.state==='idle'&&listening)stopped(e.reason)})}).catch(()=>{})}catch(e){}
const canHear=()=>!!(dict||Ear),keys=()=>matchMedia('(pointer:fine)').matches,MIC=()=>keys()?'Read it aloud (Enter)':'Read it aloud';
function stopped(why){listening=false;$('mic').classList.remove('on');$('mic').textContent=MIC();const f=onEnd;onEnd=null;f?.(why)}
function listen(heard,end){let done='';onEnd=end;onWords=(t,final)=>{heard((done+' '+t).trim());if(final)done=(done+' '+t).trim()};listening=true;$('mic').classList.add('on');$('mic').textContent=keys()?'Listening… Enter to stop':'Listening… press to stop';
  if(dict){Promise.resolve(dict.start({language:'en-US'})).catch(e=>{if(listening)stopped(e?.code||'error')});return}
  const r=ear=new Ear();r.lang='en-US';r.interimResults=true;r.continuous=true;r.onresult=e=>{if(ear===r)heard([...e.results].map(x=>x[0].transcript).join(' '))};r.onerror=e=>{if(ear===r){ear=null;stopped(e.error)}};r.onend=()=>{if(ear===r){ear=null;stopped('ended')}};try{r.start()}catch(e){ear=null;stopped('error')}}
function deafen(){onWords=null;onEnd=null;if(listening){listening=false;$('mic').classList.remove('on');$('mic').textContent=MIC()}if(dict)try{Promise.resolve(dict.stop()).catch(()=>{})}catch(e){}const r=ear;ear=null;try{r?.abort()}catch(e){}}

/* ---- one customer ---- */
const say=(t,c='')=>{$('msg').textContent=t;$('msg').className=c};
const show=(...on)=>{for(const i of['t','text','ok','mic','again','slow','spell','nomic'])$(i).hidden=!on.includes(i)};
const add=p=>{G.pts+=p;$('pts').textContent=G.pts};
const later=(f,ms)=>{const g=G;setTimeout(()=>{if(G===g)f()},ms)},live=f=>{const g=G;return()=>{if(G===g)f()}};
function next(){
  const g=G;deafen();hush();if(g.i>=g.list.length)return finish();
  const q=g.q=g.list[g.i],L=LEVELS[level];g.step='wait';g.tries=0;g.spelled=0;g.left=L[2];g.t0=0;g.want=words(q[level]);
  $('who').textContent='Next, please';$('n').textContent=`Letter ${g.i+1} of ${g.list.length}`;$('t').value='';show('t','ok','again');$('ok').disabled=$('again').disabled=true;say('A customer is coming in.');
  if(g.i&&g.i%2===0)Scene.sky(mix(Scene.SKIES.filter(n=>!g.skies.includes(n)))[0]||'sun');if(!g.skies.includes(S.weather))g.skies.push(S.weather);if(g.skies.length===Scene.SKIES.length)g.skies=[S.weather];
  FX.bell();if(g.i%3===1)play('alba-next');Scene.enter(q.id,live(()=>{$('who').textContent=`${q.name}, from ${q.from}`;g.step='type';if(g.q.spell[level].length)pack(g.q.id);$('ok').disabled=false;show('t','ok','again',...(L[3]?['slow']:[]),...(g.q.spell[level].length?['spell']:[]));spellUI();say(hint('Listen, and type every word.'));dictate();if(matchMedia('(pointer:fine)').matches)$('t').focus()}));
}
const hint=t=>{const n=G.q.names[level];return n?`${t} Names: ${n.replace(/\.$/,'')}.`:t};
function dictate(rate=1){const g=G;play(`${g.q.id}-${level}`,{rate,talk:true,then:()=>{g.t0=g.t0||performance.now()}});const b=$('again');b.textContent=g.left>50?'Hear it again':`Hear it again (${g.left})`;b.disabled=$('slow').disabled=g.left<1}
function hearAgain(rate){if(!G||G.left<1||!['type','read'].includes(G.step))return;if(listening)return;G.left--;dictate(rate);if(G.step==='type'&&matchMedia('(pointer:fine)').matches)$('t').focus()}
// Spell it: the customer spells one word each time, the hardest first, and it costs the points of that word
const spellUI=()=>{const g=G,n=g.q.spell[level].length-g.spelled;$('spell').textContent=n?`Spell it (−${LEVELS[level][4]})`:'No more spelling';$('spell').disabled=!n};
function spell(){const g=G;if(g?.step!=='type')return;const w=g.q.spell[level],i=g.spelled;if(i>=w.length)return;g.spelled++;g.spells++;add(-LEVELS[level][4]);spellUI();say(`Difficult word ${i+1} of ${w.length}. You lose ${LEVELS[level][4]} points.`);playWord(g.q.id,w[i]);if(matchMedia('(pointer:fine)').matches)$('t').focus()}
function check(){
  const g=G;if(g?.step!=='type')return;const got=words($('t').value);if(!got.length){say('The paper is empty. Type what you hear.','bad');return}
  const m=match(g.want,got,eqTyped),ok=m.filter(x=>x>=0).length,extra=got.length-ok,good=ok===g.want.length&&!extra;
  if(!g.tries){const c=Math.max(0,ok-Math.max(0,extra-(g.want.length-ok)));g.ok+=c;g.total+=g.want.length;add(c*LEVELS[level][4]);if(good){const s=(performance.now()-(g.t0||performance.now()))/1000,limit=6+g.want.length*2.2;if(s<limit){add(50);g.fast++}g.clean++}else g.miss.push([g.q,$('t').value])}
  g.tries++;hush();
  if(good){FX.ding();Scene.mood('happy',1.3);return toRead('Every word is correct. ')}
  FX.wrong();S.nod=1;Scene.mood('worry',2.4);
  if(g.tries>=3)return toRead('This is the letter. ','bad');
  // the student's text exactly as it was typed; only the words that are wrong are crossed out
  const used=new Set(m.filter(x=>x>=0));let at=0,crossed=0;$('text').innerHTML=$('t').value.trim().split(/(\s+)/).map(w=>{const n=words(w).length,bad=[...Array(n)].some((_,i)=>!used.has(at+i));at+=n;if(!bad)return esc(w);crossed++;const[,a,b,c]=w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/su);return`${esc(a)}<i>${esc(b)}</i>${esc(c)}`}).join('');
  $('text').hidden=false;const gone=Math.max(0,g.want.length-ok-crossed),is=(n,a)=>`${n} ${n===1?'word is':'words are'} ${a}`;say(`${[crossed?is(crossed,'wrong'):'',gone?is(gone,'missing'):''].filter(Boolean).join(' and ')}. Listen and correct ${crossed+gone===1?'it':'them'}.`,'bad');
  if(g.left<1){g.left=1}const b=$('again');b.disabled=$('slow').disabled=false;b.textContent=g.left>50?'Hear it again':`Hear it again (${g.left})`;play('alba-wrong');if(matchMedia('(pointer:fine)').matches)$('t').focus();
}
function toRead(lead,cls='good'){const g=G;g.step='read';g.reads=0;g.readAt=performance.now();$('t').blur();paint([]);say(lead+(canHear()?'Now read it back to the customer.':'Now read it aloud to the customer.'),cls);
  $('nomic').textContent=canHear()?"I can't use a microphone":'I read it aloud';show('text','again',...(canHear()?['mic']:[]),'nomic');g.left=Math.max(g.left,2);$('again').disabled=false;$('again').textContent='Hear it again';if(canHear()&&keys()){$('mic').focus();$('mic').textContent=MIC()}later(()=>{if(g.step==='read'&&!listening)play(`${g.q.id}-ask`,{talk:true})},350)}
const paint=m=>{$('text').hidden=false;$('text').innerHTML=G.q[level].split(' ').map((w,i)=>m[i]>=0?`<span class="ok">${esc(w)}</span>`:esc(w)).join(' ')};
function read(){
  const g=G;if(g?.step!=='read')return;if(listening){const f=onEnd;deafen();f?.('stopped');return}
  hush();let best=0,quietT=0,any=false;say('Read the letter to the customer.');paint([]);
  const test=()=>best>=READ*g.want.length;
  listen(t=>{if(G!==g||g.step!=='read')return;any=true;const m=match(g.want,words(t).map(plain),near),n=m.filter(x=>x>=0).length;if(n>=best){best=n;paint(m)}if(n===g.want.length){win(best);return}clearTimeout(quietT);quietT=setTimeout(()=>{if(G===g&&g.step==='read'&&listening){const f=onEnd;deafen();f?.('stopped')}},test()?900:2600)},
   why=>{clearTimeout(quietT);if(G!==g||g.step!=='read')return;if(test())return win(best);
    if(['not_granted','not-allowed','service-not-allowed','audio-capture'].includes(why)){say('The microphone is not available here. Read it aloud and continue.','bad');$('nomic').textContent='I read it aloud';return}
    if(['dismissed'].includes(why)){say('Press Read it aloud when you are ready.');return}
    g.reads++;FX.wrong();Scene.mood('worry',2.4);say(any?`I understood ${best} of ${g.want.length} words. Read it again, a little slower.`:'I did not hear you. Try again.','bad');if(g.reads>=3)$('nomic').textContent='Continue without the microphone'});
}
function win(n){const g=G;g.voice+=n;g.voiceTotal+=g.want.length;add(n*5);deliver()}
function deliver(){
  const g=G;if(g.step!=='read')return;g.step='send';deafen();hush();show('text');const bye=['bye','bye2','bye3'][Math.random()*3|0];g.eggs.push(g.q.egg[level]);say(`“${g.q[bye]}”`,'good');later(()=>{const b=document.createElement('span');b.className='egg';b.textContent=`Secret in this letter: ${g.q.egg[level]}`;$('msg').append(b)},900);FX.right();
  let said=false;play(`${g.q.id}-${bye}`,{talk:true,then:()=>{said=true}});FX.paper();Scene.mood('happy',.8);Scene.give(live(()=>{FX.paper();S.wave=1;const t0=performance.now(),away=()=>{if(G!==g)return;const d=performance.now()-t0;if(d<800||!said&&d<2800)return setTimeout(away,60);S.wave=0;Scene.leave(()=>{});Scene.seal(i=>{if(G===g)FX.thud()},live(()=>{FX.whoosh();g.sent++;g.i++;if(g.i<g.list.length&&g.i%2)play('alba-sent');const go=()=>{if(G!==g)return;S.who?setTimeout(go,120):next()};later(go,g.i<g.list.length&&g.i%2?1700:900)}))};away()}));
}
function finish(){
  const g=G,pct=g.total?Math.floor(100*g.ok/g.total):0,mark=MARK.find(m=>pct>=m[1]),key='fwplay_post_best',B=store.get(key,{}),o=B[level]||{pts:0,pct:0};G=null;show();$('who').textContent='The office is closed';$('n').textContent='';say('');
  const last=store.get('fwplay_post_last',{});last[level]=g.list.map(q=>q.id);store.set('fwplay_post_last',last);B[level]={pts:Math.max(o.pts,g.pts),pct:Math.max(o.pct,pct)};store.set(key,B);play(mark?'alba-closed':'alba-fail');if(mark)FX.right();
  panel(`<h2>${mark?`${mark[0]} altitude`:'Not passed yet'}</h2><p>${mark?'All the letters are on their way.':'You need 90% to pass. Alba keeps your chair warm.'}</p>
  <div class="res"><div><b>${pct}%</b>words correct the first time</div><div><b>${g.pts}</b>points</div><div><b>${g.clean}/${g.list.length}</b>perfect letters</div><div><b>${g.spells}</b>words spelled for you</div>${g.voiceTotal?`<div><b>${Math.round(100*g.voice/g.voiceTotal)}%</b>understood when you read</div>`:''}</div>
  ${g.miss.length?`<div class="miss"><b>Practise these</b>${g.miss.map(([q,t])=>`<p>${esc(q[level])}<br><small>You typed: ${esc(t)}</small></p>`).join('')}</div>`:''}
  ${g.eggs.length?`<div class="miss"><b>Secrets in today's letters</b><p>${g.eggs.map(esc).join('<br>')}</p></div>`:''}
  <div class="row"><button type="button" class="go" id="re">Work another day</button><button type="button" id="ch">Change level</button></div>`);
  $('re').onclick=begin;$('ch').onclick=menu;$('re').focus();
}
/* ---- start ---- */
function panel(h){$('panel').hidden=!h;$('panel').innerHTML=h?`<div class="card" role="dialog" aria-modal="true">${h}</div>`:''}
function menu(){
  const B=store.get('fwplay_post_best',{});show();
  panel(`<div class="sign"><img src="logo.webp" alt="FreeWay"><h1>Post Office</h1><p>Words that open roads</p></div><p>People from all over the world want to send a letter. Alba types. You are her ears and her voice.</p>
  <ol><li>Listen to the customer and type every word.</li><li>Read the letter aloud.</li><li>If it is right, Alba stamps it and sends it. Every letter hides a film, a song, a book or a moment in history. Can you guess it?</li></ol>
  <h3>Level</h3><div class="lv" id="lvs">${Object.entries(LEVELS).map(([k,v])=>`<button type="button" data-k="${k}" aria-pressed="${k===level}">${v[0]}<small>${v[1]}</small>${B[k]?`<small>Best ${+B[k].pct}%</small>`:''}</button>`).join('')}</div>
  <h3>Customers look like</h3><div class="lv" id="looks">${Object.entries(People.STYLES).map(([k,v])=>`<button type="button" data-s="${k}" aria-pressed="${k===look}"><canvas width="200" height="140"></canvas>${v.name}<small>${v.note}</small></button>`).join('')}</div>
  <p>Spell it helps you with the hardest words, but it costs points. Capital letters and punctuation do not count. Low 90%, Cruise 95%, High 100%.</p>
  <button type="button" class="go" id="open">Open the office</button>
  <p>Touch things in the office: the knobs of the radio, the coffee, the donut, the lamps, Alba and more.</p>
  <p class="cr">Voices made with AI. Some accents are based on the CSTR VCTK Corpus, University of Edinburgh (CC BY 4.0).</p>`);
  const pick=(q,f)=>{const all=document.querySelectorAll(q+' button');all.forEach(b=>b.onclick=()=>{f(b);all.forEach(x=>x.setAttribute('aria-pressed',x===b))})};pick('#lvs',b=>{level=b.dataset.k;store.set('fwplay_post_level',level)});pick('#looks',b=>{look=b.dataset.s;store.set('fwplay_post_style',look);Scene.look(look)});
  document.querySelectorAll('#looks button').forEach(b=>{const x=b.firstChild.getContext('2d');People.draw(x,'lupita',{arm:0,smile:.5},56,218,.4,b.dataset.s);People.draw(x,'yuki',{arm:0,smile:.5},146,218,.4,b.dataset.s)});$('open').onclick=begin;
}
function begin(){
  audio();panel('');if(!tuned&&station!==null)tune(station,false);const old=store.get('fwplay_post_last',{})[level]||[];const hour=new Date().getHours();Scene.sky(hour<6||hour>19?'night':hour<12?'sun':hour<17?'fall':'snow');G={skies:[],i:0,pts:0,ok:0,total:0,clean:0,fast:0,sent:0,spells:0,eggs:[],voice:0,voiceTotal:0,miss:[]};$('pts').textContent=0;
  // customers who did not come last time come first, then the order is mixed
  G.list=mix(mix(CLIENTS).sort((a,b)=>old.includes(a.id)-old.includes(b.id)).slice(0,ROUND));Object.assign(S,{who:null,dir:0,walk:0,seal:null,fly:null});$('who').textContent='The office is open';$('n').textContent='';$('t').value='';show();say('');play('alba-open',{then:live(next)});
}
$('ok').onclick=check;$('mic').onclick=read;$('again').onclick=()=>hearAgain(1);$('spell').onclick=spell;$('slow').onclick=()=>hearAgain(.75);$('nomic').onclick=()=>deliver();
$('t').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!e.repeat)check()}});
// Enter also starts and stops the microphone, wherever the pointer is; a key that is held down counts once
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||G?.step!=='read'||$('mic').hidden)return;const b=e.target.closest?.('button');if(b&&b.id!=='mic')return;e.preventDefault();if(!e.repeat&&performance.now()-G.readAt>250)read()});
let len=0;$('t').addEventListener('input',()=>{const n=$('t').value.length;if(n!==len){Scene.key($('t').value.slice(-1));FX.key();if(n>len&&n%34===0)FX.ding()}len=n;S.line=n});
const muteUI=()=>{$('mute').setAttribute('aria-pressed',!mute);};radioUI();muteUI();
$('mute').onclick=()=>{mute=!mute;store.set('fwplay_mute',mute);if(mute&&!S.talk)hush();muteUI()};
$('quit').onclick=()=>{deafen();hush();G=null;Object.assign(S,{who:null,dir:0,seal:null,fly:null,done:null});$('who').textContent='The office is open';$('n').textContent='';say('');menu()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();if(listening){const f=onEnd;deafen();f?.('dismissed')}}});
let last=0;const frame=now=>{requestAnimationFrame(frame);const dt=Math.min(.05,(now-(last||now))/1000);last=now;Scene.draw(dt)};
// the keyboard of a phone covers the page: keep the paper above it
const vv=window.visualViewport;vv?.addEventListener('resize',()=>{$('game').style.height=vv.scale>1.05?'':vv.height+'px';scrollTo(0,0)});
Alba.ready.then(()=>Alba.redo());Scene.boot();new ResizeObserver(()=>Scene.size()).observe($('stage'));menu();requestAnimationFrame(frame);
Promise.all(['800 18px Nunito','40px Rye','20px "Special Elite"'].map(f=>document.fonts.load(f))).then(()=>{Alba.redo();Scene.boot()}).catch(()=>{});
window.PostOffice={listening:()=>listening,get G(){return G},get quiet(){return quiet()},get music(){return out?.gain.value},get tuned(){return !!tuned},tune,spell,check,read,deliver};
}
