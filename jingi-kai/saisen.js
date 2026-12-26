'use strict';
/* ===== もう一度、すぐ挑める（12/26）=====
   ① 主からの再挑戦：主まで行って負けたら、同じ加護のまま、主の前から始められる（勝つまで有効。道中の戦利品と経験は入らない）
   ② 手合わせ：討った主と、いつでも一対一。力はそろえる（レベル・覚醒・秘宝・特性は関係なし。神器の技と、腕だけがきく）。ほうびは無い。極意の印と自己記録だけが残る
   ③ 残り少ない雑魚は、まとまって向かってくる。神器を背負った獣が残っている間は、先へ進まない */
let GOQ=null; // つぎの start() への指定：{bf:1,bo:[加護],u:奥義の溜まり} ＝主から／{te:1} ＝手合わせ
const GOKU=[ // 主ごとの極意（その主の攻略そのもの）
 ['突進を、3回 見切る',r=>r.mkv&&r.mkv.charge||0,3],
 ['氷の鎧を、2回 割る',r=>r.melN||0,2],
 ['太鼓の糸を、2回 断つ',r=>r.cutN||0,2],
 ['炎の構えを、2回 しのぐ',r=>r.moN||0,2],
 ['主の鎧を、2回 砕く',r=>r.arN||0,2],
 ['五つの技を、ぜんぶ決める',r=>Object.keys(r.wz||{}).length,5]];
// 技を決めた回数（手がら・極意・手合わせで使う）
const wzN=k=>{if(!g)return;const o=g.wz=g.wz||{};o[k]=(o[k]||0)+1};
const RB={
 // --- ① 主から ---
 ok:(a,d)=>!!S.rb&&S.rb.a===a&&S.rb.d===d&&!!rvO(a,d),
 keep(r){if(r.boss&&!r.om&&!r.ev&&!r.fs&&!r.te)S.rb={a:r.area,d:r.dg,bo:Object.keys(r.boon||{}),u:Math.round(r.bu||0)}},
 q:(a,d)=>RB.ok(a,d)?{bf:1,bo:S.rb.bo,u:S.rb.u}:null,
 go(a,d,mob){GOQ=mob?null:RB.q(a,d);S.area=a;S.dg=d;save();start(a,d)},
 // start() の中から：主の前・手合わせの形にする
 set(Q){const p=P();p.y=WH*.52;/* 下のボタンに重ならない所から */g.wave=3;g.hy=0;g.bf=1;if(Q.te){g.te=1;g.esc=1;g.tano=0;g.st=RB.even(g.area,g.dg)}else{g.boon={};for(const k of Q.bo||[])g.boon[k]=1;g.st=calc(S.eq,g.boon);p.ult=Math.min(100,Q.u||0)}p.hp=g.st.HP},
 // --- ② 手合わせ ---
 td:(a,d)=>clamp(Math.min(d,S.clear[a]||0),1,5),
 can:a=>KR.on(a,1)&&(S.clear[a]||0)>0&&!(a===0&&!has('dodge')),
 rec:(a,d)=>(S.te||{})[a+'-'+d]||{m:0},
 st:m=>[1,2,4].map(b=>m&b?'★':'☆').join(''),
 // 力をそろえる：着けている神器の技と、刃の種類・色だけを残し、数字はみんな同じにする
 even(a,d){const K={tal:S.tal,hqs:S.hqs,inv:S.inv,lord:S.lord,kw:S.kw,lv:S.lv};let s;try{S.lv=stLv(a,d);S.kw=0;S.tal={};S.hqs=[null,null];S.lord=0;S.inv=K.inv.map(i=>({...i,aw:0,sp:0,up:0,af:[]}));s=calc()}finally{Object.assign(S,K)}
  const d2=s.pw.dash2;Object.assign(s,{crit:s.pw.spark?30:10,cd:60,AS:1,dash:d2?60:0,brk:0,el:0,boss:0,heal:1,jk:0,dbl:0,kami:0,luck:0,ult:0,gm:1,def:0,spS:0,hhs:[],hh:null,res:[]});
  s.ATK=1;s.HP=1000;const r=kpw(s,a,d)*kmBase(a,d)*KMB/(s.elm===weakOf(a,d)?WKM*KMW:1)/tkX(weakOf(a,d))/(d2?1.3:1);s.ATK=RB.K[a]*RB.D[d]/r;return s},
 K:[2.2,2.7,2.2,3.1,2,2.3],D:[0,1,1.05,1.05,1.1,1.1],
 te(a,d){S.area=a;S.dg=d;save();GOQ={te:1};start(a,d);const G=GOKU[a];if(!SIM)call('手合わせ','#ffd85a',1.8,'極意　'+G[0])},
 win(e){const b=B[e.bi];g.state='win';g.over=1.2;g.sh=[];g.zn=[];g.slow=1.1;g.stop=.25;g.shake=26;g.flash=.8;sfx('brk');sfx('boom');parts(e.x,e.y,b.col,60,560,10);for(const o of g.en)if(!o.boss&&!o.dead){o.dead=1;parts(o.x,o.y,'#fff',6)}if(!SIM)$('#coach').hidden=$('#say').hidden=true;call('見事','#ffd85a',2)},
 end(r,win){g=null;mood='home';LOAN=null;for(const q of['#bossbar','#coach','#say'])$(q).hidden=true;$('#toasts').innerHTML='';if(SIM){window.__res={win,t:r.t,te:1};return}
  const a=r.area,d=r.dg,b=B[a],o=Object.assign({m:0},RB.rec(a,d)),k=a+'-'+d,t=r.bt||r.t,nh=!(r.hl||[]).length,gv=Math.min(GOKU[a][2],GOKU[a][1](r)),L=[['勝つ',win],[GOKU[a][0],win&&gv>=GOKU[a][2],`${gv}/${GOKU[a][2]}`],['ひと傷も受けずに勝つ',win&&nh]],m0=o.m,t0=o.t;
  if(!win&&!(r.boss&&!r.boss.dead&&r.state!=='play')){save();home();return}
  o.n=(o.n||0)+1;if(win){o.w=(o.w||0)+1;L.forEach((x,i)=>{if(x[1])o.m|=1<<i});if(!t0||t<t0)o.t=+t.toFixed(1)}S.te=Object.assign({},S.te,{[k]:o});save();
  const lf=win?0:Math.max(1,Math.ceil(r.boss.hp/r.boss.max*100)),W=win?null:KR.why(r),sc=x=>x.toFixed(1)+'秒';
  $('#rs').innerHTML=`<div class="rvh2"><img src="art/b${a}.webp" alt=""><div><small>手合わせ${d>1?'　'+dn(d):''}</small><h2 class="${win?'':'lose'}">${win?'見事！':`あと <b>${lf}%</b>`}</h2>${win?`<p>${!t0?`${sc(t)}で勝った`:t<t0?`${sc(t0)} → <b>${sc(t)}</b>　自己記録！`:`${sc(t)}　（自己記録 ${sc(t0)}）`}</p>`:''}</div></div>
  <div class="tem">${L.map((x,i)=>`<p class="${o.m&(1<<i)?'on':''} ${!(m0&(1<<i))&&o.m&(1<<i)?'nw':''}"><i>${o.m&(1<<i)?'★':'☆'}</i><span>${x[0]}</span>${x[2]&&!(o.m&(1<<i))?`<em>${x[2]}</em>`:''}</p>`).join('')}</div>
  ${TG.html(r,win)}${W?`<div class="krw"><p>${W.t}</p><small>${W.s}</small></div>`:''}
  <div class="gos rvg"><button id="r1" class="pri big">もう一度</button><div class="row">${KEI.can('dodge')&&r.mkE&&(r.mkE.hay+r.mkE.oso+r.mkE.muki+r.mkE.ren)>1?'<button id="r4" class="txt">見切りの稽古</button>':''}<button id="r3" class="txt">出陣の画面</button></div></div>`;
  show('result');sfx(win?'lv':'hurt');if(o.m!==m0)setTimeout(()=>sfx('jingi'),350);$('#r1').onclick=()=>RB.te(a,d);$('#r3').onclick=()=>home();if($('#r4'))$('#r4').onclick=()=>KEI.run('dodge',()=>RB.te(a,d),1)},
 pop(a,d){d=RB.td(a,d);const o=RB.rec(a,d),b=B[a],G=GOKU[a],L=['勝つ',G[0],'ひと傷も受けずに勝つ'],x=pop(`<div class="teh"><img src="art/b${a}.webp" alt=""><div><h2 class="ph">${b.n}と、手合わせ</h2><p class="lead">力は五分と五分。腕だけで勝て。</p></div></div><div class="tem">${L.map((t,i)=>`<p class="${o.m&(1<<i)?'on':''}"><i>${o.m&(1<<i)?'★':'☆'}</i><span>${t}</span></p>`).join('')}</div><p class="lead">${o.t?`自己記録　<b>${o.t.toFixed(1)}秒</b>`:'レベルや覚醒は関係ない。ほうびも無い。'}${(S.clear[a]||0)>1?`<br>${dn(d)}の戦い方で来る`:''}</p><div class="row"><button class="pri" id="te1">手合わせする</button></div>`);$('#te1').onclick=()=>{x.hidden=true;RB.te(a,d)}},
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
