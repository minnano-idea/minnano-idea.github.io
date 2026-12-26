// 倒したその時に記録が残るか・重ねても素手にならないか（12/26 の点検で見つかった8件を見張る）。node tools/nokoru_test.js ポート
// 本物の流れ（SIM=false）で主を倒し、「結果まで進む」と「倒した直後に閉じて開き直す」の、両方の記録をくらべる
const L=require('./lib.js');const PT=process.argv[2]||'8765';(async()=>{const {b,p,er}=await L.open(PT,{to:9000});let ok=0,n=0;const C=(t,v,x)=>{n++;if(v)ok++;console.log(v?'○':'×',t,x==null?'':typeof x==='string'?x:JSON.stringify(x))};
const SET=w=>{window.SEED(77);MK({lv:35,c:6,d:w==='rd'?5:3,js:['homura','setsu']});S.gy=1000;
 if(w==='rev'){MK({lv:20,c:1,d:1,js:['homura']});S.gy=1000;S.dg=1;start(1,1);TOBOSS();LOSE();g=null;RB.go(1,1,0);if(g.wave<4)TOBOSS()}
 if(w==='kado'){MK({lv:35,c:6,d:1,js:['homura']});S.gy=1000;S.jko=1;S.jo=1;S.kdl=2;save();KADO.go(2,1);TOBOSS()}
 if(w==='kado5'){MK({lv:35,c:6,d:1,js:['homura']});S.gy=1000;S.jko=4;S.jo=4;save();KADO.go(5,1);TOBOSS()}
 if(w==='sho'){save();SIS.go(0);TOBOSS()}if(w==='rd'){S.jko=5;S.jo=5;S.c2=1;save();RD.go(2);TOBOSS()}if(w==='te'){save();GOQ={te:1};start(0,1);TOBOSS()}
 if(w==='om'){omSt();omGo(0);TOBOSS();LOSE();g=null;omGo(0);TOBOSS()}};
const HIT=()=>{const e=g.boss;e.born=0;g.state='play';e.km=null;g.kmW=1;e.gd=0;e.hp=1;e.p2=1;g.khF=1;g.shF=1;SEED(5);hurtE(e,50,{cb:1});return g.state};
const st=()=>p.evaluate(()=>{const N=o=>o&&Object.fromEntries(Object.entries(o).map(([k,q])=>[k,{m:q.m,n:q.n,w:q.w,nh:q.nh,sp:q.sp}]));return JSON.stringify({lv:S.lv,gy:S.inv.length&&(S.gyh||[]).filter(h=>/錠/.test(h.w)).map(h=>h.n),jko:S.jko,kdl:S.kdl||0,sh:N(S.sh),te:N(S.te),tr:N(S.tr),rv:S.rv||null,rvl:Object.keys(S.rvl||{}),rbs:Object.keys(S.rbs||{}),clr:S.clear})});
const nm={rev:'リベンジ',kado:'門の錠（第二）',kado5:'門の錠（第五）',sho:'師匠の試練',te:'自由手合わせ',rd:'門の再戦',om:'今週の大物'};
const run=async(w,cl)=>{await p.goto(`http://localhost:${PT}/jingi-kai/`);await p.waitForTimeout(250);await p.evaluate(L.mk);await p.evaluate(()=>{const f=MK;window.MK=o=>{const v=f(o);S.g150=1;return v}});/* 福玉の単位を直すのは、昔の記録だけ */await p.evaluate(SET,w);const r=await p.evaluate(HIT);if(cl){await p.waitForTimeout(250);await p.reload();await p.waitForTimeout(500)}else await p.evaluate(()=>{const G=g;for(let i=0;i<900&&g===G&&G.state==='win';i++){step(1/60);if(G.pull)G.pull=null}});return[r,await st()]};
for(const w of Object.keys(nm)){const [r,a]=await run(w,0),[r2,z]=await run(w,1);C(nm[w]+'：倒した直後に閉じても、結果まで進んだ時と同じ',r==='win'&&r2==='win'&&a===z,a===z?'':a+' ≠ '+z)}
// 重ねる・まとめて覚醒・手ばなす
await p.goto(`http://localhost:${PT}/jingi-kai/`);await p.waitForTimeout(250);await p.evaluate(L.mk);
const R=await p.evaluate(()=>{const O=[],full=()=>['w','h','b','f','c1','c2'].filter(q=>!S.eq[q]||!S.inv.some(i=>i.id===S.eq[q])),bad=()=>(S.mq||[]).filter(i=>!S.inv.some(z=>z.id===i)).length,pw=()=>Math.round(kpS().v*100);
 for(const [t,wx] of [['超神器を着けていない',0],['超神器を別の枠に着けている',1]])for(const how of ['重ねる','まとめて']){MK({lv:40,c:6,d:3,js:['homura','homura']});const [x,y]=S.inv.filter(i=>i.j==='homura');x.aw=4;S.eq={...S.eq,w:y.id};delete S.eq.x;S.mq=[];MQ.add(y);if(wx)S.eq.x=x.id;const a=pw();how==='重ねる'?kasane('homura'):awMerge('homura');const b=pw();
  // いちばん強い形＝残った手持ちの、武器の枠×超神器の枠を、総当たり（ゲームの選び方を使わずに出す）
  const e0=S.eq,W=S.inv.filter(i=>fits(i,'w')),X=[null,...S.inv.filter(i=>fits(i,'x'))];let mx=0;for(const u of W)for(const v of X){if(v===u)continue;S.eq={...e0,w:u.id};if(v)S.eq.x=v.id;else delete S.eq.x;mx=Math.max(mx,pw())}S.eq=e0;
  O.push([`${how}（${t}）：空の枠なし・残りで組める一番強い形`,!full().length&&!bad()&&b>=mx-1,`空 ${full()||'なし'}　押す力 ${a}→${b}　総当たりの最高 ${mx}`])}
 MK({lv:40,c:6,d:3,js:['homura','tama']});const z=S.inv.find(i=>i.j==='tama');MQ.add(z);z.lock=0;for(const q in S.eq)if(S.eq[q]===z.id)delete S.eq[q];$('#pro').hidden=true;detail(z);const n0=S.inv.length;$('#d4').click();if($('#d4')&&S.inv.length===n0)$('#d4').click();O.push(['手ばなした神器の印が残らない',S.inv.length===n0-1&&!bad(),S.inv.length-n0]);
 // 大物・今月の主に負けた画面の「選んだ神器を替えて」で、出陣先が変わらない（弱点でない武器を手で選び、もっと強い弱点の武器を持っている時に出る）
 for(const kd of ['om','mo']){g=null;const s=MK({lv:60,c:6,d:3,js:['homura','setsu','naru','ryu','shio']});s.clear[1]=2;if(kd==='mo'){s.c2=1;for(let i=6;i<12;i++)s.clear[i]=2;s.c2b=60}
  let a,dg;if(kd==='om'){const o=omSt();a=o.a;dg=o.dg}else{const q=moQ(moCur(),1);a=q.a;dg=q.dg}const good={1:'homura',2:'setsu',3:'naru'}[weakOf(a,dg)],it=S.inv.find(i=>i.j===good);it.aw=4;it.lv=70;it.atk=(it.atk||1)*3;MQ.wear(S.inv.find(i=>i.j!==good&&['homura','setsu','naru'].includes(i.j)),'w');
  S.area=a===0?1:0;S.dg=a===0?1:2;save();const q=[S.area,S.dg];if(kd==='om'){for(let t=0;t<4&&!g;t++)omGo(t)}else moGo(1);TOBOSS();LOSE();const bt=[...document.querySelectorAll('#rs button')].find(e=>/に替えて再戦/.test(e.innerText));const v=()=>kmTry(a,dg,()=>{}),v0=v(),tx=bt?+(document.querySelector('#rs').innerText.match(/([\d.]+)\s*倍/)||[])[1]:0;if(bt)bt.click();const v1=v();
  O.push([(kd==='om'?'今週の大物':'今月の主')+'に負けた画面から神器を替えても、出陣先は同じで、書いてある押す力になる',!!bt&&S.area===q[0]&&S.dg===q[1]&&v1>v0&&Math.abs(v1/v0-tx)<=Math.max(.06,tx*.05),[q,[S.area,S.dg],bt?`画面 いまの${tx}倍　実際 ${(v1/v0).toFixed(2)}倍`:'ボタンが出ない']])}
 return O});for(const r of R)C(...r);
// 三連の稽古：前の回の「崩し」を持ちこさない・受けそこねた記録があれば稽古が出る
const K=await p.evaluate(()=>{MK({lv:35,c:6,d:3,js:['homura','kage']});S.jko=5;S.c2=1;S.tr={5:{n:1,w:0}};S.mtri=0;S.sh={};const m=/tri/.test(JSON.stringify(Object.keys(KEI.X)))&&KEI.X.tri?(typeof KEI.met==='function'?KEI.met('tri'):null):null;return m});if(K!==null)C('門の再戦で三連に会った記録でも、三連の稽古が出る',K,K);
console.log(PT,`${ok}/${n}`,'エラー',er.length,er[0]||'');await b.close()})().catch(e=>{console.log('落ちた',e.message.slice(0,400));process.exit(1)})
