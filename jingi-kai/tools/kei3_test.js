// 三連の稽古：弾き方ごとに、一撃ごとの結果とわけが、実際の入力どおりか。node tools/kei3_test.js [ポート] [slow 0|1] [W]
// o 青で弾く／e 青の0.12秒前／n それに加えて、当たって0.08秒後にも弾く／h 青の0.7秒前／H 赤い線が出てすぐ／E 青の0.35秒前／l 当たって0.1秒後／x 弾かない／m 青の間に、逆へ弾く／r 青の直前に別の動き→青の間に弾く（間が短い）／y 0.7秒前によこへ2回よける／4文字めの「-」 三つ見切ったあと、最後の一太刀を弾かない
const L=require('./lib.js');const PT=process.argv[4]||'ooo,ooo-,oox,oxo,xoo,oxx,xox,xxo,xxx,eoo,oeo,ooe,Eoo,loo,olo,ool,oro,roo,moo,omo,yoo,lll,eee,xle,hoo,oho,ooh,hhh,Hoo,oHo,HHH,nnn,xoH,lHo';const SL=+(process.argv[3]||0);
(async()=>{const{b,p,er}=await L.open(+(process.argv[2]||8765),{to:0});await p.evaluate(L.mk);const r=await p.evaluate(([PT,SL])=>{const J=__J,O=[];window.requestAnimationFrame=()=>0;J.SIM=false;MK({lv:35,c:6,d:3,js:['homura','kage']});S.mtri=1;S.k3s=SL;save();const s0=JSON.stringify(Object.assign({},S,{k3s:0,kei:0,keb:0,mk1:0,tips:0}));window.NOTOUR=0;KEI.run('tri',()=>{window.__back=1},1,{});const G=g;
 for(const pt of PT.split(',')){let T=0,A=null,dn={},pre={},al=0;const dt=1/60;while(G.kei.st==='r'&&T<9){step(dt);T+=dt}T=0;let han=0,W=null,hit=0;while(T<30){T+=dt;const c=G.kei,B=G.boss,P0=G.p;const go=(s,q=0)=>{const x=(B.x-P0.x)*s,y=(B.y-P0.y)*s;dash(q?-y:x,q?x:y)};
   if(c.a&&c.st!=='a'){A=c.a;const i=A.i,k=pt[Math.min(2,i)],z=A.z,W0=HB.mkW()+HB.mkX({tri:1});if(c.st==='t'&&z&&z.t>0&&A.ph0){const t=z.t;
      if(k==='o'&&!dn[i]&&HB.mkNow()&&HB.mkNow().z===z){dn[i]=1;go(1)}
      else if(k==='e'&&!dn[i]&&t<W0+.12){dn[i]=1;go(1)}
      else if(k==='E'&&!dn[i]&&t<W0+.35){dn[i]=1;go(1)}
      else if(k==='h'&&!dn[i]&&t<W0+.8&&t>W0+.6){dn[i]=1;go(1)}
      else if(k==='H'&&!dn[i]){dn[i]=1;go(1)}
      else if(k==='n'){if(!pre[i]&&t<W0+.12){pre[i]=1;go(1)}}
      else if(k==='m'&&!dn[i]&&t<W0-.05){dn[i]=1;P0.inv=0;go(-1)}
      else if(k==='r'){if(!pre[i]&&t<W0+.6){pre[i]=1}if(!dn[i]&&t<W0-.02){if(pre[i]===1){pre[i]=2;P0.dt0=G.t-.1}dn[i]=1;go(1)}}
      else if(k==='y'){if(!dn[i]&&t<.42){dn[i]=1;go(1,1)}}}
     else if(c.st==='t'&&!z&&A.lh&&!A.got[A.lh.i]&&pt[A.lh.i]==='l'&&!dn['l'+A.lh.i]&&G.t-A.lh.t>.1){dn['l'+A.lh.i]=1;go(1)}
     if(c.st==='t'&&!z&&A.lh&&!A.got[A.lh.i]&&pt[A.lh.i]==='n'&&!dn['n'+A.lh.i]&&G.t-A.lh.t>.08){dn['n'+A.lh.i]=1;go(1)}
     if(c.st==='h'&&!han&&c.t>.5&&pt[3]!=='-'){han=1;go(1)}}
   step(dt);if(G.kei.st==='r')break}
  const c=G.kei;O.push(`${pt}　${c.w.map(w=>w?({ok:'○',no:'×'}[w.k]||'△')+HB.tw(w):'？').join('　')}　｜ ${document.querySelector('#kei p b').innerText}／${document.querySelector('#kei p span').innerText} ｜ 続けて${c.row} ${T.toFixed(1)}秒 半歩${G.hanN||0} 会得${(S.kei||{}).tri||0}`)}
 const W=[HB.mkW(),HB.mkW()+HB.mkX({tri:1})];KEI.end();const s1=JSON.stringify(Object.assign({},S,{k3s:0,kei:0,keb:0,mk1:0,tips:0}));return{O,W,back:window.__back,same:s0===s1,df:(()=>{const a=JSON.parse(s0),b=JSON.parse(s1),o=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(JSON.stringify(a[k])!==JSON.stringify(b[k]))o.push(k+': '+JSON.stringify(a[k])+' → '+JSON.stringify(b[k]));return o})(),keb:S.keb,hp:null}},[PT,SL]);console.log(r.O.join('\n'));console.log('青の長さ',r.W,'もどり',r.back,'本編の記録が同じ',r.same,r.df,JSON.stringify(r.keb),'エラー',er.length,er.slice(0,2));await b.close()})().catch(e=>{console.log('落ちた',e.message.slice(0,500));process.exit(1)})
