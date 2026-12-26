// 記録の試験：5種類の記録を、保存→読み直し→進める→もう一度、で確かめる。node save.js ポート
const {chromium}=require('playwright');const PORT=process.argv[2]||8765;
(async()=>{const b=await chromium.launch();const base={v:1,lv:30,xp:0,steel:500,tal:{},eq:{w:1},id:50,area:5,dg:1,pity:{},frag:{},dex:{},jdex:{homura:1},runs:40,bestCombo:50,intro:true,tut:4,bh:1,waza:{dash:1,back:1,spin:1,dodge:1,leap:1,iai:1},ttl:1,gin:1,g150:1,gy:0,heard:{0:1,1:1,2:1,3:1,4:1,5:1},tq1:1,tq2:1,sdex:{}};
const it=(id,j,k,o={})=>Object.assign({id,lv:20,r:4,up:0,af:[],j,k},o);const w=it(1,'homura','w',{wt:'katana',el:1});const C=n=>Object.fromEntries([...Array(n)].map((_,i)=>[i,1]));
const cases={
 '新規':null,
 '途中（3柱）':{...base,clear:C(3),inv:[w]},
 '六柱・無銘なし（前の版の空の配列つき）':{...base,clear:C(6),inv:[w],mu:[]},
 '六柱・無銘なし（mu なし）':{...base,clear:C(6),inv:[w]},
 '無銘あり（mu:1・昔の版）':{...base,clear:C(6),inv:[w,it(2,'mumei','w',{wt:'katana',el:0})],mu:1,jdex:{homura:1,mumei:1}},
 '無銘あり（mu:[]）':{...base,clear:C(6),inv:[w,it(2,'mumei','w',{wt:'katana',el:0})],mu:[],jdex:{homura:1,mumei:1}},
 '月の神器＋知らない神器':{...base,clear:C(6),inv:[w],mi:[it(3,'haya','f'),it(4,'mirai_no_jingi','c')],jdex:{homura:1,haya:1}},
};
for(const [n,sv] of Object.entries(cases)){const c=await b.newContext({viewport:{width:393,height:852}}),p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto(`http://localhost:${PORT}/jingi-kai/info.html`);await p.evaluate(s=>{localStorage.clear();if(s)localStorage.setItem('jingi.v1',JSON.stringify(s))},sv);
 await p.goto(`http://localhost:${PORT}/jingi-kai/`);await p.waitForTimeout(700);
 const snap=()=>p.evaluate(()=>{let r={};try{__J.save();}catch(e){r.saveErr=e.message}const t=JSON.parse(localStorage.getItem('jingi.v1')||'{}');return Object.assign(r,{inv:(t.inv||[]).map(i=>i.j||'-').join(','),mi:(t.mi||[]).map(i=>i.j).join(','),mu:t.mu===undefined?'なし':JSON.stringify(t.mu),mem:__J.S.inv.filter(i=>i.j).map(i=>i.j).join(',')})});
 const s0=await snap();let ev='—';if(sv){await p.evaluate(()=>__J.home());await p.waitForTimeout(500);ev=await p.evaluate(()=>{const o=document.querySelector('#pro');return o.hidden?'なし':o.className});
  if(/evt/.test(ev)){await p.reload();await p.waitForTimeout(700);const mid=await p.evaluate(()=>__J.S.inv.filter(i=>i.j==='mumei').length);await p.evaluate(()=>__J.home());ev+=` 中断後の無銘${mid}`;await p.waitForSelector('#e2',{timeout:15000}).catch(()=>{ev+=' ボタン出ず'});await p.evaluate(()=>{const e=document.querySelector('#e2');e&&e.click()});await p.waitForTimeout(400)}}
 const s1=await snap();await p.reload();await p.waitForTimeout(600);await p.evaluate(()=>__J.home());await p.waitForTimeout(400);const ev2=await p.evaluate(()=>{const o=document.querySelector('#pro');return o.hidden?'なし':o.className});const s2=await snap();
 console.log(n,'\n  はじめ',JSON.stringify(s0),'\n  場面:',ev,'\n  あと',JSON.stringify(s1),'\n  読み直し',JSON.stringify(s2),'2度目の場面:',ev2,er.length?'エラー '+er.slice(0,2).join(' / '):'');await c.close()}
await b.close()})();
