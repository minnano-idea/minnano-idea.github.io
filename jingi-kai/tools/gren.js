// グレンの師匠の試練：「攻め続ける」と「床を避け、炎が弱まるのを待つ」を同じ乱数で比べる。node tools/gren.js ポート 回数
const {chromium}=require('playwright');const [,,PT,N='24']=process.argv;
(async()=>{const b=await chromium.launch();const O=[];await Promise.all([['攻め続ける',0],['見切り中心で攻める',1],['床を避けて待つ',2]].map(async([nm,md],ix)=>{const p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>O.push('ERR '+e.message));await p.addInitScript(()=>{window.NOTOUR=1});await p.goto(`http://localhost:${PT}/jingi-kai/`);await p.waitForTimeout(400);
const r=await p.evaluate(([N,md])=>{const J=__J;let sd=1;const rng=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};J.SIM=true;J.WZ='s';const out=[],a=3;
 for(let q=0;q<N;q++){sd=1000+q*77;Math.random=rng;J.SIS.go(a);const g=J.g,inp=J.inp;let T=0,nd=.3,mk=0;const dt=1/60;while(J.g===g&&T<120&&g.state!=='dead'&&g.state!=='win'){T+=dt;nd-=dt;if(g.state==='pause')g.state='play';if(g.state==='boon'){const x=document.querySelector('#bo button');x&&x.click()}inp.on=false;inp.kx=inp.ky=0;const P=g.p,e=g.boss&&!g.boss.dead?g.boss:null;
  if(e&&g.state==='play'){const D=Math.hypot(P.x-e.x,P.y-e.y);if(e.km){if(nd<=0){J.dash(1,0);nd=.4}}
   else{const w=HB.mkW?HB.mkW():.3,now=md?HB.mkNow():null;
    if(now&&!P.dash&&nd<.2){const s=now.x!=null?now:e;J.dash((s.x-P.x)||1,s.y-P.y);nd=.35;mk++}
    else if(md===2){// 床（残る火）から離れ、炎の構えの間は外で待つ。弱まったら斬る
     const F=g.zn.filter(z=>z.keep>0&&!z.fol);let vx=0,vy=0;for(const z of F){const d=Math.hypot(P.x-z.x,P.y-z.y)||1,m=z.r+46-d;if(m>0){vx+=(P.x-z.x)/d*m;vy+=(P.y-z.y)/d*m}}
     const hot=e.moe>0;if(hot&&D<245){vx+=(P.x-e.x)/D*(245-D);vy+=(P.y-e.y)/D*(245-D)}
     const l=Math.hypot(vx,vy);if(F.some(z=>Math.hypot(P.x-z.x,P.y-z.y)<z.r+6)&&nd<=0){J.dash(vx||1,vy);nd=.35}else if(l>3){inp.kx=vx/l;inp.ky=vy/l}
     else if(!hot&&nd<=0){const X=e.x,Y=e.y;const hitF=F.some(z=>{const t=Math.max(0,Math.min(1,((z.x-P.x)*(X-P.x)+(z.y-P.y)*(Y-P.y))/(D*D||1)));return Math.hypot(P.x+(X-P.x)*t-z.x,P.y+(Y-P.y)*t-z.y)<z.r});if(!hitF||e.op>0||e.brk>0){J.dash(X-P.x,Y-P.y);nd=.3}}}
    else if(nd<=0){J.dash(e.x-P.x,e.y-P.y);nd=.3}}}
  J.step(dt)}inp.kx=inp.ky=0;const t=J.SHT[a],w=g.state==='win',H={};for(const h of g.hl||[]){const k=h.k||h.n||h[0]||'?';H[k]=(H[k]||0)+1}out.push({w,t:T,h:(g.hl||[]).length,H,mk,s:w&&g.shc.b>=t.q2[1]&&g.shc.c>=t.q3[1]});g.state='x';J.BX.out()}return out},[+N,md]);
 const W=r.filter(o=>o.w),L=W.map(o=>o.t).sort((x,y)=>x-y),H={};for(const o of r)for(const k in o.H)H[k]=(H[k]||0)+o.H[k];O[ix]=`${PT} グレン ${nm} 勝ち ${W.length}/${r.length} 全条件 ${r.filter(o=>o.s).length} 中央値 ${L.length?L[L.length>>1].toFixed(0):'-'}秒 被弾 ${(r.reduce((x,o)=>x+o.h,0)/r.length).toFixed(1)} 見切り ${(r.reduce((x,o)=>x+o.mk,0)/r.length).toFixed(1)} 傷 ${JSON.stringify(H).slice(0,160)}`}));console.log(O.join('\n'));await b.close()})();
