// 点検：合戦で出し方だけを変えた勝率。SAVE=本編の記録.json node tools/ten_play.js 節 Lvの差 [秒]
const {chromium}=require('playwright');const fs=require('fs');const [,,SID,DL,SEC='45']=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message));const s=JSON.parse(fs.readFileSync(process.env.SAVE));
await p.addInitScript(s=>{localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs')},JSON.stringify(s));await p.goto('http://localhost:'+(process.env.PORT||8765)+'/jingi-kai/gassen.html');await p.waitForTimeout(700);
const PL=['考える','でたらめ','全部すぐ','斬り手だけ','なぞらない','なぞるだけ'];const o={};const t0=Date.now();let L=0;
while(Date.now()-t0<SEC*1000)for(const pl of PL){const r=await p.evaluate(([sid,dl,pl])=>{const G=GS.G;G.clr={};for(let i=0;i<sid;i++)G.clr[GS.ST[i].id]=1;const L=Math.max(1,Math.round(GS.meyasu0(sid))+dl);for(const k in GS.U)G.lv[k]=L;let team=GS.autoTeam(sid,'smart');
 if(pl==='斬り手だけ')team=team.filter(k=>GS.rolOf(k)==='atk');GS.battle(sid,team,{sim:1});const B=GS.B;let nt=0,ks=0;const dt=1/30;
 while(B.state==='play'&&B.t<240){if(pl==='考える'){GS.bot(dt)}else{nt-=dt;if(nt<=0){nt=.25;if(pl!=='なぞるだけ'){const ok=B.team.filter(k=>B.cd[k]<=0&&B.money>=GS.U[k].c||B.cd[k]==null&&B.money>=GS.U[k].c);const pick=pl==='全部すぐ'?ok:pl==='でたらめ'?(Math.random()<.6&&ok.length?[ok[Math.random()*ok.length|0]]:[]):ok;for(const k of pick)GS.deploy(k);if(B.w<4&&Math.random()<.3)GS.wallet()}if(B.cn>=B.cnMax)GS.cannon()}
   if(pl!=='なぞらない'&&(ks-=dt)<=0){ks=.35;if(B.sl>=1&&Math.random()<.55){const ky=664/600;let by=0,bn=0;for(const e of B.e){if(e.dead)continue;let n=0;for(const f of B.e)if(!f.dead&&Math.abs(f.y-e.y)<40)n+=f.boss?1.5:1;if(n>bn){bn=n;by=e.y}}if(bn>=1)GS.slash(-150,by,150,by)}}}GS.step(dt)}
 return [B.state==='win'?1:0,Math.round(B.t),L,GS.ST[sid].id]},[+SID,+DL,pl]);L=r[2]+' '+r[3];(o[pl]=o[pl]||[]).push(r)}
console.log('節'+SID,'Lv'+L,Object.entries(o).map(([k,v])=>k+' '+Math.round(v.reduce((a,b)=>a+b[0],0)/v.length*100)+'%('+Math.round(v.reduce((a,b)=>a+b[1],0)/v.length)+'s)').join(' '),'各'+o['考える'].length);await b.close()})();
