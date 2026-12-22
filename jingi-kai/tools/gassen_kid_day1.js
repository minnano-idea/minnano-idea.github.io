// はじめての子どもの1日目：画面のボタンだけで、気力がなくなるまで遊ぶ（12/21）。SAVE=記録.json node gassen_kid_day1.js
// はじめての子どもの1日目：画面のボタンだけで、気力がなくなるまで遊ぶ
const {chromium,devices}=require('playwright');const fs=require('fs');const SAVE=fs.readFileSync(process.env.SAVE,'utf8');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog:'+d.message().slice(0,40));d.dismiss()});
await p.addInitScript(s=>{if(!sessionStorage.x){localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs');sessionStorage.x=1}},SAVE);
await p.goto('http://localhost:8765/jingi-kai/gassen.html');await p.waitForTimeout(800);await p.evaluate(()=>{GS.G.x2=true});
const log=[];let sel='[data-s="0"]';
for(let n=0;n<14;n++){
 if(sel){if(!(await p.$(sel))){log.push('ボタンがない '+sel);break}await p.click(sel)}await p.waitForTimeout(200);
 const ki=await p.evaluate(()=>GS.G.ki);await p.click('#ggo');await p.waitForTimeout(300);
 if(await p.evaluate(()=>!GS.B)){log.push('出陣できない（気力'+ki+'）');break}
 let t=0;while(t<1200){await p.waitForTimeout(200);t++;const st=await p.evaluate(()=>{const B=GS.B;if(!B)return 'none';if(B.state!=='play')return B.state;const rv=document.querySelector('#grev');if(rv&&!rv.hidden){document.querySelector('#grevN').click();return 'rev'}
   const bs=[...document.querySelectorAll('#gunits button:not(.no)')];if(bs.length)bs[Math.floor(Math.random()*bs.length)].click();const w=document.querySelector('#gwal');if(!w.disabled&&B.w<4)w.click();const cn=document.querySelector('#gcn');if(!cn.disabled)cn.click();return 'play'});if(st!=='play'&&st!=='rev')break}
 await p.waitForTimeout(1300);const res=await p.evaluate(()=>(document.querySelector('#gresT')||{}).innerText||'');const id=await p.evaluate(()=>GS.B&&GS.B.s.id);log.push(id+' '+res.split('\n')[0]+' '+(res.match(/新しくできること：[^\n]*/)||[''])[0]);
 if(await p.$('#gresUp')){await p.click('#gresUp');await p.waitForTimeout(300);for(let k=0;k<20;k++){const bt=await p.$('#gupL button[data-k]:not([disabled])');if(!bt)break;await bt.click();await p.waitForTimeout(60)}await p.click('#gupB');await p.waitForTimeout(200);sel=await p.evaluate(()=>{const L=GS.ST.filter(s=>s.daily==null&&s.evw==null&&!s.ch2&&!s.tower&&!s.rule&&!s.dojo&&!s.kt);const i=L.findIndex(s=>!GS.G.clr[s.id]);return '[data-s="'+GS.ST.indexOf(L[i])+'"]'});continue}
 if(await p.$('#gresN')){await p.click('#gresN');sel=null}else{await p.click('#gresR');sel=null}
}
console.log(log.join('\n'));console.log('気力',await p.evaluate(()=>GS.G.ki),errs);await b.close()})();
