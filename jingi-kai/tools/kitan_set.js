// 測った値を kitan.js の表へ入れる：node tools/kitan_set.js M(か M2 M3 V) 測った結果のファイル…（同じ節が2つ以上あれば平均する）
const fs=require('fs'),path=require('path');const [name,...fsn]=process.argv.slice(2),p=path.join(__dirname,'../kitan.js');let s=fs.readFileSync(p,'utf8');const R={};
for(const f of fsn)for(const l of fs.readFileSync(f,'utf8').split('\n'))if(l[0]==='{'){const o=JSON.parse(l);(R[o.i*4+o.k]=R[o.i*4+o.k]||[]).push(name==='V'?o.v:o.m)}
const re=new RegExp('const '+name+'=\\[(.*?)\\];'),cur=JSON.parse('['+s.match(re)[1]+']');for(const q in R){const L=R[q];cur[q]=name==='V'?L[0].map((_,j)=>{const a=L.reduce((t,v)=>t+v[j],0)/L.length;return Math.abs(a)<5?0:Math.round(a)}):+(Math.exp(L.reduce((t,v)=>t+Math.log(v),0)/L.length)).toFixed(2)}
s=s.replace(re,'const '+name+'='+JSON.stringify(cur)+';');fs.writeFileSync(p,s);console.log(name,Object.keys(R).length+'節',cur.length)
