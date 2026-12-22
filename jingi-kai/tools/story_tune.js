// 物語と第二章の節の強さを決める（gassen.js の HM）。SET=1 を付けると書きこむ
// 測る：for q in 0 1 2 3; do node tools/story_tune.js $q 4 > /tmp/st_$q.txt & done; wait   書きこむ：SET=1 node tools/story_tune.js /tmp/st_?.txt
const fs=require('fs'),F=__dirname+'/../gassen.js';
if(process.env.SET){const src=fs.readFileSync(F,'utf8'),old=JSON.parse(src.match(/HM=(\[.*?\]);/)[1]);const a=Array.from({length:96},(_,i)=>old[i]||1);let n=0;for(const f of process.argv.slice(2))for(const l of fs.readFileSync(f,'utf8').split('\n')){try{const o=JSON.parse(l);a[o.n]=o.hm;n++}catch(e){}}fs.writeFileSync(F,src.replace(/HM=\[.*?\];/,'HM='+JSON.stringify(a)+';'));console.log(n+'節を書きこんだ');process.exit()}
const [part,parts]=process.argv.slice(2).map(Number),N=+process.env.N||70,ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
const c=require('./gassen_node.js')(),GS=c.GS,G=GS.G,ST=GS.ST,BASE=['bokuto','katana','bfuda','bhelm','bgreat','bspear','btwin','bscythe','barmor','bboots','bbeads'];
const EQ=+fs.readFileSync(F,'utf8').match(/EBQ=([\d.]+)/)[1],HM0=JSON.parse(fs.readFileSync(F,'utf8').match(/HM=(\[.*?\]);/)[1]);
// 着くころの仲間：はじめてのクリアの経験だけで育つとしたレベルと、目安Lv の高いほう
const at=[];for(let i=0;i<48;i++){const s=ST[i],O=GS.owned();at[i]={T:BASE.filter(k=>O[k]).slice(-10),L:Math.max(GS.meyasu0(i),G.team.reduce((a,k)=>a+GS.lvOf(k),0)/G.team.length*.95)};if(!at[i].T.includes('bokuto'))at[i].T[0]='bokuto';GS.battle(i,G.team,{sim:1});GS.winAward(s,150,.4);for(let g=0;g<400;g++){const t=G.team.filter(k=>GS.lvOf(k)<30).sort((a,b)=>GS.lvOf(a)-GS.lvOf(b))[0];if(!t||G.xp<GS.upCost(GS.lvOf(t)))break;G.xp-=GS.upCost(GS.lvOf(t));G.lv[t]=GS.lvOf(t)+1}}
const full=['bokuto','bhelm','katana','bfuda','bgreat','bspear','btwin','bscythe','barmor','bbeads'];
for(let n=part;n<96;n+=parts){const sid=n<48?n:GS.C2START+n-48,s=ST[sid];if(ONLY&&!ONLY.includes(s.id))continue;
 // 第二章は、第一章の終わり（目安44）から、進化・真の姿ぶんを入れてさらに上へ
 const L=n<48?at[n].L:44+34*Math.pow((n-48)/47,1.1),T=n<48?at[n].T.filter(k=>GS.ruleOk(s.rule,k)):full.filter(k=>GS.ruleOk(s.rule,k));
 const P=n===0?.95:n===1?.88:n===2?.78:n===3?.6:s.bs!=null?.5:s.rule?.5:.62,q0=HM0[n]||1,m1=s.m/q0,e1=s.eb/Math.pow(q0,EQ);let x=Math.log(q0),S=0,C=0;
 for(let q=0;q<N;q++){const f=Math.exp(x);s.m=m1*f;s.eb=e1*Math.pow(f,EQ);for(const k of T)G.lv[k]=Math.floor(L)+(Math.random()<L%1?1:0);const w=GS.simRun(sid,T.length?T:['bokuto'],{max:240}).win;x+=(q<12?.34:q<35?.16:.09)*(w?1-P:-P);if(q>=N*.45){S+=x;C++}}
 console.log(JSON.stringify({n,id:s.id,L:+L.toFixed(1),T:T.length,hm:+Math.exp(S/C).toFixed(2)}))}
