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
 // 雷：根もとが太く、先が細い。黒に近いふち→黄→白い芯の順に重ねて、白い光の中でも形が見える
 const bolt=(f,i,al)=>{let s=(f.s*1000|0)+1;const r=()=>{s=(s*16807+7)%2147483647;return(s%1000)/1000-.5},dx=f.x2-f.x,dy=f.y2-f.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,N=Math.max(4,Math.min(8,L/52|0)),J=Math.min(30,L*.13),W=(f.w||1)*5.2*(.45+.55*i),P=[[f.x,f.y]],B=[];
  for(let k=1;k<N;k++){const o=(k%2?1:-1)*J*(.55+r()*.7),t=(k+r()*.5)/N;P.push([f.x+dx*t-uy*o,f.y+dy*t+ux*o]);if(L>110&&k<N-1&&k%2)B.push([k,k%4===1?1:-1])}P.push([f.x2,f.y2]);
  const leg=(Q,w0,w1,c)=>{const n=Q.length-1,a=[],b=[];for(let k=0;k<=n;k++){const p=Q[Math.max(0,k-1)],q=Q[Math.min(n,k+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/l,ny=(q[0]-p[0])/l,w=w0+(w1-w0)*k/n;a.push([Q[k][0]+nx*w,Q[k][1]+ny*w]);b.push([Q[k][0]-nx*w,Q[k][1]-ny*w])}cx.fillStyle=c;cx.beginPath();for(const[x,y]of a)cx.lineTo(x,y);for(const[x,y]of b.reverse())cx.lineTo(x,y);cx.fill()};
  const bz=Math.min(78,L*.2),BR=B.map(([k,d])=>{const[X,Y]=P[k];return[[X,Y],[X+(ux*.55-uy*d*.7)*bz,Y+(uy*.55+ux*d*.7)*bz],[X+(ux*1.05-uy*d*.62)*bz,Y+(uy*1.05+ux*d*.62)*bz],[X+(ux*1.6-uy*d*1.15)*bz,Y+(uy*1.6+ux*d*1.15)*bz]]});
  cx.globalAlpha=Math.min(1,i*1.8)*al;for(const[c,k,e]of[['#5a3400',1.5,1.6],['#ffd21f',1,.3],['#fffbe0',.42,0]]){leg(P,W*k+e*.6,W*.28*k+e*.6,c);for(const Q of BR)leg(Q,W*.5*k+e*.5,e*.3,c)}
  /* 落ちた所の、小さな火花の角 */cx.fillStyle='#ffe45e';cx.beginPath();const z=W*3.1*i+4;for(let n=0;n<8;n++){const q=n*T/8+f.s,R=n%2?z*.34:z;cx.lineTo(f.x2+Math.cos(q)*R,f.y2+Math.sin(q)*R*.8)}cx.fill()};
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
 return{soul,bolt,rim,heal,healDraw,lv,lvOff}})();
