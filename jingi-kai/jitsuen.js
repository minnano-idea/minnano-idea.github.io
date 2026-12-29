'use strict';
/* 神器の実演（第7版）：詳細の画面の小窓で、その神器の技を、本物のしくみ（step・draw・KF）で動かして見せる。
   ・本物の戦いは始めない。戦い（g）・記録（S）・描く先（cx）などを、1コマの間だけ「実演用」に差しかえ、すぐ元に戻す
     → 装備・狙い・危険度・所持品・戦績・保存には、何も残らない（保存は NOSAVE で止める。画面の部品をさわる関数も止める）
   ・窓を閉じる、別の画面が開く、裏へ回る、と描くのをやめる
   ・主と、進化した後の姿は出さない。まだ見ぬ武器は、影の形のまま手に持つ
   ・発動のさせ方も見せる（第8版）：指の動き → 弾く → 左下の神器が光る → 技。弾かないのに技が出る見せ方はしない（「その場で起こす」近道は、もう無い）。
     言葉は JIT.HOW（窓の下の1行）。l＝弾きか技（旋風・兜割り・奥義）のあと2秒だけ目を覚ます（wake と WAKET）／d＝弾いた時だけ出る／a＝いつも効く
     条件を変えたら、ここと data.js の J の d も直す。確かめるのは tools/setsumei_test.js（24種を、弾くだけ・旋風だけ・兜割りだけ・無操作で動かして、言葉と照らし合わせる） */
const JIT={
 D:null,VW:440,
 /* 敵の体力（第9版）：いっぱいの体力 H は、その神器を狩る所の雑魚に合わせる（攻撃力の何倍か。第一章の地で1.5〜8.5＝まん中の5、第二章で34以上＝34）。
    3つめの数が「いま残っている体力」。H との差は、敵の頭の上の棒（本編と同じ物）で見える。弱った敵は倒れ、元気な敵は残る＝実戦で起きる事と同じ。
    前は、第二章の神器でも体力が3.4しかない敵を置いていて、一撃で7体とも消えていた（実戦では、元気な雑魚は1割ほどしか減らない） */
 // 神器ごとの見せ場。e＝敵の置き場所 [x, y, いまの体力（攻撃力の何倍か）]　a＝弾く時 [秒, x, y]　d＝1回の長さ
 G:(x,y,nx,ny,h,s=54)=>{const o=[];for(let i=0;i<nx;i++)for(let k=0;k<ny;k++)o.push([x+i*s+(k%2)*s*.4,y+(k-(ny-1)/2)*s*.82,h]);return o},
 SC:{
  blast:{e:[[-60,0,2.2],[0,0,2.2],[60,0,2.2],[-30,-54,1.6],[36,-58,1.6],[-24,54,1.6],[42,56,1.6],[96,-8,2]],a:[[.55,1,0],[2.3,-1,.06]],d:3.9},
  shatter:{e:[[-50,0,1],[4,6,1],[60,-4,1],[0,-62,1.1],[62,-64,1.1],[8,64,1.1],[72,62,1.1],[122,2,1.1],[130,-62,1.1]],a:[[.55,1,0]],d:3.2},
  chain:{e:[[-70,-8,3],[-16,-46,3],[34,-14,3],[-10,44,3],[78,40,3],[92,-52,3],[136,0,3]],a:[[.5,.5,0],[2.4,1,0]],d:4,x:-150},
  dragon:{e:[[-90,0,1],[-40,4,1],[66,0,2.2],[112,-6,2.2],[158,4,2.2],[200,-2,2.2],[96,-56,2.2],[104,50,2.2]],a:[[.7,1,0],[3,-1,0]],d:4.6,x:-205},
  moon:{e:[[-70,0,1],[-24,4,1],[22,-4,1],[-60,-86,3],[40,-90,3],[-40,88,3],[60,84,3],[124,-30,3],[128,40,3]],a:[[.5,1,0],[2.2,-.6,.1]],d:4.4},
  star:{e:[[-80,0,1],[60,-60,3],[84,-10,3],[70,46,3],[124,-50,3],[132,16,3],[120,66,3],[176,-20,3]],a:[[.7,1,0],[3,-1,0]],d:4.6,x:-205},
  dash2:{e:[[-120,0,1],[-70,2,1],[-20,-3,1],[30,3,1],[80,-2,1],[130,2,1]],a:[[.6,1,0]],d:2.9,x:-190},
  soul:{e:[[-80,0,1],[-34,4,1],[12,-4,1],[90,-74,2],[136,-20,2],[126,56,2],[40,82,2],[30,-88,2]],a:[[.55,1,0]],d:3.6},
  guts:{e:[[-90,-46,3],[90,-46,3],[-96,40,3],[96,40,3],[0,-92,3],[0,90,3],[150,0,3],[-150,0,3]],a:[],d:3.8,x:0,gu:1},
  icefoot:{H:15,e:[[-34,-70,13],[24,-56,13],[86,-66,13],[126,-6,13],[88,58,13],[26,62,13],[-34,64,13]],a:[[.55,.9,0],[2.1,-1,0]],d:3.7},
  mirror:{e:[[-150,-70,1.2],[150,-70,1.2],[-160,30,1.2],[160,34,1.2],[-70,-120,1.2],[80,118,1.2],[-84,118,1.2],[84,-118,1.2]],a:[[.7,1,0],[3,-1,0]],d:4.8,x:-112,w:46},
  turret:{e:[[-90,0,1],[70,-58,2.4],[96,-6,2.4],[74,50,2.4],[150,-44,2.4],[164,30,2.4],[196,-6,2.4]],a:[[.7,1,0],[3,-1,0]],d:4.8,x:-205,w:14},
  spark:{e:[[-60,0,3.4],[-8,-50,2.6],[2,46,2.6],[58,-10,2.6],[104,-60,2.6],[112,40,2.6],[156,-8,2.6]],a:[[.55,.8,0],[2.2,1,.05]],d:3.8,cr:1},
  aura:{e:[[-150,-70,1.8],[150,-70,1.8],[-160,40,1.8],[160,34,1.8],[-70,-120,1.8],[80,118,1.8],[-84,118,1.8],[84,-118,1.8]],a:[[.7,1,0],[3,-1,0]],d:4.8,x:-112,w:50},
  erupt:{e:[[-90,-10,1],[-40,8,1],[66,-52,4],[104,6,4],[62,58,4],[150,-50,4],[170,40,4]],a:[[.8,1,0]],d:4,x:-205,w:12,q:q=>{q.tEr=.5}},
  clone:{H:6,e:[[-60,0,5.4],[-6,4,5.4],[48,-4,5.4]],a:[[.6,1,0],[2.4,-1,0]],d:4},
  shura:{H:99,e:[[-60,0,99],[0,0,99],[60,0,99]],a:[[.6,1,0],[2.6,-1,0]],d:4.2,n:1,q:q=>q.later.push({t:1.7,f:()=>{q.p.hp=q.st.HP*.31;q.red=.22;q.shake=5}})},
  gold:{e:[[-90,0,.8],[-50,4,.8],[-10,-4,.8],[30,2,.8],[128,-78,2.6],[172,-10,2.6],[136,66,2.6]],a:[[.55,.8,0],[1.5,-1,0],[2.5,.9,0]],d:4.4,gd:1},
  tide:{H:34,e:[[-60,0,1.6],[-6,-34,28],[0,40,1.6],[60,-30,1.6],[70,34,28],[124,0,1.6],[170,-40,28],[176,42,1.6]],a:[[.55,.8,0]],d:3},
  gale:{H:34,e:[[20,-84,2.2],[86,-60,28],[130,0,2.2],[96,70,2.2],[22,86,28],[-30,-60,28],[-34,60,2.2]],a:[[.5,.9,0]],d:4.2},
  thorn:{H:34,e:[[-60,0,3.4],[-8,-44,28],[-2,40,1.2],[56,-4,3.4],[104,-52,1.2],[110,46,28]],a:[[.55,1,0]],d:3},
  fist:{H:34,e:[[-40,0,2.4],[20,-24,7],[34,40,28],[84,-8,7],[124,-46,28],[132,38,7],[176,-8,28]],a:[[1.15,1,0],[3.8,-1,.05]],d:5.5,cy:-26,x:-190,w:34,m:[1.9,3.3,-.35,.1],e2:[1.7,[[-250,-40,7],[-262,10,28],[-240,50,7],[250,-34,28],[262,30,7],[-290,-10,7]]]},
  warp:{H:34,e:[[-40,-70,1.6],[40,64,28],[84,-62,1.6],[140,30,1.6],[-20,76,1.6],[150,-60,28],[-100,30,28],[6,-14,1.6]],a:[[.55,.7,0],[2.4,-1,0]],d:3.8},
  sun:{H:34,e:[[-70,0,1],[-26,4,1],[18,-4,1],[60,4,1],[104,-60,3],[130,0,28],[108,58,3],[40,-76,28],[36,78,3]],a:[[.55,1,0]],d:3.6,q:q=>{q.snk=9}},
  all:{e:[[-60,-40,4],[-10,30,4],[44,-24,4],[96,40,4],[100,-60,4],[-40,80,4],[140,0,4]],a:[[.5,1,0],[1.5,-1,0],[2.5,1,0],[3.5,-1,0]],d:5,q:q=>{q.mtc=0}},
  haya:{e:[[-90,0,1],[-40,0,1],[10,0,1],[60,0,1],[110,-60,1],[60,-70,1],[10,-66,1],[-40,-62,1],[-90,64,1],[-30,66,1],[30,64,1]],a:[[.5,1,0],[1,-.9,-.35],[1.5,1,.75]],d:2.8},
 },
 HOW:{blast:['d',a=>a>3?'はじくと、走った道が燃え続ける<br>終わりに、三連の大爆発':a?'はじくと、走った道が爆発する<br>終わりに、三連の大爆発':'はじくと、走った道が爆発する'],tide:['d',a=>a>3?'はじくと、走った先から大波が八方へ走る':'はじくと、走った先へ大波が走る'],gale:['d',(a,n)=>a>3?`はじくたび、竜巻が${n}つ生まれる`:'はじくたび、竜巻がひとつ生まれる'],thorn:['d',(a,n)=>a>3?`はじいて止まった所で、<br>近くの敵${n}体に茨が二度咲く`:`はじいて止まった所で、<br>近くの敵${n}体に茨が咲く`],warp:['d',(a,n)=>`はじいたあと、弱った敵から${n}体を斬る<br>仕留めるたび、もう1体へ跳ぶ`],all:['d',(a,n)=>`はじくたび、集めた神器の技が${a?n+'つずつ':''}出る<br>4回ごとに、時が止まる`],icefoot:['d',a=>a>3?'はじいて止まると、見わたすかぎり凍る':'はじいて止まった所のまわりが凍る'],clone:['d',(a,n)=>a>3?`はじいたあと、影が同じ道を${n}度斬る`:'はじいたあと、影がもう一度斬る'],
  fist:['l',(a,n)=>a>3?`はじきや技で、骨の拳が${n}つ目を覚ます<br>敵が集まった所へ落ちる。次は2.4秒あと`:'はじきや技で、骨の拳が目を覚ます<br>敵が集まった所へ落ちる。次は2.4秒あと'],erupt:['l',(a,n)=>`はじきや技で、${a>3?SJ.funka[0]:sn('funka')}が目を覚ます<br>敵の足もとが噴火する。次は${n}秒あと`],turret:['l',(a,n)=>`はじきや技のあと2秒、<br>背中から矢を${a>3?n+'本ずつ':''}撃ち続ける`],aura:['l',a=>`はじきや技のあと2秒、<br>${a>3?'遠くの敵まで':'近くの敵を'}焼き続ける`],mirror:['l',(a,n)=>`はじきや技のあと2秒、<br>氷の鏡が${a>3?n+'枚':''}回って斬る`],star:['l',(a,n)=>`はじきや技のあと2秒、<br>札が${n}枚に増え${a>3?'、星も降る':'る'}`],chain:['l',(a,n)=>`はじきや技のあと2秒、<br>振るたびに、${a>3?'空から雷が降り、':'まわりの敵へ雷が走る'}${a>3?n+'体まで走る':''}`],dragon:['l',(a,n)=>`はじきや技のあと2秒、<br>突くたびに龍が${a>3?'八方へ':a?n+'匹':''}飛ぶ`],spark:['l',a=>a>3?'会心が必ず出る。はじきや技のあと2秒、<br>会心のたび、まわりの敵へ雷が走る':'はじきや技のあと2秒、<br>会心のたび、まわりの敵へ雷が走る'],
  moon:['l',(a,n)=>`はじきや技のあと2秒の間に倒すと、<br>黒い月になる${a?`（${n}個まで）`:''}`],soul:['l',(a,n)=>`はじきや技のあと2秒の間に倒すと、<br>魂が${a>3?n+'つ、':''}次の敵へ飛ぶ`],shatter:['l',(a,n)=>a>3?`はじいて斬るたび、一面が凍る<br>凍った敵を倒すと、氷の刃が${n}本`:a?`はじきや技のあと2秒の間に倒すと、<br>砕けて、氷の刃が${n}本`:'はじきや技のあと2秒の間に倒すと、<br>砕け散る'],sun:['l',(a,n)=>`はじきや技のあと2秒の間に、<br>${n}体倒すごとに太陽が落ちる`],
  dash2:['a','いつも効く。はじきが長く、強くなる'],shura:['a',a=>a>3?'いつも効く。無傷でも3割の力。<br>体力が減ると、すぐ最大へ':'いつも効く。体力が減るほど強くなる'],gold:['a',(a,n)=>`いつも効く。小判を拾うと、${a>3?n+'枚ずつ':''}敵へ飛ぶ`],guts:['a',(a,n)=>`いつも効く。倒れる一撃を一戦に${n}回耐える${a>3?'<br>そのたび、全回復する':''}`],haya:['a','いつも効く。倒すたび、3秒だけ強くなる']},
 DF:{e:[[-60,0,1.4],[-6,-30,1.4],[4,34,1.4],[60,0,1.4],[104,-44,1.4],[110,44,1.4]],a:[[.5,1,0],[2,-1,0]],d:3.6},
 html:(j,tr)=>{const it=JI.own(j),h=JI.how(it);/* 実演も説明も、持っている中でいちばん覚醒した品の姿（持っていなければ、もとの姿） */return`<div class="jdw"><canvas id="jdc" role="img" aria-label="${JI.fn(it)}の技の実演。${JI.d(it)}"></canvas><small>技の実演</small>${tr?'<button id="dmt">試し斬り</button>':''}</div>${h?`<p class="jdh">${jw(h[1])}</p>`:''}`},
 // 実演用の「戦い」と「記録」。どちらも、本物とは別の物
 mk(j,D){D.j=j;D.s=JIT.SC[J[j].pw]||JIT.DF;JIT.sw(D,()=>{
   S=Object.assign(fresh(),{intro:true,tut:0,lv:1,waza:{dash:1},jdex:D.jd,twk:1,tsh:1,tgu:1,tth:1,tdup:1,dg:1,area:0});D.S=S;
   const it=Object.assign(makeItem(1,4,{j}),D.aw?{aw:D.aw}:{}),w=it.k==='w'?it:Object.assign(makeItem(1,0,{k:'w',wt:'katana'}),{el:0});it.af=[];w.af=[];S.inv=[it,w];S.eq={w:w.id};if(it!==w)S.eq[it.k==='c'?'c1':it.k]=it.id;D.it=it;
   D.st=calc(S.eq);D.st.crit=D.s.cr?100:0;D.st.cb=[];D.st.cx={};D.st.hhs=[];D.st.hh=null;JIT.set(D)});return D},
 set(D){const s=D.s,X=WW/2,Y=WH/2,x0=s.x==null?-150:s.x;D.fk=null;D.e2=0;D.lt=-9;D.dh=false;D.t=0;D.i=0;D.wait=0;D.z=0;
  g={tor:[],snk:0,kq:[],first:false,area:0,dg:1,lv:1,t:0,st:D.st,boon:{},p:{x:X+x0,y:Y,hp:D.st.HP,face:1,ang:0,at:.6,inv:9,anim:0,sw:0,ult:0,after:0,still:0,combo2:0,guts:2,vx:0,vy:0},en:[],sh:[],ps:[],fx:[],num:[],dr:[],zn:[],tr:[],moons:[],later:[],wave:9,q:[],spawnT:0,kills:0,combo:0,ct:0,maxCombo:0,nf:999,fev:0,loot:[],gold:0,xp:0,lv0:1,shake:0,slow:0,stop:0,cam:{x:X,y:Y+(s.cy||0)},over:0,call:null,tTur:0,tEr:3,mir:0,boss:null,wl:[],ki:0,mkN:0,om:null,frag:0,state:'play',flash:0,nj:[],hl:[],esc:1,rf:1};
  JIT.put(D,s.e);g.fx=[];
  if(s.q)s.q(g);D.g=g},
 put(D,L){const p=g.p,X=WW/2,Y=WH/2;for(const [x,y,h] of L){const e=spawnE(D.et[g.en.length%D.et.length],X+x,Y+y);e.hp=D.st.ATK*h;e.max=D.st.ATK*Math.max(h,D.s.H||5);e.sit=1;e.sh=0;e.born=0;e.face=X+x<p.x?1:-1}},
 // 1コマの間だけ、本物を実演用に差しかえる。何があっても、かならず元に戻す
 sw(D,f){const o=[g,S,NOSAVE,SIM,AC,cx,VW,VH,SC,DPR,LOAN,LX,KQ,OMQ,TM,mood,inp.on,inp.kx,inp.ky,SRC,GRE],q=[coach,toast,combos,cutin,getItem,dropItem,hitFx,pinTick,musLow,hud,finish],n=()=>{},a=D.ar,ga=IM.g0,wi=D.sk&&IM[D.sk];
  try{NOSAVE=true;SIM=false;AC=null;LOAN=null;LX=null;KQ=null;OMQ=null;TM=null;inp.on=false;inp.kx=inp.ky=0;coach=toast=combos=cutin=getItem=dropItem=pinTick=musLow=hud=finish=n;hitFx=()=>{g.shake=14;g.red=.25;g.stop=.12};
   if(D.g)g=D.g;else g=null;if(D.S)S=D.S;if(D.cx){cx=D.cx;DPR=D.dp;VW=JIT.VW;SC=D.w/VW;VH=D.h/SC}if(a!=null&&IM['g'+a])IM.g0=IM['g'+a];if(wi&&wi.ok)IM[D.sk]=JIT.sil(D.sk,wi);
   return f()}finally{[g,S,NOSAVE,SIM,AC,cx,VW,VH,SC,DPR,LOAN,LX,KQ,OMQ,TM,mood,inp.on,inp.kx,inp.ky,SRC,GRE]=o;[coach,toast,combos,cutin,getItem,dropItem,hitFx,pinTick,musLow,hud,finish]=q;IM.g0=ga;if(wi)IM[D.sk]=wi}},
 SIL:{},
 sil(k,im){if(JIT.SIL[k])return JIT.SIL[k];const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#1a1024';x.fillRect(0,0,c.width,c.height);c.ok=1;return JIT.SIL[k]=c},
 tick(D,dt){const s=D.s,p=g.p;D.t+=dt;
  S.tut=0;for(const e of g.en){e.sit=1;if(s.w&&e.frz<=0&&!e.dead){const dx=p.x-e.x,dy=p.y-e.y,l=Math.hypot(dx,dy)||1;if(l>40){e.x+=dx/l*s.w*dt;e.y+=dy/l*s.w*dt}e.face=dx<0?-1:1}}
  if(!s.gu||D.wait!==1)p.inv=9;if(s.gu){if(!D.wait&&D.t>.6){D.wait=1;zone(p.x,p.y,74,.8,0,'#ff5a3a')}else if(D.wait===1&&D.t>1.38){D.wait=2;p.inv=0;hurtP(D.st.HP*2,p.x,p.y-60,'zone',1,'')}}
  while(D.i<s.a.length&&D.t>=s.a[D.i][0]){const [,x0,y]=s.a[D.i++],x=(p.x-g.cam.x)*x0>50?-x0:x0,l=Math.hypot(x,y);
   dash(x,y);D.fk=[D.t,x/l,y/l]}
  if(s.e2&&!D.e2&&D.t>=s.e2[0]){D.e2=1;JIT.put(D,s.e2[1])}
  if(s.m&&!p.dash&&D.t>s.m[0]&&D.t<s.m[1]){inp.kx=s.m[2];inp.ky=s.m[3]}
  step(dt);inp.kx=inp.ky=0;if(D.dh&&!p.dash)D.lt=g.t;D.dh=!!p.dash;g.cam.x=WW/2;g.cam.y=WH/2+(s.cy||0);p.ult=0;if(!s.gu)g.call=null;g.num=s.n?g.num.filter(n=>!n.lab):[];if(!s.gd)g.dr=[];
  if(!g.en.length)D.z+=dt;if(D.t>s.d||D.z>(s.z||.75)||g.state!=='play')JIT.set(D)},
 /* 指の動きと、神器の目覚め（窓の中だけの印。本編の画面には出さない）
    ・右下の指：弾く少し前に現れて、弾く向きへすべる
    ・左下の神器：弾くまでは暗く、目を覚ますと金に光る。まわりの輪は、目を覚ましている残り（2秒） */
 ov(D){const w=D.w,h=D.h,k=JIT.HOW[J[D.j].pw],s=D.s,p=g.p;cx.save();cx.setTransform(D.dp,0,0,D.dp,0,0);cx.globalCompositeOperation='source-over';
  {const n=s.a.find(q=>q[0]>D.t&&q[0]-D.t<.42),f=D.fk&&D.t-D.fk[0]<.34?D.fk:null;if(n||f){let dx,dy,q,a;if(f){[,dx,dy]=f;q=clamp((D.t-f[0])/.16,0,1);a=clamp((.34-(D.t-f[0]))/.14,0,1)}else{const x=(p.x-g.cam.x)*n[1]>50?-n[1]:n[1],l=Math.hypot(x,n[2]);dx=x/l;dy=n[2]/l;q=0;a=clamp((D.t-n[0]+.42)/.16,0,1)}
   const L=54,X=w*.5-dx*L/2,Y=h-24-dy*L/2,x=X+dx*L*(1-(1-q)**2),y=Y+dy*L*(1-(1-q)**2);cx.globalAlpha=a;if(q>0){const G=cx.createLinearGradient(X,Y,x,y);G.addColorStop(0,'rgba(255,255,255,0)');G.addColorStop(1,'rgba(255,255,255,.85)');cx.strokeStyle=G;cx.lineCap='round';cx.lineWidth=9;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(x,y);cx.stroke()}
   cx.fillStyle='rgba(12,9,10,.55)';cx.beginPath();cx.arc(x,y,14,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,q>0?9:9+3*(1-a),0,TAU);cx.fill()}}
  {const im=IM[iicon(D.it).slice(4,-5)],al=k&&k[0]==='a',L=k&&k[0]==='l'?clamp(((g.wk||0)-g.t)/WAKET,0,1):0,on=al?1:L>0?1:clamp(1-(g.t-D.lt-.25)/.5,0,1)*(D.lt>0?1:0),X=34,Y=h-34,r=24;D.on=on;
   cx.globalAlpha=1;cx.fillStyle='rgba(70,62,68,.86)';cx.beginPath();cx.arc(X,Y,r,0,TAU);cx.fill();if(on){cx.globalAlpha=on*.75;const G=cx.createRadialGradient(X,Y,4,X,Y,r+12);G.addColorStop(0,'rgba(255,214,120,.95)');G.addColorStop(.6,'rgba(255,170,60,.45)');G.addColorStop(1,'rgba(255,150,40,0)');cx.fillStyle=G;cx.beginPath();cx.arc(X,Y,r+12,0,TAU);cx.fill()}
   if(im&&im.ok){const q=S.jdex[D.j]?im:JIT.sil(iicon(D.it).slice(4,-5),im),z=36*Math.min(1/im.width,1/im.height);cx.globalAlpha=on?1:S.jdex[D.j]?.55:.9;cx.drawImage(q,X-im.width*z/2,Y-im.height*z/2,im.width*z,im.height*z)}
   cx.globalAlpha=1;cx.lineWidth=3;cx.strokeStyle='rgba(246,234,210,.28)';cx.beginPath();cx.arc(X,Y,r,0,TAU);cx.stroke();if(on){cx.strokeStyle='#ffd27a';cx.beginPath();cx.arc(X,Y,r,-TAU/4,-TAU/4+TAU*(L||1));cx.globalAlpha=L?1:on;cx.stroke()}}
  cx.restore()},
 go(j){JIT.stop();const c=$('#jdc');if(!c)return;const w=J[j].mo||j==='mumei'?{any:1}:where(j),A0=!w.any&&unlocked(w.a)?w.a:clamp(S.area,0,ch2()?11:5),jd={...S.jdex};if(!KO.some(k=>jd[JP(k)]))jd.homura=1;if(A0>5)loadC2();
  try{const D=JIT.mk(j,{aw:JI.own(j).aw||0,ar:A0,et:A[A0].e.slice(0,3),jd,sk:!S.jdex[j]&&J[j].k==='w'?iicon({j}).slice(4,-5):null});JIT.D=D;D.c=c;const r=c.getBoundingClientRect();D.w=r.width||330;D.h=r.height||180;D.dp=Math.min(2,devicePixelRatio||1);c.width=Math.round(D.w*D.dp);c.height=Math.round(D.h*D.dp);D.cx=c.getContext('2d');let last=0,out=0;
   const loop=n=>{if(JIT.D!==D)return;if(!c.isConnected||$('#dt').hidden){JIT.stop();return}requestAnimationFrame(loop);if(document.hidden){last=0;return}if(!last){last=n;return}const d=n-last;if(d<30)return;last=n;
    if(!(out++%15)){const q=c.getBoundingClientRect();D.off=q.bottom<4||q.top>innerHeight-4}if(D.off)return;
    try{JIT.sw(D,()=>{JIT.tick(D,Math.min(.034,d/1000));draw();JIT.ov(D);D.g=g;D.n=(D.n||0)+1})}catch(e){JIT.er=e;JIT.stop();c.parentNode.hidden=true}};requestAnimationFrame(loop)}
  catch(e){JIT.er=e;JIT.stop();c.parentNode.hidden=true}},
 stop(){JIT.D=null}};
