/* 神器合戦の「技」：攻撃の動き・効き目の絵・仲間ごとの「とっておき」・カイの神器。
   仲間を足すときは W に1行足すだけ（ないときは役割から自動で決まる）。強さの計算は gassen.js にある（KZ の数字だけは gassen.js の slash が使う） */
window.GWAZA=(()=>{
'use strict';
const TA=Math.PI*2,R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,out=x=>1-Math.pow(1-x,3),io=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,lp=(a,b,t)=>a+(b-a)*t;
let im=()=>null;const ok=i=>i&&i.complete&&(i.naturalWidth||i.width),nW=i=>i.naturalWidth||i.width,nH=i=>i.naturalHeight||i.height;

// ===== 体の動き =====
// W：振りかぶりの終わりの形　S：当たった瞬間の形　どちらも [前へ, 上へ, かたむき, 横のび, 縦のび]（大きさ1＝体1つぶん）
// ho：当たりの形で止まる割合　tn：回る数　jt：ふるえ　gh：残像　al：消えて現れる
const M={
 // 木刀：足をふんばって、体ごと受け止めて押し返す　刀：一歩ふみこんで、すばやく　焔喰：火がふくらんでから、大きく　札：お札を高くかまえて、前へ　魂灯：灯りをためて、ふわっと
 brace:{W:[-.12,0,-.2,1.12,.88],S:[.34,0,.2,1.24,.88],ho:.56},
 step:{W:[-.36,0,-.46,.88,1.1],S:[.86,.05,.62,1.24,.88],ho:.3,gh:1},
 blaze:{W:[-.14,-.02,-.5,1.06,.92],S:[.52,.12,.72,1.12,1.06],ho:.5,gh:1},
 fuda:{W:[-.14,.12,-.34,.9,1.14],S:[.24,.02,.4,1.12,.92],ho:.5},
 tomo:{W:[-.04,.04,-.1,1.08,.92],S:[.06,.2,.08,.94,1.12],ho:.62},
 cut:{W:[-.2,0,-.6,.96,1.05],S:[.46,.05,.8,1.1,.95],gh:1},
 smash:{W:[-.05,.85,-1,1.06,1.14],S:[.34,-.02,.6,1.32,.72],ho:.52},
 stab:{W:[-.38,0,-.12,.84,1.06],S:[.7,.03,.1,1.36,.86],ho:.34,gh:1},
 spin:{W:[-.12,0,-.6,.98,1],S:[.34,.14,0,1.08,1.02],tn:2,ho:.6,gh:1},
 roll:{W:[-.3,.06,-.8,.92,1.02],S:[.85,.08,0,1,1],tn:1,ho:.4,gh:1},
 press:{W:[.35,1.7,.1,.88,1.18],S:[.5,-.02,0,1.34,.7],ho:.5},
 kick:{W:[-.32,.2,.3,.88,1.04],S:[.95,.3,-.55,1.34,.84],ho:.34,gh:1},
 toss:{W:[-.14,0,-.45,.95,1.05],S:[.16,.04,.45,1.08,.96]},
 cast:{W:[0,.24,0,.92,1.14],S:[.05,.14,0,1.18,.96],ho:.6,jt:.012},
 shout:{W:[-.18,0,-.25,.86,1.12],S:[.14,.05,.1,1.3,1.14],ho:.62,jt:.03},
 punch:{W:[-.16,0,-.3,.94,1.02],S:[.44,.06,.15,1.12,.96],ho:.66,jab:4,gh:1},
 bite:{W:[-.26,0,-.24,.84,1.12],S:[.68,.18,.38,1.24,.9],ho:.3},
 dive:{W:[-.2,.85,-.35,.94,1.06],S:[.75,.04,.8,1.24,.88],ho:.3,gh:1},
 charge:{W:[-.46,0,-.16,.82,1.1],S:[.95,.03,.14,1.34,.84],ho:.32,gh:1},
 grow:{W:[-.12,-.02,-.25,.78,.78],S:[.4,0,.2,2,2],ho:.5},
 dance:{W:[0,.1,-.4,1,1],S:[.1,.2,.2,1.1,1.1],tn:1,ho:.7},
 slide:{W:[-.45,0,-.35,.94,1],S:[1.5,0,-.6,1.3,.78],ho:.42,gh:1},
 warp:{W:[0,0,0,.1,1.5],S:[1.25,.3,.6,1.15,1],ho:.45,al:1},
 koshi:{W:[-.28,.12,-1.05,1,1.06],S:[.4,-.02,.95,1.06,.92],ho:.86,jt:.035},
 fly:{W:[-.1,1.9,-.25,.86,1.2],S:[.6,.02,.6,1.2,.86],ho:.36,gh:1},
 achoo:{W:[-.1,0,-.75,1.14,1.16],S:[-.42,0,.4,1.36,.8],ho:.36},
 push:{W:[-.2,0,-.1,.9,1.04],S:[.62,0,.05,1.22,.98],ho:.6,jab:2}};
// ph＝-1〜0：振りかぶり、0〜1：当たったあと
function pose(mv,ph,now){const m=M[mv]||M.cut,W=m.W,S=m.S,P=[0,0,0,1,1],Z=[0,0,0,1,1];let r=0,al=1;
 if(ph<0){const w=out(1+ph);for(let i=0;i<5;i++)P[i]=lp(Z[i],W[i],w);if(m.al)al=1-w}
 else{const ho=m.ho||.42,h=ph;if(h<.16){const q=out(h/.16);for(let i=0;i<5;i++)P[i]=lp(W[i],S[i],q)}else if(h<ho)for(let i=0;i<5;i++)P[i]=S[i];else{const q=io((h-ho)/(1-ho));for(let i=0;i<5;i++)P[i]=lp(S[i],Z[i],q)}
  if(m.tn)r=TA*m.tn*out(cl(h/Math.max(ho,.4),0,1));if(m.jt&&h<ho)P[0]+=Math.sin(now*70)*m.jt*2;if(m.jab&&h<ho){const j=Math.abs(Math.sin(h/ho*Math.PI*m.jab));P[0]*=.25+.75*j;P[3]=lp(1,S[3],j)}if(m.al)al=h<.05?.2:1}
 return {fw:P[0],up:P[1],r:P[2]+r,sx:P[3],sy:P[4],al,gh:m.gh&&ph>=0&&ph<.4?1:0}}

// ===== 効き目の絵 =====
// f：{e:種類, x,y:出す所, x2,y2:相手の所, fc:向き(1右,-1左), up:進む向き(-1奥,1手前), s:大きさ, c:色, im:絵, t, d}　t<0 のあいだは待つ
// q：{X(x,y),Y(y),Z(y):その場所の体の大きさ, W,H, now}
const spr=(c,k,x,y,h,o={})=>{const cu=window.UG&&UG.on?UG.fxi(k):null,i=cu||im(k);if(!ok(i))return;const w=h*nW(i)/nH(i);c.save();c.translate(x,y);if(o.r)c.rotate(o.r);if(o.fx)c.scale(o.fx,1);if(o.sx)c.scale(o.sx,o.sy||1);if(o.a!=null)c.globalAlpha=o.a;if(o.add&&!cu)c.globalCompositeOperation='lighter';c.drawImage(i,-w/2,o.ft?-h:-h/2,w,h);c.restore()};
const GLOW=k=>/^x[u]?\d/.test(k);
const E={
 // 三日月の斬りあと
 arc(c,f,q,p){const z=q.Z(f.y)*f.s,e=out(cl(p*1.9,0,1)),x=q.X(f.x,f.y)+f.fc*.28*z,y=q.Y(f.y,f.x)-.5*q.Z(f.y);c.save();c.translate(x,y);c.scale(f.fc,1);c.rotate(f.r||0);c.globalAlpha=1-p*p;const a1=-2+3.5*e,a0=a1-2.3*(1-.5*p);for(const [k,l] of [[.34,f.c],[.15,'#fff']]){c.fillStyle=l;c.beginPath();c.arc(0,0,.86*z,a0,a1);c.arc(-.1*z,.05*z,(.86-k)*z,a1,a0,true);c.closePath();c.fill()}c.restore()},
 // つき
 thr(c,f,q,p){const z=q.Z(f.y)*f.s,x0=q.X(f.x,f.y),y0=q.Y(f.y,f.x)-.45*q.Z(f.y),x1=q.X(f.x2,f.y2),y1=q.Y(f.y2,f.x2)-.4*q.Z(f.y2),L=Math.hypot(x1-x0,y1-y0)+.5*z,a=Math.atan2(y1-y0,x1-x0),e=out(cl(p*3,0,1));c.save();c.translate(x0,y0);c.rotate(a);c.globalAlpha=1-p*p;for(const [k,l] of [[.2,f.c],[.09,'#fff']]){c.fillStyle=l;c.beginPath();c.moveTo(0,-k*z*.3);c.lineTo(L*e*.72,-k*z);c.lineTo(L*e+.2*z,0);c.lineTo(L*e*.72,k*z);c.lineTo(0,k*z*.3);c.closePath();c.fill()}c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;for(const d of [-.32,.32]){c.beginPath();c.moveTo(L*.2,d*z);c.lineTo(L*(.4+.5*e),d*z);c.stroke()}c.restore()},
 // 当たった星
 spk(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2),y=q.Y(f.y2,f.x2)-.45*q.Z(f.y2),r=z*(.2+.42*out(p));c.save();c.translate(x,y);c.rotate(f.r||0);c.globalAlpha=1-p*p;for(const [k,l] of [[1,f.c],[.6,'#fff']]){c.fillStyle=l;c.beginPath();for(let i=0;i<16;i++){const a=i/16*TA,g=r*k*(i%2?.42:1+.25*(i%4===0));c.lineTo(Math.cos(a)*g,Math.sin(a)*g)}c.closePath();c.fill()}c.restore()},
 // 地ひびき
 shk(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2),y=q.Y(f.y2,f.x2),e=out(p);c.save();c.translate(x,y);c.globalAlpha=1-p;c.lineWidth=z*.16*(1-p)+1;c.strokeStyle=f.c;c.beginPath();c.ellipse(0,0,z*(.3+1.1*e),z*(.1+.38*e),0,0,TA);c.stroke();c.strokeStyle='rgba(20,8,10,.8)';c.lineWidth=Math.max(2,z*.05);for(let i=0;i<7;i++){const a=i/7*TA+.4,l=z*(.35+.4*((i*37)%10)/10)*Math.min(1,p*5);c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*l*.5+4,Math.sin(a)*l*.2);c.lineTo(Math.cos(a)*l,Math.sin(a)*l*.4);c.stroke()}c.fillStyle='rgba(230,210,180,.8)';for(let i=0;i<8;i++){const a=i/8*TA,l=z*(.4+.9*e);c.beginPath();c.arc(Math.cos(a)*l,Math.sin(a)*l*.35-z*.35*Math.sin(p*Math.PI),z*.12*(1-p*.6),0,TA);c.fill()}c.restore()},
 // 飛ぶもの（絵か、光の玉）
 prj(c,f,q,p){const z0=q.Z(f.y),z=z0*f.s*.62,e=p,x0=q.X(f.x,f.y)+f.fc*.3*z0,y0=q.Y(f.y,f.x)-.5*z0,x1=q.X(f.x2,f.y2)+(f.ox||0)*z0,y1=q.Y(f.y2,f.x2)-.4*q.Z(f.y2),hi=(f.hi==null?.5:f.hi)*z0*4*e*(1-e),x=lp(x0,x1,e)+(f.cv||0)*z0*Math.sin(e*Math.PI),y=lp(y0,y1,e)-hi;if(f.im){for(let i=2;i>0;i--){const b=Math.max(0,e-i*.09),hb=(f.hi==null?.5:f.hi)*z0*4*b*(1-b);spr(c,f.im,lp(x0,x1,b)+(f.cv||0)*z0*Math.sin(b*Math.PI),lp(y0,y1,b)-hb,z*.9,{r:(f.sp||0)*b*TA+(f.r||0),a:.28/i,add:1})}spr(c,f.im,x,y,z,{r:(f.sp||0)*e*TA+(f.r||0)})}else{c.save();c.lineCap='round';for(const [w,l,a] of [[.3,f.c,.45],[.18,f.c,.9],[.09,'#fff',1]]){c.globalAlpha=a;c.strokeStyle=l;c.lineWidth=z*w*2;const b=Math.max(0,e-.24),hb=(f.hi==null?.5:f.hi)*z0*4*b*(1-b);c.beginPath();c.moveTo(lp(x0,x1,b)+(f.cv||0)*z0*Math.sin(b*Math.PI),lp(y0,y1,b)-hb);c.lineTo(x,y);c.stroke()}c.restore()}},
 // 空から落ちる
 fal(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2),y=q.Y(f.y2,f.x2),k=f.ld/f.d,b=p<k;const h=b?(1-Math.pow(p/k,2))*z*3.2:0,a=b?1:1-Math.pow((p-k)/(1-k),2);c.fillStyle='rgba(0,0,0,'+(b?.35*p/k:.35*a)+')';c.beginPath();c.ellipse(x,y,z*.5*(b?.4+.6*p/k:1),z*.14,0,0,TA);c.fill();const sq=b?1:1-.18*Math.sin(cl((p-k)/(1-k)*3,0,1)*Math.PI);spr(c,f.im,x,y-h+z*.06,z*1.25,{ft:1,r:f.r||0,a,sx:2-sq,sy:sq})},
 // 地面から生える
 ris(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2)+(f.ox||0)*z,y=q.Y(f.y2,f.x2)+z*.1,g=out(cl(p*3.4,0,1)),a=p<.55?1:1-(p-.55)/.45;spr(c,f.im,x,y,z*1.15*(.3+.7*g),{ft:1,r:(f.r||0)+(f.sp||0)*p*TA*.5,a,sx:1,sy:g})},
 // 一本道を走りぬける
 lan(c,f,q,p){const z0=q.Z(f.y),e=io(p),y=lp(f.y,f.y2,e),z=q.Z(y)*f.s*1.3,x=q.X(lp(f.x,f.x2,e),y),a=p<.12?p/.12:p>.75?(1-p)/.25:1;for(let i=2;i>=0;i--){const b=Math.max(0,p-i*.07),yy=lp(f.y,f.y2,io(b));spr(c,f.im,q.X(lp(f.x,f.x2,io(b)),yy)+(f.sw?Math.sin(q.now*9+i)*z0*.12:0),q.Y(yy)+z*.08,z*(1-.08*i),{ft:!f.sp,r:(f.r||0)+(f.sp||0)*b*TA*2,a:a*(i?.3/i:1)})}},
 // ころがる大玉
 bal(c,f,q,p){const e=io(p),y=lp(f.y,f.y2,e),z0=q.Z(y),r=z0*f.s*(.25+.4*e),x=q.X(lp(f.x,f.x2,e),y),yy=q.Y(y)-r*.9,a=p>.82?(1-p)/.18:1;c.save();c.globalAlpha=a*.4;c.fillStyle='#000';c.beginPath();c.ellipse(x,yy+r*.95,r*.9,r*.25,0,0,TA);c.fill();c.globalAlpha=a;c.translate(x,yy);c.fillStyle=f.c;c.strokeStyle='#5a7a9a';c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,TA);c.fill();c.stroke();c.rotate(p*14);c.fillStyle='rgba(120,160,200,.45)';for(let i=0;i<5;i++){const b=i/5*TA;c.beginPath();c.ellipse(Math.cos(b)*r*.55,Math.sin(b)*r*.55,r*.24,r*.13,b,0,TA);c.fill()}c.restore()},
 // 光の柱
 pil(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2),y=q.Y(f.y2,f.x2)+z*.1,w=z*.75*Math.sin(Math.PI*Math.pow(p,.45));c.save();c.globalCompositeOperation='lighter';for(const [k,l,a] of [[1,f.c,.4],[.62,f.c,.6],[.28,'#fff',.95]]){c.globalAlpha=a*(1-p*p);c.fillStyle=l;c.beginPath();c.moveTo(x-w*k*.5,-10);c.lineTo(x+w*k*.5,-10);c.lineTo(x+w*k*.6,y);c.ellipse(x,y,w*k*.6,w*k*.18,0,0,Math.PI);c.lineTo(x-w*k*.6,y);c.closePath();c.fill()}c.restore()},
 // 雷
 blt(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2)+(f.ox||0)*z,y=q.Y(f.y2,f.x2);c.save();c.lineJoin='round';c.globalAlpha=(1-p)*(p<.15||p>.3?1:.35);let s=f.sd||1;const P=[];for(let i=0;i<=7;i++){s=(s*9301+49297)%233280;P.push([x+(i===7?0:(s/233280-.5)*z*.9),lp(-20,y,i/7)])}for(const [w,l] of [[.26,f.c],[.1,'#fff']]){c.strokeStyle=l;c.lineWidth=z*w;c.beginPath();P.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke()}c.restore()},
 // ひびく輪
 rng(c,f,q,p){const z=q.Z(f.y)*f.s,x=q.X(f.x,f.y),y=q.Y(f.y,f.x)-.5*q.Z(f.y);c.save();for(const d of [0,.16,.32]){const e=(p-d)/(1-.32);if(e<=0||e>=1)continue;c.globalAlpha=1-e;c.strokeStyle=f.c;c.lineWidth=z*.1*(1-e)+2;c.beginPath();c.ellipse(x,y,z*(.3+1.5*out(e)),z*(.24+1.2*out(e)),0,0,TA);c.stroke()}c.restore()},
 // まわりを回る大きな刃
 swp(c,f,q,p){const z=q.Z(f.y)*f.s,x=q.X(f.x,f.y),y=q.Y(f.y,f.x)-.45*q.Z(f.y),e=out(cl(p*1.25,0,1)),a=-2.4+f.fc*TA*1.25*e;c.save();c.globalAlpha=.55*(1-p);c.fillStyle=f.c;c.beginPath();c.ellipse(x,y,z*1.25,z*.85,0,0,TA);c.ellipse(x,y,z*.7,z*.45,0,0,TA,true);c.fill();c.restore();for(let i=3;i>=0;i--){const b=a-f.fc*i*.28;spr(c,f.im,x+Math.cos(b)*z*.95,y+Math.sin(b)*z*.62,z*.95,{r:b+1.2,a:(1-p*p)*(i?.22:1),fx:f.fc})}},
 // まきちらす粒（小判・花びら・豆・氷のかけら）
 cnf(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2),y=q.Y(f.y2,f.x2)-.5*q.Z(f.y2);c.save();c.globalAlpha=1-p*p;for(let i=0;i<f.n;i++){const a=i/f.n*TA+(f.sd||0),v=z*(.7+.7*((i*53)%10)/10),px=x+Math.cos(a)*v*out(p),py=y+Math.sin(a)*v*.7*out(p)+z*1.1*p*p-z*.5*p,s=z*.075*(1+(i%3)*.35);c.save();c.translate(px,py);c.rotate(q.now*7+i);c.fillStyle=i%3?f.c:'#fff';if(f.sh==='o'){c.beginPath();c.ellipse(0,0,s*1.5,s*2,0,0,TA);c.fill();c.strokeStyle='#7a5200';c.lineWidth=1.5;c.stroke()}else if(f.sh==='t'){c.beginPath();c.moveTo(0,-s*2);c.lineTo(s*1.2,s*1.4);c.lineTo(-s*1.2,s*1.4);c.closePath();c.fill()}else{c.beginPath();c.ellipse(0,0,s*.9,s*1.7,0,0,TA);c.fill()}c.restore()}c.restore()},
 // 大きな爪あと
 clw(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2),y=q.Y(f.y2,f.x2)-.45*q.Z(f.y2);c.save();c.translate(x,y);c.rotate(.5*f.fc);c.globalAlpha=1-p*p;for(let i=-1;i<=1;i++){const e=out(cl(p*4-(i+1)*.35,0,1));if(e<=0)continue;for(const [k,l] of [[.16,f.c],[.07,'#fff']]){c.fillStyle=l;c.beginPath();c.moveTo(i*.36*z,-z*.9);c.quadraticCurveTo(i*.36*z+k*z*1.6,-z*.9+z*.9*e,i*.36*z,-z*.9+z*1.8*e);c.quadraticCurveTo(i*.36*z-k*z*.4,-z*.9+z*.9*e,i*.36*z,-z*.9);c.fill()}}c.restore()},
 // けむり
 dst(c,f,q,p){const z=q.Z(f.y2)*f.s,x=q.X(f.x2,f.y2),y=q.Y(f.y2,f.x2);c.save();c.globalAlpha=.75*(1-p);c.fillStyle=f.c;for(let i=0;i<7;i++){const a=i/7*TA;c.beginPath();c.arc(x+Math.cos(a)*z*.7*out(p),y-z*.2+Math.sin(a)*z*.3*out(p)-z*.3*p,z*(.14+.16*out(p)),0,TA);c.fill()}c.restore()},
 // あたりが暗くなり、一本の線が走る
 drk(c,f,q,p){c.save();c.fillStyle='rgba(4,2,12,'+(.72*Math.sin(Math.PI*Math.min(1,p*1.05)))+')';c.fillRect(0,0,q.W,q.H);if(p>.35){const e=(p-.35)/.65,y=q.Y(f.y2,f.x2)-.4*q.Z(f.y2);c.globalAlpha=1-e*e;c.fillStyle='#fff';const h=q.Z(f.y2)*.16*(1-e);c.beginPath();c.moveTo(0,y+q.H*.05);c.lineTo(q.W,y-q.H*.05-h);c.lineTo(q.W,y-q.H*.05+h);c.closePath();c.fill()}c.restore()},
 // 擬音
 gio(c,f,q,p){if(q.fin)return;/* 合戦（q.gy がある時）は、みんなの頭の上の帯に置く：顔・傷の数字・足もとの予告にかからない。左右のはしで切れない */const z=q.Z(f.y2),ff=q.ff||'sans-serif';let g=p<.14?(q.gy!=null?1.35-.35*p/.14:1.7-.7*p/.14):1,s0=Math.max(17,z*.36)*Math.min(1,5/f.v.length+.25);c.save();c.font='900 '+Math.round(s0)+'px '+ff;let tw=c.measureText(f.v).width;const mx=q.W-34;if(tw*1.18>mx){s0*=mx/(tw*1.18);tw=mx/1.18}if(q.gy!=null)g=Math.min(g,Math.max(1,mx/(tw*1.12)));const s=s0*g,hw=tw*.59*Math.max(1,g)+s0*.3,x=hw*2>q.W?q.W/2:cl(q.X(f.x2,f.y2)+f.fc*z*.4,hw+4,q.W-hw-4),y=q.gy!=null?Math.max(q.top+74+s0,q.gy-z*2,q.bub?q.bub+s0*1.12:0):q.Y(f.y2,f.x2)-z*1.02;if(q.bub&&y>q.gy-z*1.5){c.restore();return}/* 吹き出しの下に入らなければ、出さない */c.translate(x,y);c.rotate((q.gy!=null?-.07:-.16)*f.fc+Math.sin(q.now*40)*(p<.4?.03:0));c.globalAlpha=p>.7?(1-p)/.3:1;c.font='900 '+Math.round(s)+'px '+ff;c.textAlign='center';c.lineJoin='round';c.lineWidth=s*.42;c.strokeStyle=q.gy!=null?'#54302a':'#1a0a14';c.strokeText(f.v,0,0);c.lineWidth=s*.2;c.strokeStyle='#fff';c.strokeText(f.v,0,0);c.fillStyle=f.c;c.fillText(f.v,0,0);c.restore()},
 // とっておきの名前
 lab(c,f,q,p){const z=q.Z(f.y),s=Math.max(12,Math.min(16,z*.2)),t=f.v;c.save();c.font='900 '+s+'px sans-serif';const w=c.measureText(t).width+s*1.3,x=cl(q.X(f.x,f.y),w/2+3,q.W-w/2-3),y=Math.min(q.H-s*.8,q.Y(f.y,f.x)+z*.08+s*1.15+4*(1-out(p)));c.globalAlpha=p<.08?p/.08:p>.8?(1-p)/.2:1;c.fillStyle='rgba(24,10,30,.88)';c.beginPath();c.moveTo(x-w/2-5,y+s*.55);c.lineTo(x-w/2+4,y-s*1.05);c.lineTo(x+w/2+5,y-s*1.05);c.lineTo(x+w/2-4,y+s*.55);c.closePath();c.fill();c.strokeStyle=f.c;c.lineWidth=2;c.stroke();c.textAlign='center';c.fillStyle='#ffe9a8';c.fillText(t,x,y+s*.12);c.restore()}};
const DUR={arc:.24,thr:.24,spk:.26,shk:.5,prj:.2,fal:.75,ris:.6,lan:.75,bal:.8,pil:.55,blt:.36,rng:.6,swp:.5,cnf:.7,clw:.45,dst:.5,drk:.7,gio:.75,lab:1.15},LEAD={prj:.2,fal:.26};
// 短い書き方を読む：種類/絵/大きさ/#色/n数/d待ち/…
const PC={};function parse(s){if(PC[s])return PC[s];return PC[s]=s.split(' ').filter(Boolean).map(t=>{const p=t.split('/'),o={e:p[0],s:1,c:'#fff',n:1,dl:0};for(const a of p.slice(1)){if(a[0]==='#')o.c=a;else if(/^\d*\.?\d+$/.test(a))o.s=+a;else if(/^n\d+$/.test(a))o.n=+a.slice(1);else if(/^d[\d.]+$/.test(a))o.dl=+a.slice(1);else if(/^r-?[\d.]+$/.test(a))o.r=+a.slice(1);else if(/^w[\d.]+$/.test(a))o.sp=+a.slice(1);else if(/^L\d+$/.test(a))o.len=+a.slice(1);else if(a==='sw')o.sw=1;else if(a==='o'||a==='t')o.sh=a;else o.im=a}return o})}
// 技を1つ出す。part：0＝当たる少し前に出すもの（飛ぶ・落ちる）、1＝当たった瞬間
function emit(L,a,tg,spec,part,o={}){const fc=a.side?-1:1,up=a.side?1:-1,x2=tg?tg.x:a.x,y2=tg?tg.y:a.y+up*90;for(const k of parse(spec)){const ld=LEAD[k.e]||0;if((ld?0:1)!==part)continue;const N=k.e==='cnf'?1:k.n;for(let i=0;i<N;i++){const f={k:'wz',e:k.e,x:a.x,y:a.y,x2,y2,fc,up,s:k.s*(o.s||1),c:o.c||k.c,im:k.im,t:-k.dl-i*(k.e==='blt'?.07:k.e==='prj'?.05:k.e==='arc'?.08:.09),d:DUR[k.e],r:k.r||0,sp:k.sp||0,sw:k.sw,sh:k.sh,ld,sd:Math.floor(R()*9999)};
  if(k.e==='cnf'){f.n=k.n>1?k.n:10}if(k.e==='spk')f.r=R()*3;
  if(N>1){const u=i-(N-1)/2;if(k.e==='arc')f.r+=[0,1.4,-.9,2.6,.6,-1.8,3.4][i%7];else if(k.e==='prj'){f.ox=u*.32;f.cv=u*.5}else if(k.e==='lan'){f.t-=i*.1;f.x+=u*40;f.x2+=u*40}else{f.y2+=up*u*(N>3?44:58);f.x2+=(i%2?-1:1)*26}}
  if(k.e==='lan'||k.e==='bal'){f.y2=a.y+up*(k.len||340);f.d*=.7+(k.len||340)/1100}L.push(f)}}}
function drawFx(c,f,q){if(f.t<0||!E[f.e])return;c.globalAlpha=1;E[f.e](c,f,q,cl(f.t/f.d,0,1));c.globalAlpha=1}

// ===== 仲間ごとの技 =====
// [ふだんの動き, ふだんの効き目, とっておきの名前, 擬音, とっておきの動き, とっておきの効き目]
const W={
 bokuto:['brace','arc/.8/#e8c07a spk/.7/#ffe9b0','よっこら一本','グキッ','koshi','arc/1.5/#ffd98a spk/1.2/#ffe45e dst/1/#e8d8b8'],
 katana:['step','arc/1/#ff9a4a spk/.8/#ffd85a','折れるまで斬る','ザザザッ','punch','arc/1.3/#ff9a4a/n4 spk/1.2/#ffd85a'],
 bfuda:['fuda','prj/i5/.7/w1 spk/.8/#ff8a7a','三まい いっしょ貼り','ペタペタ…ボン！','toss','prj/i5/1/n3/w1 spk/1.5/#ff8a4a dst/1.1/#ffd0b0'],
 bhelm:['roll','spk/.9/#ffd85a','からっぽ頭突き','ゴロゴロ…ゴン！','roll','spk/1.6/#ffd85a shk/1/#ffe9b0'],
 bgreat:['smash','arc/1.2/#ffd060 shk/.8/#ffd98a','岩ごと大上段','ドガァッ','smash','arc/2/#ffd060 shk/1.7/#ffe08a cnf/1.2/#a89a88/n10/t'],
 bspear:['stab','thr/1/#ff8a9a spk/.7/#ffd0d8','のびのび突き','ビヨ〜ン','stab','thr/2/#ff6a7a spk/1.5/#ffd85a'],
 btwin:['spin','arc/.9/#fff/n2 spk/.7/#ffd0d0','ふたりの息ぴったり','クルクルッ','spin','arc/1.4/#ff9ab0/n5 spk/1.2/#fff'],
 bscythe:['spin','arc/1.3/#c08aff spk/.7/#e0c8ff','まるっと草刈り','ブンブンッ','spin','swp/i4/1.3/#c08aff cnf/1/#8fdc6a/n12'],
 barmor:['press','shk/.8/#ffd060','よろい どすんプレス','ドスーン！','press','shk/1.9/#ffd060 dst/1.5/#e8d8b8 spk/1.4/#ffd85a'],
 bboots:['kick','spk/1/#7affea arc/.8/#7affea','かかと落とし','ドカッ','fly','shk/1.4/#7affea spk/1.6/#7affea'],
 bbeads:['cast','prj/#ffd070/.8 spk/.7/#9fd8ff','じゅず しばり','ジャラッ','cast','ris/i15/1.4/w1 rng/1/#9fd8ff cnf/1/#5a3a28/n12/o'],
 fukai:['charge','spk/.9/#ffd85a','びくともしない頭','ゴンッ！','grow','spk/2/#ffd85a shk/1.3/#ffe9b0'],
 senri:['kick','spk/1/#ff7a5a dst/.6/#ffd0a0','千里ひとっとび','ドヒュン！','slide','dst/1.4/#ffd0a0 spk/1.7/#ff6a3a arc/1.4/#ff8a5a/n2'],
 haya:['kick','spk/1/#ffe45e blt/.6/#8fd8ff','ビリビリ一番乗り','バリバリッ！','slide','blt/1.4/#ffe45e dst/1.2/#fff2b0 spk/1.6/#8fd8ff'],
 kage:['kick','spk/.9/#b070ff','影ふみ百足','ダダダダダッ','punch','ris/i25/.9/n5 spk/1.2/#b070ff'],
 setsu:['cut','arc/.9/#9fe8ff spk/.6/#e0f8ff','雪月花・みだれ咲き','キンキンッ','spin','arc/1.4/#9fe8ff/n6 cnf/1.2/#c8f2ff/n14/t'],
 homura:['blaze','arc/1.1/#ff7a2a ris/xu4/.6','ばくばく大火','ガブッ','bite','ris/xu4/1.9 arc/1.6/#ff7a2a/n2'],
 hgoromo:['dance','ris/xu4/.6 rng/.6/#ff9a4a','ぼうぼう音頭','メラメラ〜','dance','ris/xu4/1/n4 rng/1.3/#ff8a3a'],
 tama:['tomo','prj/e1/.6 spk/.6/#7ad0ff','たましい行列','ヒュ〜ドロロ','cast','prj/e1/.8/n5 spk/1.2/#7ad0ff'],
 kara:['toss','prj/#ffd070/.7/n2 spk/.5/#ffe9b0','全自動・矢の雨','ガガガガッ','shout','prj/#ffd070/.9/n8 spk/1/#ffe9b0'],
 hoshi:['cast','prj/i11/.6/w1 spk/.8/#ffe45e','流れ星、よそ見注意','ドーン！','cast','fal/xu7/1.2 shk/1.5/#ffe45e cnf/1.3/#ffe45e/n14/t'],
 raishin:['cast','blt/.6/#6aa8ff spk/.7/#cfe4ff','ビリビリ心電図','ビリビリッ','shout','blt/1/#6aa8ff/n4 rng/1/#8fc0ff'],
 tetsu2:['cast','prj/#c8d4e0/.8 spk/.8/#e8f0f8','くっつき磁石','ガチャーン！','shout','rng/1.3/#c8d4e0 cnf/1.2/#aab6c4/n14/t spk/1.6/#e8f0f8'],
 naru:['smash','arc/1.3/#5a9aff blt/.8/#8fc0ff','鳴神・天落とし','ドガーン！','smash','fal/i7/1.5 blt/1.3/#8fc0ff/n3 shk/1.8/#8fc0ff'],
 tetsu1:['smash','shk/1/#e8f0f8 spk/1/#fff','こなごな大槌','パリーン！','smash','fal/i36/1.5 shk/1.9/#e8f0f8 cnf/1.4/#c8d4e0/n16/t'],
 ryu:['stab','thr/1.2/#ffd060 lan/i9/.8/L260/r-.8','龍、まっすぐ昇る','ゴオオオッ','cast','lan/i9/1.8/L620/r-.8/sw spk/1.4/#ffd060'],
 kuro:['spin','arc/1.4/#a05aff spk/.8/#d8b0ff','お月見ひと刈り','ズズンッ','spin','swp/i10/1.7/#8a3aff arc/2/#a05aff/n2'],
 koori:['kick','spk/.9/#9fe8ff ris/i19/.5','つるつる大すべり','ツルッ','slide','ris/i19/.9/n4 cnf/1.2/#c8f2ff/n12/t'],
 kagami:['cast','pil/.6/#bfe8ff','ひかりを おかえし','キラーン！','grow','pil/1.3/#bfe8ff rng/1.1/#e0f8ff'],
 funka:['achoo','prj/xu4/.7 shk/.9/#ff7a2a','頭が大ふんか','ボカーン！','achoo','prj/xu4/1/n4 ris/xu4/1.7 shk/1.8/#ff7a2a'],
 shura:['punch','spk/1/#ff5a4a arc/.9/#ff5a4a','修羅・百れつ','ドドドドド','punch','spk/1.2/#ff5a4a/n5 arc/1.3/#ff7a5a/n4'],
 fukujin:['smash','spk/.8/#ffd85a cnf/.6/#ffd85a/n6/o','打ち出の大こづち','チャリーン！','grow','cnf/1.4/#ffd85a/n20/o shk/1.2/#ffe45e'],
 shio:['stab','lan/xu0/.7/L240','大しけじゃ〜','ザッパーン！','cast','lan/xu0/1.9/L520 cnf/1/#9fe8ff/n12'],
 kaze:['spin','arc/.9/#a8ffd8 lan/xu1/.5/L150/sw','風ぐるま','ビュオオオ','spin','lan/xu1/1.7/L460/sw arc/1.4/#a8ffd8/n3'],
 ibara:['cast','ris/xu2/.6 spk/.6/#ff7a9a','いばらの花道','チクチクッ','cast','ris/xu2/1/n4 cnf/1.1/#ff5a7a/n14'],
 gasha:['punch','ris/xu3/.9 shk/.8/#c090ff','天から骨の手','ドゴオッ','smash','fal/xu3/2 shk/2/#c090ff'],
 yata:['kick','spk/1/#e0e8ff','あっちからこんにちは','シュン…ドカッ','warp','spk/1.8/#e0e8ff cnf/1/#cfd8ff/n12/t'],
 hi:['cut','arc/1.3/#ffb03a ris/xu7/.7','日の出','カッ！','cast','ris/xu7/2.4/w1 pil/1.6/#ffb03a rng/1.4/#ffd85a'],
 mumei:['cut','arc/1.4/#e8e0ff spk/1/#fff','無銘・一太刀','……ズバンッ','cut','drk/1 arc/2/#fff/d.2 spk/1.8/#d8c8ff/d.24'],
 tkatana:['cut','arc/1/#ffb0d8 spk/.7/#ffe0f0','白鷺まいおりる','シュパッ','fly','arc/1.7/#ffc8e4/n2 cnf/1.2/#fff/n16'],
 tgreat:['smash','shk/1/#ffc0d8 arc/1.2/#ffc0d8','いわおろし','ゴロゴロドーン','smash','lan/kt14/1.2/L300/w1 shk/1.9/#d8c0a8 cnf/1.2/#8a7a6a/n12/t'],
 ttwin:['spin','arc/.8/#ffb0d8/n2','つばめ返し・三羽','シュバババッ','dive','arc/1.3/#ff9ad0/n6 cnf/1/#ffd0e8/n10'],
 tspear:['stab','thr/1.2/#ffb0d8 spk/.7/#fff','月までとどけ','ズドーーン','stab','lan/t3/1.6/L640/r-.8 thr/2.2/#ffc8e4 spk/1.6/#ffe45e'],
 tscythe:['spin','arc/1.3/#ffb0d8','いねかり大会','ザックザク','spin','swp/t4/1.5/#ffb0d8 cnf/1.2/#ffe08a/n18'],
 tfuda:['toss','prj/t5/.7/w1 spk/.9/#ffb0d8','さくら札・満開','パラララ…ボン！','cast','prj/t5/.8/n5/w1 cnf/1.6/#ffb8dc/n22 spk/1.8/#ff9ad0'],
 thelm:['charge','spk/.9/#ffd0e4','通せんぼ 大の字','ドスンッ','grow','shk/1.6/#ffd0e4 spk/1.6/#fff'],
 tarmor:['press','shk/1/#ffd0e4','金剛どすこい','どすこいっ！','push','spk/1.3/#ffd0e4/n3 shk/1.5/#ffd85a'],
 tboots:['kick','spk/.9/#ffb0d8 dst/.6/#ffe0ee','いだてん場外乱走','ダダダダーッ','slide','dst/1.4/#ffe0ee arc/1.3/#ffb0d8/n3 spk/1.4/#fff'],
 tcharm:['cast','rng/.7/#ffb0d8','チリーン大合唱','チリーン♪','dance','rng/1.7/#ffb0d8 rng/1.2/#ffe45e/d.2 cnf/1/#ffd0e8/n12'],
 z0:['bite','clw/1/#ff9a4a','主はおまえか！','ザシュウッ','charge','clw/1.9/#ff7a2a shk/1.4/#ffb07a'],
 z1:['shout','prj/i19/.6/n2 rng/.6/#9fe8ff','ふぶき一気飲み','ゴクゴク…ブオオ','achoo','lan/i19/.9/n3/L520/r.6 cnf/1.6/#dff6ff/n22/t'],
 z2:['cast','blt/.9/#ffe45e/n2','雷、六連発','ピシャピシャッ','shout','blt/1.3/#ffe45e/n6 shk/1.3/#ffe45e'],
 z3:['cast','ris/xu4/.8','王さまのたき火','ボワァッ','cast','ris/xu4/1.3/n5 rng/1.3/#ff8a3a'],
 z4:['smash','rng/.9/#ffe45e spk/.8/#ffe45e','ドンドコ大だいこ','ドンドコドン！','punch','rng/1.8/#ffe45e rng/1.4/#ffb02a/d.15 shk/1.7/#ffe45e'],
 z5:['bite','spk/1.1/#ff6a3a arc/1.1/#ff6a3a','鬼さんこちら','ガブリッ','grow','clw/1.4/#ff5a2a spk/2/#ff8a3a'],
 z6:['smash','arc/1.2/#a05aff spk/.8/#d8b0ff','判、おします','ペッタン！','press','fal/z4/1.6 shk/1.6/#a05aff'],
 z7:['toss','prj/z5/.8/w2 spk/.8/#8fb0ff','流星の遠ぼえ','アオーン','shout','prj/b5/.9/n3 cnf/1.4/#ffe45e/n18/t'],
 z8:['cast','lan/xu0/.8/L260','海の底へごあんない','ザブーン！','cast','lan/xu0/1.6/n2/L560 rng/1.4/#6ac0ff'],
 z9:['achoo','lan/xu1/.7/L260/sw','ふくろ、あけちゃった','ブオオオッ','achoo','lan/xu1/1.3/n3/L560/sw cnf/1.2/#c8ffe8/n14'],
 z10:['toss','prj/#9fdc6a/.8 spk/.7/#c8ffa0','どんぐりころころ','ゴロゴロ〜','roll','lan/z8/1.4/L480/w1 cnf/1.2/#8fdc6a/n14'],
 z11:['punch','ris/xu3/.8 spk/.7/#c090ff','ガイコツあく手会','ガシガシッ','cast','ris/xu3/1.2/n5 shk/1.3/#c090ff'],
 x0:['cast','lan/xu0/.8/L240','沖からの大波','ザッパーン！','cast','lan/xu0/2/L600 cnf/1.1/#9fe8ff/n14'],
 x1:['spin','lan/xu1/.7/L200/sw','目がまわる大たつまき','グルグルグル','spin','lan/xu1/1.9/L520/sw rng/1.2/#8fe0ff'],
 x2:['spin','ris/xu2/.7 spk/.6/#ff7a9a','ばらの大りん','パァッ','grow','ris/xu2/1.9 cnf/1.4/#ff4a6a/n20'],
 x3:['punch','ris/xu3/.8','骨まであたたまる火','ボワワッ','cast','ris/xu3/1.5/n3 shk/1.4/#a05aff'],
 x4:['toss','prj/xu4/.7/w1 spk/.7/#ff8a3a','火の玉ストレート','ギュンッ！','charge','prj/xu4/1.5/w2 spk/1.8/#ff7a2a shk/1.2/#ff9a4a'],
 x5:['charge','ris/xu5/.6 spk/.6/#c8d8ff','すいしょうつらら','カチーン','smash','ris/xu5/1.4/n4 cnf/1.2/#cfd8ff/n12/t'],
 x6:['stab','thr/1.2/#ffe9a0 spk/.8/#fff','天から光のつるぎ','ズドンッ','cast','fal/xu6/2.2 pil/1.3/#ffe9a0 shk/1.4/#ffe9a0'],
 x7:['cast','ris/xu7/.8 pil/.6/#ffd070','まぶしすぎ注意','ペカーッ','grow','ris/xu7/2.2/w1 pil/1.8/#ffd070'],
 fukudanuki:['push','spk/.7/#ffd85a','腹つづみ三本じめ','ぽんぽこぽん！','push','rng/1.4/#ffd85a cnf/1.2/#ffd85a/n14/o'],
 k1:['shout','rng/.8/#8fd8ff cnf/.6/#8fd8ff/n6','なみだの大こうずい','うわ〜〜ん！','shout','lan/xu0/1.6/L460 rng/1.6/#8fd8ff cnf/1.3/#8fd8ff/n18'],
 k2:['push','spk/1/#c8d4e0 cnf/.5/#8a96a4/n5/t','くず鉄なだれ','ガラガラガッシャン','press','cnf/1.8/#9aa6b4/n24/t shk/1.8/#c8d4e0'],
 k3:['achoo','lan/xu1/.8/L280/sw','下駄は どこじゃ〜','ビュオオオッ','achoo','lan/xu1/1.5/n2/L600/sw dst/1.4/#e8e0d0'],
 k4:['press','shk/.9/#ffd0c0','ゆけむりボディ','モワ〜ン…ドスン','press','shk/1.8/#ffc0b0 dst/2/#fff'],
 k5:['toss','prj/#ffb0d0/.7 spk/.6/#ffe45e','射的、ぜんぶ命中','パンパンパンッ','toss','prj/#ffe45e/.9/n6 cnf/1.2/#ffb0d0/n14 spk/1.3/#ffe45e'],
 k6:['bite','clw/.8/#ff8a6a','横歩き 大ばさみ','ジョッキン！','slide','clw/1.8/#ff6a4a arc/1.7/#ff8a6a/n2'],
 k7:['shout','rng/.8/#ffb0f0','笑いころげ','わーっはっは！','roll','rng/1.7/#ffb0f0 rng/1.2/#ffe45e/d.2 dst/1/#ffd0f6'],
 k8:['cast','pil/.7/#d8c8ff','わらわの かがやき','キララーン','cast','pil/1.5/#d8c8ff rng/1.5/#fff cnf/1.2/#e8e0ff/n14/t'],
 k9:['push','dst/.9/#cfc0b0 spk/.7/#fff','はっくしょん砲','ハーックション！','achoo','dst/2/#d8ccc0 rng/1.4/#fff shk/1.3/#cfc0b0'],
 k10:['smash','spk/.9/#ffd85a cnf/.5/#ffd85a/n5/o','ふくろだたき','ボコボコッ','punch','spk/1.2/#ffd85a/n4 cnf/1.4/#ffd85a/n18/o'],
 k11:['smash','ris/i19/.6 shk/.8/#c8f2ff','特大ゆきだま','ドゴロロロ','toss','bal/1.3/#eaf6ff/L520 shk/1.6/#c8f2ff cnf/1.3/#fff/n16'],
 k12:['stab','thr/1/#ffd070 spk/.8/#fff','型・其の五','ビシィッ！','stab','drk/.6 thr/2.2/#ffd070/d.12 spk/1.7/#ffe45e/d.14'],
 k13:['spin','arc/.8/#a8ffe8/n2','かまいたち鬼ごっこ','ピュピュピュッ','slide','arc/1.2/#a8ffe8/n7 lan/xu1/1/L300/sw'],
 k14:['smash','shk/.9/#ff8a6a spk/.8/#7ab0ff','福は〜内！','パラパラッ！','toss','cnf/1.8/#ffe08a/n26 shk/1.4/#ff8a6a spk/1.4/#7ab0ff'],
 k15:['toss','prj/#ffb0d0/.8 spk/.6/#ffe0ee','おやつの時間','ポンポンポンッ','dance','prj/#ffb0d0/1/n5 cnf/1.4/#ffc8e0/n18'],
 k16:['cast','ris/xu7/1 rng/.7/#8ab0ff','うら日の出','ペカーーッ','cast','ris/xu7/2.5/w1 pil/1.8/#8ab0ff rng/1.5/#b0c8ff']};
// 敵と主の動き
const EW=[['bite','spk/.7/#ff9a8a'],['cast','prj/e1/.45 spk/.6/#7ad0ff'],['charge','spk/1/#ff8a5a'],['bite','spk/.8/#bfe8ff cnf/.4/#c8f2ff/n5/t'],['smash','shk/.9/#9fe8ff cnf/.6/#c8f2ff/n7/t'],['toss','prj/#ffd070/.8 spk/.7/#ffd070'],['dive','spk/.9/#ffe45e'],['shout','prj/xu4/.6 spk/.8/#ff7a2a'],['smash','shk/1.2/#ff7a3a cnf/.7/#5a3a30/n7/t'],['warp','arc/.9/#b48aff'],['cut','arc/1/#ff6a6a'],['push','spk/.8/#ffd85a cnf/.5/#ffd85a/n4/o'],['stab','thr/1/#6ac0ff'],['dance','spk/.7/#c88aff'],['bite','clw/.7/#ff6a4a'],['spin','arc/.8/#9fffe0/n2'],['achoo','lan/xu1/.6/L260/sw'],['smash','shk/1/#8fdc6a'],['shout','rng/.8/#ffb0f0'],['bite','spk/.8/#7ad0ff'],['cast','prj/#b070ff/.9 spk/.8/#c890ff'],['shout','rng/.8/#d8c8ff'],['warp','arc/1/#ff8ab0'],['cut','arc/1.2/#ffd85a']],
 BW=[['charge','clw/1.3/#ff7a4a shk/1/#ffb07a'],['shout','ris/i19/.9/n3'],['smash','blt/1/#ffe45e/n2 shk/1.2/#ffe45e'],['cut','arc/1.8/#ff7a2a ris/xu4/1'],['spin','arc/1.8/#a05aff/n2'],['bite','clw/1.3/#8fb0ff cnf/.8/#bcd0ff/n8/t'],['cast','lan/xu0/1.3/L320'],['spin','lan/xu1/1.2/L320/sw'],['smash','shk/1.6/#8fdc6a ris/xu2/.8'],['punch','ris/xu3/1.2/n2 shk/1.1/#c090ff'],['cast','pil/1.2/#d8c8ff'],['cast','ris/xu4/1.3 rng/1.1/#ffb03a']];
const auto=a=>a.rng>150?['toss','prj/#ffe9b0 spk/.7/#ffe9b0','','','toss','']:a.ar?['smash','shk/.9/#ffe9b0','','','smash','']:['cut','arc/1/#ffe9b0 spk/.7/#fff','','','cut',''];
const rowOf=a=>a.side&&!a.mirr?a.boss?BW[a.bi]:EW[a.ei]||auto(a):W[a.k]||auto(a);
const mvOf=(a,sg)=>{const r=rowOf(a);return sg&&r[4]||r[0]},fxOf=(a,sg)=>{const r=rowOf(a);return sg&&r[5]||r[1]};
// 効き目の音の種類
const sndOf=s=>/blt/.test(s)?'zap':/lan\/xu0/.test(s)?'splash':/shk|fal/.test(s)?'thud':/rng/.test(s)?'bell':/prj|lan/.test(s)?'whoosh':/ris\/xu4/.test(s)?'fire':'cut';

// ===== カイの神器：仲間として集めた神器を、カイも持てる。一閃の効き目が変わる =====
// m：威力の倍率　st：3倍ではなく2倍効くしるし　ほかは gassen.js の slash が読む
const KZ={
 fukai:{n:'まもりの一閃',t:'斬ると、自分の城が少し直る',c:'#ffd85a',m:.9,fix:.02,f:'spk/1/#ffd85a'},
 senri:{n:'千里の一閃',t:'とても長く斬れる。炎のもどりも速い',c:'#ff8a5a',m:.85,len:1.6,ret:.25,f:'dst/.7/#ffd0a0'},
 haya:{n:'早駆の一閃',t:'長く斬れて、となりの敵へ雷が飛ぶ。鉄に2倍きく',c:'#ffe45e',m:.8,len:1.3,chain:1,st:['tetsu'],f:'blt/.6/#ffe45e'},
 kage:{n:'影の一閃',t:'少しあとに、影がもう一度斬る',c:'#b070ff',m:.75,echo:.8,f:'arc/.8/#b070ff'},
 setsu:{n:'雪の一閃',t:'斬った敵を1.6秒こおらせる',c:'#9fe8ff',m:.75,frz:1.6,f:'cnf/.7/#c8f2ff/n8/t'},
 homura:{n:'炎の一閃',t:'斬ったあとに火の道が残り、敵を焼く',c:'#ff7a2a',m:.8,burn:1,st:['so'],f:'ris/xu4/.7'},
 hgoromo:{n:'火衣の一閃',t:'火の道が残る。火の道は長くもえる',c:'#ff9a4a',m:.6,burn:1.7,st:['so'],f:'ris/xu4/.6'},
 tama:{n:'魂の一閃',t:'倒すと、炎が3分の1もどる',c:'#7ad0ff',m:.95,soul:.34,st:['rei'],f:'spk/.8/#7ad0ff'},
 kara:{n:'からくりの一閃',t:'太くて当てやすい',c:'#ffd070',m:.9,wid:1.7,f:'spk/.8/#ffd070'},
 hoshi:{n:'星の一閃',t:'空の敵に2倍きく。奥義が少したまる',c:'#ffe45e',m:.95,st:['hi','rei'],cn:.012,f:'cnf/.8/#ffe45e/n8/t'},
 raishin:{n:'雷の一閃',t:'となりの敵2体へ雷が飛ぶ。鉄に2倍きく',c:'#6aa8ff',m:.85,chain:2,st:['tetsu'],f:'blt/.6/#6aa8ff'},
 tetsu2:{n:'磁石の一閃',t:'まわりの敵を、線の上へ引きよせてから斬る',c:'#c8d4e0',m:.85,pull:1,st:['tetsu'],f:'spk/.9/#e8f0f8'},
 naru:{n:'鳴神の一閃',t:'となりの敵4体へ雷が飛ぶ。鉄に2倍きく',c:'#8fc0ff',m:.8,chain:4,st:['tetsu'],f:'blt/.8/#8fc0ff'},
 tetsu1:{n:'大槌の一閃',t:'鉄と甲に2倍きく。大きくふっとばす',c:'#e8f0f8',m:.95,push:90,st:['tetsu','ko'],f:'shk/.8/#e8f0f8'},
 ryu:{n:'龍の一閃',t:'空の敵に2倍きく。長く斬れる',c:'#ffd060',m:1,len:1.35,st:['hi'],f:'thr/.8/#ffd060'},
 kuro:{n:'黒月の一閃',t:'斬った数だけ、奥義が早くたまる',c:'#a05aff',m:.9,cn:.03,st:['so'],f:'arc/.9/#a05aff'},
 koori:{n:'氷の一閃',t:'斬った敵を2.4秒こおらせる。傷は小さい',c:'#bff0ff',m:.45,frz:2.4,f:'ris/i19/.5'},
 kagami:{n:'鏡の一閃',t:'奥がわにも、もう1本 斬る',c:'#bfe8ff',m:.8,mir:1,f:'pil/.4/#bfe8ff'},
 funka:{n:'噴火の一閃',t:'斬った所がばくはつして、まわりにも当たる',c:'#ff7a2a',m:.75,boom:.6,st:['ko'],f:'shk/.9/#ff7a2a'},
 shura:{n:'修羅の一閃',t:'城がけずれているほど強い（いちばんで2.5倍）',c:'#ff5a4a',m:.9,rage:1.5,st:['ko'],f:'arc/1/#ff5a4a'},
 fukujin:{n:'福の一閃',t:'斬るたびに、お金がふえる',c:'#ffd85a',m:.8,gold:22,f:'cnf/.8/#ffd85a/n8/o'},
 shio:{n:'波の一閃',t:'斬った敵を大きくおし流す。空に2倍きく',c:'#6ac0ff',m:.8,push:150,st:['hi'],f:'lan/xu0/.7/L140'},
 kaze:{n:'風の一閃',t:'長く斬れて、斬った敵がおそくなる',c:'#a8ffd8',m:.85,len:1.4,slow:3,st:['hi'],f:'arc/.8/#a8ffd8/n2'},
 ibara:{n:'いばらの一閃',t:'斬った敵の力を4秒はんぶんにする',c:'#ff7a9a',m:.8,weak:4,st:['so'],f:'ris/xu2/.6'},
 gasha:{n:'骨の一閃',t:'斬った敵を1.4秒動けなくする。太い',c:'#c090ff',m:.85,stun:1.4,wid:1.4,st:['ko'],f:'ris/xu3/.8'},
 yata:{n:'鏡渡りの一閃',t:'奥がわにも斬り、少しおそくする',c:'#e0e8ff',m:.75,mir:1,slow:2,st:['rei'],f:'spk/.8/#e0e8ff'},
 hi:{n:'日輪の一閃',t:'とても太い光で斬る。霊・蘇・空に2倍きく',c:'#ffb03a',m:.95,wid:1.8,st:['rei','so','hi'],f:'pil/.6/#ffb03a'},
 mumei:{n:'無銘の一閃',t:'どのしるしにも2倍きく。主にも強い',c:'#e8e0ff',m:1.1,st:['tetsu','rei','hi','so','ko'],boss:1.6,f:'arc/1.1/#fff'}};

// 攻撃の瞬間の絵（a_キー）の合わせかた：[立ち絵の高さを1とした大きさ, 体のまん中（左から0〜1）, 地面からの浮き, 敵のほうへのかたむき]。立ち絵と頭の大きさがそろうように決めた
const AT={bokuto:[1.04,.39,0,.12],katana:[1.02,.45,0,.12],bfuda:[1,.45,.1,.3],bhelm:[.98,.5,.2,.12],bgreat:[1.14,.42,0,0],bspear:[.86,.3,0,.42],btwin:[1.12,.5,0,0],bscythe:[1,.47,0,.1],barmor:[1,.5,.15,0],bboots:[1.18,.42,.04,0],bbeads:[1.24,.53,0,0]};
// 真の姿の時に攻撃の絵へ切りかえる仲間と、その大きさの直し。木刀・刀・槍は、当たる瞬間だけ武器が小さく見えるので、真の姿の絵のまま振る
const TR={bfuda:.9,bhelm:.95,bgreat:1,btwin:1.01,bscythe:1.01,barmor:1.02,bboots:1,bbeads:1.03};
// 技に使う絵を先に読んでおく（はじめの1回が、絵なしで出ないように）
const warm=a=>{const r=rowOf(a);for(const s of [r[1],r[5]])if(s)for(const k of parse(s))if(k.im)im(k.im)};
// ===== 技の見本（福引・図鑑・負けた画面で動かす）=====
// o：{k, img:絵の名前, rng, sil:影だけ見せる}
function demo(cv,o){const c=cv.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth||220,h=cv.clientHeight||200;cv.width=w*dpr;cv.height=h*dpr;const far=o.rng>150,a={side:0,k:o.k,x:0,y:240,rng:o.rng||80},tg={x:0,y:far?80:140},q={X:(x,y)=>w*.24+(240-y)/160*w*.55,Y:(y,x)=>h*.86+(x||0)*.12,Z:()=>h*.44,W:w,H:h,now:0};let L=[],t=-.5,last=0,dead=false,hit=0,sil=null;
 const EVT=[[0,0],[1.15,0],[2.4,1]],PRE=.42,POST=.7,LOOP=4.3;let fired={};
 const A2=(window.ART2||{})['a_'+o.k]&&(o.img==='n_'+o.k||o.img==='t_'+o.k&&TR[o.k])?'a_'+o.k:null,A3=A2?AT[o.k].slice():null;if(A2){im(A2);if(o.img[0]==='t')A3[0]*=TR[o.k]}let hot=false;const body=()=>{const i=im(hot&&A2&&!o.sil?A2:o.img);if(!ok(i))return null;if(!o.sil)return i;if(sil)return sil;sil=document.createElement('canvas');sil.width=nW(i);sil.height=nH(i);const x=sil.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#0c0714';x.fillRect(0,0,sil.width,sil.height);sil.complete=true;return sil};
 const tick=ts=>{if(dead||!cv.isConnected)return;requestAnimationFrame(tick);if(!cv.clientWidth){last=0;return}const dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;t+=dt;q.now=ts/1000;if(t>LOOP){t=-.3;fired={};L=[]}hit=Math.max(0,hit-dt);let ph=null,sg=0;
  for(const [i,[s,g]] of EVT.entries()){const pre=g?PRE*1.5:PRE,post=g?POST*1.5:POST,u=t-s;if(u>=0&&u<pre)ph=u/pre-1,sg=g;else if(u>=pre&&u<pre+post)ph=(u-pre)/post,sg=g;const r=W[o.k]||auto(o);if(u>pre-.24&&!fired[i+'a']){fired[i+'a']=1;emit(L,a,tg,g?r[5]||r[1]:r[1],0);if(g&&r[2])L.push({k:'wz',e:'lab',x:0,y:a.y,fc:1,s:1,c:'#ffd85a',v:o.sil?'？？？':r[2],t:0,d:1.7})}if(u>pre&&!fired[i+'b']){fired[i+'b']=1;hit=.3;emit(L,a,tg,g?r[5]||r[1]:r[1],1);if(g&&r[3])L.push({k:'wz',e:'gio',x:a.x,y:a.y,x2:tg.x,y2:tg.y+(far?60:30),fc:1,s:1,c:'#ffb02a',v:r[3],t:0,d:1.2})}}
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);const b=im('g'+(o.bg||0));if(ok(b)){const s=Math.max(w/nW(b),h/nH(b));c.globalAlpha=.8;c.drawImage(b,(w-nW(b)*s)/2,(h-nH(b)*s)/2,nW(b)*s,nH(b)*s);c.globalAlpha=1}else{c.fillStyle='#241a38';c.fillRect(0,0,w,h)}
  const dr=(i,x,y,z,f,P,at)=>{if(!i)return;const iw=z*nW(i)/nH(i);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+2,z*.32,z*.09,0,0,TA);c.fill();c.save();c.globalAlpha=P.al;c.translate(x+P.fw*z*.6*f,y-z*.22-P.up*z-P.fw*z*.45*(f>0?1:-1));if(at){const h=z*at[0],k=h*nW(i)/nH(i);c.rotate((Math.abs(P.r)>1?0:P.r*.3)-at[3]);c.scale(1+(P.sx-1)*.5,1+(P.sy-1)*.5);c.drawImage(i,-k*at[1],z*(.28-at[2])-h,k,h)}else{c.rotate(P.r*f);c.scale(f*P.sx,P.sy);c.drawImage(i,-iw/2,-z*.72,iw,z)}c.restore()};
  const n={fw:0,up:0,r:0,sx:1,sy:1,al:1},zt=q.Z(tg.y),e=im('e0');dr(ok(e)?e:null,q.X(tg.x,tg.y)+hit*26*Math.sin(hit*60),q.Y(tg.y)-hit*20,zt*.8,-1,Object.assign({},n,{r:-hit*1.2,sx:1+hit*.5,sy:1-hit*.6}));
  hot=ph!=null&&ph>=0&&ph<.65;const P=ph==null?Object.assign({},n,{up:.04*Math.abs(Math.sin(q.now*5))}):pose(mvOf(a,sg),ph,q.now);if(sg&&ph<0){c.fillStyle='rgba(255,216,90,'+(.35*(1+ph))+')';c.beginPath();c.arc(q.X(a.x,a.y),q.Y(a.y)-q.Z(a.y)*.45,q.Z(a.y)*(.9-.3*(1+ph)),0,TA);c.fill()}{const i=body();dr(i,q.X(a.x,a.y),q.Y(a.y),q.Z(a.y),1,P,A2&&i===im(A2)?A3:null)}
  for(const f of L){f.t+=dt;drawFx(c,f,q)}L=L.filter(f=>f.t<f.d)};
 requestAnimationFrame(tick);warm(a);im('e0');return ()=>{dead=true}}
return {AT,TR,warm,bind:o=>{im=o.im},M,pose,emit,parse,drawFx,E,W,KZ,rowOf,mvOf,fxOf,sndOf,demo,DUR}})();
