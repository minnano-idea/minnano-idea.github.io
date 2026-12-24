// 今週の大物のむずかしさを測る（12/24）。自動の手つきなので、人の楽しさは分からない。
// 使い方： node jingi-kai/tools/omono.js はじめの週 週の数 [手つき smart|mid|mash] [1段の挑戦回数]
//   SAVE=記録のJSON で、その記録から始める。GROW=地の数 なら、はじめての子を自動でそこまで育ててから測る。
// 出るもの：段ごとに、越えるまでの回数・時間・残った体力の最低・決め技を砕いた数・始める前の見込み。
const {chromium}=require('playwright'),fs=require('fs');const [,,W0='0',NW='4',pol='smart',TRY='5']=process.argv,PORT=process.env.PORT||8765;
const SAVE=process.env.SAVE?JSON.parse(fs.readFileSync(process.env.SAVE,'utf8')):null,GROW=+(process.env.GROW||0),PLUS=+(process.env.PLUS||0); // PLUS=戦の上限 で、極＋も測る
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));await p.addInitScript(()=>{window.NOTOUR=1});await p.goto(`http://localhost:${PORT}/jingi-kai/`);await p.waitForTimeout(700);
const out=await p.evaluate(([SV,GROW,W0,NW,pol,TRY,PLUS])=>{const J=__J,R=Math.random;J.SIM=true;let S=J.fresh();J.S=S;Object.assign(S,{intro:true,tut:4,waza:{dash:1},ttl:1});if(SV)Object.assign(S,SV);
 const fight=go=>{window.__res=null;J.WZ=!!S.waza.leap;go();let nd=.3,mn=1,T=0;const dt=1/30;
  while(J.g&&T<240){const g=J.g,P=g.p;T+=dt;mn=Math.min(mn,P.hp/g.st.HP);if(g.state==='pause')g.state='play';
   if(g.state==='play'){nd-=dt;if(S.waza.leap&&g.en.some(e=>e.th&&!e.dead||e.ar)&&P.cl<=0)J.leap();if(S.waza.spin&&g.en.some(e=>e.ln&&!e.dead)&&P.cs<=0)J.spin();
    let e=null,bd=1e9;for(const o of g.en){if(o.dead)continue;const q=Math.hypot(o.x-P.x,o.y-P.y);if(q<bd){bd=q;e=o}}
    if(pol==='mash'){J.inp.kx=J.inp.ky=0;if(nd<=0){nd=.3+R()*.2;if(e){const q=(R()-.5)*.5,x=e.x-P.x,y=e.y-P.y;J.dash(x*Math.cos(q)-y*Math.sin(q),x*Math.sin(q)+y*Math.cos(q))}}if(P.ult>=100)J.ult()}
    else{const km=g.boss&&g.boss.km,rt=pol==='smart'?1:.5;let mx=0,my=0;if(R()<rt){for(const z of g.zn){if(z.line)continue;const q=Math.hypot(P.x-z.x,P.y-z.y)||1;if(q<z.r+30&&z.t<.9*rt){mx+=(P.x-z.x)/q;my+=(P.y-z.y)/q}}for(const s of g.sh){const q=Math.hypot(P.x-s.x,P.y-s.y)||1;if(q<90*rt){mx+=(P.x-s.x)/q*.6-s.vy/200*.6;my+=(P.y-s.y)/q*.6+s.vx/200*.6}}if(g.boss&&!g.boss.dead&&!km){const B=g.boss,q=Math.hypot(P.x-B.x,P.y-B.y)||1;if(q<130){mx+=(P.x-B.x)/q*.7;my+=(P.y-B.y)/q*.7}}}
     J.inp.kx=Math.max(-1,Math.min(1,mx));J.inp.ky=Math.max(-1,Math.min(1,my));const B=g.boss&&!g.boss.dead?g.boss:null,sv=B&&!km&&!(B.brk>0)&&B.kmT<1.6&&rt===1;
     if(nd<=0&&P.ch>=1&&!sv){nd=km||B&&B.brk>0?.3:.42;const q=B&&(km||B.brk>0||P.ch>=2)?B:e;if(q)J.dash(q.x-P.x,q.y-P.y)}if(P.ult>=100&&(!B||km||B.brk>0||rt<1))J.ult()}}
   J.step(dt)}
  const r=window.__res;if(J.g)J.g.state='x';J.inp.kx=J.inp.ky=0;return {r,mn,T}};
 const grow=(a,d)=>{for(const w of J.owed())S.waza[w.k]=1;S.area=a;S.dg=d;J.ready(1);J.forgeAll();J.ready(1)};
 if(GROW){const ORD=[];for(const d of[1,2,3,4,5])for(let a=0;a<6;a++)ORD.push([a,d]);for(const d of[1,2,3])for(let a=6;a<12;a++)ORD.push([a,d]);
  for(const [a,d] of ORD.slice(0,GROW)){for(let t=0;t<5&&(S.clear[a]||0)<d;t++){grow(a,d);fight(()=>J.start(a,d));if((S.clear[a]||0)<d){const h=J.rvHunt(a,d);if(h&&h.sure){grow(h.q.a,h.dg);fight(()=>J.start(h.q.a,h.dg))}}}S.clear[a]=Math.max(S.clear[a]||0,d)}}
 for(const w of J.owed())S.waza[w.k]=1;const rows=[`Lv${J.LV()} 神器${Object.keys(S.jdex).length}`],EN=['無','火','氷','雷'];const base=JSON.stringify(S);
 for(let w=W0;w<W0+NW;w++){window.__WK=KY.wk(Date.now())+w;S=JSON.parse(base);J.S=S;const o=J.omSt(),L=[];
  for(let t=0;t<3;t++){const M=[];for(let q=0;q<TRY;q++){const v=J.omV(S.om,t),f=fight(()=>J.omGo(t)),r=f.r,k=r&&r.km||{};M.push(`${r&&r.win?'○':'×'+(r?Math.round(r.boss*100):'時')}${Math.round(r?r.t:f.T)}s体${Math.round(f.mn*100)}砕${k.w||0}/${k.n||0}(${Math.round(v*100)}→${k.b!=null?Math.round(k.b*100):'-'})`);if(r&&r.win)break;J.forgeAll()}L.push(['並','上','極'][t]+' '+M.join(' '));if(!S.om.c[t])break}
  // 極のあと「極＋」：同じ段で TRY 回負けるまで、どこまで行けるか（負けるたびに鍛える）
  if(S.om.c[2]&&PLUS){let n=0,q=0;while(q<TRY&&n<PLUS){const f=fight(()=>J.omGo(3));n++;if(f.r&&f.r.win)q=0;else{q++;J.forgeAll()}}L.push(`極＋${S.om.x||0}まで（${n}戦）`)}
  rows.push(`週+${w} 地${o.a+1}-${o.dg} Lv${o.lv} 弱${EN[o.el]} ｜ `+L.join(' ｜ '))}
 return rows},[SAVE,GROW,+W0,+NW,pol,+TRY,PLUS]);console.log(out.join('\n'));await b.close()})();
