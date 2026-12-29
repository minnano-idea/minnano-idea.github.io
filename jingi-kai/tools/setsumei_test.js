// 神器の説明（実演の下の1行・data.js の d）と、実戦のしくみの照らし合わせ（第9版）。node tools/setsumei_test.js ポート
// 24種を、本物の戦い（白骨の原・入手直後の強さ）で「弾くだけ・旋風だけ・兜割りだけ・無操作」の4通りで動かし、技が敵に当たったか（＝初めての目覚めが出たか）を見る。
// JIT.HOW の型（d＝弾いた時だけ／l＝弾きや技のあと2秒／a＝いつも）と合わなければ × 。骨の拳・噴火の間隔、鏡の数なども数える。空振りで「目覚め」を使わないかも見る
const L=require('./lib.js');const PT=+(process.argv[2]||8765);
(async()=>{const{b,p,er}=await L.open(PT,{to:0});await p.goto(`http://localhost:${PT}/jingi-kai/`);await p.waitForTimeout(300);await p.evaluate(L.mk);
const R=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;document.querySelector('#gate').hidden=true;const ALL=Object.keys(J).filter(j=>!J[j].sec&&!J[j].mo&&!J[j].ev),out=[],D=1/30;gain=()=>{};
 const IT=j=>{MK({lv:37,c:9,d:1,js:[j]});S.c2=1;S.c2b=32;S.hi=S.imx=37;S.g150=1;S.gul=1;S.tq2=1;for(let i=0;i<12;i++)S.heard[i]=1;Object.assign(S.waza,{dash:1,dodge:1,spin:1,leap:1,iai:1,back:1});const by=k=>S.inv.find(i=>i.j===k),it=by(j),sl=it.k==='c'?'c1':it.k;S.eq[sl]=it.id;if(it.k==='c'&&S.eq.c2===it.id)delete S.eq.c2;S.mez={[j]:1};save()};
 const foes=(n,r0,r1)=>{const G=g;while(G.en.filter(e=>!e.dead).length<n){const a=R()*TAU,d=r0+R()*(r1-r0),e=spawnE(A[9].e[R()*3|0],clamp(G.p.x+Math.cos(a)*d,60,WW-60),clamp(G.p.y+Math.sin(a)*d,90,WH-60));e.born=0}};
 const run=(j,md,sec,o={})=>{SEED(o.sd||7);IT(j);start(9,1);const G=g;G.q=[];G.en=[];G.wave=9;G.nf=999;G.p.x=WW/2;G.p.y=WH/2;let t=0,n=0,at=null,G0=[];const fh=FIST.hit;FIST.hit=function(){G0.push(['x3',G.t]);return fh.apply(this,arguments)};
  try{while(t<sec&&g===G){G.q=[];G.wave=9;foes(12,70,230);G.p.inv=o.hurt?0:9;if(o.lo)G.p.hp=G.st.HP*o.lo;if(o.hurt&&t>1&&t<1.1){G.p.hp=1;hurtP(G.st.HP,G.p.x+20,G.p.y,'touch',0,G.en[0])}
   if(t>=n){n=t+(md==='dash'?.5:.9);const e=near(G.p.x,G.p.y,500);if(md==='dash'&&e)dash(e.x-G.p.x,e.y-G.p.y);if(md==='spin'){G.p.cs=0;spin()}if(md==='leap'){G.p.cl=0;leap()}}
   if(G.state==='boon'||G.state==='pause')G.state='play';step(D);t+=D;if(at==null&&(S.mez||{})[j]!==1/* 2＝効いた（まだ読ませていない）。第10版 */){at=t;if(!o.all)break}}}finally{FIST.hit=fh}
  const m=G.mz,z={at,tx:m&&MZ.tx(m),L:m?m.H.size:0,im:G0,hpR:null,N:NOSAVE};if(!o.keep){const L=G.en.filter(e=>!e.boss).map(e=>e.max/(G.st.ATK*Math.max(.2,Math.sqrt(G.st.gm)))).sort((a,b)=>a-b);z.hpR=L[L.length>>1];g=null}return z};
 for(const j of ALL){const pw=J[j].pw,ty=JIT.HOW[pw][0],o=pw==='shura'?{lo:.4}:pw==='guts'?{hurt:1}:{};const r={};for(const md of['dash','spin','leap','idle'])r[md]=run(j,md,25,o);out.push({j,pw,ty,r:Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.at==null?null:+v.at.toFixed(1)])),tx:r.dash.tx,hp:r.dash.hpR,D:(JIT.SC[pw]||JIT.DF).e.map(x=>x[2]),how:JI.how({j})[1],d:J[j].d})}
 // 間隔・数
 const iv=(j,k,s)=>{const L=run(j,'dash',s,{all:1}).im.filter(x=>x[0]===k).map(x=>x[1]);return L.slice(1).map((x,i)=>+(x-L[i]).toFixed(2))};
 const fist=iv('gasha','x3',20);let er0=[];{const bm=boom;let T=[];boom=function(x,y,r,m,c){if(c==='#ff6a2a'&&r===96)T.push(g.t);return bm.apply(this,arguments)};run('funka','dash',22,{all:1});boom=bm;er0=T.filter((x,i)=>!i||x-T[i-1]>1).map((x,i,a)=>i?+(x-a[i-1]).toFixed(2):0).slice(1)}
 // 空振り：拳が落ちる寸前に敵がいなくなる → 目覚めは残る → つぎに当たって、初めて目覚める
 let mi={};{SEED(3);IT('gasha');start(9,1);const G=g;G.q=[];G.en=[];G.wave=9;G.p.x=WW/2;G.p.y=WH/2;const fh=FIST.hit,fa=FIST.at;let dr=0,aim=0;FIST.hit=function(){dr++;return fh.apply(this,arguments)};FIST.at=function(){aim++;return fa.apply(this,arguments)};const e=spawnE(A[9].e[1],WW/2+200,WH/2);e.born=0;e.max=e.hp=1e30;e.sit=1;let t=0;
  while(t<6&&aim<2/* 2回目＝落ちる所が決まった時 */){G.q=[];G.p.inv=9;wake();e.x=G.p.x+200;e.y=G.p.y;step(D);t+=D}e.x=60;e.y=90;G.p.x=WW-60;G.p.y=WH-60;for(let i=0;i<12;i++){G.p.inv=9;step(D)}mi.miss=(S.mez||{}).gasha===1&&!G.mz;mi.dr=dr;
  // とどく敵がいない間は、拳を使わずに待つ
  G.tFi=0;const d0=dr;for(let i=0;i<30;i++){G.p.inv=9;e.x=60;e.y=90;wake();step(D)}mi.wait=dr===d0;
  t=0;while(t<6&&(S.mez||{}).gasha===1){G.q=[];G.p.inv=9;wake();e.x=G.p.x-200;e.y=G.p.y;step(D);t+=D}mi.hit=(S.mez||{}).gasha!==1&&!!G.mz&&G.mz.H.has(e);mi.tx=G.mz&&MZ.tx(G.mz);mi.near=G.mz&&Math.hypot(G.mz.x-e.x,G.mz.y-e.y)<60;
  // 保存されている。つぎの戦いでは、もう出ない
  mi.sv=(JSON.parse(localStorage.getItem('jingi.v1')).mez||{}).gasha!==1;FIST.hit=fh;FIST.at=fa;g=null}
 // 出る前に負けたら、つぎの戦いへ持ちこす
 {IT('gasha');start(9,1);g.p.inv=0;const G=g;finish(false);mi.lose=!!(S.mez||{}).gasha&&!!(JSON.parse(localStorage.getItem('jingi.v1')).mez||{}).gasha;S.eq.b=S.inv.find(i=>i.k==='b'&&!i.j).id;S.eq.b=S.inv.find(i=>i.j==='gasha').id;mi.re=!!(S.mez||{}).gasha;g=null}
 // はじめて神器を着けて戦う時の、ひとこと（coach）：着けている神器の本当の出し方と合っているか。いつも効く神器だけなら、言わない
 const co=coach,CT={};try{for(const j of['gasha','homura','raishin','fukujin','kage']){IT(j);for(const k in S.eq){const i=S.inv.find(x=>x.id===S.eq[k]);if(i&&i.j&&i.j!==j)delete S.eq[k]}S.twk=0;S.tut=9;save();start(9,1);const T=[];coach=t=>T.push(t);for(let i=0;i<60;i++){g.p.inv=9;step(D)}CT[j]=T.filter(t=>/神器/.test(t)).join('/')+(S.twk?'':'（まだ）');coach=co;g=null}}finally{coach=co}
 return{out,fist,er0,mi,CT,mn:calcMn()};function calcMn(){IT('kagami');const s=calc(S.eq);return s.mn}});
let ng=0,n=0;const chk=(t,ok,x='')=>{n++;if(!ok)ng++;console.log((ok?'○ ':'× ')+t,x)};
for(const x of R.out){const r=x.r,q=v=>v==null?'出ない':v+'秒',Y=v=>v!=null,w=x.pw==='dash2'||x.ty==='d'?Y(r.dash)&&!Y(r.spin)&&!Y(r.leap)&&!Y(r.idle):x.ty==='l'?Y(r.dash)&&Y(r.spin)&&Y(r.leap)&&!Y(r.idle):Y(r.dash)&&(x.pw==='gold'||Y(r.idle));chk(x.j.padEnd(8)+({d:'はじいた時だけ',l:'はじきや技のあと',a:'いつも'})[x.ty],!!w,`はじく ${q(r.dash)}・旋風 ${q(r.spin)}・兜割り ${q(r.leap)}・無操作 ${q(r.idle)}「${x.tx}」`)}
const mm=a=>[Math.min(...a),Math.max(...a)];
chk('骨の拳の間隔は2.4秒',R.fist.length>3&&mm(R.fist)[0]>=2.35&&mm(R.fist)[1]<=2.75,R.fist.join(' '));
chk('噴火の間隔は5秒',R.er0.length>1&&mm(R.er0)[0]>=4.9&&mm(R.er0)[1]<=5.6,R.er0.join(' '));
chk('氷の鏡は3枚',R.mn===3,R.mn);
chk('拳が空振りしても、目覚めは残る',R.mi.miss&&R.mi.dr>=1);
chk('とどく敵がいない間、拳は使わずに待つ',R.mi.wait);
chk('空振りのあと、初めて当たった時に目覚める（着弾の所に）',R.mi.hit&&R.mi.near,R.mi.tx);
chk('目覚めた事は、保存されている',R.mi.sv);
chk('はじめのひとこと：骸の腕・雷心は「はじきや技で目を覚ます」、焔喰は「はじくと出る」、福神・影踏みはうそを言わない',/はじきや技で目を覚ます/.test(R.CT.gasha)&&/はじきや技/.test(R.CT.raishin)&&/はじくと出る/.test(R.CT.homura)&&!/弾/.test(R.CT.fukujin),JSON.stringify(R.CT));
chk('出る前に負けたら、つぎの戦いへ持ちこす（着け直しても残る）',R.mi.lose&&R.mi.re);
// 実演の敵の硬さ（攻撃力の何倍か）と、実戦の雑魚の硬さ
const hp=R.out.map(x=>x.hp).filter(Boolean).sort((a,b)=>a-b);console.log('実戦の雑魚の硬さ（攻撃力の何倍・まん中）',hp[0].toFixed(1),'〜',hp[hp.length-1].toFixed(1));console.log('実演の敵の硬さ',R.out.map(x=>x.j+' '+(x.D.reduce((a,b)=>a+b,0)/x.D.length).toFixed(1)+'/'+(x.hp||0).toFixed(1)).join('  '));
console.log(`合格 ${n-ng}・不合格 ${ng}・エラー ${er.length}`,er[0]||'');await b.close();process.exit(ng||er.length?1:0)})().catch(e=>{console.log('落ちた',e.message.slice(0,900));process.exit(1)});
