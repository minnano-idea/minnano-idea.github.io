// 新しい数字（切り替え式 window.__NN）で節を遊ばせる（12/20）。試験用の人物の神器レベルは NL=20 など。敵の強さは表の m（倍率）。
// NODODGE=1 BP=tetsu node jingi-kai/tools/nnsim.js '[[節の番号,倍率,"A"|"B",攻撃倍率,回数,合わない攻撃の通り方],...]'
// 節を、編成を変えて自動で遊ばせる
const {chromium}=require('playwright');
const runs=JSON.parse(process.argv[2]);const SMART=process.env.SMART==='1';// [[節番号, 敵レベル, 編成名, 攻撃倍率, 回数],...]
const LO={
 A:{w:'naru',c1:'raishin',c2:'tama',h:'funka',b:'hgoromo',f:'senri'},
 B:{w:'setsu',c1:'kagami',c2:'tama',h:'fukai',b:'shura',f:'koori'},
 F:{w:'hoshi',c1:'raishin',c2:'tama',h:'funka',b:'hgoromo',f:'senri'}};
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.NOTOUR=1});
await p.route('**/game.js',async r=>{const res=await r.fetch();let t=await res.text();t=t.replace('if(TM){s.ATK*=TM.atk;s.HP*=TM.hp}','if(TM){s.ATK*=TM.atk;s.HP*=TM.hp}s.ATK*=window.__AX||1;');r.fulfill({response:res,body:t})});
await p.goto('http://localhost:8765/jingi-kai/');await p.waitForTimeout(800);
for(const [fi,lv,lo,ax,n,rf] of runs)for(let k=0;k<n;k++){
 const r=await p.evaluate(([fi,lv,L,ax,rf,SM,ND,process_bp,NL])=>{const J=__J;const s=J.fresh();s.intro=true;s.tut=99;s.lv=60;s.hi=60;s.clear={0:5,1:5,2:5,3:5,4:5,5:5};s.waza={dash:1,back:1,spin:1,dodge:1,leap:1,iai:1};s.heard={0:1,1:1,2:1,3:1,4:1,5:1};s.fu={};FU.forEach(f=>s.fu[f.id]=1);J.S=s;
  for(const sl in L){const it=J.makeItem(60,4,{j:L[sl]});it.nl=window.__NL||20;s.inv.push(it);s.jdex[L[sl]]=1;s.eq[sl]=it.id}
  window.__AX=ax;window.__NN=1;window.__NL=NL;window.__SMART=SM;window.__NODODGE=ND;J.SIM=true;window.__res=null;FU[fi].m=lv;if(rf!=null)FU[fi].rf=rf;if(process_bp)FU[fi].bp=process_bp;J.fuGo(fi);const g0=J.g;let t=0,mh=1,mj=99;const dt=1/30;
  while(J.g&&t<120){const g=J.g,P=g.p;if(g.state==='play'){if(P.ult>=100)J.ult();if(!P.dash&&!P.leap&&P.ch>=1){let be=null,bd=1e9;for(const e of g.en){if(e.dead)continue;const q=window.__SMART&&g.jin!=null?Math.hypot(e.x-450,e.y-1240)+.35*Math.hypot(e.x-P.x,e.y-P.y):Math.hypot(e.x-P.x,e.y-P.y);if(q<bd){bd=q;be=e}}if(be)J.dash(be.x-P.x,be.y-P.y)}}J.step(dt);t+=dt;if(J.g){window.__bg=[J.g.bigN||0,J.g.bigA||0]}if(J.g&&J.g.p){mh=Math.min(mh,J.g.p.hp/J.g.st.HP);if(J.g.jin!=null)mj=Math.min(mj,J.g.jin)}}
  const res=window.__res,G=J.g;const big=G?[G.bigN||0,G.bigA||0]:window.__bg;const info=G?{wave:G.wave,kills:G.kills,php:+(G.p.hp/G.st.HP).toFixed(2)}:null;if(J.g)J.g.state='x';J.SIM=false;window.__AX=1;
  const c=J.calc();return {ATK:Math.round(c.ATK),HP:Math.round(c.HP),pow:c.power,big,minHp:+mh.toFixed(2),fu:FU[fi].id,lv,win:res?res.win:null,t:res?+res.t.toFixed(1):null,hp:res?+res.hp.toFixed(2):null,info}},[fi,lv,LO[lo],ax,rf,SMART,process.env.NODODGE==='1',process.env.BP||null,+(process.env.NL||20)]);
 console.log(lo,'x'+ax,JSON.stringify(r))}
console.log('errs',errs.slice(0,3));await b.close()})();
