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
 bhelm:{n:'兜',say:'頭は任せろ。中は空っぽだけど',im:'i12',ul:'1-2',c:75,cd:3,hp:420,atk:8,rng:60,sp:50,ai:1.4,kb:2,r:'少し高いが、かたい壁'},
 bgreat:{n:'大剣',say:'重い…けど強い！',im:'i1',ul:'1-4',c:800,cd:18,hp:1100,atk:260,rng:95,sp:48,ai:2,ar:1,kb:3,st:['tetsu','ko'],r:'重い範囲攻撃。鉄・甲に強い'},
 bspear:{n:'槍',say:'長さなら負けない！',im:'i3',ul:'2-2',c:220,cd:6,hp:300,atk:42,rng:150,sp:58,ai:1.3,kb:3,st:['hi'],r:'長い槍で空にも届く。空に強い'},
 btwin:{n:'双剣',say:'ふたりでひとり！',im:'i2',ul:'2-4',c:260,cd:6,hp:300,atk:28,rng:75,sp:95,ai:.45,kb:3,r:'速い連撃'},
 bscythe:{n:'鎌',say:'草刈りのじかんだ',im:'i4',ul:'3-4',c:380,cd:10,hp:380,atk:60,rng:110,sp:55,ai:1.5,ar:1,kb:3,st:['so'],r:'広い範囲攻撃。蘇に強い'},
 barmor:{n:'鎧',say:'ガシャン、ガシャン',im:'i13',ul:'4-4',c:200,cd:8,hp:1900,atk:30,rng:70,sp:44,ai:1.4,kb:2,r:'とてもかたい壁'},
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
// 月の神器の仲間（本編の「今月の主」で手に入る）。いつもいちばん後ろに足す
const MOU=['haya'];Object.assign(U,{haya:{n:'早駆',say:'ビリッと、いちばん乗り！',j:'haya',c:320,cd:5,hp:430,atk:82,rng:80,sp:215,ai:.85,kb:4,st:['tetsu'],ab:{chain:2},r:'とても速い。雷が2体へ走る。鉄に強い'}});
const EN=[{n:'刀の縁',u:['katana','tkatana'],k:'atk',v:.1,t:'全員の攻撃＋10%'},{n:'炎の縁',u:['homura','hgoromo'],k:'so',v:.2,t:'蘇への傷＋20%'},{n:'氷の縁',u:['setsu','koori'],k:'hp',v:.1,t:'全員の体力＋10%'},{n:'雷の縁',u:['naru','raishin'],k:'tetsu',v:.2,t:'鉄への傷＋20%'},{n:'風波の縁',u:['kaze','shio'],k:'hi',v:.2,t:'空への傷＋20%'},{n:'壁の縁',u:['bokuto','bhelm'],k:'wall',v:.3,t:'「壁」みんなの体力＋30%'},{n:'札の縁',u:['bfuda','hoshi'],k:'rei',v:.2,t:'霊への傷＋20%'},{n:'福の縁',u:['fukujin','fukudanuki'],k:'money',v:.15,t:'だんごのたまる速さ＋15%'},{n:'疾風の縁',u:['senri','tboots'],k:'cd',v:.15,t:'出撃の待ち時間−15%'},{n:'骸の縁',u:['gasha','z11'],k:'boss',v:.2,t:'主への傷＋20%'},{n:'日月の縁',u:['hi','kuro'],k:'cn',v:.15,t:'奥義の溜め−15%'},{n:'具足の縁',u:['thelm','tarmor'],k:'ko',v:.2,t:'甲への傷＋20%'}];
const enOf=team=>EN.filter(e=>e.u.every(k=>team.includes(k))),enB=(team,k)=>enOf(team||[]).filter(e=>e.k===k).reduce((a,e)=>a+e.v,0);
// ===== 役割 =====  壁で受けとめ、そのうしろから攻め、だんごをためて大物を出し、一気に押す。役割ごとに、体力と攻撃をはっきり分ける
// 壁＝安くてかたいが、ほとんど攻撃しない／斬り手＝攻撃は高いが、もろい／遠く＝うしろから撃つが、とてももろい／助っ人＝止める・治す・だんご／大物＝高くて待ち時間も長いが、出ると流れが変わる
const WALLS=['bokuto','bhelm','barmor','fukai','thelm','tarmor','hgoromo','k9','k4','k2','k6','x2','x5'],AIDS=['koori','tcharm','bbeads','fukujin','kaze','k1','k5','k7','k11','k15','x1','fukudanuki','setsu','ibara','kagami'];
const ROL={wall:{n:'壁',c:'#5aa9ff',t:'敵を止められるのは壁だけ'},atk:{n:'斬り手',c:'#ff8a5a',t:'攻撃が高い。もろいので、壁のうしろから'},far:{n:'遠く',c:'#8fe07a',t:'うしろから撃つ。とてももろい'},aid:{n:'助っ人',c:'#c99bff',t:'止める・治す・だんごをふやす'},big:{n:'大物',c:'#ffc83a',t:'高いけれど、出ると流れが変わる'}},ROLK=['wall','atk','far','aid','big'];
const rolOf=k=>U[k].rl||(U[k].rl=WALLS.includes(k)?'wall':U[k].c>=680&&!AIDS.includes(k)?'big':AIDS.includes(k)?'aid':U[k].rng>=150?'far':'atk');
// 役割ごとの倍率 [体力, 攻撃, 待ち時間, 費用]。[安い仲間, 高い仲間] の2つがあるものは、費用300〜950の間をなめらかにつなぐ（高い仲間ほど、はっきり強い）
// ea・ei：敵の一撃の重さと間隔（重く、ゆっくり。壁が1体で1発を受けとめる）／ba：主の攻撃／rush：大物が出たあとの「攻めどき」の秒／mr・ms：だんごのたまる速さ／mk：倒したときの小判
const TN={wall:[[2.6,2.6],[.2,1.2],[1.1,1.1],[1,1]],atk:[[.35,2.3],[1.1,5],[2.6,1.5],[1.2,1]],far:[[.3,2],[.9,5],[2.6,1.5],[1.2,1]],aid:[[.4,.8],[.8,1.6],[2.2,1.8],[1,1]],ea:3,ei:2.3,ba:1.2,mr:28,ms:20,mk:1};
// 1体の重さ：押す回数を半分にし、「何を出すか」で勝ち負けが変わるようにする（tools/ten_grid.js で「考える」と「全部すぐ」「いつも同じ」の差を測る）
// u：仲間の体力・攻撃・待ち時間を×u、だんごを÷u／w：壁はさらに×w（値段も）／b：大物の待ち時間／e：物語の雑魚は数を÷e、1体の体力・攻撃を×e／d：雑魚の強さのならし（k は奇譚）／sl・st：カイの一閃の強さと回復の秒／r：役割ごとの [攻撃, 体力]
const HV=Object.assign({u:1.5,w:2,b:1,e:1.6,d:.9,sl:.8,st:8,k:.68,m:1,cap:0,tm:10,g:1,lt:110,lr:40,lx:3,r:{atk:[2.2,1.5],far:[1.1,1.1],big:[2.2,1.7]}},window.__HV||{});
const U0={};for(const k in U)U0[k]=[U[k].hp,U[k].atk,U[k].cd,U[k].c];
// 測って見つけた、弱すぎる仲間・強すぎる仲間の手直し（攻撃×x、体力×√x。tools/gassen_unitval.js）
const TX={kara:.8,z0:1.5,z11:2.3,z6:2.1,shura:1.4,kuro:1.25,gasha:1.6,mumei:2,yata:1.2,z10:1.2,z4:1.25,tfuda:.55,ryu:.5,k12:.6,k3:.75,x6:.8,homura:1.5,ttwin:1.7,senri:1.5,tkatana:1.4,kaze:1.9,koori:1.7,ibara:1.6,k1:1.8,k11:1.4,tcharm:1.6,fukujin:1.3,hgoromo:1.4};
const tune=()=>{for(const k in U){const r=rolOf(k),o=U0[k],q=TN[r==='big'?(U[k].rng>=150?'far':'atk'):r],f=clamp((o[3]-300)/650,0,1),x=TX[k]||1,v=i=>q[i][0]+(q[i][1]-q[i][0])*f;const w=r==='wall'?HV.w:1,rr=HV.r[r]||[1,1];U[k].hp=Math.round(o[0]*v(0)*Math.sqrt(x)*HV.u*w*rr[1]);U[k].atk=Math.round(o[1]*v(1)*x*HV.u*w*rr[0]);U[k].cd=+(o[2]*v(2)*(r==='big'?HV.b:HV.u*w)).toFixed(1);U[k].c=Math.round(o[3]*(r==='big'?1:v(3))*w/10)*10}};tune();
const START=['bokuto','katana'];
const SAY={bokuto:['腰が…いや、なんでもない','わしの若いころは、もっと木だった','おーい、待ってくれ〜','孫が見ておる、がんばるぞ'],katana:['あれ？ ぼく、短くない？','本気を出すと折れちゃうかも','えいっ！ …あたった？','次こそ、かっこよく決める'],
 bfuda:['はがれるから押さないで〜','今日の運勢は…「がんばれ」','ぼくら三兄弟、だれか泣いてる？','うらは見ないでね'],bhelm:['中に入ってるの、だれ？','前が見えない！','えっへん。中は空っぽ！','ずり落ちる…'],bgreat:['よっこい…しょ！','ごめん、足ふんだ？','おなかすいた〜','止まれない、止まれない！'],
 bspear:['上の空気はおいしいよ','ひっかかった！ 天井に！','遠くは任せて。近くは…任せて！','まっすぐ生きてます'],btwin:['せーの！ …ずれた','こっちが兄だよ','いや、こっちが兄だよ','けんかは、あとで！'],bscythe:['草は…どこだべ？','今日も豊作だ〜','刈るぞ〜、よけてくれ〜','お昼まだかな'],
 barmor:['着てる人、募集中です','ガシャ…あ、ネジ落ちた','重いのは、心じゃなくて体です','くすぐったい！'],bboots:['左右、逆じゃない？','かぐなよ！ ぜったいかぐなよ！','右、左、右、右、あっ','もう一歩…の次も一歩！'],bbeads:['むにゃ…あと五分…','ありがたや〜、ありがたや〜','ひとつ玉が足りない気がする','ねてません']};
// 集めるものは4つだけ：気力（出陣に使う）・福玉（福引を引く）・経験（レベルを上げる）・進化石（進化させる）。どれも絵で見分ける
const svgU=t=>"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'+t+'</svg>');
const IC={ki:svgU('<path d="M27 3 10 27h11l-3 18 20-26H26z" fill="#ffd23a" stroke="#5a3420" stroke-width="3.4" stroke-linejoin="round"/>'),
 fk:svgU('<circle cx="24" cy="24" r="20" fill="#ff7a4a" stroke="#5a3420" stroke-width="3.4"/><circle cx="24" cy="24" r="14.5" fill="#ffd94a"/><text x="24" y="31" font-size="20" font-weight="900" text-anchor="middle" fill="#a8381a" font-family="sans-serif">福</text>'),
 xp:svgU('<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#7ee08a" stroke="#5a3420" stroke-width="3.4" stroke-linejoin="round"/>'),
 st:svgU('<path d="M24 3 41 17 34 43H14L7 17z" fill="#b48aff" stroke="#5a3420" stroke-width="3.4" stroke-linejoin="round"/><path d="M24 12 33 24h-5v11h-8V24h-5z" fill="#fff" stroke="#5a3420" stroke-width="2.4" stroke-linejoin="round"/>')};
const ICN={ki:['気力','出陣に使う。時間がたつと、もどる'],fk:['福玉','福引を引く玉。本編と共通'],xp:['経験','仲間のレベルを上げる'],st:['進化石','仲間を進化させる石']},ic=(k,n)=>`<span class="icn"><img src="${IC[k]}" alt="${ICN[k][0]}">${n}</span>`;
// ===== 敵 =====
if(YU&&window.E)window.E.forEach((e,i)=>{if(YU.EN[i]){e.n0=e.n;/* 本編での名前。狩りの案内では、こちらを使う */e.n=YU.EN[i]}});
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
 [{n:'崖の道',m:12.5,eb:25000,w:[[1,15,2.5,0],[8,16,8,0]]},{n:'鎌鼬の嵐',m:13,eb:26000,w:[[1,15,3.2,0],[5,3,6,0]]},{n:'天狗の宴',m:13.8,eb:27000,w:[[2,16,4,0],[4,6,6,0]]},{n:'風神の崖',m:15,eb:30000,w:[[1,15,2.5,0],[4,16,5,0],[7,6,7,0]],bs:7,bt:.8}],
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
// 曜日の修行：1日3回まで。日・火・木＝経験、月・水＝進化石、金土＝大修行（両方）
const DAYN=['日','月','火','水','木','金','土'];
const DLY=[{n:'経験の大会',xp:4000,st:0},{n:'進化石の洞',xp:600,st:3},{n:'経験の洞',xp:4000,st:0},{n:'進化石の洞',xp:800,st:3},{n:'経験の洞',xp:4000,st:0},{n:'大修行',xp:2500,st:3},{n:'大修行',xp:2500,st:3}];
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
const TR=[{n:'仲間の体力',k:'hp'},{n:'仲間の攻撃',k:'atk'},{n:'だんごのたまる速さ',k:'money'},{n:'奥義の溜め',k:'cn'},{n:'霊への傷',k:'rei'},{n:'鉄への傷',k:'tetsu'},{n:'空への傷',k:'hi'},{n:'甲への傷',k:'ko'},{n:'蘇への傷',k:'so'},{n:'城の体力',k:'base'},{n:'もらえる経験',k:'xp'},{n:'主への傷',k:'boss'}];
// 条件つきの節（各地の2節目のいくつか）
const RULE={'3-2':{maxc:300},'5-2':{nocn:1},'6-2':{wmax:3},'7-2':{maxc:500},'9-2':{nocn:1},'10-2':{wmax:4},'11-2':{maxc:600},'12-2':{nocn:1,wmax:5}};
const ruleTxt=r=>r?[r.tl?r.tl+'秒以内に敵の城をこわす':'',r.ucap?'場に出せるのは'+r.ucap+'体まで':'',r.basic?'基本の仲間だけ':'',r.nowall?'壁の仲間は出せない':'',r.minc?'費用'+r.minc+'以上の仲間だけ':'',r.maxc?'費用'+r.maxc+'以下の仲間だけ':'',r.nocn?'奥義なし':'',r.wmax?'かまどはLv'+r.wmax+'まで':''].filter(Boolean).join('・'):'';
for(const s of ST)if(RULE[s.id])s.rule=RULE[s.id];
const ruleOk=(r,k)=>!r||!(r.maxc&&U[k].c>r.maxc||r.minc&&U[k].c<r.minc||r.basic&&(U[k].j||U[k].ga||U[k].evu||U[k].kn)||r.nowall&&WALLS.includes(k));
// 驚きのある節：大群（rush）・奇襲（amb）・主が先に出る（bt:1）
const SURP={'2-3':[[35,0,.25,10,'rush']],'3-3':[[25,3,1.5,4,'amb']],'4-2':[[30,7,.3,8,'rush']],'5-3':[[30,9,1.2,4,'amb']],'6-1':[[40,15,.25,10,'rush']],'7-1':[[25,12,1.5,4,'amb']],'8-2':[[38,15,.5,10,'rush']],'9-1':[[30,17,1.2,5,'amb']],'10-3':[[20,19,1.6,4,'amb']],'11-1':[[30,22,1,5,'amb'],[50,23,.3,10,'rush']],'12-1':[[25,19,.25,12,'rush'],[45,9,1,5,'amb']]};
for(const s of ST)if(SURP[s.id]){s.w=s.w.concat(SURP[s.id]);s.surp=1}
ST.filter(s=>s.id==='6-3').forEach(s=>{if(s.bs==null){s.bs=5;s.bt=1;s.surp=1}});
// 節ごとの仕上げ（tools/story_tune.js で測って決める）：基本の仲間が目安Lvで、技を3割ほど使えて、6割勝てる強さ（主は5割）。経験は m0（もとの強さ）で決まる
const EBK=.3,EBQ=.4,HM=[6.09,10.21,6.78,2.9,5.89,2.37,3.26,2.19,2.71,2.44,2.01,3.61,4.65,3.88,2.98,8.18,2.17,4.75,1.14,5.39,4.18,3.47,3.87,8.93,7.93,3.15,5.74,8.39,6.65,3.63,8.69,8.46,6.4,2.85,9.96,10.39,7.74,35.19,6.3,26.07,2.16,1.64,14.33,5.99,7.82,3.4,5.54,5.18,499.26,162.16,85.38,93.94,24.59,21.9,117.59,8.18,19.57,7.57,20.86,19.79,92.15,39.34,61.71,88.22,6.69,5.21,2.52,9.18,10.89,6.96,8.93,20.39,12.5,5.5,10.39,14.89,13.14,5.68,18.18,16.2,19.06,8.56,12.29,33.39,13.67,46.3,13.43,23.8,4.65,2.16,25.24,13.76,9.43,5.33,8.52,7.03];
const C2START=ST.length;ST.slice(0,48).forEach((s,i)=>{const f=2.6-1.25*(i/47);ST.push(Object.assign({},s,{id:'真'+s.id,ch2:1,src:i,m:+(s.m*f).toFixed(2),eb:Math.round(s.eb*f),ki:s.ki+4}))});
// お宝の力：地ごとに（銅1・金3）×4節＝最大12点、1点につき2.5%（最大30%）
const trPt=a=>{let p=0;for(let k=0;k<4;k++){const q=(G.tr||{})['真'+(a+1)+'-'+(k+1)]||0;p+=q===2?3:q===1?1:0}return p},trB=key=>{const a=TR.findIndex(t=>t.k===key);return a<0?0:trPt(a)*.025};
// ===== 雲のはしご：終わりのない登り。階ごとに＋6%、10階ごとに主。敵の組み合わせは階で決まる（同じ階はいつも同じ）=====
for(let i=0;i<96;i++){const s=ST[i<48?i:C2START+i-48],q=HM[i]||1;s.m0=s.m;s.m=+(s.m*q*HV.g).toFixed(3);s.eb=Math.round(s.eb*EBK*Math.pow(q,EBQ))}
// はじめの5つは、はじめての子が1分ちょっとで勝てる軽さに（仲間が2〜4体しかいないので、長いと同じボタンを押すだけになる）
[[.5,.4],[.5,.4],[.45,.35],[.65,.5],[.5,.45]].forEach(([m,e],i)=>{const s=ST[i];s.m=+(s.m*m).toFixed(3);s.eb=Math.round(s.eb*e)});
const TOWER=ST.length;ST.push({id:'はしご',n:'雲のはしご',a:5,k:0,tower:1,m:1,eb:3000,ki:6,w:[]});
function towerSet(f){const s=ST[TOWER],rng=(()=>{let x=f*9301+49297;return()=>(x=(x*9301+49297)%233280)/233280})();const pool=[...Array(24).keys()].filter(i=>i!==11);const n=2+Math.min(3,Math.floor(f/15));const w=[];const isFly=i=>!!EV()[i].fly&&EV()[i].pr!=='tetsu',isNasty=i=>[9,13,18,22].includes(i);let nf=0,nn=0;const prs=new Set();for(let i=0;i<n;i++){let e,t=0;do{e=pool[Math.floor(rng()*pool.length)];t++}while(t<40&&(f<=50&&(isFly(e)&&nf>=1||isNasty(e)&&nn>=1)||w.some(x=>x[1]===e)||EV()[e].pr&&!prs.has(EV()[e].pr)&&prs.size>=2));if(EV()[e].pr)prs.add(EV()[e].pr);if(isFly(e))nf++;if(isNasty(e))nn++;w.push([1+i*3,e,(3+rng()*4)*Math.max(1,n/3),0])}
 Object.assign(s,{n:'雲のはしご '+f+'段目',fl:f,m:+(2.2*Math.pow(1.03,f-1)).toFixed(2),eb:Math.round(3000*Math.pow(1.025,f-1)),w,bs:f%10===0?(f/10-1)%12:undefined,bt:.75,a:(f-1)%12});hd(s,5*Math.pow(1.03,f));return s}
// 腕比べ大会：週替わりの相手に2分で与えた傷が点数。自分の最高点が節目を越えると、その週のごほうび
const DOJO_T=120,DJT=[{s:2e4,t:'福玉10',g:{gy:10}},{s:5e4,t:'進化石6',g:{st:6}},{s:15e4,t:'福玉20',g:{gy:20}},{s:4e5,t:'進化石9',g:{st:9}},{s:7e5,t:'福引券1枚',g:{tk:1}},{s:1e6,t:'福玉50',g:{gy:50}}];
function djNow(){const w=weekNo();if(!G.dj||G.dj.w!==w)G.dj={w,best:0,got:0};return G.dj}
function dojoSet(){const s=ST[DOJO],w=weekNo(),pool=[...Array(24).keys()].filter(i=>i!==11&&i!==9&&i!==22);const a=pool[(w*7)%pool.length],b=pool[(w*11+5)%pool.length];s.bs=w%12;s.a=w%12;s.w=[[1,a,4,0],[3,b===a?pool[(w+1)%pool.length]:b,6,0]];s.n='腕比べ大会（'+BV()[s.bs].n+'）'}
const DOJO=ST.length;ST.push({id:'大会',n:'腕比べ大会',a:0,k:0,dojo:1,m:3,eb:1e12,ki:5,bt:1,bs:0,w:[[1,0,4,0]]});
const DSTART=ST.length;
// 催し・修行・はしごの強さ（12/25 測り直し）：hd(s,倍)＝敵は倍、陣は倍の0.4乗。もらえる経験は、もとの強さ m0 で決める
const EVH=[[4.0,1.7,1.6],[6.4,2.0,1.7],[9.7,2.2,12.3],[5.1,1.6,1.1],[22.9,15.7,8.7],[3.6,1.6,1.9],[2.2,1.0,1.4],[4.0,1.7,1.2],[3.4,1.3,1.3],[9.0,4.1,2.2],[14.9,13.6,6.7]];
const hd=(s,f)=>{s.m0=s.m;s.m=+(s.m*f).toFixed(2);s.eb=Math.round(s.eb*Math.pow(f,.4))};
ST.forEach(s=>{if(s.evw!=null)hd(s,EVH[s.evw]?EVH[s.evw][s.eq]:[5,2,1.6][s.eq])});
DLY.forEach((d,i)=>{const lv=[{m:1.5,k:'初'},{m:3,k:'中'},{m:5.5,k:'上'}];lv.forEach((q,j)=>ST.push({id:'曜'+i+'-'+(j+1),n:d.n+'（'+q.k+'）',a:[0,3,6,1,4,8,10][i],k:j,daily:i,dq:j,m:q.m,eb:Math.round(3000*q.m),ki:0,w:[[2,[11,0,3,7][j%4],4,0],[3,[0,17,10,23][(i+j)%4],6,0],[8,11,9,0]]}))});
ST.forEach(s=>{if(s.daily!=null)hd(s,[5.5,10,10][s.dq])});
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
let GNEW=false;// 合戦の記録が、まだ無かった人か
function gLoad(){let raw=null;try{raw=localStorage.getItem(GK)}catch(e){}{const m=mainS();if(m&&m.gs){let loc=null;try{loc=raw?JSON.parse(raw):null}catch(e){}const prog=g=>Object.keys(g.clr||{}).length*1e9+Object.values(g.lv||{}).reduce((x,y)=>x+y,0)*1e5+(g.pulls||0)*1e3+Math.min(999,(g.xp||0)/1000);const a=prog(m.gs),b=loc?prog(loc):-1;/* 進みが同じなら、あとから書いた方（合戦の記録だけ、書けなかった時のため） */if(!loc||a>b||a===b&&(m.gs.saved||0)>(loc.saved||0))raw=JSON.stringify(m.gs)}}try{G=Object.assign(gFresh(),JSON.parse(raw||'{}'))}catch(e){G=gFresh()}if(G.st==null)G.st=Math.ceil((G.orb||[]).reduce((a,b)=>a+b,0)*1.5);GNEW=!raw;if(!raw){if(TST)tstFill(tstFrom());else G.team=defTeam()}KT.forEach((t,i)=>{const k='k'+(i+1);if(U[k]&&!G.own[k]&&ktN(i,0)===4)G.own[k]=1});misFix()}
// はじめの編成：壁2・斬り手2・遠く2・助っ人1・大物3をねらい、足りなければ安い順にうめる
function defTeam(only){const O=owned(),ks=Object.keys(U).filter(k=>O[k]&&(!only||only.includes(k))).sort((a,b)=>U[a].c-U[b].c),T=[];for(const [r,n] of [['wall',2],['atk',2],['far',2],['aid',1],['big',3]])ks.filter(k=>rolOf(k)===r).slice(0,n).forEach(k=>T.push(k));for(const k of ks)if(T.length<10&&!T.includes(k))T.push(k);return byRol(T.slice(0,10))}
// ===== テスト用の進み具合（本編のテストプレイから来たときだけ） =====
const TPS=[['はじめて',0],['2-4まで（奇譚が開く）',8],['6-4まで（はしごと大会が開く）',24],['第一章ぜんぶ',48],['第二章ぜんぶ',96],['奇譚もぜんぶ（お題が始まる）',97]];
// 本編のテストで越えた地の数を、合戦の節に置きかえる（1つの地が4節）
function tstFrom(){const c=mainS().clear||{};let a=0;while(a<12&&c[a])a++;return a*4}
function tstFill(n){const keep={mute:G&&G.mute,tall:G&&G.tall};G=Object.assign(gFresh(),{st:0,day:G&&G.day||'',stamp:G&&G.stamp||0,dtry:{},intro:1,tst:n},keep);
 const on=(a,b)=>{for(let i=a;i<b;i++)if(ST[i])G.clr[ST[i].id]=3};on(0,Math.min(n,48));if(n>48)on(C2START,C2START+Math.min(n,96)-48);
 if(n>96)KT.forEach((t,i)=>{if(ktOpen(i)){for(let c=0;c<3;c++)for(let k=0;k<4;k++)G.clr[ktId(i,k,c)]=1;if(U['k'+(i+1)])G.own['k'+(i+1)]=1}});
 const L=n>=48?30:n?Math.max(3,Math.min(30,meyasu(ST[n-1]))):1;for(const k in U)if(L>1)G.lv[k]=L;if(n)G.xp=20000;G.tk=n?10:0;if(n>=24)G.st=60;if(n>=8)for(const k in U)if(U[k].ga&&Object.keys(U).indexOf(k)%(n>=48?1:3)===0)G.own[k]=1;
 G.team=defTeam();G.ki=KIMAX()}
function tstView(){const e=$('#gtst');if(!e)return;e.hidden=!TST;if(!TST)return;e.innerHTML=`<details><summary><b>テストプレイ中</b>　進み具合を変える ▼</summary><p>本当の記録は変わらない</p><div><select id="gtsS" aria-label="進み具合">${TPS.map(([n,v])=>`<option value="${v}">${n}</option>`).join('')}</select><button id="gtsG">この進み具合にする</button></div><div><button id="gtsA">${G.tall?'奇譚の日付を本当にもどす':'まだ先の奇譚も全部開く'}</button><button id="gtsK">気力と福玉を満タン</button></div></details>`;
 $('#gtsS').value=[...TPS].reverse().find(([,v])=>v<=(G.tst||0))[1];
 $('#gtsG').onclick=()=>{tstFill(+$('#gtsS').value);gSave();homePg()};$('#gtsA').onclick=()=>{G.tall=G.tall?0:1;gSave();homePg()};$('#gtsK').onclick=()=>{G.ki=Math.max(G.ki,KIMAX());addFuku(5000,'テスト');gSave();homePg()}}
// 本編の記録（jingi.v1）の中にも写しを入れる。本編の「記録を別の端末へ移す」で一緒に運ばれる
/* ===== 福玉の受けとり（第18版）：一度だけ・途中で止まっても、足りなくも多くもならない =====
   福玉の残高は本編の記録（MK）、日課の進みは合戦の記録（GK）にある。前は、福玉だけを先に書き、日課の印はつぎの保存まで画面の中にしか無かったので、その間に読み直すと、同じ日課をもう一度もらえた。
   ・もらえると決まった分は、まず G.owe（配達待ち）に入れる。達成の印・進みと同じ GK に、1回で書く
   ・つぎに MK へ「福玉・履歴・受けとりの控え（gsr）・合戦の記録の写し（gs）」を、1回で書く。控えにもうある名は、足さない
   どの間で止まっても、つぎに開いた時に、待っている分をもう一度わたすだけで、同じ正しい形になる（保存の順番や、画面を閉じる時の保存には、たよらない）
   日課の名は「ゲームの中の日付＋日課」（d2026-12-31:dep）。gsr.d＝日課の控え（20日ぶん）、gsr.q＝ほかの受けとりの控え */
const misId=(k,d)=>'d'+(d||G.day)+':'+k,paid=(m,i)=>((m.gsr||{})[i[0]==='d'?'d':'q']||[]).includes(i);
let HD=0;// まとめて1回で書いている間（commit）
const gkPut=()=>{G.saved=Date.now();try{localStorage.setItem(GK,JSON.stringify(G));return true}catch(e){if(window.KG)KG.fail();return false}};
// 待っている分を、本編の記録へわたす。書けなければ、待ったままにする
function pay(){const m=mainS();if(!m||m.v!==1)return false;const O=G.owe||[],ok=[],d=new Date(),dt=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 for(const q of O){if(paid(m,q.i))continue;const a=q.i[0]==='d',R=m.gsr=Object.assign({d:[],q:[]},m.gsr),k=a?'d':'q';R[k]=[q.i].concat(R[k]).slice(0,60);if(!q.n)continue;m.gy=(m.gy||0)+q.n;m.gyh=[Object.assign({n:q.n,w:q.w,d:dt},a?{k:q.i}:{})].concat(m.gyh||[]).slice(0,40);ok.push([q.n,q.w,m.gy])}
 G.owe=[];m.gs=G;try{localStorage.setItem(MK,JSON.stringify(m))}catch(e){G.owe=O;if(O.length&&window.KG)KG.fail();return false}
 if(B&&B.fkl)B.fkl.push(...ok);/* この戦いの間の、本当に保存できた出入り。戦果の内わけに使う */return true}
function gSave(){if(window.KG&&KG.stale||HD)return;const n=(G.owe||[]).length;gkPut();if(pay()&&n)gkPut()}
// f の間に決まった「もらう・進む」を、まとめて1回で書く
function commit(f){HD++;try{return f()}finally{if(!--HD)gSave()}}
function mainS(){try{return JSON.parse(localStorage.getItem(MK)||'{}')||{}}catch(e){return {}}}
/* 福玉の出し入れ。もらう時（n>0）は、配達待ちに入れてから書く。使う時は、その場で書けた時だけ true */
function addFuku(n,w,id){const s=mainS();if(!s||s.v!==1||window.KG&&KG.stale)return false;if(n>0){G.owe=(G.owe||[]).concat({i:id||'q'+(G.oq=(G.oq||0)+1)+'.'+Date.now().toString(36),n,w:w||'神器合戦'});gSave();return true}
 if((s.gy||0)<-n)return false;s.gy=(s.gy||0)+n;if(n<0&&s.gyp)s.gyp=Math.max(0,s.gyp+n);const d=new Date();s.gyh=[{n,w:w||'神器合戦',d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}].concat(s.gyh||[]).slice(0,40);try{localStorage.setItem(MK,JSON.stringify(s))}catch(e){return false}if(n&&B&&B.fkl)B.fkl.push([n,w||'',s.gy]);return true}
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
const MAXL2=50;
// 育てる順：レベル→進化（Lv10、神器だけ）→真の姿（Lv30）→本能（真の姿のあと1つ選ぶ）→限界突破（Lv31〜50）
const HON=[{k:'atk',n:'力',t:'攻撃＋25%'},{k:'hp',n:'体',t:'体力＋30%'},{k:'cd',n:'速',t:'出撃の待ち時間−30%'}],honCost=k=>9,honOf=k=>(G.hon||{})[k];
function setHon(k,h){const c=honCost(k);if(lvOf(k)<MAXL||!isTF(k)||G.st<c)return false;G.st-=c;G.hon=Object.assign({},G.hon,{[k]:h});gSave();return true}
function canUp(k){const L=lvOf(k);if(L>=MAXL2)return false;return G.xp>=upCost(L)}
function doUp(k){if(!canUp(k))return false;const L=lvOf(k);G.xp-=upCost(L);G.lv[k]=L+1;return true}
// ===== 気力 =====
const KIMAX=()=>30+Math.min(60,Object.keys(G.clr).filter(k=>/^[\d真]/.test(k)).length)+Math.min(40,Math.floor((G.rkv||0)/50)),KIRATE=60e3;
const MIS=[{k:'win',n:'ステージを3回越える',goal:3,gy:10},{k:'dly',n:'修行を1回する',goal:1,gy:10},{k:'dep',n:'仲間を30体出す',goal:30,gy:10}];
const MISW='合戦のおつとめ：';
/* 数えた分は、その場で GK に残す（途中で読み直しても、数えた所から）。そろった日課は、達成の印と福玉を、いっしょに書く */
function misAdd(k,n){if(typeof feat==='function'&&!feat('mis'))return;G.mis=G.mis||{};G.mis[k]=(G.mis[k]||0)+n;const L=MIS.filter(m=>m.k===k&&G.mis[k]>=m.goal&&!(G.misd||{})[k]);
 if(L.length)commit(()=>{for(const m of L)if(addFuku(m.gy,MISW+m.n,misId(k))){G.misd=Object.assign({},G.misd,{[k]:1});if(B&&B.mg)B.mg.push(m.n)}});else if(!HD&&!(G.misd||{})[k]&&!(B&&B.sim)&&!(window.KG&&KG.stale))gkPut()}
/* 開いた時：日課の印と、受けとりの控えを合わせる。控えがある＝もう受けとった。印があるのに控えが無い＝まだ受けとっていない（わたす）。
   控えの無い記録（第17版まで）は、達成の印か、今日の履歴があれば、受けとった事にする（取り上げも、二度わたしもしない） */
function misFix(){delete G.misGot;const m=mainS();if(!m||m.v!==1||!G.day)return;const[y,o,d]=G.day.split('-'),dt=y+'-'+o.padStart(2,'0')+'-'+(d||'').padStart(2,'0'),old=!G.rv;G.rv=1;let ch=old||(G.owe||[]).length;
 for(const q of MIS){const i=misId(q.k),dn=(G.misd||{})[q.k];if((G.owe||[]).some(x=>x.i===i))continue;const r=paid(m,i);if(!r&&(old&&dn||(m.gyh||[]).some(x=>x.w===MISW+q.n&&(x.k?x.k===i:x.d===dt))))G.owe=(G.owe||[]).concat({i,n:0,w:''});else if(!r){if(!dn&&!((G.mis||{})[q.k]>=q.goal))continue;G.owe=(G.owe||[]).concat({i,n:q.gy,w:MISW+q.n})}
  if(!r||!dn)ch=1;G.misd=Object.assign({},G.misd,{[q.k]:1});G.mis=Object.assign({},G.mis,{[q.k]:Math.max(q.goal,(G.mis||{})[q.k]||0)})}
 if(ch)gSave()}
// ログインスタンプ：7日でひと回り。7日目はふたつ星以上が必ず出る福引券
const STAMP=[{n:'福玉10',gy:10},{n:'進化石3',st:3},{n:'経験2000',xp:2000},{n:'福玉20',gy:20},{n:'進化石3',st:3},{n:'経験5000',xp:5000},{n:'ふたつ星以上の福引券',tk:1}];
function stampGive(){const n=((G.stamp||0)%7)+1;G.stamp=n;const r=STAMP[n-1];if(r.gy)addFuku(r.gy,'ログインスタンプ'+n+'日目');if(r.st)G.st+=r.st;if(r.xp)G.xp+=r.xp;if(r.tk)G.tk=(G.tk||0)+1;return {n,r}}
function stampView(st){const e=$('#gstamp');if(!e)return;e.classList.toggle('open',!!st);e.onclick=()=>e.classList.toggle('open');e.innerHTML=`<b>ログインスタンプ</b>　${G.stamp||0}/7日目${st?'　今日のごほうび：<b style="color:#ffd85a">'+st.r.n+'</b>':''} <small class="gfa">▼</small><div class="gstp gfold">${STAMP.map((x,i)=>`<span class="${i<(G.stamp||0)?'on':''}${i===6?' big':''}"><i>${i+1}日目</i>${x.n}</span>`).join('')}</div>`}
const dailyLn=d=>`今日のおみやげ　気力 +${d.ki}${d.gy||d.st&&d.st.r.gy?'　福玉 +'+((d.gy||0)+(d.st&&d.st.r.gy||0)):''}${d.st&&!d.st.r.gy?'　'+d.st.r.n:''}`;
const dailyTxt=d=>`<b>今日のおみやげ</b><br>気力 +${d.ki}${d.gy?'　福玉 +'+d.gy:''}${d.st?'　'+d.st.n+'日目のスタンプ「'+d.st.r.n+'」':''}`;
function daily(){const d=new Date(),k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(G.day===k)return null;return commit(()=>{G.day=k;G.dtry={};G.mis={};G.misd={};G.ki+=10;const sx=seaNow(),g5=5+(sx&&sx.gy||0);const gy=addFuku(g5,'合戦の毎日のおみやげ')?g5:0;const st=stampGive();return {ki:10,gy,sea:sx,st}})}
function kiTick(){const now=Date.now(),mx=KIMAX();if(G.ki>=mx){G.kt=now;return}const n=Math.floor((now-G.kt)/KIRATE);if(n>0){G.ki=Math.min(mx,G.ki+n);G.kt+=n*KIRATE;if(G.ki>=mx)G.kt=now}}

// ===== 戦い =====
const DMGX=1.8,VIEW=560,EBASE_Y=60,ESP=110;let LANE=1300,BASE_Y=1240,USP=1190;const setLane=n=>{LANE=n||1300;BASE_Y=LANE-60;USP=LANE-110};
let B=null; // 戦いの状態
const canEvo=k=>U[k].j&&window.J[U[k].j]&&window.J[U[k].j].si!=null,tfOK=k=>!canEvo(k)||!!(G.evo&&G.evo[k]),isTF=k=>!!(G&&G.tf&&G.tf[k]&&tfOK(k)),tfCost=k=>30,evoCost=k=>12;
// 仲間・敵・主は、同じ形の箱に入れる（形をそろえると計算がずっと速い）
function Act(o){this.side=0;this.k='';this.d=null;this.n='';this.im='';this.hp=0.5;this.max=0.5;this.atk=0.5;this.rng=0;this.sp=0.5;this.ai=0.5;this.ar=false;this.kb=0;this.kbn=0;this.st=null;this.ab=null;this.x=0.5;this.y=0.5;this.at=0.5;this.fs=0.5;this.stun=0.5;this.frz=0.5;this.slow=0.5;this.weak=0.5;this.psn=0.5;this.fl=0.5;this.atkT=0.5;this.guts=0;this.nokb=false;this.pr='';this.fly=false;this.sh=0;this.rv=0;this.hard=0;this.mid=0;this.boss=0;this.big=0;this.bigz=0;this.bi=-1;this.ei=-1;this.roar=null;this.rw=0;this.tint=null;this.ev=false;this.tf=false;this.nf=false;this.na=null;this.dead=0;this.shadow=0;this.bone=0;this.warp=0;this.warped=0;this.gx=0;this.ewave=0;this.ref=0;
 this.gma=0;this.gmd=null;this.vul=0.5;this.hold=0.5;this.flee=0.5;this.wz=null;this.wper=0.5;this.wt=0.5;this.wp=0.5;this.oni=0;this.kai=0;this.kl='';this.kp=null;this.thief=0;this.ball=0;this.fuku=0;this.mirr=0;this.loot=0;this.back=0;this.ate=0;this.eat=0;this.ml=0;this.sc=0;this.kus=0.5;this.yt=0.5;this.bt=0.5;this.an=0;this.eg=0;this.pf=0;this.sg=0;this.hr=0.5;this.cr=0.5;this.hx=0.5;this.pre=0.5;this.post=0.5;this.tx=0.5;this.ty=0.5;this.vy=0.5;
 for(const q of ACT0)this[q]=0;for(const q in o)this[q]=o[q];this.hx=this.x}
const ACT0=['bt','hp','max','atk','sp','ai','x','y','at','fs','stun','frz','slow','weak','psn','fl','atkT','vul','hold','flee','wper','wt','wp','kus','yt','hr','cr','hx','pre','post','tx','ty','vy'];
// 育った強さの倍率。戦場（mkUnit）も、画面の数字と棒（stOf）も、ここだけを使う
function mulU(k,L,tm){const ev=G&&G.evo&&G.evo[k]&&canEvo(k);return{ev,m:mulL(L)*(ev?1.6:1)*(isTF(k)?1.3:1),th:(1+trB('hp')+enB(tm,'hp')+(WALLS.includes(k)?enB(tm,'wall'):0))*(honOf(k)==='hp'?1.3:1),ta:(1+trB('atk')+enB(tm,'atk'))*(honOf(k)==='atk'?1.25:1)}}
function mkUnit(k,L){const d=U[k],{ev,m,th,ta}=mulU(k,L,B&&B.team||[]);return new Act({side:0,k,d,ev,nf:!!d.nf,tint:!na(k)&&d.tn||null,tf:isTF(k),n:(isTF(k)?'真・':ev?'超・':'')+d.n,na:na(k),im:na(k)?na(k):ev?'s'+window.J[d.j].si:(d.im||('i'+window.J[d.j].i)),hp:d.hp*m*th,max:d.hp*m*th,atk:d.atk*m*ta,rng:d.rng,sp:d.sp,ai:d.ai,ar:!!d.ar,kb:d.kb,kbn:0,st:d.st||[],ab:d.ab||{},y:USP,x:(R()-.5)*230,at:R()*.3,fs:0,stun:0,frz:0,slow:0,guts:d.ab&&d.ab.guts?1:0,nokb:!!(d.ab&&d.ab.nokb)})}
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
 B={sid,s,cap:ktCap(s),t:0,nw:0,fz:0,team:team.filter(k=>U[k]),O,u:[],e:[],fx:[],num:[],money:s.rule&&s.rule.mon||100,w:1,cd:{},cn:0,cnMax:32,hb:{hp:4000*(1+trB('base'))*(opt.sim?1:1+.1*bupLv('hp')),max:4000*(1+trB('base'))*(opt.sim?1:1+.1*bupLv('hp'))},eb:{hp:s.eb,max:s.eb},wv:s.w.map(()=>({n:0,next:0})),wv2:[],bossOut:false,state:'play',kills:0,fkl:[],mg:[],log:{dep:{},wal:0,cn:0},sim:!!opt.sim,sl:1,slA:0,fl:null,mv:{}};
 for(const k of B.team)B.cd[k]=0;B.cnMax=32*(B.sim?1:1-.04*bupLv('cn'))*(1-enB(B.team,'cn'));if(SHI)SHI.init(s);B.kz=opt.kz!==undefined?opt.kz:kzOf(s);if(!B.sim&&WZA){for(const k of B.team){WZA.warm({side:0,k});if((window.ART2||{})['a_'+k])im('a_'+k);if((U[k].ab||{}).sum)im('e10')}for(const w of s.w)WZA.warm({side:1,ei:w[1]});if(s.bs!=null)WZA.warm({side:1,boss:1,bi:s.bs});if(B.kz)for(const q of WZA.parse(KZT[B.kz].f||''))if(q.im)im(q.im)}if(!B.sim){let cur=null,q=null;/* 大物の知らせ（pr）を出している間は、ほかの知らせを待たせる */Object.defineProperty(B,'call',{get:()=>cur,set:v=>{if(v&&cur&&cur.pr&&!v.pr&&cur.d>0){v.at=B.t;q=v;return}if(!v&&q){const x=q;q=null;if(B.t-x.at<2.5){cur=x;return}}cur=v}});B.call={t:s.o||'合戦はじめ！',d:s.o?2.6:1.6}}return B}
const wRate=w=>(TN.mr+TN.ms*(w-1))*HV.m/HV.u,wCap=w=>600+450*(w-1),wCost=w=>w>=8?null:Math.round(80*w/HV.u/5)*5;
const fieldN=()=>{let n=0;for(const u of B.u)if(!u.dead&&u.mn)n++;return n},fieldFull=()=>!!HV.cap&&!!B&&fieldN()>=HV.cap;
function canDep(k){const r=B&&B.s.rule;if(fieldFull())return false;if(B&&B.u.length>=(U[k].ab&&(U[k].ab.twin||U[k].ab.sum)?48-(U[k].ab&&U[k].ab.sum||0):50))return false;if(!ruleOk(r,k)||r&&r.ucap&&B&&B.u.filter(u=>!u.bone&&!u.shadow).length>=r.ucap)return false;if(B&&B.wise===1&&SHI&&SHI.avoid(k))return false;return B&&B.state==='play'&&B.team.includes(k)&&B.cd[k]<=0&&B.money>=cst(k)}
const SLOT=[-100,-35,35,100];// 仲間の列（奥→手前）
// 攻めどき：大物が出たとき・隊長を倒したとき。少しの間、仲間がみんな速く、強くなる（ためて、一気に押す）
function rushOn(t){B.rush=Math.max(B.rush||0,t);B.rushM=B.rush;B.buff=Math.max(B.buff||0,t);if(!B.sim)B.fx.push({k:'wave',x:0,y:USP-60,t:0,d:.55})}
function deploy(k){if(!canDep(k))return false;snd('dep');misAdd('dep',1);const L=Math.min(effL(k,B.O),B.cap);B.money-=cst(k);B.cd[k]=U[k].cd*(honOf(k)==='cd'?.7:1)*(1-enB(B.team,'cd'));const u=mkUnit(k,L);u.mn=1;{const n=SLOT.map(x=>B.u.filter(q=>!q.dead&&Math.abs(q.hx-x)<20).length),m=Math.min(...n),c=SLOT.filter((x,i)=>n[i]===m);u.x=u.hx=c[Math.floor(R()*c.length)]+(R()-.5)*14}B.u.push(u);B.dpT=B.t;B.log.dep[k]=(B.log.dep[k]||0)+1;
 if(!B.sim&&rolOf(k)==='big'&&!(B.cutd||{})[k]){(B.cutd=B.cutd||{})[k]=1;if(!B.auto&&!G.x2){B.cut={k,t:0,d:1};B.stopT=Math.max(B.stopT||0,.72)}snd('big');B.shake=6}
 if(u.ab.twin){const v=mkUnit(k,L);v.hp=v.max=u.max*.6;v.atk*=.6;v.x=-u.x;v.y+=30;v.shadow=1;B.u.push(v)}
 if(u.ab.warp){const f=frontY(1);if(f!=null)u.y=Math.min(USP,f+90)}
 if(u.ab.sum)for(let i=0;i<u.ab.sum;i++){const v=mkUnit('bokuto',L);v.n='骨の兵';v.im='e10';v.na=null;v.tint=null;v.nf=1;v.hp=v.max=u.max*.35;v.atk=u.atk*.25;v.x=(i?1:-1)*50;v.y+=20+i*20;v.bone=1;B.u.push(v)}
 return true}
// 負けたとき、その戦いの「出し方」で足りなかったことを1つだけ言う（出し方だけで勝率が8割と4割に分かれるので、ここを教える）
// 前に負けたときと比べて、良くなった所だけを言う
function better(s){const o=G.ktb=G.ktb||{},p=o[s.id],now={k:B.kills,t:Math.round(B.t),e:Math.min(99,Math.round(100-B.eb.hp/B.eb.max*100))};const L=[];if(p){if(now.k>p.k)L.push('倒した敵が '+(now.k-p.k)+'体 ふえた');if(now.t>p.t+3)L.push((now.t-p.t)+'秒 長くもちこたえた');if(now.e>p.e)L.push('敵の城を '+(now.e-p.e)+'% 多くけずった')}o[s.id]=p?{k:Math.max(p.k,now.k),t:Math.max(p.t,now.t),e:Math.max(p.e,now.e)}:now;gSave();return L.length?`<p class="gbet">前より良くなった！<br><b>${L.join('<br>')}</b></p>`:''}
// 第14版：次に本当にできる事だけを言う（編成にいない役割・上限のかまど・使えない奥義・呼べなかった子は、すすめない）
function playTip(){const r=B.s.rule||{},T=Math.max(1,B.t),wl=B.team.filter(k=>WALLS.includes(k)&&ruleOk(r,k)),okL=B.team.filter(k=>ruleOk(r,k)),nm=okL.length<4?okL.map(nmC).join('と'):'仲間';
 const dn=Object.values(B.log.dep).reduce((a,b)=>a+b,0),nx=okL[0];if(!dn&&nx)return `<i class="tkf"><img src="${iconOf(nx)}" alt=""></i>仲間を、1体も呼ばなかった。合戦が始まったら、画面の下の<span style="white-space:nowrap">仲間の絵</span>を押そう`;
 if(dn*12<T&&B.fz/T>.35&&B.t>20)return `<i class="tkf"><img src="${iconOf(nx)}" alt=""></i>呼んだ仲間は${dn}体だけ。だんごは、余っていた。仲間の絵が明るい時は、すぐ押そう`;
 if((B.wgo||0)>=2&&!B.wst)return '赤い輪の大技を、一度も止められなかった。消える前に、輪をなぞって斬ると止まる';
 if((B.cdw||0)/T>.2)return (B.sli||0)/B.cdw>.4||okL.length<4/* 仲間が3体までの時は、手本も「続けて呼ぼう」。間をあけろとは言わない */?`${nm}が、また呼べるまで待つ時間が長かった。その間は、カイが敵をなぞって斬ろう`:`${nm}を、いっぺんに呼ぶと、しばらくだれも呼べない。1体ずつ、間をあけて呼ぼう`;
 if(B.w<=2&&!(r.wmax<=2)&&B.t>15)return `かまどがLv${B.w}のままだった。敵が遠いうちに<span style="white-space:nowrap">2〜3回</span>上げると、仲間をどんどん出せる`;
 if(wl.length&&B.nw/T>.3)return `<i class="tkf"><img src="${iconOf(wl[0])}" alt=""></i>壁がいない間に、押しこまれた。壁を切らさずに出そう`;
 if(!wl.length&&!r.nowall&&!r.minc)return `編成に「壁」がいない。${ruleOk(r,'bokuto')?'木刀':'「壁」の仲間'}を入れると、敵を止められる`;
 {const L=B.team.filter(k=>rolOf(k)==='big'&&ruleOk(r,k)).sort((a,b)=>U[a].c-U[b].c),k=L.find(k=>!B.log.dep[k])&&!L.some(k=>B.log.dep[k])?L[0]:null;if(k&&B.t>45&&cst(k)<=wCap(Math.min(8,r.wmax||8)))return `<i class="tkf"><img src="${iconOf(k)}" alt=""></i>大物を一度も出せなかった。${cst(k)>wCap(B.w)?'かまどを上げて':wl.length?'壁で止めて':'敵が遠いうちに'}、だんごを${cst(k)}までためよう`}
 if(!r.nocn&&!B.log.cn&&B.t>B.cnMax+10)return '奥義を一度も使わなかった。光ったら、敵が集まったときに押そう';
 {/* かまどを、その合戦の上限まで上げても、ためられる量より高い子：敵を倒した分は、上限をこえてたまる */const cp=wTop(),k=B.team.filter(k=>ruleOk(r,k)&&cst(k)>cp&&cst(k)<=cp*1.5&&!B.log.dep[k]).sort((a,b)=>cst(a)-cst(b))[0];if(k&&wCap(B.w)>=cp)return `<i class="tkf"><img src="${iconOf(k)}" alt=""></i>${nmC(k)}は、だんご${cst(k)}。かまどでたまるのは${cp}まで。いっぱいの時に敵を倒すと、あと${cst(k)-cp}を、こえてためられる`}
 if(B.fz/T>.35)return wCap(B.w)<wTop()?'だんごがいっぱいのまま待つ時間が長かった。仲間を出すか、かまどを上げよう':'だんごがいっぱいのまま待つ時間が長かった。たまったら、すぐ仲間を出そう';
 return ''}
function wallet(){const c=wCost(B.w);if(B.s.rule&&B.s.rule.wmax&&B.w>=B.s.rule.wmax)return false;if(c==null||B.money<c||B.state!=='play')return false;B.money-=c;B.w++;B.log.wal++;return true}
// 奥義の種類（出陣の前に選ぶ）と、陣の強化
const CNK=[{k:'issen',n:'天地一閃',t:'全部の敵に傷とふっとばし',at:null},{k:'hyo',n:'氷結',t:'主のほかを4秒凍らせる',at:'3-4'},{k:'rai',n:'雷霆',t:'前の5体に大きな傷（主にも効く）',at:'6-4'},{k:'kaze',n:'疾風',t:'敵を全部、大きく押し戻す',at:'9-4'},{k:'mamori',n:'守護',t:'城を30%回復し、仲間の攻撃を8秒1.5倍',at:'12-4'}];
const cnOpen=c=>!c.at||!!G.clr[c.at],cnNow=()=>{const c=CNK.find(x=>x.k===G.cnk);return c&&cnOpen(c)?c:CNK[0]};
const BUP=[{k:'hp',n:'城の体力',t:'1段ごとに＋10%'},{k:'money',n:'だんごのたまる速さ',t:'1段ごとに＋5%'},{k:'cn',n:'奥義の溜め',t:'1段ごとに−4%'}],bupLv=k=>((G.bup||{})[k]||0),bupCost=(k,l)=>Math.round(600*Math.pow(l+1,1.5));
/* 奥義の名（第18版）：押した、その時に出す。「総攻撃！」などの帯が出ている間は、帯のすぐ下（大きな字の置き場）に。帯が消えてから、斬りおわった技の名を遅れて言わない */
const cnSay=t=>{B.call=null;if(B.al&&B.al.big)return;if(!B.al){B.call={t,d:1,cn:1};return}B.fx=B.fx.filter(f=>f.e!=='gio');B.gioT=B.t;B.num=B.num.filter(n=>!n.big);B.num.push({x:0,y:0,mid:1,h:175,v:t,t:-.4,c:'#ffb02a',big:1})};
function cannon(){if(B.s.rule&&B.s.rule.nocn)return false;if(B.cn<B.cnMax||B.state!=='play'||!B.sim&&B.al&&B.al.big&&!B.al.win)return false;snd('cn');B.cn=0;B.log.cn++;if(!B.sim){B.fx.push({k:'cn',t:0,d:1.15,c:{hyo:['#8fe4ff','#3aa8ff'],rai:['#fff27a','#ffb800'],kaze:['#a8ffc8','#2fd07a'],mamori:['#9fc4ff','#4a7dff']}[cnNow().k]||['#ffe45e','#ff8a1e']});B.shake=Math.max(B.shake||0,14);cnSay(cnNow().n+'！')}if(SHI){const r=SHI.cn();B.cn=B.cnMax*SHI.cnBack();if(r)return true}const ck=B.sim?'issen':cnNow().k;const base=40+25*B.w;
 if(ck==='hyo'){for(const e of B.e)if(!e.dead){hit(e,base*.3*(1+.08*avgL()),null,{cn:1});if(!e.boss)e.frz=Math.max(e.frz,4);else e.slow=Math.max(e.slow,4)}if(!B.sim)cnSay('氷結！');return true}
 if(ck==='rai'){const L=B.e.filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,5);for(const e of L)hit(e,base*2.6*(1+.08*avgL()),null,{cn:1});if(!B.sim){B.fx.push({k:'bolt',x:0,y:0,t:0,d:.5});cnSay('雷霆！')}return true}
 if(ck==='kaze'){for(const e of B.e)if(!e.dead){e.y=Math.max(ESP,e.y-300);e.stun=Math.max(e.stun,.6)}if(!B.sim)cnSay('疾風！');return true}
 if(ck==='mamori'){B.hb.hp=Math.min(B.hb.max,B.hb.hp+B.hb.max*.3);B.buff=8;if(!B.sim){B.fx.push({k:'heal',x:0,y:BASE_Y-200,t:0,d:.8});cnSay('守護！')}return true}
 for(const e of B.e){if(e.dead)continue;hit(e,base*(1+.08*avgL()),null,{cn:1});if(!e.dead&&!e.boss)knock(e)}return true}
// ===== カイの技（遊び手が自分の指で使う）=====
// 一閃：戦場をなぞると、カイが走りぬけて斬る。気合1つ（最大3つ、7秒で1つもどる）
// 強敵が力をためている間に一閃で斬ると、その大技が止まり、しばらくよく効く（halt）。タイミングは問わない
const SLM=3,SLT=HV.st,KU0=.62,GU=26,slDmg=()=>38*(B&&B.s.kt?1:HV.sl)*mulL(avgL())*(1+.45*clamp((avgL()-5)/12,0,1));
// GU：向きあう両軍の絵が重ならないよう、絵を半歩うしろへ下げる（当たりの場所も同じだけ下げる）
const vY=a=>a.y+(a.side?-GU:GU),wY=a=>vY(a)+(a.side?-1:1)*(a.vq||0)*V.z/V.ku;// wY：絵が見えている横の位置（重なった子は、少し後ろにずらして描いている）
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,q=dx*dx+dy*dy,t=q?clamp(((px-ax)*dx+(py-ay)*dy)/q,0,1):0;return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
// 続けてなぞると「連なぎ」：RNT 秒のうちに次を斬ると、2の太刀・3の太刀と大きくなる（炎を3つとも使うので、大技を止める分がなくなる）
const RNT=1.7,RNW=[0,1,1.2,1.7],RND=[0,1,1.3,2.1],KZT=WZA?WZA.KZ:{};
const kzHave=()=>{const O=B&&B.O||owned();return Object.keys(KZT).filter(k=>O[k])};
// おすすめの神器：節のしるしに2倍きくもの → ないときは、そろえるのがむずかしい順
const kzBest=(s,L)=>{const n={};for(const w of s.w){const p=wPr(w);if(p)n[p]=(n[p]||0)+1}const v=k=>(KZT[k].st||[]).reduce((a,p)=>a+(n[p]?2+n[p]*.1:0),0)+Object.keys(KZT).indexOf(k)*.02+(s.bs!=null&&KZT[k].boss?1:0);return L.slice().sort((a,b)=>v(b)-v(a))[0]||null};
const kzOf=s=>{const L=kzHave();return !L.length?null:L.includes(G.kz)?G.kz:kzBest(s,L)};
// 一閃は、なぞった所をそのまま斬る。長さは SLL まで
// 「敵の体力の何割かを必ずけずる」形にはしない（敵を強くしても一閃だけで勝てて、仲間を集める意味がなくなる）
const SLL=250;
function kzHurt(e,d,z,o={}){let m=1;if(e.pr&&(z.st||[]).includes(e.pr))m*=2;if(e.boss&&z.boss)m*=z.boss;if(z.rage)m*=1+z.rage*clamp(1.15*(1-B.hb.hp/B.hb.max),0,1);hit(e,d*m,null,Object.assign({cn:1,sl:1,sp:m>=2},o));if(e.dead||e.ball)return;
 const q=e.boss?.35:e.mid?.6:1;if(z.frz&&!e.boss)e.frz=Math.max(e.frz,z.frz*q);if(z.slow)e.slow=Math.max(e.slow,z.slow*q);if(z.weak)e.weak=Math.max(e.weak||0,z.weak*q);if(z.stun)e.stun=Math.max(e.stun,z.stun*q);if(z.push&&!e.boss&&!e.nokb)e.y=Math.max(ESP-20,e.y-z.push*q)}
// 体（足もと・胸・頭の3点と、体の太さ）に線がふれたら当たり。線は [高さ, 世界の y]
// 絵を描き直しても、なぞって当たる広さは変えない（焔喰は、描き直す前の大きさで計算する）
const HITV={n_homura:1.579,v_homura:1.323};
const bsc=e=>YU?yz(e)*(HITV[e.im]?HITV[e.im]/(YU.LIST[e.im]||1):1)/78:e.boss?178/78:e.side?84*(e.bigz||1)/78:(e.na?NAZ[e.na]||1.18:1);
/* EYE：指でなぞった線は「見えている所」で当てる。奥の列は上に、手前の列は下に描いているので、その分だけ高さを合わせる。当たりの幅と、横の位置は変えない。自動の一閃は、もとのまま（0） */
let EYE=0;const eyeH=e=>EYE?-clamp(e.x||0,-150,150)/MIDW*V.dep*98:0,seenA=(px,py)=>{/* 指を置いた所に見えている仲間（ふみこみ中は、ふみこんだ先の絵で見る） */const [x0,y0]=inv(px,py),q=Math.min(150,x0),X=y0*KU0,I=B.u.filter(tgOk).map(a=>{const k=98*bsc(a),x=(wY(a)+(a.lg||0))*KU0;EYE=1;const u=eyeH(a);EYE=0;/* 踏みこみはじめ・もどりぎわは、立っていた所に指を置いても同じ子 */const w=wY(a)*KU0,H=x=>segD(X,q,x,k*.12+u,x,k*.8+u)-k*.16<=30,D=x=>Math.hypot(x-X,k*.45+u-q);return{a,h:H(x)||H(w),d:Math.min(D(x),D(w)+(x===w?0:6))}}).filter(o=>o.h).sort((a,b)=>a.d-b.d);return I.length?I[0].a:null},nearA=(x0,y0)=>{const D=a=>EYE?Math.hypot((wY(a)-y0)*KU0,98*bsc(a)*.45+eyeH(a)-x0):Math.abs(a.y-y0);return(a,b)=>D(a)-D(b)}/* 線に触れた仲間のうち、指を置いた所に、いちばん近く見えている子から */,onLine=(L,x0,y0,x1,y1,w)=>{const X0=y0*KU0,X1=y1*KU0;return L.filter(e=>{if(e.dead)return false;const k=98*bsc(e),x=(EYE&&!e.side?wY(e):vY(e))*KU0,u=eyeH(e);return Math.min(segD(x,k*.12+u,X0,x0,X1,x1),segD(x,k*.45+u,X0,x0,X1,x1),segD(x,k*.8+u,X0,x0,X1,x1))<=w+k*.16})},lineHit=(...q)=>onLine(B.e,...q);
const cst=k=>U[k].c;
// いっしょ斬り：なぞった線が、光っている神器の仲間を通ってから敵に当たると、その神器の一閃もいっしょに出る（同じ子は TGT 秒休む）
const TGT=HV.tgt||8,TGM=HV.tgm||1.6,tgOk=u=>!u.dead&&!u.shadow&&!u.ball&&U[u.k]&&!!U[u.k].j&&!!KZT[u.k]&&!(u.tgt>B.t)&&u.stun<=0,TGK=['wid','boss','frz','slow','weak','stun','push','burn','boom','echo','soul','rage'],
 tgMix=(a,b)=>{const z=Object.assign({},b);for(const k of TGK)if(a[k]||b[k])z[k]=Math.max(a[k]||0,b[k]||0);for(const k of['chain','gold','cn','fix'])if(a[k]||b[k])z[k]=(a[k]||0)+(b[k]||0);z.mir=a.mir||b.mir;z.pull=a.pull||b.pull;z.st=[...new Set([...(a.st||[]),...(b.st||[])])];z.m=Math.max(a.m||1,b.m||1)*TGM;return z};
// なぞった指 → 斬る線（短い時は少しのばし、長い時は SLL で切る）。途中の見せ方と、はなした後の判定で同じ物を使う
const slLine=(x0,y0,x1,y1)=>{const z=B.kz&&KZT[B.kz]||{},L=Math.hypot((y1-y0)*KU0,x1-x0);x0=clamp(x0,8,150);x1=clamp(x1,8,150);const q=clamp(SLL*(z.len||1)/Math.max(1,L),.01,1.25);return [x0,y0,x0+(x1-x0)*q,clamp(y0+(y1-y0)*q,EBASE_Y-20,USP+60)]};
function slash(x0,y0,x1,y1,ju,je){if(!B||B.state!=='play'||B.sl<1)return null;const fx0=new Set(B.sim?[]:B.fx);let z=B.kz&&KZT[B.kz]||{},pt=null;const L=Math.hypot((y1-y0)*KU0,x1-x0);if(L<24)return null;[x0,y0,x1,y1]=slLine(x0,y0,x1,y1);
 if(!B.sim)B.num=[];const lv=B.rn=B.slT!=null&&B.t-B.slT<RNT?Math.min(3,(B.rn||1)+1):1;B.slT=B.t;B.sl--;B.log.sl=(B.log.sl||0)+1;
 if(!HV.notg&&B.e.some(e=>!e.dead)){pt=ju&&tgOk(ju)&&B.u.includes(ju)?ju:onLine(B.u.filter(tgOk),x0,y0,x1,y1,30).sort(nearA(x0,y0))[0]||null;if(pt&&(je||lineHit(x0,y0,x1,y1,34*Math.max(z.wid||1,KZT[pt.k].wid||1)).length)){z=tgMix(z,KZT[pt.k]);pt.tgt=B.t+TGT;B.log.tg=(B.log.tg||0)+1;(B.tgk=B.tgk||{})[pt.k]=(B.tgk[pt.k]||0)+1}else pt=null}
 const w=34*(z.wid||1)*RNW[lv];
 if(z.pull){const m=(y0+y1)/2;for(const e of lineHit(x0,y0,x1,y1,w*2.4))if(!e.boss&&!e.mid&&!e.nokb)e.y=Math.min(USP+10,e.y+(m-e.y)*.6)}
 const H=lineHit(x0,y0,x1,y1,w);if(je&&!je.dead&&!H.includes(je))H.push(je);const d=slDmg()*(z.m||1)*RND[lv],k00=B.kills;let kl=0;
 for(const e of H){const k0=B.kills,wn=windOf(e);kzHurt(e,d,z);if(wn&&!e.dead){halt(e);continue}if(!e.dead&&!e.boss&&!e.mid&&!e.ball)knock(e);if(e.dead&&B.kills>k0){kl++;B.money=Math.min(wCap(B.w)*1.5,B.money+(15+e.max/500)*.6)}}
 const F=H,alive=e=>!e.dead&&!H.includes(e);
 if(H.some(e=>e.y>BASE_Y-230)&&(B.svT==null||B.t-B.svT>9)){B.svT=B.t;B.log.sv=(B.log.sv||0)+1;if(!B.sim)snd('save')}
 if(z.mir){const M2=lineHit(x0,y0-190,x1,y1-190,w).filter(alive);for(const e of M2)kzHurt(e,d*.8,z)}
 if(z.chain&&F.length){const c=F[0];for(const e of B.e.filter(alive).sort((a,b)=>Math.abs(a.y-c.y)-Math.abs(b.y-c.y)).slice(0,z.chain)){kzHurt(e,d*.6,z);if(!B.sim)WZA.emit(B.fx,c,e,'blt/.7/'+z.c,1)}}
 if(z.boom)for(const e of B.e.filter(e=>alive(e)&&F.some(f=>Math.abs(f.y-e.y)<140)).slice(0,12))kzHurt(e,d*z.boom,z);
 if(z.echo)(B.ech=B.ech||[]).push({v:EYE,t:B.t+.55,a:[x0,y0,x1,y1],w,d:d*z.echo});const bn=z.burn||0;if(bn)(B.brn=B.brn||[]).push({v:EYE,t:B.t+2.6*bn,n:B.t+.45,a:[20,y0,20,y1],w:w*.9,d:d*.2});
 if(z.gold&&F.length)B.money=Math.min(wCap(B.w)*1.5,B.money+z.gold/600*wCap(B.w)*Math.min(8,F.length));if(z.cn)B.cn=Math.min(B.cnMax,B.cn+B.cnMax*z.cn*Math.min(8,F.length));if(z.fix&&H.length)B.hb.hp=Math.min(B.hb.max,B.hb.hp+B.hb.max*z.fix);if(z.soul)B.sl=Math.min(SLM,B.sl+Math.min(1,z.soul*(B.kills-k00)));
 B.log.kk=(B.log.kk||0)+(B.kills-k00);if(!B.sim){if(pt){G.tip=G.tip||{};G.tip.tg=(G.tip.tg||0)+1;B.fx=B.fx.filter(f=>f.e!=='gio');B.num.push({x:0,y:wY(pt),h:175,v:nmS(pt.k)+'と いっしょ斬り！',t:-.9,c:z.c,big:1});snd('parry');B.gioT=B.t;pt.glw=performance.now()/1000+.34;B.shake=Math.max(B.shake||0,UG?3:8);B.fx.push({k:'foot',x:pt.x,y:wY(pt),t:0,d:.45,c:z.c||'#ffd23a'})}slashFx({x0,y0,x1,y1,pt:pt&&pt.k,pc:pt&&KZT[pt.k].c},H,z,lv,kl,fx0);if(!H.length)snd('hit')}return {n:H.length,k:kl,x1,y1,lv,tg:pt&&pt.k}}
// 見せ方：カイが走りぬける → 一拍おいて、敵がいっせいに斬れる
const tsOf=()=>{const m=mainS(),k=m.tse;return k!=null&&(m.tsd||{})[k]?{k,sn:m.tsd[k]>2}:null}; // 本編で着けた太刀筋（見た目だけ）
function slashFx(q,H,z,lv,kl,fx0){const dl=q.pt?UG?.13:.05:0;B.kai=Object.assign(q,{t:-dl,d:.26,c:B.ts?KY.TS[B.ts.k].c:z.c||'#ffb02a',lv,wd:(z.wid||1)*RNW[lv]});if(B.ts){B.tsp=(B.tsp||[]).slice(-60);KY.burst(B.ts.k,sx(0,q.y0),hy(q.x0),sx(0,q.y1),hy(q.x1),B.ts.sn,f=>B.tsp.push(f))}snd('slash');if(lv>1)snd('cut2');if(H.length){B.stopT=Math.max(B.stopT||0,Math.min(.13,.05+.012*H.length+(lv>2?.04:0)));B.shake=Math.min(lv>2?14:9,2+H.length+lv*2);B.cpz=Math.max(B.cpz||0,lv>2?.05:.02)}
 /* 絵と数字だけ、刀が通りすぎるまで待たせる（傷と点は、もう決まっている）。止まっている間（stopT）は絵の時計も止まるので、その分をひく */
 let wt=.1+dl;if(UG){const w=dl+(q.pt?.1:.11);if(q.pt&&H.length)B.stopT=Math.max(B.stopT,w);wt=Math.max(.01,w-(B.stopT||0));const at=performance.now()/1000+w;for(const e of H)e.rvw=at;for(const b of B.brn||[])if(!b.at)b.at=at;{const N=B.num.filter(n=>!n.big&&n.c==='#fff'&&n.v>0);if(N.length>2){const sum=N.reduce((s,n)=>s+n.v,0),av=k=>N.reduce((s,n)=>s+n[k],0)/N.length;B.num=B.num.filter(n=>!N.includes(n));B.num.push({x:av('x'),y:av('y'),h:av('h')+6,v:sum,n:N.length,t:-.1,c:'#fff',sz:1.45})}}for(const n of B.num)if(!n.big)n.at=at;for(const f of B.fx)if(!fx0.has(f)&&(f.k==='die'||f.k==='burst'||f.k==='pop'))f.t-=wt}
 if(WZA)for(const [i,e] of H.slice(0,14).entries()){const y=wY(e);B.fx.push({k:'wz',e:'arc',x:e.x,y:y+10,x2:e.x,y2:y,s:.85*RNW[lv],c:z.c||'#ffb02a',r:i%2?1.1:-.4,t:-wt-i*.018,d:.26,fc:i%2?1:-1},{k:'wz',e:'spk',x:e.x,y,x2:e.x,y2:y,s:.8*RNW[lv],c:z.c||'#ffe45e',r:i,t:-wt-.03-i*.018,d:.28,fc:1});if(z.f&&i<5){const n0=B.fx.length;WZA.emit(B.fx,{side:0,x:e.x,y:y+30},{side:1,x:e.x,y},z.f,1,{s:RNW[lv]*.68});for(let j=n0;j<B.fx.length;j++)B.fx[j].t-=wt}}}/* 神器の技の絵は、次の敵の動きが見える大きさに */
// 神器の一閃が残したもの：火の道・影のもう一太刀
function kzTick(){if(B.ech&&B.ech.length&&B.ech[0].t<=B.t){const q=B.ech.shift(),z=KZT[B.kz]||{};EYE=q.v||0;for(const e of lineHit(...q.a,q.w))kzHurt(e,q.d,z);EYE=0;if(!B.sim){B.kai={x0:q.a[2],y0:q.a[3],x1:q.a[0],y1:q.a[1],t:0,d:.22,c:z.c,lv:1,wd:1,sh:1};snd('slash')}}
 if(B.brn&&B.brn.length){for(const b of B.brn)if(B.t>=b.n){b.n=B.t+.45;EYE=b.v||0;const L=lineHit(...b.a,b.w);EYE=0;for(const e of L)hit(e,b.d*(e.pr==='so'?2:1),null,{cn:1,sl:1,sp:1,brn:1})}B.brn=B.brn.filter(b=>b.t>B.t)}}
// 力をためている強敵：残り秒と、ためる長さ
const windOf=a=>!a||a.dead?null:a.wp>0?{l:a.wp,T:SHI.WT}:a.boss&&a.rw?{l:Math.max(.01,a.roar),T:2.4}:null;
function halt(a){const w=windOf(a);if(!w)return;B.log.par=(B.log.par||0)+1;if(a.wp>0)SHI.stop(a);else{a.rw=0;a.roar=11;a.vul=5;a.stun=Math.max(a.stun,1.2);B.wst=(B.wst||0)+1}
 if(!B.sim){if(UG)B.num=B.num.filter(n=>n.v!=='とめた！');B.num.push({x:0,y:vY(a),h:150,v:'止めた！',t:-.5,c:'#ffe45e',big:1});B.stopT=.16;B.shake=12;snd('parry');G.tip=G.tip||{};G.tip.hl=(G.tip.hl||0)+1}}
// ===== 山場：敵の陣を半分けずると、門が開いて総攻撃。率いる大将は、力をためて大きく振る =====
const furyOK=s=>!s.dojo&&s.bs==null&&!s.w.some(w=>wo(w).big);
const CAPN=['の大将','の頭','の親分'];
function fury(){B.fur={n:0,N:Math.round(clamp(4+B.s.m*.25,4,9)/HV.e),t:.6};const e=capOf(CAPN[B.s.k%3],{big:1.65,hp:B.s.tower?2.6:3.8,atk:1.25});if(!e)return;B.cap1=e;e.bt0=B.t;
 bossPush(190,.5);if(!B.sim){B.al={t:'総攻撃！',s:e.n+'が出てきた',d:2,T:2};B.fx.push({k:'roar',x:0,y:ESP,t:0,d:.8});B.shake=10;snd('alarm')}}
// 主・大将が出てきた時だけ、門の近くの仲間が押し返される（衝撃波が見える）
function bossPush(d,st){for(const u of B.u)if(!u.dead&&!u.nokb&&u.y<EBASE_Y+560){u.y=Math.min(USP,u.y+d);u.stun=Math.max(u.stun,st)}if(!B.sim)B.fx.push({k:'push',x:0,y:ESP,t:0,d:.6})}
function peaks(dt){if(!B.fur&&B.eb.hp<=B.eb.max*.5&&B.state==='play'&&furyOK(B.s))fury();
 if(B.fur&&B.fur.n<B.fur.N){B.fur.t-=dt;if(B.fur.t<=0){B.fur.t=.45;const ws=B.s.w.filter(w=>w[4]==null&&!wo(w).big),w=ws[B.fur.n%ws.length];if(w){const e=mkEnemy(w[1],B.s.m,w[5]);crowd(e);heavy(e);B.e.push(e)}B.fur.n++}}
}
// 物語の節は、敵が「波」になって来る：しずかな間 WVA 秒と、押しよせる間 WVB 秒が交互。回を追うごとに濃くなるので、長引くほど危ない
// 波の始まりに敵の陣太鼓が鳴り、敵の陣に取りついた仲間は押し返される（攻める→押し返される→しのぐ→攻め返す、の山と谷を作る）
// 2回目の波からは「先鋒」が先頭に立つ。大振りで前線を崩すので、一閃・奥義で止める。倒すと「攻めどき」で、仲間が速く強くなる
const CRH=.8,CRA=1,WVA=19,WVB=9,WVP=WVA+WVB,CPH=2,CPG=.5,CPA=1.3,CPS=.7,CPV=1.4,RSH=8;
const capW=()=>B.s.w.filter(w=>w[4]==null&&!wo(w).big).sort((a,b)=>EV()[b[1]].hp-EV()[a[1]].hp)[0];
function capOf(nm,q){const w=capW();if(!w)return null;const sk=skOf(B.s,w[1]),e=mkEnemy(w[1],B.s.m,Object.assign({},w[5],{n:(sk?sk[0]:EV()[w[1]].n)+nm,kb:3,wz:'oburi',wper:4,wt:1},q));e.warp=0;e.x=0;e.cap=1;e.swp=CPS;e.sp*=CPV;if(sk&&!e.tint)e.tint=sk[1];if(e.rng<90)e.rng=90;B.e.push(e);return e}
// 先鋒・大将を倒した：敵が総くずれ、仲間が勢いづく
function capDown(t){rushOn(RSH);B.money=Math.min(wCap(B.w)*1.5,B.money+wCap(B.w)*.12);for(const e of B.e)if(!e.dead&&!e.boss&&!e.cap&&!e.mid){knock(e);e.stun=Math.max(e.stun,1)}if(!B.sim){B.al={t:'攻めどき！',d:1.5,T:1.5,c:'#b8860b'};snd('win')}}
const wavy=s=>plain(s)||s.evw!=null||s.daily!=null||!!s.tower,wvK=t=>Math.floor(t/WVP),inWv=t=>t%WVP>=WVA,pulse=(s,t)=>!wavy(s)?1:inWv(t)?.22/(1+.25*wvK(t)):2.2,crowd=e=>{if(!wavy(B.s))return;e.hp=e.max=e.max*CRH;e.atk*=CRA;e.cr1=1;if(inWv(B.t)){e.atk*=1.2;e.sp*=1.25;e.cr2=1}};
function drum(dt){if(!wavy(B.s))return;const w=inWv(B.t)?wvK(B.t)+1:0;if(!w||w===B.wk)return;B.wk=w;const cap=w>1&&B.sid>1&&!B.bossOut&&!(B.cap1&&!B.cap1.dead&&B.t-B.cap1.bt0<12)?capOf('の隊長',{big:1.45,hp:CPH+CPG*Math.min(5,w-2),atk:CPA}):null;
 if(!B.sim){B.al={t:cap?cap.n+'が来る！':'敵の波が来る！',d:1.5,T:1.5,sm:1};B.fx.push({k:'roar',x:0,y:ESP,t:0,d:.8});B.shake=6;snd('alarm')}}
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
  {const th=(t.ab.thorn||0);if(th&&a&&a.rng<150&&!a.dead&&!o.refl)hit(a,d*th,t,{refl:1})}
 }
 if(a&&a.ab&&a.ab.rage&&a.side===0)m*=1+1.5*(1-a.hp/a.max);if(a&&a.side===0&&B.buff>0)m*=1.5;m*=late();
 const dd=d*m*DMGX;const before=t.hp;t.hp-=dd;if((!B.sim||HV.mv)&&before>0){const q=Math.min(dd,before),K=t.side===1?a&&a.side===0?a.k:o.sl?'kai':'':t.k;if(K&&(K==='kai'||U[K])){const v=B.mv[K]=B.mv[K]||[0,0];v[t.side===1?0:1]+=q}}if(B.s.dojo&&t.side===1&&before>0)B.score=(B.score||0)+Math.min(dd,before)*.42/* とっておきと一閃で傷が増えたぶん、点の節目に合わせる */;t.fl=.12;t.hr=.18;if(!B.sim&&a&&a.side===1&&t.side===0&&t.hp>0&&WALLS.includes(t.k)){B.log.gd=(B.log.gd||0)+1;if(B.t-(B.gdT||-9)>.14){B.gdT=B.t;B.fx.push({k:'gd',x:t.x,y:wY(t),t:0,d:.34,z:zOf(t)});snd('hit')}}if(!B.sim&&dd>0&&!o.brn&&(o.sl||strong&&R()<.6||m<.3&&R()<.25))B.num.push({x:t.x,y:wY(t),h:118*bsc(t)+R()*20,v:m<.3&&!o.sl?'カキン':Math.round(dd),t:0,c:o.sl?'#fff':strong?'#ffd85a':'#a8a8b8'});
 if(a&&a.ab&&a.ab.psn&&t.side===0)t.psn=Math.max(t.psn||0,a.ab.psn);if(a&&a.ab&&a.ab.lol&&t.side===0&&R()<a.ab.lol[0])t.stun=Math.max(t.stun,a.ab.lol[1]);
 if(a&&t.ref&&a.rng<150&&!o.refl&&!a.dead)hit(a,d*t.ref,t,{refl:1});
 if(a&&a.ab&&!(t.wz&&R()<.8)){if(a.ab.kill&&!t.boss&&t.side===1&&R()<a.ab.kill)t.hp=0;if(a.ab.weak&&R()<a.ab.weak[0])t.weak=Math.max(t.weak||0,a.ab.weak[1]);if(a.ab.frz&&R()<a.ab.frz[0]&&!t.boss)t.frz=Math.max(t.frz,a.ab.frz[1]);if(a.ab.slow&&R()<a.ab.slow[0])t.slow=Math.max(t.slow,a.ab.slow[1]);if(a.ab.kn&&R()<a.ab.kn&&!t.boss)knock(t)}
 if(t.hp<=0){
  if(t.guts){t.guts=0;t.hp=1;knock(t);return}
  if(t.rv&&!(a&&a.st&&a.st.includes('so'))){t.rv--;t.hp=t.max*.5;knock(t);if(!B.sim)B.num.push({x:t.x,y:vY(t),h:120,v:'よみがえった',t:0,c:'#e08bff'});return}
  die(t,a);return}
 // ふっとぶ（体力の区切りを越えたら）
 const step=t.max/(t.kb+1),k0=Math.floor((t.max-before)/step),k1=Math.floor((t.max-t.hp)/step);if(k1>k0)knock(t)}
function knock(t){if(t.nokb)return;t.stun=.55;t.fs=0;t.eg=0;t.pf=0;t.at=Math.max(t.at,.3);t.y+=t.side?-70:70;t.y=clamp(t.y,ESP-20,USP+20)}
const LAST=['むねん…','この借りは返すぞ…','おぬしら、やるな…','まだ本気じゃなかったのに…','くっ、付喪神ごときに…','見事だ…'];
function die(t,a){t.dead=1;if(SHI)SHI.die(t,a);if(t.mid&&!B.sim&&B.s.df&&!B.dfd&&!B.e.some(e=>e.mid&&!e.dead)){B.dfd=1;B.call={t:t.n+'「'+B.s.df+'」',d:2.4}}if(t.side===1&&t.boss&&!t.dup){B.eb.hp-=B.eb.max*BLK;if(!B.sim){if(B.eb.hp<=0)B.fx.push({k:'bolt',x:0,y:0,t:0,d:.6});else{/* 主を倒した：登場と同じ大きさの帯で言い、倒れる姿を画面の中で見せる（見せるだけ。そのあと、戦いは同じ所から続く） */B.al={t:BV()[t.bi].n+'、討伐！',s:'敵の城も、大きくくずれた',d:2,T:2,big:1,win:1,c:YU?'rgba(236,150,28,.96)':'rgba(150,84,6,.95)'};B.bdf={y:t.y,t:0,d:2.1,im:t.im,tn:t.mirr?'inv':t.tint,z:zOf(t),x:t.x,wy:wY(t)};B.call=null;B.hn=null;B.gd=null;B.lk=null}}}if(t.cap&&B.state==='play')capDown(t);if(t.side===1){B.kills++;const g=Math.round((t.gx||1)*(t.boss?400:15+Math.min(200,t.max/400))*TN.mk*(B.s.kt||t.boss?1:HV.e)/HV.u*(1+.5*!!(a&&a.ab&&a.ab.gold))*(a&&a.ab&&a.ab.gold2?2:1));B.money=Math.min(wCap(B.w)*1.5,B.money+g);if(!B.sim){snd('coin')}
  if(a&&a.ab&&a.ab.soul){const n=B.e.find(x=>!x.dead&&x!==t&&Math.abs(x.y-t.y)<300);if(n)hit(n,a.atk*1.2,a)}
  if(a&&a.ab&&a.ab.moon){for(const x of B.e)if(!x.dead&&Math.abs(x.y-t.y)<120)hit(x,a.atk*.6,a)}
  if(!B.sim){if(!t.ball){const vx=70+R()*110;if(!(B.bdf&&B.bdf.im===t.im&&!B.bdf.t))B.fx.push({k:'die',im:t.im,tn:t.mirr?'inv':t.tint,z:zOf(t),x:t.x,y:wY(t),vx,t:0,d:.7})}B.fx.push({k:'pop',x:t.x,y:wY(t),t:0,d:.4,c:t.boss?'#ffd85a':'#fff'});if(t.boss||t.mid){B.stopT=B.bdf&&!B.bdf.t?.9:.14;B.shake=16;snd('boom')}const P=[];for(let i=0;i<10;i++){const a2=R()*6.28,v=80+R()*160;P.push([Math.cos(a2)*v,Math.sin(a2)*v-120])}B.fx.push({k:'burst',x:t.x,y:wY(t),t:0,d:.6,P,c:t.boss?'#ffd85a':t.pr?PRC[t.pr]:'#ffb07a'})}}else if(!B.sim){const P=[];for(let i=0;i<6;i++){const a2=R()*6.28,v=60+R()*120;P.push([Math.cos(a2)*v,Math.sin(a2)*v-80])}B.fx.push({k:'burst',x:t.x,y:wY(t),t:0,d:.5,P,c:'#9fe8ff'})}}
// 攻撃の流れ：a.at が振りかぶりの残り秒（a.pre から見せはじめ）、当たった瞬間に傷、a.atkT がもどりの残り秒
const SGN=5,SGM=1.7,sgOf=a=>a.side===0&&!a.bone&&!a.shadow&&a.an%SGN===0?1:0,preOf=a=>Math.min(sgOf(a)?.46:a.side?.55:.3,a.ai*.5),postOf=a=>Math.min(a.sg?.62:.4,a.ai*.55);
function atkFx(a,tg,by,part,sg=a.sg){if(!WZA)return;if(!sg&&B.fx.length>120)return;const A={side:a.side,x:a.x,y:wY(a),k:a.k,ei:a.ei,bi:a.bi,boss:a.boss,mirr:a.mirr,rng:a.rng,ar:a.ar},T=tg?{x:tg.x,y:wY(tg)}:{x:a.x*.5,y:by};WZA.emit(B.fx,A,T,WZA.fxOf(a,sg),part,{s:a.boss?1.5:(a.bigz||1)*(a.side?.85:1)});if(!part)return;
 const hv=a.side?!!(a.boss||a.mid):!!a.sg;snd(WZA.sndOf(WZA.fxOf(a,a.sg))+(hv?'2':''));if(a.boss||a.mid)B.shake=Math.max(B.shake||0,5);if(!a.sg)return;
 const r=WZA.rowOf(a);if(r[3]&&B.t-(B.gioT||-9)>2.6&&!(UG&&B.e.some(e=>windOf(e)))){B.gioT=B.t;B.fx.push({k:'wz',e:'gio',x:a.x,y:A.y,x2:T.x,y2:T.y,fc:1,c:'#ffb02a',v:r[3],t:0,d:.75})}
 G.sgs=G.sgs||{};G.sgs[a.k]=1;if(a.d&&a.d.c>=560&&B.t-(B.hvT||-9)>1.1){B.hvT=B.t;B.shake=Math.max(B.shake||0,6);if(!B.auto&&!G.x2)B.stopT=Math.max(B.stopT||0,.05)}}
function act(a,dt){if(a.dead)return;if(a.cr>0)a.cr-=dt;if(a.hr>0)a.hr-=dt;if(a.bt<.3)a.bt+=dt;if(a.weak>0)a.weak-=dt;if(a.atkT>0)a.atkT-=dt;if(a.fl>0)a.fl-=dt;
 if(a.boss&&a.roar!=null){a.roar-=dt;if(a.roar<2.4&&!a.rw){a.rw=1;if(!B.sim)snd('charge')}if(a.roar<=0){a.roar=11;a.rw=0;bossSkill(a)}}
 if(a.psn>0){a.psn-=dt;a.hp-=a.max*.025*dt;if(a.hp<=0){die(a,null);return}}
 if(a.stun>0){a.stun-=dt;return}if(a.frz>0){a.frz-=dt;return}if((a.hold>0||a.flee>0||a.thief||a.ball)&&SHI.act(a,dt))return;
 const sl=(a.slow>0?(a.slow-=dt,.4):1)*(a.ent>0?(a.ent-=dt,7):1);
 // 前にいる相手を探す
 const foes=a.side?B.u:B.e,dir=a.side?1:-1;let tg=null,best=1e9;
 for(const f of foes){if(f.dead||!canHit(a,f))continue;const d=(f.y-a.y)*dir;if(d<-30)continue;if(a.ab&&a.ab.far&&d<a.ab.far)continue;if(d<=a.rng&&d<best){best=d;tg=f}}
 if(a.warp&&!a.warped&&tg&&best<70){a.warped=1;a.y=Math.min(USP-40,a.y+dir*200);if(!B.sim){B.fx.push({k:'pop',x:a.x,y:vY(a),t:0,d:.4,c:'#b9a8ff'});}return}
 const by=a.side?BASE_Y:EBASE_Y,bd=(by-a.y)*dir,base=a.side?B.hb:B.eb;
 const inBase=bd<=a.rng+(a.side?GATE:20);
 if(!tg&&!inBase){a.fs=0;a.eg=0;a.pf=0;// 歩く（ただし、相手に触れていたら止まる）
  let block=false;for(const f of foes){if(f.dead)continue;const d=(f.y-a.y)*dir;if(d>-10&&d<24&&canHit(f,a)){block=true;break}}
  if(!block)a.y+=dir*a.sp*WALK*sl*(a.side===0&&B.rush>0?1.6:1)*dt*(a.side?B.spE:B.spU);a.at=Math.max(a.at,preOf(a));return}
 a.eg=1;a.at-=dt*sl;a.pre=preOf(a);if(tg){a.tx=tg.x;a.ty=tg.y}else{a.tx=a.x;a.ty=by}if(!a.pf&&a.at<=.2){a.pf=1;if(!B.sim)atkFx(a,tg,by,0,sgOf(a))}if(a.at>0)return;a.at=a.ai;a.sg=sgOf(a);a.post=a.atkT=postOf(a);a.pf=0;a.an++;
 const dmg=a.atk*(a.sg?SGM:1);
 if(a.ewave&&tg){B.wv2.push({y:a.y,d:0,max:a.ewave,dmg:dmg*.7,a,hit:new Set()});if(!B.sim)atkFx(a,tg,by,1);return}
 if(a.ar||a.sg){const lo=a.ab&&a.ab.far?a.ab.far:-30;for(const f of foes){if(f.dead||!canHit(a,f))continue;const d=(f.y-a.y)*dir;if(d>=lo&&d<=a.rng)hit(f,dmg,a)}if(inBase&&(a.ar||!B.s.dojo||!tg))hitBase(base,dmg)}
 else if(tg){hit(tg,dmg,a);if(inBase&&!B.s.dojo)hitBase(base,dmg*BSH)}else hitBase(base,dmg);
 if(a.ab&&a.ab.heal){for(const f of B.u)if(!f.dead&&Math.abs(f.y-a.y)<=a.rng)f.hp=Math.min(f.max,f.hp+f.max*a.ab.heal)}
 if(a.ab&&a.ab.wave)B.wv2.push({y:a.y,d:0,max:a.ab.wave,dmg:dmg*.6,a,hit:new Set()});
 if(a.ab&&a.ab.chain&&tg){let c=tg,used=new Set([tg]);for(let i=0;i<a.ab.chain;i++){let n=null,nd=220;for(const f of foes){if(f.dead||used.has(f))continue;const q=Math.abs(f.y-c.y);if(q<nd){nd=q;n=f}}if(!n)break;used.add(n);hit(n,dmg*.4,a);c=n}}
 if(!B.sim)atkFx(a,tg,by,1)}
// カイの陣は、1秒に全体の BCAP まで（一気に落ちず、逆転する間が残る）
// 決戦：長引くと、両軍の攻撃がだんだん強くなって必ず決着する（奇譚は150秒から、物語は HV.lt 秒から）
// 主の登場：仲間を BSP 押し返し、BSE 秒のあいだ前へ走り出る（門の前から動かないまま倒れないように）
const BSP=300,BSE=2.2;
const MIDW=125,UG=window.UG&&YU?window.UG:null;if(UG)UG.on=1;// 道の半分の幅（画面の横いっぱいに広がる）
const late=()=>B.s.kt?B.t>150?Math.min(3,1+(B.t-150)/45):1:wavy(B.s)&&!B.s.tower&&B.t>HV.lt?Math.min(HV.lx,1+(B.t-HV.lt)/HV.lr)+Math.max(0,B.t-200)/25:1;// 200秒をすぎたら、さらに両軍の攻撃が強くなる（にらみ合いで終わらないのを防ぐ）
const WALK=1.2,GATE=120,BCAP=.08,BSH=1;// BSH：陣に届いていれば、相手と戦いながら陣もけずる（取りつかれたら危ない・取りつけば勝てる）
// 主のいる節では、主が出るまで bt、主を倒すまで BLK より下にはならない（主に会わずに勝てない）。主を倒すと BLK ぶんくずれる
const EBM=[.8,.5,.25],BLK=.35;
const bsUp=()=>B.e.some(e=>e.boss&&!e.dup&&!e.dead),bsLock=()=>B.s.bs!=null&&!B.s.dojo&&B.bossOut&&bsUp()&&B.eb.hp<=B.eb.max*BLK+1;
function ebFl(){const s=B.s;if(s.bs==null)return 0;return !B.bossOut?Math.min(s.bt,B.eb.hp/B.eb.max):bsUp()?BLK:0}
function hitBase(b,d){if(b===B.hb){if(B.inv>0)return;d*=late();const c=b.max*BCAP;if(b.qt==null||B.t-b.qt>1){b.qt=B.t;b.q=0}d=Math.min(d,c-b.q);if(d<=0){b.sh=.2;return}b.q+=d}else{d*=late();if(!B.s.dojo){if(b.qt==null||B.t-b.qt>=.5){b.qt=B.t;b.q=0}d=Math.min(d,b.max*(B.s.a===0&&!B.s.ch2&&!B.s.kt?ECAP0:ECAP)*.5*Math.max(1,late())-b.q);if(d<=0){b.sh=.2;return}b.q+=d}}b.sh=.2;if(b===B.eb&&!B.s.dojo){if(B.grd)d*=.25;const f=ebFl()*b.max;if(b.hp-d<=f&&f>0){d=0;b.hp=Math.min(b.hp,f)}}b.hp-=d;if(b===B.hb)B.hbHit=1.2;if(B.s.dojo&&b===B.eb)B.score=(B.score||0)+d*.56;if(b===B.hb)snd('base');else snd('hit')}
const ECAP=.05,ECAP0=.09;
const heavyOK=(s,w)=>!s.kt&&w[4]==null&&!wo(w).big,heavy=e=>{e.hp*=HV.e*HV.d;e.max=e.hp;e.atk*=HV.e*HV.d};
function spawnTick(dt){const s=B.s;
 s.w.forEach((w,i)=>{const st=B.wv[i];if(w[4]==='rush'&&!st.warn&&B.t>=w[0]-4&&B.t<w[0]){st.warn=1;if(!B.sim){B.al={t:'大群が来る！',s:'壁と、まとめて斬る仲間を！',d:3,T:3};snd('alarm')}}{const at=wo(w).at;if(at!=null&&st.t0==null){if(B.eb.hp<=B.eb.max*at||s.kt&&B.t>=38)st.t0=B.t;else return}}if(B.t<w[0]+(st.t0||0))return;const hv=heavyOK(s,w);if(w[3]&&st.n>=(hv?Math.ceil(w[3]/HV.e):w[3]))return;st.next-=dt;if(st.next<=0&&B.e.length<60&&!(s.kt&&!w[3]&&EV()[w[1]].ai==='shoot'&&B.e.filter(e=>e.ei===w[1]&&!e.dead&&!e.mid).length>=4)){st.next=w[2]*(hv?HV.e:1)*(B.bossOut?.7:1)*(w[4]||wo(w).big?1:pulse(s,B.t));st.n++;const e=mkEnemy(w[1],s.m,w[5]);if(!wo(w).big)crowd(e);if(hv)heavy(e);else if(s.kt&&!wo(w).big){e.hp=e.max=e.max*HV.k;e.atk*=HV.k}if(e.mid&&!B.sim){B.call={t:B.s.ap&&!B.apd?wName(w)+'「'+B.s.ap+'」':wName(w)+'があらわれた！',d:B.s.ap&&!B.apd?2.6:1.8};B.apd=1;snd('roar')}if(e.mid&&s.kt&&SHI){SHI.appear(e);if(!B.sim){B.al={t:wName(w),s:B.s.ap?'「'+B.s.ap+'」':'親玉が現れた！',d:2.6,T:2.6,big:1};B.call=null;B.shake=14;snd('alarm')}}if(w[4]==='amb')e.y=USP-330;if(w[4]==='rush'&&st.n===1&&!B.sim){B.shake=8;snd('roar')}B.e.push(e)}});
 if(s.bs!=null&&!B.bossOut&&B.eb.hp<=B.eb.max*s.bt){B.bossOut=true;B.bossT=B.t;B.e.push(mkBoss(s.bs,s.m));if(!B.sim){B.al={t:bsN(s),s:s.ap?'「'+s.ap+'」':'主が現れた！',d:2.2,T:2.2,big:1};B.shake=14;snd('alarm')}if(plain(s))B.e[B.e.length-1].ent=BSE;bossPush(plain(s)?BSP:110,plain(s)?.8:.45)}}
// 勝ち方のお手本：大物をはじめて使う戦いで、かまど→壁→ためる→大物 の順に、押すボタンを光らせる（一度だけ）
function lesson(){if(B.sim||B.auto||(G.tip||{}).les||!(G.tip||{}).dep||!(G.tip||{}).c2||G.clr['4-4'])return;const bg=B.team.filter(k=>rolOf(k)==='big'&&ruleOk(B.s.rule,k)),wl=B.team.filter(k=>rolOf(k)==='wall');B.lk=null;if(!bg.length||!wl.length||B.s.rule)return;
 if(bg.some(k=>B.log.dep[k])){G.tip.les=1;gSave();return}if(B.al)return;const off=()=>{if(B.call&&B.call.ls)B.call=null;B.lsC=null};if(B.e.some(e=>!e.dead&&windOf(e)&&sx(0,vY(e))<W-24)||B.cn>=B.cnMax&&B.e.filter(e=>!e.dead).length>2)return off();const N=B.lsN=B.lsN||{},okC=q=>q.k==='wal'?B.w<2&&B.money>=(wCost(B.w)||1e9):q.k?canDep(q.k):true,show=q=>{B.lk=q.k;B.call={t:q.t,d:.3,ls:1,k:q.k&&q.k!=='wal'?q.k:null}};{const q=B.lsC;if(q&&(B.t-q.t0>8||!okC(q)))off();else if(q&&B.t-q.t0<3)return show(q)}const c=(t,k)=>{const q=B.lsC;if(q&&q.t===t){q.k=k;return show(q)}if((N[t]||0)>=3||B.call&&!B.call.ls)return;N[t]=(N[t]||0)+1;show(B.lsC={t,k,t0:B.t})},r=bg.find(canDep),w=wl.find(canDep),near=B.e.some(e=>!e.dead&&e.y>ESP+130),on=B.u.some(u=>!u.dead&&WALLS.includes(u.k));
 if(r)c('大物で、一気に押そう！',r);else if(near&&!on&&w)c('壁で、せき止めよう',w);else if(B.w<2&&B.money>=(wCost(B.w)||1e9))c('かまどを上げよう','wal');else if(on&&B.w>1&&(B.lsT=(B.lsT||0)+1/60)<5)c('壁が止めている間に、ためよう',null);else off()}
// はじめての人への案内（それぞれ一度だけ）
/* はじめの手ほどき：上の空いた所に、いつも1つだけ。できたら消えて、次へ。
   ① 壁で止める → ② だんごがたまったら、神器の仲間を呼ぶ → ③ 光った仲間から、敵へなぞる。仲間の名前は、いまの編成から決める */
const jOK=k=>!!U[k].j&&!!KZT[k],litP=()=>B.u.filter(u=>tgOk(u)&&u.y<USP-40).map(u=>[u,B.e.filter(e=>!e.dead&&!e.ball&&vY(e)<vY(u)&&vY(u)-vY(e)<230).sort((a,b)=>b.y-a.y)[0]]).filter(q=>q[1]).sort((a,b)=>a[0].y-b[0].y)[0];
function guide(){if(B.sim||B.auto||B.al||B.state!=='play')return null;const T=G.tip=G.tip||{},ok=k=>ruleOk(B.s.rule||{},k),by=(a,b)=>cst(a)-cst(b),W1=k=>WALLS.includes(k);
 if(!T.dep){if(Object.keys(B.log.dep).length){T.dep=1;gSave()}else{const L=B.team.filter(canDep),k=L.find(W1)||L[0];return k?{t:W1(k)?`${nmC(k)}で、止めよう`:`${nmC(k)}を、呼ぼう`,k,b:k}:null}}
 /* かまど：前に仲間がいて、敵がまだ遠く、だんごが足りる時に、一度だけ。上げたら、もう言わない */
 if(B.t<(B.wuT||0))return null;
 if(!T.wu){const c=wCost(B.w),fe=frontY(1);if(B.log.wal||Object.keys(G.clr).length>4){T.wu=1;gSave()}else if(c&&!((B.s.rule||{}).wmax<=B.w)&&B.money>=c&&B.u.some(u=>!u.dead)&&(fe==null||BASE_Y-fe>430)&&!B.e.some(e=>!e.dead&&windOf(e)))return{t:`今のうちに、だんご${c}でかまど強化`,b:'wal',w:1}}/* 出る回数は減らさない：2度までにすると、手本どおりの人の1-3が12戦12勝→6勝に落ちた */
 const J=B.team.filter(k=>ok(k)&&jOK(k)&&!W1(k)).sort(by),k2=J[0]||B.team.filter(k=>ok(k)&&!W1(k)).sort(by)[0];
 if(!T.c2){if(!k2||B.log.dep[k2]||Object.keys(G.clr).length>4){T.c2=1;gSave()}
  else if(canDep(k2))return{t:`${nmC(k2)}を、呼ぼう`,k:k2,b:k2};
  else if(B.e.some(e=>!e.dead&&e.y>ESP+130)&&!B.u.some(u=>!u.dead&&W1(u.k))){const w=B.team.filter(k=>W1(k)&&canDep(k))[0];return w?{t:`${nmC(w)}で、止めよう`,k:w,b:w}:null}
  else if(cst(k2)>wCap(B.w))return B.money>=(wCost(B.w)||1e9)?{t:'かまどを、上げよう',b:'wal'}:null;
  else{/* ためている間に、なぞって斬る事も一度だけ試す */if(!T.sl&&B.t>16&&B.sl>=1){const e=B.e.filter(e=>!e.dead&&!windOf(e)&&vY(e)>BASE_Y-330).sort((a,b)=>b.y-a.y)[0];if(e)return{t:'敵を、なぞって斬ろう',tr:[null,e]}}
   /* 高い子をためている間も、先にできる事（壁・かまど・いま呼べる斬り手）があれば、そちらを言う */if(T.wu&&(cst(k2)-B.money)/wRate(B.w)>5){const q=hintC();if(q&&q.id!=='sl')return q}
   if(B.t-(B.dpT||0)>1.2&&(T.wu||B.t>9))return{t:`だんごをためて、${nmC(k2)}を呼ぼう`,k:k2,w:1}}}
 if(!T.tg&&B.sl>=1&&!B.e.some(e=>!e.dead&&windOf(e))){const u=litP();if(u)return{t:`光る${nmC(u[0].k)}から、敵へなぞろう`,k:u[0].k,tr:u};
  if(!T.sl&&!J.length&&T.c2){const e=B.e.filter(e=>!e.dead&&sx(0,vY(e))<W-40).sort((a,b)=>b.y-a.y)[0];if(e)return{t:'敵を、なぞって斬ろう',tr:[null,e]}}}
 return null}
/* その場の一言（第14版）：手ほどきのあと、手が止まっている人にだけ、「いま、本当にできる事」を1つだけ言う。
   ものさし：この一言どおりにだけ動く人が、1-1 と 1-2 に勝てる事（yume_test「14 手本どおり」で、本当に押して確かめる）
   言う順：ためている敵の大技（奥義か、一閃で止まる） → 集まった敵・城があぶない時に奥義 → 敵が近いのに壁がいない → 敵が遠いうちに、かまど → 斬り手をふやす → みんな再召喚待ちなら、カイ → 足りないなら、かまど
   ・何もしないまま少したち、その間ずっとできた時だけ出る（自分で動いている人には、出ない）。言われた事をしたら、すぐ消える
   ・一度出したら、読んで押し終わるまで変えない（6秒まで。できなくなった時と、大技の時だけ変わる）
   ・勝った事のある節では、3回できた一言は卒業。物語を8節こえた人には、出さない（その節で負けた事がある時だけ、また出す）
   ・かまどの上限・奥義なし・出せない仲間（決まり）は、はじめから外す */
/* 味方が、敵の城まで来て、もう押しきれる所まで減らしている */
const sieg=()=>{const f=frontY(0);return f!=null&&f-ESP<190&&B.eb.hp<B.eb.max*.6};
/* かまどの一言：言う時は、いつ言っても本当の言葉にする（「敵が遠いうちに」は、敵が目の前にいる時にも出ていた）。出す回数をへらすと、手本どおりに遊ぶ人が 1-3 で負ける。城をたたかれている間だけ、言わない */
const WALT='かまどを上げよう。だんごが早くたまる',calmC=()=>!sieg()&&!(B.t<((B.hnM||{}).wal||0))&&!(B.hnH!=null&&B.t-B.hnH<3);
function hintC(){const r=B.s.rule||{},W1=k=>WALLS.includes(k),okL=B.team.filter(k=>ruleOk(r,k)),can=okL.filter(canDep),E=B.e.filter(e=>!e.dead&&!e.ball&&sx(0,vY(e))<W-24).sort((a,b)=>b.y-a.y),fe=frontY(1),far=fe==null||BASE_Y-fe>430,U1=B.u.filter(u=>!u.dead&&!u.shadow),wl=U1.filter(u=>W1(u.k)),at1=U1.filter(u=>!W1(u.k)),slashOK=B.sl>=1,c=wCost(B.w),up=c&&!(r.wmax<=B.w)&&B.money>=c,fu=frontY(0),near=fe!=null&&(fu==null?BASE_Y:fu)-fe<250,rich=B.money>=wCap(B.w)*.9,W0=can.find(W1),upG=up&&(B.w<2||okL.some(k=>cst(k)>B.money*.6)||!can.length),/* なぞった直後の3秒と、同じ言葉が3回出た後は、言わない */SL=(t,w8)=>{if(B.slT!=null&&B.t-B.slT<3||((B.hnC||{})[t]||0)>=3)return null;const p=litP();return{id:'sl',lm:t,t:p?`光る${nmC(p[0].k)}から、敵へなぞろう`:t,k:p?p[0].k:null,tr:p||[null,E[0]],w8}};
 const wd=E.find(e=>windOf(e)),cnR=!r.nocn&&B.cn>=B.cnMax;if(wd&&cnR&&(E.length>=3||!slashOK))return{id:'cn',t:'大技が来る。奥義で、止めよう',b:'cn',w8:.2,wd};if(wd&&slashOK)return{id:'sl',t:'赤い輪を、なぞって止めよう',tr:[null,wd],w8:B.wgo&&!B.wst?0:.4};
 if(B.hbHit>0)B.hnH=B.t;if(!cnR)B.cnF=null;else if(B.cnF==null)B.cnF=B.t;if(cnR){if(E.some(e=>BASE_Y-vY(e)<240)&&(B.hnH!=null&&B.t-B.hnH<4||B.hb.hp<B.hb.max*.6))return{id:'cn',t:'城があぶない。奥義で押し返そう',b:'cn',w8:.4};const nn=t=>((B.hnC||{})[t]||0)<3;/* 聞かない人には3回まで（使った時は、数えない） */if((E.length>=4||E.length>=3&&near)&&nn('敵が集まった。奥義で押し返そう'))return{id:'cn',lm:'敵が集まった。奥義で押し返そう',t:'敵が集まった。奥義で押し返そう',b:'cn',w8:E.length>=5||near?.6:1.4};if(E.length&&B.t-B.cnF>(E.length>1?12:18)&&nn('奥義が、たまっている。敵を押し返そう'))return{id:'cn',lm:'奥義が、たまっている。敵を押し返そう',t:'奥義が、たまっている。敵を押し返そう',b:'cn',w8:1}}
 /* 城のすぐ前まで来られて、たたかれている：なぞれるなら、それを言う（ふだんの「なぞろう」とは別の数え方） */
 if(slashOK&&!can.length&&B.hnH!=null&&B.t-B.hnH<4&&E.some(e=>BASE_Y-vY(e)<240)){const q=SL('城があぶない。なぞって斬ろう',.6);if(q)return q}
 /* だれを呼ぶか：いま来ている敵のしるしに強い子 → 高い子。もっと頼れる子が、あと少しで呼べるなら、前に斬り手がいる間は待つ */
 const PS=new Set(E.map(e=>e.pr).filter(Boolean)),gd=k=>(U[k].st||[]).find(p=>PS.has(p)),best=(a,b)=>(gd(b)?1:0)-(gd(a)?1:0)||cst(b)-cst(a),at=can.filter(k=>!W1(k)).sort(best)[0],bg=okL.filter(k=>!W1(k)&&B.cd[k]<=0&&cst(k)<=wCap(B.w)&&(cst(k)-B.money)/wRate(B.w)<4).sort(best)[0],hold=wl.find(u=>E.some(e=>Math.abs(vY(e)-vY(u))<120)),
  AT=()=>at&&(at===bg||!at1.length||bg&&B.money-cst(at)>=cst(bg))?{id:'dep',hd:gd(at)?null:hold,t:gd(at)?`「${PRN[gd(at)]}」に強い、${nmC(at)}を呼ぼう`:hold?`${nmC(hold.k)}が、止めている。${nmC(at)}を呼ぼう`:at1.some(u=>u.k===at)?`${nmC(at)}を、もう1体呼ぼう`:`${nmC(at)}を、呼ぼう`,k:at,b:at,w8:rich||!at1.length?.8:2}:null;
 /* 2体とも、いま呼べるだんごがある：1体ずつ言って待たせず、壁と斬り手を続けて呼ばせる（札は2枚とも光る） */
 const two=()=>W0&&at&&B.money>=cst(W0)+cst(at)&&(nmC(W0)+nmC(at)).length<7?{id:'dep',t:`${nmC(W0)}と${nmC(at)}を、続けて呼ぼう`,k:W0,b:W0,b2:at,w8:.8}:null;
 if(W0&&!wl.length&&(!far||near))return two()||{id:'dep',t:`${nmC(W0)}で、止めよう`,k:W0,b:W0,w8:.8};
 if(wl.length<2&&(rich||B.money>=wCap(B.w)*.6)&&two())return two();
 /* 一閃がいっぱいのまま8秒：ただで斬れるので、呼ぶより先に言う */
 if(B.sl<SLM)B.slF=null;else if(B.slF==null)B.slF=B.t;if(E.length&&B.sl>=SLM&&(near||B.t-B.slF>8)&&!(can.length&&(rich||B.money>=wCap(B.w)*.6))){const q=SL('カイも、なぞって助けよう',1);if(q)return q}
 if(upG&&!near&&calmC()&&B.eb.hp>B.eb.max*.25&&B.w<(rich?6:4))return{id:'wal',t:WALT,b:'wal',w8:1.2};
 if(!at1.length&&AT())return AT();
 if(W0&&near&&wl.length===1&&(rich||at1.length||B.w>3))return{id:'dep',t:`${nmC(W0)}を、もう1体。守りを固めよう`,k:W0,b:W0,w8:rich?.8:1.6};
 if(AT())return AT();
 if(E.length&&!can.length&&okL.length&&okL.every(k=>B.cd[k]>.6))return slashOK?SL('みんな準備中。カイが、なぞって斬ろう',1.2):null;
 if(far&&up&&calmC()&&B.eb.hp>B.eb.max*.25&&okL.some(k=>B.cd[k]<=0&&cst(k)>B.money&&cst(k)<=wTop()))return{id:'wal',t:WALT,b:'wal'};
 if(E.length&&(near&&B.sl>=2||B.sl>=SLM)){const q=SL('カイも、なぞって助けよう',near?2:3.6);if(q)return q}
 if(rich&&W0&&wl.length<3)return{id:'dep',t:`だんごが余っている。${nmC(W0)}を、もう1体`,k:W0,b:W0,w8:1};
 return null}
const hintOK=c=>c.wd&&(c.wd.dead||!windOf(c.wd))||c.hd&&c.hd.dead?false:c.id==='dep'?canDep(c.b):c.id==='wal'?B.money>=(wCost(B.w)||1e9)&&calmC():c.id==='cn'?B.cn>=B.cnMax&&B.e.some(e=>!e.dead):!!(c.tr&&c.tr[1]&&!c.tr[1].dead&&!windOf(c.tr[1])&&B.sl>=1&&(!c.tr[0]||tgOk(c.tr[0])&&vY(c.tr[1])<vY(c.tr[0])&&vY(c.tr[0])-vY(c.tr[1])<230)); // 出した一言が、まだできるか
function hint(){const T=G.tip,l=B.log,lost=!!(G.ktb||{})[B.s.id];if(B.hnQ==null)B.hnQ=lost||Object.keys(G.clr).filter(k=>/^\d/.test(k)).length<=8;if(!B.hnQ)return null;
 const n={dep:Object.values(l.dep).reduce((a,b)=>a+b,0),wal:l.wal||0,cn:l.cn||0,sl:l.sl||0},p=B.hnN||n;B.hnN=n;for(const q in n)if(n[q]>p[q]){/* 言われる前に、自分で動いた人には、しばらく言わない（4秒〜。自分で動くほど長く、7秒まで。大技だけは言う） */if(!(B.hn&&B.hn.on)&&B.t-(B.gdT??-9)>.5)B.hnS=B.t+3+Math.min(4,B.hnSN=(B.hnSN||0)+1);/* 出した一言は、ほかの事をしても、まだできるなら3秒は残す（読めないうちに消えない）。そのあとは、自分で動いている人のじゃまをしない */if(B.hn&&B.hn.on&&B.hn.id!==q&&B.hn.c&&B.t-B.hn.on0<3&&hintOK(B.hn.c))continue;if(B.hn&&B.hn.on&&B.hn.id===q){if(q==='cn'&&B.hn.c&&B.hn.c.lm&&B.hnC)B.hnC[B.hn.c.lm]--;T['h_'+q]=(T['h_'+q]||0)+1;gSave()}{const c=q==='dep'&&B.hn&&B.hn.on&&B.hn.c,k=c&&c.b2?[c.b,c.b2].find(canDep):null;B.hn=null;B.hnT=B.t;if(k){const t=`${nmC(k)}も、呼ぼう`;B.hn={u:'dep'+k,id:'dep',t0:B.t,on:1,on0:B.t,t,c:{id:'dep',t,k,b:k}}}}}
 let c=hintC();{const q=B.hn;/* 変えてよいのは：大技・城があぶない時はすぐ、急ぐ事は5秒たってから、ほかは6秒たってから */if(q&&q.on&&q.c){const T1=B.t-q.on0,w=c?c.w8??2:9;if(T1<6&&hintOK(q.c)&&!(w<=.4)&&!(T1>=5&&w<=.8))c=q.c;/* 10秒出しても、しない人には、12秒ひっこめて、ほかの事を言う */else if(T1>10&&c&&q.u===c.id+(c.k||'')+(c.hd?'h':'')){(B.hnM=B.hnM||{})[c.id]=B.t+12;B.hn=null;B.hnT=B.t;c=hintC()}}if(c&&!c.wd&&B.t<((B.hnM||{})[c.id]||0))c=null}if(!c||(T['h_'+c.id]||0)>=3&&!lost&&G.clr[B.s.id]){B.hn=null;return null}const u=c.id+(c.k||'')+(c.hd?'h':'')+(c.wd?'w':/あぶない/.test(c.t)?'a':'');/* 大技と、城のききは、別の一言として、すぐ出し直す */if(!B.hn||B.hn.u!==u){const q=B.hn,p=B.hnP;B.hnP=q&&q.on&&c.wd&&!q.c.wd?q:c.wd?p:null;if(p&&!c.wd&&p.u===u&&B.t-p.on0<16){B.hn=p;p.on0=B.t-1}else B.hn={u,id:c.id,t0:B.t}}if(B.hn.t)c.t=B.hn.t;
 if(!B.hn.on&&(B.t<(B.hnS||0)&&(c.w8??2)>.4||B.t-B.hn.t0<(c.w8??2.2)||B.t-(B.hnT??0)<Math.min(1.6,c.w8??2)||B.call))return null;if(!B.hn.on){B.hn.on0=B.t;if(c.lm){const N=B.hnC=B.hnC||{};N[c.lm]=(N[c.lm]||0)+1}}B.hn.on=1;B.hn.t=c.t;B.hn.c=c;return c}
// 負けた時の一言のための、その戦いの記録（見せるためだけ）：cdw＝だんごはあるのに、みんな再召喚待ちだった秒。sli＝その間に、カイが斬れたのに斬らなかった秒
/* みんな待ちの間は、字でなく、指の動きで「なぞれる」と見せる（izA）。なぞったら2秒休む。物語を8節こえた人には出さない（一言と同じ） */
function izA(){const ok=e=>e&&!e.dead&&!e.ball&&sx(0,vY(e))<W-30,q=B.izE;if(!(B.izT>.9)||B.auto||B.hnQ===false||B.al)return B.izE=null;if(q&&ok(q[1])&&(!q[0]||tgOk(q[0])&&vY(q[1])<vY(q[0])))return q;return B.izE=litP()||(e=>e?[null,e]:null)(B.e.filter(ok).sort((a,b)=>b.y-a.y)[0])}
function idleT(dt){const r=B.s.rule||{},L=B.team.filter(k=>ruleOk(r,k));B.izT=B.sl>=1&&!(B.t-(B.slT??-9)<2)&&L.length&&L.every(k=>B.cd[k]>.6)&&B.e.some(e=>!e.dead)?(B.izT||0)+dt:0;if(L.length&&L.every(k=>B.cd[k]>.6)&&B.e.some(e=>!e.dead)&&L.some(k=>cst(k)<=B.money)){B.cdw=(B.cdw||0)+dt;if(B.sl>=1)B.sli=(B.sli||0)+dt}}
function coach(){B.lk=null;
 /* はじめての「斬って止めろ」の手本の間は、光る所をその1つだけにする（▼や一言で、ほかの事を言わない） */
 if(haltNow()){B.gd=null;B.hn=null;B.gdT=B.t;return}
 if(B.al&&B.al.win){B.gd=null;B.hn=null;return}/* 主を倒した帯の間は、ほかの事を言わない */
 B.gd=guide();
 /* 同じ手ほどきは、1つの戦いで合わせて10秒まで。聞かずに遊んでいる人に、いつまでも言わない */
 if(B.gd&&(B.gd.b==='wal'||B.gd.tr)){const k=B.gd.b||'tr',N=B.gN=B.gN||{};if(N[k]>10)B.gd=null;else N[k]=(N[k]||0)+clamp(B.t-(B.gNt||0),0,.1)}B.gNt=B.t;
 if(B.gd){B.gdT=B.t;return}
 /* はじめて奥義がたまった時に、一度だけ知らせる。押すのは、敵が集まってから */
 {const T=G.tip=G.tip||{};if(!T.cn&&T.dep&&!B.auto&&!B.al&&!B.call&&B.cn>=B.cnMax&&!(B.s.rule&&B.s.rule.nocn)){T.cn=1;gSave();B.hn=null;B.cnT=B.t+3.4;B.call={t:'奥義が、たまった！ 敵が集まったら、押そう',d:3.4}}}
 if(B.t<(B.cnT||0)){if(B.cn>=B.cnMax){B.lk='cn';return}B.cnT=0}
 lesson();if(!B.lk)B.gd=hint();if(B.gd||B.lk){B.gdT=B.t;/* 最後に案内が出ていた時（B.hnS に使う） */if(B.gd)return}
 if(B.sim||B.al||!(G.tip||{}).sl&&B.t>7&&B.t<40)return;G.tip=G.tip||{};const say=(k,t)=>{if(G.tip[k]||B.call)return;G.tip[k]=1;gSave();B.call={t,d:3.2}};
 if(B.t>8&&B.w<1&&B.money>=(wCost(B.w)||1e9))say('wal','下の「かまど」を押すと、だんごが速くたまる');
 {const k=B.e.some(e=>e.fly)&&B.team.find(k=>U[k].rng>=150&&canDep(k));if(k)say('fly','浮いている敵には、遠くまで届く「'+nmS(k)+'」を出そう')}
 /* しるしの付いた敵が、画面の中に全部見えている時に、その字で言う */{const e=B.e.find(e=>{if(!e.pr||e.dead)return false;const x=sx(0,vY(e));return x>40&&x<W-44});if(e)say('pr',`頭の「${PRN[e.pr]}」に、強い子を出そう`)}
}
function step(dt){if(!B||B.state!=='play')return;B.t+=dt;if(B.inv>0)B.inv-=dt;if(B.hbHit>0)B.hbHit-=dt;if(!B.sim){coach();idleT(dt)}
 {const f=frontY(1);if(f!=null&&(frontY(0)==null?BASE_Y:frontY(0))-f<250&&!B.u.some(u=>!u.dead&&WALLS.includes(u.k)))B.nw+=dt;if(B.money>=wCap(B.w)*.98)B.fz+=dt}
 B.money=B.money>=wCap(B.w)?B.money:Math.min(wCap(B.w),B.money+wRate(B.w)*(1+trB('money')+enB(B.team,'money'))*(B.sim?1:1+.05*bupLv('money'))*dt*(1+.35*B.u.filter(u=>!u.dead&&u.ab.gold).length));
 B.cn=Math.min(B.cnMax,B.cn+dt*(1+trB('cn')));if(B.buff>0)B.buff-=dt;for(const k in B.cd)B.cd[k]=Math.max(0,B.cd[k]-dt);
 if(B.rush>0)B.rush-=dt;spawnTick(dt);drum(dt);peaks(dt);kzTick();if(B.sl<SLM){B.slA+=dt/(B.s.kt?7:SLT)*(1+(B.kz&&KZT[B.kz].ret||0));if(B.slA>=1){B.slA=0;B.sl++}}if(SHI)SHI.tick(dt);
 for(const w of B.wv2){const d0=w.d,dir=w.a.side?1:-1;w.d+=900*dt;for(const e of (w.a.side?B.u:B.e)){if(e.dead||w.hit.has(e))continue;const q=(e.y-w.y)*dir;if(q>=d0-10&&q<=w.d){w.hit.add(e);hit(e,w.dmg,w.a)}}}B.wv2=B.wv2.filter(w=>w.d<w.max);if(!B.sim)for(const w of B.wv2)B.fx.push({k:'wave',x:0,y:w.y+(w.a.side?1:-1)*w.d,t:0,d:.05,c:w.a.side});
 for(const a of B.u)act(a,dt);for(const a of B.e)act(a,dt);
 for(const a of B.u)if(!a.dead&&!(B.far<=a.y))B.far=a.y;
 B.u=B.u.filter(a=>!a.dead);B.e=B.e.filter(a=>!a.dead);
 if(!B.sim&&B.hb.hp<=B.hb.max*.25&&B.hb.hp>0){if(!B.low)B.low={e:B.eb.hp/B.eb.max,h:1};B.low.h=Math.min(B.low.h,B.hb.hp/B.hb.max)}
 if(B.s.dojo&&B.t>=DOJO_T){B.state='win';if(!B.sim)B.call={t:'それまで！',d:2}}else if(B.eb.hp<=0){B.state='win';B.eb.hp=0;if(!B.sim)B.call={t:backUp()?'大逆転！':'勝ちどき！',d:3}}else if(B.hb.hp<=0){if(!B.sim&&!B.revived&&!B.offer&&!B.s.dojo&&B.eb.hp<=B.eb.max*.3){B.offer=1;B.pause=1;B.hb.hp=1;offerRevive();return}B.state='lose';B.hb.hp=0}
 else if(B.t>600||B.s.rule&&B.s.rule.tl&&B.t>=B.s.rule.tl+(B.tlx||0)){B.state='lose';if(!B.sim)B.call={t:'時間切れ…',d:2}}
 if(!B.sim)fxTick(dt)}
/* 大逆転（第14版）：自分の城の体力が25%以下まで減り、しかも、はじめて25%を切った時に、敵の城がまだ30%以上のこっていて、そこから勝った時だけ。
   福玉でもう一度立ち上がった戦い・大会では、言わない。返すのは、いちばん減った時の体力（0〜1）。ごほうびは増えない */
const backUp=()=>B&&B.state==='win'&&B.low&&B.low.e>=.3&&!B.revived&&!B.s.dojo?B.low.h:0;
function fxTick(dt){for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.d);if(B.fx.length>190)B.fx.splice(0,B.fx.length-190);if(B.num.length>18)B.num.splice(0,B.num.length-18);const rt=G.x2&&B.state==='play'?.6:1/* 倍速でも、大きな字は読める長さで出す（見た目だけ） */;for(const n of B.num)n.t+=n.big?dt*rt:dt;B.num=B.num.filter(n=>n.t<.8);if(B.call&&B.call.cn&&B.al)cnSay(B.call.t);/* 奥義で城が半分になって、帯が出た時も、名はそのまま見せる */if(B.call&&!B.al){B.call.d-=B.call.cn?dt*rt:dt;if(B.call.d<=0)B.call=null}}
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
 if(near&&wl<(danger?3:2)){const ws=B.team.filter(isW).sort((a,b)=>cst(a)-cst(b)),lo=ws[0];for(const k of ws)if(can(k)&&alive(k)<3&&(HV.wb||k===lo||cst(k)<=cst(lo)*1.5||rich||severe&&!wl)&&deploy(k))return}
 if(big&&cst(big)<=cap&&!severe){if(deploy(big))return;if(!rich&&(B.money>=cst(big)*.4||mid>=3))return}
 for(const k of cand)if((near||mid<4||rich)&&(alive(k)<3||danger||rich)&&deploy(k))return;
 if(rich){for(const k of B.team)if(can(k)&&deploy(k))return}
 if(B.w<wm&&B.money>=cap*.7)wallet()}
// ボットの手：sk＝よく見ている度合い。大技をためている敵を斬って止め、あとは固まっている所へ横になぐ
function botKai(fe,danger){const sk=B.sk==null?.3:B.sk;if(sk<=0)return;for(const e of B.e){const w=windOf(e);if(!w){e.pj=0;continue}if(!e.pj&&w.l<w.T*.6&&B.sl>=1){e.pj=1;if(R()<.2+sk){slash(45,vY(e)+190,45,vY(e)-190);return}}}
 if(B.sl<1||R()>.3+sk*.5)return;let by=0,bn=0;for(const e of B.e){if(e.dead)continue;let n=0;for(const f of B.e)if(!f.dead&&Math.abs(f.y-e.y)<190)n+=f.boss||f.mid?1.5:1;if(n>bn){bn=n;by=e.y}}if(bn>=3||danger&&bn>=1||B.sl>=SLM&&bn>=2)slash(45,by-GU+190,45,by-GU-190)}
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
// ===== 戦場の見え方：横から見た一本道。左がカイの陣、右が敵の陣 =====
// 世界の y（カイの陣 BASE_Y → 敵の陣 EBASE_Y）が画面の横、x（列）は手前と奥のわずかなずれ。カメラは前線を追い、両軍が離れている時は引いて見せる
const V={top:64,gy:300,z:90,ku:.6,cz:1,cam:900,dep:.2},ZU=150;// ZU：1体の高さが、世界の何歩ぶんか
function viewSet(){const c=B.cam;V.top=(B.gm&&SHI?84:58)+(W>H*1.7?-6:0);const f=H-V.top,z0=clamp(Math.min(W*.26,f*.34),52,132);V.z=UG?clamp(Math.min(W*.305,f*.31),52,150):YU?clamp(Math.min(W*.325,f*.36),52,150):z0;/* 絵の大きさ。横の縮尺（ku）は、前の大きさ z0 で決める：なぞった長さ・当たりの広さは変えない */V.gy=UG?H-Math.max(V.z*.56,f*clamp(.17+(f-360)/190*.1,.17,.28)):H-Math.max(26,V.z*.36,f*clamp(.13+(f-360)/190*.06,.13,.19));/* 上の空いた所を戦場に使う：道を上げ、手前に草、奥に林 */V.dep=UG?.5:.2;V.ku=Math.max(z0/ZU,W/(LANE+230));V.cz=c?c.z+(B.cpz||0):1;V.cam=c?c.y:LANE/2}
const KP=()=>V.ku*V.cz,HP=()=>V.z*V.cz/98;// 横：世界の1歩→画面の点。HP：高さ（98＝1体ぶん）→画面の点
const sx=(x,y)=>W/2+(V.cam-(y==null?V.cam:y))*KP(),sy=(y,x)=>V.gy+clamp(x||0,-150,150)/MIDW*V.z*V.dep*V.cz,hy=h=>V.gy-h*HP();
// 画面の点 → [高さ, 世界の y]。なぞりは、この2つで表す
const inv=(px,py)=>[(V.gy-py)/HP(),V.cam-(px-W/2)/KP()];
const NAZ={n_barmor:1.3,n_bgreat:1.22,n_bbeads:1.3,n_bboots:1.2,n_bfuda:1.25,n_bscythe:1.22,n_btwin:1.16,n_bspear:1.05,n_bokuto:1.12,n_katana:1.12,n_bhelm:1.18,n_x0:1.27,n_x1:1.27,n_x2:1.2,n_x3:1.25,n_x4:1.2,n_x5:1.27,n_x6:1.32,n_x7:1.31,t_bokuto:1.22,t_katana:1.28,t_bfuda:1.5,t_bhelm:1.34,t_bgreat:1.32,t_bspear:1.12,t_btwin:1.24,t_bscythe:1.3,t_barmor:1.38,t_bboots:1.3,t_bbeads:1.36,n_z0:1.25,n_z1:1.35,n_z2:1.25,n_z3:1.32,n_z4:1.3,n_z5:1.3,n_z6:1.32,n_z7:1.32,n_z8:1.3,n_z9:1.3,n_z10:1.35,n_z11:1.35,n_tkatana:1.36,n_tgreat:1.35,n_ttwin:1.18,n_tspear:1.25,n_tscythe:1.3,n_tfuda:1.28,n_thelm:1.28,n_tarmor:1.3,n_tboots:1.28,n_tcharm:1.25};
const yz=a=>{const v=YU.LIST[a.im]||1;return a.boss?178*v*.72:(a.side?82*(a.bigz||1):78)*v*.68},zOf=a=>(YU?yz(a):a.boss?178:a.side?84*(a.bigz||1):78*(a.na?NAZ[a.na]||1.18:1))/78*V.z*V.cz;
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
// 陣：横から見て、左のはしがカイの陣、右のはしが敵の陣
const gateX=en=>sx(0,en?EBASE_Y-62:BASE_Y+62),gateW=()=>V.z*2.5*V.cz;
function gateDraw(en,b,now){const dm=gateSt(b),w=gateW(),h=w*260/480,x=gateX(en),gy=UG?V.gy-V.z*V.cz*.24:V.gy+V.z*.05,lose=!en&&B.state==='lose'&&B.hb.hp<=0,k=w/480;if(x<-w||x>W+w)return;
 const img=gateC(en?1:0,lose?3:dm),d=lose?3:dm,ox=x-w/2+(b.sh>0?(R()-.5)*9:0),part=(sx0,sy0,sw,sh,r,dx,dy)=>{cx.save();cx.translate(ox+(sx0+sw/2)*k+dx*k,gy-h+(sy0+sh)*k+dy*k);cx.rotate(r);cx.drawImage(img,sx0,sy0,sw,sh,-sw/2*k,-sh*k,sw*k,sh*k);cx.restore()};
 /* 勝った時：左のやぐら → 右のやぐら → 屋根 → 土台の順に、割れてしずむ。火は、くずれきるまで残す（絵だけ） */
 if(en&&B.state==='win'){const t=B.finT||0,I3=gateC(1,3),wb=t<.9&&!calmV()?Math.sin(t*70)*5*(1-t/.9):0;cx.save();cx.beginPath();cx.rect(0,0,W,gy+1);cx.clip();
  for(const [px,py,pw,ph,d0,r,dx] of [[120,0,240,196,.66,.1,8],[0,0,130,196,.22,-.5,-60],[350,0,130,196,.4,.46,54],[0,192,480,68,1,0,0]]){const q=Math.max(0,t-d0),y=520*q*q;if(y>ph+90)continue;cx.save();cx.translate(x-w/2+wb+(px+pw/2)*k+dx*k*Math.min(1,q*2),gy-h+(py+ph)*k+y*k);cx.rotate(r*Math.min(1,q*1.7));cx.drawImage(I3,px,py,pw,ph,-pw/2*k,-ph*k,pw*k,ph*k);cx.restore()}
  for(let i=0;i<6;i++){const s=clamp((1.45-t)/.4,0,1);if(s>0)flame(x+w*[-.3,.27,-.08,.4,.08,-.42][i],gy-h*[.62,.56,.72,.3,.4,.3][i]*(1-clamp((t-.5)/.75,0,.82)),V.z*[.34,.4,.36,.3,.42,.36][i]*s,now+i)}cx.restore();
  /* 土けむり：ふちどりのある、もくもくの雲（輪かくを先にぜんぶ、あとから中をぬる） */
  {const L=[];for(let i=0;i<11;i++){const q=(t-.34-i*.035)/.95;if(q>0&&q<1)L.push([x+w*(((i*37)%100)/100-.5)*(1.02+.3*q),gy-V.z*(.06+.34*q)*(i%3?1:.4),V.z*(.17+.05*(i%3))*Math.min(1,q*5)*(q>.55?Math.sqrt((1-q)/.45):1)])}for(const [c,o] of [[INK,3],['#fff6e6',0]]){cx.fillStyle=c;cx.beginPath();for(const [X,Y,r] of L){cx.moveTo(X+r+o,Y);cx.arc(X,Y,r+o,0,6.3)}cx.fill()}}
  return}
 // やぐらは、残り5割で片方が、2割5分でもう片方がかたむく
 if(d<2)cx.drawImage(img,ox,gy-h,w,h);else{part(120,0,240,196,d>2?.05:0,0,d>2?22:0);part(0,0,130,196,-.3,-6,26);part(350,0,130,196,d>2?.36:.03,d>2?8:0,d>2?30:4);part(0,192,480,68,0,0,0)}
 if(b.sh>.12){cx.globalAlpha=.35;cx.fillStyle='#fff';cx.beginPath();cx.arc(x+(en?-1:1)*w*.3,gy-h*.35,V.z*.4,0,6.3);cx.fill();cx.globalAlpha=1}
 if(d)for(let i=0;i<d*2+1;i++){const q=(now*.35+i*.37)%1;puff(en?'60,20,40':'70,70,84',x+w*(-.36+((i*37)%10)/13)+Math.sin(now+i)*6,gy-h*.6-q*V.z*.8,V.z*(.18+.32*q),.55*(1-q))}
 for(let i=0;i<(lose?6:[0,1,3,6][d]);i++)flame(x+w*[-.3,.27,-.08,.4,.08,-.42][i],gy-h*[.62,.56,.72,.3,.4,.3][i],V.z*[.3,.36,.32,.28,.38,.34][i],now+i);
 // 主を倒すまで落ちない時は、くさりと錠
 if(en&&B.state==='play'&&bsLock()){const y=gy-h*.42;cx.strokeStyle='#7a5a2a';cx.lineWidth=V.z*.09;cx.beginPath();cx.moveTo(x-w*.4,y-h*.22);cx.lineTo(x+w*.4,y+h*.22);cx.moveTo(x+w*.4,y-h*.22);cx.lineTo(x-w*.4,y+h*.22);cx.stroke();lockI(x,y,V.z*.5)}}
// 錠の印
function lockI(x,y,z){cx.lineWidth=z*.14;cx.strokeStyle='#5a3a1a';cx.beginPath();cx.arc(x,y-z*.12,z*.24,Math.PI,0);cx.stroke();cx.fillStyle='#ffc83a';cx.beginPath();cx.rect(x-z*.38,y-z*.12,z*.76,z*.56);cx.fill();cx.lineWidth=z*.07;cx.stroke();cx.fillStyle='#5a3a1a';cx.beginPath();cx.arc(x,y+z*.12,z*.09,0,6.3);cx.fill()}
// 明るい画面の上でも読めるように、色の字をこくする
function rdc(c){if(!YU||!/^#[0-9a-f]{3,6}$/i.test(c||''))return c;let h=c.slice(1);if(h.length<5)h=[...h].map(v=>v+v).join('');let q=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));const l=q=>{const f=q.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};for(let i=0;i<20&&l(q)>.13;i++)q=q.map(v=>v*.9);return `rgb(${q.map(Math.round)})`}
// 画面のはしで切れない字：幅をはかって、中に収める
function txtIn(t,x,y,c,f){cx.font=`900 ${Math.round(f)}px ${FF}`;const w=cx.measureText(t).width,m=W-14;if(w>m)f=Math.floor(f*m/w);const h=Math.min(w,m)/2+7;txt(t,clamp(x,h,W-h),y,c,f)}
function txt(t,x,y,c,f,al){cx.font=`900 ${Math.round(f)}px ${FF}`;cx.textAlign=al||'center';cx.lineJoin='round';cx.lineWidth=Math.max(3,f*.24);cx.strokeStyle=INK;cx.strokeText(t,x,y);cx.fillStyle=c;cx.fillText(t,x,y);cx.textAlign='center'}
const fitF=(t,w,f)=>{cx.font=`900 ${f}px ${FF}`;const q=cx.measureText(t).width;return q>w?Math.max(9,f*w/q):f};
// 画面だけの時計（止め・ゆれ・カイの動き・カメラ）
function viewTick(dt){/* 敵が大技をため始めたら、帯は早めに閉じる（0.9秒は見せてから）。予兆の赤い輪を、かくさない（第18版） */if(B.al&&!B.al.big&&!B.al.win&&B.al.T-B.al.d>.9&&B.state==='play'&&B.e.some(e=>windOf(e)&&sx(0,vY(e))<W))B.al.d=Math.min(B.al.d,B.al.T*.12);if(B.bdf)B.bdf.t+=dt;if(B.itr!=null){B.itr+=dt;B.gd=B.itr<1.75?{t:'この城を、こわせば勝ち！',it:1}:null;if(B.itr>2.3||B.state!=='play'||Object.keys(B.log.dep).length){B.itr=null;B.stopT=0;B.gd=null}}if(B.shake>0)B.shake=Math.max(0,B.shake-dt*28);if(B.quake>0){B.shake=Math.max(B.shake||0,10);B.quake=0}if(B.kai){B.kai.t+=dt;if(B.kai.t>B.kai.d+.42)B.kai=null}if(B.slN>0)B.slN-=dt;if(B.tsp&&B.tsp.length){for(const f of B.tsp)f.t+=dt;B.tsp=B.tsp.filter(f=>f.t<f.d)}if(B.cut){B.cut.t+=dt;if(B.cut.t>B.cut.d)B.cut=null}if(B.al){if(B.al.big){B.fx=B.fx.filter(f=>f.k!=='cn');B.cut=null}B.al.d-=dt;if(B.al.d<=0)B.al=null}for(const b of [B.hb,B.eb])if(b.sh>0)b.sh-=dt;if(B.state!=='play')B.finT=(B.finT||0)+dt;
 const fu=frontY(0),fe=frontY(1),pl=B.state==='play',w=B.state==='win'?EBASE_Y+20:B.state==='lose'&&B.hb.hp<=0?BASE_Y-20:fu!=null&&fe!=null?(fu+fe)/2:fe!=null?(fe+BASE_Y)/2:fu!=null?Math.max(fu-20,EBASE_Y+20):(BASE_Y+EBASE_Y)/2;B.fl=B.fl==null?w:B.fl+(clamp(w,EBASE_Y+20,BASE_Y-20)-B.fl)*Math.min(1,dt*4);
 {const v=B.flp==null||dt<=0?0:(B.fl-B.flp)/dt;B.flp=B.fl;B.fv=(B.fv||0)+(clamp(v,-160,160)-(B.fv||0))*Math.min(1,dt*1.6)}
 // カメラ：両軍がいっしょに入る広さまで引き、入らない時はこちらの先頭から前を見せる
 {const c=B.cam=B.cam||{z:.86,y:EBASE_Y+140},vw=W/V.ku||640,sp=a=>a/2/1;let ty,tz=1;
  const bs=pl&&B.e.find(e=>!e.dead&&(e.boss||e.mid)&&(windOf(e)||B.al&&B.al.big&&e.bt<4));
  if(B.state==='win'){/* 城がくずれるのを見せてから、よろこぶ仲間へ寄る */const w=fu==null?[]:B.u.filter(u=>!u.dead&&u.y<fu+240);ty=(B.finT||0)<1.05||!w.length?EBASE_Y+30:w.reduce((q,u)=>q+u.y,0)/w.length;tz=1.05}else if(B.state==='lose')ty=BASE_Y;
  else if(B.itr!=null&&B.itr<1.75)ty=EBASE_Y-50,tz=1;
  else if(B.bdf&&B.bdf.t<B.bdf.d-.35)ty=B.bdf.y+60,tz=1;else if(bs)ty=bs.y+90,tz=1;
  else if(fe==null)ty=(fu==null?BASE_Y:fu)-vw*.16;
  else{const a=fu==null?BASE_Y:Math.min(fu,BASE_Y),need=a-fe+400;tz=clamp(vw/need,.76,1);const vv=vw/tz;ty=a-fe+300>vv?a-vv*.3:(a+fe)/2;/* 仲間が集まったら、少し引いて、うしろの子まで見せる（絵だけ） */if(UG&&fu!=null){const n=B.u.filter(u=>!u.dead&&u.y-fu<240).length;if(n>=3){tz=Math.min(tz,n>=5?.86:.93);ty+=Math.min(64,16*n-10)}}}
  c.z+=(tz-c.z)*Math.min(1,dt*2.4);const vv=vw/c.z,lo=EBASE_Y-(B.state==='win'||B.itr!=null?320:170)+sp(vv)/* 城を見せる時は、右のはしまで */,hi=BASE_Y+170-sp(vv);ty=lo>hi?LANE/2:clamp(ty,lo,hi);c.y+=(ty-c.y)*Math.min(1,dt*(B.state==='win'?8:bs||!pl?5:2.6));if(B.cpz>0)B.cpz=Math.max(0,B.cpz-dt*.22)}
 // 陣の壊れ方が1つ進んだら、ゆれと、かけら
 for(const [b,en] of [[B.hb,0],[B.eb,1]]){const g=gateSt(b);if(b.gs==null)b.gs=g;if(g!==b.gs){if(g>b.gs&&pl){B.shake=Math.max(B.shake||0,14);snd('boom');const y=en?EBASE_Y-20:BASE_Y+20;for(let i=0;i<3;i++)B.fx.push({k:'wz',e:'dst',x:0,y:y+(i-1)*50,x2:0,y2:y+(i-1)*50,s:1.5,c:en?'#8a6a80':'#d8c8b0',t:-i*.09,d:.7,fc:1});B.fx.push({k:'wz',e:'cnf',x:0,y,x2:0,y2:y,s:YU?1.4:2,c:en?(YU?'#f4b0c0':'#7a1524'):(YU?'#b4dcff':'#3a6fd0'),n:18,sh:'t',t:0,d:.9,fc:1})}b.gs=g}}
 const nr=fe==null?0:clamp((fe-(BASE_Y-400))/280,0,1);B.dng=(B.dng||0)+(nr-(B.dng||0))*Math.min(1,dt*4);
 if(pl&&B.hb.hp<B.hb.max*.3){B.htT=(B.htT||0)-dt;if(B.htT<=0){B.htT=.9;snd('heart')}}}
// はじめて大技が来たときだけ、時間をゆっくりにして「斬れば止まる」を教える
const haltNow=()=>!B.auto&&!(G.tip||{}).hl&&B.sl>=1&&(B.les||0)<=7?B.e.find(e=>windOf(e)):null;
const slowK=()=>{if(B.al&&B.al.big&&!B.al.win&&!B.auto)return .15;if(haltNow()){B.les=(B.les||0)+1/60;B.call=null;return .16}return 1};
// 空と地面：絵の地平線を、足もとの少し上に合わせて横にならべ、カメラに合わせてゆっくり流す
let DLT=0;const calmV=()=>!!(window.KG&&KG.calm());
function skyDraw(){if(UG){UG.back(cx,{a:B.s.a,W,H,V,cam0:BASE_Y,now:performance.now()/1000,calm:calmV(),dp:DPR});return}const hz=V.gy-V.z*.46,bg=im('g'+B.s.a),of=(V.cam-BASE_Y)*KP()*.35;if(bg.complete&&bg.naturalWidth){const hr=YU?.25:0,tw=YU?Math.max(W*1.2,hz/.375):Math.max(W,H*.75),th=tw*bg.naturalHeight/bg.naturalWidth,top=YU?hz-th*hr:-(th-H)*.35;for(let x=((of%tw)+tw)%tw-tw;x<W;x+=tw)cx.drawImage(bg,x-.5,top,tw+1,th);if(!YU){const g=cx.createLinearGradient(0,hz-V.z*.4,0,H);g.addColorStop(0,'rgba(10,6,18,0)');g.addColorStop(.3,'rgba(10,6,18,.55)');g.addColorStop(1,'rgba(10,6,18,.75)');cx.fillStyle=g;cx.fillRect(0,hz-V.z*.4,W,H)}}else if(YU){cx.fillStyle='#dcebf5';cx.fillRect(0,0,W,H)}}
function groundDraw(now){const play=B.state==='play',q=V.z*V.cz,y0=V.gy-q*.25,y1=V.gy+q*.3,fx=clamp(sx(0,B.fl==null?BASE_Y:B.fl),0,W);
 // 道：左（カイの側）は青く、右（敵の側）は赤い。さかい目が前線
 if(UG)UG.ter(cx,{W,V,fx,play,on:B.u.length&&B.e.length});else{cx.fillStyle=YU?'#f7e2c0':'#5a4632';cx.fillRect(0,y0,W,y1-y0);cx.fillStyle=YU?'rgba(90,170,255,.5)':'rgba(50,130,255,.5)';cx.fillRect(0,y0,fx,y1-y0);cx.fillStyle=YU?'rgba(255,110,130,.45)':'rgba(230,40,50,.45)';cx.fillRect(fx,y0,W-fx,y1-y0)}
 if(play&&B.rush>0){const al=clamp(B.rush,0,1);cx.globalAlpha=al*.75;cx.fillStyle='#ffc83a';cx.fillRect(0,y0,W,y1-y0);cx.globalAlpha=1;for(let i=0;i<9;i++){const p=(now*1.3+i/9)%1,x=W*1.2*p-W*.1,y=y0+(y1-y0)*(((i*5)%9)/9);cx.strokeStyle=`rgba(255,250,210,${.8*al})`;cx.lineWidth=3;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-V.z*.8,y);cx.stroke()}}
 if(!UG){cx.fillStyle=YU?'rgba(84,54,44,.55)':'rgba(0,0,0,.6)';cx.fillRect(0,y0-1.5,W,3);cx.fillRect(0,y1-1.5,W,3);
 // 道の点と、うしろのくい（動きが分かるように）
 for(let y=EBASE_Y+20;y<BASE_Y;y+=74){const x=sx(0,y);if(x<-20||x>W+20)continue;cx.fillStyle=YU?'#54362c':'#1a100c';cx.fillRect(x-q*.035,y0-q*.2,q*.07,q*.2);cx.fillStyle=YU?'#fffaf0':'#8a5f38';cx.fillRect(x-q*.02,y0-q*.185,q*.04,q*.185)}
 // 前線：光る線
 if(play&&fx>0&&fx<W&&B.u.length&&B.e.length){cx.fillStyle='rgba(255,255,255,.75)';cx.fillRect(fx-1.5,y0,3,y1-y0)}}
 // ぶつかり合い：土けむり
 const m=Math.min(B.u.filter(a=>a.eg&&!a.dead).length,B.e.filter(a=>a.eg&&!a.dead).length);if(play&&m)for(let i=0;i<Math.min(7,2+m);i++){const p=(now*.9+i*.31)%1;puff('232,210,176',fx+(((i*61)%19)/19-.5)*q*1.1,V.gy-p*q*.35,q*(.18+.26*p),.5*(1-p))}}
function clashDraw(now){if(B.state!=='play')return;const m=Math.min(B.u.filter(a=>a.eg&&!a.dead).length,B.e.filter(a=>a.eg&&!a.dead).length);if(!m)return;const q=V.z*V.cz,fx=sx(0,B.fl);cx.lineCap='round';for(let i=0;i<Math.min(6,2+m);i++){const t=now*2.6+i*.37,p=t%1,sd=Math.floor(t)*7+i*13,a=((sd*37)%100)/100*6.28,x=fx+(((sd*53)%100)/100-.5)*q*.5,y=V.gy-q*(.25+.35*(((sd*29)%10)/10)),r0=q*(.08+.4*p);cx.globalAlpha=1-p;cx.strokeStyle=i%2?'#ffe9a0':'#fff';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);cx.lineTo(x+Math.cos(a)*(r0+q*.16),y+Math.sin(a)*(r0+q*.16));cx.stroke()}cx.globalAlpha=1;cx.lineCap='butt'}
// いまの体の形（振りかぶり・当たり・もどり）
/* 神器の仲間の気配：本編で狩った神器だと、小さくても一目で分かるように（絵は変えない。うしろ＝0、まえ＝1） */
const AUR={homura:'fire',hgoromo:'fire',funka:'fire',shura:'rage',setsu:'ice',koori:'ice',kagami:'ice',naru:'bolt',raishin:'bolt',hoshi:'star',haya:'bolt',tama:'soul',ryu:'drag',kuro:'moon',senri:'wind',kage:'wind',kaze:'wind',fukai:'gold',kara:'gold',fukujin:'gold',shio:'ice',ibara:'moon',gasha:'moon',yata:'star',hi:'fire',mumei:'all',tetsu1:'bolt',tetsu2:'bolt'};
function aura(j,a,x,y,z,now,f){const t=AUR[j];if(!t)return;const s0=(a.hx||0)*.7,cyy=y-z*.42;cx.save();
 if(t==='fire'||t==='rage'){const c=t==='fire'?['#ff7a2a','#ffd34a']:['#e0304a','#ff8a9a'],k=t==='rage'?.6+.9*(1-Math.max(0,a.hp/a.max||1)):1;for(let i=f?3:0;i<(f?5:3);i++){const o=[-.34,.02,.36,-.2,.24][i],q=(now*1.5+i*.37+s0)%1,h=z*(.5+.2*Math.sin(now*7+i*2))*k*(f?.5:1),X=x+o*z,Y=y+z*.04;cx.globalAlpha=(f?.75:.8)*(1-q*.35);for(const[w,g,cc]of[[.15,1,c[0]],[.08,.62,c[1]]]){cx.fillStyle=cc;cx.beginPath();cx.moveTo(X-z*w,Y);cx.quadraticCurveTo(X-z*w*1.2,Y-h*g*.5,X+Math.sin(now*9+i)*z*.05,Y-h*g);cx.quadraticCurveTo(X+z*w*1.2,Y-h*g*.5,X+z*w,Y);cx.fill()}}}
 else if(t==='ice'){for(let i=0;i<4;i++){const q=now*1.3+i*1.57+s0,fr=Math.sin(q)>0;if(fr!==!!f)continue;const X=x+Math.cos(q)*z*.52,Y=cyy+Math.sin(q)*z*.16+(i%2?-.14:.12)*z,r=z*.095;cx.globalAlpha=.95;cx.fillStyle='#e6f8ff';cx.strokeStyle='#5ab8ea';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(X,Y-r*1.5);cx.lineTo(X+r,Y);cx.lineTo(X,Y+r*1.5);cx.lineTo(X-r,Y);cx.closePath();cx.fill();cx.stroke()}}
 else if(t==='bolt'){if(!f||(now*3+s0)%1>.62){cx.restore();return}const n=Math.floor(now*3+s0);for(const q of[-1,1]){let X=x+q*z*.46,Y=cyy-z*.5;cx.beginPath();cx.moveTo(X,Y);for(let i=1;i<4;i++)cx.lineTo(X+((i+n)%2?1:-1)*z*.085,Y+=z*.15);cx.strokeStyle='#6a4a00';cx.lineWidth=5;cx.lineJoin='round';cx.stroke();cx.strokeStyle='#ffe23a';cx.lineWidth=2.6;cx.stroke()}}
 else if(t==='soul'||t==='star'){for(let i=0;i<3;i++){const q=now*1.7+i*2.09+s0,fr=Math.sin(q)>0;if(fr!==!!f)continue;const X=x+Math.cos(q)*z*.4,Y=y-z*.98+Math.sin(q)*z*.1,r=z*.085;if(t==='soul'){cx.globalAlpha=.9;cx.fillStyle='#4a9aff';cx.beginPath();cx.arc(X,Y,r,0,6.3);cx.moveTo(X-r,Y);cx.lineTo(X-Math.cos(q+1.57)*r*2.6,Y-r*1.6);cx.lineTo(X+r,Y);cx.fill();cx.fillStyle='#e6f4ff';cx.beginPath();cx.arc(X,Y,r*.45,0,6.3);cx.fill()}else{cx.fillStyle='#ffd02a';cx.strokeStyle='#8a5a00';cx.lineWidth=1.3;cx.beginPath();for(let k=0;k<10;k++){const w=k*.628-1.57,e=k%2?r*.55:r*1.35;cx.lineTo(X+Math.cos(w)*e,Y+Math.sin(w)*e)}cx.closePath();cx.fill();cx.stroke()}}}
 else if(t==='drag'){cx.lineCap='round';for(const[w,c]of[[z*.11,'#ff7a2a'],[z*.045,'#ffe08a']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();for(let i=0;i<=12;i++){const q=now*2.6+s0+i*.2,on=(Math.sin(q)>0)===!!f,X=x+Math.cos(q)*z*.52,Y=cyy+Math.sin(q)*z*.17-i*z*.02;on&&i?cx.lineTo(X,Y):cx.moveTo(X,Y)}cx.stroke()}}
 else if(t==='moon'){if(!f){cx.globalAlpha=.55;cx.fillStyle='#5a3a8a';cx.beginPath();cx.arc(x,cyy-z*.08,z*.56,0,6.3);cx.arc(x+z*.2,cyy-z*.16,z*.46,0,6.3,true);cx.fill('evenodd')}}
 else if(t==='wind'){if(!f)for(let i=0;i<3;i++){const q=(now*2.2+i*.33+s0)%1;cx.globalAlpha=.75*(1-q);cx.strokeStyle='#4ac0a8';cx.lineWidth=2.6;cx.lineCap='round';cx.beginPath();cx.moveTo(x-z*(.32+q*.5),y-z*(.14+i*.24));cx.lineTo(x-z*(.62+q*.6),y-z*(.14+i*.24));cx.stroke()}}
 else{const q=.5+.5*Math.sin(now*3+s0),al=t==='all';if(!f){cx.globalAlpha=.4+.25*q;cx.fillStyle=al?'#ffe9a0':'#ffd85a';cx.beginPath();for(let i=0;i<(al?16:12);i++){const w=i*Math.PI/(al?8:6)+now*.5,e=z*(i%2?.42:.62+(al?.12*q:0));cx.lineTo(x+Math.cos(w)*e,cyy+Math.sin(w)*e)}cx.closePath();cx.fill()}}
 cx.restore()}
const POS0={fw:0,up:0,r:0,sx:1,sy:1,al:1,gh:0};
function poseOf(a,now,lag=0){if(!WZA||a.stun>0||a.frz>0||B.state==='win')return POS0;if(a.atkT>0&&a.post>0){const h=1-a.atkT/a.post-lag;return h<0&&lag?null:WZA.pose(WZA.mvOf(a,a.sg),clamp(h,0,1),now)}if(lag)return null;if(a.eg&&a.at>0&&a.at<a.pre)return WZA.pose(WZA.mvOf(a,sgOf(a)),-a.at/a.pre,now);return POS0}
// 攻撃の瞬間の絵（a_キー）が届いていれば、当たった時だけ切りかえる
const atkIm=a=>a.side===0&&a.k&&(a.im==='n_'+a.k||a.im==='t_'+a.k&&WZA&&WZA.TR[a.k])&&!a.mirr&&a.post>0&&a.atkT>a.post*.35&&(window.ART2||{})['a_'+a.k]?'a_'+a.k:a.im;
// 同じ所に重なった仲間は、うしろへ少しずつずらして見せる（見た目だけ。強さは変わらない）
function lineUp(dt){if(UG){const near=V.z/V.ku*.62;UG.rows(B.u,0,near,dt,u=>u.k&&U[u.k]?rolOf(u.k):'atk',bsc);UG.rows(B.e,1,near,dt);return}for(const[L,s,m]of[[B.u,1,.26],[B.e,-1,.13]]){/* 敵も、重なった分だけ後ろへ少しずつずらす（絵だけ。なぞった線の当たりの幅の中におさまる大きさ） */const P=[];for(const u of L.slice().sort((a,b)=>(b.eg||0)-(a.eg||0)||(a.y-b.y)*s)){u.vqt=0;if(u.dead||u.boss||u.ball)continue;let n=0;for(const q of P)if(Math.abs(q.x-u.x)<42&&Math.abs(q.y-u.y)<34)n++;u.vqt=Math.min(4,n)*m;P.push(u)}}}
// カイと、一閃の炎：左上、体力の棒のすぐ下。炎1つで1回、なぞって斬れる
const KAIX=()=>V.z*.36+6;
function kaiStand(now){const play=B.state==='play',f=B.state==='win'?5:B.state==='lose'?3:B.cnFlash>0?4:B.hb.hp<B.hb.max*.3?(Math.floor(now*3)%2?1:2):0,k=im('h'+f),r=25,X=r+7,Y=V.top+r+5;
 cx.fillStyle=YU?'#fff6e6':'#1a1028';cx.beginPath();cx.arc(X,Y,r,0,6.3);cx.fill();cx.lineWidth=3.5;cx.strokeStyle=B.sl>=1?'#ff8a2a':'#a89ab0';cx.stroke();
 if(k.complete&&k.naturalWidth){const z=r*2.05,w=z*k.naturalWidth/k.naturalHeight;cx.drawImage(k,X-w/2,Y-z*.53+(B.state==='win'?-Math.abs(Math.sin(now*8))*8:Math.sin(now*3)),w,z)}
 if(play)for(let i=0;i<SLM;i++){const x=X+r+19+i*28,y=Y+2,on=B.sl>i,bad=B.slN>0&&Math.sin(now*40)>0;cx.fillStyle=bad?'rgba(255,60,50,.9)':YU?'rgba(90,58,46,.6)':'rgba(0,0,0,.6)';cx.beginPath();cx.arc(x,y,13,0,6.3);cx.fill();if(on)flame(x,y+10,21+(B.sl>=SLM?2*Math.sin(now*8+i):0),now+i);else if(B.sl===i){cx.strokeStyle='#ffb02a';cx.lineWidth=4;cx.beginPath();cx.arc(x,y,9.5,-1.57,-1.57+6.28*B.slA);cx.stroke()}}}
function draw(){if(!B)return;cx.setTransform(DPR,0,0,DPR,0,0);viewSet();const now=performance.now()/1000,S=V.z/78;
 cx.fillStyle='#0b0811';cx.fillRect(0,0,W,H);if(B.shake>0&&UG&&UG.on!==false&&UG.under)UG.under(cx,W);cx.save();if(B.shake>0){const q=B.shake*(window.KG&&KG.calm()?.25:1);cx.translate((Math.random()-.5)*q,(Math.random()-.5)*q)};
 skyDraw();
 groundDraw(now);
 const SQ=SHI&&(B.gm||B.s.kt||B.e.some(e=>e.wz||e.vul>0))?{X:sx,ty:sy,sc:S*.9,sy:KP(),gy:V.gy,W,H,now,z:zOf,txt:(t,x,y,c,f)=>txt(t,x,y,c,f+3)}:null;if(SQ&&B.gm)SHI.draw(cx,SQ);
 gateDraw(1,B.eb,now);gateDraw(0,B.hb,now);
 // うしろからの奇襲は、出る場所が先に光る
 if(B.state==='play')for(const c of coming(2.6))if(c.k==='amb'){const x=sx(0,USP-330),q=.5+.5*Math.sin(now*16),z=V.z*V.cz;puff('170,80,255',x,V.gy-z*.4,z*(.7+.2*q),.8);cx.strokeStyle=`rgba(200,120,255,${.4+.5*q})`;cx.lineWidth=4;cx.beginPath();cx.ellipse(x,V.gy-z*.4,z*.34,z*.56,0,0,6.3);cx.stroke();txt('！',x,V.gy-z*1.05,'#ffe45e',z*.4);break}
 // 仲間と敵
 const SGP=a=>a.side===0&&a.eg&&(a.sg&&a.atkT>0||a.at>0&&a.at<a.pre&&sgOf(a))?1:0,BGF=a=>a.boss?2:a.side&&(a.mid||a.bigz>1.25)?1:0,FR=a=>a.side&&!a.boss&&windOf(a)?1:0/* 赤い輪をためている敵は、いちばん手前。だれの輪か、すぐ分かる */,L=[...B.e,...B.u].sort((a,b)=>FR(a)-FR(b)||BGF(b)-BGF(a)||(UG?0:SGP(a)-SGP(b))||a.x-b.x),TG=[],BR=[],SB=[],BB=[],EV2=['e1','e4','e6','e13','e16','e20','e22','e23'];/* 大きな敵は、いつも後ろ。小さな仲間の顔と道具が、隠れない */const vd=clamp(now-DLT,0,.1);DLT=now;lineUp(vd);const CALM=calmV()?1:0;brnDraw(now,0);
 for(const a of L){if(a.ball){SHI.SK.yuki.body(a,cx,SQ);continue}const AI=atkIm(a),img=a.fl>0&&!(a.rvw>now)?tim(AI,'white'):a.frz>0?tim(AI,'ice'):a.mirr?tim(AI,'inv'):a.tint?tim(AI,a.tint):im(AI),bz=a.bt<.22?.35+.65*a.bt/.22:1,z=Math.min(zOf(a)*bz*(UG&&!a.boss?1+clamp(a.x,-120,120)/120*.05:1),UG&&a.boss?(V.gy-V.top)*.72:1e4),sc=z/78,wd=windOf(a),rvw=a.rvw>now;
  if(!(a.vy>0)||Math.abs(a.vy-a.y)>420)a.vy=a.y;a.vy+=(a.y-a.vy)*Math.min(1,vd*13);a.vq=(a.vq||0)+((a.vqt||0)-(a.vq||0))*Math.min(1,vd*6);const f2=a.side?-1:1,gx=sx(a.x,a.vy+(a.side?-GU:GU))-f2*a.vq*V.z*V.cz,gy=sy(a.vy,a.x),f1=a.side?1:-1,P0=poseOf(a,now),P=AI!==a.im?Object.assign({},P0,{r:Math.abs(P0.r)>1?0:P0.r*.3,sx:1+(P0.sx-1)*.5,sy:1+(P0.sy-1)*.5}):P0,idle=P===POS0,kn=a.stun>0&&a.stun<.56&&!a.mid&&!a.boss?1-a.stun/.56:0;
  const wk=idle&&a.stun<=0&&a.frz<=0;if(a._ly!==a.y){a._ly=a.y;a._mt=now}
  const rl=!UG?'':a.side?a.boss||a.mid||a.bigz>1.25?'hvy':a.fly||EV2.includes(a.im)?'fly':'foe':a.k&&U[a.k]?rolOf(a.k):'foe',won=B.state==='win'&&!a.side||B.state==='lose'&&a.side,pain=(a.fl>0&&!rvw?a.pnT=.42:a.pnT=Math.max(0,(a.pnT||0)-vd))>0,I0=UG&&(wk||won)?UG.idle(rl,won?'win':!a.eg&&now-(a._mt||0)<.16?'walk':'wait',now,a.hx):UG?UG.Z0:null,brace=UG&&rl==='wall'&&pain&&!kn?Math.min(1,a.pnT/.3):0;
  const hop=I0?I0.y*z*(won&&!a.side&&backUp()?1.4:1):!wk?0:B.state==='win'?Math.abs(Math.sin(now*14+a.x))*20*S:a.eg?0:Math.abs(Math.sin(now*(a.side?7:9)+a.hx))*(a.side?5:8)*S,jpq=a.jp>0?Math.sin(Math.PI*(1-(a.jp=Math.max(0,a.jp-vd))/.5))*z*.55:0,brt=I0?0:wk&&a.eg?Math.sin(now*6+a.hx)*.035:0,hq=a.hr>0&&a.fl>0&&!rvw?a.hr/.18*(rl==='wall'?.35:1):0;
  const ux=f2;
  const at=(P,q)=>[gx+(P.fw+(I0?I0.x+brace*.05:0))*z*ux*.95+(wd?Math.sin(now*50)*2.2:0)+(hq?Math.sin(now*70)*3*hq-f2*hq*4:0),gy-P.up*z*.85-hop-jpq-(kn?Math.sin(Math.PI*kn)*z*.55:0)],[x,y]=at(P);a.dx=x;a.dy=y;a.lg=(gx-x)/KP();
  if(UG){const fl=rl==='fly'?.3:Math.min(1,(gy-y)/z*1.1);cx.fillStyle='rgba(72,40,30,'+(.34-.16*fl)+')';cx.beginPath();cx.ellipse(gx+(x-gx)*.8,gy+z*.035,z*.37*(1-.28*fl),z*.095*(1-.28*fl),0,0,6.3);cx.fill();cx.strokeStyle=a.side?'rgba(235,60,80,.6)':'rgba(40,130,245,.6)';cx.lineWidth=2.2;cx.beginPath();cx.ellipse(gx+(x-gx)*.8,gy+z*.035,z*.4,z*.108,0,.15,2.99);cx.stroke();if(brace>.1&&B.state==='play')for(const q of [-.3,-.42])cx.globalAlpha=.55*brace,cx.fillStyle='#fff4dc',cx.beginPath(),cx.arc(gx-f2*z*(-q+.1*(1-brace)),gy-z*.02,z*(.05+.06*(1-brace)),0,6.3),cx.fill();cx.globalAlpha=1}else{cx.fillStyle=a.side?'rgba(225,40,60,.5)':'rgba(40,120,235,.42)';cx.beginPath();cx.ellipse(gx+(x-gx)*.8,gy+z*.04,z*.32*(1-.25*Math.min(1,P.up)),z*.085,0,0,6.3);cx.fill()}
  // いっしょ斬りができる仲間：足もとに、光る二重の輪
  const tgR=!a.side&&B.state==='play'&&B.sl>=1&&!B.auto&&tgOk(a),glw=a.glw>now?1:0;if(tgR){const p=(now*.9+(a.hx||0)*.01)%1;cx.lineWidth=3;cx.strokeStyle='#ffd23a';cx.beginPath();cx.ellipse(gx,gy+z*.04,z*.4,z*.115,0,0,6.3);cx.stroke();cx.globalAlpha=1-p;cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.ellipse(gx,gy+z*.04,z*(.4+.2*p),z*(.115+.06*p),0,0,6.3);cx.stroke();cx.globalAlpha=1}
  if(a.tf){cx.strokeStyle='rgba(255,216,90,'+(.55+.35*Math.sin(now*4+a.x))+')';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(gx,gy+z*.04,z*.42,z*.12,0,0,6.3);cx.stroke();cx.fillStyle='rgba(255,226,120,.22)';cx.beginPath();cx.arc(x,y-z*.42,z*.44,0,6.3);cx.fill()}
  // とっておきの前ぶれ：金の光が集まる
  if(B.state==='play'&&a.side===0&&a.eg&&a.at>0&&a.at<a.pre&&!(a.atkT>0)&&sgOf(a)&&!a.bone){const q=1-a.at/a.pre;cx.strokeStyle='rgba(255,226,110,'+(.3+.6*q)+')';cx.lineWidth=3+3*q;cx.beginPath();cx.arc(x,y-z*.42,z*(1.05-.55*q),0,6.3);cx.stroke();cx.fillStyle='rgba(255,226,110,'+.35*q+')';cx.beginPath();cx.arc(x,y-z*.42,z*.5,0,6.3);cx.fill()}
  const ready=img.complete&&nW(img),w=ready?z*nW(img)/nH(img):0,AT=AI!==a.im&&WZA?WZA.AT[a.k]:null,body=(P,x,y,al)=>{cx.save();cx.globalAlpha=al;cx.translate(x,y+z*.08);const q=wd?1+.1*(1-wd.l/wd.T):1;const pn=I0||!YU||!wk?0:a.eg?brt*1.6:(.5-Math.min(1,hop/(8*S||1)))*.2;const iq=I0?I0.q+brace*.09:0,gs=glw?1+.14*Math.sin(Math.PI*clamp((a.glw-now)/.34,0,1)):1;cx.scale((a.side&&!a.mirr?-1:1)*P.sx*q*gs*(1+.16*hq+pn+iq),P.sy*q*gs*(1+brt-.14*hq-pn-iq));cx.translate(0,-z*.5);let r=P.r-.22*hq+(I0?I0.r+brace*.07:0);if(kn)r-=(1-kn)*4.6;else if(wd)r-=.3*(1-wd.l/wd.T);if(AT&&ready){const q=z*AT[0]*(a.im[0]==='t'?WZA.TR[a.k]:1),k=q*nW(img)/nH(img);cx.rotate(r-AT[3]);cx.drawImage(img,-k*AT[1],z*(.5-AT[2])-q,k,q)}else if(r)cx.rotate(r);if(AT&&ready);else if(ready){if(UG&&al>.5&&(tgR||glw)){const m=UG.rim(a.im,im(a.im));if(m){const s=z/nH(im(a.im));cx.globalAlpha=al*(glw?1:.6+.3*Math.sin(now*6+(a.hx||0)));cx.drawImage(m,-w/2-m.pd*s,-z/2-m.pd*s,m.width*s,m.height*s);cx.globalAlpha=al}}cx.drawImage(img,-w/2,-z/2,w,z);if(UG&&al>.5&&!(a.frz>0)){const ph=a.side||P===POS0&&!(a.eg&&a.at>0&&a.at<a.pre)?null:a.atkT>0&&a.post>0?1-a.atkT/a.post:a.eg&&a.at>0&&a.at<a.pre?-a.at/a.pre:null;if(!(a.fl>0&&!rvw)){UG.kao(cx,a.im,kn||pain||a.stun>.1||B.state==='lose'&&!a.side/* 負けたら、しょんぼり */?'p':won?'j':!a.side&&(ph!=null||glw)?'a':UG.blink(a.hx+(a.side?3:0),now)?'b':'',w,z);if(!a.side)UG.deco(cx,a.im,ph,w,z,now,brace,CALM)}}}else{cx.fillStyle=a.side?'#f66':'#6cf';cx.beginPath();cx.arc(0,0,z*.25,0,6.3);cx.fill()}if(al>.5&&(a.side===0||a.mirr)&&!(a.na||a.nf))face(a,0,-z*.1,sc,now);cx.restore()};
  const al=P.al*(a.shadow?.6:1);if(P.gh&&!(L.length>44))for(const i of [2,1]){const Q=poseOf(a,now,i*.075);if(Q){const [bx,by]=at(Q);body(Q,bx,by,.2/i+.08)}}
  const AU=!a.side&&L.length<46&&tgOk(a)&&!(UG&&['fire','rage'].includes(AUR[U[a.k].j]))/* 火の子は、頭と武器の炎（ugoki.js の deco）で見せる */;if(AU)aura(U[a.k].j,a,x,y,z,now,0);body(P,x,y,al);if(AU)aura(U[a.k].j,a,x,y,z,now,1);
  if(a.stun>.1&&!kn)for(let i=0;i<3;i++)txt('★',x+Math.cos(now*6+i*2.1)*z*.32,y-z*.9+Math.sin(now*6+i*2.1)*z*.07,'#ffe45e',z*.13+5);
  const tag=a.pr?(a.hard?'極':'')+PRN[a.pr]+(a.sh>0&&!a.hard?'殻':''):a.fly?'空':'';if(tag&&a.side){const c=a.pr?PRC[a.pr]:PRC.hi,lx=x-z*.3,ly=y-z*.86-((a.bu===1||a.bu>3)&&a.hp<a.max&&!a.mid&&!a.boss?z*.22:0)/* 体力の棒が頭の上にある時は、その上へ */;if(!TG.some(q=>q[2]===tag&&Math.abs(q[0]-lx)<30&&Math.abs(q[1]-ly)<30)){TG.push([lx,ly,tag]);cx.font='900 12px '+FF;const tw=cx.measureText(tag).width+7;cx.fillStyle=YU?c:'rgba(0,0,0,.8)';if(YU&&cx.roundRect){cx.beginPath();cx.roundRect(lx-tw/2-1,ly-12,tw+2,17,8);cx.fill()}else cx.fillRect(lx-tw/2,ly-11,tw,15);if(a.hard){cx.strokeStyle=c;cx.lineWidth=2;cx.strokeRect(lx-tw/2,ly-12,tw,17)}cx.fillStyle=YU?'#fff':c;cx.textAlign='center';cx.fillText(tag,lx,ly+1)}}
  const f=a.hp/a.max,big=a.mid||a.boss;if(UG){if(big)BR.push([gx,Math.max(V.top+88,gy-z*1.08),z*.72,f,a]);else SB.push([gx,gy,z,f,a,x,y,w]);if(big)BB.push([gx,gy,z,f,a,x,y,w])}else if(f<1||big){const w=big?z*.9:z*.5,h2=big?7:4;cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(gx-w/2-1,gy+4,w+2,h2+2);cx.fillStyle=a.side?big?'#ff8a3a':'#ff5a5a':'#5aff8a';cx.fillRect(gx-w/2,gy+5,w*Math.max(0,f),h2)}}
 /* 小さい子の体力：いちばん手前にまとめて描く。置く所は ugoki.js の bars（ほかの子の目と口に重ねない・前の子の物に見せない） */
 if(UG)UG.bars(cx,SB,BB,vd,im);
 for(const[X,Y,w,f]of BR){const h=9;cx.fillStyle='rgba(74,42,34,.92)';cx.beginPath();cx.roundRect(X-w/2-3,Y-3,w+6,h+6,7.5);cx.fill();cx.fillStyle='#ffd9c8';cx.beginPath();cx.roundRect(X-w/2,Y,w,h,4.5);cx.fill();cx.fillStyle='#ff6a3a';cx.beginPath();cx.roundRect(X-w/2,Y,Math.max(h,w*clamp(f,0,1)),h,4.5);cx.fill()}
 clashDraw(now);if(UG)UG.front(cx,{W,H,V,cam0:BASE_Y,now,calm:calmV()});kaiStand(now);
 if(SQ)SHI.over(cx,SQ);
 brnDraw(now,1);bdDraw();fxDraw(now,S);
 // 大技をためている強敵：赤い光と、残り時間の輪。この間に一閃で斬ると止まる
 if(B.state==='play')for(const e of B.e){const w=windOf(e);if(!w)continue;const z=zOf(e),x=e.dx==null?sx(e.x,vY(e)):e.dx,y=(e.dy==null?sy(e.y,e.x):e.dy)-z*.45,r=Math.max(34,z*.58),q=clamp(w.l/w.T,0,1),bl=.5+.5*Math.sin(now*(q<.35?22:12));cx.fillStyle=`rgba(255,40,30,${.14+.16*bl})`;cx.beginPath();cx.arc(x,y,r,0,6.3);cx.fill();cx.lineWidth=9;cx.strokeStyle='rgba(20,4,10,.7)';cx.beginPath();cx.arc(x,y,r,0,6.3);cx.stroke();cx.lineWidth=q<.35?8:6;cx.strokeStyle='#ff3b30';cx.beginPath();cx.arc(x,y,r,-1.57,-1.57+6.28*q);cx.stroke();}
 cx.restore();
 // 危ないとき：画面のふちが赤くなる
 {const lo=B.state==='play'&&B.hb.hp<B.hb.max*.3,low=lo&&((B.dng||0)>.12||B.hbHit>0),q=Math.max((B.dng||0)*.55,low?.75:lo?.3:0)*(YU?.7:1)*(.72+.28*Math.sin(now*(low?9:6)));if(q>.02){const g=cx.createLinearGradient(0,H,0,H-150);g.addColorStop(0,`rgba(${YU?'255,100,120':'255,20,30'},${q})`);g.addColorStop(1,`rgba(${YU?'255,100,120':'255,20,30'},0)`);cx.fillStyle=g;cx.fillRect(0,H-150,W,150);if(low)for(const d of [0,1]){const g2=cx.createLinearGradient(d?W:0,0,d?W-46:46,0);g2.addColorStop(0,`rgba(${YU?'255,100,120':'255,20,30'},${q*.8})`);g2.addColorStop(1,`rgba(${YU?'255,100,120':'255,20,30'},0)`);cx.fillStyle=g2;cx.fillRect(d?W-46:0,0,46,H)}}}
 hudDraw(now)}
// 奥義：戦場が暗くなり、カイが左から飛び出して、敵の陣まで一気に斬りぬける
function cnDraw(f,p){const one=B.kai&&B.kai.t<B.kai.d+.3/* カイは、いつも1人。一閃のカイが出ている間は、奥義のカイの姿を描かない（光は同じ）。2人が重なって、仲間の顔をおおっていた（第18版） */,c=f.c||['#ffe45e','#ff8a1e'],x0=KAIX()+V.z*.7,x1=W+V.z*.6,A=.26,q=clamp((p-A)/.5,0,1),fd=clamp((1-p)/.22,0,1),X=x0+(x1-x0)*(1-Math.pow(1-q,2)),Y=V.gy-V.z*.6;
 cx.fillStyle=UG?`rgba(58,26,54,${.34*Math.min(1,p/.08)*fd})`:`rgba(6,3,18,${.62*Math.min(1,p/.08)*fd})`;cx.fillRect(0,V.top,W,H-V.top);
 if(p<A){const k=p/A;cx.lineCap='round';for(let i=0;i<16;i++){const a=i/16*6.28+p*5,r=V.z*(2.4-1.9*((k+i*.13)%1));cx.globalAlpha=k;cx.strokeStyle=i%2?c[0]:'#fff';cx.lineWidth=3;cx.beginPath();cx.moveTo(x0+Math.cos(a)*r,Y+Math.sin(a)*r);cx.lineTo(x0+Math.cos(a)*r*.78,Y+Math.sin(a)*r*.78);cx.stroke()}cx.lineCap='butt'}
 else{const h=V.z*1.5*(.75+.25*q),w=V.z*1.2;for(const [k,col,al] of [[1.25,c[1],.45],[1,c[0],.95],[.62,'#fff',1]]){cx.globalAlpha=al*fd;cx.fillStyle=col;cx.beginPath();cx.moveTo(X-w*.75,Y-h);cx.quadraticCurveTo(X+w*1.25*k,Y,X-w*.75,Y+h*.75);cx.quadraticCurveTo(X-w*(.35-.35*k),Y,X-w*.75,Y-h);cx.fill()}
  cx.globalAlpha=.5*fd;for(let i=0;i<9;i++){const y=V.gy-V.z*1.8*((i*.37+.09)%1);cx.fillStyle=i%2?c[0]:'#fff';cx.fillRect(x0,y,(X-x0)*(.35+.6*((i*.61)%1)),2.5)}}
 cx.globalAlpha=1;const i=im(p<A?'h4':'h3');if(!one&&i.complete&&i.naturalWidth){const z=V.z*(UG?(p<A?1.45+.35*p/A:1.6-.2*q)*(B.u.filter(u=>!u.dead).length>3?.8:1)/* 仲間が多い時は、ひと回り小さく。後ろの顔を見せる */:p<A?1.8+.6*p/A:2.2-.4*q),w=z*i.naturalWidth/i.naturalHeight,x=p<A?x0:Math.max(x0,X-V.z*.9);for(let g=p<A?0:2;g>=0;g--){cx.globalAlpha=(g?.3:1)*fd;cx.drawImage(i,x-g*V.z*.4-w/2,Y-z*.55,w,z)}}
 if(p>=A&&p<A+.09){cx.globalAlpha=(UG?.38:.65)*(1-(p-A)/.09);cx.fillStyle='#fff';cx.fillRect(0,0,W,H)}cx.globalAlpha=1}
// ===== 効き目の絵 =====
function brnDraw(now,fr){if(B.brn)for(const b of B.brn){if(b.at>now)continue;const n=7;for(let i=fr;i<n;i+=2){const q=i/(n-1),x=sx(0,b.a[1]+(b.a[3]-b.a[1])*q),y=sy(0,fr?UG?146:70:UG?-70:-40);cx.globalAlpha=clamp((b.t-B.t)*2,0,.9);flame(x,y+6,V.z*(.27+.07*Math.sin(now*9+i*2)),now+i)}cx.globalAlpha=1}}
// 主を倒した所（B.bdf）：目を回して、画面の中で横にたおれる。戦いの時計が止まっている間も動く
function bdDraw(){const f=B.bdf;if(!f)return;const p=f.t/f.d;if(p>=1){B.bdf=null;return}const i=f.tn?tim(f.im,f.tn):im(f.im);if(!i.complete||!nW(i))return;const S=V.cz||1,z=f.z,w=z*nW(i)/nH(i),q=clamp((p-.1)/.24,0,1),e=q*q*(3-2*q),bo=q>=1?Math.abs(Math.sin((p-.34)*22))*Math.max(0,.62-p)*40*S:0,X=clamp(sx(0,f.wy),z*.6,W-z*.6),Y=sy(f.wy,f.x);cx.save();cx.globalAlpha=p>.86?(1-p)/.14:1;cx.translate(X+(p<.1&&!calmV()?Math.sin(p*190)*7*S:0)-z*.35*e,Y-bo-w*.24*e+V.z*.3*e);cx.rotate(1.42*e);cx.scale(-1,1);cx.drawImage(i,-w/2,-z,w,z);cx.restore();
 if(p>.3&&p<.86)for(let k=0;k<3;k++){const a=f.t*4.4+k*2.1;txt('★',X+z*.42+Math.cos(a)*z*.2,Y-w*.62+V.z*.3+Math.sin(a)*z*.06,'#ffd23a',20*S)}}
function fxDraw(now,S){const WQ={fin:B.state==='win'&&B.finT>.2/* 「勝ちどき！」に、漫画の字を重ねない */,X:sx,Y:sy,Z:()=>V.z*V.cz,W,H,now,gy:UG?V.gy:null,top:V.top,ff:FF,bub:B.bubT>now-.1?B.bub:UG&&!B.al&&(B.gd||B.call)&&!haltNow()?V.top+Math.max(95,Math.min(150,(V.gy-V.z*1.5-V.top)*.42))+31:0/* 吹き出しが出る、その1コマめから、漫画の字を下げる */};for(const f of B.fx){if(f.k==='wz'){WZA.drawFx(cx,f,WQ);continue}const p=Math.max(0,f.t/f.d),x=sx(f.x||0,f.y||0),y=sy(f.y||0,f.x),s=S*V.cz;if(f.t<0&&f.k!=='die')continue;cx.globalAlpha=1;
  if(f.k==='die'){const i=f.tn?tim(f.im,f.tn):im(f.im);if(i.complete&&nW(i)){const z=f.z*(1-.35*p),w=z*nW(i)/nH(i);cx.save();cx.globalAlpha=1-p*p;cx.translate(x+f.vx*p,y-z*.4-150*p*S+90*p*p*S);cx.rotate(f.vx*.05*p);cx.scale(-1,1);cx.drawImage(i,-w/2,-z/2,w,z);cx.restore()}}
  else if(f.k==='slash'){cx.strokeStyle=f.c==='#ff6a6a'?'#ff8a7a':'#fff';cx.globalAlpha=1-p;cx.lineWidth=5*s;cx.beginPath();if(f.c==='#ff6a6a')cx.arc(x,y-6*s,30*s,.5+p,2.6+p);else cx.arc(x,y-34*s,34*s,-2.6+p,-.5+p);cx.stroke()}
  else if(f.k==='wave'||f.k==='push'){const ps=f.k==='push',dn=f.c||ps?-1:1,X=ps?sx(0,f.y+640*p):x,h=V.z*V.cz*(ps?1.5*(1-.4*p):.9),al=ps?1-p*p:1;cx.lineCap='round';for(let i=0;i<3;i++){cx.globalAlpha=al*[.95,.5,.24][i];cx.strokeStyle=f.c||ps?'#ff7a64':'#ffe98a';cx.lineWidth=(ps?14:8-i*2)*S;const xx=X-dn*i*11*S;cx.beginPath();for(let q=0;q<=1;q+=.1)cx.lineTo(xx+dn*Math.sin(q*Math.PI)*V.z*.3,V.gy+V.z*.12-q*h);cx.stroke()}cx.globalAlpha=1;cx.lineCap='butt'}
  else if(f.k==='sweep'){cx.strokeStyle='rgba(255,130,60,'+(1-p)+')';cx.lineWidth=16*S*(1-p)+2;cx.beginPath();cx.arc(x,y,(40+130*p)*S,.2,Math.PI-.2);cx.stroke();cx.lineWidth=5;cx.strokeStyle='rgba(255,255,255,'+(1-p)+')';cx.stroke()}
  else if(f.k==='roar'){cx.strokeStyle='rgba(255,90,90,'+(1-p)+')';cx.lineWidth=9;for(const d of [0,.18]){cx.beginPath();cx.arc(x,y-V.z*.5,W*.75*Math.max(0,p-d),0,6.3);cx.stroke()}}
  else if(f.k==='bolt'){cx.fillStyle='rgba(255,240,120,'+(.45*(1-p))+')';cx.fillRect(0,0,W,H)}
  else if(f.k==='heal'){cx.strokeStyle='rgba(120,255,140,'+(1-p)+')';cx.lineWidth=6;cx.beginPath();cx.arc(x,y-30*S,(40+80*p)*S,0,6.3);cx.stroke()}
  else if(f.k==='sun'){cx.fillStyle='rgba(255,150,40,'+(.4*(1-p))+')';cx.fillRect(0,0,W,H)}
  else if(f.k==='burst'){cx.fillStyle=f.c;cx.globalAlpha=1-p;for(const [vx,vy] of f.P){cx.beginPath();cx.arc(x+vx*p*.8*S,y-24*S+(vy*p+260*p*p)*.8*S,(5-3*p)*S+1,0,6.3);cx.fill()}}
  else if(f.k==='pop'){cx.strokeStyle=f.c;cx.globalAlpha=1-p;cx.lineWidth=3;cx.beginPath();cx.arc(x,y-20*S,(10+40*p)*S,0,6.3);cx.stroke()}
  else if(f.k==='gd'){const r=f.z*(.46+.16*p),cy=y-f.z*.42;cx.globalAlpha=1-p;cx.lineCap='round';for(const [w,c] of [[11,'rgba(60,150,255,.55)'],[5,'#dff3ff']]){cx.lineWidth=w*S+1;cx.strokeStyle=c;cx.beginPath();cx.arc(x,cy,r,-2.5,-.64);cx.stroke()}}
  else if(f.k==='foot'){const z=V.z*V.cz;cx.globalAlpha=1-p;cx.fillStyle=f.c;cx.beginPath();cx.ellipse(x,y+z*.04,z*(.3+.7*p),z*(.09+.16*p),0,0,6.3);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=4*(1-p)+1;cx.stroke()}
  else if(f.k==='cn')cnDraw(f,p)}
 cx.globalAlpha=1;
 // カイの一閃
 if(B.kai&&B.kai.t>=0){const k=B.kai,q=clamp(k.t/(k.d*.55),0,1),fd=k.t>k.d?Math.max(0,1-(k.t-k.d)/.3):1,ax=sx(0,k.y0),ay=hy(k.x0),bx=sx(0,k.y1),by=hy(k.x1),px=ax+(bx-ax)*q,py=ay+(by-ay)*q,an=Math.atan2(by-ay,bx-ax),L=Math.hypot(px-ax,py-ay),ln=Math.max(0,1-Math.max(0,k.t-k.d)/.24),wd=V.z*.3*(k.wd||1)*ln;
  if(wd>.5){cx.save();cx.translate(ax,ay);cx.rotate(an);for(const [w,c,al] of [[1.7,k.c,.35],[1,k.c,.95],[.45,'#fff',1]]){cx.globalAlpha=al*(k.sh?.7:1);cx.fillStyle=c;cx.beginPath();cx.moveTo(-10,0);cx.quadraticCurveTo(L*.55,-wd*w,L+24,0);cx.quadraticCurveTo(L*.55,wd*w*.55,-10,0);cx.fill()}cx.restore()}
  // カイ：走りぬけて、斬り終わりの構えで一拍
  const l=bx<ax,run=q<1,i=im(run?'h3':k.lv>2?'h4':'h0');if(i.complete&&i.naturalWidth){const z=V.z*(k.lv>2?1.4:1.18),w=z*i.naturalWidth/i.naturalHeight;for(let g=run?2:0;g>=0;g--){const gq=Math.max(0,q-g*.16);cx.save();cx.globalAlpha=(g?.28:fd)*(k.sh?.45:1);cx.translate(ax+(bx-ax)*gq,ay+(by-ay)*gq+(run?0:z*.1));if(l)cx.scale(-1,1);if(run)cx.rotate(clamp(Math.atan2(by-ay,Math.abs(bx-ax)),-1,1)*.7);cx.drawImage(i,-w/2,-z/2,w,z);cx.restore()}}
  // いっしょ斬り：神器の仲間も、すぐ後ろを走りぬけて斬る
  if(k.pt){const c=im(imK(k.pt)),q2=clamp((k.t-k.d*.1)/(k.d*.6),0,1);if(c&&c.complete&&c.naturalWidth){const z=V.z*.9,w=z*c.naturalWidth/c.naturalHeight,o=(l?1:-1)*V.z*.5;for(let g=q2<1?1:0;g>=0;g--){const gq=Math.max(0,q2-g*.2),x=ax+(bx-ax)*gq+o,y=ay+(by-ay)*gq;cx.save();cx.globalAlpha=(g?.3:fd);cx.translate(x,y);if(!g){cx.strokeStyle=k.pc;cx.lineWidth=4;cx.beginPath();cx.arc(0,0,z*.56,0,6.3);cx.stroke()}if(l)cx.scale(-1,1);cx.rotate(q2<1?.35:0);cx.drawImage(c,-w/2,-z/2,w,z);cx.restore()}}}cx.globalAlpha=1}
 if(B.tsp)for(const f of B.tsp)KY.dot(cx,f);
 /* 帯や吹き出し（下のはし bub）が出ている間は、字を、その下へ置く。前は、帯が字の上半分をかくしていた */{const NR=[],bub=UG&&B.bubT>now-.1?B.bub:0;for(const n of B.num.slice().sort((a,b)=>(b.big||0)-(a.big||0)||(bub&&a.big?String(b.v).length-String(a.v).length:0))){if(n.at>now)continue;cx.globalAlpha=clamp((1-n.t/.8)*(UG?3.4:1.6),0,1);const f=n.big?21:Math.round((Math.round(9*S+6)+(UG&&n.c==='#fff'?4:0))*(n.sz||1)*(n.sz&&n.t<.02?1+(.02-n.t)*2.4:1)),X=n.mid?W/2:sx(n.x,n.y);let Y=Math.max(V.top+26,hy(n.h==null?100:n.h)-Math.max(0,n.t)*34);if(UG){cx.font=`900 ${Math.round(f)}px ${FF}`;const w=Math.min(W-14,cx.measureText(n.v).width)/2+3,Q=clamp(X,w+4,W-w-4),up=n.n?f*1.35:f*(n.big?.95:.6),lo=bub?bub+up+2:0;if(lo&&(n.lo!=null||Y<lo))n.lo=n.lo==null?n.dy==null?lo:Y:n.lo+Math.max(0,lo-n.lo)*.4;if(n.lo!=null)Y=Math.max(Y,n.lo);/* まとめた数は「○体に」の分だけ背が高い。先に置いた字と重なるなら、その上へ */if(n.dx==null)n.dx=0;const cq=()=>clamp(Q+n.dx,w+4,W-w-4),hit=()=>NR.find(r=>Math.abs(r[0]-cq())<r[2]+w&&Y+n.dy+f*.4>r[1]&&Y+n.dy-up<r[3]);if(n.dy==null)n.dy=0;for(let i=0,r;i<6&&(r=hit());i++){/* 帯や吹き出しの下は1段だけ：同じ段の、空いている横へ寄せる。入らない時は、大きな字は次の段へ、傷の数字は出さない（顔と予兆をかくさない） */if(!bub||r[1]-f*.42-up>=bub){n.dy=r[1]-f*.42-Y;continue}const R=r[0]+r[2]+w+1,L=r[0]-r[2]-w-1;if(i<2&&R+w<=W-3)n.dx=R-Q;else if(i<2&&L-w>=3)n.dx=L-Q;else if(n.big)n.dy=r[3]+up+1-Y;else n.hid=1}if(n.hid||Y+n.dy-up<(n.big?V.top:Math.max(V.top,bub-1)))continue;Y+=n.dy;const C=cq();NR.push([C,Y-up,w,Y+f*.4]);txtIn(n.v,C,Y,n.c,f);if(n.n)txtIn(n.n+'体に',C,Y-f*.86,'#ffe45e',f*.55);continue}txtIn(n.v,X,Y,n.c,f);if(n.n)txtIn(n.n+'体に',X,Y-f*.86,'#ffe45e',f*.55)}}cx.globalAlpha=1;
 // なぞっている指のあと
 if(drag&&drag.p&&drag.p.length>1){const ok=B.sl>=1,l0=drag.p[drag.p.length-1],SL=(EYE=1,slLine(...inv(...drag.p[0]),...inv(...l0))),jn=ok&&!HV.notg&&Math.hypot((SL[3]-SL[1])*KU0,SL[2]-SL[0])>24?drag.su&&tgOk(drag.su)&&B.u.includes(drag.su)?drag.su:onLine(B.u.filter(tgOk),...SL,30).sort(nearA(SL[0],SL[1]))[0]:null,je=jn&&lineHit(...SL,34*Math.max((B.kz&&KZT[B.kz]||{}).wid||1,KZT[jn.k].wid||1))[0];EYE=0;if(jn){const X=sx(jn.x,wY(jn)+(jn.lg||0)),Y=hy(48)+sy(jn.y,jn.x)-V.gy,r=V.z*(.62+.05*Math.sin(now*18)),jc=KZT[jn.k].c;cx.lineWidth=je?6:2;cx.strokeStyle=jc;cx.beginPath();cx.arc(X,Y,r,0,6.3);cx.stroke();if(je){txtIn('いっしょに！',X,Y-r-6,jc,17);if(!drag.ju)snd('dep')}}drag.ju=je?jn:null;drag.je=je||null;/* 輪が出た仲間で、必ず決まる（指をはなすまでに仲間が動いても、見えたとおりになる） */cx.lineCap='round';cx.lineJoin='round';for(const [w,c] of [[18,ok?'rgba(255,228,94,.35)':'rgba(160,160,170,.3)'],[je?9:6,je?KZT[jn.k].c:ok?'#fff':'#aaa']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(drag.p[0][0],drag.p[0][1]);const l=drag.p[drag.p.length-1];cx.lineTo(l[0],l[1]);cx.stroke()}cx.lineCap='butt'}}
// ===== 画面の上：陣の体力（左カイ・右敵）と、道の全体（前線・味方の点・敵の点）=====
function hpHalf(b,en,now){const x0=en?W/2+3:4,w=W/2-7,h=17,y=4,f=clamp(b.hp/b.max,0,1);b.vf=b.vf==null?f:b.vf+(f-b.vf)*.06;const fw=q=>w*q,px=q=>en?x0+w-fw(q):x0;cx.fillStyle=YU?YU.ink:'rgba(0,0,0,.8)';cx.fillRect(x0-2,y-2,w+4,h+4);cx.fillStyle='#fff';const v=Math.max(f,b.vf);cx.fillRect(px(v),y,fw(v),h);const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,en?'#ff8a6a':f<.3?'#ffb03a':'#8fe0ff');g.addColorStop(1,en?'#c81e2a':f<.3?'#e0401a':'#2a7ad8');cx.fillStyle=g;cx.fillRect(px(f),y,fw(f),h);
 if(en&&!B.s.dojo){// 主・大将が出てくる所に、顔の印
  const M=[];if(B.s.bs!=null&&!B.bossOut)M.push([B.s.bt,bsIm(B.s)]);B.s.w.forEach((w2,i)=>{const o=wo(w2);if(o.at!=null&&B.wv[i].t0==null&&o.big)M.push([o.at,kbArt(B.s,o)||'e'+w2[1]])});if(!B.fur&&furyOK(B.s)){const q=capW();if(q)M.push([.5,'e'+q[1]])}
  for(const [q,k] of M){const mx=px(q),i=im(k);cx.fillStyle='#ffd85a';cx.fillRect(mx-1.5,y-2,3,h+4);cx.beginPath();cx.arc(mx,y+h/2+1,12+1.2*Math.sin(now*5),0,6.3);cx.fillStyle='#fff4e0';cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#e0301a';cx.stroke();if(i.complete&&i.naturalWidth)cx.drawImage(i,mx-10,y+h/2-9,20,20)}
  if(bsLock())lockI(px(BLK)+10,y+h/2,20)}
 txt(en&&B.s.dojo?Math.round(B.score||0).toLocaleString()+'点':(en?'敵の城 '+Math.ceil(f*100):'城 '+(f>0?hbTx(f):0)/* 自分の城は、戦果・星と同じ換算（hbTx）。前は切り上げで、49.7%が「50%」に見えていた（第16版） */)+'%',en?x0+w-5:x0+5,y+13.5,'#fff',en&&!B.s.dojo?fitF('敵の城 100%',w/2-20,13):13,en?'right':'left')}
// 道の全体：青＝カイが取っている所、赤＝敵が取っている所。大きい者は顔で出す
function mapDraw(now){const x0=8,w=W-16,y=29,h=20,mx=v=>x0+w*clamp((BASE_Y-v)/(BASE_Y-EBASE_Y),0,1),fl=B.fl==null?BASE_Y:B.fl,f=mx(fl),fv=B.fv||0;cx.fillStyle=YU?YU.ink:'rgba(0,0,0,.8)';cx.fillRect(x0-3,y-2,w+6,h+4);cx.fillStyle=YU?'#8cc8ff':'#1f5aa8';cx.fillRect(x0,y,f-x0,h);cx.fillStyle=YU?'#ffa0a8':'#8a1a28';cx.fillRect(f,y,x0+w-f,h);
 // 押している・押されている：矢じりが流れる
 if(B.state==='play'&&Math.abs(fv)>9){const r=fv<0,al=clamp((Math.abs(fv)-9)/22,0,1);cx.lineWidth=3;cx.lineCap='round';cx.strokeStyle='#fff';for(let i=0;i<3;i++){const q=(now*1.6+i/3)%1,x=f+(r?1:-1)*(4+q*34);cx.globalAlpha=al*Math.sin(Math.PI*q);cx.beginPath();cx.moveTo(x-(r?5:-5),y+4);cx.lineTo(x,y+h/2);cx.lineTo(x-(r?5:-5),y+h-4);cx.stroke()}cx.globalAlpha=1;cx.lineCap='butt'}
 cx.fillStyle='#fff';cx.fillRect(f-1.5,y-2,3,h+4);
 // いま画面に見えている所
 {const a=clamp(x0+w*(BASE_Y-inv(0,0)[1])/(BASE_Y-EBASE_Y),x0,x0+w),b=clamp(x0+w*(BASE_Y-inv(W,0)[1])/(BASE_Y-EBASE_Y),x0,x0+w);if(b-a<w-8){cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=1.5;cx.strokeRect(a,y-1,b-a,h+2)}}
 for(const [L,c,d] of [[B.u,'#1a5ad0',0],[B.e,'#d01a2a',1]])for(const a of L){if(a.dead||a.boss||a.mid)continue;cx.fillStyle='#fff';cx.beginPath();cx.arc(mx(a.y),y+h/2+((a.hx||0)/100)*5,4.4,0,6.3);cx.fill();cx.fillStyle=c;cx.beginPath();cx.arc(mx(a.y),y+h/2+((a.hx||0)/100)*5,3.2,0,6.3);cx.fill()}
 for(const a of B.e)if(!a.dead&&(a.boss||a.mid)){const x=mx(a.y),i=im(a.im);cx.beginPath();cx.arc(x,y+h/2,12,0,6.3);cx.fillStyle='#fff4e0';cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#e0301a';cx.stroke();if(i.complete&&nW(i))cx.drawImage(i,x-10,y+h/2-10,20,20)}}
// 次の波：右上の輪がひと回りすると、敵がまとまって来る。中の顔が、先頭に立つ敵
function nextWv(){const s=B.s;if(s.dojo)return null;let r=null;s.w.forEach((w,i)=>{if((w[4]==='rush'||wo(w).big&&wo(w).at==null)&&B.t<w[0]&&(!r||w[0]<r.at))r={at:w[0],T:Math.min(w[0],20),i:w[1],im:wo(w).big&&kbArt(s,wo(w))||'e'+w[1]}});if(r)return {l:r.at-B.t,T:r.T,im:r.im};
 if(!wavy(s))return null;const p=B.t%WVP,w=capW()||s.w[0];return p<WVA?{l:WVA-p,T:WVA,im:'e'+w[1]}:{l:0,T:1,im:'e'+w[1]}}
function wvDraw(now){const n=nextWv();if(!n)return;const r=20,x=W-r-7,y=V.top+r+4,q=n.l>0?1-clamp(n.l/n.T,0,1):1,hot=n.l<=0,near=n.l>0&&n.l<4;cx.fillStyle=hot?'#ff5a4a':YU?'rgba(90,58,46,.75)':'rgba(10,6,20,.8)';cx.beginPath();cx.arc(x,y,r+(hot||near?2*Math.sin(now*12):0),0,6.3);cx.fill();cx.lineWidth=5;cx.strokeStyle='rgba(255,255,255,.35)';cx.beginPath();cx.arc(x,y,r-3,0,6.3);cx.stroke();cx.strokeStyle=near||hot?'#ffe45e':'#ff8a5a';cx.beginPath();cx.arc(x,y,r-3,-1.57,-1.57+6.28*q);cx.stroke();const i=im(n.im);if(i.complete&&nW(i))cx.drawImage(i,x-13,y-13,26,26);txt(hot?'波！':Math.ceil(n.l)+'',x,y+r+13,hot||near?'#ffe45e':'#fff',14)}
function hudDraw(now){const play=B.state==='play';cx.fillStyle=BAR(.9);cx.fillRect(0,0,W,54);hpHalf(B.hb,0,now);hpHalf(B.eb,1,now);mapDraw(now);
 if(SHI&&B.gm){const b=SHI.bar();if(b){const h=27,y=54;cx.fillStyle=b.bad?'rgba(90,16,20,.9)':'rgba(12,8,24,.86)';cx.fillRect(0,y,W,h);if(b.p!=null){cx.fillStyle=b.bad?'rgba(255,90,70,.45)':'rgba(120,190,255,.35)';cx.fillRect(0,y,W*clamp(b.p,0,1),h)}cx.fillStyle=b.c;cx.beginPath();cx.arc(17,y+h/2,11,0,6.3);cx.fill();cx.fillStyle='#1a1026';cx.font='900 14px '+FF;cx.textAlign='center';cx.fillText(b.kj,17,y+h/2+5);const t=b.t+(b.s!=null?'　'+b.s+'秒':'');txt(t,34,y+h/2+5,'#fff',fitF(t,W-46,14),'left')}}
 if(play)wvDraw(now);if(B.grd){cx.save();lockI(gateX(1),V.gy-V.z*.7,V.z*.45);cx.restore()}
 {const l=B.s.dojo?DOJO_T-B.t:B.s.rule&&B.s.rule.tl?B.s.rule.tl+(B.tlx||0)-B.t:null;if(l!=null&&play)txt(Math.max(0,Math.ceil(l))+'',W/2,V.top+24,l<=15?'#ff6a6a':'#fff',24)}
 // はじめて一閃を使うまで、指の動きを見せる／はじめて大技が来たら、止め方を見せる
 if(play){const hw=haltNow(),gd=B.gd&&B.gd.tr||!B.gd&&!hw&&izA(),e=hw||(gd&&!drag?gd[1]:null);if(e&&!e.dead){const X=clamp(sx(0,vY(e)),W*.3,W-60),y=sy(e.y,UG?e.x:0)-zOf(e)*.45,xs=!hw&&gd[0]?Math.max(24,Math.min(X-V.z*.9,sx(0,vY(gd[0]))-V.z*.25)):X-V.z*1.1,xe=Math.min(W-22,X+V.z*(hw?.8:.45)),q=clamp((now*.8)%1.25,0,1),x=xs+(xe-xs)*q;if(hw){cx.fillStyle='rgba(6,2,12,.5)';cx.fillRect(0,V.top,W,Math.max(0,y-zOf(e)*.75-V.top));cx.fillRect(0,y+zOf(e)*.6,W,H)}cx.lineCap='round';if(!hw){cx.strokeStyle='rgba(122,72,46,.45)';cx.lineWidth=4;cx.setLineDash([9,10]);cx.beginPath();cx.moveTo(xs,y);cx.lineTo(xe,y);cx.stroke();cx.setLineDash([]);cx.fillStyle='rgba(122,72,46,.7)';cx.beginPath();cx.moveTo(xe+13,y);cx.lineTo(xe-5,y-11);cx.lineTo(xe-5,y+11);cx.fill()}cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=10;cx.beginPath();cx.moveTo(xs,y);cx.lineTo(x,y);cx.stroke();cx.lineCap='butt';cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,16,0,6.3);cx.fill();cx.strokeStyle='#ff6a3a';cx.lineWidth=4;cx.stroke();if(hw)txt('斬って止めろ！',W/2,Math.max(V.top+40,y-zOf(e)*.75-14),'#ffe45e',fitF('斬って止めろ！',W-40,28))}}
 // 短い知らせ：上の空いた所に、いつも1つだけ（手ほどきがある間は、手ほどきだけ）。仲間の話なら、その子の顔をつける
 {const c=haltNow()||B.al?null:B.gd||B.call;if(c&&play){const t=c.t,ic=c.k&&im(imK(c.k)),has=!!(ic&&ic.complete&&nW(ic)),f0=B.gd?21:t.length<=6?27:18,ih=B.gd?54:42,iw=has?ih*nW(ic)/nH(ic)+6:0,f=fitF(t,W-44-iw,f0);cx.font=`900 ${f}px ${FF}`;const tw=cx.measureText(t).width,w=tw+iw+30,h=B.gd?62:Math.max(38,has?50:0),x=(W-w)/2,y=V.top+Math.max(64+h/2,Math.min(150,(V.gy-V.z*1.5-V.top)*.42)),bl=c.b||c.it?.5+.5*Math.sin(now*6):0;B.bub=y+h/2;B.bubT=now;
  cx.beginPath();cx.roundRect?cx.roundRect(x,y-h/2,w,h,h*.32):cx.rect(x,y-h/2,w,h);cx.fillStyle=YU?'rgba(255,251,240,.96)':'rgba(24,10,34,.9)';cx.fill();cx.lineWidth=3;cx.strokeStyle=c.b||c.tr||c.it?`rgba(232,96,40,${.65+.35*bl})`:YU?'rgba(122,82,66,.55)':'rgba(255,228,94,.5)';cx.stroke();
  if(has)cx.drawImage(ic,x+12,y-ih/2,iw-6,ih);cx.fillStyle=YU?'#5a3420':'#ffe45e';cx.textAlign='left';cx.fillText(t,x+15+iw,y+f*.36);
  if(c.it){cx.fillStyle='#e86028';cx.beginPath();const ay=y+h/2+9+4*bl;cx.moveTo(W/2-11,ay);cx.lineTo(W/2+11,ay);cx.lineTo(W/2,ay+13);cx.fill()}}}
 // 大きな警報（大群・波・主）
 if(B.al){const a=B.al,p=1-a.d/a.T,q=p<.12?p/.12:p>.88?(1-p)/.12:1,h=(a.big?88:44)*q,y=V.top+(a.win?88:a.big?Math.max(102,(H-V.top)*.32):84);if(h>4){B.bub=y+h/2+6;B.bubT=now;cx.fillStyle=a.c||(YU?'rgba(226,92,92,.95)':'rgba(120,6,16,.9)');cx.globalAlpha=.92;cx.fillRect(0,y-h/2,W,h);cx.globalAlpha=1;for(const d of [-1,1]){cx.save();cx.beginPath();cx.rect(0,y+d*h/2-4,W,8);cx.clip();cx.fillStyle=YU?'#fff2dc':'#120608';cx.fillRect(0,y+d*h/2-4,W,8);cx.fillStyle=YU?'#ff9a7a':'#ffc83a';for(let i=-2;i<W/20+2;i++){const x=i*20+((now*60*d)%20);cx.beginPath();cx.moveTo(x,y+d*h/2+4);cx.lineTo(x+10,y+d*h/2-4);cx.lineTo(x+20,y+d*h/2-4);cx.lineTo(x+10,y+d*h/2+4);cx.fill()}cx.restore()}if(q>.7){const sb=a.big&&a.s,f=fitF(a.t,W-40,a.big?34:24)*(p<.2?1+(.2-p)*2:1);txt(a.t,W/2,y+(sb?1:f*.36),'#fff',f);if(sb)txt(a.s,W/2,y+24,'#ffe0a0',fitF(a.s,W-30,15))}}}
 cutDraw(now);
 if(B.state==='win'&&B.finT>.35){const p=clamp((B.finT-.35)/.25,0,1);const bu=backUp()>0;if(bu&&!calmV()){const q=B.finT-.35;for(let i=0;i<34;i++){const v=.55+(i*.377)%1*.5,t=q-(i%7)*.03;if(t<0)continue;const x=W*((i*.618)%1)+Math.sin(t*3+i)*16,y=V.top-20+t*v*H*.52;cx.save();cx.translate(x,y);cx.rotate(t*(i%2?5:-4)+i);cx.fillStyle=['#ff8a4a','#ffd23a','#7fd0ff','#8fe08a','#ff9ac0'][i%5];cx.scale(1,Math.cos(t*7+i));cx.fillRect(-6,-4,12,8);cx.restore()}}txt(B.s.dojo?'それまで！':bu?'大逆転！':'勝ちどき！',W/2,V.top+(H-V.top)*(UG?.27:.42),'#ffe45e',Math.min(W*(bu?.18:.15),bu?78:64)*(bu?1.3-.3*p:2-p));if(B.finT<.55){cx.fillStyle='rgba(255,255,255,.4)';cx.fillRect(0,0,W,H)}}
 if(B.state==='lose'){cx.fillStyle=`rgba(20,0,6,${clamp((B.finT||0)*.7,0,.6)})`;cx.fillRect(0,0,W,H);txt(B.quit?'退却…':B.hb.hp>0?'時間切れ…':'城が落ちた…',W/2,V.top+(H-V.top)*.45,'#ff9a9a',Math.min(W*.1,44))}}
function offerRevive(){const s=mainS(),B0=B;const box=$('#grev');box.hidden=false;box.innerHTML=`<p><b>城が落ちる！</b></p><p>福玉50で立て直す？<br>城まんたん・雑魚ぜんぶふっとばし・だんごと奥義まんたん${B.s.rule&&B.s.rule.tl?'・時間+30秒':''}（1戦に1回）</p><p class="gsub">${fkA(50)}</p><div class="gbar"><button id="grevN">あきらめる</button><button id="grevY" class="gbig" ${(s.gy||0)<50?'disabled':''}>立て直す<small>福玉 50</small></button></div>`;
 $('#grevN').onclick=()=>{box.hidden=true;B.pause=0;B.state='lose';B.hb.hp=0};$('#grevY').onclick=()=>{if(B!==B0||!B||B.state!=='play'||B.revived){box.hidden=true;return}if(!addFuku(-50,'合戦で立て直す'))return;box.hidden=true;B.revived=1;B.tlx=30;B.hb.hp=B.hb.max;B.inv=6;for(const st of B.wv)st.next=Math.max(st.next,10);B.money=Math.max(B.money,wCap(B.w));B.cn=B.cnMax;for(const e of B.e)if(!e.dead){e.y=Math.min(e.y,e.boss?ESP+260:ESP+120+Math.random()*300);e.stun=Math.max(e.stun||0,3);e.frz=0;if(!e.boss){const P=[];for(let i=0;i<10;i++){const a2=Math.random()*6.28,v=80+Math.random()*160;P.push([Math.cos(a2)*v,Math.sin(a2)*v-120])}B.fx.push({k:'burst',x:e.x,y:e.y,t:0,d:.6,P,c:'#ffd85a'});e.dead=1}}B.call={t:'立て直した！',d:2.2};B.pause=0;top()}}
// 強い仲間の登場：斜めの帯に大きく
function cutDraw(now){const c=B.cut;if(!c||B.state!=='play')return;const p=c.t/c.d,q=p<.16?p/.16:p>.8?(1-p)/.2:1,gt=UG?V.gy-V.z*1.5-V.top:0,h=(UG?clamp(gt*.72,118,H*.27):H*.3)*q,y=UG?V.top+Math.max(gt*.56,h*.5+30):H*.43,d=U[c.k],ub=d.ga==='ub'||d.c>=1500;if(h<3)return;cx.save();cx.globalAlpha=Math.min(1,q*1.4);cx.fillStyle=UG?'rgba(58,26,54,'+.2*q+')':'rgba(4,2,12,'+.5*q+')';cx.fillRect(0,0,W,H);cx.translate(W/2,y);cx.rotate(-.09);const g=cx.createLinearGradient(-W/2,0,W/2,0);const C=ub?['#5a1a8a','#d0384a','#ffb02a']:['#123a7a','#2f7de0','#8fe0ff'];C.forEach((k,i)=>g.addColorStop(i/2,k));cx.fillStyle=g;cx.fillRect(-W*.7,-h/2,W*1.4,h);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=3;for(let i=0;i<12;i++){const yy=-h/2+h*((i*.37)%1),x0=((i*97+now*900)%(W*1.6))-W*.8;cx.beginPath();cx.moveTo(x0,yy);cx.lineTo(x0+W*.3,yy);cx.stroke()}cx.fillStyle='#fff';cx.fillRect(-W*.7,-h/2-3,W*1.4,3);cx.fillRect(-W*.7,h/2,W*1.4,3);const i=im(imK(c.k));if(i.complete&&nW(i)){const z=(UG?h*1.22:H*.36)*(1+.12*(1-q)),w=z*nW(i)/nH(i);cx.drawImage(i,-W*.27-w/2+(1-Math.min(1,p/.16))*-W*.6+p*16,-z*.56,w,z)}txt(nmS(c.k),W*.2,-2,'#fff',fitF(nmS(c.k),W*.52,30));const m=(d.n.match(/「(.*?)」/)||[])[1];if(m)txt('「'+m+'」',W*.2,-34,'#ffe9a0',fitF(m,W*.46,15));if(d.say)txt(d.say,W*.2,27,'#ffe45e',fitF(d.say,W*.52,15));cx.restore()}
const imK=k=>iconOf(k).replace(/^.*\//,'').replace('.webp','');
// 役割の順（壁→斬り手→遠く→助っ人→大物）、同じ役割の中は安い順
const byRol=T=>T.slice().sort((a,b)=>ROLK.indexOf(rolOf(a))-ROLK.indexOf(rolOf(b))||U[a].c-U[b].c);
/* まだ呼べない子を押した時：そのわけを、1つだけ、ボタンの上に短く。
   ①この合戦では出せない（決まり）②また呼べるまでの秒 ③だんごが足りない（かまどを上げれば届く／もう上げられないので、敵を倒した分で届かせる）④場がいっぱい */
const wTop=()=>wCap(Math.min(8,(B.s.rule||{}).wmax||8));
function whyT(k){const r=B.s.rule||{},m=Math.floor(B.money),c=cst(k),cd=B.cd[k],n=c-m,cp=wCap(B.w);
 if(!ruleOk(r,k))return r.nowall&&WALLS.includes(k)?'この合戦では、壁を出せない':r.maxc&&U[k].c>r.maxc?`この合戦は、だんご${r.maxc}までの仲間だけ`:r.minc&&U[k].c<r.minc?`この合戦は、だんご${r.minc}からの仲間だけ`:'この合戦では、出せない';
 if(cd>0)return `あと${Math.ceil(cd)}秒で、また呼べる`;
 if(n>0)return c<=cp?`だんごが、あと${n}`:c<=wTop()?`かまどを上げよう（いまは${cp}まで）`:c>wTop()*1.5?`この合戦では、だんごが足りない（${Math.round(wTop()*1.5)}まで）`:cp<wTop()?`かまどを上げて、敵を倒した分もためよう`:`かまどは、ここまで。敵を倒して、あと${n}`;
 return r.ucap&&B.u.filter(u=>!u.bone&&!u.shadow).length>=r.ucap?`場に出せるのは、${r.ucap}体まで`:'いまは、場がいっぱい'}
const whyHide=()=>{const e=$('#gwhy');if(e)e.hidden=true};
function whyNo(b){if(!B||B.state!=='play'||B.pause)return;const t=whyT(b.dataset.k);let e=$('#gwhy');if(!e){e=document.createElement('i');e.id='gwhy';$('#gbt').appendChild(e)}e.textContent=t;e.hidden=false;const r=b.getBoundingClientRect(),w=e.offsetWidth;e.style.left=clamp(r.left+r.width/2-w/2,4,innerWidth-w-4)+'px';e.style.top=(r.top-e.offsetHeight-4)+'px';clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,1500)}
// だんごの帯：いまの量と、自然にたまる上限。あといくらで出せるかは、ボタンの色が下から上がって分かる
function moneyB(m){const e=$('#gmoney'),f=e.firstChild,cp=wCap(B.w);if(!f||!f.children)return;f.children[0].style.width=clamp(m/cp*100,0,100)+'%';if(f._m!==m||f._c!==cp){f._m=m;f._c=cp;f.children[1].innerHTML=m>cp?m:`${m}<small>/${cp}</small>`}e.className=B.rush>0?'rush':m>=wCap(B.w)?'rd':''}
const nmS=k=>U[k].n.replace(/「.*$/,'');
function hudB(){if(!B)return;const m=Math.floor(B.money);moneyB(m);const c=wCost(B.w);const wb=$('#gwal');const mxw=c==null||!!(B.s.rule&&B.s.rule.wmax&&B.w>=B.s.rule.wmax),wk=mxw?'x':B.w+'.'+c;if(wb._k!==wk){wb._k=wk;/* 何個使って、どれだけ速くなるか */wb.innerHTML=`<span>かまど</span>${mxw?'<small>最大</small>':`<small class="wc">${c}</small><em>速さ＋${Math.round((wRate(B.w+1)/wRate(B.w)-1)*100)}%</em>`}`}wb.disabled=mxw||B.money<c;
 const cn=$('#gcn');cn.style.setProperty('--p',(B.cn/B.cnMax*100).toFixed(0)+'%');const nocn=!!(B.s.rule&&B.s.rule.nocn);cn.disabled=nocn||B.cn<B.cnMax;cn.classList.toggle('ready',!nocn&&B.cn>=B.cnMax);{const t=nocn?'奥義なし':SHI&&SHI.cnName()||'奥義',v=t.replace(/ /g,'').length;if(cn.dataset.t!==t){cn.dataset.t=t;cn.innerHTML=`<img src="${ap('h4')}" alt=""><span>${t.replace(/ /g,'<br>')}</span>`;cn.classList.toggle('sm',v===4);cn.classList.toggle('xs',v>4);cn.classList.toggle('x3',t.split(' ').length>2)}}
 const eps=new Set(B.e.filter(e=>!e.dead&&e.pr).map(e=>e.pr)),tk=B.auto?null:B.gd?B.gd.b:B.lk,tp=tk&&tk!=='wal'?document.querySelector('#gunits [data-k="'+tk+'"]'):null;$('#gwal').classList.toggle('tap1',tk==='wal');cn.classList.toggle('tap1',tk==='cn');{const q=!!haltNow()&&B.state==='play';if(B.hlt!==q){B.hlt=q;$('#gpanel').classList.toggle('tdk',q)}}{/* 押すボタンの真上の▼。場所は、ボタンが変わった時だけ測る */const P=$('#gptr'),tg=B.state!=='play'?null:tk==='wal'?$('#gwal'):tk==='cn'?cn:tp;if(B.ptg!==tg){B.ptg=tg;P.hidden=!tg;if(tg){const r=tg.getBoundingClientRect(),q=$('#gbt').getBoundingClientRect();P.style.left=r.left-q.left+(tg===tp?20:r.width/2)+'px'/* 仲間のボタンの時は左へ寄せて、だんごの数をかくさない */;P.style.top=r.top-q.top+(tg===tp?15:0)+'px'/* 先がボタンの中に入る高さ。だんごの絵にもかけない */}}}document.querySelectorAll('#gunits [data-k]').forEach(b=>{const k=b.dataset.k,cd=B.cd[k];{const hp=B.kn&&(U[k].st||[]).find(p=>eps.has(p));let t=b.querySelector('.ghot');if(hp&&!t){t=document.createElement('i');t.className='ghot';b.appendChild(t)}if(t){t.hidden=!hp;if(hp){t.textContent='◎'+PRN[hp];t.style.background=PRC[hp]}}b.classList.toggle('hot',!!hp)}b.classList.toggle('tap1',b===tp||!!(tp&&B.gd&&B.gd.b2===k));if(b._c!==cst(k)){b._c=cst(k);b.querySelector('b').lastChild.textContent=b._c;b.classList.toggle('chp',b._c<U[k].c)}b.style.setProperty('--cd',(cd/(U[k].cd)*100).toFixed(0)+'%');{const q=cd>.6?Math.ceil(cd)+'秒':'';if(b._q!==q){b._q=q;b.querySelector('.cdn').textContent=q}}b.style.setProperty('--m',cd>0?'0%':clamp(m/cst(k)*100,0,100).toFixed(0)+'%');{const ok=canDep(k);b.classList.toggle('no',!ok);b.classList.toggle('wt',!ok&&cd>0&&B.money>=cst(k));b.classList.toggle('go',ok&&rolOf(k)==='big');b.classList.toggle('wl',ok&&B.t-(B.nkT||-9)<2.5&&rolOf(k)==='wall')}})}
function loop(ts){raf=requestAnimationFrame(loop);if(BGM)bgmTick();const rd=clamp((ts-(last||ts))/1000,0,.05);last=ts;if(!B)return;if(!B.pause)viewTick(rd);
 if(B.state==='play'&&!B.pause){if(B.stopT>0)B.stopT-=rd;else{const dt=rd*slowK();if(B.auto)bot(dt*(G.x2?2:1));step(dt);if(G.x2&&B.state==='play'&&!B.pause)step(dt)}if(B.cnFlash>0)B.cnFlash-=rd}
 else if(B.state!=='play'){if(!B.end){B.end=1;for(const u of B.u){u.stun=0;u.frz=0;u.fl=0}ending()}fxTick(rd*(B.finT<.5?.4:1))}
 draw();hudB();if(B.state!=='play'&&!B.shown){B.shown=1;const B0=B;setTimeout(()=>{if(B===B0)result()},B.state==='win'?1700:1300)}}
// 決着のとき：敵がみんなふっとび、門がくずれる
function ending(){B.al=null;B.call=null;B.call=null;if(B.state==='win'){B.shake=18;snd('boom');for(const e of B.e)if(!e.dead)B.fx.push({k:'die',im:e.im,tn:e.tint,z:zOf(e),x:e.x,y:vY(e),vx:70+R()*150,t:0,d:.9});B.e=[]}else{B.shake=16;snd('boom')}}
// ===== 画面のつくり =====
const ART2=window.ART2||{},na=k=>isTF(k)&&ART2['t_'+k]?'t_'+k:YU&&ART2['v_'+k]&&G&&(isTF(k)||G.evo&&G.evo[k]&&canEvo(k))?'v_'+k:ART2['n_'+k]?'n_'+k:null;
function iconOf(k){const d=U[k];if(na(k))return ap(na(k));if(G&&G.evo&&G.evo[k]&&canEvo(k))return 'art/s'+window.J[d.j].si+'.webp';return 'art/'+(d.im||('i'+window.J[d.j].i))+'.webp'}
let PGT=0;const pgLk=ms=>{document.body.classList.add('pgl');clearTimeout(PGT);PGT=setTimeout(()=>document.body.classList.remove('pgl'),ms)};
function pg(id){const was=document.querySelector('.gpg:not([hidden])');if(was&&was.id!==id)pgLk(id==='gres'?550:320);/* 押した指の2回目が、次の画面のボタンに通らない */if(was&&was.id!==id&&id!=='ghome')setTimeout(()=>{const e=document.getElementById(id);if(e)e.scrollTop=0},0);if(typeof revT!=="undefined")revT++;document.querySelectorAll('.gpg').forEach(p=>p.hidden=p.id!==id);document.body.classList.toggle('kt',id==='gbt'&&!!(B&&B.gm));document.body.classList.toggle('bt',id==='gbt');if(id!=='ghome')$('#gdaily').hidden=true;top()}
const endOpen=()=>{if(!G.djo&&(G.clr['6-4']||G.tw||G.dj&&G.dj.best))G.djo=1;return !!G.djo};
const log=(k,v)=>{if(!G)return;const L=G.plog=G.plog||[];L.push([Math.round(Date.now()/1000),k,v]);if(L.length>250)L.splice(0,L.length-250)};
function top(){kiTick();gSave();const s=mainS();$('#gki').textContent=G.ki+'/'+KIMAX();$('#ggy').textContent=s.gy||0;$('#gxp').textContent=G.xp;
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
 {const td=new Date().getDay(),all=ST.filter(s=>s.daily===td),mxd=all.reduce((a,s,i)=>G.clr[s.id]?i:a,-1),dl=all.filter((s,i)=>i===mxd||i===mxd+1);if(G.clr['1-4'])dy+=`<h3>今日の修行<small>${DAYN[td]}曜日・1日3回まで</small></h3><div class="gst">`+dl.map(s=>{const i=ST.indexOf(s),n=G.dtry[s.id]||0,d=DLY[s.daily];return `<button data-s="${i}" ${n>=3?'disabled':''}><b>${s.n}</b><em>経験${Math.round(d.xp*(1+s.dq)*xpF())}${d.st?'　進化石':''}　のこり${3-n}回</em></button>`}).join('')+'</div>'}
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
function drops(s){let n;if(s.tower)n=2+(R()<.5?1:0);else if(s.daily!=null){const o=DLY[s.daily].st;n=o?o+2*s.dq:0}else n=1+(R()<.5?1:0)+(s.bs!=null?2:0);G.st+=n;return n}
// 奇譚の編成は、物語の編成とは別に持つ（並べた順に、冠2は5体・冠3は4体まで出られる）
const teamKey=s=>s.kt?'kteam':'team',teamOf=s=>{if(!s.kt)return G.team;const O=owned(),t=G.kteam&&G.kteam.length?G.kteam:G.team.slice(0,6);/* 見るだけでは、書かない（決めた時と、加えた時に teamSet・joinT が書く） */return t.filter(k=>O[k])};
const fieldTeam=s=>{if(!s.kt)return G.team;const z=ktRest(s);return teamOf(s).filter(k=>ruleOk(s.rule,k)&&!z[k]).slice(0,s.tm)};
const prs0=s=>[...new Set(s.w.map(wPr).filter(Boolean))];
// 大風の地図だけ：仲間が軽いか重いか（軽いと飛ばされる）
const wtOf=(s,k)=>s&&s.gm&&s.gm.k==='kaze'?(U[k].c<300&&!(U[k].ab&&U[k].ab.nokb)?'軽':'重'):'';
let PMORE=0;
// 役割の内わけ（壁2・斬り手3…）。0の役割はうすく出す
const rolN=T=>{const n={};for(const k of T)n[rolOf(k)]=(n[rolOf(k)]||0)+1;return n},rolChips=T=>{const n=rolN(T);return ROLK.map(r=>`<span class="${n[r]?'':'z'}" style="--r:${ROL[r].c}">${ROL[r].n} ${n[r]||0}</span>`).join('')};
// 足りない役割は1つだけ知らせる（持っている仲間で直せるときだけ）
const rolMiss=(T,s,O)=>{const n=rolN(T),r=s&&s.rule||{},z=s?ktRest(s):{},can=q=>Object.keys(U).some(k=>O[k]&&rolOf(k)===q&&ruleOk(r,k)&&!z[k]&&!T.includes(k));if(!n.wall&&can('wall'))return '「壁」がいない。前で受けとめる子を入れよう';if(!n.big&&can('big'))return '「大物」がいない。ためて出す強い子を入れよう';if(!n.atk&&!n.far&&(can('atk')||can('far')))return '「斬り手」がいない。敵をたおす子を入れよう';return ''};
function prep(sid){if(sid===DOJO)dojoSet();if(ST[sid].od)odSet();const s=ST[sid];if(PFN)PF={sid,k:PFN};/* 仲間がまだ少ないのに、手に入れた神器の子が控えのままなら、案内する（加えるかどうかは、本人が決める） */if((!PF||PF.sid!==sid)&&!s.kt&&G.team.length<4){const O=owned(),b=Object.keys(U).find(k=>U[k].j&&O[k]&&!G.team.includes(k)&&ruleOk(s.rule,k));if(b)PF={sid,k:b}}if(!G.prs){G.prs=1;gSave()}/* 準備に入った印。本編の「はじめての紹介」は、もう出さない */pg('gprep');const T=teamOf(s),FT=fieldTeam(s),prs=[...new Set(s.w.map(wPr).filter(Boolean))],hards=new Set(prs0(s).filter(p=>s.w.filter(w=>wPr(w)===p).every(w=>wo(w).hard))),some=new Set(s.w.filter(w=>wo(w).hard).map(wPr)),fl=s.w.some(wFly);
 const O=owned(),tips=prs.map(p=>{const have=Object.keys(U).filter(k=>(U[k].st||[]).includes(p)&&O[k]&&ruleOk(s.rule,k)&&!ktRest(s)[k]).sort((a,b)=>FT.includes(b)-FT.includes(a)||effL(b,O)-effL(a,O)).slice(0,7);return `<div class="gtipr"><b style="background:${PRC[p]}">${hards.has(p)?'極':''}${PRN[p]}</b><small>${hards.has(p)?'強い仲間でないと、ほとんど効かない':some.has(p)?'「極」の敵もいる。強い仲間を出そう':PRT[p]}</small><span>${have.map(k=>`<img src="${iconOf(k)}" class="${FT.includes(k)?'in':''}">`).join('')||'<em>強い仲間がまだいない</em>'}</span></div>`}).join('')+(fl&&!prs.includes('hi')?`<div class="gtipr"><b style="background:${PRC.hi}">空</b><small>近くを斬る仲間は届かない</small></div>`:'');
 const seen=new Set(),foes=s.w.filter(w=>{const id=w[1]+wPr(w)+(wo(w).big?'b':'')+(wo(w).hard?'h':'');if(seen.has(id))return false;seen.add(id);return true}).sort((a,b)=>!!wo(b).big-!!wo(a).big);
 const cap=ktCap(s),my=FT.length?Math.round(FT.reduce((a,k)=>a+Math.min(cap,effL(k,O)),0)/FT.length):0,me=meyasu(s);
 const fIm=w=>`<img src="${ap(wo(w).big&&kbArt(s,wo(w))||'e'+w[1])}"${skOf(s,w[1])&&!wo(w).n&&wo(w).pr==null?` data-sk="e${w[1]}|${skOf(s,w[1])[1]}"`:''} alt="">`,fNm=w=>skOf(s,w[1])&&!wo(w).n?(wo(w).pr&&wo(w).pr!==EV()[w[1]].pr?PRX[wo(w).pr]:'')+skOf(s,w[1])[0]:wName(w);
 // 上の絵：どこで、だれと戦うか
 $('#gprepT').innerHTML=`<div class="phd" style="background-image:linear-gradient(${SHD}.15),${SHD}.55) 75%,${YU?'#fff4e4':'#0b0811'}),url(${ap('g'+(s.a))})"><small>${s.kt?(s.od?'お題':'奇譚　'+KT[s.mi].n+(s.cr?'　冠'+(s.cr+1):'')):s.tower?'雲のはしご':s.dojo?'腕比べ大会':window.A[s.a].n}</small><h2>${/^[\d真]/.test(s.id)&&!s.kt?`<i>${s.id}</i>`:''}${s.n}</h2><div class="pfo">${s.bs!=null?`<span class="big"><img src="${ap(bsIm(s))}" alt=""><b>${bsN(s)}</b></span>`:''}${foes.slice(0,s.bs!=null?3:4).map(w=>`<span class="${wo(w).big?'big':''}">${fIm(w)}${wPr(w)?`<i style="background:${PRC[wPr(w)]}">${wo(w).hard?'極':''}${PRN[wPr(w)]}</i>`:wFly(w)?`<i style="background:${PRC.hi}">空</i>`:''}${wo(w).big?`<b>${fNm(w)}</b>`:''}</span>`).join('')}</div></div>${s.gm&&SHI?`<p class="pgm"><i class="gkj" style="background:${SHI.SK[s.gm.k].c}">${SHI.SK[s.gm.k].kj}</i>しかけ「${SHI.SK[s.gm.k].n}」</p>`:''}${s.q?`<p class="gq">${s.q}</p>`:''}${s.rule||s.od?`<p class="prl">条件：${s.od?odTxt():ruleTxt(s.rule)}</p>`:''}`;
 const zz=ktRest(s),mx=s.kt?s.tm:10,L=byRol(s.kt?FT:G.team),fk=PF&&PF.sid===sid?PF.k:null,yk=!s.kt&&L.length<mx?yetK(fk):null;
 // 仲間：3体なら大きく、10体なら5体ずつ2段。押すと、くわしく見るだけ
 $('#gprepN').textContent=`${L.length} / ${mx}`;$('#gprepU').className='ucs c'+(L.length+(yk?1:0)<4?3:L.length+(yk?1:0)===4?4:5);
 $('#gprepU').innerHTML=L.map(k=>uCard(k,(ruleOk(s.rule,k)?'':'out')+(k===fk?' me':''),wtOf(s,k)?`<u class="gwt ${wtOf(s,k)==='軽'?'lt':''}">${wtOf(s,k)}</u>`:'')).join('')+(yk?yetCard(yk):'')||'<p class="gsub">まだ、だれもいない</p>';if(yk)$('#gyet').onclick=()=>goHunt(yk,s);
 document.querySelectorAll('#gprepU [data-k]').forEach(b=>b.onclick=()=>wzPop(b.dataset.k,{show:1,O,s,tm:FT}));
 prepF(sid,s,FT,O,zz,mx);
 prepK(s);
 $('#gprepH').innerHTML=mBack();$('#gprepH').onclick=toMain;
 // 気をつけることは1つだけ
 {const weak=FT.length&&my<me-1,need=[...hards].find(p=>!FT.some(k=>(U[k].st||[]).includes(p))),e=$('#gprepW');const t=!FT.length?'仲間を編成しよう':weak?`仲間が弱いかも（いまLv${my}・目安Lv${me}）`:need&&know(s)?`「${PRN[need]}」に強い仲間がいない`:rolMiss(FT,s,O);e.hidden=!t;e.innerHTML=t+(weak&&feat('up')&&FT.some(k=>canUp(k)&&!capS(k,s,O))?'<button id="gprepUp">強化へ</button>':'');if($('#gprepUp'))$('#gprepUp').onclick=()=>upPg(sid)}
 // くわしく
 $('#gprepD').open=!!PMORE;$('#gprepD').ontoggle=()=>{PMORE=$('#gprepD').open?1:0};
 $('#gprepI').innerHTML=`${me?`<p class="gsub">目安Lv${me}　いまの編成は平均Lv${my}　気力${s.ki}${s.kt?`<br>このステージでは、どの仲間もLv${cap}までの力で戦う`:''}</p>`:''}${s.gm?gmMemo(KT[s.mi],s.mi):''}<div class="gene">${foes.map(w=>`<span class="${wo(w).big?'big':''}">${fIm(w)}<b>${fNm(w)}</b>${wPr(w)?`<i style="color:${rdc(PRC[wPr(w)])}">${wo(w).hard?'極':''}${PRN[wPr(w)]}</i>`:''}${wo(w).wz&&SHI?`<small class="gwz">わざ「${SHI.WZ[wo(w).wz].n}」 ${SHI.WZ[wo(w).wz].t}</small>`:EAB[w[1]]?`<small>${EAB[w[1]].t}</small>`:''}</span>`).join('')}${s.bs!=null?`<span class="big"><img src="${ap(bsIm(s))}"><b>${bsN(s)}</b><small>${BSK[s.bs].n}</small></span>`:''}</div>${know(s)?tips:'<p class="gsub">だれが役に立つかは、2回負けると教えてもらえる</p>'}${!plain(s)?'':'<p class="gsub">星は3つ：勝つ／城の体力を50%以上のこす／120秒以内に勝つ</p>'}`;
 skImg();
 {const L=kzHave(),e=$('#gkz');e.hidden=!L.length;if(L.length){const k=kzOf(s),z=KZT[k],au=!L.includes(G.kz);e.innerHTML=`<img src="${kzIm(k)}" alt=""><span><small>カイの神器　${au?'おすすめ':'自分で選んだ'}　<s>編成とは別</s></small><b style="color:${rdc(z.c)}">${U[k].n}　${z.n}</b><em>${z.t}</em></span><i>変える</i>`;e.onclick=()=>kzPg(s,()=>prep(sid))}}
 $('#gprepEn').innerHTML=enView(FT);{const L=CNK.filter(cnOpen);$('#gcnk').innerHTML=L.length>1&&!(s.rule&&s.rule.nocn)?`<h3>奥義</h3><div class="gcnk">${L.map(c=>`<button data-c="${c.k}" class="${cnNow().k===c.k?'on':''}"><b>${c.n}</b><small>${c.t}</small></button>`).join('')}</div>`:'';document.querySelectorAll('#gcnk [data-c]').forEach(b=>b.onclick=()=>{G.cnk=b.dataset.c;gSave();prep(sid)})}
 $('#ggo').innerHTML=FT.length?`<span class="yo" data-yo="しゅつじん">出陣！</span><small>気力を${s.ki}使う</small>`:'編成しよう';$('#ggo').onclick=()=>FT.length?go(sid):teamPg(()=>prep(sid),s);$('#gedit').onclick=()=>teamPg(()=>prep(sid),s);$('#gprepB').onclick=homePg}
// 目当ての子：編成にいれば札が光るだけ。控えにいれば「加える」、いっぱいなら「入れ替える子をえらぶ」。勝手には変えない
let PF=null,DGT='';
// 気力の前と後。待っている間も、増えたら書きかえる
let PKS=null;function prepK(s){PKS=s;const h=G.ki,m=KIMAX(),b=h-s.ki,t=(b>=0?`気力 <b>${h} → ${b}</b>`:`気力 <b>${h}</b>　あと ${-b} 足りない`)+(h>m?`<small>ひとりでに戻るのは、${m}まで</small>`:''),e=$('#gprepK');if(e.dataset.t!==t){e.dataset.t=t;e.innerHTML=t}}
/* 「編成に入った」は、いまの編成に、ほんとうにいる時だけ出す。外した・控えへ移した・やめた時は、いまの状態（控えにいる）へ戻る */
function prepF(sid,s,FT,O,zz,mx){if(PF&&PF.sid===sid){const i=FT.includes(PF.k);if(!i)PF.msg=PF.n1=0;else if(PF.w&&!PF.msg){PF.msg=1;PF.n1=0}PF.w=!i&&O[PF.k]?1:0/* 控えと案内した子が、編成の画面で入った時も、同じ言葉で知らせる */}const e=$('#gprepF'),k=PF&&PF.sid===sid?PF.k:null,L=[];
 if(k&&U[k]){const im=`<img src="${iconOf(k)}" alt="">`,n=nmC(k);if(PF.msg&&FT.includes(k))L.push(`<div class="pfs ok">${im}<span><b>${n}が、編成に入った${PF.n1&&PF.n1===FT.length?`（${PF.n1-1}体→${PF.n1}体）`:`（いま${FT.length}体）`}</b><small>${ROL[rolOf(k)].n}・だんご${cst(k)}で呼べる</small></span></div>`);
  else if(!O[k]){if(!$('#gyet')||yetK(k)!==k)/* 影の札がある時は、そちらで分かる */L.push(`<div class="pfs no">${im}<span><b>${n}は、未加入</b><small>${huntOk(k)?`本編「${whJ(U[k].j).an}」で、手に入る`:'本編で、手に入れると仲間になる'}</small></span>${huntOk(k)?'<button id="gprepY">狩場を見る</button>':''}</div>`)}
  else if(!FT.includes(k))L.push(`<div class="pfs">${im}<span><b>${n}は、控えにいる</b><small>${!ruleOk(s.rule,k)?'このステージでは出られない':zz[k]?'お休み中':FT.length<mx?`加えると、だんご${cst(k)}で呼べる`:`いっぱい（${mx}体）。入れ替える子をえらべる`}</small></span>${ruleOk(s.rule,k)&&!zz[k]?`<button id="gprepA">${FT.length<mx?'編成に加える':'入れ替える…'}</button>`:''}</div>`)}
 if(DGT)L.push(`<p class="pfd">${DGT}</p>`);
 e.innerHTML=L.join('');e.hidden=!L.length;const b=$('#gprepA');if(b)b.onclick=()=>joinT(sid,k);const y=$('#gprepY');if(y)y.onclick=()=>goHunt(k,s)}
// 控えの子を編成へ。空きがあれば1回で入る。いっぱいなら、入れ替える相手を選ぶ画面へ（やめれば、何も変わらない）
function joinT(sid,k){const s=ST[sid],T=fieldTeam(s),mx=s.kt?s.tm:10,n0=T.length;PF={sid,k};if(T.includes(k)||!owned()[k]||!ruleOk(s.rule,k)||ktRest(s)[k])return prep(sid);
 if(n0>=mx)return teamPg(()=>{if(fieldTeam(s).includes(k)){PF.msg=1;PF.n1=0}prep(sid)},s,{k,sw:1});
 if(s.kt)G.kteam=[...T,k,...teamOf(s).filter(q=>!T.includes(q)&&q!==k)];else{G.team.push(k);if(G.teams)G.teams[G.ts||0]=G.team.slice()}
 log('team',G.team.join('.'));gSave();snd('dep');PF.msg=1;PF.n1=n0+1;prep(sid)}
// 本編の、もとの支度へ（タイトルを挟まない）
const toMain=()=>{gSave();location.href='index.html?to=home'+(TST?'&test':'')};
// この節は、いま開いているか（本編から戻ってきた時に確かめる）
const openSt=i=>{const s=ST[i];if(!s||s.tower||s.dojo||s.od)return false;if(s.daily!=null&&s.daily!==new Date().getDay()||s.evw!=null&&s.evw!==evNow())return false;/* 日や週が変わった */if(s.kt)return ktOpen(s.mi)&&ktStOpen(s.mi,s.k,s.cr);if(G.clr[s.id])return true;if(!plain(s))return G.hs===s.id;const n=nextMain();return n<0||i<=n};
// つぎに挑む節の準備へ（ホームの「つづきから」と同じ行き先）
const nextGo=()=>{homePg();const e=$('#gnext');if(e&&e.onclick)e.onclick()};
/* 本編から来た時の行き先（?pr=1）：歓迎の画面も、地図も挟まず、準備の画面へ。
   st＝節　tm＝編成の枠　j＝目当ての神器　add＝1なら、その子を編成へ。どれも、開いている・持っている時だけ
   tk＝狩りに出た時に使えた仲間。合戦の記録がまだ無い人は、これで最初の編成を作る（狩りで増えた子は、控えから始まる。加えるかどうかは add だけで決まる） */
function arrive(q){const j=q.get('j'),k=j&&Object.keys(U).find(x=>U[x].j===j)||null,st=q.get('st'),i=st?ST.findIndex(s=>s.id===st):-1,tm=q.get('tm');
 if(GNEW&&!TST&&q.get('tk')){const T=defTeam(q.get('tk').split('.'));if(T.length)G.team=T}const add=k&&q.get('add')==='1';
 if(tm!=null&&G.teams&&+tm!==(G.ts||0)&&(G.teams[+tm]||[]).length)teamSlot(+tm);
 if(i>=0&&openSt(i)){const n=ST[i];if(n.kt){G.mtab='kt';KSEL=n.mi}else if(plain(n)){WA=i<48?i>>2:12+((i-C2START)>>2);G.mtab=i<48?'st':'s2'}if(k)PF={sid:i,k};if(add)return joinT(i,k);return prep(i)}
 PFN=k;nextGo();PFN=null;/* 節が決まっていない・もう終わった節：つぎに挑む節の準備で、加える（奇譚の編成は別なので、そこへは足さず、控えの案内だけ） */if(add&&PF&&!(i>=0&&ST[i].kt)&&!ST[PF.sid].kt)joinT(PF.sid,k);if(i>=0&&(ST[i].daily!=null||ST[i].evw!=null))toast(`「${ST[i].n}」は、もう終わった。いま挑める合戦を開いた`,3600)}
let PFN=null;
// カイの神器：仲間として集めた神器を1つ、カイも持つ。一閃の効き目が変わる。仲間の「もち」と見まちがえないよう、神器そのものの絵を使う
const kzIm=k=>{const q=window.J&&U[k].j&&window.J[U[k].j];return q?`art/i${q.i}.webp`:iconOf(k)};
function kzPg(s,back){const L=kzHave(),bk=kzBest(s,L),pr=new Set(s.w.map(wPr).filter(Boolean)),bx=document.createElement('div');bx.className='gwzp';const O=Object.keys(KZT).filter(k=>!L.includes(k)).length;
 const row=(k,au)=>{const z=KZT[au?bk:k],on=au?!L.includes(G.kz):G.kz===k;return `<button data-kz="${au?'':k}" class="${on?'on':''}"><img src="${kzIm(au?bk:k)}" alt=""><span><b style="color:${rdc(z.c)}">${au?'おすすめにまかせる':U[k].n+'　'+z.n}</b><small>${au?`このステージでは「${U[bk].n}」。ステージごとに、合う物を持つ`:z.t}</small>${au?'':(z.st||[]).filter(p=>pr.has(p)).map(p=>`<i style="background:${PRC[p]}">このステージの「${PRN[p]}」に2倍</i>`).join('')}</span></button>`};
 bx.innerHTML=`<div class="gwzb kz"><h3>カイの神器</h3><p class="gsub">カイが自分で使う1つ。仲間の編成とは、別。一閃の効き目が変わる${O?`（あと${O}種ある）`:''}</p><div class="kzl">${row('',1)}${L.slice().sort((a,b)=>(a===bk?-1:0)-(b===bk?-1:0)||Object.keys(KZT).indexOf(b)-Object.keys(KZT).indexOf(a)).map(k=>row(k)).join('')}</div><div class="gbar"><button data-pc="1">とじる</button></div></div>`;
 bx.querySelectorAll('[data-kz]').forEach(b=>b.onclick=()=>{G.kz=b.dataset.kz||null;log('kz',G.kz||'-');gSave();snd('slash');bx.remove();back()});bx.querySelector('[data-pc]').onclick=()=>bx.remove();bx.onclick=e=>{if(e.target===bx)bx.remove()};document.body.appendChild(bx)}
const PRT={tetsu:'強い仲間でないと、ほとんど効かない（会心なら通る）',rei:'強い仲間でないと、半分しか効かない',hi:'空を飛ぶ。近くを斬る仲間は届かない',so:'倒しても一度よみがえる。強い仲間で倒すと、よみがえらない',ko:'殻があり、はじめの3回は効きにくい'};
function enView(team){const on=enOf(team),O=owned();const near=EN.filter(e=>!on.includes(e)&&e.u.some(k=>team.includes(k))&&e.u.every(k=>O[k]));return (on.length?`<p class="gen on">${on.map(e=>`<b>${e.n}</b> ${e.t}`).join('　')}</p>`:'')+(near.length?`<p class="gen">あと1体で「${near[0].n}」${near[0].t}：${near[0].u.filter(k=>!team.includes(k)).map(k=>`<img src="${iconOf(k)}" alt="${U[k].n}">`).join('')}</p>`:'')}
function teamView(sel){const O=owned();$(sel).innerHTML=G.team.map(k=>`<span class="gu ${isTF(k)?'tf':''}"><img src="${iconOf(k)}"><b>${(isTF(k)?'真・':'')+U[k].n}</b><small>Lv${effL(k,O)}　${U[k].c}</small></span>`).join('')+(G.team.length<10?`<span class="gu empty">あき ${10-G.team.length}</span>`:'')}
// いま戦場に出した時の体力と攻撃（レベル・覚醒と重ね・進化・本能・お宝・組。奇譚の節では、レベルの上限も）
const stL=(k,L,tm)=>{const q=mulU(k,L,tm||[]);return{L,hp:U[k].hp*q.m*q.th,atk:U[k].atk*q.m*q.ta}},stOf=(k,O,s,tm)=>stL(k,Math.min(s?ktCap(s):99,effL(k,O)),tm);
/* 強さの予告（第14版）：育成Lvが L だったら、いくつになるか。戦場で呼ぶ時（deploy → mkUnit）と同じ、上限・編成の縁・式を通す。記録は、さわらない
   s＝どの合戦か。なければ「いつもの編成で、上限のない合戦に出た時」。編成にいない子は「いまの編成に加えた時」（inn が偽） */
const inTm=(k,F)=>F.includes(k)?F:[...F,k],upV=(k,L,s,O)=>{const T=s?fieldTeam(s):G.team,tm=inTm(k,T),cap=s?ktCap(s):99,e=L+bonusOf(k,O||owned());return Object.assign(stL(k,Math.min(cap,e),tm),{e,cap,tm,inn:T.includes(k)})};
// その節に出られるか・もう、その節の上限の力か・数字にふくまれている編成の縁
const canS=(k,s)=>!s||ruleOk(s.rule,k)&&!ktRest(s)[k],capS=(k,s,O)=>!!s&&canS(k,s)&&effL(k,O)>=ktCap(s);
const enN=(k,tm)=>enOf(tm).filter(e=>e.k==='atk'||e.k==='hp'||e.k==='wall'&&WALLS.includes(k)).map(e=>`${e.n}で${e.k==='atk'?'攻撃':'体力'}＋${Math.round(e.v*100)}％`).join('、');
function teamSlot(i){G.teams=G.teams||[G.team.slice(),[],[]];G.teams[G.ts||0]=G.team.slice();G.ts=i;G.team=(G.teams[i]||[]).slice();if(!G.team.length)G.team=G.teams[0].slice();gSave()}
// 札に書く短い名前（天槍「月影」→月影）
const nmC=k=>{const m=/「(.+)」/.exec(U[k].n);return m?m[1]:U[k].n};
// 仲間の札：役割・顔・名前・呼ぶのに要るだんご。準備でも編成でも同じ形
const uCard=(k,c,x)=>{const d=U[k];return `<button data-k="${k}" class="ucr ${c||''} ${isTF(k)?'tf':''}" style="--r:${ROL[rolOf(k)].c}" aria-label="${d.n}　${ROL[rolOf(k)].n}　だんご${cst(k)}"><u>${ROL[rolOf(k)].n}</u><img src="${iconOf(k)}" alt=""><b>${nmC(k)}</b><small><i class="dgi"></i>${cst(k)}</small>${x||''}</button>`};
// 体力と攻撃の、棒と数字。どちらも「いま戦場に出した時」の値（棒の長さは、持っている仲間の中のいちばんとくらべた√）
const pwBar=(k,O,s,tm)=>{O=O||owned();tm=inTm(k,tm||(s?fieldTeam(s):G.team));const v=stOf(k,O,s,tm);let mh=1,ma=1;for(const q in O)if(U[q]){const w=stOf(q,O,s,tm);mh=Math.max(mh,w.hp);ma=Math.max(ma,w.atk)}const b=(n,x,m,c)=>`<span>${n}<i><u style="width:${Math.round(clamp(Math.sqrt(x/m),.05,1)*100)}%;background:${c}"></u></i><b>${Math.round(x).toLocaleString()}</b></span>`;return `<span class="pw2">${b('攻撃',v.atk,ma,'#ff8a5a')}${b('体力',v.hp,mh,'#5aa9ff')}</span>`};
let TFLT='';
const sortPick=(ks,s,O)=>{const need=s?needOf(s):null;return ks.slice().sort((a,b)=>(need?fitOf(b,need)-fitOf(a,need):0)||effL(b,O)-effL(a,O)||U[a].c-U[b].c)};
/* ===== 編成の画面（第12版）=====
   ・顔を押す＝くわしく見るだけ。変えるのは、下の「編成から外す／編成に加える／入れ替える」だけ
   ・いじっているのは仮の編成（D）。「決める」で1回だけ書く（teamSet）。「やめる」・もどる・読みこみ直しでは、何も変わらない
   ・いっぱいの時は、入れ替える相手を自分で選ぶ。勝手に外さない */
const teamSet=(st,D)=>{if(D.kt){G.kteam=[...D.t,...D.h.filter(k=>!D.t.includes(k)&&(D.t.length>=D.mx||!D.ok(k)))]}else{G.teams=D.L.map(x=>x.slice());G.ts=D.ts;G.team=D.L[D.ts].slice()}gSave()};
function teamPg(back,st,o={}){pg('gteam');TFLT='';const kt=!!(st&&st.kt),mx=kt?st.tm:10,O=owned(),rule=st&&st.rule,zz=st?ktRest(st):{},ok=k=>ruleOk(rule,k)&&!zz[k],kn=st&&know(st);
 const mk=()=>{if(kt){const a=teamOf(st),t=a.filter(ok).slice(0,mx);return{kt:1,mx,ok,t,h:a.filter(k=>!t.includes(k))}}const ts=G.ts||0;return{ts,L:[0,1,2].map(i=>(i===ts?G.team:(G.teams||[])[i]||[]).slice())}};
 let D=mk(),sel=o.k&&O[o.k]?o.k:null,sw=null;const T=()=>kt?D.t:D.L[D.ts],sig=()=>JSON.stringify(kt?D.t:[D.ts,D.L]),s0=sig();if(sel&&o.sw&&!T().includes(sel)&&ok(sel)&&T().length>=mx)sw=sel;
 // 並べ替えは開いたときだけ（押すたびに動くと、押しまちがえる）
 let ks=[];const sort=()=>{const F=TFLT,pass=k=>!F||(ROL[F]?rolOf(k)===F:(U[k].st||[]).includes(F));ks=sortPick(Object.keys(U).filter(k=>O[k]&&pass(k)),kn?st:null,O).sort((a,b)=>ok(b)-ok(a))};sort();
 $('#gteamQ').hidden=!(st&&st.q);$('#gteamQ').textContent=st&&st.q||'';
 const why=k=>zz[k]?'「'+zz[k]+'」で勝って、お休み中':!ruleOk(rule,k)?'このステージでは出られない':'',tg=k=>(U[k].st||[]).length?`<em style="background:${PRC[U[k].st[0]]}">${U[k].st.map(p=>PRN[p]).join('')}</em>`:'';
 const r=()=>{const t=T(),q=sel,d=q&&U[q],inn=q&&t.includes(q);
  $('#gteamS').hidden=kt;$('#gteamS').innerHTML=[0,1,2].map(i=>`<button data-ts="${i}" class="${D.ts===i?'on':''}">編成${i+1}</button>`).join('');$('#gteamN').textContent=t.length+' / '+mx;
  $('#gteamF').innerHTML=[['','すべて'],...ROLK.map(x=>[x,ROL[x].n]),...[...new Set((kn&&st?st.w.map(wPr):[]).filter(Boolean))].map(p=>[p,'◎'+PRN[p]])].map(([k,n])=>`<button data-f="${k}" class="${TFLT===k?'on':''}"${ROL[k]?` style="--r:${ROL[k].c}"`:PRC[k]?` style="--r:${PRC[k]}"`:''}>${n}</button>`).join('');
  $('#gteamT').classList.toggle('swp',!!sw);$('#gteamT').innerHTML=byRol(t).map(k=>uCard(k,(sel===k?'sel':'')+(ok(k)?'':' out'),tg(k))).join('')+'<span class="ucr no">＋</span>'.repeat(Math.max(0,mx-t.length));
  $('#gteamL').innerHTML=ks.filter(k=>!t.includes(k)).map(k=>uCard(k,(ok(k)?'':'out ')+(sel===k||sw===k?'sel':''),tg(k))).join('')||'<p class="gsub">控えは、いない</p>';$('#gteamLh').textContent='控え';$('#gteamEn').innerHTML=enView(t);
  // 押した仲間：いまの強さと、できる事
  const dt=$('#gteamD');dt.innerHTML=sw?(inn?`<img src="${iconOf(q)}" alt=""><div><b>${nmC(q)}　→　${nmC(sw)}</b><small>${nmC(q)}は控えにもどり、${nmC(sw)}が入る</small></div><p><button data-a="no">やめる</button><button data-a="swap" class="go">入れ替える</button></p>`:`<img src="${iconOf(sw)}" alt=""><div><b>${nmC(sw)}と、だれを入れ替える？</b><small>いっぱい（${mx}体）。上の仲間から、控えにもどす子をえらぶ</small></div><p><button data-a="no">やめる</button></p>`)
   :d?`<img src="${iconOf(q)}" alt=""><div><b>${(isTF(q)?'真・':'')+d.n}　Lv${stOf(q,O,st).L}</b><small>${why(q)||`${ROL[rolOf(q)].n}・だんご${cst(q)}　${d.r}`}</small>${pwBar(q,O,st,t)}</div><p>${WZA?'<button data-a="wz">▶ 技を見る</button>':''}${inn?'<button data-a="out" class="out">編成から外す</button>':!ok(q)?'':t.length<mx?'<button data-a="in" class="go">編成に加える</button>':'<button data-a="sw" class="go">入れ替える…</button>'}</p>`:'<p class="gsub">仲間の絵を押すと、くわしく見られる</p>';
  dt.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a,i=t.indexOf(q);if(a==='wz')return wzPop(q,{show:1,O,s:st,tm:t});if(a==='no'){sel=sw;sw=null}else if(a==='sw'){sw=q;sel=null;$('#gteam').scrollTop=0}else if(a==='swap'){t[i]=sw;sel=sw;sw=null;snd('dep')}else if(a==='out'){t.splice(i,1);snd('dep')}else if(a==='in'){t.push(q);snd('dep')}r()});
  const ch=sig()!==s0;$('#gteamC').textContent=ch?'やめる':'もどる';$('#gteamB').disabled=!ch;$('#gteamB').innerHTML='決める'+(ch?'':'<small>変えた所は、ない</small>');
  document.querySelectorAll('#gteamS [data-ts]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ts;if(i===D.ts)return;if(!D.L[i].length)D.L[i]=D.L[0].slice();D.ts=i;sw=null;sel=null;r()});
  document.querySelectorAll('#gteamF [data-f]').forEach(b=>b.onclick=()=>{TFLT=b.dataset.f;sort();r()});
  document.querySelectorAll('#gteamL [data-k],#gteamT [data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(sw&&!t.includes(k))sw=null;sel=k;r()})};
 r();const out=()=>(back||homePg)();$('#gteamC').onclick=out;$('#gteamB').onclick=()=>{if(sig()===s0)return;teamSet(st,D);log('team',T().join('.'));snd('coin');out()};
}
// ===== その節で役に立つ仲間（負けた画面・編成の並び順に使う）=====
function needOf(s){const n={st:{},fly:0,rush:0,big:0,sn:0};for(const w of s.w){const p=wPr(w),h=wo(w).hard;if(p)n.st[p]=Math.max(n.st[p]||0,h?3:1);if(wFly(w))n.fly=1;if(w[4]==='rush'||w[2]<=1.8&&!wo(w).big)n.rush=1;if(wo(w).big)n.big=1;if((wo(w).rng||0)>=300||w[1]===5)n.sn=1}if(s.bs!=null)n.big=1;n.rule=s.rule;n.v=s.v;if(s.gm&&s.gm.prs)for(const p of s.gm.prs)n.st[p]=Math.max(n.st[p]||0,2);return n}
// 仲間の持ち味。奇譚では、持ち味ごとの「勝ちやすさ」を節ごとに測った表（kitan.js の V）で、役に立つ仲間を決める
const TRT=[(d,k,n)=>(d.st||[]).some(p=>n.st[p]),d=>d.c<350,d=>d.c>=900,d=>d.sp>=90,d=>d.rng>=200,d=>d.ar,(d,k)=>WALLS.includes(k),d=>d.ab&&(d.ab.frz||d.ab.slow),d=>d.ab&&(d.ab.kn||d.ab.wave),d=>d.ab&&d.ab.gold];
function fitOf(k,n){const d=U[k];if(!ruleOk(n.rule,k))return -9;let v=0;if(n.v){TRT.forEach((f,i)=>{if(n.v[i]&&f(d,k,n))v+=n.v[i]/10});for(const p of d.st||[])v+=(n.st[p]||0)*.25;return v}for(const p of d.st||[])v+=n.st[p]||0;if(n.fly&&(d.rng>=150||(d.st||[]).includes('hi')))v+=.6;if(n.rush&&d.ar)v+=.8;if(n.sn&&(d.rng>=250||d.sp>=100))v+=.5;if(n.big&&d.ab&&(d.ab.boss||d.ab.weak))v+=.8;return v}
const whereOf=k=>{const d=U[k];if(d.ga)return '福引（'+(d.ga==='ub'?'みつ星':'ふたつ星')+'）';if(d.kn){const t=KT[d.kn-1];if(!ktOpen(d.kn-1))return t.open.mon?(q=>`${+q[1]}月${+q[2]}日に開く奇譚`)(t.open.mon.split('-')):'物語を進めると開く奇譚';return '奇譚「'+t.n+'」を越える'}if(d.ul)return '物語の '+d.ul+' を越える';if(d.evu||EVW.some(e=>e.u===k)){const i=EVW.findIndex(e=>e.u===k),n=((i-evNow())+EVW.length)%EVW.length;return 'イベント「'+EVW[i].n+'」（'+(n===0?'今週':n+'週あと')+'）'}return gaPool('ra').includes(k)?'福引（ひとつ星）か、神器狩り':'神器狩りの無銘'};
// 本編で狩れる神器か（その神器の地がひらいている）。押すと、本編のその神器の狩り場へ行く
const HNA={senri:0,tama:0,fukai:0,homura:0,koori:1,kagami:1,setsu:1,kara:2,raishin:2,naru:2,hgoromo:3,funka:3,ryu:3,kage:4,shura:4,kuro:4,hoshi:5},huntOk=k=>{const d=U[k];if(!d.j||d.j==='mumei'||MOU.includes(k)||TST)return false;const a=HNA[d.j];return a!=null&&!!(mainS().clear||{})[a]};
// 神器を落とす相手と狩場。本編の where と同じ表（data.js の whereOn）
const whJ=j=>{const c=mainS().clear||{},w=whereOn(j,i=>i===0||i<6&&(c[i-1]||0)>=1),A=window.A;return{a:w.a,n:w.n,an:A[w.a].n,boss:!!w.boss}},frgOf=j=>Math.min(FRAG,(mainS().frag||{})[j]||0);
/* 神器の仲間が、まだ1体もいない人へ（第13版）：準備画面の空いた枠に、つぎに来る子を影で見せる（未加入・点線・欠片の数）。押すと、どこで手に入るか（goHunt）。1体でもいれば、出さない
   だれを見せるか：本編で押した神器 → 欠片がいちばん多い子 → 焔喰。いま狩りに行ける子だけ（huntOk） */
function yetK(p){const O=owned();if(TST||Object.keys(O).some(k=>U[k].j))return null;const L=Object.keys(U).filter(k=>U[k].j&&huntOk(k)),f=k=>whJ(U[k].j).boss?frgOf(U[k].j):0;return L.includes(p)?p:L.sort((a,b)=>f(b)-f(a)||(b==='homura')-(a==='homura'))[0]||null}
const yetCard=k=>{const j=U[k].j,b=whJ(j).boss,n=frgOf(j);return`<button id="gyet" class="ucr yet" aria-label="${nmC(k)}　未加入。仲間にする方法を見る"><u>未加入</u><img src="${iconOf(k)}" alt=""><b>${nmC(k)}</b><small>${b?n>=FRAG?'欠片がそろった':`欠片 ${n}/${FRAG}`:'狩ると、仲間に'}</small>${b?`<i class="yb"><s style="width:${n/FRAG*100}%"></s></i>`:''}</button>`};
// 狩りの確認（1枚だけ）。閉じれば、狙いも、狩場も、編成も、福玉も、そのまま。「狩りに行く」を押した時に、節と編成の枠だけを本編へわたす（yume.js の YM.boot が受けとる）
function goHunt(k,s){const j=U[k].j,w=whJ(j),m=mainS(),q=window.J[j],o=m.aim&&m.aim!==j&&window.J[m.aim]?window.J[m.aim].n.replace(/^.*「|」$/g,''):'',no=/^[\d真]/.test(s.id)&&!s.kt?s.id:'',bx=document.createElement('div');bx.className='gwzp';
 const fr=w.boss?frgOf(j):0,ful=w.boss&&fr>=FRAG;bx.innerHTML=`<div class="gwzb hq"><h3>${ful?`${nmC(k)}を、よみがえらせる？`:`${nmC(k)}を、本編で狩る？`}</h3><div class="hqi"><img src="art/i${q.i}.webp" alt=""><i>→</i><img src="${iconOf(k)}" alt=""></div>${w.boss?`<p class="hqf">欠片　<b>${fr}/${FRAG}</b><i class="yb"><s style="width:${fr/FRAG*100}%"></s></i></p>`:''}<p>${ful?'<b>欠片が、そろっている。</b><br>本編でよみがえらせると、仲間になる。':`<b>本編「${w.an}」</b>の<b>${w.n}</b>が落とす。<br>手に入れると、${nmC(k)}が仲間になる。`}</p><ul><li>${s.tower||s.dojo||s.od?'合戦の準備の画面に、いつでも戻れる':`合戦${no}「${s.n}」に、${s.daily!=null?'今日のうちなら':s.evw!=null?'今週のうちなら':'いつでも'}戻れる`}</li>${o?`<li>本編の狙いは「${o}」。戻ったら、元にもどる</li>`:''}${ful?'':'<li>出陣は、本編の画面で自分で押す</li>'}</ul><div class="gbar"><button data-n="1">やめる</button><button data-y="1" class="gbig">${ful?'本編へ行く':'狩りに行く'}</button></div></div>`;
 let on=0;const x=()=>bx.remove();bx.querySelector('[data-n]').onclick=x;bx.onclick=e=>{if(e.target===bx)x()};bx.querySelector('[data-y]').onclick=()=>{if(on)return;on=1;G.hs=s.id;gSave();log('hunt',k);location.href=`index.html?hunt=${j}&st=${encodeURIComponent(s.id)}${s.kt?'':'&tm='+(G.ts||0)}&ok=1`};document.body.appendChild(bx)}
/* 負け・退却のあとの「この節に強い仲間」。①持っている子（控えの子は、加えて準備へ）②いま本編で狩れる子 ③まだ先の子は、条件だけをたたんで見せる */
function wantL(s,team){const n=needOf(s),O=owned(),zz=ktRest(s),L=Object.keys(U).filter(k=>!zz[k]).map(k=>[k,fitOf(k,n)]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]),of=f=>L.filter(([k])=>f(k)).map(x=>x[0]);
 const have=of(k=>O[k]).sort((a,b)=>team.includes(a)-team.includes(b)).slice(0,2),miss=of(k=>!O[k]&&k!=='mumei'&&!(U[k].kn&&!ktOpen(U[k].kn-1)));return{n,have,hunt:miss.filter(huntOk).slice(0,1),later:miss.filter(k=>!huntOk(k)).sort((a,b)=>(U[a].ga?0:1)-(U[b].ga?0:1)).slice(0,3)}}
const fitT=(k,n)=>{const p=(U[k].st||[]).filter(p=>n.st[p]);return (p.length?p.map(q=>`<i style="color:${rdc(PRC[q])}">${PRN[q]}</i>`).join('')+'に強い':U[k].ar?'まとめて攻撃する':U[k].rng>=250?'遠くから撃つ':U[k].sp>=100?'速い':'大物に強い')+'・'+ROL[rolOf(k)].n};
function wantView(s,team){const {n,have,hunt,later}=wantL(s,team),row=(k,t,b,c)=>`<div class="hrow ${c||''}"><button data-dx="${k}" class="hri" aria-label="${U[k].n}の技を見る"><img src="${iconOf(k)}" alt=""></button><span><b>${nmC(k)}</b><small>${fitT(k,n)}<br>${t}</small></span>${b}</div>`;
 const p=Object.keys(n.st).sort((a,b)=>n.st[b]-n.st[a])[0],h=p?`「${PRN[p]}」に強い仲間`:'この合戦に合う仲間';
 return (have.length?`<h3>${h}が、いるよ</h3>${have.filter(k=>!team.includes(k)).map(k=>row(k,'控えにいる',`<button data-in="${k}" class="hrb">編成に加える</button>`)).join('')+(T=>T.length?`<div class="hrow in">${T.map(k=>`<button data-dx="${k}" class="hri" aria-label="${U[k].n}の技を見る"><img src="${iconOf(k)}" alt=""></button>`).join('')}<span><b>${T.map(nmC).join('・')}</b><small>もう編成にいる。早めに呼ぼう</small></span></div>`:'')(have.filter(k=>team.includes(k)))}`:'')
  +(hunt.length?`<h3>本編で、仲間にできる</h3>${hunt.map(k=>{const w=whJ(U[k].j);return row(k,`本編「${w.an}」の${w.n}が落とす`,`<button data-hunt="${k}" class="hrb">狩場を見る</button>`)}).join('')}`:'')
  +(later.length?`<details class="hlt"><summary>まだ先の仲間　${later.length}体</summary>${later.map(k=>row(k,whereOf(k)+(U[k].ga&&!feat('ga')?'　福引は、1-3を越えると使える':''),U[k].ga&&feat('ga')?`<button data-wish="${k}" class="hrb s ${G.wish===k?'on':''}">${G.wish===k?'ねらい中':'ねらう'}</button>`:'','lt')).join('')}</details>`:'')}
const EVIM=k=>{const o=G.evo[k];G.evo[k]=1;const r=iconOf(k);if(!o)delete G.evo[k];return r};// 進化したあとの姿
// 強化の画面：1体に1行。右の大きいボタンでレベル、下の帯で進化（進化→真の姿→本能の順）。足りない分は、棒の長さで見せる
function upPg(sid){const S=typeof sid==='number'?ST[sid]:null;$('#gupB').onclick=S?()=>prep(sid):homePg;pg('gup');log('pg','up');const O=owned(),mine=[...new Set([...G.team,...(G.kteam||[])])].filter(k=>O[k]),rest=Object.keys(U).filter(k=>O[k]&&!mine.includes(k)).sort((a,b)=>effL(b,O)-effL(a,O));
 const next=k=>{const L=lvOf(k);if(feat('evo')&&canEvo(k)&&!G.evo[k])return L>=10?{a:'e',c:evoCost(k),n:'進化',t:'強さ1.6倍',im:EVIM(k)}:null;if(!feat('evo')||L<MAXL)return null;if(!isTF(k))return {a:'tf',c:tfCost(k),n:'真の姿',t:'強さ1.3倍',im:ART2['t_'+k]?ap('t_'+k):iconOf(k)};return honOf(k)?null:{a:'h',c:honCost(k),n:'本能'}};
 const bar=(v,m)=>`<i class="ubar"><u style="width:${Math.min(100,Math.floor(v/m*100))}%"></u></i>`;
 const row=k=>{const L=lvOf(k),c=upCost(L),b=bonusOf(k,O),nx=next(k),can=nx&&G.st>=nx.c,mx=L>=MAXL2;return `<div class="ucd ${isTF(k)?'tf':''}" style="--r:${ROL[rolOf(k)].c}"><img src="${iconOf(k)}" alt=""><div><b>${isTF(k)?'真・':G.evo[k]?'超・':''}${nmS(k)}</b><small>${b?`実戦Lv${L+b}`:`Lv${L}`}${honOf(k)?`<i>${HON.find(h=>h.k===honOf(k)).n}</i>`:''}</small>${b?`<em class="ulb">育成${L}　＋　補正${b}</em>`:''}${capS(k,S,O)?'<em class="ulb">この節では、もう上限の力</em>':''}</div><button class="ulv" data-k="${k}" ${canUp(k)?'':'disabled'}>${mx?'最大':`<b>▲ Lv${L+b+1}</b>${ic('xp',c.toLocaleString())}${canUp(k)?'':bar(G.xp,c)}`}</button>`+(!nx?'':nx.a==='h'?`<div class="uev h"><span>本能を1つ ${ic('st',nx.c)}</span>${HON.map(h=>`<button data-h="${k}:${h.k}" ${can?'':'disabled'}>${h.t}</button>`).join('')}</div>`:`<button class="uev ${can?'ok':''}" data-${nx.a}="${k}" ${can?'':'disabled'}><img src="${nx.im}" alt=""><b>${nx.n}<small>${nx.t}</small></b><span>${ic('st',Math.min(G.st,nx.c)+'/'+nx.c)}${bar(G.st,nx.c)}</span></button>`)+'</div>'};
 const r=()=>{top();{const n=rankNow(),g=G.rk+RKS;$('#grank').innerHTML=`<b>みんなのLv ${n}</b>${g>n?`<i class="ubar"><u style="width:${Math.floor((n-G.rk)/RKS*100)}%"></u></i><small>${g}で ${rkGift(g).t}</small>`:'<small>ホームでごほうび！</small>'}`}$('#gupAll').onclick=()=>{let n=0;for(let i=0;i<500;i++){const t=mine.filter(k=>lvOf(k)<MAXL).sort((a,b)=>lvOf(a)-lvOf(b))[0];if(!t||G.xp<upCost(lvOf(t)))break;G.xp-=upCost(lvOf(t));G.lv[t]=lvOf(t)+1;n++}gSave();r();if(n){log('up',n);snd('win')}};$('#gupAll').disabled=!mine.some(k=>lvOf(k)<MAXL&&G.xp>=upCost(lvOf(k)));
  $('#gbup').innerHTML=feat('evo')?BUP.map(b=>{const l=bupLv(b.k),c=bupCost(b.k,l),ok=l<10&&G.xp>=c;return `<div class="ucd b"><div><b>${b.n}</b><small>${l}/10　${b.t}</small></div><button class="ulv" data-b="${b.k}" ${ok?'':'disabled'}>${l<10?`<b>▲</b>${ic('xp',c.toLocaleString())}`:'最大'}</button></div>`}).join(''):'';$('#gbupD').hidden=!feat('evo');document.querySelectorAll('#gbup [data-b]').forEach(x=>x.onclick=()=>{const k=x.dataset.b,l=bupLv(k),c=bupCost(k,l);if(l>=10||G.xp<c)return;G.xp-=c;G.bup=Object.assign({},G.bup,{[k]:l+1});log('bup',k);gSave();r()});
  $('#gorbs').innerHTML=ic('xp',`<b>${G.xp.toLocaleString()}</b> レベルを上げる`)+(feat('evo')?ic('st',`<b>${G.st}</b> 進化させる`):'');
  $('#gupL').innerHTML=mine.map(row).join('');$('#gupR').hidden=!rest.length;$('#gupRn').textContent='ほかの仲間 '+rest.length;$('#gupRL').innerHTML=rest.map(row).join('');
  const q=(s,f)=>document.querySelectorAll('#gup '+s).forEach(f);
  q('[data-h]',b=>b.onclick=()=>{const [k,h]=b.dataset.h.split(':');if(!setHon(k,h))return;log('hon',k);r();bigReveal(k,false,false,()=>{},'本能にめざめた！',HON.find(x=>x.k===h).t)});
  q('[data-tf]',b=>b.onclick=()=>{const k=b.dataset.tf,c=tfCost(k);if(lvOf(k)<MAXL||!tfOK(k)||G.st<c)return;G.st-=c;G.tf=Object.assign({},G.tf,{[k]:1});log('tf',k);gSave();r();bigReveal(k,true,false,()=>{},'真の姿！',(ART2['t_'+k]?'新しい姿になり':'金の光をまとい')+'、強さ1.3倍')});
  q('[data-e]',b=>b.onclick=()=>{const k=b.dataset.e,c=evoCost(k);if(lvOf(k)<10||G.st<c)return;G.st-=c;G.evo[k]=1;log('evo',k);gSave();r();bigReveal(k,false,false,()=>{},'進化した！','超神器の姿になって、強さ1.6倍')});
  q('.ulv[data-k]',b=>b.onclick=()=>upPop(b.dataset.k,{s:S,after:r}))};r()}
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
/* 仲間を1体もらう。「はじめて」かどうかは、本編で狩った分もふくめた、実際の所持で決める（本編で持っている子は「強くなった」）。
   はじめての子は、編成の空きに入る。もう持っている子は、編成をさわらない。返す物：{dup もう持っていた, l0 前のLv, l1 後のLv} */
function gainR(k){const a=owned(),dup=!!a[k],l0=dup?effL(k,a):0;G.own[k]=(G.own[k]||0)+1;if(!dup&&G.team&&G.team.length<10&&!G.team.includes(k))G.team.push(k);return{dup,l0,l1:effL(k,owned())}}
const gain=k=>gainR(k).dup,gainT=q=>q.dup?q.l1>q.l0?`強くなった　Lv${q.l0}→${q.l1}`:`重なりは、もういっぱい（Lv${q.l1}）`:'あたらしい仲間！';
// 福玉を使う直前に出す1行：本編と共通・使う前→使った後
const fkT=c=>{const h=mainS().gy||0;return `${h.toLocaleString()} → ${h<c?`あと ${(c-h).toLocaleString()} 足りない`:(h-c).toLocaleString()}`},fkA=c=>`福玉は、本編と共通<br><b>${fkT(c)}</b>`;/* 確認の窓（KG.ask）はタグを使えない：改行は \n、頭の * が太い字 */let FKL=0;const fkLock=ms=>{const n=Date.now();if(n<FKL)return true;FKL=n+(ms||900);return false};
// ねらい：1回引くごとに1たまり、ふたつ星は10・みつ星は30で、選んだ仲間を必ず迎えられる
const wishCost=k=>U[k].ga==='ub'?30:10;
function wishView(){const k=G.wish&&U[G.wish]&&U[G.wish].ga?G.wish:null,p=G.wp||0;if(!k)return `<div class="gnote gwish"><div><b>ほしい子を、下から1体えらぼう</b><small>引いた回数がたまると、必ず来る（★★10回・★★★30回）</small></div></div>`;const c=wishCost(k),ok=p>=c;return `<div class="gnote gwish"><img src="${iconOf(k)}"><div><b>${nmS(k)}</b><div class="gbarw"><i style="width:${Math.min(100,p/c*100)}%"></i></div><small>${ok?'迎えられる！':'あと'+(c-p)+'回で、必ず来る'}</small></div><button id="gwishG" class="gbig" ${ok?'':'disabled'}>迎える</button></div>`}
function wishGet(){const k=G.wish,c=k&&wishCost(k);if(!k||(G.wp||0)<c)return;G.wp-=c;const q=gainR(k);G.wish=null;log('wishget',k);gSave();gaPg();bigReveal(k,U[k].ga==='ub',q.dup,()=>{},'迎えた！',gainT(q))}
function pullN(n){if(document.querySelector('#ggaR .gskip')||fkLock())return;const c=n===1?120:1200;if(!addFuku(-c,'合戦の福引'))return KG.ask('福玉が足りない',`あと ${(c-(mainS().gy||0)).toLocaleString()}個。福玉は、本編と共通。\nステージや奇譚をはじめて越える・今日のおつとめ・スタンプでもらえます。`,[['わかった']]);const out=[];for(let i=0;i<n;i++){const sx=seaNow(),r=roll(n>1&&i===n-1?(sx&&sx.ub11?'ub':true):false);if(r.k)Object.assign(r,gainR(r.k));else if(r.xp)G.xp+=r.xp;else G.orb[r.orb]+=r.n;out.push(r)}G.pulls+=n;G.wp=(G.wp||0)+n;log('ga',n);G.xp+=100*n;gSave();gaPg();snd('win');
 $('#ggaR').innerHTML='<h3 style="width:100%">引いた結果</h3>'+out.map(r=>r.k?`<span class="gpr ${U[r.k].ga||''}" data-k="${r.k}" data-dup="${r.dup?1:0}" data-t="${gainT(r)}"><img src="${iconOf(r.k)}"><b>${U[r.k].n}</b><small>${gainT(r)}</small></span>`:r.xp?`<span class="gpr"><b>経験 ${r.xp}</b></span>`:`<span class="gpr"><img src="${ap(ORB[r.orb].im)}"><b>${ORB[r.orb].n}×${r.n}</b></span>`).join('');top();$('#ggaR').scrollIntoView({behavior:'smooth',block:'start'});reveal()}
// ===== 技の見本：福引・図鑑・負けた画面で、その仲間の攻撃を動かして見せる（まだいない仲間は影） =====
const wzName=k=>WZA&&WZA.W[k]?WZA.W[k][2]:'',wzCv=(k,sil)=>`<canvas class="gwzc" data-wz="${k}"${sil?' data-sil="1"':''}></canvas>`;
function wzRun(root){if(!WZA)return;root.querySelectorAll('canvas[data-wz]').forEach((c,i)=>{const k=c.dataset.wz;WZA.demo(c,{k,img:imK(k),rng:U[k].rng,ar:U[k].ar,sil:!!c.dataset.sil,bg:(Object.keys(U).indexOf(k)*5)%12})})}
function wzPop(k,o={}){const O=o.O||owned(),d=U[k],has=!!O[k],bx=document.createElement('div');bx.className='gwzp';const wb=()=>d.ga&&feat('ga')?`<button data-pw="1" class="${G.wish===k?'on':''}">${G.wish===k?'ねらい中（押すとやめる）':'この仲間をねらう'}</button>`:'';
 const v=()=>{bx.innerHTML=`<div class="gwzb">${wzCv(k,!has&&!o.show)}<b>${has||o.show?(isTF(k)?'真・':'')+d.n:'？？？'}</b><p class="gwzn">とっておき<b>「${wzName(k)}」</b></p><small>${(d.st||[]).map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join('')}${(d.st||[]).length?'に強い　':''}${ROL[rolOf(k)].n}・だんご${cst(k)}<br>${d.r}</small>${has?`<p class="gwzs">Lv${stOf(k,O,o.s).L}${pwBar(k,O,o.s,o.tm)}</p><small>${o.s?'この節':'いつもの編成'}で出た時の強さ${(t=>t?`（${t}を含む）`:'')(enN(k,inTm(k,o.tm||(o.s?fieldTeam(o.s):G.team))))}</small>`:`<em>${whereOf(k)}</em>`}<div class="gbar">${o.wish||!has?wb():''}<button data-pc="1">とじる</button></div></div>`;wzRun(bx);bx.querySelector('[data-pc]').onclick=()=>bx.remove();const w=bx.querySelector('[data-pw]');if(w)w.onclick=()=>{G.wish=G.wish===k?null:k;log('wish',G.wish||'-');gSave();snd('coin');v();if(o.after)o.after()}};
 log('wz',k);document.body.appendChild(bx);v();bx.onclick=e=>{if(e.target===bx)bx.remove()}}
// 福引の演出：1枚ずつ表に返す。ふたつ星は金、みつ星は虹に光る
function bigReveal(k,ub,dup,done,tt,sub){if(!tt){const q=document.createElement('div');q.className='gbq'+(ub?' ub':'');q.innerHTML='<div class="gbqo"></div><p>なにが出るかな…</p>';document.body.appendChild(q);snd('dep');setTimeout(()=>{q.classList.add('gold');snd('coin')},600);if(ub)setTimeout(()=>{q.classList.add('rain');snd('cn')},1100);setTimeout(()=>{q.remove();bigReveal(k,ub,dup,done,ub?'みつ星！':'ふたつ星！',sub)},ub?1700:1200);return}const o=document.createElement('div');o.className='gbr'+(ub?' ub':'');o.innerHTML=`<div class="gbrr"></div><div class="gbrc"><p class="gbrt">${tt||(ub?'みつ星！':'ふたつ星！')}</p>${WZA?wzCv(k):`<img src="${iconOf(k)}">`}<b>${(isTF(k)?'真・':G.evo&&G.evo[k]&&canEvo(k)?'超・':'')+U[k].n}</b><small>${sub||(dup?'重なり ＋1（強くなった）':'あたらしい仲間！')}</small><p class="gwzn">とっておき<b>「${wzName(k)}」</b></p><i>「${U[k].say||'よろしく！'}」</i><em>タップでつぎへ</em></div>`;document.body.appendChild(o);wzRun(o);snd('cn');if(ub)setTimeout(()=>snd('win'),350);let end=false;const fin=()=>{if(end)return;end=true;o.remove();done()};setTimeout(()=>o.onclick=fin,500)}
let revT=0;function reveal(){const tok=++revT;const L=[...document.querySelectorAll('#ggaR .gpr')];if(!L.length)return;L.forEach(e=>e.classList.add('hide'));let i=0;const sk=document.createElement('button');sk.className='gskip';sk.textContent='すべて見る';$('#ggaR').appendChild(sk);
 const show=()=>{if(tok!==revT||!sk.isConnected)return;if(i>=L.length){sk.remove();return}const e=L[i++];if((e.classList.contains('ub')||e.classList.contains('ex'))&&e.dataset.k){bigReveal(e.dataset.k,e.classList.contains('ub'),e.dataset.dup==='1',()=>{e.classList.remove('hide');e.classList.add('pop');if(tok===revT&&sk.isConnected)setTimeout(show,200)},undefined,e.dataset.t);return}if(L.length===1&&e.dataset.k&&e.dataset.dup!=='1'){bigReveal(e.dataset.k,false,false,()=>{e.classList.remove('hide');e.classList.add('pop');if(sk.isConnected)sk.remove()},'ひとつ星！');return}e.classList.remove('hide');e.classList.add('pop');if(e.classList.contains('ub')){snd('win');snd('cn')}else if(e.classList.contains('ex'))snd('coin');else snd('dep');setTimeout(show,e.classList.contains('ub')?900:e.classList.contains('ex')?450:250)};
 sk.onclick=()=>{i=L.length;L.forEach(e=>{e.classList.remove('hide');e.classList.add('pop')});sk.remove()};setTimeout(show,300)}
function gaPg(){pg('gga');log('pg','ga');GA=gaR();$('#ggaTk').hidden=!(G.tk>0);$('#ggaTk').innerHTML='福引券で引く　×'+(G.tk||0)+'<br><small>★★以上が必ず出る</small>';$('#ggaTk').onclick=()=>{if(!(G.tk>0)||document.querySelector('#ggaR .gskip')||fkLock())return;G.tk--;const r=roll(true);if(r.k)Object.assign(r,gainR(r.k));G.wp=(G.wp||0)+1;log('tk',r.k);G.xp+=100;gSave();gaPg();snd('win');$('#ggaR').innerHTML='<h3 style="width:100%">引いた結果</h3>'+`<span class="gpr ${U[r.k].ga||''}" data-k="${r.k}" data-dup="${r.dup?1:0}" data-t="${gainT(r)}"><img src="${iconOf(r.k)}"><b>${U[r.k].n}</b><small>${gainT(r)}</small></span>`;reveal()};const f=x=>(x*100).toFixed(2)+'%';
 $('#ggaT').innerHTML=`<h3 class="gpuh">今週は、この子が出やすい</h3><div class="gpu2" id="ggaPu">${puNow().slice(0,2).map(k=>`<span>${wzCv(k)}<b>${nmS(k)}</b></span>`).join('')}</div>${seaNow()&&seaNow().ub2&&!seaNow().ub11?`<p class="gnote" style="background:#4a1f2a;color:#ffd8a8"><b>${seaNow().n}</b>：いまは<b>みつ星が2倍</b>出る（あと${seaLeft(seaNow())}日）</p>`:''}${seaNow()&&seaNow().ub11?`<p class="gnote" style="background:#4a1f2a;color:#ffd8a8"><b>${seaNow().n}</b>：10回引きの最後の1回は<b>みつ星が必ず出る</b>（あと${seaLeft(seaNow())}日）</p>`:''}${wishView()}<details class="gfine"><summary>？ 福引のきまり</summary><p class="gsub">今週のピックアップは ${puNow().map(k=>U[k].n).join('・')}（みつ星の中で3倍出やすい）。福玉は神器狩りと同じもので、ステージや奇譚をはじめて越える・おつとめ・スタンプ・大会でもらえる。1回120、10回1200（10回目はふたつ星以上が必ず出る）。かならず仲間が1体出る。1回ごとにおまけの経験100。同じ仲間が出たら、その仲間が＋1強くなる（＋10まで）。<br>ねらいの仲間：福玉でも福引券でも、1回引くごとに1たまる。ふたつ星は10、みつ星は30で迎えられる（迎えると、そのぶん減る）</p></details>
 <details><summary>提供割合（どれが、どのくらい出るか）</summary><p class="gsub"><b>10回目と福引券の1回だけ</b>は、${seaNow()&&seaNow().ub11?'10回目：みつ星 100%。福引券：':''}みつ星 ${f(GA[0].p)}・ふたつ星 ${f(1-GA[0].p)}（ひとつ星は出ない）。ほかの回は、下のとおり</p>${GA.map(g=>{const L=gaPool(g.k);const W=g.k==='ub'?ubW():L?L.map(k=>[k,1]):null,T=W?W.reduce((a,b)=>a+b[1],0):1;return `<p style="color:${YU?({ub:'#c2347f',ex:'#a85a00',ra:'#2a6f9a'})[g.k]:g.c}"><b>${g.n}　${f(g.p)}</b></p>`+(W?`<p class="gsub">${W.map(([k,w])=>U[k].n+' '+f(g.p*w/T)).join('　')}</p>`:'')}).join('')}</details>
 <div class="gunits">${[...gaPool('ub'),...gaPool('ex')].map(k=>`<span data-w="${k}" class="gu ${G.own[k]?'':'miss'} ${G.wish===k?'wish':''}"><img src="${iconOf(k)}"><b>${U[k].n.replace(/「.*」/,'')}</b><small>${G.own[k]?'＋'+(G.own[k]-1):'まだ'}</small></span>`).join('')}</div>`;
 if($('#gwishG'))$('#gwishG').onclick=wishGet;const again=()=>{const h0=$('#ggaR').innerHTML,pgE=$('#gga'),y=pgE.scrollTop;gaPg();$('#ggaR').innerHTML=h0;document.querySelectorAll('#ggaR .gskip').forEach(x=>x.remove());document.querySelectorAll('#ggaR .hide').forEach(x=>x.classList.remove('hide'));pgE.scrollTop=y};document.querySelectorAll('#ggaT [data-w]').forEach(e=>e.onclick=()=>wzPop(e.dataset.w,{wish:1,show:1,after:again}));{const e=$('#ggaPu');if(e){wzRun(e);e.querySelectorAll('canvas').forEach(c=>c.onclick=()=>wzPop(c.dataset.wz,{wish:1,show:1,after:again}))}}$('#gga1').innerHTML=`1回引く<small>福玉 120</small>`;$('#gga10').innerHTML=`10回引く<small>福玉 1,200</small>`;{const h=mainS().gy||0,q=c=>h<c?`あと${(c-h).toLocaleString()}`:`のこり ${(h-c).toLocaleString()}`;$('#ggaF').innerHTML=`福玉 <b>${h.toLocaleString()}</b>　本編と共通<br><small>1回引くと ${q(120)}　／　10回引くと ${q(1200)}</small>`}$('#gga1').onclick=()=>pullN(1);$('#gga10').onclick=()=>pullN(10);$('#ggaR').innerHTML=''}
// ===== 狸の旅：黄金狸を旅に出すと、経験・玉・福玉を持ち帰る（一度に1匹）=====
const TABI=[{h:1,gy:1},{h:3,gy:4},{h:8,gy:12}];
const maxArea=()=>{let a=0;for(const s of ST)if(story(s)&&G.clr[s.id])a=Math.max(a,s.a);return a};
function tabiGo(i){if(G.tabi)return;const t=TABI[i];G.tabi={end:Date.now()+t.h*3600e3,i,a:maxArea()};gSave();tabiView();}
function tabiGift(t){const T=TABI[t.i],xp=Math.round(250*T.h*(1+.3*t.a)),c=T.h;return {xp,c,gy:T.gy}}
function tabiGet(){const t=G.tabi;if(!t||Date.now()<t.end)return;const r=tabiGift(t),gy=commit(()=>{G.xp+=r.xp;G.st+=r.c;G.tabi=null;return addFuku(r.gy,'狸の旅のおみやげ')?r.gy:0});top();tabiView(`${ic('xp','+'+r.xp)}${ic('st','+'+r.c)}${gy?ic('fk','+'+gy):''}`)}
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
 let h=`<p class="gsub">押すと、技が見られる<br>仲間 ${have} / ${ks.length}　敵 ${Object.keys(se).length} / ${E2.length}　主 ${Object.keys(sb).length} / 12</p>`;
 for(const [n,f] of grp){const L=ks.filter(f);h+=`<h3>${n}　${L.filter(k=>O[k]).length}/${L.length}</h3><div class="gdexL">`+L.map(k=>{const d=U[k];return O[k]?`<div class="gdx" data-dx="${k}" style="--r:${ROL[rolOf(k)].c}"><img src="${iconOf(k)}"><b>${nmS(k)}</b></div>`:`<div class="gdx no" data-dx="${k}"><img src="${iconOf(k)}"><b>${d.kn?'奇譚':d.ga?'福引':d.evu||d.ul?'ステージ':'神器狩り'}</b></div>`}).join('')+'</div>'}
 h+=`<h3>敵</h3><div class="gdexL">`+E2.map((e,i)=>se[i]?`<div class="gdx" data-et="${[e.pr?'しるし「'+PRN[e.pr]+'」':'',e.fly?'空を飛ぶ':'',EAB[i]?EAB[i].t:''].filter(Boolean).join('　')||'ふつうの敵'}"><img src="${ap('e'+(i))}"><b>${e.n}</b></div>`:`<div class="gdx no"><img src="${ap('e'+(i))}"><b>？？？</b></div>`).join('')+'</div>';
 h+=`<h3>主</h3><div class="gdexL">`+BV().map((b,i)=>sb[i]?`<div class="gdx" data-et="大技「${BSK[i].n}」"><img src="${ap('b'+(i))}"><b>${b.n}</b></div>`:`<div class="gdx no"><img src="${ap('b'+(i))}"><b>？？？</b></div>`).join('')+'</div>';
 $('#gdexT').innerHTML=h;document.querySelectorAll('#gdexT [data-dx]').forEach(e=>e.onclick=()=>wzPop(e.dataset.dx));document.querySelectorAll('#gdexT [data-et]').forEach(e=>e.onclick=()=>toast('<b>'+e.querySelector('b').textContent+'</b>　'+e.dataset.et,3000));$('#gdexB').onclick=homePg}
function nextMain(){for(let i=0;i<ST.length;i++){const x=ST[i];if(!plain(x)||x.rule)continue;if(x.ch2&&!G.clr['12-4'])break;if(!G.clr[x.id])return i}return -1}
// 遊び方
const HELP=[['勝ち方','①はじめに「かまど」を上げる（だんごが速くたまるようになる）　②敵が来たら「壁」を出して、せき止める（壁がいないと、どんどん押しこまれる）　③壁のうしろから「斬り手」「遠く」でけずる　④だんごをためて「大物」を出す　⑤敵の隊長を倒すと「攻めどき」。仲間をまとめて出して、一気に押す'],['仲間の役割','<b style="color:#5aa9ff">壁</b>＝安くてかたい。攻撃はほとんどない。<b>敵を止められるのは壁だけ</b>なので、切らさずに出し続ける<br><b style="color:#ff8a5a">斬り手</b>＝攻撃が高いけれど、もろい。壁のうしろで使う<br><b style="color:#8fe07a">遠く</b>＝うしろから撃つ。空の敵にも届く<br><b style="color:#c99bff">助っ人</b>＝止める・治す・だんごをふやす<br><b style="color:#ffc83a">大物</b>＝高くて、なかなか出せない。出ると流れが変わる。'],['戦い方','下のボタンを押すと、だんごを使って仲間が出る。仲間は右へ歩いて、敵の城をこわせば勝ち。左の、自分の城がこわされたら負け。いちばん上の青と赤の棒が、城の体力。その下の帯は道の全体で、青が広がるほど勝っている。ボタンを長押しすると、その仲間の説明が出る'],['仲間はどこから来る？','神器狩りで集めた神器は、そのまま合戦の仲間になる（覚醒と重ねのぶん、レベルも上がる）。ほかに、ステージを越えると加わる仲間、福引の仲間、イベントと奇譚の仲間がいる。物語でも奇譚でも、同じ仲間を使える'],['とっておき','どの仲間も、出てすぐの攻撃と、そのあと5回に1回は「とっておき」を出す。金の輪がちぢんだら合図。いつもより強く、届く敵みんなに当たる。どんな技かは、図鑑で動かして見られる'],['一閃（いっせん）','敵の上を指でなぞると、カイが斬る。左上の炎を1つ使う。炎は少したつと、1つずつもどる。すぐに続けてなぞると「二の太刀」「三の太刀」と大きくなる。でも炎を使い切ると、大技を止められない'],['カイの神器','仲間として集めた神器を、カイも1つ持てる。持つ神器で一閃が変わる（火の道が残る・こおらせる・長くとどく・だんごがふえる など）。出陣の画面で選ぶ'],['大技を止める','強い敵が赤く光って輪が出たら、大技の合図。輪が消える前に、その敵を指でなぞって斬ると止まる。しばらく、こちらの攻撃がよく効く。奥義でも止まる'],['敵の隊長と攻めどき','敵は波になって来る。波の先頭の「隊長」は、大技で仲間をなぎはらう。右上の輪がひと回りすると、次の波が来る。隊長を倒すと「攻めどき」。少しの間、仲間がみんな速く強くなる'],['総攻撃（そうこうげき）','敵の城を半分けずると、大将が群れをつれて出てくる。奥義と炎を残しておこう。主がいるステージでは、主を倒すまで城は落ちない（錠の印）'],['だんごとかまど','だんごは時間でたまる。「かまど」を上げると、たまる速さと上限が上がる。はじめにかまどを上げると、あとが楽'],['奥義（おうぎ）','ボタンが光ったら撃てる。カイの技で敵をまとめてふっとばす。ステージを進むと、ほかの奥義も選べる'],['しるし（敵の頭の字）','鉄（てつ）・霊（れい）・空（そら）・蘇（よみがえり）・甲（こう）。そのしるしに「強い」仲間なら、傷が3倍で、受ける傷は半分。出陣の画面に、強い仲間が出る'],['空を飛ぶ敵','近くを斬る仲間は届かない。遠くから打つ仲間（届く距離150以上）か、空に強い仲間で'],['主','敵の城が削れると出てくる。それぞれの大技を持っている。倒すと敵の城が大きく揺らぐ'],['縁（えん）','決まった2体を一緒に編成すると、全体が少し強くなる。編成の画面に「あと1体で」が出る'],['奇譚（きたん）','物語とは別の、小さな地図。どれから挑んでもいい。出せる仲間は6体まで。地図ごとに<b>ふしぎなしかけ</b>が1つあり、遊び方が変わる。どんなしかけかは、一度戦うと「わかったこと」に書かれる。だれが役に立つかは、2回負けると教えてもらえる。「極（きわみ）」の敵は、そのしるしに強い仲間でないとほとんど効かない。4つ越えると、親玉が小さくなって仲間になり、「冠2」「冠3」に挑める。出せる仲間が減り、一度勝った仲間は残りのステージでお休みになるので、いろんな仲間を育てよう。新しい奇譚は毎週月曜に開き、水曜と金曜に1つずつふえる。開いている奇譚をぜんぶ越えると、月曜と金曜にかわる「お題」が始まる'],['強化と「次の一歩」','勝つと経験がたまる。「強化」で仲間のレベルを上げる。Lv10で進化（神器だけ）、Lv30で真の姿、そのあと本能'],['なかよし度','仲間みんなのレベルの合計。25ごとにごほうび、50ごとに気力の上限が1増える'],['雲のはしごと腕比べ大会','6-4のあとに開く。はしごはどこまでのぼれるか。大会は週替わりの相手に2分で点数を競う'],['奇譚の奥義と、親玉のわざ','奇譚では、奥義にしかけごとの使い道がつく。使いどきになると、ボタンの名前が変わる。4つ目のステージの親玉は、3秒ためてから大きなわざを出す。ボタンが「止めろ！」に変わったら、奥義で止めよう。止めると親玉がひるんで傷が2.4倍になり、奥義も早くもどる。止められないと、親玉が強くなる'],['福引','福玉で新しい仲間を引く。いつも仲間が1体出る。同じ仲間が出たら＋1強くなる。「ねらう」を押した仲間は、引いた回数がたまると必ず迎えられる。どれがどのくらい出るかは「提供割合」で見られる'],['毎日のこと','気力（きりょく）は1分に1回復。毎日のおみやげ・ログインスタンプ・おつとめ・修行・狸の旅・週替わりのイベントがある']];
function helpPg(){pg('ghelp');log('pg','help');const hi=k=>`<img src="${iconOf(k)}" alt="">`,row=(p,t,c)=>`<div class="hw"><span class="hwp">${p}</span><b style="--r:${c||'#ffd85a'}">${t}</b></div>`,en=`<img src="${ap('e0')}" alt="" style="transform:scaleX(-1)">`;
 $('#ghelpT').innerHTML=row(hi('bokuto')+hi('bhelm')+en,'壁で止める',ROL.wall.c)+row('<i class="hwb"></i>'+hi('bgreat'),'ためて、大物',ROL.big.c)+row(`<svg viewBox="0 0 60 40"><path d="M4 34Q34 26 56 4" fill="none" stroke="#ffd23a" stroke-width="7" stroke-linecap="round"/></svg>`+en,'なぞると、カイが斬る','#ff6a4a')+row(`<i class="hwc"></i><img src="${ap('b0')}" alt="">`,'赤い輪は、なぞって止める','#ff4a3a')+row('<i class="hwv"><u></u></i>','青が右まで届けば勝ち','#5aa9ff')+`<h3>もっと知る</h3>`+HELP.map(([h,t])=>`<details class="ghd"><summary>${h}</summary><p class="ghelp">${t}</p></details>`).join('')+(window.YU?`<h3>見た目</h3><div class="gts"><button data-yu="1" class="${YU?'on':''}">ゆるふわの国</button><button data-yu="0" class="${YU?'':'on'}">もとの絵</button></div><p class="ghelp">変わるのは絵と色と音だけ。強さや進み具合は同じ</p>`:'');document.querySelectorAll('#ghelpT [data-yu]').forEach(b=>b.onclick=()=>{gSave();window.YU.set(b.dataset.yu==='1');location.reload()});$('#ghelpB').onclick=homePg}
// なかよし度：持っている仲間全員のレベルの合計。25ごとにごほうび、50ごとに気力の上限+1
const RKS=25,rkGift=r=>r%100===0?{tk:1,t:'福引券1枚'}:{gy:r<500?10:20,t:'福玉'+(r<500?10:20)};
function rankNow(){const O=owned();let n=0;for(const k in O)n+=lvOf(k);return n}
function rankCheck(){const r=rankNow();G.rkv=r;const got=[];if(G.rk==null)G.rk=Math.max(0,Math.floor(r/RKS)*RKS-10*RKS);while(G.rk+RKS<=r&&got.length<200){G.rk+=RKS;const g=rkGift(G.rk);if(g.tk)G.tk=(G.tk||0)+g.tk;if(g.gy)addFuku(g.gy,'なかよし度'+G.rk+'のごほうび');got.push(g.t)}
 if(got.length)gSave();const e=$('#grank');if(e){const nx=G.rk+RKS;e.innerHTML=`<b>なかよし度 ${r}</b>　<small>仲間みんなのレベルの合計。あと${nx-r}で ${rkGift(nx).t}</small>`}return G.clr['2-2']?got:[]}
// しばらくして消える知らせ
let toT=0;function toast(h,ms){const e=$('#gdaily');e.hidden=false;e.innerHTML=h;e.onclick=()=>e.hidden=true;clearTimeout(toT);toT=setTimeout(()=>e.hidden=true,ms||4500)}
function homePg(){PF=PFN?PF:null;DGT='';const rg=rankCheck();tstView();misView();tabiView();pg('ghome');if(rg.length)toast(`<b>仲間が育ったごほうび！</b>　${(()=>{let g=0,t=0;for(const x of rg){const m=x.match(/福玉(\d+)/);if(m)g+=+m[1];else t++}return [g?'福玉+'+g:'',t?'福引券'+t+'枚':''].filter(Boolean).join('・')})()}`);
 {const n=nextMain(),e=$('#gnext');if(n>=0){const x=ST[n];e.innerHTML=`<b><small>${Object.keys(G.clr).length?'つづきから':'はじめる'}</small>${x.id}　${x.n}</b><span>出陣の準備へ ▶</span>`;e.onclick=()=>{WA=n<48?n>>2:12+((n-C2START)>>2);G.mtab=n<48?'st':'s2';prep(n)}}else{const ki=KT.findIndex((t,i)=>ktOpen(i)&&[0,1,2,3].some(k=>!G.clr[ktId(i,k,0)]&&ktStOpen(i,k,0)));if(ki>=0){const k=[0,1,2,3].find(k=>!G.clr[ktId(ki,k,0)]&&ktStOpen(ki,k,0)),q=ktSid(ki,k,0);e.innerHTML=`<b><small>つぎは</small>奇譚「${KT[ki].n}」</b><span>出陣の準備へ ▶</span>`;e.onclick=()=>{G.mtab='kt';KSEL=ki;prep(q)}}else{e.innerHTML='<b><small>つぎは</small>雲のはしご</b><span>'+((G.tw||0)+1)+'段目に挑む ▶</span>';e.onclick=()=>{G.mtab='end';towerSet((G.tw||0)+1);prep(TOWER)}}}}
 {const x=seaNow(),e=$('#gsea');if(e){e.textContent=x?`${x.n}　あと${seaLeft(x)}日`:''}}
 $('#gtoUp').hidden=!feat('up');$('#gtoGa').hidden=!feat('ga');$('#gtoUp').classList.toggle('dot',G.team.some(k=>canUp(k)));$('#gtoGa').classList.toggle('dot',(G.tk||0)>0||(mainS().gy||0)>=150);mapPg()}
// 戦いを始める
function go(sid){kiTick();const s=ST[sid];if(G.ki<s.ki){const m=mainS();KG.ask('気力が足りない',`いま ${G.ki}、この戦いは ${s.ki}。あと${s.ki-G.ki}分たつと、出陣できる（1分に1ずつもどる）。${(m.gy||0)>=30?`\n\n福玉30で、気力 ${G.ki} → ${KIMAX()} にもどせる。\n福玉は、本編と共通\n*福玉 ${fkT(30)}`:''}`,(m.gy||0)>=30?[['福玉30で、いま全部もどす',()=>{if(fkLock()||G.ki>=s.ki||!addFuku(-30,'合戦の気力を回復'))return;G.ki=Math.max(G.ki,KIMAX());G.kt=Date.now();gSave();top();prep(sid);toast(`気力が、${G.ki}にもどった`,2200)}],['待つ']]:[['わかった']]);return}if(!fieldTeam(s).length){KG.ask('仲間がいない','このステージに出せる仲間を、編成に入れよう。',[['わかった']]);return}
 if(s.daily!=null){const n=G.dtry[s.id]||0;if(n>=3){KG.ask('今日は、ここまで','この修行は1日3回。明日になると、また遊べます。',[['わかった']]);return}G.dtry[s.id]=n+1}
 G.ki-=s.ki;if(G.ki<KIMAX()&&G.ki+s.ki>=KIMAX())G.kt=Date.now();log('go',s.id);gSave();battle(sid,fieldTeam(s));{/* はじめての合戦だけ：敵の城を映して「こわせば勝ち」を見せてから、こちらの城へ。その間、戦いは進まない。何か呼んだら、すぐ始まる */const T=G.tip=G.tip||{};if(!T.it&&!T.dep&&plain(s)&&!Object.keys(G.clr).length){T.it=1;gSave();B.itr=0;B.stopT=2.3}}B.kn=know(s);B.ts=tsOf();GPT=0;pg('gbt');fit();
 $('#gunits').classList.toggle('six',B.team.length<=6);$('#gunits').dataset.n=B.team.length;B.team=byRol(B.team);$('#gunits').innerHTML=B.team.map(k=>`<button data-k="${k}" class="r-${rolOf(k)}${U[k].j?' jgb':''}" style="--r:${ROL[rolOf(k)].c}" aria-label="${U[k].n}">${U[k].j?'<i class="jgm">神</i>':''}${B.team.length>6&&nmC(k).length<7?`<u class="nm${nmC(k).length>4?' n5':''}">${nmC(k).length>4?'':`<i>${ROL[rolOf(k)].n[0]}</i>`}${nmC(k)}</u>`/* 7体から上は2段。役の色の帯に、名前を入れる（だれを出すかが、絵だけにならない） */:`<u>${ROL[rolOf(k)].n}</u>`}<img src="${iconOf(k)}"><b>${B.team.length<=6&&nmC(k).length<7?`<em class="${nmC(k).length>4?'n5':''}">${nmC(k)}</em>`:''}${U[k].c}</b><i class="cdn"></i></button>`).join('');$('#gmoney').innerHTML='<div class="mgb"><i></i><b></b></div>';
 document.querySelectorAll('#gunits [data-k]').forEach(b=>{let tm=0,lp=false,dn=0;const tip=$('#gtip');b.onpointerdown=()=>{lp=false;dn=1;GPT=1;tm=setTimeout(()=>{lp=true;const d=U[b.dataset.k];tip.hidden=false;tip.innerHTML=`<b>${(isTF(b.dataset.k)?'真・':G.evo&&G.evo[b.dataset.k]&&canEvo(b.dataset.k)?'超・':'')+d.n}</b>　<i class="rtg" style="--r:${ROL[rolOf(b.dataset.k)].c}">${ROL[rolOf(b.dataset.k)].n}</i>費用${cst(b.dataset.k)}　待ち${Math.round(d.cd)}秒<br>${ROL[rolOf(b.dataset.k)].t}<br>${d.r}`},450)};const up=()=>{clearTimeout(tm);setTimeout(()=>GPT=0,60);setTimeout(()=>tip.hidden=true,lp?1200:0)};b.onpointercancel=()=>{dn=0;up()};b.onpointerleave=()=>{dn=0;up()};b.onpointerup=e=>{up();if(!dn)return;dn=0;if(lp){lp=false;return}if(deploy(b.dataset.k))whyHide();else whyNo(b)};b.onclick=e=>{if(e.detail!==0)return;if(deploy(b.dataset.k))whyHide();else whyNo(b)};b.oncontextmenu=e=>e.preventDefault()});
 {const ok=!!G.clr['4-4']&&(!!G.clr[ST[sid].id]||!!ST[sid].dojo)&&!ST[sid].tower;const ab=$('#gauto');ab.hidden=!ok;ab.textContent='自動';ab.classList.remove('on');ab.onclick=()=>{B.auto=!B.auto;ab.classList.toggle('on',!!B.auto);ab.textContent=B.auto?'自動中':'自動'}}
 const tapB=(e,f)=>{let d=0;e.onpointerdown=()=>{d=1};e.onpointercancel=e.onpointerleave=()=>{d=0};e.onpointerup=()=>{if(d){d=0;f()}};e.onclick=q=>{if(q.detail===0)f()}};tapB($('#gwal'),()=>{if(!wallet())return;const T=G.tip=G.tip||{};snd('coin');for(const q of ['#gwal','#gmoney']){const e=$(q);e.classList.remove('wup');void e.offsetWidth;e.classList.add('wup')}if(!T.wu){T.wu=1;gSave();B.gd=null;B.call={t:'だんごが、速くたまる！',d:1.9};B.wuT=B.t+1.8}});$('#gx2').textContent=G.x2?'×2':'×1';KG.tap($('#gx2'),()=>{G.x2=!G.x2;log('x2',G.x2?1:0);gSave();$('#gx2').textContent=G.x2?'×2':'×1'});tapB($('#gcn'),()=>{if(cannon())B.cnFlash=.8});KG.tap($('#gquit'),()=>{if(!B||B.state!=='play'||document.querySelector('.kgo'))return;const B0=B,p0=B.pause;B.pause=1;KG.ask('退却する？','使った気力は、もどりません。',[['たたかいを続ける',()=>{if(B===B0)B.pause=p0}],['退却する',()=>{if(B!==B0||B.state!=='play')return;log('quit',Math.round(B.t));$('#grev').hidden=true;B.pause=0;B.quit=1;B.state='lose'}]])});
 fit(); // 出撃のボタンを並べたあとに測り直す（前に測ると、戦場の高さがずれて、なぞった所と当たる所がちがってしまう）
 last=0;bgmStart();if(!raf)raf=requestAnimationFrame(loop)}
/* 星の決まり（第14版で1か所に）：①勝つ ②自分の城の体力が50%以上 ③120秒以内。ごほうび（winAward）も、戦果の内わけ（starV）も、これだけを見る
   画面の数字は、届いていない物を、届いたように見せない：体力は切り捨て（49.99%→49%）、時間は切り上げ（120.01秒→121秒） */
const starOf=(t,hbf)=>[true,hbf>=.5,t<=120],hbTx=h=>h<.5?Math.max(1,Math.min(49,Math.floor(h*100+1e-9))):Math.floor(h*100+1e-9),tmTx=t=>t>120?Math.max(121,Math.ceil(t)):Math.ceil(t);
// 勝ったときのごほうび（本番と測る道具で同じものを使う）
const winAward=(s,t,hbf)=>commit(()=>winAward0(s,t,hbf));/* 初勝利・星・おつとめ・記録を、まとめて1回で書く */
function winAward0(s,t,hbf){let gy0=0;const so=starOf(t,hbf),was=s.tower?0:s.od?(G.od.d[s.k]?1:0):G.clr[s.id]||0,n=so.filter(Boolean).length;if(!s.tower&&!s.dojo&&!s.od)G.clr[s.id]=Math.max(was,n);let sg=0;
 if(plain(s)&&n>was){for(let q=Math.max(2,was+1);q<=n;q++)sg+=q===2?5:10;if(sg&&!addFuku(sg,'合戦 '+s.id+' ★'))sg=0}
 misAdd('win',1);if(s.daily!=null)misAdd('dly',1);
 const nu=Object.keys(U).filter(k=>U[k].ul===s.id&&!was);const nf=was?[]:UNL.filter(u=>u.at===s.id).concat(KT.filter(t=>t.open.clr===s.id).map(t=>({n:'奇譚「'+t.n+'」に挑める'+(s.id==='2-4'?'（どれからでも挑める小さな地図。ステージごとに効く仲間がちがう）':'')})));const tkg=!was&&s.bs!=null&&plain(s)?1:0;if(tkg)G.tk=(G.tk||0)+1;if(nf.some(u=>u.k==='ga'))G.tk=(G.tk||0)+1;for(const k of nu)if(G.team.length<10&&!G.team.includes(k))G.team.push(k);
 let xp=s.kt?Math.round(ktXp(s)*(was?.3:2)):s.tower?Math.round(600*(s.m0||s.m)):s.evw!=null?Math.round(300*(s.m0||s.m)):s.daily!=null?Math.round(DLY[s.daily].xp*(1+s.dq)*xpF()):Math.round(220*(s.m0||s.m)*(was?1:3)*xpS(s));xp=Math.round(xp*((seaNow()||{}).xp||1));G.xp+=xp+Math.round(xp*trB('xp'));
 if(s.tower){G.tw=Math.max(G.tw||0,s.fl);if(s.fl%10===0&&!(G.twg||{})[s.fl]){G.twg=Object.assign({},G.twg,{[s.fl]:1});const g3=20+s.fl;if(addFuku(g3,'雲のはしご '+s.fl+'段目'))gy0+=g3}}
 let tq=0;if(s.ch2){G.tr=G.tr||{};const q=n>=3?2:1;if((G.tr[s.id]||0)<q){G.tr[s.id]=q;tq=q}}
 let gy=0;if(!was&&plain(s)){gy=firstGy(s);if(!addFuku(gy,'合戦 '+s.id+' はじめて'))gy=0}
 if(s.evw!=null){const wk=weekNo();G.evc=G.evc&&G.evc.wk===wk?G.evc:{wk,d:{}};if(!G.evc.d[s.id]){G.evc.d[s.id]=1;const g2=EVQ[s.eq].gy;if(addFuku(g2,'イベント '+s.n))gy+=g2}const e=EVW[s.evw];G.evg=G.evg||{};if(s.eq===2&&!G.evg[e.n]){G.evg[e.n]=1;G.own[e.u]=(G.own[e.u]||0)+1;nu.push(e.u);if(G.team.length<10&&!G.team.includes(e.u))G.team.push(e.u)}}
 let kob=0;if(s.kt&&s.cr&&B)G.ktr=Object.assign({},G.ktr,{[s.id]:B.team.filter(k=>B.log.dep[k])});
 let odb=null;if(s.od&&!was){G.od.d[s.k]=1;if(addFuku(10,'お題'))gy+=10;if([0,1,2,3].every(k=>G.od.d[k])){G.tk=(G.tk||0)+1;odb={t:'お題、達成！',d:'ふたつ星以上の福引券1枚。月曜と金曜に、新しいお題になる'}}}
 if(s.kt&&!s.od&&!was&&!s.cr&&ktN(s.mi,0)===4&&U['k'+(s.mi+1)]){const q='k'+(s.mi+1);gain(q);nu.push(q);/* 編成をまだ自分で決めていない時は、いま出ている顔ぶれに足す（足す子だけの編成にしない） */const T0=G.kteam&&G.kteam.length?G.kteam:G.team.slice(0,6);if(T0.length<6&&!T0.includes(q))G.kteam=T0.concat(q)}
 if(s.kt&&!s.od&&!was){const g4=s.cr?10:s.k===3?30:15;if(addFuku(g4,'奇譚「'+s.n+'」'))gy+=g4;if(s.cr)kob+=2+s.cr*2;if(ktN(s.mi,s.cr)===4){G.tk=(G.tk||0)+(s.cr===1?0:1);const g5=s.cr===1?50:0;if(g5&&addFuku(g5,'奇譚「'+KT[s.mi].n+'」冠2'))gy+=g5}}
 let big=odb;if(s.kt&&!s.od&&!was&&ktN(s.mi,s.cr)===4&&s.cr<2)G.ktc=Object.assign({},G.ktc,{[s.mi]:s.cr+1});if(s.kt&&!s.od&&!was&&ktN(s.mi,s.cr)===4)big={t:'「'+KT[s.mi].n+'」'+(s.cr?'冠'+(s.cr+1)+' ':'')+'完！',d:(s.cr===1?'福玉+50':'ふたつ星以上の福引券1枚')+(s.cr<2?`。冠${s.cr+2}（${KTM[s.cr+1]}体で挑む）が開いた`:'。この奇譚をきわめた')};
 if(!was&&plain(s)&&s.k===3&&!s.rule){const A=window.A;if(!s.ch2&&s.id==='12-4'){if(addFuku(300,'第一章を終えた'))gy+=300;G.tk=(G.tk||0)+1;big={t:'第一章 完！',d:'第二章が開いた。福玉+300と、ふたつ星以上の福引券1枚'}}else if(s.ch2&&s.id==='真12-4'){if(addFuku(500,'第二章を終えた'))gy+=500;G.tk=(G.tk||0)+2;big={t:'第二章 完！',d:'福玉+500と、ふたつ星以上の福引券2枚。雲のはしごの上をめざそう'}}else{if(addFuku(50,(s.ch2?'真・':'')+A[s.a].n+'を制した'))gy+=50;G.ki=Math.max(G.ki,KIMAX());G.kt=Date.now();big={t:(s.ch2?'真・':'')+A[s.a].n+'を制した！',d:'福玉+50・気力が全回復！'}}}
 const ob=drops(s)+kob;G.st+=kob;return {n,so,was,xp,gy:gy+sg+gy0,nu,ob,mg:((B&&B.mg)||[]).slice(),tq,nf,big,tkg}}
// この戦いの立役者：いちばん斬った・いちばん受けとめた（役割のはたらきが見えるように）
const mvpV=()=>{const E=Object.entries(B.mv||{}).filter(([k])=>k!=='kai');if(!E.length)return '';const T=E.reduce((a,[,v])=>a+v[0],0)+((B.mv.kai||[0])[0]),a=E.slice().sort((x,y)=>y[1][0]-x[1][0])[0],g=E.slice().sort((x,y)=>y[1][1]-x[1][1])[0],G2=E.reduce((s,[,v])=>s+v[1],0),c=(k,t,v,col)=>`<span style="--r:${ROL[rolOf(k)].c}"><img src="${iconOf(k)}" alt=""><small>${U[k].j?'狩った神器が、':''}${t}</small><b>${nmS(k)}</b><em>${v}</em></span>`;return `<div class="gmvp">${a[1][0]>0&&T>0?c(a[0],'いちばん斬った','傷の'+Math.round(a[1][0]/T*100)+'%'):''}${g[1][1]>0&&g[0]!==a[0]?c(g[0],'いちばん受けた',Math.round(g[1][1]/G2*100)+'%'):''}</div>`};
// カイの手がら：自分の指でやったこと
const kaiDid=()=>{const l=B.log||{},L=[[l.kk,'一閃で倒した','体'],[l.sv,'城を守った','回'],[l.par,'大技を止めた','回'],[l.tg,'神器といっしょに斬った','回']].filter(x=>x[0]);return L.length?`<div class="gkd"><img src="${ap('h3')}" alt=""><b>カイの手がら</b>${L.map(x=>`<span>${x[1]} <b>${x[0]}</b>${x[2]}</span>`).join('')}</div>`:''};
/* ===== 戦果から、その場で強くする（第13版）=====
   ・強くできる仲間は growL の1つだけで数える。見出しの人数と、ならぶ仲間は、いつも同じ。いちばん活躍した子が先頭
   ・押すと、たしかめる窓（upPop）。見ただけでは、何も使わない。「強くする」1回で、育成Lvが1つだけ上がる
   ・合戦で効くのは「実戦Lv」＝育成Lv＋覚醒などの補正。どの画面でも、この2つを分けて出す */
const growL=(s,h)=>teamOf(s).filter(k=>U[k]&&canUp(k)).sort((a,b)=>capS(a,s)-capS(b,s)||(b===h)-(a===h)||upCost(lvOf(a))-upCost(lvOf(b)));
const bnsN=(k,O)=>{const o=(O||owned())[k]||{};return[o.aw&&'覚醒',o.sp&&'重ね',o.dup&&'重なり'].filter(Boolean).join('と')||'覚醒'};
const growS=(s,h)=>{const L=growL(s,h),n=L.length,m=L.filter(k=>!capS(k,s)).length;return !n?'仲間を強くする':m===n?`強くできる仲間　${n}体`:m?`強くできる仲間　${m}体　（上限 ${n-m}体）`:`育てられる仲間　${n}体　（この節では上限）`};
function growH(s,h){if(!feat('up'))return '';const L=growL(s,h),O=owned();
 if(L.length)return `<div class="ggr"><b>経験 ${G.xp.toLocaleString()}<small>強くしたい仲間を、えらぶ</small></b><div>${L.map(k=>`<button data-gr="${k}" style="--r:${ROL[rolOf(k)].c}">${k===h?'<i class="gmv">活躍</i>':''}<img src="${iconOf(k)}" alt=""><u>${nmC(k)}</u>${capS(k,s,O)?`<em class="cp">この節では上限</em>`:`<em>実戦Lv${effL(k,O)} → <b>${effL(k,O)+1}</b></em>`}<small>経験 ${upCost(lvOf(k)).toLocaleString()}</small></button>`).join('')}</div><i class="ggm" hidden></i></div>`;
 const T=teamOf(s).filter(k=>U[k]),n=T.filter(k=>lvOf(k)<MAXL2).sort((a,b)=>capS(a,s)-capS(b,s)||upCost(lvOf(a))-upCost(lvOf(b)))[0];if(!n)return T.length?'<div class="ggr"><b>みんな、いちばん上のLvまで育った</b></div>':'';const c=upCost(lvOf(n));return `<div class="ggr no"><img src="${iconOf(n)}" alt=""><span>あと経験 <b>${Math.max(0,c-G.xp).toLocaleString()}</b> で「${nmC(n)}」が ${capS(n,s,O)?'育つ（この節では上限）':`実戦Lv${effL(n,O)+1}`}</span><i><u style="width:${Math.floor(Math.min(1,G.xp/c)*100)}%"></u></i></div>`}
// いちばん活躍した仲間の、すぐ下に出す：強くできる／あと経験いくつ／もう上がらない
function heroUp(k,s){if(!k||!feat('up')||!owned()[k])return '';const L=lvOf(k),e=effL(k),c=upCost(L);if(L>=MAXL2)return `<p class="hgn">育成Lv${MAXL2}。もう、いちばん上まで育っている</p>`;
 if(capS(k,s))return `<button class="hgu no" data-gr="${k}"><b>この節では、もう上限の力</b><small>ほかの合戦のために育てる　経験 ${c.toLocaleString()}</small></button>`;
 return canUp(k)?`<button class="hgu" data-gr="${k}"><b>${nmC(k)}を、強くする</b><small>実戦Lv${e} → ${e+1}　経験 ${c.toLocaleString()}</small></button>`:`<button class="hgu no" data-gr="${k}"><b>あと経験 ${(c-G.xp).toLocaleString()} で、実戦Lv${e+1}</b><i><u style="width:${Math.floor(G.xp/c*100)}%"></u></i></button>`}
// 戦果の画面の、強くする所を、いまの経験と人数で書き直す（報酬や記録は、さわらない）
function growRun(s,h){const gr=$('#gresT'),d=gr.querySelector('.grd'),hu=gr.querySelector('.hgb');
 const re=()=>{top();if(d){d.querySelector('summary').textContent=growS(s,h);d.querySelector('.ggw').innerHTML=growH(s,h)}if(hu)hu.innerHTML=heroUp(h,s);bind();more()};
 // 画面の下にかくれている仲間の数
 const more=()=>{const m=d&&d.querySelector('.ggm');if(!m)return;const ft=gr.querySelector('.gstick'),y=ft?ft.getBoundingClientRect().top:innerHeight,n=d.open?[...d.querySelectorAll('[data-gr]')].filter(b=>b.getBoundingClientRect().top+30>y).length:0;m.hidden=!n;m.textContent=`▼ あと${n}体`;m.style.bottom=(ft?ft.offsetHeight-26:8)+'px'};
 const bind=()=>gr.querySelectorAll('[data-gr]').forEach(b=>b.onclick=()=>upPop(b.dataset.gr,{s,after:(k,ch)=>{re();const n=d&&d.querySelector('[data-gr="'+k+'"]');if(n)n.classList.add('up1');const r=$('#gresR');if(ch&&r&&!r.dataset.n&&!$('#gresN')){r.dataset.n=1;r.classList.add('grw');r.firstChild.textContent='強くなった！　もう一度'}}}));
 bind();if(d)d.ontoggle=()=>{if(d.open)d.scrollIntoView({block:'start',behavior:'smooth'});setTimeout(more,60)};const P=$('#gres');P.onscroll=more}
/* 強くする前の、たしかめる窓：この節の戦場で呼んだ時に、何がいくつ変わるか・経験をいくつ使って、いくつ残るか。数字は upV だけを通す（召喚した子の体力・攻撃と、同じ）。
   この節の上限に届いている子は、使う前に「変わらない」と言い切り、ほかの合戦での伸びを、下に分けて出す。えらべば、育てられる。
   見ていたLvとちがう時は何もしない。押したあと .6秒は受けつけない（連打で2回分へらない） */
function upPop(k,o={}){const bx=document.createElement('div');bx.className='gwzp';let lk=0;const f=n=>Math.round(n).toLocaleString();
 const ups=(a,b)=>`<dl class="ups">${[['攻撃','atk'],['体力','hp']].map(([n,x])=>`<div><dt>${n}</dt><dd>${f(a[x])}${b&&f(b[x])!==f(a[x])?` <i>→</i> <b>${f(b[x])}</b>`:''}</dd></div>`).join('')}</dl>`;
 /* 強くした直後（up）は、いま上がった分（前 → 後）を見せる。次の分は、ボタンの中に小さく出す */
 const v=up=>{const O=owned(),s=o.s,no=!canS(k,s),S=no?null:s,L0=lvOf(k),L=up?L0-1:L0,b=bonusOf(k,O),end=L0>=MAXL2,mx=!up&&end,A=upV(k,L,S,O),Z=mx?null:upV(k,L+1,S,O),c=upCost(L),c2=upCost(L0),ok=!end&&G.xp>=c2;
  /* cap＝この節では、1つ上げても変わらない。cap2＝その次も */
  const cap=!mx&&Z.L===A.L,cap2=!end&&upV(k,L0+1,S,O).L===upV(k,L0,S,O).L,el=cap&&[upV(k,L,null,O),upV(k,L+1,null,O)],en=enN(k,A.tm);
  const nt=[no?'':!S?'いつもの編成で出た時の強さ':!A.inn?'控えにいる。いまの編成に加えた時の強さ':'',en?`${en}を含む`:''].filter(Boolean).join('<br>');
  bx.innerHTML=`<div class="gwzb upw ${up&&!cap?'did':''}"><h3>${nmC(k)}${up?cap?'が、育った':'が、強くなった！':cap?'を、育てる':'を、強くする'}</h3><div class="upi"><img src="${iconOf(k)}" alt=""><p><small>実戦Lv</small><b>${A.L}</b>${mx?'':cap?'<i class="upc">上限</i>':`<i>→</i><b class="nx">${Z.L}</b>`}</p></div>`
   +(no?`<p class="upq">この節には、出られない${ktRest(s)[k]?'（お休み中）':''}<small>下は、ほかの合戦での強さ</small></p>`:cap?`<p class="upq">この節では上限のため、強さは変わりません</p>`:'')
   +ups(A,cap?null:Z)+(nt?`<p class="gsub upn">${nt}</p>`:'')
   +(cap?`<div class="upo"><b>ほかの合戦では　実戦Lv${el[0].L} → ${el[1].L}</b>${ups(el[0],el[1])}</div>`:A.L===L&&!b&&(mx||Z.L===L+1)?'':`<ul class="upd"><li>育成Lv<b>${L}${mx?'':` → ${L+1}`}</b></li>${b?`<li>${bnsN(k,O)}による補正<b>＋${b}</b></li>`:''}</ul>`)
   +(mx?`<p class="upx">育成Lv${MAXL2}。もう、いちばん上まで育っている</p>`:up?`<p class="upx">経験 <b>${f(c)}</b> を使った<small>${f(G.xp+c)} → ${f(G.xp)}</small></p>`:ok?`<p class="upx">経験 <b>${f(c)}</b> を使う<small>${f(G.xp)} → ${f(G.xp-c)}</small></p>`:`<p class="upx no">経験が、あと <b>${f(c-G.xp)}</b> たりない<small>いま ${f(G.xp)} ／ ${f(c)}</small></p>`)
   +`<div class="gbar"><button data-c="1">${cap&&!up?'やめる':'とじる'}</button>${end?'':`<button data-u="${L0}" class="${cap2?'':'gbig'}" ${ok?'':'disabled'}>${!ok?'経験不足':up?cap2?'さらに育てる':'もっと強くする':cap2?'それでも育てる':'強くする'}${up?`<small>${cap2?'この節では、変わらない':`Lv${upV(k,L0,S,O).L} → ${upV(k,L0+1,S,O).L}`}　経験 ${f(c2)}</small>`:''}</button>`}</div></div>`;
  bx.querySelector('[data-c]').onclick=()=>bx.remove();const u=bx.querySelector('[data-u]');if(u)u.onclick=()=>{if(Date.now()<lk||lvOf(k)!==+u.dataset.u||!doUp(k))return;lk=Date.now()+600;log('grw',k);gSave();snd(cap2?'dep':'win');v(1);if(o.after)o.after(k,!cap2&&!no)}};
 document.body.appendChild(bx);v();bx.onclick=e=>{if(e.target===bx&&Date.now()>=lk)bx.remove()}}
/* 節の仕かけに合わせた一言。すすめる仲間は、その時の編成にいる子だけ */
const stTip=s=>{const T=B.team.filter(k=>ruleOk(s.rule,k)),ar=T.find(k=>U[k].ar&&rolOf(k)!=='big')||T.find(k=>U[k].ar),wl=T.some(k=>WALLS.includes(k));return s.w.some(w=>w[4]==='rush')?ar?`大群が来る。${wl?'壁を先に出して、':''}まとめて斬れる${nmC(ar)}で、むかえうとう`:`大群が来る。${wl?'壁を先に出して、':''}カイの一閃${(s.rule||{}).nocn?'':'と奥義'}で、まとめて斬ろう`:s.w.some(w=>w[4]==='amb')?`うしろから奇襲が来る。城の近くにも、${wl?'壁':'仲間'}を残しておこう`:s.w.some(w=>EAB[w[1]]&&EAB[w[1]].warp)?`壁を飛びこえる敵がいる。城の近くにも、${wl?'壁':'仲間'}を残しておこう`:s.rule&&s.rule.tl&&B.t>=s.rule.tl?'時間切れ。だんごをためておいて、いっぺんに押そう':''};
const bsTip=s=>{const T=B.team.filter(k=>ruleOk(s.rule,k)),bg=T.filter(k=>rolOf(k)==='big'&&cst(k)<=wTop()).sort((a,b)=>cst(a)-cst(b))[0],at=T.filter(k=>rolOf(k)!=='big'&&!WALLS.includes(k)).sort((a,b)=>cst(b)-cst(a))[0],wl=T.find(k=>WALLS.includes(k)),h=wl?`${nmC(wl)}で止めているあいだに、`:'';return bg?`${cst(bg)>wCap(B.w)?'先に「かまど」を上げよう。':''}${h}だんごをためて、${nmC(bg)}を出そう`:at?`${h}${nmC(at)}を切らさずに呼ぼう。カイも、なぞって助けられる`:'カイが敵をなぞって、時間をかせごう'};
/* 福玉の欄：この戦いの間に、本当に足し引きした分（B.fkl。addFuku が書く）だけから作る。残高は、記録の今の数。
   出入りは、起きた順のまま（足すのと使うのは、どちらが先の事もある）。残高は、はじめの出入りの前 → さいごの出入りの後（帳面に残した、その時の本当の数）。
   v=1（勝ちの画面）は、獲得の数が上の「福玉」の欄にもう出ているので、使っていない時は残高だけにする */
/* この戦いの間にそろった、今日のおつとめ。勝っても負けても、その戦いの画面にだけ出す（福玉の数は、上の内わけに1回だけ） */
const mgV=()=>(B.mg||[]).map(x=>`<p class="gsub">おつとめ達成：${x}</p>`).join('');
const FKW=w=>/ はじめて$/.test(w)?'はじめての勝利':/ ★$/.test(w)?'星のごほうび':/^合戦のおつとめ/.test(w)?'おつとめ':/立て直す$/.test(w)?'立て直し':w,fkSum=()=>(B.fkl||[]).reduce((a,x)=>a+Math.max(0,x[0]),0),
fkV=v=>{B.fkw='';const L=B.fkl||[],g=fkSum(),u=L.reduce((a,x)=>a-Math.min(0,x[0]),0),f=n=>n.toLocaleString();if(!g&&!u)return'';const M={};for(const [n,w] of L){const k=FKW(w)+(n<0?'-':'');M[k]=(M[k]||0)+n}const K=Object.entries(M),a=L[0][2]-L[0][0],h=L[L.length-1][2];B.fkw=g?fkUse(h):'';/* 使い道の一言は、下の帯の中に出す（第18版）。仲間が増えた時など、中身が長い画面では「続き」の下にかくれていた */
  return `<p class="fkr"><b class="${u||!v?'al':''}">${g&&(u||!v)?`<u>獲得 ＋${f(g)}</u>`:''}${u?`<u>使用 −${f(u)}</u>`:''}<u>共通残高 ${f(a)} → <em class="${h<a?'dn':''}">${f(h)}</em></u></b><span>${K.map(([k,n])=>`<u>${k.replace(/-$/,'')} ${n<0?'−'+f(-n):f(n)}</u>`).join('')}</span></p>`},
/* 使い道は、いまできる事を、種類ごとに1度だけ（L まだ福引が使えない・F 今日は無料で1回・P 福玉で引ける・X 狙いの神器と交換・N あと少し）。押す物にはしない。まだ行けない所へは誘わない。
   印（G.tip.fks）は、字が本当に読める所（下の帯の上）に0.8秒いてから付ける（fkSee）。見ないで次へ進んだ人には、つぎに福玉をもらった時にもう一度出す。
   前の版の印 fk：1＝L、2＝使えるようになった後の一言を見た（F・P を見た事にする。X は、まだ） */
fkSn=k=>{const t=G.tip||{},o=t.fks||'';return o.includes(k)||k==='L'&&t.fk>=1||k!=='X'&&t.fk>=2},
fkUse=h=>{if(B.sim)return'';const s=mainS(),on=TST||gyUse(s),d=new Date(),td=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),j=s.aim,ex=j&&J[j]&&!(s.inv||[]).concat(s.mi||[]).some(i=>i.j===j)&&!(((s.frag||{})[j]||0)>=FRAG);
 const k=!on?'L':['X','F','P','N'].find(q=>q==='X'?h>=GEX&&!fkSn('X'):q==='F'?s.gfd!==td&&!fkSn('F'):q==='P'?h>=GC1&&!fkSn('P'):h<GC1&&s.gfd===td&&!['N','F','P','X'].some(fkSn));if(!k||fkSn(k))return'';
 return `<p class="fku" data-fk="${k}">${{L:()=>`<u>${A[1].n}をクリアすると、</u><u>本編の福引に使える</u>`,X:()=>`<u>本編で${ex?`「${J[j].n.replace(/^.*「(.+)」$/,'$1')}」と`:'、ほしい神器1つと'}</u><u>交換できる（福玉${GEX}）</u>`,F:()=>'<u>本編の福引が、</u><u>今日は1回無料で引ける</u>',P:()=>`<u>本編の福引が、</u><u>${h>=GC10?'10連で':Math.floor(h/GC1)+'回'}引ける</u>`,N:()=>`<u>あと${GC1-h}で、</u><u>本編の福引が1回引ける</u>`}[k]()}</p>`},
fkSee=()=>{const e=$('#gresT .fku');if(!e)return;let n=0;const T=setInterval(()=>{if(!e.isConnected||$('#gres').hidden)return clearInterval(T);const r=e.getBoundingClientRect(),b=e.closest('.gstick')?null:$('#gresT .gstick'),dn=b&&b.querySelector('.gdn'),lo=b?b.getBoundingClientRect().top-(dn&&!dn.hidden?26:0):innerHeight,t=$('#gtop'),hi=t?t.getBoundingClientRect().bottom:0;n=!document.hidden&&r.height>0&&r.top>=hi-1&&r.bottom<=lo+1&&!document.querySelector('.kgo')?n+1:0;if(n<4)return;clearInterval(T);const g=G.tip||{},k=e.dataset.fk;G.tip=Object.assign({},g,{fks:(g.fks||'')+k+(k==='X'?'P':'')});gSave()},200)};
function result(){$('#grev').hidden=true;const s=B.s,win=B.state==='win';const newMemo=s.gm&&SHI&&!(G.ktk||{})[s.mi]&&(win||B.t>15);if(newMemo){G.ktk=Object.assign({},G.ktk,{[s.mi]:1});gSave()}const memo=s.gm&&SHI&&(newMemo||!win)?`<p class="gmemo"><b>${newMemo?'わかったこと':'しかけ'}：${SHI.SK[s.gm.k].n}</b>${SHI.SK[s.gm.k].t}</p>`:'';log(win?'win':'lose',[s.id,Math.round(B.t),B.team.join('.'),+(B.eb.hp/B.eb.max).toFixed(2),B.auto?1:0]);let h='';const HK=(heroK()||{}).k||null;snd(win?'win':'lose');
 if(s.dojo){const dj=djNow(),sc=Math.round(B.score||0),nb=sc>dj.best;if(nb)dj.best=sc;const got=[];commit(()=>{while(dj.got<DJT.length&&dj.best>=DJT[dj.got].s){const g=DJT[dj.got].g;if(g.gy)addFuku(g.gy,'腕比べ大会');if(g.st)G.st+=g.st;if(g.tk)G.tk=(G.tk||0)+g.tk;got.push(DJT[dj.got].t);dj.got++}});const xp=Math.min(20000,Math.round(sc/20));G.xp+=xp;gSave();
  h=`<h2>${win?'それまで！':'城が落ちた…'}</h2><p style="font-size:28px;color:#ffd85a"><b>${sc.toLocaleString()}</b> 点</p><p>${nb?'今週の最高点！':'今週の最高 '+dj.best.toLocaleString()+' 点'}　経験 +${xp}</p>${got.map(t=>`<p class="gnew">ごほうび：${t}</p>`).join('')}<p class="gsub">${dj.got<DJT.length?'次のごほうび：'+DJT[dj.got].s.toLocaleString()+'点で'+DJT[dj.got].t:'今週のごほうびは全部もらった'}</p>${fkV()}${mgV()}`}
 else if(win){const O0=owned(),r=winAward(s,B.t,B.hb.hp/B.hb.max),nw=r.nu.filter(k=>!O0[k]);
  h=(s.kt&&s.e?`<div class="gochi" style="background-image:linear-gradient(${SHD}.25),${SHD}.8)),url(${ap('g'+(s.a))})"><h2>勝った！</h2><div class="gochiT">${B.team.slice(0,4).map(k=>`<img src="${iconOf(k)}">`).join('')}</div>${s.e.split('/').map(t=>`<p>${t}</p>`).join('')}</div>`:winHd(s)+(plain(s)?starV(r,B.t,B.hb.hp/B.hb.max):''))
   +nw.map(k=>`<button class="hrow nw ${nw.length<2?'jn':''} sq" style="--d:.12s" data-dx="${k}"><span class="hri"><img src="${iconOf(k)}" alt=""></span><span><b>${nmC(k)}が、仲間になった！</b><small>${ROL[rolOf(k)].n}・${G.team.includes(k)?`編成に入った<br>だんご${cst(k)}で呼べる`:'控えにいる。編成に加えると、呼べる'}</small></span><i class="ar">技</i></button>`).join('')+heroV(nw.length===1)
   +(r.big?`<div class="gbigwin"><b>${r.big.t}</b><small>${r.big.d}</small></div>`:'')
   +`<dl class="rw3 sq" style="--d:.75s">${plain(s)?'':`<div><dt>時間</dt><dd>${tmTx(B.t)}秒</dd></div>`}<div><dt>経験</dt><dd>+${r.xp.toLocaleString()}</dd></div>${fkSum()?`<div><dt>福玉<small>（本編共通）</small></dt><dd>+${fkSum()}</dd></div>`:''}${r.ob&&feat('evo')?`<div><dt>進化石</dt><dd>+${r.ob}</dd></div>`:''}</dl>${fkV(1)}`
   +(r.nf||[]).map(u=>`<p class="gnew" style="background:#1f3a4a">新しくできること：<b>${u.n}</b></p>`).join('')+(r.tkg?'<p class="gnew" style="background:#4a1f4a">主をはじめて倒した：<b>福引券1枚</b></p>':'')+(r.tq?`<p class="gnew">お宝「${TR[s.a].n}」の${r.tq===2?'金':'銅'}を手に入れた！</p>`:'')+mgV()
   +growD(s,HK)+recD(`<p>倒した敵 ${B.kills}体</p>${kaiDid()}${mvpV()}${memo}`)}
 else{const q=B.quit,hint=stTip(s);if(s.kt){G.ktl=Object.assign({},G.ktl,{[s.id]:((G.ktl||{})[s.id]||0)+1})}const bt=s.tower||s.dojo||q?'':better(s),wv=s.dojo||s.tower||!know(s)?'':wantView(s,B.team);
  const e=Math.min(99,Math.round(100-B.eb.hp/B.eb.max*100)),w=Math.max(0,Math.min(100,Math.round((USP-(B.far||USP))/(USP-EBASE_Y-60)*100)));
  h=`<div class="phd rlz" style="background-image:linear-gradient(${SHD}.15),${SHD}.55) 75%,${YU?'#fff4e4':'#0b0811'}),url(${ap('g'+(s.a))})"><small>${/^[\d真]/.test(s.id)&&!s.kt?s.id+'　':''}${s.n}</small><h2>${q?'退却した':'負けた…'}</h2><img src="${ap(s.bs!=null?'b'+s.bs:'e'+s.w.slice().sort((a,b)=>EV()[b[1]].hp-EV()[a[1]].hp)[0][1])}" alt="">${e>0?`<p>敵の城を <b>${e}%</b> けずった</p>`:w>=5&&B.kills?`<p>${w>=90?'敵の城の、すぐ手前まで進んだ':`敵の城までの道を <b>${w}%</b> 進んだ`}</p>`:''}</div>${bt}`
   // 退却した時は、負けたわけを決めつけない（自分でやめただけかもしれない）
   +(q?'':(t=>t?`<p class="gq">${t}</p>`:'')(playTip()||hint||(wv?'':bsTip(s))))
   +fkV()+mgV()+wv+growD(s,HK)+recD(`<p>倒した敵 ${B.kills}体　${Math.round(B.t)}秒</p>${kaiDid()}${mvpV()}${memo}${B.wgo&&!B.wst?'<p class="gmemo"><b>親玉のわざ</b>赤く光って輪が出たら、消える前になぞって斬ると止まる。奥義をうつ、凍らせる、ふっとばすでも止まる。止めると、しばらくよく効く</p>':''}`)}
 const sid0=B.sid,nxt=(()=>{if(s.od){for(let k=1;k<4;k++)if(!G.od.d[(s.k+k)%4])return ODS+(s.k+k)%4;return -1}if(s.kt){for(let k=1;k<=4;k++){const q=ktSid(s.mi,(s.k+k)%4,s.cr);if(!G.clr[ST[q].id]&&ktStOpen(s.mi,(s.k+k)%4,s.cr))return q}return -1}if(!plain(s))return -1;for(let i=sid0+1;i<ST.length;i++){const x=ST[i];if(!plain(x)||!!x.ch2!==!!s.ch2)return -1;if(!x.rule)return G.clr[x.id]!=null||true?i:-1}return -1})();
 const nm=i=>{const x=ST[i];return (/^[\d真]/.test(x.id)&&!x.kt?x.id+'　':'')+x.n},nx=win&&nxt>=0;
 h+=`<div class="rbt gstick"><i class="gdn" hidden>▼ 続き</i>${B.fkw||''}${nx?`<button id="gresN" class="gbig">次の合戦へ<small>${nm(nxt)}</small></button>`:`<button id="gresR" class="gbig">${win?'もう一度':'編成を見て再挑戦'}<small>${nm(sid0)}　準備の画面へ</small></button>`}<button id="gresH">${mBack()}</button><div class="rsm">${nx?'<button id="gresR">もう一度</button>':''}<button id="gresM">地図へ</button></div></div>`;
 const gr=$('#gresT'),on=(i,f)=>{const e=$('#'+i);if(e)e.onclick=f},qa=(q,f)=>gr.querySelectorAll(q).forEach(b=>b.onclick=()=>f(b));gr.innerHTML=h;$('#gresB').hidden=true;pg('gres');wzRun(gr);fkSee();gr.className=win&&!calmV()?'sqn':'';gr.onpointerdown=()=>{gr.className='';gr.onpointerdown=null};{const P=$('#gres'),dn=gr.querySelector('.gdn'),f=()=>{dn.hidden=P.scrollHeight-P.scrollTop-P.clientHeight<18};P.scrollTop=0;f();P.addEventListener('scroll',f,{passive:true})}
 on('gresM',()=>{B=null;homePg()});on('gresR',()=>{B=null;PF=null;if(s.tower)towerSet(s.fl);prep(sid0)});on('gresN',()=>{B=null;PF=null;prep(nxt)});on('gresH',toMain);growRun(s,HK);
 qa('[data-hunt]',b=>goHunt(b.dataset.hunt,s));qa('[data-in]',b=>{log('swap',b.dataset.in);B=null;joinT(sid0,b.dataset.in)});qa('[data-dx]',b=>wzPop(b.dataset.dx,{show:1}));
 qa('[data-wish]',b=>{G.wish=b.dataset.wish;log('wish',G.wish);gSave();gr.querySelectorAll('[data-wish]').forEach(x=>{const on=x.dataset.wish===G.wish;x.classList.toggle('on',on);x.textContent=on?'ねらい中':'ねらう'})})}
// 本編の、いまの狩場の名前つきの「もどる」
const mBack=()=>{const m=mainS(),A=window.A,a=A&&A[m.area]?A[m.area].n:'';return `本編${a?`「${a}」`:''}に戻る`};
// たたんでおく所：強くできる仲間・くわしい記録
const growD=(s,h)=>{const t=growH(s,h);return t?`<details class="rfd grd"><summary>${growS(s,h)}</summary><div class="ggw">${t}</div></details>`:''},recD=t=>`<details class="rfd"><summary>くわしい記録</summary>${t}</details>`;
/* 勝利の主役：いちばん働いた仲間を1体と、その実際の手柄を1つ。はたらいた記録（B.mv＝[あたえた傷, 受けとめた傷]）がない子は、主役にしない。
   斬った割合が大きければ斬った手柄、そうでなければ受けとめた手柄。どの仲間も働いていなければ、カイ */
function heroK(){const E=Object.entries(B.mv||{}).filter(([k])=>k!=='kai'&&U[k]),K=(B.mv&&B.mv.kai||[0])[0],T=E.reduce((a,[,v])=>a+v[0],0)+K,R=E.reduce((a,[,v])=>a+v[1],0),a=E.slice().sort((x,y)=>y[1][0]-x[1][0])[0],g=E.slice().sort((x,y)=>y[1][1]-x[1][1])[0],da=a&&T?a[1][0]/T:0,gr=g&&R?g[1][1]/R:0;if(da<=0&&gr<=0)return null;const at=da>=.3||da>=gr*.5;return{k:(at?a:g)[0],at,p:Math.round((at?da:gr)*100),kai:at&&K>a[1][0]}}
// 見出し。押し返して勝った時は、どこから押し返したかを言う
const winHd=s=>{const b=backUp();return `<h2 class="rsh ${b?'bk':''}"><small>${/^[\d真]/.test(s.id)&&!s.kt?s.id+'　':''}${s.n}</small><u>${b?'大逆転！':'勝利！'}</u></h2>${b?`<p class="rbk">城の体力 <b>${hbTx(b)}%</b> から、押し返した！</p>`:''}`};
/* 星の内わけ：3つの条件を1つずつ、絵・こんどの数字・星で。前までの最高は、下に小さく分ける */
const SVI={w:'<path d="M6 21V3l13 5-13 5" fill="#ff7a4a"/>',c:'<path d="M4 21V9h3V6h3v3h4V6h3v3h3v12h-6v-5h-4v5z" fill="#7fb6ff"/>',t:'<circle cx="12" cy="13" r="8" fill="#fff"/><path d="M12 8v5l3 2M10 2h4" fill="none"/>'};
const starV=(r,t,h)=>`<div class="rst">${[['w','勝った',''],['c',`城の体力 <b>${hbTx(h)}%</b>`,'50%以上'],['t',`<b>${tmTx(t)}秒</b>`,'120秒以内']].map(([k,a,c],i)=>`<div class="${r.so[i]?'on':''} sq" style="--d:${.25+i*.16}s"><i>★</i><svg viewBox="0 0 24 24" stroke="rgb(90,52,32)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${SVI[k]}</svg><span>${a}</span><small>${c?c+(r.so[i]?'':'で星'):'星を1つ'}</small></div>`).join('')}</div>${r.was&&r.was!==r.n?`<p class="rwas sq" style="--d:.7s">${r.n>r.was?'最高を更新！　':'いままでの最高　'}<i>${'★'.repeat(r.was)}${'☆'.repeat(3-r.was)}</i>${r.n>r.was?` → <i>${'★'.repeat(r.n)}${'☆'.repeat(3-r.n)}</i>`:''}</p>`:''}`;
function heroV(sm){const l=B.log||{},H=heroK();
 if(!H)return l.kk||l.tg?`<div class="rhero ${sm?'sm':''} sq" style="--d:.3s"><div class="rhp"><img src="${ap('h5')}" alt=""></div><b>カイが、活躍！</b><p>一閃で倒した敵 <u>${l.kk||0}</u>体</p></div>`:'';
 const {k,at,p}=H,m=mainS(),own=U[k].j&&((m.inv||[]).some(i=>i.j===U[k].j)||(m.jdex||{})[U[k].j]),n=(B.tgk||{})[k]||0;
 return `<div class="rhero ${sm?'sm':''} sq ${backUp()?'joy':''}" style="--d:.3s"><div class="rhp">${own?`<img class="j" src="${kzIm(k)}" alt=""><i>→</i>`:''}<img src="${iconOf(k)}" alt="${U[k].n}"></div><b>${H.kai?`仲間では、${nmC(k)}が活躍！`:`${nmC(k)}が、いちばん活躍！`}</b><p>${at?'与えたダメージの':'敵の攻撃を受けとめた'} <u>${p}%</u></p>${n?`<small>カイとの、いっしょ斬り ${n}回</small>`:''}<div class="hgb">${heroUp(k,B.s)}</div></div>`}
// ===== 始める =====
function init(){gLoad();document.querySelectorAll('#gtop [data-ic]').forEach(e=>{const k=e.dataset.ic;e.firstChild.src=IC[k];e.onclick=()=>toast(`${ic(k,'')}<b>${ICN[k][0]}</b>：${ICN[k][1]}`,2600)});kiTick();cv=$('#gcv');cx=cv.getContext('2d');addEventListener('resize',()=>{if(B){fit();draw()}});if(window.ResizeObserver)new ResizeObserver(()=>{if(B&&cv.clientHeight&&(Math.abs(cv.clientHeight-H)>.6||Math.abs(cv.clientWidth-W)>.6)){fit();draw()/* 大きさを変えると絵が消える。その場で描き直す（1コマもまっ白にしない） */}}).observe(cv);
 // なぞる＝一閃（操作はこれだけ）
 const at=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},fire=()=>{const p=drag.p,a=inv(...p[0]),b=inv(...p[p.length-1]),ju=drag.ju||drag.su,je=drag.je;drag=null;if(!B||B.state!=='play'||B.pause)return;EYE=1;let hitN;try{hitN=slash(a[0],a[1],b[0],b[1],ju,je)}finally{EYE=0}if(hitN){G.tip=G.tip||{};G.tip.sl=1}else if(B.sl<1){B.slN=.5}},span=()=>{const p=drag.p,l=p[p.length-1];return Math.hypot(l[0]-p[0][0],l[1]-p[0][1])};
 cv.addEventListener('pointerdown',e=>{if(!B||B.state!=='play'||B.pause)return;const q=at(e);drag={id:e.pointerId,p:[q],su:HV.notg?null:seenA(...q)}});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;drag.p.push(at(e));if(drag.p.length>40)drag.p.splice(1,1);if(span()>=Math.min(300,W*.66))fire()});
 addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;if(span()>=34)return fire();drag=null});addEventListener('pointercancel',()=>drag=null);
 $('#gtoUp').onclick=upPg;$('#gtoHelp').onclick=helpPg;$('#gtoDex').onclick=dexPg;$('#gtoGa').onclick=gaPg;$('#ggaB').onclick=homePg;$('#gtoTeam').onclick=()=>teamPg(homePg);$('#gupB').onclick=homePg;$('#gback').onclick=()=>toMain();{const mt=()=>$('#gmute').textContent=VO('m')||VO('s')?'♪':'♪×';mt();$('#gmute').onclick=()=>{KG.settings();KG.on=[mt,()=>snd('dep')]}};
 // 開いたときは入り口から。タイトルの「いまだけ」から来たときは、その部屋へ
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 if(YU){document.querySelectorAll('img[src^="art/"]').forEach(i=>{const m=/art\/(\w+)\.webp$/.exec(i.getAttribute('src')),q=m&&YU.path(m[1]);if(q)i.src=q});if(/[?&]pr=1/.test(location.search))G.yi=1;else if(!G.yi&&(!navigator.webdriver||/[?&]yi\b/.test(location.search)))YU.intro(()=>{G.yi=1;gSave()})}G.mtab=/[?&]ima\b/.test(location.search)?'ev':'';const QA=new URLSearchParams(location.search),dg=daily();if(dg)DGT=dailyLn(dg);if(QA.get('pr')==='1'){try{history.replaceState(null,'',location.pathname+'?pr=1'+(QA.get('st')?'&st='+encodeURIComponent(QA.get('st')):'')+(TST?'&test':''))}catch(e){}arrive(QA)}else homePg();misView();stampView(dg&&dg.st);if(dg){top();if(!$('#ghome').hidden){DGT='';toast(dailyTxt(dg),6000)}}setInterval(()=>{if(!B&&$('#ghome').hidden){top();if(PKS&&!$('#gprep').hidden)prepK(PKS)}if(!B&&!$('#ghome').hidden){const dg2=daily();if(dg2){stampView(dg2.st);homePg();toast(dailyTxt(dg2),6000)}top();if(!document.querySelector('#gtabi button'))tabiView()}},1000)}
if(WZA)WZA.bind({im});
if(SHI)SHI.bind({clone:(u,o)=>Object.assign(new Act(u),o),B:()=>B,EY:EBASE_Y,ESP,BY:()=>BASE_Y,USP:()=>USP,mkEnemy,die,knock,snd,front:frontY,cap:()=>wCap(B.w),wall:k=>WALLS.includes(k),U,PRN});
window.GS={viewTick,haltNow:()=>haltNow(),gateX,hintC:()=>hintC(),go,goHunt:k=>goHunt(k,ST[PF?PF.sid:0]),joinT,wY,upV,upPop,capS,eye:v=>{EYE=v},stOf,gainR,gainT,mkT:(k,L,tm)=>{/* 試験用：実戦と同じ作り方で1体 */const b=B;B={team:tm};try{return mkUnit(k,L)}finally{B=b}},weekNo,score,HV,fieldN,onLine,cst,hy,vY,botKai,TN,tune,U0,rolOf,ROL,wCap,wRate,mkEnemy,mkBoss,kzOf,kzHave,kzBest,imK,sgOf,WZA,inv,V,poseOf,homePg,meyasu0,slash,halt,windOf,SLM,sx,sy,zOf,coming,TST,SHI,tstFill,playTip,ODS,odSet,odOpen,prep,homePg,fieldTeam,ktRest,KSTART,KT,ktOpen,ktStOpen,ktN,needOf,fitOf,TRT,WALLS,plain,story,rankCheck,evoCost,tfCost,isTF,canEvo,homePgSafe:()=>rankCheck(),gain,wishCost,ktSid,ruleOk,wPr,wo,bigReveal,DOJO,dojoSet,djNow,DJT,stampGive,setHon,honOf,IC,ic,TOWER,towerSet,C2START,TR,trB,trPt,EVW,ESTART,evNow,canUp,doUp,tabiGift,TABI,winAward,misAdd,MIS,pullN,roll,drops,daily,DSTART,autoTeam,U,ST,battle,step,deploy,wallet,cannon,bot,simRun,owned,effL,get B(){return B},get G(){return G},set G(v){G=v},gLoad,gSave,mulL,upCost,lvOf};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
