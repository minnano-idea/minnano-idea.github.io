// 子どもらしく画面のボタンだけで遊ぶ（左から押す・財布と奥義は使えたら押す）。SAVE=記録.json node gassen_kid.js
// 子どもらしく画面のボタンだけで遊ぶ：1-1から順に。お金があれば左から押す、財布と奥義は使えたら押す
const {chromium,devices}=require('playwright');const fs=require('fs');const SAVE=fs.readFileSync(process.env.SAVE,'utf8');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog:'+d.message().slice(0,40));d.dismiss()});
await p.addInitScript(s=>{if(!sessionStorage.x){localStorage.setItem('jingi.v1',s);localStorage.removeItem('jingi.gs');sessionStorage.x=1}},SAVE);
await p.goto('http://localhost:8765/jingi-kai/gassen.html');await p.waitForTimeout(800);await p.evaluate(()=>{GS.G.x2=true});
const log=[];
for(let n=0;n<4;n++){const sid=await p.evaluate(()=>{const L=GS.ST.filter(s=>s.daily==null&&s.evw==null&&!s.ch2&&!s.tower);const i=L.findIndex(s=>!GS.G.clr[s.id]);return GS.ST.indexOf(L[i])});
 await p.click(`[data-s="${sid}"]`);await p.waitForTimeout(200);await p.click('#ggo');let t=0;
 while(t<900){await p.waitForTimeout(250);t++;const st=await p.evaluate(()=>{const B=GS.B;if(!B)return 'none';if(B.state!=='play')return B.state;
   const rv=document.querySelector('#grev');if(rv&&!rv.hidden){document.querySelector('#grevN').click();return 'rev'}const bs=[...document.querySelectorAll('#gunits button:not(.no)')];if(bs.length)bs[0].click();const w=document.querySelector('#gwal');if(!w.disabled&&B.w<4)w.click();const cn=document.querySelector('#gcn');if(!cn.disabled)cn.click();return 'play'});
   if(st!=='play'&&st!=='rev')break}
 await p.waitForTimeout(1200);const res=await p.evaluate(()=>document.querySelector('#gresT')?document.querySelector('#gresT').innerText.replace(/\n+/g,' / ').slice(0,160):'');log.push(sid+' '+res);
 if(n===0)await p.screenshot({path:__dirname+'/kid_res.png'});
 await p.click('#gresB');await p.waitForTimeout(300)}
console.log(log.join('\n'));console.log(errs);await b.close()})();
