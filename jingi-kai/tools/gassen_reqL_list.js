// 決めた節だけ、勝つのに必要なレベルを測る。SAVE=記録.json node gassen_reqL_list.js '[6,10]'
// 節ごとに、勝つのに必要な仲間のレベル（全員同じレベル）を2分探索で測る: SAVE=記録 node reqL.js 0 47
const {chromium}=require('playwright');const fs=require('fs');
const SAVE=fs.readFileSync(process.env.SAVE,'utf8');const LIST=JSON.parse(process.argv[2]),EVO=process.env.EVO==='1';
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(s=>{localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs')},SAVE);
await p.goto('http://localhost:8765/jingi-kai/gassen.html');await p.waitForTimeout(800);
for(const sid of LIST){const r=await p.evaluate(([sid,EVO])=>{const G=GS.G;G.clr={};for(let i=0;i<sid;i++)G.clr[GS.ST[i].id]=1;G.evo={};
 const win=L=>{for(const k in GS.U){G.lv[k]=L;if(EVO&&L>=10)G.evo[k]=1}const team=GS.autoTeam(sid,'smart');let w=0;for(let i=0;i<2;i++)if(GS.simRun(sid,team).win)w++;return w===2};
 let lo=1,hi=50;if(!win(hi))return {sid,id:GS.ST[sid].id,L:'>50'};if(win(lo))return {sid,id:GS.ST[sid].id,L:1};while(hi-lo>1){const m=(lo+hi)>>1;if(win(m))hi=m;else lo=m}return {sid,id:GS.ST[sid].id,L:hi,m:GS.ST[sid].m}},[sid,EVO]);console.log(JSON.stringify(r))}
await b.close()})();
