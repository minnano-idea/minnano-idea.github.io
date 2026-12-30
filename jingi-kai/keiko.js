/* ===== 実践の稽古（12/26）=====
   師匠の技を会得した時に、その場で1回だけ、ほんとうに使ってみる。傷は受けない。失敗しても、すぐやり直せる。
   見切りだけは3つの手（待つ → 青で踏みこむ → 金を斬る）。ほかの技は、1回決めたら終わり。
   ・戦いの仕組みは本番と同じものを使う（青い輪も、見切りの受付も HB.mkNow のまま）。ちがうのは、はじめの1回だけ青の間がゆっくりになる事と、傷を受けない事
   ・「技」の画面の「稽古」からは、いつでも、本番と同じ速さで何度でも練習できる（free）
   三連の稽古（第5版）：狼の三連の一閃だけを、くり返す。太刀の向き・当たる時・青くともる長さは、戦いと同じ HB.mv.tri をそのまま使う（ここだけのやさしい判定は作らない）
   ・「ゆっくり」は時間の流れだけを半分に、「本番」はそのまま。青くともる長さは、いま挑んでいる戦いと同じにする（KEI.run の o.W）
   ・一撃ごとの○△×とわけは、HB.triWhy（弾いた記録）から言う
   ・ほかの主の稽古を足す時は、T に1行（at・a）と、KEI.X に「1くり返しの動き」を書く。進め方（set/tick/panel/end）は、そのまま使える */
const KEI={
 // m＝師匠の言葉／h＝する事／ng＝うまくいかなかった時
 T:{
  dodge:{at:0,a:['隙のない敵は、斬っても浅い。','足もとの輪が、反撃の合図だ'],b:['赤いうちは、待て。','輪が青くなるまで、はじかない'],c:['今だ。踏み込め！','敵へ、はじけ'],d:['隙だ。斬れ！','金色の敵へ、もう一度 はじけ'],
   ng:{hay:['まだ早い。','輪が青くなってから、敵へはじく'],muki:['逃げるな。','敵の方へ、はじく'],ren:['あわてるな。','指を止めて、青くなるのを待つ'],oso:['おしい。少し遅い。','輪が青くなったら、すぐはじく'],no:['いま、青かった。','青くなったら、敵へはじく'],away:['離れるな。','よけずに、敵へ踏みこむ']}},
  tri:{at:5,a:['三つの太刀が、来る。','青くなるたび、狼へはじく'],x:1}},
 can:k=>!!KEI.T[k]&&!SIM&&!window.NOTOUR&&(k==='tri'?KEI.met():k==='jin'?!!S.waza.iai&&!!S.waza.dodge:k==='miw'?!!S.waza.dodge:true),
 // 本物の傷を見くらべる稽古か（keiko2.js の居合・神速）。その時だけ、hurtE が戦いと同じ計算をして、減った分をここへ渡す
 real:(e,o)=>{const c=g.kei,X=KEI.X[c.k];return c.dry||!!(X&&(X.any?X.any(c,e,o):e.boss&&o.mn&&g.ds&&X.real&&X.real(c)))},/* カイが自分で弾いた太刀だけ。立っている間の自動の斬りは、見くらべの数に混ぜない */
 dealt(e,dh,o,d0){const c=g.kei;if(!c.dry){parts(e.x,e.y-10,'#fff',6,260,5);KEI.X[c.k].dealt(c,e,dh,o,d0)}},
 /* 結果の画面から行く稽古：狼の三連を受けそこねていれば、三連の稽古。ほかは、見切りの稽古（早い・遅いなどの失敗が2回から）。終わると、もとの挑戦へもどる */
 rb(r){const T=HB.triSay(r);if(T&&T.n<3&&KEI.can('tri'))return'<button id="r4" class="txt k3t" data-k="tri">三連の稽古</button>';return KEI.can('dodge')&&r.mkE&&(r.mkE.hay+r.mkE.oso+r.mkE.muki+r.mkE.ren)>1?'<button id="r4" class="txt" data-k="dodge">見切りの稽古</button>':''},
 rg(r,f){const b=$('#r4');if(b)b.onclick=()=>{sfx('ui');b.dataset.k==='tri'?KEI.run('tri',f,1,{W:r.trW,back:'挑戦へ'}):KEI.run('dodge',f,1)}},
 /* 負けたわけに効く稽古を1つ（無ければ空）。わけの種類は KR.why の k */
 NM:{dodge:'見切り',leap:'兜割り',spin:'旋風',iai:'居合',dash:'疾走斬り',miw:'よける技の見分け'},
 of(W){const k={mk:'dodge',ar:'leap',tk:'spin',op:'iai',mob:has('spin')?'spin':'dash',buki:'miw'}[W&&W.k];return k&&(k==='miw'||S.waza[k])&&KEI.can(k)?k:''},
 re(k,f){KEI.run(k,f,(S.kei||{})[k]?1:0)},
 // 三連に、もう会ったか（会う前に、名前を出さない）
 met:()=>!!S.waza.dodge&&(S.clear[5]||0)>0&&(!!S.mtri||(S.jo||0)>4||!!((S.sh||{})[5]||{}).n||!!(S.tr||{})[5]),
 // 稽古の帯のボタン：強くはじいた直後の軽いタップは、ブラウザが click にしない事がある（「おわる」が9割きかなかった）。帯は途中で書きかわるので、1つずつでなく、帯ごと受ける。click が来ればそのまま、0.09秒待っても来なければ、代わりに押す
 tp(o){let k='',t=0,f=-9e3;const N=b=>b?b.id||JSON.stringify(b.dataset):'',B=e=>e&&e.closest?e.closest('button'):null;
  o.addEventListener('pointerdown',e=>{k=N(B(e.target))},true);o.addEventListener('pointercancel',()=>{k=''},true);
  o.addEventListener('pointerup',e=>{const n=N(B(document.elementFromPoint(e.clientX,e.clientY)));if(!n||n!==k)return;k='';clearTimeout(t);t=setTimeout(()=>{t=0;const b=o.hidden?null:[...o.querySelectorAll('button')].find(b=>N(b)===n);if(b){f=performance.now();b.click()}},90)},true);
  o.addEventListener('click',e=>{if(!e.isTrusted||!B(e.target))return;if(t){clearTimeout(t);t=0}else if(performance.now()-f<500){e.stopPropagation();e.preventDefault()}},true)},
 go(k,cb){if(!KEI.can(k))return cb&&cb();KEI.run(k,cb)},
 run(k,cb,free,o){
  const R={g,scr,OMQ,LOAN,runs:S.runs,cb:S.cb,tut:S.tut,mood};
  start(o&&o.at!=null?o.at:KEI.T[k].at,o&&o.dg||1,null,1);S.runs=R.runs;S.cb=R.cb;S.tut=R.tut;save();
  const st=g.st,d2=st.pw.dash2;Object.assign(st,{pw:d2?{dash2:1}:{},aw:{},cx:{},cb:[],hh:null,hhs:[],spS:0,dbl:0});
  Object.assign(g,{wave:9,esc:1,first:false,q:[],en:[],fx:[],num:[],cq:[],ck:[],call:null,hy:0,kei:{k,free:free?1:0,R,cb,n:0,bad:0,row:0,st:'',t:0,...o}});if(KEI.T[k].x)KEI.X[k].in(g.kei);
  mood='quiet';const p=P();p.x=WW/2;p.y=WH*.5+90;p.face=1;p.inv=0;p.dt0=-9;g.cam.x=p.x;g.cam.y=p.y-60;
  document.body.dataset.kei=k;let q=$('#kei');if(!q){q=document.createElement('div');q.id='kei';$('#battle').append(q);KEI.tp(q)}q.hidden=false;KEI.set('a')},
 // 見切りの稽古の帯。絵の輪の色は、足もとの本物の輪と同じ（赤の間は待つだけ。青くなったら、敵へはじく）
 say(q,c,te){const o=g.kei;if(!q||!o)return;KEN.obi(o,q,{te:te||{a:'akai',b:'akai',d:'kin',ok:'kin'}[o.st]||'akai',c,btn:o.free?'':o.solo?'おわる':'とばす',sub:o.free?'':o.solo?'ひとりで、やってみる':'師匠の教え'})},
 wr:t=>t.replace(/[^、。！　]+[、。！　]?/g,x=>`<u>${x}</u>`),
 best:()=>(S.keb||{})[g.kei.k]||0,
 set(s){const c=g.kei,T=KEI.T[c.k];c.st=s;c.t=0;c.bt=0;if(T.x)return KEI.X[c.k].set(c,s);
  if(s==='a'){inp.fk=0;KEI.lay();if(!c.V){c.cy=1;KEN.even();c.V=Math.max(2,Math.round(KEN.dry({xm:KEN.xmN(),op:9}).d/KEN.dry({xm:KEN.xmN()}).d))}KEI.say(T.a)}
  else if(s==='b'){const p=P(),e=g.boss,W=HB.mkW();e.op=0;KEI.say(T.b);c.z=HB.zc(e,p.x,p.y,120,W+(c.free?rnd(.55,1.25):c.bad||c.solo?1.25:1.7),0,{});c.hit=0;c.sb=0;g.mkE=null;p.mt=p.lt=null;sfx('warn')}},
 // 相手をならべる
 lay(){const c=g.kei,p=P(),a=A[g.area];g.en=[];g.zn=[];g.boss=null;p.cs=p.cl=0;
  {const k=$('#say').innerHTML;spawnBoss();$('#say').innerHTML=k;$('#say').hidden=true;$('#bossbar').hidden=true;mood='quiet';const e=g.boss;clearTimeout(g.sy);g.call=null;g.cam.look=0;g.shake=0;e.x=clamp(p.x,200,WW-200);e.y=clamp(p.y-190,220,WH-330);if(Math.abs(e.y-p.y)<150)e.y=p.y+190;e.born=.25;e.ic=e.ar=e.moe=0;e.hp=e.max=1e12;e.hs=1;if(KEI.T[c.k].x)e.act=null}},
 // 止まった相手
 ai(e,dt){e.kx=e.ky=0;if(e.boss&&KEI.X[g.kei.k]&&KEI.X[g.kei.k].ai)return KEI.X[g.kei.k].ai(g.kei,e,dt);const p=P(),dx=p.x-e.x;if(Math.abs(dx)>10)e.face=dx<0?-1:1;if(e.stg>0)return;
  if(e.boss){const D=Math.hypot(dx,p.y-e.y);if(D>250){e.x+=dx/D*160*.016;e.y+=(p.y-e.y)/D*160*.016}}},
 // 青の間だけ、時間がゆっくりになる（はじめの稽古だけ。まちがえるほど、長く待ってくれる）
 sp(){const c=g.kei;if(KEI.T[c.k].x)return c.sl||(c.slow?.5:1);return!c.free&&!(c.solo&&c.bad<2)&&c.st==='b'&&HB.mkNow()?c.bad>1?.12:c.bad?.28:.4:1},
 tick(dt){const c=g.kei,p=P(),e=g.boss,T=KEI.T[c.k];c.t+=dt;p.ult=0;p.hp=g.st.HP;p.cs=0;if(c.k!=='leap'||!p.leap)p.cl=0;g.combo=0;p.lvK=0;if(T.x)return KEI.X[c.k].tick(c,dt);
  if(c.st==='ok'){if(c.t>(c.free?1:2.1)){if(c.free){KEI.set('a');KEI.set('b')}else if(!c.solo){/* 手本の次は、ひとりで1回。青の間も、本当の速さ */c.solo=1;c.bad=0;KEI.set('a')}else KEI.end(1)}return}
  if(c.st==='ng'){if(c.t>(c.free?.9:1.5))KEI.set('b');return}
   if(c.st==='a'){if(c.t>(c.free?.4:c.solo?.9:1.7)&&e.born<=0)KEI.set('b');return}
   if(c.st==='d'){if(c.free&&c.t>1.3){e.op=0;KEI.done()}return}
   if((g.mkN||0)>(c.m0||0)){c.m0=g.mkN;c.st='d';c.t=0;e.op=e.opM=9;KEI.say(T.d,'gold');return}
   const z=c.z,W=HB.mkW();if(z.t>W+.05){const f=Math.min(1,dt*10);z.x+=(p.x-z.x)*f;z.y+=(p.y-z.y)*f}
   e.z=z.t<.3?Math.sin((1-z.t/.3)*Math.PI)*46:0;
   if(!c.sb&&HB.mkNow()){c.sb=1;KEI.say(T.c,'blue','aoi')}
   if(z.t<=0||!g.zn.includes(z)){if(c.t-(c.ze||(c.ze=c.t))>.18){c.ze=0;e.z=0;const m=c.hit||(HB.inz(z,p.x,p.y,16)?'no':'away');KEI.miss(m)}}},
 miss(m){const c=g.kei,T=KEI.T[c.k];c.bad++;c.row=0;c.st='ng';c.t=0;sfx('ui');KEI.say(T.ng[m]||T.ng.no,'warn',m==='hay'||m==='ren'?'akai':'aoi')},
 // 当たった：傷のかわりに、わけを言う
 hurt(src,lm){const c=g.kei,p=P();if(c&&KEI.T[c.k].x){const w=p.mt&&g.t-p.mt.t<1?p.mt.w:'no';HB.mkHit(src);if(KEI.X[c.k].hurt)KEI.X[c.k].hurt(c,src,w,lm);p.inv=.8;g.red=.25;g.shake=8;sfx('hurt');const a=Math.atan2(p.y-src.y,p.x-src.x);p.kb={x:Math.cos(a)*240,y:Math.sin(a)*240,t:.12};return}if(!c||c.hit||c.st!=='b')return;const w=p.mt&&g.t-p.mt.t<1?p.mt.w:'no';HB.mkHit(src);c.hit=w;p.inv=.6;g.red=.25;g.shake=8;sfx('hurt');const a=Math.atan2(p.y-src.y,p.x-src.x);p.kb={x:Math.cos(a)*240,y:Math.sin(a)*240,t:.12}},
 late(){const c=g.kei;if(c&&KEI.T[c.k].x){if(KEI.X[c.k].late)KEI.X[c.k].late(c);return}if(c&&c.hit==='no')c.hit='oso'},
 // 半歩の一太刀が入った
 han(){const c=g.kei;if(c&&c.k==='tri')KEI.X.tri.han(c)},
 // 斬った：見切りの後の、金の隙への追撃まで決めたら、決まり
 hit(e,o){const c=g.kei,d=g.ds;e.fl=.12;if(KEI.T[c.k].x)return;if(!SIM)parts(e.x,e.y-10,'#fff',5,240,5);if(c.st==='d'&&d&&!d.mk){e.op=0;KEI.done(e)}},
 done(e){const c=g.kei,f=c.free;if(c.st==='ok')return;c.st='ok';c.t=0;c.n++;c.row++;S.kei=Object.assign({},S.kei,{[c.k]:1});if(f&&c.row>KEI.best())S.keb=Object.assign({},S.keb,{[c.k]:c.row});save();
  g.shake=16;g.flash=.35;sfx('brk');if(e)KEN.flash(e);sfx(f?'lv':'jingi');
  /* 何が効いたか：隙のない時の一太刀と、金の隙の一太刀の差（戦いと同じ計算） */KEI.say(e?[`ふだんの一太刀の、${c.V}倍！`,f||c.solo?'見切って作った隙は、大きな反撃の機会':'今度は、お前の番だ']:['見切れたぞ。','金の隙に、追撃を忘れるな'],'gold','kin')},
 /* 主ごとの稽古：1くり返しの動き */
 X:{
  tri:{
   in(c){c.R0=[];c.slow=c.kae?0:S.k3s==null?1:S.k3s;c.W=c.W||HB.mkWv(3,0,1)},
   set(c,s){const e0=g.boss;if(s==='a'){inp.fk=0;c.a=null;c.hd=0;if(c.up)c.slow=c.up=0;/* ゆっくりでできた：つぎは、本番の速さ */c.w=[null,null,null];c.al='';if(!e0)KEI.lay();else{const p=P(),e=e0;e.act=null;e.op=0;e.tr3=null;e.stg=0;g.zn=[];g.han=0;g.triA=null;e.br=e.brk=0;/* 前の回でたまった「崩し」を持ちこさない */for(let k=0;k<4;k++)g.fx.push({k:'puff',x:e.x,y:e.y,t:-.03*k,d:.35,c:'#dfe6ff'});const up=p.y>560?-1:1;e.x=clamp(p.x,130,WW-130);e.y=clamp(p.y+up*250,150,WH-150);sfx('swing')}KEI.X.tri.draw(c)}
    else if(s==='r'){const W=c.w=HB.triWhys(c.a),n=W.filter(w=>w&&w.k==='ok').length;c.n++;c.ok=n>2;if(n>2&&c.kae){/* 敗因の稽古（kaeshi.js）：記録は変えない。本番の速さで3つとも受けたら、再戦のボタンへ */c.row++;c.win=!c.slow;c.up=c.slow}else if(n>2){c.row++;S.kei=Object.assign({},S.kei,{tri:1});if(!c.slow&&c.row>KEI.best())S.keb=Object.assign({},S.keb,{tri:c.row});save()}else{c.row=0;c.bad++;sfx('ui')}KEI.X.tri.draw(c)}},
   tick(c,dt){const e=g.boss,a=c.a;if(!e)return;
    if(c.st==='a'){if(c.t>(c.n?.55:c.slow?1.1:1.5)&&e.born<=0){c.a=e.act={k:'tri',t:0};c.st='t';c.t=0}}
    else if(c.st==='t'){const W=HB.triWhys(a),k=JSON.stringify(W.map(w=>w&&w.k));if(k!==c.wk){c.wk=k;c.w=W;KEI.X.tri.draw(c)}if(a.end){if(a.n3>2){c.st='h';c.t=0;KEI.X.tri.draw(c)}else if((c.al=(c.al||0)+dt)>.34)KEI.set('r')}}
    else if(c.st==='h'){if(!(g.han>g.t)&&!P().dash&&c.t>.4)KEI.set('r')}
    else if(c.win){if(!c.pan&&c.t>.75)KAE.panel(c)}else if(c.t>(c.ok?2.6:2.3)*(c.slow?.5:1))KEI.set('a')},
   ai(c,e,dt){const p=P();if(c.st==='t'&&e.act===c.a&&c.a){const r=HB.mv.tri(e,c.a,dt,p);if(r)e.act=null}else if(Math.abs(p.x-e.x)>10)e.face=p.x<e.x?-1:1},
   han(c){if(c.st!=='h')return;c.hd=1;/* 最後の一太刀まで、決めた */g.call=null;call('三つとも、見切った！','#ffd85a',1.8,'……見事だ、カイ。');sfx('jingi');KEI.set('r')},
   // 師匠の一言：1つめの失敗について（3つとも同じ失敗なら、まとめて）
   say(c){if(c.win)return KAE.YS.tri;const W=c.w,L=W.map((w,i)=>[w,i]).filter(x=>x[0]&&x[0].k!=='ok');if(!L.length&&!c.hd)return['三つは見切れた。','今度は最後に狼へはじけ'];if(!L.length)return c.slow?['……見事だ。','つぎは「本番」の速さで']:['……見事だ、カイ。',c.row>1?`続けて ${c.row}回`:'もう一度、できるか'];const k=L[0][0].k,same=L.length>1&&L.every(x=>x[0].k===k),n=same?(L.length>2?'三つとも、':'二つ、'):['一つ目だ。','二つ目だ。','三つ目だ。'][L[0][1]];
    return[n+{hay:same?'早い。':'もう、ひと呼吸待て。',oso:same?'遅い。':'青を見たら、すぐ出ろ。',muki:same?'向きが違う。':'狼の方へ、出ろ。',ren:same?'あわてるな。':'あわてるな。',no:same?'見送ったな。':'見送ったな。',yoke:same?'よけたな。':'よけるな。'}[k],{hay:'輪が青くなってから、はじく',oso:'青くなったら、すぐはじく',muki:'狼のいる方へ、はじく',ren:'1回はじいたら、つぎの青まで指を休める',no:'青くなったら、狼へはじく',yoke:'よけずに、狼へ踏みこむ'}[k]]},
   draw(c){const o=$('#kei'),T=KEI.T.tri,q=c.st==='r'?KEI.X.tri.say(c):c.st==='h'?['三つとも、受けた！','いまだ。狼へ、はじけ']:T.a,M=w=>!w?['・','']:w.k==='ok'?['○','ok']:w.k==='no'?['×','ng']:['△','nr'];o.className='k3p '+(c.st==='r'&&c.ok&&c.hd||c.st==='h'?'gold':'')+(c.st==='h'||c.st==='r'&&c.ok?' k3k':'');
    o.innerHTML=`<div class="k3h"><b class="ki1">稽</b>${c.win?'':`<span class="ksw">${[1,0].map(v=>`<button data-sp="${v}" class="${(c.slow?1:0)===v?'on':''}">${v?'ゆっくり':'本番'}</button>`).join('')}</span>`}<small>${c.kae?'三連の見切り':c.row?`続けて <b>${c.row}</b> 回`:'三連の稽古'}</small><button id="ksk">${c.back||'おわる'}</button></div><p><b>${KEI.wr(q[0])}</b><span>${KEI.wr(q[1])}</span></p><div class="k3r">${['一','二','三'].map((n,i)=>{const w=c.w[i],m=M(w);return`<i class="${m[1]}"><u>${n}</u><b>${m[0]}</b><em>${w?HB.tw(w):''}</em></i>`}).join('')}${c.st==='h'||c.st==='r'&&c.ok?`<i class="${c.st==='h'?'':c.hd?'ok':'nr'}"><u>返</u><b>${c.st==='h'?'・':c.hd?'○':'－'}</b><em>${c.st==='h'?'狼へ':c.hd?'一閃':'はじかず'}</em></i>`:''}</div>`;
    $('#ksk').onclick=e=>{e.stopPropagation();sfx('ui');KEI.end()};o.querySelectorAll('[data-sp]').forEach(b=>b.onclick=e=>{e.stopPropagation();sfx('ui');const v=+b.dataset.sp;if(v===(c.slow?1:0))return;if(c.win)return;c.slow=v;c.row=0;if(!c.kae){S.k3s=v;save()}if(c.a&&!c.a.end){c.a.end='cut';g.triA=null}KEI.set('a')})},
  }},
 /* ok=1：できて終わった。それ以外：とちゅうでやめた。敗因の稽古（c.fin）だけが、この2つを分けて受け取る */
 end(ok){const c=g&&g.kei;if(!c)return;const R=c.R;delete document.body.dataset.kei;const o=$('#kei');o.hidden=true;for(const q of['#bossbar','#coach','#say','#ps','#cbt'])$(q).hidden=true;inp.on=false;inp.kx=inp.ky=0;g=R.g;OMQ=R.OMQ;LOAN=R.LOAN;mood=R.mood;last=performance.now();if(R.scr!=='battle')show(R.scr);save();c.fin?c.fin(ok===1):c.cb&&c.cb()},
};
