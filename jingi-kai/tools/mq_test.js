// 【5】手で選んだ神器が、自動で外れないか。本当のボタンを押して確かめる。node tools/mq_test.js ポート
const L=require('./lib.js');const P=process.argv[2],SH=process.argv[3];
(async()=>{const{b,p,er}=await L.open(P,{to:15000,dsf:SH?2:1});const R=[];const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const sh=async n=>{if(SH)await p.screenshot({path:require('./lib.js').shot(`eq_${n}.png`)})};
// クリックは画面の部品に
const clk=async s=>{const ok=await E(s=>{const e=document.querySelector(s);if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return 0;e.click();return 1},s);await W(120);return ok};
await E(L.mk);
const worn=()=>E(()=>Object.fromEntries(Object.entries(S.eq).map(([k,i])=>{const x=S.inv.find(q=>q.id===i);return[k,x&&(x.j||'普通')]})));
const base=(o)=>E(o=>{__J.SIM=false;const s=MK(Object.assign({lv:18,c:3,js:['homura','kage']},o));Object.assign(s,{sqh:1,tq1:1,tq2:1,gin:1});document.querySelectorAll('.ov,#dt,#jg').forEach(e=>e.hidden=true);save();__J.home('eq');return 1},o||{});
// 神器を手に入れて「比べて装備」→ 比べる窓の「装備する」（第9版。窓は、開いてから0.35秒は確定しない）
const get=async(j,jq=1)=>{await E(j=>{const it=__J.makeItem(S.lv,4,{j});S.inv.push(it);S.jdex[j]=1;save();jingi(it)},j);await W(150);if(jq){await clk('#jq');await W(450);await clk('#mq1');await W(150)}else await clk('#jn')};
const win=async(a,d)=>{await E(([a,d])=>{S.area=a;S.dg=d;__J.start(a,d);TOBOSS();const G=g;G.boss.hp=1;G.kmW=1;finish(true)},[a,d]);await W(400)};
const chk=(n,ok,x)=>{R.push(ok);console.log(ok?'○':'×',n,x||'')};
// 1 つぎへ進む
await base();let w=await worn();const f0=w.f;await get('koori');w=await worn();chk('比べて装備で氷渡りになる',w.f==='koori',`${f0}→${w.f}`);
await E(()=>{S.clear={0:1,1:1};S.waza.iai=1});await win(2,1);await sh('result');const r1=await E(()=>document.querySelector('#r1')?.innerText);await clk('#r1');await W(250);w=await worn();chk('つぎへ進むのあとも氷渡り',w.f==='koori',w.f+'　ボタン：'+(r1||'').replace(/\n+/g,'／'));
// 2 もう一度
await E(()=>{g=null});await base();await get('koori');await win(1,1);await clk('#ra')||await clk('#r1');w=await worn();chk('もう一度のあとも氷渡り',w.f==='koori',w.f);
// 3 負けて再挑戦
await E(()=>{g=null});await base();await get('koori');await E(()=>{S.area=3;S.dg=1;__J.start(3,1);TOBOSS();LOSE()});await W(400);await sh('lose');const r1t=await E(()=>document.querySelector('#r1')?.innerText);await clk('#r1');w=await worn();chk('負けて再挑戦のあとも氷渡り',w.f==='koori',w.f+'　ボタン：'+(r1t||'').replace(/\n/g,'／'));
// 4 リロード
await E(()=>{g=null});await base();await get('koori');await p.reload();await W(500);await E(L.mk);w=await worn();chk('読み直しても氷渡り',w.f==='koori',w.f);await E(()=>{S.area=4;S.dg=1;__J.ready(1);save()});w=await worn();chk('読み直したあとの自動の着替えでも氷渡り',w.f==='koori',w.f);
// 5 装備の画面で手動
await base();await E(()=>{const it=__J.makeItem(S.lv,4,{j:'koori'});S.inv.push(it);S.jdex.koori=1;save();detail(it,'f')});await clk('#d1');await W(450);await clk('#mq1');await E(()=>{__J.ready(1);__J.ready(1);save()});w=await worn();chk('装備の画面で着けた氷渡りも残る',w.f==='koori',w.f);
// 6 いちばん強くする
await E(()=>__J.home('eq'));await W(200);await sh('eq');const bt=await E(()=>document.querySelector('#bst')?.innerText||document.querySelector('#bok')?.innerText);await clk('#bst');await W(200);await sh('strong');const pop=await E(()=>{const d=document.querySelector('#dt');return d.hidden?'':d.innerText.replace(/\n+/g,'／')});w=await worn();chk('いちばん強くする：聞く前には替わらない',w.f==='koori',`ボタン「${(bt||'').replace(/\n/g,'／')}」 画面「${pop.slice(0,150)}」`);
if(pop){await clk('#mq0');w=await worn();chk('　このまま→氷渡りのまま',w.f==='koori',w.f);await clk('#bst');await clk('#mq1');w=await worn();chk('　着替える→替わる',w.f!=='koori',w.f);const m=await E(()=>typeof MQ!=='undefined'?S.mq.length:-1);chk('　替えた後は、印が残らない',m===0,'印'+m)}
// 7 合体技を組む
await base({js:['homura','kage','koori','setsu','senri']});await E(()=>{combPop(__J.calc())});await W(100);await clk('[data-cb="hyogoku"]');w=await worn();const lk=await E(()=>S.inv.filter(i=>i.lock).length);chk('組む→雪月花＋氷渡り',w.w==='setsu'&&w.f==='koori',JSON.stringify([w.w,w.f])+` 鍵${lk}`);await E(()=>{document.querySelector('#dt').hidden=true;S.area=4;__J.ready(1);S.area=1;__J.ready(1);save()});w=await worn();chk('　自動の着替えのあとも組んだまま',w.w==='setsu'&&w.f==='koori',JSON.stringify([w.w,w.f]));
// 8 覚醒
await base();await get('koori');await E(()=>{const it=__J.makeItem(S.lv,4,{j:'koori'});S.inv.push(it);save();const k=awMerge('koori');save();__J.ready(1);save()});w=await worn();const aw=await E(()=>{const i=S.inv.find(x=>x.id===S.eq.f);return[i.aw||0,S.inv.filter(x=>x.j==='koori').length,typeof MQ!=='undefined'&&MQ.has(i)]});chk('覚醒のあとも氷渡り（覚醒1・1本）',w.f==='koori'&&aw[0]===1&&aw[1]===1,JSON.stringify(aw));
// 9 着けていない方を先に重ねても（はずしている→着ける）
// 10 ふつうの装備は自動で更新
await base();await E(()=>{const it=__J.makeItem(60,3,{k:'b'});S.inv.push(it);save();__J.ready(1);save();window.__n=S.eq.b===it.id});chk('手で選んでいない鎧は、強い物へ自動で替わる',await E(()=>window.__n));
await base();await E(()=>{const o=S.inv.find(i=>i.k==='b');detail(o,'b')});await E(()=>{const on=Object.values(S.eq).includes(S.inv.find(i=>i.k==='b').id);if(on)document.querySelector('#d1').click();const o=S.inv.find(i=>i.k==='b');detail(o,'b');document.querySelector('#d1').click();const it=__J.makeItem(60,3,{k:'b'});S.inv.push(it);__J.ready(1);window.__n=S.eq.b===it.id});chk('ふつうの鎧は、手で着けても、強い物へ替わる',await E(()=>window.__n));
// 11 売却：装備を外して手ばなす→残がいが残らない
await base();await get('koori');await E(()=>{const i=S.inv.find(x=>x.j==='koori');detail(i,'f');document.querySelector('#d1').click();detail(i,'f');const d=document.querySelector('#d4');d.click();d.click()});const z=await E(()=>({n:S.inv.filter(x=>x.j==='koori').length,mq:typeof MQ!=='undefined'?S.mq.length:0,bad:Object.values(S.eq).filter(i=>!S.inv.some(x=>x.id===i)).length}));chk('手ばなすと、印も枠も残らない',!z.n&&!z.mq&&!z.bad,JSON.stringify(z));
// 12 借りて試し斬り→もどる
await base();await get('koori');await E(()=>{DM.go(['homura','kage'],null,()=>__J.home('eq'));for(let i=0;i<30;i++)step(1/60);finish(false)});w=await worn();chk('借りて試し斬り→もどっても氷渡り',w.f==='koori',w.f);
// 13 試し斬り（自分の神器）のとちゅうで閉じる
await base();await get('koori');await E(()=>{const k=S.inv.find(i=>i.j==='kage');__J.tryOut(k);save()});await p.reload();await W(500);await E(L.mk);w=await worn();chk('試し斬りのとちゅうで閉じても氷渡り',w.f==='koori',w.f);
// 14 前の版の鍵つき装備の引きつぎ
await base();await E(()=>{const i=__J.makeItem(S.lv,4,{j:'koori'});S.inv.push(i);S.eq.f=i.id;i.lock=true;delete S.mq;save();localStorage.setItem('jingi.v1',JSON.stringify(S))});await p.reload();await W(500);await E(L.mk);await E(()=>{S.area=4;__J.ready(1);save()});w=await worn();chk('前の版で鍵をかけた氷渡りは、使い続ける印に',w.f==='koori'&&await E(()=>S.inv.find(i=>i.j==='koori').lock===true),w.f);
// 15 護符：片方だけ選んだ時、もう片方へ入る
await base({js:['homura','kage']});await get('tama');const wt=await worn();await get('kagami');w=await worn();chk('護符2つを順に選ぶと、両方のこる',[w.c1,w.c2].sort().join()==='kagami,tama',JSON.stringify([wt.c1,wt.c2,'→',w.c1,w.c2]));
console.log(`${R.filter(Boolean).length}/${R.length}`,'エラー',er.length,er.slice(0,3).join('|'));await b.close()})().catch(e=>{console.log('落ちた',e.message.slice(0,300));process.exit(1)})
