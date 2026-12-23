// 基本の仲間だけ（神器なし・節を順に越えた子）と、神器ありを並べて測る  node tools/gassen_two.js 節,節 回数 c|o
const c=require('./gassen_node.js')();const GS=c.GS,G=GS.G,ST=GS.ST,[ns,M,mode]=process.argv.slice(2);
const T0=['bokuto','bhelm','katana','bfuda','bgreat','bspear','btwin','bscythe','barmor','bbeads'];
if(mode==='o')for(const k in GS.U)G.own[k]=1;else for(let i=0;i<48;i++){GS.battle(i,G.team,{sim:1});GS.winAward(ST[i],150,.4)}
let W=0,N=0,T=0,D=0;const O=[];for(const n of ns.split(',').map(Number)){const sid=n<48?n:GS.C2START+n-48,L=n<48?GS.meyasu0(n):44+34*Math.pow((n-48)/47,1.1),t=T0.filter(k=>GS.ruleOk(ST[sid].rule,k));for(const k of t)G.lv[k]=Math.floor(L);let w=0;for(let q=0;q<+M;q++){GS.battle(sid,t,{sim:1});const B=GS.B;B.sk=.35;let mn=1;while(B.state==='play'&&B.t<300){GS.bot(1/30);GS.step(1/30);mn=Math.min(mn,B.hb.hp/B.hb.max)}if(B.state==='win'){w++;T+=B.t;D+=mn<.6}N++}W+=w;O.push(ST[sid].id+' '+w+'/'+M)}
console.log(mode,O.join(' '),'勝率',(W/N).toFixed(2),'秒',Math.round(T/W),'危ない勝ち',(D/W).toFixed(2));
