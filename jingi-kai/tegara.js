'use strict';
/* ===== 戦いの手がら・狙い狩りの結果・神器の試し斬り（12/26）=====
   TG：結果の画面で、いちばんうれしい事を3つまで。数字の表は出さない
   HU：狙っている神器を、結果の画面の主役にする
   DM：持っていない神器・合体技を、14秒だけ借りて試す。記録には残らない */
const TG={
 // 主が出た時・倒れた時の印
 boss(){g.bt0=g.t;g.hl0=(g.hl||[]).length;g.lo=P().hp/g.st.HP;if(!S.fd){S.fd={};if(S.clear[0])S.fdo=1}g.fd0=S.fd},
 // 前の版から続けている記録では、前からあった破り方を「初めて」と言わない
 nw:(k,b)=>!S.fdo||/^(chg|line|seen|wave)$/.test(k)||k==='moe'&&/^w:(dash|iai|back)$/.test(b)||k==='ice'&&b==='w:leap',
 snap(r){const w=r.wz||{};return{t:r.t-(r.bt0||0),h:(r.hl||[]).length-(r.hl0||0),wz:{...w},mkv:{...r.mkv},did:(r.did||[]).slice(),fin:r.finBy||'',lo:r.lo==null?1:r.lo,mb:r.mkB||0,tri:r.triN||0,han:r.hanN||0,cutN:r.cutN||0,moN:r.moN||0,kmW:r.kmW||0,ki:r.kiW||0,bl:r.blN||0,cb:{...r.cbC},cbF:(r.cbF||[]).slice(),mc:r.maxCombo,tkn:(r.tkn||[]).slice()}},
 rec:(a,d)=>(S.rcd||{})[a+'-'+d]||{},
 /* 何でやったか。HB.who が「その場面を起こした一撃」に付けた札だけを、言葉にする。着けているだけの神器は、ここに来ない */
 by(b){const k=b.slice(2),W={dash:'斬撃',dodge:'見切り',spin:'旋風',iai:'居合',leap:'兜割り',back:'燕返し'};return b[0]==='j'?`「${sn(k)}」`:b[0]==='c'?`「${CB.find(c=>c.k===k).n}」`:b[0]==='e'?EL[+k].n+'の刃':W[k]||''},
 // その場面を、言葉にする
 say(k,by,a){const f=by==='e:1'||by[0]==='j'&&(J[by.slice(2)]||{}).el===1,ic=by==='e:2'||by[0]==='j'&&(J[by.slice(2)]||{}).el===2;return{ice:f?'氷の鎧を溶かした！':'氷の鎧を打ち砕いた！',chg:'突進を止めた！',moe:ic?'炎を消した！':by==='w:dodge'?'炎ごと、斬り返した！':'炎を斬りはらった！',cut:a===2?'太鼓の糸を断った！':'影狼の糸を断った！',line:'雷の道を断った！',arm:'主の鎧を砕いた！',seen:'影分身の本体を見破った！',frz:'主を凍らせて、止めた！',wave:ic?'大波を凍らせた！':'大波を割った！',yom:'三つの技を、無傷で破った！'}[k]},
 // リベンジの「決め手」：ほんとうに主をやぶった神器・合体技（着けているだけの物は言わない）
 key(r){const n={},add=(b,v)=>{if(b&&(b[0]==='j'||b[0]==='c'))n[b]=(n[b]||0)+v};for(const d of (r.tg||TG.snap(r)).did)add(d.by,1);add((r.tg||{}).fin||r.finBy,3);const L=Object.entries(n).sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>TG.by(x[0]));return L.join('・')},
 KV:{ice:70,chg:70,moe:68,cut:66,line:74,arm:70,seen:78,frz:72,wave:78,yom:84},
 /* うれしい順に点をつけて、上から3つ。同じ話は2つ出さない（q が同じものは、点の高い1つだけ）
    戦いの中で、ほんとうに起きた事の印だけを見る。持ち物は見ない */
 pick(r,win){const s=r.tg||TG.snap(r),a=r.area,o=r.rc0||{},L=[],add=(v,q,t,s2)=>L.push({v,q,t,s:s2||''}),n=k=>s.wz[k]||0,mk=k=>s.mkv[k]||0,B1=r.boss,real=!r.te&&!r.rd&&!r.kd;
  if(!B1)return s.mc>=60?[{v:1,t:`<b>${s.mc}</b>連斬！`,s:''}]:[];
  if(win&&r.miD)add(103,'mi','主の技を、<b>見抜いた！</b>','<button data-mi>1回で必ず出る神器を、えらぶ</button>');
  if(win&&!s.h&&!r.first&&!r.rd&&!r.te)add(100,'nh','<b>一度も攻撃を受けなかった！</b>');
  if(s.tri&&!r.rd)add(99,'tri','三連の一閃を、<b>すべて見切った！</b>');
  if(win&&s.lo<=.15&&s.h)add(98-s.lo*40,'lo',`残り体力 <b>${Math.max(1,Math.round(s.lo*100))}%</b> から、<b>逆転勝利！</b>`);
  if(win&&r.rvm&&(r.mvN||{})[r.rvm]){const c=(r.hl||[]).filter(h=>h.mv===r.rvm).length;if(!c)add(96,'rv',`前に負けた「<b>${MVN[r.rvm][0]}</b>」を、受けずに勝った！`);else if(c<r.rvn)add(64,'rv',`「${MVN[r.rvm][0]}」の傷、${r.rvn}回から <b>${c}回</b> に！`)}
  if(real)for(const c of s.cbF.slice(0,1))add(97,'cb',`初めて「<b>${c}</b>」を決めた！`);
  if(win&&o.t&&o.t-s.t>=1)add(92,'t',`前より、<b>${(o.t-s.t).toFixed(1)}秒</b> 速く討った！`,s.t.toFixed(1)+'秒');
  // 主の守りや技を、何でやぶったか
  {const G={};for(const d of s.did){if(d.k==='tri'||d.k==='yom')continue;const g0=G[d.k]=G[d.k]||{n:0,by:{}};g0.n++;g0.by[d.by]=(g0.by[d.by]||0)+1}
   for(const k in G){const x=G[k],by=Object.entries(x.by).sort((p,q)=>q[1]-p[1]||('cjewy'.indexOf(p[0][0]||'y')-'cjewy'.indexOf(q[0][0]||'y')))[0],b=by[0],t=b&&TG.by(b),f=real&&k!=='yom'&&b&&!(r.fd0||{})[k+' '+b]&&TG.nw(k,b)&&!r.first,top=b[0]==='c'?8:b[0]==='j'?5:0;
    if(k==='chg'&&b==='w:dodge')continue;add((f?86:TG.KV[k])+top+Math.min(6,by[1]*2),k,`${f||t?`<u>${f?'初めて、':''}${t?t+'で、':''}</u>`:''}<u><b>${TG.say(k,b,a)}</b></u>`,!f&&by[1]>1?by[1]+'回':'')}}
  // 狼のちがう技を3つ、傷を受けずにつづけて破った：何を破ったのかを、名前で言う
  if(r.yoK&&s.did.some(d=>d.k==='yom'))add(84,'yom',`<u>${r.yoK.filter(k=>k==='cut'||MVN1[k]).map(k=>k==='cut'?'影狼':MVN1[k][0]).join('・')}を、</u><u><b>つづけて破った！</b></u>`);
  if(mk('charge'))add(64+Math.min(12,mk('charge')*4),'mk',`突進を、<b>${mk('charge')}回</b> 斬り返した！`);
  if(a===5&&mk('issen')&&!s.tri)add(80,'mk',`一閃を、<b>${mk('issen')}回</b> 見切った！`);
  if(s.mb>2)add(62+Math.min(24,s.mb*4),'mk',`<b>${s.mb}回つづけて</b>、見切った！`);
  if(n('mk')>1)add(56+Math.min(16,n('mk')*2),'mk',`見切りを、<b>${n('mk')}回</b> 決めた！`);
  if(a===5&&Object.keys(s.wz).length>=5)add(74,'wz','師匠の技を、<b>5つとも</b> 決めた！');
  if(s.kmW&&s.ki>2)add(68,'km','炎を3つともして、<b>押し勝った！</b>');else if(s.kmW)add(46,'km','力くらべで、<b>押し勝った！</b>');
  if(s.bl)add(54+s.bl,'bl',`攻撃を、<b>${s.bl}回</b> はね返した！`);
  {const c=Object.entries(s.cb).sort((x,y)=>y[1]-x[1])[0];if(c&&c[1]>1)add(60+Math.min(12,c[1]*2),'cb',`「<b>${CB.find(q=>q.k===c[0]).n}</b>」が、${c[1]}回 さくれつ！`)}
  if(win&&s.fin==='w:tri'&&s.han)add(98,'fin','最後の一撃は、<b>半歩の一太刀</b>！');else if(win&&s.fin&&TG.by(s.fin))add(s.fin==='w:dash'?20:s.fin[0]==='w'?52:63,'fin',`最後の一撃は、<b>${TG.by(s.fin)}</b>！`);
  if(n('back')>4)add(40+Math.min(12,n('back')/2),'bk',`燕返しを、<b>${n('back')}回</b> 決めた！`);
  if(n('iai')>2)add(44,'ia',`居合を、<b>${n('iai')}回</b> 決めた！`);
  if(!r.te&&s.mc>(r.bc0||0)&&s.mc>=40&&r.bc0)add(70,'mc',`<b>${s.mc}</b>連斬！　自己記録`);else if(!r.te&&s.mc>=80)add(36,'mc',`<b>${s.mc}</b>連斬！`);
  if(!win){const l0=o.left,l1=Math.ceil(B1.hp/B1.max*100);if(l0&&l0-l1>=3)add(90,'left',`前より、<b>${l0-l1}%</b> 追いつめた！`)}
  const Q={};return L.sort((x,y)=>y.v-x.v).filter(x=>Q[x.q]?0:Q[x.q]=1).slice(0,win?3:1)},
 html(r,win,n=3){const L=TG.pick(r,win).slice(0,n);return L.length?`<div class="tgr">${L.map((x,i)=>`<p style="--d:${.25+i*.22}s"${x.t.replace(/<[^>]*>/g,'').length+(x.s&&x.s[0]!=='<'?3:0)>15?' class="lg"':''}><span>${x.t}</span>${x.s?x.s[0]==='<'?x.s:`<em>${x.s}</em>`:''}</p>`).join('')}</div>`:''},
 // 主ごとの、いちばん速い記録（ほんとうの戦いだけ）
 save(r){if(!r.boss||r.te||r.kd||r.om||r.ev||r.fs||r.first)return;const s=r.tg||TG.snap(r),k=r.area+'-'+r.dg,o=Object.assign({},(S.rcd||{})[k]);if(!o.t||s.t<o.t)o.t=+s.t.toFixed(1);if(!s.h)o.nh=1;S.rcd=Object.assign({},S.rcd,{[k]:o});TG.fd(r)},
 // はじめてやった破り方の印（S.fd）。勝っても負けても残す。ほんとうの戦いだけ
 fd(r){if(!r.boss||r.te||r.rd||r.kd||r.om||r.ev||r.fs||r.first)return;const L=(r.did||[]).filter(d=>d.k!=='yom'&&d.k!=='tri');if(L.length)S.fd=Object.assign({},S.fd,Object.fromEntries(L.map(d=>[d.k+' '+d.by,1])))},
};
const HU={
 // この戦いは、狙っている神器の狩りだったか
 on:r=>!!r.aim0&&!r.om&&!r.ev&&!r.fs&&!r.te&&!where(r.aim0).any&&where(r.aim0).a===r.area,
 got:r=>r.nj.some(i=>i.j===r.aim0)||!!r.hj,
 pic:(j,f)=>`<span class="hup" style="--f:${Math.round(100-f*100)}%"><img src="${iicon({j})}" alt=""><img src="${iicon({j})}" alt=""></span>`,
 // その神器で完成する合体技（相手をもう持っているものを先に）
 cb:j=>CB.filter(c=>c.u&&[c.a,c.b].includes(J[j].pw)).map(c=>({c,o:JP(J[j].pw===c.a?c.b:c.a)})).filter(x=>x.o&&(!J[x.o].ch||ch2())).sort((x,y)=>hvJ(y.o)-hvJ(x.o)),
 html(r,win){const j=r.aim0,d=J[j],kd=d.k==='w'?WT[d.wt].n:KIND[d.k],x=HU.cb(j)[0];
  if(HU.got(r)){const ok=x&&hvJ(x.o);return`<div class="hut got"><div class="hu1">${HU.pic(j,1)}<div><small>${kd}</small><b>「${sn(j)}」</b><p>ついに、手に入れた！</p></div></div>${x?`<div class="huc ${ok?'on':''}"><img src="${iicon({j:x.o})}" class="${ok?'':'dm'}" alt=""><span><b>合体技「${x.c.n}」${ok?'が、完成！':''}</b><small>${ok?x.c.u:`あと「${sn(x.o)}」で完成`}</small></span>${ok?`<button data-hc="${x.c.k}">組む</button>`:`<button data-hj="${x.o}">狩る</button>`}</div>`:''}</div>`}
  const n=Math.min(FRAG,S.frag[j]||0),n0=Math.min(n,r.fr0||0),q=KR.need(j);
  return`<div class="hut"><div class="hu1">${HU.pic(j,q===1&&n<FRAG-5?.85:n/FRAG)}<div><small>${kd}</small><b>「${sn(j)}」</b><p>${q===1?'つぎの狩りで、<u>必ず</u>':`あと<u>${q}回</u>の狩りで、必ず`}</p></div></div>
  ${n<FRAG&&(KR.grudge(j)||KR.tok(j))?`<p class="hum">${KR.grudge(j)?`約束の1本　${B[YK.of(j).a].n}へのリベンジに`:'主の技を、<b>見抜いた！</b>'}</p>`:`<div class="fgc">${Array.from({length:FRAG},(_,i)=>`<i class="${i<n?'on':''} ${i<n&&i>=n0?'nw':''}" style="--d:${.3+(i-n0)*.12}s"></i>`).join('')}</div><p class="hun">${n>n0?`欠片 <b>+${n-n0}</b>`:win?'':'獣を取り逃がした'}<span>${n}<small>/${FRAG}</small></span></p>`}
  ${x?`<div class="huc"><img src="${iicon({j:x.o})}" class="${hvJ(x.o)?'':'dm'}" alt=""><span><b>合体技「${x.c.n}」${hvJ(x.o)?'が完成する':''}</b><small>${x.c.u}</small></span></div>`:''}</div>`},
 // 狙いではない欠片は、小さく1行で
 oth:r=>{const b=B[r.area];return r.frag&&b.j!==r.aim0?`<p class="huo">ほかに「${sn(b.j)}」の欠片 +${r.frag}<small>${Math.min(FRAG,S.frag[b.j]||0)}/${FRAG}</small></p>`:''},
};
const kitCb=c=>{const get=j=>S.inv.filter(i=>i.j===j).sort((a,b)=>(b.aw||0)-(a.aw||0))[0],x=get(JP(c.a)),y=get(JP(c.b));if(!x||!y)return false;if(x.k==='c'&&y.k==='c'){equip(x,'c1');equip(y,'c2')}else{equip(x,kSlot(x));equip(y,y.k==='c'?(eqItem('c1')===x?'c2':kSlot(y)):y.k)}MQ.add(x,y);save();return true};
let LX=null; // 借りている神器 {枠:品}
const DM={
 go(js,c,back){const id=S.id,o={};let n=0;for(const j of js){const it=Object.assign(makeItem(Math.max(5,S.lv),4,{j}),{id:-10-n++});o[it.k==='c'?(o.c1?'c2':'c1'):it.k]=it}S.id=id;
  const a=clamp(S.area,0,5),q=[S.area,S.dg,S.runs,JSON.stringify(S.cb||{})];start(a,1);[S.area,S.dg,S.runs]=q;S.cb=JSON.parse(q[3]);LX=o;g.first=false;g.q=[];g.en=[];g.tk=0;g.cq=[];g.ck=[];g.dm=back||(()=>home('eq'));g.dc=c;g.dw=1;$('#cbt').hidden=true;g.st=calc(S.eq);for(const x of g.st.cb)(g.cs=g.cs||{})[x.k]=1;g.p.hp=g.st.HP;trial();
  const w=c&&WAZA.find(w=>w.k===({mk:'dodge'}[c.w]||c.w));g.call=null;call(c?c.n:sn(js[0]),'#ffd85a',1.8,'借りて、試し斬り　無敵');coach(c?c.w==='block'?c.u:(w?w.h+'。　':'')+c.u:EKI[js[0]]?J[js[0]].d:J[js[0]].d)},
 tick(){const c=g.dc;if(!c)return;if(c.w==='block'&&!(g.dbT>g.t)){g.dbT=g.t+2.6;const e=near(P().x,P().y,260);if(e)HB.cb('block',e)}},
 kind:()=>g.dc&&g.dc.w==='mk'?2:null,
 end(){const b=g.dm;LX=null;g=null;mood='home';for(const q of['#bossbar','#coach','#cbt'])$(q).hidden=true;$('#toasts').innerHTML='';inp.on=false;save();b()},
};
