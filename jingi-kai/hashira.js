'use strict';
/* 六柱の戦い（12/26 大型改修）
   この1つの約束で、どの主も読める：
   ・赤い所＝さわると傷つく　・金色に光る＝隙（傷2倍・気合がたまる）　・輪が青くなる＝いま踏みこめば「見切り」
   主ごとの問い：ゴウラ＝突進をかわして背を斬る／ヒョウガ＝氷の鎧と吹雪、柱のかげ／ライゴウ＝太鼓の糸を断つ
   グレン＝燃えている間は待つ／ヨミ＝灯→鎧の順にくずす／アマツ＝ぜんぶ
   神器の効き目は、火＝氷をとかす・氷＝炎を消す・雷＝つながりを伝う（どれも、無くても技で越えられる） */
const HASHIRA=1;
const HOT=.24,MKW=[.36,.36,.36,.32,.28,.28],MKC=.36,GUARD=.42,OPX2=2.6,IAO=1.35,JOP=[.6,.7],MOW=.85,ICI=[3,5],BKO=[1.9,2.6,20]; // ICI:溜めた一太刀が氷の鎧を割る数（ふだん／隙。鎧は8、弾くだけの一太刀は1／2） BKO:吹雪のあとの息切れの秒（ふだん／白い輪の中でしのいだ時）と、しのいだ時の崩し。吹雪は見切れないので、見切りの崩し30の代わり MKW:見切れる時間（危険度ごと。人が「青くなった」と見てから弾いて間に合う長さ。3から短くなる） MKC:前の疾走からこれだけ間があいていること（連打では出ない） GUARD:隙でない時の傷 OPX2:隙の時の傷 IAO:隙に居合を入れた時に、さらに増える分（稽古の言葉も、この数を読む） JOP:神速の見切りで、隙が長くなる秒（突進を返した時・ほか）
const MKX={hay:'早い！　青くなるまで待て',ren:'連打では出ない。ひと呼吸 待て',muki:'敵の方へ はじけ！',oso:'遅い！　青くなったら、すぐ'};
/* f の中で起きた事（あとから出る爆発・飛ぶ物もふくむ）に、「何で起きたか」の札をつける。by＝'j:homura'（神器）・'c:kageen'（合体技）・'w:leap'（技） */
function byRun(by,f,q){const G=g,o=G.by,oq=G.bq,n=G.later.length,m=G.ps.length,Q=q||MZ.sq();/* 何回めの発動か。あとから出る爆発・飛ぶ物にも付く（初めての目覚めが、その1回の戦果だけを数えるため） */G.by=by;G.bq=Q;try{return f()}finally{G.by=o;G.bq=oq;for(let i=n;i<G.later.length;i++)if(!G.later[i].by){G.later[i].by=by;G.later[i].bq=Q}for(let i=m;i<G.ps.length;i++)if(!G.ps[i].by){G.ps[i].by=by;G.ps[i].bq=Q}}}
const HB={
 on:e=>!!e&&!!e.hs,
 /* ===== 何が決め手だったか =====
    その場面を起こした一撃の札だけをおぼえる（身につけているだけの神器は、入らない）。結果の画面の手がら（TG）と、師匠の試練の星が、これを見る
    k：ice 氷の鎧をこわした／chg 突進を止めた／moe 炎の構えを破った／cut 守りの糸を断った／line 雷の道を断った／arm 鎧を砕いた／seen 本体を見破った／frz 凍らせて止めた／wave 大波を止めた／yom 流れを読みきった／tri 三連を受けきった */
 did(k,by){(g.did=g.did||[]).push({k,by:by||'',nm:TG.tag(by),t:g.t});if(by&&by[0]==='w'&&g.boss)g.boss.na=0;if(g.sho)SIS.on(k,by)},
 BY:{erupt:'funka',aura:'hgoromo',arrow:'kara',soul:'tama',clone:'kage',ift:'koori',mirror:'kagami',spark:'raishin',moon:'kuro',dragon:'ryu',wave:'shio',shard:'setsu'},
 // その一撃は、何だったか。fx＝刃の色が効いた場面（氷をとかす・炎を消す・雷を伝える）
 who(o={},fx){if(g.by)return g.by;const d=o.mn&&g.ds,w=g.st.w;if(d){if(fx&&g.st.elm)return w&&w.j?'j:'+w.j:'e:'+g.st.elm;return d.tri?'w:tri':d.mk?'w:dodge':d.ia?'w:iai':d.bk?'w:back':w&&w.j?'j:'+w.j:'w:dash'}const j=HB.BY[g.tg||o.k];return j?'j:'+j:o.leap||o.cr?'w:leap':o.cut?'w:spin':fx&&g.st.elm&&(o.el==null||o.el===g.st.elm)&&w&&w.j?'j:'+w.j:''},
 // 主の体力の倍率：隙に斬れば短く、隙でない所を斬りつづけると長い（前は、技を1つも見ないうちに倒れていた）
 hp:(a,d)=>(window.__HB||[2.4,3,2.5,3.4,1.9,4.5])[a]*(1-.065*(d-1)),
 can:()=>typeof g.area==='number'&&g.area<6&&!(g.om&&g.om.b)&&!g.pro&&!g.ev&&!g.fs&&!(g.trial>0)&&(!g.esc||!!g.te||!!g.rd),
 init(e){if(!HB.can())return;e.hs=1;e.op=0;e.sq=0;e.cd=1.1;e.pa=0;g.wl=[];g.ki=0;const f=HB.in[e.bi];f&&f(e)},
 say(k,t){if(SIM||!g||g.itA||g.kei/* 稽古の中では使わない：本番ではじめて会う時のために、とっておく */)return;if((S.tips||{})[k])return;S.tips=Object.assign({},S.tips,{[k]:1});coach(t)}, // 見せた教えの印は S.tips（12/26：S.hq は秘宝の古い鍵で、混ざると秘宝の枠がこわれた）
 // 赤い円を置く。t は秒、f は体力の割合
 zc(e,x,y,r,t,f,o){const z={src:e,own:1,mv:e.act&&e.act.k,x:clamp(x,30,WW-30),y:clamp(y,60,WH-30),r,t,m:t,d:0,f,c:B[e.bi].col,...o};g.zn.push(z);return z},
 // 赤い線（時間がきたら、線の上が当たる）
 zl(e,x,y,x2,y2,w,t,f,o){const z={src:e,own:1,mv:e.act&&e.act.k,line:1,hl:1,x,y,x2,y2,w,t,m:t,d:0,f,c:B[e.bi].col,...o};g.zn.push(z);return z},
 in:{
  1:e=>{e.ic=HB.icN()},
  4:e=>{e.ar=1;HB.lamp(e)},
 },
 icN:()=>8,
 dg:()=>g.dg,
 /* 乱れ：危険度3から（門の試練では、それより下でも）、主の決め技の動きが変わる。硬くするのではなく、読み方が変わる
    ゴウラ＝走った道が割れる／ヒョウガ＝吹雪の安全な輪が動き、鎧が早く戻る／ライゴウ＝太鼓が回る／グレン＝火の輪が広がる／ヨミ＝光る灯からしか倒せない／アマツ＝一閃の返し刃 */
 md:()=>g.md||g.dg,
 ran:()=>!g.first&&(g.dg>2||!!g.abn),
 /* 危険度が上がるほど、隙が短い（硬くするのではなく、主が技を出す回数を増やす） */
 oq:()=>1-.09*Math.min(4,Math.max(0,HB.md()-1)),
 // 三連の一閃のさなか（とちゅうで、ほかのしくみに止められない）
 tri:e=>!!(e&&e.act&&e.act.k==='tri'),
 // 止められない技の、さなか（見切り・師匠の技でだけ、くずせる）
 sup:e=>!!(e&&e.act&&e.act.sup),
 hold:e=>HB.tri(e)||HB.sup(e)||g.han>g.t,
 // 見せ場がまだで、主が倒れない間か（師匠の試練・門の試練）
 stg:()=>g.sho?!SIS.free():g.kd?!KADO.free():false,
 stay:e=>g.sho?SIS.stay(e):KADO.stay(e),
 /* 振りほどく：神器で止められつづけて、しばらく技を出せていない主は、ひとつだけ「止められない技」を出す。傷はふつうに入る（無敵ではない）。
    強い神器を弱くせずに、見て・かわして・見切る場面を残すため。師匠の技で止められている間は、数えない（HB.did の w: ・見切り） */
 SG:[['charge',2],['buki'],['cross',3],['slam',2],['yami',4],['issen',2]],
 FR:[0,14,10,8,7,7],
 furi(e,dt){if(g.first||g.sho||g.kei||g.khH||e.born>0||e.km||HB.hold(e)||kmFl(e)){return}if(g.hanT>g.t){e.na=0;return}/* 三連を受けきって作った隙は、うばわない */e.na=(e.na||0)+dt;const H=e.p2?!e.fuH&&(e.nT||0)<3:HB.md()>2&&!e.fuG&&e.hp<e.max*.85&&!(e.nT>0);if(e.p2)e.fuH=1;else if(H)e.fuG=1;if(e.na<HB.FR[clamp(HB.md(),1,5)]&&!H||g.ts>0&&!H||e.act&&!(e.frz>0)&&e.act.lock)return;
  e.na=0;e.brk=e.op=e.frz=0;e.cz=e.tip=0;if(e.moe>0)return;const q=HB.SG[e.bi];g.zn=g.zn.filter(z=>!z.own||z.keep);e.act={k:q[0],N:q[1]||1,t:0,n:0,sup:1};(g.mvN=g.mvN||{})[q[0]]=(g.mvN[q[0]]||0)+1;g.fuN=(g.fuN||0)+1;if(SIM)return;sfx('warn');sfx('brk');g.shake=Math.max(g.shake,14);g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c:'#ff9a5a',z:230});if(H)return;g.call=null;call('振りほどいた！','#ff9a5a',1.1,'来るぞ')},
 /* fin＝技が、さいごまで終わった（途中で止めたのではない）。この時は、置いてある予告を片づけない：さいごの一撃は、この同じコマで当たりの処理に進む（第17版。前は、当たるより先に片づけていて、吹雪・跳びかかり・一閃のさいごの1回が、一度も当たっていなかった）
    見切り・崩し・凍結・糸断ちなどで止めた時（fin なし）は、のこりの予告も、足もとの熱も、ぜんぶ消す */
 // 大技が終わった時に、当たる所の外にいた人には、のこる熱も当てない。金の隙へ、すぐ斬りこめる。稽古（keiko2.js の miw）も、同じ物を通す
 soto(){for(const h of g.hz||[])if(!HB.inB(h.z))h.o=1},
 open(e,t,why,fin){if(e.dead||e.km||HB.tri(e)||HB.sup(e))return;const K=z=>!z.own||(fin||z.keep)&&!z.fol;if(!fin||!g.hz)g.hz=[];HB.soto();if(g.khH&&!KADO.free()||g.shH&&!SIS.free()){/* 倒せない間は、金色に光らせない（斬っても減らない隙は、うそになる） */e.act=null;e.cd=Math.min(e.cd,.45);g.zn=g.zn.filter(K);return}if(!g.first)t*=HB.oq();e.act=null;e.op=t;e.opM=t;g.zn=g.zn.filter(K);if(!SIM){sfx('lv');if(!g.call||g.call.d<.25)num(e.x,e.y-e.r-40,why||'隙！','#ffe45e',1.7)}HB.say('op','金色に光ったら、斬りこめ！')},
 // 気合：うまい立ち回りでたまり、力くらべを優勢から始められる
 /* 炎の増減は、ぜんぶここを通る。w＝わけ。負けた画面（KR.why）は、この記録だけを見て話す
      ともる：mk 見切り／iai 隙に居合（隙1回につき1つ）／melt 火や合体技で氷を溶かす・砕く／douse 炎の構えを消す／arm 鎧を砕く／cut 糸を断つ／blk 不壊で受け止める／cb 合体技が主に入る（7秒に1つ）
      消える：hurt 傷を受けるたびに1つ　使う：力くらべの始まりに、ぜんぶ */
 ki(n,w){if(!g.boss||!g.boss.hs)return;if(w==='hurt'&&g.triA)g.triA.h++;const o=g.ki||0;g.ki=clamp(o+n,0,3);const H=g.kiH=g.kiH||{up:{},n:0,x:0,xt:-99};
  if(g.ki>o){g.kiT=g.t;H.n+=g.ki-o;H.up[w]=(H.up[w]||0)+1;if(!SIM){const p=P();(g.kiF=g.kiF||[]).push({t:0,d:.42,i:g.ki-1,x:p.x,y:p.y-20});sfx('drop',2);HB.say('ki','炎がともるほど、大技を押し返しやすい')}}
  else if(g.ki<o){H.x+=o-g.ki;H.xt=g.t;if(!SIM){(g.kiF=g.kiF||[]).push({t:0,d:.6,i:o-1,out:1});tone(420,90,.28,.09,'triangle')}}},
 // いまの技で、炎をともせるか（まだ知らない技を、すすめない）
 kiCan:()=>has('dodge')||has('iai')||!!g&&!!g.st.cb.length,
 /* 雑魚の並び：地ごとに、いちばん気持ちのよい斬り方がちがう（2組に1組。のこりは、ばらばらに湧く）
    竹林＝一列（ひと振りで）　谷＝氷の柱のまわり（柱を割る）　砦＝糸の輪（旋）　炉＝溶けた床　玉座＝棘の護衛（兜）　門＝囲まれる（旋・突き抜けて燕返し） */
 squad(){let a=g.area;if(!HB.can()||g.om||g.first||g.q.length<6||(g.sqd=(g.sqd||0)+1)%2===0)return false;if(g.dg>2&&g.sqd%4===3){const L=[0,1,2,3,4,5].filter(i=>i!==g.area&&S.clear[i]&&(i!==2||has('spin'))&&(i!==4||has('leap')));if(L.length)a=L[(g.sqd>>2)%L.length]}const p=P(),q=R()*TAU,L=[],put=(x,y,t)=>{const e=spawnE(t==null?g.q.shift():t,clamp(x,MG,WW-MG),clamp(y,MG+40,WH-MG));L.push(e);return e},in_=(x,y)=>x>MG&&x<WW-MG&&y>MG+40&&y<WH-MG,
   far=(d)=>{let t=q;for(let i=0;i<12;i++){t=q+i*.52;const x=p.x+Math.cos(t)*d,y=p.y+Math.sin(t)*d;if(in_(x,y))return[x,y,t]}return[clamp(p.x+Math.cos(q)*d,MG,WW-MG),clamp(p.y+Math.sin(q)*d,MG+40,WH-MG),q]};
  if(a===0){const [,,t]=far(300),n=Math.min(7,g.q.length);for(let i=0;i<n;i++)put(p.x+Math.cos(t)*(125+i*37),p.y+Math.sin(t)*(125+i*37));HB.say('q0','一列だ。ひと振りで、斬りぬけ')}
  else if(a===1){const [x,y]=far(215);HB.pillar(x,y);for(let i=0,n=Math.min(7,g.q.length);i<n;i++)put(x+Math.cos(i/n*TAU)*62,y+Math.sin(i/n*TAU)*62);HB.say('q1','氷の柱を割れば、まわりも砕ける')}
  else if(a===2&&has('spin')){const id=g.lg=(g.lg||0)+1,n=Math.min(8,g.q.length);for(let i=0;i<n;i++){const e=put(p.x+Math.cos(q+i/n*TAU)*175,p.y+Math.sin(q+i/n*TAU)*175);if(e.t!==11){e.ln=id;e.sh=0}}}
  else if(a===3){const [x,y]=far(200),n=Math.min(7,g.q.length);let e;for(let i=0;i<n;i++)e=put(x+Math.cos(i/n*TAU)*70,y+Math.sin(i/n*TAU)*70);HB.pool(e,x,y);HB.say('q3','赤く溶けた床に、とどまるな')}
  else if(a===4&&has('leap')){const [x,y]=far(215),n=Math.min(7,g.q.length),b=put(x,y,10);b.th=1;b.sh=0;b.max=b.hp*=2.6;b.r*=1.3;b.s*=1.4;for(let i=0;i<n;i++)put(x+Math.cos(i/n*TAU)*74,y+Math.sin(i/n*TAU)*74)}
  else if(a===5){const n=Math.min(12,g.q.length);for(let i=0;i<n;i++)put(p.x+Math.cos(q+i/n*TAU)*200,p.y+Math.sin(q+i/n*TAU)*210);HB.say('q5','囲まれた！ 「旋」で払え')}
  else return false;
  for(const e of L)e.born=.45;return true},
 /* その主によく効く神器の技（data.js の EKI）か */
 TG:{erupt:'funka',aura:'hgoromo',arrow:'kara',soul:'tama',clone:'kage',ift:'koori',mirror:'kagami',spark:'raishin'},
 fit:(t,i)=>{const j=HB.TG[t];return !!j&&EKI[j].b.includes(i)&&!!g.st.pw[J[j].pw]},
 fitJ:(j,i)=>!!EKI[j]&&EKI[j].b.includes(i),
 /* 主に入る傷の倍率 */
 mul(e,o,el,mult){const d=g.ds,main=o.mn&&d,tg=g.tg||o.k||0;let k=1;if(HB.heavy(e,o,tg))return 1;if(e.act&&e.act.k==='kage'&&!e.act.fi&&(main||o.cr||o.cb||tg==='soul'||tg==='moon'||tg==='mirror'||tg==='arrow'||tg==='clone')){HB.seen(e,HB.who(o));return 1}
  if(o.cb&&g.kd===3&&e.ic>0){HB.melt(e,1,HB.who(o,1));return .4}if(o.cb)return e.ic>0||g.en.some(q=>q.tk===1&&!q.dead)?.4:e.ar?.6:e.brk>0?1:e.op>0?OPX2:.8; // 合体技の大技：守りの上からでも、すこし通る
  // 神器の技は、いちどに何発も主に当たると、だんだん軽くなる（1つ目の技はそのまま）
  if(!main&&!o.cut&&!o.cr&&!(tg==='clone')&&(o.ch||o.h||o.k)){if(g.t>(e.pnT||0)){e.pnT=g.t+.4;e.pnN=0}k*=Math.pow(.62,Math.min(6,e.pnN++))}
  const thru=tg==='clone'||tg==='moon'||tg==='soul'||tg==='aura'||o.k==='arrow';if(o.k==='arrow')k=P().still>.3?2:1;if(tg==='soul')k*=1.7;if(tg==='erupt')k*=1.5;if(!main&&HB.fit(tg,e.bi))k*=2.2;
  if(tg==='erupt'&&e.ar&&(e.erN=(e.erN||0)+1)>=2){e.erN=0;HB.arm(e,'j:funka');return 1}
  if(el===2&&e.act&&!HB.sup(e)&&(e.act.k==='charge'||e.act.k==='issen')&&(e.cz=(e.cz||0)+(main||o.k==='shard'?1:.5))>=2){e.cz=0;e.act=null;HB.did(e.bi===0?'chg':'frz',HB.who(o,1));g.zn=g.zn.filter(z=>!z.own||z.keep);sfx('ice');parts(e.x,e.y,'#dff6ff',30,360,9);HB.open(e,1.7,'凍って、止まった！')}
  if(e.ic>0){ // 氷の鎧：火なら、とける
   if(g.kd===3){HB.say('kd3','ふつうの刃では、割れない。「兜」で大噴火。見切りでも、ひびが入る');return .1}/* 息を吐いている間（氷の息・降る氷・吹雪）は、鎧の刃が開く。そこへ兜割りを落とすと、まるごと砕ける */if(o.cr&&HB.brth(e)){HB.melt(e,2,'w:leap');return 1.2}const n=el===1?(main?9:1.8):o.cr?4:main?d.ia?(e.op>0?ICI[1]:ICI[0]):(e.op>0?2:1):o.dash?.5:.12;e.ic-=n;/* 溜めた一太刀は、氷に深く入る（第17版。前は、溜めても、弾くだけの一太刀と同じ1つぶん） */if(main&&d.ia&&el!==1&&e.ic>0)HB.koto(e,'居合が、氷に食いこんだ！','#bff0ff','ice');if(o.cr&&e.ic>0&&!SIM){sfx('ice');num(e.x,e.y-e.r-44,'ひびが入った！','#bff0ff',1.5)}g.icH=(g.icH||0)+(main&&el!==1?1:0);
   if(!SIM&&(main||R()<.12)){num(e.x+rnd(-20,20),e.y-e.r-(el===1?72:20),el===1?'とける！':'氷','#9fdcff',el===1?1.4:1);if(el!==1&&g.icH===3)HB.say('ic','氷の鎧だ。斬り続ければ、割れる');if(el!==1&&g.icH>=6&&!hvJ('homura')&&!(g.icS)){g.icS=1;coach('火の神器なら、ひと太刀で溶けるのに…')}}
   if(e.ic<=0)HB.melt(e,el===1?1:0,HB.who(o,el===1));return .22}
  const dr=g.en.filter(q=>q.tk===1&&!q.dead);if(dr.length&&tg!=='moon'&&tg!=='soul'){k*=.14;if(!SIM){g.itT=g.t;if(R()<.08)num(e.x,e.y-e.r-20,'糸に守られている','#d9a0ff',1.4)}}
  if(e.moe>0){if(main&&d.rd&&e.moe<=MOW){HB.quell(e,HB.who(o));return 1}if(!thru&&!g.st.pw.aura)k*=.4;if(el===2){e.dz=(e.dz||0)+(main?2:tg==='ift'?1.6:.6);if(e.dz>=3){HB.douse(e,HB.who(o,1))}}}
  if(e.ar){if(o.cr&&!o.cut)return 1.2;if(o.cut)k*=.55;else if(!thru)k*=g.te&&HB.md()<2?.5:.16;/* 自由手合わせの危険度1だけ、鎧の上からも少し通る（影分身を見破る機会が無く、ここだけ危険度2より難しかった） */else k*=.7;if(!SIM&&R()<.12)num(e.x,e.y-e.r-20,'鎧','#ff8a7a',1)}
  const ch=e.chl>g.t?1.35:1; // 冷えてひびが入った炎帝は、もろい
  if(main&&d.ia)HB.te('ia',{o:e.brk>0?2:e.op>0?1:0});HB.kby(main?d.ia?d.mk?'jin':'iai':d.bk?'back':'':'');/* つぎの崩しが、何で起きたか（addBreak が読む） */
  if(e.brk>0)return k*ch; // 崩れ（2倍）は hurtE がかける
  if(e.op>0){k*=OPX2*ch;if(main){if(d.ia){k*=IAO;addBreak(e,34);if(!e.opb){e.opb=1;HB.ki(1,'iai')}wLab('隙に、居合！','#ffd85a')}else if(d.bk){k*=1.15;addBreak(e,8)}}}
  else{if(!thru)k*=GUARD;if(main&&d.bk)k*=1.3/([2,2.6,3.2,3.2][wl('back')]||2);if(e.act&&e.act.guard)k*=.6}
  return k},
 /* 不壊＝大技を、雪鏡＝小さな攻撃を、受け止めてはね返す */
 block(f,w,x,y){const st=g.st,p=P(),e=g.boss;if(!e||!e.hs||w==='km')return false;const big=(f||0)*HB.pow()>=.14,q=st.pw.guts&&big&&!(g.gdT>g.t)?1:st.pw.mirror&&!big&&!(g.gmT>g.t)?2:0;if(!q)return false;
  if(q===1)g.gdT=g.t+10;else g.gmT=g.t+7;p.inv=.8;g.hz=[];g.blN=(g.blN||0)+1;const c=q===1?'#ffd85a':'#bff0ff';g.shake=14;g.stop=Math.max(g.stop,.1);sfx(q===1?'forge':'ice');sfx('cut');g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.45,c,z:q===1?240:150});if(!SIM)num(p.x,p.y-60,q===1?'受け止めた！':'はね返した！',c,1.7);
  MZ.pw(q===1?'guts':'mirror',null,q===1?'大技を、受け止めた':'攻撃を、はね返した');if(q===1){HB.ki(1,'blk');addBreak(e,36);HB.open(e,2.4,'はね返した！')}else g.later.push({t:.05,f:()=>{if(!e.dead)hurtE(e,3.2*st.ak('mirror'),{el:2,nocrit:1})}});HB.cb('block',e);if(st.cx.shiro){g.gdT=Math.min(g.gdT||0,g.t+6);g.gmT=Math.min(g.gmT||0,g.t+4)}return true},
 /* 合体技の大技：師匠の技（燕返し・旋風・見切り・兜割り・居合・受け止め）が決まった時に出る。1つにつき2.5秒に1回 */
 cb(w,q){const st=g.st,T=g.cbT=g.cbT||{},p=P();for(const c of st.cb){if(c.w!==w||T[c.k]>g.t)continue;const b=g.boss&&!g.boss.dead&&g.boss.born<=0&&dist(g.boss,p)<620?g.boss:null,L=nl(p.x,p.y,420,12);if(!b&&!L.length)continue;T[c.k]=g.t+2.5;g.cbN=(g.cbN||0)+1;(g.cbC=g.cbC||{})[c.k]=(g.cbC[c.k]||0)+1;if(!g.dm&&!g.trial&&!g.rd&&!g.sho&&!(S.cbu||{})[c.k]){S.cbu=Object.assign({},S.cbu,{[c.k]:1});(g.cbF=g.cbF||[]).push(c.n);if(!SIM){g.stop=Math.max(g.stop,.09);g.slow=Math.max(g.slow,.4);g.flash=.4;sfx('jingi');call(c.n,'#ffd85a',1.5,'合体技　'+c.u)}}if(!SIM){wLab(c.n,'#ffd85a');g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.4,c:'#ffd85a',z:170})}byRun('c:'+c.k,()=>HB.CF[c.k](b,L,q));/* 合体技が主に入ると、炎がひとつともる（神器が強くて主が動けないと、見切る機会が無く、力くらべで負けていた） */if(b&&!(g.cbK>g.t)){g.cbK=g.t+7;HB.ki(1,'cb')}}},
 hitB:(e,v,el)=>{if(e&&!e.dead)hurtE(e,v,{el,nocrit:1,ch:1,ch2:1,cb:1,noult:1})},
 /* 合体技の飛び道具の絵（miyasu.js の waz）。傷が入る .1秒前に出て、傷と同じ時に着く。乱数は使わない */
 fly:(kd,t,i,Fe,o={})=>{if(!SIM)g.later.push({t:Math.max(0,t-.1),f:()=>{const e=Fe();if(!e||e.dead)return;const p=P(),d=.1+(o.d||.16),z=Math.min(20,e.r*.5)*(o.w||1),ox=((i*7)%5-2)/2*z,oy=((i*3)%5-2)/2*z,s=p.x<e.x?-1:1;g.fx.push({k:'waz',kd,n:i,s:i*1.7+.3,e,ox,oy,x:o.v?e.x+ox+s*o.v[0]:p.x+(o.x||0),y:o.v?e.y+oy+o.v[1]:p.y+(o.y||-20),vx:o.v?s*o.v[0]:0,vy:o.v?o.v[1]:0,x2:e.x+ox,y2:e.y+oy,t:0,d,h:.1/d,c:'#fff'})}})},
 CF:{
  kageen(b,L,D){const a=Math.atan2(D.y2-D.y,D.x2-D.x);for(const s of[-1,0,1]){const ox=-Math.sin(a)*70*s,oy=Math.cos(a)*70*s;for(let i=0;i<5;i++)g.later.push({t:.06+i*.05,f:()=>boom(D.x+(D.x2-D.x)*i/4+ox,D.y+(D.y2-D.y)*i/4+oy,66,2.6,'#c05aff',1,1)})}g.later.push({t:.2,f:()=>HB.hitB(b,6,1)})},
  funka2(b,L,e){const t=e&&!e.dead?e:b||L[0];if(!t)return;for(let i=0;i<3;i++)g.later.push({t:.1+i*.16,f:()=>{sfx('brk');g.shake=Math.max(g.shake,12);boom(t.x,t.y,150,i===2?4:2.4,'#ff5a1a',1,1);if(t===b&&!b.dead){HB.hitB(b,3,1);addBreak(b,9)}}})},
  hyogoku(b,L){for(const e of L)if(!e.boss)e.frz=Math.max(e.frz||0,2.4);sfx('ice');g.later.push({t:.35,f:()=>{for(const e of L)if(!e.dead&&!e.boss)hurtE(e,3.4,{el:2,nocrit:1,ch:1,ch2:1,dash:1})}});if(b){HB.hitB(b,4,2);if(b.hs&&!(b.op>0)&&!(b.brk>0)&&!b.km&&!(b.ic>0)&&!HB.hold(b)&&!(b.fzT>g.t)){b.fzT=g.t+9;b.act=null;HB.did('frz','c:hyogoku');g.zn=g.zn.filter(z=>!z.own||z.keep);HB.open(b,2,'凍って、止まった！')}}},
  raijin(b,L){const Q=[...(b?[b,b,b,b]:[]),...L.filter(e=>!e.boss)].slice(0,10);Q.forEach((e,i)=>g.later.push({t:.1+i*.05,f:()=>{if(e.dead)return;g.fx.push({k:'bolt',x:e.x+30,y:e.y-460,x2:e.x,y2:e.y,t:0,d:.26,c:'#ffe45e',s:R()*99,w:2.8});sfx('zap');if(e.boss)HB.hitB(e,1.9,3);else boom(e.x,e.y,72,4,'#ffe45e',3,1)}}))},
  ryuku(b,L){const p=P(),t=b||L[0],a=Math.atan2(t.y-p.y,t.x-p.x);for(let i=-2;i<3;i++)g.ps.push({k:'dragon',x:p.x,y:p.y-10,vx:Math.cos(a+i*.2)*640,vy:Math.sin(a+i*.2)*640,m:2.4,el:1,c:'#ffb03a',r:34,l:.9,pc:99,h:{}});if(b)g.later.push({t:.3,f:()=>{HB.hitB(b,8,1);g.shake=16}})},
  gesshoku(b,L,D){const p=P(),st=g.st;KF.moon(D,4,1.2);const h=st.HP*.05;p.hp=Math.min(st.HP,p.hp+h);if(!SIM)num(p.x,p.y-50,'+'+fmt(Math.round(h)),'#7dffb0',1.3);HB.hitB(b,5,0)},
  ryusei(b,L){for(let i=0;i<12;i++)g.later.push({t:.1+i*.05,f:()=>{const e=b&&!b.dead&&i%3===0?b:L[i%Math.max(1,L.length)];if(!e||e.dead)return;const X=e.x,Y=e.y;g.fx.push({k:'boom',x:X,y:Y,t:0,d:.3,c:'#ffe45e',z:80});sfx('hit');if(e.boss)HB.hitB(e,1.9,3);else boom(X,Y,74,2.6,'#ffe45e',3,1)}})},
  hyakki(b,L){for(let i=0;i<8;i++){const T=()=>b&&!b.dead?b:L[i%Math.max(1,L.length)];HB.fly('tama',.1+i*.06,i,T,{d:.24});g.later.push({t:.1+i*.06,f:()=>{const e=T();if(!e||e.dead)return;R()/* 乱数の順番は、前のまま */;if(e.boss)HB.hitB(e,1.1,1);else hurtE(e,3,{el:1,ch:1,ch2:1,nocrit:1})}})}},
  shiro(b,L){const p=P();sfx('ice');g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.4,c:'#bff0ff',z:220});for(const e of L)if(!e.boss)hurtE(e,3,{el:2,nocrit:1,ch:1,ch2:1});if(b&&!SIM){const a=Math.atan2(b.y-p.y,b.x-p.x),X=Math.cos(a)*62,Y=Math.sin(a)*62-24;g.fx.push({k:'waz',kd:'kagami',x:p.x+X,y:p.y+Y,t:0,d:.62,h:.5,c:'#fff'});for(let i=0;i<6;i++)HB.fly('hari',.06+i*.06,i,()=>b,{x:X,y:Y})}for(let i=0;i<6;i++)g.later.push({t:.06+i*.06,f:()=>{if(!b||b.dead)return;R();HB.hitB(b,1.6,2)}})},
  arashi(b,L){for(let i=0;i<14;i++){const T=()=>b&&!b.dead&&i%2?b:L[i%Math.max(1,L.length)];HB.fly('ya',i*.03,i,T,{v:[130,-300],d:.42,w:1.9});g.later.push({t:i*.03,f:()=>{const e=T();if(!e||e.dead)return;if(e.boss)HB.hitB(e,1.1,0);else hurtE(e,2.2,{nocrit:1,ch:1,ch2:1})}})}},
  soei(b,L,D){for(let i=0;i<6;i++)g.later.push({t:.1+i*.07,f:()=>{const p=P(),t=b&&!b.dead?b:L[i%Math.max(1,L.length)];if(!t)return;const a=i/6*TAU,x=t.x+Math.cos(a)*120,y=t.y+Math.sin(a)*120;g.fx.push({k:'slash',x,y,x2:t.x*2-x,y2:t.y*2-y,t:0,d:.22,c:'#c08bff',w:22});sfx('cut');if(t.boss)HB.hitB(t,1.5,0);for(const e of[...g.en])if(!e.dead&&!e.boss&&dist(e,t)<130)hurtE(e,1.6,{nocrit:1,ch:1,ch2:1,dash:1})}})},
  raiya(b,L){const Q=[...(b?[b,b,b,b,b]:[]),...L.filter(e=>!e.boss)].slice(0,12);Q.forEach((e,i)=>{HB.fly('rai',.12+i*.04,i,()=>e,{d:.24});g.later.push({t:.12+i*.04,f:()=>{if(e.dead)return;R();sfx('zap');if(e.boss)HB.hitB(e,1.7,3);else hurtE(e,3.4,{el:3,nocrit:1,ch:1,ch2:1})}})})}},
 brk(e,o,bv){const m=HB.md()>=4&&!(o.mn&&g.ds)?.3:1;/* 危険度4から：崩すのは、カイ自身の太刀と師匠の技（見切り・燕返し・居合・兜割り）。神器の技は傷だけ */return m*(e.op>0?Math.min(6,bv*.3):Math.min(1.6,bv*.1))},
 /* melN＝氷を壊した数（どんな方法でも）　melC＝そのうち、合体技で溶かした数（門の試練の星は、こちらだけを数える） */
 melt(e,f,by){g.melN=(g.melN||0)+1;if(by&&by.slice(0,2)==='c:')g.melC=(g.melC||0)+1;if(f===1)g.melF=(g.melF||0)+1;HB.did('ice',by);const cr=f===2;f=f===1;e.ic=0;e.icT=HB.ran()?(f?7.5:6.5):f?11:9;sfx('kori');g.shake=Math.max(g.shake,12);g.stop=Math.max(g.stop,.12);/* 鎧のかけら：付いていた所から、小さく飛びちる。火で溶けた時は、しずくになって落ちる（全画面の光や、長い止めは、使わない） */if(!SIM){const y=e.y-e.s*.18;for(let i=0;i<12;i++){const a=i/12*TAU+.2,c=Math.cos(a),s=Math.sin(a);g.fx.push({k:'kori',x:e.x+c*e.s*.42,y:y+s*e.s*.4,vx:c*(f?70:210),vy:s*(f?40:180)-(f?20:90),gy:f?420:560,a,r:(i%2?1:-1)*(f?2:7),t:-(i%4)*.02,d:f?.75:.6,z:11+i%3*3,h:f})}}e.icM=g.t;e.icK=f?1:cr?2:0;g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.4,c:f?'#ff9a5a':'#bff0ff',z:170});call(f?'氷を溶かした！':cr?'氷を、打ち砕いた！':'氷が割れた！',f?'#ff9a5a':'#bff0ff',1.1,'いまだ、斬れ');if(f||cr)HB.ki(1,'melt');
  if(f)for(let i=0;i<10;i++)g.fx.push({k:'puff',x:e.x+rnd(-70,70),y:e.y+rnd(-90,30),vx:rnd(-20,20),vy:-rnd(60,150),t:-.04*i,d:.8,c:'#ffffff'});/* 湯気 */
  if(cr){g.shake=Math.max(g.shake,18);for(let i=0;i<12;i++){const a=i/12*TAU;g.ps.push({k:'shard',by:'w:leap',x:e.x+Math.cos(a)*(e.r+30),y:e.y+Math.sin(a)*(e.r+30),vx:Math.cos(a)*560,vy:Math.sin(a)*560,m:2,el:2,c:'#bff0ff',r:16,l:.5,pc:9,h:{}})}}
  HB.open(e,f?3.6:cr?3.4:2.6)},
 // 氷の竜が、息を吐いている間：氷の鎧の刃が、外へ開いている
 brth:e=>!!(e.act&&['fan','rain','buki'].includes(e.act.k)&&!(e.act.k!=='buki'&&!e.act.n)),
 /* 突進を、正面から止めた。巨体がひっくり返る。sm＝重い一撃（兜割り・大剣・足もとの噴火）で打ち破った */
 topple(e,by,t,sm){if(HB.sup(e)){if(by[0]!=='w'&&g.kd!==2)return false;e.act.sup=0}HB.did('chg',by);g.zn=g.zn.filter(z=>!z.own||z.keep);e.tip=1;g.shake=Math.max(g.shake,24);sfx('boom');sfx('brk');parts(e.x,e.y+20,B[e.bi].col,30,420,9);for(let i=0;i<2;i++)g.fx.push({k:'ring',x:e.x,y:e.y+e.r*.5,t:-.07*i,d:.5,c:'#ffd85a',z:190+i*70});if(sm){HB.ki(1,'stop');addBreak(e,34);g.flash=.4;g.stop=Math.max(g.stop,.1);g.call=null;call('突進を、打ち破った！','#ffd85a',1.2,'いまだ、斬れ')}HB.open(e,t,'ひっくり返った！');return true/* 本当に止めた時だけ */},
 heavy(e,o,tg){const a=e.act;if(e.bi!==0||g.first||!a||a.k!=='charge'||!(a.ph===2||a.ph===1&&a.lk)||g.smT>g.t)return false;if(!(o.cr||o.mn&&g.ds&&g.st.wt==='great'&&a.ph===2||tg==='erupt'||o.cb&&g.by==='c:funka2'))return false;g.smT=g.t+7;HB.topple(e,HB.who(o),2.4,1);return true},
 // 炎の構えの、燃えつきるまぎわ（MOW 秒）に斬りこむと、炎ごと斬りはらえる
 // その主に合った色の神器で破ったか（by は HB.who の印。着けているだけでは、合わない）
 hue:(by,...L)=>{const j=/^j:/.test(by||'')?by.slice(2):0,el=j?(JEL[j]||J[j]&&J[j].el):/^e:/.test(by||'')?+by.slice(2):0;return L.includes(el)?el:0},
 // 炎の主を、氷で急に冷やす：体にひびが入り、大きくくずれかける
 chill(e){parts(e.x,e.y,'#bfeaff',30,460,8);g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.6,c:'#8fe3ff',z:300});call('冷えて、ひびが入った！','#8fe3ff',1.2,'いまだ、斬れ');g.shake=Math.max(g.shake,22);e.chl=g.t+4.6;HB.open(e,3.9,' ');addBreak(e,38)},
 quell(e,by){g.moN=(g.moN||0)+1;HB.did('moe',by);e.moe=0;e.dz=0;g.zn=g.zn.filter(z=>!z.fol);g.shake=18;g.stop=Math.max(g.stop,.09);g.flash=.35;sfx('cut');sfx('brk');parts(e.x,e.y,'#ffb03a',44,560,9);g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c:'#ffb03a',z:260});call('炎を、斬りはらった！','#ffd85a',1.1,'いまだ、斬れ');HB.ki(1,'douse');if(HB.hue(by,2))return HB.chill(e);HB.open(e,3)},
 // 影分身：糸の先（灯が無ければ、足もとに影のある方）が本体。見破ると、鎧ごと消える
 seen(e,by){const a=e.act;HB.did('seen',by);for(const f of a.fk||[]){g.fx.push({k:'puff',x:f.x,y:f.y,t:0,d:.45,c:'#c08bff'});parts(f.x,f.y,'#8a4aff',14,260,7)}a.fk=[];if(e.ar){e.ar=0;e.arT=3.2}HB.ki(1,'arm');g.shake=18;g.stop=Math.max(g.stop,.1);g.flash=.35;sfx('brk');g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c:'#ffd85a',z:240});call('本体を、見破った！','#ffd85a',1.1,'いまだ、斬れ');HB.open(e,2.9)},
 kgF:e=>e.act&&e.act.k==='kage'&&e.act.fk||[],
 // 雷の道（十字の雷・太鼓の雷）を断つ：旋風なら、まとめて。斬撃なら、落ちる直前の線を横切って
 cutB(e,L,by,t){const S0=new Set(L);g.zn=g.zn.filter(z=>!S0.has(z));for(const z of L.slice(0,4))for(let i=1;i<6;i++)parts(z.x+(z.x2-z.x)*i/6,z.y+(z.y2-z.y)*i/6,'#ffe45e',3,220,6);sfx('zap');sfx('cut');g.shake=Math.max(g.shake,12);
  const X=L.some(z=>z.mv==='cross');if(!X||!e||e.dead||!e.act||e.act.k!=='cross'||e.act.ct){if(!SIM)num(P().x,P().y-64,'雷を、断った！','#ffe45e',1.4);return}e.act.ct=1;if(by&&by[0]==='w')e.act.sup=0;HB.did('line',by);HB.ki(1,'cut');call('雷の道を、断った！','#ffe45e',1,'いまだ、斬れ');HB.open(e,t)},
 cutS(p,by){const e=g.boss;if(!e||!e.hs)return;const L=g.zn.filter(z=>z.bt&&z.line&&z.t>0&&HB.segD(z,p.x,p.y)<150);if(L.length)HB.cutB(e,L,by,2)},
 segD(z,x,y){const dx=z.x2-z.x,dy=z.y2-z.y,l=Math.hypot(dx,dy)||1,f=clamp(((x-z.x)*dx+(y-z.y)*dy)/l,0,l);return Math.hypot(x-z.x-dx/l*f,y-z.y-dy/l*f)},
 cross2(a,b){const d=(p,q,x,y)=>(q.x-p.x)*(y-p.y)-(q.y-p.y)*(x-p.x),A0={x:a.x,y:a.y},A1={x:a.x2,y:a.y2},B0={x:b.x,y:b.y},B1={x:b.x2,y:b.y2};return d(A0,A1,b.x,b.y)*d(A0,A1,b.x2,b.y2)<0&&d(B0,B1,a.x,a.y)*d(B0,B1,a.x2,a.y2)<0},
 /* アマツ：見切り・ふところ・糸断ちを、傷を受けずに3種類つなぐと「流れを読みきった」。大きな隙になる */
 yom(k){const e=g.boss;if(!e||e.bi!==5||g.first)return 0;const o=g.yo=g.yo||{};o[k]=1;if(Object.keys(o).length<3)return 0;g.yoK=Object.keys(o);g.yo={};HB.did('yom','');addBreak(e,24);g.flash=.4;sfx('lv');return 1},
 yomC(){g.call=null;call('三つの技を、破った！','#ffd85a',1.3,'いまだ、斬れ')},
 /* 海神ワダツミの大波：氷なら凍る・雷なら水を伝う・旋風と兜割りなら割れる。まとめて止めると、腹が光る */
 nami(by,x,y,r,ic){const e=g.boss,a=e&&e.act;if(g.area!==6||!e||e.dead||!a||!/^tide/.test(a.k))return;const L=g.zn.filter(z=>z.own&&z.im==='x0'&&Math.hypot(z.x-x,z.y-y)<r+z.r*.6);if(!L.length)return;const S0=new Set(L);g.zn=g.zn.filter(z=>!S0.has(z));for(const z of L.slice(0,9)){parts(z.x,z.y,ic?'#dff6ff':'#5ac8ff',7,300,8);g.fx.push({k:'ring',x:z.x,y:z.y,t:0,d:.35,c:ic?'#bff0ff':'#5ac8ff',z:90})}sfx(ic?'ice':'cut');a.nb=(a.nb||0)+L.length;if(a.nb<4||g.nmT>g.t){if(!SIM)num(x,y-60,ic?'波が、凍った！':'波を、割った！','#bff0ff',1.4);return}HB.namiB(e,by,ic?'波が、凍りついた！':'大波を、割った！')},
 namiB(e,by,t){g.nmT=g.t+9;HB.did('wave',by);g.zn=g.zn.filter(z=>!z.own);e.act={k:'big',t:0};e.belly=2.1;e.stg=.5;g.shake=20;g.stop=Math.max(g.stop,.1);g.flash=.35;sfx('brk');sfx('warn');addBreak(e,16);g.call=null;call(t,'#bff0ff',1.2,'光る腹へ、はじけ')},
 douse(e,by){g.moN=(g.moN||0)+1;HB.did('moe',by);e.moe=0;e.dz=0;g.zn=g.zn.filter(z=>!z.fol);sfx('ice');g.shake=16;parts(e.x,e.y,'#dff6ff',36,420,9);call('炎を消した！','#8fe3ff',1.1,'いまだ、斬れ');HB.ki(1,'douse');if(HB.hue(by,2))return HB.chill(e);HB.open(e,3.2)},
 // 兜割りが鎧に入った
 arm(e,by){g.arN=(g.arN||0)+1;HB.did('arm',by||'w:leap');e.ar=0;parts(e.x,e.y,'#ff8a5a',40,480,10);const l=g.en.find(q=>q.lamp&&!q.dead);HB.ki(1,'arm');if(l){e.arT=1.5;call('鎧砕き！','#ff8a5a',1);num(l.x,l.y-l.r-30,'灯が、鎧を戻す','#c08bff',1.4);HB.say('lamp','紫の灯が、鎧を戻す。灯から倒せ')}else{e.arT=11;call('鎧砕き！','#ff8a5a',1.2,'いまだ、斬れ');addBreak(e,30);HB.open(e,3.2)}},
 lamp(e){const n=e.p2&&HB.md()>1||HB.ran()?2:1;for(let i=0;i<n;i++){const a=R()*TAU,l=spawnE(1,clamp(e.x+Math.cos(a)*200,90,WW-90),clamp(e.y+Math.sin(a)*200,150,WH-110));l.lamp=1;l.sh=0;l.max=l.hp=eHP(g.lv)*5;l.s*=1.25;l.r*=1.15;l.la=a+i*Math.PI;l.dk=HB.ran()&&i>0?1:0}if(HB.ran())HB.say('rn4','光っている灯から、倒せ')
  for(let i=g.en.filter(q=>q.gr&&!q.dead).length;i<2;i++){const q=spawnE(10,clamp(e.x+(i?130:-130),90,WW-90),clamp(e.y+70,150,WH-110));q.gr=1;q.sh=0;q.max=q.hp=eHP(g.lv)*7}},
 // 真の姿になった時
 p2(e){e.op=0;e.act=null;e.moe=0;e.sq=0;g.zn=g.zn.filter(z=>!z.own);g.wl=[];e.kmT=.35;if(e.bi===1)e.ic=HB.icN();if((e.bi===5||HB.md()>=5)&&has('leap'))e.ar=1;if(e.bi===4){e.ar=1;HB.lamp(e)}for(const q of g.en)if(q.tk)q.dead=1},
 /* ===== 見切りの受付 =====
    青い輪を出す・弾いた時に決める・早い遅いを教える、の3つは、かならず下の同じ計算を使う（表示と判定がずれないように） */
 mkWv:(md,dg,d2)=>MKW[clamp(md,0,5)]*(dg?1.25:1)*(d2?1.3:1),
 mkW:()=>g.kei&&g.kei.W||HB.mkWv(HB.md(),wl('dodge'),g.st.pw.dash2), // 三連の稽古は、いま挑んでいる戦いと同じ長さ（keiko.js）
 // いま、見切りを受け付けるか（前の疾走からの間・動きの途中・見切った直後）。居合の構えからなら、間はいらない
 // 三連の一閃だけは、危険度が高くても、危険度1と同じ長さだけ青くともる（ほかの技は、そのまま）
 mkX:z=>z&&z.tri?Math.max(0,MKW[0]-HB.mkW()):0,
 mkRest:()=>{const p=P();return p.iai?0:Math.max(0,MKC-(g.t-(p.dt0==null?-9:p.dt0)))},
/* --- 戦いの字（傷の数字・技の名前・知らせ）を描く（第7版） ---
    大事な順：カイ → 攻撃の予告 → 見切りの合図 → 会心・合体技・受けた傷 → ふつうの傷。
    ここは「描く時」だけ。数字の入れ方・寿命・乱数は変えない（変えると、師匠の試練が「だれでも同じ戦い」でなくなる）
      ふつうの傷：小さく、早く消える。近くの雑魚の分は1つの数にまとめる。カイと予告の上では、うすくする
      会心・受けた傷：前のまま。カイの体の上には出さない（上へずらす）
      言葉（技の名前・レベル）：カイと、まだ落ちていない赤い円をよけて置く。あいた所が無ければ、体力の帯の下に小さく出す */
 /* いま当たった敵（0.3秒前までに光った体）の場所。技の名前とまん中の大きな字は、ここをよけて置く（第16版。前は「兜割り」「棘砕き！」が、砕いた敵とひるみの上に出ていた）。描く時だけ・乱数なし */
 atari(){let H=HB.atH;if(!H||HB.atG!==g){H=HB.atH=new Map;HB.atG=g}for(const e of g.en)if(e.fl>0)H.set(e,g.t);if(g.boss&&g.boss.fl>0)H.set(g.boss,g.t);for(const [e,t] of H)if(g.t-t>.3||t>g.t)H.delete(e);return H},
 nums(mkb){cx.textAlign='center';cx.lineJoin='round';const p=P(),PL=[],hz=g.hs&&g.state==='play'&&g.hs.t<.24,L0=g.cam.x-VW/2,T0=g.cam.y-VH/2,CR='#ffe45e',Z=g.zn.filter(z=>z.t>0&&z.r<=150),
   hit=(x,y,w,h,X,Y,r)=>{const a=Math.max(x-w,Math.min(X,x+w))-X,b=Math.max(y-h*.8,Math.min(Y,y))-Y;return a*a+b*b<r*r},kai=(x,y,w,h,r=30)=>hit(x,y,w,h,p.x,p.y-12,r),zn=(x,y,w,h)=>Z.some(z=>hit(x,y,w,h,z.x,z.y,z.r*.85)),
   bt=(x,y,w,z)=>(HB.bt||[]).some(r=>x+w-6>L0+r[0]&&x-w+6<L0+r[2]&&y>T0+r[1]&&y-z*.8<T0+r[3]),
   pl=(x,y,w,z)=>PL.some(q=>Math.abs(q[0]-x)<q[1]+w-10&&Math.abs(q[2]-q[3]*.36-y+z*.36)<(q[3]+z)*.4);let M=null;if(g.mz&&g.mzB)PL.push([L0+g.mzB[0]/2,g.mzB[0]/2,T0+MZ.y()+g.mzB[1],g.mzB[1]*1.36]);/* 初めての目覚めの帯の上には、大きな数字を重ねない（第9版） */if(HB.wvR&&!g.boss){const[a,b,c,d]=HB.wvR,h=(d-b)*1.1;PL.push([L0+(a+c)/2,(c-a)/2+4,T0+(b+d)/2+h*.36,h])}/* 「一の陣 残り◯」の場所（第11版） */if(HB.cbR&&g.combo>2){const[a,b,c,d]=HB.cbR,h=(d-b)*1.1;PL.push([L0+(a+c)/2,(c-a)/2+6,T0+(b+d)/2+h*.36,h])}/* 右上の「◯連斬」の場所（第10版） */
   /* 第10版：まん中の大きな字・着弾した所の神器の名前・画面の端の矢じりの場所も、先に取っておく。言葉 → 受けた傷 → 会心 → ふつうの傷 の順に場所を決める（ふつうの傷の数字が、大事な字をよける） */
   for(const b of [g.call&&g.call.bx,...(g.mzL||[]).map(m=>m.bx),g.egB])if(b&&g.t-b[4]<.1)PL.push([L0+b[0],b[1],T0+b[2],b[3]]);
   if(g.hs&&g.hs.bx&&g.hs.w!=='km'&&g.state==='play')PL.push([g.hs.bx[0],g.hs.bx[1],g.hs.bx[2]+14,38]);/* 失敗の直し方の赤い札には、数字を重ねない */const rk=n=>n.hu?1:n.lab||n.wd||typeof n.v==='string'&&/[^0-9.,万億兆京+-]/.test(n.v)?0:n.s>1?2:3,Q=g.num.map((n,i)=>[rk(n),i,n]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  /* 第11版：①同じ敵の古い数字は、新しい数字が出たら、すぐ消す ②会心も、同じ瞬間に近くの雑魚へ入った分は1つの数にまとめる（前は「100万」「101万」「101万」が縦にならんだ）③まん中の大きな字と同じ技の名前は、小さく出さない */
  const nw_={};for(const n of g.num)if(n.k!=null)nw_[n.k]=n;let C=null;const ct=g.call&&g.call.t||'';
  let TV=null;for(const n of g.num)if(n.tv&&n.sum==null&&n.t>=0&&n.t<.5&&(!TV||n.t<TV.t))TV=n;const kmO=kmUp();
  for(const [,,n] of Q){if(n.up==null)n.up=n.hv||typeof n.v==='string'&&/^(レベル \d|特性 \+)/.test(n.v)?1:0;if(n.up||(kmO||g.state==='win'&&n.lab)&&!n.hu)continue;if(hz&&!n.hu||n.lab&&(n.hd||!n.sn||ct&&ct.includes(n.v)))continue;if(n.lab&&!n.up&&!g.kei){if(n.b0==null)n.b0=n.t;if(n.t-n.b0<.08)continue}/* 順番：当たり（ひるみ・傷の数）を見せてから、技の名前 */if(n.k!=null&&nw_[n.k]!==n&&nw_[n.k].t>.05)continue;const f=Math.max(0,(n.t-(n.b0==null?0:.08))/.75),/* 待たせた分は、描く時だけ引く。n.t は変えない（同じ字を出すか・乱数の順番に関わるため） */nm=n.sum!=null&&n.c!==CR&&!n.hu,wd=!n.hu&&(n.lab||(n.wd==null?n.wd=typeof n.v==='string'&&/[^0-9.,万億兆京+-]/.test(n.v):n.wd));let v=n.v,al=f>.6?(1-f)/.4:1;
   if(n.tv&&n.sum==null){/* まとめて斬った合計：近くの雑魚の傷も、この1つへ足す（第13版）。すぐ消える */if(n.ad)v=fe(n.tv+n.ad);al=f>.4?1-(f-.4)/.35:1;if(al<=0)continue}
   else if(nm){al=f>.35?1-(f-.35)/.4:1;if(!n.bs){if(n.mg)continue;if(TV&&!n.mm&&n.t<.2&&Math.hypot(TV.x-n.x,TV.y-n.y)<150){TV.ad=(TV.ad||0)+n.sum;n.mg=1;continue}if(!n.mm){if(M&&M.t<.3&&Math.hypot(M.x-n.x,M.y-n.y)<78){(M.mm=M.mm||[]).push(n);n.mg=1;continue}M=n}if(n.mm)v=fe(n.mm.reduce((s,q)=>s+q.sum,n.sum))}if(al<=0)continue}
   else if(n.sum!=null&&!n.bs&&!n.hu){if(n.cg)continue;if(!n.cm){if(C&&C.t<.3&&n.t<.3&&Math.hypot(C.x-n.x,C.y-n.y)<96){(C.cm=C.cm||[]).push(n);n.cg=1;continue}C=n}if(n.cm)v=fe(n.cm.reduce((s,q)=>s+q.sum,n.sum))}
   let z=n.lab?Z.length?21:25:nm?(n.bs?21:n.mm?16:13)*(f<.12?.6+f*4:1.08-f*.15):(n.tv&&n.sum==null?12+Math.min(2,n.s)*4.6:(n.s>1?19:15)*(wd?Math.min(n.s,1.3):n.s))*(f<.12?.6+f*4:1.08-f*.15);if(mkb&&!n.hu&&!n.lab)al*=.3;
   const set=()=>{cx.font=`900 ${z|0}px "Reggae One","Hiragino Sans",sans-serif`;return cx.measureText(v).width/2+8};let nw=set(),x=n.x+n.vx*f,y=n.y-38*f;const TP=T0+Math.max(g.boss&&HB.py?HB.py+30:g.mz?118:Math.max(64,(HB.wy||0)+22),HB.sy?HB.sy+24:0),BT=T0+VH-150;if(g.boss&&HB.py)y=Math.max(y,TP);
   if(!n.lab&&!n.hu&&(x<L0-10||x>L0+VW+10))continue;x=nw*2>VW?g.cam.x:clamp(x,L0+nw,L0+VW-nw);
   if(g.call&&!n.hu){const cy=T0+HB.cy(g.call),b=cy+(g.call.sub?62:36);if(y>cy-52&&y<b)y=b}
   if(wd){const X=d=>clamp(x+d,L0+nw,L0+VW-nw),AL=n.lab?[...HB.atari().keys()].map(e=>[e.x,e.y-e.s*.12,Math.min(e.s*(e===g.boss?.3:.34),90)*.8]):null,AT=n.ox==null?AL:null,bad=(d,o)=>{const q=y+o,u=X(d);return AT&&AT.some(a=>hit(u,q,nw-6,z,a[0],a[1],a[2]))||q<TP||q>BT||bt(u,q,nw,z)||kai(u,q,nw,z,38)||zn(u,q,nw,z)||pl(u,q,nw,z)};if(bad(n.ox||0,n.oy||0)){let O=null;for(const o of[-34,-62,46,-90,74,-118,102,-146,130])for(const d of[0,-90,90])if(!O&&!bad(d,o))O=[d,o];if(O){n.ox=O[0];n.oy=O[1]}else{n.ox=n.oy=0;z=17;nw=set();x=clamp(g.cam.x,L0+nw,L0+VW-nw);y=TP+16;while(pl(x,y,nw,z)&&y<TP+80)y+=19;al*=zn(x,y,nw,z)?.4:.85}}x=X(n.ox||0);y+=n.oy||0;if(AL){/* 出たあとに、斬った敵が字の下へ来たら、うすくする（字は動かさない） */const o=AL.some(a=>hit(x,y,nw-6,z,a[0],a[1],a[2]*.9));n.aq=n.aq==null?1:n.aq+((o?.32:1)-n.aq)*.4;al*=n.aq}PL.push([x,nw,y,z])}
   else if(nm||!(n.hu||n.s>1)){if(kai(x,y,nw,z,24)||zn(x,y,nw,z))al*=nm?.3:.4;const hi=o=>!pl(x,y+o,nw,z);let o=n.ny!=null&&hi(n.ny)?n.ny:[0,-18,18,-34,34].find(hi);if(o==null){n.ny=null;continue}n.ny=o;y+=o;if(al>.4)PL.push([x,nw,y,z])}
   else{/* 会心は大きいまま。ほかの字・カイ・予告の円の外へずらす（あいた所が無ければ、予告の上では少しうすく） */const X=d=>clamp(x+d,L0+nw,L0+VW-nw),at=(d,o,k)=>{const u=X(d),q=y+o;return q>=TP&&!pl(u,q,nw,z)&&(n.hu||!kai(u,q,nw,z,26)&&(k||!zn(u,q,nw,z)))},fd=k=>{for(const d of[0,-64,64])for(const o of[0,-28,-54,-80,30,58])if(at(d,o,k))return[d,o]};let O=n.oy!=null&&at(n.ox||0,n.oy,0)?[n.ox||0,n.oy]:fd(0);if(!O){O=fd(1);if(!O&&!n.hu)continue;if(!n.hu)al*=.42}O=O||[0,0];n.ox=O[0];n.oy=O[1];x=X(O[0]);y+=O[1];PL.push([x,nw,y,z])}
   cx.globalAlpha=clamp(al,0,1);cx.lineWidth=z<17?3:4;cx.strokeStyle='#1a0a16';cx.strokeText(v,x,y);cx.fillStyle=n.c;cx.fillText(v,x,y)}cx.globalAlpha=1},
 // まん中の大きな字：2回目からの技の名前（小さい字）が、赤い円の上に来た時だけ、うすくする
 /* 主のHPゲージの下・台詞の下の高さを、0.4秒ごとに測る（第9版。前は、第一章の主の時しか測っていなかった → 第二章の主では、「燕返し」がゲージと台詞に隠れた） */
 uiB(){const n=performance.now();if(HB.pyG===g&&n-HB.pyN<400)return;HB.pyN=n;HB.pyG=g;const c=cx.canvas.getBoundingClientRect(),q=s=>{const e=$(s),r=e&&!e.hidden&&e.getBoundingClientRect();return r&&r.height&&c.width&&r.top<c.top+c.height*.35?(r.bottom-c.top)*VW/c.width:0},b=q('#bbr');if(b)HB.py=b+17;HB.sy=q('#say');HB.wy=q('#wv');{const e=$('#wv'),r=e&&!e.hidden&&e.getBoundingClientRect(),k=VW/c.width;HB.wvR=r&&r.height&&c.width?[(r.left-c.left)*k,(r.top-c.top)*k,(r.right-c.left)*k,(r.bottom-c.top)*k]:null}/* 「一の陣 残り◯」「試し斬り あと◯秒」の下（第10版） *//* 右下のボタンと、左下の案内の場所（技の名前を、うしろに隠さない） */HB.bt=[];if(c.width)for(const i of ['ult','bsp','blp','coach']){const e=$('#'+i),r=e&&!e.hidden&&e.getBoundingClientRect(),k=VW/c.width;if(r&&r.height)HB.bt.push([(r.left-c.left)*k,(r.top-c.top)*k,(r.right-c.left)*k,(r.bottom-c.top)*k])}{const e=$('#combo'),r=e&&!e.hidden&&e.getBoundingClientRect(),k=VW/c.width;HB.cbR=r&&r.height&&c.width?[(r.left-c.left)*k,(r.top-c.top)*k,(r.right-c.left)*k,(r.bottom-c.top)*k]:null}},
 // まん中の大きな字の高さ：ゲージ（と、出ている間の台詞）より上には、出さない
 /* 名のり（c.bn）は、背の高い主の顔に重ならないよう、頭のすぐ上へ（怒りの印の下まで）。急には動かさない */
 ny(c){const y=Math.max(Math.min(VH*.27,HB.tp(g.boss)-(c.sub?38:14)),(HB.py||122)+46);return c.ny=c.ny?Math.max(c.ny+clamp(y-c.ny,-3,3),(HB.py||122)+46):Math.max(y,VH*.22)},
 tp:e=>{const i=IM['b'+e.bi],k=i&&i.width?i.height/Math.max(i.width,i.height):1;return e.y+e.r*.75-e.s*k-g.cam.y+VH/2},
 /* とどめの字（討伐）：カイと、斬られた主に重ならない高さをえらぶ。カイが来たら、重ならない所へすべって動く */
 cwy(c){const p=P(),X=(x,w)=>Math.abs(x-g.cam.x)<w,sy=y=>y-g.cam.y+VH/2,w=Math.min(VW/2,c.t.length*21)+24,b=g.fx.find(f=>f.k==='bcut'),py=sy(p.y)-14,by=b?sy(b.y)-b.s*.4:0,bad=y=>(X(p.x,w+24)&&py>y-70&&py<y+62?2:0)+(b&&X(b.x,w+b.s*.3)&&by>y-b.s*.4-20&&by<y+b.s*.4+20?1:0);if(c.wt==null||bad(c.wt)>1)c.wt=[.27,.4,.17,.52].map(v=>VH*v).sort((a,b)=>bad(a)-bad(b))[0];c.wy=c.wy==null?c.wt:c.wy+(c.wt-c.wy)*.24;return 1},
 /* まん中の大きな字（技の合図）：出はじめの0.15秒で、当たった敵・カイ・赤い円のいない高さを1つえらび、そのあとは動かさない */
 cp(c){if(c.bn||c.wn||g.kei||(c.y||.27)!==.27&&c.y!==.17)return c.y||.27;if(c.yy==null||c.m-c.d<.15){const Z=c.z||1,w=Math.min(VW/2,c.t.length*(c.t.length>8?16:21)*Z)+6,E=[...HB.atari().keys()].map(e=>[e.x-g.cam.x,e.y-e.s*.12-g.cam.y+VH/2,Math.min(e.s*(e===g.boss?.3:.34),90)*.75]),p=P();E.push([p.x-g.cam.x,p.y-14-g.cam.y+VH/2,26]);for(const z of g.zn)if(z.t>0&&!z.line&&z.r<=150)E.push([z.x-g.cam.x,z.y-g.cam.y+VH/2,z.r*.7]);const lo=HB.cl(c),bad=v=>{const y=Math.max(VH*v,lo),t=y-34*Z,b=y+(c.sub?34:8);return E.reduce((n,[x,q,r])=>{const a=Math.max(0,Math.abs(x)-w),d=q<t?t-q:q>b?q-b:0;return n+(a*a+d*d<r*r?1:0)},0)},y0=c.y||.27;if(c.yy==null||bad(c.yy))c.yy=[c.yy==null?y0:c.yy,y0,.2,.36,.14,.45,.54].map((v,i)=>[bad(v),i,v]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0][2]}return c.yy},
 cl:c=>Math.max(!g.boss&&HB.wy?HB.wy+(c.z||1)*38:0,g.boss&&HB.py?HB.py+22*(c.z||1):0,HB.sy?HB.sy+(c.z||1)*38+4:0),/* ここより上には、出さない */
 cy:c=>c.wy!=null?c.wy:Math.max(!g.boss&&HB.wy?HB.wy+(c.z||1)*38:0/* 道中は「一の陣　残り」の字の下（小さい技名が、低い画面で重なっていた） */,c.bn&&g.boss?HB.ny(c):VH*HB.cp(c),g.boss&&HB.py?HB.py+22*(c.z||1):0,HB.sy?HB.sy+(c.z||1)*38+4:0),
 cq(c){if(c.wn)return HB.cwy(c);const a=HB.cq0(c);if(c.yy==null||g.kei||!(TNM.test(c.t)||/体斬り$|^棘砕き/.test(c.t)||CB.some(k=>k.n===c.t)))return a;/* 「押し勝った！」「崩し！」などの結果の字は、うすくしない */const Z_=c.z||1,w=Math.min(VW/2,c.t.length*(c.t.length>8?16:21)*Z_)+4,Y=HB.cy(c),o=c.m-c.d>.3&&[...HB.atari().keys()].some(e=>{const X=e.x-g.cam.x,q=e.y-e.s*.12-g.cam.y+VH/2,r=Math.min(e.s*(e===g.boss?.3:.34),90)*.72,t=Y-34*Z_,b=Y+(c.sub?34:8),u=Math.max(0,Math.abs(X)-w),d=q<t?t-q:q>b?q-b:0;return u*u+d*d<r*r});/* 名前を読ませたあと（0.3秒）は、斬った敵の上では、うすく */c.qa=c.qa==null?1:c.qa+((o?.42:1)-c.qa)*.3;return a*c.qa},
 cq0(c){const Z=c.z||1,y=HB.cy(c)-9;if(c.bn&&g.boss&&c.d>.2&&c.m-c.d>.7&&g.boss.y-g.boss.s*.5-g.cam.y+VH/2<y+(c.sub?34:12))c.d=.2;/* 名のり：主の頭が名前の下へ来たら、ゆずる */if(Z>=1){/* 大きい字：青い輪が出た時と、赤い円・カイの上に来た時は、うすくする */const w=Math.min(VW/2,c.t.length*21),p=P(),on=(x,Y,r)=>Math.abs(x-g.cam.x)<r+w&&Math.abs(Y-g.cam.y+VH/2-y)<r+22,q=(g.mbq||0)>.4||on(p.x,p.y-14,20)||g.zn.some(z=>z.t>0&&!z.line&&!z.bz&&on(z.x,z.y,z.r*.7));/* 吹雪の床は画面ぜんぶなので、数えない（数えると、吹雪の名前がいつもうすい） */if(c.ky)return 1;/* はじめてだけの大事な一言は、うすくしない */if(c.q==null)c.q=q?.4:1;c.q+=((q?.4:1)-c.q)*.25;return c.q}const q=g.zn.some(z=>z.t>0&&z.r<=150&&Math.abs(z.x-g.cam.x)<z.r*.85+c.t.length*13&&Math.abs(z.y-g.cam.y+VH/2-y)<z.r*.85+12);if(c.q==null)c.q=q?.35:1;c.q+=((q?.35:1)-c.q)*.3;return c.q},
 mkOk(){const p=P();return has('dodge')&&g.state==='play'&&!p.dash&&!p.leap&&!(p.mk>g.t)&&!(g.freeze>0)&&!kmUp()&&HB.mkRest()<=0},
 // 青い輪が出る条件：受け付けていて、W 秒のうちにカイへ当たる攻撃がある
 mkNow(){return HB.mkOk()?HB.mkT(HB.mkW()):null},
 // その向きに弾けば見切れるか（相手の方へ、左右55度まで）
 mkDir(b,ax,ay){const p=P(),dx=b.e.x-p.x,dy=b.e.y-p.y,D=Math.hypot(dx,dy);return D<=62||(dx*ax+dy*ay)/D>=.57},
 threat(ax,ay){const b=HB.mkNow();return b&&HB.mkDir(b,ax,ay)?b:null},
 /* 三連の一撃ごとに、弾いた記録を残す（t＝当たるまでの秒 W＝青くともる長さ d＝主の方か r＝前の動きから間があったか）。結果の画面・稽古の「なぜ失敗したか」は、かならずこの記録から言う（推測しない） */
 triIn(ax,ay){const a=g.triA,p=P(),e=g.boss;if(!a||!a.got||!e)return;const l=a.lh,z=a.z&&a.z.t>0?a.z:null;if(l&&!a.got[l.i]&&g.t-l.t<.3&&!(z&&(a.lt&&a.lt[l.i]!=null||((a.in||[])[l.i]||[]).some(q=>q.d)))){if(HB.mkDir({e},ax,ay)){a.lt=a.lt||{};if(a.lt[l.i]==null)a.lt[l.i]=g.t-l.t}return}if(!z)return;((a.in=a.in||[[],[],[]])[a.i]).push({t:z.t,W:HB.mkW()+HB.mkX(z),d:HB.mkDir({e},ax,ay),r:HB.mkRest()<=0})},
 // 前の太刀にもう弾いていて（早すぎて、または遅れて）、つぎの赤い線が出てから弾いた分は、つぎの太刀の分。前の太刀の「遅かった」にはしない
 // i＝何撃目。ok 見切った／hay 早い／oso 遅い／muki 向き／ren 前の動きから間が短い／no 弾いていない／yoke よけた（傷なし）／null まだ来ていない
 triWhy(a,i){if(a.got[i])return{k:'ok'};const L=(a.in||[])[i]||[],x=L.filter(q=>q.t<=q.W+.55).pop(),o=L[L.length-1];/* 青の近くで弾いた分が、いちばん先。つぎに、当たったすぐあと。それも無ければ、赤い線が出てすぐに弾いた分（早すぎた） */if(!x&&a.lt&&a.lt[i]!=null)return{k:'oso',s:a.lt[i]};if(!(a.sw&&a.sw[i]))return null;const hit=!!(a.hh&&a.hh[i]);
  if(!x)return hit&&o?{k:'hay',s:o.t-o.W}:{k:hit?'no':'yoke'};if(!x.d)return{k:hit?'muki':'yoke'};if(x.t>x.W)return{k:'hay',s:x.t-x.W};if(!x.r)return{k:'ren'};return{k:hit?'no':'yoke'}},
 triWhys:a=>[0,1,2].map(i=>HB.triWhy(a,i)),
 TW:{ok:()=>'見切った',hay:s=>s<.2?'少し早かった':'早すぎた',oso:()=>'少し遅かった',muki:()=>'向きが違った',ren:()=>'間が短かった',no:()=>'はじかなかった',yoke:()=>'よけた'},
 tw:w=>w?HB.TW[w.k](w.s):'',
 // 戦いのあとの一言：いちばんよく見切れた三連について、何撃目がどうだったか。見る物がなければ ''
 triSay(r){const L=(r.trR||[]).filter(q=>q.a.sw||q.n);if(!L.length)return null;const b=L.reduce((x,y)=>y.n>=x.n?y:x),W=HB.triWhys(b.a),N=['一撃目','二撃目','三撃目'],G=[];if(b.n>2)return{n:3,W,t:''};W.forEach((w,i)=>{if(!w)return;const t=w.k==='ok'?'成功':HB.tw(w),q=G.find(x=>x.t===t);q?q.i.push(N[i]):G.push({t,i:[N[i]]})});G.sort((x,y)=>(y.t==='成功')-(x.t==='成功'));return{n:b.n,W,t:G.map(x=>x.i.join('と')+'は、'+x.t+'。').join('')}},
 // 見切れなかったわけ（弾いた瞬間におぼえ、当たった時だけ見せる）：hay 早い／ren 連打／muki 向き／oso 遅い
 mkMiss(ax,ay){const p=P();if(!has('dodge')||!g.zn.length&&!(g.boss&&g.boss.act))return;const W=HB.mkW(),b=HB.mkT(W+.55);if(!b)return;const d=HB.mkDir(b,ax,ay);p.mt=d?{e:b.e,t:g.t,w:b.t>W+HB.mkX(b.z)?'hay':'ren'}:HB.mkNow()?{e:b.e,t:g.t,w:'muki'}:null},
 mkHit(src){const p=P(),m=p.mt,E0=g.mkE=g.mkE||{hay:0,ren:0,muki:0,oso:0};{const a=g.triA;if(a&&src===g.boss&&(a.z||a.lh&&g.t-a.lh.t<.1))(a.hh=a.hh||{})[a.i]=1}if(!has('dodge'))return'';if(m&&m.e===src&&g.t-m.t<1){p.mt=null;E0[m.w]++;g.mkL=m.w;return MKX[m.w]}
  if(g.mbE===src&&g.t-(g.mbT||-9)<.12)p.lt={e:src,t:g.t};return''},
 // 当たったすぐあとに、相手へ弾いた＝遅かった
 mkLate(ax,ay){const p=P(),l=p.lt;if(!l||g.t-l.t>.3||l.e.dead){p.lt=null;return}if(!HB.mkDir(l,ax,ay))return;p.lt=null;g.mkE.oso++;if(g.kei)KEI.late();else if(g.hs)g.hs.t1=MKX.oso;else if(!SIM)num(p.x,p.y+62,MKX.oso,'#fff',1)},
 // カイに当たる攻撃のうち、W 秒のうちに来る、いちばん早いもの
 mkT(W){const p=P();let b=null;const hit=(e,t,z)=>{if(e&&!e.dead&&(!b||t<b.t))b={e,t,z}};
  for(const z of g.zn){if(z.keep||z.nop||z.hx||z.t<=0||z.t>W+HB.mkX(z)||z.bz)continue;if(z.line&&!z.hl)continue;if(HB.inz(z,p.x,p.y,16))hit(z.src,z.t,z)}
  for(const e of g.en){if(e.dead||e.born>0)continue;const D=dist(e,p),a=e.act;
   if(e.boss&&a&&(a.ph===1||a.ph===2)&&a.rx!=null){if(a.ph===2&&a.h)continue;/* もう体が当たった突進。1つの一撃で、傷と見切りの両方は起きない（第17版） */const t=(a.ph===1?a.w:0)+Math.max(0,D-e.r-14)/(a.sp||770),s=Math.abs(-(p.x-e.x)*a.ry+(p.y-e.y)*a.rx),f=(p.x-e.x)*a.rx+(p.y-e.y)*a.ry;if(t<=W&&f>0&&s<e.r+34&&!(e.hitT>t))hit(e,t)}
   else if(!e.boss&&e.rx!=null&&(e.run>0||e.wind>0&&e.wind<.12&&e.d.ai==='charge')){const t=Math.max(0,D-e.r-14)/430,s=Math.abs(-(p.x-e.x)*e.ry+(p.y-e.y)*e.rx),f=(p.x-e.x)*e.rx+(p.y-e.y)*e.ry;if(t<=W&&f>0&&s<e.r+26&&!(e.hitT>t))hit(e,t)}}
  return b},
 inz(z,x,y,m=6){if(z.line){const dx=z.x2-z.x,dy=z.y2-z.y,l=Math.hypot(dx,dy)||1,f=clamp(((x-z.x)*dx+(y-z.y)*dy)/l,0,l);return Math.hypot(x-z.x-dx/l*f,y-z.y-dy/l*f)<z.w+m}const d=Math.hypot(x-z.x,y-z.y);return z.dn?d<z.r+m&&d>z.dn-4:d<z.r+m},
 /* 三連の一閃を、受け止めた（i＝何太刀目 0〜2）
      1・2太刀目は、斬り抜けずに受け止める。弾き1回で受けられるのは1太刀だけ（弾きはここで使い切り、つぎは青い輪をもう一度見てから）
      3太刀目まで3つとも受けたら、主が大きくくずれ、カイの次のひと弾きが「半歩の一太刀」になる */
 triHit(b){const p=P(),e=b.e,a=e.act,i=a.i;a.got[i]=1;a.n3=a.got.filter(Boolean).length;g.triB=Math.max(g.triB||0,a.n3);if(i>1)return false;g.trK=(g.trK||0)+1;/* 三連の中で受けた数（mkv では「一閃」に入る。ひとつの一閃と分けるため。KAE.got） */
  p.dash=null;p.ld=null;p.buf=null;p.mk=g.t+.4;p.inv=Math.max(p.inv,.5);p.ult=Math.min(100,p.ult+9);g.mkN=(g.mkN||0)+1;g.mks=(g.mks||0)+1;g.mkB=Math.max(g.mkB||0,g.mks);wzN('mk');{const o=g.mkv=g.mkv||{};o.issen=(o.issen||0)+1}HB.ki(1,'mk');
  const q=Math.atan2(e.y-p.y,e.x-p.x),D=e.r+40;HB.shat(b.z);g.zn=g.zn.filter(z=>!z.own);a.z=null;a.ph0=0;a.w=0;a.wt=.34;a.q=q;e.x=clamp(p.x+Math.cos(q)*D,60,WW-60);e.y=clamp(p.y+Math.sin(q)*D,110,WH-60);e.act=a;p.face=Math.cos(q)<0?-1:1;p.ang=q;p.sw=1;
  const X=p.x+Math.cos(q)*30,Y=p.y-14+Math.sin(q)*30;g.stop=Math.max(g.stop,.11);g.shake=Math.max(g.shake,18);g.flash=.32;HB.vib(i?[24,16,34]:26);sfx('mk',1);sfx('forge');g.cine={t:0,d:.4,k:.05,z:1.34+i*.08,c:'#0a1c5a',a:.6,mk:1};
  for(const [o,c] of [[1.57,'#fff'],[.7,'#8fe8ff'],[2.4,'#ffe45e']])g.fx.push({k:'slash',x:X-Math.cos(q+o)*120,y:Y-Math.sin(q+o)*120,x2:X+Math.cos(q+o)*120,y2:Y+Math.sin(q+o)*120,t:0,d:.3,c,z:.95});g.fx.push({k:'ring',x:X,y:Y,t:0,d:.4,c:'#bff4ff',z:170+i*50});parts(X,Y,'#ffe45e',18,460,6);
  g.call=null;if(i)call('そうだ、カイ。','#ffffff',1.3,'');else call('受けた！','#bff4ff',.8,'つぎが、来る');return true},
 /* 三連の終わり：どんな終わり方でも（3太刀目を見切った・最後まで来た・とちゅうで消えた）、かならずここを、1回だけ通る。
      a＝三連の動き（HB.mv.tri）　how＝mk 3太刀目を見切った／end 最後の太刀が来て終わった／cut とちゅうで消えた（見はるのは HB.tick）
      前は、3太刀目を見切ったのに3つはそろっていない時（○×○・×○○・××○）だけ、終わりを数えていなかった。主は残り3割で「三連が1度おわるまで」踏みとどまるので、いつまでも倒せなかった
      隙の長さは、見切った数だけで決める（どの順番でも同じ）。0＝ふつうに戦いへもどる　1＝小さな隙　2＝はっきりした隙と「あと一太刀」　3＝triWin */
 triEnd(e,a,how){if(!a||!a.got||a.end)return null;a.end=how;if(g.triA===a)g.triA=null;const n=a.n3,p2=!!e.p2;g.trE=(g.trE||0)+1;if(a.i>1||how==='mk')g.trS=(g.trS||0)+1;if(p2){g.trE2=(g.trE2||0)+1;if(a.i>1||how==='mk')g.trS2=(g.trS2||0)+1}(g.trR=g.trR||[]).push({n,got:a.got.slice(),a,how,p2});e.tr3={got:a.got.slice(),t:g.t+1.5};
  /* 気合の炎も、見切った数と受けた傷の数だけで決める（炎は3つまでなので、先に見切った分が捨てられて、「○××」だけ力くらべで負けていた） */{const k=Math.max(Math.min(3,a.k0+n-(a.h||0)),n)-(g.ki||0);if(k>0)HB.ki(k,'mk')}
  if(how==='cut')return null;if(n>2){HB.triWin(e);return null}
  if(n)addBreak(e,n*12);if(n>1&&!SIM){g.call=null;call('二つ、見切った！','#ffe9a8',1.5,'あと一太刀で、大きくくずせる')}return{op:[.9,1.5,2.4][n],w:n>1?' ':n?'体勢がくずれた！':0}},
 // 見せ場を、もう見せたか（真の姿の三連が、3太刀目まで来た。とちゅうで消えた時も、2度めなら先へ進める）
 triSeen:()=>(g.trS2||0)>0||(g.trE2||0)>1,
 // 三連を、3つとも受けきった：主が大きくくずれる。最後は、自分の指で
 triWin(e){g.triN=(g.triN||0)+1;HB.did('tri','w:tri');e.act=null;e.triO=1;HB.open(e,4/HB.oq(),' ');addBreak(e,40);e.stg=1.1;g.han=g.t+3.4;g.call=null;g.slow=Math.max(g.slow,.9);g.flash=.7;g.shake=26;sfx('brk');sfx('boom');sfx('lv');
  for(let i=0;i<3;i++)g.fx.push({k:'ring',x:e.x,y:e.y,t:-.08*i,d:.7,c:i?'#ffd85a':'#fff',z:220+i*90});parts(e.x,e.y,'#ffd85a',44,520,9);/* 決めの言葉は、真の姿の三連まで取っておく（はじめの三連は、戦いが始まってすぐに来る） */if(e.p2)call('半歩でいい。前へ、出ろ。','#ffe9a8',3,'');else call('いまだ！','#ffe9a8',2,'半歩、前へ')},
 // 半歩の一太刀：三連を受けきったあとの、さいしょのひと弾き
 han(e,d){g.han=0;const p=P(),q=Math.atan2(d.y2-d.y,d.x2-d.x);if(!e||e.dead||e.km)return;/* 力くらべに勝ったあとは、下限なし。この一太刀で、とどめもさせる */const fr=!HB.stg()&&!!g.kmW,v=g.kei?0:Math.max(0,Math.min(e.max*.1,fr?e.hp:e.hp-Math.max(1,e.max*(HB.stg()?SIS.FL:kmV(e))))),KO=fr&&v>=e.hp-.5;if(!KO)e.hp-=v;g.hanN=(g.hanN||0)+1;g.hanT=g.t+4;
  g.stop=.2;g.shake=30;g.flash=.9;g.slow=Math.max(g.slow,.6);sfx('cut');sfx('crit');sfx('brk');sfx('boom');HB.vib([40,30,90]);for(let i=0;i<5;i++)g.fx.push({k:'slash',x:e.x-Math.cos(q)*(300+i*40)+Math.sin(q)*(i-2)*16,y:e.y-20-Math.sin(q)*(300+i*40)-Math.cos(q)*(i-2)*16,x2:e.x+Math.cos(q)*(300+i*40)+Math.sin(q)*(i-2)*16,y2:e.y-20+Math.sin(q)*(300+i*40)-Math.cos(q)*(i-2)*16,t:-.03*i,d:.6,c:i%2?'#ffd85a':'#ffffff',z:2.1-i*.25});
  for(let i=0;i<3;i++)g.fx.push({k:'ring',x:e.x,y:e.y,t:-.06*i,d:.6,c:i?'#ffd85a':'#fff',z:240+i*100});parts(e.x,e.y-20,'#ffffff',36,620,9);parts(e.x,e.y-20,'#ffd85a',36,560,9);g.call=null;call('一閃','#ffffff',1.1,'');if(!SIM&&v>0)num(e.x,e.y-e.r-34,fe(v),'#ffe45e',2.2);if(g.kei)KEI.han();if(KO){e.hp=0;g.by='w:tri';try{kill(e,{})}finally{g.by=null}}},
 /* 見切り：攻撃が当たる直前に、相手へ踏みこむ */
 mikiri(b,d,ia){const p=P(),e=b.e,st=g.st;const T3=HB.tri(e)&&b.z&&b.z.tri;if(T3&&HB.triHit(b))return;HB.te(ia?'jin':'mk',{mv:b.z&&b.z.mv||e.act&&e.act.k||'',b:e.boss?1:0});p.mk=g.t+.5;g.mkN=(g.mkN||0)+1;g.mkIa=ia?1:0;g.mks=(g.mks||0)+1;g.mkB=Math.max(g.mkB||0,g.mks);wzN('mk');{const k=b.z&&b.z.mv||e.act&&e.act.k||(e.boss?'':'mob'),o=g.mkv=g.mkv||{};if(k)o[k]=(o[k]||0)+1}p.inv=Math.max(p.inv,.75);p.ult=Math.min(100,p.ult+14);p.hp=Math.min(st.HP,p.hp+st.HP*.04);const mkz=g.zn.filter(z=>z===b.z||z.src===e&&!z.keep&&HB.inz(z,p.x,p.y,60)).slice(0,4);g.zn=g.zn.filter(z=>z!==b.z&&!(z.src===e&&!z.keep));
  const big=e.boss||!(g.mkS>g.t);for(const z of mkz)HB.shat(z);g.stop=big?.075:.03;HB.vib(18);sfx('mk',big?1:0);d.tb2=e;/* 打ち合った一瞬だけ止めて、すぐ斬り抜ける。次の弾きは、いつでも受け付ける */if(big){g.mkS=g.t+1.6;g.cine={t:0,d:e.boss?.5:.32,k:.05,z:e.boss?1.36:1.2,c:'#0a2c7a',a:.62,mk:1};g.flash=.4;g.call=null;ia?HB.jin(p,e):call('見切り','#bff4ff',.9)}else wLab('見切り');g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.45,c:'#9ff0ff',z:190});for(let i=1;i<4;i++)g.later.push({rt:1,t:i*.05,f:()=>g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.14,c:'#9ff0ff',z:60+i*60})});
  if(wl('dodge')>2)for(const q of g.en)if(!q.dead&&!q.boss&&dist(q,p)<330)q.frz=2.6;
  if(e.boss){const A=e.act,N3=T3?A.n3:0;e.act=null;e.z=0;e.na=0;if(e.hs){HB.ki(1,'mk');if(T3){const r=HB.triEnd(e,A,'mk');if(N3>2)d.tri=1;else if(r)HB.open(e,r.op,r.w)}else if(e.moe>0)HB.douse(e,'w:dodge');else{const yo=e.bi===5&&HB.yom(A?A.k:'mk');if(g.sho)SIS.on('mk',A&&A.k);
    // 氷の鎧は、見切りの斬り返しでも割れる（2回で割れる。ひびが入った分は、のこる）
    if(e.ic>0){e.ic-=ia&&g.kd!==3?8:4;/* 神速の斬り返しは、一太刀で鎧をまるごと割る（第17版） */g.icM=1;if(e.ic<=0){HB.melt(e,0,'w:dodge')}else{sfx('ice');parts(e.x,e.y,'#dff6ff',24,380,8);HB.open(e,1.2+(st.pw.dash2?.4:0),'氷に、ひびが入った！')}}
    else if(e.bi===0&&A&&A.k==='charge'&&!(b.z&&b.z.mv==='ware'))HB.topple(e,'w:dodge',2.7+(ia?JOP[0]:0)+(st.pw.dash2?.6:0));
    else HB.open(e,(yo?3.2:e.bi===5?1.9:1.6)+(ia?JOP[1]:0)+(st.pw.dash2?.7:0),'体勢がくずれた！');if(yo)HB.yomC()}}if(!T3||N3>2){HB.kby(ia?'jin':'mk');addBreak(e,e.hs?30:16)}}else e.run=e.wind=0;
  if(!S.mk1&&!SIM&&!g.kei){S.mk1=1;save()}if(ia&&!S.jn&&!SIM&&!g.kei&&!NOSAVE){S.jn=1;save()}/* 戦いで神速を決めた人は、もう誘わない（shinan.js の OKU） */},
 /* 神速の見切りの見せ場：音がすっと引き、青い輪が二重にひらき、金の一閃が敵をつらぬく。止まる長さ・判定・乱数は、見切りと同じ（絵と音だけ） */
 jin(p,e){call('神速の見切り','#ffe9a8',1.7,'反撃が重く、隙も長い');if(SIM)return;sfx('jin');const a=Math.atan2(e.y-p.y,e.x-p.x),c=Math.cos(a),s=Math.sin(a),L=dist(e,p)+210;for(const[k,z]of[[0,130],[-.05,250]])g.fx.push({k:'ring',x:p.x,y:p.y-14,t:k,d:.62,c:'#4ad4ff',z});for(const[o,t]of[[0,-.06],[7,-.09],[-7,-.09]])g.fx.push({k:'slash',x:p.x-c*70-s*o,y:p.y-14-s*70+c*o,x2:p.x+c*L-s*o,y2:p.y-14+s*L+c*o,t,d:o?.4:.55,c:'#ffd85a',z:o?.7:1.7})},
 /* 決めた一手の記録（第17版）：起きた時に、起きた順で書く。戦果の見せ場（TG.pick）と、「崩し！」のわけが、これだけを見る
      jin 神速の見切り／mk 見切り／wa 白い輪で吹雪をしのいだ（mv＝主の技、b＝主が相手か）　ia 居合が主に入った（o：0 ふだん・1 金の隙・2 崩れ中）　kz 主がくずれた（by＝何で） */
 te(k,o){const L=g.tez=g.tez||[],q=L[L.length-1];if(L.length<120&&!(q&&q.k===k&&g.t-q.t<.05))L.push({k,t:g.t,...o})},
 kby(k){g.brBy=k;g.brT=g.t}, // 同じコマの中だけ効く
 // 主の体の上に、起きたわけを一言（乱数を使わない。同じ字は重ねない）
 koto(e,v,c,s){if(SIM)return;sfx(s);g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.4,c,z:e.r*2.4});if(!g.num.some(n=>n.v===v&&n.t<.7))g.num.push({x:e.x,y:e.y-e.r-44,v,c,t:0,s:1.4,vx:0})},
 vib(v){if(!SIM&&navigator.vibrate)try{navigator.vibrate(v)}catch(e){}},
 // 見切った攻撃が、くだけ散る
 shat(z){if(SIM)return;const n=z.line?10:14;for(let i=0;i<n;i++){const a=i/n*TAU,x=z.line?z.x+(z.x2-z.x)*Math.min(.6,i/n):z.x+Math.cos(a)*Math.min(z.r,220),y=z.line?z.y+(z.y2-z.y)*Math.min(.6,i/n):z.y+Math.sin(a)*Math.min(z.r,220)*.82;parts(x,y,i%2?'#7fd8ff':'#ffffff',2,190,6)}},
 // 斬り返しが相手に入った瞬間：大きな十字の太刀筋・よろける・金の光がはじける
 mkEnd(d){const e=d.tb2,p=P();if(!e||e.dead)return;const a=Math.atan2(d.y2-d.y,d.x2-d.x),b=e.boss;g.stop=Math.max(g.stop,b?.1:.06);g.shake=Math.max(g.shake,b?20:12);sfx('mkc');HB.vib(b?[30,20,45]:25);
  for(const [q,w,c] of [[0,b?1.05:.8,'#bff0ff'],[1.1,b?.9:.7,'#8fe8ff'],[-1.1,b?.9:.7,'#ffe45e']]){const l=b?230:120;g.fx.push({k:'slash',x:e.x-Math.cos(a+q)*l,y:e.y-20-Math.sin(a+q)*l,x2:e.x+Math.cos(a+q)*l,y2:e.y-20+Math.sin(a+q)*l,t:q?-.04:0,d:.34,c,z:w})}
  if(b){e.stg=.55;e.stx=Math.cos(a);e.x=clamp(e.x+Math.cos(a)*26,60,WW-60);e.y=clamp(e.y+Math.sin(a)*26,120,WH-70);g.fx.push({k:'ring',x:e.x,y:e.y-20,t:0,d:.45,c:'#ffd85a',z:230});parts(e.x,e.y-20,'#ffd85a',22,420,8)}},
 // 見切りの反撃：身につけている神器の技が、いっしょに飛び出す
 counter(D,m){const st=g.st;let n=0;HB.cb('mk',D);for(const k of ['blast','shatter','chain','dragon','moon','star','soul','erupt','tide','gale','thorn','fist','warp','sun']){if(!st.pw[k]||n>=2)continue;n++;KF[k](D,k==='fist'?2:4,1.6*(st.ak?st.ak(k):1))}
  if(st.pw.guts||st.pw.mirror||st.pw.turret||st.pw.aura){n++;g.later.push({t:.05,f:()=>boom(P().x,P().y,190,3.2,'#ffd85a',st.elm)})}
  if(st.pw.shura)g.later.push({t:.12,f:()=>slash(D.x,D.y,D.x2,D.y2,m*.5)})},
 /* 主の動き */
 ai(e,dt){SRC=e;const p=P(),dx=p.x-e.x,dy=p.y-e.y,D=Math.hypot(dx,dy)||1;if(e.gd>0)e.gd-=dt;
  if(e.km){e.face=dx<0?-1:1;return}if(g.sho&&e.born<=0)SIS.tick(e,dt);if(g.kd&&e.born<=0)KADO.tick(e,dt);
  if(g.first){if(!e.t50&&e.hp<e.max*.5&&e.born<=0&&!(e.op>0)){e.t50=1;e.brk=0;HB.open(e,6,'光る腹！');e.belly=0;if(!SIM)coach('いまだ！ 光る腹へ はじけ');return}}
  else if(e.born<=0&&!e.p2&&!HB.hold(e)&&e.hp<e.max*(g.kd===4?.985:HB.md()>=4?.66:.5)){bossP2(e);return}
  if(e.ttT>0)e.ttT-=dt;if(e.brk>0){e.brk-=dt;/* 危険度4から：崩れが終わると、すぐ立て直して攻めてくる。しばらくは、師匠の技でしか崩せない（続けて崩しつづけて終わらないように） */if(e.brk<=0&&HB.md()>=4&&!g.kd){e.cd=.1;e.ttT=6;if(!SIM)num(e.x,e.y-e.r-44,'立て直した','#ff9a8a',1.3)}return}
  if(e.icT>0&&!(e.op>0)&&(e.icT-=dt)<=0){e.ic=HB.icN();if(!SIM&&HB.ran())num(e.x,e.y-e.r-46,'また、凍った！','#9fdcff',1.5);sfx('ice');g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c:'#bff0ff',z:190})}
  if(e.arT>0&&(e.arT-=dt)<=0){const l=g.en.find(q=>q.lamp&&!q.dead);if(!l&&e.bi===4&&!e.p2)HB.lamp(e);e.ar=1;e.op=0;sfx('warn');g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c:'#c08bff',z:190})}
  if(e.moe>0){if(HB.ran()&&e.bi===3&&e.moe>.9&&(e.mrT-=dt)<=0){e.mrT=1.25;const o=(e.mrN=(e.mrN||0)+1)%2;HB.zc(e,e.x,e.y,o?430:285,1,.11,{dn:o?268:120,mv:'moe',hring:1});sfx('warn');HB.say('rn3',o?'火の輪だ。輪の内がわへ':'火の輪だ')}e.moe-=dt;if(e.moe<=0){e.moe=0;e.dz=0;g.zn=g.zn.filter(z=>!z.fol);g.moN=(g.moN||0)+1;if(!(e.op>0))HB.open(e,2.2,'息が切れた！')}}
  if(e.op>0){g.opT=(g.opT||0)+dt;e.op-=dt;if(e.op<=0){e.opb=0;e.tip=0;e.cd=.35}return}
  if(!(e.act&&(e.act.ph===2||e.act.lock))&&Math.abs(dx)>10)e.face=dx<0?-1:1;
  if(e.act){const k=e.act.k,r=HB.mv[k](e,e.act,dt,p,D,dx,dy);if(r){(g.mvE=g.mvE||{})[k]=(g.mvE[k]||0)+1;/* さいごまで出しきった回数（KAE.got）。技の名は、動かす前に取っておく：出しきったコマで鎧が崩れると、e.act はもう無い */e.act=null;e.z=0;e.na=0;e.nT=(e.nT||0)+1;e.cd=(r.cd||.45)*(e.p2?.75:1);if(r.op)HB.open(e,r.op,r.w,1)}return}
  const sp=e.moe>0?88:62;if(D>(e.moe>0?40:130)){e.x+=dx/D*sp*dt;e.y+=dy/D*sp*dt}
  e.cd-=dt*(1+.12*Math.min(5,HB.md()-1));if(e.cd<=0){const L=HB.seq(e);if(g.rvm&&!e.rvq){/* リベンジ：前にいちばん痛かった技から来る */const i=L.findIndex(q=>q[0]===g.rvm);if(i>=0){e.rvq=1;e.sq=i;if(!SIM){call(`前に負けた「${MVN[g.rvm][0]}」`,'#ff9a8a',1.3,'',.2);g.call.z=.66}}}const k=L[e.sq++%L.length];(g.mvN=g.mvN||{})[k[0]]=(g.mvN[k[0]]||0)+1;e.act={k:k[0],N:k[1]||1,t:0,n:0,sup:g.khH&&k[0]!=='tri'&&g.kd!==3?1:0}}},
 // 主ごとの手順。くり返しなので、おぼえれば先が読める。危険度2から技が1つ増え、3からは別の主の技を借りる
 seq(e){const d=HB.md(),q=!!e.p2,X=d>1,Y=d>2;if(g.sho)return SIS.seq(e);if(g.khH)return KADO.fs();if(g.first)return[['charge'],['charge'],['slam']];if(g.kd===4)return[['charge',2],['moe',2.4],['bolt'],['quake'],['fan',2],['lava'],['slam',2],['pillar']];switch(e.bi){
  case 0:return q?[['slam',X?2:1],['charge',3],['quake'],['charge',X?2:1],...(Y?[['lava']]:[])]:[['charge'],['slam'],['charge'],...(X?[['quake']]:[]),...(Y?[['lava']]:[])];
  case 1:return q?[['buki'],['fan',X?2:1],['rain'],['charge'],...(Y?[['bolt']]:[])]:[['fan'],['rain'],['buki'],...(X?[['charge']]:[]),...(Y?[['bolt']]:[])];
  case 2:return q?[['taiko',X?4:3],['bolt'],['cross',X?3:2],['quake']]:[['taiko'],['bolt'],['cross'],...(Y?[['pillar']]:[])];
  case 3:return q?[['moe',3.4],['slam',2],['lava'],['charge'],...(Y?[['cross']]:[])]:[['moe',2.8],['slam'],['lava'],...(X?[['charge']]:[]),...(Y?[['quake']]:[])];
  case 4:return q?[['kage'],['yami',d>4?5:X?4:3],['spiral',2],['fan'],...(Y?[['moe',2.4]]:[])]:[['yami'],...(X?[['kage']]:[]),['spiral'],['fan'],...(X?[['quake']]:[]),...(Y?[['bolt']]:[])];
  default:if(g.kd===5)return q?[['quake'],['tri'],['charge',3],['mure'],['tri'],['bolt']]:[['charge',2],['tri'],['quake'],['mure'],['slam']];
   return q?[['quake'],['charge',3],['issen',d>4?3:X?2:1],['mure'],['quake'],['issen',d>4?3:X?2:1],...(Y?[['bolt']]:[])]:[['charge',X?2:1],['quake'],['mure'],['slam'],...(Y?[['fan']]:[])]}},
 mv:{
  // 突進：線が出て、かたまったら走る。外すと、背中ががら空き
  charge(e,a,dt,p){const T=(a.c?.62:e.p2?.85:1)-(HB.md()>2?.08:0);
   if(!a.ph){a.ph=1;a.c=a.c||0;a.w=a.W=T;a.sp=930;a.guard=1;sfx('warn');a.z=null;aim();HB.say('ch','赤い線が止まったら、よこへ はじけ')}
   else if(a.ph===1){a.w-=dt;if(a.w>.36)aim();else if(!a.lk){a.lk=1;a.lock=1;sfx('ui')}if(a.w<=0){a.ph=2;a.w=.52;a.h=0;a.x0=e.x;a.y0=e.y;sfx('dash')}}
   else if(a.ph===2){a.w-=dt;const x0=e.x,y0=e.y;e.x=clamp(e.x+a.rx*a.sp*dt,50,WW-50);e.y=clamp(e.y+a.ry*a.sp*dt,110,WH-60);if(!SIM&&R()<.6)parts(e.x,e.y+20,B[e.bi].col,2,120,7);
    if(!a.h&&dist(e,p)<e.r+15&&!p.leap&&!(p.inv>0)){a.h=1;g.lmv='charge';hurtP(0,x0,y0,'zone',0,e,.17*HB.pow())}
    if(a.w<=0){g.shake=Math.max(g.shake,9);if(e.bi===0&&HB.ran()&&a.x0!=null){const z=HB.zl(e,a.x0,a.y0,e.x-a.rx*70,e.y-a.ry*70,36,.8,.12,{mv:'ware'});HB.say('rn0','走った道が、割れる。横から斬れ')}a.c++;if(a.c>=a.N)return{op:a.h?.8:1.6+.25*(a.N-1),w:a.h?0:'がら空き！'};a.ph=0;a.lk=a.lock=0}}
   function aim(){const q=Math.atan2(p.y-e.y,p.x-e.x);a.rx=Math.cos(q);a.ry=Math.sin(q);e.face=a.rx<0?-1:1;const L=a.sp*.52+e.r,x2=e.x+a.rx*L,y2=e.y+a.ry*L;if(!a.z||!g.zn.includes(a.z)){a.z={line:1,own:1,nop:1,src:e,e,x:e.x,y:e.y,x2,y2,t:a.w,m:a.W,w:e.r+9/* 体が当たる幅（e.r+15）と、線の当たりの余裕6をそろえた。前は細く、線のすぐ外に立っていても体に当たった */,c:'#ff4a4a'};g.zn.push(a.z)}else{a.z.x=e.x;a.z.y=e.y;a.z.x2=x2;a.z.y2=y2}}},
  // 跳びかかり：影の落ちた所に降る
  slam(e,a,dt,p){if(!a.ph0){a.ph0=1;a.c=a.c||0;a.T=a.c?.8:1.05;a.w=a.T;a.r=e.bi===3?165:128;a.sx=e.x;a.sy=e.y;a.z=HB.zc(e,p.x,p.y,a.r,a.T,.15,{fj:1});sfx('warn')}
   a.w-=dt;if(a.w>.42){a.z.x+=(clamp(p.x,60,WW-60)-a.z.x)*Math.min(1,dt*7);a.z.y+=(clamp(p.y,110,WH-70)-a.z.y)*Math.min(1,dt*7)}
   const f=1-clamp(a.w/a.T,0,1);e.x=a.sx+(a.z.x-a.sx)*f*f;e.y=a.sy+(a.z.y-a.sy)*f*f;e.z=Math.sin(Math.min(1,f*1.02)*Math.PI)*170;
   if(a.w<=0){e.z=0;g.shake=Math.max(g.shake,16);if(e.bi===3)HB.pool(e,e.x+rnd(-30,30),e.y+rnd(-30,30));a.c++;if(a.c>=a.N)return{op:1};a.ph0=0}},
  // 地響き：まわり一帯が赤い。主のふところだけが安全＝踏みこむ
  quake(e,a){if(!a.n){a.n=1;a.h0=(g.hl||[]).length;a.w=1.25;HB.zc(e,e.x,e.y,430,a.w,.17,{dn:118});sfx('warn');HB.say('dn','赤くない所は、主のふところ。踏みこめ！')}a.lock=1;if(!g.zn.some(z=>z.dn&&z.src===e)){if(!a.in&&(e.bi===5||HB.md()>1)){a.in=1;HB.zc(e,e.x,e.y,150,.72,.15);sfx('warn');return}if(a.in&&g.zn.some(z=>z.own&&z.src===e&&z.r===150))return;g.shake=18;const yo=e.bi===5&&(g.hl||[]).length===a.h0&&HB.yom('quake');if(yo)HB.yomC();return{op:yo?3:1.3}}},
  // 氷の息：柱が立つ
  fan(e,a,dt,p){a.t+=dt;if(a.n<a.N*2&&a.t>.15+a.n*.62){a.n++;const o=Math.atan2(p.y-e.y,p.x-e.x)+(a.n%2?0:Math.PI);for(const w of[-.62,-.2,.2,.62])for(let i=1;i<5;i++)HB.zc(e,e.x+Math.cos(o+w)*(50+i*82),e.y+Math.sin(o+w)*(50+i*82),44,.8+i*.08,.11);if(e.bi===1)for(const w of[-.25,.25])g.later.push({t:1.2,f:()=>HB.pillar(e.x+Math.cos(o+w)*250,e.y+Math.sin(o+w)*250)});sfx('swing')}if(a.t>.4+a.N*2*.62+.35)return{op:1.2}},
  rain(e,a,dt,p){a.t+=dt;const N=e.p2?10:8;if(a.n<N&&a.t>a.n*.26){a.n++;if(a.n%2)HB.zc(e,p.x+rnd(-40,40),p.y+rnd(-40,40),62,.9,.12,{bolt:e.bi===2});else{const q=a.n*2.4;HB.zc(e,e.x+Math.cos(q)*95,e.y+Math.sin(q)*95,78,.9,.12)}}if(a.t>N*.26+.95)return{op:1.1}},
  pillar(e,a,dt,p){a.t+=dt;if(!a.n){a.n=1;for(let i=0;i<3;i++){const q=R()*TAU;HB.pillar(p.x+Math.cos(q)*190,p.y+Math.sin(q)*190)}}if(a.t>.4)return{cd:.3}},
  // 吹雪：白い輪（柱のかげ）だけが安全。火の神器なら、走った先が安全になる
  buki(e,a,dt,p){if(!a.n){a.n=1;a.w=a.W=2.3-(HB.md()>2?.2:0);while(g.wl.filter(w=>Math.hypot(w.x-p.x,w.y-p.y)<330).length<2&&g.wl.length<7){const q=R()*TAU;HB.pillar(clamp(p.x+Math.cos(q)*rnd(150,230),90,WW-90),clamp(p.y+Math.sin(q)*rnd(150,240),150,WH-110),1)}
     const S0=g.wl.map(w=>{const q=Math.atan2(w.y-e.y,w.x-e.x);return{x:clamp(w.x+Math.cos(q)*62,50,WW-50),y:clamp(w.y+Math.sin(q)*62,80,WH-50),r:70}});g.zn.push(a.z={src:e,own:1,mv:'buki',bz:1,big:1,x:e.x,y:e.y,r:3000,t:a.w,m:a.W,d:0,f:.24,safe:S0,c:'#bff0ff'});sfx('warn');sfx('ice');const rn=HB.ran();{const n1=!SIM&&!g.kei&&!(S.tips||{}).bk;if(n1)S.tips=Object.assign({},S.tips,{bk:1});/* はじめての吹雪だけ、どうするかを技名の場所で言う（下の吹き出しは、白い輪にかぶる） */call(n1?'この吹雪は、斬れぬ！':rn?'渦吹雪':'吹雪','#bff0ff',n1?2.4:1.4,rn?'動く輪に、ついて行け':n1?'白い輪の中へ、走れ！':'白い輪の中へ');if(n1&&g.call)g.call.ky=1}a.lock=1;a.dir=R()<.5?-1:1;if(rn){a.z.t+=.35;a.w=a.W=a.z.t;a.z.m=a.z.t}}
    if(HB.ran()&&a.z)for(const s of a.z.safe){if(s.fire)continue;const r=Math.hypot(s.x-e.x,s.y-e.y),q=Math.atan2(s.y-e.y,s.x-e.x)+a.dir*Math.min(.42,120/Math.max(1,r))*dt;/* 主から遠い輪は、歩くより速く動いて、ついて行けなかった。歩いて追いつける速さまで（第17版） */s.x=clamp(e.x+Math.cos(q)*r,50,WW-50);s.y=clamp(e.y+Math.sin(q)*r,80,WH-50)}
    a.w-=dt;if(a.w<=0){g.wl=[];/* 白い輪（炎で開いた所は入れない）で受けきった人には、息切れを長く見せる（第17版） */const s1=a.z&&a.z.safe.some(s=>!s.fire&&Math.hypot(p.x-s.x,p.y-s.y)<s.r);if(s1){HB.te('wa',{mv:'buki'});HB.kby('wa');addBreak(e,BKO[2])}return{op:BKO[s1?1:0],w:'息が切れた！'}}},
  // 太鼓：糸でつながった3つの太鼓が、主を守る
  taiko(e,a,dt){a.t+=dt;if(!a.n){a.n=1;g.tkN=(g.tkN||0)+1;const id='T'+(g.lg=(g.lg||0)+1),n=a.N>1?a.N:3,o=R()*TAU,cx0=clamp(e.x,250,WW-250),cy0=clamp(e.y,330,WH-300);e.x=cx0;e.y=cy0;for(let i=0;i<n;i++){const q=o+i*TAU/n,t=spawnE(5,cx0+Math.cos(q)*165,cy0+Math.sin(q)*165);t.tk=1;t.ln=id;t.sh=0;t.max=t.hp=eHP(g.lv)*6;t.s*=1.3;t.r*=1.2}sfx('zap');call('雷太鼓','#ffe45e',1.2,has('spin')?'糸を「旋」で断て':'太鼓をたたき割れ');a.w=1.4;a.lock=1}
    const L=g.en.filter(q=>q.tk===1&&!q.dead);if(!L.length)return HB.cutAll(e);
    if(HB.ran()){const w=(e.p2?.62:.5)*dt*(a.dir=a.dir||(R()<.5?-1:1));for(const t of L){if(t.frz>0)continue;const q=Math.atan2(t.y-e.y,t.x-e.x)+w;t.x=e.x+Math.cos(q)*165;t.y=e.y+Math.sin(q)*165}HB.say('rn2','太鼓が、まわる。糸も動くぞ')}
    a.w-=dt;if(a.w<=0){a.w=2.1;const F=L.filter(q=>!(q.frz>0));for(let i=0;i<F.length;i++){const x=F[i],y=F[(i+1)%F.length];if(x!==y)HB.zl(e,x.x,x.y,y.x,y.y,26,.95,.12,{bt:1})}const p=P();HB.zc(e,p.x,p.y,62,.95,.1,{bolt:1});sfx('warn')}
    if(a.t>15){for(const q of L)q.dead=1;return{cd:.6}}},
  bolt(e,a,dt,p){a.t+=dt;const N=e.p2?11:8;if(a.n<N&&a.t>a.n*.22){a.n++;if(a.n%2)HB.zc(e,p.x,p.y,58,.8,.12,{bolt:1});else{const q=a.n*2.1;HB.zc(e,e.x+Math.cos(q)*100,e.y+Math.sin(q)*100,76,.8,.12,{bolt:1})}}if(a.t>N*.22+.85)return{op:1.1}},
  // 十字の雷：向きを変えて走る
  cross(e,a,dt){a.t+=dt;if(a.n<a.N&&a.t>a.n*.85){const o=a.n*.785+(e.p2?.4:0);for(let i=0;i<4;i++){const q=o+i*Math.PI/2;HB.zl(e,e.x,e.y,e.x+Math.cos(q)*620,e.y+Math.sin(q)*620,30,.9,.13,{bt:1})}a.n++;sfx('warn')}if(a.t>a.N*.85+.3)return{op:1.3}},
  // 燃えあがる：赤い輪をまとって迫る。待て。消えたら隙
  moe(e,a){e.moe=a.N+.7;e.mrT=.95;e.mrN=0;g.zn.push({src:e,own:1,keep:e.moe,m0:.7,fol:e,x:e.x,y:e.y,r:146,t:99,m:99,f:.12,d:0,c:'#ff5a1a'});sfx('ult');call('炎の構え','#ff7a3a',1.3,['setsu','koori','kagami'].some(KR.worn)?'触れるな。氷なら、消せる':'触れるな。燃えつきるのを待て');return{cd:.2}},
  lava(e,a,dt,p){a.t+=dt;if(a.n<3&&a.t>a.n*.5){a.n++;const x=p.x+rnd(-50,50),y=p.y+rnd(-50,50);HB.zc(e,x,y,70,.95,.12);g.later.push({t:.97,f:()=>{if(g.state==='play')HB.pool(e,x,y)}})}if(a.t>2)return{op:1}},
  // 闇の珠：大きな円が、追いかけてくる
  yami(e,a,dt,p){a.t+=dt;if(a.n<a.N&&a.t>a.n*.72){a.n++;HB.zc(e,p.x+p.vx*.3,p.y+p.vy*.3,104,1,.14);sfx('warn')}if(a.t>a.N*.72+.7)return{op:1}},
  /* 影分身：3体に分かれて囲む。灯の糸の先（灯が無ければ、足もとに影のある方）だけが本体。
     幻を斬ると、そこがはじける。どれも斬らずにいると、3方から光の線が来る */
  kage(e,a,dt,p){a.lock=1;if(!a.n){a.n=1;a.w=a.W=(HB.md()>2?2.1:2.6)+.35;a.fk=[];const X=clamp(p.x,250,WW-250),Y=clamp(p.y,340,WH-310),o=R()*TAU,k=R()*3|0;for(let i=0;i<3;i++){const q=o+i*TAU/3,x=X+Math.cos(q)*156,y=Y+Math.sin(q)*218;for(let j=1;j<4;j++)g.fx.push({k:'puff',x:e.x+(x-e.x)*j/4,y:e.y+(y-e.y)*j/4,t:-.03*j,d:.35,c:'#c08bff'});if(i===k){a.nx=x;a.ny=y}else a.fk.push({x,y})}e.x=a.nx;e.y=a.ny;g.zn=g.zn.filter(z=>!z.own);sfx('slow');call('影分身','#c9a0ff',1.3,g.en.some(l=>l.lamp&&!l.dead)?'灯の糸の先が、本体':'影のある方が、本体')}
   if(a.fi){if((a.w-=dt)<=0)return{op:1.1};return}
   for(const f of a.fk)if(p.dash&&Math.hypot(p.x-f.x,p.y-f.y)<e.r+14){f.d=1;HB.zc(e,f.x,f.y,96,.85,.11);sfx('kill');parts(f.x,f.y,'#8a4aff',16,260,7);if(!SIM)num(f.x,f.y-70,'幻だ！','#c9a0ff',1.5)}a.fk=a.fk.filter(f=>!f.d);
   if((a.w-=dt)<=0){a.fi=1;a.w=1.05;for(const b of [e,...a.fk]){const q=Math.atan2(p.y-b.y,p.x-b.x);HB.zl(e,b.x,b.y,b.x+Math.cos(q)*560,b.y+Math.sin(q)*560,28,.95,.13);g.fx.push({k:'puff',x:b.x,y:b.y,t:0,d:.4,c:'#c08bff'})}a.fk=[];sfx('warn')}},
  spiral(e,a,dt){a.t+=dt;const N=e.p2?20:14;if(a.n<N&&a.t>.2+a.n*.09){for(let w=0;w<a.N;w++){const q=a.n*.6+w*Math.PI,r=85+a.n*20;HB.zc(e,e.x+Math.cos(q)*r,e.y+Math.sin(q)*r,46,.85,.11)}a.n++}if(a.t>1.1+N*.09)return{op:1}},
  // 影狼の群れ：糸でつながった2頭が、いっしょに走る
  mure(e,a,dt){a.t+=dt;if(!a.n){a.n=1;g.tkN=(g.tkN||0)+1;const id='W'+(g.lg=(g.lg||0)+1);for(let i=0;i<(e.p2?3:2);i++){const q=i/3*TAU+R(),t=spawnE(3,clamp(e.x+Math.cos(q)*190,90,WW-90),clamp(e.y+Math.sin(q)*190,150,WH-110));t.tk=1;t.ln=id;t.sh=0;t.wf=1;t.max=t.hp=eHP(g.lv)*5;t.s*=1.35;t.r*=1.25}call('影狼','#c9a0ff',1.2,'糸を断てば、主がひるむ')}
    const L=g.en.filter(q=>q.tk===1&&!q.dead);if(!L.length)return HB.cutAll(e);a.w=(a.w||1.2)-dt;if(a.w<=0){a.w=1.9;const p=P(),q=L[a.n++%L.length],o=Math.atan2(p.y-q.y,p.x-q.x);HB.zl(e,q.x,q.y,q.x+Math.cos(o)*430,q.y+Math.sin(o)*430,30,.85,.13,{wf:q})}if(a.t>13){for(const q of L)q.dead=1;return{cd:.6}}},
  /* 三連の一閃（門の「狼の、本当の力」と、師匠の試練だけ）：3太刀、ちがう向きから来る。1太刀ごとに、青い輪がともる
       受けそこねても、つぎの太刀はまた受けられる。1太刀は軽い（3つとも受けそこねても、それだけでは倒れない） */
  tri(e,a,dt,p){a.lock=1;if(!a.got){a.got=[0,0,0];a.i=0;a.n3=0;a.k0=g.ki||0;a.h=0;a.dir=R()<.5?-1:1;g.trT=(g.trT||0)+1;g.triA=a;g.trW=HB.mkW();if(!SIM&&!g.kei&&!S.mtri){S.mtri=1;save()}if(!SIM)call('……','#dfe6ff',1.1,'',.2);sfx('slow')}
   if(a.wt>0){a.wt-=dt;if(a.wt<=0){a.i++;if(a.i<3)step3(a.i)}else return;if(a.i>2)return fin()}
   if(!a.ph0){a.ph0=1;a.w=a.W=[1.35,.98,1.25][a.i];a.z=HB.zl(e,e.x,e.y,e.x,e.y,46,a.w,.13,{is:1,tri:a.i+1,mv:'tri'});aim();sfx(a.i===2?'slow':'warn');if(a.i===2&&!SIM&&a.n3>1)call('……','#ffe9a8',.8,'',.2)}
   a.w-=dt;if(a.w>.4)aim();
   if(a.w<=0){const x=e.x,y=e.y;e.x=clamp(e.x+Math.cos(a.q)*400,80,WW-80);e.y=clamp(e.y+Math.sin(a.q)*400,140,WH-100);g.fx.push({k:'slash',x,y,x2:e.x,y2:e.y,t:0,d:.4,c:'#ffd85a',z:1.8});g.shake=Math.max(g.shake,15);sfx('cut');a.ph0=0;a.z=null;a.wt=.22;a.lh={i:a.i,t:g.t};(a.sw=a.sw||{})[a.i]=1}
   function aim(){const q=Math.atan2(p.y-e.y,p.x-e.x);a.q=q;a.z.x=e.x;a.z.y=e.y;a.z.x2=e.x+Math.cos(q)*900;a.z.y2=e.y+Math.sin(q)*900;e.face=Math.cos(q)<0?-1:1}
   // 影のように、カイのまわりへ回りこむ（2太刀目は背中がわ、3太刀目は正面のおく）
   function step3(i){const q0=Math.atan2(e.y-p.y,e.x-p.x),R1=i===2?.98:.9;let b=null;for(const w of [a.dir*(i===2?1.9:2.1),-a.dir*(i===2?1.9:2.1),a.dir*2.8,a.dir*1.3]){const x=p.x+Math.cos(q0+w)*168*R1,y=p.y+Math.sin(q0+w)*232*R1,X=clamp(x,75,WW-75),Y=clamp(y,130,WH-90),l=Math.hypot(X-p.x,Y-p.y);if(!b||l>b.l+30)b={X,Y,l}}
    for(let k=0;k<4;k++)g.fx.push({k:'puff',x:e.x+(b.X-e.x)*k/4,y:e.y+(b.Y-e.y)*k/4,t:-.03*k,d:.35,c:'#dfe6ff'});e.x=b.X;e.y=b.Y;e.fl=.12;sfx('swing')}
   function fin(){return HB.triEnd(e,a,'end')||{cd:.45}}},
  // 一閃：しずけさのあと、画面を貫く。見切れば、大きな隙
  issen(e,a,dt,p){if(!a.ph0){a.ph0=1;a.c=a.c||0;a.w=a.c?.9:1.35;const q=Math.atan2(p.y-e.y,p.x-e.x);a.q=q;a.z=HB.zl(e,e.x,e.y,e.x+Math.cos(q)*900,e.y+Math.sin(q)*900,44,a.w,.22,{is:1});a.lock=1;sfx('slow');if(!a.c&&!SIM)call('……','#dfe6ff',1,'',.2)}
    a.w-=dt;if(a.w>.4){const q=Math.atan2(p.y-e.y,p.x-e.x);a.z.x2=e.x+Math.cos(q)*900;a.z.y2=e.y+Math.sin(q)*900;a.q=q}
    if(a.w<=0){const x=e.x,y=e.y;e.x=clamp(e.x+Math.cos(a.q)*430,80,WW-80);e.y=clamp(e.y+Math.sin(a.q)*430,140,WH-100);g.fx.push({k:'slash',x,y,x2:e.x,y2:e.y,t:0,d:.4,c:'#ffd85a',z:2});g.shake=18;sfx('cut');a.c++;if(e.bi===5&&HB.ran()){const n=Math.atan2(p.y-e.y,p.x-e.x)+Math.PI/2,z=HB.zl(e,p.x-Math.cos(n)*420,p.y-Math.sin(n)*420,p.x+Math.cos(n)*420,p.y+Math.sin(n)*420,34,.78,.14,{is:1,mv:'issen'});HB.say('rn5','返し刃だ。もう一太刀 くる')}if(a.c>=a.N)return{op:1.6};a.ph0=0}},
 },
 // 糸の守り：主をつつむ紫のおおい。斬られるたびに、強く光って、はねかえす
 tate(e){const f=Math.max(0,1-(g.t-(g.itT??-9))/.3),r=e.s*.56+f*7,y=e.y-e.s*.06,G=cx.createRadialGradient(e.x,y,r*.55,e.x,y,r);G.addColorStop(0,'#7a35d000');G.addColorStop(1,'#7a35d0');cx.save();cx.globalAlpha=KG.calm()?.5:.5+f*.4;cx.fillStyle=G;cx.beginPath();cx.arc(e.x,y,r,0,TAU);cx.fill();cx.globalAlpha=.8;cx.strokeStyle='#e2bcff';cx.lineWidth=2.5+f*4;cx.stroke();cx.lineWidth=2;cx.globalAlpha=.55;cx.setLineDash([16,11]);cx.lineDashOffset=-g.t*26;cx.beginPath();cx.arc(e.x,y,r-9,0,TAU);cx.stroke();cx.restore()},
 cutAll(e){const yo=e.bi===5&&HB.yom('cut');g.cutN=(g.cutN||0)+1;HB.did('cut',g.cutBy);g.zn=g.zn.filter(z=>!z.own);HB.ki(1,'cut');/* 雷の主の糸は、氷なら凍って砕け、雷なら焼き切れる：主まで大きくくずれる */const hu=e.bi===2?HB.hue(g.cutBy,2,3):0;g.shake=20;sfx('brk');call(hu===2?'凍った糸が、砕けた！':hu?'雷が、糸を焼き切った！':'守りが消えた！',hu===2?'#8fe3ff':hu?'#ffe45e':'#ffd85a',1.1,'いまだ、斬れ');if(hu)parts(e.x,e.y,hu===2?'#bfeaff':'#ffe45e',34,480,8);if(yo)HB.yomC();HB.open(e,yo?4:hu?3.6:3);addBreak(e,hu?46:24);return null},
 pool(e,x,y){const L=g.zn.filter(z=>z.pl);if(L.length>4)L[0].keep=0;g.zn.push({src:e,own:0,pl:1,keep:7,m0:.45,x:clamp(x,40,WW-40),y:clamp(y,90,WH-50),r:58,t:99,m:99,f:.07,d:0,c:'#ff5a1a'})},
 pillar(x,y,q){if(g.wl.length>7)g.wl.shift();x=clamp(x,60,WW-60);y=clamp(y,110,WH-80);/* 柱どうしは、カイが通れるだけ空ける。くっついて立つと、間にはさまって、白い輪へ入れなかった（第17版） */for(let i=0;i<3;i++)for(const w of g.wl){const X=x-w.x,Y=y-w.y,D=Math.hypot(X,Y);if(D<104){const a=D>1?Math.atan2(Y,X):g.wl.length;x=clamp(w.x+Math.cos(a)*106,60,WW-60);y=clamp(w.y+Math.sin(a)*106,110,WH-80)}}g.wl.push({x,y,r:30,hp:2,t:0});if(!q){sfx('ice')}},
 // 疾走が氷の柱に当たる：火なら貫く
 wall(p,d){if(!g.wl||!g.wl.length)return null;const fire=g.st.elm===1||g.st.pw.blast||g.st.pw.aura;for(const w of g.wl)if(w.hp>0&&Math.hypot(w.x-p.x,w.y-p.y)<w.r+16&&d.hw!==w){d.hw=w;w.hp-=fire?2:1;parts(w.x,w.y,'#dff6ff',14,300,7);sfx('ice');g.shake=Math.max(g.shake,8);if(w.hp<=0){g.fx.push({k:'boom',x:w.x,y:w.y,t:0,d:.3,c:fire?'#ff9a5a':'#7fd0ff',z:90});for(const e of[...g.en])if(!e.dead&&Math.hypot(e.x-w.x,e.y-w.y)<110+e.r)hurtE(e,fire?3:1.6,{el:fire?1:2,nocrit:1,ch:1});g.wl=g.wl.filter(q=>q!==w);if(!fire&&!d.mk)return w}else if(!fire&&!d.mk)return w}return null},
 // 疾走の着地：火は吹雪に道をあけ、氷は溶岩を凍らせる
 land(p,d){{const e=g.boss;if(e&&e.hs&&!e.dead&&d.rd){/* 連打では出ない（見切りと同じ、ひと呼吸の間がいる） */const L=g.zn.filter(z=>z.bt&&z.line&&z.mv==='cross'&&z.t>0&&z.t<.5&&HB.cross2(z,{x:d.x,y:d.y,x2:p.x,y2:p.y})&&Math.abs(Math.sin(Math.atan2(z.y2-z.y,z.x2-z.x)-Math.atan2(p.y-d.y,p.x-d.x)))>.75);if(L.length)HB.cutB(e,L,'w:dash',1.2)}}const st=g.st,fire=st.elm===1||st.pw.blast||st.pw.aura||st.pw.erupt,ice=st.elm===2||st.pw.icefoot||st.pw.mirror;if(ice)HB.nami(st.pw.icefoot?'j:koori':st.elm===2?st.w&&st.w.j?'j:'+st.w.j:'e:2':'j:kagami',p.x,p.y,130,1);
  for(const z of g.zn){if(z.bz&&fire){/* 炎で開いた所は、同じ場所に重ねない。数がふえたら、古い炎の円から消す（前は、先頭の白い輪が消える事があった。第18版） */const F=z.safe.filter(s=>s.fire);if(!F.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<10)){z.safe.push({x:p.x,y:p.y,r:92,fire:1});if(F.length>5)z.safe.splice(z.safe.indexOf(F[0]),1)}if(!SIM)num(p.x,p.y-60,'炎が、吹雪を割る','#ff9a5a',1.3)}
   if(z.pl&&ice&&Math.hypot(z.x-p.x,z.y-p.y)<z.r+90){z.keep=0;parts(z.x,z.y,'#dff6ff',16,260,7);sfx('ice');if(!SIM)num(z.x,z.y-20,'凍った','#8fe3ff',1.2);if(g.boss&&g.boss.hs&&dist(z,g.boss)<230)addBreak(g.boss,8)}}},
 // 雷は、つながった相手へ伝う
 zap(e,mult,o){if(o.zz||!e.tk&&!e.lamp&&!e.gr&&!(e.boss&&e.hs)||g.zzT>g.t)return;g.zzT=g.t+.12;for(const q of [...g.en])if(q!==e&&!q.dead&&(q.tk||q.lamp||q.gr)){g.fx.push({k:'bolt',x:e.x,y:e.y-12,x2:q.x,y2:q.y-12,t:0,d:.22,c:'#ffe45e',s:R()*99,w:1.6});hurtE(q,Math.min(6,mult)*.9,{el:3,nocrit:1,ch:1,zz:1})}},
 /* 主の大技は、当たったあとも少しの間（HOT 秒）残る。走り抜ける一瞬だけでは、よけきれない */
 safe:z=>z.safe.some(q=>Math.hypot(q.x-P().x,q.y-P().y)<q.r+8),
 // 突進の赤い線（nop・hl の無い線）は「ここを走る」という予告だけで、当たるのは走ってくる体（第17版。前は、線の上にいるだけで走り出した瞬間に4.5%の傷を受け、そのあとの無敵で、体当たりのほうは当たっていなかった。線の傷のあとに見切れると、同じ突進で「見切り」と「被弾」の両方が付いた）
 // 主の隙が開くのと同時に当たる一撃（技のさいごの一撃）は、その時に中にいた人だけに残る。外から金の隙へ斬りこんだ人は、消えた床で傷つかない
 hot(z){if(z.nop||z.line&&!z.hl)return;(g.hz=g.hz||[]).push({z,t:HOT,o:z.src&&z.src.op>0&&!HB.inB(z)});HB.burn(z)},
 // いまカイが、その攻撃の当たる所にいるか（吹雪は、白い輪の外）
 inB(z){const p=P();return z.bz?!HB.safe(z):HB.inz(z,p.x,p.y,6)},
 burn(z){const p=P();if(p.leap||!HB.inB(z))return;const h=p.hp;g.lmv=z.mv||0;hurtP(0,z.x,z.y,'zone',0,z.wf||z.src,z.f?z.f*HB.pow():0)/* 第二章の主の床は f を持たない：床の決まりの、いちばん軽い傷（4.5%）のまま */;/* いっしょに置かれた床（氷の息の4列など）は、1つの一撃。どれかで傷を受けたら、のこりは見切れない（体が光っている間に来るので、傷も重ならない）。食らったすぐ後に「見切り」と出さないため（第17版） */if(p.hp<h)for(const y of g.zn)if(y!==z&&y.src===z.src&&y.mv===z.mv&&y.t<p.inv&&Math.abs(y.m-y.t-(z.m-z.t))<.04)y.hx=1},
 // はじめのゴウラはやさしく、アマツは重い。同じ相手に負けるほど、くやしさで傷が浅くなる
 pow(){if(g.pw0==null){if(g.kd)return g.pw0=KADO.pw();const o=g.te?null:rvO(g.area,g.dg);g.pw0=(g.first?.5:g.area===5?1.35:1)*[1,.88,.76,.66,.58][Math.min(4,o?o.n:0)]*(g.sho?SIS.D[g.area]:1)}return g.pw0},
 // 1コマごと：柱に体が当たる、残る床にふれる
 tick(dt){const p=P(),mb=HB.mkNow();if(g.triA&&g.boss&&g.boss.act!==g.triA)HB.triEnd(g.boss,g.triA,'cut');KR.mi();if(mb){if(g.mbE!==mb.e||g.t-(g.mbT||-9)>.1){g.mbS=g.t;g.mbN=(g.mbN||0)+1;sfx('mkr')}g.mbE=mb.e;g.mbT=g.t}if(g.boss&&g.boss.stg>0)g.boss.stg-=dt;if(g.hz&&g.hz.length&&!(g.ts>0)){for(const h of g.hz){h.t-=dt;if(h.t>0&&!h.o)HB.burn(h.z)}g.hz=g.hz.filter(h=>h.t>0)}for(const w of g.wl||[]){w.t+=dt;if(!p.dash&&!p.leap){const d=Math.hypot(p.x-w.x,p.y-w.y)||1,m=w.r+13;if(d<m){let nx=(p.x-w.x)/d,ny=(p.y-w.y)/d;const vx=p.vx||0,vy=p.vy||0,V=Math.hypot(vx,vy);if(V>30&&vx*nx+vy*ny<0){/* 柱に正面から歩くと、止まらずに横へすべって回りこむ。吹雪の白い輪は、主から見て柱のうら＝まっすぐ歩くと、ちょうど柱に当たる所にある（第17版） */const c=nx*vy-ny*vx,q=(c<0?-1:1)*Math.max(0,V*.9-Math.abs(c))*dt/m,C=Math.cos(q),Q=Math.sin(q),x=nx*C-ny*Q;ny=nx*Q+ny*C;nx=x}p.x=w.x+nx*m;p.y=w.y+ny*m}}}
  for(const z of g.zn){if(!z.keep&&z.keep!==0)continue;z.t=99;if(z.fol){if(z.fol.dead||!(z.fol.moe>0)){z.keep=0}else{z.x=z.fol.x;z.y=z.fol.y}}z.keep-=dt;if(z.keep<=0){z.t=0;z.line=1;z.nop=1;continue}z.m0-=dt;if(z.m0<=0&&!p.leap&&!p.dash&&!g.st.pw.aura&&Math.hypot(z.x-p.x,z.y-p.y)<z.r+2){g.lmv=z.fol?'moe':'lava';hurtP(0,z.x,z.y,z.fol?'moe':'zone',0,z.src,z.f)}}
  {const Q=g.en.filter(l=>l.lamp&&!l.dead);if(Q.length&&Q.every(l=>l.dk)){Q[0].dk=0;g.fx.push({k:'ring',x:Q[0].x,y:Q[0].y,t:0,d:.4,c:'#ffd85a',z:120});sfx('drop',2)}}
  for(const l of g.en)if(l.lamp&&!l.dead&&g.boss){const b=g.boss;l.la=(l.la||0)+dt*.7;const x=b.x+Math.cos(l.la)*205,y=b.y+Math.sin(l.la)*205;l.x+=(clamp(x,70,WW-70)-l.x)*Math.min(1,dt*2.4);l.y+=(clamp(y,130,WH-90)-l.y)*Math.min(1,dt*2.4)}},
 /* 目に見えている正しい動き（自動で遊ばせて測る時だけ使う） */
 hint(){const e=g.boss,p=P();if(!e||e.dead||!e.hs)return null;if(g.kd===3&&e.ic>0&&!(e.op>0)&&!e.km&&!(p.cl>0)&&dist(e,p)<330)return{k:'leap'};const D=dist(e,p),aw=(x,y,r)=>{const q=Math.atan2(p.y-y,p.x-x);return{x:clamp(x+Math.cos(q)*r,60,WW-60),y:clamp(y+Math.sin(q)*r,100,WH-80)}};
  const bz=g.zn.find(z=>z.bz);if(bz&&bz.m-bz.t>.45){if(bz.safe.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<s.r-14))return bz.t<1?{k:'wait'}:null;const s=bz.safe.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(bz.t<1.5&&s){const d=Math.hypot(s.x-p.x,s.y-p.y);return d>150?{k:'go',x:s.x,y:s.y}:{k:'wait',x:s.x,y:s.y}}}
  const dn=g.zn.find(z=>z.dn);if(dn&&dn.m-dn.t>.4){if(Math.hypot(dn.x-p.x,dn.y-p.y)<dn.dn-12)return dn.t<.5?{k:'wait'}:null;if(dn.t<.75&&dn.t>.3)return{k:'wait',x:dn.x,y:dn.y}}
  if(e.moe>0&&g.st.elm!==2&&!g.st.pw.icefoot&&!g.st.pw.kagami){const q=aw(e.x,e.y,235);if(D<185)return{k:'go',x:e.x+(q.x-e.x)*1.2,y:e.y+(q.y-e.y)*1.2,c:.35};return{k:'wait',...(D<230?q:{}),hold:D>=230&&has('iai')}}
  if(e.op>0&&e.op<e.opM-.2&&e.op>.7&&has('iai')&&p.iai)return{k:'go',x:e.x,y:e.y};
  if((g.en.some(q=>q.ln&&q.tk&&!q.dead&&dist(q,p)<290))&&has('spin')&&(p.cs||0)<=0)return{k:'spin'};
  const T=g.en.filter(q=>(q.tk||q.lamp&&!q.dk)&&!q.dead).sort((a,b)=>dist(a,p)-dist(b,p))[0];
  if(T&&!(e.op>0)&&!(e.brk>0))return{k:'atk',tx:T};
  if(e.ar&&has('leap')&&(p.cl||0)<=0&&D<540&&!(e.op>0))return{k:'leap'};
  return{k:'atk',tx:e}},
};
/* ---- 見た目 ---- */
/* 見切れない物の印（第16版）：色のほかに、斜めの縞を付ける。吹雪・残る床と炎・撃った主が倒れた火。
   どれも、青い輪は一度もともらない（判定は mkT。ここでは描くだけで、当たりも見切りも変えない） */
HB.nk=z=>!!(z.bz||z.keep!=null||!z.src||z.src.dead);
HB.sima=()=>{if(!HB.smP){const c=document.createElement('canvas');c.width=c.height=26;const x=c.getContext('2d');for(const [w,s] of [[8,'rgba(30,0,12,.62)'],[3,'rgba(255,214,206,.9)']]){x.strokeStyle=s;x.lineWidth=w;x.beginPath();for(const d of [-26,0,26]){x.moveTo(d-4,30);x.lineTo(d+30,-4)}x.stroke()}HB.smP=cx.createPattern(c,'repeat')}return HB.smP};
/* 吹雪から逃げる向き（第18版）。{k,a,s,x,y}＝k:'walk' 歩けばとどく／'dash' 1回弾けば入る／'dash2' もう一度弾く分までかけて入る　a:向き　s:めざす輪　x,y:弾いた時に着く所
   前は、いちばん近い輪の中心へまっすぐ指していたので、柱に当たって止まる・近すぎて通りすぎる、があった。
   いまは、疾走と同じ計算（dLn・dAm・dEx・柱の当たり）で「弾いたら、どこに着くか」を全部の向きで先に見て、いちばん外れにくい向き（とどく幅の、まん中）を出す。
   見せるだけ：乱数も使わず、当たりも動きも変えない */
HB.nigeSim=(P0,a,fire,dt)=>{let L=dLn(g.p.iai);a=dAm(P0,a,L);L=dEx(P0,a,L);const X=clamp(P0.x+Math.cos(a)*L,40,WW-40),Y=clamp(P0.y+Math.sin(a)*L,70,WH-40),TH=g.en.filter(e=>e.th&&!e.dead);for(let t=dt;;t+=dt){const f=Math.min(1,t/.13),q=1-(1-f)**2,x=P0.x+(X-P0.x)*q,y=P0.y+(Y-P0.y)*q;
  if(!fire)for(const w of g.wl||[])if(w.hp>0&&Math.hypot(w.x-x,w.y-y)<w.r+16){const b=Math.atan2(y-w.y,x-w.x);return{x:clamp(w.x+Math.cos(b)*(w.r+18),40,WW-40),y:clamp(w.y+Math.sin(b)*(w.r+18),70,WH-40),w:1}}
  for(const e of TH)if(Math.hypot(e.x-x,e.y-y)<e.r+20){const b=Math.atan2(y-e.y,x-e.x);return{x:e.x+Math.cos(b)*(e.r+26),y:e.y+Math.sin(b)*(e.r+26),w:1}}if(f>=1)return{x,y}}};
HB.nige=z=>z.ng=HB.nigeA(z);/* 前に出した案内をおぼえておき、行ったり来たりさせない */
HB.nigeA=function(z){const p=g.p,e=z.src,ac=e&&e.act,O=z.ng,fire=g.st.elm===1||g.st.pw.blast||g.st.pw.aura,st=g.st,N=72,mv=HB.ran()&&ac&&ac.dir?ac.dir:0,
  // 動く輪は、t秒あとの場所で見る
  at=(s,t)=>{if(!mv||s.fire||!e)return s;const r=Math.hypot(s.x-e.x,s.y-e.y),q=Math.atan2(s.y-e.y,s.x-e.x)+mv*Math.min(.42,120/Math.max(1,r))*t;return{x:clamp(e.x+Math.cos(q)*r,50,WW-50),y:clamp(e.y+Math.sin(q)*r,80,WH-50),r:s.r}},
  In=(q,t)=>{let m=-1e9,s=null;for(const o of z.safe){const c=at(o,t),d=c.r+4-Math.hypot(c.x-q.x,c.y-q.y);if(d>m){m=d;s=o}}return{m,s}};
 // もう輪の中：止まっている輪なら、案内はいらない。動く輪は、少しあとに外へ出てしまいそうなら、ついて行く向きを出す
 const V=Math.max(60,st.MS),C=s=>at(s,clamp(Math.hypot(s.x-p.x,s.y-p.y)/V,.12,Math.max(.12,Math.min(1.2,z.t))));if(HB.safe(z)){if(!mv||p.dash)return null;const t=Math.min(z.t,.4);if(z.safe.some(s=>{const c=at(s,t);return Math.hypot(c.x-p.x,c.y-p.y)<c.r-(O&&O.fo?22:4)}))return null;const s=z.safe.filter(s=>Math.hypot(s.x-p.x,s.y-p.y)<s.r+8)[0],c=at(s,t+.25),a=Math.atan2(c.y-p.y,c.x-p.x),o=O&&O.s===s&&O.k==='walk'?O.a:a;return{k:'walk',a:o+clamp(Math.atan2(Math.sin(a-o),Math.cos(a-o)),-.2,.2),s,fo:1}}
 // 歩いてとどくまで（動く輪は、着くころの場所で見る）
 let W=null;for(const s of z.safe){const c=C(s),d=Math.hypot(c.x-p.x,c.y-p.y),n=Math.max(0,d-s.r+8)-(O&&O.s===s?26:0);if(!W||n<W.n)W={n,s,c,d}}if(!W)return null;
 const near=W.n<(O&&O.k==='walk'?96:62),wk=W.n/V+.12<z.t,walk=()=>{const s=W.s;let a=Math.atan2(W.c.y-p.y,W.c.x-p.x),b=null;for(const w of g.wl||[]){const X=w.x-p.x,Y=w.y-p.y,D=Math.hypot(X,Y),f=X*Math.cos(a)+Y*Math.sin(a),k=X*Math.sin(a)-Y*Math.cos(a),R=w.r+17;if(D<1||f<0||f>W.d||Math.abs(k)>=R||b&&b.D<D)continue;/* 柱をよける側：いまの向きに近い方。まん中なら、前に出した側のまま */const S=Math.abs(k)<5&&O&&O.sd?O.sd:k<0?-1:1;b={D,S,a:Math.atan2(Y,X)+S*Math.asin(Math.min(1,R/D))}}return{k:'walk',a:b?b.a:a,s,sd:b?b.S:0}};
 if(near&&wk)return walk();
 // 1回弾いて入る向き。60コマでも30コマでも入る所だけを数え、続いている幅のまん中を出す
 const P0={x:p.x,y:p.y},G=[];for(let i=0;i<N;i++){const a=i/N*TAU,q=HB.nigeSim(P0,a,fire,1/60),r=HB.nigeSim(P0,a,fire,1/30),A=In(q,.13),B=In(r,.13);G.push({a,q,m:Math.min(A.m,B.m),s:A.s})}
 let best=null;for(let i=0;i<N;i++){if(!(G[i].m>0)||G[(i+N-1)%N].m>0)continue;let n=1;while(n<N&&G[(i+n)%N].m>0)n++;const c=Math.round(i+(n-1)/2),a=c/N*TAU,h=G[c%N];/* 本当に計算した向きだけを出す。間の半端な向きだと、寄せ（dAm）の境目をまたいで、着く所の印がずれる */if(!(h.m>0))continue;let v=Math.min(n,9);if(O&&O.k!=='walk'&&Math.abs(Math.atan2(Math.sin(a-O.a),Math.cos(a-O.a)))<.3)v+=4;/* 前に出した向きを、なるべく保つ */if(!best||v>best.v)best={k:'dash',a,v,n,s:h.s,x:h.q.x,y:h.q.y}}
 if(best&&(best.n>2||!wk))return best;if(fire){const a=Math.atan2(W.s.y-p.y,W.s.x-p.x),q=HB.nigeSim(P0,a,1,1/60);return{k:'dash',a,s:W.s,x:q.x,y:q.y}}
 if(wk)return walk();
 // どちらでも、とどかない：つぎの1回で入れる所へ、まず弾く
 let Z=null;for(let i=0;i<N;i+=3){const q=G[i].q;let m=In(q,.13).m;for(let j=0;j<N;j+=4)m=Math.max(m,In(HB.nigeSim(q,j/N*TAU,fire,1/60),.4).m);if(O&&O.k==='dash2'&&Math.abs(Math.atan2(Math.sin(G[i].a-O.a),Math.cos(G[i].a-O.a)))<.3)m+=20;if(!Z||m>Z.m)Z={k:'dash2',a:G[i].a,m,s:G[i].s,x:q.x,y:q.y}}return Z};
/* 安全な輪を、組の中では重ならないように分ける（ほかの輪にすっぽり入った輪は、いらない） */
HB.nuki=S=>{const G=[];for(let i=0;i<S.length;i++){const s=S[i];if(S.some((q,j)=>{const d=Math.hypot(q.x-s.x,q.y-s.y)+s.r;return j!==i&&(d<q.r||d<=q.r+.01&&(q.r>s.r+.01||j<i))}))continue;const L=G.find(L=>L.every(q=>Math.hypot(q.x-s.x,q.y-s.y)>=q.r+s.r));if(L)L.push(s);else G.push([s])}return G};
HB.under=function(){ // 床：残る赤い床・吹雪・柱
 for(const z of g.zn){if(z.keep>0){const on=z.m0<=0,q=.5+.5*Math.sin(g.t*9);cx.save();cx.translate(z.x,z.y);cx.scale(1,.86);if(z.pl){cx.fillStyle=on?'rgba(120,20,10,.85)':'rgba(255,24,44,.25)';cx.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU,r=z.r*(1+.08*Math.sin(i*2.3+g.t*2));cx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}cx.closePath();cx.fill();cx.fillStyle=HB.sima();cx.globalAlpha=on?.34:.5;cx.fill();cx.globalAlpha=1;cx.strokeStyle='#ff3a44';cx.lineWidth=4;cx.stroke();if(on){cx.globalCompositeOperation='lighter';cx.globalAlpha=.5+.2*q;cx.drawImage(glow('#ff5a1a'),-z.r*1.1,-z.r*1.1,z.r*2.2,z.r*2.2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}}
   else{const wk=z.fol&&z.fol.moe<=MOW;cx.fillStyle=wk?'rgba(255,190,90,.14)':on?`rgba(255,24,44,${.3+.1*q})`:'rgba(255,24,44,.14)';cx.strokeStyle=wk?'#ffd89a':'#ff3a44';cx.lineWidth=on?7:3;if(!on)cx.setLineDash([12,9]);cx.beginPath();cx.arc(0,0,z.r,0,TAU);cx.fill();if(!wk){cx.fillStyle=HB.sima();cx.globalAlpha=on?.4:.5;cx.fill();cx.globalAlpha=1}cx.stroke();cx.setLineDash([]);if(on)for(let i=0;i<12;i++){const a=i/12*TAU+g.t*1.6,h=(20+12*Math.sin(g.t*14+i*2))*(wk?.35:1);cx.fillStyle=i%2?'#ff7a2a':'#ffc04a';cx.beginPath();cx.moveTo(Math.cos(a-.12)*z.r,Math.sin(a-.12)*z.r);cx.lineTo(Math.cos(a)*z.r,Math.sin(a)*z.r-h);cx.lineTo(Math.cos(a+.12)*z.r,Math.sin(a+.12)*z.r);cx.fill()}}cx.restore()}
  if(z.bz){const f=clamp(1-z.t/z.m,0,1);/* 赤い危険は「どの輪の中でもない所」だけ。重なった輪は、組を分けて切りぬく（1つの道にまとめると、2枚重なった所が、また赤く塗られていた。第18版） */const X0=g.cam.x-VW,Y0=g.cam.y-VH;cx.save();for(const L of HB.nuki(z.safe)){cx.beginPath();cx.rect(X0,Y0,VW*2,VH*2);for(const s of L){cx.moveTo(s.x+s.r,s.y);cx.arc(s.x,s.y,s.r,0,TAU,true)}cx.clip('evenodd')}cx.fillStyle=`rgba(255,24,44,${.16+.26*f})`;cx.fillRect(X0,Y0,VW*2,VH*2);cx.fillStyle=HB.sima();cx.globalAlpha=.2+.16*f;cx.fillRect(X0,Y0,VW*2,VH*2);cx.restore();for(const s of z.safe){cx.strokeStyle=s.fire?'#ffb04a':'#fff';cx.lineWidth=5;cx.setLineDash([14,8]);cx.beginPath();cx.arc(s.x,s.y,s.r+Math.sin(g.t*8)*3,0,TAU);cx.stroke();cx.setLineDash([])}
   if(!SIM&&!(window.KG&&KG.calm()))for(let i=0;i<14+f*26;i++){const x=g.cam.x+((i*97+g.t*900)%(VW*1.3))-VW*.65,y=g.cam.y+((i*173+g.t*420)%(VH*1.2))-VH*.6;cx.strokeStyle='#ffffff'+(f>.6?'99':'55');cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-34,y-15);cx.stroke()}}}
 for(const w of g.wl||[]){const s=Math.min(1,w.t/.2);cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(w.x,w.y+10,w.r*1.1,w.r*.45,0,0,TAU);cx.fill();for(const [ox,h,k] of [[-15,54,.8],[14,62,.85],[0,86,1]]){cx.save();cx.translate(w.x+ox,w.y+12);cx.scale(s,s);cx.fillStyle=w.hp<2?'#a8d8f0':'#cdf0ff';cx.strokeStyle='#3a86b8';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(-13*k,0);cx.lineTo(-9*k,-h*.75);cx.lineTo(0,-h);cx.lineTo(11*k,-h*.7);cx.lineTo(13*k,0);cx.closePath();cx.fill();cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.moveTo(-3*k,-h*.85);cx.lineTo(-5*k,-8);cx.stroke();cx.restore()}}};
// 影分身の幻：姿は本体とまったく同じ。ちがいは、足もとの影と、灯の糸だけ
HB.kgDraw=function(e,o,dy){for(const f of HB.kgF(e)){const k=clamp((e.act.W-e.act.w)*5,0,1);cx.globalAlpha=k;spr('b'+e.bi,f.x,f.y+dy,e.s,P().x<f.x?-1:1,{...o});if(e.p2){cx.globalCompositeOperation='lighter';cx.globalAlpha=(.34+Math.sin(g.t*9)*.1)*k;const z=e.s*1.25;cx.drawImage(glow(B[e.bi].col),f.x-z/2,f.y-z*.62,z,z);cx.globalCompositeOperation='source-over'}cx.globalAlpha=1}
 // 三連の一閃：いま何太刀目か（青＝受けた／赤＝受けそこねた／白＝これから）。終わったあとも、すこしの間のこす
 if(HB.tri(e)&&e.act.got||e.tr3&&e.tr3.t>g.t){const a=HB.tri(e)&&e.act.got?e.act:{got:e.tr3.got,i:3},/* 三連の進みは、いつでも見える所に（上の体力の帯や、画面の外へ隠れない） */tx=clamp(e.x,g.cam.x-VW/2+48,g.cam.x+VW/2-(g.kei?48:112)),ty=clamp(e.y-e.s*.62-14,g.cam.y-VH/2+(g.kei?214:(HB.py||116)+22),g.cam.y+VH/2-150);for(let i=0;i<3;i++){const x=tx+(i-1)*30,y=ty,on=a.got[i],now=i===a.i&&!on&&a.ph0,z=now?11+Math.sin(g.t*14)*2:9;cx.save();cx.translate(x,y);cx.rotate(Math.PI/4);cx.fillStyle=on?'#38c4ff':i<a.i?'#8a2430':'#14060fcc';cx.strokeStyle=on?'#fff':now?'#fff':i<a.i?'#ff6a7a':'#ffffff88';cx.lineWidth=now?4:3;cx.beginPath();cx.rect(-z,-z,z*2,z*2);cx.fill();cx.stroke();cx.restore()}}};
HB.body=function(e){ // 主の体：氷の鎧・隙の輪・灯とのつながり・冷えたひび
 if(e.chl>g.t){const q=Math.min(1,(e.chl-g.t)*1.5),x=e.x,y=e.y-e.s*.18,z=e.s*.42;cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.5*q;cx.drawImage(glow('#5ac8ff'),x-z*1.6,y-z*1.6,z*3.2,z*3.2);cx.globalCompositeOperation='source-over';cx.lineCap=cx.lineJoin='round';for(const [w,c] of [[7,'#0a3a66'],[3,'#dff8ff']]){cx.lineWidth=w;cx.strokeStyle=c;cx.globalAlpha=.95*q;cx.beginPath();for(let i=0;i<6;i++){const a=i*1.05+.3;cx.moveTo(x+Math.cos(a)*z*.12,y+Math.sin(a)*z*.12);cx.lineTo(x+Math.cos(a+.3)*z*.5,y+Math.sin(a+.3)*z*.5);cx.lineTo(x+Math.cos(a-.12)*z*.78,y+Math.sin(a-.12)*z*.78);cx.lineTo(x+Math.cos(a+.16)*z*1.05,y+Math.sin(a+.16)*z*1.05)}cx.stroke()}cx.restore()}
 if(e.dead||e.born>0||e.km)return;const y=e.y-e.s*.18-(e.z||0);
 if(e.ic>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.5;const z=e.s*.72;cx.drawImage(glow('#7fd0ff'),e.x-z,y-z,z*2,z*2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';const n=10,k=e.ic/HB.icN(),br=HB.brth(e);e.icO=(e.icO||0)+((br?1:0)-(e.icO||0))*.18;const oq=.5+e.icO*.2;for(let i=0;i<n;i++){if(i/n>=k)continue;const a=i/n*TAU+g.t*.25,x=e.x+Math.cos(a)*e.s*oq,Y=y+Math.sin(a)*e.s*(oq-.04);cx.save();cx.translate(x,Y);cx.rotate(a+1.57);koriP(e.s*(i%2?.075:.095),e.s*(i%2?.15:.2),'#1f5f8c');cx.restore()}}
 /* 鎧が取れた間：青い結晶は無く、足もとに水たまりと、したたるしずく（火で溶けた時は、ふちに残り火） */
 else if(e.icM&&e.bi===1&&(e.op>0||e.brk>0)){const u=g.t-e.icM,z=e.s;cx.globalAlpha=Math.min(1,u*4)*.6;cx.fillStyle='#4aa0d8';cx.beginPath();cx.ellipse(e.x,e.y+z*.34,z*.42,z*.1,0,0,TAU);cx.fill();cx.strokeStyle='#d8f4ff';cx.lineWidth=2;cx.stroke();cx.globalAlpha=1;for(let i=0;i<5;i++){const q=(u*1.1+i*.37)%1,x=e.x+(((i*47)%100)/100-.5)*z*.72,Y=y-z*.05+q*z*.42;cx.fillStyle='#bfe9ff';cx.beginPath();cx.moveTo(x,Y-7);cx.quadraticCurveTo(x+5,Y+3,x,Y+5);cx.quadraticCurveTo(x-5,Y+3,x,Y-7);cx.fill()}if(e.icK===1)for(let i=0;i<4;i++)hiP(e.x+(i-1.5)*z*.22,e.y+z*.3+(i%2)*6,z*.11*(1+.15*Math.sin(g.t*11+i*2)),g.t*8+i)}
 if(e.moe>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.7+.2*Math.sin(g.t*20);const z=e.s*.95;cx.drawImage(glow('#ff5a1a'),e.x-z,y-z,z*2,z*2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 if(e.op>0||e.brk>0){const k=e.brk>0?clamp(e.brk/(e.brM||4.6),0,1):clamp(e.op/e.opM,0,1),z=e.r*1.5+Math.sin(g.t*16)*4,yo=HB.yoY(e.brk>0?e.brk:e.op);cx.globalCompositeOperation='lighter';cx.globalAlpha=e.bi===1?.22:.75;/* 白い竜に強い光を重ねると、体が白く飛んで見えない */cx.drawImage(glow('#ffd85a'),e.x-z*1.7,y-z*1.7,z*3.4,z*3.4);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.save();cx.translate(e.x,y);cx.rotate(g.t*1.4);cx.fillStyle='#ffe45e';cx.strokeStyle='#5a3a00';cx.lineWidth=2;for(let i=0;i<12;i++){cx.rotate(TAU/12);cx.beginPath();cx.moveTo(z*1.22,yo?-9:-6);cx.lineTo(z*(yo?i%2?1.56:1.82:1.34),0);cx.lineTo(z*1.22,yo?9:6);cx.closePath();cx.fill();cx.stroke()}cx.restore();cx.lineCap='round';cx.strokeStyle='#5a3a00';cx.lineWidth=yo?13:8;cx.beginPath();cx.arc(e.x,y,z*1.15,0,TAU);cx.stroke();cx.strokeStyle='#ffe45e';cx.lineWidth=yo?9:5;cx.beginPath();cx.arc(e.x,y,z*1.15,-Math.PI/2,-Math.PI/2+TAU*k);cx.stroke();cx.lineCap='butt'}
 for(const l of g.en)if(l.lamp&&!l.dead&&l.born<=0){if(HB.ran()){const z=l.s*.62;if(l.dk){cx.globalAlpha=.62;cx.fillStyle='#0a0014';cx.beginPath();cx.arc(l.x,l.y-l.s*.18,z*.82,0,TAU);cx.fill();cx.globalAlpha=1}else{cx.globalCompositeOperation='lighter';cx.globalAlpha=.8;cx.drawImage(glow('#ffd85a'),l.x-z*1.5,l.y-l.s*.18-z*1.5,z*3,z*3);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}}cx.strokeStyle='#c08bff88';cx.lineWidth=4;cx.setLineDash([9,8]);cx.lineDashOffset=-g.t*50;cx.beginPath();cx.moveTo(l.x,l.y-14);cx.lineTo(e.x,y);cx.stroke();cx.setLineDash([])}};
/* 時間の余裕（第17版。絵だけ。文字は足さない）
   ・主の金の輪：居合を溜める間がある時は、とげが長く、輪が太い。足りなくなったら、短く細くなる＝すぐ斬る
   ・見切りの赤い輪の内がわ：いまから指を置いて、青のうちに溜めが間に合う時だけ、金の点線。溜めている間は、金の線がのびて輪になる（とじたら、溜まった）。間に合わない短い予告では、何も出ない */
HB.yoY=t=>has('iai')&&t>Math.max(0,iaT()-(P().hl||0))+.4;
HB.yoD=function(b,d){if(!has('iai'))return;const p=P(),q=p.iai?1:Math.min(1,(p.hl||0)/iaT()),L=b.t-HB.mkX(b.z)-Math.max(0,iaT()-(p.hl||0));if(!p.iai&&L<.14)return;cx.save();cx.rotate(d*3-Math.PI/2);cx.lineCap='round';const r=36;
 if(q<.05){cx.globalAlpha=1;for(const[w,c]of[[7,'#4a3000'],[4,'#ffd85a']]){cx.lineWidth=w;cx.strokeStyle=c;cx.beginPath();for(let i=0;i<12;i++){const a=i*TAU/12;cx.moveTo(Math.cos(a)*r,Math.sin(a)*r);cx.arc(0,0,r,a,a+.2)}cx.stroke()}}
 else for(const[w,c]of(cx.globalAlpha=1,[[8,'#4a3000'],[4.5,p.iai?'#fff3b8':'#ffd85a']])){cx.lineWidth=w;cx.strokeStyle=c;cx.beginPath();cx.arc(0,0,r,0,TAU*q);cx.stroke()}
 cx.restore()};
/* カイのまわりの、見切りの輪（どの主の、どの攻撃でも同じ場所・同じ形）
   赤＝とぎれた輪が縮んでくる。まだ待つ　／　青＝つながった二重の輪と、相手への矢印。いま踏みこむ　／　金＝光のとげ（主のまわり。HB.body） */
HB.mkDraw=function(now){if(g.state!=='play'||g.cine)return;const p=P(),x=p.x,y=p.y-10;
 {/* 吹雪から逃げる案内：足あと＝歩けばとどく　矢羽＝弾く。着く所に小さな輪。二重の矢羽＝もう一度弾く分まで */const z=g.zn.find(z=>z.bz&&z.t>0);if(z&&!p.dash&&!p.leap){const Q=HB.nige(z);if(Q){const df=Math.atan2(Math.sin(Q.a-(z.nA??Q.a)),Math.cos(Q.a-(z.nA??Q.a)));z.nA=Math.abs(df)>.9?Q.a:(z.nA??Q.a)+df*.3;const A=z.nA,wk=Q.k==='walk',ag=p.dt0>g.t-(z.m-z.t),o=g.t*(wk?46:90),n=wk?19:17,h=(X,s)=>{cx.beginPath();cx.moveTo(X,-14*s);cx.lineTo(X+12*s,0);cx.lineTo(X,14*s);cx.lineTo(X+6*s,0);cx.closePath();cx.stroke();cx.fill()};
  cx.save();cx.translate(x,y);cx.rotate(A);cx.fillStyle='#fff';cx.strokeStyle='#2a4a78';cx.lineWidth=4;cx.lineJoin='round';
  if(wk)for(let i=0;i<4;i++){cx.globalAlpha=1-i*.08;cx.beginPath();cx.ellipse(40+i*n+o%n,(i-Math.floor(o/n))&1?-8:8,7.5,4.6,0,0,TAU);cx.stroke();cx.fill()}else for(let i=0;i<3;i++){cx.globalAlpha=1-i*.1;h(52+i*17+o%14,1.25)}cx.restore();
  if(!wk&&Q.x!=null){const X=Q.x,Y=Q.y-10;if(Math.hypot(X-x,Y-y)>130){cx.save();cx.globalAlpha=.95;cx.strokeStyle='#2a4a78';cx.lineWidth=7;cx.beginPath();cx.ellipse(X,Y+10,19,14,0,0,TAU);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=3.5;cx.stroke();if(Q.k==='dash2'){cx.translate(X,Y);cx.rotate(Math.atan2(Q.s.y-Y-10,Q.s.x-X));cx.strokeStyle='#2a4a78';cx.lineWidth=4;cx.fillStyle='#fff';h(28,.8);h(41,.8)}cx.restore()}}
  const t=wk?'あるいて':ag?'もう一度':'';if(t){const X=clamp(x+Math.cos(A)*(122+Math.abs(Math.cos(A))*24),g.cam.x-VW/2+44,g.cam.x+VW/2-44)+(Math.sin(A)<-.5&&y-120<g.cam.y-VH*.17?(x>g.cam.x+VW/4?-84:84)/* 上に向く時は、技の名前の下にかくれないよう、横に出す */:0),Y=Math.sin(A)<-.5&&y-120<g.cam.y-VH*.17?y-58:y+Math.sin(A)*126+6;cx.font='900 17px "Zen Kaku Gothic New","Hiragino Sans",sans-serif';cx.textAlign='center';cx.lineWidth=5;cx.lineJoin='round';cx.strokeStyle='#14264a';cx.strokeText(t,X,Y);cx.fillStyle='#fff';cx.fillText(t,X,Y)}cx.globalAlpha=1}}}
 if(!has('dodge'))return;
 if(now){const e=now.e,k=clamp((g.t-(g.mbS||0))/.08,0,1),q=Math.sin(g.t*30)*2,a=Math.atan2(e.y-p.y,e.x-p.x);cx.save();cx.translate(x,y);cx.globalCompositeOperation='lighter';cx.globalAlpha=.85;cx.drawImage(glow('#2ab8ff'),-92,-92,184,184);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;for(const [r,w,c] of [[46+q,11,'#06244a'],[46+q,7,'#38c4ff'],[46+q,2.5,'#fff'],[59+(1-k)*30,3.5,'#bff0ff']]){cx.lineWidth=w;cx.strokeStyle=c;cx.beginPath();cx.arc(0,0,r,0,TAU);cx.stroke()}
  cx.rotate(a);const s=(g.t*150)%14;for(let i=0;i<3;i++){const X=68+i*17+s;cx.globalAlpha=1-i*.22;cx.beginPath();cx.moveTo(X,-17);cx.lineTo(X+15,0);cx.lineTo(X,17);cx.lineTo(X+7,0);cx.closePath();cx.fillStyle='#fff';cx.strokeStyle='#0a5aa8';cx.lineWidth=5;cx.lineJoin='round';cx.stroke();cx.fill()}cx.restore();cx.globalAlpha=1;return}
 const W=HB.mkW(),kq=g.kei&&!g.kei.kae&&g.kei.k!=='tri'&&g.kei.k!=='kae'/* 敗因の稽古は、本番と同じ見え方 */,b=HB.mkT(W+(kq?1.75:.62));if(!b||p.dash||p.leap)return;const d=Math.max(0,b.t-W-HB.mkX(b.z)),r=46+d*(kq?74:120);cx.save();cx.translate(x,y);cx.globalAlpha=clamp(1.15-d*(kq?.4:1.1),.35,1);cx.rotate(-d*3);for(const [w,c] of [[9,'#3a0008'],[5,'#ff3a44']]){cx.lineWidth=w;cx.strokeStyle=c;cx.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2;cx.moveTo(Math.cos(a)*r,Math.sin(a)*r);cx.arc(0,0,r,a,a+1.06)}cx.stroke()}
 HB.yoD(b,d);cx.fillStyle='#ff3a44';cx.strokeStyle='#3a0008';cx.lineWidth=2;for(let i=0;i<4;i++){cx.save();cx.rotate(i*Math.PI/2+1.31);cx.beginPath();cx.moveTo(r+9,-9);cx.lineTo(r-9,0);cx.lineTo(r+9,9);cx.closePath();cx.stroke();cx.fill();cx.restore()}cx.restore();cx.globalAlpha=1};
/* 光の手前に、もう一度だけ描くもの：主の形（光が重なった時・見切りの青が出た時）と、攻撃の予告のふち */
HB.top=function(mkb){const e=g.boss,q=g.dn||0,D=e&&e._d;if(g.state!=='play'||kmUp())return;
 if(D&&!e.dead&&e.born<=0&&!g.cine){const bl=mkb&&mkb.e===e,w=IM[D[0]+'w'];
  if(bl&&w){/* 青の時だけ、主のふちを光らせる */cx.save();cx.globalAlpha=.9;for(const [a,b] of [[-3,0],[3,0],[0,-3],[0,3]]){const r=D[3]/Math.max(w.width,w.height);cx.save();cx.translate(D[1]+a,D[2]+b);if(D[4]<0)cx.scale(-1,1);if(D[5].rot)cx.rotate(D[5].rot);cx.drawImage(w,-w.width*r*D[5].sx/2,-w.height*r*D[5].sy,w.width*r*D[5].sx,w.height*r*D[5].sy);cx.restore()}cx.restore();spr(...D)}
  else if(q>.12&&!(e.belly>0)){cx.save();cx.globalAlpha=Math.min(.62,q*.95);spr(...D);cx.restore()}}
 const L_=g.fx.some(f=>COV[f.k]&&!f.nd&&f.t>=0);if(q<.08&&!mkb&&!L_)return;const p=P();let n=0;/* 技の光が1つでも出ていれば、予告のふちを光の手前に描く（第11版。前は、光が何枚も重なった時だけ） */cx.save();cx.lineJoin='round';
 for(const z of g.zn){if(z.keep!=null||z.bz||z.nop||z.t<=0||n++>26)continue;const ck=!!mkb&&(z===mkb.z||z.src===mkb.e&&z.t<=HB.mkW()&&HB.inz(z,p.x,p.y,16)),al=Math.min(1,(L_?.72:.4)+q*.9)*(ck?1:mkb?.55:1);cx.save();cx.globalAlpha=al;cx.beginPath();
  if(z.line){const a=Math.atan2(z.y2-z.y,z.x2-z.x),l=Math.hypot(z.x2-z.x,z.y2-z.y);cx.translate(z.e?z.e.x:z.x,z.e?z.e.y:z.y);cx.rotate(a);cx.rect(0,-z.w,l,z.w*2)}
  else{cx.translate(z.x,z.y);if(z.dn){cx.arc(0,0,z.dn,0,TAU);cx.moveTo(z.r,0)}else cx.scale(1,.82);cx.arc(0,0,z.r,0,TAU)}
  cx.lineWidth=6;cx.strokeStyle='rgba(20,0,8,.55)';cx.stroke();cx.lineWidth=2.6;cx.strokeStyle=ck?'#8fe4ff':'#ff5a66';cx.stroke();cx.restore()}
 cx.restore()};
// 主が画面の外にいる時：どちらから来るかを、画面のはしの矢じりで見せる（攻撃の前は赤、見切れる時は青）
/* 大事な合図が出ている間か：カイへの赤い輪・青い輪・三連・力くらべ。この間、技の名前は待つ（game.js の fxStep） */
HB.hush=function(){const e=g.boss;return!SIM&&!!e&&!e.dead&&(HB.tri(e)||!!e.km||!!HB.mkNow()||has('dodge')&&!!HB.mkT(HB.mkW()+.3))};
/* 主が画面の端や外にいる時だけ、線の攻撃の上に、向きの矢羽を流す（真ん中にいる時は、見れば分かるので出さない） */
HB.arrow=function(z,l){const s=z.e||z,x=s.x-g.cam.x+VW/2,y=s.y-g.cam.y+VH/2;if(x>64&&x<VW-64&&y>(HB.py||116)+40&&y<VH-90)return;const h=Math.min(20,z.w*.5),o=g.t*170%78;cx.lineJoin='round';for(let X=o+16;X<l;X+=78){cx.beginPath();cx.moveTo(X,-h);cx.lineTo(X+h*.9,0);cx.lineTo(X,h);cx.lineTo(X+h*.42,0);cx.closePath();cx.strokeStyle='#3a0008';cx.lineWidth=4;cx.stroke();cx.fillStyle='#ffd9dc';cx.fill()}};
/* カイ（と、見切りの輪）や、逃げこむ白い輪（吹雪）が、技の丸や助言の下に入ったら、その間だけ丸を薄くする。押せる所は変えない */
HB.veil=function(p){if(SIM||(HB.vn=(HB.vn||0)+1)%5)return;const c=cx.canvas.getBoundingClientRect(),k=c.width/VW;if(!HB.vr||HB.vn%60===0)HB.vr=['#ult','#bsp','#blp','#coach'].map(q=>{const e=$(q);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width?[q.slice(1),r.left,r.top,r.right,r.bottom]:null}).filter(Boolean);
 const x=c.left+(p.x-g.cam.x+VW/2)*k,y=c.top+(p.y-10-g.cam.y+VH/2)*k,m=30,Q=[[x,y,m]];for(const z of g.zn)if(z.safe&&!z.done)for(const s of z.safe)Q.push([c.left+(s.x-g.cam.x+VW/2)*k,c.top+(s.y-g.cam.y+VH/2)*k,s.r*k*.7]);const v=g.state==='play'?HB.vr.filter(r=>Q.some(q=>q[0]>r[1]-q[2]&&q[0]<r[3]+q[2]&&q[1]>r[2]-q[2]&&q[1]<r[4]+q[2])).map(r=>r[0]).join(' '):'';if(v!==HB.vv){HB.vv=v;document.body.dataset.veil=v}};
HB.edge=function(){const e=g.boss;if(!e||e.dead||e.born>0||g.state!=='play'||g.pro)return;const x=e.x-g.cam.x+VW/2,y=e.y-g.cam.y+VH/2,m=e.r*.35;if(x>-m&&x<VW+m&&y>-m&&y<VH+m)return;
 const T=(HB.py||110)+26,X=clamp(x,30,VW-30),Y=clamp(y,T,VH-170),a=Math.atan2(y-Y||y-VH/2,x-X||0),b=HB.mkNow(),at=!!e.act||g.zn.some(z=>z.src===e&&z.keep==null),c=b&&b.e===e?'#38c4ff':at?'#ff3a44':'#e8dcc0',s=1+(at?.14*Math.sin(g.t*16):0);
 cx.save();cx.translate(X,Y);cx.globalAlpha=.95;cx.rotate(a);cx.scale(s,s);cx.beginPath();cx.moveTo(22,0);cx.lineTo(-10,-19);cx.lineTo(-3,0);cx.lineTo(-10,19);cx.closePath();cx.lineJoin='round';cx.lineWidth=8;cx.strokeStyle='#14060f';cx.stroke();cx.fillStyle=c;cx.fill();cx.lineWidth=2;cx.strokeStyle='#fff';cx.stroke();cx.restore();g.egB=[X,24,Y+20,55,g.t]};
// 気合の炎：主の体力の下に3つ。ともる＝カイから飛んできて入る／消える＝灰になって散る／力くらべ＝ぶつかる所へ飛んで、押す力になる
HB.fl=function(x,y,s,on,a=1){cx.save();cx.translate(x,y);cx.scale(s,s);cx.globalAlpha=a;cx.beginPath();cx.moveTo(0,-11);cx.quadraticCurveTo(9,-1,6,6);cx.quadraticCurveTo(0,12,-6,6);cx.quadraticCurveTo(-9,0,-3,-4);cx.quadraticCurveTo(-1,-6,0,-11);cx.fillStyle=on===2?'#8b8496':on?'#ff7a2a':'#0008';cx.fill();cx.strokeStyle=on===2?'#d8d2e0':on?'#ffe45e':'#fff6';cx.lineWidth=2;cx.stroke();cx.restore()};
HB.pips=function(){const e=g.boss;if(!e||!e.hs||e.dead||g.kei||g.state==='dead')return;const n=g.ki||0,F=g.kiF||[];if(!n&&!F.length&&!HB.kiCan())return;
 const Y=HB.py||116,X=i=>VW-26-(2-i)*22,sx=x=>x-g.cam.x+VW/2,sy=y=>y-g.cam.y+VH/2,glo=(x,y,z,c,a)=>{cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=a;cx.drawImage(glow(c),x-z,y-z,z*2,z*2);cx.restore()};
 for(const f of F)f.t+=Math.min(.05,(g.kiFt?performance.now()-g.kiFt:16)/1000);g.kiFt=performance.now();g.kiF=F.filter(f=>f.t<f.d);
 const fly=i=>F.some(f=>!f.out&&!f.go&&f.i===i&&f.t<f.d*.8);
 for(let i=0;i<3;i++){const on=i<n&&!fly(i),q=on&&g.t-(g.kiT||-9)<.75&&i===n-1?1+.8*clamp(1-(g.t-g.kiT-.34)/.3,0,1)*(g.t-g.kiT>.34?1:0):1;if(q>1)glo(X(i),Y,34*q,'#ffb03a',.8);HB.fl(X(i),Y,q,on?1:0)}
 for(const f of F){const k=clamp(f.t/f.d,0,1);
  if(f.out){const x=X(f.i);HB.fl(x+Math.sin(k*9)*3,Y-k*20,1+.7*k,2,1-k);cx.save();cx.globalAlpha=(1-k)*.9;cx.strokeStyle='#ff4a5a';cx.lineWidth=3;cx.beginPath();cx.arc(x,Y,10+k*16,0,TAU);cx.stroke();cx.fillStyle='#b8b0c4';for(let j=0;j<4;j++){cx.beginPath();cx.arc(x+Math.sin(j*2.1+k*4)*(6+k*12),Y-6-k*(18+j*8),2.6*(1-k)+.6,0,TAU);cx.fill()}cx.restore()}
  else if(f.go){const q=clamp((f.t-f.dl)/(f.d-f.dl),0,1);if(f.t<f.dl){HB.fl(X(f.i),Y,1.3,1);continue}const u=q*q,x0=X(f.i),x1=sx(f.x),y1=sy(kmUp()?kmY(g.boss.km):f.y),x=x0+(x1-x0)*u+Math.sin(q*Math.PI)*-46,y=Y+(y1-Y)*u;for(let j=3;j--;){const w=Math.max(0,q-j*.06),v=w*w;glo(x0+(x1-x0)*v+Math.sin(w*Math.PI)*-46,Y+(y1-Y)*v,26-j*5,'#ff8a2a',.5)}HB.fl(x,y,1.3+1.2*q,1)}
  else{const u=1-(1-k)**2,x0=sx(f.x),y0=sy(f.y),x=x0+(X(f.i)-x0)*u+Math.sin(k*Math.PI)*38,y=y0+(Y-y0)*u;glo(x,y,30,'#ff8a2a',.6);HB.fl(x,y,1.9-.9*k,1)}}};
