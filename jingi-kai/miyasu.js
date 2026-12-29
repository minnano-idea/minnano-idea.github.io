/* 本編の戦いの「見え方」（第13版）。見た目だけ。強さ・当たり・乱数・g.num の数には、さわらない（師匠の試練は「だれでも同じ戦い」のまま）
     見せる順：カイの位置・敵の予告・危ない所 → 神器の技・主の大技・会心・決め手 → 連斬・まとめ斬り・レベル → ふつうの傷・小さな回復・落とし物
     MIY.soul 魂灯の魂（尾をひく青い魂。目があり、進む向きへ飛ぶ）　MIY.bolt 雷（先の細い、枝わかれする線）
     MIY.rim  主の体や光にまぎれた時だけ、カイにふちどりと足もとの輪
     MIY.heal 小さな回復を、カイの体力の棒の横の1つの数にまとめる　MIY.lv レベルと特性を、左上のレベルの欄の1か所で知らせる */
const MIY=(()=>{
 const T=6.283;
 // 魂：b＝飛んでいる玉。もう b の場所へ動かし、進む向き a へ回してある。z＝濃さ
 const soul=(b,a,z)=>{const r=b.r*.86,w=g.t*17+b.x*.05,f=Math.cos(a)<0?-1:1;cx.scale(1,f);cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,b.l*5)*Math.max(.55,z);
  const p=(k,c)=>{const R=r*k,y1=Math.sin(w)*r*.62,y2=Math.sin(w-1.2)*r*.36;cx.fillStyle=c;cx.beginPath();cx.moveTo(R*.98,0);cx.bezierCurveTo(R,-R*1.12,-R*.8,-R*1.08,-r*(1.25+k*.35),y2-R*.34);cx.quadraticCurveTo(-r*(1.9+k*.6),y2,-r*(2.5+k*1.1),y1);cx.quadraticCurveTo(-r*(1.8+k*.5),y2+R*.5,-r*(1.1+k*.2),y2+R*.5);cx.bezierCurveTo(-R*.7,R*1.1,R,R*1.12,R*.98,0);cx.fill()};
  p(1.2,'#0d2368');p(1,'#3f86ff');p(.66,'#a9e4ff');cx.fillStyle='#0d2368';for(const y of[-.3,.3]){cx.beginPath();cx.ellipse(r*.36,r*y,r*.13,r*.17,0,0,T);cx.fill()}cx.globalCompositeOperation='lighter'};
 // 先へ細くなる折れ線（ふちどりと芯を重ねて使う）
 const leg=(Q,w0,w1,c)=>{const n=Q.length-1,a=[],b=[];for(let k=0;k<=n;k++){const p=Q[Math.max(0,k-1)],q=Q[Math.min(n,k+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/l,ny=(q[0]-p[0])/l,w=w0+(w1-w0)*k/n;a.push([Q[k][0]+nx*w,Q[k][1]+ny*w]);b.push([Q[k][0]-nx*w,Q[k][1]-ny*w])}cx.fillStyle=c;cx.beginPath();for(const[x,y]of a)cx.lineTo(x,y);for(const[x,y]of b.reverse())cx.lineTo(x,y);cx.fill()};
 // 雷：根もとが太く、先が細い。黒に近いふち→黄→白い芯の順に重ねて、白い光の中でも形が見える
 const bolt=(f,i,al)=>{let s=(f.s*1000|0)+1;const r=()=>{s=(s*16807+7)%2147483647;return(s%1000)/1000-.5},dx=f.x2-f.x,dy=f.y2-f.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,N=Math.max(4,Math.min(8,L/52|0)),J=Math.min(30,L*.13),W=(f.w||1)*5.2*(.45+.55*i),P=[[f.x,f.y]],B=[];
  for(let k=1;k<N;k++){const o=(k%2?1:-1)*J*(.55+r()*.7),t=(k+r()*.5)/N;P.push([f.x+dx*t-uy*o,f.y+dy*t+ux*o]);if(L>110&&k<N-1&&k%2)B.push([k,k%4===1?1:-1])}P.push([f.x2,f.y2]);
  const bz=Math.min(78,L*.2),BR=B.map(([k,d])=>{const[X,Y]=P[k];return[[X,Y],[X+(ux*.55-uy*d*.7)*bz,Y+(uy*.55+ux*d*.7)*bz],[X+(ux*1.05-uy*d*.62)*bz,Y+(uy*1.05+ux*d*.62)*bz],[X+(ux*1.6-uy*d*1.15)*bz,Y+(uy*1.6+ux*d*1.15)*bz]]});
  cx.globalAlpha=Math.min(1,i*1.8)*al;for(const[c,k,e]of[['#5a3400',1.5,1.6],['#ffd21f',1,.3],['#fffbe0',.42,0]]){leg(P,W*k+e*.6,W*.28*k+e*.6,c);for(const Q of BR)leg(Q,W*.5*k+e*.5,e*.3,c)}
  /* 落ちた所の、小さな火花の角 */cx.fillStyle='#ffe45e';cx.beginPath();const z=W*3.1*i+4;for(let n=0;n<8;n++){const q=n*T/8+f.s,R=n%2?z*.34:z;cx.lineTo(f.x2+Math.cos(q)*R,f.y2+Math.sin(q)*R*.8)}cx.fill()};
 /* 合体技の飛び道具（第14版）。色を消しても、形と動きで分かる：
    tama 百鬼夜行＝弧をえがく、尾の長い魂　kagami・hari 氷の城＝鏡から、まっすぐ返る氷の刃（着くとくだける）
    ya 矢嵐＝同じ向きにそろって降る矢（着くと刺さって残る）　rai 雷の矢＝矢が着いた所から、雷が枝わかれする
    f.e があれば、動く相手を追って描く（絵だけ。傷は hashira.js の CF が、着くのと同じ時に入れる）。前半の .1秒ほどで届き、のこりで消える */
 const poly=(L,c,o,w)=>{cx.beginPath();for(const[x,y]of L)cx.lineTo(x,y);cx.closePath();if(o){cx.lineWidth=w*2;cx.strokeStyle=o;cx.stroke()}cx.fillStyle=c;cx.fill()};
 const WZ={
  tama(f,q,u,al){const dx=f.x2-f.x,dy=f.y2-f.y,L=Math.hypot(dx,dy)||1,b=(f.n%2?1:-1)*(38+f.n%3*26)*Math.min(1,L/200),mx=(f.x+f.x2)/2-dy/L*b*2,my=(f.y+f.y2)/2+dx/L*b*2,at=t=>{const s=1-t;return[s*s*f.x+2*s*t*mx+t*t*f.x2,s*s*f.y+2*s*t*my+t*t*f.y2]},t0=Math.max(0,q<f.h?u-.5:.5+(q-f.h)/(1-f.h)*.5),N=7,Q=[];for(let k=0;k<=N;k++)Q.push(at(t0+(u-t0)*k/N));if(u-t0>.03){cx.globalAlpha=al*.95;leg(Q,1,13,'#0d2368');cx.globalAlpha=al;leg(Q,.5,9.5,'#3f86ff');leg(Q,.2,4.5,'#d8f2ff')}
   if(q<f.h+.12){const[x,y]=at(u),[X,Y]=at(Math.max(0,u-.06));cx.save();cx.translate(x,y);cx.rotate(Math.atan2(y-Y,x-X));soul({r:15,x:f.x+f.n*40,l:1},Math.atan2(y-Y,x-X),al);cx.restore();cx.globalCompositeOperation='source-over'}},
  kagami(f,q,u,al){const o=Math.min(1,q*7),z=37*(q<.75?o:1-(q-.75)*2),g2=(q*2.6)%1;cx.save();cx.translate(f.x,f.y);cx.scale(.72,1);cx.globalAlpha=al*Math.min(1,(1-q)*4);for(const[k,c]of[[1.22,'#123a5c'],[1.1,'#d8f4ff'],[.86,'#4aa6d8'],[.78,'#bfeaff']]){cx.fillStyle=c;cx.beginPath();for(let n=0;n<8;n++){const a=n*T/8+.393;cx.lineTo(Math.cos(a)*z*k,Math.sin(a)*z*k)}cx.fill()}cx.strokeStyle='#fff';cx.lineWidth=5;cx.lineCap='round';cx.beginPath();const s=-.6+g2*1.2;cx.moveTo(z*(s-.25),z*.42);cx.lineTo(z*(s+.25),-z*.42);cx.stroke();cx.restore()},
  hari(f,q,u,al){const dx=f.x2-f.x,dy=f.y2-f.y,a=Math.atan2(dy,dx),br=q>=f.h,p=br?(q-f.h)/(1-f.h):0;const sh=(l,w,s)=>{poly([[l,0],[l*.1,-w],[-l*.8,-w*.45],[-l*.62,0],[-l*.8,w*.45],[l*.1,w]],'#8fd4f8',"#1d5a88",s);poly([[l,0],[l*.1,-w],[-l*.62,0]],'#f4fcff')};
   if(!br){for(let k=2;k>=0;k--){const v=Math.max(0,u-k*.13);cx.save();cx.globalAlpha=al*(k?.28/k:1);cx.translate(f.x+dx*v,f.y+dy*v);cx.rotate(a);sh(27,8,2);cx.restore()}}
   else for(let k=0;k<4;k++){const b=a+Math.PI+(k-1.5)*.62+f.n*.2,r=10+44*(1-(1-p)**2);cx.save();cx.globalAlpha=al*(1-p*p);cx.translate(f.x2+Math.cos(b)*r,f.y2+Math.sin(b)*r+p*p*16);cx.rotate(b+p*3*(k%2?1:-1));sh(9,4.5,1.4);cx.restore()}},
  ya(f,q,u,al){const dx=f.x2-f.x,dy=f.y2-f.y,a=Math.atan2(dy,dx),br=q>=f.h,p=br?(q-f.h)/(1-f.h):0;cx.save();cx.globalAlpha=al*(br?1-p*p*p:1);cx.translate(f.x+dx*u,f.y+dy*u);cx.rotate(a);if(!br){cx.strokeStyle='#fff';cx.globalAlpha=al*.55;cx.lineWidth=2;cx.beginPath();cx.moveTo(-58,0);cx.lineTo(-58-90*u,0);cx.stroke();cx.globalAlpha=al}else if(p<.5)cx.rotate(Math.sin(p*40)*.09*(1-p*2));yaP(1,br);cx.restore()},
  rai(f,q,u,al){const dx=f.x2-f.x,dy=f.y2-f.y,a=Math.atan2(dy,dx),br=q>=f.h,p=br?(q-f.h)/(1-f.h):0;cx.save();cx.globalAlpha=al*(1-p);cx.translate(f.x+dx*u,f.y+dy*u);cx.rotate(a);yaP(.9,br,'#ffd21f');cx.restore();if(!br)return;
   let s=(f.s*1000|0)+7;const r=()=>{s=(s*16807+7)%2147483647;return(s%1000)/1000-.5};const g1=Math.min(1,p*3.4);cx.globalAlpha=al*Math.min(1,(1-p)*1.7);const B=[];for(let k=0;k<5;k++){const b=k*T/5+f.n*.9+r()*.5,l=(46+30*(k%2)+r()*16)*g1,c=Math.cos(b),d=Math.sin(b)*.86,z=k%2?1:-1,P=(e,o)=>[f.x2+c*l*e-d*l*o*z,f.y2+d*l*e+c*l*o*z];B.push([P(0,0),P(.3,.13),P(.46,-.07),P(.74,.12),P(1,-.02)]);if(k%2)B.push([P(.46,-.07),P(.66,-.24),P(.92,-.3)])}for(const[c,e]of[['#5a3400',2.4],['#ffd21f',0]])for(const Q of B)leg(Q,(Q.length>3?4.6:3)*(1-p*.6)+e,e*.4+.3,c);for(const Q of B)leg(Q,1.7,.2,'#fffbe0')}};
 // 矢：太い軸・返しのある矢じり・羽
 const yaP=(k,st,c)=>{cx.scale(k,k);cx.lineCap='butt';for(const[w,o]of[[6.5,'#3a1c08'],[3,c||'#f0c88a']]){cx.strokeStyle=o;cx.lineWidth=w;cx.beginPath();cx.moveTo(-54,0);cx.lineTo(-8,0);cx.stroke()}if(!st)poly([[4,0],[-15,-9],[-10,0],[-15,9]],'#fff','#3a1c08',1.8);for(const y of[-1,1])poly([[-40,y*1.5],[-49,y*9],[-62,y*9],[-54,y*1.5]],c?'#fff3b0':'#ffffff','#3a1c08',1.4)};
 const waz=(f,q,al)=>{const e=f.e;if(e&&!e.dead){f.x2=e.x+(f.ox||0);f.y2=e.y+(f.oy||0);if(f.kd==='ya'){f.x=f.x2+f.vx;f.y=f.y2+f.vy}}f.h=f.h||.45;const u=Math.min(1,q/f.h);cx.lineJoin='round';WZ[f.kd](f,q,u,al)};
 /* 神器を手に入れた瞬間の、属性のちがい（第14版）。色を消しても、形と動きで分かる：火＝下から燃え上がる　氷＝結晶が、パキッとひらいて残る　雷＝上から落ちて、枝がはう
    待たせない（ボタンは、はじめから押せる）。1.7秒で、うすい余韻になる。ほかの神器は、金の光のまま */
 const sei=(host,im,el,ms=1700)=>{if(!host||!im||!(el>0&&el<4))return;const c=document.createElement('canvas'),x=c.getContext('2d'),Z=460,D=Math.min(2,window.devicePixelRatio||1);c.className='jel';c.width=c.height=Z*D;c.style.cssText=`position:absolute;width:${Z}px;height:${Z}px;z-index:-1;pointer-events:none`;host.append(c);
  const h=(n,k)=>{const q=Math.sin(n*127.1+k*311.7)*43758.5;return q-Math.floor(q)},put=()=>{c.style.left=im.offsetLeft+im.offsetWidth/2-Z/2+'px';c.style.top=im.offsetTop+im.offsetHeight/2-Z/2+'px'},P=(L,f,o,w)=>{x.beginPath();for(const[a,b]of L)x.lineTo(a,b);x.closePath();if(o){x.lineWidth=w*2;x.strokeStyle=o;x.stroke()}x.fillStyle=f;x.fill()},
   Fl=(X,Y,H,W,l,f)=>{x.beginPath();x.moveTo(X,Y);x.bezierCurveTo(X-W,Y-H*.1,X-W*.7+l*.4,Y-H*.55,X+l,Y-H);x.bezierCurveTo(X+W*.3+l*.5,Y-H*.6,X+W,Y-H*.15,X,Y);x.fillStyle=f;x.fill()},
   zig=(ax,ay,bx,by,k,w)=>{const n=7,L=[];for(let i=0;i<=n;i++){const e=i/n,j=i&&i<n?(h(i,k)-.5)*46:0,d=Math.hypot(bx-ax,by-ay)||1;L.push([ax+(bx-ax)*e-(by-ay)/d*j,ay+(by-ay)*e+(bx-ax)/d*j])}for(const[q,f]of[[w*2.4,'#5a3a00'],[w*1.3,'#ffd21f'],[w*.5,'#fffce8']]){x.lineWidth=q;x.strokeStyle=f;x.beginPath();for(const[a,b]of L)x.lineTo(a,b);x.stroke()}return L},
   dr=t=>{const q=Math.min(1,t/ms),M=Z/2,Yt=im.offsetHeight/2-2||110,up=+host.dataset.up||0,uk=up?Math.min(1,(up+Yt+20)/282):1;/* up：上の見出しまでの高さ。炎も光も、そこより上へは出さない *//* 名前の字の上へは、描かない */x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,Z,Z);x.lineJoin=x.lineCap='round';x.translate(M,M);
    if(el===1){const V=Math.min(1,t/190)*(1-.62*Math.max(0,Math.min(1,(t-700)/900)));for(const[z,f,k]of[[1,'#5a1206',1.06],[1,'#ff5a1e',1],[.62,'#ffc23a',1],[.34,'#fff0b0',1]])for(let i=0;i<13;i++){const a=(i-6)/13,s=h(i,1),H=(96+s*96)*(1-Math.abs(a)*1.1)*V*(1+.16*Math.sin(t*.013+i*2.1)+.09*Math.sin(t*.031+i*5)),W=(24+s*10)*(k>1?1.14:1);x.globalAlpha=.94;Fl(a*320,Yt+26,(H+26)*uk*z*k,W*(z<1?z+.12:1),Math.sin(t*.008+i*1.7)*16*z,f)}
     {x.globalAlpha=1;x.globalCompositeOperation='destination-out';const G=x.createLinearGradient(0,Yt-34,0,Yt);G.addColorStop(0,'#0000');G.addColorStop(1,'#000');x.fillStyle=G;x.fillRect(-M,Yt-34,Z,90);x.globalCompositeOperation='source-over'}
     for(let i=0;i<14;i++){const p=(t/1500+h(i,3))%1;x.globalAlpha=(1-p)*.7*Math.min(1,t/500);x.fillStyle='#ffb04a';x.beginPath();x.arc((h(i,4)-.5)*260+Math.sin(p*8+i)*10,Yt-10-p*(Yt*1.9),2.4*(1-p)+.8,0,7);x.fill()}}
    else if(el===2){for(let i=0;i<13;i++){const a=i/13*Math.PI*2+.2+h(i,1)*.2,g=Math.max(0,Math.min(1,(q-i%4*.035)/.13)),e=1-(1-g)**3,C=Math.cos(a),S=Math.sin(a),L=Math.min(i%2?204:158,(Yt+(S<0?-4:2))/Math.max(.3,Math.abs(S)))*e,W=(i%2?17:13)*e,pt=(l,w)=>[C*l-S*w,S*l+C*w];if(L<74)continue;x.globalAlpha=q<.62?1:1-(q-.62)/.38*.5;P([pt(62,0),pt(L*.72,-W),pt(L,0),pt(L*.72,W)],'#7cc8f0','#174a74',2.2);P([pt(62,0),pt(L*.72,-W),pt(L,0)],'#eafaff')}
     const gl=q*3.2%1;for(let i=0;i<5;i++){const a=i*1.9+.6,r=110+h(i,7)*70,z=9*Math.sin(Math.min(1,Math.max(0,gl*1.6-i*.12))*Math.PI);if(z<1)continue;x.globalAlpha=.95;x.fillStyle='#fff';x.beginPath();const X=Math.cos(a)*r,Y=Math.min(Yt-12,Math.sin(a)*r);for(let k=0;k<8;k++){const u=k*Math.PI/4,R=k%2?z*.22:z;x.lineTo(X+Math.cos(u)*R,Y+Math.sin(u)*R)}x.fill()}}
    else{for(const[b,k]of[[0,1],[170,2],[430,3]]){const u=t-b;if(u<0||u>300)continue;x.globalAlpha=1-u/300;const X=(k-2)*74,L=zig(X+(h(k,9)-.5)*60,-228,X*.3,34,k*7+(u/60|0)*.01,7);for(const i of[3,5]){const[a,c]=L[i];zig(a,c,a+(i===3?-82:86),c+58,k*3+i,3.2)}}
     const n=t/110|0;x.globalAlpha=t<ms?.95:.6;for(let i=0;i<(t<ms?4:2);i++){const a=h(n+i*7,2)*6.28,r=126+h(n,i)*34,b=a+.6+h(i,n)*.5,e=(Yt-20)/r;zig(Math.cos(a)*r,Math.sin(a)*r*e,Math.cos(b)*r,Math.sin(b)*r*e,n+i,2.4)}}
    if(up){x.globalAlpha=1;x.globalCompositeOperation='destination-out';const G=x.createLinearGradient(0,-up,0,26-up);G.addColorStop(0,'#000');G.addColorStop(1,'#0000');x.fillStyle=G;x.fillRect(-M,-M,Z,M-up+26);x.globalCompositeOperation='source-over'}
    x.globalAlpha=1};
  put();im.addEventListener('load',put);const still=(window.KG&&KG.calm())||matchMedia('(prefers-reduced-motion:reduce)').matches;if(still){dr(el===3?440:ms*.5);return}const t0=performance.now();let l=0;const lp=n=>{if(!c.isConnected||host.hidden)return;if(!c.offsetParent)return void setTimeout(()=>requestAnimationFrame(lp),400);/* 見えない間は描かない */requestAnimationFrame(lp);if(n-l<30)return;l=n;const t=n-t0;if(t>ms&&el===2&&t%2000>900)return;dr(Math.max(0,t))};requestAnimationFrame(lp)};
 // カイの形だけの絵（ふちどり用）。1度だけ作る
 const SL={},sil=k=>{const i=IM[k];if(SL[k]||!i||!i.ok)return SL[k];const c=SL[k]=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return c};
 let ra=0,rg=null;
 // x,y＝足もと。主の絵の中・強い光の中にいる間だけ、なめらかに出る
 const rim=(p,x,y,face,fr)=>{if(rg!==g){rg=g;ra=0}const e=g.boss,on=e&&!e.dead&&!(e.born>0)&&Math.abs(p.x-e.x)<e.s*.5+16&&p.y>e.y+e.r*.75-e.s&&p.y<e.y+e.r*.75+26||(g.dn||0)>.45;ra+=((on?1:0)-ra)*.22;if(ra<.05)return;const s=sil('h'+fr);if(!s)return;
  cx.save();cx.globalAlpha=ra*.95;cx.strokeStyle='#14060f';cx.lineWidth=6;cx.beginPath();cx.ellipse(p.x,p.y+11,25,7.5,0,0,T);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=2.6;cx.stroke();
  cx.translate(x,y);cx.scale(face,1);const w=s.width*HS,h=s.height*HS;cx.globalAlpha=ra*.8;for(const[a,b]of[[-2.4,0],[2.4,0],[0,-2.4],[0,2.4],[-1.7,-1.7],[1.7,-1.7]])cx.drawImage(s,-w/2+a,-h+4+b,w,h);cx.restore()};
 // 回復：0.9秒のうちに続いた分は、1つの数へ足す
 let H={v:0,t:-9,g:null};
 const heal=v=>{if(H.g!==g||g.t-H.t>.9)H={v:0,g};H.v+=v;H.t=g.t;H.p=g.t};
 const healDraw=()=>{if(H.g!==g||g.state!=='play')return;const f=(g.t-H.t)/.9,p=P();if(f>=1||f<0)return;cx.save();cx.globalAlpha=f>.6?(1-f)/.4:1;cx.textAlign='left';cx.lineJoin='round';const z=f<.12?17:14;cx.font=`900 ${z}px "Zen Kaku Gothic New",sans-serif`;const s='+'+fe(H.v),w=cx.measureText(s).width,x=Math.min(p.x+37,g.cam.x+VW/2-w-6);cx.lineWidth=3.5;cx.strokeStyle='#06281a';cx.strokeText(s,x,p.y+30);cx.fillStyle='#7dffb0';cx.fillText(s,x,p.y+30);cx.restore()};
 // レベルと特性：左上のレベルの欄がはね、その横（経験の棒の上）に「特性 +1」。続けて上がった分は足す
 let L={n:0,t:0};
 const lv=(gy)=>{if(SIM)return;const e=$('#lup');if(!e)return;const n=performance.now();if(n-L.t>1700){L.n=0;L.gy=0}L.n++;L.gy=(L.gy||0)+(gy||0);L.t=n;e.innerHTML=`<b>レベルアップ</b>特性 +${L.n}${L.gy?`　福玉 +${L.gy}`:''}`;e.hidden=false;const o=e.closest('.top');o.classList.remove('lvu');void o.offsetWidth;o.classList.add('lvu');clearTimeout(L.h);L.h=setTimeout(()=>{e.hidden=true;o.classList.remove('lvu')},1800)};
 const lvOff=()=>{const e=$('#lup');if(e&&!e.hidden){clearTimeout(L.h);e.hidden=true;e.closest('.top').classList.remove('lvu')}};
 return{soul,bolt,waz,yaP,sei,rim,heal,healDraw,lv,lvOff}})();
