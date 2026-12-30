'use strict';
const $=s=>document.querySelector(s), R=Math.random, TAU=Math.PI*2;
const rnd=(a,b)=>a+R()*(b-a), pick=a=>a[R()*a.length|0], clamp=(v,a,b)=>v<a?a:v>b?b:v;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const fmt=n=>{n=Math.round(n);if(n>=1e20){const u=['垓','秭','穣','溝','澗','正','載','極'];let i=0,v=n/1e20;while(v>=1e4&&i<7){v/=1e4;i++}return v.toFixed(v>=10?0:1)+u[i]}return n>=1e16?(n/1e16).toFixed(n>=1e17?0:1)+'京':n>=1e12?(n/1e12).toFixed(n>=1e13?0:1)+'兆':n>=1e8?(n/1e8).toFixed(n>=1e9?0:1)+'億':n>=1e4?(n/1e4).toFixed(n>=1e5?0:1)+'万':n.toLocaleString()};

/* ===== 保存 ===== */
let KEY='jingi.v1',TM=null,TREAL=null; // TM: テストプレイの設定（本編では null）
const fresh=()=>({v:1,lv:1,xp:0,steel:0,tal:{},inv:[],eq:{},id:1,clear:{},area:0,dg:1,pity:{},frag:{},dex:{},jdex:{},runs:0,bestCombo:0,mute:false,intro:false,tut:0,bh:1});
// 月の神器（mo）は、保存する時だけ inv から分けて mi に書く。前の版は知らない神器があると開けないので、版をもどしても開けて、また新しい版にすると戻ってくる
const freeze=S=>{const isM=i=>i.j&&J[i.j]&&J[i.j].mo,o=Object.assign({},S,{inv:S.inv.filter(i=>!isM(i)),mi:[...S.inv.filter(isM),...(S.unk||[])]});delete o.unk;if(muGot(S))o.mu=1;else delete o.mu;return o};
// 無銘を持っているか。印（mu）は、前の版のために書くだけで、判定には使わない（12/26：同じ名前を「知らない神器の置き場」にも使っていて、六柱をたおしても無銘が生まれなかった）
const muGot=o=>!!(o.jdex&&o.jdex.mumei)||(o.inv||[]).some(i=>i.j==='mumei');
const thaw=t=>{const o=Object.assign(fresh(),t),ids=new Set,L=[...(Array.isArray(o.inv)?o.inv:[]),...(Array.isArray(o.mi)?o.mi:[])].filter(i=>i&&!ids.has(i.id)&&ids.add(i.id));o.inv=L.filter(i=>!i.j||J[i.j]);o.unk=L.filter(i=>i.j&&!J[i.j]);delete o.mi;delete o.mu;if(o.aim&&(!J[o.aim]||J[o.aim].mo))delete o.aim; /* 狙いは、狩りで出る神器だけ */ if(!t.bh){o.bh=1;if(o.rvl){o.rvl=JSON.parse(JSON.stringify(o.rvl));for(const k in o.rvl){const q=o.rvl[k],n=+k,om=k.startsWith('om'),mo=k.startsWith('mo');if(q&&q.pr>0&&(om?o.om&&o.om.a<6&&o.om.dg<6:mo?+k.slice(-1)<5:n<600&&n%100<6))q.pr/=1.21}}} /* 腹の光が1.2倍かたくなった（12/25）：負けた時の「砕けた割合」を合わせる */ Object.defineProperty(o,'toJSON',{value(){return freeze(this)}});return o};
let S=thaw({}),SIM=false;
try{const t=JSON.parse(localStorage.getItem(KEY));if(t&&t.v===1)S=thaw(t)}catch(e){}
let NOSAVE=false;
const save=()=>{if(NOSAVE||window.KG&&KG.stale)return;const main=KEY==='jingi.v1';if(main)S.ts=Date.now();let js;try{js=JSON.stringify(S);localStorage.setItem(KEY,js)}catch(e){if(main&&window.KG)KG.fail()}if(main&&js){bkKeep(js);if(window.KG)KG.keep(js,S);CL.dirty=1}};
// 控え: 10分ごとに、この端末に3つまで
const BKK='jingi.bk',bkList=()=>{try{const a=JSON.parse(localStorage.getItem(BKK));return Array.isArray(a)?a:[]}catch(e){return[]}},bkKeep=js=>{try{const a=bkList();if(a[0]&&Date.now()-a[0].ts<6e5)return;a.unshift({ts:Date.now(),lv:LV(),s:js});localStorage.setItem(BKK,JSON.stringify(a.slice(0,3)))}catch(e){}};
// アカウントの記録: 端末ごとに1つ。localStorage が消えても戻せる
const CL={db:null,uid:null,slot:null,last:0,dirty:0,ok:0,list:null};
const clSlot=()=>{let s=null;try{s=localStorage.getItem('jingi.slot');if(!s){s='d'+Date.now().toString(36)+(Math.random()*1e6|0).toString(36);localStorage.setItem('jingi.slot',s)}}catch(e){}return s||'d0'};
const clCol=()=>CL.db.collection('data/users/'+CL.uid);
async function clPush(){if(!CL.ok||TM||NOSAVE||KEY!=='jingi.v1'||!S.intro)return;CL.dirty=0;CL.last=Date.now();try{await CL.db.doc('data/users/'+CL.uid+'/'+CL.slot).set({s:JSON.stringify(S),ts:S.ts||Date.now(),lv:LV(),ua:/iPhone|iPad/.test(navigator.userAgent)?'iPhone':/Android/.test(navigator.userAgent)?'Android':'パソコン'})}catch(e){CL.dirty=1}}
async function clLoad(){if(!CL.ok)return[];try{const q=await clCol().get();CL.list=q.docs.map(d=>({id:d.id,...d.data()})).filter(d=>typeof d.s==='string').sort((a,b)=>b.ts-a.ts);return CL.list}catch(e){return[]}}
const clUse=js=>{const t=JSON.parse(js);if(t.v!==1||!Array.isArray(t.inv))throw 0;S=thaw(t);mig();save();$('#dt').hidden=true;home()};
const tsF=ts=>{const d=new Date(ts);return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
(async()=>{try{if(!window.claude||!claude.use)return;const db=await claude.use('db'),us=await claude.use('user');if(!db||!us)return;CL.db=db;CL.uid=await us.id();if(!CL.uid)return;CL.slot=clSlot();CL.ok=1;
  const L=await clLoad();const fresh0=!S.intro&&S.lv<=1&&!Object.keys(S.clear||{}).length;if(fresh0&&L.length&&scr!=='battle'){const d=L[0];const o=pop(`<h2 class="ph">前の記録が見つかった</h2><p class="lead">${d.ua||''}で ${tsF(d.ts)} に保存した、レベル ${d.lv|0} の記録</p><div class="row"><button class="pri" id="clr">この記録で遊ぶ</button><button id="cln">はじめから</button></div>`);$('#clr').onclick=()=>{try{clUse(d.s)}catch(e){}};$('#cln').onclick=()=>{o.hidden=true}}
  setInterval(()=>{if(CL.dirty&&Date.now()-CL.last>45e3)clPush()},15e3);if(S.intro)clPush()}catch(e){}})();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&CL.dirty)clPush()});

if(!S.waza)S.waza=S.clear[0]?{dash:1}:{};
// 秘宝の枠（S.hqs＝番号2つ）を、正しい形に直す。古い鍵 S.hq には、12/26 の版だけ「教えの印」が入っていて、それが枠に移って1つ目が死んでいた
const hqFix=()=>{const nN=i=>Number.isInteger(i)&&i>=0&&i<HH.length&&(S.hh||{})[i]>0,ob=x=>x!=null&&typeof x==='object',tk=o=>{S.tips=Object.assign({},Array.isArray(o)?{}:o,S.tips)};if(ob(S.hq)){tk(S.hq);S.hq=null}
  let L=Array.isArray(S.hqs)?S.hqs.slice(0,2):null,bad=S.hqs!=null&&!L;if(S.hq!=null){if(!L)L=[S.hq,null];else if(nN(S.hq)&&!L.includes(S.hq)&&L.includes(null))L[L.indexOf(null)]=S.hq;S.hq=null}if(!L){if(bad)delete S.hqs;return}
  for(const x of L)if(x!=null&&!nN(x)){bad=1;if(ob(x))tk(x)}L=[0,1].map(i=>nN(L[i])&&L.indexOf(L[i])===i?L[i]:null);
  if(bad)for(let i=0;i<2;i++)if(L[i]==null){const b=HH.map((_,k)=>k).filter(k=>nN(k)&&!L.includes(k)).sort((a,c)=>S.hh[c]-S.hh[a])[0];if(b!=null)L[i]=b}
  S.hqs=L};
const mig=()=>{hqFix();MQ.load();YK.mig();PD.run();if(S.imx==null){let m=0;for(const i of S.inv||[])if(!i.j&&i.lv>m)m=i.lv;S.imx=m}if(!S.g150){S.gy=Math.round((S.gy||0)*150);(S.gyh||[]).forEach(x=>x.n*=150);S.g150=1}if(S.lord&&!S.l24)S.l24=1;if(S.l24&&!S.l18)S.l18=1;if(S.bag){S.gy=(S.gy||0)+Math.ceil(S.bag/10);delete S.bag}if(!S.sdex){S.sdex={};for(const i of S.inv)if(i.aw>3)S.sdex[i.j]=1}for(const i of S.inv)delete i.set;if(S.seek)delete S.seek.s;delete S.jdex.x};mig();
/* ===== 技 ===== */
let WZ=false;
const has=k=>g&&g.dw?true:SIM?(k==='dash'||(WZ==='s'?!!(S.waza||{})[k]:WZ)):!!(S.waza||{})[k];
const owed=()=>WAZA.filter(w=>w.at>=0&&S.clear[w.at]&&!S.waza[w.k]);
/* ===== 装備 ===== */
const LV=()=>S.lv+(S.kw||0),LVe=()=>Math.max(1,LV()-(S.ld||0));
const hhN=i=>S.hh&&S.hh[i]||0,ldX=()=>Math.pow(1.5,(S.ld||0)/10),hhBase=d=>d>10?Math.min(.6,.15+.05*(d-10)):Math.min(.15,.0003*Math.pow(2,d-1)),hhRate=d=>TM&&TM.hr?1:Math.min(.9,hhBase(d)*ldX()*(HH.some((_,i)=>(S.hh||{})[i]>0)?1:HH1));const HH1=12;
// 玉の出入りは、すべてここを通す（あとで残す記録も、ここだけ）
const addGy=(n,w,pd)=>{S.gy=(S.gy||0)+n;if(pd)S.gyp=(S.gyp||0)+n;else if(n<0&&S.gyp)S.gyp=Math.max(0,S.gyp+n);const L=S.gyh=S.gyh||[],d=today();if(L[0]&&L[0].w===w&&L[0].d===d)L[0].n+=n;else L.unshift({n,w,d});if(L.length>30)L.length=30;if(g&&n>0)g.gy=(g.gy||0)+n};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const gotJ=j=>{const f=!S.jdex[j];S.jdex[j]=(S.jdex[j]||0)+1;if(f){MZ.add(j);addGy(30,'はじめての神器')}},
 dxJ=j=>{if(!S.jdex[j])MZ.add(j);S.jdex[j]=(S.jdex[j]||0)+1}, // 福玉・交換札で手に入れた時（はじめてなら、実戦で目覚めた時に知らせる。福玉のごほうびは無い）
 // 欠片15個を、本物の神器1つに。へらすのと増やすのを、同じ1回の保存で書く（途中で閉じても、欠片だけ消えたり、2つ増えたりしない）。足りなければ null
 frJ=j=>{if(!((S.frag[j]||0)>=FRAG))return null;const nw=!S.jdex[j],it=makeItem(S.lv,4,{j});S.frag[j]-=FRAG;S.inv.push(it);gotJ(j);save();return{it,nw}};
const gOn=()=>!!TM||gyUse(S),gFree=()=>S.gfd!==today();
const G=l=>Math.pow(1.085,l-1);
const slotKind=s=>s[0]==='c'?'c':s,fits=(it,s)=>s==='x'?it.aw>3:it.k===slotKind(s);
const ilv=it=>it.j?Math.max(it.lv,S.lv,S.hi||0,S.imx||0):it.lv;
function mainStat(it){const g=NN()?(1+.2*(nLv(it)-1))*RAR[it.r].m*(it.t?1.2:1)*(1+.03*(it.up||0)):G(ilv(it))*RAR[it.r].m*(it.t?1.55:1)*(1+.08*(it.up||0))*(1+.3*(it.aw||0))*(1+.5*(it.sp||0));
  switch(it.k){case'w':return{atk0:10*g};case'h':return{def:7*g,hp0:12*g};case'b':return{hp0:34*g,def:4*g};
    case'f':return{hp0:10*g,ms:3+it.r*2};default:return{atk0:2.2*g}}}
function makeItem(lv,r,o={}){{let G0=null;try{G0=g}catch(e){}if(G0&&(G0.ev||G0.fs)&&!o.j)lv=Math.min(lv,Math.max(S.hi||1,S.imx||1))}
  const it={id:S.id++,lv,r,up:0,af:[]};if(!o.j&&lv>(S.imx||0))S.imx=lv;
  if(o.j){const d=J[o.j];it.j=o.j;it.k=d.k;if(d.wt)it.wt=d.wt;it.el=d.el||0;it.r=4;if(d.sec)it.aw=muA()}
  else{it.k=o.k||pick(['w','w','h','b','f','c','c']);
    if(it.k==='w'){it.wt=o.wt||pick(WK);it.el=R()<.45?1+(R()*3|0):0}
    if(r===3&&lv>=121&&(o.t||R()<.4))it.t=1}
  const ks=AK.filter(k=>!(k==='el'&&it.k==='w'&&!it.el)).sort(()=>R()-.5);
  for(let i=0;i<RAR[it.r].af+(it.t?1:0);i++){const a=AF[ks[i]];it.af.push([ks[i],Math.round((a.a+R()*(a.b-a.a))*(it.r===4||it.t?1.5:1))])}
  return it}
const TT=()=>T.filter(t=>!t.ch||ch2());
const autoTal=()=>{const o=[...(ch2()?['t_g1','t_g2','t_g4','t_g3','t_x4']:[]),'t_atk','t_dash','t_hp','t_as','t_heal','t_crit','t_cd','t_brk','t_ms','t_luck','t_boss','t_ult','t_x2','t_x1','t_x3'];let k=0;while(tp()>0&&k++<900){let did=0;for(const q of o){const t=T.find(t=>t.l.some(n=>n.k===q)),i=t.l.findIndex(n=>n.k===q),u=t.l.reduce((a,n)=>a+(S.tal[n.k]||0),0);if((S.tal[q]||0)<t.l[i].m&&u>=[0,2,5,8,11][i]){S.tal[q]=(S.tal[q]||0)+1;did=1;break}}if(!did)for(let n=1;n<4&&!did;n++)for(const w of WAZA)if(S.waza[w.k]&&wl(w.k)<n){S.tal['w_'+w.k]=wl(w.k)+1;did=1;break}if(!did){let b=null,m=1e9;for(const[q,v]of OVR){const w=q.startsWith('w_'),b0=w?3:T.flatMap(t=>t.l).find(n=>n.k===q).m,x=S.tal[q]||0;if(x<b0||q.startsWith('t_g')&&!ch2())continue;const c=(x-b0)/v;if(c<m){m=c;b=q}}if(b){S.tal[b]++;did=1}}if(!did)break}save()};
const ready=k=>{const t0=tp(),e=k&&JSON.stringify(S.eq),v=k&&!(g&&g.state!=='x'&&!SIM)?kpS().s:0;best();autoTal();for(let i=0;i<9&&best();i++);if(k)kmFit();if(v&&kpS().s<v){S.eq=JSON.parse(e);save()}if(!NOSAVE&&!SIM&&t0>0&&tp()<t0)note(`特性も ${ko(t0-tp())}、自動で覚えた`)}; // k: 主の弱点の色に、そろえるところまでやる
const wr=k=>g&&g.te?0:S.tal['w_'+k]||0,wl=k=>Math.min(3,wr(k)),wf=k=>1+.1*Math.max(0,wr(k)-3),/* 居合と燕返しの威力・居合をためる秒。戦いと「師匠の稽古」（shinan.js）が同じ物を見る */iaX=()=>wl('iai')?4:3,bkX=()=>[2,2.6,3.2,3.2][wl('back')],iaT=()=>wl('iai')>1?.25:.5,wSum=()=>WAZA.reduce((a,w)=>a+wr(w.k),0),AWM=[1,1.5,2,3,4];
const OVR=[['t_g1',4],['t_g2',2],['t_g4',1],['t_atk',3],['t_hp',3],['w_dash',2],['t_dash',2],['t_boss',1],['t_cd',1],['t_luck',1],['w_back',1],['w_spin',1],['w_iai',1],['w_leap',1],['w_dodge',1],['t_brk',.5],['t_heal',.5],['t_ult',.5]];
const canAw=it=>!!(it&&it.j&&it.j!=='mumei')&&S.inv.some(x=>x!==it&&x.j===it.j);
// 超神器に重ねる: 覚醒なしの神器は1つぶん、超神器は5つぶん。5つたまるごとに一段重なる
const SPN=5,spPts=o=>o.aw>3?SPN*(1+(o.sp||0))+(o.px||0):1+(o.aw||0),supOf=j=>S.inv.filter(x=>x.j===j&&x.aw>3).sort((a,b)=>(b.sp||0)-(a.sp||0)||isEq(b)-isEq(a))[0];
const KZ=['','','二','三','四','五','六','七','八','九','十'],spn=n=>n?(KZ[n+1]||n+1)+'重':'';
// 無銘は、集めた超神器の種類で覚醒していく
const nJ=()=>JK.filter(k=>S.jdex[k]).length,nJ1=()=>J1.filter(k=>S.jdex[k]).length,nS=()=>JK.filter(k=>(S.sdex||{})[k]).length,c1n=()=>[0,1,2,3,4,5].filter(a=>(S.clear[a]||0)>=1).length,c2n=()=>[6,7,8,9,10,11].filter(a=>(S.clear[a]||0)>=1).length,MUT=[2,4,5,6],muA=()=>MUT.filter(x=>c2n()>=x).length,muNext=()=>{const n=c2n();for(const x of MUT)if(n<x)return x-n;return 0},muUp=()=>{const m=S.inv.find(i=>i.j==='mumei');if(m)m.aw=muA()},gotS=j=>{S.sdex=Object.assign({},S.sdex,{[j]:1});muUp()};
const hhRv=()=>(S.clear[11]||0)>=1;
const hhOpen=()=>(S.clear[11]||0)>=1||HH.some((_,i)=>(S.hh||{})[i]>0);
const shinOf=it=>it.aw>3?3:it.j?1+.25*Math.min(3,it.aw||0):it.t?1.5:0;
const rn=it=>it.aw>3?'超':it.r===4?'神':it.t?'天':RAR[it.r].n,rc=it=>it.aw>3?'#9ff6ff':it.t?'#ff9ad8':RAR[it.r].c;
const kNeed=()=>1.2e6*Math.pow(1.2,S.kw||0),xpP=()=>Math.min(100,S.xp/(S.lv>=MAXLV?kNeed():need(S.lv))*100);
// 奈落: 六つの地すべての危険度5を越えると、底なしになる
const ch2=()=>(S.clear[5]||0)>=5||!!S.c2||(S.jko||0)>=5,jd=(a,d)=>a>5?d+4:d,mxD=a=>(S.clear[a]||0)+1,dn=d=>'危険度'+d,omOn=(a,d)=>!!OMQ&&OMQ.a===a&&OMQ.dg===d,law=(a,d)=>omOn(a,d)?OMQ.law:d>5?LAW[(a+d)%4]:null;
let OMQ=null; // いま挑んでいる「今週の大物」（下の OMN のあたり）。{t:段, a:地, dg:危険度, w:弱点の色, law:掟, m:要のかたさ}
const weakOf=(a,d)=>omOn(a,d)?OMQ.w:d>5?(A[a].weak-1+d-5)%3+1:A[a].weak,tgt=()=>g?[g.area,g.dg]:omOn(S.area,S.dg)?[S.area,S.dg]:[S.area,clamp(S.dg,1,mxD(S.area))],WKM=1.5,SHIN=11,
 // 神への一撃が100%になる神格。試練から入った人（S.c2b）は、はじめの神ほど少なくてよい
 shN=()=>{if(!S.c2b)return SHIN;const G=gNow(),a=G&&typeof G.area==='number'?G.area:S.area,d=G&&G.dg||S.dg||1;return a<6?SHIN:Math.min(SHIN,[4,5,6,7,8.5,10][a-6]+1.5*(d-1))};
/* ===== 因縁: 主の大技（力くらべ）・負けたあとのリベンジ =====
   傷を受けるものは2つだけ（12/25に作り直し）：①赤い床の上にいた ②主の大技に押し負けた。ふれた・飛びかかられた・弾に当たった、では減らない。
   ・弾きは何回でも出せて、いつも同じ強さ。前の「息切れ」は、負けにほとんど関わらず、手ざわりを悪くしていただけなので、やめた
   ・大技：主の光とカイの光の押し合い。弾くたびに押す。1回に押す量は「押す力」だけで決まり、100% で主と同じ強さ
   ・因縁：負けた主を覚えておき、「あと何％・なぜ・次の手・いまなら押し勝てるか」を見せる */
const KMN=['大地砕き','氷牙の息吹','雷神太鼓','業火の大槌','黒月おとし','天喰い','大海嘯','千の風刃','命すいの根','骸の大手','千枚鏡','落日'];
const LAU=['小僧、鍛えなおして来い！','その震えた手で、わしを斬る気か','剣速、足リズ。出ナオセ','ぬるい！ その刃、溶かしてやろうか','わしを斬る前に、おのれを磨け','グルル……まだ、軽い','波に消えろ。また来るがよい','風より遅い。話にならぬ','おまえは、まだ苗木だ','骨のないやつめ','鏡を見よ。それが負けた顔だ','日は沈まぬ。沈むのは、お前だ'];
for(const m of MO){KMN[m.b]=m.km;LAU[m.b]=m.la}
const rvK=(a,d)=>omOn(a,d)?OMQ.mo?'mo'+OMQ.b+OMQ.t:'om'+OMQ.t:a*100+d,rvO=(a,d)=>(S.rvl||{})[rvK(a,d)];
// 因縁の力: 同じ主に負けるたび、押す力が1.5割ずつ上がる（6割まで）。運が悪い子が、ずっと止まらないように
function kmFit(){const [a,d]=tgt();if(g&&g.state!=='x'&&!SIM)return;const p00=calc().power*.45;const w=weakOf(a,d),pw=()=>{const s=calc();return kpw(s,a,d)*Math.pow(Math.max(1,s.power),.06)};let v=pw();
  for(let r=0;r<2;r++)for(const it of S.inv){if(isEq(it)||!(JEL[it.j]===w||it.k==='w'&&it.el===w))continue;if(it.k==='w'&&it.r<3)continue;const L=it.k==='w'?['w']:it.k==='c'?['c1','c2']:[it.k];if(it.aw>3&&S.eq.x!==undefined)L.push('x');let b=null;for(const q of L){const o=S.eq[q];if(MQ.hold(q)||q==='w'&&!it.j&&S.keepW&&eqItem('w')&&it.wt!==eqItem('w').wt)continue;S.eq[q]=it.id;const n=pw();if(n>v*1.02&&(!b||n>b.n)&&calc().power>=p00)b={n,q};S.eq[q]=o}if(b){S.eq[b.q]=it.id;v=b.n}}}
const rvG=(a,d)=>{const o=rvO(a,d);return 1+.15*Math.min(4,o?o.n:0)},rvM=(a,d)=>rvG(a,d)/(omOn(a,d)?OMQ.m:1); // rvG:くやしさ rvM:要への効き目（大物は、要のかたさで割る）
const kmHas=()=>{const e=g&&g.boss;return !!e&&!e.dead&&!g.first&&!g.pro&&!g.fs&&!g.ev&&!g.fin&&!(g.trial>0)};
// 大技: はじめは出てから KMT0 秒、そのあと KMT1 秒ごと、真の姿になったらすぐ
// 力くらべ: k.x が光のぶつかる所（0＝カイまで来た・1＝主まで押した）。主は毎秒 KMP 押し、カイは1回弾くと KMK/KMQ×押す力 だけ押す（1秒に数えるのは KMQ 回まで）
const KMT0=8,KMT1=9,KMV=.25,KMT2=.9,KMX=.2,KMP=.32,KMK=.555,KMQ=2.4,KMZ=.9,KMA2=.3; // KMV:押し勝つまで、主の体力はここで止まる KMX:押し勝った時に入る傷 KMZ:撃つたびに主の押しが弱る KMA2:奥義で押す量
const KMW=.95; // 要への、弱点の色の刃の効き目（ふだんの弱点1.5倍に掛ける）
const KMF=(a,d)=>(KMA[a]||.2)*KMD[Math.min(5,d)]*(window.__KF||1);
const KMA=[.3,.32,.45,.33,.8,.85],KMD=[1,1,.85,.75,.9,1.05];let KME=.72,KMG=1.25,KMU=400,KMB=1.3; /* KMB:戦いの中で、加護とレベルで伸びるぶん（出陣前の見込みに足す） */ // 要のかたさ（主の体力に対する割合）。地ごと・危険度ごと
function kmStart(e){const p=P(),w=weakOf(g.area,g.dg),ki=e.hs?g.ki||0:0;e.act=null;e.op=0;e.z=0;e.moe=0;g.wl=[];g.kiU=ki;e.frz=0;e.belly=0;e.sk=0;g.kmTm=g.t;g.zn=[];g.sh=[];g.kmN=(g.kmN||0)+1;g.tkn=tkL(w,S.eq);{const H=g.kiH||{up:{},n:0,x:0,xt:-99};/* この力くらべの始まり：何度目か・炎の数・そのわけ（前から後まで、実際にあった事だけ） */g.kmI={n:g.kmN,ki,can:e.hs?HB.kiCan():0,got:H.n,lost:H.x,ago:g.t-H.xt,pv:g.kmI?g.kmI.ki:null,up:H.up,pn:e.hs?0:g.pn||0,km:kami()&&!e.hs?1:0};g.kiH=null;if(ki&&!SIM)g.kiF=Array.from({length:ki},(_,i)=>({t:0,dl:.25+i*.13,d:.72+i*.13,i,go:1,x:e.x,y:e.y}))}
  const X=clamp((e.x+p.x)/2,VW/2,WW-VW/2),Y=clamp((e.y+p.y)/2,VH/2-90,WH-VH/2+60);p.dash=p.leap=p.kb=null;p.z=0;
  e.km={t:0,x:e.hs?.4+[0,.14,.29,.46][ki]:.5,ki,q:1,n:0,w,r:kmGuess(g.st,g.area,g.dg)*(g.kd?(KQ.ov||1)*(1+.12*Math.min(8,S.kdl||0)):g.te?g.teK||1:rvM(g.area,g.dg))*[1,1.15,1.45,2][ki]*(e.hs?1:PNM[Math.min(3,g.pn||0)])*(e.hs&&g.st.pw.shura?1.15+.7*(1-p.hp/g.st.HP):1)*(e.hs&&g.st.pw.guts?1.3:1),f:Math.pow(KMZ,g.kmL||0),X,Y0:Y-120,Y1:Y+190,run:B[e.bi].run};
  sfx('warn');sfx('brk');g.shake=Math.max(g.shake,12);{const pn=e.hs?0:g.pn||0;g.ki=g.pn=0;call('はじきまくれ！',ki||pn?'#ffe45e':'#fff',1.4,ki?`炎${ki}つ　優勢！`:pn?'腹を貫いて、主が弱った！':'',.95)}if(!SIM){$('#say').hidden=$('#coach').hidden=true;document.body.dataset.km=1}}
function kmTick(dt){const e=g.boss;if(g.kei||!kmHas()||e.born>0||g.state!=='play')return;
  if(!e.km){if(HB.stg()||g.hanT-2.6>g.t)return;/* 半歩の一太刀の「一閃」を見せてから、力くらべへ *//* 神々との力くらべは、主が技を2つ見せてから（力くらべ→崩れ→力くらべ、だけのくり返しにしない） */if(kami()&&!e.hs&&(e.sk||0)<2&&!kmFl(e)&&g.t-(g.kmTm||0)<26){if(e.kmT!==undefined&&e.kmT<1.2)return;if(e.kmT===undefined&&g.t<26)e.kmT=KMT0}if(kmFl(e)&&!(e.hs&&HB.hold(e))){e.brk=0;e.op=0;e.kmT=Math.min(e.kmT===undefined?KMT0:e.kmT,Math.max(0,KMT2-(g.t-(g.kmLt||-9))))}e.kmT=(e.kmT===undefined?e.hs?38:KMT0:e.kmT)-dt*(e.brk>0?.5:1);if(e.kmT<=0&&!(e.brk>0)&&!(e.op>0)&&!(e.hs&&HB.hold(e)))kmStart(e);return}
  const k=e.km,p=P(),z=Math.min(1,dt*11);k.t+=dt;e.frz=0;e.slow=0;p.inv=Math.max(p.inv,.3);p.x+=(k.X-p.x)*z;p.y+=(k.Y1-p.y)*z;k.vx=(k.vx==null?.5:k.vx)+(k.x-(k.vx==null?.5:k.vx))*Math.min(1,dt*14);
  e.x+=(k.X-e.x)*z;e.y+=((k.run?k.Y1-120+(k.Y0-k.Y1+120)*k.vx:k.Y0)-e.y)*z;p.face=1;p.ang=-Math.PI/2;
  k.q=Math.min(1.5,k.q+dt*KMQ);if(k.t>.45)k.x-=KMP*k.f*(1-.13*(k.ki||0))*(1+.3*Math.max(0,k.t-5))*dt;if(k.x>=1)kmBreak(e);else if(k.x<=0)kmFire(e)}
// 弾いた：1回ぶん押す。向きは、どちらでもよい
function kmPush(v){const e=g.boss,k=e.km,p=P(),u=v?1:Math.min(1,k.q);if(!v)k.q-=u;k.n++;k.x+=v||KMK/KMQ*k.r*u;k.hit=.16;p.sw=1;p.dt0=g.t;if(SIM)return;sfx('cut',Math.min(5,k.n%6));g.shake=Math.max(g.shake,v?20:5);const y=kmY(k);g.fx.push({k:'ring',x:k.X,y,t:0,d:.25,c:'#fff',z:v?230:90});parts(k.X,y,EL[k.w].c,v?30:7,360,6)}
/* 力 r・主の押し f・1秒に rt 回で、押し返せるか（六柱のほかの主。kmStart・kmTick と同じ式）。六柱は、炎があるので KR.kmIf
    「もっと速く弾けば勝てた」「あと◯回で押し返せた」と言ってよいのは、これが true の時だけ。
    kmSim：ぶつかってから lag 秒おくれて弾き始め、1秒に rt 回弾いた時に、押し返せるか（k.q のたまり方まで、kmPush・kmTick と同じ）。人はすぐには弾けないので、すすめる時は KML おくれるものとして計算する */
const KML=.45,kmSim=(x,r,f,ki,rt,lag)=>{let q=1,n=lag;for(let t=0;t<14;t+=1/60){q=Math.min(1.5,q+KMQ/60);if(t>=n){const u=Math.min(1,q);q-=u;x+=KMK/KMQ*r*u;n+=1/rt}if(t>.45)x-=KMP*f*(1-.13*ki)*(1+.3*Math.max(0,t-5))/60;if(x>=1)return true;if(x<=0)return false}return false};
const kmWin=(r,f=1,rt=4,lag=KML)=>kmSim(.5,r,f,0,rt,lag);
const KMTH=(()=>{for(let r=.4;r<1;r+=.01)if(kmWin(r))return r;return 1})(); // これより上なら、速く弾けば勝てる
// 押す力が足りなかった時の、いちばん効く足し方（1つだけ）
const kmLack=(a,d,eq)=>{const w=weakOf(a,d);return!tkL(w,eq).length?`「${EL[w].n}」の神器があると、強く押せる`:calc().elm!==w?`「${EL[w].n}」の刃なら、もっと強く押せる`:a>5&&calc().gm<1?'神格が上がると、押す力も上がる':'装備を強くすると、強く押せる'};
/* 神々：腹を貫いた数ごとの、押す力の倍率と、「あと何回貫けば、押し返せるか」（0＝貫いても届かない） */
const PNM=[1,1.3,1.6,1.9],kmPn=(r,n=0,f=1)=>{const b=r/PNM[Math.min(3,n)];for(let m=n+1;m<4;m++)if(kmWin(b*PNM[m],f))return m-n;return 0};
const kmSub=(r,v,f)=>kmWin(r,f)&&v<2.3?'もっと速くはじこう':'カイ '+Math.floor((r||0)*100)+'　＜　主 100';
const kmOff=()=>{delete document.body.dataset.km};
const kmY=k=>k.Y1-52+(k.Y0+30-k.Y1+52)*clamp(k.vx==null?.5:k.vx,0,1);
// 体力が残り KMV に着いて、まだ1度も押し勝っていない：もう傷は入らないので、待たせずに次の力くらべへ
const kmFl=e=>!g.kmW&&!e.km&&e.hp<=e.max*kmV(e)+1&&(!e.hs?!kami()||!g.kmL||(g.pn||0)>1||g.t-(g.kmLt||0)>14:!g.kmL||(g.ki||0)>1||g.t-(g.kmLt||0)>7);
// 押し負けるたびに、止まる所が下がる（六柱：残り25%→12%→5%）。止まる所に着いたら、次の力くらべ（押し負けてから7秒は待つ。炎が2つともれば、すぐ）。負けても前へ進み、炎をともす間がある。前は1秒後にまた始まり、25%の所で3回つづけて押し負けて終わっていた
const kmV=e=>e.hs?[KMV,.12,.05][Math.min(2,g.kmL||0)]:KMV;
// 第二章と危険度6から先: 神器の技が重なると傷が桁ちがいになり、敵の体力も1段で11倍になる。そのままだと「一瞬」か「絶対に無理」しかないので、
// 攻撃力の差は縮めて効かせ（11倍強くて1.4倍）、弱点の色の刃と神器でいちばん伸びるようにする
// 神の庭の入り口（7-1・8-1）は、神格がまだ低いのでやわらかくする
const kmE=(st,a,d)=>KME*Math.pow(st.ATK/eHP0(stLv(a,d)),.15)*(a>5?Math.sqrt(clamp(st.gm,.16,1)):1)*(d<2?a===6?1.95:a===7?1.3:1:1);
// 力くらべの絵：主の赤い光と、カイの光。ぶつかる所が、そのまま勝ち負け。数は「主 100」と「カイの押す力」
function kmDraw(e){const k=e.km,x=k.X,y=kmY(k),yb=k.Y0+20,yk=k.Y1-46,c=g.tkn.length||g.st.elm===k.w?EL[k.w].c:'#ffd85a',on=clamp(k.t/.35,0,1);if(k.hit>0)k.hit-=1/60;
  // 光の帯：出どころは細く、ぶつかる所で太い。中を白いすじが流れる
  const beam=(a,b,col,w,sp)=>{const n=8,P=(m,q)=>{const e=(.45+.55*q)*w*m*on+Math.sin(g.t*38+q*9)*2.2;return Math.max(1,e)};for(const [m,cc,al] of [[1.9,col,.25],[1,col,.95],[.34,'#fff',.85]]){cx.globalAlpha=al*on;cx.fillStyle=cc;cx.beginPath();for(let i=0;i<=n;i++)cx.lineTo(x-P(m,i/n),a+(b-a)*i/n);for(let i=n;i>=0;i--)cx.lineTo(x+P(m,i/n),a+(b-a)*i/n);cx.closePath();cx.fill()}
    cx.globalAlpha=.8*on;cx.strokeStyle='#fff';cx.lineWidth=3;for(let i=0;i<5;i++){const q=(g.t*sp+i*.21)%1,X=x+Math.sin(i*2.4)*w*.62*(.45+.55*q),y1=a+(b-a)*q;cx.beginPath();cx.moveTo(X,y1);cx.lineTo(X,y1+(b-a)*.09);cx.stroke()}};
  cx.save();cx.fillStyle='#0a0010';cx.globalAlpha=.5*on;cx.fillRect(g.cam.x-VW,g.cam.y-VH,VW*2,VH*2);if(!k.run)beam(yb,y,'#e8102c',30+22*(1-k.vx),2.6);beam(yk,y,c,24+28*k.vx,3.4);cx.globalCompositeOperation='lighter';
  const z=(k.hit>0?118:78)+Math.sin(g.t*40)*6;cx.globalAlpha=on;cx.drawImage(glow(c),x-z,y-z,z*2,z*2);cx.globalAlpha=on*(k.hit>0?1:.8);cx.drawImage(glow('#ffffff'),x-z*.62,y-z*.62,z*1.24,z*1.24);
  cx.strokeStyle='#fff';cx.lineWidth=3;cx.globalAlpha=.9*on;for(let i=0;i<9;i++){const a=i*.7+Math.floor(g.t*18)*1.9,l=34+((i*53+Math.floor(g.t*18)*31)%46);cx.beginPath();cx.moveTo(x+Math.cos(a)*24,y+Math.sin(a)*16);cx.lineTo(x+Math.cos(a)*l*1.5,y+Math.sin(a)*l);cx.stroke()}
  cx.globalCompositeOperation='source-over';cx.restore()}
function kmNum(e){const k=e.km,on=clamp((k.t-.1)/.25,0,1);if(on<=0)return;const T=(t,x,y,f,c)=>{cx.font=`900 ${f}px "Reggae One","Zen Kaku Gothic New","Hiragino Sans",sans-serif`;cx.lineWidth=8;cx.strokeStyle='#14060f';cx.strokeText(t,x,y);cx.fillStyle=c;cx.fillText(t,x,y)},R=Math.floor(k.r*100),s=1+.8*(1-on);
  cx.save();cx.globalAlpha=on;cx.lineJoin='round';cx.textAlign='left';const x=k.X+48;T('主',x,k.Y0+88,17,'#ffb0a8');T('100',x+22,k.Y0+90,30*s,'#ff5a4a');T('カイ',x,k.Y1-62,15,'#fff');T(''+R,x+34,k.Y1-60,(R>=100?40:32)*s,R>=100?'#ffe45e':R>=80?'#ffc83a':'#cfd6e6');
  // なぜ押せるのか：炎（隙と見切りでともす）・弱点の色の刃・効く神器。ついていないものは、うすく見せる
  if(e.hs){const X=k.X-188,Y=k.Y1-78,R3=[['炎',k.ki||0,'#ffb03a'],['弱点の刃',g.st.elm===k.w?1:0,EL[k.w].c],['効く神器',g.tkn.length?1:0,'#ffe45e']];R3.forEach(([n,v,c],i)=>{const y=Y+i*31,q=clamp((k.t-.15-i*.12)/.18,0,1);if(q<=0)return;cx.globalAlpha=on*(v?1:.62)*q;cx.fillStyle=v?'#2a1604ee':'#0b0611cc';cx.strokeStyle=v?c:'#6b6378';cx.lineWidth=2;cx.beginPath();cx.roundRect(X-(1-q)*20,y,112,27,8);cx.fill();cx.stroke();cx.textAlign='left';cx.font='900 14px "Zen Kaku Gothic New","Hiragino Sans",sans-serif';cx.lineWidth=0;cx.fillStyle=v?c:'#a79db5';if(i===0){cx.fillText('炎',X+9,y+19);for(let f=0;f<3;f++){const fx=X+42+f*22,fy=y+14;cx.beginPath();cx.moveTo(fx,fy-10);cx.quadraticCurveTo(fx+9,fy,fx+5,fy+6);cx.quadraticCurveTo(fx,fy+11,fx-5,fy+6);cx.quadraticCurveTo(fx-9,fy,fx,fy-10);cx.fillStyle=f<v?'#ff8a2a':'#3a3346';cx.fill();if(f<v){cx.fillStyle='#ffe45e';cx.beginPath();cx.arc(fx,fy+4,3,0,TAU);cx.fill()}}}else{cx.fillText(n,X+9,y+19);if(i===2&&v){const im=IM[iicon(JI.on(g.tkn[0])).slice(4,-5)];if(im&&im.ok)cx.drawImage(im,X+78,y-3,32,32*im.height/im.width)}else{cx.textAlign='right';cx.fillText(v?'○':'―',X+104,y+19)}}})}
  else if(g.tkn.length){const im=IM[iicon(JI.on(g.tkn[0])).slice(4,-5)];if(im&&im.ok)cx.drawImage(im,x-4,k.Y1-48,34,34*im.height/im.width);T('が効く',x+32,k.Y1-26,14,EL[k.w].c)}cx.restore()}
const kmUp=()=>{const e=g&&g.boss;return !!(e&&!e.dead&&e.km)}; // 力くらべの間。弾きは、ぜんぶ押す力になる
function kmNote(k){S.tkm=(+S.tkm||0)+1;const R=rvM(g.area,g.dg);g.kmB=k.r;g.kmP=kpw(g.st,g.area,g.dg)*R;g.kmR=k.n/Math.max(.6,k.t)}/* kmB: 押す力 kmR: 1秒に弾いた数 */
function kmBreak(e){const k=e.km,p=P(),st=g.st,rv=rvO(g.area,g.dg);kmNote(k);e.km=null;kmOff();e.kmT=e.hs?32:KMT1;e.br=0;e.act=null;e.ar=0;if(e.hs){if(e.bi===4||e.p2&&(e.bi===5||g.dg>=5))e.arT=12;if(e.bi===1){e.ic=0;e.icT=11}}g.kmW=(g.kmW||0)+1;g.kiW=Math.max(g.kiW||0,k.ki||0);
  addBreak(e,1e6);e.brk=4.6;const tk=(g.tkn||[])[0];g.call=null;call(rv&&!rv.w&&!g.kmC?'リベンジ成功！':'押し勝った！','#ffd85a',1.7,tk?JI.fn(JI.on(tk))+'が効いた':k.ki>1?'ともした炎が、効いた':'いまだ、斬りまくれ');g.kmC=1;
  g.flash=.75;g.shake=26;g.stop=.2;g.slow=.55;sfx('brk');sfx('boom');sfx('lv');parts(e.x,e.y,'#fff',40,520,10);parts(e.x,e.y,B[e.bi].col,40,460,9);for(let i=0;i<3;i++)g.fx.push({k:'ring',x:e.x,y:e.y,t:-.07*i,d:.6,c:i?'#ffd85a':'#fff',z:200+i*90});
  p.ult=Math.min(100,p.ult+25);p.inv=Math.max(p.inv,.5);if(!g.pf){g.pf=1;g.frag++;num(e.x,e.y-110,'欠片 +1','#ffd85a',1.4)}
  const d=Math.min(e.max*KMX,Math.max(0,e.hp-1));e.hp-=d;num(e.x,e.y-e.r-30,fe(d),'#ffd85a',1.9)}
function kmFire(e){const k=e.km,p=P(),st=g.st,b=B[e.bi];kmNote(k);e.km=null;kmOff();e.kmT=e.hs?14:kami()?13:KMT1;g.kmLt=g.t;g.kmL=(g.kmL||0)+1;
  const d=st.HP*Math.min(p.hp>=st.HP*.98?.8:2,clamp(eDM(g.lv)*KMH/(1+st.def/(14*G(g.lv)+20))/st.HP,.34,.46)*(e.hs?1:Math.pow(1.15,g.kmL-1)));
  g.flash=.6;g.shake=30;g.stop=.12;g.zn=[];sfx('boom');sfx('brk');g.fx.push({k:'boom',x:p.x,y:p.y,t:0,d:.6,c:b.col,z:420});g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.7,c:b.col,z:520});
  g.kiL=k.ki||0;g.kmF=Object.assign({},g.kmI,{r:k.r,rt:g.kmR,fk:k.n,f:k.f,sh:e.hs&&g.st.pw.shura});call('押し負けた！','#ff5a4a',1.6,e.hs&&(k.ki||0)<2&&g.kmI&&g.kmI.can?KR.kmW(g.kmF,1):kmSub(k.r,g.kmR,k.f),.3);p.inv=0;hurtP(d,e.x,e.y,'km',1,e);e.cd=1.1}
// 傷のわけ: 負けた画面で「なぜ」を出す
const TIPS={slow:'押し合いでは、<b>とにかく速くはじく</b>',km:'弱点の色の<b>神器</b>を着けると、押す力が約2倍',zone:'<b>赤い所</b>が出たら、はじいて外へ',moe:'主が燃えたら、<b>離れて待つ</b>'},TIPC={slow:'押し合いでは、とにかく速くはじく',zone:'赤い所が出たら、はじいて外へ',moe:'主が燃えたら、離れて待つ'};
const WHY={km:'主の大技に、押し負けた',zone:'赤い所の上にいた',moe:'燃えている主に、さわった'};
function whyAdd(w,d){g.why=g.why||{};g.why[w]=(g.why[w]||0)+d}
const whyTop=r=>{const L=Object.entries(r&&r.why||{}).sort((a,b)=>b[1]-a[1]);return L[0]?L[0][0]:'zone'};
// 要を割る力（着替え・鍛えで、どれだけ伸びるかを見せるための目安。前の戦いの結果と比で見る）
let KST=0; // 0でなければ、色の神器と刃の効き目を、この「ふつうの子」の値に置きかえて見つもる（大物の硬さを決める時だけ）
function kpw(st,a,d,eq=S.eq){const w=weakOf(a,d),T=KST||tkX(w,eq),m=!KST&&st.elm===w;if(kmKami(a,d))return kmE(st,a,d)*T*(m?1.5:1);const nj=Object.values(eq).filter(id=>{const i=S.inv.find(q=>q.id===id);return i&&i.j}).length;
  return st.ATK*(1+Math.min(100,st.crit)/100*(.5+st.cd/100))*(.5+.5*st.AS)*(1+st.dash/200)*T*(m?WKM*KMW*(1+st.el/100):1)*(1+st.boss/200)*(1+.07*nj)*(a>5?Math.max(.05,st.gm):1)}
const kmBase=(a,d)=>KMU/(eHP0(stLv(a,d))*(stLv(a,d)<3?75:BHP(a,d))*KMF(a,d)),kmGuess=(st,a,d)=>kmKami(a,d)?kpw(st,a,d)*KMG:kmHs(a,d)?kmSoft(kpw(st,a,d)*kmBase(a,d)*KMB,a,d):kpw(st,a,d)*kmBase(a,d)*KMB,kmKami=(a,d)=>a>5||d>5;
// 第一章の六柱（危険度5まで）：いつもの育ち方で KMR0 くらい。弱点の色の神器で約1.8倍
const KMR0=[.8,.62,.72,.66,.7,.66],KMR1=[2.2,3,1.9,3.4,3.4,2.9],KMRP=.55,KMRD=[1,1,1.12,1.22,1.36,1.5],kmHs=(a,d)=>typeof a==='number'&&a<6&&d<6&&!omOn(a,d),kmSoft=(r,a,d)=>KMR0[a]*KMRD[d]*Math.pow(r/KMR1[a],KMRP);
const KMH=7,BHP=(a,d)=>260*(1.25+.06*a+.12*(d-1))*(a===6&&d<2?.76:1)/* 神の庭の、最初の一戦：物語の続きを、待たせない */*(window.__BH||1); // 主の体力（決め技が2回は来る長さにする。12/25に215→260：傷が入らない待ち時間をなくしたぶん、ほんとうに斬る時間へまわした）
// いまの強さの「押す力」（1で主と同じ）
const kmNow=(a=S.area,d=S.dg)=>kmGuess(calc(),a,d)*rvM(a,d);
// ためしに f をして、見込みがどう変わるかを見て、もとにもどす
function kmTry(a,d,f){const G0=g,L0=LOAN,q=[S.area,S.dg],e=JSON.stringify(S.eq),t=JSON.stringify(S.tal),s=S.steel,u=S.inv.map(i=>i.up),N=NOSAVE;NOSAVE=true;g=null;LOAN=null;/* 戦いの途中（神器を手に入れた時）でも、いまの敵でなく a,d を相手に計る */try{S.area=a;S.dg=d;f();return kmNow(a,d)}finally{g=G0;LOAN=L0;[S.area,S.dg]=q;S.eq=JSON.parse(e);S.tal=JSON.parse(t);S.steel=s;S.inv.forEach((i,k)=>{i.up=u[k]});NOSAVE=N}}
// 持っている鋼で、装備をまとめて鍛える（安い順）
function forgeAll(){let n=0;for(let k=0;k<400;k++){let c=null;for(const s of['w','x','b','h','f','c1','c2']){const it=eqItem(s);if(!it)continue;const q=upCost(it)*(s==='w'?.6:1);if(!c||q<c.q)c={it,q}}if(!c||S.steel<upCost(c.it))break;S.steel-=upCost(c.it);c.it.up=(c.it.up||0)+1;n++}if(n)save();return n}
const kmRv=()=>g&&rvOk(g)&&rvO(g.area,g.dg);
const rvOk=r=>!r.kd&&!r.ev&&!r.fs&&!r.pro&&!r.first&&!r.tryo&&!r.esc;
// 第二章と危険度6から先のリベンジに、もう行けるか：押す力が100以上か、60以上で前に負けた時より15%は強い
const rvRdy=()=>{const v=kmTry(...S.rv,()=>ready(1)),o=rvO(...S.rv);return v>=1||v>=.6&&v>=(o.pr||0)*1.15};
function rvLose(r){const k=rvK(r.area,r.dg),o=Object.assign({n:0},(S.rvl||{})[k]),e=r.boss&&!r.boss.dead?r.boss:null;o.n++;o.w=0;o.c=whyTop(r);if(KR.on(r.area,r.dg)&&!r.om){const W=KR.why(r);o.s=W.n?W.n.replace(/^つぎは　/,''):W.s}{const m=KR.top(r);if(m&&e){o.mv=m[0];o.mvn=m[1].n}}const lf=e?Math.max(1,Math.ceil(e.hp/e.max*100)):100;o.best=Math.min(o.best||100,lf);o.left=lf;if(r.kmB!=null){o.pr=r.kmB;o.p=r.kmP}S.rvl=Object.assign({},S.rvl,{[k]:o});if(!r.om)YK.lose(r);return o}
function rvWin(r){const k=rvK(r.area,r.dg),o=(S.rvl||{})[k];if(!r.om)YK.win(r.area,r.dg);if(!o||o.w)return null;o.w=1;const q=Object.assign({},o);S.rvl=Object.assign({},S.rvl);delete S.rvl[k];return q}
// 主を倒したその時に、「負けたまま」の印を消す（結果の画面まで待つと、その前に閉じた時、倒した主がリベンジの相手に残る）
function rvGot(r){if(!SIM&&r.rvW===undefined&&rvOk(r))r.rvW=rvWin(r)}
// 弱点の色の神器で、次に取りに行くのがいちばん近いもの
const rvSure=j=>!!j&&!!JEL[j]&&!hvJ(j)&&!Object.keys(JEL).some(k=>JEL[k]===JEL[j]&&hvJ(k)&&!J[k].mo)&&B.findIndex(b=>b.j===j)>=0; // その色の神器をまだ1つも持っていない
const rvCol=(j,a0)=>rvSure(j)&&(!!S.rv&&!!rvO(...S.rv)&&!KR.on(...S.rv)&&S.rv[0]!==a0&&JEL[j]===weakOf(...S.rv)||omLost()>=0&&JEL[j]===S.om.el), // 負けた主の弱点の色で、その色のはじめの1本なら、主を倒せば必ず手に入る
 rvDrop=(j,a0)=>where(j).boss&&KR.sure(j)||rvCol(j,a0); // 画面用：次に倒せば必ず出るか（倒した時の判定は KR.plan だけ）
function rvHunt(a,d){const w=weakOf(a,d),L=Object.keys(JEL).filter(j=>JEL[j]===w&&J[j]&&(!J[j].ch||ch2())&&!J[j].ev&&!J[j].mo&&!hvJ(j)).map(j=>{const q=where(j);if(!unlocked(q.a)||q.boss&&!S.clear[q.a])return null;const fr=S.frag[j]||0,sure=q.boss&&q.a!==a&&rvSure(j);const dg=KR.dg(q.a,1);return{j,q,fr,dg,sure,v:(q.boss?fr/FRAG:Math.min(1,(S.pity[q.id]||0)/PITY)*.8)+(wkX(j)>1?.3:0)+(q.boss?.1:0)+(sure?9-q.a*.1:0)+(q.boss&&fr>=FRAG?20:0)}}).filter(Boolean).sort((x,y)=>y.v-x.v);return L[0]||null}
// その神器があったら、押す力がどこまで伸びるか
function kmWith(a,d,j){const id=S.id,it=makeItem(Math.max(1,S.lv),4,{j});S.inv.push(it);try{return MQ.free(()=>kmTry(a,d,()=>ready(1)))}finally{S.inv=S.inv.filter(x=>x!==it);S.id=id}}
// 神器を手に入れたとき: 負けた主に効くなら、そう言う
function rvJ(it){if(!S.rv||!rvO(...S.rv))return'';const [a,d]=S.rv;if(KR.on(a,d))return KR.L(a).includes(it.j)?`<p class="rvj"><img src="art/b${a}.webp" alt=""><span><b>${B[a].n}</b>に、よく効く！<small>${jw(EKI[it.j].t)}</small></span></p>`:'';const w=JEL[it.j]===weakOf(a,d),v0=MQ.free(()=>kmTry(a,d,()=>ready0(it))),v=MQ.free(()=>kmTry(a,d,()=>ready(1)));if(!w&&v<=v0*1.05)return'';const f=x=>x>=1?'止められる':Math.floor(x*100)+'%';return`<p class="rvj"><img src="art/b${a}.webp" alt=""><span>${w?`<b>${B[a].n}</b>の弱点「${EL[weakOf(a,d)].n}」だ！`:`<b>${B[a].n}</b>に届く！`}<small>${v0>=1?'<em>もっと楽に勝てる</em>':`押す力　${f(v0)} → <em>${f(v)}</em>`}</small></span></p>`}
function ready0(it){const I=S.inv;S.inv=I.filter(x=>x!==it);try{ready(1)}finally{S.inv=I}}
// 今週の色
const wkD=KY.left;
function wkPop(){const w=elWk(),mm=moHas()&&JEL[moCur().j]===w&&moCur(),L=Object.keys(JEL).filter(j=>JEL[j]===w&&J[j]&&!J[j].ev&&!J[j].mo&&(!J[j].ch||ch2())&&unlocked(where(j).a));const o=pop(`<h2 class="ph">今週の狩り</h2><p class="lead"><b style="color:${EL[w].c}">「${EL[w].n}」の神器</b>が、出やすさも欠片も2倍　あと${wkD()}日<br>弱点が「${EL[w].n}」の主に、よく効く</p><div class="wkl">${L.map(j=>{const q=where(j);return`<button data-wj="${j}"><img src="${iicon({j})}" class="${S.jdex[j]?'':'dm'}" alt=""><span><b>${J[j].n}</b><small>${A[q.a].n}の ${q.n}${q.boss?`　欠片 ${S.frag[j]||0}/${FRAG}`:''}</small></span><em>${q.boss&&(S.frag[j]||0)>=FRAG?'欠片が、そろった':`${hvJ(j)?'持っている<br>':''}${dn(KR.dg(q.a))}`}</em></button>`}).join('')}${mm?`<button data-wm="1"><img src="${iicon({j:mm.j})}" class="${S.jdex[mm.j]?'':'dm'}" alt=""><span><b>${J[mm.j].n}</b><small>今月の主　${B[mm.b].n}</small></span><em>${hvJ(mm.j)?'持っている':'挑みに行く'}</em></button>`:''}</div>`);if(mm)o.querySelector('[data-wm]').onclick=()=>{sfx('ui');home();moPop()};
  o.querySelectorAll('[data-wj]').forEach(e=>e.onclick=()=>{sfx('ui');const j=e.dataset.wj,q=where(j);if(q.boss&&(S.frag[j]||0)>=FRAG)return jPop(j);S.aim=j;[S.area,S.dg]=[q.a,KR.dg(q.a)];save();o.hidden=true;home()})}
function rvGo(a,d){RB.go(a,d)}
/* ===== 今週の大物（12/24）=====
   週に1体。弱点は「今週の狩り」と同じ色（その色の神器は今週2倍出る）なので、狩って・着替えて・大物に勝つ、が1週間で完結する。
   むずかしさは、その週にはじめて見た時の強さに合わせて決めて、週の間は動かない（週の中で強くなれば、そのぶん楽になる）。
   並＝福玉、上＝神器1つ必ず（まだ無い物から）、極＝太刀筋（斬り跡の見た目。強さは変わらない）。日付で決まるので、足さなくても終わらない */
let OMK=0; // omGo から start した印（ほかの出陣では OMQ を消す）
const OMN=['並','上','極'],OMV=[1.35,.95,.6],OML=[5,2,0],OGY=[60,120,150],OPG=30,OPM=10,OPX=1.05; // OMV:はじめて見た時に、要を砕ける見込み OML:越えた中でいちばん上の敵より、いくつ下のレベルか
// 極のあとは「極＋1、＋2…」：1つ越えるごとに主が OPX 倍強く、掟も変わる。週の終わりまで、どこまで行けるか（福玉は OPM つ目まで）
const omNm=(t,x)=>t<3?OMN[t]:`極＋${x}`,omAll=()=>!JK.some(j=>(!J[j].ch||ch2())&&!S.jdex[j]),omOp=(o,t)=>t===0||t<3&&(o.c[t-1]||omAll())||t===3&&!!o.c[2];
const omCl=()=>A.map((_,i)=>i).filter(i=>(S.clear[i]||0)>0),omHas=()=>(S.clear[1]||0)>0,omLv=()=>Math.max(...omCl().map(i=>A[i].lv+(S.clear[i]-1)*24));
function omSt(){if(!omHas())return null;const w=KY.wk();if(S.om&&S.om.w===w)return S.om;
  const a=KY.omA(w,omCl()),lv=omLv(),dg=Math.max(1,Math.floor((lv-A[a].lv)/24)+1),o={w,a,dg,lv,el:KY.elOf(w),lw:KY.omLw(w),m:[1,1,1],c:[0,0,0]};
  if(S.rvl){S.rvl=Object.assign({},S.rvl);for(let t=0;t<4;t++)delete S.rvl['om'+t]}
  const z=OMQ;try{o.m=OMV.map((q,t)=>{OMQ=omQ(o,t);KST=0;const v=MQ.free(()=>kmTry(a,dg,()=>ready(1))),n=MQ.free(()=>kmTry(a,dg,()=>{ready(1);KST=omT(lv)}));KST=0;return Math.max(1e-6,t?n/q:Math.min(n,v)/q)})}finally{OMQ=z;KST=0}S.om=o;save();return o}
// 「ふつうの子」が、そのレベルで弱点の色をどれだけそろえているか（神器の数の倍率×刃の色）。これより多くそろえた子ほど、大物が楽になる
const OMT=[[33,1.6],[72,1.8],[105,2.3],[610,3]],omT=lv=>{let a=OMT[0];for(const b of OMT){if(lv<=b[0])return b===a?a[1]:a[1]+(b[1]-a[1])*(lv-a[0])/(b[0]-a[0]);a=b}return a[1]};
const omTt=q=>q.mo?`今月の主「${MON[q.t]}の段」`:'今週の大物「'+omNm(q.t,q.x)+'」';
const omQ=(o,t)=>{const x=t===3?(o.x||0)+1:0;return{t,x,wk:o.w,a:o.a,dg:o.dg,lv:Math.max(1,o.lv-(OML[t]||0)),w:o.el,law:t>1?LAW[(o.lw+x)%4]:null,m:t===3?o.m[2]*OPX**x:o.m[t]}};
const omIn=(o,t,f)=>{const z=OMQ;OMQ=omQ(o,t);try{return f()}finally{OMQ=z}},omV=(o,t,f)=>omIn(o,t,()=>kmTry(o.a,o.dg,f||MQ.fit));
// 着替えは残して、行き先だけもどす
const kmQ=(a,d,f)=>{const q=[S.area,S.dg];S.area=a;S.dg=d;try{f()}finally{[S.area,S.dg]=q}};
function omGo(t){const o=omSt();if(!o||!omOp(o,t)){home();return}OMQ=omQ(o,t);omKit(o.a,o.dg);OMK=1;start(o.a,o.dg)}
function omKit(a,d){kmQ(a,d,()=>SR.tal());save()} // 残りの特性だけ覚える。装備は、いまのまま（替えたい時は、画面の「装備を整える」）
const omNext=o=>{if(omAll()&&!o.c[2])return 2;const t=o.c.findIndex(x=>!x);return t<0?3:t}; // つぎに挑む段（極まで越えたら 3＝極＋）
// 負けたままの段が、いまの強さなら越えられそうか
const omLost=()=>{const o=S.om;if(!o||o.w!==KY.wk())return -1;for(const t of [3,2,1,0]){const r=(S.rvl||{})['om'+t];if(r&&!r.w&&omOp(o,t)&&!o.c[t])return t}return -1},omRdy=()=>{const t=omLost();return t>=0&&omV(S.om,t)>=1?t:-1};
// 「上」のごほうび：まだ無い神器を1つ（今週の色から）。全部あれば、重ねる用に今週の色
function omJ(el){const P=JK.filter(j=>!J[j].ch||ch2()),o=P.filter(j=>unlocked(where(j).a)),q=[o.filter(j=>JEL[j]===el&&!S.jdex[j]),o.filter(j=>!S.jdex[j]),P.filter(j=>!S.jdex[j]),P.filter(j=>JEL[j]===el),P].find(l=>l.length);return pick(q)}
function omWin(e){const q=g.om,o=S.om&&S.om.w===q.wk?S.om:null,G=g.omG={t:q.t,x:q.x,nw:!!o&&(q.t===3?q.x===(o.x||0)+1:!o.c[q.t]),gy:0},L=[];let it=null;
  if(G.nw){S.omN=(S.omN||0)+1;
    if(q.t===3){o.x=q.x;G.best=q.x>(S.omB||0);if(G.best)S.omB=q.x;if(q.x<=OPM)G.gy=OPG}
    else{o.c=o.c.slice();for(let t=q.t;t>=0;t--){if(o.c[t])continue;o.c[t]=1; // 上の段を先に越えたら、下の段のごほうびも一緒に
      if(t===1&&!omAll()){it=makeItem(Math.max(S.lv,S.hi||0),4,{j:omJ(q.w)});G.j=it.j}
      else if(t===2&&tsN(q.a)<3){G.ts=q.a;G.tn=tsUp(q.a)}
      else G.gy+=OGY[t]}}
    if(G.gy)addGy(G.gy,'今週の大物')}
  const n=3+(R()<.5?1:0);for(let i=0;i<n;i++)L.push(makeItem(xpL(),rollR(1)));
  if(it){if(SIM)L.push(it);else{PD.pull({x:clamp(e.x,90,WW-90),y:clamp(e.y,160,WH-190),it,t:0,bi:e.bi,f:e.face});mood='quiet'}}if(!SIM)PD.put(L);
  if(g.pull)g.pull.L=L;else L.forEach((x,i)=>g.later.push({t:.5+i*.16,f:()=>dropItem(e.x,e.y,x)}));
  for(let i=0;i<18;i++)g.later.push({t:.3+i*.03,f:()=>g.dr.push({g:Math.ceil(2+g.lv*.4),x:e.x,y:e.y,vx:rnd(-260,260),vy:rnd(-260,260),t:0})});
  call('大物を討った','#ffd85a',2.2,g.bn);save()}
const tsUp=k=>{const n=Math.min(3,tsN(k)+1);S.tsd=Object.assign({},S.tsd,{[k]:n});if(S.tse==null)S.tse=k;return n};
const tsN=k=>(S.tsd||{})[k]||0,TS0=()=>S.tse!=null&&tsN(S.tse)>0?S.tse:null,tsPip=n=>`<i class="tpp">${[0,1,2].map(i=>`<u class="${i<n?'on':''}"></u>`).join('')}</i>`,tsNm=(k,n)=>(n>2?'真・':'')+KY.TS[k].n;
// 見本を動かす（窓が閉じたら止まる）
function tsPlay(c,k,sn){const t0=performance.now(),f=()=>{if(!c.isConnected||c.dataset.k!==String(k)||c.closest('[hidden]'))return;KY.demo(c,k,sn,((performance.now()-t0)/1300)%1.15);requestAnimationFrame(f)};c.dataset.k=k;f()}
const omRw=(o,t)=>t===3?((o.x||0)<OPM?`福玉 ${OPG}`:'自分の記録をのばす'):t===0?`福玉 ${OGY[0]}`:t===1?(omAll()?`福玉 ${OGY[1]}`:'まだない神器を1つ<b>必ず</b>'):tsN(o.a)<3||o.c[2]?`太刀筋「${KY.TS[o.a].n}」${o.c[2]?'':tsN(o.a)?` <b>${tsN(o.a)+1}段目</b>`:''}`:`福玉 ${OGY[2]}`;
const omLwT=(o,t)=>{const l=LAW[(o.lw+(t===3?(o.x||0)+1:0))%4];return l.n+'　'+l.d};
// 太刀筋を手に入れた時の1枚（大物・催しの結果の画面）
const tsGot=(k,n)=>`<div class="omg"><canvas data-tsc="${k}" data-n="${n}"></canvas><div><small>太刀筋${n>1?'が育った':'を手に入れた'}</small><b style="color:${KY.TS[k].c}">${tsNm(k,n)}</b>${tsPip(n)}<small>${S.tse===k?'カイの斬り跡が変わる':'<span class="sd">装備の画面で、着けかえられる</span>'}</small></div>${S.tse===k?'':`<button data-tsw="${k}">着ける</button>`}</div>`;
function tsBind(o){o.querySelectorAll('[data-tsc]').forEach(c=>tsPlay(c,+c.dataset.tsc,+c.dataset.n>2));o.querySelectorAll('[data-tsw]').forEach(b=>b.onclick=()=>{S.tse=+b.dataset.tsw;save();sfx('forge');b.disabled=true;b.textContent='着けた'})}
// ===== 季節の催し：催しの間に主を討った数で、その催しだけの太刀筋（1つの催しに1種。5・15・30体で1段ずつ）=====
const sqS=()=>{const x=KY.sea();if(!x||x.k==null||!S.clear[0])return null;const id=x.n+new Date().getFullYear();if(!S.sq||S.sq.id!==id)S.sq={id,n:0,g:0};const q=S.sq,i=q.g;return{x,k:x.k,n:q.n,g:i,to:KY.SQN[i]||null}};
function sqWin(r){if(SIM||r.ev||r.fs||r.pro)return;const q=sqS();if(!q)return;S.sq.n++;const to=q.to;if(to&&S.sq.n>=to){S.sq.g++;const n=Math.max(tsN(q.k),0)<3?tsUp(q.k):3;r.sqG=tsGot(q.k,n);r.sqN=1}else if(to)r.sqG=`<p class="sqp"><img src="${KY.pic(q.k)}" alt="">${q.x.n}　主 <b>${S.sq.n} / ${to}</b>体で、太刀筋「${KY.TS[q.k].n}」</p>`}
function omEnd(r,win,RV){const G=r.omG||{},t=r.om.t,o=S.om,nx=o&&win&&omNext(o)>t||win&&t===3&&o?omNext(o):-1;
  SR.big(r,win,RV,{t,h:'大物を討った',s:`${B[r.area].n}<i>今週の大物「${omNm(t,r.om.x)}」</i>${G.best?'<i>自己新</i>':''}`,rh:G.ts!=null?tsGot(G.ts,G.tn):'',rw:G.j?{im:iicon({j:G.j}),s:'大物のごほうび',t:sn(G.j),big:1}:G.gy?{im:'art/k0.webp',s:'大物のごほうび',t:'福玉',n:`＋${r.gy}`}:null,jg:G.ts!=null,nx:nx>0?nx:-1,nt:nx>0?[`「${omNm(nx,(o.x||0)+1)}」　${nx===1&&!omAll()?'神器を1つ必ず':omRw(o,nx).replace(/<\/?b>/g,'')}`,nx>1?omLwT(o,nx):'']:null,go:omGo,pg:omPop,pn:'大物の画面'})}
// 大物の画面
function omPop(){const o=omSt();if(!o)return;const n=omNext(o),w=o.el,b=B[o.a],hu=Object.keys(JEL).filter(j=>JEL[j]===w&&J[j]&&!J[j].ev&&!J[j].mo&&(!J[j].ch||ch2())&&unlocked(where(j).a)),mi=hu.filter(j=>!S.jdex[j]).length,oi=f=>omIn(o,n,f),P=MQ.cand(o.a,o.dg,oi); // 見込みは、いまの装備のまま挑んだ時の数
  const p=pop(`<h2 class="ph">今週の大物　<small>あと${KY.left()}日</small></h2><div class="omh" style="background-image:linear-gradient(90deg,#0b0611e6,#0b061133 75%),url(art/g${o.a}.webp)"><img src="art/b${o.a}.webp" alt=""><b>${b.n}</b><span>${w!==A[o.a].weak?'今週だけ、':''}弱点 <u style="background:${EL[w].c}">${EL[w].n}</u></span><small>「${LAU[o.a]}」</small></div>
  <div class="omt">${[0,1,2,...(o.c[2]?[3]:[])].filter(t=>!(o.c[2]&&t<2)).map(t=>{const x=omNm(t,(o.x||0)+1),c=o.c[t],op=omOp(o,t),v=op&&!c?omV(o,t,MQ.now):0,l=op&&!c&&(S.rvl||{})['om'+t];return`<button data-t="${t}" class="${c?'ok':op?'go':'off'} t${t}" ${op?'':'disabled'}><b>${x}</b><span>${omRw(o,t)}<small>${t===3?`どこまで行けるか　自己最高 ${S.omB?'極＋'+S.omB:'まだ'}<br>`:''}${t>1?omLwT(o,t):t?'強い':'小手しらべ'}</small></span><em>${c?'越えた':op?`${l&&!l.w?'リベンジ':'挑む'}<i class="${kmTag(o.a,o.dg,v)[0]}">${kmTag(o.a,o.dg,v)[1]}</i>`:`「${OMN[t-1]}」のあと`}</em></button>`}).join('')}</div>
  ${MQ.tdB(P)}<button id="omw" class="omw"><u style="background:${EL[w].c}">${EL[w].n}</u><span>「${EL[w].n}」の神器は、今週<b>2倍</b>出る<small>${mi?`まだない物が${mi}つ。取ると、この大物によく効く`:'重ねて強くすると、もっと楽に勝てる'}</small></span><em>狩りへ</em></button>
  <div class="row"><button id="omk">太刀筋<small>${tsCnt()} / 24</small></button><button id="omc">暦<small>これからの予定</small></button></div>`);
  p.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{sfx('ui');p.hidden=true;$('#gate').hidden=true;omGo(+e.dataset.t)});if(P)$('#rtd').onclick=()=>{sfx('ui');MQ.tidy(P,omPop,omPop)};$('#omw').onclick=()=>{sfx('ui');wkPop()};$('#omk').onclick=()=>{sfx('ui');tsPop()};$('#omc').onclick=()=>{sfx('ui');koPop()}}
// ===== 今月の主（12/25）=====
// 十の段まで、硬さは決まっている（表は data.js の MO）。だれが挑んでも同じ強さなので、弱点の色の神器をそろえた分だけ、上の段へ行ける
// 上の段を先に越えたら、下の段のごほうびもまとめてもらえる。越えた段はもう一度挑めて、欠片が集まる。S.mos[主]={c:越えた段の数,n:勝った数}
const moHas=()=>omHas(),moCur=()=>{const d=new Date();return MO[(d.getFullYear()*12+d.getMonth())%MO.length]},moS=m=>{const q=(S.mos||{})[m.b]||{};return{c:clamp(q.c|0,0,10),n:q.n|0}};
const moQ=(m,t)=>({mo:1,b:m.b,t,x:0,a:m.a,dg:m.dg[t],lv:A[m.a].lv+(m.dg[t]-1)*24,w:m.w,law:t>4?LAW[0]:null,m:m.sk[t]});
const moV=(m,t,f)=>{const z=OMQ;OMQ=moQ(m,t);try{return kmTry(OMQ.a,OMQ.dg,f||MQ.fit)}finally{OMQ=z}};
const MOK=.87; // 走る主は斬りにくいので、画面の見込みは少しきびしめに出す
const moGet=m=>{const c=moS(m).c;for(let t=c;t<10;t++)if(m.rw[t]===1)return t;return 9}; // つぎに神器をもらえる段
// いま挑む段：つぎの段。ずっと強い子は、楽に越えられる段をとばして始める
function moNext(m){let t=Math.min(9,moS(m).c);const l=omLv();while(t<9&&moQ(m,t+1).lv<=l&&moV(m,t+1)>=1.25)t++;return t}
const moLeft=m=>{const n=S.inv.filter(i=>i.j===m.j).reduce((a,i)=>a+1+(i.aw||0),0);return supOf(m.j)?0:Math.max(0,5-n)}; // あと何個で超神器
function moGo(t){const m=moCur();OMQ=moQ(m,t);const a=OMQ.a,d=OMQ.dg;omKit(a,d);OMK=1;start(a,d)}
const moRdy=()=>{if(!moHas())return -1;const m=moCur();for(let t=9;t>=moS(m).c;t--){const r=(S.rvl||{})['mo'+m.b+t];if(r&&!r.w&&moV(m,t)*MOK>=1)return t}return -1};
function moWin(e){const q=g.om,m=MO.find(x=>x.b===q.b),o=Object.assign({},moS(m)),G=g.omG={mo:1,nw:q.t>=o.c,gy:0,js:0},L=[],mk=()=>makeItem(Math.max(S.lv,S.hi||0),4,{j:m.j});let it=null;o.n++;
  if(G.nw){for(let t=o.c;t<=q.t;t++)if(m.rw[t]>1)G.gy+=m.rw[t];else G.js++;o.c=q.t+1;if(G.gy)addGy(G.gy,'今月の主')}
  g.frag++;S.frag[m.j]=(S.frag[m.j]||0)+g.frag;S.mos=Object.assign({},S.mos,{[m.b]:o});
  const n=3+(R()<.5?1:0);for(let i=0;i<n;i++)L.push(makeItem(xpL(),rollR(1)));
  for(let i=0;i<G.js;i++){const x=mk();if(!i&&!SIM)it=x;else L.push(x)}
  if(!SIM)PD.put(L);if(it){PD.pull({x:clamp(e.x,90,WW-90),y:clamp(e.y,160,WH-190),it,t:0,bi:e.bi,f:e.face,L});mood='quiet'}else L.forEach((x,i)=>g.later.push({t:.5+i*.16,f:()=>dropItem(e.x,e.y,x)}));
  for(let i=0;i<18;i++)g.later.push({t:.3+i*.03,f:()=>g.dr.push({g:Math.ceil(2+g.lv*.4),x:e.x,y:e.y,vx:rnd(-260,260),vy:rnd(-260,260),t:0})});
  call('討伐','#ffd85a',2.2,g.bn+'　'+MON[q.t]+'の段');save()}
const moRw=(m,t)=>m.rw[t]===1?`<b>${sn(m.j)}</b>を1つ`:`福玉 ${m.rw[t]}`;
function moEnd(r,win,RV){const G=r.omG||{},m=MO.find(x=>x.b===r.om.b),t=r.om.t,s=moS(m),nx=win&&s.c<10?moNext(m):-1,l=moLeft(m);
  SR.big(r,win,RV,{t,h:'今月の主を討った',s:`${B[m.b].n}<i>${MON[t]}の段</i>`,rw:G.js?{im:iicon({j:m.j}),s:'今月の主のごほうび',t:sn(m.j)+(G.js>1?` ×${G.js}`:''),p:l?`あと${l}個重ねると、超神器「${SJ[m.j][0]}」`:'',big:1}:G.gy?{im:'art/k0.webp',s:'今月の主のごほうび',t:'福玉',n:`＋${r.gy}`}:SR.fr(m.j,r.frag),nx,nt:nx>=0?[`「${MON[nx]}の段」　${moRw(m,nx).replace(/<\/?b>/g,'')}`]:null,go:moGo,pg:moPop,pn:'今月の主'})}
function moPop(){const m=moCur(),s=moS(m),t=moNext(m),b=B[m.b],j=m.j;let ic=0;const v=moV(m,t,()=>{MQ.now();ic=tkL(m.w,S.eq).length}),oi=f=>{const z=OMQ;OMQ=moQ(m,t);try{return f()}finally{OMQ=z}},P=MQ.cand(m.a,m.dg[t],oi),kt=kmTag(m.a,m.dg[t],v*MOK),l=moLeft(m),n=S.inv.filter(i=>i.j===j).length,fr=S.frag[j]||0,rv=(S.rvl||{})['mo'+m.b+t];S.mon=1;save();
  const p=pop(`<h2 class="ph">今月の主</h2><div class="omh" style="background-image:linear-gradient(90deg,#0b0611e6,#0b061133 75%),url(art/g${m.a}.webp)"><img src="art/b${m.b}.webp" alt=""><b>${b.n}</b><span>弱点 <u style="background:${EL[m.w].c}">${EL[m.w].n}</u></span><small>「${m.la}」</small></div>
  <div class="mor">${m.rw.map((r,i)=>`<button data-m="${i}" class="${i<s.c?'ok':i===t?'now':''}" ${i<s.c||i===t?'':'disabled'} aria-label="${MON[i]}の段${i<s.c?'（越えた）':''}"><small>${MON[i]}</small>${r===1?`<img src="${iicon({j,aw:i===9?4:0})}" alt="">`:`<i>${r}</i>`}</button>`).join('')}</div>
  <div class="omt"><button data-m="${t}" class="go t2"><b>${MON[t]}</b><span>${s.c>9?`${sn(j)}の欠片`:moRw(m,t)}<small>敵レベル ${moQ(m,t).lv}　だれが挑んでも同じ硬さ<br>${EL[m.w].n}の神器を${ic?`<b>${ic}つ</b>つけて挑む`:'つけていない'}</small></span><em>${rv&&!rv.w?'リベンジ':'挑む'}<i class="${kt[0]}">${kt[1]}</i></em></button></div>
  ${MQ.tdB(P)}<button id="moj" class="omw"><img src="${iicon(JI.own(j))}" alt=""><span>${JI.fn(JI.own(j))}<small>${supOf(j)?jw(JI.ab(supOf(j))):n?l?`あと${l}個重ねると、超神器「${SJ[j][0]}」`:`超神器「${SJ[j][0]}」にできる`:'越えた地の敵が、一気に押し寄せる。周回が速い'}${fr?`　欠片 ${fr}/${FRAG}`:''}</small></span><em>くわしく</em></button>
  <p class="lead">${m.t}。${s.c?'越えた段も、また挑める（欠片が集まる）':'越えた段は、月が変わっても残る'}</p>`);
  p.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{sfx('ui');p.hidden=true;$('#gate').hidden=true;moGo(+e.dataset.m)});if(P)$('#rtd').onclick=()=>{sfx('ui');MQ.tidy(P,moPop,moPop)};$('#moj').onclick=()=>{sfx('ui');jPop(j)}}
// 神器の詳細の、名前と一行の説明。変な所で折れないように、名前は「の前、説明は「、」で分ける
/* 神器の窓の見出し（品 it で書く）。持っている物は、いちばん覚醒した品の名前と説明。もとの名前も、小さく添える */
const jHd=it=>`<h2 class="ph">${JI.fn(it).replace(/「[^」]*」/,q=>`<u>${q}</u>`)}</h2>${it.aw?`<p class="jaw">${JI.mk(it)}${it.aw>3?`<i>もとは「${sn(it.j)}」</i>`:''}</p>`:''}<p class="pd">${jw(JI.d(it))}</p>`;
function moJPop(j){const me=JI.own(j),m=MO.find(x=>x.j===j),d=J[j],n=S.inv.filter(i=>i.j===j).length,h=S.gy||0,op=moHas();
  const o=pop(`<div class="dh"><img src="${iicon(me)}" class="${S.jdex[j]?'':'dm'}" alt=""><div><small class="lead">${KIND[d.k]}　月の神器${n?`　${n}つ所持`:''}</small>${jHd(me)}</div></div>
  ${JIT.html(j)}
  <p class="lead">はくと、弱点が「${EL[JEL[j]].n}」の主によく効く</p>
  <div class="wh"><img src="art/b${m.b}.webp" class="${op?'':'q'}" alt=""><div><small>今月の主</small><b>${B[m.b].n}</b>の${m.rw.map((r,i)=>r===1?MON[i]:'').filter(Boolean).join('・')}の段で、1つずつ</div></div>
  ${prg(j,{boss:1,mo:1})}
  ${sub('',gOn()&&!((S.frag[j]||0)>=FRAG)?(S.tk>0?`<button id="gtk" class="awm"><b>交換札で、いますぐ手に入れる<small>のこり ${S.tk}枚</small></b></button>`:'')+(h>=GEX?`<button id="gyb" class="awm"><b>福玉${GEX}個で、いますぐ手に入れる<small>いま ${h}個${n?'　重ねて覚醒に使える':''}</small></b></button>`:`<p class="gyl">福玉 <b>${h.toLocaleString()}</b> / ${GEX}個で交換できる</p>`):'')}
  <div class="row"><button id="gw" class="pri" ${op?'':'disabled'}>${op?'今月の主へ':'主を2体討つと会える'}</button></div>`),get=()=>{const it=makeItem(S.lv,4,{j});S.inv.push(it);dxJ(j);save();o.hidden=true;render();jingi(it)};
  if($('#gtk'))$('#gtk').onclick=()=>{if(!(S.tk>0))return;S.tk--;get()};if($('#gyb'))$('#gyb').onclick=()=>{if((S.gy||0)<GEX)return;addGy(-GEX,'えらんで交換');get()};$('#gw').onclick=()=>{sfx('ui');moPop()};exB(o,()=>{o.hidden=true;render()});JIT.go(j)}
// 太刀筋の棚
const tsCnt=()=>Object.keys(S.tsd||{}).filter(k=>k<24).length;
let tsK=null;
function tsPop(){const w=KY.wk(),L=omCl(),q=sqS();if(tsK==null)tsK=S.tse!=null?S.tse:q?q.k:S.om?S.om.a:0;const k=tsK,n=tsN(k),om=k<12,sn=k>11&&k<24,sh=k>23,kn=!om||L.includes(k),e=sn&&KY.SEA[k-12],nxw=om&&kn?(S.om&&S.om.w===w&&S.om.a===k&&!S.om.c[2]?w:KY.omNx(k,w,L)):null,d=nxw!=null&&KY.wkDay(nxw);
  const how=n>2?'いちばん上まで育った':om?!kn?'まだ会っていない主':n?'同じ大物の「極」をまた越えると、育つ':`${B[k].n}の「極」で手に入る`:sn?`${e.n}（${KY.md(e.from)}〜${KY.md(e.to)}）の間に、主を${KY.SQN.join('・')}体討つと、1段ずつ`:'お店で買う見た目（いまはテストだけ）',when=n>2||sh?'':sn?q&&q.k===k?`<br><em>いま開いている　${S.sq.n}体</em>`:'':nxw!=null?`<br>${nxw===w?'<em>今週の大物</em>':`次に来るのは ${d.getMonth()+1}/${d.getDate()} の週`}`:'';
  const cell=i=>`<button data-k="${i}" class="${i===k?'sel':''} ${tsN(i)?'':'un'} ${S.tse===i?'on':''}" aria-label="${KY.TS[i].n}"><canvas></canvas>${i<24?tsPip(tsN(i)):''}${S.tse===i?'<em>着けている</em>':''}</button>`,grp=(t,a,b)=>`<h3>${t}</h3><div class="tsg">${KY.TS.map((_,i)=>i).slice(a,b).map(cell).join('')}</div>`;
  const p=pop(`<h2 class="ph">太刀筋　<small>${tsCnt()} / 24</small></h2><div class="tsb"><canvas id="tsc"></canvas><div><b style="color:${KY.TS[k].c}">${kn||n?tsNm(k,sh?1:n):'？？？'}</b>${sh?'':tsPip(n)}<small>${how}${when}</small></div></div>
  ${n?`<div class="row"><button class="${S.tse===k?'':'pri'}" id="tse">${S.tse===k?'はずす':'着ける'}</button></div>`:sh?`<div class="row"><button class="pri" id="tsy">${KY.YEN}円で買う</button></div>`:''}<p class="lead">斬った跡の見た目。強さは変わらない${gsOn()?'。神器合戦の一閃にも出る':''}</p>
  ${grp('今週の大物でもらう',0,12)}${grp('季節の催しでもらう',12,24)}${TM||KY.TS.some((_,i)=>i>23&&tsN(i))?grp('お店',24,28):''}`);
  tsPlay($('#tsc'),k,n>2);p.querySelectorAll('.tsg button').forEach(b=>{const i=+b.dataset.k;KY.demo(b.firstChild,i,tsN(i)>2);b.onclick=()=>{sfx('ui');tsK=i;const y=p.firstChild.scrollTop;tsPop();$('#dt').firstChild.scrollTop=y}});
  if($('#tse'))$('#tse').onclick=()=>{S.tse=S.tse===k?null:k;save();sfx('forge');tsPop()};if($('#tsy'))$('#tsy').onclick=()=>{if(S.age==null)return ageAsk();buyAsk(tsShop(k))}}
// 暦：これから4週間と、季節の催し
const seaS=x=>gsOn()?x.t:x.t.split('・').filter(t=>!/^合戦：/.test(t)).join('・'); // 合戦を遊んでいない人には、本編に効く分だけ
const tsI=x=>x.k==null?'':`<i style="color:${KY.TS[x.k].c}">太刀筋「${KY.TS[x.k].n}」</i>`;
function koPop(){const w=KY.wk(),L=omCl(),ds=d=>`${d.getMonth()+1}/${d.getDate()}`;
  const sl=KY.seaList(120).filter(x=>x.at<120),row=i=>{const d=KY.wkDay(w+i),e=new Date(d);e.setDate(e.getDate()+7);const a=omHas()?(i===0&&S.om&&S.om.w===w?S.om.a:KY.omA(w+i,L)):null,se=sl.filter(x=>{const q=new Date();q.setHours(12,0,0,0);q.setDate(q.getDate()+x.at);return q>=d&&q<e});
    return`<section class="${i?'':'now'}"><h3>${i?`${ds(d)}〜`:'今週'}<small>${i?'':`あと${KY.left()}日`}</small></h3><div>${!i&&moHas()?`<p><img src="art/b${moCur().b}.webp" alt=""><span><small>今月の主　弱点 <u style="color:${EL[moCur().w].c}">${EL[moCur().w].n}</u></small>${B[moCur().b].n}<i style="color:#ffe45e">${J[moCur().j].n}</i></span></p>`:''}${a!=null?`<p><img src="art/b${a}.webp" alt=""><span><small>大物　弱点 <u style="color:${EL[KY.elOf(w+i)].c}">${EL[KY.elOf(w+i)].n}</u></small>${B[a].n}<i style="color:${KY.TS[a].c}">太刀筋「${KY.TS[a].n}」</i></span></p>`:''}${se.map(x=>`<p class="s"><span><small>${KY.md(x.from)}〜${KY.md(x.to)}</small>${x.n}${tsI(x)}<i>${seaS(x)}</i></span></p>`).join('')}</div></section>`};
  const far=KY.seaList(200).filter(x=>x.at>27&&x.n!=='福引祭').slice(0,3);
  pop(`<h2 class="ph">暦</h2><div class="koy">${[0,1,2,3].map(row).join('')}<h3>そのさき</h3>${far.map(x=>`<p class="s"><span><small>${KY.md(x.from)}〜${KY.md(x.to)}</small>${x.n}${tsI(x)}<i>${seaS(x)}</i></span></p>`).join('')}</div>`);}
// 今日の1勝目と、危険度の節目
const dgGy=d=>d%5?30:100,dayW=()=>gOn()&&S.dw!==today();
function dayWin(){if(SIM||!dayW())return;S.dw=today();addGy(20,'今日の1勝目');num(g.cam.x-VW/2+150,g.cam.y+VH*.2,'今日の1勝目　福玉 +20','#7dffb0',1.6)/* 「討伐」「はじいて引き抜け！」と、技のボタンに重ならない所 */}
// 5日より長く休んだ人へ
const TS_LAST=S.ts||0;
function wbPop(){if(TM||!S.clear[0]||!TS_LAST||S.wb===today())return false;let l=TS_LAST;try{l=Math.max(l,(JSON.parse(localStorage.getItem('jingi.gs')||'null')||{}).kt||0)}catch(e){}if(Date.now()-l<5*864e5)return false;S.wb=today();addGy(GC1,'おかえり');const o=omSt(),x=KY.sea();save();
  const p=pop(`<div class="gop"><img src="art/h3.webp" alt=""><h2 class="ph">おかえり</h2><p>待っていたよ。休んでいた間に、だれも減っていない。</p><p class="gon"><b>福玉 +${GC1}</b><small>福引1回ぶん</small></p></div><div class="koy"><section class="now"><h3>いま</h3><div>${o?`<p><img src="art/b${o.a}.webp" alt=""><span><small>今週の大物　あと${KY.left()}日</small>${B[o.a].n}</span></p>`:''}${x?`<p class="s"><span><small>あと${KY.seaLeft(x)}日</small>${x.n}<i>${seaS(x)}</i></span></p>`:''}</div></section></div><button class="pri big" id="wbk">つづける</button>`);$('#wbk').onclick=()=>p.querySelector('.x').click();return true}

// 負けた画面は SR.lose（senka.js）
// 周回する相手: 越えたことのある、いちばん強い地
function prevSt(a,d){let b=null;const l=stLv(a,d);for(let i=0;i<A.length;i++){const c=S.clear[i]||0;for(let q=1;q<=Math.min(c,mxD(i));q++){const v=stLv(i,q);if((i!==a||q<d)&&v<=l&&(!b||v>b.v))b={a:i,d:q,v}}}return b}
// 神器の技の色（武器は刃の色、ほかは技の色）。弱点と同じ色の神器は、要をよく割る＝「天敵」
const JEL={homura:1,ryu:1,tama:1,hgoromo:1,funka:1,hi:1,setsu:2,koori:2,kagami:2,shio:2,naru:3,hoshi:3,raishin:3,haya:3};
const elWk=()=>KY.elOf(KY.wk());
const wkX=j=>JEL[j]===elWk()?2:1;
const tkL=(w,eq=S.eq)=>[...new Set(Object.values(eq).map(id=>S.inv.find(i=>i.id===id)).filter(i=>i&&JEL[i.j]===w).map(i=>i.j))];
const tkX=(w,eq=S.eq)=>{const M={};for(const id of Object.values(eq)){const i=S.inv.find(q=>q.id===id);if(i&&JEL[i.j]===w)M[i.j]=Math.max(M[i.j]||0,.05*(i.aw||0)+.05*(i.sp||0))}const V=Object.values(M);return 1+V.reduce((a,b)=>a+b+.3,0)+(V.length?.6:0)}; // 1つ目の神器で+0.9、2つ目からは+0.3ずつ
let GRE=0;
/* 強さの数字は「押す力」1つ（12/24）。いまの相手の大技を押し返す力で、100で主と同じ。装備・特性・福引・覚醒の画面も、ぜんぶこれで見せる。
   calc().power（むかしの「戦力」）は、装備をえらぶ計算の中だけで使い、画面には出さない */
const kp=v=>v>=9.99?'999':Math.floor(v*100+1e-6)+'',kpC=v=>v>=1?'ok':v>=.5?'mid':'lo';
const kpS=()=>{const L=LOAN;LOAN=null;try{const [a,d]=tgt(),c=calc(),v=kmNow(a,d);return{v,H:c.HP,h:c.HP*(1+c.def/(14*G(S.lv)+20)),s:v*Math.pow(Math.max(1,c.power),.25)}}finally{LOAN=L}};
const kpPut=(it,slot)=>{const e=S.eq,had=S.inv.includes(it);S.eq={...e};for(const k in S.eq)if(S.eq[k]===it.id)delete S.eq[k];S.eq[slot]=it.id;if(!had)S.inv.push(it);try{return kpS()}finally{S.eq=e;if(!had)S.inv.pop()}};
// くらべた文：押す力が動けばそれを、動かなければ体力を言う
const hpT=r=>r>=10?'10倍以上':r>=2?r.toFixed(1)+'倍':`${r>=1?'+':'−'}${Math.abs(Math.round((r-1)*100))}%`; // 最大HP・耐久力の増え方
const kpT=(A,B)=>{const q=Math.round((B.h/A.h-1)*100),c=B.v-A.v,k=kp(A.v)!==kp(B.v)?`<span class="${c>0?'kpu':'kpd'}">押す力 ${kp(A.v)} <i>→</i> <b>${kp(B.v)}</b></span>`:'',h=Math.abs(q)>=(k?5:1)?`<span class="${q>0?'kpu':'kpd'}">耐久力 <b>${hpT(B.h/A.h)}</b></span>`:'';return[k,h].filter(Boolean).join(' ')};
// いちばん強くしたら、どう変わるか（変わらなければ null）
const gainReady=()=>{const L=LOAN,N=NOSAVE;LOAN=null;NOSAVE=true;const e0=(eqItem('w')||{}).el||0,e=JSON.stringify(S.eq),t=JSON.stringify(S.tal);try{const A=kpS();ready(1);const B=kpS(),e1=(eqItem('w')||{}).el||0;GRE=e1!==e0&&e1===weakOf(...tgt())?e1:0;return B.s>A.s*1.004&&(B.v>A.v&&kp(B.v)!==kp(A.v)||B.h>A.h*1.01)?{A,B}:null}finally{S.eq=JSON.parse(e);S.tal=JSON.parse(t);NOSAVE=N;LOAN=L}};
const sn=j=>J[j].n.replace(/^.*「|」$/g,''),jn=it=>JI.fn(it)+(it.sp?'・'+spn(it.sp):'');
const iname=it=>it.j?jn(it):it.t?(it.af[0]?AF[it.af[0][0]].p:'')+TN[it.k==='w'?it.wt:it.k]:(it.af[0]?AF[it.af[0][0]].p:'')+(it.k==='w'?WT[it.wt].nm:BASEN[it.k])[it.r];
const JP=pw=>Object.keys(J).find(k=>J[k].pw===pw);
const iicon=it=>'art/'+(it.j?it.aw>3?it.j==='mumei'?'i35':'s'+J[it.j].si:'i'+J[it.j].i:it.t?'t'+(it.k==='w'?WT[it.wt].i:{h:6,b:7,f:8,c:9}[it.k]):'i'+(it.k==='w'?WT[it.wt].i:{h:12,b:13,f:14,c:15}[it.k]))+'.webp';
const eqItem=s=>S.inv.find(i=>i.id===S.eq[s]);
const isEq=it=>Object.values(S.eq).includes(it.id);
// 神器の「持っている」は2つに分ける：hvJ＝いま手元にある（着けられる・狩らなくてよい）、S.jdex＝図鑑の履歴（手ばなしても残る）
const hvJ=j=>S.inv.some(i=>i.j===j);
let LOAN=null;
const muB=()=>S.inv.reduce((n,x)=>n+(x.aw>3&&x.j!=='mumei'?1+(x.sp||0):0),0);
function calc(eq=S.eq,boon={}){
  const eL=LVe(),eV=Math.min(S.lv,eL),eK=eL-eV;
  const s={atk0:NN()?6*(1+.05*(eV-1)):6*Math.pow(1.06,eV-1),hp0:NN()?90*(1+.05*(eV-1)):90*Math.pow(1.055,eV-1),def:3,atk:0,hp:0,crit:6,cd:60,as:0,dash:0,brk:0,heal:1,luck:0,ult:0,ms:0,el:0,boss:0,jk:0,dbl:0,kami:0};
  const pw={},aw={},sx={},ji={};let w=null,ns=0,spS=0;const jiS=it=>{if(!ji[it.j]||(ji[it.j].aw||0)<(it.aw||0))ji[it.j]=it};/* ji＝いま効いている品（画面で名前と絵を引くため。強さには使わない） */
  for(const[sl]of SLOTS){const it=KQ&&KQ.lx&&KQ.lx[sl]||LX&&g&&g.dm&&LX[sl]||sl==='w'&&LOAN||S.inv.find(i=>i.id===eq[sl]);if(!it)continue;
    const m=mainStat(it);for(const k in m)s[k]+=m[k]*(sl==='x'?.5:1);if(it.aw>3){ns++;sx[J[it.j].pw]=it.sp||0}
    for(const[k,v]of it.af)s[k]+=v;
    s.shin=(s.shin||0)+shinOf(it);
    if(it.j){jiS(it);pw[J[it.j].pw]=1;aw[J[it.j].pw]=Math.max(aw[J[it.j].pw]||0,it.aw||0);if(J[it.j].tok)s.tok=1}
    if(sl==='w')w=it}
  for(const t of T)for(const n of t.l){const r=S.tal[n.k]||0;if(r){if(n.s)for(const k in n.s)s[k]+=n.s[k]*r;else pw[n.k]=1}}
  // 重なった超神器は、装備していなくても技が宿る（二重は神器なみ、三重からは超神器なみ）
  const eqv=Object.values(eq);s.res=[];let nres=0;for(const it of (NN()?[...S.inv].sort((a,b)=>(b.sp||0)-(a.sp||0)):S.inv))if(it.sp>0){if(NN()&&!eqv.includes(it.id)&&nres>=3)continue;if(!eqv.includes(it.id))nres++;spS+=it.sp;if(eqv.includes(it.id))continue;const k=J[it.j].pw;pw[k]=1;aw[k]=Math.max(aw[k]||0,it.sp>1?4:2);sx[k]=Math.max(sx[k]||0,it.sp-1);jiS(it);s.res.push(it)}
  s.spS=spS;
  if(pw.dash2)s.dash+=130*AWM[aw.dash2||0];if(pw.gold)s.luck+=80*AWM[aw.gold||0];if(pw.spark&&!boon.spark)s.crit+=20;
  for(const k in boon)pw[k]=1;
  const wt=w?WT[w.wt]:WT.katana;
  s.wt=w?w.wt:'katana';s.w=w;s.elm=w?w.el:0;
  s.crit=aw.spark>3?100:Math.min(80,s.crit+(wt.crit||0));if(NN())s.crit=Math.min(50,s.crit);
  if(NN()){for(const k of['atk','hp','dash','cd','brk','el','boss','jk','dbl','ult','as'])s[k]*=.3}s.ATK=s.atk0*(1+.02*eK)*(1+s.atk/100)*(pw.x_rage?1.35:1);
  s.HP=s.hp0*(1+.02*eK)*(1+s.hp/100)*(pw.x_heal?1.25:1);
  if(w&&w.j==='mumei')s.ATK*=NN()?[1,1.1,1.2,1.35,1.6][w.aw||0]*(1+.03*Math.min(20,muB())):[1,1.25,1.5,1.8,2.5][w.aw||0]*(1+.25*muB());
  if(TM){s.ATK*=TM.atk;s.HP*=TM.hp}
  s.hhs=[];for(const q of (S.hqs||[]))if(q!=null&&hhN(q)>0){const sp=hhN(q)>=3;s.hhs.push({i:q,sup:sp});s.ATK*=NN()?(sp?1.3:1.2):(sp?1.8:1.5);s.HP*=NN()?(sp?1.2:1.1):(sp?1.4:1.2);s.shin=(s.shin||0)+2}s.hh=s.hhs[0]||null;if(NN()){let A=0,P=0;for(const id of Object.values(S.eq)){const it=S.inv.find(i=>i.id===id);if(it&&it.j){A+=it.aw||0;P+=it.sp||0}}s.bm=Math.min(2,1+.03*A+.02*P)}else s.bm=0;
  s.shin=s.shin||0;s.gm=Math.min(2,Math.pow(s.shin/shN(),2));if(S.c2b&&(gNow()&&gNow().dg||S.dg||1)<2)s.gm=Math.max(.35,s.gm);
  s.AS=(1+s.as/100)*(pw.x_fast?1.35:1);
  s.rng=pw.x_big?1.35:1;
  s.MS=178*(1+s.ms/100);
  s.pw=pw;s.ji=ji;s.cx={};s.cb=CB.filter(c=>pw[c.a]&&pw[c.b]);for(const c of s.cb)s.cx[c.k]=1;s.aw=aw;s.mn=(s.cx.shiro?6:3)+(aw.mirror>3?6:0);s.mr=(s.cx.shiro?108:82)+(aw.mirror>3?26:0);s.ak=k=>NN()?(1+.25*(aw[k]||0)+.3*Math.min(5,sx[k]||0))*(1+s.jk/300):(AWM[aw[k]||0]+1.5*(sx[k]||0))*(1+s.jk/100)*(S.lord?1.2:1);
  const nj=Object.keys(pw).filter(k=>!k.startsWith('x_')&&!k.startsWith('t_')).length;
  if(KQ)KADO.norm(s);
  s.power=Math.round(Math.pow(s.ATK*(1+s.crit/100*s.cd/100)*(.6+.4*s.AS)*(1+s.dash/260)*(1+.1*nj)*(1+.12*ns+.1*spS)*(1+s.jk/200+s.dbl/200)*(S.lord?1.08:1)*(1+.2*s.cb.length)*(1+.7*(tkX(weakOf(...tgt()),eq)-1))*(1+(s.elm?s.el/300:0)+s.boss/300)*(1+.03*wSum())*(s.elm&&s.elm===weakOf(...tgt())?WKM:1)*(tgt()[0]>5?Math.max(.05,s.gm):1)*(EVC?(s.tok?EV.tokX:EV.noX):1),.75)*Math.pow(s.HP*(1+s.def/(14*G(S.lv)+20)),.35)*2.2);
  return s}
// その段階の目安戦力
const RP=[[1,90],[5,900],[9,1500],[13,3400],[18,6200],[24,11000],[33,55000],[48,3e5],[61,1.4e6],[72,4e6],[85,2e7],[97,9e7],[109,3e8],[120,1e9],[144,5.5e10],[177,6.2e12],[225,2.5e15]];
const recPower=l=>{let i=1;while(i<RP.length-1&&RP[i][0]<l)i++;const[a,p]=RP[i-1],[b,q]=RP[i];return Math.round(p*Math.pow(q/p,(l-a)/(b-a)))};
// 第二章の敵の強さは、門をくぐった時のカイに合わせて始まる（S.c2b）。危険度5まで越えてから入った記録は、前のまま（150〜）
const stLv=(a,d)=>KQ&&KQ.a===a&&d===1?KQ.lv:omOn(a,d)?OMQ.lv:A[a].lv-(a>5&&S.c2b?150-S.c2b:0)+(d-1)*24;
const KB=120,lvRef=()=>g?g.lv:stLv(...tgt()),KeL=l=>l>KB?eHP(l)/eHP(KB):1,Ke=()=>KeL(lvRef()),Kp=()=>{const l=lvRef();return l>KB?recPower(l)/recPower(KB):1},fe=(v,l)=>fmt(v/(l?KeL(l):Ke()))/* l＝その敵レベルの狩場の単位で（書かなければ、いまの戦い・出陣先） */,fd=v=>{const l=lvRef();return fmt(v/(l>KB?G(l)/G(KB):1))},fp=v=>fmt(v/Kp());
const need=l=>Math.round(46*Math.pow(1.17,l-1));
const tp=()=>LV()-1-Object.values(S.tal).reduce((a,b)=>a+b,0);
function powerWith(it,slot){const L=LOAN;LOAN=null;try{return pwr0(it,slot)}finally{LOAN=L}}
function pwr0(it,slot){const e={...S.eq};for(const k in e)if(e[k]===it.id)delete e[k];e[slot]=it.id;const had=S.inv.includes(it);if(!had)S.inv.push(it);const p=calc(e).power;if(!had)S.inv.pop();return p}
function bestSlot(it){if(it.aw>3&&!isEq(it)&&!MQ.hold('x')){const s=kSlot(it);return powerWith(it,'x')>powerWith(it,s)?'x':s}return kSlot(it)}
function kSlot(it){if(it.k!=='c')return it.k;if(S.eq.c1&&S.eq.c2&&MQ.hold('c1')!==MQ.hold('c2'))return MQ.hold('c1')?'c2':'c1';return !S.eq.c1?'c1':!S.eq.c2?'c2':powerWith(it,'c1')>=powerWith(it,'c2')?'c1':'c2'}
const upCost=it=>Math.round((4+it.lv*.8)*Math.pow(1.32,Math.min(it.up,15))*Math.pow(1.5,Math.max(0,it.up-15))*(1+it.r*.35));
const salv=it=>Math.round((2+it.lv*.5)*(it.t?20:[1,2,4,9,30][it.r])+(it.up?it.up*3:0));
// 神器は福玉に、それ以外は鋼になる
const gyOf=it=>30*(it.j==='mumei'?0:it.aw>3?8*(1+(it.sp||0)):1+(it.aw||0));
const elTop=()=>[1,2,3].map(e=>S.inv.filter(i=>i.k==='w'&&i.el===e).sort((a,b)=>mainStat(b).atk0-mainStat(a).atk0)[0]).filter(Boolean);
const sellList=q=>{const t=elTop();return S.inv.filter(i=>!i.j&&q[i.t?'t':i.r]&&!isEq(i)&&!i.lock&&!t.includes(i))};
function equip(it,slot){slot=slot||bestSlot(it);for(const k in S.eq)if(S.eq[k]===it.id)delete S.eq[k];S.eq[slot]=it.id;save()}
// ドロップ率
const dropTab=(dg,luck,boss)=>{const u=1+luck/100,d=1+(dg-1)*.22;const q=boss?[0,34,40*u*d,26*u*d]:[56,30,11*u*d,3*u*d];const t=q.reduce((a,b)=>a+b);return q.map(x=>x/t)};
const aimX=j=>S.aim===j&&!S.jdex[j]?1.5:S.aim===j?1.5:1;
const ITEM_RATE=.055, J_RATE=.0002, J_BOSS=.02, PITY=1000, PITYB=20;/* 欠片の数 FRAG は data.js（合戦の準備画面でも使う） */
const jRate=(boss,dg,luck)=>Math.min(boss?.6:.05,(boss?J_BOSS:J_RATE)*(1+(dg-1)*.3)*(1+luck/100)*((KY.sea()||{}).jr||1)); // 季節の催しの間は、神器が出やすい（画面に出る確率も、ここを通るので同じ）
if(!S.inv.length){const a=makeItem(1,0,{k:'w',wt:'katana'});a.el=0;S.inv.push(a);S.eq.w=a.id}

/* ===== 絵 ===== */
const IM={};const load=(k,src)=>{const i=new Image();i.onload=()=>{i.ok=1;if(/^[eb]m?\d/.test(k)){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);IM[k+'w']=c;const g=document.createElement('canvas');g.width=c.width;g.height=c.height;const y=g.getContext('2d');y.drawImage(i,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#ffd23c';y.fillRect(0,0,c.width,c.height);IM[k+'g']=g}};i.src=src;IM[k]=i};
for(let i=0;i<4;i++)load('m'+i,`art/m${i}.webp`);for(let i=0;i<6;i++){load('h'+i,`art/h${i}.webp`);load('b'+i,`art/b${i}.webp`);load('g'+i,`art/g${i}.webp`)}
for(let i=0;i<12;i++)load('e'+i,`art/e${i}.webp`);
for(let i=0;i<36;i++)load('i'+i,`art/i${i}.webp`);for(let i=0;i<24;i++)load('s'+i,`art/s${i}.webp`);for(const k of[...(EV.live||S.jdex.tetsu1||S.jdex.tetsu2?['i36','i37','s25','s26']:[]),'i38','s27'])load(k,`art/${k}.webp`);for(let i=0;i<8;i++)load('x'+i,`art/x${i}.webp`);
const loadC2=()=>{if(IM.b6)return;for(let i=0;i<10;i++)load('t'+i,`art/t${i}.webp`);for(let i=6;i<12;i++){load('b'+i,`art/b${i}.webp`);load('g'+i,`art/g${i}.webp`)}for(let i=12;i<24;i++)load('e'+i,`art/e${i}.webp`)};
const GLOW={};function glow(c){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];if(GLOW[c])return GLOW[c];const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,c);g.addColorStop(.35,c+'88');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return GLOW[c]=k}

/* ===== 音 ===== */
let AC,mas,mus,als,mlp,fxg;const nz={};
// 音の大きさは「設定」（mamori.js）で決める。VO('m')＝音楽、VO('s')＝効果音
const VO=k=>window.KG?KG.vol(k):1,volSet=()=>{if(AC){fxg.gain.value=VO('s');als.gain.value=.8*VO('s');mus.gain.value=.34*VO('m')}};if(window.KG)KG.on.push(volSet);
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();mas=AC.createGain();mas.gain.value=.55;const cp=AC.createDynamicsCompressor();mas.connect(cp);cp.connect(AC.destination);als=AC.createGain();als.gain.value=.8*VO('s');als.connect(cp);fxg=AC.createGain();fxg.gain.value=VO('s');fxg.connect(mas);mus=AC.createGain();mus.gain.value=.34*VO('m');mlp=AC.createBiquadFilter();mlp.type='lowpass';mlp.frequency.value=18000;mus.connect(mlp);mlp.connect(mas);
  const b=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;nz.b=b;seq()}catch(e){AC=null}}
function tone(f,f2,t,v,ty='square',at=0,out){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g);g.connect(out||fxg);o.start(n);o.stop(n+t+.02)}
function noise(t,v,f,f2,ty='bandpass',at=0,out){if(!AC)return;const s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime+at;s.buffer=nz.b;l.type=ty;l.Q.value=1.1;l.frequency.setValueAtTime(f,n);l.frequency.exponentialRampToValueAtTime(f2||f,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(l);l.connect(g);g.connect(out||fxg);s.start(n);s.stop(n+t)}
// 曲をこもらせる（ピンチの間）
function musLow(on){if(!AC||!mlp)return;const t=AC.currentTime;mlp.frequency.setTargetAtTime(on?520:18000,t,.12);mus.gain.setTargetAtTime((on?.24:.34)*VO('m'),t,.12)}
// ほかの音を、少しの間だけ小さくする
function duck(d){const t=AC.currentTime,v=.55;mas.gain.cancelScheduledValues(t);mas.gain.setValueAtTime(v*.22,t);mas.gain.setValueAtTime(v*.22,t+d);mas.gain.linearRampToValueAtTime(v,t+d+.22)}
const ALS={hurt(a){duck(a?.26:.14);noise(a?.34:.2,a?1:.75,a?900:1300,90,'lowpass',0,als);tone(a?150:190,38,a?.42:.26,a?1:.8,'sine',0,als);tone(a?620:760,120,a?.4:.24,.3,'sawtooth',.01,als);if(a)noise(.5,.4,3200,300,'bandpass',.05,als)},
  heart(){tone(68,40,.14,.95,'sine',0,als);tone(60,34,.18,.8,'sine',.17,als)},
  mkr(){tone(1760,1980,.09,.2,'triangle',0,als);tone(2640,2640,.12,.08,'sine',.02,als)},
  jin(){/* 神速の見切り：ひと呼吸の静けさのあと、鈴の音がひとつ残る */duck(.5);[1568,2349].forEach((f,i)=>tone(f,f*.998,.95-.2*i,.2-.06*i,'triangle',.13+i*.02,als));tone(784,780,.7,.1,'sine',.13,als)},
  mk(a){duck(a?.22:.1);noise(.09,.6,7600,2600,'bandpass',0,als);[2093,3136].forEach((f,i)=>tone(f,f*.995,a?.7:.3,.2-.07*i,'triangle',i*.012,als));tone(120,44,.18,.5,'sine',0,als)},
  mkc(){noise(.32,.75,6400,420,'bandpass',0,als);tone(1700,150,.24,.24,'sawtooth',0,als);tone(80,30,.42,.75,'sine',.01,als);tone(1047,1568,.3,.16,'triangle',.05,als)},
  pinch(){[988,740,988,740].forEach((f,i)=>tone(f,f*.98,.13,.24,'square',i*.15,als))}};
const lastS={};let SQ=[];const sfx=(n,a)=>{if(!AC||SIM)return;if(ALS[n]){ALS[n](a);return}const t=AC.currentTime;if(lastS[n]&&t-lastS[n]<.045)return;while(SQ.length&&t-SQ[0]>.12)SQ.shift();if(SQ.length>=(FTA>28?6:12)&&n!=='lv'&&n!=='ult')return;SQ.push(t);lastS[n]=t;({
  swing(){noise(.1,.16,2600,900)},
  hit(){noise(.07,.3,1500,500);tone(190,80,.07,.16,'triangle')},
  crit(){noise(.12,.45,3200,700);tone(520,110,.12,.2,'sawtooth')},
  kill(){noise(.16,.3,900,200,'lowpass');tone(150,48,.16,.26,'triangle')},
  dash(){noise(.2,.36,700,5200);tone(240,1300,.13,.07,'sawtooth')},
  cut(){const u=Math.pow(2,(a||0)*2/12);noise(.22,.6,5200*u,600*u);tone(1500*u,180*u,.2,.16,'sawtooth');if(a)tone(660*u,990*u,.16,.1,'triangle',.02);tone(92,40,.3,.45,'sine')},
  boom(){noise(.4,.6,800,70,'lowpass');tone(110,30,.4,.5,'sine')},
  zap(){noise(.12,.28,5200,2400);tone(1800,300,.1,.07,'square')},
  /* 氷の鎧がこわれた音：短く、からんと鳴る */
  kori(){noise(.09,.42,6200,1800);[2637,2093,1568].forEach((f,i)=>tone(f,f*.98,.09,.1,'triangle',i*.045));tone(150,60,.12,.3,'sine')},
  ice(){tone(1900,2700,.12,.07,'triangle');tone(2500,1500,.16,.05,'triangle',.04)},
  hurt(){tone(210,70,.22,.32,'sawtooth');noise(.14,.28,500,180)},
  drop(){const b=[523,659,784,1047,1319][a||0];tone(b,b,.12,.1,'triangle');tone(b*1.5,b*1.5,.18,.09,'triangle',.07)},
  jingi(){[392,523,659,784,1047,1319].forEach((f,i)=>{tone(f,f,.55,.13,'triangle',i*.085);tone(f/2,f/2,.55,.06,'sawtooth',i*.085)});tone(60,34,1.1,.6,'sine');noise(.9,.22,5000,1600,'bandpass',.1)},
  lv(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.2,.12,'square',i*.07))},
  brk(){noise(.6,.7,3000,120,'lowpass');tone(70,28,.7,.6,'sine');tone(900,120,.35,.15,'sawtooth')},
  ult(){tone(60,620,.5,.22,'sawtooth');noise(.6,.35,300,6000)},
  warn(){tone(880,880,.08,.1,'square');tone(880,880,.08,.1,'square',.14)},
  slow(){tone(640,52,.75,.26,'sine');noise(.5,.3,6000,160,'lowpass');tone(1900,1900,.5,.05,'sine',.05)},
  awaken(){tone(60,40,1.1,.8,'sine');noise(1,.7,4000,90,'lowpass');[392,523,659,784,1047].forEach((f,i)=>tone(f,f,1.3,.12,'triangle',.12+i*.09))},
  ui(){tone(660,880,.06,.07,'triangle')},
  forge(){noise(.08,.4,4200,3000);tone(1400,1300,.3,.12,'triangle')}})[n]()};
// 曲: 和太鼓とベースと笛
let bstep=0,bnext=0,mood='home';
const LEAD={home:[0,,,3,,5,,,7,,5,,3,,,,10,,,7,,5,,3,,,0,,,,,,],fight:[0,,0,3,,5,,3,7,,7,5,,3,5,,10,,10,7,,12,,10,7,5,3,5,,3,0,,],boss:[0,0,,1,,0,,,7,7,,8,,7,,,12,,11,,8,,7,,5,,4,,1,,0,,]};
const LEAD2={fight:[0,,7,,8,,7,3,,2,,3,0,,,,0,,7,,10,,8,7,,8,,10,12,,,,],boss:[12,,11,,12,,8,,7,,8,,3,,2,,0,,3,,2,,8,,7,,11,,12,12,11,8]};
function seq(){if(!AC)return;if(!SIM&&!document.hidden&&mood!=='quiet'){const bpm=mood==='home'?92:mood==='boss'?168:152,d=60/bpm/4;if(bnext<AC.currentTime)bnext=AC.currentTime+.05;
  while(bnext<AC.currentTime+.25){const s=bstep%32,at=bnext-AC.currentTime,bar=(bstep/32|0)%4,root=[0,0,-4,-2][bar],hz=n=>220*Math.pow(2,(n+root)/12);
    const l=(g&&g.area>5&&LEAD2[mood]||LEAD[mood])[s];if(l!==undefined&&!(mood!=='home'&&bar===3&&s>23)){tone(hz(l),hz(l),d*2.6,mood==='home'?.13:.11,mood==='home'?'triangle':'square',at,mus);if(mood!=='home')tone(hz(l)*2,hz(l)*2,d*1.5,.04,'triangle',at,mus)}
    if(mood==='home'){if(s%8===0)tone(hz(-24),hz(-24),d*7,.3,'triangle',at,mus);if(s===0||s===20)tone(90,44,.35,.4,'sine',at,mus)}
    else{if(s%2===0)tone(hz(s%8===6?-17:-24),hz(-24),d*1.7,.24,'sawtooth',at,mus);
      if(s%8===0||s%16===10||(mood==='boss'&&s%4===2))tone(130,42,.2,.85,'sine',at,mus);
      if(s%8===4)noise(.13,.5,1800,700,'bandpass',at,mus);if(s%2)noise(.03,.15,8000,7000,'highpass',at,mus);
      if(s>=28&&bar%2)tone(200-(s-28)*25,60,.14,.6,'sine',at,mus)}
    bstep++;bnext+=d}}
  setTimeout(seq,80)}

/* ===== 戦闘 ===== */
const cv=$('#cv');let cx=cv.getContext('2d')/* 実演（jitsuen.js）が、1コマの間だけ描く先を差しかえる */,VW=400,VH=800,SC=1,DPR=1,FXM=140,FTA=16,LOWQ=0,LQT=0;
const WW=900,WH=1350,MG=70;
function fit(){const r=cv.getBoundingClientRect();if(!r.width)return;DPR=Math.min(LOWQ?1.25:2,devicePixelRatio||1);cv.width=r.width*DPR;cv.height=r.height*DPR;SC=r.width/410;VW=410;VH=r.height/SC}
addEventListener('resize',fit);
const hayaL=()=>supOf('haya')?2:S.inv.some(i=>i.j==='haya')?1:0; // 早駆：0なし 1持っている 2超神器
let g=null; // 現在の戦い
const P=()=>g.p;
function start(area,dg,loan,pro){if(KQ){if(KQ.go)KQ.go=0;else KQ=null}const Q=pro?null:GOQ;GOQ=null;document.querySelectorAll('.hint').forEach(e=>e.remove());if(!pro&&!SIM&&!has('dash'))S.waza=Object.assign({},S.waza,{dash:1});
  audio();mood='fight';LOAN=loan?Object.assign(makeItem(1,4,{j:loan}),{id:-1,lv:Math.max(5,S.lv)}):null;
  if(!OMK)OMQ=null;OMK=0;const st=calc();
  if(area>5||dg>5)loadC2();if(OMQ&&OMQ.b&&!IM['b'+OMQ.b])load('b'+OMQ.b,`art/b${OMQ.b}.webp`);
  g={tor:[],snk:0,kq:[],first:!S.clear[0]&&area===0,loan,area,dg,lv:stLv(area,dg),t:0,st,boon:{},p:{x:WW/2,y:WH*.62,hp:st.HP,face:1,ang:-1.57,at:0,inv:1,anim:0,sw:0,ult:0,after:0,still:0,combo2:0,guts:jv('guts',st.aw.guts),vx:0,vy:0},
    en:[],sh:[],ps:[],fx:[],num:[],dr:[],zn:[],tr:[],moons:[],later:[],wave:0,q:[],spawnT:0,kills:0,combo:0,ct:0,maxCombo:0,nf:50,fev:0,loot:[],gold:0,xp:0,lv0:LV(),shake:0,slow:0,stop:0,cam:{x:WW/2,y:WH*.6},over:0,call:null,tTur:0,tEr:3,mir:0,boss:null,wl:[],ki:0,mkN:0,om:OMQ,tano:R()<.22+dg*.02,frag:0,state:'play',flash:0,nj:[]};
  g.hy=!pro&&!g.om&&!g.first&&(S.clear[area]||0)>=dg?hayaL():0;if(g.hy&&!SIM)g.later.push({t:.5,f:()=>num(P().x,P().y-100,g.hy>1?'迅雷！':'早駆！','#ffe45e',1.7)});g.rf=(area>5||dg>5)?.1:dg>=3?.35:.6;if(!pro)delete document.body.dataset.pro;S.runs++;$('#toasts').innerHTML='';for(const q of['#cut','#cbt','#say','#vo','#pro','#bossbar','#bo','#jg','#ps','#dt'])$(q).hidden=true;if(TM&&TM.boss&&!pro&&!g.first)g.wave=3;if(g.om)g.wave=2;g.aim0=S.aim&&!hvJ(S.aim)?S.aim:null;{const y=!pro&&YK.at(area);if(y&&(!g.aim0||where(g.aim0).a!==area))g.aim0=y.j}g.fr0=g.aim0?S.frag[g.aim0]||0:0;if(Q)RB.set(Q);if(KQ)KADO.set();nextWave();show('battle');fit();hud(true);combos();{const l=law(area,dg);if(g.om&&!SIM)call(omTt(g.om),EL[g.om.w].c,2.4,l?l.n+'　'+l.d:'弱点「'+EL[g.om.w].n+'」');else if(l&&!SIM)call(dn(dg),'#c9a0ff',2.2,l.n+'　'+l.d)}
  {const o=!pro&&!SIM&&!g.te&&!g.kd&&kmRv();if(o)call('リベンジ','#ff5a4a',2,B[bKey(g)].n+'　'+(o.best<100?'あと '+o.best+'% だった':(o.n+1)+'度目の挑戦'));if(o){const ej=KR.on(area,dg)?KR.L(area).find(j=>KR.worn(j)):null,tp=ej?`「${JI.nm(JI.on(ej))}」　${EKI[ej].t}`:o.s?'こつ：'+o.s:TIPC[o.c]?'こつ：'+TIPC[o.c]:'';if(tp)g.later.push({t:2.1,f:()=>coach(tp)})};if(!o&&!pro&&!SIM&&!g.ev&&!g.fs&&!g.om&&!g.te&&!g.kd){if(rvDrop(B[area].j,area))call('狩り','#ffd85a',2.2,'主を倒すと「'+sn(B[area].j)+'」が必ず手に入る');else if(g.nuJ=KR.nuJ())call('狩り','#ffd85a',2.2,'「'+sn(g.nuJ)+'」を背負った'+((E.find(x=>x.j===g.nuJ)||{}).n||'獣')+'を、さがせ')}}
  if(!has('dash'))coach('指を置いて、動かすと歩く');else if(S.tut<2)coach('敵に向かって、すばやく はじこう！'),S.tut=1;
}
function nextWave(){
  g.wave++;if(g.wave>3){if(g.fs&&!g.fs.b){g.state='win';g.over=0;fuWin();sfx('lv');if(!SIM)call('越えた','#ffd85a',1.6,'節 '+g.fs.id);return}spawnBoss();return}
  if(g.first&&g.wave===3){g.wave=4;spawnBoss();return}
  if(g.wave===2)KR.nu();
  const a=A[g.area],n=g.first?15:g.om?34:[38,58,80][g.wave-1];
  for(let i=0;i<n;i++){const r=R();g.q.push(r<.58?a.e[0]:r<.82?a.e[1]:a.e[2])}
  if(g.first&&g.wave===1){g.q=g.q.slice(0,10).map(()=>a.e[0]);if(has('dash'))line();else{g.q=[];for(let i=0;i<8;i++)spawnE(a.e[0],P().x+Math.cos(i*.785)*(190+i*14),P().y+Math.sin(i*.785)*(200+i*14))}}
  if(g.wave===2&&g.tano)g.q.splice(6,0,11);
  {const lw=law(g.area,g.dg);if(lw&&lw.k==='ct'&&!g.pro)for(let i=0,m=Math.round(g.q.length*.4);i<m;i++)g.q.push(a.e[R()*3|0])}if(g.ev)g.q=g.q.map(()=>pick(EV.e));if(g.fs)g.q=fuQ(g.fs,g.wave);g.qn=0;g.spawnT=.2;if(!SIM){const w=$('#wv');w.classList.remove('big');void w.offsetWidth;w.classList.add('big')}}
const pw4=(a,g1,g2,g3,g4)=>l=>a*Math.pow(g1,Math.min(l,5)-1)*Math.pow(g2,clamp(l-5,0,19))*Math.pow(g3,clamp(l-24,0,36))*Math.pow(g4,Math.max(0,l-60));
const eHP0=pw4(34,1.56,1.14,1.142,1.105), eDM0=pw4(14,1.40,1.095,1.115,1.095);
const eHP=l=>{const G0=gNow();return NN()&&G0&&G0.mul?NHB*G0.mul:eHP0(l)}, eDM=l=>{const G0=gNow();return NN()&&G0&&G0.mul?NDB*G0.mul:eDM0(l)};
function line(){for(let i=0;i<5;i++)spawnE(A[g.area].e[0],clamp(P().x+95+i*34,80,WW-80),clamp(P().y-60-i*22,120,WH-90)).sit=1}
function spawnE(t,x,y){const d=E[t];if(x===undefined){const a=R()*TAU,r=rnd(190,290);x=P().x+Math.cos(a)*r;y=P().y+Math.sin(a)*r*1.25;if(x<MG||x>WW-MG)x=P().x-Math.cos(a)*r;if(y<MG+40||y>WH-MG)y=P().y-Math.sin(a)*r*1.25;x=clamp(x,MG,WW-MG);y=clamp(y,MG+40,WH-MG)}
  const h=eHP(g.lv)*d.hp;const e={sh:g.lv>=9&&t!==11&&!g.esc&&R()<(law(g.area,g.dg)?.k==='sh'?.9:Math.min(.62,.34+g.lv*.005))?1:0,t,d,x,y,hp:h,max:h,r:d.r,s:d.s*rnd(.94,1.08),st:0,cd:rnd(1,2.6),kx:0,ky:0,fl:0,born:.35,hitT:0,slow:0,frz:0,burn:0,face:1,ph:R()*9};
  if(d.pr&&g.fs){e.pr=d.pr;if(d.pr==='ko')e.sh=1}g.en.push(e);g.fx.push({k:'puff',x,y,t:0,d:.35,c:A[g.area].a});return e}
const bKey=r=>r.om&&r.om.b||r.area; // 主の鍵：ふだんは地の番号、今月の主は名前（m0）
function spawnBoss(){g.bu=P().ult;TG.boss();if(!g.kd&&!g.te&&!g.om&&!g.ev&&!g.fs&&!g.first){const o=(S.rvl||{})[rvK(g.area,g.dg)];if(o&&o.n&&!o.w&&o.mv){g.rvm=o.mv;g.rvn=o.mvn||0}}const shd=!!S.clear[g.area]&&!g.pro&&!g.om,bk=bKey(g),b=Object.assign({},B[bk]);if(g.ev)b.n='鋼の'+b.n.replace(/^.*?(?=[ァ-ヶー]+$)/,'');else if(g.om)b.n=(g.om.mo?'':'大物・')+b.n;else if(g.kd)b.n=TRI[g.kd-1].b;else if(shd)b.n+='の影';else if(g.first)b.n='手負いのゴウラ';g.bn=b.n;mood='boss';const h=eHP(g.lv)*(g.first?72:g.lv<3?75:kami()?(window.__HK||1200)*(1+.12*Math.max(0,g.dg-1)):g.fs||g.ev?215:BHP(g.area,g.dg)*(HB.can()?HB.hp(g.area,g.dg):1));
  const e={boss:1,shd,bi:bk,d:{d:1.5,n:b.n,hp:20,sp:62},x:WW/2,y:clamp(P().y-330,200,WH-200),hp:h,max:h,r:b.r*(g.om?1.12:1),s:b.s*(g.om?1.15:1),st:0,cd:1.8,kx:0,ky:0,fl:0,born:.9,hitT:0,slow:0,frz:0,burn:0,face:1,ph:0,br:0,brk:0,n:0,act:null,belly:0};
  if(g.fs&&g.fs.bp)e.pr=g.fs.bp;g.boss=e;g.en.push(e);HB.init(e);g.cam.look=1.6;call(g.area===5&&!shd&&!g.om?'仇の狼':b.n,b.col,2,g.om?`「${LAU[bk]}」`:g.kd?TRI[g.kd-1].c:shd?g.area>5?'神器に残った、神の影':'神器に残った、獣の影':'');if(g.call)g.call.bn=1;/* 名のりは「大きな名前 → 台詞」の順に1つずつ（同じ名前を3か所に出さない・重ねない） */if(!SIM&&!shd&&!g.om){const y=$('#say'),me=g;y.textContent=`「${ST[g.area][0]}」`;y.hidden=true;clearTimeout(g.sy);g.sy=setTimeout(()=>{if(g!==me||g.state!=='play'||!g.boss||g.boss.dead||g.boss.km||g.pro)return;if(g.call&&g.call.bn)g.call.d=Math.min(g.call.d,.12);{const c=cv.getBoundingClientRect();if(HB.py)y.style.setProperty('--sy',Math.round(c.top+(HB.py+15)*c.width/VW)+'px')}/* 炎の印（右上）の、すぐ下 */y.hidden=false;HB.pyN=0;/* 台詞の場所を、すぐ測る（技の名前を重ねない） */g.sy=setTimeout(()=>y.hidden=true,2100)},1400)};sfx('brk');g.shake=14;if(S.tut<4)setTimeout(()=>g&&!g.first&&!g.pro&&!g.fin&&S.tut<4&&!kmHas()&&coach('腹が光ったら、そこへ はじけ'),3500);
  $('#bossbar').hidden=false;$('#bossname').textContent=g.area===5&&!shd&&!g.om?'仇の狼':b.n}
// 画面の真ん中の大きな字。同じ言葉は、その戦いの2回目から小さく、上のほうに出す（敵と予告をかくさない）
const TNM=/^(奥義|天地一閃|天衣|刹那|燕返し|居合|兜割り|旋風|二の太刀|三の太刀)/;
function call(t,c,d=1.2,sub,y=.27){if(!SIM&&sub&&/いまだ|威力2倍/.test(sub)&&itoL().length)sub='主は、まだ糸に守られている';const k=t.replace(/[0-9]+/g,'#'),n=g.clN=g.clN||{},r=n[k]=(n[k]||0)+1,m=(r>1||HB.tri(g.boss)&&/^奥義|天地一閃|天衣|刹那/.test(t)/* 三連の間は、技の名前を小さく出す */)&&y===.27;/* 同じ技の名前は、3秒の間に2度出さない（合図や、数が変わる字は、いつも出す） */if(TNM.test(t)){const L=g.clT=g.clT||{},w=L[t];if(r>1&&w!=null&&g.t-w<3&&g.t>=w)return;L[t]=g.t;(g.wlT=g.wlT||{})[t]=g.t+LBG/* 大きく出した名前は、小さい札でも、しばらく出さない */}g.call={t,c,d:m?Math.min(d,.9):d,m:m?Math.min(d,.9):d,sub:m?'':sub,y:m?.17:y,z:m?.62:1}}
function num(x,y,v,c,big){for(const n of g.num)if(n.v===v&&n.t<.7&&typeof v==='string'&&/[^0-9.,万億兆京+-]/.test(v))return;/* 同じ字は、重ねて出さない */if(g.num.length>20){const i=g.num.findIndex(n=>!n.lab&&!n.hu);if(i>=0)g.num.splice(i,1)}g.num.push({x:x+rnd(-12,12),y,v,c,t:0,s:big||1,vx:rnd(-24,24)})}
// 傷の数字：続けて入った傷は、敵1体につき1つの数字にまとめる。雑魚の数字は、同じ時に出すのは NMX 個まで
const NMX=5;
function dmgN(e,v,cr,c){if(SIM)return;let n=e.nn;if(n&&g.t-n.t0<(e.boss?.5:.3)&&n.t<.7&&g.num.includes(n)){n.sum+=v;n.v=fe(n.sum);n.t=Math.min(n.t,.1);if(cr)n.c='#ffe45e';if(cr||e.boss)n.s=Math.min(1.7,Math.max(n.s,1.3)+.04);return}
  if(!e.boss&&g.num.filter(q=>q.sum!=null&&!q.bs).length>=NMX)return;n=e.nn={x:e.x+rnd(-8,8),y:e.y-e.r-8,v:fe(v),sum:v,c:cr?'#ffe45e':c,t:0,t0:g.t,s:cr?1.4:e.boss?1.3:1,vx:rnd(-14,14),bs:e.boss,k:e.nk||(e.nk=g.nk=(g.nk||0)+1)};g.num.push(n)}
function parts(x,y,c,n,sp=200,sz=5){if(SIM)return;for(let i=0;i<n&&g.fx.length<260;i++){const a=R()*TAU,v=rnd(.3,1)*sp;g.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:rnd(.25,.6),c,z:rnd(.5,1)*sz})}}
const elMul=(st,el)=>el?(1+st.el/100)*(weakOf(g.area,g.dg)===el?WKM:1):1;
function dashDmg(){const st=g.st;return st.ATK*2.6*(1+st.dash/100)*elMul(st,st.elm)*(1+(g.pwr||0))}
function hurtE(e,mult,o={}){
  if(e.dead||e.born>0&&!o.force&&e.boss||e.gd>0||e.km)return;const kr=g.kei?KEI.real(e,o):0;if(g.kei&&!kr)return KEI.hit(e,o);/* kr＝稽古で、本物の傷を見くらべる時（keiko2.js）。計算は同じで、ばらつきだけ切る */const st=g.st,p=P(),pw=st.pw,el=o.el===undefined?st.elm:o.el;
  let d=st.ATK*mult*(kr?1:rnd(.92,1.08))*elMul(st,el)*(1+(g.pwr||0));
  if(g.area>5){const k=e.boss?Math.max(.05,st.gm):Math.max(.2,Math.sqrt(st.gm));d*=k;if(k<.6&&!SIM&&e.boss&&!g.gmS&&g.t>6){g.gmS=1;num(e.x,e.y-e.r-30,'神格が足りない','#c9d8ff',1)}}
  const cr=!o.nocrit&&R()*100<st.crit;if(cr)d*=1.5+st.cd/100;
  if(e.ln&&!o.cut&&!o.zz){d*=e.tk?.55:.1;if(!e.tk&&!SIM&&R()<.1)num(e.x,e.y-e.r-20,'糸','#d9a0ff',1);if(o.mn&&!kr&&!S.tln&&has('spin')){S.tln=1;coach('紫の糸は「旋」で断つ')}}
  if(e.dk){d*=.06;if(!SIM&&R()<.2)num(e.x,e.y-e.r-24,'光る灯から','#ffd85a',1.1)}
  if(e.th&&!o.cr){d*=.1;if(!SIM&&R()<.3)num(e.x,e.y-e.r-26,'硬い！','#ff8a7a',1)}
  if(e.ar&&!o.cr&&!e.hs)d*=.5;if(el===3){HB.zap(e,mult,o);if(e.boss&&g.area===6&&e.act&&/^tide/.test(e.act.k)&&!(g.nmT>g.t))HB.namiB(e,HB.who(o,1),'雷が、水を伝った！')}
  if(e.sh){if(o.dash||o.smash){e.sh=0;crack(e)}else{d*=.08;if(!SIM&&R()<.25)num(e.x,e.y-e.r-20,'殻','#9fdcff',.9)}}
  if(e.frz>0&&pw.icefoot)d*=2;
  if(e.pr&&(!e.boss||g.fs)){const P_=PR[e.pr];if(P_.ok){const t=atkT(o,st,el);if(!t.all&&!P_.ok.some(k=>t[k])){d*=g.rf;if(!SIM&&R()<.04)num(e.x,e.y-e.r-24,P_.n+'　効きにくい',P_.c,1)}}}
  if(g.ev){if(st.tok)d*=EV.tokX;else{d*=EV.noX;if(!SIM&&R()<.05)num(e.x,e.y-e.r-24,'鉄','#c9d3dd',1)}}
  if(e.boss){d*=1+st.boss/100;if(e.hs){d*=HB.mul(e,o,el,mult);if(e.km)return}if(e.brk>0)d*=pw.t_x1?3.2:2;else{let bv=(o.brk||1)*mult*(1+st.brk/100)*1.05;if(e.hs)bv=HB.brk(e,o,bv);if(!kami())addBreak(e,bv);else if(o.dash){const u=g.t-(e.kt||0);e.kt=g.t;e.kb=Math.min(9,(e.kb===undefined?9:e.kb)+u*GBRK);const v=Math.min(bv,e.kb);e.kb-=v;addBreak(e,v)}}}
  if(e.boss&&g.first&&(!e.t50||e.belly>0))d=Math.min(d,Math.max(0,e.hp-e.max*.35));
  if(e.boss&&g.area===5&&!S.clear[5]&&!SIM){if(g.fin)return;if(d>=e.hp){e.hp=1;g.fin=1;g.stop=.2;sfx('brk');setTimeout(()=>{if(g&&g.fin===1&&g.state==='play')finale();else if(g&&g.fin===1)g.fin=0},260);return}}
  if(e.boss&&g.pro)d=Math.min(d,e.max*.032,e.hp-e.max*.2);
  let dh=d,gu=0;if(st.bm&&NN()){const B=st.ATK*(window.__NBUD||NBUD)*st.bm*(e.boss?1:1),c=B*1.5;e.bq=Math.min(c,(e.bq==null?c:e.bq)+B*(g.t-(e.bt==null?g.t:e.bt)));e.bt=g.t;dh=Math.min(dh,Math.max(0,e.bq));e.bq-=dh}if(e.boss&&kami()&&!e.p2)dh=Math.min(dh,Math.max(0,e.hp-e.max*.49));
  let lt=0;if(e.boss&&kmHas()&&!g.kmW){const v=Math.max(0,e.hp-e.max*kmV(e));if(dh>v){dh=v;lt=1}}
  if(e.boss&&HB.stg()){const v=SIS.cap(e);if(dh>=v){dh=v;HB.stay(e);if(v<1&&!(g.shW>g.t)){g.shW=g.t+1.6;if(!SIM)num(e.x,e.y-e.r-30,'まだだ','#ffe9a8',1.2)}if(v<1){e.fl=.05;return}}}
  if(kr){const d0=dh;dh=Math.min(dh,e.hp-1);e.hp-=dh;e.fl=.12;return KEI.dealt(e,dh,o,d0)}
  e.hp-=dh;e.fl=.09;if(g.snj)g.snh=(g.snh||0)+1;if((S.mez||g.mz)&&dh>0)MZ.hit(o,e);if(e.boss&&!e.km&&!e.p2&&!e.dead&&!g.first&&!g.pro&&e.hp>0&&e.hp<e.max*.5&&e.born<=0&&!(e.hs&&HB.hold(e)))bossP2(e);
  if(lt)(o.sum?o.sum.v+=d:dmgN(e,d,cr,EL[weakOf(g.area,g.dg)].c));else if(gu||kami()&&e.boss&&dh<1){if(gu&&!SIM&&!(g.gT>g.t)){g.gT=g.t+.7;num(e.x,e.y-e.r-8,'神の守り','#a9c4dc',1.1)}if(!S.tgu&&!SIM){S.tgu=1;coach(kmHas()?'神は硬い。大技を押し返して、崩せ！':'神は硬い。光る腹を貫いて、崩せ！')}}else if(o.sum)o.sum.v+=dh;else dmgN(e,dh,cr,el?EL[el].c:'#fff');
  g.p.ult=Math.min(100,p.ult+(o.noult||g.freeze>0?0:(kami()&&g.boss?.16:.42)*Math.min(2,mult)*(1+st.ult/100)));
  if(o.kx!==undefined&&!e.boss){e.kx+=o.kx;e.ky+=o.ky}
  if(el===1&&R()<.35)e.burn=2.5;if(el===2)e.slow=1.6;
  if(cr){sfx('crit');if(st.cx.raijin&&lit()&&!(g.rj>g.t)){g.rj=g.t+.28;cLab('raijin',e.x,e.y);const L=g.en.filter(q=>!q.dead&&dist(q,p)<420).sort(()=>R()-.5).slice(0,5);L.forEach((q,i)=>g.later.push({t:.04+i*.05,f:()=>{if(q.dead)return;g.fx.push({k:'bolt',x:q.x+30,y:q.y-460,x2:q.x,y2:q.y,t:0,d:.26,c:'#ffe45e',s:R()*99,w:2.6});sfx('zap');boom(q.x,q.y,72,4.4,'#ffe45e',3,1)}}))}if(pw.spark&&lit()&&!o.ch){MZ.as('spark',()=>chain(e,5,1.3*st.ak('spark')));if(e.hs&&!e.dead&&!(g.spkT>g.t)){g.spkT=g.t+.3;hurtE(e,1.6*st.ak('spark'),{el:3,nocrit:1,ch:1,ch2:1,k:'spark'})}}}else sfx('hit');
  if(!SIM&&g.fx.length<200)g.fx.push({k:'spark',x:e.x+rnd(-8,8),y:e.y+rnd(-14,6),a:R()*TAU,t:0,d:.14,c:el?EL[el].c:'#fff',z:cr?44:26});
  if(e.hp<=0)kill(e,o)}
function crack(e){sfx('ice');g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.4,c:'#9fdcff',z:100});parts(e.x,e.y,'#bfeaff',12,320,7);const x=e.x,y=e.y;g.later.push({t:.07,f:()=>{g.fx.push({k:'boom',x,y,t:0,d:.3,c:'#7fd0ff',z:92});for(const q of[...g.en])if(!q.dead&&!q.boss&&Math.hypot(q.x-x,q.y-y)<92+q.r)hurtE(q,1.9,{nocrit:1,ch:1,ch2:1,noult:1,dash:1,ck:1})}})}
const KZW={iai:'居合で、主がくずれた　威力2倍',jin:'神速で、主がくずれた　威力2倍',mk:'見切りで、主がくずれた　威力2倍',back:'燕返しで、主がくずれた　威力2倍',wa:'耐えきって、主がくずれた　威力2倍'}; // 主をくずした技（第17版。起きた時だけ言う）
function addBreak(e,v){if(e.brk>0||g.pro||e.km||kmHas()&&kmFl(e))return;if(e.hs&&(HB.hold(e)||g.khH)){e.br=Math.min(99,e.br+v);return}e.br+=e.hs?v*HB.oq()*(e.ttT>0&&v<20?.2:1):v;if(e.br>=100){const by=g.brT===g.t&&g.brBy||'';HB.te('kz',{by});e.br=0;e.brk=e.brM=e.hs?3.2*HB.oq():4.2;e.op=0;e.act=null;e.belly=0;if(g.hz)g.hz=[];g.zn=g.zn.filter(z=>!z.own);call('崩し！','#ffd85a',1.2,KZW[by]||'威力2倍の好機');sfx('brk');g.shake=18;g.stop=.16;g.slow=.35;parts(e.x,e.y,'#ffd85a',34,420,8);g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c:'#ffd85a',z:230})}}
function kill(e,o){if(e.dead)return;if(g.st.pw.haya&&!e.boss){g.hyn=Math.min(20,(g.hyn||0)+1);g.hyt=3;MZ.pw('haya',null,'倒すたび、強くなる')}if(e.pr==='so'&&!e.boss&&(e.rv||0)<PR.so.rv){const el=o&&o.el!==undefined?o.el:g.st.elm;if(el!==1){e.rv=(e.rv||0)+1;e.hp=e.max*.5;e.born=.35;e.sh=0;if(!SIM){g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.45,c:PR.so.c,z:120});num(e.x,e.y-e.r-24,'よみがえった',PR.so.c,1.1)}return}}e.dead=1;if(g.mz||S.mez)MZ.kl(e,o||{});const p=P(),st=g.st,pw=st.pw;g.kills++;g.combo++;g.ct=3;g.maxCombo=Math.max(g.maxCombo,g.combo);if(g.combo===g.nf&&g.state==='play'){g.nf+=g.nf<100?50:100;g.fev=5;call(g.combo+'連斬','#ff6a4d',1.3,'攻撃が速くなる');sfx('lv');sfx('ult');g.flash=.3;g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.6,c:'#ff6a4d',z:260})}
  if(e.tk)g.cutBy=HB.who(o||{},(o||{}).el===3);if(e.boss){g.finBy=HB.who(o||{});g.finN=TG.tag(g.finBy);bossDie(e);if(!SIM&&g&&!g.pull&&!e.gn)bcut(e,o);return}
  if(!g.esc)S.dex[e.t]=(S.dex[e.t]||0)+1;sfx('kill');if(!SIM&&g.fx.filter(f=>f.k==='cut').length<14)g.fx.unshift({k:'cut',x:e.x,y:e.y+e.r*.75,t:0,d:.42,c:'#fff',i:'e'+e.t,s:e.s,face:e.face,a:o.kx!==undefined?Math.atan2(o.ky,o.kx):rnd(-.6,.6),vx:(o.kx||0)*.9,vy:(o.ky||0)*.9});parts(e.x,e.y,EL[o.el||st.elm]?.c||'#fff',9,230,6);g.fx.push({k:'puff',x:e.x,y:e.y,t:0,d:.3,c:'#ffffff'});
  p.hp=Math.min(st.HP,p.hp+st.HP*.0035*st.heal);
  p.ult=Math.min(100,p.ult+1.1*(1+st.ult/100));
  if(!g.esc)gain(2.6*Math.pow(1.075,xpL()-1)*Math.sqrt(e.d.hp));
  if(e.nu){KR.nuDie(e);return}if(g.te)return;
  // ドロップ
  const b=B.length;if(!g.esc)S.pity[e.t]=(S.pity[e.t]||0)+1;
  const tan=e.t===11;
  if(!g.esc){if(R()<jRate(tan,jd(g.area,g.dg),st.luck)*(tan?1.2:1)*aimX(e.d.j)*wkX(e.d.j)||S.pity[e.t]>=(tan?PITYB:PITY)){S.pity[e.t]=0;dropItem(e.x,e.y,makeItem(g.lv,4,{j:e.d.j}))}
  else{const n=tan?3:R()<ITEM_RATE*(o.dash?2:1)*(1+st.luck/300)?1:0;for(let i=0;i<n;i++)dropItem(e.x,e.y,makeItem(g.lv,rollR(tan)))}}
  if(R()<.045)g.dr.push({h:1,x:e.x,y:e.y,vx:rnd(-40,40),vy:rnd(-60,20),t:0});
  const gn=(tan?16:R()<(pw.gold?1:.4)?1:0)*(st.aw.gold>3?2:1);for(let i=0;i<gn;i++)g.dr.push({g:Math.ceil((1+g.lv*.22)*(tan?1.5:1)),x:e.x,y:e.y,vx:rnd(-120,120),vy:rnd(-120,120),t:0});
  const KOK=!NN()||!(o&&(o.chn||o.k==='soul'||o.k==='shard'))&&kTok();
  if(KOK&&pw.sun&&lit()&&!g.esc0&&++g.snk>=jv('sun',st.aw.sun)&&!(g.snT>g.t)){g.snk=0;g.snT=g.t+.35;KF.sun({x2:e.x,y2:e.y},st.cx.nissho?2:1,st.ak('sun'));if(st.cx.nissho)cLab('nissho',e.x,e.y)}
  if(KOK&&pw.soul&&lit()){const n=near(e.x,e.y,420,e);if(n&&st.cx.hyakki)cLab('hyakki',e.x,e.y);if(n)for(let i=0;i<(st.cx.hyakki?4:1)*jv('soul',st.aw.soul)*(e.lamp||e.gr||e.tk?3:1);i++)g.ps.push({k:'soul',x:e.x,y:e.y,vx:rnd(-160,160),vy:rnd(-160,160),sp:430,tg:n,m:2.6*st.ak('soul'),el:1,c:'#7fb8ff',r:14,l:2})}
  {const h4=st.hhs.find(h=>h.i===4);if(KOK&&h4&&lit())for(let q=h4.sup?3:2;q--&&g.moons.length<(h4.sup?36:20);)g.moons.push({a:R()*TAU,l:8,h:{},hh:1})}
  if(KOK&&pw.moon&&lit()&&g.moons.length<jv('moon',st.aw.moon))g.moons.push({a:R()*TAU,l:10,h:{}});
  if(KOK&&pw.shatter&&lit()&&(e.frz>0||e.slow>0)){sfx('ice');const ns=jv('shatter',st.aw.shatter);for(let i=0;i<ns;i++){const a=i/ns*TAU+R();g.ps.push({k:'shard',x:e.x,y:e.y,vx:Math.cos(a)*520,vy:Math.sin(a)*520,m:1.2*st.ak('shatter'),el:2,c:'#bff0ff',r:13,l:.42,pc:9,h:{}})}}
}
function rollR(boss){const q=dropTab(jd(g.area,g.dg),g.st.luck,boss);let x=R(),r=0;for(;r<3&&x>q[r];r++)x-=q[r];if(g.st.pw.t_x3&&r<3&&R()<.25)r++;return r}
function dropItem(x,y,it){if(!SIM){PD.put(it);if(it.j)save()}const a=R()*TAU;g.dr.push({it,x,y,vx:Math.cos(a)*90,vy:Math.sin(a)*90,t:0});const d=g.dr[g.dr.length-1];d.hop=1;d.vx*=1.5;d.vy*=1.5;sfx('drop',it.r);if(SIM)return;if(it.r>=3){g.slow=Math.max(g.slow,it.j?.7:.38);g.shake=Math.max(g.shake,it.j?14:7);g.fx.push({k:'ring',x,y,t:0,d:.6,c:RAR[it.r].c,z:it.j?260:170})}if(it.j){g.stop=.1;g.flash=.5}}
/* とどめ：主の体は、すぐには消えない。白く止まる → 斬った向きに2つに分かれる → 色の粉になって散る（第14版。待ち時間は、前と同じ） */
function bcut(e,o){const p=P(),D=p.dash,a=D&&(D.x2-D.x||D.y2-D.y)?Math.atan2(D.y2-D.y,D.x2-D.x):o&&o.kx!==undefined&&(o.kx||o.ky)?Math.atan2(o.ky,o.kx):Math.atan2(e.y-p.y,e.x-p.x);g.fx.unshift({k:'bcut',x:e.x,y:e.y+e.r*.75-(e.z||0),t:0,d:.62,c:B[e.bi].col,i:'b'+e.bi,s:e.s,face:e.face,a})}
function bossDie(e){g.tg=TG.snap(g);if(g.te||g.rd)return RB.win(e);const b=B[e.bi];if(!SIM)$('#coach').hidden=$('#say').hidden=true;g.state='win';g.over=0;g.sh=[];g.zn=[];g.slow=1.3;g.stop=.25;g.shake=26;g.flash=.8;sfx('brk');sfx('boom');parts(e.x,e.y,b.col,60,560,10);parts(e.x,e.y,'#ffffff',30,360,7);
  for(const o of g.en)if(!o.boss&&!o.dead){o.dead=1;parts(o.x,o.y,'#fff',6)}
  S.dex['b'+e.bi]=(S.dex['b'+e.bi]||0)+1;gain(70*Math.pow(1.075,xpL()-1));if(g.ev){evWin(e);return}if(g.fs){fuBoss(e);return}dayWin();sqWin(g);if(g.om){rvGot(g);(g.om.mo?moWin:omWin)(e);return}
  const k='b'+e.bi;S.pity[k]=(S.pity[k]||0)+1;g.frag++;if(g.first)g.frag=Math.max(3,g.frag+1);else g.frag*=wkX(b.j);const no=!!(g.esc||g.fin),F=g.frP=KR.plan(b.j,g.frag,{no,ten:S.pity[k]>=PITYB,pr:!no&&(rvCol(b.j,g.area)||nJ()<1&&A.filter((_,i)=>i!==g.area&&S.clear[i]).length>2)});KR.put(F);g.frag=F.gain;
  const L=[];if(!g.fin&&(F.why&&F.why!=='ten'||R()<jRate(1,jd(g.area,g.dg),g.st.luck)*aimX(b.j)*wkX(b.j)||S.pity[k]>=PITYB)){S.pity[k]=0;const it=makeItem(g.lv,4,{j:b.j});(g.frq=g.frq||{})[it.id]=F;if(SIM)L.push(it);else if(F.why==='frag'&&!g.kd){/* 欠片が15そろった：この場で受け取って、戦果の画面で、棒が満ちる所からよみがえるまでを見せる（とちゅうで閉じたら、つぎに開いた時に知らせる＝S.pdN） */F.it=it.id;S.pdN=[...(S.pdN||[]),it.id];getItem(it,1)}else{PD.pull({x:clamp(e.x,90,WW-90),y:clamp(e.y,160,WH-190),it,t:0,bi:e.bi,f:e.face});mood='quiet'}}
  if(!g.fin&&!g.esc&&!g.first&&!g.trial&&HH[e.bi]){const hr=hhRate(g.dg);if(R()<hr){S.hh=Object.assign({},S.hh);const n=S.hh[e.bi]=(S.hh[e.bi]||0)+1;if(!S.hqs)S.hqs=[null,null];if(!S.hqs.includes(e.bi)){const z=S.hqs.indexOf(null);if(z>=0)S.hqs[z]=e.bi}g.hhG={i:e.bi,n,r:hr};if(SIM)g.hhS=1;save()}}
  const n=3+(R()<.5?1:0)+(g.dg>2?1:0);for(let i=0;i<n;i++)L.push(makeItem(g.lv,rollR(1),S.runs<3&&i===0?{k:'w'}:{}));
  if((S.clear[g.area]||0)<1&&!L.some(i=>i.r>=3))L[0]=makeItem(g.lv,3,{k:'w'});
  if(g.pf&&S.seek&&S.seek.k){S.seek.n=(S.seek.n||0)+1;if(S.seek.n>=3){S.seek.n=0;const it=makeItem(g.lv,3,{k:S.seek.k});L.push(it);g.sk=1}}
  if(g.first)L.splice(2);if(!SIM)PD.put(L);
  if(g.pull)g.pull.L=L;else L.forEach((it,i)=>g.later.push({t:.5+i*.16,f:()=>dropItem(e.x,e.y,it)}));
  for(let i=0;i<18;i++)g.later.push({t:.3+i*.03,f:()=>g.dr.push({g:Math.ceil(2+g.lv*.4),x:e.x,y:e.y,vx:rnd(-260,260),vy:rnd(-260,260),t:0})});
  if((S.clear[g.area]||0)<g.dg&&g.dg<mxD(g.area))g.nd=g.dg+1;if((S.clear[g.area]||0)<g.dg){g.nw=1;addGy(dgGy(g.dg),'主をはじめて討伐')}S.hi=Math.max(S.hi||0,g.lv);S.clear[g.area]=Math.max(S.clear[g.area]||0,g.dg);{const m=S.inv.find(i=>i.j==='mumei');if(m&&g.area>5){const a0=m.aw||0;muUp();if((m.aw||0)>a0&&!SIM)g.later.push({t:2.8,f:()=>call('無銘が目を覚ます','#9ff6ff',2.4,'覚醒 '+'◆'.repeat(m.aw)+'◇'.repeat(4-m.aw))})}}g.fin?call('届いた','#dfe6ff',2.4):call('討伐','#ffd85a',2.2,g.bn||b.n);if(g.call)g.call.wn=1;rvGot(g);if(g.kd&&!SIM)KADO.got(g);save()}
function gain(x){g.xp+=x;S.xp+=x;while(S.lv<MAXLV&&S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;const f=P().hp/g.st.HP;g.st=calc(S.eq,g.boon);P().hp=Math.min(g.st.HP,(f+.35)*g.st.HP);sfx('lv');g.fx.push({k:'ring',x:P().x,y:P().y,t:0,d:.6,c:'#ffd85a',z:190});num(P().x,P().y-70,'レベル '+S.lv,'#ffd85a',1.5);num(P().x,P().y-44,'特性 +1','#9ff0d0',1.1);MIY.lv()}if(S.lv>=MAXLV)while(S.xp>=kNeed()){S.xp-=kNeed();S.kw=(S.kw||0)+1;if(LV()%10===0)addGy(30,'レベル10ごと');const f=P().hp/g.st.HP;g.st=calc(S.eq,g.boon);P().hp=Math.min(g.st.HP,(f+.35)*g.st.HP);sfx('lv');g.fx.push({k:'ring',x:P().x,y:P().y,t:0,d:.6,c:'#b8ffe0',z:200});num(P().x,P().y-70,'レベル '+LV(),'#ffd85a',1.6);num(P().x,P().y-44,LV()%10===0?'特性 +1　福玉 +30':'特性 +1','#7dffb0',1.1);MIY.lv(LV()%10===0?30:0)}}
const near=(x,y,r,not)=>{let b=null,m=r*r;for(const e of g.en){if(e.dead||e===not||e.born>.2)continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<m){m=d;b=e}}return b};
/* 天焔の「道に残る炎」だけ：同じ主に、何本もの道が重なっている間は、1本目はそのまま、2本目から半分ずつ軽くなる（第10版）。雑魚・初爆・終点の爆発・ほかの神器・六柱（HB.mul が見る）には、かからない。
   前は、弾くたびに2.1秒ぶんの炎が足され、6本ぶんがまるごと主に入った＝火に弱くない主でも、いちばん速かった */
const TEN=[1,.5,.25,.12,.06,.03],TENW=.36;
function tenB(e,id){if(!e.boss||e.hs)return 1;const L=e.tnL=(e.tnL||[]).filter(q=>g.t-q.t<TENW);let i=L.findIndex(q=>q.id===id);if(i<0)i=L.push({id,t:0})-1;L[i].t=g.t;return TEN[Math.min(TEN.length-1,i)]}
/* 天焔の「初爆4つ・終点3つ」（第11版）：ひと振りの爆発が、同じ主に何発も重なる時だけ、覚醒で増えたぶんが1発ごとに軽くなる。1発目はまるごと。もとの焔喰のぶん（1倍）は、何発目でもそのまま＝未覚醒の強さは変わらず、覚醒するほど必ず強くなる。
   雑魚・六柱・大噴火には、かからない。合体技「影炎」にも同じ決まり（影の太刀1つを、ひと振りと数える）。前は、特性を育てると7発が主1体に入りきり、弱点でない主でも、いちばん速かった（日輪の座 50.4秒。氷の大海嘯は 58.0秒） */
const TNK=[1,.4,.2,.1,.05];
function tenK(e,id){if(!e.boss||e.hs||!g.st.aw.blast)return 1;const L=e.tkL=(e.tkL||[]).filter(q=>g.t-q.t<1.2);let q=L.find(q=>q.id===id);if(!q)L.push(q={id,n:0});q.t=g.t;return TNK[Math.min(TNK.length-1,q.n++)]}
function boom(x,y,r,m,c,el,q,xo){g.fx.push({k:'boom',x,y,t:0,d:.32,c,z:r,el});if(!q)sfx('boom');g.shake=Math.max(g.shake,q?2:5);for(const e of [...g.en])if(!e.dead&&Math.hypot(e.x-x,e.y-y)<r+e.r)hurtE(e,typeof m==='function'?m(e):m,{el,nocrit:q,ch:1,ch2:1,noult:q,...xo})}
function chain(e,n,m){const h=new Set([e]);let c=e;sfx('zap');for(let i=0;i<n;i++){let b=null,bd=230**2;for(const o of g.en){if(o.dead||h.has(o))continue;const d=(o.x-c.x)**2+(o.y-c.y)**2;if(d<bd){bd=d;b=o}}if(!b)break;h.add(b);g.fx.push({k:'bolt',x:c.x,y:c.y-12,x2:b.x,y2:b.y-12,t:0,d:.2,c:'#ffe45e',s:R()*99});hurtE(b,m,{el:3,nocrit:1,ch:1,ch2:1});c=b}return h.size>1}

/* --- 神器の技（第二章の神器と、無銘が使う） --- */
const SHU=.3,/* 阿修羅（超神器の修羅）は、無傷でも3割の力が出て、体力が3割まで減ると最大になる（第9版。前は、無傷でもつねに最大＝どの主にも、ほかの鎧の2〜3倍速く、選ぶ意味が消えていた） */WAKET=2,GOM=.75,GBRK=7.5,GHF=.085,GPI=.1,GHM=.04,lit=()=>g.t<(g.wk||0),wake=()=>{g.wk=g.t+WAKET},kami=()=>!g.pro&&(g.area>5||g.dg>5); // はじくと、神器がしばらく目をさます
const nl=(x,y,r,n)=>g.en.filter(e=>!e.dead&&e.born<.2&&Math.hypot(e.x-x,e.y-y)<r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n);
const img=(i,m,x,y,z,d,o)=>{if(!SIM&&g.fx.length<240)g.fx.push({k:'img',i,m,x,y,z,t:0,d,...o})};
const hhK=h=>(h.sup?3:1.6)*(1+g.st.jk/100)*(S.lord?1.2:1);
function hhDash(D,d,m){for(const h of g.st.hhs)hhD1(h,D,d,m)}
function hhD1(h,D,d,m){const k=hhK(h),p=P(),X=p.x,Y=p.y,sp=h.sup;
  switch(h.i){
  case 0:{const w=(r,q,c)=>g.later.push({t:c,f:()=>{g.shake=Math.max(g.shake,18);g.fx.push({k:'ring',x:X,y:Y,t:0,d:.5,c:'#ff9a5a',z:r});parts(X,Y,'#c8763a',22,520,8);boom(X,Y,r,q*k,'#ff7a3a',0)}});w(250,9,0);w(340,7,.2);if(sp){w(440,7,.4);w(540,6,.6)}break}
  case 1:{const R0=sp?720:460;sfx('ice');g.flash=Math.max(g.flash,.18);g.fx.push({k:'ring',x:X,y:Y,t:0,d:.55,c:'#bff4ff',z:R0});for(const e of [...g.en])if(!e.dead&&dist(e,p)<R0+e.r){if(!e.boss)e.frz=2.6;hurtE(e,7*k,{el:2,nocrit:1,ch:1})}g.later.push({t:.55,f:()=>{sfx('brk');g.fx.push({k:'ring',x:X,y:Y,t:0,d:.4,c:'#e8fbff',z:R0*.8});for(const e of [...g.en])if(!e.dead&&(e.frz>0||e.boss&&dist(e,p)<R0+e.r))hurtE(e,(sp?6:4)*k,{el:2,nocrit:1,ch:1})}});break}
  case 3:{const n=sp?10:6;for(let i=0;i<n;i++){const f=i/(n-1),x=D.x+(D.x2-D.x)*f,y=D.y+(D.y2-D.y)*f;g.later.push({t:i*.04,f:()=>boom(x,y,88,2.4*k,'#ff5a1a',1,i>0)});if(sp)g.later.push({t:.6+i*.04,f:()=>boom(x,y,110,2*k,'#ffb02a',1,i>0)})}break}
  case 5:{const L=Math.hypot(D.x2-D.x,D.y2-D.y)||1,a0=Math.atan2(D.y2-D.y,D.x2-D.x);for(const q of sp?[-.64,-.32,.32,.64]:[-.32,.32]){const a=a0+q,x2=D.x+Math.cos(a)*L,y2=D.y+Math.sin(a)*L;g.later.push({t:.05,f:()=>{g.tr.push({x:x2,y:y2,t:0,f:p.face,c:1});slash(D.x,D.y,x2,y2,m*1.2)}})}break}
  case 6:KF.tide(D,sp?12:6,k);break;
  case 7:KF.gale(D,sp?4:2,k*1.4);break;
  case 8:KF.thorn(D,sp?16:10,k,sp);break;
  case 10:g.later.push({t:.22,f:()=>{g.tr.push({x:D.x,y:D.y,t:0,f:-p.face,c:1});slash(D.x2,D.y2,D.x,D.y,m*1.5);KF.warp(D,sp?10:4,k)}});break;
  case 11:if(!(g.hsT>g.t)){g.hsT=g.t+(sp?.6:1.2);KF.sun(D,sp?3:1,k*1.4)}break}}
function hhTick(dt){for(const h of g.st.hhs)hhT1(h,dt)}
function hhT1(h,dt){const k=hhK(h),p=P();
  if(h.i===2){g.hT=(g.hT===undefined?.4:g.hT)-dt;if(g.hT<=0){g.hT=h.sup?.55:1.1;const e=pick(nl(p.x,p.y,520,6));if(e)KF.chain({x2:e.x,y2:e.y},0,k*1.4)}}
  if(h.i===9){g.hF=(g.hF===undefined?.6:g.hF)-dt;if(g.hF<=0&&g.en.length){g.hF=h.sup?1:2;KF.fist({x2:p.x,y2:p.y},h.sup?3:2,k*.9)}}}
const KF={
  tide(d,q,k){const a=d.y===undefined?R()*TAU:Math.atan2(d.y2-d.y,d.x2-d.x);for(let i=0;i<q;i++){const b=a+i*TAU/q;g.ps.push({k:'wave',x:d.x2,y:d.y2,vx:Math.cos(b)*520,vy:Math.sin(b)*520,m:1.7*k*(q>1?.6:1),el:2,c:'#5ac8ff',r:58,l:.72,pc:99,h:{}})}sfx('ice');g.shake=Math.max(g.shake,6)},
  gale(d,q,k){for(let i=0;i<q&&g.tor.length<9;i++)g.tor.push({x:d.x2+rnd(-50,50)*!!i,y:d.y2+rnd(-50,50)*!!i,l:3.2,m:.62*k,t:R()*.2,ph:R()*9,j:g.by==='j:kaze'})},
  thorn(d,q,k,two){nl(d.x2,d.y2,270,q).forEach((e,i)=>g.later.push({t:.22+i*.05,f:()=>{const x=e.x,y=e.y,b=(z,m)=>{img('x2','grow',x,y,z*2.5,.5,{a:R()*6});boom(x,y,z,m*k,'#ff3a5a',1,1,{mz:'thorn'})};b(66,1.25);if(two)g.later.push({t:.45,f:()=>b(108,1)})}}))},
  // 骨の拳（第9版）：いちばん敵が固まっている所へ落ちる。ねらうのは、落とすその時（疾走で斬った敵の、跡に落とさない）。o.arm＝骸の腕の拳：殻を砕き、まとめて跳ね上げて、体勢を崩す
  fist(d,q,k,o={}){const hit=[];let n=0,ht=0;const en=v=>{if(v)ht=1;if(o.arm&&++n===q&&!ht)g.tFi=Math.min(g.tFi,.2)};/* ひとつも当たらなかった拳は、使った事にしない：次の敵が来たら、すぐ落ちる（強い装備では、落ちるまでの間に、ほかの技が敵を倒してしまう） */for(let i=0;i<q;i++)g.later.push({t:(o.arm?FIST.w:0)+i*.16,f:()=>{const c=FIST.at(d,hit);if(!c)return en();hit.push(...c.L);let{x,y}=c;img('x3','drop',x,y+26,230,.5);const X=g.fx[g.fx.length-1],Q=X&&X.i==='x3'?X:null;g.later.push({t:.13,f:()=>{if(o.arm&&!FIST.on(x,y).length){const c2=FIST.at(d,hit);if(c2){x=c2.x;y=c2.y;if(Q){Q.x=x;Q.y=y+26}}}/* 落ちるまでの0.13秒に、ねらった敵が ほかの技で消えていたら、いま いちばん固まっている所へ落とす（空振りを減らす） */g.shake=Math.max(g.shake,15);if(o.arm)en(FIST.hit(x,y,k));else boom(x,y,118,4.6*k,'#a04aff',0,0,{mz:'fist'});if(g.st.cx.mukuro){cLab('mukuro',x,y);KF.thorn({x2:x,y2:y},4,g.st.ak('thorn')*.8)}}})}})},
  // 鏡渡り（第9版）：まわりの敵のうち、弱っている敵から斬る（前は近い順＝疾走で斬ったばかりの敵ばかり）。o.arm＝鏡渡りの靴：仕留めるたび、もう1体へ跳ぶ（おまけは、もとの数まで）。雑魚には、弱っているほど深く入る（最大2倍）
  warp(d,q,k,o={}){const A0=nl(d.x2,d.y2,400,40).sort((a,b)=>(a.boss?0:a.hp/a.max)-(b.boss?0:b.hp/b.max)),L=A0.slice(0,q).sort((a,b)=>Math.hypot(a.x-d.x2,a.y-d.y2)-Math.hypot(b.x-d.x2,b.y-d.y2)),M=o.arm?A0.slice(q):[];let px=d.x2,py=d.y2,ex=o.arm?q:0,wt=L.length,ko=[];const end=()=>{if(!--wt&&o.arm)warpN(ko)},go=e=>{const a=Math.atan2(e.y-py,e.x-px);g.tr.push({x:e.x,y:e.y,t:0,f:Math.cos(a)<0?-1:1,c:1});g.fx.push({k:'slash',x:px,y:py-8,x2:e.x+Math.cos(a)*50,y2:e.y+Math.sin(a)*50-8,t:0,d:.26,c:'#d0a8ff',z:.8});img('x5','hit',e.x,e.y-12,120,.22,{a:R()*6});px=e.x;py=e.y;sfx('cut',1);if(e.dead)return end();hurtE(e,1.9*k*(o.arm&&!e.boss?2-e.hp/e.max:1),{dash:1,ch:1,big:1});if(e.dead){if(!e.boss)ko.push([e.x,e.y,g.t]);if(ex>0){let n=null;while(M.length&&!n){const c=M.shift();if(!c.dead)n=c}if(n){ex--;wt++;g.later.push({t:.06,f:()=>go(n)})}}}end()};L.forEach((e,i)=>g.later.push({t:.06+i*(q>5?.03:.055),f:()=>go(e)}))},
  sun(d,q,k){for(let i=0;i<q;i++){const e=pick(nl(d.x2,d.y2,330,8))||{x:d.x2,y:d.y2};g.later.push({t:i*.18,f:()=>{const x=e.x,y=e.y;img('x4','fall',x,y,250,.62);g.later.push({t:.3,f:()=>{g.shake=Math.max(g.shake,17);g.flash=Math.max(g.flash,.16);boom(x,y,165,5*k,'#ff9a2a',1,0,{mz:'sun'});img('x7','ring',x,y,420,.4)}})}})}},
  chain(d,q,k){nl(d.x2,d.y2,430,6).forEach((e,i)=>g.later.push({t:i*.04,f:()=>{g.fx.push({k:'bolt',x:e.x+30,y:e.y-460,x2:e.x,y2:e.y,t:0,d:.26,c:'#ffe45e',s:R()*99,w:2.6});sfx('zap');boom(e.x,e.y,76,1.7*k,'#ffe45e',3,1,{mz:'chain'})}}))},
  dragon(d,q,k){for(let i=0;i<8;i++){const a=i*TAU/8;g.ps.push({k:'dragon',x:d.x2,y:d.y2,vx:Math.cos(a)*600,vy:Math.sin(a)*600,m:1.3*k,el:1,c:'#ffb03a',r:32,l:.6,pc:99,h:{}})}},
  star(d,q,k){nl(d.x2,d.y2,430,7).forEach((e,i)=>g.later.push({t:i*.05,f:()=>{g.fx.push({k:'slash',x:e.x+130,y:e.y-380,x2:e.x,y2:e.y,t:0,d:.26,c:'#ffe9a0',z:.8});boom(e.x,e.y,80,1.4*k,'#ffd85a',3,1,{mz:'star'})}}))},
  blast(d,q,k){for(let i=0;i<5;i++)g.later.push({t:i*.05,f:()=>boom(d.x+(d.x2-d.x)*(i+.5)/5,d.y+(d.y2-d.y)*(i+.5)/5,96,1.9*k,'#ff7a3a',1,i%2,{mz:'blast'})})},
  shatter(d,q,k){sfx('ice');g.fx.push({k:'ring',x:d.x2,y:d.y2,t:0,d:.5,c:'#bff0ff',z:300});for(let i=0;i<16;i++){const a=i/16*TAU;g.ps.push({k:'shard',x:d.x2,y:d.y2,vx:Math.cos(a)*540,vy:Math.sin(a)*540,m:1.5*k,el:2,c:'#bff0ff',r:15,l:.5,pc:9,h:{}})}},
  moon(d,q,k){for(let i=0;i<4&&g.moons.length<24;i++)g.moons.push({a:i*1.57+R(),l:6,h:{}})},
  soul(d,q,k){for(let i=0;i<8;i++){const e=near(d.x2,d.y2,420);if(e)g.ps.push({k:'soul',x:d.x2,y:d.y2,vx:rnd(-260,260),vy:rnd(-260,260),sp:470,tg:e,m:1.8*k,el:1,c:'#7fb8ff',r:14,l:2})}},
  erupt(d,q,k){nl(d.x2,d.y2,380,6).forEach((e,i)=>g.later.push({t:i*.06,f:()=>boom(e.x,e.y,92,2*k,'#ff6a2a',1,i>1,{mz:'erupt'})}))}};
const KO=['blast','chain','tide','star','gale','dragon','sun','shatter','warp','erupt','thorn','soul','fist','moon'],KN={blast:'焔',chain:'雷',tide:'潮',star:'星',gale:'風',dragon:'龍',sun:'陽',shatter:'氷',warp:'鏡',erupt:'噴',thorn:'茨',soul:'魂',fist:'骸',moon:'月'};
// 骸の腕の拳：密集した敵を、まとめて叩き潰す。w＝弾いてから落とすまでの間（疾走の斬り 0.13秒のあと）
// 鏡渡りで続けて仕留めた時（3体から）だけ、通った道の残像と、本当に倒した数を短く出す（ko＝倒した所の順）。1〜2体の時は、何も出さない
const KNJ=n=>{const k='〇一二三四五六七八九';return n<10?k[n]:n<20?'十'+(n>10?k[n-10]:''):n<100?k[n/10|0]+'十'+(n%10?k[n%10]:''):String(n)};
function warpN(ko){const n=ko.length;if(n<3||SIM)return;g.wpN=Math.max(g.wpN||0,n);if(g.wpT>g.t&&n<=g.wpL)return;g.wpT=g.t+1.6;g.wpL=n;const calm=window.KG&&KG.calm();g.fx.push({k:'wp',L:ko.map(q=>[q[0],q[1]-8]),x:ko[n-1][0],y:ko[n-1][1],t:0,d:calm?.3:.42,c:'#d0a8ff'});wLab(KNJ(n)+'連・'+JI.nm(JI.on('yata'))+'！','#e2c8ff')}
const FIST={w:.15,R:118,
 // ねらい：半径の中に、いちばん多くの敵が入る所（同じなら、カイの近く）。もう叩いた敵は、あと回し
 at(d,hit=[]){const p=P(),A0=g.en.filter(e=>!e.dead&&e.born<.2&&Math.hypot(e.x-p.x,e.y-p.y)<430);let L=A0.filter(e=>!hit.includes(e));if(!L.length)L=A0;let b=null,m=-1;for(const e of L){const C=L.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)<100+q.r*.5),v=C.reduce((a,q)=>a+(q.boss?3:1),0)-Math.hypot(e.x-p.x,e.y-p.y)/900;if(v>m){m=v;b=C}}if(!b)return null;const B=b.find(e=>e.boss),n=b.length;return{L:b,x:B?B.x:b.reduce((a,e)=>a+e.x,0)/n,y:B?B.y:b.reduce((a,e)=>a+e.y,0)/n}},
 on:(x,y)=>g.en.filter(e=>!e.dead&&!(e.born>.2)&&Math.hypot(e.x-x,e.y-y)<FIST.R+e.r),
 hit(x,y,k){const L=FIST.on(x,y),n0=g.kills;boom(x,y,FIST.R,4.6*k*(1+.1*Math.min(10,Math.max(0,L.length-1))),'#a04aff',0,0,{smash:1,mz:'fist'});
  for(const e of L){if(e.dead||e.boss||e.th||e.tk||e.lamp)continue;if(e.hp<e.max*.25){e.hp=Math.min(e.hp,1e-6);hurtE(e,1,{el:0,nocrit:1,ch:1,ch2:1,noult:1,smash:1,mz:'fist'});if(e.dead)continue}const D=Math.hypot(e.x-x,e.y-y)||1,v=clamp((D-34)*5,0,420);e.kx=(x-e.x)/D*v;e.ky=(y-e.y)/D*v;e.kz=e.kz0=g.st.cx.mukuro?1.6:1.1;if(g.mz)MZ.dn(e)}/* 骸の庭：茨が、倒れた敵を地面にぬいとめる */
  const n=g.kills-n0;if(n>1&&!SIM&&!g.mz/* 初めての目覚めの間は、そちらで何体かを言う */&&!(g.fiL>g.t)){g.fiL=g.t+3;lab2();g.num.push({x,y:y-40,v:'骨の拳　'+n+'体',c:'#d9b0ff',t:-.05,s:1.15,lab:1,vx:0})}return L.length}};
// 無銘: 集めた神器の技が、順番に飛び出す
function mumei(D){const st=g.st,own=KO.filter(k=>S.jdex[JP(k)]),n=NN()?1+Math.min(1,st.aw.all||0):jv('all',st.aw.all);if(!(g.ts>0)&&(g.mtc=(g.mtc||0)+1)%4===0&&g.khH&&g.kd===2&&!(g.boss&&g.boss.act&&g.boss.act.k==='charge'))g.mtc--;/* 第二の錠：見せ場の間は、突進が来るまで、4回目をためておける */else if(!(g.ts>0)&&g.mtc%4===0){/* 止まっている間の疾走は数えない（数えると、連打だけで時が止まりつづけ、敵も主も最後まで動かなかった） */if((st.aw.all||0)>=4){tenchi();return}setsuna([1.5,2,2.5,3][st.aw.all||0]);MZ.pw('all',null,'時が、止まった')}if(!own.length)return;/* まねる神器がまだ無くても、時は止まる（前は、神器を1つも得ていないと、第二の錠で時が止まらなかった） */let t='';for(let i=0;i<n;i++){const k=own[g.mu=((g.mu||0)+1)%own.length];t+=KN[k];g.later.push({t:.04+i*.1,f:()=>{if(g.state==='play')KF[k](D,k==='fist'||k==='gale'?2:1,1.5*st.ak('all')/Math.sqrt(n))}})}wLab(t,'#ffe9b0')}
// 刹那: 時が止まる。敵も弾も止まり、カイだけが動ける
function setsuna(s,lab='刹那'){{const e=g.boss;if(HB.on(e)&&!e.dead&&e.bi===0&&e.act&&e.act.k==='charge'&&!e.km){/* g.tsN＝時止めで、本当に止めた突進の数（同じ突進は1回だけ）。燕返しで斬った数（g.tbN）とは、別に数える */const a=e.act;if(HB.topple(e,'j:mumei',2.4)&&!a.tsk){a.tsk=1;g.tsN=(g.tsN||0)+1}}}g.ts=Math.max(g.ts||0,s);g.tsM=g.ts;for(const e of g.en)if(!e.dead&&e.pr!=='rei')e.frz=Math.max(e.frz||0,s);if(SIM)return;const p=P();g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.55,c:'#c9d8ff',z:640});tone(1400,260,.7,.07,'sine');tone(700,130,.9,.05,'triangle',.02);call(lab,'#e8f0ff',.9)}
// 天地一閃: 真の姿の無銘だけの技。画面の敵すべてを、ひと太刀で
function tenchi(){const p=P(),st=g.st,L=g.en.filter(e=>!e.dead&&Math.abs(e.x-p.x)<560&&Math.abs(e.y-p.y)<820).sort((a,b)=>Math.atan2(a.y-p.y,a.x-p.x)-Math.atan2(b.y-p.y,b.x-p.x)),n=Math.min(L.length,14),T=.3+n*.06+.35;
  setsuna(T,'天地一閃');if(SIM){hit2();return}let px=p.x,py=p.y;for(let i=0;i<n;i++){const e=L[i];g.fx.push({k:'slash',x:px,y:py,x2:e.x,y2:e.y,t:-(.3+i*.06),d:T-(.3+i*.06)+.3,c:'#e8f0ff',z:1});g.later.push({t:.3+i*.06,f:()=>sfx('swing')});px=e.x;py=e.y}
  g.fx.push({k:'slash',x:px,y:py,x2:p.x,y2:p.y,t:-(.3+n*.06),d:T-(.3+n*.06)+.3,c:'#e8f0ff',z:1});g.later.push({t:T+.03,f:hit2});
  function hit2(){if(!g)return;g.shake=Math.max(g.shake,16);g.flash=Math.max(g.flash||0,.22);sfx('brk');sfx('crit');for(const e of L){if(e.dead)continue;const m=NN()?(e.boss?8:6):e.boss?e.max*.2/Math.max(1,st.ATK):Math.max(1,e.hp)*6/Math.max(1,st.ATK);hurtE(e,m,{dash:1,cut:1,cr:1,big:1,nocrit:1})}}}
/* --- 自分の攻撃 --- */
function attack(dt){const p=P(),st=g.st,w=WT[st.wt],pw=st.pw;p.at-=dt*st.AS*(st.wt==='twin'?1+Math.min(.6,p.combo2*.02):1);p.combo2=Math.max(0,p.combo2-dt*3);
  if(p.at>0||p.dash)return;const rg=w.r*st.rng;let t=near(p.x,p.y,rg+70);if(!t||dist(t,p)-t.r>rg)return;
  p.at=w.iv;p.ang=Math.atan2(t.y-p.y,t.x-p.x);p.face=Math.cos(p.ang)<0?-1:1;p.sw=1;p.swd=-(p.swd||1);sfx('swing');
  let m=w.m;if(st.wt==='katana'&&p.after>0)m*=2;const ch=st.wt==='great'&&p.still>.25;if(ch)m*=1.8;
  const c=st.elm?EL[st.elm].c:'#ffffff';
  if(st.wt==='fuda'){const sr=pw.star&&lit(),sq=sr&&MZ.sq(),n=sr?jv('star',st.aw.star):3;for(let i=0;i<n;i++){const a=p.ang+(i-(n-1)/2)*(sr?(n>15?.17:n>9?.2:.3):.36);g.ps.push({k:'fuda',x:p.x,y:p.y-14,vx:Math.cos(a)*430,vy:Math.sin(a)*430,sp:540,tg:t,m:m*(sr?.36*st.ak('star'):1),el:st.elm,c:sr?'#ffd85a':c,r:13,l:1.1,star:sr,sq})}return}
  if(pw.star&&lit())for(let i=0,sq=MZ.sq();i<5;i++){const a=p.ang+(i-2)*.36;g.ps.push({k:'fuda',x:p.x,y:p.y-14,vx:Math.cos(a)*430,vy:Math.sin(a)*430,sp:540,tg:t,m:.36*st.ak('star')*Math.min(1,w.iv*2),el:3,c:'#ffd85a',r:13,l:1.1,star:1,sq})}
  g.fx.push({k:w.r>140?'thrust':'arc',x:p.x,y:p.y-12,a:p.ang,w:w.arc,r:rg,t:0,d:w.iv>.6?.26:.17,c,s:p.swd,h:ch?2:1,f:1});
  if(st.wt==='great'){g.shake=Math.max(g.shake,ch?5:3)}
  const hit=[];for(const e of g.en){if(e.dead)continue;const d=dist(e,p);if(d-e.r>rg)continue;let da=Math.abs(((Math.atan2(e.y-p.y,e.x-p.x)-p.ang+Math.PI*3)%TAU)-Math.PI);const lw=w.r>140?Math.atan2(34+e.r,d):w.arc/2+e.r/Math.max(30,d);if(da<lw)hit.push([e,d])}
  if(st.wt==='scythe')m*=1+Math.min(1,hit.length*.1);
  for(const[e,d]of hit){const k=(w.kb||1)*90;hurtE(e,m*(e.boss&&g.t-(g.lastD||0)>4?.25:1)*(st.wt==='spear'&&d>rg*.62?2:1),{brk:w.brk||1,kx:Math.cos(p.ang)*k,ky:Math.sin(p.ang)*k,big:ch});p.combo2+=1}
  if(pw.chain&&hit.length&&lit()){const e=hit[0][0];const nc=jv('chain',st.aw.chain);if(st.aw.chain>3&&!(g.bz>g.t)){g.bz=g.t+.4;g.en.filter(q=>!q.dead&&dist(q,p)<460).sort(()=>R()-.5).slice(0,5).forEach((q,i)=>g.later.push({t:.05+i*.05,f:()=>{if(q.dead)return;g.fx.push({k:'bolt',x:q.x+40,y:q.y-470,x2:q.x,y2:q.y,t:0,d:.26,c:'#bff4ff',s:R()*99,w:2.8});sfx('zap');boom(q.x,q.y,78,1.1*st.ak('chain'),'#ffe45e',3,1)}}))}g.fx.push({k:'bolt',x:e.x+20,y:e.y-420,x2:e.x,y2:e.y,t:0,d:.24,c:'#ffe45e',s:R()*99,w:2});MZ.as('chain',()=>chain(e,nc,2*st.ak('chain')))}
  if(pw.dragon&&lit())for(const da of st.aw.dragon>3?[0,.785,1.57,2.356,3.14,-.785,-1.57,-2.356]:st.aw.dragon?[-.32,0,.32]:[0])g.ps.push({k:'dragon',x:p.x,y:p.y-10,vx:Math.cos(p.ang+da)*620,vy:Math.sin(p.ang+da)*620,m:1.5*st.ak('dragon'),el:1,c:'#ffb03a',r:34,l:.75,pc:99,h:{}})}
const DINV=.15; // 疾走の無敵は、走っている間（0.13秒）だけ。弾きつづけても、すき間は無敵にならない（12/26。前は0.38秒で、0.3秒ごとに弾くとずっと無敵だった）
/* 疾走の長さ・ねらい補助・主を突き抜ける伸び。疾走と、吹雪の退避の矢印（HB.nige）が、同じ物を使う（矢印だけの別の計算を作らない） */
const dLn=ia=>225*(WT[g.st.wt].dl||1)*(wl('dash')>1?1.25:1)*(g.st.pw.dash2?1.3:1)*(ia?wl('iai')>2?2.5:1.45:1),
// はじいた向きの近くにいる敵の列へ寄せる
dAm=(p,a,len)=>{let bs=-1,ba=a;for(let i=-4;i<=4;i++){const t=a+i*.07;let s=-Math.abs(i)*.22;for(const e of g.en){if(e.dead)continue;const rx=e.x-p.x,ry=e.y-p.y,f=rx*Math.cos(t)+ry*Math.sin(t);if(f<-20||f>len+30)continue;if(Math.abs(-rx*Math.sin(t)+ry*Math.cos(t))<e.r+26)s+=e.boss?1.2:1}if(s>bs){bs=s;ba=t}}return ba},
// 主に重なって止まらないよう、突き抜けるまで伸ばす
dEx=(p,a,len)=>{const bo=g.boss;if(bo&&!bo.dead){const rx=bo.x-p.x,ry=bo.y-p.y,f=rx*Math.cos(a)+ry*Math.sin(a),sd=Math.abs(-rx*Math.sin(a)+ry*Math.cos(a));if(sd<bo.r+30&&f>0&&f-bo.r-40<len)return clamp(f+bo.r+46,len,len+170)}return len};
function dash(dx,dy){if(g&&g.pro===1&&g.state==='play')return keiko(dx,dy);const p=P(),st=g.st;if(!g||g.state==='dead'||p.dash||p.leap||!has('dash'))return;if(kmUp()){if(g.state==='play')kmPush();return}let bk=has('back')&&p.ld&&p.ld.h>0&&g.t-p.ld.t<.6&&(dx*p.ld.x+dy*p.ld.y)/(Math.hypot(dx,dy)||1)<-.6;const ia=p.iai;const L=Math.hypot(dx,dy)||1;let a=Math.atan2(dy/L,dx/L);/* 見切り：青い輪と同じ条件（HB.mkNow）。連打では出ない */const tb=HB.threat(dx/L,dy/L),mk=!!tb;if(g.triA&&!mk)HB.triIn(dx/L,dy/L);HB.mkLate(dx/L,dy/L);if(!mk)HB.mkMiss(dx/L,dy/L);let len=dLn(ia);
  const hn=!tb&&g.han>g.t&&g.boss&&!g.boss.dead&&Math.cos(Math.atan2(g.boss.y-p.y,g.boss.x-p.x)-a)>.3?g.boss:null; // 半歩の一太刀：主の方へ弾けば、かならず届く
  if(hn){bk=false;a=Math.atan2(hn.y-p.y,hn.x-p.x);len=clamp(dist(hn,p)+hn.r+80,len,620)}
  if(tb){a=dist(tb.e,p)>30?Math.atan2(tb.e.y-p.y,tb.e.x-p.x):a;len=clamp(dist(tb.e,p)+tb.e.r+70,len,480)}
  if(!tb&&!hn)a=dAm(p,a,len);len=dEx(p,a,len);
  const xm=(bk?bkX():1)*(ia?iaX():1)*(mk?wl('dodge')>1?3.9:2.6:1)*wf('dash')*(bk?wf('back'):1)*(ia?wf('iai'):1)*(mk?wf('dodge'):1);if(g.cine)g.cine=null;if(ia)wLab('居合');p.iai=0;const lH=bk&&p.ld.H||null;p.ld=bk?null:{x:Math.cos(a),y:Math.sin(a),t:g.t};p.face=Math.cos(a)<0?-1:1;p.ang=a;
  p.dash={x:p.x,y:p.y,x2:clamp(p.x+Math.cos(a)*len,40,WW-40),y2:clamp(p.y+Math.sin(a)*len,70,WH-40),t:0,d:hn?.2:mk?.17:.13,xm,bk,ia,mk,lH,hn:hn?1:0,rd:ia||HB.mkRest()<=0,tb:ia||mk,w:ia?wl('iai')>2?2.6:1.8:mk?1.7:bk?1.3:1};p.inv=Math.max(p.inv,DINV);p.dt0=g.t;wake();sfx('dash');if(tb)HB.mikiri(tb,p.dash,ia);
  if(S.tut===1){S.tut=2;coach('金色の敵は、ひと振りで倒せる')}}
function slash(x,y,x2,y2,m,main,sh){/* sh＝影の太刀（影踏み・影法師・三重影）。影炎は、影の太刀からだけ出る（第11版。前は、二の太刀や五体斬りからも出ていた） */const st=g.st,p=P();const l=Math.hypot(x2-x,y2-y)||1,ux=(x2-x)/l,uy=(y2-y)/l;const H=[];
  for(const e of g.en){if(e.dead)continue;const f=clamp((e.x-x)*ux+(e.y-y)*uy,0,l);if(Math.hypot(e.x-x-ux*f,e.y-y-uy*f)<e.r+30*st.rng*(main?(g.sw||1)*(wl('dash')?1.3:1):1)*(main&&g.t-(g.lastD||-9)<.85?1.25:1))H.push(e)}
  if(main&&g.pull&&g.pull.t>.3){const q=g.pull,f=clamp((q.x-x)*ux+(q.y-y)*uy,0,l);if(Math.hypot(q.x-x-ux*f,q.y-y-uy*f)<86||(q.ms=(q.ms||0)+1)>1/* 向きがそれても、2回目には必ず抜ける。何も起きないまま待たせない */)pullOut()}
  g.fx.push({k:'slash',x:x-ux*20,y:y-uy*20-8,x2:x2+ux*34,y2:y2+uy*34-8,t:0,d:.3,c:main?(TS0()!=null?KY.TS[TS0()].c:g.sw>1.5?'#ffd85a':st.elm?EL[st.elm].c:'#ff5a5a'):'#b07bff',z:main?(g.sw||1):.8});if(main&&!SIM&&TS0()!=null){const k=TS0(),sn=(S.tsd||{})[k]>2,L=g.tk0=(g.tk0||[]).slice(-70);L.push({k:'tb',ts:k,sn,x:x-ux*14,y:y-uy*14-8,x2:x2+ux*24,y2:y2+uy*24-8,t:0,d:.42});KY.burst(k,x,y,x2,y2,sn,f=>L.push(f))};
  if(main){g.chn=g.t-(g.lastD||-9)<.85?Math.min(5,(g.chn||0)+1):0;g.lastD=g.t}
  if(main){g.lh=H.length;g.lH=H}if(!H.length)return;if(main&&st.aw.shatter>3&&!(g.abz>g.t)){g.abz=g.t+2.5;sfx('ice');g.fx.push({k:'ring',x:x2,y:y2,t:0,d:.5,c:'#bff0ff',z:380});for(const e of g.en)if(!e.dead&&!e.boss&&Math.hypot(e.x-x2,e.y-y2)<360)e.frz=Math.max(e.frz,1.4)}sfx('cut',main?g.chn:0);let k=0;const sum={v:0};
  for(const e of H){if(main&&e.boss&&e.belly>0){if(g.pro){snapB();return}pierce(e)}const sd=(e.x-x)*-uy+(e.y-y)*ux<0?-1:1;hurtE(e,m,{dash:1,mn:main,big:1,brk:1.4,kx:ux*120-uy*sd*150,ky:uy*120+ux*sd*150,sum});if(e.dead)k++}
  if(sum.v>0){const hx=H.reduce((a,e)=>a+e.x,0)/H.length,hy=Math.min(...H.map(e=>e.y-e.r)),b0=!main&&H.find(e=>e.boss),bn=b0&&b0.nn;if(bn&&bn.t<.5&&g.num.includes(bn)){/* 影や分身の太刀は、カイの太刀の数字に足しこむ（主の上に数字を重ねない） */bn.sum+=sum.v;bn.v=fe(bn.sum);bn.t=Math.min(bn.t,.08);bn.s=Math.min(2.1,bn.s+.05)}else g.num.push({x:hx,y:hy-6,v:fe(sum.v),c:main?(st.elm?EL[st.elm].c:'#fff'):'#d9b8ff',t:-.12,s:main?Math.min(2,1.35+H.length*.08):1.1,vx:0,tv:sum.v});const bs=H.find(e=>e.boss);if(main&&bs){const n=g.num[g.num.length-1];n.sum=sum.v;n.t0=g.t+.12;n.bs=1;if(bs.nn)g.num=g.num.filter(q=>q!==bs.nn);bs.nn=n}}
  if(main){g.stop=k>=4?.085:k>=2?.05:.03;g.shake=Math.max(g.shake,4+H.length);
    if(k>=2){for(let i=0;i<6;i++)g.tr.push({x:x+(x2-x)*i/6,y:y+(y2-y)*i/6,t:-.02*i,f:p.face,c:1})}if(k>=5&&wl('dash')>2)g.later.push({t:.17,f:()=>slash(x,y,x2,y2,m*.9)});
    {const aw=st.w&&st.w.j&&st.w.aw||0;for(let i=0;i<aw;i++){const o=(i%2?1:-1)*(16+i*13);g.fx.push({k:'slash',x:x-ux*40-uy*o,y:y-uy*40+ux*o-8,x2:x2+ux*70-uy*o,y2:y2+uy*70+ux*o-8,t:-.04*i,d:.34,c:i%2?'#ffd85a':EL[st.elm||0].c,z:.75})}if(aw>2)g.fx.push({k:'ring',x:x2,y:y2,t:0,d:.4,c:'#ffd85a',z:130})}
    P().cs=Math.max(0,(P().cs||0)-k*.12);P().cl=Math.max(0,(P().cl||0)-k*.12);
    if(k>=3){call(k+'体斬り',k>=8?'#ffd85a':k>=5?'#ff9a5a':'#fff',.7);p.ult=Math.min(100,p.ult+k)}
    if(S.tut===2&&k){S.tut=3;coach('指を置いたままで、歩ける')}}
  const cx2=st.cx;if(st.pw.blast&&(main||cx2.kageen&&sh)){const kz=main?1:1.5;if(!main)cLab('kageen',(x+x2)/2,(y+y2)/2);byRun(main?'j:homura':'c:kageen',()=>{const ik=g.tkId=(g.tkId||0)+1,ak=st.ak('blast');for(let i=0;i<4;i++){const f=(i+.5)/4;g.later.push({t:.05+i*.045,f:()=>{if(main&&!SIM)g.fx.push({k:'hi',x:x+(x2-x)*f,y:y+(y2-y)*f,t:0,d:.75,z:30,s:i,nk:1});boom(x+(x2-x)*f,y+(y2-y)*f,82*kz,e=>{const z=tenK(e,ik);return kz*(z===1?2*ak:2+2*(ak-1)*z)},main?'#ff7a3a':'#b45aff',1)}})}if(main&&st.aw.blast>3){const id=g.tnId=(g.tnId||0)+1;for(let k=1;k<8;k++)for(let i=0;i<4;i++){const f=(i+.5)/4;g.later.push({t:.3*k+i*.03,f:()=>{if(g.state==='play')boom(x+(x2-x)*f,y+(y2-y)*f,64,e=>.42*st.ak('blast')*tenB(e,id),k%2?'#ff9a3a':'#ff5a1a',1,1)}})}}if(st.aw.blast)for(let i=0;i<3;i++)g.later.push({t:.3+i*.12,f:()=>boom(x2,y2,120+i*34,e=>1.4*ak*tenK(e,ik),'#ffb03a',1)})})}
}
const lab2=()=>{const L=g.num.filter(n=>n.lab&&n.t<.75);if(L.length<2)return;const q=L.find(n=>!n.sn)||L[0];if(q.wk&&!q.sn)q.wk[0][q.wk[1]]=0;g.num.splice(g.num.indexOf(q),1)}; // 技の名前が山にならないように、読ませている1つと、待っている1つまで。入れかえるのは、まだ出していない方（第11版。前は、読ませている名前を0.2秒で消していた）
const LBG=5; // 同じ技の名前を、つぎに出すまでの秒（第11版。前は、技2.4・合体技4。弾くたびに「燕返し」が点いたり消えたりした）
const wLab=(t,c)=>{if(SIM)return;const W=g.wlT=g.wlT||{};if(W[t]>g.t)return;W[t]=g.t+LBG;lab2();const q=P(),nr=y=>g.num.some(n=>!n.lab&&Math.abs(n.x-q.x)<90&&Math.abs(n.y-y)<38);/* 傷の数字と重なる時は、カイの足もとに出す */g.num.push({x:q.x,y:nr(q.y-84)&&!nr(q.y+66)?q.y+66:q.y-84,v:t,c:c||'#9ff0ff',t:-.3,s:1,lab:1,vx:0,wk:[W,t]})};
const itoL=()=>g.en.filter(q=>q.tk===1&&q.ln&&!q.dead); // 主を守る糸の先（太鼓・影狼）
function cutLn(id){const L=g.en.filter(e=>e.ln===id&&!e.dead);if(!L.length)return;if(!SIM&&L[0].tk&&!(S.tips||{}).cut)S.tips=Object.assign({},S.tips,{cut:1});g.cutBy='w:spin';P().ult=Math.min(100,P().ult+10);call('糸断ち！','#d9a0ff',.9,L.length+'体まとめて');sfx('brk');g.stop=Math.max(g.stop,.07);g.flash=Math.max(g.flash,.2);for(const e of L){e.ln=0;if(e.tk)e.hp=Math.min(e.hp,1)}L.forEach((e,i)=>g.later.push({t:.05+i*.035,f:()=>{if(e.dead)return;const a=R()*TAU;g.fx.push({k:'slash',x:e.x-Math.cos(a)*90,y:e.y-Math.sin(a)*90,x2:e.x+Math.cos(a)*90,y2:e.y+Math.sin(a)*90,t:0,d:.3,c:'#c070ff',z:.8});hurtE(e,6,{dash:1,cut:1,big:1})}}))}
function spin(){const p=P(),st=g.st;if(!has('spin')||p.cs>0||g.state!=='play')return false;if(p.dash||p.leap){p.wq={k:'s',t:.4};return false}p.cs=WAZA[2].cd;p.sp=.5;wake();p.inv=Math.max(p.inv,kami()?.35:.6);wLab('旋風','#d9a0ff');wzN('spin');HB.cutS(p,'w:spin');HB.nami('w:spin',p.x,p.y,210);HB.cb('spin',p);sfx('dash');sfx('cut');const R0=165*st.rng*(wl('spin')?1.25:1),c=st.elm?EL[st.elm].c:'#c58aff';
  g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.4,c:'#c070ff',z:280});
  for(const e of g.en)if(!e.dead&&!e.boss&&!e.th){const D=dist(e,p);if(D<300&&D>70){const v=(D-62)*6;e.kx=(p.x-e.x)/D*v;e.ky=(p.y-e.y)/D*v}}
  for(const id of new Set(g.en.filter(e=>e.ln&&dist(e,p)<300).map(e=>e.ln)))g.later.push({t:.16,f:()=>cutLn(id)});
  for(let k=0;k<3;k++)g.later.push({t:.14+k*.12,f:()=>{g.fx.push({k:'arc',x:p.x,y:p.y-8,a:g.t*9+k*2.1,w:6.2,r:R0,t:0,d:.26,c,s:k%2?1:-1,h:1.6});g.shake=Math.max(g.shake,6);for(const e of[...g.en])if(!e.dead&&dist(e,p)<R0+e.r)byRun('w:spin',()=>hurtE(e,2.1*wf('spin')*(wl('spin')>1?1.6:1)*(1+st.dash/200),{dash:1,big:k===2}))}});
  if(wl('spin')>2)g.later.push({t:.56,f:()=>{call('大竜巻','#d9a0ff',.8);g.shake=20;for(let i=0;i<9;i++)g.fx.push({k:'arc',x:p.x,y:p.y+40-i*26,a:i*.9,w:5.6,r:R0*(.55+i*.09),t:-i*.025,d:.5,c:'#c58aff',s:i%2?1:-1,h:1.1});boom(p.x,p.y,R0*1.5,7*wf('spin')*(1+st.dash/200),'#b070ff',0)}});
  for(const s of g.sh)if(dist(s,p)<240){s.l=0;parts(s.x,s.y,'#d9a0ff',3)}return true}
function leap(){const p=P(),st=g.st;if(!has('leap')||p.cl>0||g.state!=='play')return false;if(p.dash||p.leap){p.wq={k:'l',t:.4};return false}let t=null,b=-1;for(const e of g.en){if(e.dead||e.born>.2)continue;const d=dist(e,p);if(d>(e.th||e.boss?560:380))continue;const v=(e.th?4:e.boss?3:e.max/eHP(g.lv)/5)+1-d/600;if(v>b){b=v;t=e}}if(!t)return false;p.cl=WAZA[4].cd;p.leap={x:p.x,y:p.y,e:t,x2:t.x,y2:t.y+t.r*.5,t:0,d:.36};p.inv=Math.max(p.inv,.8);p.face=t.x<p.x?-1:1;wLab('兜割り','#ff9a7a');sfx('dash');return true}
function land(e){const p=P(),st=g.st;wake();wzN('leap');HB.nami('w:leap',p.x,p.y,190);HB.cb('leap',e);p.inv=Math.max(p.inv,kami()?.2:.5);p.after=.8;g.shake=18;g.stop=.09;g.flash=.2;sfx('brk');g.fx.push({k:'boom',x:p.x,y:p.y,t:0,d:.4,c:'#ff8a4a',z:150});const L=[...g.en],big=!e.dead&&e.th,ar=!e.dead&&e.ar;
  if(big){e.th=0;p.ult=Math.min(100,p.ult+12);call('棘砕き！','#ff8a5a',1,'飛び散る棘で一掃');g.shake=26;g.flash=.4;for(let i=0;i<18;i++){const a=i/18*TAU;g.ps.push({k:'shard',x:e.x,y:e.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,m:3.4,el:1,c:'#ff6a3a',r:17,l:.55,pc:9,h:{},dash:1})}}
  if(ar&&e.hs)HB.arm(e);else if(ar){e.ar=0;e.art=15;call('鎧砕き！','#ff8a5a',1);parts(e.x,e.y,'#ff8a5a',36,460,9);addBreak(e,60)}
  const lw=wl('leap');if(lw>2)for(let j=0;j<6;j++)for(let i=1;i<5;i++){const a=j/6*TAU+.3,x=p.x+Math.cos(a)*i*78,y=p.y+Math.sin(a)*i*78;g.later.push({t:.06+i*.06,f:()=>boom(x,y,58,3.2*(1+st.dash/200),'#ff7a3a',1,j>1)})}
  for(const q of L)if(!q.dead&&dist(q,p)<135*st.rng*(lw?1.3:1)+q.r)hurtE(q,(q===e?(big?12:6.5):3)*(lw>1?1.5:1)*wf('leap')*(1+st.dash/200),{leap:1,dash:1,cr:q===e,big:1,brk:2.6})}
function tsubame(d,m,k){const p=P(),a=Math.atan2(d.y2-d.y,d.x2-d.x),mx=(d.x+p.x)/2,my=(d.y+p.y)/2,B0=g.boss,hit=(g.lh||0)>=3||B0&&!B0.dead&&g.lh>0&&(!B0.hs||B0.op>0&&B0.tsb!==B0.opM);if(hit)wzN('back');if(!hit||g.tsT>g.t)wLab('燕返し');
  for(const q of[-1,1]){const ox=-Math.sin(a)*64*q,oy=Math.cos(a)*64*q,f=()=>{g.fx.push({k:'tsu',x:d.x+ox,y:d.y+oy-10,x2:p.x+ox+Math.cos(a)*90,y2:p.y+oy-10+Math.sin(a)*90,a,t:0,d:.42,c:'#7ff0ff'});if(wl('back')>2)slash(d.x+ox,d.y+oy,d.x2+ox,d.y2+oy,m*.6)};f()}
  if(hit&&!(g.tsT>g.t)){g.tsT=g.t+1.4;if(B0&&B0.hs)B0.tsb=B0.opM;g.cine={t:0,d:.5,k:.09,z:1.22,c:'#04384a',a:.5};g.call=null;call('燕返し','#8ff4ff',.7,g.lh>1?g.lh+'体を斬り返した':'');g.fx.push({k:'slash',x:mx-Math.sin(a)*-190,y:my+Math.cos(a)*-190,x2:mx+Math.sin(a)*-190,y2:my-Math.cos(a)*-190,t:0,d:.4,c:'#2ad4ff',z:1.3});g.shake=14;sfx('ice');sfx('cut')}}
function issen(d,k){const p=P(),a=Math.atan2(d.y2-d.y,d.x2-d.x);if((g.lh||0)>=4){g.cine={t:0,d:.62,k:.06,z:1.26,c:'#020a2a',a:.72};g.call=null;call('一閃','#ffffff',.9,g.lh+'体を斬った')}g.flash=.55;g.shake=18;sfx('cut');sfx('crit');g.later.push({rt:1,t:.3,f:()=>{sfx('brk');g.shake=20}});for(let i=0;i<3;i++)g.fx.push({k:'slash',x:d.x-Math.cos(a)*(180+i*60)+Math.sin(a)*i*9,y:d.y-Math.sin(a)*(180+i*60)-8,x2:p.x+Math.cos(a)*(220+i*60),y2:p.y+Math.sin(a)*(220+i*60)-8,t:-.02*i,d:.5,c:i?'#7fb8ff':'#ffffff',z:1.5-i*.4})}
// 引き抜きの案内の置き場所：神器が画面の下の方なら上に、上の方なら下に。左右は画面の中へ（四すみでも、右下の奥義ボタンにも重ならない）
const PULT='はじいて引き抜け！',pullAt=q=>{const w=148,L=g.cam.x-VW/2,T=g.cam.y-VH/2;return[clamp(q.x,L+w+10,L+VW-w-10),q.y-T>VH*.4?q.y-84:q.y+122]};
function pullOut(){const q=g.pull;if(!q)return;g.pull=null;g.flash=1;g.shake=26;g.stop=.1;parts(q.x,q.y,'#ffd85a',60,620,11);g.fx.push({k:'ring',x:q.x,y:q.y,t:0,d:.8,c:'#ffd85a',z:340});sfx('brk');if(!q.nu)q.it.pulled=1;else mood='fight';$('#coach').hidden=true;(q.L||[]).forEach((it,i)=>g.later.push({t:.3+i*.16,f:()=>dropItem(q.x,q.y,it)}));getItem(q.it)}
/* ===== はじまりの物語: 稽古 → 囲まれる → 抜刀 → 腹の中で刃が折れる ===== */
let PRS=null;
const phase=n=>{g.pro=n;g.pt=0;document.body.dataset.pro=n};
function prologue(rep){if(rep){PRS=S;NOSAVE=true;S=fresh();S.intro=true}S.waza={};S.tut=3;start(0,1,null,1);S.runs--;g.wave=9;g.first=false;g.esc=1;g.q=[];g.en=[];g.fx=[];mood='home';const p=P();p.x=WW/2-60;p.y=WH*.5+70;p.face=1;g.ms={x:WW/2+60,y:WH*.5-110,n:0};g.cam.x=WW/2;g.cam.y=WH*.5;phase(1);coach('師匠に向かって、すばやく はじけ');hud(true)}
function proEnd(){const rs=g&&g.resc;delete document.body.dataset.pro;for(const q of['#pro','#coach','#say','#bossbar'])$(q).hidden=true;LOAN=null;g=null;inp.on=false;if(PRS){S=PRS;PRS=null;NOSAVE=false;home();return}S.waza=Object.assign({},S.waza,{dash:1});S.intro=true;S.tut=rs?1:3;save();start(0,1);if(!rs)coach('砕けた刃を、腹から取り返せ')}
const ring=(n,r0,r1)=>{const p=P();for(let i=0;i<n;i++){const a=i/n*TAU,r=r0+(i%2)*(r1-r0);spawnE(A[0].e[i%5===4?1:0],clamp(p.x+Math.cos(a)*r,MG,WW-MG),clamp(p.y+Math.sin(a)*r*1.1,MG+40,WH-MG))}};
// 稽古: どこから踏み込んでも、師匠の半歩手前で止められる
function keiko(dx,dy){const p=P(),m=g.ms;if(p.dash||g.kb||m.end)return;const L=Math.hypot(dx,dy)||1,mx=m.x-p.x,my=m.y-p.y,D=Math.hypot(mx,my)||1,hit=(dx*mx+dy*my)/(L*D)>.2;let x2,y2;if(hit){x2=m.x-mx/D*64;y2=m.y-my/D*64}else{x2=clamp(p.x+dx/L*90,WW/2-170,WW/2+170);y2=clamp(p.y+dy/L*90,WH*.5-200,WH*.5+170)}
  p.face=x2<p.x?-1:1;p.ang=Math.atan2(y2-p.y,x2-p.x);p.dash={x:p.x,y:p.y,x2,y2,t:0,d:.16,lite:1,xm:1,w:.6};sfx('dash');$('#coach').hidden=true;if(hit)m.hit=.17;else TH.miss(m,Math.atan2(dy,dx))}
function proStep(dt){const p=P(),st=g.st;g.pt+=dt;
  if(g.pro===1){const m=g.ms;p.ult=0;if(m.hit>0&&(m.hit-=dt)<=0){m.n++;const x=(m.x+p.x)/2,y=(m.y+p.y)/2-18;sfx('forge');g.shake=7;g.stop=.12;g.fx.push({k:'ring',x,y,t:0,d:.35,c:'#ffe9b0',z:54});parts(x,y,'#ffe9b0',14,240,5);g.num=g.num.filter(n=>!n.ms);g.num.push({ms:1,x:m.x,y:m.y-104,v:m.n<2?'惜しい。もう一度':'あと半歩',c:'#ffd85a',t:-.9,s:1,lab:1,vx:0});const a=Math.atan2(p.y-m.y,p.x-m.x);g.kb={x:p.x,y:p.y,x2:clamp(m.x-110,60,WW-60),y2:m.y+170,t:-.28}}
    if(g.kb){const k=g.kb;k.t+=dt;if(k.t>0){const f=Math.min(1,k.t/.3),q=1-(1-f)**2;p.x=k.x+(k.x2-k.x)*q;p.y=k.y+(k.y2-k.y)*q;p.face=1;if(f>=1){g.kb=null;if(m.n>=2&&!m.end){m.end=1;g.later.push({t:.35,f:()=>scene([['師匠','あと半歩だ、カイ。\n踏み込め']],memo)})}else coach('もう一度、はじけ')}}}
    p.x=clamp(p.x,WW/2-190,WW/2+190);p.y=clamp(p.y,m.y+40,WH*.5+190);if(g.pt>5&&!inp.on&&m.n<2&&!m.end&&$('#coach').hidden&&!g.kb)coach('師匠に向かって、すばやく はじけ')}
  else if(g.pro===2){p.hp=Math.max(p.hp,st.HP*.5);p.ult=0;if(g.kills>=5||g.pt>13){phase(3);g.ph=0;$('#coach').hidden=true;inp.on=false;inp.kx=inp.ky=0;ring(16,170,215);ring(18,255,300);for(const e of g.en)e.gd=9;sfx('warn');sfx('brk');mood='boss';g.shake=12;call('囲まれた！','#ff5a6a',1.5)}}
  else if(g.pro===3){p.inv=1;p.ult=0;if(g.pt>1.3&&g.pt<3.1&&g.pt>g.ph){g.ph=g.pt+.36;g.zn.push({x:p.x,y:p.y+6,r:64,t:.33,m:.34,d:0,c:'#ff4a4a'});const d=st.HP*.17;p.hp=Math.max(st.HP*.04,p.hp-d);num(p.x,p.y-50,'-'+fe(d),'#ff5a6a',1.4);sfx('hurt');g.red=.4;g.shake=11}
    if(g.pt>3.1&&mood!=='quiet'){mood='quiet';g.red=0;g.slow=.35}if(g.pt>3.6){scene([['カイ','背中の刀……抜けろ、\n抜けてくれ……！','k'],['師匠の言葉','あと半歩だ、カイ。\n踏み込め']],()=>gate('カイには抜けなかった、師匠の刀',iicon({j:'homura'}),J.homura.n,'すばやく はじいて、抜け！','',drawn))}}
  else if(g.pro===4){p.inv=1;p.ult=0;g.spawnT-=dt;if(g.spawnT<=0&&g.en.length<44){g.spawnT=.24;const a=R()*TAU,D=rnd(150,260),X=clamp(p.x+Math.cos(a)*D,100,WW-100),Y=clamp(p.y+Math.sin(a)*D,150,WH-100);for(let i=0;i<8;i++){const b=i/8*TAU;spawnE(A[0].e[i%4===3?1:0],X+Math.cos(b)*46*!!i,Y+Math.sin(b)*46*!!i)}}
    if(g.pt>3.5&&!inp.on&&g.kills-g.k0<30&&!(g.cc>g.pt)){g.cc=g.pt+6;coach('はじくたび、道がまるごと爆ぜる')}
    if(g.pt>7&&g.kills-g.k0>=110||g.pt>12){phase(5);for(const e of g.en){e.dead=1;parts(e.x,e.y,'#ff9a4a',5)}g.en=[];spawnBoss();const b=g.boss;b.cd=99;b.hp=b.max=1e5;b.y=clamp(p.y-280,200,WH-200);{const me=g;clearTimeout(g.sy);$('#say').textContent='「グルル……うまそうな刀だ」';g.sy=setTimeout(()=>{if(g===me&&g.pro===5&&g.pt<2.3&&g.state==='play')$('#say').hidden=false},900)}$('#coach').hidden=true}}
  else if(g.pro===5){p.inv=1;p.ult=0;const b=g.boss;b.cd=99;{/* 手本の向きへ弾けば必ず届くように、遠い時は主が歩み寄る（序章だけ） */const x=p.x-b.x,y=p.y-b.y,D=Math.hypot(x,y);if(!p.dash&&D>200){const v=Math.min(D-200,(g.pt<2.4?300:140)*dt)/D;b.x+=x*v;b.y+=y*v}}if(g.pt>2.4){if(!(b.belly>0)){sfx('warn');$('#say').hidden=true}b.belly=1.2;TH.step()}}}
// 思い出から、いまへ
function memo(){const o=$('#pro'),L=['三年前、師匠は狼に喰われた。','十七の神器も、獣の腹の中。','残る一振りは、カイには抜けない。'];let i=0,at=performance.now();o.className='ov cd';o.hidden=false;o.innerHTML=`<img src="art/m1.webp" alt=""><div>${L.map(t=>`<p>${t}</p>`).join('')}</div><i></i>`;g.flash=0;
  o.onclick=()=>{const n=performance.now();if(n-at<900)return;if(n-at<2600){o.classList.add('al');at=n-2600;return}o.onclick=null;o.hidden=true;const p=P();g.ms=null;g.kb=null;p.dash=null;p.x=WW/2;p.y=WH*.62;g.cam.x=p.x;g.cam.y=p.y;g.en=[];for(let i=0;i<8;i++)spawnE(A[0].e[0],p.x+Math.cos(i*.785)*(190+i*14),p.y+Math.sin(i*.785)*(200+i*14));phase(2);g.state='play';last=performance.now();mood='fight';inp.on=false;coach('指を置いて、動かすと歩く');hud(true)}}
function scene(L,cb){const o=$('#pro');inp.on=false;g.num=g.num.filter(n=>!n.ms);/* 師匠の「あと半歩」は、台詞が言う。うしろに残さない */if(g.state==='play'){g.state='pause';g.prev='play'}$('#say').hidden=true;$('#coach').hidden=true;let i=-1,tm=0,full='',at=0;o.className='ov sc';o.hidden=false;
  const nx=()=>{const now=performance.now();if(now-at<(tm?250:420))return;at=now;if(tm){clearInterval(tm);tm=0;$('#pro p').textContent=full;return}if(++i>=L.length){o.onclick=o.onpointerdown=o.onpointerup=o.onpointercancel=null;return cb()}const[w,t,c]=L[i];full=t;o.innerHTML=`<div class="dl ${c||''}"><b>${w}</b><p></p><i></i></div>`;let n=0;tm=setInterval(()=>{const e=$('#pro p');if(!e||o.hidden){clearInterval(tm);tm=0;return}e.textContent=t.slice(0,++n);if(n%2)tone(c==='k'?330:c==='b'?110:196,c==='k'?320:105,.05,.05,'triangle');if(n>=t.length){clearInterval(tm);tm=0}},55)};
  /* はじいても進む：「はじけ」と習ったすぐ後なので、はじき続ける子が止まらないように */let sw=null;o.onpointerdown=e=>{sw=[e.clientX,e.clientY]};o.onpointercancel=()=>{sw=null};o.onpointerup=e=>{const s=sw;sw=null;if(s&&Math.hypot(e.clientX-s[0],e.clientY-s[1])>16)nx()};
  o.onclick=nx;nx()}
// はじくまで進まない場面
function gate(sm,img,h,msg,cl,cb){const o=$('#pro'),me=g;o.onclick=null;o.className=['ov','dr',cl].filter(Boolean).join(' ');o.innerHTML=`${img?'<div class="rays"></div>':''}${sm?`<small>${sm}</small>`:''}${img?`<img src="${img}" alt="">`:''}${h?`<h2>${h}</h2>`:''}<div class="hw">${ges('dash')}<b>${msg}</b></div>`;if(img)sfx('jingi');
  let s=null,n=0;const t0=performance.now(),go=(dx,dy)=>{if(g!==me||o.hidden||performance.now()-t0<500)return;o.hidden=true;o.onpointerdown=o.onpointermove=o.onpointerup=o.onpointercancel=null;g.state='play';last=performance.now();cb(dx,dy)};
  o.onpointerdown=e=>{s=[e.clientX,e.clientY];try{o.setPointerCapture(e.pointerId)}catch(_){}};o.onpointermove=e=>{if(s&&Math.hypot(e.clientX-s[0],e.clientY-s[1])>44)go(e.clientX-s[0],e.clientY-s[1])};
  o.onpointerup=o.onpointercancel=e=>{if(!s)return;const dx=e.clientX-s[0],dy=e.clientY-s[1];s=null;if(Math.hypot(dx,dy)>16)go(dx,dy);else if(++n>=3)go(1,-.6);else{const q=$('#pro .hw');q.classList.remove('wg');void q.offsetWidth;q.classList.add('wg')}};o.key=go}
function drawn(dx,dy){S.waza.dash=1;save();LOAN=Object.assign(makeItem(1,4,{j:'homura'}),{id:-1,lv:34});g.st=calc();const p=P();p.hp=g.st.HP;phase(4);g.k0=g.kills;g.nf=50;g.combo=0;g.spawnT=1;g.boon={};for(const e of g.en)e.gd=0;mood='fight';g.flash=1;g.shake=24;sfx('ult');call('抜けた！','#ffd85a',1.5,'疾走斬りを会得');g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.7,c:'#ff8a3a',z:340});dash(dx,dy);hud(true)}
// 腹を貫いた刃が、中で折れる
function snapB(){const o=$('#pro'),me=g;phase(6);mood='quiet';inp.on=false;$('#say').hidden=$('#coach').hidden=true;g.state='pause';g.prev='play';o.onclick=null;o.className='ov bt';o.innerHTML=`<img class="bb" src="art/b0.webp" alt=""><img class="bs2" src="${iicon({j:'homura'})}" alt=""><div class="bf"></div><img class="bh" src="art/m3.webp" alt=""><h2>パキンッ</h2>`;o.hidden=false;sfx('dash');setTimeout(()=>{if(g===me){sfx('ice');sfx('brk')}},620);
  setTimeout(()=>{if(g!==me||o.hidden)return;LOAN=null;g.st=calc();scene([['鬼熊ゴウラ','熱いッ……！ この刀……\nあの狼の匂いだ！','b'],['カイ','狼だと……？ 待て！\n師匠の刃を、返せ！','k']],()=>{o.className='ov tc';o.innerHTML=`<img src="art/m3.webp" alt=""><h1>神器狩りのカイ</h1><p>残ったのは、柄だけ。<br>折れた刃は、獣の腹の中。</p><button class="pri big">${PRS?'もどる':'手負いのゴウラを追う'}</button>`;sfx('jingi');o.querySelector('button').onclick=proEnd})},2100)}
/* ===== 結末: 稽古と同じ一太刀が、はじめて届く ===== */
function finale(){const e=g.boss,p=P(),me=g;g.sh=[];g.zn=[];g.ps=[];g.moons=[];g.later=[];for(const q of g.en)if(!q.boss)q.dead=1;g.en=[e];e.act=null;e.belly=0;e.brk=0;e.ar=0;e.cd=1e9;e.gd=1e9;e.kx=e.ky=0;e.x=clamp(e.x,200,WW-200);e.y=clamp(e.y,260,WH-420);p.dash=p.leap=null;p.z=0;p.x=e.x-110;p.y=e.y+210;p.face=1;g.cam.x=clamp(e.x-40,VW/2,WW-VW/2);g.cam.y=e.y+90;g.num=[];g.call=null;g.flash=0;g.red=0;mood='quiet';$('#bossbar').hidden=$('#coach').hidden=true;document.body.dataset.pro='e';
  scene([['？？？','あと半歩だ、カイ。\n踏み込め','w'],['カイ','その声……師匠、なのか','k']],()=>gate('','','','あの日と、同じように','fn',()=>{if(g!==me)return;g.fin=2;g.freeze=0;g.slow=.5;sfx('dash');const a=Math.atan2(e.y-p.y,e.x-p.x);p.ang=a;p.inv=9;p.dash={x:p.x,y:p.y,x2:e.x+Math.cos(a)*90,y2:e.y+Math.sin(a)*90,t:0,d:.3,xm:1,w:1.8};g.later.push({t:.34,f:()=>{e.gd=0;delete document.body.dataset.pro;g.flash=1;sfx('cut');if(!e.dead)kill(e,{})}})}))}
function trial(){if(g.mcT==null)g.mcT=g.maxCombo;g.rvt=rvOk(g);g.trial=14;g.esc=1;g.state='play';g.wave=4;g.boss=null;g.en=[];g.sh=[];g.zn=[];mood='fight';$('#bossbar').hidden=true;P().ult=100;g.combo=0;g.nf=50;call('試し斬り','#ffd85a',1.4,'無敵　神器の力を見よ');sfx('ult')}
function pierce(e){if(e.km)return;e.belly=0;e.act=null;e.cd=1.3;/* 神の光る腹：貫けば、かならず大きく削れる（GPI）。装備の差が出にくい、うでの見せ場 */if(kami()&&kmHas()){const d=Math.max(0,Math.min(e.max*GPI,e.hp-1,e.hp-e.max*(e.p2?g.kmW?0:kmV(e):.49)));e.hp-=d;g.piN=(g.piN||0)+1;g.pn=(g.pn||0)+1;HB.say('pn','腹を貫くほど、大技を押し返しやすい');if(d>0)num(e.x,e.y-e.r-30,fe(d),'#ffe45e',2)}addBreak(e,(kami()&&kmHas()?55:38)*(1+g.st.brk/200));P().ult=Math.min(100,P().ult+(kami()?8:14));g.zn=g.zn.filter(z=>!z.own);call('腹を貫いた！','#ffd85a',1);g.stop=.1;g.slow=.34;g.fx.push({k:'sil',x:e.x,y:e.y-20,t:0,d:1.1,c:'#ffd85a',i:iicon({j:B[e.bi].j}).slice(4,-5)});g.shake=14;parts(e.x,e.y,'#ffd85a',24,380,7);if(!g.pf){g.pf=1;g.frag++;num(e.x,e.y+(kami()?e.r+46:-110),'欠片 +1','#ffd85a',1.4)}S.tut=Math.max(S.tut,4)}
function ult(){const p=P(),st=g.st;if(p.ult<100||g.state!=='play'&&g.state!=='win')return;p.ult=0;if(!SIM&&!g.pro){g.ulN=(g.ulN||0)+1;if(!(S.tips||{}).ult)S.tips=Object.assign({},S.tips,{ult:1});$('#ult').classList.remove('ask');g.ulA=false;if(g.ulC)$('#coach').hidden=true}if(kmUp())kmPush(KMA2);p.inv=kami()?1:1.5;p.cast=.9;wake();g.freeze=.75;g.flash=.35;sfx('ult');g.sh=[];if(st.pw.t_x4)g.later.push({rt:1,t:1.2,f:()=>{g.fev=8;call('天衣','#ff9ad8',1.2,'攻撃が速くなる')}});const m=2.6,nm=WT[st.wt].ult,c=st.elm?EL[st.elm].c:'#ff5a5a';call('奥義・'+nm,c,1.3);
  g.dark=1.1;const vis=e=>Math.abs(e.x-g.cam.x)<VW/2+60&&Math.abs(e.y-g.cam.y)<VH/2+60;let ud=0,un=0;const uh=(e,o)=>{const h=e.hp;hurtE(e,m,o);if(e.boss&&h>e.hp){ud+=h-e.hp;un++}};
  g.later.push({rt:1,t:nm==='千閃'?.86:1,f:()=>{const e=g&&g.boss;if(e&&un>1&&!SIM)g.num.push({x:e.x,y:e.y-e.r-46,v:'奥義　'+fe(ud),c:'#ffd85a',t:-.7,s:1.4,lab:1,vx:0})}}); // 何度も斬るので、主に入った合計を最後に見せる
  if(nm==='千閃'){for(let i=0;i<12;i++)g.later.push({rt:1,t:.1+i*.055,f:()=>{const a=R()*TAU,q=rnd(-90,90),ox=p.x-Math.sin(a)*q,oy=p.y+Math.cos(a)*q;g.fx.push({k:'slash',x:ox-Math.cos(a)*460,y:oy-Math.sin(a)*460,x2:ox+Math.cos(a)*460,y2:oy+Math.sin(a)*460,t:0,d:.34,c,z:1.25});g.shake=8;sfx('cut');if(i%3===2)for(const e of [...g.en])if(!e.dead&&vis(e))uh(e,{dash:1,cut:1,cr:1,brk:1.2,big:1,noult:1,force:1})}})}
  else{g.later.push({rt:1,t:.6,f:()=>{g.fx.push({k:'boom',x:p.x,y:p.y,t:0,d:.6,c,z:430});for(let i=0;i<10;i++){const a=i/10*TAU;g.fx.push({k:'slash',x:p.x,y:p.y,x2:p.x+Math.cos(a)*480,y2:p.y+Math.sin(a)*480,t:0,d:.45,c,z:1.1})}g.shake=26;g.flash=.7;sfx('boom');sfx('cut')}});
    for(let i=0;i<4;i++)g.later.push({rt:1,t:.62+i*.07,f:()=>{for(const e of [...g.en])if(!e.dead&&vis(e))uh(e,{dash:1,cut:1,cr:1,brk:1.4,big:1,noult:1,force:1})}})}}
/* --- 傷の見せ方: いつ・だれに・何をされたかが、音なしでも一目で分かるように ---
   傷を受けるのは「赤い床」（zone・突進の赤い線）と「主の大技」だけ。敵にふれても、飛びかかられても減らない（12/25）。
   当たった瞬間は、画面を止めて、まわりを暗くし、カイと相手だけを見せる（hitFx・hsDraw）。g.hl に受けた傷を残し、負けた画面で振り返る */
let SRC=null;
const HW={zone:'攻撃',moe:'燃える体',km:'大技'},
/* 技の名前が、その主に合わない組（例：禍王の「氷の息」）。当たった時の札では、名前を言わない */MVO=['1bolt','3cross','4fan','4bolt','4moe','5fan','5bolt','7fan','9ring','10fan'];
const srcN=e=>e&&e.d?e.boss?(g.bn||e.d.n):e.d.n:'',srcI=e=>e&&e.d?e.boss?'b'+e.bi:'e'+e.t:'';
function hitFx(d,fr,x,y,w,src){const p=P(),L=g.hl=g.hl||[];L.push({n:srcN(src),im:srcI(src),w,f:fr});if(L.length>80)L.shift();
  let a=Math.atan2(p.y-y,p.x-x);if(Math.hypot(p.x-x,p.y-y)<6)a=-Math.PI/2;if(!p.dash&&!p.leap&&w!=='km')p.kb={x:Math.cos(a)*230,y:Math.sin(a)*230,t:.13};
  if(SIM)return;g.hs={t:0,d:w==='km'?1.3:.95,a,fr,w,src:src&&!src.dead?src:null,t1:(srcN(src)?srcN(src)+'の':'')+HW[w]};
  g.stop=Math.max(g.stop||0,fr>.2?.18:fr>.09?.13:.09);g.shake=Math.max(g.shake,fr>.2?20:12);g.red=.6;p.hg=Math.max(p.hg||0,p.hp+d);p.hgT=.45;
  sfx('hurt',fr>.15?1:0);if(navigator.vibrate)try{navigator.vibrate(fr>.2?70:35)}catch(e){}
  num(p.x,p.y-62,'-'+fe(d),'#ff4a5a',fr>.2?2.6:2.1);g.num[g.num.length-1].hu=1;const h=$('#hp');h.classList.remove('ht');void h.offsetWidth;h.classList.add('ht')}
const pinch=()=>g&&g.state==='play'&&!g.pro&&P().hp<g.st.HP*.3;
function pinTick(dt){const p=P(),on=pinch();if(p.hgT>0)p.hgT-=dt;else if(p.hg>p.hp)p.hg=Math.max(p.hp,p.hg-g.st.HP*dt*.9);
  if(on!==!!g.pin){g.pin=on;document.body.dataset.pin=on?'1':'';musLow(on);if(on&&!(g.pnT>g.t-12)){g.pnT=g.t;call('ピンチ！','#ff4a5a',1.3,'体力が、あとわずか',.2);sfx('pinch')}}
  if(on&&(g.hbT=(g.hbT||0)-dt)<=0){g.hbT=P().hp<g.st.HP*.15?.62:.86;sfx('heart')}}
// 当たった瞬間の絵（戦場の中に描く）
function hsDraw(){const h=g.hs;if(!h)return;const p=P(),e=h.src,dead=g.state==='dead',q=clamp(h.t/h.d,0,1);cx.globalAlpha=1;
  const fz=h.t<.15+(h.fr>.2?.07:0);if(fz||dead){cx.fillStyle=dead?'rgba(10,0,8,.6)':'rgba(24,0,8,.66)';cx.fillRect(g.cam.x-VW,g.cam.y-VH,VW*2,VH*2);
    if(e){cx.globalCompositeOperation='lighter';cx.globalAlpha=.8;const z=e.s*(e.boss?.9:1.3);cx.drawImage(glow('#ff2038'),e.x-z,e.y-e.s*.2-z,z*2,z*2);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;spr(srcI(e),e.x,e.y+e.r*.75,e.s*1.06,e.face)}}
  // どこから来たか：相手からカイへ、赤い線
  if(e&&h.t<.32&&!dead){const al=1-h.t/.32;cx.globalAlpha=al;cx.strokeStyle='#ff2a3a';cx.lineCap='round';cx.lineWidth=9*al+2;cx.beginPath();cx.moveTo(e.x,e.y-e.s*.15);cx.lineTo(p.x,p.y-10);cx.stroke();cx.strokeStyle='#ffe0d8';cx.lineWidth=3*al+1;cx.stroke();cx.lineCap='butt';cx.globalAlpha=1}
  // 当たった印：赤いとげとげと、つめあと
  if(h.t<.38&&!dead){const k=clamp(h.t/.07,0,1),al=h.t<.2?1:1-(h.t-.2)/.18,z=(34+Math.min(46,h.fr*170))*(.5+.5*k);cx.save();cx.translate(p.x,p.y-14);cx.globalAlpha=al;cx.rotate(h.a);
    for(const [m,c] of [[1.22,'#2a0008'],[1.05,'#ff2a3a'],[.62,'#ffe45e']]){cx.fillStyle=c;cx.beginPath();for(let i=0;i<20;i++){const r=z*m*(i%2?.56:1+.22*((i*37%10)/10)),t=i/20*TAU;cx[i?'lineTo':'moveTo'](Math.cos(t)*r,Math.sin(t)*r)}cx.closePath();cx.fill()}cx.restore();
    if(fz){cx.save();cx.translate(p.x+rnd(-3,3),p.y+16);cx.rotate(Math.cos(h.a)<0?-.42:.42);cx.shadowColor='#14060f';cx.shadowBlur=10;hero(0,0,p.face,0,1,false);cx.restore()}
    if(h.w==='km'){cx.save();cx.translate(p.x,p.y-14);cx.rotate(h.a+.7);cx.globalAlpha=al;cx.lineCap='round';for(const [lw,c] of [[9,'#5a0010'],[4,'#fff']])for(const o of [-15,0,15]){cx.lineWidth=lw;cx.strokeStyle=c;cx.beginPath();cx.moveTo(-34*k,o-6);cx.quadraticCurveTo(0,o+5,34*k,o-4);cx.stroke()}cx.restore();cx.lineCap='butt'}cx.globalAlpha=1}
  // 何をされたか
  if(!dead&&h.w!=='km'){const al=q>.75?(1-q)/.25:1,s=h.t<.09?1.35-h.t*4:1;cx.save();cx.globalAlpha=al;cx.font='900 16px "Zen Kaku Gothic New","Hiragino Sans",sans-serif';cx.textAlign='center';const t=h.t1,w=cx.measureText(t).width+20,X=clamp(p.x,g.cam.x-VW/2+w/2+10,g.cam.x+VW/2-w/2-10),L0=g.cam.x-VW/2,T0=g.cam.y-VH/2,on=y=>(HB.bt||[]).some(b=>X-w/2<L0+b[2]+4&&X+w/2>L0+b[0]-4&&y-16<T0+b[3]&&y+16>T0+b[1])||y>T0+VH-24;/* 画面の外へ切らさない。下のボタンや助言に重なる時は、カイの頭の上へ */if(h.up==null)h.up=on(p.y+62)?1:0;const Y=h.up?p.y-104:p.y+62;h.bx=[X,w/2+4,Y];cx.translate(X,Y);cx.scale(s,s);cx.fillStyle='#14060f';cx.fillRect(-w/2-2,-15,w+4,28);cx.fillStyle='#d81a2c';cx.fillRect(-w/2,-13,w,24);cx.fillStyle='#fff';cx.fillText(t,0,5);cx.restore()}}
// カイの足もとの体力：減っているあいだ出す。いま減った分は白く残ってから縮む
function hpDraw(){const p=P(),H=g.st.HP;if(g.pro||g.state!=='play'||p.leap||p.hp>=H*.995)return;const w=62,x=p.x-w/2,y=p.y+21,f=clamp(p.hp/H,0,1),o=clamp((p.hg||0)/H,0,1),low=f<.3;cx.fillStyle='#14060f';cx.fillRect(x-2,y-2,w+4,10);cx.fillStyle='#4a1a22';cx.fillRect(x,y,w,6);if(o>f){cx.fillStyle='#fff';cx.fillRect(x,y,w*o,6)}cx.fillStyle=low?(g.t*7|0)%2?'#ff2a3a':'#ff8a7a':f<.55?'#ffc83a':'#4dff9a';cx.fillRect(x,y,w*f,6)}
// 画面のふち：当たった向きが赤く光る。ピンチの間は、鼓動に合わせて赤くなる
function edgeDraw(){const h=g.hs;if(h&&h.t<.55&&g.state==='play'){const al=(1-h.t/.55)*(h.fr>.2?.95:.75),x=VW/2-Math.cos(h.a)*VW*.62,y=VH/2-Math.sin(h.a)*VH*.56,gr=cx.createRadialGradient(x,y,10,x,y,VH*.5);gr.addColorStop(0,`rgba(255,10,40,${al})`);gr.addColorStop(1,'rgba(255,10,40,0)');cx.fillStyle=gr;cx.fillRect(0,0,VW,VH)}
  const pn=pinch();if(!(g.red>0||pn))return;const b=pn?Math.pow(Math.max(0,Math.sin(g.t*(P().hp<g.st.HP*.15?10:7.3))),4):0,a=Math.max(Math.min(.62,g.red||0),pn?.3+.42*b:0),gr=cx.createRadialGradient(VW/2,VH/2,VH*(pn?.2:.28),VW/2,VH/2,VH*.6);gr.addColorStop(0,'#ff102000');gr.addColorStop(1,`rgba(255,8,36,${a})`);cx.fillStyle=gr;cx.fillRect(0,0,VW,VH)}
// 主の一撃の重さ：その地の強さに見合った装備なら 1。着こむほど軽く、弱いほど重い
const HF=1.4;const hitK=st=>clamp(eDM(g.lv)*1.6*.5/(1+st.def/(14*G(g.lv)+20))/st.HP/.1,.55,1.25);
function hurtP(d,x,y,w,raw,src,f){const p=P(),st=g.st,lm=w==='km'?0:g.lmv;g.lmv=0;/* 技の名札は、この1回だけ。当たらなかった時に残すと、次の傷に別の技の名が付く */if(TM&&TM.god||p.inv>0||g.state!=='play')return;if(g.kei)return KEI.hurt(src,lm);if(HB.block(f,w,x,y))return;if(!raw)d=f?st.HP*f*HF*hitK(st)*(g.dg>5?.8:1):st.HP*clamp(d*.5/(1+st.def/(14*G(g.lv)+20))/st.HP,.045,.09);HB.ki(-1,'hurt');g.mks=0;g.yo=null;if(g.sho)SIS.hurt(); // 赤い床：1回で体力の1割まで。床だけで倒れるのは、よけずに立ち続けた時
  const mm=w==='zone'&&src?HB.mkHit(src):'';whyAdd(w,d/st.HP);p.hp-=d;g.lo=Math.min(g.lo==null?1:g.lo,Math.max(0,p.hp/st.HP));p.inv=.8;hitFx(d,d/st.HP,x,y,w,src);if(mm&&g.hs){g.hs.t1=mm;g.hs.d=1.35/* 直し方の札は、読めるだけ残す */}else if(!SIM&&g.hs&&lm&&src&&src.boss){const M=(g.area>5?MVN2:MVN1)[lm];if(M&&!MVO.includes(src.bi+lm))g.hs.t1=srcN(src)+'の'+M[0]/* 何の技に当たったか（負けた画面と同じ名前） */}{const l=g.hl[g.hl.length-1];if(l&&lm)l.mv=lm;if(l&&mm)l.mk=g.mkL}
  if(p.hp<=0){if(st.pw.guts&&p.guts>0){p.guts--;MZ.pw('guts',null,'倒れる一撃を、耐えた');p.hp=st.HP*(st.aw.guts>3?1:.4);p.inv=1.6;call(st.aw.guts>3?'不滅':'不壊','#ffd85a',1.1,st.aw.guts>3?'全回復した':'神兜が耐えた');MZ.as('guts',()=>boom(p.x,p.y,260,5,'#ffd85a',0));return}
    p.hp=0;g.state='dead';g.over=1.5;g.slow=1;mood='home';{const L=g.hl||[],l=L[L.length-1];l&&l.w==='km'?call('押し負けた…','#ff5a6a',1.6,kmSub(g.kmB)):call('倒れた…','#ff5a6a',1.6,w==='moe'?'燃える体に、さわった':(srcN(src)||'敵')+'の攻撃')}}}
// 遠くから撃つ敵・主の弾は、ぜんぶ「赤い床」に落ちる。弾そのものは当たらない（どこが痛いかを、1つにするため）
function lob(e,x,y,r,d,c){const X=clamp(x,30,WW-30),Y=clamp(y,60,WH-30);zone(X,Y,r,.95,d,c);if(g.st.pw.mirror)g.zn[g.zn.length-1].lb={x:e.x,y:e.y};/* 雪鏡の子だけ：飛んでいる0.35秒の間に、回る鏡に触れたら、床ごと消える（mirLb） */if(!SIM)for(let i=0;i<7;i++)g.fx.push({k:'p',x:e.x+(X-e.x)*i/7,y:e.y+(Y-e.y)*i/7-Math.sin(i/7*Math.PI)*70,vx:0,vy:0,t:-.05*i,d:.3,c,z:9})}
const shuK=(st,f)=>(g.boss&&g.boss.hs?2.4:1.5)*st.ak('shura')*(st.aw.shura>3?Math.min(1,1+SHU-f):1-f); // 修羅の力（f＝残り体力の割合）。戦い・目覚めの知らせ・試し斬りで、同じ式を使う
const mirLb=(z,x,y)=>{const f=(z.m-z.t)/.35;if(f>1)return false;const X=z.lb.x+(z.x-z.lb.x)*f,Y=z.lb.y+(z.y-z.lb.y)*f-Math.sin(f*Math.PI)*70;if(Math.hypot(X-x,Y-y)>=34)return false;z.off=1;g.mrN=(g.mrN||0)+1;parts(X,Y,'#bff0ff',9,220,6);g.fx.push({k:'ring',x:X,y:Y,t:0,d:.28,c:'#bff0ff',z:64});sfx('ice');if(S.mez||g.mz)MZ.sh();return true};
function zone(x,y,r,t,d,c,o={}){if(!o.big)t*=1.3;g.zn.push({src:SRC,mv:o.own&&SRC&&SRC.boss&&SRC.act?SRC.act.k:0,x:clamp(x,30,WW-30),y:clamp(y,60,WH-30),r,t,m:t,d,c,...o})}

/* --- 敵の動き --- */
function ai(e,dt){const p=P(),dx=p.x-e.x,dy=p.y-e.y,D=Math.hypot(dx,dy)||1,sp=e.d.sp*(e.slow>0?.5:1)*(1+Math.min(.3,g.lv*.006))*(law(g.area,g.dg)?.k==='sp'?1.4:1);
  if(Math.abs(dx)>6&&!e.run)e.face=dx<0?-1:1;const dm=eDM(g.lv)*e.d.d;
  SRC=e;
  const mv=(k)=>{e.x+=dx/D*sp*k*dt;e.y+=dy/D*sp*k*dt};
  e.cd-=dt;if(e.sit&&S.tut<2&&g.t<40){if(e.hp<e.max)e.sit=0;return}
  switch(e.d.ai){
    case'chase':mv(1);break;
    case'shoot':if(D>210)mv(1);else if(D<130)mv(-.7);if(e.wind>0){e.wind-=dt;if(e.wind<=0)lob(e,p.x,p.y,50,dm*.8,A[g.area].a)}else if(e.cd<=0&&D<380&&g.zn.length<3){e.cd=rnd(4,6.5);e.wind=.3}break;
    case'charge':if(e.run>0){e.run-=dt;e.x+=e.rx*dt*430;e.y+=e.ry*dt*430}else if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.run=.5;g.zn.push({line:1,x:e.x,y:e.y,x2:e.x+e.rx*(215+e.r),y2:e.y+e.ry*(215+e.r),t:.52,m:1e-9,w:e.r+9,c:'#ff4a4a'})}}else{mv(1);if(e.cd<=0&&D<260){e.cd=rnd(3,4.4);e.wind=.65;e.rx=dx/D;e.ry=dy/D;g.zn.push({line:1,x:e.x,y:e.y,x2:e.x+e.rx*(215+e.r),y2:e.y+e.ry*(215+e.r),t:.65,m:.65,w:e.r+9,c:'#ff4a4a',e})}}break;
    case'flee':{e.lf=(e.lf||13)-dt;const k=D<260?-1:-.2;e.x+=(dx/D*k+Math.cos(g.t*1.3+e.ph)*.8)*sp*dt;e.y+=(dy/D*k+Math.sin(g.t*1.7+e.ph)*.8)*sp*dt;if(e.lf<=0){e.dead=1;g.fx.push({k:'puff',x:e.x,y:e.y,t:0,d:.4,c:'#ffd85a'});call('黄金狸が逃げた','#b9b4c4',1)}}break}
  if(e.run>0&&D<e.r+15&&e.hitT<=0){e.hitT=.9;hurtP(dm*1.4,e.x,e.y,'zone',0,e)}}
// 真の姿: 体力が半分を切ったら変わる。凍っていても崩れていても、攻撃が当たった時点で変わる（12/20）
function bossP2(e){const p=P(),b=B[e.bi],dm=eDM(g.lv)*1.6*(g.area>5?1.4:1);e.p2=1;e.sk=9;if(kmHas()&&!(g.kmTm>g.t-8))e.kmT=.35;if(has('leap')&&!e.hs){e.ar=1;if(!S.tar){S.tar=1;g.later.push({t:1.4,f:()=>coach('赤い鎧は「兜」で砕く')})}}e.act=null;e.belly=0;e.br=0;e.cd=1.2;e.s*=1.16;e.r*=1.08;g.sh=[];g.zn=g.zn.filter(z=>!z.own);call('真の姿',b.col,1.4,b.n+'が本気を出した');sfx('brk');sfx('ult');g.shake=22;g.flash=.5;g.slow=.5;parts(e.x,e.y,b.col,46,480,9);g.hz=[];g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.7,c:b.col,z:330});if(e.hs)HB.p2(e)}
function bossAI(e,dt){if(e.hs)return HB.ai(e,dt);SRC=e;const p=P(),b=B[e.bi],dx=p.x-e.x,dy=p.y-e.y,D=Math.hypot(dx,dy)||1,dm=eDM(g.lv)*(e.p2?1.95:1.6)*(g.area>5?1.4:1),rage=e.hp<e.max*.5;
  if(e.gd>0)e.gd-=dt;if(e.km&&kmHas()){e.face=dx<0?-1:1;return}if(e.p2&&!e.ar&&e.art>0&&e.brk<=0&&(e.art-=dt)<=0){e.ar=1;sfx('warn');g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.5,c:'#ff5a3a',z:170})}
  if(!g.first&&!g.pro&&!e.p2&&e.hp<e.max*.5&&e.born<=0&&!e.km){bossP2(e);return}
  if(e.brk>0){e.brk-=dt;return}
  if(g.first&&!e.t50&&e.hp<e.max*.6&&e.born<=0){e.t50=1;e.act={k:'big',t:0};e.belly=3;sfx('warn');g.sh=[];g.zn=[];coach('いまだ！ 光る腹へ はじけ')}
  if(kami()&&e.born<=0&&!(e.gd>0)&&(e.om=(e.om===undefined?1.4:e.om)-dt)<=0){e.om=e.p2?2.1:2.8;const q=Math.atan2(e.y-p.y,e.x-p.x),c=Math.cos(q),n=Math.sin(q),z1=(x,y,r)=>zone(x,y,r,.95,dm*GOM,b.col,{own:1,im:b.im,bolt:!b.im});z1(p.x,p.y,74);for(const l of e.p2?[170,310]:[210])z1(e.x+c*l+rnd(-24,24),e.y+n*l+rnd(-24,24),78);{const k=R()<.5?1:-1;if(e.p2)z1(p.x-n*150*k,p.y+c*150*k,70)}sfx('warn')}
  if(!e.act&&Math.abs(dx)>10)e.face=dx<0?-1:1;
  const ang=Math.atan2(dy,dx);
  if(!e.act){if(D>120){e.x+=dx/D*62*dt*(rage?1.35:1);e.y+=dy/D*62*dt*(rage?1.35:1)}e.cd-=dt*(rage?1.35:1);
    if(e.cd<=0){e.n++;if(kami()&&kmHas()?(e.n+1)%3===0:e.n%3===0&&kmHas()){/* 神の決め技：3つに1つ。大技のあとは、腹が光る（下の end） */e.act={k:e.p2||g.dg>1?b.big:b.at.find(q=>b.big.startsWith(q))||b.at[0],t:0,n:0,sg:kami()?1:0}}else if(e.n%3===0){e.act={k:'big',t:0};e.belly=e.p2?1.1:1.35;sfx('warn');if(S.tut<4)coach('いまだ！ 光る腹へ はじけ')}else{const AT=g.dg>5&&R()<.3?pick(B).at:b.at;e.act={k:AT[R()*AT.length|0],t:0,n:0}}}}
  else{const a=e.act;a.t+=dt;const end=c=>{e.sk=(e.sk||0)+1;if(a.sg){e.act={k:'rest',t:0};e.belly=e.p2?1.5:1.9;sfx('warn');if(!SIM&&!(S.tips||{}).bly){S.tips=Object.assign({},S.tips,{bly:1});coach('大技のあとは、腹が光る。はじけ！')}return}e.act=null;e.cd=(c||(kami()&&kmHas()?1.1:1.5))*(e.p2?.6:1);if(e.p2&&a.k!=='big'&&R()<.6)for(let i=0;i<3;i++)zone(p.x+rnd(-90,90)*!!i,p.y+rnd(-90,90)*!!i,58,.8+i*.12,dm*.85,b.col,{own:1,bolt:e.bi===2,im:b.im})};
    const charge=(n)=>{ // 予告 → 突進
      if(a.ph===undefined){a.ph=0;a.c=0}
      if(a.ph===0){a.ph=1;a.w=rage?.5:.65;const q=Math.atan2(p.y-e.y,p.x-e.x);a.rx=Math.cos(q);a.ry=Math.sin(q);e.face=a.rx<0?-1:1;g.zn.push({line:1,own:1,nop:1,x:e.x,y:e.y,x2:e.x+a.rx*(400+e.r),y2:e.y+a.ry*(400+e.r),t:a.w,m:a.w,w:e.r+8,c:'#ff4a4a'})}
      else if(a.ph===1){a.w-=dt;if(a.w<=0){a.ph=2;a.w=.52;sfx('dash')}}
      else if(a.ph===2){a.w-=dt;e.x+=a.rx*770*dt;e.y+=a.ry*770*dt;if(a.w<=0){g.shake=8;if(++a.c>=n)end();else a.ph=0}}};
    switch(a.k){
      case'big':e.belly-=dt;if(e.belly<=0){e.belly=0;e.act={k:b.big,t:0,n:0}}break;
      case'rest':e.belly-=dt;if(e.belly<=0){e.belly=0;e.act=null;e.cd=e.p2?.5:1}break;
      case'charge':charge(1);break;case'charge3':charge(3);break;
      case'slam':if(a.n<3&&a.t>a.n*.45){zone(p.x+p.vx*.3,p.y+p.vy*.3,72,.85,dm,b.col,{own:1});a.n++}if(a.t>2.2)end();break;
      case'ring':if(a.n<(rage?3:2)&&a.t>.3+a.n*.6){const r=105+a.n*92,N=6+a.n*3;for(let i=0;i<N;i++){const q=i/N*TAU+a.n*.4;zone(e.x+Math.cos(q)*r,e.y+Math.sin(q)*r,44,.85,dm,b.col,{own:1})}a.n++;sfx('warn')}if(a.t>2.4)end();break;
      case'fan':case'fan3':{const N=a.k==='fan'?1:3;if(a.n<N&&a.t>.25+a.n*.75){const o=ang+(a.n%2?.3:0);for(const w of[-.42,0,.42])for(let i=1;i<5;i++)zone(e.x+Math.cos(o+w)*(60+i*78),e.y+Math.sin(o+w)*(60+i*78),42,.7+i*.08,dm,b.col,{own:1});a.n++;sfx('swing')}if(a.t>1.3+N*.6)end();break}
      case'rain':if(a.n<9&&a.t>a.n*.14){zone(p.x+rnd(-170,170),p.y+rnd(-190,190),54,.9,dm,b.col,{own:1,bolt:e.bi===2,im:b.im});a.n++}if(a.t>2.4)end();break;
      case'bolt':if(a.n<16&&a.t>a.n*.15){zone(p.x+(a.n%2?rnd(-130,130):0),p.y+(a.n%2?rnd(-130,130):0),58,.75,dm,b.col,{own:1,bolt:1});a.n++}if(a.t>3.4)end();break;
      case'lava':if(a.n<3&&a.t>a.n*.75){for(let i=0;i<7;i++){const q=i/7*TAU+a.n*.4,r=90+a.n*95;zone(e.x+Math.cos(q)*r,e.y+Math.sin(q)*r,60,.85,dm,b.col,{own:1})}a.n++}if(a.t>3.2)end();break;
      case'spiral':case'spiral3':{const N=a.k==='spiral'?12:26;if(a.n<N&&a.t>.3+a.n*.1){for(const w of a.k==='spiral'?[0]:[0,Math.PI]){const q=a.n*.62+w,r=80+a.n%13*24;zone(e.x+Math.cos(q)*r,e.y+Math.sin(q)*r,44,.8,dm,b.col,{own:1})}a.n++}if(a.t>1.2+N*.1)end();break}
      // --- 神の庭 ---
      case'tide':case'tide3':{const N=a.k==='tide'?5:10;if(a.n<N&&a.t>.3+a.n*.3){if(a.n%5===0){a.gx=rnd(150,WW-150);a.dw=R()<.5?1:-1;a.y0=p.y-a.dw*250}const y=a.y0+a.dw*(a.n%5)*108,gx=a.gx+Math.sin(a.n)*70;for(let x=Math.max(50,p.x-330);x<Math.min(WW-50,p.x+340);x+=96)if(Math.abs(x-gx)>84)zone(x,y,54,.85,dm,b.col,{own:1,im:'x0'});a.n++;sfx('swing')}if(a.t>.9+N*.3)end();break}
      case'gale':case'gale3':{const N=a.k==='gale'?2:4;if(a.n<N&&a.t>.3+a.n*.7){for(let j=0;j<4;j++)for(let i=1;i<5;i++){const q=j/4*TAU+a.n*.4+(a.n%2?1:-1)*i*.24;zone(e.x+Math.cos(q)*(40+i*78),e.y+Math.sin(q)*(40+i*78),42,.65+i*.09,dm,b.col,{own:1})}a.n++;sfx('dash')}if(a.t>1.2+N*.7)end();break}
      case'vine':case'vine3':{const N=a.k==='vine'?1:3;if(a.n<N&&a.t>.3+a.n*.85){const o=ang+a.n*.39;for(let j=0;j<(N>1?7:5);j++)for(let i=1;i<6;i++){const q=o+j*TAU/(N>1?7:5);zone(e.x+Math.cos(q)*i*82,e.y+Math.sin(q)*i*82,42,.6+i*.09,dm,b.col,{own:1,im:'x2'})}a.n++;sfx('warn')}if(a.t>1+N*.85)end();break}
      case'hand':case'hand3':{const N=a.k==='hand'?1:4;if(a.n<N&&a.t>.2+a.n*.7){zone(p.x+p.vx*.25,p.y+p.vy*.25,118,.95,dm*1.25,b.col,{own:1,im:'x3'});a.n++;sfx('warn')}if(a.t>1.3+N*.7)end();break}
      case'blink':case'blink4':{const N=a.k==='blink'?1:4;if(a.n<N&&a.t>.15+a.n*.8){const q=R()*TAU;g.fx.push({k:'puff',x:e.x,y:e.y,t:0,d:.4,c:b.col});e.x=clamp(p.x+Math.cos(q)*210,80,WW-80);e.y=clamp(p.y+Math.sin(q)*230,130,WH-110);g.fx.push({k:'ring',x:e.x,y:e.y,t:0,d:.4,c:b.col,z:150});sfx('ice');a.q=.38;a.n++}if(a.q>0&&(a.q-=dt)<=0){const h=Math.atan2(p.y-e.y,p.x-e.x);for(const w of[-.3,0,.3])for(let i=1;i<4;i++)zone(e.x+Math.cos(h+w)*(50+i*80),e.y+Math.sin(h+w)*(50+i*80),42,.65+i*.07,dm,b.col,{own:1});sfx('swing')}if(a.t>.9+N*.8)end();break}
      case'sun3':if(a.n<3&&a.t>.1+a.n*1.15){zone(p.x,p.y,175,1.15,dm*1.35,b.col,{own:1,im:'x4'});a.n++;sfx('warn')}if(a.t>4.6)end();break;
      case'summon':if(!a.n){a.n=1;for(let i=0;i<5;i++)spawnE(A[g.area].e[0],clamp(e.x+rnd(-150,150),80,820),clamp(e.y+rnd(-150,150),100,1260))}if(a.t>1)end();break}}
  if(e.act&&e.act.ph===2&&D<e.r+14&&e.hitT<=0&&!p.leap){e.hitT=.8;hurtP(dm*1.3,e.x,e.y,'zone',0,e)}}

/* --- 1コマ進める --- */
const inp={on:false,x:0,y:0,ox:0,oy:0,s:[],kx:0,ky:0};
function step(rdt){
  if(!g||g.state==='pause'||g.state==='boon')return;
  let dt=Math.min(rdt,.034);
  if(g.fs&&g.boss&&!g.boss.dead&&g.boss.born<=0&&g.state==='play'){g.bgt=(g.bgt||0)+dt;if(g.bgt>=BIGT-BIGW){g.bgt=-BIGW;const b=g.boss,n=g.bgc=(g.bgc||0)+1,L=n>=BIGL;zone(L?WW/2:b.x,L?WH/2:b.y,L?Math.max(WW,WH)*1.2:BIGR,BIGW,0,'#ff4a4a',{big:1});if(!SIM)call(L?'主の最後の大技':'主の大技 '+n+'/'+BIGL,'#ff5a3a',BIGW,L?'避けられない':'赤い輪の外へ！')}}
  if(g.ts>0){g.ts-=dt;for(const e of g.en)if(!e.dead&&e.frz<.05&&e.pr!=='rei')e.frz=.05;if(g.ts<=0){g.ts=0;if(!SIM){const p=P();g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.35,c:'#c9d8ff',z:280});tone(260,1300,.25,.05,'sine')}}}
  {const cap=(a,n)=>{if(a&&a.length>n)a.splice(0,a.length-n)};cap(g.fx,FXM);cap(g.ps,140);cap(g.num,36);cap(g.tr,24);cap(g.moons,24);cap(g.sh,160);{const C=g.dr.filter(d=>d.g);if(C.length>24){C.sort((a,b)=>a.t-b.t);const k=C[C.length-1];for(let i=24;i<C.length;i++)if(C[i]!==k){k.g+=C[i].g;C[i].got=1}g.dr=g.dr.filter(d=>!d.got)}const H=g.dr.filter(d=>d.h);if(H.length>6){for(let i=6;i<H.length;i++)H[i].got=1;g.dr=g.dr.filter(d=>!d.got)}}}
  if(g.call){g.call.d-=dt;if(g.call.d<=0)g.call=null}
  g.shake=Math.max(0,g.shake-dt*42);g.flash=Math.max(0,g.flash-dt*2);g.red=Math.max(0,(g.red||0)-dt);if(g.hs&&(g.hs.t+=dt)>g.hs.d&&g.state==='play')g.hs=null;if(!SIM)pinTick(dt);g.dark=Math.max(0,(g.dark||0)-dt);
  const rd=dt;
  for(let i=g.later.length;i--;){const l=g.later[i];if(l.rt||!g.freeze||g.freeze<=0){l.t-=dt;if(l.t<=0){g.later.splice(i,1);l.by?byRun(l.by,l.f,l.bq):l.f()}}}
  if(g.stop>0){g.stop-=dt;dt*=.05}else if(g.cine){const c=g.cine;c.t+=rd;dt*=c.k+(1-c.k)*clamp((c.t-c.d+.16)/.16,0,1);if(c.t>=c.d)g.cine=null}else if(g.slow>0){g.slow-=dt;dt*=.32}else if(g.kei)dt*=KEI.sp();
  const fz=g.freeze>0;if(fz)g.freeze-=rd;
  fxStep(fz?rd:dt);if(fz){cam(rd);return}
  g.t+=dt;const p=P(),st=g.st,pw=st.pw;
  if(p.kb){const k=p.kb;k.t-=dt;if(!p.dash&&!p.leap){p.x=clamp(p.x+k.x*dt,40,WW-40);p.y=clamp(p.y+k.y*dt,70,WH-40)}if(k.t<=0)p.kb=null}
  // 移動
  let mx=inp.kx,my=inp.ky;if(inp.on){const dx=inp.x-inp.ox,dy=inp.y-inp.oy,l=Math.hypot(dx,dy);if(l>8){const k=Math.min(1,l/34);mx=dx/l*k;my=dy/l*k}}
  const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
  if(p.leap){}else if(p.dash){const d=p.dash;d.t+=g.cine&&g.cine.mk&&!(g.stop>0)?rd*.75:dt;const f=Math.min(1,d.t/d.d),q=1-(1-f)**2;p.x=d.x+(d.x2-d.x)*q;p.y=d.y+(d.y2-d.y)*q;g.tr.push({x:p.x,y:p.y,t:0,f:p.face});
    const tk=!d.tb?g.en.find(e=>e.th&&!e.dead&&dist(e,p)<e.r+20):null;if(tk){const a=Math.atan2(p.y-tk.y,p.x-tk.x);p.x=clamp(tk.x+Math.cos(a)*(tk.r+26),40,WW-40);p.y=clamp(tk.y+Math.sin(a)*(tk.r+26),70,WH-40);sfx('forge');g.shake=9;parts((p.x+tk.x)/2,(p.y+tk.y)/2,'#ff8a5a',12,300,5);wLab('はじかれた','#ff8a7a');if(!S.tth&&!g.kei/* 稽古では使わない。はじめての実戦の一言を、残しておく（第16版） */){S.tth=1;coach('赤い棘は「兜」で砕く')}}
    const wk=tk?null:HB.wall(p,d);if(wk){const a=Math.atan2(p.y-wk.y,p.x-wk.x);p.x=clamp(wk.x+Math.cos(a)*(wk.r+18),40,WW-40);p.y=clamp(wk.y+Math.sin(a)*(wk.r+18),70,WH-40)}
    if(f>=1||tk||wk){p.dash=null;p.after=.8;wake();const m=2.6*(1+st.dash/100)*(d.xm||1);g.sw=d.w;if(d.ia){g.shake=16;g.flash=.25}const k0=g.kills;g.ds=d;slash(d.x,d.y,p.x,p.y,m,1);if(g.han>0&&!d.tri&&g.boss&&(d.hn||g.han>g.t&&(g.lh||0)>0))HB.han(g.boss,d);g.ds=null;if(d.ia&&(g.lh||0)>0)wzN('iai');if(p.ld){p.ld.h=g.lh||0;p.ld.H=g.lH}else if(d.bk&&(g.lh||0)>0)g.tbN=Math.max(g.tbN||0,new Set([...d.lH||[],...g.lH]).size);/* 燕返しは、突き抜けて斬ったあとだけ */HB.land(p,d);if(pw.dragon&&g.boss&&g.boss.hs&&!g.boss.dead&&dist(g.boss,p)<560){const q=Math.atan2(g.boss.y-p.y,g.boss.x-p.x);g.ps.push({k:'dragon',x:p.x,y:p.y-10,vx:Math.cos(q)*640,vy:Math.sin(q)*640,m:1.9*st.ak('dragon'),el:1,c:'#ffb03a',r:34,l:.95,pc:99,h:{}})}if(d.mk){HB.mkEnd(d);HB.counter({x:d.x,y:d.y,x2:p.x,y2:p.y},m)}if(d.bk)tsubame(d,m,g.kills-k0);if(d.bk&&p.ld==null&&(g.lh||0)>0)HB.cb('back',{x:d.x,y:d.y,x2:p.x,y2:p.y});if(d.ia&&(g.lh||0)>0)HB.cb('iai',d);if(d.mk)issen(d,g.kills-k0);
       if(st.dbl&&R()*100<st.dbl)g.later.push({t:.12,f:()=>{wLab('二の太刀','#ff9ad8');slash(d.x,d.y,d.x2,d.y2,m*.8)}});
       {const D={x:d.x,y:d.y,x2:p.x,y2:p.y},u=st.cx.uzu,q4=k=>st.aw[k]>3;
       if(pw.tide)byRun('j:shio',()=>KF.tide(D,jv('tide',st.aw.tide),st.ak('tide')));
       if(pw.gale){byRun('j:kaze',()=>KF.gale(D,jv('gale',st.aw.gale)+(u?q4('tide')?3:1:0),st.ak('gale')));if(u)cLab('uzu',p.x,p.y)}
       if(pw.thorn)byRun('j:ibara',()=>KF.thorn(D,jv('thorn',st.aw.thorn),st.ak('thorn'),q4('thorn')));
       if(pw.warp){byRun('j:yata',()=>KF.warp(D,jv('warp',st.aw.warp),st.ak('warp'),{arm:1}));if(st.cx.senei){cLab('senei',p.x,p.y);g.later.push({t:.5,f:()=>KF.warp(D,jv('warp',st.aw.warp),st.ak('warp')*.8)})}}
       if(st.hh)hhDash(D,d,m);
       if(pw.all)byRun('j:mumei',()=>mumei(D));
       // 神威: 重ねた超神器の数だけ、天から光の剣が落ちる
       if(st.spS&&!(g.kmT>g.t)){const L=nl(p.x,p.y,430,Math.min(5,st.spS));if(L.length){g.kmT=g.t+.55;L.forEach((e,i)=>g.later.push({t:.1+i*.07,f:()=>{const X=e.x,Y=e.y;g.fx.push({k:'img',i:'x6',m:'drop',x:X,y:Y,t:0,d:.42,z:190});g.later.push({t:.1,f:()=>{g.shake=Math.max(g.shake,9);sfx(i?'cut':'brk');boom(X,Y,92,3.4*(1+.25*st.spS)*(1+st.kami/100)*(1+st.jk/100),'#ffe9a0',1,i>0)}})}}))}}}
      if(pw.clone)g.later.push({t:.34,f:()=>{g.tr.push({x:d.x2,y:d.y2,t:0,f:p.face,c:1});g.tg='clone';g.bq=MZ.sq();slash(d.x,d.y,d.x2,d.y2,m*1.35*st.ak('clone'),0,1);g.tg=0;g.bq=0}});if(st.aw.clone>3)for(const w of[.48,.62])g.later.push({t:w,f:()=>{g.tr.push({x:d.x2,y:d.y2,t:0,f:p.face,c:1});slash(d.x,d.y,d.x2,d.y2,m*.5*st.ak('clone'),0,1)}});
      const cb=st.cx,X=p.x,Y=p.y,da=Math.atan2(d.y2-d.y,d.x2-d.x);
      if(cb.funka2)cLab('funka2',X,Y);if(cb.ryuku)cLab('ryuku',X,Y);if(cb.arashi)cLab('arashi',X,Y-(cb.ryuku?34:0));if(cb.soei)cLab('soei',X,Y);
      if(cb.funka2)g.en.filter(e=>!e.dead&&dist(e,p)<330).slice(0,7).forEach((e,i)=>g.later.push({by:'c:funka2',t:.28+i*.05,f:()=>boom(e.x,e.y,96,3.4,'#ff5a1a',1,i>2?1:0)}));
      if(cb.ryuku){for(let i=0;i<5;i++)for(const q of[-1,1])g.ps.push({k:'dragon',x:d.x+(d.x2-d.x)*i/4,y:d.y+(d.y2-d.y)*i/4,vx:Math.cos(da+q*1.57)*600,vy:Math.sin(da+q*1.57)*600,by:'c:ryuku',m:1.5,el:1,c:'#ffb03a',r:32,l:.5,pc:99,h:{}})}
      if(cb.arashi)for(let i=0;i<16;i++){const a=i/16*TAU;g.ps.push({k:'arrow',x:X,y:Y-10,vx:Math.cos(a)*680,vy:Math.sin(a)*680,by:'c:arashi',m:1.3,el:0,c:'#ffe0a0',r:13,l:.5,pc:6,h:{}})}
      if(cb.soei)for(const w of[.56,.78])g.later.push({by:'c:soei',t:w,f:()=>{g.tr.push({x:d.x2,y:d.y2,t:0,f:p.face,c:1});slash(d.x,d.y,d.x2,d.y2,m*1.2,0,1)}});
      if(cb.hyogoku)g.later.push({by:'c:hyogoku',t:.6,f:()=>{const L=g.en.filter(e=>!e.dead&&e.frz>0);if(L.length||g.boss){cLab('hyogoku',X,Y);sfx('ice');g.shake=12;g.flash=.25}for(const e of L)boom(e.x,e.y,82,4,'#8fe3ff',2,1);if(g.boss&&!g.boss.dead&&Math.hypot(g.boss.x-X,g.boss.y-Y)<240)boom(g.boss.x,g.boss.y,90,4,'#8fe3ff',2,1)}});
      if(pw.icefoot){sfx('ice');const ir=st.aw.icefoot>3?330:165;g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.45,c:'#8fe3ff',z:ir+5});for(const e of [...g.en])if(!e.dead&&dist(e,p)<ir+e.r){if(!e.boss)e.frz=2.4;hurtE(e,2.4*st.ak('icefoot'),{el:2,nocrit:1,ch:1,k:'ift'});if(g.mz&&!e.dead&&!e.boss&&e.frz>0)MZ.fz(e)}}}}
  else if(g.state==='play'||g.state==='win'){p.vx=mx*st.MS;p.vy=my*st.MS;p.x=clamp(p.x+p.vx*dt,40,WW-40);p.y=clamp(p.y+p.vy*dt,70,WH-40);if(g.fev>0&&(g.ft=(g.ft||0)+dt)>.05){g.ft=0;g.tr.push({x:p.x,y:p.y,t:0,f:p.face,c:1})}if(ml>.1){if(Math.abs(mx)>.15&&p.sw<=.2)p.face=mx<0?-1:1;p.anim+=dt*9;p.still=0;if(S.tut===0&&has('dash')&&g.t>1.2){S.tut=1;coach('すばやく はじくと「疾走斬り」。並んだ敵を斬り抜けろ')}}else{p.still+=dt;p.anim=0}}
  // 先行入力：疾走・兜割り・奥義の間に弾いた分は、終わってすぐ出る（12/26まで、ためたまま捨てていた）
  if(p.buf){p.buf.t-=rd;if(p.buf.t<=0||g.state!=='play'&&g.state!=='win')p.buf=null;else if(!p.dash&&!p.leap&&!(g.freeze>0)){const b=p.buf;p.buf=null;if(b.ia)p.iai=1;dash(b.dx,b.dy)}}
  if(p.wq){p.wq.t-=dt;if(p.wq.t<=0)p.wq=null;else if(!p.dash&&!p.leap){const k=p.wq.k;p.wq=null;k==='s'?spin():leap()}}
  p.cs=Math.max(0,(p.cs||0)-dt);p.cl=Math.max(0,(p.cl||0)-dt);p.sp=Math.max(0,(p.sp||0)-dt);p.mkb=Math.max(0,(p.mkb||0)-rd);
  if(p.leap){const l=p.leap;l.t+=dt;if(!l.e.dead){l.x2=l.e.x;l.y2=l.e.y+l.e.r*.5}const f=Math.min(1,l.t/l.d);p.x=l.x+(l.x2-l.x)*f;p.y=l.y+(l.y2-l.y)*f;p.z=Math.sin(f*Math.PI)*130;if(f>=1){const le=l.e;p.leap=null;p.z=0;land(le)}}
  if(has('iai')&&inp.on&&!p.dash&&Math.hypot(inp.x-inp.ox,inp.y-inp.oy)<=9){p.hl=(p.hl||0)+rd;if(p.hl>iaT()&&!p.iai){p.iai=1;sfx('ice');g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.35,c:'#ffd85a',z:90})}}else p.hl=0;
  p.inv-=dt;p.after-=dt;p.sw=Math.max(0,p.sw-dt*5);p.cast=Math.max(0,(p.cast||0)-dt);
  if(g.fev>0){g.fev-=dt;g.ct=Math.max(g.ct,1)}g.ct-=dt;if(g.ct<=0){g.combo=0;g.nf=50}if(g.hyn&&(g.hyt-=dt)<=0)g.hyn=0;g.pwr=(g.hyn||0)*.03*(1+.25*(st.aw.haya||0))+Math.min(.5,g.combo*.005)+(g.fev>0?.5:0)+(pw.shura?shuK(st,p.hp/st.HP):0);
  if(g.state!=='dead')attack(dt);
  // 神器のはたらき
  if(g.state==='play'){
    const LT=lit();if(st.hh&&LT)hhTick(dt);if(pw.turret){g.tTur-=dt;if((LT||g.boss&&g.boss.hs)&&g.tTur<=0){const e=near(p.x,p.y,g.boss&&g.boss.hs?430:340);if(e){g.tTur=.28;const a0=Math.atan2(e.y-p.y,e.x-p.x);for(const q of st.aw.turret>3?[-.36,-.18,0,.18,.36]:[0]){const a=a0+q;g.ps.push({k:'arrow',x:p.x,y:p.y-26,vx:Math.cos(a)*720,vy:Math.sin(a)*720,m:.7*st.ak('turret'),el:0,c:'#ffe0a0',r:11,l:.6,pc:2,h:{}})}}}}
    if(st.aw.star>3){g.tSt=(g.tSt||.5)-dt;if(LT&&g.tSt<=0){g.tSt=.8;g.en.filter(e=>!e.dead&&dist(e,p)<430).sort(()=>R()-.5).slice(0,5).forEach((e,i)=>g.later.push({t:i*.07,f:()=>{g.fx.push({k:'slash',x:e.x+130,y:e.y-380,x2:e.x,y2:e.y,t:0,d:.26,c:'#bff4ff',z:.8});boom(e.x,e.y,80,.6*st.ak('star'),'#ffd85a',3,1)}}))}}
    if(pw.erupt){g.tEr-=dt;if(LT&&g.tEr<=0&&near(p.x,p.y,419)){g.tEr=g.boss&&g.boss.hs?Math.min(3.6,jv('erupt',st.aw.erupt)):jv('erupt',st.aw.erupt);const L=g.en.filter(e=>!e.dead&&dist(e,p)<420).slice(0,7),q=MZ.sq();L.forEach((e,i)=>g.later.push({t:.1+i*.07,f:()=>{g.tg='erupt';g.bq=q;boom(e.x,e.y,96,6.5*st.ak('erupt'),'#ff6a2a',1);g.tg=0;g.bq=0}}))}}
    if(pw.fist){g.tFi=(g.tFi===undefined?1.2:g.tFi)-dt;if(LT&&g.tFi<=0&&near(p.x,p.y,430)&&FIST.at({})/* とどく敵がいない間は、使わずに待つ（空振りさせない） */){g.tFi=2.4;byRun('j:gasha',()=>KF.fist({x2:p.x,y2:p.y},jv('fist',st.aw.fist),st.ak('fist'),{arm:1}))}}
    for(const w of g.tor){w.l-=dt;w.t-=dt;const e=near(w.x,w.y,420);if(e){const D=dist(e,w)||1;w.x+=(e.x-w.x)/D*120*dt;w.y+=(e.y-w.y)/D*120*dt}for(const q of g.en)if(!q.dead&&!q.boss&&!q.th){const D=dist(q,w)||1;if(D<175&&D>24){q.kx+=(w.x-q.x)/D*900*dt;q.ky+=(w.y-q.y)/D*900*dt}}if(w.t<=0){w.t=.28;for(const q of[...g.en])if(!q.dead&&dist(q,w)<78+q.r){const f=()=>hurtE(q,w.m,{el:0,nocrit:1,noult:1,ch:1,ch2:1});w.j?MZ.as('gale',f,w.q=w.q||MZ.sq()):f()}}}g.tor=g.tor.filter(w=>w.l>0);
    if(pw.aura){g.tAu=(g.tAu||0)-dt;if(LT&&g.tAu<=0){g.tAu=.35;for(const e of [...g.en])if(!e.dead&&dist(e,p)<(st.aw.aura>3?200:104)+e.r)hurtE(e,(e.hs?1.1:.8)*st.ak('aura'),{el:1,nocrit:1,noult:1,k:'aura'})}}
    if(pw.mirror&&LT){const mn=st.mn,mr=st.mr;if(st.cx.shiro&&(g.ms=(g.ms||0)-dt)<=0&&g.en.length){g.ms=1.5;cLab('shiro',p.x,p.y-30);sfx('ice');for(let i=0;i<14;i++){const a=i/14*TAU;g.ps.push({k:'shard',x:p.x+Math.cos(a)*100,y:p.y+Math.sin(a)*100,vx:Math.cos(a)*520,vy:Math.sin(a)*520,m:2.4,el:2,c:'#bff0ff',r:15,l:.45,pc:9,h:{}})}}g.mir+=dt*3.4;for(let i=0;i<mn;i++){const a=g.mir+i*TAU/mn,x=p.x+Math.cos(a)*mr,y=p.y+Math.sin(a)*mr;for(const s of g.sh)if(s.l>0&&Math.hypot(s.x-x,s.y-y)<30){s.l=0;parts(s.x,s.y,'#bff0ff',4);if(S.mez||g.mz)MZ.sh()}for(const z of g.zn)if(z.lb&&!z.off)mirLb(z,x,y);for(const e of g.en)if(!e.dead&&!(e.mt>g.t)&&Math.hypot(e.x-x,e.y-y)<24+e.r){e.mt=g.t+.4;hurtE(e,1.6*st.ak('mirror'),{el:2,nocrit:1,k:'mirror'})}}if(g.zn.some(z=>z.off))g.zn=g.zn.filter(z=>!z.off)}
  }
  const LM=lit();for(const m of g.moons){if(LM)m.l-=dt;m.a+=dt*5.2;const bg=st.cx.gesshoku,r=(bg?150:118)+Math.sin(g.t*3+m.a)*(bg?40:14);m.x=p.x+Math.cos(m.a)*r;m.y=p.y+Math.sin(m.a)*r;if(LM)for(const e of g.en)if(!e.dead&&!(m.h[e.ph]>g.t)&&Math.hypot(e.x-m.x,e.y-m.y)<(bg?44:22)+e.r){m.h[e.ph]=g.t+.35;if(bg){p.hp=Math.min(st.HP,p.hp+st.HP*.004);cLab('gesshoku',e.x,e.y)}hurtE(e,(bg?2.8:1.35)*st.ak('moon'),{el:0,nocrit:1,chn:1,k:'moon'})}}
  g.moons=g.moons.filter(m=>m.l>0);
  // 湧き
  if(g.pro)proStep(dt);if(g.kei){KEI.tick(dt);if(!g||!g.kei)return}
  if(g.trial>0){g.trial-=g.dm?rd:dt;/* 試し斬りは、当たった時の一瞬の止めも入れて、見た目の14秒で終わる */p.inv=1;g.spawnT-=dt;if(g.sn)DM.scn(dt);else if(g.spawnT<=0&&g.en.length<40){g.spawnT=g.dm&&DM.kind()!=null?.9:.28;if(g.dm)DM.tick();const a=R()*TAU,D=rnd(170,270),X=clamp(p.x+Math.cos(a)*D,90,WW-90),Y=clamp(p.y+Math.sin(a)*D,140,WH-90),e0=g.dm&&DM.kind()!=null?DM.kind():pick(A[g.area].e);for(let i=0;i<(g.dm&&DM.kind()!=null?4:7);i++){const b=i/7*TAU;spawnE(e0,clamp(X+Math.cos(b)*44*!!i,MG,WW-MG),clamp(Y+Math.sin(b)*44*!!i,MG+40,WH-MG))}}
    if(g.trial<=0){g.state='win';g.over=1.6;g.boss={dead:1,t1:1,hp:0,max:1,brk:0,br:0};for(const e of g.en){e.dead=1;parts(e.x,e.y,'#ffd85a',6)}g.en=[];g.flash=.5;{const o=DM.fi();call(o[0],'#ffd85a',1.6,o[1])}sfx('cut')}}
  else if(g.state==='play'&&g.wave<=3){g.spawnT-=dt;const al=g.en.length;if(g.q.length&&g.spawnT<=0&&al<40&&HB.squad())g.spawnT=g.hy?.1:al<14?.3:.7;else if(g.q.length&&g.spawnT<=0&&al<46){const kd=g.first||g.q.length<5?'':has('leap')&&g.en.filter(e=>e.th).length<(law(g.area,g.dg)?.k==='th'?3:1)&&R()<(law(g.area,g.dg)?.k==='th'?.6:.24)?'th':has('spin')&&new Set(g.en.filter(e=>e.ln).map(e=>e.ln)).size<2&&R()<.3?'ln':'';g.lg=(g.lg||0)+1;const n=Math.min(g.q.length,5+(R()*3|0)),a=R()*TAU,D=rnd(215,290);let X=p.x+Math.cos(a)*D,Y=p.y+Math.sin(a)*D*1.2;if(X<90||X>WW-90)X=p.x-Math.cos(a)*D;if(Y<130||Y>WH-90)Y=p.y-Math.sin(a)*D*1.2;for(let i=0;i<n;i++){const b=i/n*TAU,q=i?rnd(34,62):0,e=spawnE(g.q.shift(),clamp(X+Math.cos(b)*q,MG,WW-MG),clamp(Y+Math.sin(b)*q,MG+40,WH-MG));if(e.t===11)continue;if(kd==='ln'){e.ln=g.lg;e.sh=0}if(kd==='th'&&!i){e.th=1;e.sh=0;e.max=e.hp*=4;e.r*=1.35;e.s*=1.45}}g.spawnT=g.hy?.07:al<14?.22:.6}
    if(g.fs&&g.wave<3&&(g.t>=g.fsN||!g.q.length&&!g.en.length)){g.fsN=g.t+FUW;g.wave++;g.q.push(...fuQ(g.fs,g.wave));if(!SIM){const w=$('#wv');w.classList.remove('big');void w.offsetWidth;w.classList.add('big')}}else{if(!g.q.length&&g.en.length&&g.en.length<=RB.FEW&&!g.fs&&!g.pro&&has('dash')){g.tl=(g.tl||0)+dt;RB.rush(dt)}else g.tl=0;if(!g.q.length&&RB.next()&&has('dash')){if(!g.fs&&(g.wave===3||g.first&&g.wave===2))RB.sweep();if(g.fs)nextWave();else if(g.wave<3&&!(g.first&&g.wave===2))openBoon();else nextWave()}}}
  // 敵
  for(const e of g.en){if(e.dead)continue;if(e.born>0){e.born-=dt;continue}e.fl-=dt;e.hitT-=dt;e.slow-=dt;
    e.x+=e.kx*dt;e.y+=e.ky*dt;const k=Math.pow(.002,dt);e.kx*=k;e.ky*=k;
    if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.5;hurtE(e,.22,{el:1,nocrit:1,noult:1})}if(e.dead)continue}
    if(e.frz>0&&(e.pr==='tetsu'||HB.sup(e))&&!(g.ts>0))e.frz=0;if(e.hs)HB.furi(e,dt);if(e.frz>0){e.frz-=dt;if(e.boss&&!e.hs&&e.brk>0)e.brk-=dt;/* 時を止めても、崩れは長くならない（主が、ほとんど動けなくなっていた） */continue}if(e.kz>0){e.kz-=dt;continue}/* 骨の拳で、ひっくり返っている */
    if(g.state!=='dead'&&!(kmUp()&&!e.boss)){g.kei?KEI.ai(e,dt):e.boss?bossAI(e,dt):e.lamp||e.tk&&!e.wf?0:ai(e,dt)}
    e.x=clamp(e.x,40,WW-40);e.y=clamp(e.y,80,WH-40)}
  for(let i=0;i<g.en.length;i++)for(let j=i+1;j<g.en.length;j++){const a=g.en[i],b=g.en[j];if(a.boss||b.boss)continue;const dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.8,q=dx*dx+dy*dy;if(q<m*m&&q>.1){const d=Math.sqrt(q),f=(m-d)/d*.25;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}}
  g.en=g.en.filter(e=>!e.dead);
  if(!S.twk&&!SIM&&g.state==='play'&&!g.pro&&!g.trial&&!g.kei/* 稽古で、本番の1回だけの案内を使いきらない */&&g.t>1.2&&S.inv.some(i=>i.j&&isEq(i))){/* 着けている神器の、本当の出し方だけを言う（JIT.HOW。いつも効く物だけなら、言わない） */const h=S.inv.filter(i=>i.j&&isEq(i)).map(i=>(JI.how(i)||['l'])[0]);if(h.some(x=>x!=='a')){S.twk=1;coach(h.includes('l')?'神器は、はじきや技で目を覚ます':'神器の技は、はじくと出る')}}
  /* 守りの糸（太鼓・影狼）がある間は、「旋」の上に▼を出し、奥義の▼は引っこめる。斬っても通らないまま2秒たったら、言葉でも言い、ほかの助言は待たせる（第14版。前は、守られている間も「いまだ、斬れ」と出て、▼は奥義を指していた） */
  if(!SIM){const L=g.state==='play'&&!g.pro&&!kmUp()&&has('spin')?itoL():[],rd=L.length&&!(P().cs>0);g.itW=L.length?(g.itW||0)+dt:0;const o=!!rd&&g.itW>((S.tips||{}).cut?3:.5);if(o!==!!g.itU){g.itU=o;$('#bsp').classList.toggle('ask',o)}const iA=L.length>0&&g.itW>.5;if(iA&&!g.itA){const c=$('#coach');if(!c.hidden&&!c.textContent.includes('糸'))c.hidden=true/* 前の話は、ひっこめる */}g.itA=iA;if(L.length&&g.itW>2&&g.t-(g.itT??-9)<1.5&&!(g.t-(g.itC??-9)<6.5)){g.itC=g.t;coach(L.some(q=>dist(q,P())<290)?'<b>糸を、「旋」で断て。</b>斬っても、通らない':'<b>糸へ近づいて、「旋」で断て。</b>斬っても、通らない',1)}
   const bb=$('#bossbar'),v=L.length?'1':'';if((bb.dataset.tk||'')!==v){if(v)bb.dataset.tk=v;else delete bb.dataset.tk;if(!v&&g.itC!=null)$('#coach').hidden=true}}
  /* 奥義を一度も使っていない人にだけ：たまったら、ボタンの上に▼を出し、戦いごとに一度だけ言う（押したら、もう出さない） */if(!SIM&&g.state==='play'&&!g.pro&&P().ult>=100)g.ulF=(g.ulF||0)+dt;/* たまったまま使わなかった秒（負けの画面で使う） */if(!SIM&&!(S.tips||{}).ult){const f=g.state==='play'&&!g.pro&&!kmUp()&&P().ult>=100;g.ulT=f?(g.ulT||0)+dt:0;const o=g.ulT>.5&&!g.itA;if(o!==!!g.ulA){g.ulA=o;$('#ult').classList.toggle('ask',o)}if(o&&!g.ulC&&($('#coach').hidden||g.ulT>2.6)){/* ほかの助言が出ている間は、読み終わるまで待つ（▼は先に出ている） */g.ulC=1;coach('<b>赤く光るボタンを、押そう。</b>いちばん強い技だ')}}
  if(!S.tsh&&g.en.some(e=>e.sh&&e.born<=0)){S.tsh=1;coach('青い殻は、はじいて割れ！')}
  kmTick(dt);
  // 予告円
  HB.tick(dt);for(const z of g.zn){if(z.keep!=null)continue;if(z.e&&z.e.dead){z.t=-1;continue}if(g.ts>0)continue;z.t-=dt;if(z.t<=0&&z.own)HB.hot(z);if(z.t<=0&&z.hl){if(z.bt)g.fx.push({k:'bolt',x:z.x,y:z.y,x2:z.x2,y2:z.y2,t:0,d:.25,c:z.c,s:R()*99,w:2.2});else g.fx.push({k:'slash',x:z.x,y:z.y,x2:z.x2,y2:z.y2,t:0,d:.3,c:z.c,z:1.4});sfx(z.bt?'zap':'cut')}else if(z.t<=0&&z.bz){g.shake=20;g.flash=.35;sfx('ice');sfx('boom');if(!SIM&&HB.safe(z))num(p.x,p.y-60,'しのいだ！','#bff0ff',1.5)}else if(z.t<=0&&!z.line){if(z.big){if(dist(z,p)<z.r+6)bigHit();else{g.bigN=(g.bigN||0)+1;g.bigA=(g.bigA||0)+1;if(!SIM)call('見切った','#9ff6ff',.8)}}else if(!z.own&&HB.inz(z,p.x,p.y)&&!p.leap)hurtP(z.d,z.x,z.y,'zone',0,z.src,z.f);if(z.im)img(z.im,z.im==='x3'?'drop':z.im==='x4'?'fall':'grow',z.x,z.y+(z.im==='x3'?24:0),z.r*(z.im==='x0'?2.4:2.5),.4);g.fx.push(z.bolt?{k:'bolt',x:z.x+rnd(-20,20),y:z.y-480,x2:z.x,y2:z.y,t:0,d:.25,c:z.c,s:R()*99,w:2.4}:{k:'boom',x:z.x,y:z.y,t:0,d:.3,c:z.c,z:z.r});if(z.bolt)g.fx.push({k:'boom',x:z.x,y:z.y,t:0,d:.25,c:z.c,z:z.r*.8});sfx(z.bolt?'zap':'boom');g.shake=Math.max(g.shake,4)}}
  g.zn=g.zn.filter(z=>z.t>0);
  for(const s of g.sh){if(g.ts>0)continue;if(s.w){const c=Math.cos(s.w*dt),n=Math.sin(s.w*dt),v=s.vx;s.vx=v*c-s.vy*n;s.vy=v*n+s.vy*c}s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;if(Math.hypot(s.x-p.x,s.y-p.y+10)<s.r+11){if(p.inv<=0){hurtP(s.d,s.x-s.vx*.2,s.y-s.vy*.2,'shot',0,s.src);s.l=0}else if(p.dash)s.l=0}if(s.x<10||s.x>WW-10||s.y<10||s.y>WH)s.l=0}
  g.sh=g.sh.filter(s=>s.l>0);
  for(const b of g.ps){b.l-=dt;if(b.sp){if(!b.tg||b.tg.dead)b.tg=near(b.x,b.y,360);if(b.tg){const a=Math.atan2(b.tg.y-b.y,b.tg.x-b.x),k=1-Math.pow(.0006,dt);b.vx+=(Math.cos(a)*b.sp-b.vx)*k;b.vy+=(Math.sin(a)*b.sp-b.vy)*k}}
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const e of g.en){if(e.dead||e.born>.2||b.l<=0)continue;if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r){if(b.h){if(b.h[e.ph])continue;b.h[e.ph]=1;b.pc--}
      const bo=g.by,qo=g.bq,mo=g.mq;g.by=b.by||bo;g.bq=b.bq;if(b.star)g.mq={k:'star',n:b.sq};hurtE(e,b.m,{k:b.k,el:b.el,dash:b.dash,ch:b.k!=='fuda',ch2:b.k==='soul'?0:1,kx:b.vx*.1,ky:b.vy*.1});g.by=bo;g.bq=qo;
      if(b.k==='arrow'&&st.cx.raiya&&R()<.8){cLab('raiya',e.x,e.y);chain(e,4,1.8)};
      if(b.k==='fuda'){b.l=0;if(b.star)boom(e.x,e.y,56,.3,'#ffd85a',3,1);else{e.mk=(e.mk||0)+1;if(e.mk>=3){e.mk=0;boom(e.x,e.y,74,1.5,b.c,b.el,1)}}}
      else if(!b.h||b.pc<=0)b.l=0;g.mq=mo}}
    if(!SIM&&R()<.6&&g.fx.length<220)g.fx.push({k:'p',x:b.x,y:b.y,vx:0,vy:0,t:0,d:.25,c:b.c,z:b.r*.6})}
  g.ps=g.ps.filter(b=>b.l>0);
  // 拾う
  const fin=g.state==='win';
  for(const d of g.dr){d.t+=dt;const k=Math.pow(.03,dt);d.vx*=k;d.vy*=k;d.x=clamp(d.x+d.vx*dt,40,WW-40);d.y=clamp(d.y+d.vy*dt,70,WH-40);const q=dist(d,p),w=d.it?(d.it.j?1.1:.6):.35;
    if(d.t>w&&(q<130||fin&&d.t>w+.9||d.it&&d.t>2.5||!g.en.length)){const a=Math.atan2(p.y-d.y,p.x-d.x),v=Math.min(760,260+d.t*260);d.x+=Math.cos(a)*v*dt;d.y+=Math.sin(a)*v*dt}
    if(d.t>w&&q<26){d.got=1;if(d.h){const h0=p.hp;p.hp=Math.min(st.HP,p.hp+st.HP*.1);num(p.x,p.y-50,'+'+fe(st.HP*.1),'#7dffb0',1);g.num[g.num.length-1].hv=1/* 描くのは、体力の棒の横の1つの数だけ（miyasu.js） */;if(!SIM&&p.hp>h0)MIY.heal(p.hp-h0)}
      else if(d.g){g.gold+=d.g;S.steel+=d.g;if(st.cx.ryusei&&g.state==='play'){const L=g.en.filter(q=>!q.dead&&dist(q,p)<430),q=L[R()*L.length|0];if(q)g.later.push({t:.12,f:()=>{cLab('ryusei',q.x,q.y);g.fx.push({k:'slash',x:q.x+150,y:q.y-420,x2:q.x,y2:q.y,t:0,d:.3,c:'#ffd85a',z:1});boom(q.x,q.y,84,2.6,'#ffd85a',3)}})}if(pw.gold){const e=near(p.x,p.y,420);if(e)for(let i=0;i<jv('gold',st.aw.gold);i++)g.ps.push({k:'soul',x:p.x,y:p.y-14,vx:rnd(-200,200),vy:-200,sp:560,tg:e,m:3.2*st.ak('gold'),el:0,by:'j:fukujin',c:'#ffd85a',r:13,l:1.6})}}
      else getItem(d.it)}}
  g.dr=g.dr.filter(d=>!d.got);
  if(fin&&g.boss&&!g.boss.t1){g.boss.t1=1;g.en=[]}
  if(g.pull){const q=g.pull;q.t+=dt;if(q.nu)g.ts=Math.max(g.ts||0,.12);g.over=0;g.wt=0;if((q.bt=(q.bt||0)-dt)<=0){q.bt=.8;sfx('boom')}if(q.t>9)pullOut()}
  else if(fin){g.over+=dt;/* 戦果まで、何もない床で待たせない。落とし物は1.7秒までに全部出る。そのあとの技の残り（later）や、時間のおそい演出では待たない */const it=g.dr.some(d=>d.it),rw=SIM?0:performance.now()-(g.wt=g.wt||performance.now());if(g.over>2.6&&(!g.later.length||!SIM&&g.over>3.6)&&!it||g.over>9||g.over>1.9&&rw>(it?6500:4800)){g.dr.forEach(d=>{if(d.it)getItem(d.it)});g.dr=[];finish(true)}}
  if(g&&g.state==='dead'){g.over-=dt;if(g.over<=0){if(!SIM&&!g.rv&&!g.first&&!g.te&&!g.rd&&S.clear[5]&&gOn()&&(S.gy||0)>=30&&g.boss&&!g.boss.dead&&g.boss.hp/g.boss.max<=.4)revive();else finish(false)}}
  if(g)cam(rd)}
function cam(dt){const p=P();let tx=p.x,ty=p.y;if(g.pull){tx=g.pull.x;ty=g.pull.y}else if(g.kei&&g.kei.fx!=null){/* 型の稽古：見る所を動かさない。帯の下の、あいた所のまん中に置く */const c=g.kei;c.pm=Math.max(c.pm||0,c.pb||0);tx=c.fx;ty=c.fy+VH/2-(c.pm+VH*.84)/2;/* カイが遠くへ走った時だけ、見失わない分だけ追う */tx=clamp(tx,p.x-VW/2+46,p.x+VW/2-46);ty=clamp(ty,p.y-VH*.34,p.y+VH/2-c.pm-70)}else if(g.cam.look>0&&g.boss){g.cam.look-=dt;tx=g.boss.x;ty=g.boss.y}else if(g.boss&&!g.boss.dead){const e=g.boss;tx=p.x+clamp((e.x-p.x)*.36,-VW*.26,VW*.26);ty=p.y+clamp((e.y-p.y)*.37,-VH*.2,VH*.2)-(VH<800?16:0);/* 主とカイを、いっしょに見せる（小さい画面で主が切れないように） */if(g.kei)ty=g.kei.k==='tri'||g.kei.cy&&g.boss?(p.y+g.boss.y)/2-(g.kei.cy||86):(p.y+Math.min(p.y,g.boss.y))/2-34}
  if(kmUp()){const q=g.boss.km;tx=q.X;ty=(q.Y0+q.Y1)/2+10}
  /* とどめ（第14版）：主を討った時だけ、場の端で止めず、主とカイの間へ寄る。端で倒しても、斬り割れる絵が画面の角で切れない */const wn=g.state==='win'&&g.boss?170:0;if(wn){tx=g.boss.x*.62+p.x*.38;ty=g.boss.y*.62+p.y*.38-20}
  const k=1-Math.pow(kmUp()?.00001:.002,dt);g.cam.x+=(tx-g.cam.x)*k;g.cam.y+=(ty-g.cam.y)*k;g.cam.x=clamp(g.cam.x,VW/2-wn,WW-VW/2+wn);g.cam.y=VH>WH?WH/2:clamp(g.cam.y,VH/2-120-wn*.5,WH-VH/2+60+wn*.5)/* 上は、主の体力の棒に主が隠れない所まで */}
function fxStep(dt){MZ.step(dt);if(g.tk0){for(const f of g.tk0)f.t+=dt;g.tk0=g.tk0.filter(f=>f.t<f.d)}{const hu=HB.hush();let on=0;for(const a of[g.fx,g.num,g.tr])for(const f of a){/* 技の名前（lab）は、赤い輪・青い輪・三連・力くらべの間は出さずに待つ。出すのは1つずつ。1.6秒より長く待った名前は、もう出さない */if(f.lab&&a===g.num){f.hd=hu||on;if(f.hd){/* もう読めるだけ出ていた名前は、もどさない（点いたり消えたりしない）。一度も出せなかった名前は、つぎの時に出す */if(f.sn&&f.t>-.05){f.t=9;continue}if(f.sn)f.t=-.3;f.w=(f.w||0)+dt;if(f.w>1.6){f.t=9;if(f.wk&&!f.sn)f.wk[0][f.wk[1]]=0}continue}f.sn=1;on=1}f.t+=dt}}g.fx=g.fx.filter(f=>f.t<f.d);g.num=g.num.filter(f=>f.t<.75);g.tr=g.tr.filter(f=>f.t<.28);for(const f of g.fx)if(f.vx||f.vy){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.94;f.vy*=.94;if(f.gy)f.vy+=f.gy*dt}}
function getItem(it,q){ // q＝1：知らせずに受け取る（戦果の画面で見せる）
  PD.out(it);
  if(S.inv.length>=300){const w=S.inv.filter(i=>!isEq(i)&&!i.lock&&!i.j).sort((a,b)=>a.r-b.r||a.lv-b.lv)[0];if(w){S.steel+=salv(w);S.inv.splice(S.inv.indexOf(w),1)}}
  const sl=bestSlot(it),df=powerWith(it,sl)-calc().power;
  if(!it.j&&(S.asell||{})[it.t?'t':it.r]&&df<=0&&!(it.k==='w'&&it.el&&elTop().every(x=>x.el!==it.el||mainStat(x).atk0<mainStat(it).atk0))){const v=salv(it);S.steel+=v;g.sold=(g.sold||0)+1;save();return}
  it.nw=1;S.inv.push(it);g.loot.push(it);it.df=df;
  if(it.j){const nw=!S.jdex[it.j]||!S.inv.some(x=>x!==it&&x.j===it.j);/* はじめて、または手ばなしていて いま1つも無い */gotJ(it.j);g.nj.push(it);if(nw)(g.nwj=g.nwj||[]).push(it.id);if(q)(g.rbj=g.rbj||[]).push(it.id);else if(!SIM){if(nw)jingi(it);else{toast(it,df);if(!S.tdup){S.tdup=1;coach('持っている神器は、小さく知らせる。重ねると覚醒できる')}}}}
  else toast(it,df);
  if(SIM){if(df>0&&!MQ.hold(sl)){equip(it,sl);refresh()}}save()}
// 玉1個で、その場から立ち上がる（一戦に1回）
function revive(){const b=g.boss&&!g.boss.dead?g.boss:null;g.state='pause';g.prev='dead';const o=$('#bo');o.innerHTML=`<h2>まだ、終われない</h2><p>${b?`${g.bn} の体力　あと <b class="rvh">${Math.max(1,Math.ceil(b.hp/b.max*100))}%</b>`:'この一戦に、1回だけ'}</p><button class="rvb" id="rv1" style="--c:#7dffb0"><i>福</i><span><b>福玉30個で、立ち上がる</b><small>体力は全回復</small><small>のこり福玉 ${S.gy.toLocaleString()}個</small></span></button><button class="txt" id="rv2">退却する</button>`;o.hidden=false;inp.on=false;
  $('#rv1').onclick=()=>{if((S.gy||0)<30)return;addGy(-30,'立ち上がる');g.gy=g.gy||0;save();o.hidden=true;const p=P();g.rv=1;p.hp=g.st.HP;p.inv=3;p.ult=100;g.sh=[];g.zn=[];g.state='play';g.over=0;mood=b?'boss':'fight';last=performance.now();g.flash=.8;g.shake=20;sfx('ult');call('復活','#7dffb0',1.3);g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.7,c:'#7dffb0',z:340});for(const e of g.en)if(!e.boss){const D=dist(e,p)||1;if(D<260){e.kx=(e.x-p.x)/D*900;e.ky=(e.y-p.y)/D*900}}};
  $('#rv2').onclick=()=>{o.hidden=true;finish(false)}}
const cLab=(k,x,y)=>{if(SIM||!g)return;g.cl=g.cl||{};if(g.cl[k]>g.t)return;const C=g.cl;C[k]=g.t+LBG;lab2();g.num.push({x,y:y-46,v:CB.find(c=>c.k===k).n,c:'#ffd85a',t:-.35,s:1,lab:1,vx:0,wk:[C,k]})};
function combos(){if(!g)return;const L=g.st.cb.filter(c=>!(g.cs=g.cs||{})[c.k]);for(const c of L){g.cs[c.k]=1;const nw=!(S.cb||{})[c.k];if(nw)S.cb=Object.assign({},S.cb,{[c.k]:1});if(nw&&!SIM)(g.cq=g.cq||[]).push([c,nw]);else if(!SIM)(g.ck=g.ck||[]).push(c.n)}if(L.length){save();if(!SIM){setTimeout(cutin,450);if(g.ck&&g.ck.length){const o=$('#cbt');o.innerHTML='<small>合体技</small>'+g.ck.map(n=>`<b>${n}</b>`).join('');g.ck=[];o.hidden=false;o.classList.remove('go');void o.offsetWidth;o.classList.add('go');clearTimeout(o.t);o.t=setTimeout(()=>o.hidden=true,2100)}}}}
// 操作の見本の絵（keiko2.js の KEN.TE。稽古の帯と同じ絵）
const ges=k=>KEN.te({dodge:'aoi',spin:'en',iai:'hika',leap:'osu',back:'modo'}[k]||'dash').replace('class="te"','class="ges te"');
function learn(w,cb){const me=g,o=$('#cut'),kt=KEI.can(w.k);S.waza[w.k]=1;save();if(g&&g.state==='play'){g.prev='play';g.state='pause'}inp.on=false;
  o.innerHTML=`<div class="cbn wz"><small>師匠の技を会得</small><h2>${w.n}</h2><div></div><p class="hw">${jw(w.h)}</p>${kt?`<div class="row"><button class="pri" id="wzy">今すぐ試す</button><button id="wzn">あとで</button></div><i>あとでも、「稽古」からいつでも試せる</i>`:'<i>押して進む</i>'}</div>`;o.className='wz';o.hidden=false;sfx('jingi');SHN.koma(o.querySelector('.cbn>div'),w.k);
  const end=f=>{if(o.hidden||performance.now()-t0<600)return;o.hidden=true;o.onclick=null;if(g===me&&g&&g.state==='pause'){g.state='play';last=performance.now();g.flash=.3;P().inv=Math.max(P().inv,.8)}f()},t0=performance.now();
  if(kt){o.onclick=null;$('#wzy').onclick=()=>end(()=>{sfx('ui');KEI.go(w.k,cb)});$('#wzn').onclick=()=>end(()=>{sfx('ui');OKU.sk=S.runs;cb&&cb()})}else o.onclick=()=>end(()=>cb&&cb())}
// まだ聞いていない師匠の声と、まだの会得を、つづけて見せる。S.vp＝つぎに聞く声、S.vpq＝そのあとの順番待ち（第8版。待たせている間に、次の主も倒した時）
let stC=null;const stS=()=>{if(stC)stC.abort();stC=new AbortController();return stC.signal},stQ=()=>S.vp!=null||owed().length>0;
function stGo(cb){if(S.vp!=null){const a=S.vp;S.heard=Object.assign({},S.heard,{[a]:1});if((S.vpq||[]).length){S.vp=S.vpq[0];S.vpq=S.vpq.slice(1)}else{delete S.vp;delete S.vpq}save();voice(a,()=>stGo(cb));return}learnAll(cb)}
function learnAll(cb){const L=owed();if(!L.length)return OKU.q()?OKU.show(cb):cb();learn(L[0],()=>learnAll(cb))}
function cutin(){if(!g||!g.cq||!g.cq.length||!$('#cut').hidden)return;if(g.state!=='play'){if(g.state!=='dead')setTimeout(cutin,400);return}
  const[c,nw]=g.cq.shift(),me=g,o=$('#cut'),im=(k,q)=>{const j=JP(k),b=!g.st.ji[j]&&BOON.find(b=>b.k===k);return b?`<b class="${q} cg" style="--c:${b.c}">${b.g}</b>`:`<img class="${q}" src="${iicon(JI.on(j))}" alt="">`};/* 加護の側は、加護の印で出す（持っていない神器の絵を見せない） */g.state='pause';g.prev='play';inp.on=false;
  o.innerHTML=`<div class="cbn">${im(c.a,'ca')}${im(c.b,'cc')}<div class="cf"></div><small>神器が共鳴した</small><h2>${c.n}</h2><p>${jw(c.u&&has({mk:'dodge'}[c.w]||c.w)?c.u:c.d)}</p></div>`;o.className=nw?'':'q';o.hidden=false;sfx('swing');setTimeout(()=>{if(!o.hidden)sfx('brk')},380);setTimeout(()=>{if(!o.hidden&&nw)sfx('jingi')},480);
  const end=()=>{clearTimeout(t);o.hidden=true;o.onclick=null;if(g===me){g.state='play';last=performance.now();g.flash=.3;P().inv=Math.max(P().inv,.8);if(g.cq.length)setTimeout(cutin,500)}},t=setTimeout(end,nw?3400:1100);setTimeout(()=>{if(!o.hidden)o.onclick=end},500)}
function refresh(){const f=P().hp/g.st.HP;g.st=calc(S.eq,g.boon);P().hp=f*g.st.HP;combos()}

/* ===== 描く ===== */
function spr(k,x,y,s,face,o={}){const i=IM[k];if(!i||!i.ok)return;const r=s/Math.max(i.width,i.height),w=i.width*r*(o.sx||1),h=i.height*r*(o.sy||1);cx.save();cx.translate(x,y);if(face<0)cx.scale(-1,1);if(o.rot)cx.rotate(o.rot);
  if(o.gold&&IM[k+'g']){cx.globalAlpha=.9;const q=3;for(const[a,b]of[[-q,0],[q,0],[0,-q],[0,q]])cx.drawImage(IM[k+'g'],-w/2+a,-h+b,w,h);cx.globalAlpha=1}
  cx.drawImage(i,-w/2,-h,w,h);if(o.white&&IM[k+'w']){cx.globalAlpha=o.white;cx.drawImage(IM[k+'w'],-w/2,-h,w,h)}
  if(o.tint){cx.globalAlpha=.4;cx.globalCompositeOperation='lighter'}cx.restore()}
const HS=.225;
function hero(x,y,face,fr,al=1,wp=true){const i=IM['h'+fr];if(!i||!i.ok)return;const p=P();cx.save();cx.translate(x,y);cx.scale(face,1);cx.globalAlpha=al;
  const kd=g.pro===1;if(kd)cx.scale(.84,.84);const w=i.width*HS,h=i.height*HS;const W=g.st.w;if(kd&&wp&&IM.m2&&IM.m2.ok){const im=IM.m2,s=66/Math.max(im.width,im.height);cx.save();cx.translate(8,-30);cx.rotate(p.dash||g.kb?.7:-.1);cx.drawImage(im,-8,-im.height*s+8,im.width*s,im.height*s);cx.restore();wp=false}
  if(wp&&W&&IM[iicon(W).slice(4,-5)]?.ok){const im=IM[iicon(W).slice(4,-5)];const z=W.wt==='great'?92:W.wt==='twin'?60:W.wt==='fuda'?44:W.wt==='spear'?96:W.wt==='scythe'?86:74;let a=.2;if(p.sw>0){const q=1-p.sw,loc=Math.atan2(Math.sin(p.ang),Math.cos(p.ang)*face);a=loc+(WT[W.wt].r>140?0:(p.swd||1)*(q*2.4-1.2))}else if(p.dash||fr===3)a=-.1;else a=-.75+Math.sin(g.t*3)*.05;
    const back=p.sw<=0&&!p.dash;cx.save();cx.translate(back?-4:8,-30);cx.rotate(back?-.9:a+Math.PI/4);const s=z/Math.max(im.width,im.height);if(W.j){cx.globalCompositeOperation='lighter';if(W.aw){const b=z*(1.5+W.aw*.35+Math.sin(g.t*7)*.12),e=EL[W.el].g||'#ffd85a';cx.globalAlpha=al*Math.min(1,.45+W.aw*.15);cx.drawImage(glow(e),z*.3-b/2,-z*.4-b/2,b,b);cx.globalAlpha=al;if(al>=1&&R()<W.aw*.14)g.fx.push({k:'p',x:x+rnd(-20,24)*face,y:y-rnd(20,70),vx:rnd(-20,20),vy:-rnd(50,130),t:0,d:.5,c:R()<.5?'#ffd85a':e,z:5})}cx.drawImage(glow(EL[W.el].g||'#ffd85a'),-z*.35,-z*1.05,z*1.35,z*1.35);cx.globalCompositeOperation='source-over'}cx.drawImage(im,-z*.12,-im.height*s+z*.12,im.width*s,im.height*s);cx.restore()}
  cx.drawImage(i,-w/2,-h+4,w,h);cx.restore()}
// カイのうしろに置く、うすい影（光の中でも形が見えるように）
let shd0=null;const SHD=()=>{if(shd0)return shd0;const c=shd0=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),r=x.createRadialGradient(48,48,8,48,48,48);r.addColorStop(0,'#0b0611');r.addColorStop(.55,'#0b0611b0');r.addColorStop(1,'#0b061100');x.fillStyle=r;x.fillRect(0,0,96,96);return c};
function draw(){if(!g)return;const calm=window.KG&&KG.calm(),p=P(),q=g.shake*(calm?.25:1),ox=rnd(-q,q)*.6,oy=rnd(-q,q)*.6;cx.setTransform(DPR*SC,0,0,DPR*SC,0,0);cx.fillStyle='#0b0811';cx.fillRect(0,0,VW,VH);
  const cn=g.cine,cq=cn?Math.min(1,cn.t/.09)*clamp((cn.d-cn.t)/.14,0,1):0,cz=cn?1+(cn.z-1)*cq:1;
  cx.save();cx.translate(VW/2+ox,VH/2+oy);cx.scale(cz,cz);if(cn){cx.translate((g.cam.x-p.x)*cq*.5,(g.cam.y-p.y)*cq*.5)}cx.translate(-g.cam.x,-g.cam.y);TH.cam();
  const bg=IM['g'+g.area];if(bg&&bg.ok){cx.drawImage(bg,0,-70,WW,WH+140); // 画面が寄った時やゆれた時に、地面の外が黒く見えないよう、はしは鏡のようにのばす
    const mx=g.cam.x-(cn?(g.cam.x-p.x)*cq*.5:0),my=g.cam.y-(cn?(g.cam.y-p.y)*cq*.5:0),hx=VW/2/cz+20,hy=VH/2/cz+20,M=(sx,tx,sy,ty)=>{cx.save();cx.translate(tx,ty);cx.scale(sx,sy);cx.drawImage(bg,0,-70,WW,WH+140);cx.restore()};
    if(my+hy>WH+70)M(1,0,-1,2*(WH+70));if(my-hy<-70)M(1,0,-1,-140);const xo=mx+hx>WW?2*WW:mx-hx<0?0:null;if(xo!=null){M(-1,xo,1,0);/* 角も、黒くしない */if(my+hy>WH+70)M(-1,xo,-1,2*(WH+70));if(my-hy<-70)M(-1,xo,-1,-140)}}else{cx.strokeStyle='#ffffff10';for(let i=0;i<=WW;i+=90){cx.beginPath();cx.moveTo(i,0);cx.lineTo(i,WH);cx.stroke()}for(let i=0;i<=WH;i+=90){cx.beginPath();cx.moveTo(0,i);cx.lineTo(WW,i);cx.stroke()}}
  
  // 予告
  const mkb=HB.mkNow();HB.under();MZ.under();TH.retsu();if(g.kei){const X=KEI.X[g.kei.k];X&&X.gd&&X.gd(g.kei)}for(const z of g.zn){if(z.keep!=null||z.bz)continue;const ck=!!mkb&&(z===mkb.z||!mkb.z&&z.line&&z.e===mkb.e||z.src===mkb.e&&!z.nop&&z.t<=HB.mkW()&&HB.inz(z,p.x,p.y,16)),f=clamp(1-z.t/z.m,z.m<.01?1:0,1);cx.save();if(z.line){const a=Math.atan2(z.y2-z.y,z.x2-z.x),l=Math.hypot(z.x2-z.x,z.y2-z.y);cx.translate(z.e?z.e.x:z.x,z.e?z.e.y:z.y);cx.rotate(a);cx.fillStyle=ck?'rgba(40,150,255,.36)':'rgba(255,24,44,.3)';cx.fillRect(0,-z.w,l,z.w*2);cx.fillStyle=ck?'rgba(60,180,255,.4)':'rgba(255,24,44,.45)';cx.fillRect(0,-z.w,l*f,z.w*2);if(!ck)HB.arrow(z,l);if(ck){cx.strokeStyle='#38c4ff';cx.lineWidth=9;cx.strokeRect(0,-z.w,l,z.w*2);cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.strokeRect(0,-z.w,l,z.w*2)}else{cx.strokeStyle='#ff3a44';cx.lineWidth=4;cx.setLineDash([18,9]);cx.lineDashOffset=-g.t*60;cx.strokeRect(0,-z.w,l,z.w*2);cx.setLineDash([])}}
    else if(z.dn){cx.translate(z.x,z.y);cx.fillStyle='rgba(255,24,44,.3)';cx.beginPath();cx.arc(0,0,z.r,0,TAU);cx.arc(0,0,z.dn,0,TAU,true);cx.fill('evenodd');cx.fillStyle='rgba(255,24,44,.34)';cx.beginPath();cx.arc(0,0,z.dn+(z.r-z.dn)*f,0,TAU);cx.arc(0,0,z.dn,0,TAU,true);cx.fill('evenodd');cx.strokeStyle='#fff';cx.lineWidth=6;cx.setLineDash([14,8]);cx.beginPath();cx.arc(0,0,z.dn,0,TAU);cx.stroke();cx.setLineDash([]);cx.strokeStyle='#ff3a44';cx.lineWidth=5;cx.beginPath();cx.arc(0,0,z.r,0,TAU);cx.stroke()}
    else{cx.translate(z.x,z.y);cx.scale(1,.82);cx.fillStyle=ck?'rgba(40,150,255,.36)':'rgba(255,24,44,.32)';cx.beginPath();cx.arc(0,0,z.r,0,TAU);cx.fill();if(HB.nk(z)){cx.fillStyle=HB.sima();cx.globalAlpha=.55;cx.fill();cx.globalAlpha=1;if(z.r>30&&z.t>.3&&z.t<.85&&S.waza&&S.waza.dodge&&HB.inz(z,p.x,p.y,6))HB.say('nk','しまの赤は、見切れない。外へ、離れろ')}cx.fillStyle=ck?'rgba(60,180,255,.42)':'rgba(255,24,44,.5)';cx.beginPath();cx.arc(0,0,z.r*f,0,TAU);cx.fill();cx.beginPath();cx.arc(0,0,z.r,0,TAU);if(ck){cx.strokeStyle='#38c4ff';cx.lineWidth=10;cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.stroke()}else{cx.strokeStyle='#ff3a44';cx.lineWidth=4.5;cx.setLineDash([18,9]);cx.lineDashOffset=-g.t*60;cx.stroke();cx.setLineDash([])}}cx.restore()}
  if(g.pull){const q=g.pull,b=1+Math.sin(q.t*7.8)*.12;cx.globalAlpha=q.nu?0:.9;spr('b'+q.bi,q.x,q.y+70,B[q.bi].s,q.f,{rot:.1,sy:.82,sx:1.05});cx.globalAlpha=1;cx.fillStyle='rgba(8,2,14,.55)';cx.fillRect(0,-70,WW,WH+140);cx.globalCompositeOperation='lighter';cx.save();cx.translate(q.x,q.y);cx.rotate(q.t*.5);cx.fillStyle='rgba(255,216,90,.17)';for(let i=0;i<10;i++){cx.rotate(TAU/10);cx.beginPath();cx.moveTo(0,0);cx.lineTo(330,-34);cx.lineTo(330,34);cx.fill()}cx.restore();const z=190*b;cx.drawImage(glow('#ffd85a'),q.x-z,q.y-z,z*2,z*2);cx.drawImage(glow('#ffffff'),q.x-z*.35,q.y-z*.35,z*.7,z*.7);cx.globalCompositeOperation='source-over';const im=IM[iicon(q.it).slice(4,-5)];if(im&&im.ok){cx.globalAlpha=.35+.4*Math.abs(Math.sin(q.t*3.9));cx.drawImage(im,q.x-45*b,q.y-45*b,90*b,90*b*im.height/im.width);cx.globalAlpha=1}if(q.t>.3){const [tx,ty]=pullAt(q);cx.textAlign='center';cx.font='400 30px "Reggae One","Hiragino Sans",sans-serif';cx.lineWidth=8;cx.lineJoin='round';cx.strokeStyle='#14060f';cx.strokeText(PULT,tx,ty);cx.fillStyle='#fff';cx.fillText(PULT,tx,ty)}}
  // 影
  cx.fillStyle='rgba(0,0,0,.38)';for(const e of g.en){cx.beginPath();cx.ellipse(e.x,e.y+e.r*.6,e.r*1.05,e.r*.4,0,0,TAU);cx.fill()}cx.beginPath();cx.ellipse(p.x,p.y+14,20,8,0,0,TAU);cx.fill();
  if(g.st.pw.aura&&lit()){cx.globalCompositeOperation='lighter';cx.globalAlpha=.55+Math.sin(g.t*12)*.1;{const z=g.st.aw.aura>3?240:125;cx.drawImage(glow('#ff5a1a'),p.x-z,p.y-z,z*2,z*2)};cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  if(!SIM)for(const f of g.fx)if(f.k==='bcut'){fxDraw(f);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}/* 斬られた主は、カイと落とし物のうしろ */
  // 落とし物
  for(const d of g.dr){if(d.it){const c=rc(d.it),R4=d.it.r,up=Math.min(1,d.t/.2),hh=(R4>=2?80+R4*62:26)*up,hop=d.t<.45?Math.sin(d.t/.45*Math.PI)*(30+R4*16):0;
    if(d.t>=.42&&!d.lnd){d.lnd=1;if(R4>=1){g.fx.push({k:'ring',x:d.x,y:d.y,t:0,d:.4,c,z:34+R4*22});parts(d.x,d.y,c,4+R4*5,120+R4*50,5)}if(R4>=2)g.fx.push({k:'kan',x:d.x,y:d.y-hh*.75-18,t:0,d:.75+R4*.14,c,v:d.it.t?'天':RAR[R4].n,z:R4===4?46:R4===3?52:32})}
    if(R4>=2&&R()<.16*R4)g.fx.push({k:'p',x:d.x+rnd(-14,14),y:d.y-rnd(0,40),vx:0,vy:-rnd(60,150),t:0,d:.6,c,z:5});cx.globalCompositeOperation='lighter';const gr=cx.createLinearGradient(0,d.y-hh*1.4,0,d.y);gr.addColorStop(0,c+'00');gr.addColorStop(1,c+'cc');cx.fillStyle=gr;const bw=[6,9,15,24,34][R4]*(1+Math.sin(d.t*7)*.14);cx.fillRect(d.x-bw/2,d.y-hh*1.4,bw,hh*1.4);const z=[56,72,96,136,170][R4];cx.drawImage(glow(c),d.x-z/2,d.y-z/2,z,z);cx.globalCompositeOperation='source-over';const im=IM[iicon(d.it).slice(4,-5)];const iz=[32,34,40,50,58][R4];if(im&&im.ok){cx.save();cx.translate(d.x,d.y-iz*.2-hop+Math.sin(d.t*5)*3);if(hop)cx.rotate((1-d.t/.45)*6);cx.drawImage(im,-iz/2,-iz/2,iz,iz*im.height/im.width);cx.restore()}}
    else if(d.h){cx.globalCompositeOperation='lighter';cx.drawImage(glow('#4dff9a'),d.x-20,d.y-20,40,40);cx.globalCompositeOperation='source-over';cx.fillStyle='#b8ffd6';cx.fillRect(d.x-3,d.y-9,6,18);cx.fillRect(d.x-9,d.y-3,18,6)}
    else{cx.fillStyle='#ffcf3a';cx.strokeStyle='#8a5a00';cx.lineWidth=1.5;cx.beginPath();cx.ellipse(d.x,d.y,5,7,.4,0,TAU);cx.fill();cx.stroke()}}
  for(const t of g.tr){if(t.c)cx.globalCompositeOperation='lighter';t.t>=0&&hero(t.x,t.y+16,t.f,3,(1-t.t/.28)*.5,false);cx.globalCompositeOperation='source-over'}
  // 敵と自分を奥から
  if(g.ms){const m=g.ms;cx.fillStyle='rgba(0,0,0,.38)';cx.beginPath();cx.ellipse(m.x,m.y+16,27,10,0,0,TAU);cx.fill();spr('m0',m.x,m.y+20+(m.hit>0?0:Math.sin(g.t*2)*1.2),128,-1)}
  const dd=dashDmg(),L=[...g.en,p].sort((a,b)=>a.y-b.y);
  for(const e of L){if(e===p){if(g.state==='dead'){cx.save();cx.translate(p.x,p.y);cx.rotate(-1.4*Math.min(1,1.5-g.over));hero(0,14,p.face,0,.8,false);cx.restore();continue}
      const fr=kmUp()?4:p.cast>0||p.leap?5:p.dash||p.sp>0?3:p.sw>.25?4:p.anim?1+((p.anim|0)%2):0;if(p.inv>0&&!p.dash&&p.cast<=0&&(g.t*20|0)%2&&p.inv<.5){hero(p.x,p.y+16,p.face,fr,.5)}else {if(p.iai||p.mkb>0){cx.globalCompositeOperation='lighter';const z=74+Math.sin(g.t*24)*9;cx.drawImage(glow(p.iai?'#ffd85a':'#6fe8ff'),p.x-z,p.y-z-16,z*2,z*2);cx.globalCompositeOperation='source-over'}hero(p.x,p.y+16-(p.z||0)+(p.anim?-Math.abs(Math.sin(p.anim*1.57))*4:0),p.sp>0?(((p.sp*22)|0)%2?-1:1):p.face,fr)}if(p.iai||p.hl>0)MIY.tame(p);continue}
    const bob=Math.sin(g.t*(e.boss?2.2:7)+e.ph),k=e.boss?'b'+e.bi:'e'+e.t;let y=e.y+e.r*.75,sy=1+bob*.025,sx=1-bob*.02;if(e.z)y-=e.z;if(e.d.fly)y-=14+bob*5;else if(!e.boss)y-=Math.abs(bob)*4;if(e.wind>0){sy*=.9;sx*=1.08}
    let x=e.x;if(e.wind>0||e.belly>0)x+=rnd(-2,2);if(e.born>0){const f=1-e.born/(e.boss?.9:.35);cx.globalAlpha=clamp(f,0,1);sy*=f;sx*=f}
    if(e.brk>0){sy*=.9;y+=8}if(e.kz>0){const f=e.kz0-e.kz;y-=f<.34?Math.sin(f/.34*Math.PI)*46:0}if(e.stg>0)x+=Math.sin(e.stg*46)*7*Math.min(1,e.stg*3);
    if(e.frz>0&&!(g.ts>0)){cx.globalCompositeOperation='lighter';cx.drawImage(glow('#3aa8ff'),e.x-e.r*1.8,e.y-e.r*1.9,e.r*3.6,e.r*3.6);cx.globalCompositeOperation='source-over'}
    if(g.ev&&e.born<=0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.4;cx.drawImage(glow('#b8c6d6'),e.x-e.r*1.7,e.y-e.r*1.8,e.r*3.4,e.r*3.4);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
    if(e.boss)e._d=[k,x,y,e.s,e.face,{sx,sy,rot:e.tip&&e.op>0?-1.05*Math.min(1,(e.opM-e.op)*7,e.op*3.2):e.stg>0?.3*Math.min(1,e.stg*3)*(e.stx<0?-1:1)*(e.face<0?-1:1):e.brk>0?.12:0}];spr(k,x,y,e.s,e.face,{sx,sy,white:g.ev&&e.fl<=0&&Math.sin(g.t*3+e.ph)>.9?.3:e.fl>0?(e.boss?e.km?.08:.2*(1-.8*(g.dn||0)):g.fln>6?.2:g.fln>3?.3:.5):e.frz>0&&!(g.ts>0)?.35:0,gold:!e.boss&&g.state==='play'&&e.hp<=dd*.9&&dist(e,p)<255,rot:e.tip&&e.op>0?-1.05*Math.min(1,(e.opM-e.op)*7,e.op*3.2):e.stg>0?.3*Math.min(1,e.stg*3)*(e.stx<0?-1:1)*(e.face<0?-1:1):e.brk>0?.12:e.kz>0?1.35*Math.min(1,(e.kz0-e.kz)*5,e.kz*6):0});cx.globalAlpha=1;
    if(e.pr&&e.born<=0){const P_=PR[e.pr],yy=e.y-e.s*.62-6;cx.font='900 19px "Zen Kaku Gothic New",sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#000b';cx.strokeText(P_.n,e.x,yy);cx.fillStyle=P_.c;cx.fillText(P_.n,e.x,yy)}
    if((e.th||e.ar)&&e.born<=0&&!(e.act&&e.act.k==='kage'&&!e.act.fi)){const z=e.boss?e.s*.5:e.r*1.5,cy=e.y-e.s*.22;cx.globalCompositeOperation='lighter';cx.globalAlpha=.55;cx.drawImage(glow('#ff3a2a'),e.x-z*1.5,cy-z*1.5,z*3,z*3);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.save();cx.translate(e.x,cy);cx.rotate(g.t*.5);cx.fillStyle='#ff5a3a';cx.strokeStyle='#4a0a08';cx.lineWidth=2;const N=e.boss?16:12;for(let i=0;i<N;i++){cx.rotate(TAU/N);cx.beginPath();cx.moveTo(z*.96,-z*.13);cx.lineTo(z*(1.36+Math.sin(g.t*8+i)*.05),0);cx.lineTo(z*.96,z*.13);cx.closePath();cx.fill();cx.stroke()}cx.restore()}
    if(e.sh&&e.born<=0){const z=e.r*1.55,cy=e.y-e.s*.2;cx.globalCompositeOperation='lighter';cx.globalAlpha=.5;cx.drawImage(glow('#5ab8ff'),e.x-z*1.3,cy-z*1.3,z*2.6,z*2.6);cx.globalAlpha=.9;cx.strokeStyle='#cdf0ff';cx.lineWidth=2.5;cx.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+g.t*.6+e.ph;cx[i?'lineTo':'moveTo'](e.x+Math.cos(a)*z,cy+Math.sin(a)*z)}cx.closePath();cx.stroke();cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
    if(e.burn>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.6;cx.drawImage(glow('#ff5a1a'),e.x-e.r*1.3,e.y-e.r*1.6,e.r*2.6,e.r*2.6);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
    if(e.boss&&g.om&&e.born<=0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.34+Math.sin(g.t*4)*.08;const z=e.s*1.7;cx.drawImage(glow(EL[g.om.w].c),e.x-z/2,e.y-z/2,z,z);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
    if(e.boss&&e.shd&&e.born<=0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.38;const z=e.s*1.5;cx.drawImage(glow('#6a2aff'),e.x-z/2,e.y-z*.6,z,z);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';if(R()<.6)parts(e.x+rnd(-90,90),e.y+rnd(-110,50),'#8a4aff',1,70,8)}
    if(e.boss&&e.p2){cx.globalCompositeOperation='lighter';cx.globalAlpha=.34+Math.sin(g.t*9)*.1;const z=e.s*1.25;cx.drawImage(glow(B[e.bi].col),e.x-z/2,e.y-z*.62,z,z);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';if(R()<.5)parts(e.x+rnd(-70,70),e.y+rnd(-90,40),B[e.bi].col,1,90,6)}
    if(e.boss&&e.belly>0){const s=(e.act&&e.act.k==='rest'?96:60)+Math.sin(g.t*22)*12;cx.globalCompositeOperation='lighter';cx.drawImage(glow('#ffd85a'),e.x-s*1.6,e.y-s*1.6,s*3.2,s*3.2);cx.drawImage(glow('#ffffff'),e.x-s*.6,e.y-s*.6,s*1.2,s*1.2);cx.globalCompositeOperation='source-over';cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(e.x,e.y,30+Math.min(1.4,e.belly)*62,0,TAU);cx.stroke()}
    if(e.boss&&itoL().length)HB.tate(e);
    if(e.boss&&e.hs){HB.body(e);HB.kgDraw(e,{sx,sy},y-e.y)}
    if(e.boss&&e.km)kmDraw(e);
    if(e.nu)KR.nuDraw(e);else if(!e.boss&&S.aim&&!g.nuJ&&e.d.j===S.aim&&e.born<=0){cx.font='400 19px "Reggae One","Hiragino Sans",sans-serif';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='#14060f';const ay=e.y-e.s*.78;cx.strokeText('狙',e.x,ay);cx.fillStyle='#ff5a4a';cx.fillText('狙',e.x,ay)}
    if(!e.boss&&e.hp<e.max&&e.d.hp>1.2){cx.fillStyle='#0009';cx.fillRect(e.x-20,e.y-e.s*.72,40,5);cx.fillStyle='#ff5a5a';cx.fillRect(e.x-20,e.y-e.s*.72,40*Math.max(0,e.hp/e.max),5)}}
  if(cq>0){cx.globalAlpha=cn.a*cq;cx.fillStyle=cn.c;cx.fillRect(g.cam.x-VW,g.cam.y-VH,VW*2,VH*2);cx.globalAlpha=cq;cx.globalCompositeOperation='lighter';const z=96;cx.drawImage(glow('#6fd8ff'),p.x-z,p.y-z-18,z*2,z*2);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;hero(p.x,p.y+16,p.face,p.dash?3:4)}
  // 糸
  {const G2={};for(const e of g.en)if(e.ln&&e.born<=0)(G2[e.ln]=G2[e.ln]||[]).push(e);cx.globalCompositeOperation='lighter';cx.lineCap='round';/* 雑魚をつなぐ糸：明るいのは、カイにいちばん近い1組だけ。赤い範囲が出ている間は、糸を引いて、よける所を先に見せる */let nk=null,nd=1e9;for(const k in G2)if(!G2[k][0].tk)for(const e of G2[k]){const d=dist(e,p);if(d<nd){nd=d;nk=k}}const zR=g.zn.some(z=>z.t>0&&!z.bz&&z.keep==null);for(const k in G2){const L=G2[k];const mb=!L[0].tk,nr=k===nk;for(const[w,c]of mb?nr?zR?[[2,'#c9a0ff80']]:[[6,'#8a2aff44'],[2,'#eec8ffb0']]:[[1.5,'#a070ff3a']]:[[9,'#8a2aff66'],[3,'#eec8ff']]){cx.lineWidth=w;cx.strokeStyle=c;cx.beginPath();for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];if(L.length<2){cx.arc(a.x,a.y-12,a.r*1.4,0,TAU);break}cx.moveTo(a.x,a.y-12);cx.quadraticCurveTo((a.x+b.x)/2+Math.sin(g.t*9+i)*12,(a.y+b.y)/2-12+Math.cos(g.t*8+i)*12,b.x,b.y-12)}cx.stroke()}if(!mb)for(const e of L)cx.drawImage(glow('#a040ff'),e.x-e.r*1.2,e.y-12-e.r*1.2,e.r*2.4,e.r*2.4)}cx.globalCompositeOperation='source-over'}
  hpDraw();g.mbq=(g.mbq||0)+((mkb||HB.tri(g.boss)?1:0)-(g.mbq||0))*.45;
  // 神器を引き抜く向き
  if(g.pull&&g.pull.t>.6&&!p.dash){const a=Math.atan2(g.pull.y-p.y,g.pull.x-p.x);cx.save();cx.translate(p.x,p.y-10);cx.rotate(a);cx.strokeStyle='#ffd85a';cx.lineWidth=7;cx.lineCap=cx.lineJoin='round';for(let i=0;i<3;i++){cx.globalAlpha=.95-i*.22;const x=46+i*20+((g.pull.t*50)%12);cx.beginPath();cx.moveTo(x,-15);cx.lineTo(x+14,0);cx.lineTo(x,15);cx.stroke()}cx.restore();cx.globalAlpha=1}
  // 燕返しの合図
  if(has('back')&&p.ld&&!p.dash&&g.t-p.ld.t<.6&&g.t-p.ld.t>.13){const a=Math.atan2(-p.ld.y,-p.ld.x);cx.save();cx.translate(p.x,p.y-14);cx.rotate(a);cx.strokeStyle='#fff';cx.lineWidth=4;cx.lineCap='round';cx.lineJoin='round';for(let i=0;i<2;i++){cx.globalAlpha=.7-i*.25;const x=44+i*17+((g.t*60)%10);cx.beginPath();cx.moveTo(x,-12);cx.lineTo(x+11,0);cx.lineTo(x,12);cx.stroke()}cx.restore();cx.globalAlpha=1}
  // 弾
  cx.globalCompositeOperation='lighter';
  for(const s of g.sh){cx.drawImage(glow(s.c),s.x-s.r*2.4,s.y-s.r*2.4,s.r*4.8,s.r*4.8)}
  HB.veil(p);expo();for(const b of g.ps){const a=Math.atan2(b.vy,b.vx);cx.save();cx.translate(b.x,b.y);cx.rotate(a);if(b.k==='wave'&&IM.x0&&IM.x0.ok){const z=b.r*3*Math.min(1,.4+(.72-b.l)*5);if(b.vx<0)cx.scale(1,-1);cx.globalAlpha=Math.min(1,b.l*5)*XW;cx.drawImage(IM.x0,-z*.6,-z*.62,z,z);cx.restore();cx.globalAlpha=1;continue}if(b.k==='shard'&&b.el===2){/* 氷のかけらは、光の粒ではなく、縁どりのある結晶に */cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,b.l*6)*XP;cx.rotate(1.57);koriP(b.r*.42,b.r*1.15,'#2a6a96');cx.restore();cx.globalCompositeOperation='lighter';cx.globalAlpha=1;continue}if(b.k==='soul'&&b.c==='#7fb8ff'){MIY.soul(b,a,XP);cx.restore();cx.globalAlpha=1;continue}cx.globalAlpha=XP;cx.drawImage(glow(b.c),-b.r*1.8,-b.r*1.8,b.r*3.6,b.r*3.6);cx.fillStyle='#fff';
    if(b.k==='dragon'){cx.fillStyle='#ffe9a0';cx.beginPath();cx.moveTo(46,0);cx.quadraticCurveTo(8,-30,-70,-10+Math.sin(g.t*30)*12);cx.quadraticCurveTo(-20,0,-70,12+Math.sin(g.t*30)*12);cx.quadraticCurveTo(8,30,46,0);cx.fill();cx.fillStyle='#ff6a1a';cx.beginPath();cx.moveTo(34,0);cx.quadraticCurveTo(4,-15,-50,Math.sin(g.t*30)*10);cx.quadraticCurveTo(4,15,34,0);cx.fill()}
    else if(b.k==='arrow'){/* 矢は、氷のかけらと形で見分ける */const o=cx.globalCompositeOperation;cx.globalCompositeOperation='source-over';MIY.yaP(.62);cx.globalCompositeOperation=o}
    else if(b.k==='shard'){cx.beginPath();cx.moveTo(18,0);cx.lineTo(-10,-4);cx.lineTo(-10,4);cx.fill()}
    else if(b.k==='fuda'){cx.globalCompositeOperation='source-over';cx.fillStyle='#fff6dc';cx.fillRect(-11,-6,22,12);cx.fillStyle=b.star?'#d99a00':'#d8342c';cx.fillRect(-7,-2,14,4);cx.globalCompositeOperation='lighter'}
    else{cx.beginPath();cx.arc(0,0,5,0,TAU);cx.fill()}cx.restore()}
  if(g.st.pw.mirror&&lit())for(let i=0,mn=g.st.mn,mr=g.st.mr;i<mn;i++){const a=g.mir+i*TAU/mn,x=p.x+Math.cos(a)*mr,y=p.y+Math.sin(a)*mr;cx.drawImage(glow('#5ac8ff'),x-30,y-30,60,60);cx.save();cx.translate(x,y);cx.rotate(a);cx.fillStyle='#e6fbff';cx.beginPath();cx.moveTo(0,-17);cx.lineTo(9,0);cx.lineTo(0,17);cx.lineTo(-9,0);cx.fill();cx.restore()}
  if(lit())for(const m of g.moons){if(m.x===undefined)continue;cx.drawImage(glow('#8a3aff'),m.x-34,m.y-34,68,68);cx.save();cx.translate(m.x,m.y);cx.rotate(m.a*3);if(g.st.cx.gesshoku)cx.scale(2,2);cx.globalAlpha=Math.max(.35,XA);cx.fillStyle='#e9d4ff';cx.beginPath();cx.arc(0,0,17,0,Math.PI);cx.quadraticCurveTo(0,10,17,0);cx.fill();cx.restore()}
  if(IM.x1&&IM.x1.ok)for(const w of g.tor){const z=170+Math.sin(g.t*14+w.ph)*12,f=Math.sin(g.t*22+w.ph)<0?-1:1;cx.save();cx.translate(w.x,w.y+30);cx.globalAlpha=Math.min(.95,w.l*2)*Math.max(.35,XA)*Math.min(1,3/g.tor.length);cx.scale(f,1);cx.drawImage(IM.x1,-z*.38,-z,z*.76,z);cx.restore()}cx.globalAlpha=1;
  for(const f of g.fx)if(f.k!=='bcut')fxDraw(f);
  cx.globalCompositeOperation='source-over';cx.globalAlpha=1;if(g.tk0){for(const f of g.tk0)KY.dot(cx,f);cx.globalAlpha=1}/* 太刀筋は、技の光より手前・カイと予告より奥（第11版） */HB.top(mkb);HB.mkDraw(mkb);if(kmUp()){kmDraw(g.boss);const e=g.boss;spr('b'+e.bi,e.x,e.y+e.r*.75,e.s*.92,1,{sx:1+Math.sin(g.t*30)*.012,sy:1})}if(p.hp>0&&g.state==='play'&&!(p.inv>0&&!p.dash&&p.cast<=0&&p.inv<.5&&!kmUp()&&(g.t*20|0)%2)){const z=112;cx.globalAlpha=.55;cx.drawImage(SHD(),p.x-z/2,p.y-z/2-12,z,z);cx.globalAlpha=1;const fr=kmUp()?4:p.cast>0||p.leap?5:p.dash||p.sp>0?3:p.sw>.25?4:p.anim?1+((p.anim|0)%2):0;MIY.rim(p,p.x,p.y+16-(p.z||0),p.face,fr);hero(p.x,p.y+16-(p.z||0),p.face,fr,.95)}
  if(kmUp())kmNum(g.boss);hsDraw();
  // 数字
  HB.nums(mkb);MIY.healDraw();
  cx.restore();
  if(g.dark>0){cx.fillStyle=`rgba(8,2,14,${Math.min(.35,g.dark*.5)})`;cx.fillRect(0,0,VW,VH)}
  edgeDraw();HB.edge();HB.pips();
  {const e=g.boss;if(kmUp()){const a=clamp(.75-e.km.x,.1,.7);const gr=cx.createRadialGradient(VW/2,VH/2,VH*.26,VW/2,VH/2,VH*.66);gr.addColorStop(0,'#ff102000');gr.addColorStop(1,`rgba(255,8,36,${a})`);cx.fillStyle=gr;cx.fillRect(0,0,VW,VH)}}
  if(g.pro===1){cx.fillStyle='rgba(255,176,84,.2)';cx.fillRect(0,0,VW,VH);const gr=cx.createRadialGradient(VW/2,VH*.46,VH*.2,VW/2,VH*.46,VH*.62);gr.addColorStop(0,'#2a140000');gr.addColorStop(1,'#1c0d02ee');cx.fillStyle=gr;cx.fillRect(0,0,VW,VH)}
  if(cq>0){cx.fillStyle='#02040c';const h=VH*.085*cq;cx.fillRect(0,0,VW,h);cx.fillRect(0,VH-h,VW,h)}
  if(g.fev>0){const a=.28*Math.min(1,g.fev);const gr=cx.createRadialGradient(VW/2,VH/2,VH*.3,VW/2,VH/2,VH*.6);gr.addColorStop(0,'#ff6a2000');gr.addColorStop(1,`rgba(255,110,30,${a})`);cx.fillStyle=gr;cx.fillRect(0,0,VW,VH)}
  if(g.ts>0){const k=Math.min(1,g.ts*4,((g.tsM||1)-g.ts)*8+.15),cxm=VW/2,cym=VH/2,R0=Math.min(VW,VH)*.4;const gr=cx.createRadialGradient(cxm,cym,VH*.2,cxm,cym,VH*.78);gr.addColorStop(0,'rgba(18,14,58,0)');gr.addColorStop(1,`rgba(18,14,58,${.66*k})`);cx.fillStyle=gr;cx.fillRect(0,0,VW,VH);
    cx.save();cx.translate(cxm,cym);cx.globalAlpha=.42*k;cx.strokeStyle='#c9d8ff';cx.lineWidth=2;cx.beginPath();cx.arc(0,0,R0,0,TAU);cx.stroke();for(let i=0;i<60;i++){const a=i/60*TAU,l=i%5?8:20;cx.lineWidth=i%5?1.5:3;cx.beginPath();cx.moveTo(Math.cos(a)*(R0-l),Math.sin(a)*(R0-l));cx.lineTo(Math.cos(a)*R0,Math.sin(a)*R0);cx.stroke()}
    const ha=(g.tsA=g.tsA||R()*TAU);cx.lineWidth=3;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(ha)*R0*.9,Math.sin(ha)*R0*.9);cx.stroke();cx.lineWidth=5;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(ha*2.7)*R0*.55,Math.sin(ha*2.7)*R0*.55);cx.stroke();cx.restore()}else g.tsA=0
  if(g.flash>0){cx.fillStyle=`rgba(255,250,235,${Math.min(.75,g.flash)*(calm?.2:.55)})`;cx.fillRect(0,0,VW,VH)}
  HB.uiB();MZ.draw(mkb);if(g.call){const c=g.call,f=1-c.d/c.m,s=f<.12?1.6-f*5:1;if(g.mz)c.mz=Math.max(c.mz||0,MZ.y()+(g.mzB?g.mzB[1]:50)+40*(c.z||1));/* 「目覚める。」の帯の上には、重ねない */cx.save();cx.textAlign='center';cx.lineJoin='round';{const Y=Math.max(HB.cy(c)+(s>1&&(HB.sy||g.boss&&HB.py)?(s-1)*32*(c.z||1):0),g.kei?g.kei.cy?(g.kei.pb||VH*.3)+40:g.kei.k==='tri'?VH*.36:0:0,c.mz||0),z=c.z||1;cx.translate(VW/2,Y);c.bx=[VW/2,Math.min(VW/2,c.t.length*(c.t.length>8?17:22)*z+8),Y+(c.sub?30:0),c.sub?85:44*z,g.t]}cx.globalAlpha=(c.d<.25?c.d*4:1)*HB.cq(c);cx.font=`400 ${c.t.length>8?32:42}px "Reggae One","Hiragino Sans",sans-serif`;{const w=cx.measureText(c.t).width+14,q=Math.min(s*(c.z||1),(VW-6)/w);cx.scale(q,q)}cx.lineWidth=9;cx.strokeStyle='#14060f';cx.strokeText(c.t,0,0);cx.fillStyle=c.c;cx.fillText(c.t,0,0);if(c.sub){cx.font='700 15px "Zen Kaku Gothic New","Hiragino Sans",sans-serif';cx.lineWidth=5;cx.strokeText(c.sub,0,28);cx.fillStyle='#fff';cx.fillText(c.sub,0,28)}cx.restore()}
  TH.draw();
  if(inp.on){cx.globalAlpha=.3;cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(inp.ox/SC,inp.oy/SC,36,0,TAU);cx.stroke();cx.fillStyle='#fff';const dx=inp.x-inp.ox,dy=inp.y-inp.oy,l=Math.hypot(dx,dy)||1,k=Math.min(34,l/SC);cx.beginPath();cx.arc(inp.ox/SC+dx/l*k,inp.oy/SC+dy/l*k,14,0,TAU);cx.fill();cx.globalAlpha=1}}
let XB=1,XI=1,XS=1,XW=1,XL=1,XP=1,XA=1;const FM={boom:22,img:14,slash:22,arc:16,tsu:14,bolt:14,ring:14,waz:26,spark:40,hi:10,kori:20,p:110,puff:20,thrust:8};
const COV={boom:f=>Math.min(f.z,170)*.7,img:f=>f.z*.4,slash:f=>14*f.z,arc:f=>f.r*.8,tsu:()=>26,bolt:()=>8,waz:()=>10,ring:f=>f.z*.9,thrust:f=>f.r*.5};
function expo(){const c={},KM_=!SIM&&kmUp();g.fln=0;g.ctn=0;for(const f of g.fx)if(f.k==='cut'&&f.t<f.d*.3)g.ctn++;for(const e of g.en)if(e.fl>0)g.fln++;for(let i=g.fx.length-1;i>=0;i--){const f=g.fx[i];if(f.t<0)continue;const n=c[f.k]=(c[f.k]||0)+1;f.nd=n>(FM[f.k]||999)*(FTA>40?.4:FTA>26?.65:1);if(!f.nd&&(f.k==='boom'||f.k==='p')){const z=f.k==='boom'?Math.min(f.z,170)*3:f.z*3.2;c.$=(c.$||0)+z*z;if(c.$>VW*VH*(FTA>26?1.2:2.2))f.nd=1}}
 // 同じ所に重なった光は、1つあたりを弱める（主とカイが白く消えないように）。白い芯は、あとから出たものほど残す
 {const L=g.fx.filter(f=>!f.nd&&f.t>=0&&(f.k==='boom'||f.k==='img'||f.k==='spark'||f.k==='slash'||f.k==='arc'||f.k==='tsu'));for(const f of L){const X=f.x2!=null?(f.x+f.x2)/2:f.x,Y=f.y2!=null?(f.y+f.y2)/2:f.y;let n=0;for(const o of L){const dx=(o.x2!=null?(o.x+o.x2)/2:o.x)-X,dy=(o.y2!=null?(o.y+o.y2)/2:o.y)-Y;if(dx*dx+dy*dy<8100)n+=(1-o.t/o.d)*(o.k==='spark'?.4:1)}f.la=n>2?Math.max(.22,2/n):1;{const b=g.boss;/* 主の体の上に重なった光は、もう一段弱める */if(b&&!b.dead&&n>1.5&&Math.hypot(b.x-X,b.y-Y)<b.r*2.1)f.la*=.62}if(KM_)f.la=Math.min(f.la,Math.max(.07,1.1/n))}}
 // 攻撃の予告とカイの上にかぶさった光は、出た瞬間（0.09秒）はそのまま、そのあとを早く弱める（第11版。奥義や覚醒の技の大きさ・色は変えない。予告が無い所の光も変えない）
 {const p=P(),Z=g.zn.filter(z=>z.t>0&&z.keep==null&&!z.bz&&!z.nop&&!z.line).map(z=>[z.x,z.y,z.r,.3]);if(p)Z.push([p.x,p.y-12,16,.62]);for(const f of g.fx){if(f.nd||!COV[f.k])continue;if(f.k==='bolt'||f.k==='ring'||f.k==='waz')f.la=1;if(f.t<.09)continue;const s=COV[f.k](f);let m=1;for(const[x,y,r,l]of Z){let X=f.x,Y=f.y;if(f.x2!=null){const dx=f.x2-f.x,dy=f.y2-f.y,u=clamp(((x-f.x)*dx+(y-f.y)*dy)/(dx*dx+dy*dy||1),0,1);X+=dx*u;Y+=dy*u}if(Math.hypot(x-X,y-Y)<r+s)m=Math.min(m,l)}if(m<1)f.la=(f.la||1)*(1-(1-m)*Math.min(1,(f.t-.09)/.1))}}
 let w=0;for(const q of g.ps)if(q.k==='wave')w++;const m=k=>Math.min(FM[k],c[k]||0),e=(n,t,l)=>Math.max(l,Math.min(1,t/(n||1))),T=m('boom')+m('img')*2+m('slash')+m('arc')+m('tsu')+m('bolt')*1.5+w*2+g.ps.length*.2;XA=T>26?Math.max(.3,26/T):1;XB=e(m('boom'),2.4,.1)*XA;XI=e(m('img'),3,.22)*XA;XS=e(m('slash')+m('tsu')+m('arc'),4.5,.2)*XA;XW=e(w,2,.16)*XA;XL=e(m('bolt'),5,.3)*XA;XP=e(g.ps.length,26,.25)*XA;g.dn=clamp((T-5)/22,0,1);
 // 見切りの青が出ている間は、ほかの光を引っこめる
 const M=g.mbq||0;if(M>.05){const k=1-.6*M;XB*=k;XI*=k;XS*=k;XW*=k;XL*=k;XP*=k;XA*=k;if(M>.5)for(const f of g.fx)if((f.k==='p'||f.k==='spark'||f.k==='puff')&&f.t>.06)f.nd=1}}
/* 性は、色だけでなく形でも見分ける：火＝立ちのぼる炎　氷＝角のある結晶　雷＝枝わかれする線 */
function hiP(x,y,h,w){for(const[k,c]of[[1,'#ff5a1a'],[.62,'#ffb02a'],[.3,'#fff2b0']]){const a=h*.4*k,b=h*k*1.25,s=Math.sin(w)*a*.5;cx.fillStyle=c;cx.beginPath();cx.moveTo(x,y);cx.bezierCurveTo(x-a*1.7,y,x-a,y-b*.5,x+s,y-b);cx.bezierCurveTo(x+a*.7,y-b*.55,x+a*1.7,y,x,y);cx.fill()}}
function koriP(w,h,o){cx.lineJoin='round';cx.strokeStyle=o;cx.lineWidth=2;cx.fillStyle='#8fd4f8';cx.beginPath();cx.moveTo(0,-h);cx.lineTo(w,h*.15);cx.lineTo(w*.45,h*.7);cx.lineTo(-w*.55,h*.7);cx.lineTo(-w,h*.05);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='#f0fbff';cx.beginPath();cx.moveTo(0,-h);cx.lineTo(-w*.1,h*.5);cx.lineTo(-w,h*.05);cx.closePath();cx.fill()}
function elShape(f,z,i,q){const X=f.x,Y=f.y;if(f.el===1){for(let n=0;n<3;n++){const o=(n-1)*z*.5,h=z*(n===1?.72:.5)*Math.min(1,.4+q*2)*Math.sqrt(i);cx.fillStyle=n===1?'#ffb03a':'#ff6a1a';cx.beginPath();cx.moveTo(X+o,Y+z*.3);cx.bezierCurveTo(X+o-h*.55,Y+z*.3,X+o-h*.3,Y-h*.4,X+o+(n-1)*h*.2,Y+z*.3-h*1.5);cx.bezierCurveTo(X+o+h*.3,Y-h*.3,X+o+h*.55,Y+z*.3,X+o,Y+z*.3);cx.fill()}}
 else if(f.el===2){const r=z*(.35+.6*q);cx.strokeStyle='#eafaff';cx.lineWidth=2.5;for(let n=0;n<6;n++){const a=n*1.047+.4,c=Math.cos(a),s=Math.sin(a),l=z*.3*i+5;cx.beginPath();cx.moveTo(X+c*(r+l),Y+s*(r+l));cx.lineTo(X+c*r-s*l*.35,Y+s*r+c*l*.35);cx.lineTo(X+c*(r-l*.7),Y+s*(r-l*.7));cx.lineTo(X+c*r+s*l*.35,Y+s*r-c*l*.35);cx.closePath();cx.stroke()}}
 else{cx.strokeStyle='#fff6c0';cx.lineWidth=1.5+3*i;cx.lineCap='round';cx.beginPath();for(let n=0;n<5;n++){const a=n*1.257+(X+Y)*.05,c=Math.cos(a),s=Math.sin(a),k=n%2?1:-1,p=(d,o)=>[X+c*z*d-s*z*o*k,Y+s*z*d+c*z*o*k];cx.moveTo(...p(.15,0));cx.lineTo(...p(.42,.14));cx.lineTo(...p(.56,-.05));cx.lineTo(...p(.95,.08));cx.moveTo(...p(.56,-.05));cx.lineTo(...p(.82,-.26))}cx.stroke()}}
function fxDraw(f){if(f.nd)return;const q=clamp(f.t/f.d,0,1),i=1-q;cx.globalAlpha=i;switch(f.k){
  case'bcut':{const im=IM[f.i],wh=IM[f.i+'w'];if(!im||!im.ok)break;const k=f.s/Math.max(im.width,im.height),w=im.width*k,h=im.height*k,o=clamp((q-.2)/.8,0,1),m=1-(1-o)**2,ca=Math.cos(f.a),sa=Math.sin(f.a),al=o<.45?1:1-(o-.45)/.55,L=Math.max(w,h);cx.globalCompositeOperation='source-over';cx.globalAlpha=al*.34;cx.fillStyle='#05060c';cx.beginPath();cx.ellipse(f.x,f.y,w*.4,w*.13,0,0,TAU);cx.fill();
    for(const s of[-1,1]){cx.save();cx.translate(f.x-sa*s*m*52+(q<.2?Math.sin(q*190)*3:0)-ca*s*m*14,f.y-h/2+ca*s*m*52-sa*s*m*14+o*o*16);cx.rotate(s*m*.16);cx.rotate(f.a);cx.beginPath();cx.rect(-L,s<0?-L:0,L*2,L);cx.clip();cx.rotate(-f.a);if(f.face<0)cx.scale(-1,1);cx.globalAlpha=al;cx.drawImage(im,-w/2,-h/2,w,h);if(wh){cx.globalAlpha=al*(q<.2?.85:.85*(1-o)**3);cx.drawImage(wh,-w/2,-h/2,w,h)}cx.restore()}
    /* 切り口の光と、散っていく粉（乱数は使わない） */{const l=L*.62*Math.min(1,q*8),z=(1-o*2.6)*9;if(z>0){cx.save();cx.translate(f.x,f.y-h/2);cx.rotate(f.a);cx.globalAlpha=1;for(const[c,b]of[[f.c,1.9],['#fff',1]]){cx.fillStyle=c;cx.beginPath();cx.moveTo(-l,0);cx.quadraticCurveTo(0,-z*b,l,0);cx.quadraticCurveTo(0,z*b,-l,0);cx.fill()}cx.restore()}}
    if(o>.05)for(let n=0;n<26;n++){const u=n*2.399,r=(n%7+1)/7,v=clamp(o*1.5-(n%5)*.09,0,1);if(v<=0||v>=1)continue;const z=(7-n%4)*(1-v)+1.5;cx.globalAlpha=1-v*v;cx.fillStyle=n%3?f.c:'#fff';cx.save();cx.translate(f.x+Math.cos(u)*w*.42*r*(1+v*.5),f.y-h/2+Math.sin(u)*h*.4*r-v*70);cx.rotate(u+v*4);cx.fillRect(-z/2,-z/2,z,z);cx.restore()}
    cx.globalCompositeOperation='lighter';break}
  case'cut':{const im=IM[f.i];if(!im||!im.ok)break;const k=f.s/Math.max(im.width,im.height),w=im.width*k,h=im.height*k;cx.globalCompositeOperation='source-over';for(const q2 of[-1,1]){cx.save();cx.translate(f.x,f.y-h/2);cx.globalAlpha=i;const ca=Math.cos(f.a),sa=Math.sin(f.a);cx.translate(-sa*q2*q*26+ca*q2*q*10,ca*q2*q*26+q*q*14);cx.rotate(q2*q*.5);cx.rotate(f.a);cx.beginPath();cx.rect(-200,q2<0?-200:0,400,200);cx.clip();cx.rotate(-f.a);if(f.face<0)cx.scale(-1,1);cx.drawImage(im,-w/2,-h/2,w,h);if(q<.3){cx.globalAlpha=(1-q*3)*(g.ctn>3?.38:g.ctn>1?.6:1)/* 何体も一度に斬った時は、白く光らせすぎない（だれを斬ったか見える） */;cx.drawImage(IM[f.i+'w'],-w/2,-h/2,w,h)}cx.restore()}cx.globalCompositeOperation='lighter';break}
  case'sil':{const im=IM[f.i],z=60+60*Math.min(1,q*3),y=f.y-150*(1-(1-q)**3);cx.globalAlpha=Math.min(1,i*2);cx.drawImage(glow('#ffd85a'),f.x-z*1.4,y-z*1.4,z*2.8,z*2.8);if(im&&im.ok){cx.globalCompositeOperation='source-over';cx.drawImage(im,f.x-z/2,y-z/2,z,z*im.height/im.width);cx.globalCompositeOperation='lighter'}break}
  case'kan':{/* 近くで続けて落ちた品の字は、いちばん良い1つだけ（重ねない） */if(g.fx.some(o=>o!==f&&o.k==='kan'&&(o.z>f.z||o.z===f.z&&o.t<f.t)&&Math.hypot(o.x-f.x,o.y-f.y)<100))break;const s=q<.16?2.6-q*10:1;cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,i*3);cx.save();{const h=f.z*.62*Math.max(1,(f.v+'').length)*s+6;cx.translate(clamp(f.x,g.cam.x-VW/2+h,g.cam.x+VW/2-h),Math.max(f.y-q*14,g.cam.y-VH/2+(g.state==='win'?VH*.27+46+f.z*s/* 「討伐」の下。飛び出す間も、重ねない */:f.z*s+(g.boss?112:88))))/* 画面の端で切れない・上の欄に重ならない（第13版） */}cx.scale(s,s);cx.textAlign='center';cx.font=`400 ${f.z}px "Reggae One","Hiragino Sans",sans-serif`;cx.lineWidth=9;cx.lineJoin='round';cx.strokeStyle='#14060f';cx.strokeText(f.v,0,0);cx.fillStyle=f.c;cx.fillText(f.v,0,0);cx.restore();cx.globalCompositeOperation='lighter';break}
  case'img':{const im=IM[f.i];if(!im||!im.ok)break;let z=f.z,y=f.y,a=f.a||0,al=Math.min(1,i*3);if(f.m==='drop'){const h=Math.min(1,q/.26);y-=(1-h*h)*330;al=q<.05?q*20:al}else if(f.m==='fall'){const h=Math.min(1,q/.5);y-=(1-h*h)*380;z*=.45+h*.55;a=q*5;al=q>.5?Math.max(0,1-(q-.5)*4):1}else if(f.m==='grow'){z*=.25+.75*(1-(1-Math.min(1,q*2.2))**3);a+=q*.9}else if(f.m==='ring')z*=.3+.7*(1-i*i*i);else z*=.8+q*.5;const w=im.width/im.height*z;cx.save();cx.globalAlpha=al*XI*(f.la||1);cx.translate(f.x,y);if(a)cx.rotate(a);if(f.m==='drop')cx.drawImage(im,-w/2,-z,w,z);else cx.drawImage(im,-w/2,-z/2,w,z);cx.restore();break}
  case'p':cx.drawImage(glow(f.c),f.x-f.z*1.6*i,f.y-f.z*1.6*i,f.z*3.2*i,f.z*3.2*i);break;
  case'puff':{const z=40+q*50;cx.drawImage(glow(f.c),f.x-z/2,f.y-z/2,z,z);break}
  case'wp':{/* 鏡渡りの通り道：仕留めた順に、うすく消えていく（warpN） */const L=f.L,n=L.length;cx.lineCap='round';cx.strokeStyle=f.c;for(let k=1;k<n;k++){cx.globalAlpha=clamp(i*1.5-(1-k/n)*.6,0,1)*.75;cx.lineWidth=2+4*i;cx.beginPath();cx.moveTo(L[k-1][0],L[k-1][1]);cx.lineTo(L[k][0],L[k][1]);cx.stroke()}for(const [x,y] of L){cx.globalAlpha=i*.7;const z=26*(1-i*.4);cx.beginPath();cx.moveTo(x-z,y);cx.lineTo(x+z,y);cx.moveTo(x,y-z*.6);cx.lineTo(x,y+z*.6);cx.lineWidth=2*i+.5;cx.stroke()}break}
  case'ring':cx.globalAlpha=i*(f.la||1);cx.strokeStyle=f.c;cx.lineWidth=12*i+1;cx.beginPath();cx.arc(f.x,f.y,f.z*(1-i*i*i),0,TAU);cx.stroke();break;
  case'boom':{const z=f.z*(1-i*i*i),zg=Math.min(z,170);const la=f.la||1;cx.globalAlpha=i*Math.sqrt(XB)*la;cx.drawImage(glow(f.c),f.x-zg*1.5,f.y-zg*1.5,zg*3,zg*3);cx.globalAlpha=i*i*XB*la*la*(f.el?.55:1);cx.drawImage(glow('#ffffff'),f.x-zg*.8,f.y-zg*.8,zg*1.6,zg*1.6);cx.globalAlpha=i*Math.sqrt(XB);if(f.el)elShape(f,zg,i,q);else{cx.strokeStyle='#fff';cx.lineWidth=5*i;cx.beginPath();cx.arc(f.x,f.y,z,0,TAU);cx.stroke()}break}
  /* 焔喰：走った道に、火が残る（見た目だけ。当たりは前のまま） */
  case'hi':{cx.globalCompositeOperation='source-over';const u=Math.min(1,q*6),s=u*(i>.35?1:i/.35);for(const[o,h]of f.s%2?[[-13,.8],[9,1.05]]:[[-7,1.1],[14,.72]]){hiP(f.x+o,f.y+16,f.z*h*s*(1+.1*Math.sin(f.t*26+f.s+o)),f.t*9+f.s+o)}cx.globalCompositeOperation='lighter';break}
  /* 氷の鎧の、小さな破片。火で溶けた時（f.h）は、ふちが赤く、しずくになって落ちる */
  case'kori':{const z=f.z*(.6+.4*i);cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,i*2.4);cx.save();cx.translate(f.x,f.y);cx.rotate(f.a+f.t*f.r);if(f.h&&q>.45){cx.rotate(-f.a-f.t*f.r);cx.fillStyle='#7fd0ff';cx.strokeStyle='#2a6a96';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(0,-z*.8);cx.quadraticCurveTo(z*.6,z*.2,0,z*.5);cx.quadraticCurveTo(-z*.6,z*.2,0,-z*.8);cx.fill();cx.stroke()}else koriP(z*.62,z,f.h?'#ff8a3a':'#2a6a96');cx.restore();cx.globalCompositeOperation='lighter';break}
  case'spark':{cx.save();cx.globalAlpha=i*(f.la||1);cx.translate(f.x,f.y);cx.rotate(f.a);const z=f.z*(.6+q*.6);cx.fillStyle='#fff';cx.beginPath();cx.moveTo(-z,0);cx.lineTo(0,-4*i);cx.lineTo(z,0);cx.lineTo(0,4*i);cx.fill();cx.fillStyle=f.c;cx.beginPath();cx.moveTo(0,-z*.5);cx.lineTo(3*i,0);cx.lineTo(0,z*.5);cx.lineTo(-3*i,0);cx.fill();cx.restore();break}
  case'arc':{if(f.t<0)break;cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);if(f.s<0)cx.scale(1,-1);const a0=-f.w/2,a1=a0+f.w*Math.min(1,.25+q*1.6),r=f.r*(.9+q*.12),b=Math.max(a0,a1-f.w*(.95-q*.4));const th=f.r*.42*i*f.h;cx.fillStyle=f.c;cx.globalAlpha=i*.75*(f.la||1);cx.beginPath();cx.arc(0,0,r,b,a1);cx.arc(0,0,Math.max(6,r-th),a1,b,true);cx.fill();cx.globalAlpha=i*(f.la||1);cx.strokeStyle='#fff';cx.lineWidth=4*i+1;cx.beginPath();cx.arc(0,0,r-2,b,a1);cx.stroke();cx.restore();break}
  case'thrust':{cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);const l=f.r*(.7+q*.45),w=24*i;cx.fillStyle=f.c;cx.beginPath();cx.moveTo(l,0);cx.quadraticCurveTo(l*.6,-w,10,0);cx.quadraticCurveTo(l*.6,w,l,0);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(l+6,0);cx.quadraticCurveTo(l*.6,-w*.45,30,0);cx.quadraticCurveTo(l*.6,w*.45,l+6,0);cx.fill();cx.restore();break}
  case'tsu':{if(f.t<0)break;const u=1-(1-q)**2,X=f.x+(f.x2-f.x)*u,Y=f.y+(f.y2-f.y)*u;cx.save();cx.translate(X,Y);cx.rotate(f.a);cx.globalAlpha*=XS;cx.drawImage(glow(f.c),-50,-50,100,100);for(const[s,c]of[[1.25,f.c],[.85,'#fff']]){cx.fillStyle=c;cx.beginPath();cx.moveTo(34*s,0);cx.quadraticCurveTo(8*s,-5*s,-16*s,-44*s);cx.quadraticCurveTo(-8*s,-12*s,-20*s,-5*s);cx.lineTo(-52*s,-15*s);cx.lineTo(-32*s,0);cx.lineTo(-52*s,15*s);cx.lineTo(-20*s,5*s);cx.quadraticCurveTo(-8*s,12*s,-16*s,44*s);cx.quadraticCurveTo(8*s,5*s,34*s,0);cx.fill()}cx.restore();break}
  case'slash':{if(f.t<0)break;const dx=f.x2-f.x,dy=f.y2-f.y,l=Math.hypot(dx,dy);cx.save();cx.translate(f.x,f.y);cx.rotate(Math.atan2(dy,dx));const w=(30*i*i+2)*f.z,s=q*l*.25;cx.fillStyle=f.c;cx.globalAlpha=i*XS*(f.la||1);cx.beginPath();cx.moveTo(s,0);cx.quadraticCurveTo(l*.6,-w,l,0);cx.quadraticCurveTo(l*.6,w,s,0);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(s,0);cx.quadraticCurveTo(l*.65,-w*.42,l,0);cx.quadraticCurveTo(l*.65,w*.42,s,0);cx.fill();cx.restore();break}
  case'waz':cx.globalCompositeOperation='source-over';MIY.waz(f,q,XA*(f.la||1));cx.globalCompositeOperation='lighter';break;
  case'bolt':cx.globalCompositeOperation='source-over';MIY.bolt(f,i,XL*(f.la||1));cx.globalCompositeOperation='lighter';break}
  cx.globalAlpha=1}

/* ===== 画面まわり ===== */
let scr='home',tab='home';
function show(s){scr=s;document.body.dataset.s=s;if(s==='result')document.querySelectorAll('.nt').forEach(e=>e.remove())/* 戦いの前の知らせを、戦果の名前に重ねない */}
// 赤い所や見切りの合図が、右下のボタン・吹き出しの下に来た時だけ、そのボタンを透かす（隠れて見えないまま傷を受けない）
let ghT=0;const GHB=[['ult',30],['bsp',22],['blp',22],['coach',0]],ghost=()=>{const n=performance.now();if(n-ghT<90)return;ghT=n;const z=g.state==='play'?g.zn.filter(z=>z.keep==null&&!z.bz&&z.t>0):[];for(const [id,m] of GHB){const e=$('#'+id);if(!e||e.hidden)continue;let on=false;if(z.length||g.sh.length){const r=e.getBoundingClientRect(),xs=id==='coach'?[.1,.5,.9]:[.5];for(const f of xs){const x=g.cam.x+(r.left+r.width*f)/SC-VW/2,y=g.cam.y+(r.top+r.height/2)/SC-VH/2;if(z.some(z=>HB.inz(z,x,y,m)))on=true}}e.classList.toggle('gho',on)}};
// 1＝主の名のり（帯の名前と連斬をひっこめる） 2＝大きな技の名前が、右上の連斬まで届く（連斬だけひっこめる）
const NMQ=()=>{const c=g.call;if(!c||(c.z||1)<1)return 0;if(c.bn)return 1;const b=c.bx;return b&&b[1]>VW/2-78&&b[2]-b[3]*.6<176?2:0};
let hc={};function hud(f){if(!g||SIM)return;ghost();const p=P(),st=g.st,b=g.boss;const set=(k,v,fn)=>{if(f||hc[k]!==v){hc[k]=v;fn(v)}};set('wn',g.state==='win'?1:0,v=>{document.body.dataset.wn=v});
  set('hp',Math.round(Math.max(0,p.hp)/st.HP*200),v=>$('#hp i').style.width=v/2+'%');set('hpt',fe(Math.max(0,p.hp)),v=>$('#hpt').textContent=v);
  set('lv',LV(),v=>$('#hlv').textContent=v);set('xp',Math.round(xpP()),v=>$('#xp i').style.width=v+'%');
  set('ul',Math.floor(p.ult),v=>{const u=$('#ult');u.style.setProperty('--p',v+'%');u.classList.toggle('full',v>=100);if(v<100)u.classList.remove('ask')});
  for(const[id,k,c,cd,nd]of[['#bsp','spin',p.cs,WAZA[2].cd,g.en.some(e=>e.ln)],['#blp','leap',p.cl,WAZA[4].cd,g.en.some(e=>e.th||e.ar)]])set(id,(has(k)?1:0)+'/'+Math.ceil((c||0)*8)+'/'+(nd?1:0),()=>{const b=$(id);b.hidden=!has(k);b.style.setProperty('--q',100-(c||0)/cd*100+'%');b.classList.toggle('on',!(c>0));b.classList.toggle('nd',nd&&!(c>0))});
  set('wv',g.wave+'/'+(g.q.length+g.en.length)+'/'+Math.ceil(g.trial||0),()=>$('#wv').textContent=g.pro?'':g.trial>0?(g.tcb?'':'試し斬り　')+'あと '+Math.ceil(g.trial)+'秒':g.wave>3?'':(g.om?g.om.mo?'主の手下':'大物の手下':['一','二','三'][g.wave-1]+'の陣')+'　残り '+(g.q.length+g.en.length));
  set('nm',NMQ(),v=>{if(v)document.body.dataset.nm=v;else delete document.body.dataset.nm});
  set('cb',g.combo,v=>{const c=$('#combo');c.hidden=v<5;c.innerHTML=`<b>${v}</b>連斬`;c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')});
  if(b){$('#bossbar').classList.toggle('p2',!!b.p2);set('bh',Math.round(Math.max(0,b.hp/b.max)*400),v=>$('#bhp i').style.width=v/4+'%');set('bb',b.brk>0?'x'+Math.round(b.brk*20):Math.round(b.br),v=>{const e=$('#bbr i');e.style.width=(b.brk>0?b.brk/4.2*100:b.br)+'%';e.className=b.brk>0?'on':'';const j=b.brk>0?0:b.br-(g.brV||0);g.brV=b.brk>0?0:b.br;if(j>=15&&e.parentNode.animate)e.parentNode.animate([{boxShadow:'0 0 0 3px #ffd85a'},{boxShadow:'0 0 0 0 #ffd85a00'}],{duration:480})/* 一手で大きく崩した時だけ、崩しの棒のふちが光る */})}}
let ct=0;function coach(t,f){if(SIM||!f&&g&&g.itA&&g.state==='play')return;const c=$('#coach');c.innerHTML=jw(t);c.hidden=false;clearTimeout(ct);ct=setTimeout(()=>c.hidden=true,5200);save()}
const card=(it,o={})=>`<button class="it r${it.r} ${it.aw>3?'sj':it.t?'ten':''} ${o.sel?'sel':''}" data-id="${it.id}" aria-label="${iname(it)}"><img src="${iicon(it)}" alt=""><q>${rn(it)}</q>${it.sp?`<b class="spb">${spn(it.sp)}</b>`:''}${it.el?`<u class="${it.k==='w'&&it.el===weakOf(...tgt())?'wkm':''}" style="background:${EL[it.el].c}">${EL[it.el].n}</u>`:''}${it.up?`<s>+${it.up}</s>`:''}${isEq(it)?'<em>装備中</em>':it.nw?'<em class="n">新</em>':''}${it.lock?'<b class="lk">鍵</b>':''}${o.up?'<b class="upk" aria-label="押す力が上がる">▲</b>':''}${canAw(it)?'<b class="akb">覚</b>':it.aw>0&&it.aw<4?`<b class="akd">${'◆'.repeat(it.aw)}</b>`:''}${S.c2&&shinOf(it)?`<s class="sgm">神${shinOf(it)}</s>`:''}</button>`;
function toast(it,df){if(SIM||it.r<2)return;const d=document.createElement('div');d.className='toast r'+it.r;d.innerHTML=`<img src="${iicon(it)}" alt=""><b>${rn(it)}</b>${it.r>2?`<span>${iname(it)}</span>`:''}${df>0?'<i>強</i>':''}`;const T=$('#toasts');T.append(d);while(T.children.length>5)T.firstChild.remove();setTimeout(()=>d.remove(),it.r>2?2600:1500)}
/* 神器を手に入れた、大きい画面。ここでは装備しない（第9版）
   ・主を倒した時：お祝いだけ。装備の相談は、すぐあとの勝利の画面で1回だけ（「○○を比べて装備」）
   ・戦いのとちゅう・出陣の画面など：「比べて装備」から、いつもの比べる窓（MQ.cmp）へ。窓で「変えない」を選んだら、勝利の画面ではもう聞かない（g.ndc）
   re＝閉じたあとに、もとの画面を書き直す */
function jingi(it,re){const d=J[it.j],F=g&&g.frq&&g.frq[it.id],fr=F&&F.why==='frag';delete it.pulled;if(g){if(g.state!=='pause')g.prev=g.state;/* 神器が2つ同時に手に入っても、止まったままにならない */g.state='pause'}const same=S.inv.some(x=>x!==it&&x.j===it.j),ask=!(g&&g.prev==='win')&&!KR.worn(it.j);sfx('jingi');mood=g?'quiet':mood;
  $('#jg').innerHTML=`<div class="rays"></div><p>${it.lt?'前の狩りで手に入れた神器':fr?'欠片がそろい、よみがえった':it.rb?'神器が、よみがえった':same?'神器 ふたたび':'本物の神器 奪還'}</p>${fr?`<div class="jfr"><u style="--a:${Math.min(FRAG,F.n0)/FRAG*100}%"></u><b>${FRAG}/${FRAG}</b></div>`:''}<img src="${iicon(it)}" alt=""><h2>${d.n}</h2><p class="d">${d.d}</p>${same?'<p class="pwc">装備の画面で、重ねて覚醒できる</p>':EKI[it.j]?`<p class="ekj"><i>${EKI[it.j].r}</i>${rvJ(it)?'':jw(EKI[it.j].t)}</p>`:MZ.BA[it.j]?`<p class="ekj"><i>得意</i>${jw(MZ.BA[it.j])}</p>`:''}${rvJ(it)}${g||same||!gsOn()||['mumei','tetsu1','tetsu2'].includes(it.j)?'':`<p class="gsj"><img src="${YF()?`art/yuru/n_${it.j}.webp`:iicon(it)}" alt=""><span>神器合戦でも<b>仲間になった</b></span></p>`}<div class="pips">${JP2().map(k=>`<i class="${S.jdex[k]?'on':''}"></i>`).join('')}</div><small>神器 ${JP2().filter(k=>S.jdex[k]).length} / ${JP2().length}</small><div class="row">${ask?'<button class="pri" id="jq">比べて装備</button><button id="jn">あとで</button>':`<button class="pri" id="jn">${g?'つづける':'しまう'}</button>`}</div>`;$('#jg').hidden=false;$('#jg').dataset.el=JEL[it.j]||0;MIY.sei($('#jg'),$('#jg>img'),JEL[it.j]);delete it.rb;
  const me=g,c=()=>{$('#jg').hidden=true;if(g!==me)return;if(g){g.state=g.prev;inp.on=false;last=performance.now();mood=g.state==='win'?'home':g.boss&&!g.boss.dead?'boss':'fight';whole(it)}else(re||render)()};$('#jn').onclick=c;
  if(ask)$('#jq').onclick=()=>{sfx('ui');$('#jg').hidden=true;MQ.cmp(it,...tgt(),()=>{if(g)refresh();c()},null,{no:()=>{if(g)(g.ndc=g.ndc||[]).push(it.id);c()}})}}
function hhGet(q){const x=HH[q.i],sp=q.n>=3,o=$('#jg');delete o.dataset.el;sfx('jingi');setTimeout(()=>sfx('awaken'),350);mood='quiet';
  o.className='ov hhg'+(sp?' hsp':'');o.innerHTML=`<div class="rays"></div><div class="rays r2"></div><p>${sp&&q.n===3?'超 秘宝　完成':q.n>1?'主の秘宝　ふたたび':'主の秘宝'}</p><img src="art/z${q.i}.webp" alt=""><h2>${sp?'超 ':''}${x.n}</h2><p class="d">${sp?x.d2:x.d}</p><p class="hhp">${B[q.i].n}から<br>確率 <b>${pct(q.r)}</b> を引き当てた</p>${q.n<3?`<div class="hpip">${[0,1,2].map(k=>`<i class="${k<q.n?'on':''}"></i>`).join('')}</div><small>3つ重ねると「超」</small>`:''}<div class="row"><button class="pri" id="jq">${(S.hqs||[]).includes(q.i)?'装備中':'装備する'}</button><button id="jn">しまう</button></div>`;o.hidden=false;
  const c=()=>{o.hidden=true;o.className='ov';mood='home'};$('#jq').onclick=()=>{const H=S.hqs=S.hqs||[null,null];if(!H.includes(q.i)){const z=H.indexOf(null);H[z<0?1:z]=q.i}save();sfx('forge');c();render()};$('#jn').onclick=c}
function hhPw(q){const o=S.hqs;S.hqs=q;const p=kpS();S.hqs=o;return p}
function hhInfo(i){const n=hhN(i);if(!n)return'';const H=S.hqs||[null,null],on=H.includes(i),sp=n>=3,p0=kpS();
  let q=[...H];if(on)q[q.indexOf(i)]=null;else{const e=q.indexOf(null);q[e>=0?e:1]=i}const p1=hhPw(q);
  return`<div class="hif"><b>${sp?'超 ':''}${HH[i].n}</b>${on?'<em class="on">装備中</em>':''}<p>${sp?HH[i].d2:HH[i].d}</p>
  <ul><li>攻撃力<b>×${sp?1.8:1.5}</b></li><li>体力<b>×${sp?1.4:1.2}</b></li><li>神格<b>+2</b></li></ul>
  ${sp?'<small>3つ重ねて「超」になっている。技も強い</small>':`<small>あと${3-n}つで「超」。攻撃力×1.8・体力×1.4、技も強くなる</small>`}
  <p class="kpt ${on?'bad':'good'}">${on?'外すと':(H.includes(null)?'つけると':`「${HH[H[1]].n}」と入れ替えると`)}　${kpT(p0,p1)||'強さは変わらない'}</p></div>`}
function hhSheet(){const st=calc(),a=S.area,q=hhBase(clamp(S.dg,1,mxD(a))),mxl=Math.min(200,Math.floor((LV()-1)/10)*10);
  const cell=i=>{const n=hhN(i);return`<button data-h="${i}" class="hc ${n?'':'no'} ${n>=3?'hs':''} ${(S.hqs||[]).includes(i)&&n?'on':''}" aria-label="${n?HH[i].n:'まだ持っていない秘宝'}"><img src="art/z${i}.webp" alt=""><b>${n>=3?'超':n?'×'+n:''}</b>${(S.hqs||[]).includes(i)&&n?'<em>装備中</em>':''}</button>`};
  const o=pop(`<h2 class="ph">主の秘宝</h2><p class="lead">主を倒すと、ごくまれに落とす。福引では出ない。${hhRv()?'':'<br>どれくらいで落ちるかは、まだわからない。'}<br>2つまで身につけられる。同じ秘宝を3つ重ねると「超」</p>
  <div class="hhn"><img src="art/z${a}.webp" class="${hhN(a)?'':'dk'}" alt=""><div><b>${hhN(a)?HH[a].n:'？？？'}</b><small>${B[a].n}が落とす</small>${hhRv()?`<p>危険度 ${S.dg}　<em class="${q*ldX()<.001?'gd':''}">${pct(Math.min(.9,q*ldX()))}</em></p>`:''}</div></div>
  ${hhRv()&&LV()>10?`<div class="ldc"><button id="ldm" aria-label="レベルを戻す">◀</button><span>レベルを下げる<b>−${S.ld||0}</b></span><button id="ldp" aria-label="レベルを下げる">▶</button></div><p class="lead">${S.ld?`レベル ${LV()} → <b>${LVe()}</b>　秘宝の出やすさ <b>×${ldX().toFixed(2)}</b>`:'下げるほど弱くなり、秘宝が出やすくなる'}</p>`:''}<h3>集めた秘宝</h3><div class="hhg2">${HH.map((_,i)=>cell(i)).join('')}</div><div class="hdd">${(()=>{const f=(S.hqs||[]).find(x=>x!=null&&hhN(x))??HH.findIndex((_,i)=>hhN(i));return f>=0?hhInfo(f):'<p class="lead">押すと、秘宝の力が見られる</p>'})()}</div>`);
  const ld=n=>{S.ld=clamp((S.ld||0)+n,0,mxl);save();sfx('ui');const y=o.firstChild.scrollTop;hhSheet();$('#dt').firstChild.scrollTop=y};if($('#ldp')){$('#ldp').onclick=()=>ld(10);$('#ldm').onclick=()=>ld(-10)}
  o.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const i=+b.dataset.h,n=hhN(i),dsc=o.querySelector('.hdd');if(!n){dsc.innerHTML=`<b>${B[i].n}</b>が落とす秘宝。<br>危険度を上げるほど、出やすい`;return}{const H=S.hqs=S.hqs||[null,null];const z=H.indexOf(i);if(z>=0)H[z]=null;else{const e=H.indexOf(null);H[e>=0?e:1]=i}}sfx('forge');save();o.querySelectorAll('[data-h]').forEach(x=>{const k=+x.dataset.h;x.outerHTML=cell(k)});hhSheet();$('#dt .hdd').innerHTML=hhInfo(i);$('#dt .hdd').scrollIntoView({block:'nearest',behavior:'smooth'})})}
// 小さな獣は丸呑み: はじめて雑魚から出たときの、カイのひとこと
function whole(it){if(!g||SIM||g.pro||S.gul||!['play','win'].includes(g.state)||!E.some(e=>e.j===it.j))return;const me=g,st=g.state,md=mood;S.gul=1;save();g.state='pause';g.prev=st;mood='quiet';scene([['カイ','小さい獣は、丸呑みか……\n傷ひとつない。','k'],['カイ','師匠。\nひとつ、戻ったよ。','k']],()=>{$('#pro').hidden=true;if(g!==me)return;g.state=st;mood=md;inp.on=false;last=performance.now();P().inv=Math.max(P().inv,1.2)})}
/* その加護を取ると、新しく発動する合体技の、ぜんぶ（第11版。前は、表の1つめだけを出していて、からくり矢で「矢嵐」と「雷の矢」の両方がよみがえる時も、片方しか言わなかった）。
   取った後と同じ calc で決めるので、発動しない物・もう出ている物・同じ物は、入らない */
const boonCb=k=>{const o=g.st.cb;return calc(S.eq,{...g.boon,[k]:1}).cb.filter(c=>!o.includes(c))};
function openBoon(){g.state='boon';g.sh=[];const own=g.st.pw,L=BOON.filter(b=>!own[b.k]).sort(()=>R()-.5).slice(0,3);if(SIM){takeBoon(L[0]);return}
  $('#bo').innerHTML=`<h2>加護をえらぶ</h2><p>この戦いだけの力</p>${L.map((b,i)=>`<button data-i="${i}" style="--c:${b.c}"><i>${b.g}</i><span><b>${b.n}</b>${yom(jw(b.d))}${(L=>L.length?`<em>合体！ ${L.map(c=>`<i>${(S.cb||{})[c.k]?c.n:'？？'}</i>`).join('・')}</em>`:'')(boonCb(b.k))}</span></button>`).join('')}`;$('#bo').hidden=false;$('#bo').classList.add('lk');setTimeout(()=>$('#bo').classList.remove('lk'),500);sfx('lv');
  $('#bo').querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{$('#bo').hidden=true;takeBoon(L[b.dataset.i])})}
function takeBoon(b){g.boon[b.k]=1;const p=P();g.st=calc(S.eq,g.boon);combos();p.hp=b.k==='x_heal'?g.st.HP:Math.min(g.st.HP,p.hp+g.st.HP*.25);g.state='play';inp.on=false;last=performance.now();sfx('forge');g.fx.push({k:'ring',x:p.x,y:p.y,t:0,d:.6,c:b.c,z:200});nextWave()}
// 新しい数字（12/20試作、切り替え式）: window.__NN が真のときだけ。敵は基本×倍率、装備はレベルに比例、倍率は小さく、連鎖は1段と1秒8回まで
const NN=()=>!!window.__NN||!!(gNow()&&gNow().nn),NBUD=30,NHB=150,NDB=20,gNow=()=>{try{return g}catch(e){return null}};
const nLv=it=>it.j?(it.nl||Math.max(1,Math.min(50,10+5*Math.min(4,it.aw||0)+4*(it.sp||0)))):Math.max(1,Math.min(30,1+Math.floor((it.lv||1)/12)));
const KRATE=8,kTok=()=>{const t=g.t;g.kb=Math.min(KRATE,(g.kb===undefined?KRATE:g.kb)+(t-(g.kbt||0))*KRATE);g.kbt=t;if(g.kb>=1){g.kb--;return true}return false};
// 攻撃の種類（12/20）: 属性、武器の種類、兜割り、霊札。神器の技（ch）は属性だけで決まる。奥義はすべて通る
const atkT=(o,st,el)=>{const t={};if(el===1)t.fire=1;else if(el===2)t.ice=1;else if(el===3)t.thu=1;if(o.force&&o.noult)t.all=1;if(o.k==='fuda')t.fuda=1;if(o.leap)t.blunt=1;if(!o.ch&&!o.k){const w=st.wt;t[w==='great'?'blunt':w==='spear'?'pierce':w==='fuda'?'fuda':'blade']=1}return t};
// 主の大技（12/20試作）: 節の主は10秒ごとに大技。守りでは防げず体力の35%。凍っていても溜まる。疾走中なら避けられる
const BIGT=10,BIGW=1.4,BIGD=.35,BIGR=240,BIGL=6;
function bigHit(){const p=P();g.bigN=(g.bigN||0)+1;p.hp=Math.max(0,p.hp-g.st.HP*BIGD);if(!SIM){g.shake=Math.max(g.shake,24);g.red=.6;g.flash=.4;sfx('brk');num(p.x,p.y-60,'-'+fe(g.st.HP*BIGD),'#ff5a6a',1.6)}if(p.hp<=0&&g.state==='play'){g.state='dead';g.over=1.2}}
// 節（12/20）: 表だけで作るステージ。ふだんの記録（クリア・最高レベル・秘宝・欠片）は変えない
const FUW=10,fuQ=(f,w)=>{const L=[];for(const[t,n]of(f.w[w-1]||[]))for(let i=0;i<n;i++)L.push(t);return L.sort(()=>R()-.5)},fuOpen=i=>{const f=FU[i];if(!f)return false;const L=FU.filter(x=>!!x.tr===!!f.tr),k=L.indexOf(f);return k===0||((S.fu||{})[L[k-1].id]||0)>0},fuStars=()=>FU.reduce((a,f)=>a+((S.fu||{})[f.id]||0),0),fuPr=f=>[...new Set(f.w.flat().map(([t])=>E[t].pr).filter(Boolean))];
function fuGo(i){const f=FU[i];if(!f||!fuOpen(i)){home();return}if(f.w.flat().some(([t])=>t>11))loadC2();start(f.a,1);g.fs=f;g.fi=i;g.rf=f.rf;g.lv=f.rel!=null?Math.max(1,(S.hi||1)+f.rel):f.lv;g.mul=f.m||(1+f.lv/25);g.tano=false;g.q=fuQ(f,1);g.fsN=g.t+FUW;if(f.tr){g.nn=1;g.st=calc();Object.assign(g.p,{hp:g.st.HP,guts:jv('guts',g.st.aw.guts)});if(!SIM)hud(true)}g.en=g.en.filter(e=>e.boss);if(!SIM)call('節 '+f.id,'#ffd85a',2,fuPr(f).map(k=>PR[k].n).join('・'))}
function fuWin(){const f=g.fs,n=1+(g.t<=60?1:0)+(g.p.hp>=g.st.HP*.5?1:0);S.fu=Object.assign({},S.fu);const was=S.fu[f.id]||0;if(!was)addGy(30,'節をはじめて越えた');S.fu[f.id]=Math.max(was,n);g.fst=n;save()}
function fuBoss(e){const L=[],n=3+(R()<.5?1:0);for(let i=0;i<n;i++)L.push(makeItem(g.lv,rollR(1)));if(!SIM)PD.put(L);L.forEach((x,i)=>g.later.push({t:.5+i*.16,f:()=>dropItem(e.x,e.y,x)}));for(let i=0;i<18;i++)g.later.push({t:.3+i*.03,f:()=>g.dr.push({g:Math.ceil(2+g.lv*.4),x:e.x,y:e.y,vx:rnd(-260,260),vy:rnd(-260,260),t:0})});fuWin();call('越えた','#ffd85a',2.2,'節 '+g.fs.id);save()}
function fuPop(){const o=pop(`<h2 class="ph">節</h2><p class="lead">敵の組み合わせが決まった戦い。敵の頭の上の字（性）に合う攻撃で斬る。いまは試し：新しい強さの決め方で戦う。主の大技（赤い輪）が出たら、輪の外へ</p><div class="fug">${FU.map((f,i)=>{if(!f.tr&&!window.__FUALL)return'';const op=fuOpen(i),sc=(S.fu||{})[f.id]||0;return`<button data-u="${i}" ${op?'':'disabled'}><b>${f.id}</b><small>${A[f.a].n}${f.b?'・主':''}</small><span>${fuPr(f).map(k=>`<i style="color:${PR[k].c}">${PR[k].n}</i>`).join('')}</span><em>${'★'.repeat(sc)}${'☆'.repeat(3-sc)}</em></button>`}).join('')}</div><details><summary>性の見方</summary>${Object.keys(PR).map(k=>`<p class="lead"><b style="color:${PR[k].c}">${PR[k].n}</b>　${PR[k].t}</p>`).join('')}<p class="lead">★1 越える　★2 60秒以内　★3 体力を半分以上残す</p></details>`);
  o.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{o.hidden=true;fuGo(+b.dataset.u)})}
// 期間限定の地（12/20）: 鉄の敵。鉄に効く神器（特攻）を着けていれば3倍、なければ10分の1。ふだんの記録（クリア・最高レベル・秘宝）は変えない
let EVC=0;const xpL=()=>g&&(g.ev||g.fs||g.om)?Math.min(g.lv,S.hi||g.lv):g.lv;
const evDate=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},evOn=()=>{const d=evDate();return !!EV.live&&d>=EV.from&&d<=EV.to},evDays=()=>Math.max(1,Math.ceil((new Date(EV.to+'T23:59:59')-Date.now())/864e5)),evSt=()=>{if(!S.ev||S.ev.id!==EV.id)S.ev={id:EV.id,p:0,w:0,best:-1};return S.ev},evLv=t=>Math.max(30,(S.hi||1)+EV.tiers[t].l);
const tokTag=j=>J[j]&&J[j].tok?`<p class="rlp" style="--c:#c9d3dd">特攻 <b>鉄</b>　鉄の敵に${EV.tokX}倍（特攻がないと${Math.round(1/EV.noX)}分の1）</p>`:'';
const MPU=3,PUL=()=>[...(evOn()?EV.jk.map(j=>[j,EV.pu]):[]),...(moHas()?[[moCur().j,MPU]]:[])],gPick=ks=>{const L=PUL();let r=R()*(ks.length+L.reduce((a,x)=>a+x[1],0));if(r<ks.length)return ks[r|0];r-=ks.length;for(const [j,w] of L){if(r<w)return j;r-=w}return pick(ks)};
function evGo(t){if(!evOn()){home();return}evSt();save();start(EV.a,1);g.ev=1;g.evt=t;g.lv=evLv(t);g.q=g.q.map(()=>pick(EV.e));g.en=g.en.filter(e=>e.boss);if(!SIM)call(EV.n+'・'+EV.tiers[t].n,'#c9d3dd',2.2,EV.t)}
function evWin(e){const st=evSt(),T=EV.tiers[g.evt];st.w++;st.best=Math.max(st.best,g.evt);st.p++;const L=[];let it=null;
  if(R()<T.r*(1+g.st.luck/300)||st.p>=EV.pity){st.p=0;it=makeItem(Math.max(S.lv,S.hi||0),4,{j:pick(EV.jk)})}
  const n=3+(R()<.5?1:0);for(let i=0;i<n;i++)L.push(makeItem(g.lv,rollR(1)));
  if(it){if(SIM)L.push(it);else{PD.pull({x:clamp(e.x,90,WW-90),y:clamp(e.y,160,WH-190),it,t:0,bi:e.bi,f:e.face});mood='quiet'}}if(!SIM)PD.put(L);
  if(g.pull)g.pull.L=L;else L.forEach((x,i)=>g.later.push({t:.5+i*.16,f:()=>dropItem(e.x,e.y,x)}));
  for(let i=0;i<18;i++)g.later.push({t:.3+i*.03,f:()=>g.dr.push({g:Math.ceil(2+g.lv*.4),x:e.x,y:e.y,vx:rnd(-260,260),vy:rnd(-260,260),t:0})});
  g.evJ=!!it;call('討伐','#c9d3dd',2.2,g.bn);if(g.call)g.call.wn=1;save()}
function evPop(){const st=evSt(),c=calc(),o=pop(`<h2 class="ph">期間限定　${EV.n}</h2><p class="lead">${EV.to.slice(5).replace('-','/')}まで（あと${evDays()}日）<br><b>${EV.t}</b></p>
  <div class="evj">${EV.jk.map(j=>`<button data-j="${j}"><img src="${iicon({j})}" alt=""><span><b>${J[j].n}</b>${S.jdex[j]?'持っている':'まだない'}</span></button>`).join('')}</div>
  <p class="lead">鉄に効く神器を着けていると、鉄の敵に${EV.tokX}倍。着けていないと${Math.round(1/EV.noX)}分の1しか効かない。いま：<b>${c.tok?'着けている':'着けていない'}</b></p>
  ${S.inv.some(i=>i.j&&J[i.j].tok)?'<button id="evr">鉄の砦むけに整える</button>':''}
  <div class="evtr">${EV.tiers.map((t,i)=>`<button data-t="${i}" class="evb${i}"><b>${t.n}</b><small>敵レベル${evLv(i)}<br>神器 ${Math.round(t.r*100)}%</small></button>`).join('')}</div>
  <p class="lead">勝って神器が出なくても、${EV.pity}回勝つと必ず出る（あと${EV.pity-st.p}回）。期間中は福引でも出やすい（ピックアップ）</p>`);
  o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{o.hidden=true;evGo(+b.dataset.t)});o.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{sfx('ui');jPop(b.dataset.j)});
  if($('#evr'))$('#evr').onclick=()=>{EVC=1;try{ready()}finally{EVC=0}save();sfx('forge');render();evPop()}}
function evJPop(j){const me=JI.own(j),d=J[j],n=S.inv.filter(i=>i.j===j).length;pop(`<div class="dh"><img src="${iicon(me)}" class="${S.jdex[j]?'':'dm'}" alt=""><div><small class="lead">${d.k==='w'?WT[d.wt].n:KIND[d.k]}　期間限定${n?`　${n}つ持っている`:''}</small>${jHd(me)}${tokTag(j)}</div></div>
  <p class="lead">${evOn()?`期間限定の地「${EV.n}」で手に入る（${EV.to.slice(5).replace('-','/')}まで）。期間中は福引でも出やすい`:`期間限定の地「${EV.n}」で手に入った神器。いまは手に入らない`}</p>${d.k==='w'?'<p class="lead">武器なので、着けると無銘を外すことになる。超神器にすれば、超神器の枠に着けられる</p>':''}`)}
function finish(win){if(g&&g.kei)return KEI.end();const r=g;if(r.te)return RB.end(r,win);if(r.kd)return KADO.end(r,win);if(r.dm)return DM.end();if(r.mcT!=null)r.maxCombo=r.mcT;/* 試し斬りの連斬は、記録に入れない */if(r.tcb){$('#bossbar').hidden=$('#coach').hidden=true;$('#toasts').innerHTML='';delete S.tro;save();r.tcb();return}if(r.tryo){S.eq=JSON.parse(r.tryo);delete S.tro;g=null;mood='home';$('#bossbar').hidden=$('#coach').hidden=true;$('#toasts').innerHTML='';save();home('eq');return}const DF=win&&!SIM&&r.area!==5&&r.area!==11&&!r.ev&&!r.fs&&!r.om;/* 先に討伐の画面。師匠の声と会得は、つぎのボタンを押してから（章の終わりの2体だけは、声が先） */if(DF&&!(S.heard||{})[r.area]&&S.vp!==r.area&&!(S.vpq||[]).includes(r.area)){if(S.vp==null)S.vp=r.area;else S.vpq=[...(S.vpq||[]),r.area];save()}if(win&&!SIM&&!DF&&!r.vo&&!r.ev&&!r.fs&&!r.om&&!(S.heard||{})[r.area]){r.vo=1;S.heard=Object.assign({},S.heard,{[r.area]:1});save();r.state='voice';voice(r.area,()=>finish(true));return}
  if(win&&!SIM&&!DF&&owed().length){r.state='voice';mood='quiet';$('#say').hidden=true;$('#bossbar').hidden=true;learnAll(()=>finish(true));return}
  if(win&&!SIM&&KADO.after(r,()=>finish(true))){r.state='voice';$('#say').hidden=true;$('#coach').hidden=true;$('#bossbar').hidden=true;return}
  if(r.rc0==null){r.bc0=S.bestCombo||0;r.rc0=Object.assign({},TG.rec(r.area,r.dg),{left:(r.rvW||(S.rvl||{})[rvK(r.area,r.dg)]||{}).left});if(win)TG.save(r);else TG.fd(r)}S.bestCombo=Math.max(S.bestCombo,r.maxCombo);mood='home';LOAN=null;$('#bossbar').hidden=true;$('#coach').hidden=true;$('#toasts').innerHTML='';PD.settle();g=null;const RV=rvOk(r)||r.rvt&&win?win?r.rvW!==undefined?r.rvW:rvWin(r):rvLose(r):null;if(win)OMQ=null;save();if(SIM){window.__res={km:{n:r.kmN||0,w:r.kmW||0,l:r.kmL||0,b:r.kmB,p:r.kmP},why:r.why,ik:r.ikN||0,hh:r.hhG,win,t:r.t,kills:r.kills,loot:r.loot,combo:r.maxCombo,hp:r.p.hp/r.st.HP,lv:r.lv,boss:r.boss?r.boss.hp/r.boss.max:1};return}
  if(!win&&RV){SR.lose(r);show('result');sfx('hurt');return}
  if(r.om){(r.om.mo?moEnd:omEnd)(r,win,RV);return}
  SR.page(r,win,RV)}
const wait=ms=>new Promise(f=>setTimeout(f,ms));
async function voice(a,cb){const v=$('#vo'),end=a===5||a===11;mood='quiet';$('#say').hidden=true;$('#coach').hidden=true;$('#bossbar').hidden=true;
  v.className='ov'+(end?' end':'');v.innerHTML=`<img src="${end?'art/m1.webp':iicon({j:B[a].j})}" alt=""><div id="vt"></div><button class="txt" id="vn" hidden>${a===11?'明日へ':end?'夜明けへ':'つづける'}</button>`;v.hidden=false;
  let sk=0;v.onclick=()=>{sk=1}; // 画面を押すと、残りの字が一度に出る（読む速さは、人それぞれ。終わりの場面の「間」は、そのまま）
  const say=async(w,t,c)=>{const p=document.createElement('p');p.className=c||'';p.innerHTML=`<small>${w}</small><span></span>`;$('#vt').append(p);sk=0;let n=0;for(const ch of t){n++;p.lastChild.textContent+=ch;tone(c?330:196,c?320:190,.05,.05,'triangle');await wait(end?85:60);if(sk){p.lastChild.textContent+=[...t].slice(n).join('');break}}};
  await wait(end?2000:400);await say(a>5?'師匠の記憶':'師匠の声',ST[a][1]);
  if(end){await wait(1400);await say('カイ',a===11?'……父ちゃん。':'……届いたよ、師匠。\nあの半歩。','k');await wait(1500);v.classList.add('dawn');if(AC)[262,330,392,523,659].forEach((f,i)=>tone(f,f,2.4,.1,'triangle',i*.18));await wait(600)}
  $('#vn').hidden=false;const t1=performance.now();const go=ms=>{if(v.hidden||performance.now()-t1<ms)return;/* 字を出しきった、その連打では閉じない */v.hidden=true;v.onclick=null;cb()};$('#vn').onclick=e=>{e.stopPropagation();go(300)};v.onclick=()=>go(end?1200:500)/* 読み終わったら、画面のどこを押しても進む（ほかの会話と同じ） */}
function home(t='home'){BX.out();$('#gate').hidden=true;OMQ=null;KQ=null;tab=t;show('menu');if(passDay())setTimeout(()=>pop(`<h2 class="ph">30日の福袋</h2><p class="pmr"><b>福玉 +50</b></p><p class="lead">のこり${Math.ceil((S.pass.u-Date.now())/864e5)}日</p>`),300);render();if(SIM||window.NOTOUR)return;if(KADO.late()||PD.show())return;if(stQ()||t==='home'&&OKU.q())stGo(()=>{render();t==='home'&&FKI.q()?FKI.soon():tipChk()});else if(c1n()>=6&&!muGot(S))forge();else if(ch2()&&!S.c2)tale();else if(nJ1()>=J1.length&&!S.l18)lordEv(2);else if(nJ()>=JK.length&&!S.l24)lordEv(0);else if([6,7,8,9,10,11].every(a=>(S.clear[a]||0)>=5)&&!S.lord)lordEv(1);else if(t==='home'&&FKI.q())FKI.soon();else if(gOn()&&!S.gin&&(t==='ga'||c1n()>5&&!S.rv&&!(S.c2&&!S.clear[6])))gOpen();/* 福引の案内は、リベンジの途中・門をくぐった直後には出さない */else tipChk()}
const TM2=()=>false,tipChk=()=>{if((S.clear[11]||0)>=1&&!S.hhI){S.hhI=1;save();const o=pop(`<div class="gop"><img src="art/z11.webp" alt=""><h2 class="ph">主の秘宝</h2><p>${HH.some((_,i)=>hhN(i))?'秘宝の落ちる確率が、見えるようになった。':'主たちは、まだ何かを隠し持っている。'}</p><p class="lead">危険度を上げて主を倒すと、ごくまれに「主の秘宝」を落とす。いまの確率は、「狩場」で見える。レベルを下げて挑むほど、出やすくなる。</p></div>`);return}if(S.clear[0]&&!S.tq1&&gainReady()){S.tq1=1;S.tq2=1;save();if(!Object.values(S.eq).some(v=>S.inv.some(i=>i.id===v&&i.j)))eqTip()/* 神器をもう自分で着けた人には、着替え方の案内を出さない */}};
// はじめて地を越えたとき: 拾った装備に着替える案内
function shinPop(){const s=calc(),k=Math.round(Math.min(2,s.gm)*100),n=nStep(),o=pop(`<h2 class="ph">神格について</h2><p class="lead"><u>神の庭では、装備の</u><u>「神格」が高いほど、</u><u>神への傷が深くなる。</u></p><p class="pmr">神格 <b>${s.shin%1?s.shin.toFixed(1):s.shin}</b>　神への傷 <b>${k}%</b></p><p class="lead">${k<100?`神格 <b>${shN()}</b> で 100%。<u>足りなくても、</u><u><b>隙に斬りこめば</b>戦える。</u>`:'じゅうぶんに、届いている。'}</p><ul class="pml"><li>神器を着ける<b>+1</b></li><li>同じ神器を重ねて、覚醒する<b>+0.25</b></li><li>第二章で拾う「天」の装備<b>+1.5</b></li>${hhOpen()?'<li>主の秘宝<b>+2</b></li>':''}<li>超神器<b>+3</b></li></ul><div class="row"><button class="pri" id="sh2">装備を見る</button></div>`);$('#sh2').onclick=()=>{o.hidden=true;home('eq')}}
function nStep(){const aw=awKinds();if(aw.length)return{t:`同じ神器を重ねて覚醒させよう。覚醒するたび神格が上がる`,b:'装備へ',f:()=>home('eq')};
  if(S.inv.filter(i=>i.t).length<6)return{t:'第二章の雑魚が落とす「天」の装備は神格1.5。拾い集めて着替えよう',b:'もう一度',f:null};
  for(let a=0;a<6;a++)if(!S.jdex[B[a].j])return{t:`第一章「${A[a].n}」の主から、神器「${J[B[a].j].n}」を狙おう`,b:`${A[a].n}へ　${dn(goDg(a))}`,f:()=>{goTo(a);save();home()}};
  if((S.gy||0)>=GC1)return{t:'福引で超神器を狙おう。超神器は神格3',b:'福引へ',f:()=>home('ga')};
  return{t:'第一章で神器を集めて重ねよう。神器は重ねるほど神格が上がる',b:`${A[0].n}へ　${dn(goDg(0))}`,f:()=>{goTo(0);save();home()}}}
// 着替えの手本（1回きり）。何が替わるかの窓を、そのまま1枚だけ見せる（前は、説明の窓 → 替わる物の窓 の2枚）。強くなる装備が無い時は、出さない
function eqTip(cb){const P=MQ.plan(0);if(!MQ.ok(P))return false;const o=MQ.sheet(P,cb||(()=>render()),'着替える','装備を着替えよう');$('#mq0').textContent='あとで';o.querySelector('.lead:not(.cpw0)').innerHTML='出陣の画面の「装備」で、いつでも着替えられる';return true}
function hhFill(){if(!S.hh)return;const H=S.hqs=S.hqs||[null,null];const own=HH.map((_,i)=>i).filter(i=>hhN(i)>0&&!H.includes(i)).sort((a,b)=>hhN(b)-hhN(a));for(let z=0;z<2;z++)if(H[z]==null&&own.length)H[z]=own.shift()}
function best(){hhFill();let ch=0;for(const[s]of SLOTS){if(MQ.hold(s))continue;/* 自分で選んだ神器は、そのまま（erabi.js） */for(const it of S.inv.filter(i=>fits(i,s)&&!(isEq(i)&&S.eq[s]!==i.id))){if(s==='w'&&!it.j&&S.keepW&&eqItem('w')&&it.wt!==eqItem('w').wt)continue;if(powerWith(it,s)>calc().power){for(const k in S.eq)if(S.eq[k]===it.id)delete S.eq[k];S.eq[s]=it.id;ch++}}}ch+=bestX();save();return ch}
// 超神器を専用の枠へ移し、空いた枠を次の一品でうめたほうが強いなら、そうする
function bestX(){const X=S.inv.filter(i=>i.aw>3);if(!X.length||MQ.hold('x'))return 0;let p0=calc().power,b=null;for(const it of X){if(S.eq.x===it.id)continue;const e={...S.eq},s=Object.keys(e).find(k=>e[k]===it.id);if(s)delete e[s];e.x=it.id;if(s){let m=calc(e).power,q=0;for(const o of S.inv)if(fits(o,s)&&!Object.values(e).includes(o.id)){const v=calc({...e,[s]:o.id}).power;if(v>m){m=v;q=o.id}}if(q)e[s]=q}const v=calc(e).power;if(v>p0){p0=v;b=e}}if(b){S.eq=b;return 1}return 0}
const GD={
home:[['#go','押すと、すぐ戦いが始まる'],['#tg','この地で狙える神器。押すと、くわしく'],['#nav [data-t=map]','行く地と、危険度をえらぶ'],['#nav [data-t=eq]','着替えて、強くなる'],['#nav [data-t=ke]','力をそろえて、うでだめし']],
eq:[['.doll','枠を押すと、持ち物が下に出る'],['.chips','神器ふたつで合体技'],['.inv','押すと、強化や着替え']],
tal:[['.trees','印を選ぶ。下ほど強い'],['.tdt','ここで覚える。やり直しは無料']],
dex:[['.dgj','ほしい神器を押す'],['#fq','主の神器は、欠片でも手に入る']],
ga:[['.gyb2','福玉と宝を、とりかえる。1日1回は無料'],['#gr','何がどれくらい出るか']]};
const HINT={eq:'枠を押すと、着替えられる',dex:'神器を押すと、落とす敵がわかる'};
function tour(k){const L=GD[k];let i=0;const o=$('#gd');o.hidden=false;const go=()=>{const el=$('#pg '+L[i][0])||$(L[i][0]);if(!el){if(++i>=L.length)return end();return go()}
  const a=$('#app').getBoundingClientRect(),b=el.getBoundingClientRect(),t=Math.max(4,b.top-a.top-6),bt=Math.min(a.height-4,b.bottom-a.top+6),up=t>a.height-bt;
  o.innerHTML=`<div class="hole" style="left:${Math.max(4,b.left-a.left-6)}px;top:${t}px;width:${Math.min(a.width-8,b.width+12)}px;height:${bt-t}px"></div><div class="gt" style="${up?`bottom:${Math.min(a.height-t+14,a.height-110)}px`:`top:${Math.min(bt+14,a.height-110)}px`}"><h3>${L[i][1]}</h3><small>${i+1} / ${L.length}　画面を押すと進む</small></div>`;
  o.onclick=()=>{sfx('ui');if(++i>=L.length)end();else go()}};const end=()=>{o.hidden=true;o.innerHTML='';S.gd=Object.assign({},S.gd,{[k]:1});save();$('#pg').scrollTop=0};go()}
const kmTag=(a,d,v)=>{return KR.feel(a,d,v)};
// つぎに進む先: 危険度の低いほうから、まだ倒していない最初の地
const nextStep=c=>{let b=null;for(let a=0;a<A.length;a++){if(!unlocked(a)||c!=null&&(a<6)!==(c<6))continue;const d=(S.clear[a]||0)+1,v=a<6?(d<6?d*100+a:1e7+d*100+a):1e4+d*100+a;if(!b||v<b.v)b={a,d,v}}return b};
// 欠片
const frg=(j,nb)=>{const n=S.frag[j]||0,f=Math.min(FRAG,n),l=FRAG-f;return`<div class="fgb ${l?'':'full'}"><div class="fgi ${S.jdex[j]?'':'un'}"><img src="${iicon({j})}" alt=""><img src="${iicon({j})}" alt="" style="clip-path:inset(${100-f/FRAG*100}% 0 0 0)"></div><div><p>欠片 <b>${n}</b> / ${FRAG}</p><div class="fgc">${Array.from({length:FRAG},(_,i)=>`<i class="${i<f?'on':''}"></i>`).join('')}</div>${l?`<small>あと<b>${l}個</b>で、よみがえる</small>`:nb?'<small><b>欠片が、そろった</b></small>':`<button class="pri" data-ex="${j}">よみがえらせる</button>`}</div></div>`};
const exB=(o,cb)=>o.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{const q=frJ(b.dataset.ex);if(!q)return;cb();q.it.rb=1;jingi(q.it,cb)});
/* 神器の詳細の「進みぐあい」：道は2つ。欠片がそろって、よみがえる／倒して、そのまま手に入る。まぎれないように、1行ずつ分けて書く
   倒す方の数は、画面のほかの所（もう一度狩る・負けた画面）と同じ数え方（KR.need。狙っている時だけ、狩り1回で欠片5つぶん進む）と、出ない時の上限（PITYB・PITY）の、早い方 */
const prS=(j,w)=>{if(w.mo)return'';const own=hvJ(j),left=Math.max(1,(w.boss||w.any?PITYB:PITY)-(S.pity[w.id]||0));if(!w.any&&!own&&(YK.of(j)||KR.tok(j)||w.boss&&rvDrop(j,w.a)))return`<b>1回で必ず</b>${YK.of(j)?`<small>${B[YK.of(j).a].n}への約束</small>`:''}`;if(own||w.any)return`<b>あと${left}体で必ず</b>`;const n=Math.min(KR.need(j),left);return`${S.aim===j?'':'<small>狙うと</small>'}<b>${n===1?'1回で必ず':`あと${n}回で必ず`}</b>`},
 prg=(j,w)=>`${w.boss?frg(j,!w.mo):''}${(t=>t?`<p class="prs"><span>倒して、そのまま手に入る</span><em>${t}</em></p>`:'')(prS(j,w))}`,
 // 補足：出る見込みと、福玉・交換札での交換。ふだんは、たたんでおく
 sub=(p,b)=>p||b?`<details class="dnx"><summary>補足<small>${[p&&'出る見込み',b&&'福玉での交換'].filter(Boolean).join('・')}</small></summary>${p}${b}</details>`:'';
function fragPop(){const b=B[0];pop(`<h2 class="ph">欠片とは</h2><p class="now" style="margin-top:4px!important">獣の腹の中で砕けた、神器の刃</p><div class="f3"><div><img src="art/b0.webp" alt=""><b>主を倒す</b><small>毎回1個<br>押し勝つと +1</small></div><i>→</i><div><img src="${iicon({j:b.j})}" class="cr ${S.jdex[b.j]?'':'dm'}" alt=""><b>${FRAG}個ためる</b><small>主ごとに別々</small></div><i>→</i><div class="g"><img src="${iicon({j:b.j})}" class="${S.jdex[b.j]?'':'dm'}" alt=""><b>よみがえる</b><small>必ず手に入る</small></div></div><p class="lead">大きな獣は噛み砕くので、欠片になる。小さな獣は丸呑みなので、無傷のまま落ちる</p><div class="f6">${B.map((b,i)=>i>5&&!ch2()?'':`<button data-j="${b.j}"><img src="art/b${i}.webp" class="${unlocked(i)?'':'q'}" alt=""><b>${S.frag[b.j]||0}<small>/${FRAG}</small></b></button>`).join('')}</div>`).querySelectorAll('[data-j]').forEach(e=>e.onclick=()=>{sfx('ui');jPop(e.dataset.j)})}
const unlocked=i=>i===0||(i===6?ch2():(S.clear[i-1]||0)>=1);
const pct=x=>x>=.1?(x*100).toFixed(0)+'%':(x*100).toFixed(x<.01?2:1)+'%';
function render(){const st=calc();SD.nav();
  document.querySelectorAll('#menu>.hint').forEach(e=>e.remove());({home:rHome,eq:rEq,tal:rTal,dex:rDex,ga:rGa})[tab](st);
  if(HINT[tab]&&!(S.hn||{})[tab]){S.hn=Object.assign({},S.hn,{[tab]:1});save();const d=document.createElement('div');d.className='hint';d.textContent=HINT[tab];$('#menu').append(d);if(tab==='eq'&&$('.doll')){/* 装備の画面では、枠のまん中（カイの絵の上）に出す。下のボタンをかくさない */const a=$('.doll').getBoundingClientRect(),b=$('#menu').getBoundingClientRect();d.classList.add('wak');d.style.top=a.top-b.top+a.height*.56+'px'}setTimeout(()=>d.remove(),3800)}}
const GA=[['ATK','攻撃力',s=>fe(s.ATK)],['HP','体力',s=>fe(s.HP)],['def','防御',s=>fd(s.def)],['crit','会心率',s=>Math.round(s.crit)+'%'],['cd','会心ダメージ',s=>Math.round(150+s.cd)+'%'],['AS','攻撃速度',s=>Math.round(s.AS*100)+'%'],['dash','疾走威力',s=>Math.round(100+s.dash)+'%'],['brk','崩し力',s=>Math.round(100+s.brk)+'%'],['boss','ボス特攻',s=>'+'+Math.round(s.boss)+'%'],['el','属性威力',s=>'+'+Math.round(s.el)+'%'],['ult','奥義のたまり',s=>'+'+Math.round(s.ult)+'%'],['luck','運',s=>Math.round(s.luck)]];
const afl=([k,v])=>`<li>${AF[k].n} <b>+${v}${AF[k].u}</b></li>`;
const tenFood=it=>S.inv.filter(x=>x!==it&&x.t&&!x.j&&x.k===it.k&&!isEq(x)&&!x.lock);
function detail(it,slot){if(!it)return;slot=slot&&fits(it,slot)?slot:isEq(it)?Object.keys(S.eq).find(k=>S.eq[k]===it.id):bestSlot(it);const on=isEq(it),cur=eqItem(slot),K0=kpS(),K1=on?K0:kpPut(it,slot),df=K1.v/K0.v-1,m=mainStat(it),mx=1e9,uc=upCost(it);const ml=x=>Object.entries(mainStat(x)).map(([k,v])=>`<li>${{atk0:'攻撃',hp0:'体力',def:'防御',ms:'移動速度'}[k]} <b>+${k==='ms'?v+'%':k==='def'?fd(v):fe(v)}</b></li>`).join('');
  $('#dt').innerHTML=`<div class="sheet r${it.r} ${it.aw>3?'sj':it.t?'ten':''}"><button class="x" aria-label="閉じる">閉じる</button><div class="hd"><img src="${iicon(it)}" alt=""><div><small>${it.aw>3?'超神器':it.t?'天の装備':RAR[it.r].n}　${it.k==='w'?WT[it.wt].n:KIND[it.k]}　レベル${ilv(it)}${it.el?`　<b style="color:${EL[it.el].c}">${EL[it.el].n}</b>`:''}</small><h2>${iname(it)}${it.up?' +'+it.up:''}</h2>${it.k==='w'&&it.el&&it.el===weakOf(...tgt())?`<p class="good">${jw('いまの相手の弱点　威力 1.5倍')}</p>`:''}${on?'<p>装備中</p>':`<p class="kpt ${df>.004?'good':df<-.004?'bad':''}">${kpT(K0,K1)||'強さは変わらない'}</p>`}</div></div>
  ${it.j?`<p class="pw ${it.aw>3?'spw':''}">${jw(JI.d(it))}</p>${EKI[it.j]?`<p class="ekj"><i>${EKI[it.j].r}</i>${jw(EKI[it.j].t)}</p>${EKI[it.j].m?`<p class="ekz"><i>主には</i>${jw(EKI[it.j].m)}</p>`:''}${(()=>{const L=CB.filter(c=>c.u&&(J[it.j].pw===c.a||J[it.j].pw===c.b)).map(c=>({c,o:JP(J[it.j].pw===c.a?c.b:c.a)})).filter(x=>S.jdex[x.o]);return L.map(x=>`<p class="ekm"><img src="${iicon(JI.own(x.o))}" alt=""><span>と組むと「<b>${x.c.n}</b>」<br>${jw(x.c.u)}</span></p>`).join('')})()}`:''}${tokTag(it.j)}${it.j==='mumei'?`<p class="aw mub2">束ねた超神器 <b>${muB()}</b>　攻撃力 <b>×${(1+.25*muB()).toFixed(2)}</b><br><small>超神器を手に入れ、重ねるたびに +25%。無銘は、すべての神器の力を束ねる</small></p><p class="aw">覚醒 <b>${'◆'.repeat(it.aw||0)}${'◇'.repeat(4-(it.aw||0))}</b>　技が${1+(it.aw||0)}つ出る。${it.aw<4?`疾走4回ごとに「刹那」、時が${[1.5,2,2.5,3][it.aw||0]}秒止まる。攻撃力 ${[1,1.25,1.5,1.8][it.aw||0]}倍。第二章の主をあと${muNext()}柱倒すと、次の覚醒`:'真の姿。攻撃力 2.5倍。疾走4回ごとに「天地一閃」。時を止め、目にも止まらぬ速さで敵を斬り尽くす'}</p>`:it.aw>3?`<p class="aw">重ね <b>${'◆'.repeat(it.px||0)}${'◇'.repeat(SPN-(it.px||0))}</b>　${[`同じ神器5つ（超神器なら1つ）で<b>二重</b>。装備しなくても技が宿る`,`三重で、宿る技も超神器の強さに`][it.sp||0]||`つぎは${spn(it.sp+1)}。重ねるほど強くなる`}</p>`:`<p class="aw">覚醒 <b>${'◆'.repeat(it.aw||0)}${'◇'.repeat(4-(it.aw||0))}</b>　${it.aw?JI.pw(it)?`力 ${JI.pw(it)}倍`:'':'4つ光ると、超神器'}</p>`}${(()=>{const n=(it.aw||0)+1;if(it.j==='mumei')return'';if(canAw(it)&&supOf(it.j))return`<button id="d5" class="awg spg"><span><img src="${iicon(supOf(it.j))}" alt=""></span><b>${SJ[it.j][0]}に、重ねる<small>同じ神器を、ぜんぶ注ぎこむ</small></b></button>`;return n>4?'':canAw(it)?`<button id="d5" class="awg"><span><img src="${iicon(it)}" alt=""><i>＋</i><img src="${iicon(it)}" alt=""></span><b>覚醒する<small>${jw(awTx(it,n))}</small></b></button>`:`<p class="akn2">同じ神器がもう1つあると、覚醒できる　<b>あと${5-n}回で超神器</b></p>`;})()}`:''}${it.j?CB.filter(c=>!c.u&&(ch2()||!EKI[it.j])&&(c.a===J[it.j].pw||c.b===J[it.j].pw)).map(c=>{const o=JP(c.a===J[it.j].pw?c.b:c.a);return`<p class="cl">合体：${S.jdex[o]?JI.fn(JI.own(o)):'まだ見ぬ神器'} → <b>${(S.cb||{})[c.k]?c.n:'？？？'}</b></p>`}).join(''):''}${it.k==='w'?`<p class="tip">${jw(WT[it.wt].tip)}</p>`:''}
  <div class="cmp"><ul>${ml(it)}${it.af.map(afl).join('')}</ul>${!on&&cur?`<ul class="c"><li>いま：${iname(cur)}</li>${ml(cur)}${cur.af.map(afl).join('')}</ul>`:''}</div>
  ${on?`<button id="d7" class="mqt ${MQ.has(it)?'on':''}" aria-pressed="${MQ.has(it)}"><i></i><span>${MQ.has(it)?'この品を、使い続ける':'おまかせ'}<small>${MQ.has(it)?'自動の着替えでは、外れない':'強い品があれば、自動で替わる'}</small></span></button>`:''}<div class="row"><button ${on?'':'class="pri"'} id="d1">${on?'外す':'装備する'}</button><button id="d2" ${it.up<mx&&S.steel>=uc?on?'class="pri"':'':'disabled'}>強化（鋼 ${fmt(uc)}）</button></div>
  ${it.t&&!it.j?(()=>{const n=tenFood(it).length;return`<div class="row"><button id="d6" class="tenf" ${n?'':'disabled'}>天を重ねて強化 +1<small>${n?`同じ部位の天 ${n}個から、いちばん弱いものを使う`:'同じ部位の天を拾うと、重ねられる'}</small></button></div>`})():''}<div class="row"><button id="d3">${it.lock?'鍵を外す':'売らない鍵'}</button><button id="d4" ${on||it.lock||it.j==='mumei'?'disabled':''}>${it.j==='mumei'?'手ばなせない':it.j?`福玉${gyOf(it)}個にかえる`:`売る（鋼 +${fmt(salv(it))}）`}</button></div></div>`;$('#dt').hidden=false;
  const c=()=>{$('#dt').hidden=true;if(scr==='menu'){const y=$('#pg').scrollTop;render();$('#pg').scrollTop=y}};$('#dt .x').onclick=c;$('#dt').onclick=e=>{if(e.target.id==='dt')c()};
  $('#d1').onclick=()=>{if(on){for(const k in S.eq)if(S.eq[k]===it.id)delete S.eq[k];MQ.fix();save()}else{const[a,d]=tgt(),P=Object.assign(MQ.one(it,slot,a,d),{keep:1});/* 神器と、固定か合体技が消える時は、比べる窓で見せてから */if(it.j||P.held.length||P.lost.length){sfx('ui');return MQ.cmp(it,a,d,c,slot,{l:'替える物',no:()=>detail(it,slot)})}if(!MQ.go(P))return detail(it,slot)}sfx('forge');c()};if($('#d7'))$('#d7').onclick=()=>{MQ.has(it)?MQ.del(it):MQ.add(it);save();sfx('ui');detail(it,slot)};
  $('#d2').onclick=()=>{S.steel-=uc;it.up++;save();sfx('forge');detail(it,slot)};$('#d3').onclick=()=>{it.lock=!it.lock;save();detail(it,slot)};
  if($('#d5'))$('#d5').onclick=()=>awaken(it);if($('#d6'))$('#d6').onclick=()=>{const f=tenFood(it).sort((a,b)=>(a.up||0)-(b.up||0)||a.lv-b.lv)[0];if(!f)return;S.inv.splice(S.inv.indexOf(f),1);it.up=(it.up||0)+1;save();sfx('forge');detail(it,slot)};
  $('#d4').onclick=()=>{const b=$('#d4');if(it.r>=3&&!b.dataset.s){b.dataset.s=1;b.textContent=it.j?'本当に手ばなす':'本当に売る';return}if(it.j)addGy(gyOf(it),'神器をかえた');else S.steel+=salv(it);S.inv.splice(S.inv.indexOf(it),1);MQ.fix();sfx('forge');save();c()}}
/* ===== 覚醒の儀 ===== */
const awTx=(it,n)=>n===4?`「${SJ[it.j][0]}」　${JI.d({j:it.j,aw:4})}`:n===1&&AW[it.j]?`${AW[it.j]}。力は${AWM[1]}倍`:({dash2:`疾走の威力 +${130*AWM[n]}%`,gold:`運 +${80*AWM[n]}`,guts:`倒れる一撃を${jv('guts',n)}回耐える`,shura:`傷を負った時の力が、最大 +${150*AWM[n]}%`,haya:`倒すほど強くなる力が、最大 +${60+15*n}%`})[J[it.j].pw]||`神器の力が${AWM[n]}倍になる`;
function awaken(it){if(!canAw(it))return;if(supOf(it.j))return kasane(it.j);const L=S.inv.filter(x=>x.j===it.j).sort((a,b)=>isEq(b)-isEq(a)||(b.aw||0)-(a.aw||0)),k=isEq(it)?it:L[0],o0=S.inv.filter(x=>x!==k&&x.j===k.j).sort((a,b)=>isEq(a)-isEq(b)||(a.aw||0)-(b.aw||0)||(a.up||0)-(b.up||0))[0],n=Math.min(4,Math.max(k.aw||0,o0.aw||0)+1),on=isEq(k),p0=on?kpS():kpPut(k,bestSlot(k)),c=EL[k.el||0].g||'#ffd85a',o=$('#pro');
  $('#dt').hidden=true;o.onclick=null;o.className='ov awk';o.style.setProperty('--c',c);const pip=m=>[0,1,2,3].map(i=>`<i class="${i<m?'on':''}"></i>`).join('');
  o.innerHTML=`<div class="rays"></div><div class="ak"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92"/><circle id="akr" cx="100" cy="100" r="92" pathLength="100" stroke-dasharray="0 100"/></svg><div class="o2"><img src="${iicon(k)}" alt=""></div><img class="o1" src="${iicon(k)}" alt="${J[k.j].n}"></div><div class="akp">${pip(k.aw||0)}</div><div class="akt"><h2>${J[k.j].n}</h2><p>${n===4?'神器を、超える':'もうひとつの神器を、注ぎこむ'}</p><b>画面を、押しつづける</b></div><button class="txt" id="akx">やめる</button>`;o.hidden=false;mood='quiet';
  let h=0,dn=false,done=false,l=performance.now(),tk=0;const core=o.querySelector('.ak');
  const loop=t=>{if(done||o.hidden||!core.isConnected)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-l)/1000);l=t;h=clamp(h+(dn?dt/1.25:-dt*.9),0,1);$('#akr').setAttribute('stroke-dasharray',`${h*100} 100`);o.style.setProperty('--h',h);const q=h*h*9;core.style.transform=`translate(${rnd(-q,q)}px,${rnd(-q,q)}px) scale(${1+h*.12})`;if(dn&&(tk-=dt)<=0){tk=.11-h*.05;tone(150+h*620,170+h*700,.1,.07+h*.07,'triangle');if(h>.5)noise(.05,h*.25,900+h*2500,500)}if(h>=1){done=true;burst()}};requestAnimationFrame(loop);
  o.onpointerdown=e=>{if(e.target.id==='akx')return;dn=true;audio();try{o.setPointerCapture(e.pointerId)}catch(_){}};o.onpointerup=o.onpointercancel=()=>dn=false;o.onpointermove=null;
  const off=()=>{o.hidden=true;o.onpointerdown=o.onpointerup=o.onpointercancel=null;mood='home'};$('#akx').onclick=()=>{done=true;off();render()};
  const burst=()=>{o.onpointerdown=o.onpointerup=o.onpointercancel=null;for(const q in S.eq)if(S.eq[q]===o0.id)delete S.eq[q];if(o0.lock)k.lock=true;MQ.sub(o0,k);k.aw=n;if(n===4)gotS(k.j);k.up=Math.max(k.up||0,o0.up||0);S.inv.splice(S.inv.indexOf(o0),1);save();const p1=on?kpS():kpPut(k,bestSlot(k));sfx('awaken');sfx('boom');if(n===4)setTimeout(()=>{sfx('ult');sfx('brk')},420);
    core.style.transform='';o.classList.add('bst','n'+n);o.insertAdjacentHTML('beforeend',`<div class="akf"></div>${Array.from({length:26},(_,i)=>`<u style="--a:${i/26*360+rnd(-6,6)}deg;--l:${rnd(150,400)|0}px;--t:${rnd(.5,1.1).toFixed(2)}s"></u>`).join('')}<strong class="akk">${n===4?'超神器':n===3?'真・覚醒':'覚醒'}</strong>`);
    if(n===4)o.querySelectorAll('.ak img').forEach(i=>i.src=iicon(k));$('#pro .akp').innerHTML=pip(n);$('#pro .akt').innerHTML=`<h2>${jn(k)}</h2><p class="ef">${jw(n===4?JI.d(k):awTx(k,n))}</p>${n===4?'<p class="nsl">専用の枠に、もうひとつ装備できる</p>':''}${kp(p1.v)!==kp(p0.v)?`<p class="pwn">押す力 <small>${kp(p0.v)}</small> <b id="akn">${kp(p0.v)}</b></p>`:''}`;$('#akx').remove();
    setTimeout(()=>{if(o.hidden)return;sfx('jingi');const t0=performance.now(),cu=()=>{const e=$('#akn');if(!e)return;const q=Math.min(1,(performance.now()-t0)/900),v=p0.v+(p1.v-p0.v)*(1-(1-q)**3);e.textContent=kp(v);if(q<1)requestAnimationFrame(cu);else{e.classList.add('dn');sfx('lv')}};cu()},1150);
    setTimeout(()=>{if(o.hidden)return;o.insertAdjacentHTML('beforeend','<div class="row akb2"><button class="pri" id="akg">試し斬り</button><button id="akc">もどる</button></div>');$('#akg').onclick=()=>{off();tryOut(k)};$('#akc').onclick=()=>{off();render()}},2300)}}
// 重なっている神器を、ぜんぶ一度に注ぐ
const awKinds=()=>[...new Set(S.inv.filter(canAw).map(i=>i.j))];
/* 重ねて消える品 o を着けていた枠：重ねた先 k を、まだどこにも着けていなければ、そのまま k を入れる。もう別の枠に着けているなら、
   「k はそのまま、空いた枠を手持ちのいちばん良い品でうめる」と「k をこの枠へ移して、k のいた枠をうめる」の、強い方にする（前は空いたままで、素手で出陣できた） */
let EQH=[];const eqIn=(o,k)=>{for(const q in S.eq)if(S.eq[q]===o.id){if(isEq(k)){delete S.eq[q];EQH.push([q,k])}else S.eq[q]=k.id}};
function eqBest(q){let b=null,v=calc().power;for(const i of S.inv)if(fits(i,q)&&!isEq(i)){const p=powerWith(i,q);if(p>v){v=p;b=i}}if(b)S.eq[q]=b.id;return calc().power}
function eqFill(){for(const [q,k] of EQH.splice(0)){if(S.eq[q])continue;const r=Object.keys(S.eq).find(x=>S.eq[x]===k.id),e0=Object.assign({},S.eq),a=eqBest(q),eA=S.eq;if(r&&fits(k,q)){S.eq=Object.assign({},e0,{[q]:k.id});delete S.eq[r];if(eqBest(r)<=a)S.eq=eA}}MQ.fix()}
function awMerge(j){const L=()=>S.inv.filter(x=>x.j===j),top=()=>supOf(j)||L().sort((a,b)=>isEq(b)-isEq(a)||(b.aw||0)-(a.aw||0))[0],b=top(),r={j,a0:b.aw||0,s0:b.sp||0};
  const eat=(k,o)=>{eqIn(o,k);if(o.lock)k.lock=true;MQ.sub(o,k);k.up=Math.max(k.up||0,o.up||0);S.inv.splice(S.inv.indexOf(o),1)};
  while(L().length>1){const s=supOf(j);if(s){let pt=s.px||0;for(const o of L())if(o!==s){pt+=spPts(o);eat(s,o)}s.sp=(s.sp||0)+(pt/SPN|0);s.px=pt%SPN;if(!s.sp)delete s.sp}
    else{const k=top(),o=L().filter(x=>x!==k).sort((a,b)=>(a.aw||0)-(b.aw||0)||isEq(a)-isEq(b)||(a.up||0)-(b.up||0))[0];k.aw=Math.min(4,Math.max(k.aw||0,o.aw||0)+1);eat(k,o);if(k.aw===4)gotS(j)}}
  const k=top();eqFill();return Object.assign(r,{k,a1:k.aw||0,s1:k.sp||0,px:k.px||0})}
function awAll(){const ks=awKinds();if(!ks.length)return;const p0=kpS(),L=ks.map(awMerge).sort((a,b)=>(b.a1>3&&b.a0<4)-(a.a1>3&&a.a0<4)||b.s1-a.s1||b.a1-a.a1);save();const p1=kpS(),nw=L.filter(x=>x.a1>3&&x.a0<4),o=$('#pro');$('#dt').hidden=true;o.onclick=o.onpointerdown=o.onpointerup=o.onpointercancel=o.onpointermove=null;mood='quiet';
  const lb=x=>x.a1>3?x.a0<4?`超神器${x.s1?'・'+spn(x.s1):''}`:x.s1>x.s0?spn(x.s1):`あと${SPN-x.px}で${spn(x.s1+1)}`:['','覚醒','覚醒・二','真・覚醒'][x.a1],big=x=>x.a1>3&&(x.a0<4||x.s1>x.s0);
  o.className='ov awa';o.innerHTML=`<div class="kbg"></div><canvas id="gcv"></canvas><h2>まとめて覚醒</h2><div class="awl ${L.length>9?'aws':''}">${L.map((x,i)=>`<div class="${big(x)?'awbg':''}" data-n="${i}"><img src="${iicon(x.k)}" alt=""><b>${JI.nm({j:x.j,aw:x.a1})}</b><em>${lb(x)}</em></div>`).join('')}</div><div class="awf"></div>`;o.hidden=false;
  const F=gfx($('#gcv')),C=o.getBoundingClientRect(),E=[...o.querySelectorAll('.awl>div')],me=o.firstChild,ok=()=>!o.hidden&&me.isConnected;let fast=false,fin=false;sfx('ult');
  const pop1=i=>{const e=E[i];if(!e||e.classList.contains('awd'))return;e.classList.add('awd');const b=e.getBoundingClientRect(),X=b.left-C.left+b.width/2,Y=b.top-C.top+b.height*.36,B=big(L[i]);sfx(B?'awaken':'lv');if(B){sfx('brk');F.shake(16)}F.burst(X,Y,B?60:18,B?['#9ff6ff','#fff','#ff9ad8']:['#ffd85a','#fff'],B?620:330);F.ring(X,Y,B?'#9ff6ff':'#ffd85a',B?220:110)};
  const end=()=>{if(fin||!ok())return;fin=true;E.forEach((_,i)=>pop1(i));$('#pro .awf').innerHTML=`${kp(p0.v)!==kp(p1.v)?`<p>押す力 <small>${kp(p0.v)}</small> <i>→</i> <b>${kp(p1.v)}</b></p>`:''}<div class="row">${nw.length?'<button class="pri" id="kg">試し斬り</button>':''}<button id="kc">もどる</button></div>`;sfx('jingi');const off=()=>{o.hidden=true;o.onclick=null;F.stop();mood='home'};if($('#kg'))$('#kg').onclick=e=>{e.stopPropagation();off();tryOut(nw[0].k)};$('#kc').onclick=e=>{e.stopPropagation();off();render()}};
  o.onclick=()=>{fast=true};(async()=>{await wait(350);for(let i=E.length;i--;){if(!ok())return;if(fast)break;pop1(i);await wait(big(L[i])?430:150)}await wait(fast?0:350);end()})()}
function tryOut(it,cb){if(!cb){/* 持っている実物で、試し斬り（記録は変わらない） */const s=bestSlot(it);DM.own(it,isEq(it)?{eqB:{...S.eq},talB:S.tal,a:S.area,d:S.dg}:MQ.one(it,s),()=>home('eq'));return}const eq=JSON.stringify(S.eq);if(!isEq(it)){S.tro=eq;equip(it)}start(S.area,clamp(S.dg,1,Math.max(1,S.clear[S.area]||1)));S.runs--;g.tryo=eq;g.first=false;g.q=[];g.en=[];g.tk=0;g.cq=[];$('#coach').hidden=true;trial();if(cb){g.tcb=cb;call('無銘','#ffd85a',1.8,'門から、獣があふれてくる！')}}
/* ===== 重ね: 超神器に、同じ神器を注ぎこむ ===== */
function kasane(j){const k=supOf(j),L=S.inv.filter(x=>x!==k&&x.j===j);if(!k||!L.length)return;const on=isEq(k),pw0=kpS,p0=pw0(),s0=k.sp||0,x0=k.px||0;let pt=x0;for(const o of L){pt+=spPts(o);if(o.lock)k.lock=true;MQ.sub(o,k);k.up=Math.max(k.up||0,o.up||0);eqIn(o,k)}
  const D=new Set(L);S.inv=S.inv.filter(x=>!D.has(x));eqFill();k.sp=s0+(pt/SPN|0);k.px=pt%SPN;if(!k.sp)delete k.sp;save();const n=k.sp||0,up=n>s0,o=$('#pro');$('#dt').hidden=true;o.onclick=o.onpointerdown=o.onpointerup=o.onpointercancel=o.onpointermove=null;mood='quiet';
  o.className='ov ksn '+(up?'kup':'');o.style.setProperty('--c','#9ff6ff');o.innerHTML=`<div class="kbg"></div><canvas id="gcv"></canvas><div class="kic">${L.slice(0,6).map((x,i)=>`<img class="kf" style="--a:${i*60+20}deg;--w:${i*.09}s" src="${iicon(x)}" alt="">`).join('')}<img class="km" src="${iicon(k)}" alt="${SJ[j][0]}"></div><div class="kpp">${Array.from({length:SPN},(_,i)=>`<i class="${i<x0?'on':''}"></i>`).join('')}</div><div class="kt"></div>`;o.hidden=false;const F=gfx($('#gcv'));sfx('ult');
  const W=o.clientWidth,H=o.clientHeight;setTimeout(()=>{if(o.hidden)return;sfx('brk');sfx('boom');F.burst(W/2,H*.36,up?150:60,['#9ff6ff','#fff','#ffd85a','#ff9ad8'],up?900:520);F.ring(W/2,H*.36,'#fff');F.shake(up?22:9);if(up){navigator.vibrate&&navigator.vibrate([40,40,120]);sfx('awaken');o.classList.add('go')}
    const P=[...o.querySelectorAll('.kpp i')];P.forEach((e,i)=>e.classList.toggle('on',up||i<k.px));if(up)setTimeout(()=>P.forEach((e,i)=>e.classList.toggle('on',i<k.px)),900);
    const p1=pw0(),t=$('#pro .kt');t.innerHTML=up?`<strong>${spn(n)}</strong><h2>${SJ[j][0]}</h2><p>${s0<1?'装備しなくても、技が身に宿る':s0<2?'宿る技も、超神器の強さになる':'神威の剣が、さらに増える'}</p><em>疾走のたび、天から光の剣が${Math.min(5,calc().spS)}本</em>${kp(p0.v)!==kp(p1.v)?`<p class="pwn">押す力 <small>${kp(p0.v)}</small> <b>${kp(p1.v)}</b></p>`:''}`:`<h2>${SJ[j][0]}</h2><p>あと ${SPN-k.px}つぶんで、<b>${spn(n+1)}</b></p>`;
    setTimeout(()=>{if(o.hidden)return;if(up)sfx('jingi');t.insertAdjacentHTML('beforeend',`<div class="row">${up?'<button class="pri" id="kg">試し斬り</button>':''}<button id="kc">もどる</button></div>`);const off=()=>{o.hidden=true;F.stop();mood='home'};if($('#kg'))$('#kg').onclick=()=>{off();tryOut(k)};$('#kc').onclick=()=>{off();render()}},up?1500:500)},L.length*90+750)}
/* ===== 光の粒（福引と儀式の画面用） ===== */
function gfx(c){const x=c.getContext('2d'),d=Math.min(2,devicePixelRatio||1),b=c.getBoundingClientRect(),W=b.width,H=b.height;c.width=W*d;c.height=H*d;let P=[],Q=[],sh=0,on=true,l=performance.now(),em=null,sp=0;
  const loop=t=>{if(!on||!c.isConnected)return;requestAnimationFrame(loop);const dt=Math.min(.04,(t-l)/1000);l=t;sh=Math.max(0,sh-dt*36);c.parentNode.style.transform=sh?`translate(${rnd(-sh,sh)}px,${rnd(-sh,sh)}px)`:'';if(em)em(dt);x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
    if(sp>0){x.save();x.translate(W/2,H*.4);for(let i=0;i<34;i++){const a=R()*TAU,r=rnd(120,200),w=rnd(.006,.03);x.fillStyle=`rgba(255,255,255,${sp*.5*R()})`;x.beginPath();x.moveTo(Math.cos(a)*r,Math.sin(a)*r);x.lineTo(Math.cos(a-w)*900,Math.sin(a-w)*900);x.lineTo(Math.cos(a+w)*900,Math.sin(a+w)*900);x.fill()}x.restore()}
    for(const p of P){p.t+=dt;p.vy+=(p.g||0)*dt;p.vx*=p.f||.985;p.vy*=p.f||.985;p.x+=p.vx*dt;p.y+=p.vy*dt;const i=1-p.t/p.d;if(i<=0)continue;if(p.k){x.globalCompositeOperation='source-over';x.save();x.translate(p.x,p.y);x.rotate(p.r+=p.vr*dt);x.globalAlpha=Math.min(1,i*3);x.fillStyle=p.c;x.fillRect(-p.z/2,-p.z/4*Math.abs(Math.cos(p.t*7)),p.z,p.z/2*Math.abs(Math.cos(p.t*7)));x.restore();x.globalCompositeOperation='lighter';continue}
      x.globalAlpha=Math.min(1,i*1.6);const z=p.z*i;x.drawImage(glow(p.c.length<7?'#ffffff':p.c),p.x-z*2,p.y-z*2,z*4,z*4);const v=Math.hypot(p.vx,p.vy);if(v>190){x.strokeStyle=p.c;x.lineWidth=z*.5;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);x.stroke()}}
    for(const q of Q){q.t+=dt;const i=Math.min(1,1-q.t/q.d);if(i<=0)continue;x.globalAlpha=i;if(q.b){x.strokeStyle=q.c;for(const w of[9,3]){x.lineWidth=w*i;if(w<4)x.strokeStyle='#fff';x.beginPath();q.b.forEach((v,j)=>x[j?'lineTo':'moveTo'](v[0],v[1]));x.stroke()}}else{x.strokeStyle=q.c;x.lineWidth=16*i+1;x.beginPath();x.arc(q.x,q.y,q.z*(1-i*i*i),0,TAU);x.stroke()}}
    x.globalAlpha=1;P=P.filter(p=>p.t<p.d);Q=Q.filter(q=>q.t<q.d)};requestAnimationFrame(loop);
  const F={W,H,burst(X,Y,n,C,v=600,o={}){for(let i=0;i<n&&P.length<520;i++){const a=R()*TAU,s=rnd(.15,1)*v;P.push({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,d:rnd(.5,1.2),c:pick(C),z:rnd(3,9),g:260,f:.96,...o})}},fount(X,Y,n,C,v=1000){for(let i=0;i<n&&P.length<520;i++){const a=-1.57+rnd(-.42,.42),s=rnd(.45,1)*v;P.push({x:X+rnd(-12,12),y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,d:rnd(.8,1.7),c:pick(C),z:rnd(4,11),g:900,f:.99})}},paper(n,C){for(let i=0;i<n&&P.length<520;i++)P.push({k:1,x:R()*W,y:rnd(-H*.5,-10),vx:rnd(-30,30),vy:rnd(120,260),t:0,d:rnd(2.6,4.4),c:pick(C),z:rnd(8,15),g:20,f:1,r:R()*6,vr:rnd(-6,6)})},suck(X,Y,n,c){for(let i=0;i<n&&P.length<520;i++){const a=R()*TAU,r=rnd(160,330);P.push({x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r,vx:-Math.cos(a)*r*2.1,vy:-Math.sin(a)*r*2.1,t:0,d:.46,c,z:rnd(3,8),g:0,f:1})}},ring(X,Y,c,z=340,d=.6){Q.push({x:X,y:Y,c,z,t:0,d})},bolt(X,Y,c){let px=X+rnd(-90,90),L=[[px,-10]];for(let i=1;i<9;i++)L.push([px+(X-px)*i/9+rnd(-26,26),Y*i/9]);L.push([X,Y]);Q.push({b:L,c,t:0,d:.3})},shake(v){sh=Math.max(sh,v)},speed(v){sp=v},emit(f){em=f},stop(){on=false;c.parentNode.style.transform=''}};return F}
/* ===== 節目の場面 ===== */
// 神器18種: 残った柄から、カイ自身の刀が生まれる
function forge(cb){const o=$('#pro');mood='quiet';o.onpointerdown=o.onpointerup=null;o.className='ov evt';o.innerHTML=`<div class="kbg"></div><canvas id="gcv"></canvas><div class="orb">${[0,1,2,3,4,5].map(i=>`<img style="--a:${i*60}deg" src="art/b${i}.webp" alt="">`).join('')}</div><img class="ec" src="art/m3.webp" alt="折れた柄"><div class="et"><p>六柱の主を討った手ごたえが、まだ掌に残っている。</p></div>`;o.hidden=false;const F=gfx($('#gcv')),me=o.firstChild,ok=()=>!o.hidden&&me.isConnected,T=t=>{$('#pro .et').innerHTML=`<p>${t}</p>`},X=F.W/2,Y=F.H*.36;sfx('slow');
  (async()=>{await wait(2300);if(!ok())return;T('残っていた柄へ、光が集まっていく。');o.classList.add('in');F.emit(()=>F.suck(X,Y,3,pick(['#ffd85a','#9ff6ff','#ff9ad8'])));for(let i=0;i<9;i++){if(!ok())return;tone(160+i*55,180+i*60,.16,.14,'triangle');await wait(250)}F.emit(null);await wait(350);if(!ok())return;
    const it=makeItem(Math.max(S.lv,S.hi||0),4,{j:'mumei'});it.nw=1;S.inv.push(it);if(!S.jdex.mumei)MZ.add('mumei');S.jdex.mumei=1;muUp();save();o.classList.add('go');$('#pro .ec').src=iicon(it);$('#pro .orb').remove();sfx('awaken');sfx('brk');sfx('boom');F.shake(26);F.burst(X,Y,220,['#fff','#ffd85a','#9ff6ff'],1100);F.ring(X,Y,'#fff',500,.8);F.ring(X,Y,'#ffd85a',380,.9);navigator.vibrate&&navigator.vibrate([60,40,200]);
    $('#pro .et').innerHTML=`<small>神の名を持たない、カイの刀</small><h2>${JI.nm(it)}</h2><p>${J.mumei.d}</p><em>${it.aw<4?'第二章の神を討つたびに、目を覚ましていく':'真の姿'}</em>`;await wait(1700);if(!ok())return;sfx('jingi');$('#pro .et').insertAdjacentHTML('beforeend',cb?'<div class="row"><button class="pri" id="e1">無銘を、振る</button></div>':'<div class="row"><button class="pri" id="e1">試し斬り</button><button id="e2">しまう</button></div>');const off=()=>{o.hidden=true;F.stop();mood='home'};$('#e1').onclick=()=>{off();tryOut(it,cb)};if($('#e2'))$('#e2').onclick=()=>{off();home()}})()}
// 第二章の幕あけ
function tale(){if(KADO.late(tale))return;/* 最後の錠が外れる場面を、まだ見ていなければ、先に見せる */const o=$('#pro');loadC2();mood='quiet';o.onpointerdown=o.onpointerup=null;o.className='ov tal2';const L=['狼が守っていた門が、ひらいた。','神々は、人の祈りを\n喰って生きる。','すがらせるために、\n獣を放っていた。','師匠はそれを知り、\nひとりで神に挑んだ。','神の庭には、まだ\n師匠の記憶が残っている。'];o.innerHTML=`<img class="tb" src="art/c2.webp" alt="ひらいた門と、六柱の神"><div class="tt"></div>`;o.hidden=false;sfx('slow');let i=-1,at=0;
  const nx=()=>{const n=performance.now();if(n-at<450)return;at=n;if(++i<L.length){$('#pro .tt').innerHTML=`<p>${L[i].replace('\n','<br>')}</p><i></i>`;sfx('ui');return}o.onclick=null;if(!S.c2&&(S.clear[5]||0)<5)S.c2b=clamp(LV()+2,30,150);S.c2=1;S.area=6;S.dg=1;addGy(300,'第二章の祝い');save();sfx('awaken');sfx('brk');$('#pro .tt').className='tt c2t';$('#pro .tt').innerHTML='<small>第二章</small><h1>神の庭</h1><p class="s">新たな冒険が、はじまる</p><div class="wdt"><img src="art/b6.webp" alt=""><p><small>大波の都で、最初の神が待つ</small><b>海神ワダツミ</b></p></div><button class="pri big" id="tg2">海神に挑む</button><div class="row c2s"><button class="txt" id="c2e">装備を整える</button><button class="txt" id="c2k">神格について</button><button class="txt" id="c2g">福引<em>福玉 +300</em></button></div>';const out=f=>()=>{o.hidden=true;mood='home';sfx('ui');f()};$('#tg2').onclick=out(()=>{S.area=6;S.dg=1;start(6,1)});$('#c2e').onclick=out(()=>home('eq'));$('#c2k').onclick=out(()=>{home();shinPop()});$('#c2g').onclick=out(()=>home('ga'))};o.onclick=e=>{if(!e.target.closest('button'))nx()};nx()}
// 神器24種
function lordEv(k){const o=$('#pro');mood='quiet';if(k===1){S.lord=1;addGy(1500,'六柱の神を危険度5で討伐')}else if(k===2)S.l18=1;else S.l24=1;save();o.onpointerdown=o.onpointerup=o.onclick=null;o.className='ov evt go';o.innerHTML=`<div class="kbg"></div><canvas id="gcv"></canvas><div class="orb big">${(k===2?J1:JK).map((j,i,L)=>`<img style="--a:${i*360/L.length}deg" src="${iicon({j,aw:(S.sdex||{})[j]?4:0})}" alt="">`).join('')}</div><img class="ec kai" src="art/h5.webp" alt="カイ"><div class="et">${k===2?'<small>第一章の十八の神器、そのすべて</small><h2>神器の守り手</h2><p>十八の神器が、カイの手にそろった</p><em>称号「神器の守り手」</em>':k?'<small>第二章の六柱、そのすべてを危険度5で</small><h2>神々を討つ者</h2><p>すべての神器の技が、1.2倍になる</p><em>福玉 +1,500</em>':'<small>二十四の神器、そのすべて</small><h2>神器の主</h2><p>二十四の神器が、カイの手にそろった</p><em>称号「神器の主」</em>'}<div class="row"><button class="pri" id="e2">受けとる</button></div></div>`;o.hidden=false;const F=gfx($('#gcv'));sfx('awaken');sfx('jingi');F.burst(F.W/2,F.H*.36,200,['#fff','#ffd85a','#ff9ad8','#9ff6ff'],1000);F.paper(90,['#ffd85a','#ff5a4a','#fff','#9ff6ff']);$('#e2').onclick=()=>{o.hidden=true;F.stop();home()}}
/* --- 下から出る小さな画面 --- */
function pop(h){const o=$('#dt');o.innerHTML=`<div class="sheet"><button class="x" aria-label="閉じる">閉じる</button>${h}</div>`;o.hidden=false;const c=()=>{o.hidden=true;if(scr==='menu')render()};o.querySelector('.x').onclick=c;o.onclick=e=>{if(e.target===o)c()};return o}
const pow=p=>{p=p/Kp();return p>=1e4?fmt(p):Math.round(p).toLocaleString()};
// 地を選んだ時の危険度：押す力が足りる中で、いちばん高いもの。足りなければ、越えたことのあるもの。
// 危険度を選ぶ部品が出る前（2つ目の地を越えるまで）は、下げられないので、いつも1
function fitDg(a){const mx=mxD(a);if(!S.clear[1]||mx<2)return 1;for(let d=mx;d>Math.max(0,mx-6);d--)if(kmNow(a,d)>=.6)return d;return clamp(S.clear[a]||1,1,mx)}
/* 狩場を移る時の危険度（第7版）。ボタンに見せる数も、実際に始まる戦いも、必ずここから。
   同じ地なら、いま選んでいる危険度のまま（前は、同じ地でも fitDg で選び直していたので、1を選んでも2で始まった）。別の地なら、自分で選んだことがあればそれ（閉じるまで覚える）、なければ fitDg */
const DGP={},goDg=a=>a===S.area?clamp(S.dg,1,mxD(a)):DGP[a]?clamp(DGP[a],1,mxD(a)):fitDg(a),goTo=a=>{const d=goDg(a);S.area=a;S.dg=d};
// 画面の下に、1行だけ知らせる
function note(t){document.querySelectorAll('.hint').forEach(e=>e.remove());const d=document.createElement('div');d.className='hint nt';d.textContent=t;$('#app').append(d);setTimeout(()=>d.remove(),2800)}
const rHome=st=>SD.home(st); // 出陣の画面は shitaku.js
// ===== タイトル：遊びの入り口を1つずつ分ける =====
// 主役は「つづきから」。その下に章、今月の主と今週の大物の小さな欄。神器合戦は、メニュー →「おまけ」（SD.omake）。1つ目の地を越えるまでは行き先が1つなので出さない
const gsClr=()=>{try{return (JSON.parse(localStorage.getItem(TM?'jingi.gstest':'jingi.gs')||'null')||S.gs||{}).clr||{}}catch(e){return {}}};
const gsOn=()=>Object.keys(gsClr()).length>0; // 神器合戦を、遊んだ事があるか
function goCh(c){if(c&&!S.c2){$('#gate').hidden=true;tale();return}let n=c*6;for(let i=c*6;i<c*6+6;i++)if(unlocked(i))n=i;if((S.area>5?1:0)!==c){goTo(n);save()}home()}
// つづきから：本編のつづきを、1つだけ大きく出す（門の錠 → 第二章 → リベンジ → 狙っている神器 → まだ越えていない地）
function contNow(){{const n=KADO.nx();if(n&&!(S.rv&&S.rv[1]<2)){const t=KADO.ti(n);return {t:`<span>${KADO.nm(n)}</span>　<span>「${t.n}」</span>`,im:'art/b'+t.a+'.webp',f(){S.area=t.a;S.dg=1;save();home();KADO.pop(n)}}}}if(ch2()&&!S.c2)return {t:'<span>門が、ひらいた</span>　<span>第二章へ</span>',im:'art/b6.webp',f(){goCh(1)}};if(S.rv&&B[S.rv[0]])return {t:`<span>${B[S.rv[0]].n}に、</span><span>リベンジ${S.rv[1]>1?'　'+dn(S.rv[1]):''}</span>`,im:'art/b'+S.rv[0]+'.webp',f(){[S.area,S.dg]=S.rv;save();home()}};
 {const j=S.aim;if(j&&J[j]&&!J[j].ev&&!J[j].mo&&!hvJ(j)&&!where(j).any&&unlocked(where(j).a))return {t:`<span>神器「${sn(j)}」を</span><span>狩りに行く</span>　<span>${dn(goDg(where(j).a))}</span>`,im:iicon({j}),f(){goTo(where(j).a);save();home()}}}
 let a=S.area,d=S.dg;{const L=[0,1,2,3,4,5].map(i=>i+(a>5?6:0)),q=S.clear[a]&&(S.dg<=S.clear[a]||a===5&&!ch2()||L.some(i=>unlocked(i)&&!S.clear[i]))&&nextStep(a);if(q){a=q.a;d=q.d}} // もう越えた所をくり返させない。まだの地 → いちばん低い危険度の次、の順（章は変えない）
 return {t:S.clear[a]?(()=>{const q=Math.min(d,S.clear[a]+1),t=KADO.tw(a,q);return a===5&&!ch2()?`<span>門の錠を外す</span>　<span>危険度${q}</span>`:`<span>${A[a].n}</span>　<span>${t?`「${t.n}」の主`:'危険度'+q}</span>`})():`${A[a].n}の主を討つ`,im:'art/b'+a+'.webp',f(){S.area=a;S.dg=d;save();home()}}}
const YF=()=>{try{return localStorage.getItem('jingi.yuru')!=='0'}catch(e){return true}};
function titlePg(){OMQ=null;if(!S.ttl){S.ttl=1;save()}const o=$('#gate'),nb=c=>[0,1,2,3,4,5].filter(i=>S.clear[i+c*6]).length,ar=c=>{let n=c*6;for(let i=c*6;i<c*6+6;i++)if(unlocked(i))n=i;return (S.area>5?1:0)===c?S.area:n},a1=ar(0),a2=ch2()?ar(1):11,ct=contNow(),sea=KY.sea(),sq=sqS(),om=omSt(),
  mxC=c=>{let m=0;for(let i=c*6;i<c*6+6;i++)m=Math.max(m,S.clear[i]||0);return`危険度${m}まで討伐`},
  ch=(c,a,st,ok)=>`<button data-gt="c${c}" class="gch ${ok?'':'gk'}" ${ok?'':'aria-disabled="true"'} style="background-image:linear-gradient(90deg,#0d0a0ce0,#0d0a0c40 75%),url(art/g${a}.webp)"><img src="art/b${a}.webp" alt=""><small>第${c?'二':'一'}章</small><b>${CHN[c]}</b><em>${st}</em></button>`,
  ev=(k,im,t,n,st,ok,hot)=>`<button data-gt="${k}" class="gev ${ok?'':'gk'}" ${ok?'':'aria-disabled="true"'}><img src="art/${im}.webp" alt=""><span><small>${t}</small><b>${n}</b></span><em class="${hot?'hot':''}">${st}</em><i class="ar"></i></button>`,
  E=[];if(moHas()){const m=moCur(),c=moS(m).c>9?10:moNext(m),l=moLeft(m),q=moGet(m);E.push(ev('mo','b'+m.b,'今月の主',B[m.b].n,moRdy()>=0?'いまなら、勝てる':c>9?'十の段まで討伐':q<=c&&l>=5?`勝つと「${sn(m.j)}」`:`つぎは「${MON[c]}の段」`,1,moRdy()>=0))}
  E.push(om?ev('om','b'+om.a,`今週の大物　あと${KY.left()}日`,B[om.a].n,omRdy()>=0?'いまなら、勝てる':`つぎは「${omNm(omNext(om),(om.x||0)+1)}」`,1,omRdy()>=0):ev('om','b1','今週の大物','？？？','主を2体討つと来る',0));
  if(evOn()&&S.clear[1])E.push(ev('fe','i0','期間限定　あと'+evDays()+'日',EV.n,'',1));
 o.innerHTML=`<div class="gbg"></div><button id="gtm" aria-label="メニュー">${SD.ic('mn')}${SD.dotM()?'<i class="dot"></i>':''}</button><h1>神器狩りのカイ</h1>
 <button id="gct"><img src="${ct.im}" alt=""><b>つづきから</b><span>${ct.t}</span></button>
 <h2 class="gc1">章をえらぶ</h2><div class="g2">${ch(0,a1,nb(0)>5?mxC(0):`主 ${nb(0)} / 6`,1)}${ch(1,a2,ch2()?nb(1)>5?mxC(1):`主 ${nb(1)} / 6`:S.clear[5]?'門の錠　'+KADO.locks(KADO.jo()):'門の、向こう',ch2())}</div>
 <h2>いまだけ${sea?`<small>${sea.n}　あと${KY.seaLeft(sea)}日</small>`:''}<button id="gko">暦<i class="ar"></i></button></h2><div class="gel">${E.join('')}</div>${sq&&sq.to?`<p class="gsq"><img src="${KY.pic(sq.k)}" alt="">主をあと<b>${sq.to-sq.n}体</b>で、太刀筋「${KY.TS[sq.k].n}」</p>`:''}`;
 o.hidden=false;o.scrollTop=0;
 o.querySelectorAll('[data-gt]').forEach(b=>b.onclick=()=>{if(b.classList.contains('gk')){b.classList.remove('sk');void b.offsetWidth;b.classList.add('sk');return}sfx('ui');const k=b.dataset.gt;if(k==='c0')goCh(0);else if(k==='c1')goCh(1);else if(k==='om'){home();omPop()}else if(k==='mo'){home();moPop()}else if(k==='fe'){home();evPop()}});$('#gtm').onclick=()=>{sfx('ui');menu(1)};$('#gko').onclick=()=>{sfx('ui');koPop()};$('#gct').onclick=()=>{sfx('ui');ct.f()}}
function seek(){const s=S.seek||{},o=pop(`<h2 class="ph">探しもの</h2><p class="lead">主に3回押し勝つと、えらんだ所の<b style="color:#ff8f45">極</b>が落ちる</p><div class="pk">${['w','h','b','f','c'].map(k=>`<button data-sk="${k}" class="${s.k===k?'on':''}">${KIND[k]}</button>`).join('')}</div>${S.seek?`<p class="now">${KIND[s.k]}<em>${[0,1,2].map(i=>i<(s.n||0)?'◆':'◇').join('')}</em></p>`:''}`);
  o.querySelectorAll('[data-sk]').forEach(e=>e.onclick=()=>{sfx('ui');S.seek=Object.assign({k:'w',n:0},S.seek);S.seek.k=e.dataset.sk;save();seek()})}
function menu(tt){const R=(id,ic,t,s,e)=>`<button class="sdr" id="${id}">${ic}<span><b>${t}</b>${s?`<small>${s}</small>`:''}</span>${e?`<em>${e}</em>`:''}<i class="ar"></i></button>`,im=n=>`<img src="art/${n}.webp" alt="">`,tpn=tp(),gf=gOn()&&gFree();
  const o=pop(`<h2 class="ph">メニュー</h2><div class="sda">${tt?'':`${R('mta',im('i15'),'特性','技と体を、伸ばす',tpn>0?`あと${tpn}つ`:'')}${R('mdx',im('i17'),'図鑑','ほしい神器を、えらぶ',S.mt&&KR.any()&&!KR.tok(S.aim)?'1つえらべる':`${JP2().filter(k=>S.jdex[k]).length} / ${JP2().length}`)}${gOn()?R('mga',im('k0'),'福引',`福玉 ${(S.gy||0).toLocaleString()}`,gf?'1回無料':S.gy>=GC10?'10回引ける':''):''}${S.clear[0]?R('mtt',im('h3'),'タイトルへ','章をえらぶ・今月の主・今週の大物'):''}`}${YM.on()?R('mom',`<img src="${YM.face()}" class="ymf" alt="">`,YM.N,'カイの夢。仲間を呼んで、城を守る'):''}</div>
  <div class="mn"><button id="mu">設定<small>音・光・お問い合わせ</small></button>${tt?'':'<button id="hp2">この画面の手引き</button>'}<button id="hp3">はじまりの物語</button>${KG.dev()||TM?`<button id="tmb">テストプレイ${TM?'の設定':''}</button>`:''}</div><details id="clv"><summary>記録を守る・前の記録にもどす</summary><p class="lead" id="clst">記録は、この端末の中に保存している。10分ごとの控え3つと、いちばん進んだ時の控え1つがある${window.KG&&KG.ios&&!KG.app?'<br><button id="clh">記録を消えにくくする</button>':''}</p><div id="cll"></div></details><details><summary>記録を別の端末へ移す</summary><p class="lead">出した文字を、移す先で貼りつける</p><textarea id="sv" aria-label="記録の文字" rows="3"></textarea><div class="row"><button id="s1">いまの記録を出す</button><button id="s2">貼った記録で始める</button></div><p id="sm" class="lead"></p></details>`);o.firstChild.classList.add('sdf');
  {const G=(id,f)=>{if($(id))$(id).onclick=()=>{sfx('ui');f()}},T=k=>()=>{o.hidden=true;SD.tab(k);if(k==='ga'&&!S.gin)gOpen()};G('#mom',()=>YM.enter());G('#mta',T('tal'));G('#mdx',T('dex'));G('#mga',T('ga'));G('#mtt',()=>{o.hidden=true;save();titlePg()})}
  if($('#tmb'))$('#tmb').onclick=tmOpen;$('#mu').onclick=()=>{o.hidden=true;audio();KG.settings()};$('#hp3').onclick=()=>{o.hidden=true;$('#gate').hidden=true;prologue(true)};
  if($('#clh'))$('#clh').onclick=()=>KG.home();$('#clv').ontoggle=async()=>{if(!$('#clv').open)return;const box=$('#cll');if(TM){box.textContent='テストプレイ中は使えない';return}box.textContent='さがしている…';if(CL.dirty)await clPush();const A2=[...(await clLoad()).map(d=>({k:'c',ts:d.ts,lv:d.lv,s:d.s,n:(d.id===CL.slot?'この端末':d.ua||'ほかの端末')+'（アカウント）'})),...(window.KG?KG.list():bkList()).map(d=>({k:'b',ts:d.ts,lv:d.lv,s:d.s,n:d.best?'いちばん進んだ控え':'控え'}))];
    box.innerHTML='';if(!A2.length){box.textContent='まだ控えはない';return}for(const d of A2){const b=document.createElement('div');b.className='clr';const sp=document.createElement('span');sp.textContent=`${d.n}　レベル${d.lv|0}　${tsF(d.ts)}`;const bt=document.createElement('button');bt.textContent='もどす';bt.onclick=()=>{if(bt.dataset.y){try{try{const a=bkList();a.unshift({ts:Date.now(),lv:LV(),s:JSON.stringify(S)});localStorage.setItem(BKK,JSON.stringify(a.slice(0,4)))}catch(e){}clUse(d.s)}catch(e){bt.textContent='読めなかった'}}else{bt.dataset.y=1;bt.textContent='本当にもどす'}};b.append(sp,bt);box.appendChild(b)}};if($('#hp2'))$('#hp2').onclick=()=>{o.hidden=true;render();tour(tab)};
  $('#s1').onclick=()=>{$('#sv').value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));$('#sv').select();navigator.clipboard?.writeText($('#sv').value).then(()=>$('#sm').textContent='コピーした',()=>$('#sm').textContent='上の文字を選んでコピーしてください')};
  $('#s2').onclick=()=>mvIn($('#sv').value,$('#sm'),o)}
// 出してもらった文字から、記録を読みこむ（メニューと、はじめの画面の両方から使う）
function mvIn(v,sm,o){try{const t=JSON.parse(decodeURIComponent(escape(atob(v.trim()))));if(t.v!==1||!Array.isArray(t.inv))throw 0;S=thaw(t);mig();save();o.hidden=true;home();return true}catch(e){sm.textContent='この文字は読めませんでした。全部コピーできているか確かめてください'}}
function mvPop(){const o=pop(`<h2 class="ph">前の記録で始める</h2><p class="lead">前の端末で、メニュー →「記録を別の端末へ移す」→「いまの記録を出す」を押して出た文字を、ここに貼ってください</p><textarea id="sv" aria-label="記録の文字" rows="4"></textarea><p id="sm" class="lead"></p><div class="row"><button class="pri" id="s2">この記録で始める</button></div>`);$('#s2').onclick=()=>mvIn($('#sv').value,$('#sm'),o)}
/* ===== テストプレイ（本編の記録とは別の場所に保存する） ===== */
const TMK='jingi.test',TCK='jingi.testcfg',TMUL=[.1,.25,.5,1,2,5,10,100,1000];
const TPRE=[['第一章の最初',{ar:0,dg:1,lv:1,up:0,sp:1,a:0,b:0}],['第一章の終盤',{ar:5,dg:5,lv:64,up:8,sp:1,a:8,b:1}],['第二章の最初',{ar:6,dg:1,lv:78,up:10,sp:1,a:14,b:4}],['最強で第二章',{ar:6,dg:8,lv:160,up:20,sp:3,a:0,b:24}]];
const tmNew=q=>{const n={ar:6,dg:1,lv:78,up:10,sp:1,jl:JK.map(()=>0),gy:300,atk:1,hp:1,god:0,boss:0,ev:0,gr:0,...q};if(q.a!==undefined){tmFill(n,q.a,q.b);delete n.a;delete n.b}return n};
const tmFill=(c,a,b)=>{c.jl=JK.map((_,i)=>i<b?2:i<a+b?1:0)},tmN=(c,v)=>c.jl.filter(x=>x===v).length;
let TC=null;
function tmBuild(c){const s=fresh();S=s;TM=c;Object.assign(s,{mute:TREAL.mute,intro:true,gin:1,tut:c.ar||c.dg>1?9:3,tst:9,hn:{eq:1,dex:1},lv:Math.min(MAXLV,c.lv),kw:Math.max(0,c.lv-MAXLV),gy:(c.gy||0)*150,g150:1,steel:c.ar||c.dg>1?1e6*Math.pow(1.1,stLv(c.ar,c.dg)):0,area:c.ar,dg:c.dg,waza:{dash:1},heard:{},sdex:{},runs:c.ar?50:0});
  for(let a=0;a<A.length;a++){const two=a>5,same=two===(c.ar>5),v=same?(a<c.ar?c.dg:c.dg-1):two?0:Math.max(5,c.dg);if(v>0){s.clear[a]=v;s.heard[a]=1}}
  for(const w of WAZA)if(w.at>=0&&s.clear[w.at])s.waza[w.k]=1;
  const l=Math.max(1,stLv(c.ar,c.dg)-4);s.hi=l;
  JK.forEach((j,i)=>{const v=c.jl[i];if(!v)return;s.jdex[j]=1;const it=Object.assign(makeItem(l,4,{j}),{up:c.up});if(v>1){it.aw=4;s.sdex[j]=1;if(c.sp>1)it.sp=c.sp-1}s.inv.push(it)});
  if(l>3){const q=l<20?1:l<60?2:3;for(const k of['w','h','b','f','c','c'])for(let i=0;i<(k==='w'?6:2);i++)s.inv.push(Object.assign(makeItem(l,q,{k}),{up:Math.min(c.up,12)}))}
  if(c.hh){s.hh={};HH.forEach((_,i)=>s.hh[i]=c.hh>1?3:1);s.hqs=[c.ar,(c.ar+1)%12]}
  if(s.inv.length)s.gul=1;
  if(!c.ev){if(c1n()>=6){s.jdex.mumei=1;s.inv.push(Object.assign(makeItem(l,4,{j:'mumei'}),{up:c.up}))}if(ch2())s.c2=1;if(nJ1()>=J1.length)s.l18=1;if(nJ()>=JK.length)s.l24=1;if([6,7,8,9,10,11].every(a=>(s.clear[a]||0)>=5))s.lord=1}
  ready()}
function tmIn(c,old){if(!TREAL){save();TREAL=S;KEY=TMK}let o=null;if(old)try{o=JSON.parse(localStorage.getItem(TMK))}catch(e){}if(o){S=thaw(o);TM=c}else{tmBuild(c);try{localStorage.removeItem('jingi.gstest')}catch(e){}}try{localStorage.setItem(TCK,JSON.stringify(c))}catch(e){}
  document.body.dataset.tm=1;if(ch2())loadC2();save();$('#dt').hidden=true;sfx('awaken');home()}
function tmOut(){if(!TREAL)return;save();S=TREAL;TREAL=null;TM=null;KEY='jingi.v1';delete document.body.dataset.tm;$('#dt').hidden=true;home()}
function tmOpen(){if(!TC){try{const q=JSON.parse(localStorage.getItem(TCK));if(q&&q.jl&&q.jl.length===JK.length)TC=q}catch(e){}if(!TC)TC=tmNew(TPRE[2][1])}
  const c=TC,mul=v=>'×'+v,
  rg=(k,n,a,b,v,f)=>`<label class="tmr"><span>${n}</span><input type="range" data-k="${k}" min="${a}" max="${b}" value="${v}" aria-label="${n}"><output>${f(v)}</output></label>`,
  F={lv:v=>v,dg:v=>v,up:v=>'+'+v,sp:v=>v>1?spn(v-1):'なし',atk:v=>mul(TMUL[v]),hp:v=>mul(TMUL[v]),gy:v=>v*50,na:v=>v+'種',nb:v=>v+'種'},
  sw=(k,n)=>`<button class="tms ${c[k]?'tmy':''}" data-s="${k}" aria-pressed="${!!c[k]}">${n}<b>${c[k]?'あり':'なし'}</b></button>`;
  let old=false;try{old=!TREAL&&!!localStorage.getItem(TMK)}catch(e){}
  const o=pop(`<h2 class="ph">テストプレイ</h2><p class="lead">本編の記録は、そのまま残る</p>
  <div class="tmp">${TPRE.map((p,i)=>`<button data-p="${i}">${p[0]}</button>`).join('')}</div>
  <label class="tmr tmw"><span>はじめる地</span><select id="tma">${A.map((a,i)=>`<option value="${i}" ${i===c.ar?'selected':''}>${i<6?'一章':'二章'}　${a.n}</option>`).join('')}</select></label>
  ${rg('dg','危険度',1,30,c.dg,F.dg)}${rg('lv','レベル',1,300,c.lv,F.lv)}${rg('atk','攻撃力',0,TMUL.length-1,Math.max(0,TMUL.indexOf(c.atk)),F.atk)}${rg('hp','体力',0,TMUL.length-1,Math.max(0,TMUL.indexOf(c.hp)),F.hp)}
  <h3>神器</h3>${rg('na','神器',0,24,tmN(c,1),F.na)}${rg('nb','超神器',0,24,tmN(c,2),F.nb)}${rg('sp','重ね',1,6,c.sp,F.sp)}${rg('up','強化',0,30,c.up,F.up)}
  <p class="lead">押すたびに　なし → 神器 → 超神器</p><div class="tmg"></div>
  <h3>福引</h3>${rg('gy','福玉',0,40,c.gy/50,F.gy)}
  <label class="tmr tmw"><span>出かた</span><select id="tmq">${['本編と同じ','超神器が10%','神器だけ','超神器だけ'].map((n,i)=>`<option value="${i}" ${i===c.gr?'selected':''}>${n}</option>`).join('')}</select></label>
  <h3>主の秘宝</h3><label class="tmr tmw"><span>持ち物</span><select id="tmh">${['なし','12種を1つずつ','12種すべて超'].map((n,i)=>`<option value="${i}" ${i===(c.hh||0)?'selected':''}>${n}</option>`).join('')}</select></label><label class="tmr tmw"><span>出かた</span><select id="tmhr">${['本編と同じ','主を倒すと必ず出る'].map((n,i)=>`<option value="${i}" ${i===(c.hr||0)?'selected':''}>${n}</option>`).join('')}</select></label>
  <h3>遊びかた</h3><div class="tmt">${sw('god','無敵')}${sw('boss','すぐに主と戦う')}${sw('ev','節目の物語')}${sw('meter','重さの表示')}</div><h3>重さチェック</h3><p class="lead">いちばん重い装備で30秒、カイが自動で戦う。終わったら結果が出る</p><button id="pmgo" class="tms">重さチェックをはじめる<b>30秒</b></button>
  <div class="tmf"><button class="pri" id="tmgo">この設定ではじめる</button>${old?'<button id="tmo">前のテストのつづき</button>':''}${TREAL?'<button id="tmx">本編へもどる</button>':''}</div>`);
  const grid=()=>{o.querySelector('.tmg').innerHTML=JK.map((j,i)=>`<button data-j="${i}" class="tm${c.jl[i]}" aria-label="${J[j].n} ${['なし','神器','超神器'][c.jl[i]]}"><img src="${iicon({j,aw:c.jl[i]>1?4:0})}" alt="" loading="lazy"><i>${['','神','超'][c.jl[i]]}</i></button>`).join('');
    o.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const i=+b.dataset.j;c.jl[i]=(c.jl[i]+1)%3;sfx('ui');grid();num2()})},
  num2=()=>{for(const[k,v]of[['na',1],['nb',2]]){const e=o.querySelector(`[data-k=${k}]`);e.value=tmN(c,v);e.nextElementSibling.textContent=F[k](e.value)}};
  grid();
  o.querySelectorAll('[data-k]').forEach(e=>e.oninput=()=>{const k=e.dataset.k,v=+e.value;if(k==='na'){const b=Math.min(tmN(c,2),24-v);tmFill(c,v,b);grid();num2()}else if(k==='nb'){const a=Math.min(tmN(c,1),24-v);tmFill(c,a,v);grid();num2()}else c[k]=k==='atk'||k==='hp'?TMUL[v]:k==='gy'?v*50:v;e.nextElementSibling.textContent=F[k](+e.value)});
  o.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{TC=tmNew({...TPRE[+b.dataset.p][1],gy:c.gy,gr:c.gr,god:c.god,boss:c.boss,ev:c.ev});sfx('forge');const y=o.querySelector('.sheet').scrollTop;tmOpen();$('#dt .sheet').scrollTop=y});
  o.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k=b.dataset.s;c[k]=c[k]?0:1;sfx('ui');b.classList.toggle('tmy',!!c[k]);b.setAttribute('aria-pressed',!!c[k]);b.querySelector('b').textContent=c[k]?'あり':'なし'});
  $('#tma').onchange=e=>c.ar=+e.target.value;$('#tmh').onchange=e=>c.hh=+e.target.value;$('#tmhr').onchange=e=>c.hr=+e.target.value;$('#tmq').onchange=e=>c.gr=+e.target.value;
  $('#tmgo').onclick=()=>tmIn(JSON.parse(JSON.stringify(c)));if($('#tmo'))$('#tmo').onclick=()=>{let q=c;try{q=JSON.parse(localStorage.getItem(TCK))||c}catch(e){}TC=q;tmIn(JSON.parse(JSON.stringify(q)),1)};if($('#tmx'))$('#tmx').onclick=tmOut;$('#pmgo').onclick=pmBench}
// 重さの計測: 1コマごとの時間をはかる
const PM={on:0,b:0,n:0,s:0,w:0,lq:0,t0:0,ui:0,hit:0};
function pmEl(){let e=$('#pm');if(!e){e=document.createElement('div');e.id='pm';document.body.appendChild(e)}return e}
function pmTick(n,d){if(!(PM.b||TM&&TM.meter)||scr!=='battle'||!g){if($('#pm'))$('#pm').hidden=true;return}if(d>0&&d<5000&&(!PM.b||n-PM.t0>1500)){PM.n++;PM.s+=d;if(d>PM.w)PM.w=d;if(d>250)PM.hit++}if(LOWQ)PM.lq=1;if(n-PM.ui>500){PM.ui=n;const e=pmEl();e.hidden=false;const f=PM.n?1000/(PM.s/PM.n):0;e.textContent=`${f.toFixed(0)}コマ/秒　最も重い ${PM.w|0}ms${LOWQ?'　軽量':''}${PM.b?'　のこり'+Math.max(0,30-(n-PM.t0)/1000|0)+'秒':''}`}
  if(PM.b){const s=(n-PM.t0)/1000;if(n-PM.ap>180){PM.ap=n;for(const q of['#bo button','#cut button','#vo button','#jn']){const c=document.querySelector(q);if(c&&c.offsetParent){c.click();break}}if(g.state==='play'){const p=P(),e=g.boss&&!g.boss.dead?g.boss:near(p.x,p.y,700);if(e)dash(e.x-p.x,e.y-p.y);if(p.ult>=100)ult()}}if(s>=30||g.state==='win'&&s>8)pmEnd()}}
function pmReset(){Object.assign(PM,{n:0,s:0,w:0,lq:0,hit:0,t0:performance.now(),ui:0,ap:0})}
function pmBench(){tmIn(tmNew({ar:6,dg:5,lv:300,sp:6,up:30,a:0,b:24,hh:2,god:1}));S.hqs=[0,1];S.tut=9;pmReset();PM.b=1;start(6,5)}
function pmEnd(){PM.b=0;const f=PM.n?1000/(PM.s/PM.n):0,w=PM.w|0,ok=f>=45&&w<300&&!PM.hit?'快適':f>=25&&w<1500?'少し重いが遊べる':'重すぎる';if(g&&g.state!=='win')finish(false);if($('#pm'))$('#pm').hidden=true;
  setTimeout(()=>{const o=pop(`<h2 class="ph">重さチェックの結果</h2><p class="pmr"><b>${ok}</b></p><ul class="pml"><li>1秒あたりのコマ数 <b>${f.toFixed(0)}</b>（60がいちばんなめらか）</li><li>いちばん重い1コマ <b>${w}ms</b></li><li>止まりかけた回数 <b>${PM.hit}</b>（0.25秒以上かかったコマ）</li><li>軽量モード <b>${PM.lq?'入った':'入らず'}</b></li></ul><p class="lead">この画面を撮って送ってもらえれば、端末に合わせて直せます</p><div class="row"><button class="pri" id="pmok">閉じる</button></div>`);$('#pmok').onclick=()=>{$('#dt').hidden=true}},400)}
let fil='w';
// 相手と押す力の帯：着替えると、前の値からその場で動く
let KPL={};
function kpH(K){const [a,d]=tgt(),k=a+'/'+d,w=weakOf(a,d),o=KPL.k===k?KPL.v:K.v,df=Math.floor(K.v*100+1e-6)-Math.floor(o*100+1e-6);KPL={k,v:K.v,o};
  return`<div class="kph"><img src="art/b${a}.webp" alt=""><div><p>いまの相手<b>${B[a].n}</b><u style="--e:${EL[w].c}">弱点 ${EL[w].n}</u></p><div class="kmb ${kpC(K.v)}"><i style="width:${Math.min(100,o*100)}%" data-w="${Math.min(100,K.v*100)}"></i>${df&&o<1?`<u style="left:${Math.min(100,o*100)}%"></u>`:''}<b><s>押す力</s>${kp(K.v)}${K.v>=1?'<em>勝てる！</em>':''}</b>${df?`<q class="${df>0?'':'dn'}">${df>0?'+':''}${Math.max(-999,Math.min(999,df))}</q>`:''}</div></div></div>`}
function kpA(){const e=$('#pg .kph .kmb i');if(!e)return;void e.offsetWidth;requestAnimationFrame(()=>{e.style.width=e.dataset.w+'%'});if(KPL.o<1&&KPL.v>=1){sfx('lv');$('#pg .kph .kmb').classList.add('brk')}}
const stPop=()=>{const st=calc();sfx('ui');pop(`<h2 class="ph">いまの強さ</h2>${ch2()?`<div class="sda"><button class="sdr" id="stg"><span><b>神格 ${st.shin%1?st.shin.toFixed(1):st.shin}</b><small>第二章の主への、傷の深さ</small></span><em>${Math.round(Math.min(2,st.gm)*100)}%</em><i class="ar"></i></button></div>`:''}<div class="stats">${TS.map(([k,n,f])=>`<div><span>${n}</span><b>${f(st)}</b></div>`).join('')}</div>`);if($('#stg')){$('#dt .sheet').classList.add('sdf');$('#stg').onclick=()=>{sfx('ui');shinPop()}}};/* 神格の説明は、ここからいつでも開ける（第6版で、出陣の画面の丸いボタンから移した） */
function rEq(st){const w=WT[st.wt],K=kpS();$('#pg').className='eq'+(S.eqBig?' wide':'');const list=S.inv.filter(i=>fits(i,fil)).sort((a,b)=>(isEq(b)-isEq(a))||b.r-a.r||(b.aw||0)-(a.aw||0)||(b.t||0)-(a.t||0)||ilv(b)-ilv(a));const junk=sellList(S.sell||{0:1,1:1}),d=gainReady(),dm=d?null:MQ.more();
  const sl=([k,n])=>{const i=eqItem(k);return`<button class="slot ${i?'r'+i.r:''} ${i&&i.aw>3?'sj':i&&i.t?'ten':''} ${k==='x'?'sx':''} ${fil===k?'sel':''}" data-f="${k}"><small>${n}</small>${i&&i.sp?`<b class="spb">${spn(i.sp)}</b>`:''}${i?`<img src="${iicon(i)}" alt="${iname(i)}"><q>${rn(i)}</q>${MQ.has(i)?'<b class="mqb" aria-label="自分で選んだ">選</b>':''}`:k==='x'?'<b>超</b>':''}</button>`};
  const n1=CB.map(c=>({c,h:hvJ(JP(c.a))+hvJ(JP(c.b)),o:hvJ(JP(c.a))?JP(c.b):JP(c.a)})).find(x=>x.c.u&&x.h===1&&KR.can(x.o,-1)); // あと1つで完成する合体技
  const rd=CB.filter(c=>S.jdex[JP(c.a)]&&S.jdex[JP(c.b)]).length;
  $('#pg').innerHTML=`<header><h1>装備</h1><span>鋼 <b>${fmt(S.steel)}</b></span></header>${kpH(K,0)}
  <div class="doll ${d||dm?'':'sgk'}"><div class="col">${SLOTS.slice(0,3).map(sl).join('')}</div><button class="mid" id="pwb">${d||dm?'':'<em class="seal">最強</em>'}<img src="art/h0.webp" alt="カイ"><small>強さをくわしく</small></button><div class="col">${SLOTS.slice(3,6).map(sl).join('')}</div>${S.inv.some(i=>i.aw>3)?sl(SLOTS[6]):''}</div>
  ${(()=>{const kn=awKinds();if(kn.length>1)return`<button id="awk" class="awg awm"><span>${kn.slice(0,4).map(j=>`<img src="${iicon(supOf(j)||S.inv.find(x=>x.j===j))}" alt="">`).join('')}</span><b>まとめて覚醒<small>${kn.length}種を、一度に重ねる</small></b></button>`;const a=S.inv.filter(canAw).sort((a,b)=>isEq(b)-isEq(a)||(b.aw||0)-(a.aw||0))[0];const su=a&&supOf(a.j);if(su){const q=S.inv.filter(x=>x!==su&&x.j===su.j).reduce((t,x)=>t+spPts(x),su.px||0);return`<button id="awk" class="awg spg"><span><img src="${iicon(su)}" alt=""><i>＋</i><img src="${iicon(S.inv.find(x=>x!==su&&x.j===su.j))}" alt=""></span><b>${SJ[su.j][0]}に、重ねる<small>${q>=SPN?`${spn((su.sp||0)+(q/SPN|0))}になる`:`${spn((su.sp||0)+1)}まで　${q} / ${SPN}`}</small></b></button>`}return a?`<button id="awk" class="awg"><span><img src="${iicon(a)}" alt=""><i>＋</i><img src="${iicon(a)}" alt=""></span><b>${J[a.j].n.replace(/^.*「|」$/g,'')}が、覚醒できる<small>${a.aw===3?`超神器「${SJ[a.j][0]}」が生まれる`:jw(awTx(a,(a.aw||0)+1))}</small></b></button>`:''})()}
  <div class="chips">${HH.some((_,i)=>hhN(i))?`<button id="hhb" class="hqb ${st.hhs.length?'on':''}"><span class="hqi">${[0,1].map(z=>{const h=st.hhs[z];return h?`<i class="${h.sup?'sp':''}"><img src="art/z${h.i}.webp" alt="">${h.sup?'<u>超</u>':''}</i>`:'<i class="em">＋</i>'}).join('')}</span><span class="hqt">秘宝 ${st.hhs.length}/2<b>${st.hhs.length?st.hhs.map(h=>HH[h.i].n).join('・'):'つけていない'}</b></span></button>`:''}<button id="cbb" class="${st.cb.length?'on':''}">合体技<b>${st.cb.length?st.cb.map(c=>c.n).join('・'):rd?'組める！':n1?'あと1つで完成':'なし'}</b>${st.cb.length&&st.cb[0].u?`<em>${st.cb[0].u}</em>`:!st.cb.length&&!rd&&n1?`<em>「${n1.c.n}」　${n1.c.u}</em>`:''}</button>${st.res.length?`<button id="stb" class="on">宿る技<b>${st.res.length}つ</b></button>`:''}${tsCnt()||S.tse!=null?`<button id="tsz" class="${TS0()!=null?'on':''}">太刀筋<b>${TS0()!=null?KY.TS[TS0()].n:'着けていない'}</b></button>`:''}${S.clear[5]||S.seek?`<button id="sk" class="${S.seek?'on':''}">探しもの<b>${S.seek?[0,1,2].map(i=>i<(S.seek.n||0)?'◆':'◇').join(''):'えらぶ'}</b></button>`:''}</div>
  ${KR.strip(S.area,S.dg)}
  <p class="ttl"><span><b>${SLOTS.find(x=>x[0]===fil)[1]}</b><em class="stl">鋼 <b>${fmt(S.steel)}</b></em>${fil==='w'?w.tip:fil==='x'?'どの超神器でも、ここに追加で持てる':''}</span><button id="ibg" class="ibg">${S.eqBig?'もとにもどす':'一覧を広げる'}</button></p>
  <div class="inv">${list.map(i=>card(i,{up:!isEq(i)&&kpPut(i,fil).v>K.v*1.01})).join('')||(fil==='x'?'<p>神器を4回覚醒させると、ここに入る</p>':'<p>まだ持っていない</p>')}</div>
  <div class="act"><button id="jk">まとめて売る<small>${junk.length}個</small></button>${d?`<button id="bst" class="pri">${GRE?EL[GRE].n+'の武器に着替える':'いちばん強くする'}<small>${kpT(d.A,d.B)||'強くなる'}</small></button>`:dm?`<button id="bst">選んだ神器も替える<small>${kpT(dm.A.K,dm.B.K)||'強くなる'}</small></button>`:`<button id="bok" class="bok"><i>✓</i><span>いまが最強！<small>出陣画面へ</small></span></button>`}</div>`;
  kpA();KR.bind($('#pg'),S.area);$('#pg').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{sfx('ui');fil=b.dataset.f;render()});if($('#sk'))$('#sk').onclick=seek;if($('#tsz'))$('#tsz').onclick=()=>{sfx('ui');tsPop()};$('#ibg').onclick=()=>{sfx('ui');S.eqBig=!S.eqBig;save();render()};
  $('#pg').querySelectorAll('.it').forEach(e=>e.onclick=()=>detail(S.inv.find(i=>i.id==e.dataset.id),fil));
  $('#pwb').onclick=stPop;
  if($('#stb'))$('#stb').onclick=()=>pop(`<h2 class="ph">身に宿る技</h2><p class="lead">重なった超神器は、装備しなくても技が出続ける</p><div class="grl">${st.res.map(i=>`<div><img src="${iicon(i)}" class="sji" alt=""><span><b>${JI.nm(i)}・${spn(i.sp)}</b>${jw(JI.d({j:i.j,aw:i.sp>1?4:2}))}</span></div>`).join('')}</div>`);
  if($('#hhb'))$('#hhb').onclick=()=>hhSheet();$('#cbb').onclick=()=>combPop(st);
  if($('#awk'))$('#awk').onclick=()=>awKinds().length>1?awAll():awaken(S.inv.filter(canAw).sort((a,b)=>isEq(b)-isEq(a)||(b.aw||0)-(a.aw||0))[0]);
  if($('#bok'))$('#bok').onclick=()=>{sfx('ui');home()};if($('#bst'))$('#bst').onclick=()=>MQ.strong();$('#jk').onclick=()=>{sfx('ui');sellPop()}}
// まとめて売る: レア度を選ぶ。拾った瞬間に売る設定も、ここ
function sellPop(dn){const q=S.sell=S.sell||{0:1,1:1},a=S.asell=S.asell||{},L=sellList(q),v=L.reduce((x,i)=>x+salv(i),0),ct=r=>sellList({[r]:1}).length;
  const o=pop(`<h2 class="ph">まとめて売る</h2><div class="slg"><span></span><small>いま売る</small><small>拾ったら<br>すぐ売る</small>${[...(ch2()||S.inv.some(i=>i.t)?['t']:[]),3,2,1,0].map(r=>`<b style="--c:${r==='t'?'#ff9ad8':RAR[r].c}">${r==='t'?'天':RAR[r].n}<small>${ct(r)}個</small></b><button data-q="${r}" class="${q[r]?'on':''}" aria-label="${r==='t'?'天':RAR[r].n}をいま売る" aria-pressed="${!!q[r]}"><i></i></button><button data-a="${r}" class="au ${a[r]?'on':''}" aria-label="${r==='t'?'天':RAR[r].n}を拾ったらすぐ売る" aria-pressed="${!!a[r]}"><i></i></button>`).join('')}</div>
  <p class="lead">装備中・鍵つき・神器・各属性で一番強い武器は、売らずに残す。${Object.values(a).some(Boolean)?'いまより強い装備も、自動では売らない':''}</p>
  ${dn?`<p class="now sdn">鋼 +${fmt(dn)}</p>`:''}<button id="slb" class="pri big" ${L.length?'':'disabled'}>${L.length}個を売る<small>鋼 +${fmt(v)}</small></button>`);
  o.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q[b.dataset.q]=q[b.dataset.q]?0:1;sfx('ui');save();sellPop()});o.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{a[b.dataset.a]=a[b.dataset.a]?0:1;sfx('ui');save();sellPop()});
  $('#slb').onclick=()=>{const b=$('#slb');if(L.some(i=>i.r>=3)&&!b.dataset.s){b.dataset.s=1;b.innerHTML=`${L.some(i=>i.t)?'天':'極'}もまとめて売る<small>もう一度押すと、売る</small>`;return}const D=new Set(L);S.inv=S.inv.filter(i=>!D.has(i));S.steel+=v;sfx('forge');sfx('drop',2);save();sellPop(v)};
}
/* ===== 黄金狸の福引 ===== */
/* 合戦で福玉をもらった事がある人に、本編の福引が開いた時、1度だけ知らせる（第18版）。
   出すのは、師匠の声・会得の札・神器の演出がおわって、出陣の画面で落ち着いた時だけ。見るだけでは、福玉はへらない。リベンジの途中と、合戦の仲間を狩りに来た途中は、出さない（つぎの機会まで待つ） */
const FKI={
 q:()=>!S.fki&&!S.gin&&!S.rv&&gOn()&&(S.gy||0)>0&&Object.keys(YM.gs().clr||{}).length>0&&!YM.y(),
 soon(){setTimeout(()=>{if(!g&&scr==='menu'&&tab==='home'&&FKI.q()&&[...document.querySelectorAll('.ov,#gate,#cut,#say,#dlg')].every(e=>e.hidden))FKI.show()},650)},
 show(){sfx('ui');const ok=()=>{S.fki=1;save();o.hidden=true},/* 答えた時に印を付ける。読む前に落ちた人には、つぎに一度だけ出る */o=popK(`<div class="gop fki"><img src="art/k0.webp" alt="黄金狸" onerror="this.hidden=true"><h2 class="ph"><u>合戦で集めた福玉が</u><u>使えるようになった！</u></h2><p><u>黄金狸の福引を</u><u>のぞいてみる？</u></p><p class="gon">いまの福玉<b>${(S.gy||0).toLocaleString()}個</b></p><button class="cta" id="fkY"><b>のぞく</b></button><button class="txt" id="fkN">あとで</button></div>`),no=()=>{ok();if(scr==='menu')render();note('右上の≡ → 福引')};
  $('#fkY').onclick=()=>{sfx('ui');ok();home('ga')};$('#fkN').onclick=()=>{sfx('ui');no()};o.onclick=e=>{if(e.target===o)no()}}};
function gOpen(){S.gin=1;const c=Object.values(S.clear).reduce((a,b)=>a+b,0)+nJ(),n=Math.min(20,c)*30,h0=S.gy||0;addGy(n,'はじめの贈りもの');save();render();sfx('jingi');
  const o=pop(`<div class="gop"><img src="art/k0.webp" alt="黄金狸"><h2 class="ph">黄金狸の福引</h2><p>腹の宝と、福玉をとりかえっこ</p><p class="gon">これまでの討伐のぶん<b>福玉 ${n}個</b>${h0?`<small>福玉 ${h0.toLocaleString()} → ${S.gy.toLocaleString()}</small>`:''}</p><button class="pri big" id="gog">${S.fki?'受け取る':'のぞいてみる'}</button></div>`);$('#gog').onclick=()=>{o.hidden=true;tab='ga';render()}}
const gTb=()=>`<table class="gtb"><caption>レア度別提供割合</caption>${GR.map(x=>`<tr style="--c:${x.c}"><th>${x.n}</th><td>${+(x.p*100).toFixed(2)}%</td></tr>`).join('')}</table>`;
function rGa(){const h=S.gy||0,fr=gFree();$('#pg').className='ga';$('#pg').innerHTML=`<header><h1>福引</h1><button id="gyk">福玉 <b>${h.toLocaleString()}</b><i>貯め方</i></button></header>
  <div class="gst"><img class="gs" src="art/gs.webp" alt=""><div class="gsp"><div>${[0,1].map(()=>JP2().map(j=>`<img src="${iicon({j,aw:4})}" alt="">`).join('')).join('')}</div></div>${[0,1,2,0,1].map((k,i)=>`<img class="gob" src="art/o${k}.webp" alt="" style="left:${[4,82,70,14,50][i]}%;top:${[46,40,66,72,30][i]}%;--w:${-i*.7}s">`).join('')}<img class="gk" src="art/k0.webp" alt="黄金狸"><p>腹の宝と、福玉をとりかえっこ</p></div>
  <button id="gr" class="gpl">${GR.map(x=>`<span style="--c:${x.c}">${x.n}<b>${+(x.p*100).toFixed(2)}%</b></span>`).join('')}<em>提供割合</em></button>
  ${moHas()?(m=>`<button id="gpu" class="gpu"><img src="${iicon({j:m.j,aw:4})}" alt=""><span><small>今月の神器</small><b>${J[m.j].n}</b></span><em>${MPU}倍<br>出やすい</em></button>`)(moCur()):''}<div class="gyb2"><button id="g1" class="${fr?'fre':''}" ${fr||h>=GC1?'':'disabled'}><b>1回</b><span>${fr?'今日は無料':'福玉 120個'}</span></button><button id="g10" class="pri" ${h>=GC10?'':'disabled'}><em>10回目は神器確定</em><b>10連</b><span>${h>=GC10?'福玉 1,200個':`福玉 1,200個　あと${(GC10-h).toLocaleString()}個`}</span></button></div>
  <p class="gce">あと<b>${GCE-(S.gce||0)}回</b>以内に、超神器が必ず出る</p><button id="gx" class="txt">ほしい神器を、えらんで交換する</button><button id="shp" class="shp">福玉を手に入れる<small>${!TM?'貯め方を見る':S.pass&&Date.now()<S.pass.u?`30日の福袋　のこり${Math.ceil((S.pass.u-Date.now())/864e5)}日`:'お店'}</small></button>`;$('#shp').onclick=shop;
  $('#gyk').onclick=gyPop;if($('#gpu'))$('#gpu').onclick=()=>{sfx('ui');jPop(moCur().j)};$('#gr').onclick=()=>{sfx('ui');ratePop()};$('#g1').onclick=()=>pull(1);$('#g10').onclick=()=>pull(10);$('#gx').onclick=()=>{sfx('ui');tab='dex';dxT='j';render()}}
const JP2=()=>ch2()?JK:J1;
function ratePop(){const ks=JP2(),f=x=>(x*100).toFixed(x<.01?3:2)+'%',PL=PUL(),W=ks.length+PL.reduce((a,x)=>a+x[1],0),ps=GR[0].p/W,pj=GR[1].p/W,row=(j,s)=>`<div><img src="${iicon({j,aw:s?4:0})}" alt=""><span><b>${JI.nm({j,aw:s?4:0})}</b>${jw(JI.d({j,aw:s?4:0}))}</span></div>`;
  pop(`<h2 class="ph">提供割合</h2>${gTb()}<p class="lead">10連の10回目だけは、超神器 ${+(GR[0].p*100).toFixed(2)}%、神器 ${+((1-GR[0].p)*100).toFixed(2)}%</p>
  ${PL.length?`<h3 class="gh" style="--c:#2f6f9a">出やすい神器<small>${PL.length}種</small></h3>${PL.map(([j,w])=>`<p class="lead">${J[j].mo?'今月の神器':'期間限定（'+EV.to.slice(5).replace('-','/')+'まで）'}　超神器 ${f(ps*w)}、神器 ${f(pj*w)}（ほかの1種の${w}倍）</p><div class="grl">${row(j,1)}${row(j)}</div>`).join('')}`:''}<h3 class="gh" style="--c:${GR[0].c}">超神器<small>${ks.length}種　それぞれ ${f(ps)}</small></h3><div class="grl">${ks.map(j=>row(j,1)).join('')}</div>
  <h3 class="gh" style="--c:${GR[1].c}">神器<small>${ks.length}種　それぞれ ${f(pj)}</small></h3><div class="grl">${ks.map(j=>row(j)).join('')}</div>
  <h3 class="gh" style="--c:${GR[2].c}">極<small>武器 2/7、護符 2/7、兜・鎧・靴 各1/7</small></h3><p class="lead">いまの強さに合った、極の装備がひとつ出る${ch2()?'。5つに2つは、さらに強い「天」の装備になる':''}</p>
  <ul class="gnt"><li>超神器が出ないまま${GCE}回引くと、${GCE}回目は必ず超神器（どれが出るかは、${PL.length?'上の超神器どうしの割合と同じ比':`${ks.length}種が同じ割合`}）。いま ${S.gce||0}回目まで引いた</li><li>それまでは、何回引いても割合は変わらない</li><li>1日1回の無料も同じ割合で、回数にも数える</li><li>上にない物は出ない</li></ul>`)}
// お店: アプリ版ではAppleのアプリ内課金につなぐ。いまは売っていない。テストプレイでだけ、お金なしで買う流れを試せる
// 値段と個数は案（オーナーが決める）。どれも、福引を1回以上引ける個数にする
/* 値段 GC1・GC10・GCE・GEX は data.js */
const SHOP=[{id:'g1',n:120,y:480},{id:'g3',n:360,y:1400},{id:'g10',n:1200,y:4000},{id:'g26',n:3120,y:10000}],yen=y=>y.toLocaleString()+'円';
// 太刀筋（見た目だけ）。中身を見てから買える。くじではない
const tsShop=k=>({id:'ts'+k,k,y:KY.YEN,t:`太刀筋「${KY.TS[k].n}」`,s:'斬った跡の見た目。強さは変わらない'});
// 年齢ごとの、ひと月に買える上限（null＝なし）
const AGE=[['12歳まで',3000],['13〜15歳',5000],['16〜17歳',10000],['18歳から',null]],mon=()=>today().split('-').slice(0,2).join('-'),spent=()=>(S.buy||[]).filter(b=>b.d.startsWith(mon()+'-')).reduce((a,b)=>a+b.y,0),lim=()=>S.age==null?null:AGE[S.age][1];
function shopBuy(p){if(p.k!=null){S.tsd=Object.assign({},S.tsd,{[p.k]:3});S.tse=p.k}else if(p.id==='st'){S.st1=1;addGy(600,'はじめての福袋',1);S.tk=(S.tk||0)+1}else if(p.id==='pass'){const now=Date.now();S.pass={u:Math.max(now,(S.pass&&S.pass.u)||0)+30*864e5,d:null};passDay()}else addGy(p.n,'福玉を買った',1);S.buy=(S.buy||[]);S.buy.unshift({id:p.id,y:p.y,d:today(),t:p.t,test:!!TM});S.buy.length=Math.min(S.buy.length,60);save();sfx('jingi')}
function passDay(){if(!S.pass||Date.now()>=S.pass.u||S.pass.d===today())return 0;S.pass.d=today();addGy(50,'30日の福袋');save();return 1}
function shop(){sfx('ui');if(!TM)return gyPop();if(S.age==null)return ageAsk();const act=S.pass&&Date.now()<S.pass.u,pr=n=>n>=GC10?`10連${Math.floor(n/GC10)}回${n%GC10>=GC1?`と、1回が${Math.floor(n%GC10/GC1)}回`:''}ぶん`:`福引${Math.floor(n/GC1)}回ぶん`,L=[...(S.st1?[]:[{id:'st',y:610,t:'はじめての福袋',s:'福玉600個（福引5回ぶん）と、好きな神器1つと交換できる札。買えるのは1回だけ',c:'hot'}]),{id:'pass',y:1220,t:'30日の福袋',s:act?`のこり${Math.ceil((S.pass.u-Date.now())/864e5)}日。買うと30日のびる`:'30日間、遊びに来た日に福玉50個（全部で1,500個まで）'},...SHOP.map(p=>({...p,t:'福玉 '+p.n.toLocaleString()+'個',s:pr(p.n)}))];
  const li=lim(),sp=spent(),o=pop(`<h2 class="ph">お店</h2><p class="lead">テストプレイ中：お金はかからない。買う流れを試せる</p>${li!=null?`<p class="lead">今月は ${yen(sp)} ／ 上限 ${yen(li)}（${AGE[S.age][0]}）</p>`:''}<div class="shl">${L.map((p,i)=>`<div class="shi ${p.c||''}"><span><b>${p.t}</b><small>${p.s}</small></span><button data-i="${i}">${yen(p.y)}</button></div>`).join('')}</div><h3>見た目　${KY.YEN}円ずつ</h3><div class="tsg">${[24,25,26,27].map(k=>`<button data-ts="${k}" class="${tsN(k)?'on':''}" aria-label="${KY.TS[k].n}"><canvas></canvas><em>${tsN(k)?'持っている':KY.TS[k].n}</em></button>`).join('')}</div><p class="lead">福玉は遊んでも貯まる。主の秘宝と、大物・催しの太刀筋は、お金では手に入らない。</p><div class="row"><button id="shr">提供割合</button><button id="shh">買った記録</button></div><button class="txt" id="sha">年齢を選びなおす</button>`);
  $('#shr').onclick=ratePop;$('#shh').onclick=buyLog;$('#sha').onclick=ageAsk;o.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>buyAsk(L[+b.dataset.i]));o.querySelectorAll('[data-ts]').forEach(b=>{tsPlay(b.firstChild,+b.dataset.ts,true);b.onclick=()=>{tsK=+b.dataset.ts;tsPop()}})}
function ageAsk(){const o=pop(`<h2 class="ph">年齢を教えてください</h2><p class="lead">買いすぎを防ぐため、年齢ごとに、ひと月の上限があります</p><div class="mn">${AGE.map(([n,y],i)=>`<button data-ag="${i}">${n}<small>${y==null?'上限なし':'ひと月 '+yen(y)+'まで'}</small></button>`).join('')}</div>`);o.querySelectorAll('[data-ag]').forEach(b=>b.onclick=()=>{S.age=+b.dataset.ag;save();shop()})}
function buyAsk(p){const li=lim(),ov=li!=null&&spent()+p.y>li;pop(ov?`<h2 class="ph">今月の上限をこえます</h2><p class="lead">${AGE[S.age][0]}の上限は、ひと月 ${yen(li)}。今月は ${yen(spent())} 使いました。来月になると、また買えます</p><div class="row"><button class="pri" id="by0">お店にもどる</button></div>`:`<h2 class="ph">買う前の確認</h2><div class="shi"><span><b>${p.t}</b><small>${p.s}</small></span><b class="byy">${yen(p.y)}</b></div>${S.age<3?'<p class="lead byg">買う前に、おうちの人に見せて「いいよ」と言ってもらってください</p>':''}<p class="lead">${p.k!=null?'買った見た目は、ずっと使えます':'買った福玉は、期限なしで使えます'}</p><div class="row"><button id="by0">やめる</button><button class="pri" id="by1">テストで買う</button></div>`);$('#by0').onclick=shop;if($('#by1'))$('#by1').onclick=()=>{shopBuy(p);pop(`<h2 class="ph">買いました（テスト）</h2><p class="pmr"><b>${p.t}</b></p><p class="lead">${p.k!=null?'もう着けている。次の戦いから、斬った跡が変わる':`福玉 ${(S.gy||0).toLocaleString()}個${S.tk?`　交換札 ${S.tk}枚`:''}`}</p><div class="row"><button id="by0">お店</button><button class="pri" id="byg">${p.k!=null?'出陣の画面へ':'福引へ'}</button></div>`);$('#by0').onclick=shop;$('#byg').onclick=()=>{$('#dt').hidden=true;tab=p.k!=null?'home':'ga';render()}}}
function buyLog(){pop(`<h2 class="ph">買った記録</h2><p class="lead">福玉 ${(S.gy||0).toLocaleString()}個のうち、買ったぶん ${(S.gyp||0).toLocaleString()}個。使う時は、買ったぶんから先に減る</p><div class="gyl2">${(S.buy||[]).slice(0,30).map(b=>`<p><span>${b.d.slice(5).replace('-','/')}　${b.t||b.id}</span><b>${yen(b.y)}</b></p>`).join('')||'<p>まだない</p>'}</div><div class="row"><button class="pri" id="by0">お店にもどる</button></div>`);$('#by0').onclick=shop}
function gyPop(){sfx('ui');pop(`<h2 class="ph">福玉　<b class="gyn">${(S.gy||0).toLocaleString()}個</b></h2><div class="gyw">${[['今日の1勝目','毎日、はじめて主を討った時','+20'],['無料の福引','毎日','1回'],['今週の大物',omAll()?`並${OGY[0]}・上${OGY[1]}、極＋は1つ${OPG}`:'「並」を討つと','+'+(omAll()?OGY[0]+OGY[1]+OPG*OPM:OGY[0])],...(moHas()&&moS(moCur()).c<9?[['今月の主','段をはじめて越えた時（一・三・五・七・九の段）','+60〜']]:[]),['危険度をはじめて越える','5・10・15…は、+100','+30'],['はじめての神器','1種ごとに','+30'],[`レベル${MAXLV+1}から先`,'10上がるごとに','+30'],['余った神器を手ばなす','覚醒しているほど多い','+30〜'],...(YM.on()?[[YM.N,'初勝利・星の更新・おつとめなど。残高は共通','+5〜']]:[]),['おかえり','5日より長く休んだあと','+'+GC1],...(TM?[['30日の福袋','遊びに来た日に','+50']]:[])].map(x=>`<div><span><b>${x[0]}</b>${x[1]}</span><em>${x[2]}</em></div>`).join('')}</div><h3 class="gh" style="--c:#7dffb0">受け取りの記録</h3><div class="gyl2">${(S.gyh||[]).slice(0,12).map(x=>`<p><span>${x.d.slice(5).replace('-','/')}　${x.w}</span><b class="${x.n<0?'mi':''}">${x.n>0?'+':''}${x.n}</b></p>`).join('')||'<p>まだない</p>'}</div>`)}
const FR=[],gDraw=sure=>{const x=FR.length?FR.shift():TM&&TM.gr?TM.gr===3?0:TM.gr===2?GR[0].p+1e-9:R()<.1?0:R():R(),ks=JP2(),lv=Math.max(S.lv,S.hi||0);if(x<GR[0].p)return Object.assign(makeItem(lv,4,{j:gPick(ks)}),{aw:4});if(sure||x<GR[0].p+GR[1].p)return makeItem(lv,4,{j:gPick(ks)});return makeItem(lv,3)};
let gBusy=false;
// 福引の値段（1回・10連）と天井：超神器が出ないまま GCE 回引くと、最後の1回は必ず超神器（出たら0にもどる）。割合の表示（ratePop）と同じ数を使う
const gRoll=(n,rnd)=>Array.from({length:n},(_,i)=>{const c=S.gce=(S.gce||0)+1,it=c>=GCE?Object.assign(makeItem(Math.max(S.lv,S.hi||0),4,{j:gPick(JP2())}),{aw:4}):gDraw(n===10&&i===9);if(it.aw>3)S.gce=0;return it});
async function pull(n){if(gBusy)return;const fr=n===1&&gFree(),c=fr?0:n===1?GC1:GC10;if((S.gy||0)<c)return;gBusy=true;audio();if(fr)S.gfd=today();else addGy(-c,'福引');
  const rk=it=>it.aw>3?5:it.r,L=gRoll(n).sort((a,b)=>rk(a)-rk(b)),old=L.map((it,i)=>!!it.j&&(S.jdex[it.j]>0||L.slice(0,i).some(x=>x.j===it.j))),hs=L.map((it,i)=>it.aw>3&&(!!supOf(it.j)||L.slice(0,i).some(x=>x.j===it.j&&x.aw>3)));for(const it of L){it.nw=1;S.inv.push(it);if(it.j)gotJ(it.j);if(it.aw>3)gotS(it.j)}save();
  // 玉の色は、中身のいちばん良いものを必ず指す（金＝神器、虹＝超神器）。朱や黒から化けることもある
  const top=rk(L[n-1]),C=['#ff5a3a','#ffd85a','#9ff6ff'],lie=top>4&&R()<.35,seq=top<4?[0,0,0]:top<5?(R()<.5?[0,0,1]:[0,1,1]):lie?[0,0,0]:[0,1,2],o=$('#pro');
  let skip=false,tap=null;const w=ms=>skip?Promise.resolve():new Promise(f=>{const t=setTimeout(f,ms);tap=()=>{clearTimeout(t);f()}}),vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
  o.onpointerdown=o.onpointerup=o.onpointermove=o.onpointercancel=null;o.className='ov gx';o.style.setProperty('--c',C[0]);
  o.innerHTML=`<img class="gs" src="art/gs.webp" alt=""><div class="ggl"></div><img id="gtk" src="art/k0.webp" alt="黄金狸"><div id="gor"></div><div id="gbg"></div><canvas id="gcv"></canvas><p class="gsy">さあ、引いた引いた！</p><div class="gfl"></div><button class="txt" id="gsk">とばす</button>`;o.hidden=false;mood='quiet';
  const F=gfx($('#gcv')),tk=$('#gtk'),say=t=>$('#pro .gsy').textContent=t,fl=c=>{const e=$('#pro .gfl');e.style.background=c||'#fff';e.classList.remove('on');void e.offsetWidth;e.classList.add('on')},pose=k=>{tk.src='art/k'+k+'.webp';tk.classList.remove('pn');void tk.offsetWidth;tk.classList.add('pn')},mx=F.W/2,tr=()=>{const a=o.getBoundingClientRect(),b=tk.getBoundingClientRect();return[b.left-a.left+b.width/2,b.top-a.top,b.width,b.height]};
  o.onclick=e=>{if(!e.target.closest('button'))tap&&tap()};$('#gsk').onclick=()=>{skip=true;tap&&tap()};
  sfx('ui');F.paper(26,['#ffd85a','#ff5a4a','#fff']);await w(650);say('');
  for(let i=0;i<3;i++){const k=seq[i],[x,y,a,h]=tr();pose(1);o.style.setProperty('--c',C[k]);o.dataset.b=i+1;tone(150,46,.34,.95,'sine');noise(.1,.5,900,200);if(i&&k>seq[i-1]){sfx(k>1?'awaken':'lv');fl(C[k]);F.shake(13);vib(30)}F.ring(x,y+h*.62,C[k],230+i*80,.6);F.burst(x,y+h*.62,18+i*12,[C[k],'#fff'],300+i*130);F.shake(5+i*3);await w(370)}
  pose(2);const t0=performance.now();say(top>3&&!lie?'腹が……光る！？':'ふくらむ、ふくらむ……');const grow=top>4?1250:top>3?950:650;F.emit(()=>{const[x,y,a,h]=tr(),q=Math.min(1,(performance.now()-t0)/grow);F.suck(x,y+h*.6,2,C[seq[2]]);F.shake(q*9);tk.style.setProperty('--s',1+q*.28)});for(let i=0;i<6;i++){tone(170+i*70,190+i*85,.16,.12,'sawtooth');await w(grow/6)}F.emit(null);tk.style.setProperty('--s',1);
  if(lie){pose(0);o.style.setProperty('--c','#3a2a44');o.dataset.b=0;tone(300,90,.5,.2,'triangle');say('……あれ？');await w(900);say('');await w(500);for(let i=0;i<3;i++){F.bolt(mx+rnd(-60,60),F.H*.5,'#9ff6ff');sfx('zap');fl('#9ff6ff');await w(130)}o.style.setProperty('--c',C[2]);o.dataset.b=3;sfx('awaken');F.shake(22);vib([40,40,120]);say('！！！')}else if(top>3){o.classList.add('blk');say('');await w(330);o.classList.remove('blk')}
  pose(3);fl();sfx('boom');sfx('brk');sfx('lv');vib(60);{const[x,y,a,h]=tr(),cc=top>4?['#9ff6ff','#ff9ad8','#ffe08a','#fff','#b8a0ff']:top>3?['#ffd85a','#fff3b0','#ff9a3a']:['#ff9a4a','#ffd85a'];F.shake(top>4?26:14);F.fount(x,y+h*.28,top>3?170:90,cc,1250);F.ring(x,y+h*.28,'#fff',420,.7);let f=0;F.emit(()=>{if(f++%2===0)F.fount(x,y+h*.28,3,cc,1150)})}
  // 玉が飛び出し、盤にならぶ
  const gr=$('#gor'),cw=Math.min(F.W-28,372)/4,gy=F.H*.2,pos=i=>n===1?[mx,F.H*.4]:[mx+((i%4)-(i>7?1:1.5))*cw,gy+(i/4|0)*cw*1.12],[tx,ty,,th]=tr(),sk=L.map(it=>rk(it)>4?R()<.55?3:2:rk(it)>3?R()<.4?0:1:0);
  gr.innerHTML=L.map((it,i)=>`<div class="gp" style="left:${tx}px;top:${ty+th*.25}px;width:${n===1?150:cw*.84}px"><img src="art/o${sk[i]}.webp" alt=""></div>`).join('');const O=[...gr.children];await w(60);
  for(let i=0;i<n;i++){const[x,y]=pos(i);O[i].classList.add('fly');O[i].style.left=x+'px';O[i].style.top=y+'px';tone(420+i*50,620+i*50,.08,.1,'triangle');await w(n>1?70:120)}F.emit(null);tk.classList.add('out');o.classList.add('brd');await w(560);
  const hot=async(i,it)=>{ // 一つずつ、真ん中へ
    const e=O[i],s=it.aw>3;e.classList.add('gmd');e.style.left=mx+'px';e.style.top=F.H*.4+'px';o.classList.add('foc');tone(90,70,.4,.5,'sine');await w(360);const im=e.firstChild;
    if(sk[i]===0){e.classList.add('wob');say('ん……？');await w(420);e.classList.remove('wob');im.src='art/o1.webp';sfx('lv');fl('#ffd85a');F.burst(mx,F.H*.4,70,['#ffd85a','#fff'],620);say('化けた！');await w(420)}
    if(s&&sk[i]===3){for(let q=0;q<3;q++){e.classList.remove('bt');void e.offsetWidth;e.classList.add('bt');tone(62,36,.3,.95,'sine');F.ring(mx,F.H*.4,'#ff2a3a',150+q*70,.5);F.shake(6+q*5);vib(40);await w(430)}im.src='art/o2.webp';fl('#9ff6ff');sfx('awaken')}
    say('');e.classList.add('wob');o.style.setProperty('--c',s?C[2]:C[1]);F.emit(()=>F.suck(mx,F.H*.4,s?5:3,s?pick(['#9ff6ff','#ff9ad8','#ffe08a']):'#ffd85a'));sfx('warn');await w(s?800:480);F.emit(null);e.style.visibility='hidden'};
  const big=async(it,was,dup)=>{const s=it.aw>3,e=$('#gbg'),el=EL[it.el||0].g,cc=s?['#9ff6ff','#ff9ad8','#ffe08a','#fff']:['#ffd85a','#fff',el];e.className='on '+(s?'sup':'');e.style.setProperty('--e',el);
    e.innerHTML=`${s?'<img class="gs" src="art/c3.webp" alt="">':'<div class="rays"></div>'}<div class="gic sil"><img src="${iicon(it)}" alt=""></div><div class="gnm"></div>`;F.speed(s?1:.7);F.shake(6);await w(s?700:360);
    if(s){o.classList.add('blk');tone(50,30,.8,.9,'sine');await w(300);o.classList.remove('blk');for(let q=0;q<4;q++){F.bolt(mx+rnd(-90,90),F.H*.4,q%2?'#ff9ad8':'#9ff6ff');sfx('zap');await w(70)}}
    fl();e.querySelector('.gic').classList.remove('sil');F.speed(s?.5:.25);F.shake(s?34:18);vib(s?[60,40,60,40,220]:[50]);F.burst(mx,F.H*.38,s?240:120,cc,s?1250:820);F.ring(mx,F.H*.38,'#fff',s?560:380,.7);F.ring(mx,F.H*.38,cc[0],s?430:280,.9);if(s){sfx('awaken');sfx('ult');sfx('brk');F.paper(80,cc)}else{sfx('jingi');sfx('cut',3)}
    e.querySelector('.gnm').innerHTML=`<strong>${s?'超神器':'神器'}</strong><h2>${JI.nm(it)}</h2><p>${jw(JI.d(it))}</p><em>${s?dup?'すでに持つ超神器に、重ねられる！':'はじめての超神器':was?'ふたたび　重ねて強くなる':'はじめて手に入れた'}</em>`;
    const at=performance.now();await new Promise(f=>{const t=setTimeout(f,s?5600:2700);tap=()=>{if(performance.now()-at<(s?900:260))return;clearTimeout(t);f()}});e.className='';e.innerHTML='';F.speed(0)};
  for(let i=0;i<n;i++){const it=L[i],e=O[i],k=rk(it);if(k>3){if(!skip||k>4)await hot(i,it);if(!skip||k>4)await big(it,old[i],hs[i]);o.classList.remove('foc')}const[x,y]=pos(i);e.className='gp gcd';e.style.cssText=`left:${x}px;top:${y}px;width:${n===1?150:cw*.84}px`;e.innerHTML=card(it);if(!skip||k>3){sfx('drop',it.r);F.burst(x,y,k>4?50:k>3?30:12,[rc(it),'#fff'],k>3?420:240)}await w(n>1?k>3?220:85:200)}
  for(const it of L)delete it.nw;const d=gainReady(),nj=L.filter(i=>i.j&&!(i.aw>3)).length,nsu=L.filter(i=>i.aw>3).length,ks=[...new Set(L.filter(i=>i.j&&canAw(i)).map(i=>i.j))];$('#gsk').remove();say('');O.forEach((e,i)=>e.firstChild.onclick=()=>{const t=L[i];pop(`<div class="dh"><img src="${iicon(t)}" alt=""><div><small class="lead">${t.aw>3?'超神器':t.t?'天の装備':RAR[t.r].n}　レベル${ilv(t)}</small><h2 class="ph">${iname(t)}</h2><p class="pd">${t.j?jw(JI.d(t)):t.af.map(([k,v])=>`${AF[k].n} +${v}${AF[k].u}`).join('　')}</p></div></div>`)});
  const can=S.gy>=(n===1?GC1:GC10);o.insertAdjacentHTML('beforeend',`<div class="gen"><p>${[nsu?`超神器 <b>${nsu}</b>つ`:'',nj?`神器 <b>${nj}</b>つ`:'',!nsu&&!nj?(L[0].t?'天の装備':'極')+' 1つ':''].filter(Boolean).join('　')}　のこり 福玉 <b>${(S.gy||0).toLocaleString()}</b>個</p>${ks.length?`<p class="gks">${ks.length}種が、重ねて覚醒できる（装備の画面）</p>`:''}${d?`<button id="ge1" class="pri">いちばん強くする<small>${kpT(d.A,d.B)||'強くなる'}</small></button>`:''}<div class="row"><button id="ge2" ${can?'':'disabled'}>もう一度<small>福玉 ${n===1?GC1:GC10.toLocaleString()}個</small></button><button id="ge3">もどる</button></div></div>`);
  gBusy=false;const off=()=>{o.hidden=true;o.onclick=null;F.stop();mood='home';home('ga')};if($('#ge1'))$('#ge1').onclick=()=>{const P=MQ.plan(0);if(MQ.ok(P))MQ.go(P);else{autoTal();save();sfx('forge')}$('#ge1').outerHTML='<p class="bok"><i>✓</i><span>整えた</span></p>'};$('#ge2').onclick=()=>{o.onclick=null;F.stop();pull(n)};$('#ge3').onclick=off}
function combPop(st,at){const rk=c=>{const a=hvJ(JP(c.a)),b=hvJ(JP(c.b));return st.cx[c.k]?3:a&&b?2:a||b?1:0};
  const o=pop(`<h2 class="ph">合体技　<small>${Object.keys(S.cb||{}).length} / ${CB.length}</small></h2><div class="cbs">${[...CB].sort((a,b)=>rk(b)-rk(a)).map(c=>{const ja=JP(c.a),jb=JP(c.b),kn=(S.cb||{})[c.k],r=rk(c);return`<div class="cb k${r}"><img src="${iicon(JI.own(ja))}" class="${hvJ(ja)?'':S.jdex[ja]?'dm':'q'}" alt=""><i>＋</i><img src="${iicon(JI.own(jb))}" class="${hvJ(jb)?'':S.jdex[jb]?'dm':'q'}" alt=""><span><b>${kn||r>1||r===1&&c.u?c.n:'？？？'}${c.s?`<u>${c.s}</u>`:''}</b>${kn||r>1?c.u||c.d:r===1?c.u?c.u+'<br><u class="cb1">あとひとつ</u>':'あとひとつ':'まだ見ぬ神器どうし'}</span><div class="cbx">${c.u&&r>0?`<button data-ct="${c.k}" class="ctr">試す</button>`:''}${r===3?'<em>発動中</em>':r===2?`<button data-cb="${c.k}">組む</button>`:r===1&&c.u?`<button data-cj="${hvJ(ja)?jb:ja}" class="cjb">狩る</button>`:''}</div></div>`}).join('')}</div>`);
  o.querySelectorAll('[data-cj]').forEach(b=>b.onclick=()=>{sfx('ui');o.hidden=true;jPop(b.dataset.cj)});
  o.querySelectorAll('[data-cb]').forEach(b=>b.onclick=()=>{if(!kitAsk(CB.find(c=>c.k===b.dataset.cb),()=>{sfx('jingi');combPop(calc())}))b.textContent='手もとにない'});
  o.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{const c=CB.find(c=>c.k===b.dataset.ct);sfx('ui');o.hidden=true;DM.go([JP(c.a),JP(c.b)],c,()=>{home('eq');combPop(calc())})})}
const TS=[...GA,['ms','移動速度',s=>Math.round(s.MS)],['heal','撃破回復',s=>Math.round(s.heal)]];
let tlT='t';
let wHit='';
const gl=k=>{const q=SHN.by(k);return SHN.icon(q.gl,q.c).replace('<svg','<svg class="ges"')};// 一覧の小さい絵は、師匠の稽古と同じ印
function rWaza(){const h=wHit,t=tp();wHit='';$('#pg').className='tal';$('#pg').innerHTML=`<header><h1>技</h1><span class="tpw">鍛錬 <b>${wSum()}</b></span>${t>0&&WAZA.some(w=>S.waza[w.k])?`<button id="aut">おまかせ<i>${t}</i></button>`:''}</header><div class="lvr" style="--v:${xpP()}%"></div><div class="seg"><button data-v="t">特性</button><button class="on">技</button></div><div class="wzl">${WAZA.map(w=>{const n=wl(w.k);return S.waza[w.k]?`<div class="${n>2?'mx':''} ${h===w.k||h==='*'?'hit':''}">${KEI.T[w.k]?`<button class="ktb" data-kt="${w.k}" aria-label="${w.n}の稽古">${gl(w.k)}<i>稽古</i></button>`:gl(w.k)}<p><b>${w.n}<em>${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</em></b>${n>2?`<span class="nx">${wr(w.k)>3?`威力 <i class="ov2">+${(wr(w.k)-3)*10}%</i>`:`極：${w.u[2]}`}</span>`:`<span class="nx"><u>次</u>${w.u[n]}</span>`}<small>${w.h.replace('輪が青くなったら、相手へ','青くなったら、')}</small></p>${n>2&&!t?`<strong>極${wr(w.k)>3?`<small>+${wr(w.k)-3}</small>`:''}</strong>`:t>0?`<button data-u="${w.k}">${n>2?'威力<small>+10%</small>':'鍛える'}</button>`:''}</div>`:`<div class="no"><i>？</i><p><b>？？？</b>${unlocked(w.at)?B[w.at].n:'まだ見ぬ主'}を倒すと会得</p></div>`}).join('')}</div>${KEI.can('tri')?`<button id="k3b" class="k3b"><img src="art/b5.webp" alt=""><span><b>三連の稽古</b><small>狼の三連の一閃を、くり返し練習する</small></span><em>${(S.keb||{}).tri?`続けて<br>${S.keb.tri}回`:'稽古'}</em></button>`:''}${t>0?'':`<p class="wft">レベル${LV()+1}で、また1つ鍛えられる</p>`}`;if($('#k3b'))$('#k3b').onclick=()=>{sfx('ui');KEI.run('tri',()=>render(),1)};
  $('#pg [data-v]').onclick=()=>{sfx('ui');tlT='t';render()};$('#pg').querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{sfx('ui');KEI.re(b.dataset.kt,()=>render())});$('#pg').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const k=b.dataset.u;if(tp()<1)return;S.tal['w_'+k]=wr(k)+1;wHit=k;save();sfx('lv');sfx(wr(k)===3?'jingi':'forge');render()});if($('#aut'))$('#aut').onclick=()=>{autoTal();wHit='*';sfx('lv');render()}}
const RQ=[0,2,5,8,11],tInf=k=>{const t=T.find(t=>t.l.some(n=>n.k===k)),i=t.l.findIndex(n=>n.k===k),n=t.l[i],u=t.l.reduce((a,n)=>a+(S.tal[n.k]||0),0),r=S.tal[k]||0;return{t,i,n,r,left:Math.max(0,RQ[i]-u),can:u>=RQ[i]&&(r<n.m||n.inf)&&tp()>0,fl:r>=n.m&&!n.inf}};
let tS='t_atk';
// 特性の画面：数字の一覧は出さず、「覚えると、押す力がどう動くか」だけを言う（12/24。くわしい数字は「くわしく」の中）
function rTal(){if(tlT==='w')return rWaza();const X=tInf(tS),sc=$('#pg .trees')?$('#pg .trees').scrollTop:0,K=kpS();let K1=null;
  if(!X.fl&&!X.left){const o=S.tal;S.tal=Object.assign({},o,{[tS]:X.r+1});K1=kpS();S.tal=o}
  const m=X.n.d.match(/^(.*?)\+(\d+)(%?)$/),f=r=>`+${m[2]*r}${m[3]}`,nt=(n,l)=>`<i class="md" style="--n:${n.m};--v:${(S.tal[n.k]||0)/n.m*100}%"><b class="${l?'lft':''}">${l?'あと'+l:n.g}</b></i>`;
  $('#pg').className='tal';$('#pg').innerHTML=`<header><h1>特性</h1><button id="pwb" class="txt">くわしく</button>${tp()>0?`<button id="aut">おまかせ<i>${tp()}</i></button>`:''}<button id="rst" class="ic">やり直す</button></header>${kpH(K)}<div class="seg"><button class="on">特性</button><button data-v="w">技${tp()>0&&WAZA.some(w=>S.waza[w.k]&&wl(w.k)<3)?'<i class="sgn">鍛えられる</i>':''}</button></div>
  <div class="trees ${TT().length>3?'t4':''}">${TT().map(t=>`<section style="--c:${t.c}" data-n="${t.n}"><h2>${t.n}</h2>${t.l.map(n=>{const q=tInf(n.k);return`<button data-k="${n.k}" class="nd ${q.r?'got':''} ${q.r>=n.m?'mx':''} ${q.can?'can':''} ${n.big?'bg':''} ${q.left?'shut':''} ${tS===n.k?'sel':''}" aria-label="${n.n}">${nt(n,q.left)}<span>${n.n}</span>${q.left?'':`<em>${q.r>n.m?'+'+(q.r-n.m):q.r>=n.m?'極':q.r+'/'+n.m}</em>`}</button>`}).join('')}</section>`).join('')}</div>
  <div class="tdt ${X.n.big?'bg':''}" style="--c:${X.t.c}">${nt(X.n)}<div><h3>${X.n.n}${X.r>=X.n.m&&X.n.inf?'<small>極の先も、伸びる</small>':''}</h3>${m?`<p>${m[1]}${X.fl?`<b>${f(X.r)}</b>`:`${X.r?f(X.r):'0'} <u>→</u> <b>${f(X.r+1)}</b>`}</p>`:`<p><b>${X.n.d}</b></p>`}${K1&&kpT(K,K1)?`<p class="kpt">${kpT(K,K1)}</p>`:''}</div>${X.fl?'<strong>極めた</strong>':X.left?`<strong class="lkd">${X.t.n}をあと${X.left}回<br>覚えるとひらく</strong>`:tp()>0?`<button id="lrn">覚える<small>残り ${tp()}回</small></button>`:`<strong class="lkd">レベル${LV()+1}で<br>また覚えられる</strong>`}</div>`;
  $('#pg .trees').scrollTop=sc;kpA();$('#pwb').onclick=stPop;const learnT=k=>{if(!tInf(k).can)return;S.tal[k]=(S.tal[k]||0)+1;sfx('lv');save();render();const e=$(`[data-k=${k}]`);e&&e.classList.add('hit')};
  $('#pg [data-v]').onclick=()=>{sfx('ui');tlT='w';render()};if($('#aut'))$('#aut').onclick=()=>{autoTal();sfx('lv');render()};if($('#lrn'))$('#lrn').onclick=()=>learnT(tS);
  $('#pg').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k===tS&&tInf(k).can)return learnT(k);sfx('ui');tS=k;render()});$('#rst').onclick=()=>{S.tal={};save();sfx('ui');render()}}
// この神器は、どこの誰が落とすか
const SH=SHR;
function where(j){const b=B.findIndex(x=>x.j===j);if(b>=0)return{boss:1,id:'b'+b,a:b,n:B[b].n,img:`art/b${b}.webp`,k:1};const e=E.findIndex(x=>x.j===j);if(e===11)return{id:'11',a:S.area,n:E[11].n,img:'art/e11.webp',k:.25,any:1};const a=whereOn(j,unlocked).a;const q=A[a].e.indexOf(e);return{id:''+e,a,n:E[e].n,img:`art/e${e}.webp`,k:170*SH[q]}}
function chance(j,st){const w=where(j),dg=clamp(S.dg,1,mxD(w.a)),r=jRate(w.boss||w.any,jd(w.a,dg),st.luck)*(w.any?1.2:1)*aimX(j)*wkX(j);return{...w,dg,r,p:w.boss?r:w.any?r*.25:1-Math.pow(1-r,w.k)}}
// 第一章の十八本：どんな戦い方になるか・どの主に効くか・あと何回の狩りで手に入るか
function jPopK(j){const d=J[j],me=JI.own(j),k=EKI[j],w=where(j),op=w.any||unlocked(w.a),own=hvJ(j),n=S.inv.filter(i=>i.j===j).length,fr=S.frag[j]||0,st=calc(),c=chance(j,st),nd=KR.need(j),cb=CB.filter(c=>d.pw===c.a||d.pw===c.b).map(c=>({c,o:JP(d.pw===c.a?c.b:c.a)})).filter(x=>x.o&&(!J[x.o].ch||ch2()));
  const o=pop(`<div class="dh"><img src="${iicon(me)}" class="${S.jdex[j]?'':'dm'}" alt=""><div><small class="lead">${d.k==='w'?WT[d.wt].n:KIND[d.k]}${n?`　${n}つ持っている`:S.jdex[j]?'　手ばなした（図鑑には残る）':''}</small>${jHd(me)}</div></div>
  ${JIT.html(j,op&&!own&&!w.any)}
  <div class="ekb"><p><i>${k.r}</i>${jw(k.t)}</p>${k.m?`<p class="ekz"><i>主には</i>${jw(k.m)}</p>`:''}${k.b.length?`<div><small>よく効く主</small>${k.b.map(i=>`<img src="art/b${i}.webp" class="${unlocked(i)?'':'q'}" alt="${unlocked(i)?B[i].n:'まだ見ぬ主'}">`).join('')}</div>`:''}</div>
  ${cb.length?`<div class="ekc"><small>組むと</small>${cb.map(x=>`<span class="${own&&hvJ(x.o)?'on':''}"><img src="${iicon(JI.own(x.o))}" class="${hvJ(x.o)?'':'dm'}" alt=""><b>${x.c.n}</b>${x.c.u||x.c.d}</span>`).join('')}</div>`:''}
  ${own?'':w.any?`<p class="lead">どの地にも、まれに出る「${op?w.n:'？？？'}」が落とす</p>`:`<div class="wh"><img src="${w.img}" class="${op?'':'q'}" alt=""><div><small>${op?A[w.a].n:'まだひらいていない地'}</small><b>${op?w.n:'？？？'}</b>${w.boss?'を倒す':'が背負っている'}</div></div>`}
  ${prg(j,w)}${op&&YK.alt(j)?`<button id="yks" class="txt yks">「${sn(YK.alt(j).j)}」の約束を、こちらに替える<small>替えると、これが1回で必ず</small></button>`:''}
  ${sub(w.any&&!own?`<p>1戦で出る見込み <b>${pct(c.p)}</b></p>`:'',gOn()&&(own||fr<FRAG)?(()=>{const c=GEX,h=S.gy||0;return (S.tk>0?`<button id="gtk" class="awm"><b>交換札で、いますぐ手に入れる<small>のこり ${S.tk}枚</small></b></button>`:'')+(h>=c?`<button id="gyb" class="awm"><b>福玉${c}個で、いますぐ手に入れる<small>いま ${h}個${own?'　重ねて覚醒に使える':''}</small></b></button>`:'')})():'')}
  ${jAct(j,w,op,!own&&!w.any)}`);
  const get=()=>{const it=makeItem(S.lv,4,{j});S.inv.push(it);dxJ(j);save();o.hidden=true;render();jingi(it)};
  if($('#gtk'))$('#gtk').onclick=()=>{if(!(S.tk>0))return;S.tk--;get()};
  if($('#gyb'))$('#gyb').onclick=()=>{const c=GEX;if((S.gy||0)<c)return;addGy(-c,'えらんで交換');get()};
  if($('#yks'))$('#yks').onclick=()=>{YK.put(YK.alt(j),j);S.aim=j;save();sfx('forge');jPop(j)};
  if($('#dmt'))$('#dmt').onclick=()=>{const T=tab;o.hidden=true;sfx('ui');DM.go([j],null,()=>{home(T);jPop(j)})};
  jActB(o,j,w,!own&&!w.any);exB(o,()=>{o.hidden=true;render()});JIT.go(j)}
/* 神器の詳細の、いちばん下のボタン（第7版）
   ・狙う／やめる：狙いだけを決めて、前の画面へもどる。地も危険度も変えない
   ・行くボタンは、別の地へ移る時（と、第一章のまだ無い1本を、その場で狩る時）だけ。行き先と危険度は、押す前にボタンに書く */
const jAct=(j,w,op,hunt)=>{const on=S.aim===j;/* 欠片がそろっている間は、狩りでなく、よみがえらせる方が先（小さい画面で、下の大きいボタンに隠れない） */if(w.boss&&(S.frag[j]||0)>=FRAG)return`<div class="row jac">${on?'<button id="am" class="on" aria-pressed="true">狙いをやめる</button>':''}<button class="pri" data-ex="${j}">よみがえらせる</button></div>`;const go=op&&!w.any&&(hunt||w.a!==S.area);return`<div class="row jac">${op||w.any?`<button id="am" class="${on?'on':go?'':'pri'}" aria-pressed="${on}">${on?'狙いをやめる':'この神器を狙う<small class="aim2">出やすさ1.5倍</small>'}</button>`:'<button disabled>まだ、行けない</button>'}${go?`<button id="gw" class="pri">${hunt?`狩りに行く<small class="aim2">${A[w.a].n}　${dn(KR.dg(w.a))}</small>`:`${A[w.a].n}へ行く<small class="aim2">${dn(goDg(w.a))}</small>`}</button>`:''}</div>`},
 jActB=(o,j,w,hunt)=>{if($('#am'))$('#am').onclick=()=>{const on=S.aim===j;S.aim=on?null:j;if(!on)YK.pick(j);save();sfx('forge');o.hidden=true;if(scr==='menu')render();const t=scr==='menu'&&$('#tg');if(t)t.classList.add('fl');else note(on?`「${sn(j)}」の狙いを、やめた`:`「${sn(j)}」を、狙う`)};
  if($('#gw'))$('#gw').onclick=()=>{o.hidden=true;sfx('ui');if(hunt)return KR.go(j,KR.dg(w.a));S.aim=j;goTo(w.a);save();home()}};
let dxT='j',dxC=-1;
function rDex(st){$('#pg').className='dex';const t=(id,img,j)=>{const seen=S.dex[id]>0;return`<button class="dx ${seen?'':'un'} ${S.jdex[j]?'g':''}" data-x="${id}"><img src="${img}" alt=""><img class="j ${S.jdex[j]?'':'q'}" src="${iicon({j})}" alt=""></button>`};
  if(dxC<0)dxC=S.area>5?1:0;if(!ch2())dxC=0;const ks=dxC?JK.filter(k=>J[k].ch):J1,mu=S.inv.find(i=>i.j==='mumei');
  $('#pg').innerHTML=`<header><h1>図鑑</h1>${gOn()?`<span class="gyk">福玉 <b>${(S.gy||0).toLocaleString()}</b></span>`:''}<span>神器 <b>${ks.filter(k=>S.jdex[k]).length}</b> / ${ks.length}</span></header>${ch2()?`<div class="chs">${CHN.map((n,i)=>`<button data-h="${i}" class="${dxC===i?'on':''}"><small>第${i?'二':'一'}章</small>${n}</button>`).join('')}</div>`:''}<div class="seg"><button data-v="j" class="${dxT==='j'?'on':''}">ほしい神器から</button><button data-v="e" class="${dxT==='e'?'on':''}">敵から</button></div>
  ${dxT==='j'?`${S.mt?'<p class="mtk"><b>主の技を、見抜いた！</b>光っている神器のどれか1つが、1回の狩りで必ず手に入る</p>':''}<div class="dgj ${dxC?'two':''}">${ks.map(j=>{const w=where(j),fr=S.frag[j]||0,ex=w.boss&&fr>=FRAG;return`<button class="dj ${w.boss&&!ex?'fr':''} ${S.jdex[j]?'g':''} ${S.aim===j?'aim':''} ${KR.tok(j)||YK.of(j)?'tk':''}" data-j="${j}"><img src="${iicon(JI.own(j))}" class="${S.jdex[j]?'':'dm'}" alt=""><b>${JI.nm(JI.own(j))}</b>${YK.of(j)?'<em class="yk">必ず</em>':S.aim===j?'<em>狙い中</em>':S.jdex[j]&&!hvJ(j)?'<em class="gn">手もとにない</em>':ex?'<em class="x">そろった</em>':''}${supOf(j)?`<em class="su">超${supOf(j).sp?spn(supOf(j).sp):''}</em>`:''}${w.boss&&!ex?`<u><s style="width:${Math.min(1,fr/FRAG)*100}%"></s></u><small>${fr}/${FRAG}</small>`:''}</button>`}).join('')}</div>${moHas()?'<div class="mu2">':''}<button class="mub" id="mub"><img src="${iicon(mu||{j:'mumei'})}" class="${mu?'':'q'}" alt=""><span>${mu?`<b>${JI.nm(mu)}</b>${mu.aw<4?moHas()?`あと${muNext()}柱で覚醒`:`第二章の主をあと${muNext()}柱で、つぎの覚醒`:moHas()?'真の姿':'真の姿に、たどりついた'}`:`<b>？？？</b>${moHas()?'主を六柱で':'主を六柱、倒すと……'}`}</span><em>${mu?`${c2n()}<small>/6</small>`:`${c1n()}<small>/6</small>`}</em></button>${moHas()?MO.map(m=>`<button class="mub mod" data-j="${m.j}"><img src="${iicon(JI.own(m.j))}" class="${S.jdex[m.j]?'':'q'}" alt=""><span><b>${JI.nm(JI.own(m.j))}</b>月の神器</span><em>${Math.min(10,moS(m).c)}<small>/10</small></em></button>`).join('')+'</div>':''}${hhOpen()?'':'<!--'}<button class="mub hhd" id="hhd"><img src="art/z${(()=>{for(let i=0;i<12;i++)if(hhN(i))return i;return 0})()}.webp" class="${HH.some((_,i)=>hhN(i))?'':'q'}" alt=""><span><b>主の秘宝</b>${HH.some((_,i)=>hhN(i))?'主を高い危険度で倒すと、ごくまれに落とす':'？？？　主が隠し持つという宝'}</span><em>${HH.filter((_,i)=>hhN(i)).length}<small>/12</small></em></button>${hhOpen()?'':'-->'}<div class="act"><button id="fq">欠片とは？<small>${FRAG}個でよみがえる</small></button><button id="sk">探しもの<small>極の装備をねらう</small></button></div>`
  :`<div class="dg3">${B.map((b,i)=>(i>5)===!!dxC?t('b'+i,`art/b${i}.webp`,b.j):'').join('')}</div><div class="dg4">${E.map((e,i)=>(i>11)===!!dxC?t(''+i,`art/e${i}.webp`,e.j):'').join('')}</div>`}`;
  $('#pg').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{sfx('ui');dxT=b.dataset.v;render()});$('#pg').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{sfx('ui');dxC=+b.dataset.h;render()});if($('#mub'))$('#mub').onclick=()=>{sfx('ui');if(mu)detail(mu);else pop(`<div class="gop"><img src="art/m3.webp" alt="折れた柄"><h2 class="ph">残された柄</h2><p>第一章の主を六柱すべて倒した時、何かが起きる。</p><p class="gon">いま<b>${c1n()} / 6</b></p></div>`)};if($('#hhd'))$('#hhd').onclick=()=>{sfx('ui');hhSheet()};if($('#sk'))$('#sk').onclick=seek;if($('#fq'))$('#fq').onclick=()=>{sfx('ui');fragPop()};
  $('#pg').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{sfx('ui');dexPop(b.dataset.x)});$('#pg').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{sfx('ui');jPop(b.dataset.j)})}
function jPop(j){if(EKI[j]&&!J[j].ev&&!J[j].mo)return jPopK(j);if(J[j].mo)return moJPop(j);if(J[j].ev)return evJPop(j);const d=J[j],me=JI.own(j),st=calc(),w=chance(j,st),op=w.any||unlocked(w.a),n=S.inv.filter(i=>i.j===j).length,fr=S.frag[j]||0,p=w.boss||w.any?PITYB:PITY,left=Math.max(1,p-(S.pity[w.id]||0));
  const o=pop(`<div class="dh"><img src="${iicon(me)}" class="${S.jdex[j]?'':'dm'}" alt=""><div><small class="lead">${d.k==='w'?WT[d.wt].n:KIND[d.k]}${n?`　${n}つ持っている`:''}</small>${jHd(me)}</div></div>
  ${JIT.html(j)}
  <div class="wh"><img src="${w.img}" class="${op?'':'q'}" alt=""><div><small>${w.any?'どこにでも、まれに出る':op?A[w.a].n:'まだひらいていない地'}</small><b>${op?w.n:'？？？'}</b>を${w.boss?'倒す':'倒し続ける'}</div></div>
  ${prg(j,w)}
  ${sub(`<p>1戦で出る見込み <b>${pct(w.p)}</b>${w.boss||w.any?'':'<br>小さい敵が落とす神器は、無傷で出る'}</p>`,gOn()&&!(w.boss&&fr>=FRAG)?(()=>{const c=GEX,h=S.gy||0;return (S.tk>0?`<button id="gtk" class="awm"><b>交換札で、いますぐ手に入れる<small>のこり ${S.tk}枚</small></b></button>`:'')+(h>=c?`<button id="gyb" class="awm"><b>福玉${c}個で、いますぐ手に入れる<small>いま ${h}個${S.jdex[j]?'　重ねて覚醒に使える':''}</small></b></button>`:`<p class="gyl">福玉 <b>${h.toLocaleString()}</b> / ${c}個で交換できる</p>`)})():'')}
  ${jAct(j,w,op)}`);
  if($('#gtk'))$('#gtk').onclick=()=>{if(!(S.tk>0))return;S.tk--;const it=makeItem(S.lv,4,{j});S.inv.push(it);dxJ(j);save();o.hidden=true;render();jingi(it)};
  if($('#gyb'))$('#gyb').onclick=()=>{const c=GEX;if((S.gy||0)<c)return;addGy(-c,'えらんで交換');const it=makeItem(S.lv,4,{j});S.inv.push(it);dxJ(j);save();o.hidden=true;render();jingi(it)};
  jActB(o,j,w);exB(o,()=>{o.hidden=true;render()});JIT.go(j)}
function dexPop(id){const boss=id[0]==='b',i=+id.replace('b',''),d=boss?B[i]:E[i],j=d.j,st=calc(),dg=clamp(S.dg,1,mxD(S.area)),k=S.dex[id]||0,seen=k>0||boss&&unlocked(i),r=dropTab(jd(boss&&i>5||!boss&&i>11?6:0,dg),st.luck,boss),jr=jRate(boss||id==='11',jd(boss&&i>5||!boss&&i>11?6:0,dg),st.luck)*(id==='11'?1.2:1)*aimX(j),p=boss||id==='11'?PITYB:PITY,fr=S.frag[j]||0;
  const o=pop(`<div class="dh"><img src="art/${boss?'b':'e'}${i}.webp" class="${seen?'':'q'}" alt=""><div><h2 class="ph">${seen?d.n:'？？？'}</h2><p class="lead">${k}体討伐</p></div></div>
  <div class="jr"><img src="${iicon({j})}" class="${S.jdex[j]?'':'q'}" alt=""><span><b>${S.jdex[j]||seen?J[j].n:'まだ見ぬ神器'}</b><small>${S.jdex[j]||seen?J[j].d:''}</small></span><em>${pct(jr)}<small>あと ${Math.max(1,p-(S.pity[id]||0))}体で必ず</small></em></div>
  ${boss?frg(j):''}
  ${boss&&(hhRv()||hhN(i))?`<div class="jr hhr"><img src="art/z${i}.webp" class="${hhN(i)?'':'q'}" alt=""><span><b>${hhN(i)?HH[i].n+(hhN(i)>=3?'（超）':'　×'+hhN(i)):'主の秘宝'}</b><small>${hhN(i)?HH[i].d:'この主が隠し持つ宝。危険度を上げるほど、レベルを下げるほど出やすい'}</small></span>${hhRv()?`<em>${pct(hhRate(dg))}<small>危険度${dg}</small></em>`:''}</div>`:''}
  <div class="rb">${r.map((x,n)=>x?`<i style="flex:${x};background:${RAR[n].c}"></i>`:'').join('')}</div><p class="rl">${r.map((x,n)=>x?`<span style="color:${RAR[n].c}">${RAR[n].n} ${pct(x*(boss?1:ITEM_RATE*(1+st.luck/300)))}</span>`:'').join('')}</p>
  ${boss?'':'<p class="lead">疾走で倒すと、装備は2倍落ちる</p>'}${boss&&(S.heard||{})[i]?`<p class="vq">師匠の声「${ST[i][1]}」</p>`:''}`);
  exB(o,()=>{o.hidden=true;render()})}

/* ===== 操作 ===== */
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const down=e=>{if(!g)return;e.preventDefault();if(g.pro===3)return;inp.fk=0;inp.ub=e.currentTarget.id==='ult'&&P().ult>=100;inp.bt=e.currentTarget.id;inp.t0=performance.now();audio();AC&&AC.state==='suspended'&&AC.resume();const[x,y]=pos(e);inp.on=true;inp.id=e.pointerId;inp.x=inp.ox=x;inp.y=inp.oy=y;inp.s=[[performance.now(),x,y]];try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}};cv.addEventListener('pointerdown',down);
const move=e=>{if(!inp.on||e.pointerId!==inp.id)return;const[x,y]=pos(e);inp.x=x;inp.y=y;inp.s.push([performance.now(),x,y]);if(inp.s.length>60)inp.s.shift();const dx=x-inp.ox,dy=y-inp.oy,l=Math.hypot(dx,dy),m=52;if(l>m){inp.ox=x-dx/l*m;inp.oy=y-dy/l*m}if(g&&has('spin')&&!(P().cs>0)&&circle()&&spin()){inp.s=[[performance.now(),x,y]];inp.nf=performance.now()+260}
  /* 青い輪の間は、指をはなすのを待たない：相手の方へ速く動かした時点で、弾いたことにする（はなす遅れで、見切りをのがさない） */
  else if(g&&g.state==='play'&&!inp.fk){const mb=HB.mkNow(),n=performance.now();if(mb){const q=inp.s.filter(v=>n-v[0]<110),f=q[0],vx=x-f[1],vy=y-f[2],d=Math.hypot(vx,vy);if(d>Math.min(26,cv.clientWidth*.056)&&HB.mkDir(mb,vx/d,vy/d)){inp.fk=1;inp.nf=n+260;want(vx,vy);inp.s=[[n,x,y]]}}}};cv.addEventListener('pointermove',move);
const circle=()=>{const n=performance.now(),q=inp.s.filter(v=>n-v[0]<900);if(q.length<7)return false;let a=0,len=0,pa=null,px=q[0];for(const v of q){const dx=v[1]-px[1],dy=v[2]-px[2],d=Math.hypot(dx,dy);if(d<5)continue;len+=d;const t=Math.atan2(dy,dx);if(pa!==null){let k=t-pa;while(k>Math.PI)k-=TAU;while(k<-Math.PI)k+=TAU;if(Math.abs(k)<1.6)a+=k}pa=t;px=v}return Math.abs(a)>5&&len>95};
// はじき: 直近0.3秒のうち、いちばん速く動いた0.13秒を見る（離すのが少し遅れても拾う）
const flick=()=>{const n=performance.now(),q=inp.s.filter(v=>n-v[0]<300);let b=null,bd=0;for(let i=0;i<q.length;i++)for(let k=i+1;k<q.length;k++){if(q[k][0]-q[i][0]>130)break;const dx=q[k][1]-q[i][1],dy=q[k][2]-q[i][2],d=Math.hypot(dx,dy);if(d>bd){bd=d;b=[dx,dy]}}if(b&&bd>Math.min(26,cv.clientWidth*.056))return b;const f=inp.s[0],l=inp.s[inp.s.length-1];if(f&&l&&n-inp.t0<320&&Math.hypot(l[1]-f[1],l[2]-f[2])>18)return[l[1]-f[1],l[2]-f[2]];return null};
const up=e=>{if(!inp.on||e.pointerId!==inp.id)return;inp.on=false;if(!g)return;if(e.type!=='pointercancel'){const[x,y]=pos(e);inp.s.push([performance.now(),x,y])}const n=performance.now(),f=inp.nf>n?null:flick();if(f)want(f[0],f[1]);else if((g.pro===1||g.pro===5)&&e.type!=='pointercancel')TH.slow();else if(inp.bt==='bsp')spin();else if(inp.bt==='blp')leap();else if(inp.ub&&n-inp.t0<450)ult();else if(inp.bt==='cv'&&!inp.fk&&n-inp.t0<340&&e.type!=='pointercancel')leap();if(g)P().iai=P().dash?P().iai:0};
const want=(dx,dy)=>{const p=P();if(g.state!=='play'&&g.state!=='win')return;if(p.dash||p.leap||g.freeze>0)p.buf={dx,dy,t:.4,ia:p.iai};else dash(dx,dy)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
for(const u of[$('#ult'),$('#bsp'),$('#blp')]){u.addEventListener('pointerdown',down);u.addEventListener('pointermove',move);u.addEventListener('pointerup',up);u.addEventListener('pointercancel',up)}
const K={};addEventListener('keydown',e=>{if(!g)return;const k=e.key.toLowerCase();if(!$('#pro').hidden){if(e.repeat)return;if($('#pro').classList.contains('dr')){if(k===' '||k==='enter'||k.startsWith('arrow')){e.preventDefault();$('#pro').key(k==='arrowleft'?-1:1,k==='arrowdown'?1:k==='arrowup'?-1:0)}}else if((k===' '||k==='enter')&&$('#pro').onclick){e.preventDefault();$('#pro').onclick()}return}if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;K[k]=1;keys();if(k===' '){const p=P();let dx=inp.kx,dy=inp.ky;if(!dx&&!dy){dx=Math.cos(p.ang);dy=Math.sin(p.ang)}dash(dx,dy)}if(k==='e'||k==='enter')ult();if(k==='q')spin();if(k==='f')leap();if(k==='escape')pause()});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0;keys()});
function keys(){inp.kx=(K.arrowright||K.d?1:0)-(K.arrowleft||K.a?1:0);inp.ky=(K.arrowdown||K.s?1:0)-(K.arrowup||K.w?1:0)}
function pause(){if(!g||g.state!=='play')return;$('#p2').textContent=g.kei?'稽古をおわる':g.dm?'試し斬りをおわる':g.pro?'物語をとばす':'退却する';g.state='pause';g.prev='play';$('#ps').hidden=false}
KG.tap($('#pb'),pause);$('#p1').onclick=()=>{$('#ps').hidden=true;g.state=g.prev;inp.on=false};$('#p2').onclick=()=>{$('#ps').hidden=true;PM.b=0;if(g.pro)return proEnd();g.over=0;finish(false)};
// 「戻る」で前の画面がそのまま復活すると、合戦で変わった記録を古い記録で上書きするので、読み込み直す
if(window.addEventListener)window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();AC&&AC.suspend()}else AC&&AC.resume()});
document.addEventListener('contextmenu',e=>e.preventDefault());
let last=performance.now();function loop(n){pmTick(n,n-last);FTA=FTA*.9+Math.min(200,n-last)*.1;FXM=FTA>40?60:FTA>28?100:140;if(g&&scr==='battle'){if(!LOWQ&&FTA>34){LOWQ=1;LQT=n;fit()}else if(LOWQ&&FTA<18&&n-LQT>9000){LOWQ=0;fit()}else if(FTA>=18)LQT=Math.max(LQT,n-1)}requestAnimationFrame(loop);const dt=clamp((n-last)/1000,0,.05);last=n;if(g&&scr==='battle'&&!SIM){step(dt);if(g){draw();hud()}}}requestAnimationFrame(loop);
// 合戦のテストから戻ったとき（index.html?test）は、テストのつづきで開く
const tmBack=()=>{if(!/[?&]test\b/.test(location.search))return false;try{history.replaceState(null,'',location.pathname);const c=JSON.parse(localStorage.getItem(TCK));if(!c||!localStorage.getItem(TMK))return false;TC=c;tmIn(JSON.parse(JSON.stringify(c)),1);return true}catch(e){return false}};
PD.on=1;if(PD.run())save();
if(ch2())loadC2();if(S.intro&&tmBack()){if(YM.to&&S.clear[0])home();else titlePg()}else if(!S.intro){show('intro');$('#in').onclick=()=>prologue();$('#in2').onclick=mvPop;$('#in3').onclick=()=>KG.settings();if(window.KG&&KG.ios&&!KG.app){$('#in4').hidden=false;$('#in4').onclick=()=>KG.home()}}else if(S.clear[0]&&!window.NOTOUR&&!YM.to){tab='home';show('menu');render();titlePg();wbPop();setTimeout(()=>PD.show(),0)}else home();
YM.boot(); // 合戦から来た時（狩りに行く・本編へ）
$('#tmc').onclick=()=>{if(scr==='menu')tmOpen()};
window.__J={YM,BX,SIS,SHT,RD,RDQ,TEA,HB,KR,KEI,RB,TG,HU,DM,KADO,get KQ(){return KQ},get GOQ(){return GOQ},set GOQ(v){GOQ=v},hint:()=>HB.hint(),hitK,omLv,set KST(v){KST=v},hayaL,kmTag,moPop,moGo,moV,moNext,moQ,moCur,moS,moLeft,PUL,gPick,JEL,tkL,tkX,omT,ratePop,jPop,sqWin,contNow,omSt,omGo,omPop,omWin,omV,omRdy,omLost,omJ,tsPop,koPop,wbPop,get OMQ(){return OMQ},trial,finish,gRoll,GCE,shop,kmNow,rvHunt,rvSure,kmWith,kmTry,kmSet(o){if(o.a)o.a.forEach((v,i)=>KMA[i]=v);if(o.d)o.d.forEach((v,i)=>KMD[i]=v);if(o.u)KMU=o.u;if(o.e)KME=o.e;if(o.g)KMG=o.g},kpw,kmGuess,rvLose,SR,forgeAll,kmHas,elWk,tkL,rvO,JEL,get KMA(){return KMA},titlePg,goCh,fuGo,fuPop,atkT,evGo,evPop,evSt,evOn,gPick,JP2:()=>JP2(),hhGet,hhSheet,hhRate,hhBase,LVe,awAll,awKinds,lit,tmOpen,tmIn,tmOut,tmNew,TPRE,get TM(){return TM},get KEY(){return KEY},FR,KF,mumei,kasane,forge,tale,lordEv,supOf,nS,nJ,muUp,gfx,iicon,rGa,set dxC(v){dxC=v},LV,addGy,gDraw,pull,ratePop,gyPop,sellPop,sellList,revive,wr,autoTal:()=>autoTal(),ready:k=>ready(k),render:()=>render(),set tab(v){tab=v},get gBusy(){return gBusy},getItem:i=>getItem(i),set WZ(v){WZ=v},learn,owed,spin,leap,get has(){return has},prologue,proEnd,finale,weakOf,mxD,ch2,law,dn,kNeed,gainReady,nextStep,awaken,canAw,wl,tryOut,get IM(){return IM},get LOAN(){return LOAN},where,chance,combos,CB,tour,trial,openBoon,get g(){return g},get S(){return S},set S(v){S=v},set SIM(v){SIM=v},get SIM(){return SIM},start,step,dash,ult,calc,best,fresh,makeItem,equip,inp,recPower,tp,save,home,stLv,jingi,finish,near,upCost,eqItem,draw,hud,fit};
