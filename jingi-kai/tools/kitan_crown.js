// 冠2・冠3は、手持ちの仲間で4節とも越えられるか（一度勝った仲間は残りの節で休む）。
// 使い方：node tools/kitan_crown.js 分担 全体 冠(1か2) 手持ちの数(省くと全員)
const c=require('./gassen_node.js')();const GS=c.GS,G=GS.G,U=GS.U,[part,parts,cr,own]=process.argv.slice(2).map(Number);for(const s of GS.ST)if(!s.kt)G.clr[s.id]=1;const all=Object.keys(U);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};const base=all.filter(k=>!U[k].j&&!U[k].ga&&!U[k].evu);
for(let i=0;i<GS.KT.length;i++){if(i%parts!==part)continue;let done=0,tries=0;const T=2;let left=[];for(let q=0;q<T;q++){const have=own?[...new Set([...base,...shuf(all.filter(k=>!base.includes(k)))])].slice(0,own):all;const rest=new Set();let ok=0;
  // 手ごわい節から、合う仲間を割り当てる。1節につき5回まで編成を変えて挑む
  const st=[0,1,2,3].map(k=>GS.ST[GS.ktSid(i,k,cr)]);for(const s of st){for(const x of all)G.lv[x]=s.lv;const n=GS.needOf(s);let win=false;for(let t=0;t<5&&!win;t++){tries++;const av=have.filter(x=>!rest.has(x)&&GS.ruleOk(s.rule,x)),w=shuf(av.filter(x=>GS.WALLS.includes(x)&&x!=='bokuto')).slice(0,s.tm>4?1:0),f=av.filter(x=>!GS.WALLS.includes(x)).map(x=>[x,GS.fitOf(x,n)+Math.random()*(.5+t*.6)+Math.log(U[x].c)*.25]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);const team=[...(GS.ruleOk(s.rule,'bokuto')?['bokuto']:[]),...w,...f].slice(0,s.tm);const r=GS.simRun(GS.ktSid(i,s.k,cr),team,{max:240,wise:1});if(r.win){win=true;team.forEach(x=>x!=='bokuto'&&rest.add(x))}}if(win)ok++;else left.push(s.k+1)}if(ok===4)done++}
 console.log(JSON.stringify({i:i+1,n:GS.KT[i].n,done:done+'/'+T,tries,left:left.join(',')}))}
