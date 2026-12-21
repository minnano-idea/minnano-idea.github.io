// でたらめに押す遊び方の勝率。SAVE=記録.json node gassen_random.js "[節の番号, レベル, 回数]"
// でたらめに押す遊び方の勝率：使えるボタンをでたらめに押す、財布はLv4まで、奥義はたまったら
const {chromium}=require('playwright');const fs=require('fs');const SAVE=fs.readFileSync(process.env.SAVE,'utf8');const [sid,L,N]=JSON.parse(process.argv[2]);
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(s=>{localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs')},SAVE);
await p.goto('http://localhost:8765/jingi-kai/gassen.html');await p.waitForTimeout(800);
console.log(await p.evaluate(([sid,L,N])=>{const G=GS.G;G.clr={};for(let i=0;i<sid;i++)G.clr[GS.ST[i].id]=1;for(const k in GS.U)G.lv[k]=L;const team=GS.autoTeam(sid,'smart');let w=0;const ts=[];
 for(let n=0;n<N;n++){GS.battle(sid,team,{sim:1});const B=GS.B;let nt=0;const dt=1/30;while(B.state==='play'){nt-=dt;if(nt<=0){nt=.25;if(B.w<4&&GS.wallet()){}else{if(B.cn>=B.cnMax)GS.cannon();const ok=B.team.filter(k=>B.cd[k]<=0&&B.money>=GS.U[k].c);if(ok.length&&Math.random()<.6)GS.deploy(ok[Math.floor(Math.random()*ok.length)])}}GS.step(dt)}if(B.state==='win'){w++;ts.push(Math.round(B.t))}}
 return GS.ST[sid].id+' L'+L+' でたらめ '+w+'/'+N+' '+ts.join(',')+' m'+GS.ST[sid].m},[sid,L,N]));await b.close()})();
