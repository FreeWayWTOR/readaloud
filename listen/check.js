// Revisión de respuestas. Sin servidor: compara con la clave.
const NUM={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50};
// contracciones: isn't = is not, where's = where is (el posesivo de un nombre no se toca)
const expand=t=>norm(t).replace(/\bcan't\b|\bcannot\b/g,'can not').replace(/n't\b/g,' not').replace(/\b(where|who|what|there|he|she|it)'s\b/g,'$1 is').replace(/'re\b/g,' are').replace(/'m\b/g,' am').replace(/\s+/g,' ').trim();
const numbers=t=>{const o=[];let c=null;expand(t).split(' ').forEach(w=>{const n=/^\d+$/.test(w)?+w:NUM[w];if(n!=null)c=c!=null&&c>=20&&c<100&&n<10?c+n:(c!=null&&o.push(c),n);else if(w==='hundred')c=(c??1)*100;else if(c!=null){o.push(c);c=null}});if(c!=null)o.push(c);return o};
const okText=(it,v)=>{if(it.n!=null){const n=numbers(v);return n.length===1&&n[0]===it.n}return new RegExp('^(?:'+it.re+')$').test(expand(v))};
const okField=(rule,v)=>{const i=rule.indexOf(':'),k=rule.slice(0,i),r=rule.slice(i+1),t=norm(v),dig=String(v).replace(/\D/g,'');
  if(k==='tel')return dig===r;if(k==='id')return t.replace(/ /g,'')===r;if(k==='mail')return String(v).trim().toLowerCase().replace(/\s/g,'')===r;
  if(k==='eq')return r.split('|').includes(t.replace(/^(she|he) is /,'').replace(/^(an?|the) /,''));
  if(k==='has')return r.split('|').some(o=>o.split(' ').every(w=>new RegExp('\\b'+w+'\\b').test(t)))&&!/\b(not|can't|cannot)\b/.test(t);
  if(k==='date'){const [m,d,y]=r.split(' '),w=t.replace(/(\d)(st|nd|rd|th)\b/g,'$1').split(' ').filter(x=>x!=='of'&&x!=='the');const mo=w.filter(x=>/^[a-z]/.test(x)),n=w.filter(x=>/^\d+$/.test(x)).map(Number);
    const full={jan:'january',feb:'february',mar:'march',aug:'august'}[m];return mo.length===1&&(mo[0]===m||mo[0]===full)&&n.length===(y?2:1)&&n.includes(+d)&&(!y||n.includes(+y))}
  return false};
// dictado de oraciones: palabras correctas en orden, y cuáles faltaron
const diffSent=(right,mine)=>{const show=right.split(' '),R=show.map(w=>expand(w)),A=R.flatMap((w,i)=>w.split(' ').map(t=>({t,i}))),B=expand(mine).split(' ').filter(Boolean),n=A.length,m=B.length;
  const D=Array.from({length:n+1},()=>Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=A[i].t===B[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  const hit=Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(A[i].t===B[j]){hit[i]=true;i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}
  const good=show.map((_,k)=>A.every((a,x)=>a.i!==k||hit[x]));const extra=Math.max(0,m-hit.filter(Boolean).length-(n-hit.filter(Boolean).length));
  return{words:show,good,total:show.length,score:Math.max(0,good.filter(Boolean).length-extra)}};
if(typeof module!=='undefined')module.exports={okText,okField,diffSent,numbers,expand};
