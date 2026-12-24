// 点検：合戦の節をならべて「出し方」と「編成」を変えた勝率・1分に押す回数・傷の内わけを見る
// SAVE=本編の記録.json node tools/ten_grid.js 節,節,… [秒] [Lvの差]
// 列：考える＝自動の遊び手＋相手に合わせた編成／すぐ＝出せる物を全部すぐ出す／同じ＝いつも同じ編成／でた＝でたらめな編成／ナシ＝なぞらない
const {chromium}=require('playwright');const fs=require('fs');const [,,IDS,SEC='50',DL='0']=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message));const s=JSON.parse(fs.readFileSync(process.env.SAVE));
await p.addInitScript(h=>{window.__HV=h},Object.assign({mv:1},JSON.parse(process.env.HV||'{}')));await p.addInitScript(s=>{localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs')},JSON.stringify(s));await p.goto('http://localhost:'+(process.env.PORT||8765)+'/jingi-kai/gassen.html');await p.waitForTimeout(700);
const CS=[['考える','smart',1],['すぐ','smart',1],['考える','fixed',1],['考える','rand',1],['考える','smart',0]],O={},t0=Date.now();const ids=IDS.split(',').map(Number);
while(Date.now()-t0<SEC*1000)for(const id of ids)for(let c=0;c<CS.length;c++){const r=await p.evaluate(([sid,dl,[pl,tm,kai]])=>{const G=GS.G;G.clr={};for(let i=0;i<sid;i++)G.clr[GS.ST[i].id]=1;const L=Math.max(1,Math.round(GS.meyasu0(sid))+dl);for(const k in GS.U)G.lv[k]=L;
 G.own={};{const P=Object.keys(GS.U).filter(k=>GS.U[k].ga&&!GS.U[k].kn).sort(()=>Math.random()-.5);for(const k of P.slice(0,Math.round(sid*(+(window.__HV||{}).ow||.4))))G.own[k]=1}// 進むほど福引の仲間がふえる（毎回ちがう顔ぶれ）

 // いまの進み具合で持っていてよい仲間だけにする（節の数にあわせて、少しずつふえる）
 let team;const O=GS.owned();if(tm==='rand'){const ks=Object.keys(GS.U).filter(k=>O[k]).sort(()=>Math.random()-.5);team=ks.slice(0,GS.HV&&GS.HV.tm||10);if(!team.some(k=>GS.rolOf(k)==='wall'))team[0]='bokuto'}else team=GS.autoTeam(sid,tm);
 GS.battle(sid,team,{sim:1});const B=GS.B;if(!kai)B.sk=0;let nt=0,ks=0,sl=0;const dt=1/30,s0=GS.slash;
 while(B.state==='play'&&B.t<300){if(pl==='考える'){if(!kai)B.sl=0;GS.bot(dt)}else{nt-=dt;if(nt<=0){nt=.25;for(const k of B.team)GS.deploy(k);if(B.w<4&&Math.random()<.3)GS.wallet();if(B.cn>=B.cnMax)GS.cannon();GS.botKai(null,false)}}GS.step(dt)}
 let d=0;for(const k in B.log.dep)d+=B.log.dep[k];const sh={};let sm=0;for(const k in B.mv||{}){const r=k==='kai'?'カイ':GS.rolOf(k);sh[r]=(sh[r]||0)+B.mv[k][0];sm+=B.mv[k][0]}for(const k in sh)sh[k]/=sm;
 return {w:B.state==='win'?1:0,t:B.t,d,sh,id:GS.ST[sid].id,L,h:B.hb.hp/B.hb.max}},[id,+DL,CS[c]]);const q=(O[id]=O[id]||CS.map(()=>[]));q[c].push(r)}
const av=(L,f)=>L.reduce((a,r)=>a+f(r),0)/L.length,pc=x=>String(Math.round(x*100)).padStart(3);
for(const id of ids){const q=O[id],r=q[0][0];console.log(String(r.id).padEnd(4),'Lv'+String(r.L).padEnd(2),'考える'+pc(av(q[0],r=>r.w)),'すぐ'+pc(av(q[1],r=>r.w)),'同じ'+pc(av(q[2],r=>r.w)),'でた'+pc(av(q[3],r=>r.w)),'ナシ'+pc(av(q[4],r=>r.w)),' '+Math.round(av(q[0],r=>r.t))+'秒 出撃/分',(av(q[0],r=>r.d/r.t*60)).toFixed(0)+'・すぐ'+(av(q[1],r=>r.d/r.t*60)).toFixed(0),' 傷',['カイ','atk','far','big','aid'].map(k=>k[0]+Math.round(av(q[0],r=>r.sh[k]||0)*100)).join(' '),'×'+q[0].length)}
await b.close()})();
