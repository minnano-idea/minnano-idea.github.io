// 神器の「はじめての目覚め」（第8版）：初めて手に入れた神器が、本編の戦いで初めて効いた時だけ、1回だけ知らせるか。node tools/mezame_test.js ポート
const L=require('./lib.js');const PT=process.argv[2]||'8765';
(async()=>{const {b,p,er}=await L.open(PT,{w:393,h:852,to:9000});let ok=0,n=0;const C=(t,v,x)=>{n++;if(v)ok++;console.log(v?'○':'×',t,x==null?'':JSON.stringify(x))};await p.evaluate(L.mk);
const T=f=>p.evaluate(f);
// もとの記録：骸の腕は持っていない・鎧はふつう
const init=(o={})=>p.evaluate(o=>{SEED(9);MK({lv:35,c:12,d:1,js:o.js||['setsu']});S.c2=1;for(let i=0;i<12;i++)S.heard[i]=1;S.g150=1;S.gy=500;S.tq2=1;S.jdex=Object.assign(S.jdex,o.dex||{});delete S.mez;S.area=9;S.dg=1;save();home()},o);
// ふつうの戦いを 秒 だけ進める（弾くか、弾かないか）。帯が出た回数を数える
const run=(sec,fk,a=9)=>p.evaluate(([sec,fk,a])=>{if(!g)start(a,1);let c=0,on=0,seen=0,j=[];const G=g;while(g===G&&c++<sec*60){if(!$('#cut').hidden)$('#cut').hidden=true;if(!$('#bo').hidden){$('#bo').classList.remove('lk');const q=$('#bo').querySelector('button');if(q)q.click()}if(g.state==='pause')g.state='play';if(fk&&c%36===0){const e=near(P().x,P().y,900);if(e)dash(e.x-P().x,e.y-P().y)}g.p.hp=g.st.HP;step(1/60);if(g&&g.mz&&!on){seen++;j.push(g.mz.j)}on=!!(g&&g.mz)}return{seen,j,mez:S.mez||null,st:g&&g.state,sv:JSON.parse(localStorage['jingi.v1']).mez||null}},[sec,fk,a]);
const quit=()=>T(()=>{if(g){g.state='x';g=null}home()});
const put=j=>p.evaluate(j=>{const it=__J.makeItem(35,4,{j});S.inv.push(it);gotJ(j);save();return it.id},j);
const wear=id=>p.evaluate(id=>{const it=S.inv.find(i=>i.id===id);S.eq[it.k==='c'?'c1':it.k]=id;save()},id);
let r;
// 1. 前から持っている神器（この版の前の記録）には、何も出ない
await init({js:['gasha','setsu'],dex:{gasha:1}});r=await T(()=>{const i=S.inv.find(i=>i.j==='gasha');S.eq.b=i.id;save();return S.mez||null});C('前からの持ち物は、新しい扱いにならない',r===null);r=await run(9,1);C('　戦っても、何も出ない',r.seen===0,r);await quit();
// 2. 初めて手に入れる → 着けない戦い・着けただけ・実演・試し斬りでは、消えない
await init();const id=await put('gasha');r=await T(()=>S.mez);C('初めて手に入れた時だけ、印が付く',r&&r.gasha===1&&Object.keys(r).length===1,r);
r=await run(8,1);C('　着けずに戦っても、出ない・消えない',r.seen===0&&r.mez&&r.mez.gasha===1,r);await quit();
await wear(id);r=await T(()=>S.mez);C('　装備しただけでは、消えない',r&&r.gasha===1);
await T(()=>{jPop('gasha')});await p.waitForTimeout(4200);r=await T(()=>({m:S.mez,d:!!JIT.D}));C('　実演を1周見ても、消えない',r.m&&r.m.gasha===1,r);await T(()=>{$('#dt').hidden=true;JIT.stop&&JIT.stop();home()});
// 試し斬り（ゲームの入り口をそのまま使う）
r=await T(async()=>{const how='DM';DM.go(['gasha'],null,()=>home());const G=g;let c=0,on=0;while(g&&g===G&&c++<420){if(!$('#cut').hidden)$('#cut').hidden=true;if(!$('#bo').hidden){$('#bo').classList.remove('lk');const q=$('#bo').querySelector('button');if(q)q.click()}if(g.state==='pause')g.state='play';if(c%36===0){const e=near(P().x,P().y,900);if(e)dash(e.x-P().x,e.y-P().y)}step(1/60);if(g&&g.mz)on=1}return{how,c,on,m:S.mez||null,G:!!G}});C('　試し斬りでは、出ない・消えない',r.G&&!r.on&&r.m&&r.m.gasha===1,r);await quit();
r=await T(()=>S.mez||null);C('　試し斬りからもどっても、印は残る',r&&r.gasha===1,r);
// 3. 弾かなければ、拳は落ちない＝出ない。そのまま負けても、次へ持ち越す
r=await run(5,0);C('はじかずに立っているだけでは、出ない（拳が落ちないので）',r.seen===0&&r.mez&&r.mez.gasha===1,r);
await T(()=>{const G=g;TOBOSS();G.st.pw=Object.assign({},G.st.pw,{fist:0});LOSE();let k=0;while(scr!=='result'&&k++<900&&g)step(1/60)});r=await T(()=>[scr,S.mez||null,JSON.parse(localStorage['jingi.v1']).mez||null]);C('効く前に負けたら、次の戦いへ持ち越す',r[0]==='result'&&r[1]&&r[1].gasha===1&&r[2]&&r[2].gasha===1,r);
await p.reload();await p.waitForTimeout(500);await p.evaluate(L.mk);r=await T(()=>S.mez||null);C('　開き直しても、残っている',r&&r.gasha===1,r);
// 4. 次の戦い（別の地）で、弾いて拳が落ちた時に、1回だけ
r=await run(9,1,10);C('次の戦いで初めて拳が落ちた時に、1回だけ出る・読めたら記録から消える',r.seen===1&&r.j[0]==='gasha'&&!r.mez&&!r.sv,r);r=await run(8,1,10);C('　同じ戦いで、もう出ない',r.seen===0,r);await quit();
await T(()=>{const s=S.eq.b;S.eq.b=S.inv.find(i=>i.k==='b'&&!i.j).id;save();S.eq.b=s;save()});r=await run(9,1);C('　着け直しても、もう出ない',r.seen===0&&!r.mez);await quit();
await p.reload();await p.waitForTimeout(500);await p.evaluate(L.mk);r=await run(9,1);C('　開き直しても、もう出ない',r.seen===0&&!r.mez);await quit();
r=await put('gasha').then(()=>T(()=>S.mez||null));C('　2つめを手に入れても、印は付かない',r===null,r);
// 4b. 拳が落ちる間に、敵がみな倒れた時（空振り）は、知らせない。目覚めは、次に当たるまで残る（第9版。第8版は、落ちただけで知らせていた）
await init();const i3=await put('gasha');await wear(i3);r=await T(()=>{start(9,1);let c=0;while(c++<240&&!g.en.some(e=>!e.dead&&e.born<=0&&dist(e,P())<380)){for(const e of g.en){e.x=P().x+120;e.y=P().y}step(1/60)}const m0=!!(S.mez&&S.mez.gasha);byRun('j:gasha',()=>KF.fist({x2:P().x,y2:P().y},1,1));step(1/60);for(const e of g.en)e.dead=1;g.en=[];let on=0;for(let k=0;k<40&&g;k++){step(1/60);if(g&&g.mz)on=g.mz.j}return{m0,on,m:S.mez||null}});C('拳が落ちる前に敵がみな倒れたら（空振り）、知らせず、次へ残す（第9版）',r.m0&&!r.on&&r.m&&r.m.gasha===1,r);await quit();
// 4c. 無銘が「まねた」拳では、骸の腕は目覚めない。骸の腕が自分で落とした拳でだけ、その分だけを数えて知らせる（第9版）
await init({dex:{gasha:1}});await T(()=>{delete S.jdex.gasha});const i4=await put('gasha');await wear(i4);r=await T(()=>{const m=__J.makeItem(35,4,{j:'mumei'});S.inv.push(m);S.eq.w=m.id;S.jdex.mumei=1;S.mu=1;if(S.mez)delete S.mez.mumei;save();start(9,1);let c=0;while(c++<240&&g.en.filter(e=>!e.dead&&e.born<=0).length<3){step(1/60)}const near5=()=>{let k=0;for(const e of g.en){if(e.boss||e.dead)continue;e.x=P().x+110+k*12;e.y=P().y+(k%3)*14;e.born=0;e.hp=e.max=1e9;if(++k>4)break}};near5();const Q=g.en.filter(e=>e.max===1e9),h0=Q.reduce((a,e)=>a+e.hp,0);byRun('j:mumei',()=>KF.fist({x2:P().x,y2:P().y},2,1));let on=0;for(let k=0;k<40&&g;k++){step(1/60);if(g.mz)on=g.mz.j}const h1=Q.reduce((a,e)=>a+e.hp,0),m1=!!(S.mez&&S.mez.gasha);near5();byRun('j:gasha',()=>KF.fist({x2:P().x,y2:P().y},1,1,{arm:1}));let on2=0,n=0;for(let k=0;k<30&&g;k++){step(1/60);if(g.mz){on2=g.mz.j;n=g.mz.H.size}}return{当たった:h1<h0,on,m1,on2,n,m:S.mez||null}});C('無銘のまねた拳では目覚めず、骸の腕の拳で目覚める（第9版）',r.当たった&&!r.on&&r.m1&&r.on2==='gasha'&&r.n>0&&(!r.m||r.m.gasha!==1),r);await quit();
// 5. 師匠の試練・手合わせ（借りた力）では、消えない
await init();const i2=await put('gasha');await wear(i2);r=await T(async()=>{let on=0;const o={};for(const [k,f] of [['師匠の試練',()=>SIS.go(0)],['手合わせ',()=>RB.te(0,1)]]){try{f()}catch(e){o[k]='×'+e.message;continue}const G=g;let c=0;while(g&&g===G&&c++<420){if(!$('#cut').hidden)$('#cut').hidden=true;if(!$('#bo').hidden){$('#bo').classList.remove('lk');const q=$('#bo').querySelector('button');if(q)q.click()}if(g.state==='pause')g.state='play';if(c%36===0){const e=near(P().x,P().y,900);if(e)dash(e.x-P().x,e.y-P().y)}g.p.hp=g.st.HP;step(1/60);if(g&&g.mz)on++}o[k]=[!!G,on];if(g){g.state='x'}if(typeof BX!=='undefined'&&BX.out)BX.out();g=null;home()}return{o,m:S.mez||null,sv:JSON.parse(localStorage['jingi.v1']).mez||null}});C('師匠の試練・手合わせでは、出ない・消えない',r.m&&r.m.gasha===1&&r.sv&&Object.values(r.o).every(v=>v[0]===true&&v[1]===0),r);
// 6. どの神器も、着けて弾いて戦えば、いつか1回だけ出る（技の札のもれがないか）
const JS=await T(()=>Object.keys(J).filter(j=>!J[j].ev&&j!=='mumei'));const no=[],two=[];for(const j of JS){await init({js:[]});const q=await put(j);await wear(q);const a=await p.evaluate(j=>{start(2,1);/* 敵を倒せる地で（倒した時に効く神器もあるため） */const G=g;let c=0,s=0,on=0;while(g===G&&c++<60*70&&!(s&&c>s+600)){if(!$('#cut').hidden)$('#cut').hidden=true;if(!$('#bo').hidden){$('#bo').classList.remove('lk');const q=$('#bo').querySelector('button');if(q)q.click()}if(g.state==='pause')g.state='play';if(c%30===0){const e=near(P().x,P().y,900);if(e)dash(e.x-P().x,e.y-P().y)}if(j==='fukai'&&g.t>6&&!s){g.p.inv=0;g.p.hp=1;hurtP(9,g.p.x+20,g.p.y,'zone',0,g.en[0]||null,.3)}if(j!=='fukai'||s)g.p.hp=g.st.HP*(j==='shura'?.5:1);if(g.state==='dead'||g.state==='win')break;step(1/60);if(g&&g.mz&&!on)s=s?-1:c;on=!!(g&&g.mz)}return{s,t:+(s/60).toFixed(1),c,m:S.mez||null}},j);if(!a.s)no.push([j,a.c]);if(a.s<0||a.s>0&&a.m&&a.m[j])two.push(j)/* 見るのは、この神器の印だけ。同じ戦いで別の新しい神器が落ちると、その印（1＝まだ効いていない）が正しく残る */;await quit()}C(`神器${JS.length}種：それぞれ1回だけ出る`,!no.length&&!two.length,{出ない:no,二度:two});
console.log(`${ok}/${n}　エラー ${er.length} ${er[0]||''}`);await b.close();process.exit(ok===n&&!er.length?0:1)})().catch(e=>{console.log('落ちた',e.message.slice(0,500));process.exit(1)})
