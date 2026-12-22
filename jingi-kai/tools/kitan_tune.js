// 奇譚の節の強さ m を測る。ブラウザなしで動く。使い方：[CR=0|1|2] [N=90] node tools/kitan_tune.js 0 16 分担 全体 > t_0.txt … のあと node tools/kitan_set.js M t_*.txt（冠2は M2、冠3は M3）
//  勝てば少し強く、負ければ少し弱くしながら続けて戦わせ、ねらった勝率に落ちつく強さを出す（後ろ6割の平均）。
//  冠1：でたらめな6体で、しかけを知らずに遊んで、3つに1つが越えられる強さ（はじめの3枚は半分）。ただし、福引を1回も引かなくても進めるように、配られた仲間（基本の仲間と、それまでの奇譚で仲間になった子。+10レベル）から役に立つ子を選び、しかけを分かって遊べば、4割は勝てるところまで（それでも、はじめの地図のほかは、でたらめの強さの65%より弱くはしない）。
//  ONLY=1-2,4-3 のように書くと、その節だけ測る。
//  冠2・3：その節に役に立つ仲間を選んで（仲間が休むので上位20体から）、しかけを分かって遊んで、55%が越えられる強さ。
const H=require('./gassen_node.js');const CR=+(process.env.CR||0),N=+(process.env.N||90);const [a,z,part,parts]=process.argv.slice(2).map(Number);const c=H(),GS=c.GS,G=GS.G,U=GS.U;for(const s of GS.ST)if(!s.kt)G.clr[s.id]=1;for(const k in U)G.own[k]=1;const KN=Object.keys(U).filter(k=>/^k\d+$/.test(k)).sort((a,b)=>a.slice(1)-b.slice(1));
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function seek(s,sid,team,p,wise,n,m0){let x=Math.log(m0),S=0,C=0,w=0;for(let q=0;q<n;q++){const m=Math.exp(x);s.m=m;s.eb=Math.round(1500*m*(1+.15*s.k));const r=GS.simRun(sid,team(),{max:200,wise}).win;const st=q<12?.7:q<30?.35:.18;x+=st*(r?1-p:-p);if(q>=n*.4){S+=x;C++;w+=r}}return {m:Math.exp(S/C),w:w/C}}
function tune(i,k){const sid=GS.ktSid(i,k,CR),s=GS.ST[sid],ok=Object.keys(U).filter(x=>GS.ruleOk(s.rule,x)),wall=ok.includes('bokuto')?['bokuto']:[],setL=L=>{for(const x in U)G.lv[x]=L};setL(s.lv);const m0=s.m;
 const nd=GS.needOf(s),given=ok.filter(x=>!U[x].j&&!U[x].ga&&!U[x].evu&&(!U[x].kn||KN.indexOf(x)<i)).sort((x,y)=>GS.fitOf(y,nd)-GS.fitOf(x,nd)),gw=given.filter(x=>GS.WALLS.includes(x)&&x!=='bokuto').slice(0,1),basic=[...given.filter(x=>!GS.WALLS.includes(x)).slice(0,9)],rk=ok.filter(x=>!GS.WALLS.includes(x)).sort((x,y)=>GS.fitOf(y,nd)-GS.fitOf(x,nd)).slice(0,20),w2=ok.filter(x=>GS.WALLS.includes(x)&&x!=='bokuto');
 if(CR){const r=seek(s,sid,()=>[...wall,...shuf(w2.slice()).slice(0,CR<2?1:0),...shuf(rk.slice())].slice(0,s.tm),.55,1,N,m0);return {i,k,id:s.id,m:+r.m.toFixed(2),was:m0}}
 const r=seek(s,sid,()=>[...wall,...shuf(ok.filter(x=>x!=='bokuto'))].slice(0,s.tm),i<3?.5:.34,0,N,m0);setL(s.lv+10);const b=seek(s,sid,()=>[...wall,...gw,...shuf(basic.slice())].slice(0,s.tm),.4,1,Math.round(N*.6),r.m);
 return {i,k,id:s.id,m:+Math.max(Math.min(r.m,b.m),i?r.m*.65:0).toFixed(2),was:m0,rnd:+r.m.toFixed(2),basic:+b.m.toFixed(2),bas:b.m<r.m?1:0}}
const ONLY=process.env.ONLY&&process.env.ONLY.split(',');let n=0;for(let i=a;i<z;i++)for(let k=0;k<4;k++){if(ONLY&&!ONLY.includes((i+1)+'-'+(k+1)))continue;if(parts&&(n++%parts)!==part)continue;console.log(JSON.stringify(tune(i,k)))}
