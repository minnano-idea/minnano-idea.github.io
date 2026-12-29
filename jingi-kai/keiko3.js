/* ===== 型の稽古（第16版）：疾走斬り・旋風・兜割り・燕返し =====
   どの技も同じ順で進む。
     ko 困る場面（ふつうに斬ると、どうなるか）→ mi 手本（カイが、本当の技を出す）→ ia 自分で → ok 何が効いたか
   ・技も傷も、戦いと同じ関数だけを使う（dash・spin・leap・hurtE）。言う数（何体・何倍）は、いま本当に出た数
   ・相手の体力だけは、技のちがいが見えるように「一太刀ぶん」などから決める（本編の敵の体力とは、別）
   ・手本の間に自分で動いたら、すぐ自分の番になる。2回目からの稽古（free）は、前置きなしで自分の番から
   ・手本だけは、ゆっくり見せる事がある（c.sl）。自分の番は、いつも本当の速さ */
(()=>{
const{obi,te,TE,im,ken,ya,ten,yubi,mv,lost,won,X1,xmN,hop,flash,even,bar}=KEN;
TE.ware=()=>im('e7',50,6,38)+`<path d="M50 16l-10-8M88 16l10-8M50 40l-9 7M89 40l9 7M69 4V-5" stroke="#ff6a4a" stroke-width="4" stroke-linecap="round"/>`+im('h3',2,20,34)+ken('M28 38L74 22','#ffd85a')+yubi(30,54,mv('0 0;0 0;26 -11;26 -11'));
TE.nui=()=>im('e3',10,2,22)+im('e3',62,2,22,1)+im('e3',36,34,22)+`<path d="M21 14H73L47 46Z" fill="none" stroke="#c070ff" stroke-width="4" stroke-linejoin="round"/>`;
TE.toge=()=>im('e7',30,14,40)+`<path d="M30 24l7-14 6 12 7-16 7 16 6-12 7 14" fill="none" stroke="#ff6a4a" stroke-width="4" stroke-linejoin="round"/>`;
const UP=-Math.PI/2,m0=()=>2.6*(1+g.st.dash/100),OD={dash:1,mn:1,big:1,brk:1.4};
// 1回ぶんの傷を、戦いと同じ計算（hurtE）で先にはかる。相手にも画面にも、何も残さない
function mea(e,m,o,ex){const c=g.kei,K=['hp','max','born','fl','sh','th','ln','ar','nn','burn','slow','kx','ky'],s=K.map(k=>e[k]),D=g.ds,S0=SIM,u=g.p.ult;let r;SIM=true;c.dry=1;try{Object.assign(e,{hp:1e12,max:1e12,born:0,sh:0,th:0,ln:0,ar:0},ex);g.ds={rd:1};hurtE(e,m,o);r=1e12-e.hp}finally{K.forEach((k,i)=>e[k]=s[i]);g.ds=D;SIM=S0;c.dry=0;g.p.ult=u}return Math.max(1,r)}
const dLen=()=>225*(WT[g.st.wt].dl||1)*(wl('dash')>1?1.25:1)*(g.st.pw.dash2?1.3:1),
 alive=()=>g.en.filter(e=>!e.dead),
 fall=(e,a=0)=>{e.dead=1;g.fx.unshift({k:'cut',x:e.x,y:e.y+e.r*.75,t:0,d:.42,c:'#fff',i:'e'+e.t,s:e.s,face:e.face,a,vx:Math.cos(a)*90,vy:Math.sin(a)*90});g.fx.push({k:'puff',x:e.x,y:e.y,t:0,d:.3,c:'#fff'})},
 // カイの道にそって n体の列を置く。a＝向き
 retsu=(a,n,L,o={})=>{const p=P(),q=A[g.area].e[0],R0=[];for(let i=0;i<n;i++){const d=80+i*(L-104)/Math.max(1,n-1),s=(i%2?9:-9),e=spawnE(q,p.x+Math.cos(a)*d-Math.sin(a)*s,p.y+Math.sin(a)*d+Math.cos(a)*s);e.sh=0;e.born=0;Object.assign(e,o);R0.push(e)}return R0},
 // 見る所のまん中（帯の下の、あいた所）。カイと相手の両方が入る
 look=(c,x,y)=>{c.fx=x;c.fy=y},
 kesu=()=>{for(const e of g.en)e.dead=1;g.en=[];g.ps=[];g.zn=[];g.later=[];g.call=null;g.boss=null;g.cine=null},
 home=c=>{const p=P();hop(p,WW/2,WH/2+90);p.sp=0;p.inv=0;p.face=1;look(c,WW/2,WH/2)},
 btn=c=>c.free?'':c.ph==='ko'||c.ph==='mi'?'とばす':'おわる',mai=c=>c.ph==='mi'?'見本':c.ph==='ko'?'こまった時':'';
/* 進め方は、どの技も同じ */
const kata=(k,D)=>{const X={
 in(c){even();c.cy=1;c.ph='';c.auto=null},
 set(c){X.go(c,c.free?'ia':'ko')},
 go(c,ph){c.ph=ph;c.t=0;c.ng='';c.fl=0;c.ds=null;c.dn=0;c.auto=null;c.at=0;c.sl=0;c.hn=0;c.s=0;c.sw0=0;c.did=0;c.lf=0;if(ph!=='ok'){kesu();home(c);D.put(c)}X.draw(c)},
 skip:c=>c.ph==='ko'||c.ph==='mi'?()=>X.go(c,'ia'):null,
 // カイが自分で出す技（手本）
 run(c,f){c.at=1;f();const p=P();c.auto={d:p.dash,l:p.leap,s:p.sp>0};c.at=0},
 // 手本の間に、自分で動いた
 mine(c){const p=P(),A0=c.auto||{};if(p.dash&&p.dash!==A0.d){const d=p.dash;return()=>dash(d.x2-d.x,d.y2-d.y)}if(p.leap&&p.leap!==A0.l)return()=>leap();if(p.sp>.4&&!A0.s)return()=>spin();return null},
 tick(c,dt){const p=P();if(c.auto&&!(p.sp>0))c.auto.s=c.auto.s&&0;
  if(c.ph==='ko'||c.ph==='mi'){const f=X.mine(c);if(f){X.go(c,'ia');f();return}}
  if(p.dash&&!c.ds){c.ds=p.dash;c.hn=0;D.go&&D.go(c)}const end=c.ds&&!p.dash?c.ds:null;if(end)c.ds=null;
  if(c.ph==='ok'){if(c.t>(c.free?1.35:2.7)){if(!c.free)return KEI.end(1);X.go(c,'ia')}return X.draw(c)}
  if(c.ng&&c.ph==='ia'&&(c.nt-=dt)<=0)return X.go(c,'ia');
  D.tick(c,dt,end);if(g.kei===c)X.draw(c)},
 // まちがえた：わけを1つ言って、すぐ同じ場面をやり直す。続けた回数は、ここで1回だけ0にする
 ng(c,q,soft){if(c.ng||c.ph!=='ia')return;c.ng=q;c.nt=1.25;if(!soft)lost(c)},
 ok(c,e){c.ph='ok';c.t=0;c.ng='';won(c,k);if(e)flash(e);sfx('brk');sfx('jingi');X.draw(c)},
 any:(c,e,o)=>!!(D.any?D.any(c,e,o):o.mn&&g.ds),
 dealt(c,e,dh,o,d0){D.dealt(c,e,dh,o,d0)}/* d0＝相手の残りで切る前の、本当の傷。倍率は、いつもこちらで出す */,
 draw(c){const q=c.ng&&c.ph==='ia'?D.NG[c.ng]:null,r=q?{q,te:q[2],c:'warn'}:D.say(c);obi(c,r.q,{te:r.te,c:r.c||'',g:r.g,res:r.res,skip:X.skip(c),btn:btn(c),sub:c.free?'':mai(c)});D.bars&&D.bars(c)},
 // 地面に描く物（カイの行き先など）
 gd(c){D.gd&&D.gd(c)}};return X};

/* 疾走斬り：敵の列と、抜ける先 */
const dash_=kata('dash',{
 put(c){const L=dLen(),K=[UP,UP+.62,UP-.62,UP+1.2,UP-1.2];c.a=c.ph!=='ia'?UP:c.free?(()=>{let a;do a=K[R()*5|0];while(a===c.a);return a})():UP+.62;const p=P();
  hop(p,WW/2-Math.cos(c.a)*L*.5,WH/2-Math.sin(c.a)*L*.5+10);look(c,WW/2,WH/2);const l=retsu(c.a,5,L);const U=mea(l[0],m0()*xmN(),OD);
  if(c.free&&c.n>0){const b=c.a+(c.a>UP+.1?-1:1)*2.2;l.push(...retsu(b,2,170))}/* 数の少ない列も混ぜる。どちらへ抜けるかを、自分で決める */
  for(const e of l)e.hp=e.max=U*.9;c.to={x:p.x+Math.cos(c.a)*L,y:p.y+Math.sin(c.a)*L}},
 NG:{few:['まだ、並んでいる。','列のまっすぐ先へ、はじけ','dash'],kara:['そちらに、敵はいない。','敵が並んでいる方へ、はじけ','dash']},
 dealt(c,e,dh,o){c.hn++;if(e.hp<=1.5)fall(e,c.a)},
 tick(c,dt,end){const p=P();if(c.ph==='ko'){if(c.t>1.7)dash_.go(c,'mi');return}
  if(c.ph==='mi'){if(!c.did&&c.t>.8){c.did=1;dash_.run(c,()=>dash(Math.cos(c.a),Math.sin(c.a)))}if(end)c.lf=c.hn;if(c.did&&c.t>2.7)dash_.go(c,'ia');return}
  if(end&&!c.ng){if(c.hn>3){c.lf=c.hn;dash_.ok(c)}else dash_.ng(c,c.hn?'few':'kara')}},
 say(c){if(c.ph==='ko')return{q:['敵が、並んでいる。','一体ずつ斬っていては、囲まれる'],te:'miru'};
  if(c.ph==='mi')return c.lf?{q:[`${c.lf}体を、一太刀で！`,'カイは、列の向こうまで抜ける'],te:'iki',c:'gold'}:{q:['群れは、一気に斬り抜けろ。','並んだ敵の、向こうまで'],te:'dash'};
  if(c.ph==='ok')return{q:[`${c.lf}体を、斬り抜けた！`,c.free?'次も、いちばん並んだ列へ':'並んだ所を見つけたら、抜けろ'],te:'iki',c:'gold'};
  return{q:c.free&&c.n>0?['多い方の列は、どちらだ。','列の向こうへ、はじく']:['次は、お前だ。','光る所へ向けて、すばやくはじく'],te:'dash'}},
 gd(c){if(c.ph==='ok'||c.ng||P().dash||c.lf)return;const p=P();if(c.ph==='ko')return;if(!(c.free&&c.n>0))KEN.saki(p.x,p.y,c.to.x,c.to.y)}});

/* 旋風：糸でつながった群れ */
const spin_=kata('spin',{
 any:()=>1,
 put(c){const p=P(),q=A[g.area].e[0],n=c.free&&c.n>0?4+(R()*5|0):7,r=c.free&&c.n>0?95+R()*60:118,ph=R()*TAU;hop(p,WW/2,WH/2+16);look(c,WW/2,WH/2+6);let D0=0;for(let i=0;i<n;i++){const a=ph+i/n*TAU,e=spawnE(q,p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);e.sh=0;e.born=0;if(!D0){D0=mea(e,6,{dash:1,cut:1,big:1});c.U=mea(e,m0()*xmN(),OD)}e.ln='K';e.hp=e.max=D0*.9}c.n9=n;c.cut=0;c.r=0},
 NG:{sl:['斬っても、切れぬ。','指で、くるっと円をかく','en']},
 dealt(c,e,dh,o){if(e.ln){if(o.mn&&g.ds){c.r=Math.max(c.r,Math.round(c.U/Math.max(.001,dh)));if(!(c.nq>g.t)){c.nq=g.t+.4;num(e.x,e.y-e.r-20,'糸','#d9a0ff',1.6)}}}if(e.hp<=1.5){c.cut++;fall(e,Math.atan2(e.y-P().y,e.x-P().x))}},
 tick(c,dt,end){const p=P(),E0=alive();if(c.ph==='ko'){if(!c.did&&c.t>.9){c.did=1;const e=E0[0];if(e)spin_.run(c,()=>dash(e.x-p.x,e.y-p.y))}if(c.t>3.1)spin_.go(c,'mi');return}
  if(c.ph==='mi'){if(!c.did&&c.t>.9){c.did=1;spin_.run(c,()=>spin())}if(c.t>3)spin_.go(c,'ia');return}
  if(c.cut&&!E0.length){c.lf=c.cut;return spin_.ok(c)}if(end&&c.r&&!c.cut&&E0.some(e=>e.ln))spin_.ng(c,'sl')},
 say(c){if(c.ph==='ko')return c.r?{q:['斬っても、切れぬ。',`糸がある間、傷は${c.r}分の1`],te:'nui',c:'warn'}:{q:['紫の糸で、つながった群れ。','いつものように、斬ってみると…'],te:'nui'};
  if(c.ph==='mi')return c.cut?{q:['糸が切れた！',`つながった${c.cut}体を、まとめて斬る`],te:'en',c:'gold'}:{q:['糸は、旋風で断て。','くるっと、円をかく'],te:'en'};
  if(c.ph==='ok')return{q:[`糸断ち！　${c.lf}体まとめて。`,c.free?'囲まれるほど、よく効く':'囲まれた時こそ、旋風だ'],te:'en',c:'gold'};
  return{q:[c.free?'糸の群れだ。':'次は、お前だ。','指で円をかくか、右下の「旋」'],te:'en'}}});

/* 兜割り：赤い棘と、主の赤い鎧。砕く前と、砕いた後の一太刀をくらべる */
const leap_=kata('leap',{
 any:(c,e,o)=>o.mn&&g.ds||o.leap||o.ck||1,
 put(c){const p=P(),q=A[g.area].e[0];c.ar=c.free&&c.n>0&&c.n%2===1?1:0;c.b=c.b0||null;c.f=null;c.s=1;c.m=0;c.br=0;
  if(c.ar){KEI.lay();const e=g.boss;e.born=0;e.x=WW/2;e.y=WH/2-95;e.ar=1;e.op=0;e.hp=e.max=1e12;c.e=e;c.U=mea(e,m0()*xmN(),OD);hop(p,WW/2,WH/2+110)}
  else{const e=spawnE(q,WW/2,WH/2-60);e.sh=0;e.born=0;e.r*=1.35;e.s*=1.6;c.U=mea(e,m0()*xmN(),OD);e.th=1;e.hp=e.max=1e12;c.e=e;for(let i=0;i<4;i++){const a=.5+i/4*TAU,w=spawnE(q,e.x+Math.cos(a)*112,e.y+Math.sin(a)*88);w.sh=0;w.born=0;w.hp=w.max=c.U*.9}}
  c.b=mea(c.e,m0()*xmN(),OD,c.ar?{ar:1}:{th:1})/c.U;look(c,WW/2,WH/2+4)},
 NG:{ka:['刃は、通らぬ。','はじかずに、ぽんと1回押す','osu'],oso:['砕いた後が、好機だ。','すぐに、敵へはじく','ware']},
 dealt(c,e,dh,o){if(e!==c.e){if(e.hp<=1.5){c.m++;fall(e,Math.atan2(e.y-c.e.y,e.x-c.e.x))}return}
  const hard=e.th||e.ar;if(o.mn&&g.ds){if(hard){c.b=dh/c.U;c.hd=1}else if(c.br){c.f=dh/c.U}}},
 tick(c,dt,end){const p=P(),e=c.e;if(!c.br&&!(e.th||e.ar)){c.br=1;c.s=2;c.t2=0}if(c.br)c.t2+=dt;
  if(c.ph==='ko'){if(!c.did&&c.t>.9){c.did=1;leap_.run(c,()=>dash(e.x-p.x,e.y-p.y))}if(c.t>3)leap_.go(c,'mi');return}
  if(c.ph==='mi'){if(!c.did&&c.t>.9){c.did=1;leap_.run(c,()=>leap())}if(c.br&&c.did<2&&c.t2>1.1&&!p.leap){c.did=2;leap_.run(c,()=>dash(0,1))}if(c.did>1&&c.t2>2.9)leap_.go(c,'ia');return}
  if(c.f!=null&&!c.ng){const n=c.m;c.rt=c.f/c.b;c.m9=n;leap_.ok(c,e);e.dead=1;return}
  if(end&&c.hd&&!c.br){c.hd=0;leap_.ng(c,'ka')}else if(c.br&&c.t2>4&&!p.dash)leap_.ng(c,'oso',1)},
 bars(c){bar(0,Math.min(1,c.b||0));bar(1,Math.min(1,c.f||0))},
 say(c){const G=[{k:'hp',n:'砕く前',w:1},{k:'br',n:'砕いた後',w:1}],nm=c.ar?'鎧':'棘';
  if(c.ph==='ko')return c.hd?{q:['硬い！　刃が、通らぬ。',`傷は、いつもの${Math.round(1/c.b)}分の1`],te:'toge',c:'warn',g:G}:{q:['赤い棘の敵だ。','いつものように、斬ってみると…'],te:'toge',g:G};
  if(c.ph==='mi')return c.f!=null?{q:['刃が、通った！','砕けば、いつもの傷が入る'],te:'ware',c:'gold',g:G}:c.br?{q:['棘が、砕けた！','いまなら、斬りこめる'],te:'ware',c:'gold',g:G}:{q:['棘は、上から割れ。','画面を、ぽんと1回押す'],te:'osu',g:G};
  if(c.ph==='ok')return{q:[`砕く前の ${Math.round(c.rt)}倍、入った！`,c.m9?`棘が飛び、まわりの${c.m9}体も倒した`:'硬い敵は、砕いてから斬る'],te:'ware',c:'gold',g:G};
  return c.br?{q:[`${nm}が砕けた。いまだ！`,'敵へはじいて、斬りこめ'],te:'ware',c:'gold',g:G}:{q:[c.ar?'主の、赤い鎧だ。':c.free?'赤い棘の敵だ。':'次は、お前だ。','ぽんと1回押すか、右下の「兜」'],te:'osu',g:G}}});

/* 燕返し：行きと戻り */
const back_=kata('back',{
 put(c){const L=dLen(),p=P();hop(p,WW/2,WH/2+L*.5+4);look(c,WW/2,WH/2);c.a=UP;c.E=retsu(UP,5,L);const e=c.E[0];c.o=mea(e,m0()*xmN(),OD);c.w=mea(e,m0()*xmN()*bkX()*wf('back'),{...OD});for(const q of c.E)q.hp=q.max=c.o+c.w*.92;c.s=1;c.d1=c.d2=0;c.n1=c.n2=0;c.f1=1;c.to={x:p.x,y:p.y-L}},
 NG:{kara:['まず、斬り抜けろ。','並んだ敵の向こうへ、はじく','iki'],oso:['戻りが、遅い。','突き抜けたら、すぐ逆へはじく','modo'],muki:['まっすぐ、戻れ。','さっきと逆の向きへ、はじく','modo']},
 dealt(c,e,dh,o,d0){const d=g.ds;if(d&&d.bk){c.d2=Math.max(c.d2,d0);c.n2++;if(e.hp<=1.5)fall(e,-UP)}else{c.d1=Math.max(c.d1,dh);c.n1++}},
 tick(c,dt,end){const p=P();if(c.d1&&c.s===1&&end){c.s=2;c.f1=(c.E[0].max-c.d1)/c.E[0].max}
  if(c.ph==='ko'){if(!c.did&&c.t>.9){c.did=1;back_.run(c,()=>dash(0,-1))}if(c.t>2.9)back_.go(c,'mi');return}
  if(c.ph==='mi'){if(!c.did&&c.t>.9){c.did=1;back_.run(c,()=>dash(0,-1))}if(c.did===1&&c.s===2){c.sl=.3;c.t3=(c.t3||0)+dt;if(c.t3>.3){c.did=2;c.t3=0;back_.run(c,()=>dash(0,1))}}if(c.did===2&&!p.dash&&c.d2)c.sl=0;if(c.did===2&&c.t>3.3)back_.go(c,'ia');return}
  if(c.ng)return;if(end){if(end.bk&&c.n2){c.rt=c.d2/Math.max(1,c.d1);c.lf=c.n2;return back_.ok(c)}if(c.s===2&&end!==c.fd){if(c.fd)back_.ng(c,'muki');else c.fd=end}else if(!c.n1)back_.ng(c,'kara')}
  if(c.s===2&&!p.dash&&p.ld&&g.t-p.ld.t>.62)back_.ng(c,'oso');else if(c.s===2&&!p.dash&&!p.ld)back_.ng(c,'oso')},
 go(c){if(c.s===1)c.fd=null},
 bars(c){const e=c.E&&c.E[0];if(e)bar(0,e.dead?0:e.hp/e.max,c.d2?c.f1:1)},
 say(c){const G=[{k:'hp',n:'敵',m:c.s===2||c.d2?c.f1:null,t:'行き'}],r=X1(bkX()*wf('back'));
  if(c.ph==='ko')return c.d1?{q:['倒れない。','行きの一太刀だけでは、足りぬ'],te:'iki',c:'warn',g:G}:{q:['しぶとい敵の、列だ。','いつものように、斬り抜けると…'],te:'iki',g:G};
  if(c.ph==='mi')return c.d2?{q:['戻りで、倒した！',`戻る刃は、行きの${X1(c.d2/c.d1)}倍`],te:'modo',c:'gold',g:G}:c.s===2?{q:['抜けたら、すぐ逆へ。','いまは、ゆっくり見せている'],te:'modo',c:'gold',g:G}:{q:['戻る刃こそ、強い。','まず、斬り抜けて…'],te:'iki',g:G};
  if(c.ph==='ok')return{q:[`戻りの刃は、${X1(c.rt)}倍！`,`${c.lf}体を、行きと戻りで斬った`],te:'modo',c:'gold',g:G};
  return c.s===2?{q:['いまだ、戻れ！','逆へ、はじけ'],te:'modo',c:'gold',g:G}:{q:[c.free?'敵の列だ。':'次は、お前だ。','向こうへはじいて、すぐ逆へ'],te:'iki',g:G}},
 gd(c){if(c.ph==='ia'&&c.s===1&&!c.ng&&!P().dash&&!c.free)KEN.saki(P().x,P().y,c.to.x,c.to.y)}});

// 抜ける先：カイが着く所。指の道（白い点線）とまちがえないよう、水色の帯と、うすいカイの姿で見せる
KEN.saki=(x,y,X,Y)=>{const a=Math.atan2(Y-y,X-x),L=Math.hypot(X-x,Y-y),cm=MIY.still(),f=cm?.5:(g.t*1.1)%1;cx.save();cx.translate(x,y);cx.rotate(a);const G=cx.createLinearGradient(0,0,L,0);G.addColorStop(0,'rgba(110,215,255,0)');G.addColorStop(1,'rgba(110,215,255,.42)');cx.fillStyle=G;cx.fillRect(18,-17,L-30,34);cx.strokeStyle='#bff0ff';cx.lineWidth=5;cx.lineJoin=cx.lineCap='round';for(let i=0;i<3;i++){const u=L-74+i*17+f*8;cx.globalAlpha=.45+i*.2;cx.beginPath();cx.moveTo(u-9,-12);cx.lineTo(u+3,0);cx.lineTo(u-9,12);cx.stroke()}cx.restore();
 cx.save();cx.translate(X,Y);cx.scale(1,.72);cx.globalAlpha=.9;cx.strokeStyle='#8fe3ff';cx.lineWidth=4;cx.beginPath();cx.arc(0,0,30,0,TAU);cx.stroke();cx.globalAlpha=.55;cx.lineWidth=2;cx.beginPath();cx.arc(0,0,38+f*8,0,TAU);cx.stroke();cx.restore();
 const h=IM.h3;if(h&&h.ok){cx.save();cx.globalAlpha=.42;cx.translate(X,Y-22);cx.scale(Math.cos(a)<-.1?-1:1,1);cx.drawImage(h,-34,-40,68,68);cx.restore()}};
Object.assign(KEI.X,{dash:dash_,spin:spin_,leap:leap_,back:back_});
Object.assign(KEI.T,{dash:{at:0,x:1},spin:{at:1,x:1},leap:{at:3,x:1},back:{at:4,x:1}});
})();
