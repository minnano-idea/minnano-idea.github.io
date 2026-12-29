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
  dodge:{at:0,a:['急ぐな、カイ。','赤い輪のうちは、はじかずに待つ'],b:['敵が動く、その一瞬を見ろ。','輪が青くなるまで、待つ'],c:['今だ。踏み込め！','敵へ、はじけ'],d:['隙だ。斬れ！','金色の敵へ、もう一度 はじけ'],
   ng:{hay:['まだ早い。','輪が青くなってから、敵へはじく'],muki:['逃げるな。','敵の方へ、はじく'],ren:['あわてるな。','指を止めて、青くなるのを待つ'],oso:['おしい。少し遅い。','輪が青くなったら、すぐはじく'],no:['いま、青かった。','青くなったら、敵へはじく'],away:['離れるな。','よけずに、敵へ踏みこむ']}},
  spin:{at:1,a:['糸で、つながっている。','指で、くるっと円をかく'],ng:['斬っても、切れぬ。','円をかくと、糸が切れる']},
  iai:{at:2,a:['指を止めて、待て。','指を置いたまま、じっとする'],b:['刃が光った。いまだ！','敵へ、はじけ'],ng:['待ちが足りぬ。','指を置いて、刃が光ってからはじく']},
  leap:{at:3,a:['棘は、上から割れ。','画面を、ぽんと1回押す'],ng:['棘に、刃は通らぬ。','はじかずに、ぽんと押す']},
  tri:{at:5,a:['三つの太刀が、来る。','青くなるたび、狼へはじく'],x:1},
  back:{at:4,a:['突き抜けて、すぐ戻れ。','敵へはじいて、すぐ逆へはじく'],b:['いまだ、戻れ！','逆へ、はじけ'],ng:['戻りが遅い。','突き抜けたら、すぐ逆へはじく']}},
 can:k=>!!KEI.T[k]&&!SIM&&!window.NOTOUR&&(k!=='tri'||KEI.met()),
 /* 結果の画面から行く稽古：狼の三連を受けそこねていれば、三連の稽古。ほかは、見切りの稽古（早い・遅いなどの失敗が2回から）。終わると、もとの挑戦へもどる */
 rb(r){const T=HB.triSay(r);if(T&&T.n<3&&KEI.can('tri'))return'<button id="r4" class="txt k3t" data-k="tri">三連の稽古</button>';return KEI.can('dodge')&&r.mkE&&(r.mkE.hay+r.mkE.oso+r.mkE.muki+r.mkE.ren)>1?'<button id="r4" class="txt" data-k="dodge">見切りの稽古</button>':''},
 rg(r,f){const b=$('#r4');if(b)b.onclick=()=>{sfx('ui');b.dataset.k==='tri'?KEI.run('tri',f,1,{W:r.trW,back:'挑戦へ'}):KEI.run('dodge',f,1)}},
 // 三連に、もう会ったか（会う前に、名前を出さない）
 met:()=>!!S.waza.dodge&&(S.clear[5]||0)>0&&(!!S.mtri||(S.jo||0)>4||!!((S.sh||{})[5]||{}).n||!!(S.tr||{})[5]),
 go(k,cb){if(!KEI.can(k))return cb&&cb();KEI.run(k,cb)},
 run(k,cb,free,o){
  const R={g,scr,OMQ,LOAN,runs:S.runs,cb:S.cb,mood};
  start(KEI.T[k].at,1,null,1);S.runs=R.runs;S.cb=R.cb;save();
  const st=g.st,d2=st.pw.dash2;Object.assign(st,{pw:d2?{dash2:1}:{},aw:{},cx:{},cb:[],hh:null,hhs:[],spS:0,dbl:0});
  Object.assign(g,{wave:9,esc:1,first:false,q:[],en:[],fx:[],num:[],cq:[],ck:[],call:null,hy:0,kei:{k,free:free?1:0,R,cb,n:0,bad:0,row:0,st:'',t:0,...o}});if(k==='tri')KEI.X.tri.in(g.kei);
  mood='quiet';const p=P();p.x=WW/2;p.y=WH*.5+90;p.face=1;p.inv=0;p.dt0=-9;g.cam.x=p.x;g.cam.y=p.y-60;
  document.body.dataset.kei=k;let q=$('#kei');if(!q){q=document.createElement('div');q.id='kei';$('#battle').append(q)}q.hidden=false;KEI.set('a')},
 say(q,c){if(!q||!g.kei)return;const o=$('#kei'),f=g.kei.free;o.className=c||'';o.innerHTML=`<div class="kg">${g.kei.k==='dodge'&&(c==='blue'||g.kei.st==='a'||g.kei.st==='b')?KEI.mih(c==='blue'):ges(g.kei.k)}</div><p><small>${f?`稽古　続けて <b>${g.kei.row}</b> 回${KEI.best()>1?`（最高 ${KEI.best()}）`:''}`:g.kei.solo?'ひとりで、やってみる':'師匠の教え'}</small><b>${KEI.wr(q[0])}</b><span>${KEI.wr(q[1])}</span></p><button id="ksk">${f?'おわる':'とばす'}</button>`;$('#ksk').onclick=e=>{e.stopPropagation();sfx('ui');KEI.end()}},
 /* 見切りの見本。色は、足もとの本物の輪と同じ：赤の間は、待つだけ（動かない）。青くなったら、相手へはじく */
 mih:b=>`<svg viewBox="0 0 120 76" class="ges"><path d="M32 50 L92 24" fill="none" stroke="#fff5" stroke-width="8" stroke-linecap="round"/><circle cx="96" cy="22" r="9" fill="#ff5a4a"/><circle cx="32" cy="50" r="${b?17:23}" fill="none" stroke-width="5" stroke="${b?'#4ad4ff':'#ff4a3a'}"/><circle ${b?'':'cx="32" cy="50" '}r="9" fill="#fff">${b?'<animateMotion dur=".8s" repeatCount="indefinite" path="M32 50 L92 24" calcMode="linear" keyTimes="0;.25;.7;1" keyPoints="0;0;1;1"/>':''}</circle></svg>`,
 wr:t=>t.replace(/[^、。！　]+[、。！　]?/g,x=>`<u>${x}</u>`),
 best:()=>(S.keb||{})[g.kei.k]||0,
 set(s){const c=g.kei,T=KEI.T[c.k];c.st=s;c.t=0;c.bt=0;if(T.x)return KEI.X[c.k].set(c,s);
  if(s==='a'){inp.fk=0;KEI.lay();KEI.say(T.a);if(c.k!=='dodge')c.st='b'}
  else if(s==='b'){const p=P(),e=g.boss,W=HB.mkW();e.op=0;KEI.say(T.b);c.z=HB.zc(e,p.x,p.y,120,W+(c.free?rnd(.55,1.25):c.bad||c.solo?1.25:1.7),0,{});c.hit=0;c.sb=0;g.mkE=null;p.mt=p.lt=null;sfx('warn')}},
 // 相手をならべる
 lay(){const c=g.kei,p=P(),a=A[g.area];g.en=[];g.zn=[];g.boss=null;p.cs=p.cl=0;
  if(c.k==='dodge'||c.k==='iai'||c.k==='tri'){const k=$('#say').innerHTML;spawnBoss();$('#say').innerHTML=k;$('#say').hidden=true;$('#bossbar').hidden=true;mood='quiet';const e=g.boss;clearTimeout(g.sy);g.call=null;g.cam.look=0;g.shake=0;e.x=clamp(p.x,200,WW-200);e.y=clamp(p.y-190,220,WH-330);if(Math.abs(e.y-p.y)<150)e.y=p.y+190;e.born=.25;e.ic=e.ar=e.moe=0;e.hp=e.max=1e12;e.hs=1;if(c.k==='tri')e.act=null;else if(c.k==='iai'){e.op=9;e.opM=9}}
  else if(c.k==='spin')for(let i=0;i<7;i++){const q=i/7*TAU,e=spawnE(a.e[0],clamp(p.x+Math.cos(q)*125,MG,WW-MG),clamp(p.y+Math.sin(q)*125,MG+40,WH-MG));e.sh=0;e.ln='K'}
  else if(c.k==='leap'){const e=spawnE(a.e[0],clamp(p.x,150,WW-150),clamp(p.y-170,190,WH-200));e.sh=0;e.th=1;e.r*=1.35;e.s*=1.6}
  else for(let i=0;i<5;i++){const e=spawnE(a.e[0],clamp(p.x+(i%2?34:-34)*(i>0),110,WW-110),clamp(p.y-85-i*24,170,WH-140));e.sh=0}},
 // 止まった相手
 ai(e,dt){e.kx=e.ky=0;if(g.kei.k==='tri'&&e.boss)return KEI.X.tri.ai(g.kei,e,dt);const p=P(),dx=p.x-e.x;if(Math.abs(dx)>10)e.face=dx<0?-1:1;if(e.stg>0)return;
  if(e.boss){const D=Math.hypot(dx,p.y-e.y);if(D>250){e.x+=dx/D*160*.016;e.y+=(p.y-e.y)/D*160*.016}}},
 // 青の間だけ、時間がゆっくりになる（はじめの稽古だけ。まちがえるほど、長く待ってくれる）
 sp(){const c=g.kei;if(c.k==='tri')return c.slow?.5:1;return!c.free&&!(c.solo&&c.bad<2)&&c.k==='dodge'&&c.st==='b'&&HB.mkNow()?c.bad>1?.12:c.bad?.28:.4:1},
 tick(dt){const c=g.kei,p=P(),e=g.boss,T=KEI.T[c.k];c.t+=dt;p.ult=0;p.hp=g.st.HP;p.cs=0;if(c.k!=='leap'||!p.leap)p.cl=0;g.combo=0;p.lvK=0;if(T.x)return KEI.X[c.k].tick(c,dt);
  if(c.st==='ok'){if(c.t>(c.free?.75:1.9)){if(c.free){KEI.set('a');if(c.k==='dodge')KEI.set('b')}else if(!c.solo){/* 手本の次は、ひとりで1回。青の間も、本当の速さ */c.solo=1;c.bad=0;KEI.set('a')}else KEI.end(1)}return}
  if(c.st==='ng'){if(c.t>(c.free?.9:1.5))KEI.set(c.k==='dodge'?'b':'a');return}
  if(c.k==='dodge'){
   if(c.st==='a'){if(c.t>(c.free?.4:c.solo?.9:1.7)&&e.born<=0)KEI.set('b');return}
   if(c.st==='d'){if(c.free&&c.t>1.3){e.op=0;KEI.done()}return}
   if((g.mkN||0)>(c.m0||0)){c.m0=g.mkN;c.st='d';c.t=0;e.op=e.opM=9;KEI.say(T.d,'gold');return}
   const z=c.z,W=HB.mkW();if(z.t>W+.05){const f=Math.min(1,dt*10);z.x+=(p.x-z.x)*f;z.y+=(p.y-z.y)*f}
   e.z=z.t<.3?Math.sin((1-z.t/.3)*Math.PI)*46:0;
   if(!c.sb&&HB.mkNow()){c.sb=1;KEI.say(T.c,'blue')}
   if(z.t<=0||!g.zn.includes(z)){if(c.t-(c.ze||(c.ze=c.t))>.18){c.ze=0;e.z=0;const m=c.hit||(HB.inz(z,p.x,p.y,16)?'no':'away');KEI.miss(m)}}return}
  if(c.k==='iai'){e.op=e.opM=9;if(p.iai&&!c.sb){c.sb=1;KEI.say(T.b,'gold')}else if(!p.iai&&c.sb&&!p.dash&&c.t>.5){c.sb=0;KEI.say(T.a)}}
  else if(c.k==='back'){const o=p.ld&&p.ld.h>0&&g.t-p.ld.t<.6;if(o&&!c.sb){c.sb=1;KEI.say(T.b,'gold')}else if(!o&&c.sb&&!p.dash&&c.t>(c.bt||0)+.2){c.sb=0;KEI.miss()}if(o||p.dash)c.bt=c.t}
  if(!g.en.length&&c.st==='b')KEI.set('a')},
 miss(m){const c=g.kei,T=KEI.T[c.k];c.bad++;c.row=0;c.st='ng';c.t=0;sfx('ui');KEI.say(m?T.ng[m]||T.ng.no:T.ng)},
 // 当たった：傷のかわりに、わけを言う
 hurt(src){const c=g.kei,p=P();if(c&&c.k==='tri'){HB.mkHit(src);p.inv=.8;g.red=.25;g.shake=8;sfx('hurt');const a=Math.atan2(p.y-src.y,p.x-src.x);p.kb={x:Math.cos(a)*240,y:Math.sin(a)*240,t:.12};return}if(!c||c.hit||c.st!=='b')return;const w=p.mt&&g.t-p.mt.t<1?p.mt.w:'no';HB.mkHit(src);c.hit=w;p.inv=.6;g.red=.25;g.shake=8;sfx('hurt');const a=Math.atan2(p.y-src.y,p.x-src.x);p.kb={x:Math.cos(a)*240,y:Math.sin(a)*240,t:.12}},
 late(){const c=g.kei;if(c&&c.k!=='tri'&&c.hit==='no')c.hit='oso'},
 // 半歩の一太刀が入った
 han(){const c=g.kei;if(c&&c.k==='tri')KEI.X.tri.han(c)},
 // 斬った：技が正しく出ていたら、決まり
 hit(e,o){const c=g.kei,d=g.ds;if(c.k==='tri'){e.fl=.12;return}e.fl=.12;if(!SIM)parts(e.x,e.y-10,'#fff',5,240,5);if(c.st==='ok'||c.st==='ng'||c.st==='a')return;
  if(c.k==='dodge'){if(c.st==='d'&&d&&!d.mk){e.op=0;KEI.done(e)}}
  else if(c.k==='spin'){if(o.cut){e.dead=1;parts(e.x,e.y,'#d9a0ff',12,300,7);if(!g.en.some(q=>!q.dead))KEI.done()}else if(!(o.dash&&!d)&&c.t>.6)KEI.say(KEI.T.spin.ng)}
  else if(c.k==='iai'){if(d&&d.ia)KEI.done(e);else if(d&&c.t>.4)KEI.say(KEI.T.iai.ng)}
  else if(c.k==='leap'){if(o.leap&&o.cr)KEI.done(e);else if(d&&c.t>.4)KEI.say(KEI.T.leap.ng)}
  else if(c.k==='back'&&d&&d.bk)KEI.done(e)},
 done(e){const c=g.kei,f=c.free;if(c.st==='ok')return;c.st='ok';c.t=0;c.n++;c.row++;S.kei=Object.assign({},S.kei,{[c.k]:1});if(f&&c.row>KEI.best())S.keb=Object.assign({},S.keb,{[c.k]:c.row});save();
  if(!f||c.k!=='dodge')for(const q of g.en)if(!q.dead){q.dead=1;parts(q.x,q.y,'#ffd85a',q.boss?46:12,460,10);g.fx.push({k:'ring',x:q.x,y:q.y,t:0,d:.5,c:'#ffd85a',z:q.boss?260:120})}
  g.shake=16;g.flash=.35;sfx('brk');if(!f){g.later.push({t:.35,f:()=>{if(g.kei!==c)return;sfx('jingi');KEI.say(c.solo?['見事だ。','戦いでも、そのとおりに']:['よし。','今度は、お前の番だ'],'gold')}})}else{sfx('lv');KEI.say([c.row>4&&c.row%5===0?c.row+'回、続けて！':'見事だ。','その調子'],'gold')}},
 /* 主ごとの稽古：1くり返しの動き */
 X:{
  tri:{
   in(c){c.R0=[];c.slow=S.k3s==null?1:S.k3s;c.W=c.W||HB.mkWv(3,0,1)},
   set(c,s){const e0=g.boss;if(s==='a'){inp.fk=0;c.a=null;c.hd=0;c.w=[null,null,null];c.al='';if(!e0)KEI.lay();else{const p=P(),e=e0;e.act=null;e.op=0;e.tr3=null;e.stg=0;g.zn=[];g.han=0;g.triA=null;e.br=e.brk=0;/* 前の回でたまった「崩し」を持ちこさない */for(let k=0;k<4;k++)g.fx.push({k:'puff',x:e.x,y:e.y,t:-.03*k,d:.35,c:'#dfe6ff'});const up=p.y>560?-1:1;e.x=clamp(p.x,130,WW-130);e.y=clamp(p.y+up*250,150,WH-150);sfx('swing')}KEI.X.tri.draw(c)}
    else if(s==='r'){const W=c.w=HB.triWhys(c.a),n=W.filter(w=>w&&w.k==='ok').length;c.n++;c.ok=n>2;if(n>2){c.row++;S.kei=Object.assign({},S.kei,{tri:1});if(!c.slow&&c.row>KEI.best())S.keb=Object.assign({},S.keb,{tri:c.row});save()}else{c.row=0;c.bad++;sfx('ui')}KEI.X.tri.draw(c)}},
   tick(c,dt){const e=g.boss,a=c.a;if(!e)return;
    if(c.st==='a'){if(c.t>(c.n?.55:c.slow?1.1:1.5)&&e.born<=0){c.a=e.act={k:'tri',t:0};c.st='t';c.t=0}}
    else if(c.st==='t'){const W=HB.triWhys(a),k=JSON.stringify(W.map(w=>w&&w.k));if(k!==c.wk){c.wk=k;c.w=W;KEI.X.tri.draw(c)}if(a.end){if(a.n3>2){c.st='h';c.t=0;KEI.X.tri.draw(c)}else if((c.al=(c.al||0)+dt)>.34)KEI.set('r')}}
    else if(c.st==='h'){if(!(g.han>g.t)&&!P().dash&&c.t>.4)KEI.set('r')}
    else if(c.t>(c.ok?2.6:2.3)*(c.slow?.5:1))KEI.set('a')},
   ai(c,e,dt){const p=P();if(c.st==='t'&&e.act===c.a&&c.a){const r=HB.mv.tri(e,c.a,dt,p);if(r)e.act=null}else if(Math.abs(p.x-e.x)>10)e.face=p.x<e.x?-1:1},
   han(c){if(c.st!=='h')return;c.hd=1;/* 最後の一太刀まで、決めた */g.call=null;call('三つとも、見切った！','#ffd85a',1.8,'……見事だ、カイ。');sfx('jingi');KEI.set('r')},
   // 師匠の一言：1つめの失敗について（3つとも同じ失敗なら、まとめて）
   say(c){const W=c.w,L=W.map((w,i)=>[w,i]).filter(x=>x[0]&&x[0].k!=='ok');if(!L.length&&!c.hd)return['三つは見切れた。','今度は最後に狼へはじけ'];if(!L.length)return c.slow?['……見事だ。','つぎは「本番」の速さで']:['……見事だ、カイ。',c.row>1?`続けて ${c.row}回`:'もう一度、できるか'];const k=L[0][0].k,same=L.length>1&&L.every(x=>x[0].k===k),n=same?(L.length>2?'三つとも、':'二つ、'):['一つ目だ。','二つ目だ。','三つ目だ。'][L[0][1]];
    return[n+{hay:same?'早い。':'もう、ひと呼吸待て。',oso:same?'遅い。':'青を見たら、すぐ出ろ。',muki:same?'向きが違う。':'狼の方へ、出ろ。',ren:same?'あわてるな。':'あわてるな。',no:same?'見送ったな。':'見送ったな。',yoke:same?'よけたな。':'よけるな。'}[k],{hay:'輪が青くなってから、はじく',oso:'青くなったら、すぐはじく',muki:'狼のいる方へ、はじく',ren:'1回はじいたら、つぎの青まで指を休める',no:'青くなったら、狼へはじく',yoke:'よけずに、狼へ踏みこむ'}[k]]},
   draw(c){const o=$('#kei'),T=KEI.T.tri,q=c.st==='r'?KEI.X.tri.say(c):c.st==='h'?['三つとも、受けた！','いまだ。狼へ、はじけ']:T.a,M=w=>!w?['・','']:w.k==='ok'?['○','ok']:w.k==='no'?['×','ng']:['△','nr'];o.className='k3p '+(c.st==='r'&&c.ok&&c.hd||c.st==='h'?'gold':'')+(c.st==='h'||c.st==='r'&&c.ok?' k3k':'');
    o.innerHTML=`<div class="k3h"><span>${[1,0].map(v=>`<button data-sp="${v}" class="${(c.slow?1:0)===v?'on':''}">${v?'ゆっくり':'本番'}</button>`).join('')}</span><small>${c.row?`続けて <b>${c.row}</b> 回`:'三連の稽古'}</small><button id="ksk">${c.back||'おわる'}</button></div><p><b>${KEI.wr(q[0])}</b><span>${KEI.wr(q[1])}</span></p><div class="k3r">${['一','二','三'].map((n,i)=>{const w=c.w[i],m=M(w);return`<i class="${m[1]}"><u>${n}</u><b>${m[0]}</b><em>${w?HB.tw(w):''}</em></i>`}).join('')}${c.st==='h'||c.st==='r'&&c.ok?`<i class="${c.st==='h'?'':c.hd?'ok':'nr'}"><u>返</u><b>${c.st==='h'?'・':c.hd?'○':'－'}</b><em>${c.st==='h'?'狼へ':c.hd?'一閃':'はじかず'}</em></i>`:''}</div>`;
    $('#ksk').onclick=e=>{e.stopPropagation();sfx('ui');KEI.end()};o.querySelectorAll('[data-sp]').forEach(b=>b.onclick=e=>{e.stopPropagation();sfx('ui');const v=+b.dataset.sp;if(v===(c.slow?1:0))return;c.slow=v;c.row=0;S.k3s=v;save();if(c.a&&!c.a.end){c.a.end='cut';g.triA=null}KEI.set('a')})},
  }},
 end(){const c=g&&g.kei;if(!c)return;const R=c.R;delete document.body.dataset.kei;const o=$('#kei');o.hidden=true;for(const q of['#bossbar','#coach','#say','#ps','#cbt'])$(q).hidden=true;inp.on=false;inp.kx=inp.ky=0;g=R.g;OMQ=R.OMQ;LOAN=R.LOAN;mood=R.mood;last=performance.now();if(R.scr!=='battle')show(R.scr);save();c.cb&&c.cb()},
};
