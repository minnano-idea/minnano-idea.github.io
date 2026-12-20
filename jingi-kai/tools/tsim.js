// 子どもの記録で節を遊ばせる（12/20）。SAVE=記録のJSON NODODGE=1 node jingi-kai/tools/tsim.js '[[節の番号,rel,回数],...]'
// 息子の記録で、試しの節を遊ばせる: [[節の番号, rel, 回数],...]
const {chromium}=require('playwright');const fs=require('fs');const SAVE=fs.readFileSync(process.env.SAVE,'utf8');
const runs=JSON.parse(process.argv[2]);const ND=process.env.NODODGE==='1';
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(s=>{window.NOTOUR=1;localStorage.setItem('jingi.v1',s)},SAVE);
await p.goto('http://localhost:8765/jingi-kai/');await p.waitForTimeout(1000);
for(const [fi,rel,n] of runs)for(let k=0;k<n;k++){
 const r=await p.evaluate(([fi,rel,ND])=>{const J=__J;const S0=JSON.stringify(J.S);J.S.fu={'試一':1,'試二':1};J.SIM=true;window.__NODODGE=ND;window.__res=null;FU[fi].rel=rel;J.fuGo(fi);let t=0,mh=1,bg=[0,0];const dt=1/30;
  while(J.g&&t<150){const g=J.g,P=g.p;if(g.state==='play'){if(P.ult>=100)J.ult();if(!P.dash&&!P.leap&&P.ch>=1){let be=null,bd=1e9;for(const e of g.en){if(e.dead)continue;const q=Math.hypot(e.x-P.x,e.y-P.y);if(q<bd){bd=q;be=e}}if(be)J.dash(be.x-P.x,be.y-P.y)}}J.step(dt);t+=dt;if(J.g){mh=Math.min(mh,J.g.p.hp/J.g.st.HP);bg=[J.g.bigN||0,J.g.bigA||0]}}
  const res=window.__res,G=J.g;const info=G?{kills:G.kills,alive:G.en.filter(e=>!e.dead).map(e=>e.t+(e.pr||"")+":"+(e.hp/e.max).toFixed(2)).slice(0,6),wave:G.wave,boss:G.boss?+(G.boss.hp/G.boss.max).toFixed(2):null}:null;if(J.g)J.g.state='x';J.S=JSON.parse(S0);J.SIM=false;
  return {fu:FU[fi].id,rel,lv:(JSON.parse(S0).hi||0)+rel,win:res?res.win:null,t:res?+res.t.toFixed(1):null,minHp:+mh.toFixed(2),big:bg,info}},[fi,rel,ND]);
 console.log(JSON.stringify(r))}
console.log('errs',errs.slice(0,3));await b.close()})();
