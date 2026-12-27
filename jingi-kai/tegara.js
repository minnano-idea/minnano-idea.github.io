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
 pick(r,win,mx){const s=r.tg||TG.snap(r),a=r.area,o=r.rc0||{},L=[],add=(v,q,t,s2,b,c)=>L.push({v,q,t,s:s2||'',b:b||'',c:c||''}),n=k=>s.wz[k]||0,mk=k=>s.mkv[k]||0,B1=r.boss,real=!r.te&&!r.rd&&!r.kd;
  if(!B1)return s.mc>=60?[{v:1,q:'mc',t:`<b>${s.mc}</b>連斬！`,s:'',b:`${s.mc}連斬。`,c:''}]:[];
  if(win&&r.miD)add(103,'mi','主の技を、<b>見抜いた！</b>','<button data-mi>1回で必ず出る神器を、えらぶ</button>');
  if(win&&!s.h&&!r.first&&!r.rd&&!r.te)add(100,'nh','<b>一度も攻撃を受けなかった！</b>','','無傷で、討った。');
  if(s.tri&&!r.rd)add(99,'tri','三連の一閃を、<b>すべて見切った！</b>','','三連を、見切った。');
  if(win&&s.lo<=.15&&s.h)add(98-s.lo*40,'lo',`残り体力 <b>${Math.max(1,Math.round(s.lo*100))}%</b> から、<b>逆転勝利！</b>`,'','逆転勝利。',`残り体力 ${Math.max(1,Math.round(s.lo*100))}%から`);
  if(win&&r.rvm&&(r.mvN||{})[r.rvm]){const c=(r.hl||[]).filter(h=>h.mv===r.rvm).length;if(!c)add(96,'rv',`前に負けた「<b>${MVN[r.rvm][0]}</b>」を、受けずに勝った！`,'',`「${MVN[r.rvm][0]}」を、破った。`,'前に負けた技を、一度も受けずに勝った');else if(c<r.rvn)add(64,'rv',`「${MVN[r.rvm][0]}」の傷、${r.rvn}回から <b>${c}回</b> に！`,'',`「${MVN[r.rvm][0]}」の傷、${r.rvn}回から${c}回に。`)}
  if(real)for(const c of s.cbF.slice(0,1))add(97,'cb',`初めて「<b>${c}</b>」を決めた！`,'',`初めての「${c}」。`);
  if(win&&o.t&&o.t-s.t>=1)add(92,'t',`前より、<b>${(o.t-s.t).toFixed(1)}秒</b> 速く討った！`,s.t.toFixed(1)+'秒',`前より、${(o.t-s.t).toFixed(1)}秒速い。`,`${s.t.toFixed(1)}秒で討伐　自己記録`);
  // 主の守りや技を、何でやぶったか
  {const G={};for(const d of s.did){if(d.k==='tri'||d.k==='yom')continue;const g0=G[d.k]=G[d.k]||{n:0,by:{}};g0.n++;g0.by[d.by]=(g0.by[d.by]||0)+1}
   for(const k in G){const x=G[k],by=Object.entries(x.by).sort((p,q)=>q[1]-p[1]||('cjewy'.indexOf(p[0][0]||'y')-'cjewy'.indexOf(q[0][0]||'y')))[0],b=by[0],t=b&&TG.by(b),f=real&&k!=='yom'&&b&&!(r.fd0||{})[k+' '+b]&&TG.nw(k,b)&&!r.first,top=b[0]==='c'?8:b[0]==='j'?5:0;
    if(k==='chg'&&b==='w:dodge')continue;add((f?86:TG.KV[k])+top+Math.min(6,by[1]*2),k,`${f||t?`<u>${f?'初めて、':''}${t?t+'で、':''}</u>`:''}<u><b>${TG.say(k,b,a)}</b></u>`,!f&&by[1]>1?by[1]+'回':'',TG.say(k,b,a).replace(/！$/,'。'),`${f?'初めて　':''}${t?t+'で':''}${!f&&by[1]>1?`　${by[1]}回`:''}`)}}
  // 狼のちがう技を3つ、傷を受けずにつづけて破った：何を破ったのかを、名前で言う
  if(r.yoK&&s.did.some(d=>d.k==='yom'))add(84,'yom',`<u>${r.yoK.filter(k=>k==='cut'||MVN1[k]).map(k=>k==='cut'?'影狼':MVN1[k][0]).join('・')}を、</u><u><b>つづけて破った！</b></u>`,'','三つの技を、破った。',r.yoK.filter(k=>k==='cut'||MVN1[k]).map(k=>k==='cut'?'影狼':MVN1[k][0]).join('・'));
  if(mk('charge'))add(64+Math.min(12,mk('charge')*4),'mk',`突進を、<b>${mk('charge')}回</b> 斬り返した！`,'',`突進返し、${mk('charge')}回。`);
  if(a===5&&mk('issen')&&!s.tri)add(80,'mk',`一閃を、<b>${mk('issen')}回</b> 見切った！`,'',`一閃の見切り、${mk('issen')}回。`);
  if(s.mb>2)add(62+Math.min(24,s.mb*4),'mk',`<b>${s.mb}回つづけて</b>、見切った！`,'',`${s.mb}回つづけて、見切り。`);
  if(n('mk')>1)add(56+Math.min(16,n('mk')*2),'mk',`見切りを、<b>${n('mk')}回</b> 決めた！`,'',`見切り、${n('mk')}回。`);
  if(a===5&&Object.keys(s.wz).length>=5)add(74,'wz','師匠の技を、<b>5つとも</b> 決めた！','','師匠の技、5つとも。');
  if(s.kmW&&s.ki>2)add(68,'km','炎を3つともして、<b>押し勝った！</b>','','力くらべ、押し勝ち。','炎を、3つともして');else if(s.kmW)add(46,'km','力くらべで、<b>押し勝った！</b>','','力くらべ、押し勝ち。');
  if(s.bl)add(54+s.bl,'bl',`攻撃を、<b>${s.bl}回</b> はね返した！`,'',`はね返し、${s.bl}回。`);
  {const c=Object.entries(s.cb).sort((x,y)=>y[1]-x[1])[0];if(c&&c[1]>1)add(60+Math.min(12,c[1]*2),'cb',`「<b>${CB.find(q=>q.k===c[0]).n}</b>」が、${c[1]}回 さくれつ！`,'',`「${CB.find(q=>q.k===c[0]).n}」、${c[1]}回。`)}
  if(win&&s.fin==='w:tri'&&s.han)add(98,'fin','最後の一撃は、<b>半歩の一太刀</b>！','','とどめは、半歩の一太刀。');else if(win&&s.fin&&TG.by(s.fin))add(s.fin==='w:dash'?20:s.fin[0]==='w'?52:63,'fin',`最後の一撃は、<b>${TG.by(s.fin)}</b>！`,'',`とどめは、${TG.by(s.fin).replace(/[「」]/g,'')}。`);
  if(n('back')>4)add(40+Math.min(12,n('back')/2),'bk',`燕返しを、<b>${n('back')}回</b> 決めた！`,'',`燕返し、${n('back')}回。`);
  if(n('iai')>2)add(44,'ia',`居合を、<b>${n('iai')}回</b> 決めた！`,'',`居合、${n('iai')}回。`);
  if(!r.te&&s.mc>(r.bc0||0)&&s.mc>=40&&r.bc0)add(70,'mc',`<b>${s.mc}</b>連斬！　自己記録`,'',`${s.mc}連斬。`,'自己記録');else if(!r.te&&s.mc>=80)add(36,'mc',`<b>${s.mc}</b>連斬！`,'',`${s.mc}連斬。`);
  if(!win){const l0=o.left,l1=Math.ceil(B1.hp/B1.max*100);if(l0&&l0-l1>=3)add(90,'left',`前より、<b>${l0-l1}%</b> 追いつめた！`,'',`前より、${l0-l1}%追いつめた。`)}
  const Q={};return L.sort((x,y)=>y.v-x.v).filter(x=>Q[x.q]?0:Q[x.q]=1).slice(0,mx||(win?3:1))},
 // 主ごとの、いちばん速い記録（ほんとうの戦いだけ）
 save(r){if(!r.boss||r.te||r.kd||r.om||r.ev||r.fs||r.first)return;const s=r.tg||TG.snap(r),k=r.area+'-'+r.dg,o=Object.assign({},(S.rcd||{})[k]);if(!o.t||s.t<o.t)o.t=+s.t.toFixed(1);if(!s.h)o.nh=1;S.rcd=Object.assign({},S.rcd,{[k]:o});TG.fd(r)},
 // はじめてやった破り方の印（S.fd）。勝っても負けても残す。ほんとうの戦いだけ
 fd(r){if(!r.boss||r.te||r.rd||r.kd||r.om||r.ev||r.fs||r.first)return;const L=(r.did||[]).filter(d=>d.k!=='yom'&&d.k!=='tri');if(L.length)S.fd=Object.assign({},S.fd,Object.fromEntries(L.map(d=>[d.k+' '+d.by,1])))},
};
const HU={
 // この戦いは、狙っている神器の狩りだったか
 on:r=>!!r.aim0&&!r.om&&!r.ev&&!r.fs&&!r.te&&!where(r.aim0).any&&where(r.aim0).a===r.area,
 got:r=>r.nj.some(i=>i.j===r.aim0)||!!r.hj,
 // その神器で完成する合体技（相手をもう持っているものを先に）
 cb:j=>CB.filter(c=>c.u&&[c.a,c.b].includes(J[j].pw)).map(c=>({c,o:JP(J[j].pw===c.a?c.b:c.a)})).filter(x=>x.o&&(!J[x.o].ch||ch2())).sort((x,y)=>hvJ(y.o)-hvJ(x.o)),
};
// 合体技を組む変更計画。2つの枠だけを替えて、ほかはそのまま。組むと外れる固定や、消える別の合体技がある時だけ、先に見せて聞く
const kitP=(c,a=S.area,d=S.dg)=>{const get=j=>S.inv.filter(i=>i.j===j).sort((a,b)=>(b.aw||0)-(a.aw||0))[0],x=get(JP(c.a)),y=get(JP(c.b));if(!x||!y)return null;const e={...S.eq},put=(it,s)=>{for(const k in e)if(e[k]===it.id)delete e[k];e[s]=it.id};if(x.k==='c'&&y.k==='c'){put(x,'c1');put(y,'c2')}else{put(x,kSlot(x));put(y,y.k==='c'?(e.c1===x.id?'c2':kSlot(y)):y.k)}const P=MQ.mk(e,S.tal,a,d,{});P.mqB=[...new Set(P.mqB.concat(x.id,y.id))];return P};
const kitAsk=(c,f)=>{const P=kitP(c);if(!P)return false;P.keep=1;if(!P.held.length&&!P.lost.length){MQ.go(P);f()}else MQ.sheet(P,f,'組む',`「${c.n}」を組む`);return true};
let LX=null; // 借りている神器 {枠:品}
/* 試し斬りの箱（第9版）：記録（S）を写しに差しかえてから始め、終わったら元の記録へもどす
   → 拾った小判・倒した数・合体技の図鑑・着替えなど、試し斬りの中で起きた事は、何も残らない（保存も止める）
   → 始める前に、いまの記録を1回書いておく。とちゅうで閉じても、読み込み直しても、元の装備と固定のまま、手に入れた神器は残っている
   → 戦いのとちゅう（獣から手に入れた時）なら、その戦い（g）もそのまま取っておいて、続きから始める */
const TB={o:null,H:['#bossbar','#coach','#say'],
 in(){save();TB.o={S,N:NOSAVE,g,KQ,OMQ,OMK,GOQ,LOAN,LX,mood,scr,tab,h:TB.H.map(q=>$(q).hidden)};S=thaw(JSON.parse(JSON.stringify(S)));NOSAVE=true;KQ=OMQ=GOQ=LOAN=LX=null;OMK=0},
 out(){const o=TB.o;TB.o=null;S=o.S;NOSAVE=o.N;g=o.g;KQ=o.KQ;OMQ=o.OMQ;OMK=o.OMK;GOQ=o.GOQ;LOAN=o.LOAN;LX=o.LX;mood=o.mood;tab=o.tab;for(const q of['#cbt','#cut','#bo','#ps'])$(q).hidden=true;$('#toasts').innerHTML='';inp.on=false;last=performance.now();show(o.scr);TB.H.forEach((q,i)=>$(q).hidden=o.h[i]);if(g){fit();hud(true)}else if(o.scr==='menu')render()}};
const DM={
 // 試し斬りの戦いを始める（無敵・14秒）
 st(a,d,back){start(a,d);g.first=false;g.q=[];g.en=[];g.tk=0;g.cq=[];g.ck=[];g.dm=back||(()=>home('eq'));$('#cbt').hidden=true;g.st=calc(S.eq);for(const x of g.st.cb)(g.cs=g.cs||{})[x.k]=1;g.p.hp=g.st.HP;trial();g.call=null},
 // 借りた神器で（まだ持っていない神器・合体技）
 go(js,c,back){TB.in();const o={};let n=0;for(const j of js){const it=Object.assign(makeItem(Math.max(5,S.lv),4,{j}),{id:-10-n++});o[it.k==='c'?(o.c1?'c2':'c1'):it.k]=it}
  LX=o;DM.st(clamp(S.area,0,5),1,back);LX=o;g.dc=c;g.dw=1;g.st=calc(S.eq);for(const x of g.st.cb)(g.cs=g.cs||{})[x.k]=1;g.p.hp=g.st.HP;
  const w=c&&WAZA.find(w=>w.k===({mk:'dodge'}[c.w]||c.w));call(c?c.n:sn(js[0]),'#ffd85a',1.8,'借りて、試し斬り　無敵');coach(c?c.w==='block'?c.u:(w?w.h+'。　':'')+c.u:EKI[js[0]]?J[js[0]].d:J[js[0]].d)},
 // 持っている実物で：変更計画 P のとおりに着けた姿で、これから戦う地の敵を斬る。覚えた技だけが使える（本番と同じ）
 own(it,P,back){TB.in();S.eq={...P.eqB};S.tal={...P.talB};const a=typeof P.a==='number'&&P.a<12&&unlocked(P.a)?P.a:clamp(S.area,0,5);S.area=a;S.dg=clamp(P.d||1,1,mxD(a));DM.st(a,S.dg,back);call(it.j?sn(it.j):iname(it),'#ffd85a',1.8,'着けた姿で、試し斬り　無敵');const h=it.j&&JIT.HOW[J[it.j].pw];if(h)coach(h[1].replace(/<br>/g,'　'))},
 tick(){const c=g.dc;if(!c)return;if(c.w==='block'&&!(g.dbT>g.t)){g.dbT=g.t+2.6;const e=near(P().x,P().y,260);if(e)HB.cb('block',e)}},
 kind:()=>g.dc&&g.dc.w==='mk'?2:null,
 end(){const b=g.dm;TB.out();b()},
};
