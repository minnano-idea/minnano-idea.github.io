// 物語と第二章の節の強さを決める（gassen.js の HM）。SET=1 を付けると書きこむ
// 測る：for q in 0 1 2 3; do node tools/story_tune.js $q 4 > /tmp/st_$q.txt & done; wait   書きこむ：SET=1 node tools/story_tune.js /tmp/st_?.txt
const fs=require('fs'),F=__dirname+'/../gassen.js';
if(process.env.SET){const src=fs.readFileSync(F,'utf8'),old=JSON.parse(src.match(/HM=(\[.*?\]);/)[1]);const a=Array.from({length:96},(_,i)=>old[i]||1);let n=0;for(const f of process.argv.slice(2))for(const l of fs.readFileSync(f,'utf8').split('\n')){try{const o=JSON.parse(l);a[o.n]=o.hm;n++}catch(e){}}fs.writeFileSync(F,src.replace(/HM=\[.*?\];/,'HM='+JSON.stringify(a)+';'));console.log(n+'節を書きこんだ');process.exit()}
// OWN=1：福引の仲間も4割ほど持ち、相手に合わせて編成する子で測る（基本の仲間だけで測った値と、まん中を取って HM に入れる）
// KID=1：はじめの4つの地（16節）を「でたらめにボタンを押し、2秒ごとになぞる子」で測る（上手な自動の手つきで決めると、子は1-3から負け続ける）
const KP=[.97,.95,.9,.86,.82,.78,.72,.64,.6,.56,.52,.44,.42,.38,.35,.28];
const kidRun=(GS,sid,T,act)=>{const R=Math.random;GS.battle(sid,T,{sim:1});const B=GS.B;let td=1.5,ts=2;while(B.state==='play'&&B.t<260){GS.step(1/30);td-=1/30;ts-=1/30;if(td<=0){td=.5+R()*.9;if(R()<.12)GS.wallet();else for(let i=0;i<3;i++)if(GS.deploy(B.team[R()*B.team.length|0]))break;if(B.cn>=B.cnMax&&R()<.35)GS.cannon()}
 if(act&&ts<=0){ts=2;const e=B.e.filter(e=>!e.dead).sort((a,b)=>(GS.windOf(b)?1e4:b.y)-(GS.windOf(a)?1e4:a.y))[0];if(e&&B.sl>=1){const dy=(R()-.5)*70;GS.slash(50,e.y-20+90+dy,50+(R()-.5)*30,e.y-20-90+dy)}}}return {win:B.state==='win'}};
// MASH=1：「たまったら、すぐ全部押す子」で測る（OWN と一緒に使う）。この子が3〜4割しか勝てない所まで上げると、考えて出す意味が出る
const mashRun=(GS,sid,T)=>{GS.battle(sid,T,{sim:1});const B=GS.B;let nt=0;while(B.state==='play'&&B.t<240){nt-=1/30;if(nt<=0){nt=.25;for(const k of B.team)GS.deploy(k);if(B.w<4&&Math.random()<.3)GS.wallet();if(B.cn>=B.cnMax)GS.cannon();GS.botKai(null,false)}GS.step(1/30)}return {win:B.state==='win'}};
const [part,parts]=process.argv.slice(2).map(Number),N=+process.env.N||70,ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
const c=require('./gassen_node.js')(),GS=c.GS,G=GS.G,ST=GS.ST,BASE=['bokuto','katana','bfuda','bhelm','bgreat','bspear','btwin','bscythe','barmor','bboots','bbeads'];
const EQ=+fs.readFileSync(F,'utf8').match(/EBQ=([\d.]+)/)[1],HM0=JSON.parse(fs.readFileSync(F,'utf8').match(/HM=(\[.*?\]);/)[1]);
// 着くころの仲間：はじめてのクリアの経験だけで育つとしたレベルと、目安Lv の高いほう
const at=[];for(let i=0;i<48;i++){const s=ST[i],O=GS.owned();at[i]={T:BASE.filter(k=>O[k]).slice(-10),L:Math.max(GS.meyasu0(i),G.team.reduce((a,k)=>a+GS.lvOf(k),0)/G.team.length*.95)};if(!at[i].T.includes('bokuto'))at[i].T[0]='bokuto';GS.battle(i,G.team,{sim:1});GS.winAward(s,150,.4);for(let g=0;g<400;g++){const t=G.team.filter(k=>GS.lvOf(k)<30).sort((a,b)=>GS.lvOf(a)-GS.lvOf(b))[0];if(!t||G.xp<GS.upCost(GS.lvOf(t)))break;G.xp-=GS.upCost(GS.lvOf(t));G.lv[t]=GS.lvOf(t)+1}}
const full=['bokuto','bhelm','katana','bfuda','bgreat','bspear','btwin','bscythe','barmor','bbeads'];
for(let n=part+(+process.env.FROM||0);n<(process.env.KID?16:96);n+=parts){const sid=n<48?n:GS.C2START+n-48,s=ST[sid];if(ONLY&&!ONLY.includes(s.id))continue;
 // 第二章は、第一章の終わり（目安44）から、進化・真の姿ぶんを入れてさらに上へ
 const L=process.env.KID?GS.meyasu0(n):n<48?at[n].L:44+34*Math.pow((n-48)/47,1.1),T=n<48?at[n].T.filter(k=>GS.ruleOk(s.rule,k)):full.filter(k=>GS.ruleOk(s.rule,k));
 const P=process.env.KID?KP[n]:n===0?.95:n===1?.88:n===2?.78:n===3?.6:process.env.MASH?.35:process.env.OWN?(s.bs!=null?.66:.76):s.bs!=null?.55:s.rule?.55:.66,q0=HM0[n]||1,m1=s.m/q0,e1=s.eb/Math.pow(q0,EQ);let x=Math.log(q0),S=0,C=0;
 for(let q=0;q<N;q++){const f=Math.exp(x);s.m=m1*f;s.eb=e1*Math.pow(f,EQ);for(const k of T)G.lv[k]=Math.floor(L)+(Math.random()<L%1?1:0);if(process.env.OWN){for(const k in GS.U)G.lv[k]=Math.floor(L)+(Math.random()<L%1?1:0);G.own={};const Q=Object.keys(GS.U).filter(k=>GS.U[k].ga&&!GS.U[k].kn).sort(()=>Math.random()-.5);for(const k of Q.slice(0,Math.round(Math.min(48,n)*.4)))G.own[k]=1}const w=(process.env.KID?kidRun(GS,sid,T.length?T:['bokuto'],1):process.env.MASH?mashRun(GS,sid,GS.autoTeam(sid,'smart')):GS.simRun(sid,process.env.OWN?GS.autoTeam(sid,'smart'):T.length?T:['bokuto'],{max:240})).win;x+=(q<12?.34:q<35?.16:.09)*(w?1-P:-P);if(q>=N*.45){S+=x;C++}}
 console.log(JSON.stringify({n,id:s.id,L:+L.toFixed(1),T:T.length,hm:+Math.exp(S/C).toFixed(2)}))}
