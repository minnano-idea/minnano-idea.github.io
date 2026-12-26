// 【4】星・印・称号。node tools/star_test.js ポート
const L=require('./lib.js');const PORT=process.argv[2]||'8765';
(async()=>{const {b,p,er}=await L.open(PORT);await p.evaluate(L.mk);const txt=()=>p.evaluate(()=>[...document.querySelectorAll('#rs .tem p')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' ｜ ')+'　'+(document.querySelector('#rs .tem>small')?.innerText||'')+'　称号['+[...document.querySelectorAll('#rs .shs')].map(e=>e.innerText.replace(/\s+/g,' ')).join('/')+']');
 const mk=()=>MK({lv:40,c:6,d:3,js:['homura','kage']});
 // A：門の試練「重なる神器」。氷を壊した方法ごとに、本当の壊し方（HB.melt）を3回ずつ
 for(const [nm,by] of [['見切り3回','w:dodge'],['兜割り3回','w:leap'],['単独の神器3回','j:homura'],['合体技3回','c:kageen'],['合体技2回＋見切り1回','mix']]){
  await p.evaluate(({by})=>{(()=>{MK({lv:40,c:6,d:3,js:['homura','kage']});S.kdj=6;S.c2=1;S.clear[5]=3;const J=__J;J.RD.go(3);const G=g;TOBOSS();for(let i=0;i<3;i++){G.boss.ic=8;HB.melt(G.boss,0,by==='mix'?(i?'c:kageen':'w:dodge'):by)}G.hl=[];G.hl.push({f:.1,mv:'fan'});G.bt=30;J.RD.end(G,true)})()},{by});console.log('A',nm,'→',await txt())}
 // A'：もう達成ずみの記録は、消えない
 // B
 for(const [nm,sh,win] of [['ほか5体は★3、ヨミは討つ＋本体2回だけ',[7,7,7,7,0,7],{b:0,c:2}],['ほか5体は★3、ヨミも3つぜんぶ',[7,7,7,7,0,7],{b:2,c:2}],['16/18（ゴウラも星2が無い）で、ヨミを3つぜんぶ',[5,7,7,7,0,7],{b:2,c:2}],['すでに18/18で、もう一度',[7,7,7,7,7,7],{b:2,c:2}],['前の挑戦で★1と★2、今回★1と★3 → そろう',[7,7,7,7,3,7],{b:0,c:2}]]){
  await p.evaluate(({sh,win})=>{MK({lv:40,c:6,d:3});S.sh={};sh.forEach((m,i)=>{if(m)S.sh[i]={m,t:30,n:1,w:1}});const J=__J;J.SIS.go(4);const G=g;TOBOSS();G.shc.b=win.b;G.shc.c=win.c;G.bt=40;g=null;J.SIS.end(G,true)},{sh,win});console.log('B',nm,'→',await txt())}
 // C：本当に画面を押して、危険度を変える
 await p.evaluate(()=>{MK({lv:40,c:6,d:5});S.clear[1]=2;S.te={'0-1':{m:5,t:20},'0-2':{m:0},'0-3':{m:7,t:31},'1-2':{m:3,t:40},'1-1':{m:7,t:9}};S.sh={0:{m:2,t:5}};S.dg=1;save();__J.home();__J.TEA.pop('f',0)});
 const see=()=>p.evaluate(()=>({face:[...document.querySelectorAll('#tea2 .tfa button')].slice(0,2).map(e=>e.innerText.replace(/\s+/g,' ')),d:document.querySelector('#tea2 .tdg b')?.innerText,stars:[...document.querySelectorAll('#tea2 .tem i')].map(e=>e.innerText).join(''),rec:document.querySelector('#tea2 .rec b')?.innerText||'なし'}));
 console.log('C 危険度1',JSON.stringify(await see()));for(let i=2;i<=5;i++){await p.locator('#tea2 [data-d="1"]').click();console.log('  ＋を押す',JSON.stringify(await see()))}
 await p.locator('#tea2 [data-a="1"]').click();console.log('  ヒョウガへ',JSON.stringify(await see()));await p.locator('#tea2 [data-a="0"]').click();console.log('  ゴウラへもどる',JSON.stringify(await see()));
 await p.locator('#tea2 [data-tb="s"]').click();console.log('  師匠の試練',JSON.stringify(await see()),await p.evaluate(()=>[...document.querySelectorAll('#tea2 .lead')].map(e=>e.innerText).join('/')));await p.screenshot({path:require('./lib.js').shot('star_s.png')});await p.locator('#tea2 [data-tb="f"]').click();await p.screenshot({path:require('./lib.js').shot('star_f.png')});
 console.log('エラー',er.join(' / ')||0);await b.close()})();
