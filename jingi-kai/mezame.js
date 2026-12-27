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
   ・いっしょに効いた時（第11版）：帯は1つずつ待たせない。すぐ「絵と名前」を出し、2つまでは戦果も同時に読ませる（下の fit）。技の効き目も操作も、待たせない
       1つだけ＝大きい帯（前と同じ）。2つめからは、小さい行（絵・名前・戦果を1行）。3つめからは、行が空くまで、下に小さな札（絵と名前だけ）。行が空いたら、札から行へ
       g.mzL＝いま知らせている物ぜんぶ（m.sl：0・1＝読ませている行　無し＝札で待っている）。g.mz＝その先頭（何か出ているかを見るだけ）
   ・見せ方：着弾した所に「神器の名前」と金の輪、当たった敵の足もとに金の印。左上の帯に、名前と戦果
     戦いは止めない。敵の予告・カイ・見切りの青い輪が重なる間は、字をうすくし、その間は「読めた」に数えない。光をおさえる設定では、輪を広げない。乱数（R）は使わない（使うと、師匠の試練の流れが変わる） */
const MZ={
 D:1.9,D2:1.5,P:2.4,P2:1.9,RD:1,DX:5, // 見せる長さ（秒）。大きい帯は D（札が待っている時は D2）、小さい行は P（待っている時は P2。2行をいっしょに読むので、長め）　RD：はっきり見えていた時間がこれだけあれば「読めた」（ここで初めて S.mez から消す。札だけでは、読めたにしない）　DX：かくれつづけても、ここまで
 // 神器の力をひとことで書く文は、data.js の JI.ab（覚醒の段で変わるので、品ごとに）
 // 得意な場面を、ひとことで（通常の神器24種。tools/kiki24.js の測定に合わせた）。比べる窓・入手の画面で使う
 BA:{homura:'群れを走りぬける時',setsu:'集まった群れを続けて倒す時',naru:'近くに敵が集まっている時',ryu:'離れた所から列を突く時',kuro:'弱い敵を次々に倒す時',hoshi:'近づかずに群れを焼く時',shio:'向こうの敵まで押し流す時',kaze:'散った敵をまとめたい時',hi:'数の多い群れを斬り続ける時',tama:'弱い敵の多い群れ。護衛のいる主',kagami:'囲まれた時。弾を飛ばす主',raishin:'何体も続けて斬る時',fukujin:'雑魚の多い狩り。良い物も出やすい',ibara:'集まった敵を斬りぬける時',fukai:'大技を受けてしまう主との戦い',funka:'足を止めずに戦い続ける時',senri:'遠くの敵や主の隙へ飛びこむ時',koori:'群れのまん中で止まる時',kage:'硬い敵や主を斬る時',yata:'弱った敵をしとめて回る時',kara:'斬れずに間合いをはかる時',hgoromo:'敵や主にはりついて戦う時',shura:'傷を負ってからの逆転',gasha:'敵が集まっている時'},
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
 all:()=>g.mzL||[],
 same:(m,c)=>c.n&&m.n?m.n===c.n:m.a<=.35,
 // その発動の帳面を出す。無ければ、まだ知らせていない神器のうち着けている物に、新しく作る
 rec(c,e){for(const m of MZ.all())if(J[m.j].pw===c.k)return MZ.same(m,c)?m:null;if(!S.mez||!MZ.ok())return null;const j=Object.keys(S.mez).find(j=>J[j]&&J[j].pw===c.k&&MZ.worn(j));if(!j)return null;
  if(S.mez[j]!==2){S.mez={...S.mez,[j]:2};save()}const q=e||P(),m={j,it:JI.on(j),n:c.n||0,a:0,x:q.x,y:q.y,H:new Set(),K:new Set(),D:new Set(),F:new Set(),Z:new Set(),S:0,s:c.s||''};(g.mzL=g.mzL||[]).push(m);MZ.fit();return m},
 // 行を決める。上の行（0）と下の行（1）は、場所が動かない。先に1つだけで出ていた大きい帯は、出たばかり（0.25秒）なら小さい行に直し、もう読みはじめていれば、そのまま残して下に行を足す
 fit(){const L=MZ.all(),at=k=>L.find(m=>m.sl===k);for(const k of[0,1]){if(at(k))continue;const m=L.find(m=>m.sl==null);if(!m)break;const o=at(0);if(k&&o.big&&o.t<.25)o.big=0;m.sl=k;m.t=m.v=0;m.big=!k&&L.length<2?1:0;m.ry=k?(o.big?53:28):0;/* 行の高さは ry。x・y は、着弾した場所 */if(!(g.mzS>g.t-.3)){g.mzS=g.t;tone(784,784,.28,.05,'triangle');tone(1175,1175,.4,.045,'triangle',.09)}}g.mz=L[0]||null;if(!L.length)g.mzB=null},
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
 VB:{blast:'爆発',shatter:'氷の刃',chain:'雷',dragon:'龍',moon:'黒い月',star:'星',tide:'大波',gale:'竜巻',sun:'太陽',erupt:'噴火',turret:'矢',dash2:'のびた疾走',icefoot:'足もとの氷',clone:'影',soul:'魂',mirror:'氷鏡',spark:'雷',gold:'小判',thorn:'茨',fist:'骨の拳'},
 // 帯の2行目：何が起きたか。帳面にある事だけを言う（分からなければ、当たった数だけ）
 // 骸の腕は、直接の撃破・転倒・追撃を、別々の数で並べる（第11版。前は、追撃が出ると転倒の数が消えて、「転ばせたから、倒せた」が伝わらなかった）。追撃が増えても、前の言葉は残ったまま、うしろに足される
 tx(m){const k=[...m.K].filter(e=>!e.boss).length,B=[...m.K].some(e=>e.boss),d=m.D.size,f=m.F.size;if(m.s)return J[m.j].pw==='guts'&&m.K.size?`耐えて、反撃で${m.K.size}体撃破！`:m.s;const pk=J[m.j].pw,v=MZ.VB[pk]||JI.nm(m.it)+(pk==='aura'?'の炎':'');if(B)return v+'で、主にとどめ！';if(d||f)return[k?`拳で${k}体撃破`:'',d?`${d}体転倒`:'',f?`追撃${f}体`:''].filter(Boolean).join('・')+'！';if(k)return`${v}で${k}体を倒した！`;if(m.Z.size)return`${m.Z.size}体を凍らせた！`;if(m.S)return`敵の弾を${m.S}発消した！`;const n=m.H.size;return v+([...m.H].some(e=>e.boss)?'が、主に届いた':n>1?`が${n}体に当たった`:'が、敵に当たった')},
 // 着弾の輪と、当たった敵の印：地面のすぐ上、敵の予告よりも下
 under(){const calm=window.KG&&KG.calm();for(const m of MZ.all()){if(m.a>1.2)continue;const f=clamp(m.a/.7,0,1);cx.save();
  if(f<1){const r=calm?70:30+f*110;cx.globalAlpha=(1-f)*(calm?.35:.75);cx.strokeStyle='#ffd98a';cx.lineWidth=5*(1-f)+1.5;cx.beginPath();cx.ellipse(m.x,m.y+12,r,r*.46,0,0,TAU);cx.stroke()}
  const a=clamp((1.1-m.a)/.35,0,1);if(a>0){cx.globalAlpha=a*.9;cx.strokeStyle='#ffd98a';cx.lineWidth=2.5;for(const e of m.H){if(e.boss)continue;cx.beginPath();cx.ellipse(e.x,e.y+e.r*.7,e.r*.95,e.r*.42,0,0,TAU);cx.stroke()}}cx.restore()}},
 // はっきり見えていた時間（v）が RD に着いたら「知らせた」にして保存する。かくれている間は、終わらせずに待つ（DX まで。それでも読めなければ、印を残して次の機会へ）
 step(dt){const L=MZ.all();if(!L.length)return;const N=L.some(m=>m.sl==null);for(const m of L){m.a+=dt;if(m.sl==null)continue;m.t+=dt;if((m.q==null?1:m.q)>=.6)m.v+=dt;if(!m.rd&&m.v>=MZ.RD){m.rd=1;if(S.mez){const z={...S.mez};delete z[m.j];if(Object.keys(z).length)S.mez=z;else delete S.mez;if(!NOSAVE)save()}}
   if(!m.e&&(m.rd&&m.t>=(m.big?N?MZ.D2:MZ.D:N?MZ.P2:MZ.P)||m.t>=MZ.DX))m.e=m.t}
  const K=L.filter(m=>!(m.e&&m.t>m.e+.3));if(K.length<L.length){g.mzL=K;MZ.fit()}},
 // 左上の帯と、着弾した所の名前。予告・カイ・青い輪と重なる間は、うすくする
 draw(mk){const A=MZ.all();if(!A.length)return;const y=MZ.y(),L=g.cam.x-VW/2,T=g.cam.y-VH/2,p=P(),RF=z=>`400 ${z}px "Reggae One","Hiragino Sans",sans-serif`,ZF=z=>`700 ${z}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`,pic=it=>IM[iicon(it).slice(4,-5)],in_=(X,Y,W,H)=>(x,q,r)=>x-L>X-r&&x-L<X+W+r&&q-T>Y-r&&q-T<Y+H+r,
   bad=f=>!!mk||f(p.x,p.y-14,30)||g.zn.some(z=>z.t>0&&(z.line?f((z.x+z.x2)/2,(z.y+z.y2)/2,Math.hypot(z.x2-z.x,z.y2-z.y)/2):f(z.x,z.y,z.r*.85))),ez=(m,k,b,lo)=>m[k]=(m[k]==null?1:m[k])+((b?lo:1)-(m[k]==null?1:m[k]))*.3,
   im_=(it,x,Y,z)=>{const im=pic(it);if(im&&im.ok){const k=Math.min(z/im.width,z/im.height);cx.drawImage(im,x-im.width*k/2,Y-im.height*k/2,im.width*k,im.height*k)}},tt=(t,x,Y,c,f,lw)=>{cx.font=f;cx.lineWidth=lw;cx.strokeStyle='#14060f';cx.strokeText(t,x,Y);cx.fillStyle=c;cx.fillText(t,x,Y)},
   bg=(w,h)=>{const q=cx.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(20,12,6,.86)');q.addColorStop(.72,'rgba(20,12,6,.7)');q.addColorStop(1,'rgba(20,12,6,0)');cx.fillStyle=q;cx.fillRect(0,0,w,h);cx.fillStyle='#ffd98a';cx.fillRect(0,0,3,h)};
  cx.save();cx.textAlign='left';cx.textBaseline='middle';cx.lineJoin='round';const R0=A.filter(m=>m.sl!=null).sort((a,b)=>a.sl-b.sl),W8=A.filter(m=>m.sl==null),wd=(t,f)=>{cx.font=f;return cx.measureText(t).width};let bw=0,bh=0;const bx=[],bt=Math.max(0,...R0.map(m=>m.ry+(m.big?50:26)))+(W8.length?23:0);/* 帯ぜんたいの高さ。着弾した所の名前は、この下から */
  // 右上の「◯連斬」と同じ高さの行は、その手前まで
  const mw=(Y,h)=>{const c=HB.cbR;return c&&g.combo>2&&Y<c[3]&&Y+h>c[1]?c[0]-4:VW-6};
  for(const m of R0){const t=m.t,n=JI.nm(m.it),s2=MZ.tx(m),Y=y+m.ry,h=m.big?50:26,s=n+'、目覚める。';let w=m.big?54+Math.max(wd(s,RF(17)),wd(s2,ZF(14)))+14:32+wd(n,RF(15))+8+wd(s2,ZF(13))+12;const k=Math.min(1,mw(Y,h)/w);m.w=w*k;bw=Math.max(bw,m.w);bh=Math.max(bh,m.ry+h);
   // 着弾した所の名前（0.9秒。順番を待っていた物は、もうその場に無いので出さない。となりの名前と重なる時も出さない＝帯で分かる）
   if(m.a<.9){const W=wd(n,RF(20))+12,X=clamp(m.x-L,W/2+6,VW-W/2-6),Q=clamp(m.y-T-64-Math.min(1,m.a/.2)*8,y+bt+31,VH-190);if(!bx.some(b=>Math.abs(b[0]-X)<b[1]+W/2&&Math.abs(b[2]-9-Q)<28)){bx.push(m.bx=[X,W/2,Q+9,26,g.t]);cx.textAlign='center';cx.globalAlpha=clamp(m.a/.08,0,1)*clamp((.9-m.a)/.25,0,1)*ez(m,'q2',bad(in_(X-W/2,Q-14,W,28)),.25);tt(n,X,Q,'#ffd98a',RF(20),6);cx.textAlign='left'}}
   cx.save();cx.globalAlpha=clamp(t/.12,0,1)*(m.e?clamp(1-(t-m.e)/.3,0,1):1)*ez(m,'q',bad(in_(0,Y,m.w,h)),.3);cx.translate(-(1-clamp(t/.16,0,1))*26,Y+h/2*(1-k));cx.scale(k,k);bg(w,h);
   if(m.big){im_(m.it,28,25,40);tt(s,54,18,'#ffe6ad',RF(17),5);tt(s2,54,37,'#fff',ZF(14),4)}else{im_(m.it,17,13,23);tt(n,32,13.5,'#ffe6ad',RF(15),4);tt(s2,32+wd(n,RF(15))+8,13.5,'#fff',ZF(13),4)}cx.restore()}
  // 行が空くのを待っている神器：絵と名前だけの、小さな札
  if(W8.length){const Y=y+bh+2;let x=4;cx.save();const w0=W8.slice(0,3).reduce((a,m)=>a+27+wd(JI.nm(m.it),RF(13))+8,0)+(W8.length>3?52:0);cx.globalAlpha=ez(g,'mzcq',bad(in_(0,Y,w0,21)),.3);cx.translate(0,Y);bg(w0+6,21);for(const m of W8.slice(0,3)){const n=JI.nm(m.it);im_(m.it,x+12,10.5,18);tt(n,x+23,11,'#ffe6ad',RF(13),4);x+=27+wd(n,RF(13))+8}if(W8.length>3)tt(`ほか${W8.length-3}つ`,x+2,11,'#d9c6a4',ZF(12),3);cx.restore();bw=Math.max(bw,w0+6);bh+=23}
  cx.restore();g.mzB=[bw,bh]},
 // 帯の高さ：上の体力の棒・主の名前のすぐ下。主の台詞（#say）が上に出ている間は、その下
 y(){const n=performance.now();if(!MZ.yt||n-MZ.yt>400){MZ.yt=n;const c=cx.canvas.getBoundingClientRect(),bt=q=>{const e=$(q),r=e&&!e.hidden&&e.getBoundingClientRect();return r&&r.height&&r.top<c.top+c.height*.4?r.bottom:0},b=bt('#bossbar')||bt('#wv')||bt('.top');MZ.y0=c.width&&b?(Math.max(b,bt('#say'))-c.top+8)*VW/c.width:112}return MZ.y0},
};
