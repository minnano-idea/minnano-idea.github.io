// 第6版■3：再戦の時の装備。ボタンに書いた事と、実際に始まる装備と、読み直した後の装備が、ぜんぶ同じか。node tools/saisen_test.js ポート
// 本当のボタンを押す。①今の装備で再戦 ②1か所だけ ③何か所も（一覧→変えない→着替える） ④消える合体技 ⑤見せた後に装備が変わった ⑥整えて再戦 ⑦退却 ⑧大物・今月の主
const L = require('./lib.js');
const P = process.argv[2] || 8765, ONLY = process.argv[3];
let ok = 0, all = 0;
const C = (n, f, x) => { all++; if (f) ok++; console.log(f ? '○' : '×', n, x || ''); };
// 今の装備・印を、くらべられる形に
const SN = () => ({ eq: Object.fromEntries(SLOTS.map(([k]) => { const i = eqItem(k); return [k, i ? i.id : 0]; })), nm: SLOTS.map(([k]) => { const i = eqItem(k); return i ? MQ.nm(i) + (MQ.has(i) ? '〔固〕' : '') : '-'; }).join(' '), mq: S.mq.slice().sort().join(), cb: calc().cb.map(c => c.n).join(), at: S.area + '-' + S.dg, inv: S.inv.length });
const same = (a, b) => JSON.stringify(a.eq) === JSON.stringify(b.eq) && a.mq === b.mq;
(async () => {
  const run = async (name, set, act) => {
    if (ONLY && !name.includes(ONLY)) return;
    const { b, p, er } = await L.open(P);
    try {
      await p.evaluate(L.mk);
      await p.evaluate(() => { window.IT = j => S.inv.find(i => i.j === j); window.FIX = (...js) => { for (const j of js) { const i = IT(j); S.eq[i.k === 'c' ? 'c1' : i.k] = i.id; MQ.add(i); } save(); }; window.GOLOSE = (a, d) => { S.area = a; S.dg = d; save(); start(a, d); TOBOSS(); LOSE(); }; });
      await p.evaluate(set);
      await p.waitForTimeout(700);
      const h = {
        p, sn: () => p.evaluate(SN), txt: q => p.evaluate(q => (document.querySelector(q) || {}).innerText || '', q),
        has: q => p.evaluate(q => { const e = document.querySelector(q); return !!e && !!e.offsetParent; }, q),
        tap: async q => { await p.click(q); await p.waitForTimeout(250); },
        // 戦いが始まるまで待つ（師匠の声などは、つぎへ）
        battle: async () => { for (let i = 0; i < 16; i++) { await p.waitForTimeout(250); const s = await p.evaluate(() => { if (scr === 'battle' && g) return 1; const e = [...document.querySelectorAll('#vo button,#pro button')].find(x => x.offsetParent); if (e) e.click(); return 0; }); if (s) return true; } return false; },
        // その字のボタン（主役の #r1 か、下の #r0。装備の提案は、わけによって主役になったり下になったりする）
        bt: async t => await p.evaluate(t => { for (const q of ['#r1', '#r0']) { const e = document.querySelector(q); if (e && e.offsetParent && e.innerText.includes(t)) return q; } return '#r1'; }, t),
        reload: async () => { await p.reload(); await p.waitForTimeout(700); },
      };
      await act(h);
      C(name + '：エラーなし', !er.length, er.slice(0, 1).join());
    } catch (e) { C(name + '：最後まで進んだ', false, e.message.slice(0, 160)); }
    await b.close();
  };
  const jobs = [];
  const J = (...a) => jobs.push(a);

  // ① 雪月花・氷渡りを固定、影踏みと焔喰を持っている。今の装備で再戦
  const s1 = () => { MK({ lv: 20, c: 2, d: 1, js: ['setsu', 'koori', 'kage', 'homura'], r: 2 }); FIX('setsu', 'koori'); GOLOSE(1, 1); };
  J('今の装備で再戦', s1, async h => {
    const a = await h.sn();
    await h.tap(await h.bt('今の装備で再戦'));
    C('今の装備で再戦：戦いが始まる', await h.battle());
    const b = await h.sn(); C('今の装備で再戦：装備も固定も、そのまま', same(a, b), b.nm);
    await h.reload(); const c = await h.sn(); C('今の装備で再戦：読み直しても、同じ', same(a, c), c.nm);
  });
  // ② 焔喰に替えて再戦：武器だけ替わり、氷渡りの固定は残る
  J('焔喰に替えて再戦', s1, async h => {
    const a = await h.sn(), t = (await h.txt('#rs [data-sg]')).replace(/\n+/g, '／');
    C('焔喰に替えて：ボタンに、替わる所・外れる固定・消える合体技', /焔喰に替えて再戦/.test(t) && /武器 雪月花 → 焔喰/.test(t) && /「雪月花」の固定が、外れる/.test(t) && /「氷獄」が、消える/.test(t), t);
    await h.tap('#rs [data-sg]'); C('焔喰に替えて：戦いが始まる', await h.battle());
    const b = await h.sn(), d = Object.keys(a.eq).filter(k => a.eq[k] !== b.eq[k]);
    C('焔喰に替えて：替わったのは武器だけ・氷渡りの固定は残る', d.join() === 'w' && /焔喰/.test(b.nm) && /氷渡り〔固〕/.test(b.nm) && !b.cb.includes('氷獄'), b.nm);
    await h.reload(); const c = await h.sn(); C('焔喰に替えて：読み直しても、同じ', same(b, c), c.nm);
    // 出陣の画面から、もう一度出ても替わらない
    await h.p.evaluate(() => { SR; S.area = 1; S.dg = 1; __J.home(); }); await h.p.waitForTimeout(200);
    if (await h.has('#go')) await h.tap('#go'); const o = await h.battle(), e = await h.sn(); C('焔喰に替えて：つぎの出陣でも、選んだ神器は外れない', o && e.eq.w === b.eq.w && e.eq.f === b.eq.f, e.nm);
  });
  // ③ 何か所も替える案：一覧に全部出る。「変えない」で何も変わらない。「着替える」で書いたとおり
  const s3 = () => { MK({ lv: 20, c: 2, d: 1, js: ['setsu', 'koori', 'homura', 'kage', 'raishin', 'tama'], r: 1 }); FIX('setsu', 'koori'); const hb = [makeItem(26, 3, { k: 'h' }), makeItem(26, 3, { k: 'b' })]; S.inv.push(...hb); save(); GOLOSE(1, 1);
    window.PLAN = MQ.plan(1, 1, 1); $('#rs').insertAdjacentHTML('beforeend', '<div id="t3">' + MQ.card(PLAN) + '</div>'); MQ.bind($('#t3'), PLAN, () => { window.GO3 = 1; start(1, 1); }); };
  J('何か所も', s3, async h => {
    const a = await h.sn(), n = await h.p.evaluate(() => [PLAN.ch.map(c => MQ.nm(c[0]) + '→' + MQ.nm(c[1])), PLAN.held.map(MQ.nm), PLAN.lost.map(c => c.n), PLAN.eqB]);
    C('何か所も：2か所より多く替わる案', n[0].length > 1, n[0].join('・'));
    await h.p.evaluate(() => document.querySelector('#t3 [data-sg]').click()); await h.p.waitForTimeout(250);
    const t = (await h.txt('#dt')).replace(/\n+/g, '／'); const m = [...n[0].flatMap(x => x.split('→')).filter(x => x !== 'なし'), ...n[2]].filter(x => !t.includes(x));
    C('何か所も：一覧に、替わる所と消える合体技が全部ある', !m.length && !(await h.p.evaluate(() => !!window.GO3)), m.length ? '足りない ' + m : t.slice(0, 200));
    C('何か所も：外れる固定の数も合う', (t.match(/固定が、外れる/g) || []).length === n[1].length, n[1].join('・'));
    await h.tap('#mq0'); let b = await h.sn(); C('何か所も：「変えない」で、何も変わらない', same(a, b) && !(await h.p.evaluate(() => !!window.GO3)), b.nm);
    await h.p.evaluate(() => document.querySelector('#t3 [data-sg]').click()); await h.p.waitForTimeout(250); await h.p.evaluate(() => { const x = [...document.querySelectorAll('#dt button')].find(e => /閉じる/.test(e.textContent)); x && x.click(); });
    b = await h.sn(); C('何か所も：「閉じる」でも、何も変わらない', same(a, b), b.nm);
    await h.p.evaluate(() => document.querySelector('#t3 [data-sg]').click()); await h.p.waitForTimeout(250); await h.tap('#mq1'); const g = await h.battle();
    b = await h.sn(); C('何か所も：着替えて始まる装備は、書いたとおり', g && Object.keys(b.eq).every(k => (n[3][k] || 0) === b.eq[k]), b.nm);
    await h.reload(); const c = await h.sn(); C('何か所も：読み直しても、同じ', same(b, c), c.nm);
  });
  // ④ 見せた後に、装備が変わっていたら、古い計画を書かずに見直す
  J('見せた後に変わった', s1, async h => {
    await h.p.evaluate(() => { const i = S.inv.find(x => x.k === 'h' && x.id !== S.eq.h) || makeItem(30, 3, { k: 'h' }); if (!S.inv.includes(i)) S.inv.push(i); S.eq.h = i.id; save(); });
    const a = await h.sn(); await h.tap('#rs [data-sg]'); const t = await h.txt('#dt'), b = await h.sn();
    C('見せた後に変わった：書かずに、見直した一覧を出す', /見直した/.test(t) && same(a, b), t.replace(/\n+/g, '／').slice(0, 90));
    await h.tap('#mq1'); const g = await h.battle(), c = await h.sn(); C('見せた後に変わった：武器だけ替わって始まる', g && c.eq.h === a.eq.h && c.eq.f === a.eq.f && c.eq.w !== a.eq.w, c.nm);
  });
  // ⑤ 装備を整えて再戦：拾った強い兜と鎧。神器の固定は外れない
  J('装備を整えて再戦', () => { MK({ lv: 12, c: 1, d: 1, js: ['kage'], r: 0 }); FIX('kage'); S.area = 1; S.dg = 1; save(); start(1, 1); TOBOSS(); S.inv.push(makeItem(24, 3, { k: 'w', wt: 'katana' }), makeItem(24, 3, { k: 'b' })); LOSE(); }, async h => {
    const a = await h.sn(), id5 = await h.bt('整えて再戦'), t = (await h.txt(id5)).replace(/\n+/g, '／'); C('整えて再戦：ボタンが出る', /整えて再戦/.test(t), t);
    C('整えて再戦：押す前は、替わっていない', !/剛力|獣断ち/.test(a.nm) && /(武器|鎧).*(→|替える)/.test(t), a.nm);
    await h.tap(id5); if (await h.has('#mq1')) { const x = await h.sn(); C('整えて再戦：一覧の間は、替わっていない', same(a, x)); await h.tap('#mq1'); }
    const g = await h.battle(), b = await h.sn(); C('整えて再戦：影踏みの固定はそのまま', g && b.eq.f === a.eq.f && /影踏み〔固〕/.test(b.nm), b.nm); await h.reload(); const c = await h.sn(); C('整えて再戦：読み直しても、同じ', same(b, c), c.nm);
  });
  // ⑥ 戦果の「もう一度」：焔喰を手に入れて「しまう」→ もう一度、で固定が外れない（依頼の再現条件）
  J('しまって、もう一度', () => { MK({ lv: 20, c: 2, d: 1, js: ['setsu', 'koori', 'kage'], r: 2 }); FIX('setsu', 'koori'); S.aim = 'homura'; save(); S.area = 0; S.dg = 1; start(0, 1); TOBOSS(); WIN(); const it = makeItem(20, 4, { j: 'homura' }); S.inv.push(it); S.jdex.homura = 1; save(); if (g) finish(true); }, async h => {
    await h.p.waitForTimeout(600); const a = await h.sn(), id = await h.has('#ra') ? '#ra' : '#r1'; C('しまって、もう一度：雪月花と氷渡りのまま', /雪月花〔固〕/.test(a.nm) && /氷渡り〔固〕/.test(a.nm), a.nm + '　' + id);
    await h.tap(id); const g = await h.battle(), b = await h.sn(); C('しまって、もう一度：始まっても、同じ', g && same(a, b), b.nm);
    await h.reload(); const c = await h.sn(); C('しまって、もう一度：読み直しても、同じ', same(a, c), c.nm);
  });
  // ⑦ 大物・今月の主：今の装備で再戦
  for (const kd of ['om', 'mo']) J(kd === 'om' ? '大物：今の装備で再戦' : '今月の主：今の装備で再戦', `(()=>{const kd=${JSON.stringify(kd)};MK({lv:60,c:6,d:3,js:['homura','setsu','naru','koori','kage']});S.clear[1]=2;if(kd==='mo'){S.c2=1;for(let i=6;i<12;i++)S.clear[i]=2;S.c2b=60}FIX('naru','koori');if(kd==='om'){for(let t=0;t<4&&!g;t++)omGo(t)}else moGo(1);window.T0=SLOTS.map(([k])=>S.eq[k]);TOBOSS();LOSE()})()`, async h => {
    const nm = kd === 'om' ? '大物' : '今月の主', a = await h.sn(); C(nm + '：鳴神断と氷渡りの固定のまま負けた', /鳴神断〔固〕/.test(a.nm) && /氷渡り〔固〕/.test(a.nm), a.nm);
    await h.tap(await h.bt('今の装備で再戦')); const g = await h.battle(), b = await h.sn(); C(nm + '：今の装備で再戦しても、同じ', g && same(a, b), b.nm);
    await h.reload(); const c = await h.sn(); C(nm + '：読み直しても、同じ', same(a, c), c.nm);
  });
  // 3つずつ同時に
  const q = jobs.slice(); await Promise.all([0, 1, 2].map(async () => { while (q.length) await run(...q.shift()); }));
  console.log(P, ok + '/' + all);
})();
