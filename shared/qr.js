// FreeWay · lo que comparten las páginas de los QR: alumno, envío al maestro, grabación y calificación con Azure.
const API='https://script.google.com/macros/s/AKfycbxohVrLs3Hfl-bzx7NQBw_ALsbbycZBlTF1PcsArNyCVVDkhhqweCQYyqIeLN2wlfL2RQ/exec';
const $=id=>document.getElementById(id);
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cleanCode=t=>{const m=String(t||'').toUpperCase().match(/^\s*([A-Z]{2})[\s\-–_]*0*(\d{1,3})\s*$/);return m?m[1]+'-'+m[2].padStart(2,'0'):''};
const norm=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").replace(/[^a-z0-9' ]/g,' ').replace(/(^|\s)'+|'+(?=\s|$)/g,'$1').replace(/\s+/g,' ').trim();
const toks=t=>norm(t).split(' ').filter(Boolean);
// ===== alumno =====
function setupWho(){
  $('who').innerHTML=`<div class="row hide" id="codeRow"><div><label for="gcode">Group code (ask your teacher)</label><input id="gcode" autocomplete="off" autocapitalize="characters" placeholder="CUA-B1"></div>
<div id="selWrap" class="hide"><label for="studentSel">Your name</label><select id="studentSel"></select></div></div><p class="status hide" id="whoMsg"></p>
<div class="row" id="freeRow"><div><label for="student">Your name</label><input id="student" autocomplete="name" placeholder="Ana López"></div><div><label for="group">Your group</label><input id="group" placeholder="Amayuca A1 · Mon-Wed 4 pm"></div></div>`;
  $('student').value=ls.get('fw_student','');$('group').value=ls.get('fw_group','');
  const load=async code=>{try{const r=await fetch(API+'?action=group&code='+encodeURIComponent(code||'')).then(r=>r.json());
    if(r.open){$('codeRow').classList.add('hide');$('freeRow').classList.remove('hide');return}
    $('freeRow').classList.add('hide');$('codeRow').classList.remove('hide');
    if(!r.names){$('selWrap').classList.add('hide');if(code){$('whoMsg').textContent='We do not know this code. Check it with your teacher.';$('whoMsg').classList.remove('hide')}return}
    $('whoMsg').classList.add('hide');ls.set('fw_code',code);$('group').value=r.group;ls.set('fw_group',r.group);
    $('studentSel').innerHTML='<option value="">Choose your name…</option>'+r.names.map(n=>`<option${n===ls.get('fw_student','')?' selected':''}>${esc(n)}</option>`).join('');
    $('student').value=$('studentSel').value;$('selWrap').classList.remove('hide')}catch(e){$('freeRow').classList.remove('hide')}};
  $('gcode').value=ls.get('fw_code','');$('gcode').onchange=()=>load($('gcode').value.trim().toUpperCase());
  $('studentSel').onchange=()=>{$('student').value=$('studentSel').value;ls.set('fw_student',$('studentSel').value)};
  $('student').onchange=()=>ls.set('fw_student',$('student').value.trim());$('group').onchange=()=>ls.set('fw_group',$('group').value.trim());
  load(ls.get('fw_code',''))}
const who=()=>{const s=$('student').value.trim(),g=$('group').value.trim();if(!s||!g){alert($('freeRow').classList.contains('hide')?'Write your group code and choose your name first.':'Write your name and your group first.');$('who').scrollIntoView({block:'center'});return null}ls.set('fw_student',s);ls.set('fw_group',g);return{s,g}};
const attempt=(kind,id)=>{const k=`fw_att_${kind}_${id}_${($('student').value||'').toLowerCase()}`;const n=(ls.get(k,0)||0)+1;ls.set(k,n);return n};
// ===== envío: si falla, deja un botón para mandarlo otra vez (el mismo intento, sin volver a calificar) =====
async function sendResult(p,box){
  const w={student:ls.get('fw_student',''),group:ls.get('fw_group',''),code:ls.get('fw_code','')};const body=JSON.stringify({...w,...p});
  const go=async()=>{box.textContent='Sending your result to your teacher…';let ok=false;
    try{ok=(await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body}).then(r=>r.json())).ok}catch(e){}
    if(ok){box.textContent='Done! Your teacher has your result.';return}
    box.innerHTML='Your result could not be sent. Check your internet. <button type="button" class="play">Send again</button>';box.querySelector('button').onclick=go};
  await go()}
// ===== voz: audio grabado si la lista lo tiene; si no, la voz del celular =====
const phone=t=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.85;speechSynthesis.speak(u)}catch(e){}};
const say=(t,url)=>{if(!url)return phone(t);const a=new Audio(url);a.play().catch(()=>phone(t))};
// ===== grabación y calificación =====
async function toPCM16k(blob){const buf=await blob.arrayBuffer();const ctx=new(window.AudioContext||window.webkitAudioContext)();const dec=await ctx.decodeAudioData(buf);ctx.close&&ctx.close();
  const off=new OfflineAudioContext(1,Math.ceil(dec.duration*16000),16000);const src=off.createBufferSource();src.buffer=dec;src.connect(off.destination);src.start();
  const r=await off.startRendering();const f=r.getChannelData(0);const pcm=new Int16Array(f.length);for(let i=0;i<f.length;i++){const v=Math.max(-1,Math.min(1,f[i]));pcm[i]=v<0?v*0x8000:v*0x7FFF}return{pcm,duration:dec.duration}}
async function assessBlob(blob,ref){
  let tok;try{tok=await fetch(API+'?action=token').then(r=>r.json());if(!tok.token)throw 0}catch(e){throw new Error('The checker is not available right now. Try again later or tell your teacher.')}
  let pcm,duration;try{({pcm,duration}=await toPCM16k(blob))}catch(e){throw new Error('We could not read the recording. Please try again.')}
  const push=SpeechSDK.AudioInputStream.createPushStream(SpeechSDK.AudioStreamFormat.getWaveFormatPCM(16000,16,1));push.write(pcm.buffer);push.close();
  const cfg=SpeechSDK.SpeechConfig.fromAuthorizationToken(tok.token,tok.region);cfg.speechRecognitionLanguage='en-US';
  const rcg=new SpeechSDK.SpeechRecognizer(cfg,SpeechSDK.AudioConfig.fromStreamInput(push));
  new SpeechSDK.PronunciationAssessmentConfig(ref,SpeechSDK.PronunciationAssessmentGradingSystem.HundredMark,SpeechSDK.PronunciationAssessmentGranularity.Phoneme,true).applyTo(rcg);
  const segs=[];rcg.recognized=(s,e)=>{if(e.result.reason===SpeechSDK.ResultReason.RecognizedSpeech){try{segs.push(JSON.parse(e.result.properties.getProperty(SpeechSDK.PropertyId.SpeechServiceResponse_JsonResult)))}catch(x){}}};
  await new Promise((res,rej)=>{let fin=false;const end=err=>{if(fin)return;fin=true;clearTimeout(to);const out=()=>{try{rcg.close()}catch(e){}err?rej(err):res()};rcg.stopContinuousRecognitionAsync(out,out)};
    const to=setTimeout(()=>end(new Error('This is taking too long. Check your internet and try again.')),Math.max(60000,duration*1500));
    rcg.sessionStopped=()=>end();rcg.canceled=(s,e)=>end(e.reason===SpeechSDK.CancellationReason.Error?new Error('Something went wrong. Please try again.'):null);
    rcg.startContinuousRecognitionAsync(()=>{},()=>end(new Error('Something went wrong. Please try again.')))});
  return{segs,duration}}
// Une lo que oyó Azure con las palabras de la lista, por texto y en orden. Regresa una calificación por palabra (null = no la dijo).
function alignWords(ref,segs){
  const rec=[],flu=[];segs.forEach(j=>{const b=j.NBest&&j.NBest[0];if(!b)return;const p=b.PronunciationAssessment||{};if(p.FluencyScore!=null)flu.push([p.FluencyScore,j.Duration||1]);
    (b.Words||[]).forEach(w=>{const a=w.PronunciationAssessment||{};if(a.ErrorType==='Omission')return;toks(w.Word).forEach(t=>rec.push({t,acc:a.AccuracyScore??0,err:a.ErrorType||'None'}))})});
  const n=ref.length,m=rec.length,D=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=ref[i]===rec[j].t?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  const out=Array(n).fill(null);let i=0,j=0;while(i<n&&j<m){if(ref[i]===rec[j].t&&D[i][j]===D[i+1][j+1]+1){out[i]=rec[j].err==='Mispronunciation'?Math.min(rec[j].acc,59):rec[j].acc;i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}
  const t=flu.reduce((s,x)=>s+x[1],0);return{acc:out,heard:m,fluency:t?flu.reduce((s,x)=>s+x[0]*x[1],0)/t:0}}
