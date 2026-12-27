// 通常神器24種の、実戦での働きを測る（第9版）。版がちがっても同じ物差しで比べられるように、ゲームの外から当たりを数える。
// node tools/kiki24.js ポート 出力.json 回数 場,場 段,段 [神器,神器|all]
// 場：mob＝白骨の原の3つの波（主が出るまで）／hard＝赤い棘の強敵3体とお供12体／boss＝鏡神ヤタ（白骨の原の次の主）／b0…b11＝その主。段：new＝入手直後／old＝育成後（超神器）
// 同じにする物：狩場・危険度・カイのレベル・ほかの装備（金の装備、特性なし）・遊ぶ手（bot.js の mid）・乱数の種。戦いの途中のレベル上がり・加護・落とし物は止める（はじめの装備の差だけを見る）
const L=require('./lib.js'),fs=require('fs');const [,,PT,OUT,N='10',SC='mob,hard,boss',ST='new,old',JS='all']=process.argv;
const ALL='homura setsu naru ryu kuro hoshi shio kaze hi tama kagami raishin fukujin ibara fukai funka senri koori kage yata kara hgoromo shura gasha'.split(' ');
const BASE=['w:katana','w:twin','w:great','w:spear','w:scythe','w:fuda','h','b','f','c'];
const PAIR=(process.env.PAIR||'').split(',').filter(Boolean); // 例 PAIR=gasha+ibara
const list=JS==='all'?[...BASE.map(k=>'='+k),...ALL]:JS==='-'?PAIR:JS.split(',');
(async()=>{const{b,p,er}=await L.open(+PT,{to:0});await p.evaluate(L.mk);await p.evaluate(require('./bot.js'));await p.evaluate(x=>{window.LVX=x[0];window.PO=x[1];window.NOCX=x[2];window.IVX=x[3];window.LOWX=x[4]},[process.env.LV||0,process.env.PO||'mid',+process.env.NOCX||0,+process.env.IV||.3,+process.env.LOW||0]);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;NOSAVE=true;__J.SIM=true;__J.WZ='s';g=null;gain=()=>{};dropItem=()=>{};getItem=()=>{};openBoon=()=>{g.state='play';nextWave()};finish=()=>{if(window.X)X.fin=1;g=null};
 // 当たりの出どころ。C＝いま動いている手（a ふつうの斬り・d 疾走・w 技・u 奥義）。それ以外は神器（と合体技）のはたらき
 let C='';const wr=(n,c)=>{const f=window[n];window[n]=function(...a){const o=C;C=typeof c==='function'?c(a):c;try{return f.apply(this,a)}finally{C=o}}};
 wr('attack','a');wr('slash',a=>a[5]?'d':'x');wr('spin','w');wr('land','w');wr('leap','w');wr('ult','u');wr('chain','j');wr('crack','k');wr('tsubame','w');wr('issen','w');
 const hE=hurtE,bm=boom;window.X=null;
 // 刃の火（.22）・殻の割れ（1.9）・糸断ちと奥義（cut）・兜割りの火の玉は、神器のはたらきではない
 const src=(m,o={})=>{const y=g.by||'';if(m===.22&&o.el===1&&o.noult)return'burn';if(o.cut||o.leap||o.cr&&o.dash||o.k==='shard'&&o.dash)return'w';if(o.dash&&o.ch&&o.ch2&&o.noult&&o.nocrit)return'k';if(y.startsWith('c:'))return'cb';if(C==='a'||C==='d'||C==='w'||C==='u'||C==='k')return C;if(y.startsWith('w:'))return'w';return'j'};
 hurtE=function(e,m,o={}){const h0=Math.max(0,e.hp),d0=e.dead,s=!X?'':src(m,o);const r=hE(e,m,o);if(X&&!d0&&g){const v=Math.min(h0,Math.max(0,h0-Math.max(0,e.hp)))/(e.boss?e.max:X.u);const q=X.s[s]=X.s[s]||{h:0,d:0,k:0};q.h++;q.d+=v;if(e.dead)q.k++;if(X.bm&&s!=='burn')X.bm.n++}return r};
 boom=function(...a){if(!X)return bm.apply(this,a);const s=src(0),o=X.bm;X.bm={n:0};bm.apply(this,a);const n=X.bm.n;X.bm=o;if(s==='j'||s==='cb'){const q=X.b[s]=X.b[s]||{n:0,z:0,h:0};q.n++;q.h+=n;if(!n)q.z++}};
 const cl=cLab;
 window.HERO=(st,lo)=>{const old=st==='old',lv=+(window.LVX||(old?120:37));S=__J.fresh();Object.assign(S,{intro:true,tut:9,ttl:1,lv,hi:lv,imx:lv,c2:1,c2b:32,jo:5,jko:5,g150:1,waza:{dash:1,dodge:1,spin:1,iai:1,leap:1,back:1},heard:{},kei:{dodge:1,spin:1,iai:1,leap:1,back:1},tips:{},tal:old?{t_atk:12,t_hp:8,t_as:5,t_dash:5,t_heal:3,t_g1:5,t_g2:5,t_g4:5,t_crit:3}:{t_atk:5,t_hp:5,t_as:5,t_dash:3,t_heal:2,t_g1:5,t_g2:3,t_g4:3}});
  for(let i=0;i<12;i++){S.heard[i]=1;S.clear[i]=i<10?(old?3:1):0}
  const put=(sl,o)=>{const it=makeItem(lv,o.j?4:3,o);it.af=[];if(!o.j)it.el=0;it.t=!o.j&&old?1:0;if(o.j&&old)it.aw=4;S.inv.push(it);S.eq[sl]=it.id;if(o.j)S.jdex[o.j]=1};S.inv=[];S.eq={};
  const W={w:{k:'w',wt:'katana'},h:{k:'h'},b:{k:'b'},f:{k:'f'},c1:{k:'c'},c2:{k:'c'}};let c=0;for(const x of lo){if(x[0]==='='){if(x.startsWith('=w:'))W.w={k:'w',wt:x.slice(3)};continue}const k=J[x].k;{const q=k==='c'?(c++?'c2':'c1'):k;W[W[q].j?'x':q]={j:x}}}/* 同じ枠の2本目は、超神器の枠へ（育成後だけ） */for(const k in W)put(k,W[k])};
 window.ONE=(sc,st,lo,sd)=>{SEED(1000+sd);HERO(st,lo);const c1=/^b[0-5]$/.test(sc),dg=c1?(st==='old'?4:2):st==='old'?3:1,ar=sc==='boss'?10:/^b\d/.test(sc)?+sc.slice(1):9;S.area=ar;S.dg=dg;SEED(5000+sd*7);window.X={s:{},b:{},cb:{},fin:0,ps:0,pz:0,cv:0,hp:0,u:1};start(ar,dg);const G=g;X.u=eHP(G.lv);X.fin=0;
  if(sc==='hard'){G.q=[];G.en=[];G.wave=1;for(let i=0;i<3;i++){const a=i*2.1+1,x=WW/2+Math.cos(a)*250,y=WH*.55+Math.sin(a)*250;const e=spawnE(A[9].e[0],x,y);e.th=1;e.sh=0;e.max=e.hp*=4;e.r*=1.35;e.s*=1.45;for(let k=0;k<4;k++)spawnE(A[9].e[k%2+1],x+rnd(-60,60),y+rnd(-60,60))}}
  if(sc[0]==='b'){TOBOSS()}if(window.NOCX){G.st.cx={};G.st.cb=[]}
  const B0=BOT(__J,PO,IVX),dt=1/30;let T=0,tb=null,seen=new Map(),lh=G.p.hp,win=0,k0=0;const cx0={};
  while(g===G&&T<180){T+=dt;if(LOWX)G.p.hp=Math.min(G.p.hp,G.st.HP*LOWX);B0.tick(G,dt);__J.step(dt);if(g!==G)break;
   if(G.p.hp<lh-1e-9)X.hp+=(lh-G.p.hp)/G.st.HP;lh=G.p.hp;
   if(G.p.guts!=null&&X.gu!=null&&G.p.guts<X.gu)X.cv++;X.gu=G.p.guts;
   {const now=new Set(G.ps);for(const b of G.ps)if(b.k!=='fuda'||b.star){if(!seen.has(b)){seen.set(b,1);X.ps++}}for(const b of [...seen.keys()])if(!now.has(b)){seen.delete(b);if(b.h?!Object.keys(b.h).length:b.l!==0)X.pz++}}
   for(const k in (G.cl||{}))cx0[k]=1;
   if(G.state==='dead')break;if(G.state==='win'||sc==='hard'&&!G.en.some(e=>!e.dead)&&T>1){win=1;break}
   if(sc==='mob'&&G.boss){win=1;break}
   if(sc==='hard'&&G.wave>1){win=1;break}}
  const r={t:+T.toFixed(2),w:win,hp:+X.hp.toFixed(3),cv:X.cv,k:G.kills,bh:G.boss?+(Math.max(0,G.boss.hp)/G.boss.max).toFixed(3):null,s:X.s,b:X.b,ps:X.ps,pz:X.pz,dn:B0.C.n};X=null;g=null;return r}});
const R=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT)):{};const t0=Date.now();
for(const st of ST.split(','))for(const sc of SC.split(','))for(const j of list){const k=[st,sc,j].join('|');if(R[k]&&R[k].length>=+N)continue;R[k]=await p.evaluate(([sc,st,lo,N])=>{const O=[];for(let i=0;i<N;i++)O.push(ONE(sc,st,lo,i));return O},[sc,st,j.split('+'),+N]);fs.writeFileSync(OUT,JSON.stringify(R));if((Date.now()-t0)/1000>+(process.env.MAX||1e9))break}
const av=(a,f)=>a.reduce((x,y)=>x+f(y),0)/a.length;
for(const k in R){const a=R[k],q=(f)=>av(a,f);if(process.env.Q)continue;console.log(k.padEnd(22),'秒',q(x=>x.t).toFixed(1),'勝',q(x=>x.w).toFixed(2),'傷',q(x=>x.hp).toFixed(2),'| 神器 当',q(x=>(x.s.j||{h:0}).h).toFixed(0),'量',q(x=>(x.s.j||{d:0}).d).toFixed(1),'倒',q(x=>(x.s.j||{k:0}).k).toFixed(1),'| 爆',q(x=>(x.b.j||{n:0}).n).toFixed(0),'空',q(x=>(x.b.j||{z:0}).z).toFixed(0),'| 飛',q(x=>x.ps).toFixed(0),'空',q(x=>x.pz).toFixed(0),'| 合',q(x=>(x.s.cb||{d:0}).d).toFixed(1),'倒計',q(x=>x.k).toFixed(0),'疾走1回の当たり',q(x=>(x.s.d||{h:0}).h/(x.dn||1)).toFixed(2),a[0].bh==null?'':'主の残り '+q(x=>x.bh==null?1:x.bh).toFixed(2))}
console.log('エラー',er.length,er[0]||'',((Date.now()-t0)/1000).toFixed(0)+'秒');await b.close()})().catch(e=>{console.log('落ちた',e.message.slice(0,600));process.exit(1)});
