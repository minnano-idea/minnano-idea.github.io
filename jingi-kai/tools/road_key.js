// road.js の「神器の出し方」を変えて比べる版。NOJ=（なし）いまのまま／NOJ=1 神器を使えない子／NOJ=key 神器は壁に負けた時に1つだけ（KL＝どこで何をもらったか、LS＝戦いごとの負け、PR＝戦い・神器の種類・個数・着けている数・分・レベル）
// 例：NOJ=key node tools/road_key.js mid 1 30
// road.js 手つき 人数 [地の数] : はじめての子が、1つ目の地から順に進む。負けたら、画面のすすめどおり「狩り→着替え→もう一度」。負けの回数と、受けた傷の原因を数える
const {chromium}=require('playwright');const NOJ=process.env.NOJ||'';const [,,pol='mid',NP='1',NN='30']=process.argv,PORT=process.env.PORT||8765;
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));await p.addInitScript(()=>{window.NOTOUR=1});await p.goto(`http://localhost:${PORT}/jingi-kai/`);await p.waitForTimeout(700);
const out=await p.evaluate(([pol,NP,NN,FR,KE,NOJ])=>{const J=__J,R=Math.random;if(KE)J.kmSet({e:KE});J.SIM=true;const ALL=[];
 for(let q=0;q<NP;q++){const PR=[],KEYS=[],KL=[];let S=J.fresh();J.S=S;Object.assign(S,{intro:true,tut:4,waza:{dash:1},ttl:1});const RB=[],RT=[],WY={},LS=[],HN=[];let tm=0,lossWhy={},minHP=[];
 const fight=go=>{window.__res=null;J.WZ=!!S.waza.leap;go();let nd=.3,mn=1,T=0,G0=J.g;const dt=1/30;
  while(J.g&&T<240){const g=J.g,P=g.p;G0=g;T+=dt;mn=Math.min(mn,P.hp/g.st.HP);if(g.state==='pause')g.state='play';if(g.state==='boon'){const b=document.querySelector('#bo button');b&&b.click()}
   if(g.state==='play'){nd-=dt;if(S.waza.leap&&g.en.some(e=>e.th&&!e.dead||e.ar)&&P.cl<=0)J.leap();if(S.waza.spin&&g.en.some(e=>e.ln&&!e.dead)&&P.cs<=0)J.spin();
    let e=null,bd=1e9;for(const o of g.en){if(o.dead)continue;const z=Math.hypot(o.x-P.x,o.y-P.y);if(z<bd){bd=z;e=o}}const B=g.boss&&!g.boss.dead?g.boss:null,km=B&&B.km;
    if(pol==='mash'){J.inp.kx=J.inp.ky=0;if(nd<=0){nd=km?1/FR:.3+R()*.2;if(e){const a=(R()-.5)*.5,x=e.x-P.x,y=e.y-P.y;J.dash(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a))}}if(P.ult>=100)J.ult()}
    else{let mx=0,my=0;if(R()<.5){for(const z of g.zn){if(z.line)continue;const w=Math.hypot(P.x-z.x,P.y-z.y)||1;if(w<z.r+30&&z.t<.45){mx+=(P.x-z.x)/w;my+=(P.y-z.y)/w}}}
     J.inp.kx=Math.max(-1,Math.min(1,mx));J.inp.ky=Math.max(-1,Math.min(1,my));
     if(nd<=0&&(P.ch===undefined||P.ch>=1||km)){nd=(km?1/FR:B&&B.brk>0?.34:.5)*(.9+R()*.2);const t=B&&(km||B.brk>0||R()<.5)?B:e;if(t)J.dash(t.x-P.x+(R()-.5)*40,t.y-P.y+(R()-.5)*40)}if(P.ult>=100&&(!B||km||B.brk>0||R()<.02))J.ult()}}
   J.step(dt)}
  for(const k in G0.why||{})WY[k]=(WY[k]||0)+G0.why[k];const r=window.__res;if(J.g)J.g.state='x';J.inp.kx=J.inp.ky=0;tm+=T;return {rb:r&&r.km&&r.km.b,mn,T,why:G0.why||{},km:G0.kmL||0,boss:!!G0.boss}};
 const grow=(a,d)=>{if(NOJ){S.inv=S.inv.filter(i=>!i.j||i.key);for(const k in S.eq)if(!S.inv.some(i=>i.id===S.eq[k]))delete S.eq[k];S.frag={}}for(const w of J.owed())S.waza[w.k]=1;S.area=a;S.dg=d;J.ready(1);J.forgeAll();J.ready(1)};
 const ORD=[];for(const d of[1,2,3,4,5])for(let a=0;a<6;a++)ORD.push([a,d]);let hunts=0;
 for(const [a,d] of ORD.slice(0,NN)){let n=0;for(;n<8&&(S.clear[a]||0)<d;){grow(a,d);const v0=J.kmNow(a,d);const r=fight(()=>J.start(a,d));RT.push(Math.round(v0*100)+'>'+Math.round((r.rb||0)*100)+((S.clear[a]||0)<d?'x':''));if(!n)RB.push(Math.round((r.rb||0)*100));if((S.clear[a]||0)<d){n++;const w=Object.entries(r.why).sort((x,y)=>y[1]-x[1])[0]||['?'];lossWhy[(r.boss?'主:':'雑魚:')+w[0]]=(lossWhy[(r.boss?'主:':'雑魚:')+w[0]]||0)+1;if(NOJ==='key'){const w=J.weakOf(a,d),c=Object.keys(J.JEL).filter(j=>J.JEL[j]===w&&!KEYS.includes(j)&&!['tetsu1','tetsu2','haya','mumei'].includes(j));const wpn=c.filter(j=>/^(homura|setsu|naru|ryu|kuro|hoshi)$/.test(j)),j=(wpn[0]||c[0]);if(j){const it=J.makeItem(Math.max(1,S.lv),4,{j});it.key=1;S.inv.push(it);S.jdex[j]=1;KEYS.push(j);KL.push((a+1)+'の地・危険度'+d+' '+n+'敗→'+j)}}
const h=NOJ==='key'?null:J.rvHunt(a,d);if(h&&h.sure){hunts++;grow(h.q.a,h.dg);fight(()=>J.start(h.q.a,h.dg))}}else minHP.push(Math.round(r.mn*100))}LS.push(n);PR.push([ORD.indexOf(ORD.find(o=>o[0]===a&&o[1]===d))+1,Object.keys(S.jdex||{}).length,S.inv.filter(i=>i.j).length,Object.values(S.eq).filter(id=>(S.inv.find(i=>i.id===id)||{}).j).length,Math.round(tm/60*10)/10,S.lv]);S.clear[a]=Math.max(S.clear[a]||0,d)}
 ALL.push({KL,loss:LS.reduce((x,y)=>x+y,0),LS:LS.join(''),hunts,min:Math.round(tm/60),WY:Object.fromEntries(Object.entries(WY).map(([k,v])=>[k,+v.toFixed(1)])),lossWhy,minHP:minHP.sort((x,y)=>x-y)[minHP.length>>1]})}return ALL},[pol,+NP,+NN,+process.env.FR||2.4,+process.env.KE||0,NOJ]);
for(const o of out)console.log(pol,process.env.FR,process.env.KE,JSON.stringify(o));await b.close()})();
