// 三連の8とおり：node tools/tri_test.js ポート 場(kd5＝第五の錠|rd5＝その再戦|sho＝師匠の試練。自由手合わせのアマツは三連を出さない) パターン(,区切り) 回 レベル [神器] [EV]
// パターンの字：o＝青い輪で見切る／x＝何もしない（受ける）／e＝早く弾く
const L=require('./lib.js');const [,,PORT='8790',WH='kd5',PT='ooo,oox,oxo,xoo,oxx,xox,xxo,xxx',N='24',LV='35',GE='homura,kage',EV='']=process.argv;
(async()=>{const {b,p,er}=await L.open(+PORT,{to:0});await p.evaluate(L.mk);
for(const pt of PT.split(',')){const t0=Date.now();const r=await p.evaluate(([pt,WH,N,LV,GE,EV])=>{const J=__J;const O=[];window.requestAnimationFrame=()=>0;
 for(let q=0;q<N;q++){J.SIM=false;if(window.BX)BX.out();if(typeof SIS!=='undefined'&&SIS.out)try{SIS.out()}catch(e){}g=null;KQ=null;SEED(q+1);MK({lv:LV,c:6,d:1,js:GE?GE.split(','):[],aw:0});S.waza={dash:1,dodge:1};S.jko=4;S.jo=4;S.twk=1;S.cb=Object.fromEntries(CB.map(c=>[c.k,1]));J.WZ='s';J.SIM=true;window.__res=null;SEED(500+q*7);
  if(WH==='kd5')KADO.go(5,1);else if(WH==='rd5'){S.jko=5;S.jo=5;S.clear[5]=5;RD.go(5,1)}else if(WH==='sho')RB.go2?RB.go2(5):SIS.go(5);
  S.waza={dash:1,dodge:1};
  const G=g;let T=0,nd=0,H=0,lt=null,ls=-1,st30=0,mn=1,res='',N3=[],pr=null,dn=0;
  const dt=1/60;while(g===G&&G.state!=='dead'&&G.state!=='win'&&T<120){T+=dt;nd-=dt;if(G.state==='pause')G.state='play';const B=G.boss&&!G.boss.dead?G.boss:null,P0=G.p;if(B){const h=B.hp/B.max;mn=Math.min(mn,h);if(h<=.3001&&h>.295)st30+=dt}
   if(G.khH)H+=dt;
   if(G.state==='play'&&B){const A=B.act,km=B.km;if(km){if(nd<=0){J.dash(1,0);nd=1/2.5}}
    else if(A&&A.k==='tri'){const i=A.i==null?0:A.i;if(A!==lt){lt=A;ls=-1;dn=0;N3.push([0,0,0]);if(EV==='ult')P0.ult=100}
      const c=pt[Math.min(2,i)],m=HB.mkNow();if(A.got)N3[N3.length-1]=A.got.slice();
      if(EV==='hit'&&i===1&&!dn){dn=1;P0.inv=0;const h=P0.hp;hurtP(0,P0.x+20,P0.y,'zone',0,B,.05)}
      if(EV==='ult'&&i===1&&!dn){dn=1;J.ult()}
      if(EV==='freeze'&&i===1&&!dn){dn=1;setsuna(2)}
      if(EV==='ice'&&i===1&&!dn){dn=1;B.frz=1.2}
      if(EV==='cb'&&i===1&&!dn){dn=1;for(const k of ['kageen','hyogoku','raijin'])byRun('c:'+k,()=>HB.CF[k](B,[B],{x:P0.x,y:P0.y,x2:B.x,y2:B.y}))}
      if(EV==='p2'&&i===1&&!dn&&!B.p2){dn=1;B.hp=Math.min(B.hp,B.max*.505);hurtE(B,3,{cb:1})}
      if(EV==='floor'&&i===1&&!dn&&B.p2){dn=1;B.hp=Math.min(B.hp,B.max*.301);hurtE(B,6,{cb:1})}
      if(EV==='brk'&&i===1&&!dn){dn=1;addBreak(B,200)}
      if(EV==='cut'&&i===1&&!dn){dn=1;const z=HB.zl(B,B.x,B.y,P0.x,P0.y,40,.2,.05,{mv:'mure'});HB.mikiri({e:B,t:.1,z},{},0)}
      if(EV==='nul'&&i===1&&!dn){dn=1;B.act=null}
      if(c==='o'&&ls!==i&&m&&m.z&&m.z.tri&&!P0.dash){J.dash(B.x-P0.x,B.y-P0.y);ls=i}
      else if(c==='d'&&ls!==i&&A.ph0&&A.w<.42&&!P0.dash){const dx=B.x-P0.x,dy=B.y-P0.y;J.dash(-dy,dx);ls=i}
      else if(c==='e'&&ls!==i&&A.ph0&&A.w<.75&&A.w>.6){J.dash(B.x-P0.x,B.y-P0.y);ls=i}}
    else if(HB.mkNow()&&!P0.dash){const m=HB.mkNow();J.dash(m.e.x-P0.x,m.e.y-P0.y);nd=.3}/* ほかの技は、青くなったら見切る（三連の成否だけを比べるため） */
    else if(HB.mkT(.62)&&!P0.dash&&HB.mkT(.62).t<.5){}/* 青を待つ */
    else if(nd<=0){const a=(Math.random()-.5)*1.05,x=B.x-P0.x,y=B.y-P0.y,c=Math.cos(a),s=Math.sin(a);J.dash(x*c-y*s,x*s+y*c);nd=.25+Math.random()*.1}}
   J.step(dt)}
  const B=G.boss;O.push({w:G.state==='win'||B&&B.hp<=0?1:0,T:Math.round(T),hp:B?+(Math.max(0,B.hp/B.max)).toFixed(3):1,mn,H:+H.toFixed(1),triN:G.triN||0,trE:G.trE||0,trE2:G.trE2||0,trT:G.trT||0,open:G.triA?1:0,ended:(G.trR||[]).length,st:G.state,s30:+st30.toFixed(1),got:N3.map(x=>x.join('')).join(' ')});if(g)g.state='x'}
 return O},[pt,WH,+N,+LV,GE,EV]);
 const av=k=>(r.reduce((a,x)=>a+x[k],0)/r.length).toFixed(1),md=k=>r.map(x=>x[k]).sort((a,b)=>a-b)[r.length>>1];
 const bad=r.filter(x=>x.ended!==x.trE||x.trT-x.open!==x.trE&&x.trT-x.trE!==1).length;console.log(`${PORT} ${WH} Lv${LV} ${EV} ${pt.replace(/o/g,'○').replace(/x/g,'×').replace(/e/g,'早')}  勝ち ${r.filter(x=>x.w).length}/${r.length}  時間切れ ${r.filter(x=>!x.w&&x.T>=119).length} 倒れた ${r.filter(x=>x.st==='dead').length}  中央値 ${md('T')}秒  残り30%で ${av('s30')}秒  足止め ${av('H')}秒  三連 ${av('trT')}回（終わりを数えた ${av('trE')}・真の姿 ${av('trE2')}・受けきり ${av('triN')}）  数えもれ・二重 ${PORT==='8790'?'―':bad}  最長の足止め ${Math.max(...r.map(x=>x.H))}秒  例 ${r[0].got}  [${((Date.now()-t0)/1e3).toFixed(0)}s]`)}
console.log('エラー',er.length,er[0]||'');await b.close()})();
