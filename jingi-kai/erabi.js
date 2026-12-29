/* ===== 選んだ神器を守る（第5版）=====
   前は「つぎへ進む」などのたびに、いちばん強い組み合わせへ自動で着替えていたので、手で着けた神器（例：氷渡り）が、だまって別の神器（影踏み）に戻っていた。
   ・S.mq＝自分で選んだ品の番号。着けている間、自動の着替え（ready・kmFit・KR.wear）は、その品を外さない
   ・印が付くのは、神器を自分で着けた時だけ：比べる窓（MQ.cmp）で「装備する」／合体技を「組む」／負けた画面などで、名前の出ている神器を「着ける」。
     ふつうの装備には付けない（付けると、拾った強い装備にずっと替わらなくなる）。付けたい時は、装備の画面の「使い続ける」
   ・鍵（it.lock）は「売らない」だけ。前は鍵が「着けつづける」もかねていたので、はじめて開いた時に1回だけ、印へ引きつぐ
   ・主によく効く別の装備がある時は、着替えさせずに、すすめるだけ（MQ.sg）
   第6版：着替えは、すべて「変更計画」P を通す。画面に見せた P を、そのまま書く（MQ.go）。押したあとに、もう一度選び直すことはしない
     P＝{a,d 相手 / eqB,talB,mqB 着替えたあとの装備・特性・印（この通りに書く） / k0 計画した時の装備 / A,B 前と後の強さ / ch 替わる物 [前,後] / held 外れる印 / lost 消える合体技 / gain 組める合体技}
     MQ.plan(fr) いちばん強い組み合わせ（fr＝1なら、選んだ神器も替えてよい）　MQ.one(品,枠) 1か所だけ替えて、ほかの装備と印はそのまま */
let MQX=0; // 1の間だけ、印を無いものとして見つもる
const MQ={
 L(){if(!Array.isArray(S.mq)){const q=Object.values(S.eq||{}),L=[];for(const it of S.inv||[]){if((it.lock||it.cl)&&q.includes(it.id))L.push(it.id);if(it.cl){/* 合体技を組んだ時に、ゲームが付けた鍵。もう要らない */delete it.cl;delete it.lock}}S.mq=L}return S.mq},
 has:it=>!!it&&MQ.L().includes(it.id),
 hold:s=>!MQX&&MQ.has(eqItem(s)), // この枠は、自動では変えない
 any:()=>SLOTS.some(([s])=>MQ.has(eqItem(s))),
 fix(){const q=Object.values(S.eq);S.mq=MQ.L().filter(i=>q.includes(i))},
 add(...L){for(const it of L)if(it&&!MQ.has(it))MQ.L().push(it.id);MQ.fix()},
 del(it){S.mq=MQ.L().filter(i=>i!==it.id)},
 // 重ねて1つになった時：印も引きつぐ
 sub(a,b){if(MQ.has(a)){MQ.del(a);if(!MQ.has(b))MQ.L().push(b.id)}},
 free(f){const q=MQX;MQX=1;try{return f()}finally{MQX=q}},
 // 開いた時：試し斬りのとちゅうで閉じていたら、着ていた物へもどす
 load(){if(S.tro){try{const e=JSON.parse(S.tro),ok={};for(const s in e)if(S.inv.some(i=>i.id===e[s]))ok[s]=e[s];S.eq=ok}catch(e){}delete S.tro}MQ.L()},
 // これを着けると、いま出ている合体技のどれが消えるか
 lose(it,slot){const c0=calc().cb,e=S.eq,had=S.inv.includes(it);S.eq={...e};for(const k in S.eq)if(S.eq[k]===it.id)delete S.eq[k];S.eq[slot]=it.id;if(!had)S.inv.push(it);try{const c1=calc().cb;return c0.filter(c=>!c1.some(x=>x.k===c.k))}finally{S.eq=e;if(!had)S.inv.pop()}},
 // 手で着ける
 wear(it,slot){equip(it,slot);if(it.j)MQ.add(it);else MQ.fix();save()},
 ok:P=>!!P&&P.ch.length>0, // 替わる物がある
 key:()=>JSON.stringify([SLOTS.map(([s])=>S.eq[s]||0),MQ.L()]),
 // 装備・特性・印・出陣先を、いっさい変えずに f を試す
 box(a,d,f){MQ.L();const G0=g,L=LOAN,N=NOSAVE,q=[S.area,S.dg],e=S.eq,t=S.tal,m=S.mq;NOSAVE=true;g=null;LOAN=null;S.eq={...e};S.tal={...t};S.mq=m.slice();try{S.area=a;S.dg=d;return f()}finally{g=G0;LOAN=L;[S.area,S.dg]=q;S.eq=e;S.tal=t;S.mq=m;NOSAVE=N}},
 // eqB・talB へ替えた時の、変更計画
 // o.at＝1：そのまま進むと、残りの特性を自動で覚える道（戦果の画面から）。覚えたあとの強さで、いま・候補の両方を計る（P.nt＝覚える数）。書くのは talB のまま（覚えるのは、進む時）
 mk(eqB,talB,a,d,o){let nt=0;const snap=()=>{if(o&&o.at){const t=tp();autoTal();nt=t-tp()}return{eq:Object.values(S.eq),K:kpS(),v:kmNow(a,d),cb:calc().cb.slice()}},A=MQ.box(a,d,snap),B=MQ.box(a,d,()=>{S.eq={...eqB};S.tal={...talB};return snap()}),it=i=>S.inv.find(x=>x.id===i),out=A.eq.filter(i=>!B.eq.includes(i)).map(it).filter(Boolean),inn=B.eq.filter(i=>!A.eq.includes(i)).map(it).filter(Boolean),R=out.slice(),ch=inn.map(b=>{const i=R.findIndex(x=>x.k===b.k);return[i<0?null:R.splice(i,1)[0],b]}).concat(R.map(x=>[x,null]));
  return Object.assign({a,d,A,B,ch,nt,eqB:Object.fromEntries(Object.entries(eqB).filter(([,i])=>it(i)))/* もう持っていない品の番号は、書かない */,talB:{...talB},mqB:MQ.L().filter(i=>B.eq.includes(i)),k0:MQ.key(),held:out.filter(MQ.has),lost:A.cb.filter(c=>!B.cb.some(x=>x.k===c.k)),gain:B.cb.filter(c=>!A.cb.some(x=>x.k===c.k))},o)},
 // いちばん強い組み合わせ。fr＝1なら、選んだ神器も替えてよい
 plan(fr,a=S.area,d=S.dg){const q=MQ.box(a,d,()=>{const f=()=>ready(1);fr?MQ.free(f):f();return[{...S.eq},{...S.tal}]});return MQ.mk(q[0],q[1],a,d,{fr})},
 // 1か所だけ替える。ほかの枠の装備と印は、そのまま。神器なら、替えた物に印を付ける（自分で着けたのと同じ）
 one(it,s,a=S.area,d=S.dg,at){const e={...S.eq};for(const k in e)if(e[k]===it.id)delete e[k];e[s]=it.id;const P=MQ.mk(e,S.tal,a,d,{j:it.j,at});if(it.j)P.mqB=[...new Set(P.mqB.concat(it.id))];return P},
 // 選んだ神器のせいで、強い組み合わせに届いていない時だけ
 more(){if(!MQ.any())return null;const P=MQ.plan(1);return MQ.ok(P)&&P.held.length?P:null},
 // 見せた計画を、そのまま書く。見せたあとに装備が変わっていたら、書かずに false（作り直して、もう一度見せる）
 go(P){if(MQ.key()!==P.k0||Object.values(P.eqB).some(i=>!S.inv.some(x=>x.id===i)))return false;if(!P.keep){S.area=P.a;S.dg=P.d}S.eq={...P.eqB};S.tal={...P.talB};S.mq=P.mqB.slice();save();sfx('forge');MQ.kacha(P);return true},
 /* 着けた瞬間の手応え（第14版）：替えた神器が、体へはまって、属性の光がはじける。0.9秒で消える。指はすりぬける（待たせない） */
 kacha(P){if(SIM)return;const L=(P.ch||[]).map(c=>c[1]).filter(Boolean).sort((x,y)=>!!y.j-!!x.j).slice(0,3);if(!L.length)return;const o=document.querySelector('.kacha');if(o)o.remove();const e=document.createElement('div'),it=L[0],el=it.j?JEL[it.j]||0:it.el||0;e.className='kacha n'+L.length;e.dataset.el=el;e.setAttribute('aria-hidden','true');e.innerHTML=`<i></i>${L.map(x=>`<img src="${iicon(x)}" alt="">`).join('')}<b>${L.length>1?'着替えた':`「${MQ.nm(it)}」`}</b>`;document.body.append(e);if($('#result').hidden)MIY.sei(e,e.querySelector('img'),el,620);setTimeout(()=>{if(g&&!g.demo&&g.state==='play')return e.classList.add('b');
  /* 戦果の画面で着けた時は、いま見えている大きな絵の場所で動かし、その間は下の絵をかくす（同じ刀を2本・名前を2つ、重ねない） */
  const m=L.length===1&&!$('#result').hidden&&[...document.querySelectorAll('#rs .sgi>img')].find(x=>x.getAttribute('src')===iicon(it));if(!m)return $('#result').hidden||MIY.sei(e,e.querySelector('img'),el,620);
  const r=m.getBoundingClientRect(),z=Math.min(r.width,r.height),q=e.querySelector('img');e.classList.add('on');{const h=[...document.querySelectorAll('#rs .srh,#rs header')].filter(x=>x.offsetParent).map(x=>x.getBoundingClientRect().bottom).filter(y=>y<r.top+r.height/2);e.dataset.up=h.length?Math.round(r.top+r.height/2-Math.max(...h)):''}q.style.cssText=`left:${r.left+(r.width-z)/2}px;top:${r.top+(r.height-z)/2}px;width:${z}px;height:${z}px`;e.style.setProperty('--y',r.top+r.height/2+'px');m.style.visibility='hidden';setTimeout(()=>{m.style.visibility=''},640)/* 同じ場所・同じ大きさで入れかわる */;MIY.sei(e,q,el,620)},0);setTimeout(()=>e.remove(),950)},
 now(){autoTal()}, // 見つもり用：いまの装備のまま、残りの特性だけ覚えた時
 fit(){const P=MQ.plan(0);if(MQ.ok(P)&&!P.lost.length&&!P.held.length){S.eq={...P.eqB};S.tal={...P.talB}}else autoTal()}, // 見つもり用（kmTry の中だけで使う）
 say:P=>(L=>L.length?`${L.slice(0,2).map(x=>MQ.nm(x[1])).join('、')}${L.length>2?` ほか${L.length-2}つ`:''}に、着替えた`:'')(P.ch.filter(x=>x[1])),
 KN:{w:'武器',x:'超神器',h:'兜',b:'鎧',f:'靴',c:'護符'},
 kn:([x,y])=>MQ.KN[(y||x).k]||'装備',
 // 計画の中身を、短いことばで。例：武器「雪月花」→「焔喰」・固定「雪月花」が外れる・合体技「氷獄」が消える
 tx:P=>[...P.ch.map(c=>`${MQ.kn(c)} ${MQ.nm(c[0])} → <b>${MQ.nm(c[1])}</b>`),...P.held.length?[`<u>「${P.held.map(MQ.nm).join('」「')}」の固定が、外れる</u>`]:[],...P.lost.length?[`<u>合体技「${P.lost.map(c=>c.n).join('」「')}」が、消える</u>`]:[],...P.gain.length?[`合体技「${P.gain.map(c=>c.n).join('」「')}」が、組める`]:[]],
 nm:it=>it?it.j?JI.nm(it):iname(it):'なし',
 cbT:P=>`${P.lost.length?`<p class="mql">合体技「${P.lost.map(c=>c.n).join('」「')}」が、消える</p>`:''}${P.gain.length?`<p class="mqg">合体技「${P.gain.map(c=>c.n).join('」「')}」が、組める</p>`:''}`,
 // 「いちばん強くする」：替わる所を全部見せて、聞いてから
 strong(cb){let P=MQ.plan(0);if(!MQ.ok(P))P=MQ.more()||P;MQ.sheet(P,()=>{cb?cb():render()})},
 /* 強さの変わり方を、言葉を分けて見せる（第9版）
    ・最大HP＝戦いが始まる時の体力そのもの　・耐久力＝防御こみで、どれだけの攻撃に耐えられるか（最大HPより大きく動く事がある）。どちらも calc() の実際の値から
    ・画面の数字の単位は、敵のレベルで変わる（fe）。かならず、計った狩場 P.a・P.d の単位で書く（第10版。前は、出陣先の印のままの狩場の単位で書いて、試し斬り・実戦の数字と合わなかった）。どこの数字かは MQ.wh が1行で書く */
 lv:P=>g&&g.area===P.a&&g.dg===P.d?g.lv:stLv(P.a,P.d),
 wh(P){if(!A[P.a])return'';const h=g&&!g.dm?g.boon&&g.boon.x_heal:!omOn(P.a,P.d)&&(q=>q&&q.bo.includes('x_heal'))(RB.q(P.a,P.d));return`<p class="cpw0">「${A[P.a].n}」${omOn(P.a,P.d)?'の大物':`危険度${P.d}`}で、戦う時の強さ${P.nt?`<br>進む時に自動で覚える特性${P.nt}個も、入れてある`:''}${h?'<br>加護「命の泉」の分は、別に増える':''}</p>`},
 num(P){const A=P.A.K,B=P.B.K,u=MQ.lv(P),h=Math.round((B.H/A.H-1)*100),t=Math.round((B.h/A.h-1)*100),r=(n,s,x,y,q)=>`<p><small>${yom(n)}${s?`<i>${yom(s)}</i>`:''}</small><b>${x}</b><span class="${q>0?'u':q<0?'d':''}">${y}</span></p>`,
   L=[kp(A.v)!==kp(B.v)&&r('押す力','主を押し返す',`${kp(A.v)} → ${kp(B.v)}`,hpT(B.v/Math.max(.01,A.v)),B.v-A.v),h&&r('最大HP','',`${fe(A.H,u)} → ${fe(B.H,u)}`,hpT(B.H/A.H),h),t&&r('耐久力','防御こみ',`${fe(A.h,u)} → ${fe(B.h,u)}`,hpT(B.h/A.h),t)].filter(Boolean);return L.length?`${MQ.wh(P)}<div class="cpn">${L.join('')}</div>`:'<p class="lead">強さの数字は、ほとんど変わらない</p>'},
 // その神器と組める、持っている相手（いま着けていない物だけ）
 pal:(it,P)=>HU.cb(it.j).filter(x=>hvJ(x.o)&&!KR.worn(x.o)&&!P.gain.some(c=>c.k===x.c.k)).slice(0,1),
 /* 手に入れた神器・持っている神器を、今の装備と比べる窓（第8版 → 第9版で、ぜんぶの道をここへ集めた）
    通る道：入手の画面・勝利の画面・欠片の復元・神器の詳細（保留のあと）・装備の画面。どこから開いても、同じ計算（MQ.one）で同じ中身が出て、同じ MQ.go で書く
    ・替えるのは、その1か所だけ。外れる固定・消える合体技・組める合体技を、全部出す。強さの数字が下がる時も、そのまま出す
    ・「装備する」を押した時だけ書く。「変えない」・閉じた時・試し斬りでは、何も変わらない。進む先（地・危険度）も変えない（keep）
    ・護符の枠が2つともうまっている時は、どちらと替えるかを選べる
    a,d＝相手　end＝装備したあと　s0＝枠　o.no＝変えない時　o.l＝右の見出し */
 cmp(it,a,d,end,s0,o={}){if(!S.inv.includes(it))return(o.no||end)();const s=s0||(it.k==='c'?KR.slot1(it,a):it.k),C2=it.k==='c'&&s!=='x'&&!!eqItem('c1')&&!!eqItem('c2')&&!isEq(it),x=eqItem(s),P=Object.assign(MQ.one(it,s,a,d,o.at),{keep:1}),t0=performance.now(),j=it.j,
   ab=y=>!y?'何も、着けていない':y.j?jw(JI.ab(y)):(y.af||[]).length?`<ul>${y.af.slice(0,2).map(afl).join('')}</ul>`:'神器の技は、無い',
   cd=(y,l,c)=>`<div class="${c}"><small>${l}</small>${y?`<img src="${iicon(y)}" alt="">`:'<i class="em"></i>'}<b>${MQ.nm(y)}</b>${y&&!(y.j&&it.j)?`<em>レベル${ilv(y)}</em>`:''}${y&&y.j&&JI.mk(y)?`<em class="cpk">${JI.mk(y).replace('　','<br>')}</em>`:''}<div class="cpa">${ab(y)}</div></div>`,q=L=>`「${L.join('」「')}」`,pl=j?MQ.pal(it,P):[],gd=j&&typeof a==='number'&&unlocked(a)&&SR.good(j,a,d),
   w=pop(`<h2 class="ph">${s==='x'?'超神器':MQ.KN[it.k]}を比べる</h2>${C2?`<div class="cpc">${['c1','c2'].map(k=>`<button data-c="${k}" class="${k===s?'on':''}" aria-pressed="${k===s}">「${MQ.nm(eqItem(k))}」と替える</button>`).join('')}</div>`:''}<div class="cpr">${cd(x,'いま','a')}<u>→</u>${cd(it,o.l||'手に入れた','b')}</div>
   ${j&&MZ.BA[j]?`<p class="cpb"><i>得意</i><span>${jw(MZ.BA[j])}${gd?`<small>「${B[a].n}」に、よく効く</small>`:''}</span></p>`:''}${MQ.num(P)}
   <div class="cpl">${P.held.length?`<p class="mql">${q(P.held.map(MQ.nm))}の固定が、外れる</p>`:''}${MQ.cbT(P)}${pl.map(z=>`<p class="mqp">持っている「${JI.nm(JI.own(z.o))}」と組むと、「${z.c.n}」</p>`).join('')}</div>
   <div class="row cp3"><button id="mq0">変えない</button><button id="mqt">試し斬り</button><button class="pri" id="mq1">装備する</button></div>`);w.firstChild.classList.add('sdf','cpw');
  const ok=()=>performance.now()-t0>=350,/* 開いたのと同じ連打では、確定しない。待つのは、開いてから0.35秒きり */shut=()=>{w.hidden=true;w.onclick=null;if(typeof SR!=='undefined')SR.lkS()},/* 窓が消えた所に出るボタン（出陣画面へ、など）を、同じ連打で押さない。閉じてから0.45秒きり */no=()=>{shut();if(o.no)o.no()};
  w.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sfx('ui');MQ.cmp(it,a,d,end,b.dataset.c,o)});$('#mq0').onclick=()=>{if(!ok())return;sfx('ui');no()};w.querySelector('.x').onclick=no;w.onclick=e=>{if(e.target===w&&ok())no()};
  $('#mqt').onclick=()=>{if(!ok())return;sfx('ui');w.hidden=true;DM.own(it,P,()=>MQ.cmp(it,a,d,end,s,o))};
  $('#mq1').onclick=()=>{if(!ok())return;if(MQ.go(P)){shut();end();return}if(S.inv.includes(it))return MQ.cmp(it,a,d,end,s0,o);w.hidden=true;end()}},
 // 着替えると何が変わるかを、見せて聞く
 sheet(P,end,bt='着替える',hd='こう着替える'){const L=P.ch.slice().sort((x,y)=>(y[0]&&MQ.has(y[0]))-(x[0]&&MQ.has(x[0]))||!!(y[1]&&y[1].j)-!!(x[1]&&x[1].j)),im=x=>x?`<img src="${iicon(x)}" alt="">`:'<i class="em"></i>',o=pop(`<h2 class="ph">${hd}</h2>${MQ.num(P)}${MQ.cbT(P)}<div class="mqs">${L.map(c=>`<div><small>${yom(MQ.kn(c))}</small>${im(c[0])}<span>${MQ.nm(c[0])}${c[0]&&MQ.has(c[0])?'<em>固定が、外れる</em>':''}</span><u>→</u>${im(c[1])}<span>${MQ.nm(c[1])}</span></div>`).join('')}</div><p class="lead">ほかの装備は、そのまま</p><div class="row"><button id="mq0">変えない</button><button class="pri" id="mq1">${bt}</button></div>`);o.firstChild.classList.add('sdf');
  $('#mq1').onclick=()=>{if(MQ.go(P)){o.hidden=true;end();return}MQ.sheet(MQ.re(P),end,bt,MQ.old)};$('#mq0').onclick=()=>{sfx('ui');o.hidden=true};return o},
 re1(P){const c=P.ch.find(x=>x[1]&&x[1].j===P.j)||P.ch[0],it=c&&c[1];return it&&S.inv.includes(it)?MQ.one(it,it.k==='c'?KR.slot1(it,P.a):it.k,P.a,P.d):MQ.plan(0,P.a,P.d)},
 /* すすめる：選んだ神器を替えると、この主に、いまよりはっきり強くなる時だけ（1割より上）。着替えさせはしない。
    まず「1か所だけ替える」案をさがす。それで足りない時だけ、いくつかまとめて替える案（押すと、全部見せて聞く） */
 sg(a,d){if(!MQ.any())return null;const v0=MQ.box(a,d,()=>kmNow(a,d));let b=null;for(const[s]of SLOTS){const x=eqItem(s);if(!x||!MQ.has(x))continue;const C=S.inv.filter(i=>fits(i,s)&&!isEq(i)&&i.j!==x.j).sort((p,q)=>!!q.j-!!p.j||(q.aw||0)-(p.aw||0)||q.r-p.r||ilv(q)-ilv(p)).slice(0,8);for(const it of C){const v=kmTry(a,d,()=>{S.eq[s]=it.id});if(!b||v>b.v)b={v,it,s}}}
  if(b&&b.v>v0*1.1)return Object.assign(MQ.one(b.it,b.s,a,d),{v0});
  const P=MQ.plan(1,a,d);return P.held.length&&P.B.v>v0*1.1?Object.assign(P,{v0}):null},
 // 名前の出ている神器（この主に効く、持っている1本）に替える時
 sgJ(a,d,j){const it=KR.best(j);return MQ.one(it,KR.slot1(it,a),a,d)},
 /* 再戦のボタン（P があれば）。1か所だけなら、替わる所・外れる固定・消える合体技を、ボタンの中に全部書く。2か所より多い時は、押すと全部の一覧（MQ.sheet）を見せてから */
 // 1か所だけ替えるボタンに出す「押す力 n倍」（いまの装備のまま挑んだ時とくらべて。1割より小さい差は書かない）
 kx(P){const x=P.B.v/Math.max(.01,P.v0||P.A.v);return x>=1.1?`　<span>押す力 ${x<10?x.toFixed(1):Math.round(x)}倍</span>`:''},
 card(P,o={}){if(!P||!P.ch.length)return'';const n=P.ch.length,y=P.ch[0][1];return`<button class="rsg ${o.pri?'cta':''}" data-sg><b>${n<2&&y?`${MQ.nm(y)}に替えて${o.w||'再戦'}`:`${n}か所替えて${o.w||'再戦'}`}</b><small>${n<2?MQ.tx(P).map((t,i)=>i?t:`<span>${t}</span>${MQ.kx(P)}`).join('<br>'):`押す力 ${kp(P.A.v)} → ${kp(P.B.v)}　くわしく見てから`}</small></button>`},
 bind(el,P,f,bt='替えて再戦'){if(P)el.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{sfx('ui');if(MQ.key()!==P.k0)return MQ.sheet(MQ.re(P),f,bt,MQ.old);if(P.ch.length<2&&MQ.go(P))return f();MQ.sheet(P,f,bt)})},
 /* 「装備を整える」（第7版）：進むボタンは、いつも今の装備のまま出陣する。強くなる着替えがある時だけ、その上に小さく出す。
    押すと、替わる所を1行ずつ見せて、選んだ行だけを替える（固定が外れる行・合体技が消える行は、はじめは選ばない）。ここから出陣はしない
    MQ.cand(a,d,w) 候補（無ければ null。w＝大物などの相手の中で計算する包み）　MQ.tdB(P) ボタン　MQ.tidy(P,end,no) 選ぶ窓（no＝「変えない」のあとに、もとの窓へもどす時） */
 cand(a=S.area,d=S.dg,w=f=>f()){return w(()=>{let P=MQ.plan(0,a,d);if(!MQ.ok(P)||!(P.B.v>P.A.v*1.03||P.B.v>P.A.v*.97&&P.B.K.h>P.A.K.h*1.05)){if(!MQ.any())return null;P=MQ.plan(1,a,d);if(!MQ.ok(P)||!P.held.length||!(P.B.v>P.A.v*1.1))return null}return Object.assign(P,{keep:1,w})})},
 // 何も着けていない枠（武器・兜・鎧・靴）のうち、計画 P でうまる所の名前
 emp:P=>[...new Set(P.ch.filter(([x,y])=>!x&&y&&'whbf'.includes(y.k)&&!S.eq[y.k]).map(MQ.kn))],
 tdB:(P,id='rtd')=>P?`<button id="${id}" class="rtd"><img src="art/i8.webp" alt=""><span>装備を整える</span>${MQ.emp(P).length?`<small><b>${MQ.emp(P).join('・')}</b>が、空いている</small>`:P.B.v>P.A.v*1.03&&kp(P.A.v)!==kp(P.B.v)?`<small>押す力 ${kp(P.A.v)} → <b>${kp(P.B.v)}</b></small>`:P.B.K.h>P.A.K.h*1.01?`<small>耐久力 <b>${hpT(P.B.K.h/P.A.K.h)}</b></small>`:''}<i class="ar"></i></button>`:'',
 // 替わる枠を、行に分ける。品が枠をまたいで動く時（武器→超神器 など）は、1つの行にまとめる（片方だけ替えると、枠が空くため）
 rows(P){const R=[];for(const[s]of SLOTS){const x=S.eq[s]||0,y=P.eqB[s]||0;if(x!==y)R.push({s:[s],i:[x,y].filter(Boolean)})}for(let n=0;n<R.length;n++)for(let m=n+1;m<R.length;m++)if(R[m].i.some(i=>R[n].i.includes(i))){R[n].s.push(...R[m].s);R[n].i.push(...R[m].i);R.splice(m,1);m=n}
  return R.filter(r=>JSON.stringify(r.s.map(s=>S.eq[s]||0).sort())!==JSON.stringify(r.s.map(s=>P.eqB[s]||0).sort())||r.s.includes('w')||r.s.includes('x'))},
 pick(P,R){return P.w(()=>{const e={...S.eq},L=[];for(const r of R)for(const s of r.s){const y=P.eqB[s];if(y){e[s]=y;L.push(y)}else delete e[s]}const Q=MQ.mk(e,S.tal,P.a,P.d,{keep:1});Q.mqB=[...new Set(Q.mqB.concat(L.filter(i=>{const it=S.inv.find(x=>x.id===i);return it&&it.j})))];return Q})},
 tidy(P,end,no){const it=i=>S.inv.find(x=>x.id===i),R=MQ.rows(P),im=x=>x?`<img src="${iicon(x)}" alt="">`:'<i class="em"></i>',nm=x=>x?`${MQ.nm(x)}<i>Lv${ilv(x)}</i>`:'なし',SN=Object.fromEntries(SLOTS);
  for(const r of R){const Q=MQ.pick(P,[r]);r.h=Q.held;r.l=Q.lost;r.on=!r.h.length&&!r.l.length}
  const o=pop(`<h2 class="ph">装備を整える</h2><p class="lead">替えたい所だけ、選べる</p><div class="mtl">${R.map((r,n)=>`<button data-r="${n}" role="checkbox"><i class="ck"></i><div>${r.s.map(s=>{const x=it(S.eq[s]),y=it(P.eqB[s]);return`<p>${im(x)}<u>→</u>${im(y)}<span><small>${SN[s]}　${nm(x)}</small><b>${nm(y)}</b></span></p>`}).join('')}${r.h.length?`<em>「${r.h.map(MQ.nm).join('」「')}」の固定が、外れる</em>`:''}${r.l.length?`<em>合体技「${r.l.map(c=>c.n).join('」「')}」が、消える</em>`:''}</div></button>`).join('')}</div><div class="mtf"><p class="pmr kpt" id="mtk"></p><div class="row"><button id="mq0">変えない</button><button class="pri" id="mq1"></button></div></div>`);o.firstChild.classList.add('sdf','mt');
  let Q=null;const dr=()=>{const L=R.filter(r=>r.on);Q=L.length?MQ.pick(P,L):null;o.querySelectorAll('[data-r]').forEach(e=>{const r=R[+e.dataset.r];e.classList.toggle('on',r.on);e.setAttribute('aria-checked',r.on)});$('#mtk').innerHTML=Q?(kpT(Q.A.K,Q.B.K)||'強さは、ほとんど変わらない')+(Q.gain.length?`<br>合体技「${Q.gain.map(c=>c.n).join('」「')}」が、組める`:''):'替える所を、選ぼう';$('#mq1').innerHTML=Q?`選んだ${L.length}か所を替える`:'選んでいない';$('#mq1').disabled=!Q};
  o.querySelectorAll('[data-r]').forEach(e=>e.onclick=()=>{sfx('ui');const r=R[+e.dataset.r];r.on=!r.on;dr()});dr();
  $('#mq0').onclick=()=>{sfx('ui');o.hidden=true;if(no)no()};$('#mq1').onclick=()=>{if(!Q)return;if(!MQ.go(Q)){const N=MQ.cand(P.a,P.d,P.w);o.hidden=true;if(N)MQ.tidy(N,end,no);else end();return}o.hidden=true;end();note(MQ.say(Q))}},
 old:'装備が変わっていたので、見直した',
 // 見せた後に装備が変わっていた時の、作り直し
 re:P=>Object.assign(P.j?MQ.re1(P):MQ.plan(P.fr,P.a,P.d),{keep:P.keep}),
};
