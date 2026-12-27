// 記録の試験2（12/26 の指摘）：秘宝の枠と教えの印の取り合い・売った神器。PORT=版 node tools/save2.js
const {chromium}=require('playwright');const PORT=process.env.PORT||8765;
(async()=>{const b=await chromium.launch();const w={id:1,j:'homura',k:'w',wt:'katana',el:1,lv:20,r:4,up:0,af:[]};
const base={v:1,lv:30,xp:0,steel:500,tal:{},eq:{w:1},id:50,area:1,dg:1,pity:{},frag:{},dex:{},jdex:{homura:1},runs:40,bestCombo:50,intro:true,tut:4,bh:1,waza:{dash:1,back:1,spin:1,dodge:1,leap:1,iai:1},ttl:1,gy:0,heard:{0:1,1:1,2:1,3:1,4:1,5:1},tq1:1,tq2:1,sdex:{},inv:[w]};const C=n=>Object.fromEntries([...Array(n)].map((_,i)=>[i,1]));
const cs={
 '82点版でゴウラを倒した直後（hq が印）':{...base,clear:C(1),hq:{ch:1,op:1}},
 '82点版で再起動した後（枠の1つ目が印）・秘宝2つ':{...base,clear:C(6),hh:{0:1,2:1},hqs:[{ch:1,op:1},null]},
 '同じ・2つ目は正しい':{...base,clear:C(6),hh:{0:1,2:3},hqs:[{ch:1,op:1},2]},
 '正しい枠':{...base,clear:C(6),hh:{0:1,2:1},hqs:[2,0]},
 '1つだけわざと外している':{...base,clear:C(6),hh:{0:1,2:1},hqs:[2,null]},
 '昔の版（hq が番号）':{...base,clear:C(6),hh:{0:1,2:1},hq:2},
 '枠がこわれている（文字・同じ番号）':{...base,clear:C(6),hh:{0:1,2:1},hqs:['x',2]},
 '枠が配列でない':{...base,clear:C(6),hh:{0:1},hqs:{a:1}},
};
for(const [n,s] of Object.entries(cs)){const c=await b.newContext({viewport:{width:393,height:852}}),p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.addInitScript(()=>{window.NOTOUR=1});
 await p.goto(`http://localhost:${PORT}/jingi-kai/info.html`);await p.evaluate(s=>{localStorage.clear();localStorage.setItem('jingi.v1',JSON.stringify(s))},s);
 const rd=async()=>{await p.goto(`http://localhost:${PORT}/jingi-kai/`);await p.waitForTimeout(450);return p.evaluate(()=>{const S=__J.S;__J.save();const st=__J.calc?__J.calc():null;return{hqs:JSON.stringify(S.hqs),hq:JSON.stringify(S.hq),tips:JSON.stringify(S.tips),on:st&&st.hhs?st.hhs.map(h=>h.i):null}})};
 const a=await rd(),z=await rd();console.log(n,'\n   1回目',JSON.stringify(a),'\n   読み直し',JSON.stringify(z),er.length?'エラー '+er[0]:'');await c.close()}
// 売った神器
{const c=await b.newContext({viewport:{width:393,height:852}}),p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.addInitScript(()=>{window.NOTOUR=1});await p.goto(`http://localhost:${PORT}/jingi-kai/info.html`);
 await p.evaluate(s=>{localStorage.clear();localStorage.setItem('jingi.v1',JSON.stringify(s))},{...base,clear:C(4),kr:{b1:{n:1}},inv:[{id:1,k:'w',wt:'katana',el:0,lv:20,r:2,up:0,af:[]}],jdex:{homura:1,kage:1,karakuri:1}});await p.goto(`http://localhost:${PORT}/jingi-kai/`);await p.waitForTimeout(450);
 console.log('手ばなした後',JSON.stringify(await p.evaluate(()=>{const J=__J,K=J.KR,S=J.S;const o={};for(const j of ['homura','kage','karakuri','senri'])o[j]={手元:!!K.has(j),図鑑:!!S.jdex[j],あと:K.need(j)};let h='';try{J.SIM=true;S.area=1;S.dg=1;J.start(1,1);const g=J.g;Object.assign(g,{area:1,dg:1,bossed:1});finish(false);h=(document.querySelector('#rs')||{innerHTML:''}).innerHTML.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').slice(0,160)}catch(e){h=e.message}return{o,h,strip:K.strip?String(K.strip(1)||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').slice(0,200):''}})),er[0]||'');await c.close()}
await b.close()})();
