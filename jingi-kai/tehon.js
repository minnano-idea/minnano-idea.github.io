/* ===== 手本の指（第12版）=====
   「どこへ弾くか」を、カイ → 相手の線の上で見せる：点線・短い矢印・動く白い指。
   ・位置は、いま描いているカメラ（寄り・拡大・ゆれをふくむ g.vm）でそのまま画面に直す。左右が入れかわっても、相手が動いても、ずれない
   ・向きは、当たりの判定（slash・keiko）と同じ「カイの足もと → 相手の足もと」。両方を同じ高さだけ上げて描くので、向きは変わらない
   ・はずした時は、向きか速さの、直す方を1つだけ言う（TH.miss）
   ・腹の場面で長く待っている人には、カイが自分で踏み込む。ただし「はじけた」とは数えない（g.resc → proEnd で、つぎの戦いでも手本をつづける） */
const TH={
 // いま手本を出す相手（いなければ null）
 to(){if(!g||SIM||g.state!=='play'||!$('#pro').hidden)return null;
  if(g.pro===1)return !g.kb&&!P().dash&&g.ms&&!g.ms.end&&!(g.ms.hit>0)?g.ms:null;
  if(g.pro===5)return g.pt>2.4&&!P().dash&&g.boss?g.boss:null;
  if(g.pro)return null;
  if(kmUp())return (S.tkm||0)<3&&g.boss.km.n<2?g.boss:null;
  if(S.tut<2&&g.first&&has('dash')){const p=P();let b=null,m=1e9;for(const e of g.en){if(e.dead||e.born>.1)continue;const d=dist(e,p);if(d<m){m=d;b=e}}return b}
  return null},
 cam(){g.vm=TH.to()?cx.getTransform():null},
 // 8つの向きの言葉（画面の上が「上」）
 dw:a=>['右','右下','下','左下','左','左上','上','右上'][((Math.round(a/(Math.PI/4))%8)+8)%8],
 ang(t){const p=P();return Math.atan2(t.y-p.y,t.x-p.x)},
 // カイと相手の、画面の中の場所（描画と同じ変換）
 pt(q,h=26){const m=g.vm,k=DPR*SC;return[(m.a*q.x+m.e)/k,(m.d*(q.y-h)+m.f)/k]},
 line(t){const p=P(),A=TH.pt(p),B=TH.pt(t),D=Math.hypot(B[0]-A[0],B[1]-A[1])||1,a=TH.ang(t),ux=Math.cos(a),uy=Math.sin(a);let s=Math.min(44,D*.28),e=Math.max(s+62,D-(t===g.boss?34:26));
  // 画面のはしと、上の帯・下の案内には、はみ出さない
  const f=(o,u,lo,hi)=>u>0?(hi-o)/u:u<0?(lo-o)/u:1e9;e=Math.min(e,f(A[0],ux,22,VW-22),f(A[1],uy,96,VH-150));if(e<s+40)s=e-62;
  return{x0:A[0]+ux*s,y0:A[1]+uy*s,x1:A[0]+ux*e,y1:A[1]+uy*e,a,A,B}},
 draw(){const t=g&&g.vm&&!inp.on&&TH.to();if(!t)return;const q=g.thq=TH.line(t),L=Math.hypot(q.x1-q.x0,q.y1-q.y0),f=(g.t*.95)%1,m=clamp(f*1.5-.12,0,1),e=1-(1-m)**2,ux=(q.x1-q.x0)/L,uy=(q.y1-q.y0)/L;
  cx.save();cx.lineCap='round';for(let d=0;d<L-15;d+=15){const x=q.x0+ux*d,y=q.y0+uy*d;cx.fillStyle='#14060fcc';cx.beginPath();cx.arc(x,y,5,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,3,0,TAU);cx.fill()}
  cx.translate(q.x1,q.y1);cx.rotate(q.a);cx.beginPath();cx.moveTo(6,0);cx.lineTo(-15,-13);cx.lineTo(-9,0);cx.lineTo(-15,13);cx.closePath();cx.lineJoin='round';cx.lineWidth=6;cx.strokeStyle='#14060f';cx.stroke();cx.fillStyle='#fff';cx.fill();cx.restore();
  // 白い指。線の上を、相手の方へすばやく動く
  const x=q.x0+(q.x1-q.x0)*e,y=q.y0+(q.y1-q.y0)*e;cx.save();cx.globalAlpha=f>.86?(1-f)/.14:1;cx.strokeStyle='#ffffff66';cx.lineWidth=15;cx.lineCap='round';cx.beginPath();cx.moveTo(x-ux*Math.min(46,L*e),y-uy*Math.min(46,L*e));cx.lineTo(x,y);cx.stroke();cx.fillStyle='#fff';cx.strokeStyle='#14060f';cx.lineWidth=3;cx.beginPath();cx.arc(x,y,16,0,TAU);cx.fill();cx.stroke();cx.restore()},
 // 腹の場面の言葉。「画面のどこからでも」は、1度だけ言う
 belly(){const w=TH.dw(TH.ang(g.boss));if(!g.thn){g.thn=1;TH.say('光る腹へ、はじけ！',`画面のどこからでも、<b>${w}</b>へすばやく。`,'any');g.thw=w}
  else if($('#coach').hidden)TH.say('光る腹へ、はじけ！');
  else if($('#coach').dataset.k==='any'&&g.thw!==w){g.thw=w;const e=$('#coach small b');if(e)e.textContent=w}},
 say(t,s,k){coach(t);const c=$('#coach');c.dataset.k=k||'';if(s)c.insertAdjacentHTML('beforeend',`<small>${s}</small>`)},
 // はずした：向きがちがえば向きを、向きが合っていれば速さ（または、もう一度）を言う
 miss(t,a){const w=TH.ang(t),d=Math.abs(Math.atan2(Math.sin(a-w),Math.cos(a-w)));g.thm=(g.thm||0)+1;d>.42?TH.say(`もっと「${TH.dw(w)}」へ、はじく`):TH.say('その向き。もう一度、はじく')},
 slow(){const t=TH.to();if(!t||g.pro!==1&&g.pro!==5)return;g.thm=(g.thm||0)+1;TH.say('もっとすばやく、はらう')},
 /* はじめて刀をふる時（抜刀のあとと、はじめの戦い）：敵がいちばん並んだ道と、抜ける先を見せる。3体以上をまとめて斬る事が2回できたら、もう出さない */
 retsu(){if(SIM||g.state!=='play'||!(g.pro===4||g.first&&!g.pro)||(g.rtN||0)>1||g.boss||g.pull||!has('dash'))return;const p=P(),L=225*(WT[g.st.wt].dl||1);if(g.rtN==null){g.rtN=0;g.rtD=g.lastD}if(g.lastD!==g.rtD){g.rtD=g.lastD;g.rtS=null;if(g.lh>2)g.rtN++}if(p.dash||p.leap||g.t-(p.dt0||-9)<.35)return;
  if(!g.rtS||g.t-g.rtS.t>.25){const n=a=>{const u=Math.cos(a),v=Math.sin(a);if(p.x+u*L<60||p.x+u*L>WW-60||p.y+v*L<100||p.y+v*L>WH-60||Math.abs(p.x+u*L-g.cam.x)>VW*.5-34)return 0;let k=0;for(const e of g.en){if(e.dead||e.born>.1)continue;const f=(e.x-p.x)*u+(e.y-p.y)*v;if(f>0&&f<L+10&&Math.abs((e.y-p.y)*u-(e.x-p.x)*v)<e.r+30)k+=Math.hypot(e.x-p.x-u*L,e.y-p.y-v*L)<46?.4:1/* 敵のまん中で止まる道より、抜けきる道を先に */}return k};let b=g.rtS?n(g.rtS.a)+.5:2.5,A=g.rtS&&b>2.5?g.rtS.a:null;if(b<2.5)b=2.5;for(let i=0;i<24;i++){const a=i*TAU/24,k=n(a);if(k>b){b=k;A=a}}g.rtS={t:g.t,a:A}}
  if(g.rtS.a!=null)KEN.saki(p.x,p.y,p.x+Math.cos(g.rtS.a)*L,p.y+Math.sin(g.rtS.a)*L)},
 // 腹の場面の見張り（毎こま）
 step(){const p=P(),b=g.boss;if(p.dash){if(g.thd!==p.dash){g.thd=p.dash;g.tha=[Math.atan2(p.dash.y2-p.dash.y,p.dash.x2-p.dash.x),{x:b.x,y:b.y}];g.thl=g.pt}return}
  if(g.thd){g.thd=null;if(!g.resc)TH.miss(b,g.tha[0]);return}
  TH.belly();
  // ずっと弾いていない人だけ、カイが自分で踏み込む（はじけたとは数えない）
  if(g.pt-(g.thl||2.4)>20&&!inp.on){g.resc=1;TH.say('カイが、踏み込んだ');dash(b.x-p.x,b.y-p.y)}},
};
