// 欠片と、神器を手に入れたわけの試験（第9版）。node tools/kakera_test.js ポート
// 主を本当の戦いで倒し（主を出して、とどめを刺すところから）、欠片の数・持っている数・約束・保存した中身・画面の字を照らし合わせる。
// 抽選は止めない。「抽選が当たらなかった時」を見たい所は、当たらない乱数の種を、本当の抽選で探して使う
const L=require('./lib.js'),PT=process.argv[2]||8765;let ok=0,ng=0;const t=(n,c,x)=>{c?ok++:ng++;console.log((c?'○ ':'× ')+n+(c?'':'　'+JSON.stringify(x)))};
const BASE=`window.BS=(o={})=>{MK({lv:o.lv||48,c:o.c==null?9:o.c,d:o.d||2,js:o.js||['setsu']});S.c2=1;for(let i=0;i<12;i++)S.heard[i]=1;S.g150=1;S.gy=500;S.tq2=S.tq1=1;S.gul=1;S.tdup=1;S.twk=1;S.pity={};S.frag=o.frag||{};const j=o.j||'gasha';if(!o.own){S.inv=S.inv.filter(i=>i.j!==j);delete S.jdex[j]}S.aim=o.aim===undefined?j:o.aim;S.area=o.a==null?9:o.a;S.dg=o.dg||1;Object.assign(S,o.s||{});save()};
window.CNT=j=>S.inv.filter(i=>i.j===j).length;
// 主を倒して、戦果の画面まで。jc＝入手の大きい画面が出た回数
window.HUNT=(a,d,sd)=>{start(a,d);TOBOSS();g.fin=0;SEED(sd);const G=g;G.boss.km=null;G.kmW=1;G.boss.gd=0;G.boss.hp=1;G.boss.p2=1;let jc=0;hurtE(G.boss,50,{cb:1});const F=G.frP&&{...G.frP};for(let i=0;i<2400&&g===G;i++){if(!$('#jg').hidden){jc++;$('#jn').click();continue}if(g.pull&&g.pull.t>.4)pullOut();step(1/30)}return{F,jc,scr,G:{frag:G.frag,nj:G.nj.map(i=>i.j)}}};
// 抽選に当たる（w=1）／当たらない（w=0）種を、本当の抽選で探す。記録は毎回もどす
window.SEEK=(a,d,j,w,f)=>{const js=JSON.stringify(S);for(let s=1;s<900;s++){f();const n0=CNT(j),r=HUNT(a,d,s),h=CNT(j)-n0,lot=h>0&&!r.F.why;if(lot===!!w&&(w||!0))return Object.assign(r,{s,n:h});}return null};`;
(async()=>{const {b,p,er}=await L.open(PT,{w:393,h:852,to:30000});const U=`http://localhost:${PT}/jingi-kai/`;
const go=async()=>{await p.goto(U);await p.waitForTimeout(250);await p.evaluate(L.mk);await p.evaluate(BASE)};
const st=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('jingi.v1'));return{f:S.frag.gasha||0,n:CNT('gasha'),sf:s.frag.gasha||0,sn:s.inv.filter(i=>i.j==='gasha').length}});
// 1) 0 → 5 → 10 → 15（3勝目に本体1、のこり0）
await go();let seed=0;const seq=await p.evaluate(()=>{for(let base=1;base<80;base++){BS();const O=[];let bad=0;for(let k=0;k<3;k++){const need=KR.need('gasha'),sure=KR.sure('gasha'),r=HUNT(9,1,base*10+k);if(k<2&&CNT('gasha'))bad=1;O.push({need,sure,f:S.frag.gasha||0,n:CNT('gasha'),why:r.F.why,g:r.F.gain,jc:r.jc,G:r.G.frag})}if(!bad)return{base,O}}});
seed=seq.base;t('1 倒すたびに 5 → 10 → 0（3勝目で本体1）',JSON.stringify(seq.O.map(x=>[x.f,x.n]))==='[[5,0],[10,0],[0,1]]',seq.O);t('1 のこりの回数は 3 → 2 → 1、「必ず」は3勝目の前だけ',JSON.stringify(seq.O.map(x=>[x.need,x.sure]))==='[[3,false],[2,false],[1,true]]',seq.O);t('1 そろった時、入手の大きい画面は出さない（お祝いは戦果の画面の1回）',seq.O[2].jc===0&&seq.O[2].why==='frag',seq.O[2]);
{const s=await st();t('1 保存した中身も同じ',s.sf===0&&s.sn===1&&s.f===0&&s.n===1,s)}
// 画面：棒が満ちて → 言葉 → よみがえる
{const s=await p.evaluate(async()=>{const T=()=>({a:$('#rs .srg').innerText.replace(/\s+/g,' '),bar:$('#rs .srg .bar')&&$('#rs .srg .bar u').style.width,rcm:!!$('#rcm'),up:!!$('#rs [data-ex]'),y:$('#r1').getBoundingClientRect().top}),w=ms=>new Promise(f=>setTimeout(f,ms));const o=[T()];await w(1500);o.push(T());await w(700);o.push(T());await w(900);o.push(T());return o});
 t('2 はじめは 10/15 から',/10\/15/.test(s[0].a)&&!/そろった/.test(s[0].a)&&s[0].bar.startsWith('66'),s[0]);t('2 棒が 15/15 まで満ちる',/15\/15/.test(s[1].a)&&s[1].bar==='100%',s[1]);t('2 「欠片が、そろった。」',/欠片が、そろった。/.test(s[2].a),s[2]);t('2 押さなくても、よみがえる（手動の「よみがえらせる」は出ない）',/骸の腕/.test(s[3].a)&&/よみがえった/.test(s[3].a)&&s[3].rcm&&!s.some(x=>x.up),s[3]);t('2 下のボタンは動かない',Math.abs(s[0].y-s[3].y)<1.5,s.map(x=>x.y))}
{const d=await p.evaluate(()=>{$('#rdt').click();const x=$('#dt').innerText.replace(/\s+/g,' ');$('#dt').hidden=true;return x});t('2 戦果の詳細に 10 → 15、のこり0個',/10 → 15/.test(d)&&/のこり 0個/.test(d),d)}
// 2) 14 から
await go();{const r=await p.evaluate(()=>{BS({frag:{gasha:14}});const r=HUNT(9,1,11);return{F:r.F,f:S.frag.gasha||0,n:CNT('gasha')}});t('3 14 から ＋5 → 本体1、のこり4',r.f===4&&r.n===1&&r.F.use===15,r);const s=await st();t('3 保存も のこり4',s.sf===4&&s.sn===1,s)}
// 3) 閉じ直し：倒した直後（戦果の画面の前）
await go();await p.evaluate(()=>{BS({frag:{gasha:10}});start(9,1);TOBOSS();g.fin=0;SEED(5);const G=g;G.boss.km=null;G.kmW=1;G.boss.gd=0;G.boss.hp=1;G.boss.p2=1;hurtE(G.boss,50,{cb:1})});
await p.reload();await p.waitForTimeout(350);await p.evaluate(L.mk);await p.evaluate(BASE);{const s=await st();t('4 倒した直後に閉じても、本体1・のこり0',s.n===1&&s.f===0,s);const q=await p.evaluate(()=>{document.querySelector('#gate').hidden=true;window.NOTOUR=0;home();const a=!$('#jg').hidden,x=$('#jg').innerText.replace(/\s+/g,' ');if(a)$('#jn').click();home();const b=!$('#jg').hidden;window.NOTOUR=1;return{a,x,b,pd:S.pdN||null}});t('4 開きなおした時に、1回だけ知らせる',q.a&&/骸の腕/.test(q.x)&&!q.b&&!q.pd,q)}
await p.reload();await p.waitForTimeout(300);await p.evaluate(BASE);{const s=await st();t('4 もう一度開いても、増えない',s.n===1&&s.f===0,s)}
// 演出のとちゅうで閉じる
await go();await p.evaluate(()=>{BS({frag:{gasha:10}});HUNT(9,1,5)});await p.waitForTimeout(600);await p.reload();await p.waitForTimeout(350);await p.evaluate(BASE);{const s=await st();t('4 演出のとちゅうで閉じても、本体1・のこり0',s.n===1&&s.f===0,s)}
// 4) 本物の指で飛ばす・連打
await go();await p.evaluate(()=>{BS({frag:{gasha:10}});HUNT(9,1,5)});await p.waitForTimeout(700);{const y=await p.evaluate(()=>{const r=$('#r1').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});await p.touchscreen.tap(...y);await p.waitForTimeout(60);const s=await p.evaluate(()=>({scr,g:!!g,a:$('#rs .srg').innerText.replace(/\s+/g,' '),n:CNT('gasha'),f:S.frag.gasha||0}));t('5 飛ばしたタップは、飛ばすだけ（次へ進まない）',s.scr==='result'&&!s.g&&/よみがえった/.test(s.a)&&s.n===1&&s.f===0,s);
 const c=await p.evaluate(()=>{const r=$('#rcm').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});let op=-1;const t0=Date.now();for(let i=0;i<14&&op<0;i++){await p.touchscreen.tap(...c);await p.waitForTimeout(70);if(await p.evaluate(()=>!$('#dt').hidden))op=Date.now()-t0}t('5 連打しても、受付停止は のびない（0.8秒までに「比べて装備」が開く）',op>=0&&op<800,op);const s2=await p.evaluate(()=>({n:CNT('gasha'),f:S.frag.gasha||0,eq:eqItem('b')&&eqItem('b').j}));t('5 連打でも、増えない・勝手に装備しない',s2.n===1&&s2.f===0&&s2.eq!=='gasha',s2)}
// 5) 同時に成り立つ時は、先の約束が優先。欠片は使わない
await go();const Q=(o,a,d,j,sd)=>p.evaluate(([o,a,d,j,sd])=>{BS(o);const w0=S.frag[j]||0,r=HUNT(a,d,sd);return{why:r.F.why,gain:r.F.gain,w0,f:S.frag[j]||0,n:CNT(j),mt:S.mt||0,vw:Object.keys(S.vw||{}).length,jc:r.jc}},[o,a,d,j,sd]);
const H=await p.evaluate(()=>({j:B[0].j,L1:KR.L(1),pb:PITYB}));
{const o={j:H.j,a:0,lv:40,c:3,d:3,js:['setsu'],frag:{[H.j]:10}};
 let r=await Q({...o,s:{vw:{101:{a:1,d:1,j:H.j,t:9}}}},0,3,H.j,5);t('6 約束と同時：約束で本体1。欠片は10のまま、約束は消える',r.why==='yak'&&r.f===10&&r.n===1&&!r.vw,r);
 r=await Q({...o,s:{mt:1}},0,3,H.j,5);t('6 見抜いた1本と同時：本体1。欠片は10のまま、見抜きを使う',r.why==='mi'&&r.f===10&&r.n===1&&!r.mt,r);
 r=await Q({...o,s:{mt:1,vw:{101:{a:1,d:1,j:H.j,t:9}}}},0,3,H.j,5);t('6 約束・見抜き・欠片が全部：約束だけ使い、見抜きは残る',r.why==='yak'&&r.f===10&&r.n===1&&r.mt===1,r)}
{const r=await Q({frag:{gasha:10},s:{pity:{b9:H.pb-1}}},9,1,'gasha',5);t('6 天井と同時：直接手に入る。欠片は使わず15',r.why==='ten'&&r.f===15&&r.n===1,r)}
{const r=await p.evaluate(()=>{const j=B.map(b=>b.j).find((j,i)=>i<6&&JEL[j]&&EKI[j]),i=B.findIndex(b=>b.j===j),w=JEL[j];let a=-1;for(let k=6;k<12;k++)if(weakOf(k,1)===w&&k!==i)a=k;if(a<0)return{skip:1,j,w};BS({j,a:i,frag:{[j]:10},c:9});S.inv=S.inv.filter(x=>!x.j||JEL[x.j]!==w);S.rvl={[rvK(a,1)]:{n:1,left:50,best:50}};S.rv=[a,1];S.clear[a]=0;save();const s=rvCol(j,i),r=HUNT(i,1,5);return{s,j,why:r.F.why,f:S.frag[j],n:CNT(j)}});t('6 弱点の色の約束と同時：直接手に入る。欠片は使わず15',r.skip||r.s&&r.why==='pr'&&r.f===15&&r.n===1,r);if(r.skip)console.log('   （組み合わせが無く、とばした）',r)}
{const r=await p.evaluate(()=>{const PG=SR.page;SR.page=function(r,...q){window.LASTR=r;return PG.call(SR,r,...q)};const x=SEEK(9,1,'gasha',1,()=>BS({frag:{gasha:5}}));SR.page=PG;SR.end();const hi=$('#rs').innerText.replace(/\s+/g,' '),k=x&&SR.frK(window.LASTR,'gasha');return x&&{f:S.frag.gasha,n:CNT('gasha'),why:x.F.why,s:x.s,hi,k}});t('6 抽選で早く出た時：本体1、欠片は 5 → 10 のまま残る',r&&r.f===10&&r.n===1,r);t('6 抽選で早く出た時：わけ（欠片より先に、主が落とした）と「使っていない。10個残る」が画面に出る',r&&/欠片より先に、主が落とした/.test(r.hi)&&r.k&&/10個 ?残る/.test(r.k.p),r)}
// 6) 狙っていない時：自動では使わない
{const r=await p.evaluate(()=>{for(let s=1;s<60;s++){BS({aim:null,frag:{gasha:14}});const r=HUNT(9,1,s);if(CNT('gasha'))continue;const f0=S.frag.gasha,ex=!!$('#rs [data-ex]');SR.end();const u=!!$('#rs [data-ex]');home();return{f0,ex,u,why:r.F.why,g:r.F.gain}}});t('7 狙っていなければ、15をこえても自動では使わない（手動のボタンが出る）',r&&r.why===''&&r.f0>=15&&r.u,r);
 await p.reload();await p.waitForTimeout(300);await p.evaluate(L.mk);await p.evaluate(BASE);const q=await p.evaluate(()=>{document.querySelector('#gate').hidden=true;home();const f0=S.frag.gasha;jPop('gasha');$('#dt [data-ex]').click();return{f0,f:S.frag.gasha,n:CNT('gasha')}});t('7 保留して開きなおしたあと、神器の画面から1つだけよみがえる',q.f===q.f0-15&&q.n===1,q)}
// 7) 今週の色は欠片2倍（狙っていても、いなくても）
{const r=await p.evaluate(()=>{const f=wk=>{const i=B.findIndex((b,i)=>i<12&&i!==5&&i!==11&&JEL[b.j]&&(wkX(b.j)>1)===wk);if(i<0)return null;const j=B[i].j;for(let s=1;s<80;s++){BS({j,a:i,aim:null,c:11});const r=HUNT(i,1,s);if(!CNT(j)&&r.F.why==='')return[j,S.frag[j]]}return null};return{w:f(true),n:f(false)}});t('8 今週の色は、欠片が2倍（'+JSON.stringify(r)+'）',r.w&&r.n?r.w[1]===r.n[1]*2:!!r.n,r)}
// 8) もう持っている神器：欠片はたまるだけ
{const r=await p.evaluate(()=>{for(let s=1;s<60;s++){BS({js:['setsu','gasha'],own:1,frag:{gasha:12}});const n0=CNT('gasha'),r=HUNT(9,1,s);if(CNT('gasha')===n0)return{n0,why:r.F.why,f:S.frag.gasha}}});t('9 持っている神器の欠片は、勝手に使わない',r&&r.why===''&&r.f>12,r)}
// 9) 神器を背負った獣
{const r=await p.evaluate(()=>{const j=Object.keys(J).find(j=>EKI[j]&&!J[j].ch&&!where(j).any&&!where(j).boss&&where(j).a<3),a=where(j).a,f=n=>{BS({j,a,frag:{[j]:n},c:9});start(a,1);const e=spawnE(E.findIndex(x=>x.j===j),P().x+60,P().y);e.nu=j;e.sh=0;e.born=0;e.hp=1;SEED(3);hurtE(e,50,{});let k=0;const G=g;while(k++<300&&g===G&&!CNT(j)&&g.pull){if(g.pull&&g.pull.t>.4)pullOut();step(1/30)}const x=$('#jg').innerText.replace(/\s+/g,' ');$('#jg').hidden=true;return{n:CNT(j),f:S.frag[j]||0,x}};return{j,a:f(5),b:f(10),c:f(14)}});t('10 獣：5 → 10（まだ）、10 → 本体1・のこり0、14 → のこり4（'+r.j+'）',r.a.n===0&&r.a.f===10&&r.b.n===1&&r.b.f===0&&r.c.n===1&&r.c.f===4,r);t('10 獣で そろった時は、入手の画面が「欠片がそろい、よみがえった」',/欠片がそろい/.test(r.b.x),r.b.x)}
console.log(`欠片　合格 ${ok}　不合格 ${ng}　エラー ${er.length} ${er[0]||''}`);await b.close();process.exit(ng||er.length?1:0)})().catch(e=>{console.log('落ちた',e.message.slice(0,900));process.exit(1)});
