'use strict';
/* ===== 本編と、カイの夢（神器合戦）の行き来（第12版）=====
   本編が主役。合戦へは誘わない（赤い点・常設の帯・起動時の案内は、出さない）。入口は3か所で、名前と絵は同じ「神器合戦」：
     出陣の下段の「合戦」／メニュー（タイトルと出陣）／初めて手に入れた神器の戦果の、控えめな札
   ・はじめての人（YM.met() が偽）には、押した時だけ、短い紹介を1枚。準備に入った人には、もう出さない（印は合戦の記録の prs。紹介を見ただけでは付かない）
     神器を持っている人＝その神器が仲間に変わる絵（intro）。まだ1つも持っていない人（はじめは欠片だけ）＝いま戦える子と、これから仲間になる子の絵（yet。第13版）
   ・遊んだ事のある人は、1回押せば準備の画面へ
   ・ここに置く言葉（NAKAMA）は、合戦の仲間（gassen.js の U・rolOf）と同じ役割にする。tools/yume_test.js で突き合わせる
   合戦から狩りに来た時の行き先は S.ym に1つだけ：{j 神器, s 節, t 編成の枠, k 出発した時に使えた仲間（合戦の記録がまだ無い人だけ）, a 狩場, d 危険度, o{a,d,aim} もともと選んでいた物, ts 決めた時}
     決めた時（YM.start）だけ書く。もどる・やめる・2日たつ、のどれかで消える。もともとの選択に戻すのは、その後で自分で選び直していない時だけ（YM.end） */
const NAKAMA={homura:['atk','火をまとう斬り手'],setsu:['aid','凍らせて止める助っ人'],naru:['big','雷を落とす大物'],ryu:['big','一直線に貫く大物'],kuro:['big','月で刈りとる大物'],hoshi:['far','遠くから札を撃つ子'],senri:['atk','いちばん速い斬り手'],tama:['far','霊に強い、遠くの撃ち手'],fukai:['wall','倒れない壁'],koori:['aid','まわりを凍らせる助っ人'],kagami:['aid','霊に強い助っ人'],kara:['far','矢を撃ちつづける子'],raishin:['far','鉄も砕く撃ち手'],hgoromo:['wall','燃える壁'],funka:['big','地面を噴火させる大物'],kage:['atk','影と2体で出る斬り手'],shura:['big','追いこまれるほど強い大物'],fukujin:['aid','だんごをふやす助っ人'],shio:['far','大波を呼ぶ撃ち手'],kaze:['aid','竜巻で遅くする助っ人'],ibara:['aid','茨で返す助っ人'],gasha:['big','大きな拳の大物'],yata:['big','最前線へ跳ぶ大物'],hi:['big','太陽で焼く大物'],mumei:['big','どの敵にも強い大物'],tetsu1:['big','鉄を砕く大物'],tetsu2:['far','鉄に強い撃ち手'],haya:['atk','雷の速さの斬り手']};
const YM={
 N:'神器合戦',
 face:()=>YF()?'art/yuru/n_bgreat.webp':'art/n_bgreat.webp',
 im:j=>YF()?`art/yuru/n_${j}.webp`:iicon({j}),
 on:()=>!!S.clear[0],
 gs(){try{return JSON.parse(localStorage.getItem(TM?'jingi.gstest':'jingi.gs')||'null')||S.gs||{}}catch(e){return S.gs||{}}},
 met(){const G=YM.gs();return !!(G.prs||Object.keys(G.clr||{}).length)},
 url:q=>'gassen.html?'+Object.entries(Object.assign({pr:1},q)).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&')+(TM?'&test':''),
 go(q){if(YM.lk)return;YM.lk=1;setTimeout(()=>YM.lk=0,1500);save();location.href=YM.url(q)},
 // いっしょに準備へ行く子：いま着けている神器 → 持っている神器
 pick(){const L=S.inv.filter(i=>i.j&&NAKAMA[i.j]),w=['w','h','b','f','c'].map(k=>L.find(i=>i.id===S.eq[k])).find(Boolean)||L[0];return w?w.j:null},
 enter(j){sfx('ui');if(YM.y())return YM.sheet();YM.met()?YM.go(j?{j}:{}):(k=>k?YM.intro(k):YM.yet())(j||YM.pick())},
 // はじめての紹介：刀の炎と、仲間の頭の炎が、同じ場所で光る。閉じれば、もとの画面のまま（何も書かない）
 intro(j){const n=j?sn(j):'狩った神器',c=j&&EL[JEL[j]]?EL[JEL[j]].c:'#ff8a3a',o=popK(`<div class="ymi ${j==='homura'?'hm':''}" style="--c:${c}">${j?`<img class="k1" src="${iicon(JI.own(j)||{j})}" alt="">`:''}<img class="k2" src="${j?YM.im(j):YM.face()}" alt=""><i></i></div>
  <small class="yms">カイの夢　${YM.N}</small><h2>${n}が、<u>仲間になって戦う</u></h2><p class="ymp"><u>仲間を呼んで、敵の城をこわそう。</u><u>カイは、なぞって助太刀！</u></p>
  <ul class="ymk"><li>いつでも、この画面に戻れる</li><li>福玉は、本編と共通</li><li>準備では、気力を使わない</li></ul>
  <button class="cta" id="ymg"><b>${j?n+'と':''}出陣準備へ</b></button><button class="txt" id="ymc">閉じる</button>`);
  $('#ymg').onclick=()=>{sfx('ui');YM.go({j,fi:1})};$('#ymc').onclick=()=>{sfx('ui');o.hidden=true};return o},
 /* まだ仲間になる神器を持っていない人の紹介（第13版）
    ・FR＝だれでも、はじめから使える仲間（合戦の START のうち、いちばんはじめの節で出せる子。tools/yume_test.js で突き合わせる）
    ・next()＝つぎに仲間になりそうな神器：狙っている物 → 欠片がいちばん多い物 → はじめの地の主の物。いま狩りに行ける地の物だけ */
 FR:[['bokuto','木刀'],['katana','刀']],
 next(){const ok=j=>NAKAMA[j]&&J[j]&&j!=='mumei'&&!J[j].ev&&!J[j].mo&&(!J[j].ch||ch2())&&!hvJ(j)&&(w=>!w.any&&unlocked(w.a))(where(j)),f=j=>S.frag[j]||0,L=Object.keys(NAKAMA).filter(ok);return S.aim&&ok(S.aim)?S.aim:L.sort((a,b)=>f(b)-f(a)||(b===B[0].j)-(a===B[0].j))[0]||null},
 pips:n=>`<p class="ymf" aria-hidden="true">${Array.from({length:FRAG},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</p>`, // 欠片を、数えられる粒で
 yet(){const j=YM.next(),n=j?sn(j):'',w=j&&where(j),fr=j?Math.min(FRAG,S.frag[j]||0):0,ful=j&&w.boss&&fr>=FRAG,c=j&&EL[JEL[j]]?EL[JEL[j]].c:'#ff8a3a',T=YM.FR.map(x=>x[1]).join('と'),
   o=popK(`<small class="yms">カイの夢　${YM.N}</small><h2><u>${T}で、</u><u>もう戦える</u></h2><p class="ymp"><u>仲間を呼んで、敵の城をこわそう。</u><u>カイは、なぞって助太刀！</u></p>
  <div class="ymy"><div class="ymt">${YM.FR.map(([k,t])=>`<figure><img src="${YM.im(k)}" alt=""><figcaption>${t}</figcaption></figure>`).join('')}</div>
  ${j?`<div class="ymz" style="--c:${c}"><em>未加入</em><div><img class="z1" src="${iicon({j})}" alt=""><i>→</i><img class="z2" src="${YM.im(j)}" alt=""></div><b>${n}</b>${w.boss?`<small>${ful?'欠片が、そろっている！':`欠片　<strong>${fr}/${FRAG}</strong>`}</small>${YM.pips(fr)}<p>${ful?'<u>よみがえらせると、</u><u>この子も仲間に</u>':'<u>欠片がそろうと、</u><u>この子も仲間に</u>'}</p>`:`<p><u>${A[w.a].n}の${w.n}が落とす。</u><u>手に入れると、この子も仲間に</u></p>`}</div>`:''}</div>
  ${ful?`<button class="cta" data-ex="${j}"><b>${n}を、よみがえらせる</b></button><button class="rsg" id="ymg"><b>${T}で出陣準備へ</b></button>`:`<button class="cta" id="ymg"><b>${T}で出陣準備へ</b></button>${j?`<button class="rsg" id="ymh"><b>${n}を狩りに行く</b><small>${A[w.a].n}　${w.n}</small></button>`:''}`}<p class="ymq"><u>準備だけなら、気力は使わない。</u><u>いつでも本編へ戻れる</u></p><button class="txt" id="ymc">閉じる</button>`);
  o.firstChild.classList.add('ymn0');$('#ymg').onclick=()=>{sfx('ui');YM.go({j,fi:1})};$('#ymc').onclick=()=>{sfx('ui');o.hidden=true;if(scr==='menu')render()};
  if($('#ymh'))$('#ymh').onclick=()=>{sfx('ui');o.hidden=true;if(YM.start(j,null,null))home()};
  exB(o,()=>{o.hidden=true;if(scr==='menu')render();YM.intro(j)});return o}, // よみがえらせたら、そのまま「仲間に変わる」紹介へ
 // 戦果の、控えめな札：初めて手に入れた神器の、使い道を決めたあとだけ（重ね・覚醒・借り物・試し斬りでは出ない。SR.nf が実物だけを返す）
 card(r,it){if(!it||SR.ask(r)||!NAKAMA[it.j]||!YM.on()||YM.y())return'';const n=sn(it.j),had=(YM.gs().own||{})[it.j];
  return`<button id="rym" class="ymb"><img src="${YM.im(it.j)}" alt=""><span><b>合戦で${n}に会う</b><small>${had?`夢の中の${n}も、強くなった`:`夢の中では、${NAKAMA[it.j][1]}`}</small></span><i class="ar"></i></button>`},
 bind(it){const b=$('#rym');if(b)b.onclick=()=>YM.enter(it.j)},
 // ===== 合戦のための狩り =====
 y(){const y=S.ym;if(!y)return null;if(!J[y.j]||!(Date.now()-y.ts<1728e5)||y.ts>Date.now()+6e4){YM.end();/* 2日たった狩りは、消す。自分で選び直していない狩場・危険度・狙いは、元にもどす */return null}if(y.s&&!YM.sid(y.s))y.s=null;return y},
 at:a=>(y=>!!y&&y.a===a)(YM.y()), // その地で、合戦のための狩りの途中か（ほかの地では、ふだんどおり進む）
 sid:s=>/^((真|奇|曜|催|お題)?\d{1,2}(-\d{1,2}(冠\d)?)?|はしご|大会)$/.test(s||'')?s:null, // 節の名前の形だけ通す（リンクから来た字を、そのまま画面に出さない）
 st:y=>/^[\d真]/.test(y.s||'')?'合戦'+y.s:'合戦',
 got:y=>!!hvJ(y.j)&&!y.h0,
 // 決めた時だけ、狙いと狩場を変える
 start(j,s,t){const w=where(j);if(!J[j]||w.any||!unlocked(w.a)||hvJ(j))return false;const p=YM.y(),k=p&&p.o&&S.area===p.a&&S.dg===p.d,/* 狩りの途中でもう一度来た時は、いちばんはじめに選んでいた物を引きつぐ */o={a:k?p.o.a:S.area,d:k?p.o.d:S.dg,aim:(p&&p.o&&S.aim===p.j?p.o.aim:S.aim)||null};goTo(w.a);S.aim=j;SD.wy=null;const G=YM.gs(),nw=!G.team;S.ym={j,s:s||null,t:t==null?nw?null:G.ts||0:+t,k:nw?YM.now():null,a:w.a,d:S.dg,o,ts:Date.now()};save();return true},
 // いま合戦で使える仲間（はじめの2体＋手に入れた事のある神器）。合戦を開いた事のない人は、これが最初の編成になる
 now:()=>[...YM.FR.map(x=>x[0]),...Object.keys(NAKAMA).filter(j=>hvJ(j)||S.jdex[j])],
 end(){const y=S.ym;delete S.ym;if(y&&y.o){if(S.area===y.a&&S.dg===y.d&&unlocked(y.o.a)){S.area=y.o.a;S.dg=clamp(y.o.d,1,mxD(y.o.a))}if(S.aim===y.j){if(y.o.aim&&J[y.o.aim]&&!hvJ(y.o.aim))S.aim=y.o.aim;else delete S.aim}}save()},
 // add：連れて帰る（準備の画面で、編成に入れる）
 back(add){const y=YM.y();if(!y)return;const q={st:y.s,tm:y.t,j:y.j,tk:y.k&&y.k.length?y.k.join('.'):null};if(add)q.add=1;YM.end();YM.go(q)},
 /* 狩りのあとの2つの道。どちらも、押したあとの編成を先に言う：加える＝いまの編成＋その子／変えない＝その子は控え */
 tm(y){if(/^(奇|お題)/.test(y.s||''))return null;const G=YM.gs(),T=G.team?y.t!=null&&(G.teams||[])[y.t]&&G.teams[y.t].length?G.teams[y.t]:G.team:y.k;return T&&T.length?T:null},
 nms(T){const f=k=>(YM.FR.find(x=>x[0]===k)||[])[1]||(NAKAMA[k]?sn(k):null);return T.length<4&&T.every(f)?`${T.map(f).join('・')}の${T.length}体`:`${T.length}体`},
 acts(y,big){const n=sn(y.j),to=/^[\d真]/.test(y.s||'')?y.s:'',T=YM.tm(y),in_=T&&T.includes(YM.uk(y.j));return big?SR.cta('ymA',`${n}を加えて${to?to+'の':''}準備へ`,!T?'編成は、準備の画面で決める':in_?'もう、編成にいる':T.length>9?'いっぱい（10体）。入れ替える子をえらぶ':YM.nms([...T,YM.uk(y.j)])+'になる')+`<button id="ymB" class="rsg"><b>編成を変えずに戻る</b>${T&&!in_?`<small>${YM.nms(T)}のまま。${n}は控え</small>`:''}</button><p class="ymq">気力は、出陣するまで使わない</p>`:`<button id="ymB" class="rsg"><b>${YM.st(y)}にもどる</b><small>${n}は、まだ</small></button>`},
 uk:j=>j, // 仲間の番号は、神器の番号と同じ（tools/yume_test.js で確かめる）
 bindA(o,f){/* 隠れている戦果にも同じ名前のボタンが残るので、渡された窓の中だけで探す */for(const[i,g]of[['#ymA',()=>YM.back(1)],['#ymB',()=>YM.back(0)],['#ymN',()=>{YM.end();f?f():home()}]])(b=>{if(b)b.onclick=()=>{sfx('ui');g()}})(o.querySelector(i))},
 // 支度の画面の1行と、そこから開く窓
 nt(){const y=YM.y();if(!y)return null;const n=sn(y.j);return{k:'ymn',h:YM.got(y)?`<b>${YM.st(y)}に、戻れる</b><small>${n}を手に入れた</small>`:`<b>${n}を狩る</b><small>${YM.st(y)}に、戻れる</small>`,f:YM.sheet}},
 sheet(){const y=YM.y();if(!y)return;const g=YM.got(y),n=sn(y.j),o=pop(`<h2 class="ph">${g?`${n}を、手に入れた`:`${n}を、狩る途中`}</h2><p class="lead">${g?'合戦の仲間になった。編成に加えると、呼べる。':`${A[y.a].n}の、${where(y.j).n}が落とす。`}</p><div class="gos">${g?YM.acts(y,1):YM.acts(y,0)}<button id="ymN" class="txt">${g?'本編をつづける':'この狩りを、やめる'}</button></div>`);YM.bindA(o,()=>{o.hidden=true;home()});return o},
 // 古い道（?hunt= だけで来た時）：何も変えずに、行くかどうかを聞く
 ask(j,s,t){const w=where(j),n=sn(j),d=goDg(w.a),o=pop(`<div class="dh"><img src="${iicon({j})}" class="${S.jdex[j]?'':'dm'}" alt=""><div><small class="lead">${YM.N}のための狩り</small><h2 class="ph">${n}</h2></div></div><p class="ymw"><u>${A[w.a].n}の</u><u><b>${w.n}</b>が落とす。</u>${s?`<br><u>手に入れたら、</u><u>${YM.st({s})}に戻れる。</u>`:''}</p><div class="gos">${SR.cta('ymH','狩りに行く',`${A[w.a].n}　危険度 ${d}`)}<button id="ymX" class="txt">いまは、やめる</button></div>`);
  $('#ymH').onclick=()=>{sfx('ui');o.hidden=true;if(YM.start(j,s,t))home()};$('#ymX').onclick=()=>{sfx('ui');o.hidden=true}},
 // 開いた時の行き先（index.html?to=home … 合戦の「本編へ」。タイトルを挟まず、もとの支度へ）
 to:(m=>m?m[1]:null)(/[?&]to=(\w+)/.exec(location.search)),
 q(k){const m=new RegExp('[?&]'+k+'=([^&]*)').exec(YM.qs);try{return m?decodeURIComponent(m[1]):null}catch(e){return null}},qs:location.search,
 boot(){if(S.hg){/* 第11版の印（節は分からない） */const j=S.hg;delete S.hg;if(J[j]&&!hvJ(j)&&!where(j).any)S.ym={j,s:null,t:null,a:where(j).a,d:S.dg,o:null,ts:Date.now()};save();if(scr==='menu')render()}
  if(!YM.qs)return;const h=YM.q('hunt');if(h||YM.to)try{history.replaceState(null,'',location.pathname)}catch(e){}
  if(!h||!Object.hasOwn(J,h)||!Object.hasOwn(EKI,h)||!S.clear[0]||hvJ(h))return;const w=where(h);if(w.any||!unlocked(w.a))return;const s=YM.sid(YM.q('st')),t=/^\d$/.test(YM.q('tm')||'')?YM.q('tm'):null;$('#gate').hidden=true;$('#dt').hidden=true;
  if(YM.q('ok')==='1'&&YM.start(h,s,t)){home();if(w.boss&&(S.frag[h]||0)>=FRAG)jPop(h);/* 欠片がそろっている時は、狩りでなく、よみがえらせる所へ */}else{home();YM.ask(h,s,t)}},
};
// 中央に出す窓（紹介だけ）。ほかの窓と同じ #dt を使い、上の「閉じる」は出さない（下に1つ）
function popK(h){const o=pop(h);o.querySelector('.x').hidden=true;o.firstChild.classList.add('ymsh');return o}
