// 通信が切れていても開けるようにする。文字とプログラムは「いつも新しい方」、絵と字の形は「手元のを先に」
// やめる時：このファイルの中身を、下の1行だけにして公開する
//   self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kai-')).map(n=>caches.delete(n)))).then(()=>self.registration.unregister())));
const C='kai-17',CORE=['./','gassen.html','mamori.js','koyomi.js','data.js','hashira.js','miyasu.js','kari.js','kado.js','keiko.js','keiko2.js','keiko3.js','kaeshi.js','tehon.js','yakusoku.js','saisen.js','shisho.js','tegara.js','erabi.js','shitaku.js','shinan.js','senka.js','yume.js','jitsuen.js','mezame.js','game.js','yuru.js','kitan.js','shikake.js','art2.js','waza.js','ugoki.js','gassen.js',...['reggae','zen5','zen7','zen9'].flatMap(f=>[`font/${f}.woff2`,`font/${f}l.woff2`]),'icon.png','art/title.webp'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'no-cache'})).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kai-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const seen=new Set();
const put=async(r,res)=>{if(res&&res.ok&&res.status===200){const c=await caches.open(C);await c.put(r,res.clone())}return res};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!r.url.startsWith(self.registration.scope))return;
 const key=u.origin+u.pathname.replace(/index\.html$/,'');
 if(/\.(webp|png|woff2)$/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(key);if(h){if(!seen.has(key)){seen.add(key);e.waitUntil(fetch(r).then(x=>put(key,x)).catch(()=>{}))}return h}seen.add(key);return put(key,await fetch(r))})());return}
 // 5秒たっても届かなければ、手元のものを出す
 e.respondWith((async()=>{const c=await caches.open(C),net=fetch(key,{cache:'no-cache'}).then(x=>put(key,x));net.catch(()=>{});const h=await c.match(key);if(!h)return net;try{const x=await Promise.race([net,new Promise((_,n)=>setTimeout(()=>n(0),5000))]);return x&&x.ok?x:h}catch(_){return h}})())});
