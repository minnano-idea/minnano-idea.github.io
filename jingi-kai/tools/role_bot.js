// 出し方の手つき（役割ごと）。tools/role_check.js が読みこむ
window.RL=k=>GS.rolOf?GS.rolOf(k):GS.WALLS.includes(k)?'wall':GS.U[k].c>=560?'big':(k==='bgreat'?'big':GS.U[k].rng>=150?'far':'atk');
window.mkS=(mode,sk)=>{let t=0;return dt=>{const B=GS.B;t-=dt;if(t>0||B.state!=='play')return;t=.3;const U=GS.U,T=B.team;
const alive=B.u.filter(u=>!u.dead),foes=B.e.filter(e=>!e.dead);const fe=foes.length?Math.max(...foes.map(e=>e.y)):-9e9,fu=alive.length?Math.min(...alive.map(u=>u.y)):GS.USPY||600;const near=foes.length&&fu-fe<260,dang=fe>420;
// 腕（一閃・大技を止める）は どの出し方でも同じ
for(const e of B.e){const w=GS.windOf(e);if(w&&w.l<w.T*.6&&!e.zz&&B.sl>=1){e.zz=1;if(Math.random()<sk)GS.slash(-150,e.y,150,e.y)}if(!w)e.zz=0}
if(B.sl>=1&&Math.random()<sk){let by,bn=0;for(const e of foes){const n=foes.filter(f=>Math.abs(f.y-e.y)<40).length;if(n>bn){bn=n;by=e.y}}if(bn>=3)GS.slash(-150,by,150,by)}
if(B.cn>=B.cnMax&&(foes.length>=4||dang||B.bossOut))GS.cannon();
const can=k=>B.cd[k]<=0&&B.money>=U[k].c&&GS.ruleOk(B.s.rule||{},k),dep=k=>GS.deploy(k),by=(r)=>T.filter(k=>RL(k)===r).sort((a,b)=>U[a].c-U[b].c);
const cap=GS.wCap?GS.wCap(B.w):1e9;
if(mode==='C'){const k=T.slice().sort((a,b)=>U[a].c-U[b].c).slice(0,4).find(can);if(k)dep(k);return}
if(mode==='CC'){const k=T.slice().sort((a,b)=>U[a].c-U[b].c).slice(0,1).find(can);if(k)dep(k);else GS.wallet();return}
const bigs=by('big'),bc=bigs.length?U[bigs[0]].c:0,nw=alive.filter(u=>RL(u.k)==='wall').length;
if(mode==='W'){if((near||dang)&&nw<2){const k=by('wall').find(can);if(k){dep(k);return}}
 if(!near&&!dang&&B.w<(bc?4:3)&&GS.wallet())return;if(bc&&cap<bc&&GS.wallet())return;
 const b=bigs.find(can);if(b){dep(b);return}
 const save=bigs.some(k=>B.cd[k]<6);if(!B.rush&&save&&B.money<bc&&alive.filter(u=>RL(u.k)!=='wall').length>=2)return;
 const k=[...by('atk'),...by('far'),...by('aid')].filter(can).sort((a,b)=>U[b].c-U[a].c)[0];if(k)dep(k);else if(!bigs.length&&nw<4){const w=by('wall').find(can);if(w)dep(w)}return}
if(mode==='N'){if(!near&&!dang&&B.w<(bc?4:3)&&GS.wallet())return;const b=bigs.find(can);if(b){dep(b);return}const k=[...by('atk'),...by('far'),...by('aid')].filter(can).sort((a,b)=>U[b].c-U[a].c)[0];if(k)dep(k);return}
if(mode==='X'){/* 壁と小さい子だけ、大物なし */if((near||dang)&&nw<2){const k=by('wall').find(can);if(k){dep(k);return}}if(!near&&!dang&&B.w<3&&GS.wallet())return;const k=[...by('atk'),...by('far'),...by('aid')].filter(can).sort((a,b)=>U[b].c-U[a].c)[0];if(k)dep(k)}
}};
window.runS=(sid,mode,sk,sim)=>{GS.battle(sid,GS.G.team,sim?{sim:1}:{});const f=mkS(mode,sk);const dt=1/30;let n=0;while(GS.B.state==='play'&&n++<30*400){f(dt);GS.step(dt)}const B=GS.B;return {w:B.state==='win'?1:0,st:B.state,t:B.t,hb:B.hb.hp/B.hb.max,eb:B.eb.hp/B.eb.max,big:Object.entries(B.log.dep).filter(([k])=>RL(k)==='big').reduce((a,x)=>a+x[1],0)}};
window.mkS2=(o,sk)=>{let t=0;const base=mkS('none',sk);return dt=>{base(dt);const B=GS.B;t-=dt;if(t>0||B.state!=='play')return;t=.3;const U=GS.U,T=B.team.filter(k=>o.big||RL(k)!=='big').filter(k=>o.wall||RL(k)!=='wall');
const alive=B.u.filter(u=>!u.dead),foes=B.e.filter(e=>!e.dead);const fe=foes.length?Math.max(...foes.map(e=>e.y)):-9e9,fu=alive.length?Math.min(...alive.map(u=>u.y)):600;const near=foes.length&&fu-fe<260,dang=fe>420;
const can=k=>B.cd[k]<=0&&B.money>=U[k].c&&GS.ruleOk(B.s.rule||{},k),by=r=>T.filter(k=>RL(k)===r).sort((a,b)=>U[a].c-U[b].c);
const nw=alive.filter(u=>RL(u.k)==='wall').length,bigs=by('big'),bc=bigs.length?U[bigs[0]].c:0;
if(!near&&!dang&&B.w<4&&GS.wallet())return;
if((near||dang)&&nw<3){const k=by('wall').find(can);if(k){GS.deploy(k);return}}
const b=bigs.find(can);if(b){GS.deploy(b);return}
const wait=bigs.some(k=>B.cd[k]<5);const cap=GS.wCap(B.w);if(wait&&cap<bc&&GS.wallet())return;
if(!(B.rush>0)&&wait&&alive.filter(u=>RL(u.k)!=='wall').length>=2)return;
const k=[...by('atk'),...by('far'),...by('aid')].filter(can).sort((a,b)=>U[b].c-U[a].c)[0];if(k)GS.deploy(k)}};
window.runS2=(sid,o,sk)=>{GS.battle(sid,GS.G.team,{sim:1});const f=mkS2(o,sk);const dt=1/30;let n=0;while(GS.B.state==='play'&&n++<30*400){f(dt);GS.step(dt)}const B=GS.B;return {w:B.state==='win'?1:0,t:B.t,hb:B.hb.hp/B.hb.max,eb:B.eb.hp/B.eb.max,big:Object.entries(B.log.dep).filter(([k])=>RL(k)==='big').reduce((a,x)=>a+x[1],0)}};
window.mkS3=(o,sk)=>{let t=0;const base=mkS('none',sk);return dt=>{base(dt);const B=GS.B;t-=dt;if(t>0||B.state!=='play')return;t=.3;const U=GS.U,T=B.team.filter(k=>o.big||RL(k)!=='big').filter(k=>o.wall||RL(k)!=='wall');
const alive=B.u.filter(u=>!u.dead),foes=B.e.filter(e=>!e.dead);const fe=foes.length?Math.max(...foes.map(e=>e.y)):-9e9,fu=alive.length?Math.min(...alive.map(u=>u.y)):600;const near=foes.length&&fu-fe<260,dang=fe>420;
const can=k=>B.cd[k]<=0&&B.money>=U[k].c&&GS.ruleOk(B.s.rule||{},k),by=r=>T.filter(k=>RL(k)===r).sort((a,b)=>U[a].c-U[b].c);
const nw=alive.filter(u=>RL(u.k)==='wall').length,no=alive.length-nw,bigs=by('big');const hold=o.wall?nw>=2:no>=2;
if((near||dang)&&nw<(dang?4:3)){const k=by('wall').find(can);if(k){GS.deploy(k);return}}
if((hold||!near)&&B.w<4){GS.wallet();if(no>=2||!near)return}
const b=bigs.find(can);if(b){GS.deploy(b);return}
if(!(B.rush>0)&&bigs.some(k=>B.cd[k]<5)&&no>=3)return;
const k=[...by('atk'),...by('far'),...by('aid')].filter(can).sort((a,b)=>U[b].c-U[a].c)[0];if(k)GS.deploy(k)}};
window.runS3=(sid,o,sk)=>{GS.battle(sid,GS.G.team,{sim:1});const f=mkS3(o,sk);const dt=1/30;let n=0;while(GS.B.state==='play'&&n++<30*400){f(dt);GS.step(dt)}const B=GS.B;return {w:B.state==='win'?1:0,t:B.t,hb:B.hb.hp/B.hb.max,eb:B.eb.hp/B.eb.max,big:Object.entries(B.log.dep).filter(([k])=>RL(k)==='big').reduce((a,x)=>a+x[1],0)}};
