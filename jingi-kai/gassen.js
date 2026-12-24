/* 神器合戦（12/20〜）: 集めた神器が付喪神になって、一本道で押し合う。
   本編の記録（jingi.v1）からは、持っている神器と福玉だけを読む。合戦の進み具合は jingi.gs に別に保存する。 */
'use strict';
(function(){
const $=s=>document.querySelector(s);
// 見た目：ゆるふわの国（yuru.js）。なければ・切っていれば、もとの絵のまま
const YU=typeof window!=='undefined'&&window.YU&&window.YU.on?window.YU:null;if(YU)window.ART2=YU.art();
const ap=k=>YU&&YU.path(k)||'art/'+k+'.webp',FF=YU?YU.FF:'sans-serif',SHD=YU?'rgba(255,248,236,':'rgba(10,6,20,',INK=YU?YU.ink:'rgba(0,0,0,.85)',BAR=a=>YU?YU.bar:'rgba(10,6,18,'+a+')';
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ===== 付喪神（仲間）=====
// c:出す費用 cd:次に出せるまで(秒) hp atk rng:届く距離 sp:歩く速さ ai:攻撃の間隔(秒) ar:範囲攻撃 kb:ふっとぶ回数
// st:強い性（与える傷3倍・受ける傷半分） ab:特技 r:役割の説明 im:絵
const PRN={tetsu:'鉄',rei:'霊',hi:'空',so:'蘇',ko:'甲'},PRC=YU?YU.PRC:{tetsu:'#d3dbe4',rei:'#b9a8ff',hi:'#8fe8ff',so:'#e08bff',ko:'#ffb35a'};
const U={
 bokuto:{n:'木刀',say:'まだまだ若い者には負けん！',im:'m2',c:50,cd:2.2,hp:180,atk:9,rng:60,sp:60,ai:1.1,kb:3,r:'壁。安くてすぐ出せる'},
 katana:{n:'刀',say:'よーし、研ぎたてだ！',im:'m3',c:110,cd:4,hp:220,atk:32,rng:70,sp:58,ai:1.2,kb:3,r:'ふつうの斬り手'},
 fukai:{n:'不壊',say:'こわれない！たぶん！',j:'fukai',c:150,cd:5,hp:900,atk:12,rng:60,sp:45,ai:1.6,kb:2,ab:{guts:1},r:'かたい壁。倒れる一撃を一度だけ耐える'},
 senri:{n:'千里の牙',say:'もう着いた！',j:'senri',c:240,cd:3.5,hp:450,atk:105,rng:70,sp:190,ai:.8,kb:3,ab:{kn:.25},r:'とても速い。すぐ出せて、周回の主役'},
 kage:{n:'影踏み',say:'ぼくの影もついてくる',j:'kage',c:260,cd:6,hp:320,atk:58,rng:70,sp:120,ai:.9,kb:3,ab:{twin:1},r:'影と2体で出る'},
 setsu:{n:'雪月花',say:'ひんやりするよ',j:'setsu',c:420,cd:9,hp:520,atk:72,rng:80,sp:70,ai:.6,kb:3,ab:{frz:[.3,1.6]},r:'速い連撃。ときどき凍らせて止める'},
 homura:{n:'焔喰',say:'あちちっ！',j:'homura',c:480,cd:10,hp:520,atk:110,rng:90,sp:62,ai:1.4,ar:1,kb:3,st:['so','rei'],r:'火の範囲攻撃。蘇・霊に強い'},
 hgoromo:{n:'火衣',say:'燃えてるけど平気',j:'hgoromo',c:420,cd:9,hp:1100,atk:40,rng:80,sp:48,ai:.7,ar:1,kb:2,st:['so'],r:'燃えるかたい壁。まわりを焼く。蘇に強い'},
 tama:{n:'魂灯',say:'魂、いただきます',j:'tama',c:360,cd:8,hp:240,atk:55,rng:240,sp:55,ai:1.5,kb:2,st:['rei'],ab:{soul:1},r:'遠くから撃つ。霊に強い。倒すと魂が次の敵へ'},
 kara:{n:'絡繰胴',say:'カラクリ、全開！',j:'kara',c:520,cd:10,hp:500,atk:38,rng:300,sp:45,ai:.5,kb:2,st:['hi'],r:'矢を撃ちつづける。空に強い'},
 hoshi:{n:'星詠',say:'星に願いを…ドーン',j:'hoshi',c:620,cd:12,hp:300,atk:150,rng:360,sp:50,ai:2.2,kb:2,st:['rei','hi'],r:'とても遠くから札。霊・空に強い'},
 raishin:{n:'雷心',say:'ビリッといくぞ',j:'raishin',c:560,cd:12,hp:320,atk:70,rng:180,sp:60,ai:1.1,kb:3,st:['tetsu'],ab:{crit:.3},r:'会心で鉄も砕く。鉄に強い'},
 tetsu2:{n:'磁鉄',say:'鉄はくっつけちゃう',j:'tetsu2',c:500,cd:12,hp:360,atk:60,rng:160,sp:60,ai:1,kb:3,st:['tetsu'],ab:{crit:.2},r:'鉄に強い札'},
 naru:{n:'鳴神断',say:'ゴロゴロ…ドカーン！',j:'naru',c:950,cd:22,hp:900,atk:260,rng:110,sp:50,ai:2.4,ar:1,kb:3,st:['tetsu','hi'],ab:{chain:3},r:'雷の大剣。鉄・空に強い。雷が連鎖する'},
 tetsu1:{n:'雷槌',say:'鉄なんて、こなごなだ',j:'tetsu1',c:900,cd:22,hp:1000,atk:240,rng:100,sp:48,ai:2.4,ar:1,kb:3,st:['tetsu'],ab:{kn:.4},r:'鉄を砕く大槌。ふっとばす'},
 ryu:{n:'天昇龍',say:'龍よ、昇れ！',j:'ryu',c:980,cd:18,hp:520,atk:170,rng:280,sp:52,ai:2,ar:1,kb:2,st:['hi'],r:'龍が一直線に貫く。空に強い'},
 kuro:{n:'黒月',say:'月が出たぞ…',j:'kuro',c:700,cd:16,hp:600,atk:120,rng:100,sp:58,ai:1.5,ar:1,kb:3,st:['so'],ab:{moon:1},r:'大鎌の範囲攻撃。倒した敵が月になって斬る'},
 koori:{n:'氷渡り',say:'足もと、すべるよ',j:'koori',c:520,cd:14,hp:420,atk:30,rng:140,sp:65,ai:1.6,ar:1,kb:3,ab:{frz:[.6,2.2]},r:'まわりを凍らせて止める'},
 kagami:{n:'雪鏡',say:'はね返しちゃう',j:'kagami',c:460,cd:12,hp:700,atk:40,rng:120,sp:52,ai:1.2,kb:3,st:['rei'],ab:{mir:1},r:'遠くからの攻撃を受けにくい。霊に強い'},
 funka:{n:'噴火王',say:'噴火注意！',j:'funka',c:1050,cd:26,hp:500,atk:220,rng:420,sp:42,ai:3.2,ar:1,kb:2,st:['ko'],ab:{far:200},r:'遠くの地面を噴火させる（近くは打てない）。甲に強い'},
 shura:{n:'修羅',say:'痛いほど燃える！',j:'shura',c:720,cd:16,hp:1600,atk:200,rng:80,sp:58,ai:1.2,kb:3,st:['ko'],ab:{rage:1},r:'体力が減るほど強い。甲に強い'},
 fukujin:{n:'福神',say:'だんご、ふえろ〜',j:'fukujin',c:300,cd:20,hp:300,atk:20,rng:150,sp:50,ai:1.5,kb:2,ab:{gold:1},r:'いる間だんごがたまりやすい。倒すとおまけのだんご'},
 shio:{n:'海鳴',say:'大波だ〜！',j:'shio',c:640,cd:15,hp:560,atk:90,rng:220,sp:55,ai:1.8,ar:1,kb:3,st:['hi'],ab:{kn:.5},r:'大波でふっとばす。空に強い'},
 kaze:{n:'千風',say:'びゅうううん',j:'kaze',c:480,cd:11,hp:380,atk:50,rng:90,sp:90,ai:.6,kb:3,st:['hi'],ab:{slow:[.4,2]},r:'竜巻で遅くする。空に強い'},
 ibara:{n:'茨姫',say:'さわると痛いよ',j:'ibara',c:480,cd:12,hp:800,atk:50,rng:90,sp:50,ai:1.3,kb:3,st:['so'],ab:{thorn:.5},r:'近くで殴られると茨で返す。蘇に強い'},
 gasha:{n:'骸の腕',say:'骨が鳴るぜ',j:'gasha',c:1250,cd:30,hp:1600,atk:380,rng:150,sp:40,ai:2.4,ar:1,kb:3,st:['tetsu','ko'],ab:{kn:.6},r:'巨大な骨の拳。鉄・甲に強い'},
 yata:{n:'鏡渡り',say:'鏡から、こんにちは',j:'yata',c:780,cd:18,hp:1500,atk:230,rng:80,sp:70,ai:1,kb:2,st:['rei'],ab:{warp:1},r:'出るとすぐ最前線へ跳ぶ。霊に強い'},
 hi:{n:'天照',say:'お日さまの出番だ',j:'hi',c:1600,cd:45,hp:1600,atk:420,rng:160,sp:55,ai:2,ar:1,kb:3,st:['rei','so','hi'],r:'太陽の範囲攻撃。霊・蘇・空に強い'},
 mumei:{n:'無銘',say:'……名乗るほどの者ではない',j:'mumei',c:1600,cd:44,hp:2200,atk:520,rng:155,sp:60,ai:1.6,ar:1,kb:3,st:['tetsu','rei','hi','so','ko'],r:'すべてのしるしに強い。とても高い'}
};
// 合戦の福引だけで出る仲間。ex＝ふたつ星（天の付喪神）、ub＝みつ星（秘宝の付喪神）
Object.assign(U,{
 tkatana:{n:'天刀「白鷺」',say:'白鷺のように、すっと',im:'t0',ga:'ex',c:380,cd:8,hp:700,atk:140,rng:85,sp:80,ai:.8,kb:3,st:['so'],ab:{crit:.3},r:'速い斬り手。会心で鉄も切る。蘇に強い'},
 tgreat:{n:'天大剣「岩砕」',say:'岩も殻も、まっぷたつ',im:'t1',ga:'ex',c:700,cd:16,hp:900,atk:230,rng:100,sp:50,ai:2.2,ar:1,kb:3,st:['ko'],ab:{kn:.5},r:'殻ごと砕いてふっとばす。甲に強い'},
 ttwin:{n:'天双剣「燕」',say:'燕返し！',im:'t2',ga:'ex',c:450,cd:9,hp:650,atk:62,rng:85,sp:110,ai:.35,kb:3,st:['hi'],r:'目にもとまらぬ連撃。空の敵にも届く。空に強い'},
 tspear:{n:'天槍「月影」',say:'月までとどけ',im:'t3',ga:'ex',c:520,cd:11,hp:560,atk:110,rng:170,sp:60,ai:1.3,kb:3,st:['rei'],r:'長い槍で2列向こうまで突く。霊に強い'},
 tscythe:{n:'天鎌「刈穂」',say:'力、もらっていくね',im:'t4',ga:'ex',c:560,cd:13,hp:850,atk:150,rng:120,sp:58,ai:1.3,ar:1,kb:3,ab:{weak:[.5,2.5]},r:'範囲攻撃。当たった敵の力を半分にする'},
 tfuda:{n:'天札「八咫」',say:'遠くから失礼します',im:'t5',ga:'ex',c:980,cd:18,hp:340,atk:210,rng:460,sp:48,ai:2.6,ar:1,kb:2,st:['tetsu'],ab:{far:180},r:'とても遠くだけを撃つ（近くは打てない）。鉄に強い'},
 thelm:{n:'天兜「鉄壁」',say:'ここは通さん',im:'t6',ga:'ex',c:200,cd:8,hp:1700,atk:15,rng:60,sp:42,ai:1.6,kb:1,ab:{tough:.5},r:'とてもかたい壁。どの敵からも傷が半分'},
 tarmor:{n:'天鎧「金剛」',say:'金剛不壊！',im:'t7',ga:'ex',c:650,cd:15,hp:2600,atk:120,rng:90,sp:40,ai:1.5,ar:1,kb:2,ab:{tough:.5},r:'歩くとりで。かたくて範囲攻撃'},
 tboots:{n:'天靴「韋駄天」',say:'いちばん乗り〜！',im:'t8',ga:'ex',c:420,cd:7,hp:560,atk:120,rng:90,sp:260,ai:.6,kb:4,ar:1,ab:{kn:.35},r:'いちばん速い。範囲で斬ってふっとばす。もろいので壁のうしろで'},
 tcharm:{n:'天符「鈴鳴」',say:'チリーン…止まって',im:'t9',ga:'ex',c:560,cd:16,hp:420,atk:20,rng:300,sp:52,ai:2,ar:1,kb:2,ab:{frz:[.45,1.8]},r:'鈴の音で、遠くの敵の群れを止める'},
 z0:{n:'鬼熊の爪',say:'主はどこだ？',im:'z0',ga:'ub',c:1100,cd:28,hp:2600,atk:400,rng:150,sp:78,ai:1.4,ar:1,kb:3,ab:{boss:4},r:'主に4倍の傷。空の敵にも爪がとどく'},
 z1:{n:'氷竜の瓢箪',say:'ふぶけ〜',im:'z1',ga:'ub',c:1300,cd:32,hp:900,atk:120,rng:420,sp:46,ai:2.8,ar:1,kb:2,ab:{frz:[.8,2.5]},r:'遠くまで吹雪。ほとんどの敵を凍らせる'},
 z2:{n:'雷神の鏡',say:'雷、六連発！',im:'z10',ga:'ub',c:1200,cd:30,hp:1000,atk:200,rng:260,sp:52,ai:1.6,kb:3,st:['tetsu','hi'],ab:{chain:6},r:'雷が6体まで連鎖。鉄・空に強い'},
 z3:{n:'炎帝の冠',say:'冠が熱いのなんの',im:'z11',ga:'ub',c:1250,cd:30,hp:1400,atk:150,rng:150,sp:50,ai:.6,ar:1,kb:3,st:['so','rei'],r:'炎の冠で、まわりを焼きつづける。蘇・霊に強い'},
 z4:{n:'雷鼓',say:'ドンドコドーン！',im:'z2',ga:'ub',c:1400,cd:34,hp:1200,atk:260,rng:120,sp:50,ai:2.2,kb:3,st:['tetsu'],ab:{wave:600},r:'太鼓の波が、一本道をずっと先まで走る。鉄に強い'},
 z5:{n:'鬼神の面',say:'鬼神、参上！',im:'z3',ga:'ub',c:1150,cd:28,hp:2600,atk:320,rng:90,sp:66,ai:1.1,ar:1,kb:3,ab:{rage:1},r:'体力が減るほど強くなる鬼神'},
 z6:{n:'黒月の印',say:'月がささやく…',im:'z4',ga:'ub',c:1200,cd:30,hp:1000,atk:210,rng:155,sp:58,ai:1.3,ar:1,kb:3,ab:{kill:.2},r:'当たった敵を、ときどき一撃で倒す（主には効かない）。空にもとどく'},
 z7:{n:'星狼の勾玉',say:'だんごのにおいがする',im:'z5',ga:'ub',c:900,cd:30,hp:900,atk:190,rng:160,sp:60,ai:1.4,kb:3,ab:{gold:1,gold2:1},r:'倒すとだんごが3倍。いる間はだんごがたまりやすい'},
 z8:{n:'海神の宝珠',say:'海の底へ、ごあんない',im:'z6',ga:'ub',c:1300,cd:32,hp:1500,atk:220,rng:240,sp:50,ai:2,ar:1,kb:3,st:['hi'],ab:{kn:.8},r:'大波で群れをまとめてふっとばす。空に強い'},
 z9:{n:'風神の袋',say:'袋の中は、嵐',im:'z7',ga:'ub',c:1100,cd:30,hp:1000,atk:120,rng:200,sp:56,ai:.8,ar:1,kb:3,st:['hi'],ab:{slow:[.7,2.5]},r:'風で群れを遅くする。空に強い'},
 z10:{n:'樹神の実',say:'みんな、元気出して',im:'z8',ga:'ub',c:1000,cd:30,hp:1600,atk:60,rng:220,sp:48,ai:1.5,kb:3,st:['so'],ab:{heal:.08},r:'まわりの仲間の傷を治す。蘇に強い'},
 z11:{n:'骸神の手',say:'骨のみんな、出番だよ',im:'z9',ga:'ub',c:1200,cd:32,hp:1900,atk:240,rng:110,sp:55,ai:1.5,ar:1,kb:3,st:['rei'],ab:{guts:1,sum:2},r:'出ると骨の兵を2体呼ぶ。一度だけ倒れない。霊に強い'}
});
// 基本の付喪神：節を越えると仲間に加わる（ul＝その節）
Object.assign(U,{
 bfuda:{n:'札',say:'ぺたっと貼るよ〜',im:'i5',ul:'1-1',c:180,cd:5,hp:160,atk:28,rng:250,sp:52,ai:1.6,kb:2,st:['rei','hi'],r:'遠くから札。空にも届く。霊・空に強い'},
 bhelm:{n:'兜',say:'頭は任せろ。中は空っぽだけど',im:'i12',ul:'1-2',c:100,cd:3,hp:420,atk:8,rng:60,sp:50,ai:1.4,kb:2,r:'少し高いが、かたい壁'},
 bgreat:{n:'大剣',say:'重い…けど強い！',im:'i1',ul:'1-4',c:800,cd:18,hp:1100,atk:260,rng:95,sp:48,ai:2,ar:1,kb:3,st:['tetsu','ko'],r:'重い範囲攻撃。鉄・甲に強い'},
 bspear:{n:'槍',say:'長さなら負けない！',im:'i3',ul:'2-2',c:220,cd:6,hp:300,atk:42,rng:150,sp:58,ai:1.3,kb:3,st:['hi'],r:'長い槍で空にも届く。空に強い'},
 btwin:{n:'双剣',say:'ふたりでひとり！',im:'i2',ul:'2-4',c:260,cd:6,hp:300,atk:28,rng:75,sp:95,ai:.45,kb:3,r:'速い連撃'},
 bscythe:{n:'鎌',say:'草刈りのじかんだ',im:'i4',ul:'3-4',c:380,cd:10,hp:380,atk:60,rng:110,sp:55,ai:1.5,ar:1,kb:3,st:['so'],r:'広い範囲攻撃。蘇に強い'},
 barmor:{n:'鎧',say:'ガシャン、ガシャン',im:'i13',ul:'4-4',c:300,cd:8,hp:1900,atk:30,rng:70,sp:44,ai:1.4,kb:2,r:'とてもかたい壁'},
 bboots:{n:'靴',say:'においは気にしないで！',im:'i14',ul:'5-4',c:200,cd:4,hp:380,atk:85,rng:70,sp:170,ai:.8,kb:3,r:'速く走って先に斬る'},
 bbeads:{n:'数珠',say:'なむなむ…止まれ〜',im:'i15',ul:'6-4',c:320,cd:12,hp:260,atk:12,rng:220,sp:50,ai:1.8,ar:1,kb:2,ab:{frz:[.35,1.2]},r:'遠くの群れを、ときどき止める'}
});
// 週替わりのイベントでだけ手に入る仲間
Object.assign(U,{
 x0:{n:'大波丸',im:'xu0',evu:1,say:'ざっぱーん！',c:900,cd:22,hp:900,atk:140,rng:200,sp:50,ai:2,ar:1,kb:3,st:['hi'],ab:{wave:500,kn:.4},r:'大波が一本道を走り、ふっとばす。空に強い'},
 x1:{n:'竜巻坊',im:'xu1',evu:1,say:'ぐるぐる〜',c:700,cd:18,hp:700,atk:60,rng:220,sp:55,ai:.9,ar:1,kb:3,st:['hi'],ab:{slow:[.5,2]},r:'群れをまとめて遅くする。空に強い'},
 x2:{n:'薔薇姫',im:'xu2',evu:1,say:'きれいなバラにはトゲがあるの',c:600,cd:16,hp:1800,atk:60,rng:90,sp:45,ai:1.2,ar:1,kb:2,st:['so'],ab:{thorn:.6,tough:.7},r:'かたくて、殴られるとトゲで返す。蘇に強い'},
 x3:{n:'骨火',im:'xu3',evu:1,say:'あついけど、骨だから平気',c:800,cd:20,hp:800,atk:150,rng:150,sp:58,ai:1.3,ar:1,kb:3,st:['rei'],ab:{sum:1},r:'紫の火で焼く。骨の兵を1体呼ぶ。霊に強い'},
 x4:{n:'火の玉',im:'xu4',evu:1,say:'ひゅーん、ぼっ！',c:450,cd:9,hp:300,atk:120,rng:280,sp:90,ai:1.2,kb:2,st:['so'],r:'速く飛んで、遠くから火の玉。蘇に強い'},
 x5:{n:'水晶',im:'xu5',evu:1,say:'カチーン',c:650,cd:16,hp:1400,atk:40,rng:120,sp:45,ai:1.4,ar:1,kb:2,st:['tetsu'],ab:{frz:[.5,1.6],tough:.6},r:'かたい水晶。まわりを凍らせる。鉄に強い'},
 x6:{n:'光の剣',im:'xu6',evu:1,say:'光あれ！',c:850,cd:20,hp:700,atk:260,rng:170,sp:60,ai:1.5,kb:3,st:['rei','tetsu'],ab:{crit:.2},r:'長い光の刃で突く。霊・鉄に強い'},
 x7:{n:'日輪',im:'xu7',evu:1,say:'まぶしいでしょ',c:1100,cd:26,hp:1000,atk:235,rng:200,sp:50,ai:2,ar:1,kb:3,st:['so','rei'],ab:{heal:.05},r:'光で焼き、仲間を少し治す。蘇・霊に強い'},
 fukudanuki:{n:'福狸',say:'ぽんぽこ！だんごちょうだい',im:'k2',evu:1,c:150,cd:30,hp:500,atk:10,rng:60,sp:40,ai:1.5,kb:2,ab:{gold:1,gold2:1},r:'いるとだんごが速くたまる。倒した敵のだんごが3倍。本人はほとんど戦わない'}});
// 奇譚の仲間：その奇譚の冠1を4節とも越えると、親玉が小さくなって仲間になる（kn＝奇譚の番号）。nf＝目を描き足さない
Object.assign(U,{
 k1:{n:'大泣き武者',kn:1,nf:1,im:'e2',say:'うええええん！',c:420,cd:11,hp:700,atk:38,rng:210,sp:46,ai:1.3,ar:1,kb:2,st:['rei'],ab:{slow:[.4,1.6]},r:'大泣きの声で、遠くの群れを遅くする。霊に強い'},
 k2:{n:'くず鉄大王',kn:2,nf:1,im:'e21',say:'まだ使える！ぜんぶ使える！',c:520,cd:14,hp:2300,atk:70,rng:80,sp:40,ai:1.5,ar:1,kb:1,st:['tetsu'],ab:{tough:.6,thorn:.4},r:'かたくて、殴られると鉄くずで返す。鉄に強い'},
 k3:{n:'片下駄天狗',kn:3,nf:1,im:'e16',say:'下駄…知らんか？',c:950,cd:20,hp:620,atk:145,rng:340,sp:50,ai:2,ar:1,kb:2,st:['hi'],ab:{kn:.25},r:'遠くから大風。まとめてふっとばす。空に強い'},
 k4:{n:'のぼせ入道',kn:4,nf:1,im:'kt4',say:'いい湯だった…くらくらする…',c:720,cd:18,hp:2400,atk:120,rng:100,sp:38,ai:1.9,ar:1,kb:2,st:['so'],ab:{heal:.05},r:'湯気でまわりの仲間を治す大きな壁。蘇に強い'},
 k5:{n:'夜店の元締め',kn:5,nf:1,im:'kt5',say:'へい、いらっしゃい！',c:330,cd:16,hp:620,atk:62,rng:130,sp:54,ai:1.2,kb:3,st:['rei'],ab:{gold:1},r:'いる間、だんごがたまりやすい。戦いもできる商売人。霊に強い'},
 k6:{n:'蟹将軍',kn:6,nf:1,im:'e14',say:'前？ 横だ！',c:780,cd:19,hp:2100,atk:190,rng:95,sp:42,ai:1.8,ar:1,kb:0,st:['ko'],ab:{tough:.7,nokb:1},r:'何があってもふっとばない。殻ごとはさむ。甲に強い'},
 k7:{n:'笑い上戸',kn:7,nf:1,im:'e18',say:'ひーっひっひ、おなか痛い！',c:640,cd:17,hp:560,atk:34,rng:280,sp:42,ai:1.7,ar:1,kb:2,st:['so'],ab:{frz:[.42,1.7]},r:'遠くの敵まで笑わせて止める。蘇に強い'},
 k8:{n:'鏡の主',kn:8,nf:1,im:'b10',say:'わらわのほうが美しい',c:950,cd:24,hp:1700,atk:155,rng:150,sp:50,ai:1.6,ar:1,kb:3,st:['rei','tetsu'],ab:{mir:1,thorn:.5},r:'遠くからの攻撃はほとんど効かず、近くで殴ると傷が返る鏡。霊・鉄に強い'},
 k9:{n:'大ほこり入道',kn:9,nf:1,im:'e8',say:'はくしょん！',c:260,cd:9,hp:1500,atk:34,rng:80,sp:44,ai:1.6,ar:1,kb:2,st:['ko'],ab:{guts:1},r:'安くて大きい壁。一度だけ倒れない。甲に強い'},
 k10:{n:'大どろぼう狸',kn:10,nf:1,im:'e11',say:'これは拾ったんだ、ほんとだよ',c:280,cd:8,hp:900,atk:125,rng:70,sp:165,ai:.9,kb:4,ab:{gold2:1,kn:.2},r:'速く走って、倒した敵のだんごを2倍にする'},
 k11:{n:'雪だるま大将',kn:11,nf:1,im:'e4',say:'春なんて、こなければいい',c:820,cd:21,hp:1500,atk:95,rng:150,sp:42,ai:1.6,ar:1,kb:2,st:['rei'],ab:{frz:[.5,2]},r:'まわりを雪で固めて止める。霊に強い'},
 k12:{n:'からくり師範',kn:12,nf:1,im:'e5',say:'型を見せよう。一、二、三、五',c:900,cd:16,hp:620,atk:105,rng:300,sp:46,ai:1.1,kb:2,st:['tetsu'],ab:{crit:.35},r:'遠くからの正確な一撃。会心で鉄も通す。鉄に強い'},
 k13:{n:'嵐の子',kn:13,nf:1,im:'e15',say:'ぴゅーっ！',c:360,cd:6,hp:520,atk:70,rng:80,sp:230,ai:.4,kb:4,st:['hi'],r:'目にもとまらぬ速さの連撃。空にも届く。周回も得意。空に強い'},
 k14:{n:'赤鬼と青鬼',kn:14,nf:1,im:'kt14',say:'せーの、福は内！',c:600,cd:15,hp:900,atk:130,rng:85,sp:52,ai:1.5,ar:1,kb:3,st:['ko','rei'],ab:{twin:1},r:'いつも2体で出てくる。甲・霊に強い'},
 k15:{n:'お菓子の番人',kn:15,nf:1,im:'e17',say:'ひとくちだけだよ？',c:540,cd:15,hp:1100,atk:45,rng:200,sp:46,ai:1.4,ar:1,kb:3,st:['so'],ab:{heal:.06},r:'お菓子を配って、仲間の傷をよく治す。蘇に強い'},
 k16:{n:'うらがわの日神',kn:16,nf:1,im:'b11',say:'こっちは、すこし涼しいよ',c:1500,cd:40,hp:1900,atk:420,rng:230,sp:50,ai:2,ar:1,kb:3,st:['hi','so','tetsu'],r:'遠くまで届く裏の太陽。空・蘇・鉄に強い'}
});
// 縁（えにし）：決まった2体を一緒に編成すると、全体が少し強くなる
// 月の神器の仲間（本編の「今月の主」で手に入る）。進化の玉の並びが変わらないよう、いつもいちばん後ろに足す
const MOU=['haya'];Object.assign(U,{haya:{n:'早駆',say:'ビリッと、いちばん乗り！',j:'haya',c:320,cd:5,hp:430,atk:82,rng:80,sp:215,ai:.85,kb:4,st:['tetsu'],ab:{chain:2},r:'とても速い。雷が2体へ走る。鉄に強い'}});
const EN=[{n:'刀の縁',u:['katana','tkatana'],k:'atk',v:.1,t:'全員の攻撃＋10%'},{n:'炎の縁',u:['homura','hgoromo'],k:'so',v:.2,t:'蘇への傷＋20%'},{n:'氷の縁',u:['setsu','koori'],k:'hp',v:.1,t:'全員の体力＋10%'},{n:'雷の縁',u:['naru','raishin'],k:'tetsu',v:.2,t:'鉄への傷＋20%'},{n:'風波の縁',u:['kaze','shio'],k:'hi',v:.2,t:'空への傷＋20%'},{n:'壁の縁',u:['bokuto','bhelm'],k:'wall',v:.3,t:'壁（木刀・兜・鎧・不壊・天兜）の体力＋30%'},{n:'札の縁',u:['bfuda','hoshi'],k:'rei',v:.2,t:'霊への傷＋20%'},{n:'福の縁',u:['fukujin','fukudanuki'],k:'money',v:.15,t:'だんごのたまる速さ＋15%'},{n:'疾風の縁',u:['senri','tboots'],k:'cd',v:.15,t:'出撃の待ち時間−15%'},{n:'骸の縁',u:['gasha','z11'],k:'boss',v:.2,t:'主への傷＋20%'},{n:'日月の縁',u:['hi','kuro'],k:'cn',v:.15,t:'奥義の溜め−15%'},{n:'具足の縁',u:['thelm','tarmor'],k:'ko',v:.2,t:'甲への傷＋20%'}];
const enOf=team=>EN.filter(e=>e.u.every(k=>team.includes(k))),enB=(team,k)=>enOf(team||[]).filter(e=>e.k===k).reduce((a,e)=>a+e.v,0);
// ===== 役割 =====  壁で受けとめ、そのうしろから攻め、だんごをためて大物を出し、一気に押す。役割ごとに、体力と攻撃をはっきり分ける
// 壁＝安くてかたいが、ほとんど攻撃しない／斬り手＝攻撃は高いが、もろい／遠く＝うしろから撃つが、とてももろい／助っ人＝止める・治す・だんご／大物＝高くて待ち時間も長いが、出ると流れが変わる
const WALLS=['bokuto','bhelm','barmor','fukai','thelm','tarmor','hgoromo','k9','k4','k2','k6','x2','x5'],AIDS=['koori','tcharm','bbeads','fukujin','kaze','k1','k5','k7','k11','k15','x1','fukudanuki','setsu','ibara','kagami'];
const ROL={wall:{n:'壁',c:'#5aa9ff',t:'敵を止められるのは壁だけ'},atk:{n:'斬り手',c:'#ff8a5a',t:'攻撃が高い。もろいので、壁のうしろから'},far:{n:'遠く',c:'#8fe07a',t:'うしろから撃つ。とてももろい'},aid:{n:'助っ人',c:'#c99bff',t:'止める・治す・だんごをふやす'},big:{n:'大物',c:'#ffc83a',t:'高いけれど、出ると流れが変わる'}},ROLK=['wall','atk','far','aid','big'];
const rolOf=k=>U[k].rl||(U[k].rl=WALLS.includes(k)?'wall':U[k].c>=680&&!AIDS.includes(k)?'big':AIDS.includes(k)?'aid':U[k].rng>=150?'far':'atk');
// 役割ごとの倍率 [体力, 攻撃, 待ち時間, 費用]。[安い仲間, 高い仲間] の2つがあるものは、費用300〜950の間をなめらかにつなぐ（高い仲間ほど、はっきり強い）
// ea・ei：敵の一撃の重さと間隔（重く、ゆっくり。壁が1体で1発を受けとめる）／ba：主の攻撃／rush：大物が出たあとの「攻めどき」の秒／mr・ms：だんごのたまる速さ／mk：倒したときの小判
const TN={wall:[[2.6,2.6],[.2,1.2],[1.1,1.1],[1,1]],atk:[[.35,2.3],[1.1,5],[2.6,1.5],[1.2,1]],far:[[.3,2],[.9,5],[2.6,1.5],[1.2,1]],aid:[[.4,.8],[.8,1.6],[2.2,1.8],[1,1]],ea:3,ei:2.3,ba:1.2,rush:9,psh:.7,mr:28,ms:20,mk:1};
// 1体の重さ：押す回数を半分にし、「何を出すか」で勝ち負けが変わるようにする（tools/ten_grid.js で「考える」と「全部すぐ」「いつも同じ」の差を測る）
// u：仲間の体力・攻撃・待ち時間を×u、だんごを÷u／w：壁はさらに×w（値段も）／b：大物の待ち時間／e：物語の雑魚は数を÷e、1体の体力・攻撃を×e／d：雑魚の強さのならし（k は奇譚）／sl・st：カイの一閃の強さと回復の秒／r：役割ごとの [攻撃, 体力]
const HV=Object.assign({u:1.5,w:2,b:1,e:1.6,d:.9,sl:.8,st:8,k:.68,m:1,cap:0,tm:10,r:{atk:[2.2,1.5],far:[1.1,1.1],big:[2.2,1.7]}},window.__HV||{});
const U0={};for(const k in U)U0[k]=[U[k].hp,U[k].atk,U[k].cd,U[k].c];
// 測って見つけた、弱すぎる仲間・強すぎる仲間の手直し（攻撃×x、体力×√x。tools/gassen_unitval.js）
const TX={z0:1.5,z11:2.3,z6:2.1,shura:1.4,kuro:1.25,gasha:1.6,mumei:2,yata:1.2,z10:1.2,z4:1.25,tfuda:.55,ryu:.5,k12:.6,k3:.75,x6:.8,homura:1.5,ttwin:1.7,senri:1.5,tkatana:1.4,kaze:1.9,koori:1.7,ibara:1.6,k1:1.8,k11:1.4,tcharm:1.6,fukujin:1.3,hgoromo:1.4};
const tune=()=>{for(const k in U){const r=rolOf(k),o=U0[k],q=TN[r==='big'?(U[k].rng>=150?'far':'atk'):r],f=clamp((o[3]-300)/650,0,1),x=TX[k]||1,v=i=>q[i][0]+(q[i][1]-q[i][0])*f;const w=r==='wall'?HV.w:1,rr=HV.r[r]||[1,1];U[k].hp=Math.round(o[0]*v(0)*Math.sqrt(x)*HV.u*w*rr[1]);U[k].atk=Math.round(o[1]*v(1)*x*HV.u*w*rr[0]);U[k].cd=+(o[2]*v(2)*(r==='big'?HV.b:HV.u*w)).toFixed(1);U[k].c=Math.round(o[3]*(r==='big'?1:v(3))*w/10)*10}};tune();
const START=['bokuto','katana'];
const SAY={bokuto:['腰が…いや、なんでもない','わしの若いころは、もっと木だった','おーい、待ってくれ〜','孫が見ておる、がんばるぞ'],katana:['あれ？ ぼく、短くない？','本気を出すと折れちゃうかも','えいっ！ …あたった？','次こそ、かっこよく決める'],
 bfuda:['はがれるから押さないで〜','今日の運勢は…「がんばれ」','ぼくら三兄弟、だれか泣いてる？','うらは見ないでね'],bhelm:['中に入ってるの、だれ？','前が見えない！','えっへん。中は空っぽ！','ずり落ちる…'],bgreat:['よっこい…しょ！','ごめん、足ふんだ？','おなかすいた〜','止まれない、止まれない！'],
 bspear:['上の空気はおいしいよ','ひっかかった！ 天井に！','遠くは任せて。近くは…任せて！','まっすぐ生きてます'],btwin:['せーの！ …ずれた','こっちが兄だよ','いや、こっちが兄だよ','けんかは、あとで！'],bscythe:['草は…どこだべ？','今日も豊作だ〜','刈るぞ〜、よけてくれ〜','お昼まだかな'],
 barmor:['着てる人、募集中です','ガシャ…あ、ネジ落ちた','重いのは、心じゃなくて体です','くすぐったい！'],bboots:['左右、逆じゃない？','かぐなよ！ ぜったいかぐなよ！','右、左、右、右、あっ','もう一歩…の次も一歩！'],bbeads:['むにゃ…あと五分…','ありがたや〜、ありがたや〜','ひとつ玉が足りない気がする','ねてません']};
const ORB=[{n:'赤玉',im:'o0'},{n:'光玉',im:'o1'},{n:'虹玉',im:'o2'},{n:'禍玉',im:'o3'}];
const orbOfArea=a=>Math.min(3,Math.floor(a/3));
// ===== 敵 =====
if(YU&&window.E)window.E.forEach((e,i)=>{if(YU.EN[i])e.n=YU.EN[i]});
const EV=()=>window.E,BV=()=>window.B;
// ===== 節（ステージ）=====
// w:[出はじめ(秒), 敵の番号, 間隔(秒), 最大数]  bs:主の番号 bt:主が出る(敵の陣の残り割合) m:強さの倍率 eb:敵の陣の体力 ki:気力
const ST=[];const plain=s=>s.daily==null&&s.evw==null&&!s.tower&&!s.dojo&&!s.kt,story=s=>plain(s)&&!s.ch2;const xpS=s=>{const i=ST.indexOf(s);return i>=0&&i<48?1+i/40:s.ch2?1+s.src/40:1};const xpF=()=>1+ST.slice(0,48).filter(t=>G.clr[t.id]).length/40;
(function(){const A=[
 // 宵の竹林（性なし。基本を覚える）
 [{n:'竹林の入口',m:1,eb:1500,w:[[2,0,4,0]]},{n:'鬼火の夜',m:1.1,eb:2000,w:[[2,0,5,0],[15,1,12,0]]},{n:'群れる牙',m:1.2,eb:2500,w:[[1,0,2.5,0],[20,3,10,0]]},{n:'鬼熊の巣',m:1.3,eb:3200,w:[[2,0,4,0],[10,7,9,0]],bs:0,bt:.8}],
 // 氷哭の谷（霊が出はじめる）
 [{n:'霧の谷',m:1.6,eb:3500,w:[[2,3,5,0],[8,4,10,0]]},{n:'凍る影',m:1.8,eb:4000,w:[[2,9,7,0],[5,3,4,0]]},{n:'甲虫の行軍',m:2,eb:4500,w:[[2,2,8,0],[4,0,3,0]]},{n:'氷竜の顎',m:2.2,eb:5500,w:[[2,4,6,0],[6,3,4,0]],bs:1,bt:.8}],
 // 雷鳴の砦（鉄が出る）
 [{n:'砦の門',m:2.6,eb:6000,w:[[2,5,8,0],[4,0,3,0]]},{n:'雷鳥の空',m:2.8,eb:6500,w:[[2,6,6,0],[5,0,4,0]]},{n:'鉄の壁',m:3,eb:7000,w:[[1,5,5,0],[3,21,14,0]]},{n:'雷神の砦',m:3.3,eb:8000,w:[[2,5,7,0],[6,6,7,0]],bs:2,bt:.85}],
 // 灼熱の炉（甲と蘇）
 [{n:'炉の入口',m:3.8,eb:8500,w:[[2,7,4,0],[6,8,14,0]]},{n:'溶岩の巨人',m:4,eb:9000,w:[[2,8,10,0],[3,7,4,0]]},{n:'骸の騎士',m:4.3,eb:9500,w:[[2,10,8,0],[4,0,3,0]]},{n:'炎帝の座',m:4.7,eb:11000,w:[[2,7,4,0],[5,8,12,0],[9,10,12,0]],bs:3,bt:.8}],
 // 黒月の玉座（霊と蘇）
 [{n:'黒い参道',m:5.3,eb:11000,w:[[2,9,5,0],[5,20,9,0]]},{n:'骨の大犬',m:5.6,eb:12000,w:[[2,19,5,0],[6,17,7,0]]},{n:'紫の僧',m:6,eb:13000,w:[[2,20,6,0],[4,22,7,0]]},{n:'禍王の玉座',m:6.5,eb:15000,w:[[2,9,5,0],[5,19,7,0],[8,20,9,0]],bs:4,bt:.8}],
 // 天喰いの門（全部が混ざる）
 [{n:'門前',m:7.2,eb:15000,w:[[2,23,12,0],[3,15,4,0]]},{n:'天狗の風',m:7.6,eb:16000,w:[[2,16,6,0],[4,15,4,0]]},{n:'鏡の兵',m:8,eb:17000,w:[[2,21,8,0],[4,22,6,0],[6,0,3,0]]},{n:'神狼の門',m:8.6,eb:20000,w:[[2,23,10,0],[4,16,7,0],[6,19,6,0]],bs:5,bt:.8}],
 // 潮鳴りの都（飛と甲）
 [{n:'珊瑚の浜',m:9.5,eb:20000,w:[[2,12,4,0],[6,13,8,0]]},{n:'鎧蟹の群れ',m:10,eb:21000,w:[[2,14,9,0],[3,12,5,0]]},{n:'くらげの空',m:10.6,eb:22000,w:[[2,13,5,0],[4,14,10,0]]},{n:'海神の都',m:11.5,eb:25000,w:[[2,12,4,0],[4,13,6,0],[7,14,10,0]],bs:6,bt:.8}],
 // 千風の崖（速い敵と飛）
 [{n:'崖の道',m:12.5,eb:25000,w:[[1,15,2.5,0],[8,16,8,0]]},{n:'鎌鼬の嵐',m:13,eb:26000,w:[[1,15,2,0],[5,3,4,0]]},{n:'天狗の宴',m:13.8,eb:27000,w:[[2,16,4,0],[4,6,6,0]]},{n:'風神の崖',m:15,eb:30000,w:[[1,15,2.5,0],[4,16,5,0],[7,6,7,0]],bs:7,bt:.8}],
 // 朽ちぬ森（蘇）
 [{n:'苔の小道',m:16,eb:30000,w:[[2,17,4,0],[6,18,8,0]]},{n:'笑い茸',m:17,eb:31000,w:[[2,18,5,0],[3,17,5,0]]},{n:'小鬼の森',m:18,eb:32000,w:[[1,17,2.5,0],[5,19,6,0]]},{n:'樹神の森',m:19.5,eb:36000,w:[[2,17,3,0],[4,18,6,0],[6,10,9,0]],bs:8,bt:.8}],
 // 白骨の原（蘇と甲）
 [{n:'白い原',m:21,eb:36000,w:[[2,10,6,0],[4,19,5,0]]},{n:'溶岩と骨',m:22,eb:37000,w:[[2,8,9,0],[3,10,7,0]]},{n:'甲の列',m:23.5,eb:38000,w:[[2,14,7,0],[3,2,6,0],[5,19,6,0]]},{n:'骸神の原',m:25,eb:42000,w:[[2,10,5,0],[4,14,8,0],[6,19,5,0]],bs:9,bt:.8}],
 // 逆さ鏡の宮（鉄と霊）
 [{n:'鏡の廊下',m:27,eb:42000,w:[[2,21,6,0],[4,22,6,0]]},{n:'狐面の影',m:28.5,eb:44000,w:[[1,22,3,0],[4,9,5,0]]},{n:'天兵の列',m:30,eb:46000,w:[[2,23,7,0],[4,21,7,0]]},{n:'鏡神の宮',m:32,eb:50000,w:[[2,21,5,0],[4,22,5,0],[6,23,8,0]],bs:10,bt:.8}],
 // 日輪の座（全部）
 [{n:'日輪の階',m:34,eb:50000,w:[[2,23,6,0],[3,16,6,0],[5,10,7,0]]},{n:'光の兵',m:36,eb:52000,w:[[2,21,5,0],[3,15,3,0],[6,14,8,0]]},{n:'すべてのしるし',m:38,eb:55000,w:[[2,5,6,0],[3,20,6,0],[4,13,6,0],[5,19,6,0],[6,2,8,0]]},{n:'日神の座',m:41,eb:60000,w:[[2,23,6,0],[3,22,5,0],[5,19,6,0],[7,14,8,0]],bs:11,bt:.8}]];
// 節ごとの手直し（はじめたばかりの人が、基本の仲間を育てて越えられる坂になるよう、測って決めた。tools/gassen_reqL.js）
 const MADJ=[1.0,1.0,1.0,0.55,1.09,0.92,0.95,1.25,0.87,1.8,0.7,0.67,1.8,1.8,1.8,0.64,1.2,1.8,1.46,0.54,1.8,0.6,0.43,0.42,0.99,0.9,1.08,0.56,0.67,1.8,0.82,0.4,1.6,1.19,1.8,0.51,1.8,1.8,1.8,0.9,0.87,1.08,1.8,0.44,0.45,1.8,0.38,0.49];
 A.forEach((L,a)=>L.forEach((s,k)=>{const m=+((1+.42*a)*(1+.08*k)*MADJ[a*4+k]).toFixed(2);ST.push(Object.assign({id:(a+1)+'-'+(k+1),a,k,ki:5+Math.floor(a*.8)+(s.bs!=null?3:0)},s,{m,eb:Math.round(1500*m*(1+.15*k))}))}))})();
// 曜日の修行：1日3回まで。日＝経験、月火＝赤玉・光玉、水木＝虹玉・禍玉、金土＝経験と玉すべて
const DAYN=['日','月','火','水','木','金','土'];
const DLY=[{n:'経験の大会',xp:4000,orb:null},{n:'赤玉の洞',xp:600,orb:0},{n:'光玉の洞',xp:600,orb:1},{n:'虹玉の洞',xp:800,orb:2},{n:'禍玉の洞',xp:800,orb:3},{n:'大修行',xp:2500,orb:-1},{n:'大修行',xp:2500,orb:-1}];
// ===== 週替わりのイベント（月曜に切りかわる。サーバーなしで日付から決める）=====
const EVW=[{n:'大波の浜',a:6,u:'x0',d:'空を飛ぶ群れ。遠くから打つ仲間で',w:[[[2,13,5,0],[4,12,6,0]],[[2,13,4,0],[3,16,6,0],[6,14,10,0]],[[1,13,3,0],[3,16,4,0],[5,14,7,0],[7,6,7,0]]],bs:6},
 {n:'竜巻の崖',a:7,u:'x1',d:'速い鎌鼬の群れ。止める・遅くする仲間で',w:[[[1,15,3,0],[6,3,6,0]],[[1,15,2.2,0],[4,16,6,0]],[[1,15,1.6,0],[3,16,4,0],[6,6,6,0]]],bs:7},
 {n:'茨の森',a:8,u:'x2',d:'倒しても起き上がる森の群れ。蘇に強い仲間で',w:[[[2,17,4,0],[5,18,7,0]],[[1,17,3,0],[3,18,5,0],[6,19,6,0]],[[1,17,2.4,0],[3,18,4,0],[5,19,4,0],[7,10,8,0]]],bs:8},
 {n:'鬼火の夜',a:4,u:'x3',d:'霊の群れ。札や霊に強い仲間で',w:[[[2,1,4,0],[5,20,7,0]],[[2,1,3,0],[3,20,5,0],[6,22,7,0]],[[1,1,2.5,0],[3,20,4,0],[5,22,5,0],[7,9,6,0]]],bs:4},
 {n:'火の山',a:3,u:'x4',d:'殻と炎の群れ。打つ仲間で殻を割ろう',w:[[[2,7,4,0],[5,8,10,0]],[[2,7,3,0],[3,8,8,0],[6,2,7,0]],[[1,7,2.5,0],[3,8,6,0],[5,2,5,0],[7,14,9,0]]],bs:3},
 {n:'水晶の谷',a:1,u:'x5',d:'鉄と氷の群れ。鉄に強い仲間で',w:[[[2,3,4,0],[5,5,7,0]],[[2,3,3,0],[3,5,5,0],[6,21,8,0]],[[1,3,2.5,0],[3,5,4,0],[5,21,6,0],[7,4,6,0]]],bs:1},
 {n:'光の宮',a:10,u:'x6',d:'鏡と影の群れ。壁を飛びこえる敵に気をつけて',w:[[[2,21,6,0],[5,22,7,0]],[[2,21,5,0],[3,22,5,0],[6,9,6,0]],[[1,21,4,0],[3,22,4,0],[5,9,5,0],[7,23,8,0]]],bs:10},
 {n:'日輪の祭',a:11,u:'x7',d:'すべてのしるしがそろう大祭り',w:[[[2,10,5,0],[4,20,6,0]],[[2,10,4,0],[3,20,5,0],[6,13,6,0],[8,5,8,0]],[[1,10,3,0],[3,20,4,0],[5,13,5,0],[7,5,6,0],[9,14,8,0]]],bs:11},
 {n:'鉄の砦',a:2,u:'tetsu1',d:'鉄の群れ。鉄に強い仲間で',w:[[[2,5,6,0],[4,23,10,0]],[[2,23,7,0],[3,5,5,0],[6,21,9,0]],[[1,23,5,0],[3,21,6,0],[5,5,4,0]]],bs:2},
 {n:'福狸の行列',a:0,u:'fukudanuki',d:'逃げ足の速い黄金狸の群れ。速い仲間と、止める仲間で',w:[[[2,11,4,0],[5,0,4,0]],[[1,11,3,0],[4,15,4,0]],[[1,11,2.2,0],[3,15,3,0],[6,6,6,0]]]},
 {n:'蘇の夜',a:9,u:'tetsu2',d:'倒しても起き上がる骨の群れ。蘇に強い仲間で',w:[[[2,10,6,0],[4,19,6,0]],[[2,19,4,0],[3,10,5,0],[6,17,6,0]],[[1,19,3,0],[3,10,4,0],[5,17,4,0],[7,18,7,0]]],bs:9}];
// 名前は data.js の EVN（タイトルの「いまだけ」の扉と同じ表）
EVW.forEach((e,i)=>{if(EVN[i])e.n=EVN[i][0]});
const weekNo=()=>{const d=new Date();d.setHours(0,0,0,0);const mon=new Date(d);mon.setDate(d.getDate()-((d.getDay()+6)%7));return Math.floor(mon.getTime()/(7*864e5))};
const EVQ=[{k:'並',m:2,gy:20},{k:'上',m:4,gy:30},{k:'極',m:7,gy:50}];
const ESTART=ST.length;EVW.forEach((e,i)=>EVQ.forEach((q,j)=>ST.push({id:'催'+i+'-'+(j+1),n:e.n+'（'+q.k+'）',a:e.a,k:j,evw:i,eq:j,m:q.m,eb:Math.round(3500*q.m),ki:8+4*j,w:e.w[j],bs:j===2?e.bs:undefined,bt:.7})));
const evNow=()=>weekNo()%EVW.length,evLeft=()=>{const d=new Date(),dd=7-((d.getDay()+6)%7);return dd};
// ===== 第二章：同じ48節が強くなって戻ってくる。節ごとにお宝（銅＝はじめて越える、金＝★3）=====
const TR=[{n:'仲間の体力',k:'hp'},{n:'仲間の攻撃',k:'atk'},{n:'だんごのたまる速さ',k:'money'},{n:'奥義の溜め',k:'cn'},{n:'霊への傷',k:'rei'},{n:'鉄への傷',k:'tetsu'},{n:'空への傷',k:'hi'},{n:'甲への傷',k:'ko'},{n:'蘇への傷',k:'so'},{n:'陣の体力',k:'base'},{n:'もらえる経験',k:'xp'},{n:'主への傷',k:'boss'}];
// 条件つきの節（各地の2節目のいくつか）
const RULE={'3-2':{maxc:300},'5-2':{nocn:1},'6-2':{wmax:3},'7-2':{maxc:500},'9-2':{nocn:1},'10-2':{wmax:4},'11-2':{maxc:600},'12-2':{nocn:1,wmax:5}};
const ruleTxt=r=>r?[r.tl?r.tl+'秒以内に敵の陣をこわす':'',r.ucap?'場に出せるのは'+r.ucap+'体まで':'',r.basic?'基本の仲間だけ':'',r.nowall?'壁の仲間は出せない':'',r.minc?'費用'+r.minc+'以上の仲間だけ':'',r.maxc?'費用'+r.maxc+'以下の仲間だけ':'',r.nocn?'奥義なし':'',r.wmax?'かまどはLv'+r.wmax+'まで':''].filter(Boolean).join('・'):'';
for(const s of ST)if(RULE[s.id])s.rule=RULE[s.id];
const ruleOk=(r,k)=>!r||!(r.maxc&&U[k].c>r.maxc||r.minc&&U[k].c<r.minc||r.basic&&(U[k].j||U[k].ga||U[k].evu||U[k].kn)||r.nowall&&WALLS.includes(k));
// 驚きのある節：大群（rush）・奇襲（amb）・主が先に出る（bt:1）
const SURP={'2-3':[[35,0,.25,10,'rush']],'3-3':[[25,3,1.5,4,'amb']],'4-2':[[30,7,.3,8,'rush']],'5-3':[[30,9,1.2,4,'amb']],'6-1':[[40,15,.25,10,'rush']],'7-1':[[25,12,1.5,4,'amb']],'8-2':[[35,15,.2,14,'rush']],'9-1':[[30,17,1.2,5,'amb']],'10-3':[[20,19,1.6,4,'amb']],'11-1':[[30,22,1,5,'amb'],[50,23,.3,10,'rush']],'12-1':[[25,19,.25,12,'rush'],[45,9,1,5,'amb']]};
for(const s of ST)if(SURP[s.id]){s.w=s.w.concat(SURP[s.id]);s.surp=1}
ST.filter(s=>s.id==='6-3').forEach(s=>{if(s.bs==null){s.bs=5;s.bt=1;s.surp=1}});
// 節ごとの仕上げ（tools/story_tune.js で測って決める）：基本の仲間が目安Lvで、技を3割ほど使えて、6割勝てる強さ（主は5割）。経験は m0（もとの強さ）で決まる
const EBK=.3,EBQ=.4,HM=[4.09,8.6,9.262,5.302,8.14,4.7,11.21,4.96,3.84,8.128,2.04,3.697,10.355,6.281,10.687,10.617,4.741,7.8,4.51,8.888,6.674,7.921,5.791,7.322,27.76,8.638,16.392,22.199,12.928,11.186,12.571,14.371,20.902,8.104,28.016,24.602,33.955,31.622,7.503,15.626,8.548,6.342,4.517,9.518,15.679,4.784,22.267,13.541,814.627,289.257,178.415,35.428,39.316,53.842,287.767,21.866,42.212,68.595,10.66,14.752,79.402,67.731,83.449,24.072,19.033,40.79,12.527,27.846,58.028,22.243,15.491,15.345,55.723,17.456,24.589,37.278,17.518,24.966,16.723,19.091,37.949,10.61,48.858,27.446,43.798,59.386,13.592,23.702,12.52,12.858,7.754,12.479,15.755,5.419,31.083,17.772];
const C2START=ST.length;ST.slice(0,48).forEach((s,i)=>{const f=2.6-1.25*(i/47);ST.push(Object.assign({},s,{id:'真'+s.id,ch2:1,src:i,m:+(s.m*f).toFixed(2),eb:Math.round(s.eb*f),ki:s.ki+4}))});
// お宝の力：地ごとに（銅1・金3）×4節＝最大12点、1点につき2.5%（最大30%）
const trPt=a=>{let p=0;for(let k=0;k<4;k++){const q=(G.tr||{})['真'+(a+1)+'-'+(k+1)]||0;p+=q===2?3:q===1?1:0}return p},trB=key=>{const a=TR.findIndex(t=>t.k===key);return a<0?0:trPt(a)*.025};
// ===== 雲のはしご：終わりのない登り。階ごとに＋6%、10階ごとに主。敵の組み合わせは階で決まる（同じ階はいつも同じ）=====
for(let i=0;i<96;i++){const s=ST[i<48?i:C2START+i-48],q=HM[i]||1;s.m0=s.m;s.m=+(s.m*q).toFixed(3);s.eb=Math.round(s.eb*EBK*Math.pow(q,EBQ))}
// はじめの5つは、はじめての子が1分ちょっとで勝てる軽さに（仲間が2〜4体しかいないので、長いと同じボタンを押すだけになる）
[[.5,.4],[.5,.4],[.45,.35],[.65,.5],[.5,.45]].forEach(([m,e],i)=>{const s=ST[i];s.m=+(s.m*m).toFixed(3);s.eb=Math.round(s.eb*e)});
const TOWER=ST.length;ST.push({id:'はしご',n:'雲のはしご',a:5,k:0,tower:1,m:1,eb:3000,ki:6,w:[]});
function towerSet(f){const s=ST[TOWER],rng=(()=>{let x=f*9301+49297;return()=>(x=(x*9301+49297)%233280)/233280})();const pool=[...Array(24).keys()].filter(i=>i!==11);const n=2+Math.min(3,Math.floor(f/15));const w=[];const isFly=i=>!!EV()[i].fly&&EV()[i].pr!=='tetsu',isNasty=i=>[9,13,18,22].includes(i);let nf=0,nn=0;const prs=new Set();for(let i=0;i<n;i++){let e,t=0;do{e=pool[Math.floor(rng()*pool.length)];t++}while(t<40&&(f<=50&&(isFly(e)&&nf>=1||isNasty(e)&&nn>=1)||w.some(x=>x[1]===e)||EV()[e].pr&&!prs.has(EV()[e].pr)&&prs.size>=2));if(EV()[e].pr)prs.add(EV()[e].pr);if(isFly(e))nf++;if(isNasty(e))nn++;w.push([1+i*3,e,(3+rng()*4)*Math.max(1,n/3),0])}
 Object.assign(s,{n:'雲のはしご '+f+'段目',fl:f,m:+(2.2*Math.pow(1.03,f-1)).toFixed(2),eb:Math.round(3000*Math.pow(1.025,f-1)),w,bs:f%10===0?(f/10-1)%12:undefined,bt:.75,a:(f-1)%12});return s}
// 腕比べ大会：週替わりの相手に2分で与えた傷が点数。自分の最高点が節目を越えると、その週のごほうび
const DOJO_T=120,DJT=[{s:2e4,t:'福玉10',g:{gy:10}},{s:5e4,t:'赤玉3・光玉3',g:{orb:[3,3,0,0]}},{s:15e4,t:'福玉20',g:{gy:20}},{s:4e5,t:'虹玉3・禍玉3',g:{orb:[0,0,3,3]}},{s:7e5,t:'福引券1枚',g:{tk:1}},{s:1e6,t:'福玉50',g:{gy:50}}];
function djNow(){const w=weekNo();if(!G.dj||G.dj.w!==w)G.dj={w,best:0,got:0};return G.dj}
function dojoSet(){const s=ST[DOJO],w=weekNo(),pool=[...Array(24).keys()].filter(i=>i!==11&&i!==9&&i!==22);const a=pool[(w*7)%pool.length],b=pool[(w*11+5)%pool.length];s.bs=w%12;s.a=w%12;s.w=[[1,a,4,0],[3,b===a?pool[(w+1)%pool.length]:b,6,0]];s.n='腕比べ大会（'+BV()[s.bs].n+'）'}
const DOJO=ST.length;ST.push({id:'大会',n:'腕比べ大会',a:0,k:0,dojo:1,m:3,eb:1e12,ki:5,bt:1,bs:0,w:[[1,0,4,0]]});
const DSTART=ST.length;
DLY.forEach((d,i)=>{const lv=[{m:1.5,k:'初'},{m:3,k:'中'},{m:5.5,k:'上'}];lv.forEach((q,j)=>ST.push({id:'曜'+i+'-'+(j+1),n:d.n+'（'+q.k+'）',a:[0,3,6,1,4,8,10][i],k:j,daily:i,dq:j,m:q.m,eb:Math.round(3000*q.m),ki:0,w:[[2,[11,0,3,7][j%4],4,0],[3,[0,17,10,23][(i+j)%4],6,0],[8,11,9,0]]}))});
// ===== 奇譚：物語とは別に、どれからでも挑める小さな地図（中身は kitan.js）。編成は6体まで、冠2は5体、冠3は4体 =====
const WZA=window.GWAZA||null;
const SHI=window.SHIKAKE,gmOf=(t,x)=>t.gm?Object.assign({},t.gm,x.gm||{}):null;
const KT=window.KT||[],KSTART=ST.length,KTM=[6,5,4];
KT.forEach((t,i)=>KTM.forEach((tm,c)=>t.s.forEach((x,k)=>{const lv=Math.min(50,t.lv+13*c),m=x.m[c];ST.push({id:'奇'+(i+1)+'-'+(k+1)+(c?'冠'+(c+1):''),n:x.n,a:t.a,k,kt:1,mi:i,cr:c,tm,lv,q:x.q,len:x.len,w:x.w,rule:x.rule,bs:x.bs,bt:x.bt,m,eb:Math.round(1500*m*(1+.15*k)),ki:8+2*c,gm:gmOf(t,x),o:x.o,ap:x.ap,df:x.df,v:x.v,e:x.e,m1:x.m[0]})})));
const ktSid=(i,k,c)=>KSTART+i*12+c*4+k,ktId=(i,k,c)=>ST[ktSid(i,k,c)].id,ktCap=s=>s.kt?s.lv+5:99,ktDay=s=>new Date(s+'T00:00:00').getTime();
const tstAll=()=>TST&&!!(G&&G.tall);
const ktOpen=i=>{const o=KT[i].open;return o.clr?!!G.clr[o.clr]:tstAll()||Date.now()>=ktDay(o.mon)},ktN=(i,c)=>[0,1,2,3].filter(k=>G.clr[ktId(i,k,c)]).length;
// 冠：冠1を4節とも越えると冠2、冠2を越えると冠3。4節目は、1〜3を越えてから
// 毎週の奇譚は、月曜に2節・水曜に1節・金曜に1節と開く（一度開いたら閉じない）
const KTDAY=[0,0,2,4],ktWait=(i,k)=>{const o=KT[i].open;if(!o.mon||tstAll())return null;const t=new Date(o.mon+'T00:00:00');t.setDate(t.getDate()+KTDAY[k]);return Date.now()<t.getTime()?t:null};
const ktStOpen=(i,k,c)=>ktOpen(i)&&!ktWait(i,k)&&(!c||ktN(i,c-1)===4)&&(k<3||[0,1,2].every(q=>G.clr[ktId(i,q,c)]));
// お休み：冠2・3では、勝ったときの仲間は、同じ奇譚・同じ冠のほかの節に出られない（木刀だけは何度でも）
const ktRest=s=>{const o={};if(!s.kt||!s.cr)return o;for(let k=0;k<4;k++){if(k===s.k)continue;for(const u of (G.ktr||{})[ktId(s.mi,k,s.cr)]||[])if(u!=='bokuto')o[u]=ST[ktSid(s.mi,k,s.cr)].n}return o};
// ===== お題：月曜と金曜に変わる（週末だけの子も、1つは遊べる）。開いている奇譚から1枚を選び、決まりを1つ足す。強さは遊び手に合わせる。日付で決まるので終わりがない =====
const ODL=[{nowall:1},{maxc:400},{ucap:8},{nocn:1},{wmax:3},{tm:4},{minc:300},{tl:130}],ODS=ST.length;for(let k=0;k<4;k++)ST.push({id:'お題'+(k+1),n:'',a:0,k,kt:1,od:1,mi:0,cr:0,tm:6,lv:10,w:[[1,0,4,0]],m:1,eb:1500,ki:8});
const odOpen=()=>{const L=KT.map((t,i)=>i).filter(ktOpen);if(!G.odo&&L.length>=8&&(L.every(i=>ktN(i,0)===4)||Date.now()>=ktDay('2027-02-22')))G.odo=1;return !!G.odo};
const odBad=(t,q)=>t.gm&&(t.gm.k==='mame'&&q.nocn||t.gm.k==='kaze'&&q.maxc)||t.s.some(x=>{const r=x.rule||{};return Object.keys(q).some(k=>r[k]!=null)||q.maxc&&r.minc||q.minc&&r.maxc||q.nocn&&r.wmax||q.wmax&&r.mon});
const odNo=()=>weekNo()*2+((new Date().getDay()+6)%7>3?1:0),odLeft=()=>{const d=(new Date().getDay()+6)%7;return d>3?7-d:4-d};
function odSet(){const w=odNo();if(!G.od||G.od.w!==w){const L=KT.map((t,i)=>i).filter(ktOpen),O=owned(),e=Object.keys(O).map(k=>effL(k,O)).sort((a,b)=>b-a).slice(0,8),av=e.reduce((a,b)=>a+b,0)/Math.max(1,e.length);G.od={w,mi:L[(w*7+3)%L.length],r:(w*5+Math.floor(w/16)*3+1)%ODL.length,lv:Math.round(clamp(av-2,10,50)),d:{}};for(let i=0;i<ODL.length&&odBad(KT[G.od.mi],ODL[G.od.r]);i++)G.od.r=(G.od.r+1)%ODL.length}
 const t=KT[G.od.mi],q=ODL[G.od.r];t.s.forEach((x,k)=>{const r=Object.assign({},x.rule,q);const tm=r.tm||6;delete r.tm;const m=+(x.m[0]*(1+.15*(G.od.lv-1))/(1+.15*(t.lv-1))*.7).toFixed(2);Object.assign(ST[ODS+k],{n:x.n,a:t.a,mi:G.od.mi,tm,lv:G.od.lv,q:x.q,len:x.len,w:x.w,rule:Object.keys(r).length?r:undefined,bs:x.bs,bt:x.bt,m,eb:Math.round(1500*m*(1+.15*k)),gm:gmOf(t,x),o:x.o,ap:x.ap,df:x.df,v:x.v,e:x.e,m1:x.m[0]})});return G.od}
const odTxt=()=>{const q=ODL[G.od.r];return q.tm?'出せる仲間は4体まで':ruleTxt(q)};
// ===== 記録 =====
// 本編のテストプレイから来たとき（gassen.html?test）は、本当の記録にふれず、テスト用の場所だけを読み書きする
const TST=/[?&]test\b/.test((window.location&&window.location.search)||''),MK=TST?'jingi.test':'jingi.v1',GK=TST?'jingi.gstest':'jingi.gs';
let G=null;
const gFresh=()=>({v:1,ki:30,kt:Date.now(),xp:0,lv:{},team:START.slice(),clr:{},got:{},own:{},evo:{},orb:[0,0,0,0],day:'',dtry:{},pulls:0});
function gLoad(){let raw=null;try{raw=localStorage.getItem(GK)}catch(e){}{const m=mainS();if(m&&m.gs){let loc=null;try{loc=raw?JSON.parse(raw):null}catch(e){}const prog=g=>Object.keys(g.clr||{}).length*1e9+Object.values(g.lv||{}).reduce((x,y)=>x+y,0)*1e5+(g.pulls||0)*1e3+Math.min(999,(g.xp||0)/1000);if(!loc||prog(m.gs)>prog(loc))raw=JSON.stringify(m.gs)}}try{G=Object.assign(gFresh(),JSON.parse(raw||'{}'))}catch(e){G=gFresh()}if(!raw){if(TST)tstFill(tstFrom());else G.team=defTeam()}KT.forEach((t,i)=>{const k='k'+(i+1);if(U[k]&&!G.own[k]&&ktN(i,0)===4)G.own[k]=1})}
// はじめの編成：壁2・速い1・あとは強い順
// はじめの編成：壁3・斬り手2・遠く2・助っ人1・大物2をねらい、足りなければ安い順にうめる
function defTeam(){const O=owned(),ks=Object.keys(U).filter(k=>O[k]).sort((a,b)=>U[a].c-U[b].c),T=[];for(const [r,n] of [['wall',3],['atk',2],['far',2],['aid',1],['big',2]])ks.filter(k=>rolOf(k)===r).slice(0,n).forEach(k=>T.push(k));for(const k of ks)if(T.length<10&&!T.includes(k))T.push(k);return byRol(T.slice(0,10))}
// ===== テスト用の進み具合（本編のテストプレイから来たときだけ） =====
const TPS=[['はじめて',0],['2-4まで（奇譚が開く）',8],['6-4まで（はしごと大会が開く）',24],['第一章ぜんぶ',48],['第二章ぜんぶ',96],['奇譚もぜんぶ（お題が始まる）',97]];
// 本編のテストで越えた地の数を、合戦の節に置きかえる（1つの地が4節）
function tstFrom(){const c=mainS().clear||{};let a=0;while(a<12&&c[a])a++;return a*4}
function tstFill(n){const keep={mute:G&&G.mute,tall:G&&G.tall};G=Object.assign(gFresh(),{day:G&&G.day||'',stamp:G&&G.stamp||0,dtry:{},intro:1,tst:n},keep);
 const on=(a,b)=>{for(let i=a;i<b;i++)if(ST[i])G.clr[ST[i].id]=3};on(0,Math.min(n,48));if(n>48)on(C2START,C2START+Math.min(n,96)-48);
 if(n>96)KT.forEach((t,i)=>{if(ktOpen(i)){for(let c=0;c<3;c++)for(let k=0;k<4;k++)G.clr[ktId(i,k,c)]=1;if(U['k'+(i+1)])G.own['k'+(i+1)]=1}});
 const L=n>=48?30:n?Math.max(3,Math.min(30,meyasu(ST[n-1]))):1;for(const k in U)if(L>1)G.lv[k]=L;if(n)G.xp=20000;G.tk=n?10:0;if(n>=24)G.orb=[30,30,30,30];if(n>=8)for(const k in U)if(U[k].ga&&Object.keys(U).indexOf(k)%(n>=48?1:3)===0)G.own[k]=1;
 G.team=defTeam();G.ki=KIMAX()}
function tstView(){const e=$('#gtst');if(!e)return;e.hidden=!TST;if(!TST)return;e.innerHTML=`<details><summary><b>テストプレイ中</b>　進み具合を変える ▼</summary><p>本当の記録は変わらない</p><div><select id="gtsS" aria-label="進み具合">${TPS.map(([n,v])=>`<option value="${v}">${n}</option>`).join('')}</select><button id="gtsG">この進み具合にする</button></div><div><button id="gtsA">${G.tall?'奇譚の日付を本当にもどす':'まだ先の奇譚も全部開く'}</button><button id="gtsK">気力と福玉を満タン</button></div></details>`;
 $('#gtsS').value=[...TPS].reverse().find(([,v])=>v<=(G.tst||0))[1];
 $('#gtsG').onclick=()=>{tstFill(+$('#gtsS').value);gSave();homePg()};$('#gtsA').onclick=()=>{G.tall=G.tall?0:1;gSave();homePg()};$('#gtsK').onclick=()=>{G.ki=Math.max(G.ki,KIMAX());addFuku(5000,'テスト');gSave();homePg()}}
// 本編の記録（jingi.v1）の中にも写しを入れる。本編の「記録を別の端末へ移す」で一緒に運ばれる
function gSave(){if(window.KG&&KG.stale)return;G.saved=Date.now();try{localStorage.setItem(GK,JSON.stringify(G))}catch(e){if(window.KG)KG.fail()}try{const m=mainS();if(m&&m.v===1){m.gs=G;localStorage.setItem(MK,JSON.stringify(m))}}catch(e){}}
function mainS(){try{return JSON.parse(localStorage.getItem(MK)||'{}')||{}}catch(e){return {}}}
function addFuku(n,w){const s=mainS();if(!s||s.v!==1||window.KG&&KG.stale)return false;if(n<0&&(s.gy||0)<-n)return false;s.gy=(s.gy||0)+n;if(n<0&&s.gyp)s.gyp=Math.max(0,s.gyp+n);const d=new Date();s.gyh=[{n,w:w||'神器合戦',d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}].concat(s.gyh||[]).slice(0,40);try{localStorage.setItem(MK,JSON.stringify(s));return true}catch(e){return false}}
// 持っている仲間：はじめの2体＋本編で手に入れた神器
function owned(){const s=mainS(),o={};for(const k of START)o[k]={aw:0,sp:0};const best={};for(const it of [...(s.inv||[]),...(s.mi||[])])if(it.j){const b=best[it.j];if(!b||((it.aw||0)*10+(it.sp||0))>((b.aw||0)*10+(b.sp||0)))best[it.j]=it}
 for(const k in U){const j=U[k].j;if(!j)continue;if(best[j])o[k]={aw:best[j].aw||0,sp:best[j].sp||0};else if(s.jdex&&s.jdex[j])o[k]={aw:0,sp:0}}
 for(const k in (G&&G.own)||{})if(G.own[k]>0&&U[k]){if(o[k])o[k]=Object.assign({},o[k],{dup:G.own[k]});else o[k]={aw:0,sp:0,dup:G.own[k]-1}}
 for(const k in U)if(U[k].ul&&G&&G.clr[U[k].ul])o[k]={aw:0,sp:0};return o}
// 強さ：合戦のレベル（経験で上げる、最大30）＋本編の覚醒と重ね（覚醒1つで+2、重ね1つで+1、最大+12）
const MAXL=30;
const lvOf=k=>G.lv[k]||1,bonusOf=(k,O)=>{const o=(O||owned())[k];if(!o)return 0;return Math.min(12,2*(o.aw||0)+Math.min(4,o.sp||0))+Math.min(10,o.dup||0)};
const effL=(k,O)=>lvOf(k)+bonusOf(k,O);
const mulL=L=>1+.15*(L-1);
const upCost=L=>Math.round(40*Math.pow(L,1.5));
// 限界突破：Lv30から先（50まで）は、経験に加えて玉がいる（仲間ごとの色2つ＋次の色1つ）
const MAXL2=50,orbOf=k=>Object.keys(U).indexOf(k)%4,upOrb=(k,L)=>{if(L<MAXL)return null;const c=[0,0,0,0],i=orbOf(k);c[i]+=2;c[(i+1)%4]+=1;return c};
// 育てる順：レベル→進化（Lv10、神器だけ）→真の姿（Lv30）→本能（真の姿のあと1つ選ぶ）→限界突破（Lv31〜50）
const HON=[{k:'atk',n:'力',t:'攻撃＋25%'},{k:'hp',n:'体',t:'体力＋30%'},{k:'cd',n:'速',t:'出撃の待ち時間−30%'}],honCost=k=>{const c=[0,0,0,0];c[orbOf(k)]=3;c[(orbOf(k)+2)%4]=3;return c},honOf=k=>(G.hon||{})[k];
function setHon(k,h){const c=honCost(k);if(lvOf(k)<MAXL||!isTF(k)||!c.every((n,i)=>G.orb[i]>=n))return false;c.forEach((n,i)=>G.orb[i]-=n);G.hon=Object.assign({},G.hon,{[k]:h});gSave();return true}
function canUp(k){const L=lvOf(k);if(L>=MAXL2)return false;if(G.xp<upCost(L))return false;const o=upOrb(k,L);return !o||o.every((n,i)=>G.orb[i]>=n)}
function doUp(k){if(!canUp(k))return false;const L=lvOf(k),o=upOrb(k,L);G.xp-=upCost(L);if(o)o.forEach((n,i)=>G.orb[i]-=n);G.lv[k]=L+1;return true}
// ===== 気力 =====
const KIMAX=()=>30+Math.min(60,Object.keys(G.clr).filter(k=>/^[\d真]/.test(k)).length)+Math.min(40,Math.floor((G.rkv||0)/50)),KIRATE=60e3;
const MIS=[{k:'win',n:'ステージを3回越える',goal:3,gy:10},{k:'dly',n:'修行を1回する',goal:1,gy:10},{k:'dep',n:'仲間を30体出す',goal:30,gy:10}];
function misAdd(k,n){if(typeof feat==='function'&&!feat('mis'))return;G.mis=G.mis||{};G.mis[k]=(G.mis[k]||0)+n;for(const m of MIS)if(m.k===k&&G.mis[k]>=m.goal&&!(G.misd||{})[k]){G.misd=Object.assign({},G.misd,{[k]:1});if(addFuku(m.gy,'合戦のおつとめ：'+m.n))G.misGot=(G.misGot||[]).concat(m.n+' 福玉+'+m.gy)}}
// ログインスタンプ：7日でひと回り。7日目はふたつ星以上が必ず出る福引券
const STAMP=[{n:'福玉10',gy:10},{n:'赤玉3',orb:[0,3]},{n:'経験2000',xp:2000},{n:'福玉20',gy:20},{n:'光玉3',orb:[1,3]},{n:'経験5000',xp:5000},{n:'ふたつ星以上の福引券',tk:1}];
function stampGive(){const n=((G.stamp||0)%7)+1;G.stamp=n;const r=STAMP[n-1];if(r.gy)addFuku(r.gy,'ログインスタンプ'+n+'日目');if(r.orb)G.orb[r.orb[0]]+=r.orb[1];if(r.xp)G.xp+=r.xp;if(r.tk)G.tk=(G.tk||0)+1;return {n,r}}
function stampView(st){const e=$('#gstamp');if(!e)return;e.classList.toggle('open',!!st);e.onclick=()=>e.classList.toggle('open');e.innerHTML=`<b>ログインスタンプ</b>　${G.stamp||0}/7日目${st?'　今日のごほうび：<b style="color:#ffd85a">'+st.r.n+'</b>':''} <small class="gfa">▼</small><div class="gstp gfold">${STAMP.map((x,i)=>`<span class="${i<(G.stamp||0)?'on':''}${i===6?' big':''}"><i>${i+1}日目</i>${x.n}</span>`).join('')}</div>`}
const dailyTxt=d=>`<b>今日のおみやげ</b><br>気力 +${d.ki}${d.gy?'　福玉 +'+d.gy:''}${d.st?'　'+d.st.n+'日目のスタンプ「'+d.st.r.n+'」':''}`;
function daily(){const d=new Date(),k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(G.day===k)return null;G.day=k;G.dtry={};G.mis={};G.misd={};G.ki+=10;const sx=seaNow(),g5=5+(sx&&sx.gy||0);const gy=addFuku(g5,'合戦の毎日のおみやげ')?g5:0;const st=stampGive();gSave();return {ki:10,gy,sea:sx,st}}
function kiTick(){const now=Date.now(),mx=KIMAX();if(G.ki>=mx){G.kt=now;return}const n=Math.floor((now-G.kt)/KIRATE);if(n>0){G.ki=Math.min(mx,G.ki+n);G.kt+=n*KIRATE;if(G.ki>=mx)G.kt=now}}

// ===== 戦い =====
const DMGX=1.8,VIEW=560,EBASE_Y=60,ESP=110;let LANE=1300,BASE_Y=1240,USP=1190;const setLane=n=>{LANE=n||1300;BASE_Y=LANE-60;USP=LANE-110};
let B=null; // 戦いの状態
const canEvo=k=>U[k].j&&window.J[U[k].j]&&window.J[U[k].j].si!=null,tfOK=k=>!canEvo(k)||!!(G.evo&&G.evo[k]),isTF=k=>!!(G&&G.tf&&G.tf[k]&&tfOK(k)),tfCost=k=>[5,5,5,5],evoCost=k=>{const i=Object.keys(U).indexOf(k)%4;const c=[0,0,0,0];c[i]=6;c[(i+1)%4]+=3;return c};
// 仲間・敵・主は、同じ形の箱に入れる（形をそろえると計算がずっと速い）
function Act(o){this.side=0;this.k='';this.d=null;this.n='';this.im='';this.hp=0.5;this.max=0.5;this.atk=0.5;this.rng=0;this.sp=0.5;this.ai=0.5;this.ar=false;this.kb=0;this.kbn=0;this.st=null;this.ab=null;this.x=0.5;this.y=0.5;this.at=0.5;this.fs=0.5;this.stun=0.5;this.frz=0.5;this.slow=0.5;this.weak=0.5;this.psn=0.5;this.fl=0.5;this.atkT=0.5;this.guts=0;this.nokb=false;this.pr='';this.fly=false;this.sh=0;this.rv=0;this.hard=0;this.mid=0;this.boss=0;this.big=0;this.bigz=0;this.bi=-1;this.ei=-1;this.roar=null;this.rw=0;this.tint=null;this.ev=false;this.tf=false;this.nf=false;this.na=null;this.dead=0;this.shadow=0;this.bone=0;this.warp=0;this.warped=0;this.gx=0;this.ewave=0;this.ref=0;
 this.gma=0;this.gmd=null;this.vul=0.5;this.hold=0.5;this.flee=0.5;this.wz=null;this.wper=0.5;this.wt=0.5;this.wp=0.5;this.oni=0;this.kai=0;this.kl='';this.kp=null;this.thief=0;this.ball=0;this.fuku=0;this.mirr=0;this.loot=0;this.back=0;this.ate=0;this.eat=0;this.ml=0;this.sc=0;this.kus=0.5;this.yt=0.5;this.bt=0.5;this.an=0;this.eg=0;this.pf=0;this.sg=0;this.hr=0.5;this.cr=0.5;this.hx=0.5;this.pre=0.5;this.post=0.5;this.tx=0.5;this.ty=0.5;this.vy=0.5;
 for(const q of ACT0)this[q]=0;for(const q in o)this[q]=o[q];this.hx=this.x}
const ACT0=['bt','hp','max','atk','sp','ai','x','y','at','fs','stun','frz','slow','weak','psn','fl','atkT','vul','hold','flee','wper','wt','wp','kus','yt','hr','cr','hx','pre','post','tx','ty','vy'];
function mkUnit(k,L){const d=U[k],ev=G&&G.evo&&G.evo[k]&&canEvo(k),tm=B&&B.team||[],m=mulL(L)*(ev?1.6:1)*(isTF(k)?1.3:1),ro=rolOf(k),th=(ro==='wall'?1+.8*fd('w1'):1)*(1+trB('hp')+enB(tm,'hp')+(WALLS.includes(k)?enB(tm,'wall'):0))*(honOf(k)==='hp'?1.3:1),ta=(ro==='atk'?1+.5*fd('a1'):ro==='far'?1+.5*fd('f1'):1)*(1+trB('atk')+enB(tm,'atk'))*(honOf(k)==='atk'?1.25:1);return new Act({side:0,k,d,ev,nf:!!d.nf,tint:!na(k)&&d.tn||null,tf:isTF(k),n:(isTF(k)?'真・':ev?'超・':'')+d.n,na:na(k),im:na(k)?na(k):ev?'s'+window.J[d.j].si:(d.im||('i'+window.J[d.j].i)),hp:d.hp*m*th,max:d.hp*m*th,atk:d.atk*m*ta,rng:d.rng+(ro==='far'?70*fd('f2'):0),sp:d.sp,ai:d.ai,ar:!!d.ar||ro==='far'&&fd('f2')>0,kb:d.kb,kbn:0,st:d.st||[],ab:d.ab||{},y:USP,x:(R()-.5)*230,at:R()*.3,fs:0,stun:0,frz:0,slow:0,guts:d.ab&&d.ab.guts?1:0,nokb:!!(d.ab&&d.ab.nokb)})}
// 敵ごとの特技：t＝出陣の画面に出す説明
const EAB={2:{ab:{kn:.3},t:'突進でふっとばす'},3:{ab:{frz:[.25,1.2]},t:'かむと凍らせる'},4:{ar:1,t:'氷の弾が広がる（範囲）'},5:{rng:300,t:'とても遠くから撃つ'},6:{ab:{kn:.35},sp:1.6,t:'速い突撃でふっとばす'},7:{ar:1,t:'火を吐く（範囲）'},8:{ar:1,ab:{kn:.45},t:'地ならし（範囲でふっとばす）'},9:{warp:1,t:'壁を飛びこえて後ろを襲う'},11:{gx:5,sp:1.4,t:'倒すとだんごが5倍'},12:{rng:140,t:'長い槍で2列向こうまで突く'},13:{ab:{psn:3},t:'毒で体力が減りつづける'},14:{nokb:1,t:'ふっとばない'},15:{ai:.85,t:'すばやい連撃'},16:{ewave:320,t:'一本道を走る波で撃つ'},18:{ab:{lol:[.22,1]},t:'笑わせて、しばらく動けなくする'},20:{ab:{weak:[.45,3]},t:'呪いで力を半分にする'},21:{ref:.2,t:'近くで斬ると、傷を跳ね返す'},22:{warp:1,t:'壁を飛びこえて後ろを襲う'},23:{ab:{kn:.3},t:'剣でふっとばす'}};
const wo=w=>w[5]||{},wPr=w=>wo(w).pr!=null?wo(w).pr:EV()[w[1]].pr||'',wFly=w=>wPr(w)==='hi'||!!EV()[w[1]].fly&&wPr(w)!=='tetsu',PRX={tetsu:'鉄の',rei:'霊の',hi:'空の',so:'蘇りの',ko:'殻の'},wName=w=>wo(w).n||(wo(w).pr&&wo(w).pr!==EV()[w[1]].pr?PRX[wo(w).pr]:'')+EV()[w[1]].n;
// 奇譚の親玉の絵（届いていれば使う）。q＝敵の組の細かい指定。親玉が何人もいる地図は、名前で見分ける（12＝師範だけ、13＝風神のまま、14＝鬼を1体ずつ）
const KBA={11:{'からくり師範':'n_k12'},12:{},13:{'赤鬼':'n_k14a','青鬼':'n_k14b'}};
const kbArt=(s,q)=>{if(!s||!s.kt||s.k!==3)return null;const m=KBA[s.mi],k=m?m[q&&q.n]:'n_k'+(s.mi+1);return k&&(window.ART2||{})[k]?k:null},bsIm=s=>kbArt(s)||'b'+s.bs,bsN=s=>kbArt(s)?s.n:BV()[s.bs].n;
function mkEnemy(i,m,q){if(G&&!(B&&B.sim)){G.seen=G.seen||{};G.seen[i]=1}const e=EV()[i];const sh=e.ai==='shoot';const o=new Act({side:1,ei:i,n:e.n,im:'e'+i,hp:e.hp*260*m,max:e.hp*260*m,atk:e.d*22*m*TN.ea,rng:sh?230:65,sp:e.sp*.55,ai:(sh?1.8:1.3)*TN.ei,ar:false,kb:2,kbn:0,pr:e.pr||'',fly:!!e.fly&&e.pr!=='tetsu',y:ESP,x:(R()-.5)*230,at:R()*.5,fs:0,stun:0,frz:0,slow:0,sh:e.pr==='ko'?3:0,rv:e.pr==='so'?1:0,ab:e.ai==='charge'?{kn:.2}:sh&&e.pr==='rei'?{slow:[.3,1.5]}:{}});const x=EAB[i];if(x){if(x.ab)o.ab=Object.assign({},o.ab,x.ab);if(x.ar)o.ar=true;if(x.rng)o.rng=x.rng;if(x.sp)o.sp*=x.sp;if(x.ai)o.ai=x.ai*TN.ei;if(x.warp)o.warp=1;if(x.gx)o.gx=x.gx;if(x.nokb){o.nokb=1;o.kb=0}if(x.ewave)o.ewave=x.ewave;if(x.ref)o.ref=x.ref}
 if(q){if(q.n)o.n=q.n;const f=q.m||1;o.hp*=f*(q.hp||1);o.max=o.hp;o.atk*=f*(q.atk||1);if(q.sp)o.sp*=q.sp;if(q.rng)o.rng=q.rng;if(q.big){o.bigz=q.big;o.kb=q.kb||3;o.mid=1}if(q.nokb){o.nokb=1;o.kb=0}if(q.hard)o.hard=1;if(q.wz){o.wz=q.wz;o.wper=q.wper||13;o.wt=q.wt||5}if(q.kai)o.kai=1;if(q.oni)o.oni=1;if(q.pr!=null){o.pr=q.pr;o.fly=q.pr==='hi'||!!e.fly&&q.pr!=='tetsu';o.sh=q.pr==='ko'?3:0;o.rv=q.pr==='so'?1:0;if(q.pr!==(e.pr||''))o.tint=q.pr}const kb=q.big&&kbArt(B&&B.s,q);if(kb){o.im=kb;o.tint=null}}if(B&&B.s.kt&&!(q&&q.n)){const k=skOf(B.s,i);if(k){o.n=k[0];if(!o.tint)o.tint=k[1]}}return o}
// 主ごとの大技（11秒ごと、1.5秒前に予告）
const BSK=[{k:'charge',n:'鬼熊の突進'},{k:'freeze',n:'氷竜の吹雪'},{k:'bolt',n:'雷神の雷'},{k:'fwave',n:'炎帝の炎の波'},{k:'summon',n:'禍王の呼び声'},{k:'roar',n:'神狼の咆哮'},{k:'tide',n:'海神の大波'},{k:'gale',n:'風神の竜巻'},{k:'heal',n:'樹神の再生'},{k:'bones',n:'骸神の骨の兵'},{k:'mirror',n:'鏡神の鏡の兵'},{k:'sun',n:'日神の日輪'}];
function bossHurt(u,f,a){u.hp-=u.max*f;u.fl=.3;if(u.hp<=0){if(u.guts){u.guts=0;u.hp=1;knock(u)}else die(u,a)}}
function bossSkill(a){const k=BSK[a.bi].k,near=u=>!u.dead&&Math.abs(u.y-a.y)<330;let fx='roar';
 if(k==='roar'){for(const u of B.u)if(near(u)){knock(u);bossHurt(u,.08,a)}}
 else if(k==='charge'){a.y=Math.min(a.y+200,USP-80);for(const u of B.u)if(!u.dead&&u.y>a.y-60&&u.y<a.y+260){knock(u);knock(u);bossHurt(u,.1,a)}}
 else if(k==='freeze'){for(const u of B.u)if(!u.dead&&Math.abs(u.y-a.y)<380)u.frz=Math.max(u.frz,2.2)}
 else if(k==='bolt'){const L=B.u.filter(u=>!u.dead).sort(()=>R()-.5).slice(0,3);for(const u of L)bossHurt(u,.35,a);fx='bolt'}
 else if(k==='fwave'){B.wv2.push({y:a.y,d:0,max:650,dmg:a.atk*1.6,a,hit:new Set()})}
 else if(k==='summon'&&B.e.filter(e=>!e.dead).length<12){const ws=B.s.w.filter(w=>!wo(w).big);for(let i=0;i<4&&ws.length;i++){const w=ws[i%ws.length],e=mkEnemy(w[1],B.s.m,w[5]);e.y=a.y+20+i*10;e.x=(i-1.5)*60;B.e.push(e)}}
 else if(k==='tide'){for(const u of B.u)if(!u.dead){knock(u);knock(u)}}
 else if(k==='gale'){for(const u of B.u)if(!u.dead&&!u.nokb){u.y=Math.min(USP+20,u.y+200);u.stun=.6}}
 else if(k==='heal'){a.hp=Math.min(a.max,a.hp+a.max*.1);fx='heal'}
 else if((k==='bones'||k==='mirror')&&B.e.filter(e=>!e.dead).length<12){for(let i=0;i<3;i++){const e=mkEnemy(k==='bones'?10:21,B.s.m);e.y=a.y+30;e.x=(i-1)*80;B.e.push(e)}}
 else if(k==='sun'){for(const u of B.u)if(!u.dead)bossHurt(u,.1,a);fx='sun'}
 if(!B.sim){B.fx.push({k:fx,x:a.x,y:a.y,t:0,d:.7});snd('roar')}}
function mkBoss(i,m){if(G&&!(B&&B.sim)){G.seenB=G.seenB||{};G.seenB[i]=1}const b=BV()[i];const kb=B&&B.s.bs===i&&kbArt(B.s);return new Act({side:1,boss:1,bi:i,n:kb?B.s.n:b.n,im:kb||'b'+i,hp:8600*m,max:8600*m,atk:92*m*TN.ba,rng:150,sp:22,ai:2.6,ar:true,kb:3,kbn:0,pr:'',y:ESP,x:0,at:1,fs:0,stun:0,frz:0,slow:0,sh:0,rv:0,big:1,ab:{},roar:9})}
function battle(sid,team,opt={}){const s=ST[sid],O=owned();setLane(s.len);
 B={sid,s,cap:ktCap(s),t:0,nw:0,fz:0,team:team.filter(k=>U[k]),O,u:[],e:[],fx:[],num:[],money:s.rule&&s.rule.mon||100,w:1,cd:{},cn:0,cnMax:32,hb:{hp:4000*(1+trB('base'))*(opt.sim?1:1+.1*bupLv('hp')),max:4000*(1+trB('base'))*(opt.sim?1:1+.1*bupLv('hp'))},eb:{hp:s.eb,max:s.eb},wv:s.w.map(()=>({n:0,next:0})),wv2:[],bossOut:false,state:'play',kills:0,log:{dep:{},wal:0,cn:0},sim:!!opt.sim,sl:1,slA:0,plk:0,cmb:0,cmbT:0,cmbM:0,fl:null,fd:{},fdN:0,mv:{}};
 for(const k of B.team)B.cd[k]=0;B.cnMax=32*(B.sim?1:1-.04*bupLv('cn'))*(1-enB(B.team,'cn'));if(SHI)SHI.init(s);B.kz=opt.kz!==undefined?opt.kz:kzOf(s);if(!B.sim&&WZA){for(const k of B.team){WZA.warm({side:0,k});if((window.ART2||{})['a_'+k])im('a_'+k);if((U[k].ab||{}).sum)im('e10')}for(const w of s.w)WZA.warm({side:1,ei:w[1]});if(s.bs!=null)WZA.warm({side:1,boss:1,bi:s.bs});if(B.kz)for(const q of WZA.parse(KZT[B.kz].f||''))if(q.im)im(q.im)}if(!B.sim){let cur=null,q=null;/* 大物の知らせ（pr）を出している間は、ほかの知らせを待たせる */Object.defineProperty(B,'call',{get:()=>cur,set:v=>{if(v&&cur&&cur.pr&&!v.pr&&cur.d>0){v.at=B.t;q=v;return}if(!v&&q){const x=q;q=null;if(B.t-x.at<2.5){cur=x;return}}cur=v}});B.call={t:s.o||'合戦はじめ！',d:s.o?2.6:1.6}}return B}
const wRate=w=>(TN.mr+TN.ms*(w-1))*HV.m/HV.u,wCap=w=>600+450*(w-1),wCost=w=>w>=8?null:Math.round(80*w/HV.u/5)*5;
const fieldN=()=>{let n=0;for(const u of B.u)if(!u.dead&&u.mn)n++;return n},fieldFull=()=>!!HV.cap&&!!B&&fieldN()>=HV.cap;
function canDep(k){const r=B&&B.s.rule;if(fieldFull())return false;if(B&&B.u.length>=(U[k].ab&&(U[k].ab.twin||U[k].ab.sum)||fd('a2')?48-(U[k].ab&&U[k].ab.sum||0):50))return false;if(!ruleOk(r,k)||r&&r.ucap&&B&&B.u.filter(u=>!u.bone&&!u.shadow).length>=r.ucap)return false;if(B&&B.wise===1&&SHI&&SHI.avoid(k))return false;return B&&B.state==='play'&&B.team.includes(k)&&B.cd[k]<=0&&B.money>=cst(k)}
const SLOT=[-98,-50,50,98];// 仲間が横に並ぶ場所
// 攻めどき：大物が出たとき・隊長を倒したとき。少しの間、仲間がみんな速く、強くなる（ためて、一気に押す）
// むき出し：近くに壁がいない仲間。敵を止められるのは壁だけなので、押しこまれる（壁が時間をかせぎ、大物が押す、を勝ち負けに効かせる）
function naked(t){if(t.side!==0||!U[t.k]||rolOf(t.k)==='wall'||t.bone||t.shadow||B.s.rule&&B.s.rule.nowall)return false;for(const u of B.u)if(!u.dead&&U[u.k]&&rolOf(u.k)==='wall'&&u.y<t.y+90&&u.y>t.y-280)return false;return true}
function rushOn(t,k){t+=6*fd('b2');B.rush=Math.max(B.rush||0,t);B.rushM=B.rush;B.buff=Math.max(B.buff||0,t);if(B.sim)return;B.log.big=(B.log.big||0)+(k?1:0);B.fx.push({k:'wave',x:0,y:USP-60,t:0,d:.55});if(k){if(B.al&&!B.al.big&&B.al.T-B.al.d>.8)B.al.d=Math.min(B.al.d,.2);B.call={t:'大物「'+nmS(k)+'」だ！ 攻めどき！',d:1.8,pr:1};snd('win')}}
function deploy(k){if(!canDep(k))return false;snd('dep');misAdd('dep',1);if(!B.sim&&!B.say&&R()<.3){const L=[U[k].say,...(SAY[k]||[])].filter(t=>t&&!(B.said||{})[t]);if(L.length){const t=L[Math.floor(R()*L.length)];(B.said=B.said||{})[t]=1;B.say={t,k,d:1.7}}}const L=Math.min(effL(k,B.O),B.cap);B.money-=cst(k);B.cd[k]=U[k].cd*cdM(k)*(honOf(k)==='cd'?.7:1)*(1-enB(B.team,'cd'));const u=mkUnit(k,L);u.mn=1;{const n=SLOT.map(x=>B.u.filter(q=>!q.dead&&Math.abs(q.hx-x)<20).length),m=Math.min(...n),c=SLOT.filter((x,i)=>n[i]===m);u.x=u.hx=c[Math.floor(R()*c.length)]+(R()-.5)*14}B.u.push(u);B.log.dep[k]=(B.log.dep[k]||0)+1;if(rolOf(k)==='big')rushOn(TN.rush,k);
 if(!B.sim&&rolOf(k)==='big'&&!(B.cutd||{})[k]){(B.cutd=B.cutd||{})[k]=1;if(!B.auto&&!G.x2){B.cut={k,t:0,d:1};B.stopT=Math.max(B.stopT||0,.72);B.say=null}snd('big');B.shake=6}
 if(u.ab.twin){const v=mkUnit(k,L);v.hp=v.max=u.max*.6;v.atk*=.6;v.x=-u.x;v.y+=30;v.shadow=1;B.u.push(v)}
 if(fd('a2')&&rolOf(k)==='atk'){const v=mkUnit(k,L);v.hp=v.max=u.max*.6;v.atk*=.5;v.x=-u.x;v.y+=34;v.shadow=1;B.u.push(v)}
 if(u.ab.warp){const f=frontY(1);if(f!=null)u.y=Math.min(USP,f+90)}
 if(u.ab.sum)for(let i=0;i<u.ab.sum;i++){const v=mkUnit('bokuto',L);v.n='骨の兵';v.im='e10';v.na=null;v.tint=null;v.nf=1;v.hp=v.max=u.max*.35;v.atk=u.atk*.25;v.x=(i?1:-1)*50;v.y+=20+i*20;v.bone=1;B.u.push(v)}
 return true}
// 負けたとき、その戦いの「出し方」で足りなかったことを1つだけ言う（出し方だけで勝率が8割と4割に分かれるので、ここを教える）
// 前に負けたときと比べて、良くなった所だけを言う
function better(s){const o=G.ktb=G.ktb||{},p=o[s.id],now={k:B.kills,t:Math.round(B.t),e:Math.min(99,Math.round(100-B.eb.hp/B.eb.max*100))};const L=[];if(p){if(now.k>p.k)L.push('倒した敵が '+(now.k-p.k)+'体 ふえた');if(now.t>p.t+3)L.push((now.t-p.t)+'秒 長くもちこたえた');if(now.e>p.e)L.push('敵の陣を '+(now.e-p.e)+'% 多くけずった')}o[s.id]=p?{k:Math.max(p.k,now.k),t:Math.max(p.t,now.t),e:Math.max(p.e,now.e)}:now;gSave();return L.length?`<p class="gbet">前より良くなった！<br><b>${L.join('<br>')}</b></p>`:''}
function playTip(){const r=B.s.rule||{},T=Math.max(1,B.t),wl=B.team.filter(k=>WALLS.includes(k)&&ruleOk(r,k));
 if(B.w<=2&&!(r.wmax<=2)&&B.t>15)return `かまどがLv${B.w}のままだった。敵が遠いうちに2〜3回上げると、仲間をどんどん出せる`;
 if(wl.length&&B.nw/T>.3)return `壁がいない間に、押しこまれた。敵を止められるのは壁だけ。「${U[wl[0]].n}」を切らさずに出そう`;
 if(!wl.length&&!r.nowall&&!r.minc)return '編成に壁の仲間がいない。敵を止められるのは、木刀や兜などの壁だけ';
 {const L=B.team.filter(k=>rolOf(k)==='big'&&ruleOk(r,k)).sort((a,b)=>U[a].c-U[b].c),k=L.find(k=>!B.log.dep[k])&&!L.some(k=>B.log.dep[k])?L[0]:null;if(k&&B.t>45&&U[k].c<=wCap(Math.min(8,r.wmax||8)))return `大物の「${nmS(k)}」を一度も出せなかった。壁で時間をかせいで、${U[k].c}までためよう。出すと「攻めどき」になる`}
 if(!r.nocn&&!B.log.cn&&B.t>B.cnMax+10)return '奥義を一度も使わなかった。光ったら、敵が集まったときに押そう';
 if(B.fz/T>.35)return 'だんごがいっぱいのまま待つ時間が長かった。仲間を出すか、かまどを上げよう';
 return ''}
function wallet(){const c=wCost(B.w);if(B.s.rule&&B.s.rule.wmax&&B.w>=B.s.rule.wmax)return false;if(c==null||B.money<c||B.state!=='play')return false;B.money-=c;B.w++;B.log.wal++;return true}
// 奥義の種類（出陣の前に選ぶ）と、陣の強化
const CNK=[{k:'issen',n:'天地一閃',t:'全部の敵に傷とふっとばし',at:null},{k:'hyo',n:'氷結',t:'主のほかを4秒凍らせる',at:'3-4'},{k:'rai',n:'雷霆',t:'前の5体に大きな傷（主にも効く）',at:'6-4'},{k:'kaze',n:'疾風',t:'敵を全部、大きく押し戻す',at:'9-4'},{k:'mamori',n:'守護',t:'陣を30%回復し、仲間の攻撃を8秒1.5倍',at:'12-4'}];
const cnOpen=c=>!c.at||!!G.clr[c.at],cnNow=()=>{const c=CNK.find(x=>x.k===G.cnk);return c&&cnOpen(c)?c:CNK[0]};
const BUP=[{k:'hp',n:'陣の体力',t:'1段ごとに＋10%'},{k:'money',n:'だんごのたまる速さ',t:'1段ごとに＋5%'},{k:'cn',n:'奥義の溜め',t:'1段ごとに−4%'}],bupLv=k=>((G.bup||{})[k]||0),bupCost=(k,l)=>({xp:Math.round(400*Math.pow(l+1,1.5)),orb:l+1,o:BUP.findIndex(b=>b.k===k)%4});
function cannon(){if(B.s.rule&&B.s.rule.nocn)return false;if(B.cn<B.cnMax||B.state!=='play'||!B.sim&&B.al&&B.al.big)return false;snd('cn');B.cn=0;B.log.cn++;if(!B.sim){B.fx.push({k:'cn',t:0,d:1.15,c:{hyo:['#8fe4ff','#3aa8ff'],rai:['#fff27a','#ffb800'],kaze:['#a8ffc8','#2fd07a'],mamori:['#9fc4ff','#4a7dff']}[cnNow().k]||['#ffe45e','#ff8a1e']});B.shake=Math.max(B.shake||0,14);B.call={t:cnNow().n+'！',d:1}}if(SHI){const r=SHI.cn();B.cn=B.cnMax*SHI.cnBack();if(r)return true}const ck=B.sim?'issen':cnNow().k;const base=40+25*B.w;
 if(ck==='hyo'){for(const e of B.e)if(!e.dead){hit(e,base*.3*(1+.08*avgL()),null,{cn:1});if(!e.boss)e.frz=Math.max(e.frz,4);else e.slow=Math.max(e.slow,4)}if(!B.sim)B.call={t:'氷結！',d:1};return true}
 if(ck==='rai'){const L=B.e.filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,5);for(const e of L)hit(e,base*2.6*(1+.08*avgL()),null,{cn:1});if(!B.sim){B.fx.push({k:'bolt',x:0,y:0,t:0,d:.5});B.call={t:'雷霆！',d:1}}return true}
 if(ck==='kaze'){for(const e of B.e)if(!e.dead){e.y=Math.max(ESP,e.y-300);e.stun=Math.max(e.stun,.6)}if(!B.sim)B.call={t:'疾風！',d:1};return true}
 if(ck==='mamori'){B.hb.hp=Math.min(B.hb.max,B.hb.hp+B.hb.max*.3);B.buff=8;if(!B.sim){B.fx.push({k:'heal',x:0,y:BASE_Y-200,t:0,d:.8});B.call={t:'守護！',d:1}}return true}
 for(const e of B.e){if(e.dead)continue;hit(e,base*(1+.08*avgL()),null,{cn:1});if(!e.dead&&!e.boss)knock(e)}return true}
// ===== カイの技（遊び手が自分の指で使う）=====
// 一閃：戦場をなぞると、カイが走りぬけて斬る。気合1つ（最大3つ、7秒で1つもどる）
// 強敵が力をためている間に一閃で斬ると、その大技が止まり、しばらくよく効く（halt）。タイミングは問わない
const SLM=3,SLT=HV.st,HARD=1.18,slY=()=>560/(BASE_Y-EBASE_Y),slDmg=()=>38*(B&&B.s.kt?1:HV.sl)*mulL(avgL())*(1+.45*clamp((avgL()-5)/12,0,1));
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,q=dx*dx+dy*dy,t=q?clamp(((px-ax)*dx+(py-ay)*dy)/q,0,1):0;return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
// 続けてなぞると「連なぎ」：RNT 秒のうちに次を斬ると、2の太刀・3の太刀と大きくなる（炎を3つとも使うので、大技を止める分がなくなる）
const RNT=1.7,RNW=[0,1,1.2,1.7],RND=[0,1,1.3,2.1],KZT=WZA?WZA.KZ:{};
const kzHave=()=>{const O=B&&B.O||owned();return Object.keys(KZT).filter(k=>O[k])};
// おすすめの神器：節のしるしに2倍きくもの → ないときは、そろえるのがむずかしい順
const kzBest=(s,L)=>{const n={};for(const w of s.w){const p=wPr(w);if(p)n[p]=(n[p]||0)+1}const v=k=>(KZT[k].st||[]).reduce((a,p)=>a+(n[p]?2+n[p]*.1:0),0)+Object.keys(KZT).indexOf(k)*.02+(s.bs!=null&&KZT[k].boss?1:0);return L.slice().sort((a,b)=>v(b)-v(a))[0]||null};
const kzOf=s=>{const L=kzHave();return !L.length?null:L.includes(G.kz)?G.kz:kzBest(s,L)};
// 一閃は、なぞった先へ少し走りぬける（SLX 倍）。戦場のはしで止まる。
// 「敵の体力の何割かを必ずけずる」形にはしない（敵を強くしても一閃だけで勝てて、仲間を集める意味がなくなる）
const SLX=1.28,SLE=240;
function kzHurt(e,d,z,o={}){let m=1;if(e.pr&&(z.st||[]).includes(e.pr))m*=2;if(e.boss&&z.boss)m*=z.boss;if(z.rage)m*=1+z.rage*clamp(1.15*(1-B.hb.hp/B.hb.max),0,1);hit(e,d*m,null,Object.assign({cn:1,sl:1,sp:m>=2},o));if(e.dead||e.ball)return;
 const q=e.boss?.35:e.mid?.6:1;if(z.frz&&!e.boss)e.frz=Math.max(e.frz,z.frz*q);if(z.slow)e.slow=Math.max(e.slow,z.slow*q);if(z.weak)e.weak=Math.max(e.weak||0,z.weak*q);if(z.stun)e.stun=Math.max(e.stun,z.stun*q);if(z.push&&!e.boss&&!e.nokb)e.y=Math.max(ESP-20,e.y-z.push*q)}
// 足もとから胸までの3点のどれかに線が近ければ当たり（大きい敵ほど、体も高い）
const bsc=e=>(e.boss?178:78*(e.na?NAZ[e.na]||1.18:1))/78*zs(e.y);
const onLine=(L,x0,y0,x1,y1,w)=>{const ky=slY(),X0=x0*HARD,Y0=y0*ky,X1=x1*HARD,Y1=y1*ky;return L.filter(e=>{if(e.dead)return false;const h=92*bsc(e),x=e.x*HARD,y=e.y*ky;return Math.min(segD(x,y,X0,Y0,X1,Y1),segD(x,y-h*.5,X0,Y0,X1,Y1),segD(x,y-h,X0,Y0,X1,Y1))<=w})},lineHit=(...q)=>onLine(B.e,...q);
// ===== 合戦の札（12/24）：波をしのぐたびに、3枚から1枚えらぶ。その戦いの間だけ効く =====
// 役割の色の札が仲間を強くし、朱の札がカイを強くする。毎回ちがう組み合わせになるので、同じステージでも戦い方が変わる
// at＝そのステージを越えると出るようになる　mx＝重ねられる枚数（金の札は2枚ぶん）
const FD={
 w1:{r:'wall',kj:'固',n:'鉄の足腰',t:'壁の体力 +80%'},
 a1:{r:'atk',kj:'研',n:'研ぎすまし',t:'斬り手の攻撃 +50%'},
 f1:{r:'far',kj:'矢',n:'矢の雨',t:'遠くの攻撃 +50%'},
 h1:{r:'aid',kj:'福',n:'福の鈴',t:'だんごのたまる速さ +35%',any:1},
 b1:{r:'big',kj:'大',n:'大物びいき',t:'大物の値段と待ち時間 3割引き'},
 k1:{r:'kai',kj:'炎',n:'炎をもう1つ',t:'一閃の炎が1つふえて、すぐ満タン'},
 k2:{r:'kai',kj:'刃',n:'大太刀',t:'一閃が太く、強くなる'},
 k3:{r:'kai',kj:'息',n:'息ぴったり',t:'合わせ技の力 +40%、待ちが半分'},
 w3:{r:'wall',kj:'急',n:'わっしょい',t:'壁の値段と待ち時間が半分',at:'1-4'},
 a2:{r:'atk',kj:'弟',n:'弟子入り',t:'斬り手を出すと、弟子が1体ついてくる',at:'2-2',mx:1},
 k6:{r:'kai',kj:'銭',n:'小判斬り',t:'一閃が当たるたびに、だんごがふえる',at:'2-4'},
 h2:{r:'aid',kj:'癒',n:'いやしの風',t:'仲間みんなの傷が、少しずつ治る',at:'3-2',any:1},
 f2:{r:'far',kj:'見',n:'物見やぐら',t:'遠くの仲間がもっと遠くへ、まとめて撃つ',at:'3-4',mx:1},
 w2:{r:'wall',kj:'棘',n:'いばらの盾',t:'壁をなぐった敵に、傷を返す',at:'4-4'},
 k4:{r:'kai',kj:'燃',n:'燃える太刀',t:'一閃のあとが、しばらく燃える',at:'5-2'},
 b2:{r:'big',kj:'鼓',n:'いけいけ太鼓',t:'「攻めどき」が6秒長くなる',at:'5-4'},
 h3:{r:'aid',kj:'痺',n:'しびれ香',t:'敵みんなの動きが2割おそくなる',at:'7-4',any:1},
 k5:{r:'kai',kj:'奥',n:'奥義の早だめ',t:'奥義が満タン。たまる速さ +40%',at:'8-4'}};
const FDK=Object.keys(FD),FDAT=[10,32,58,88],FDK1=.6,FDW=.75,fdT=()=>B.t*FDW+(B.kills||0)*FDK1+(B.log.awp||0),fdQ=()=>{const i=B.fdN;return i>=FDAT.length||!fdOn()?-1:Math.max(0,Math.min(1,(fdT()-(FDAT[i-1]||0))/(FDAT[i]-(FDAT[i-1]||0))))},KAIC='#ff9a4a',fdC=k=>FD[k].r==='kai'?KAIC:ROL[FD[k].r].c,fd=k=>B&&B.fd&&B.fd[k]||0;
const fdHas=k=>!FD[k].at||!!(G&&G.clr[FD[k].at]),fdOn=()=>!B.s.dojo&&B.sid>=2&&!B.nofd;
const slM=()=>SLM+fd('k1');
const cst=k=>{const r=rolOf(k),m=r==='big'?Math.pow(.7,fd('b1')):r==='wall'?Math.pow(.5,fd('w3')):1;return m===1?U[k].c:Math.round(U[k].c*m/10)*10},cdM=k=>{const r=rolOf(k);return r==='big'?Math.pow(.7,fd('b1')):r==='wall'?Math.pow(.5,fd('w3')):1};
function fdPool(){const r=B.s.rule||{},has=new Set(B.team.filter(k=>ruleOk(r,k)).map(rolOf));return FDK.filter(k=>{const c=FD[k];return fdHas(k)&&fd(k)<(c.mx||2)&&(c.r==='kai'||c.any||has.has(c.r))&&!(k==='k5'&&r.nocn)&&!(k==='b2'&&!has.has('big'))})}
// 3枚：カイの札を1枚は入れ、のこりは役割がかぶらないようにする。8枚に1枚くらいが金の札（2枚ぶん効く）
function fdDraw(){const P=fdPool(),out=[],pick=L=>{const k=L[Math.floor(R()*L.length)];if(k){out.push(k);P.splice(P.indexOf(k),1)}};pick(P.filter(k=>FD[k].r==='kai'));for(let i=0;i<2;i++){const L=P.filter(k=>!out.some(q=>FD[q].r===FD[k].r));pick(L.length?L:P)}
 out.sort(()=>R()-.5);const g=R()<.3?out.findIndex(k=>(FD[k].mx||2)-fd(k)>=2):-1;return out.map((k,i)=>({k,g:i===g}))}
function fdPick(c){const k=c.k,n0=fd(k),n1=Math.min(FD[k].mx||2,n0+(c.g?2:1));B.fd[k]=n1;(B.log.fd=B.log.fd||[]).push(k+(c.g?'!':''));const ra=q=>(1+q*n1)/(1+q*n0);
 for(const u of B.u){if(u.dead||!U[u.k])continue;const r=rolOf(u.k);if(k==='w1'&&r==='wall'){u.hp*=ra(.8);u.max*=ra(.8)}if(k==='a1'&&r==='atk'||k==='f1'&&r==='far')u.atk*=ra(.5);if(k==='f2'&&r==='far'){u.rng+=70;u.ar=true}}
 if(k==='k1')B.sl=slM();if(k==='k5')B.cn=B.cnMax;if(!B.sim){B.call={t:(c.g?'金の作戦「':'作戦「')+FD[k].n+'」',d:1.3};snd(c.g?'win':'parry');B.fx.push({k:'wave',x:0,y:USP-60,t:0,d:.55})}}
function fdTick(){if(B.fdN>=FDAT.length||fdT()<FDAT[B.fdN]||!fdOn())return;if(!B.sim&&(drag||GPT||B.cut||B.al||B.awf||B.kai||B.rush>TN.rush-2||B.hbHit>.6||B.eb.hp<=B.eb.max*.15||B.hb.hp<=B.hb.max*.15||B.offer&&B.pause||B.e.some(e=>{const w=windOf(e);return w&&w.l<1.2})))return;B.fdN++;B.log.awp=(B.log.awp||0)-Math.max(0,fdT()-FDAT[B.fdN-1]);const L=fdDraw();if(!L.length)return;if(B.sim||B.auto){fdPick(L[Math.floor(R()*L.length)]);return}fdPg(L)}
function fdPg(L){const x=$('#gfd'),B0=B;drag=null;$('#gtip').hidden=true;B.pause=1;snd('big');const n=B.fdN,r=B.s.rule||{};
 const ic=k=>{const q=FD[k].r,u=q==='kai'?null:B.team.find(t=>rolOf(t)===q&&ruleOk(r,t));return q==='kai'?ap('h3'):u?iconOf(u):ap('h5')};
 x.innerHTML=`<p class="fdh"><b>${n===1?'作戦を1つえらぼう':'作戦がたまった！ もう1つ'}</b><small>${n===1?'ずっと効く！　敵を倒すと、次の作戦がたまる':'この戦いの間、ずっと効く'}</small></p><div class="fdl">${L.map((c,i)=>{const d=FD[c.k],m=fd(c.k);return `<button data-i="${i}" class="${c.g?'gold':''}" style="--r:${fdC(c.k)};--d:${i*.07}s"><i>${d.r==='kai'?'カイ':d.any&&!B.team.some(t=>rolOf(t)===d.r)?'みんな':ROL[d.r].n}</i><img src="${ic(c.k)}" alt=""><b>${d.n}</b><span>${d.t}</span>${c.g?'<em>金の作戦！ 2つぶん</em>':m?'<em>もう1つで、さらに強く</em>':''}</button>`}).join('')}</div>`;x.hidden=false;
 const t0=performance.now();x.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(performance.now()-t0<650)return;x.hidden=true;if(B!==B0||!B||B.state!=='play')return;fdPick(L[+b.dataset.i]);B.pause=0;last=0})}
// ===== 合わせ技（12/24）：一閃の通り道にいる仲間が、役割ごとの技をいっしょに出す =====
// 役割がちがう仲間がそろうほど強い。技を出した仲間は、頭の印がもどるまで待つ
const AWT={wall:7,atk:6,far:7,aid:10,big:11},AWN={wall:'盾うち',atk:'合わせ斬り',far:'ねらい撃ち',aid:'加勢',big:'大技'},AWM=[0,1,1.3,1.7,2.2,2.8],AWQ=['','合わせ技','二役そろった','三役そろい踏み','四役そろい踏み','五役そろい踏み'],AWW=1.4;
const awRd=u=>!u.dead&&!(u.cr>0)&&!(u.stun>0)&&!(u.frz>0)&&!u.bone&&!u.shadow&&!!U[u.k]&&B.sid>0&&!B.noaw;
function awase(q,w,H){const L=onLine(B.u,...q,w*AWW).filter(awRd).sort((a,b)=>a.y-b.y).slice(0,8);if(!L.length)return null;const rs=[...new Set(L.map(u=>rolOf(u.k)))].sort((a,b)=>ROLK.indexOf(a)-ROLK.indexOf(b)),m=AWM[rs.length]*(1+.4*fd('k3')),live=e=>!e.dead&&!e.ball,ahead=(u,r)=>B.e.filter(e=>live(e)&&u.y-e.y>-70&&u.y-e.y<=r).sort((a,b)=>b.y-a.y),sh=B.shake;let mny=0;
 for(const u of L){const r=rolOf(u.k),d=u.d,ab=u.ab||{};let T=[];
  if(r==='wall'){T=ahead(u,190).slice(0,6);u.hp=Math.min(u.max,u.hp+u.max*.35);for(const e of T){hit(e,u.atk*2.2*m,u);if(!e.dead&&!e.boss){if(!e.mid)knock(e);e.stun=Math.max(e.stun,e.mid?.6:1.1)}}}
  else if(r==='atk'){T=ahead(u,u.rng+150).slice(0,1);if(T[0]){const c=T[0];hit(c,u.atk*2.6*m,u);for(const e of B.e)if(live(e)&&e!==c&&Math.abs(e.y-c.y)<70)hit(e,u.atk*1.1*m,u)}}
  else if(r==='far'){T=H.filter(live).slice(0,3);if(!T.length)T=ahead(u,u.rng+160).slice(0,2);for(const e of T)hit(e,u.atk*1.5*m,u)}
  else if(r==='aid'){T=ahead(u,Math.max(300,u.rng+120)).slice(0,10);for(const e of T){const k=e.boss?.3:e.mid?.6:1;if(ab.frz)e.boss?e.slow=Math.max(e.slow,1.5):e.frz=Math.max(e.frz,ab.frz[1]*k*Math.min(1.6,m));if(ab.slow)e.slow=Math.max(e.slow,ab.slow[1]*1.5*k);if(ab.weak)e.weak=Math.max(e.weak||0,ab.weak[1]*k);hit(e,u.atk*1.2*m,u)}if(ab.heal)for(const f of B.u)if(!f.dead)f.hp=Math.min(f.max,f.hp+f.max*ab.heal*2.5*Math.min(2,m));if(ab.gold)mny+=wCap(B.w)*.1*Math.min(2,m)}
  else{T=ahead(u,u.rng+130).slice(0,12);for(const e of T){hit(e,u.atk*(T.length>3?1.5:2)*m,u)}}
  u.cr=AWT[r]*(fd('k3')?.5:1);u.sg=1;u.post=u.atkT=postOf(u);const c=T[0];u.tx=c?c.x:u.x;u.ty=c?c.y:u.y-80;if(!B.sim){B.lbT=B.t;B.gioT=B.t;if(c)atkFx(u,c,c.y,1,1)}}
 if(mny)B.money=Math.min(wCap(B.w)*1.5,B.money+mny);B.log.aw=(B.log.aw||0)+1;B.log.awp=(B.log.awp||0)+rs.length;B.log.awn=Math.max(B.log.awn||0,L.length);B.log.awr=Math.max(B.log.awr||0,rs.length);
 if(!B.sim){B.shake=Math.max(sh,Math.min(16,4+L.length+rs.length*2));const X=clamp((q[0]+q[2])/2,-50,50),Y=L[0].y-60;B.awf={t:0,d:1.05,n:L.length,rs,x:X,y:Y,m};B.fx.push({k:'wave',x:0,y:L[L.length-1].y,t:0,d:.4});snd(rs.length>=3?'win':'cut2');G.tip=G.tip||{};if(L.length>1&&!G.tip.aw&&(B.awl||(G.tip.awc=(G.tip.awc||0)+1)>=4)){G.tip.aw=1;gSave();B.call={t:'できた！ ちがう役割がそろうほど、強くなる',d:3}}}
 return {n:L.length,r:rs.length}}
function slash(x0,y0,x1,y1){if(!B||B.state!=='play'||B.sl<1)return null;const z=B.kz&&KZT[B.kz]||{},ky=slY(),L=Math.hypot((x1-x0)*HARD,(y1-y0)*ky);if(L<30)return null;if(!B.sim)B.num=[];const lv=B.rn=B.slT!=null&&B.t-B.slT<RNT?Math.min(3,(B.rn||1)+1):1,ln=z.len||1;B.slT=B.t;{let q=Math.min(SLX*ln,470*ln/L);const lx=x1>x0?SLE:-SLE;if(Math.abs(x1-x0)>1&&(x0+(x1-x0)*q-lx)*(x1>x0?1:-1)>0)q=Math.max(1,(lx-x0)/(x1-x0));q=Math.min(q,Math.max(470*ln/L,.01));x1=x0+(x1-x0)*q;y1=clamp(y0+(y1-y0)*q,EBASE_Y,USP+40)}
 B.sl--;B.log.sl=(B.log.sl||0)+1;const w=42*(z.wid||1)*RNW[lv]*(1+.35*fd('k2'));if(z.pull)for(const e of lineHit(x0,y0,x1,y1,w*2.6))if(!e.boss&&!e.mid&&!e.nokb){const dx=x1-x0,q=Math.abs(dx)<1?0:clamp((e.x-x0)/dx,0,1);e.y=Math.min(USP+10,e.y+(y0+(y1-y0)*q-e.y)*.8)}
 const H=lineHit(x0,y0,x1,y1,w),d=slDmg()*(z.m||1)*RND[lv]*(1+.5*fd('k2')),k00=B.kills;let kl=0;
 for(const e of H){const k0=B.kills,wn=windOf(e);kzHurt(e,d,z);if(wn&&!e.dead){halt(e);continue}if(!e.dead&&!e.boss&&!e.mid&&!e.ball)knock(e);if(e.dead&&B.kills>k0){kl++;B.money=Math.min(wCap(B.w)*1.5,B.money+(15+e.max/500)*.6)}}
 const F=H,alive=e=>!e.dead&&!H.includes(e);
 // 陣に迫った敵をはね返したら「カイが守った！」
 if(H.some(e=>e.y>BASE_Y-230)&&(B.svT==null||B.t-B.svT>9)){B.svT=B.t;B.log.sv=(B.log.sv||0)+1;if(!B.sim&&!B.al){B.call={t:'カイが守った！',d:1};snd('save')}}
 if(z.mir){const M2=lineHit(-x0,y0-110,-x1,y1-110,w).filter(alive);for(const e of M2)kzHurt(e,d*.8,z)}
 if(z.chain&&F.length){const c=F[0];for(const e of B.e.filter(alive).sort((a,b)=>Math.abs(a.y-c.y)-Math.abs(b.y-c.y)).slice(0,z.chain)){kzHurt(e,d*.6,z);if(!B.sim)WZA.emit(B.fx,c,e,'blt/.7/'+z.c,1)}}
 if(z.boom)for(const e of B.e.filter(e=>alive(e)&&F.some(f=>Math.abs(f.y-e.y)*ky<70)).slice(0,12))kzHurt(e,d*z.boom,z);
 if(z.echo)(B.ech=B.ech||[]).push({t:B.t+.55,a:[x0,y0,x1,y1],w,d:d*z.echo});const bn=(z.burn||0)+fd('k4');if(bn)(B.brn=B.brn||[]).push({t:B.t+2.6*bn,n:B.t+.45,a:[x0,y0,x1,y1],w:w*.9,d:d*.2});
 if(z.gold&&F.length)B.money=Math.min(wCap(B.w)*1.5,B.money+z.gold/600*wCap(B.w)*Math.min(8,F.length));if(z.cn)B.cn=Math.min(B.cnMax,B.cn+B.cnMax*z.cn*Math.min(8,F.length));if(z.fix&&H.length)B.hb.hp=Math.min(B.hb.max,B.hb.hp+B.hb.max*z.fix);if(z.soul)B.sl=Math.min(slM(),B.sl+Math.min(1,z.soul*(B.kills-k00)));
 if(fd('k6')&&F.length)B.money=Math.min(wCap(B.w)*1.5,B.money+wCap(B.w)*.02*fd('k6')*Math.min(8,F.length));
 const aw=awase([x0,y0,x1,y1],w,H);B.log.kk=(B.log.kk||0)+(B.kills-k00);if(!B.sim){slashFx({x0,y0,x1,y1},H,z,lv,kl,aw);if(!H.length&&!(aw&&aw.n))B.num.push({x:clamp((x0+x1)/2,-60,60),y:(y0+y1)/2-30,v:Math.min(y0,y1)<EBASE_Y+70?'陣は、仲間がこわす！':'からぶり…',t:-.1,c:'#fff',big:1})}return {n:H.length,k:kl,x1,y1,lv,aw}}
// 見せ方：カイが走りぬける → 一拍おいて、敵がいっせいに斬れる
const tsOf=()=>{const m=mainS(),k=m.tse;return k!=null&&(m.tsd||{})[k]?{k,sn:m.tsd[k]>2}:null}; // 本編で着けた太刀筋（見た目だけ）
function slashFx(q,H,z,lv,kl,aw){B.kai=Object.assign(q,{t:0,d:.26,c:B.ts?KY.TS[B.ts.k].c:z.c||'#ffb02a',lv,wd:(z.wid||1)*RNW[lv]});if(B.ts){B.tsp=(B.tsp||[]).slice(-60);KY.burst(B.ts.k,sx(q.x0,q.y0),sy(q.y0)-V.z*.3,sx(q.x1,q.y1),sy(q.y1)-V.z*.3,B.ts.sn,f=>B.tsp.push(f))}snd('slash');if(lv>1)snd('cut2');if(aw&&aw.n>1)B.stopT=Math.max(B.stopT||0,.06+.03*aw.r);if(H.length){B.stopT=Math.max(B.stopT||0,Math.min(.13,.05+.012*H.length+(lv>2?.04:0)));B.shake=Math.min(lv>2?14:9,2+H.length+lv*2);B.cpz=Math.max(B.cpz||0,lv>2?.05:.02)}
 if(WZA)for(const [i,e] of H.slice(0,14).entries()){B.fx.push({k:'wz',e:'arc',x:e.x-14,y:e.y+4,x2:e.x,y2:e.y,s:.85*RNW[lv],c:z.c||'#ffb02a',r:i%2?1.1:-.4,t:-.1-i*.018,d:.26,fc:i%2?1:-1},{k:'wz',e:'spk',x:e.x,y:e.y,x2:e.x,y2:e.y,s:.8*RNW[lv],c:z.c||'#ffe45e',r:i,t:-.13-i*.018,d:.28,fc:1});if(z.f&&i<5)WZA.emit(B.fx,{side:0,x:e.x,y:e.y+10},e,z.f,1,{s:RNW[lv]})}
 if(lv>1&&!(aw&&aw.n>1)){B.num.push({x:clamp((q.x0+q.x1)/2,-60,60),y:(q.y0+q.y1)/2-95,v:lv>2?'三の太刀・大一閃！':'二の太刀！',t:-.5,c:lv>2?'#ff9a4a':'#ffe45e',big:1})}if(kl>=3&&lv<2)B.num.push({x:clamp(q.x1,-70,70),y:q.y1-60,v:kl+'体斬り！',t:-.7,c:'#ffe45e',big:1})}
// 神器の一閃が残したもの：火の道・影のもう一太刀
function kzTick(){if(B.ech&&B.ech.length&&B.ech[0].t<=B.t){const q=B.ech.shift(),z=KZT[B.kz]||{};for(const e of lineHit(...q.a,q.w))kzHurt(e,q.d,z);if(!B.sim){B.kai={x0:q.a[2],y0:q.a[3],x1:q.a[0],y1:q.a[1],t:0,d:.22,c:z.c,lv:1,wd:1,sh:1};snd('slash')}}
 if(B.brn&&B.brn.length){for(const b of B.brn)if(B.t>=b.n){b.n=B.t+.45;for(const e of lineHit(...b.a,b.w))hit(e,b.d*(e.pr==='so'?2:1),null,{cn:1,sl:1,sp:1,brn:1})}B.brn=B.brn.filter(b=>b.t>B.t)}}
// 力をためている強敵：残り秒と、ためる長さ
const windOf=a=>!a||a.dead?null:a.wp>0?{l:a.wp,T:SHI.WT}:a.boss&&a.rw?{l:Math.max(.01,a.roar),T:2.4}:null;
function halt(a){const w=windOf(a);if(!w)return;B.log.par=(B.log.par||0)+1;if(a.wp>0)SHI.stop(a);else{a.rw=0;a.roar=11;a.vul=5;a.stun=Math.max(a.stun,1.2);B.wst=(B.wst||0)+1}
 if(!B.sim){B.call={t:'大技を止めた！ いまなら、よく効く！',d:1.6};B.stopT=.16;B.shake=12;snd('parry');G.tip=G.tip||{};G.tip.hl=(G.tip.hl||0)+1}}
// ===== 山場：敵の陣を半分けずると、門が開いて総攻撃。率いる大将は、力をためて大きく振る =====
const furyOK=s=>!s.dojo&&s.bs==null&&!s.w.some(w=>wo(w).big);
const CAPN=['の大将','の頭','の親分'];
function fury(){B.fur={n:0,N:Math.round(clamp(4+B.s.m*.25,4,9)/HV.e),t:.6};const e=capOf(CAPN[B.s.k%3],{big:1.65,hp:B.s.tower?2.6:3.8,atk:1.25});if(!e)return;B.cap1=e;e.bt0=B.t;
 for(const u of B.u)if(!u.dead&&!u.nokb){u.y=Math.min(USP,u.y+WVK);u.stun=Math.max(u.stun,.5)}if(!B.sim){B.al={t:'総攻撃！',s:e.n+'が出てきた',d:2,T:2};B.fx.push({k:'roar',x:0,y:ESP,t:0,d:.8});B.shake=10;snd('alarm')}}
function peaks(dt){if(!B.fur&&B.eb.hp<=B.eb.max*.5&&B.state==='play'&&furyOK(B.s))fury();
 if(B.fur&&B.fur.n<B.fur.N){B.fur.t-=dt;if(B.fur.t<=0){B.fur.t=.45;const ws=B.s.w.filter(w=>w[4]==null&&!wo(w).big),w=ws[B.fur.n%ws.length];if(w){const e=mkEnemy(w[1],B.s.m,w[5]);crowd(e);heavy(e);B.e.push(e)}B.fur.n++}}
 // 大ピンチ：カイの陣が2割〜3割5分（戦いごとにちがう）を切ると、一度だけ、奥義と炎がまんたんになり、仲間が奮い立つ
 // 陣が半分になると、やぐらがくずれて敵がひるむ（立て直す間）
 if(!B.h5&&B.hb.hp>0&&B.hb.hp<=B.hb.max*.5&&!B.s.dojo){B.h5=1;breath(1.6)}
 if(B.hsT==null)B.hsT=.2+R()*.15;if(!B.hs&&B.hb.hp>0&&B.hb.hp<=B.hb.max*B.hsT&&!B.s.dojo){B.hs=1;breath(2.2);B.cn=B.cnMax;B.sl=slM();B.buff=Math.max(B.buff||0,8);if(!B.sim){B.al={t:'大ピンチ！',s:'奥義と炎がまんたん。逆転しろ！',d:2.6,T:2.6,c:'#1f5aa8'};B.shake=10;snd('alarm')}}
 if(!B.sim&&!B.nr&&B.eb.hp<=B.eb.max*.15&&B.eb.hp>0&&!B.s.dojo){B.nr=1;B.call={t:'あと ひと押し！',d:1.6}}}
// 物語の節は、敵が「波」になって来る：しずかな間 WVA 秒と、押しよせる間 WVB 秒が交互。回を追うごとに濃くなるので、長引くほど危ない
// 波の始まりに敵の陣太鼓が鳴り、敵の陣に取りついた仲間は押し返される（攻める→押し返される→しのぐ→攻め返す、の山と谷を作る）
// 2回目の波からは「先鋒」が先頭に立つ。大振りで前線を崩すので、一閃・奥義で止める。倒すと「攻めどき」で、仲間が速く強くなる
const CRH=.8,CRA=1,WVA=19,WVB=9,WVP=WVA+WVB,WVY=460,WVK=330,CPH=2,CPG=.5,CPA=1.3,CPS=.7,CPV=1.4,RSH=8;
const capW=()=>B.s.w.filter(w=>w[4]==null&&!wo(w).big).sort((a,b)=>EV()[b[1]].hp-EV()[a[1]].hp)[0];
function capOf(nm,q){const w=capW();if(!w)return null;const sk=skOf(B.s,w[1]),e=mkEnemy(w[1],B.s.m,Object.assign({},w[5],{n:(sk?sk[0]:EV()[w[1]].n)+nm,kb:3,wz:'oburi',wper:4,wt:1},q));e.warp=0;e.x=0;e.cap=1;e.swp=CPS;e.sp*=CPV;if(sk&&!e.tint)e.tint=sk[1];if(e.rng<90)e.rng=90;B.e.push(e);return e}
// 先鋒・大将を倒した：敵が総くずれ、仲間が勢いづく
function capDown(t){rushOn(RSH);B.money=Math.min(wCap(B.w)*1.5,B.money+wCap(B.w)*.12);for(const e of B.e)if(!e.dead&&!e.boss&&!e.cap&&!e.mid){knock(e);e.stun=Math.max(e.stun,1)}if(!B.sim){B.al={t:'攻めどき！',s:t.n+'を倒した。一気に進め！',d:1.5,T:1.5,c:'#b8860b'};snd('win')}}
const wavy=s=>plain(s)||s.evw!=null||s.daily!=null||!!s.tower,wvK=t=>Math.floor(t/WVP),inWv=t=>t%WVP>=WVA,pulse=(s,t)=>!wavy(s)?1:inWv(t)?.22/(1+.25*wvK(t)):2.2,crowd=e=>{if(!wavy(B.s))return;e.hp=e.max=e.max*CRH;e.atk*=CRA;e.cr1=1;if(inWv(B.t)){e.atk*=1.2;e.sp*=1.25;e.cr2=1}};
function drum(dt){if(!wavy(B.s))return;const w=inWv(B.t)?wvK(B.t)+1:0;if(!w||w===B.wk)return;B.wk=w;const cap=w>1&&B.sid>1&&!B.bossOut&&!(B.cap1&&!B.cap1.dead&&B.t-B.cap1.bt0<12)?capOf('の隊長',{big:1.45,hp:CPH+CPG*Math.min(5,w-2),atk:CPA}):null;let n=0;for(const u of B.u)if(!u.dead&&!u.nokb&&u.y<EBASE_Y+WVY){u.y=Math.min(USP,u.y+WVK);u.stun=Math.max(u.stun,.5);u.fs=0;n++}
 if(!B.sim){if(cap)B.al={t:'敵の波 その'+w,s:cap.n+'が先頭に立つ！',d:1.5,T:1.5,sm:1};else B.call={t:'敵の波 その'+w+'！',d:1.6};B.fx.push({k:'roar',x:0,y:ESP,t:0,d:.8});B.shake=n?12:6;snd('alarm')}}
const avgL=()=>{let s=0,n=0;for(const k of B.team){s+=Math.min(effL(k,B.O),B.cap);n++}return n?s/n:1};
function frontY(side){let f=null;const L=side?B.e:B.u;for(const a of L)if(!a.dead){if(side){if(f==null||a.y>f)f=a.y}else{if(f==null||a.y<f)f=a.y}}return f}
// 当たり：性の決まり
function canHit(a,t){if(t.base)return true;if(t.fly&&a.rng<150&&!(a.st||[]).includes('hi'))return false;return true}
function hit(t,d,a,o={}){if(t.dead)return;let m=a&&a.gma||1;if(t.gmd!=null)m*=t.gmd;if(t.vul>0)m*=2.4;if(a&&a.side===1)m*=B.ga||1;const strong=a&&a.st&&t.pr&&a.st.includes(t.pr);
 if(t.side===1){
  if(a&&a.ab&&a.ab.boss&&t.boss)m*=a.ab.boss;if(t.boss&&a&&a.side===0)m*=1+trB('boss')+enB(B.team,'boss');if(t.pr&&a&&a.side===0)m*=1+trB(t.pr)+enB(B.team,t.pr);
  if(strong)m*=3;else if(t.hard&&t.pr&&!o.cn)m*=(a&&a.ab.crit&&R()<a.ab.crit)?1:.08;else if(t.pr==='tetsu'&&!o.cn){m*=(a&&a.ab.crit&&R()<a.ab.crit)?1:.12}else if(t.pr==='rei'&&!o.cn)m*=.5;
  if(o.sl&&!o.sp&&(t.pr==='tetsu'||t.hard))m*=.55;if(t.sh>0&&!strong&&!o.cn){t.sh--;m*=.15}
 }else{ // 仲間が受ける
  if(a&&t.st&&a.pr&&t.st.includes(a.pr))m*=.5;if(t.ab.tough)m*=t.ab.tough;if(a&&a.weak>0)m*=.5;if(t.ab.mir&&a&&a.rng>150)m*=.25;
  {const th=(t.ab.thorn||0)+(fd('w2')&&WALLS.includes(t.k)?.45*fd('w2'):0);if(th&&a&&a.rng<150&&!a.dead&&!o.refl)hit(a,d*th,t,{refl:1})}
 }
 if(a&&a.ab&&a.ab.rage&&a.side===0)m*=1+1.5*(1-a.hp/a.max);if(a&&a.side===0&&B.buff>0)m*=1.5;m*=late();
 const dd=d*m*DMGX;const before=t.hp;t.hp-=dd;if((!B.sim||HV.mv)&&before>0){const q=Math.min(dd,before),K=t.side===1?a&&a.side===0?a.k:o.sl?'kai':'':t.k;if(K&&(K==='kai'||U[K])){const v=B.mv[K]=B.mv[K]||[0,0];v[t.side===1?0:1]+=q}}if(B.s.dojo&&t.side===1&&before>0)B.score=(B.score||0)+Math.min(dd,before)*.42/* とっておきと一閃で傷が増えたぶん、点の節目に合わせる */;t.fl=.12;t.hr=.18;if(!B.sim&&a&&a.side===1&&t.side===0&&t.hp>0&&WALLS.includes(t.k)){B.log.gd=(B.log.gd||0)+1;if(B.t-(B.gdT||-9)>.14){B.gdT=B.t;B.fx.push({k:'gd',x:t.x,y:t.y,t:0,d:.34,z:zOf(t)});snd('hit')}}if(!B.sim&&dd>0&&!o.brn&&(o.sl||strong&&R()<.6||m<.3&&R()<.25))B.num.push({x:t.x,y:t.y-40,v:m<.3&&!o.sl?'カキン':Math.round(dd),t:0,c:o.sl?'#fff':strong?'#ffd85a':'#a8a8b8'});
 if(a&&a.ab&&a.ab.psn&&t.side===0)t.psn=Math.max(t.psn||0,a.ab.psn);if(a&&a.ab&&a.ab.lol&&t.side===0&&R()<a.ab.lol[0])t.stun=Math.max(t.stun,a.ab.lol[1]);
 if(a&&t.ref&&a.rng<150&&!o.refl&&!a.dead)hit(a,d*t.ref,t,{refl:1});
 if(a&&a.ab&&!(t.wz&&R()<.8)){if(a.ab.kill&&!t.boss&&t.side===1&&R()<a.ab.kill)t.hp=0;if(a.ab.weak&&R()<a.ab.weak[0])t.weak=Math.max(t.weak||0,a.ab.weak[1]);if(a.ab.frz&&R()<a.ab.frz[0]&&!t.boss)t.frz=Math.max(t.frz,a.ab.frz[1]);if(a.ab.slow&&R()<a.ab.slow[0])t.slow=Math.max(t.slow,a.ab.slow[1]);if(a.ab.kn&&R()<a.ab.kn&&!t.boss)knock(t)}
 if(t.hp<=0){
  if(t.guts){t.guts=0;t.hp=1;knock(t);return}
  if(t.rv&&!(a&&a.st&&a.st.includes('so'))){t.rv--;t.hp=t.max*.5;knock(t);if(!B.sim)B.num.push({x:t.x,y:t.y-60,v:'よみがえった',t:0,c:'#e08bff'});return}
  die(t,a);return}
 // ふっとぶ（体力の区切りを越えたら）
 const step=t.max/(t.kb+1),k0=Math.floor((t.max-before)/step),k1=Math.floor((t.max-t.hp)/step);if(k1>k0)knock(t)}
function knock(t){if(t.nokb)return;t.stun=.55;t.fs=0;t.eg=0;t.pf=0;t.at=Math.max(t.at,.3);t.y+=t.side?-70:70;t.y=clamp(t.y,ESP-20,USP+20)}
const CRY=['ぐえっ','おぼえてろ〜','いてて…','ひえ〜','まいった！','つ、強い…','ぷしゅ〜','かあちゃ〜ん','うそ〜ん','にげろ〜'],LAST=['むねん…','この借りは返すぞ…','おぬしら、やるな…','まだ本気じゃなかったのに…','くっ、付喪神ごときに…','見事だ…'];
function die(t,a){t.dead=1;if(SHI)SHI.die(t,a);if(t.mid&&!B.sim&&B.s.df&&!B.dfd&&!B.e.some(e=>e.mid&&!e.dead)){B.dfd=1;B.call={t:t.n+'「'+B.s.df+'」',d:2.4}}if(!B.sim&&t.side===1&&!t.boss&&R()<.22)B.num.push({x:t.x+40,y:t.y-110,v:CRY[Math.floor(R()*CRY.length)],t:-.7,c:'#ffe08a'});if(t.side===1&&t.boss&&!t.dup){B.eb.hp-=B.eb.max*BLK;if(!B.sim){B.call={t:'主が倒れた！敵の陣が揺らぐ！',d:2};B.num.push({x:t.x,y:t.y-150,v:BV()[t.bi].n+'「'+LAST[t.bi%LAST.length]+'」',t:-1.6,c:'#ffd85a'});B.fx.push({k:'bolt',x:0,y:0,t:0,d:.6})}}if(t.cap&&B.state==='play')capDown(t);if(t.side===1){B.kills++;B.cmb++;B.cmbT=2.4;if(B.cmb>B.cmbM)B.cmbM=B.cmb;const g=Math.round((t.gx||1)*(t.boss?400:15+Math.min(200,t.max/400))*TN.mk*(B.s.kt||t.boss?1:HV.e)/HV.u*(1+.5*!!(a&&a.ab&&a.ab.gold))*(a&&a.ab&&a.ab.gold2?2:1));B.money=Math.min(wCap(B.w)*1.5,B.money+g);if(!B.sim){B.num.push({x:t.x,y:t.y-20,v:'+'+g,t:.2,c:'#ffd85a'});snd('coin')}
  if(a&&a.ab&&a.ab.soul){const n=B.e.find(x=>!x.dead&&x!==t&&Math.abs(x.y-t.y)<300);if(n)hit(n,a.atk*1.2,a)}
  if(a&&a.ab&&a.ab.moon){for(const x of B.e)if(!x.dead&&Math.abs(x.y-t.y)<120)hit(x,a.atk*.6,a)}
  if(!B.sim){if(!t.ball)B.fx.push({k:'die',im:t.im,tn:t.mirr?'inv':t.tint,z:zOf(t),x:t.x,y:t.y,vx:(R()-.5)*120,t:0,d:.7});B.fx.push({k:'pop',x:t.x,y:t.y,t:0,d:.4,c:t.boss?'#ffd85a':'#fff'});if(t.boss||t.mid){B.stopT=.14;B.shake=16;snd('boom')}const P=[];for(let i=0;i<10;i++){const a2=R()*6.28,v=80+R()*160;P.push([Math.cos(a2)*v,Math.sin(a2)*v-120])}B.fx.push({k:'burst',x:t.x,y:t.y,t:0,d:.6,P,c:t.boss?'#ffd85a':t.pr?PRC[t.pr]:'#ffb07a'})}}else if(!B.sim){const P=[];for(let i=0;i<6;i++){const a2=R()*6.28,v=60+R()*120;P.push([Math.cos(a2)*v,Math.sin(a2)*v-80])}B.fx.push({k:'burst',x:t.x,y:t.y,t:0,d:.5,P,c:'#9fe8ff'})}}
// 攻撃の流れ：a.at が振りかぶりの残り秒（a.pre から見せはじめ）、当たった瞬間に傷、a.atkT がもどりの残り秒
const SGN=5,SGM=1.7,MIDX=44,sgOf=a=>a.side===0&&!a.bone&&!a.shadow&&a.an%SGN===0?1:0,preOf=a=>Math.min(sgOf(a)?.46:a.side?.55:.3,a.ai*.5),postOf=a=>Math.min(a.sg?.62:.4,a.ai*.55);
// 相手と向き合う：近くで戦う者は、相手のとなりへ寄る（仲間は左、敵は右）。撃つ者と主は動かない
function faceUp(a,tg,dt){let w=a.hx;if(tg&&a.rng<=150)w=clamp(a.side?tg.x+MIDX+a.hx*.22:a.hx*.68+(tg.x-MIDX)*.32,-MIDW,MIDW);const d=w-a.x,v=(tg?150:40)*dt;a.x+=Math.abs(d)<v?d:Math.sign(d)*v}
function atkFx(a,tg,by,part,sg=a.sg){if(!WZA)return;const T=tg||{x:a.x*.5,y:by};if(!sg&&B.fx.length>120)return;WZA.emit(B.fx,a,T,WZA.fxOf(a,sg),part,{s:a.boss?1.5:(a.bigz||1)*(a.side?.85:1)});if(!part)return;
 const hv=a.side?!!(a.boss||a.mid):!!a.sg;snd(WZA.sndOf(WZA.fxOf(a,a.sg))+(hv?'2':''));if(a.boss||a.mid)B.shake=Math.max(B.shake||0,5);if(!a.sg)return;
 const r=WZA.rowOf(a);B.sgn=B.sgn||{};const nw=!B.sgn[a.k]&&B.t-(B.lbT||-9)>1.2;if(r[2]&&nw){B.sgn[a.k]=1;B.lbT=B.t;B.fx.push({k:'wz',e:'lab',x:a.x,y:a.y,fc:1,c:'#ffd85a',v:r[2],t:0,d:1.15})}if(r[3]&&B.t-(B.gioT||-9)>1){B.gioT=B.t;B.fx.push({k:'wz',e:'gio',x:a.x,y:a.y,x2:T.x,y2:T.y,fc:1,c:'#ffb02a',v:r[3],t:0,d:.75})}
 if(nw){G.sgs=G.sgs||{};G.sgs[a.k]=1}if(a.d&&a.d.c>=560&&B.t-(B.hvT||-9)>1.1){B.hvT=B.t;B.shake=Math.max(B.shake||0,6);if(!B.auto&&!G.x2)B.stopT=Math.max(B.stopT||0,.05)}}
function act(a,dt){if(a.dead)return;if(a.cr>0)a.cr-=dt;if(a.hr>0)a.hr-=dt;if(a.bt<.3)a.bt+=dt;if(a.weak>0)a.weak-=dt;if(a.atkT>0)a.atkT-=dt;if(a.fl>0)a.fl-=dt;
 if(a.boss&&a.roar!=null){a.roar-=dt;if(a.roar<2.4&&!a.rw){a.rw=1;if(!B.sim){B.call={t:BSK[a.bi].n+'が来る！',d:1.6};snd('charge')}}if(a.roar<=0){a.roar=11;a.rw=0;bossSkill(a)}}
 if(a.psn>0){a.psn-=dt;a.hp-=a.max*.025*dt;if(a.hp<=0){die(a,null);return}}
 if(a.stun>0){a.stun-=dt;return}if(a.frz>0){a.frz-=dt;return}if((a.hold>0||a.flee>0||a.thief||a.ball)&&SHI.act(a,dt))return;
 const sl=(a.slow>0?(a.slow-=dt,.4):1)*(a.ent>0?(a.ent-=dt,7):1)*(a.side&&B.fd.h3?1-.2*B.fd.h3*(a.boss?.5:1):1);
 // 前にいる相手を探す
 const foes=a.side?B.u:B.e,dir=a.side?1:-1;let tg=null,best=1e9;
 for(const f of foes){if(f.dead||!canHit(a,f))continue;const d=(f.y-a.y)*dir;if(d<-30)continue;if(a.ab&&a.ab.far&&d<a.ab.far)continue;if(d<=a.rng&&d<best){best=d;tg=f}}
 if(a.warp&&!a.warped&&tg&&best<70){a.warped=1;a.y=Math.min(USP-40,a.y+dir*200);if(!B.sim){B.fx.push({k:'pop',x:a.x,y:a.y,t:0,d:.4,c:'#b9a8ff'});B.call=B.call||{t:a.n+'が後ろに回った！',d:1.2}}return}
 const by=a.side?BASE_Y:EBASE_Y,bd=(by-a.y)*dir,base=a.side?B.hb:B.eb;
 const inBase=bd<=a.rng+(a.side?GATE:20);
 if(!tg&&!inBase){a.fs=0;a.eg=0;a.pf=0;if(!a.boss)faceUp(a,null,dt);// 歩く（ただし、相手に触れていたら止まる）
  let block=false;for(const f of foes){if(f.dead)continue;const d=(f.y-a.y)*dir;if(d>-10&&d<24&&canHit(f,a)){block=true;break}}
  if(!block)a.y+=dir*a.sp*WALK*sl*(a.side===0&&B.rush>0?1.8:1)*dt*(a.side?B.spE:B.spU);a.at=Math.max(a.at,preOf(a));return}
 if(a.side&&TN.psh&&tg&&!inBase&&naked(tg)){const v=Math.max(22,a.sp)*WALK*sl*B.spE*TN.psh*dt;a.y+=v;if(best<60&&tg.pshT!==B.t){tg.pshT=B.t;tg.y=Math.min(USP,tg.y+v);B.nkT=B.t;if(!B.sim&&!(B.nkS>B.t)&&!B.u.some(u=>!u.dead&&WALLS.includes(u.k))){B.nkS=B.t+4;B.num.push({x:clamp(tg.x,-60,60),y:tg.y-40,v:'壁がいない！',t:-.5,c:'#ff8a7a',big:1})}}}// 敵を止められるのは壁だけ。壁がいないと、敵は戦いながら押しこんでくる
 a.eg=1;if(!a.boss)faceUp(a,tg,dt);a.at-=dt*sl;a.pre=preOf(a);if(tg){a.tx=tg.x;a.ty=tg.y}else{a.tx=a.x;a.ty=by}if(!a.pf&&a.at<=.2){a.pf=1;if(!B.sim)atkFx(a,tg,by,0,sgOf(a))}if(a.at>0)return;a.at=a.ai;a.sg=sgOf(a);a.post=a.atkT=postOf(a);a.pf=0;a.an++;
 const dmg=a.atk*(a.sg?SGM:1);
 if(a.ewave&&tg){B.wv2.push({y:a.y,d:0,max:a.ewave,dmg:dmg*.7,a,hit:new Set()});if(!B.sim)atkFx(a,tg,by,1);return}
 if(a.ar||a.sg){const lo=a.ab&&a.ab.far?a.ab.far:-30;for(const f of foes){if(f.dead||!canHit(a,f))continue;const d=(f.y-a.y)*dir;if(d>=lo&&d<=a.rng)hit(f,dmg,a)}if(inBase&&(a.ar||!B.s.dojo||!tg))hitBase(base,dmg)}
 else if(tg){hit(tg,dmg,a);if(inBase&&!B.s.dojo)hitBase(base,dmg*BSH)}else hitBase(base,dmg);
 if(a.ab&&a.ab.heal){for(const f of B.u)if(!f.dead&&Math.abs(f.y-a.y)<=a.rng)f.hp=Math.min(f.max,f.hp+f.max*a.ab.heal)}
 if(a.ab&&a.ab.wave)B.wv2.push({y:a.y,d:0,max:a.ab.wave,dmg:dmg*.6,a,hit:new Set()});
 if(a.ab&&a.ab.chain&&tg){let c=tg,used=new Set([tg]);for(let i=0;i<a.ab.chain;i++){let n=null,nd=220;for(const f of foes){if(f.dead||used.has(f))continue;const q=Math.abs(f.y-c.y);if(q<nd){nd=q;n=f}}if(!n)break;used.add(n);hit(n,dmg*.4,a);c=n}}
 if(!B.sim)atkFx(a,tg,by,1)}
// カイの陣は、1秒に全体の BCAP まで（一気に落ちず、逆転する間が残る）
// 決戦：長引くと、両軍の攻撃がだんだん強くなって必ず決着する（奇譚は150秒から、物語は LTT 秒から）
// 主の登場：仲間を BSP 押し返し、BSE 秒のあいだ前へ走り出る（門の前から動かないまま倒れないように）
const BSP=300,BSE=2.2;
const MIDW=125;// 道の半分の幅（画面の横いっぱいに広がる）
const LTT=50,late=()=>B.s.kt?B.t>150?Math.min(3,1+(B.t-150)/45):1:wavy(B.s)&&!B.s.tower&&B.t>LTT?Math.min(4,1+(B.t-LTT)/25):1;
const WALK=1.2,GATE=120,BCAP=.08,BSH=1;// BSH：陣に届いていれば、相手と戦いながら陣もけずる（取りつかれたら危ない・取りつけば勝てる）
// 陣のそばの敵を押し返し、少しの間、陣がけずれない
function breath(t){B.inv=Math.max(B.inv||0,t);for(const e of B.e)if(!e.dead&&e.y>BASE_Y-320){if(!e.nokb)e.y-=e.boss||e.mid?45:110;e.stun=Math.max(e.stun,.4)}if(!B.sim){B.shake=Math.max(B.shake||0,12);B.fx.push({k:'wave',x:0,y:BASE_Y-150,t:0,d:.5})}}
// 敵の陣は4つの段（残り8割・5割・2割5分で、段がくずれる）。段を1つくずすたびに、仲間が少し押し返されて、一息おく。1撃でいくつもの段はくずれない
// 主のいる節では、主が出るまで bt、主を倒すまで BLK より下にはならない（主に会わずに勝てない）。主を倒すと BLK ぶんくずれる
const EBM=[.8,.5,.25],BLK=.35,EBR=1.3;
const bsUp=()=>B.e.some(e=>e.boss&&!e.dup&&!e.dead),bsLock=()=>B.s.bs!=null&&!B.s.dojo&&B.bossOut&&bsUp()&&B.eb.hp<=B.eb.max*BLK+1;
function ebFl(){const q=B.eb.hp/B.eb.max,s=B.s;let f=0;for(const m of EBM)if(q>m+1e-6){f=m;break}if(s.bs!=null){if(!B.bossOut)f=Math.max(f,Math.min(s.bt,q));else if(bsUp())f=Math.max(f,BLK)}return f}
function ebStep(){if(bsLock()){if(!B.sim&&!B.lkS){B.lkS=1;B.call={t:'主を倒せば、陣が落ちる！',d:2}}return}
 B.ebi=EBR;for(const u of B.u)if(!u.dead&&u.y<EBASE_Y+340){if(!u.nokb)u.y=Math.min(USP,u.y+90);u.stun=Math.max(u.stun,.35)}if(!B.sim)B.fx.push({k:'wave',x:0,y:EBASE_Y+150,t:0,d:.5})}
function hitBase(b,d){if(b===B.hb){if(B.inv>0)return;d*=late();const c=b.max*BCAP;if(b.qt==null||B.t-b.qt>1){b.qt=B.t;b.q=0}d=Math.min(d,c-b.q);if(d<=0){b.sh=.2;return}b.q+=d}else d*=late();b.sh=.2;if(b===B.eb&&!B.s.dojo){if(B.grd)d*=.25;if(B.ebi>0)return;const f=ebFl()*b.max;if(b.hp-d<=f&&f>0){d=0;const q=b.hp>f+1e-6;b.hp=Math.min(b.hp,f);if(q)ebStep()}}b.hp-=d;if(b===B.hb)B.hbHit=1.2;if(B.s.dojo&&b===B.eb)B.score=(B.score||0)+d*.56;if(b===B.hb)snd('base');else snd('hit')}
const heavyOK=(s,w)=>!s.kt&&w[4]==null&&!wo(w).big,heavy=e=>{e.hp*=HV.e*HV.d;e.max=e.hp;e.atk*=HV.e*HV.d};
function spawnTick(dt){const s=B.s;
 s.w.forEach((w,i)=>{const st=B.wv[i];if(w[4]==='rush'&&!st.warn&&B.t>=w[0]-4&&B.t<w[0]){st.warn=1;if(!B.sim){B.al={t:'大群が来る！',s:'壁と、まとめて斬る仲間を！',d:3,T:3};snd('alarm')}}{const at=wo(w).at;if(at!=null&&st.t0==null){if(B.eb.hp<=B.eb.max*at||s.kt&&B.t>=38)st.t0=B.t;else return}}if(B.t<w[0]+(st.t0||0))return;const hv=heavyOK(s,w);if(w[3]&&st.n>=(hv?Math.ceil(w[3]/HV.e):w[3]))return;st.next-=dt;if(!B.sim&&!B.hot&&late()>1&&!B.al&&!B.call&&!B.e.some(e=>e.wp>0&&!e.dead)&&!(wavy(B.s)&&B.t%WVP>WVA-2&&B.t%WVP<WVA+6)){B.hot=1;B.call={t:B.s.kt?'夜がふけた。みんな、本気になった！':'決戦！どちらも本気になった！',d:2.4}}if(st.next<=0&&B.e.length<60&&!(s.kt&&!w[3]&&EV()[w[1]].ai==='shoot'&&B.e.filter(e=>e.ei===w[1]&&!e.dead&&!e.mid).length>=4)){st.next=w[2]*(hv?HV.e:1)*(B.bossOut?.7:1)*(w[4]||wo(w).big?1:pulse(s,B.t));st.n++;const e=mkEnemy(w[1],s.m,w[5]);if(!wo(w).big)crowd(e);if(hv)heavy(e);else if(s.kt&&!wo(w).big){e.hp=e.max=e.max*HV.k;e.atk*=HV.k}if(B.rage)e.atk*=1+.5*B.rage;if(e.mid&&!B.sim){B.call={t:B.s.ap&&!B.apd?wName(w)+'「'+B.s.ap+'」':wName(w)+'があらわれた！',d:B.s.ap&&!B.apd?2.6:1.8};B.apd=1;snd('roar')}if(e.mid&&s.kt&&SHI){SHI.appear(e);if(!B.sim){B.al={t:wName(w),s:B.s.ap?'「'+B.s.ap+'」':'親玉が現れた！',d:2.6,T:2.6,big:1};B.call=null;B.shake=14;snd('alarm')}}if(w[4]==='amb'){e.y=USP-330;if(st.n===1&&!B.sim)B.call={t:'後ろから奇襲！',d:1.8}}if(w[4]==='rush'&&st.n===1&&!B.sim){B.shake=8;snd('roar')}B.e.push(e)}});
 if(s.bs!=null&&!B.bossOut&&B.eb.hp<=B.eb.max*s.bt){B.bossOut=true;B.bossT=B.t;B.e.push(mkBoss(s.bs,s.m));if(!B.sim){B.al={t:bsN(s),s:s.ap?'「'+s.ap+'」':'主が現れた！',d:2.2,T:2.2,big:1};B.shake=14;snd('alarm')}if(plain(s))B.e[B.e.length-1].ent=BSE;for(const u of B.u)if(!u.dead&&!u.nokb){u.y=Math.min(USP,u.y+(plain(s)?BSP:110));u.stun=Math.max(u.stun,plain(s)?.8:.45)}}}
// 勝ち方のお手本：大物をはじめて使う戦いで、かまど→壁→ためる→大物 の順に、押すボタンを光らせる（一度だけ）
function lesson(){if(B.sim||B.auto||(G.tip||{}).les||!(G.tip||{}).dep||G.clr['4-4'])return;const bg=B.team.filter(k=>rolOf(k)==='big'&&ruleOk(B.s.rule,k)),wl=B.team.filter(k=>rolOf(k)==='wall');B.lk=null;if(!bg.length||!wl.length||B.s.rule)return;
 if(bg.some(k=>B.log.dep[k])){G.tip.les=1;gSave();return}if(B.al)return;const c=(t,k)=>{B.lk=k;if(!B.call)B.call={t,d:.5}},r=bg.find(canDep),w=wl.find(canDep),near=B.e.some(e=>!e.dead&&e.y>ESP+130),on=B.u.some(u=>!u.dead&&WALLS.includes(u.k));
 if(r)c('大物「'+nmS(r)+'」を出して、一気に押そう！',r);else if(near&&!on&&w)c('「壁」を出して、せき止めよう',w);else if(B.w<2&&B.money>=(wCost(B.w)||1e9))c('「かまど」を上げよう。だんごが速くたまる','wal');else if(on&&B.w>1&&(B.lsT=(B.lsT||0)+1/60)<5)c('壁が止めている間に、だんごをためよう',null)}
// はじめての人への案内（それぞれ一度だけ）
function coach(){lesson();if(!B.sim&&!B.auto&&!B.al&&!(G.tip||{}).dep){if(Object.keys(B.log.dep).length){G.tip=G.tip||{};G.tip.dep=1;gSave()}else if(!B.call&&B.team.some(canDep))B.call={t:'光っているボタンを押して、仲間を出そう',d:.6}}
 if(B.sim||B.al||!(G.tip||{}).sl&&B.t>7&&B.t<40)return;G.tip=G.tip||{};const say=(k,t)=>{if(G.tip[k]||B.call)return;G.tip[k]=1;gSave();B.call={t,d:3.2}};
 if(B.t>8&&B.w<1&&B.money>=(wCost(B.w)||1e9))say('wal','下の「かまど」を押すと、だんごが速くたまる');
 if(B.cn>=B.cnMax&&!(B.s.rule&&B.s.rule.nocn))say('cn','奥義が撃てる！敵をまとめてふっとばす');
 if(B.e.some(e=>e.fly))say('fly',(k=>k?'浮いている敵には、遠くまで届く「'+nmS(k)+'」を出そう':'浮いている敵には、遠くまで届く仲間がいる')(B.team.find(k=>U[k].rng>=150)));
 if(B.e.some(e=>e.pr))say('pr','敵の頭の字は「しるし」。同じ字に強い仲間を出そう');
}
function step(dt){if(!B||B.state!=='play')return;B.t+=dt;if(B.inv>0)B.inv-=dt;if(B.ebi>0)B.ebi-=dt;if(B.hbHit>0)B.hbHit-=dt;{const r0=B.bossT!=null?Math.min(180,B.bossT+60):180,rl=B.t>r0&&!B.s.tower&&!B.s.dojo&&B.state==='play'?1+Math.floor((B.t-r0)/60):0;if(rl>(B.rage||0)){B.rage=rl;if(!B.sim){B.call={t:rl>1?'怒りが強まる！味方の勢いも増す！':'敵の陣が怒った！味方も奮い立つ！',d:2.2};snd('roar')}}}if(!B.sim)coach();
 {const f=frontY(1);if(f!=null&&(frontY(0)==null?BASE_Y:frontY(0))-f<250&&!B.u.some(u=>!u.dead&&WALLS.includes(u.k)))B.nw+=dt;if(B.money>=wCap(B.w)*.98)B.fz+=dt}
 B.money=B.money>=wCap(B.w)?B.money:Math.min(wCap(B.w),B.money+wRate(B.w)*(1+.25*(B.rage||0))*(1+trB('money')+enB(B.team,'money'))*(B.sim?1:1+.05*bupLv('money'))*dt*(1+.35*fd('h1')+.35*B.u.filter(u=>!u.dead&&u.ab.gold).length));if(B.fd.h2)for(const u of B.u)if(!u.dead)u.hp=Math.min(u.max,u.hp+u.max*.025*B.fd.h2*dt);
 B.cn=Math.min(B.cnMax,B.cn+dt*(1+trB('cn')+.4*fd('k5')));if(B.buff>0)B.buff-=dt;for(const k in B.cd)B.cd[k]=Math.max(0,B.cd[k]-dt);
 if(B.rush>0)B.rush-=dt;spawnTick(dt);drum(dt);fdTick();peaks(dt);kzTick();if(B.sl<slM()){B.slA+=dt/(B.s.kt?7:SLT)*(B.hs&&B.hb.hp<B.hb.max*.3?2:1)*(1+(B.kz&&KZT[B.kz].ret||0));if(B.slA>=1){B.slA=0;B.sl++}}if(B.cmbT>0){B.cmbT-=dt;if(B.cmbT<=0)B.cmb=0}if(SHI)SHI.tick(dt);
 for(const w of B.wv2){const d0=w.d,dir=w.a.side?1:-1;w.d+=900*dt;for(const e of (w.a.side?B.u:B.e)){if(e.dead||w.hit.has(e))continue;const q=(e.y-w.y)*dir;if(q>=d0-10&&q<=w.d){w.hit.add(e);hit(e,w.dmg,w.a)}}}B.wv2=B.wv2.filter(w=>w.d<w.max);if(!B.sim)for(const w of B.wv2)B.fx.push({k:'wave',x:0,y:w.y+(w.a.side?1:-1)*w.d,t:0,d:.05,c:w.a.side});
 for(const a of B.u)act(a,dt);for(const a of B.e)act(a,dt);
 for(const a of B.u)if(!a.dead&&!(B.far<=a.y))B.far=a.y;
 B.u=B.u.filter(a=>!a.dead);B.e=B.e.filter(a=>!a.dead);
 if(B.s.dojo&&B.t>=DOJO_T){B.state='win';if(!B.sim)B.call={t:'それまで！',d:2}}else if(B.eb.hp<=0){B.state='win';B.eb.hp=0;if(!B.sim)B.call={t:'勝ちどき！',d:3}}else if(B.hb.hp<=0){if(!B.sim&&!B.revived&&!B.offer&&!B.s.dojo&&B.eb.hp<=B.eb.max*.3){B.offer=1;B.pause=1;B.hb.hp=1;offerRevive();return}B.state='lose';B.hb.hp=0}
 else if(B.t>600||B.s.rule&&B.s.rule.tl&&B.t>=B.s.rule.tl+(B.tlx||0)){B.state='lose';if(!B.sim)B.call={t:'時間切れ…',d:2}}
 if(!B.sim)fxTick(dt)}
function fxTick(dt){for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.d);if(B.fx.length>190)B.fx.splice(0,B.fx.length-190);if(B.num.length>18)B.num.splice(0,B.num.length-18);for(const n of B.num)n.t+=dt;B.num=B.num.filter(n=>n.t<.8);if(B.call&&!B.al){B.call.d-=dt;if(B.call.d<=0)B.call=null}}
// ===== 自動で遊ぶ（測るため。人に見える情報だけを使う）=====
// 考えて出す：敵が遠いうちにかまど → 敵が来たら壁 → ためて大物 → 攻めどきに、ほかの仲間も出す
const WRK=['bokuto','bhelm','fukai','thelm','k9','barmor'],wrk=k=>{const i=WRK.indexOf(k);return i<0?99:i};
function bot(dt){if(B.state!=='play')return;B.bt=(B.bt||0)-dt;if(B.bt>0)return;B.bt=.25;
 const fe=frontY(1),fu=frontY(0),gap=fe==null?9e9:(fu==null?BASE_Y:fu)-fe,near=gap<250,danger=fe!=null&&fe>BASE_Y-260,severe=fe!=null&&fe>BASE_Y-130;
 const rule=B.s.rule||{},wm=rule.wmax||9,cap=wCap(B.w),can=k=>ruleOk(rule,k);if(B.cn>=B.cnMax&&(B.wise&&SHI?(SHI.fireCn()||severe||(B.e.length>=5||danger||B.bossOut)&&!SHI.holdCn()):(B.e.length>=5||danger||B.bossOut)))cannon();
 botKai(fe,danger);
 const isW=k=>WALLS.includes(k),wl=B.u.filter(u=>!u.dead&&isW(u.k)).length,mid=B.u.filter(u=>!u.dead&&!isW(u.k)).length,alive=k=>B.u.filter(u=>!u.dead&&u.k===k).length,rich=B.money>=cap*.95;
 const cand=B.team.filter(k=>!isW(k)&&can(k)&&score(k)>0).sort((a,b)=>score(b)-score(a)),big=cand.find(k=>rolOf(k)==='big'&&B.cd[k]<=0&&cst(k)<=wCap(Math.min(8,wm))),pw=Math.min(4,wm);
 if(!near&&!danger&&B.w<Math.min(6,wm)&&(B.w<pw||!big||cst(big)>cap)&&wallet())return;
 if(!near&&!danger&&B.w<pw&&B.t<30)return;
 if(near&&wl<(danger?3:2)){for(const k of B.team.filter(isW).sort((a,b)=>wrk(a)-wrk(b)))if(can(k)&&alive(k)<3&&deploy(k))return}
 if(big&&cst(big)<=cap&&!severe){if(deploy(big))return;if(!rich&&(B.money>=cst(big)*.4||mid>=3))return}
 for(const k of cand)if((near||mid<4||rich)&&(alive(k)<3||danger||rich)&&deploy(k))return;
 if(rich){for(const k of B.team)if(can(k)&&deploy(k))return}
 if(B.w<wm&&B.money>=cap*.7)wallet()}
// ボットの手：sk＝よく見ている度合い。大技をためている敵を斬って止め、あとは固まっている所へ横になぐ
function botKai(fe,danger){const sk=B.sk==null?.3:B.sk;if(sk<=0)return;for(const e of B.e){const w=windOf(e);if(!w){e.pj=0;continue}if(!e.pj&&w.l<w.T*.6&&B.sl>=1){e.pj=1;if(R()<.2+sk){slash(-150,e.y,150,e.y);return}}}
 if(B.sl<1||R()>.3+sk*.5)return;const ky=slY();let by=0,bn=0;for(const e of B.e){if(e.dead)continue;let n=0;for(const f of B.e)if(!f.dead&&Math.abs(f.y-e.y)*ky<40)n+=f.boss||f.mid?1.5:1;if(n>bn){bn=n;by=e.y}}if(bn>=3||danger&&bn>=1||B.sl>=slM()&&bn>=2)slash(-150,by,150,by)}
function score(k){const d=U[k];const base=d.atk*mulL(Math.min(effL(k,B.O),B.cap))/d.ai*(d.ar?1.6:1)*Math.sqrt(d.hp/300);const E2=B.e.length?B.e:null;if(!E2)return base;let v=0;const st=d.st||[];
 for(const e of E2){if(e.fly&&d.rng<150&&!st.includes('hi'))continue;if(d.ab&&d.ab.far&&!B.e.some(x=>(USP-x.y)>0))continue;let m=1;if(e.pr&&st.includes(e.pr))m=3;else if(e.hard&&e.pr)m=.08;else if(e.pr==='tetsu')m=(d.ab&&d.ab.crit)?d.ab.crit+.12:.12;else if(e.pr==='rei')m=.5;v+=m*(e.boss?3*((d.ab&&d.ab.boss)||1):e.mid?2.5:1)}return base*v/E2.length}
// 測るための編成：節の性に合わせる（smart）／合わせない（fixed）
function autoTeam(sid,mode){const s=ST[sid],O=owned(),r=s.rule,mx=s.kt?s.tm:HV.tm,ks=Object.keys(U).filter(k=>O[k]&&ruleOk(r,k));const prs=[...new Set(s.w.map(wPr).filter(Boolean))],fl=s.w.some(wFly);
 const T=[];const add=k=>{if(k&&O[k]&&ks.includes(k)&&!T.includes(k)&&T.length<mx)T.push(k)};
 const eff=k=>U[k].atk*mulL(effL(k,O))/U[k].ai*(U[k].ar?1.6:1)/Math.sqrt(U[k].c),by=L=>L.sort((a,b)=>eff(b)-eff(a)),W=ks.filter(k=>rolOf(k)==='wall').sort((a,b)=>U[a].c-U[b].c);
 add('bokuto');add(mx>6?'fukai':W.filter(k=>k!=='bokuto').sort((a,b)=>U[b].hp/U[b].c-U[a].hp/U[a].c)[0]);if(mx>6)add('senri');
 if(mode!=='fixed'){for(const p of prs)by(ks.filter(k=>(U[k].st||[]).includes(p)&&U[k].c<=1300)).slice(0,mx>6?3:Math.max(1,Math.ceil(3/prs.length))).forEach(add);if(fl)by(ks.filter(k=>U[k].rng>=200)).slice(0,mx>6?2:1).forEach(add)}
 if(mx<=6&&!T.some(k=>rolOf(k)==='big'))add(by(ks.filter(k=>rolOf(k)==='big'))[0]);
 by(ks.slice()).filter(k=>rolOf(k)!=='wall'&&(mode!=='fixed'||!(U[k].st||[]).length)).forEach(add);by(ks.slice()).forEach(add);return T}
function simRun(sid,team,o={}){battle(sid,team,{sim:1});B.wise=o.wise||0;B.sk=o.act==null?.35:o.act;const dt=1/30;const mt=o.max||1e9;while(B.state==='play'&&B.t<mt){bot(dt);step(dt)}return {win:B.state==='win',t:+B.t.toFixed(1),eb:+(B.eb.hp/B.eb.max).toFixed(2),hb:+(B.hb.hp/B.hb.max).toFixed(2),kills:B.kills,dep:B.log.dep,w:B.w,cn:B.log.cn,score:Math.round(B.score||0),wst:B.wst||0,wgo:B.wgo||0}}

// ===== 音（ファイルを使わず、その場で作る）=====
let AC=null;const SL={};
// 攻撃の音：技の種類ごと（2＝とっておき・主の重い音）
const SW={cut:(T,N)=>N(.07,.05,4800,1500,'bandpass'),thud:(T,N)=>{T(130,.1,'sine',.08,60)},zap:(T,N)=>{N(.1,.05,6500,2500,'highpass');T(900,.07,'square',.015,200)},splash:(T,N)=>N(.2,.05,1800,500,'lowpass'),bell:T=>T(1180,.22,'sine',.03,1100),whoosh:(T,N)=>N(.12,.04,900,2600,'bandpass'),fire:(T,N)=>N(.18,.05,700,250,'lowpass'),
 cut2:(T,N)=>{N(.2,.16,6200,700,'bandpass');T(1300,.12,'triangle',.05,250)},thud2:(T,N)=>{T(125,.42,'sine',.24,32);N(.3,.14,1500,110,'lowpass')},zap2:(T,N)=>{N(.34,.15,8000,900,'highpass');T(1500,.24,'sawtooth',.045,70);T(90,.35,'sine',.16,38,.04)},splash2:(T,N)=>{N(.6,.16,2600,260,'lowpass');T(150,.4,'sine',.1,50)},bell2:T=>{T(1180,.8,'sine',.09,1150);T(2360,.5,'sine',.04,2300);T(590,.6,'triangle',.05,580)},whoosh2:(T,N)=>{N(.4,.12,500,3600,'bandpass');T(180,.24,'sine',.12,60,.16)},fire2:(T,N)=>{N(.55,.16,1100,160,'lowpass');T(100,.4,'sine',.14,40)},
 push:T=>[392,523,784].forEach((f,i)=>T(f,.16,'square',.045,null,i*.08)),big:(T,N)=>{T(196,.5,'sawtooth',.05,392);T(98,.6,'sine',.16,60);N(.3,.09,3000,700,'bandpass',.08)},gold:T=>[1047,1319,1568,2093].forEach((f,i)=>T(f,.1,'square',.035,null,i*.05)),save:T=>[659,880,1319].forEach((f,i)=>T(f,.2,'triangle',.07,null,i*.07))};
// 音の大きさは「設定」（mamori.js）で決める
const VO=k=>window.KG?KG.vol(k):1;let OUT={};function outN(k){const o=OUT[k]&&OUT[k].context===AC?OUT[k]:(OUT[k]=AC.createGain(),OUT[k].connect(AC.destination),OUT[k]);o.gain.value=VO(k);return o}
function snd(k){if(!G||!VO('s')||(B&&B.sim))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}
 const now=AC.currentTime;if(SL[k]&&now-SL[k]<.07)return;SL[k]=now;
 const T=(f,d,ty,v,f2,at)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,now+(at||0));if(f2)o.frequency.exponentialRampToValueAtTime(f2,now+(at||0)+d);g.gain.setValueAtTime(v,now+(at||0));g.gain.exponentialRampToValueAtTime(.001,now+(at||0)+d);o.connect(g);g.connect(outN('s'));o.start(now+(at||0));o.stop(now+(at||0)+d+.02)};
 const N=(d,v,f1,f2,ty,at)=>{const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;const o=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();o.buffer=b;fl.type=ty;fl.frequency.setValueAtTime(f1,now+(at||0));fl.frequency.exponentialRampToValueAtTime(f2,now+(at||0)+d);g.gain.setValueAtTime(v,now+(at||0));g.gain.exponentialRampToValueAtTime(.001,now+(at||0)+d);o.connect(fl);fl.connect(g);g.connect(outN('s'));o.start(now+(at||0))};
 if(YU&&YU.SND[k]){YU.SND[k](T,N);return}
 if(k==='dep')T(520,.08,'square',.05,880);else if(k==='coin'){T(990,.06,'square',.03);T(1320,.08,'square',.03,null,.05)}else if(k==='base')T(120,.18,'sawtooth',.08,60);
 else if(k==='cn')T(200,.6,'sawtooth',.07,1200);else if(k==='win')[523,659,784,1046].forEach((f,i)=>T(f,.18,'square',.05,null,i*.12));else if(k==='lose')[392,330,262].forEach((f,i)=>T(f,.25,'triangle',.06,null,i*.18));else if(k==='hit')T(300,.04,'square',.02,150);else if(k==='roar')T(90,.5,'sawtooth',.09,50);
 else if(k==='slash'){N(.16,.14,5200,900,'bandpass');T(1500,.1,'triangle',.04,300)}else if(k==='parry'){T(2100,.45,'triangle',.11,1900);T(3150,.35,'sine',.07,2900);T(1050,.12,'square',.05,700);N(.09,.16,7000,2500,'highpass')}
 else if(SW[k])SW[k](T,N);else if(k==='alarm')for(const i of [0,1,2]){T(150,.24,'sine',.22,46,i*.19);N(.07,.07,900,200,'lowpass',i*.19)}else if(k==='boom'){T(110,.8,'sine',.26,28);N(.7,.2,1400,90,'lowpass')}else if(k==='charge')T(110,.8,'sawtooth',.035,420);else if(k==='heart'){T(62,.13,'sine',.2,42);T(58,.16,'sine',.17,38,.2)}}
// 戦いの音楽：和風の五音の旋律を小さく。主が出るとテンポが上がる
let BGM=null;const MEL=[0,2,4,7,9,7,4,2, 0,4,7,9,12,9,7,4, 2,4,7,4,2,0,-3,0, 0,2,4,2,0,-3,-5,-3],BASS=[0,0,-5,-5,-3,-3,-5,-5];
function bgmTick(){if(!B||B.sim||B.state!=='play'||!VO('m')||!AC||B.pause){return}const now=AC.currentTime,b=BGM;const md=B.hb.hp<B.hb.max*.3?3:B.bossOut||B.fur||B.e.some(e=>e.mid&&!e.dead)?2:B.e.length>=5||B.dng>.3?1:0,spb=[.235,.21,.17,.16][md];if(b.next<now-.3)b.next=now+.05;while(b.next<now+.3){const i=b.i%MEL.length,f=(YU?392:330)*Math.pow(2,MEL[i]/12);const o=AC.createOscillator(),g=AC.createGain();o.type=YU?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(YU?.045:.025,b.next);g.gain.exponentialRampToValueAtTime(.001,b.next+spb*.9);o.connect(g);g.connect(outN('m'));o.start(b.next);o.stop(b.next+spb);
  if(i%4===0){const o2=AC.createOscillator(),g2=AC.createGain();o2.type='sine';o2.frequency.value=110*Math.pow(2,BASS[(i/4|0)%BASS.length]/12);g2.gain.setValueAtTime(.04,b.next);g2.gain.exponentialRampToValueAtTime(.001,b.next+spb*3.5);o2.connect(g2);g2.connect(outN('m'));o2.start(b.next);o2.stop(b.next+spb*4)}
  if(md>=2&&i%4===0||md===1&&i%8===0||md===3&&i%2===0){const o4=AC.createOscillator(),g4=AC.createGain();o4.type='sine';o4.frequency.setValueAtTime(135,b.next);o4.frequency.exponentialRampToValueAtTime(42,b.next+.14);g4.gain.setValueAtTime(.13,b.next);g4.gain.exponentialRampToValueAtTime(.001,b.next+.18);o4.connect(g4);g4.connect(outN('m'));o4.start(b.next);o4.stop(b.next+.2)}
  if(md>0||i%4===0){const o3=AC.createOscillator(),g3=AC.createGain();o3.type='square';o3.frequency.setValueAtTime(90,b.next);o3.frequency.exponentialRampToValueAtTime(40,b.next+.06);g3.gain.setValueAtTime(.025,b.next);g3.gain.exponentialRampToValueAtTime(.001,b.next+.07);o3.connect(g3);g3.connect(outN('m'));o3.start(b.next);o3.stop(b.next+.08)}
  b.next+=spb;b.i++}}
function bgmStart(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}BGM={i:0,next:AC.currentTime+.1}}
// ===== 絵 =====
const IMG={};function im(k){if(!IMG[k]){const i=new Image();i.src=ap(k);IMG[k]=i}return IMG[k]}
// 性を付けた敵は、その性の色をかぶせた絵を1度だけ作って使う
// 絵の色ちがい。pr＝しるしの色、'#rrggbb/強さ'＝地図ごとの色ちがい、inv＝鏡の写し、white＝当たった光、ice＝凍った色（canvas の filter は iPhone の Safari で効かないので、重ね塗りで作る）
const TIM={};function tim(k,pr){const id=k+pr;if(TIM[id])return TIM[id];const i=im(k);if(!i.complete||!i.naturalWidth)return i;const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);const lay=(op,al,col)=>{x.globalCompositeOperation=op;x.globalAlpha=al;x.fillStyle=col;x.fillRect(0,0,c.width,c.height)},cut=()=>{x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(i,0,0);c.complete=true;return TIM[id]=c};
 if(pr[0]==='#'){const [col,al]=pr.split('/');lay('color',.9,col);lay('source-over',+al||.22,col);return cut()}if(pr==='inv'){lay('difference',1,'#fff');lay('color',.7,'#a9b8ff');return cut()}if(pr==='line'){lay('source-over',1,'#bff0ff');return cut()}if(pr==='white'){lay('source-over',.72,'#fff');return cut()}if(pr==='ice'){lay('color',.9,'#7fd8ff');lay('source-over',.3,'#c8f2ff');return cut()}
 x.globalCompositeOperation='source-atop';x.globalAlpha=.5;x.fillStyle={tetsu:'#8fa3b8',rei:'#7d6bff',hi:'#4fc9ff',so:'#b23fe0',ko:'#e07a1a'}[pr]||'#fff';x.fillRect(0,0,c.width,c.height);c.complete=true;return TIM[id]=c}
const nW=i=>i.naturalWidth||i.width,nH=i=>i.naturalHeight||i.height;
// 奇譚の色ちがいの敵（kitan.js の sk）。画面の <img data-sk> は、絵が届いてから色を付ける
const skOf=(s,i)=>{const t=s&&s.kt&&KT[s.mi];return t&&t.sk&&t.sk[i]||null};
function skImg(){document.querySelectorAll('img[data-sk]').forEach(e=>{const [k,c]=e.dataset.sk.split('|'),i=im(k),f=()=>{const t=tim(k,c);if(t.toDataURL){e.src=t.toDataURL();delete e.dataset.sk}};if(i.complete&&i.naturalWidth)f();else i.addEventListener('load',f,{once:true})})}
// ===== 画面 =====
let cv,cx,W=0,H=0,DPR=1,raf=0,last=0,drag=null,GPT=0; // GPT: 出撃のボタンを押している最中
function fit(){const r=cv.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR}
// 付喪神の顔：ふだん・まばたき・攻撃（つり目）・痛い（困り顔と汗）・ふっとび（×）・勝ち（にっこり）
function face(a,x,ey,sc,now){const L=x-6*sc,Rr=x+6*sc,r=5*sc;cx.lineCap='round';
 const win=B.state==='win',hurt=a.hp<a.max*.35,blink=!win&&a.frz<=0&&((now*1.3+a.x*.01)%3.2)<.12;
 if(a.stun>0){cx.strokeStyle='#111';cx.lineWidth=2*sc;for(const cx0 of [L,Rr]){cx.beginPath();cx.moveTo(cx0-3*sc,ey-3*sc);cx.lineTo(cx0+3*sc,ey+3*sc);cx.moveTo(cx0+3*sc,ey-3*sc);cx.lineTo(cx0-3*sc,ey+3*sc);cx.stroke()}return}
 if(win){cx.strokeStyle='#111';cx.lineWidth=2.2*sc;for(const cx0 of [L,Rr]){cx.beginPath();cx.arc(cx0,ey+1.5*sc,3.2*sc,Math.PI*1.1,Math.PI*1.9);cx.stroke()}cx.beginPath();cx.arc(x,ey+6*sc,3.5*sc,.15,Math.PI-.15);cx.stroke();return}
 if(blink){cx.strokeStyle='#111';cx.lineWidth=2*sc;cx.beginPath();cx.moveTo(L-4*sc,ey);cx.lineTo(L+4*sc,ey);cx.moveTo(Rr-4*sc,ey);cx.lineTo(Rr+4*sc,ey);cx.stroke();return}
 cx.fillStyle='#fff';cx.beginPath();cx.arc(L,ey,r,0,6.3);cx.arc(Rr,ey,r,0,6.3);cx.fill();
 const lk=a.atkT>0?-2.2:-1.4;cx.fillStyle='#111';cx.beginPath();cx.arc(L,ey+lk*sc,2.4*sc,0,6.3);cx.arc(Rr,ey+lk*sc,2.4*sc,0,6.3);cx.fill();
 if(a.atkT>0){cx.strokeStyle='#111';cx.lineWidth=2*sc;cx.beginPath();cx.moveTo(L-5*sc,ey-7*sc);cx.lineTo(L+4*sc,ey-4*sc);cx.moveTo(Rr+5*sc,ey-7*sc);cx.lineTo(Rr-4*sc,ey-4*sc);cx.stroke()}
 else if(hurt){cx.strokeStyle='#111';cx.lineWidth=1.8*sc;cx.beginPath();cx.moveTo(L-5*sc,ey-5*sc);cx.lineTo(L+4*sc,ey-7*sc);cx.moveTo(Rr+5*sc,ey-5*sc);cx.lineTo(Rr-4*sc,ey-7*sc);cx.stroke();cx.fillStyle='#8fd8ff';cx.beginPath();cx.ellipse(Rr+8*sc,ey-2*sc,1.8*sc,3*sc,0,0,6.3);cx.fill()}}
// ===== 戦場の見え方：一本道の全体が、いつも1画面に入る。奥（敵の陣）は小さく、手前（カイの陣）は大きい =====
const PA=.74,PI1=(1+PA)/2;
const V={yT:90,yB:400,z:52,g:52,kx:1,top:40,cz:1,F:0};
function viewSet(){const gm=!!(SHI&&B.gm),c=B.cam;V.top=gm?72:42;V.g=clamp(Math.min(W*.16,H*.108),40,104);V.z=clamp(Math.min(W*.225,H*.184),56,168);V.yT=V.top+14+V.g*1.16;V.yB=H-30;V.kx=(W*.5-V.z*.44)/MIDW;V.cz=c?c.z+(B.cpz||0):1;V.F=V.yT+(V.yB+30-V.yT)*(c?c.f:.5)}
const camY=y=>V.F+(y-V.F)*V.cz,camX=x=>W/2+(x-W/2)*V.cz;
const vOf=y=>(y-EBASE_Y)/(BASE_Y-EBASE_Y),zs=y=>PA+(1-PA)*clamp(vOf(y),0,1.06);
const sy=y=>{const v=vOf(y),q=v<0?PA*v:v>1?PI1+(v-1):PA*v+(1-PA)*v*v/2;return camY(V.yT+(V.yB-V.yT)*q/PI1)},zx=y=>(1+zs(y))/2,sx=(x,y)=>W/2+x*V.kx*V.cz*(y==null?.94:zx(y));
const inv=(px0,py0)=>{const px=W/2+(px0-W/2)/V.cz,py=V.F+(py0-V.F)/V.cz,q=(py-V.yT)/(V.yB-V.yT)*PI1,v=q<0?q/PA:(-PA+Math.sqrt(PA*PA+2*(1-PA)*q))/(1-PA),y=EBASE_Y+v*(BASE_Y-EBASE_Y);return [(px-W/2)/(V.kx*zx(y)),y]};
const NAZ={n_barmor:1.3,n_bgreat:1.22,n_bbeads:1.3,n_bboots:1.2,n_bfuda:1.25,n_bscythe:1.22,n_btwin:1.16,n_bspear:1.05,n_bokuto:1.12,n_katana:1.12,n_bhelm:1.18,n_x0:1.27,n_x1:1.27,n_x2:1.2,n_x3:1.25,n_x4:1.2,n_x5:1.27,n_x6:1.32,n_x7:1.31,t_bokuto:1.22,t_katana:1.28,t_bfuda:1.5,t_bhelm:1.34,t_bgreat:1.32,t_bspear:1.12,t_btwin:1.24,t_bscythe:1.3,t_barmor:1.38,t_bboots:1.3,t_bbeads:1.36,n_z0:1.25,n_z1:1.35,n_z2:1.25,n_z3:1.32,n_z4:1.3,n_z5:1.3,n_z6:1.32,n_z7:1.32,n_z8:1.3,n_z9:1.3,n_z10:1.35,n_z11:1.35,n_tkatana:1.36,n_tgreat:1.35,n_ttwin:1.18,n_tspear:1.25,n_tscythe:1.3,n_tfuda:1.28,n_thelm:1.28,n_tarmor:1.3,n_tboots:1.28,n_tcharm:1.25};
const yz=a=>{const v=YU.LIST[a.im]||1;return a.boss?178*v*.72:(a.side?82*(a.bigz||1):78)*v*.68},zOf=a=>(YU?yz(a):a.boss?178:a.side?84*(a.bigz||1):78*(a.na?NAZ[a.na]||1.18:1))/78*V.z*V.cz*zs(a.y);
// これから来る敵（T秒先まで）。上の帯と、門の光に使う
function coming(T){const L=[],s=B.s;s.w.forEach((w,i)=>{const st=B.wv[i],at=wo(w).at;if(at!=null&&st.t0==null)return;let t=Math.max(0,w[0]+(st.t0||0)-B.t)+Math.max(0,st.next),n=st.n,g=0;while(t<T&&!(w[3]&&n>=(heavyOK(s,w)?Math.ceil(w[3]/HV.e):w[3]))&&g++<40){L.push({t,i:w[1],o:wo(w),k:w[4]||''});n++;t+=w[2]*(heavyOK(s,w)?HV.e:1)*(B.bossOut?.7:1)*(w[4]||wo(w).big?1:pulse(s,B.t+t))}});if(B.fur&&B.fur.n<B.fur.N){const ws=s.w.filter(w=>w[4]==null&&!wo(w).big);for(let j=B.fur.n;j<B.fur.N&&ws.length;j++)L.push({t:B.fur.t+(j-B.fur.n)*.45,i:ws[j%ws.length][1],o:{},k:'rush'})}return L.sort((a,b)=>a.t-b.t)}
// 陣の絵（1度だけ描いて使い回す）
const GTE={};function gateC(en,dm){if(YU)return YU.gate(en,dm);const id=en+'_'+dm;if(GTE[id])return GTE[id];const c=document.createElement('canvas'),w=480,h=260;c.width=w;c.height=h;const x=c.getContext('2d'),C=en?{st:'#3a2f3a',wl:'#2b1220',wl2:'#451a2c',rf:'#7a1524',rf2:'#b8283a',tr:'#ffb03a',dr:'#080206'}:{st:'#5a6474',wl:'#efe8d6',wl2:'#cfc4a8',rf:'#1b3f86',rf2:'#3a6fd0',tr:'#ffd85a',dr:'#5a3518'};
 x.lineJoin='round';x.lineCap='round';const line=(w2,c2)=>{x.lineWidth=w2;x.strokeStyle=c2;x.stroke()};
 // 石垣
 x.fillStyle=C.st;x.beginPath();x.moveTo(8,h-4);x.lineTo(34,h-66);x.lineTo(w-34,h-66);x.lineTo(w-8,h-4);x.closePath();x.fill();line(5,'#0d0912');x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=3;for(let r=0;r<3;r++)for(let i=0;i<13;i++){x.strokeRect(26+i*34+(r%2)*14,h-62+r*20,32,18)}
 // やぐら（左右）と壁
 for(const [bx,bw,by,bh] of [[52,96,94,102],[w-148,96,94,102],[132,w-264,76,120]]){x.fillStyle=C.wl;x.beginPath();x.rect(bx,by,bw,bh);x.fill();line(5,'#0d0912');x.fillStyle=C.wl2;x.fillRect(bx+3,by+bh-24,bw-6,21)}
 const roof=(cx2,y,rw,rh)=>{x.beginPath();x.moveTo(cx2-rw/2-18,y-10);x.quadraticCurveTo(cx2-rw*.33,y-6,cx2-rw*.27,y-rh);x.lineTo(cx2+rw*.27,y-rh);x.quadraticCurveTo(cx2+rw*.33,y-6,cx2+rw/2+18,y-10);x.quadraticCurveTo(cx2,y+16,cx2-rw/2-18,y-10);x.closePath();const g=x.createLinearGradient(0,y-rh,0,y+8);g.addColorStop(0,C.rf2);g.addColorStop(1,C.rf);x.fillStyle=g;x.fill();line(5,'#0d0912');x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=3;for(let i=-4;i<=4;i++){x.beginPath();x.moveTo(cx2+i*rw*.055,y-rh+4);x.quadraticCurveTo(cx2+i*rw*.07,y-rh*.4,cx2+i*rw*.115,y);x.stroke()}x.fillStyle=C.tr;x.fillRect(cx2-rw*.27-6,y-rh-7,rw*.54+12,10)};
 roof(100,100,120,44);roof(w-100,100,120,44);roof(w/2,84,w-250,58);
 // 門
 x.fillStyle=C.dr;x.beginPath();x.moveTo(w/2-46,h-4);x.lineTo(w/2-46,h-96);x.quadraticCurveTo(w/2,h-136,w/2+46,h-96);x.lineTo(w/2+46,h-4);x.closePath();x.fill();line(7,en?'#0d0912':'#2a1808');line(3,C.tr);
 if(en){// 角と、光る目の窓
  x.fillStyle='#e8dcc8';for(const d of [-1,1]){x.beginPath();x.moveTo(w/2+d*72,26);x.quadraticCurveTo(w/2+d*118,18,w/2+d*112,-2+4);x.quadraticCurveTo(w/2+d*92,14,w/2+d*56,14);x.closePath();x.fill();line(4,'#0d0912');x.fillStyle='#ff4a2a';x.beginPath();x.moveTo(w/2+d*18,112);x.lineTo(w/2+d*62,98);x.lineTo(w/2+d*54,122);x.closePath();x.fill();line(3,'#0d0912');x.fillStyle='#ff4a2a';x.fillRect(w/2+d*140-12,122,24,26);x.fillStyle='#e8dcc8'}}
 else{x.fillStyle='#c0392b';x.beginPath();x.arc(w/2,104,17,0,6.3);x.fill();line(4,'#0d0912');x.fillStyle='#fff';x.font='900 22px '+FF;x.textAlign='center';x.fillText('改',w/2,112);for(const d of [-1,1]){x.fillStyle='#2a1a10';x.fillRect(w/2+d*140-14,124,28,28);x.strokeStyle='#8a6a40';x.lineWidth=3;x.strokeRect(w/2+d*140-14,124,28,28)}x.strokeStyle='#3a2010';x.lineWidth=4;for(let i=-1;i<=1;i++){x.beginPath();x.moveTo(w/2+i*23,h-8);x.lineTo(w/2+i*23,h-104);x.stroke()}}
 // ひび
 x.strokeStyle='#050208';x.lineWidth=5;for(let i=0;i<dm*3;i++){let px=70+(i*97)%340,py=88+(i*53)%60;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){px+=(j%2?-1:1)*(8+(i*7+j*5)%14);py+=14;x.lineTo(px,py)}x.stroke()}
 return GTE[id]=c}
function flame(x,y,s,t){for(const [k,c] of [[1,'#ff5a1a'],[.66,'#ffb02a'],[.34,'#fff2a0']]){const w=s*.42*k,h=s*k*(1+.16*Math.sin(t*11+x));cx.fillStyle=c;cx.beginPath();cx.moveTo(x,y);cx.bezierCurveTo(x-w*1.5,y,x-w*.9,y-h*.55,x+Math.sin(t*9+x)*w*.4,y-h);cx.bezierCurveTo(x+w*.9,y-h*.55,x+w*1.5,y,x,y);cx.fill()}}
const PUF={};function puf(col){if(PUF[col])return PUF[col];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba('+col+',.95)');g.addColorStop(.55,'rgba('+col+',.55)');g.addColorStop(1,'rgba('+col+',0)');x.fillStyle=g;x.fillRect(0,0,64,64);return PUF[col]=c}
const puff=(col,x,y,r,al)=>{cx.globalAlpha=al;cx.drawImage(puf(col),x-r,y-r,r*2,r*2);cx.globalAlpha=1};
const gateSt=b=>{const f=b.hp/b.max;return f<.25?3:f<.5?2:f<.8?1:0};
function gateDraw(y,en,b,now){const dm=gateSt(b),w=V.g*(en?2.7:3.9)*V.cz,h=w*260/480,x=W/2,gy=en?sy(y)+2:camY(H+V.g*.62),lose=!en&&B.state==='lose'&&B.hb.hp<=0,k=w/480;
 if(en&&B.state==='win'){const p=clamp((B.finT||0)/1.1,0,1);if(p<1){cx.save();cx.globalAlpha=1-p;cx.translate((R()-.5)*14*(1-p),p*h*.5);cx.drawImage(gateC(1,3),x-w/2,gy-h,w,h);cx.restore()}for(let i=0;i<9;i++){const a=i*.7,q=clamp((B.finT||0)*1.5-i*.05,0,1);if(q>0&&q<1){cx.fillStyle=['#ffb02a','#ff5a1a','#fff2a0'][i%3];cx.globalAlpha=1-q;cx.beginPath();cx.arc(x+Math.cos(a)*w*.42,gy-h*.45+Math.sin(a)*h*.4,q*V.g*.9,0,6.3);cx.fill();cx.globalAlpha=1}}return}
 // 両わきの石垣（道の横はばいっぱい）
 if(YU)YU.bush(cx,W,gy-h*(en?.3:.26),h*(en?.3:.26),en);else{const wh=h*(en?.3:.26),yy=gy-wh;cx.fillStyle=en?'#2a1c28':'#4a5464';cx.fillRect(0,yy,W,wh);cx.strokeStyle='rgba(0,0,0,.4)';cx.lineWidth=2;for(let r=0;r<2;r++)for(let i=-1;i<W/26+1;i++)cx.strokeRect(i*26+(r%2)*13,yy+wh*(.18+r*.41),26,wh*.41);cx.fillStyle=en?'#7a1524':'#2a5ab0';cx.fillRect(0,yy-wh*.16,W,wh*.32);cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(0,yy+wh*.14,W,2)}
 const img=gateC(en?1:0,lose?3:dm),d=lose?3:dm,ox=x-w/2+(b.sh>0?(R()-.5)*8:0),part=(sx0,sy0,sw,sh,r,dx,dy)=>{cx.save();cx.translate(ox+(sx0+sw/2)*k+dx*k,gy-h+(sy0+sh)*k+dy*k);cx.rotate(r);cx.drawImage(img,sx0,sy0,sw,sh,-sw/2*k,-sh*k,sw*k,sh*k);cx.restore()};
 // やぐらは、残り5割で左が、2割5分で右がかたむく
 if(d<2)cx.drawImage(img,ox,gy-h,w,h);else{part(120,0,240,196,d>2?.05:0,0,d>2?22:0);part(0,0,130,196,-.3,-6,26);part(350,0,130,196,d>2?.36:.03,d>2?8:0,d>2?30:4);part(0,192,480,68,0,0,0)}
 if(d)for(let i=0;i<d*2+1;i++){const q=(now*.35+i*.37)%1;puff(en?'60,20,40':'70,70,84',x+w*(-.36+((i*37)%10)/13)+Math.sin(now+i)*6,gy-h*.6-q*V.g*1.2,V.g*(.25+.5*q),.55*(1-q))}
 for(let i=0;i<(lose?6:[0,1,3,6][d]);i++)flame(x+w*[-.3,.27,-.08,.4,.08,-.42][i],gy-h*[.62,.56,.72,.3,.4,.3][i],V.g*[.42,.52,.45,.4,.55,.5][i],now+i);
 if(en){const L=B.state==='play'?coming(1.3):[];if(L.length){const q=1-L[0].t/1.3;puff(L[0].o.big?'255,70,40':'255,160,70',x,gy-h*.17,w*.17*(.7+.5*q),.95*q)}}}
// 陣の体力。敵の陣には、主や大将が出てくる所に印
function hpBar(y,b,en,now){const w=W*.66,h=13,x=(W-w)/2,f=clamp(b.hp/b.max,0,1);b.vf=b.vf==null?f:b.vf+(f-b.vf)*.06;cx.fillStyle=YU?YU.ink:'rgba(0,0,0,.78)';cx.fillRect(x-3,y-3,w+6,h+6);cx.fillStyle='#fff';cx.fillRect(x,y,w*Math.max(f,b.vf),h);const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,en?'#ff8a6a':f<.3?'#ffb03a':'#8fe0ff');g.addColorStop(1,en?'#c81e2a':f<.3?'#e0401a':'#2a7ad8');cx.fillStyle=g;cx.fillRect(x,y,w*f,h);
 if(en){for(const m of EBM){cx.fillStyle=f>m?'rgba(20,4,8,.6)':'rgba(255,255,255,.3)';cx.fillRect(x+w*m-1,y,2.5,h)}const M=[];if(B.s.bs!=null&&!B.bossOut)M.push([B.s.bt,bsIm(B.s)]);else if(B.s.bs!=null&&bsUp())M.push([BLK,bsIm(B.s)]);B.s.w.forEach((w2,i)=>{const o=wo(w2);if(o.at!=null&&B.wv[i].t0==null&&o.big)M.push([o.at,kbArt(B.s,o)||'e'+w2[1]])});if(!B.fur&&furyOK(B.s)){const w=capW();M.push([.5,w?'e'+w[1]:null])}for(const [q,k] of M){const mx=x+w*q;cx.fillStyle='#ffd85a';cx.fillRect(mx-1.5,y-4,3,h+8);cx.beginPath();cx.arc(mx,y+h/2,12+1.5*Math.sin(now*5),0,6.3);cx.fillStyle='#2a0a10';cx.fill();cx.lineWidth=2;cx.strokeStyle='#ffd85a';cx.stroke();if(k){const i=im(k);if(i.complete&&i.naturalWidth){const t=tim(k,'#ff6a4a/.62');cx.drawImage(t,mx-10,y+h/2-10,20,20)}}txt('！',mx+(k?11:0),y+h/2+(k?-5:5),'#ffd85a',k?11:15)}}
 txt((en?'敵の陣 ':'カイの陣 ')+Math.ceil(f*100)+'%',x+4,y+h-2,'#fff',12,'left')}
function txt(t,x,y,c,f,al){cx.font=`900 ${Math.round(f)}px ${FF}`;cx.textAlign=al||'center';cx.lineJoin='round';cx.lineWidth=Math.max(3,f*.24);cx.strokeStyle=INK;cx.strokeText(t,x,y);cx.fillStyle=c;cx.fillText(t,x,y);cx.textAlign='center'}
const fitF=(t,w,f)=>{cx.font=`900 ${f}px ${FF}`;const q=cx.measureText(t).width;return q>w?Math.max(9,f*w/q):f};
// 画面だけの時計（止め・ゆれ・カイの動き）
function viewTick(dt){if(B.shake>0)B.shake=Math.max(0,B.shake-dt*28);if(B.quake>0){B.shake=Math.max(B.shake||0,10);B.quake=0}if(B.kai){B.kai.t+=dt;if(B.kai.t>B.kai.d+.42)B.kai=null}if(B.tsp&&B.tsp.length){for(const f of B.tsp)f.t+=dt;B.tsp=B.tsp.filter(f=>f.t<f.d)}if(B.cut){B.cut.t+=dt;if(B.cut.t>B.cut.d)B.cut=null}if(B.awf){B.awf.t+=dt;if(B.awf.t>B.awf.d)B.awf=null}if(B.al){if(B.al.big){B.fx=B.fx.filter(f=>f.k!=='cn');B.cut=null}B.al.d-=dt;if(B.al.d<=0)B.al=null}if(B.say){B.say.d-=dt;if(B.say.d<=0)B.say=null}for(const b of [B.hb,B.eb])if(b.sh>0)b.sh-=dt;if(B.state!=='play')B.finT=(B.finT||0)+dt;
 const fu=frontY(0),fe=frontY(1),w=B.state==='win'?EBASE_Y+20:fu!=null&&fe!=null?(fu+fe)/2:fe!=null?fe+60:fu!=null?fu-60:B.fl==null?LANE*.5:B.fl;B.fl=B.fl==null?w:B.fl+(clamp(w,EBASE_Y+20,BASE_Y-20)-B.fl)*Math.min(1,dt*3);
 // 前線の速さ（−＝押している、＋＝押されている）と、カメラ
 {const v=B.flp==null||dt<=0?0:(B.fl-B.flp)/dt;B.flp=B.fl;B.fv=(B.fv||0)+(clamp(v,-160,160)-(B.fv||0))*Math.min(1,dt*1.6);const c=B.cam=B.cam||{z:1,f:.5},pl=B.state==='play',sg=pl&&B.u.some(u=>!u.dead&&u.eg&&u.y<EBASE_Y+u.rng+40),d=pl?B.dng||0:0,big=pl&&B.e.some(e=>!e.dead&&(e.boss||e.mid)&&windOf(e));const z=d>.35?1+.1*d:sg?1.07:big?1.04:1,f=d>.35?1:sg?0:c.z<1.012?.5:c.f;c.z+=(z-c.z)*Math.min(1,dt*2.6);c.f+=(f-c.f)*Math.min(1,dt*(c.z<1.012?9:2.6));if(B.cpz>0)B.cpz=Math.max(0,B.cpz-dt*.22);if(pl&&!B.s.dojo)frontCry(dt);
  for(const [b,en] of [[B.hb,0],[B.eb,1]]){const g=gateSt(b);if(b.gs==null)b.gs=g;if(g!==b.gs){if(g>b.gs&&pl){B.shake=Math.max(B.shake||0,14);snd('boom');const y=en?EBASE_Y+10:BASE_Y-20;for(let i=0;i<3;i++)B.fx.push({k:'wz',e:'dst',x:(i-1)*70,y,x2:(i-1)*70,y2:y,s:1.5,c:en?'#8a6a80':'#d8c8b0',t:-i*.09,d:.7,fc:1});B.fx.push({k:'wz',e:'cnf',x:0,y,x2:0,y2:y,s:YU?1.4:2,c:en?(YU?'#f4b0c0':'#7a1524'):(YU?'#b4dcff':'#3a6fd0'),n:18,sh:'t',t:0,d:.9,fc:1});if(!B.al&&g>1)B.call={t:en?['','','敵のやぐらが くずれた！','敵の陣が もえている！'][g]:['','','やぐらが くずれた！ 敵がひるんだ','陣が もえている！'][g],d:1.4}}b.gs=g}}}
 const nr=fe==null?0:clamp((fe-(BASE_Y-400))/280,0,1);B.dng=(B.dng||0)+(nr-(B.dng||0))*Math.min(1,dt*4);
 if(B.state==='play'){B.ncd=(B.ncd||0)-dt;if(nr>.8&&B.ncd<=0&&B.t>5){B.ncd=16;if(!B.al)B.call={t:'敵が、目の前だ！',d:1.3};snd('heart')}if(B.hb.hp<B.hb.max*.3){B.htT=(B.htT||0)-dt;if(B.htT<=0){B.htT=.9;snd('heart')}}}}
// 前線が大きく動いたら、ひとこと。押されたあとに押し返したときが、いちばんうれしい
function frontCry(dt){B.fcT=(B.fcT||0)+dt;if(B.dng>.45)B.wasD=B.t;if(B.fcT<.5)return;B.fcT=0;const H=B.fcH=B.fcH||[];H.push(B.fl);if(H.length>9)H.shift();if(H.length<7||B.t-(B.fcC||-9)<14||B.al||B.call||!B.u.length||!B.e.length)return;const d=H[H.length-1]-H[0],q=LANE*.13;if(d<-q&&B.u.some(u=>u.eg)){B.fcC=B.t;const back=B.wasD!=null&&B.t-B.wasD<11;B.call={t:back?'押し返した！':'押してる！',d:1.1};if(back){B.cpz=.05;snd('push')}}else if(d>q&&B.fl>LANE*.68){B.fcC=B.t;B.call={t:'押しこまれてる！',d:1.1};snd('heart')}}
// はじめて大技が来たときだけ、時間をゆっくりにして「斬れば止まる」を教える
const haltNow=()=>!B.auto&&!(G.tip||{}).hl&&B.sl>=1&&(B.les||0)<=7?B.e.find(e=>windOf(e)):null;
// 合わせ技の手ほどき：仲間が2体以上、敵の近くで「技」の印を出している時（はじめてなぞるまで。1戦に8秒まで）
const awNow=()=>{if(B.auto||B.sid<1||B.noaw||(G.tip||{}).aw||!(G.tip||{}).sl||B.sl<1||B.al||(B.aws||0)>8||B.t<4||haltNow())return null;const f=B.u.filter(awRd).sort((a,b)=>a.y-b.y).slice(0,4),e=frontY(1);if(f.length<2||e==null||f[0].y-e>170||f[0].y-e<-60)return null;
 // 線は「うしろの仲間 → 前の仲間 → 敵のほう」。2人とも通る組だけ
 const a=f[0];for(const b of f.slice(1)){const d=b.y-a.y;if(d<18||d>210)continue;const k=1+Math.min(1.2,70/d),q=[b.x,b.y+14,clamp(b.x+(a.x-b.x)*k,-SLE,SLE),b.y+(a.y-b.y)*k];if(onLine(B.u,...q,42*AWW).filter(awRd).length>1)return {q,f:[a,b]}}return null};
const slowK=()=>{if(B.al&&B.al.big&&!B.auto)return .15;if(haltNow()){B.les=(B.les||0)+1/60;B.call=null;return .16}if(awNow()){B.aws=(B.aws||0)+1/60;B.awl=1;B.call=null;return .16}return 1};
// 地面：画面の横いっぱいの道。敵の側は赤く、カイの側は青い。さかい目が前線
const MIDP=MIDW+46;let DLT=0;
function strip(x0,x1,c){cx.fillStyle=c;cx.beginPath();const n=6;for(let i=0;i<=n;i++){const y=EBASE_Y+(BASE_Y+50-EBASE_Y)*i/n;cx.lineTo(sx(x0,y),sy(y))}for(let i=n;i>=0;i--){const y=EBASE_Y+(BASE_Y+50-EBASE_Y)*i/n;cx.lineTo(sx(x1,y),sy(y))}cx.closePath();cx.fill()}
function groundDraw(now){const fl=B.fl==null?LANE/2:B.fl,fy=sy(fl),fv=B.fv||0,play=B.state==='play';
 strip(-MIDP,MIDP,YU?'rgba(255,240,212,.62)':'rgba(232,198,140,.44)');strip(-MIDP+22,MIDP-22,YU?'rgba(255,252,240,.4)':'rgba(255,232,184,.2)');
 // 攻めどき：道が金色に流れる
 if(play&&B.rush>0){const al=clamp(B.rush,0,1);cx.globalAlpha=al*.5;strip(-MIDP,MIDP,'#ffc83a');cx.globalAlpha=1;const n=9;for(let i=0;i<n;i++){const q=1-((now*1.5+i/n)%1),y=EBASE_Y+(BASE_Y-EBASE_Y)*q,x=sx((((i*7)%n)/(n-1)-.5)*MIDP*1.7,y),h=V.z*V.cz*zs(y)*.9;cx.strokeStyle=`rgba(255,250,210,${.75*al})`;cx.lineWidth=4;cx.lineCap='round';cx.beginPath();cx.moveTo(x,sy(y));cx.lineTo(x,sy(y)+h);cx.stroke()}cx.lineCap='butt'}
 // さく
 for(let y=EBASE_Y+30;y<BASE_Y+20;y+=62)for(const d of [-1,1]){const x=sx(d*(MIDP+8),y),yy=sy(y),q=V.z*V.cz*zs(y);cx.fillStyle=YU?'#b98a6a':'#2a1a12';cx.fillRect(x-q*.045,yy-q*.24,q*.09,q*.27);cx.fillStyle=YU?'#fffaf0':'#8a5f38';cx.fillRect(x-q*.03,yy-q*.23,q*.06,q*.24)}
 // 上は敵の赤、下はカイの青。さかい目が前線
 {const y=clamp(fy,V.top,H),g=cx.createLinearGradient(0,V.top,0,y+1);if(YU){g.addColorStop(0,'rgba(255,150,180,.12)');g.addColorStop(1,'rgba(255,110,130,.42)')}else{g.addColorStop(0,'rgba(120,10,24,.3)');g.addColorStop(.7,'rgba(170,20,34,.24)');g.addColorStop(1,'rgba(225,40,44,.4)');}cx.fillStyle=g;cx.fillRect(0,V.top,W,Math.max(0,y-V.top));const b=cx.createLinearGradient(0,y,0,H);if(YU){b.addColorStop(0,'rgba(90,180,255,.42)');b.addColorStop(1,'rgba(120,200,255,.14)')}else{b.addColorStop(0,'rgba(40,130,255,.42)');b.addColorStop(.3,'rgba(30,100,220,.24)');b.addColorStop(1,'rgba(20,70,170,.2)');}cx.fillStyle=b;cx.fillRect(0,y,W,H-y);cx.fillStyle='rgba(255,244,214,.55)';cx.fillRect(0,y-1.5,W,3)}
 // 押している・押されている：道の上を、大きな矢じりが前線の動くほうへ流れる
 if(play&&Math.abs(fv)>13){const up=fv<0,al=clamp((Math.abs(fv)-13)/30,0,1)*.6;cx.lineCap='round';cx.lineJoin='round';for(let i=0;i<4;i++){const q=(now*.9+i/4)%1,y=fy+(up?1:-1)*V.z*(1.9-3*q),w=W*.3,h=V.z*.3;cx.globalAlpha=al*Math.sin(Math.PI*q);cx.lineWidth=V.z*.13;cx.strokeStyle=up?'#7fe0ff':YU?'#ff9a9a':'#ff5a4a';cx.beginPath();cx.moveTo(W/2-w,y+(up?h:-h));cx.lineTo(W/2,y+(up?-h:h));cx.lineTo(W/2+w,y+(up?h:-h));cx.stroke()}cx.globalAlpha=1;cx.lineCap='butt'}
 // 旗：カイの軍がどこまで来たか（前線の両はしに立つ）
 for(const d of [-1,1]){const x=W/2+d*(W/2-5),y=fy+V.z*.1,h=V.z*.8,c=d<0?'#2f7de0':'#d8283a',w=V.z*.46,wv=Math.sin(now*6+d)*3,e=-d;cx.strokeStyle='#1a100c';cx.lineWidth=4;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y-h);cx.stroke();cx.fillStyle=c;cx.beginPath();cx.moveTo(x,y-h);cx.quadraticCurveTo(x+e*w*.5,y-h+wv,x+e*w,y-h+3);cx.lineTo(x+e*w*.8,y-h*.72);cx.lineTo(x+e*w,y-h*.46);cx.quadraticCurveTo(x+e*w*.5,y-h*.5+wv,x,y-h*.5);cx.closePath();cx.fill();cx.strokeStyle='rgba(0,0,0,.6)';cx.lineWidth=1.5;cx.stroke();cx.fillStyle='#fff';cx.font='900 '+Math.round(V.z*(d<0?.18:.24))+'px '+FF;cx.textAlign='center';cx.fillText(d<0?'カイ':'敵',x+e*w*.42,y-h*.63)}
 // ぶつかり合い：土けむりと火花
 const nu=B.u.filter(a=>a.eg&&!a.dead).length,ne=B.e.filter(a=>a.eg&&!a.dead).length,m=Math.min(nu,ne);if(play&&m){const n=Math.min(9,3+m);for(let i=0;i<n;i++){const q=(now*.9+i*.31)%1,x=W/2+(((i*61)%19)/19-.5)*V.kx*MIDW*1.9*zs(fl);puff('232,210,176',x+Math.sin(now*2+i)*6,fy-q*V.z*.35,V.z*(.24+.34*q),.5*(1-q))}}}
function clashDraw(now){if(B.state!=='play')return;const nu=B.u.filter(a=>a.eg&&!a.dead).length,ne=B.e.filter(a=>a.eg&&!a.dead).length,m=Math.min(nu,ne);if(!m)return;const fl=B.fl==null?LANE/2:B.fl,fy=sy(fl);cx.lineCap='round';for(let i=0;i<Math.min(8,2+m);i++){const t=now*2.6+i*.37,q=t%1,sd=Math.floor(t)*7+i*13,a=((sd*37)%100)/100*6.28,x=W/2+(((sd*53)%100)/100-.5)*V.kx*MIDW*1.6,r0=V.z*(.1+.5*q);cx.globalAlpha=1-q;cx.strokeStyle=i%2?'#ffe9a0':'#fff';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(x+Math.cos(a)*r0,fy-V.z*.3+Math.sin(a)*r0);cx.lineTo(x+Math.cos(a)*(r0+V.z*.16),fy-V.z*.3+Math.sin(a)*(r0+V.z*.16));cx.stroke()}cx.globalAlpha=1;cx.lineCap='butt'}
// いまの体の形（振りかぶり・当たり・もどり）
const POS0={fw:0,up:0,r:0,sx:1,sy:1,al:1,gh:0};
function poseOf(a,now,lag=0){if(!WZA||a.stun>0||a.frz>0||B.state==='win')return POS0;if(a.atkT>0&&a.post>0){const h=1-a.atkT/a.post-lag;return h<0?null:WZA.pose(WZA.mvOf(a,a.sg),Math.min(1,h),now)}if(lag)return null;if(a.eg&&a.at>0&&a.at<a.pre)return WZA.pose(WZA.mvOf(a,sgOf(a)),-a.at/a.pre,now);return POS0}
// 攻撃の瞬間の絵（a_キー）が届いていれば、当たった時だけ切りかえる
const atkIm=a=>a.side===0&&a.k&&(a.im==='n_'+a.k||a.im==='t_'+a.k&&WZA&&WZA.TR[a.k])&&!a.mirr&&a.post>0&&a.atkT>a.post*.35&&(window.ART2||{})['a_'+a.k]?'a_'+a.k:a.im;
// 同じ所に重なった仲間は、うしろへ少しずつずらして見せる（見た目だけ。強さは変わらない）
function lineUp(){const P=[];for(const u of B.u.slice().sort((a,b)=>b.eg-a.eg||a.y-b.y)){u.vqt=0;if(u.dead)continue;let n=0;for(const q of P)if(Math.abs(q.x-u.x)<42&&Math.abs(q.y-u.y)<34)n++;u.vqt=Math.min(3,n)*.36;P.push(u)}}
// カイ：ふだんは陣のやぐらの上（仲間に隠れないよう、いつも手前に描く）。一閃・奥義の間は戦場にいる
function kaiStand(now){const busy=B.kai||B.fx.some(f=>f.k==='cn');{const f=B.state==='win'?5:B.state==='lose'?3:B.cnFlash>0?4:B.hb.hp<B.hb.max*.3?(Math.floor(now*3)%2?1:2):0,k=im('h'+f);if(!busy&&k.complete&&k.naturalWidth){const z=V.g*1.5*V.cz,w=z*k.naturalWidth/k.naturalHeight;const X=W/2-w/2,Y=camY(H+V.g*.62)-V.g*V.cz*(3.9*260/480-.42)-z+(B.state==='win'?-Math.abs(Math.sin(now*8))*14:Math.sin(now*3)*1.5),o=tim('h'+f,'line');for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]])cx.drawImage(o,X+a,Y+b,w,z);cx.drawImage(k,X,Y,w,z);if(B.state==='play')txt('カイ',W/2,Y-3,'#9fe4ff',12)}}}
function draw(){if(!B)return;cx.setTransform(DPR,0,0,DPR,0,0);viewSet();const now=performance.now()/1000,S=V.z/78;
 cx.fillStyle='#0b0811';cx.fillRect(0,0,W,H);cx.save();if(B.shake>0){const q=B.shake*(window.KG&&KG.calm()?.25:1);cx.translate((Math.random()-.5)*q,(Math.random()-.5)*q)};
 // 地面：背景と道。前線から上は敵の色、下はカイの色
 const bg=im('g'+B.s.a);if(bg.complete&&bg.naturalWidth){const q=Math.max((W+16)/bg.naturalWidth,(H+16)/bg.naturalHeight)*V.cz,bw=bg.naturalWidth*q,bh=bg.naturalHeight*q;cx.drawImage(bg,(W-bw)/2,Math.min(0,camY((H-bh/V.cz)/2)),bw,bh)}
 groundDraw(now);
 const SQ=SHI&&(B.gm||B.s.kt||B.e.some(e=>e.wz||e.vul>0))?{X:sx,ty:sy,sc:S*.9,sy:(V.yB-V.yT)/(BASE_Y-EBASE_Y),W,H,now,z:zOf,txt:(t,x,y,c,f)=>txt(t,x,y,c,f+3)}:null;if(SQ&&B.gm)SHI.draw(cx,SQ);
 gateDraw(EBASE_Y,1,B.eb,now);gateDraw(BASE_Y,0,B.hb,now);
 // うしろからの奇襲は、出る場所が先に光る
 if(B.state==='play')for(const c of coming(2.6))if(c.k==='amb'){const y=USP-330,q=.5+.5*Math.sin(now*16);cx.strokeStyle=`rgba(200,120,255,${.4+.5*q})`;cx.lineWidth=4;cx.beginPath();cx.ellipse(W/2,sy(y),V.z*1.7,V.z*.42,0,0,6.3);cx.stroke();txt('うしろから来る！',W/2,sy(y)+5,'#e0b0ff',15);break}
 // 仲間と敵
 const SGP=a=>a.side===0&&a.eg&&(a.sg&&a.atkT>0||a.at>0&&a.at<a.pre&&sgOf(a))?1:0,L=[...B.e,...B.u].sort((a,b)=>SGP(a)-SGP(b)||a.y-b.y),TG=[];lineUp();
 const vd=clamp(now-DLT,0,.1);DLT=now;
 const AWS=drag&&drag.p&&drag.p.length>1&&B.sl>=1&&B.state==='play'?new Set(onLine(B.u,...inv(...drag.p[0]),...inv(...drag.p[drag.p.length-1]),42*AWW).filter(awRd)):null;
 for(const a of L){if(a.ball){SHI.SK.yuki.body(a,cx,SQ);continue}const AI=atkIm(a),img=a.fl>0?tim(AI,'white'):a.frz>0?tim(AI,'ice'):a.mirr?tim(AI,'inv'):a.tint?tim(AI,a.tint):im(AI),bz=a.bt<.22?.35+.65*a.bt/.22:1,z=zOf(a)*bz,sc=z/78,wd=windOf(a);
  if(!(a.vy>0)||Math.abs(a.vy-a.y)>420)a.vy=a.y;a.vy+=(a.y-a.vy)*Math.min(1,vd*13);a.vq=(a.vq||0)+((a.vqt||0)-(a.vq||0))*Math.min(1,vd*6);const gx=sx(a.x,a.vy),gy=sy(a.vy)+a.vq*V.z,f1=a.side?1:-1,P0=poseOf(a,now),P=AI!==a.im?Object.assign({},P0,{r:Math.abs(P0.r)>1?0:P0.r*.3,sx:1+(P0.sx-1)*.5,sy:1+(P0.sy-1)*.5}):P0,idle=P===POS0,kn=a.stun>0&&a.stun<.56&&!a.mid&&!a.boss?1-a.stun/.56:0;
  const wk=idle&&a.stun<=0&&a.frz<=0,hop=!wk?0:B.state==='win'?Math.abs(Math.sin(now*14+a.x))*20*S:a.eg?0:Math.abs(Math.sin(now*(a.side?7:9)+a.hx))*(a.side?5:8)*S,brt=wk&&a.eg?Math.sin(now*6+a.hx)*.035:0,hq=a.hr>0&&a.fl>0?a.hr/.18:0;
  let ux=0,uy=f1;if(a.rng<=150&&a.tx!=null&&!idle){const dx=sx(a.tx,a.ty)-gx,dy=sy(a.ty)-gy,l=Math.hypot(dx,dy);if(l>10){ux=dx/l;uy=dy/l}}
  const at=(P,q)=>[gx+P.fw*z*ux*.95+(wd?Math.sin(now*50)*2.2:0)+(hq?Math.sin(now*70)*3*hq:0),gy+P.fw*z*uy*.62-P.up*z*.85-hop-(kn?Math.sin(Math.PI*kn)*z*.55:0)-f1*hq*3],[x,y]=at(P);a.dx=x;a.dy=y;
  cx.fillStyle=YU?'rgba(110,70,60,.26)':'rgba(0,0,0,.4)';cx.beginPath();cx.ellipse(gx+(x-gx)*.8,gy+z*.04,z*.32*(1-.25*Math.min(1,P.up)),z*.085,0,0,6.3);cx.fill();
  if(a.tf){cx.strokeStyle='rgba(255,216,90,'+(.55+.35*Math.sin(now*4+a.x))+')';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(gx,gy+z*.04,z*.42,z*.12,0,0,6.3);cx.stroke();cx.fillStyle='rgba(255,226,120,.22)';cx.beginPath();cx.arc(x,y-z*.42,z*.44,0,6.3);cx.fill()}
  // とっておきの前ぶれ：金の光が集まる
  if(B.state==='play'&&a.side===0&&a.eg&&a.at>0&&a.at<a.pre&&!(a.atkT>0)&&sgOf(a)&&!a.bone){const q=1-a.at/a.pre;cx.strokeStyle='rgba(255,226,110,'+(.3+.6*q)+')';cx.lineWidth=3+3*q;cx.beginPath();cx.arc(x,y-z*.42,z*(1.05-.55*q),0,6.3);cx.stroke();cx.fillStyle='rgba(255,226,110,'+.35*q+')';cx.beginPath();cx.arc(x,y-z*.42,z*.5,0,6.3);cx.fill()}
  const ready=img.complete&&nW(img),w=ready?z*nW(img)/nH(img):0,AT=AI!==a.im&&WZA?WZA.AT[a.k]:null,lf=a.side===0&&a.na&&!a.mirr&&(AT||a.eg||!idle)&&a.tx!=null&&a.tx<a.x-20?-1:1,body=(P,x,y,al)=>{cx.save();cx.globalAlpha=al;cx.translate(x,y+z*.08);const q=wd?1+.1*(1-wd.l/wd.T):1;const pn=!YU||!wk?0:a.eg?brt*1.6:(.5-Math.min(1,hop/(8*S||1)))*.2;cx.scale((a.side&&!a.mirr?-1:1)*P.sx*q*(1+.16*hq+pn),P.sy*q*(1+brt-.14*hq-pn));cx.translate(0,-z*.5);let r=P.r-.22*hq;if(kn)r-=(1-kn)*4.6;else if(wd)r-=.3*(1-wd.l/wd.T);if(lf<0)cx.scale(-1,1);if(AT&&ready){const q=z*AT[0]*(a.im[0]==='t'?WZA.TR[a.k]:1),k=q*nW(img)/nH(img);cx.rotate(r-AT[3]);cx.drawImage(img,-k*AT[1],z*(.5-AT[2])-q,k,q)}else if(r)cx.rotate(r);if(AT&&ready);else if(ready)cx.drawImage(img,-w/2,-z/2,w,z);else{cx.fillStyle=a.side?'#f66':'#6cf';cx.beginPath();cx.arc(0,0,z*.25,0,6.3);cx.fill()}if(al>.5&&(a.side===0||a.mirr)&&!(a.na||a.nf))face(a,0,-z*.1,sc,now);cx.restore()};
  const al=P.al*(a.shadow?.6:1);if(P.gh&&!(L.length>44))for(const i of [2,1]){const Q=poseOf(a,now,i*.075);if(Q){const [bx,by]=at(Q);body(Q,bx,by,.2/i+.08)}}
  if(AWS&&AWS.has(a)){const c=ROL[rolOf(a.k)].c;cx.fillStyle=c;cx.globalAlpha=.4+.2*Math.sin(now*20);cx.beginPath();cx.arc(gx,gy-z*.42,z*.62,0,6.3);cx.fill();cx.globalAlpha=1;cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(gx,gy-z*.42,z*.62,0,6.3);cx.stroke()}
  body(P,x,y,al);
  if(a.side===0&&B.state==='play'&&awRd(a)&&!(a.atkT>0)){const c=ROL[rolOf(a.k)].c,r=AWS&&AWS.has(a)?11:8,hy=y-z*(a.na?.98:.9);cx.fillStyle=YU?'#5a3a2e':'#14060f';cx.beginPath();cx.arc(x,hy,r+1.5,0,6.3);cx.fill();cx.fillStyle=c;cx.beginPath();cx.arc(x,hy,r,0,6.3);cx.fill();cx.fillStyle='#14060f';cx.font=`900 ${Math.round(r*1.35)}px ${FF}`;cx.textAlign='center';cx.fillText('技',x,hy+r*.48)}
  if(a.stun>.1&&!kn)for(let i=0;i<3;i++)txt('★',x+Math.cos(now*6+i*2.1)*z*.32,y-z*.9+Math.sin(now*6+i*2.1)*z*.07,'#ffe45e',z*.13+5);
  const tag=a.pr?(a.hard?'極':'')+PRN[a.pr]+(a.sh>0&&!a.hard?'殻':''):a.fly?'空':'';if(tag&&a.side){const c=a.pr?PRC[a.pr]:PRC.hi,lx=x-z*.3,ly=y-z*.86;if(!TG.some(q=>q[2]===tag&&Math.abs(q[0]-lx)<30&&Math.abs(q[1]-ly)<30)){TG.push([lx,ly,tag]);cx.font='900 12px '+FF;const tw=cx.measureText(tag).width+7;cx.fillStyle=YU?c:'rgba(0,0,0,.8)';if(YU&&cx.roundRect){cx.beginPath();cx.roundRect(lx-tw/2-1,ly-12,tw+2,17,8);cx.fill()}else cx.fillRect(lx-tw/2,ly-11,tw,15);if(a.hard){cx.strokeStyle=c;cx.lineWidth=2;cx.strokeRect(lx-tw/2,ly-12,tw,17)}cx.fillStyle=YU?'#fff':c;cx.textAlign='center';cx.fillText(tag,lx,ly+1)}}
  const f=a.hp/a.max,big=a.mid||a.boss;if(f<1||big){const w=big?z*.9:z*.5,h2=big?7:4;cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(gx-w/2-1,gy+4,w+2,h2+2);cx.fillStyle=a.side?big?'#ff8a3a':'#ff5a5a':'#5aff8a';cx.fillRect(gx-w/2,gy+5,w*Math.max(0,f),h2)}}
 clashDraw(now);kaiStand(now);
 if(SQ)SHI.over(cx,SQ);
 // 大技をためている強敵：赤い光と、残り時間の輪。この間に一閃で斬ると止まる
 if(B.state==='play')for(const e of B.e){const w=windOf(e);if(!w)continue;const z=zOf(e),x=e.dx==null?sx(e.x,e.y):e.dx,y=(e.dy==null?sy(e.y):e.dy)-z*.45,r=Math.max(34,z*.58),q=clamp(w.l/w.T,0,1),bl=.5+.5*Math.sin(now*(q<.35?22:12));cx.fillStyle=`rgba(255,40,30,${.14+.16*bl})`;cx.beginPath();cx.arc(x,y,r,0,6.3);cx.fill();cx.lineWidth=9;cx.strokeStyle='rgba(20,4,10,.7)';cx.beginPath();cx.arc(x,y,r,0,6.3);cx.stroke();cx.lineWidth=6;cx.strokeStyle=q<.35?'#ff4a3a':'#ffb02a';cx.beginPath();cx.arc(x,y,r,-1.57,-1.57+6.28*q);cx.stroke();if((G.tip||{}).hl)txt(B.sl>=1?'斬って止めろ！':'大技が来る！',clamp(x,80,W-80),y-r-8<72?y+r+22:y-r-8,B.sl>=1?'#ffe45e':'#ff9a7a',17+2*bl)}
 fxDraw(now,S);
 cx.restore();
 // 危ないとき：画面のふちが赤くなる
 {const lo=B.state==='play'&&B.hb.hp<B.hb.max*.3,low=lo&&((B.dng||0)>.12||B.hbHit>0),q=Math.max((B.dng||0)*.55,low?.75:lo?.3:0)*(YU?.7:1)*(.72+.28*Math.sin(now*(low?9:6)));if(q>.02){const g=cx.createLinearGradient(0,H,0,H-150);g.addColorStop(0,`rgba(${YU?'255,100,120':'255,20,30'},${q})`);g.addColorStop(1,`rgba(${YU?'255,100,120':'255,20,30'},0)`);cx.fillStyle=g;cx.fillRect(0,H-150,W,150);if(low)for(const d of [0,1]){const g2=cx.createLinearGradient(d?W:0,0,d?W-46:46,0);g2.addColorStop(0,`rgba(${YU?'255,100,120':'255,20,30'},${q*.8})`);g2.addColorStop(1,`rgba(${YU?'255,100,120':'255,20,30'},0)`);cx.fillStyle=g2;cx.fillRect(d?W-46:0,0,46,H)}}}
 hudDraw(now)}
// 奥義：戦場が暗くなり、カイが前へ飛び出して、一本道をまるごと斬り上げる
function cnDraw(f,p){const c=f.c||['#ffe45e','#ff8a1e'],y0=sy(BASE_Y)-V.z*.4,y1=V.yT+V.z*.5,A=.26,q=clamp((p-A)/.5,0,1),fd=clamp((1-p)/.22,0,1),yy=y0+(y1-y0)*(1-Math.pow(1-q,2));
 cx.fillStyle=`rgba(6,3,18,${.62*Math.min(1,p/.08)*fd})`;cx.fillRect(0,V.top,W,H-V.top);
 if(p<A){const k=p/A;cx.lineCap='round';for(let i=0;i<16;i++){const a=i/16*6.28+p*5,r=V.z*(2.6-2.1*((k+i*.13)%1));cx.globalAlpha=k;cx.strokeStyle=i%2?c[0]:'#fff';cx.lineWidth=3;cx.beginPath();cx.moveTo(W/2+Math.cos(a)*r,y0-V.z*.6+Math.sin(a)*r);cx.lineTo(W/2+Math.cos(a)*r*.78,y0-V.z*.6+Math.sin(a)*r*.78);cx.stroke()}cx.lineCap='butt'}
 else{const w=W*.62*(.75+.25*q),h=V.z*1.25;for(const [k,col,al] of [[1.25,c[1],.45],[1,c[0],.95],[.62,'#fff',1]]){cx.globalAlpha=al*fd;cx.fillStyle=col;cx.beginPath();cx.moveTo(W/2-w,yy+h*.75);cx.quadraticCurveTo(W/2,yy-h*1.25*k,W/2+w,yy+h*.75);cx.quadraticCurveTo(W/2,yy+h*(.35-.35*k),W/2-w,yy+h*.75);cx.fill()}
  cx.globalAlpha=.5*fd;for(let i=0;i<9;i++){const x=W*((i*.37+.09)%1);cx.fillStyle=i%2?c[0]:'#fff';cx.fillRect(x,yy+h*.6,2.5,(y0-yy)*(.35+.6*((i*.61)%1)))}}
 cx.globalAlpha=1;const i=im(p<A?'h4':'h3');if(i.complete&&i.naturalWidth){const z=V.z*(p<A?2+.8*p/A:2.5-.5*q),w=z*i.naturalWidth/i.naturalHeight,y=p<A?y0-V.z*.9*Math.sin(p/A*1.57):Math.min(y0,yy+V.z*1.2);for(let g=p<A?0:2;g>=0;g--){cx.globalAlpha=(g?.3:1)*fd;cx.save();cx.translate(W/2,y+g*V.z*.42);if(p>=A)cx.rotate(-.5);cx.drawImage(i,-w/2,-z*.55,w,z);cx.restore()}}
 if(p>=A&&p<A+.09){cx.globalAlpha=.65*(1-(p-A)/.09);cx.fillStyle='#fff';cx.fillRect(0,0,W,H)}cx.globalAlpha=1}
// ===== 効き目の絵 =====
function fxDraw(now,S){const WQ={X:sx,Y:sy,Z:y=>V.z*V.cz*zs(y),W,H,now};for(const f of B.fx){if(f.k==='wz'){WZA.drawFx(cx,f,WQ);continue}const p=f.t/f.d,x=sx(f.x||0,f.y||0),y=sy(f.y||0),s=S*zs(f.y||0);cx.globalAlpha=1;
  if(f.k==='die'){const i=f.tn?tim(f.im,f.tn):im(f.im);if(i.complete&&nW(i)){const z=f.z*(1-.35*p),w=z*nW(i)/nH(i);cx.save();cx.globalAlpha=1-p*p;cx.translate(x+f.vx*p,y-z*.4-150*p*S+90*p*p*S);cx.rotate(f.vx*.05*p);cx.scale(-1,1);cx.drawImage(i,-w/2,-z/2,w,z);cx.restore()}}
  else if(f.k==='slash'){cx.strokeStyle=f.c==='#ff6a6a'?'#ff8a7a':'#fff';cx.globalAlpha=1-p;cx.lineWidth=5*s;cx.beginPath();if(f.c==='#ff6a6a')cx.arc(x,y-6*s,30*s,.5+p,2.6+p);else cx.arc(x,y-34*s,34*s,-2.6+p,-.5+p);cx.stroke()}
  else if(f.k==='shot'){const y2=sy(f.y2)-20*S,x2=sx(f.x*.3,f.y2),q=Math.min(1,p*1.6),q0=Math.max(0,q-.35);cx.strokeStyle=f.c;cx.lineWidth=4;cx.lineCap='round';cx.beginPath();cx.moveTo(x+(x2-x)*q0,y-24*s+(y2-y+24*s)*q0);cx.lineTo(x+(x2-x)*q,y-24*s+(y2-y+24*s)*q);cx.stroke();if(q>=1){cx.fillStyle=f.c;cx.globalAlpha=1-p;cx.beginPath();cx.arc(x2,y2,14*S*p+3,0,6.3);cx.fill()}}
  else if(f.k==='wave'){const dn=f.c?1:-1,w=MIDP*V.kx*V.cz*zs(f.y);cx.lineCap='round';for(let i=0;i<3;i++){cx.strokeStyle=(f.c?['rgba(255,120,100,.9)','rgba(255,90,90,.5)','rgba(255,90,90,.22)']:['rgba(255,240,160,.9)','rgba(255,228,94,.5)','rgba(255,228,94,.22)'])[i];cx.lineWidth=(8-i*2)*S;const yy=y-dn*i*8*S;cx.beginPath();for(let q=-1;q<=1;q+=.1)cx.lineTo(W/2+q*w,yy+dn*(14*Math.cos(q*1.57)+3*Math.sin(q*18+now*14))*S);cx.stroke()}cx.lineCap='butt'}
  else if(f.k==='sweep'){cx.strokeStyle='rgba(255,130,60,'+(1-p)+')';cx.lineWidth=16*S*(1-p)+2;cx.beginPath();cx.arc(x,y,(40+130*p)*S,.2,Math.PI-.2);cx.stroke();cx.lineWidth=5;cx.strokeStyle='rgba(255,255,255,'+(1-p)+')';cx.stroke()}
  else if(f.k==='roar'){cx.strokeStyle='rgba(255,90,90,'+(1-p)+')';cx.lineWidth=9;for(const d of [0,.18]){cx.beginPath();cx.arc(x,y-20*S,W*.75*Math.max(0,p-d),0,6.3);cx.stroke()}}
  else if(f.k==='bolt'){cx.fillStyle='rgba(255,240,120,'+(.45*(1-p))+')';cx.fillRect(0,0,W,H)}
  else if(f.k==='heal'){cx.strokeStyle='rgba(120,255,140,'+(1-p)+')';cx.lineWidth=6;cx.beginPath();cx.arc(x,y-30*S,(40+80*p)*S,0,6.3);cx.stroke()}
  else if(f.k==='sun'){cx.fillStyle='rgba(255,150,40,'+(.4*(1-p))+')';cx.fillRect(0,0,W,H)}
  else if(f.k==='burst'){cx.fillStyle=f.c;cx.globalAlpha=1-p;for(const [vx,vy] of f.P){cx.beginPath();cx.arc(x+vx*p*.8*S,y-24*S+(vy*p+260*p*p)*.8*S,(5-3*p)*S+1,0,6.3);cx.fill()}}
  else if(f.k==='pop'){cx.strokeStyle=f.c;cx.globalAlpha=1-p;cx.lineWidth=3;cx.beginPath();cx.arc(x,y-20*S,(10+40*p)*S,0,6.3);cx.stroke()}
  else if(f.k==='gd'){const r=f.z*(.46+.16*p),cy=y-f.z*.42;cx.globalAlpha=1-p;cx.lineCap='round';for(const [w,c] of [[11,'rgba(60,150,255,.55)'],[5,'#dff3ff']]){cx.lineWidth=w*S+1;cx.strokeStyle=c;cx.beginPath();cx.arc(x,cy,r,-2.5,-.64);cx.stroke()}}
  else if(f.k==='cn')cnDraw(f,p)}
 cx.globalAlpha=1;
 // カイの一閃
 if(B.brn)for(const b of B.brn){const n=7;for(let i=0;i<n;i++){const q=i/(n-1),x=sx(b.a[0]+(b.a[2]-b.a[0])*q,b.a[1]+(b.a[3]-b.a[1])*q),y=sy(b.a[1]+(b.a[3]-b.a[1])*q);cx.globalAlpha=clamp((b.t-B.t)*2,0,.9);flame(x,y+6,V.z*(.42+.12*Math.sin(now*9+i*2)),now+i)}cx.globalAlpha=1}
 if(B.kai){const k=B.kai,q=clamp(k.t/(k.d*.55),0,1),fd=k.t>k.d?Math.max(0,1-(k.t-k.d)/.42):1,ax=sx(k.x0,k.y0),ay=sy(k.y0)-V.z*.3,bx=sx(k.x1,k.y1),by=sy(k.y1)-V.z*.3,px=ax+(bx-ax)*q,py=ay+(by-ay)*q,an=Math.atan2(by-ay,bx-ax),L=Math.hypot(px-ax,py-ay),ln=Math.max(0,1-Math.max(0,k.t-k.d)/.24),wd=V.z*.3*(k.wd||1)*ln;
  if(wd>.5){cx.save();cx.translate(ax,ay);cx.rotate(an);for(const [w,c,al] of [[1.7,k.c,.35],[1,k.c,.95],[.45,'#fff',1]]){cx.globalAlpha=al*(k.sh?.7:1);cx.fillStyle=c;cx.beginPath();cx.moveTo(-10,0);cx.quadraticCurveTo(L*.55,-wd*w,L+24,0);cx.quadraticCurveTo(L*.55,wd*w*.55,-10,0);cx.fill()}cx.restore()}
  // カイ：走りぬけて、斬り終わりの構えで一拍
  const l=bx<ax,run=q<1,i=im(run?'h3':k.lv>2?'h4':'h0');if(i.complete&&i.naturalWidth){const z=V.z*(k.lv>2?1.9:1.55),w=z*i.naturalWidth/i.naturalHeight;for(let g=run?2:0;g>=0;g--){const gq=Math.max(0,q-g*.16);cx.save();cx.globalAlpha=(g?.28:fd)*(k.sh?.45:1);cx.translate(ax+(bx-ax)*gq,ay+(by-ay)*gq+(run?0:z*.1));if(l)cx.scale(-1,1);if(run)cx.rotate(clamp(Math.atan2(by-ay,Math.abs(bx-ax)),-1,1)*.7);cx.drawImage(i,-w/2,-z/2,w,z);cx.restore()}}cx.globalAlpha=1}
 if(B.tsp)for(const f of B.tsp)KY.dot(cx,f);
 for(const n of B.num.slice().sort((a,b)=>(a.big||0)-(b.big||0))){cx.globalAlpha=clamp((1-n.t/.8)*1.6,0,1);txt(n.v,clamp(sx(n.x,n.y),34,W-34),sy(n.y)-Math.max(0,n.t)*34,n.c,n.big?21:Math.round(9*S+6))}cx.globalAlpha=1;
 if(B.awf){const f=B.awf,p=f.t/f.d,k=p<.1?2-p*10:1,y=clamp(sy(f.y),V.top+80,H-120)-22*p,n=f.rs.length,C=n>=3?'#ffe45e':'#fff';cx.globalAlpha=clamp((1-p)*2.6,0,1);const t=n>1?AWQ[n]+'！':f.n>1?f.n+'人で合わせ技！':AWN[f.rs[0]]+'！',F=Math.min(fitF(t,W-30,n>=3?34:n===2?28:f.n>1?24:19)*k,fitF(t,W-14,90));txt(t,W/2,y,C,F);const w=62,x0=W/2-(n-1)*w/2;if(n>1||f.n>1)f.rs.forEach((r,i)=>{const x=x0+i*w;cx.fillStyle=ROL[r].c;cx.beginPath();cx.roundRect?cx.roundRect(x-29,y+9,58,20,6):cx.rect(x-29,y+9,58,20);cx.fill();cx.fillStyle='#14060f';cx.font='900 12px '+FF;cx.textAlign='center';cx.fillText(AWN[r],x,y+23.5)});cx.globalAlpha=1}
 // なぞっている指のあと
 if(drag&&drag.p&&drag.p.length>1){const ok=B.sl>=1;cx.lineCap='round';cx.lineJoin='round';for(const [w,c] of [[18,ok?'rgba(255,228,94,.35)':'rgba(160,160,170,.3)'],[6,ok?'#fff':'#aaa']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(drag.p[0][0],drag.p[0][1]);const l=drag.p[drag.p.length-1];cx.lineTo(l[0],l[1]);cx.stroke()}cx.lineCap='butt'}}
// ===== 画面の上に出す知らせ =====
function hudDraw(now){const play=B.state==='play';
 // 次に来る敵：右から左へ近づき、左の門に着くと出てくる
 {const h=38,T=13,x0=34,w=W-x0-10;cx.fillStyle=BAR(.86);cx.fillRect(0,0,W,h);cx.fillStyle='#ff6a4a';cx.fillRect(0,h-2,W,2);const L=play?coming(T):[];
  let a=null;for(const c of L)if(c.k==='rush'){if(!a)a=[c.t,c.t];a[1]=c.t}if(a){const p=x0+a[0]/T*w,q=x0+a[1]/T*w+20;cx.fillStyle=`rgba(255,60,30,${.55+.25*Math.sin(now*9)})`;cx.fillRect(p-12,1,Math.max(56,q-p+14),h-3)}
  let lx={};for(const c of L.slice().reverse()){const x=x0+16+c.t/T*w;if(lx[c.i]!=null&&Math.abs(lx[c.i]-x)<13&&!c.o.big)continue;lx[c.i]=x;const z=c.o.big?40:c.k==='amb'?30:29,i=im(c.o.big&&kbArt(B.s,c.o)||'e'+c.i),sk=skOf(B.s,c.i),t=sk&&!c.o.n?tim('e'+c.i,sk[1]):i;if(c.o.big||c.k==='amb'){cx.fillStyle=c.k==='amb'?'rgba(170,80,255,.55)':'rgba(255,190,60,.5)';cx.beginPath();cx.arc(x,h/2,18,0,6.3);cx.fill()}if(t.complete&&nW(t)){const r=nW(t)/nH(t);cx.drawImage(t,x-z*Math.min(1.25,r)/2,h/2-z/2,z*Math.min(1.25,r),z)}if(c.k==='amb')txt('背後',x,h-4,'#e8c0ff',10)}
  if(a)txt('大群',Math.max(x0+20,Math.min(W-30,x0+a[0]/T*w+16)),h-5,'#ffe45e',14);
  const g=cx.createLinearGradient(0,0,x0+14,0);for(const [o,l] of [[0,1],[.75,.96],[1,0]])g.addColorStop(o,`rgba(${YU?'196,90,80':'60,8,16'},${l})`);cx.fillStyle=g;cx.fillRect(0,0,x0+14,h-2);cx.fillStyle='#ffcf9a';cx.font='900 11px '+FF;cx.textAlign='left';cx.fillText('次に',5,16);cx.fillText('来る敵',2,29);cx.textAlign='center';if(play&&!L.length)txt('……',W/2,24,'#9a8ab8',14)}
 if(SHI&&B.gm){const b=SHI.bar();if(b){const h=28,y=40;cx.fillStyle=b.bad?'rgba(90,16,20,.9)':'rgba(12,8,24,.86)';cx.fillRect(0,y,W,h);if(b.p!=null){cx.fillStyle=b.bad?'rgba(255,90,70,.45)':'rgba(120,190,255,.35)';cx.fillRect(0,y,W*clamp(b.p,0,1),h)}cx.fillStyle=b.c;cx.beginPath();cx.arc(17,y+h/2,11,0,6.3);cx.fill();cx.fillStyle='#1a1026';cx.font='900 14px '+FF;cx.fillText(b.kj,17,y+h/2+5);const t=b.t+(b.s!=null?'　'+b.s+'秒':'');txt(t,34,y+h/2+5,'#fff',fitF(t,W-46,14),'left')}}
 if(B.s.dojo)txt(Math.round(B.score||0).toLocaleString()+' 点　のこり'+Math.max(0,Math.ceil(DOJO_T-B.t))+'秒',W/2,V.top+16,'#ffd85a',17);else hpBar(V.top+3,B.eb,1,now);if(B.grd)txt('親玉が守っている',W/2,V.top+30,'#ffb0a0',11);else if(play&&bsLock())txt('主を倒せば、落ちる！',W/2,V.top+31,Math.sin(now*8)>0?'#ffe45e':'#ffb0a0',13);
 hpBar(H-17,B.hb,0,now);
 if(B.s.rule&&B.s.rule.tl&&play){const l=Math.max(0,Math.ceil(B.s.rule.tl+(B.tlx||0)-B.t));txt('のこり '+l+'秒',W-8,V.top+36,l<=15?'#ff6a6a':'#ffd85a',18,'right')}
 {let i=0;for(const k in B.fd){const n=B.fd[k],x=17,y=V.top+56+i*27;i++;cx.fillStyle=BAR(.8);cx.fillRect(x-13,y-13,26,25);cx.fillStyle=fdC(k);cx.fillRect(x-12,y-12,24,23);cx.fillStyle='#14060f';cx.font='900 15px '+FF;cx.textAlign='center';cx.fillText(FD[k].kj,x,y+5);if(n>1)txt('×2',x+13,y+13,'#fff',10)}
  const q=B.sim?-1:fdQ();if(q>=0&&play){const y=V.top+43+i*27,w=58,g=q>.85?.5+.5*Math.sin(now*9):0;cx.fillStyle=BAR(.8);cx.fillRect(4,y,w,25);cx.fillStyle=g?`rgba(255,200,60,${.6+.4*g})`:YU?'#c98a4a':'#8a6a1a';cx.fillRect(5,y+1,(w-2)*q,23);cx.strokeStyle='#ffd85a';cx.lineWidth=1.5;cx.strokeRect(4.5,y+.5,w-1,24);txt('次の作戦',4+w/2,y+17,'#fff',13)}}
 // 気合（一閃を撃てる数）
 if(play){const y=H-46,n=slM();for(let i=0;i<n;i++){const x=20+i*25,on=B.sl>i;cx.fillStyle='rgba(0,0,0,.6)';cx.beginPath();cx.arc(x,y,12,0,6.3);cx.fill();if(on)flame(x,y+9,19+(B.sl>=n?2*Math.sin(now*8+i):0),now+i);else if(B.sl===i){cx.strokeStyle='#ffb02a';cx.lineWidth=4;cx.beginPath();cx.arc(x,y,9,-1.57,-1.57+6.28*B.slA);cx.stroke()}}txt('一閃',45,y-16,B.sl>=1?'#ffe45e':'#8a8096',12);
  if(B.cmb>=4){const p=clamp(B.cmbT/2.4,0,1),f=20+Math.min(16,B.cmb*.6);cx.globalAlpha=.35+.65*p;txt(B.cmb+'',W-34,H-52,B.cmb>=20?'#ff7a4a':'#ffe45e',f);txt('連続撃破',W-38,H-34,'#fff',11);cx.globalAlpha=1}}
 // はじめて一閃を使うまで、指の動きを見せる
 if(play&&!(G.tip||{}).sl&&(G.tip||{}).dep&&!B.call&&B.sl>=1&&!B.auto){const fe=B.e.filter(e=>!e.dead).sort((a,b)=>b.y-a.y)[0];if(fe&&fe.y>ESP+230&&!B.al){const y=sy(fe.y)-V.z*.4,p=(now*.8)%1.25,q=clamp(p,0,1),x=W*.22+W*.56*q;cx.lineCap='round';cx.strokeStyle='rgba(255,255,255,.75)';cx.lineWidth=9;cx.beginPath();cx.moveTo(W*.22,y);cx.lineTo(x,y);cx.stroke();cx.lineCap='butt';cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,15,0,6.3);cx.fill();cx.strokeStyle='#ff6a3a';cx.lineWidth=4;cx.stroke();cx.fillStyle='rgba(0,0,0,.72)';cx.fillRect(0,y+V.z*.5,W,34);txt('敵の上を、ゆびでなぞって斬れ！',W/2,y+V.z*.5+24,'#ffe45e',fitF('敵の上を、ゆびでなぞって斬れ！',W-24,19))}}
 if(play){const A=awNow();if(A){const [X0,Y0,X1,Y1]=[sx(A.q[0],A.q[1]),sy(A.q[1]),sx(A.q[2],A.q[3]),sy(A.q[3])],q=clamp((now*.8)%1.25,0,1),x=X0+(X1-X0)*q,y=Y0+(Y1-Y0)*q,t1=Math.min(Y0,Y1)-V.z*1.1,Y=Math.max(V.top+34,t1-44);cx.fillStyle='rgba(6,2,12,.5)';cx.fillRect(0,V.top,W,Math.max(0,Math.max(Y+38,t1)-V.top));cx.fillRect(0,Y0+18,W,H);for(const u of A.f){cx.strokeStyle='#ffe45e';cx.lineWidth=4;cx.beginPath();cx.arc(sx(u.x,u.y),sy(u.y)-zOf(u)*.42,zOf(u)*(.62+.05*Math.sin(now*8)),0,6.3);cx.stroke()}cx.lineCap='round';cx.strokeStyle='rgba(255,255,255,.4)';cx.lineWidth=10;cx.beginPath();cx.moveTo(X0,Y0);cx.lineTo(X1,Y1);cx.stroke();cx.strokeStyle='#fff';cx.beginPath();cx.moveTo(X0,Y0);cx.lineTo(x,y);cx.stroke();cx.lineCap='butt';cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,16,0,6.3);cx.fill();cx.strokeStyle='#5aa9ff';cx.lineWidth=4;cx.stroke();txt('合わせ技を出そう！',W/2,Y,'#ffe45e',30);const t='線のとおり、仲間2人の上をなぞろう';txt(t,W/2,Y+27,'#fff',fitF(t,W-20,18))}}
 if(play){const e=haltNow();if(e){const z=zOf(e),y=sy(e.y)-z*.45,p=(now*.8)%1.25,q=clamp(p,0,1),xs=W*.12,x=xs+W*.76*q;cx.fillStyle='rgba(6,2,12,.5)';cx.fillRect(0,V.top,W,Math.max(0,y-z*.8-V.top));cx.fillRect(0,y+z*.8,W,H);cx.lineCap='round';cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=10;cx.beginPath();cx.moveTo(xs,y);cx.lineTo(x,y);cx.stroke();cx.lineCap='butt';cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,16,0,6.3);cx.fill();cx.strokeStyle='#ff6a3a';cx.lineWidth=4;cx.stroke();const Y=y-z*.8>V.top+76?y-z*.8-44:y+z*.8+34;txt('大技が来る！',W/2,Y,'#ff9a7a',30);txt('ゆびでなぞって斬ると、止まる',W/2,Y+27,'#ffe45e',fitF('ゆびでなぞって斬ると、止まる',W-24,18))}}
 if(B.say&&!B.al){const t=U[B.say.k].n+'「'+B.say.t+'」',f=fitF(t,W*.5,11);cx.font=`900 ${f}px ${FF}`;const w=cx.measureText(t).width+14,y=H-42;cx.fillStyle='rgba(255,255,255,.9)';cx.fillRect(W-w-4,y,w,19);cx.fillStyle='#222';cx.fillText(t,W-w/2-4,y+13.5)}
 // 短い知らせ：いちばん上の帯に1つだけ（前線を隠さない）。始まりのひとことだけ、まん中
 if(B.call&&!B.al){const t=B.call.t,mid=B.t<3.2,f=fitF(t,W-24,mid?(t.length<=6?32:19):21),y=mid?V.yT+(H-V.yT)*.24:19,h=mid?46:36;cx.fillStyle=mid?YU?'rgba(122,82,66,.8)':'rgba(0,0,0,.6)':YU?'rgba(138,84,70,.97)':'rgba(24,10,34,.95)';cx.fillRect(0,y-h/2,W,h);txt(t,W/2,y+f*.36,'#ffd85a',f)}
 // 大きな警報（大群・総攻撃・主・背水）
 if(B.al){const a=B.al,p=1-a.d/a.T,q=p<.12?p/.12:p>.88?(1-p)/.12:1,h=(a.big?88:40)*q,y=a.big?V.yT+(H-V.yT)*.3:20;if(h>4){cx.fillStyle=a.c||(YU?'rgba(226,92,92,.95)':'rgba(120,6,16,.9)');cx.globalAlpha=.9;cx.fillRect(0,y-h/2,W,h);cx.globalAlpha=1;for(const d of a.big?[-1,1]:[1]){cx.save();cx.beginPath();cx.rect(0,y+d*h/2-5,W,10);cx.clip();cx.fillStyle=YU?'#fff2dc':'#120608';cx.fillRect(0,y+d*h/2-5,W,10);cx.fillStyle=YU?'#ff9a7a':'#ffc83a';for(let i=-2;i<W/20+2;i++){const x=i*20+((now*60*d)%20);cx.beginPath();cx.moveTo(x,y+d*h/2+5);cx.lineTo(x+10,y+d*h/2-5);cx.lineTo(x+20,y+d*h/2-5);cx.lineTo(x+10,y+d*h/2+5);cx.fill()}cx.restore()}if(q>.7){if(a.big){const f=fitF(a.t,W-40,34)*(p<.2?1+(.2-p)*3:1);txt(a.t,W/2,y+(a.s?1:f*.36),'#fff',f);if(a.s)txt(a.s,W/2,y+24,'#ffe0a0',fitF(a.s,W-30,15))}else{const t=a.t+(a.s?'　'+a.s:''),f=fitF(t,W-16,20);cx.font=`900 ${f}px ${FF}`;const w=cx.measureText(t).width;txt(a.t,W/2-w/2,y+f*.36,'#fff',f,'left');if(a.s){cx.font=`900 ${f}px ${FF}`;const w1=cx.measureText(a.t+'　').width;txt(a.s,W/2-w/2+w1,y+f*.36,'#ffe45e',f,'left')}}}}}
 cutDraw(now);
 if(B.state==='win'&&B.finT>.35){const p=clamp((B.finT-.35)/.25,0,1);txt(B.s.dojo?'それまで！':'勝ちどき！',W/2,H*.45,'#ffe45e',W*.15*(2-p));if(B.finT<.55){cx.fillStyle='rgba(255,255,255,.4)';cx.fillRect(0,0,W,H)}}
 if(B.state==='lose'){cx.fillStyle=`rgba(20,0,6,${clamp((B.finT||0)*.7,0,.6)})`;cx.fillRect(0,0,W,H);txt(B.quit?'退却…':B.hb.hp>0?'時間切れ…':'陣が落ちた…',W/2,H*.45,'#ff9a9a',W*.1)}}
function offerRevive(){const s=mainS(),B0=B;const box=$('#grev');box.hidden=false;box.innerHTML=`<p><b>陣が落ちる！</b></p><p>福玉50で立て直す？<br>陣まんたん・雑魚ぜんぶふっとばし・だんごと奥義まんたん${B.s.rule&&B.s.rule.tl?'・時間+30秒':''}（1戦に1回）</p><p class="gsub">いまの福玉 ${s.gy||0}</p><div class="gbar"><button id="grevN">あきらめる</button><button id="grevY" class="gbig" ${(s.gy||0)<50?'disabled':''}>立て直す（福玉50）</button></div>`;
 $('#grevN').onclick=()=>{box.hidden=true;B.pause=0;B.state='lose';B.hb.hp=0};$('#grevY').onclick=()=>{if(B!==B0||!B||B.state!=='play'){box.hidden=true;return}if(!addFuku(-50,'合戦で立て直す'))return;box.hidden=true;B.revived=1;B.tlx=30;B.hb.hp=B.hb.max;B.inv=6;for(const st of B.wv)st.next=Math.max(st.next,10);B.money=Math.max(B.money,wCap(B.w));B.cn=B.cnMax;for(const e of B.e)if(!e.dead){e.y=Math.min(e.y,e.boss?ESP+260:ESP+120+Math.random()*300);e.stun=Math.max(e.stun||0,3);e.frz=0;if(!e.boss){const P=[];for(let i=0;i<10;i++){const a2=Math.random()*6.28,v=80+Math.random()*160;P.push([Math.cos(a2)*v,Math.sin(a2)*v-120])}B.fx.push({k:'burst',x:e.x,y:e.y,t:0,d:.6,P,c:'#ffd85a'});e.dead=1}}B.call={t:'立て直した！',d:2.2};B.pause=0;top()}}
// 強い仲間の登場：斜めの帯に大きく
function cutDraw(now){const c=B.cut;if(!c||B.state!=='play')return;const p=c.t/c.d,q=p<.16?p/.16:p>.8?(1-p)/.2:1,y=H*.43,h=H*.3*q,d=U[c.k],ub=d.ga==='ub'||d.c>=1500;if(h<3)return;cx.save();cx.globalAlpha=Math.min(1,q*1.4);cx.fillStyle='rgba(4,2,12,'+.5*q+')';cx.fillRect(0,0,W,H);cx.translate(W/2,y);cx.rotate(-.09);const g=cx.createLinearGradient(-W/2,0,W/2,0);const C=ub?['#5a1a8a','#d0384a','#ffb02a']:['#123a7a','#2f7de0','#8fe0ff'];C.forEach((k,i)=>g.addColorStop(i/2,k));cx.fillStyle=g;cx.fillRect(-W*.7,-h/2,W*1.4,h);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=3;for(let i=0;i<12;i++){const yy=-h/2+h*((i*.37)%1),x0=((i*97+now*900)%(W*1.6))-W*.8;cx.beginPath();cx.moveTo(x0,yy);cx.lineTo(x0+W*.3,yy);cx.stroke()}cx.fillStyle='#fff';cx.fillRect(-W*.7,-h/2-3,W*1.4,3);cx.fillRect(-W*.7,h/2,W*1.4,3);const i=im(imK(c.k));if(i.complete&&nW(i)){const z=H*.36*(1+.12*(1-q)),w=z*nW(i)/nH(i);cx.drawImage(i,-W*.27-w/2+(1-Math.min(1,p/.16))*-W*.6+p*16,-z*.56,w,z)}txt(nmS(c.k),W*.2,-2,'#fff',fitF(nmS(c.k),W*.52,30));const m=(d.n.match(/「(.*?)」/)||[])[1];if(m)txt('「'+m+'」',W*.2,-34,'#ffe9a0',fitF(m,W*.46,15));if(d.say)txt(d.say,W*.2,27,'#ffe45e',fitF(d.say,W*.52,15));cx.restore()}
const imK=k=>iconOf(k).replace(/^.*\//,'').replace('.webp','');
// 役割の順（壁→斬り手→遠く→助っ人→大物）、同じ役割の中は安い順
const byRol=T=>T.slice().sort((a,b)=>ROLK.indexOf(rolOf(a))-ROLK.indexOf(rolOf(b))||U[a].c-U[b].c);
// だんごの帯：次に出せる大物まで、あといくらか
function moneyB(m){const e=$('#gmoney'),f=e.firstChild;if(!f||!f.children)return;const cap=wCap(B.w),r=B.s.rule||{},bg=B.team.filter(k=>rolOf(k)==='big'&&ruleOk(r,k)).sort((a,b)=>Math.max(0,B.cd[a]-3)-Math.max(0,B.cd[b]-3)||U[a].c-U[b].c)[0],c=bg?cst(bg):0,rd=bg&&canDep(bg);f.children[0].style.width=clamp(m/cap*100,0,100)+'%';const mk=f.children[1];mk.hidden=!bg||c>cap;if(bg)mk.style.left=clamp(c/cap*100,0,100)+'%';f.children[2].textContent=m>=cap?'まんたん '+m:m+' / '+cap;let wl=B.w;while(bg&&wl<9&&c>wCap(wl))wl++;const t=B.rush>0?'攻めどき '+Math.ceil(B.rush)+'秒':!bg?'だんご':rd?'大物 出せる！':B.cd[bg]>0?'大物 '+Math.ceil(B.cd[bg])+'秒':c>cap?'かまどLv'+wl+'から':m>=c?'いまは出せない':'大物 あと'+(c-m);const q=e.children[1];if(q.textContent!==t)q.textContent=t;e.className=B.rush>0?'rush':rd?'rd':''}
const nmS=k=>U[k].n.replace(/「.*$/,'');
function hudB(){if(!B)return;const m=Math.floor(B.money);moneyB(m);const c=wCost(B.w);const wb=$('#gwal');wb.innerHTML=`かまど Lv${B.w}<small>${c==null?'最大':c+'で速くなる'}</small>`;const wm=B.s.rule&&B.s.rule.wmax&&B.w>=B.s.rule.wmax;wb.disabled=c==null||B.money<c||!!wm;if(wm)wb.innerHTML=`かまど Lv${B.w}<small>このステージの上限</small>`;
 const cn=$('#gcn');cn.style.setProperty('--p',(B.cn/B.cnMax*100).toFixed(0)+'%');const nocn=!!(B.s.rule&&B.s.rule.nocn);cn.disabled=nocn||B.cn<B.cnMax;cn.classList.toggle('ready',!nocn&&B.cn>=B.cnMax);{const t=nocn?'奥義なし':SHI&&SHI.cnName()||'奥義',v=t.replace(/ /g,'').length;if(cn.dataset.t!==t){cn.dataset.t=t;cn.innerHTML=t.replace(/ /g,'<br>');cn.classList.toggle('sm',v===4);cn.classList.toggle('xs',v>4);cn.classList.toggle('x3',t.split(' ').length>2)}}
 const eps=new Set(B.e.filter(e=>!e.dead&&e.pr).map(e=>e.pr)),tp=B.auto?null:(G.tip||{}).dep?B.lk&&B.lk!=='wal'?document.querySelector('#gunits [data-k="'+B.lk+'"]'):null:[...document.querySelectorAll('#gunits [data-k]')].find(b=>canDep(b.dataset.k));$('#gwal').classList.toggle('tap1',B.lk==='wal');document.querySelectorAll('#gunits [data-k]').forEach(b=>{const k=b.dataset.k,cd=B.cd[k];{const hp=B.kn&&(U[k].st||[]).find(p=>eps.has(p));let t=b.querySelector('.ghot');if(hp&&!t){t=document.createElement('i');t.className='ghot';b.appendChild(t)}if(t){t.hidden=!hp;if(hp){t.textContent='◎'+PRN[hp];t.style.background=PRC[hp]}}b.classList.toggle('hot',!!hp)}b.classList.toggle('tap1',b===tp);if(b._c!==cst(k)){b._c=cst(k);b.querySelector('b').lastChild.textContent=b._c;b.classList.toggle('chp',b._c<U[k].c)}b.style.setProperty('--cd',(cd/(U[k].cd*cdM(k))*100).toFixed(0)+'%');{const ok=canDep(k);b.classList.toggle('no',!ok);b.classList.toggle('go',ok&&rolOf(k)==='big');b.classList.toggle('wl',ok&&B.t-(B.nkT||-9)<2.5&&rolOf(k)==='wall')}})}
function loop(ts){raf=requestAnimationFrame(loop);if(BGM)bgmTick();const rd=Math.min(.05,(ts-(last||ts))/1000);last=ts;if(!B)return;if(!B.pause)viewTick(rd);
 if(B.state==='play'&&!B.pause){if(B.stopT>0)B.stopT-=rd;else{const dt=rd*slowK();if(B.auto)bot(dt*(G.x2?2:1));step(dt);if(G.x2&&B.state==='play'&&!B.pause)step(dt)}if(B.cnFlash>0)B.cnFlash-=rd}
 else if(B.state!=='play'){if(!B.end){B.end=1;for(const u of B.u){u.stun=0;u.frz=0;u.fl=0}ending()}fxTick(rd*(B.finT<.5?.4:1))}
 draw();hudB();if(B.state!=='play'&&!B.shown){B.shown=1;const B0=B;setTimeout(()=>{if(B===B0)result()},B.state==='win'?1700:1300)}}
// 決着のとき：敵がみんなふっとび、門がくずれる
function ending(){B.al=null;B.call=null;B.call=null;B.say=null;if(B.state==='win'){B.shake=18;snd('boom');for(const e of B.e)if(!e.dead)B.fx.push({k:'die',im:e.im,tn:e.tint,z:zOf(e),x:e.x,y:e.y,vx:(R()-.5)*160,t:0,d:.9});B.e=[]}else{B.shake=16;snd('boom')}}
// ===== 画面のつくり =====
const ART2=window.ART2||{},na=k=>isTF(k)&&ART2['t_'+k]?'t_'+k:YU&&ART2['v_'+k]&&G&&(isTF(k)||G.evo&&G.evo[k]&&canEvo(k))?'v_'+k:ART2['n_'+k]?'n_'+k:null;
function iconOf(k){const d=U[k];if(na(k))return ap(na(k));if(G&&G.evo&&G.evo[k]&&canEvo(k))return 'art/s'+window.J[d.j].si+'.webp';return 'art/'+(d.im||('i'+window.J[d.j].i))+'.webp'}
function pg(id){const was=document.querySelector('.gpg:not([hidden])');if(was&&was.id!==id&&id!=='ghome')setTimeout(()=>{const e=document.getElementById(id);if(e)e.scrollTop=0},0);if(typeof revT!=="undefined")revT++;document.querySelectorAll('.gpg').forEach(p=>p.hidden=p.id!==id);document.body.classList.toggle('bt',id==='gbt');if(id!=='ghome')$('#gdaily').hidden=true;top()}
const endOpen=()=>{if(!G.djo&&(G.clr['6-4']||G.tw||G.dj&&G.dj.best))G.djo=1;return !!G.djo};
const log=(k,v)=>{if(!G)return;const L=G.plog=G.plog||[];L.push([Math.round(Date.now()/1000),k,v]);if(L.length>250)L.splice(0,L.length-250)};
function top(){kiTick();gSave();const s=mainS();$('#gki').textContent=G.ki+' / '+KIMAX();$('#ggy').textContent=s.gy||0;$('#gxp').textContent=G.xp;
 const r=G.ki>=KIMAX()?'':' ('+Math.max(0,Math.ceil((KIRATE-(Date.now()-G.kt))/1000))+'秒)';$('#gkit').textContent=r}
// ===== 地図：1つの地を1枚の絵で見せ、節を道でつなぐ =====
const NP=[[27,81],[71,64],[28,46],[70,28]];
// L＝[{sid,ok,wait,nm,sub,im,sk,st,done}]（4つまで）
function worldV(o){const L=o.L,cur=L.findIndex(n=>n.ok&&!n.done);const seg=(i,d)=>{const [a,b]=NP[i],[c,e]=NP[i+1];return `<path d="M${a} ${b} C ${a} ${(b+e)/2-3}, ${c} ${(b+e)/2+3}, ${c} ${e}" class="${d?'on':''}"/>`};
 return `<div class="gworld ${o.foot?'ft':''}" style="background-image:url(${ap('g'+(o.a))})"><div class="gwh">${o.l}<div><small>${o.t0}</small><b>${o.t}</b><small>${o.t1||''}</small></div>${o.r}</div>${o.bar||''}<svg viewBox="0 0 100 100" preserveAspectRatio="none">${[0,1,2].map(i=>seg(i,L[i]&&L[i].done)).join('')}</svg>${L.map((n,i)=>`<button data-s="${n.sid}" ${n.ok?'':'disabled'} class="gnd ${n.done?'done':''} ${i===cur?'cur':''} ${n.big?'big':''}" style="left:${NP[i][0]}%;top:${NP[i][1]}%"><span class="gndc"><img src="${ap(n.im)}"${n.sk?` data-sk="${n.sk}"`:''} alt="">${n.tag?`<i>${n.tag}</i>`:''}</span>${i===cur?`<img class="gkai" src="${ap('h0')}" alt="">`:''}<b>${n.nm}</b>${n.st?`<em>${n.st}</em>`:''}</button>`).join('')}${o.foot||''}</div>`}
let WA=null,WN=-9,KSEL=null;// いま開いている地（0〜11＝第一章、12〜23＝第二章）と、奇譚
function mapPg(){const A=window.A;let ev='',dy='',en='';const prevMain=i=>{let j=i-1;while(j>=0&&ST[j].rule)j--;return j},open=sid=>sid===0||prevMain(sid)<0||!!G.clr[ST[prevMain(sid)].id];
 const op2=i=>{let j=i-1;while(j>=C2START&&ST[j].rule)j--;return i===C2START||j<C2START||!!G.clr[ST[j].id]},has2=!!G.clr['12-4'],sidOf=(a,k)=>a<12?a*4+k:C2START+(a-12)*4+k,opA=(a,k)=>a<12?open(sidOf(a,k)):has2&&op2(sidOf(a,k));
 const tags=s=>[...new Set(s.w.map(wPr).filter(Boolean))].map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join('')+(s.w.some(wFly)&&!s.w.some(w=>wPr(w)==='hi')?`<i style="color:${PRC.hi}">空</i>`:'')+(s.bs!=null?'<i style="color:#ffd85a">主</i>':'');
 let mxA=0;for(let a=0;a<24;a++)if(opA(a,0))mxA=a;{const n=nextMain(),na2=n<0?mxA:n<48?n>>2:12+((n-C2START)>>2);if(WA==null||WA>mxA||WN!==n)WA=na2;WN=n}
 // 第一章と第二章は、別の部屋
 const rng=()=>G.mtab==='s2'?[12,Math.max(12,mxA)]:[0,Math.min(11,mxA)],fixA=()=>{const [a,b]=rng();if(WA<a||WA>b)WA=b};
 const face=s=>s.bs!=null?'b'+s.bs:'e'+s.w.slice().sort((a,b)=>EV()[b[1]].hp-EV()[a[1]].hp)[0][1];
 const story=()=>{fixA();const a=WA,[loA,hiA]=rng(),L=[0,1,2,3].map(k=>{const sid=sidOf(a,k),s=ST[sid],c=G.clr[s.id]||0,q=(G.tr||{})[s.id]||0;return {sid,ok:opA(a,k),done:!!c,nm:s.n,im:face(s),big:s.bs!=null,tag:s.rule?'寄り道':'',st:c?'★'.repeat(c)+'☆'.repeat(3-c)+(s.ch2?q===2?' 金':' 銅':''):''}});const n=nextMain(),x=ST[n];
  return worldV({a:a%12,L,t0:(a%12+1)+'の地'+(a<12?'':`　お宝「${TR[a-12].n}」＋${Math.round(trPt(a-12)*2.5)}%`),t:A[a%12].n,t1:'',l:`<button data-wa="${a-1}" ${a>loA?'':'disabled'} aria-label="前の地">◀</button>`,r:`<button data-wa="${a+1}" ${a<hiA?'':'disabled'} aria-label="次の地">▶</button>`})};
 // いまだけ：季節の催しと、今週のイベント
 {const x=seaNow();if(x)ev+=`<div class="gsea2"><b>${x.n}</b><span>あと${seaLeft(x)}日</span><p>${x.t}</p></div>`}
 if(!G.clr['2-4']){const e=EVW[evNow()];ev+=`<div class="gar" style="padding:14px"><b style="color:#ffd85a;font-size:16px">今週は「${e.n}」　あと${evLeft()}日</b><p class="gsub">いまだけのステージは、物語の 2-4 を越えると挑める。毎週月曜に入れかわる</p><div class="glkr"><span><img src="${iconOf(e.u)}" alt=""></span></div></div>`}
 if(G.clr['2-4']){const ei=evNow(),e=EVW[ei],wk=weekNo();G.evc=G.evc&&G.evc.wk===wk?G.evc:{wk,d:{}};const n=EVW[(ei+1)%EVW.length];
  ev+=`<div class="gevb" style="background-image:linear-gradient(90deg,${SHD}.75),${SHD}.1) 70%),url(${ap('g'+(e.a))})"><img src="${iconOf(e.u)}" alt=""><small>今週のイベント</small><b>${e.n}</b><em>あと${evLeft()}日　「極」を越えると「${U[e.u].n}」${(G.evg||{})[e.n]?'（仲間になった）':'が仲間に'}</em></div><p class="gsub">${e.d}</p><div class="gst">`+ST.map((s,i)=>[s,i]).filter(([s])=>s.evw===ei).map(([s,i])=>`<button data-s="${i}"><b>${s.n}</b><span>${tags(s)}</span><em>気力${s.ki}　${G.evc.d[s.id]?'今週は越えた':'福玉'+EVQ[s.eq].gy}${s.eq===2&&!(G.evg||{})[e.n]?`　<b style="color:#ffd85a">＋${U[e.u].n}</b>`:''}</em></button>`).join('')+`<span class="gnx"><img src="${iconOf(n.u)}">来週は「${n.n}」<br>もらえる仲間：${U[n.u].n}</span></div>`}
 {const td=new Date().getDay(),all=ST.filter(s=>s.daily===td),mxd=all.reduce((a,s,i)=>G.clr[s.id]?i:a,-1),dl=all.filter((s,i)=>i===mxd||i===mxd+1);if(G.clr['1-4'])dy+=`<h3>今日の修行<small>${DAYN[td]}曜日・1日3回まで</small></h3><div class="gst">`+dl.map(s=>{const i=ST.indexOf(s),n=G.dtry[s.id]||0,d=DLY[s.daily];return `<button data-s="${i}" ${n>=3?'disabled':''}><b>${s.n}</b><em>経験${Math.round(d.xp*(1+s.dq)*xpF())}${d.orb==null?'':d.orb===-1?'　玉すべて':'　'+ORB[d.orb].n}　のこり${3-n}回</em></button>`}).join('')+'</div>'}
 // 塔・大会
 if(endOpen()){const f=(G.tw||0)+1;en+=`<h3>雲のはしご<small>いちばん上 ${G.tw||0}段</small></h3><div class="gst"><button data-tw="${f}"><b>${f}段目に挑む</b><span>${f%10===0?'主の段':'のぼるほど強くなる'}</span><em>気力6${f%10===0&&!(G.twg||{})[f]?'　はじめて：福玉'+(20+f):''}</em></button>${G.tw?`<button data-tw="${G.tw}"><b>${G.tw}段目（もう一度）</b><span>経験を稼ぐ</span><em>気力6</em></button>`:''}</div>`;
  dojoSet();const dj=djNow();en+=`<h3>腕比べ大会<small>あと${evLeft()}日</small></h3><p class="gsub">今週の相手は${BV()[ST[DOJO].bs].n}。2分でどれだけ傷を与えられるか</p><div class="gst"><button data-s="${DOJO}"><b>腕比べに挑む</b><span>今週の最高 ${dj.best.toLocaleString()} 点</span><em>気力5　${dj.got<DJT.length?DJT[dj.got].s.toLocaleString()+'点で'+DJT[dj.got].t:'今週のごほうびは全部もらった'}</em></button></div>`}
 // 行き先：開いているものと、次に開くもの1つ
 const c1=ST.slice(0,48).filter(s=>G.clr[s.id]).length,c2=ST.slice(C2START,C2START+48).filter(s=>G.clr[s.id]).length,nm=nextMain(),ei=evNow(),ktL=KT.map((t,i)=>i).filter(ktOpen),nwk=ktL.filter(i=>!(G.ktsee||{})[i]);
 const D=[
  {k:'st',n:'獣の陣',t:'物語 第一章',s:c1<48?`${c1} / 48`:'すべて越えた',a:nm>=0&&nm<48?nm>>2:11,im:'b'+(nm>=0&&nm<48?nm>>2:11),ok:1,w:1},
  {k:'s2',n:'神の陣',t:'物語 第二章',s:has2?(c2<48?`${c2} / 48`:'すべて越えた'):'第一章を終えると開く',a:nm>=C2START?(nm-C2START)>>2:7,im:'b'+(nm>=C2START?(nm-C2START)>>2:7),ok:has2,w:1},
  {k:'kt',n:'奇譚',t:'ふしぎな地図',s:ktGo()?nwk.length?'新しい地図！':ktL.filter(i=>ktN(i,0)===4).length+' / '+ktL.length+'枚':'2-4を越えると開く',a:KT[ktL[ktL.length-1]||0].a,im:ktBoss(KT[ktL[ktL.length-1]||0],ktL[ktL.length-1]||0),ok:ktGo(),dot:ktGo()&&nwk.length},
  {k:'ev',n:'いまだけ',t:EVW[ei].n,s:G.clr['2-4']?`あと${evLeft()}日`:'2-4を越えると開く',a:EVW[ei].a,ic:iconOf(EVW[ei].u),ok:!!G.clr['2-4'],dot:!!G.clr['2-4']&&G.evs!==weekNo(),lim:1},
  {k:'day',n:'毎日の修行',t:feat('tabi')?'狸の旅・おつとめ':'おつとめ',s:'',a:3,im:'k3',ok:feat('mis'),dot:dayDot()},
  {k:'end',n:'はしごと大会',t:'腕だめし',s:endOpen()?`はしご ${G.tw||0}段`:'6-4を越えると開く',a:5,im:'b10',ok:endOpen()}];
 const ORD=['day','kt','ev','end','s2'],nxL=ORD.find(k=>!D.find(d=>d.k===k).ok),DV=D.filter(d=>d.ok||d.k===nxL||d.k==='ev'&&nxL==='kt'),many=D.filter(d=>d.ok).length>1;
 if(G.mtab&&!D.some(d=>d.k===G.mtab))G.mtab='';if(!many)G.mtab='st';
 const seen=()=>{const nw=KT.map((t,i)=>i).filter(i=>ktOpen(i)&&!(G.ktsee||{})[i]);if(nw.length){KNEW=nw;G.ktsee=Object.assign({},G.ktsee);for(const i of nw)G.ktsee[i]=1;gSave()}};
 const hall=()=>`<div class="gdrs">${DV.map(d=>`<button data-mt="${d.k}" class="gdr ${d.w?'w':''} ${d.ok?'':'lk'} ${d.lim?'lim':''}" style="background-image:linear-gradient(90deg,${SHD}.78),${SHD}.12) 70%),url(${ap('g'+(d.a))})"><img src="${d.ic||ap(d.im)}" alt=""><small>${d.t}</small><b>${d.n}</b><em>${d.s}</em>${d.dot?'<u></u>':''}</button>`).join('')}</div>`;
 const show=()=>{const m=G.mtab,d=D.find(d=>d.k===m);if(m==='kt'&&ktGo())seen();if(m==='ev'&&G.clr['2-4']&&G.evs!==weekNo()){G.evs=weekNo();gSave()}
  $('#gtabs').hidden=!m||!many;if(m&&many){$('#gtabs').innerHTML=`<button data-mt="">◀ 入り口</button><b>${d.n}</b>`}
  $('#gday').hidden=m!=='day';const full=m==='st'||m==='s2'||m==='kt'&&KSEL!=null;$('#ghome').classList.toggle('full',full);$('#gsea').hidden=!!m||!$('#gsea').textContent||!!G.clr['2-4'];
  $('#gnext').hidden=!(!m||m==='st'&&(nm<48&&nm>=0||!many)||m==='s2'&&nm>=C2START);$('#gmapL').innerHTML=!m?hall():m==='kt'?ktView():m==='ev'?ev:m==='day'?dy:m==='end'?en:story();skImg();
  document.querySelectorAll('#ghome [data-mt]').forEach(b=>b.onclick=()=>{{const d=D.find(d=>d.k===b.dataset.mt);if(d&&!d.ok){b.classList.remove('sk');void b.offsetWidth;b.classList.add('sk');toast('「'+d.n+'」は、'+d.s,2600);return}}KSEL=null;G.mtab=b.dataset.mt;log('tab',G.mtab||'hall');show();$('#ghome').scrollTop=0;top()});
  const q=(x,f)=>document.querySelectorAll('#gmapL '+x).forEach(f);q('[data-s]',b=>b.onclick=()=>prep(+b.dataset.s));q('[data-tw]',b=>b.onclick=()=>{towerSet(+b.dataset.tw);prep(TOWER)});q('[data-wa]',b=>b.onclick=()=>{WA=+b.dataset.wa;show()});q('[data-kt]',b=>b.onclick=()=>{KSEL=+b.dataset.kt;show()});q('[data-kb]',b=>b.onclick=()=>{KSEL=null;show()});q('[data-kc]',b=>b.onclick=()=>{const [i,c]=b.dataset.kc.split('-').map(Number);G.ktc=Object.assign({},G.ktc,{[i]:c});show()})};
 show()}
let KNEW=[];
// 赤い印は、受け取れるおみやげがある時だけ（いつも付いていると、だれも見なくなる）
const dayDot=()=>!!(G.tabi&&Date.now()>=G.tabi.end);
// 役に立つ仲間を教えるのは、奇譚では2回負けてから（はじめは自分で考える）
const know=s=>!s||!s.kt||!!G.clr[s.id]||((G.ktl||{})[s.id]||0)>=2;
// 奇譚の一覧
// しかけの覚え書き：一度負けるか勝つと、その地図のしかけの説明が残る（はじめは名前だけ）
const ktBoss=(t,i)=>{const s=t.s[3],w=s.w.find(w=>wo(w).big);return i!==12&&(window.ART2||{})['n_k'+(i+1)]?'n_k'+(i+1):s.bs!=null?'b'+s.bs:'e'+w[1]},ktThumb=(t,i)=>`<i class="gth" style="background-image:url(${ap('g'+(t.a))})"><img src="${ap(ktBoss(t,i))}" alt=""></i>`;
const gmMemo=(t,i)=>t.gm&&SHI&&(G.ktk||{})[i]?`<p class="gmemo"><b>わかったこと</b>${SHI.SK[t.gm.k].t}</p>`:'';
const ktGo=()=>!!G.clr['2-4'],ktLock=()=>{const n=ST.slice(0,8).filter(s=>!s.rule&&!G.clr[s.id]).length;return `<div class="gar" style="padding:14px"><b style="color:#ffd85a;font-size:16px">奇譚は、物語の 2-4 を越えると開く</b><p class="gsub">あと${n}ステージ。ふしぎな小さな地図で、ステージごとに効く仲間がちがう。4つ越えると、親玉が仲間になる</p><div class="glkr">${[1,2,3].map(i=>`<span><img src="${iconOf('k'+i)}" alt=""></span>`).join('')}</div></div>`};
// 奇譚の一覧（絵の札）と、1枚ごとの地図
function ktView(){if(!ktGo())return ktLock();if(KSEL===-1&&odOpen()||KSEL!=null&&KSEL>=0&&ktOpen(KSEL))return ktMap(KSEL);KSEL=null;
 const now=[],lock=[];KT.forEach((t,i)=>(ktOpen(i)?now:lock).push(i));let h='<div class="gkts">';
 if(odOpen()){odSet();const n=[0,1,2,3].filter(k=>G.od.d[k]).length,t=KT[G.od.mi];h+=`<button data-kt="-1" class="gktc od" style="background-image:url(${ap('g'+(t.a))})"><b>いまのお題</b><small>${odTxt()}　${n}/4　あと${odLeft()}日</small></button>`}
 for(const i of now.slice().sort((a,b)=>(ktN(a,2)===4)-(ktN(b,2)===4)||KNEW.includes(b)-KNEW.includes(a)||(!!KT[b].open.mon)-(!!KT[a].open.mon)||b-a)){const t=KT[i],n=[0,1,2].map(q=>ktN(i,q));h+=`<button data-kt="${i}" class="gktc" style="background-image:url(${ap('g'+(t.a))})"><img src="${ap(ktBoss(t,i))}" alt="">${KNEW.includes(i)?'<u>新しい</u>':''}<b>${t.n}</b><small>${n.map(q=>`<i class="gcr ${q===4?'on':''}">冠</i>`).join('')}${n[0]<4?n[0]+'/4':''}</small></button>`}
 const wk=lock.filter(i=>KT[i].open.mon).sort((a,b)=>ktDay(KT[a].open.mon)-ktDay(KT[b].open.mon)).slice(0,2),sl=lock.filter(i=>KT[i].open.clr).slice(0,1);
 for(const i of sl)h+=`<span class="gktc lk"><img src="${ap(ktBoss(KT[i],i))}" alt=""><b>${KT[i].n}</b><small>物語 ${KT[i].open.clr} のあと</small></span>`;for(const i of wk){const d=new Date(ktDay(KT[i].open.mon));h+=`<span class="gktc lk"><img src="${ap(ktBoss(KT[i],i))}" alt=""><b>${KT[i].n}</b><small>${d.getMonth()+1}月${d.getDate()}日（月）に開く</small></span>`}
 return h+'</div>'+(odOpen()?'':'<p class="gsub" style="text-align:center;margin-top:10px">ぜんぶ越えると、月曜と金曜にかわる「お題」が始まる</p>')}
function ktMap(i){const back='<button data-kb="1" aria-label="一覧へ">◀</button>';if(i<0){odSet();const t=KT[G.od.mi];return worldV({a:t.a,t0:'お題',t:t.n,t1:odTxt(),l:back,r:'<span></span>',L:t.s.map((x,k)=>({sid:ODS+k,ok:true,done:!!G.od.d[k],nm:x.n,im:k===3?ktBoss(t,G.od.mi):'e'+x.w[0][1],big:k===3,st:G.od.d[k]?'越えた':'福玉10'})),foot:'<p class="gwf">4つ越えると、ふたつ星以上の福引券1枚</p>'})}
 const t=KT[i];let mx=0;for(const c of [1,2])if(ktN(i,c-1)===4)mx=c;const c=Math.min(mx,(G.ktc||{})[i]!=null?G.ktc[i]:mx),u='k'+(i+1);
 return worldV({a:t.a,t0:t.gm&&SHI?`<i class="gkj" style="background:${SHI.SK[t.gm.k].c}">${SHI.SK[t.gm.k].kj}</i>${SHI.SK[t.gm.k].n}`:'奇譚',t:t.n,t1:'目安Lv'+ST[ktSid(i,0,c)].lv+'・仲間'+KTM[c]+'体まで',l:back,r:'<span></span>',
  bar:mx?`<div class="gcrs">${[0,1,2].map(q=>`<button data-kc="${i}-${q}" class="${q===c?'on':''}" ${q>mx?'disabled':''}>冠${q+1}<small>${KTM[q]}体で</small></button>`).join('')}</div>`:'',
  L:t.s.map((x,k)=>{const sid=ktSid(i,k,c),s=ST[sid],ok=ktStOpen(i,k,c),w=ktWait(i,k),b=x.w.find(w=>w[5]&&w[5].big),e=x.w[0][1],sk=skOf(s,e);return {sid,ok,done:!!G.clr[s.id],nm:ok||!w?x.n:(d=>(d.getMonth()+1)+'/'+d.getDate()+'（'+DAYN[d.getDay()]+'）に開く')(w),im:k===3?ktBoss(t,i):'e'+e,sk:k!==3&&sk?`e${e}|${sk[1]}`:'',big:k===3,tag:s.rule?'条件':'',st:G.clr[s.id]?'越えた':''}}),
  foot:c?'<p class="gwf">冠'+(c+1)+'：一度勝った仲間は、ほかのステージではお休み（木刀は何度でも）</p>':U[u]?`<p class="gwf ${G.own[u]?'':'no'}"><img src="${iconOf(u)}" alt="">${G.own[u]?`「${U[u].n}」が仲間になった`:`4つ越えると「${U[u].n}」が仲間になる`}</p>`:''})}
const ktGift=s=>s.cr?'はじめて：玉'+(2+s.cr*2)+'・福玉10':'はじめて：福玉'+(s.k===3?30:15);
// 目安レベル：はじめたばかりの人（基本の仲間だけ）が、全員このレベルなら勝てる、として節を合わせた
const meyasu0=i=>1+40*Math.pow(i/47,1.4)+(i%4===3?3:0);
const meyasu=s=>{if(s.kt)return s.lv;if(!story(s))return null;const i=s.a*4+s.k;return Math.round(1+40*Math.pow(i/47,1.4)+(i%4===3?3:0))};
// 奇譚の経験：その節の目安レベルに合わせる
const ktXp=s=>120*Math.pow(s.lv,1.15);
const firstGy=s=>(10+5*s.a+(s.bs!=null?20:0))*(s.rule?2:1);
// 玉が出る：ふつうの節は地の色を1〜2個（主の節は＋2）、曜日の修行は決まった色をたくさん
function drops(s){const c=[0,0,0,0];if(s.tower){const n=2+(R()<.5?1:0);for(let i=0;i<n;i++)c[Math.floor(R()*4)]++}else if(s.daily!=null){const o=DLY[s.daily].orb,n=2+2*s.dq;if(o===-1){for(let i=0;i<4;i++)c[i]+=1+s.dq}else if(o!=null)c[o]+=n+1}else{c[orbOfArea(s.a)]+=1+(R()<.5?1:0)+(s.bs!=null?2:0)}for(let i=0;i<4;i++)G.orb[i]+=c[i];return c}
// 奇譚の編成は、物語の編成とは別に持つ（並べた順に、冠2は5体・冠3は4体まで出られる）
const teamKey=s=>s.kt?'kteam':'team',teamOf=s=>{if(!s.kt)return G.team;if(!G.kteam||!G.kteam.length)G.kteam=G.team.slice(0,6);const O=owned();return G.kteam=G.kteam.filter(k=>O[k])};
const fieldTeam=s=>{if(!s.kt)return G.team;const z=ktRest(s);return teamOf(s).filter(k=>ruleOk(s.rule,k)&&!z[k]).slice(0,s.tm)};
const prs0=s=>[...new Set(s.w.map(wPr).filter(Boolean))];
// 大風の地図だけ：仲間が軽いか重いか（軽いと飛ばされる）
const wtOf=(s,k)=>s&&s.gm&&s.gm.k==='kaze'?(U[k].c<300&&!(U[k].ab&&U[k].ab.nokb)?'軽':'重'):'';
let PMORE=0;
// 役割の内わけ（壁2・斬り手3…）。0の役割はうすく出す
const rolN=T=>{const n={};for(const k of T)n[rolOf(k)]=(n[rolOf(k)]||0)+1;return n},rolChips=T=>{const n=rolN(T);return ROLK.map(r=>`<span class="${n[r]?'':'z'}" style="--r:${ROL[r].c}">${ROL[r].n} ${n[r]||0}</span>`).join('')};
// 足りない役割は1つだけ知らせる（持っている仲間で直せるときだけ）
const rolMiss=(T,s,O)=>{const n=rolN(T),r=s&&s.rule||{},z=s?ktRest(s):{},can=q=>Object.keys(U).some(k=>O[k]&&rolOf(k)===q&&ruleOk(r,k)&&!z[k]&&!T.includes(k));if(!n.wall&&can('wall'))return '「壁」がいない。前で受けとめる子を入れよう';if(!n.big&&can('big'))return '「大物」がいない。ためて出す強い子を入れよう';if(!n.atk&&!n.far&&(can('atk')||can('far')))return '「斬り手」がいない。敵をたおす子を入れよう';return ''};
function prep(sid){if(sid===DOJO)dojoSet();if(ST[sid].od)odSet();const s=ST[sid];pg('gprep');const T=teamOf(s),FT=fieldTeam(s),prs=[...new Set(s.w.map(wPr).filter(Boolean))],hards=new Set(prs0(s).filter(p=>s.w.filter(w=>wPr(w)===p).every(w=>wo(w).hard))),some=new Set(s.w.filter(w=>wo(w).hard).map(wPr)),fl=s.w.some(wFly);
 const O=owned(),tips=prs.map(p=>{const have=Object.keys(U).filter(k=>(U[k].st||[]).includes(p)&&O[k]&&ruleOk(s.rule,k)&&!ktRest(s)[k]).sort((a,b)=>FT.includes(b)-FT.includes(a)||effL(b,O)-effL(a,O)).slice(0,7);return `<div class="gtipr"><b style="background:${PRC[p]}">${hards.has(p)?'極':''}${PRN[p]}</b><small>${hards.has(p)?'強い仲間でないと、ほとんど効かない':some.has(p)?'「極」の敵もいる。強い仲間を出そう':PRT[p]}</small><span>${have.map(k=>`<img src="${iconOf(k)}" class="${FT.includes(k)?'in':''}">`).join('')||'<em>強い仲間がまだいない</em>'}</span></div>`}).join('')+(fl&&!prs.includes('hi')?`<div class="gtipr"><b style="background:${PRC.hi}">空</b><small>近くを斬る仲間は届かない</small></div>`:'');
 const seen=new Set(),foes=s.w.filter(w=>{const id=w[1]+wPr(w)+(wo(w).big?'b':'')+(wo(w).hard?'h':'');if(seen.has(id))return false;seen.add(id);return true}).sort((a,b)=>!!wo(b).big-!!wo(a).big);
 const cap=ktCap(s),my=FT.length?Math.round(FT.reduce((a,k)=>a+Math.min(cap,effL(k,O)),0)/FT.length):0,me=meyasu(s);
 const fIm=w=>`<img src="${ap(wo(w).big&&kbArt(s,wo(w))||'e'+w[1])}"${skOf(s,w[1])&&!wo(w).n&&wo(w).pr==null?` data-sk="e${w[1]}|${skOf(s,w[1])[1]}"`:''} alt="">`,fNm=w=>skOf(s,w[1])&&!wo(w).n?(wo(w).pr&&wo(w).pr!==EV()[w[1]].pr?PRX[wo(w).pr]:'')+skOf(s,w[1])[0]:wName(w);
 // 上の絵：どこで、だれと戦うか
 $('#gprepT').innerHTML=`<div class="phd" style="background-image:linear-gradient(${SHD}.15),${SHD}.55) 75%,${YU?'#fff4e4':'#0b0811'}),url(${ap('g'+(s.a))})"><small>${s.kt?(s.od?'お題':'奇譚　'+KT[s.mi].n+(s.cr?'　冠'+(s.cr+1):'')):s.tower?'雲のはしご':s.dojo?'腕比べ大会':window.A[s.a].n}</small><h2>${s.n}</h2><div class="pfo">${s.bs!=null?`<span class="big"><img src="${ap(bsIm(s))}" alt=""><b>${bsN(s)}</b></span>`:''}${foes.slice(0,s.bs!=null?3:4).map(w=>`<span class="${wo(w).big?'big':''}">${fIm(w)}${wPr(w)?`<i style="background:${PRC[wPr(w)]}">${wo(w).hard?'極':''}${PRN[wPr(w)]}</i>`:wFly(w)?`<i style="background:${PRC.hi}">空</i>`:''}${wo(w).big?`<b>${fNm(w)}</b>`:''}</span>`).join('')}</div></div>${s.gm&&SHI?`<p class="pgm"><i class="gkj" style="background:${SHI.SK[s.gm.k].c}">${SHI.SK[s.gm.k].kj}</i>しかけ「${SHI.SK[s.gm.k].n}」</p>`:''}${s.q?`<p class="gq">${s.q}</p>`:''}${s.rule||s.od?`<p class="prl">条件：${s.od?odTxt():ruleTxt(s.rule)}</p>`:''}`;
 const zz=ktRest(s);$('#gprepU').className='pteam'+(FT.length<=6?' six':'');$('#gprepU').innerHTML=(s.kt?FT:G.team).map(k=>`<span class="${s.kt||ruleOk(s.rule,k)?'':'out'} ${isTF(k)?'tf':''}"><img src="${iconOf(k)}" alt="${U[k].n}"><b class="pnm">${nmS(k)}</b>${wtOf(s,k)?`<u class="gwt ${wtOf(s,k)==='軽'?'lt':''}">${wtOf(s,k)}</u>`:''}</span>`).join('')+'<span class="empty">＋</span>'.repeat(clamp((s.kt?s.tm:G.team.length<Object.keys(O).length?Math.min(10,G.team.length+1):G.team.length)-FT.length,0,s.kt?s.tm:1));
 $('#gprepR').innerHTML=FT.length&&Object.keys(O).length>=4?rolChips(FT):'';$('#gprepU').onclick=()=>teamPg(()=>prep(sid),s);
 // 気をつけることは1つだけ
 {const weak=FT.length&&my<me-1,need=[...hards].find(p=>!FT.some(k=>(U[k].st||[]).includes(p))),e=$('#gprepW');const t=!FT.length?'仲間を編成しよう':weak?`仲間が弱いかも（いまLv${my}・目安Lv${me}）`:need&&know(s)?`「${PRN[need]}」に強い仲間がいない`:rolMiss(FT,s,O);e.hidden=!t;e.innerHTML=t+(weak&&feat('up')&&FT.some(k=>canUp(k))?'<button id="gprepUp">強化へ</button>':'');if($('#gprepUp'))$('#gprepUp').onclick=()=>upPg()}
 // くわしく
 $('#gprepD').open=!!PMORE;$('#gprepD').ontoggle=()=>{PMORE=$('#gprepD').open?1:0};
 $('#gprepI').innerHTML=`${me?`<p class="gsub">目安Lv${me}　いまの編成は平均Lv${my}　気力${s.ki}${s.kt?`<br>このステージでは、どの仲間もLv${cap}までの力で戦う`:''}</p>`:''}${s.gm?gmMemo(KT[s.mi],s.mi):''}<div class="gene">${foes.map(w=>`<span class="${wo(w).big?'big':''}">${fIm(w)}<b>${fNm(w)}</b>${wPr(w)?`<i style="color:${PRC[wPr(w)]}">${wo(w).hard?'極':''}${PRN[wPr(w)]}</i>`:''}${wo(w).wz&&SHI?`<small class="gwz">わざ「${SHI.WZ[wo(w).wz].n}」 ${SHI.WZ[wo(w).wz].t}</small>`:EAB[w[1]]?`<small>${EAB[w[1]].t}</small>`:''}</span>`).join('')}${s.bs!=null?`<span class="big"><img src="${ap(bsIm(s))}"><b>${bsN(s)}</b><small>${BSK[s.bs].n}</small></span>`:''}</div>${know(s)?tips:'<p class="gsub">だれが役に立つかは、2回負けると教えてもらえる</p>'}${s.kt||s.tower||s.dojo?'':'<p class="gsub">★2 陣の体力を半分以上残す　★3 2分以内</p>'}`;
 skImg();
 {const L=kzHave(),e=$('#gkz');e.hidden=!L.length;if(L.length){const k=kzOf(s),z=KZT[k],au=!L.includes(G.kz);e.innerHTML=`<img src="${iconOf(k)}" alt=""><span><small>カイの神器${au?'（おすすめ）':''}</small><b style="color:${z.c}">${z.n}</b><em>${z.t}</em></span><i>変える</i>`;e.onclick=()=>kzPg(s,()=>prep(sid))}}
 $('#gprepEn').innerHTML=enView(FT);{const L=CNK.filter(cnOpen);$('#gcnk').innerHTML=L.length>1&&!(s.rule&&s.rule.nocn)?`<h3>奥義</h3><div class="gcnk">${L.map(c=>`<button data-c="${c.k}" class="${cnNow().k===c.k?'on':''}"><b>${c.n}</b><small>${c.t}</small></button>`).join('')}</div>`:'';document.querySelectorAll('#gcnk [data-c]').forEach(b=>b.onclick=()=>{G.cnk=b.dataset.c;gSave();prep(sid)})}
 $('#ggo').innerHTML=FT.length?`出陣！<small>気力${s.ki}</small>`:'編成しよう';$('#ggo').onclick=()=>FT.length?go(sid):teamPg(()=>prep(sid),s);$('#gedit').onclick=()=>teamPg(()=>prep(sid),s);$('#gprepB').onclick=homePg}
// カイの神器：仲間として集めた神器を1つ、カイも持つ。一閃の効き目が変わる
function kzPg(s,back){const L=kzHave(),bk=kzBest(s,L),pr=new Set(s.w.map(wPr).filter(Boolean)),bx=document.createElement('div');bx.className='gwzp';const O=Object.keys(KZT).filter(k=>!L.includes(k)).length;
 const row=(k,au)=>{const z=KZT[au?bk:k],on=au?!L.includes(G.kz):G.kz===k;return `<button data-kz="${au?'':k}" class="${on?'on':''}"><img src="${iconOf(au?bk:k)}" alt=""><span><b style="color:${z.c}">${au?'おすすめにまかせる':z.n}</b><small>${au?'いまは「'+z.n+'」':z.t}</small>${au?'':(z.st||[]).filter(p=>pr.has(p)).map(p=>`<i style="background:${PRC[p]}">このステージの「${PRN[p]}」に2倍</i>`).join('')}</span></button>`};
 bx.innerHTML=`<div class="gwzb kz"><h3>カイの神器</h3><p class="gsub">集めた神器を1つ持つと、一閃の効き目が変わる${O?`（あと${O}種ある）`:''}</p><div class="kzl">${row('',1)}${L.slice().sort((a,b)=>(a===bk?-1:0)-(b===bk?-1:0)||Object.keys(KZT).indexOf(b)-Object.keys(KZT).indexOf(a)).map(k=>row(k)).join('')}</div><div class="gbar"><button data-pc="1">とじる</button></div></div>`;
 bx.querySelectorAll('[data-kz]').forEach(b=>b.onclick=()=>{G.kz=b.dataset.kz||null;log('kz',G.kz||'-');gSave();snd('slash');bx.remove();back()});bx.querySelector('[data-pc]').onclick=()=>bx.remove();bx.onclick=e=>{if(e.target===bx)bx.remove()};document.body.appendChild(bx)}
const PRT={tetsu:'強い仲間でないと、ほとんど効かない（会心なら通る）',rei:'強い仲間でないと、半分しか効かない',hi:'空を飛ぶ。近くを斬る仲間は届かない',so:'倒しても一度よみがえる。強い仲間で倒すと、よみがえらない',ko:'殻があり、はじめの3回は効きにくい'};
function enView(team){const on=enOf(team),O=owned();const near=EN.filter(e=>!on.includes(e)&&e.u.some(k=>team.includes(k))&&e.u.every(k=>O[k]));return (on.length?`<p class="gen on">縁：${on.map(e=>`<b>${e.n}</b>（${e.t}）`).join('　')}</p>`:'')+(near.length?`<p class="gen">あと1体で：${near.map(e=>`${e.n}（${e.u.map(k=>U[k].n).join('＋')}）`).join('　')}</p>`:'')}
function teamView(sel){const O=owned();$(sel).innerHTML=G.team.map(k=>`<span class="gu ${isTF(k)?'tf':''}"><img src="${iconOf(k)}"><b>${(isTF(k)?'真・':'')+U[k].n}</b><small>Lv${effL(k,O)}　${U[k].c}</small></span>`).join('')+(G.team.length<10?`<span class="gu empty">あき ${10-G.team.length}</span>`:'')}
const statTxt=(k,O)=>{const d=U[k],m=mulL(effL(k,O))*(G.evo&&G.evo[k]&&canEvo(k)?1.6:1)*(isTF(k)?1.3:1);return `体力${Math.round(d.hp*m)}　攻撃${Math.round(d.atk*m)}${d.ar?'（範囲）':''}　届く${d.rng}　速さ${d.sp}　待ち${d.cd}秒`};
function teamSlot(i){G.teams=G.teams||[G.team.slice(),[],[]];G.teams[G.ts||0]=G.team.slice();G.ts=i;G.team=(G.teams[i]||[]).slice();if(!G.team.length)G.team=G.teams[0].slice();gSave()}
// 攻めと守りの棒（長さは√。仲間どうしを見くらべるため）
const pwBar=k=>{const d=U[k],a=d.atk*(d.ar?1.5:1)/d.ai,w=(v,m)=>Math.round(clamp(Math.sqrt(v/m),.05,1)*100);return `<span class="pw2"><span>攻<i><u style="width:${w(a,1800)}%;background:#ff8a5a"></u></i></span><span>守<i><u style="width:${w(d.hp*(d.ab&&d.ab.tough?1/d.ab.tough:1),4500)}%;background:#5aa9ff"></u></i></span></span>`};
let TFLT='';
const sortPick=(ks,s,O)=>{const need=s?needOf(s):null;return ks.slice().sort((a,b)=>(need?fitOf(b,need)-fitOf(a,need):0)||effL(b,O)-effL(a,O)||U[a].c-U[b].c)};
function teamPg(back,st,keep){pg('gteam');if(!keep)TFLT='';const key=st?teamKey(st):'team',mx=st&&st.kt?st.tm:10,kt=key==='kteam';if(kt)teamOf(st);else G.teams=G.teams||[G.team.slice(),[],[]];
 $('#gteamS').hidden=kt;$('#gteamS').innerHTML=[0,1,2].map(i=>`<button data-ts="${i}" class="${(G.ts||0)===i?'on':''}">編成${i+1}</button>`).join('');document.querySelectorAll('#gteamS [data-ts]').forEach(b=>b.onclick=()=>{teamSlot(+b.dataset.ts);teamPg(back,st)});
 const O=owned(),rule=st&&st.rule,F=TFLT,zz=st?ktRest(st):{};const all=Object.keys(U).filter(k=>O[k]);const pass=k=>!F||(ROL[F]?rolOf(k)===F:F==='ar'?U[k].ar:(U[k].st||[]).includes(F));
 // 並べ替えは開いたときだけ（押すたびに動くと、押しまちがえる）
 const ks=sortPick(all.filter(pass),know(st)?st:null,O).sort((a,b)=>(ruleOk(rule,b)&&!zz[b])-(ruleOk(rule,a)&&!zz[a])||G[key].includes(b)-G[key].includes(a));
 $('#gteamF').innerHTML=[['','すべて'],...ROLK.map(r=>[r,ROL[r].n]),['ar','範囲'],...Object.keys(PRN).map(p=>[p,PRN[p]+'に強い'])].map(([k,n])=>`<button data-f="${k}" class="${F===k?'on':''}"${ROL[k]?` style="box-shadow:inset 0 -3px 0 ${ROL[k].c}"`:''}>${n}</button>`).join('');document.querySelectorAll('#gteamF [data-f]').forEach(b=>b.onclick=()=>{TFLT=b.dataset.f;teamPg(back,st,1)});
 $('#gteamQ').hidden=!(st&&st.q);$('#gteamQ').textContent=st&&st.q||'';$('#gteamMx').innerHTML=mx+'体まで。押すと入れる・外す'+(all.some(k=>U[k].j)?'<br><u class="jg">神器</u> は、神器狩りで集めた神器。集めるほど仲間がふえる':'');
 const live=kt?G.kteam.filter(k=>ruleOk(rule,k)&&!zz[k]).slice(0,mx):null,held=kt?G.kteam.filter(k=>!live.includes(k)):[];
 const r=()=>{const T=live||G[key];$('#gteamL').innerHTML=ks.map(k=>{const d=U[k],on=T.includes(k),ok=ruleOk(rule,k)&&!zz[k];return `<button data-k="${k}" class="${on?'on':''} ${isTF(k)?'tfb':''} ${ok?'':'out'}"><img src="${iconOf(k)}"><b>${(isTF(k)?'真・':'')+d.n}${d.j?'<u class="jg">神器</u>':''}</b><small><i class="rtg" style="--r:${ROL[rolOf(k)].c}">${ROL[rolOf(k)].n}</i>費用${d.c}　Lv${effL(k,O)}　${d.st?d.st.map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join(''):''}</small>${pwBar(k)}<em>${ok?d.r:zz[k]?'「'+zz[k]+'」で勝って、お休み中':'このステージでは出られない'}</em></button>`}).join('');
  $('#gteamN').textContent=T.length+' / '+mx;$('#gteamR').innerHTML=rolChips(T);$('#gteamEn').innerHTML=enView(T);document.querySelectorAll('#gteamL [data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=T.indexOf(k);if(i>=0)T.splice(i,1);else if(T.length<mx)T.push(k);else{$('#gteamN').classList.remove('shake');void $('#gteamN').offsetWidth;$('#gteamN').classList.add('shake');toast(mx+'体で いっぱい。だれかを外してから入れよう',2200);return}if(kt)G.kteam=[...T,...held.filter(k=>!T.includes(k))];else G.teams[G.ts||0]=G.team.slice();gSave();r()})};
 r();$('#gteamB').onclick=()=>(back||homePg)();
 {const n=Object.keys(U).filter(k=>!O[k]).length;$('#gteamMiss').innerHTML=n?`まだいない仲間が ${n}体いる（「図鑑」で影が見られる）`:'すべての仲間がそろった！'}}
// ===== その節で役に立つ仲間（負けた画面・編成の並び順に使う）=====
function needOf(s){const n={st:{},fly:0,rush:0,big:0,sn:0};for(const w of s.w){const p=wPr(w),h=wo(w).hard;if(p)n.st[p]=Math.max(n.st[p]||0,h?3:1);if(wFly(w))n.fly=1;if(w[4]==='rush'||w[2]<=1.8&&!wo(w).big)n.rush=1;if(wo(w).big)n.big=1;if((wo(w).rng||0)>=300||w[1]===5)n.sn=1}if(s.bs!=null)n.big=1;n.rule=s.rule;n.v=s.v;if(s.gm&&s.gm.prs)for(const p of s.gm.prs)n.st[p]=Math.max(n.st[p]||0,2);return n}
// 仲間の持ち味。奇譚では、持ち味ごとの「勝ちやすさ」を節ごとに測った表（kitan.js の V）で、役に立つ仲間を決める
const TRT=[(d,k,n)=>(d.st||[]).some(p=>n.st[p]),d=>d.c<350,d=>d.c>=900,d=>d.sp>=90,d=>d.rng>=200,d=>d.ar,(d,k)=>WALLS.includes(k),d=>d.ab&&(d.ab.frz||d.ab.slow),d=>d.ab&&(d.ab.kn||d.ab.wave),d=>d.ab&&d.ab.gold];
function fitOf(k,n){const d=U[k];if(!ruleOk(n.rule,k))return -9;let v=0;if(n.v){TRT.forEach((f,i)=>{if(n.v[i]&&f(d,k,n))v+=n.v[i]/10});for(const p of d.st||[])v+=(n.st[p]||0)*.25;return v}for(const p of d.st||[])v+=n.st[p]||0;if(n.fly&&(d.rng>=150||(d.st||[]).includes('hi')))v+=.6;if(n.rush&&d.ar)v+=.8;if(n.sn&&(d.rng>=250||d.sp>=100))v+=.5;if(n.big&&d.ab&&(d.ab.boss||d.ab.weak))v+=.8;return v}
const whereOf=k=>{const d=U[k];if(d.ga)return '福引（'+(d.ga==='ub'?'みつ星':'ふたつ星')+'）';if(d.kn){const t=KT[d.kn-1];if(!ktOpen(d.kn-1))return t.open.mon?(q=>`${+q[1]}月${+q[2]}日に開く奇譚`)(t.open.mon.split('-')):'物語を進めると開く奇譚';return '奇譚「'+t.n+'」を越える'}if(d.ul)return '物語の '+d.ul+' を越える';if(d.evu||EVW.some(e=>e.u===k)){const i=EVW.findIndex(e=>e.u===k),n=((i-evNow())+EVW.length)%EVW.length;return 'イベント「'+EVW[i].n+'」（'+(n===0?'今週':n+'週あと')+'）'}return gaPool('ra').includes(k)?'福引（ひとつ星）か、神器狩り':'神器狩りの無銘'};
function wantView(s,team){const n=needOf(s),O=owned(),zz=ktRest(s),L=Object.keys(U).filter(k=>!zz[k]).map(k=>[k,fitOf(k,n)]).filter(x=>x[1]>=1);
 const have=L.filter(([k])=>O[k]&&!team.includes(k)).sort((a,b)=>b[1]-a[1]||effL(b[0],O)-effL(a[0],O)).slice(0,3),miss=L.filter(([k])=>!O[k]&&k!=='mumei'&&!(U[k].kn&&!ktOpen(U[k].kn-1))).sort((a,b)=>b[1]-a[1]||(U[a[0]].ga?0:1)-(U[b[0]].ga?0:1)).slice(0,3);
 const card=(k,b)=>`<div class="gwn"><button class="gwv" data-dx="${k}" aria-label="技を見る"><img src="${iconOf(k)}"><u>▶ 技</u></button><b>${U[k].n}</b><small>${(U[k].st||[]).map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join('')}${(U[k].st||[]).length?'に強い':U[k].ar?'範囲':U[k].rng>=250?'遠くから':U[k].sp>=100?'速い':''}</small>${U[k].c>wCap(1)?`<small class="gwc">かまどLv${1+Math.ceil((U[k].c-wCap(1))/450)}で出せる</small>`:''}${b}</div>`;
 return (have.length?`<h3>持っている仲間なら、この子が強い</h3><div class="gwns">${have.map(([k])=>card(k,`<button data-in="${k}">入れて挑む</button>`)).join('')}</div>`:'')+(miss.length?`<h3>まだいないけど、いたら心強い仲間</h3><div class="gwns">${miss.map(([k])=>card(k,`<em>${whereOf(k)}</em>${U[k].ga&&feat('ga')?`<button data-wish="${k}" class="${G.wish===k?'on':''}">${G.wish===k?'ねらい中':'ねらう'}</button>`:''}`)).join('')}</div>`:'')}
// いちばん役に立っていない仲間（壁いがい）と入れ替える
function swapIn(s,k){const all=s.kt?teamOf(s).slice():null,T=s.kt?fieldTeam(s):G.team,mx=s.kt?s.tm:10,n=needOf(s),O=owned();if(T.includes(k))return;if(T.length>=mx){const c=T.filter(x=>!WALLS.includes(x));const out=(c.length?c:T).slice().sort((a,b)=>fitOf(a,n)-fitOf(b,n)||effL(a,O)-effL(b,O))[0];T[T.indexOf(out)]=k}else T.push(k);if(s.kt)G.kteam=[...T,...all.filter(x=>!T.includes(x))].slice(0,12);else if(G.teams)G.teams[G.ts||0]=G.team.slice();gSave()}
// 強化の画面：1体につき「レベルを上げる」と「次の一歩」（進化→真の姿→本能の順）だけを見せる
function upPg(){pg('gup');log('pg','up');const O=owned(),mine=[...new Set([...G.team,...(G.kteam||[])])].filter(k=>O[k]),rest=Object.keys(U).filter(k=>O[k]&&!mine.includes(k)).sort((a,b)=>effL(b,O)-effL(a,O));let openRest=false;
 const orbT=c=>c.map((n,i)=>n?`<span class="${G.orb[i]>=n?'':'no'}"><img class="gorb" src="${ap(ORB[i].im)}">${n}</span>`:'').join('');
 const next=k=>{const L=lvOf(k);if(feat('evo')&&canEvo(k)&&!G.evo[k])return L>=10?{a:'e',c:evoCost(k),n:'進化する',t:'超神器の姿で1.6倍'}:null;if(!feat('evo')||L<MAXL)return null;if(!isTF(k))return {a:'tf',c:tfCost(k),n:'真の姿になる',t:ART2['t_'+k]?'新しい姿になり1.3倍':'金の光をまとい1.3倍'};return honOf(k)?{a:'done'}:{a:'h',c:honCost(k),n:'本能',t:'1つ選ぶ'}};
 const row=k=>{const L=lvOf(k),c=upCost(L),b=bonusOf(k,O),uo=upOrb(k,L),nx=next(k),can=nx&&nx.c&&nx.c.every((n,i)=>G.orb[i]>=n);return `<button data-k="${k}" class="${isTF(k)?'tf':''}" ${canUp(k)?'':'disabled'}><img src="${iconOf(k)}"><b>${isTF(k)?'真・':G.evo[k]?'超・':''}${U[k].n}</b><small>Lv${L}${b?`＋${b}`:''}${honOf(k)?'　本能「'+HON.find(h=>h.k===honOf(k)).n+'」':''}</small><em>${L>=MAXL2?'最大':'経験 '+c+(uo?orbT(uo):'')+' で、体力と攻撃 +'+Math.round((mulL(L+b+1)/mulL(L+b)-1)*100)+'%'}</em></button>`+(!nx||nx.a==='done'?'':nx.a==='h'?`<div class="ghon"><small>本能：1つ選ぶ ${orbT(nx.c)}</small>${HON.map(h=>`<button data-h="${k}:${h.k}" ${can?'':'disabled'}>${h.n}<i>${h.t}</i></button>`).join('')}</div>`:`<button class="gevo" data-${nx.a}="${k}" ${can?'':'disabled'}><b>${nx.n}</b><small>${orbT(nx.c)}　→ ${nx.t}</small></button>`)};
 const r=()=>{top();{const n=rankNow();$('#grank').innerHTML=`<b>なかよし度 ${n}</b>　<small>仲間みんなのレベルの合計。${G.rk+RKS>n?'あと'+(G.rk+RKS-n)+'で '+rkGift(G.rk+RKS).t:'ホームでごほうびを受け取れる'}</small>`}$('#gupAll').onclick=()=>{let n=0;for(let i=0;i<500;i++){const t=mine.filter(k=>lvOf(k)<MAXL).sort((a,b)=>lvOf(a)-lvOf(b))[0];if(!t||G.xp<upCost(lvOf(t)))break;G.xp-=upCost(lvOf(t));G.lv[t]=lvOf(t)+1;n++}gSave();r();if(n){log('up',n);snd('win')}};$('#gupAll').disabled=!mine.some(k=>lvOf(k)<MAXL&&G.xp>=upCost(lvOf(k)));
  $('#gbup').innerHTML=feat('evo')?BUP.map(b=>{const l=bupLv(b.k),c=bupCost(b.k,l),ok=l<10&&G.xp>=c.xp&&G.orb[c.o]>=c.orb;return `<button data-b="${b.k}" ${ok?'':'disabled'} class="gbupb"><b>${b.n}　${l}/10</b><small>${b.t}　${l<10?'経験'+c.xp+'・'+ORB[c.o].n+c.orb:'最大'}</small></button>`}).join(''):'';$('#gbupD').hidden=!feat('evo');document.querySelectorAll('#gbup [data-b]').forEach(x=>x.onclick=()=>{const k=x.dataset.b,l=bupLv(k),c=bupCost(k,l);if(l>=10||G.xp<c.xp||G.orb[c.o]<c.orb)return;G.xp-=c.xp;G.orb[c.o]-=c.orb;G.bup=Object.assign({},G.bup,{[k]:l+1});log('bup',k);gSave();r()});
  $('#gorbs').hidden=!feat('evo')&&!G.orb.some(n=>n>0);$('#gorbs').innerHTML=ORB.map((o,i)=>`<span><img class="gorb" src="${ap(o.im)}">${o.n} ${G.orb[i]}</span>`).join('　');
  $('#gupL').innerHTML=mine.map(row).join('');$('#gupR').hidden=!rest.length;$('#gupRn').textContent='ほかの仲間（'+rest.length+'体）';$('#gupRL').innerHTML=rest.map(row).join('');
  const q=(s,f)=>document.querySelectorAll('#gup '+s).forEach(f);
  q('[data-h]',b=>b.onclick=()=>{const [k,h]=b.dataset.h.split(':');if(!setHon(k,h))return;log('hon',k);r();bigReveal(k,false,false,()=>{},'本能にめざめた！',HON.find(x=>x.k===h).t)});
  q('[data-tf]',b=>b.onclick=()=>{const k=b.dataset.tf,tc=tfCost(k);if(lvOf(k)<MAXL||!tfOK(k)||!tc.every((n,i)=>G.orb[i]>=n))return;tc.forEach((n,i)=>G.orb[i]-=n);G.tf=Object.assign({},G.tf,{[k]:1});log('tf',k);gSave();r();bigReveal(k,true,false,()=>{},'真の姿！',(ART2['t_'+k]?'新しい姿になり':'金の光をまとい')+'、強さ1.3倍')});
  q('[data-e]',b=>b.onclick=()=>{const k=b.dataset.e,ec=evoCost(k);if(lvOf(k)<10||!ec.every((n,i)=>G.orb[i]>=n))return;ec.forEach((n,i)=>G.orb[i]-=n);G.evo[k]=1;log('evo',k);gSave();r();bigReveal(k,false,false,()=>{},'進化した！','超神器の姿になって、強さ1.6倍')});
  q('.glist>[data-k]',b=>b.onclick=()=>{if(doUp(b.dataset.k)){snd('dep');log('lv',b.dataset.k)}gSave();r()})};r()}
// ===== 合戦の福引（福玉は本編と同じもの）=====
// 季節の催しは koyomi.js（本編と同じ表）
const seaNow=()=>KY.sea(),seaLeft=KY.seaLeft;
const GA0=[{k:'ub',n:'みつ星（秘宝の付喪神）',p:.06,c:'#ff8af0'},{k:'ex',n:'ふたつ星（天の付喪神）',p:.24,c:'#ffd85a'},{k:'ra',n:'ひとつ星（神器の付喪神）',p:.70,c:'#9fe8ff'}];
const gaR=()=>{const x=seaNow();if(x&&x.ub2)return [{...GA0[0],p:.12},GA0[1],{...GA0[2],p:.64}];return GA0};let GA=GA0;
const gaPool=r=>r==='ra'?Object.keys(U).filter(k=>U[k].j&&!['mumei','tetsu1','tetsu2',...MOU].includes(k)):Object.keys(U).filter(k=>U[k].ga===r);
const puNow=()=>{const L=gaPool('ub'),w=weekNo();return [L[(w*2)%L.length],L[(w*2+1)%L.length]]},PUX=3;
const ubW=()=>{const L=gaPool('ub'),pu=puNow();return L.map(k=>[k,pu.includes(k)?PUX:1])};
function roll(sure){GA=gaR();let x=R();if(sure==='ub')x=R()*GA[0].p;else if(sure&&x>=GA[0].p+GA[1].p)x=GA[0].p+R()*GA[1].p;if(x<GA[0].p){const W=ubW(),T=W.reduce((a,b)=>a+b[1],0);let q=R()*T;for(const [k,w] of W){q-=w;if(q<0)return {k}}return {k:W[0][0]}}if(x<GA[0].p+GA[1].p){const L=gaPool('ex');return {k:L[Math.floor(R()*L.length)]}}
 {const L=gaPool('ra');return {k:L[Math.floor(R()*L.length)]}}}
// 仲間を1体もらう（はじめてなら編成の空きに入る）。もう持っていれば true
function gain(k){const was=G.own[k]||0;G.own[k]=was+1;if(!was&&G.team&&G.team.length<10&&!G.team.includes(k))G.team.push(k);return was>0}
// ねらい：1回引くごとに1たまり、ふたつ星は10・みつ星は30で、選んだ仲間を必ず迎えられる
const wishCost=k=>U[k].ga==='ub'?30:10;
function wishView(){const k=G.wish&&U[G.wish]&&U[G.wish].ga?G.wish:null,p=G.wp||0;if(!k)return `<div class="gnote"><b>ねらいの仲間</b><br><small>下の一覧から1体えらぶと、引いた回数がたまって必ず迎えられる（ふたつ星10回・みつ星30回）。いま ${p}回ぶん</small></div>`;const c=wishCost(k),ok=p>=c;return `<div class="gnote gwish"><img src="${iconOf(k)}"><div><b>ねらい：${U[k].n}</b><div class="gbarw"><i style="width:${Math.min(100,p/c*100)}%"></i></div><small>${ok?'迎えられる！':'あと'+(c-p)+'回引くと、必ず迎えられる'}</small></div><button id="gwishG" class="gbig" ${ok?'':'disabled'}>迎える</button></div>`}
function wishGet(){const k=G.wish,c=k&&wishCost(k);if(!k||(G.wp||0)<c)return;G.wp-=c;const dup=gain(k);G.wish=null;log('wishget',k);gSave();gaPg();bigReveal(k,U[k].ga==='ub',dup,()=>{},'迎えた！')}
function pullN(n){if(document.querySelector('#ggaR .gskip'))return;const c=n===1?120:1200;if(!addFuku(-c,'合戦の福引'))return KG.ask('福玉が足りない',`あと ${c-(mainS().gy||0)}個。福玉は、ステージや奇譚をはじめて越える・今日のおつとめ・スタンプでもらえます。`,[['わかった']]);const out=[];for(let i=0;i<n;i++){const sx=seaNow(),r=roll(n>1&&i===n-1?(sx&&sx.ub11?'ub':true):false);if(r.k)r.dup=gain(r.k);else if(r.xp)G.xp+=r.xp;else G.orb[r.orb]+=r.n;out.push(r)}G.pulls+=n;G.wp=(G.wp||0)+n;log('ga',n);G.xp+=100*n;gSave();gaPg();snd('win');
 $('#ggaR').innerHTML='<h3 style="width:100%">引いた結果</h3>'+out.map(r=>r.k?`<span class="gpr ${U[r.k].ga||''}" data-k="${r.k}" data-dup="${r.dup?1:0}"><img src="${iconOf(r.k)}"><b>${U[r.k].n}</b><small>${r.dup?'重なり ＋1':'あたらしい仲間！'}</small></span>`:r.xp?`<span class="gpr"><b>経験 ${r.xp}</b></span>`:`<span class="gpr"><img src="${ap(ORB[r.orb].im)}"><b>${ORB[r.orb].n}×${r.n}</b></span>`).join('');top();$('#ggaR').scrollIntoView({behavior:'smooth',block:'start'});reveal()}
// ===== 技の見本：福引・図鑑・負けた画面で、その仲間の攻撃を動かして見せる（まだいない仲間は影） =====
const wzName=k=>WZA&&WZA.W[k]?WZA.W[k][2]:'',wzCv=(k,sil)=>`<canvas class="gwzc" data-wz="${k}"${sil?' data-sil="1"':''}></canvas>`;
function wzRun(root){if(!WZA)return;root.querySelectorAll('canvas[data-wz]').forEach((c,i)=>{const k=c.dataset.wz;WZA.demo(c,{k,img:imK(k),rng:U[k].rng,ar:U[k].ar,sil:!!c.dataset.sil,bg:(Object.keys(U).indexOf(k)*5)%12})})}
function wzPop(k,o={}){const O=owned(),d=U[k],has=!!O[k],bx=document.createElement('div');bx.className='gwzp';const wb=()=>d.ga&&feat('ga')?`<button data-pw="1" class="${G.wish===k?'on':''}">${G.wish===k?'ねらい中（押すとやめる）':'この仲間をねらう'}</button>`:'';
 const v=()=>{bx.innerHTML=`<div class="gwzb">${wzCv(k,!has&&!o.show)}<b>${has||o.show?(isTF(k)?'真・':'')+d.n:'？？？'}</b><p class="gwzn">とっておき<b>「${wzName(k)}」</b></p><small>${(d.st||[]).map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join('')}${(d.st||[]).length?'に強い　':''}費用${d.c}　${d.r}</small>${has?'':`<em>${whereOf(k)}</em>`}<div class="gbar">${o.wish||!has?wb():''}<button data-pc="1">とじる</button></div></div>`;wzRun(bx);bx.querySelector('[data-pc]').onclick=()=>bx.remove();const w=bx.querySelector('[data-pw]');if(w)w.onclick=()=>{G.wish=G.wish===k?null:k;log('wish',G.wish||'-');gSave();snd('coin');v();if(o.after)o.after()}};
 log('wz',k);document.body.appendChild(bx);v();bx.onclick=e=>{if(e.target===bx)bx.remove()}}
// 福引の演出：1枚ずつ表に返す。ふたつ星は金、みつ星は虹に光る
function bigReveal(k,ub,dup,done,tt,sub){if(!tt){const q=document.createElement('div');q.className='gbq'+(ub?' ub':'');q.innerHTML='<div class="gbqo"></div><p>なにが出るかな…</p>';document.body.appendChild(q);snd('dep');setTimeout(()=>{q.classList.add('gold');snd('coin')},600);if(ub)setTimeout(()=>{q.classList.add('rain');snd('cn')},1100);setTimeout(()=>{q.remove();bigReveal(k,ub,dup,done,ub?'みつ星！':'ふたつ星！',sub)},ub?1700:1200);return}const o=document.createElement('div');o.className='gbr'+(ub?' ub':'');o.innerHTML=`<div class="gbrr"></div><div class="gbrc"><p class="gbrt">${tt||(ub?'みつ星！':'ふたつ星！')}</p>${WZA?wzCv(k):`<img src="${iconOf(k)}">`}<b>${(isTF(k)?'真・':G.evo&&G.evo[k]&&canEvo(k)?'超・':'')+U[k].n}</b><small>${sub||(dup?'重なり ＋1（強くなった）':'あたらしい仲間！')}</small><p class="gwzn">とっておき<b>「${wzName(k)}」</b></p><i>「${U[k].say||'よろしく！'}」</i><em>タップでつぎへ</em></div>`;document.body.appendChild(o);wzRun(o);snd('cn');if(ub)setTimeout(()=>snd('win'),350);let end=false;const fin=()=>{if(end)return;end=true;o.remove();done()};setTimeout(()=>o.onclick=fin,500)}
let revT=0;function reveal(){const tok=++revT;const L=[...document.querySelectorAll('#ggaR .gpr')];if(!L.length)return;L.forEach(e=>e.classList.add('hide'));let i=0;const sk=document.createElement('button');sk.className='gskip';sk.textContent='すべて見る';$('#ggaR').appendChild(sk);
 const show=()=>{if(tok!==revT||!sk.isConnected)return;if(i>=L.length){sk.remove();return}const e=L[i++];if((e.classList.contains('ub')||e.classList.contains('ex'))&&e.dataset.k){bigReveal(e.dataset.k,e.classList.contains('ub'),e.dataset.dup==='1',()=>{e.classList.remove('hide');e.classList.add('pop');if(tok===revT&&sk.isConnected)setTimeout(show,200)});return}if(L.length===1&&e.dataset.k&&e.dataset.dup!=='1'){bigReveal(e.dataset.k,false,false,()=>{e.classList.remove('hide');e.classList.add('pop');if(sk.isConnected)sk.remove()},'ひとつ星！');return}e.classList.remove('hide');e.classList.add('pop');if(e.classList.contains('ub')){snd('win');snd('cn')}else if(e.classList.contains('ex'))snd('coin');else snd('dep');setTimeout(show,e.classList.contains('ub')?900:e.classList.contains('ex')?450:250)};
 sk.onclick=()=>{i=L.length;L.forEach(e=>{e.classList.remove('hide');e.classList.add('pop')});sk.remove()};setTimeout(show,300)}
function gaPg(){pg('gga');log('pg','ga');GA=gaR();$('#ggaTk').hidden=!(G.tk>0);$('#ggaTk').innerHTML='福引券で引く（のこり'+(G.tk||0)+'枚）<br><small>ふたつ星以上が必ず出る</small>';$('#ggaTk').onclick=()=>{if(!(G.tk>0)||document.querySelector('#ggaR .gskip'))return;G.tk--;const r=roll(true);if(r.k)r.dup=gain(r.k);G.wp=(G.wp||0)+1;log('tk',r.k);G.xp+=100;gSave();gaPg();snd('win');$('#ggaR').innerHTML='<h3 style="width:100%">引いた結果</h3>'+`<span class="gpr ${U[r.k].ga||''}" data-k="${r.k}" data-dup="${r.dup?1:0}"><img src="${iconOf(r.k)}"><b>${U[r.k].n}</b><small>${r.dup?'重なり ＋1':'あたらしい仲間！'}</small></span>`;reveal()};const f=x=>(x*100).toFixed(2)+'%';
 $('#ggaT').innerHTML=`${seaNow()&&seaNow().ub2&&!seaNow().ub11?`<p class="gnote" style="background:#4a1f2a;color:#ffd8a8"><b>${seaNow().n}</b>：いまは<b>みつ星が2倍</b>出る（あと${seaLeft(seaNow())}日）</p>`:''}${seaNow()&&seaNow().ub11?`<p class="gnote" style="background:#4a1f2a;color:#ffd8a8"><b>${seaNow().n}</b>：10回引きの最後の1回は<b>みつ星が必ず出る</b>（あと${seaLeft(seaNow())}日）</p>`:''}${(()=>{const g=mainS().gy||0;return `<div class="gnote" style="font-size:15px">福玉 <b>${g}</b>　${g>=120?'<b style="color:#9fffb0">'+Math.floor(g/120)+'回引ける！</b>':'次の1回まで あと<b>'+(120-g)+'</b>'}<div style="height:8px;background:#2a1f3a;border-radius:4px;margin-top:4px"><div style="height:8px;width:${Math.min(100,g/120*100)}%;background:#ffd85a;border-radius:4px"></div></div><small>福玉は、ステージや奇譚をはじめて越える・おつとめ・スタンプ・なかよし度・大会でもらえる</small></div>`})()}${wishView()}<details class="gfine"><summary>？ 福引のきまり</summary><p class="gsub">福玉は神器狩りと同じもの。1回120、10回1200（10回目はふたつ星以上が必ず出る）。かならず仲間が1体出る。1回ごとにおまけの経験100。同じ仲間が出たら、その仲間が＋1強くなる（＋10まで）。<br>ねらいの仲間：福玉でも福引券でも、1回引くごとに1たまる。ふたつ星は10、みつ星は30で迎えられる（迎えると、そのぶん減る）</p></details>
 <p class="gnote">今週のピックアップ：<b>${puNow().map(k=>U[k].n).join('・')}</b>（みつ星の中で3倍出やすい）</p><div class="gpu2" id="ggaPu">${puNow().slice(0,2).map(k=>`<span>${wzCv(k)}<b>${nmS(k)}</b><small>「${wzName(k)}」</small></span>`).join('')}</div><details><summary>提供割合（どれが、どのくらい出るか）</summary><p class="gsub"><b>10回目と福引券の1回だけ</b>は、${seaNow()&&seaNow().ub11?'10回目：みつ星 100%。福引券：':''}みつ星 ${f(GA[0].p)}・ふたつ星 ${f(1-GA[0].p)}（ひとつ星は出ない）。ほかの回は、下のとおり</p>${GA.map(g=>{const L=gaPool(g.k);const W=g.k==='ub'?ubW():L?L.map(k=>[k,1]):null,T=W?W.reduce((a,b)=>a+b[1],0):1;return `<p style="color:${YU?({ub:'#c2347f',ex:'#a85a00',ra:'#2a6f9a'})[g.k]:g.c}"><b>${g.n}　${f(g.p)}</b></p>`+(W?`<p class="gsub">${W.map(([k,w])=>U[k].n+' '+f(g.p*w/T)).join('　')}</p>`:'')}).join('')}</details>
 <div class="gunits">${[...gaPool('ub'),...gaPool('ex')].map(k=>`<span data-w="${k}" class="gu ${G.own[k]?'':'miss'} ${G.wish===k?'wish':''}"><img src="${iconOf(k)}"><b>${U[k].n.replace(/「.*」/,'')}</b><small>${G.own[k]?'＋'+(G.own[k]-1):'まだ'}</small></span>`).join('')}</div>`;
 if($('#gwishG'))$('#gwishG').onclick=wishGet;const again=()=>{const h0=$('#ggaR').innerHTML,pgE=$('#gga'),y=pgE.scrollTop;gaPg();$('#ggaR').innerHTML=h0;document.querySelectorAll('#ggaR .gskip').forEach(x=>x.remove());document.querySelectorAll('#ggaR .hide').forEach(x=>x.classList.remove('hide'));pgE.scrollTop=y};document.querySelectorAll('#ggaT [data-w]').forEach(e=>e.onclick=()=>wzPop(e.dataset.w,{wish:1,show:1,after:again}));{const e=$('#ggaPu');if(e){wzRun(e);e.querySelectorAll('canvas').forEach(c=>c.onclick=()=>wzPop(c.dataset.wz,{wish:1,show:1,after:again}))}}$('#gga1').onclick=()=>pullN(1);$('#gga10').onclick=()=>pullN(10);$('#ggaR').innerHTML=''}
// ===== 狸の旅：黄金狸を旅に出すと、経験・玉・福玉を持ち帰る（一度に1匹）=====
const TABI=[{h:1,gy:1},{h:3,gy:4},{h:8,gy:12}];
const maxArea=()=>{let a=0;for(const s of ST)if(story(s)&&G.clr[s.id])a=Math.max(a,s.a);return a};
function tabiGo(i){if(G.tabi)return;const t=TABI[i];G.tabi={end:Date.now()+t.h*3600e3,i,a:maxArea()};gSave();tabiView();}
function tabiGift(t){const T=TABI[t.i],xp=Math.round(250*T.h*(1+.3*t.a)),c=[0,0,0,0];const top=orbOfArea(t.a);for(let k=0;k<T.h;k++)c[Math.floor(R()*(top+1))]++;return {xp,c,gy:T.gy}}
function tabiGet(){const t=G.tabi;if(!t||Date.now()<t.end)return;const r=tabiGift(t);G.xp+=r.xp;r.c.forEach((n,i)=>G.orb[i]+=n);const gy=addFuku(r.gy,'狸の旅のおみやげ')?r.gy:0;G.tabi=null;gSave();top();tabiView(`狸が帰ってきた！　経験 +${r.xp}　${r.c.map((n,i)=>n?ORB[i].n+'×'+n:'').filter(Boolean).join('・')}${gy?'　福玉 +'+gy:''}`)}
function tabiView(msg){const e=$('#gtabi');if(!e)return;e.hidden=!feat('tabi');if(e.hidden)return;const t=G.tabi;
 if(!t){e.innerHTML=`<img src="${ap('k0')}"><div><b>狸の旅</b><small>${msg||'旅に出すと、おみやげを持って帰ってくる'}</small><span>${TABI.map((x,i)=>`<button data-t="${i}">${x.h}時間</button>`).join('')}</span></div>`;e.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>tabiGo(+b.dataset.t));return}
 const left=t.end-Date.now();if(left<=0){e.innerHTML=`<img src="${ap('k3')}"><div><b>狸が帰ってきた！</b><span><button id="gtabiG" class="gbig">おみやげを受け取る</button></span></div>`;$('#gtabiG').onclick=tabiGet;return}
 const mm=Math.ceil(left/60e3),h=Math.floor(mm/60),m=mm%60;e.innerHTML=`<img src="${ap('k1')}"><div><b>狸は旅の途中</b><small>あと ${h?h+'時間':''}${m||!h?m+'分':''}で帰ってくる</small></div>`}
// 仕組みを少しずつ開く（はじめての子どもが迷わないように）
const UNL=[{k:'auto',at:'4-4',n:'おまかせ（一度越えたステージを、自動で戦ってくれる）'},{k:'up',at:'1-1',n:'強化（経験で仲間のレベルを上げる）'},{k:'mis',at:'1-2',n:'毎日のおつとめ（福玉がもらえる）'},{k:'ga',at:'1-3',n:'合戦の福引（新しい仲間）。はじめてのおくりもの：ふたつ星以上が必ず出る福引券1枚！'},{k:'tabi',at:'2-2',n:'狸の旅（おみやげ）'},{k:'end',at:'6-4',n:'雲のはしごと、腕比べ大会'},{k:'evo',at:'3-4',n:'進化（超神器の姿で1.6倍）'}];
const feat=k=>{const u=UNL.find(x=>x.k===k);return !u||!!G.clr[u.at]};
function misView(){const e=$('#gmis');if(!e)return;e.hidden=!feat('mis');const dn=MIS.filter(m=>(G.misd||{})[m.k]).length;e.innerHTML=`<b>今日のおつとめ</b>　${dn}/${MIS.length} 達成 <small class="gfa">▼ くわしく</small><div class="gfold">`+MIS.map(m=>`${(G.misd||{})[m.k]?'✔':'・'}${m.n}（${Math.min(m.goal,(G.mis||{})[m.k]||0)}/${m.goal}）福玉${m.gy}`).join('<br>')+'</div>';e.onclick=()=>e.classList.toggle('open')}
// ===== 図鑑：仲間（せりふつき）と、出会った敵（特技つき）=====
function dexPg(){pg('gdex');log('pg','dex');const O=owned(),ks=Object.keys(U),have=ks.filter(k=>O[k]).length,E2=EV(),se=G.seen||{},sb=G.seenB||{};
 const grp=[['はじめの仲間・基本',k=>!U[k].j&&!U[k].ga&&!U[k].evu&&!U[k].kn],['神器（神器狩りで手に入る）',k=>!!U[k].j],['天の付喪神（ふたつ星）',k=>U[k].ga==='ex'],['秘宝の付喪神（みつ星）',k=>U[k].ga==='ub'],['イベント限定',k=>!!U[k].evu],['奇譚の仲間',k=>!!U[k].kn]];
 let h=`<p class="gsub">押すと、攻撃のしかたと「とっておき」が見られる<br>仲間 ${have} / ${ks.length}　敵 ${Object.keys(se).length} / ${E2.length}　主 ${Object.keys(sb).length} / 12</p>`;
 for(const [n,f] of grp){const L=ks.filter(f);h+=`<h3>${n}　${L.filter(k=>O[k]).length}/${L.length}</h3><div class="gdexL">`+L.map(k=>{const d=U[k];return O[k]?`<div class="gdx" data-dx="${k}"><u>▶ 技</u><img src="${iconOf(k)}"><b>${(isTF(k)?'真・':G.evo&&G.evo[k]&&canEvo(k)?'超・':'')+d.n}</b><small>${d.r}</small>${d.say?`<i>「${d.say}」</i>`:''}</div>`:`<div class="gdx no" data-dx="${k}"><u>▶ 技</u><img src="${iconOf(k)}"><b>？？？</b><small>${d.kn?'奇譚「'+KT[d.kn-1].n+'」で':d.ga?'合戦の福引で':d.evu||d.ul?'ステージやイベントで':'神器狩りで'}手に入る</small></div>`}).join('')+'</div>'}
 h+=`<h3>敵</h3><div class="gdexL">`+E2.map((e,i)=>se[i]?`<div class="gdx"><img src="${ap('e'+(i))}"><b>${e.n}</b><small>${e.pr?PRN[e.pr]+'　':''}${e.fly?'空を飛ぶ　':''}${EAB[i]?EAB[i].t:''}</small></div>`:`<div class="gdx no"><img src="${ap('e'+(i))}"><b>？？？</b></div>`).join('')+'</div>';
 h+=`<h3>主</h3><div class="gdexL">`+BV().map((b,i)=>sb[i]?`<div class="gdx"><img src="${ap('b'+(i))}"><b>${b.n}</b><small>${BSK[i].n}</small></div>`:`<div class="gdx no"><img src="${ap('b'+(i))}"><b>？？？</b></div>`).join('')+'</div>';
 $('#gdexT').innerHTML=h;document.querySelectorAll('#gdexT [data-dx]').forEach(e=>e.onclick=()=>wzPop(e.dataset.dx));$('#gdexB').onclick=homePg}
function nextMain(){for(let i=0;i<ST.length;i++){const x=ST[i];if(!plain(x)||x.rule)continue;if(x.ch2&&!G.clr['12-4'])break;if(!G.clr[x.id])return i}return -1}
// 遊び方
const HELP=[['勝ち方','①はじめに「かまど」を上げる（だんごが速くたまるようになる）　②敵が来たら「壁」を出して、せき止める（壁がいないと、どんどん押しこまれる）　③壁のうしろから「斬り手」「遠く」でけずる　④だんごをためて「大物」を出す　⑤大物が出ると「攻めどき」。仲間をまとめて出して、一気に押す'],['合わせ技と作戦','敵をなぞる時に<b>仲間もいっしょになぞる</b>と、その仲間が技を出す（頭に「技」の印が出ている仲間だけ。出したあとは少し休む）。<b style="color:#5aa9ff">壁</b>＝盾で押し返して回復　<b style="color:#ff8a5a">斬り手</b>＝強い一太刀　<b style="color:#8fe07a">遠く</b>＝斬った敵をねらい撃ち　<b style="color:#c99bff">助っ人</b>＝止める・治す・だんご　<b style="color:#ffc83a">大物</b>＝まわりごと大技。役割のちがう仲間がそろうほど強い（五役で2.8倍）。<br>戦っていると、左上の<b>「次の作戦」</b>がたまる（敵を倒すと速い）。いっぱいになると、3つから1つえらべる。その戦いの間、ずっと効く。えらんだ作戦の印を押すと、何の作戦かが出る'],['仲間の役割','<b style="color:#5aa9ff">壁</b>＝安くてかたい。攻撃はほとんどない。<b>敵を止められるのは壁だけ</b>なので、切らさずに出し続ける<br><b style="color:#ff8a5a">斬り手</b>＝攻撃が高いけれど、もろい。壁のうしろで使う<br><b style="color:#8fe07a">遠く</b>＝うしろから撃つ。空の敵にも届く<br><b style="color:#c99bff">助っ人</b>＝止める・治す・だんごをふやす<br><b style="color:#ffc83a">大物</b>＝高くて、なかなか出せない。出ると流れが変わる。'],['戦い方','下のボタンを押すと、だんごを使って仲間が出る。仲間は上へ歩いて、敵の陣をこわせば勝ち。カイの陣がこわされたら負け。ボタンを長押しすると、その仲間の説明が出る'],['仲間はどこから来る？','神器狩りで集めた神器は、そのまま合戦の仲間になる（覚醒と重ねのぶん、レベルも上がる）。ほかに、ステージを越えると加わる仲間、福引の仲間、イベントと奇譚の仲間がいる。物語でも奇譚でも、同じ仲間を使える'],['とっておき','どの仲間も、出てすぐの攻撃と、そのあと5回に1回は「とっておき」を出す。金の輪がちぢんだら合図。いつもより強く、届く敵みんなに当たる。どんな技かは、図鑑で動かして見られる'],['一閃（いっせん）','敵の上を指でなぞると、カイが斬る。左下の炎を1つ使う。炎は少したつと、1つずつもどる。すぐに続けてなぞると「二の太刀」「三の太刀」と大きくなる。でも炎を使い切ると、大技を止められない'],['カイの神器','仲間として集めた神器を、カイも1つ持てる。持つ神器で一閃が変わる（火の道が残る・こおらせる・長くとどく・だんごがふえる など）。出陣の画面で選ぶ'],['大技を止める','強い敵が赤く光って輪が出たら、大技の合図。輪が消える前に、その敵を指でなぞって斬ると止まる。しばらく、こちらの攻撃がよく効く。奥義でも止まる'],['敵の隊長と攻めどき','敵は波になって来る。波の先頭の「隊長」は、大技で仲間をなぎはらう。倒すか、こちらの「大物」を出すと「攻めどき」。少しの間、仲間がみんな速く強くなる'],['総攻撃（そうこうげき）','敵の陣を半分けずると、大将が群れをつれて出てくる。奥義と炎を残しておこう。カイの陣があと少しになると、一度だけ奥義と炎が満タンになる'],['だんごとかまど','だんごは時間でたまる。「かまど」を上げると、たまる速さと上限が上がる。はじめにかまどを上げると、あとが楽'],['奥義（おうぎ）','ボタンが光ったら撃てる。カイの技で敵をまとめてふっとばす。ステージを進むと、ほかの奥義も選べる'],['しるし（敵の頭の字）','鉄（てつ）・霊（れい）・空（そら）・蘇（よみがえり）・甲（こう）。そのしるしに「強い」仲間なら、傷が3倍で、受ける傷は半分。出陣の画面に、強い仲間が出る'],['空を飛ぶ敵','近くを斬る仲間は届かない。遠くから打つ仲間（届く距離150以上）か、空に強い仲間で'],['主','敵の陣が削れると出てくる。それぞれの大技を持っている。倒すと敵の陣が大きく揺らぐ'],['縁（えん）','決まった2体を一緒に編成すると、全体が少し強くなる。編成の画面に「あと1体で」が出る'],['奇譚（きたん）','物語とは別の、小さな地図。どれから挑んでもいい。出せる仲間は6体まで。地図ごとに<b>ふしぎなしかけ</b>が1つあり、遊び方が変わる。どんなしかけかは、一度戦うと「わかったこと」に書かれる。だれが役に立つかは、2回負けると教えてもらえる。「極（きわみ）」の敵は、そのしるしに強い仲間でないとほとんど効かない。4つ越えると、親玉が小さくなって仲間になり、「冠2」「冠3」に挑める。出せる仲間が減り、一度勝った仲間は残りのステージでお休みになるので、いろんな仲間を育てよう。新しい奇譚は毎週月曜に開き、水曜と金曜に1つずつふえる。開いている奇譚をぜんぶ越えると、月曜と金曜にかわる「お題」が始まる'],['強化と「次の一歩」','勝つと経験がたまる。「強化」で仲間のレベルを上げる。Lv10で進化（神器だけ）、Lv30で真の姿、そのあと本能と、玉で強くなる'],['なかよし度','仲間みんなのレベルの合計。25ごとにごほうび、50ごとに気力の上限が1増える'],['雲のはしごと腕比べ大会','6-4のあとに開く。はしごはどこまでのぼれるか。大会は週替わりの相手に2分で点数を競う'],['奇譚の奥義と、親玉のわざ','奇譚では、奥義にしかけごとの使い道がつく。使いどきになると、ボタンの名前が変わる。4つ目のステージの親玉は、3秒ためてから大きなわざを出す。ボタンが「止めろ！」に変わったら、奥義で止めよう。止めると親玉がひるんで傷が2.4倍になり、奥義も早くもどる。止められないと、親玉が強くなる'],['福引','福玉で新しい仲間を引く。いつも仲間が1体出る。同じ仲間が出たら＋1強くなる。「ねらう」を押した仲間は、引いた回数がたまると必ず迎えられる。どれがどのくらい出るかは「提供割合」で見られる'],['毎日のこと','気力（きりょく）は1分に1回復。毎日のおみやげ・ログインスタンプ・おつとめ・修行・狸の旅・週替わりのイベントがある']];
function helpPg(){pg('ghelp');log('pg','help');$('#ghelpT').innerHTML=HELP.slice(0,3).map(([h,t])=>`<h3>${h}</h3><p class="ghelp">${t}</p>`).join('')+`<h3>くわしく</h3><p class="gsub">知りたい所を押すと開く</p>`+HELP.slice(3).map(([h,t])=>`<details class="ghd"><summary>${h}</summary><p class="ghelp">${t}</p></details>`).join('')+(window.YU?`<h3>見た目</h3><div class="gts"><button data-yu="1" class="${YU?'on':''}">ゆるふわの国</button><button data-yu="0" class="${YU?'':'on'}">もとの絵</button></div><p class="ghelp">変わるのは絵と色と音だけ。強さや進み具合は同じ</p>`:'');document.querySelectorAll('#ghelpT [data-yu]').forEach(b=>b.onclick=()=>{gSave();window.YU.set(b.dataset.yu==='1');location.reload()});$('#ghelpB').onclick=homePg}
// なかよし度：持っている仲間全員のレベルの合計。25ごとにごほうび、50ごとに気力の上限+1
const RKS=25,rkGift=r=>r%100===0?{tk:1,t:'福引券1枚'}:{gy:r<500?10:20,t:'福玉'+(r<500?10:20)};
function rankNow(){const O=owned();let n=0;for(const k in O)n+=lvOf(k);return n}
function rankCheck(){const r=rankNow();G.rkv=r;const got=[];if(G.rk==null)G.rk=Math.max(0,Math.floor(r/RKS)*RKS-10*RKS);while(G.rk+RKS<=r&&got.length<200){G.rk+=RKS;const g=rkGift(G.rk);if(g.tk)G.tk=(G.tk||0)+g.tk;if(g.gy)addFuku(g.gy,'なかよし度'+G.rk+'のごほうび');got.push(g.t)}
 if(got.length)gSave();const e=$('#grank');if(e){const nx=G.rk+RKS;e.innerHTML=`<b>なかよし度 ${r}</b>　<small>仲間みんなのレベルの合計。あと${nx-r}で ${rkGift(nx).t}</small>`}return G.clr['2-2']?got:[]}
// しばらくして消える知らせ
let toT=0;function toast(h,ms){const e=$('#gdaily');e.hidden=false;e.innerHTML=h;e.onclick=()=>e.hidden=true;clearTimeout(toT);toT=setTimeout(()=>e.hidden=true,ms||4500)}
function homePg(){const rg=rankCheck();tstView();misView();tabiView();pg('ghome');if(rg.length)toast(`<b>仲間が育ったごほうび！</b>　${(()=>{let g=0,t=0;for(const x of rg){const m=x.match(/福玉(\d+)/);if(m)g+=+m[1];else t++}return [g?'福玉+'+g:'',t?'福引券'+t+'枚':''].filter(Boolean).join('・')})()}`);
 {const n=nextMain(),e=$('#gnext');if(n>=0){const x=ST[n];e.innerHTML=`<b><small>${Object.keys(G.clr).length?'つづきから':'はじめる'}</small>${x.id}　${x.n}</b><span>出陣の準備へ ▶</span>`;e.onclick=()=>{WA=n<48?n>>2:12+((n-C2START)>>2);G.mtab=n<48?'st':'s2';prep(n)}}else{const ki=KT.findIndex((t,i)=>ktOpen(i)&&[0,1,2,3].some(k=>!G.clr[ktId(i,k,0)]&&ktStOpen(i,k,0)));if(ki>=0){const k=[0,1,2,3].find(k=>!G.clr[ktId(ki,k,0)]&&ktStOpen(ki,k,0)),q=ktSid(ki,k,0);e.innerHTML=`<b><small>つぎは</small>奇譚「${KT[ki].n}」</b><span>出陣の準備へ ▶</span>`;e.onclick=()=>{G.mtab='kt';KSEL=ki;prep(q)}}else{e.innerHTML='<b><small>つぎは</small>雲のはしご</b><span>'+((G.tw||0)+1)+'段目に挑む ▶</span>';e.onclick=()=>{G.mtab='end';towerSet((G.tw||0)+1);prep(TOWER)}}}}
 {const x=seaNow(),e=$('#gsea');if(e){e.textContent=x?`${x.n}　あと${seaLeft(x)}日`:''}}
 $('#gtoUp').hidden=!feat('up');$('#gtoGa').hidden=!feat('ga');$('#gtoUp').classList.toggle('dot',G.team.some(k=>canUp(k)));$('#gtoGa').classList.toggle('dot',(G.tk||0)>0||(mainS().gy||0)>=150);mapPg()}
// 戦いを始める
function go(sid){kiTick();const s=ST[sid];if(G.ki<s.ki){const m=mainS();KG.ask('気力が足りない',`いま ${G.ki}、この戦いは ${s.ki}。あと${s.ki-G.ki}分たつと、出陣できます（1分に1ずつもどる）。`,(m.gy||0)>=30?[['福玉30で、いま全部もどす',()=>{if(!addFuku(-30,'合戦の気力を回復'))return;G.ki=Math.max(G.ki,KIMAX());G.kt=Date.now();gSave();top();go(sid)}],[`待つ（いまの福玉 ${m.gy||0}）`]]:[['わかった']]);return}if(!fieldTeam(s).length){KG.ask('仲間がいない','このステージに出せる仲間を、編成に入れよう。',[['わかった']]);return}
 if(s.daily!=null){const n=G.dtry[s.id]||0;if(n>=3){KG.ask('今日は、ここまで','この修行は1日3回。明日になると、また遊べます。',[['わかった']]);return}G.dtry[s.id]=n+1}
 G.ki-=s.ki;if(G.ki<KIMAX()&&G.ki+s.ki>=KIMAX())G.kt=Date.now();log('go',s.id);gSave();battle(sid,fieldTeam(s));B.kn=know(s);B.ts=tsOf();GPT=0;$('#gfd').hidden=true;pg('gbt');fit();
 $('#gunits').classList.toggle('six',B.team.length===6);B.team=byRol(B.team);$('#gunits').innerHTML=B.team.map(k=>`<button data-k="${k}" class="r-${rolOf(k)}" style="--r:${ROL[rolOf(k)].c}" aria-label="${U[k].n}"><u>${ROL[rolOf(k)].n}</u><img src="${iconOf(k)}"><b>${U[k].c}</b></button>`).join('');$('#gmoney').innerHTML='<div class="mgb"><i></i><u></u><b></b></div><em></em>';
 document.querySelectorAll('#gunits [data-k]').forEach(b=>{let tm=0,lp=false;const tip=$('#gtip');b.onpointerdown=()=>{lp=false;GPT=1;tm=setTimeout(()=>{lp=true;const d=U[b.dataset.k];tip.hidden=false;tip.innerHTML=`<b>${(isTF(b.dataset.k)?'真・':G.evo&&G.evo[b.dataset.k]&&canEvo(b.dataset.k)?'超・':'')+d.n}</b>　<i class="rtg" style="--r:${ROL[rolOf(b.dataset.k)].c}">${ROL[rolOf(b.dataset.k)].n}</i>費用${d.c}　待ち${Math.round(d.cd)}秒<br>${ROL[rolOf(b.dataset.k)].t}<br>${d.r}`},450)};const up=()=>{clearTimeout(tm);setTimeout(()=>GPT=0,60);setTimeout(()=>tip.hidden=true,lp?1200:0)};b.onpointercancel=up;b.onpointerup=up;b.onpointerleave=up;b.onclick=()=>{if(lp){lp=false;return}deploy(b.dataset.k)};b.oncontextmenu=e=>e.preventDefault()});
 {const ok=!!G.clr['4-4']&&(!!G.clr[ST[sid].id]||!!ST[sid].dojo)&&!ST[sid].tower;const ab=$('#gauto');ab.hidden=!ok;ab.textContent='自動';ab.classList.remove('on');ab.onclick=()=>{B.auto=!B.auto;ab.classList.toggle('on',!!B.auto);ab.textContent=B.auto?'自動中':'自動'}}
 $('#gwal').onclick=()=>wallet();$('#gx2').textContent=G.x2?'2倍':'1倍';$('#gx2').onclick=()=>{G.x2=!G.x2;log('x2',G.x2?1:0);gSave();$('#gx2').textContent=G.x2?'2倍':'1倍'};$('#gcn').onclick=()=>{if(cannon())B.cnFlash=.8};$('#gquit').onclick=()=>{if(!B||B.state!=='play')return;const B0=B,p0=B.pause;B.pause=1;KG.ask('退却する？','使った気力は、もどりません。',[['たたかいを続ける',()=>{if(B===B0)B.pause=p0}],['退却する',()=>{if(B!==B0||B.state!=='play')return;log('quit',Math.round(B.t));$('#grev').hidden=true;$('#gfd').hidden=true;B.pause=0;B.quit=1;B.state='lose'}]])};
 fit(); // 出撃のボタンを並べたあとに測り直す（前に測ると、戦場の高さがずれて、なぞった所と当たる所がちがってしまう）
 last=0;bgmStart();if(!raf)raf=requestAnimationFrame(loop)}
// 勝ったときのごほうび（本番と測る道具で同じものを使う）
function winAward(s,t,hbf){let gy0=0;const was=s.tower?0:s.od?(G.od.d[s.k]?1:0):G.clr[s.id]||0,n=1+(hbf>=.5?1:0)+(t<=120?1:0);if(!s.tower&&!s.dojo&&!s.od)G.clr[s.id]=Math.max(was,n);let sg=0;
 if(plain(s)&&n>was){for(let q=Math.max(2,was+1);q<=n;q++)sg+=q===2?5:10;if(sg&&!addFuku(sg,'合戦 '+s.id+' ★'))sg=0}
 misAdd('win',1);if(s.daily!=null)misAdd('dly',1);
 const nu=Object.keys(U).filter(k=>U[k].ul===s.id&&!was);const nf=was?[]:FDK.filter(k=>FD[k].at===s.id).map(k=>({n:'作戦「'+FD[k].n+'」が、合戦で出るように（'+FD[k].t+'）'})).concat(UNL.filter(u=>u.at===s.id)).concat(KT.filter(t=>t.open.clr===s.id).map(t=>({n:'奇譚「'+t.n+'」に挑める'+(s.id==='2-4'?'（どれからでも挑める小さな地図。ステージごとに効く仲間がちがう）':'')})));const tkg=!was&&s.bs!=null&&plain(s)?1:0;if(tkg)G.tk=(G.tk||0)+1;if(nf.some(u=>u.k==='ga'))G.tk=(G.tk||0)+1;for(const k of nu)if(G.team.length<10&&!G.team.includes(k))G.team.push(k);
 let xp=s.kt?Math.round(ktXp(s)*(was?.3:2)):s.tower?Math.round(600*s.m):s.evw!=null?Math.round(300*s.m):s.daily!=null?Math.round(DLY[s.daily].xp*(1+s.dq)*xpF()):Math.round(220*(s.m0||s.m)*(was?1:3)*xpS(s));xp=Math.round(xp*((seaNow()||{}).xp||1));G.xp+=xp+Math.round(xp*trB('xp'));
 if(s.tower){G.tw=Math.max(G.tw||0,s.fl);if(s.fl%10===0&&!(G.twg||{})[s.fl]){G.twg=Object.assign({},G.twg,{[s.fl]:1});const g3=20+s.fl;if(addFuku(g3,'雲のはしご '+s.fl+'段目'))gy0+=g3}}
 let tq=0;if(s.ch2){G.tr=G.tr||{};const q=n>=3?2:1;if((G.tr[s.id]||0)<q){G.tr[s.id]=q;tq=q}}
 let gy=0;if(!was&&plain(s)){gy=firstGy(s);if(!addFuku(gy,'合戦 '+s.id+' はじめて'))gy=0}
 if(s.evw!=null){const wk=weekNo();G.evc=G.evc&&G.evc.wk===wk?G.evc:{wk,d:{}};if(!G.evc.d[s.id]){G.evc.d[s.id]=1;const g2=EVQ[s.eq].gy;if(addFuku(g2,'イベント '+s.n))gy+=g2}const e=EVW[s.evw];G.evg=G.evg||{};if(s.eq===2&&!G.evg[e.n]){G.evg[e.n]=1;G.own[e.u]=(G.own[e.u]||0)+1;nu.push(e.u);if(G.team.length<10&&!G.team.includes(e.u))G.team.push(e.u)}}
 const kob=[0,0,0,0];if(s.kt&&s.cr&&B)G.ktr=Object.assign({},G.ktr,{[s.id]:B.team.filter(k=>B.log.dep[k])});
 let odb=null;if(s.od&&!was){G.od.d[s.k]=1;if(addFuku(10,'お題'))gy+=10;if([0,1,2,3].every(k=>G.od.d[k])){G.tk=(G.tk||0)+1;odb={t:'お題、達成！',d:'ふたつ星以上の福引券1枚。月曜と金曜に、新しいお題になる'}}}
 if(s.kt&&!s.od&&!was&&!s.cr&&ktN(s.mi,0)===4&&U['k'+(s.mi+1)]){const q='k'+(s.mi+1);gain(q);nu.push(q);if((G.kteam||[]).length<6&&!(G.kteam||[]).includes(q))G.kteam=(G.kteam||[]).concat(q)}
 if(s.kt&&!s.od&&!was){const g4=s.cr?10:s.k===3?30:15;if(addFuku(g4,'奇譚「'+s.n+'」'))gy+=g4;if(s.cr)for(let i=0;i<2+s.cr*2;i++)kob[Math.floor(R()*4)]++;if(ktN(s.mi,s.cr)===4){G.tk=(G.tk||0)+(s.cr===1?0:1);const g5=s.cr===1?50:0;if(g5&&addFuku(g5,'奇譚「'+KT[s.mi].n+'」冠2'))gy+=g5}}
 let big=odb;if(s.kt&&!s.od&&!was&&ktN(s.mi,s.cr)===4&&s.cr<2)G.ktc=Object.assign({},G.ktc,{[s.mi]:s.cr+1});if(s.kt&&!s.od&&!was&&ktN(s.mi,s.cr)===4)big={t:'「'+KT[s.mi].n+'」'+(s.cr?'冠'+(s.cr+1)+' ':'')+'完！',d:(s.cr===1?'福玉+50':'ふたつ星以上の福引券1枚')+(s.cr<2?`。冠${s.cr+2}（${KTM[s.cr+1]}体で挑む）が開いた`:'。この奇譚をきわめた')};
 if(!was&&plain(s)&&s.k===3&&!s.rule){const A=window.A;if(!s.ch2&&s.id==='12-4'){if(addFuku(300,'第一章を終えた'))gy+=300;G.tk=(G.tk||0)+1;big={t:'第一章 完！',d:'第二章が開いた。福玉+300と、ふたつ星以上の福引券1枚'}}else if(s.ch2&&s.id==='真12-4'){if(addFuku(500,'第二章を終えた'))gy+=500;G.tk=(G.tk||0)+2;big={t:'第二章 完！',d:'福玉+500と、ふたつ星以上の福引券2枚。雲のはしごの上をめざそう'}}else{if(addFuku(50,(s.ch2?'真・':'')+A[s.a].n+'を制した'))gy+=50;G.ki=Math.max(G.ki,KIMAX());G.kt=Date.now();big={t:(s.ch2?'真・':'')+A[s.a].n+'を制した！',d:'福玉+50・気力が全回復！'}}}
 const ob=drops(s);kob.forEach((n,i)=>{ob[i]+=n;G.orb[i]+=n});const mg=G.misGot||[];G.misGot=[];gSave();return {n,xp,gy:gy+sg+gy0,nu,ob,mg,tq,nf,big,tkg}}
// この戦いの立役者：いちばん斬った・いちばん受けとめた（役割のはたらきが見えるように）
const mvpV=()=>{const E=Object.entries(B.mv||{}).filter(([k])=>k!=='kai');if(!E.length)return '';const T=E.reduce((a,[,v])=>a+v[0],0)+((B.mv.kai||[0])[0]),a=E.slice().sort((x,y)=>y[1][0]-x[1][0])[0],g=E.slice().sort((x,y)=>y[1][1]-x[1][1])[0],G2=E.reduce((s,[,v])=>s+v[1],0),c=(k,t,v,col)=>`<span style="--r:${ROL[rolOf(k)].c}"><img src="${iconOf(k)}" alt=""><small>${t}</small><b>${nmS(k)}</b><em>${v}</em></span>`;return `<div class="gmvp">${a[1][0]>0&&T>0?c(a[0],'いちばん斬った','傷の'+Math.round(a[1][0]/T*100)+'%'):''}${g[1][1]>0?c(g[0],'いちばん受けた',Math.round(g[1][1]/G2*100)+'%'):''}</div>`+(B.log.fd&&B.log.fd.length?`<p class="gfdl">使った作戦${B.log.fd.map(k=>{const q=k.replace('!','');return `<i style="--r:${fdC(q)}">${FD[q].n}${k.endsWith('!')?'×2':''}</i>`}).join('')}</p>`:'')};
// カイの手がら：自分の指でやったこと
const kaiDid=()=>{const l=B.log||{},L=[[l.awn>1?l.awn:0,(l.awnew?'<b class="nw">自己新！</b> ':'')+'合わせ技 最高','人'],[l.kk,'一閃で倒した','体'],[l.sv,'陣を守った','回'],[l.par,'大技を止めた','回']].filter(x=>x[0]);return L.length?`<div class="gkd"><img src="${ap('h3')}" alt=""><b>カイの手がら</b>${L.map(x=>`<span>${x[1]} <b>${x[0]}</b>${x[2]}</span>`).join('')}</div>`:''};
// いま使った仲間を、その場で強くする。足りないときは、あとどれだけかを見せる
function growH(s){const T=teamOf(s).filter(k=>U[k]),up=T.filter(canUp).sort((a,b)=>upCost(lvOf(a))-upCost(lvOf(b))).slice(0,3);if(!feat('up'))return '';
 if(up.length)return `<div class="ggr"><b>いま、強くできる！<small>経験 ${G.xp.toLocaleString()}</small></b><div>${up.map(k=>`<button data-gr="${k}" style="--r:${ROL[rolOf(k)].c}"><img src="${iconOf(k)}" alt=""><u>${nmS(k)}</u><em>Lv${lvOf(k)} → <b>${lvOf(k)+1}</b></em><small>経験 ${upCost(lvOf(k))}</small></button>`).join('')}</div></div>`;
 const n=T.filter(k=>lvOf(k)<MAXL2).sort((a,b)=>upCost(lvOf(a))-upCost(lvOf(b)))[0];if(!n)return '';const c=upCost(lvOf(n));return G.xp<c?`<div class="ggr no"><img src="${iconOf(n)}" alt=""><span>あと経験 <b>${(c-G.xp).toLocaleString()}</b> で「${nmS(n)}」が Lv${lvOf(n)+1}</span><i><u style="width:${Math.floor(G.xp/c*100)}%"></u></i></div>`:''}
function growRun(s){document.querySelectorAll('#gresT [data-gr]').forEach(b=>b.onclick=()=>{const k=b.dataset.gr;if(!doUp(k))return;log('grw',k);gSave();snd('win');top();const w=$('#gresT .ggr');w.outerHTML=growH(s)||'<div class="ggr"></div>';growRun(s);const n=document.querySelector('#gresT [data-gr="'+k+'"]');if(n)n.classList.add('up1');const r=$('#gresR');if(r&&!r.dataset.n&&!$('#gresN')){r.dataset.n=1;r.classList.add('grw');r.innerHTML='強くなった！<br>もう一度'}})}
function result(){$('#grev').hidden=true;const s=B.s,win=B.state==='win';if((B.log.awn||0)>Math.max(1,G.awb||0)){if(G.awb)B.log.awnew=1;G.awb=B.log.awn}const newMemo=s.gm&&SHI&&!(G.ktk||{})[s.mi]&&(win||B.t>15);if(newMemo){G.ktk=Object.assign({},G.ktk,{[s.mi]:1});gSave()}const memo=s.gm&&SHI&&(newMemo||!win)?`<p class="gmemo"><b>${newMemo?'わかったこと':'しかけ'}：${SHI.SK[s.gm.k].n}</b>${SHI.SK[s.gm.k].t}</p>`:'';log(win?'win':'lose',[s.id,Math.round(B.t),B.team.join('.'),+(B.eb.hp/B.eb.max).toFixed(2),B.auto?1:0,(B.log.fd||[]).join('.'),B.log.aw||0,B.log.awn||0]);let h='';snd(win?'win':'lose');
 if(s.dojo){const dj=djNow(),sc=Math.round(B.score||0),nb=sc>dj.best;if(nb)dj.best=sc;const got=[];while(dj.got<DJT.length&&dj.best>=DJT[dj.got].s){const g=DJT[dj.got].g;if(g.gy)addFuku(g.gy,'腕比べ大会');if(g.orb)g.orb.forEach((n,i)=>G.orb[i]+=n);if(g.tk)G.tk=(G.tk||0)+g.tk;got.push(DJT[dj.got].t);dj.got++}const xp=Math.min(20000,Math.round(sc/20));G.xp+=xp;gSave();
  h=`<h2>${win?'それまで！':'陣が落ちた…'}</h2><p style="font-size:28px;color:#ffd85a"><b>${sc.toLocaleString()}</b> 点</p><p>${nb?'今週の最高点！':'今週の最高 '+dj.best.toLocaleString()+' 点'}　経験 +${xp}</p>${got.map(t=>`<p class="gnew">ごほうび：${t}</p>`).join('')}<p class="gsub">${dj.got<DJT.length?'次のごほうび：'+DJT[dj.got].s.toLocaleString()+'点で'+DJT[dj.got].t:'今週のごほうびは全部もらった'}</p>`}
 else if(win){const r=winAward(s,B.t,B.hb.hp/B.hb.max);
  h=(r.big?`<div class="gbigwin"><b>${r.big.t}</b><small>${r.big.d}</small></div>`:'')+`${s.kt&&s.e?`<div class="gochi" style="background-image:linear-gradient(${SHD}.25),${SHD}.8)),url(${ap('g'+(s.a))})"><h2>勝った！</h2><div class="gochiT">${B.team.slice(0,4).map(k=>`<img src="${iconOf(k)}">`).join('')}</div>${s.e.split('/').map(t=>`<p>${t}</p>`).join('')}</div>`:`<div class="gochi win" style="background-image:linear-gradient(${SHD}.1),${SHD}.75)),url(${ap('g'+(s.a))})"><h2>勝った！</h2>${s.dojo||s.tower?'':`<div class="gstar">${[1,2,3].map(i=>`<i class="${i<=r.n?'on':''}">★</i>`).join('')}</div>`}<div class="gochiT">${[...B.team.slice(0,2).map(iconOf),ap('h5'),...B.team.slice(2,4).map(iconOf)].map((x,i,a)=>`<img src="${x}"${x===ap('h5')?' class="kai"':''}>`).join('')}</div></div>`}<p>${s.kt?s.n+'　':''}${Math.round(B.t)}秒　倒した敵 ${B.kills}体<br>経験 <b>+${r.xp.toLocaleString()}</b>${r.gy?`　福玉 <b>+${r.gy}</b>`:''}</p>${r.nu.map(k=>`<div class="gnew gnw"><b>あたらしい仲間「${U[k].n}」！</b>${WZA?wzCv(k):`<img src="${iconOf(k)}">`}${wzName(k)?`<span>とっておき「${wzName(k)}」</span>`:''}<small>${U[k].r}</small></div>`).join('')}${growH(s)}${mvpV()}${kaiDid()}${r.gy&&feat('ga')?(()=>{const g=mainS().gy||0;return `<p class="gsub">福玉 ${g}　${g>=120?'<b style="color:#9fffb0">福引が'+Math.floor(g/120)+'回引ける！</b>':'福引の次の1回まで あと'+(120-g)}</p>`})():''}${r.mg.map(x=>`<p class="gsub">おつとめ達成：${x}</p>`).join('')}${r.tkg?'<p class="gnew" style="background:#4a1f4a">主をはじめて倒したごほうび：<b>福引券1枚</b>（ふたつ星以上が必ず出る）</p>':''}${(r.nf||[]).map(u=>`<p class="gnew" style="background:#1f3a4a">新しくできること：<b>${u.n}</b></p>`).join('')}<p>${r.ob.map((c,i)=>c?`<img class="gorb" src="${ap(ORB[i].im)}">${ORB[i].n}×${c}`:'').join('　')}</p>${r.tq?`<p class="gnew">お宝「${TR[s.a].n}」の${r.tq===2?'金':'銅'}を手に入れた！</p>`:''}${memo}${s.kt?'':'<p class="gsub">★2 陣の体力を半分以上残す　★3 2分以内</p>'}`}
 else{const hint=s.w.some(w=>w[4]==='rush')?'大群が来るステージ。まとめて斬る仲間と、壁を先に出しておこう':s.w.some(w=>w[4]==='amb')?'うしろから奇襲が来るステージ。陣の近くにも壁を残そう':s.w.some(w=>EAB[w[1]]&&EAB[w[1]].warp)?'壁を飛びこえる敵がいる。陣の近くの壁と、遠くから撃つ仲間で迎えうとう':s.rule&&s.rule.tl&&B.t>=s.rule.tl?'時間切れ。速い仲間と、強い一撃の仲間を増やそう':'';if(s.kt){G.ktl=Object.assign({},G.ktl,{[s.id]:((G.ktl||{})[s.id]||0)+1})}const bt=s.tower||s.dojo?'':better(s);const wv=s.dojo||s.tower||!know(s)?'':wantView(s,B.team);
  h=`<h2>${B.quit?'退却した':'負けた…'}</h2>${(()=>{const e=Math.min(99,Math.round(100-B.eb.hp/B.eb.max*100)),w=Math.max(0,Math.min(100,Math.round((USP-(B.far||USP))/(USP-EBASE_Y-60)*100)));return e>0?`<p>敵の陣を <b>${e}%</b> けずった！</p><div class="gbarw"><i style="width:${e}%"></i></div>`:w<5||!B.kills?'':`<p>${w>=90?'敵の陣のすぐ手前まで、進んだ！':`敵の陣までの道を <b>${w}%</b> 進んだ`}</p><div class="gbarw"><i style="width:${w}%;background:#7ad0ff"></i></div>`})()}${bt}${(q=>q?`<p class="gq">${q}</p>`:'')(playTip()||hint||(wv?'':'はじめにかまどを2〜3回上げて、敵が近づいたら壁、そのうしろに強い仲間を出そう'))}${growH(s)}${wv}<p class="gsub">倒した敵 ${B.kills}体　${Math.round(B.t)}秒</p>${kaiDid()}${mvpV()}${memo}${B.wgo&&!B.wst?'<p class="gmemo"><b>親玉のわざ</b>赤く光って輪が出たら、消える前になぞって斬ると止まる。奥義をうつ、凍らせる、ふっとばすでも止まる。止めると、しばらくよく効く</p>':''}`}
 const sid0=B.sid,nxt=(()=>{if(s.od){for(let k=1;k<4;k++)if(!G.od.d[(s.k+k)%4])return ODS+(s.k+k)%4;return -1}if(s.kt){for(let k=1;k<=4;k++){const q=ktSid(s.mi,(s.k+k)%4,s.cr);if(!G.clr[ST[q].id]&&ktStOpen(s.mi,(s.k+k)%4,s.cr))return q}return -1}if(!plain(s))return -1;for(let i=sid0+1;i<ST.length;i++){const x=ST[i];if(!plain(x)||!!x.ch2!==!!s.ch2)return -1;if(!x.rule)return G.clr[x.id]!=null||true?i:-1}return -1})();
 h+=`<div class="gbar">${win?'':'<button id="gresM">地図へ</button>'}<button id="gresR"${win?'':' class="gbig"'}>もう一度</button>${win&&nxt>=0?'<button id="gresN" class="gbig">次のステージへ</button>':''}</div>`;
 $('#gresT').innerHTML=h;pg('gres');wzRun($('#gresT'));$('#gresB').hidden=!win;$('#gresB').onclick=()=>{B=null;homePg()};if($('#gresM'))$('#gresM').onclick=()=>{B=null;homePg()};if($('#gresR'))$('#gresR').onclick=()=>{B=null;if(s.tower)towerSet(s.fl);prep(sid0)};if($('#gresN'))$('#gresN').onclick=()=>{B=null;prep(nxt)};growRun(s);document.querySelectorAll('#gresT [data-in]').forEach(b=>b.onclick=()=>{log('swap',b.dataset.in);swapIn(s,b.dataset.in);B=null;prep(sid0)});document.querySelectorAll('#gresT [data-dx]').forEach(b=>b.onclick=()=>wzPop(b.dataset.dx,{show:1}));document.querySelectorAll('#gresT [data-wish]').forEach(b=>b.onclick=()=>{G.wish=b.dataset.wish;log('wish',G.wish);gSave();document.querySelectorAll('#gresT [data-wish]').forEach(x=>{const on=x.dataset.wish===G.wish;x.classList.toggle('on',on);x.textContent=on?'ねらい中':'ねらう'})})}
// ===== 始める =====
function init(){gLoad();kiTick();cv=$('#gcv');cx=cv.getContext('2d');addEventListener('resize',()=>{if(B)fit()});if(window.ResizeObserver)new ResizeObserver(()=>{if(B&&cv.clientHeight&&(Math.abs(cv.clientHeight-H)>.6||Math.abs(cv.clientWidth-W)>.6))fit()}).observe(cv);
 // なぞる＝一閃（操作はこれだけ）
 const at=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},fire=()=>{const p=drag.p,a=inv(...p[0]),b=inv(...p[p.length-1]);drag=null;if(!B||B.state!=='play'||B.pause)return;if(slash(a[0],a[1],b[0],b[1])){G.tip=G.tip||{};G.tip.sl=1}else if(B.sl<1){B.num.push({x:0,y:BASE_Y-150,v:'炎が たりない',t:-.2,c:'#c0b4d8',big:1})}},span=()=>{const p=drag.p,l=p[p.length-1];return Math.hypot(l[0]-p[0][0],l[1]-p[0][1])};
 cv.addEventListener('pointerdown',e=>{if(!B||B.state!=='play'||B.pause)return;drag={id:e.pointerId,p:[at(e)]}});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;drag.p.push(at(e));if(drag.p.length>40)drag.p.splice(1,1);if(span()>=Math.min(300,W*.66))fire()});
 addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;if(span()>=34)return fire();const q=drag.p[0];drag=null;if(B&&q[0]<44){const k=Object.keys(B.fd)[Math.floor((q[1]-V.top-43)/27)];if(k&&!B.al)B.call={t:'作戦「'+FD[k].n+'」'+FD[k].t,d:2.6}}});addEventListener('pointercancel',()=>drag=null);
 $('#gtoUp').onclick=upPg;$('#gtoHelp').onclick=helpPg;$('#gtoDex').onclick=dexPg;$('#gtoGa').onclick=gaPg;$('#ggaB').onclick=homePg;$('#gtoTeam').onclick=()=>teamPg(homePg);$('#gupB').onclick=homePg;$('#gback').onclick=()=>{gSave();location.href=TST?'index.html?test':'index.html'};{const mt=()=>$('#gmute').textContent=VO('m')||VO('s')?'♪':'♪×';mt();$('#gmute').onclick=()=>{KG.settings();KG.on=[mt,()=>snd('dep')]}};
 // 開いたときは入り口から。タイトルの「いまだけ」から来たときは、その部屋へ
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 if(YU){document.querySelectorAll('img[src^="art/"]').forEach(i=>{const m=/art\/(\w+)\.webp$/.exec(i.getAttribute('src')),q=m&&YU.path(m[1]);if(q)i.src=q});if(!G.yi&&(!navigator.webdriver||/[?&]yi\b/.test(location.search)))YU.intro(()=>{G.yi=1;gSave()})}G.mtab=/[?&]ima\b/.test(location.search)?'ev':'';homePg();const dg=daily();misView();stampView(dg&&dg.st);if(dg){top();toast(dailyTxt(dg),6000)}setInterval(()=>{if(!B){const dg2=daily();if(dg2){stampView(dg2.st);homePg();toast(dailyTxt(dg2),6000)}top();if(!document.querySelector('#gtabi button'))tabiView()}},1000)}
if(WZA)WZA.bind({im});
if(SHI)SHI.bind({clone:(u,o)=>Object.assign(new Act(u),o),B:()=>B,EY:EBASE_Y,ESP,BY:()=>BASE_Y,USP:()=>USP,mkEnemy,die,knock,snd,front:frontY,cap:()=>wCap(B.w),wall:k=>WALLS.includes(k),U,PRN});
window.GS={weekNo,score,HV,fieldN,awNow,FD,FDAT,fdPick,fdPg,fdDraw,awase,awRd,onLine,cst,AWT,AWM,botKai,TN,tune,U0,rolOf,ROL,wCap,wRate,mkEnemy,mkBoss,kzOf,kzHave,kzBest,imK,sgOf,WZA,inv,V,poseOf,homePg,meyasu0,slash,halt,windOf,SLM,sx,sy,zOf,coming,TST,SHI,tstFill,playTip,ODS,odSet,odOpen,prep,homePg,fieldTeam,ktRest,KSTART,KT,ktOpen,ktStOpen,ktN,needOf,fitOf,TRT,WALLS,plain,story,rankCheck,evoCost,tfCost,isTF,canEvo,homePgSafe:()=>rankCheck(),gain,wishCost,ktSid,ruleOk,wPr,wo,bigReveal,DOJO,dojoSet,djNow,DJT,stampGive,setHon,honOf,TOWER,towerSet,C2START,TR,trB,trPt,EVW,ESTART,evNow,canUp,doUp,upOrb,tabiGift,TABI,winAward,misAdd,MIS,pullN,roll,drops,daily,DSTART,autoTeam,U,ST,battle,step,deploy,wallet,cannon,bot,simRun,owned,effL,get B(){return B},get G(){return G},set G(v){G=v},gLoad,gSave,mulL,upCost,lvOf};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
