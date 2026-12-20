// 期間限定の地を、特攻なし（0）・護符（c）・武器（w）・護符と超神器（cx）・二重（cx2）で遊ばせる。
// SAVE=記録のJSON node jingi-kai/tools/evsim.js '[[難しさ0-2,特攻,回数],...]' [上限秒]
// 鉄の砦を、特攻なし／ありで遊ばせる
const {chromium}=require('playwright');const fs=require('fs');const SAVE=fs.readFileSync(process.env.SAVE,'utf8');
const plan=JSON.parse(process.argv[2]);const CAP=+(process.argv[3]||120);
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(s=>{window.NOTOUR=1;localStorage.setItem('jingi.v1',s)},SAVE);
await p.goto('http://localhost:8765/jingi-kai/');await p.waitForTimeout(1000);
for(const [t,tok,n] of plan)for(let k=0;k<n;k++){
 const r=await p.evaluate(([t,tok,CAP])=>{const J=__J;J.SIM=true;const S0=JSON.stringify(J.S);
  if(tok==='w'||tok==='c'){const it=J.makeItem(J.S.lv,4,{j:tok==='w'?'tetsu1':'tetsu2'});J.S.inv.push(it);J.S.eq[tok==='w'?'w':'c1']=it.id}
  if(tok==='cx'||tok==='cx2'){const a=J.makeItem(J.S.lv,4,{j:'tetsu2'});if(tok==='cx2'){a.aw=4;a.sp=2}J.S.inv.push(a);J.S.eq.c1=a.id;const x=J.makeItem(J.S.lv,4,{j:'tetsu1'});x.aw=4;if(tok==='cx2')x.sp=2;J.S.inv.push(x);J.S.eq.x=x.id}
  window.__res=null;J.evGo(t);let tt=0;const dt=1/30;
  while(J.g&&tt<CAP){const g=J.g,P=g.p;if(g.state==='play'){if(P.ult>=100)J.ult();if(!P.dash&&!P.leap&&P.ch>=1){let be=null,bd=1e9;for(const e of g.en){if(e.dead)continue;const q=Math.hypot(e.x-P.x,e.y-P.y);if(q<bd){bd=q;be=e}}if(be)J.dash(be.x-P.x,be.y-P.y)}}J.step(dt);tt+=dt}
  const r=window.__res,G=J.g;const info=G?{wave:G.wave,kills:G.kills,boss:G.boss?+(G.boss.hp/G.boss.max).toFixed(3):null,php:+(G.p.hp/G.st.HP).toFixed(2)}:null;if(J.g)J.g.state='x';
  const ev=J.S.ev,hi=J.S.hi,cl=JSON.stringify(J.S.clear);J.S=JSON.parse(S0);J.SIM=false;
  return {t,tok,win:r?r.win:null,time:r?+r.t.toFixed(1):null,hp:r?+r.hp.toFixed(2):null,info,ev,hiAfter:hi,clearSame:cl===JSON.stringify(JSON.parse(S0).clear)}},[t,tok,CAP]);
 console.log(JSON.stringify(r))}
console.log('errs',errs.slice(0,3));await b.close()})();
