/* ===== 選んだ神器を守る（第5版）=====
   前は「つぎへ進む」などのたびに、いちばん強い組み合わせへ自動で着替えていたので、手で着けた神器（例：氷渡り）が、だまって別の神器（影踏み）に戻っていた。
   ・S.mq＝自分で選んだ品の番号。着けている間、自動の着替え（ready・kmFit・KR.wear）は、その品を外さない
   ・印が付くのは、神器を自分で着けた時だけ：手に入れて「いますぐ装備」／装備の画面で「装備する」／合体技を「組む」／負けた画面などで、名前の出ている神器を「着ける」。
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
 mk(eqB,talB,a,d,o){const snap=()=>({eq:Object.values(S.eq),K:kpS(),v:kmNow(a,d),cb:calc().cb.slice()}),A=MQ.box(a,d,snap),B=MQ.box(a,d,()=>{S.eq={...eqB};S.tal={...talB};return snap()}),it=i=>S.inv.find(x=>x.id===i),out=A.eq.filter(i=>!B.eq.includes(i)).map(it).filter(Boolean),inn=B.eq.filter(i=>!A.eq.includes(i)).map(it).filter(Boolean),R=out.slice(),ch=inn.map(b=>{const i=R.findIndex(x=>x.k===b.k);return[i<0?null:R.splice(i,1)[0],b]}).concat(R.map(x=>[x,null]));
  return Object.assign({a,d,A,B,ch,eqB:Object.fromEntries(Object.entries(eqB).filter(([,i])=>it(i)))/* もう持っていない品の番号は、書かない */,talB:{...talB},mqB:MQ.L().filter(i=>B.eq.includes(i)),k0:MQ.key(),held:out.filter(MQ.has),lost:A.cb.filter(c=>!B.cb.some(x=>x.k===c.k)),gain:B.cb.filter(c=>!A.cb.some(x=>x.k===c.k))},o)},
 // いちばん強い組み合わせ。fr＝1なら、選んだ神器も替えてよい
 plan(fr,a=S.area,d=S.dg){const q=MQ.box(a,d,()=>{const f=()=>ready(1);fr?MQ.free(f):f();return[{...S.eq},{...S.tal}]});return MQ.mk(q[0],q[1],a,d,{fr})},
 // 1か所だけ替える。ほかの枠の装備と印は、そのまま。神器なら、替えた物に印を付ける（自分で着けたのと同じ）
 one(it,s,a=S.area,d=S.dg){const e={...S.eq};for(const k in e)if(e[k]===it.id)delete e[k];e[s]=it.id;const P=MQ.mk(e,S.tal,a,d,{j:it.j});if(it.j)P.mqB=[...new Set(P.mqB.concat(it.id))];return P},
 // 選んだ神器のせいで、強い組み合わせに届いていない時だけ
 more(){if(!MQ.any())return null;const P=MQ.plan(1);return MQ.ok(P)&&P.held.length?P:null},
 // 見せた計画を、そのまま書く。見せたあとに装備が変わっていたら、書かずに false（作り直して、もう一度見せる）
 go(P){if(MQ.key()!==P.k0||Object.values(P.eqB).some(i=>!S.inv.some(x=>x.id===i)))return false;if(!P.keep){S.area=P.a;S.dg=P.d}S.eq={...P.eqB};S.tal={...P.talB};S.mq=P.mqB.slice();save();sfx('forge');return true},
 // 選んだ物も合体技も失わない着替えだけを、その場でして、何を替えたかを1行で返す（狩りに出る時。再戦では使わない）
 auto(a=S.area,d=S.dg){const P=MQ.plan(0,a,d);if(!MQ.ok(P)||P.lost.length||P.held.length||!MQ.go(P))return'';return MQ.say(P)},
 fit(){const P=MQ.plan(0);if(MQ.ok(P)&&!P.lost.length&&!P.held.length){S.eq={...P.eqB};S.tal={...P.talB}}else autoTal()}, // 見つもり用（kmTry の中だけで使う）
 say:P=>(L=>L.length?`${L.slice(0,2).map(x=>MQ.nm(x[1])).join('、')}${L.length>2?` ほか${L.length-2}つ`:''}に、着替えた`:'')(P.ch.filter(x=>x[1])),
 KN:{w:'武器',x:'超神器',h:'兜',b:'鎧',f:'靴',c:'護符'},
 kn:([x,y])=>MQ.KN[(y||x).k]||'装備',
 // 計画の中身を、短いことばで。例：武器「雪月花」→「焔喰」・固定「雪月花」が外れる・合体技「氷獄」が消える
 tx:P=>[...P.ch.map(c=>`${MQ.kn(c)} ${MQ.nm(c[0])} → <b>${MQ.nm(c[1])}</b>`),...P.held.length?[`<u>「${P.held.map(MQ.nm).join('」「')}」の固定が、外れる</u>`]:[],...P.lost.length?[`<u>合体技「${P.lost.map(c=>c.n).join('」「')}」が、消える</u>`]:[],...P.gain.length?[`合体技「${P.gain.map(c=>c.n).join('」「')}」が、組める`]:[]],
 nm:it=>it?it.j?sn(it.j):iname(it):'なし',
 cbT:P=>`${P.lost.length?`<p class="mql">合体技「${P.lost.map(c=>c.n).join('」「')}」が、消える</p>`:''}${P.gain.length?`<p class="mqg">合体技「${P.gain.map(c=>c.n).join('」「')}」が、組める</p>`:''}`,
 // 「いちばん強くする」：替わる所を全部見せて、聞いてから
 strong(cb){let P=MQ.plan(0);if(!MQ.ok(P))P=MQ.more()||P;MQ.sheet(P,()=>{cb?cb():render()})},
 // 着替えると何が変わるかを、見せて聞く
 sheet(P,end,bt='着替える',hd='こう着替える'){const L=P.ch.slice().sort((x,y)=>(y[0]&&MQ.has(y[0]))-(x[0]&&MQ.has(x[0]))||!!(y[1]&&y[1].j)-!!(x[1]&&x[1].j)),im=x=>x?`<img src="${iicon(x)}" alt="">`:'<i class="em"></i>',o=pop(`<h2 class="ph">${hd}</h2><p class="pmr kpt">${kpT(P.A.K,P.B.K)||'強さは、ほとんど変わらない'}</p>${MQ.cbT(P)}<div class="mqs">${L.map(c=>`<div><small>${MQ.kn(c)}</small>${im(c[0])}<span>${MQ.nm(c[0])}${c[0]&&MQ.has(c[0])?'<em>固定が、外れる</em>':''}</span><u>→</u>${im(c[1])}<span>${MQ.nm(c[1])}</span></div>`).join('')}</div><p class="lead">ほかの装備は、そのまま</p><div class="row"><button id="mq0">変えない</button><button class="pri" id="mq1">${bt}</button></div>`);o.firstChild.classList.add('sdf');
  $('#mq1').onclick=()=>{if(MQ.go(P)){o.hidden=true;end();return}MQ.sheet(MQ.re(P),end,bt,MQ.old)};$('#mq0').onclick=()=>{sfx('ui');o.hidden=true}},
 re1(P){const c=P.ch.find(x=>x[1]&&x[1].j===P.j)||P.ch[0],it=c&&c[1];return it&&S.inv.includes(it)?MQ.one(it,it.k==='c'?KR.slot1(it,P.a):it.k,P.a,P.d):MQ.plan(0,P.a,P.d)},
 /* すすめる：選んだ神器を替えると、この主に、いまよりはっきり強くなる時だけ（1割より上）。着替えさせはしない。
    まず「1か所だけ替える」案をさがす。それで足りない時だけ、いくつかまとめて替える案（押すと、全部見せて聞く） */
 sg(a,d){if(!MQ.any())return null;const v0=MQ.box(a,d,()=>kmNow(a,d));let b=null;for(const[s]of SLOTS){const x=eqItem(s);if(!x||!MQ.has(x))continue;const C=S.inv.filter(i=>fits(i,s)&&!isEq(i)&&i.j!==x.j).sort((p,q)=>!!q.j-!!p.j||(q.aw||0)-(p.aw||0)||q.r-p.r||ilv(q)-ilv(p)).slice(0,8);for(const it of C){const v=kmTry(a,d,()=>{S.eq[s]=it.id});if(!b||v>b.v)b={v,it,s}}}
  if(b&&b.v>v0*1.1)return Object.assign(MQ.one(b.it,b.s,a,d),{v0});
  const P=MQ.plan(1,a,d);return P.held.length&&P.B.v>v0*1.1?Object.assign(P,{v0}):null},
 // 名前の出ている神器（この主に効く、持っている1本）に替える時
 sgJ(a,d,j){const it=KR.best(j);return MQ.one(it,KR.slot1(it,a),a,d)},
 /* 再戦のボタン（P があれば）。1か所だけなら、替わる所・外れる固定・消える合体技を、ボタンの中に全部書く。2か所より多い時は、押すと全部の一覧（MQ.sheet）を見せてから */
 card(P,o={}){if(!P||!P.ch.length)return'';const n=P.ch.length,y=P.ch[0][1];return`<button class="rsg ${o.pri?'cta':''}" data-sg><b>${n<2&&y?`${MQ.nm(y)}に替えて${o.w||'再戦'}`:`${n}か所替えて${o.w||'再戦'}`}</b><small>${n<2?MQ.tx(P).join('<br>'):`押す力 ${kp(P.A.v)} → ${kp(P.B.v)}　くわしく見てから`}</small></button>`},
 bind(el,P,f,bt='替えて再戦'){if(P)el.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{sfx('ui');if(MQ.key()!==P.k0)return MQ.sheet(MQ.re(P),f,bt,MQ.old);if(P.ch.length<2&&MQ.go(P))return f();MQ.sheet(P,f,bt)})},
 old:'装備が変わっていたので、見直した',
 // 見せた後に装備が変わっていた時の、作り直し
 re:P=>Object.assign(P.j?MQ.re1(P):MQ.plan(P.fr,P.a,P.d),{keep:P.keep}),
};
