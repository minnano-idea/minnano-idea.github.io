'use strict';
/* ===== 神器の、はじめての目覚め（第8版）=====
   初めて手に入れた神器が、本編の戦いで、初めて「ほんとうに効いた」時だけ、「骸の腕、目覚める。」と短く知らせる。1本につき、1回だけ。
   ・S.mez＝まだ一度も効いていない、新しい神器（{gasha:1}）。印を付けるのは、初めて手に入れた時（MZ.add）だけ。
     → 前から持っていた神器には、付かない。出る前に負けても、印は残る（つぎの戦いで知らせる）。出たら、その時に消して保存する
   ・数えないもの：着けただけ・詳細の実演（JIT）・試し斬り（DM・g.trial・g.tryo）・稽古・手合わせ・師匠の試練・はじまりの物語
   ・「効いた」＝その神器の技が、敵に当たった時だけ（hurtE の o.mz の札・HB.BY・byRun の札で見る）。空振りでは、消さない（第9版。前は、落ちただけでも消えていた）
     守りの神器は、ほんとうに守った時（倒れる一撃を耐えた・攻撃をはね返した）。修羅は、傷で力が2割より上がっている時の一撃
     → 強い装備で速く弾いても出る：骨の拳は、落ちるその時に、敵がいちばん固まった所をねらう（FIST.at）
   ・見せ方：着弾した所に「神器の名前」と金の輪、当たった敵の足もとに金の印（0.35秒の間に当たった敵ぜんぶ）。左上の帯に、名前と「何体を倒したか」
     戦いは止めない。敵の予告・カイ・見切りの青い輪が重なる間は、字をうすくする。光をおさえる設定では、輪を広げない。乱数（R）は使わない（使うと、師匠の試練の流れが変わる） */
const MZ={
 D:1.9, // 見せる長さ（秒）
 // 神器ごとの力を、ひとことで（戦果の画面・比べる画面。くわしい文は data.js の J の d）
 AB:{homura:'疾走した道が、爆発する',setsu:'斬った敵が凍り、砕け散る',naru:'ひと振りごとに、雷が走る',ryu:'突くたびに、龍が飛ぶ',kuro:'倒した敵が、黒い月になる',hoshi:'札が9枚に増え、爆ぜる',senri:'踏みこみが、長く強くなる',tama:'倒した敵の魂が、次を燃やす',fukai:'倒れる一撃を、2回耐える',koori:'疾走の終わりに、凍らせる',kagami:'氷の鏡が回り、敵を斬る',kara:'背中から、矢を撃ちつづける',raishin:'会心のたび、雷が走る',hgoromo:'近づく敵を、焼きつづける',funka:'敵の足もとが、噴火する',kage:'影が、同じ道をもう一度斬る',shura:'傷を負うほど、強くなる',fukujin:'拾った小判が、敵へ飛ぶ',shio:'疾走の先へ、大波が走る',kaze:'疾走のたび、竜巻が生まれる',ibara:'近くの敵に、茨が咲く',gasha:'骨の拳が、空から叩き潰す',yata:'弱った敵から、5体を斬る',hi:'12体倒すごとに、太陽が落ちる',mumei:'集めた神器の技が、飛び出す',haya:'倒すほど、速く強くなる',tetsu1:'ひと振りごとに、雷が走る',tetsu2:'会心のたび、雷が走る'},
 ab:j=>MZ.AB[j]||J[j].d,
 // 得意な場面を、ひとことで（通常の神器24種。tools/kiki24.js の測定に合わせた）。比べる窓・入手の画面で使う
 BA:{homura:'群れを、走りぬける時',setsu:'集まった群れを、続けて倒す時',naru:'敵が近くに、集まっている時',ryu:'離れた所から、列を突く時',kuro:'弱い敵を、次々に倒す時',hoshi:'近づかずに、群れを焼く時',shio:'向こうの敵まで、押し流す時',kaze:'散った敵を、まとめたい時',hi:'数の多い群れを、斬りつづける時',tama:'弱い敵の多い群れ。護衛のいる主',kagami:'囲まれた時。弾を飛ばす主',raishin:'続けて、何体も斬る時',fukujin:'雑魚の多い狩り。良い物も出やすい',ibara:'集まった敵を、斬りぬける時',fukai:'大技を受けてしまう、主との戦い',funka:'足を止めずに、戦いつづける時',senri:'遠くの敵や、主の隙へ とびこむ時',koori:'群れのまん中で、止まる時',kage:'硬い敵や、主を斬る時',yata:'弱った敵を、しとめて回る時',kara:'斬れずに、間合いをはかる時',hgoromo:'敵や主に、はりついて戦う時',shura:'傷を負ってからの、逆転',gasha:'敵が、集まっている時'},
 add(j){if(j&&J[j])S.mez=Object.assign({},S.mez,{[j]:1})},
 worn:j=>Object.values(S.eq).some(i=>{const t=S.inv.find(x=>x.id===i);return!!t&&t.j===j}),
 // 本編の、ほんとうの戦いの間か
 ok:()=>!!g&&g.state==='play'&&!SIM&&!NOSAVE&&!LOAN&&!LX&&!(g.trial>0)&&!g.esc&&!g.te&&!g.rd&&!g.kei&&!g.pro&&!g.dm&&!g.tryo&&!g.tcb,
 // その技が効いた（同じ技を持つ神器のうち、着けていて、まだ知らせていない物）。e＝当たった敵（守りの神器は無し）　s＝帯の2行目
 pw(k,e,s){const M=g&&g.mz;if(M&&J[M.j].pw===k){MZ.more(e);return}if(!S.mez||!MZ.ok())return;const j=Object.keys(S.mez).find(j=>J[j]&&J[j].pw===k&&MZ.worn(j));if(!j)return;const m={...S.mez};delete m[j];if(Object.keys(m).length)S.mez=m;else delete S.mez;save();const p=e||P();g.mz={j,t:0,x:p.x,y:p.y,L:[],n:0,s:s||''};MZ.more(e);tone(784,784,.28,.05,'triangle');tone(1175,1175,.4,.045,'triangle',.09)},
 // 同じ一撃（0.35秒の間）で当たった敵を、ぜんぶ覚える
 more(e){const m=g.mz;if(!e||m.t>.35||m.L.includes(e))return;m.L.push(e)},
 // 一撃が当たった（hurtE から）
 hit(o,e){if(g.by==='j:mumei')return;/* 無銘の「まね」。着けている神器が出した一撃ではない（前は、無銘のまねた拳まで「骸の腕、目覚める。22体を倒した」に入っていた）。無銘自身は、時が止まった時に知らせる */if(o.mz){MZ.pw(o.mz,e);return}const b=g.by||(k=>k?'j:'+k:'')(HB.BY[g.tg||o.k]),j=b[0]==='j'?b.slice(2):'',p=g.st.pw;if(J[j])MZ.pw(J[j].pw,e);if(o.mn&&p.dash2)MZ.pw('dash2',e);if(p.shura){const k=(g.boss&&g.boss.hs?2.4:1.5)*g.st.ak('shura')*(1-P().hp/g.st.HP);if(k>.2)MZ.pw('shura',e,`傷の力で、威力${(1+k).toFixed(1)}倍`)}},
 // 帯の2行目：何が起きたか（倒した数は、いま倒れている数を数える）
 tx(m){if(m.s)return m.s;const n=m.L.filter(e=>e.dead).length,b=m.L.find(e=>e.boss);return n?`${n}体を、倒した`:b?'主に、届いた':m.L.length>1?`${m.L.length}体に、当たった`:'敵に、当たった'},
 // 着弾の輪と、当たった敵の印：地面のすぐ上、敵の予告よりも下
 under(){const m=g.mz;if(!m)return;const calm=window.KG&&KG.calm(),f=clamp(m.t/.7,0,1);cx.save();
  if(f<1){const r=calm?70:30+f*110;cx.globalAlpha=(1-f)*(calm?.35:.75);cx.strokeStyle='#ffd98a';cx.lineWidth=5*(1-f)+1.5;cx.beginPath();cx.ellipse(m.x,m.y+12,r,r*.46,0,0,TAU);cx.stroke()}
  const a=clamp((1.1-m.t)/.35,0,1);if(a>0){cx.globalAlpha=a*.9;cx.strokeStyle='#ffd98a';cx.lineWidth=2.5;for(const e of m.L){if(e.boss)continue;cx.beginPath();cx.ellipse(e.x,e.y+e.r*.7,e.r*.95,e.r*.42,0,0,TAU);cx.stroke()}}cx.restore()},
 step(dt){const m=g.mz;if(m&&(m.t+=dt)>MZ.D)g.mz=null},
 // 左上の帯と、着弾した所の名前。予告・カイ・青い輪と重なる間は、うすくする
 draw(mk){const m=g.mz;if(!m)return;const t=m.t,im=IM[iicon({j:m.j}).slice(4,-5)],s=`${sn(m.j)}、目覚める。`,s2=MZ.tx(m),y=MZ.y(),h=50;cx.save();cx.textAlign='left';cx.textBaseline='middle';cx.lineJoin='round';const F1='400 17px "Reggae One","Hiragino Sans",sans-serif',F2='700 14px "Zen Kaku Gothic New","Hiragino Sans",sans-serif';cx.font=F1;const w=m.w=54+cx.measureText(s).width+14,L=g.cam.x-VW/2,T=g.cam.y-VH/2,p=P(),in_=(X,Y,W,H)=>(x,q,r)=>x-L>X-r&&x-L<X+W+r&&q-T>Y-r&&q-T<Y+H+r,
   bad=f=>!!mk||f(p.x,p.y-14,30)||g.zn.some(z=>z.t>0&&(z.line?f((z.x+z.x2)/2,(z.y+z.y2)/2,Math.hypot(z.x2-z.x,z.y2-z.y)/2):f(z.x,z.y,z.r*.85))),ez=(k,b,lo)=>m[k]=(m[k]==null?1:m[k])+((b?lo:1)-(m[k]==null?1:m[k]))*.3;
  // 着弾した所の名前（0.9秒）
  if(t<.9){cx.font='400 20px "Reggae One","Hiragino Sans",sans-serif';const n=sn(m.j),W=cx.measureText(n).width+12,X=clamp(m.x-L,W/2+6,VW-W/2-6),Y=clamp(m.y-T-64-Math.min(1,t/.2)*8,y+h+20,VH-190);cx.textAlign='center';cx.globalAlpha=clamp(t/.08,0,1)*clamp((.9-t)/.25,0,1)*ez('q2',bad(in_(X-W/2,Y-14,W,28)),.25);cx.lineWidth=6;cx.strokeStyle='#14060f';cx.strokeText(n,X,Y);cx.fillStyle='#ffd98a';cx.fillText(n,X,Y);cx.textAlign='left'}
  cx.globalAlpha=clamp(t/.12,0,1)*clamp((MZ.D-t)/.4,0,1)*ez('q',bad(in_(0,y,w,h)),.3);cx.translate(-(1-clamp(t/.16,0,1))*26,y);
  const q=cx.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(20,12,6,.86)');q.addColorStop(.72,'rgba(20,12,6,.7)');q.addColorStop(1,'rgba(20,12,6,0)');cx.fillStyle=q;cx.fillRect(0,0,w,h);cx.fillStyle='#ffd98a';cx.fillRect(0,0,3,h);
  if(im&&im.ok){const z=40,k=Math.min(z/im.width,z/im.height);cx.drawImage(im,28-im.width*k/2,h/2-im.height*k/2,im.width*k,im.height*k)}
  cx.font=F1;cx.lineWidth=5;cx.strokeStyle='#14060f';cx.strokeText(s,54,18);cx.fillStyle='#ffe6ad';cx.fillText(s,54,18);cx.font=F2;cx.lineWidth=4;cx.strokeText(s2,54,37);cx.fillStyle='#fff';cx.fillText(s2,54,37);cx.restore()},
 // 帯の高さ：上の体力の棒・主の名前のすぐ下。主の台詞（#say）が上に出ている間は、その下
 y(){const n=performance.now();if(!MZ.yt||n-MZ.yt>400){MZ.yt=n;const c=cx.canvas.getBoundingClientRect(),bt=q=>{const e=$(q),r=e&&!e.hidden&&e.getBoundingClientRect();return r&&r.height&&r.top<c.top+c.height*.4?r.bottom:0},b=bt('#bossbar')||bt('#wv')||bt('.top');MZ.y0=c.width&&b?(Math.max(b,bt('#say'))-c.top+8)*VW/c.width:112}return MZ.y0},
};
