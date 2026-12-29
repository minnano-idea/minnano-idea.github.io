'use strict';
/* ===== 出陣の支度（第6版）=====
   出陣の画面は「だれを狩るか・何が手に入るか・どこを押せば戦えるか」だけ。押せる所は6つ：
     ①メニュー（右上） ②狙える神器 ③出陣 ④狩場 ⑤装備 ⑥稽古
   ・地と危険度をえらぶ・解放の条件・初回のほうび・約束の1本・主の秘宝・道中から＝「狩場」
   ・手合わせ・師匠の試練・門の試練・三連の稽古＝「稽古」　・特性・図鑑・福引・設定・タイトル＝「メニュー」
   ・主を絵で見せる所には、文字もボタンも重ねない（地の名は右の柱、カイは左下の足もと）
   ・知らせの1行（SD.nt）は、必要な時に1つだけ：門の試練 → 格上の相手 */
const SD={
 // 主の絵の置き方 [横にずらす%, 上から%, 大きさ]。顔・武器が、カイと地の名にかくれない所
 PX:[[0,8,1],[2,3,.96],[.5,2,1],[3,0,.96],[1,1,1.02],[2,6,.97],[1,3,1],[0,2,1],[0,2,1],[1,1,1],[0,2,1.02],[0,2,1.02]],
 IC:{map:'<path d="M3 6.5 10 4l8 3 7-2.6v17.2L18 24l-8-3-7 2.6z"/><path d="M10 4v17M18 7v17"/>',eq:'<path d="M23.5 4.5 11 17M4 24l4.2-4.2"/><path d="m7.6 15.4 5 5M23.5 4.5l-1.6 5.2-9.6 9.6-3.6-3.6 9.6-9.6z"/>',ke:'<path d="M3 6.4c7 1.9 15 1.9 22 0M5 11h18M8.6 7.6 7.4 24M19.4 7.6 20.6 24M14 7.8V11"/>',bk:'<path d="M17 5 8 14l9 9"/>',mn:'<path d="M4 7h20M4 14h20M4 21h20"/>'},
 ic:k=>k==='gs'?`<img src="${YM.face()}" alt="">`:`<svg viewBox="0 0 28 28" aria-hidden="true">${SD.IC[k]}</svg>`,
 /* --- 道中から行くか、主の前から行くか（主に負けた後だけ、えらべる）---
    ・合戦のために狩る神器を、道中の敵が背負っている間は、はじめから「道中から」（第13版。前は、主の前から始まって、狙いの敵に会えない事があった）。手に入れたら、ふだんどおり
    ・約束の1本を背負った獣が道中にいる地も、はじめから「道中から」
    ・えらび直した分（wy）は、その地・その危険度・その狩りの間だけ。別の狩りへは持ちこさない */
 wy:null,
 hj(a=S.area){const y=YM.y();return y&&y.a===a&&!YM.got(y)&&!where(y.j).boss?y.j:null}, // この地の道中で狩る、合戦のための神器（無ければ null）
 wk:()=>[S.area,S.dg,SD.hj()||''].join('-'),
 mob(){const a=S.area;if(!RB.ok(a,S.dg))return 0;if(SD.wy&&SD.wy[0]===SD.wk())return SD.wy[1];if(SD.hj())return 1;const y=a<6?YK.at(a):null;return y&&!y.q.boss&&!y.q.any?1:0},
 // えらぶ2つ。狩りの間は、出陣の上にも出す（絵で、だれから始まるかが分かる）
 way(j,k){const m=SD.mob();return j?`<div class="sdy hy" role="radiogroup" aria-label="どこから始めるか"><button data-y="1" role="radio" aria-checked="${!!m}" class="${m?'on':''}"><img src="${where(j).img}" alt=""><span><b>道中から</b><small>${where(j).n}がいる</small></span></button><button data-y="0" role="radio" aria-checked="${!m}" class="${m?'':'on'}"><img src="art/b${S.area}.webp" alt=""><span><b>主と再戦</b><small>道中を、飛ばす</small></span></button></div>`:`<div class="seg sdy"><button data-y="0" class="${m?'':'on'}">主の前から</button><button data-y="1" class="${m?'on':''}">道中から</button></div>`},
 wayB(o,re){o.querySelectorAll('[data-y]').forEach(e=>e.onclick=()=>{sfx('ui');SD.wy=[SD.wk(),+e.dataset.y];re()})},
 go(){sfx('ui');RB.go(S.area,S.dg,SD.mob())},
 // --- 狙える神器の1行：約束の1本 → 狙っている神器 → この地の主の神器 ---
 pz(a,d){const y=a<6?YK.at(a):null;if(y)return{j:y.j,t:'約束の1本',e:'1回で必ず',g:1};
  const j=S.aim;if(j&&J[j]&&!J[j].ev&&!J[j].mo&&!hvJ(j)){const w=where(j);if(!w.any&&w.a===a)return{j,t:'狙っている神器',e:KR.need&&EKI[j]?KR.need(j)===1?'1回で必ず':`あと${KR.need(j)}回で必ず`:w.boss&&rvDrop(j,a)?'必ず出る':'',g:1}}
  const k=B[a].j;return{j:k,t:j===k?'狙っている神器':hvJ(k)?'この主の神器':'狙える神器',e:rvDrop(k,a)?'必ず出る':'',g:j===k?1:0}},
 // 欠片の進みぐあい。集め始めた主の神器だけ、同じ行の右はしに小さく（0の時と、もう持っていて狙っていない時は出さない）
 fg(j){const n=S.frag[j]||0;if(!n||!where(j).boss||hvJ(j)&&S.aim!==j)return'';return n>=FRAG?'<small class="fgr full">欠片が、そろった</small>':`<small class="fgr"><u><s style="width:${n/FRAG*100}%"></s></u>欠片 ${n}/${FRAG}</small>`},
 // --- 知らせの1行。0か1つ ---
 nt(st,kt){const ym=YM.nt();if(ym)return ym;const a=S.area,n=KADO.nx();if(n){const t=KADO.ti(n);return{k:'kd',h:`<small>${KADO.nm(n)}</small><b>「${t.n}」</b>${KADO.locks(n-1)}`,f:()=>KADO.pop(n)}}
  if(!kt||kt[0]!=='強敵')return null;const gm=a>5?Math.round(Math.min(2,st.gm)*100):100;
  if(gainReady())return{k:'wn',h:'<b>手ごわい相手</b><small>もっと強い装備がある</small>',f:()=>SD.tab('eq')};
  if(gm<100)return{k:'wn',h:`<b>神格が、足りない</b><small>神への傷 いま${gm}%</small>`,f:shinPop};
  if(a<6&&KR.L(a).some(j=>KR.has(j)&&!KR.worn(j)))return{k:'wn',h:'<b>手ごわい相手</b><small>効く神器を持っている</small>',f:()=>SD.tab('eq')};
  return S.dg>1?{k:'wn',h:'<b>手ごわい相手</b><small>危険度を下げてもよい</small>',f:()=>SD.map()}:null},
 tab(t){tab=t;render();$('#pg').scrollTop=0},
 // ===== 主の息と、カイのマフラー（第14版。絵は同じ物。のばさない・待たせない・指をじゃましない） =====
 // 息の出る所（左右を返した絵の中の割合）と、息の色
 IK:[[.12,.47,'#ffe9d8'],[.06,.46,'#dff6ff'],[.25,.35,'#ffe45e'],[.28,.24,'#ff9a4a'],[.36,.23,'#c08bff'],[.04,.41,'#dbe6ff'],[.14,.38,'#bfe6ff'],[.28,.36,'#dff8ff'],[.3,.46,'#c4e79a'],[.19,.34,'#b45aff'],[.3,.25,'#d8d0ff'],[.1,.25,'#ffb02a']],
 iki(i){const b=$('#scn .bs'),o=$('#scn .ib'),K=SD.IK[i],P=SD.PX[i];if(!b||!o)return;const f=()=>{if(!o.isConnected||!b.naturalWidth)return;const W=b.offsetWidth,H=b.offsetHeight,k=Math.min(W/b.naturalWidth,H/b.naturalHeight),w=b.naturalWidth*k,h=b.naturalHeight*k,x=(W-w)/2+w*K[0],y=(H-h)*.62+h*K[1];o.style.cssText=`left:${W/2+(x-W/2)*P[2]+W*P[0]/100}px;top:${H*.6+(y-H*.6)*P[2]+H*P[1]/100}px;--c:${K[2]}`;o.classList.add('on')};if(b.complete)f();b.addEventListener('load',f);if(!SD.ikF)addEventListener('resize',()=>SD.ikF());SD.ikF=f},
 // マフラーと髪の先だけを、風でゆらす（体は動かさない）。光とゆれをおさえている人には、動かさない
 kaze(){const m=$('#scn .hr');if(!m||KG.calm()||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const go=()=>{if(!m.isConnected)return;const W=m.naturalWidth,H=m.naturalHeight;if(!W)return;const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},pt=(x,L)=>{x.beginPath();L.forEach(p=>x.lineTo(p[0],p[1]));x.closePath()},
   MF=[[0,0],[248,0],[248,60],[262,92],[262,112],[238,106],[214,104],[200,102],[170,91],[158,83],[112,82],[60,90],[0,90]],KM=[[248,0],[345,0],[345,96],[326,96],[312,112],[290,116],[262,112],[262,92],[248,60]];
   let q=SD.kzL;if(!q){const cut=(L,no)=>{const c=cv(W,H),x=c.getContext('2d');if(no){x.drawImage(m,0,0);x.globalCompositeOperation='destination-out'}pt(x,L);x.fill();if(!no){x.globalCompositeOperation='source-in';x.drawImage(m,0,0)}return c};q=SD.kzL=[cut(MF,1),cut(MF),cut(KM)]}
   const T=26,c=cv(W,H+T),x=c.getContext('2d');c.className='hr';c.setAttribute('role','img');c.setAttribute('aria-label','カイ');let l=0;const t0=performance.now(),dr=n=>{if(!c.isConnected||tab!=='home')return;if(!c.offsetParent)return void setTimeout(()=>requestAnimationFrame(dr),400);/* 戦いの後ろなど、見えない間は描かない（0.4秒ごとに見えるか確かめるだけ） */requestAnimationFrame(dr);if(document.hidden||n-l<33)return;l=n;const t=(n-t0)/1000;x.clearRect(0,0,W,H+T);x.drawImage(q[0],0,T);
    for(let i=0;i<262;i+=3){const e=1-i/262,w=e**1.25;x.drawImage(q[1],i,0,3,120,i,T+Math.sin(t*4.1+i*.03)*9*w+Math.sin(t*1.7+i*.012)*5*w,3.4,120)}
    for(let i=246;i<345;i+=3){const w=(1-(i-246)/99)**1.4;x.drawImage(q[2],i,0,3,118,i,T+Math.sin(t*5.3+i*.05)*2.2*w,3.4,118)}};
   m.replaceWith(c);dr(t0+40)};if(m.complete)go();else m.addEventListener('load',go,{once:true})},
 // ===== 出陣の画面 =====
 home(st){YM.y();/* 期限の切れた狩りは、ここで片づける（元の狩場へ） */if(!unlocked(S.area)){let n=S.area>5&&ch2()?6:0;for(let i=n;i<n+6;i++)if(unlocked(i))n=i;S.area=n}const i=S.area,a=A[i],b=B[i];S.dg=clamp(S.dg,1,mxD(i));const d=S.dg,w=weakOf(i,d),rv=rvO(i,d),kt=S.clear[0]||i?kmTag(i,d):null,z=SD.pz(i,d),nt=SD.nt(st,kt),P=SD.PX[i],mob=SD.mob(),hj=SD.hj(),sea=(x=>x&&x.k!=null?x:null)(KY.sea());
  $('#pg').className='sd';$('#pg').innerHTML=`<div class="sdb" style="background-image:url(art/g${i}.webp)"></div>${sea?`<div class="emb sea">${Array.from({length:8},(_,n)=>`<i style="left:${(n*83)%100}%;--d:${9+n%5}s;--w:${-(n*1.7)%9}s;background:center/contain no-repeat url(${KY.pic(sea.k,9,n%2)})"></i>`).join('')}</div>`:''}
  <header class="sdh"><p class="sdl"><small>レベル</small><b class="${S.ld?'ldn':''}">${LVe()}</b><i><u style="width:${xpP()}%"></u></i></p><p class="sdc"><small>第${i>5?'二':'一'}章</small>${CHN[i>5?1:0]}</p><button id="mn" aria-label="メニュー">${SD.ic('mn')}${SD.dotM()?'<i class="dot"></i>':''}</button></header>
  <section class="sds" id="scn"><img class="bs" src="art/b${i}.webp" alt="${b.n}" style="--x:${P[0]}%;--y:${P[1]}%;--s:${P[2]}"><span class="ib" aria-hidden="true"><i></i><i></i></span><h1 class="vt">${a.n}</h1><em class="${rv?'rv':S.clear[i]?'ok':''}">${rv?'再戦':S.clear[i]?'討伐':'未踏'}</em><img class="hr" src="art/h3.webp" alt="カイ"></section>
  <section class="sdp"><div class="sdw"><h2>${b.n}</h2>${rv?`<small>前は、あと ${rv.best}%</small>`:''}<p>弱点 <b style="color:${EL[w].c}">${EL[w].n}</b></p></div>
  <button id="tg" class="sdz ${z.g?'g':''}" aria-label="${z.t}　${sn(z.j)}"><img src="${iicon({j:z.j})}" class="${S.jdex[z.j]?'':'dm'}" alt=""><span><small>${z.t}</small><b>${sn(z.j)}</b></span>${z.e||SD.fg(z.j)?`<em>${z.e}${SD.fg(z.j)}</em>`:''}<i class="ar"></i></button>
  ${nt?`<button id="ntc" class="sdn ${nt.k}">${nt.h}<i class="ar"></i></button>`:''}
  ${hj&&RB.ok(i,d)?SD.way(hj):''}<button id="go" class="cta"><b class="yo" data-yo="しゅつじん">出陣</b><span>危険度 ${d}${hj?`　${mob||!RB.ok(i,d)?where(hj).n+'がいる道中から':'主の前から'}`:RB.ok(i,d)?`　${mob?'道中から':'主の前から'}`:''}</span></button></section>`;SD.wayB($('#pg'),render);SD.iki(i);SD.kaze();
  $('#go').onclick=SD.go;$('#mn').onclick=()=>{sfx('ui');menu()};$('#tg').onclick=()=>{sfx('ui');jPop(z.j)};if($('#ntc'))$('#ntc').onclick=()=>{sfx('ui');nt.f()};
  // 絵を横へはらうと、となりの地（えらぶ所は「狩場」。前からの操作も残す）
  const s=$('#scn');let sx=null;s.onpointerdown=e=>sx=e.clientX;s.onpointerup=e=>{if(sx!==null&&Math.abs(e.clientX-sx)>60){const n=S.area+(e.clientX<sx?1:-1);if(n>=0&&n<12&&(n>5)===(S.area>5)&&unlocked(n))SD.at(n)}sx=null}},
 at(n){if(n===S.area)return;sfx('ui');goTo(n);save();render()},
 // ===== 下の帯：出陣の画面では3つ。ほかの画面では「もどる」と「メニュー」 =====
 YO:{狩場:'かりば',装備:'そうび',稽古:'けいこ',合戦:'かっせん'}/* 毎回押すボタンの読み。字は data-yo に置く（ボタンの名前そのものは変えない。data-y は「道中から／主の前から」の印なので使わない） */,
 nav(){const h=tab==='home',ke=[0,1,2,3,4,5].some(RB.can),L=h?[['map','狩場',SD.dotA(),SD.map],['eq','装備',SD.dotE(),()=>SD.tab('eq')],['ke','稽古',ke&&SD.dotK(),SD.keiko],...YM.on()?[['gs','合戦',!YM.met(),()=>YM.enter()]]:[]]:[['bk','出陣の支度へ',0,()=>{if(tab==='eq')S.inv.forEach(i=>delete i.nw);SD.tab('home')}],['mn','メニュー',SD.dotM(),()=>menu()]];
  const o=$('#nav');o.className=h?L.length>3?'n4':'n3':'n2';o.style.gridTemplateColumns='';o.innerHTML=L.map(([k,n,dt])=>`<button data-t="${k}">${SD.ic(k)}<span${SD.YO[n]?` class="yo" data-yo="${SD.YO[n]}"`:''}>${n}</span>${dt?'<i class="dot" aria-label="新しい知らせ"></i>':''}</button>`).join('');
  o.querySelectorAll('button').forEach((e,i)=>e.onclick=()=>{sfx('ui');L[i][3]()})},
 // 点を付ける時（いつも付いていると、だれも見なくなる。今ならできる事が新しくある時だけ。理由は、開いた先で見せる）
 big:q=>q.B.v>q.A.v*1.25||q.B.h>q.A.h*1.25, // 着替えると、押す力か体力が2割5分より上がる
 dotM:()=>tp()>0||gOn()&&gFree(),
 dotE:()=>S.inv.some(canAw)||(q=>!!q&&SD.big(q))(gainReady()),
 dotA:()=>YK.all().some(v=>!(x=>x&&x.j)(YK.at(S.area)))||!!S.rv&&(S.rv[0]!==S.area||S.rv[1]!==S.dg)&&KR.on(...S.rv)&&KR.rdy(),
 dotK:()=>!!TEA.nw(),
 // ===== 狩場：地・危険度・解放の条件・初回のほうび =====
 map(c){const q=typeof c==='number'?c:S.area>5?1:0,o=pop(`<div id="sdm"></div>`);o.firstChild.classList.add('sdf');SD.mapD(q)},
 mapD(c){const o=$('#sdm');if(!o)return;const a=S.area,d=S.dg,mx=mxD(a),on=(a>5?1:0)===c,sel=!!S.clear[1]&&mx>1,b=B[a],lw=law(a,d),tw=a<6?KADO.tw(a,d):null,nx=KADO.nx(),kt=S.clear[0]||a?kmTag(a,d):null,top=o.parentNode.scrollTop;
  const op=[];if(d===mx){if(!S.clear[a]&&a%6<5)op.push(`「${A[a+1].n}」への道が、ひらく`);else if(a===5&&!ch2())op.push(`門の錠が、外れる${KADO.locks(KADO.jo())}`);if(S.clear[1]||a===1)op.push(`危険度${mx+1}が、えらべるようになる`)}
  const mk=i=>{const y=YK.all().map(v=>v.j&&YK.L(v).includes(v.j)?where(v.j).a===i?v.j:null:null).find(x=>x)||(i<6&&YK.at(i)||{}).j;if(y)return`約束の1本「${sn(y)}」`;if(nx&&KADO.ti(nx).a===i)return`${KADO.nm(nx)}「${KADO.ti(nx).n}」`;if(S.rv&&S.rv[0]===i&&rvO(...S.rv))return`リベンジ待ち　${dn(S.rv[1])}・あと${rvO(...S.rv).best}%`;const j=S.aim;return j&&J[j]&&!J[j].ev&&!J[j].mo&&!hvJ(j)&&!where(j).any&&where(j).a===i?`狙っている「${sn(j)}」`:''};
  o.innerHTML=`<h2 class="ph">狩場</h2>${ch2()&&S.c2?`<div class="chs">${CHN.map((n,i)=>`<button data-c="${i}" class="${c===i?'on':''}"><small>第${i?'二':'一'}章</small>${n}</button>`).join('')}</div>`:''}
  ${on?`<div class="sdd"><div class="sd1"><span><small>${a>5||S.clear[a]||a?A[a].n:A[0].n}　${b.n}</small><b>危険度 ${d}</b>${kt?`<i class="k${kt[0]}">${kt[1]}</i>`:''}</span>${sel?`<div><button data-d="${d-1}" ${d>1?'':'disabled'} aria-label="危険度を下げる">−</button><button data-d="${d+1}" ${d<mx?'':'disabled'} aria-label="危険度を上げる">＋</button>${mx>2&&d<mx-1?`<button data-d="${mx}" class="mxb">最高 ${mx}</button>`:''}</div>`:''}</div>
   ${lw?`<p><b>${lw.n}</b>　${lw.d}</p>`:tw?`<p><b>${tw.n}</b>　${tw.d}</p>`:''}
   ${op.length?`<p class="op"><small>はじめて越えると</small>${op.map(x=>`<span>${x}</span>`).join('')}${gOn()?`<span>福玉 <b>+${dgGy(d)}</b></span>`:''}</p>`:''}
   ${RB.ok(a,d)?SD.way(SD.hj()):''}
   ${hhRv()&&S.clear[a]||hhN(a)?`<button id="shh" class="sdr"><img src="art/z${a}.webp" class="${hhN(a)?'':'q'}" alt=""><span><b>主の秘宝</b><small>${hhN(a)?hhN(a)>=3?'超になっている':`${hhN(a)}つ持っている`:'ごくまれに落とす'}</small></span><em>${hhRv()?pct(hhRate(d)):''}</em><i class="ar"></i></button>`:''}</div>`:''}
  ${on?KR.mtl(a):''}
  <div class="sda">${[0,1,2,3,4,5].map(n=>{const i=n+c*6,u=unlocked(i),m=u?mk(i):'',w=u?weakOf(i,goDg(i)):1;/* 弱点は危険度で変わる。その地を押した時の危険度で見せる */return`<button class="sdr ${i===a?'on':''}" data-a="${i}" ${u?'':'disabled'}><img src="art/b${i}.webp" class="${u?'':'q'}" alt=""><span><b>${u?A[i].n:'？？？'}</b><small>${u?`${B[i].n}　弱点 <u style="color:${EL[w].c}">${EL[w].n}</u>`:`${unlocked(i-1)?A[i-1].n+'の主':'前の地の主'}を討つと、ひらく`}</small>${m?`<small class="mk">${m}</small>`:''}</span><em>${!u?'':i===a?'いま、ここ':`${S.clear[i]?S.clear[1]?`討伐は${S.clear[i]}まで`:'討伐':'未踏'}${S.clear[1]?`<b>${dn(goDg(i))}へ</b>`:''}`}</em></button>`}).join('')}</div>
  ${S.clear[0]&&!(ch2()&&S.c2)?`<p class="lead sdq">第二章　${S.clear[5]?'門の錠 '+KADO.locks(KADO.jo()):'第一章の、門の向こう'}</p>`:''}${gOn()&&dayW()?'<p class="lead sdq">今日の1勝目　<b>福玉 +20</b></p>':''}`;
  const re=()=>{save();render();SD.mapD((S.area>5?1:0))};o.parentNode.scrollTop=top;KR.bind(o,a);YK.bind(o);if($("#shh"))$("#shh").onclick=()=>{sfx('ui');hhSheet()};
  o.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{sfx('ui');SD.mapD(+e.dataset.c)});o.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{sfx('ui');S.dg=DGP[S.area]=+e.dataset.d;re()});SD.wayB(o,re);
  o.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{const n=+e.dataset.a;$('#dt').hidden=true;if(n===S.area){sfx('ui');render()}else SD.at(n)})},
 // ===== 稽古：手合わせ・師匠の試練・門の試練・三連の稽古 =====
 ato:()=>WAZA.filter(v=>S.waza[v.k]&&KEI.can(v.k)&&!(S.kei||{})[v.k]),
 keiko(){const te=[0,1,2,3,4,5].filter(RB.can),n=TEA.nw(),tr=S.te||{},w=Object.keys(tr).filter(k=>tr[k].m&1).length,L=[
   // 会得した時に「あとで」にした技（第12版）。師匠が1手ずつ教える、はじめの稽古をここから始められる
   ...SD.ato().map(v=>['w:'+v.k,true,'m2','「'+v.n+'」を試す','師匠が、1手ずつ教える','まだ','']),
   ['f',te.length>0,'b'+(te.length?te.includes(S.area)?S.area:te[te.length-1]:0),'自由手合わせ','いまの神器で挑む。負けても、減らない',te.length?`勝った相手 ${w}`:'','「宵の竹林」の主を討つと、ひらく'],
   ['s',te.length>0,'b0','師匠の試練','力も刀も同じ条件。うでだけの勝負',te.length?`星 ${SIS.sum()} / 18`:'','「宵の竹林」の主を討つと、ひらく'],
   ['r',RD.any(),'b5','門の試練','第一章のおわりの試練に、もう一度','','門の錠を外すと、ひらく'],
   ['t',KEI.met()&&!!KEI.T.tri,'h3','三連の稽古','三つ見切って、最後の一太刀','','狼の「三連の一閃」に出会うと、ひらく'],
   // 一度できた技も、何度でも。続けて何回できるかを数える
   ...WAZA.filter(v=>S.waza[v.k]&&KEI.can(v.k)&&(S.kei||{})[v.k]).map(v=>['v:'+v.k,true,'m2',v.n+'の稽古','続けて何回できるか。何度でも',(S.keb||{})[v.k]?`最高 ${S.keb[v.k]}`:'',''])];
  const o=pop(`<h2 class="ph">稽古</h2><div class="sda">${L.map(([k,ok,im,t,s,e,no])=>`<button class="sdr" data-k="${k}" ${ok?'':'disabled'}><img src="art/${im}.webp" class="${ok?'':'q'}" alt=""><span><b>${t}${ok&&n===k?'<i class="nw">新しい</i>':''}</b><small>${ok?s:no}</small></span>${ok&&e?`<em>${e}</em>`:''}${ok?'<i class="ar"></i>':''}</button>`).join('')}</div>`);o.firstChild.classList.add('sdf');
  o.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{sfx('ui');const k=e.dataset.k;if(k[1]===':'){o.hidden=true;return KEI.run(k.slice(2),()=>{home();SD.keiko()},k[0]==='v'?1:0)}if(k==='t'){o.hidden=true;return KEI.run('tri',()=>{home();SD.keiko()},1,{back:'もどる'})}TEA.pop(k,k==='r'?null:S.area<6?S.area:null)})},

};
