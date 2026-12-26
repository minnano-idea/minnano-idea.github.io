// 雑魚戦のテンポ：3つの陣を通しで戦い、「残り5体以下で、もう湧かない」時間がどれだけあるかを測る。PORT=版 node tools/tempo.js 地 レベル 回数 手,…
const {chromium}=require('playwright');const [,,A='1',LV='9',N='6',PO='aim,mid']=process.argv;
(async()=>{const b=await chromium.launch();await Promise.all(PO.split(',').map(async po=>{const p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(require('./bot.js'));await p.addInitScript(()=>{window.NOTOUR=1});await p.goto(`http://localhost:${process.env.PORT||8765}/jingi-kai/`);await p.waitForTimeout(500);
const r=await p.evaluate(([a,lv,N,po])=>{const J=__J;let sd=1;const rng=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const out=[];
for(let q=0;q<N;q++){sd=1000+q*77;Math.random=rng;J.SIM=true;const S=J.fresh();J.S=S;Object.assign(S,{intro:true,tut:4,ttl:1,lv,hi:lv,waza:{dash:1}});for(let i=0;i<a;i++)S.clear[i]=1;
for(const [k,o] of [['w',{wt:'katana'}],['h'],['b'],['f'],['c'],['c']]){const it=J.makeItem(lv,k==='w'?2:1,Object.assign({k},o||{}));it.el=0;it.af=[];S.inv.push(it)}
S.area=a;S.dg=1;for(const w of J.owed())S.waza[w.k]=1;J.ready(1);J.WZ='s';J.start(a,1);const g=J.g;let T=0,few=0,emp=0,far=0,L=[],w0=0;const B0=BOT(J,po,.3),dt=1/60;
while(J.g===g&&T<240&&g.state!=='dead'&&!g.boss){T+=dt;g.p.hp=Math.max(g.p.hp,g.st.HP*.5);B0.tick(g,dt);J.step(dt);const n=g.en.filter(e=>!e.dead).length;if(!g.q.length&&n<=5){few+=dt;let m=1e9;for(const e of g.en)m=Math.min(m,Math.hypot(e.x-g.p.x,e.y-g.p.y));if(n&&m>230)far+=dt}}
J.inp.on=false;J.inp.kx=J.inp.ky=0;out.push({T,few,far,k:g.kills,xp:g.xp,lt:g.loot.length});if(J.g)J.g.state='x'}
const av=k=>+(out.reduce((x,o)=>x+o[k],0)/out.length).toFixed(1);return{t:av('T'),few:av('few'),far:av('far'),k:av('k'),xp:av('xp'),lt:av('lt')}},[+A,+LV,+N,po]);
console.log(`${A} Lv${LV} ${po.padEnd(6)} 主が出るまで ${r.t}秒　残り5体以下 ${r.few}秒（${Math.round(r.few/r.t*100)}%）　そのうち近くに敵がいない ${r.far}秒　倒した ${r.k}　経験 ${r.xp}　拾った ${r.lt}`)}));await b.close()})();
