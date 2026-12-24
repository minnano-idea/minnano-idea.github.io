// 点検：でたらめな編成をたくさん戦わせ、「入れると勝ちやすくなる仲間・役割」を出す。SAVE=… HV=… node tools/ten_who.js 節,節 [秒] [Lvの差]
const {chromium}=require('playwright');const fs=require('fs');const [,,IDS,SEC='45',DL='0']=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message));const s=JSON.parse(fs.readFileSync(process.env.SAVE));
await p.addInitScript(h=>{window.__HV=h},JSON.parse(process.env.HV||'{}'));await p.addInitScript(s=>{localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs')},JSON.stringify(s));await p.goto('http://localhost:'+(process.env.PORT||8765)+'/jingi-kai/gassen.html');await p.waitForTimeout(700);
const ids=IDS.split(',').map(Number),D={},t0=Date.now();while(Date.now()-t0<SEC*1000)for(const id of ids){const r=await p.evaluate(([sid,dl])=>{const G=GS.G;G.clr={};for(let i=0;i<sid;i++)G.clr[GS.ST[i].id]=1;const L=Math.max(1,Math.round(GS.meyasu0(sid))+dl);for(const k in GS.U)G.lv[k]=L;
 G.own={};{const P=Object.keys(GS.U).filter(k=>GS.U[k].ga&&!GS.U[k].kn).sort(()=>Math.random()-.5);for(const k of P.slice(0,Math.round(sid*(+(window.__HV||{}).ow||.4))))G.own[k]=1}// 進むほど福引の仲間がふえる（毎回ちがう顔ぶれ）
const O=GS.owned();const ks=Object.keys(GS.U).filter(k=>O[k]).sort(()=>Math.random()-.5),T=ks.slice(0,10);
 GS.battle(sid,T,{sim:1});const B=GS.B,dt=1/30;while(B.state==='play'&&B.t<300){GS.bot(dt);GS.step(dt)}
 // 勝ち負けだけでなく、陣の残りも点にする（勝ち 1＋残り、負け 敵の陣をけずった割合）
 const n={};for(const k of T)n[GS.rolOf(k)]=(n[GS.rolOf(k)]||0)+1;return {T,n,v:B.state==='win'?1:0,s:B.state==='win'?1:Math.max(0,1-B.eb.hp/B.eb.max)*.6,id:GS.ST[sid].id,N:Object.fromEntries(ks.map(k=>[k,GS.U[k].n+GS.rolOf(k)[0]]))}},[id,+DL]);(D[id]=D[id]||[]).push(r)}
const av=L=>L.length?L.reduce((a,r)=>a+r.s,0)/L.length:0;
for(const id of ids){const L=D[id],m=av(L),N=L[0].N;const U=Object.keys(N).map(k=>[N[k],av(L.filter(r=>r.T.includes(k)))-av(L.filter(r=>!r.T.includes(k)))]).sort((a,b)=>b[1]-a[1]);const f=x=>(x>0?'+':'')+Math.round(x*100);
console.log(L[0].id,'勝率',Math.round(L.reduce((a,r)=>a+r.v,0)/L.length*100)+'%','×'+L.length);console.log('  役割の数ごと',['wall','atk','far','aid','big'].map(k=>k+' '+[0,1,2,3,4,5].map(n=>{const q=L.filter(r=>(r.n[k]||0)===n);return q.length>4?n+':'+Math.round(av(q)*100):''}).filter(Boolean).join(' ')).join(' ｜ '));console.log('  効く',U.slice(0,9).map(x=>x[0]+f(x[1])).join(' '),' … ',U.slice(-7).map(x=>x[0]+f(x[1])).join(' '))}
await b.close()})();
