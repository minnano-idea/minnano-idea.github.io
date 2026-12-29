// 記録の守り・通信なしで開く・不具合のひかえ。本編と合戦の両方で、いちばん先に読む（外に出すのは KG だけ）
(()=>{'use strict';
const MK='jingi.v1',BK='jingi.bk',BE='jingi.best',BAD='jingi.broken',ER='jingi.err',D=document;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const rd=js=>{try{const t=JSON.parse(js);return t&&t.v===1?t:null}catch(e){return null}};
// どこまで進んだか（控えを選ぶためだけの、おおよその数）
const prog=t=>Object.values(t.clear||{}).reduce((a,b)=>a+(+b||0),0)*1e3+Object.keys((t.gs||{}).clr||{}).length*500+(+t.lv||0)+(+t.kw||0)+(+t.runs||0)/1e3;
const list=()=>{let a=[];try{a=JSON.parse(get(BK))||[]}catch(e){}let b=null;try{b=JSON.parse(get(BE))}catch(e){}if(!Array.isArray(a))a=[];return [...a,...(b&&b.s?[{...b,best:1}]:[])].filter(x=>x&&rd(x.s))};
const day=ts=>{const d=new Date(ts);return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
const KG=window.KG={stale:0,nosave:0,back:null,lost:0,list,prog,
 // いちばん進んだ記録の控え。ふつうの控え（10分ごと・3つ）とは別に持ち、進みが後ろの記録では上書きしない
 keep(js,t){let b=null;try{b=JSON.parse(get(BE))}catch(e){}if(b&&Date.now()-b.ts<6e5)return;const o=b&&rd(b.s);if(o&&prog(t)<prog(o))return;set(BE,JSON.stringify({ts:Date.now(),lv:(t.lv||1)+(t.kw||0),s:js}))},
 // 保存に失敗したとき（容量いっぱいなど）。1回だけ知らせる
 fail(){if(KG.nosave)return;KG.nosave=1;ui(()=>say('記録を保存できませんでした','この端末の空きが足りないか、記録を残せない設定になっています。このまま遊べますが、閉じると今日の分が消えます。',[['わかった']]))},
 ios:/iPhone|iPad|iPod/.test(navigator.userAgent),app:navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches),
 // 音と光の設定（本編と合戦で同じ）。m＝音楽、s＝効果音（0なし・1小・2大）、c＝光とゆれをおさえる
 get opt(){if(!KG._o){let o=null;try{o=JSON.parse(get('jingi.opt'))}catch(e){}if(!o){let mu=0;try{const t=rd(get(MK));mu=t&&(t.mute||t.gs&&t.gs.mute)}catch(e){}o={m:mu?0:2,s:mu?0:2,c:window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches?1:0}}KG._o=o}return KG._o},
 vol:k=>[0,.4,1][KG.opt[k]]??1,on:[],calm:()=>!!KG.opt.c,
 ver:()=>{const d=new Date(D.lastModified);return isNaN(d)?'':`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`},
 errs:()=>{try{return JSON.parse(get(ER))||[]}catch(e){return []}},home:()=>ui(homeHow),ask:(h,p,b)=>say(h,p,b),
 // 戦いの中の押し所。強くなぞった直後の軽いタップは、ブラウザが click にしない事がある。その時だけ、指を離した知らせで動かす（click が来れば click で1回だけ）
 tap(e,f){let d=0,t=0;e.onpointerdown=()=>{d=1};e.onpointercancel=e.onpointerleave=()=>{d=0};e.onpointerup=q=>{if(!d)return;d=0;/* 押したまま外へすべらせて離した時は、やめた事にする（指は、押し始めたボタンにつながったままなので、離した所を見る） */if(q&&q.isTrusted){const h=document.elementFromPoint(q.clientX,q.clientY);if(h!==e&&!e.contains(h))return}clearTimeout(t);t=setTimeout(()=>{t=0;f()},90)};e.onclick=q=>{if(t){clearTimeout(t);t=0}else if(q&&q.detail)return;f()}}};
const ui=f=>D.body?f():D.addEventListener('DOMContentLoaded',f);
function say(h,p,bs,cls){const o=D.createElement('div');o.className='kgo '+(cls||'');o.setAttribute('role','dialog');o.innerHTML='<div><h2></h2><p></p><nav></nav></div>';o.querySelector('h2').textContent=h;const q=o.querySelector('p');p.split('\n').forEach((l,i)=>{if(i)q.append(D.createElement('br'));if(l[0]==='*'){/* 頭の * は、太い字の1行（残高など） */const b=D.createElement('b');b.textContent=l.slice(1);q.append(b)}else q.append(l)});
 for(const [t,f] of bs){const b=D.createElement('button');b.textContent=t;b.onclick=()=>{o.remove();f&&f()};o.querySelector('nav').append(b)}D.body.append(o);return o}
function homeHow(){say('記録を消えにくくする','iPhoneのSafariは、7日間開かなかったページの記録を消すことがあります。ホーム画面に置いて、そこから遊ぶと消えにくくなります。\n\n① 下の「共有」（四角から上向きの矢印）を押す\n② 「ホーム画面に追加」を押す\n③ これからは、ホーム画面のカイの絵から開く\n\nもう遊び始めている時は、先にメニューの「記録を別の端末へ移す」で文字を出しておき、ホーム画面から開いて貼りつけてください。',[['わかった']])}
// 設定：本編のメニューと合戦の♪の、どちらからも同じものを開く
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSfTL588xw2OuYpiyKbB4_TfbRErp8OAjiPblSyufe8CBvb3hA/viewform';
KG.settings=done=>{const o=say('設定','',[['閉じる',()=>done&&done()]],'kgt'),q=o.querySelector('p'),R=[['m','音楽',['なし','小','大']],['s','効果音',['なし','小','大']],['c','光とゆれ',['ふつう','おさえる']]];
 const dr=()=>{q.innerHTML=R.map(([k,n,v])=>`<span class="kgr"><b>${n}</b>${v.map((t,i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${KG.opt[k]===i}">${t}</button>`).join('')}</span>`).join('')+`<span class="kgl"><button data-a="h">困った時・お問い合わせ</button><a href="info.html">プライバシーと権利の表示</a></span><small>版 ${KG.ver()}</small>`;
  q.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{KG.opt[b.dataset.k]=+b.dataset.i;set('jingi.opt',JSON.stringify(KG.opt));D.documentElement.dataset.calm=KG.opt.c?1:'';KG.on.forEach(f=>f());dr()});q.querySelector('[data-a]').onclick=()=>{o.remove();help(done)};
  const v=q.querySelector('small');let n=0;v.onclick=()=>{if(++n===7){set('jingi.dev','1');v.textContent='テストプレイの入り口を出しました（メニューの中）'}}};dr()};
// テストプレイの入り口は、作る側だけに見せる（一度でも使った端末と、版の文字を7回押した端末）
KG.dev=()=>!!(get('jingi.dev')||get('jingi.testcfg')||get('jingi.test'));
function help(done){const o=say('困った時','',[['もどる',()=>KG.settings(done)]],'kgt'),q=o.querySelector('p');q.innerHTML=`<b>記録が消えた・読めない</b><br>メニューの「記録を守る・前の記録にもどす」に、この端末の控えがあります。<br><br><b>動きが重い・画面が変</b><br>一度閉じて開き直してください。直らない時は「光とゆれ」を「おさえる」にすると軽くなります。<br><br><b>それでも困った時</b><br>「状態をコピー」を押してから、フォームに貼って送ってください。名前や遊んだ中身は入りません。<span class="kgl"><button>状態をコピー</button><a href="${FORM}" target="_blank" rel="noopener">お問い合わせフォームを開く</a></span>`;
 const b=q.querySelector('button');b.onclick=()=>{const t=rd(get(MK))||{},x=['神器狩りのカイ 版 '+KG.ver(),(navigator.userAgent.match(/\((.*?)\)/)||[])[1]||'',`画面 ${innerWidth}x${innerHeight} ${KG.app?'ホーム画面':'ブラウザ'}`,`レベル ${(t.lv||1)+(t.kw||0)} 記録 ${((get(MK)||'').length/1024)|0}KB${KG.nosave?' 保存できない':''}`,...KG.errs().slice(0,5).map(e=>day(e.t)+' '+e.m)].join('\n');(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>b.textContent='コピーしました',()=>{const a=D.createElement('textarea');a.value=x;a.rows=5;b.replaceWith(a);a.select()})}}
D.documentElement.dataset.calm=KG.opt.c?1:'';
const st=D.createElement('style');st.textContent='.kgo{position:fixed;inset:0;z-index:999;background:#0009;display:grid;place-items:center;padding:20px;font:500 15px/1.7 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif}.kgo>div{width:min(340px,100%);max-height:88vh;overflow:auto;background:#24152e;color:#fbf2ea;border-radius:16px;padding:20px;box-shadow:0 10px 40px #000a}.kgo h2{font-size:18px;line-height:1.4;margin:0 0 8px}.kgo p{margin:0;font-size:14px}.kgo nav{display:grid;gap:8px;margin-top:16px}.kgo button{min-height:46px;border:0;border-radius:10px;background:#e8372f;color:white;font:700 15px/1.3 inherit;font-family:inherit}.kgo nav button+button{background:#3d2a4a;color:#fff}.kgr{display:grid;grid-template-columns:5.2em repeat(3,1fr);gap:6px;align-items:center;margin:10px 0}.kgr button{color:#fff;padding:0 4px;background:#3d2a4a;min-height:44px;font-size:14px}.kgr button[aria-pressed=true]{background:#ffd85a;color:#3a1400}.kgl{display:grid;gap:8px;margin:16px 0 8px}.kgl a,.kgl button{color:#fff;display:grid;place-items:center;min-height:46px;border-radius:10px;background:#3d2a4a;color:#fff;text-decoration:none;font-size:14px;font-weight:700}.kgo small{display:block;text-align:center;opacity:.6;font-size:12px}.kgo textarea{width:100%}[data-calm="1"] .gfl.on{animation:none}';(D.head||D.documentElement).append(st);
// ① 開いた時：本当の記録が読めなければ、控えから戻す。読めなかった元の文字も捨てない
{const raw=get(MK);if(!rd(raw)){const L=list().sort((a,b)=>b.ts-a.ts),had=raw!=null&&raw!==''&&raw!=='null';if(had)set(BAD,raw);
 if(L.length){const c=L[0];if(set(MK,c.s)){KG.back=c.ts;ui(()=>say('控えから、記録をもどしました',`前の記録が読めなくなっていたので、${day(c.ts)} の控え（レベル ${c.lv|0}）にもどしました。そのまま遊べます。`,[['つづける']]))}}
 else if(had){KG.lost=1;ui(()=>say('記録が、読めませんでした','控えもありませんでした。前に「記録を別の端末へ移す」で出した文字があれば、メニューから貼りつけてもどせます。',[['わかった']]))}}}
// ② 記録を残せない端末（はじめに知らせる。知らずに何時間も遊ばせない）
if(!set('jingi.t','1')){KG.nosave=1;ui(()=>say('この画面では、記録が残りません','ブラウザの設定で、記録の保存が止められています。このまま遊べますが、閉じると最初からになります。',[['わかった']]))}
// ③ 同じ記録を2つの画面で開いた時：あとから書いた方で上書きして消さないよう、古い方を止める
addEventListener('storage',e=>{if(e.key!==MK||KG.stale||!window.__J&&!window.GS||!rd(e.newValue))return; /* まだ記録を読む前なら、いま離れた自分の前の画面が書いただけ */ KG.stale=1;say('ほかの画面で、つづきを遊んでいます','記録がまざらないように、この画面は止めました。',[['この画面で続ける',()=>location.reload()]],'kgs')});
// ④ 不具合のひかえ（この端末の中だけ。最後の10件）
const err=m=>{try{const a=KG.errs();a.unshift({t:Date.now(),m:String(m).slice(0,200)});set(ER,JSON.stringify(a.slice(0,10)))}catch(e){}};
addEventListener('error',e=>{if(e.target&&e.target.tagName==='SCRIPT'){err('読めない '+e.target.src.split('/').pop());KG.miss=1}else if(e.message)err(e.message+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||0)+':'+(e.colno||0))},true);
addEventListener('unhandledrejection',e=>err('約束 '+(e.reason&&e.reason.message||e.reason)));
addEventListener('load',()=>setTimeout(()=>{if(!window.__J&&!window.GS)say('うまく開けませんでした','通信の良い所で、もう一度ためしてください。記録は消えていません。',[['もう一度開く',()=>location.reload()]])},KG.miss?0:2500));
// ⑤ 通信が切れていても開けるようにする（自動の検査では使わない。使うときは ?sw）
if('serviceWorker' in navigator&&(!navigator.webdriver||/[?&]sw\b/.test(location.search)))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
