/* 神器合戦（12/20〜）: 集めた神器が付喪神になって、一本道で押し合う。
   本編の記録（jingi.v1）からは、持っている神器と福玉だけを読む。合戦の進み具合は jingi.gs に別に保存する。 */
'use strict';
(function(){
const $=s=>document.querySelector(s);
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ===== 付喪神（仲間）=====
// c:出す費用 cd:次に出せるまで(秒) hp atk rng:届く距離 sp:歩く速さ ai:攻撃の間隔(秒) ar:範囲攻撃 kb:ふっとぶ回数
// st:強い性（与える傷3倍・受ける傷半分） ab:特技 r:役割の説明 im:絵
const PRN={tetsu:'鉄',rei:'霊',hi:'飛',so:'蘇',ko:'甲'},PRC={tetsu:'#d3dbe4',rei:'#b9a8ff',hi:'#8fe8ff',so:'#e08bff',ko:'#ffb35a'};
const U={
 bokuto:{n:'木刀',im:'m2',c:50,cd:2.2,hp:180,atk:9,rng:60,sp:60,ai:1.1,kb:3,r:'壁。安くてすぐ出せる'},
 katana:{n:'刀',im:'m3',c:110,cd:4,hp:220,atk:32,rng:70,sp:58,ai:1.2,kb:3,r:'ふつうの斬り手'},
 fukai:{n:'不壊',j:'fukai',c:150,cd:5,hp:900,atk:12,rng:60,sp:45,ai:1.6,kb:2,ab:{guts:1},r:'かたい壁。倒れる一撃を一度だけ耐える'},
 senri:{n:'千里の牙',j:'senri',c:240,cd:3.5,hp:260,atk:60,rng:70,sp:190,ai:.8,kb:3,ab:{kn:.25},r:'とても速い。すぐ出せて、周回の主役'},
 kage:{n:'影踏み',j:'kage',c:260,cd:6,hp:200,atk:40,rng:70,sp:120,ai:.9,kb:3,ab:{twin:1},r:'影と2体で出る'},
 setsu:{n:'雪月花',j:'setsu',c:420,cd:9,hp:380,atk:45,rng:80,sp:70,ai:.6,kb:3,ab:{frz:[.3,1.6]},r:'速い連撃。ときどき凍らせて止める'},
 homura:{n:'焔喰',j:'homura',c:480,cd:10,hp:520,atk:110,rng:90,sp:62,ai:1.4,ar:1,kb:3,st:['so','rei'],r:'火の範囲攻撃。蘇・霊に強い'},
 hgoromo:{n:'火衣',j:'hgoromo',c:420,cd:9,hp:1100,atk:40,rng:80,sp:48,ai:.7,ar:1,kb:2,st:['so'],r:'燃えるかたい壁。まわりを焼く。蘇に強い'},
 tama:{n:'魂灯',j:'tama',c:360,cd:8,hp:240,atk:55,rng:240,sp:55,ai:1.5,kb:2,st:['rei'],ab:{soul:1},r:'遠くから撃つ。霊に強い。倒すと魂が次の敵へ'},
 kara:{n:'絡繰胴',j:'kara',c:520,cd:10,hp:500,atk:38,rng:300,sp:45,ai:.5,kb:2,st:['hi'],r:'矢を撃ちつづける。飛に強い'},
 hoshi:{n:'星詠',j:'hoshi',c:620,cd:12,hp:300,atk:150,rng:360,sp:50,ai:2.2,kb:2,st:['rei','hi'],r:'とても遠くから札。霊・飛に強い'},
 raishin:{n:'雷心',j:'raishin',c:560,cd:12,hp:320,atk:70,rng:180,sp:60,ai:1.1,kb:3,st:['tetsu'],ab:{crit:.3},r:'会心で鉄も砕く。鉄に強い'},
 tetsu2:{n:'磁鉄',j:'tetsu2',c:500,cd:12,hp:360,atk:60,rng:160,sp:60,ai:1,kb:3,st:['tetsu'],ab:{crit:.2},r:'鉄に強い札'},
 naru:{n:'鳴神断',j:'naru',c:950,cd:22,hp:900,atk:260,rng:110,sp:50,ai:2.4,ar:1,kb:3,st:['tetsu','hi'],ab:{chain:3},r:'雷の大剣。鉄・飛に強い。雷が連鎖する'},
 tetsu1:{n:'雷槌',j:'tetsu1',c:900,cd:22,hp:1000,atk:240,rng:100,sp:48,ai:2.4,ar:1,kb:3,st:['tetsu'],ab:{kn:.4},r:'鉄を砕く大槌。ふっとばす'},
 ryu:{n:'天昇龍',j:'ryu',c:820,cd:18,hp:520,atk:170,rng:280,sp:52,ai:2,ar:1,kb:2,st:['hi'],r:'龍が一直線に貫く。飛に強い'},
 kuro:{n:'黒月',j:'kuro',c:700,cd:16,hp:600,atk:120,rng:100,sp:58,ai:1.5,ar:1,kb:3,st:['so'],ab:{moon:1},r:'大鎌の範囲攻撃。倒した敵が月になって斬る'},
 koori:{n:'氷渡り',j:'koori',c:520,cd:14,hp:420,atk:30,rng:140,sp:65,ai:1.6,ar:1,kb:3,ab:{frz:[.6,2.2]},r:'まわりを凍らせて止める'},
 kagami:{n:'雪鏡',j:'kagami',c:460,cd:12,hp:700,atk:40,rng:120,sp:52,ai:1.2,kb:3,st:['rei'],ab:{mir:1},r:'遠くからの攻撃を受けにくい。霊に強い'},
 funka:{n:'噴火王',j:'funka',c:1050,cd:26,hp:500,atk:220,rng:420,sp:42,ai:3.2,ar:1,kb:2,st:['ko'],ab:{far:200},r:'遠くの地面を噴火させる（近くは打てない）。甲に強い'},
 shura:{n:'修羅',j:'shura',c:720,cd:16,hp:1200,atk:140,rng:80,sp:58,ai:1.2,kb:3,st:['ko'],ab:{rage:1},r:'体力が減るほど強い。甲に強い'},
 fukujin:{n:'福神',j:'fukujin',c:300,cd:20,hp:300,atk:20,rng:150,sp:50,ai:1.5,kb:2,ab:{gold:1},r:'いる間お金がたまりやすい。倒すと小判'},
 shio:{n:'海鳴',j:'shio',c:640,cd:15,hp:560,atk:90,rng:220,sp:55,ai:1.8,ar:1,kb:3,st:['hi'],ab:{kn:.5},r:'大波でふっとばす。飛に強い'},
 kaze:{n:'千風',j:'kaze',c:480,cd:11,hp:380,atk:50,rng:90,sp:90,ai:.6,kb:3,st:['hi'],ab:{slow:[.4,2]},r:'竜巻で遅くする。飛に強い'},
 ibara:{n:'茨姫',j:'ibara',c:480,cd:12,hp:800,atk:50,rng:90,sp:50,ai:1.3,kb:3,st:['so'],ab:{thorn:.5},r:'近くで殴られると茨で返す。蘇に強い'},
 gasha:{n:'骸の腕',j:'gasha',c:1250,cd:30,hp:1600,atk:380,rng:120,sp:40,ai:2.4,ar:1,kb:3,st:['tetsu','ko'],ab:{kn:.6},r:'巨大な骨の拳。鉄・甲に強い'},
 yata:{n:'鏡渡り',j:'yata',c:780,cd:18,hp:420,atk:160,rng:80,sp:70,ai:1,kb:2,st:['rei'],ab:{warp:1},r:'出るとすぐ最前線へ跳ぶ。霊に強い'},
 hi:{n:'天照',j:'hi',c:1600,cd:45,hp:1600,atk:420,rng:160,sp:55,ai:2,ar:1,kb:3,st:['rei','so','hi'],r:'太陽の範囲攻撃。霊・蘇・飛に強い'},
 mumei:{n:'無銘',j:'mumei',c:2200,cd:60,hp:2200,atk:520,rng:120,sp:60,ai:1.6,ar:1,kb:3,st:['tetsu','rei','hi','so','ko'],r:'すべての性に強い。とても高い'}
};
const START=['bokuto','katana'];
// ===== 敵 =====
const EV=()=>window.E,BV=()=>window.B;
// ===== 節（ステージ）=====
// w:[出はじめ(秒), 敵の番号, 間隔(秒), 最大数]  bs:主の番号 bt:主が出る(敵の陣の残り割合) m:強さの倍率 eb:敵の陣の体力 ki:気力
const ST=[];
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
 [{n:'日輪の階',m:34,eb:50000,w:[[2,23,6,0],[3,16,6,0],[5,10,7,0]]},{n:'光の兵',m:36,eb:52000,w:[[2,21,5,0],[3,15,3,0],[6,14,8,0]]},{n:'すべての性',m:38,eb:55000,w:[[2,5,6,0],[3,20,6,0],[4,13,6,0],[5,19,6,0],[6,2,8,0]]},{n:'日神の座',m:41,eb:60000,w:[[2,23,6,0],[3,22,5,0],[5,19,6,0],[7,14,8,0]],bs:11,bt:.8}]];
 A.forEach((L,a)=>L.forEach((s,k)=>{const m=+((1+.42*a)*(1+.08*k)).toFixed(2);ST.push(Object.assign({id:(a+1)+'-'+(k+1),a,k,ki:5+Math.floor(a*.8)+(s.bs!=null?3:0)},s,{m,eb:Math.round(2500*m*(1+.15*k))}))}))})();
// ===== 記録 =====
const GK='jingi.gs';
let G=null;
const gFresh=()=>({v:1,ki:30,kt:Date.now(),xp:0,lv:{},team:START.slice(),clr:{},got:{}});
function gLoad(){let raw=null;try{raw=localStorage.getItem(GK)}catch(e){}try{G=Object.assign(gFresh(),JSON.parse(raw||'{}'))}catch(e){G=gFresh()}if(!raw)G.team=defTeam()}
// はじめの編成：壁2・速い1・あとは強い順
function defTeam(){const O=owned(),ks=Object.keys(U).filter(k=>O[k]);const T=[];for(const k of['bokuto','fukai','senri','katana'])if(O[k]&&T.length<10)T.push(k);ks.filter(k=>!T.includes(k)).sort((a,b)=>U[a].c-U[b].c).forEach(k=>{if(T.length<10)T.push(k)});return T}
function gSave(){try{localStorage.setItem(GK,JSON.stringify(G))}catch(e){}}
function mainS(){try{return JSON.parse(localStorage.getItem('jingi.v1')||'{}')||{}}catch(e){return {}}}
function addFuku(n){const s=mainS();if(!s||s.v!==1)return false;s.gy=(s.gy||0)+n;try{localStorage.setItem('jingi.v1',JSON.stringify(s));return true}catch(e){return false}}
// 持っている仲間：はじめの2体＋本編で手に入れた神器
function owned(){const s=mainS(),o={};for(const k of START)o[k]={aw:0,sp:0};const best={};for(const it of (s.inv||[]))if(it.j){const b=best[it.j];if(!b||((it.aw||0)*10+(it.sp||0))>((b.aw||0)*10+(b.sp||0)))best[it.j]=it}
 for(const k in U){const j=U[k].j;if(!j)continue;if(best[j])o[k]={aw:best[j].aw||0,sp:best[j].sp||0};else if(s.jdex&&s.jdex[j])o[k]={aw:0,sp:0}}return o}
// 強さ：合戦のレベル（経験で上げる、最大30）＋本編の覚醒と重ね（覚醒1つで+2、重ね1つで+1、最大+12）
const MAXL=30;
const lvOf=k=>G.lv[k]||1,bonusOf=(k,O)=>{const o=(O||owned())[k];return o?Math.min(12,2*(o.aw||0)+Math.min(4,o.sp||0)):0};
const effL=(k,O)=>lvOf(k)+bonusOf(k,O);
const mulL=L=>1+.15*(L-1);
const upCost=L=>Math.round(60*Math.pow(L,1.6));
// ===== 気力 =====
const KIMAX=()=>30+Math.min(60,Object.keys(G.clr).length),KIRATE=60e3;
function kiTick(){const now=Date.now(),mx=KIMAX();if(G.ki>=mx){G.kt=now;return}const n=Math.floor((now-G.kt)/KIRATE);if(n>0){G.ki=Math.min(mx,G.ki+n);G.kt+=n*KIRATE;if(G.ki>=mx)G.kt=now}}

// ===== 戦い =====
const LANE=1300,BASE_Y=1240,EBASE_Y=60,USP=1190,ESP=110;
let B=null; // 戦いの状態
function mkUnit(k,L){const d=U[k],m=mulL(L);return {side:0,k,d,n:d.n,im:d.im||('i'+window.J[d.j].i),hp:d.hp*m,max:d.hp*m,atk:d.atk*m,rng:d.rng,sp:d.sp,ai:d.ai,ar:!!d.ar,kb:d.kb,kbn:0,st:d.st||[],ab:d.ab||{},y:USP,x:(R()-.5)*90,at:R()*.3,fs:0,stun:0,frz:0,slow:0,guts:d.ab&&d.ab.guts?1:0}}
function mkEnemy(i,m){const e=EV()[i];const sh=e.ai==='shoot';return {side:1,ei:i,n:e.n,im:'e'+i,hp:e.hp*260*m,max:e.hp*260*m,atk:e.d*22*m,rng:sh?230:65,sp:e.sp*.55,ai:sh?1.8:1.3,ar:false,kb:2,kbn:0,pr:e.pr||'',fly:!!e.fly,y:ESP,x:(R()-.5)*90,at:R()*.5,fs:0,stun:0,frz:0,slow:0,sh:e.pr==='ko'?3:0,rv:e.pr==='so'?1:0}}
function mkBoss(i,m){const b=BV()[i];return {side:1,boss:1,bi:i,n:b.n,im:'b'+i,hp:14000*m,max:14000*m,atk:120*m,rng:150,sp:22,ai:2.6,ar:true,kb:3,kbn:0,pr:'',y:ESP,x:0,at:1,fs:0,stun:0,frz:0,slow:0,sh:0,rv:0,big:1}}
function battle(sid,team,opt={}){const s=ST[sid],O=owned();
 B={sid,s,t:0,team:team.filter(k=>U[k]),O,u:[],e:[],fx:[],num:[],money:0,w:1,cd:{},cn:0,cnMax:32,hb:{hp:4000,max:4000},eb:{hp:s.eb,max:s.eb},wv:s.w.map(()=>({n:0,next:0})),bossOut:false,state:'play',kills:0,log:{dep:{},wal:0,cn:0},sim:!!opt.sim,cam:LANE-700,camHold:0};
 for(const k of B.team)B.cd[k]=0;return B}
const wRate=w=>30+15*(w-1),wCap=w=>600+450*(w-1),wCost=w=>w>=8?null:80*w;
function canDep(k){return B&&B.state==='play'&&B.team.includes(k)&&B.cd[k]<=0&&B.money>=U[k].c}
function deploy(k){if(!canDep(k))return false;const L=effL(k,B.O);B.money-=U[k].c;B.cd[k]=U[k].cd;const u=mkUnit(k,L);B.u.push(u);B.log.dep[k]=(B.log.dep[k]||0)+1;
 if(u.ab.twin){const v=mkUnit(k,L);v.hp=v.max=u.max*.6;v.atk*=.6;v.x=-u.x;v.y+=30;v.shadow=1;B.u.push(v)}
 if(u.ab.warp){const f=frontY(1);if(f!=null)u.y=Math.min(USP,f+90)}
 return true}
function wallet(){const c=wCost(B.w);if(c==null||B.money<c||B.state!=='play')return false;B.money-=c;B.w++;B.log.wal++;return true}
function cannon(){if(B.cn<B.cnMax||B.state!=='play')return false;B.cn=0;B.log.cn++;B.fx.push({k:'cn',t:0,d:1.2});const base=40+25*B.w;
 for(const e of B.e){if(e.dead)continue;hit(e,base*(1+.08*avgL()),null,{cn:1});if(!e.dead&&!e.boss)knock(e)}return true}
const avgL=()=>{let s=0,n=0;for(const k of B.team){s+=effL(k,B.O);n++}return n?s/n:1};
function frontY(side){let f=null;const L=side?B.e:B.u;for(const a of L)if(!a.dead){if(side){if(f==null||a.y>f)f=a.y}else{if(f==null||a.y<f)f=a.y}}return f}
// 当たり：性の決まり
function canHit(a,t){if(t.base)return true;if(t.fly&&a.rng<150&&!(a.st||[]).includes('hi'))return false;return true}
function hit(t,d,a,o={}){if(t.dead)return;let m=1;const strong=a&&a.st&&t.pr&&a.st.includes(t.pr);
 if(t.side===1){
  if(strong)m*=3;else if(t.pr==='tetsu'&&!o.cn){m*=(a&&a.ab.crit&&R()<a.ab.crit)?1:.06}else if(t.pr==='rei'&&!o.cn)m*=.5;
  if(t.sh>0&&!strong&&!o.cn){t.sh--;m*=.15}
 }else{ // 仲間が受ける
  if(a&&t.st&&a.pr&&t.st.includes(a.pr))m*=.5;if(t.ab.mir&&a&&a.rng>150)m*=.25;
  if(t.ab.thorn&&a&&a.rng<150&&!a.dead)hit(a,d*t.ab.thorn,t);
 }
 if(a&&a.ab&&a.ab.rage&&a.side===0)m*=1+1.5*(1-a.hp/a.max);
 const dd=d*m;const before=t.hp;t.hp-=dd;if(!B.sim&&dd>0)B.num.push({x:t.x,y:t.y-40,v:Math.round(dd),t:0,c:strong?'#ffd85a':m<.3?'#8a8a9a':'#fff'});
 if(a&&a.ab){if(a.ab.frz&&R()<a.ab.frz[0]&&!t.boss)t.frz=Math.max(t.frz,a.ab.frz[1]);if(a.ab.slow&&R()<a.ab.slow[0])t.slow=Math.max(t.slow,a.ab.slow[1]);if(a.ab.kn&&R()<a.ab.kn&&!t.boss)knock(t)}
 if(t.hp<=0){
  if(t.guts){t.guts=0;t.hp=1;knock(t);return}
  if(t.rv&&!(a&&a.st&&a.st.includes('so'))){t.rv--;t.hp=t.max*.5;knock(t);if(!B.sim)B.num.push({x:t.x,y:t.y-60,v:'よみがえった',t:0,c:'#e08bff'});return}
  die(t,a);return}
 // ふっとぶ（体力の区切りを越えたら）
 const step=t.max/(t.kb+1),k0=Math.floor((t.max-before)/step),k1=Math.floor((t.max-t.hp)/step);if(k1>k0)knock(t)}
function knock(t){t.stun=.55;t.fs=0;t.y+=t.side?-70:70;t.y=clamp(t.y,ESP-20,USP+20)}
function die(t,a){t.dead=1;if(t.side===1){B.kills++;const g=Math.round((t.boss?400:15+t.max/400)*(1+.5*!!(a&&a.ab&&a.ab.gold)));B.money=Math.min(wCap(B.w)*1.5,B.money+g);
  if(a&&a.ab&&a.ab.soul){const n=B.e.find(x=>!x.dead&&x!==t&&Math.abs(x.y-t.y)<300);if(n)hit(n,a.atk*1.2,a)}
  if(a&&a.ab&&a.ab.moon){for(const x of B.e)if(!x.dead&&Math.abs(x.y-t.y)<120)hit(x,a.atk*.6,a)}
  if(!B.sim)B.fx.push({k:'pop',x:t.x,y:t.y,t:0,d:.4,c:t.boss?'#ffd85a':'#fff'})}}
function act(a,dt){if(a.dead)return;
 if(a.stun>0){a.stun-=dt;return}if(a.frz>0){a.frz-=dt;return}
 const sl=a.slow>0?(a.slow-=dt,.4):1;
 // 前にいる相手を探す
 const foes=a.side?B.u:B.e,dir=a.side?1:-1;let tg=null,best=1e9;
 for(const f of foes){if(f.dead||!canHit(a,f))continue;const d=(f.y-a.y)*dir;if(d<-30)continue;if(a.ab&&a.ab.far&&d<a.ab.far)continue;if(d<=a.rng&&d<best){best=d;tg=f}}
 const by=a.side?BASE_Y:EBASE_Y,bd=(by-a.y)*dir,base=a.side?B.hb:B.eb;
 const inBase=bd<=a.rng+20;
 if(!tg&&!inBase){a.fs=0;// 歩く（ただし、相手に触れていたら止まる）
  let block=false;for(const f of foes){if(f.dead)continue;const d=(f.y-a.y)*dir;if(d>-10&&d<24&&canHit(f,a)){block=true;break}}
  if(!block)a.y+=dir*a.sp*sl*dt;a.at=Math.max(a.at,.15);return}
 a.at-=dt*sl;if(a.at>0)return;a.at=a.ai;
 const dmg=a.atk;
 if(a.ar){const lo=a.ab&&a.ab.far?a.ab.far:-30;for(const f of foes){if(f.dead||!canHit(a,f))continue;const d=(f.y-a.y)*dir;if(d>=lo&&d<=a.rng)hit(f,dmg,a)}if(inBase)hitBase(base,dmg)}
 else if(tg)hit(tg,dmg,a);else hitBase(base,dmg);
 if(a.ab&&a.ab.chain&&tg){let c=tg,used=new Set([tg]);for(let i=0;i<a.ab.chain;i++){let n=null,nd=220;for(const f of foes){if(f.dead||used.has(f))continue;const q=Math.abs(f.y-c.y);if(q<nd){nd=q;n=f}}if(!n)break;used.add(n);hit(n,dmg*.4,a);c=n}}
 if(!B.sim)B.fx.push({k:a.rng>150?'shot':'slash',x:a.x,y:a.y,y2:tg?tg.y:by,t:0,d:.22,c:a.side?'#ff6a6a':'#9fe8ff'})}
function hitBase(b,d){b.hp-=d}
function spawnTick(dt){const s=B.s;
 s.w.forEach((w,i)=>{const st=B.wv[i];if(B.t<w[0])return;if(w[3]&&st.n>=w[3])return;st.next-=dt;if(st.next<=0){st.next=w[2]*(B.bossOut?.7:1);st.n++;B.e.push(mkEnemy(w[1],s.m))}});
 if(s.bs!=null&&!B.bossOut&&B.eb.hp<=B.eb.max*s.bt){B.bossOut=true;B.e.push(mkBoss(s.bs,s.m));if(!B.sim)B.call={t:'主が現れた！　'+BV()[s.bs].n,d:2}}}
function step(dt){if(!B||B.state!=='play')return;B.t+=dt;
 B.money=Math.min(wCap(B.w),B.money+wRate(B.w)*dt*(1+.35*B.u.filter(u=>!u.dead&&u.ab.gold).length));
 B.cn=Math.min(B.cnMax,B.cn+dt);for(const k in B.cd)B.cd[k]=Math.max(0,B.cd[k]-dt);
 spawnTick(dt);
 for(const a of B.u)act(a,dt);for(const a of B.e)act(a,dt);
 B.u=B.u.filter(a=>!a.dead);B.e=B.e.filter(a=>!a.dead);
 if(B.eb.hp<=0){B.state='win';B.eb.hp=0}else if(B.hb.hp<=0){B.state='lose';B.hb.hp=0}
 else if(B.t>600)B.state='lose';
 if(!B.sim){for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.d);for(const n of B.num)n.t+=dt;B.num=B.num.filter(n=>n.t<.8);if(B.call){B.call.d-=dt;if(B.call.d<=0)B.call=null}}}
// ===== 自動で遊ぶ（測るため。人に見える情報だけを使う）=====
function bot(dt){if(B.state!=='play')return;B.bt=(B.bt||0)-dt;if(B.bt>0)return;B.bt=.25;
 const fe=frontY(1),fu=frontY(0),gap=fe==null?9e9:(fu==null?BASE_Y:fu)-fe,danger=fe!=null&&fe>BASE_Y-420;
 if(B.cn>=B.cnMax&&(B.e.length>=5||danger||B.bossOut))cannon();
 const walls=B.u.filter(u=>U[u.k].c<=160).length;
 // はじめは財布を上げる（敵が近いときを除く）
 const alive=k=>B.u.filter(u=>u.k===k).length;
 if(B.w<3&&!danger&&gap>250){wallet();return}
 if(B.w<5&&!danger&&gap>400&&B.money>=wCost(B.w)){wallet();return}
 // 敵が近く、壁が少なければ壁
 if(fe!=null&&gap<350&&walls<4){for(const k of ['bokuto','fukai'])if(B.team.includes(k)&&canDep(k)&&alive(k)<4){deploy(k);return}}
 // 敵の性に強い仲間を優先して出す（高い順に、買えるまで待つ）
 const prs=new Set(B.e.map(e=>e.pr).filter(Boolean)),fl=B.e.some(e=>e.fly);
 const ord=B.team.filter(k=>U[k].c>160&&score(k)>0&&(alive(k)<3||danger)).sort((a,b)=>score(b)-score(a));
 for(const k of ord){if(B.cd[k]>0)continue;if(canDep(k)){deploy(k);return}if(U[k].c<=wCap(B.w)&&B.money>=U[k].c*.75)break}
 if(B.w<8&&B.money>=wCap(B.w)*.8)wallet()}
function score(k){const d=U[k];const base=d.atk*mulL(effL(k,B.O))/d.ai*(d.ar?1.6:1)/Math.sqrt(d.c);const E2=B.e.length?B.e:null;if(!E2)return base;let v=0;const st=d.st||[];
 for(const e of E2){if(e.fly&&d.rng<150&&!st.includes('hi'))continue;let m=1;if(e.pr&&st.includes(e.pr))m=3;else if(e.pr==='tetsu')m=(d.ab&&d.ab.crit)?d.ab.crit:.06;else if(e.pr==='rei')m=.5;v+=m*(e.boss?3:1)}return base*v/E2.length}
// 測るための編成：節の性に合わせる（smart）／合わせない（fixed）
function autoTeam(sid,mode){const s=ST[sid],O=owned(),ks=Object.keys(U).filter(k=>O[k]);const prs=[...new Set(s.w.map(w=>EV()[w[1]].pr).filter(Boolean))],fl=s.w.some(w=>EV()[w[1]].fly);
 const T=[];const add=k=>{if(k&&O[k]&&!T.includes(k)&&T.length<10)T.push(k)};
 add('bokuto');add('fukai');add('senri');
 if(mode!=='fixed'){for(const p of prs)ks.filter(k=>(U[k].st||[]).includes(p)).sort((a,b)=>U[a].c-U[b].c).slice(0,2).forEach(add);if(fl)ks.filter(k=>U[k].rng>=200).slice(0,2).forEach(add)}
 ks.sort((a,b)=>(U[b].atk*mulL(effL(b,O))/U[b].ai)-(U[a].atk*mulL(effL(a,O))/U[a].ai)).filter(k=>mode!=='fixed'||!(U[k].st||[]).length).forEach(add);return T}
function simRun(sid,team,o={}){battle(sid,team,{sim:1});const dt=1/30;while(B.state==='play'){bot(dt);step(dt)}return {win:B.state==='win',t:+B.t.toFixed(1),eb:+(B.eb.hp/B.eb.max).toFixed(2),hb:+(B.hb.hp/B.hb.max).toFixed(2),kills:B.kills,dep:B.log.dep,w:B.w,cn:B.log.cn}}

// ===== 絵 =====
const IMG={};function im(k){if(!IMG[k]){const i=new Image();i.src='art/'+k+'.webp';IMG[k]=i}return IMG[k]}
// ===== 画面 =====
let cv,cx,W=0,H=0,DPR=1,raf=0,last=0,drag=null;
function fit(){const r=cv.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR}
function draw(){if(!B)return;cx.setTransform(DPR,0,0,DPR,0,0);const sc=H/700;
 // カメラ：前線を追う（指で動かしたら少し止まる）
 const fu=frontY(0),fe=frontY(1);let want=LANE-700;const mid=fu!=null&&fe!=null?(fu+fe)/2:fe!=null?fe:fu!=null?fu:LANE;want=clamp(mid-420,0,LANE-700);if(B.camHold>0)B.camHold-=1/60;else B.cam+=(want-B.cam)*.04;
 const ty=y=>(y-B.cam)*sc,X=x=>W/2+x*sc;
 const bg=im('g'+B.s.a);cx.fillStyle='#0b0811';cx.fillRect(0,0,W,H);if(bg.complete&&bg.naturalWidth){const bh=LANE*sc,bw=bh*bg.naturalWidth/bg.naturalHeight;cx.globalAlpha=.55;cx.drawImage(bg,(W-bw)/2,ty(0),bw,bh);cx.globalAlpha=1}
 cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(W/2-130*sc,0,260*sc,H);
 // 陣
 const gate=(y,c,lab,b)=>{cx.fillStyle=c;cx.fillRect(W/2-120*sc,ty(y)-30*sc,240*sc,60*sc);cx.fillStyle='#fff';cx.font=`900 ${Math.round(18*sc+6)}px sans-serif`;cx.textAlign='center';cx.fillText(lab,W/2,ty(y)+7);const f=b.hp/b.max;cx.fillStyle='#000a';cx.fillRect(W/2-120*sc,ty(y)+34*sc,240*sc,8);cx.fillStyle=c;cx.fillRect(W/2-120*sc,ty(y)+34*sc,240*sc*f,8)};
 gate(EBASE_Y,'#7a1f2a','敵の陣 '+Math.ceil(B.eb.hp),B.eb);
 // カイ（自分の陣）
 const kai=im('h'+(B.cnFlash>0?4:0));if(kai.complete&&kai.naturalWidth){const z=120*sc;cx.drawImage(kai,W/2-z*.5,ty(BASE_Y)-z*1.05,z*kai.naturalWidth/kai.naturalHeight,z)}
 gate(BASE_Y,'#1f4a7a','カイの陣 '+Math.ceil(B.hb.hp),B.hb);
 // 付喪神と敵
 const L=[...B.e,...B.u].sort((a,b)=>a.y-b.y);const now=performance.now()/1000;
 for(const a of L){const img=im(a.im);const z=(a.boss?150:a.side?70:62)*sc;const hop=a.side===0&&a.stun<=0&&a.frz<=0?Math.abs(Math.sin(now*9+a.x))*8*sc:0;const y=ty(a.y)-hop,x=X(a.x);
  if(a.side===0){cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(x,ty(a.y)+z*.08,z*.32,z*.08,0,0,6.3);cx.fill()}
  cx.save();if(a.frz>0)cx.filter='hue-rotate(160deg) brightness(1.3)';if(a.shadow)cx.globalAlpha=.6;
  if(img.complete&&img.naturalWidth){const w=z*img.naturalWidth/img.naturalHeight;cx.drawImage(img,x-w/2,y-z*.9,w,z)}else{cx.fillStyle=a.side?'#f66':'#6cf';cx.fillRect(x-10,y-20,20,20)}
  cx.restore();
  if(a.side===0){// 付喪神の目（道具に魂が宿った）
   cx.fillStyle='#fff';cx.beginPath();cx.arc(x-6*sc,y-z*.5,4.5*sc,0,6.3);cx.arc(x+6*sc,y-z*.5,4.5*sc,0,6.3);cx.fill();cx.fillStyle='#111';cx.beginPath();cx.arc(x-6*sc,y-z*.5-1.5*sc,2.2*sc,0,6.3);cx.arc(x+6*sc,y-z*.5-1.5*sc,2.2*sc,0,6.3);cx.fill()}
  if(a.pr){cx.fillStyle=PRC[a.pr];cx.font=`900 ${Math.round(15*sc+5)}px sans-serif`;cx.textAlign='center';cx.fillText(PRN[a.pr]+(a.sh>0?'殻':''),x,y-z*.95)}
  if(a.fly&&!a.pr){cx.fillStyle=PRC.hi;cx.font=`900 ${Math.round(13*sc+5)}px sans-serif`;cx.textAlign='center';cx.fillText('空',x,y-z*.95)}
  const f=a.hp/a.max;if(f<1){cx.fillStyle='#000a';cx.fillRect(x-z*.35,y+4,z*.7,4);cx.fillStyle=a.side?'#ff5a5a':'#5aff8a';cx.fillRect(x-z*.35,y+4,z*.7*f,4)}}
 for(const f of B.fx){const p=f.t/f.d;if(f.k==='slash'||f.k==='shot'){cx.strokeStyle=f.c;cx.globalAlpha=1-p;cx.lineWidth=f.k==='shot'?3:5;cx.beginPath();cx.moveTo(X(f.x),ty(f.y)-20*sc);cx.lineTo(X(f.x*.3),ty(f.y2)-20*sc);cx.stroke();cx.globalAlpha=1}
  else if(f.k==='pop'){cx.strokeStyle=f.c;cx.globalAlpha=1-p;cx.lineWidth=3;cx.beginPath();cx.arc(X(f.x),ty(f.y)-20*sc,(10+40*p)*sc,0,6.3);cx.stroke();cx.globalAlpha=1}
  else if(f.k==='cn'){const yy=ty(BASE_Y-(LANE)*p);cx.fillStyle='rgba(255,216,90,'+(.5*(1-p))+')';cx.fillRect(0,yy-30,W,60);cx.fillStyle='rgba(255,255,255,'+(.3*(1-p))+')';cx.fillRect(0,0,W,H)}}
 for(const n of B.num){cx.globalAlpha=1-n.t/.8;cx.fillStyle=n.c;cx.font=`900 ${Math.round(12*sc+6)}px sans-serif`;cx.textAlign='center';cx.fillText(n.v,X(n.x),ty(n.y)-n.t*40);cx.globalAlpha=1}
 if(B.call){cx.fillStyle='rgba(0,0,0,.5)';cx.fillRect(0,H*.3-26,W,44);cx.fillStyle='#ffd85a';cx.font='900 20px sans-serif';cx.textAlign='center';cx.fillText(B.call.t,W/2,H*.3+4)}}
function hudB(){if(!B)return;const m=Math.floor(B.money);$('#gmoney').textContent=m+' / '+wCap(B.w);const c=wCost(B.w);const wb=$('#gwal');wb.innerHTML=`財布 Lv${B.w}<small>${c==null?'最大':'→ '+c}</small>`;wb.disabled=c==null||B.money<c;
 const cn=$('#gcn');cn.style.setProperty('--p',(B.cn/B.cnMax*100).toFixed(0)+'%');cn.disabled=B.cn<B.cnMax;cn.classList.toggle('ready',B.cn>=B.cnMax);
 document.querySelectorAll('#gunits [data-k]').forEach(b=>{const k=b.dataset.k,cd=B.cd[k];b.style.setProperty('--cd',(cd/U[k].cd*100).toFixed(0)+'%');b.classList.toggle('no',B.money<U[k].c||cd>0)})}
function loop(ts){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;if(!B)return;if(B.state==='play'&&!B.pause){step(dt);if(B.cnFlash>0)B.cnFlash-=dt}draw();hudB();if(B.state!=='play'&&!B.shown){B.shown=1;setTimeout(result,700)}}
// ===== 画面のつくり =====
function iconOf(k){const d=U[k];return 'art/'+(d.im||('i'+window.J[d.j].i))+'.webp'}
function pg(id){document.querySelectorAll('.gpg').forEach(p=>p.hidden=p.id!==id);top()}
function top(){kiTick();gSave();const s=mainS();$('#gki').textContent=G.ki+' / '+KIMAX();$('#ggy').textContent=s.gy||0;$('#gxp').textContent=G.xp;
 const r=G.ki>=KIMAX()?'':'　次の回復まで '+Math.max(0,Math.ceil((KIRATE-(Date.now()-G.kt))/1000))+'秒';$('#gkit').textContent=r}
function mapPg(){pg('gmap');const A=window.A;let h='';const open=sid=>sid===0||!!G.clr[ST[sid-1].id];
 for(let a=0;a<12;a++){const L=ST.filter(s=>s.a===a);if(!open(ST.indexOf(L[0])))break;h+=`<h3>${A[a].n}</h3><div class="gst">`;
  for(const s of L){const i=ST.indexOf(s),op=open(i),c=G.clr[s.id]||0;const prs=[...new Set(s.w.map(w=>EV()[w[1]].pr).filter(Boolean))];const fl=s.w.some(w=>EV()[w[1]].fly);
   h+=`<button data-s="${i}" ${op?'':'disabled'}><b>${s.id}　${s.n}</b><span>${prs.map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join('')}${fl?`<i style="color:${PRC.hi}">空</i>`:''}${s.bs!=null?'<i style="color:#ffd85a">主</i>':''}</span><em>気力${s.ki}　${c?'★'.repeat(c)+'☆'.repeat(3-c):'はじめて：福玉'+firstGy(s)}</em></button>`}
  h+='</div>'}
 $('#gmapL').innerHTML=h;document.querySelectorAll('#gmapL [data-s]').forEach(b=>b.onclick=()=>prep(+b.dataset.s))}
const firstGy=s=>10+5*s.a+(s.bs!=null?20:0);
function prep(sid){const s=ST[sid];pg('gprep');const prs=[...new Set(s.w.map(w=>EV()[w[1]].pr).filter(Boolean))],fl=s.w.some(w=>EV()[w[1]].fly);
 const tips=prs.map(p=>{const good=Object.keys(U).filter(k=>(U[k].st||[]).includes(p)).map(k=>U[k].n);return `<p><b style="color:${PRC[p]}">${PRN[p]}</b>　${PRT[p]}　<small>強い仲間：${good.join('・')}</small></p>`}).join('')+(fl?`<p><b style="color:${PRC.hi}">空</b>　空を飛ぶ敵には、近くを斬る仲間は届かない。遠くから打つ仲間か、飛に強い仲間で</p>`:'');
 $('#gprepT').innerHTML=`<h2>${s.id}　${s.n}</h2><p class="gsub">${window.A[s.a].n}　敵の強さ ${Math.round(s.m*100)}%　気力 ${s.ki}</p><div class="gene">${[...new Set(s.w.map(w=>w[1]))].map(i=>`<span><img src="art/e${i}.webp">${EV()[i].n}</span>`).join('')}${s.bs!=null?`<span><img src="art/b${s.bs}.webp">${BV()[s.bs].n}</span>`:''}</div>${tips||'<p>性のない敵。基本の戦い方を覚えよう</p>'}`;
 teamView('#gprepU');$('#ggo').onclick=()=>go(sid);$('#gedit').onclick=()=>teamPg(()=>prep(sid))}
const PRT={tetsu:'強い仲間でないと、ほとんど効かない（会心なら通る）',rei:'強い仲間でないと、半分しか効かない',hi:'空を飛ぶ。近くを斬る仲間は届かない',so:'倒しても一度よみがえる。強い仲間で倒すと、よみがえらない',ko:'殻があり、はじめの3回は効きにくい'};
function teamView(sel){const O=owned();$(sel).innerHTML=G.team.map(k=>`<span class="gu"><img src="${iconOf(k)}"><b>${U[k].n}</b><small>Lv${effL(k,O)}　${U[k].c}</small></span>`).join('')+(G.team.length<10?`<span class="gu empty">あき ${10-G.team.length}</span>`:'')}
function teamPg(back){pg('gteam');const O=owned();const ks=Object.keys(U).filter(k=>O[k]);
 const r=()=>{$('#gteamL').innerHTML=ks.map(k=>{const d=U[k],on=G.team.includes(k);return `<button data-k="${k}" class="${on?'on':''}"><img src="${iconOf(k)}"><b>${d.n}</b><small>Lv${effL(k,O)}　費用${d.c}　${d.st?d.st.map(p=>`<i style="color:${PRC[p]}">${PRN[p]}</i>`).join(''):''}</small><em>${d.r}</em></button>`}).join('');
  $('#gteamN').textContent=G.team.length+' / 10';document.querySelectorAll('#gteamL [data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=G.team.indexOf(k);if(i>=0)G.team.splice(i,1);else if(G.team.length<10)G.team.push(k);gSave();r()})};
 r();$('#gteamB').onclick=()=>(back||homePg)();
 $('#gteamMiss').innerHTML=`まだいない仲間：${Object.keys(U).filter(k=>!O[k]).map(k=>U[k].n).join('・')||'なし'}<br><small>神器は、本編の福引や主から手に入る</small>`}
function upPg(){pg('gup');const O=owned();const ks=Object.keys(U).filter(k=>O[k]);
 const r=()=>{top();$('#gupL').innerHTML=ks.map(k=>{const L=lvOf(k),c=upCost(L),b=bonusOf(k,O);return `<button data-k="${k}" ${L>=MAXL||G.xp<c?'disabled':''}><img src="${iconOf(k)}"><b>${U[k].n}</b><small>Lv${L}${b?`＋${b}（覚醒と重ね）`:''}</small><em>${L>=MAXL?'最大':'経験 '+c+' で上げる'}</em></button>`}).join('');
  document.querySelectorAll('#gupL [data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,L=lvOf(k),c=upCost(L);if(G.xp<c||L>=MAXL)return;G.xp-=c;G.lv[k]=L+1;gSave();r()})};r()}
function homePg(){pg('ghome');mapPg();pg('ghome');teamView('#ghomeU')}
// 戦いを始める
function go(sid){kiTick();const s=ST[sid];if(G.ki<s.ki){alert('気力が足りない（'+G.ki+' / '+s.ki+'）。1分に1ずつ回復する');return}if(!G.team.length){alert('仲間を編成しよう');return}
 G.ki-=s.ki;if(G.ki<KIMAX()&&G.ki+s.ki>=KIMAX())G.kt=Date.now();gSave();battle(sid,G.team);pg('gbt');fit();
 $('#gunits').innerHTML=B.team.map(k=>`<button data-k="${k}"><img src="${iconOf(k)}"><b>${U[k].c}</b></button>`).join('');
 document.querySelectorAll('#gunits [data-k]').forEach(b=>b.onclick=()=>deploy(b.dataset.k));
 $('#gwal').onclick=()=>wallet();$('#gcn').onclick=()=>{if(cannon())B.cnFlash=.8};$('#gquit').onclick=()=>{if(confirm('退却する？（気力はもどらない）')){B.state='lose';}};
 last=0;if(!raf)raf=requestAnimationFrame(loop)}
function result(){const s=B.s,win=B.state==='win';let h='';
 if(win){const was=G.clr[s.id]||0,n=1+(B.hb.hp>=B.hb.max*.5?1:0)+(B.t<=120?1:0);G.clr[s.id]=Math.max(was,n);const xp=Math.round(80*s.m*(was?1:2));G.xp+=xp;let gy=0;if(!was){gy=firstGy(s);if(!addFuku(gy))gy=0}gSave();
  h=`<h2>勝った！</h2><p>${'★'.repeat(n)}${'☆'.repeat(3-n)}　${Math.round(B.t)}秒</p><p>経験 +${xp}${gy?`　福玉 +${gy}（本編の福引で使える）`:''}</p><p class="gsub">★2 陣の体力を半分以上残す　★3 2分以内</p>`}
 else{const prs=[...new Set(s.w.map(w=>EV()[w[1]].pr).filter(Boolean))],miss=prs.filter(p=>!B.team.some(k=>(U[k].st||[]).includes(p)));
  h=`<h2>負けた…</h2><p>敵の陣 残り ${Math.round(B.eb.hp/B.eb.max*100)}%</p>`+(miss.length?`<p>${miss.map(p=>`<b style="color:${PRC[p]}">${PRN[p]}</b>`).join('・')} に強い仲間が編成にいない。<br><small>${miss.map(p=>Object.keys(U).filter(k=>(U[k].st||[]).includes(p)).map(k=>U[k].n).join('・')).join(' ／ ')}</small></p>`:'<p>仲間のレベルを上げるか、出す順番と財布の使い方を変えてみよう</p>')}
 $('#gresT').innerHTML=h;pg('gres');$('#gresB').onclick=()=>{B=null;homePg()}}
// ===== 始める =====
function init(){gLoad();kiTick();cv=$('#gcv');cx=cv.getContext('2d');addEventListener('resize',()=>{if(B)fit()});
 cv.addEventListener('pointerdown',e=>{drag={y:e.clientY,c:B?B.cam:0}});addEventListener('pointermove',e=>{if(drag&&B){B.cam=clamp(drag.c-(e.clientY-drag.y)/(H/700),0,LANE-700);B.camHold=2.5}});addEventListener('pointerup',()=>drag=null);
 $('#gtoUp').onclick=upPg;$('#gtoTeam').onclick=()=>teamPg(homePg);$('#gupB').onclick=homePg;$('#gback').onclick=()=>{location.href='index.html'};
 homePg();setInterval(()=>{if(!B)top()},1000)}
window.GS={autoTeam,U,ST,battle,step,deploy,wallet,cannon,bot,simRun,owned,effL,get B(){return B},get G(){return G},set G(v){G=v},gLoad,gSave,mulL,upCost,lvOf};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
