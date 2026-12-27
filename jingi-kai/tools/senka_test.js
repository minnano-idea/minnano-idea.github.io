// 初めての目覚めの「戦果の表示」が、本当に起きた事と合うか（第10版）。ゲームの外から、技の当たりと撃破を別に数えて照らす。第9版でも動く
// node tools/senka_test.js ポート kazu 神器 レベル(38|64) 戦いの数 …… 表示の数と、初撃の直接撃破・転倒・追撃
//   DR=1 を付けると（jun）、本当に絵を描いて、帯が濃く見えていた時間（m.q≧.6）で数える
//   GL=60 を付けると装備のレベルだけ、AT=3 を付けると攻撃力だけ変える（倒れる敵・追撃を増やして照らす）
// node tools/senka_test.js ポート jun 神器+神器[+神器] 戦いの数 …… いっしょに効いた時：表示の前に消えた・2回出た・読めない短さ
const L=require('./lib.js');const [,,PT,MD,JS,A4='100',A5='100']=process.argv;
(async()=>{const{b,p,er}=await L.open(+PT,{w:393,h:852,to:0});await p.evaluate(L.mk);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window.save=save;gain=()=>{};dropItem=()=>{};getItem=()=>{};openBoon=()=>{g.state='play';g.boon.x_atk=1;nextWave()};window.FIN=0;finish=()=>{FIN=1};if(window.Audio0);
 window.HERO=(js,lv,aw,gl)=>{gl=gl||lv;S=__J.fresh();Object.assign(S,{intro:true,tut:9,ttl:1,lv,hi:lv,imx:lv,c2:1,c2b:38,jo:5,jko:5,g150:1,twk:1,tsh:1,waza:{dash:1,dodge:1,spin:1,iai:1,leap:1,back:1},heard:{},kei:{dodge:1,spin:1,iai:1,leap:1,back:1},tips:{},tal:{},mute:1});for(let i=0;i<12;i++){S.heard[i]=1;S.clear[i]=i<11?1:0}S.inv=[];S.eq={};let c=0;const D={w:{k:'w',wt:'katana'},h:{k:'h'},b:{k:'b'},f:{k:'f'},c1:{k:'c'},c2:{k:'c'}};
  for(const j of js){const k=J[j].k;D[k==='c'?(c++?'c2':'c1'):k]={j}}for(const s in D){const o=D[s],it=makeItem(gl,o.j?4:3,o);it.lv=gl;it.af=[];if(!o.j)it.el=0;it.t=0;it.up=0;if(o.j&&aw)it.aw=aw;S.inv.push(it);S.eq[s]=it.id;if(o.j){S.jdex[o.j]=1;S.mez=Object.assign({},S.mez,{[o.j]:1})}}};
 // 外から見る帳面：最初に敵へ当たった発動だけ
 window.OB=null;const dead=()=>new Set(g.en.filter(e=>e.dead));let dn=0,cur=0;const see=(id,L,al,h0)=>{if(!OB)return;if(OB.id==null){if(!L.length)return;OB.id=id}if(OB.id!==id)return;for(const e of L)OB.H.add(e);for(const e of al)if(e.dead)OB.K.add(e)};
 const wrapN=(f,id)=>function(...a){const al=g.en.filter(e=>!e.dead),h=new Map(al.map(e=>[e,e.hp])),r=f.apply(this,a);const i=id(a);if(i!=null)see(i,al.filter(e=>e.hp<h.get(e)),al);return r};
 const sl=slash,sl1=wrapN(slash,a=>'k'+(++dn));slash=function(x,y,x2,y2,m,main){if(main){cur++;if(OB&&OB.j==='homura'){const c=cur;OB.P=OB.P||[];for(let i=0;i<4;i++){const f=(i+.5)/4;OB.P.push([x+(x2-x)*f,y+(y2-y)*f,82,c])}if(g.st.aw.blast)for(let i=0;i<3;i++)OB.P.push([x2,y2,120+i*34,c])}}return(OB&&OB.j==='kage'&&g.tg==='clone'?sl1:sl).apply(this,arguments)};
 const bm=boom,bmH=wrapN(boom,([x,y,r])=>{const i=OB.P.findIndex(q=>q[0]===x&&q[1]===y&&q[2]===r);if(i<0)return null;const c=OB.P[i][3];OB.P.splice(i,1);return'h'+c}),bmG=wrapN(boom,([x,y,r,m])=>r===260&&m===5?'g'+(++dn):null);
 boom=function(){return(OB&&OB.j==='homura'?bmH:OB&&OB.j==='fukai'?bmG:bm).apply(this,arguments)};
 const ch=chain,chS=wrapN(chain,a=>a[1]===5?'c'+(++dn):null);chain=function(){return(OB&&OB.j==='raishin'?chS:ch).apply(this,arguments)};
 const fh=FIST.hit;FIST.hit=function(x,y,k){const al=g.en.filter(e=>!e.dead),h=new Map(al.map(e=>[e,e.hp]));al.forEach(e=>e.kq=e.kz);const r=fh.apply(this,arguments);if(OB&&OB.j==='gasha'){const i='f'+(++dn),H=al.filter(e=>e.hp<h.get(e));see(i,H,al);if(OB.id===i)for(const e of al)if(!e.dead&&!e.boss&&e.kz>0&&e.kz!==e.kq)OB.D.add(e)}return r};
 const kl=kill;kill=function(e,o){const z=e.kz,r=kl.apply(this,arguments);if(OB&&e.dead&&OB.D.has(e)&&z>0)OB.F.add(e);return r};
 // n 回め。hand＝22コマごとに、いちばん近い敵へ
 window.TICK=(f)=>{if(!$('#cut').hidden)$('#cut').hidden=true;if(!$('#bo').hidden)$('#bo').hidden=true;if(g.state==='pause')g.state='play';if(f%22===0&&g.state==='play'){let e=g.boss&&!g.boss.dead?g.boss:near(P().x,P().y,900);if(e)dash(e.x-P().x||1,e.y-P().y)}if(f%180===90&&g.state==='play')spin();step(1/60)}});
if(MD==='kazu'){const out=await p.evaluate(([j,lv,n,GL,AT])=>{const R=[];for(let i=0;i<n;i++){SEED(900+i);HERO([j],lv,lv>50?2:0,GL);S.area=10;S.dg=1;SEED(4000+i*13);FIN=0;start(10,1);const G=g;if(AT!==1)g.st.ATK*=AT;OB={j,id:null,H:new Set,K:new Set,D:new Set,F:new Set};let f=0,tx='',t9=null,on=0,ob=null;const Q=[...'x'];
   while(g===G&&f<60*90&&!FIN){f++;if(j==='fukai'&&f===240){g.p.inv=0;g.p.hp=1;hurtP(9e9,g.p.x+20,g.p.y,'zone',0,g.en[0]||null,.3)}if(!(j==='fukai'))g.p.hp=g.st.HP;TICK(f);const m=g&&g.mz;if(m&&m.j===j){on++;tx=MZ.tx(m);ob=[OB.H.size,OB.K.size,OB.D.size,OB.F.size];if(on===54)t9=tx}else if(on)break}
   R.push({i,on,tx,t9,ob,lv:G.lv});g=null;OB=null}return R},[JS,+A4,+A5,+(process.env.GL||0),+(process.env.AT||1)]);
 let bad=0,bk=0;const S={出た:0,当たり:0,直接:0,転倒:0,追撃:0,表示の撃破:0};const ex=[];for(const r of out){if(!r.on)continue;S.出た++;const [h,k,d,f]=r.ob;S.当たり+=h;S.直接+=k;S.転倒+=d;S.追撃+=f;const n=s=>{const m=(s||'').match(/(\d+)体/);return m?+m[1]:0};
  const w=r.t9&&/倒した/.test(r.t9)?n(r.t9):0;const K=r.tx.match(/^(\d+)体撃破|反撃で(\d+)体|(\d+)体を、?倒した/),k2=K?+(K[1]||K[2]||K[3]):0,F=(r.tx.match(/追撃で(\d+)体/)||[])[1]|0,D=(r.tx.match(/(\d+)体を転ばせた/)||[])[1]|0;S.表示の撃破+=JS==='gasha'&&/倒した/.test(r.t9||'')?w:k2;
  const okv=k2===k&&F===f&&(F||D===d)||(k===0&&f===0&&d===0&&k2===0&&!F&&!D);if(k2!==k&&JS!=='gasha'||JS==='gasha'&&w>k)bk++;if(!okv){bad++;if(ex.length<4)ex.push([r.i,r.tx,r.ob])}}
 console.log(JS,'Lv'+A4,'敵Lv'+out[0].lv,JSON.stringify(S),'食いちがい',bad,'（倒した数の食いちがい',bk+'）',ex.length?JSON.stringify(ex):'','例',[...new Set(out.map(r=>r.tx))].slice(0,5).join('／'));process.exitCode=bad||er.length?1:0}
else{const js=JS.split('+');const r=await p.evaluate(([js,n,DR])=>{const V=x=>x.v!=null?x.v:null,Z={戦い:0,消えた:0,二重:0,短い:0,持ちこし:0,最短:9,順:{}};for(let i=0;i<n;i++){SEED(300+i);HERO(js,38,0);S.area=10;S.dg=1;const seen={},sess=[];let last=null;
   // 1戦目：途中で終わる回をまぜる（3回に1回は最後まで、ほかは、効いてから 0.05〜2.6秒で中断・敗北・討伐）。読み込み直して、次の戦いへ
   for(let k=0;k<6&&(S.mez||k===0);k++){SEED(7000+i*31+k);FIN=0;start(10,1);const G=g;let f=0,t0=0,cut=k||i%3===0?1e9:3+((i*37)%156),how=['quit','LOSE','WIN'][i%3?(i%6)%3:0];last=null;while(g===G&&f<60*45&&!FIN){f++;if(g.state==='play')g.p.hp=g.st.HP;TICK(f);if(!g)break;const m=g.mz;if(DR&&g)draw();if(g.pull&&g.pull.t>.4)pullOut();if(m&&!t0)t0=f;if(m){const id=k+m.j;if(last!==m){last=m;sess.push({j:m.j,k,s:0});}const q=sess[sess.length-1];q.s++;if((m.q==null?1:m.q)>=.6)q.v=(q.v||0)+1}else last=null;
      if(t0&&f-t0>=cut){if(how==='quit')break;how==='LOSE'?(()=>{g.p.guts=0;g.p.inv=0;g.p.hp=1;hurtP(9e9,g.p.x+20,g.p.y,'zone',0,g.en[0]||null,.3)})():(()=>{TOBOSS();const q=g;q.state='play';q.boss.km=null;q.kmW=1;q.boss.gd=0;q.boss.hp=1;q.boss.p2=1;hurtE(q.boss,50,{cb:1})})();cut=1e9}
      if(!S.mez&&!g.mz&&f>t0+30)break}
     g=null;S=JSON.parse(JSON.stringify(S))}
   Z.戦い++;for(const j of js){const L=sess.filter(q=>q.j===j),full=L.filter(q=>(q.v||0)>=58);const left=S.mez&&S.mez[j];if(!full.length&&!left)Z.消えた++;if(full.length>1)Z.二重++;if(left)Z.持ちこし++;for(const q of full)Z.最短=Math.min(Z.最短,+(q.s/60).toFixed(2));if(L.some(q=>(q.v||0)<58))Z.短い++}const o=sess.filter(q=>(q.v||0)>=58).map(q=>sn(q.j)).join('→');Z.順[o]=(Z.順[o]||0)+1}return Z},[js,+A4,+(process.env.DR||0)]);
 console.log(js.map(x=>x).join('＋'),JSON.stringify(r));process.exitCode=r.消えた||r.二重||er.length?1:0}
if(er.length)console.log('エラー',er.length,er[0]);await b.close()})().catch(e=>{console.log('落ちた',e.message.slice(0,900));process.exit(1)});
