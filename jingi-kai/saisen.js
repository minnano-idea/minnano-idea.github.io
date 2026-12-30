'use strict';
/* ===== もう一度、すぐ挑める（12/26）=====
   ① 主からの再挑戦：主まで行って負けたら、同じ加護のまま、主の前から始められる（勝つまで有効。道中の戦利品と経験は入らない）
   ② 自由手合わせ：討った主と、いつでも一対一。レベル・刃の強さ・特性・秘宝はそろえる。着けている神器の技と覚醒は、そのまま効く。ほうびは無い。極意の印と自己記録だけが残る（だれでも同じ条件で戦う「師匠の試練」は shisho.js）
   ③ 残り少ない雑魚は、まとまって向かってくる。神器を背負った獣が残っている間は、先へ進まない */
let GOQ=null; // つぎの start() への指定：{bf:1,bo:[加護],u:奥義の溜まり} ＝主から／{te:1} ＝自由手合わせ／{te:1,sho:1} ＝師匠の試練
const GOKU=[ // 主ごとの極意（その主の攻略そのもの）
 ['突進を3回見切る',r=>r.mkv&&r.mkv.charge||0,3],
 ['氷の鎧を2回割る',r=>r.melN||0,2],
 ['太鼓の糸を2回断つ',r=>r.cutN||0,2],
 ['炎の構えを2回しのぐ',r=>r.moN||0,2],
 ['主の鎧を2回砕く',r=>r.arN||0,2],
 ['五つの技を、ぜんぶ決める',r=>Object.keys(r.wz||{}).length,5]];
// 技を決めた回数（手がら・極意・手合わせで使う）
const wzN=k=>{if(!g)return;const o=g.wz=g.wz||{};o[k]=(o[k]||0)+1};
const RB={
 // --- ① 主から ---
 of:(a,d)=>(S.rbs||{})[a*100+d], // 主ごとに別々（yakusoku.js）
 ok:(a,d)=>!omOn(a,d)&&!!RB.of(a,d)&&!!rvO(a,d),
 q:(a,d)=>RB.ok(a,d)?{bf:1,bo:RB.of(a,d).bo,u:RB.of(a,d).u}:null,
 go(a,d,mob){GOQ=mob?null:RB.q(a,d);S.area=a;S.dg=d;save();start(a,d)},
 // start() の中から：主の前・手合わせの形にする
 set(Q){const p=P();p.y=WH*.52;/* 下のボタンに重ならない所から */g.wave=3;g.hy=0;g.bf=1;if(Q.te){g.te=1;g.esc=1;g.tano=0;if(Q.sho)SIS.set();else{g.st=RB.even(g.area,g.dg);g.teK=RB.cf(g.area,g.dg);p.guts=2+(g.st.aw.guts||0)}}else{g.boon={};for(const k of Q.bo||[])g.boon[k]=1;g.st=calc(S.eq,g.boon);p.ult=Math.min(100,Q.u||0)}p.hp=g.st.HP},
 // --- ② 手合わせ ---
 td:(a,d)=>clamp(Math.min(d,S.clear[a]||0),1,5),
 can:a=>KR.on(a,1)&&(S.clear[a]||0)>0&&!(a===0&&!has('dodge')),
 /* 第5版で、主のかたさを段ごとに直した。前の版の自己記録は、くらべられないので tp に残し、いまの版の記録（t）は新しく数える。星（m）はそのまま */
 rec:(a,d)=>{const o=(S.te||{})[a+'-'+d];if(!o)return{m:0};if(o.v===5)return o;const q=Object.assign({},o,{v:5});if(o.t){q.tp=o.t;delete q.t}return q},
 st:m=>[1,2,4].map(b=>m&b?'★':'☆').join(''),
 /* 結果の画面の星（自由・師匠・門で同じ形）。前からの星と、今回の星を分けて見せる。L=[[条件,前からあるか,今回できたか,今回の数]] */
 tem:(L,ft)=>`<div class="tem">${L.map(([q,o,n,c,u])=>`<p class="${o||n?'on':''} ${n&&!o?'nw':''}"><i>${o||n?'★':'☆'}</i><span>${q}${u?`<u>${u}</u>`:''}</span><em class="${n?'':'old'}">${n?o?'今回も':'達成！':o?'達成ずみ':c||''}</em></p>`).join('')}${ft?`<small>${ft}</small>`:''}</div>`,
 /* 自由手合わせの力。
    そろえる：レベル・刃の強さ（強化と性能）・特性・秘宝・百柱の主の力・重ね
    そのまま効く：着けている神器の技・覚醒の技・刃の種類と色・合体技・おぼえた技
    ひかえめに効く：覚醒の強さ（AK・AQ）　効かない：重ね・強化
    刃の強さは「覚醒していない時」で決める。KS＝師匠の試練の表（shisho.js） */
 even(a,d,KS){const K={tal:S.tal,hqs:S.hqs,inv:S.inv,lord:S.lord,kw:S.kw,lv:S.lv},fix=s=>Object.assign(s,{crit:s.aw.spark>3?100:s.pw.spark?30:10,cd:60,AS:1,dash:s.pw.dash2?60:0,brk:0,el:0,boss:0,heal:1,jk:0,dbl:0,kami:0,luck:0,ult:0,gm:1,def:0,spS:0,hhs:[],hh:null,res:[],ATK:1,HP:1000});let s,b;
  try{S.lv=stLv(a,d);S.kw=0;S.tal={};S.hqs=[null,null];S.lord=0;S.inv=K.inv.map(i=>({...i,aw:0,sp:0,up:0,af:[]}));b=fix(calc());const r=kpw(b,a,d)*kmBase(a,d)*KMB/(b.elm===weakOf(a,d)?WKM*KMW:1)/tkX(weakOf(a,d))/(b.pw.dash2?1.3:1);
   S.inv=K.inv.map(i=>isEq(i)?{...i,up:0,af:[]}:{...i,aw:0,sp:0,up:0,af:[]});s=fix(calc());let q=0;for(const[sl]of SLOTS){const i=eqItem(sl);if(i&&i.j)q+=(i.aw||0)/4}s.ATK=(KS||RB.K)[a]*(KS?RB.D[d]:RB.df(a,d))/r*Math.pow(RB.AQ,Math.max(0,q-2))}finally{Object.assign(S,K)}
  // 覚醒は、強さをおさえて効かせる（そのままだと、どの主も1〜2秒で終わって、試すことにならない）。覚醒の技そのもの（燃えつづける・万雷など）は、そのまま出る
  return RB.ease(s)},
 ease(s){const ak=s.ak;s.ak=k=>{const l=S.lord;S.lord=0;try{return 1+(Math.min(4,ak(k))-1)*RB.AK}finally{S.lord=l}};return s},
 AK:.25,AQ:.76, // AK：覚醒した技の強さの伸びを、何割きかせるか　AQ：覚醒した神器が3つめから、1つごとに刃の強さをおさえる割合（覚醒して遅くなることは無い。tools で実測）
 K:[2.2,2.7,2.2,3.1,2,2.3],D:[0,1,1.05,1.05,1.1,1.1], // D は、師匠の試練（危険度3）だけが使う
 /* 自由手合わせの、危険度ごとの強さ（第5版）。前は、危険度を上げるほどカイが有利になっていた：
      ①主の体力が1段ごとに6.5%減る（HB.hp）　②「要のかたさ」で割るので、刃が最大1.4倍　③力くらべの見積もりが最大1.5倍（KMRD）
    3つとも打ち消してから、下の表をかける。DF＝主の体力に対する刃の強さ　CF＝力くらべの押す力（どちらも、危険度1を1とする） */
 DF:[0,1.15,1.08,1,.95,.9],CF:[0,1.35,1.2,1.05,.95,.9],
 df:(a,d)=>(a===3?RB.GR.DF:RB.DF)[d]*HB.hp(a,d)/HB.hp(a,1)*KMF(a,1)/KMF(a,d),
 /* グレンだけの表（第6版）。前は、危険度3から力くらべに押し負けはじめ、2から3で急に勝てなくなっていた（主を狙って弾く手で 23/24 → 10/24）。自由手合わせだけに効く */
 GR:{DF:[0,1.15,1.08,1,.96,.95],CF:[0,1.35,1.2,1.15,1.1,1.1]},
 cf:(a,d)=>(a===3?RB.GR.CF:RB.CF)[d]*KMRD[1]/KMRD[d]/Math.pow(RB.df(a,d),KMRP),
 te(a,d){GOQ={te:1};start(a,d);const G=GOKU[a];if(!SIM)call('手合わせ','#ffd85a',1.8,'極意　'+G[0])},
 win(e){const b=B[e.bi];g.state='win';g.over=1.2;g.sh=[];g.zn=[];g.slow=1.1;g.stop=.25;g.shake=26;g.flash=.8;sfx('brk');sfx('boom');parts(e.x,e.y,b.col,60,560,10);for(const o of g.en)if(!o.boss&&!o.dead){o.dead=1;parts(o.x,o.y,'#fff',6)}if(!SIM)$('#coach').hidden=$('#say').hidden=true;call('見事','#ffd85a',2);if(!SIM)BX.real(()=>RB.keep(g))},
 /* 倒したその時に、星と勝ち数を残す（結果の画面の前に閉じても、星は消えない）。秒数は、結果の画面で決まる。
    結果の画面では、RB.back で倒す前の記録にもどしてから、あらためて数える（二重に数えない） */
 keep(r){const a=r.area,i=r.kd,[K,k,o]=r.sho?['sh',a,SIS.rec(a)]:r.rd?['tr',i,RD.rec(i)]:['te',a+'-'+r.dg,RB.rec(a,r.dg)],q=Object.assign(K==='tr'?{}:K==='te'?{m:0,v:5}:{m:0},o),nh=!(r.hl||[]).length;r.k0=[K,S[K]];q.n=(q.n||0)+1;q.w=(q.w||0)+1;
  if(K==='tr'){const Q=RDQ[i-1];if(nh)q.nh=1;if(Q.f(r)>=Q.n)q.sp=1}else if(K==='sh'){const c=r.shc,t=SHT[a];q.m|=1|(c.b>=t.q2[1]?2:0)|(c.c>=t.q3[1]?4:0)}else q.m|=1|(GOKU[a][1](r)>=GOKU[a][2]?2:0)|(nh?4:0);
  S[K]=Object.assign({},S[K],{[k]:q});save()},
 back(r){if(r.k0){S[r.k0[0]]=r.k0[1];r.k0=null}},
 end(r,win){SR.cur=null;g=null;mood='home';LOAN=null;for(const q of['#bossbar','#coach','#say'])$(q).hidden=true;$('#toasts').innerHTML='';if(r.sho)return SIS.end(r,win);RB.back(r);if(SIM){window.__res={win,t:r.t,te:1};return}
  const a=r.area,d=r.dg,b=B[a],o=Object.assign({m:0,v:5},RB.rec(a,d)),k=a+'-'+d,t=r.bt||r.t,nh=!(r.hl||[]).length,gv=Math.min(GOKU[a][2],GOKU[a][1](r)),L=[['勝つ',win],[GOKU[a][0],win&&gv>=GOKU[a][2],`${gv}/${GOKU[a][2]}`],['ひと傷も受けずに勝つ',win&&nh]],m0=o.m,t0=o.t;
  if(!win&&!(r.boss&&!r.boss.dead&&r.state!=='play')){save();home();return}
  o.n=(o.n||0)+1;if(win){o.w=(o.w||0)+1;L.forEach((x,i)=>{if(x[1])o.m|=1<<i});if(!t0||t<t0){o.t=+t.toFixed(1);o.e=TEA.gear()}}S.te=Object.assign({},S.te,{[k]:o});save();
  const lf=win?0:Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100)),W=win?null:KR.why(r),sc=x=>x.toFixed(1)+'秒';
  const nm=`自由手合わせ　${b.n}`,ds=d>1?dn(d):'',T=RB.tem(L.map((x,i)=>[x[0],m0&(1<<i),x[1],x[2]])),ac=SR.cta('r1','もう一度')+SR.row([KAE.of(r,W)?'':KEI.rb(r),['r2','神器を変える'],['r3','出陣画面へ']]);
  $('#rs').innerHTML=win?SR.win({g:a,b:a,h:'見事！',s:`${nm}${ds?`<i>${ds}</i>`:''}`,hero:SR.hero(r,true,1),rh:`<p class="srt">${!t0?`<b>${sc(t)}</b>で勝った${o.tp?`<small>前の版の記録 ${sc(o.tp)}</small>`:''}`:t<t0?`${sc(t0)} → <b>${sc(t)}</b>　自己記録！`:`<b>${sc(t)}</b>　自己記録 ${sc(t0)}`}</p>${T}`,acts:ac}):SR.lz({g:a,b:a,s:`${nm}${ds?'　'+ds:''}`,h:`あと <b>${lf}%</b>`,W,n:W.n||W.s,nb:KAE.bt(r,W),d:T,acts:ac});if(W)KAE.on(r,W,()=>RB.te(a,d));
  show('result');sfx(win?'lv':'hurt');if(o.m!==m0)setTimeout(()=>sfx('jingi'),350);$('#r1').onclick=()=>RB.te(a,d);$('#r2').onclick=()=>{home();TEA.pop('f',a)};$('#r3').onclick=()=>home();KEI.rg(r,()=>RB.te(a,d))},
 pop:a=>TEA.pop('f',a), // 入り口（shisho.js）
 // --- ③ 残り少ない雑魚 ---
 FEW:5,
 rush(dt){const p=P();if(g.tl<.3)return;const L=g.en.filter(e=>!e.dead);if(g.rsW!==g.wave){g.rsW=g.wave;let x=0,y=0;for(const e of L){x+=e.x-p.x;y+=e.y-p.y}let a=Math.atan2(y,x);for(let i=0;i<9;i++){const X=p.x+Math.cos(a)*205,Y=p.y+Math.sin(a)*205;if(X>MG&&X<WW-MG&&Y>MG+40&&Y<WH-MG)break;a+=.7}g.rsA=a}
  L.forEach((e,i)=>{const D=dist(e,p);if(!e.rs){e.rs=1;if(D>215){const a=g.rsA+(i-(L.length-1)/2)*.14,R0=190+(i%2)*34;e.x=clamp(p.x+Math.cos(a)*R0,MG,WW-MG);e.y=clamp(p.y+Math.sin(a)*R0,MG+40,WH-MG);e.kx=e.ky=0;e.born=.22;g.fx.push({k:'puff',x:e.x,y:e.y,t:0,d:.35,c:A[g.area].a})}}
   else if(D>120&&!(e.frz>0)){const v=Math.min(190,D)*dt;e.x+=(p.x-e.x)/D*v;e.y+=(p.y-e.y)/D*v}})},
 // 次の陣へ進んでよいか：全部たおした／残りわずかのまま、しばらくたった（神器を背負った獣・宝の狸がいる間は待つ）
 next(){return !g.en.length||g.hy&&g.wave<3&&g.en.length<(g.hy>1?26:10)||g.tl>3.4&&!g.en.some(e=>!e.dead&&(e.nu||e.t===11))},
 // 主が出る前に残った雑魚は、まとめて散る（倒した数・ほうびは入る）
 sweep(){if(g.wave===3)for(const e of[...g.en])if(!e.dead)kill(e,{})},
};
