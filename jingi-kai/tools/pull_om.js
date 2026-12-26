// 今週の大物「並・上・極」：討った直後にページを読み直しても、ごほうびが残るか。node tools/pull_om.js ポート
const L=require('./lib.js');const PORT=process.argv[2]||'8765';
(async()=>{const {b,c,p,er}=await L.open(PORT,{});await p.evaluate(L.mk);for(const t of [0,1,2]){for(const wh of ['討った直後','結果画面']){
 const a=await p.evaluate(([t,wh])=>{g=null;MK({lv:60,c:3,d:1});S.om=null;const o=omSt();for(let i=0;i<t;i++)o.c[i]=1;S.om=o;save();const n=S.inv.length,fu=S.fu||0,J0=Object.keys(S.jdex).length;omGo(t);if(!g)return'出ない';TOBOSS();const e=g.boss;e.km=null;g.kmW=1;e.gd=0;e.hp=1;e.p2=1;hurtE(e,50,{cb:1});if(wh==='結果画面'){for(let i=0;i<1200&&g&&g.state!=='win';i++)step(1/60);if(g){g.state='win';finish(true)}}return{n,fu,J0,pull:!!(g&&g.pull),raw:localStorage.getItem('jingi.v1')}},[t,wh]);
 if(typeof a==='string'){console.log(PORT,t,wh,a);continue}
 const cc=await b.newContext({viewport:{width:390,height:844}});const q=await cc.newPage();q.on('pageerror',e=>er.push(e.message));await q.addInitScript(()=>{window.NOTOUR=1});await q.addInitScript(r=>{if(!localStorage.getItem('jingi.v1'))localStorage.setItem('jingi.v1',r)},a.raw);const rd=async()=>{await q.goto(`http://localhost:${PORT}/jingi-kai/`);await q.waitForTimeout(500);return q.evaluate(()=>({inv:S.inv.length,fu:S.fu||0,jd:Object.keys(S.jdex).length,j:S.inv.filter(i=>i.j).map(i=>i.j).join(),c:S.om&&S.om.c.join(''),pd:(S.pd||[]).length}))};const r=await rd(),r2=await rd();
 console.log(PORT,'段',t,wh,'前',a.n,'所持 図鑑',a.J0,'福玉',a.fu,'→読み直し後',JSON.stringify(r),'もう一度',r2.inv,'本');await cc.close()}}
 console.log('エラー',er.join(' / ')||0);await b.close()})();
