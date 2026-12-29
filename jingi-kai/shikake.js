/* 奇譚の「しかけ」：1枚の奇譚に1つ、その地図だけの決まりを戦場に置く。
   gassen.js が道具（X）を渡し、戦いの中から init・tick・die・dep・cn・draw を呼ぶ。計算は画面なしでも動く（測る道具と同じもの）。
   しかけを足すときは SK に1つ書き、kitan.js の地図に gm:{k:'名前',…} と書くだけ。
   見せ方の決まり：①戦場に物が見える ②来る前に予告が出る ③遊び手が防ぐ・利用する方法がある
   わざ（親玉だけ、WZ）：2.4秒前に予告。奥義・凍らせる・笑わせる・ふっとばすで止められ、止めると少しの間よく効く */
'use strict';
(function(){
let X=null;const SK={},WZ={};
const B=()=>X.B(),R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v;
const len=()=>X.BY()-X.EY,at=f=>X.BY()-len()*f;// 0＝カイの陣、1＝敵の陣
const say=(t,d)=>{const b=B();if(!b.sim)b.call={t,d:d||1.8}};
const num=(x,y,v,c)=>{const b=B();if(!b.sim)b.num.push({x,y,v,t:-.5,c:c||'#ffd85a'})};
const fx=o=>{const b=B();if(!b.sim)b.fx.push(o)};
const U=()=>B().u.filter(u=>!u.dead),E=()=>B().e.filter(e=>!e.dead);
const small=e=>!e.mid&&!e.boss;
const spawn=(i,q)=>{const e=X.mkEnemy(i,B().s.m,q);B().e.push(e);return e};
const hurt=(a,f)=>{a.hp-=a.max*f;a.fl=.3;if(a.hp<=0){if(a.guts){a.guts=0;a.hp=1}else X.die(a,null)}};
const pay=(n,x,y)=>{const b=B();b.money=Math.min(X.cap()*1.5,b.money+n);num(x,y-30,'お金＋'+Math.round(n));X.snd('coin')};
const price=u=>u.d?u.d.c:0,light=u=>price(u)<300&&!u.nokb;
// 交互に来るもの（潮・昼夜など）：T秒ごとに入れ替わる
const turn=(g,dt)=>{g.t+=dt;g.left=g.T-g.t;if(g.t>=g.T){g.t=0;g.left=g.T;g.ph=(g.ph+1)%(g.n||2);return true}return false};
// くり返し来るもの（風・雷など）：per秒ごと、warn秒前から予告
const every=(g,dt)=>{g.t+=dt;g.left=g.per-g.t;g.warn=g.left<=g.wn;if(g.t>=g.per){g.t=0;g.left=g.per;g.warn=false;g.c=(g.c||0)+1;return true}return false};

// 1 泣く子：そばに行くと泣きやんで、お礼のお金。泣いている間、敵の攻撃が上がる
SK.naku={kj:'泣',c:'#8fd8ff',n:'泣いている子',t:'仲間がそばに行くと泣きやんで、お礼のお金をくれる。泣いている間は、敵の攻撃が1.7倍',
 init(g){g.kid=(g.at||[.5]).map((f,i)=>({y:at(f),x:i%2?110:-110,cry:1,p:0,w:0}))},
 tick(g,dt){let n=0;const us=U();for(const k of g.kid){if(!k.cry){if(g.re){k.w-=dt;if(k.w<=0){k.cry=1;k.p=0;num(k.x,k.y,'えーん','#8fd8ff')}}continue}n++;if(us.some(u=>Math.abs(u.y-k.y)<80)){k.p+=dt/1.4;if(k.p>=1){k.cry=0;k.w=g.re||0;pay(180+20*B().s.lv/5,k.x,k.y);say('泣きやんだ！ お礼をもらった',1.4)}}}
  g.nc=n;B().ga=n?1.7:1;if(g.amb&&n){g.t+=dt;if(g.t>g.amb){g.t=0;const e=spawn(22,{m:.7,hard:1});e.y=X.USP()-330;num(e.x,e.y,'聞こえた…','#b9a8ff')}}},
 bar:g=>g.nc?{t:`泣いている子 あと${g.nc}人（敵の攻撃1.7倍）`,p:null,bad:1}:{t:g.re?'しずかになった。そのうち、また泣く':'みんな泣きやんだ',p:null},
 draw(g,c,q){for(const k of g.kid){const x=q.X(k.x,k.y),y=q.ty(k.y,k.x),s=q.sc,w=Math.sin(q.now*(k.cry?9:2)+k.x)*(k.cry?2:3)*s;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+4*s,20*s,5*s,0,0,6.3);c.fill();c.fillStyle=k.cry?'#e8f4ff':'#fff6d8';c.beginPath();c.arc(x,y-26*s+w,20*s,Math.PI,0);for(let i=0;i<4;i++)c.quadraticCurveTo(x+(15-10*i)*s,y+(i%2?-2:6)*s+w,x+(10-10*i)*s,y-2*s+w);c.closePath();c.fill();
  c.strokeStyle='#23304a';c.lineWidth=2.4*s;c.lineCap='round';if(k.cry){for(const d of [-1,1]){c.beginPath();c.moveTo(x+d*11*s,y-32*s+w);c.lineTo(x+d*5*s,y-28*s+w);c.lineTo(x+d*11*s,y-25*s+w);c.stroke()}c.fillStyle='#23304a';c.beginPath();c.ellipse(x,y-17*s+w,5*s,4*s,0,0,6.3);c.fill();c.fillStyle='#5cc4ff';for(const d of [-1,1]){const p=(q.now*1.6+(d>0?.5:0))%1;c.beginPath();c.arc(x+d*(11+14*p)*s,y+(-26+26*p*p-8*p)*s,(4-2*p)*s,0,6.3);c.fill()}
   if(k.p>0){c.strokeStyle='#ffd85a';c.lineWidth=4*s;c.beginPath();c.arc(x,y-24*s,27*s,-1.57,-1.57+6.28*k.p);c.stroke()}q.txt('えーん',x,y-54*s+w,'#bfe6ff',12)}
  else{for(const d of [-1,1]){c.beginPath();c.arc(x+d*8*s,y-28*s+w,4*s,Math.PI*1.1,Math.PI*1.9);c.stroke()}c.beginPath();c.arc(x,y-20*s+w,5*s,.2,Math.PI-.2);c.stroke()}}},
 avoid:()=>false,rush:g=>g.nc>0};

// 2 くず鉄：鉄の敵が倒れると落ちる。先に拾えばお金、鉄の敵が踏むと強くなる
SK.kuzu={kj:'鉄',c:'#d3dbe4',n:'くず鉄',t:'鉄の敵が倒れると、くず鉄が落ちる。仲間が先に踏めばお金、鉄の敵が踏むと大きく強くなる',
 init(g){g.it=[];for(let i=0;i<(g.n0||0);i++)g.it.push({y:at(.22+.5*i/Math.max(1,g.n0-1)),x:(i%3-1)*90});g.t=0},
 add(g,y,x){if(g.it.length<14)g.it.push({y:cl(y,X.ESP+40,X.USP()-60),x:cl(x,-140,140)})},
 die(g,a){if(a.side===1&&a.pr==='tetsu'&&!a.mid)SK.kuzu.add(g,a.y,a.x)},
 tick(g,dt){if(g.ev){g.t+=dt;if(g.t>g.ev){g.t=0;SK.kuzu.add(g,at(.35+.3*R()),(R()-.5)*220)}}const us=U(),es=E();g.it=g.it.filter(i=>{const u=us.find(u=>Math.abs(u.y-i.y)<34);if(u){pay((30+2.2*B().s.lv)*(g.pv||1),i.x,i.y);return false}const e=es.find(e=>e.pr==='tetsu'&&Math.abs(e.y-i.y)<30&&(e.sc||0)<5);if(e){SK.kuzu.eat(e);return false}return true})},
 eat(e){e.sc=(e.sc||0)+1;const h=e.mid?.05:.35;e.max*=1+h;e.hp=Math.min(e.max,e.hp+e.max*h);e.atk*=e.mid?1.06:1.22;e.bigz=(e.bigz||1)*(e.mid?1.02:1.1);num(e.x,e.y,'強くなった！','#ff8a8a')},
 bar:g=>({t:`くず鉄 ${g.it.length}こ　先に踏んで、お金にしよう`,p:null}),
 draw(g,c,q){for(const i of g.it){const x=q.X(i.x,i.y),y=q.ty(i.y,i.x),s=q.sc;c.fillStyle='rgba(255,216,90,'+(.18+.1*Math.sin(q.now*4+i.x))+')';c.beginPath();c.arc(x,y-8*s,22*s,0,6.3);c.fill();c.fillStyle='#8a8f98';c.strokeStyle='#22262c';c.lineWidth=2*s;for(const [dx,dy,r] of [[-9,-3,9],[8,-2,8],[0,-13,9]]){c.beginPath();for(let k=0;k<8;k++){const a=k*.785+dx,rr=r*(k%2?1:.72)*s;c.lineTo(x+dx*s+Math.cos(a)*rr,y+dy*s+Math.sin(a)*rr)}c.closePath();c.fill();c.stroke();c.fillStyle='#22262c';c.beginPath();c.arc(x+dx*s,y+dy*s,r*.28*s,0,6.3);c.fill();c.fillStyle=dx?'#b07a4a':'#8a8f98'}}},
 avoid:()=>false};

// 3 大風：安くて軽い仲間は飛ばされる。重い仲間のうしろなら平気。alt＝向かい風と追い風がかわりばんこ
SK.kaze={kj:'風',c:'#9fffd8',n:'大風',t:'費用300より安い、軽い仲間は飛ばされる。重い仲間のすぐうしろにいれば平気',
 init(g){g.per=g.per||12;g.wn=2.6;g.t=2;g.back=0},
 safe(u,us){return !light(u)||us.some(h=>!light(h)&&h!==u&&u.y-h.y>-20&&u.y-h.y<150)},
 blow(g,p){const us=U();let n=0;for(const u of us)if(!SK.kaze.safe(u,us)){u.y=Math.min(X.USP()+10,u.y+p);u.stun=Math.max(u.stun,.7);n++}if(n)num(0,at(.3),'ひゅーん！','#9fffd8')},
 tick(g,dt){g.back=!!(g.alt&&(g.c||0)%2===1);if(every(g,dt)){g.gust=.9;if(g.back){const f=X.front(1);for(const u of U())u.y=Math.max(f==null?X.ESP:f+50,u.y-230);say('追い風だ！ 進め！',1.2)}else{SK.kaze.blow(g,g.p||200);say('大風！',1)}X.snd('roar')}if(g.gust>0)g.gust-=dt},
 bar:g=>({t:g.back?'追い風まで（仲間が前へ進む）':'大風まで（軽い仲間が飛ばされる）',p:g.left/g.per,s:Math.ceil(g.left),bad:!g.back&&g.warn}),
 draw(g,c,q){if(g.gust>0||g.warn){const k=g.gust>0?1:.25,dir=g.back?-1:1;c.strokeStyle='rgba(200,255,235,'+.75*k+')';c.lineWidth=3*q.sc;for(let i=0;i<16;i++){const p=((q.now*(g.gust>0?2.4:.7)+i*.137)%1),y=q.gy-((i*61)%100)/100*150*q.sc,x=(dir>0?1-p:p)*q.W;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-34*q.sc*dir,y+12*q.sc,x-76*q.sc*dir,y-4*q.sc);c.stroke();c.fillStyle=i%2?'#7fbf5a':'#d8743a';c.beginPath();c.ellipse(x,y+18*q.sc,6*q.sc*k,3*q.sc*k,q.now*5+i,0,6.3);c.fill()}}
  if(g.warn&&!g.back){const us=U();for(const u of us)if(!SK.kaze.safe(u,us))q.txt('ふわっ',q.X(u.x,u.y),q.ty(u.y,u.x)-84*q.sc,'#9fffd8',12)}},
 avoid:(g,k,d)=>!g.back&&d.c<300&&g.left<4&&!X.wall(k)};

// 4 温泉：つかると、敵も味方も傷が治る。長湯（nobo秒）すると、のぼせてふらふら
SK.yu={kj:'湯',c:'#ffb0b0',n:'温泉',t:'つかっている間、敵も味方も傷が治る。場所をとったほうが勝ち',
 init(g){g.z=(g.at||[.5]).map(f=>({y:at(f),h:g.h||85}))},
 inn:(g,a)=>g.z.find(z=>Math.abs(a.y-z.y)<z.h),
 tick(g,dt){let a0=0,b0=0;for(const a of [...U(),...E()]){const z=SK.yu.inn(g,a);if(!z){if(a.yt>0)a.yt-=dt*2;continue}a.side?b0++:a0++;a.hp=Math.min(a.max,a.hp+a.max*(a.side?a.mid?.035:.055:.08)*dt);if(g.nobo){a.yt=(a.yt||0)+dt;if(a.yt>g.nobo&&!a.boss){a.yt=0;a.stun=Math.max(a.stun,2.2);num(a.x,a.y,'のぼせた〜','#ff9a9a')}}}g.a0=a0;g.b0=b0},
 bar:g=>({t:`温泉　仲間${g.a0||0}・敵${g.b0||0}　${(g.b0||0)>(g.a0||0)?'敵を追い出せ！':'この場所を守れ！'}`,p:null,bad:(g.b0||0)>(g.a0||0)}),
 draw(g,c,q){for(const z of g.z){const y=q.ty(z.y,40),h=13*q.sc,w=z.h*q.sy,x=q.X(0,z.y);c.fillStyle='#6b5a4a';c.beginPath();c.ellipse(x,y,w+12*q.sc,h+10*q.sc,0,0,6.3);c.fill();c.fillStyle='#8a7763';for(let i=0;i<18;i++){const a=i/18*6.28;c.beginPath();c.arc(x+Math.cos(a)*(w+5*q.sc),y+Math.sin(a)*(h+4*q.sc),(5+2*(i%3))*q.sc,0,6.3);c.fill()}c.fillStyle='#4fb8b0';c.beginPath();c.ellipse(x,y,w-6*q.sc,h-6*q.sc,0,0,6.3);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2*q.sc;for(let i=0;i<3;i++){const p=(q.now*.3+i/3)%1;c.beginPath();c.ellipse(x,y,w*p*.9,h*p*.9,0,0,6.3);c.stroke()}}},
 over(g,c,q){for(const z of g.z)for(let i=0;i<7;i++){const p=(q.now*.35+i*.21)%1;c.fillStyle='rgba(255,255,255,'+.22*(1-p)+')';c.beginPath();c.arc(q.X(0,z.y)+(((i*47)%30)/10-1.4)*.7*z.h*q.sy,q.ty(z.y)-p*110*q.sc,(16+22*p)*q.sc,0,6.3);c.fill()}},
 avoid:()=>false};

// 5 屋台：だれもいなければ取れる。取ると、お金が速くたまる。敵に取られると、敵が早く来る
SK.yatai={wc:g=>g.me+g.en>=2,kj:'店',c:'#ffd85a',n:'屋台',t:'敵がいないときに仲間がそばへ行くと、屋台を取れる。取った屋台の数だけ、お金が速くたまる。敵に取られると、敵が次々に来る',
 init(g){g.st=(g.at||[.35,.65]).map((f,i)=>({y:at(f),x:i%2?125:-125,o:0,p:0,n:['わたあめ','りんごあめ','お面','金魚'][i%4]}))},
 tick(g,dt){const us=U(),es=E(),b=B();let me=0,en=0;for(const s of g.st){const a=us.some(u=>Math.abs(u.y-s.y)<70),e=es.some(u=>Math.abs(u.y-s.y)<70);if(a&&!e&&s.o!==1){s.p+=dt;if(s.p>.9){s.o=1;s.p=0;num(s.x,s.y,s.n+'屋を取った！');X.snd('coin')}}else if(e&&!a&&s.o!==-1){s.p-=dt;if(s.p<-1.4){s.o=-1;s.p=0;num(s.x,s.y,'取られた…','#ff8a8a')}}else s.p*=.95;if(s.o===1)me++;if(s.o===-1)en++}
  g.me=me;g.en=en;if(b.money<X.cap())b.money=Math.min(X.cap(),b.money+me*(g.inc||22)*(g.x3>0?3:1)*dt);if(g.x3>0)g.x3-=dt;if(en)for(const w of b.wv)w.next-=dt*.22*en},
 bar:g=>({t:`屋台　仲間${g.me||0}（お金が速い）・敵${g.en||0}（敵が早く来る）`,p:null,bad:(g.en||0)>(g.me||0)}),
 draw(g,c,q){for(const s of g.st){const x=q.X(s.x,s.y),y=q.ty(s.y,s.x),z=q.sc,col=s.o===1?'#3a8fff':s.o===-1?'#e0403a':'#8a8094';c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+6*z,40*z,9*z,0,0,6.3);c.fill();c.fillStyle='#7a5230';c.fillRect(x-34*z,y-26*z,68*z,30*z);c.fillStyle='#5a3a20';c.fillRect(x-34*z,y-62*z,5*z,40*z);c.fillRect(x+29*z,y-62*z,5*z,40*z);for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff':col;c.beginPath();c.moveTo(x+(-42+14*i)*z,y-76*z);c.lineTo(x+(-28+14*i)*z,y-76*z);c.lineTo(x+(-28+14*i)*z,y-56*z);c.arc(x+(-35+14*i)*z,y-56*z,7*z,0,Math.PI);c.closePath();c.fill()}const lt=.7+.3*Math.sin(q.now*5+s.y);for(const d of [-1,1]){c.fillStyle=`rgba(255,${s.o===-1?90:170},60,${lt})`;c.beginPath();c.ellipse(x+d*40*z,y-44*z,7*z,10*z,0,0,6.3);c.fill()}q.txt(s.n,x,y-6*z,'#fff',10);if(Math.abs(s.p)>.05){c.fillStyle='#000a';c.fillRect(x-30*z,y+10*z,60*z,6*z);c.fillStyle=s.p>0?'#7ad0ff':'#ff6a6a';c.fillRect(x-30*z,y+10*z,60*z*Math.min(1,Math.abs(s.p)/(s.p>0?.9:1.4)),6*z)}}},
 avoid:()=>false,rush:g=>g.st.some(s=>s.o!==1)};

// 6 潮：引き潮は仲間が速く、満ち潮は敵が速い。引き潮の間だけ、海の底の宝が見える
SK.shio={kj:'潮',c:'#5cc4ff',n:'潮の満ち引き',t:'引き潮の間は仲間が速く進む。満ち潮になると押しもどされ、敵が速くなる。引き潮で攻めて、満ち潮は守ろう',
 init(g){g.T=g.T||14;g.t=0;g.ph=0;g.left=g.T;g.it=[]},
 tick(g,dt){if(turn(g,dt)){say(g.ph?'満ち潮だ！ 守れ！':'引き潮だ！ 攻めろ！',1.6);X.snd('roar');if(g.ph===0&&g.trez||g.ph===1)g.it=[];}if(g.trez&&g.ph===0&&!g.it.length&&g.t<.1)for(const f of [.38,.52,.66])g.it.push({y:at(f),x:(R()-.5)*220});
  const b=B(),hi=g.ph===1;b.spU=hi?.45:1.55;b.spE=hi?1.45:.6;for(const a of [...b.u,...b.e])if(!a.dead&&!a.nokb&&a.stun<=0)a.y=cl(a.y+(hi?13:-10)*dt*(a.side?.5:1),X.ESP-10,X.USP()+10);for(const e of b.e)if(e.kai){e.gmd=hi?.12:1.5;e.kl=hi?'殻をとじた':'殻がひらいた！'}
  if(g.it.length)g.it=g.it.filter(i=>{const u=b.u.find(u=>!u.dead&&Math.abs(u.y-i.y)<34);if(u){pay(110+3*b.s.lv,i.x,i.y);return false}return true})},
 bar:g=>({t:g.ph?'満ち潮（敵が速い）　引くまで':'引き潮（仲間が速い）　満ちるまで',p:g.left/g.T,s:Math.ceil(g.left),bad:g.ph===1}),
 draw(g,c,q){const hi=g.ph===1,k=hi?1:.35;c.fillStyle=hi?'rgba(40,140,230,.30)':'rgba(214,186,120,.20)';c.fillRect(0,q.gy-(hi?42:8)*q.sc,q.W,q.H);c.strokeStyle='rgba(190,235,255,'+(.28+.3*k)+')';c.lineWidth=3*q.sc;for(let i=0;i<4;i++){const y=q.gy-(hi?42:8)*q.sc+i*15*q.sc;c.beginPath();for(let x=0;x<=q.W;x+=12)c.lineTo(x,y+Math.sin((x+(hi?1:-1)*q.now*60)*.06+i*2)*4*q.sc);c.stroke()}for(const i of g.it){const x=q.X(i.x,i.y),y=q.ty(i.y,i.x),s=q.sc;c.fillStyle='rgba(255,230,120,'+(.3+.2*Math.sin(q.now*5))+')';c.beginPath();c.arc(x,y-10*s,24*s,0,6.3);c.fill();c.fillStyle='#a8642a';c.fillRect(x-16*s,y-18*s,32*s,18*s);c.fillStyle='#d8983a';c.beginPath();c.arc(x,y-18*s,16*s,Math.PI,0);c.fill();c.fillStyle='#ffe680';c.fillRect(x-4*s,y-20*s,8*s,9*s)}},
 avoid:(g,k,d)=>!X.wall(k)&&(g.ph===1?g.left>3:g.left<2.5)};

// 7 うつる笑い：仲間が4体より固まると、笑いがうつって動けない。敵も固まると笑う
SK.warai={kj:'笑',c:'#ffb0f0',n:'うつる笑い',t:'仲間がぎゅっと固まりすぎると、笑いがうつってしばらく動けない。敵も固まると笑いだす。数より、強い仲間を少しずつ',
 init(g){g.nc=g.nc||4;g.c=[0,0];g.cd=[0,0];g.mx=[0,0]},
 clump(L){L=L.slice().sort((a,b)=>a.y-b.y);let best=[],j=0;for(let i=0;i<L.length;i++){while(L[i].y-L[j].y>95)j++;if(i-j+1>best.length)best=L.slice(j,i+1)}return best},
 tick(g,dt){for(const z of [0,1]){if(g.cd[z]>0){g.cd[z]-=dt;continue}const Q=SK.warai.clump((z?E():U()).filter(a=>!a.boss&&!a.lz&&!a.bone&&!a.shadow)),n=z?g.nc+2:g.nc+1;g.mx[z]=Q.length;if(Q.length>=n){g.c[z]+=dt;for(const a of Q)a.kus=.3;if(g.c[z]>1.6){g.c[z]=0;g.cd[z]=z?5:g.cdn||5;for(const a of Q){a.stun=Math.max(a.stun,z?2.6:g.st||2.2);num(a.x,a.y,['あはは','ひひひ','ぷぷっ','わはは'][Math.floor(R()*4)],'#ffb0f0')}if(!z)say('笑いがうつった！',1.2)}}else g.c[z]=Math.max(0,g.c[z]-dt)}for(const a of [...U(),...E()])if(a.kus>0)a.kus-=dt},
 bar:g=>g.cd[0]>0?{t:'笑いつかれた。しばらくは平気',p:g.cd[0]/(g.cdn||5),s:Math.ceil(g.cd[0])}:{t:`くっついた仲間 ${Math.min(g.mx[0]||0,g.nc+1)}体（${g.nc+1}体になると、笑って動けない）`,p:Math.min(1,(g.mx[0]||0)/(g.nc+1)),bad:(g.mx[0]||0)>=g.nc},
 draw(g,c,q){for(const a of [...U(),...E()])if(a.kus>0)q.txt('くすくす',q.X(a.x,a.y),q.ty(a.y,a.x)-82*q.sc,'#ffd0f6',10)},
 avoid:(g,k)=>(g.mx[0]||0)>=g.nc-(X.wall(k)?0:1)&&g.cd[0]<=0};

// 8 鏡写し：鏡が光ったとき、いちばん前にいる仲間が写されて、敵になって出てくる
SK.kagami={kj:'鏡',c:'#dfe8ff',n:'鏡写し',t:'鏡が光ったとき、いちばん前にいる仲間が写されて、敵になる。光る前に、弱い仲間を前に出しておこう',
 init(g){g.per=g.per||15;g.wn=4;g.t=3;g.two=g.two||1},
 pick(g){return U().filter(u=>!u.bone&&!u.shadow).sort((a,b)=>a.y-b.y).slice(0,g.two)},
 copy(u,g){const b=B(),e=X.clone(u,{side:1,mirr:1,n:'鏡の'+u.n,hp:u.max*(g.pw||1),max:u.max*(g.pw||1),kbn:0,fl:0,stun:.5,frz:0,slow:0,psn:0,weak:0,guts:0,pr:'',sh:0,rv:0,fly:false,st:[],hold:0,gma:1,ate:0,at:.4,ab:{},x:-u.x});for(const q of ['frz','kn','slow','wave','far'])if(u.ab&&u.ab[q])e.ab[q]=u.ab[q];const f=X.front(1);e.y=g.back?Math.min(X.USP()-60,u.y+170):cl(f==null?u.y-200:Math.min(f,u.y-120),X.ESP,X.USP());b.e.push(e);fx({k:'pop',x:e.x,y:e.y,t:0,d:.5,c:'#fff'});return e},
 tick(g,dt){g.mk=null;if(every(g,dt)){const L=SK.kagami.pick(g);for(const u of L)SK.kagami.copy(u,g);if(L.length)say('鏡の「'+L[0].n+'」が出てきた！',1.6);g.fl=.5;X.snd('roar')}else if(g.warn)g.mk=SK.kagami.pick(g);if(g.fl>0)g.fl-=dt},
 bar:g=>({t:g.warn?'写される！ 前にいるのはだれ？':'鏡が光るまで',p:g.left/g.per,s:Math.ceil(g.left),bad:g.warn}),
 draw(g,c,q){const w=62*q.sc,x=q.X(0,at(.5)),y=q.ty(at(.5))-66*q.sc;c.strokeStyle='rgba(200,215,255,.55)';c.lineWidth=9*q.sc;c.fillStyle='rgba(170,190,255,'+(g.warn?.22+.14*Math.sin(q.now*14):.08)+')';c.beginPath();c.ellipse(x,y,w*.72,w,0,0,6.3);c.fill();c.stroke();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=4*q.sc;c.beginPath();c.moveTo(x-w*.5,y+w*.2);c.lineTo(x-w*.1,y-w*.3);c.moveTo(x-w*.3,y+w*.3);c.lineTo(x+w*.05,y-w*.15);c.stroke();if(g.fl>0){c.fillStyle='rgba(255,255,255,'+g.fl+')';c.fillRect(0,0,q.W,q.H)}},
 over(g,c,q){if(g.mk)for(const u of g.mk){const x=q.X(u.x,u.y),y=q.ty(u.y,u.x)-34*q.sc,r=(44+5*Math.sin(q.now*10))*q.sc;c.strokeStyle='#fff';c.lineWidth=4*q.sc;c.beginPath();c.arc(x,y,r,0,6.3);c.stroke();q.txt('写される！',x,y-r-6,'#fff',12)}},
 avoid:(g,k,d)=>g.left<5&&d.c>500};

// 9 くっつくほこり：小さい敵は、くっつくほど大きくなる。split＝倒すと割れる、bell＝鐘でほこりが小さくなる
SK.hokori={kj:'埃',c:'#d8c8a8',n:'くっつくほこり',t:'小さな敵どうしがくっつくと、どんどん大きくなる。ふえる前に、前へ出て倒そう',
 init(g){g.t=0;g.q=0;g.per=g.bell||0;g.wn=3},
 tick(g,dt){g.q+=dt;if(g.q>.3){g.q=0;const L=E().filter(e=>small(e)&&!e.mirr&&e.stun<=0).sort((a,b)=>a.y-b.y);for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1];if(a.dead||b.dead||a.ei!==b.ei||(a.ml||1)+(b.ml||1)>(g.mx||8)||Math.abs(a.y-b.y)>26)continue;if(!a.z0)a.z0=a.bigz||1;a.ml=(a.ml||1)+(b.ml||1);a.hp+=b.hp;a.max+=b.max;a.atk+=b.atk*.75;a.bigz=a.z0*(1+.3*Math.log2(a.ml));b.dead=1;a.x=(a.x+b.x)/2;num(a.x,a.y,'くっついた！','#d8c8a8');i++}}
  if(g.bell&&every(g,dt)){say('ゴーン…！',1.4);X.snd('roar');for(const e of E())if(small(e)){e.stun=Math.max(e.stun,2);if(e.ml>1){e.hp*=.55}}g.fl=.6}if(g.fl>0)g.fl-=dt;g.big=Math.max(1,...E().map(e=>e.ml||1))},
 die(g,a){if(g.split&&a.side===1&&a.ml>1){for(let i=0;i<2;i++){const e=spawn(a.ei,{});e.max=e.hp=a.max/a.ml*1.1;e.y=a.y-20;e.x=a.x+(i?55:-55);e.stun=.9}num(a.x,a.y,'われた！','#d8c8a8')}},
 bar:g=>g.bell?{t:'除夜の鐘まで（ほこりが小さくなる）',p:g.left/g.per,s:Math.ceil(g.left)}:{t:`いちばん大きいほこり：${g.big||1}こ分`,p:Math.min(1,(g.big||1)/(g.mx||8)),bad:(g.big||1)>=4},
 draw(g,c,q){c.fillStyle='rgba(216,200,168,.35)';for(let i=0;i<22;i++){const p=(q.now*.05+i*.083)%1;c.beginPath();c.arc(((i*73)%100)/100*q.W+Math.sin(q.now+i)*10,(1-p)*q.H,(2+i%3)*q.sc,0,6.3);c.fill()}if(g.fl>0){c.strokeStyle='rgba(255,220,120,'+g.fl+')';c.lineWidth=14*q.sc;c.beginPath();c.arc(q.W/2,0,(1-g.fl)*q.H*1.6,0,6.3);c.stroke()}},
 over(g,c,q){for(const e of E())if(e.ml>1)q.txt('×'+e.ml,q.X(e.x,e.y)+26*q.sc,q.ty(e.y,e.x)-60*q.sc*(e.bigz||1),'#ffe0a0',13)},
 avoid:()=>false,rush:()=>true};

// 10 どろぼう：陣まで走ってお金を盗み、走って逃げる。逃げきる前に倒せば、おまけ付きでもどる
SK.doro={kj:'盗',c:'#ffcf5a',n:'どろぼう',t:'どろぼう狸が城まで来ると、お金を盗んで逃げる。逃げきる前に倒せば、おまけ付きでもどる。お金をためこまないのも手',
 init(g){g.per=g.per||14;g.wn=3;g.t=g.per-6;g.lost=0},
 make(g){const e=spawn(11,{m:.42,n:'どろぼう狸'});e.thief=1;e.sp=g.sp||125;e.atk=0;e.gx=1;e.nokb=1;return e},
 tick(g,dt){if(every(g,dt)){SK.doro.make(g);say('どろぼう狸だ！',1.2)}g.n=E().filter(e=>e.thief&&e.loot).length},
 move(g,a,dt){const b=B();if(!a.back){a.y+=a.sp*dt;if(a.y>=X.USP()-10){const s=Math.min(b.money,Math.max(40,b.money*(a.mid?.5:.4)));b.money-=s;a.loot=s;a.back=1;a.stun=.5;say('お金を'+Math.round(s)+'ぬすまれた！ 逃がすな！',1.8);X.snd('base')}}else{a.y-=a.sp*.8*dt;if(a.y<=X.ESP){a.loot=0;a.back=0;if(!a.mid){a.dead=1;num(a.x,X.ESP+60,'逃げられた…','#ff8a8a');g.lost++}}}},
 die(g,a){if(a.thief&&a.side===1)pay((a.loot||0)*1.2+60+2*B().s.lv,a.x,a.y)},
 bar:g=>g.n?{t:'お金を持って逃げている！ 倒せ！',p:null,bad:1}:{t:'次のどろぼう狸まで',p:g.left/g.per,s:Math.ceil(g.left)},
 draw(){},over(g,c,q){for(const e of E())if(e.thief&&e.loot){const x=q.X(e.x,e.y)+22*q.sc,y=q.ty(e.y,e.x)-46*q.sc;c.fillStyle='#c9a227';c.beginPath();c.arc(x,y,13*q.sc,0,6.3);c.fill();q.txt('金',x,y+5*q.sc,'#3a2a00',12)}},
 avoid:()=>false};

// 11 転がる雪玉：転がるほど大きくなる。小さいうちに割れ
SK.yuki={kj:'雪',c:'#eaf6ff',n:'転がる雪玉',t:'敵の城から雪玉が転がってくる。転がるほど大きくなって、仲間をはねとばす。小さいうちに、前で割ろう',
 init(g){g.per=g.per||13;g.wn=2.5;g.t=g.per-7},
 make(g,y){const e=spawn(4,{m:.5,pr:'',n:'雪玉'});e.ball=1;e.nokb=1;e.kb=0;e.fly=false;e.y=y||X.ESP+20;e.x=(R()-.5)*160;e.r=1;e.h0=e.max;e.hs=new Set();return e},
 tick(g,dt){if(every(g,dt)){for(let i=0;i<(g.n||1);i++)SK.yuki.make(g,X.ESP+20-i*60);say('雪玉が来る！',1)}},
 move(g,a,dt){a.frz=0;const v=(g.sp||62)*dt;a.y+=v;a.r+=v/300;const h=a.h0*1.1*v/300;a.max+=h;a.hp+=h;for(const u of U())if(!a.hs.has(u)&&Math.abs(u.y-a.y)<24+12*a.r){a.hs.add(u);X.knock(u);hurt(u,Math.min(.75,.16*a.r)*(u.ab&&u.ab.tough||1));if(!u.dead&&X.wall(u.k)){a.hp-=a.max*.12;if(a.hp<=0){X.die(a,null);return}}}if(a.y>=X.USP()){B().hb.hp-=B().hb.max*.055*a.r;B().hbHit=1.2;a.dead=1;X.snd('base');num(0,X.USP()-60,'どっかーん！','#ff8a8a')}},
 bar:g=>({t:'次の雪玉まで',p:g.left/g.per,s:Math.ceil(g.left),bad:g.warn}),
 draw(g,c,q){c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<26;i++){const p=(q.now*(.08+.03*(i%3))+i*.071)%1;c.beginPath();c.arc(((i*37)%100)/100*q.W+Math.sin(q.now*1.2+i)*14,p*q.H,(1.5+i%3)*q.sc,0,6.3);c.fill()}},
 body(a,c,q){const x=q.X(a.x,a.y),y=q.ty(a.y,a.x),r=(16+13*a.r)*q.sc;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+4,r*.9,r*.25,0,0,6.3);c.fill();const G=c.createRadialGradient(x-r*.35,y-r*1.35,r*.1,x,y-r,r);G.addColorStop(0,'#fff');G.addColorStop(1,'#a9cbe6');c.fillStyle=a.fl>0?'#fff':G;c.beginPath();c.arc(x,y-r,r,0,6.3);c.fill();c.strokeStyle='#5f86a8';c.lineWidth=2.5*q.sc;c.stroke();c.save();c.translate(x,y-r);c.rotate(q.now*4);c.strokeStyle='rgba(95,134,168,.6)';for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,r*(.35+.2*i),i*2,i*2+1.3);c.stroke()}c.restore()},
 avoid:()=>false,rush:()=>true};

// 12 かまえ：大物は「攻め」と「守り」を交互にかまえる。守りには効かず、攻めのときはよく効く
SK.kamae={kj:'構',c:'#ff9a7a',n:'かまえ',t:'「守」のかまえの間はほとんど効かない。「攻」の間は、よく効くが攻撃も強い。奥義は「攻」に合わせよう',
 init(g){g.T=g.T||7;g.t=0;g.ph=0;g.left=g.T},
 tick(g,dt){if(g.al>0)g.al-=dt;turn(g,dt);let i=0;g.v=0;for(const e of E())if(e.mid){const p=g.al>0?0:(g.ph+(g.alt?i:0))%2;i++;if(e.kp!==p&&e.kp!=null&&!g.alt)num(e.x,e.y-150,p?'守りのかまえ！':'攻めのかまえ！',p?'#7ad0ff':'#ff7a5a');e.kp=p;e.gmd=p?.1:1.9;e.gma=p?.4:1.45;e.kl=p?'守':'攻';g.v=1}},
 bar:g=>g.v?{t:g.alt?'かまえが入れ替わるまで':g.ph?'「守」のかまえ　攻めに変わるまで':'「攻」のかまえ　いまが打ちどき！',p:g.left/g.T,s:Math.ceil(g.left),bad:!g.alt&&g.ph===1}:{t:'次の相手を待っている…',p:null},
 draw(){},over(g,c,q){for(const e of E())if(e.mid&&e.kl){const z=q.z(e),x=q.X(e.x,e.y),y=q.ty(e.y,e.x)-z*.45;c.strokeStyle=e.kp?'rgba(90,190,255,.85)':'rgba(255,90,60,.85)';c.lineWidth=(e.kp?8:5)*q.sc;c.beginPath();c.arc(x,y,z*.55,0,6.3);c.stroke();c.fillStyle=e.kp?'#1f6ab0':'#c0301a';c.beginPath();c.arc(x+z*.5,y-z*.45,15*q.sc,0,6.3);c.fill();q.txt(e.kl,x+z*.5,y-z*.45+6*q.sc,'#fff',14)}},
 avoid:(g,k,d)=>g.v&&!g.alt&&g.ph===1&&g.left>2.5&&!X.wall(k),holdCn:g=>g.v&&!g.alt&&g.ph===1};

// 13 落雷：いちばん費用の高い仲間に落ちる。そばの敵も、まきぞえになる
SK.rai={kj:'雷',c:'#ffe45e',n:'落雷',t:'雷は、いちばん費用の高い仲間に落ちる。そばにいる敵にも、もっと大きな傷。的になる仲間を、敵の群れに飛びこませよう',
 init(g){g.per=g.per||12;g.wn=3;g.t=2},
 tick(g,dt){const b=B();g.tg=null;const pk=()=>U().filter(u=>!u.bone&&!u.shadow).sort((a,b)=>price(b)-price(a)||a.y-b.y).slice(0,g.n||1);if(every(g,dt)){for(const u of pk()){fx({k:'zap',x:u.x,y:u.y,t:0,d:.45});for(const e of E())if(Math.abs(e.y-u.y)<190)hurt(e,small(e)?.7:.06);u.stun=Math.max(u.stun,.6);hurt(u,(u.ab&&u.ab.tough||1)*.5)}X.snd('roar');fx({k:'bolt',x:0,y:0,t:0,d:.35})}else if(g.warn)g.tg=pk();if(b.bossOut&&!g.bo){g.bo=1;g.per*=.7}},
 bar:g=>({t:g.warn?'落ちるぞ！':'次の雷まで（高い仲間に落ちる）',p:g.left/g.per,s:Math.ceil(g.left),bad:g.warn}),
 draw(g,c,q){c.strokeStyle='rgba(170,200,230,.35)';c.lineWidth=1.5*q.sc;for(let i=0;i<30;i++){const p=(q.now*1.7+i*.137)%1,x=((i*53)%100)/100*q.W;c.beginPath();c.moveTo(x,p*q.H);c.lineTo(x-5*q.sc,p*q.H+20*q.sc);c.stroke()}},
 over(g,c,q){if(g.tg)for(const u of g.tg){const x=q.X(u.x,u.y),y=q.ty(u.y,u.x);c.strokeStyle='#ffe45e';c.lineWidth=4*q.sc;c.setLineDash([9*q.sc,7*q.sc]);c.beginPath();c.ellipse(x,y,(92+6*Math.sin(q.now*12))*q.sc,20*q.sc,0,0,6.3);c.stroke();c.setLineDash([]);q.txt('ここに落ちる！',x,y-88*q.sc,'#ffe45e',13)}for(const f of B().fx)if(f.k==='zap'){const x=q.X(f.x,f.y),y=q.ty(f.y,f.x),p=1-f.t/f.d;c.strokeStyle=`rgba(255,250,190,${p})`;c.lineWidth=9*p*q.sc+2;c.beginPath();c.moveTo(x+40*q.sc,0);let yy=0,s=1;while(yy<y){yy+=48*q.sc;s=-s;c.lineTo(x+s*18*q.sc,Math.min(yy,y))}c.lineTo(x,y);c.stroke()}},
 avoid:(g,k,d)=>g.left<4.5&&d.c>500};

// 14 豆まき：奥義が「豆まき」になる。すぐたまり、鬼は逃げる。福の狸も逃げてしまう
SK.mame={kj:'豆',c:'#ffd08a',n:'豆まき',t:'奥義が「豆まき」になる。9秒でたまり、鬼はしばらく逃げていく。でも福の狸がいるときにまくと、福まで逃げる',
 init(g){B().cnMax=g.cd||9;g.per=g.fuku||16;g.wn=0;g.t=g.per-8;g.cnl='豆まき'},
 tick(g,dt){if(g.fuku&&every(g,dt)&&!E().some(e=>e.fuku)){const e=spawn(11,{m:.5,n:'福の狸'});e.fuku=1;e.atk=0;e.sp=48;e.gx=6;num(0,X.ESP+60,'福が来た！')}g.f=E().some(e=>e.fuku);const O=E().filter(e=>e.oni);if(O.length===1&&g.o2&&!O[0].mad){O[0].mad=1;O[0].atk*=1.7;O[0].ai*=.7;say(O[0].n+'「よくも、あいぼうを！」',2)}g.o2=g.o2||O.length>=2},
 cn(g){const b=B();let f=0;for(const e of E()){if(e.fuku){e.flee=9;f=1}else if(e.mid){e.stun=Math.max(e.stun,1.3);if(e.oni)e.y=Math.max(X.ESP,e.y-60)}else{e.flee=2.6;e.stun=0}}for(let i=0;i<22;i++)num((R()-.5)*300,X.USP()-R()*560,'●','#e8c890');say(f?'鬼は外！ …福も外！？':'鬼は〜〜外！',1.5);return true},
 bar:g=>g.f?{t:'福の狸がいる！ 豆をまかずに倒すと大もうけ',p:null}:{t:'豆は9秒でたまる。どんどんまこう',p:null},
 draw(){},avoid:()=>false,holdCn:g=>g.f};

// 15 お菓子の家：食べている間は動けないが、食べ終わると元気になって強くなる。敵も食べる。poi＝ときどき毒の色になる
SK.kashi={kj:'菓',c:'#ffb0d0',n:'お菓子の家',t:'1軒で3体まで食べられる。食べると2秒動けないが、傷が治って攻撃が1.6倍。敵も食べに来る。強い仲間に食べさせよう',
 init(g){g.h=(g.at||[.45]).map((f,i)=>({y:at(f),x:i%2?100:-100,n:3,re:0}));g.per=g.poi||0;g.t=0;g.bad=0},
 tick(g,dt){if(g.poi){g.t+=dt;if(g.t>=g.poi){g.t=0;g.bad=g.bad?0:1}g.left=g.poi-g.t}for(const h of g.h){if(h.n<=0){h.re-=dt;if(h.re<=0){h.n=3;num(h.x,h.y-90,'焼きたて！','#ffb0d0')}continue}for(const a of [...U(),...E()])if(h.n>0&&!a.ate&&!a.boss&&!a.mid&&!a.bone&&!a.shadow&&!(a.hold>0)&&a.stun<=0&&Math.abs(a.y-h.y)<34){h.n--;a.ate=1;if(h.n<=0)h.re=g.re||20;if(g.bad){a.stun=3;hurt(a,.35);num(a.x,a.y,'おなか痛い…','#c07aff')}else{a.hold=2;a.eat=1;num(a.x,a.y,'もぐもぐ','#ffb0d0')}}}
  for(const a of [...U(),...E()])if(a.eat&&!(a.hold>0)){a.eat=0;a.hp=a.max;a.gma=a.side?1.3:1.6;num(a.x,a.y,'元気いっぱい！','#ffe45e')}},
 bar:g=>g.poi?{t:g.bad?'いまは毒の色！ 食べるとおなか痛い':'いまは甘い色。食べると強くなる',p:g.left/g.poi,s:Math.ceil(g.left),bad:!!g.bad}:{t:`お菓子 のこり${g.h.reduce((n,h)=>n+Math.max(0,h.n),0)}こ　だれに食べさせる？`,p:null},
 draw(g,c,q){for(const h of g.h){const x=q.X(h.x,h.y),y=q.ty(h.y,h.x),s=q.sc,z=h.n>0?1:.45;c.globalAlpha=z;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+5*s,44*s,10*s,0,0,6.3);c.fill();c.fillStyle=g.bad?'#8a5ab0':'#d89a5a';c.fillRect(x-32*s,y-44*s,64*s,48*s);c.fillStyle=g.bad?'#5a2a80':'#ff8ab8';c.beginPath();c.moveTo(x-44*s,y-42*s);c.lineTo(x,y-86*s);c.lineTo(x+44*s,y-42*s);for(let i=0;i<5;i++)c.arc(x+(35-17.5*i)*s,y-42*s,9*s,0,Math.PI);c.closePath();c.fill();c.fillStyle='#fff8e8';c.fillRect(x-9*s,y-24*s,18*s,28*s);for(let i=0;i<5;i++){c.fillStyle=['#ffe45e','#7ad0ff','#9fff9a','#fff','#ff6a6a'][i];c.beginPath();c.arc(x+(-24+12*i)*s,y-(52+8*(2-Math.abs(i-2)))*s,4*s,0,6.3);c.fill()}c.globalAlpha=1;q.txt(h.n>0?'●'.repeat(h.n):'焼いている…',x,y+20*s,g.bad?'#d8a0ff':'#ffd0e4',12)}},
 over(g,c,q){for(const a of [...U(),...E()])if(a.eat)q.txt('もぐもぐ',q.X(a.x,a.y),q.ty(a.y,a.x)-82*q.sc,'#ffd0e4',11);else if(a.ate&&a.gma>1){c.strokeStyle='rgba(255,228,94,.8)';c.lineWidth=3*q.sc;c.beginPath();c.ellipse(q.X(a.x,a.y),q.ty(a.y,a.x),30*q.sc,8*q.sc,0,0,6.3);c.stroke()}},
 avoid:(g,k,d)=>!g.bad&&g.h.some(h=>h.n>0)&&d.c<250&&!X.wall(k)};

// 16 昼と夜：時間で、敵ぜんぶのしるしが変わる
SK.hiyoru={wc:g=>{const c=p=>B().team.filter(k=>(X.U[k].st||[]).includes(p)).length;return g.left>6&&c(g.prs[(g.ph+1)%g.n])>c(g.prs[g.ph])},kj:'日',c:'#ffcf7a',n:'昼と夜',t:'時間がたつと、敵ぜんぶのしるしが入れ替わる。次のしるしに強い仲間を、先に用意しておこう',
 init(g){g.T=g.T||15;g.prs=g.prs||['rei','tetsu'];g.n=g.prs.length;g.t=0;g.ph=0;g.left=g.T},
 set(e,p,first){e.pr=p;e.fly=p==='hi';if(first){e.sh=p==='ko'?3:0;e.rv=p==='so'?1:0}else{e.sh=p==='ko'?2:0;e.rv=0}e.hard=1;e.tint=e.boss?null:p;e.hy=1},
 tick(g,dt){if(turn(g,dt)){say((g.n===2?(g.ph?'夜になった！':'昼になった！'):'')+'敵が「'+X.PRN[g.prs[g.ph]]+'」に変わった',1.8);X.snd('roar')}const p=g.prs[g.ph];for(const e of E())if(!e.boss&&(e.pr!==p||!e.hy))SK.hiyoru.set(e,p,!e.hy)},
 bar:g=>({t:`いま「${X.PRN[g.prs[g.ph]]}」　次の「${X.PRN[g.prs[(g.ph+1)%g.n]]}」まで`,p:g.left/g.T,s:Math.ceil(g.left)}),
 draw(g,c,q){const f=g.n>2?.5:g.ph;c.fillStyle=f===1?'rgba(10,12,60,.42)':f===0?'rgba(255,190,90,.20)':'rgba(120,60,160,.18)';c.fillRect(0,0,q.W,q.H);const x=q.W-46*q.sc,y=92*q.sc;if(f===1){c.fillStyle='#fff8d0';c.beginPath();c.arc(x,y,22*q.sc,0,6.3);c.fill();c.fillStyle='rgba(20,22,70,.95)';c.beginPath();c.arc(x+10*q.sc,y-5*q.sc,19*q.sc,0,6.3);c.fill();c.fillStyle='#fff';for(let i=0;i<24;i++){const a=.4+.6*Math.abs(Math.sin(q.now*1.5+i));c.globalAlpha=a;c.fillRect(((i*41)%100)/100*q.W,((i*67)%100)/100*q.H,2,2)}c.globalAlpha=1}else{c.fillStyle='#ffb03a';c.beginPath();c.arc(x,y,20*q.sc,0,6.3);c.fill();c.strokeStyle='#ffb03a';c.lineWidth=4*q.sc;for(let i=0;i<8;i++){const a=i*.785+q.now*.4;c.beginPath();c.moveTo(x+Math.cos(a)*26*q.sc,y+Math.sin(a)*26*q.sc);c.lineTo(x+Math.cos(a)*35*q.sc,y+Math.sin(a)*35*q.sc);c.stroke()}}},
 avoid:(g,k,d)=>{const nx=g.prs[g.left<4?(g.ph+1)%g.n:g.ph],st=d.st||[];return !X.wall(k)&&!st.includes(nx)&&B().team.some(t=>(X.U[t].st||[]).includes(nx))}};

// ===== 親玉のわざ =====
WZ.naki={n:'大泣き',t:'涙の大水で、仲間がみんな流される。そばに6体いると泣きやむ',go(a){if(U().filter(u=>Math.abs(u.y-a.y)<150).length>=6){a.stun=2.6;a.vul=3;say('よしよし… 泣きやんだ！',1.8);return}for(const u of U()){hurt(u,.3);if(!u.dead&&!u.nokb){u.y=Math.min(X.USP()+10,u.y+400);u.slow=Math.max(u.slow,3);u.stun=Math.max(u.stun,.8)}}say('うわああああん！',1.4);fx({k:'tears',t:0,d:1})}};
WZ.atsume={n:'くず鉄あつめ',t:'落ちているくず鉄を全部吸いこんで、大きく強くなる',go(a){const g=B().gm,n=g&&g.it?g.it.length:0;if(!n){a.stun=2.2;a.vul=3;say('「…何も落ちてない！」',1.8);return}for(let i=0;i<n;i++)SK.kuzu.eat(a);a.atk*=1.15;g.it=[];say('くず鉄を'+n+'こ吸いこんだ！',1.8)}};
WZ.uchiwa={n:'大うちわ',t:'重い仲間も軽い仲間も、まとめて吹きとばす',go(a){for(const u of U())if(!u.nokb&&u.y-a.y<520){u.y=Math.min(X.USP()+10,u.y+(light(u)?480:330));u.stun=Math.max(u.stun,1.2);hurt(u,.25)}const g=B().gm;if(g)g.gust=.9;say('ぶおおおお！',1.2)}};
WZ.furo={n:'ひとっ風呂',t:'温泉に飛びこんで、傷を治す。湯の中にいる間に、ふっとばそう',go(a){const g=B().gm,z=g&&g.z&&g.z[0];if(z)a.y=z.y;a.hp=Math.min(a.max,a.hp+a.max*.28);fx({k:'heal',x:a.x,y:a.y,t:0,d:.8});say('ざっぶーん！',1.2)}};
WZ.shoba={n:'しょば代',t:'お金をほとんど取っていき、手下を3体よぶ',go(a){const b=B(),s=b.money*.8;b.money-=s;for(let i=0;i<3;i++){const e=spawn(9,{hard:1,m:.8});e.y=a.y+10+i*14;e.x=(i-1)*70}const g=b.gm;if(g&&g.st)for(const q of g.st)if(q.o===1&&R()<.5){q.o=0;q.p=0}if(s<60){a.stun=2.2;a.vul=3;say('「ちっ、からっぽか！」',1.8)}else say('しょば代 '+Math.round(s)+' とられた！',1.8)}};
WZ.hasami={n:'大ばさみ',t:'前にいる仲間を3体まとめて、はさんで投げる',go(a){for(const u of U().sort((x,y)=>x.y-y.y).slice(0,3))if(u.y-a.y<320){hurt(u,.9);if(!u.dead){u.y=Math.min(X.USP()+10,u.y+320);u.stun=1.2}say('ちょっきん！',1.2)}}};
WZ.warau={n:'大笑い',t:'仲間がみんなつられて笑い、動けなくなる',go(a){for(const u of U()){u.stun=Math.max(u.stun,5);num(u.x,u.y-60,'わはは','#ffb0f0')}say('わーっはっはっは！',1.6)}};
WZ.suikomi={n:'すいこみ',t:'まわりのほこりを吸いこんで、傷を治す',go(a){let n=0;for(const e of E())if(small(e)&&!e.mirr&&Math.abs(e.y-a.y)<330){n+=e.ml||1;e.dead=1;fx({k:'pop',x:e.x,y:e.y,t:0,d:.4,c:'#d8c8a8'})}if(!n){a.stun=2.2;a.vul=3;say('「げほっ、げほっ」',1.6);return}a.hp=Math.min(a.max,a.hp+a.max*Math.min(.45,.05*n));a.atk*=1+.02*n;say('ほこりを'+n+'こ吸いこんだ！',1.6)}};
WZ.doron={n:'どろん',t:'けむりになって城の前にあらわれ、お金を盗んで走って逃げる',go(a){a.thief=1;a.back=0;a.y=X.USP()-190;fx({k:'pop',x:a.x,y:a.y,t:0,d:.5,c:'#fff'});say('どろん！ うしろだ！',1.4)}};
WZ.yukidama={n:'大雪玉',t:'大きな雪玉を3つ転がす',go(a){for(let i=0;i<3;i++){const e=SK.yuki.make({},a.y+20-i*50);e.x=(i-1)*95;e.r=1.9;e.hp=e.max=e.max*1.7}say('そーれっ！',1.2)}};
WZ.kabau={n:'相棒！',t:'生きている相棒の傷を治す',go(a){const o=E().find(e=>e.oni&&e!==a);if(o){o.hp=Math.min(o.max,o.hp+o.max*.25);fx({k:'heal',x:o.x,y:o.y,t:0,d:.8});say('「だいじょうぶか、相棒！」',1.6)}}};
WZ.sannin={n:'三位一体',t:'三人そろって打ちこみ、前の仲間をまとめてふっとばす。ひとりになると、から振りする',go(a){const M=E().filter(e=>e.mid);if(M.length<2){a.stun=2.6;a.vul=3;say('「あれ、みんなは…？」',1.8);return}for(const m of M){fx({k:'pop',x:m.x,y:m.y,t:0,d:.4,c:'#ff9a7a'});for(const u of U().sort((x,y)=>x.y-y.y).slice(0,4))if(u.y-m.y<300){hurt(u,.35);if(!u.dead&&!u.nokb)u.y=Math.min(X.USP()+10,u.y+130)}}say('めん！ どう！ こてーっ！',1.4)}};
WZ.wakeru={n:'おすそわけ',t:'敵みんなにお菓子を配って、傷を治し強くする',go(a){for(const e of E()){e.hp=Math.min(e.max,e.hp+e.max*(e===a?.18:1));if(small(e)&&!e.ate){e.ate=1;e.gma=1.6}}fx({k:'heal',x:a.x,y:a.y,t:0,d:.9});say('「ひとつずつだよ〜」',1.6)}};
// 物語の大将の技：力をためて、前の仲間をまとめてなぎはらう
WZ.oburi={n:'大振り',t:'力をためて、前にいる仲間をまとめてなぎはらう',soft:1,go(a){let n=0;for(const u of U())if(u.y-a.y<270&&u.y-a.y>-40){hurt(u,a.swp||.42);if(!u.dead)X.knock(u);n++}fx({k:'sweep',x:a.x,y:a.y,t:0,d:.45});if(n&&!B().sim)B().shake=9;X.snd('base')}};
// 奥義の、地図ごとの使い道：いつもの効き目に足す。cnn＝その名前、hot＝いまが使いどき（ボタンの名前が変わる）
const CN={
 naku:{cnn:'いない いない ばあ',ct:'泣いている子がみんな泣きやみ、敵もつられて笑って、しばらく動けない',hot:g=>g.nc>0&&E().length>=3,cn(g){if(g.nc>0)for(const e of E())e.stun=Math.max(e.stun,e.mid?1.5:3.5);for(const k of g.kid)if(k.cry){k.cry=0;k.w=g.re||0;pay(180+20*B().s.lv/5,k.x,k.y)}}},
 kuzu:{cnn:'じしゃく',ct:'落ちているくず鉄を全部お金にして、鉄の敵のよろいもはがす',hot:g=>g.it.length>=4||E().filter(e=>e.pr==='tetsu'&&small(e)).length>=2,cn(g){for(const e of E())if(e.pr==='tetsu'){if(small(e)){e.pr='';e.hard=0;e.tint=null;num(e.x,e.y,'よろいが はがれた！','#d3dbe4')}else e.vul=Math.max(e.vul,4)}const n=g.it.length;if(n){pay(n*(40+2.6*B().s.lv),0,X.USP()-120);g.it=[]}}},
 kaze:{cnn:'風返し',ct:'大風の前ぶれのときに撃つと、風が敵のほうへ吹く',hot:g=>g.warn&&!g.back,cn(g){if(!(g.warn&&!g.back))return;g.t=0;g.c=(g.c||0)+1;g.gust=.9;for(const e of E())if(!e.nokb&&!e.boss){e.y=Math.max(X.ESP,e.y-(e.mid?120:320));e.stun=Math.max(e.stun,1.6);if(small(e))hurt(e,.35)}}},
 yu:{cnn:'追いだき',ct:'湯につかっている敵を熱がらせて追い出し、仲間の傷を全部治す',hot:g=>g.b0>=2,cn(g){for(const a of [...U(),...E()])if(SK.yu.inn(g,a)){if(a.side){hurt(a,a.mid?.08:.6);if(!a.dead&&!a.nokb)a.y=Math.max(X.ESP,a.y-200)}else a.hp=a.max}}},
 yatai:{cnn:'客よせ',ct:'敵に取られた屋台を取り返し、12秒の間、もうけが3倍になる',hot:g=>g.en>0||g.me>=2,cn(g){for(const q of g.st)if(q.o===-1){q.o=1;q.p=0}g.x3=12}},
 shio:{cnn:'潮よ引け',ct:'満ち潮でもすぐに引き潮になり、敵が沖へ流される',hot:g=>g.ph===1&&g.left>g.T*.3,cn(g){if(g.ph===1)for(const e of E())if(!e.nokb&&!e.boss){e.y=Math.max(X.ESP,e.y-(e.mid?100:300));e.stun=Math.max(e.stun,1.5)}g.ph=0;g.t=0;g.left=g.T}},
 warai:{cnn:'もらい笑い',ct:'敵がみんな笑いだして、しばらく動けない',hot:g=>E().length>=6||g.c[0]>.3,cn(g){g.c[0]=0;g.cd[0]=6;for(const e of E()){e.stun=Math.max(e.stun,e.mid?2:4);num(e.x,e.y,'わはは','#ffb0f0')}}},
 kagami:{cnn:'鏡返し',ct:'鏡が光っているときに撃つと、写されずに、強い敵が写されて味方になる',hot:g=>g.warn,cn(g){if(!g.warn)return;g.t=0;g.fl=.5;g.warn=false;const L=E().filter(e=>small(e)&&!e.mirr).sort((a,b)=>b.max-a.max).slice(0,2),r=Math.min(1,(B().s.m1||1e9)*1.4/B().s.m);/* 強い冠ほど写した味方も強くなって釣り合わなくなるのを防ぐ */for(const e of L){const u=X.clone(e,{side:0,k:'_k',mirr:1,hp:e.max*2.5*r,max:e.max*2.5*r,atk:e.atk*3*r,st:['tetsu','rei','hi','so','ko'],d:{c:0},pr:'',sh:0,rv:0,warp:0,x:-e.x,y:Math.min(X.USP()-60,e.y+160),stun:.3,frz:0,ab:{},lz:1});u.nf=1;B().u.push(u);num(u.x,u.y-70,'味方になった！','#9fffb0')}}},
 hokori:{cnn:'大はたき',ct:'くっついたほこりが、ばらばらになって弱る',hot:g=>g.big>=3,cn(g){for(const e of E())if(e.ml>1){e.hp=Math.min(e.hp,e.max/e.ml*.8);e.max/=e.ml;e.atk/=1+.75*(e.ml-1)/1.6;e.bigz=e.z0||1;e.ml=1}}},
 doro:{cnn:'待てーっ！',ct:'狸がびっくりして、盗んだお金を落とす',hot:g=>g.n>0,cn(g){for(const e of E())if(e.thief&&e.loot){pay(e.loot*1.3+60,e.x,e.y);e.loot=0;e.stun=Math.max(e.stun,2.5)}}},
 yuki:{cnn:'雪くだき',ct:'雪玉が全部はじけて、まわりの敵に当たる。大きいほど強い',hot:()=>E().some(e=>e.ball&&e.r>1.6),cn(g){for(const b of E())if(b.ball){for(const e of E())if(!e.ball&&Math.abs(e.y-b.y)<260)hurt(e,small(e)?.5*b.r:.05*b.r);b.dead=1;fx({k:'burst',x:b.x,y:b.y,t:0,d:.6,P:[[90,-60],[-90,-60],[60,-140],[-60,-140],[0,-170],[120,-10],[-120,-10]],c:'#fff'})}}},
 kamae:{cnn:'かまえ崩し',ct:'「守」のかまえをくずして、「攻」に変える',hot:g=>g.v&&(g.alt||g.ph===1&&g.left>1.5),cn(g){g.alt?(g.al=8):0;g.ph=0;g.t=0;g.left=g.T}},
 rai:{cnn:'雷返し',ct:'雷の前ぶれのときに撃つと、敵のいちばん前に落ちる',hot:g=>g.warn,cn(g){if(!g.warn)return;g.t=0;g.warn=false;g.tg=null;const L=E().sort((a,b)=>b.y-a.y).slice(0,2);for(const t of L){fx({k:'zap',x:t.x,y:t.y,t:0,d:.45});for(const e of E())if(Math.abs(e.y-t.y)<190)hurt(e,small(e)?.8:.07)}fx({k:'bolt',x:0,y:0,t:0,d:.35})}},
 kashi:{cnn:'おすそわけ',ct:'前にいる仲間4体が、その場でお菓子を食べて元気になる',hot:()=>U().filter(u=>!u.ate&&!u.bone&&!u.shadow).length>=3,cn(g){for(const u of U().filter(u=>!u.ate).sort((a,b)=>a.y-b.y).slice(0,4)){u.ate=1;u.hp=u.max;u.gma=1.6;num(u.x,u.y-60,'元気いっぱい！','#ffe45e')}}},
 hiyoru:{cnn:'とき早め',ct:'敵のしるしが、すぐ次のしるしに変わる',hot:g=>g.left>4,cn(g){g.t=g.T}}
};
for(const k in CN)Object.assign(SK[k],{cn0:CN[k].cn,cnn:CN[k].cnn,ct:CN[k].ct,hot:CN[k].hot});
const WT=3;
function stopW(a,cn,why){a.wp=0;a.wt=a.wper;a.vul=6;if(cn)B().cnb=.8;a.stun=Math.max(a.stun,1.2);B().wst=(B().wst||0)+1;if(!a.cap||!B().ob1){if(a.cap)B().ob1=1;say((why||'')+'「'+WZ[a.wz].n+'」を止めた！ '+(why?'':'いまなら、よく効く！'),1.8)}num(a.x,a.y-120,'とめた！','#9fffb0')}
// 仲間をねらうわざは、カイの陣もゆらす
const QUAKE=['naki','uchiwa','warau','hasami','yukidama','sannin'];
function quake(a){const b=B(),h=b.hb,d=h.max*.07;h.hp=Math.max(1,h.hp-d);b.hbHit=1.2;b.quake=.6;num(0,X.USP()-30,'城がゆれた！ −'+Math.round(d),'#ff8a8a');X.snd('base')}
function wazaTick(a,dt){// 親玉のわざ：予告のあいだに止められる
 if(a.vul>0)a.vul-=dt;const w=WZ[a.wz];if(!w||a.dead)return;
 if(a.wp>0){if(a.frz>0||a.stun>0){stopW(a,0,a.frz>0?'こおらせて':B().gm&&B().gm.k==='warai'?'自分が先に笑って、':'ひるませて');return}a.wp-=dt;if(a.wp<=0){a.wp=0;a.wt=a.wper;B().wgo=(B().wgo||0)+1;w.go(a);if(!(a.vul>0)&&!w.soft){a.atk*=1.35;a.hp=Math.min(a.max,a.hp+a.max*.1);a.bigz*=1.03;num(a.x,a.y-130,'いきおいづいた！','#ff8a8a');if(QUAKE.includes(a.wz))quake(a)}}return}
 if(a.wt>0){a.wt-=dt;return}if(a.frz>0||a.stun>0||a.thief&&a.back)return;const f=X.front(0);if(f!=null&&f-a.y<520){a.wp=WT;const b=B(),ok=b.cnMax-b.cn<=WT-.4&&!(b.s.rule&&b.s.rule.nocn);if(!w.soft)say('「'+w.n+'」が来る！',1.5);X.snd('charge')}}

// 親玉がもうすぐ出る（奥義をためて待つ）
const waitB=()=>{const b=B();return b.t>16&&b.s.w.some((w,i)=>w[5]&&w[5].wz&&!b.wv[i].n)};
// ===== gassen.js から呼ぶ =====
window.SHIKAKE={SK,WZ,WT,
 bind(x){X=x},
 init(s){const b=B();b.gm=null;b.ga=1;b.spU=1;b.spE=1;if(!s.gm||!SK[s.gm.k])return;const g=b.gm=Object.assign({t:0},s.gm);SK[g.k].init(g);if(g.k!=='mame')b.cnMax*=.78;if(s.cr&&g.per&&!s.gm.fix)g.per=Math.max(6,g.per*(1-.12*s.cr))},
 tick(dt){const b=B(),g=b.gm;if(g)SK[g.k].tick(g,dt);b.grd=!!b.s.kt&&b.e.some(e=>!e.dead&&(e.mid||e.boss));for(const a of b.e)if(a.wz||a.vul>0)wazaTick(a,dt)},
 // 親玉が出た：仲間を押し返す。親玉がいる間は、敵の陣がかたい
 appear(a){for(const u of U())if(!u.nokb){u.y=Math.min(X.USP(),u.y+190);u.stun=Math.max(u.stun,.6)}fx({k:'roar',x:a.x,y:a.y,t:0,d:.7})},
 // 特別な動き（どろぼう・雪玉・逃げる鬼・食べている間）。true ならふつうの動きをしない
 act(a,dt){const g=B().gm;if(a.hold>0){a.hold-=dt;return true}if(a.flee>0){a.flee-=dt;a.y=Math.max(X.ESP,a.y-(a.fuku?210:120)*dt);if(a.fuku&&a.y<=X.ESP+2){a.dead=1;num(0,X.ESP+70,'福も逃げた…','#ff8a8a')}return true}if(a.thief){SK.doro.move(g||{},a,dt);if(a.mid&&!a.back&&a.loot===0&&a.y<=X.ESP+2)a.thief=0;return true}if(a.ball){SK.yuki.move(g||{},a,dt);return true}return false},
 die(a){const g=B().gm;if(g&&SK[g.k].die)SK[g.k].die(g,a)},
 // 奥義は、どれでも親玉のわざを止める
 cn(){const b=B();for(const e of E())if(e.wp>0)stopW(e,1);else if(e.boss&&e.rw){e.rw=0;e.roar=11;e.vul=5;b.cnb=.6;b.wst=(b.wst||0)+1;say('主の大技を止めた！ いまなら、よく効く！',1.8)}
  const g=b.gm;if(!g)return false;const S=SK[g.k];if(S.cn&&S.cn(g))return true;if(S.cn0){const h=S.hot(g);S.cn0(g);if(h&&!E().some(e=>e.vul>4.8))say(S.cnn+'！',1.4)}return false},
 // 奥義を撃ったあと、もどってくる分
 cnBack(){const b=B(),r=b.cnb||0;b.cnb=0;return r},
 stop(a){stopW(a,0,'')},
 cnName(){const b=B(),g=b&&b.gm;if(!g)return '';if(b.e.some(e=>e.wp>0&&b.cnMax-b.cn<=e.wp-.2))return '止めろ！';if(g.cnl)return g.cnl;const S=SK[g.k];return b.cn>=b.cnMax&&S.hot&&S.hot(g)?S.cnn:''},
 bar(){const g=B().gm;return g?Object.assign({kj:SK[g.k].kj,c:SK[g.k].c},SK[g.k].bar(g)):null},
 draw(c,q){const g=B().gm;if(g)SK[g.k].draw(g,c,q)},
 over(c,q){const g=B().gm;if(g&&SK[g.k].over)SK[g.k].over(g,c,q);for(const f of B().fx)if(f.k==='tears'){c.fillStyle='rgba(90,180,255,'+.45*(1-f.t/f.d)+')';c.fillRect(0,0,q.W,q.H)}
  for(const a of E()){if(a.ball||!(a.wz||a.kl))continue;const z=q.z(a),x=q.X(a.x,a.y),y=q.ty(a.y,a.x)-z*1.02;if(a.wp>0){if(a.wz!=='oburi'&&y-24>76)q.txt(WZ[a.wz].n+'！',x,y-24,'#ff9a7a',14)}else if(a.vul>0&&!B().num.some(n=>n.big&&n.t<.5))q.txt('よく効く！',x,a.br?Math.min(y,a.br[1]-7)/* 体力の棒の上 */:y,'#9fffb0',13);if(a.kl&&a.kp==null)q.txt(a.kl,x,y-(a.wp>0?30*q.sc:0),a.gmd<1?'#7ad0ff':'#ffd85a',12)}},
 // しかけを分かっている人の手（測るときだけ）
 avoid(k){const b=B(),g=b.gm;if(!g)return false;const f=X.front(1);if(f!=null&&f>X.BY()-220)return false;return !!SK[g.k].avoid(g,k,X.U[k])},
 holdCn(){const b=B(),g=b.gm;if(waitB())return true;if(g&&SK[g.k].holdCn&&SK[g.k].holdCn(g))return true;if(b.e.some(e=>!e.dead&&(e.wz&&e.wt<14||e.boss)))return true;return !!(g&&SK[g.k].cn0&&g.per&&(g.k==='kaze'?!g.back:g.k==='kagami'||g.k==='rai')&&g.left<9)},
 fireCn(){const b=B(),g=b.gm;if(waitB())return false;if(b.e.some(e=>!e.dead&&(e.wp>0&&e.wp<WT-.4||e.boss&&e.rw)))return true;if(b.e.some(e=>!e.dead&&(e.wz&&e.wt<14||e.boss)))return false;if(!g||!SK[g.k].cn0)return false;const S=SK[g.k];return S.wc?S.wc(g):S.hot(g)&&E().length>=3},
 rush(){const g=B().gm;return !!(g&&SK[g.k].rush&&SK[g.k].rush(g))}
};
})();
