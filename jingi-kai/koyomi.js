'use strict';
/* 暦（こよみ）：日付だけで決まる「週・月・季節の区切り」と、見た目の宝「太刀筋」。本編と合戦の両方で読む。
   ・今週の大物（本編）…… 12週で12の主を一巡し、弱点の色と掟は巡るたびに変わる（10年ぶんを調べて、同じ組み合わせは33週より近くに出ない）
   ・季節の催し …… SEA に1行足すだけ。毎月15〜17日の福引祭は自動
   ・太刀筋 …… 斬った跡の見た目。強さは変わらない。0〜11＝大物の「極」でもらう／12〜23＝季節の催し（SEA と同じ並び）／24〜＝お店の見本 */
window.KY=(()=>{
const DAY=864e5,TAU=Math.PI*2;
const mon=(t=Date.now())=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d};
const wk=t=>t==null&&window.__WK!=null?window.__WK:Math.floor(mon(t==null?Date.now():t).getTime()/(7*DAY)),left=()=>7-(new Date().getDay()+6)%7;
const elOf=w=>1+w%3;
// ===== 今週の大物 =====
const OWN=[0,2,3,1,0,0,2,0,0,0,2,1]; // 主そのものの色。その色が弱点の週には出さない（火の主の弱点が火、にならないように）
const memo={};
function cyc(c){if(memo[c])return memo[c];const R=[...Array(12)].map((_,i)=>(i*5+c)%12),o=[],pv=c>0&&memo[c-1]?memo[c-1][11]:-1;
 const go=i=>{if(i===12)return true;for(const a of R){if(o.includes(a)||OWN[a]===elOf(c*12+i)||i===0&&a===pv)continue;o.push(a);if(go(i+1))return true;o.pop()}return false};go(0);return memo[c]=o}
// w週の大物。L＝越えたことのある地（まだ会っていない主は出さない）
const omA=(w,L)=>{const a=cyc(Math.floor(w/12))[w%12];if(!L||L.includes(a))return a;const q=L.filter(x=>OWN[x]!==elOf(w)),z=q.length?q:L;return z[w%z.length]};
const omLw=w=>(w+Math.floor(w/12))%4;
// その主が次に出る週（w より後）
const omNx=(a,w,L)=>{for(let i=w+1;i<w+30;i++)if(omA(i,L)===a)return i;return null};
const wkDay=w=>{const d=mon();d.setDate(d.getDate()+(w-wk())*7);return d};
// ===== 季節の催し =====
// ub2 合戦の福引のみつ星2倍・ub11 10回引きの最後はみつ星・gy 合戦の毎日のおみやげに足す福玉・xp 合戦の経験の倍率・jr 本編の神器の出やすさの倍率
const SEA=[
 {n:'お正月の催し',from:[1,1],to:[1,7],ub2:1,ub11:1,gy:20},
 {n:'節分の催し',from:[2,1],to:[2,7],jr:2},
 {n:'ひなまつりの催し',from:[3,1],to:[3,7],xp:1.5,gy:10},
 {n:'花見の催し',from:[4,1],to:[4,7],jr:2},
 {n:'こどもの日の催し',from:[5,1],to:[5,7],jr:2,xp:1.5,gy:10},
 {n:'雨乞いの催し',from:[6,8],to:[6,14],xp:1.5},
 {n:'七夕の催し',from:[7,1],to:[7,7],jr:2,gy:10},
 {n:'夏まつりの催し',from:[8,8],to:[8,14],ub2:1,xp:1.5},
 {n:'お月見の催し',from:[9,20],to:[9,26],jr:2},
 {n:'百鬼の夜の催し',from:[10,25],to:[10,31],xp:1.5,gy:10},
 {n:'もみじ狩りの催し',from:[11,1],to:[11,7],jr:2},
 {n:'クリスマスの催し',from:[12,20],to:[12,25],gy:10}];
const seaT=x=>[x.jr?`神器狩り：神器の出やすさ${x.jr}倍`:'',x.ub2?'合戦：福引のみつ星2倍':'',x.ub11?'10回引きの最後はみつ星':'',x.xp?`合戦：経験${x.xp}倍`:'',x.gy?`合戦：毎日のおみやげに福玉+${x.gy}`:''].filter(Boolean).join('・');
SEA.forEach((x,i)=>{x.t=seaT(x);x.k=12+i}); // k＝その催しの間だけ手に入る太刀筋
const SQN=[5,15,30]; // 催しの間に主を討つ数（1段目・2段目・真）
const fest=m=>({n:'福引祭',from:[m,15],to:[m,17],ub2:1,t:'合戦の福引のみつ星2倍（毎月15〜17日）'});
const seaAt=t=>{const d=new Date(t),m=d.getMonth()+1,dd=d.getDate(),v=m*100+dd;return SEA.find(x=>v>=x.from[0]*100+x.from[1]&&v<=x.to[0]*100+x.to[1])||(dd>=15&&dd<=17?fest(m):null)};
const sea=()=>seaAt(Date.now()),seaLeft=x=>{const d=new Date(),e=new Date(d.getFullYear(),x.to[0]-1,x.to[1]);return Math.max(1,Math.ceil((e-d)/DAY)+1)};
// これから n 日のあいだに始まる催し（いま開いているものも含む）
function seaList(n,t=Date.now()){const o=[];let pv=null;for(let i=0;i<n;i++){const d=new Date(t);d.setHours(12,0,0,0);d.setDate(d.getDate()+i);const x=seaAt(d.getTime());if(x&&(!pv||pv.n!==x.n))o.push(Object.assign({at:i},x));pv=x}return o}
const md=a=>a[0]+'/'+a[1];
// ===== 太刀筋 =====
const TS=[
 {n:'岩くだき',c:'#d8a566',c2:'#8a5a30'},{n:'雪月花',c:'#bff1ff',c2:'#5cc4ff'},{n:'いなずま',c:'#ffe45e',c2:'#a78bff'},{n:'火の粉',c:'#ff8a3a',c2:'#ff3d1a'},
 {n:'三日月',c:'#d9b3ff',c2:'#7a45d8'},{n:'天の川',c:'#9fc2ff',c2:'#ff9ad8'},{n:'波しぶき',c:'#7fe0ff',c2:'#1f8fe0'},{n:'木の葉',c:'#a8ec7a',c2:'#3f9a4a'},
 {n:'花ふぶき',c:'#ffc2da',c2:'#ff6fa5'},{n:'鬼火',c:'#b4ffe0',c2:'#35c79a'},{n:'鏡あかり',c:'#ffffff',c2:'#ff9ad8'},{n:'日輪',c:'#ffe28a',c2:'#ff9a1a'},
 {n:'金おうぎ',c:'#ffd85a',c2:'#ff5a4a'},{n:'福まめ',c:'#f0cf98',c2:'#c98f4a'},{n:'桃の花',c:'#ff9fc4',c2:'#ff6fa5'},{n:'夜ざくら',c:'#ffe3f0',c2:'#c79bff'},
 {n:'こいのぼり',c:'#5cb8ff',c2:'#ff6a5a'},{n:'雨だれ',c:'#a9dcff',c2:'#4a90e0'},{n:'願い星',c:'#fff08a',c2:'#8ad8ff'},{n:'打ち上げ花火',c:'#ff8a5a',c2:'#6ae0ff'},
 {n:'月うさぎ',c:'#fff6e0',c2:'#ffe08a'},{n:'百の目',c:'#e8d0ff',c2:'#9a5cff'},{n:'もみじ',c:'#ff7a3a',c2:'#e0342a'},{n:'金の鈴',c:'#ffe07a',c2:'#7ae0a0'},
 {n:'しゃぼん玉',c:'#a8f0ff',c2:'#ffb0e8'},{n:'小判',c:'#ffe07a',c2:'#e0a020'},{n:'紙ふぶき',c:'#ff7a9a',c2:'#6ad0ff'},{n:'笛の音',c:'#b0ffd0',c2:'#ffd85a'}];
const YEN=300; // お店の太刀筋の値段（案）
// 粒の形（大きさ z、i は何番目の粒か）。中心は原点
function shp(x,k,z,i=0){const T=TS[k],a=i%2?T.c:T.c2;x.fillStyle=x.strokeStyle=k===10?`hsl(${i*47%360} 90% 78%)`:a;x.lineWidth=Math.max(1.2,z*.2);x.lineCap='round';x.beginPath();
 if(k===0){for(let q=0;q<6;q++){const r=z*(.7+((i*7+q*5)%5)*.09),b=q/6*TAU;x[q?'lineTo':'moveTo'](Math.cos(b)*r,Math.sin(b)*r)}x.closePath();x.fill()}
 else if(k===1){for(let q=0;q<3;q++){const b=q/3*Math.PI;x.moveTo(Math.cos(b)*z,Math.sin(b)*z);x.lineTo(-Math.cos(b)*z,-Math.sin(b)*z)}x.stroke()}
 else if(k===2){x.lineJoin='miter';x.moveTo(-z*.2,-z*1.3);x.lineTo(z*.45,-z*.25);x.lineTo(-z*.3,z*.15);x.lineTo(z*.3,z*1.3);x.stroke()}
 else if(k===3||k===9){x.moveTo(0,-z*1.5);x.quadraticCurveTo(z*1.05,z*.1,0,z*.9);x.quadraticCurveTo(-z*1.05,z*.1,0,-z*1.5);x.fill();if(k===9){x.fillStyle='#ffffffcc';x.beginPath();x.arc(0,z*.15,z*.32,0,TAU);x.fill()}}
 else if(k===4){x.arc(0,0,z,.6,TAU-.6);x.quadraticCurveTo(-z*.55,0,Math.cos(.6)*z,Math.sin(.6)*z);x.fill()}
 else if(k===5||k===10||k===11){const n=k===11?8:4,r=k===10?.55:.28;for(let q=0;q<n*2;q++){const b=q/n*Math.PI,w=q%2?z*r:z*1.25;x[q?'lineTo':'moveTo'](Math.cos(b)*w,Math.sin(b)*w)}x.closePath();x.fill()}
 else if(k===6){x.arc(0,0,z*.62,0,TAU);x.fill();x.fillStyle='#ffffffb0';x.beginPath();x.arc(-z*.2,-z*.2,z*.2,0,TAU);x.fill()}
 else if(k===7){x.moveTo(-z*1.2,0);x.quadraticCurveTo(0,-z*.95,z*1.2,0);x.quadraticCurveTo(0,z*.95,-z*1.2,0);x.fill();x.strokeStyle='#ffffff90';x.lineWidth=1;x.beginPath();x.moveTo(-z,0);x.lineTo(z,0);x.stroke()}
 else if(k===12){x.moveTo(0,z*.8);x.arc(0,z*.8,z*1.7,-2.45,-.69);x.closePath();x.fill();x.strokeStyle='#fff9';x.lineWidth=1;x.beginPath();for(const b of [-2,-1.57,-1.14]){x.moveTo(0,z*.8);x.lineTo(Math.cos(b)*z*1.7,z*.8+Math.sin(b)*z*1.7)}x.stroke()}
 else if(k===13){x.ellipse(0,0,z*.8,z*.62,0,0,TAU);x.fill();x.strokeStyle='#7a4a1a90';x.lineWidth=1;x.beginPath();x.moveTo(-z*.5,-z*.1);x.quadraticCurveTo(0,z*.25,z*.5,-z*.1);x.stroke()}
 else if(k===14){for(let q=0;q<5;q++){const b=q/5*TAU-1.57;x.moveTo(Math.cos(b)*z*.6+z*.5,Math.sin(b)*z*.6);x.arc(Math.cos(b)*z*.6,Math.sin(b)*z*.6,z*.5,0,TAU)}x.fill();x.fillStyle='#fff3a0';x.beginPath();x.arc(0,0,z*.3,0,TAU);x.fill()}
 else if(k===15){for(let q=0;q<5;q++){x.save();x.rotate(q/5*TAU);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-z*.75,-z*.7,-z*.25,-z*1.2);x.lineTo(0,-z*.92);x.lineTo(z*.25,-z*1.2);x.quadraticCurveTo(z*.75,-z*.7,0,0);x.fill();x.restore()}x.fillStyle='#ff7ab0';x.beginPath();x.arc(0,0,z*.2,0,TAU);x.fill()}
 else if(k===16){x.moveTo(-z*1.3,0);x.quadraticCurveTo(-z*.6,-z*.85,z*.55,-z*.3);x.lineTo(z*1.3,-z*.75);x.lineTo(z*1.05,0);x.lineTo(z*1.3,z*.75);x.lineTo(z*.55,z*.3);x.quadraticCurveTo(-z*.6,z*.85,-z*1.3,0);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(-z*.75,-z*.12,z*.24,0,TAU);x.fill();x.fillStyle='#20102a';x.beginPath();x.arc(-z*.78,-z*.12,z*.11,0,TAU);x.fill()}
 else if(k===17){x.moveTo(0,-z*1.4);x.bezierCurveTo(z*.3,-z*.5,z*.85,0,0,z*.85);x.bezierCurveTo(-z*.85,0,-z*.3,-z*.5,0,-z*1.4);x.fill();x.fillStyle='#ffffffb0';x.beginPath();x.ellipse(-z*.18,z*.25,z*.12,z*.24,.3,0,TAU);x.fill()}
 else if(k===18){for(let q=0;q<10;q++){const b=q/5*Math.PI-1.57,w=q%2?z*.45:z*1.25;x[q?'lineTo':'moveTo'](Math.cos(b)*w,Math.sin(b)*w)}x.closePath();x.fill()}
 else if(k===22){const L=[[0,1.35],[.42,.62],[.85,1.2],[1.25,.6],[1.75,1],[2.3,.42]];for(const [b,w] of [...L,...L.slice(1).reverse().map(([b,w])=>[-b,w])])x.lineTo(Math.sin(b)*w*z,-Math.cos(b)*w*z);x.closePath();x.fill();x.lineWidth=Math.max(1,z*.14);x.beginPath();x.moveTo(0,z*.2);x.lineTo(z*.12,z*1.15);x.stroke()}
 else if(k===19){x.strokeStyle=`hsl(${i*61%360} 95% 66%)`;for(let q=0;q<8;q++){const b=q/8*TAU;x.moveTo(Math.cos(b)*z*.4,Math.sin(b)*z*.4);x.lineTo(Math.cos(b)*z*1.25,Math.sin(b)*z*1.25)}x.stroke()}
 else if(k===20){x.ellipse(-z*.32,-z*.85,z*.2,z*.62,-.16,0,TAU);x.moveTo(z*.52,-z*.85);x.ellipse(z*.32,-z*.85,z*.2,z*.62,.16,0,TAU);x.moveTo(z*.75,0);x.arc(0,0,z*.75,0,TAU);x.fill();x.fillStyle='#d8506a';x.beginPath();x.arc(-z*.28,-z*.05,z*.12,0,TAU);x.moveTo(z*.4,-z*.05);x.arc(z*.28,-z*.05,z*.12,0,TAU);x.fill()}
 else if(k===21){x.fillStyle='#fff';x.moveTo(-z*1.25,0);x.quadraticCurveTo(0,-z*1.15,z*1.25,0);x.quadraticCurveTo(0,z*1.15,-z*1.25,0);x.fill();x.fillStyle=a;x.beginPath();x.arc(0,0,z*.5,0,TAU);x.fill();x.fillStyle='#1a0a26';x.beginPath();x.arc(0,0,z*.24,0,TAU);x.fill()}
 else if(k===23){x.moveTo(-z*.95,z*.55);x.quadraticCurveTo(-z*.6,z*.3,-z*.6,-z*.25);x.quadraticCurveTo(-z*.5,-z*1.05,0,-z*1.05);x.quadraticCurveTo(z*.5,-z*1.05,z*.6,-z*.25);x.quadraticCurveTo(z*.6,z*.3,z*.95,z*.55);x.closePath();x.fill();x.fillStyle='#e0342a';x.beginPath();x.arc(0,z*.75,z*.26,0,TAU);x.fill()}
 else if(k===24){x.lineWidth=Math.max(1.2,z*.16);x.arc(0,0,z*.95,0,TAU);x.globalAlpha*=.95;x.stroke();x.fillStyle='#ffffffd0';x.beginPath();x.arc(-z*.36,-z*.38,z*.2,0,TAU);x.fill()}
 else if(k===25){x.ellipse(0,0,z*.68,z*1.1,0,0,TAU);x.fill();x.strokeStyle='#8a5a10b0';x.lineWidth=1.2;x.beginPath();x.moveTo(-z*.35,-z*.35);x.lineTo(z*.35,-z*.35);x.moveTo(-z*.35,0);x.lineTo(z*.35,0);x.moveTo(-z*.35,z*.35);x.lineTo(z*.35,z*.35);x.stroke()}
 else if(k===26){x.fillStyle=`hsl(${i*83%360} 90% 68%)`;x.rect(-z*.8,-z*.42,z*1.6,z*.84);x.fill()}
 else if(k===27){x.ellipse(-z*.3,z*.75,z*.52,z*.38,-.35,0,TAU);x.fill();x.lineWidth=Math.max(1.4,z*.2);x.beginPath();x.moveTo(z*.14,z*.65);x.lineTo(z*.14,-z*1.1);x.quadraticCurveTo(z*.35,-z*.6,z*.85,-z*.45);x.stroke()}
 else{x.moveTo(0,z);x.bezierCurveTo(-z*1.2,z*.1,-z*.7,-z*1.1,0,-z*.55);x.bezierCurveTo(z*.7,-z*1.1,z*1.2,z*.1,0,z);x.fill()}}
// 斬った線にそって散る粒。put(粒) で受け取る。sn＝真（3色そろった太刀筋）は粒が多くて大きい
function burst(k,x,y,x2,y2,sn,put){const l=Math.hypot(x2-x,y2-y)||1,n=Math.min(sn?20:12,4+Math.round(l/(sn?22:36))),ux=(x2-x)/l,uy=(y2-y)/l;
 for(let i=0;i<n;i++){const q=(i+.5)/n,s=i%2?1:-1,v=50+Math.random()*120;put({k:'ts',ts:k,i,x:x+(x2-x)*q,y:y+(y2-y)*q-8,vx:-uy*s*v+ux*40,vy:ux*s*v+uy*40-30,a:Math.random()*TAU,va:(Math.random()-.5)*7,z:(sn?7.5:6)+Math.random()*5,t:-q*.06,d:.55+Math.random()*.35})}}
function dot(x,f,a=1){if(f.k==='tb')return band(x,f);const i=1-f.t/f.d;if(f.t<0||i<=0)return;x.save();x.globalAlpha=Math.min(1,i*1.7)*a;x.translate(f.x+f.vx*f.t,f.y+f.vy*f.t+60*f.t*f.t);x.rotate((f.a||0)+(f.va||0)*f.t);shp(x,f.ts,f.z*(.55+.45*i),f.i);x.restore()}
// 斬った線の帯。粒といっしょに、いちばん手前に描く（光に埋もれないように）
function band(x,f){const q=Math.max(0,f.t/f.d),i=1-q;if(i<=0)return;const T=TS[f.ts],dx=f.x2-f.x,dy=f.y2-f.y,l=Math.hypot(dx,dy)||1,w=(f.sn?19:15)*(.35+.65*i),s=q*q*l*.7;x.save();x.translate(f.x,f.y);x.rotate(Math.atan2(dy,dx));for(const [m,c,a] of [[1.35,'#150820',.55],[1,T.c2,.95],[.62,T.c,1],[.2,'#fff',1]]){x.globalAlpha=a*Math.min(1,i*2.2);x.fillStyle=c;x.beginPath();x.moveTo(s,0);x.quadraticCurveTo(s+(l-s)*.6,-w*m,l+8*m,0);x.quadraticCurveTo(s+(l-s)*.6,w*m,s,0);x.fill()}x.restore()}
// 粒1つの絵（ホームに舞わせる）
const pic=(k,z=9,i=0)=>{const c=document.createElement('canvas'),r=3;c.width=c.height=z*3*r;const x=c.getContext('2d');x.scale(r,r);x.translate(z*1.5,z*1.5);shp(x,k,z,i);return c.toDataURL()};
// 見本の絵（1枚の小さなcanvasに、一太刀と粒）。p＝0〜1 の進み。止めた絵なら省く
function demo(c,k,sn,p){const r=2,W=c.clientWidth||64,H=c.clientHeight||64;if(c.width!==W*r){c.width=W*r;c.height=H*r}const x=c.getContext('2d'),T=TS[k];x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);
 const still=p==null,q=still?.42:Math.min(1,p*3),x1=W*.08,y1=H*.84,dx=W*.84*(still?1:q),dy=-H*.68*(still?1:q),l=Math.hypot(dx,dy),f=still?1:Math.max(0,1-Math.max(0,p-.33)*2.2);
 x.save();x.translate(x1,y1);x.rotate(Math.atan2(dy,dx));for(const [w,cl] of [[Math.min(W,H)*.15,T.c],[Math.min(W,H)*.06,'#fff']]){x.globalAlpha=f;x.fillStyle=cl;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.6,-w,l,0);x.quadraticCurveTo(l*.6,w,0,0);x.fill()}x.restore();
 const n=sn?11:7;for(let i=0;i<n;i++){const u=(i+.5)/n;if(!still&&u>q)continue;const s=i%2?1:-1,g=still?.55:Math.max(0,p*3-u)*.5,o=Math.min(W,H)*(.1+g*.34)*s,ll=Math.hypot(W*.84,H*.68),nx=H*.68/ll,ny=W*.84/ll;x.save();x.globalAlpha=still?1:Math.max(0,1-g*.85);x.translate(x1+W*.84*u+nx*o,y1-H*.68*u+ny*o);x.rotate(i*1.7+(still?0:p*3));shp(x,k,Math.min(W,H)*(sn?.085:.07)*(1+i%3*.18),i);x.restore()}}
return {DAY,mon,wk,left,elOf,OWN,omA,omLw,omNx,wkDay,SEA,sea,seaAt,seaT,seaLeft,seaList,md,TS,SQN,YEN,shp,burst,dot,demo,pic}})();
