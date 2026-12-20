// 福引の仲間それぞれが、どれだけ勝ちを増やすか
const {chromium}=require('playwright');const fs=require('fs');
const SAVE=fs.readFileSync(process.env.SAVE,'utf8');const LIST=JSON.parse(process.argv[2]);const SIDS=[14,26,30,37];
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(s=>{localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs')},SAVE);
await p.goto('http://localhost:8765/jingi-kai/gassen.html');await p.waitForTimeout(800);
for(const u of LIST){const r=await p.evaluate(([u,SIDS])=>{const G=GS.G;const o={u,n:u?GS.U[u].n:'なし'};let tw=0;
 for(const sid of SIDS){G.clr={};for(let i=0;i<sid;i++)G.clr[GS.ST[i].id]=1;G.own={};const Lt=Math.round(1+40*Math.pow(sid/47,1.4)+(sid%4===3?3:0))-3;for(const k in GS.U)G.lv[k]=Lt;
  let team=GS.autoTeam(sid,'smart');if(u){G.own[u]=1;team=team.slice(0,9).concat([u])}let w=0;for(let i=0;i<3;i++)if(GS.simRun(sid,team).win)w++;o[GS.ST[sid].id]=w;tw+=w}o.total=tw;return o},[u,SIDS]);console.log(JSON.stringify(r))}
await b.close()})();
