// 神器合戦を毎日遊んだら何日でどこまで進むか（物語のあとは塔）。SAVE=記録.json DAYS=30 KI=90 node gassen_camp.js
// 合戦を毎日遊んだら、何日でどこまで進むか: SAVE=記録 DAYS=30 node camp.js
const {chromium}=require('playwright');const fs=require('fs');
const SAVE=process.env.SAVE?fs.readFileSync(process.env.SAVE,'utf8'):JSON.stringify({v:1,gy:0,inv:[],jdex:{}});const DAYS=+(process.env.DAYS||30),KI=+(process.env.KI||90);
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
await p.addInitScript(s=>{if(!sessionStorage.x){localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs');sessionStorage.x=1}},SAVE);
await p.goto('http://localhost:8765/jingi-kai/gassen.html');await p.waitForTimeout(800);
for(let d=1;d<=DAYS;d++){
 const r=await p.evaluate(([d,KI])=>{const G=GS.G,U=GS.U,ST=GS.ST;const norm=ST.filter(s=>s.daily==null&&s.evw==null&&!s.tower&&!s.rule&&!s.guer);let ki=KI,plays=0,wins=0,loss=0,log=[];
  GS.G.day='';GS.daily();const next=()=>norm.findIndex(s=>!G.clr[s.id]);
  const levelUp=()=>{let k=0;while(k++<300){const t=G.team.filter(x=>GS.lvOf(x)<50).sort((a,b)=>GS.lvOf(a)-GS.lvOf(b))[0];if(!t||!GS.doUp(t))break}
   for(const k of G.team){if(G.evo[k]||!GS.U[k].j)continue;const J=window.J[GS.U[k].j];if(!J||J.si==null||GS.lvOf(k)<10)continue;const i=Object.keys(U).indexOf(k)%4;const c=[0,0,0,0];c[i]=6;c[(i+1)%4]+=3;if(c.every((n,j)=>G.orb[j]>=n)){c.forEach((n,j)=>G.orb[j]-=n);G.evo[k]=1}}};
  const reward=(s,r)=>{if(r.win)GS.winAward(s,r.t,r.hb)};
  const play=(sid)=>{const s=ST[sid];const team=GS.autoTeam(sid,'smart');G.team=team;const r=GS.simRun(sid,team);plays++;if(r.win)wins++;else loss++;reward(s,r);return r.win};
  // 毎日の修行（いちばん難しい段から、勝てるところ）
  if(G.clr['1-4']){const dl=ST.map((s,i)=>[s,i]).filter(([s])=>s.daily===(d%7));for(let t=0;t<3;t++){let ok=false;for(const [s,i] of dl.slice().reverse()){if(play(i)){ok=true;break}}if(!ok)break;levelUp()}}
  // 気力のぶん、先へ挑む。負けたら前の節で稼ぐ
  let fails=0;while(ki>0){const n=next();if(n<0)break;const sid=ST.indexOf(norm[fails>=1&&n>0?n-1:n]);const c=ST[sid].ki;if(ki<c)break;ki-=c;const w=play(sid);if(!w&&sid===ST.indexOf(norm[n]))fails++;else if(w&&sid===ST.indexOf(norm[n]))fails=0;levelUp()}
  {let a=0;for(const x of ST)if(x.daily==null&&G.clr[x.id])a=Math.max(a,x.a);const tg=GS.tabiGift({i:2,a});G.xp+=tg.xp;tg.c.forEach((n,i)=>G.orb[i]+=n);const m0=JSON.parse(localStorage.getItem('jingi.v1'));m0.gy=(m0.gy||0)+tg.gy;localStorage.setItem('jingi.v1',JSON.stringify(m0))}
  // 物語を終えたら、残りの気力で塔に登る
  if(next()<0){let tf=0;while(ki>=6&&tf<12){ki-=6;tf++;const f=(G.tw||0)+1;GS.towerSet(f);const sid=GS.TOWER;const team=GS.autoTeam(sid,'smart');G.team=team;const r=GS.simRun(sid,team);plays++;if(r.win){wins++;GS.winAward(GS.ST[sid],r.t,r.hb)}else{loss++;GS.towerSet(Math.max(1,f-1));const r2=GS.simRun(sid,team);if(r2.win)GS.winAward(GS.ST[sid],r2.t,r2.hb)}levelUp()}}
  // 福引
  let m=JSON.parse(localStorage.getItem('jingi.v1'));let got=[];while((m.gy||0)>=150){m.gy-=150;localStorage.setItem('jingi.v1',JSON.stringify(m));const rr=GS.roll(false);if(rr.k){G.own[rr.k]=(G.own[rr.k]||0)+1;got.push(GS.U[rr.k].n)}else if(rr.xp)G.xp+=rr.xp;else G.orb[rr.orb]+=rr.n;m=JSON.parse(localStorage.getItem('jingi.v1'))}
  levelUp();GS.gSave();const n=next();
  return {d,front:n<0?'塔'+(G.tw||0)+'階':norm[n].id,plays,wins,loss,xp:G.xp,avgL:+(G.team.reduce((a,k)=>a+GS.lvOf(k),0)/G.team.length).toFixed(1),evo:Object.keys(G.evo).length,own:Object.keys(G.own).length,got:got.join('・'),gy:m.gy}},[d,KI]);
 console.log(JSON.stringify(r))}
console.log('errs',errs.slice(0,3));await b.close()})();
