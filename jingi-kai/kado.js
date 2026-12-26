'use strict';
/* 門（12/26 大型改修）：第一章の終わりから、第二章がひらくまで
   ・アマツを初めて倒す → 師匠の声 → 残された柄が「無銘」になる → その場で振る → 門の奥の声（ひとつめの錠） → 結果の画面
   ・第二章は、天喰いの門の錠5つ（＝門の危険度5）。錠がひとつ外れるたびに、門の奥の声がすこし聞こえる
   ・危険度を上げると、主の戦い方が変わる（KADO.tw）。硬くなるだけの段は作らない */
const MID=[['割れる道','走ったあとの道が、割れる'],['渦吹雪','安全な輪が、動く'],['回る太鼓','太鼓も糸も、まわりつづける'],['火の輪','炎の構えから、火の輪が広がる'],['双つ灯','光っている灯から、倒せ'],['返し刃','一閃のあと、もう一太刀くる']]; // 危険度3から（HB.ran）
const TWS=[ // 主ごと：危険度2で増える技／危険度3で借りてくる、別の主の技
 [['地響き','ふところへ、踏みこめ'],['溶けた床','グレンの技']],
 [['突進','横へ かわして、背を斬れ'],['落雷','ライゴウの技']],
 [['太鼓が4つ','糸も、4本'],['氷の柱','ヒョウガの技']],
 [['突進','燃えたまま、走ってくる'],['地響き','ゴウラの技']],
 [['地響き','ふところへ、踏みこめ'],['落雷','ライゴウの技']],
 [['連続の突進','2度目まで、待て'],['氷の息','ヒョウガの技']]];
const JOL=[ // 門の奥の声：錠が外れるたびに（危険度1〜5）
 [['','天喰いの門が、鳴っている。'],['','門の奥から、声がした。'],['？？？','……カイ。　来るな。','m'],['カイ','師匠……？　喰われたはずじゃ——','k']],
 [['？？？','獣は、わいて出たんじゃない。\n……だれかが、放ったんだ。','m'],['カイ','だれかって、だれだよ。','k']],
 [['？？？','祈るな、カイ。\n祈った者から、喰われていく。','m'],['カイ','師匠は、何と戦ってたんだ……','k']],
 [['？？？','わしは、ひとりで行く。\nカイには、言うな。','m'],['カイ','……聞こえてるよ、ばか師匠。','k']],
 [['？？？','半歩でいい。\n前へ、出ろ。','m'],['カイ','行くよ。　今度は、おれが。','k']]];
const KADO={
 // 危険度ごとに、何が変わるか（出陣の画面のひとこと）
 tw(a,d){if(a>5||d<2||d>5)return null;return d===2?{n:TWS[a][0][0],d:'新しい技をおぼえた'}:d===3?{n:MID[a][0],d:MID[a][1]}:d===4?{n:'真の姿',d:'早く、本気を出す'}:a===4?{n:'闇の珠が5つ',d:'足を止めるな'}:a===5?{n:'三連の一閃',d:'3度目まで、見切れ'}:{n:'赤い鎧',d:a===1?'鎧を、二重にまとう':'真の姿が、鎧をまとう'}},
 jo:()=>Math.min(5,S.clear[5]||0),
 locks:n=>`<span class="jol">${[0,1,2,3,4].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`,
 // 錠がひとつ外れる場面
 open(n,cb){const o=$('#pro'),L=JOL[n-1];if(!L)return cb();mood='quiet';o.onpointerdown=o.onpointerup=o.onpointermove=o.onpointercancel=null;o.className='ov tal2 jo';o.innerHTML='<img class="tb" src="art/c3.webp" alt="天喰いの門"><div class="jog"></div><div class="tt"></div>';o.hidden=false;sfx('slow');let i=-1,at=0;const me=o.firstChild,ok=()=>!o.hidden&&me.isConnected;
  const nx=()=>{const t=performance.now();if(t-at<450)return;at=t;if(++i<L.length){const [w,x,c]=L[i];$('#pro .tt').innerHTML=`<div class="${c||''}">${w?`<small>${w}</small>`:''}<p>${x.replace('\n','<br>')}</p></div><i></i>`;if(c==='m'){tone(98,88,1.6,.12,'triangle');o.querySelector('.jog').classList.add('on')}else sfx('ui');return}
   o.onclick=null;$('#pro .tt').innerHTML=`<div class="job">${KADO.locks(n-1)}<h2>${n<5?'門の錠が、ひとつ外れた':'最後の錠が、外れた'}</h2><p class="s">${n<5?`あと<b>${5-n}つ</b>。門の主を、もっと強い危険度で越えろ`:'門が、ひらく'}</p><button class="pri big" id="jo1">${"つづける"}</button></div>`;setTimeout(()=>{if(!ok())return;const e=o.querySelectorAll('.jol i')[n-1];if(e)e.className='on nw';sfx('brk');sfx('forge');navigator.vibrate&&navigator.vibrate([40,30,120])},620);$('#jo1').onclick=()=>{o.hidden=true;o.innerHTML='';cb()}};
  o.onclick=e=>{if(!e.target.closest('button'))nx()};nx()},
 /* 主を倒したあと、結果の画面の前にはさむ場面。はさんだら true（終わったら again() で続ける） */
 after(r,again){if(r.area!==5||r.om||r.ev||r.fs)return false;
  if(c1n()>=6&&!muGot(S)){forge(()=>{g=r;again()});return true}
  const n=KADO.jo();if(n&&(S.jo||0)<n&&r.nw){S.jo=n;save();KADO.open(n,()=>{g=r;again()});return true}
  return false},
};
