// 遊んだ記録を読む：本編の「記録を別の端末へ移す→いまの記録を出す」の文字列をファイルに入れて  node tools/plog.js 記録.txt
// （記録は合戦の記録の一部で、GitHub Pages 版では遊んだ端末の中だけにある。記録のファイルはリポジトリに入れないこと）
const fs=require('fs');const raw=fs.readFileSync(process.argv[2],'utf8').trim();const J=JSON.parse(raw[0]==='{'?raw:Buffer.from(raw,'base64').toString('utf8'));const G=J.gs;
if(!G||!G.plog)throw '合戦の遊んだ記録がない（12/22より前の版の記録）';const P=G.plog;const D=t=>new Date(t*1000).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
let S=[],cur=null;for(const [t,k,v] of P){if(!cur||t-cur.e>1200){cur={s:t,e:t,go:0,win:0,lose:0,quit:0,last:''};S.push(cur)}cur.e=t;if(k in cur&&typeof cur[k]==='number'&&k!=='s'&&k!=='e')cur[k]++;cur.last=k+(Array.isArray(v)?' '+v[0]:' '+v)}
console.log('■ 遊んだ回（20分あくと別の回）');for(const s of S)console.log(D(s.s),Math.round((s.e-s.s)/60)+'分',`出陣${s.go} 勝ち${s.win} 負け${s.lose} 退却${s.quit}`,'最後にしたこと:',s.last);
const st={};for(const [t,k,v] of P)if(k==='win'||k==='lose'){const a=st[v[0]]=st[v[0]]||{w:0,l:0,t:[],auto:0,teams:new Set()};a[k==='win'?'w':'l']++;a.t.push(v[1]);a.teams.add(v[2]);if(v[4])a.auto++}
console.log('■ 節ごと');for(const [k,a] of Object.entries(st))console.log(k,`勝ち${a.w} 負け${a.l} 平均${Math.round(a.t.reduce((x,y)=>x+y,0)/a.t.length)}秒 編成を変えた回数${a.teams.size-1}${a.auto?' おまかせ'+a.auto:''}`);
const use={};for(const [t,k,v] of P){const q=k==='pg'||k==='tab'?k+':'+v:k;use[q]=(use[q]||0)+1}console.log('■ 使ったもの',JSON.stringify(use));
const all={'tab:kt':'奇譚のタブ','tab:ev':'毎日のタブ','tab:end':'塔・道場','pg:ga':'福引','pg:up':'強化','pg:dex':'図鑑','pg:help':'遊び方',wish:'ねらう',swap:'負けた画面の「入れて挑む」',evo:'進化',tf:'真の姿',hon:'本能',bup:'陣の強化',x2:'2倍速'};console.log('■ 一度も使っていないもの',Object.keys(all).filter(k=>!use[k]).map(k=>all[k]).join('・')||'なし');
const tm={};for(const [t,k,v] of P)if(k==='win'||k==='lose')for(const u of v[2].split('.'))tm[u]=(tm[u]||0)+1;console.log('■ よく出した仲間',Object.entries(tm).sort((a,b)=>b[1]-a[1]).slice(0,12).map(x=>x.join(':')).join(' '));
