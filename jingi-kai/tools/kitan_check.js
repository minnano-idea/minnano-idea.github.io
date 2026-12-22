// 奇譚は「編成を考えないと越えられない」か。いつも同じ編成・でたらめ・節に合わせた編成で、冠1の64節（分担）を目安レベルで戦わせる
// 使い方：node tools/kitan_check.js 分担 全体 [冠0-2]
const c=require('./gassen_node.js')();const GS=c.GS,G=GS.G,U=GS.U,[part,parts,cr]=process.argv.slice(2).map(Number);for(const s of GS.ST)if(!s.kt)G.clr[s.id]=1;for(const k in U)G.own[k]=1;const ks=Object.keys(U),C=cr||0;
const FIX={'壁2と強い範囲':['bokuto','thelm','naru','hi','ryu','tama'],'高い順':['mumei','hi','z4','z1','bokuto','bhelm'],'天靴と千里':['bokuto','thelm','tboots','bhelm','senri','kage'],'万能ねらい':['bokuto','thelm','mumei','z2','tfuda','ryu'],'福引で強い6':['thelm','z2','z4','tfuda','z8','bokuto']};
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ONLY=process.env.ONLY&&process.env.ONLY.split(',');let n=0;for(let i=0;i<GS.KT.length;i++)for(let k=0;k<4;k++){if(ONLY&&!ONLY.includes((i+1)+'-'+(k+1)))continue;if(n++%parts!==part)continue;const sid=GS.ktSid(i,k,C),s=GS.ST[sid];for(const x of ks)G.lv[x]=s.lv;const ok=ks.filter(x=>GS.ruleOk(s.rule,x)),w1=ok.includes('bokuto')?['bokuto']:[],need=GS.needOf(s),win=t=>GS.simRun(sid,t.filter(x=>ok.includes(x)).slice(0,s.tm),{max:240,wise:1});
 const o={id:s.id,n:s.n};for(const f in FIX){let w=0;for(let q=0;q<2;q++)w+=win(FIX[f]).win;o[f]=w/2}
 let r=0;for(let q=0;q<8;q++)r+=win([...w1,...shuf(ok.filter(x=>x!=='bokuto'))]).win;o.rnd=r/8;
 // 節に合わせる：役に立つ順の上位から選んだ編成を8つ試し、勝てた編成の数と、いちばん良い編成の時間
 const hw=(s.v&&s.v[6]>8)?2:1,tl=ok.filter(x=>!GS.WALLS.includes(x)).sort((a,b)=>GS.fitOf(b,need)-GS.fitOf(a,need)),top=tl.slice(0,Math.min(14,Math.max(s.tm-1-hw,Math.ceil(tl.length*.4)))),walls=ok.filter(x=>GS.WALLS.includes(x)&&x!=='bokuto');let g=0,t=[];for(let q=0;q<8;q++){const R=win([...w1,...shuf(walls.slice()).slice(0,hw),...shuf(top.slice())]);if(R.win){g++;t.push(R.t)}}o.fit=g/8;o.t=t.length?Math.round(t.reduce((a,b)=>a+b,0)/t.length):null;console.log(JSON.stringify(o))}
