// 神器を1つだけ着けて、技あり／技なしで雑魚60体を倒す秒数を測る（新しい数字。12/20）。使い方: M=192 N=3 node measure.js '[["homura",0,0],["kage",4,5]]'（[神器, 覚醒, 重ね]）
// 神器ごとの技の強さを測る（新しい数字）。[神器, 覚醒, 重ね] ごとに、技あり／技なしで雑魚60体を倒す秒数
const {chromium}=require('playwright');
const list=JSON.parse(process.argv[2]);const N=+(process.env.N||3),M=+(process.env.M||6);
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.NOTOUR=1});
await p.route('**/game.js',async r=>{const res=await r.fetch();let t=await res.text();
 t=t.replace("if(it.j){pw[J[it.j].pw]=1;","if(it.j&&window.__NOPW===it.j){}else if(it.j){pw[J[it.j].pw]=1;");
 t=t.replace("function hurtP(d,x,y){","function hurtP(d,x,y){if(window.__GOD)return;");t=t.replace("function getItem(it){","function getItem(it){if(!it){window.__bad=(window.__bad||0)+1;return}");r.fulfill({response:res,body:t})});
await p.goto('http://localhost:8765/jingi-kai/');await p.waitForTimeout(800);
for(const [j,aw,sp] of list){const R={j,aw,sp};for(const off of [0,1]){const ts=[];for(let k=0;k<N;k++){
 const t=await p.evaluate(([j,aw,sp,off,M])=>{const J=__J;const s=J.fresh();s.intro=true;s.tut=99;s.lv=60;s.hi=60;s.clear={0:5,1:5,2:5,3:5,4:5,5:5};s.waza={dash:1,back:1,spin:1,dodge:1,leap:1,iai:1};s.heard={0:1,1:1,2:1,3:1,4:1,5:1};J.S=s;
  const it=j?J.makeItem(60,4,{j}):null;if(it){it.nl=20;it.aw=aw;if(sp){it.sp=sp}s.inv.push(it);s.jdex[j]=1}
  const kind=it?it.k:'w';if(!it||kind!=='w'){const w=J.makeItem(228,3,{k:'w',wt:'katana'});w.el=0;w.af=[];s.inv.push(w);s.eq.w=w.id}
  if(it){const sl=kind==='c'?'c1':kind;s.eq[sl]=it.id;if(it.aw>3&&sl!=='x'){}}
  window.__NN=1;window.__GOD=1;window.__NOPW=off?j:null;J.SIM=true;window.__res=null;
  if(!FU.find(f=>f.id==='計'))FU.push({id:'計',a:2,lv:60,m:M,rf:1,w:[[[0,20]],[[0,20]],[[0,20]]]});
  const fi=FU.findIndex(f=>f.id==='計');s.fu={};FU.forEach(f=>s.fu[f.id]=1);FU[fi].m=M;J.fuGo(fi);let t=0;const dt=1/30;
  while(J.g&&t<200){const g=J.g,P=g.p;P.hp=g.st.HP;if(g.state==='play'){if(P.ult>=100)J.ult();if(!P.dash&&!P.leap&&P.ch>=1){let be=null,bd=1e9;for(const e of g.en){if(e.dead)continue;const q=Math.hypot(e.x-P.x,e.y-P.y);if(q<bd){bd=q;be=e}}if(be)J.dash(be.x-P.x,be.y-P.y)}}J.step(dt);t+=dt}
  const r=window.__res;if(J.g)J.g.state='x';J.SIM=false;window.__NN=0;window.__NOPW=null;return r&&r.win?r.t:null},[j,aw,sp,off,M]);
 ts.push(t)}R[off?'off':'on']=ts.map(x=>x==null?null:+x.toFixed(1))}
 const av=a=>{const v=a.filter(x=>x!=null);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null};R.k=av(R.off)&&av(R.on)?+(av(R.off)/av(R.on)).toFixed(2):null;console.log(JSON.stringify(R))}
console.log("errs",errs.slice(0,3),await p.evaluate(()=>window.__bad));await b.close()})();
