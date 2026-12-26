'use strict';
/* ===== 記録の差し替え・師匠の試練・試練の再戦・手合わせの入り口（12/26）=====
   BX：戦いのあいだだけ、記録（S）をまるごと別の物に差し替える。戦いの中のどの計算が S を見ても、もとの記録の強さは入りこまない。保存もしない
       （前は、計算したあとの数字だけをそろえていたので、覚醒・見切りの強化・復活・百柱の主の力が、すきまから漏れていた）
   SIS：師匠の試練。レベル・装備・貸し出す神器・技・奥義の始まりまで、だれが遊んでも同じ。ほうびは印と称号と、師匠のひとこと
   RD：門の試練（第一章の終わり）を、もう一度。物語の進みや、ほうびや、負けの記録には、さわらない
   TEA：手合わせの入り口。「自由」「師匠の試練」「門の試練」の3つに分ける */
const BX={o:null,
 in(T){BX.out();BX.o={S,N:NOSAVE,TM};S=T;NOSAVE=true;TM=null},
 out(){const q=BX.o;if(!q)return false;BX.o=null;S=q.S;NOSAVE=q.N;TM=q.TM;return true},
 /* 戦いのあいだに、もとの記録のほうへ書く（主を倒したその時の、星と勝ち数） */
 real(f){const q=BX.o;if(!q)return f();const z=[S,NOSAVE,TM];S=q.S;NOSAVE=q.N;TM=q.TM;try{return f()}finally{[S,NOSAVE,TM]=z}},
 copy:()=>thaw(JSON.parse(JSON.stringify(S)))};

const STD=3; // 師匠の試練は、危険度3の戦い方（主の決め技の動きが変わる所）で、そろえる
/* n 印の名／jg 貸し出す神器／q2・q3 星2と星3（文・回数）／h 残り体力が少ないのに、まだ機会が足りない時の師匠の声
   sq 手順（決め技が早く来る）／fs 機会が足りない時に、かならず出す技／op 十分に機会があったか */
const SHT=[
 {n:'突進返し',jg:['senri'],q2:['突進を、2回 見切る',2],q3:['傷を受けずに 3回、突進を見切る',3],h:'突進を、見切ってみせろ',
  sq:q=>q?[['charge',2],['lava'],['charge',3],['quake']]:[['charge'],['slam'],['charge'],['quake']],fs:[['charge']],op:o=>(o.charge||0)>=4,
  v:['勝ったな。　だが、まだ力まかせだ。','突進が、見えてきたな。','三度つづけて、か。　……見事だ、カイ。']},
 {n:'氷割り',jg:['kara'],q2:['氷の鎧を、2回 砕く',2],q3:['氷の鎧ごしに、2回 見切る',2],h:'氷の鎧に、踏みこんでみろ',
  sq:q=>q?[['buki'],['charge'],['fan',2],['rain'],['charge']]:[['fan'],['charge'],['rain'],['buki']],fs:[['fan'],['charge']],op:o=>(o.ice||0)>=3&&(o.icA||0)>=4,
  v:['勝ったな。　手は、かじかんでおらんか。','氷は、割れると知っている者に割られる。','凍った刃を、見て受けた。　……冷えた目だ。']},
 {n:'雷断ち',jg:['kagami'],q2:['太鼓の糸を、2回 断つ',2],q3:['落ちる前に、雷の道を 2回 断つ',2],h:'糸と雷の道を、断て',
  sq:q=>q?[['taiko',4],['cross',3],['bolt'],['quake']]:[['taiko'],['cross',2],['bolt'],['pillar']],fs:[['taiko'],['cross',2]],op:o=>(o.taiko||0)>=3&&(o.cross||0)>=3,
  v:['勝ったな。　耳は、まだ鳴っておるか。','糸が見えれば、雷はただの音だ。','雷を、斬ったか。　わしにも、できなんだ。']},
 {n:'火消し',jg:['kage'],q2:['炎の構えを、2回 破る',2],q3:['見切りと、弱まる瞬間の、両方で破る',2],h:'炎が弱まる、その瞬間を見ろ',
  sq:q=>q?[['moe',3.2],['slam',2],['charge'],['quake']]:[['moe',2.8],['slam'],['lava'],['charge']],fs:[['moe',2.6]],op:o=>(o.moe||0)>=4,
  v:['勝ったな。　まゆ毛が、こげておるぞ。','待つのも、剣のうちだ。','消える前の火が、いちばん細い。　よく見た。']},
 {n:'影見破り',jg:['raishin'],q2:['主の鎧を、2回 砕く',2],q3:['幻の中から、本体を 2回 見破る',2],h:'幻にまどうな。本体を見破れ',
  sq:q=>q?[['kage'],['spiral',2],['yami',4],['bolt']]:[['kage'],['yami'],['fan'],['quake']],fs:[['kage'],['yami']],op:o=>(o.kage||0)>=3&&(o.arm||0)>=3,
  v:['勝ったな。　暗い所は、もう平気か。','鎧の下は、ただの寂しがり屋よ。','影でなく、灯を見たな。　……いい目だ。']},
 {n:'三連返し',jg:['ryu','senri'],q2:['一閃を、3回 見切る',3],q3:['三連の一閃を、3つとも 見切る',1],h:'一閃から、目をそらすな',
  sq:q=>q?[['tri'],['charge',3],['mure'],['tri'],['quake']]:[['charge'],['tri'],['quake'],['mure']],fs:[['tri']],op:o=>(o.tri||0)>=2,
  v:['勝ったな。　……強くなった。','一閃が、見えるのか。　あの頃の、お前が。','もう、教えることがない。　半歩、わしの前だ。']}];
const SIS={
 t:a=>SHT[a],
 rec:a=>(S.sh||{})[a]||{m:0},
 can:a=>RB.can(a),
 K:[2.7,3.5,2.2,3.7,1.7,2.2], // 主ごとの、刃の強さ。tools/shisho.js で測って決めた
 /* だれが遊んでも同じ記録。もとの記録からは、何も受けとらない */
 box(a){const t=thaw({}),lv=stLv(a,STD),q=o=>({lv,r:3,up:0,af:[],...o});Object.assign(t,{lv,hi:lv,intro:true,ttl:1,tut:9,tln:1,tgu:1,gul:1,mk1:1,tkm:9,twk:1,tar:1,tth:1,tdup:1,clear:{},waza:{},cbu:{},gy:0});
  for(let i=0;i<6;i++)t.clear[i]=STD;for(const w of WAZA)if(w.at<=a)t.waza[w.k]=1;for(const c of CB)t.cbu[c.k]=1;t.tips=new Proxy({},{get:()=>1});
  t.inv=[q({id:1,k:'w',wt:'katana',el:0}),q({id:2,k:'h'}),q({id:3,k:'b'}),q({id:4,k:'f'}),q({id:5,k:'c'}),q({id:6,k:'c'})];t.eq={w:1,h:2,b:3,f:4,c1:5,c2:6};t.id=20;
  SHT[a].jg.forEach((j,i)=>{const d=J[j],it=q({id:10+i,k:d.k,j,r:4,el:d.el||0,aw:0,sp:0});if(d.wt)it.wt=d.wt;t.inv.push(it);t.eq[d.k==='c'?'c'+(i+1):d.k]=it.id});return t},
 go(a){BX.in(SIS.box(a));GOQ={te:1,sho:1};start(a,STD);if(!SIM)call(SHT[a].n,'#ffd85a',2,'師匠の試練')},
 // start() の中から（RB.set の続き）
 set(){g.sho=1;g.st=RB.even(g.area,STD,SIS.K);g.shc={b:0,c:0,cm:0};g.sho_={};g.p.guts=0;g.p.hp=g.st.HP;g.p.ult=0;g.ki=0},
 seq(e){const t=SHT[g.area];return g.shH?e.moe>0?[['slam']]:t.fs:t.sq(e.p2)},
 // 戦いの中で起きた事
 on(k,by){const c=g.shc,a=g.area,e=g.boss;if(!c||!e)return;
  if(a===0&&k==='mk'&&by==='charge'){c.b++;c.c=Math.max(c.c,++c.cm)}
  else if(a===1){if(k==='ice')c.b++;else if(k==='mk'&&e.ic>0)c.c++}
  else if(a===2){if(k==='cut')c.b++;else if(k==='line')c.c++}
  else if(a===3&&k==='moe'){c.b++;c['m'+(by==='w:dodge')]=1;c.c=(c.mtrue||0)+(c.mfalse||0)}
  else if(a===4){if(k==='arm')c.b++;else if(k==='seen'&&by[0]==='w')c.c++}
  else if(a===5&&k==='tri')c.c++;
  SIS.see()},
 see(){const c=g.shc,t=SHT[g.area];if(g.area===5)c.b=(g.mkv&&(g.mkv.issen||0)+(g.mkv.tri||0))||0;if(SIM)return;const n=(c.b>=t.q2[1]?1:0)+(c.c>=t.q3[1]?2:0);if(n>(c.n||0)){const three=(n&2)&&!((c.n||0)&2);c.n=n;const p=P();sfx('lv');g.later.push({t:.7,f:()=>num(P().x,P().y-84,three?'★ 印を、つかんだ！':'★ 見せ場を、決めた！',three?'#ffd85a':'#9ff0ff',1.5)})}},
 hurt(){if(g.shc)g.shc.cm=0},
 done(){const c=g.shc,t=SHT[g.area];SIS.see();return c.b>=t.q2[1]&&c.c>=t.q3[1]},
 /* 「見せ場が来る前に倒してしまって、星が取れない」をなくす：見せ場の機会が足りないうちは、主は残り体力 FL で踏みとどまり、その技だけを出す。機会が足りたら（または、もう決めていたら）、ふつうに倒せる */
 FL:.3,
 free(){if(!g.shF&&(SIS.done()||SHT[g.area].op(g.sho_)||g.shH&&g.t-g.shT>10&&(g.area!==5||(g.sho_.tri||0)>0)||g.shH&&g.t-g.shT>KADO.STM))g.shF=1;return !!g.shF},
 cap(e){return Math.max(0,e.hp-e.max*SIS.FL)},
 stay(e){if(g.shH)return;g.shH=1;g.shT=g.t;e.sq=0;if(e.act&&!HB.tri(e)&&!e.act.lock&&!SHT[g.area].fs.some(q=>q[0]===e.act.k)){e.act=null;g.shA=null}if(!SIM){sfx('warn');call('まだだ、カイ','#ffe9a8',2.2,SHT[g.area].h)}},
 // 機会を数える（技が終わった時に1回。燃える構え・太鼓・灯は、消えてから）
 tick(e,dt){const o=g.sho_,k=e.act&&e.act.k;if(g.shH&&SIS.free())g.shH=0;if(g.shH&&e.bi===1&&!(e.ic>0))e.icT=Math.min(e.icT||2,2);/* 氷ごしに見切る機会が来ないまま、止まりつづけないように */
  if(g.shA&&g.shA!==e.act&&!SIS.busy(e,g.shA.k)){const A=g.shA;o[A.k]=(o[A.k]||0)+(A.k==='charge'?Math.min(A.N,(A.c||0)+1):1);if(g.shI)o.icA=(o.icA||0)+1;g.shA=null}
  if(!g.shA&&k){g.shA=e.act;g.shI=e.bi===1&&e.ic>0}
  const u=e.bi===1?['ice',e.ic>0]:e.bi===4?['arm',!!e.ar]:null;if(u){if(u[1]){if(!(o.u>0))o.u=.001;else o.u+=dt;if(o.u>8&&!o.uc){o.uc=1;o[u[0]]=(o[u[0]]||0)+1}}else{if(o.u>0&&!o.uc)o[u[0]]=(o[u[0]]||0)+1;o.u=0;o.uc=0}}},
 busy:(e,k)=>k==='moe'?e.moe>0:k==='taiko'||k==='mure'?g.en.some(q=>q.tk===1&&!q.dead):false,
 // --- 結果 ---
 end(r,win){const W=win?null:KR.why(r);let T;BX.out();RB.back(r);const AD=win?SIS.adv(r)||[]:[];/* もとの記録で、まだ取っていない星を見る */if(SIM){window.__res={win,t:r.bt||r.t,te:1,sho:1,adv:AD[1],b:r.shc.b,c:r.shc.c,hp:r.p.hp/r.st.HP,op:r.sho_};return}
  if(!win&&!(r.boss&&!r.boss.dead&&r.state!=='play')){home();return}
  const a=r.area,t0=SHT[a],b=B[a],o=Object.assign({m:0},SIS.rec(a)),t=r.bt||r.t,c=r.shc,L=SIS.lines(a),ok=[win,win&&c.b>=t0.q2[1],win&&c.c>=t0.q3[1]],m0=o.m,b0=o.t,all0=SIS.all();
  o.n=(o.n||0)+1;if(win){o.w=(o.w||0)+1;ok.forEach((x,i)=>{if(x)o.m|=1<<i});if(!b0||t<b0)o.t=+t.toFixed(1)}S.sh=Object.assign({},S.sh,{[a]:o});save();
  const lf=win?0:Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100)),n=SIS.n(m0|(ok[0]?1:0)|(ok[1]?2:0)|(ok[2]?4:0)),say=win?t0.v[ok[2]?2:ok[1]?1:0]:'',nw=o.m&4&&!(m0&4),alln=SIS.all()&&!all0,num=[0,`${Math.min(c.b,t0.q2[1])}/${t0.q2[1]}`,`${Math.min(c.c,t0.q3[1])}/${t0.q3[1]}`];T=TG.html(r,win,innerHeight>720?3:nw?1:2);
  $('#rs').innerHTML=`<div class="rvh2"><img src="art/b${a}.webp" alt=""><div><small>師匠の試練　${b.n}</small><h2 class="${win?'':'lose'}">${win?'見事！':`あと <b>${lf}%</b>`}</h2>${win?`<p>${!b0?`${t.toFixed(1)}秒で勝った`:t<b0?`${b0.toFixed(1)}秒 → <b>${t.toFixed(1)}秒</b>　自己記録！`:`${t.toFixed(1)}秒　（自己記録 ${b0.toFixed(1)}秒）`}</p>`:''}</div></div>
  ${win?`<div class="shv"><small>師匠</small><p>${say.replace(/　+/g,'<br>')}</p>${nw?`<b class="shs">${t0.n}<i>の印を、さずかった</i></b>`:''}${alln?'<b class="shs al">師匠超え<i>すべての試練で、星3</i></b>':''}</div>`:''}
  ${RB.tem(L.map((x,i)=>[x,m0&(1<<i),ok[i],num[i],AD[0]===i&&AD[1]]),win?`師匠の試練の星　<b>${SIS.sum()}</b> / 18`:'')}
  ${W?`<div class="krw"><p>${W.t}</p>${W.x||''}<small>${W.s}</small>${W.n?`<em>${W.n}</em>`:''}</div>`:T}
  <div class="gos rvg"><button id="r1" class="pri big">もう一度</button><div class="row">${KEI.rb(r)}<button id="r2" class="txt">ほかの試練</button><button id="r3" class="txt">出陣の画面</button></div></div>`;
  show('result');sfx(win?'lv':'hurt');if(nw)setTimeout(()=>sfx('jingi'),350);$('#r1').onclick=()=>SIS.go(a);$('#r2').onclick=()=>{home();TEA.pop('s',a)};$('#r3').onclick=()=>home();KEI.rg(r,()=>SIS.go(a))},
 /* つぎに役立つことを、1つだけ（第5版）。まだ取っていない星のうち、1つめについて、この戦いの実際の数から言う。言えることが無ければ ''
    もう取ってある星については、言わない（すんだ話を、くり返さない） */
 adv(r){const a=r.area,c=r.shc,t=SHT[a],m=SIS.rec(a).m||0,B0=c.b>=t.q2[1]||m&2,C0=c.c>=t.q3[1]||m&4,N=k=>`<b>あと${k}回</b>`,x=N(t.q2[1]-c.b),y=N(t.q3[1]-c.c),n=c.b,k=c.c;if(B0&&C0)return null;
  if(!B0)return[1,[()=>n?`${n}回、見切れた。${x}。`:'線が青くなったら、ゴウラへ踏みこもう。',()=>n?`${n}回、砕けた。${x}。`:'見切って斬り返すと、氷にひびが入る。',()=>n?`${n}回、断てた。${x}。`:'太鼓をつなぐ糸は、旋風で断てる。',()=>n?`${n}回、破れた。${x}。`:'炎が弱まるまで待って、飛びこもう。',()=>(k?'本体は、見破った。残るは、鎧だ。':'')+(n?`${x}、砕こう。`:'「兜割り」で砕こう。'),()=>n?`${n}回、見切れた。${x}。`:'輪が青くなった瞬間に、狼へ弾こう。'][a]()];
  const now=n>=t.q2[1];/* ★2が前からの物なら、この戦いで「できた」とは言わない */
  const T=[()=>k>1?`${k}回、つながった。${y}。`:n?`突進は、${n}回見切った。つぎは、傷を受けずにつなげよう。`:'線が青くなったら、ゴウラへ踏みこもう。',()=>k?`氷ごしに、${k}回見切れた。${y}。`:(now?'氷は割れた。つぎは、':'')+'氷をまとったままの攻撃を見切ろう。',()=>k?`${k}回、断てた。${y}。`:'雷の道が出たら、落ちる前に、近くで旋風を使ってみよう。',()=>c.mtrue?'見切りで、破れた。つぎは、炎が弱まる瞬間を斬ろう。':(k?'弱まる瞬間は、斬れた。つぎは、':'')+'燃えたままの攻撃を見切ろう。',()=>k?`${k}回、見破れた。${y}。`:(now?'鎧は砕いた。つぎは、':'')+'影のある方を斬ろう。',()=>(HB.triSay(r)||{}).t||''][a]();return T?[2,T]:null},
 lines:a=>['討つ',SHT[a].q2[0],SHT[a].q3[0]],
 n:m=>(m&1?1:0)+(m&2?1:0)+(m&4?1:0),
 /* 印＝その主の3つめの条件を決めた証　師匠超え＝6体×3つ、18の星がそろった時だけ（前は、3つめの条件だけを見ていたので、星が欠けていても出ていた） */
 sum:()=>[0,1,2,3,4,5].reduce((n,a)=>n+SIS.n(SIS.rec(a).m&7),0),
 all:()=>SIS.sum()===18,
};

/* ===== 試練の再戦（第一章の終わりの、門の試練）===== */
const RDQ=[null,
 {q:'時を止めて、突進を 2回 くじく',f:r=>r.tsN||0,n:2},
 {q:'合体技で、氷を 3回 溶かす',f:r=>r.melC||0,n:3},
 {q:'ちがう技を、4つ 見切る',f:r=>Object.keys(r.mkv||{}).filter(k=>MVN[k]).length,n:4},
 {q:'三連の一閃を、3つとも 見切る',f:r=>r.triN||0,n:1}];
const RD={
 // もう終えた試練か（危険度を上げて錠を外した記録でも、第二章に着いた記録でも、挑める）
 can:i=>i>1&&i<6&&(KADO.jo()>=i||ch2()),
 any:()=>RD.can(2),
 rec:i=>(S.tr||{})[i]||{},
 // その試練だけの決まりと、門が貸す物（絵で）
 RU:[0,0,'<u>疾走4回ごとに、</u><u>時が止まる</u>','<u>ふつうの刃では、</u><u>氷が割れない</u>','<u>ほかの主の技も、</u><u>使ってくる</u>','はじめから、本気でくる'],
 rule:i=>{const t=TRI[i-1];return`<small class="tru">${(t.lx||[]).map(j=>`<img src="${iicon({j})}" alt="${sn(j)}">`).join('')}${(t.bo||[]).map(k=>{const q=BOON.find(x=>x.k===k);return`<i style="--c:${q.c}">${q.g}</i>`}).join('')}<span>${RD.RU[i]}</span></small>`},
 go(i){const T=BX.copy();delete T.kdl;BX.in(T);KADO.go(i,1,1)},
 end(r,win){const i=r.kd,t=TRI[i-1],Q=RDQ[i-1],W=win?null:KR.why(r),AD=win&&!RD.rec(i).sp&&Q.f(r)<Q.n?RD.adv(r,i):'',T=TG.html(r,win,innerHeight>720?3:2);KQ=null;g=null;mood='home';LOAN=null;for(const q of['#bossbar','#coach','#say'])$(q).hidden=true;$('#toasts').innerHTML='';BX.out();RB.back(r);
  if(SIM){window.__res={win,t:r.bt||r.t,rd:i,hp:r.p.hp/r.st.HP,boss:r.boss?r.boss.hp/r.boss.max:1};return}
  if(!win&&!(r.boss&&!r.boss.dead&&r.state!=='play')){home();return}
  const o0=RD.rec(i),o=Object.assign({},o0),tm=r.bt||r.t,t0=o.t,gv=Math.min(Q.n,Q.f(r)),nh=!(r.hl||[]).length,nw=[win&&(!t0||tm<t0),win&&nh&&!o.nh,win&&gv>=Q.n&&!o.sp];
  o.n=(o.n||0)+1;if(win){o.w=(o.w||0)+1;if(nw[0])o.t=+tm.toFixed(1);if(nh)o.nh=1;if(gv>=Q.n)o.sp=1}S.tr=Object.assign({},S.tr,{[i]:o});save();
  const lf=win?0:Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100));
  $('#rs').innerHTML=`<div class="rvh2"><img src="art/b${t.a}.webp" alt=""><div><small>門の試練　${KADO.nm(i)}</small><h2 class="${win?'':'lose'}">${win?'見事！':`あと <b>${lf}%</b>`}</h2>${win?`<p>${!t0?`${tm.toFixed(1)}秒で勝った`:tm<t0?`${t0.toFixed(1)}秒 → <b>${tm.toFixed(1)}秒</b>　自己記録！`:`${tm.toFixed(1)}秒　（自己記録 ${t0.toFixed(1)}秒）`}</p>`:''}</div></div>
  ${RB.tem([['ひと傷も受けずに勝つ',o0.nh,win&&nh],[Q.q,o0.sp,win&&gv>=Q.n,`${gv}/${Q.n}`,AD]])}
  ${W?`<div class="krw"><p>${W.t}</p>${W.x||''}<small>${W.s}</small>${W.n?`<em>${W.n}</em>`:''}</div>`:T}
  <div class="gos rvg"><button id="r1" class="pri big">もう一度</button><div class="row">${KEI.rb(r)}<button id="r2" class="txt">ほかの試練</button><button id="r3" class="txt">出陣の画面</button></div></div>`;
  show('result');sfx(win?'lv':'hurt');$('#r1').onclick=()=>RD.go(i);$('#r2').onclick=()=>{home();TEA.pop('r')};$('#r3').onclick=()=>home();KEI.rg(r,()=>RD.go(i))},
 adv(r,i){const n=RDQ[i-1].f(r),k=RDQ[i-1].n-n;return i===5?(HB.triSay(r)||{}).t||'':i===2?n?`${n}回、くじけた。<b>あと${k}回</b>。`:'突進の前に、疾走を3回。4回目で、時が止まる。':i===3?n?`${n}回、溶かせた。<b>あと${k}回</b>。`:'氷をまとったら、「大噴火」を当てよう。':n?`${n}つ、見切れた。<b>あと${k}つ</b>。`:''},
};

/* ===== 手合わせの入り口 ===== */
const TEA={
 tab:'f',a:0,d:0,w:1, // w＝えらんでいる危険度　d＝その主で挑める所までにおさえた危険度
 // 着けている神器と刃（記録に残す形）。[神器,覚醒,重ね] か [刃の種類,色]
 gear:()=>SLOTS.map(([s])=>eqItem(s)).filter(i=>i&&(i.j||i.k==='w')).map(i=>i.j?[i.j,i.aw||0,i.sp||0]:['',i.wt,i.el||0]),
 pic:L=>(L||[]).map(x=>x[0]?J[x[0]]?`<span><img src="${iicon({j:x[0],aw:x[1],sp:x[2]})}" alt=""><b>${x[1]>3&&SJ[x[0]]?SJ[x[0]][0]:sn(x[0])}</b>${x[1]?`<small>覚醒${x[1]}</small>`:''}</span>`:'':WT[x[1]]?`<span><img src="${iicon({k:'w',wt:x[1]})}" alt=""><b>${WT[x[1]].n}</b>${x[2]?`<small style="color:${EL[x[2]].c}">${EL[x[2]].n}</small>`:''}</span>`:'').join(''),
 /* 師匠の試練・門の試練がひらいたことを、ホームの1行で1度だけ知らせる（開くか、3回狩りに出たら、もう出さない）。いつもある入り口は、メニューの「手合わせ・試練」 */
 news(){const n=S.tnw||{},L=[RD.any()&&['r','門の試練','門の、光の中から','第一章の試練に<br><u>もう一度</u>'],(S.clear[1]||0)>0&&[0,1].some(RB.can)&&['s','師匠の試練','師匠が、待っている','だれでも同じ力<br><u>うでだけの勝負</u>']].filter(x=>x&&n[x[0]]!==-1&&!(S.runs>=n[x[0]]+3)),x=L[0];if(!x)return'';if(n[x[0]]==null){S.tnw=Object.assign({},n,{[x[0]]:S.runs||0});save()}return`<button class="ykl tnw" data-tn="${x[0]}"><span><small>${x[2]}</small><b>${x[1]}</b></span><em>${x[3]}</em></button>`},
 seen(t){if(t!=='f'&&(S.tnw||{})[t]!==-1){S.tnw=Object.assign({},S.tnw,{[t]:-1});save()}},
 pop(tab,a){TEA.tab=tab||TEA.tab;const L=[0,1,2,3,4,5].filter(RB.can);if(!L.length)return;if(a!=null)TEA.a=a;if(!L.includes(TEA.a))TEA.a=L[0];TEA.w=clamp(S.dg||1,1,5);if(TEA.tab==='r'&&!RD.any())TEA.tab='f';const o=pop('<div id="tea2"></div>');TEA.draw(o,L)},
 draw(o,L){TEA.seen(TEA.tab);const T=TEA.tab,a=TEA.a,b=B[a],rd=RD.any(),bx=o.querySelector('#tea2'),top=`<div class="seg tmt ${rd?'t3':''}"><button data-tb="f" class="${T==='f'?'on':''}">自由</button><button data-tb="s" class="${T==='s'?'on':''}">師匠の試練</button>${rd?`<button data-tb="r" class="${T==='r'?'on':''}">門の試練</button>`:''}</div>`,
  st=i=>{if(T==='s')return RB.st(SIS.rec(i).m);const d=RB.td(i,TEA.w);return RB.st(RB.rec(i,d).m)+(d!==TEA.w?`<u>危険度${d}</u>`:'')},faces=`<div class="tfa">${L.map(i=>`<button data-a="${i}" class="${i===a?'on':''}" style="--a:${A[i].a}"><img src="art/b${i}.webp" alt="${B[i].n}"><small>${st(i)}</small></button>`).join('')}</div>`;let h='';
  if(T==='r')h=`<p class="lead tl">第一章の終わりの試練に、もう一度。<br>いまの装備で挑む。力は、門の光がおさえる。</p>${[2,3,4,5].filter(RD.can).map(i=>{const t=TRI[i-1],r=RD.rec(i);return`<div class="trc" style="--a:${A[t.a].a}"><img src="art/b${t.a}.webp" alt=""><div><b>${t.n}</b><small>${r.t?`自己記録 <u>${r.t.toFixed(1)}秒</u>`:'まだ、記録がない'}</small>${RD.rule(i)}<small class="${r.nh?'on':''}">${r.nh?'★':'☆'} 無傷</small><small class="${r.sp?'on':''}">${r.sp?'★':'☆'} ${RDQ[i-1].q}</small></div><p><button class="pri" data-r="${i}">挑む</button><button class="txt" data-v="${i}">物語</button></p></div>`}).join('')}`;
  else if(T==='s'){const t=SHT[a],r=SIS.rec(a);h=`<div class="tnm"><h3>${b.n.replace(/([ァ-ヶ])/,"<br>$1")}</h3><p>力も、刀も、神器も、だれでも同じ。<br><b>うでだけの勝負</b></p></div><div class="tgp"><i>師匠が<br>貸す</i>${TEA.pic(t.jg.map(j=>[j,0,0]))}</div><div class="tem">${SIS.lines(a).map((x,i)=>`<p class="${r.m&(1<<i)?'on':''}"><i>${r.m&(1<<i)?'★':'☆'}</i><span>${x}</span>${i>1?'<em>印</em>':''}</p>`).join('')}</div><p class="lead">${r.m&4?`<b class="shs sm">${t.n}</b>　`:''}${r.t?`自己記録　<b>${r.t.toFixed(1)}秒</b>`:'いまの装備は、使わない。ほうびは、印だけ。'}</p><p class="lead">${SIS.all()?'<b class="shs sm al">師匠超え</b>　':''}星　<b>${SIS.sum()}</b> / 18</p><div class="row stk">${a===5&&KEI.can('tri')?'<button class="txt" id="te3">三連の稽古</button>':''}<button class="pri" id="te2">試練に挑む</button></div>`}
  else{const mx=Math.min(5,S.clear[a]||1),d=TEA.d=RB.td(a,TEA.w),r=RB.rec(a,d),G=GOKU[a],me=TEA.gear(),q=['討つ',G[0],'ひと傷も受けずに勝つ'];h=`<div class="tnm"><h3>${b.n.replace(/([ァ-ヶ])/,"<br>$1")}</h3><p><b>そのまま</b>神器の技・覚醒の技・合体技<br><b>ひかえめ</b>覚醒の強さ<br><b>そろえる</b>レベル・刃・特性・秘宝・重ね</p></div>${mx>1?`<div class="tdg"><button data-d="-1" ${d<2?'disabled':''} aria-label="危険度を下げる">−</button><b>危険度 ${d}</b><button data-d="1" ${d>=mx?'disabled':''} aria-label="危険度を上げる">＋</button></div>`:''}<div class="tgp"><i>いまの<br>装備</i>${TEA.pic(me)||'<span><b>神器なし</b></span>'}<button class="txt" id="teq">変える</button></div><div class="tem">${q.map((x,i)=>`<p class="${r.m&(1<<i)?'on':''}"><i>${r.m&(1<<i)?'★':'☆'}</i><span>${x}</span></p>`).join('')}</div>${r.t?`<div class="tgp rec"><i>自己記録<b>${r.t.toFixed(1)}秒</b></i>${r.e?TEA.pic(r.e):'<span><small>この記録の装備は、残っていない</small></span>'}</div>`:'<p class="lead">ほうびは無い。負けても、なにも減らない。</p>'}<div class="row stk"><button class="pri" id="te1">手合わせする</button></div>`}
  bx.innerHTML=top+(T==='r'?'':faces)+h;const re=()=>TEA.draw(o,L);
  bx.querySelectorAll('[data-tb]').forEach(e=>e.onclick=()=>{sfx('ui');TEA.tab=e.dataset.tb;re()});bx.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{sfx('ui');TEA.a=+e.dataset.a;re()});bx.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{sfx('ui');TEA.w=clamp(TEA.d+ +e.dataset.d,1,5);re()});
  bx.querySelectorAll('[data-r]').forEach(e=>e.onclick=()=>{o.hidden=true;RD.go(+e.dataset.r)});bx.querySelectorAll('[data-v]').forEach(e=>e.onclick=()=>{const i=+e.dataset.v,md=mood;o.hidden=true;KADO.open(i,()=>{mood=md;TEA.pop('r')},RD.rec(i).sp,1)});
  if($('#te1'))$('#te1').onclick=()=>{o.hidden=true;RB.te(TEA.a,TEA.d)};if($('#te2'))$('#te2').onclick=()=>{o.hidden=true;SIS.go(TEA.a)};if($('#te3'))$('#te3').onclick=()=>{o.hidden=true;KEI.run('tri',()=>{home();TEA.pop('s',5)},1,{back:'もどる'})};if($('#teq'))$('#teq').onclick=()=>{o.hidden=true;home('eq')}},
};
