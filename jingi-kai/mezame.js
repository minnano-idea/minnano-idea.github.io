'use strict';
/* ===== 神器の、はじめての目覚め（第8版）=====
   初めて手に入れた神器が、本編の戦いで、初めて「ほんとうに効いた」時だけ、「骸の腕、目覚める。」と短く知らせる。1本につき、1回だけ。
   ・S.mez＝まだ「読めるように知らせて」いない、新しい神器（{gasha:1}。1＝まだ効いていない　2＝効いたが、まだ知らせていない）。印を付けるのは、初めて手に入れた時（MZ.add）だけ。
     → 前から持っていた神器には、付かない。効いた時（2）と、知らせた時（消す）は別。読める前に討伐・敗北・中断・読み込み直しになったら 2 のまま残り、次に効いた時に、その時の戦果で知らせる（第10版。前は、効いた瞬間に消していて、2つの神器が同時に効くと、先の知らせが描かれる前に消えた）
   ・数えないもの：着けただけ・詳細の実演（JIT）・試し斬り（DM・g.trial・g.tryo）・稽古・手合わせ・師匠の試練・はじまりの物語・無銘の「まね」・合体技
   ・「効いた」＝その神器の技が、敵に当たった時だけ（空振りでは、数えない）。守りの神器は、ほんとうに守った時（倒れる一撃を耐えた・攻撃をはね返した・弾を消した）。修羅は、傷で力が2割より上がっている時の一撃
   ・1回の発動ごとの帳面 m（第10版）：H 当たった敵／K その発動が倒した敵／D 転ばせた敵／F 転んでいる間に、ほかの攻撃で倒れた敵（追撃）／Z 凍らせた敵／S 消した弾の数。
     どれも「起きたその時」に書く（hurtE → hit、kill → kl、FIST.hit → dn）。見せる時に、敵が死んでいるかを読み直さない（前は、拳に当たっただけの敵が、あとから別の一撃で倒れても「拳で倒した」に入っていた）
     何の技かは cls(o)、同じ発動かは通し番号 n（byRun の g.bq・MZ.as）。番号の無い技は、最初の当たりから0.35秒の間だけ
   ・いっしょに効いた時は、1つずつ順番に（g.mz＝見せている物、g.mzq＝待っている物）。技の効き目も操作も、待たせない
   ・見せ方：着弾した所に「神器の名前」と金の輪、当たった敵の足もとに金の印。左上の帯に、名前と戦果
     戦いは止めない。敵の予告・カイ・見切りの青い輪が重なる間は、字をうすくし、その間は「読めた」に数えない。光をおさえる設定では、輪を広げない。乱数（R）は使わない（使うと、師匠の試練の流れが変わる） */
const MZ={
 D:1.9,D2:1.5,RD:1,DX:5, // 見せる長さ（秒）。次が待っている時は D2　RD：はっきり見えていた時間がこれだけあれば「読めた」（ここで初めて S.mez から消す）　DX：かくれつづけても、ここまで
 // 神器ごとの力を、ひとことで（戦果の画面・比べる画面。くわしい文は data.js の J の d）
 AB:{homura:'疾走した道が、爆発する',setsu:'斬った敵が凍り、砕け散る',naru:'ひと振りごとに、雷が走る',ryu:'突くたびに、龍が飛ぶ',kuro:'倒した敵が、黒い月になる',hoshi:'札が9枚に増え、爆ぜる',senri:'踏みこみが、長く強くなる',tama:'倒した敵の魂が、次を燃やす',fukai:'倒れる一撃を、2回耐える',koori:'疾走の終わりに、凍らせる',kagami:'氷の鏡が回り、敵を斬る',kara:'背中から、矢を撃ちつづける',raishin:'会心のたび、雷が走る',hgoromo:'近づく敵を、焼きつづける',funka:'敵の足もとが、噴火する',kage:'影が、同じ道をもう一度斬る',shura:'傷を負うほど、強くなる',fukujin:'拾った小判が、敵へ飛ぶ',shio:'疾走の先へ、大波が走る',kaze:'疾走のたび、竜巻が生まれる',ibara:'近くの敵に、茨が咲く',gasha:'骨の拳が、空から叩き潰す',yata:'弱った敵から、5体を斬る',hi:'12体倒すごとに、太陽が落ちる',mumei:'集めた神器の技が、飛び出す',haya:'倒すほど、速く強くなる',tetsu1:'ひと振りごとに、雷が走る',tetsu2:'会心のたび、雷が走る'},
 ab:j=>MZ.AB[j]||J[j].d,
 // 得意な場面を、ひとことで（通常の神器24種。tools/kiki24.js の測定に合わせた）。比べる窓・入手の画面で使う
 BA:{homura:'群れを、走りぬける時',setsu:'集まった群れを、続けて倒す時',naru:'敵が近くに、集まっている時',ryu:'離れた所から、列を突く時',kuro:'弱い敵を、次々に倒す時',hoshi:'近づかずに、群れを焼く時',shio:'向こうの敵まで、押し流す時',kaze:'散った敵を、まとめたい時',hi:'数の多い群れを、斬りつづける時',tama:'弱い敵の多い群れ。護衛のいる主',kagami:'囲まれた時。弾を飛ばす主',raishin:'続けて、何体も斬る時',fukujin:'雑魚の多い狩り。良い物も出やすい',ibara:'集まった敵を、斬りぬける時',fukai:'大技を受けてしまう、主との戦い',funka:'足を止めずに、戦いつづける時',senri:'遠くの敵や、主の隙へ とびこむ時',koori:'群れのまん中で、止まる時',kage:'硬い敵や、主を斬る時',yata:'弱った敵を、しとめて回る時',kara:'斬れずに、間合いをはかる時',hgoromo:'敵や主に、はりついて戦う時',shura:'傷を負ってからの、逆転',gasha:'敵が、集まっている時'},
 add(j){if(j&&J[j])S.mez=Object.assign({},S.mez,{[j]:1})},
 worn:j=>Object.values(S.eq).some(i=>{const t=S.inv.find(x=>x.id===i);return!!t&&t.j===j}),
 // 本編の、ほんとうの戦いの間か
 ok:()=>!!g&&g.state==='play'&&!SIM&&!NOSAVE&&!LOAN&&!LX&&!(g.trial>0)&&!g.esc&&!g.te&&!g.rd&&!g.kei&&!g.pro&&!g.dm&&!g.tryo&&!g.tcb,
 qn:0,sq:()=>++MZ.qn, // 発動の通し番号
 // f の中の一撃を「この神器の、この発動」として数える（連鎖の雷・竜巻・不壊の反撃など、札の無い技）
 as(k,f,n){const o=g.mq;g.mq={k,n:n||MZ.sq()};try{return f()}finally{g.mq=o}},
 // その一撃は、どの神器の、どの発動か
 cls(o){const by=g.by||'',L=[],p=g.st.pw;if(by==='j:mumei'||by[0]==='c'||o.ck)return L;/* 無銘の「まね」・合体技・割れた殻の破片は、着けている神器の一撃ではない */
  if(g.mq)L.push(g.mq);else if(o.mz)L.push({k:o.mz,n:g.bq});else{let j=HB.BY[g.tg||o.k];if(j){if(o.k==='soul'&&by==='j:fukujin')j='fukujin';if(!(o.k==='shard'&&o.dash))L.push({k:J[j].pw,n:g.tg?g.bq:0})}else if(by[0]==='j'&&J[by.slice(2)]){const k=J[by.slice(2)].pw;if(k!=='fist')L.push({k,n:g.bq})}}
  if(o.mn){if(p.dash2)L.push({k:'dash2',n:'d'+g.t});}
  if(p.shura){const k=shuK(g.st,P().hp/g.st.HP);if(P().hp<g.st.HP*.99&&k>.2)L.push({k:'shura',n:0,s:`傷の力で、威力${(1+k).toFixed(1)}倍`})}return L},
 all:()=>g.mz?[g.mz,...(g.mzq||[])]:[],
 same:(m,c)=>c.n&&m.n?m.n===c.n:m.a<=.35,
 // その発動の帳面を出す。無ければ、まだ知らせていない神器のうち着けている物に、新しく作る
 rec(c,e){for(const m of MZ.all())if(J[m.j].pw===c.k)return MZ.same(m,c)?m:null;if(!S.mez||!MZ.ok())return null;const j=Object.keys(S.mez).find(j=>J[j]&&J[j].pw===c.k&&MZ.worn(j));if(!j)return null;
  if(S.mez[j]!==2){S.mez={...S.mez,[j]:2};save()}const q=e||P(),m={j,n:c.n||0,a:0,x:q.x,y:q.y,H:new Set(),K:new Set(),D:new Set(),F:new Set(),Z:new Set(),S:0,s:c.s||''};if(g.mz)(g.mzq=g.mzq||[]).push(m);else MZ.show(m);return m},
 show(m){m.t=0;m.v=0;g.mz=m;tone(784,784,.28,.05,'triangle');tone(1175,1175,.4,.045,'triangle',.09)},
 // 守りなど、当たり以外で効いた時（s＝帯の2行目）
 pw(k,e,s){const m=MZ.rec(g.mq&&g.mq.k===k?{...g.mq,s}:{k,n:0,s},e);if(m&&e)m.H.add(e)},
 hit(o,e){for(const c of MZ.cls(o)){const m=MZ.rec(c,e);if(m)m.H.add(e)}},
 // 倒した（kill から、その一撃の中で）：この発動がとどめ＝K。転ばせた敵が、起きる前に、ほかの攻撃で倒れた＝F
 kl(e,o){const L=MZ.cls(o);for(const m of MZ.all()){if(L.some(c=>c.k===J[m.j].pw&&MZ.same(m,c))){if(!m.F.has(e))m.K.add(e)}else if(m.D.has(e)&&!m.K.has(e)&&e.kz>0)m.F.add(e)}},
 one(k,f){const m=MZ.all().find(m=>J[m.j].pw===k&&MZ.same(m,{n:g.bq}));if(m)f(m)},
 dn(e){if(g.by!=='j:mumei')MZ.one('fist',m=>m.D.add(e))},
 fz(e){MZ.all().forEach(m=>{if(J[m.j].pw==='icefoot'&&m.a<=.35)m.Z.add(e)})},
 sh(){const m=MZ.rec({k:'mirror',n:0});if(m)m.S++},
 // 何が効いたか（帯の2行目の頭）
 VB:{blast:'爆発',shatter:'氷の刃',chain:'雷',dragon:'龍',moon:'黒い月',star:'星',tide:'大波',gale:'竜巻',sun:'太陽',erupt:'噴火',turret:'矢',aura:'火衣の炎',dash2:'のびた疾走',icefoot:'足もとの氷',clone:'影',warp:'鏡渡り',soul:'魂',mirror:'氷鏡',spark:'雷',gold:'小判',thorn:'茨',fist:'骨の拳'},
 // 帯の2行目：何が起きたか。帳面にある事だけを言う（分からなければ、当たった数だけ）
 tx(m){if(m.s)return J[m.j].pw==='guts'&&m.K.size?`耐えて、反撃で${m.K.size}体撃破！`:m.s;const v=MZ.VB[J[m.j].pw]||sn(m.j),B=[...m.K].some(e=>e.boss),k=[...m.K].filter(e=>!e.boss).length,d=m.D.size,f=m.F.size;if(B)return v+'で、主にとどめ！';if(f)return k?`${k}体撃破、追撃で${f}体撃破！`:`追撃で${f}体撃破！`;if(d)return k?`${k}体撃破、${d}体を転ばせた！`:`${d}体を転ばせた！`;if(k)return`${v}で、${k}体を倒した！`;if(m.Z.size)return`${m.Z.size}体を、凍らせた！`;if(m.S)return`敵の弾を、${m.S}つ消した！`;const n=m.H.size;return v+([...m.H].some(e=>e.boss)?'が、主に届いた':n>1?`が、${n}体に当たった`:'が、敵に当たった')},
 // 着弾の輪と、当たった敵の印：地面のすぐ上、敵の予告よりも下
 under(){const calm=window.KG&&KG.calm();for(const m of MZ.all()){if(m.a>1.2)continue;const f=clamp(m.a/.7,0,1);cx.save();
  if(f<1){const r=calm?70:30+f*110;cx.globalAlpha=(1-f)*(calm?.35:.75);cx.strokeStyle='#ffd98a';cx.lineWidth=5*(1-f)+1.5;cx.beginPath();cx.ellipse(m.x,m.y+12,r,r*.46,0,0,TAU);cx.stroke()}
  const a=clamp((1.1-m.a)/.35,0,1);if(a>0){cx.globalAlpha=a*.9;cx.strokeStyle='#ffd98a';cx.lineWidth=2.5;for(const e of m.H){if(e.boss)continue;cx.beginPath();cx.ellipse(e.x,e.y+e.r*.7,e.r*.95,e.r*.42,0,0,TAU);cx.stroke()}}cx.restore()}},
 // 1つずつ見せる。はっきり見えていた時間（v）が RD に着いたら「知らせた」にして保存する。かくれている間は、終わらせずに待つ（DX まで。それでも読めなければ、印を残して次の機会へ）
 step(dt){const m=g.mz;if(!m)return;for(const q of MZ.all())q.a+=dt;m.t+=dt;if((m.q==null?1:m.q)>=.6)m.v+=dt;if(!m.rd&&m.v>=MZ.RD){m.rd=1;if(S.mez){const z={...S.mez};delete z[m.j];if(Object.keys(z).length)S.mez=z;else delete S.mez;if(!NOSAVE)save()}}
  const N=(g.mzq||[]).length;if(m.rd&&m.t>=(N?MZ.D2:MZ.D)&&!m.e)m.e=m.t;if(m.t>=MZ.DX&&!m.e)m.e=m.t;if(m.e&&m.t>m.e+.3){g.mz=null;if(N)MZ.show(g.mzq.shift())}},
 // 左上の帯と、着弾した所の名前。予告・カイ・青い輪と重なる間は、うすくする
 draw(mk){const m=g.mz;if(!m)return;const t=m.t,im=IM[iicon({j:m.j}).slice(4,-5)],s=`${sn(m.j)}、目覚める。`,s2=MZ.tx(m),y=MZ.y(),h=50;cx.save();cx.textAlign='left';cx.textBaseline='middle';cx.lineJoin='round';const F1='400 17px "Reggae One","Hiragino Sans",sans-serif',F2='700 14px "Zen Kaku Gothic New","Hiragino Sans",sans-serif';cx.font=F1;const w=m.w=54+cx.measureText(s).width+14,L=g.cam.x-VW/2,T=g.cam.y-VH/2,p=P(),in_=(X,Y,W,H)=>(x,q,r)=>x-L>X-r&&x-L<X+W+r&&q-T>Y-r&&q-T<Y+H+r,
   bad=f=>!!mk||f(p.x,p.y-14,30)||g.zn.some(z=>z.t>0&&(z.line?f((z.x+z.x2)/2,(z.y+z.y2)/2,Math.hypot(z.x2-z.x,z.y2-z.y)/2):f(z.x,z.y,z.r*.85))),ez=(k,b,lo)=>m[k]=(m[k]==null?1:m[k])+((b?lo:1)-(m[k]==null?1:m[k]))*.3;
  // 着弾した所の名前（0.9秒。順番を待っていた物は、もうその場に無いので出さない）
  if(m.a<.9){cx.font='400 20px "Reggae One","Hiragino Sans",sans-serif';const n=sn(m.j),W=cx.measureText(n).width+12,X=clamp(m.x-L,W/2+6,VW-W/2-6),Y=clamp(m.y-T-64-Math.min(1,m.a/.2)*8,y+h+20,VH-190);m.bx=[X,W/2,Y+9,26,g.t];cx.textAlign='center';cx.globalAlpha=clamp(m.a/.08,0,1)*clamp((.9-m.a)/.25,0,1)*ez('q2',bad(in_(X-W/2,Y-14,W,28)),.25);cx.lineWidth=6;cx.strokeStyle='#14060f';cx.strokeText(n,X,Y);cx.fillStyle='#ffd98a';cx.fillText(n,X,Y);cx.textAlign='left'}
  cx.globalAlpha=clamp(t/.12,0,1)*(m.e?clamp(1-(t-m.e)/.3,0,1):1)*ez('q',bad(in_(0,y,w,h)),.3);cx.translate(-(1-clamp(t/.16,0,1))*26,y);
  const q=cx.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(20,12,6,.86)');q.addColorStop(.72,'rgba(20,12,6,.7)');q.addColorStop(1,'rgba(20,12,6,0)');cx.fillStyle=q;cx.fillRect(0,0,w,h);cx.fillStyle='#ffd98a';cx.fillRect(0,0,3,h);
  if(im&&im.ok){const z=40,k=Math.min(z/im.width,z/im.height);cx.drawImage(im,28-im.width*k/2,h/2-im.height*k/2,im.width*k,im.height*k)}
  cx.font=F1;cx.lineWidth=5;cx.strokeStyle='#14060f';cx.strokeText(s,54,18);cx.fillStyle='#ffe6ad';cx.fillText(s,54,18);cx.font=F2;cx.lineWidth=4;cx.strokeText(s2,54,37);cx.fillStyle='#fff';cx.fillText(s2,54,37);cx.restore()},
 // 帯の高さ：上の体力の棒・主の名前のすぐ下。主の台詞（#say）が上に出ている間は、その下
 y(){const n=performance.now();if(!MZ.yt||n-MZ.yt>400){MZ.yt=n;const c=cx.canvas.getBoundingClientRect(),bt=q=>{const e=$(q),r=e&&!e.hidden&&e.getBoundingClientRect();return r&&r.height&&r.top<c.top+c.height*.4?r.bottom:0},b=bt('#bossbar')||bt('#wv')||bt('.top');MZ.y0=c.width&&b?(Math.max(b,bt('#say'))-c.top+8)*VW/c.width:112}return MZ.y0},
};
