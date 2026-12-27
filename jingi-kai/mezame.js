'use strict';
/* ===== 神器の、はじめての目覚め（第8版）=====
   初めて手に入れた神器が、本編の戦いで、初めて「ほんとうに効いた」時だけ、「骸の腕、目覚める。」と短く知らせる。1本につき、1回だけ。
   ・S.mez＝まだ一度も効いていない、新しい神器（{gasha:1}）。印を付けるのは、初めて手に入れた時（MZ.add）だけ。
     → 前から持っていた神器には、付かない。出る前に負けても、印は残る（つぎの戦いで知らせる）。出たら、その時に消して保存する
   ・数えないもの：着けただけ・詳細の実演（JIT）・試し斬り（DM・g.trial・g.tryo）・稽古・手合わせ・師匠の試練・はじまりの物語
   ・「効いた」＝その神器の技が、画面に出た時（拳が落ちた・爆ぜた・龍が飛んだ）か、敵に当たった時（HB.BY と byRun の札で見る）。守りの神器は、守った時。技を持つだけでは消さない
     → 「当たった時だけ」にすると、強い装備で速く弾く子は、拳が落ちる前に敵が倒れて、知らせが出ないまま戦いが終わる（弾く間0.17秒で、16戦中12戦）
   ・見せ方：左上の小さい帯と、足もとの金の輪（敵の予告より下に描く）だけ。戦いは止めない。乱数（R）は使わない（使うと、師匠の試練の流れが変わる） */
const MZ={
 D:1.9, // 見せる長さ（秒）
 // 神器ごとの力を、ひとことで（戦果の画面・比べる画面。くわしい文は data.js の J の d）
 AB:{homura:'疾走した道が、爆発する',setsu:'斬った敵が凍り、砕け散る',naru:'ひと振りごとに、雷が走る',ryu:'突くたびに、龍が飛ぶ',kuro:'倒した敵が、黒い月になる',hoshi:'札が9枚に増え、爆ぜる',senri:'踏みこみが、長く強くなる',tama:'倒した敵の魂が、次を燃やす',fukai:'倒れる一撃を、2回耐える',koori:'疾走の終わりに、凍らせる',kagami:'氷の鏡が回り、敵を斬る',kara:'背中から、矢を撃ちつづける',raishin:'会心のたび、雷が走る',hgoromo:'近づく敵を、焼きつづける',funka:'敵の足もとが、噴火する',kage:'影が、同じ道をもう一度斬る',shura:'傷を負うほど、強くなる',fukujin:'拾った小判が、敵へ飛ぶ',shio:'疾走の先へ、大波が走る',kaze:'疾走のたび、竜巻が生まれる',ibara:'斬った敵に、茨が咲く',gasha:'骨の拳が、空から叩き潰す',yata:'疾走のあと、5体を瞬時に斬る',hi:'12体斬るごとに、太陽が落ちる',mumei:'集めた神器の技が、飛び出す',haya:'倒すほど、速く強くなる',tetsu1:'ひと振りごとに、雷が走る',tetsu2:'会心のたび、雷が走る'},
 ab:j=>MZ.AB[j]||J[j].d,
 add(j){if(j&&J[j])S.mez=Object.assign({},S.mez,{[j]:1})},
 worn:j=>Object.values(S.eq).some(i=>{const t=S.inv.find(x=>x.id===i);return!!t&&t.j===j}),
 // 本編の、ほんとうの戦いの間か
 ok:()=>!!g&&g.state==='play'&&!SIM&&!NOSAVE&&!LOAN&&!LX&&!(g.trial>0)&&!g.esc&&!g.te&&!g.rd&&!g.kei&&!g.pro&&!g.dm&&!g.tryo&&!g.tcb,
 // その技が効いた（同じ技を持つ神器のうち、着けていて、まだ知らせていない物）
 pw(k){if(!S.mez||!MZ.ok())return;const j=Object.keys(S.mez).find(j=>J[j]&&J[j].pw===k&&MZ.worn(j));if(!j)return;const m={...S.mez};delete m[j];if(Object.keys(m).length)S.mez=m;else delete S.mez;save();g.mz={j,t:0};tone(784,784,.28,.05,'triangle');tone(1175,1175,.4,.045,'triangle',.09)},
 // 技が、地面に落ちて爆ぜた（boom から。当たる敵がもういなくても、画面には出ている）
 land(){const b=g.by||(k=>k?'j:'+k:'')(HB.BY[g.tg]),j=b[0]==='j'?b.slice(2):'';if(J[j])MZ.pw(J[j].pw)},
 // 一撃が当たった（hurtE から）
 hit(o){const b=g.by||(k=>k?'j:'+k:'')(HB.BY[g.tg||o.k]),j=b[0]==='j'?b.slice(2):'',p=g.st.pw;if(J[j])MZ.pw(J[j].pw);if(o.mn&&p.dash2)MZ.pw('dash2');if(p.shura&&P().hp<g.st.HP*.8)MZ.pw('shura')},
 // 足もとの輪：地面のすぐ上、敵の予告よりも下
 under(dt){const m=g.mz;if(!m)return;const p=P(),f=clamp(m.t/.7,0,1);if(f<1){cx.save();cx.globalAlpha=(1-f)*.6;cx.strokeStyle='#ffd98a';cx.lineWidth=5*(1-f)+1;cx.beginPath();cx.ellipse(p.x,p.y+12,30+f*96,(30+f*96)*.42,0,0,TAU);cx.stroke();cx.restore()}},
 step(dt){const m=g.mz;if(m&&(m.t+=dt)>MZ.D)g.mz=null},
 // 左上の帯。予告・カイ・青い輪と重なる間は、うすくする
 draw(mk){const m=g.mz;if(!m)return;const t=m.t,im=IM[iicon({j:m.j}).slice(4,-5)],s=`${sn(m.j)}、目覚める。`,y=MZ.y(),h=36;cx.save();cx.font='400 17px "Reggae One","Hiragino Sans",sans-serif';const w=48+cx.measureText(s).width+14,L=g.cam.x-VW/2,T=g.cam.y-VH/2,p=P(),in_=(x,q,r)=>x-L>-r&&x-L<w+r&&q-T>y-r&&q-T<y+h+r;
  const c=!!mk||in_(p.x,p.y-14,34)||g.zn.some(z=>z.t>0&&(z.line?in_((z.x+z.x2)/2,(z.y+z.y2)/2,Math.hypot(z.x2-z.x,z.y2-z.y)/2):in_(z.x,z.y,z.r*.85)));m.q=(m.q==null?1:m.q)+((c?.3:1)-(m.q==null?1:m.q))*.3;
  cx.globalAlpha=clamp(t/.12,0,1)*clamp((MZ.D-t)/.4,0,1)*m.q;cx.translate(-(1-clamp(t/.16,0,1))*26,y);
  const q=cx.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(20,12,6,.86)');q.addColorStop(.72,'rgba(20,12,6,.7)');q.addColorStop(1,'rgba(20,12,6,0)');cx.fillStyle=q;cx.fillRect(0,0,w,h);cx.fillStyle='#ffd98a';cx.fillRect(0,0,3,h);
  {const x=w*clamp((t-.05)/.5,0,1),a=clamp(1-Math.abs(t-.3)/.3,0,1);if(a>0){const k=cx.createLinearGradient(x-34,0,x+34,0);k.addColorStop(0,'rgba(255,226,160,0)');k.addColorStop(.5,`rgba(255,226,160,${.5*a})`);k.addColorStop(1,'rgba(255,226,160,0)');cx.fillStyle=k;cx.fillRect(Math.max(0,x-34),0,Math.min(68,w-x+34),h)}}
  if(im&&im.ok){const z=32,k=Math.min(z/im.width,z/im.height);cx.drawImage(im,24-im.width*k/2,h/2-im.height*k/2,im.width*k,im.height*k)}
  cx.textAlign='left';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=5;cx.strokeStyle='#14060f';cx.strokeText(s,46,h/2+1);cx.fillStyle='#ffe6ad';cx.fillText(s,46,h/2+1);cx.restore()},
 // 帯の高さ：上の体力の棒・主の名前のすぐ下。主の台詞（#say）が上に出ている間は、その下
 y(){const n=performance.now();if(!MZ.yt||n-MZ.yt>400){MZ.yt=n;const c=cx.canvas.getBoundingClientRect(),bt=q=>{const e=$(q),r=e&&!e.hidden&&e.getBoundingClientRect();return r&&r.height&&r.top<c.top+c.height*.4?r.bottom:0},b=bt('#bossbar')||bt('#wv')||bt('.top');MZ.y0=c.width&&b?(Math.max(b,bt('#say'))-c.top+8)*VW/c.width:112}return MZ.y0},
};
