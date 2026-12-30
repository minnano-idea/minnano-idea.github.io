'use strict';
/* ===== 戦果の画面（第6版）=====
   勝った時は「討伐 → 今回の見せ場を1つ → いちばん大事な報酬を1つ → つぎの行動」の順だけを見せる。
     ・見せ場（SR.hero）は、その戦いの記録（TG.pick）から選ぶ。言葉も数も、記録のまま
     ・報酬（SR.rw）は、神器 → 秘宝 → 見抜いた1本 → 太刀筋 → 欠片 → いい装備 → レベル → 福玉、の順に、1つ
     ・のこりは全部「戦果の詳細」（SR.det）。この画面を開く前に、もう記録に入っている（詳細を開かなくても、消えない）
   負けた時（SR.lz）は、負けたわけを1つ、次に試すことを1つ。
   再戦では、装備を勝手に替えない。替えるのは「○○に替えて再戦」を押した時だけで、ボタンに書いた通りに替わる（MQ の変更計画） */
const ko=n=>n>9?n+'個':n+'つ'; // 数えかた（23つ、とは言わない）
const SR={
 cur:null, // いま出ている戦果：{k 描いた時の装備と固定, f 描き直す関数}（下の SR.sync が使う）
 im:x=>`<img src="${x}" alt="">`,
 // --- 今回の見せ場 {b 大きく, s 小さく} ---
 hero(r,win,nt){const s=r.tg||TG.snap(r),L=TG.pick(r,win,9),h0=L.find(x=>x.q!=='mi'&&x.b),te=h0&&h0.q==='nh'&&L.find(x=>x.q==='te'&&x.v>=84),h=te?{...te,c:'しかも、無傷'}:h0,f=win&&s.fin&&s.fin!=='w:dash'?TG.by(s.fin,s.finN).replace(/[「」]/g,''):'',tm=r.boss&&s.t>0?`${s.t.toFixed(1)}秒`:'';
  if(!h)return win&&tm&&!nt?{b:`主を、${tm}で討った。`,s:f?`とどめは、${f}`:''}:null;return{q:h.q,b:h.b,s:h.c||(f&&h.q!=='fin'?`とどめは、${f}`:win&&h.q!=='t'&&!nt?tm:'')}}, // nt＝秒は、すぐ下に大きく出る（試練・手合わせ）
 hs:h=>h?`<div class="srh"><b class="${(n=>n>15?'z4':n>12?'z3':n>9?'z2':'')(h.b.length)}">${SR.bk(h.b)}</b>${h.s?`<small>${h.s}</small>`:''}</div>`:'',
 bk:t=>/</.test(t)?t:(t.match(/[^、]+、?/g)||[t]).map(x=>`<u>${x}</u>`).join(''), // 「、」の所で折る（言葉の途中で折らない）
 one:(r,win)=>SR.hs(SR.hero(r,win)),
 // --- いちばん大事な報酬。{im 絵, dm 影にする, s 小さな見出し, t 名前, n 増えた数, m 全体, bar 0〜1（m0→m1 欠片の、前と後）, p ひとこと, x 押す所} ---
 fr(j,add,o){const n=Math.min(FRAG,S.frag[j]||0),n0=clamp((S.frag[j]||0)-(add||0),0,n),ok=n>=FRAG,w=Object.assign({im:iicon({j}),dm:!S.jdex[j],t:`${sn(j)}の欠片`,n:add>0?`＋${add}`:'',m:`${n}/${FRAG}`,bar:n/FRAG,m0:n0,m1:n},o);return ok?Object.assign(w,{s0:w.s||'',s:'欠片が、そろった。',x:`<button data-ex="${j}">神器をよみがえらせる</button>`,ful:n0<FRAG?2:1}):w}, // ful＝2 いま、そろった（光が入る演出をする）／1 前から そろっていた
 // この戦いで手に入れた神器のうち、いちばん見せたい1つ（狙っていた物 → 初めての物）
 j0:r=>r.nj.slice().sort((x,y)=>{const q=(r.rbj||[]).slice(-1)[0];return(y.id===q)-(x.id===q)||(y.j===r.aim0)-(x.j===r.aim0)||(S.jdex[x.j]||0)-(S.jdex[y.j]||0)})[0], // いま よみがえらせた物 → 狙っていた物 → 持っている数の少ない物
 /* 狙っている神器の欠片が、この勝ちで15そろい、もう神器になっている戦い（第9版）。受け取りは倒した時に済んでいる。ここは、棒が満ちてからよみがえるまでを見せるだけ
    F＝倒した時に決めた結果（KR.plan）。F.sh＝もう見せた（終わりの形） */
 F:r=>r.frP&&r.frP.it?r.frP:null,
 seen(F){F.sh=1;if(S.pdN){S.pdN=S.pdN.filter(i=>i!==F.it);if(!S.pdN.length)delete S.pdN;save()}},
 frG:F=>({im:iicon({j:F.j}),dm:F.nw,s0:'　',s:'欠片が、そろった。',t:`${sn(F.j)}の欠片`,n:`＋${F.gain}`,m:`${FRAG}/${FRAG}`,bar:1,m0:Math.min(FRAG,F.n0),m1:FRAG,ful:2,au:1}),
 // 手に入ったわけ（KR.plan の答えを、そのまま言葉にする）。欠片がそろう前に ふつうの抽選で出た時に「わけの分からない本体＋残った欠片」に見えないように
 hw(r,it){const F=r.frq&&r.frq[it.id];return F&&!F.why&&F.gain?'欠片より先に、主が落とした':F&&F.why==='yak'?'約束の1本を、手に入れた':F&&F.why==='mi'?'見抜いた1本を、手に入れた':'神器を、手に入れた'},
 // 直接手に入った神器の、欠片の行：減っていないことを書く
 frK:(r,j)=>{const it=r.nj.find(i=>i.j===j),F=it&&r.frq&&r.frq[it.id];return F&&F.why!=='frag'&&F.left>0?{p:`欠片は使っていない。${F.left}個残る`}:null},
 // 戦果の詳細に残す1行：いくつから、いくつ増えて、15個が神器になり、いくつ残ったか
 frD:F=>({im:iicon({j:F.j}),t:`${sn(F.j)}の欠片`,n:`＋${F.gain}`,m:`${F.n0} → ${F.n0+F.gain}`,p:`15個が、神器になった。のこり ${F.left}個`}),
 // この戦いで、いま そろった欠片（主の欠片か、狙っている神器の欠片）。無ければ null
 ff(r){if(SR.F(r))return null;const f=(j,n)=>{if(!(n>0))return null;const w=SR.fr(j,n);return w.ful===2?w:null},a=r.aim0;return SR.fa(r)&&f(SR.fj(r),SR.fa(r))||HU.on(r)&&!HU.got(r)&&f(a,Math.min(FRAG,S.frag[a]||0)-Math.min(FRAG,r.fr0||0))||null},
 // 初めて手に入れた神器の、実物（直接でも、欠片からでも）。まだ手元にある物だけ
 nf(r){const L=r.nj.filter(i=>(r.nwj||[]).includes(i.id)&&!(r.ndc||[]).includes(i.id)/* 戦いの中で、もう「変えない」と決めた物は、聞かない */&&S.inv.includes(i)),J0=SR.j0(r);return L.includes(J0)?J0:L[0]||null},
 /* 主ボタン（朱色・大きい）は、いまの目的に合わせる（第10版）。ボタンの数も、する事も変えない。色・大きさ・順番だけ
      ①初めて手に入れて、まだ決めていない → 「○○を比べて装備」（SR.ask）　②狙っている神器が、つぎで必ず → 「もう一度狩る」　③リベンジ　④狙っている神器が、まだ → 「もう一度狩る」　⑤「次の主へ」（着けたあとは「○○で次の主へ」）
    名前（#rcm 比べる・#r1 進む・#ra もう一度）は、大きくても小さくても同じ事をする。大きさが入れかわる時は、0.45秒 押せない（SR.lk） */
 ask(r){const it=SR.nf(r);return it&&!isEq(it)&&r.nfn!==it.id?it:null}, // r.nfn＝この画面の比べる窓で「変えない」にした神器（保存しない）
 lk(){SR.rt=performance.now();SR.ra=1},
 nfB(r,sm/* 合戦のための狩りの時は、小さい形だけ */){const it=SR.nf(r),F=SR.F(r);if(!it)return'';const im=`<img src="${iicon(it)}" alt="">`,tx=`<b>${JI.nm(it)}を比べて装備</b>`;
  if(SR.ask(r)&&!sm){const w=F&&!F.sh/* まだ、よみがえる前：見えないまま、場所だけ空けておく（あとで出ても、下のボタンが動かない） */,h=`${im}<span><small>手に入れた神器</small>${tx}<em>${jw(JI.ab(it))}</em></span>`;return w?`<div class="cta nb jb wai" aria-hidden="true">${h}</div>`:`<button id="rcm" class="cta nb jb">${h}</button>`}
  return isEq(it)?`<p class="rtd nwf on">${im}<span><b>${JI.nm(it)}を装備中</b><small>${jw(JI.ab(it))}</small></span></p>`:`<button id="rcm" class="rtd nwf">${im}<span>${tx}<small>${jw(JI.ab(it))}</small></span><i class="ar"></i></button>`},
 nfOn(r,x,re){const b=$('#rcm'),R=()=>{SR.lk();re()};if(b)b.onclick=()=>{const it=SR.nf(r);if(!it)return re();sfx('ui');MQ.cmp(it,x?x.a:r.area,x?x.d:r.dg,R,null,{at:1,no:()=>{r.nfn=it.id;R()}})}},
 // 進むボタン。N＝{b 絵, s 上の小さい字, t 大きい字, e 下の小さい字, c 絵なし}。sm＝控えめな形
 go1:(id,N,sm)=>sm?`<button id="${id}" class="rsg"><b>${N.t}</b>${N.s||N.e?`<small>${[N.s,N.e].filter(Boolean).join('　')}</small>`:''}</button>`:N.c?SR.cta(id,N.t,N.s):SR.nb(id,N.b,N.s,N.t,N.e),
 rw(r,win,nx){const b=B[r.area],J0=SR.j0(r),LT=r.loot.slice().sort((x,y)=>y.r-x.r)[0],nm=i=>i.j?JI.nm(i):iname(i);
  const F=win&&SR.F(r);if(F&&!F.sh)return SR.frG(F);
  const W=win&&SR.ff(r);if(W&&!SR.nf(r))return W; // 欠片が、いま そろった時は、何より先に（前にも取った神器が、いっしょに落ちた時も）。初入手と重なった時だけ、初入手が先（戦果の詳細に「欠片が、そろった」）
  if(J0){const x=HU.cb(J0.j)[0],bo=x&&KR.worn(x.o)&&KR.worn(J0.j),ok=x&&hvJ(x.o)&&!bo,N1=!!win&&SR.nf(r)===J0;/* 両方もう着けている時は「組める」と言わない。初入手の勝ちでは「比べて装備」が先なので、「組む」は戦果の詳細に置く（SR.det） */return{im:iicon(J0),s:(S.jdex[J0.j]||0)>1&&!F?'神器 ふたたび':(r.rbj||[]).includes(J0.id)?F?'欠片がそろい、よみがえった':'神器が、よみがえった':SR.hw(r,J0),t:JI.nm(J0),p:ok?`合体技「${x.c.n}」が、組める`:bo&&N1?`合体技「${x.c.n}」が、使える`:nx&&SR.good(J0.j,nx.a,nx.d)?`次の「${B[nx.a].n}」に、よく効く`:'',x:ok&&!N1?`<button data-hc="${x.c.k}">組む</button>`:'',big:1}}
  if(r.hhG)return{im:`art/z${r.hhG.i}.webp`,s:r.hhG.n>=3?'秘宝が3つそろい、超になった':'主の秘宝を、手に入れた',t:HH[r.hhG.i].n,big:1};
  if(win&&r.miD)return{im:'art/i17.webp',s:'主の技を、見抜いた！',t:'神器を1つ、えらべる',p:'えらんだ神器は、1回の狩りで必ず出る',x:'<button data-mi>えらぶ</button>'};
  if(r.sqN&&S.sq){const k=KY.sea()&&KY.sea().k;if(k!=null)return{im:KY.pic(k),s:'催しの太刀筋を、手に入れた',t:KY.TS[k].n}}
  if(win&&HU.on(r)&&!HU.got(r)){const j=r.aim0,q=KR.need(j),n=Math.min(FRAG,S.frag[j]||0)-Math.min(FRAG,r.fr0||0);if(b.j===j||q===1||!SR.fa(r))return SR.fr(j,n,{s:'狙っている神器'})} // 「あと○回で必ず」は、もう一度狩るボタンの所にだけ出す
  if(win&&SR.fa(r))return SR.fr(SR.fj(r),SR.fa(r));
  if(LT&&LT.r>=3)return{im:iicon(LT),s:RAR[LT.r].n+'の装備',t:nm(LT)};
  if(LV()>r.lv0)return{im:'art/h3.webp',s:'レベルが上がった',t:`レベル ${LV()}`,n:`＋${LV()-r.lv0}`};
  if(r.gy>0)return{im:'art/k0.webp',s:'福玉',t:'',n:`＋${r.gy}`};
  return LT?{im:iicon(LT),s:RAR[LT.r].n+'の装備',t:nm(LT)}:null},
 good:(j,a,d)=>KR.on(a,d)&&d<6?KR.L(a).includes(j):JEL[j]===weakOf(a,d), // この神器は、その主によく効くか
 fa:r=>r.ev||r.fs?0:r.frag, // この戦いで、本当に増えた主の欠片（約束の1本を受け取った時は、欠片は増えない＝0。KR.plan の gain）
 fj:r=>r.om&&r.om.mo?MO.find(x=>x.b===r.om.b).j:B[r.area].j, // その欠片の神器
 rb:w=>w?`<div class="srw ${w.big?'rwt':''} ${w.ful?'flw':''}"><img src="${w.im}" class="${w.dm?'dm':''}" alt=""><div>${w.s?`<small>${w.s}</small>`:''}<p><b>${w.t}</b>${w.n?`<em>${w.n}</em>`:''}${w.m?`<span>${w.m}</span>`:''}</p>${w.bar!=null?`<i class="bar"><u style="width:${w.bar*100}%"></u></i>`:''}${w.p?`<small>${w.p}</small>`:''}</div>${w.x||''}</div>`:'',
 /* 報酬の舞台（第7版）：見せ場と報酬の間の空きに、神器を大きく置く。倒した主から光が抜けて集まり、欠片の棒が「前→後」へ伸びる（SR.play）
    HTMLは、はじめから「終わりの形」で描く。動きは飾りだけ：報酬は、この画面の前に記録ずみなので、飛ばしても閉じても、増えも減りもしない */
 rs:w=>w?`<div class="srg ${w.big?'rwt':''} ${w.ful?'ful':''}"${w.ful===2?' data-up':''}${w.au?' data-au':''}><div class="sgi"><img src="${w.im}" class="${w.dm?'dm':''}" alt="">${w.ful?SR.crk(w.im):''}</div><div class="sgw">${w.s?`<small${w.s0!=null?` class="fs" data-s="${w.s0}"`:''}>${w.s}</small>`:''}<p><b>${w.t}</b>${w.n?`<em>${w.n}</em>`:''}${w.m?`<span>${w.m}</span>`:''}</p>${w.bar!=null?`<i class="bar" data-m="${w.m0},${w.m1}"><u style="width:${w.bar*100}%"></u></i>`:''}${w.p?`<small>${w.p}</small>`:''}${w.x||''}</div></div>`:'',
 // 神器の影に走る、光の亀裂。影の形の中だけに見えるように、同じ絵で切り抜く
 crk:im=>`<i class="sgc" style="-webkit-mask-image:url(${im});mask-image:url(${im})"><svg viewBox="0 0 100 100"><path pathLength="100" d="M50 50 44 38 49 27 40 14 43 0"/><path pathLength="100" d="M50 50 63 44 70 48 82 38 100 36"/><path pathLength="100" d="M50 50 55 64 49 73 58 86 55 100"/><path pathLength="100" d="M50 50 36 55 27 50 15 60 0 58"/><path pathLength="100" d="M44 38 33 33 25 21 12 16"/><path pathLength="100" d="M55 64 68 69 76 82 92 88"/><path pathLength="100" d="M63 44 66 30 76 21 79 6"/><path pathLength="100" d="M36 55 34 70 24 79 21 96"/></svg></i>`,
 fx:null,pr:0,gd:0,hd:0,
 end(){const f=SR.fx;SR.fx=null;if(f)f()},
 /* 欠片をよみがえらせる（戦果の画面の中で）。へらす・増やす・保存は frJ の1回。そのあと、同じ画面のまま、手に入れた神器の画面になる
    演出を飛ばした、その同じタップでは進まない（SR.gd）。ボタンが出てから0.35秒も待つ（連打で、見ないまま進まないように） */
 rev(r,j,re){if(SR.gd||performance.now()-SR.hd<350)return;const q=frJ(j);if(!q){re();return}r.nj.push(q.it);(r.rbj=r.rbj||[]).push(q.it.id);if(q.nw)(r.nwj=r.nwj||[]).push(q.it.id);SR.lk();sfx('jingi');if(scr!=='result')show('result');re();const s=$('#rs .srg.rwt');if(s&&!KG.calm()){SR.stay();SR.kuru();s.classList.add('rev');setTimeout(()=>s.classList.remove('rev'),1300)}},
 // 描き直しで、もう見せた見出しが出直さないようにする（目は、神器だけを追えばよい）
 stay(){document.querySelectorAll('#rs .srh b').forEach(e=>e.style.animation='none')},
 // 入れかわって出たボタンは、押せるようになる0.45秒のあいだに、下から上がってくる（見えているのに押せない、をなくす。第14版）
 kuru(){const b=$('#rcm');if(b){b.classList.add('ki');setTimeout(()=>b.classList.remove('ki'),500)}},
 // 欠片がそろって、よみがえる（飛ばした時も、ここを1回だけ通る）
 auto(r,re){const F=SR.F(r);SR.pr=0;if(!F||F.sh||scr!=='result')return;SR.seen(F);SR.rt=performance.now();SR.ra=1;sfx('jingi');re();const s=$('#rs .srg.rwt');if(s){SR.stay();SR.kuru();s.classList.add('rev');setTimeout(()=>s.classList.remove('rev'),1300)}},
 // 光は主の胸から神器へ。約1.8秒。どこかを押すと、すぐ終わりの形になる（ボタンは、動いている間も効く）
 play(au){SR.end();SR.au=au?1:0;const s=$('#rs .srg'),bo=$('#rs .srb');if(!s||!bo||SIM||KG.calm()||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const im=s.querySelector('.sgi img'),bar=s.querySelector('.bar'),big=s.classList.contains('rwt'),m=s.querySelector('p span'),up='up' in s.dataset,fs=s.querySelector('.fs'),T=[],P=[];s.classList.add('fx');if(big){/* 手に入れた神器は、もうその場で祝っている。ここでは静かに出すだけ */const t=setTimeout(()=>SR.end(),380);SR.fx=()=>{clearTimeout(t);s.classList.remove('fx')};return}
  const[a,b]=bar?bar.dataset.m.split(',').map(Number):[0,0],u=bar&&bar.firstChild,at=(t,f)=>T.push(setTimeout(f,t)),end=()=>{T.forEach(clearTimeout);P.forEach(e=>e.remove());s.classList.remove('fx','hit','pre','crk','yet');bo.classList.remove('lit');if(au)return au();if(up){fs.textContent='欠片が、そろった。';SR.pr=0;SR.hd=performance.now()}if(u){u.style.width=b/FRAG*100+'%';m.textContent=`${b}/${FRAG}`}},sen=$('#rs .sen');
  if(up){/* まだ、そろっていない見た目から始める：言葉・金のゲージ・亀裂・ボタンは、15に着いてから */SR.pr=1;s.classList.add('pre','yet');fs.textContent=fs.dataset.s||'　'}
  bo.classList.add('lit');if(u){u.style.width=a/FRAG*100+'%';m.textContent=`${a}/${FRAG}`}
  const go=()=>{const o=sen.getBoundingClientRect(),q=bo.getBoundingClientRect(),z=im.getBoundingClientRect(),x1=z.left+z.width/2-o.left,y1=z.top+z.height/2-o.top;
   for(let i=0;i<26;i++){const e=document.createElement('i'),k=i*2.4,x0=q.left-o.left+q.width*(.5+Math.cos(k)*.2),y0=q.top-o.top+q.height*(.42+Math.sin(k)*.18),sx=(i%2?1:-1)*(46+i*5);e.className='sgp';e.style.cssText=`left:${x1}px;top:${y1}px;--x:${x0-x1}px;--y:${y0-y1}px;--mx:${(x0-x1)/2+sx}px;--my:${(y0-y1)*.62}px;--z:${10+i%4*5}px;animation-delay:${i*24}ms`;sen.append(e);P.push(e)}};
  at(260,go);at(960,()=>{s.classList.remove('fx');s.classList.add('hit');if(b>a)[523,659,880].forEach((f,i)=>tone(f,f,.22,.07,'triangle',i*.07));else tone(659,659,.25,.06,'triangle')});
  if(u){at(980,()=>u.style.width=b/FRAG*100+'%');for(let i=1;i<=Math.min(8,b-a);i++)at(980+i/Math.min(8,b-a)*300,()=>m.textContent=`${Math.round(a+(b-a)*i/Math.min(8,b-a))}/${FRAG}`)}
  // そろった時：15に着く（約1.3秒）→ ゲージが金に光り、影に亀裂が入る → 言葉とボタン（約2.1秒）
  if(up){at(1330,()=>{s.classList.remove('pre');s.classList.add('crk');sfx('ice');tone(1319,1319,.5,.06,'triangle',.1)});if(au){/* 言葉を0.8秒読ませてから、よみがえる */at(1900,()=>{s.classList.remove('yet');fs.textContent='欠片が、そろった。';sfx('lv')});at(2700,()=>SR.end())}else at(2100,()=>{sfx('lv');SR.end()})}else at(1800,()=>SR.end());SR.fx=end},
 // --- 戦果の詳細：のこり全部 ---
 dl(r){const L=[],F=(r.nj||[]).length&&SR.nf(r)&&SR.ff(r);if(F)L.push('<b>欠片が、そろった</b>');if(r.loot.length)L.push(`装備 ${r.loot.length}`);if(!F){/* 狭い画面で切れないように、欠片がそろった時は、装備の数まで */if(LV()>r.lv0)L.push(`レベル ${LV()}`);if(r.gy>0)L.push(`福玉 +${r.gy}`)}return`<button id="rdt" class="srd"><span>戦果の詳細</span><small>${L.join('・')}</small><i class="ar"></i></button>`},
 det(r,win,re,P){const b=B[r.area],s=r.tg||TG.snap(r),h=SR.hero(r,win),T=TG.pick(r,win,9).filter(x=>x.q!=='mi'&&x.b&&(!h||x.b!==h.b)),LT=r.loot.slice().sort((x,y)=>y.r-x.r),x=[],aim=HU.on(r)?r.aim0:null;
  const fj=SR.fj(r),AF=SR.F(r),FR=[...new Set([...(win&&SR.fa(r)?[fj]:[]),...(aim&&!HU.got(r)?[aim]:[])])].map(j=>AF&&AF.j===j?SR.frD(AF):SR.fr(j,j===fj?SR.fa(r):Math.min(FRAG,S.frag[j]||0)-Math.min(FRAG,r.fr0||0),SR.frK(r,j)));
  if(r.sk)x.push('「探しもの」の極装備が見つかった');if(r.sold)x.push(`自動で売った装備 ${r.sold}個`);if(r.ev)x.push(`${EV.n}　${EV.tiers[r.evt].n}`);if(r.fs)x.push(`節 ${r.fs.id}　${win?'★'.repeat(r.fst||1)+'☆'.repeat(3-(r.fst||1)):'越えられなかった'}`);if(r.hhG&&hhRv())x.push(`秘宝が出る確率 ${pct(r.hhG.r)}`);
  const cb=aim&&HU.cb(aim)[0],n1=win&&!r.kd&&SR.nf(r),kc=n1&&HU.cb(n1.j)[0],up=P?{A:P.A.K,B:P.B.K}:gainReady(),o=pop(`<h2 class="ph">戦果の詳細</h2>${r.boss&&s.t>0?`<p class="sdt">${win?'討伐まで':'主との戦闘時間'} <b>${s.t.toFixed(1)}秒</b>　連斬 <b>${s.mc||0}</b>　受けた傷 <b>${s.h}回</b></p>`:`<p class="sdt">連斬 <b>${s.mc||0}</b></p>`}
  ${T.length?`<ul class="sdu">${T.map(q=>`<li>${q.b}${q.c?`<small>${q.c}</small>`:''}</li>`).join('')}</ul>`:''}
  <div class="rlv"><span>レベル <b>${LV()}</b>${LV()>r.lv0?`<em>${LV()-r.lv0}つ上がった</em>`:''}${r.gy>0?`<em class="gyp">福玉 +${r.gy}</em>`:''}</span><div class="bar"><i style="width:${xpP()}%"></i></div></div>
  ${FR.map(SR.rb).join('')}${cb?`<p class="sdt">「${JI.nm(JI.own(aim))}」と「${JI.nm(JI.own(cb.o))}」で、合体技「<b>${cb.c.n}</b>」</p>`:''}${r.sqG||''}
  ${kc&&hvJ(kc.o)&&!(KR.worn(kc.o)&&KR.worn(n1.j))?`<div class="row"><button data-hc="${kc.c.k}">合体技「${kc.c.n}」を組む<small>${JI.nm(n1)} ＋ ${JI.nm(JI.own(kc.o))}</small></button></div>`:''}
  <h3>手に入れた装備</h3><div class="loot">${LT.map(i=>`<div class="op">${card(i)}</div>`).join('')||'<p>なし</p>'}</div>${x.map(t=>`<p class="sdt">${t}</p>`).join('')}
  ${up?`<div class="row"><button id="sup">装備を整える<small>${kpT(up.A,up.B)||'強くなる'}</small></button></div>`:''}`);o.firstChild.classList.add('sdf');
  tsBind(o);SR.bind(o,re,win&&!r.kd?r:null);if($('#sup'))$('#sup').onclick=()=>{sfx('ui');P?MQ.tidy(P,re):MQ.strong(re)};o.querySelectorAll('.it').forEach(e=>e.onclick=()=>detail(S.inv.find(i=>i.id==e.dataset.id)))},
 // 欠片をよみがえらせる・合体技を組む・見抜いた1本をえらぶ。r が無い時（負けた画面・門の錠）は、入手の大きい画面で見せる
 bind(o,re,r){const x=()=>{$('#dt').hidden=true;re()};if(r)o.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>SR.rev(r,b.dataset.ex,x));else exB(o,x);o.querySelectorAll('[data-hc]').forEach(e=>e.onclick=()=>{const c=CB.find(c=>c.k===e.dataset.hc);sfx('ui');kitAsk(c,()=>DM.go([JP(c.a),JP(c.b)],c,()=>{show('result');re()}))});o.querySelectorAll('[data-mi]').forEach(e=>e.onclick=()=>{sfx('ui');dxT='j';home('dex')})},
 // --- 画面 ---
 win:o=>`<div class="sen" style="--g:url(art/g${o.g}.webp)"><img class="srb" src="art/b${o.b}.webp" alt=""><header><h1 class="${o.sm?'sm':o.h.length>6?'h8':o.h.length>3?'h6':''}">${o.h}</h1><p>${o.s}</p></header>${SR.hs(o.hero)}${o.rh||SR.rs(o.rw)}${o.d||''}<div class="gos sra">${o.acts}</div></div>`,
 lz:o=>`<div class="sen los" style="--g:url(art/g${o.g}.webp)"><header class="srl"><img src="art/b${o.b}.webp" alt=""><div><small>${o.s}</small><h1>${o.h}</h1>${o.p?`<p>${o.p}</p>`:''}</div></header>
  <section class="src"><small>負けたわけ</small><p>${jw(o.W.t)}</p>${o.W.x||''}</section><section class="src nxd"><small>次に試すこと</small><p>${jw(o.n)}</p>${o.ux?'<p class="ulx"><i>奥義</i>赤く光ったら、押そう</p>':''}${o.nb||''}</section>${o.d||''}<div class="gos sra">${o.acts}</div></div>`,
 // 長い見出しは、1行におさまる大きさにする（最後の1字だけが次の行に落ちない）
 cta:(id,t,s,e)=>`<button id="${id}" class="cta"><b${(n=>n>10?` style="font-size:${Math.max(18,Math.min(27,Math.floor(300/n)))}px;letter-spacing:.02em;margin-right:0;white-space:nowrap"`:'')([...String(t).replace(/<[^>]*>/g,'')].reduce((a,c)=>a+(/[ -~]/.test(c)?.56:1),0))}>${t}</b>${s?`<span>${s}</span>`:''}${e?`<em>${e}</em>`:''}</button>`,
 // 次の主の絵の入った、朱色の進行ボタン。b＝主の絵の番号（'c3'＝天喰いの門）。s 上の小さい字、t 大きい字、e 下の小さい字
 nb:(id,b,s,t,e)=>`<button id="${id}" class="cta nb"><img src="art/${b==='c3'?'c3':'b'+b}.webp" class="${b==='c3'?'nbgt':''}" alt=""><span><small>${s}</small><b class="${t.replace(/<[^>]*>/g,'').length>7?'l':''}">${t}</b>${e?`<em>${e}</em>`:''}</span></button>`,
 row:L=>`<div class="row">${L.filter(Boolean).map(x=>typeof x==='string'?x:`<button id="${x[0]}" class="txt">${x[1]}</button>`).join('')}</div>`,
 left:(r,win)=>{const k=KAE.got(r);if(k)return k.b;const h=TG.pick(r,win,9).find(x=>x.q==='left');return h?h.b:''},
 // 残りの特性だけ、自動で覚える（装備は、さわらない）
 tal(){const t=tp();if(t>0){autoTal();if(tp()<t){save();setTimeout(()=>note(`特性を ${ko(t-tp())}、自動で覚えた`),60)}}},
 // 鍛える（鋼）までふくめて、いちばん強くした時の計画と、その時の押す力。mk＝見せて替える
 best(a,d,keep){const P=MQ.plan(0,a,d),ok=MQ.ok(P)?Object.assign(P,{keep}):null,v=kmTry(a,d,()=>{if(ok){S.eq={...P.eqB};S.tal={...P.talB}}forgeAll()});return{P:ok,v,t:ok?ok.ch.length>1?`${[...new Set(ok.ch.map(MQ.kn))].join('・')}を替える`:MQ.tx(ok).join('<br>'):'鋼で、装備を鍛える'}},
 bestGo(Q,f,bt){const go=()=>{forgeAll();sfx('forge');f()};if(!Q.P)return go();if(Q.P.ch.length<2&&!Q.P.held.length&&MQ.go(Q.P))return go();MQ.sheet(Q.P,go,bt)},

 /* 狩りの戦果（勝ち、または、記録に残らない退却） */
 page(r,win,RV,re){SR.end();const AF=win&&!SIM&&SR.F(r);if(AF&&!AF.sh&&(re||KG.calm()||matchMedia('(prefers-reduced-motion:reduce)').matches))SR.seen(AF);const sp=!!(r.ev||r.fs),b=B[r.area],un=win&&r.nw,nf=win&&!SIM?SR.nf(r):null,ful=win&&!nf&&(!!SR.ff(r)||!!SR.fa(r)&&(S.frag[SR.fj(r)]||0)>=FRAG),G2=win&&ch2()&&!S.c2&&r.area<6&&!sp,
   YW=win&&!sp?(y=>y&&y.a===r.area&&!YM.got(y)?y:null)(YM.y()):null,/* 合戦のための狩りの途中で、まだ手に入れていない。ほかの相手（リベンジ・次の主）へは誘わず、もう一度狩るのを主役にする */
   R1=win&&!YW&&!un&&!sp&&S.rv&&rvO(...S.rv)&&(KR.on(...S.rv)?KR.rdy():rvRdy())?S.rv:null,PV=win&&r.aim0&&S.aim!==r.aim0?YK.of(r.aim0):null,
   HN=win&&HU.on(r)&&!(PV&&!HU.got(r)&&(S.clear[PV.a]||0)>=PV.d),/* 約束の相手をもう倒していて、自分で狙ってもいないなら、もう一度狩らせない */
   qn=HN&&!HU.got(r)?KR.need(r.aim0):0,/* MR＝「もう一度狩る」を主にする時の中身。YW の間は、いつも。つぎで必ずなら、何より先に。まだ2回いる時は、リベンジと、章の門の次 */MR=YW?{b:r.area,s:`「${sn(YW.j)}」${r.dg>1?'　'+dn(r.dg):''}`,t:'もう一度狩る',e:S.aim===YW.j?(n=>n===1?'<u>次で必ず入手</u>':`あと${n}回で、必ず入手`)(KR.need(YW.j)):`${where(YW.j).n}が落とす`}:qn&&(qn===1||qn<3&&!R1&&!G2)?{b:r.area,s:`「${sn(r.aim0)}」${r.dg>1?'　'+dn(r.dg):''}`,t:'もう一度狩る',e:qn===1?'<u>次で必ず入手</u>':`あと${qn}回で、必ず入手`}:null,
   KT=win&&!R1&&!G2&&!sp&&r.area<6?KADO.nx():0,nx=R1?{a:R1[0],d:R1[1]}:nextStep(r.area),fw0=win&&!sp&&!!nx,fwd=fw0&&!G2&&!KT,
   go2=!win||SIM||sp?null:MR?{a:r.area,d:r.dg}:R1?{a:R1[0],d:R1[1]}:fwd?nx:KT||G2?null:{a:r.area,d:r.dg},P=go2?MQ.cand(go2.a,go2.d):null; // P＝「装備を整える」の候補（次に戦う相手で計算する）。無ければ出さない
  const again=()=>SR.page(r,win,RV,1);SR.cur={k:MQ.key(),f:again};const ag=()=>{if(r.first&&!win&&r.boss){S.area=0;S.dg=1;GOQ={bf:1,bo:Object.keys(r.boon||{}),u:0};start(0,1);return}if(r.fs){fuGo(win&&FU[r.fi+1]?r.fi+1:r.fi);return}if(r.ev){evGo(r.evt);return}S.area=r.area;S.dg=r.dg;SR.tal();start(r.area,r.dg)},
   to=()=>{SR.tal();RB.go(nx.a,nx.d)}; // 装備には、さわらない
  if(win){if(!MR/* この地の神器を狙いつづける時は、出陣先もここのまま */&&!YM.at(r.area)/* 合戦のための狩りの間も。終わったら、もともとの狩場にもどす */){if(KT&&un){S.area=KADO.ti(KT).a;S.dg=1;save()}else if(fwd&&un){S.area=nx.a;S.dg=nx.d;save()}}
   // リベンジ：いまの装備で挑む／1か所だけ替えて挑む。どちらも、押す前に中身が分かる
   const YH=(y=>y&&(YM.got(y)||y.a===r.area)&&!sp?y:null)(YM.y()),YA=YH&&YM.got(YH)&&r.nj.some(i=>i.j===YH.j);/* 合戦のための狩り：手に入れたら、元の節へ戻るのが主役 */
  let sg=null;if(R1){const own=KR.on(...R1)&&!KR.L(R1[0]).some(j=>KR.worn(j))&&KR.L(R1[0]).find(j=>KR.has(j)),nj=r.nj.map(i=>i.j).find(j=>KR.on(...R1)&&KR.L(R1[0]).includes(j)&&KR.has(j)&&!KR.worn(j));sg=nf||MR?null:nj||own?MQ.sgJ(...R1,nj||own):MQ.sg(...R1)||(q=>MQ.ok(q)&&q.A.v<1.5&&q.B.v>q.A.v*1.04?q:null)(MQ.plan(0,...R1))}
   const ti=fwd&&nx&&!R1?kmTag(nx.a,nx.d,kmNow(nx.a,nx.d)):null,tw=nx&&KADO.tw(nx.a,nx.d),AK=nf&&SR.ask(r),jn1=nf&&isEq(nf)?JI.nm(nf):'',ft=ti?{互角:'力は、互角',手ごわい:'手ごわい相手',格上:'格上の相手'}[ti[1]]||'':'',
    N1=G2?{b:'c3',s:'門が、ひらいた',t:'門の奥へ',e:'第二章「神の庭」'}:KT?{b:KADO.ti(KT).a,s:`次は、${KADO.nm(KT)}`,t:KADO.ti(KT).n}:R1?{b:R1[0],s:`リベンジ　${B[R1[0]].n}`,t:'今の装備で再戦',e:`${dn(R1[1])}　前は、あと ${rvO(...R1).best}%`}
     :fwd?{b:nx.a,s:`${un?'<u>ひらいた</u>　':'次の主　'}${B[nx.a].n}`,t:jn1?jn1+'で次の主へ':A[nx.a].n+'へ',e:(jn1?[A[nx.a].n+(nx.d>1?' '+dn(nx.d):''),ft]:[nx.d>1?dn(nx.d):'',tw?`「${tw.n}」`:'',ft]).filter(Boolean).join('　')}:MR?null:sp?{c:1,t:r.fs&&FU[r.fi+1]?'次の節へ':'もう一度',s:r.fs?`節 ${FU[r.fi+1]?FU[r.fi+1].id:r.fs.id}`:`${EV.n}・${EV.tiers[r.evt].n}`}:{b:r.area,s:b.n,t:(jn1?jn1+'で':'')+'もう一度',e:r.dg>1?dn(r.dg):''},
    act=!N1?SR.go1('r1',MR,AK):MR?SR.go1('ra',MR,AK)+(YW?'':SR.go1('r1',N1,1)):SR.go1('r1',N1,AK)+(R1?MQ.card(sg):'');
   $('#rs').innerHTML=SR.win({g:r.area,b:r.area,h:RV?'リベンジ達成':'討伐',s:`${b.n}${r.dg>1?`<i>${dn(r.dg)}</i>`:''}${RV?`<i>${RV.n+1}度目の挑戦</i>`:''}`,hero:SR.hero(r,win),rw:SR.rw(r,win,!MR&&go2&&(R1||fwd)?go2:null),d:SR.dl(r),acts:YA?(nf?SR.nfB(r,1):'')+YM.acts(YH,1)+SR.row([['ra','もう一度'],['ymN','本編をつづける']]):(nf?SR.nfB(r):sg||ful?'':MQ.tdB(P))+act+(YH?YM.acts(YH,YM.got(YH)?1:0):YM.card(r,nf))+SR.row([!MR&&(KT||R1||fwd||G2)&&['ra',`もう一度${qn?`<small>あと${qn}回で、必ず入手</small>`:''}`],['r3','出陣画面へ']])});SR.nfOn(r,go2,again);
   MQ.bind($('#rs'),sg,()=>RB.go(...R1));if($('#rtd'))$('#rtd').onclick=()=>{sfx('ui');S.tq2=1;MQ.tidy(P,again)}}
  else{const W=KR.why(r),n=r.area>5&&calc().gm<1?nStep():null;$('#rs').innerHTML=SR.lz({g:r.area,b:r.area,s:'退却',h:r.boss?`あと <b>${Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100))}%</b>`:'主まで、届かず',W,n:n?n.t:W.n||W.s,nb:n&&n.f?`<button id="nsb">${n.b}</button>`:KAE.bt(r,W),d:SR.dl(r),acts:SR.cta('r1',r.first&&r.boss?'もう一度、主に挑む':'今の装備で再戦',r.first&&r.boss?'主の前から、すぐ始まる':r.fs?`節 ${r.fs.id}`:'')+(y=>y&&y.a===r.area?YM.acts(y,YM.got(y)?1:0):'')(YM.y())+SR.row([['r2','装備'],['r3','出陣画面へ']])});if($('#nsb'))$('#nsb').onclick=()=>n.f();KAE.on(r,W,ag)}
  show('result');if(!re){if(r.sqN)sfx('jingi');if(win){sfx('lv');SR.play(AF&&!AF.sh?()=>SR.auto(r,again):0)}}
  // 主を倒したあとの、師匠の声と会得は、つぎのボタンを押してから。神器を初めて手に入れた時は、そのまま次の戦いへ（師匠の声は、出陣の画面にもどるまで待つ。S.vp に残る）
  if(win&&!SIM&&!sp&&r.area!==5&&r.area!==11&&(stQ()||OKU.q()))$('#rs').addEventListener('click',e=>{const b=e.target.closest('.gos button');if(!b||b.id==='rtd'||b.id==='rcm'||/^(rym|ym.)$/.test(b.id)/* 合戦へ行く時は、師匠の声も会得も、支度にもどるまで待つ（S.vp・owed に残る） */||!(stQ()||OKU.q())||(b.id==='r1'||b.id==='ra')&&SR.nf(r)&&!owed().length)return;e.stopPropagation();e.preventDefault();sfx('ui');stGo(()=>{show('result');b.click()})},{capture:true,signal:stS()});
  if(!re&&win&&!nf&&!TM2()&&!S.tq2&&gainReady())setTimeout(()=>{if(scr==='result'&&!S.tq2&&$('#dt').hidden&&$('#pro').hidden&&$('#vo').hidden&&$('#cut').hidden){S.tq2=1;S.tq1=1;save();eqTip(again)}},2600); // はじめて勝った時に1回だけ、着替えを教える（師匠の声や会得の下にかくれる時は出さず、次に勝った時に）
  YM.bindA($('#rs'));if($('#rym'))YM.bind(nf);if($('#r1'))$('#r1').onclick=()=>{sfx('ui');G2?tale():KT?KADO.pop(KT):R1?(SR.tal(),RB.go(...R1)):fwd?to():ag()};if($('#ra'))$('#ra').onclick=()=>{sfx('ui');ag()};if($('#r2'))$('#r2').onclick=()=>home('eq');if($('#r3'))$('#r3').onclick=()=>home();
  $('#rdt').onclick=()=>{sfx('ui');SR.det(r,win,again,nf||ful?P:null)};SR.bind($('#rs'),again,r)},

 /* 今週の大物・今月の主の戦果。o＝{h,s,rh/rw 報酬, nx 次の段(-1なら無い), nt [大きく,小さく], go(t), t, pg もどる画面, pn その名前} */
 big(r,win,RV,o){SR.end();const again=()=>SR.big(r,win,RV,Object.assign(o,{re:1}));SR.cur={k:MQ.key(),f:again};
  $('#rs').innerHTML=win?SR.win({g:r.area,b:bKey(r),h:RV?'リベンジ達成':o.h,s:o.s,hero:SR.hero(r,win),rh:r.rbj?'':o.rh,rw:r.rbj?SR.rw(r,win):o.rw||SR.rw(r,win),d:SR.dl(r),acts:SR.nfB(r)+SR.go1('r1',o.nx>=0?{b:bKey(r),s:o.nt[0],t:'次の段へ',e:o.nt[1]}:{c:1,t:o.pn+'へ'},SR.ask(r))+SR.row([['ra','もう一度'],['r3',o.nx>=0?o.pn+'へ':'出陣画面へ']])})
   :(W=>SR.lz({g:r.area,b:bKey(r),s:o.s,h:r.boss?`あと <b>${Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100))}%</b>`:'主まで、届かず',W,n:W.n||W.s,d:SR.dl(r),acts:SR.cta('r1','今の装備で再戦')+SR.row([['r2','装備'],['r3',o.pn+'へ']])}))(SR.why(r,kmNow(r.area,r.dg)));
  show('result');if(win&&!o.re){sfx('lv');if(r.sqN||o.jg)sfx('jingi');SR.play()}tsBind($('#rs'));const pg=()=>{home();o.pg()};
  $('#r1').onclick=()=>{sfx('ui');!win?o.go(o.t,1):o.nx>=0?o.go(o.nx):pg()};if($('#ra'))$('#ra').onclick=()=>{sfx('ui');o.go(o.t,1)};if($('#r2'))$('#r2').onclick=()=>home('eq');$('#r3').onclick=()=>o.nx>=0||!win?pg():home();$('#rdt').onclick=()=>{sfx('ui');SR.det(r,win,again)};SR.bind($('#rs'),again,r);if(win)SR.nfOn(r,null,again)},
 /* ===== 負けた画面 =====
    わけを1つ（t・x）、次に試すことを1つ。次に試すことは、かならず「わけ」への答え（装備の話に、すり替えない）。
    装備・狩りの手は、ボタンの側で1つだけ。わけが「押す力が足りない」か、よく効く神器がある時だけ主役になる。
    のこりの手は「ほかの手」。主役が何であっても「今の装備で再戦」は、すぐ押せる */
 // 負けたわけ。第二章・大物・危険度6から先の力くらべは、押した力の数で言う（画面のほかの所と、かならず同じ勝ち方を言う）
 why(r,v){const W=KR.why(r);if(KR.on(r.area,r.dg)&&r.dg<6&&!r.om||W.k!=='km')return W;const k=Math.floor((r.kmB||0)*100),fk=(r.kmF||{}).fk,n=(r.kmI||{}).km&&v<KMTH&&kmPn(v)>r.kmI.pn?kmPn(v):0;
  const fa=!n&&kmWin(r.kmB||0,(r.kmF||{}).f)&&(r.kmR||0)<2.3;
  return{k:'km',y:n?'pn':fa?'fast':'gear',t:'<u>力くらべで、</u><u><b>押し負けた</b></u>',x:fa&&k>=100&&fk!=null?`<div class="kmp"><span>はじいた</span><b>${fk}<small>回</small></b><span>押す力は、足りている</span></div>`:`<div class="kmp"><span>カイ</span><b>${k}</b><span>${k<100?'＜':'…'}　主</span><b>100</b></div>`,s:n?`<u>大技のあと、主の腹が光る。</u><u><b>${n}回</b>貫けば、押し返せる</u>`:fa?fk<2?'<u>ぶつかったら、</u><u><b>すばやく、</b></u><u><b>何度も</b>はじこう</u>':'<u>もっと<b>速く、</b></u><u><b>何度も</b>はじこう</u>':kmLack(r.area,r.dg)}},
 // 第二章・大物の「強くなる手」（上から、効く順）
 ways(r,v){const a=r.area,d=r.dg,H=[],w=weakOf(a,d),ns=a>5&&calc().gm<1?nStep():null,hu=rvHunt(a,d),ar=x=>{const q=x/Math.max(.01,v);return q<1.095?q.toFixed(2):q<10?q.toFixed(1):Math.round(q)};
  const hv=hu?kmWith(a,d,hu.j):0,mk=hu&&hu.q.boss&&hu.fr>=FRAG;
  if(mk)H.push({o:1.4,big:1,im:iicon({j:hu.j}),t:`「${sn(hu.j)}」を、よみがえらせる`,s:`押す力 ${ar(hv)}倍`,f:re=>{const q=frJ(hu.j);if(!q)return;re();q.it.rb=1;jingi(q.it,re)}});
  else if(hu)H.push({o:hu.sure?1.5:7,big:hu.sure&&hv>=KMTH,im:iicon({j:hu.j}),t:`「${sn(hu.j)}」を、取りに行く`,s:`${A[hu.q.a].n}　${dn(hu.dg)}<br>押す力 ${ar(hv)}倍　${hu.sure?'必ず出る':hu.q.boss?`欠片 ${hu.fr}/${FRAG}`:''}`,f:()=>{S.aim=hu.j;S.area=hu.q.a;S.dg=hu.dg;save();home()}});
  {const m=moHas()&&!(r.om&&r.om.mo)&&moCur();if(m&&JEL[m.j]===w&&!hvJ(m.j)){const t=moGet(m);H.push({o:5,im:iicon({j:m.j}),t:`「${sn(m.j)}」を、取りに行く`,s:`今月の主が、必ず落とす`,f:()=>{home();moPop()}})}}
  if(ns&&ns.f)H.push({o:6,im:'art/i17.webp',t:'神格を上げる',s:`神への傷　いま ${Math.round(calc().gm*100)}%`,f:ns.f});
  if(gOn()&&(S.gy||0)>=GC1)H.push({o:8,im:'art/k0.webp',t:'福引で、新しい神器',s:`福玉 ${S.gy.toLocaleString()}`,f:()=>home('ga')});
  {const q=prevSt(a,d);if(q)H.push({o:7.5,im:`art/b${q.a}.webp`,t:`${A[q.a].n}で、装備を集める`,s:dn(q.d),f:()=>rvGo(q.a,q.d)})}
  return H.sort((x,y)=>x.o-y.o)},
 lose(r){const a=r.area,d=r.dg,om=r.om,o=(S.rvl||{})[rvK(a,d)]||{n:1,left:100},b=B[bKey(r)],boss=!!r.boss,K1=KR.on(a,d)&&d<6&&!om,bf=boss&&!om&&RB.ok(a,d),hj=om?null:SD.hj(a)/* 合戦のために、道中の敵を狩っている間。再戦も、道中から */,
   go=()=>{SR.tal();om?om.mo?moGo(om.t,1):omGo(om.t,1):RB.go(a,d,hj?1:K1?!bf:0)},back=()=>{if(om){home();(om.mo?moPop:omPop)();return}S.area=a;S.dg=d;home()};
  const view=()=>{SR.cur={k:MQ.key(),f:view};const v=kmNow(a,d),W=SR.why(r,v),own=K1?KR.L(a).filter(j=>KR.has(j)&&!KR.worn(j)):[],C=K1?KR.cand(a):[],worn=K1&&KR.L(a).some(j=>KR.worn(j)),H=K1?[]:SR.ways(r,v),far=boss&&Math.min(o.left,o.best||100)>30,near=boss&&(o.left<=35||K1&&KR.fx(a,d,v)>=1.04),keep=om?1:0,Q=SR.best(a,d,keep),
    ow=own[0]&&!worn?MQ.sgJ(a,d,own[0]):null,HN=K1&&!YM.at(a)/* 合戦のための狩りの間は、ほかの神器へ誘わない */&&!own.length&&C.length&&(o.n>=3&&far||!near&&!worn),sg=ow||HN?ow:MQ.sg(a,d),tip=(W.n||W.s).replace(/^つぎは　/,'');if(sg)sg.keep=keep;
   /* 次に試すこと（t）は、いつも「負けたわけ」への答え。装備・狩りの話は、ボタンの中だけで言う。
      E＝装備か狩りの手（1つだけ）。主役にするのは、わけが「押す力が足りない」の時（pw）か、よく効く神器がある・押す力が力くらべに届かない（KMTH）まま何度も負けた時。押す力が足りているのに弾き足りなかった時は、装備を主役にしない。兜や鎧の枠が空いたままで、押す力が1.5倍より伸びる時も主役（枠が空いているのは、だれが見ても分かるわけ）。それ以外は、今の装備で再戦が主役で、E はその下 */
   const pw=W.k==='km'&&W.y==='gear',ra=q=>(q/Math.max(.01,v)).toFixed(1),t=tip,rs=hj?`${where(hj).n}がいる道中から`:bf?'主の前から、すぐ始まる':'',re={h:SR.cta('r1','今の装備で再戦',rs),s:`<button id="r0" class="rsg"><b>今の装備で再戦</b>${rs?`<small>${rs}</small>`:''}</button>`,f:go},
    ob=(b,s,e,f,big)=>({h:SR.cta('r1',b,s,e),s:`<button id="r0" class="rsg"><b>${b}</b><small>${[s,e].filter(Boolean).join('　')}</small></button>`,f,big});
   let E=null;if(sg)E={h:MQ.card(sg,{pri:1}),s:MQ.card(sg),big:!!ow&&!(W.y==='fast')||pw||v<KMTH&&(o.n>=3||sg.B.v>Math.max(.01,sg.v0||v)*1.5)};
   else if(HN){const j=C[0],q=KR.need(j),d1=KR.dg(where(j).a,1);E=ob(`「${sn(j)}」を狩りに行く`,`${A[where(j).a].n}　${dn(d1)}`,`この主によく効く　${q===1?'1回で、必ず出る':`あと${q}回で、必ず出る`}`,()=>KR.go(j,d1),1)}
   else if(H[0]&&H[0].big&&(v<KMTH||o.n>=3&&far)){const h=H[0];E=ob(h.t,h.s,'',()=>h.f(view),pw||o.n>=2)}
   else if(Q.v>v*1.1){const em=Q.P?MQ.emp(Q.P):[];E=ob('装備を整えて再戦',em.length?`${em.join('・')}が、空いている`:Q.t.replace(/<br>/g,'　'),`押す力 ${ra(Q.v)}倍`,()=>SR.bestGo(Q,go,'整えて再戦'),pw||v<KMTH&&o.n>=3||em.length&&Q.v>v*1.5)}
   const M=E&&E.big?E:Object.assign(re,{re:1}),N=E?E.big?re:E:null;
   const ka=KAE.of(r,W),kei=!ka&&M.re?KEI.of(W):'';/* その技の稽古（kaeshi.js）がある時は、主役が何でも、わけのすぐ下に出す */
   $('#rs').innerHTML=SR.lz({g:a,b:bKey(r),s:`${om?`<u>${omTt(om)}</u>　`:''}<u>${b.n}</u>　<u>${o.n}度目の負け</u>`,h:boss?`あと <b>${o.left}%</b>`:'主まで、届かず',p:SR.left(r,false)||(boss&&o.left<=35?'あと少しだった。':''),W,n:t,ux:!r.ulN&&(r.ulF||0)>8/* たまったまま、一度も使わずに負けた */,nb:ka?KAE.bt(r,W):kei?`<button id="rkk">${KEI.NM[kei]}を、稽古する</button>`:'',d:`<button id="rmo" class="srd"><span>ほかの手</span><small>${M.re?'神器・装備':'戦い方・神器'}</small><i class="ar"></i></button>${r.loot.length||LV()>r.lv0?SR.dl(r):''}`,
    acts:M.h+(N?N.s:'')+(y=>y&&y.a===a&&!om?YM.acts(y,YM.got(y)?1:0):'')(YM.y())+SR.row([hj&&RB.ok(a,d)&&['rbs','主と再戦<small>道中を、飛ばす</small>'],['r2','装備'],['r3',om?om.mo?'今月の主へ':'大物の画面へ':'出陣画面へ']])});if($('#rbs'))$('#rbs').onclick=()=>{sfx('ui');SR.tal();RB.go(a,d,0)};
   YM.bindA($('#rs'));if(sg)MQ.bind($('#rs'),sg,go);if($('#r1'))$('#r1').onclick=()=>{sfx('ui');M.f()};if($('#r0'))$('#r0').onclick=()=>{sfx('ui');N.f()};if($('#rkk'))$('#rkk').onclick=()=>{sfx('ui');KEI.re(kei,()=>{show('result')})};KAE.on(r,W,go);
   $('#r2').onclick=()=>{if(!om){S.area=a;S.dg=d}home('eq')};$('#r3').onclick=back;if($('#rdt'))$('#rdt').onclick=()=>{sfx('ui');SR.det(r,false,view)};$('#rmo').onclick=()=>{sfx('ui');SR.more(r,{W,own,C,H,Q,v,go,view,keep,sg})}};
  view()},
 // ほかの手：戦い方・効く神器・強くなる手
 more(r,o){const a=r.area,d=r.dg,W=o.W,kei=KAE.of(r,W)?'':KEI.of(W)/* もう、わけのすぐ下に出ている */,y=KR.on(a,d)&&YK.main()&&YK.main().v.a!==a?YK.line(-1,'lz'):'',K=[...o.own.slice(0,3).map(j=>KR.card(j,{own:1})),...o.C.slice(0,4).map(j=>KR.card(j))],
   p=pop(`<h2 class="ph">ほかの手</h2><section class="src"><small>戦い方</small><p>${W.s}</p>${W.n?`<p>${W.n}</p>`:''}${kei?`<button id="mkk">${KEI.NM[kei]}を、稽古する</button>`:''}</section>
   ${o.Q.v>o.v*1.02?`<div class="sda"><button class="sdr" id="mup"><img src="art/i8.webp" alt=""><span><b>装備を整えて再戦</b><small>${o.Q.t}</small></span><i class="ar"></i></button></div>`:''}
   ${K.length?`<h3>${B[bKey(r)].n}に、よく効く神器</h3><div class="krl">${K.join('')}</div>`:''}${y}
   ${o.H.length?`<h3>強くなる手</h3><div class="sda">${o.H.map((h,i)=>`<button class="sdr" data-h="${i}"><img src="${h.im}" alt=""><span><b>${h.t}</b><small>${h.s}</small></span><i class="ar"></i></button>`).join('')}</div>`:''}`);p.firstChild.classList.add('sdf');YK.bind(p);
  const cl=f=>()=>{sfx('ui');p.hidden=true;f()};if($('#mkk'))$('#mkk').onclick=cl(()=>KEI.re(kei,()=>{show('result')}));if($('#mup'))$('#mup').onclick=cl(()=>SR.bestGo(o.Q,o.go,'整えて再戦'));
  p.querySelectorAll('[data-h]').forEach(e=>e.onclick=cl(()=>o.H[+e.dataset.h].f(o.view)));p.querySelectorAll('[data-kr]').forEach(e=>e.onclick=cl(()=>{const j=e.dataset.kr;if(!KR.has(j))return KR.go(j,KR.dg(where(j).a,1));MQ.sheet(Object.assign(MQ.sgJ(a,d,j),{keep:o.keep}),o.go,'替えて再戦')}))},

 /* 門の錠（第一章のおわりの試練） */
 kd(r,win){SR.end();SR.cur={k:MQ.key(),f:()=>SR.kd(r,win)};const i=r.kd,t=TRI[i-1],n=KADO.nx(),again=()=>SR.kd(r,win),AD=i===5&&win?(HB.triSay(r)||{}).t||'':'',tr=/tri/.test(KEI.rb(r)),go=()=>{SR.tal();KADO.go(i,!!r.boss)};
  if(win){$('#rs').innerHTML=SR.win({g:t.a,b:t.a,h:`${KADO.nm(i)}が、外れた`,sm:1,s:`「${t.n}」`,hero:SR.hero(r,true),rh:`<div class="srw kd"><div><small>門の錠</small><p>${KADO.locks(KADO.jo())}</p></div>${r.gy>0?`<div><small>福玉</small><p><em>＋${r.gy}</em></p></div>`:''}</div>${AD?`<p class="srn"><b>三連</b>　${AD}</p>`:''}`,d:SR.dl(r),acts:SR.nfB(r)+SR.go1('r1',n?{b:KADO.ti(n).a,s:`次は、${KADO.nm(n)}`,t:KADO.ti(n).n}:{b:'c3',s:'門が、ひらいた',t:'門の奥へ',e:'第二章「神の庭」'},SR.ask(r))+SR.row([AD&&tr&&['r4','三連の稽古'],['r3','出陣画面へ']])});$('#r1').onclick=()=>{sfx('ui');n?KADO.pop(n):tale()};SR.nfOn(r,null,again)}
  else{const W=KR.why(r),v=kmNow(),Q=SR.best(S.area,S.dg,1),up=Q.v>v*1.1,pw=up&&W.k==='km'&&W.y==='gear',ka=KAE.of(r,W),k=ka?'':i===5&&tr?'tri':W.k==='mk'&&KEI.can('dodge')?'dodge':'';
   $('#rs').innerHTML=SR.lz({g:t.a,b:t.a,s:`${KADO.nm(i)}　「${t.n}」`,h:`あと <b>${r.boss?Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100)):100}%</b>`,p:(q=>q?q.b:'<u>負けるほど、</u><u>門の光が強くなる</u>')(KAE.got(r)),W,n:(W.n||W.s).replace(/^つぎは　/,''),nb:ka?KAE.bt(r,W):!up&&k?`<button id="r4">${k==='tri'?'三連を':'見切りを'}、稽古する</button>`:'',d:SR.dl(r),acts:(pw?SR.cta('r1','装備を整えて再戦',Q.t,`押す力 ${(Q.v/Math.max(.01,v)).toFixed(1)}倍`)+`<button id="r0" class="rsg"><b>今の装備で再戦</b></button>`:SR.cta('r1','今の装備で再戦',r.boss?'主の前から、すぐ始まる':'')+(up?`<button id="r0" class="rsg"><b>装備を整えて再戦</b><small>押す力 ${(Q.v/Math.max(.01,v)).toFixed(1)}倍</small></button>`:''))+SR.row([up&&k&&['r4',k==='tri'?'三連の稽古':'見切りの稽古'],['r2','装備'],['r3','出陣画面へ']])});
   const eg=()=>SR.bestGo(Q,go,'整えて再戦');$('#r1').onclick=()=>{sfx('ui');pw?eg():go()};if($('#r0'))$('#r0').onclick=()=>{sfx('ui');pw?go():eg()};if($('#r4'))$('#r4').dataset.k=k;KAE.on(r,W,go)}
  if(win&&$('#r4'))$('#r4').dataset.k='tri';show('result');sfx(win?'lv':'hurt');if($('#r2'))$('#r2').onclick=()=>home('eq');$('#r3').onclick=()=>home();$('#rdt').onclick=()=>{sfx('ui');SR.det(r,win,again)};KEI.rg(r,win?again:()=>KADO.go(i,1))},
};
/* 戦果と、いまの装備を合わせる（第13版）。戦果の上に開いた窓（着替えの手本・装備を整える・くわしい戦果・神器の詳細 など）が閉じた時、装備か固定が変わっていたら、いまの形で描き直す。
   描き直しは、画面だけ（ほうび・師匠の声・主役の演出は、もう一度しない） */
SR.sync=()=>{if(scr!=='result'||!SR.cur||LOAN||!$('#dt').hidden)return;if(SR.cur.k!==MQ.key())SR.cur.f()};
new MutationObserver(SR.sync).observe(document.getElementById('dt'),{attributes:true,attributeFilter:['hidden']});
// 負けた画面の主の絵：縦に積んで、絵が高さ150より大きく置ける時だけ、縦に積む（中身が変わった時と、画面の大きさが変わった時に測り直す）
SR.tall=()=>{const e=document.querySelector('#rs .sen.los'),i=e&&e.querySelector('.srl img'),R=document.getElementById('result');if(!i||!R.clientHeight)return;e.classList.add('tl');if(i.clientHeight<150||R.scrollHeight>R.clientHeight+1)e.classList.remove('tl')};
new MutationObserver(SR.tall).observe(document.getElementById('rs'),{childList:true});addEventListener('resize',SR.tall);
document.addEventListener('pointerdown',e=>{SR.xy=[e.clientX,e.clientY];SR.gd=SR.fx&&SR.pr?1:0;SR.ga=SR.gd&&SR.au?1:0;SR.end()},true); // どこかを押したら、演出は終わりの形へ（そろう演出を飛ばした時は、その同じタップでは「よみがえらせる」を押せない）
/* よみがえった直後の、押しまちがい（第9版で直した）
   ・自動でよみがえる所を飛ばした、その同じタップは、飛ばすだけ（SR.ga）
   ・よみがえってから0.45秒だけ、入れかわって出たボタンを押したことにしない。待つのは、よみがえった時から数えて0.45秒きり。押しても のびない（前は、押すたびに のびて、連打の間ずっと押せなかった） */
/* 比べる窓を閉じた連打のつづき（第10版）：同じ所を、間を0.28秒より空けずに押しつづけている間だけ、下に出たボタンを押したことにしない（2秒まで）。ほかの所は、0.45秒で押せる */
SR.lkS=()=>{SR.lk();SR.sp=SR.xy||null;SR.sn=SR.rt};
document.addEventListener('click',e=>{if(!e.isTrusted||!e.target.closest)return;const no=()=>{e.stopPropagation();e.preventDefault()};if(SR.ga){SR.ga=0;return no()}const n=performance.now();if(SR.sp){if(n-SR.rt<2000&&n-SR.sn<280&&Math.hypot(e.clientX-SR.sp[0],e.clientY-SR.sp[1])<30){SR.sn=n;return no()}SR.sp=null}if(SR.rt&&performance.now()-SR.rt<450&&e.target.closest(SR.ra?'#rs button':'#rdt,#rcm,#rs .srg button'))no()},true);
