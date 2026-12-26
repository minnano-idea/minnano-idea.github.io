'use strict';
/* ===== 戦果の画面（第6版）=====
   勝った時は「討伐 → 今回の見せ場を1つ → いちばん大事な報酬を1つ → つぎの行動」の順だけを見せる。
     ・見せ場（SR.hero）は、その戦いの記録（TG.pick）から選ぶ。言葉も数も、記録のまま
     ・報酬（SR.rw）は、神器 → 秘宝 → 見抜いた1本 → 太刀筋 → 欠片 → いい装備 → レベル → 福玉、の順に、1つ
     ・のこりは全部「戦果の詳細」（SR.det）。この画面を開く前に、もう記録に入っている（詳細を開かなくても、消えない）
   負けた時（SR.lz）は、負けたわけを1つ、次に試すことを1つ。
   再戦では、装備を勝手に替えない。替えるのは「○○に替えて再戦」を押した時だけで、ボタンに書いた通りに替わる（MQ の変更計画） */
const SR={
 im:x=>`<img src="${x}" alt="">`,
 // --- 今回の見せ場 {b 大きく, s 小さく} ---
 hero(r,win,nt){const s=r.tg||TG.snap(r),L=TG.pick(r,win,9),h=L.find(x=>x.q!=='mi'&&x.b),f=win&&s.fin&&s.fin!=='w:dash'?TG.by(s.fin).replace(/[「」]/g,''):'',tm=r.boss&&s.t>0?`${s.t.toFixed(1)}秒`:'';
  if(!h)return win&&tm&&!nt?{b:`主を、${tm}で討った。`,s:f?`とどめは、${f}`:''}:null;return{q:h.q,b:h.b,s:h.c||(f&&h.q!=='fin'?`とどめは、${f}`:win&&h.q!=='t'&&!nt?tm:'')}}, // nt＝秒は、すぐ下に大きく出る（試練・手合わせ）
 hs:h=>h?`<div class="srh"><b class="${(n=>n>15?'z4':n>12?'z3':n>9?'z2':'')(h.b.length)}">${SR.bk(h.b)}</b>${h.s?`<small>${h.s}</small>`:''}</div>`:'',
 bk:t=>/</.test(t)?t:(t.match(/[^、]+、?/g)||[t]).map(x=>`<u>${x}</u>`).join(''), // 「、」の所で折る（言葉の途中で折らない）
 one:(r,win)=>SR.hs(SR.hero(r,win)),
 // --- いちばん大事な報酬。{im 絵, dm 影にする, s 小さな見出し, t 名前, n 増えた数, m 全体, bar 0〜1, p ひとこと, x 押す所} ---
 fr(j,add,o){const n=S.frag[j]||0;return Object.assign({im:iicon({j}),dm:!S.jdex[j],t:`${sn(j)}の欠片`,n:add>0?`＋${add}`:'',m:`${Math.min(FRAG,n)}/${FRAG}`,bar:Math.min(1,n/FRAG),x:n>=FRAG?`<button data-ex="${j}">本物にする</button>`:''},o)},
 rw(r,win){const b=B[r.area],J0=r.nj.slice().sort((x,y)=>(y.j===r.aim0)-(x.j===r.aim0)||(S.jdex[x.j]||0)-(S.jdex[y.j]||0))[0],LT=r.loot.slice().sort((x,y)=>y.r-x.r)[0],nm=i=>i.j?sn(i.j):iname(i);
  if(J0){const x=HU.cb(J0.j)[0],ok=x&&hvJ(x.o);return{im:iicon(J0),s:(S.jdex[J0.j]||0)>1?'神器 ふたたび':'神器を、手に入れた',t:sn(J0.j),p:x?ok?`合体技「${x.c.n}」が、組める`:'':'',x:ok?`<button data-hc="${x.c.k}">組む</button>`:'',big:1}}
  if(r.hhG)return{im:`art/z${r.hhG.i}.webp`,s:r.hhG.n>=3?'秘宝が3つそろい、超になった':'主の秘宝を、手に入れた',t:HH[r.hhG.i].n,big:1};
  if(win&&r.miD)return{im:'art/i17.webp',s:'主の技を、見抜いた！',t:'神器を1つ、えらべる',p:'えらんだ神器は、1回の狩りで必ず出る',x:'<button data-mi>えらぶ</button>'};
  if(r.sqN&&S.sq){const k=KY.sea()&&KY.sea().k;if(k!=null)return{im:KY.pic(k),s:'催しの太刀筋を、手に入れた',t:KY.TS[k].n}}
  if(win&&HU.on(r)&&!HU.got(r)){const j=r.aim0,q=KR.need(j),n=Math.min(FRAG,S.frag[j]||0)-Math.min(FRAG,r.fr0||0);if(b.j===j||q===1||!r.frag)return SR.fr(j,n,{s:'狙っている神器',p:q===1?'つぎの狩りで、必ず出る':`あと${q}回の狩りで、必ず出る`})}
  if(win&&r.frag&&!r.ev&&!r.fs)return SR.fr(b.j,r.frag);
  if(LT&&LT.r>=3)return{im:iicon(LT),s:RAR[LT.r].n+'の装備',t:nm(LT)};
  if(LV()>r.lv0)return{im:'art/h3.webp',s:'レベルが上がった',t:`レベル ${LV()}`,n:`＋${LV()-r.lv0}`};
  if(r.gy>0)return{im:'art/k0.webp',s:'福玉',t:'',n:`＋${r.gy}`};
  return LT?{im:iicon(LT),s:RAR[LT.r].n+'の装備',t:nm(LT)}:null},
 rb:w=>w?`<div class="srw ${w.big?'rwt':''}"><img src="${w.im}" class="${w.dm?'dm':''}" alt=""><div>${w.s?`<small>${w.s}</small>`:''}<p><b>${w.t}</b>${w.n?`<em>${w.n}</em>`:''}${w.m?`<span>${w.m}</span>`:''}</p>${w.bar!=null?`<i class="bar"><u style="width:${w.bar*100}%"></u></i>`:''}${w.p?`<small>${w.p}</small>`:''}</div>${w.x||''}</div>`:'',
 // --- 戦果の詳細：のこり全部 ---
 dl(r){const L=[];if(r.loot.length)L.push(`装備 ${r.loot.length}`);if(LV()>r.lv0)L.push(`レベル ${LV()}`);if(r.gy>0)L.push(`福玉 +${r.gy}`);return`<button id="rdt" class="srd"><span>戦果の詳細</span><small>${L.join('・')}</small><i class="ar"></i></button>`},
 det(r,win,re){const b=B[r.area],s=r.tg||TG.snap(r),h=SR.hero(r,win),T=TG.pick(r,win,9).filter(x=>x.q!=='mi'&&x.b&&(!h||x.b!==h.b)),LT=r.loot.slice().sort((x,y)=>y.r-x.r),x=[],aim=HU.on(r)?r.aim0:null;
  const FR=[...new Set([...(win&&r.frag&&!r.ev&&!r.fs?[b.j]:[]),...(aim&&!HU.got(r)?[aim]:[])])].map(j=>SR.fr(j,j===b.j?r.frag:Math.min(FRAG,S.frag[j]||0)-Math.min(FRAG,r.fr0||0)));
  if(r.sk)x.push('「探しもの」の極装備が見つかった');if(r.sold)x.push(`自動で売った装備 ${r.sold}個`);if(r.ev)x.push(`${EV.n}　${EV.tiers[r.evt].n}`);if(r.fs)x.push(`節 ${r.fs.id}　${win?'★'.repeat(r.fst||1)+'☆'.repeat(3-(r.fst||1)):'越えられなかった'}`);if(r.hhG&&hhRv())x.push(`秘宝が出る確率 ${pct(r.hhG.r)}`);
  const cb=aim&&HU.cb(aim)[0],up=gainReady(),o=pop(`<h2 class="ph">戦果の詳細</h2>${r.boss&&s.t>0?`<p class="sdt">討伐まで <b>${s.t.toFixed(1)}秒</b>　連斬 <b>${s.mc||0}</b>　受けた傷 <b>${s.h}回</b></p>`:`<p class="sdt">連斬 <b>${s.mc||0}</b></p>`}
  ${T.length?`<ul class="sdu">${T.map(q=>`<li>${q.b}${q.c?`<small>${q.c}</small>`:''}</li>`).join('')}</ul>`:''}
  <div class="rlv"><span>レベル <b>${LV()}</b>${LV()>r.lv0?`<em>${LV()-r.lv0}つ上がった</em>`:''}${r.gy>0?`<em class="gyp">福玉 +${r.gy}</em>`:''}</span><div class="bar"><i style="width:${xpP()}%"></i></div></div>
  ${FR.map(SR.rb).join('')}${cb?`<p class="sdt">「${sn(aim)}」と「${sn(cb.o)}」で、合体技「<b>${cb.c.n}</b>」</p>`:''}${r.sqG||''}
  <h3>手に入れた装備</h3><div class="loot">${LT.map(i=>`<div class="op">${card(i)}</div>`).join('')||'<p>なし</p>'}</div>${x.map(t=>`<p class="sdt">${t}</p>`).join('')}
  ${up?`<div class="row"><button id="sup">装備を整える<small>${kpT(up.A,up.B)||'強くなる'}</small></button></div>`:''}`);o.firstChild.classList.add('sdf');
  tsBind(o);SR.bind(o,re);if($('#sup'))$('#sup').onclick=()=>{sfx('ui');MQ.strong(re)};o.querySelectorAll('.it').forEach(e=>e.onclick=()=>detail(S.inv.find(i=>i.id==e.dataset.id)))},
 // 欠片を本物に・合体技を組む・見抜いた1本をえらぶ
 bind(o,re){exB(o,()=>{$('#dt').hidden=true;re()});o.querySelectorAll('[data-hc]').forEach(e=>e.onclick=()=>{const c=CB.find(c=>c.k===e.dataset.hc);sfx('ui');kitAsk(c,()=>DM.go([JP(c.a),JP(c.b)],c,()=>{show('result');re()}))});o.querySelectorAll('[data-mi]').forEach(e=>e.onclick=()=>{sfx('ui');dxT='j';home('dex')})},
 // --- 画面 ---
 win:o=>`<div class="sen" style="--g:url(art/g${o.g}.webp)"><img class="srb" src="art/b${o.b}.webp" alt=""><header><h1 class="${o.sm?'sm':o.h.length>6?'h8':o.h.length>3?'h6':''}">${o.h}</h1><p>${o.s}</p></header>${SR.hs(o.hero)}${o.rh||SR.rb(o.rw)}${o.d||''}<div class="gos sra">${o.acts}</div></div>`,
 lz:o=>`<div class="sen los" style="--g:url(art/g${o.g}.webp)"><header class="srl"><img src="art/b${o.b}.webp" alt=""><div><small>${o.s}</small><h1>${o.h}</h1>${o.p?`<p>${o.p}</p>`:''}</div></header>
  <section class="src"><small>負けたわけ</small><p>${o.W.t}</p>${o.W.x||''}</section><section class="src nxd"><small>次に試すこと</small><p>${o.n}</p>${o.nb||''}</section>${o.d||''}<div class="gos sra">${o.acts}</div></div>`,
 cta:(id,t,s,e)=>`<button id="${id}" class="cta"><b>${t}</b>${s?`<span>${s}</span>`:''}${e?`<em>${e}</em>`:''}</button>`,
 row:L=>`<div class="row">${L.filter(Boolean).map(x=>typeof x==='string'?x:`<button id="${x[0]}" class="txt">${x[1]}</button>`).join('')}</div>`,
 left:(r,win)=>{const h=TG.pick(r,win,9).find(x=>x.q==='left');return h?h.b:''},
 // 残りの特性だけ、自動で覚える（装備は、さわらない）
 tal(){const t=tp();if(t>0){autoTal();if(tp()<t){save();setTimeout(()=>note(`特性を ${t-tp()}つ、自動で覚えた`),60)}}},
 // 鍛える（鋼）までふくめて、いちばん強くした時の計画と、その時の押す力。mk＝見せて替える
 best(a,d,keep){const P=MQ.plan(0,a,d),ok=MQ.ok(P)?Object.assign(P,{keep}):null,v=kmTry(a,d,()=>{if(ok){S.eq={...P.eqB};S.tal={...P.talB}}forgeAll()});return{P:ok,v,t:ok?ok.ch.length>1?`${[...new Set(ok.ch.map(MQ.kn))].join('・')}を替える`:MQ.tx(ok).join('<br>'):'鋼で、装備を鍛える'}},
 bestGo(Q,f,bt){const go=()=>{forgeAll();sfx('forge');f()};if(!Q.P)return go();if(Q.P.ch.length<2&&!Q.P.held.length&&MQ.go(Q.P))return go();MQ.sheet(Q.P,go,bt)},

 /* 狩りの戦果（勝ち、または、記録に残らない退却） */
 page(r,win,RV,re){const sp=!!(r.ev||r.fs),b=B[r.area],un=win&&r.nw,G2=win&&ch2()&&!S.c2&&r.area<6&&!sp,
   R1=win&&!un&&!sp&&S.rv&&rvO(...S.rv)&&(KR.on(...S.rv)?KR.rdy():rvRdy())?S.rv:null,PV=win&&r.aim0&&S.aim!==r.aim0?YK.of(r.aim0):null,
   HN=win&&HU.on(r)&&!(PV&&!HU.got(r)&&(S.clear[PV.a]||0)>=PV.d),/* 約束の相手をもう倒していて、自分で狙ってもいないなら、もう一度狩らせない */HK=HN&&!HU.got(r)&&!un&&!G2,
   KT=win&&!R1&&!G2&&!sp&&r.area<6?KADO.nx():0,nx=R1?{a:R1[0],d:R1[1]}:nextStep(r.area),fw0=win&&!sp&&!!nx,fwd=fw0&&!G2&&!KT,
   P0=fw0&&!R1&&!SIM?MQ.plan(0,nx.a,nx.d):null,P=P0&&MQ.ok(P0)&&!P0.lost.length&&!P0.held.length?P0:null;
  const again=()=>SR.page(r,win,RV,1),ag=()=>{if(r.first&&!win&&r.boss){S.area=0;S.dg=1;GOQ={bf:1,bo:Object.keys(r.boon||{}),u:0};start(0,1);return}if(r.fs){fuGo(win&&FU[r.fi+1]?r.fi+1:r.fi);return}if(r.ev){evGo(r.evt);return}S.area=r.area;S.dg=r.dg;SR.tal();start(r.area,r.dg)},
   to=()=>{const go=()=>{SR.tal();RB.go(nx.a,nx.d)};if(!P)return go();if(MQ.go(P))return go();const q=MQ.plan(0,nx.a,nx.d);MQ.ok(q)?MQ.sheet(q,go,'替えて行く','装備が変わっていたので、見直した'):go()};
  if(win){if(KT&&un){S.area=KADO.ti(KT).a;S.dg=1;save()}else if(fwd&&un){S.area=nx.a;S.dg=nx.d;save()}
   // リベンジ：いまの装備で挑む／1か所だけ替えて挑む。どちらも、押す前に中身が分かる
   let sg=null;if(R1){const own=KR.on(...R1)&&!KR.L(R1[0]).some(j=>KR.worn(j))&&KR.L(R1[0]).find(j=>KR.has(j)),nj=r.nj.map(i=>i.j).find(j=>KR.on(...R1)&&KR.L(R1[0]).includes(j)&&KR.has(j)&&!KR.worn(j));sg=nj||own?MQ.sgJ(...R1,nj||own):MQ.sg(...R1)||(q=>MQ.ok(q)&&q.A.v<1.5&&q.B.v>q.A.v*1.04?q:null)(MQ.plan(0,...R1))}
   const ti=fwd&&nx&&!R1?kmTag(nx.a,nx.d,P?P.B.v:kmNow(nx.a,nx.d)):null,tw=nx&&KADO.tw(nx.a,nx.d),q=HK?KR.need(r.aim0):0,hk=HK?`「${sn(r.aim0)}」　${q===1?'つぎで、必ず出る':`あと${q}回で、必ず出る`}`:'',H2=HK&&!R1&&(fwd||KT||G2),/* 狙っている神器があと少しの時：「次へ」のすぐ下に、もう一度狩るを、回数つきで */
    act=G2?SR.cta('r1','門の奥へ','第二章「神の庭」が、ひらいた'):KT?SR.cta('r1','次へ',`${KADO.nm(KT)}「${KADO.ti(KT).n}」`):R1?`<p class="srv"><img src="art/b${R1[0]}.webp" alt=""><span><small>リベンジ　${dn(R1[1])}</small><b>${B[R1[0]].n}</b></span><em>前は、あと ${rvO(...R1).best}%</em></p>${SR.cta('r1','今の装備で再戦')}${MQ.card(sg)}`
     :fwd?SR.cta('r1','次へ',`${un?'<u>ひらいた</u>　':''}${A[nx.a].n}${nx.d>1?'　'+dn(nx.d):''}${tw?`「${tw.n}」`:''}${ti&&ti[0]!=='余裕'?'　'+ti[1]:''}`,P?`${[...new Set(P.ch.map(MQ.kn))].join('・')}を、強い品に替えて行く`:''):HK?SR.cta('r1','もう一度狩る',hk):SR.cta('r1',r.fs&&FU[r.fi+1]?'次の節へ':'もう一度',r.fs?`節 ${FU[r.fi+1]?FU[r.fi+1].id:r.fs.id}`:r.ev?`${EV.n}・${EV.tiers[r.evt].n}`:'');
   $('#rs').innerHTML=SR.win({g:r.area,b:r.area,h:RV?'リベンジ達成':'討伐',s:`${b.n}${r.dg>1?`<i>${dn(r.dg)}</i>`:''}${RV?`<i>${RV.n+1}度目の挑戦</i>`:''}`,hero:SR.hero(r,win),rw:SR.rw(r,win),d:SR.dl(r),acts:act+(H2?`<button id="ra" class="rsg"><b>もう一度狩る</b><small>${hk}</small></button>`:'')+(S.hg&&hvJ(S.hg)&&J[S.hg]?`<button id="rhg" class="rsg"><b>神器合戦へもどる</b><small>「${sn(S.hg)}」を連れて</small></button>`:'')+SR.row([!H2&&(KT||R1||fwd||G2)&&['ra','もう一度'],['r3','出陣画面へ']])});
   MQ.bind($('#rs'),sg,()=>RB.go(...R1))}
  else{const W=KR.why(r),n=r.area>5&&calc().gm<1?nStep():null;$('#rs').innerHTML=SR.lz({g:r.area,b:r.area,s:'退却',h:r.boss?`あと <b>${Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100))}%</b>`:'主まで、届かず',W,n:n?n.t:W.n||W.s,nb:n&&n.f?`<button id="nsb">${n.b}</button>`:'',d:SR.dl(r),acts:SR.cta('r1',r.first&&r.boss?'もう一度、主に挑む':'今の装備で再戦',r.first&&r.boss?'主の前から、すぐ始まる':r.fs?`節 ${r.fs.id}`:'')+SR.row([['r2','装備'],['r3','出陣画面へ']])});if($('#nsb'))$('#nsb').onclick=()=>n.f()}
  show('result');if(!re){if(r.sqN)sfx('jingi');if(win)sfx('lv')}
  // 主を倒したあとの、師匠の声と会得は、つぎのボタンを押してから
  if(win&&!SIM&&!sp&&r.area!==5&&r.area!==11&&stQ())$('#rs').addEventListener('click',e=>{const b=e.target.closest('.gos button');if(!b||!stQ())return;e.stopPropagation();e.preventDefault();sfx('ui');stGo(()=>{show('result');b.click()})},{capture:true,signal:stS()});
  if(!re&&win&&!TM2()&&!S.tq2&&!P&&gainReady())setTimeout(()=>{if(scr==='result'&&!S.tq2&&$('#dt').hidden){S.tq2=1;S.tq1=1;save();eqTip()}},1800);
  $('#r1').onclick=()=>{sfx('ui');G2?tale():KT?KADO.pop(KT):R1?(SR.tal(),RB.go(...R1)):fwd?to():ag()};if($('#ra'))$('#ra').onclick=()=>{sfx('ui');ag()};if($('#r2'))$('#r2').onclick=()=>home('eq');$('#r3').onclick=()=>home();
  if($('#rhg'))$('#rhg').onclick=()=>{delete S.hg;save();location.href='gassen.html'+(TM?'?test':'')};$('#rdt').onclick=()=>{sfx('ui');SR.det(r,win,again)};SR.bind($('#rs'),again)},

 /* 今週の大物・今月の主の戦果。o＝{h,s,rh/rw 報酬, nx 次の段(-1なら無い), nt [大きく,小さく], go(t), t, pg もどる画面, pn その名前} */
 big(r,win,RV,o){const again=()=>SR.big(r,win,RV,Object.assign(o,{re:1}));
  $('#rs').innerHTML=win?SR.win({g:r.area,b:bKey(r),h:RV?'リベンジ達成':o.h,s:o.s,hero:SR.hero(r,win),rh:o.rh,rw:o.rw||SR.rw(r,win),d:SR.dl(r),acts:(o.nx>=0?SR.cta('r1','次へ',o.nt[0],o.nt[1]):SR.cta('r1',o.pn+'へ'))+SR.row([['ra','もう一度'],['r3',o.nx>=0?o.pn+'へ':'出陣画面へ']])})
   :(W=>SR.lz({g:r.area,b:bKey(r),s:o.s,h:r.boss?`あと <b>${Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100))}%</b>`:'主まで、届かず',W,n:W.n||W.s,d:SR.dl(r),acts:SR.cta('r1','今の装備で再戦')+SR.row([['r2','装備'],['r3',o.pn+'へ']])}))(KR.why(r));
  show('result');if(win&&!o.re){sfx('lv');if(r.sqN||o.jg)sfx('jingi')}tsBind($('#rs'));const pg=()=>{home();o.pg()};
  $('#r1').onclick=()=>{sfx('ui');!win?o.go(o.t,1):o.nx>=0?o.go(o.nx):pg()};if($('#ra'))$('#ra').onclick=()=>{sfx('ui');o.go(o.t,1)};if($('#r2'))$('#r2').onclick=()=>home('eq');$('#r3').onclick=()=>o.nx>=0||!win?pg():home();$('#rdt').onclick=()=>{sfx('ui');SR.det(r,win,again)};SR.bind($('#rs'),again)},
 /* ===== 負けた画面 =====
    わけを1つ（t・x）、次に試すことを1つ。押す所の主役（M）は、その「試すこと」と同じ物にする：
      着ければよく効く神器を持っている → それに替えて再戦　／　何度やっても近づけない → 効く神器を狩りに行く
      選んだ物を替えると、はっきり強い → 替えて再戦　／　拾った装備と鋼で、1割より強くなれる → 整えて再戦
      それ以外 → いまの装備のまま再戦（試すのは、戦い方）
    のこりの手は「ほかの手」。主役が何であっても「今の装備で再戦」は、すぐ押せる */
 // 負けたわけ。第二章・大物・危険度6から先の力くらべは、押した力の数で言う（画面のほかの所と、かならず同じ勝ち方を言う）
 why(r,v){const W=KR.why(r);if(KR.on(r.area,r.dg)&&r.dg<6&&!r.om||W.k!=='km')return W;const k=Math.floor((r.kmB||0)*100),n=(r.kmI||{}).km&&v<KMTH&&kmPn(v)>r.kmI.pn?kmPn(v):0;
  return{k:'km',t:'<u>力くらべで、</u><u><b>押し負けた</b></u>',x:`<div class="kmp"><span>カイ</span><b>${k}</b><span>${k<100?'＜':'…'}　主</span><b>100</b></div>`,s:n?`主が大技のあとに休むと、腹が光る。腹を <b>${n}回</b> 貫けば、押し返せる`:kmWin(r.kmB||0,(r.kmF||{}).f)&&(r.kmR||0)<2.3?'もっと<b>速く、何度も</b>弾こう':kmLack(r.area,r.dg)}},
 // 第二章・大物の「強くなる手」（上から、効く順）
 ways(r,v){const a=r.area,d=r.dg,H=[],w=weakOf(a,d),ns=a>5&&calc().gm<1?nStep():null,hu=rvHunt(a,d),ar=x=>{const q=x/Math.max(.01,v);return q<1.095?q.toFixed(2):q<10?q.toFixed(1):Math.round(q)};
  const hv=hu?kmWith(a,d,hu.j):0,mk=hu&&hu.q.boss&&hu.fr>=FRAG;
  if(mk)H.push({o:1.4,big:1,im:iicon({j:hu.j}),t:`「${sn(hu.j)}」を、本物にする`,s:`押す力 ${ar(hv)}倍`,f:re=>{if((S.frag[hu.j]||0)<FRAG)return;S.frag[hu.j]-=FRAG;const it=makeItem(S.lv,4,{j:hu.j});S.inv.push(it);gotJ(hu.j);save();re();jingi(it)}});
  else if(hu)H.push({o:hu.sure?1.5:7,big:hu.sure&&hv>=KMTH,im:iicon({j:hu.j}),t:`「${sn(hu.j)}」を、取りに行く`,s:`押す力 ${ar(hv)}倍　${hu.sure?'必ず出る':hu.q.boss?`欠片 ${hu.fr}/${FRAG}`:A[hu.q.a].n}`,f:()=>{S.aim=hu.j;S.area=hu.q.a;S.dg=hu.dg;save();home()}});
  {const m=moHas()&&!(r.om&&r.om.mo)&&moCur();if(m&&JEL[m.j]===w&&!hvJ(m.j)){const t=moGet(m);H.push({o:5,im:iicon({j:m.j}),t:`「${sn(m.j)}」を、取りに行く`,s:`今月の主が、必ず落とす`,f:()=>{home();moPop()}})}}
  if(ns&&ns.f)H.push({o:6,im:'art/i17.webp',t:'神格を上げる',s:`神への傷　いま ${Math.round(calc().gm*100)}%`,f:ns.f});
  if(gOn()&&(S.gy||0)>=GC1)H.push({o:8,im:'art/k0.webp',t:'福引で、新しい神器',s:`福玉 ${S.gy.toLocaleString()}`,f:()=>home('ga')});
  {const q=prevSt(a,d);if(q)H.push({o:7.5,im:`art/b${q.a}.webp`,t:`${A[q.a].n}で、装備を集める`,s:dn(q.d),f:()=>rvGo(q.a,q.d)})}
  return H.sort((x,y)=>x.o-y.o)},
 lose(r){const a=r.area,d=r.dg,om=r.om,o=(S.rvl||{})[rvK(a,d)]||{n:1,left:100},b=B[bKey(r)],boss=!!r.boss,K1=KR.on(a,d)&&d<6&&!om,bf=boss&&!om&&RB.ok(a,d),
   go=()=>{SR.tal();om?om.mo?moGo(om.t,1):omGo(om.t,1):RB.go(a,d,K1?!bf:0)},back=()=>{if(om){home();(om.mo?moPop:omPop)();return}S.area=a;S.dg=d;home()};
  const view=()=>{const v=kmNow(a,d),W=SR.why(r,v),own=K1?KR.L(a).filter(j=>KR.has(j)&&!KR.worn(j)):[],C=K1?KR.cand(a):[],worn=K1&&KR.L(a).some(j=>KR.worn(j)),H=K1?[]:SR.ways(r,v),far=boss&&Math.min(o.left,o.best||100)>30,near=boss&&(o.left<=35||K1&&KR.fx(a,d,v)>=1.04),keep=om?1:0,Q=SR.best(a,d,keep),
    ow=own[0]&&!worn?MQ.sgJ(a,d,own[0]):null,HN=K1&&!own.length&&C.length&&(o.n>=3&&far||!near&&!worn),sg=ow||HN?ow:MQ.sg(a,d),tip=W.n||W.s;if(sg)sg.keep=keep;
   // 主役を1つ
   let M,t;if(sg){M={h:MQ.card(sg,{pri:1})};t=ow?`<u>「<b>${sn(own[0])}</b>」が、</u><u>この主によく効く。</u><small>${EKI[own[0]].t}</small>`:`<u>選んだ装備を替えると、</u><u>押す力が <b>${(sg.B.v/Math.max(.01,sg.v0||v)).toFixed(1)}倍</b></u>`}
   else if(HN){const j=C[0],q=KR.need(j);M={h:SR.cta('r1',`「${sn(j)}」を狩りに行く`,`${A[where(j).a].n}　${q===1?'1回で、必ず出る':`あと${q}回で、必ず出る`}`),f:()=>KR.go(j)};t=`<u>この主に、よく効く</u><u>「<b>${sn(j)}</b>」を手に入れる。</u><small>${EKI[j].t}</small>`}
   else if(H[0]&&H[0].big&&(v<KMTH||o.n>=3&&far)){const h=H[0];M={h:SR.cta('r1',h.t,h.s),f:()=>h.f(view)};t='<u>この主の弱点の神器で、</u><u><b>押す力</b>を上げる</u>'}
   else if(Q.v>v*1.1){M={h:SR.cta('r1','装備を整えて再戦',Q.t),f:()=>SR.bestGo(Q,go,'整えて再戦')};t=`<u>拾った装備と鋼で、</u><u>押す力が <b>${(Q.v/Math.max(.01,v)).toFixed(1)}倍</b> になる</u>`}
   else{M={re:1,h:SR.cta('r1','今の装備で再戦',bf?'主の前から、すぐ始まる':''),f:go};t=tip}
   const kei=M.re&&W.k==='mk'&&KEI.can('dodge');
   $('#rs').innerHTML=SR.lz({g:a,b:bKey(r),s:`${om?omTt(om)+'　':''}${b.n}　<u>${o.n}度目の負け</u>`,h:boss?`あと <b>${o.left}%</b>`:'主まで、届かず',p:SR.left(r,false)||(boss&&o.left<=35?'あと少しだった。':''),W,n:t,nb:kei?'<button id="rkk">見切りを、稽古する</button>':'',d:`<button id="rmo" class="srd"><span>ほかの手</span><small>${M.re?'神器・装備':'戦い方・神器'}</small><i class="ar"></i></button>${r.loot.length||LV()>r.lv0?SR.dl(r):''}`,
    acts:M.h+(M.re?'':`<button id="r0" class="rsg"><b>今の装備で再戦</b>${bf?'<small>主の前から、すぐ始まる</small>':''}</button>`)+SR.row([['r2','装備'],['r3',om?om.mo?'今月の主へ':'大物の画面へ':'出陣画面へ']])});
   if(sg)MQ.bind($('#rs'),sg,go);else $('#r1').onclick=()=>{sfx('ui');M.f()};if($('#r0'))$('#r0').onclick=()=>{sfx('ui');go()};if($('#rkk'))$('#rkk').onclick=()=>{sfx('ui');KEI.run('dodge',()=>{show('result')},1)};
   $('#r2').onclick=()=>{if(!om){S.area=a;S.dg=d}home('eq')};$('#r3').onclick=back;if($('#rdt'))$('#rdt').onclick=()=>{sfx('ui');SR.det(r,false,view)};$('#rmo').onclick=()=>{sfx('ui');SR.more(r,{W,own,C,H,Q,v,go,view,keep,sg})}};
  view()},
 // ほかの手：戦い方・効く神器・強くなる手
 more(r,o){const a=r.area,d=r.dg,W=o.W,kei=W.k==='mk'&&KEI.can('dodge'),y=KR.on(a,d)&&YK.main()&&YK.main().v.a!==a?YK.line(-1,'lz'):'',K=[...o.own.slice(0,3).map(j=>KR.card(j,{own:1})),...o.C.slice(0,4).map(j=>KR.card(j))],
   p=pop(`<h2 class="ph">ほかの手</h2><section class="src"><small>戦い方</small><p>${W.s}</p>${W.n?`<p>${W.n}</p>`:''}${kei?'<button id="mkk">見切りを、稽古する</button>':''}</section>
   ${o.Q.v>o.v*1.02?`<div class="sda"><button class="sdr" id="mup"><img src="art/i8.webp" alt=""><span><b>装備を整えて再戦</b><small>${o.Q.t}</small></span><i class="ar"></i></button></div>`:''}
   ${K.length?`<h3>${B[bKey(r)].n}に、よく効く神器</h3><div class="krl">${K.join('')}</div>`:''}${y}
   ${o.H.length?`<h3>強くなる手</h3><div class="sda">${o.H.map((h,i)=>`<button class="sdr" data-h="${i}"><img src="${h.im}" alt=""><span><b>${h.t}</b><small>${h.s}</small></span><i class="ar"></i></button>`).join('')}</div>`:''}`);p.firstChild.classList.add('sdf');YK.bind(p);
  const cl=f=>()=>{sfx('ui');p.hidden=true;f()};if($('#mkk'))$('#mkk').onclick=cl(()=>KEI.run('dodge',()=>{show('result')},1));if($('#mup'))$('#mup').onclick=cl(()=>SR.bestGo(o.Q,o.go,'整えて再戦'));
  p.querySelectorAll('[data-h]').forEach(e=>e.onclick=cl(()=>o.H[+e.dataset.h].f(o.view)));p.querySelectorAll('[data-kr]').forEach(e=>e.onclick=cl(()=>{const j=e.dataset.kr;if(!KR.has(j))return KR.go(j);MQ.sheet(Object.assign(MQ.sgJ(a,d,j),{keep:o.keep}),o.go,'替えて再戦')}))},

 /* 門の錠（第一章のおわりの試練） */
 kd(r,win){const i=r.kd,t=TRI[i-1],n=KADO.nx(),again=()=>SR.kd(r,win),AD=i===5&&win?(HB.triSay(r)||{}).t||'':'',tr=/tri/.test(KEI.rb(r)),go=()=>{SR.tal();KADO.go(i,!!r.boss)};
  if(win){$('#rs').innerHTML=SR.win({g:t.a,b:t.a,h:`${KADO.nm(i)}が、外れた`,sm:1,s:`「${t.n}」`,hero:SR.hero(r,true),rh:`<div class="srw kd"><div><small>門の錠</small><p>${KADO.locks(KADO.jo())}</p></div>${r.gy>0?`<div><small>福玉</small><p><em>＋${r.gy}</em></p></div>`:''}</div>${AD?`<p class="srn"><b>三連</b>　${AD}</p>`:''}`,d:SR.dl(r),acts:SR.cta('r1',n?'次へ':'門の奥へ',n?`${KADO.nm(n)}「${KADO.ti(n).n}」`:'第二章「神の庭」が、ひらいた')+SR.row([AD&&tr&&['r4','三連の稽古'],['r3','出陣画面へ']])});$('#r1').onclick=()=>{sfx('ui');n?KADO.pop(n):tale()}}
  else{const W=KR.why(r),v=kmNow(),Q=SR.best(S.area,S.dg,1),up=Q.v>v*1.1,k=i===5&&tr?'tri':W.k==='mk'&&KEI.can('dodge')?'dodge':'';
   $('#rs').innerHTML=SR.lz({g:t.a,b:t.a,s:`${KADO.nm(i)}　「${t.n}」`,h:`あと <b>${r.boss?Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100)):100}%</b>`,p:'負けるほど、門の光が強くなる',W,n:up?'拾った装備と鋼で、もっと強くなれる':W.n||W.s,nb:!up&&k?`<button id="r4">${k==='tri'?'三連を':'見切りを'}、稽古する</button>`:'',d:SR.dl(r),acts:(up?SR.cta('r1','装備を整えて再戦',Q.t)+`<button id="r0" class="rsg"><b>今の装備で再戦</b></button>`:SR.cta('r1','今の装備で再戦',r.boss?'主の前から、すぐ始まる':''))+SR.row([up&&k&&['r4',k==='tri'?'三連の稽古':'見切りの稽古'],['r2','装備'],['r3','出陣画面へ']])});
   $('#r1').onclick=()=>{sfx('ui');up?SR.bestGo(Q,go,'整えて再戦'):go()};if($('#r0'))$('#r0').onclick=()=>{sfx('ui');go()};if($('#r4'))$('#r4').dataset.k=k}
  if(win&&$('#r4'))$('#r4').dataset.k='tri';show('result');sfx(win?'lv':'hurt');if($('#r2'))$('#r2').onclick=()=>home('eq');$('#r3').onclick=()=>home();$('#rdt').onclick=()=>{sfx('ui');SR.det(r,win,again)};KEI.rg(r,win?again:()=>KADO.go(i,1))},
};
