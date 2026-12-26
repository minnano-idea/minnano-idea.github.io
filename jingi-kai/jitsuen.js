'use strict';
/* 神器の実演（第7版）：詳細の画面の小窓で、その神器の技を、本物のしくみ（step・draw・KF）で動かして見せる。
   ・本物の戦いは始めない。戦い（g）・記録（S）・描く先（cx）などを、1コマの間だけ「実演用」に差しかえ、すぐ元に戻す
     → 装備・狙い・危険度・所持品・戦績・保存には、何も残らない（保存は NOSAVE で止める。画面の部品をさわる関数も止める）
   ・窓を閉じる、別の画面が開く、裏へ回る、と描くのをやめる
   ・主と、進化した後の姿は出さない。まだ見ぬ武器は、影の形のまま手に持つ */
const JIT={
 D:null,VW:440,
 // 神器ごとの見せ場。e＝敵の置き場所 [x, y, かたさ（攻撃力の何倍か）]　a＝弾く時 [秒, x, y]　d＝1回の長さ
 G:(x,y,nx,ny,h,s=54)=>{const o=[];for(let i=0;i<nx;i++)for(let k=0;k<ny;k++)o.push([x+i*s+(k%2)*s*.4,y+(k-(ny-1)/2)*s*.82,h]);return o},
 SC:{
  blast:{e:[[-60,0,2.2],[0,0,2.2],[60,0,2.2],[-30,-54,1.6],[36,-58,1.6],[-24,54,1.6],[42,56,1.6],[96,-8,2]],a:[[.55,1,0],[2.3,-1,.06]],d:3.9},
  shatter:{e:[[-50,0,1],[4,6,1],[60,-4,1],[0,-62,1.1],[62,-64,1.1],[8,64,1.1],[72,62,1.1],[122,2,1.1],[130,-62,1.1]],a:[[.55,1,0]],d:3.2},
  chain:{e:[[-70,-8,3],[-16,-46,3],[34,-14,3],[-10,44,3],[78,40,3],[92,-52,3],[136,0,3]],a:[[.5,.5,0],[2.4,1,0]],d:4,x:-150},
  dragon:{e:[[-40,0,1.1],[6,-6,1.1],[56,4,1.1],[104,-2,1.1],[150,4,1.1],[60,-56,1.1],[62,44,1.1]],a:[[.5,.22,0],[2.4,.22,0]],d:4,x:-172},
  moon:{e:[[-70,0,1],[-24,4,1],[22,-4,1],[-60,-86,3],[40,-90,3],[-40,88,3],[60,84,3],[124,-30,3],[128,40,3]],a:[[.5,1,0],[2.2,-.6,.1]],d:4.4},
  star:{e:[[-20,-60,2.2],[24,-20,2.2],[30,36,2.2],[-14,70,2.2],[84,-54,2.2],[92,8,2.2],[86,64,2.2],[140,-20,2.2]],a:[[.5,.2,0],[2.4,.2,0]],d:4,x:-140},
  dash2:{e:[[-120,0,1],[-70,2,1],[-20,-3,1],[30,3,1],[80,-2,1],[130,2,1]],a:[[.6,1,0]],d:2.9,x:-190},
  soul:{e:[[-80,0,1],[-34,4,1],[12,-4,1],[90,-74,2],[136,-20,2],[126,56,2],[40,82,2],[30,-88,2]],a:[[.55,1,0]],d:3.6},
  guts:{e:[[-90,-46,3],[90,-46,3],[-96,40,3],[96,40,3],[0,-92,3],[0,90,3],[150,0,3],[-150,0,3]],a:[],d:3.8,x:0,gu:1},
  icefoot:{e:[[-34,-70,13],[24,-56,13],[86,-66,13],[126,-6,13],[88,58,13],[26,62,13],[-34,64,13]],a:[[.55,.9,0],[2.1,-1,0]],d:3.7},
  mirror:{e:[[-150,-70,1.2],[150,-70,1.2],[-160,30,1.2],[160,34,1.2],[-70,-120,1.2],[80,118,1.2],[-84,118,1.2],[84,-118,1.2]],a:[[.3,.01,0],[2,.01,0]],d:4,x:0,w:62},
  turret:{e:[[30,-50,1.8],[70,0,1.8],[46,54,1.8],[120,-40,1.8],[134,34,1.8]],a:[[.4,.1,0],[2.2,.1,0]],d:4,x:-160},
  spark:{e:[[-60,0,3.4],[-8,-50,2.6],[2,46,2.6],[58,-10,2.6],[104,-60,2.6],[112,40,2.6],[156,-8,2.6]],a:[[.55,.8,0],[2.2,1,.05]],d:3.8,cr:1},
  aura:{e:[[-150,-70,1.8],[150,-70,1.8],[-160,40,1.8],[160,34,1.8],[-70,-120,1.8],[80,118,1.8],[-84,118,1.8],[84,-118,1.8]],a:[[.3,.01,0],[2,.01,0]],d:4,x:0,w:70},
  erupt:{e:[[-60,-50,4],[0,-10,4],[60,-60,4],[110,10,4],[40,60,4],[-30,64,4]],a:[[.4,.15,0]],d:3.2,x:-150,q:q=>{q.tEr=.75}},
  clone:{e:[[-60,0,5.4],[-6,4,5.4],[48,-4,5.4]],a:[[.6,1,0],[2.4,-1,0]],d:4},
  shura:{e:[[-60,0,99],[0,0,99],[60,0,99]],a:[[.6,1,0],[2.6,-1,0]],d:4.2,n:1,q:q=>q.later.push({t:1.7,f:()=>{q.p.hp=q.st.HP*.31;q.red=.22;q.shake=5}})},
  gold:{e:[[-90,0,.8],[-50,4,.8],[-10,-4,.8],[30,2,.8],[128,-78,2.6],[172,-10,2.6],[136,66,2.6]],a:[[.55,.8,0],[1.5,-1,0],[2.5,.9,0]],d:4.4,gd:1},
  tide:{e:[[-60,0,1.6],[-6,-34,1.6],[0,40,1.6],[60,-30,1.6],[70,34,1.6],[124,0,1.6],[170,-40,1.6],[176,42,1.6]],a:[[.55,.8,0]],d:3},
  gale:{e:[[20,-84,2.2],[86,-60,2.2],[130,0,2.2],[96,70,2.2],[22,86,2.2],[-30,-60,2.2],[-34,60,2.2]],a:[[.5,.9,0]],d:4.2},
  thorn:{e:[[-60,0,3.4],[-8,-44,3.4],[-2,40,3.4],[56,-4,3.4],[104,-52,3.4],[110,46,3.4]],a:[[.55,1,0]],d:3},
  fist:{e:[[-60,-24,2.6],[-26,18,2.6],[-64,58,2.6],[4,-36,2.6],[10,54,2.6],[98,-36,2.6],[134,14,2.6],[92,52,2.6],[158,-34,2.6]],a:[[.35,.1,0],[2.4,.1,0]],d:4.1,cy:-26,x:-150,q:q=>{q.tFi=.75}},
  warp:{e:[[-40,-70,1.6],[40,64,1.6],[84,-62,1.6],[140,30,1.6],[-20,76,1.6],[150,-60,1.6]],a:[[.55,.7,0],[2.4,-1,0]],d:3.8},
  sun:{e:[[-70,0,1],[-26,4,1],[18,-4,1],[60,4,1],[104,-60,3],[130,0,3],[108,58,3],[40,-76,3],[36,78,3]],a:[[.55,1,0]],d:3.6,q:q=>{q.snk=9}},
  all:{e:[[-60,-40,4],[-10,30,4],[44,-24,4],[96,40,4],[100,-60,4],[-40,80,4],[140,0,4]],a:[[.5,1,0],[1.5,-1,0],[2.5,1,0],[3.5,-1,0]],d:5,q:q=>{q.mtc=0}},
  haya:{e:[[-90,0,1],[-40,0,1],[10,0,1],[60,0,1],[110,-60,1],[60,-70,1],[10,-66,1],[-40,-62,1],[-90,64,1],[-30,66,1],[30,64,1]],a:[[.5,1,0],[1,-.9,-.35],[1.5,1,.75]],d:2.8},
 },
 DF:{e:[[-60,0,1.4],[-6,-30,1.4],[4,34,1.4],[60,0,1.4],[104,-44,1.4],[110,44,1.4]],a:[[.5,1,0],[2,-1,0]],d:3.6},
 html:(j,tr)=>`<div class="jdw"><canvas id="jdc" role="img" aria-label="${J[j].n}の技の実演。${J[j].d}"></canvas><small>技の実演</small>${tr?'<button id="dmt">試し斬り</button>':''}</div>`,
 // 実演用の「戦い」と「記録」。どちらも、本物とは別の物
 mk(j,D){D.j=j;D.s=JIT.SC[J[j].pw]||JIT.DF;JIT.sw(D,()=>{
   S=Object.assign(fresh(),{intro:true,tut:0,lv:1,waza:{dash:1},jdex:D.jd,twk:1,tsh:1,tgu:1,tth:1,tdup:1,dg:1,area:0});D.S=S;
   const it=makeItem(1,4,{j}),w=it.k==='w'?it:Object.assign(makeItem(1,0,{k:'w',wt:'katana'}),{el:0});it.af=[];w.af=[];S.inv=[it,w];S.eq={w:w.id};if(it!==w)S.eq[it.k==='c'?'c1':it.k]=it.id;D.it=it;
   D.st=calc(S.eq);D.st.crit=D.s.cr?100:0;D.st.cb=[];D.st.cx={};D.st.hhs=[];D.st.hh=null;JIT.set(D)});return D},
 set(D){const s=D.s,X=WW/2,Y=WH/2,x0=s.x==null?-150:s.x;D.t=0;D.i=0;D.wait=0;D.z=0;
  g={tor:[],snk:0,kq:[],first:false,area:0,dg:1,lv:1,t:0,st:D.st,boon:{},p:{x:X+x0,y:Y,hp:D.st.HP,face:1,ang:0,at:.6,inv:9,anim:0,sw:0,ult:0,after:0,still:0,combo2:0,guts:2,vx:0,vy:0},en:[],sh:[],ps:[],fx:[],num:[],dr:[],zn:[],tr:[],moons:[],later:[],wave:9,q:[],spawnT:0,kills:0,combo:0,ct:0,maxCombo:0,nf:999,fev:0,loot:[],gold:0,xp:0,lv0:1,shake:0,slow:0,stop:0,cam:{x:X,y:Y+(s.cy||0)},over:0,call:null,tTur:0,tEr:3,mir:0,boss:null,wl:[],ki:0,mkN:0,om:null,frag:0,state:'play',flash:0,nj:[],hl:[],esc:1,rf:1};
  for(const [x,y,h] of s.e){const e=spawnE(D.et[g.en.length%D.et.length],X+x,Y+y);e.max=e.hp=D.st.ATK*h;e.sit=1;e.sh=0;e.born=0;e.face=x<x0?1:-1}g.fx=[];
  if(s.q)s.q(g);D.g=g},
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
   if(l<.3){/* その場で神器を起こすだけの、短いはじき */p.ang=0;p.face=1;wake();p.sw=.6;g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.35,c:'#ffd85a',z:70})}else dash(x,y)}
  step(dt);g.cam.x=WW/2;g.cam.y=WH/2+(s.cy||0);p.ult=0;if(!s.gu)g.call=null;g.num=s.n?g.num.filter(n=>!n.lab):[];if(!s.gd)g.dr=[];
  if(!g.en.length)D.z+=dt;if(D.t>s.d||D.z>(s.z||.75)||g.state!=='play')JIT.set(D)},
 go(j){JIT.stop();const c=$('#jdc');if(!c)return;const w=J[j].mo||j==='mumei'?{any:1}:where(j),A0=!w.any&&unlocked(w.a)?w.a:clamp(S.area,0,ch2()?11:5),jd={...S.jdex};if(!KO.some(k=>jd[JP(k)]))jd.homura=1;if(A0>5)loadC2();
  try{const D=JIT.mk(j,{ar:A0,et:A[A0].e.slice(0,3),jd,sk:!S.jdex[j]&&J[j].k==='w'?iicon({j}).slice(4,-5):null});JIT.D=D;D.c=c;const r=c.getBoundingClientRect();D.w=r.width||330;D.h=r.height||180;D.dp=Math.min(2,devicePixelRatio||1);c.width=Math.round(D.w*D.dp);c.height=Math.round(D.h*D.dp);D.cx=c.getContext('2d');let last=0,out=0;
   const loop=n=>{if(JIT.D!==D)return;if(!c.isConnected||$('#dt').hidden){JIT.stop();return}requestAnimationFrame(loop);if(document.hidden){last=0;return}if(!last){last=n;return}const d=n-last;if(d<30)return;last=n;
    if(!(out++%15)){const q=c.getBoundingClientRect();D.off=q.bottom<4||q.top>innerHeight-4}if(D.off)return;
    try{JIT.sw(D,()=>{JIT.tick(D,Math.min(.034,d/1000));draw();D.g=g;D.n=(D.n||0)+1})}catch(e){JIT.er=e;JIT.stop();c.parentNode.hidden=true}};requestAnimationFrame(loop)}
  catch(e){JIT.er=e;JIT.stop();c.parentNode.hidden=true}},
 stop(){JIT.D=null}};
