'use strict';
/* ===== 約束（12/26 92点版）=====
   「1回の狩りで、必ず手に入る」と言った事と、「主の前から、もう一度」を、主ごとに別々に覚える。
   前は、どちらも「最後に負けた主」1体ぶんしか覚えていなかったので、狩りの途中でほかの主に負けると、前の約束が消えていた。
   ・S.vw  ＝神器の約束 {地×100＋危険度:{a:負けた主, d:危険度, j:選んだ神器(まだなら null), t:いつ}}。受け取るまで消えない（ほかの主に負けても、主に先に勝っても）
   ・S.rvG ＝受け取った印（主1柱につき、危険度1〜2で1回・3〜5で1回。前からの数えかたのまま）
   ・S.rbs ＝主の前からの再挑戦 {鍵:{a,d,bo:加護,u:奥義,t}}。その主に勝つまで残る
   ・S.rv  ＝いま一番のリベンジの相手。S.rvs＝その後ろで待っている相手（新しい順）。越えた事のある主に狩りで負けても、本命はずらさない */
const YK={
 k:(a,d)=>a*100+d,
 // 受け取った印
 mk:(a,d)=>(d>2?[3,4,5]:[1,2]).some(x=>(S.rvG||{})[a*100+x]),
 // その約束で、いま選べる神器
 L:v=>KR.L(v.a).filter(j=>!KR.has(j)&&KR.can(j,v.a)),
 live:v=>!!v&&YK.L(v).length>0,
 all:()=>Object.values(S.vw||{}).filter(YK.live).sort((x,y)=>(y.t||0)-(x.t||0)),
 // 同じ主・同じ帯（危険度1〜2／3〜5）で、まだ受け取っていない約束
 band:(a,d)=>YK.all().find(v=>v.a===a&&(v.d>2)===(d>2)),
 // この神器を守っている約束。えらんだ1本 → まだえらんでいない約束。「必ず」と出すのは、ここが答える時だけ（出したら守る）
 of(j){if(!j||KR.has(j))return null;const L=YK.all().filter(v=>YK.L(v).includes(j));return L.find(v=>v.j===j)||L.find(v=>!v.j||!YK.L(v).includes(v.j))||null},
 put:(v,j)=>{S.vw=Object.assign({},S.vw,{[YK.k(v.a,v.d)]:Object.assign({},v,{j})})},
 pick(j){const v=YK.of(j);if(v&&v.j!==j)YK.put(v,j)},
 // ほかの1本にえらんである約束を、自分でこちらへ替えられるか（神器の画面のボタンだけ。勝手には替わらない）
 alt:j=>YK.of(j)||KR.has(j)?null:YK.all().find(v=>YK.L(v).includes(j))||null,
 took(j){const v=YK.of(j);if(!v)return false;const k=YK.k(v.a,v.d);S.rvG=Object.assign({},S.rvG,{[k]:1});S.vw=Object.assign({},S.vw);delete S.vw[k];YK.front(v.a,v.d);return true},
 // 約束の相手を、リベンジの一番前へ（受け取ったら、すぐその主へもどれるように）
 front(a,d){if(!YK.wait([a,d]))return;const o=S.rv,s=q=>q[0]===a&&q[1]===d;if(o&&s(o))return;S.rvs=[...(o?[o]:[]),...(S.rvs||[]).filter(q=>!s(q))].slice(0,6);S.rv=[a,d]},
 // いま見せる約束（えらんだ物を先に）。{v,j,q:手に入る所}
 main(){const L=YK.all(),v=L.find(v=>v.j&&YK.L(v).includes(v.j))||L[0];if(!v)return null;const j=v.j&&YK.L(v).includes(v.j)?v.j:YK.L(v)[0];return{v,j,q:where(j),set:v.j===j}},
 // この地で受け取れる約束（えらんだ物が別の地なら、出さない）
 at(a){for(const v of YK.all().sort((x,y)=>!!y.j-!!x.j)){const L=YK.L(v),j=v.j&&L.includes(v.j)?where(v.j).a===a?v.j:null:L.includes(S.aim)&&where(S.aim).a===a?S.aim:L.find(x=>where(x).a===a);if(j)return{v,j,q:where(j)}}return null},
 // まだ越えていない相手
 wait:q=>{const o=(S.rvl||{})[YK.k(...q)];return !!o&&!o.w&&(S.clear[q[0]]||0)<q[1]},
 lose(r){const a=r.area,d=r.dg,k=YK.k(a,d),old=(S.clear[a]||0)>=d,same=q=>q[0]===a&&q[1]===d;
  if(!(old&&S.rv&&!same(S.rv)&&YK.wait(S.rv))){if(S.rv&&!same(S.rv))S.rvs=[S.rv,...(S.rvs||[])];S.rv=[a,d]}
  S.rvs=(S.rvs||[]).filter((q,i,L)=>!same(q)&&YK.wait(q)&&L.findIndex(x=>x[0]===q[0]&&x[1]===q[1])===i).slice(0,6);
  if(KR.on(a,d)&&!KR.used(a,d)&&KR.cand(a).length)S.vw=Object.assign({},S.vw,{[k]:{a,d,j:null,t:Date.now()}});
  if(r.boss&&!r.ev&&!r.fs&&!r.te){const o=Object.assign({},S.rbs,{[k]:{a,d,bo:Object.keys(r.boon||{}),u:Math.round(r.bu||0),t:Date.now()}}),K=Object.keys(o).sort((x,y)=>(o[y].t||0)-(o[x].t||0));for(const x of K.slice(16))delete o[x];S.rbs=o}},
 win(a,d){const ok=q=>q[0]===a&&q[1]<=d;S.rvs=(S.rvs||[]).filter(q=>!ok(q)&&YK.wait(q));if(S.rv&&ok(S.rv))S.rv=S.rvs.shift()||null;if(S.rbs){S.rbs=Object.assign({},S.rbs);for(const k in S.rbs)if(ok([S.rbs[k].a,S.rbs[k].d]))delete S.rbs[k]}},
 // 前の版の記録：1体ぶんだけの再挑戦を移す。負けたまま、まだ受け取っていない主の約束を、もどす（消えていた分も）
 mig(){if(S.rb){const b=S.rb;if(b.a!=null&&b.d!=null)S.rbs=Object.assign({[YK.k(b.a,b.d)]:{a:b.a,d:b.d,bo:b.bo||[],u:b.u||0,t:1}},S.rbs);delete S.rb}
  if(!S.vwM){S.vwM=1;const o=Object.assign({},S.vw);for(const [k,x] of Object.entries(S.rvl||{})){if(!/^\d+$/.test(k)||!x||x.w||!x.n)continue;const a=Math.floor(k/100),d=k%100;if(a>5||d<1||YK.mk(a,d)||Object.values(o).some(v=>v.a===a&&(v.d>2)===(d>2)))continue;o[k]={a,d,j:null,t:S.rv&&S.rv[0]===a&&S.rv[1]===d?2:1}}S.vw=o}},
 // 見せ方：狩場・負けた画面で使う1行。押すと、その神器の画面（狩りに行く・約束を替える）
 line(a,c){const x=YK.at(a)||YK.main();if(!x)return'';const h=x.q.a===a;return`<button class="ykl ${h?'here':''} ${c||''}" data-yk="${x.j}"><img src="${iicon({j:x.j})}" alt=""><span><small>約束の1本</small><b>「${sn(x.j)}」</b></span><em>${h?'':A[x.q.a].n+'の<br>'}${x.q.boss?(h?'ここの':'')+'主を倒せば':(h?'背負った':'')+'獣を倒せば'}、<u>必ず</u></em></button>`},
 bind(el){el.querySelectorAll('[data-tn]').forEach(e=>e.onclick=()=>{sfx('ui');TEA.pop(e.dataset.tn)});el.querySelectorAll('[data-yk]').forEach(e=>e.onclick=()=>{sfx('ui');jPop(e.dataset.yk)})},
};
/* ===== 受け取り（12/26 第5版）=====
   戦いで出た装備は、出たその時に S.pd（受け取り待ち）へ書いておく。手元に入る時に、S.pd から S.inv へ移す。1回の保存に両方が入るので、どこで閉じても、消えず、増えない。
   前は、約束と「受け取った印」を先に保存して、神器そのものは引き抜くまで記録に無かったので、引き抜く前に閉じると、両方なくなっていた。
   ・個体（付いた力・レベル・番号）ごと書くので、開きなおしても、別の物にはならない　・番号（id）で見分けるので、2つにはならない */
const PD={
 has:it=>(S.pd||[]).some(x=>x.id===it.id),
 put(L){const A=[].concat(L).filter(it=>it&&!PD.has(it)&&!S.inv.some(x=>x.id===it.id));if(A.length)S.pd=[...(S.pd||[]),...A]},
 out(it){if(S.pd){S.pd=S.pd.filter(x=>x.id!==it.id);if(!S.pd.length)delete S.pd}},
 // 引き抜く神器：出したら、すぐ保存する
 pull(o){PD.put(o.it);g.pull=o},
 // 記録を読んだ時（起動・控えからもどす・文字で移す）。部品がそろう前（PD.on の前）は、何もしない
 run(){if(!PD.on)return false;const b=!!S.pd||!S.pdM;PD.settle();PD.mig();return b},
 // 待っている物を、ぜんぶ手元へ（開きなおした時・戦いをやめた時）。知らせたい神器は S.pdN に番号を残す
 settle(){const L=S.pd||[];if(!L.length){delete S.pd;return}const no=[],n=[];for(const it of L){if(!it||it.id==null||S.inv.some(x=>x.id===it.id))continue;if(it.j&&!J[it.j]){no.push(it);continue}delete it.pulled;it.nw=1;S.inv.push(it);if(it.j){gotJ(it.j);n.push(it.id)}}if(no.length)S.pd=no;else delete S.pd;if(n.length)S.pdN=[...(S.pdN||[]),...n]},
 // 開きなおした後のホームで、手に入れた神器の画面を出す
 show(){if(g||!S.pdN)return false;let it=null;while(S.pdN.length&&!it)it=S.inv.find(x=>x.id===S.pdN[0])||(S.pdN.shift(),null);if(!it){delete S.pdN;save();return false}S.pdN.shift();if(!S.pdN.length)delete S.pdN;save();it.lt=1;jingi(it);delete it.lt;return true},
 /* 前の版で消えた約束を、1回だけさがす。「受け取った印の数」より「手に入れた神器の数」が少なければ、受け取れていない物が、たしかにある。
    その時だけ、その主に負けた事があり、その主に効く神器を1つも手に入れていない約束を、もどす（神器そのものは配らない。もう一度倒せば必ず手に入る） */
 mig(){if(S.pdM)return;S.pdM=1;const K=Object.keys(S.rvG||{}),got=J1.reduce((n,j)=>n+Math.max(S.jdex[j]||0,S.inv.filter(i=>i.j===j).length),0);let m=K.length-(S.mt?1:0)-got;
  for(const k of K){if(m<=0)break;const a=Math.floor(k/100),d=k%100,o=(S.rvl||{})[k];if(!(a<6&&d>0&&o&&o.n)||KR.L(a).some(j=>S.jdex[j]||KR.has(j))||YK.band(a,d))continue;S.rvG=Object.assign({},S.rvG);delete S.rvG[k];S.vw=Object.assign({},S.vw,{[k]:{a,d,j:null,t:Date.now()}});m--}},
};
