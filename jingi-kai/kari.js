'use strict';
/* 狩り（12/26 大型改修）：負けた主に「効く神器」を、自分で選んで取りに行く。
   ・どの神器が、どの主に、どう効くかは data.js の EKI（1本に1行）。ここは、その見せ方と手に入れ方
   ・負けた主に効く1本は、狩りに行けば1回で必ず手に入る（主1体・危険度1つにつき1本）。ほかの「狙い」は、狩り1回で欠片5つ＝3回で必ず
   ・雑魚が落とす神器は、狙っている時だけ「神器を背負った獣」が出て、そいつが持っている
   ・特定の神器がないと勝てない主は作らない（どの効き目も、技で同じことができる） */
const KRL=[ // 主ごとの、効く神器（左ほどすすめる）
 ['senri','kage','setsu'],
 ['homura','tama','ryu','hgoromo','kara'],
 ['setsu','naru','raishin','kagami','tama','koori'],
 ['setsu','kagami','koori','shura','kage','hgoromo','kara'],
 ['naru','raishin','hoshi','kuro','fukai','funka'],
 ['naru','hoshi','raishin','kuro','senri','shura','fukai','ryu','funka']];
// 主の技の名前と、よけ方（ひとこと）
// 第二章の神の技（負けた画面で、名前と、どうよけるか）
const MVN2={ring:['水の輪','輪のすき間へ、はじこう'],fan:['扇の波','主の横へ、まわろう'],tide:['大波','波の切れ目へ、はじこう'],tide3:['大津波','波の切れ目へ、はじこう'],gale:['かまいたち','主から、離れよう'],gale3:['大かまいたち','主から、離れよう'],charge:['突進','赤い線が出たら、横へはじこう'],vine:['茨','茨と茨の、間へはじこう'],vine3:['大茨','茨と茨の、間へはじこう'],rain:['天の雨','足を止めずに、はじき続けよう'],slam:['叩きつけ','赤い円が出たら、横へはじこう'],hand:['骨の手','赤い円が出たら、横へはじこう'],hand3:['骨の大手','赤い円が出たら、横へはじこう'],blink:['鏡うつり','主の横へ、まわろう'],blink4:['鏡の乱れ舞い','主の横へ、まわろう'],spiral:['うずまき','主から、離れよう'],sun3:['日輪','大きな円の、外へはじこう']};
const MVN={charge:['突進','赤い線が止まったら、横へはじこう'/* 線は、突っこむ .36秒前までカイを追う。出てすぐ横へ弾くと、線も曲がって当たる（第18版で測って、言葉を直した） */],slam:['跳びかかり','赤い円が出たら、横へはじこう'],quake:['地響き','主のふところへ、踏みこもう'],fan:['氷の息','円のすき間へ、はじこう'],rain:['降る氷','足を止めずに、はじき続けよう'],buki:['吹雪','白い輪の中へ、入ろう'],taiko:['太鼓の雷','太鼓をつなぐ糸を、断とう'],bolt:['落雷','足を止めずに、はじき続けよう'],cross:['十字の雷','赤い線と線の、間へはじこう'],moe:['炎の構え','炎が消えるまで、距離を取ろう'],lava:['溶けた床','赤い床から、すぐに出よう'],yami:['闇の珠','円の外へ、はじこう'],spiral:['うずまき','主から、離れよう'],mure:['影狼','2頭をつなぐ糸を、断とう'],issen:['一閃','当たる直前に、主へはじこう'],tri:['三連の一閃','青くなるたびに、主へはじこう'],kage:['影分身','影のある方だけを、斬ろう'],ware:['割れる道','主の真うしろを、追わない'],pillar:['氷の柱','赤い円が出たら、横へはじこう']};window.MVN1=MVN;
const KR={
 on:(a,d)=>typeof a==='number'&&a>=0&&a<6&&!omOn(a,d),
 L:a=>KRL[a]||[],
 has:j=>hvJ(j),          // いま手元にある（着けられる）
 got:j=>!!S.jdex[j],    // 図鑑：いちどでも手に入れた。福玉にかえても残る
 best:j=>S.inv.filter(i=>i.j===j).sort((a,b)=>(b.sp||0)-(a.sp||0)||(b.aw||0)-(a.aw||0)||b.lv-a.lv)[0],
 worn:j=>S.inv.some(i=>i.j===j&&isEq(i)),
 can(j,a){const q=where(j);return !q.any&&unlocked(q.a)&&(!q.boss||!!S.clear[q.a])&&!(q.boss&&q.a===a)},
 // その主に効いて、まだ持っていなくて、いま取りに行けるもの
 cand:(a)=>KR.L(a).filter(j=>!KR.has(j)&&KR.can(j,a)),
 // 負けた主のための1本か（1回の狩りで必ず）
 /* 保証の道は2つ。どちらも「主1柱につき、危険度1〜2で1回・3〜5で1回」を分け合うので、負けても勝っても数は同じ（わざと負ける得はない）
    ・くやしさ：負けた主に効く神器が、1回の狩りで必ず　・見抜いた：その主の極意（GOKU）を戦いの中で決めると、好きな神器が1回の狩りで必ず */
 used:(a,d)=>YK.mk(a,d)||!!YK.band(a,d),
 grudge:j=>!!YK.of(j), // 約束（yakusoku.js）。負けた主ごとに覚え、受け取るまで消えない
 // 見抜いた：ためられるのは1つ。使うまで、次は出ない（極意は、また決めればよい）
 mi(){if(g.miD||g.kd||!g.boss||g.boss.dead||g.te||g.esc||g.first||g.om||!KR.on(g.area,g.dg)||S.mt||KR.used(g.area,g.dg)||GOKU[g.area][1](g)<GOKU[g.area][2]||!KR.any())return;g.miD=1;S.mt=1;S.rvG=Object.assign({},S.rvG,{[g.area*100+g.dg]:1});if(!SIM){sfx('awaken');call('見抜いた！','#7dffb0',1.8,'図鑑でえらぶ神器が、1回で必ず');save()}},
 any:()=>J1.some(j=>!KR.has(j)&&KR.can(j,-1)),
 tok:j=>!!S.mt&&!!J[j]&&!J[j].ch&&KR.can(j,-1)&&!KR.has(j),
 need:j=>KR.grudge(j)||KR.tok(j)?1:Math.max(1,Math.ceil((FRAG-(S.frag[j]||0))/5)),
 sure:j=>!KR.has(j)&&(KR.grudge(j)||S.aim===j&&KR.tok(j)||S.aim===j&&(S.frag[j]||0)+5>=FRAG),
 /* 手に入れたわけと、欠片の出し入れ（第9版）。倒した時に、倒す前の数と今回の数から1回だけ決める。画面も保存も、この F をそのまま使う（足したあとの数で、もう一度きめない）
      add＝この戦いで拾った欠片　o.no＝神器の出ない戦い　o.pr＝色の約束・はじめの救済で必ず　o.ten＝天井
      why：yak 約束 → mi 見抜いた1本 → pr 色の約束・救済 → ten 天井 → frag 欠片が15そろった（狙っている時だけ）→ '' まだ（ふつうの抽選へ）
      先の約束で直接手に入った時は、欠片を使わない（増えた分も、そのまま残る）。約束・見抜きで受け取った時は、欠片は増えない */
 plan(j,add,o={}){const n0=S.frag[j]||0,own=KR.has(j),aim=S.aim===j&&!own,n=aim?Math.max(5,add):add,why=o.no||own?'':YK.of(j)?'yak':aim&&KR.tok(j)?'mi':o.pr?'pr':o.ten?'ten':aim&&n0+n>=FRAG?'frag':'',gain=why==='yak'||why==='mi'?0:n,use=why==='frag'?FRAG:0;return{j,n0,gain,why,use,left:n0+gain-use,nw:!S.jdex[j]}},
 put(F){if(F.why==='yak')YK.took(F.j);else if(F.why==='mi')delete S.mt;if(F.gain||F.use)S.frag[F.j]=F.left},
 /* 狩りの危険度：いまの地なら、選んでいる危険度のまま。別の地なら、越えた所まで（lo＝負けた画面から。負けた危険度で、もう一度狩らせない） */
 dg:(a,lo)=>!lo&&a===S.area?goDg(a):clamp(Math.min(lo?fitDg(a):goDg(a),Math.max(1,S.clear[a]||1)),1,mxD(a)),
 // 狩りに行く：迷わず、その場で始まる。d は、ボタンに書いた危険度。装備は替えない（第7版。前は、始まる直前に自動で着替えていた）
 go(j,d){const q=where(j),D=d||KR.dg(q.a);S.aim=j;YK.pick(j);S.area=q.a;S.dg=D;SR.tal();save();start(S.area,S.dg)},
 // 着ける：その主に効く神器を、空いた所や、効かない装備の所へ（着けた名前を返す）
 wear(a){const out=[];for(const j of KR.L(a)){if(!KR.has(j)||KR.worn(j))continue;const it=KR.best(j);if(!it)continue;const sl=it.k==='c'?['c1','c2']:[it.k];const free=sl.find(s=>{const o=eqItem(s);return !o||!(o.j&&KR.L(a).includes(o.j))&&!MQ.hold(s)});if(!free)continue;S.eq[free]=it.id;out.push(j)}return out},
 rdy:()=>!!S.rv&&KR.on(...S.rv)&&(KR.L(S.rv[0]).some(j=>KR.has(j))||KR.fx(...S.rv)>=1.5),
 // 手ごたえ：自動で遊ばせた時の勝ちやすさに合わせた言葉（％は出さない。数字は、装備の画面の「押す力」だけ）
 // 言葉の境目は、いろいろな装備で306回（ふつうの腕の自動操作）戦わせた結果から決めた：優勢＝9割より上、互角＝半分より上、手ごわい＝4回に1回より上（tools/word.js）
 fx:(a,d,v)=>(v==null?kmNow(a,d):v)*[1.19,1.73,1.79,1.56,2.51,4.04][a]*Math.pow(1.156,d-1),
 feel(a,d,v){const x=KR.on(a,d)&&d<6?KR.fx(a,d,v):v==null?kmNow(a,d):v;return KR.on(a,d)&&d<6?x>=1.5?['余裕','優勢']:x>=1.04?['互角','互角']:x>=.8?['強敵','手ごわい']:['強敵','格上']:x>=1?['余裕','優勢']:x>=.6?['互角','互角']:x>=.3?['強敵','手ごわい']:['強敵','格上']},
 /* --- 神器を背負った獣（雑魚が落とす神器を狙っている時） --- */
 // この狩りに出る獣：約束の1本（先）と、狙っている神器。同じ地で重なったら、どちらも出る
 nuL(){if(g.om||g.ev||g.fs||g.pro||g.esc||g.first)return[];const ok=j=>{if(!j||!J[j]||J[j].ev||J[j].mo||KR.has(j))return false;const q=where(j);return !q.boss&&!q.any&&q.a===g.area},y=YK.at(g.area);
  /* 狙いを変えていても、まだ1本をえらんでいなくても、出陣の画面で「必ず」と見せた物は、ここで待っている（前は、えらんでいないと獣が出ず、「つぎで、必ず」が何十回も続いた） */
  return[...new Set([y&&y.j,S.aim])].filter(ok)},
 nuJ:()=>KR.nuL()[0]||null,
 nu(){if(g.nuD)return;const L=KR.nuL();if(!L.length)return;g.nuD=1;L.forEach((j,n)=>g.later.push({t:(SIM?.1:2.4)+n*3,f:()=>{if(g.state!=='play')return;const p=P(),q=R()*TAU,e=spawnE(E.findIndex(x=>x.j===j),clamp(p.x+Math.cos(q)*270,90,WW-90),clamp(p.y+Math.sin(q)*290,150,WH-110));e.nu=j;e.sh=0;e.ln=0;e.max=e.hp=e.max*16;e.s*=1.9;e.r*=1.7;e.born=.8;g.cam.look=0;if(!SIM){call('神器を背負った獣！','#ffd85a',1.8,'「'+sn(j)+'」'+(KR.sure(j)?'を取り返せ':'の欠片を、はぎ取れ'));sfx('warn');g.shake=14}}}))},
 nuDie(e){const j=e.nu;g.nuK=1;const F=KR.plan(j,5);KR.put(F);if(F.why){S.pity[e.t]=0;const it=makeItem(g.lv,4,{j});(g.frq=g.frq||{})[it.id]=F;if(SIM||g.pull){getItem(it);return}PD.pull({x:clamp(e.x,90,WW-90),y:clamp(e.y,160,WH-190),it,t:0,bi:g.area,f:e.face,nu:1});save();mood='quiet'}
  else if(!SIM){num(e.x,e.y-60,'欠片 +'+F.gain,'#ffd85a',1.8);coach(`「${sn(j)}」　あと${KR.need(j)}回の狩りで、手に入る`)}},
 nuDraw(e){const s=e.s,q=.5+.5*Math.sin(g.t*5);cx.globalCompositeOperation='lighter';cx.globalAlpha=.42+.18*q;cx.drawImage(glow('#ffd85a'),e.x-s*.8,e.y-s*.85,s*1.6,s*1.6);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';const im=KR.im(e.nu);if(im&&im.width){const z=62;cx.save();cx.translate(e.x,e.y-s*.62+Math.sin(g.t*3)*5);cx.drawImage(glow('#ffffff'),-z*.7,-z*.7,z*1.4,z*1.4);cx.drawImage(im,-z/2,-z/2,z,z);cx.restore()}},
 im(j){const k='kr_'+j;if(!KR.ims)KR.ims={};if(!KR.ims[k]){const i=new Image();i.src=iicon({j});KR.ims[k]=i}return KR.ims[k]},
 /* --- 負けたわけ：戦いの中身から、いちばん効いた1つだけ --- */
 /* 名指しするのは、傷の合計がいちばん大きかった技。見切りのことを言うのは、その技に見切ろうとして当たった回が半分をこえた時だけ */
 mkw(t){if(!t||t[0]==='lava'||t[0]==='moe')return'';/* 溶けた床・燃える主は、待っても青くならない */const o=Object.entries(t[1].mk).sort((x,y)=>y[1]-x[1]),n=o.reduce((q,x)=>q+x[1],0);return n>1&&n>t[1].n/2?{hay:'輪が<b>青くなるまで待って</b>、主の方へはじく',ren:'<b>ひと呼吸おく</b>と、輪が青くなる',muki:'青くなったら、<b>主の方へ</b>はじく'}[o[0][0]]||'':''},
 // いちばん痛かった技（力くらべは除く）
 top(r){const T={};for(const h of r.hl||[])if(h.w!=='km'&&h.mv&&MVN[h.mv]){T[h.mv]=T[h.mv]||{n:0,f:0};T[h.mv].n++;T[h.mv].f+=h.f}return Object.entries(T).sort((x,y)=>y[1].f-x[1].f)[0]||null},
 /* 力くらべに負けたわけ（最後に押し負けた時の、実際の記録 g.kmF だけから話す）
    n 何度目か／ki 始まりの炎／got ともした数／lost 傷で消えた数／ago 最後に消えてから何秒／pv 前の力くらべで使った炎 */
 kmW(f,sh){const a=f.lost?(f.lost<2&&f.ago<9?'直前の被弾で':f.lost>1?'傷を受けるたびに':'傷を受けて')+(sh?'、炎を失った':f.lost>1?'、<b>炎が消えた</b>':`、<b>炎を1つ</b>失った`):f.ki?'':f.pv>0&&!f.got?sh?'炎は、前に使いきった':'炎は、前の力くらべで<b>使いきっていた</b>':!f.got?sh?'炎をともしてから、ぶつかれ':'炎を、まだ<b>ともしていなかった</b>':'';return a||(sh?'炎が、足りなかった':'')},
 // もし炎が ki つだったら（同じ速さで弾いて）押し返せたか
 kmIf(f,ki,rt,lag=KML){const M=[1,1.15,1.45,2];return kmSim(.4+[0,.14,.29,.46][ki],f.r/M[f.ki]*M[ki],f.f,ki,Math.max(.2,rt==null?f.rt:rt),lag)},
 /* 何が足りなかったか（第5版）。弾いた回数 f.fk は、力くらべの間に受け付けた数そのもの
      0回 → 1回 → 装備（炎が3つで、すぐに速く弾いても届かない） → 速さ（炎の数はそのままで、速く弾けば届く） → 炎 → 弱点・装備、の順に、はじめに当てはまった1つだけを言う
      「勝てた」とは言わない（計算は見つもり）。すすめる技は、会得している物・いま組めている合体技だけ */
 kmY(r){const f=r.kmF;if(!f||!f.can)return null;const ki=f.ki,m=r.wz&&r.wz.mk||0,n=f.fk==null?2:f.fk,w=weakOf(r.area,r.dg),wk=r.st.elm!==w&&!(r.tkn||[]).length,
   tip=has('iai')&&(m||!has('dodge'))?'金色の隙に<b>居合</b>を決めて、炎をともせ':has('dodge')?'<u>青くなった瞬間に</u><b>見切って</b>、<u>炎をともせ</u>':r.st.cb.length?'<b>合体技</b>を主に当てて、炎をともせ':'',
   top3=[.1,.2,.3,.45].some(l=>KR.kmIf(f,3,6,l))/* すぐに、とても速く弾いても届かない時だけ「装備が足りない」と言う */,fast=ki>2?top3:f.rt<3.2&&KR.kmIf(f,ki,4),q=KR.kmW(f),gear=wk?`「${EL[w].n}」の刃か神器なら、<b>もっと強く押せる</b>`:'いまの装備では、<b>押す力が足りない</b>',lv='つぎは　<u><b>装備</b>を整えて、</u><u>押す力を上げよう</u>';
  const[s,t]=n<1?['<u>ぶつかったら、</u><u><b>すばやくはじこう</b></u>',top3?'':'いまの装備では、押す力も足りない']:n<2?['1回押せた。<b>続けてはじこう</b>',top3?'':'いまの装備では、押す力も足りない']:!top3?[gear,lv]:fast?['もう少し<b>速く、何度も</b>はじこう','']:ki<3&&tip?[q||'<b>炎</b>が、足りなかった','つぎは　'+tip]:[gear,wk?'':lv];
  return{y:n<2||top3&&fast?'fast':!top3?'gear':ki<3&&tip?'fire':'gear',t:`<u>${f.n>1?f.n+'度目の':''}力くらべで、</u><u><b>押し負けた</b></u>`,x:`<div class="kmp"><span>始まりの炎</span>${[0,1,2].map(i=>`<i class="${i<ki?'on':''}"></i>`).join('')}<b>${ki}<small>/3</small></b><span class="kmn">はじいた</span><b>${n}<small>回</small></b></div>`,s,n:t,k:'km'}},
 // 主の守りを、破れていない
 wall(r,b,hp){if(b.bi===1&&!r.melN&&(r.icH||0)>=4&&hp>.55)return{t:'<b>氷の鎧</b>を、割りきれなかった',s:'火の神器なら、ひと太刀で溶ける',k:'ic'};
  if(b.bi===4&&!r.arN&&hp>.45)return{t:'<b>鎧</b>を、崩せなかった',s:'紫の灯を倒してから、「兜」で砕く',k:'ar'};
  if((b.bi===2||b.bi===5)&&!r.cutN&&(r.tkN||0)>0&&hp>.45)return{t:'<b>糸</b>を、断てなかった',s:'「旋」で、糸をまとめて断つ',k:'tk'};return null},
 tw(top,mk,T){const M=T[top[0]],n=top[1].n;return{t:top[0]==='moe'?`<u><b>燃えている主</b>に、</u><u>${n>1?n+'回':''}さわった</u>`:n>1?`<u>「<b>${M[0]}</b>」に、</u><u>${n}回当たった</u>`:`「<b>${M[0]}</b>」に当たった`,s:mk||M[1],k:mk?'mk':top[0],mv:top[0]/* 見切りに失敗した時も、もとの技を失わない（敗因の稽古 kaeshi.js） */}},
 why(r){const L=r.hl||[],b=r.boss,T={},MVN=r.area>5?MVN2:window.MVN1;let S0=0;for(const h of L){const k=h.w==='km'?'km':h.w==='moe'?'moe':h.mv||'';if(k){T[k]=T[k]||{n:0,f:0,mk:{}};T[k].n++;T[k].f+=h.f;if(h.mk)T[k].mk[h.mk]=(T[k].mk[h.mk]||0)+1}S0+=h.f}
  if(!b)return{t:'敵に<b>囲まれた</b>',s:has('spin')?'囲まれたら「旋」で払う':'一列に並んだ所を、斬りぬける',k:'mob'};
  const l=L[L.length-1],top=Object.entries(T).sort((x,y)=>y[1].f-x[1].f)[0],hp=b.hp/b.max,mk=KR.mkw(top);
  /* 守りを一度も破れず、ほとんど減らせていないなら、力くらべの前に、それがいちばんの理由 */const wl=KR.wall(r,b,hp);if(wl&&hp>.88)return wl;
  if(T.km&&(l&&l.w==='km'||top&&top[0]==='km'||T.km.f>=S0*.45))return KR.kmY(r)||{y:(r.kmR||0)<2.3?'fast':'gear',t:'力くらべで、<b>押し負けた</b>',s:r.st.elm!==weakOf(r.area,r.dg)&&!(r.tkn||[]).length?`弱点「${EL[weakOf(r.area,r.dg)].n}」の刃や、効く神器があると、強く押せる`:(r.kmR||0)<2.3?'もっと<b>速く、何度も</b>はじこう':'いまの装備では、<b>押す力が足りない</b>',k:'km'};
  /* 守り（氷・鎧・糸）を破れず、ほとんど減らせていない時は、それがいちばんの理由。少しは減らせているなら、いちばん痛かった技が先 */if(wl&&hp>.72)return wl;
  if(top&&top[1].n>1&&top[1].f>=S0*.5&&MVN[top[0]])return KR.tw(top,mk,MVN);
  if(wl)return wl;
  if(top&&top[1].n>=2&&MVN[top[0]])return KR.tw(top,mk,MVN);
  if(r.area<6&&(r.opT||0)<r.t*.1&&hp>.5)return{t:'<b>隙</b>に、斬りこめなかった',s:'主が金色に光ったら、斬る',k:'op'};
  /* 傷の3つに1つより多くを占める技だけ、名前を言う。散らばっている時は、技の名を決めつけない */return top&&MVN[top[0]]&&top[1].f>S0*.34?KR.tw(top,mk,MVN):{t:'<b>攻撃を受けすぎた</b>',s:'赤い所が出たら、外へはじこう',k:'zone'}},
 card(j,o={}){const q=where(j),n=KR.need(j);return`<button class="krc ${o.own?'own':''} ${o.top?'krt':''}" data-kr="${j}"><img src="${iicon(o.own?JI.own(j):{j})}" alt=""><span><b>${o.own?JI.nm(JI.own(j)):sn(j)}<i>${EKI[j].r}</i></b><small>${jw(EKI[j].t)}</small></span><em>${o.own?'着ける':`${A[q.a].n}<br>${dn(KR.dg(q.a,1))}<u>${n===1?'1回で必ず':'あと'+n+'回'}</u>`}</em></button>`},
 // 着ける枠。護符は、空き → 自分で選んでいない物 → この主に効かない物、の順にゆずってもらう
 slot1(it,a){if(it.k!=='c')return it.k;const C=['c1','c2'],nk=s=>{const o=eqItem(s);return !(o&&o.j&&KR.L(a).includes(o.j))};return C.find(s=>!eqItem(s))||C.find(s=>!MQ.hold(s)&&!eqItem(s).j)/* 神器より先に、ふつうの護符を替える（第9版） */||C.find(s=>!MQ.hold(s)&&nk(s))||C.find(nk)||C.find(s=>!MQ.hold(s))||'c2'},
 // 出陣の画面：この主に効く神器の列（金の枠＝着けている、明るい＝持っている、影＝まだ）
 strip(a,d){if(!KR.on(a,d)||!S.clear[0])return'';const L=KR.L(a),w=L.filter(j=>KR.worn(j)),h=L.filter(j=>KR.has(j)&&!KR.worn(j)),n=KR.cand(a),rv=rvO(a,d),X=[...w,...h,...n].slice(0,Math.max(w.length+h.length?Math.min(4,w.length+h.length+1):0,rv?4:w.length+h.length?0:2));if(!X.length)return'';
  return`<div class="eks"><small>${B[a].n.replace(/^(..)/,'$1<wbr>')}<br>に効く</small>${X.map(j=>`<button data-ek="${j}" class="${KR.worn(j)?'on':KR.has(j)?'own':'no'}" aria-label="${JI.nm(JI.own(j))}"><img src="${iicon(JI.own(j))}" alt="">${KR.has(j)&&!KR.worn(j)?'<i>着ける</i>':''}</button>`).join('')}</div>`},
 // ホームの知らせ：見抜いた1本。もうえらんであれば、行き先を。まだなら、図鑑へ
 mtl(a){if(!S.mt||!KR.any())return'';const j=KR.tok(S.aim)?S.aim:null,q=j&&where(j),h=q&&q.a===a;return j?`<button class="ykl ${h?'here':''}" data-yk="${j}"><img src="${iicon({j})}" alt=""><span><small>見抜いた1本</small><b>「${sn(j)}」</b></span><em>${h?'':A[q.a].n+'の<br>'}${q.boss?'主':'獣'}を倒せば、<u>必ず</u></em></button>`:`<button class="ykl" data-mt><span><small>主の技を、見抜いた！</small><b>神器を1つ、えらべる</b></span><em>1回の狩りで<br><u>必ず</u></em></button>`},
 bind(el,a){el.querySelectorAll('[data-mt]').forEach(e=>e.onclick=()=>{sfx('ui');dxT='j';home('dex')});el.querySelectorAll('[data-ek]').forEach(e=>e.onclick=()=>{const j=e.dataset.ek;sfx('ui');if(!KR.has(j)||KR.worn(j))return jPop(j);const P=Object.assign(MQ.sgJ(a,S.dg,j),{keep:1}),f=()=>{render();note(`「${JI.nm(JI.own(j))}」　${EKI[j].t}`)};if(!P.held.length&&!P.lost.length&&MQ.go(P))f();else MQ.cmp(KR.best(j),a,S.dg,f,null,{l:'替える物'})})},
};
