// 本編のテストプレイ→合戦→本編の行き来で、奇譚が出るか・本当の記録が変わらないか（node tools/gassen_test.js [記録.json]、http.server 8765 が必要）
const {chromium,devices}=require('playwright');const fs=require('fs');const SAVE=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):'{"v":1,"lv":30,"xp":0,"steel":0,"tal":{},"inv":[],"eq":{},"id":1,"clear":{"0":5},"area":0,"dg":1,"pity":{},"frag":{},"dex":{},"jdex":{},"runs":1,"bestCombo":0,"intro":true,"tut":9,"gy":300}';const BASE=process.env.BASE||'http://localhost:8765/jingi-kai/';
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));
await p.addInitScript(s=>{if(!localStorage.getItem('jingi.v1'))localStorage.setItem('jingi.v1',s)},SAVE);
const strip=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('jingi.v1'));delete o.ts;return JSON.stringify(o)+'|'+localStorage.getItem('jingi.gs')});
const info=()=>p.evaluate(()=>({q:location.search,TST:GS.TST,tabs:[...document.querySelectorAll('#gtabs button')].map(x=>x.innerText.replace('\n','/')),clr:Object.keys(GS.G.clr).length,maps:document.querySelectorAll('.gkt').length,un:Object.keys(GS.owned()).length}));
await p.goto(BASE+'index.html');await p.waitForFunction(()=>window.__J);await p.waitForTimeout(700);
for(const [nm,q] of [['最強で第二章',{}],['最後の地',{ar:11}],['第一章の終盤',null]]){
 await p.evaluate(q=>{const J=window.__J;if(J.TM)J.tmOut();J.tmIn(J.tmNew(q?{...J.TPRE[3][1],...q}:J.TPRE[1][1]))},q);await p.waitForTimeout(300);
 const r0=await strip();await p.evaluate(()=>{document.querySelector('#dt').hidden=true;document.querySelector('#gsb').click()});await p.waitForFunction(()=>window.GS&&GS.G);await p.waitForTimeout(400);
 console.log(nm,JSON.stringify(await info()));
 if(nm==='最強で第二章'){await p.screenshot({path:(process.env.OUT||require('os').tmpdir())+'/tm1.png'});await p.click('#gtabs [data-mt=kt]');await p.waitForTimeout(400);await p.screenshot({path:(process.env.OUT||require('os').tmpdir())+'/tm2.png'});console.log(' 奇譚',JSON.stringify(await info()));
  for(const v of [0,8,48,96,97]){await p.selectOption('#gtsS',''+v);await p.click('#gtsG');await p.waitForTimeout(250);await p.evaluate(()=>document.querySelector('#gtabs [data-mt=kt]').click());await p.waitForTimeout(150);console.log('  進み具合',v,JSON.stringify(await info()),await p.evaluate(()=>/今週のお題<\/b>/.test(document.querySelector('#gmapL').innerHTML)))}
  await p.click('#gtsA');await p.waitForTimeout(300);console.log('  日付ぜんぶ',JSON.stringify(await info()));
  await p.selectOption('#gtsS','8');await p.click('#gtsG');await p.click('#gtsK');await p.evaluate(()=>document.querySelector('#gtabs [data-mt=kt]').click());
  await p.evaluate(()=>document.querySelector('.gkt[open] [data-s]').click());await p.waitForTimeout(300);await p.click('#ggo');await p.waitForTimeout(2500);console.log('  奇譚の戦い',await p.evaluate(()=>GS.B&&[GS.B.s.id,GS.B.state,GS.B.t.toFixed(1)].join()));
  await p.reload();await p.waitForFunction(()=>window.GS&&GS.G);await p.waitForTimeout(300);console.log('  読みこみ直し',JSON.stringify(await info()))}
 console.log(' 本当の記録は同じ',(await strip())===r0);
 await p.evaluate(()=>document.querySelector('#gback').click());await p.waitForFunction(()=>window.__J);await p.waitForTimeout(500);console.log(' 本編へ戻る',await p.evaluate(()=>JSON.stringify({tm:!!__J.TM,key:__J.KEY,url:location.pathname+location.search,badge:getComputedStyle(document.querySelector('#tmc')).display})),'同じ',(await strip())===r0)}
await p.evaluate(()=>__J.tmOut());await p.waitForTimeout(300);await p.evaluate(()=>{document.querySelector('#dt').hidden=true;document.querySelector('#gsb').click()});await p.waitForFunction(()=>window.GS&&GS.G);await p.waitForTimeout(400);console.log('本当の記録で合戦',JSON.stringify(await info()),await p.evaluate(()=>document.querySelector('#gtst').hidden));
await p.screenshot({path:(process.env.OUT||require('os').tmpdir())+'/tm3.png'});await p.click('#gtabs [data-mt=kt]');await p.waitForTimeout(300);await p.screenshot({path:(process.env.OUT||require('os').tmpdir())+'/tm4.png'});
console.log('エラー',errs);await b.close()})();
