'use strict';
/* 門（12/26 大型改修）：第一章の終わりから、第二章がひらくまで
   ・アマツを初めて倒す → 師匠の声 → 残された柄が「無銘」になる → その場で振る → 門の奥の声（ひとつめの錠） → 結果の画面
   ・第二章は、門の錠5つ（TRI＝試練。門の危険度を上げても外れる）。錠がひとつ外れるたびに、門の奥の声がすこし聞こえる
   ・危険度を上げると、主の戦い方が変わる（KADO.tw）。硬くなるだけの段は作らない */
const MID=[['割れる道','走ったあとの道が、割れる'],['渦吹雪','安全な輪が、動く'],['回る太鼓','太鼓も糸も、まわりつづける'],['火の輪','炎の構えから、火の輪が広がる'],['双つ灯','光っている灯から、倒せ'],['返し刃','一閃のあと、もう一太刀くる']]; // 危険度3から（HB.ran）
const TWS=[ // 主ごと：危険度2で増える技／危険度3で借りてくる、別の主の技
 [['地響き','ふところへ、踏みこめ'],['溶けた床','グレンの技']],
 [['突進','横へ かわして、背を斬れ'],['落雷','ライゴウの技']],
 [['太鼓が4つ','糸も、4本'],['氷の柱','ヒョウガの技']],
 [['突進','燃えたまま、走ってくる'],['地響き','ゴウラの技']],
 [['地響き','ふところへ、踏みこめ'],['落雷','ライゴウの技']],
 [['連続の突進','2度目まで、待て'],['氷の息','ヒョウガの技']]];
const JOL=[ // 門の奥の声：錠が外れるたびに。1つめは、アマツ（＝狼になった師匠）と別れた、すぐあと
 [['','天喰いの門が、鳴っている。'],['','門の奥から、声がした。'],['？？？','……カイ。　来るな。','m'],['カイ','……師匠？','k'],['カイ','待てよ。じゃあ、今……','k'],['カイ','俺が斬ったのは、誰なんだ？','k']],
 [['？？？','獣は、わいて出たんじゃない。\n……だれかが、放ったんだ。','m'],['カイ','だれかって、だれだよ。','k']],
 [['？？？','祈るな、カイ。\n祈った者から、喰われていく。','m'],['カイ','師匠は、何と戦ってたんだ……','k']],
 [['？？？','わしは、ひとりで行く。\nカイには、言うな。','m'],['カイ','……聞こえてるよ、ばか師匠。','k']],
 [['？？？','半歩でいい。\n前へ、出ろ。','m'],['カイ','行くよ。　今度は、俺が。','k']]];
// 第五の錠で、三連の一閃を3つとも受けきっていた時の声（戦いの中で「半歩でいい。前へ、出ろ。」を、もう聞いている）
const JO5=[['？？？','……いい半歩だ、カイ。','m'],['カイ','聞こえてるよ、師匠。　ずっと。','k'],['カイ','行くよ。　今度は、俺が。','k']];
/* 門の錠（12/26 作り直し）：同じ六つの地を4周する代わりに、錠ごとに意味のちがう一戦。
   第一の錠＝アマツを討つ／第二〜第五＝下の試練。前からの道（天喰いの門の危険度を上げる）でも、外れる。
   ・力は「門の光」がそろえる：弱ければ届く所まで引き上げ、強すぎる分はおさえる（レベルや装備で、進めなくなる事がない）
   ・神器がいる試練は、門が貸す（持っていなくてよい） */
let KQ=null; // いまの試練 {i,a,lv,lx:借りた神器,bf,go}
const TRI=[null,
 {a:0,n:'目覚める無銘',s:'竹林の主に、異変が起きている',g:'無銘を手に、宵の竹林へ',b:'黒気のゴウラ',w:['「無銘」を手に戦う','疾走4回ごとに、時が止まる'],lx:['mumei'],c:'走った道が、割れる'},
 {a:1,n:'重なる神器',s:'谷の主が、割れない氷をまとった',g:'神器をふたつ合わせて、氷哭の谷へ',b:'氷獄のヒョウガ',w:['合体技「大噴火」で、氷を溶かせ','「兜」を押すと、大噴火'],lx:['homura','funka'],c:'合体技なら、ひと息で溶ける'},
 {a:3,n:'暴れる炎',s:'炉の主が、我を忘れて暴れている',g:'加護をふたつ受けて、灼熱の炉へ',b:'暴走のグレン',w:['加護「闘気」と「命の泉」を受けて戦う','ほかの主の技も、使ってくる'],bo:['x_rage','x_heal'],c:'ほかの主の技も、使ってくる'},
 {a:5,n:'狼の、本当の力',s:'門の前に、あの影が立っている',g:'師匠の技をぜんぶ持って、天喰いの門へ',b:'天狼アマツ',w:['はじめから、本気でくる','三連の一閃を、3つとも見切れ'],c:'三連の一閃を、3つとも見切れ'}];
const JNK=['一','二','三','四','五'];
const KADO={
 // 危険度ごとに、何が変わるか（出陣の画面のひとこと）
 tw(a,d){if(a>5||d<2||d>5)return null;return d===2?{n:TWS[a][0][0],d:'新しい技をおぼえた'}:d===3?{n:MID[a][0],d:MID[a][1]}:d===4?{n:'真の姿',d:'早く、本気を出す'}:a===4?{n:'闇の珠が5つ',d:'足を止めるな'}:a===5?{n:'一閃が、3つ続く',d:'どれか1つを、見切れ'}:{n:'赤い鎧',d:a===1?'鎧を、二重にまとう':'真の姿が、鎧をまとう'}},
 jo:()=>S.clear[5]?Math.min(5,Math.max(S.clear[5],S.jko||1)):0,
 // つぎの試練（2〜5）。第一章が終わっていない・もう門がひらいている時は 0
 nx:()=>{const n=KADO.jo();return n&&!ch2()?n+1:0},
 ti:i=>TRI[i-1],nm:i=>`第${JNK[i-1]}の錠`,
 // 試練に入る。bf＝主の前から（負けた時のもう一度）
 go(i,bf,rd){const t=TRI[i-1];S.area=t.a;S.dg=1;KQ={i,a:t.a,lv:clamp(LVe(),24,130),bf:bf?1:0,go:1,rd:rd?1:0}; // rd＝試練の再戦（shisho.js。記録は差し替えてある）
  
  if(t.lx){const id=S.id;KQ.lx={};t.lx.forEach((j,n)=>{const own=j==='mumei'&&S.inv.find(x=>x.j===j),it=own||Object.assign(makeItem(KQ.lv,4,{j}),{id:-20-n});KQ.lx[it.k]=it});S.id=id}
  save();start(t.a,1)},
 // 門の光：力の下限と上限。calc() の最後で呼ぶ
 norm(s){const L=[0,0,2,3,3,1.35][KQ.i],r=kpw(s,KQ.a,1)*kmBase(KQ.a,1)*KMB;KQ.ov=clamp(Math.pow(r/L/2,.55),1,2.4);/* おさえた分は、力くらべで返す */s.ATK*=clamp(r,L,L*2)/r*(1+(KQ.i===4?.11:.06)*Math.min(8,S.kdl||0));if(KQ.rd)RB.ease(s);const h=eDM0(KQ.lv)*8/(1+s.def/(14*G(KQ.lv)+20));s.HP=clamp(s.HP,h/.95,h/.62)},
 // start() の中から
 set(){const t=TRI[KQ.i-1];g.kd=KQ.i;if(KQ.rd)g.rd=g.esc=1;g.hy=0;g.wave=KQ.bf?3:2;g.md=[0,0,2,2,3,5][KQ.i];g.abn=1;g.aim0=null;g.nuJ=null;if(t.bo){g.boon={};for(const k of t.bo)g.boon[k]=1;g.st=calc(S.eq,g.boon)}g.p.hp=g.st.HP;
  if(!SIM){call(t.n,'#ffd85a',2.4,KADO.nm(KQ.i));g.later.push({t:2.6,f:()=>coach(t.w[KQ.i===2||KQ.i===3?1:0])})}},
 /* 見せ場が来る前に倒してしまわないように：主は、残り3割で踏みとどまり、その試練の見せ場だけを出す（師匠の試練 SIS と同じ考え）
    本編の「狼の、本当の力」は、三連が1度おわるまで。再戦は、★の機会が十分に来るまで。機会が来たら、★を決めていなくても倒せる */
 HQ:{2:{h:'時を止めて、突進をくじけ',fs:[['charge']],ok:()=>(g.tsN||0)>1||(g.khN||0)>4},
  3:{h:'また凍る。合体技で、溶かせ',fs:[['fan'],['charge']],ok:()=>(g.melN||0)>2||(g.khI||0)>5},
  4:{h:'来る技を、見切れ',fs:0,ok:()=>Object.keys(g.mkv||{}).length>3||(g.khN||0)>6},
  5:{h:'……三連の一閃が、来る',fs:[['tri']],ok:()=>g.kd&&!g.rd?HB.triSeen():(g.triN||0)>0||(g.trE||0)>1}},
 /* 踏みとどまりは、かならず終わる：①見せ場がすんだ　②10秒たった（三連の錠は、三連を1度は見せてから）　③どんな時でも、STM 秒で終わり */
 STM:20,
 free(){if(!g.khF&&(!g.rd&&g.kd!==5||KADO.HQ[g.kd].ok()||g.khH&&g.t-g.khT>10&&(g.kd!==5||(g.trE||0)>0&&(g.rd||(g.trE2||0)>0))||g.khH&&g.t-g.khT>KADO.STM))g.khF=1;return !!g.khF},
 stay(e){if(g.khH)return;g.khH=1;g.khT=g.t;g.khA=null;g.khN=g.khI=0;e.sq=0;e.brk=e.op=0;e.cd=.5;if(e.act&&!HB.tri(e))e.act=null;g.zn=g.zn.filter(z=>!z.own);if(!SIM){sfx('warn');g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.6,c:'#ffe9a8',z:260});const f=()=>{if(e.dead||!g||!g.khH)return;g.call=null;call('まだだ、カイ','#ffe9a8',2,KADO.HQ[g.kd].h)};if(e.p2&&!(g.call&&g.call.t<1))f();else g.later.push({t:1.3,f})/* 「真の姿」の字のあとで */}},
 // 踏みとどまっている間の技。4つめの錠は、まだ見切っていない技から
 fs(){const q=KADO.HQ[g.kd];if(q.fs)return q.fs;const L=['charge','slam','bolt','lava','fan','quake'],M=g.mkv||{},N=L.filter(k=>!M[k]);return(N.length?N:L).map(k=>[k])},
 // 踏みとどまっている間：氷は、すぐに張りなおす
 tick(e,dt){if(!g.khH)return;if(g.khA&&e.act!==g.khA){/* 技が1つおわった（見切り・時止め・最後まで、どれも1回） */g.khN++;if(!SIM&&!KADO.free()&&g.kd!==5&&!g.call)coach(KADO.HQ[g.kd].h)}g.khA=e.act;if(KADO.free()){g.khH=0;return}if(g.kd===3&&!(e.ic>0)&&(e.icT=Math.min(e.icT==null?2.4:e.icT,2.4)-dt)<=0){e.ic=HB.icN();e.op=e.brk=0;g.khI++;sfx('ice');g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c:'#bff0ff',z:190});if(!SIM)num(e.x,e.y-e.r-46,'また、凍った！','#9fdcff',1.5)}},
 // 試練の知らせ（ホーム・タイトル・結果で使う）
 card:(i,id)=>{const t=TRI[i-1];return`<button id="${id}" class="nxt ktc" style="--a:${A[t.a].a}"><i style="background-image:url(art/g${t.a}.webp)"></i><img src="art/b${t.a}.webp" alt=""><span><small>${KADO.nm(i)}</small><b>${t.n}</b><em>${t.s}</em></span></button>`},
 pop(i){const t=TRI[i-1],o=pop(`<div class="ktp"><img src="art/b${t.a}.webp" alt=""><div><small>${KADO.nm(i)}　${KADO.locks(i-1)}</small><h2 class="ph">${t.n}</h2><p>${t.g}</p></div></div>${t.lx||t.bo?`<div class="ktl">${(t.lx||[]).map(j=>`<span><img src="${iicon({j})}" alt=""><b>${j==='mumei'?'無銘':sn(j)}</b><small>${j==='mumei'?'カイの刀':'門が貸す'}</small></span>`).join('<i>＋</i>')}${(t.bo||[]).map(k=>{const q=BOON.find(x=>x.k===k);return`<span class="bo" style="--c:${q.c}"><u>${q.g}</u><b>${q.n}</b><small>加護</small></span>`}).join('<i>＋</i>')}</div>`:''}<ul class="ktw">${t.w.map(x=>`<li>${x}</li>`).join('')}</ul><p class="lead">門の光が、力を貸す。いまのカイのままで、挑める。</p><div class="row"><button class="pri" id="kt1">挑む</button></div>`);$('#kt1').onclick=()=>{o.hidden=true;KADO.go(i)}},
 /* 錠の主を倒したその時に、錠・福玉・経験を記録する（結果の画面まで待つと、その前に閉じた時、消える）。1回の戦いで1度だけ。S.jkp＝まだ見せていない「錠が外れる場面」 */
 got(r){if(r.kg)return;r.kg=1;const i=r.kd;gain(need(S.lv));if(KADO.jo()<i){S.jko=i;S.jkp=i;const q=g;g=null;try{addGy(dgGy(i),KADO.nm(i))}finally{g=q}}delete S.kdl},
 // 見せる前に閉じていたら、つぎにホームへ来た時に見せる
 late(cb){const i=S.jkp;if(!i||g)return false;delete S.jkp;S.jo=Math.max(S.jo||0,i);save();KADO.open(i,cb||(()=>home()));return true},
 // 試練のあと
 end(r,win){if(r.rd)return RD.end(r,win);const i=r.kd,t=TRI[i-1],b=B[t.a];if(win)KADO.got(r);PD.settle();KQ=null;g=null;mood='home';LOAN=null;for(const q of['#bossbar','#coach','#say'])$(q).hidden=true;$('#toasts').innerHTML='';
  if(win){delete S.jkp;S.jo=Math.max(S.jo||0,i)}else S.kdl=(S.kdl||0)+1;
  if(win&&!r.mcT)S.bestCombo=Math.max(S.bestCombo||0,r.maxCombo);save();if(SIM){window.__res={win,t:r.t,kd:i,hp:r.p.hp/r.st.HP,lv:r.lv,boss:r.boss?r.boss.hp/r.boss.max:1};return}
  const LT=r.loot.sort((x,y)=>y.r-x.r),lt=LT.length?`<div class="loot">${LT.slice(0,5).map(x=>`<div class="op">${card(x)}</div>`).join('')}</div>`:'',lv=`<div class="rm"><div class="rlv"><span>レベル <b>${LV()}</b>${LV()>r.lv0?`<em>${LV()-r.lv0}つ上がった</em>`:''}${r.gy>0?`<em class="gyp">福玉 +${r.gy}</em>`:''}</span><div class="bar"><i style="width:${xpP()}%"></i></div></div></div>`;
  const page=()=>{const gr=win?null:gainReady(),gu=gr&&(gr.B.v>gr.A.v*1.04||gr.B.h>gr.A.h*1.04),n=KADO.nx(),W=win?null:KR.why(r),lf=r.boss?Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100)):100,AD=i===5&&win?(HB.triSay(r)||{}).t||'':'',K5=i===5&&!win&&/tri/.test(KEI.rb(r));
   $('#rs').innerHTML=win?`<div class="rh"><h2 class="kth">${KADO.nm(i)}が、外れた</h2>${KADO.locks(KADO.jo())}</div>${TG.html(r,true)}${AD?`<p class="adv"><i>三連</i>${AD}</p>`:''}${lv}${lt}<div class="gos">${n?`<p class="ktn">つぎの錠</p>${KADO.card(n,'r1')}`:`<button id="r1" class="nxt g2" style="--a:#ffd85a"><i style="background-image:url(art/c2.webp)"></i><span><small>門が、ひらいた</small><b>門の奥へ</b><em>第二章「神の庭」</em></span></button>`}<div class="row">${AD?KEI.rb(r):''}<button id="r2" class="txt">装備</button><button id="r3" class="txt">出陣の画面</button></div></div>`
   :`<div class="rvh2"><img src="art/b${t.a}.webp" alt=""><div><small>${KADO.nm(i)}　${t.n}</small><h2 class="lose">あと <b>${lf}%</b></h2></div></div>${TG.html(r,false)}<div class="krw"><p>${W.t}</p>${W.x||''}<small>${W.s}</small>${W.n?`<em>${W.n}</em>`:''}${K5?'<button id="r4" data-k="tri">三連の稽古</button>':W.k==='mk'&&KEI.can('dodge')?'<button id="r4" data-k="dodge">稽古する</button>':''}</div>${lv}${lt}<div class="gos rvg"><button id="r1" class="pri big">${gu?'装備を整えて、挑む':r.boss?'主にもう一度挑む':'もう一度'}<small>負けるほど、門の光が強くなる</small></button><div class="row"><button id="r2" class="txt">装備</button><button id="r3" class="txt">出陣の画面</button></div></div>`;
   show('result');sfx(win?'lv':'hurt');$('#r1').onclick=()=>win?n?KADO.pop(n):tale():(gu&&(ready(1),forgeAll(),ready(1),save(),sfx('forge')),KADO.go(i,!!r.boss));$('#r2').onclick=()=>home('eq');$('#r3').onclick=()=>home();KEI.rg(r,win?page:()=>KADO.go(i,1));$('#rs').querySelectorAll('.it').forEach(e=>e.onclick=()=>detail(S.inv.find(x=>x.id==e.dataset.id)))};
  if(!win)return page();
  const q=()=>owed().length?learnAll(page):page();KADO.open(i,q,r.triN>0)},
 // 負けるほど、受ける傷が軽くなる
 pw:()=>[1,.88,.76,.64,.54,.45,.38,.32,.27][Math.min(8,S.kdl||0)]*(g.kd>3?.8:1)*(g.kd===4?1-.05*Math.min(8,S.kdl||0):1),
 locks:n=>`<span class="jol">${[0,1,2,3,4].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`,
 // 錠がひとつ外れる場面
 // vw＝あとから見返す時（錠の絵は出さない）
 open(n,cb,tri,vw){const o=$('#pro'),L=n===5&&tri?JO5:JOL[n-1];if(!L)return cb();mood='quiet';o.onpointerdown=o.onpointerup=o.onpointermove=o.onpointercancel=null;o.className='ov tal2 jo';o.innerHTML='<img class="tb" src="art/c3.webp" alt="天喰いの門"><div class="jog"></div><div class="tt"></div><button class="txt jsk">とばす</button>';o.hidden=false;sfx('slow');let i=-1,at=0;const me=o.firstChild,ok=()=>!o.hidden&&me.isConnected;o.querySelector('.jsk').onclick=()=>{i=L.length-1;at=0;nx()};
  const nx=()=>{const t=performance.now();if(t-at<450)return;at=t;if(++i<L.length){const [w,x,c]=L[i];$('#pro .tt').innerHTML=`<div class="${c||''}">${w?`<small>${w}</small>`:''}<p>${x.replace('\n','<br>')}</p></div><i></i>`;if(c==='m'){tone(98,88,1.6,.12,'triangle');o.querySelector('.jog').classList.add('on')}else sfx('ui');return}
   o.onclick=null;const sk=o.querySelector('.jsk');if(sk)sk.remove();if(vw){o.hidden=true;o.innerHTML='';return cb()}$('#pro .tt').innerHTML=`<div class="job">${KADO.locks(n-1)}<h2>${n<5?'門の錠が、ひとつ外れた':'最後の錠が、外れた'}</h2><p class="s">${n<5?`つぎは「<b>${TRI[n].n}</b>」。あと${5-n}つ`:'門が、ひらく'}</p><button class="pri big" id="jo1">${"つづける"}</button></div>`;setTimeout(()=>{if(!ok())return;const e=o.querySelectorAll('.jol i')[n-1];if(e)e.className='on nw';sfx('brk');sfx('forge');navigator.vibrate&&navigator.vibrate([40,30,120])},620);$('#jo1').onclick=()=>{o.hidden=true;o.innerHTML='';cb()}};
  o.onclick=e=>{if(!e.target.closest('button'))nx()};nx()},
 /* 主を倒したあと、結果の画面の前にはさむ場面。はさんだら true（終わったら again() で続ける） */
 after(r,again){if(r.area!==5||r.om||r.ev||r.fs)return false;
  if(c1n()>=6&&!muGot(S)){forge(()=>{g=r;again()});return true}
  const n=KADO.jo();if(n&&(S.jo||0)<n&&r.nw){S.jo=n;delete S.jkp;save();KADO.open(n,()=>{g=r;again()});return true}
  return false},
};
