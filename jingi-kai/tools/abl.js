// 記録から層を1つずつ外し、与える傷を測る（新しい数字。12/20）。使い方: SAVE=記録.json N=1 TT=20 node abl.js '[["full",""],["no tal","S.tal={}"]]'
// 息子の記録から層を1つずつ外し、30秒で与える傷の合計（敵は倒れない）を測る
const {chromium}=require('playwright');const fs=require('fs');const SAVE=fs.readFileSync(process.env.SAVE,'utf8');
const V=JSON.parse(process.argv[2]);const N=+(process.env.N||2),TT=+(process.env.TT||30);
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.NOTOUR=1});
await p.route('**/game.js',async r=>{const res=await r.fetch();let t=await res.text();
 t=t.replace("function hurtP(d,x,y){","function hurtP(d,x,y){if(window.__GOD)return;");
 t=t.replace("function getItem(it){","function getItem(it){if(!it)return;");
 t=t.replace("  e.hp-=dh;e.fl=.09;","  if(window.__T!=null){window.__T+=dh;const k=(new Error().stack.split('\\n')[2]||'').trim().split(' ')[1]+(o.dash?'|d':'')+(o.chn?'|chn':'');window.__K[k]=(window.__K[k]||0)+dh}\n  e.hp-=dh;e.fl=.09;");
 r.fulfill({response:res,body:t})});
await p.goto('http://localhost:8765/jingi-kai/');await p.waitForTimeout(800);
for(const [name,code] of V){const out=[];let top=null,st=null;for(let k=0;k<N;k++){
 const r=await p.evaluate(([SAVE,code,TT])=>{const J=__J;const s=Object.assign(J.fresh(),JSON.parse(SAVE));s.fu={};FU.forEach(f=>s.fu[f.id]=1);J.S=s;
  window.__NN=1;window.__GOD=1;(new Function('S','J',code))(s,J);J.SIM=true;
  if(!FU.find(f=>f.id==='計'))FU.push({id:'計',a:2,lv:60,m:1e7,rf:1,w:[[[0,20]],[[0,20]],[[0,20]]]});
  const fi=FU.findIndex(f=>f.id==='計');FU[fi].m=1e7;J.fuGo(fi);window.__T=0;window.__K={};let t=0;const dt=1/30;
  while(J.g&&t<TT){const g=J.g,P=g.p;if(g.state==='play'){if(P.ult>=100)J.ult();if(!P.dash&&!P.leap&&P.ch>=1){let be=null,bd=1e9;for(const e of g.en){if(e.dead)continue;const q=Math.hypot(e.x-P.x,e.y-P.y);if(q<bd){bd=q;be=e}}if(be)J.dash(be.x-P.x,be.y-P.y)}}J.step(dt);t+=dt}
  const st=J.g?{ATK:Math.round(J.g.st.atk0||0),A:J.g.st.ATK|0}:null;const tot=window.__T;const K=window.__K;window.__T=null;if(J.g)J.g.state='x';J.SIM=false;window.__NN=0;window.__GOD=0;
  return {dps:tot/TT/ (J.g?1:1),st,top:Object.entries(K).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>k+' '+(v/tot*100|0)+'%')}},[SAVE,code,TT]);
 out.push(r.dps);top=r.top;st=r.st}
 console.log(JSON.stringify({name,dps:out.map(x=>+(x/1000).toFixed(1)),st,top}))}
console.log('errs',errs.slice(0,3));await b.close()})();
