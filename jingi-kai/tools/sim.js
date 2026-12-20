// 記録を読みこんで、自動で遊ばせて時間を測る（12/20）。
// 使い方: サイトのフォルダで python3 -m http.server 8765 を動かし、
//   SAVE=記録のJSONファイル node jingi-kai/tools/sim.js '[[地,危険度,回数],...]'
// 記録の文字（base64）は base64 -d でJSONに戻す。家族の記録はリポジトリに入れない。
const {chromium}=require('playwright');const fs=require('fs');
const SAVE=fs.readFileSync(process.env.SAVE,'utf8');
const plan=JSON.parse(process.argv[2]);// [[area,dg,n],...]
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(s=>{window.NOTOUR=1;localStorage.setItem('jingi.v1',s)},SAVE);
await p.goto('http://localhost:8765/jingi-kai/');await p.waitForTimeout(1000);
const out=[];
for(const [a,d,n] of plan){for(let k=0;k<n;k++){
 const r=await p.evaluate(([a,d])=>{const J=__J;J.SIM=true;const S0=JSON.stringify(J.S);window.__res=null;J.start(a,d);const g0=J.g;let t=0,bt=null,bh0=null;const dt=1/30;
  while(J.g&&t<180){const g=J.g,P=g.p;if(g.boss&&bt===null){bt=g.t}
   if(g.state==='play'){if(P.ult>=100)J.ult();if(!P.dash&&!P.leap&&P.ch>=1){let best=null,bd=1e9;for(const e of g.en){if(e.dead)continue;const q=Math.hypot(e.x-P.x,e.y-P.y);if(q<bd){bd=q;best=e}}if(best)J.dash(best.x-P.x,best.y-P.y)}}
   J.step(dt);t+=dt}
  const res=window.__res;const lv=g0.lv;J.S=JSON.parse(S0);J.SIM=false;
  const fs2=J.g?{wave:J.g.wave,q:J.g.q.length,en:J.g.en.filter(e=>!e.dead).length,ehp:(()=>{const e=J.g.en.find(e=>!e.dead);return e?+(e.hp/e.max).toFixed(3)+(e.sh?"殻":"")+(e.th?"棘":""):null})(),kills:J.g.kills,st:J.g.state,bh:J.g.boss?+(J.g.boss.hp/J.g.boss.max).toFixed(3):null,php:+(J.g.p.hp/J.g.st.HP).toFixed(2),pull:!!J.g.pull,brk:J.g.boss&&J.g.boss.brk,gm:J.g.st.gm,p2:J.g.boss&&J.g.boss.p2,born:J.g.boss&&J.g.boss.born,first:J.g.first,pro:J.g.pro,fin:J.g.fin,ts:J.g.ts,frz:J.g.boss&&J.g.boss.frz,kb:J.g.boss&&J.g.boss.kb,dead:J.g.boss&&J.g.boss.dead}:null;if(J.g){J.g.state="x"}return {fs2,a,d,lv,win:res?res.win:null,t:res?+res.t.toFixed(1):null,boss_t:bt===null?null:+bt.toFixed(1),bossHpLeft:res?+res.boss.toFixed(2):null,kills:res?res.kills:null,timeout:!res}},[a,d]);
 out.push(r);console.log(JSON.stringify(r))}}
console.log('errs',errs.slice(0,5));await b.close()})();
