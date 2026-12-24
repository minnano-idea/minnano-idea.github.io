'use strict';
/* 暦（こよみ）：日付だけで決まる「週・月・季節の区切り」と、見た目の宝「太刀筋」。本編と合戦の両方で読む。
   ・今週の大物（本編）…… 12週で12の主を一巡し、弱点の色と掟は巡るたびに変わる（10年ぶんを調べて、同じ組み合わせは33週より近くに出ない）
   ・季節の催し …… SEA に1行足すだけ。毎月15〜17日の福引祭は自動
   ・太刀筋 …… 大物の「極」でもらう、斬った跡の見た目。強さは変わらない */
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
for(const x of SEA)x.t=seaT(x);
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
 {n:'花ふぶき',c:'#ffc2da',c2:'#ff6fa5'},{n:'鬼火',c:'#b4ffe0',c2:'#35c79a'},{n:'鏡あかり',c:'#ffffff',c2:'#ff9ad8'},{n:'日輪',c:'#ffe28a',c2:'#ff9a1a'}];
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
 else{x.moveTo(0,z);x.bezierCurveTo(-z*1.2,z*.1,-z*.7,-z*1.1,0,-z*.55);x.bezierCurveTo(z*.7,-z*1.1,z*1.2,z*.1,0,z);x.fill()}}
// 斬った線にそって散る粒。put(粒) で受け取る。sn＝真（3色そろった太刀筋）は粒が多くて大きい
function burst(k,x,y,x2,y2,sn,put){const l=Math.hypot(x2-x,y2-y)||1,n=Math.min(sn?20:12,4+Math.round(l/(sn?22:36))),ux=(x2-x)/l,uy=(y2-y)/l;
 for(let i=0;i<n;i++){const q=(i+.5)/n,s=i%2?1:-1,v=50+Math.random()*120;put({k:'ts',ts:k,i,x:x+(x2-x)*q,y:y+(y2-y)*q-8,vx:-uy*s*v+ux*40,vy:ux*s*v+uy*40-30,a:Math.random()*TAU,va:(Math.random()-.5)*7,z:(sn?7.5:6)+Math.random()*5,t:-q*.06,d:.55+Math.random()*.35})}}
function dot(x,f,a=1){const i=1-f.t/f.d;if(f.t<0||i<=0)return;x.save();x.globalAlpha=Math.min(1,i*1.7)*a;x.translate(f.x+f.vx*f.t,f.y+f.vy*f.t+60*f.t*f.t);x.rotate((f.a||0)+(f.va||0)*f.t);shp(x,f.ts,f.z*(.55+.45*i),f.i);x.restore()}
// 見本の絵（1枚の小さなcanvasに、一太刀と粒）。p＝0〜1 の進み。止めた絵なら省く
function demo(c,k,sn,p){const r=2,W=c.clientWidth||64,H=c.clientHeight||64;if(c.width!==W*r){c.width=W*r;c.height=H*r}const x=c.getContext('2d'),T=TS[k];x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);
 const still=p==null,q=still?.42:Math.min(1,p*3),x1=W*.08,y1=H*.84,dx=W*.84*(still?1:q),dy=-H*.68*(still?1:q),l=Math.hypot(dx,dy),f=still?1:Math.max(0,1-Math.max(0,p-.33)*2.2);
 x.save();x.translate(x1,y1);x.rotate(Math.atan2(dy,dx));for(const [w,cl] of [[Math.min(W,H)*.15,T.c],[Math.min(W,H)*.06,'#fff']]){x.globalAlpha=f;x.fillStyle=cl;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.6,-w,l,0);x.quadraticCurveTo(l*.6,w,0,0);x.fill()}x.restore();
 const n=sn?11:7;for(let i=0;i<n;i++){const u=(i+.5)/n;if(!still&&u>q)continue;const s=i%2?1:-1,g=still?.55:Math.max(0,p*3-u)*.5,o=Math.min(W,H)*(.1+g*.34)*s,ll=Math.hypot(W*.84,H*.68),nx=H*.68/ll,ny=W*.84/ll;x.save();x.globalAlpha=still?1:Math.max(0,1-g*.85);x.translate(x1+W*.84*u+nx*o,y1-H*.68*u+ny*o);x.rotate(i*1.7+(still?0:p*3));shp(x,k,Math.min(W,H)*(sn?.085:.07)*(1+i%3*.18),i);x.restore()}}
return {DAY,mon,wk,left,elOf,OWN,omA,omLw,omNx,wkDay,SEA,sea,seaAt,seaT,seaLeft,seaList,md,TS,shp,burst,dot,demo}})();
