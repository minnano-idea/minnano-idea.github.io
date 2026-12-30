'use strict';
/* ===== 敗因の稽古（第18版）：負けたその一撃だけを、いますぐ試して、再戦で返す =====
   負けた画面の「負けたわけ」のすぐ下 → この稽古（成功は1回で十分）→ 再戦 → 戦果で「さっきの突進を、今度は見切った！」
   ・動き・予告・速さ・当たり・見切りの受付は、本番の HB.mv と HB.mikiri をそのまま使う。危険度（HB.md・HB.ran）と、疾走の長さ・刃の色も、負けた戦いのまま
   ・ここだけのやさしい判定は作らない。「ゆっくり」は時間の流れだけ。ゆっくりでできたら、本番の速さでもう1回
   ・記録（S）は何も変えない。成功（fin(1)）と、とちゅうでもどる（fin(0)）を分け、再戦は、ボタンを押した時に、もとの画面の再戦を1回だけ呼ぶ
   ・すすめるのは、わけが「この技に当たった」とはっきりしていて、ここに稽古がある時だけ。未習得なら、横へよける稽古 */
const KAE=(()=>{
const{obi,hop,flash,TE,im,ya,yubi,mv,ken}=KEN;
// 技 → 稽古（mk 見切り／yo 横へよける／bu 白い輪でしのぐ／tri 三連）。s 師匠の一言　b ボタン　t 稽古の名前
const T={
 charge:{mk:{s:'突進は、斬り返せるぞ。',b:'突進の見切りを試す',t:'突進の見切り'},yo:{s:'突進は、横へかわせるぞ。',b:'突進のよけ方を試す',t:'突進のよけ方'}},
 issen:{mk:{s:'一閃は、斬り返せるぞ。',b:'一閃の見切りを試す',t:'一閃の見切り'},yo:{s:'一閃は、横へかわせるぞ。',b:'一閃のよけ方を試す',t:'一閃のよけ方'}},
 buki:{bu:{s:'吹雪は、白い輪でしのげるぞ。',b:'吹雪のしのぎ方を試す',t:'吹雪のしのぎ方'}},
 slam:{mk:{s:'跳びかかりは、斬り返せるぞ。',b:'跳びかかりの見切りを試す',t:'跳びかかりの見切り'}},
 quake:{mk:{s:'地響きは、斬り返せるぞ。',b:'地響きの見切りを試す',t:'地響きの見切り'}},
 tri:{tri:{s:'三連は、三つとも見切れるぞ。',b:'三連の見切りを試す',t:'三連の見切り'}}};
const nm=a=>B[a].n.replace(/^.*?(?=[ァ-ヶー]+$)/,''),key=r=>[r.area,r.dg,r.kd||0,r.rd?1:0,r.te?1:0,r.sho?1:0,r.om?(r.om.mo?'m':'o')+r.om.t:''].join();
/* 絵：左がカイの手、右が主。いま戦っている主の姿で出す */
const bi=()=>g&&g.boss?g.boss.bi:0,wa=(x,y,r,c,d)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3"${d?` stroke-dasharray="${d}"`:''}/>`;
TE.kaA=()=>im('b'+bi(),56,-6,42)+im('h0',8,12,36)+wa(26,30,24,'#ff5a4a','24 13')+`<path d="M44 42v12M52 42v12" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
TE.kaB=()=>im('b'+bi(),56,-6,42)+im('h0',8,12,36)+wa(26,30,24,'#38c4ff')+wa(26,30,18,'#bff0ff')+ya(56,19,-22)+ya(66,15,-22)+yubi(36,52,mv('0 0;0 0;24 -10;24 -10'));
TE.kaY=()=>`<path d="M84 12L10 50" stroke="#ff4a4a" stroke-width="16" opacity=".45"/>`+im('b'+bi(),62,-8,36)+im('h2',18,18,32)+ya(52,48,38)+ya(62,55,38)+yubi(40,54,mv('0 0;0 0;18 13;18 13'));
/* うまくいかなかった時の一言：本当のわけだけ（弾いた記録 p.mt と、動いた跡から） */
const NG={
 mk:{hay:['まだ早い。','足もとの輪が、青くなるまで待つ'],muki:['向きが、違う。','青くなったら、敵の方へはじく'],ren:['あわてるな。','1回はじいたら、青まで指を休める'],oso:['おしい。少し遅い。','青くなったら、すぐはじく'],no:['いま、青かった。','青くなったら、敵へはじく'],yoke:['よけたな。それも手だ。','斬り返すなら、青で敵へはじく']},
 yo:{no:['動かなかったな。','線が止まったら、横へはじく'],haya:['早い。線が、追ってきた。','線が止まってから、横へはじく'],sen:['線にそって、動いたな。','赤い線の、真横へはじく'],mada:['おしい。間に合わなかった。','線が止まったら、すぐ横へはじく'],ware:['走った道も、割れる。','線から、もう少し離れろ']},
 bu:{no:['動かなかったな。','白い輪の中へ、走れ'],toori:['輪を、通りすぎた。','近い時は、はじかずに歩く'],deta:['輪から、出てしまった。','吹雪がやむまで、中にいろ'],ugo:['輪が、動いた。','輪について、歩け'],hasira:['柱に、当たった。','柱の横を、まわって入る'],nuke:['いまのは、すり抜けただけだ。','白い輪の中なら、かならず助かる'],mada:['あと少し、外だ。','白い矢印の方へ、もう一度はじく']}};
// 主の線の向きと、もう追ってこないか（突進は .36秒前、一閃は .4秒前に止まる。HB.mv と同じ印を見るだけ）
const lq=a=>!a?null:a.k==='issen'?a.q:a.rx!=null?Math.atan2(a.ry,a.rx):null,lk=a=>!a?0:a.k==='issen'?a.ph0&&a.w<=.4?1:0:a.lk||a.ph===2?1:0;
// できた時の、師匠の一言
const YS={mk:['よし。','今の一太刀を、あいつに返してこい。'],yo:['よし。','今のかわし方で、あいつに勝ってこい。'],bu:['よし。','今の動きで、あの吹雪をしのいでこい。'],tri:['よし。','今の三太刀を、あいつに返してこい。']};
const X={
 in(c){const r=c.r,s=g.st;c.cy=VH<760?122:104;c.slow=0;c.nb=0;g.dg=r.dg;g.md=r.md;g.abn=r.abn;/* 疾走の長さと、刃の色は、負けた戦いのまま（炎の人は、走った所が安全になる） */s.pw=r.st.pw.dash2?{dash2:1}:{};s.elm=r.st.elm;if(c.w==='bu'&&(r.st.pw.blast||r.st.pw.aura))s.elm=1},
 set(c,s){if(s!=='a')return;if(!g.boss){KEI.lay();const e=g.boss;e.born=.05;e.r=c.r.boss.r/(c.r.boss.p2?1.08:1);e.s=c.r.boss.s/(c.r.boss.p2?1.16:1)}X.go(c)},
 // 同じ形から、もう一度。傷も、たまった崩しも、持ちこさない
 go(c){const e=g.boss,p=P();c.ph='w';c.t=0;c.ng='';c.up=0;c.over=0;c.hu=0;c.tr=0;c.nd=0;c.inn=0;c.was=0;c.wal=0;c.out='';c.dl=0;c.dc=0;c.sf=0;c.D=null;Object.assign(e,{hp:1e12,max:1e12,br:0,brk:0,op:0,tip:0,opb:1,act:null,stg:0,z:0,ic:0,ar:0,moe:0});g.en=[e];g.zn=[];g.wl=[];g.hz=[];g.later=[];g.call=null;g.ts=0;g.mkE=null;const I=p.iai,H=p.hl;hop(p,WW/2,WH/2+110);p.iai=I;p.hl=H;p.inv=0;p.kb=null;p.lt=null;e.x=clamp(p.x+rnd(-60,60),130,WW-130);e.y=p.y-255;X.draw(c)},
 ai(c,e,dt){const p=P();if(c.ph==='t'&&c.a&&e.act===c.a){const r=HB.mv[c.a.k](e,c.a,dt,p);if(r){e.act=null;c.over=1;e.op=e.opM=r.op||0;HB.soto()}}else if(!(e.op>0)&&Math.abs(p.x-e.x)>10)e.face=p.x<e.x?-1:1},
 tick(c,dt){const e=g.boss,p=P();if(!e||e.born>0)return;
  if(c.ph==='t'){if(inp.on||p.dash||Math.hypot(inp.kx,inp.ky)>.2)c.tr=1;if(p.dash&&p.dash!==c.D){c.D=p.dash;/* 弾いた時、線はもう止まっていたか・線に対する向き */{const a=c.a,q=lq(a);c.dl=lk(a);{const X=p.dash.x2-p.dash.x,Y=p.dash.y2-p.dash.y,U=e.x-p.dash.x,V=e.y-p.dash.y;c.de=(X*U+Y*V)/((Math.hypot(X,Y)||1)*(Math.hypot(U,V)||1))}c.dc=q==null?0:Math.abs(Math.cos(Math.atan2(p.dash.y2-p.dash.y,p.dash.x2-p.dash.x)-q))}c.nd++;c.w0=(g.wl||[]).reduce((n,w)=>n+w.hp,0);c.h0=g.wl.length}
   if(c.w==='bu'){const z=g.zn.find(z=>z.bz);if(z){const i=c.sf=HB.safe(z);if(i&&!p.dash)c.was=1;if(!i&&c.inn&&!p.dash)c.out=c.D&&g.t-(p.dt0||0)<.4?'toori':HB.ran()?'ugo':'deta';if(c.D&&!p.dash&&c.D!==c.De){c.De=c.D;const d=c.D;if((g.wl||[]).reduce((n,w)=>n+w.hp,0)<c.w0)c.wal=1;else if(!i&&z.safe.some(s=>{const X=d.x2-d.x,Y=d.y2-d.y,l=X*X+Y*Y||1,f=clamp(((s.x-d.x)*X+(s.y-d.y)*Y)/l,0,1);return Math.hypot(d.x+X*f-s.x,d.y+Y*f-s.y)<s.r}))c.out='toori'}c.inn=i&&!p.dash}}
   if((g.mkN||0)>c.m0){c.m0=g.mkN;return X.ok(c)}
   if(c.over&&!g.zn.some(z=>z.src===e&&z.keep==null)&&!g.hz.length&&!p.dash)return c.hu||c.w==='mk'||c.w==='bu'&&!c.sf/* 輪の外で、弾いた一瞬に抜けただけ */||!c.tr/* 動かずに、たまたま助かった（輪の方から来た）のは、できたに入れない */?X.bad(c):X.ok(c)}
  else if(e.op>0&&c.ph!=='ok'){if(c.ph==='r')e.op=Math.max(0,e.op-dt)}
  if(c.ph==='w'){if(c.t>(c.nb?.55:1.15)){c.ph='t';c.t=0;c.m0=g.mkN||0;p.mt=p.lt=null;c.a=e.act={k:c.mv,N:1,t:0,n:0}}}
  else if(c.ph==='r'){if(c.t>(c.up?1.5:1.7))X.go(c)}
  else if(c.ph==='ok'){if(!c.pan&&c.t>.75)panel(c)}
  X.draw(c)},
 ok(c){const e=g.boss;c.row++;flash(e);if(c.slow){/* ゆっくりでできた：つぎは、本番の速さ */c.up=1;c.slow=0;c.ph='r';c.t=0;sfx('lv');return X.draw(c)}c.ph='ok';c.t=0;c.win=1;e.act=null;e.op=e.opM=9;sfx('jingi');g.shake=14;X.draw(c)},
 bad(c){c.nb++;c.ph='r';c.t=0;const p=P(),w=c.hu||'';if(c.w==='mk'){c.ng=c.hu?c.hu:p.mt&&/hay|ren|oso/.test(p.mt.w)?p.mt.w:c.tr?'yoke':'no';if(c.ng==='no'&&c.nd)c.ng=c.de>.5?'hay':'muki'/* 青より前に弾いて、当たった：敵の方へなら、早すぎた。ほかの方へなら、向き */}
  else if(c.w==='yo')c.ng=c.lm==='ware'?'ware':!c.tr||!c.nd&&Math.hypot(p.x-WW/2,p.y-WH/2-110)<14?'no':!c.nd?'mada':c.dc>.8?'sen':c.dl?'mada':'haya'
  else c.ng=!c.tr?'no':!c.hu&&!c.sf?'nuke':c.out||(c.wal?'hasira':'mada');sfx('ui');X.draw(c)},
 hurt(c,src,w,lm){if(c.ph!=='t'&&c.ph!=='r')return;if(!c.hu){c.hu=w||'no';c.lm=lm;c.hx={x:P().x,y:P().y}}},late(c){if(c.hu==='no'){c.hu='oso';if(c.ph==='r'&&c.w==='mk'){c.ng='oso';X.draw(c)}}},
 draw(c){const S0=c.T,N=nm(bi()),O={btn:'もどる',sub:S0.t,sw:{k:'slow',l:[[1,'ゆっくり'],[0,'本番']],f:v=>{c.slow=v;c.nb=Math.max(1,c.nb);X.go(c)}}};let q,te,k='';const b=c.ph==='t'&&c.w==='mk'&&HB.mkNow(),bz=c.w==='bu';
  if(c.ph==='ok')return obi(c,YS[c.w],{te:bz?'nige':c.w==='yo'?'kaY':'kin',c:'gold',btn:'もどる',sub:S0.t});
  if(c.ph==='r'){if(c.up)return obi(c,[c.w==='mk'?'見切れたぞ。':'それでいい。','次は、本番の速さだ'],{...O,te:bz?'nige':c.w==='yo'?'kaY':'kaB',c:'gold'});q=NG[c.w][c.ng]||NG[c.w].no;if(c.nb>2&&!c.slow&&c.nb%2)q=[q[0],'「ゆっくり」でも、試せるぞ'];te=bz?'nige':c.w==='yo'?'kaY':c.ng==='hay'||c.ng==='ren'?'kaA':'kaB';k='warn'}
  else if(bz){q=c.ph==='w'?['吹雪は、斬れぬ。','白い輪の中が、安全だ']:c.inn?HB.ran()?['中に入ったな。','輪について、歩け']:['中に入ったな。','やむまで、そのまま待て']:['白い輪の中へ、走れ！','近ければ歩き、遠ければはじく'];te='nige';k=c.inn?'gold':''}
  else if(c.w==='yo'){const l=c.ph==='t'&&lk(c.a);q=c.ph==='w'?[`${T[c.mv].yo.t.replace('のよけ方','')}が、来るぞ。`,'線が止まったら、横へはじく']:l?['止まった。いま、横へ！','赤い線の、真横へはじけ']:['まだだ。線が、追ってくる。','止まるまで、よく見ろ'];te='kaY';k=l?'blue':''}
  else{q=b?['青だ。踏みこめ！','敵へ、はじけ']:c.ph==='w'?[`${T[c.mv].mk.t.replace('の見切り','')}が、来るぞ。`,'赤いうちは、待て']:['まだ、待て。','足もとの輪が、青くなるまで'];te=b?'kaB':'kaA';k=b?'blue':''}
  obi(c,q,{...O,te,c:k})}};
/* 成功のあとの2つのボタン。出てすぐの0.45秒は押せない（はじいた指が、そのまま当たらないように） */
function panel(c){c.pan=1;if(c.k==='kae')c.cy-=74;/* ボタンの上に、主とカイを見せる */let o=$('#kae');if(!o){o=document.createElement('div');o.id='kae';$('#battle').append(o);for(const k of['pointerdown','pointerup','click'])o.addEventListener(k,e=>e.stopPropagation())}
 o.innerHTML=`<button id="kaR" class="cta"><b>${nm(c.r.boss.bi)}に再戦</b></button><button id="kaA" class="rsg"><b>もう一度稽古</b></button>`;o.hidden=false;o.classList.add('ki');setTimeout(()=>o.classList.remove('ki'),450);
 $('#kaR').onclick=()=>{if(!g||g.kei!==c||o.classList.contains('ki'))return;sfx('ui');KEI.end(1)};$('#kaA').onclick=()=>{if(!g||g.kei!==c||o.classList.contains('ki'))return;sfx('ui');hide();c.pan=c.win=0;c.nb=1;if(c.k==='kae')c.cy+=74;c.mv==='tri'?KEI.set('a'):X.go(c)}}
const hide=()=>{const o=$('#kae');if(o)o.hidden=true};
KEI.X.kae=X;KEI.T.kae={at:0,x:1};
return{T,YS,nm,key,hide,panel,p:null,
 // この負けに、ここの稽古があるか。{mv,w,T}。原因があいまい・稽古が無い・第二章などは null
 of(r,W){if(!r||!r.boss||!r.boss.hs||SIM||window.NOTOUR||!W||!T[W.mv])return null;const d=!!S.waza.dodge,L=T[W.mv],w=L.bu?'bu':L.tri?d&&KEI.met()?'tri':'':d?'mk':'yo';return w&&L[w]?{mv:W.mv,w,T:L[w]}:null},
 // 負けたわけのすぐ下に置く、師匠の一言とボタン
 bt(r,W){const k=KAE.of(r,W);return k?`<div class="kab"><p><i>師匠</i>${k.T.s}</p><button id="rka">${k.T.b}</button></div>`:''},
 on(r,W,go){const b=$('#rka'),k=KAE.of(r,W);if(b&&k)b.onclick=()=>{sfx('ui');KAE.run(r,k,go)}},
 run(r,k,go){if(g)return;KAE.p={k:key(r),mv:k.mv,w:k.w,T:k.T};const fin=ok=>{hide();if(ok)go()},o={r,...k,fin,back:'もどる'};if(k.w==='tri')KEI.run('tri',null,1,{r,mv:'tri',fin,back:'もどる',W:r.trW,kae:1});else KEI.run('kae',null,1,{...o,W:HB.mkWv(r.md||r.dg,wl('dodge'),r.st.pw.dash2),at:r.boss.bi,dg:r.dg})},
 // 再戦が、稽古した相手と同じ戦いなら、おぼえておく（主が出た時。TG.boss）
 boss(){if(KAE.p&&!g.kei&&KAE.p.k===key(g))g.kae=KAE.p},
 // 再戦で、稽古した技を本当に決めたか。戦果で1度だけ（決めたら、もう言わない）
 got(r){if(!r.kae)return null;if(r.kaG!==undefined)return r.kaG;const{mv,w,T:t}=r.kae,n=((r.mkv||{})[mv]||0)-(mv==='issen'?r.trK||0:0),hit=(r.hl||[]).filter(h=>h.mv===mv).length,dn=(r.mvE||{})[mv]||0,N=(MVN1[mv]||[t.t.slice(0,2)])[0];
  const ok=w==='mk'?n>0:w==='tri'?(r.triN||0)>0:dn>hit;r.kaG=ok?{b:`さっきの${mv==='tri'?'三連':N}を、今度は${w==='mk'?'見切った':w==='tri'?'すべて見切った':w==='bu'?'しのいだ':'かわした'}！`,c:w==='mk'&&n>1?`${N}の見切り　${n}回`:''}:null;if((ok||r.boss&&r.boss.dead)&&KAE.p===r.kae)KAE.p=null;/* 決めたか、勝った。もう「さっき」ではない */return r.kaG}};
})();
