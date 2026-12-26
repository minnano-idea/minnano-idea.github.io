/* ===== 選んだ神器を守る（第5版）=====
   前は「つぎへ進む」などのたびに、いちばん強い組み合わせへ自動で着替えていたので、手で着けた神器（例：氷渡り）が、だまって別の神器（影踏み）に戻っていた。
   ・S.mq＝自分で選んだ品の番号。着けている間、自動の着替え（ready・kmFit・KR.wear）は、その品を外さない
   ・印が付くのは、神器を自分で着けた時だけ：手に入れて「いますぐ装備」／装備の画面で「装備する」／合体技を「組む」／負けた画面などで、名前の出ている神器を「着ける」。
     ふつうの装備には付けない（付けると、拾った強い装備にずっと替わらなくなる）。付けたい時は、装備の画面の「使い続ける」
   ・鍵（it.lock）は「売らない」だけ。前は鍵が「着けつづける」もかねていたので、はじめて開いた時に1回だけ、印へ引きつぐ
   ・主によく効く別の装備がある時は、着替えさせずに、すすめるだけ（MQ.sg） */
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
 /* 着替えたら、何が変わるか。fr＝1なら、選んだ神器も替えてよい。もとの装備・特性は変えない */
 plan(fr,a=S.area,d=S.dg){const G0=g,L=LOAN,N=NOSAVE,q=[S.area,S.dg],e=JSON.stringify(S.eq),t=JSON.stringify(S.tal);NOSAVE=true;g=null;LOAN=null;const snap=()=>({eq:Object.values(S.eq),K:kpS(),v:kmNow(a,d),cb:calc().cb.slice()});
  try{S.area=a;S.dg=d;const A=snap(),f=()=>ready(1);fr?MQ.free(f):f();const B=snap(),it=i=>S.inv.find(x=>x.id===i),out=A.eq.filter(i=>!B.eq.includes(i)).map(it).filter(Boolean),inn=B.eq.filter(i=>!A.eq.includes(i)).map(it).filter(Boolean),R=out.slice(),ch=inn.map(b=>{const i=R.findIndex(x=>x.k===b.k);return[i<0?null:R.splice(i,1)[0],b]}).concat(R.map(x=>[x,null]));
   return{a,d,fr,A,B,ch,held:out.filter(MQ.has),lost:A.cb.filter(c=>!B.cb.some(x=>x.k===c.k)),gain:B.cb.filter(c=>!A.cb.some(x=>x.k===c.k))}}
  finally{g=G0;LOAN=L;[S.area,S.dg]=q;S.eq=JSON.parse(e);S.tal=JSON.parse(t);NOSAVE=N}},
 ok:P=>P&&P.ch.length&&P.B.K.s>P.A.K.s*1.004,
 // 選んだ神器のせいで、強い組み合わせに届いていない時だけ
 more(){if(!MQ.any())return null;const P=MQ.plan(1);return MQ.ok(P)&&P.held.length?P:null},
 go(P){const f=()=>ready(1);S.area=P.a;S.dg=P.d;P.fr?MQ.free(f):f();MQ.fix();save();sfx('forge')},
 nm:it=>it?it.j?sn(it.j):iname(it):'なし',
 cbT:P=>`${P.lost.length?`<p class="mql">合体技「${P.lost.map(c=>c.n).join('」「')}」が、消える</p>`:''}${P.gain.length?`<p class="mqg">合体技「${P.gain.map(c=>c.n).join('」「')}」が、組める</p>`:''}`,
 /* 「いちばん強くする」：変わる物が神器でも合体技でもなければ、その場で着替えて1行で知らせる。選んだ神器を替える時と、合体技が消える時だけ、先に見せて聞く */
 strong(cb){let P=MQ.plan(0);if(!MQ.ok(P))P=MQ.more()||P;const end=()=>{cb?cb():render()};if(!P.held.length&&!P.lost.length){MQ.go(P);end();const L=P.ch.filter(x=>x[1]);if(L.length)note(`${L.slice(0,2).map(x=>MQ.nm(x[1])).join('、')}${L.length>2?` ほか${L.length-2}つ`:''}に、着替えた`);return}MQ.sheet(P,end)},
 // 着替えると何が変わるかを、見せて聞く
 sheet(P,end){const o=pop(`<h2 class="ph">こう着替える</h2><div class="mqs">${P.ch.sort((x,y)=>(y[0]&&MQ.has(y[0]))-(x[0]&&MQ.has(x[0]))||!!(y[1]&&y[1].j)-!!(x[1]&&x[1].j)).slice(0,4).map(([x,y])=>`<div>${x?`<img src="${iicon(x)}" alt="">`:'<i class="em"></i>'}<span>${MQ.nm(x)}${x&&MQ.has(x)?'<em>自分で選んだ</em>':''}</span><u>→</u>${y?`<img src="${iicon(y)}" alt="">`:'<i class="em"></i>'}<span>${MQ.nm(y)}</span></div>`).join('')}${P.ch.length>4?`<small>ほか ${P.ch.length-4}つ</small>`:''}</div>${MQ.cbT(P)}<p class="pmr kpt">${kpT(P.A.K,P.B.K)}</p><div class="row"><button class="pri" id="mq1">着替える</button><button id="mq0">このまま</button></div>`);
  $('#mq1').onclick=()=>{MQ.go(P);o.hidden=true;end()};$('#mq0').onclick=()=>{sfx('ui');o.hidden=true}},
 /* すすめる：選んだ神器を替えると、この主に、はっきり強くなる時だけ（1割より上）。着替えさせはしない */
 sg(a,d){if(!MQ.any())return null;const P=MQ.plan(1,a,d);if(!P.held.length)return null;const Q=MQ.plan(0,a,d);return P.B.v>Q.B.v*1.1?Object.assign(P,{v0:Q.B.v}):null},
 // 名前の出ている神器（この主に効く、持っている1本）に替える時
 sgJ(a,d,j){const it=KR.best(j),s=KR.slot1(it,a);return{a,d,j,ch:[[eqItem(s),it]],lost:MQ.lose(it,s)}},
 why(P){const w=weakOf(P.a,P.d),x=P.ch.find(c=>c[1]&&(JEL[c[1].j]===w||c[1].k==='w'&&c[1].el===w));return x?`この主には、<u style="color:${EL[w].c}">${EL[w].n}</u>が効く`:P.j?`「${sn(P.j)}」が、よく効く`:`押す力 ${kp(P.v0)} → ${kp(P.B.v)}`},
 card(P){if(!P)return'';const L=P.j?P.ch:P.ch.filter(x=>x[0]&&MQ.has(x[0]));return`<button class="sgg" data-sg>${L.slice(0,1).map(([x,y])=>`<img src="${iicon(x)}" alt="${MQ.nm(x)}"><i>→</i>${y?`<img src="${iicon(y)}" alt="${MQ.nm(y)}">`:''}`).join('')}<span><b>${MQ.why(P)}</b><em>${L[0][1]?MQ.nm(L[0][1])+'に':''}着替えて挑む</em>${P.lost.length?`<small>合体技「${P.lost[0].n}」は消える</small>`:''}</span></button>`},
 bind(el,P,f){if(P)el.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{if(P.j){S.area=P.a;S.dg=P.d;KR.wear1(P.j,P.a);save();sfx('forge')}else MQ.go(P);f()})},
};
