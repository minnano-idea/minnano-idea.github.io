// 【3】神器の獲得中の中断。node tools/pull_test.js ポート [絵を残す]
// 本物の流れ（SIM=false）：ヒョウガに負ける→約束→ゴウラを倒す→それぞれの時点でページを読み直す→自動保存の記録から数える
const L=require('./lib.js');const PORT=process.argv[2]||'8765',ONLY=process.argv[3];
const cases={
 '討伐直後':{at:'kill'},'神器の出現直後':{at:'t',t:.05},'引き抜き演出中':{at:'t',t:1.2},'引き抜いた直後（入手画面）':{at:'pulled'},'戦果の画面で「比べて装備」→「装備する」のあと':{at:'equip'},
 '結果画面の直前':{at:'pre'},'受け取り完了後（結果画面）':{at:'res'},'出現直後→続けて3回読み直す':{at:'t',t:.05,n:3},
 '同じ神器を持っている（無作為のドロップ）':{at:'t',t:.4,own:1},'重なる神器で覚醒できる状態':{at:'t',t:.4,own:1,aw:1},
 '雑魚が落とした神器（拾う前）':{at:'zako'},'獣が背負った神器（引き抜く前）':{at:'nu'},'初めての討伐の落とし物2つ（拾う前）':{at:'loot'},'退却（拾う前にやめる）':{at:'quit'}};
(async()=>{const S0=await L.open(PORT);const {c}=S0;
 for(const [nm,o] of Object.entries(cases)){if(ONLY&&!nm.includes(ONLY))continue;const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.addInitScript(()=>{window.NOTOUR=1});await p.goto(`http://localhost:${PORT}/jingi-kai/`);await p.waitForTimeout(250);await p.evaluate(L.mk);
  const r=await p.evaluate(async o=>{const J=__J,q=(n,j)=>n.inv.filter(i=>i.j===j).length;let J0='homura';
    const mk=()=>{MK({lv:14,c:1,d:1,js:o.own?['homura']:[],s:{waza:{dash:1,dodge:1}}});if(!o.own)S.frag.homura=3;for(const i of S.inv)i.lock=0};mk();
    if(o.at==='nu'){S.clear[0]=1;S.lv=14;J0='tama';J.S.aim='tama'}
    if(o.at==='loot'){delete S.clear[0];S.clear={}}
    if(!o.own&&o.at!=='zako'&&o.at!=='nu'&&o.at!=='loot'){J.start(1,1);TOBOSS();LOSE();}
    const pr=Object.values(S.vw||{}).length,fr=S.frag.homura||0;
    J.start(0,1);const id0=S.id,n0=q(S,J0),inv0=S.inv.length;
    if(o.at==='zako'){J0=E[0].j;const e=g.en.find(e=>!e.boss)||spawnE(0,g.p.x+90,g.p.y);S.pity[e.t]=9999;J0=e.d.j;const b0=q(S,J0);hurtE(e,9999,{nocrit:1});save();const pend=g.dr.filter(d=>d.it&&d.it.j).length;return{J0,n0:b0,pr,pend,inv0,want:1}}
    if(o.at==='nu'){const n00=q(S,'tama');S.frag.tama=14;const e=spawnE(E.findIndex(x=>x.j==='tama'),g.p.x+90,g.p.y);e.nu='tama';e.born=0;const s0=J.KR.sure('tama');hurtE(e,99999,{nocrit:1});save();return{J0:'tama',n0:n00,pr,pend:!!g.pull,sure:s0,inv0,want:1}}
    TOBOSS();const e=g.boss;if(o.own)S.pity['b0']=9999;e.km=null;g.kmW=1;e.gd=0;e.t50=1;e.belly=0;e.hp=1;e.p2=1;hurtE(e,50,{cb:1});
    const st=()=>({J0,n0,pr,fr,inv0,want:1,pulled:!!g?.pull,loot:(g?.pull?.L||[]).length+(g?.later.length||0)});
    if(o.at==='kill')return st();
    if(o.at==='loot'){const w=(g.pull&&g.pull.L||[]);return Object.assign(st(),{want:0,lootW:1})}
    const adv=t=>{let n=0;while(g.pull&&g.pull.t<t&&n++<900)step(1/60)};
    if(o.at==='t'){adv(o.t);return st()}
    if(o.at==='quit'){adv(.5);const z=st();pullOut();if(document.querySelector('#jn'))document.querySelector('#jn').click();for(let i=0;i<40;i++)step(1/60);const dr=g.dr.filter(d=>d.it).length;g.over=0;finish(false);return Object.assign(z,{dr})}
    adv(.5);pullOut();const z=st();if(o.at==='pulled')return z;document.querySelector('#jn').click();
    let n=0;while(g&&n++<4000&&!(o.at==='pre'&&g.over>2.4&&!g.dr.some(d=>d.it)))step(1/60);if(o.at==='equip'){const w=t=>new Promise(f=>setTimeout(f,t)),k=async(s,n=20)=>{for(;n--;){const e=document.querySelector(s);if(e&&e.offsetParent){e.click();return 1}await w(100)}return 0};await w(700);const a=await k('#rcm');await w(450);const b=await k('#mq1');return Object.assign(z,{eqd:!!a&&!!b&&Object.values(S.eq).includes(S.inv.find(i=>i.j===J0).id)})}return Object.assign(z,{end:!g})},o);
  // 読み直し：自動保存の記録だけから
  const reads=[];for(let i=0;i<(o.n||1)+1;i++){await p.reload();await p.waitForTimeout(300);reads.push(await p.evaluate(J0=>{const s=__J.S,x=s.inv.filter(i=>i.j===J0);return{n:x.length,af:JSON.stringify(x.map(i=>[i.id,i.lv,i.af])),jd:s.jdex[J0]||0,fr:s.frag[J0]||0,vw:Object.keys(s.vw||{}).length,rvG:Object.keys(s.rvG||{}).length,inv:s.inv.length,k3:s.inv.filter(i=>i.k==='w'&&i.r===3&&!i.j).length,pd:(s.pd||[]).length,ids:new Set(s.inv.map(i=>i.id)).size===s.inv.length,jg:!document.querySelector('#jg').hidden}},r.J0))}
  const a=reads[0],z=reads[reads.length-1],ok=r.lootW?a.inv===r.inv0+2+(a.n-r.n0)/* 運よく神器も落ちた回は、その分も残る */&&z.inv===a.inv&&z.k3===a.k3/* 落とした2つが、読み直しても残る（極かどうかは運） */:(r.eqd==null||r.eqd)&&a.n-r.n0===1&&z.n===a.n&&a.af===z.af&&a.ids;
  console.log(PORT,ok?'○':'×',nm.padEnd(22,'　'),`${r.J0} 前${r.n0}→読み直し後${reads.map(x=>x.n).join('→')}本`,`図鑑${a.jd} 欠片${a.fr} 約束${r.pr}→${a.vw} 受取印${a.rvG} 所持${r.inv0}→${a.inv}`,r.lootW?'極の武器 '+a.k3+'→'+z.k3:'',r.dr!=null?'落ちていた物'+r.dr:'',r.eqd==null?'':'着けた '+r.eqd,'知らせ',a.jg,er.length?er.join('/'):'');await p.close()}
 await S0.b.close()})();
