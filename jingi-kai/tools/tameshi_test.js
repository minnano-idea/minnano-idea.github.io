// 試し斬り（14秒）で、神器24種の強みが本当に起きるか（第10版）。22コマごとに、いちばん近い敵へ弾くだけの手で動かし、その神器の技の当たり・撃破を数える
// node tools/tameshi_test.js ポート [神器,…|all] [地=9] [カイのレベル=37]
const L=require('./lib.js');const [,,PT,JS='all',AR='9',LV='37']=process.argv;
(async()=>{const{b,p,er}=await L.open(+PT,{w:393,h:852,to:0});await p.evaluate(L.mk);
const R=await p.evaluate(([js,ar,lv])=>{window.requestAnimationFrame=()=>0;const O={};js=js==='all'?Object.keys(J).filter(j=>!J[j].sec&&!J[j].mo&&!J[j].ev):js.split(',');
 for(const j of js){for(const aw of[0,4]){SEED(77);S=__J.fresh();Object.assign(S,{intro:true,tut:9,ttl:1,lv,hi:lv,imx:lv,c2:1,c2b:34,jo:5,jko:5,g150:1,twk:1,tsh:1,waza:{dash:1,dodge:1,spin:1,iai:1,leap:1,back:1},heard:{},tips:{},tal:{},mute:1,steel:500});for(let i=0;i<12;i++){S.heard[i]=1;S.clear[i]=i<11?1:0}S.inv=[];S.eq={};const D={w:{k:'w',wt:'katana'},h:{k:'h'},b:{k:'b'},f:{k:'f'},c1:{k:'c'},c2:{k:'c'}};
  for(const s in D){const it=makeItem(50,3,D[s]);it.af=[];it.el=0;S.inv.push(it);S.eq[s]=it.id}const it=makeItem(50,4,{j});it.af=[];if(aw)it.aw=aw;S.inv.push(it);S.jdex[j]=1;S.mez={[j]:1};S.area=ar;S.dg=1;home();
  const js1=()=>{const o={...S};delete o.ts;delete o.hn;/* 保存した時刻と、装備の画面を見た印は、試し斬りの前後で変わってよい */return JSON.stringify(o)},b4=js1(),s=J[j].k==='c'?'c1':J[j].k,e={...S.eq,[s]:it.id},PLN=MQ.mk(e,S.tal,ar,1,{});let back=0;DM.own(it,PLN,()=>{back++;home('eq')});
  const G=g,k=J[j].pw,c={当たり:0,撃破:0,転倒:0,追撃:0,耐えた:0,弾消し:0,連:0,小判:0};const he=hurtE,kl=kill;let f=0,sm=[[],[]];const isK=o=>{if(typeof MZ!=='undefined'&&MZ.cls)return MZ.cls(o).some(q=>q.k===k);const by=g.by||'';return o.mz===k||by==='j:'+j||HB.BY[g.tg||o.k]===j};
  hurtE=function(e,m,o={}){const h=e.hp,y=isK(o)||k==='dash2'&&o.mn;const r=he.apply(this,arguments);if(o.mn&&!o.nocrit&&k==='shura')sm[14-g.trial<6.4?0:1].push(h-e.hp);if(y&&e.hp<h)c.当たり++;if(y&&e.dead)c.撃破++;return r};
  kill=function(e,o){const z=e.kz>0,y=g.by==='j:gasha';const r=kl.apply(this,arguments);if(z&&!y&&e.dead)c.追撃++;return r};const fh=FIST.hit;FIST.hit=function(){const n=g.en.filter(e=>e.kz>0).length,r=fh.apply(this,arguments);c.転倒+=Math.max(0,g.en.filter(e=>e.kz>0).length-n);return r};
  let gd=g.p.guts,k0=0,lose=0;while(g===G&&f<60*25){f++;if(f%22===0&&g.state==='play'&&!(k==='shura'&&0)){const e=near(P().x,P().y,900);if(e)dash(e.x-P().x||1,e.y-P().y)}step(1/60);if(g===G){k0=G.kills;if(g.state==='dead')lose=1}}
  hurtE=he;kill=kl;FIST.hit=fh;c.耐えた=gd-G.p.guts;c.弾消し=G.mrN||0;c.連=G.wpN||0;c.小判=G.gold;const av=a=>a.length?a.reduce((x,y)=>x+y)/a.length:0;if(k==='shura')c.威力比=+(av(sm[1])/av(sm[0])).toFixed(2);
  O[j+(aw?'◆4':'')]={...c,斬った:k0,秒:+(f/60).toFixed(1),もどった:back,負けた:lose,記録は同じ:js1()===b4,初発動の印:S.mez&&S.mez[j]}}}return O},[JS,+AR,+LV]);
let bad=0;const ns={fukai:'耐えた',gasha:'追撃',yata:'連',kagami:'弾消し',fukujin:'小判',shura:'威力比'};
for(const k in R){const r=R[k],j=k.replace('◆4','');const n=ns[j];const v=r[j==='gasha'&&k!==j?'撃破':n||'当たり'];/* 覚醒4の骸の腕は、拳3つで、転ばせる前に倒しきる */const ok=r.もどった===1&&!r.負けた&&r.記録は同じ&&r.初発動の印===1&&r.秒<17&&v>0&&(j!=='shura'||v>1.2)&&(j!=='yata'||v>=3);if(!ok)bad++;console.log(ok?'○':'×',k.padEnd(12),JSON.stringify(r).replace(/"(転倒|追撃|耐えた|弾消し|連|小判)":0,/g,'').replace(/"|\{|\}/g,''))}
console.log(Object.keys(R).length-bad+'/'+Object.keys(R).length,'エラー',er.length,er[0]||'');await b.close();process.exitCode=bad||er.length?1:0})().catch(e=>{console.log('落ちた',e.message.slice(0,900));process.exit(1)});
