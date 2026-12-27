// 覚醒の段と、名前・絵・力・数字の照らし合わせ（第11版）。node tools/kakusei_test.js ポート [数だけ|画面だけ]
// 神器24種（と、無銘・早駆）を、未覚醒〜覚醒4の5段で、ひとつずつ
//  ア) 本物の戦いの計算で「いくつ出るか」を数える（この台本の表 N と合うか。ゲームの表 JV は見ない）
//  イ) 装備の画面・詳細・比べる窓の左右・試し斬りの始まりと終わり・装備した時・初発動・討伐後の提案・自動の着替え・図鑑・福引・覚醒の画面の、名前・絵・数字を読む
//     ・その段の名前と絵が出ているか　・ほかの段の名前（「もとは」と「次は」は別）が混ざっていないか　・ほかの段の数字が混ざっていないか
const L=require('./lib.js'),PT=+(process.argv[2]||8765),ON=process.argv[3]||'';
// この台本だけの答え（ゲームのコードからは読まない）：覚醒4の名前と、未覚醒・覚醒1・2・3・4 の数
const SN={homura:'天焔',setsu:'絶零',naru:'万雷',ryu:'八岐',kuro:'月輪',hoshi:'天の川',senri:'光足',tama:'百魂',fukai:'不滅',koori:'氷界',kagami:'八咫',kara:'千手',raishin:'雷帝',hgoromo:'日輪',funka:'天噴',kage:'影法師',shura:'阿修羅',fukujin:'大黒',shio:'大海嘯',kaze:'神渡り',ibara:'千年茨',gasha:'大骸王',yata:'万華鏡',hi:'天岩戸',mumei:'無銘・神解',haya:'迅雷'};
const N={homura:[4,7,7,7,7],setsu:[6,11,11,11,16],naru:[7,14,14,14,26],ryu:[1,3,3,3,8],kuro:[10,16,16,16,28],hoshi:[9,15,15,15,21],senri:[130,195,260,390,520],tama:[1,1,1,1,3],fukai:[2,3,4,5,6],kagami:[3,3,3,3,9],kara:[1,1,1,1,5],funka:[5,5,5,5,1.6],kage:[1,1,1,1,3],shura:[150,225,300,450,600],fukujin:[80,120,160,240,320],shio:[1,1,1,1,8],kaze:[1,1,1,1,3],ibara:[6,6,6,6,6],gasha:[1,1,1,1,3],yata:[5,5,5,5,15],hi:[12,12,12,12,5],mumei:[1,2,3,4,5]};
for(const j of['koori','raishin','hgoromo'])N[j]=[null,null,null,null,null]; // 数を言わない神器（力の倍率だけを見る）
// 説明に、いつも出てよい数（段で変わらない物）
const FX={senri:[1.3],koori:[2],shura:[],gasha:[2.4],mumei:[4],raishin:[20]},POW=[1,1.5,2,3,4],NOP=['fukai','senri','shura','mumei','haya','homura2'];
(async()=>{const{b,p,er}=await L.open(PT,{to:0});await p.goto(`http://localhost:${PT}/jingi-kai/`);await p.waitForTimeout(300);await p.evaluate(L.mk);if(process.env.MUT)await p.evaluate(process.env.MUT); // MUT＝わざと壊して、この試験が見つけるかを確かめる（例 MUT="JI.nm=i=>sn(i.j)"）
let n=0,ng=0;const bad=[],chk=(t,ok,x='')=>{n++;if(!ok){ng++;bad.push('× '+t+'　'+x)}};
const ID=Object.keys(SN),A24=ID.filter(j=>j!=='mumei'&&j!=='haya');
if(ON!=='画面だけ'){
 const R=await p.evaluate(({A24})=>{window.requestAnimationFrame=()=>0;document.querySelector('#gate').hidden=true;gain=()=>{};const D=1/30,out={};
  const IT=(j,aw)=>{MK({lv:37,c:9,d:1,js:[j],aw});S.c2=1;S.c2b=32;S.hi=S.imx=37;S.g150=1;S.gul=1;S.tq2=1;for(let i=0;i<12;i++)S.heard[i]=1;const it=S.inv.find(i=>i.j===j);S.eq={w:S.inv.find(i=>i.k==='w'&&!i.j).id};S.eq[it.k==='c'?'c1':it.k]=it.id;delete S.mez;save();return it};
  const go=(j,aw)=>{SEED(5);IT(j,aw);start(9,1);const G=g;G.q=[];G.en=[];G.wave=9;G.nf=999;G.p.x=WW/2;G.p.y=WH/2;G.st.cb=[];G.st.cx={};return G},foe=(x,y,hp)=>{const e=spawnE(A[9].e[1],x,y);e.born=0;e.sh=0;if(hp)e.max=e.hp=hp;return e};
  // 1コマごとに、新しく生まれた物を数える
  const born=(G,k,f,T,ar='ps')=>{const seen=new Set(G[ar]),C=[];for(let t=0;t<T;t+=D){G.q=[];G.wave=9;G.p.inv=9;f(t);if(G.state!=='play')G.state='play';step(D);const c=G[ar].filter(x=>!seen.has(x)&&(!k||x.k===k));G[ar].forEach(x=>seen.add(x));if(c.length)C.push(c.length)}return C};
  for(const j of A24){out[j]=[];for(let aw=0;aw<5;aw++){const G=go(j,aw),st=G.st,P=G.p;let v=null;const hp=1e30,X=WW/2,Y=WH/2;
   if(j==='ryu'||j==='hoshi'||j==='kara'){foe(X+70,Y,hp);const c=born(G,{ryu:'dragon',hoshi:'fuda',kara:'arrow'}[j],()=>{wake();G.p.x=X;G.p.y=Y},2);v=Math.max(...c)}
   else if(j==='shio'||j==='kaze'){const c=born(G,j==='shio'?'wave':null,t=>{if(t<.02)dash(1,0)},1,j==='shio'?'ps':'tor');v=Math.max(...c)}
   else if(j==='setsu'){const e=foe(X+60,Y,1);e.frz=9;const s0=new Set(G.ps);wake();e.slow=9;hurtE(e,99,{el:0});v=G.ps.filter(x=>!s0.has(x)&&x.k==='shard').length}
   else if(j==='tama'){foe(X+160,Y,hp);const e=foe(X+60,Y,1),s0=new Set(G.ps);wake();hurtE(e,99,{el:0});v=G.ps.filter(x=>!s0.has(x)&&x.k==='soul').length}
   else if(j==='fukujin'){foe(X+160,Y,hp);const s0=calc(S.eq).luck,e2={...S.eq};delete e2.c1;v=Math.round(s0-calc(e2).luck)}
   else if(j==='senri'){const e2={...S.eq};delete e2.f;const it=S.inv.find(i=>i.j===j),af=it.af;v=Math.round(st.dash-calc(e2).dash)-af.filter(a=>a[0]==='dash').reduce((a,b)=>a+b[1],0)}
   else if(j==='fukai')v=P.guts;
   else if(j==='kagami')v=st.mn;
   else if(j==='shura'){const b0=G.boss;G.boss=null;const jk=(1+st.jk/100)*(S.lord?1.2:1);v=Math.round(shuK(st,0)/jk*100);G.boss={hs:1};out[j].hs=[...(out[j].hs||[]),Math.round(shuK(st,0)/jk*100)];G.boss=b0}
   else if(j==='naru'){const cf=chain;let q=0;chain=function(e,c){q=Math.max(q,c);return cf.apply(this,arguments)};foe(X+60,Y,hp);born(G,'-',()=>{wake();G.p.x=X;G.p.y=Y},1.2);chain=cf;v=q}
   else if(j==='kuro'){let mx=0;born(G,'-',()=>{wake();while(G.en.filter(e=>!e.dead).length<14)foe(X+(R()-.5)*160,Y+(R()-.5)*160,1);for(const e of G.en.slice(0,6))if(!e.dead)hurtE(e,99,{el:0});mx=Math.max(mx,G.moons.length)},4);v=mx}
   else if(j==='funka'){const bm=boom;const T=[];boom=function(x,y,r,m,c){if(c==='#ff6a2a'&&r===96)T.push(G.t);return bm.apply(this,arguments)};foe(X+60,Y,hp);born(G,'-',()=>{wake();G.p.x=X;G.p.y=Y},17);boom=bm;const U=T.filter((x,i)=>!i||x-T[i-1]>1);v=+((U[U.length-1]-U[0])/(U.length-1)).toFixed(1)}
   else if(j==='kage'){const sl=slash;let q=0;slash=function(){q++;return sl.apply(this,arguments)};born(G,'-',t=>{if(t<.02)dash(1,0)},1.6);slash=sl;v=q-1}
   else if(j==='gasha'){for(let i=0;i<18;i++)foe(X+Math.cos(i/3|0)*200+(i%3)*24,Y+Math.sin(i/3|0)*200,hp);const fh=FIST.hit;const T=[];FIST.hit=function(){T.push(G.t);return fh.apply(this,arguments)};born(G,'-',()=>{wake();G.p.x=X;G.p.y=Y},3);FIST.hit=fh;v=T.filter(t=>t-T[0]<1).length}
   else if(j==='yata'||j==='ibara'){const K=j==='yata'?'warp':'thorn',f=KF[K];let q=0;KF[K]=function(d,c){q=c;return f.apply(this,arguments)};born(G,'-',t=>{if(t<.02)dash(1,0)},1);KF[K]=f;v=q}
   else if(j==='hi'){const f=KF.sun;let k0=0,q=0;KF.sun=function(){if(!q)q=k0+1;return 0};for(let i=0;i<20;i++){wake();const e=foe(X+60,Y,1);hurtE(e,99,{el:0});k0++}KF.sun=f;v=q}
   else if(j==='homura'){foe(X+110,Y,hp);const bm=boom;let q=0;boom=function(x,y,r){if(r===82||r>=120)q++;return bm.apply(this,arguments)};slash(X,Y,X+220,Y,1,true);for(let i=0;i<22;i++){G.q=[];G.p.inv=9;step(D)}boom=bm;v=q}
   out[j].push(v);(out[j].ak=out[j].ak||[]).push(+(st.ak(J[j].pw)/((1+st.jk/100)*(S.lord?1.2:1))).toFixed(3));g=null}
   out[j]={v:out[j].slice(),ak:out[j].ak,hs:out[j].hs}}
  // 無銘：1回の疾走で、いくつの技をまねるか
  {const v=[];for(let aw=0;aw<5;aw++){const G=go('mumei',aw);for(const k of KO)S.jdex[JP(k)]=1;let q=0;const F={};for(const k in KF){F[k]=KF[k];KF[k]=()=>{q++}}G.mtc=0;mumei({x:WW/2,y:WH/2,x2:WW/2+100,y2:WH/2});for(let i=0;i<30;i++){G.q=[];G.p.inv=9;step(D)}Object.assign(KF,F);v.push(q);g=null}out.mumei={v}}
  return out},{A24});
 for(const j in R)for(let a=0;a<5;a++)chk(`数　${SN[j]} 覚醒${a}`,R[j].v[a]===N[j][a],`戦い ${R[j].v[a]} ／ 答え ${N[j][a]}`);
 for(let a=0;a<5;a++)chk(`数　阿修羅（六柱） 覚醒${a}`,R.shura.hs[a]===[240,360,480,720,960][a],R.shura.hs[a]);
 for(const j of A24)if(!NOP.includes(j))for(let a=0;a<5;a++)chk(`力　${SN[j]} 覚醒${a}`,R[j].ak[a]===POW[a],R[j].ak[a]);
 console.log('戦いで数えた物',ng?'× '+ng:'すべて合う',n+'件')}
const n1=n,g1=ng;
if(ON!=='数だけ'){
 const R=await p.evaluate(({ID,SN})=>{window.requestAnimationFrame=()=>0;document.querySelector('#gate').hidden=true;const T=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ')},src=e=>e?e.getAttribute('src')||'':'',Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)],out=[];
  const note0=note;let NT=[];note=t=>{NT.push(T(String(t)))};
  for(const j of ID)for(let aw=0;aw<5;aw++){const S0={},put=(k,t,im)=>{S0[k]={t,im:im||[]}};
   MK({lv:37,c:9,d:1,js:[j],aw});S.c2=1;S.c2b=32;S.hi=S.imx=37;S.g150=1;S.gul=1;S.tq2=1;S.twk=1;for(let i=0;i<12;i++){S.heard[i]=1}const it=S.inv.find(i=>i.j===j);
   // くらべる相手（同じ部位の、別の神器）も、同じ段にする
   const o=ID.find(x=>x!==j&&x!=='mumei'&&x!=='haya'&&J[x].k===J[j].k),io=makeItem(37,4,{j:o});io.aw=aw;S.inv.push(io);S.jdex[o]=1;const sl=it.k==='c'?'c1':it.k;S.eq={w:S.inv.find(i=>i.k==='w'&&!i.j).id};S.eq[sl]=it.id;if(sl==='c1'){const c=makeItem(37,3,{k:'c'});c.el=0;S.inv.push(c);S.eq.c2=c.id}S.area=9;S.dg=1;save();S0.o=o;
   home('eq');render();{const bx=QA('#pg img').filter(e=>src(e)===iicon(it));put('装備の画面','',bx.map(src))}
   detail(it);put('詳細',Q('#dt h2').textContent+' '+QA('#dt .pw,#dt .aw').map(e=>e.textContent).join(' '),[src(Q('#dt .hd img'))]);S0['詳細'].btn=QA('#dt .awg').map(e=>e.textContent).join(' ');
   // 着けている方（左）と、替える方（右）
   MQ.cmp(io,9,1,()=>{},sl);{const c=QA('#dt .cpr>div');put('比べる窓の左',c[0].textContent,[src(Q('img',c[0]))])}
   Q('#dt').hidden=true;S.eq[sl]=io.id;MQ.cmp(it,9,1,()=>{},sl);{const c=QA('#dt .cpr>div');put('比べる窓の右',c[1].textContent,[src(Q('img',c[1]))]);put('比べる窓の全体',Q('#dt .sheet').textContent)}
   // 試し斬り
   const P0=MQ.one(it,sl,9,1);const co=coach,C=[];coach=t=>C.push(T(String(t)));Q('#dt').hidden=true;DM.own(it,P0,()=>{});put('試し斬りの始まり',(g.call?g.call.t+' '+(g.call.s||g.call.u||''):'')+' '+C.join(' '));S0['試し斬りの始まり'].raw=JSON.stringify(g.call);coach=co;
   {const w=DM.fi||(()=>g.sn&&DM.SN[g.sn]&&DM.SN[g.sn].z&&DM.SN[g.sn].z());if(g.st){g.wpN=3;g.mrN=0;const z=w();put('試し斬りの終わり',z?z.join(' '):'')}}DM.end();
   // 装備を決めた時・自動の着替え
   {const P=Object.assign(MQ.one(it,sl,9,1),{keep:1});put('自動の着替え（変更の中身）',T(MQ.tx(P).join(' '))+' '+T(MQ.say(P)));S0['自動の着替え（変更の中身）'].two=1;MQ.sheet(P,()=>{});put('着替えを聞く窓',QA('#dt .mqs span').map(e=>e.textContent).join(' '),QA('#dt .mqs img').map(src));S0['着替えを聞く窓'].two=1;Q('#dt').hidden=true;MQ.go(P)}
   // 討伐後の提案（着けている時・まだの時）
   {const r={nj:[it],nwj:[it.id],loot:[]},pic=h=>h.match(/art\/[\w/]+\.webp/g)||[];let h=SR.nfB(r);put('討伐後の提案（着けている）',T(h),pic(h));S.eq[sl]=io.id;h=SR.nfB(r);put('討伐後の提案（まだ）',T(h),pic(h));S.eq[sl]=it.id}
   // 初発動の帯
   {S.eq[sl]=it.id;S.mez={[j]:1};save();NOSAVE=false;const G=(start(9,1),g);G.q=[];G.en=[];G.state='play';const e=spawnE(A[9].e[1],G.p.x+60,G.p.y);e.born=0;const m=MZ.rec({k:J[j].pw,n:0});if(m){m.H.add(e);const tx=[];const cxf=cx.fillText,cxd=cx.drawImage;const im=[];cx.fillText=function(t){tx.push(String(t));return cxf.apply(cx,arguments)};cx.drawImage=function(i){if(i&&i.src)im.push(i.src.replace(/^.*\/art\//,'art/'));return cxd.apply(cx,arguments)};m.t=.6;m.a=.3;try{MZ.draw({})}catch(e){try{MZ.draw()}catch(e2){tx.push('ERR '+e2.message)}}cx.fillText=cxf;cx.drawImage=cxd;put('初発動の帯',[...new Set(tx)].join(' '),[...new Set(im)]);S0['初発動の帯'].nm=JI.nm(m.it);S0['初発動の帯'].ic=iicon(m.it);S0['初発動の帯'].tx=MZ.tx(m)}else put('初発動の帯','出ない');g=null}
   // 戦いの中の、「この神器が効いた」「とどめ」の名前
   {start(9,1);put('手がらの名前',TG.by('j:'+j)+' '+JI.fn(JI.on(j)),[iicon(JI.on(j))]);g=null}
   // 図鑑
   home('dex');{dxT='j';dxC=J[j].ch?1:0;render();const c=Q(`#pg [data-j="${j}"]`)||(j==='mumei'?Q('#mub'):null);if(c)put('図鑑の一覧',c.textContent,[src(Q('img',c))]);if(j!=='mumei'){jPop(j);put('図鑑の詳細',QA('#dt .dh h2,#dt .dh .pd,#dt .jaw,#dt .jdh').map(e=>e.textContent).join(' '),[src(Q('#dt .dh img'))]);S0['図鑑の詳細'].al=(Q('#jdc')||{getAttribute(){return''}}).getAttribute('aria-label')}if(JIT.stop)JIT.stop();Q('#dt').hidden=true}
   // 覚醒の画面の「次は」
   if(aw<4&&j!=='mumei')put('覚醒の「次は」',awTx(it,aw+1));
   S0.ab=JI.ab(it);S0.d=JI.d(it);S0.how=T((JI.how(it)||[])[1]||'');S0.ic=iicon(it);S0.bn=sn(j);S0.on=sn(o);S0.os=SN[o];S0.of=J[j].d;S0.k=J[j].k;out.push({j,aw,S:S0});g=null}
  note=note0;return out},{ID,SN});
 const num=t=>[...t.matchAll(/(\d+(?:\.\d+)?)/g)].map(m=>+m[1]);const IC={};
 for(const x of R){const{j,aw,S:s}=x,nm=aw>3?SN[j]:s.bn,ot=aw>3?s.bn:SN[j],tag=`${s.bn}／${SN[j]} 覚醒${aw}`;(IC[j]=IC[j]||[]).push(s.ic);
  // ほかの段だけの数字
  const mine=j==='haya'?[60+15*aw]:[N[j][aw]],hs=[240,360,480,720,960],my=[...mine,...(FX[j]||[]),POW[aw],...(j==='shura'?[hs[aw]]:[])],all=[...(j==='haya'?[60,75,90,105,120]:N[j]),...(j==='shura'?hs:[])],oth=all.filter(v=>!my.includes(v)&&v>1&&!(j==='homura'));
  const mix=t=>num(t.replace(/2秒/g,'').replace(/4回ごと|4つ光ると|同じ神器5つ/g,'').replace(/レベル\d+/g,'').replace(/1\.3倍/g,'').replace(/2\.4秒/g,'').replace(/凍った雑魚に2倍/g,'').replace(/小判が2倍/g,'').replace(/力 [\d.]+倍/g,'')).filter(v=>oth.includes(v));
  const T1=(k,t,im,two)=>{chk(`${tag}　${k}：名前`,t.includes(nm),t.slice(0,90));const z=t.replace(`もとは「${s.bn}」`,'').split(nm).join('');chk(`${tag}　${k}：ほかの段の名前`,!z.includes(ot)||(nm.includes(ot)),t.slice(0,90));if(im&&im.length)chk(`${tag}　${k}：絵`,im.includes(s.ic),im.join(' '));if(!two)chk(`${tag}　${k}：ほかの段の数字`,!mix(t).length,mix(t).join(' ')+'｜'+t.slice(0,120))};
  chk(`${tag}　装備の画面：絵`,s['装備の画面'].im.length>0,'');
  const O=aw>3?s.os:s.on;
  for(const k of['詳細','比べる窓の左','比べる窓の右','試し斬りの始まり','討伐後の提案（着けている）','討伐後の提案（まだ）','手がらの名前','図鑑の一覧','図鑑の詳細','自動の着替え（変更の中身）','着替えを聞く窓']){const v=s[k];if(!v){if(!(j==='mumei'&&/図鑑/.test(k)))chk(`${tag}　${k}：画面が無い`,false);continue}T1(k,v.t||v.raw||'',v.im,v.two||/図鑑の一覧/.test(k));if(v.two)chk(`${tag}　${k}：相手の名前`,(v.t||'').includes(O),(v.t||'').slice(0,90))}
  {const v=s['試し斬りの終わり'];if(v&&v.t)chk(`${tag}　試し斬りの終わり：ほかの段の名前`,!v.t.includes(ot)||nm.includes(ot),v.t)}
  {const v=s['初発動の帯'];if(v.t!=='出ない'){chk(`${tag}　初発動の帯：名前`,v.nm===nm&&v.t.includes(nm),v.t);chk(`${tag}　初発動の帯：絵`,v.ic===s.ic,v.ic);chk(`${tag}　初発動の帯：ほかの段の名前`,!(v.t+v.tx).split(nm).join('').includes(ot)||nm.includes(ot),v.t+v.tx)}else if(!['haya'].includes(j))chk(`${tag}　初発動の帯`,false,'出ない')}
  // 力の言葉：その段の数が、ちゃんと書いてあるか（数を持つ神器だけ）
  const need=!['homura','raishin','hgoromo','koori'].includes(j)&&(aw>3||['senri','fukai','shura','hoshi','ibara','yata','hi','haya'].includes(j)||aw>0&&['setsu','naru','ryu','kuro','mumei'].includes(j)),KJ={8:'八'};
  if(need&&j!=='haya'&&j!=='fukujin'){const v=N[j][aw],h=t=>num(t).includes(v)||KJ[v]&&t.includes(KJ[v]);chk(`${tag}　ひとことの力に、数`,h(s.ab),s.ab);chk(`${tag}　くわしい説明に、数`,h(s.d),s.d);if(!['senri','shura'].includes(j)&&!(j==='naru'&&aw<4))chk(`${tag}　発動のさせ方に、数`,h(s.how),s.how)}
  if(j==='fukujin')chk(`${tag}　くわしい説明に、数`,num(s.d).includes(N[j][aw]),s.d);
  for(const[k,t]of[['ひとことの力',s.ab],['くわしい説明',s.d],['発動のさせ方',s.how]])chk(`${tag}　${k}：ほかの段の数字`,!mix(t).length,mix(t).join(' ')+'｜'+t);
  // 力 N倍
  if(!NOP.includes(j)){const t=s['詳細'].t+s['比べる窓の右'].t+s['比べる窓の左'].t,q=[...t.matchAll(/力 ([\d.]+)倍/g)].map(m=>+m[1]);chk(`${tag}　力の倍率`,aw?q.length>=2&&q.every(v=>v===POW[aw]):!q.length,q.join(' '))}
  if(aw===0)chk(`${tag}　未覚醒の説明は、もとのまま`,s.d===s.of,s.d);
  chk(`${tag}　「undefined」などが無い`,!/undefined|NaN|\[object|ERR/.test(JSON.stringify(s)),'');
  if(process.env.V&&(process.env.V==='1'||process.env.V.split(',').includes(j)))console.log(tag,JSON.stringify({ひとこと:s.ab,くわしく:s.d,出し方:s.how,左:s['比べる窓の左'].t,試し斬り:s['試し斬りの始まり'].t||s['試し斬りの始まり'].raw,帯:(s['初発動の帯'].t||'').slice(0,80),提案:s['討伐後の提案（まだ）'].t,次は:(s['覚醒の「次は」']||{}).t,図鑑:(s['図鑑の詳細']||{}).t},null,1))}
 for(const j in IC)chk(`${SN[j]}　絵は、覚醒4だけ変わる`,new Set(IC[j].slice(0,4)).size===1&&IC[j][4]!==IC[j][0],IC[j].join(' '));
 console.log('画面の名前・絵・数字',ng-g1?'× '+(ng-g1):'すべて合う',(n-n1)+'件')}
bad.slice(0,+(process.env.MX||40)).forEach(x=>console.log(x));if(bad.length>40)console.log(`…ほか ${bad.length-40}件`);
console.log(`合格 ${n-ng}・不合格 ${ng}・エラー ${er.length}`,er[0]||'');await b.close();process.exit(ng||er.length?1:0)})().catch(e=>{console.log('落ちた',(e.stack||e.message).slice(0,1800));process.exit(1)});
