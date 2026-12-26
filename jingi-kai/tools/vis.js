// 見やすさ：六柱の戦いを1コマずつ見て、大事な物どうしの重なりを数え、いちばん混んだ場面を写真にする。node tools/vis.js ポート 幅 高さ 地,地 [写真の頭] [秒]
const L=require('./lib.js');const [,,PT,W,H,AR,TAG='',SEC='45']=process.argv;(async()=>{const{b,p,er}=await L.open(+PT,{w:+W,h:+H,to:0});await p.evaluate(L.mk);
for(const a of AR.split(',').map(Number)){const r=await p.evaluate(([a,SEC])=>{window.requestAnimationFrame=()=>0;g=null;NOSAVE=1;const J=__J;J.SIM=false;MK({lv:a===5?30:60,c:6,d:5,js:['homura','kage','mumei','ryu','kagami','tama'],aw:4,s:{twk:1,c2:1,jo:a===5?4:5,jko:a===5?4:5}});S.heard={0:1,1:1,2:1,3:1,4:1,5:1};SEED(11+a);if(a===5)KADO.go(5,1);else{start(a,4);g.first=false;TOBOSS()}const G=g;
 // 師匠の試練の主を、合体技の多い装備で（見やすさを見るためだけの組み合わせ）
 const B0=BOT(J,'mid',.3),dt=1/60;let T=0;const M={f:0,mk:0,mkCall:0,tri:0,triCall:{},triLab:0,off:0,offA:0,numCall:0,callKai:0,callF:0,ultKai:0,ultBoss:0,mkLab:0,T:[]};const best=[];
 const rc=s=>{const e=document.querySelector(s);if(!e||!e.offsetParent)return null;const q=e.getBoundingClientRect(),k=VW/innerWidth;return[q.left*k,q.top*k,q.right*k,q.bottom*k]};let U=null;
 while(g===G&&T<SEC&&G.state!=='dead'&&G.state!=='win'){T+=dt;G.p.hp=Math.max(G.p.hp,G.st.HP*.5);if(G.boss&&G.boss.hp<G.boss.max*.35&&T<SEC-6)G.boss.hp=G.boss.max*.6;B0.tick(G,dt);J.step(dt);const e=G.boss;if(!e||e.dead||e.km||G.state!=='play')continue;if((M.f++%30)===0)U=rc('#ult');
  const X=q=>[q.x-G.cam.x+VW/2,q.y-G.cam.y+VH/2],P=X(G.p),E=X(e),mk=HB.mkNow(),tri=HB.tri(e),c=G.call;const box=c&&(()=>{const y=Math.max(VH*(c.y||.27),HB.py?HB.py+22*(c.z||1):0);return[y-34*(c.z||1),y+(c.sub?34:8)]})();
  const out=E[0]<0||E[0]>VW||E[1]<(HB.py||0)-10||E[1]>VH;if(out){M.off++;if(e.act)M.offA++}
  const lab=G.num.filter(n=>n.lab&&n.t>=0&&!n.hd);if(c)M.callF++;
  if(box&&P[1]-52<box[1]&&P[1]+52>box[0])M.callKai++;
  if(mk){M.mk++;if(box&&P[1]-60<box[1]&&P[1]+60>box[0])M.mkCall++;if(lab.length)M.mkLab++}
  if(tri){M.tri++;if(c)M.triCall[c.t]=(M.triCall[c.t]||0)+1;if(lab.length)M.triLab++}
  if(box)for(const n of G.num){if(n.lab||n.hu||n.t<0)continue;const f=n.t/.75;let y=n.y-38*f-G.cam.y+VH/2;if(y>box[0]-4&&y<box[1]+4){M.numCall++;break}}
  if(U){const h=(q,m)=>q[0]>U[0]-m&&q[0]<U[2]+m&&q[1]>U[1]-m&&q[1]<U[3]+m;if(h(P,30))M.ultKai++;if(h(E,0))M.ultBoss++}
  }
 g=null;BX.out();const pc=(x,y)=>y?(x/y*100).toFixed(1)+'%':'-';return`地${a} ${T.toFixed(0)}秒 コマ${M.f}｜青の間に大きな字がカイの輪と重なる ${pc(M.mkCall,M.mk)}（青${M.mk}）｜青の間に合体技の名 ${pc(M.mkLab,M.mk)}｜三連の間の字 ${JSON.stringify(M.triCall)} 合体技の名 ${pc(M.triLab,M.tri)}（三連${M.tri}）｜主の中心が画面の外 ${pc(M.off,M.f)}（技の間 ${pc(M.offA,M.f)}）｜字とカイ ${pc(M.callKai,M.f)}｜数字が字に重なる（よける前） ${pc(M.numCall,M.callF)}｜奥義の丸にカイ ${pc(M.ultKai,M.f)} 主 ${pc(M.ultBoss,M.f)}`},[a,+SEC]);console.log(PT,W+'×'+H,r)}
console.log('エラー',er.length,er[0]||'');await b.close()})().catch(e=>{console.log('落ちた',e.message.slice(0,500));process.exit(1)})
