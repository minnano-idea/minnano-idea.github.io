// 自動で遊ぶ手。画面に見えている事だけで動く。look 上手な人（見て、踏みこむ）／mid ふつうの人（反応が遅く、見おとす）／aim 主を狙って連打／rand でたらめ／updown 上下交互／none 何もしない／waza 上手な人が、長い隙では1回だけ居合を入れ、吹雪の輪の中では溜めて待つ
module.exports=`window.BOT=function(J,po,IV){IV=IV||.3;const R=()=>Math.random(),K={look:{see:.26,miss:.04,par:.92,j0:.10,j1:.24,hint:.97,iv:.5,op:.3,hd:.2},waza:{see:.26,miss:.04,par:.92,j0:.10,j1:.24,hint:.97,iv:.5,op:.3,hd:.2},mid:{see:.4,miss:.34,par:.42,j0:.02,j1:.34,hint:.62,iv:.52,op:.36,hd:.45}}[po];
 let nd=.3,n=0,lz=null,lh='',lw=0,C={n:0,sp:0,lp:0,mk:0,bk:0,ia:0},ld=null,memo=new WeakMap(),hk='',ht=0,hOK=true;
 const inz=(z,x,y,m)=>{if(z.line){const dx=z.x2-z.x,dy=z.y2-z.y,l=Math.hypot(dx,dy)||1,f=Math.max(0,Math.min(l,((x-z.x)*dx+(y-z.y)*dy)/l));return Math.hypot(x-z.x-dx/l*f,y-z.y-dy/l*f)<z.w+m+10}const d=Math.hypot(x-z.x,y-z.y);return d<z.r+m&&(!z.dn||d>z.dn-4)};
 return{C,tick(g,dt){const P=g.p,B=g.boss&&!g.boss.dead?g.boss:null,km=B&&B.km,inp=J.inp;nd-=dt;if(P.dash&&P.dash!==ld){ld=P.dash;C.n++;if(ld.mk)C.mk++;if(ld.bk)C.bk++;if(ld.ia)C.ia++}
  if(g.state==='pause')g.state='play';if(g.state==='boon'){const b=document.querySelector('#bo button');b&&b.click()}if(g.state!=='play')return;
  let e=null,bd=1e9;for(const o of g.en){if(o.dead)continue;const z=Math.hypot(o.x-P.x,o.y-P.y);if(z<bd){bd=z;e=o}}
  const to=(q,s)=>J.dash(q.x-P.x+(R()-.5)*s,q.y-P.y+(R()-.5)*s);
  if(!K){inp.kx=inp.ky=0;if(po==='none'||nd>0)return;nd=IV;n++;if(po==='updown')J.dash(0,n%2?-1:1);else if(po==='rand'){const t=R()*6.283;J.dash(Math.cos(t),Math.sin(t))}else{const q=B||e;if(q)to(q,30)}if(P.ult>=100)J.ult();return}
  inp.kx=inp.ky=0;if(km){inp.on=false;if(nd<=0){J.dash(1,0);nd=1/(po==='look'||po==='waza'?2.5:2.3)}if(P.ult>=100)J.ult();return}
  // 当たりそうな攻撃（見えてから see 秒たって、はじめて気づく）
  let th=null;for(const z of g.zn){if(z.keep!=null||z.bz||z.nop||z.line&&!z.hl)continue;const m=z.m||1;if(m-z.t<K.see)continue;if(!inz(z,P.x,P.y,8))continue;let q=memo.get(z);if(!q){q={ok:R()>K.miss,par:R()<K.par,j:K.j0+R()*(K.j1-K.j0)};memo.set(z,q)}if(!q.ok)continue;if(!th||z.t<th.z.t)th={z,q,e:z.src,t:z.t}}
  const A=B&&B.act;if(A&&A.rx!=null&&(A.ph===1||A.ph===2)){const D=Math.hypot(P.x-B.x,P.y-B.y),t=(A.ph===1?A.w:0)+Math.max(0,D-B.r-14)/(A.sp||770),s=Math.abs(-(P.x-B.x)*A.ry+(P.y-B.y)*A.rx),f=(P.x-B.x)*A.rx+(P.y-B.y)*A.ry;if(s<B.r+26&&f>0&&(A.W||1)-(A.w||0)>K.see){const kk=A.z||A;let q=memo.get(kk);if(!q){q={ok:R()>K.miss,par:R()<K.par,j:K.j0+R()*(K.j1-K.j0)};memo.set(kk,q)}if(q.ok&&(!th||t<th.t))th={z:{x:B.x,y:B.y},q,e:B,t,ch:1,A}}}
  if(th){const w=th.e||B||th.z,can=J.has('dodge')&&th.q.par&&w&&!w.dead;
   if(can){if(th.t<=th.q.j){if(!P.dash){J.dash(w.x-P.x||1,w.y-P.y);inp.on=false;nd=.3}return}if(th.t<.62){if(J.has('iai')&&(po==='look'||po==='waza')&&th.t>.3){inp.on=true;inp.x=inp.ox=inp.y=inp.oy=0}return}}
   else if(th.t<.8){if(nd<=0){let x,y;if(th.ch){x=-th.A.ry;y=th.A.rx;if((P.x-w.x)*x+(P.y-w.y)*y<0){x=-x;y=-y}}else if(th.z.line){const dx=th.z.x2-th.z.x,dy=th.z.y2-th.z.y;x=-dy;y=dx;if((P.x-th.z.x)*x+(P.y-th.z.y)*y<0){x=-x;y=-y}}else if(th.z.dn){x=th.z.x-P.x;y=th.z.y-P.y}else{x=P.x-th.z.x+(R()-.5)*20;y=P.y-th.z.y+(R()-.5)*20}J.dash(x,y);nd=K.iv}return}}
  // 火のたまり場に立っていたら出る
  for(const z of g.zn)if(z.keep>0&&!z.fol&&Math.hypot(P.x-z.x,P.y-z.y)<z.r+6&&nd<=0){J.dash(P.x-z.x+(R()-.5)*30,P.y-z.y+(R()-.5)*30);nd=K.iv;return}
  let H=J.hint&&B?J.hint():null;if(H){const k=H.k+(H.tx?H.tx.ph:'');if(k!==hk){hk=k;ht=g.t;hOK=R()<K.hint}if(H.k!=='atk'&&(!hOK||g.t-ht<K.hd))H=H.k==='wait'||H.k==='go'?(hOK?{k:'idle'}:null):null}
  if(H&&H.k==='idle')return;
  if(H&&H.k==='wait'){if(po==='waza'&&H.x==null&&g.zn.some(z=>z.bz))H.hold=1;inp.on=!!H.hold;if(H.hold){inp.x=inp.ox=inp.y=inp.oy=0}if(H.x!=null){const x=H.x-P.x,y=H.y-P.y,l=Math.hypot(x,y);if(l>12){inp.on=false;inp.kx=x/l;inp.ky=y/l}}return}
  if(po==='waza'&&B&&J.has('iai')){const L=Math.max(B.op,B.brk),o=L>0?(B.op>0?'o':'b'):'';if(!o)C.go=0;else if(!C.go&&!(H&&(H.k==='spin'||H.k==='leap'))){if(P.iai){C.rl=(C.rl||0)+dt;if(C.rl>.1){to(B,20);inp.on=false;C.rl=0;C.go=1;nd=.2}return}if(L>1.3){if(!P.dash){inp.on=true;inp.x=inp.ox=inp.y=inp.oy=0}return}C.go=1}}
  inp.on=false;if(H&&H.k==='spin'){if(J.spin())C.sp++;return}if(H&&H.k==='leap'){if(J.leap())C.lp++;return}
  if(H&&H.k==='go'){if(nd<=0){J.dash(H.x-P.x,H.y-P.y);nd=H.c||.35}return}
  if(!B&&R()<.1*(K.hint)){if(J.has('leap')&&g.en.some(q=>q.th&&!q.dead)&&!(P.cl>0)&&J.leap())C.lp++;else if(J.has('spin')&&g.en.some(q=>q.ln&&!q.dead&&Math.hypot(q.x-P.x,q.y-P.y)<280)&&!(P.cs>0)&&J.spin())C.sp++}
  if(P.ult>=100&&(!B||B.brk>0||B.op>0||R()<.01))J.ult();
  if(nd<=0){let q=H&&H.tx||null;if(!q)q=B&&(B.brk>0||B.op>0||R()<.6)?B:e;if(q){if(J.has('iai')&&B&&B.op>1.4&&po==='look'&&!C.wi){C.wi=1}to(q,36)}nd=(B&&(B.brk>0||B.op>0)||!B?K.op:K.iv)*(.9+R()*.2)}}}}`;
