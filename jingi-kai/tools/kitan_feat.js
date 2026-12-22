// 節ごとの「答え」を測る：でたらめな6体で何度も戦い、持ち味（gassen.js の TRT）ごとに、入れたときの勝率の差を出す。
// 使い方：node tools/kitan_feat.js 分担 全体 回数 > f_0.txt … のあと node tools/kitan_set.js V f_*.txt
const c=require('./gassen_node.js')();const GS=c.GS,G=GS.G,U=GS.U,[part,parts,N]=process.argv.slice(2).map(Number);for(const s of GS.ST)if(!s.kt)G.clr[s.id]=1;for(const k in U)G.own[k]=1;const ks=Object.keys(U);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ONLY=process.env.ONLY&&process.env.ONLY.split(',');let n=0;for(let i=0;i<GS.KT.length;i++)for(let k=0;k<4;k++){if(ONLY&&!ONLY.includes((i+1)+'-'+(k+1)))continue;if(n++%parts!==part)continue;const sid=GS.ktSid(i,k,0),s=GS.ST[sid];for(const x of ks)G.lv[x]=s.lv;const ok=ks.filter(x=>GS.ruleOk(s.rule,x)),w1=ok.includes('bokuto')?['bokuto']:[],need=GS.needOf(s),W={},C={};let w=0;
 for(let q=0;q<N;q++){const t=[...w1,...shuf(ok.filter(x=>x!=='bokuto'))].slice(0,s.tm),r=GS.simRun(sid,t,{max:240,wise:q%2});w+=r.win;for(const x of t){C[x]=(C[x]||0)+1;if(r.win)W[x]=(W[x]||0)+1}}
 const A=Object.keys(C).filter(x=>x!=='bokuto'),v=GS.TRT.map(f=>{let a=[0,0],b=[0,0];for(const x of A){const g=f(U[x],x,need)?a:b;g[0]+=W[x]||0;g[1]+=C[x]}return a[1]>=N*.12&&b[1]>=N*.12?Math.round((a[0]/a[1]-b[0]/b[1])*100):0});
 console.log(JSON.stringify({i,k,id:s.id,win:+(w/N).toFixed(2),v}))}
