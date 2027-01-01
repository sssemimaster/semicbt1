// 움직이는 그림: 식각 공정 (플라즈마 · 건식 · 습식 · 선택비 · 보잉) (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, wig, TAU } = LIVE.kit, REG = LIVE.REG;
  const box = (g, x, y, w, h, c, al, r) => { if (w <= 0 || h <= 0) return; rr(g, x, y, w, h, r == null ? 6 : r); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const pick = (K, t, sec) => K[Math.floor(Math.max(0, t) / sec) % K.length];
  const saw = (t, sec, hold) => clamp((Math.max(0, t) % sec) / (sec - (hold == null ? 1.5 : hold)), 0, 1);
  const narrow = (W) => W < 520;
  const ion = (g, P, x, y, r, al) => { disc(g, x, y, r || 3.6, P.p, al); };
  const ele = (g, P, x, y, al) => { disc(g, x, y, 2.4, P.n, al); };
  const rad = (g, P, x, y, al) => { disc(g, x, y, 3, P.ok, al); };
  const key = (g, x, y, list) => { let X = x; list.forEach(([c, n]) => { disc(g, X + 4, y - 4, 4, c); X += 12 + tx(g, n, X + 11, y, { c, s: 11.5, w: 800 }) + 12; }); };

  // ========== 플라즈마 1. 시스 ==========
  const NE = { ccp: 1e16, icp: 1e17 };
  const sheath = (s) => { const te = 3, ld = 7434 * Math.sqrt(te / NE[s.m]) * 1e3; return { ld, d: 0.471 * ld * Math.pow(2 * s.v / te, 0.75) }; }; // mm
  REG['pls-sheath'] = {
    title: () => L('웨이퍼 앞의 어두운 층', 'The dark layer over the wafer'), h: (w) => (narrow(w) ? 280 : 300), st: { u: 1, v: 200, m: 'icp' },
    ctl: [{ k: 'u', n: () => L('점화 후', 'After ignition'), min: 0, max: 1, step: 0.01, f: (s) => (s.u < 0.2 ? L('점화 직후', 'Just lit') : s.u < 0.7 ? L('전자가 먼저 도착', 'Electrons arrive first') : L('시스 형성', 'Sheath formed')) },
      { k: 'v', n: () => L('시스 전압', 'Sheath voltage'), min: 20, max: 1000, step: 10, f: (s) => s.v.toFixed(0) + ' V' },
      { k: 'm', seg: [['ccp', () => L('낮은 밀도 10¹⁰', 'Low density 10¹⁰')], ['icp', () => L('높은 밀도 10¹¹', 'High density 10¹¹')]] }],
    auto(s, t) { const q = t % 16; s.u = clamp(q / 7, 0, 1); s.v = q < 8 ? 200 : Math.round((200 + 700 * Math.sin((q - 8) / 8 * Math.PI)) / 10) * 10; s.m = pick(['icp', 'ccp'], t, 16); },
    read(s) { const r = sheath(s); return [[L('시스 두께 (근사)', 'Sheath width (approx.)'), r.d.toFixed(2) + ' mm'], [L('가속되는 이온 에너지', 'Ion energy gained'), L('약 ', '~') + s.v.toFixed(0) + ' eV']]; },
    say: (s) => (s.u < 0.2 ? L('점화 직후에는 전자와 이온이 고르게 섞여 있다.', 'Right after ignition electrons and ions are evenly mixed.') : s.u < 0.7 ? L('가벼운 전자가 먼저 웨이퍼에 닿아 웨이퍼가 음으로 대전한다.', 'Light electrons reach the wafer first, charging it negative.') : L('음의 전위가 전자를 밀어내 양이온만 남은 층이 생긴다. 이온은 이 층에서 아래로 가속된다.', 'The negative potential repels electrons, leaving an ion-only layer where ions are accelerated downward.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, w = x1 - x0, yt = 26, yw = H - 40, k = clamp((s.u - 0.2) / 0.5, 0, 1), d = sheath(s).d, dp = clamp(16 + 46 * Math.sqrt(d), 20, 150) * ease(k), ys = yw - dp;
      key(g, x0 + 2, 17, [[P.p, L('이온', 'Ion')], [P.n, L('전자', 'Electron')], [P.ok, L('라디칼', 'Radical')]]);
      box(g, x0, yt, w, ys - yt, P.ac, 0.1); if (dp > 2) rect(g, x0, ys, w, dp, P.ink, 0.06);
      const N = narrow(W) ? 1 : 1.8, span = ys - yt - 14;
      for (let i = 0; i < 20 * N; i++) { const q = wig(i, t, 5); ion(g, P, x0 + 8 + hsh(i) * (w - 16) + q[0] * 0.5, yt + 8 + hsh(i + 71) * span + q[1] * 0.5, 3.4); }
      for (let i = 0; i < 20 * N; i++) { const q = wig(i + 40, t * 3.2, 9); ele(g, P, clamp(x0 + 8 + hsh(i + 13) * (w - 16) + q[0], x0 + 4, x1 - 4), clamp(yt + 8 + hsh(i + 29) * span + q[1], yt + 4, ys - 4)); }
      for (let i = 0; i < 12 * N; i++) { const q = wig(i + 90, t * 0.8, 10); rad(g, P, x0 + 10 + hsh(i + 53) * (w - 20) + q[0], clamp(yt + 10 + hsh(i + 61) * (yw - yt - 20) + q[1], yt + 4, yw - 4)); }
      if (k > 0.5) { const sp = Math.sqrt(s.v / 200); for (let i = 0; i < 10 * N; i++) { const v = (t * 0.9 * sp + hsh(i + 5)) % 1, x = x0 + 12 + hsh(i + 17) * (w - 24), y = ys + ease(v) * v * (dp - 4); ln(g, [[x, y - 4 - 16 * v * sp], [x, y]], P.p, 1.4); ion(g, P, x, y, 3.4); } }
      rect(g, x0, yw, w, 14, P.n, 0.55);
      const nm = Math.round(clamp((s.u - 0.05) / 0.6, 0, 1) * (narrow(W) ? 14 : 26)); for (let i = 0; i < nm; i++) tx(g, '−', x0 + 10 + (i + 0.5) * (w - 20) / (narrow(W) ? 14 : 26), yw + 11, { c: P.ink, s: 12, w: 800, a: 'center' });
      tx(g, L('웨이퍼', 'Wafer'), x0 + 6, H - 12, { c: P.sub, s: 11.5, w: 800 }); tx(g, L('플라즈마 (거의 중성)', 'Plasma (nearly neutral)'), x1 - 6, yt + 15, { c: P.ac, s: 11.5, w: 800, a: 'right', bg: P.bg });
      if (dp > 16) { ln(g, [[x0, ys], [x1, ys]], P.sub, 1, [4, 4]); tx(g, L('시스', 'Sheath'), x1 - 6, ys + 13, { c: P.ink, s: 11.5, w: 800, a: 'right', bg: P.bg }); }
    }
  };

  // ========== 플라즈마 2. 이온 보조 식각 ==========
  const SY = [[() => L('라디칼만', 'Radicals only'), 1], [() => L('라디칼 + 이온', 'Radicals + ions'), 10], [() => L('이온만', 'Ions only'), 0.5]];
  const syAt = (u) => Math.min(2, Math.floor(u * 3));
  REG['pls-synergy'] = {
    title: () => L('둘이 함께일 때 빨라진다', 'Faster together'), h: (w) => (narrow(w) ? 290 : 310), st: { u: 0.5 },
    ctl: [{ k: 'u', n: () => L('실험 시간', 'Experiment time'), min: 0, max: 0.999, step: 0.001, f: (s) => SY[syAt(s.u)][0]() }],
    auto(s, t) { s.u = saw(t, 13, 1) * 0.999; },
    read(s) { const i = syAt(s.u); return [[L('표면에 닿는 것', 'Hitting the surface'), SY[i][0]()], [L('식각 속도 (상대값)', 'Etch rate (relative)'), String(SY[i][1])]]; },
    say: (s) => [L('라디칼만으로도 반응은 일어나지만 느리다.', 'Radicals alone react, but slowly.'), L('이온이 표면 결합을 흔들어 반응 생성물이 훨씬 빨리 떨어져 나간다. 합보다 크게 빠르다.', 'Ions disrupt surface bonds so products leave far faster: much more than the sum.'), L('이온만으로는 원자를 조금 튕겨 낼 뿐이다.', 'Ions alone only knock off a few atoms.')][syAt(s.u)],
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, w = x1 - x0, i = syAt(s.u), u = s.u, depth = (v) => (Math.min(v, 1 / 3) * 1 + clamp(v - 1 / 3, 0, 1 / 3) * 10 + clamp(v - 2 / 3, 0, 1 / 3) * 0.5) * 3;
      const ys = 78, dy = depth(u) / depth(1) * 62, mw = w * 0.22;
      key(g, x0 + 2, 17, [[P.ok, L('라디칼', 'Radical')], [P.p, L('이온', 'Ion')]]);
      area(g, [[x0, ys], [x0 + mw, ys], [x0 + mw, ys + dy], [x1 - mw, ys + dy], [x1 - mw, ys], [x1, ys], [x1, ys + 90], [x0, ys + 90]], P.n, 0.35);
      rect(g, x0, ys - 14, mw, 14, P.ac, 0.8); rect(g, x1 - mw, ys - 14, mw, 14, P.ac, 0.8); tx(g, L('마스크', 'Mask'), x0 + 6, ys - 19, { c: P.ac, s: 11, w: 800 }); tx(g, L('실리콘', 'Silicon'), x0 + 8, ys + 80, { c: P.n, s: 11.5, w: 800 });
      const ix = x0 + mw + 6, iw = w - 2 * mw - 12;
      if (i < 2) for (let k = 0; k < 12; k++) { const v = (t * 0.45 + hsh(k)) % 1, q = wig(k, t * 2, 8); rad(g, P, clamp(ix + hsh(k + 3) * iw + q[0], ix, ix + iw), mix(26, ys + dy - 4, v) + q[1] * 0.4); }
      if (i > 0) for (let k = 0; k < 9; k++) { const v = (t * 1.1 + hsh(k + 30)) % 1, x = ix + (k + 0.5) / 9 * iw, y = mix(26, ys + dy - 4, v); ln(g, [[x, y - 13], [x, y]], P.p, 1.5); ion(g, P, x, y, 3.2); }
      const out = [2, 12, 1][i]; for (let k = 0; k < out; k++) { const v = (t * (i === 1 ? 0.8 : 0.3) + hsh(k + 60)) % 1, x = ix + hsh(k + 61) * iw + Math.sin(v * 5 + k) * 8, y = ys + dy - v * 70; disc(g, x, y, 4.6, P.e, 1 - v); }
      tx(g, L('노란 점: 휘발성 생성물', 'Yellow: volatile product'), x1 - 2, 17, { c: P.e, s: 11, w: 800, a: 'right' });
      const gy = H - 24, gt = H - 104, X = (v) => x0 + 4 + v * (w - 8), Y = (r) => gy - r / 10 * (gy - gt - 6);
      ln(g, [[x0 + 4, gt - 6], [x0 + 4, gy], [x1, gy]], P.line, 1.2);
      ln(g, [[X(0), Y(1)], [X(1 / 3), Y(1)], [X(1 / 3), Y(10)], [X(2 / 3), Y(10)], [X(2 / 3), Y(0.5)], [X(1), Y(0.5)]], P.ac, 2.4);
      ln(g, [[X(u), gt - 4], [X(u), gy]], P.ink, 1.2, [4, 4]); disc(g, X(u), Y(SY[i][1]), 5, P.ac);
      SY.forEach(([n], k) => tx(g, n(), X((k + 0.5) / 3), gy + 16, { c: k === i ? P.ink : P.sub, s: 11, w: 800, a: 'center' }));
      tx(g, L('식각 속도', 'Etch rate'), x0 + 10, gt + 2, { c: P.sub, s: 11 });
    }
  };

  // ========== 플라즈마 3. 소스와 바이어스 ==========
  const pw = (s) => { const e = 20 + 9.8 * s.b, rate = s.s / 100 * (Math.sqrt(e) - Math.sqrt(20)) / (Math.sqrt(1000) - Math.sqrt(20)); return { e, rate, sel: 20 - 15 * s.b / 100 }; };
  REG['pls-power'] = {
    title: () => L('이온의 수와 세기를 따로', 'Ion number and ion energy, separately'), h: (w) => (narrow(w) ? 260 : 280), st: { s: 60, b: 40 },
    ctl: [{ k: 's', n: () => L('소스 전력', 'Source power'), min: 10, max: 100, step: 5, f: (s) => s.s + '%' }, { k: 'b', n: () => L('바이어스 전력', 'Bias power'), min: 0, max: 100, step: 5, f: (s) => s.b + '%' }],
    auto(s, t) { const K = [[30, 30], [100, 30], [100, 100], [30, 100], [60, 40]], q = (t / 3) % 5, i = Math.floor(q), a = K[i], b = K[(i + 1) % 5], k = ease((q - i) * 1.6); s.s = Math.round(mix(a[0], b[0], k) / 5) * 5; s.b = Math.round(mix(a[1], b[1], k) / 5) * 5; },
    read(s) { const r = pw(s); return [[L('이온 수 (상대)', 'Ion flux (relative)'), (s.s / 100).toFixed(2)], [L('이온 에너지 (모형)', 'Ion energy (model)'), r.e.toFixed(0) + ' eV'], [L('식각 속도 (상대)', 'Etch rate (relative)'), r.rate.toFixed(2)], [L('마스크 선택비 (모형)', 'Mask selectivity (model)'), r.sel.toFixed(0) + ' : 1']]; },
    say: (s) => (s.b > 75 ? L('이온이 세게 때려 빠르고 곧게 깎이지만 마스크도 빨리 닳는다.', 'Hard-hitting ions etch fast and straight but wear the mask quickly.') : s.s > 75 ? L('이온과 라디칼의 수가 늘어 에너지를 크게 올리지 않고도 속도가 난다.', 'More ions and radicals give speed without much higher energy.') : L('소스는 플라즈마의 양, 바이어스는 이온이 떨어지는 세기를 정한다.', 'The source sets how much plasma there is; the bias sets how hard ions land.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, w = x1 - x0, r = pw(s), ys = H - 92, n = Math.round(s.s / 100 * (narrow(W) ? 16 : 30)), sp = Math.sqrt(r.e / 200);
      box(g, x0, 10, w, 74, P.ac, 0.06 + 0.18 * s.s / 100);
      for (let i = 0; i < n * 2; i++) { const q = wig(i, t * 1.4, 7); (i % 2 ? ion : ele)(g, P, clamp(x0 + 8 + hsh(i) * (w - 16) + q[0], x0 + 4, x1 - 4), clamp(20 + hsh(i + 9) * 56 + q[1], 14, 80), i % 2 ? 3.4 : undefined); }
      tx(g, L('플라즈마', 'Plasma'), x0 + 8, 24, { c: P.ac, s: 11.5, w: 800, bg: P.bg });
      const cw = w * 0.3, dp = 8 + 58 * r.rate, cx = x0 + w / 2;
      area(g, [[x0, ys], [cx - cw / 2, ys], [cx - cw / 2, ys + dp], [cx + cw / 2, ys + dp], [cx + cw / 2, ys], [x1, ys], [x1, H - 10], [x0, H - 10]], P.n, 0.32);
      const mh = 16 - 11 * s.b / 100; rect(g, x0, ys - mh, cx - cw / 2 - x0, mh, P.ac, 0.85); rect(g, cx + cw / 2, ys - mh, x1 - cx - cw / 2, mh, P.ac, 0.85);
      for (let i = 0; i < Math.max(2, Math.round(n / 2)); i++) { const v = (t * 0.8 * sp + hsh(i + 20)) % 1, x = cx - cw / 2 + 6 + hsh(i + 21) * (cw - 12), y = mix(86, ys + dp - 3, v); ln(g, [[x, y - 6 - 12 * sp], [x, y]], P.p, 1.5); ion(g, P, x, y, 2.6 + 1.6 * s.b / 100); }
      tx(g, L('마스크', 'Mask'), x0 + 6, ys - mh - 5, { c: P.ac, s: 11, w: 800 }); tx(g, L('식각 깊이', 'Depth'), cx + cw / 2 + 8, ys + dp, { c: P.ink, s: 11, w: 800, bg: P.bg }); ln(g, [[cx - cw / 2, ys + dp], [cx + cw / 2 + 4, ys + dp]], P.ink, 1, [3, 3]);
    }
  };

  // ========== 플라즈마 4. 이온 에너지 분포 ==========
  const ied = (s) => { const f = Math.pow(10, s.x), v = 500, d = 440 / (1 + Math.pow(f / 4, 1.5)); return { f, v, d }; };
  REG['pls-iedf'] = {
    title: () => L('바이어스 주파수와 에너지의 퍼짐', 'Bias frequency and energy spread'), h: (w) => (narrow(w) ? 220 : 240), st: { x: -0.4 },
    ctl: [{ k: 'x', n: () => L('바이어스 주파수', 'Bias frequency'), min: -0.4, max: 1.8, step: 0.02, f: (s) => { const f = ied(s).f; return (f < 10 ? f.toFixed(1) : f.toFixed(0)) + ' MHz'; } }],
    auto(s, t) { s.x = Math.round(mix(-0.4, 1.8, ease(saw(t, 12, 2.5))) * 50) / 50; },
    read(s) { const r = ied(s); return [[L('평균 이온 에너지', 'Mean ion energy'), r.v + ' eV'], [L('두 봉우리 간격 (모형)', 'Peak separation (model)'), r.d < 40 ? L('합쳐짐', 'Merged') : r.d.toFixed(0) + ' eV']]; },
    say: (s) => (ied(s).d > 220 ? L('주파수가 낮으면 이온이 RF 변화를 따라가 빠른 이온과 느린 이온으로 갈린다.', 'At low frequency ions follow the RF swing and split into fast and slow groups.') : ied(s).d > 40 ? L('주파수를 올릴수록 두 봉우리가 가까워진다.', 'Raising the frequency draws the two peaks together.') : L('주파수가 높으면 이온은 평균 전압만 느껴 에너지가 한곳에 모인다.', 'At high frequency ions feel only the average voltage, so energies bunch together.')),
    draw(g, W, H, s, t, P) {
      const r = ied(s), x0 = 20, x1 = W - 16, y0 = 24, y1 = H - 36, X = (e) => x0 + e / 1000 * (x1 - x0), sg = 26;
      const f = (e) => Math.exp(-(((e - r.v - r.d / 2) / sg) ** 2)) + Math.exp(-(((e - r.v + r.d / 2) / sg) ** 2));
      const p = [[x0, y1]]; for (let i = 0; i <= 240; i++) { const e = i / 240 * 1000; p.push([X(e), y1 - f(e) / 2 * (y1 - y0 - 6)]); } p.push([x1, y1]); area(g, p, P.ac, 0.25); ln(g, p, P.ac, 2.2);
      ln(g, [[x0, y1], [x1, y1]], P.line, 1.4); for (let e = 0; e <= 1000; e += 250) { ln(g, [[X(e), y1], [X(e), y1 + 4]], P.line, 1); tx(g, String(e), X(e), y1 + 16, { c: P.sub, s: 11, a: 'center' }); }
      tx(g, L('이온 에너지 (eV)', 'Ion energy (eV)'), x1, H - 5, { c: P.sub, s: 11, a: 'right' }); tx(g, L('이온 수', 'Ion count'), x0, 16, { c: P.sub, s: 11 });
      ln(g, [[X(r.v), y0], [X(r.v), y1]], P.sub, 1, [3, 4]);
    }
  };

  // ========== 플라즈마 5. 전하 축적 ==========
  const chg = (s) => { const q = (1 - 1 / (1 + s.a / 8)) * (s.m === 'pulse' ? 0.35 : 1); return { q, reach: 100 * (1 - 0.55 * q) }; };
  REG['pls-charge'] = {
    title: () => L('깊은 홈에 전하가 쌓인다', 'Charge builds up in deep features'), h: (w) => (narrow(w) ? 290 : 310), st: { a: 15, m: 'cont' },
    ctl: [{ k: 'm', seg: [['cont', () => L('연속 플라즈마', 'Continuous')], ['pulse', () => L('펄스 플라즈마', 'Pulsed')]] }, { k: 'a', n: () => L('종횡비', 'Aspect ratio'), min: 2, max: 40, step: 1, f: (s) => s.a + ' : 1' }],
    auto(s, t) { s.m = pick(['cont', 'pulse'], t, 9); s.a = Math.round(mix(3, 36, ease(saw(t, 9, 3)))); },
    read(s) { const r = chg(s); return [[L('바닥의 전하 (상대)', 'Charge at bottom (relative)'), r.q.toFixed(2)], [L('바닥에 닿는 이온 (모형)', 'Ions reaching bottom (model)'), r.reach.toFixed(0) + '%']]; },
    say: (s) => (s.m === 'pulse' ? L('전력을 끄는 짧은 동안 전자와 음이온이 홈 안으로 들어가 쌓인 전하를 지운다.', 'While power is briefly off, electrons and negative ions reach in and cancel the charge.') : L('전자는 비스듬히 날아 입구에 걸리고 이온만 바닥에 닿는다. 바닥이 양으로 대전해 다음 이온을 밀어낸다.', 'Electrons arrive at angles and stick near the mouth; only ions reach the bottom, which charges positive and deflects later ions.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, r = chg(s), mouth = 58, depth = clamp(40 + s.a * 4.4, 50, H - 126), hw = narrow(W) ? 30 : 40, yb = mouth + depth, off = s.m === 'pulse' && (t % 2) > 1.25;
      rect(g, 14, mouth, cx - hw - 14, H - mouth - 10, P.e, 0.22); rect(g, cx + hw, mouth, W - 14 - cx - hw, H - mouth - 10, P.e, 0.22); rect(g, cx - hw, yb, 2 * hw, H - yb - 10, P.n, 0.3);
      rect(g, 14, mouth - 12, cx - hw - 14, 12, P.ac, 0.85); rect(g, cx + hw, mouth - 12, W - 14 - cx - hw, 12, P.ac, 0.85);
      tx(g, L('마스크', 'Mask'), 18, mouth - 17, { c: P.ac, s: 11, w: 800 }); tx(g, L('절연막', 'Insulator'), 20, mouth + 18, { c: P.ink, s: 11.5, w: 800 });
      const nm = Math.round((off ? 2 : 6) * (1 - (s.m === 'pulse' ? 0.4 : 0))); for (let i = 0; i < nm; i++) [-1, 1].forEach((d) => tx(g, '−', cx + d * (hw + 7), mouth + 6 + i * 9, { c: P.n, s: 15, w: 800, a: 'center' }));
      const np = Math.round(r.q * 9); for (let i = 0; i < np; i++) tx(g, '+', cx - hw + (i + 0.5) * 2 * hw / Math.max(1, np), yb + 13, { c: P.p, s: 14, w: 800, a: 'center' });
      if (!off) for (let i = 0; i < 7; i++) { const v = (t * 0.75 + hsh(i)) % 1, x0 = cx - hw * 0.72 + i / 6 * hw * 1.44, bend = r.q * (x0 < cx ? -1 : 1) * hw * 0.8, x = x0 + bend * Math.pow(clamp((v - 0.5) * 2, 0, 1), 2), y = mix(6, yb - 4, v); ion(g, P, clamp(x, cx - hw + 3, cx + hw - 3), y, 3.4); ln(g, [[clamp(x - bend * 0.06 * v, cx - hw + 3, cx + hw - 3), y - 10], [clamp(x, cx - hw + 3, cx + hw - 3), y]], P.p, 1.3); }
      for (let i = 0; i < 9; i++) { const v = (t * 0.9 + hsh(i + 40)) % 1, dir = hsh(i + 41) < 0.5 ? -1 : 1, slope = off ? 0.08 : 0.7 + hsh(i + 42), x = cx + (hsh(i + 43) - 0.5) * hw * 1.4 + dir * slope * v * 70, y = mix(8, off ? yb - 6 : mouth + 56, v); if (off || y < mouth - 12 || Math.abs(x - cx) < hw) ele(g, P, clamp(x, cx - hw + 2, cx + hw - 2), y); }
      tx(g, off ? L('전력 꺼짐', 'Power off') : L('전력 켜짐', 'Power on'), W - 16, 16, { c: off ? P.sub : P.p, s: 11.5, w: 800, a: 'right' }); key(g, 16, 16, [[P.p, L('이온', 'Ion')], [P.n, L('전자', 'Electron')]]);
    }
  };

  // ========== 건식 1. 화학과 물리의 비율 ==========
  REG['dry-mix'] = {
    title: () => L('섞는 비율에 따라 단면이 달라진다', 'The mix changes the profile'), h: () => 214, st: { r: 0.55 },
    ctl: [{ k: 'r', n: () => L('화학 작용 ↔ 이온 충돌', 'Chemistry ↔ ion bombardment'), min: 0, max: 1, step: 0.01, f: (s) => (s.r < 0.25 ? L('화학 위주', 'Mostly chemical') : s.r < 0.82 ? L('함께 (RIE)', 'Both (RIE)') : L('물리 위주', 'Mostly physical')) }],
    auto(s, t) { s.r = Math.round(pick([0.05, 0.55, 0.98, 0.55], t, 3.5) * 100) / 100; },
    read(s) { const a = s.r < 0.25, b = s.r >= 0.82; return [[L('단면', 'Profile'), a ? L('등방성', 'Isotropic') : b ? L('수직, 모서리 깎임', 'Vertical, faceted') : L('수직', 'Vertical')], [L('선택비', 'Selectivity'), a ? L('높음', 'High') : b ? L('낮음', 'Low') : L('중간', 'Medium')], [L('이온 손상', 'Ion damage'), a ? L('적음', 'Little') : b ? L('큼', 'Large') : L('중간', 'Medium')]]; },
    say: (s) => (s.r < 0.25 ? L('라디칼이 사방에서 닿아 마스크 밑까지 파인다.', 'Radicals arrive from all sides and cut under the mask.') : s.r >= 0.82 ? L('충돌은 막을 가리지 않는다. 마스크 모서리가 깎이고 바닥 가장자리가 더 파인다.', 'Bombardment spares nothing: mask corners facet and the floor edges trench.') : L('이온이 닿는 바닥에서 반응이 빨라져 아래로만 깎인다.', 'Reaction is fastest where ions land, so etching goes straight down.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, ys = 92, h = 92, r = s.r, o = narrow(W) ? 46 : 70, lat = Math.pow(clamp(1 - r / 0.55, 0, 1), 1.2) * (narrow(W) ? 46 : 66), ph = clamp((r - 0.7) / 0.3, 0, 1), d = 80;
      const p = [[14, ys], [cx - o - lat, ys]];
      for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI / 2; p.push(lat > 1 ? [cx - o - lat * Math.cos(a), ys + d * Math.sin(a)] : [cx - o, ys + d * i / 12]); }
      p.push([cx - o + 10, ys + d + 9 * ph], [cx - o + 26, ys + d], [cx + o - 26, ys + d], [cx + o - 10, ys + d + 9 * ph]);
      for (let i = 12; i >= 1; i--) { const a = i / 12 * Math.PI / 2; p.push(lat > 1 ? [cx + o + lat * Math.cos(a), ys + d * Math.sin(a)] : [cx + o, ys + d * i / 12]); }
      p.push([cx + o + lat, ys], [W - 14, ys], [W - 14, ys + h], [14, ys + h]);
      area(g, p, P.e, 0.4); rect(g, 14, ys + h, W - 28, 20, P.n, 0.3);
      const mh = 30 - 18 * ph, f = 14 * ph; [[14, cx - o, 1], [cx + o, W - 14, -1]].forEach(([a, b, d1]) => area(g, d1 > 0 ? [[a, ys - mh], [b - f, ys - mh], [b, ys - mh + f], [b, ys], [a, ys]] : [[a + f, ys - mh], [b, ys - mh], [b, ys], [a, ys], [a, ys - mh + f]], P.ac, 0.85));
      tx(g, L('마스크', 'Mask'), 20, ys - mh - 6, { c: P.ac, s: 11.5, w: 800 }); tx(g, L('깎는 막', 'Film'), 20, ys + h - 10, { c: P.ink, s: 11.5, w: 800 }); tx(g, L('아래층', 'Underlayer'), 20, ys + h + 14, { c: P.n, s: 11, w: 800 });
      const ni = Math.round(r * 9); for (let i = 0; i < ni; i++) { const v = (t * 1 + hsh(i)) % 1, x = cx - o + 6 + (i + 0.5) / ni * (2 * o - 12), y = mix(6, ys + d - 4, v); ln(g, [[x, y - 12], [x, y]], P.p, 1.5); ion(g, P, x, y, 3.2); }
      const nr = Math.round((1 - r) * 14); for (let i = 0; i < nr; i++) { const v = (t * 0.4 + hsh(i + 30)) % 1, q = wig(i, t * 2.4, 14); rad(g, P, clamp(cx + (hsh(i + 31) - 0.5) * 2 * (o + lat * v) + q[0] * v, cx - o - lat * v + 4, cx + o + lat * v - 4), mix(8, ys + d - 6, v)); }
      key(g, W - (narrow(W) ? 128 : 140), 16, [[P.p, L('이온', 'Ion')], [P.ok, L('라디칼', 'Radical')]]);
    }
  };

  // ========== 건식 2. 휘발성 생성물 ==========
  const VOL = { Si: { F: ['SiF₄', -86, '−86 °C'], Cl: ['SiCl₄', 58, '58 °C'] }, Al: { F: ['AlF₃', 1290, L('약 1290 °C (승화)', '~1290 °C (sublimes)')], Cl: ['AlCl₃', 180, L('약 180 °C (승화)', '~180 °C (sublimes)')] }, Cu: { F: ['CuF₂', 1670, L('1000 °C 넘음', 'above 1000 °C')], Cl: ['CuCl', 1490, L('약 1490 °C', '~1490 °C')] } };
  REG['dry-volatile'] = {
    title: () => L('생성물이 날아가야 깎인다', 'Etching needs a volatile product'), h: (w) => (narrow(w) ? 230 : 250), st: { m: 'Si', g: 'F' },
    ctl: [{ k: 'm', seg: [['Si', () => L('실리콘', 'Silicon')], ['Al', () => L('알루미늄', 'Aluminium')], ['Cu', () => L('구리', 'Copper')]] }, { k: 'g', seg: [['F', () => L('불소계', 'Fluorine')], ['Cl', () => L('염소계', 'Chlorine')]] }],
    auto(s, t) { const K = [['Si', 'F'], ['Si', 'Cl'], ['Al', 'F'], ['Al', 'Cl'], ['Cu', 'F'], ['Cu', 'Cl']]; [s.m, s.g] = pick(K, t, 3.4); },
    read(s) { const v = VOL[s.m][s.g]; return [[L('생성물', 'Product'), v[0]], [L('끓는점·승화점', 'Boiling / sublimation'), v[2]], [L('결과', 'Result'), v[1] < 200 ? L('날아가 식각됨', 'Leaves, film etches') : L('표면에 남음', 'Stays on the surface')]]; },
    say: (s) => (VOL[s.m][s.g][1] < 200 ? L('생성물이 기체가 되어 배기되고, 새 표면이 드러나 식각이 이어진다.', 'The product leaves as gas, exposing fresh surface.') : s.m === 'Cu' ? L('구리는 어느 쪽도 잘 날아가지 않는다. 그래서 식각 대신 홈을 파고 채운 뒤 갈아 내는 다마신을 쓴다.', 'Copper forms no volatile halide, so it is patterned by damascene: fill a trench, then polish.') : L('생성물이 표면을 덮어 식각이 멈춘다. 알루미늄에 염소를 쓰는 이유이다.', 'The product coats the surface and stops the etch; that is why aluminium uses chlorine.')),
    draw(g, W, H, s, t, P) {
      const v = VOL[s.m][s.g], ok = v[1] < 200, x0 = 14, x1 = W - 14, n = narrow(W) ? 14 : 28, cw = (x1 - x0) / n, ys = H - 74, col = s.g === 'F' ? P.ok : P.ac, lt = t % 3.4;
      for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) disc(g, x0 + (i + 0.5) * cw + (r % 2 ? cw / 2 : 0) * (i < n - 1 ? 1 : 0), ys + r * 18, 7.5, s.m === 'Si' ? P.n : s.m === 'Al' ? P.sub : P.e, 0.8);
      for (let i = 0; i < 12; i++) { const u = (t * 0.6 + hsh(i)) % 1; disc(g, x0 + 10 + hsh(i + 2) * (x1 - x0 - 20), mix(24, ys - 14, u), 4, col); }
      if (ok) for (let i = 0; i < 8; i++) { const u = (t * 0.45 + hsh(i + 9)) % 1, x = x0 + 16 + (i + 0.3) / 8 * (x1 - x0 - 40), y = mix(ys - 6, 26, u); disc(g, x, y, 7, P.n, 1 - u); for (let k = 0; k < 3; k++) disc(g, x + Math.cos(k * 2.1 + u * 4) * 9, y + Math.sin(k * 2.1 + u * 4) * 9, 3.6, col, 1 - u); }
      else { const m = Math.round(clamp(lt / 2.2, 0, 1) * n); for (let i = 0; i < m; i++) { const j = (i * 7) % n; disc(g, x0 + (j + 0.5) * cw, ys - 12, 6.5, col, 0.9); } }
      tx(g, s.g === 'F' ? L('불소 라디칼', 'F radicals') : L('염소 라디칼', 'Cl radicals'), x0 + 2, 16, { c: col, s: 11.5, w: 800 }); tx(g, v[0], x1 - 2, 16, { c: ok ? P.ok : P.p, s: 14, w: 800, a: 'right' });
      tx(g, ok ? L('기체로 배기', 'Pumped away') : L('표면에 쌓임', 'Builds up'), W / 2, H - 8, { c: ok ? P.ok : P.p, s: 12, w: 800, a: 'center' });
    }
  };

  // ========== 건식 3. 단계와 종점 ==========
  const left = (x, u) => clamp((1 / Math.max(x, 0.01) - (1 - u)) / (2 * u), 0, 1);
  const stp = (s) => { const u = s.n / 100, a = 1 / (1 + u), b = 1 / (1 - u); return { u, a, b, sig: left(s.x, u), ph: s.x < 0.1 ? 0 : s.x < a ? 1 : s.x < b ? 2 : 3 }; };
  const PH = [() => L('자연 산화막 제거', 'Breakthrough'), () => L('주 식각', 'Main etch'), () => L('종점 구간', 'Endpoint'), () => L('과식각', 'Over-etch')];
  REG['dry-steps'] = {
    title: () => L('빛의 세기가 꺾이는 때가 종점', 'The emission drop marks the endpoint'), h: (w) => (narrow(w) ? 300 : 320), st: { x: 0.6, n: 5 },
    ctl: [{ k: 'x', n: () => L('식각 시간', 'Etch time'), min: 0, max: 1.5, step: 0.01, f: (s) => PH[stp(s).ph]() }, { k: 'n', n: () => L('웨이퍼 안 속도 편차', 'Rate spread across wafer'), min: 2, max: 20, step: 1, f: (s) => '±' + s.n + '%' }],
    auto(s, t) { s.n = pick([5, 15], t, 12); s.x = Math.round(saw(t, 12, 2) * 150) / 100; },
    read(s) { const r = stp(s); return [[L('생성물 발광 (상대)', 'Product emission'), (r.sig * 100).toFixed(0) + '%'], [L('지금 단계', 'Step now'), PH[r.ph]()], [L('신호가 꺾이는 폭', 'Length of the fall'), ((r.b - r.a) * 100).toFixed(0) + L('% (주 식각 시간 대비)', '% of main-etch time')]]; },
    say: (s) => [L('표면의 얇은 산화막을 이온 위주 조건으로 먼저 뚫는다.', 'An ion-rich step first breaks through the thin surface oxide.'), L('막이 웨이퍼 전체에 남아 있어 생성물의 빛이 일정하다.', 'Film remains everywhere, so the product emission holds steady.'), L('빠른 자리부터 막이 없어져 빛이 줄어든다. 편차가 클수록 천천히 꺾인다.', 'Fast spots clear first and the light falls; a wider spread makes a slower fall.'), L('남은 찌꺼기를 없애려고 선택비가 높은 조건으로 바꿔 조금 더 깎는다.', 'A high-selectivity step removes what is left.')][stp(s).ph],
    draw(g, W, H, s, t, P) {
      const r = stp(s), x0 = 14, x1 = W - 14, w = x1 - x0, cw = (w - 16) / 3, y0 = 34, fh = 70;
      [[L('빠른 자리', 'Fast spot'), 1 + r.u], [L('평균', 'Average'), 1], [L('늦은 자리', 'Slow spot'), 1 - r.u]].forEach(([n, k], i) => {
        const x = x0 + i * (cw + 8), rem = clamp(1 - s.x * k, 0, 1), o = cw * 0.34;
        rect(g, x, y0 + fh, cw, 8, P.ok, 0.85); rect(g, x, y0 + fh + 8, cw, 16, P.n, 0.3);
        rect(g, x, y0, (cw - o) / 2, fh, P.e, 0.45); rect(g, x + (cw + o) / 2, y0, (cw - o) / 2, fh, P.e, 0.45); rect(g, x + (cw - o) / 2, y0 + fh * (1 - rem), o, fh * rem, P.e, 0.45);
        rect(g, x, y0 - 8, (cw - o) / 2, 8, P.ac, 0.85); rect(g, x + (cw + o) / 2, y0 - 8, (cw - o) / 2, 8, P.ac, 0.85);
        tx(g, n, x + cw / 2, y0 - 14, { c: P.ink, s: 11.5, w: 800, a: 'center' }); if (rem <= 0) tx(g, L('뚫림', 'Clear'), x + cw / 2, y0 + fh - 8, { c: P.ok, s: 11, w: 800, a: 'center' });
        if (rem > 0) for (let q = 0; q < 3; q++) { const v = (t * 1.2 + q / 3 + i * 0.2) % 1; ion(g, P, x + cw / 2 + (q - 1) * o * 0.28, mix(y0 - 4, y0 + fh * (1 - rem) - 3, v), 2.4); }
      });
      tx(g, L('초록: 아래 산화막', 'Green: oxide underneath'), x1, y0 + fh + 40, { c: P.ok, s: 11, w: 800, a: 'right' });
      const gt = y0 + fh + 50, gy = H - 24, X = (v) => x0 + 4 + v / 1.5 * (w - 8), Y = (v) => gy - v * (gy - gt - 24);
      rect(g, X(r.a), gt, X(r.b) - X(r.a), gy - gt, P.e, 0.14);
      ln(g, [[x0 + 4, gt], [x0 + 4, gy], [x1, gy]], P.line, 1.2);
      const p = []; for (let i = 0; i <= 150; i++) { const v = i / 100; p.push([X(v), Y(v < 0.1 ? mix(0.55, 1, v / 0.1) : left(v, r.u))]); } ln(g, p, P.sub, 1.2, [3, 4]); ln(g, p.filter((q) => q[0] <= X(s.x) + 0.1), P.ac, 2.6);
      disc(g, X(s.x), Y(s.x < 0.1 ? mix(0.55, 1, s.x / 0.1) : r.sig), 5, P.ac);
      tx(g, L('플라즈마 발광 세기', 'Plasma emission'), x0 + 10, gt + 10, { c: P.sub, s: 11 }); tx(g, L('시간', 'Time'), x1, H - 7, { c: P.sub, s: 11, a: 'right' }); tx(g, L('종점', 'Endpoint'), X((r.a + r.b) / 2), H - 7, { c: P.e, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 건식 4. 보쉬 공정 ==========
  REG['dry-bosch'] = {
    title: () => L('깎고 덮기를 번갈아', 'Etch, coat, repeat'), h: (w) => (narrow(w) ? 270 : 290), st: { u: 1, s: 4 },
    ctl: [{ k: 'u', n: () => L('진행', 'Progress'), min: 0, max: 1, step: 0.002, f: (s) => { const c = s.u * 4.999, ph = Math.floor((c % 1) * 3); return [L('등방 식각', 'Isotropic etch'), L('보호막 증착', 'Polymer coat'), L('바닥 보호막 제거', 'Open the floor')][ph]; } }, { k: 's', n: () => L('한 번의 식각 시간', 'Etch time per cycle'), min: 1, max: 8, step: 0.5, f: (s) => s.s.toFixed(1) + L('초', ' s') }],
    auto(s, t) { s.s = pick([4, 7, 2], t, 12); s.u = saw(t, 12, 2); },
    read(s) { const d = 0.15 * s.s; return [[L('한 번에 파는 깊이 (모형)', 'Depth per cycle (model)'), d.toFixed(2) + ' µm'], [L('옆벽 물결 깊이 (모형)', 'Scallop depth (model)'), (d * 250).toFixed(0) + ' nm'], [L('50 µm를 파려면', 'Cycles for 50 µm'), Math.ceil(50 / d) + L('회', '')]]; },
    say: (s) => (s.s > 5 ? L('식각을 길게 하면 빨리 파지만 옆벽의 물결이 커진다.', 'Long etch steps dig fast but leave big scallops.') : s.s < 3 ? L('짧게 자주 바꾸면 옆벽은 매끈해지지만 횟수가 늘어난다.', 'Short, frequent switching smooths the wall but needs more cycles.') : L('식각, 보호막, 바닥 열기를 되풀이해 수직한 깊은 구멍을 판다.', 'Repeating etch, coat and floor-open digs a deep vertical hole.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, hw = narrow(W) ? 44 : 60, ys = 40, step = 8 + s.s * 3.9, c = s.u * 4.999, done = Math.floor(c), f = (c % 1) * 3, ph = Math.floor(f), bul = step * 0.28;
      const side = (d) => { const p = []; for (let i = 0; i <= done; i++) { const g1 = i === done ? (ph === 0 ? clamp(f, 0, 1) : 1) : 1; for (let j = 0; j <= 8; j++) { const v = j / 8; p.push([cx + d * (hw + bul * g1 * Math.sin(v * Math.PI)), ys + i * step + v * step * g1]); } } return p; };
      const l = side(-1), r = side(1), yb = l[l.length - 1][1];
      area(g, [[14, ys], ...l, ...r.slice().reverse(), [W - 14, ys], [W - 14, H - 8], [14, H - 8]], P.n, 0.3);
      rect(g, 14, ys - 12, cx - hw - 14, 12, P.ac, 0.85); rect(g, cx + hw, ys - 12, W - 14 - cx - hw, 12, P.ac, 0.85);
      const coat = done * step + (ph >= 1 ? step : 0); if (coat > 0) [l, r].forEach((a) => ln(g, a.filter((q) => q[1] <= ys + coat + 0.1), P.e, 3));
      if (ph === 1) ln(g, [[cx - hw, yb], [cx + hw, yb]], P.e, 3);
      if (ph === 2) ln(g, [[cx - hw, yb], [cx - hw * (1 - clamp(f - 2, 0, 1)) - 1, yb]], P.e, 3);
      if (ph === 2) for (let i = 0; i < 6; i++) { const v = (t * 1.6 + hsh(i)) % 1, x = cx - hw * 0.7 + i / 5 * hw * 1.4; ion(g, P, x, mix(28, yb - 4, v), 3); }
      else for (let i = 0; i < 10; i++) { const v = (t * 0.7 + hsh(i)) % 1; disc(g, cx + (hsh(i + 4) - 0.5) * hw * 1.6, mix(28, yb - 5, v), 3, ph === 0 ? P.ok : P.e); }
      tx(g, [L('① SF₆: 사방으로 식각', '① SF₆: etch in all directions'), L('② C₄F₈: 폴리머 덮기', '② C₄F₈: coat with polymer'), L('③ 이온: 바닥만 걷기', '③ Ions: open the floor')][ph], cx, 18, { c: P.ink, s: 12.5, w: 800, a: 'center' });
      tx(g, L('실리콘', 'Silicon'), 20, H - 16, { c: P.n, s: 11.5, w: 800 }); tx(g, L('노란 선: 보호막', 'Yellow: polymer'), W - 18, H - 16, { c: P.e, s: 11, w: 800, a: 'right' });
    }
  };

  // ========== 건식 5. 원자층 식각 ==========
  const ALE = [() => L('염소 흡착', 'Chlorine dose'), () => L('배기', 'Purge'), () => L('약한 Ar 이온', 'Gentle Ar ions'), () => L('배기', 'Purge')];
  REG['dry-ale'] = {
    title: () => L('한 주기에 한 층', 'One layer per cycle'), h: (w) => (narrow(w) ? 230 : 250), st: { u: 0.5, e: 'ok' },
    ctl: [{ k: 'u', n: () => L('한 주기', 'One cycle'), min: 0, max: 0.999, step: 0.001, f: (s) => ALE[Math.floor(s.u * 4)]() }, { k: 'e', seg: [['low', () => L('이온 약함', 'Too weak')], ['ok', () => L('알맞음', 'In window')], ['high', () => L('이온 셈', 'Too strong')]] }],
    auto(s, t) { s.e = pick(['ok', 'low', 'ok', 'high'], t, 6); s.u = (t % 6) / 6 * 0.999; },
    read(s) { return [[L('지금', 'Now'), ALE[Math.floor(s.u * 4)]()], [L('한 주기에 깎이는 양 (모형)', 'Removed per cycle (model)'), { low: L('한 층 미만', 'Under a layer'), ok: L('약 한 층', 'About one layer'), high: L('한 층 넘음, 거칠어짐', 'Over a layer, rough') }[s.e]]]; },
    say: (s) => (s.e === 'low' ? L('에너지가 모자라면 바뀐 층도 다 떨어지지 않는다.', 'Too little energy leaves part of the modified layer.') : s.e === 'high' ? L('에너지가 크면 아래 층까지 튕겨 나가 자기 제한이 깨진다.', 'Too much energy sputters the layer below and the self-limit is lost.') : L('염소가 표면 한 층만 바꾸고, 이온은 그 바뀐 층만 떼어 낸다.', 'Chlorine alters only the top layer and ions remove only that layer.')),
    draw(g, W, H, s, t, P) {
      const n = narrow(W) ? 13 : 26, x0 = 14, cw = (W - 28) / n, ys = H - 92, ph = Math.floor(s.u * 4), f = (s.u * 4) % 1;
      for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * cw, y = ys + r * 19;
        const gone = (r === 0 && (ph > 2 || (ph === 2 && hsh(i) < f * 1.2)) && (s.e !== 'low' || hsh(i + 99) < 0.5)) || (r === 1 && s.e === 'high' && (ph > 2 || (ph === 2 && f > 0.5)) && hsh(i + 7) < 0.4);
        if (gone) continue; disc(g, x, y, 8, P.n, 0.7);
        if (r === 0 && (ph > 0 || hsh(i + 5) < f * 1.2)) disc(g, x, y - 10, 4.5, P.ok);
      }
      if (ph === 0) for (let i = 0; i < 16; i++) { const v = (t * 0.9 + hsh(i)) % 1; disc(g, x0 + hsh(i + 2) * (W - 28), mix(24, ys - 20, v), 4, P.ok); }
      if (ph === 2) for (let i = 0; i < 9; i++) { const v = (t * (s.e === 'high' ? 2 : s.e === 'low' ? 0.5 : 1.1) + hsh(i)) % 1, x = x0 + (i + 0.5) / 9 * (W - 28), y = mix(24, ys - 12, v); ln(g, [[x, y - (s.e === 'high' ? 24 : s.e === 'low' ? 6 : 13)], [x, y]], P.p, 1.6); ion(g, P, x, y, 3.6); }
      if (ph === 1 || ph === 3) for (let i = 0; i < 10; i++) { const v = (t * 1.2 + hsh(i)) % 1; arw(g, x0 + v * (W - 56), 32 + hsh(i + 3) * (ys - 66), x0 + v * (W - 56) + 20, 32 + hsh(i + 3) * (ys - 66), P.line, 1.4); }
      tx(g, `${ph + 1}. ${ALE[ph]()}`, W / 2, 16, { c: P.ink, s: 12.5, w: 800, a: 'center' });
    }
  };

  // ========== 습식 1. 속도를 정하는 단계 ==========
  const wr = (s) => { const T = 273 + s.T, rx = Math.exp(0.6 / 8.617e-5 * (1 / 298 - 1 / T)), df = 4 * (1 + 2 * Math.sqrt(s.a / 100)) * T / 298; return { rx, df, r: 1 / (1 / rx + 1 / df) }; };
  REG['wet-rate'] = {
    title: () => L('느린 쪽이 속도를 정한다', 'The slower step sets the rate'), h: (w) => (narrow(w) ? 260 : 270), st: { T: 25, a: 20 },
    ctl: [{ k: 'T', n: () => L('약액 온도', 'Bath temperature'), min: 25, max: 80, step: 1, f: (s) => s.T + ' °C' }, { k: 'a', n: () => L('교반 세기', 'Agitation'), min: 0, max: 100, step: 5, f: (s) => s.a + '%' }],
    auto(s, t) { const q = t % 18; s.T = q < 6 ? Math.round(mix(25, 70, ease(q / 5))) : q < 13 ? 70 : Math.round(mix(70, 25, ease((q - 13) / 4))); s.a = q < 7 ? 10 : Math.round(mix(10, 100, ease((q - 7) / 4)) / 5) * 5; },
    read(s) { const r = wr(s); return [[L('반응이 낼 수 있는 속도', 'Reaction could do'), r.rx.toFixed(1)], [L('공급이 댈 수 있는 속도', 'Supply could do'), r.df.toFixed(1)], [L('실제 속도 (상대)', 'Actual rate (relative)'), r.r.toFixed(1)]]; },
    say: (s) => { const r = wr(s); return r.rx < r.df * 0.6 ? L('반응이 느린 구간. 온도에 민감하고 교반의 영향은 작다.', 'Reaction-limited: temperature matters, stirring hardly does.') : r.df < r.rx * 0.6 ? L('공급이 느린 구간. 온도를 올려도 덜 빨라지고 교반이 중요하다.', 'Transport-limited: heating helps less, stirring matters.') : L('반응과 공급이 비슷해 둘 다 속도에 영향을 준다.', 'Both steps are comparable and both count.'); },
    draw(g, W, H, s, t, P) {
      const r = wr(s), x0 = 14, w = W * (narrow(W) ? 0.52 : 0.6), ys = H - 40, dl = clamp(110 / (1 + 2 * Math.sqrt(s.a / 100)), 24, 110), yl = ys - dl;
      box(g, x0, 22, w, ys - 22, P.n, 0.09); rect(g, x0, yl, w, dl, P.e, 0.16); ln(g, [[x0, yl], [x0 + w, yl]], P.e, 1.4, [5, 4]); rect(g, x0, ys, w, 16, P.n, 0.5);
      for (let i = 0; i < 26; i++) { const q = wig(i, t * (0.6 + s.a / 40), 8 + s.a / 8); disc(g, clamp(x0 + 8 + hsh(i) * (w - 16) + q[0], x0 + 4, x0 + w - 4), clamp(30 + hsh(i + 5) * (yl - 38) + q[1] * 0.5, 26, yl - 4), 3.4, P.ac); }
      const m = Math.round(clamp(r.r, 1, 20)); for (let i = 0; i < Math.min(12, m); i++) { const v = (t * 0.35 * (1 + r.r / 6) + hsh(i + 20)) % 1; disc(g, x0 + 10 + hsh(i + 21) * (w - 20), mix(yl, ys - 4, v), 3.4, P.ac); }
      tx(g, L('약액', 'Solution'), x0 + 8, 38, { c: P.ac, s: 11.5, w: 800 }); tx(g, L('경계층', 'Boundary layer'), x0 + w - 6, yl + 14, { c: P.e, s: 11, w: 800, a: 'right', bg: P.bg }); tx(g, L('막', 'Film'), x0 + w / 2, H - 8, { c: P.n, s: 11.5, w: 800, a: 'center' });
      const bx = x0 + w + 16, bw = (W - 14 - bx) / 3, top = 40, M = 22;
      [[L('반응', 'React'), r.rx, P.p], [L('공급', 'Supply'), r.df, P.e], [L('실제', 'Actual'), r.r, P.ac]].forEach(([n, v, c], i) => { const h = clamp(v / M, 0.02, 1) * (ys - top); box(g, bx + i * bw + 3, ys - h, bw - 8, h, c, 0.85, 3); tx(g, n, bx + i * bw + bw / 2 - 1, ys + 14, { c: P.sub, s: 11, w: 800, a: 'center' }); tx(g, v > M ? `${M}+` : v.toFixed(1), bx + i * bw + bw / 2 - 1, ys - h - 5, { c, s: 11.5, w: 800, a: 'center' }); });
    }
  };

  // ========== 습식 2. 언더컷 ==========
  const ud = (s) => { const h = 100, d = h * (1 + s.o / 100); return { h, d, top: 200 + 2 * d, bot: s.o >= 0 ? 200 + 2 * Math.sqrt(Math.max(0, d * d - h * h)) : 0 }; };
  REG['wet-under'] = {
    title: () => L('아래로 판 만큼 옆으로도 판다', 'As much sideways as down'), h: () => 180, st: { o: 0, m: 'wet' },
    ctl: [{ k: 'm', seg: [['wet', () => L('습식 (등방)', 'Wet (isotropic)')], ['dry', () => L('건식 (이방)', 'Dry (anisotropic)')]] }, { k: 'o', n: () => L('식각 시간 (막이 뚫리는 때 = 0%)', 'Etch time (film cleared = 0%)'), min: -80, max: 80, step: 5, f: (s) => (s.o > 0 ? '+' : s.o < 0 ? '−' : '') + Math.abs(s.o) + '%' }],
    auto(s, t) { s.m = pick(['wet', 'dry'], t, 10); s.o = Math.round(mix(-80, 60, ease(saw(t, 10, 3))) / 5) * 5; },
    read(s) { const r = ud(s), dry = s.m === 'dry'; return [[L('마스크 창', 'Mask opening'), '200 nm'], [L('막 윗폭', 'Top width'), (dry ? 200 : r.top).toFixed(0) + ' nm'], [L('막 바닥 폭', 'Bottom width'), s.o < 0 ? L('안 뚫림', 'Not through') : (dry ? 200 : r.bot).toFixed(0) + ' nm']]; },
    say: (s) => (s.m === 'dry' ? L('이방성 식각은 창 폭 그대로 아래로만 깎는다.', 'Anisotropic etching goes straight down at the opening width.') : s.o <= 0 ? L('깊이 판 만큼 마스크 아래로도 파고든다.', 'It undercuts the mask by as much as it deepens.') : L('과식각을 하면 바닥이 넓어지며 옆벽이 선다. 선폭은 계속 커진다.', 'Over-etching squares the wall but keeps widening the feature.')),
    draw(g, W, H, s, t, P) {
      const r = ud(s), cx = W / 2, k = narrow(W) ? 0.56 : 0.78, ys = 58, h = r.h * k, a = 100 * k, d = r.d * k, dry = s.m === 'dry';
      const p = [[14, ys]];
      if (dry) { const dd = Math.min(d, h); p.push([cx - a, ys], [cx - a, ys + dd], [cx + a, ys + dd], [cx + a, ys]); }
      else { const e = d > h ? Math.asin(h / d) : Math.PI / 2; for (let i = 0; i <= 20; i++) { const q = i / 20 * e; p.push([cx - a - d * Math.cos(q), ys + d * Math.sin(q)]); } for (let i = 20; i >= 0; i--) { const q = i / 20 * e; p.push([cx + a + d * Math.cos(q), ys + d * Math.sin(q)]); } }
      p.push([W - 14, ys], [W - 14, ys + h], [14, ys + h]);
      area(g, p, P.e, 0.45); rect(g, 14, ys + h, W - 28, 30, P.n, 0.3);
      rect(g, 14, ys - 16, cx - a - 14, 16, P.ac, 0.85); rect(g, cx + a, ys - 16, W - 14 - cx - a, 16, P.ac, 0.85);
      [-1, 1].forEach((q) => ln(g, [[cx + q * a, ys - 16], [cx + q * a, ys + h + 30]], P.sub, 1, [3, 4]));
      tx(g, L('마스크 창 200 nm', 'Opening 200 nm'), cx, ys - 24, { c: P.ink, s: 11.5, w: 800, a: 'center' }); tx(g, L('마스크', 'Mask'), 18, ys - 22, { c: P.ac, s: 11, w: 800 }); tx(g, L('막 100 nm', 'Film 100 nm'), 18, ys + h - 8, { c: P.ink, s: 11, w: 800 }); tx(g, L('아래층', 'Underlayer'), 18, ys + h + 20, { c: P.n, s: 11, w: 800 });
      for (let i = 0; i < 14; i++) { const q = wig(i, t * 1.5, 7), depth = Math.min(d, h); disc(g, cx + (hsh(i) - 0.5) * a * 1.8 + q[0], ys - 4 + hsh(i + 8) * depth + q[1] * 0.4, 2.8, dry ? P.p : P.ok, 0.8); }
    }
  };

  // ========== 습식 3. 실리콘의 결정 방향 ==========
  REG['wet-si'] = {
    title: () => L('약액에 따라 둥글게 또는 각지게', 'Rounded or faceted'), h: (w) => (narrow(w) ? 230 : 250), st: { m: 'koh', u: 0.6, w: 200 },
    ctl: [{ k: 'm', seg: [['koh', () => 'KOH'], ['hna', () => L('질산 + 불산', 'HNO₃ + HF')]] }, { k: 'w', n: () => L('마스크 창 폭', 'Opening width'), min: 80, max: 240, step: 10, f: (s) => s.w + ' µm' }, { k: 'u', n: () => L('식각 시간', 'Etch time'), min: 0, max: 1, step: 0.01, f: (s) => (s.u * 180).toFixed(0) + L('분', ' min') }],
    auto(s, t) { s.m = pick(['koh', 'hna'], t, 10); s.w = pick([200, 120], t, 20); s.u = saw(t, 10, 3); },
    read(s) { const koh = s.m === 'koh', lim = s.w / 2 * Math.SQRT2, d = koh ? Math.min(s.u * 180, lim) : s.u * 100; return [[L('깊이 (모형 속도)', 'Depth (model rate)'), d.toFixed(0) + ' µm'], [koh ? L('바닥 폭', 'Floor width') : L('윗면 폭', 'Top width'), koh ? Math.max(0, s.w - Math.SQRT2 * d).toFixed(0) + ' µm' : (s.w + 2 * d).toFixed(0) + ' µm']]; },
    say: (s) => (s.m === 'hna' ? L('결정 방향을 가리지 않아 마스크 밑까지 둥글게 파인다.', 'It ignores crystal direction and rounds out under the mask.') : s.u * 180 >= s.w / 2 * Math.SQRT2 ? L('(111) 면 두 개가 만나 V자가 되면 식각이 거의 멈춘다. 깊이는 창 폭이 정한다.', 'When the two (111) faces meet in a V the etch nearly stops: width sets depth.') : L('(100) 바닥은 빨리, (111) 옆면은 아주 천천히 깎여 약 54.7°의 벽이 생긴다.', 'The (100) floor etches fast and (111) walls barely, giving 54.7° slopes.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, k = narrow(W) ? 0.62 : 0.8, ys = 52, a = s.w / 2 * k, koh = s.m === 'koh', p = [[14, ys]];
      if (koh) { const d = Math.min(s.u * 180, s.w / 2 * Math.SQRT2) * k; p.push([cx - a, ys], [cx - a + d / Math.SQRT2, ys + d], [cx + a - d / Math.SQRT2, ys + d], [cx + a, ys]); }
      else { const d = s.u * 100 * k; for (let i = 0; i <= 20; i++) { const q = i / 20 * Math.PI / 2; p.push([cx - a - d * Math.cos(q), ys + d * Math.sin(q)]); } for (let i = 20; i >= 0; i--) { const q = i / 20 * Math.PI / 2; p.push([cx + a + d * Math.cos(q), ys + d * Math.sin(q)]); } }
      p.push([W - 14, ys], [W - 14, H - 8], [14, H - 8]); area(g, p, P.n, 0.33);
      rect(g, 14, ys - 10, cx - a - 14, 10, P.ac, 0.85); rect(g, cx + a, ys - 10, W - 14 - cx - a, 10, P.ac, 0.85);
      tx(g, L('마스크', 'Mask'), 18, ys - 16, { c: P.ac, s: 11, w: 800 }); tx(g, L('(100) 실리콘', '(100) silicon'), 18, H - 16, { c: P.n, s: 11.5, w: 800 });
      if (koh && s.u > 0.15) { tx(g, '(111)', cx - a - 6, ys + 26, { c: P.ink, s: 11.5, w: 800, a: 'right' }); tx(g, '54.7°', cx + a + 8, ys + 26, { c: P.ink, s: 11.5, w: 800 }); }
    }
  };

  // ========== 습식 4. 패턴 쓰러짐 ==========
  const LQ = { water: [0.072, () => L('물', 'Water')], ipa: [0.022, () => 'IPA'], sc: [0, () => L('초임계 CO₂', 'Supercritical CO₂')] };
  const col = (s) => { const w = 20e-9, H = s.a * w, dP = 2 * LQ[s.m][0] / w, d = 1.5 * dP * H ** 4 / (1.5e11 * w ** 3) * 1e9; return { dP: dP / 1e6, d, fall: d >= 10 }; };
  REG['wet-collapse'] = {
    title: () => L('말릴 때 액체가 잡아당긴다', 'Drying liquid pulls walls together'), h: (w) => (narrow(w) ? 250 : 270), st: { m: 'water', a: 8 },
    ctl: [{ k: 'm', seg: Object.keys(LQ).map((k) => [k, LQ[k][1]]) }, { k: 'a', n: () => L('구조의 종횡비', 'Aspect ratio'), min: 3, max: 16, step: 0.5, f: (s) => s.a + ' : 1' }],
    auto(s, t) { s.m = pick(['water', 'ipa', 'sc'], t, 8); s.a = Math.round(mix(4, 13, ease(saw(t, 8, 2.5))) * 2) / 2; },
    read(s) { const r = col(s); return [[L('모세관 압력', 'Capillary pressure'), r.dP.toFixed(1) + ' MPa'], [L('벽 끝이 휘는 거리', 'Tip deflection'), r.fall ? L('10 nm 이상 (붙음)', '10 nm+ (touching)') : r.d.toFixed(1) + ' nm']]; },
    say: (s) => (s.m === 'sc' ? L('초임계 유체는 액체와 기체의 경계가 없어 표면장력이 사실상 0이다.', 'A supercritical fluid has no liquid surface, so surface tension is essentially zero.') : col(s).fall ? L('두 벽의 끝이 맞닿아 붙는다. 휨은 높이의 네제곱에 비례해 갑자기 커진다.', 'The tips touch and stick; deflection grows with height to the fourth power.') : s.m === 'ipa' ? L('표면장력이 물의 3분의 1쯤인 IPA로 바꾸면 더 높은 구조도 버틴다.', 'IPA has about a third of the surface tension of water, so taller walls survive.') : L('벽 사이에 남은 물이 줄면서 양쪽 벽을 안으로 끌어당긴다.', 'Water shrinking between the walls drags them inward.')),
    draw(g, W, H, s, t, P) {
      const r = col(s), cx = W / 2, sp = narrow(W) ? 44 : 60, w = sp, h = clamp(s.a * 11.5, 30, H - 80), yb = H - 34, bend = Math.min(r.d / 10, 1) * sp / 2;
      rect(g, 14, yb, W - 28, 20, P.n, 0.4);
      const wall = (x, d) => { const L1 = [], R = []; for (let i = 0; i <= 16; i++) { const u = i / 16, q = (u ** 4 - 4 * u ** 3 + 6 * u * u) / 3; L1.push([x + d * bend * q, yb - u * h]); R.push([x + w + d * bend * q, yb - u * h]); } area(g, L1.concat(R.reverse()), P.n, 0.75); };
      const xl = cx - sp / 2 - w, xr = cx + sp / 2;
      if (r.d < 10 && s.m !== 'sc') { const lv = h * 0.86, q = (0.86 ** 4 - 4 * 0.86 ** 3 + 6 * 0.86 ** 2) / 3, a = cx - sp / 2 + bend * q, b = cx + sp / 2 - bend * q, p = [[cx - sp / 2, yb]]; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([mix(a, b, u), yb - lv + Math.sin(u * Math.PI) * Math.min(14, (b - a) * 0.4)]); } p.push([cx + sp / 2, yb]); area(g, p, P.ac, 0.35); }
      wall(xl, 1); wall(xr, -1);
      if (s.m === 'sc') for (let i = 0; i < 26; i++) { const q = wig(i, t * 1.2, 8); disc(g, cx + (hsh(i) - 0.5) * (W - 60) + q[0], 24 + hsh(i + 3) * (yb - h - 34 > 10 ? yb - h - 34 : 20) + q[1] * 0.4, 2.6, P.ac, 0.7); }
      if (s.m !== 'sc' && !r.fall && r.d > 0.4) { arw(g, xl - 30, yb - h * 0.8, xl - 6, yb - h * 0.8, P.p, 1.2 + r.d / 4); arw(g, xr + w + 30, yb - h * 0.8, xr + w + 6, yb - h * 0.8, P.p, 1.2 + r.d / 4); }
      tx(g, LQ[s.m][1]() + (s.m === 'sc' ? '' : L(` · 표면장력 ${(LQ[s.m][0] * 1000).toFixed(0)} mN/m`, ` · ${(LQ[s.m][0] * 1000).toFixed(0)} mN/m`)), W / 2, 16, { c: P.ac, s: 12, w: 800, a: 'center' });
      tx(g, L('폭 20 nm, 간격 20 nm의 실리콘 벽 (단순 계산)', 'Si walls: 20 nm wide, 20 nm apart (simple model)'), W / 2, H - 4, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 선택비 1. 마스크 예산 ==========
  REG['sel-ratio'] = {
    title: () => L('파는 동안 마스크도 닳는다', 'The mask wears while you dig'), h: (w) => (narrow(w) ? 260 : 280), st: { S: 10, d: 1000, u: 1 },
    ctl: [{ k: 'S', n: () => L('마스크 선택비', 'Mask selectivity'), min: 2, max: 30, step: 1, f: (s) => s.S + ' : 1' }, { k: 'd', n: () => L('팔 깊이', 'Depth to etch'), min: 200, max: 2000, step: 100, f: (s) => s.d + ' nm' }, { k: 'u', n: () => L('진행', 'Progress'), min: 0, max: 1, step: 0.01, f: (s) => (s.u * 100).toFixed(0) + '%' }],
    auto(s, t) { s.S = pick([10, 4, 20], t, 7); s.d = 1000; s.u = saw(t, 7, 2); },
    read(s) { const need = s.d / s.S; return [[L('마스크 소모', 'Mask consumed'), Math.min(150, need * s.u).toFixed(0) + ' / 150 nm'], [L('끝까지 필요한 두께', 'Needed to finish'), need.toFixed(0) + ' nm'], [L('판정', 'Verdict'), need <= 120 ? L('여유 있음', 'Enough margin') : need <= 150 ? L('여유 부족', 'Thin margin') : L('마스크가 먼저 없어짐', 'Mask runs out')]]; },
    say: (s) => (s.d / s.S > 150 ? L('마스크가 먼저 다 닳아 가려야 할 곳까지 깎인다. 선택비를 올리거나 하드마스크가 필요하다.', 'The mask runs out first and protected areas are attacked: raise selectivity or use a hard mask.') : L('깎는 깊이를 선택비로 나눈 만큼 마스크가 줄어든다.', 'The mask loses the etched depth divided by the selectivity.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, o = narrow(W) ? 30 : 44, ys = 74, k = (H - ys - 30) / 2000, d = s.d * k, need = s.d / s.S * s.u, mh = 44, m = clamp(mh * (1 - need / 150), 0, mh), dug = d * s.u, over = Math.max(0, need - 150) * 0.12;
      rect(g, 14, ys + d, W - 28, H - 12 - ys - d, P.n, 0.3);
      [[14, cx - 2 * o], [cx - o, cx + o], [cx + 2 * o, W - 14]].forEach(([a, b]) => { rect(g, a, ys + over, b - a, d - over, P.e, 0.4); if (m > 0.5) rect(g, a, ys - m, b - a, m, P.ac, 0.85); else rect(g, a, ys, b - a, over, P.p, 0.35); });
      [[cx - 2 * o, cx - o], [cx + o, cx + 2 * o]].forEach(([a, b]) => { rect(g, a, ys + dug, b - a, d - dug, P.e, 0.4); for (let i = 0; i < 2; i++) { const v = (t * 1.2 + i / 2) % 1; ion(g, P, (a + b) / 2 + (i - 0.5) * 12, mix(12, ys + dug - 3, v), 3); } });
      ln(g, [[14, ys - mh], [W - 14, ys - mh]], P.sub, 1, [3, 4]); tx(g, L('처음 마스크 150 nm', 'Mask at start 150 nm'), 18, ys - mh - 6, { c: P.sub, s: 11 });
      tx(g, L('막', 'Film'), 20, ys + d - 8, { c: P.ink, s: 11.5, w: 800 }); if (over > 0) tx(g, L('가려야 할 곳 손상', 'Protected film attacked'), W - 18, ys - 8, { c: P.p, s: 11.5, w: 800, a: 'right' });
    }
  };

  // ========== 선택비 2. 과식각과 하부막 ==========
  const so = (s) => { const u = s.n / 100, o = s.o / 100; return { loss: Math.max(0, 100 * ((1 + u) * (1 + o) - 1) / s.S), rem: Math.max(0, 100 * (1 - (1 - u) * (1 + o))) }; };
  REG['sel-over'] = {
    title: () => L('빠른 자리는 아래층이, 늦은 자리는 막이', 'Fast spots lose oxide, slow spots keep film'), h: (w) => (narrow(w) ? 250 : 260), st: { n: 8, o: 20, S: 30 },
    ctl: [{ k: 'n', n: () => L('속도 편차', 'Rate spread'), min: 0, max: 15, step: 1, f: (s) => '±' + s.n + '%' }, { k: 'o', n: () => L('과식각', 'Over-etch'), min: 0, max: 60, step: 5, f: (s) => s.o + '%' }, { k: 'S', n: () => L('산화막 선택비', 'Selectivity to oxide'), min: 5, max: 100, step: 5, f: (s) => s.S + ' : 1' }],
    auto(s, t) { const K = [[8, 0, 30], [8, 20, 30], [8, 50, 10], [8, 50, 80]]; [s.n, s.o, s.S] = pick(K, t, 4); },
    read(s) { const r = so(s); return [[L('빠른 자리의 산화막 손실', 'Oxide lost, fast spot'), r.loss >= 3 ? L('3 nm (뚫림)', '3 nm (gone)') : r.loss.toFixed(2) + ' nm'], [L('늦은 자리에 남은 막', 'Film left, slow spot'), r.rem < 0.05 ? L('없음', 'None') : r.rem.toFixed(1) + ' nm']]; },
    say: (s) => { const r = so(s); return r.rem >= 0.05 ? L('과식각이 모자라 늦은 자리에 막이 남는다. 배선이 끊기지 않고 이어지는 불량이 된다.', 'Too little over-etch leaves film in slow spots, which shorts neighbours.') : r.loss >= 2 ? L('아래 산화막이 거의 또는 다 없어진다. 선택비를 올려야 한다.', 'The oxide underneath is nearly or fully gone: selectivity must rise.') : L('모든 자리가 뚫리고 아래 산화막도 남았다.', 'Every spot is clear and the oxide survives.'); },
    draw(g, W, H, s, t, P) {
      const r = so(s), x0 = 14, w = W - 28, cw = (w - 14) / 2, y0 = 40, fh = 84, ox = 27, mark = (x, rem, loss, name) => {
        const o = cw * 0.4, a = x + (cw - o) / 2, fr = rem / 100 * fh, lp = Math.min(3, loss) / 3 * ox;
        rect(g, x, y0, (cw - o) / 2, fh, P.e, 0.45); rect(g, a + o, y0, (cw - o) / 2, fh, P.e, 0.45); rect(g, a, y0 + fh - fr, o, fr, P.e, 0.75);
        rect(g, x, y0 + fh, (cw - o) / 2, ox, P.ok, 0.8); rect(g, a + o, y0 + fh, (cw - o) / 2, ox, P.ok, 0.8); rect(g, a, y0 + fh + lp, o, ox - lp, P.ok, 0.8);
        const deep = loss >= 3 ? Math.min(22, (loss - 3) * 6 + 6) : 0; rect(g, x, y0 + fh + ox, cw, 30, P.n, 0.3); if (deep) rect(g, a, y0 + fh + ox, o, deep, P.p, 0.55);
        rect(g, x, y0 - 10, (cw - o) / 2, 10, P.ac, 0.85); rect(g, a + o, y0 - 10, (cw - o) / 2, 10, P.ac, 0.85);
        tx(g, name, x + cw / 2, y0 - 18, { c: P.ink, s: 12, w: 800, a: 'center' });
      };
      mark(x0, 0, r.loss, L('빠른 자리', 'Fast spot')); mark(x0 + cw + 14, r.rem, Math.max(0, 100 * ((1 - s.n / 100) * (1 + s.o / 100) - 1) / s.S), L('늦은 자리', 'Slow spot'));
      tx(g, L('폴리실리콘 100 nm', 'Poly-Si 100 nm'), x0 + 4, y0 + 16, { c: P.ink, s: 11, w: 800 }); tx(g, L('게이트 산화막 3 nm (두께 과장)', 'Gate oxide 3 nm (not to scale)'), x0, H - 24, { c: P.ok, s: 11, w: 800 }); tx(g, L('실리콘 기판', 'Silicon'), x0, H - 7, { c: P.n, s: 11, w: 800 });
    }
  };

  // ========== 선택비 3. 폴리머가 만드는 선택비 ==========
  const pm = (x) => ({ ox: 100 * (x < 0.7 ? 1 - 0.3 * x : 0.79 * Math.max(0, 1 - (x - 0.7) / 0.28)), si: 100 * Math.max(0.03, 0.85 * Math.exp(-3.6 * x) - 0.02), tox: Math.max(0, x - 0.62) * 60, tsi: x * 30 });
  REG['sel-polymer'] = {
    title: () => L('산소가 폴리머를 태운다', 'Oxygen burns the polymer'), h: (w) => (narrow(w) ? 250 : 260), st: { x: 0.45 },
    ctl: [{ k: 'x', n: () => L('가스의 탄소 비율 (낮음 → 높음)', 'Carbon share of the gas (low → high)'), min: 0, max: 1, step: 0.01, f: (s) => (s.x < 0.2 ? L('불소 많음', 'F-rich') : s.x < 0.7 ? L('중간', 'Balanced') : L('탄소 많음', 'C-rich')) }],
    auto(s, t) { s.x = Math.round(mix(0.02, 0.98, ease(saw(t, 12, 2.5))) * 100) / 100; },
    read(s) { const r = pm(s.x); return [[L('산화막 속도 (상대)', 'Oxide rate'), r.ox.toFixed(0)], [L('실리콘 속도 (상대)', 'Silicon rate'), r.si.toFixed(0)], [L('선택비 (모형)', 'Selectivity (model)'), r.ox < 5 ? L('식각 정지', 'Etch stop') : (r.ox / r.si).toFixed(0) + ' : 1']]; },
    say: (s) => (s.x < 0.2 ? L('폴리머가 거의 없어 산화막과 실리콘이 함께 깎인다.', 'With little polymer, oxide and silicon etch alike.') : s.x < 0.75 ? L('산화막 위에서는 폴리머가 타 없어지고 실리콘 위에는 쌓여 선택비가 생긴다.', 'Polymer burns off on oxide but piles up on silicon, creating selectivity.') : L('탄소가 지나치면 산화막 위에도 폴리머가 쌓여 식각이 멈춘다.', 'Too much carbon coats the oxide as well and the etch stops.')),
    draw(g, W, H, s, t, P) {
      const r = pm(s.x), cw = (W - 42) / 2, ys = 104;
      [[L('산화막 SiO₂', 'Oxide SiO₂'), r.ox, r.tox, P.ok, 14], [L('실리콘 Si', 'Silicon Si'), r.si, r.tsi, P.n, 28 + cw]].forEach(([n, rate, th, c, x], i) => {
        const d = rate * 0.62; area(g, [[x, ys], [x + cw * 0.22, ys], [x + cw * 0.22, ys + d], [x + cw * 0.78, ys + d], [x + cw * 0.78, ys], [x + cw, ys], [x + cw, ys + 84], [x, ys + 84]], c, 0.4);
        if (th > 0.5) rect(g, x + cw * 0.22, ys + d - th, cw * 0.56, th, P.e, 0.85);
        for (let k = 0; k < 5; k++) { const v = (t * 0.8 + k / 5 + i * 0.1) % 1; ion(g, P, x + cw * (0.28 + k * 0.11), mix(26, ys + d - th - 4, v), 2.8); }
        if (i === 0) for (let k = 0; k < 5; k++) { const v = (t * 0.55 + hsh(k)) % 1; disc(g, x + cw * (0.25 + 0.5 * hsh(k + 4)), ys + d - th - v * 60, 4, P.sub, 1 - v); }
        tx(g, n, x + cw / 2, 16, { c, s: 12.5, w: 800, a: 'center' }); tx(g, L('속도 ', 'Rate ') + rate.toFixed(0), x + cw / 2, ys + 102, { c: P.ink, s: 12, w: 800, a: 'center' });
      });
      tx(g, L('노랑: 폴리머 · 회색: CO, CO₂', 'Yellow: polymer · grey: CO, CO₂'), W / 2, H - 6, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 보잉 1. 마스크 면에서 튕긴 이온 ==========
  const bi = (s) => ({ dep: 100 / Math.tan(2 * s.a * Math.PI / 180) });
  REG['bow-ions'] = {
    title: () => L('비스듬한 마스크가 이온을 꺾는다', 'A sloped mask deflects ions'), h: (w) => (narrow(w) ? 330 : 340), st: { a: 7 },
    ctl: [{ k: 'a', n: () => L('마스크 면의 기울기 (수직에서)', 'Mask facet angle (from vertical)'), min: 3, max: 18, step: 0.5, f: (s) => s.a + '°' }],
    auto(s, t) { s.a = pick([5, 8, 14, 8], t, 3.6); },
    read(s) { return [[L('꺾이는 각', 'Deflection'), (2 * s.a).toFixed(0) + '°'], [L('맞은편 벽까지 내려가는 거리', 'Drop to the far wall'), bi(s).dep.toFixed(0) + ' nm']]; },
    say: (s) => (s.a > 11 ? L('면이 많이 기울면 이온이 크게 꺾여 홀 위쪽 벽을 때린다.', 'A steeply sloped facet throws ions into the upper wall.') : L('튕긴 이온은 기울기의 두 배만큼 꺾여 맞은편 벽의 한 높이에 몰린다. 그 자리가 불룩해진다.', 'Reflected ions turn by twice the facet angle and concentrate at one height on the far wall, which bulges.')),
    draw(g, W, H, s, t, P) {
      const k = (H - 46) / 900, cx = W / 2, hw = 50 * k, top = 34, mh = 200 * k, ym = top + mh, dep = bi(s).dep * k, fh = 140 * k, sl = Math.tan(s.a * Math.PI / 180) * fh;
      const yhit = top + fh + dep, amp = clamp(s.a / 10, 0.3, 1.4) * 20 * k;
      const wall = (d) => { const p = []; for (let i = 0; i <= 60; i++) { const y = ym + i / 60 * (H - 22 - ym), b = Math.exp(-(((y - yhit) / (70 * k)) ** 2)) * amp; p.push([cx + d * (hw + b), y]); } return p; };
      const l = wall(-1), r = wall(1); area(g, [[14, ym], ...l, ...r.slice().reverse(), [W - 14, ym], [W - 14, H - 10], [14, H - 10]], P.e, 0.35);
      [-1, 1].forEach((d) => area(g, [[d < 0 ? 14 : W - 14, top], [cx + d * (hw + sl), top], [cx + d * hw, top + fh], [cx + d * hw, ym], [d < 0 ? 14 : W - 14, ym]], P.ac, 0.7));
      tx(g, L('마스크', 'Mask'), 20, top + 18, { c: P.ink, s: 11.5, w: 800 }); tx(g, L('절연막', 'Insulator'), 20, ym + 20, { c: P.ink, s: 11.5, w: 800 });
      [-1, 1].forEach((d) => { const x = cx + d * hw, y = top + fh, tn = Math.tan(2 * s.a * Math.PI / 180), ey = y + 2 * hw / tn, yy = Math.min(ey, H - 14), xx = x - d * (yy - y) * tn; ln(g, [[x, 6], [x, y], [xx, yy]], P.p, 1.3, [4, 4]); const v = (t * 0.7 + (d > 0 ? 0.5 : 0)) % 1, L1 = y - 6, L2 = Math.hypot(xx - x, yy - y), q = v * (L1 + L2); const pt = q < L1 ? [x, 6 + q] : [mix(x, xx, (q - L1) / L2), mix(y, yy, (q - L1) / L2)]; ion(g, P, pt[0], pt[1], 4); });
      for (let i = 0; i < 5; i++) { const v = (t * 0.9 + i / 5) % 1; ion(g, P, cx - hw * 0.5 + i * hw * 0.25, mix(6, H - 26, v), 2.6, 0.5); }
      if (yhit < H - 30) { ln(g, [[cx + hw + amp + 4, yhit], [cx + hw + amp + 24, yhit]], P.ink, 1.2); tx(g, L('보잉', 'Bow'), cx + hw + amp + 28, yhit + 4, { c: P.ink, s: 12, w: 800, bg: P.bg }); }
      tx(g, L('폭 100 nm', '100 nm wide'), cx, H - 2, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 보잉 2. 보호막과 세 가지 선폭 ==========
  const PV = { low: [30, 82, 94], ok: [12, 72, 90], high: [3, 46, 78] };
  const bc = (s) => { const [k, b, top] = PV[s.p], bow = top + k * s.x; return { bow, bot: s.x >= 1 ? b + (s.x - 1) * 16 : 0, top, wall: 140 - bow }; };
  REG['bow-cd'] = {
    title: () => L('옆벽 보호가 모양을 가른다', 'Sidewall protection shapes the hole'), h: (w) => (narrow(w) ? 270 : 290), st: { p: 'ok', x: 1.2 },
    ctl: [{ k: 'p', seg: [['low', () => L('보호막 부족', 'Too thin')], ['ok', () => L('알맞음', 'Balanced')], ['high', () => L('보호막 과다', 'Too thick')]] }, { k: 'x', n: () => L('식각 시간 (바닥 도달 = 100%)', 'Etch time (floor = 100%)'), min: 0.2, max: 1.4, step: 0.02, f: (s) => (s.x * 100).toFixed(0) + '%' }],
    auto(s, t) { s.p = pick(['low', 'ok', 'high'], t, 7); s.x = Math.round(mix(0.2, 1.3, saw(t, 7, 2.5)) * 50) / 50; },
    read(s) { const r = bc(s); return [[L('가장 넓은 폭', 'Widest (bow) CD'), r.bow.toFixed(0) + ' nm'], [L('바닥 폭', 'Bottom CD'), r.bot ? r.bot.toFixed(0) + ' nm' : L('도달 전', 'Not yet')], [L('이웃 구멍 사이 벽', 'Wall to neighbour'), r.wall.toFixed(0) + ' nm']]; },
    say: (s) => (s.p === 'low' ? L('옆벽이 계속 깎여 가운데가 불룩해지고 이웃 구멍과의 벽이 얇아진다.', 'The wall keeps eroding: the middle bulges and the wall to the neighbour thins.') : s.p === 'high' ? L('보호막이 두꺼우면 불룩해지지는 않지만 아래로 갈수록 좁아진다.', 'Thick protection prevents bowing but the hole tapers shut.') : L('불룩함과 좁아짐 사이의 균형점이다.', 'A balance between bowing and taper.')),
    draw(g, W, H, s, t, P) {
      const n = narrow(W) ? 2 : 4, pit = (W - 28) / n, k = pit / 140, ys = 48, D = H - ys - 44, d = Math.min(s.x, 1) * D, r = bc(s), bowAt = 0.3 * D;
      rect(g, 14, ys, W - 28, D, P.e, 0.4); rect(g, 14, ys + D, W - 28, 18, P.n, 0.35);
      for (let i = 0; i < n; i++) {
        const cx = 14 + (i + 0.5) * pit, bw = r.bot || mix(r.top, PV[s.p][1], s.x), wAt = (y) => { const u = y / Math.max(1, d), base = mix(r.top, bw, u * u), b = Math.exp(-(((y - bowAt) / (0.22 * D)) ** 2)) * (r.bow - r.top); return (base + b) * k; };
        const a = [], b = []; for (let j = 0; j <= 30; j++) { const y = j / 30 * d, ww = wAt(y) / 2; a.push([cx - ww, ys + y]); b.push([cx + ww, ys + y]); }
        area(g, a.concat(b.reverse()), P.bg, 1); ln(g, a, s.p === 'high' ? P.ok : P.e, s.p === 'low' ? 1 : s.p === 'ok' ? 2.4 : 4.5); ln(g, b.slice().reverse(), s.p === 'high' ? P.ok : P.e, s.p === 'low' ? 1 : s.p === 'ok' ? 2.4 : 4.5);
        rect(g, cx - pit / 2, ys - 18, (pit - r.top * k) / 2, 18, P.ac, 0.85); rect(g, cx + r.top * k / 2, ys - 18, (pit - r.top * k) / 2, 18, P.ac, 0.85);
        for (let q = 0; q < 2; q++) { const v = (t * 1.1 + q / 2 + i * 0.2) % 1; ion(g, P, cx + (q - 0.5) * 10, mix(8, ys + d - 4, v), 2.8); }
      }
      tx(g, L('점선: 처음 설계 폭', 'Dashed: intended width'), 16, H - 8, { c: P.sub, s: 11 });
      for (let i = 0; i < n; i++) [-1, 1].forEach((q) => ln(g, [[14 + (i + 0.5) * pit + q * 45 * k, ys], [14 + (i + 0.5) * pit + q * 45 * k, ys + D]], P.sub, 1, [3, 4]));
      if (r.wall < 20) tx(g, L('벽 붕괴 위험', 'Wall at risk'), W - 16, H - 8, { c: P.p, s: 11.5, w: 800, a: 'right' });
    }
  };

  // ========== 보잉 3. 가장자리의 기울어진 구멍 ==========
  const tl = (s) => { const th = s.w * (s.c === 'on' ? 0.1 : 1); return { th, off: 6000 * Math.tan(th * Math.PI / 180) }; };
  REG['bow-tilt'] = {
    title: () => L('링이 닳으면 가장자리 구멍이 기운다', 'A worn edge ring tilts holes'), h: (w) => (narrow(w) ? 250 : 260), st: { w: 0.5, c: 'off' },
    ctl: [{ k: 'c', seg: [['off', () => L('보정 없음', 'No correction')], ['on', () => L('링 높이 보정', 'Ring height adjusted')]] }, { k: 'w', n: () => L('포커스 링 마모', 'Focus ring wear'), min: 0, max: 1, step: 0.05, f: (s) => s.w.toFixed(2) + ' mm' }],
    auto(s, t) { s.c = pick(['off', 'on'], t, 9); s.w = Math.round(saw(t, 9, 3) * 20) / 20; },
    read(s) { const r = tl(s); return [[L('가장자리 이온 기울기 (모형)', 'Edge ion tilt (model)'), r.th.toFixed(2) + '°'], [L('깊이 6 µm에서 바닥이 밀리는 거리', 'Bottom shift at 6 µm depth'), r.off.toFixed(0) + ' nm']]; },
    say: (s) => (s.c === 'on' ? L('닳은 만큼 링을 올리면 시스 경계가 다시 평평해진다.', 'Raising the ring by the worn amount flattens the sheath edge again.') : s.w < 0.1 ? L('링 윗면이 웨이퍼와 맞으면 시스가 평평하고 이온이 곧게 떨어진다.', 'With the ring level, the sheath is flat and ions fall straight.') : L('링이 낮아지면 시스 경계가 가장자리에서 꺾이고, 이온은 그 경계에 수직으로 비스듬히 들어온다.', 'A low ring bends the sheath at the edge and ions arrive tilted, normal to it.')),
    draw(g, W, H, s, t, P) {
      const r = tl(s), x0 = 14, x1 = W - 14, w = x1 - x0, xe = x0 + w * 0.7, ys = 150, eff = s.w * (s.c === 'on' ? 0.1 : 1), drop = eff * 22, worn = s.w * 14, lift = s.c === 'on' ? worn : 0;
      const sh = (x) => 62 + drop * ease((x - (xe - w * 0.28)) / (w * 0.3)), sl = (x) => (sh(x + 3) - sh(x - 3)) / 6;
      const p = []; for (let x = x0; x <= x1; x += 4) p.push([x, sh(x)]); area(g, [[x0, 10], [x1, 10], ...p.slice().reverse()], P.ac, 0.14); ln(g, p, P.ac, 1.6, [6, 4]);
      rect(g, x0, ys, xe - x0, 70, P.e, 0.4); rect(g, xe + 6, ys + worn - lift, x1 - xe - 6, 70 - worn, P.sub, 0.5);
      const holes = narrow(W) ? 4 : 7; for (let i = 0; i < holes; i++) { const x = x0 + (i + 0.6) / holes * (xe - x0 - 4), tn = clamp(sl(x) * 3.2, -0.5, 0.5); area(g, [[x - 6, ys], [x + 6, ys], [x + 6 - tn * 62, ys + 62], [x - 6 - tn * 62, ys + 62]], P.bg, 1); }
      for (let i = 0; i < (narrow(W) ? 9 : 16); i++) { const x = x0 + (i + 0.5) / (narrow(W) ? 9 : 16) * (xe - x0), tn = sl(x) * 2.4, v = (t * 0.9 + hsh(i)) % 1, y0 = sh(x), y = mix(y0, ys - 4, v); ln(g, [[x, y0], [x - tn * (ys - y0), ys - 4]], P.p, 1, [2, 4]); ion(g, P, x - tn * (y - y0), y, 3.2); }
      tx(g, L('플라즈마', 'Plasma'), x0 + 8, 28, { c: P.ac, s: 11.5, w: 800 }); tx(g, L('시스 경계', 'Sheath edge'), x0 + 8, 56, { c: P.ac, s: 11, w: 800 }); tx(g, L('웨이퍼', 'Wafer'), x0 + 4, ys + 84, { c: P.ink, s: 11.5, w: 800 }); tx(g, L('포커스 링', 'Focus ring'), x1, ys + 84, { c: P.sub, s: 11.5, w: 800, a: 'right' });
      tx(g, L('기울기는 크게 과장해 그림', 'Tilt greatly exaggerated'), x1, H - 5, { c: P.sub, s: 10.5, a: 'right' });
    }
  };
})();
