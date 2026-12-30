'use strict';
/* ===== 戦いの手がら・狙い狩りの結果・神器の試し斬り（12/26）=====
   TG：結果の画面で、いちばんうれしい事を3つまで。数字の表は出さない
   HU：狙っている神器を、結果の画面の主役にする
   DM：持っていない神器・合体技を、14秒だけ借りて試す。記録には残らない */
const TG={
 // 主が出た時・倒れた時の印
 boss(){KAE.boss();g.bt0=g.t;g.hl0=(g.hl||[]).length;g.lo=P().hp/g.st.HP;if(!S.fd){S.fd={};if(S.clear[0])S.fdo=1}g.fd0=S.fd},
 // 前の版から続けている記録では、前からあった破り方を「初めて」と言わない
 nw:(k,b)=>!S.fdo||/^(chg|line|seen|wave)$/.test(k)||k==='moe'&&/^w:(dash|iai|back)$/.test(b)||k==='ice'&&b==='w:leap',
 snap(r){const w=r.wz||{};return{t:r.t-(r.bt0||0),h:(r.hl||[]).length-(r.hl0||0),wz:{...w},mkv:{...r.mkv},did:(r.did||[]).slice(),fin:r.finBy||'',finN:r.finN,lo:r.lo==null?1:r.lo,mb:r.mkB||0,tri:r.triN||0,han:r.hanN||0,cutN:r.cutN||0,moN:r.moN||0,kmW:r.kmW||0,ki:r.kiW||0,bl:r.blN||0,cb:{...r.cbC},cbF:(r.cbF||[]).slice(),mc:r.maxCombo,tkn:(r.tkn||[]).slice(),tez:(r.tez||[]).slice()}},
 /* 決めた一手（第17版）：戦いの中で起きた順の記録 s.tez だけから、「何をしのいで、何で決めたか」を1つ作る。
    神速は 神速が成立した時だけ（ふつうの見切りは「見切り」と言う）。「崩した」は 居合や神速で本当にくずれた時だけ。つながりは、しのいでから6秒の中 */
 ka(s,win,ar){const L=s.tez||[],W={jin:['神速で','を返し',95],wa:['','をしのぎ',91],mk:['','を見切り',88]},mvn=k=>((ar>5?MVN2:MVN1)[k]||[k==='tri'?'三連':'一撃'])[0],R=[];
  for(let i=0;i<L.length;i++){const a=L[i],w=W[a.k];if(!w||a.b===0)continue;let ia=null,kz=null,ki=null;for(const q of L.slice(i+1)){if(q.t-a.t>6||W[q.k])break;if(q.k==='ia')ia=q;if(q.k==='kz'){kz=kz||q;if(q.by==='iai')ki=ki||q}}
   const h=`${w[0]}${mvn(a.mv)}${w[1]}、`,lst=ia&&!L.some(q=>q.k==='ia'&&q.t>ia.t);
   if(win&&lst&&s.fin==='w:iai')R.push([w[2]+1,h+'居合で討った。']);else if(ia&&ki)R.push([w[2],h+'居合で崩した。']);else if(kz&&kz.by===a.k&&a.k!=='mk')R.push([a.k==='jin'?90:80,h+'主を崩した。']);else if(a.k==='jin')R.push([84,`神速で、${mvn(a.mv)}を返した。`])}
  if(L.some((q,i)=>q.k==='kz'&&q.by==='iai'&&L.slice(0,i).some(p=>p.k==='ia'&&p.o===1&&q.t-p.t<.1)))R.push([76,'金の隙に、居合で崩した。']);
  if(!R.length)return null;const b=R.reduce((x,y)=>y[0]>x[0]?y:x),n=L.filter(q=>q.k==='jin'&&q.b!==0).length;return{v:b[0],b:b[1],c:n>1&&/神速/.test(b[1])?`神速の見切り　${n}回`:''}},
 rec:(a,d)=>(S.rcd||{})[a+'-'+d]||{},
 /* 何でやったか。HB.who が「その場面を起こした一撃」に付けた札だけを、言葉にする。着けているだけの神器は、ここに来ない */
 by(b,nm){if(nm!=null)return nm;const k=b.slice(2),W={dash:'斬撃',dodge:'見切り',spin:'旋風',iai:'居合',leap:'兜割り',back:'燕返し'};if(b[0]==='j'&&g&&g.st&&g.st.ji&&!g.st.ji[k]&&g.st.pw[(J[k]||{}).pw]){const q=BOON.find(q=>q.k===J[k].pw);if(q)return`「${q.n}」`}/* 加護で出た技は、加護の名前（着けていない神器の名前を言わない） */return b[0]==='j'?`「${JI.nm(JI.on(k))}」`:b[0]==='c'?`「${CB.find(c=>c.k===k).n}」`:b[0]==='e'?EL[+k].n+'の刃':W[k]||''},
 /* その一撃の名前を、起きた時に決めて残す（戦果の画面を開く時には、戦いの状態 g はもう消えている）。
    着けている神器 → その時の名前（覚醒で変わった名前も）／加護だけで出た技 → 加護の名前／どちらの証拠もない → 名前を作らない */
 tag(b){if(!b)return'';if(b[0]!=='j'||!(g&&g.st&&g.st.ji))return TG.by(b);const j=b.slice(2),q=BOON.find(q=>q.k===(J[j]||{}).pw);return g.st.ji[j]?`「${JI.nm(g.st.ji[j])}」`:q&&g.st.pw[q.k]?`「${q.n}」`:''},
 // その場面を、言葉にする
 say(k,by,a){const f=by==='e:1'||by[0]==='j'&&(J[by.slice(2)]||{}).el===1,ic=by==='e:2'||by[0]==='j'&&(J[by.slice(2)]||{}).el===2;return{ice:f?'氷の鎧を溶かした！':'氷の鎧を打ち砕いた！',chg:'突進を止めた！',moe:ic?'炎を消した！':by==='w:dodge'?'炎ごと、斬り返した！':'炎を斬りはらった！',cut:a===2?'太鼓の糸を断った！':'影狼の糸を断った！',line:'雷の道を断った！',arm:'主の鎧を砕いた！',seen:'影分身の本体を見破った！',frz:'主を凍らせて、止めた！',wave:ic?'大波を凍らせた！':'大波を割った！',yom:'三つの技を、無傷で破った！'}[k]},
 // リベンジの「決め手」：ほんとうに主をやぶった神器・合体技（着けているだけの物は言わない）
 key(r){const n={},N={},s=r.tg||TG.snap(r),add=(b,v,m)=>{if(b&&(b[0]==='j'||b[0]==='c')){n[b]=(n[b]||0)+v;if(m!=null)N[b]=m}};for(const d of s.did)add(d.by,1,d.nm);add(s.fin,3,s.finN);const L=Object.entries(n).sort((x,y)=>y[1]-x[1]).map(x=>TG.by(x[0],N[x[0]])).filter(Boolean).slice(0,2);return L.join('・')},
 KV:{ice:70,chg:70,moe:68,cut:66,line:74,arm:70,seen:78,frz:72,wave:78,yom:84},
 /* うれしい順に点をつけて、上から3つ。同じ話は2つ出さない（q が同じものは、点の高い1つだけ）
    戦いの中で、ほんとうに起きた事の印だけを見る。持ち物は見ない */
 pick(r,win,mx){const s=r.tg||TG.snap(r),a=r.area,o=r.rc0||{},L=[],add=(v,q,t,s2,b,c)=>L.push({v,q,t,s:s2||'',b:b||'',c:c||''}),n=k=>s.wz[k]||0,mk=k=>s.mkv[k]||0,B1=r.boss,real=!r.te&&!r.rd&&!r.kd;
  if(!B1)return s.mc>=60?[{v:1,q:'mc',t:`<b>${s.mc}</b>連斬！`,s:'',b:`${s.mc}連斬。`,c:''}]:[];
  if(win&&r.miD)add(103,'mi','主の技を、<b>見抜いた！</b>','<button data-mi>1回で必ず出る神器を、えらぶ</button>');
  if(win&&!s.h&&!r.first&&!r.rd&&!r.te)add(100,'nh','<b>一度も攻撃を受けなかった！</b>','','無傷で、討った。');
  if(s.tri&&!r.rd)add(99,'tri','三連の一閃を、<b>すべて見切った！</b>','','三連を、見切った。');
  if(win&&s.lo<=.15&&s.h)add(98-s.lo*40,'lo',`残り体力 <b>${Math.max(1,Math.round(s.lo*100))}%</b> から、<b>逆転勝利！</b>`,'','逆転勝利。',`残り体力 ${Math.max(1,Math.round(s.lo*100))}%から`);
  if(win&&r.rvm&&(r.mvN||{})[r.rvm]){const c=(r.hl||[]).filter(h=>h.mv===r.rvm).length;if(!c)add(96,'rv',`前に負けた「<b>${MVN[r.rvm][0]}</b>」を、受けずに勝った！`,'',`「${MVN[r.rvm][0]}」を、破った。`,'前に負けた技を、一度も受けずに勝った');else if(c<r.rvn)add(64,'rv',`「${MVN[r.rvm][0]}」の傷、${r.rvn}回から<b>${c}回</b>に！`,'',`「${MVN[r.rvm][0]}」の傷、${r.rvn}回から${c}回に。`)}
  {/* 敗因の稽古でためした技を、再戦で本当に決めた（1度だけ） */const k=KAE.got(r);if(k)add(102,'rv',`<b>${k.b}</b>`,'',k.b,k.c)}
  if(real)for(const c of s.cbF.slice(0,1))add(97,'cb',`初めて「<b>${c}</b>」を決めた！`,'',`初めての「${c}」。`);
  if(win&&o.t&&o.t-s.t>=1)add(92,'t',`前より、<b>${(o.t-s.t).toFixed(1)}秒</b>速く討った！`,s.t.toFixed(1)+'秒',`前より、${(o.t-s.t).toFixed(1)}秒速い。`,`${s.t.toFixed(1)}秒で討伐　自己記録`);
  // 主の守りや技を、何でやぶったか
  {const G={};for(const d of s.did){if(d.k==='tri'||d.k==='yom')continue;const g0=G[d.k]=G[d.k]||{n:0,by:{},nm:{}};g0.n++;g0.by[d.by]=(g0.by[d.by]||0)+1;g0.nm[d.by]=d.nm}
   for(const k in G){const x=G[k],by=Object.entries(x.by).sort((p,q)=>q[1]-p[1]||('cjewy'.indexOf(p[0][0]||'y')-'cjewy'.indexOf(q[0][0]||'y')))[0],b=by[0],t=b&&TG.by(b,x.nm[b]),f=real&&k!=='yom'&&b&&!(r.fd0||{})[k+' '+b]&&TG.nw(k,b)&&!r.first,top=b[0]==='c'?8:b[0]==='j'?5:0;
    if(k==='chg'&&b==='w:dodge')continue;add((f?86:TG.KV[k])+top+Math.min(6,by[1]*2),k,`${f||t?`<u>${f?'初めて、':''}${t?t+'で、':''}</u>`:''}<u><b>${TG.say(k,b,a)}</b></u>`,!f&&by[1]>1?by[1]+'回':'',TG.say(k,b,a).replace(/！$/,'。'),`${f?'初めて　':''}${t?t+'で':''}${!f&&by[1]>1?`　${by[1]}回`:''}`)}}
  // 狼のちがう技を3つ、傷を受けずにつづけて破った：何を破ったのかを、名前で言う
  if(r.yoK&&s.did.some(d=>d.k==='yom'))add(84,'yom',`<u>${r.yoK.filter(k=>k==='cut'||MVN1[k]).map(k=>k==='cut'?'影狼':MVN1[k][0]).join('・')}を、</u><u><b>続けて破った！</b></u>`,'','三つの技を、破った。',r.yoK.filter(k=>k==='cut'||MVN1[k]).map(k=>k==='cut'?'影狼':MVN1[k][0]).join('・'));
  {const k=TG.ka(s,win,a);if(k)add(k.v,'te',k.b.replace(/。$/,'！'),'',k.b,k.c)}
  if((r.tbN||0)>4)add(60+Math.min(24,(r.tbN-5)*4),'ts',`燕返しで、<b>${r.tbN}体</b>を斬った！`,'',`燕返しで、${r.tbN}体を斬った。`);
  if(mk('charge'))add(64+Math.min(12,mk('charge')*4),'mk',`突進を<b>${mk('charge')}回</b>斬り返した！`,'',`突進返し、${mk('charge')}回。`);
  if(a===5&&mk('issen')&&!s.tri)add(80,'mk',`一閃を<b>${mk('issen')}回</b>見切った！`,'',`一閃の見切り、${mk('issen')}回。`);
  if(s.mb>2)add(62+Math.min(24,s.mb*4),'mk',`<b>${s.mb}回続けて</b>、見切った！`,'',`${s.mb}回続けて、見切り。`);
  if(n('mk')>1)add(56+Math.min(16,n('mk')*2),'mk',`見切りを<b>${n('mk')}回</b>決めた！`,'',`見切り、${n('mk')}回。`);
  if(a===5&&Object.keys(s.wz).length>=5)add(74,'wz','師匠の技を<b>5つとも</b>決めた！','','師匠の技、5つとも。');
  if(s.kmW&&s.ki>2)add(68,'km','炎を3つともして、<b>押し勝った！</b>','','力くらべ、押し勝ち。','炎を、3つともして');else if(s.kmW)add(46,'km','力くらべで、<b>押し勝った！</b>','','力くらべ、押し勝ち。');
  if(s.bl)add(54+s.bl,'bl',`攻撃を<b>${s.bl}回</b>はね返した！`,'',`はね返し、${s.bl}回。`);
  {const c=Object.entries(s.cb).sort((x,y)=>y[1]-x[1])[0];if(c&&c[1]>1)add(60+Math.min(12,c[1]*2),'cb',`「<b>${CB.find(q=>q.k===c[0]).n}</b>」が${c[1]}回さくれつ！`,'',`「${CB.find(q=>q.k===c[0]).n}」、${c[1]}回。`)}
  if(win&&s.fin==='w:tri'&&s.han)add(98,'fin','最後の一撃は、<b>半歩の一太刀</b>！','','とどめは、半歩の一太刀。');else if(win&&s.fin&&TG.by(s.fin,s.finN))add(s.fin==='w:dash'?20:s.fin[0]==='w'?52:63,'fin',`最後の一撃は、<b>${TG.by(s.fin,s.finN)}</b>！`,'',`とどめは、${TG.by(s.fin,s.finN).replace(/[「」]/g,'')}。`);
  if(n('back')>4)add(40+Math.min(12,n('back')/2),'bk',`燕返しを<b>${n('back')}回</b>決めた！`,'',`燕返し、${n('back')}回。`);
  if(n('iai')>2)add(44,'ia',`居合を<b>${n('iai')}回</b>決めた！`,'',`居合、${n('iai')}回。`);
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
  const w=c&&WAZA.find(w=>w.k===({mk:'dodge'}[c.w]||c.w));call(c?c.n:sn(js[0]),'#ffd85a',1.8,'借りて、試し斬り　倒れない');if(!c)DM.sn(js[0]);coach(c?c.w==='block'?c.u:(w?w.h+'。　':'')+c.u:DM.ht(js[0])||J[js[0]].d)},
 // 持っている実物で：変更計画 P のとおりに着けた姿で、これから戦う地の敵を斬る。覚えた技だけが使える（本番と同じ）
 own(it,P,back){TB.in();S.eq={...P.eqB};S.tal={...P.talB};if(P.at)autoTal();/* 比べる窓と同じ強さで（進む時に自動で覚える特性も） */const a=typeof P.a==='number'&&P.a<12&&unlocked(P.a)?P.a:clamp(S.area,0,5);S.area=a;S.dg=clamp(P.d||1,1,mxD(a));DM.st(a,S.dg,back);call(MQ.nm(it),'#ffd85a',1.8,'着けた姿で、試し斬り　倒れない');if(it.j){DM.sn(it.j);const h=DM.ht(it.j)||(JI.how(it)||[])[1];if(h)coach(h.replace(/([、。]?)<br>/g,(m,a)=>a||'。'))}},
 tick(){const c=g.dc;if(!c)return;if(c.w==='block'&&!(g.dbT>g.t)){g.dbT=g.t+2.6;const e=near(P().x,P().y,260);if(e)HB.cb('block',e)}},
 kind:()=>g.dc&&g.dc.w==='mk'?2:null,
 /* 神器ごとの見せ場（第10版）：14秒のうちに、その神器の強みが必ず起きるように、敵の置き方・残っている体力・模擬の傷だけを変える。
    技の判定・倍率は本編のまま（step・hurtE・hurtP をそのまま通す）。模擬の傷は、画面に「模擬」と書く。倒れない（guts は、耐える回数を残してから受ける）
    s＝敵を置く（iv 秒ごと、mx 体まで）　t＝毎コマ（u＝はじまってからの秒）　z＝終わりの字　h＝下の一言（無ければ JIT.HOW）
    ここに無い神器は、ふつうの群れだけで強みが出る（tools/tameshi_test.js で、24種を動かして数えている） */
 sn(j){const k=J[j].pw;g.snj=j;g.sn=DM.SN[k]?k:DM.KT.includes(k)?'kt':0;g.spawnT=0},
 ht:j=>{const N=DM.SN[J[j].pw];return N&&(typeof N.h==='function'?N.h():N.h)},
 KT:['shatter','moon','soul','sun','haya'], // 倒した時に効く物：群れの7体のうち5体を、あと一太刀で倒れる体力に
 kn:f=>{const L=A[g.area].e.filter(t=>E[t].ai!=='flee'&&(!f||f(E[t])));return L.length?pick(L):f?1:pick(A[g.area].e)},
 // 敵を1体置く。k＝残っている体力（攻撃力の何倍まで。もとの体力より多くはしない）
 pl(t,x,y,k){const e=spawnE(t,clamp(x,MG,WW-MG),clamp(y,MG+40,WH-MG));e.sh=0;if(k)e.hp=Math.min(e.hp,g.st.ATK*k);return e},
 rd(D0,D1,k,t){const p=P(),a=R()*TAU,D=rnd(D0,D1);return DM.pl(t==null?DM.kn():t,p.x+Math.cos(a)*D,p.y+Math.sin(a)*D,k)},
 cl(n,D,r,k,a0){const p=P();let a=a0==null?R()*TAU:a0;if(Math.abs(p.x+Math.cos(a)*D-WW/2)>WW/2-MG-r)a=Math.PI-a;const X=clamp(p.x+Math.cos(a)*D,MG+r,WW-MG-r),Y=clamp(p.y+Math.sin(a)*D,MG+40+r,WH-MG-r),t=DM.kn();for(let i=0;i<n;i++){const b=i/(n-1||1)*TAU;DM.pl(t,X+Math.cos(b)*r*!!i,Y+Math.sin(b)*r*!!i*.8,k&&k(i))}},
 SN:{
  kt:{iv:.28,mx:40,s:()=>DM.cl(7,rnd(170,250),48,i=>i%7<5?1.2:0)},
  guts:{h:'赤い輪は、模擬の一撃。倒れる傷を、わざと受ける',iv:.5,mx:20,s:()=>{for(let i=0;i<4;i++)DM.rd(120,220,i<3?4:0)},
   t(u){const p=P(),q=g.sq=g.sq||{i:0,n:0},T=[2.4,8.2][q.i];if(T==null)return;if(!q.z&&u>=T){zone(p.x,p.y,84,1.2,0,'#ff5a3a');q.z=g.zn[g.zn.length-1];call('模擬の一撃','#ff8a6a',1.4,'倒れる傷を、わざと受ける')}if(q.z){q.z.x=p.x;q.z.y=p.y;/* 強い装備だと、受ける前にまわりの敵がみんな倒れていて、反撃が空を切る。少し前に、近くへ4体までおぎなう */if(!q.e&&u>=T+1.1){q.e=1;for(let i=g.en.filter(e=>!e.dead&&dist(e,p)<240).length;i<4;i++)DM.rd(130,210,4)}if(u>=T+1.5&&!p.leap){q.i++;q.z=q.e=0;const k0=g.kills,n=g.en.filter(e=>!e.dead&&dist(e,p)<260+e.r).length;p.guts=Math.max(1,p.guts);p.inv=0;hurtP(g.st.HP*1.5,p.x,p.y-60,'zone',1,null);q.n++;const k=g.kills-k0;call(q.n>1?'もう一度、耐えた！':'耐えて、反撃！','#ffd85a',1.6,k?`反撃で${k}体撃破！`:n?`反撃が${n}体に当たった！`:'敵を引き寄せて受けると、反撃が当たる')}}},
   z:n=>g.sq&&g.sq.n?[`倒れる一撃を${g.sq.n}回耐えた！`,g.p.guts>0?`あと${g.p.guts}回、耐えられる`:DM.kl(n)]:['赤い輪の一撃を、わざと受けよう','倒れずに、反撃する']},
  shura:{h:'模擬で、体力を30%にする。同じ敵で、くらべよう',iv:.4,mx:6,s:()=>{const e=DM.rd(90,150);e.max=e.hp=g.st.ATK*1e4},
   k:()=>(1+shuK(g.st,.3))/(1+shuK(g.st,1)),
   t(u){const p=P(),q=g.sq=g.sq||{};if(u<6.4){p.hp=g.st.HP;if(!q.a&&u>1.9){q.a=1;call('体力いっぱいで','#fff',1.5,'いまの威力を、おぼえておこう')}}else{if(!q.b){q.b=1;g.red=.25;g.shake=12;sfx('hurt');call('模擬の傷　残り30%','#ff8a6a',2,`${JI.nm(JI.on('shura'))}の力で、威力${DM.SN.shura.k().toFixed(1)}倍`)}p.hp=g.st.HP*.3}},
   z:()=>[`残り30%で、威力${DM.SN.shura.k().toFixed(1)}倍！`,'体力いっぱいの時とくらべて']},
  gold:{h:'倒すと小判が出る。拾うと、小判が敵へ飛ぶ',iv:.45,mx:24,s:()=>{for(let i=0;i<3;i++)DM.rd(90,190,1);DM.rd(150,250)}},
  warp:{h:'弱った敵が、散らばっている。はじくと、次々に仕留める',iv:.3,mx:18,s:()=>{for(let i=0;i<4;i++)if(g.en.filter(e=>e.wk1).length<14)DM.rd(120,340,.9).wk1=1;if(g.en.length<17)DM.rd(180,300)},z:n=>g.wpN?[KNJ(g.wpN)+'連・'+JI.nm(JI.on('yata'))+'！',`いちばん長く続いた数。全部で${n}体撃破`]:['弱った敵の近くへはじこう',n?DM.kl(n):'弱った敵から、次々に斬る']},
  fist:{h:()=>g.st.aw.fist>3?'敵が集まって来る。拳が3つずつ、群れへ落ちる':'敵が集まって来る。拳で転ばせて、起きる前に斬る',iv:1.5,mx:26,s:()=>{const n=g.en.length,q=g.st.aw.fist>3?3:1,m=q>1?6:8,a=R()*TAU;for(let i=0;i<q;i++)DM.cl(m,190,58,0,a+i*TAU/3);const H=g.st.ATK*(g.area>5?Math.max(.2,Math.sqrt(g.st.gm)):1)*(g.st.ak('fist')*4.6*(.9+m*.1)+4)*1.45;/* 弾きのひと太刀と、拳1つのあと、3割ほど残る体力（神格の足りない分も入れる）：転んで、起きる前の太刀で倒れる（覚醒4は拳が3つなので、群れも3つ） */for(const e of g.en.slice(n))e.max=e.hp=H}},
  mirror:{h:'飛んでくる弾を、回る鏡が消す。鏡が回るのは、はじいたあと2秒',iv:.5,mx:12,s:()=>{const f=d=>d.ai==='shoot';if(g.en.filter(e=>E[e.t].ai==='shoot').length<6)DM.rd(250,320,0,DM.kn(f));else DM.rd(120,200,4)},
   t(u,dt){const q=g.sq=g.sq||{t:1};if((q.t-=dt)<=0){q.t=.42;const L=g.en.filter(e=>!e.dead&&E[e.t].ai==='shoot'&&e.born<=0);if(L.length){const e=pick(L),p=P();lob(e,p.x,p.y,50,0,A[g.area].a)}}},
   z:n=>g.mrN?[`弾を${g.mrN}発消した！`,DM.kl(n)]:['はじいた直後の2秒で、敵の弾を消そう',DM.kl(n)]},
 },
 scn(dt){const N=DM.SN[g.sn];if(N.t)N.t(14-g.trial,dt);if(g.spawnT<=0){g.spawnT=N.iv;if(g.en.length<N.mx)N.s()}},
 /* 終わりの一言（第11版）：できた事を、短く。1つもできなかった時は、0と言わずに、どうすれば起きるかを言う（起きる条件は JIT.HOW のまま） */
 kl:n=>n?`${n}体を倒した`:'',
 fi(){const n=g.kills-g.tk,N=g.sn&&DM.SN[g.sn],o=N&&N.z&&N.z(n);if(o)return o;if(n)return[`${n}体を倒した！`];if(g.snh)return[`敵に${g.snh}回当てた！`,'まだ倒しきれない、硬い敵だ'];const h=g.snj&&(JI.how({j:g.snj})||[])[0];return['次は、敵の群れへはじこう',h==='l'?'はじいたあと2秒が、神器の出番':h==='d'?'はじいた時に、神器の技が出る':'']},
 end(){const b=g.dm;TB.out();b()},
};
