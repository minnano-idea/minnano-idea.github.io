// 神器合戦を自動で遊ばせる（12/20）。SAVE=記録.json node gassen_sim.js '[[節の番号, "smart"か"fixed"か[編成], 回数, {lv:{仲間:レベル}}]]'
// 合戦を自動で遊ばせる: SAVE=記録 node gs.js '[[節番号, [編成], 回数, {lv:{}}]]'
const {chromium}=require('playwright');const fs=require('fs');
const SAVE=process.env.SAVE?fs.readFileSync(process.env.SAVE,'utf8'):null;const runs=JSON.parse(process.argv[2]);
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(s=>{if(s)localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs')},SAVE);
await p.goto('http://localhost:8765/jingi-kai/gassen.html');await p.waitForTimeout(800);
for(const [sid,team,n,o] of runs){const out=await p.evaluate(([sid,team,n,o])=>{const G=GS.G;if(typeof team==='string')team=GS.autoTeam(sid,team);window.__t=team;G.lv=o&&o.lv||{};const L=[];for(let i=0;i<n;i++)L.push(GS.simRun(sid,team));return L},[sid,team,n||1,o]);
 const tm=await p.evaluate(()=>window.__t);console.log(sid,JSON.stringify(team).slice(0,20),out.map(r=>(r.win?'勝':'負')+r.t+'s 陣'+r.hb+' 敵陣'+r.eb+' w'+r.w+' 奥'+r.cn).join(' | '))}
function GS_name(s){return s}
console.log('errs',errs.slice(0,5));await b.close()})();
