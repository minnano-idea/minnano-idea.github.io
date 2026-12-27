// 神器の実戦の測定（第10版）。外部試験と同じ条件で、版のちがいを比べる。ゲームの外から当たりを数えるので、どの版でも同じ物差しになる。
// node tools/jissen.js ポート 出力.json 表 回数 [神器,神器|all]
// 表：n24＝通常24種・未覚醒（白骨の原・危険度1）／a24＝対象だけ覚醒4／w9a・w9i＝覚醒4の武器9種、合体技なし（白骨の原／日輪の座）／k9a・k9i＝同じ武器を6枠編成（合体技あり）で
//     s9i・s9a＝影踏み・雷心の覚醒4（日輪／白骨）／b9a・b9i など、最後に -b を付けると主の前から
// そろえる物：カイLv37・装備は敵と同じレベル（白骨50・日輪62）・金の装備・強化0・特性なし・会得した技ぜんぶ・加護は巨刃と疾風・敵と乱数の種。戦いの途中のレベル上がりと落とし物は止める
// 手：60分の1秒×22コマごとに、いちばん近い敵へ弾く（主が出たら主へ）。奥義・兜割り・旋風は、使える時にすぐ使う。見切りはねらわない
const L=require('./lib.js'),fs=require('fs');const [,,PT,OUT,TB,N='5',JS='all']=process.argv;
const W9='homura setsu naru ryu kuro hoshi shio kaze hi'.split(' '),H=['fukai','funka'],C=['tama','kagami','raishin','fukujin','ibara'],F=['senri','koori','kage','yata'],B=['kara','hgoromo','shura','gasha'],ALL=[...W9,...H,...B,...F,...C];
const T0=TB.replace(/-b$/,''),bossOnly=/-b$/.test(TB),ice=/i$/.test(T0);
const KIT=['kara',process.env.KAGE?'kage':'senri','funka','raishin','kagami'];// KAGE=1：靴を影踏みに替える（焔喰と組むと、合体技「影炎」が出る）
const LO=j=>/^[ks]9/.test(T0)&&T0[0]==='k'?[j+'4',...KIT.map(x=>x+'0')]:/^w9/.test(T0)?[j+'4',(ice?'kagami':'tama')+'0']:/^s9/.test(T0)?[j+'4',(W9.concat(H).includes(j)?'tama':'funka')+'0']:[j+(T0==='a24'?'4':'0'),(W9.includes(j)||H.includes(j)?'tama':'funka')+'0'];
const list=(JS==='all'?/^[wk]9/.test(T0)?W9:/^s9/.test(T0)?['kage','raishin','hi']:ALL:JS.split(',')).filter(j=>!(T0.includes('24')&&j==='tama'&&0));
(async()=>{const{b,p,er}=await L.open(+PT,{to:0});await p.evaluate(L.mk);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;NOSAVE=true;__J.SIM=true;__J.WZ='s';g=null;gain=()=>{};dropItem=()=>{};getItem=()=>{};window.X=null;let bn=0;
 openBoon=()=>{const G=g;g.state='play';g.boon[bn++%2?'x_fast':'x_big']=1;const h=P().hp;g.st=calc(S.eq,g.boon);if(window.NOCX){g.st.cx={};g.st.cb=[]}P().hp=Math.min(g.st.HP,h+g.st.HP*.25);nextWave()};finish=()=>{if(window.X)X.fin=1;g=null};
 const bm=boom;let S0='';boom=function(x,y,r,m,c,el,q,xo){if(!X)return bm.apply(this,arguments);const y0=g.by||'',o=S0;S0=y0==='j:homura'?(c==='#ffb03a'?'終点':r===64?'道の炎':'初爆'):y0==='c:kageen'?'影炎':y0==='c:funka2'?'大噴火':y0.startsWith('c:')?'合体':'';try{return bm.apply(this,arguments)}finally{S0=o}};
 const kf=KF.warp;let IN='';const wr=(n,c)=>{const f=window[n];window[n]=function(...a){const o=IN;IN=typeof c==='function'?c(a):c;try{return f.apply(this,a)}finally{IN=o}}};
 wr('attack','ふつう');wr('slash',a=>a[5]?'疾走':'重ね斬り');wr('spin','技');wr('land','技');wr('leap','技');wr('ult','奥義');
 const hE=hurtE;hurtE=function(e,m,o={}){const h0=Math.max(0,e.hp),d0=e.dead,k=!X?'':S0||(o.k?'神器':'')||(g.by&&g.by[0]==='c'?'合体':g.by&&g.by[0]==='j'?'神器':'')||(m===.22&&o.el===1&&o.noult?'神器':'')||IN||(o.cut&&!o.dash?'技':'神器');const r=hE(e,m,o);if(X&&!d0&&g){const v=Math.max(0,h0-Math.max(0,e.hp)),Q=e.boss?X.b:X.m,q=Q[k]=Q[k]||[0,0,0];q[0]++;q[1]+=e.boss?v/e.max:v/X.u;if(e.dead)q[2]++}return r};
 window.HERO=(lo,lv)=>{S=__J.fresh();Object.assign(S,{intro:true,tut:9,ttl:1,lv:37,hi:37,imx:37,c2:1,c2b:34,jo:5,jko:5,g150:1,waza:{dash:1,dodge:1,spin:1,iai:1,leap:1,back:1},heard:{},kei:{dodge:1,spin:1,iai:1,leap:1,back:1},tips:{},tal:{}});for(let i=0;i<12;i++){S.heard[i]=1;S.clear[i]=i<11?1:0}
  const put=(sl,o,aw)=>{const it=makeItem(lv,o.j?4:3,o);it.lv=lv;it.af=[];if(!o.j)it.el=0;it.t=0;it.up=0;if(aw)it.aw=aw;S.inv.push(it);S.eq[sl]=it.id;if(o.j)S.jdex[o.j]=1};S.inv=[];S.eq={};let c=0;const D={w:[{k:'w',wt:'katana'},0],h:[{k:'h'},0],b:[{k:'b'},0],f:[{k:'f'},0],c1:[{k:'c'},0],c2:[{k:'c'},0]};
  for(const x of lo){const j=x.slice(0,-1),k=J[j].k,s=k==='c'?(c++?'c2':'c1'):k;D[s]=[{j},+x.slice(-1)]}for(const k in D)put(k,...D[k])};
 window.ONE=(ar,lo,sd,o)=>{SEED(1000+sd);bn=0;const lv=ar===9?50:ar===11?62:0;HERO(lo,lv||stLv(ar,1));S.area=ar;S.dg=1;window.NOCX=o.no;SEED(5000+sd*7);X={b:{},m:{},u:1};start(ar,1);const G=g;X.u=eHP(G.lv);if(o.no){G.st.cx={};G.st.cb=[]}if(o.bo){G.boon={x_big:1,x_fast:1};G.st=calc(S.eq,G.boon);if(o.no){G.st.cx={};G.st.cb=[]}TOBOSS()}
  const cz=calc;if(o.pw!==1){calc=function(){const s=cz.apply(this,arguments);s.ATK*=o.pw;return s};G.st.ATK*=o.pw}const dt=1/60;let f=0,tb=null,lh=G.p.hp,win=0,dm=0,gu=0,au=0,gd=0,pg=G.p.guts,cl={},P0;const R={lv:G.lv};
  while(g===G&&f<60*240){f++;P0=G.p;if(G.state==='play'){const bo=G.boss&&!G.boss.dead?G.boss:null;if(f%22===0){let e=bo;if(!e){let d=1e9;for(const q of G.en)if(!q.dead&&!(q.born>.2)){const z=Math.hypot(q.x-P0.x,q.y-P0.y);if(z<d){d=z;e=q}}}if(e)dash(e.x-P0.x||1,e.y-P0.y)}if(P0.ult>=100&&(bo||G.en.length>5))ult();if(!(P0.cl>0)&&!P0.dash)leap();if(!(P0.cs>0)&&!P0.dash&&!P0.leap)spin()}
   if(bo0(G)&&tb==null)tb=f/60;__J.step(dt);if(g!==G)break;if(P0.hp<lh-1e-9)dm+=(lh-P0.hp)/G.st.HP;lh=P0.hp;if(P0.guts<pg)gu++;pg=P0.guts;for(const k in(G.cl||{}))cl[k]=1;
   if(G.state==='dead')break;if(G.state==='win'){win=1;break}}
  function bo0(G){return G.boss&&!G.boss.dead&&G.state==='play'}
  Object.assign(R,{t:+(f/60).toFixed(2),tb:tb==null?null:+tb.toFixed(2),w:win,to:!win&&G.state!=='dead'?1:0,dm:+dm.toFixed(3),gu,k:G.kills,gold:Math.round(G.gold||0),bh:G.boss?+(Math.max(0,G.boss.hp)/G.boss.max).toFixed(3):1,b:X.b,m:X.m,cb:G.st.cb.map(c=>c.k)});X=null;g=null;calc=cz;return R}});
const R=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT)):{};const ar=process.env.AR?+process.env.AR:ice?11:9;
const av=(a,f)=>a.reduce((x,y)=>x+f(y),0)/(a.length||1),md=(a,f)=>{const z=a.map(f).sort((x,y)=>x-y);return z.length?(z[(z.length-1)>>1]+z[z.length>>1])/2:0};
for(const j of list){const k=[TB+(process.env.AR?'@'+ar:'')+(process.env.PW?'*'+process.env.PW:''),j].join('|');if(!(R[k]&&R[k].length>=+N)){R[k]=await p.evaluate(([ar,lo,N,o])=>{const O=[];for(let i=0;i<N;i++)O.push(ONE(ar,lo,i,o));return O},[ar,LO(j),+N,{no:T0[0]!=='k',bo:bossOnly,pw:+(process.env.PW||1)}]);fs.writeFileSync(OUT,JSON.stringify(R))}
 const a=R[k],s={};for(const x of a)for(const q in x.b)s[q]=(s[q]||0)+x.b[q][1]/a.length;console.log(k.padEnd(14),'平均',av(a,x=>x.t).toFixed(2),'中央',md(a,x=>x.t).toFixed(2),'主まで',av(a,x=>x.tb==null?x.t:x.tb).toFixed(2),'主',av(a,x=>x.tb==null?0:x.t-x.tb).toFixed(2),'勝',av(a,x=>x.w).toFixed(2),'時',av(a,x=>x.to),'傷',av(a,x=>x.dm).toFixed(2),'|',Object.entries(s).sort((x,y)=>y[1]-x[1]).slice(0,6).map(x=>x[0]+(x[1]*100).toFixed(0)).join(' '),a[0].cb.length?'｜'+a[0].cb:'')}
console.log('エラー',er.length,er[0]||'');await b.close()})().catch(e=>{console.log('落ちた',e.message.slice(0,900));process.exit(1)});
