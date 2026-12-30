/* ===== 師匠の稽古：技を、3つの場面の絵でおぼえて、その場で試す（第15版。オーナーの画面案「師匠の稽古・操作見本案」から）=====
   ・「稽古」の一覧にあった「○○を試す」「○○の稽古」「三連の稽古」（最大8行）は、ここに1つにまとめた
   ・絵と言葉は見本。本物の判定は keiko.js の KEI だけ（ここには、やさしい判定も、記録も作らない）
   ・数（威力・ためる長さ）は、戦いと同じ関数 iaX・bkX・iaT から出す。まだ会得していない技は、名前も絵も出さない
   ・色は戦いと同じ約束：赤＝待つ、青＝踏みこむ、金＝斬る、紫＝糸 */
const SHN=(()=>{
const GO='#ffd375',IC='#6bdcff',RD='#ff7b64',PU='#c49aff',X=n=>+n.toFixed(1);
/* k＝技／s＝一覧の短い名前／t＝役目／i＝敵の絵／g＝背景／c＝色／gl＝一覧の印／p＝場面 [札の名前, 師匠の言葉, する事, 印]／tip＝実戦のコツ */
const L=[
 {k:'dash',s:'疾走',n:'疾走斬り',t:'基本',i:'e0',g:0,c:IC,gl:'dash',p:[
  ['ねらう','敵を一直線にとらえろ。','一度で何体も斬れる道を探す。','aim'],
  ['はじく','まとめて、抜け！','列の向こうへ、すばやくはじく。','dash'],
  ['斬り抜ける','道が開いたぞ。','次の一手は、着いた先から。','many']],tip:()=>'斬った後の、立ち位置まで考えよう。'},
 {k:'dodge',s:'見切り',n:'見切り',t:'反撃',i:'b0',g:0,c:IC,gl:'blue',p:[
  ['赤で待つ','大技を、反撃の機会に。','足もとの輪が赤いうちは、指を休める。','red'],
  ['青で前へ','青だ。踏みこめ！','白い矢印の先へ、すばやくはじく。','blue'],
  ['金に追撃','敵が、すきを見せたぞ。','金の輪へ、もう一度はじく。','finish']],tip:()=>'吹雪には、青い輪が出ない。白い輪の中へ逃げこもう。'},
 {k:'spin',s:'旋風',n:'旋風',t:'一掃',i:'e3',g:1,c:PU,gl:'spin',p:[
  ['糸を探す','糸を断てば、まとめて斬れる。','紫の糸で結ばれた敵を見つける。','link'],
  ['円をかく','ひと息で、ぐるりと。','画面に、指で円をかく。','spin'],
  ['まとめ斬り','糸断ち！　七体まとめて。','囲まれた時こそ、旋風の出番だ。','burst']],tip:()=>'右下の「旋」のボタンからでも、同じ技を出せる。'},
 {k:'iai',s:'居合',n:'居合',t:'崩し',i:'b2',g:2,c:GO,gl:'iai',p:[
  ['金のすき','金のすきに、重い一太刀を。','敵が金に光ったら、指を置いて待つ。','hold'],
  ['ためて、はじく','刃が光った。いまだ！','指を離さず、そのまま敵へはじく。','shine'],
  ['斬り抜く','居合、一閃。',()=>`威力は${X(iaX()*wf('iai'))}倍。金のすきなら、主をくずしやすい。`,'iai']],tip:()=>'金のとげが長い時は、ためる間がある。短い時は、すぐ斬ろう。'},
 {k:'leap',s:'兜割り',n:'兜割り',t:'破壊',i:'e7',g:3,c:RD,gl:'break',p:[
  ['棘を探す','棘は、上から割れ。','赤い棘の敵には、刃が通らない。','thorns'],
  ['一度押す','ぽん、と一度。','はじかずに、画面を1回押す。','tap'],
  ['叩き割る','棘が砕けたぞ。','飛び散る棘が、まわりの敵も斬る。','break']],tip:()=>'右下の「兜」のボタンからでも、同じ技を出せる。'},
 {k:'back',s:'燕返し',n:'燕返し',t:'連撃',i:'e9',g:4,c:'#c2e5ff',gl:'double',p:[
  ['斬り抜ける','一度で倒せぬなら、二度だ。','まず、敵の向こうへはじく。','dash'],
  ['すぐ逆へ','抜けたら、すぐに返せ！','さっきと逆へ、すぐはじく。','back'],
  ['戻り斬り','返す刃で、もう一撃。',()=>`もどりの一撃は、威力${X(bkX()*wf('back'))}倍。`,'double']],tip:()=>'敵の列を往復すれば、同じ相手を二度斬れる。'},
 {k:'tri',s:'三連',n:'三連の稽古',t:'応用',i:'b5',g:5,c:IC,gl:'triple',p:[
  ['一つ目','狼は、三度来る。','青くなったら狼へ。次の青までは、待つ。','blue'],
  ['二、三つ目','一太刀ごとに、狼を見ろ。','狼のいる方へ、青くなるたびにはじく。','triple'],
  ['最後の一閃','三つ見切れば、あと一太刀。','もう一度、狼へはじく。','finish']],tip:()=>'連打では受けられない。「ゆっくり」から始めて、本番の速さへ。'},
 {k:'jin',s:'神速',n:'神速の見切り',t:'居合 × 見切り',i:'b0',g:0,c:GO,p:[
  ['赤でためる','待つ間に、刃をとげ。','指を置く。刃が光っても、青まで待つ。','hold'],
  ['青で前へ','青だ。いまこそ、踏みこめ！','指を離さず、白い矢印の先へはじく。','blue'],
  ['斬り返す','神速の見切り！','斬り返しが強くなり、敵のすきも長くなる。','iai']],tip:()=>'カイのまわりに金の点線が出たら、ためが間に合う。出ない技は、見切りだけでいい。'},
 {k:'miw',s:'見分け',n:'見切るか、よけるか',t:'判断',i:'b1',g:1,c:IC,p:[
  ['青は敵へ','青い二重の輪。踏みこめ！','赤いうちは待つ。青くなったら、敵へはじく。','blue'],
  ['白は中へ','この吹雪は、斬れぬ！','吹雪が来たら、白い輪の中へ走る。','run'],
  ['しまは外へ','しまの火は、斬れぬ。離れろ！','しまもようの赤からは、外へ出る。','out']],tip:()=>'しまもようは、残る床と、倒した敵の火。待っても、青くならない。'}];
const by=k=>L.find(x=>x.k===k),tx=v=>typeof v==='function'?v():v;
const path=(d,c,w=3,a='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}" ${a}/>`,
 cir=(x,y,r,c,w=2,f='none',a='')=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${f}" ${a}/>`,
 star=(x,y,r,c)=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${r/10})" d="M0 -12 L2 -2 10 0 2 2 0 12 -2 2 -10 0 -2 -2Z"/>`,CUT='class="cut" pathLength="1"';
// 技と場面の印
function icon(key,col,nav){const c=key==='red'?RD:key==='blue'?IC:col,p=(d,w=3)=>path(d,c,w),o=(x,y,r)=>cir(x,y,r,c),s=star(32,32,12,c),K={
 aim:()=>o(32,32,13)+p('M32 12v10M32 42v10M12 32h10M42 32h10'),dash:()=>p('M16 44 49 15 35 17 M49 15 45 29')+cir(15,44,4,'none',0,'#fff5de')+p('M14 37 34 20M26 42 37 32',1.5),
 many:()=>p('M11 47 51 14')+o(20,31,4)+o(30,24,4)+o(41,37,4),red:()=>o(32,32,18)+p('M27 26v12M37 26v12',4),
 blue:()=>o(21,40,12)+o(21,40,8)+path('M20 41 50 13 38 14M50 13 48 25','#fff7df'),finish:()=>star(31,32,17,GO)+cir(31,32,20,GO),
 link:()=>p('M12 38 24 22 39 40 52 23')+o(12,38,4)+o(52,23,4),spin:()=>p('M50 31A18 18 0 1 0 39 49M42 26 50 33 54 22')+p('M39 27a9 9 0 1 0-8 13'),
 burst:()=>s+p('M15 17 22 24 M41 41 49 49 M41 23 49 15 M17 49 24 41'),hold:()=>o(32,32,11)+cir(32,32,18,c,2,'none','stroke-dasharray="5 4"')+cir(32,32,4,'none',0,'#fff'),
 shine:()=>s+o(32,32,18)+p('M9 32H55',1),iai:()=>o(18,44,9)+p('M18 44Q45 31 52 13Q40 25 18 44',2)+star(44,24,9,'white'),
 out:()=>`<clipPath id="snO"><circle cx="22" cy="32" r="14"/></clipPath><g clip-path="url(#snO)">${path('M2 44 22 12M10 50 32 16M20 52 42 18',RD,3.5)}</g>`+cir(22,32,14,RD,2.5)+path('M36 32H58M49 23 59 32 49 41','#fff'),
 run:()=>cir(45,32,13,'#fff',2.5,'none','stroke-dasharray="6 4"')+path('M8 32H34M26 23 36 32 26 41','#fff'),thorns:()=>p('M10 39 17 21 25 39 32 16 40 39 48 21 54 39'),tap:()=>o(32,37,12)+p('M32 11V30M25 23 32 30 39 23'),
 break:()=>p('M32 10V40M21 30 32 41 43 30M11 42 23 49H41L53 42')+p('M17 20 21 26M47 20 43 26',1.5),back:()=>p('M47 17 16 46 30 44M16 46 19 32')+cir(47,17,4,'white',1,'white'),
 double:()=>p('M11 38 42 12 31 13M42 12 41 23M53 26 22 52 33 51M22 52 23 41'),triple:()=>p('M12 43 29 17M23 46 40 20M34 49 51 23')};
 return`<svg aria-hidden="true" viewBox="${nav?'0 0 64 64':'0 7 64 50'}">${nav?cir(32,32,29,c+'55',1,'#0b1320')+cir(32,32,26,c+'70',1,'none','stroke-dasharray="31 10"'):''}${K[key]?K[key]():`<text x="32" y="41" text-anchor="middle" font-size="25" fill="${c}">？</text>`}</svg>`}
const pic=(im,x,y,w,h=w,fl)=>`<image x="${fl?-x-w/2:x-w/2}" y="${y-h/2}" width="${w}" height="${h}" ${fl?'transform="scale(-1 1)"':''} href="art/${im}.webp"/>`;
// 1つの場面の絵
function scene(q,p){const k=q.k,is=(...a)=>a.includes(k),mw=k==='miw',mk=is('dodge','jin','tri')||mw&&!p,si=mw&&p===2,mark=mw?si?RD:p?'#e8f6ff':IC:mk?p===0&&k!=='tri'?RD:p===2?GO:IC:q.c,far=p===2&&is('dash','iai','jin')||p===1&&k==='back',hx=si?372:far?420:130,hy=si?212:far?122:225,boss=q.i[0]==='b',run=p===2||p===1&&is('dash','back','miw'),tw=k==='tri'&&p===1;
 let x=361,y=160,s=`<defs><linearGradient id="snB" x2=".9" y2=".8"><stop stop-color="#09121f" stop-opacity=".98"/><stop offset=".6" stop-color="#0d1626" stop-opacity=".69"/><stop offset="1" stop-color="#0e1623" stop-opacity=".81"/></linearGradient><radialGradient id="snS"><stop stop-color="${mark}" stop-opacity=".39"/><stop offset="1" stop-color="${mark}" stop-opacity="0"/></radialGradient><filter id="snG" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="530" height="386" fill="url(#snB)"/>${cir(364,161,199,'none',0,'url(#snS)')}`;
 for(let i=0;i<46;i++)s+=path(`M${i*203%531} ${i*i*41%315}l${i%5} -2`,mark+'82',1+i%2);
 const ring=(x,y,r,c,sp)=>{let a=cir(x,y,r,c+'45',9)+cir(x,y,r,c,2)+cir(x,y,r-5,c,1,'none','stroke-dasharray="7 13"');if(sp)for(let j=0;j<12;j++)a+=`<path transform="translate(${x} ${y}) rotate(${j*30})" d="M-5 -${r}L0 -${r+13} 5 -${r}Z" fill="${c}"/>`;return a};
 if(k==='spin'){const P=Array.from({length:7},(_,i)=>[x+95*Math.cos(i*.897),y+80*Math.sin(i*.897)]);if(p<2)s+=path('M'+P.join('L')+'Z',PU,4);P.forEach(([a,b])=>{s+=pic(q.i,a,b,65,65,1)+(p===2?star(a,b,17,'#fff'):'')});if(p)s+=path('M452 198A108 100 0 1 0 382 253M357 179a38 38 0 1 1 39 -37',PU,7,CUT)}
 else if(is('dash','back'))for(let j=0;j<3;j++)s+=pic(q.i,245+86*j,200-31*j,87,87,1);
 else{if(tw){x=386;y=186}if(k==='iai'||p===2&&mk)s+=ring(x,y,108,GO,1);const z=boss?207:137;if(!si)s+=pic(q.i,x,y,z,z,q.i!=='b2');if(k==='leap'&&p<2)s+=ring(x,y,70,RD,1)}
 // 見分け：吹雪の中の、白い輪（戦いと同じ、点線の白い輪）
 if(mw&&p===1){for(let i=0;i<34;i++){const a=i*83%530,b=i*i*29%300+18;if(Math.hypot(a-250,b-222)>62)s+=path(`M${a} ${b}l-16 9`,'#cfeeff',3)}s+=cir(250,222,52,'#fff',4,'#ffffff14','stroke-dasharray="13 9"')+path('M168 232L196 226M183 214 199 226 186 241','#fff',6,CUT)}
 // 見分け：しまもようの赤（戦いの HB.sima と同じ、斜めのしま）から、外へ。撃った鬼火は、もういない
 if(si){let l='';for(let i=0;i<9;i++)l+=path(`M${40+i*30} 322L${110+i*30} 122`,'#1e000c99',12)+path(`M${40+i*30} 322L${110+i*30} 122`,'#ffd6ce',4);s+=`<g opacity=".34">${pic('e1',446,96,104,104,1)}</g>`+cir(446,96,50,'#cfd8e8',2,'none','stroke-dasharray="3 9"')+`<clipPath id="snK"><ellipse cx="170" cy="222" rx="100" ry="80"/></clipPath><g clip-path="url(#snK)"><rect x="60" y="130" width="220" height="190" fill="#ff1830" fill-opacity=".42"/>${l}</g><ellipse cx="170" cy="222" rx="100" ry="80" fill="none" stroke="#ff3a44" stroke-width="5"/>`+path('M196 222L318 216M290 192 320 216 292 242','#0b1525',13)+path('M196 222L318 216M290 192 320 216 292 242','#fff',7,CUT)}
 // 三連：いくつ目かを、カイの上の印で
 if(k==='tri')for(let j=0;j<3;j++)s+=star(92+j*36,132,j<[1,3,3][p]?14:9,j<[1,3,3][p]?(p===2?GO:IC):'#ffffff40');
 if(mk&&p<2)s+=ring(130,217,63,mark)+cir(130,217,58,mark,3);
 if(k==='iai'&&!p)s+=cir(134,233,62,GO,2,'none','stroke-dasharray="11 6"');
 if(p<2&&!is('leap','spin')&&!(mw&&p)&&(!is('dodge','jin','iai')||p)){const d=k==='back'&&p?'M384 161L223 213M243 191 223 213 256 217':tw?'M190 212L306 200M276 188 306 200 280 219':'M185 210L276 178M245 175 276 178 254 199';s+=path(d,'#0b1525',9)+path(d,'#fff6df',4,CUT)}
 if(k==='leap'&&p===1)s+=path('M361 37 V110 M341 86 361 110 381 86','#ffffed',6);
 s+=pic(run?'h3':'h0',hx,hy,run?152:123,133,far&&p===1);
 if(k==='iai'&&p===1||k==='jin'&&p<2)s+=path('M152 233 212 178',GO,15,'filter="url(#snG)"')+path('M152 233 212 178','#fffbe0',4)+star(202,187,29,GO)+star(202,187,16,'white');
 if(p===2&&!mw){const d={leap:'M350 24 361 225',spin:'M249 219 489 103',back:'M463 110Q284 200 115 226M102 203Q272 183 445 107'}[k]||'M109 244Q335 211 490 61';s+=path(d,mark,23,'filter="url(#snG)"')+path(d,mark,12,CUT)+path(d,'white',4,CUT)+star(360,159,36,'white');for(let j=0;j<13;j++){const a=j/13*6.28,u=Math.cos(a),v=Math.sin(a);s+=path(`M${360+u*29} ${159+v*29}l${u*(38+j%4*14)} ${v*(38+j%4*14)}`,mark,2)}}
 return s}
// 3つの場面の役目。どの技も「いつ使う → どう動かす → 何が起こる」（三連と見分けは、順番）
const KM=k=>k==='tri'||k==='miw'?['壱','弐','参']:['いつ','どう','結果'];
/* 小さい見本（会得の窓）：同じ3つの絵を、1回だけ順に見せる。札を押すと、その絵を何度でも見直せる */
function koma(o,k){const q=by(k);let i=0,t=0;o.className='km3';o.style.setProperty('--ink',q.c);o.innerHTML=`<div class="kmv"><div class="sng" style="background-image:url(art/g${q.g}.webp)"></div><svg class="sns" viewBox="0 0 530 386" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><p></p></div><div class="kmt">${['いつ使う','どう動かす','何が起こる'].map(n=>`<button>${n}</button>`).join('')}</div>`;
 const B=[...o.querySelectorAll('.kmt button')],p=()=>{o.querySelector('.sns').innerHTML=scene(q,i);o.querySelector('p').innerHTML=KEI.wr(tx(q.p[i][i===1?2:1]));B.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))},f=()=>{t=0;if(!o.isConnected||o.offsetParent===null)return;i++;p();if(i<2)t=setTimeout(f,2100)};
 B.forEach((b,j)=>b.onclick=e=>{e.stopPropagation();sfx('ui');clearTimeout(t);i=j;p()});p();t=setTimeout(f,2100)}
let q=null,step=0,tm=0,hd=null;const im={};
const $s=x=>$('#shn '+x),open_=k=>k==='jin'?!!(S.waza.dodge&&S.waza.iai):k==='miw'?!!S.waza.dodge:k==='tri'?KEI.met():!!S.waza[k],
 done=k=>!!(S.kei||{})[k],UP={jin:'iai',miw:'dodge'},/* 応用の2つは、もとの技の画面の右下から */
 no=k=>{if(k==='tri')return'狼の「三連の一閃」に出会うと、ひらく。';const w=WAZA.find(w=>w.k===k);return(unlocked(w.at)?B[w.at].n:'まだ見ぬ主')+'を倒すと、会得できる。'};
function stop(){clearTimeout(tm);tm=0;if(hd){clearTimeout(hd.t);hd=null}const b=$s('.snp');if(b)b.innerHTML='<i></i>お手本'}
function paint(){const s=q.p[step],o=$('#shn'),can=KEI.can(q.k),B1=(S.keb||{})[q.k]||0;o.style.setProperty('--ink',q.c);o.dataset.k=q.k;
 $s('.snh small').textContent=q.t+(B1>1?`　続けて${B1}回`:'');$s('.snh h3').textContent=q.n;$s('.snv').innerHTML=KEI.wr(tx(s[1]));$s('.snu').innerHTML=KEI.wr(tx(s[2]));
 $s('.sng').style.backgroundImage=`url(art/g${q.g}.webp)`;$s('.sns').innerHTML=scene(q,step);
 // いちばん大きいボタン：はじめての技は、3つの場面を順に見て「やってみる」。一度できた技は、いつでも「稽古する」
 const nx=$s('.snn'),go=can&&(done(q.k)||step>1);nx.dataset.go=go?1:'';nx.textContent=go?done(q.k)?'稽古する':'やってみる':step<2?q.p[step+1][0]:'もう一度';nx.classList.toggle('ar',!go&&step<2);
 $s('.snt').innerHTML=`<p><b>実戦のコツ</b>${KEI.wr(q.tip())}</p>${q.k==='iai'&&open_('jin')?'<button data-to="jin">神速の見切り</button>':q.k==='jin'?'<button data-to="iai">居合にもどる</button>':q.k==='dodge'?'<button data-to="miw">よける技の見分け</button>':q.k==='miw'?'<button data-to="dodge">見切りにもどる</button>':''}`;
 const t=$s('.snt [data-to]');if(t)KG.tap(t,()=>{sfx('ui');pick(t.dataset.to)});
 for(const b of o.querySelectorAll('.snl button'))b.setAttribute('aria-pressed',b.dataset.k===(UP[q.k]||q.k));
 [...o.querySelectorAll('.snc button')].forEach((b,i)=>{b.setAttribute('aria-pressed',i===step);b.innerHTML=`<i>${KM(q.k)[i]}</i>${icon(q.p[i][3],q.c)}<span>${q.p[i][0]}</span>`})}
function pick(k,i=0){stop();q=by(k);step=i;SHN.k=k;if(k==='jin')OKU.sn=1;for(const n of[q.i,'h0','h3','g'+q.g])if(!im[n]){im[n]=new Image();im[n].src=`art/${n}.webp`}paint()}
const close=()=>{stop();$('#shn').hidden=true;delete document.body.dataset.shn};
// 本物の稽古へ。終わったら、同じ技の所へもどる（まだできていなければ、すぐ「やってみる」を押せる場面へ）
function go(){const k=q.k;close();const f=()=>{home();SHN.open(k,done(k)?0:2)};k==='tri'?KEI.run('tri',f,1,{back:'もどる'}):KEI.run(k,f,done(k)?1:0)}
// 居合だけは、絵の中で「指を置く → 光る → はじく」を試せる。待つ長さは、戦いと同じ
function hold(o){o.onpointerdown=e=>{if(q.k!=='iai'||!e.isPrimary)return;pick('iai');try{o.setPointerCapture(e.pointerId)}catch(_){}hd={x:e.clientX,y:e.clientY,t:setTimeout(()=>{if(hd){step=1;sfx('ice');paint()}},iaT()*1000)};$s('.snu').textContent='そのまま、刃が光るまで……'};
 const say=t=>{pick('iai');$s('.snu').innerHTML=KEI.wr(t)};
 o.onpointermove=e=>{if(!hd||!e.isPrimary)return;const x=e.clientX-hd.x,y=e.clientY-hd.y;if(Math.hypot(x,y)<(step?34:14))return;if(step===1&&x>15&&y<12){pick('iai',2);sfx('cut');return}say(step?'敵は、右上だ。もう一度。':'まだ早い。刃が光ってから、はじく。')};
 o.onpointerup=o.onpointercancel=e=>{if(!hd||!e.isPrimary)return;say(step?'指を離さずに、右上へはじく。':'指を置いたまま、光るまで待つ。')}}
return{L,k:'',by,scene,icon,tx,koma,ok:open_,
 // まだ1回も試していない技（応用と、はじめから使っている疾走は、数えない）
 yet:()=>L.filter(x=>!['dash','jin','miw','tri'].includes(x.k)&&open_(x.k)&&KEI.can(x.k)&&!(S.kei||{})[x.k]).map(x=>x.k),
 open(k,i=0){const y=SHN.yet(),o=$('#shn');k=k||(S.okd&&!OKU.sn&&OKU.lf()?'jin':'')||y[0]||(SHN.k&&open_(SHN.k)?SHN.k:S.waza.dodge?'dodge':'dash');document.body.dataset.shn=1;o.hidden=false;o.classList.toggle('calm',KG.calm());
  o.innerHTML=`<header><em>剣</em><h2>師匠の稽古</h2><button class="snx">もどる</button></header><nav class="snl" aria-label="技をえらぶ">${L.slice(0,7).map(x=>{const f=open_(x.k),ok=x.k==='iai'&&OKU.lf();return`<button data-k="${x.k}" class="${f?y.includes(x.k)||ok?'yet':'':'lk'}" aria-label="${f?x.n+(y.includes(x.k)?'（まだ試していない）':ok?'（奥伝を、まだ試していない）':''):'まだ会得していない技'}">${icon(f?x.gl:'',f?x.c:'#8d97a5',1)}<span>${f?x.s:'？？？'}</span></button>`}).join('')}</nav><div class="snw"><div class="sng"></div><svg class="sns" viewBox="0 0 530 386" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><div class="snh"><small></small><h3></h3></div><div class="snd" aria-live="polite"><p class="snv"></p><p class="snu"></p></div></div><div class="snc" role="group" aria-label="場面をえらぶ"><button></button><button></button><button></button></div><div class="sna"><button class="snp"></button><button class="snn"></button></div><div class="snt"></div>`;
  // 押し所は、ぜんぶ KG.tap（mamori.js）：強くはじいた直後の軽いタップを、ブラウザが click にしない事があるため
  KG.tap($s('.snx'),()=>{sfx('ui');close();SD.keiko()});
  o.querySelectorAll('.snl button').forEach(b=>KG.tap(b,()=>{sfx('ui');if(open_(b.dataset.k))return pick(b.dataset.k);stop();$s('.snt').innerHTML=`<p><b>まだ、ひみつの技</b>${KEI.wr(no(b.dataset.k))}</p>`}));
  o.querySelectorAll('.snc button').forEach((b,i)=>KG.tap(b,()=>{sfx('ui');pick(q.k,i)}));
  KG.tap($s('.snn'),()=>{if(o.hidden)return;sfx('ui');if($s('.snn').dataset.go)return go();pick(q.k,step<2?step+1:0)});
  KG.tap($s('.snp'),()=>{sfx('ui');if(tm)return stop();pick(q.k);$s('.snp').innerHTML='<i class="ps"></i>止める';const f=()=>{step++;paint();if(step>1)stop();else tm=setTimeout(f,1850)};tm=setTimeout(f,1850)});
  hold($s('.snw'));pick(k,i)},close}})();
/* ===== 奥伝への誘い（第17版）=====
   居合と見切りが両方そろった後の、最初の区切り（師匠の声と会得のあと・出陣の画面にもどった時）で、一度だけ、師匠が「神速の見切り」の稽古へ誘う。
   ・見るのは「両方を会得しているか」だけ。覚えた順番は見ない。前の版からの記録でも同じ
   ・もう稽古でできた人（S.kei.jin）・戦いで一度決めた人（S.jn）には、誘わない
   ・会得の札で「あとで」をえらんだ直後は、つづけて聞かない（OKU.sk。つぎの戦いのあとの区切りまで待つ）
   ・S.okd は、どちらかを押した時に付ける（札が出たまま閉じた時は、もう一度聞く）。「あとで」のあとは、稽古の一覧に「奥伝「神速」」と出し、師匠の稽古を開くと、はじめにそのページが出る */
const OKU={sk:-1,sn:0,
 lf:()=>KEI.can('jin')&&!(S.kei||{}).jin, // まだ試していない
 q:()=>!S.okd&&!S.jn&&OKU.lf()&&OKU.sk!==S.runs&&!YM.y()/* 合戦の仲間を狩りに来た途中は、じゃましない。狩りが終わってから */,
 show(cb){const o=$('#cut'),t0=performance.now();inp.on=false;
  o.innerHTML=`<div class="cbn wz oku"><div class="okt"><img src="art/m0.webp" alt="師匠"><p><span>ほう。${jw('居合も、見切りも覚えたか')}</span><span><b>では、その二つを</b><b>合わせたらどうなる？</b></span></p></div><small>奥伝</small><h2>神速の見切り</h2><div class="okk"></div><div class="row"><button class="pri" id="oky">試してみる</button><button id="okn">あとで</button></div><i>あとでも、「稽古」の「師匠の稽古」から試せる</i></div>`;
  o.className='wz';o.hidden=false;o.onclick=null;sfx('jingi');SHN.koma(o.querySelector('.okk'),'jin');
  const go=(id,f)=>KG.tap($(id),()=>{if(o.hidden||performance.now()-t0<600)return;o.hidden=true;S.okd=1;save();sfx('ui');f()});
  go('#oky',()=>KEI.go('jin',cb));go('#okn',()=>cb&&cb())}};
