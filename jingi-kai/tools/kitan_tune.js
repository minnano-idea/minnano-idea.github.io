// 奇譚の節の強さを測る。ブラウザなしで動く。使い方：node tools/kitan_tune.js 0 16 [並べる数の分担 n 全体 z]
//  6体の編成ごとに「越えられる強さ」を測り、合わせた編成の上位÷1.25 と、基本の仲間だけ（+10レベル）の上位から、節の m を決める。冠2・3は CR=1、CR=2 を付ける。
//  rnd＝でたらめな編成が越えられる割合、fit＝極の性に強い仲間を3体入れた編成が越えられる割合
const fs=require('fs'),path=require('path');const H=require('./gassen_node.js');
const CR=+(process.env.CR||0);const [a,z,part,parts]=process.argv.slice(2).map(Number);const c=H();const GS=c.GS,G=GS.G,U=GS.U;for(const s of GS.ST)if(!s.kt)G.clr[s.id]=1;for(const k in U)G.own[k]=1;
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const mul=L=>1+.15*(L-1);
function tune(i,k,N){const sid=GS.ktSid(i,k,CR),s=GS.ST[sid];const ok=Object.keys(U).filter(x=>GS.ruleOk(s.rule,x)),wall=GS.ruleOk(s.rule,'bokuto')?['bokuto']:[];
 const prs=[...new Set(s.w.filter(w=>GS.wo(w).hard).map(GS.wPr).filter(Boolean))],good=ok.filter(x=>(U[x].st||[]).some(p=>prs.includes(p)));const basic=ok.filter(x=>!U[x].j&&!U[x].ga&&!U[x].evu);
 const setL=L=>{for(const x in U)G.lv[x]=L};const win=(t,m)=>{s.m=m;s.eb=Math.round(1500*m*(1+.15*k));return GS.simRun(sid,t,{max:200}).win};// 200秒で決着しなければ負けと数える（長い押し合いにしない）
 const pow=t=>{let lo=Math.log(.15),hi=Math.log(mul(s.lv)*14);for(let q=0;q<6;q++){const mid=(lo+hi)/2;if(win(t,Math.exp(mid)))lo=mid;else hi=mid}return Math.exp(lo)};
 const rt=()=>[...wall,...shuf(ok.filter(x=>!wall.includes(x)))].slice(0,s.tm);
 const gt=()=>{const g=shuf(good.slice()).slice(0,3),r=shuf(ok.filter(x=>!g.includes(x)&&!wall.includes(x)));return [...wall,...g,...r].slice(0,s.tm)};
 const gb=basic.filter(x=>good.includes(x));const bt=()=>[...new Set([...wall,...gb,...shuf(basic.slice())])].slice(0,s.tm);
 setL(s.lv);const R=[],Gd=[];for(let q=0;q<N;q++){R.push(pow(rt()));Gd.push(pow(gt()))}setL(s.lv+10);const Bs=[];if(basic.length&&!CR)for(let q=0;q<Math.ceil(N/2);q++)Bs.push(pow(bt()));
 R.sort((x,y)=>x-y);Gd.sort((x,y)=>y-x);Bs.sort((x,y)=>y-x);const top=Gd.concat(R).sort((x,y)=>y-x)[Math.floor(N*.15)],bs=Bs.length?Bs[Math.min(1,Bs.length-1)]:99;// 冠1：基本の仲間だけでも届くところと、合わせた編成の上位との真ん中。冠2・3：仲間が休むので、合わせた編成の真ん中より少し下
 const cut=top/1.25,m=+(CR?Gd[Math.floor(N*.4)]/1.1:bs<cut?Math.sqrt(bs*cut):cut).toFixed(2);
 return {id:s.id,m,top:+top.toFixed(2),basic:+bs.toFixed(2),rnd:+(R.filter(x=>x>=m).length/N).toFixed(2),fit:+(Gd.filter(x=>x>=m).length/N).toFixed(2),lv:s.lv}}
let n=0;for(let i=a;i<z;i++)for(let k=0;k<4;k++){if(parts&&(n++%parts)!==part)continue;console.log(JSON.stringify(Object.assign({i,k},tune(i,k,+process.env.N||24))))}
