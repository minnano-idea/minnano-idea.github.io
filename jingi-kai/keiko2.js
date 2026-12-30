/* ===== 稽古の中身（第16版）：いつ使うか・なぜ使うかを、体でわかる稽古 =====
   （疾走・旋風・兜割り・燕返しは keiko3.js）
   ・iai  居合     … 同じ敵の同じ隙に、ふつうの一太刀 → 居合。前の一撃の目盛りを残して比べる → 開いて閉じる隙で、どちらを使うか決める
   ・jin  神速の見切り … 居合と見切りの両方を会得した人の、任意の応用
   ・miw  見分け   … 見切れる攻撃と、逃げる攻撃を混ぜる
   傷・崩し・隙・見切りの計算は、戦いと同じ物だけを使う（hurtE・HB.mul・HB.brk・addBreak・HB.mikiri・HB.mv）。ここには、決め打ちの傷も、やさしい判定も書かない。
   同じ条件にするためにしている事：会心・傷のばらつき・属性・神器・連斬の上乗せを切る（KEI.real の時だけ）。稽古の相手の体力は「ふつうの一太刀 N 回ぶん」、崩しは「あと少しで崩れる所」から始める（どちらの一撃も、同じ所から） */
const KEN=(()=>{
const N=12,B0=65,BU=1.6,X1=n=>+(Math.floor(n*10+.05)/10).toFixed(1)/* 切り捨て。ただし5.399…は5.4と読む */,CM=()=>MIY.still();
/* いまの一手の絵（帯の左）。指の道＝白い点線と指先、カイの道＝色のついた刃。敵とカイは、本編の絵 */
const im=(s,x,y,w,f)=>`<image href="art/${s}.webp" x="${f?-x-w:x}" y="${y}" width="${w}" height="${w}"${f?' transform="scale(-1 1)"':''}/>`,
 yubi=(x,y,a='')=>`<g transform="translate(${x} ${y})">${a}<path d="M-5 -2a5 5 0 0 1 10 0V15H-5Z" fill="#ffe6c9" stroke="#1a1420" stroke-width="2"/><path d="M-2.6 -2.5a2.6 2.6 0 0 1 5.2 0v2h-5.2z" fill="#fff"/></g>`,
 ken=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".35"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
 ya=(x,y,a,c='#fff')=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M-7 -7L5 0-7 7-3 0Z" fill="${c}" stroke="#12233f" stroke-width="2" stroke-linejoin="round"/>`,
 wa=(x,y,r,c,d='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3"${d?` stroke-dasharray="${d}"`:''}/>`,
 mv=(p,t=1.3)=>CM()?'':`<animateTransform attributeName="transform" type="translate" additive="sum" values="${p}" keyTimes="0;.35;.7;1" dur="${t}s" repeatCount="indefinite"/>`,
 ten=(d)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round"/>`;
const TE={
 dash:()=>im('e0',48,4,20,1)+im('e0',60,-1,20,1)+im('h3',2,16,34)+ken('M26 34L88 6','#8fe3ff')+ya(90,5,-24,'#8fe3ff')+ten('M30 54L62 40')+yubi(34,50,mv('0 0;0 0;26 -11;26 -11')),
 miru:()=>im('b2',52,-2,42)+wa(73,20,23,'#ffd85a')+im('h3',2,20,34)+ken('M30 38L62 24','#cfd9ea'),
 oku:()=>im('h0',24,2,46)+wa(47,25,25,'#ffd85a','9 5')+yubi(47,48),
 tame:()=>im('h0',24,2,46)+wa(47,25,25,'#6d5a2a')+`<path d="M47 0A25 25 0 0 1 47 50" fill="none" stroke="#ffd85a" stroke-width="4"/>`+[[14,10],[80,10],[12,40],[82,40]].map(p=>`<path d="M${p[0]} ${p[1]}L${47+(p[0]-47)*.62} ${25+(p[1]-25)*.62}" stroke="#ffe9a8" stroke-width="2.5" stroke-linecap="round"/>`).join('')+yubi(47,48),
 hika:()=>im('b2',56,-4,38)+im('h0',2,14,36)+ken('M20 38L40 14','#ffd85a')+`<path d="M40 14l3-9 3 9 9 3-9 3-3 9-3-9-9-3z" fill="#fff6d0"/>`+ten('M22 54L56 38')+yubi(26,52,mv('0 0;0 0;28 -13;28 -13'))+ya(62,34,-24),
 akai:()=>im('b0',58,-4,38)+im('h0',8,12,36)+wa(26,30,24,'#ff5a4a','24 13')+`<path d="M44 42v12M52 42v12" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
 aoi:()=>im('b0',58,-4,38)+im('h0',8,12,36)+wa(26,30,24,'#38c4ff')+wa(26,30,18,'#bff0ff')+ya(56,19,-22)+ya(66,15,-22)+yubi(36,52,mv('0 0;0 0;24 -10;24 -10')),
 kin:()=>im('b'+(g&&g.boss?g.boss.bi:0),50,-2,44)+wa(72,21,25,'#ffd85a')+im('h3',2,20,34)+ken('M28 38L60 26','#ffd85a')+yubi(30,54,mv('0 0;0 0;26 -11;26 -11')),
 en:()=>im('e3',8,2,20)+im('e3',68,2,20,1)+im('e3',8,34,20)+`<path d="M20 12H76M20 12V44" stroke="#c070ff" stroke-width="3"/>`+im('h2',32,8,32)+`<path d="M72 26A24 21 0 1 1 48 6" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round"/>`+ya(52,6,-4)+yubi(73,28),
 osu:()=>im('e7',30,14,40)+`<path d="M30 24l7-14 6 12 7-16 7 16 6-12 7 14" fill="none" stroke="#ff6a4a" stroke-width="3" stroke-linejoin="round"/>`+ken('M50 -4L50 16','#ffd85a')+yubi(80,40,`<circle r="11" cy="-2" fill="none" stroke="#fff" stroke-width="2"/>`),
 iki:()=>im('e9',46,4,26,1)+im('h3',2,20,32)+ken('M28 38L88 10','#8fe3ff')+ya(90,9,-24,'#8fe3ff')+ten('M26 55L58 41')+yubi(30,52,mv('0 0;0 0;26 -11;26 -11')),
 modo:()=>im('e9',38,10,26,1)+im('h3',64,-4,32,1)+`<path d="M20 30L70 8" fill="none" stroke="#8fe3ff88" stroke-width="2"/>`+ken('M76 22L16 48','#ffd85a')+ya(13,49,156,'#ffd85a')+yubi(72,48,mv('0 0;0 0;-26 11;-26 11')),
 mitsu:()=>im('b5',52,-4,42)+im('h0',2,16,34)+[0,1,2].map(i=>`<path d="M${30+i*13} ${48-i*3}L${44+i*13} ${22-i*3}" stroke="#38c4ff" stroke-width="4" stroke-linecap="round"/>`).join(''),
 /* 縞の赤い円（撃った主が、もういない火）から、外へ離れる */
 sima:()=>{let l='';for(let i=0;i<5;i++)l+=`<path d="M${50+i*8} 48l16-30"/>`;return im('h2',2,4,32)+wa(72,33,19,'#ff5a4a','7 5')+`<clipPath id="kcs"><ellipse cx="72" cy="33" rx="18" ry="15"/></clipPath><g clip-path="url(#kcs)" stroke="#ffd6ce" stroke-width="2.5">${l}</g><g transform="rotate(180 41 28)">${ya(48,28,16)}${ya(57,31,16)}</g>`},
 nige:()=>im('h2',8,4,32)+wa(72,34,18,'#fff','7 5')+ya(48,28,16)+ya(57,31,16)+`<path d="M4 50l10-6M22 56l10-6M4 8l8-5" stroke="#9fd8ff" stroke-width="2.5" stroke-linecap="round"/>`,
 han:()=>im('h0',30,8,36)+wa(48,28,23,'#ffd85a','8 6')+`<text x="80" y="34" text-anchor="middle" font-size="26" font-weight="900" fill="#ffd85a">?</text>`};
const te=k=>`<svg viewBox="-2 -6 100 72" class="te" aria-hidden="true">${(TE[k]||TE.dash)()}</svg>`;

/* 稽古の帯。中身が変わった時だけ書きなおす（入力の途中で、絵がはじめに巻きもどらない） */
function obi(c,q,o={}){const key=[q[0],q[1],o.te,o.c,o.btn,o.sub,o.g,o.sw?c[o.sw.k]:'',c.row,o.res].join('|');if(c.dk===key)return;c.dk=key;const e=$('#kei'),wr=KEI.wr;e.className='k16 '+(o.c||'');
 e.innerHTML=`<div class="kq"><span class="ki1">稽</span><small>${o.sub||(c.free?`続けて <b>${c.row}</b> 回${KEI.best()>1?`<i>最高 ${KEI.best()}</i>`:''}`:'師匠の教え')}</small>${o.sw?`<span class="ksw">${o.sw.l.map(([v,n])=>`<button data-v="${v}" class="${c[o.sw.k]===v?'on':''}">${n}</button>`).join('')}</span>`:''}<button id="ksk">${o.btn||(c.free?c.back||'おわる':'とばす')}</button></div><div class="kp">${te(o.te)}<p><b>${wr(q[0])}</b><span>${wr(q[1])}</span></p></div>${o.g?`<div class="kg2">${o.g.map((r,i)=>`<div data-i="${i}" class="${r.k}${r.w?' w':''}"><em>${r.n}</em><i><u></u><q></q>${r.m!=null?`<s style="left:${r.m*100}%"><b>${r.t||'前'}</b></s>`:''}</i></div>`).join('')}</div>`:''}${o.res?`<p class="kres">${o.res}</p>`:''}`;
 $('#ksk').onclick=ev=>{ev.stopPropagation();sfx('ui');o.skip?o.skip():KEI.end()};requestAnimationFrame(()=>{if(!g||g.kei!==c)return;const r=e.getBoundingClientRect(),b=cv.getBoundingClientRect();c.pb=(r.bottom-b.top)*VW/(b.width||VW)});/* まん中の大きい字は、この下に出す。測るのは次のコマ（書きかえた直後に測ると、弾いた瞬間のコマが長くなる） */if(o.sw)e.querySelectorAll('[data-v]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();sfx('ui');const v=JSON.parse(b.dataset.v);if(v!==c[o.sw.k])o.sw.f(v)})}
const bar=(i,v,was)=>{const e=document.querySelector(`#kei .kg2 [data-i="${i}"]`);if(!e)return;const u=e.querySelector('u'),q=e.querySelector('q');u.style.width=(v*100).toFixed(1)+'%';if(was!=null){const a=Math.min(v,was),b=Math.max(v,was);q.style.left=(a*100).toFixed(1)+'%';q.style.width=((b-a)*100).toFixed(1)+'%'}else q.style.width='0'};
const hop=(p,x,y)=>{if(Math.hypot(p.x-x,p.y-y)>26)for(let k=0;k<4;k++)g.fx.push({k:'puff',x:p.x+(x-p.x)*k/3,y:p.y+(y-p.y)*k/3,t:-.03*k,d:.3,c:'#dfe6ff'});p.x=x;p.y=y;p.vx=p.vy=0;p.dash=null;p.leap=null;p.z=0;p.buf=null;p.ld=null;p.mt=p.lt=null;p.after=0};

/* 1太刀ぶんを、戦いと同じ計算（hurtE）に通して、減った体力と、たまった崩しだけを受け取る。画面にも、相手にも、何も残さない */
function dry(o){const e=g.boss,K=['hp','max','br','brk','brM','op','opM','born','opb','act','belly','fl','nn','tip','p2'],s=K.map(k=>e[k]),D=g.ds,S0=SIM,ki=g.ki,c=g.kei,u=g.p.ult;let r;SIM=true;c.dry=1;
 try{Object.assign(e,{hp:1e12,max:1e12,br:0,brk:0,op:o.op||0,opM:9,born:0,opb:1,act:null});g.ds={ia:o.ia,mk:o.mk,bk:o.bk,rd:1};hurtE(e,2.6*(1+g.st.dash/100)*o.xm,{dash:1,mn:1,big:1,brk:1.4});r={d:1e12-e.hp,b:e.br}}finally{K.forEach((k,i)=>e[k]=s[i]);g.ds=D;SIM=S0;g.ki=ki;c.dry=0;g.p.ult=u}return r}
const xmN=()=>wf('dash'),xmI=()=>iaX()*wf('dash')*wf('iai'),xmM=ia=>(ia?iaX()*wf('iai'):1)*(wl('dodge')>1?3.9:2.6)*wf('dash')*wf('dodge');
// 会心・属性・特別な上乗せを切る。同じ条件で、技だけを比べるため
const even=()=>{const s=g.st;s.crit=0;s.elm=0;s.bm=0;s.dbl=0};
const lost=(c,k)=>{if(c.fl)return;c.fl=1;c.row=0;c.bad++;sfx('ui')};// 失敗が決まった時に、1回だけ、連続数を0にする（最高は残す）
const won=(c,k)=>{c.n++;c.row++;S.kei=Object.assign({},S.kei,{[k]:1});if(c.free&&c.row>((S.keb||{})[k]||0))S.keb=Object.assign({},S.keb,{[k]:c.row});save()};
const flash=(e,c='#ffd85a')=>{g.shake=Math.max(g.shake,12);g.flash=Math.max(g.flash,.25);g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c,z:230});parts(e.x,e.y-20,c,26,420,8)};

/* ---------- 居合 ---------- */
const CY=()=>VH<760?122:104;// 帯の下の、あいた所のまん中に、カイと相手を置く
const NT={muki:'hika',hana:'hika',kire:'hika',mada:'oku',okure:'oku',nagai:'oku',mottai:'oku'};// 失敗の一言に合わせる、手本の絵
const iai={
 in(c){c.cy=CY();c.ph='';c.mode=c.free?1:0;c.rn=0;even()},
 set(c){if(!g.boss){KEI.lay();g.boss.born=.02;const n=dry({xm:xmN(),op:9});c.U=n.d;c.n0=n;c.i0=dry({ia:1,xm:xmI(),op:9});c.N=Math.max(N,Math.ceil(c.i0.d/n.d*1.5)||N)/* 相手の体力＝ふつうの一太刀の何回分か。鍛錬が進んで居合がとても重い人でも、1回で底に着いて数が切れないように */}iai.go(c,c.mode?'ma':'mi')},
 // 同じ条件へもどす：体力まんたん・崩しは B0・カイの立つ所
 back(c,op,far){const e=g.boss,p=P();Object.assign(e,{hp:c.U*c.N,max:c.U*c.N,br:B0,brk:0,op,opM:op||9,tip:0,opb:1,act:null,stg:0,z:0});g.zn=[];g.call=null;hop(p,e.x,e.y+(far||186));p.iai=0;p.hl=0;c.fl=0;c.d0=null;c.hp0=c.br0=null},
 /* 比べる前の相手へもどす（第17版）。早斬りや空振りの後、つぎに指を置いた時・待った時に。
    前は、早斬りの傷と崩し（+1）が1.5秒のこり、すぐ溜め直した居合が「崩した相手」に入って、8倍と出ていた。
    置いている指の溜めは、そのまま生かす */
 re(c){const p=P(),I=p.iai,H=p.hl;iai.back(c,9);p.iai=I;p.hl=H;c.di=0},
 go(c,ph){c.ph=ph;c.di=0;c.t=0;c.ds=null;c.lit=0;c.hold=0;c.nt=0;c.ng='';const e=g.boss;if(ph==='mi'){iai.back(c,9);c.did=0}else if(ph==='ia'){iai.back(c,9);c.m=1}else if(ph==='ma')iai.next(c);iai.draw(c)},
 next(c){const e=g.boss;c.ph='ma';c.t=0;c.s='w';c.yo=0;c.ds=null;c.lit=0;c.hold=0;c.ng='';c.tr=0;c.hits=0;c.kd=c.free?(c.n<1?'L':['L','S','A','L','S'][R()*5|0]):['L','S','A'][c.rn]||'L';iai.back(c,0);c.w=c.kd==='A'?1.75:c.n||c.rn?.75:1.5;c.m=1;c.m0=g.mkN||0;c.z=null;iai.draw(c)},
 // 隙をひらく。長さは戦いで実際に出る長さ（ひっくり返った＝2.7秒、よろけた＝1.0秒）
 open(c,L){const e=g.boss;c.s='o';c.t=0;c.kL=L;c.tr=0;/* 赤い所をよけた弾きは、この隙で試した事に入れない */c.wy='';e.op=e.opM=L?2.7:1;e.tip=L?1:0;if(L){g.shake=Math.max(g.shake,14);sfx('boom');parts(e.x,e.y+20,B[e.bi].col,22,380,8)}else e.stg=.5;sfx('lv');num(e.x,e.y-e.r-40,L?'ひっくり返った！':'よろけた！','#ffe45e',1.7);iai.draw(c)},
 tick(c,dt){const e=g.boss,p=P(),on=inp.on&&!p.dash;if(e.born>0)return;const h=p.hl||0;
  if(c.ph==='mi'){p.iai=0;p.hl=0;e.op=e.opM=9;if(!c.did&&c.t>1.5&&!p.dash){/* 指を置いたままの人にも、手本は見せる */p.ld=null;dash(e.x-p.x,e.y-p.y)}if(c.did&&c.t>1.9)iai.go(c,'ia');return iai.bars(c)}
  if(c.ph==='kr'){if(e.brk>0)e.brk=Math.max(.4,e.brk-dt);if(c.t>3.4)iai.go(c,c.free?'mi':'ma');return iai.bars(c)}
  // 指と刃のようす
  if(p.dash&&!c.ds){c.ds=p.dash;c.dh=0;c.tr=1;c.di=1}
  const miss=c.ds&&!p.dash&&!c.dh?c.ds:null;if(c.ds&&!p.dash)c.ds=null;
  const off=c.lit&&!p.iai&&!p.dash&&!c.ds&&!miss,sht=c.hold>.1&&!inp.on&&!p.dash&&!c.ds&&!miss&&!c.lit;if(p.iai)c.lit=1;else if(!p.dash)c.lit=0;c.hold=on?Math.max(c.hold,h):0;
  if(c.ph==='ia'){if(c.di&&inp.on&&!p.dash&&!p.leap&&!p.buf)iai.re(c);if(p.iai)c.ng='';if(!(e.brk>0))e.op=e.opM=9;if(miss){iai.say(c,miss.ia?'muki':'hay');lost(c)}else if(off){iai.say(c,'hana')}else if(sht)iai.say(c,'mada');
   if(c.nt>0&&(c.nt-=dt)<=0){if(c.di&&!p.dash)iai.re(c);c.ng='';c.fl=0}iai.draw(c);return iai.bars(c)}
  if(c.ph!=='ma')return;
  if(c.s==='w'){if(c.kd==='A'&&!c.z&&c.t>.45){c.z=HB.zc(e,p.x,p.y,92,1.05,0,{});sfx('warn')}
   if((g.mkN||0)>c.m0){c.m0=g.mkN;c.pa=1;c.s='o';c.t=0;c.kL=1;c.tr=0;c.wy='';iai.draw(c)}/* 見切って、自分で隙を作った。長さは戦いのまま */
   else if(c.t>c.w&&!(c.hz>0))iai.open(c,c.kd==='S'?0:1);else if(miss&&!c.pa){if(c.kd!=='A')iai.say(c,'saki');else if(c.z&&!HB.inz(c.z,p.x,p.y,0)){c.yo=1;c.ng='';iai.draw(c)}/* 赤い所から出られた。ほめて、つぎの一手を言う */}}
  else if(c.s==='o'){if(e.brk>0)e.brk=Math.max(0,e.brk-dt);/* ふつうの一太刀だけで崩した時も、いつかは閉じる */else e.op=Math.max(0,e.op-dt);
   /* この隙で、さいごにした失敗をおぼえる（第18版）。向き・ため不足・指をはなした、を分ける。前は、長い隙で向きを外した人にも「短い隙は、ためずに」と言っていた */
   const w=c.ok?'':miss?'muki':c.kL&&off?'hana':c.kL&&sht?'mada':'';if(w){c.wy=w;iai.say(c,w)}else if(p.iai&&c.ng)c.ng='';
   if(!c.ok&&e.op<=0&&!(e.brk>0)&&!p.dash){/* 閉じた。失敗は、ここで1回だけ数える（何もしていなければ、数えない） */c.pa=0;c.s='r';c.t=0;const k=p.iai?c.kL?'kire':'oso':c.hold>.1?c.kL?'okure':'oso':c.wy||(c.tr?c.kL?'kire':'oso':'');iai.say(c,k||'mu');if(k)lost(c)}
   else if(c.ok&&c.t>.05){c.s='r';c.t=0}}
  else if(c.s==='r'){if(e.brk>0)e.brk=Math.max(.4,e.brk-dt);if(c.t>(c.ok?c.free?1.5:2.6:c.free?1.5:2.3)){const ok=c.ok;c.ok=0;c.pa=0;if(ok&&!c.free&&++c.rn>2)return KEI.end(1);iai.next(c)}}
  iai.draw(c);iai.bars(c)},
 say(c,k){c.ng=k;c.nt=1.5;iai.draw(c)},
 hurt(c,src){c.z=null;c.s='r';c.t=0;c.ok=0;iai.say(c,'ata');lost(c)},
 real:()=>1,
 // 戦いの計算が終わった所で、本当に減った分だけを受け取る
 dealt(c,e,dh,o){if(!o.mn||!g.ds)return;const d=g.ds;c.dh=1;c.hp0=e.hp+dh;c.br0=c.br1==null?B0:c.br1;const r={x:dh/c.U,ia:d.ia,brk:e.brk>0,op:e.op>0||e.brk>0};
  if(c.ph==='mi'){if(c.did)return;c.did=1;c.t=0;c.m=1;iai.draw(c)}
  else if(c.ph==='ia'){if(d.ia){c.r=r;c.ph='kr';c.t=0;won(c,'iai');flash(e);iai.draw(c)}else{iai.say(c,'hay');lost(c)}}
  else if(c.ph==='ma'){if(c.s==='o'&&r.op&&!c.ok){c.r=r;if(c.kL&&!d.ia){c.hits++;c.wy='mottai';iai.say(c,'nagai');return}c.ok=1;won(c,'iai');if(d.ia)flash(e);iai.draw(c)}else if(c.s!=='o'){if(c.s==='r'&&!c.ok&&c.t<.7){if(c.ng==='mu')iai.say(c,c.kL?'kire':'oso');lost(c)}else if(c.s==='w'){if(c.z&&g.zn.includes(c.z))return;/* 赤い所をよける弾きが、敵に当たっただけ。失敗ではない */c.s='r';c.t=.6;iai.say(c,'saki');lost(c)}}}},
 bars(c){const e=g.boss,b=e.brk>0?1:Math.min(1,e.br/100);bar(0,e.hp/e.max,c.hp0!=null?c.hp0/e.max:null);bar(1,b,c.hp0!=null?B0/100:null);c.br1=e.br},
 NG:{hay:['まだ早い。','刃が光るまで、指を動かさない'],hana:['離すと、光が消える。','指を付けたまま、敵へはじく'],mada:['もう少し、置いたまま。','刃が光るまで待つ'],muki:['向きが違う。','敵の方へ、はじく'],
  oso:['隙が、閉じた。','短い隙は、ためずにすぐ斬る'],kire:['おしい。隙が、閉じた。','刃が光ったら、すぐはじく'],okure:['ためるのが、遅かった。','倒れたら、すぐ指を置く'],mottai:['もったいない。','長い隙なら、ためて居合'],nagai:['いまのは、ふつうの一太刀。','長い隙なら、ためても間に合う'],mu:['隙が、閉じたぞ。','金色に光ったら、斬りこめ'],saki:['まだ、隙がない。','金色に光るまで待つ'],ata:['ためている間も、攻撃は来る。','赤い所を出てから、ためる']},
 draw(c){const p=P(),e=g.boss,G=[{k:'hp',n:'体力',m:c.m&&c.n0?(c.N-1)/c.N:null,t:'ふつう'},{k:'br',n:'崩し',m:c.m&&c.n0?Math.min(1,(B0+c.n0.b)/100):null,t:'ふつう'}],X=X1,
   sw=c.free?{k:'mode',l:[[0,'くらべる'],[1,'実戦']],f:v=>{c.mode=v;c.row=0;c.ok=0;iai.go(c,v?'ma':'mi')}}:null,O={g:G,sw};
  if(c.ph==='mi')return c.did?obi(c,['ふつうの一太刀は、ここまで。','この目盛りを、おぼえておけ'],{...O,te:'miru',skip:()=>iai.go(c,'ia'),btn:'次へ'}):obi(c,['金の隙に、重い一太刀を。','まずは、ふつうに斬ってみせる'],{...O,te:'miru',skip:()=>{c.did=1;iai.go(c,'ia')},btn:'とばす'});
  if(c.ph==='kr'){const r=c.r;return obi(c,[r.brk?'崩した！':'深く入ったぞ。',r.brk?'崩れた敵には、威力2倍':'金の隙に、居合を重ねろ'],{...O,te:'hika',c:'gold',skip:c.free?null:()=>iai.go(c,'ma'),btn:c.free?'':'次へ',res:`<b>ふつうの一太刀の、<em>${X(r.x)}倍</em></b><span>居合 ${X(iaX()*wf('iai'))}倍 × 金の隙 ${IAO}倍</span>`})}
  const tame=p.iai?'l':(p.hl||0)>.06&&inp.on?'h':'';
  if(c.ph==='ia'){if(c.ng)return obi(c,iai.NG[c.ng],{...O,te:c.ng==='hana'||c.ng==='muki'?'hika':'oku',c:'warn',btn:c.free?'':'おわる'});
   return obi(c,tame==='l'?['刃が光った。いまだ！','指を離さず、敵へはじく']:tame==='h'?['そのまま、待て。','金の光が、刀に集まる']:['今度は、ためて斬れ。','指を置いて、じっと待つ'],{...O,te:tame==='l'?'hika':tame==='h'?'tame':'oku',c:tame==='l'?'gold':'',btn:c.free?'':'おわる'})}
  const q=c.ng&&!c.ok?iai.NG[c.ng]:c.ok?c.r.ia?[c.r.brk?'崩した！':'よし、間に合った。',c.kL?'長い隙は、居合の出番だ':'短くても、光れば届く']:['よし。それでいい。','短い隙は、ためずに斬る']:c.s==='o'?tame==='l'?['いまだ！','指を離さず、敵へはじく']:c.kL?['倒れた。長い隙だ！','指を置いて、ためて居合']:['よろけただけだ。短い隙！','ためずに、すぐ斬れ']
    :c.kd==='A'?c.yo?['よし、出たな。','敵が倒れたら、ためて居合']:['攻撃が来るぞ。','赤い所を出てから、ためる']:c.free||c.rn?['隙を見ろ。','長いか、短いか']:['今度は、動く相手だ。','倒れたら長い隙。よろけたら短い隙'];
  obi(c,q,{...O,te:c.ng&&!c.ok?NT[c.ng]||'han':c.s==='o'&&!c.ok?tame==='l'?'hika':c.kL?tame?'tame':'oku':'kin':c.ok?'kin':'han',c:c.ok||tame==='l'?'gold':c.ng?'warn':c.s==='o'?'gold':'',btn:c.free?'':'おわる',sub:c.free?'':['長い隙','短い隙','攻撃のあと'][c.rn]})}};

/* ---------- 神速の見切り ---------- */
const spd=(k,c,f)=>({k:'slow',l:[[1,'ゆっくり'],[0,'本番']],f:v=>{c.slow=v;c.row=0;S[k]=v;save();f()}});
const jin={
 in(c){c.cy=CY();c.slow=S.kjs==null?1:S.kjs;c.free=1;c.nz=0;even()},
 set(c,s){if(s!=='a')return;const p=P();if(!g.boss){KEI.lay();g.boss.born=.05;c.U=dry({xm:xmN(),op:9}).d;c.W0=dry({mk:1,xm:xmM(0),op:2.7}).d}const e=g.boss;Object.assign(e,{hp:c.U*60,max:c.U*60,br:0,brk:0,op:0,tip:0,opb:1,act:null,stg:0,z:0});g.zn=[];g.call=null;g.ts=0;const I=p.iai,H=p.hl;hop(p,WW/2,WH/2+110);p.iai=I;p.hl=H;/* 置いた指は、そのまま生かす */e.x=clamp(p.x+rnd(-70,70),130,WW-130);e.y=p.y-255;c.s='w';c.t=0;c.ok='';c.r=null;c.ng='';c.fl=0;c.ds=null;c.m0=g.mkN||0;g.mkE=null;c.tr=0;
  c.sh=c.nz>1&&R()<.28?1:0;/* 短い予告も混ぜる（2回できてから）。これは、ふつうの見切りで正解 */jin.draw(c)},
 ai(c,e,dt){const p=P();if(c.s==='t'&&c.a&&e.act===c.a){const r=HB.mv.charge(e,c.a,dt,p);if(r){e.act=null;c.over=1;HB.soto()}}else if(!(e.op>0)&&Math.abs(p.x-e.x)>10)e.face=p.x<e.x?-1:1},
 tick(c,dt){const e=g.boss,p=P();if(!e||e.born>0)return;if(p.dash&&!c.ds){c.ds=p.dash;c.tr=1}else if(!p.dash)c.ds=null;if(p.iai)c.lit=1;
  if(c.s==='w'){if(c.t>(c.n||c.bad?.7:1.5)*(c.slow?.6:1)){c.a=e.act={k:'charge',N:1,t:0,n:0,...(c.sh?{c:1,N:2}:{})};c.over=0;c.s='t';c.t=0}}
  else if(c.s==='t'){if((g.mkN||0)>c.m0){c.m0=g.mkN;c.ok=g.mkIa?'jin':'mk';c.s='h';c.t=0;c.op=e.op;c.hit=0;c.gain=null;if(c.ok==='jin'||c.sh){c.nz++;won(c,'jin')}}else if(c.over){if(!c.ng)c.ng='yoke';c.s='r';c.t=0;if(c.tr||c.ng==='yoke'&&!c.hurt)lost(c)}}
  else if(c.s==='h'){if(e.brk>0)e.brk=Math.max(.3,e.brk-dt);else e.op=Math.max(0,e.op-dt);if(c.hit>1||c.t>1&&!(e.op>0)&&!(e.brk>0)&&!p.dash){c.s='r';c.t=0}}
  else if(c.s==='r'){if(c.t>(c.ok==='jin'?2.4:c.ok?2:1.9)*(c.slow?.5:1))KEI.set('a')}
  jin.draw(c)},
 hurt(c,src,w){if(c.s!=='t')return;c.ng=w;c.hurt=1},late(c){if(c.ng==='no')c.ng='oso'},
 real:()=>1,
 dealt(c,e,dh,o){if(!o.mn||!g.ds)return;if(g.ds.mk){c.gain=dh;c.hit=1}else if(c.s==='h'||c.s==='r'){if(c.hit===1&&c.s==='h')c.hit=2;flash(e)}},
 NG:{hay:['まだ早い。','刃が光っても、青くなるまで待つ'],muki:['逃げるな。','青くなったら、敵の方へはじく'],ren:['あわてるな。','指を置いたまま、青を待つ'],oso:['おしい。少し遅い。','青くなったら、すぐはじく'],no:['いま、青かった。','青くなったら、敵へはじく'],yoke:['よけたな。','よけずに、敵へ踏みこむ']},
 draw(c){const p=P(),b=c.s==='t'&&HB.mkNow(),lit=p.iai,h=inp.on&&(p.hl||0)>.04,O={sw:spd('kjs',c,()=>KEI.set('a')),sub:c.row?`続けて <b>${c.row}</b> 回`:'神速の見切り'};let q,t,k='',res='';
  if(c.ok==='jin'){const op=X1(c.op);q=c.s==='h'&&c.t>.5&&!(c.hit>1)?['金の隙だ。もう一太刀！','敵へ、はじけ']:['神速の見切り！',c.hit>1?'短い技には、見切りだけでいい':'待つ間に、刃を研いだな'];t='kin';k='gold';if(c.gain)res=`<b>斬り返しが <em>${X1(c.gain/c.W0)}倍</em> 重い</b><span>隙は ${op}秒（ふつうの見切りは ${X1(c.op-JOP[0])}秒）</span>`}
  else if(c.ok){q=c.sh?['それでいい。','短い技は、見切りだけで返す']:['見切れたぞ。','次は、赤のうちに溜めろ'];t='kin';k='gold'}
  else if(c.ng&&c.s==='r'){q=jin.NG[c.ng]||jin.NG.no;t=c.ng==='hay'?'akai':'aoi';k='warn'}
  else if(b){q=['青だ。踏みこめ！',lit?'指を離さず、矢印の先へはじく':'矢印の先へ、はじく'];t='aoi';k='blue'}
  else if(c.sh&&c.s==='t'){q=['これは、短い。','ためずに、青を待て'];t='akai'}
  else if(lit){q=['光った。だが、まだ待て。','足もとが青くなるまで'];t='akai';k='gold'}
  else if(h){q=['そのまま、待て。','刃が光るまで'];t='tame'}
  else{q=['待つ間に、刃を研げ。','赤のうちに、指を置く'];t='oku'}
  obi(c,q,{...O,te:t,c:k,res})}};

/* ---------- 見分け：見切る・逃げる ---------- */
const miw={
 in(c){c.cy=CY();c.slow=S.kms==null?1:S.kms;c.free=1;c.q=['charge','buki','oni'];even()},
 set(c,s){if(s!=='a')return;const p=P();if(!g.boss){KEI.lay();g.boss.born=.05;g.boss.ic=0}const e=g.boss;g.en=[e];Object.assign(e,{hp:1e12,max:1e12,br:0,brk:0,op:0,tip:0,opb:1,act:null,stg:0,z:0,ic:0});g.zn=[];g.wl=[];g.hz=[];g.call=null;hop(p,WW/2,WH/2+110);p.iai=p.hl=0;e.x=clamp(p.x+rnd(-60,60),130,WW-130);e.y=p.y-255;
  c.first=c.q.length?1:0;c.kd=c.q.length?c.q[0]:['charge','buki','oni','charge'][R()*4|0];c.s='w';c.t=0;c.ok='';c.ng='';c.fl=0;c.hu=0;c.m0=g.mkN||0;c.tr=0;c.ds=null;g.mkE=null;miw.draw(c)},
 ai(c,e,dt){const p=P();if(c.s==='t'&&c.a&&e.act===c.a){const r=HB.mv[c.a.k](e,c.a,dt,p);if(r){e.act=null;c.over=1;/* 本編の HB.open と同じ：技が終わったら金の隙。輪の中で受けきった人は、すぐ外へ出て斬りこめる（第17版。前は、のこる熱に当たって失敗になった） */e.op=e.opM=r.op||0;HB.soto()}}else if(!(e.op>0)&&Math.abs(p.x-e.x)>10)e.face=p.x<e.x?-1:1},
 // 鬼火の落とす火。撃った鬼火は、すぐ倒れている：主のいない火は、見切れない（戦いでも同じ：HB.mkT）
 oni(c){const p=P(),e=g.boss,o=spawnE(1,clamp(p.x+(R()<.5?-1:1)*120,90,WW-90),p.y-110);o.born=0;o.sh=0;c.oni=[];for(const [x,y] of [[0,0],[66,-34],[-60,40]]){zone(p.x+x,p.y+y,56,1.15,0,'#7fb8ff',{src:o});c.oni.push(g.zn[g.zn.length-1])}for(const z of c.oni)z.src=o;o.dead=1;g.fx.push({k:'puff',x:o.x,y:o.y,t:0,d:.4,c:'#7fb8ff'});num(o.x,o.y-30,'撃って、消えた','#bfe0ff',1.1);sfx('warn')},
 tick(c,dt){const e=g.boss,p=P();if(!e||e.born>0)return;if(c.s!=='t')e.op=Math.max(0,e.op-dt);if(p.dash&&!c.ds){c.ds=p.dash;c.tr=1}else if(!p.dash)c.ds=null;if(c.s==='t'&&inp.on)c.tr=1;
  if(c.s==='w'){if(c.t>(c.first?1.2:.7)*(c.slow?.6:1)){c.s='t';c.t=0;c.over=0;if(c.kd==='oni')miw.oni(c);else c.a=e.act={k:c.kd,N:1,t:0,n:0}}}
  else if(c.s==='t'){if(c.kd==='oni'&&!c.oni.some(z=>g.zn.includes(z)))c.over=1;if((g.mkN||0)>c.m0){c.m0=g.mkN;c.ok='mk';c.s='h';c.t=0}else if(c.over&&(!g.hz||!g.hz.length)){c.s='r';c.t=0;if(c.hu){if(c.tr)lost(c)/* 何もしなかった回は、わけだけ言って、失敗には数えない */}else c.ok=c.kd==='charge'?'yo':'ni';if(c.ok)miw.good(c)}}
  else if(c.s==='h'){if(c.t>.9){c.s='r';c.t=0;miw.good(c)}}
  else if(c.t>(c.ok?1.5:2.2)*(c.slow?.6:1))KEI.set('a');
  miw.draw(c)},
 good(c){won(c,'miw');if(c.q.length)c.q.shift();sfx('lv')},
 hurt(c,src,w){if(c.s!=='t'&&!(g.hz||[]).length)return;c.hu=1;c.ng=w},
 NG:{charge:['これは、見切れる。','青くなったら、敵へはじく'],buki:['この吹雪は、斬れぬ！','白い輪の中へ、走れ'],oni:['撃った主が、もういない。','しまの赤は青くならない。離れてよける']},
 draw(c){const O={sw:spd('kms',c,()=>KEI.set('a')),sub:c.row?`続けて <b>${c.row}</b> 回`:'見分けの稽古'},b=c.s==='t'&&HB.mkNow();let q,t,k='';
  if(c.ok){q=c.ok==='mk'?['見切った！','青くなる攻撃は、踏みこめ']:c.ok==='yo'?['よけたな。','青くなったら、見切ることもできる']:c.kd==='buki'?['それでいい。','吹雪は、白い輪でしのぐ']:['それでいい。','しまの赤は、離れる'];t=c.ok==='mk'?'kin':c.kd==='oni'?'sima':'nige';k='gold'}
  else if(c.s==='r'){q=miw.NG[c.kd];t=c.kd==='charge'?'aoi':c.kd==='oni'?'sima':'nige';k='warn'}
  else if(c.s==='w'||!c.first){q=!c.first?['今度は、言わぬぞ。','踏みこむか、逃げるか。自分で決めろ']:c.kd==='charge'?['見切るか、逃げるか。','足もとの輪と、敵の技を見ろ']:['さあ、どちらだ。','しまの赤は、見切れない。逃げろ'];t='han'}
  else if(c.kd==='charge'){q=b?['青だ。踏みこめ！','敵へ、はじけ']:['赤い輪が、出た。','青くなるまで、待つ'];t=b?'aoi':'akai';k=b?'blue':''}
  else{q=c.kd==='buki'?['この吹雪は、斬れぬ！','白い輪の中へ、走れ！']:['火の主は、もういない。','しまの赤だ。離れろ！'];t=c.kd==='oni'?'sima':'nige';k='warn'}
  obi(c,q,{...O,te:t,c:k})}};
KEI.X.iai=iai;KEI.X.jin=jin;KEI.X.miw=miw;
Object.assign(KEI.T,{iai:{at:2,x:1},jin:{at:0,x:1},miw:{at:1,x:1}});
return{te,TE,im,ken,ya,ten,yubi,mv,obi,bar,hop,flash,even,dry,X1,xmN,xmI,xmM,lost,won,N,B0}})();
