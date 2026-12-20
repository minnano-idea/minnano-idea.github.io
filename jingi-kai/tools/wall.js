// 壁さがし（12/20）: 設定ごとに、勝てる最高の危険度をさがす。
// SAVE=記録のJSON node jingi-kai/tools/wall.js '[{"prog":1},{"prog":1,"ax":1.5}]' [地] [1戦の上限秒]
// prog: 1つ手前を倒したことにして神器を育てる。ax: 攻撃力の倍率。h/dm: 敵の体力・攻撃のレベルごとの伸び。tc: 天地一閃の雑魚への倍率。
// 注意: 勝ち負けに運があるので、壁の前後は回数を増やして確かめる。
// 壁さがし: 設定ごとに、潮鳴りの都で勝てる最高の危険度をさがす
const {chromium}=require('playwright');const fs=require('fs');const SAVE=fs.readFileSync(process.env.SAVE,'utf8');
const cfgs=JSON.parse(process.argv[2]);const area=+(process.argv[3]||6),CAP=+(process.argv[4]||60);
(async()=>{const b=await chromium.launch();
for(const c of cfgs){const p=await b.newPage();
 await p.addInitScript(([s,c])=>{window.NOTOUR=1;window.__C=c;localStorage.setItem('jingi.v1',s)},[SAVE,c]);
 await p.route('**/game.js',async r=>{const res=await r.fetch();let t=await res.text();
  t=t.replace('const eHP=pw4(34,1.56,1.14,1.142,1.105), eDM=pw4(14,1.40,1.095,1.115,1.095)','const eHP=pw4(34,1.56,1.14,1.142,window.__C.h||1.105), eDM=pw4(14,1.40,1.095,1.115,window.__C.dm||1.095)');
  t=t.replace('if(TM){s.ATK*=TM.atk;s.HP*=TM.hp}','if(TM){s.ATK*=TM.atk;s.HP*=TM.hp}s.ATK*=window.__C.ax||1;s.HP*=window.__C.hx||1;');
  if(c.tc)t=t.replace('Math.max(1,e.hp)*6/Math.max(1,st.ATK)','window.__C.tc');r.fulfill({response:res,body:t})});
 await p.goto('http://localhost:8765/jingi-kai/');await p.waitForTimeout(800);
 const run=d=>p.evaluate(([a,d,CAP])=>{const J=__J;J.SIM=true;const S0=JSON.stringify(J.S);window.__res=null;if(window.__C.prog)J.S.hi=Math.max(J.S.hi,J.stLv(a,d-1));J.start(a,d);let t=0;const dt=1/30;
  while(J.g&&t<CAP){const g=J.g,P=g.p;if(g.state==='play'){if(P.ult>=100)J.ult();if(!P.dash&&!P.leap&&P.ch>=1){let be=null,bd=1e9;for(const e of g.en){if(e.dead)continue;const q=Math.hypot(e.x-P.x,e.y-P.y);if(q<bd){bd=q;be=e}}if(be)J.dash(be.x-P.x,be.y-P.y)}}J.step(dt);t+=dt}
  const r=window.__res;if(J.g)J.g.state='x';J.S=JSON.parse(S0);J.SIM=false;return r&&r.win?+r.t.toFixed(1):null},[area,d,CAP]);
 const ok=async d=>{const a=await run(d);if(a!==null)return a;return await run(d)};
 // 上へ倍々でさがし、二分で詰める
 let lo=19,hi=null,tl={};let d=20,step=2;
 while(hi===null&&d<400){const r=await ok(d);tl[d]=r;if(r!==null){lo=d;d+=step;step*=2}else hi=d}
 while(hi!==null&&hi-lo>1){const m=(lo+hi)>>1;const r=await ok(m);tl[m]=r;if(r!==null)lo=m;else hi=m}
 console.log(JSON.stringify({cfg:c,wall:lo,times:tl}));await p.close()}
await b.close()})();
