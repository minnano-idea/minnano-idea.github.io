/* 神器合戦（12/20〜）: 集めた神器が付喪神になって、一本道で押し合う。
   本編の記録（jingi.v1）からは、持っている神器と福玉だけを読む。合戦の進み具合は jingi.gs に別に保存する。 */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ===== 付喪神（仲間）=====
// c:出す費用 cd:次に出せるまで(秒) hp atk rng:届く距離 sp:歩く速さ ai:攻撃の間隔(秒) ar:範囲攻撃 kb:ふっとぶ回数
// st:強い性（与える傷3倍・受ける傷半分） ab:特技 r:役割の説明 im:絵
const PRN={tetsu:'鉄',rei:'霊',hi:'空',so:'蘇',ko:'甲'},PRC={tetsu:'#d3dbe4',rei:'#b9a8ff',hi:'#8fe8ff',so:'#e08bff',ko:'#ffb35a'};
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
 ryu:{n:'天昇龍',say:'龍よ、昇れ！',j:'ryu',c:820,cd:18,hp:520,atk:170,rng:280,sp:52,ai:2,ar:1,kb:2,st:['hi'],r:'龍が一直線に貫く。空に強い'},
 kuro:{n:'黒月',say:'月が出たぞ…',j:'kuro',c:700,cd:16,hp:600,atk:120,rng:100,sp:58,ai:1.5,ar:1,kb:3,st:['so'],ab:{moon:1},r:'大鎌の範囲攻撃。倒した敵が月になって斬る'},
 koori:{n:'氷渡り',say:'足もと、すべるよ',j:'koori',c:520,cd:14,hp:420,atk:30,rng:140,sp:65,ai:1.6,ar:1,kb:3,ab:{frz:[.6,2.2]},r:'まわりを凍らせて止める'},
 kagami:{n:'雪鏡',say:'はね返しちゃう',j:'kagami',c:460,cd:12,hp:700,atk:40,rng:120,sp:52,ai:1.2,kb:3,st:['rei'],ab:{mir:1},r:'遠くからの攻撃を受けにくい。霊に強い'},
 funka:{n:'噴火王',say:'噴火注意！',j:'funka',c:1050,cd:26,hp:500,atk:220,rng:420,sp:42,ai:3.2,ar:1,kb:2,st:['ko'],ab:{far:200},r:'遠くの地面を噴火させる（近くは打てない）。甲に強い'},
 shura:{n:'修羅',say:'痛いほど燃える！',j:'shura',c:720,cd:16,hp:1600,atk:200,rng:80,sp:58,ai:1.2,kb:3,st:['ko'],ab:{rage:1},r:'体力が減るほど強い。甲に強い'},
 fukujin:{n:'福神',say:'お金、ふえろ〜',j:'fukujin',c:300,cd:20,hp:300,atk:20,rng:150,sp:50,ai:1.5,kb:2,ab:{gold:1},r:'いる間お金がたまりやすい。倒すと小判'},
 shio:{n:'海鳴',say:'大波だ〜！',j:'shio',c:640,cd:15,hp:560,atk:90,rng:220,sp:55,ai:1.8,ar:1,kb:3,st:['hi'],ab:{kn:.5},r:'大波でふっとばす。空に強い'},
 kaze:{n:'千風',say:'びゅうううん',j:'kaze',c:480,cd:11,hp:380,atk:50,rng:90,sp:90,ai:.6,kb:3,st:['hi'],ab:{slow:[.4,2]},r:'竜巻で遅くする。空に強い'},
 ibara:{n:'茨姫',say:'さわると痛いよ',j:'ibara',c:480,cd:12,hp:800,atk:50,rng:90,sp:50,ai:1.3,kb:3,st:['so'],ab:{thorn:.5},r:'近くで殴られると茨で返す。蘇に強い'},
 gasha:{n:'骸の腕',say:'骨が鳴るぜ',j:'gasha',c:1250,cd:30,hp:1600,atk:380,rng:120,sp:40,ai:2.4,ar:1,kb:3,st:['tetsu','ko'],ab:{kn:.6},r:'巨大な骨の拳。鉄・甲に強い'},
 yata:{n:'鏡渡り',say:'鏡から、こんにちは',j:'yata',c:780,cd:18,hp:1500,atk:230,rng:80,sp:70,ai:1,kb:2,st:['rei'],ab:{warp:1},r:'出るとすぐ最前線へ跳ぶ。霊に強い'},
 hi:{n:'天照',say:'お日さまの出番だ',j:'hi',c:1600,cd:45,hp:1600,atk:420,rng:160,sp:55,ai:2,ar:1,kb:3,st:['rei','so','hi'],r:'太陽の範囲攻撃。霊・蘇・空に強い'},
 mumei:{n:'無銘',say:'……名乗るほどの者ではない',j:'mumei',c:2200,cd:60,hp:2200,atk:520,rng:120,sp:60,ai:1.6,ar:1,kb:3,st:['tetsu','rei','hi','so','ko'],r:'すべてのしるしに強い。とても高い'}
};
// 合戦の福引だけで出る仲間。ex＝激レア（天の付喪神）、ub＝超激レア（秘宝の付喪神）
Object.assign(U,{
 tkatana:{n:'天刀「白鷺」',say:'白鷺のように、すっと',im:'t0',ga:'ex',c:380,cd:8,hp:700,atk:140,rng:85,sp:80,ai:.8,kb:3,st:['so'],ab:{crit:.3},r:'速い斬り手。会心で鉄も切る。蘇に強い'},
 tgreat:{n:'天大剣「岩砕」',say:'岩も殻も、まっぷたつ',im:'t1',ga:'ex',c:700,cd:16,hp:900,atk:230,rng:100,sp:50,ai:2.2,ar:1,kb:3,st:['ko'],ab:{kn:.5},r:'殻ごと砕いてふっとばす。甲に強い'},
 ttwin:{n:'天双剣「燕」',say:'燕返し！',im:'t2',ga:'ex',c:450,cd:9,hp:650,atk:62,rng:85,sp:110,ai:.35,kb:3,st:['hi'],r:'目にもとまらぬ連撃。空の敵にも届く。空に強い'},
 tspear:{n:'天槍「月影」',say:'月までとどけ',im:'t3',ga:'ex',c:520,cd:11,hp:560,atk:110,rng:170,sp:60,ai:1.3,kb:3,st:['rei'],r:'長い槍で2列向こうまで突く。霊に強い'},
 tscythe:{n:'天鎌「刈穂」',say:'力、もらっていくね',im:'t4',ga:'ex',c:560,cd:13,hp:850,atk:150,rng:120,sp:58,ai:1.3,ar:1,kb:3,ab:{weak:[.5,2.5]},r:'範囲攻撃。当たった敵の力を半分にする'},
 tfuda:{n:'天札「八咫」',say:'遠くから失礼します',im:'t5',ga:'ex',c:780,cd:18,hp:340,atk:210,rng:460,sp:48,ai:2.6,ar:1,kb:2,st:['tetsu'],ab:{far:180},r:'とても遠くだけを撃つ（近くは打てない）。鉄に強い'},
 thelm:{n:'天兜「鉄壁」',say:'ここは通さん',im:'t6',ga:'ex',c:200,cd:8,hp:1700,atk:15,rng:60,sp:42,ai:1.6,kb:1,ab:{tough:.5},r:'とてもかたい壁。どの敵からも傷が半分'},
 tarmor:{n:'天鎧「金剛」',say:'金剛不壊！',im:'t7',ga:'ex',c:650,cd:15,hp:2600,atk:120,rng:90,sp:40,ai:1.5,ar:1,kb:2,ab:{tough:.5},r:'歩くとりで。かたくて範囲攻撃'},
 tboots:{n:'天靴「韋駄天」',say:'いちばん乗り〜！',im:'t8',ga:'ex',c:420,cd:7,hp:560,atk:120,rng:90,sp:260,ai:.6,kb:4,ar:1,ab:{kn:.35},r:'いちばん速い。すぐ出せて、範囲で斬ってふっとばす。周回の主役'},
 tcharm:{n:'天符「鈴鳴」',say:'チリーン…止まって',im:'t9',ga:'ex',c:560,cd:16,hp:420,atk:20,rng:300,sp:52,ai:2,ar:1,kb:2,ab:{frz:[.45,1.8]},r:'鈴の音で、遠くの敵の群れを止める'},
 z0:{n:'鬼熊の爪',say:'主はどこだ？',im:'z0',ga:'ub',c:1100,cd:28,hp:2600,atk:400,rng:90,sp:78,ai:1.4,kb:3,ab:{boss:4},r:'主に4倍の傷。主を倒すための爪'},
 z1:{n:'氷竜の瓢箪',say:'ふぶけ〜',im:'z1',ga:'ub',c:1300,cd:32,hp:900,atk:120,rng:420,sp:46,ai:2.8,ar:1,kb:2,ab:{frz:[.8,2.5]},r:'遠くまで吹雪。ほとんどの敵を凍らせる'},
 z2:{n:'雷神の鏡',say:'雷、六連発！',im:'z10',ga:'ub',c:1200,cd:30,hp:1000,atk:200,rng:260,sp:52,ai:1.6,kb:3,st:['tetsu','hi'],ab:{chain:6},r:'雷が6体まで連鎖。鉄・空に強い'},
 z3:{n:'炎帝の冠',say:'冠が熱いのなんの',im:'z11',ga:'ub',c:1250,cd:30,hp:1400,atk:150,rng:150,sp:50,ai:.6,ar:1,kb:3,st:['so','rei'],r:'炎の冠で、まわりを焼きつづける。蘇・霊に強い'},
 z4:{n:'雷鼓',say:'ドンドコドーン！',im:'z2',ga:'ub',c:1400,cd:34,hp:1200,atk:260,rng:120,sp:50,ai:2.2,kb:3,st:['tetsu'],ab:{wave:600},r:'太鼓の波が、一本道をずっと先まで走る。鉄に強い'},
 z5:{n:'鬼神の面',say:'鬼神、参上！',im:'z3',ga:'ub',c:1150,cd:28,hp:2600,atk:320,rng:90,sp:66,ai:1.1,ar:1,kb:3,ab:{rage:1},r:'体力が減るほど強くなる鬼神'},
 z6:{n:'黒月の印',say:'月がささやく…',im:'z4',ga:'ub',c:1200,cd:30,hp:1000,atk:210,rng:130,sp:58,ai:1.3,ar:1,kb:3,ab:{kill:.2},r:'当たった敵を、ときどき一撃で倒す（主には効かない）'},
 z7:{n:'星狼の勾玉',say:'お金のにおいがする',im:'z5',ga:'ub',c:900,cd:30,hp:900,atk:190,rng:160,sp:60,ai:1.4,kb:3,ab:{gold:1,gold2:1},r:'倒すとお金が3倍。いる間はお金がたまりやすい'},
 z8:{n:'海神の宝珠',say:'海の底へ、ごあんない',im:'z6',ga:'ub',c:1300,cd:32,hp:1500,atk:220,rng:240,sp:50,ai:2,ar:1,kb:3,st:['hi'],ab:{kn:.8},r:'大波で群れをまとめてふっとばす。空に強い'},
 z9:{n:'風神の袋',say:'袋の中は、嵐',im:'z7',ga:'ub',c:1100,cd:30,hp:1000,atk:120,rng:200,sp:56,ai:.8,ar:1,kb:3,st:['hi'],ab:{slow:[.7,2.5]},r:'風で群れを遅くする。空に強い'},
 z10:{n:'樹神の実',say:'みんな、元気出して',im:'z8',ga:'ub',c:1000,cd:30,hp:1600,atk:60,rng:220,sp:48,ai:1.5,kb:3,st:['so'],ab:{heal:.08},r:'まわりの仲間の傷を治す。蘇に強い'},
 z11:{n:'骸神の手',say:'骨のみんな、出番だよ',im:'z9',ga:'ub',c:1200,cd:32,hp:1900,atk:240,rng:110,sp:55,ai:1.5,ar:1,kb:3,st:['rei'],ab:{guts:1,sum:2},r:'出ると骨の兵を2体呼ぶ。一度だけ倒れない。霊に強い'}
});
// 基本の付喪神：節を越えると仲間に加わる（ul＝その節）
Object.assign(U,{
 bfuda:{n:'札',say:'ぺたっと貼るよ〜',im:'i5',ul:'1-1',c:180,cd:5,hp:160,atk:28,rng:250,sp:52,ai:1.6,kb:2,st:['rei','hi'],r:'遠くから札。空にも届く。霊・空に強い'},
 bhelm:{n:'兜',say:'頭は任せろ。中は空っぽだけど',im:'i12',ul:'1-2',c:100,cd:3,hp:420,atk:8,rng:60,sp:50,ai:1.4,kb:2,r:'少し高いが、かたい壁'},
 bgreat:{n:'大剣',say:'重い…けど強い！',im:'i1',ul:'1-4',c:340,cd:9,hp:420,atk:95,rng:95,sp:48,ai:2,ar:1,kb:3,st:['tetsu','ko'],r:'重い範囲攻撃。鉄・甲に強い'},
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
 fukudanuki:{n:'福狸',say:'ぽんぽこ！お金ちょうだい',im:'k2',evu:1,c:150,cd:30,hp:500,atk:10,rng:60,sp:40,ai:1.5,kb:2,ab:{gold:1,gold2:1},r:'いるとお金が速くたまる。倒した敵の小判が3倍。本人はほとんど戦わない'}});
// 奇譚の仲間：その奇譚の冠1を4節とも越えると、親玉が小さくなって仲間になる（kn＝奇譚の番号）。nf＝目を描き足さない
Object.assign(U,{
 k1:{n:'大泣き武者',kn:1,nf:1,im:'e2',say:'うええええん！',c:420,cd:11,hp:700,atk:38,rng:210,sp:46,ai:1.3,ar:1,kb:2,st:['rei'],ab:{slow:[.4,1.6]},r:'大泣きの声で、遠くの群れを遅くする。霊に強い'},
 k2:{n:'くず鉄大王',kn:2,nf:1,im:'e21',say:'まだ使える！ぜんぶ使える！',c:520,cd:14,hp:2300,atk:70,rng:80,sp:40,ai:1.5,ar:1,kb:1,st:['tetsu'],ab:{tough:.6,thorn:.4},r:'かたくて、殴られると鉄くずで返す。鉄に強い'},
 k3:{n:'片下駄天狗',kn:3,nf:1,im:'e16',say:'下駄…知らんか？',c:820,cd:20,hp:620,atk:145,rng:340,sp:50,ai:2,ar:1,kb:2,st:['hi'],ab:{kn:.25},r:'遠くから大風。まとめてふっとばす。空に強い'},
 k4:{n:'のぼせ入道',kn:4,nf:1,im:'kt4',say:'いい湯だった…くらくらする…',c:720,cd:18,hp:2400,atk:120,rng:100,sp:38,ai:1.9,ar:1,kb:2,st:['so'],ab:{heal:.05},r:'湯気でまわりの仲間を治す大きな壁。蘇に強い'},
 k5:{n:'夜店の元締め',kn:5,nf:1,im:'kt5',say:'へい、いらっしゃい！',c:330,cd:16,hp:620,atk:62,rng:130,sp:54,ai:1.2,kb:3,st:['rei'],ab:{gold:1},r:'いる間、お金がたまりやすい。戦いもできる商売人。霊に強い'},
 k6:{n:'蟹将軍',kn:6,nf:1,im:'e14',say:'前？ 横だ！',c:780,cd:19,hp:2100,atk:190,rng:95,sp:42,ai:1.8,ar:1,kb:0,st:['ko'],ab:{tough:.7,nokb:1},r:'何があってもふっとばない。殻ごとはさむ。甲に強い'},
 k7:{n:'笑い上戸',kn:7,nf:1,im:'e18',say:'ひーっひっひ、おなか痛い！',c:640,cd:17,hp:560,atk:34,rng:280,sp:42,ai:1.7,ar:1,kb:2,st:['so'],ab:{frz:[.42,1.7]},r:'遠くの敵まで笑わせて止める。蘇に強い'},
 k8:{n:'鏡の主',kn:8,nf:1,im:'b10',say:'わらわのほうが美しい',c:950,cd:24,hp:1700,atk:155,rng:150,sp:50,ai:1.6,ar:1,kb:3,st:['rei','tetsu'],ab:{mir:1,thorn:.5},r:'遠くからの攻撃はほとんど効かず、近くで殴ると傷が返る鏡。霊・鉄に強い'},
 k9:{n:'大ほこり入道',kn:9,nf:1,im:'e8',say:'はくしょん！',c:260,cd:9,hp:1500,atk:34,rng:80,sp:44,ai:1.6,ar:1,kb:2,st:['ko'],ab:{guts:1},r:'安くて大きい壁。一度だけ倒れない。甲に強い'},
 k10:{n:'大どろぼう狸',kn:10,nf:1,im:'e11',say:'これは拾ったんだ、ほんとだよ',c:280,cd:8,hp:900,atk:125,rng:70,sp:165,ai:.9,kb:4,ab:{gold2:1,kn:.2},r:'速く走って、倒した敵の小判を2倍にする'},
 k11:{n:'雪だるま大将',kn:11,nf:1,im:'e4',say:'春なんて、こなければいい',c:820,cd:21,hp:1500,atk:95,rng:150,sp:42,ai:1.6,ar:1,kb:2,st:['rei'],ab:{frz:[.5,2]},r:'まわりを雪で固めて止める。霊に強い'},
 k12:{n:'からくり師範',kn:12,nf:1,im:'e5',say:'型を見せよう。一、二、三、五',c:680,cd:16,hp:620,atk:105,rng:300,sp:46,ai:1.1,kb:2,st:['tetsu'],ab:{crit:.35},r:'遠くからの正確な一撃。会心で鉄も通す。鉄に強い'},
 k13:{n:'嵐の子',kn:13,nf:1,im:'e15',say:'ぴゅーっ！',c:360,cd:6,hp:520,atk:70,rng:80,sp:230,ai:.4,kb:4,st:['hi'],r:'目にもとまらぬ速さの連撃。空にも届く。周回も得意。空に強い'},
 k14:{n:'赤鬼と青鬼',kn:14,nf:1,im:'kt14',say:'せーの、福は内！',c:600,cd:15,hp:900,atk:130,rng:85,sp:52,ai:1.5,ar:1,kb:3,st:['ko','rei'],ab:{twin:1},r:'いつも2体で出てくる。甲・霊に強い'},
 k15:{n:'お菓子の番人',kn:15,nf:1,im:'e17',say:'ひとくちだけだよ？',c:540,cd:15,hp:1100,atk:45,rng:200,sp:46,ai:1.4,ar:1,kb:3,st:['so'],ab:{heal:.06},r:'お菓子を配って、仲間の傷をよく治す。蘇に強い'},
 k16:{n:'うらがわの日神',kn:16,nf:1,im:'b11',say:'こっちは、すこし涼しいよ',c:1500,cd:40,hp:1900,atk:420,rng:230,sp:50,ai:2,ar:1,kb:3,st:['hi','so','tetsu'],r:'遠くまで届く裏の太陽。空・蘇・鉄に強い'}
});
// 縁（えにし）：決まった2体を一緒に編成すると、全体が少し強くなる
const EN=[{n:'刀の縁',u:['katana','tkatana'],k:'atk',v:.1,t:'全員の攻撃＋10%'},{n:'炎の縁',u:['homura','hgoromo'],k:'so',v:.2,t:'蘇への傷＋20%'},{n:'氷の縁',u:['setsu','koori'],k:'hp',v:.1,t:'全員の体力＋10%'},{n:'雷の縁',u:['naru','raishin'],k:'tetsu',v:.2,t:'鉄への傷＋20%'},{n:'風波の縁',u:['kaze','shio'],k:'hi',v:.2,t:'空への傷＋20%'},{n:'壁の縁',u:['bokuto','bhelm'],k:'wall',v:.3,t:'壁（木刀・兜・鎧・不壊・天兜）の体力＋30%'},{n:'札の縁',u:['bfuda','hoshi'],k:'rei',v:.2,t:'霊への傷＋20%'},{n:'福の縁',u:['fukujin','fukudanuki'],k:'money',v:.15,t:'お金のたまる速さ＋15%'},{n:'疾風の縁',u:['senri','tboots'],k:'cd',v:.15,t:'出撃の待ち時間−15%'},{n:'骸の縁',u:['gasha','z11'],k:'boss',v:.2,t:'主への傷＋20%'},{n:'日月の縁',u:['hi','kuro'],k:'cn',v:.15,t:'奥義の溜め−15%'},{n:'具足の縁',u:['thelm','tarmor'],k:'ko',v:.2,t:'甲への傷＋20%'}];
const enOf=team=>EN.filter(e=>e.u.every(k=>team.includes(k))),enB=(team,k)=>enOf(team||[]).filter(e=>e.k===k).reduce((a,e)=>a+e.v,0);
const WALLS=['bokuto','bhelm','barmor','fukai','thelm','k9','k4'];
const START=['bokuto','katana'];
const SAY={bokuto:['腰が…いや、なんでもない','わしの若いころは、もっと木だった','おーい、待ってくれ〜','孫が見ておる、がんばるぞ'],katana:['あれ？ ぼく、短くない？','本気を出すと折れちゃうかも','えいっ！ …あたった？','次こそ、かっこよく決める'],
 bfuda:['はがれるから押さないで〜','今日の運勢は…「がんばれ」','ぼくら三兄弟、だれか泣いてる？','うらは見ないでね'],bhelm:['中に入ってるの、だれ？','前が見えない！','えっへん。中は空っぽ！','ずり落ちる…'],bgreat:['よっこい…しょ！','ごめん、足ふんだ？','おなかすいた〜','止まれない、止まれない！'],
 bspear:['上の空気はおいしいよ','ひっかかった！ 天井に！','遠くは任せて。近くは…任せて！','まっすぐ生きてます'],btwin:['せーの！ …ずれた','こっちが兄だよ','いや、こっちが兄だよ','けんかは、あとで！'],bscythe:['草は…どこだべ？','今日も豊作だ〜','刈るぞ〜、よけてくれ〜','お昼まだかな'],
 barmor:['着てる人、募集中です','ガシャ…あ、ネジ落ちた','重いのは、心じゃなくて体です','くすぐったい！'],bboots:['左右、逆じゃない？','かぐなよ！ ぜったいかぐなよ！','右、左、右、右、あっ','もう一歩…の次も一歩！'],bbeads:['むにゃ…あと五分…','ありがたや〜、ありがたや〜','ひとつ玉が足りない気がする','ねてません']};
const ORB=[{n:'赤玉',im:'o0'},{n:'金玉',im:'o1'},{n:'虹玉',im:'o2'},{n:'禍玉',im:'o3'}];
const orbOfArea=a=>Math.min(3,Math.floor(a/3));
// ===== 敵 =====
const EV=()=>window.E,BV=()=>window.B;
// ===== 節（ステージ）=====
// w:[出はじめ(秒), 敵の番号, 間隔(秒), 最大数]  bs:主の番号 bt:主が出る(敵の陣の残り割合) m:強さの倍率 eb:敵の陣の体力 ki:気力
const ST=[];const plain=s=>s.daily==null&&s.evw==null&&!s.tower&&!s.dojo&&!s.kt,story=s=>plain(s)&&!s.ch2;const xpS=s=>{const i=ST.indexOf(s);return i>=0&&i<48?1+i/40:s.ch2?1+s.src/40:1};const xpF=()=>1+ST.slice(0,48).filter(t=>G.clr[t.id]).length/40;
(function(){const A=[
 // 宵の竹林（性なし。基本を覚える）
 [{n:'竹林の入口',m:1,eb:1500,w:[[2,0,6,0]]},{n:'鬼火の夜',m:1.1,eb:2000,w:[[2,0,5,0],[15,1,12,0]]},{n:'群れる牙',m:1.2,eb:2500,w:[[1,0,2.5,0],[20,3,10,0]]},{n:'鬼熊の巣',m:1.3,eb:3200,w:[[2,0,4,0],[10,7,9,0]],bs:0,bt:.8}],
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
// 曜日の修行：1日3回まで。日＝経験、月火＝赤玉・金玉、水木＝虹玉・禍玉、金土＝経験と玉すべて
const DAYN=['日','月','火','水','木','金','土'];
const DLY=[{n:'経験の道場',xp:4000,orb:null},{n:'赤玉の洞',xp:600,orb:0},{n:'金玉の洞',xp:600,orb:1},{n:'虹玉の洞',xp:800,orb:2},{n:'禍玉の洞',xp:800,orb:3},{n:'大修行',xp:2500,orb:-1},{n:'大修行',xp:2500,orb:-1}];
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
const weekNo=()=>{const d=new Date();d.setHours(0,0,0,0);const mon=new Date(d);mon.setDate(d.getDate()-((d.getDay()+6)%7));return Math.floor(mon.getTime()/(7*864e5))};
const EVQ=[{k:'並',m:2,gy:20},{k:'上',m:4,gy:30},{k:'極',m:7,gy:50}];
const ESTART=ST.length;EVW.forEach((e,i)=>EVQ.forEach((q,j)=>ST.push({id:'催'+i+'-'+(j+1),n:e.n+'（'+q.k+'）',a:e.a,k:j,evw:i,eq:j,m:q.m,eb:Math.round(3500*q.m),ki:8+4*j,w:e.w[j],bs:j===2?e.bs:undefined,bt:.7})));
const evNow=()=>weekNo()%EVW.length,evLeft=()=>{const d=new Date(),dd=7-((d.getDay()+6)%7);return dd};
// ===== 第二章：同じ48節が強くなって戻ってくる。節ごとにお宝（銅＝はじめて越える、金＝★3）=====
const TR=[{n:'仲間の体力',k:'hp'},{n:'仲間の攻撃',k:'atk'},{n:'お金のたまる速さ',k:'money'},{n:'奥義の溜め',k:'cn'},{n:'霊への傷',k:'rei'},{n:'鉄への傷',k:'tetsu'},{n:'空への傷',k:'hi'},{n:'甲への傷',k:'ko'},{n:'蘇への傷',k:'so'},{n:'陣の体力',k:'base'},{n:'もらえる経験',k:'xp'},{n:'主への傷',k:'boss'}];
// 条件つきの節（各地の2節目のいくつか）
const RULE={'3-2':{maxc:300},'5-2':{nocn:1},'6-2':{wmax:3},'7-2':{maxc:500},'9-2':{nocn:1},'10-2':{wmax:4},'11-2':{maxc:600},'12-2':{nocn:1,wmax:5}};
const ruleTxt=r=>r?[r.tl?r.tl+'秒以内に敵の陣をこわす':'',r.ucap?'場に出せるのは'+r.ucap+'体まで':'',r.basic?'基本の仲間だけ':'',r.nowall?'壁の仲間は出せない':'',r.minc?'費用'+r.minc+'以上の仲間だけ':'',r.maxc?'費用'+r.maxc+'以下の仲間だけ':'',r.nocn?'奥義なし':'',r.wmax?'財布はLv'+r.wmax+'まで':''].filter(Boolean).join('・'):'';
for(const s of ST)if(RULE[s.id])s.rule=RULE[s.id];
const ruleOk=(r,k)=>!r||!(r.maxc&&U[k].c>r.maxc||r.minc&&U[k].c<r.minc||r.basic&&(U[k].j||U[k].ga||U[k].evu||U[k].kn)||r.nowall&&WALLS.includes(k));
// 驚きのある節：大群（rush）・奇襲（amb）・主が先に出る（bt:1）
const SURP={'2-3':[[35,0,.25,10,'rush']],'3-3':[[25,3,1.5,4,'amb']],'4-2':[[30,7,.3,8,'rush']],'5-3':[[30,9,1.2,4,'amb']],'6-1':[[40,15,.25,10,'rush']],'7-1':[[25,12,1.5,4,'amb']],'8-2':[[35,15,.2,14,'rush']],'9-1':[[30,17,1.2,5,'amb']],'10-3':[[20,19,1.6,4,'amb']],'11-1':[[30,22,1,5,'amb'],[50,23,.3,10,'rush']],'12-1':[[25,19,.25,12,'rush'],[45,9,1,5,'amb']]};
for(const s of ST)if(SURP[s.id]){s.w=s.w.concat(SURP[s.id]);s.surp=1}
ST.filter(s=>s.id==='6-3').forEach(s=>{if(s.bs==null){s.bs=5;s.bt=1;s.surp=1}});
const C2START=ST.length;ST.slice(0,48).forEach((s,i)=>{const f=2.6-1.25*(i/47);ST.push(Object.assign({},s,{id:'真'+s.id,ch2:1,src:i,m:+(s.m*f).toFixed(2),eb:Math.round(s.eb*f),ki:s.ki+4}))});
// お宝の力：地ごとに（銅1・金3）×4節＝最大12点、1点につき2.5%（最大30%）
const trPt=a=>{let p=0;for(let k=0;k<4;k++){const q=(G.tr||{})['真'+(a+1)+'-'+(k+1)]||0;p+=q===2?3:q===1?1:0}return p},trB=key=>{const a=TR.findIndex(t=>t.k===key);return a<0?0:trPt(a)*.025};
// ===== 奈落の塔：終わりのない登り。階ごとに＋6%、10階ごとに主。敵の組み合わせは階で決まる（同じ階はいつも同じ）=====
const TOWER=ST.length;ST.push({id:'塔',n:'奈落の塔',a:5,k:0,tower:1,m:1,eb:3000,ki:6,w:[]});
function towerSet(f){const s=ST[TOWER],rng=(()=>{let x=f*9301+49297;return()=>(x=(x*9301+49297)%233280)/233280})();const pool=[...Array(24).keys()].filter(i=>i!==11);const n=2+Math.min(3,Math.floor(f/15));const w=[];const isFly=i=>!!EV()[i].fly&&EV()[i].pr!=='tetsu',isNasty=i=>[9,13,18,22].includes(i);let nf=0,nn=0;const prs=new Set();for(let i=0;i<n;i++){let e,t=0;do{e=pool[Math.floor(rng()*pool.length)];t++}while(t<40&&(f<=50&&(isFly(e)&&nf>=1||isNasty(e)&&nn>=1)||w.some(x=>x[1]===e)||EV()[e].pr&&!prs.has(EV()[e].pr)&&prs.size>=2));if(EV()[e].pr)prs.add(EV()[e].pr);if(isFly(e))nf++;if(isNasty(e))nn++;w.push([1+i*3,e,(3+rng()*4)*Math.max(1,n/3),0])}
 Object.assign(s,{n:'奈落の塔 '+f+'階',fl:f,m:+(2.2*Math.pow(1.03,f-1)).toFixed(2),eb:Math.round(3000*Math.pow(1.025,f-1)),w,bs:f%10===0?(f/10-1)%12:undefined,bt:.75,a:(f-1)%12});return s}
// 腕比べ道場：週替わりの相手に2分で与えた傷が点数。自分の最高点が節目を越えると、その週のごほうび
const DOJO_T=120,DJT=[{s:2e4,t:'福玉10',g:{gy:10}},{s:5e4,t:'赤玉3・金玉3',g:{orb:[3,3,0,0]}},{s:1e5,t:'福玉20',g:{gy:20}},{s:2e5,t:'虹玉3・禍玉3',g:{orb:[0,0,3,3]}},{s:3e5,t:'福引券1枚',g:{tk:1}},{s:45e4,t:'福玉50',g:{gy:50}}];
function djNow(){const w=weekNo();if(!G.dj||G.dj.w!==w)G.dj={w,best:0,got:0};return G.dj}
function dojoSet(){const s=ST[DOJO],w=weekNo(),pool=[...Array(24).keys()].filter(i=>i!==11&&i!==9&&i!==22);const a=pool[(w*7)%pool.length],b=pool[(w*11+5)%pool.length];s.bs=w%12;s.a=w%12;s.w=[[1,a,4,0],[3,b===a?pool[(w+1)%pool.length]:b,6,0]];s.n='腕比べ道場（'+BV()[s.bs].n+'）'}
const DOJO=ST.length;ST.push({id:'道場',n:'腕比べ道場',a:0,k:0,dojo:1,m:3,eb:1e12,ki:5,bt:1,bs:0,w:[[1,0,4,0]]});
const DSTART=ST.length;
DLY.forEach((d,i)=>{const lv=[{m:1.5,k:'初'},{m:3,k:'中'},{m:5.5,k:'上'}];lv.forEach((q,j)=>ST.push({id:'曜'+i+'-'+(j+1),n:d.n+'（'+q.k+'）',a:[0,3,6,1,4,8,10][i],k:j,daily:i,dq:j,m:q.m,eb:Math.round(3000*q.m),ki:0,w:[[2,[11,0,3,7][j%4],4,0],[3,[0,17,10,23][(i+j)%4],6,0],[8,11,9,0]]}))});
// ===== 奇譚：物語とは別に、どれからでも挑める小さな地図（中身は kitan.js）。編成は6体まで、冠2は5体、冠3は4体 =====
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
// ===== 今週のお題：開いている奇譚から毎週1枚を選び、決まりを1つ足す。強さは遊び手に合わせる。日付で決まるので終わりがない =====
const ODL=[{nowall:1},{maxc:400},{ucap:8},{nocn:1},{wmax:3},{tm:4},{minc:300},{tl:130}],ODS=ST.length;for(let k=0;k<4;k++)ST.push({id:'お題'+(k+1),n:'',a:0,k,kt:1,od:1,mi:0,cr:0,tm:6,lv:10,w:[[1,0,4,0]],m:1,eb:1500,ki:8});
const odOpen=()=>{const L=KT.map((t,i)=>i).filter(ktOpen);if(!G.odo&&L.length>=8&&(L.every(i=>ktN(i,0)===4)||Date.now()>=ktDay('2027-02-22')))G.odo=1;return !!G.odo};
const odBad=(t,q)=>t.gm&&(t.gm.k==='mame'&&q.nocn||t.gm.k==='kaze'&&q.maxc)||t.s.some(x=>{const r=x.rule||{};return Object.keys(q).some(k=>r[k]!=null)||q.maxc&&r.minc||q.minc&&r.maxc||q.nocn&&r.wmax||q.wmax&&r.mon});
function odSet(){const w=weekNo();if(!G.od||G.od.w!==w){const L=KT.map((t,i)=>i).filter(ktOpen),O=owned(),e=Object.keys(O).map(k=>effL(k,O)).sort((a,b)=>b-a).slice(0,8),av=e.reduce((a,b)=>a+b,0)/Math.max(1,e.length);G.od={w,mi:L[(w*7+3)%L.length],r:(w*5+Math.floor(w/16)*3+1)%ODL.length,lv:Math.round(clamp(av-2,10,50)),d:{}};for(let i=0;i<ODL.length&&odBad(KT[G.od.mi],ODL[G.od.r]);i++)G.od.r=(G.od.r+1)%ODL.length}
 const t=KT[G.od.mi],q=ODL[G.od.r];t.s.forEach((x,k)=>{const r=Object.assign({},x.rule,q);const tm=r.tm||6;delete r.tm;const m=+(x.m[0]*(1+.15*(G.od.lv-1))/(1+.15*(t.lv-1))*.7).toFixed(2);Object.assign(ST[ODS+k],{n:x.n,a:t.a,mi:G.od.mi,tm,lv:G.od.lv,q:x.q,len:x.len,w:x.w,rule:Object.keys(r).length?r:undefined,bs:x.bs,bt:x.bt,m,eb:Math.round(1500*m*(1+.15*k)),gm:gmOf(t,x),o:x.o,ap:x.ap,df:x.df,v:x.v,e:x.e,m1:x.m[0]})});return G.od}
const odTxt=()=>{const q=ODL[G.od.r];return q.tm?'出せる仲間は4体まで':ruleTxt(q)};
// ===== 記録 =====
// 本編のテストプレイから来たとき（gassen.html?test）は、本当の記録にふれず、テスト用の場所だけを読み書きする
const TST=/[?&]test\b/.test((window.location&&window.location.search)||''),MK=TST?'jingi.test':'jingi.v1',GK=TST?'jingi.gstest':'jingi.gs';
let G=null;
const gFresh=()=>({v:1,ki:30,kt:Date.now(),xp:0,lv:{},team:START.slice(),clr:{},got:{},own:{},evo:{},orb:[0,0,0,0],day:'',dtry:{},pulls:0});
function gLoad(){let raw=null;try{raw=localStorage.getItem(GK)}catch(e){}{const m=mainS();if(m&&m.gs){let loc=null;try{loc=raw?JSON.parse(raw):null}catch(e){}const prog=g=>Object.keys(g.clr||{}).length*1e9+Object.values(g.lv||{}).reduce((x,y)=>x+y,0)*1e5+(g.pulls||0)*1e3+Math.min(999,(g.xp||0)/1000);if(!loc||prog(m.gs)>prog(loc))raw=JSON.stringify(m.gs)}}try{G=Object.assign(gFresh(),JSON.parse(raw||'{}'))}catch(e){G=gFresh()}if(!raw){if(TST)tstFill(tstFrom());else G.team=defTeam()}KT.forEach((t,i)=>{const k='k'+(i+1);if(U[k]&&!G.own[k]&&ktN(i,0)===4)G.own[k]=1})}
// はじめの編成：壁2・速い1・あとは強い順
function defTeam(){const O=owned(),ks=Object.keys(U).filter(k=>O[k]);const T=[];for(const k of['bokuto','fukai','senri','katana'])if(O[k]&&T.length<10)T.push(k);ks.filter(k=>!T.includes(k)).sort((a,b)=>U[a].c-U[b].c).forEach(k=>{if(T.length<10)T.push(k)});return T}
// ===== テスト用の進み具合（本編のテストプレイから来たときだけ） =====
const TPS=[['はじめて',0],['2-4まで（奇譚が開く）',8],['6-4まで（塔・道場が開く）',24],['第一章ぜんぶ',48],['第二章ぜんぶ',96],['奇譚もぜんぶ（お題が始まる）',97]];
// 本編のテストで越えた地の数を、合戦の節に置きかえる（1つの地が4節）
function tstFrom(){const c=mainS().clear||{};let a=0;while(a<12&&c[a])a++;return a*4}
function tstFill(n){const keep={mute:G&&G.mute,tall:G&&G.tall};G=Object.assign(gFresh(),{day:G&&G.day||'',stamp:G&&G.stamp||0,dtry:{},intro:1,tst:n},keep);
 const on=(a,b)=>{for(let i=a;i<b;i++)if(ST[i])G.clr[ST[i].id]=3};on(0,Math.min(n,48));if(n>48)on(C2START,C2START+Math.min(n,96)-48);
 if(n>96)KT.forEach((t,i)=>{if(ktOpen(i)){for(let c=0;c<3;c++)for(let k=0;k<4;k++)G.clr[ktId(i,k,c)]=1;if(U['k'+(i+1)])G.own['k'+(i+1)]=1}});
 const L=n>=48?30:n?Math.max(3,Math.min(30,meyasu(ST[n-1]))):1;for(const k in U)if(L>1)G.lv[k]=L;if(n)G.xp=20000;G.tk=n?10:0;if(n>=24)G.orb=[30,30,30,30];if(n>=8)for(const k in U)if(U[k].ga&&Object.keys(U).indexOf(k)%(n>=48?1:3)===0)G.own[k]=1;
 G.team=defTeam();G.ki=KIMAX()}
function tstView(){const e=$('#gtst');if(!e)return;e.hidden=!TST;if(!TST)return;e.innerHTML=`<b>テストプレイ中</b>　本当の記録は変わらない<div><select id="gtsS" aria-label="進み具合">${TPS.map(([n,v])=>`<option value="${v}">${n}</option>`).join('')}</select><button id="gtsG">この進み具合にする</button></div><div><button id="gtsA">${G.tall?'奇譚の日付を本当にもどす':'まだ先の奇譚も全部開く'}</button><button id="gtsK">気力と福玉を満タン</button></div>`;
 $('#gtsS').value=[...TPS].reverse().find(([,v])=>v<=(G.tst||0))[1];
 $('#gtsG').onclick=()=>{tstFill(+$('#gtsS').value);gSave();homePg()};$('#gtsA').onclick=()=>{G.tall=G.tall?0:1;gSave();homePg()};$('#gtsK').onclick=()=>{G.ki=Math.max(G.ki,KIMAX());addFuku(5000,'テスト');gSave();homePg()}}
// 本編の記録（jingi.v1）の中にも写しを入れる。本編の「記録を別の端末へ移す」で一緒に運ばれる
function gSave(){G.saved=Date.now();try{localStorage.setItem(GK,JSON.stringify(G))}catch(e){}try{const m=mainS();if(m&&m.v===1){m.gs=G;localStorage.setItem(MK,JSON.stringify(m))}}catch(e){}}
function mainS(){try{return JSON.parse(localStorage.getItem(MK)||'{}')||{}}catch(e){return {}}}
function addFuku(n,w){const s=mainS();if(!s||s.v!==1)return false;if(n<0&&(s.gy||0)<-n)return false;s.gy=(s.gy||0)+n;const d=new Date();s.gyh=[{n,w:w||'神器合戦',d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}].concat(s.gyh||[]).slice(0,40);try{localStorage.setItem(MK,JSON.stringify(s));return true}catch(e){return false}}
// 持っている仲間：はじめの2体＋本編で手に入れた神器
function owned(){const s=mainS(),o={};for(const k of START)o[k]={aw:0,sp:0};const best={};for(const it of (s.inv||[]))if(it.j){const b=best[it.j];if(!b||((it.aw||0)*10+(it.sp||0))>((b.aw||0)*10+(b.sp||0)))best[it.j]=it}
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
const MIS=[{k:'win',n:'節を3回越える',goal:3,gy:10},{k:'dly',n:'修行を1回する',goal:1,gy:10},{k:'dep',n:'仲間を30体出す',goal:30,gy:10}];
function misAdd(k,n){if(typeof feat==='function'&&!feat('mis'))return;G.mis=G.mis||{};G.mis[k]=(G.mis[k]||0)+n;for(const m of MIS)if(m.k===k&&G.mis[k]>=m.goal&&!(G.misd||{})[k]){G.misd=Object.assign({},G.misd,{[k]:1});if(addFuku(m.gy,'合戦のおつとめ：'+m.n))G.misGot=(G.misGot||[]).concat(m.n+' 福玉+'+m.gy)}}
// ログインスタンプ：7日でひと回り。7日目は激レア以上が必ず出る福引券
const STAMP=[{n:'福玉10',gy:10},{n:'赤玉3',orb:[0,3]},{n:'経験2000',xp:2000},{n:'福玉20',gy:20},{n:'金玉3',orb:[1,3]},{n:'経験5000',xp:5000},{n:'激レア以上の福引券',tk:1}];
function stampGive(){const n=((G.stamp||0)%7)+1;G.stamp=n;const r=STAMP[n-1];if(r.gy)addFuku(r.gy,'ログインスタンプ'+n+'日目');if(r.orb)G.orb[r.orb[0]]+=r.orb[1];if(r.xp)G.xp+=r.xp;if(r.tk)G.tk=(G.tk||0)+1;return {n,r}}
function stampView(st){const e=$('#gstamp');if(!e)return;e.classList.toggle('open',!!st);e.onclick=()=>e.classList.toggle('open');e.innerHTML=`<b>ログインスタンプ</b>　${G.stamp||0}/7日目${st?'　今日のごほうび：<b style="color:#ffd85a">'+st.r.n+'</b>':''} <small class="gfa">▼</small><div class="gstp gfold">${STAMP.map((x,i)=>`<span class="${i<(G.stamp||0)?'on':''}${i===6?' big':''}"><i>${i+1}日目</i>${x.n}</span>`).join('')}</div>`}
const dailyTxt=d=>`<b>今日のおみやげ</b>　気力+${d.ki}${d.gy?'・福玉+'+d.gy:''}${d.st?'・スタンプ'+d.st.n+'日目「'+d.st.r.n+'」':''}`;
function daily(){const d=new Date(),k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(G.day===k)return null;G.day=k;G.dtry={};G.mis={};G.misd={};G.ki+=10;const sx=seaNow(),g5=5+(sx&&sx.gy||0);const gy=addFuku(g5,'合戦の毎日のおみやげ')?g5:0;const st=stampGive();gSave();return {ki:10,gy,sea:sx,st}}
function kiTick(){const now=Date.now(),mx=KIMAX();if(G.ki>=mx){G.kt=now;return}const n=Math.floor((now-G.kt)/KIRATE);if(n>0){G.ki=Math.min(mx,G.ki+n);G.kt+=n*KIRATE;if(G.ki>=mx)G.kt=now}}

// ===== 戦い =====
const DMGX=1.6,VIEW=560,EBASE_Y=60,ESP=110;let LANE=1300,BASE_Y=1240,USP=1190;const setLane=n=>{LANE=n||1300;BASE_Y=LANE-60;USP=LANE-110};
let B=null; // 戦いの状態
const canEvo=k=>U[k].j&&window.J[U[k].j]&&window.J[U[k].j].si!=null,tfOK=k=>!canEvo(k)||!!(G.evo&&G.evo[k]),isTF=k=>!!(G&&G.tf&&G.tf[k]&&tfOK(k)),tfCost=k=>[5,5,5,5],evoCost=k=>{const i=Object.keys(U).indexOf(k)%4;const c=[0,0,0,0];c[i]=6;c[(i+1)%4]+=3;return c};
// 仲間・敵・主は、同じ形の箱に入れる（形をそろえると計算がずっと速い）
function Act(o){this.side=0;this.k='';this.d=null;this.n='';this.im='';this.hp=0.5;this.max=0.5;this.atk=0.5;this.rng=0;this.sp=0.5;this.ai=0.5;this.ar=false;this.kb=0;this.kbn=0;this.st=null;this.ab=null;this.x=0.5;this.y=0.5;this.at=0.5;this.fs=0.5;this.stun=0.5;this.frz=0.5;this.slow=0.5;this.weak=0.5;this.psn=0.5;this.fl=0.5;this.atkT=0.5;this.guts=0;this.nokb=false;this.pr='';this.fly=false;this.sh=0;this.rv=0;this.hard=0;this.mid=0;this.boss=0;this.big=0;this.bigz=0;this.bi=-1;this.ei=-1;this.roar=null;this.rw=0;this.tint=null;this.ev=false;this.tf=false;this.nf=false;this.na=null;this.dead=0;this.shadow=0;this.bone=0;this.warp=0;this.warped=0;this.gx=0;this.ewave=0;this.ref=0;
 this.gma=0;this.gmd=null;this.vul=0.5;this.hold=0.5;this.flee=0.5;this.wz=null;this.wper=0.5;this.wt=0.5;this.wp=0.5;this.oni=0;this.kai=0;this.kl='';this.kp=null;this.thief=0;this.ball=0;this.fuku=0;this.mirr=0;this.loot=0;this.back=0;this.ate=0;this.eat=0;this.ml=0;this.sc=0;this.kus=0.5;this.yt=0.5;
 for(const q of ACT0)this[q]=0;for(const q in o)this[q]=o[q]}
const ACT0=['hp','max','atk','sp','ai','x','y','at','fs','stun','frz','slow','weak','psn','fl','atkT','vul','hold','flee','wper','wt','wp','kus','yt'];
function mkUnit(k,L){const d=U[k],ev=G&&G.evo&&G.evo[k]&&canEvo(k),tm=B&&B.team||[],m=mulL(L)*(ev?1.6:1)*(isTF(k)?1.3:1),th=(1+trB('hp')+enB(tm,'hp')+(WALLS.includes(k)?enB(tm,'wall'):0))*(honOf(k)==='hp'?1.3:1),ta=(1+trB('atk')+enB(tm,'atk'))*(honOf(k)==='atk'?1.25:1);return new Act({side:0,k,d,ev,nf:!!d.nf,tint:!na(k)&&d.tn||null,tf:isTF(k),n:(isTF(k)?'真・':ev?'超・':'')+d.n,na:na(k),im:na(k)?na(k):ev?'s'+window.J[d.j].si:(d.im||('i'+window.J[d.j].i)),hp:d.hp*m*th,max:d.hp*m*th,atk:d.atk*m*ta,rng:d.rng,sp:d.sp,ai:d.ai,ar:!!d.ar,kb:d.kb,kbn:0,st:d.st||[],ab:d.ab||{},y:USP,x:(R()-.5)*250,at:R()*.3,fs:0,stun:0,frz:0,slow:0,guts:d.ab&&d.ab.guts?1:0,nokb:!!(d.ab&&d.ab.nokb)})}
// 敵ごとの特技：t＝出陣の画面に出す説明
const EAB={2:{ab:{kn:.3},t:'突進でふっとばす'},3:{ab:{frz:[.25,1.2]},t:'かむと凍らせる'},4:{ar:1,t:'氷の弾が広がる（範囲）'},5:{rng:300,t:'とても遠くから撃つ'},6:{ab:{kn:.35},sp:1.6,t:'速い突撃でふっとばす'},7:{ar:1,t:'火を吐く（範囲）'},8:{ar:1,ab:{kn:.45},t:'地ならし（範囲でふっとばす）'},9:{warp:1,t:'壁を飛びこえて後ろを襲う'},11:{gx:5,sp:1.4,t:'倒すとお金が5倍'},12:{rng:140,t:'長い槍で2列向こうまで突く'},13:{ab:{psn:3},t:'毒で体力が減りつづける'},14:{nokb:1,t:'ふっとばない'},15:{ai:.85,t:'すばやい連撃'},16:{ewave:320,t:'一本道を走る波で撃つ'},18:{ab:{lol:[.22,1]},t:'笑わせて、しばらく動けなくする'},20:{ab:{weak:[.45,3]},t:'呪いで力を半分にする'},21:{ref:.2,t:'近くで斬ると、傷を跳ね返す'},22:{warp:1,t:'壁を飛びこえて後ろを襲う'},23:{ab:{kn:.3},t:'剣でふっとばす'}};
const wo=w=>w[5]||{},wPr=w=>wo(w).pr!=null?wo(w).pr:EV()[w[1]].pr||'',wFly=w=>wPr(w)==='hi'||!!EV()[w[1]].fly&&wPr(w)!=='tetsu',PRX={tetsu:'鉄の',rei:'霊の',hi:'空の',so:'蘇りの',ko:'殻の'},wName=w=>wo(w).n||(wo(w).pr&&wo(w).pr!==EV()[w[1]].pr?PRX[wo(w).pr]:'')+EV()[w[1]].n;
// 奇譚の親玉の絵（届いていれば使う）
const kbArt=s=>s&&s.kt&&s.k===3&&(window.ART2||{})['n_k'+(s.mi+1)]?'n_k'+(s.mi+1):null;
function mkEnemy(i,m,q){if(G&&!(B&&B.sim)){G.seen=G.seen||{};G.seen[i]=1}const e=EV()[i];const sh=e.ai==='shoot';const o=new Act({side:1,ei:i,n:e.n,im:'e'+i,hp:e.hp*260*m,max:e.hp*260*m,atk:e.d*22*m,rng:sh?230:65,sp:e.sp*.55,ai:sh?1.8:1.3,ar:false,kb:2,kbn:0,pr:e.pr||'',fly:!!e.fly&&e.pr!=='tetsu',y:ESP,x:(R()-.5)*250,at:R()*.5,fs:0,stun:0,frz:0,slow:0,sh:e.pr==='ko'?3:0,rv:e.pr==='so'?1:0,ab:e.ai==='charge'?{kn:.2}:sh&&e.pr==='rei'?{slow:[.3,1.5]}:{}});const x=EAB[i];if(x){if(x.ab)o.ab=Object.assign({},o.ab,x.ab);if(x.ar)o.ar=true;if(x.rng)o.rng=x.rng;if(x.sp)o.sp*=x.sp;if(x.ai)o.ai=x.ai;if(x.warp)o.warp=1;if(x.gx)o.gx=x.gx;if(x.nokb){o.nokb=1;o.kb=0}if(x.ewave)o.ewave=x.ewave;if(x.ref)o.ref=x.ref}
 if(q){if(q.n)o.n=q.n;const f=q.m||1;o.hp*=f*(q.hp||1);o.max=o.hp;o.atk*=f*(q.atk||1);if(q.sp)o.sp*=q.sp;if(q.rng)o.rng=q.rng;if(q.big){o.bigz=q.big;o.kb=q.kb||3;o.mid=1}if(q.nokb){o.nokb=1;o.kb=0}if(q.hard)o.hard=1;if(q.wz){o.wz=q.wz;o.wper=q.wper||13;o.wt=q.wt||5}if(q.kai)o.kai=1;if(q.oni)o.oni=1;if(q.pr!=null){o.pr=q.pr;o.fly=q.pr==='hi'||!!e.fly&&q.pr!=='tetsu';o.sh=q.pr==='ko'?3:0;o.rv=q.pr==='so'?1:0;if(q.pr!==(e.pr||''))o.tint=q.pr}const kb=q.big&&kbArt(B&&B.s);if(kb){o.im=kb;o.tint=null}}if(B&&B.s.kt&&!(q&&q.n)){const k=skOf(B.s,i);if(k){o.n=k[0];if(!o.tint)o.tint=k[1]}}return o}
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
function mkBoss(i,m){if(G&&!(B&&B.sim)){G.seenB=G.seenB||{};G.seenB[i]=1}const b=BV()[i];return new Act({side:1,boss:1,bi:i,n:b.n,im:'b'+i,hp:9000*m,max:9000*m,atk:85*m,rng:150,sp:22,ai:2.6,ar:true,kb:3,kbn:0,pr:'',y:ESP,x:0,at:1,fs:0,stun:0,frz:0,slow:0,sh:0,rv:0,big:1,ab:{},roar:9})}
function battle(sid,team,opt={}){const s=ST[sid],O=owned();setLane(s.len);
 B={sid,s,cap:ktCap(s),t:0,nw:0,fz:0,team:team.filter(k=>U[k]),O,u:[],e:[],fx:[],num:[],money:s.rule&&s.rule.mon||0,w:1,cd:{},cn:0,cnMax:32,hb:{hp:4000*(1+trB('base'))*(opt.sim?1:1+.1*bupLv('hp')),max:4000*(1+trB('base'))*(opt.sim?1:1+.1*bupLv('hp'))},eb:{hp:s.eb,max:s.eb},wv:s.w.map(()=>({n:0,next:0})),wv2:[],bossOut:false,state:'play',kills:0,log:{dep:{},wal:0,cn:0},sim:!!opt.sim,cam:LANE-VIEW,camHold:0};
 for(const k of B.team)B.cd[k]=0;B.cnMax=32*(B.sim?1:1-.04*bupLv('cn'))*(1-enB(B.team,'cn'));if(SHI)SHI.init(s);if(!B.sim&&s.kt)B.pan=2.5;if(!B.sim)B.call={t:s.o||'合戦はじめ！',d:s.o?2.6:1.6};return B}
const wRate=w=>30+15*(w-1),wCap=w=>600+450*(w-1),wCost=w=>w>=8?null:80*w;
function canDep(k){const r=B&&B.s.rule;if(B&&B.u.length>=(U[k].ab&&(U[k].ab.twin||U[k].ab.sum)?50-1-(U[k].ab.sum||0):50))return false;if(!ruleOk(r,k)||r&&r.ucap&&B&&B.u.filter(u=>!u.bone&&!u.shadow).length>=r.ucap)return false;if(B&&B.wise===1&&SHI&&SHI.avoid(k))return false;return B&&B.state==='play'&&B.team.includes(k)&&B.cd[k]<=0&&B.money>=U[k].c}
function deploy(k){if(!canDep(k))return false;snd('dep');misAdd('dep',1);if(!B.sim&&!B.say&&R()<.3){const L=[U[k].say,...(SAY[k]||[])].filter(t=>t&&!(B.said||{})[t]);if(L.length){const t=L[Math.floor(R()*L.length)];(B.said=B.said||{})[t]=1;B.say={t,k,d:1.7}}}const L=Math.min(effL(k,B.O),B.cap);B.money-=U[k].c;B.cd[k]=U[k].cd*(honOf(k)==='cd'?.7:1)*(1-enB(B.team,'cd'));const u=mkUnit(k,L);B.u.push(u);B.log.dep[k]=(B.log.dep[k]||0)+1;
 if(u.ab.twin){const v=mkUnit(k,L);v.hp=v.max=u.max*.6;v.atk*=.6;v.x=-u.x;v.y+=30;v.shadow=1;B.u.push(v)}
 if(u.ab.warp){const f=frontY(1);if(f!=null)u.y=Math.min(USP,f+90)}
 if(u.ab.sum)for(let i=0;i<u.ab.sum;i++){const v=mkUnit('bokuto',L);v.n='骨の兵';v.im='e10';v.na=null;v.tint=null;v.nf=1;v.hp=v.max=u.max*.35;v.atk=u.atk*.25;v.x=(i?1:-1)*50;v.y+=20+i*20;v.bone=1;B.u.push(v)}
 return true}
// 負けたとき、その戦いの「出し方」で足りなかったことを1つだけ言う（出し方だけで勝率が8割と4割に分かれるので、ここを教える）
// 前に負けたときと比べて、良くなった所だけを言う
function better(s){const o=G.ktb=G.ktb||{},p=o[s.id],now={k:B.kills,t:Math.round(B.t),e:Math.min(99,Math.round(100-B.eb.hp/B.eb.max*100))};const L=[];if(p){if(now.k>p.k)L.push('倒した敵が '+(now.k-p.k)+'体 ふえた');if(now.t>p.t+3)L.push((now.t-p.t)+'秒 長くもちこたえた');if(now.e>p.e)L.push('敵の陣を '+(now.e-p.e)+'% 多くけずった')}o[s.id]=p?{k:Math.max(p.k,now.k),t:Math.max(p.t,now.t),e:Math.max(p.e,now.e)}:now;gSave();return L.length?`<p class="gbet">前より良くなった！<br><b>${L.join('<br>')}</b></p>`:''}
function playTip(){const r=B.s.rule||{},T=Math.max(1,B.t),wl=B.team.filter(k=>WALLS.includes(k)&&ruleOk(r,k));
 if(B.w<=2&&!(r.wmax<=2)&&B.t>15)return `財布がLv${B.w}のままだった。敵が遠いうちに2〜3回上げると、仲間をどんどん出せる`;
 if(wl.length&&B.nw/T>.3)return `壁がいない時間が長かった。敵が近づいたら、先に「${U[wl[0]].n}」を出そう`;
 if(!wl.length&&!r.nowall&&!r.minc)return '編成に壁の仲間がいない。木刀や兜が前に立つと、うしろの仲間が長く戦える';
 {const L=B.team.filter(k=>!WALLS.includes(k)&&ruleOk(r,k)&&U[k].c>=450).sort((a,b)=>U[a].c-U[b].c),k=L.find(k=>!B.log.dep[k]);if(k&&B.t>45&&USP-(B.far||USP)>(USP-EBASE_Y)*.45&&U[k].c<=wCap(Math.min(8,r.wmax||8)))return `「${U[k].n}」を一度も出せなかった。安い仲間を少しがまんして、費用${U[k].c}までためてみよう`}
 if(!r.nocn&&!B.log.cn&&B.t>B.cnMax+10)return '奥義を一度も使わなかった。光ったら、敵が集まったときに押そう';
 if(B.fz/T>.35)return 'お金がいっぱいのまま待つ時間が長かった。仲間を出すか、財布を上げよう';
 return ''}
function wallet(){const c=wCost(B.w);if(B.s.rule&&B.s.rule.wmax&&B.w>=B.s.rule.wmax)return false;if(c==null||B.money<c||B.state!=='play')return false;B.money-=c;B.w++;B.log.wal++;return true}
// 奥義の種類（出陣の前に選ぶ）と、陣の強化
const CNK=[{k:'issen',n:'天地一閃',t:'全部の敵に傷とふっとばし',at:null},{k:'hyo',n:'氷結',t:'主のほかを4秒凍らせる',at:'3-4'},{k:'rai',n:'雷霆',t:'前の5体に大きな傷（主にも効く）',at:'6-4'},{k:'kaze',n:'疾風',t:'敵を全部、大きく押し戻す',at:'9-4'},{k:'mamori',n:'守護',t:'陣を30%回復し、仲間の攻撃を8秒1.5倍',at:'12-4'}];
const cnOpen=c=>!c.at||!!G.clr[c.at],cnNow=()=>{const c=CNK.find(x=>x.k===G.cnk);return c&&cnOpen(c)?c:CNK[0]};
const BUP=[{k:'hp',n:'陣の体力',t:'1段ごとに＋10%'},{k:'money',n:'お金のたまる速さ',t:'1段ごとに＋5%'},{k:'cn',n:'奥義の溜め',t:'1段ごとに−4%'}],bupLv=k=>((G.bup||{})[k]||0),bupCost=(k,l)=>({xp:Math.round(400*Math.pow(l+1,1.5)),orb:l+1,o:BUP.findIndex(b=>b.k===k)%4});
function cannon(){if(B.s.rule&&B.s.rule.nocn)return false;if(B.cn<B.cnMax||B.state!=='play')return false;snd('cn');B.cn=0;B.log.cn++;if(SHI){const r=SHI.cn();B.cn=B.cnMax*SHI.cnBack();if(r)return true}B.fx.push({k:'cn',t:0,d:1.2});const base=40+25*B.w;const ck=B.sim?'issen':cnNow().k;
 if(ck==='hyo'){for(const e of B.e)if(!e.dead){hit(e,base*.3*(1+.08*avgL()),null,{cn:1});if(!e.boss)e.frz=Math.max(e.frz,4);else e.slow=Math.max(e.slow,4)}if(!B.sim)B.call={t:'氷結！',d:1};return true}
 if(ck==='rai'){const L=B.e.filter(e=>!e.dead).sort((a,b)=>b.y-a.y).slice(0,5);for(const e of L)hit(e,base*2.6*(1+.08*avgL()),null,{cn:1});if(!B.sim){B.fx.push({k:'bolt',x:0,y:0,t:0,d:.5});B.call={t:'雷霆！',d:1}}return true}
 if(ck==='kaze'){for(const e of B.e)if(!e.dead){e.y=Math.max(ESP,e.y-300);e.stun=Math.max(e.stun,.6)}if(!B.sim)B.call={t:'疾風！',d:1};return true}
 if(ck==='mamori'){B.hb.hp=Math.min(B.hb.max,B.hb.hp+B.hb.max*.3);B.buff=8;if(!B.sim){B.fx.push({k:'heal',x:0,y:BASE_Y-200,t:0,d:.8});B.call={t:'守護！',d:1}}return true}
 for(const e of B.e){if(e.dead)continue;hit(e,base*(1+.08*avgL()),null,{cn:1});if(!e.dead&&!e.boss)knock(e)}return true}
const avgL=()=>{let s=0,n=0;for(const k of B.team){s+=Math.min(effL(k,B.O),B.cap);n++}return n?s/n:1};
function frontY(side){let f=null;const L=side?B.e:B.u;for(const a of L)if(!a.dead){if(side){if(f==null||a.y>f)f=a.y}else{if(f==null||a.y<f)f=a.y}}return f}
// 当たり：性の決まり
function canHit(a,t){if(t.base)return true;if(t.fly&&a.rng<150&&!(a.st||[]).includes('hi'))return false;return true}
function hit(t,d,a,o={}){if(t.dead)return;let m=a&&a.gma||1;if(t.gmd!=null)m*=t.gmd;if(t.vul>0)m*=2.4;if(a&&a.side===1)m*=B.ga||1;const strong=a&&a.st&&t.pr&&a.st.includes(t.pr);
 if(t.side===1){
  if(a&&a.ab&&a.ab.boss&&t.boss)m*=a.ab.boss;if(t.boss&&a&&a.side===0)m*=1+trB('boss')+enB(B.team,'boss');if(t.pr&&a&&a.side===0)m*=1+trB(t.pr)+enB(B.team,t.pr);
  if(strong)m*=3;else if(t.hard&&t.pr&&!o.cn)m*=(a&&a.ab.crit&&R()<a.ab.crit)?1:.08;else if(t.pr==='tetsu'&&!o.cn){m*=(a&&a.ab.crit&&R()<a.ab.crit)?1:.12}else if(t.pr==='rei'&&!o.cn)m*=.5;
  if(t.sh>0&&!strong&&!o.cn){t.sh--;m*=.15}
 }else{ // 仲間が受ける
  if(a&&t.st&&a.pr&&t.st.includes(a.pr))m*=.5;if(t.ab.tough)m*=t.ab.tough;if(a&&a.weak>0)m*=.5;if(t.ab.mir&&a&&a.rng>150)m*=.25;
  if(t.ab.thorn&&a&&a.rng<150&&!a.dead&&!o.refl)hit(a,d*t.ab.thorn,t,{refl:1});
 }
 if(a&&a.ab&&a.ab.rage&&a.side===0)m*=1+1.5*(1-a.hp/a.max);if(a&&a.side===0&&B.buff>0)m*=1.5;if(B.s.kt&&B.t>150)m*=Math.min(3,1+(B.t-150)/45);
 const dd=d*m*DMGX;const before=t.hp;t.hp-=dd;if(B.s.dojo&&t.side===1&&before>0)B.score=(B.score||0)+Math.min(dd,before);t.fl=.12;if(!B.sim&&dd>0)B.num.push({x:t.x,y:t.y-40,v:Math.round(dd),t:0,c:strong?'#ffd85a':m<.3?'#8a8a9a':'#fff'});
 if(a&&a.ab&&a.ab.psn&&t.side===0)t.psn=Math.max(t.psn||0,a.ab.psn);if(a&&a.ab&&a.ab.lol&&t.side===0&&R()<a.ab.lol[0])t.stun=Math.max(t.stun,a.ab.lol[1]);
 if(a&&t.ref&&a.rng<150&&!o.refl&&!a.dead)hit(a,d*t.ref,t,{refl:1});
 if(a&&a.ab&&!(t.wz&&R()<.8)){if(a.ab.kill&&!t.boss&&t.side===1&&R()<a.ab.kill)t.hp=0;if(a.ab.weak&&R()<a.ab.weak[0])t.weak=Math.max(t.weak||0,a.ab.weak[1]);if(a.ab.frz&&R()<a.ab.frz[0]&&!t.boss)t.frz=Math.max(t.frz,a.ab.frz[1]);if(a.ab.slow&&R()<a.ab.slow[0])t.slow=Math.max(t.slow,a.ab.slow[1]);if(a.ab.kn&&R()<a.ab.kn&&!t.boss)knock(t)}
 if(t.hp<=0){
  if(t.guts){t.guts=0;t.hp=1;knock(t);return}
  if(t.rv&&!(a&&a.st&&a.st.includes('so'))){t.rv--;t.hp=t.max*.5;knock(t);if(!B.sim)B.num.push({x:t.x,y:t.y-60,v:'よみがえった',t:0,c:'#e08bff'});return}
  die(t,a);return}
 // ふっとぶ（体力の区切りを越えたら）
 const step=t.max/(t.kb+1),k0=Math.floor((t.max-before)/step),k1=Math.floor((t.max-t.hp)/step);if(k1>k0)knock(t)}
function knock(t){if(t.nokb)return;t.stun=.55;t.fs=0;t.y+=t.side?-70:70;t.y=clamp(t.y,ESP-20,USP+20)}
const CRY=['ぐえっ','おぼえてろ〜','いてて…','ひえ〜','まいった！','つ、強い…','ぷしゅ〜','かあちゃ〜ん','うそ〜ん','にげろ〜'],LAST=['むねん…','この借りは返すぞ…','おぬしら、やるな…','まだ本気じゃなかったのに…','くっ、付喪神ごときに…','見事だ…'];
function die(t,a){t.dead=1;if(SHI)SHI.die(t,a);if(t.mid&&!B.sim&&B.s.df&&!B.dfd&&!B.e.some(e=>e.mid&&!e.dead)){B.dfd=1;B.call={t:t.n+'「'+B.s.df+'」',d:2.4}}if(!B.sim&&t.side===1&&!t.boss&&R()<.22)B.num.push({x:t.x+40,y:t.y-110,v:CRY[Math.floor(R()*CRY.length)],t:-.7,c:'#ffe08a'});if(t.side===1&&t.boss&&!t.dup){B.eb.hp-=B.eb.max*.35;if(!B.sim){B.call={t:'主が倒れた！敵の陣が揺らぐ！',d:2};B.num.push({x:t.x,y:t.y-150,v:BV()[t.bi].n+'「'+LAST[t.bi%LAST.length]+'」',t:-1.6,c:'#ffd85a'});B.fx.push({k:'bolt',x:0,y:0,t:0,d:.6})}}if(t.side===1){B.kills++;const g=Math.round((t.gx||1)*(t.boss?400:15+Math.min(200,t.max/400))*(1+.5*!!(a&&a.ab&&a.ab.gold))*(a&&a.ab&&a.ab.gold2?2:1));B.money=Math.min(wCap(B.w)*1.5,B.money+g);if(!B.sim){B.num.push({x:t.x,y:t.y-20,v:'+'+g,t:0,c:'#ffd85a'});snd('coin')}
  if(a&&a.ab&&a.ab.soul){const n=B.e.find(x=>!x.dead&&x!==t&&Math.abs(x.y-t.y)<300);if(n)hit(n,a.atk*1.2,a)}
  if(a&&a.ab&&a.ab.moon){for(const x of B.e)if(!x.dead&&Math.abs(x.y-t.y)<120)hit(x,a.atk*.6,a)}
  if(!B.sim){B.fx.push({k:'pop',x:t.x,y:t.y,t:0,d:.4,c:t.boss?'#ffd85a':'#fff'});const P=[];for(let i=0;i<10;i++){const a2=R()*6.28,v=80+R()*160;P.push([Math.cos(a2)*v,Math.sin(a2)*v-120])}B.fx.push({k:'burst',x:t.x,y:t.y,t:0,d:.6,P,c:t.boss?'#ffd85a':t.pr?PRC[t.pr]:'#ffb07a'})}}else if(!B.sim){const P=[];for(let i=0;i<6;i++){const a2=R()*6.28,v=60+R()*120;P.push([Math.cos(a2)*v,Math.sin(a2)*v-80])}B.fx.push({k:'burst',x:t.x,y:t.y,t:0,d:.5,P,c:'#9fe8ff'})}}
function act(a,dt){if(a.dead)return;if(a.weak>0)a.weak-=dt;if(a.atkT>0)a.atkT-=dt;if(a.fl>0)a.fl-=dt;
 if(a.boss&&a.roar!=null){a.roar-=dt;if(a.roar<2.4&&!a.rw){a.rw=1;if(!B.sim)B.call={t:BSK[a.bi].n+'が来る！ 奥義で止めろ！',d:2}}if(a.roar<=0){a.roar=11;a.rw=0;bossSkill(a)}}
 if(a.psn>0){a.psn-=dt;a.hp-=a.max*.025*dt;if(a.hp<=0){die(a,null);return}}
 if(a.stun>0){a.stun-=dt;return}if(a.frz>0){a.frz-=dt;return}if((a.hold>0||a.flee>0||a.thief||a.ball)&&SHI.act(a,dt))return;
 const sl=a.slow>0?(a.slow-=dt,.4):1;
 // 前にいる相手を探す
 const foes=a.side?B.u:B.e,dir=a.side?1:-1;let tg=null,best=1e9;
 for(const f of foes){if(f.dead||!canHit(a,f))continue;const d=(f.y-a.y)*dir;if(d<-30)continue;if(a.ab&&a.ab.far&&d<a.ab.far)continue;if(d<=a.rng&&d<best){best=d;tg=f}}
 if(a.warp&&!a.warped&&tg&&best<70){a.warped=1;a.y=Math.min(USP-40,a.y+dir*200);if(!B.sim){B.fx.push({k:'pop',x:a.x,y:a.y,t:0,d:.4,c:'#b9a8ff'});B.call=B.call||{t:a.n+'が後ろに回った！',d:1.2}}return}
 const by=a.side?BASE_Y:EBASE_Y,bd=(by-a.y)*dir,base=a.side?B.hb:B.eb;
 const inBase=bd<=a.rng+20;
 if(!tg&&!inBase){a.fs=0;// 歩く（ただし、相手に触れていたら止まる）
  let block=false;for(const f of foes){if(f.dead)continue;const d=(f.y-a.y)*dir;if(d>-10&&d<24&&canHit(f,a)){block=true;break}}
  if(!block)a.y+=dir*a.sp*sl*dt*(a.side?B.spE:B.spU);a.at=Math.max(a.at,.15);return}
 a.at-=dt*sl;if(a.at>0)return;a.at=a.ai;a.atkT=.24;
 const dmg=a.atk;
 if(a.ewave&&tg){B.wv2.push({y:a.y,d:0,max:a.ewave,dmg:dmg*.7,a,hit:new Set()});if(!B.sim)B.fx.push({k:'shot',x:a.x,y:a.y,y2:a.y+80,t:0,d:.2,c:'#ff6a6a'});return}
 if(a.ar){const lo=a.ab&&a.ab.far?a.ab.far:-30;for(const f of foes){if(f.dead||!canHit(a,f))continue;const d=(f.y-a.y)*dir;if(d>=lo&&d<=a.rng)hit(f,dmg,a)}if(inBase)hitBase(base,dmg)}
 else if(tg)hit(tg,dmg,a);else hitBase(base,dmg);
 if(a.ab&&a.ab.heal){for(const f of B.u)if(!f.dead&&Math.abs(f.y-a.y)<=a.rng)f.hp=Math.min(f.max,f.hp+f.max*a.ab.heal)}
 if(a.ab&&a.ab.wave)B.wv2.push({y:a.y,d:0,max:a.ab.wave,dmg:dmg*.6,a,hit:new Set()});
 if(a.ab&&a.ab.chain&&tg){let c=tg,used=new Set([tg]);for(let i=0;i<a.ab.chain;i++){let n=null,nd=220;for(const f of foes){if(f.dead||used.has(f))continue;const q=Math.abs(f.y-c.y);if(q<nd){nd=q;n=f}}if(!n)break;used.add(n);hit(n,dmg*.4,a);c=n}}
 if(!B.sim)B.fx.push({k:a.rng>150?'shot':'slash',x:a.x,y:a.y,y2:tg?tg.y:by,t:0,d:.22,c:a.side?'#ff6a6a':'#9fe8ff'})}
function hitBase(b,d){if(b===B.hb&&B.inv>0)return;if(b===B.eb&&B.grd)d*=.25;b.hp-=d;if(b===B.hb)B.hbHit=1.2;if(B.s.dojo&&b===B.eb)B.score=(B.score||0)+d;if(b===B.hb)snd('base');else snd('hit')}
function spawnTick(dt){const s=B.s;
 s.w.forEach((w,i)=>{const st=B.wv[i];if(w[4]==='rush'&&!st.warn&&B.t>=w[0]-4&&B.t<w[0]){st.warn=1;if(!B.sim)B.call={t:'大群が来る！壁と範囲攻撃の仲間を用意しよう',d:3.5}}{const at=wo(w).at;if(at!=null&&st.t0==null){if(B.eb.hp<=B.eb.max*at||s.kt&&B.t>=38)st.t0=B.t;else return}}if(B.t<w[0]+(st.t0||0))return;if(w[3]&&st.n>=w[3])return;st.next-=dt;if(B.s.kt&&!B.sim&&!B.hot&&B.t>150){B.hot=1;B.call={t:'夜がふけた。みんな、本気になった！',d:2.4}}if(st.next<=0&&B.e.length<60&&!(s.kt&&!w[3]&&EV()[w[1]].ai==='shoot'&&B.e.filter(e=>e.ei===w[1]&&!e.dead&&!e.mid).length>=4)){st.next=w[2]*(B.bossOut?.7:1);st.n++;const e=mkEnemy(w[1],s.m,w[5]);if(B.rage)e.atk*=1+.5*B.rage;if(e.mid&&!B.sim){B.call={t:B.s.ap&&!B.apd?wName(w)+'「'+B.s.ap+'」':wName(w)+'があらわれた！',d:B.s.ap&&!B.apd?2.6:1.8};B.apd=1;snd('roar')}if(e.mid&&s.kt&&SHI){SHI.appear(e);if(!B.sim&&!(B.foc&&B.foc.t>0))B.foc={a:e,t:1.7}}if(w[4]==='amb'){e.y=USP-330;if(st.n===1&&!B.sim)B.call={t:'後ろから奇襲！',d:1.8}}if(w[4]==='rush'&&st.n===1&&!B.sim)B.call={t:'大群が来た！',d:1.8};B.e.push(e)}});
 if(s.bs!=null&&!B.bossOut&&B.eb.hp<=B.eb.max*s.bt){B.bossOut=true;B.bossT=B.t;B.e.push(mkBoss(s.bs,s.m));if(!B.sim)B.call={t:s.ap?BV()[s.bs].n+'「'+s.ap+'」':'主が現れた！　'+BV()[s.bs].n,d:s.ap?2.6:2}}}
// はじめての人への案内（それぞれ一度だけ）
function coach(){if(B.sim)return;G.tip=G.tip||{};const say=(k,t)=>{if(G.tip[k]||B.call)return;G.tip[k]=1;gSave();B.call={t,d:3.2}};
 if(B.t>1.5)say('dep','下のボタンで仲間を出そう（お金がいる）');
 if(B.t>8&&B.money>=(wCost(B.w)||1e9))say('wal','右上の「財布」で、お金が速くたまる');
 if(B.cn>=B.cnMax&&!(B.s.rule&&B.s.rule.nocn))say('cn','奥義が撃てる！敵をまとめてふっとばす');
 if(B.e.some(e=>e.fly))say('fly','空の敵には、札や槍のように遠くまで届く仲間を出そう');
 if(B.e.some(e=>e.pr))say('pr','敵の頭の字は「しるし」。同じ字に強い仲間を出そう');
 if(B.bossOut)say('boss','主が出た！咆哮で仲間がふっとぶ。壁を出して耐えよう')}
function step(dt){if(!B||B.state!=='play')return;B.t+=dt;if(B.inv>0)B.inv-=dt;if(B.hbHit>0)B.hbHit-=dt;{const r0=B.bossT!=null?Math.min(180,B.bossT+60):180,rl=B.t>r0&&!B.s.tower&&!B.s.dojo&&B.state==='play'?1+Math.floor((B.t-r0)/60):0;if(rl>(B.rage||0)){B.rage=rl;if(!B.sim){B.call={t:rl>1?'怒りが強まる！味方の勢いも増す！':'敵の陣が怒った！味方も奮い立つ！',d:2.2};snd('roar')}}}if(!B.sim)coach();
 {const f=frontY(1);if(f!=null&&(frontY(0)==null?BASE_Y:frontY(0))-f<250&&!B.u.some(u=>!u.dead&&WALLS.includes(u.k)))B.nw+=dt;if(B.money>=wCap(B.w)*.98)B.fz+=dt}
 B.money=B.money>=wCap(B.w)?B.money:Math.min(wCap(B.w),B.money+wRate(B.w)*(1+.25*(B.rage||0))*(1+trB('money')+enB(B.team,'money'))*(B.sim?1:1+.05*bupLv('money'))*dt*(1+.35*B.u.filter(u=>!u.dead&&u.ab.gold).length));
 B.cn=Math.min(B.cnMax,B.cn+dt*(1+trB('cn')));if(B.buff>0)B.buff-=dt;for(const k in B.cd)B.cd[k]=Math.max(0,B.cd[k]-dt);
 spawnTick(dt);if(SHI)SHI.tick(dt);
 for(const w of B.wv2){const d0=w.d,dir=w.a.side?1:-1;w.d+=900*dt;for(const e of (w.a.side?B.u:B.e)){if(e.dead||w.hit.has(e))continue;const q=(e.y-w.y)*dir;if(q>=d0-10&&q<=w.d){w.hit.add(e);hit(e,w.dmg,w.a)}}}B.wv2=B.wv2.filter(w=>w.d<w.max);if(!B.sim)for(const w of B.wv2)B.fx.push({k:'wave',x:0,y:w.y+(w.a.side?1:-1)*w.d,t:0,d:.05,c:w.a.side});
 for(const a of B.u)act(a,dt);for(const a of B.e)act(a,dt);
 for(const a of B.u)if(!a.dead&&!(B.far<=a.y))B.far=a.y;
 B.u=B.u.filter(a=>!a.dead);B.e=B.e.filter(a=>!a.dead);
 if(B.s.dojo&&B.t>=DOJO_T){B.state='win';if(!B.sim)B.call={t:'それまで！',d:2}}else if(B.eb.hp<=0){B.state='win';B.eb.hp=0;if(!B.sim)B.call={t:'勝ちどき！',d:3}}else if(B.hb.hp<=0){if(!B.sim&&!B.revived&&!B.offer&&!B.s.dojo&&B.eb.hp<=B.eb.max*.3){B.offer=1;B.pause=1;B.hb.hp=1;offerRevive();return}B.state='lose';B.hb.hp=0}
 else if(B.t>600||B.s.rule&&B.s.rule.tl&&B.t>=B.s.rule.tl+(B.tlx||0)){B.state='lose';if(!B.sim)B.call={t:'時間切れ…',d:2}}
 if(!B.sim){for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.d);if(B.fx.length>140)B.fx.splice(0,B.fx.length-140);if(B.num.length>18)B.num.splice(0,B.num.length-18);for(const n of B.num)n.t+=dt;B.num=B.num.filter(n=>n.t<.8);if(B.call){B.call.d-=dt;if(B.call.d<=0)B.call=null}}}
// ===== 自動で遊ぶ（測るため。人に見える情報だけを使う）=====
function bot(dt){if(B.state!=='play')return;B.bt=(B.bt||0)-dt;if(B.bt>0)return;B.bt=.25;
 const fe=frontY(1),fu=frontY(0),gap=fe==null?9e9:(fu==null?BASE_Y:fu)-fe,danger=fe!=null&&fe>BASE_Y-260,severe=fe!=null&&fe>BASE_Y-130;
 const rule=B.s.rule||{};if(B.cn>=B.cnMax&&(B.wise&&SHI?(SHI.fireCn()||severe||(B.e.length>=5||danger||B.bossOut)&&!SHI.holdCn()):(B.e.length>=5||danger||B.bossOut)))cannon();
 const WL=['bokuto','fukai','thelm','bhelm','barmor'],walls=B.u.filter(u=>WL.includes(u.k)).length,alive=k=>B.u.filter(u=>u.k===k).length;
 if(B.w<3&&!danger&&gap>250){wallet();return}
 // 敵が近く、壁が少なければ壁
 if(fe!=null&&gap<250&&walls<3){for(const k of WL)if(B.team.includes(k)&&canDep(k)&&alive(k)<4){deploy(k);return}}
 const rich=B.money>=wCap(B.w)*.9&&B.w>=8||B.money>=wCap(B.w)*.98;
 const cand=B.team.filter(k=>!WL.includes(k)&&score(k)>0&&(alive(k)<3||danger||rich)&&ruleOk(rule,k)).sort((a,b)=>score(b)-score(a));
 const ready=cand.filter(k=>B.cd[k]<=0),best=ready[0];
 if(best&&canDep(best)){deploy(best);return}
 // いちばん強い仲間のために貯める（危ないときは、買える中でいちばん良いもの）
 if(best&&U[best].c<=wCap(B.w)&&(!danger||!severe&&B.money>=U[best].c*.5)){if(B.money>=wCap(B.w)*.95&&B.w<8)wallet();return}
 if(B.w<5&&!danger&&B.money>=(wCost(B.w)||1e9)){wallet();return}
 for(const k of ready)if(canDep(k)){deploy(k);return}
 if(rich){for(const k of B.team)if(canDep(k)){deploy(k);return}}
 if(B.w<8&&B.money>=wCap(B.w)*.85)wallet()}
function score(k){const d=U[k];const base=d.atk*mulL(Math.min(effL(k,B.O),B.cap))/d.ai*(d.ar?1.6:1)*Math.sqrt(d.hp/300);const E2=B.e.length?B.e:null;if(!E2)return base;let v=0;const st=d.st||[];
 for(const e of E2){if(e.fly&&d.rng<150&&!st.includes('hi'))continue;if(d.ab&&d.ab.far&&!B.e.some(x=>(USP-x.y)>0))continue;let m=1;if(e.pr&&st.includes(e.pr))m=3;else if(e.hard&&e.pr)m=.08;else if(e.pr==='tetsu')m=(d.ab&&d.ab.crit)?d.ab.crit+.12:.12;else if(e.pr==='rei')m=.5;v+=m*(e.boss?3*((d.ab&&d.ab.boss)||1):e.mid?2.5:1)}return base*v/E2.length}
// 測るための編成：節の性に合わせる（smart）／合わせない（fixed）
function autoTeam(sid,mode){const s=ST[sid],O=owned(),r=s.rule,ks=Object.keys(U).filter(k=>O[k]&&ruleOk(r,k));const prs=[...new Set(s.w.map(wPr).filter(Boolean))],fl=s.w.some(wFly);
 const T=[];const add=k=>{if(k&&O[k]&&ks.includes(k)&&!T.includes(k)&&T.length<10)T.push(k)};
 add('bokuto');add('fukai');add('senri');
 const eff=k=>U[k].atk*mulL(effL(k,O))/U[k].ai*(U[k].ar?1.6:1)/Math.sqrt(U[k].c);
 if(mode!=='fixed'){for(const p of prs)ks.filter(k=>(U[k].st||[]).includes(p)&&U[k].c<=1300).sort((a,b)=>eff(b)-eff(a)).slice(0,3).forEach(add);if(fl)ks.filter(k=>U[k].rng>=200).sort((a,b)=>eff(b)-eff(a)).slice(0,2).forEach(add)}
 ks.slice().sort((a,b)=>eff(b)-eff(a)).filter(k=>mode!=='fixed'||!(U[k].st||[]).length).forEach(add);return T}
function simRun(sid,team,o={}){battle(sid,team,{sim:1});B.wise=o.wise||0;const dt=1/30;const mt=o.max||1e9;while(B.state==='play'&&B.t<mt){bot(dt);step(dt)}return {win:B.state==='win',t:+B.t.toFixed(1),eb:+(B.eb.hp/B.eb.max).toFixed(2),hb:+(B.hb.hp/B.hb.max).toFixed(2),kills:B.kills,dep:B.log.dep,w:B.w,cn:B.log.cn,score:Math.round(B.score||0),wst:B.wst||0,wgo:B.wgo||0}}

// ===== 音（ファイルを使わず、その場で作る）=====
let AC=null;const SL={};
function snd(k){if(!G||G.mute||(B&&B.sim))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}
 const now=AC.currentTime;if(SL[k]&&now-SL[k]<.07)return;SL[k]=now;
 const T=(f,d,ty,v,f2,at)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,now+(at||0));if(f2)o.frequency.exponentialRampToValueAtTime(f2,now+(at||0)+d);g.gain.setValueAtTime(v,now+(at||0));g.gain.exponentialRampToValueAtTime(.001,now+(at||0)+d);o.connect(g);g.connect(AC.destination);o.start(now+(at||0));o.stop(now+(at||0)+d+.02)};
 if(k==='dep')T(520,.08,'square',.05,880);else if(k==='coin'){T(990,.06,'square',.03);T(1320,.08,'square',.03,null,.05)}else if(k==='base')T(120,.18,'sawtooth',.08,60);
 else if(k==='cn')T(200,.6,'sawtooth',.07,1200);else if(k==='win')[523,659,784,1046].forEach((f,i)=>T(f,.18,'square',.05,null,i*.12));else if(k==='lose')[392,330,262].forEach((f,i)=>T(f,.25,'triangle',.06,null,i*.18));else if(k==='hit')T(300,.04,'square',.02,150);else if(k==='roar')T(90,.5,'sawtooth',.09,50)}
// 戦いの音楽：和風の五音の旋律を小さく。主が出るとテンポが上がる
let BGM=null;const MEL=[0,2,4,7,9,7,4,2, 0,4,7,9,12,9,7,4, 2,4,7,4,2,0,-3,0, 0,2,4,2,0,-3,-5,-3],BASS=[0,0,-5,-5,-3,-3,-5,-5];
function bgmTick(){if(!B||B.sim||B.state!=='play'||G.mute||!AC||B.pause){return}const now=AC.currentTime,b=BGM;const spb=B.bossOut?.17:.22;if(b.next<now-.3)b.next=now+.05;while(b.next<now+.3){const i=b.i%MEL.length,f=330*Math.pow(2,MEL[i]/12);const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.025,b.next);g.gain.exponentialRampToValueAtTime(.001,b.next+spb*.9);o.connect(g);g.connect(AC.destination);o.start(b.next);o.stop(b.next+spb);
  if(i%4===0){const o2=AC.createOscillator(),g2=AC.createGain();o2.type='sine';o2.frequency.value=110*Math.pow(2,BASS[(i/4|0)%BASS.length]/12);g2.gain.setValueAtTime(.04,b.next);g2.gain.exponentialRampToValueAtTime(.001,b.next+spb*3.5);o2.connect(g2);g2.connect(AC.destination);o2.start(b.next);o2.stop(b.next+spb*4)}
  if(i%2===0){const o3=AC.createOscillator(),g3=AC.createGain();o3.type='square';o3.frequency.setValueAtTime(90,b.next);o3.frequency.exponentialRampToValueAtTime(40,b.next+.06);g3.gain.setValueAtTime(.025,b.next);g3.gain.exponentialRampToValueAtTime(.001,b.next+.07);o3.connect(g3);g3.connect(AC.destination);o3.start(b.next);o3.stop(b.next+.08)}
  b.next+=spb;b.i++}}
function bgmStart(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}BGM={i:0,next:AC.currentTime+.1}}
// ===== 絵 =====
const IMG={};function im(k){if(!IMG[k]){const i=new Image();i.src='art/'+k+'.webp';IMG[k]=i}return IMG[k]}
// 性を付けた敵は、その性の色をかぶせた絵を1度だけ作って使う
// 絵の色ちがい。pr＝しるしの色、'#rrggbb/強さ'＝地図ごとの色ちがい、inv＝鏡の写し、white＝当たった光、ice＝凍った色（canvas の filter は iPhone の Safari で効かないので、重ね塗りで作る）
const TIM={};function tim(k,pr){const id=k+pr;if(TIM[id])return TIM[id];const i=im(k);if(!i.complete||!i.naturalWidth)return i;const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);const lay=(op,al,col)=>{x.globalCompositeOperation=op;x.globalAlpha=al;x.fillStyle=col;x.fillRect(0,0,c.width,c.height)},cut=()=>{x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(i,0,0);c.complete=true;return TIM[id]=c};
 if(pr[0]==='#'){const [col,al]=pr.split('/');lay('color',.9,col);lay('source-over',+al||.22,col);return cut()}if(pr==='inv'){lay('difference',1,'#fff');lay('color',.7,'#a9b8ff');return cut()}if(pr==='white'){lay('source-over',.72,'#fff');return cut()}if(pr==='ice'){lay('color',.9,'#7fd8ff');lay('source-over',.3,'#c8f2ff');return cut()}
 x.globalCompositeOperation='source-atop';x.globalAlpha=.5;x.fillStyle={tetsu:'#8fa3b8',rei:'#7d6bff',hi:'#4fc9ff',so:'#b23fe0',ko:'#e07a1a'}[pr]||'#fff';x.fillRect(0,0,c.width,c.height);c.complete=true;return TIM[id]=c}
const nW=i=>i.naturalWidth||i.width,nH=i=>i.naturalHeight||i.height;
// 奇譚の色ちがいの敵（kitan.js の sk）。画面の <img data-sk> は、絵が届いてから色を付ける
const skOf=(s,i)=>{const t=s&&s.kt&&KT[s.mi];return t&&t.sk&&t.sk[i]||null};
function skImg(){document.querySelectorAll('img[data-sk]').forEach(e=>{const [k,c]=e.dataset.sk.split('|'),i=im(k),f=()=>{const t=tim(k,c);if(t.toDataURL){e.src=t.toDataURL();delete e.dataset.sk}};if(i.complete&&i.naturalWidth)f();else i.addEventListener('load',f,{once:true})})}
// ===== 画面 =====
let cv,cx,W=0,H=0,DPR=1,raf=0,last=0,drag=null;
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
function draw(){if(!B)return;cx.setTransform(DPR,0,0,DPR,0,0);if(B.quake>0){B.quake-=1/60;cx.translate((Math.random()-.5)*12,(Math.random()-.5)*12)}const sc=H/VIEW;
 // カメラ：前線を追う（指で動かしたら少し止まる）
 const fu=frontY(0),fe=frontY(1);let want=LANE-VIEW;const mid=fu!=null&&fe!=null?(fu+fe)/2:fe!=null?fe:fu!=null?fu:LANE;want=clamp(B.hbHit>0||fu==null?LANE-VIEW:fe==null?fu-VIEW*.7:fu-fe<=VIEW*.8?mid-VIEW*.55:fu-VIEW*.8,B.s.kt?-130:0,LANE-VIEW);if(B.pan>0){B.pan-=1/60;const p=clamp(1-(B.pan-.3)/2,0,1);B.cam=(LANE-VIEW)*p*p*(3-2*p)}else if(B.foc&&B.foc.t>0){B.foc.t-=1/60;B.cam+=(clamp(B.foc.a.y-VIEW*.5,-330,LANE-VIEW)-B.cam)*.14}else if(B.camHold>0)B.camHold-=1/60;else B.cam+=(want-B.cam)*.04;
 const ty=y=>(y-B.cam)*sc,X=x=>W/2+x*sc;
 const bg=im('g'+B.s.a);cx.fillStyle='#0b0811';cx.fillRect(0,0,W,H);if(bg.complete&&bg.naturalWidth){const bh=LANE*sc,bw=bh*bg.naturalWidth/bg.naturalHeight;if(B.s.kt){const w2=Math.max(W,H*.72),h2=w2*1.5;cx.globalAlpha=.95;cx.drawImage(bg,(W-w2)/2,-(h2-H)*clamp(B.cam/Math.max(1,LANE-VIEW),0,1),w2,h2);cx.globalAlpha=1}else{cx.globalAlpha=.55;cx.drawImage(bg,(W-bw)/2,ty(0),bw,bh);cx.globalAlpha=1}}
 cx.fillStyle=B.s.kt?'rgba(0,0,0,.16)':'rgba(0,0,0,.3)';cx.fillRect(W/2-170*sc,0,340*sc,H);const SQ=SHI&&B.gm||SHI&&B.s.kt?{X,ty,sc,W,H,now:performance.now()/1000,txt(t,x,y,c,f){cx.font=`900 ${Math.round(f*sc+4)}px sans-serif`;cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.8)';cx.strokeText(t,x,y);cx.fillStyle=c;cx.fillText(t,x,y)}}:null;if(SQ)SHI.draw(cx,SQ);
 // 陣（親玉の登場中と、上に文字が出ている間は、敵の陣の字を消す）
 const hush=B.foc&&B.foc.t>0||B.e.some(e=>e.mid&&!e.dead&&Math.abs(e.y-EBASE_Y)<170);
 const gate=(y,c,lab,b)=>{const top=y<LANE/2;cx.fillStyle=c;cx.fillRect(W/2-120*sc,ty(y)-30*sc,240*sc,60*sc);cx.beginPath();if(top){cx.moveTo(W/2-140*sc,ty(y)-30*sc);cx.lineTo(W/2,ty(y)-80*sc);cx.lineTo(W/2+140*sc,ty(y)-30*sc)}else{cx.moveTo(W/2-150*sc,ty(y)-30*sc);cx.lineTo(W/2+150*sc,ty(y)-30*sc);cx.lineTo(W/2+150*sc,ty(y)-40*sc);cx.lineTo(W/2-150*sc,ty(y)-40*sc);cx.moveTo(W/2-100*sc,ty(y)-30*sc);cx.rect(W/2-100*sc,ty(y)-30*sc,10*sc,0);}cx.fill();if(!top){cx.fillStyle='#c0392b';cx.fillRect(W/2-110*sc,ty(y)-30*sc,12*sc,60*sc);cx.fillRect(W/2+98*sc,ty(y)-30*sc,12*sc,60*sc)}else{cx.fillStyle='#2a0d12';cx.fillRect(W/2-20*sc,ty(y)-5*sc,40*sc,35*sc)}cx.fillStyle='#fff';cx.font=`900 ${Math.round(18*sc+6)}px sans-serif`;cx.textAlign='center';if(!(top&&hush&&!B.s.dojo))cx.fillText(lab,W/2,ty(y)+7);const f=b.hp/b.max;cx.fillStyle='#000a';cx.fillRect(W/2-120*sc,ty(y)+34*sc,240*sc,8);cx.fillStyle=c;cx.fillRect(W/2-120*sc,ty(y)+34*sc,240*sc*f,8)};
 gate(EBASE_Y,'#7a1f2a',B.s.dojo?'点数 '+Math.round(B.score||0)+'　のこり'+Math.max(0,Math.ceil(DOJO_T-B.t))+'秒':'敵の陣 '+Math.ceil(B.eb.hp)+(B.grd?'　親玉が守っている':''),B.eb);
 // カイ（自分の陣）
 const kai=im('h'+(B.state==='win'?5:B.state==='lose'?3:B.state==='play'&&B.cnFlash>0?4:B.hb.hp<B.hb.max*.3?(Math.floor(performance.now()/300)%2?1:2):B.state==='lose'?3:0));if(kai.complete&&kai.naturalWidth){const z=120*sc;cx.drawImage(kai,W/2-z*.5,ty(BASE_Y)-z*1.05,z*kai.naturalWidth/kai.naturalHeight,z)}
 gate(BASE_Y,'#1f4a7a','カイの陣 '+Math.ceil(B.hb.hp),B.hb);
 // 付喪神と敵
 const L=[...B.e,...B.u].sort((a,b)=>a.y-b.y);const now=performance.now()/1000,TG=[];
 for(const a of L){if(a.ball){SHI.SK.yuki.body(a,cx,SQ);continue}const img=a.fl>0?tim(a.im,'white'):a.frz>0?tim(a.im,'ice'):a.mirr?tim(a.im,'inv'):a.tint?tim(a.im,a.tint):im(a.im);const z=(a.boss?190:a.side?84*(a.bigz||1):78)*sc;const hop=a.side===0&&a.stun<=0&&a.frz<=0&&!(a.atkT>0)?Math.abs(Math.sin(now*(B.state==='win'?14:9)+a.x))*(B.state==='win'?22:9)*sc:0;
  const ap=a.atkT>0?1-a.atkT/.24:0,lunge=a.atkT>0?Math.sin(Math.PI*ap)*(a.rng>150?6:18)*sc:0;const y=ty(a.y)-hop+(a.side?lunge:-lunge),x=X(a.x);
  cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(x,ty(a.y)+z*.06,z*.3,z*.07,0,0,6.3);cx.fill();
  if(a.tf){cx.fillStyle='rgba(255,216,90,.22)';cx.beginPath();cx.arc(x,y-z*.45,z*.46,0,6.3);cx.fill();cx.fillStyle='rgba(255,236,150,.25)';cx.beginPath();cx.arc(x,y-z*.45,z*.3,0,6.3);cx.fill();cx.fillStyle='#fff6c0';for(let i=0;i<3;i++){const ph=now*2+i*2.1+a.x;const sx=x+Math.cos(ph)*z*.35,sy=y-z*.5+Math.sin(ph*1.3)*z*.35,r2=(2+2*Math.abs(Math.sin(ph*3)))*sc;cx.fillRect(sx-r2/2,sy-r2*1.5,r2,r2*3);cx.fillRect(sx-r2*1.5,sy-r2/2,r2*3,r2)}cx.strokeStyle='rgba(255,216,90,'+(.55+.35*Math.sin(now*4+a.x))+')';cx.lineWidth=3*sc;cx.beginPath();cx.ellipse(x,ty(a.y)+z*.06,z*.42,z*.11,0,0,6.3);cx.stroke()}
  cx.save();if(a.shadow)cx.globalAlpha=.6;
  if(a.stun>0){cx.translate(x,y-z*.45);cx.rotate((a.side?-1:1)*(.55-a.stun)*9);cx.translate(-x,-(y-z*.45))}
  else if(a.side===0&&a.atkT>0&&a.rng<=150){cx.translate(x,y-z*.2);cx.rotate(-.8+1.6*ap);cx.translate(-x,-(y-z*.2))}
  else if(a.side===1&&a.atkT>0){cx.translate(x,y);cx.scale(1+.12*Math.sin(Math.PI*ap),1-.08*Math.sin(Math.PI*ap));cx.translate(-x,-y)}
  if(img.complete&&nW(img)){const w=z*nW(img)/nH(img);cx.drawImage(img,x-w/2,y-z*.9,w,z)}else{cx.fillStyle=a.side?'#f66':'#6cf';cx.fillRect(x-10,y-20,20,20)}
  cx.restore();
  if((a.side===0||a.mirr)&&(!(a.na||a.nf)||a.stun>0))face(a,x,y-z*.5,sc,now);
  const tag=a.pr?(a.hard?'極':'')+PRN[a.pr]+(a.sh>0&&!a.hard?'殻':''):a.fly?'空':'';if(tag){const c=a.pr?PRC[a.pr]:PRC.hi;cx.font=`900 ${Math.round(11*sc+5)}px sans-serif`;const tw=cx.measureText(tag).width+8;const lx=x-z*.32,ly=y-z*.9;if(!TG.some(q=>q[2]===tag&&Math.abs(q[0]-lx)<tw*1.3&&Math.abs(q[1]-ly)<34)){TG.push([lx,ly,tag]);cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(lx-tw/2,ly-12,tw,15);if(a.hard){cx.strokeStyle=c;cx.lineWidth=2;cx.strokeRect(lx-tw/2,ly-13,tw,17)}cx.fillStyle=c;cx.textAlign='center';cx.fillText(tag,lx,ly)}}
  const f=a.hp/a.max;if(f<1){cx.fillStyle='#000a';cx.fillRect(x-z*.3,y+3,z*.6,5);cx.fillStyle=a.side?'#ff5a5a':'#5aff8a';cx.fillRect(x-z*.3,y+3,z*.6*f,5)}}
 if(SQ)SHI.over(cx,SQ);
 for(const f of B.fx){const p=f.t/f.d;if(f.k==='slash'&&f.c!=='#ff6a6a'){cx.strokeStyle=f.c;cx.globalAlpha=1-p;cx.lineWidth=6*sc;cx.beginPath();cx.arc(X(f.x),ty(f.y)-34*sc,34*sc,-2.6+p,-0.5+p);cx.stroke();cx.globalAlpha=1}
  else if(f.k==='slash'||f.k==='shot'){cx.strokeStyle=f.c;cx.globalAlpha=1-p;cx.lineWidth=f.k==='shot'?3:5;cx.beginPath();cx.moveTo(X(f.x),ty(f.y)-20*sc);cx.lineTo(X(f.x*.3),ty(f.y2)-20*sc);cx.stroke();cx.globalAlpha=1}
  else if(f.k==='wave'){const dn=f.c?1:-1,wy=ty(f.y);cx.lineCap='round';for(let i=0;i<3;i++){cx.strokeStyle=(f.c?['rgba(255,120,100,.9)','rgba(255,90,90,.5)','rgba(255,90,90,.22)']:['rgba(255,240,160,.9)','rgba(255,228,94,.5)','rgba(255,228,94,.22)'])[i];cx.lineWidth=(9-i*2)*sc;const y=wy-dn*i*13*sc;cx.beginPath();for(let x=-120;x<=120;x+=12){const yy=y+dn*(16*Math.cos(x/120*1.57)+4*Math.sin(x*.16+now*14))*sc;x===-120?cx.moveTo(W/2+x*sc,yy):cx.lineTo(W/2+x*sc,yy)}cx.stroke()}cx.lineCap='butt'}
  else if(f.k==='roar'){cx.strokeStyle='rgba(255,90,90,'+(1-p)+')';cx.lineWidth=8;cx.beginPath();cx.arc(X(f.x),ty(f.y),300*sc*p,0,6.3);cx.stroke()}
  else if(f.k==='bolt'){cx.fillStyle='rgba(255,240,120,'+(.45*(1-p))+')';cx.fillRect(0,0,W,H)}
  else if(f.k==='heal'){cx.strokeStyle='rgba(120,255,140,'+(1-p)+')';cx.lineWidth=6;cx.beginPath();cx.arc(X(f.x),ty(f.y)-40*sc,(40+80*p)*sc,0,6.3);cx.stroke()}
  else if(f.k==='sun'){cx.fillStyle='rgba(255,150,40,'+(.4*(1-p))+')';cx.fillRect(0,0,W,H)}
  else if(f.k==='burst'){cx.fillStyle=f.c;cx.globalAlpha=1-p;for(const [vx,vy] of f.P){cx.beginPath();cx.arc(X(f.x+vx*p),ty(f.y-30+vy*p+260*p*p),(5-3*p)*sc+1,0,6.3);cx.fill()}cx.globalAlpha=1}
  else if(f.k==='pop'){cx.strokeStyle=f.c;cx.globalAlpha=1-p;cx.lineWidth=3;cx.beginPath();cx.arc(X(f.x),ty(f.y)-20*sc,(10+40*p)*sc,0,6.3);cx.stroke();cx.globalAlpha=1}
  else if(f.k==='cn'){const yy=ty(BASE_Y-(LANE)*p);cx.fillStyle='rgba(255,216,90,'+(.5*(1-p))+')';cx.fillRect(0,yy-30,W,60);cx.fillStyle='rgba(255,255,255,'+(.3*(1-p))+')';cx.fillRect(0,0,W,H)}}
 for(const n of B.num){cx.globalAlpha=1-n.t/.8;cx.fillStyle=n.c;cx.font=`900 ${Math.round(12*sc+6)}px sans-serif`;cx.textAlign='center';cx.fillText(n.v,X(n.x),ty(n.y)-n.t*40);cx.globalAlpha=1}
 if(B.say){B.say.d-=1/60;if(B.say.d<=0)B.say=null;else{cx.fillStyle='rgba(255,255,255,.92)';const tw=Math.min(W-20,cx.measureText(B.say.t).width+30);cx.font='900 14px sans-serif';const w2=cx.measureText(U[B.say.k].n+'「'+B.say.t+'」').width+20;cx.fillRect(W/2-w2/2,H-70,w2,30);cx.fillStyle='#222';cx.textAlign='center';cx.fillText(U[B.say.k].n+'「'+B.say.t+'」',W/2,H-50)}}
{const mx=W-12,y0=46,y1=H-16,Y=v=>y0+(y1-y0)*v/LANE;cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(mx-6,y0-6,12,y1-y0+12);cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=1;cx.strokeRect(mx-7,Y(B.cam),14,Y(B.cam+VIEW)-Y(B.cam));
   for(const e of B.e){cx.fillStyle=e.boss?'#ffd85a':'#ff6a6a';cx.fillRect(mx-(e.boss?4:2),Y(e.y)-(e.boss?4:1),e.boss?8:4,e.boss?8:3)}for(const u of B.u){cx.fillStyle='#7ad0ff';cx.fillRect(mx-2,Y(u.y)-1,4,3)}
   const hbF=B.hb.hp/B.hb.max,ebF=B.eb.hp/B.eb.max;cx.fillStyle='#7a1f2a';cx.fillRect(mx-6,y0-14,12,8);cx.fillStyle='#ff6a6a';cx.fillRect(mx-6,y0-14,12*Math.max(0,Math.min(1,ebF)),8);cx.fillStyle='#1f4a7a';cx.fillRect(mx-6,y1+2,12,8);cx.fillStyle='#7ad0ff';cx.fillRect(mx-6,y1+2,12*Math.max(0,hbF),8);
   if(B.hbHit>0&&ty(BASE_Y)>H-10&&B.state==='play'){cx.fillStyle=`rgba(255,60,60,${.55+.35*Math.sin(performance.now()/90)})`;cx.fillRect(0,H-34,W,30);cx.fillStyle='#fff';cx.font='900 16px sans-serif';cx.textAlign='center';cx.fillText('▼ 陣が攻められている！（下へなぞる）',W/2,H-13)}}
 if(SQ){const b=SHI.bar();if(b){const h=30;cx.fillStyle=b.bad?'rgba(90,16,20,.88)':'rgba(12,8,24,.85)';cx.fillRect(8,6,W-34,h);if(b.p!=null){cx.fillStyle=b.bad?'rgba(255,90,70,.45)':'rgba(120,190,255,.35)';cx.fillRect(8,6,(W-34)*Math.max(0,Math.min(1,b.p)),h)}cx.fillStyle=b.c;cx.beginPath();cx.arc(24,6+h/2,12,0,6.3);cx.fill();cx.fillStyle='#1a1026';cx.font='900 14px sans-serif';cx.textAlign='center';cx.fillText(b.kj,24,6+h/2+5);cx.fillStyle='#fff';cx.textAlign='left';let fz=14;const T2=b.t+(b.s!=null?'　'+b.s+'秒':'');cx.font=`700 ${fz}px sans-serif`;while(fz>9&&cx.measureText(T2).width>W-80){fz--;cx.font=`700 ${fz}px sans-serif`}cx.fillText(T2,42,6+h/2+5);cx.textAlign='center'}}
 if(B.call){const big=B.call.t.length<=6;cx.fillStyle='rgba(0,0,0,.5)';cx.fillRect(0,H*.3-(big?40:26),W,big?72:44);cx.fillStyle='#ffd85a';let fz=big?38:18;cx.font=`900 ${fz}px sans-serif`;while(fz>10&&cx.measureText(B.call.t).width>W-16){fz--;cx.font=`900 ${fz}px sans-serif`}cx.textAlign='center';cx.fillText(B.call.t,W/2,H*.3+(big?12:4))}
 if(B.s.rule&&B.s.rule.tl&&B.state==='play'){const l=Math.max(0,Math.ceil(B.s.rule.tl+(B.tlx||0)-B.t));const y0=B.gm?42:8;cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(8,y0,110,34);cx.fillStyle=l<=15?'#ff6a6a':'#ffd85a';cx.font='900 20px sans-serif';cx.textAlign='left';cx.fillText('のこり '+l+'秒',16,y0+24)}
 if(B.s.dojo&&B.state==='play'){cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(8,8,170,46);cx.fillStyle='#ffd85a';cx.font='900 20px sans-serif';cx.textAlign='left';cx.fillText(Math.round(B.score||0).toLocaleString()+' 点',16,30);cx.fillStyle='#fff';cx.font='700 13px sans-serif';cx.fillText('のこり '+Math.max(0,Math.ceil(DOJO_T-B.t))+' 秒',16,48)}}
function offerRevive(){const s=mainS(),B0=B;const box=$('#grev');box.hidden=false;box.innerHTML=`<p><b>陣が落ちる！</b></p><p>福玉50で立て直す？<br>陣まんたん・雑魚ぜんぶふっとばし・お金と奥義まんたん${B.s.rule&&B.s.rule.tl?'・時間+30秒':''}（1戦に1回）</p><p class="gsub">いまの福玉 ${s.gy||0}</p><div class="gbar"><button id="grevN">あきらめる</button><button id="grevY" class="gbig" ${(s.gy||0)<50?'disabled':''}>立て直す（福玉50）</button></div>`;
 $('#grevN').onclick=()=>{box.hidden=true;B.pause=0;B.state='lose';B.hb.hp=0};$('#grevY').onclick=()=>{if(B!==B0||!B||B.state!=='play'){box.hidden=true;return}if(!addFuku(-50,'合戦で立て直す'))return;box.hidden=true;B.revived=1;B.tlx=30;B.hb.hp=B.hb.max;B.inv=6;for(const st of B.wv)st.next=Math.max(st.next,10);B.money=Math.max(B.money,wCap(B.w));B.cn=B.cnMax;for(const e of B.e)if(!e.dead){e.y=Math.min(e.y,e.boss?ESP+260:ESP+120+Math.random()*300);e.stun=Math.max(e.stun||0,3);e.frz=0;if(!e.boss){const P=[];for(let i=0;i<10;i++){const a2=Math.random()*6.28,v=80+Math.random()*160;P.push([Math.cos(a2)*v,Math.sin(a2)*v-120])}B.fx.push({k:'burst',x:e.x,y:e.y,t:0,d:.6,P,c:'#ffd85a'});e.dead=1}}B.call={t:'立て直した！',d:2.2};B.pause=0;top()}}
function hudB(){if(!B)return;const m=Math.floor(B.money);$('#gmoney').textContent=m+' / '+wCap(B.w);const c=wCost(B.w);const wb=$('#gwal');wb.innerHTML=`財布 Lv${B.w}<small>${c==null?'最大':'→ '+c}</small>`;const wm=B.s.rule&&B.s.rule.wmax&&B.w>=B.s.rule.wmax;wb.disabled=c==null||B.money<c||!!wm;if(wm)wb.innerHTML=`財布 Lv${B.w}<small>この節の上限</small>`;
 const cn=$('#gcn');cn.style.setProperty('--p',(B.cn/B.cnMax*100).toFixed(0)+'%');const nocn=!!(B.s.rule&&B.s.rule.nocn);cn.disabled=nocn||B.cn<B.cnMax;cn.classList.toggle('ready',!nocn&&B.cn>=B.cnMax);{const t=nocn?'奥義なし':SHI&&SHI.cnName()||'奥義',v=t.replace(/ /g,'').length;if(cn.dataset.t!==t){cn.dataset.t=t;cn.innerHTML=t.replace(/ /g,'<br>');cn.classList.toggle('sm',v===4);cn.classList.toggle('xs',v>4);cn.classList.toggle('x3',t.split(' ').length>2)}}
 const eps=new Set(B.e.filter(e=>!e.dead&&e.pr).map(e=>e.pr));document.querySelectorAll('#gunits [data-k]').forEach(b=>{const k=b.dataset.k,cd=B.cd[k];{const hp=B.kn&&(U[k].st||[]).find(p=>eps.has(p));let t=b.querySelector('.ghot');if(hp&&!t){t=document.createElement('i');t.className='ghot';b.appendChild(t)}if(t){t.hidden=!hp;if(hp){t.textContent=PRN[hp]+'に強い';t.style.background=PRC[hp]}}b.classList.toggle('hot',!!hp)}b.style.setProperty('--cd',(cd/U[k].cd*100).toFixed(0)+'%');b.classList.toggle('no',!canDep(k))})}
function loop(ts){raf=requestAnimationFrame(loop);if(BGM)bgmTick();const dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;if(!B)return;if(B.state==='play'&&!B.pause){if(B.auto)bot(dt*(G.x2?2:1));step(dt);if(G.x2&&B.state==='play'&&!B.pause)step(dt);if(B.cnFlash>0)B.cnFlash-=dt}draw();hudB();if(B.state!=='play'&&!B.shown){B.shown=1;setTimeout(result,700)}}
// ===== 画面のつくり =====
const ART2=window.ART2||{},na=k=>isTF(k)&&ART2['t_'+k]?'t_'+k:ART2['n_'+k]?'n_'+k:null;
function iconOf(k){const d=U[k];if(na(k))return 'art/'+na(k)+'.webp';if(G&&G.evo&&G.evo[k]&&canEvo(k))return 'art/s'+window.J[d.j].si+'.webp';return 'art/'+(d.im||('i'+window.J[d.j].i))+'.webp'}
function pg(id){if(typeof revT!=="undefined")revT++;document.querySelectorAll('.gpg').forEach(p=>p.hidden=p.id!==id);top()}
const endOpen=()=>{if(!G.djo&&(G.clr['6-4']||G.tw||G.dj&&G.dj.best))G.djo=1;return !!G.djo};
const log=(k,v)=>{if(!G)return;const L=G.plog=G.plog||[];L.push([Math.round(Date.now()/1000),k,v]);if(L.length>250)L.splice(0,L.length-250)};
function top(){kiTick();gSave();const s=mainS();$('#gki').textContent=G.ki+' / '+KIMAX();$('#ggy').textContent=s.gy||0;$('#gxp').textContent=G.xp;
 const r=G.ki>=KIMAX()?'':' ('+Math.max(0,Math.ceil((KIRATE-(Date.now()-G.kt))/1000))+'秒)';$('#gkit').textContent=r}
function mapPg(){const A=window.A;let h='',ev='',en='';const prevMain=i=>{let j=i-1;while(j>=0&&ST[j].rule)j--;return j},open=sid=>sid===0||prevMain(sid)<0||!!G.clr[ST[prevMain(sid)].id];
 const tags=s=>[...new Set(s.w.map(wPr).filter(Boolean))].map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join('')+(s.w.some(wFly)&&!s.w.some(w=>wPr(w)==='hi')?`<i style="color:${PRC.hi}">空</i>`:'')+(s.bs!=null?'<i style="color:#ffd85a">主</i>':'');
 // 物語：いま挑んでいる地を上に。越えた地はたたむ
 let cur=0;for(let a=0;a<12;a++)if(open(a*4))cur=a;
 for(let a=cur;a>=0;a--){const L=[0,1,2,3].map(k=>[ST[a*4+k],a*4+k]),st=L.reduce((x,[s])=>x+(G.clr[s.id]||0),0);h+=`<details class="gar" ${a===cur?'open':''}><summary>${A[a].n}<small>★${st}/12</small></summary><div class="gst">`+L.map(([s,i])=>{const c=G.clr[s.id]||0;return `<button data-s="${i}" ${open(i)?'':'disabled'}><b>${s.id}　${s.n}</b><span>${tags(s)}</span><em>${s.rule?'<b style="color:#ff9a5a">寄り道・条件</b>　':''}${s.surp?'<b style="color:#ff7aa8">！</b>　':''}目安Lv${meyasu(s)}　気力${s.ki}　${c?'★'.repeat(c)+'☆'.repeat(3-c):'はじめて：福玉'+firstGy(s)}</em></button>`}).join('')+'</div></details>'}
 if(G.clr['12-4']){const op2=i=>{let j=i-1;while(j>=C2START&&ST[j].rule)j--;return i===C2START||j<C2START||!!G.clr[ST[j].id]};let h2='',c2=0;for(let a=0;a<12;a++)if(op2(C2START+a*4))c2=a;
  for(let a=c2;a>=0;a--){const L=[0,1,2,3].map(k=>[ST[C2START+a*4+k],C2START+a*4+k]);h2+=`<details class="gar" ${a===c2?'open':''}><summary>真・${A[a].n}<small>お宝「${TR[a].n}」+${Math.round(trPt(a)*2.5)}%</small></summary><div class="gst">`+L.map(([x,i])=>{const q=(G.tr||{})[x.id]||0,c=G.clr[x.id]||0;return `<button data-s="${i}" ${op2(i)?'':'disabled'}><b>${x.id}　${x.n}</b><span>${tags(x)}</span><em>気力${x.ki}　${c?'★'.repeat(c)+'☆'.repeat(3-c):''}　お宝：${q===2?'金':q===1?'銅（★3で金）':'まだ'}</em></button>`}).join('')+'</div></details>'}
  h=`<h3>第二章　<small>節ごとにお宝。地の4つがそろうと、ずっと強くなる</small></h3>${h2}<h3>第一章</h3>`+h}
 // 毎日：イベントと修行
 if(G.clr['2-4']){const ei=evNow(),e=EVW[ei],wk=weekNo();G.evc=G.evc&&G.evc.wk===wk?G.evc:{wk,d:{}};const n=EVW[(ei+1)%EVW.length];
  ev+=`<h3>今週のイベント「${e.n}」<small>あと${evLeft()}日</small></h3><p class="gsub">${e.d}</p><div class="gst">`+ST.map((s,i)=>[s,i]).filter(([s])=>s.evw===ei).map(([s,i])=>`<button data-s="${i}"><b>${s.n}</b><span>${tags(s)}</span><em>気力${s.ki}　${G.evc.d[s.id]?'今週は越えた':'福玉'+EVQ[s.eq].gy}${s.eq===2&&!(G.evg||{})[e.n]?`　<b style="color:#ffd85a">＋${U[e.u].n}</b>`:''}</em></button>`).join('')+`<span class="gnx"><img src="${iconOf(n.u)}">来週は「${n.n}」<br>もらえる仲間：${U[n.u].n}</span></div>`}
 {const td=new Date().getDay(),all=ST.filter(s=>s.daily===td),mxd=all.reduce((a,s,i)=>G.clr[s.id]?i:a,-1),dl=all.filter((s,i)=>i===mxd||i===mxd+1);if(G.clr['1-4'])ev+=`<h3>今日の修行<small>${DAYN[td]}曜日・1日3回まで</small></h3><div class="gst">`+dl.map(s=>{const i=ST.indexOf(s),n=G.dtry[s.id]||0,d=DLY[s.daily];return `<button data-s="${i}" ${n>=3?'disabled':''}><b>${s.n}</b><em>経験${Math.round(d.xp*(1+s.dq)*xpF())}${d.orb==null?'':d.orb===-1?'　玉すべて':'　'+ORB[d.orb].n}　のこり${3-n}回</em></button>`}).join('')+'</div>'}
 // 塔・道場
 if(endOpen()){const f=(G.tw||0)+1;en+=`<h3>奈落の塔<small>いちばん上 ${G.tw||0}階</small></h3><div class="gst"><button data-tw="${f}"><b>${f}階に挑む</b><span>${f%10===0?'主の階':'のぼるほど強くなる'}</span><em>気力6${f%10===0&&!(G.twg||{})[f]?'　はじめて：福玉'+(20+f):''}</em></button>${G.tw?`<button data-tw="${G.tw}"><b>${G.tw}階（もう一度）</b><span>経験を稼ぐ</span><em>気力6</em></button>`:''}</div>`;
  dojoSet();const dj=djNow();en+=`<h3>腕比べ道場<small>あと${evLeft()}日</small></h3><p class="gsub">今週の相手は${BV()[ST[DOJO].bs].n}。2分でどれだけ傷を与えられるか</p><div class="gst"><button data-s="${DOJO}"><b>腕比べに挑む</b><span>今週の最高 ${dj.best.toLocaleString()} 点</span><em>気力5　${dj.got<DJT.length?DJT[dj.got].s.toLocaleString()+'点で'+DJT[dj.got].t:'今週のごほうびは全部もらった'}</em></button></div>`}
 const T=[['st','物語',1],['kt','奇譚',1],['ev','毎日',feat('mis')],['end','塔・道場',endOpen()]].filter(t=>t[2]);if(!T.some(([k])=>k===G.mtab))G.mtab='st';
 const dot={kt:ktGo()&&KT.some((t,i)=>ktOpen(i)&&!(G.ktsee||{})[i]),ev:dayDot()};
 $('#gtabs').hidden=T.length<2;$('#gtabs').innerHTML=T.map(([k,n])=>`<button data-mt="${k}" class="${k==='kt'&&!ktGo()?'lk':''}">${n}${k==='kt'&&!ktGo()?'<small>2-4のあと</small>':''}${dot[k]?'<u></u>':''}</button>`).join('');
 const seen=()=>{const nw=KT.map((t,i)=>i).filter(i=>ktOpen(i)&&!(G.ktsee||{})[i]);if(nw.length){G.ktsee=Object.assign({},G.ktsee);for(const i of nw)G.ktsee[i]=1;G.kto=nw[nw.length-1];gSave()}};
 const show=()=>{if(G.mtab==='kt'&&ktGo())seen();document.querySelectorAll('#gtabs button').forEach(b=>b.classList.toggle('on',b.dataset.mt===G.mtab));$('#gday').hidden=G.mtab!=='ev';$('#ghome').classList.toggle('sub',G.mtab!=='st');$('#gmapL').innerHTML=G.mtab==='kt'?ktView():G.mtab==='ev'?ev:G.mtab==='end'?en:h;
  document.querySelectorAll('#gmapL [data-s]').forEach(b=>b.onclick=()=>prep(+b.dataset.s));document.querySelectorAll('#gmapL [data-tw]').forEach(b=>b.onclick=()=>{towerSet(+b.dataset.tw);prep(TOWER)});document.querySelectorAll('#gmapL [data-kc]').forEach(b=>b.onclick=()=>{const [i,c]=b.dataset.kc.split('-').map(Number);G.ktc=Object.assign({},G.ktc,{[i]:c});G.kto=i;show()});document.querySelectorAll('#gmapL [data-ko]').forEach(d=>d.ontoggle=()=>{if(d.open)G.kto=+d.dataset.ko})};
 show();document.querySelectorAll('#gtabs button').forEach(b=>b.onclick=()=>{G.mtab=b.dataset.mt;log('tab',G.mtab);show();if(G.mtab==='kt'){const u=b.querySelector('u');if(u)u.remove()}top()})}
// 毎日のタブに赤い印：受け取れるおみやげ・まだのおつとめ
const dayDot=()=>!!(G.tabi&&Date.now()>=G.tabi.end)||feat('tabi')&&!G.tabi;
// 役に立つ仲間を教えるのは、奇譚では2回負けてから（はじめは自分で考える）
const know=s=>!s||!s.kt||!!G.clr[s.id]||((G.ktl||{})[s.id]||0)>=2;
// 奇譚の一覧
// しかけの覚え書き：一度負けるか勝つと、その地図のしかけの説明が残る（はじめは名前だけ）
const ktBoss=(t,i)=>{const s=t.s[3],w=s.w.find(w=>wo(w).big);return (window.ART2||{})['n_k'+(i+1)]?'n_k'+(i+1):s.bs!=null?'b'+s.bs:'e'+w[1]},ktThumb=(t,i)=>`<i class="gth" style="background-image:url(art/g${t.a}.webp)"><img src="art/${ktBoss(t,i)}.webp" alt=""></i>`;
const gmMemo=(t,i)=>t.gm&&SHI&&(G.ktk||{})[i]?`<p class="gmemo"><b>わかったこと</b>${SHI.SK[t.gm.k].t}</p>`:'';
const ktGo=()=>!!G.clr['2-4'],ktLock=()=>{const n=ST.slice(0,8).filter(s=>!s.rule&&!G.clr[s.id]).length;return `<div class="gar" style="padding:14px"><b style="color:#ffd85a;font-size:16px">奇譚は、物語の 2-4 を越えると開く</b><p class="gsub">あと${n}節。ふしぎな小さな地図で、節ごとに効く仲間がちがう。4つ越えると、親玉が仲間になる</p><div class="glkr">${[1,2,3].map(i=>`<span><img src="${iconOf('k'+i)}" alt=""></span>`).join('')}</div></div>`};
function ktView(){if(!ktGo())return ktLock();let h='<p class="gsub">どれから挑んでもいい。<b>出せる仲間は6体まで</b>。節ごとに、効く仲間がちがう</p>';const now=[],lock=[];KT.forEach((t,i)=>(ktOpen(i)?now:lock).push(i));
 const last=G.kto!=null&&now.includes(G.kto)?G.kto:now.find(i=>ktN(i,0)<4);
 for(const i of now.slice().sort((a,b)=>(ktN(a,2)===4)-(ktN(b,2)===4)||(!!KT[b].open.mon)-(!!KT[a].open.mon)||b-a)){const t=KT[i];let mx=0;for(const c of [1,2])if(ktN(i,c-1)===4)mx=c;const c=Math.min(mx,(G.ktc||{})[i]!=null?G.ktc[i]:mx),n=ktN(i,0)+ktN(i,1)+ktN(i,2);
  h+=`<details class="gar gkt" data-ko="${i}" ${i===last?'open':''}><summary>${ktThumb(t,i)}${t.gm&&SHI?`<i class="gkj" style="background:${SHI.SK[t.gm.k].c}">${SHI.SK[t.gm.k].kj}</i>`:''}${t.n}<small>${[0,1,2].map(q=>`<i class="gcr ${ktN(i,q)===4?'on':''}">冠</i>`).join('')}${n}/12</small></summary><p class="gsub">${t.d}${t.gm&&SHI?`<br>しかけ：<b style="color:${SHI.SK[t.gm.k].c}">${SHI.SK[t.gm.k].n}</b>`:''}</p>${gmMemo(t,i)}${U['k'+(i+1)]?(k=>`<div class="glad ${G.own[k]?'':'no'}"><img src="${iconOf(k)}"><div>${G.own[k]?'仲間になった：':'4つ越えると仲間になる：'}<b>${U[k].n}</b><br><small>${U[k].r}</small></div></div>`)('k'+(i+1)):''}<div class="gcrs">${[0,1,2].map(q=>`<button data-kc="${i}-${q}" class="${q===c?'on':''}" ${q>mx?'disabled':''}>冠${q+1}<small>目安Lv${ST[ktSid(i,0,q)].lv}・${KTM[q]}体</small></button>`).join('')}</div>${c?'<p class="gsub" style="color:#ffb07a">冠'+(c+1)+'の決まり：勝った仲間は、残りの節では<b>お休み</b>（木刀は何度でも）。勝った節にもう一度、別の仲間で勝つと入れ替わる</p>':''}<div class="gst">`+t.s.map((x,k)=>{const sid=ktSid(i,k,c),s=ST[sid],ok=ktStOpen(i,k,c),d=G.clr[s.id];return `<button data-s="${sid}" ${ok?'':'disabled'} class="${d?'done':''}"><b>${d?'✔ ':''}${x.n}</b><span>${ok?x.q:ktWait(i,k)?(w=>(w.getMonth()+1)+'月'+w.getDate()+'日（'+DAYN[w.getDay()]+'）に開く')(ktWait(i,k)):'ほかの3つを越えると開く'}</span><em>${s.rule?`<b style="color:#ff9a5a">${ruleTxt(s.rule)}</b>　`:''}気力${s.ki}　${d?'':ktGift(s)}</em></button>`}).join('')+'</div></details>'}
 if(odOpen()){odSet();const n=[0,1,2,3].filter(k=>G.od.d[k]).length;h=h.replace('</p>','</p>'+`<div class="gar" style="padding:10px;outline:2px solid #ffd85a"><b style="color:#ffd85a;font-size:16px">今週のお題</b><small style="color:#b9a8d8">　あと${evLeft()}日・${n}/4</small><p class="gq">決まり：${odTxt()}</p><div class="gst">`+KT[G.od.mi].s.map((x,k)=>`<button data-s="${ODS+k}" class="${G.od.d[k]?'done':''}"><b>${G.od.d[k]?'✔ ':''}${x.n}</b><span>${x.q}</span><em>気力8　${G.od.d[k]?'':'福玉10'}</em></button>`).join('')+'</div><p class="gsub">4つ越えると、激レア以上の福引券1枚</p></div>')}
 const wk=lock.filter(i=>KT[i].open.mon).sort((a,b)=>ktDay(KT[a].open.mon)-ktDay(KT[b].open.mon)).slice(0,2),sl=lock.filter(i=>KT[i].open.clr).slice(0,1);
 for(const i of sl)h+=`<p class="gnote">「${KT[i].n}」は、物語の ${KT[i].open.clr} を越えると開く</p>`;for(const i of wk){const d=new Date(ktDay(KT[i].open.mon));h+=`<p class="gnote" style="color:#9fd0ff">${d.getMonth()+1}月${d.getDate()}日（月）に「${KT[i].n}」が開く（水曜・金曜に1節ずつふえる）</p>`}if(!odOpen())h+='<p class="gnote" style="color:#9fd0ff">開いている奇譚をぜんぶ越えると、毎週かわる「今週のお題」が始まる</p>';return h}
const ktGift=s=>s.cr?'はじめて：玉'+(2+s.cr*2)+'・福玉10':'はじめて：福玉'+(s.k===3?30:15);
// 目安レベル：はじめたばかりの人（基本の仲間だけ）が、全員このレベルなら勝てる、として節を合わせた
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
function prep(sid){if(sid===DOJO)dojoSet();if(ST[sid].od)odSet();const s=ST[sid];pg('gprep');const T=teamOf(s),FT=fieldTeam(s),prs=[...new Set(s.w.map(wPr).filter(Boolean))],hards=new Set(prs0(s).filter(p=>s.w.filter(w=>wPr(w)===p).every(w=>wo(w).hard))),some=new Set(s.w.filter(w=>wo(w).hard).map(wPr)),fl=s.w.some(wFly);
 const O=owned(),tips=prs.map(p=>{const have=Object.keys(U).filter(k=>(U[k].st||[]).includes(p)&&O[k]&&ruleOk(s.rule,k)&&!ktRest(s)[k]).sort((a,b)=>FT.includes(b)-FT.includes(a)||effL(b,O)-effL(a,O)).slice(0,7);return `<div class="gtipr"><b style="background:${PRC[p]}">${hards.has(p)?'極':''}${PRN[p]}</b><small>${hards.has(p)?'強い仲間でないと、ほとんど効かない':some.has(p)?'「極」の敵もいる。強い仲間を出そう':PRT[p]}</small><span>${have.map(k=>`<img src="${iconOf(k)}" class="${FT.includes(k)?'in':''}">`).join('')||'<em>強い仲間がまだいない</em>'}</span></div>`}).join('')+(fl&&!prs.includes('hi')?`<div class="gtipr"><b style="background:${PRC.hi}">空</b><small>近くを斬る仲間は届かない</small></div>`:'');
 const seen=new Set(),foes=s.w.filter(w=>{const id=w[1]+wPr(w)+(wo(w).big?'b':'')+(wo(w).hard?'h':'');if(seen.has(id))return false;seen.add(id);return true});
 const cap=ktCap(s),my=FT.length?Math.round(FT.reduce((a,k)=>a+Math.min(cap,effL(k,O)),0)/FT.length):0,me=meyasu(s);
 $('#gprepT').innerHTML=`<h2>${s.kt?s.n:s.id+'　'+s.n}</h2><p class="gsub">${s.kt?(s.od?'今週のお題：'+odTxt():KT[s.mi].n+(s.cr?'　冠'+(s.cr+1):'')):window.A[s.a].n}　気力 ${s.ki}</p>${s.q?`<p class="gq">${s.gm&&SHI?`<i class="gkj" style="background:${SHI.SK[s.gm.k].c}">${SHI.SK[s.gm.k].kj}</i>`:''}${s.q}</p>`:''}${s.gm?gmMemo(KT[s.mi],s.mi):''}${s.rule&&!s.kt?`<p class="gnote" style="color:#ffb07a">条件：${ruleTxt(s.rule)}</p>`:''}${me?`<p class="gnote" style="${my<me?'color:#ff9a9a':my<me+3?'color:#ffd85a':'color:#9fffb0'}">目安Lv${me}　いまの編成は平均Lv${my}${s.kt?`<br><small>この節では、どの仲間もLv${cap}までの力で戦う</small>`:''}</p>`:''}<div class="gene">${foes.map(w=>`<span class="${wo(w).big?'big':''}"><img src="art/${wo(w).big&&kbArt(s)||'e'+w[1]}.webp"${skOf(s,w[1])&&!wo(w).n&&wo(w).pr==null?` data-sk="e${w[1]}|${skOf(s,w[1])[1]}"`:''}><b>${skOf(s,w[1])&&!wo(w).n?(wo(w).pr&&wo(w).pr!==EV()[w[1]].pr?PRX[wo(w).pr]:'')+skOf(s,w[1])[0]:wName(w)}</b>${wPr(w)?`<i style="color:${PRC[wPr(w)]}">${wo(w).hard?'極':''}${PRN[wPr(w)]}</i>`:''}${wo(w).wz&&SHI?`<small class="gwz">わざ「${SHI.WZ[wo(w).wz].n}」 ${SHI.WZ[wo(w).wz].t}</small>`:EAB[w[1]]?`<small>${EAB[w[1]].t}</small>`:''}</span>`).join('')}${s.bs!=null?`<span class="big"><img src="art/b${s.bs}.webp"><b>${BV()[s.bs].n}</b><small>${BSK[s.bs].n}</small></span>`:''}</div>${know(s)?tips:'<p class="gsub">だれが役に立つかは、まず自分で考えてみよう（2回負けると、教えてもらえる）</p>'}`;
 skImg();
 const zz=ktRest(s);if(s.kt)$('#gprepU').innerHTML=T.map(k=>`<span class="gu ${isTF(k)?'tf':''} ${FT.includes(k)?'':'out'}"><img src="${iconOf(k)}"><b>${U[k].n}</b><small>${FT.includes(k)?(wtOf(s,k)?`<u class="gwt ${wtOf(s,k)==='軽'?'lt':''}">${wtOf(s,k)}</u>`:'')+'Lv'+Math.min(cap,effL(k,O))+'　'+U[k].c:zz[k]?'お休み':'出られない'}</small></span>`).join('')+(FT.length<s.tm?`<span class="gu empty">あき ${s.tm-FT.length}</span>`:'');else teamView('#gprepU');
 $('#gprepH').textContent=s.kt?`編成（${s.tm}体まで${s.cr?'・ほかの節で勝った仲間はお休み':''}）`:'編成';
 $('#gprepEn').innerHTML=enView(FT);{const L=CNK.filter(cnOpen);$('#gcnk').innerHTML=L.length>1&&!(s.rule&&s.rule.nocn)?`<h3>奥義</h3><div class="gcnk">${L.map(c=>`<button data-c="${c.k}" class="${cnNow().k===c.k?'on':''}"><b>${c.n}</b><small>${c.t}</small></button>`).join('')}</div>`:'';document.querySelectorAll('#gcnk [data-c]').forEach(b=>b.onclick=()=>{G.cnk=b.dataset.c;gSave();prep(sid)})}
 $('#ggo').textContent=FT.length?'出陣':'編成しよう';$('#ggo').onclick=()=>FT.length?go(sid):teamPg(()=>prep(sid),s);$('#gedit').onclick=()=>teamPg(()=>prep(sid),s);$('#gprepB').onclick=homePg}
const PRT={tetsu:'強い仲間でないと、ほとんど効かない（会心なら通る）',rei:'強い仲間でないと、半分しか効かない',hi:'空を飛ぶ。近くを斬る仲間は届かない',so:'倒しても一度よみがえる。強い仲間で倒すと、よみがえらない',ko:'殻があり、はじめの3回は効きにくい'};
function enView(team){const on=enOf(team),O=owned();const near=EN.filter(e=>!on.includes(e)&&e.u.some(k=>team.includes(k))&&e.u.every(k=>O[k]));return (on.length?`<p class="gen on">縁：${on.map(e=>`<b>${e.n}</b>（${e.t}）`).join('　')}</p>`:'')+(near.length?`<p class="gen">あと1体で：${near.map(e=>`${e.n}（${e.u.map(k=>U[k].n).join('＋')}）`).join('　')}</p>`:'')}
function teamView(sel){const O=owned();$(sel).innerHTML=G.team.map(k=>`<span class="gu ${isTF(k)?'tf':''}"><img src="${iconOf(k)}"><b>${(isTF(k)?'真・':'')+U[k].n}</b><small>Lv${effL(k,O)}　${U[k].c}</small></span>`).join('')+(G.team.length<10?`<span class="gu empty">あき ${10-G.team.length}</span>`:'')}
const statTxt=(k,O)=>{const d=U[k],m=mulL(effL(k,O))*(G.evo&&G.evo[k]&&canEvo(k)?1.6:1)*(isTF(k)?1.3:1);return `体力${Math.round(d.hp*m)}　攻撃${Math.round(d.atk*m)}${d.ar?'（範囲）':''}　届く${d.rng}　速さ${d.sp}　待ち${d.cd}秒`};
function teamSlot(i){G.teams=G.teams||[G.team.slice(),[],[]];G.teams[G.ts||0]=G.team.slice();G.ts=i;G.team=(G.teams[i]||[]).slice();if(!G.team.length)G.team=G.teams[0].slice();gSave()}
let TFLT='';
const sortPick=(ks,s,O)=>{const need=s?needOf(s):null;return ks.slice().sort((a,b)=>(need?fitOf(b,need)-fitOf(a,need):0)||effL(b,O)-effL(a,O)||U[a].c-U[b].c)};
function teamPg(back,st,keep){pg('gteam');if(!keep)TFLT='';const key=st?teamKey(st):'team',mx=st&&st.kt?st.tm:10,kt=key==='kteam';if(kt)teamOf(st);else G.teams=G.teams||[G.team.slice(),[],[]];
 $('#gteamS').hidden=kt;$('#gteamS').innerHTML=[0,1,2].map(i=>`<button data-ts="${i}" class="${(G.ts||0)===i?'on':''}">編成${i+1}</button>`).join('');document.querySelectorAll('#gteamS [data-ts]').forEach(b=>b.onclick=()=>{teamSlot(+b.dataset.ts);teamPg(back,st)});
 const O=owned(),rule=st&&st.rule,F=TFLT,zz=st?ktRest(st):{};const all=Object.keys(U).filter(k=>O[k]);const pass=k=>!F||(F==='wall'?WALLS.includes(k):F==='ar'?U[k].ar:F==='far'?U[k].rng>=150:(U[k].st||[]).includes(F));
 // 並べ替えは開いたときだけ（押すたびに動くと、押しまちがえる）
 const ks=sortPick(all.filter(pass),know(st)?st:null,O).sort((a,b)=>(ruleOk(rule,b)&&!zz[b])-(ruleOk(rule,a)&&!zz[a])||G[key].includes(b)-G[key].includes(a));
 $('#gteamF').innerHTML=[['','すべて'],...Object.keys(PRN).map(p=>[p,PRN[p]+'に強い']),['wall','壁'],['ar','範囲'],['far','遠く']].map(([k,n])=>`<button data-f="${k}" class="${F===k?'on':''}">${n}</button>`).join('');document.querySelectorAll('#gteamF [data-f]').forEach(b=>b.onclick=()=>{TFLT=b.dataset.f;teamPg(back,st,1)});
 $('#gteamQ').hidden=!(st&&st.q);$('#gteamQ').textContent=st&&st.q||'';$('#gteamMx').textContent=mx+'体まで。押すと入れる・外す';
 const live=kt?G.kteam.filter(k=>ruleOk(rule,k)&&!zz[k]).slice(0,mx):null,held=kt?G.kteam.filter(k=>!live.includes(k)):[];
 const r=()=>{const T=live||G[key];$('#gteamL').innerHTML=ks.map(k=>{const d=U[k],on=T.includes(k),ok=ruleOk(rule,k)&&!zz[k];return `<button data-k="${k}" class="${on?'on':''} ${isTF(k)?'tfb':''} ${ok?'':'out'}"><img src="${iconOf(k)}"><b>${(isTF(k)?'真・':'')+d.n}</b><small>Lv${effL(k,O)}　費用${d.c}　${d.st?d.st.map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join(''):''}</small><em>${ok?d.r:zz[k]?'「'+zz[k]+'」で勝って、お休み中':'この節では出られない'}</em></button>`}).join('');
  $('#gteamN').textContent=T.length+' / '+mx;$('#gteamEn').innerHTML=enView(T);document.querySelectorAll('#gteamL [data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=T.indexOf(k);if(i>=0)T.splice(i,1);else if(T.length<mx)T.push(k);else{$('#gteamN').classList.remove('shake');void $('#gteamN').offsetWidth;$('#gteamN').classList.add('shake');return}if(kt)G.kteam=[...T,...held.filter(k=>!T.includes(k))];else G.teams[G.ts||0]=G.team.slice();gSave();r()})};
 r();$('#gteamB').onclick=()=>(back||homePg)();
 {const n=Object.keys(U).filter(k=>!O[k]).length;$('#gteamMiss').innerHTML=n?`まだいない仲間が ${n}体いる（「図鑑」で影が見られる）`:'すべての仲間がそろった！'}}
// ===== その節で役に立つ仲間（負けた画面・編成の並び順に使う）=====
function needOf(s){const n={st:{},fly:0,rush:0,big:0,sn:0};for(const w of s.w){const p=wPr(w),h=wo(w).hard;if(p)n.st[p]=Math.max(n.st[p]||0,h?3:1);if(wFly(w))n.fly=1;if(w[4]==='rush'||w[2]<=1.8&&!wo(w).big)n.rush=1;if(wo(w).big)n.big=1;if((wo(w).rng||0)>=300||w[1]===5)n.sn=1}if(s.bs!=null)n.big=1;n.rule=s.rule;n.v=s.v;if(s.gm&&s.gm.prs)for(const p of s.gm.prs)n.st[p]=Math.max(n.st[p]||0,2);return n}
// 仲間の持ち味。奇譚では、持ち味ごとの「勝ちやすさ」を節ごとに測った表（kitan.js の V）で、役に立つ仲間を決める
const TRT=[(d,k,n)=>(d.st||[]).some(p=>n.st[p]),d=>d.c<350,d=>d.c>=900,d=>d.sp>=90,d=>d.rng>=200,d=>d.ar,(d,k)=>WALLS.includes(k),d=>d.ab&&(d.ab.frz||d.ab.slow),d=>d.ab&&(d.ab.kn||d.ab.wave),d=>d.ab&&d.ab.gold];
function fitOf(k,n){const d=U[k];if(!ruleOk(n.rule,k))return -9;let v=0;if(n.v){TRT.forEach((f,i)=>{if(n.v[i]&&f(d,k,n))v+=n.v[i]/10});for(const p of d.st||[])v+=(n.st[p]||0)*.25;return v}for(const p of d.st||[])v+=n.st[p]||0;if(n.fly&&(d.rng>=150||(d.st||[]).includes('hi')))v+=.6;if(n.rush&&d.ar)v+=.8;if(n.sn&&(d.rng>=250||d.sp>=100))v+=.5;if(n.big&&d.ab&&(d.ab.boss||d.ab.weak))v+=.8;return v}
const whereOf=k=>{const d=U[k];if(d.ga)return '福引（'+(d.ga==='ub'?'超激レア':'激レア')+'）';if(d.kn){const t=KT[d.kn-1];if(!ktOpen(d.kn-1))return t.open.mon?(q=>`${+q[1]}月${+q[2]}日に開く奇譚`)(t.open.mon.split('-')):'物語を進めると開く奇譚';return '奇譚「'+t.n+'」を越える'}if(d.ul)return '物語の '+d.ul+' を越える';if(d.evu||EVW.some(e=>e.u===k)){const i=EVW.findIndex(e=>e.u===k),n=((i-evNow())+EVW.length)%EVW.length;return 'イベント「'+EVW[i].n+'」（'+(n===0?'今週':n+'週あと')+'）'}return gaPool('ra').includes(k)?'福引（レア）か、本編':'本編の無銘'};
function wantView(s,team){const n=needOf(s),O=owned(),zz=ktRest(s),L=Object.keys(U).filter(k=>!zz[k]).map(k=>[k,fitOf(k,n)]).filter(x=>x[1]>=1);
 const have=L.filter(([k])=>O[k]&&!team.includes(k)).sort((a,b)=>b[1]-a[1]||effL(b[0],O)-effL(a[0],O)).slice(0,3),miss=L.filter(([k])=>!O[k]&&k!=='mumei'&&!(U[k].kn&&!ktOpen(U[k].kn-1))).sort((a,b)=>b[1]-a[1]||(U[a[0]].ga?0:1)-(U[b[0]].ga?0:1)).slice(0,3);
 const card=(k,b)=>`<div class="gwn"><img src="${iconOf(k)}"><b>${U[k].n}</b><small>${(U[k].st||[]).map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join('')}${(U[k].st||[]).length?'に強い':U[k].ar?'範囲':U[k].rng>=250?'遠くから':U[k].sp>=100?'速い':''}</small>${b}</div>`;
 return (have.length?`<h3>この節で役に立つ、いる仲間</h3><div class="gwns">${have.map(([k])=>card(k,`<button data-in="${k}">入れて挑む</button>`)).join('')}</div>`:'')+(miss.length?`<details class="gmiss"><summary>いたら心強い仲間を見る</summary><div class="gwns">${miss.map(([k])=>card(k,`<em>${whereOf(k)}</em>${U[k].ga&&feat('ga')?`<button data-wish="${k}" class="${G.wish===k?'on':''}">${G.wish===k?'ねらい中':'ねらう'}</button>`:''}`)).join('')}</div></details>`:'')}
// いちばん役に立っていない仲間（壁いがい）と入れ替える
function swapIn(s,k){const all=s.kt?teamOf(s).slice():null,T=s.kt?fieldTeam(s):G.team,mx=s.kt?s.tm:10,n=needOf(s),O=owned();if(T.includes(k))return;if(T.length>=mx){const c=T.filter(x=>!WALLS.includes(x));const out=(c.length?c:T).slice().sort((a,b)=>fitOf(a,n)-fitOf(b,n)||effL(a,O)-effL(b,O))[0];T[T.indexOf(out)]=k}else T.push(k);if(s.kt)G.kteam=[...T,...all.filter(x=>!T.includes(x))].slice(0,12);else if(G.teams)G.teams[G.ts||0]=G.team.slice();gSave()}
// 強化の画面：1体につき「レベルを上げる」と「次の一歩」（進化→真の姿→本能の順）だけを見せる
function upPg(){pg('gup');log('pg','up');const O=owned(),mine=[...new Set([...G.team,...(G.kteam||[])])].filter(k=>O[k]),rest=Object.keys(U).filter(k=>O[k]&&!mine.includes(k)).sort((a,b)=>effL(b,O)-effL(a,O));let openRest=false;
 const orbT=c=>c.map((n,i)=>n?`<span class="${G.orb[i]>=n?'':'no'}"><img class="gorb" src="art/${ORB[i].im}.webp">${n}</span>`:'').join('');
 const next=k=>{const L=lvOf(k);if(feat('evo')&&canEvo(k)&&!G.evo[k])return L>=10?{a:'e',c:evoCost(k),n:'進化する',t:'超神器の姿で1.6倍'}:null;if(!feat('evo')||L<MAXL)return null;if(!isTF(k))return {a:'tf',c:tfCost(k),n:'真の姿になる',t:'金の光をまとい1.3倍'};return honOf(k)?{a:'done'}:{a:'h',c:honCost(k),n:'本能',t:'1つ選ぶ'}};
 const row=k=>{const L=lvOf(k),c=upCost(L),b=bonusOf(k,O),uo=upOrb(k,L),nx=next(k),can=nx&&nx.c&&nx.c.every((n,i)=>G.orb[i]>=n);return `<button data-k="${k}" class="${isTF(k)?'tf':''}" ${canUp(k)?'':'disabled'}><img src="${iconOf(k)}"><b>${isTF(k)?'真・':G.evo[k]?'超・':''}${U[k].n}</b><small>Lv${L}${b?`＋${b}`:''}${honOf(k)?'　本能「'+HON.find(h=>h.k===honOf(k)).n+'」':''}</small><em>${L>=MAXL2?'最大':'経験 '+c+(uo?orbT(uo):'')+' で上げる'}</em></button>`+(!nx||nx.a==='done'?'':nx.a==='h'?`<div class="ghon"><small>本能：1つ選ぶ ${orbT(nx.c)}</small>${HON.map(h=>`<button data-h="${k}:${h.k}" ${can?'':'disabled'}>${h.n}<i>${h.t}</i></button>`).join('')}</div>`:`<button class="gevo" data-${nx.a}="${k}" ${can?'':'disabled'}><b>${nx.n}</b><small>${orbT(nx.c)}　→ ${nx.t}</small></button>`)};
 const r=()=>{top();{const n=rankNow();$('#grank').innerHTML=`<b>段位 ${n}</b>　<small>仲間みんなのレベルの合計。${G.rk+RKS>n?'あと'+(G.rk+RKS-n)+'で '+rkGift(G.rk+RKS).t:'ホームでごほうびを受け取れる'}</small>`}$('#gupAll').onclick=()=>{let n=0;for(let i=0;i<500;i++){const t=mine.filter(k=>lvOf(k)<MAXL).sort((a,b)=>lvOf(a)-lvOf(b))[0];if(!t||G.xp<upCost(lvOf(t)))break;G.xp-=upCost(lvOf(t));G.lv[t]=lvOf(t)+1;n++}gSave();r();if(n){log('up',n);snd('win')}};$('#gupAll').disabled=!mine.some(k=>lvOf(k)<MAXL&&G.xp>=upCost(lvOf(k)));
  $('#gbup').innerHTML=feat('evo')?BUP.map(b=>{const l=bupLv(b.k),c=bupCost(b.k,l),ok=l<10&&G.xp>=c.xp&&G.orb[c.o]>=c.orb;return `<button data-b="${b.k}" ${ok?'':'disabled'} class="gbupb"><b>${b.n}　${l}/10</b><small>${b.t}　${l<10?'経験'+c.xp+'・'+ORB[c.o].n+c.orb:'最大'}</small></button>`}).join(''):'';$('#gbupD').hidden=!feat('evo');document.querySelectorAll('#gbup [data-b]').forEach(x=>x.onclick=()=>{const k=x.dataset.b,l=bupLv(k),c=bupCost(k,l);if(l>=10||G.xp<c.xp||G.orb[c.o]<c.orb)return;G.xp-=c.xp;G.orb[c.o]-=c.orb;G.bup=Object.assign({},G.bup,{[k]:l+1});log('bup',k);gSave();r()});
  $('#gorbs').hidden=!feat('evo')&&!G.orb.some(n=>n>0);$('#gorbs').innerHTML=ORB.map((o,i)=>`<span><img class="gorb" src="art/${o.im}.webp">${o.n} ${G.orb[i]}</span>`).join('　');
  $('#gupL').innerHTML=mine.map(row).join('');$('#gupR').hidden=!rest.length;$('#gupRn').textContent='ほかの仲間（'+rest.length+'体）';$('#gupRL').innerHTML=rest.map(row).join('');
  const q=(s,f)=>document.querySelectorAll('#gup '+s).forEach(f);
  q('[data-h]',b=>b.onclick=()=>{const [k,h]=b.dataset.h.split(':');if(!setHon(k,h))return;log('hon',k);r();bigReveal(k,false,false,()=>{},'本能にめざめた！',HON.find(x=>x.k===h).t)});
  q('[data-tf]',b=>b.onclick=()=>{const k=b.dataset.tf,tc=tfCost(k);if(lvOf(k)<MAXL||!tfOK(k)||!tc.every((n,i)=>G.orb[i]>=n))return;tc.forEach((n,i)=>G.orb[i]-=n);G.tf=Object.assign({},G.tf,{[k]:1});log('tf',k);gSave();r();bigReveal(k,true,false,()=>{},'真の姿！','金の光をまとい、強さ1.3倍')});
  q('[data-e]',b=>b.onclick=()=>{const k=b.dataset.e,ec=evoCost(k);if(lvOf(k)<10||!ec.every((n,i)=>G.orb[i]>=n))return;ec.forEach((n,i)=>G.orb[i]-=n);G.evo[k]=1;log('evo',k);gSave();r();bigReveal(k,false,false,()=>{},'進化した！','超神器の姿になって、強さ1.6倍')});
  q('.glist>[data-k]',b=>b.onclick=()=>{if(doUp(b.dataset.k)){snd('dep');log('lv',b.dataset.k)}gSave();r()})};r()}
// ===== 合戦の福引（福玉は本編と同じもの）=====
// 季節の催し（日付で自動に切りかわる）
const SEA=[{n:'お正月の催し',from:[1,1],to:[1,7],ub2:1,ub11:1,gy:20,t:'超激レアが2倍・11回引きの最後は超激レア確定・おみやげに福玉+20'},{n:'クリスマスの催し',from:[12,20],to:[12,25],gy:10,t:'毎日のおみやげに福玉+10（12月20〜25日）'}];
const seaNow=()=>{const d=new Date(),v=(d.getMonth()+1)*100+d.getDate();const m=d.getMonth()+1,dd=d.getDate();return SEA.find(x=>v>=x.from[0]*100+x.from[1]&&v<=x.to[0]*100+x.to[1])||(dd>=15&&dd<=17?{n:'福引祭',from:[m,15],to:[m,17],ub2:1,t:'毎月15〜17日は、合戦の福引の超激レアが2倍'}:null)},seaLeft=x=>{const d=new Date(),e=new Date(d.getFullYear(),x.to[0]-1,x.to[1]);return Math.max(1,Math.ceil((e-d)/864e5)+1)};
const GA0=[{k:'ub',n:'超激レア（秘宝の付喪神）',p:.05,c:'#ff8af0'},{k:'ex',n:'激レア（天の付喪神）',p:.25,c:'#ffd85a'},{k:'ra',n:'レア（神器の付喪神）',p:.70,c:'#9fe8ff'}];
const gaR=()=>{const x=seaNow();if(x&&x.ub2)return [{...GA0[0],p:.10},GA0[1],{...GA0[2],p:.65}];return GA0};let GA=GA0;
const gaPool=r=>r==='ra'?Object.keys(U).filter(k=>U[k].j&&!['mumei','tetsu1','tetsu2'].includes(k)):Object.keys(U).filter(k=>U[k].ga===r);
const puNow=()=>{const L=gaPool('ub'),w=weekNo();return [L[(w*2)%L.length],L[(w*2+1)%L.length]]},PUX=3;
const ubW=()=>{const L=gaPool('ub'),pu=puNow();return L.map(k=>[k,pu.includes(k)?PUX:1])};
function roll(sure){GA=gaR();let x=R();if(sure==='ub')x=R()*GA[0].p;else if(sure&&x>=GA[0].p+GA[1].p)x=GA[0].p+R()*GA[1].p;if(x<GA[0].p){const W=ubW(),T=W.reduce((a,b)=>a+b[1],0);let q=R()*T;for(const [k,w] of W){q-=w;if(q<0)return {k}}return {k:W[0][0]}}if(x<GA[0].p+GA[1].p){const L=gaPool('ex');return {k:L[Math.floor(R()*L.length)]}}
 {const L=gaPool('ra');return {k:L[Math.floor(R()*L.length)]}}}
// 仲間を1体もらう（はじめてなら編成の空きに入る）。もう持っていれば true
function gain(k){const was=G.own[k]||0;G.own[k]=was+1;if(!was&&G.team&&G.team.length<10&&!G.team.includes(k))G.team.push(k);return was>0}
// ねらい：1回引くごとに1たまり、激レアは10・超激レアは30で、選んだ仲間を必ず迎えられる
const wishCost=k=>U[k].ga==='ub'?30:10;
function wishView(){const k=G.wish&&U[G.wish]&&U[G.wish].ga?G.wish:null,p=G.wp||0;if(!k)return `<div class="gnote"><b>ねらいの仲間</b><br><small>下の一覧から1体えらぶと、引いた回数がたまって必ず迎えられる（激レア10回・超激レア30回）。いま ${p}回ぶん</small></div>`;const c=wishCost(k),ok=p>=c;return `<div class="gnote gwish"><img src="${iconOf(k)}"><div><b>ねらい：${U[k].n}</b><div class="gbarw"><i style="width:${Math.min(100,p/c*100)}%"></i></div><small>${ok?'迎えられる！':'あと'+(c-p)+'回引くと、必ず迎えられる'}</small></div><button id="gwishG" class="gbig" ${ok?'':'disabled'}>迎える</button></div>`}
function wishGet(){const k=G.wish,c=k&&wishCost(k);if(!k||(G.wp||0)<c)return;G.wp-=c;const dup=gain(k);G.wish=null;log('wishget',k);gSave();gaPg();bigReveal(k,U[k].ga==='ub',dup,()=>{},'迎えた！')}
function pullN(n){if(document.querySelector('#ggaR .gskip'))return;const c=n===1?150:1500;if(!addFuku(-c,'合戦の福引'))return alert('福玉が足りない（1回150、11回1500）');const out=[];for(let i=0;i<n;i++){const sx=seaNow(),r=roll(n>1&&i===n-1?(sx&&sx.ub11?'ub':true):false);if(r.k)r.dup=gain(r.k);else if(r.xp)G.xp+=r.xp;else G.orb[r.orb]+=r.n;out.push(r)}G.pulls+=n;G.wp=(G.wp||0)+n;log('ga',n);G.xp+=100*n;gSave();gaPg();snd('win');
 $('#ggaR').innerHTML='<h3 style="width:100%">引いた結果</h3>'+out.map(r=>r.k?`<span class="gpr ${U[r.k].ga||''}" data-k="${r.k}" data-dup="${r.dup?1:0}"><img src="${iconOf(r.k)}"><b>${U[r.k].n}</b><small>${r.dup?'重なり ＋1':'あたらしい仲間！'}</small></span>`:r.xp?`<span class="gpr"><b>経験 ${r.xp}</b></span>`:`<span class="gpr"><img src="art/${ORB[r.orb].im}.webp"><b>${ORB[r.orb].n}×${r.n}</b></span>`).join('');top();$('#ggaR').scrollIntoView({behavior:'smooth',block:'start'});reveal()}
// 福引の演出：1枚ずつ表に返す。激レアは金、超激レアは虹に光る
function bigReveal(k,ub,dup,done,tt,sub){if(!tt){const q=document.createElement('div');q.className='gbq'+(ub?' ub':'');q.innerHTML='<div class="gbqo"></div><p>なにが出るかな…</p>';document.body.appendChild(q);snd('dep');setTimeout(()=>{q.classList.add('gold');snd('coin')},600);if(ub)setTimeout(()=>{q.classList.add('rain');snd('cn')},1100);setTimeout(()=>{q.remove();bigReveal(k,ub,dup,done,ub?'超激レア！':'激レア！',sub)},ub?1700:1200);return}const o=document.createElement('div');o.className='gbr'+(ub?' ub':'');o.innerHTML=`<div class="gbrr"></div><div class="gbrc"><p class="gbrt">${tt||(ub?'超激レア！':'激レア！')}</p><img src="${iconOf(k)}"><b>${(isTF(k)?'真・':G.evo&&G.evo[k]&&canEvo(k)?'超・':'')+U[k].n}</b><small>${sub||(dup?'重なり ＋1（強くなった）':'あたらしい仲間！')}</small><i>「${U[k].say||'よろしく！'}」</i><em>タップでつぎへ</em></div>`;document.body.appendChild(o);snd('cn');if(ub)setTimeout(()=>snd('win'),350);let end=false;const fin=()=>{if(end)return;end=true;o.remove();done()};setTimeout(()=>o.onclick=fin,500)}
let revT=0;function reveal(){const tok=++revT;const L=[...document.querySelectorAll('#ggaR .gpr')];if(!L.length)return;L.forEach(e=>e.classList.add('hide'));let i=0;const sk=document.createElement('button');sk.className='gskip';sk.textContent='すべて見る';$('#ggaR').appendChild(sk);
 const show=()=>{if(tok!==revT||!sk.isConnected)return;if(i>=L.length){sk.remove();return}const e=L[i++];if((e.classList.contains('ub')||e.classList.contains('ex'))&&e.dataset.k){bigReveal(e.dataset.k,e.classList.contains('ub'),e.dataset.dup==='1',()=>{e.classList.remove('hide');e.classList.add('pop');if(tok===revT&&sk.isConnected)setTimeout(show,200)});return}e.classList.remove('hide');e.classList.add('pop');if(e.classList.contains('ub')){snd('win');snd('cn')}else if(e.classList.contains('ex'))snd('coin');else snd('dep');setTimeout(show,e.classList.contains('ub')?900:e.classList.contains('ex')?450:250)};
 sk.onclick=()=>{i=L.length;L.forEach(e=>{e.classList.remove('hide');e.classList.add('pop')});sk.remove()};setTimeout(show,300)}
function gaPg(){pg('gga');log('pg','ga');GA=gaR();$('#ggaTk').hidden=!(G.tk>0);$('#ggaTk').textContent='福引券で引く（激レア以上が必ず出る）　のこり'+(G.tk||0)+'枚';$('#ggaTk').onclick=()=>{if(!(G.tk>0)||document.querySelector('#ggaR .gskip'))return;G.tk--;const r=roll(true);if(r.k)r.dup=gain(r.k);G.wp=(G.wp||0)+1;log('tk',r.k);G.xp+=100;gSave();gaPg();snd('win');$('#ggaR').innerHTML='<h3 style="width:100%">引いた結果</h3>'+`<span class="gpr ${U[r.k].ga||''}" data-k="${r.k}" data-dup="${r.dup?1:0}"><img src="${iconOf(r.k)}"><b>${U[r.k].n}</b><small>${r.dup?'重なり ＋1':'あたらしい仲間！'}</small></span>`;reveal()};const f=x=>(x*100).toFixed(2)+'%';
 $('#ggaT').innerHTML=`${seaNow()&&seaNow().ub2&&!seaNow().ub11?`<p class="gnote" style="background:#4a1f2a;color:#ffd8a8"><b>${seaNow().n}</b>：いまは<b>超激レアが2倍</b>出る（あと${seaLeft(seaNow())}日）</p>`:''}${seaNow()&&seaNow().ub11?`<p class="gnote" style="background:#4a1f2a;color:#ffd8a8"><b>${seaNow().n}</b>：11回引きの最後の1回は<b>超激レアが必ず出る</b>（あと${seaLeft(seaNow())}日）</p>`:''}${(()=>{const g=mainS().gy||0;return `<div class="gnote" style="font-size:15px">福玉 <b>${g}</b>　${g>=150?'<b style="color:#9fffb0">1回引ける！</b>':'次の1回まで あと<b>'+(150-g)+'</b>'}<div style="height:8px;background:#2a1f3a;border-radius:4px;margin-top:4px"><div style="height:8px;width:${Math.min(100,g/150*100)}%;background:#ffd85a;border-radius:4px"></div></div><small>福玉は、節や奇譚をはじめて越える・おつとめ・スタンプ・段位・道場でもらえる</small></div>`})()}${wishView()}<details class="gfine"><summary>？ 福引のきまり</summary><p class="gsub">福玉は本編と同じもの。1回150、11回1500（11回目は激レア以上が必ず出る）。かならず仲間が1体出る。1回ごとにおまけの経験100。同じ仲間が出たら、その仲間が＋1強くなる（＋10まで）。<br>ねらいの仲間：福玉でも福引券でも、1回引くごとに1たまる。激レアは10、超激レアは30で迎えられる（迎えると、そのぶん減る）</p></details>
 <p class="gnote">今週のピックアップ：<b>${puNow().map(k=>U[k].n).join('・')}</b>（超激レアの中で3倍出やすい）</p><details><summary>提供割合（どれが、どのくらい出るか）</summary>${GA.map(g=>{const L=gaPool(g.k);const W=g.k==='ub'?ubW():L?L.map(k=>[k,1]):null,T=W?W.reduce((a,b)=>a+b[1],0):1;return `<p style="color:${g.c}"><b>${g.n}　${f(g.p)}</b></p>`+(W?`<p class="gsub">${W.map(([k,w])=>U[k].n+' '+f(g.p*w/T)).join('　')}</p>`:'')}).join('')}</details>
 <div class="gunits">${[...gaPool('ub'),...gaPool('ex')].map(k=>`<span data-w="${k}" class="gu ${G.own[k]?'':'miss'} ${G.wish===k?'wish':''}"><img src="${iconOf(k)}"><b>${U[k].n.replace(/「.*」/,'')}</b><small>${G.own[k]?'＋'+(G.own[k]-1):'まだ'}</small></span>`).join('')}</div>`;
 if($('#gwishG'))$('#gwishG').onclick=wishGet;document.querySelectorAll('#ggaT [data-w]').forEach(e=>e.onclick=()=>{G.wish=G.wish===e.dataset.w?null:e.dataset.w;log('wish',G.wish||'-');gSave();const h0=$('#ggaR').innerHTML,pgE=$('#gga'),y=pgE.scrollTop;gaPg();$('#ggaR').innerHTML=h0;document.querySelectorAll('#ggaR .gskip').forEach(x=>x.remove());document.querySelectorAll('#ggaR .hide').forEach(x=>x.classList.remove('hide'));pgE.scrollTop=y});$('#gga1').onclick=()=>pullN(1);$('#gga11').onclick=()=>pullN(11);$('#ggaR').innerHTML=''}
// ===== 狸の旅：黄金狸を旅に出すと、経験・玉・福玉を持ち帰る（一度に1匹）=====
const TABI=[{h:1,gy:1},{h:3,gy:4},{h:8,gy:12}];
const maxArea=()=>{let a=0;for(const s of ST)if(story(s)&&G.clr[s.id])a=Math.max(a,s.a);return a};
function tabiGo(i){if(G.tabi)return;const t=TABI[i];G.tabi={end:Date.now()+t.h*3600e3,i,a:maxArea()};gSave();tabiView();{const u=document.querySelector('[data-mt="ev"] u');if(u)u.remove()}}
function tabiGift(t){const T=TABI[t.i],xp=Math.round(250*T.h*(1+.3*t.a)),c=[0,0,0,0];const top=orbOfArea(t.a);for(let k=0;k<T.h;k++)c[Math.floor(R()*(top+1))]++;return {xp,c,gy:T.gy}}
function tabiGet(){const t=G.tabi;if(!t||Date.now()<t.end)return;const r=tabiGift(t);G.xp+=r.xp;r.c.forEach((n,i)=>G.orb[i]+=n);const gy=addFuku(r.gy,'狸の旅のおみやげ')?r.gy:0;G.tabi=null;gSave();top();tabiView(`狸が帰ってきた！　経験 +${r.xp}　${r.c.map((n,i)=>n?ORB[i].n+'×'+n:'').filter(Boolean).join('・')}${gy?'　福玉 +'+gy:''}`)}
function tabiView(msg){const e=$('#gtabi');if(!e)return;e.hidden=!feat('tabi');if(e.hidden)return;const t=G.tabi;
 if(!t){e.innerHTML=`<img src="art/k0.webp"><div><b>狸の旅</b><small>${msg||'旅に出すと、おみやげを持って帰ってくる'}</small><span>${TABI.map((x,i)=>`<button data-t="${i}">${x.h}時間</button>`).join('')}</span></div>`;e.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>tabiGo(+b.dataset.t));return}
 const left=t.end-Date.now();if(left<=0){e.innerHTML=`<img src="art/k3.webp"><div><b>狸が帰ってきた！</b><span><button id="gtabiG" class="gbig">おみやげを受け取る</button></span></div>`;$('#gtabiG').onclick=tabiGet;return}
 const mm=Math.ceil(left/60e3),h=Math.floor(mm/60),m=mm%60;e.innerHTML=`<img src="art/k1.webp"><div><b>狸は旅の途中</b><small>あと ${h?h+'時間':''}${m||!h?m+'分':''}で帰ってくる</small></div>`}
// 仕組みを少しずつ開く（はじめての子どもが迷わないように）
const UNL=[{k:'auto',at:'4-4',n:'おまかせ（一度越えた節を、自動で戦ってくれる）'},{k:'up',at:'1-1',n:'強化（経験で仲間のレベルを上げる）'},{k:'mis',at:'1-2',n:'毎日のおつとめ（福玉がもらえる）'},{k:'ga',at:'1-3',n:'合戦の福引（新しい仲間）。はじめてのおくりもの：激レア以上が必ず出る福引券1枚！'},{k:'tabi',at:'2-2',n:'狸の旅（おみやげ）'},{k:'end',at:'6-4',n:'奈落の塔と、腕比べ道場'},{k:'evo',at:'3-4',n:'進化（超神器の姿で1.6倍）'}];
const feat=k=>{const u=UNL.find(x=>x.k===k);return !u||!!G.clr[u.at]};
function misView(){const e=$('#gmis');if(!e)return;e.hidden=!feat('mis');const dn=MIS.filter(m=>(G.misd||{})[m.k]).length;e.innerHTML=`<b>今日のおつとめ</b>　${dn}/${MIS.length} 達成 <small class="gfa">▼ くわしく</small><div class="gfold">`+MIS.map(m=>`${(G.misd||{})[m.k]?'✔':'・'}${m.n}（${Math.min(m.goal,(G.mis||{})[m.k]||0)}/${m.goal}）福玉${m.gy}`).join('<br>')+'</div>';e.onclick=()=>e.classList.toggle('open')}
// ===== 図鑑：仲間（せりふつき）と、出会った敵（特技つき）=====
function dexPg(){pg('gdex');log('pg','dex');const O=owned(),ks=Object.keys(U),have=ks.filter(k=>O[k]).length,E2=EV(),se=G.seen||{},sb=G.seenB||{};
 const grp=[['はじめの仲間・基本',k=>!U[k].j&&!U[k].ga&&!U[k].evu&&!U[k].kn],['神器（本編で手に入る）',k=>!!U[k].j],['天の付喪神（激レア）',k=>U[k].ga==='ex'],['秘宝の付喪神（超激レア）',k=>U[k].ga==='ub'],['イベント限定',k=>!!U[k].evu],['奇譚の仲間',k=>!!U[k].kn]];
 let h=`<p class="gsub">仲間 ${have} / ${ks.length}　敵 ${Object.keys(se).length} / ${E2.length}　主 ${Object.keys(sb).length} / 12</p>`;
 for(const [n,f] of grp){const L=ks.filter(f);h+=`<h3>${n}　${L.filter(k=>O[k]).length}/${L.length}</h3><div class="gdexL">`+L.map(k=>{const d=U[k];return O[k]?`<div class="gdx"><img src="${iconOf(k)}"><b>${(isTF(k)?'真・':G.evo&&G.evo[k]&&canEvo(k)?'超・':'')+d.n}</b><small>${d.r}</small>${d.say?`<i>「${d.say}」</i>`:''}</div>`:`<div class="gdx no"><img src="${iconOf(k)}"><b>？？？</b><small>${d.kn?'奇譚「'+KT[d.kn-1].n+'」で':d.ga?'合戦の福引で':d.evu||d.ul?'節やイベントで':'本編で'}手に入る</small></div>`}).join('')+'</div>'}
 h+=`<h3>敵</h3><div class="gdexL">`+E2.map((e,i)=>se[i]?`<div class="gdx"><img src="art/e${i}.webp"><b>${e.n}</b><small>${e.pr?PRN[e.pr]+'　':''}${e.fly?'空を飛ぶ　':''}${EAB[i]?EAB[i].t:''}</small></div>`:`<div class="gdx no"><img src="art/e${i}.webp"><b>？？？</b></div>`).join('')+'</div>';
 h+=`<h3>主</h3><div class="gdexL">`+BV().map((b,i)=>sb[i]?`<div class="gdx"><img src="art/b${i}.webp"><b>${b.n}</b><small>${BSK[i].n}</small></div>`:`<div class="gdx no"><img src="art/b${i}.webp"><b>？？？</b></div>`).join('')+'</div>';
 $('#gdexT').innerHTML=h;$('#gdexB').onclick=homePg}
function nextMain(){for(let i=0;i<ST.length;i++){const x=ST[i];if(!plain(x)||x.rule)continue;if(x.ch2&&!G.clr['12-4'])break;if(!G.clr[x.id])return i}return -1}
// 遊び方
const HELP=[['戦い方','下のボタンを押すと、お金を使って仲間が出る。仲間は上へ歩いて、敵の陣をこわせば勝ち。カイの陣がこわされたら負け。ボタンを長押しすると、その仲間の説明が出る'],['お金と財布（さいふ）','お金は時間でたまる。「財布」を上げると、たまる速さと上限が上がる。はじめに財布を上げると、あとが楽'],['奥義（おうぎ）','ボタンが光ったら撃てる。カイの技で敵をまとめてふっとばす。節を進むと、ほかの奥義も選べる'],['しるし（敵の頭の字）','鉄（てつ）・霊（れい）・空（そら）・蘇（よみがえり）・甲（こう）。そのしるしに「強い」仲間なら、傷が3倍で、受ける傷は半分。出陣の画面に、強い仲間が出る'],['空を飛ぶ敵','近くを斬る仲間は届かない。遠くから打つ仲間（届く距離150以上）か、空に強い仲間で'],['主','敵の陣が削れると出てくる。それぞれの大技を持っている。倒すと敵の陣が大きく揺らぐ'],['縁（えん）','決まった2体を一緒に編成すると、全体が少し強くなる。編成の画面に「あと1体で」が出る'],['奇譚（きたん）','物語とは別の、小さな地図。どれから挑んでもいい。出せる仲間は6体まで。地図ごとに<b>ふしぎなしかけ</b>が1つあり、遊び方が変わる。どんなしかけかは、一度戦うと「わかったこと」に書かれる。だれが役に立つかは、2回負けると教えてもらえる。「極（きわみ）」の敵は、そのしるしに強い仲間でないとほとんど効かない。4つ越えると、親玉が小さくなって仲間になり、「冠2」「冠3」に挑める。出せる仲間が減り、一度勝った仲間は残りの節でお休みになるので、いろんな仲間を育てよう。新しい奇譚は毎週月曜に開き、水曜と金曜に1節ずつふえる。開いている奇譚をぜんぶ越えると、毎週かわる「今週のお題」が始まる'],['強化と「次の一歩」','勝つと経験がたまる。「強化」で仲間のレベルを上げる。Lv10で進化（神器だけ）、Lv30で真の姿、そのあと本能と、玉で強くなる'],['段位','仲間みんなのレベルの合計。25ごとにごほうび、50ごとに気力の上限が1増える'],['奈落の塔と腕比べ道場','6-4のあとに開く。塔はどこまでのぼれるか。道場は週替わりの相手に2分で点数を競う'],['奇譚の奥義と、親玉のわざ','奇譚では、奥義にしかけごとの使い道がつく。使いどきになると、ボタンの名前が変わる。4つ目の節の親玉は、3秒ためてから大きなわざを出す。ボタンが「止めろ！」に変わったら、奥義で止めよう。止めると親玉がひるんで傷が2.4倍になり、奥義も早くもどる。止められないと、親玉が強くなる'],['福引','福玉で新しい仲間を引く。いつも仲間が1体出る。同じ仲間が出たら＋1強くなる。「ねらう」を押した仲間は、引いた回数がたまると必ず迎えられる。どれがどのくらい出るかは「提供割合」で見られる'],['毎日のこと','気力（きりょく）は1分に1回復。毎日のおみやげ・ログインスタンプ・おつとめ・修行・狸の旅・週替わりのイベントがある']];
function helpPg(){pg('ghelp');log('pg','help');$('#ghelpT').innerHTML=HELP.map(([h,t])=>`<h3>${h}</h3><p class="ghelp">${t}</p>`).join('');$('#ghelpB').onclick=homePg}
// 段位：持っている仲間全員のレベルの合計。25ごとにごほうび、50ごとに気力の上限+1
const RKS=25,rkGift=r=>r%100===0?{tk:1,t:'福引券1枚'}:{gy:r<500?10:20,t:'福玉'+(r<500?10:20)};
function rankNow(){const O=owned();let n=0;for(const k in O)n+=lvOf(k);return n}
function rankCheck(){const r=rankNow();G.rkv=r;const got=[];if(G.rk==null)G.rk=Math.max(0,Math.floor(r/RKS)*RKS-10*RKS);while(G.rk+RKS<=r&&got.length<200){G.rk+=RKS;const g=rkGift(G.rk);if(g.tk)G.tk=(G.tk||0)+g.tk;if(g.gy)addFuku(g.gy,'段位'+G.rk+'のごほうび');got.push(g.t)}
 if(got.length)gSave();const e=$('#grank');if(e){const nx=G.rk+RKS;e.innerHTML=`<b>段位 ${r}</b>　<small>仲間みんなのレベルの合計。あと${nx-r}で ${rkGift(nx).t}</small>`}return G.clr['2-2']?got:[]}
function homePg(){const rg=rankCheck();tstView();misView();tabiView();pg('ghome');if(rg.length){$('#gdaily').hidden=false;$('#gdaily').innerHTML=`<b>仲間が育ったごほうび！</b>　${(()=>{let g=0,t=0;for(const x of rg){const m=x.match(/福玉(\d+)/);if(m)g+=+m[1];else t++}return [g?'福玉+'+g:'',t?'福引券'+t+'枚':''].filter(Boolean).join('・')})()}をもらった`}{const n=nextMain(),e=$('#gnext');if(n>=0){const x=ST[n];e.hidden=false;e.innerHTML=`<b>${Object.keys(G.clr).length?'つづきから':'はじめる'}</b><span>${x.id}　${x.n}</span><small>${meyasu(x)?'目安Lv'+meyasu(x)+'　':''}気力${x.ki}</small>`;e.onclick=()=>prep(n)}else{e.hidden=false;const ki=KT.findIndex((t,i)=>ktOpen(i)&&[0,1,2,3].some(k=>!G.clr[ktId(i,k,0)]&&ktStOpen(i,k,0)));if(ki>=0){const k=[0,1,2,3].find(k=>!G.clr[ktId(ki,k,0)]&&ktStOpen(ki,k,0)),q=ktSid(ki,k,0);e.innerHTML=`<b>奇譚「${KT[ki].n}」</b><span>${ST[q].n}</span><small>目安Lv${ST[q].lv}　気力${ST[q].ki}</small>`;e.onclick=()=>prep(q)}else{e.innerHTML='<b>奈落の塔へ</b><span>'+((G.tw||0)+1)+'階に挑む</span>';e.onclick=()=>{towerSet((G.tw||0)+1);prep(TOWER)}}}}{const x=seaNow(),e=$('#gsea');if(e){const nk=G.clr['2-4']?KT.map((t,i)=>i).filter(i=>KT[i].open.mon&&ktOpen(i)&&!(G.ktsee||{})[i]).pop()??-1:-1;e.hidden=!x&&nk<0;e.classList.toggle('new',nk>=0);e.onclick=nk<0?null:()=>{G.mtab='kt';homePg();const d=document.querySelector('.gkt[open]');if(d)d.scrollIntoView({behavior:'smooth',block:'start'})};e.innerHTML=(nk>=0?`<b style="color:#ffd85a">新しい奇譚「${KT[nk].n}」が開いた！　▶</b><br>`:'')+(x?`<b>${x.n}</b>　あと${seaLeft(x)}日　<small>${x.t}</small>`:'')}}$('#gtoUp').hidden=!feat('up');$('#gtoGa').hidden=!feat('ga');$('#gtoUp').innerHTML='強化'+(G.team.some(k=>canUp(k))?'<b style="color:#ff7a7a"> ！</b>':'');mapPg()}
// 戦いを始める
function go(sid){kiTick();const s=ST[sid];if(G.ki<s.ki){const m=mainS();if((m.gy||0)>=30&&confirm('気力が足りない（'+G.ki+' / '+s.ki+'）。\n福玉30で気力を全部回復する？（いまの福玉 '+(m.gy||0)+'）')){if(!addFuku(-30,'合戦の気力を回復'))return;G.ki=Math.max(G.ki,KIMAX());G.kt=Date.now();gSave();top()}else{if((m.gy||0)<30)alert('気力が足りない（'+G.ki+' / '+s.ki+'）。1分に1ずつ回復する');return}}if(!fieldTeam(s).length){alert('仲間を編成しよう');return}
 if(s.daily!=null){const n=G.dtry[s.id]||0;if(n>=3){alert('今日はもう3回あそんだ。また明日');return}G.dtry[s.id]=n+1}
 G.ki-=s.ki;if(G.ki<KIMAX()&&G.ki+s.ki>=KIMAX())G.kt=Date.now();log('go',s.id);gSave();battle(sid,fieldTeam(s));B.kn=know(s);pg('gbt');fit();
 $('#gunits').classList.toggle('six',B.team.length===6);$('#gunits').innerHTML=B.team.map(k=>`<button data-k="${k}"><img src="${iconOf(k)}"><b>${U[k].c}</b></button>`).join('');
 document.querySelectorAll('#gunits [data-k]').forEach(b=>{let tm=0,lp=false;const tip=$('#gtip');b.onpointerdown=()=>{lp=false;tm=setTimeout(()=>{lp=true;const d=U[b.dataset.k];tip.hidden=false;tip.innerHTML=`<b>${(isTF(b.dataset.k)?'真・':G.evo&&G.evo[b.dataset.k]&&canEvo(b.dataset.k)?'超・':'')+d.n}</b>　費用${d.c}　待ち${d.cd}秒<br>${d.r}`},450)};const up=()=>{clearTimeout(tm);setTimeout(()=>tip.hidden=true,lp?1200:0)};b.onpointerup=up;b.onpointerleave=up;b.onclick=()=>{if(lp){lp=false;return}deploy(b.dataset.k)};b.oncontextmenu=e=>e.preventDefault()});
 {const ok=!!G.clr['4-4']&&(!!G.clr[ST[sid].id]||!!ST[sid].dojo)&&!ST[sid].tower;const ab=$('#gauto');ab.hidden=!ok;ab.textContent='おまかせ';ab.classList.remove('on');ab.onclick=()=>{B.auto=!B.auto;ab.classList.toggle('on',!!B.auto);ab.textContent=B.auto?'おまかせ中':'おまかせ'}}
 $('#gwal').onclick=()=>wallet();$('#gx2').textContent=G.x2?'2倍速':'ふつう';$('#gx2').onclick=()=>{G.x2=!G.x2;log('x2',G.x2?1:0);gSave();$('#gx2').textContent=G.x2?'2倍速':'ふつう'};$('#gcn').onclick=()=>{if(cannon())B.cnFlash=.8};$('#gquit').onclick=()=>{if(!B||B.state!=='play')return;if(confirm('退却する？（気力はもどらない）')){if(B.state!=='play')return;log('quit',Math.round(B.t));$('#grev').hidden=true;B.pause=0;B.state='lose';}};
 last=0;bgmStart();if(!raf)raf=requestAnimationFrame(loop)}
// 勝ったときのごほうび（本番と測る道具で同じものを使う）
function winAward(s,t,hbf){let gy0=0;const was=s.tower?0:s.od?(G.od.d[s.k]?1:0):G.clr[s.id]||0,n=1+(hbf>=.5?1:0)+(t<=120?1:0);if(!s.tower&&!s.dojo&&!s.od)G.clr[s.id]=Math.max(was,n);let sg=0;
 if(plain(s)&&n>was){for(let q=Math.max(2,was+1);q<=n;q++)sg+=q===2?5:10;if(sg&&!addFuku(sg,'合戦 '+s.id+' ★'))sg=0}
 misAdd('win',1);if(s.daily!=null)misAdd('dly',1);
 const nu=Object.keys(U).filter(k=>U[k].ul===s.id&&!was);const nf=was?[]:UNL.filter(u=>u.at===s.id).concat(KT.filter(t=>t.open.clr===s.id).map(t=>({n:'奇譚「'+t.n+'」に挑める'+(s.id==='2-4'?'（どれからでも挑める小さな地図。節ごとに効く仲間がちがう）':'')})));const tkg=!was&&s.bs!=null&&plain(s)?1:0;if(tkg)G.tk=(G.tk||0)+1;if(nf.some(u=>u.k==='ga'))G.tk=(G.tk||0)+1;for(const k of nu)if(G.team.length<10&&!G.team.includes(k))G.team.push(k);
 const xp=s.kt?Math.round(ktXp(s)*(was?.3:2)):s.tower?Math.round(600*s.m):s.evw!=null?Math.round(300*s.m):s.daily!=null?Math.round(DLY[s.daily].xp*(1+s.dq)*xpF()):Math.round(220*s.m*(was?1:3)*xpS(s));G.xp+=xp+Math.round(xp*trB('xp'));
 if(s.tower){G.tw=Math.max(G.tw||0,s.fl);if(s.fl%10===0&&!(G.twg||{})[s.fl]){G.twg=Object.assign({},G.twg,{[s.fl]:1});const g3=20+s.fl;if(addFuku(g3,'奈落の塔 '+s.fl+'階'))gy0+=g3}}
 let tq=0;if(s.ch2){G.tr=G.tr||{};const q=n>=3?2:1;if((G.tr[s.id]||0)<q){G.tr[s.id]=q;tq=q}}
 let gy=0;if(!was&&plain(s)){gy=firstGy(s);if(!addFuku(gy,'合戦 '+s.id+' はじめて'))gy=0}
 if(s.evw!=null){const wk=weekNo();G.evc=G.evc&&G.evc.wk===wk?G.evc:{wk,d:{}};if(!G.evc.d[s.id]){G.evc.d[s.id]=1;const g2=EVQ[s.eq].gy;if(addFuku(g2,'イベント '+s.n))gy+=g2}const e=EVW[s.evw];G.evg=G.evg||{};if(s.eq===2&&!G.evg[e.n]){G.evg[e.n]=1;G.own[e.u]=(G.own[e.u]||0)+1;nu.push(e.u);if(G.team.length<10&&!G.team.includes(e.u))G.team.push(e.u)}}
 const kob=[0,0,0,0];if(s.kt&&s.cr&&B)G.ktr=Object.assign({},G.ktr,{[s.id]:B.team.filter(k=>B.log.dep[k])});
 let odb=null;if(s.od&&!was){G.od.d[s.k]=1;if(addFuku(10,'今週のお題'))gy+=10;if([0,1,2,3].every(k=>G.od.d[k])){G.tk=(G.tk||0)+1;odb={t:'今週のお題、達成！',d:'激レア以上の福引券1枚。来週の月曜に、新しいお題になる'}}}
 if(s.kt&&!s.od&&!was&&!s.cr&&ktN(s.mi,0)===4&&U['k'+(s.mi+1)]){const q='k'+(s.mi+1);gain(q);nu.push(q);if((G.kteam||[]).length<6&&!(G.kteam||[]).includes(q))G.kteam=(G.kteam||[]).concat(q)}
 if(s.kt&&!s.od&&!was){const g4=s.cr?10:s.k===3?30:15;if(addFuku(g4,'奇譚「'+s.n+'」'))gy+=g4;if(s.cr)for(let i=0;i<2+s.cr*2;i++)kob[Math.floor(R()*4)]++;if(ktN(s.mi,s.cr)===4){G.tk=(G.tk||0)+(s.cr===1?0:1);const g5=s.cr===1?50:0;if(g5&&addFuku(g5,'奇譚「'+KT[s.mi].n+'」冠2'))gy+=g5}}
 let big=odb;if(s.kt&&!s.od&&!was&&ktN(s.mi,s.cr)===4&&s.cr<2)G.ktc=Object.assign({},G.ktc,{[s.mi]:s.cr+1});if(s.kt&&!s.od&&!was&&ktN(s.mi,s.cr)===4)big={t:'「'+KT[s.mi].n+'」'+(s.cr?'冠'+(s.cr+1)+' ':'')+'完！',d:(s.cr===1?'福玉+50':'激レア以上の福引券1枚')+(s.cr<2?`。冠${s.cr+2}（${KTM[s.cr+1]}体で挑む）が開いた`:'。この奇譚をきわめた')};
 if(!was&&plain(s)&&s.k===3&&!s.rule){const A=window.A;if(!s.ch2&&s.id==='12-4'){if(addFuku(300,'第一章を終えた'))gy+=300;G.tk=(G.tk||0)+1;big={t:'第一章 完！',d:'第二章が開いた。福玉+300と、激レア以上の福引券1枚'}}else if(s.ch2&&s.id==='真12-4'){if(addFuku(500,'第二章を終えた'))gy+=500;G.tk=(G.tk||0)+2;big={t:'第二章 完！',d:'福玉+500と、激レア以上の福引券2枚。奈落の塔の上をめざそう'}}else{if(addFuku(50,(s.ch2?'真・':'')+A[s.a].n+'を制した'))gy+=50;G.ki=Math.max(G.ki,KIMAX());G.kt=Date.now();big={t:(s.ch2?'真・':'')+A[s.a].n+'を制した！',d:'福玉+50・気力が全回復！'}}}
 const ob=drops(s);kob.forEach((n,i)=>{ob[i]+=n;G.orb[i]+=n});const mg=G.misGot||[];G.misGot=[];gSave();return {n,xp,gy:gy+sg+gy0,nu,ob,mg,tq,nf,big,tkg}}
function result(){$('#grev').hidden=true;const s=B.s,win=B.state==='win';const newMemo=s.gm&&SHI&&!(G.ktk||{})[s.mi]&&(win||B.t>15);if(newMemo){G.ktk=Object.assign({},G.ktk,{[s.mi]:1});gSave()}const memo=s.gm&&SHI&&(newMemo||!win)?`<p class="gmemo"><b>${newMemo?'わかったこと':'しかけ'}：${SHI.SK[s.gm.k].n}</b>${SHI.SK[s.gm.k].t}</p>`:'';log(win?'win':'lose',[s.id,Math.round(B.t),B.team.join('.'),+(B.eb.hp/B.eb.max).toFixed(2),B.auto?1:0]);let h='';snd(win?'win':'lose');
 if(s.dojo){const dj=djNow(),sc=Math.round(B.score||0),nb=sc>dj.best;if(nb)dj.best=sc;const got=[];while(dj.got<DJT.length&&dj.best>=DJT[dj.got].s){const g=DJT[dj.got].g;if(g.gy)addFuku(g.gy,'腕比べ道場');if(g.orb)g.orb.forEach((n,i)=>G.orb[i]+=n);if(g.tk)G.tk=(G.tk||0)+g.tk;got.push(DJT[dj.got].t);dj.got++}const xp=Math.min(20000,Math.round(sc/20));G.xp+=xp;gSave();
  h=`<h2>${win?'それまで！':'陣が落ちた…'}</h2><p style="font-size:28px;color:#ffd85a"><b>${sc.toLocaleString()}</b> 点</p><p>${nb?'今週の最高点！':'今週の最高 '+dj.best.toLocaleString()+' 点'}　経験 +${xp}</p>${got.map(t=>`<p class="gnew">ごほうび：${t}</p>`).join('')}<p class="gsub">${dj.got<DJT.length?'次のごほうび：'+DJT[dj.got].s.toLocaleString()+'点で'+DJT[dj.got].t:'今週のごほうびは全部もらった'}</p>`}
 else if(win){const r=winAward(s,B.t,B.hb.hp/B.hb.max);
  h=(r.big?`<div class="gbigwin"><b>${r.big.t}</b><small>${r.big.d}</small></div>`:'')+`${s.kt&&s.e?`<div class="gochi" style="background-image:linear-gradient(rgba(10,6,20,.25),rgba(10,6,20,.8)),url(art/g${s.a}.webp)"><h2>勝った！</h2><div class="gochiT">${B.team.slice(0,4).map(k=>`<img src="${iconOf(k)}">`).join('')}</div>${s.e.split('/').map(t=>`<p>${t}</p>`).join('')}</div>`:'<h2>勝った！</h2>'}<p>${s.kt?s.n:'★'.repeat(r.n)+'☆'.repeat(3-r.n)}　${Math.round(B.t)}秒</p><p>経験 +${r.xp}${r.gy?`　福玉 +${r.gy}`:''}</p>${r.gy&&feat('ga')?(()=>{const g=mainS().gy||0;return `<p class="gsub">福玉 ${g}　${g>=150?'<b style="color:#9fffb0">福引が1回引ける！</b>':'福引の次の1回まで あと'+(150-g)}</p>`})():''}${r.nu.map(k=>`<p class="gnew"><img src="${iconOf(k)}">あたらしい仲間「${U[k].n}」が加わった！<br><small>${U[k].r}</small></p>`).join('')}${r.mg.map(x=>`<p class="gsub">おつとめ達成：${x}</p>`).join('')}${r.tkg?'<p class="gnew" style="background:#4a1f4a">主をはじめて倒したごほうび：<b>福引券1枚</b>（激レア以上が必ず出る）</p>':''}${(r.nf||[]).map(u=>`<p class="gnew" style="background:#1f3a4a">新しくできること：<b>${u.n}</b></p>`).join('')}<p>${r.ob.map((c,i)=>c?`<img class="gorb" src="art/${ORB[i].im}.webp">${ORB[i].n}×${c}`:'').join('　')}</p>${r.tq?`<p class="gnew">お宝「${TR[s.a].n}」の${r.tq===2?'金':'銅'}を手に入れた！</p>`:''}${memo}${s.kt?'':'<p class="gsub">★2 陣の体力を半分以上残す　★3 2分以内</p>'}`}
 else{const hint=s.w.some(w=>w[4]==='rush')?'大群が来る節。まとめて斬る仲間と、壁を先に出しておこう':s.w.some(w=>w[4]==='amb')?'うしろから奇襲が来る節。陣の近くにも壁を残そう':s.w.some(w=>EAB[w[1]]&&EAB[w[1]].warp)?'壁を飛びこえる敵がいる。陣の近くの壁と、遠くから撃つ仲間で迎えうとう':s.rule&&s.rule.tl&&B.t>=s.rule.tl?'時間切れ。速い仲間と、強い一撃の仲間を増やそう':'';if(s.kt){G.ktl=Object.assign({},G.ktl,{[s.id]:((G.ktl||{})[s.id]||0)+1})}const bt=s.tower||s.dojo?'':better(s);const wv=s.dojo||s.tower||!know(s)?'':wantView(s,B.team);
  h=`<h2>負けた…</h2>${(()=>{const e=Math.min(99,Math.round(100-B.eb.hp/B.eb.max*100)),w=Math.max(0,Math.min(100,Math.round((USP-(B.far||USP))/(USP-EBASE_Y-60)*100)));return e>0?`<p>敵の陣を <b>${e}%</b> けずった！</p><div class="gbarw"><i style="width:${e}%"></i></div>`:w<5||!B.kills?'':`<p>敵の陣まで <b>${w}%</b> の所まで進んだ</p><div class="gbarw"><i style="width:${w}%;background:#7ad0ff"></i></div>`})()}${bt}<p class="gsub">倒した敵 ${B.kills}体　${Math.round(B.t)}秒</p>${memo}${B.wgo&&!B.wst?'<p class="gmemo"><b>親玉のわざ</b>頭の上に赤い線がのびている間に、奥義をうつか、凍らせる・ふっとばす・笑わせると止められる。止めると、しばらくよく効く</p>':''}${(q=>q?`<p class="gq">${q}</p>`:'')(playTip()||hint||(wv?'':'はじめに財布を2〜3回上げて、敵が近づいたら壁、そのうしろに強い仲間を出そう'))}${wv}`+(teamOf(s).some(k=>canUp(k))?`<p class="gnew">経験が ${G.xp} ある<br><button id="gresUp" class="gbig" style="margin-top:6px;padding:8px 16px;border-radius:10px">強化へ</button></p>`:'')}
 const sid0=B.sid,nxt=(()=>{if(s.od){for(let k=1;k<4;k++)if(!G.od.d[(s.k+k)%4])return ODS+(s.k+k)%4;return -1}if(s.kt){for(let k=1;k<=4;k++){const q=ktSid(s.mi,(s.k+k)%4,s.cr);if(!G.clr[ST[q].id]&&ktStOpen(s.mi,(s.k+k)%4,s.cr))return q}return -1}if(!plain(s))return -1;for(let i=sid0+1;i<ST.length;i++){const x=ST[i];if(!plain(x)||!!x.ch2!==!!s.ch2)return -1;if(!x.rule)return G.clr[x.id]!=null||true?i:-1}return -1})();
 h+=`<div class="gbar"><button id="gresR">もう一度</button>${win&&nxt>=0?'<button id="gresN" class="gbig">次の節へ</button>':''}</div>`;
 $('#gresT').innerHTML=h;pg('gres');$('#gresB').onclick=()=>{B=null;homePg()};if($('#gresR'))$('#gresR').onclick=()=>{B=null;if(s.tower)towerSet(s.fl);prep(sid0)};if($('#gresN'))$('#gresN').onclick=()=>{B=null;prep(nxt)};if($('#gresUp'))$('#gresUp').onclick=()=>{B=null;upPg()};document.querySelectorAll('#gresT [data-in]').forEach(b=>b.onclick=()=>{log('swap',b.dataset.in);swapIn(s,b.dataset.in);B=null;prep(sid0)});document.querySelectorAll('#gresT [data-wish]').forEach(b=>b.onclick=()=>{G.wish=b.dataset.wish;log('wish',G.wish);gSave();document.querySelectorAll('#gresT [data-wish]').forEach(x=>{const on=x.dataset.wish===G.wish;x.classList.toggle('on',on);x.textContent=on?'ねらい中':'ねらう'})})}
// ===== 始める =====
function init(){gLoad();kiTick();cv=$('#gcv');cx=cv.getContext('2d');addEventListener('resize',()=>{if(B)fit()});
 cv.addEventListener('pointerdown',e=>{drag={y:e.clientY,c:B?B.cam:0}});addEventListener('pointermove',e=>{if(drag&&B){B.pan=0;B.cam=clamp(drag.c-(e.clientY-drag.y)/(H/VIEW),0,LANE-VIEW);B.camHold=2.5}});addEventListener('pointerup',()=>drag=null);
 $('#gtoUp').onclick=upPg;$('#gtoHelp').onclick=helpPg;$('#gtoDex').onclick=dexPg;$('#gtoGa').onclick=gaPg;$('#ggaB').onclick=homePg;$('#gtoTeam').onclick=()=>teamPg(homePg);$('#gupB').onclick=homePg;$('#gback').onclick=()=>{gSave();location.href=TST?'index.html?test':'index.html'};$('#gmute').textContent=G.mute?'♪×':'♪';$('#gmute').onclick=()=>{G.mute=!G.mute;gSave();$('#gmute').textContent=G.mute?'♪×':'♪';snd('dep')};
 homePg();const dg=daily();misView();stampView(dg&&dg.st);if(dg){top();$('#gdaily').hidden=false;$('#gdaily').innerHTML=dailyTxt(dg)}setInterval(()=>{if(!B){const dg2=daily();if(dg2){stampView(dg2.st);homePg();$('#gdaily').hidden=false;$('#gdaily').innerHTML=dailyTxt(dg2)}top();if(!document.querySelector('#gtabi button'))tabiView()}},1000)}
if(SHI)SHI.bind({clone:(u,o)=>Object.assign(new Act(u),o),B:()=>B,EY:EBASE_Y,ESP,BY:()=>BASE_Y,USP:()=>USP,mkEnemy,die,knock,snd,front:frontY,cap:()=>wCap(B.w),wall:k=>WALLS.includes(k),U,PRN});
window.GS={TST,SHI,tstFill,playTip,ODS,odSet,odOpen,prep,homePg,fieldTeam,ktRest,KSTART,KT,ktOpen,ktStOpen,ktN,needOf,fitOf,TRT,WALLS,plain,story,rankCheck,evoCost,tfCost,isTF,canEvo,homePgSafe:()=>rankCheck(),gain,wishCost,ktSid,ruleOk,wPr,wo,bigReveal,DOJO,dojoSet,djNow,DJT,stampGive,setHon,honOf,TOWER,towerSet,C2START,TR,trB,trPt,EVW,ESTART,evNow,canUp,doUp,upOrb,tabiGift,TABI,winAward,misAdd,MIS,pullN,roll,drops,daily,DSTART,autoTeam,U,ST,battle,step,deploy,wallet,cannon,bot,simRun,owned,effL,get B(){return B},get G(){return G},set G(v){G=v},gLoad,gSave,mulL,upCost,lvOf};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
