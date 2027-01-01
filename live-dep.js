// 움직이는 그림: 증착 (이온 주입 · PVD · CVD · ALD · 단차 피복성) (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, wig, sci, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const pick = (K, t, sec) => K[Math.floor(Math.max(0, t) / sec) % K.length];
  const saw = (t, sec, hold) => clamp((Math.max(0, t) % sec) / (sec - (hold == null ? 1.5 : hold)), 0, 1);
  const narrow = (W) => W < 520;
  const key = (g, x, y, list) => { let X = x; list.forEach(([c, n]) => { disc(g, X + 4, y - 4, 4, c); X += 12 + tx(g, n, X + 11, y, { c, s: 11.5, w: 800 }) + 12; }); };
  const pc = (v) => (v * 100).toFixed(0) + '%';

  // ========== 이온 주입 1. 질량 분석 ==========
  const ION = { B: { m: 11, n: () => L('붕소 B⁺', 'Boron B⁺') }, P: { m: 31, n: () => L('인 P⁺', 'Phosphorus P⁺') }, As: { m: 75, n: () => L('비소 As⁺', 'Arsenic As⁺') } };
  const radius = (m, B) => Math.sqrt(2 * m * 1.6605e-27 * 30e3 / 1.602e-19) / B;   // m, 인출 전압 30 kV
  const R0 = 0.5, need = (m) => radius(m, 1) / R0;   // T
  REG['imp-beam'] = {
    title: () => L('자석이 이온을 무게로 고른다', 'A magnet sorts ions by mass'), h: () => 260, st: { B: need(31), k: 'P' },
    ctl: [{ k: 'k', seg: ['B', 'P', 'As'].map((k) => [k, () => ION[k].n()]) }, { k: 'B', n: () => L('자기장', 'Magnetic field'), min: 0.1, max: 0.5, step: 0.001, f: (s) => (s.B * 1000).toFixed(0) + ' mT' }],
    auto(s, t) { const k = pick(['P', 'B', 'As'], t, 5); s.k = k; const q = (t % 5) / 5; s.B = mix(need(ION[k].m) * 1.25, need(ION[k].m), ease(clamp(q / 0.5, 0, 1))); s.B = clamp(s.B, 0.1, 0.5); },
    read(s) { const r = radius(ION[s.k].m, s.B); return [[L('휘는 반지름 (30 kV)', 'Bend radius (30 kV)'), (r * 100).toFixed(1) + ' cm'], [L('슬릿 통과', 'Through the slit'), Math.abs(r - R0) < 0.012 ? L('통과', 'Passes') : L('벽에 부딪힘', 'Hits the wall')]]; },
    say: (s) => { const r = radius(ION[s.k].m, s.B); return Math.abs(r - R0) < 0.012 ? L('반지름이 통로와 맞는 질량만 슬릿을 지난다.', 'Only the mass whose radius matches the path gets through the slit.') : r < R0 ? L('자기장이 너무 세서 안쪽으로 크게 휜다.', 'The field is too strong and the ion bends inward.') : L('자기장이 약해서 덜 휘고 바깥 벽에 부딪힌다.', 'The field is too weak and the ion bends too little.'); },
    draw(g, W, H, s, t, P) {
      const cx = W * 0.18, cy = H - 22, Rr = Math.min(W * 0.62, H - 66), r = radius(ION[s.k].m, s.B) / R0 * Rr, sx = cx;
      // 통로: 왼쪽 아래(이온원)에서 위로 올라가 오른쪽으로 90° 꺾인다. 중심은 (cx+Rr, cy)
      const ox = cx + Rr, oy = cy;
      g.lineWidth = 26; g.strokeStyle = P.ink; g.globalAlpha = 0.08; g.beginPath(); g.arc(ox, oy, Rr, Math.PI, Math.PI * 1.5); g.stroke(); g.globalAlpha = 1;
      rect(g, ox - 5, cy - Rr - 26, 6, 18, P.ink, 0.6); rect(g, ox - 5, cy - Rr + 8, 6, 18, P.ink, 0.6);
      const path = []; const c2 = sx + r;
      for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI * 0.62, x = c2 + r * Math.cos(a), y = oy + r * Math.sin(a); if (x > ox) { const p = path[path.length - 1]; if (p) path.push([ox, p[1] + (y - p[1]) * (ox - p[0]) / Math.max(1e-6, x - p[0])]); break; } const d = Math.hypot(x - ox, y - oy); path.push([x, y]); if (Math.abs(d - Rr) > 15) break; }
      const end = path[path.length - 1], pass = Math.abs(radius(ION[s.k].m, s.B) - R0) < 0.012;
      if (pass) path.push([W - 24, end[1]]);
      ln(g, path, P.p, 1.6, [5, 4]);
      for (let k = 0; k < 7; k++) { const v = (t * 0.45 + k / 7) % 1, n = path.length - 1, f = v * n, i = Math.min(n - 1, Math.floor(f)), u = f - i; disc(g, mix(path[i][0], path[i + 1][0], u), mix(path[i][1], path[i + 1][1], u), 4, P.p); }
      rect(g, cx - 16, cy, 32, 14, P.n, 0.6); tx(g, L('이온원', 'Source'), cx + 22, cy + 11, { c: P.n, s: 11.5, w: 800 });
      tx(g, L('분석 자석', 'Analyzer magnet'), ox - Rr * 0.34, cy - Rr * 0.34, { c: P.sub, s: 11.5, w: 800, a: 'center' });
      tx(g, L('슬릿', 'Slit'), ox + 6, cy - Rr + 36, { c: P.ink, s: 11.5, w: 800 });
      tx(g, L('→ 가속·웨이퍼', '→ accelerate'), W - 8, cy - Rr - 18, { c: P.sub, s: 11, w: 800, a: 'right' });
      tx(g, ION[s.k].n(), 12, 18, { c: P.p, s: 12, w: 800 });
    }
  };

  // ========== 이온 주입 2. 깊이 분포 ==========
  const RNG = { B: [300, 70], P: [125, 45], As: [58, 21] };   // 100 keV에서 Rp, ΔRp (nm)
  const prof = (s) => { const [r, d] = RNG[s.k], rp = r * Math.pow(s.e / 100, 0.85), dr = d * Math.pow(s.e / 100, 0.65), q = Math.pow(10, s.q); return { rp, dr, q, pk: q / (Math.sqrt(TAU) * dr * 1e-7) }; };
  REG['imp-profile'] = {
    title: () => L('에너지는 깊이를, 도즈는 높이를', 'Energy sets depth, dose sets height'), h: (w) => (narrow(w) ? 250 : 280), st: { k: 'P', e: 100, q: 14, u: 1 },
    ctl: [{ k: 'k', seg: ['B', 'P', 'As'].map((k) => [k, () => ION[k].n()]) }, { k: 'e', n: () => L('주입 에너지', 'Energy'), min: 10, max: 200, step: 5, f: (s) => s.e + ' keV' }, { k: 'q', n: () => L('도즈', 'Dose'), min: 12, max: 15.5, step: 0.1, f: (s) => sci(Math.pow(10, s.q)) + ' /cm²' }],
    auto(s, t) { const T = t % 18; s.k = pick(['P', 'B', 'As'], t, 18); s.e = T < 9 ? Math.round((40 + 140 * Math.sin(T / 9 * Math.PI)) / 5) * 5 : 100; s.q = T < 9 ? 14 : Math.round((14 + 1.2 * Math.sin((T - 9) / 9 * Math.PI)) * 10) / 10; },
    read(s) { const r = prof(s); return [[L('평균 깊이 Rp', 'Projected range Rp'), r.rp.toFixed(0) + ' nm'], [L('퍼짐 ΔRp', 'Straggle ΔRp'), r.dr.toFixed(0) + ' nm'], [L('최고 농도', 'Peak concentration'), sci(r.pk) + ' /cm³'], [L('최고 농도의 깊이', 'Where the peak is'), L('표면 아래 ' + r.rp.toFixed(0) + ' nm', r.rp.toFixed(0) + ' nm down')]]; },
    say: (s) => (s.k === 'B' ? L('가벼운 붕소는 같은 에너지에서 가장 깊이, 가장 넓게 퍼진다.', 'Light boron goes deepest and spreads widest at the same energy.') : s.k === 'As' ? L('무거운 비소는 얕고 좁게 멈춘다. 얕은 접합에 유리하다.', 'Heavy arsenic stops shallow and narrow, which suits shallow junctions.') : L('에너지를 올리면 봉우리가 깊어지고, 도즈를 늘리면 높아진다.', 'More energy moves the peak deeper; more dose makes it taller.')),
    draw(g, W, H, s, t, P) {
      const r = prof(s), x0 = 40, x1 = W - 12, y0 = 44, yb = H - 34, D = 700, X = (d) => x0 + d / D * (x1 - x0), Y = (n) => yb - clamp((Math.log10(Math.max(1, n)) - 15) / 6, 0, 1) * (yb - y0);
      rect(g, x0, y0, x1 - x0, yb - y0, P.n, 0.08);
      for (let e = 16; e <= 20; e += 2) { ln(g, [[x0, Y(Math.pow(10, e))], [x1, Y(Math.pow(10, e))]], P.line, 1); tx(g, '10^{' + e + '}', x0 - 5, Y(Math.pow(10, e)) + 4, { c: P.sub, s: 10.5, a: 'right' }); }
      const pts = []; for (let i = 0; i <= 120; i++) { const d = i / 120 * D; pts.push([X(d), Y(r.pk * Math.exp(-Math.pow((d - r.rp) / r.dr, 2) / 2))]); }
      area(g, [[x0, yb]].concat(pts, [[x1, yb]]), P.p, 0.16); ln(g, pts, P.p, 2.2);
      if (r.rp < D) { ln(g, [[X(r.rp), Y(r.pk)], [X(r.rp), yb]], P.ink, 1, [4, 4]); tx(g, 'Rp', X(r.rp) + 4, yb - 6, { c: P.ink, s: 11.5, w: 800 }); }
      for (let i = 0; i < 26; i++) { const v = (t * 0.5 + hsh(i)) % 1, a = hsh(i + 9), b = hsh(i + 31), n = Math.sqrt(-2 * Math.log(Math.max(1e-4, a))) * Math.cos(TAU * b), d = clamp(r.rp + n * r.dr, 0, D); disc(g, X(d * ease(clamp(v * 1.5, 0, 1))), y0 + 8 + hsh(i + 47) * 24, 2.8, P.p, v < 0.85 ? 1 : 1 - (v - 0.85) / 0.15); }
      tx(g, L('표면', 'Surface'), x0 + 2, y0 - 6, { c: P.ink, s: 11, w: 800 }); tx(g, L('농도 (/cm³)', 'Concentration (/cm³)'), 8, 16, { c: P.sub, s: 11, w: 800 });
      [0, 200, 400, 600].forEach((d) => tx(g, String(d), X(d), yb + 13, { c: P.sub, s: 10.5, a: d ? 'center' : 'left' })); tx(g, L('깊이 (nm)', 'Depth (nm)'), x1, yb + 27, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 이온 주입 3. 채널링 ==========
  const chf = (a) => 0.45 * Math.exp(-Math.pow(a / 3, 2));
  REG['imp-channel'] = {
    title: () => L('결정의 통로를 비껴 쏜다', 'Aiming off the crystal channels'), h: () => 280, st: { a: 0 },
    ctl: [{ k: 'a', n: () => L('웨이퍼 기울임', 'Wafer tilt'), min: 0, max: 10, step: 0.5, f: (s) => s.a.toFixed(1) + '°' }],
    auto(s, t) { s.a = Math.round(clamp(-1 + 10 * (0.5 - 0.5 * Math.cos(t / 11 * TAU)), 0, 7) * 2) / 2; },
    read(s) { const f = chf(s.a); return [[L('통로를 타는 이온 (모형)', 'Ions channeled (model)'), pc(f)], [L('분포의 꼬리', 'Tail of the profile'), f > 0.25 ? L('길고 깊다', 'Long and deep') : f > 0.05 ? L('조금 남음', 'Some left') : L('거의 없음', 'Almost none')]]; },
    say: (s) => (s.a < 2 ? L('원자 사이의 곧은 통로로 들어간 이온은 거의 부딪히지 않고 깊이 간다.', 'Ions entering the straight gaps between atoms go deep with few collisions.') : s.a < 5 ? L('기울일수록 통로에 들어가는 이온이 줄어든다.', 'The more tilt, the fewer ions enter a channel.') : L('충분히 기울이면 표면 가까이에서 원자와 부딪혀 의도한 깊이에 멈춘다.', 'Tilted enough, ions hit atoms near the surface and stop at the intended depth.')),
    draw(g, W, H, s, t, P) {
      const lw = narrow(W) ? W * 0.56 : W * 0.6, x0 = 10, y0 = 54, yb = H - 10, col = 30, n = Math.max(4, Math.floor((lw - 10) / col)), a = s.a * Math.PI / 180 * 2.6;
      rect(g, x0, y0, n * col, yb - y0, P.n, 0.07);
      for (let i = 0; i < n; i++) for (let j = 0; y0 + 12 + j * 19 < yb; j++) disc(g, x0 + 8 + i * col, y0 + 12 + j * 19, 4.6, P.n, 0.65);
      const f = chf(s.a), N = 14;
      for (let k = 0; k < N; k++) {
        const ch = k / N < f, v = (t * 0.4 + hsh(k + 3)) % 1, deep = ch ? mix(0.72, 0.97, hsh(k)) : mix(0.2, 0.52, hsh(k + 11)), d = (yb - y0) * deep * clamp(v * 1.4, 0, 1);
        const sx = x0 + 8 + col / 2 + Math.floor(hsh(k + 7) * (n - 1)) * col, x = sx + (ch ? Math.sin(d / 14 + k) * 4 : Math.sin(d / 9 + k * 2) * 7 * clamp(d / 40, 0, 1) + d * Math.tan(a) * 0.25);
        ln(g, [[sx - 26 * Math.sin(a), y0 - 26], [sx, y0]], P.p, 1.2); disc(g, clamp(x, x0 + 3, x0 + n * col - 3), y0 + d, 3.6, P.p, ch ? 1 : 0.85);
      }
      const px = x0 + n * col + 14, pw = W - px - 10, X = (c) => px + c * pw, pts = [];
      for (let i = 0; i <= 60; i++) { const u = i / 60, c = Math.exp(-Math.pow((u - 0.36) / 0.13, 2) / 2) * (1 - f) + f * 0.75 * Math.exp(-Math.pow((u - 0.76) / 0.16, 2) / 2); pts.push([X(c * 0.95), y0 + u * (yb - y0)]); }
      area(g, [[px, y0]].concat(pts, [[px, yb]]), P.p, 0.18); ln(g, pts, P.p, 2); ln(g, [[px, y0], [px, yb]], P.line, 1.2);
      tx(g, L('깊이별 농도', 'Depth profile'), px, y0 - 8, { c: P.sub, s: 11, w: 800 }); tx(g, L('이온 빔', 'Ion beam'), 12, 18, { c: P.p, s: 11.5, w: 800 });
    }
  };

  // ========== 이온 주입 4. 손상과 어닐링 ==========
  const dmg = (q) => clamp((q - 13) / 2, 0, 1);
  REG['imp-damage'] = {
    title: () => L('부서진 결정을 열로 되돌린다', 'Heat rebuilds the damaged crystal'), h: () => 250, st: { q: 15, u: 0 },
    ctl: [{ k: 'q', n: () => L('주입 도즈 (비소)', 'Implant dose (As)'), min: 13, max: 15.5, step: 0.1, f: (s) => sci(Math.pow(10, s.q)) + ' /cm²' }, { k: 'u', n: () => L('어닐링 진행', 'Anneal progress'), min: 0, max: 1, step: 0.01, f: (s) => (s.u === 0 ? L('주입 직후', 'As implanted') : s.u < 1 ? L('다시 결정이 되는 중', 'Regrowing') : L('끝', 'Done')) }],
    auto(s, t) { s.q = pick([15, 13.6], t, 10); const q = t % 10; s.u = clamp((q - 2.5) / 5.5, 0, 1); },
    read(s) { const a = s.q >= 14, act = a ? 0.9 : 0.85; return [[L('표면층 상태', 'Surface layer'), s.u >= 1 ? L('다시 단결정', 'Crystal again') : a && s.u < 1 ? L('비정질층', 'Amorphous') : L('결함 섞인 결정', 'Damaged crystal')], [L('전기적으로 켜진 도펀트 (모형)', 'Activated dopants (model)'), pc(s.u * act)]]; },
    say: (s) => (s.u === 0 ? (s.q >= 14 ? L('도즈가 크면 표면 쪽이 결정 구조를 통째로 잃는다.', 'A large dose destroys the crystal structure near the surface.') : L('도즈가 작으면 결정은 남고 빈자리와 틈새 원자가 흩어진다.', 'A small dose keeps the crystal, with scattered vacancies and interstitials.')) : s.u < 1 ? L('아래의 성한 결정을 본떠 위로 다시 자라고, 도펀트가 격자 자리에 들어간다.', 'The layer regrows upward from the sound crystal and dopants take lattice sites.') : L('격자 자리에 앉은 도펀트가 전기적으로 일하기 시작한다. 경계 아래에는 끝 범위 결함이 남을 수 있다.', 'Dopants on lattice sites start working. End-of-range defects may remain below the old boundary.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, c = 19, n = Math.floor(w / c), m = 9, y0 = 30, k = dmg(s.q), am = s.q >= 14, dm = am ? 3 + Math.round(clamp((s.q - 14) / 1.5, 0, 1) * 3) : 5, front = dm - s.u * dm;
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const x = x0 + c / 2 + i * (w - c) / (n - 1), y = y0 + j * 21, h = hsh(i * 13 + j * 7), in_ = j < dm, bad = in_ && j < front;
        let dx = 0, dy = 0; if (bad) { const amp = am ? 8 : h < 0.25 + k * 0.4 ? 7 : 0; dx = (hsh(i + j * 31) - 0.5) * amp * 2; dy = (hsh(i * 5 + j) - 0.5) * amp * 2; }
        const dop = in_ && h > 0.84, vac = bad && !am && h > 0.25 && h < 0.25 + 0.15 * k;
        if (!vac) disc(g, x + dx, y + dy, dop ? 5.4 : 4.6, dop ? P.p : P.n, dop ? 1 : bad && am ? 0.4 : 0.7);
        if (dop && !bad && s.u > 0) { g.strokeStyle = P.ok; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.stroke(); }
      }
      const yf = y0 + (front - 0.5) * 21; if (s.u > 0 && s.u < 1) ln(g, [[x0, yf], [x0 + w, yf]], P.ok, 2, [6, 4]);
      if (s.u >= 1 && am) { const ye = y0 + (dm - 0.4) * 21; for (let i = 0; i < 9; i++) tx(g, '×', x0 + 16 + hsh(i + 80) * (w - 32), ye + hsh(i + 91) * 8, { c: P.e, s: 12, w: 800, a: 'center' }); }
      key(g, x0, 16, [[P.p, L('도펀트', 'Dopant')], [P.n, L('실리콘', 'Silicon')], [P.ok, L('격자 자리 (활성)', 'On a site (active)')]]);
    }
  };

  // ========== PVD 1. 스퍼터링 수율 ==========
  const YD = { Ag: 3.0, Cu: 2.3, Al: 0.9, W: 0.6, Ti: 0.5 };
  REG['pvd-yield'] = {
    title: () => L('이온 하나가 떼어 내는 원자 수', 'Atoms knocked off per ion'), h: () => 240, st: { m: 'Cu', j: 5 },
    ctl: [{ k: 'm', seg: ['Ag', 'Cu', 'Al', 'W', 'Ti'].map((k) => [k, () => k]) }, { k: 'j', n: () => L('타깃에 닿는 이온의 양', 'Ion flux at the target'), min: 1, max: 10, step: 1, f: (s) => s.j + L(' (상대)', ' (rel.)') }],
    auto(s, t) { s.m = pick(['Cu', 'Al', 'Ti', 'Ag', 'W'], t, 4); },
    read(s) { return [[L('수율 (Ar⁺ 500 eV)', 'Yield (Ar⁺ 500 eV)'), L('약 ', '~') + YD[s.m].toFixed(1)], [L('떨어져 나오는 양 (상대)', 'Atoms released (rel.)'), (YD[s.m] * s.j).toFixed(1)]]; },
    say: (s) => (YD[s.m] > 2 ? L('수율이 큰 금속은 같은 이온 수로 더 빨리 쌓인다.', 'A high-yield metal builds up faster for the same number of ions.') : YD[s.m] < 0.8 ? L('원자끼리 단단히 묶인 금속은 수율이 낮아 증착이 느리다.', 'Strongly bound metals have a low yield and deposit slowly.') : L('수율은 타깃 재료, 이온의 종류와 에너지, 입사 각도에 따라 달라진다.', 'Yield depends on target, ion species, energy and angle.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, ty = H - 92, Y = YD[s.m], N = s.j;
      rect(g, x0, ty + 8, w, 20, P.ac, 0.35); for (let r = 0; r < 4; r++) for (let i = 0; i * 17 < w - 8; i++) disc(g, x0 + 8 + i * 17 + (r % 2) * 7, ty + 12 + r * 17, 7, P.ac, r ? 0.4 : 0.75);
      tx(g, s.m + ' ' + L('타깃', 'target'), x0 + 4, H - 8, { c: P.ac, s: 12, w: 800 });
      for (let i = 0; i < N; i++) {
        const v = (t * 0.7 + hsh(i + 4)) % 1, x = x0 + 24 + (i + hsh(i) * 0.6) / N * (w - 48);
        if (v < 0.45) { const y = mix(24, ty + 4, v / 0.45); ln(g, [[x - 5, y - 16], [x, y]], P.p, 1.5); disc(g, x, y, 4, P.p); }
        else { const u = (v - 0.45) / 0.55; for (let k = 0; k < Math.ceil(Y); k++) { if (k >= Math.floor(Y) && hsh(i * 7 + Math.floor(t * 0.7 + hsh(i + 4))) > Y - Math.floor(Y)) continue; const a = (hsh(i * 11 + k) - 0.5) * 2.2; disc(g, x + Math.sin(a) * u * 90, ty + 4 - Math.cos(a) * u * (ty - 30), 4.4, P.ok, 1 - u * 0.5); } }
      }
      key(g, x0, 16, [[P.p, L('아르곤 이온', 'Argon ion')], [P.ok, L('튕겨 나온 원자', 'Sputtered atom')]]);
    }
  };

  // ========== PVD 2. 압력과 거리 ==========
  const mfp = (p) => 50 / p;   // mm, 아르곤 10 mTorr에서 약 5 mm
  REG['pvd-scatter'] = {
    title: () => L('가는 길에 부딪히는 횟수', 'Collisions on the way'), h: (w) => (narrow(w) ? 250 : 270), st: { p: 3, d: 60 },
    ctl: [{ k: 'p', n: () => L('챔버 압력', 'Chamber pressure'), min: 0.5, max: 30, step: 0.5, f: (s) => s.p.toFixed(1) + ' mTorr' }, { k: 'd', n: () => L('타깃–웨이퍼 거리', 'Target-to-wafer distance'), min: 40, max: 300, step: 10, f: (s) => s.d + ' mm' }],
    auto(s, t) { const q = t % 16; s.d = 60; s.p = q < 8 ? Math.round((0.5 + 24 * q / 8) * 2) / 2 : 2; if (q >= 8) s.d = Math.round((60 + 240 * Math.sin((q - 8) / 8 * Math.PI)) / 10) * 10; },
    read(s) { const l = mfp(s.p), n = s.d / l; return [[L('평균 자유 행로 (근사)', 'Mean free path (approx.)'), l.toFixed(l < 10 ? 1 : 0) + ' mm'], [L('도착까지 충돌 (평균)', 'Collisions on the way'), n.toFixed(n < 10 ? 1 : 0) + L('회', '')]]; },
    say: (s) => { const n = s.d / mfp(s.p); return n < 2 ? L('거의 부딪히지 않아 원자가 곧게 날아오고 에너지를 지킨다.', 'Few collisions: atoms arrive straight and keep their energy.') : n < 10 ? L('몇 번 부딪혀 방향이 흩어지고 에너지가 줄기 시작한다.', 'A few collisions scatter directions and start to drain energy.') : L('여러 번 부딪혀 사방에서 느리게 도착한다. 깊은 구멍 바닥에는 불리하다.', 'Many collisions: slow arrivals from all sides, poor for deep hole bottoms.'); },
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, yt = 34, yb = yt + 40 + (H - 100) * s.d / 300, n = s.d / mfp(s.p);
      rect(g, x0, yt - 12, w, 12, P.ac, 0.8); tx(g, L('타깃', 'Target'), x0 + 4, yt - 16, { c: P.ac, s: 11.5, w: 800 });
      rect(g, x0, yb, w, 10, P.n, 0.7); tx(g, L('웨이퍼', 'Wafer'), x0 + 4, yb + 24, { c: P.n, s: 11.5, w: 800 });
      for (let i = 0; i < Math.min(90, Math.round(s.p * 3 * (0.4 + s.d / 300))); i++) { const q = wig(i, t * 0.6, 6); disc(g, x0 + 8 + hsh(i + 3) * (w - 16) + q[0], yt + 8 + hsh(i + 57) * (yb - yt - 16) + q[1], 2.6, P.sub, 0.4); }
      const seg = Math.max(1, Math.min(14, Math.round(n))), N = narrow(W) ? 7 : 11;
      for (let i = 0; i < N; i++) {
        const cyc = Math.floor(t * 0.45 + hsh(i)), v = (t * 0.45 + hsh(i)) % 1, pts = []; let x = x0 + 20 + (i + 0.5) / N * (w - 40), a = (hsh(i + cyc * 13) - 0.5) * 1.1; pts.push([x, yt]);
        for (let k = 1; k <= seg; k++) { const dy = (yb - yt) / seg; x = clamp(x + Math.tan(a) * dy, x0 + 6, x0 + w - 6); pts.push([x, yt + dy * k]); if (n >= 1) a = clamp((hsh(i * 31 + k + cyc * 7) - 0.5) * 2.2 * Math.min(1, n / 4 + 0.2), -1.2, 1.2); }
        const f = v * seg, k = Math.min(seg - 1, Math.floor(f)), u = f - k, px = mix(pts[k][0], pts[k + 1][0], u), py = mix(pts[k][1], pts[k + 1][1], u);
        ln(g, pts.slice(0, k + 1).concat([[px, py]]), P.ok, 1.1); disc(g, px, py, 4.2, P.ok);
      }
    }
  };

  // ========== PVD 3. 타깃의 침식 ==========
  REG['pvd-erosion'] = {
    title: () => L('자석이 있는 곳이 깊게 파인다', 'The target wears where the magnet is'), h: () => 262, st: { m: 'fix', u: 0.6 },
    ctl: [{ k: 'm', seg: [['fix', () => L('자석 고정', 'Magnet fixed')], ['move', () => L('자석 이동', 'Magnet moving')]] }, { k: 'u', n: () => L('사용 시간', 'Use'), min: 0, max: 1, step: 0.01, f: (s) => pc(s.u) }],
    auto(s, t) { s.m = pick(['fix', 'move'], t, 8); s.u = saw(t % 8, 8, 2); },
    read(s) { const mx = s.m === 'fix' ? 1 : 0.55; return [[L('가장 깊이 파인 곳 (모형)', 'Deepest wear (model)'), pc(s.u * mx)], [L('타깃을 쓴 비율 (모형)', 'Target used (model)'), pc(s.u * (s.m === 'fix' ? 0.3 : 0.44))]]; },
    say: (s) => (s.m === 'fix' ? L('전자가 갇힌 고리에 이온이 몰려 그 자리만 깊게 파인다. 거기가 뚫리기 전에 타깃을 바꿔야 한다.', 'Ions crowd the ring where electrons are trapped, cutting a deep groove that ends the target life.') : L('자석을 돌리거나 훑으면 파이는 자리가 넓게 퍼져 타깃을 더 오래 쓴다.', 'Rotating or scanning the magnet spreads the wear and the target lasts longer.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, cx = W / 2, yt = 86, th = 46, mv = s.m === 'move', off = mv ? Math.sin(t * 1.6) * w * 0.1 : 0, ring = [-w * 0.24, w * 0.24];
      const dep = (x) => { let v = 0; ring.forEach((r) => { if (!mv) v += Math.exp(-Math.pow((x - cx - r) / (w * 0.075), 2)); else { let a = 0; for (let k = -3; k <= 3; k++) a += Math.exp(-Math.pow((x - cx - r - k / 3 * w * 0.11) / (w * 0.075), 2)); v += a / 7 * 1.25; } }); return Math.min(1, v) * s.u * (mv ? 0.55 : 1) * th; };
      const pts = [[x0, yt - th]]; pts.push([x0 + w, yt - th]); for (let i = 60; i >= 0; i--) { const x = x0 + i / 60 * w; pts.push([x, yt - dep(x)]); }
      area(g, pts, P.ac, 0.55); ln(g, [[x0, yt], [x0 + w, yt]], P.sub, 1, [3, 4]);
      ring.forEach((r, i) => { const x = cx + r + off; rect(g, x - 18, yt - th - 20, 36, 14, i ? P.n : P.p, 0.8); tx(g, i ? 'S' : 'N', x, yt - th - 9, { c: '#fff', s: 11, w: 800, a: 'center' });
        g.globalAlpha = 0.28; g.fillStyle = P.ac; g.beginPath(); g.ellipse(x, yt + 22, w * 0.09, 14, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
        for (let k = 0; k < 4; k++) { const v = (t * 1.4 + hsh(k + i * 9)) % 1, ix = x + (hsh(k + 5 + i) - 0.5) * w * 0.1; disc(g, ix, mix(yt + 24, yt - dep(ix) + 3, v), 3, P.p, 1 - v * 0.3); } });
      rect(g, x0, H - 30, w, 10, P.n, 0.7); tx(g, L('웨이퍼', 'Wafer'), x0 + 4, H - 6, { c: P.n, s: 11.5, w: 800 });
      for (let i = 0; i < 16; i++) { const v = (t * 0.5 + hsh(i + 40)) % 1, sx = cx + ring[i % 2] + off + (hsh(i) - 0.5) * 30, a = (hsh(i + 7) - 0.5) * 1.4; disc(g, clamp(sx + Math.tan(a) * v * (H - 30 - yt), x0 + 4, x0 + w - 4), mix(yt + 2, H - 33, v), 3, P.ok, 0.9); }
      tx(g, L('타깃과 뒤의 자석', 'Target with magnets behind'), x0 + 2, 11, { c: P.sub, s: 11.5, w: 800 });
    }
  };

  // ========== PVD 4. 깊은 홈 ==========
  // 2차원 홈에 cos^n 분포로 날아오는 원자를 쌓는 모형. 바닥·옆벽이 보는 하늘의 각도만 계산한다.
  const NS = 96, LO = -Math.PI / 2;
  const integ = (n, a, b, w) => { let v = 0; const N = 60; for (let i = 0; i < N; i++) { const th = a + (b - a) * (i + 0.5) / N; v += Math.pow(Math.cos(th), n) * w(th); } return v * (b - a) / N; };
  const bottomFlux = (n, x, h) => integ(n, Math.atan(-x / h), Math.atan((1 - x) / h), Math.cos) / integ(n, LO, -LO, Math.cos);
  const wallFlux = (n, y, h) => integ(n, 0, Math.atan(1 / Math.max(1e-3, y)), Math.sin) / integ(n, LO, -LO, Math.cos);
  const HM = { conv: { n: 1, t: () => L('일반 스퍼터링', 'Conventional') }, long: { n: 8, t: () => L('롱 스로', 'Long throw') }, ion: { n: 60, t: () => L('이온화 PVD', 'Ionized PVD') } };
  const holeCalc = (s) => { const n = HM[s.m].n, h = s.a, b = bottomFlux(n, 0.5, h), side = wallFlux(n, h * 0.75, h), re = s.m === 'ion' ? 0.18 : 0; return { bot: b * (1 - re), side: side + b * re * 0.6 }; };
  REG['pvd-hole'] = {
    title: () => L('원자를 곧게 보낼수록 바닥에 닿는다', 'Straighter atoms reach the bottom'), h: () => 280, st: { m: 'conv', a: 4, u: 1 },
    ctl: [{ k: 'm', seg: ['conv', 'long', 'ion'].map((k) => [k, () => HM[k].t()]) }, { k: 'a', n: () => L('홈의 종횡비', 'Trench aspect ratio'), min: 1, max: 8, step: 0.5, f: (s) => s.a + ' : 1' }, { k: 'u', n: () => L('증착 시간', 'Time'), min: 0, max: 1, step: 0.01, f: (s) => pc(s.u) }],
    auto(s, t) { s.m = pick(['conv', 'long', 'ion'], t, 6); s.u = saw(t % 6, 6, 2); },
    read(s) { const r = holeCalc(s); return [[L('바닥 / 윗면 (모형)', 'Bottom / top (model)'), pc(r.bot)], [L('아래 옆벽 / 윗면', 'Lower wall / top'), pc(r.side)]]; },
    say: (s) => (s.m === 'conv' ? L('비스듬한 원자가 입구 모서리에 먼저 붙어 튀어나오고, 바닥은 얇아진다.', 'Slanted atoms stick at the mouth first, forming an overhang and starving the bottom.') : s.m === 'long' ? L('거리를 늘리면 비스듬한 원자가 빠져 바닥이 두꺼워지지만 증착은 느려진다.', 'A longer throw drops slanted atoms: thicker bottom, slower deposition.') : L('이온이 된 금속은 바이어스에 끌려 수직으로 떨어지고, 바닥 막 일부를 옆벽으로 튕겨 올린다.', 'Ionized metal is pulled straight down and resputters some of the bottom film onto the walls.')),
    draw(g, W, H, s, t, P) {
      const yt = 74, dh = H - yt - 22, dw = clamp(dh / s.a, 24, Math.min(130, W * 0.32)), cx = W / 2, xl = cx - dw / 2, xr = cx + dw / 2, h = dw * s.a > dh ? dh : dw * s.a, n = HM[s.m].n;
      area(g, [[14, yt], [xl, yt], [xl, yt + h], [xr, yt + h], [xr, yt], [W - 14, yt], [W - 14, H - 6], [14, H - 6]], P.n, 0.25);
      const T = 15 * s.u, over = s.m === 'conv' ? 1 : s.m === 'long' ? 0.45 : 0.18, ov = Math.min(T * over * 0.75, dw * 0.46), r = holeCalc(s);
      const wall = [], N = 24;
      for (let i = 0; i <= N; i++) { const u = i / N, y = yt + u * h, th = T * (wallFlux(n, Math.max(0.05, u * s.a), s.a) * (s.m === 'ion' ? 1 : 1) + (s.m === 'ion' ? u * u * 0.14 : 0)); wall.push([Math.min(th + ov * Math.max(0, 1 - u * 6), dw / 2 - 1), y]); }
      const bt = T * r.bot;
      [[xl, 1], [xr, -1]].forEach(([x, d]) => { const pts = [[x - d * ov * 0.5, yt - T], [x + d * ov * 0.6, yt - T * 0.75]]; wall.forEach(([th, y]) => pts.push([x + d * th, y])); pts.push([x, yt + h]); pts.push([x, yt]); area(g, pts, P.ac, 0.85); });
      rect(g, 14, yt - T, xl - ov * 0.5 - 14, T, P.ac, 0.85); rect(g, xr + ov * 0.5, yt - T, W - 14 - xr - ov * 0.5, T, P.ac, 0.85);
      rect(g, xl, yt + h - bt, dw, bt, P.ac, 0.85);
      for (let i = 0; i < 16; i++) { const v = (t * 0.6 + hsh(i)) % 1, a = (hsh(i + 5) - 0.5) * 2.4 / Math.sqrt(n), x = cx + (hsh(i + 11) - 0.5) * W * 0.5 + Math.tan(a) * (v - 0.5) * 60, y = 22 + v * (yt - 28); ln(g, [[x - Math.tan(a) * 9, y - 9], [x, y]], P.ok, 1.3); disc(g, x, y, 3.2, P.ok); }
      tx(g, L('금속 원자', 'Metal atoms'), 14, 16, { c: P.ok, s: 11.5, w: 800 });
    }
  };

  // ========== CVD 1. 두 율속 구간 ==========
  // 표면 반응 ks(활성화 에너지 1.6 eV)와 기체 공급 hg가 직렬. 700 ℃ 상압에서 둘이 같다고 둔 모형.
  const KB = 8.617e-5, ks = (T) => Math.exp(-1.6 / KB * (1 / (T + 273.15) - 1 / 973.15)), HG = { ap: (T) => Math.pow((T + 273.15) / 973.15, 1.5), lp: (T) => 60 * Math.pow((T + 273.15) / 973.15, 1.5) };
  const cvd = (T, m) => { const a = ks(T), b = HG[m](T); return { a, b, r: a * b / (a + b) }; };
  REG['cvd-arr'] = {
    title: () => L('느린 쪽이 속도를 정한다', 'The slower step sets the rate'), h: (w) => (narrow(w) ? 260 : 290), st: { T: 620, m: 'ap' },
    ctl: [{ k: 'm', seg: [['ap', () => L('상압', 'Atmospheric')], ['lp', () => L('저압 (확산이 빠름)', 'Low pressure')]] }, { k: 'T', n: () => L('웨이퍼 온도', 'Wafer temperature'), min: 500, max: 1000, step: 5, f: (s) => s.T + ' ℃' }],
    auto(s, t) { s.m = pick(['ap', 'lp'], t, 10); s.T = Math.round((500 + 500 * (0.5 - 0.5 * Math.cos((t % 10) / 10 * TAU))) / 5) * 5; },
    read(s) { const r = cvd(s.T, s.m), up = cvd(s.T + 10, s.m).r / r.r - 1; return [[L('속도를 정하는 것', 'Rate-limiting step'), r.a < r.b / 3 ? L('표면 반응', 'Surface reaction') : r.b < r.a / 3 ? L('기체 공급', 'Gas supply') : L('둘 다', 'Both')], [L('10 ℃ 올리면 (모형)', 'Per +10 ℃ (model)'), '+' + (up * 100).toFixed(0) + '%']]; },
    say: (s) => { const r = cvd(s.T, s.m); return r.a < r.b / 3 ? L('반응이 느린 구간. 온도가 조금만 달라도 두께가 크게 달라진다.', 'Reaction-limited: small temperature differences change thickness a lot.') : r.b < r.a / 3 ? L('공급이 느린 구간. 온도보다 기체 흐름이 두께를 정한다.', 'Supply-limited: gas flow, not temperature, sets thickness.') : L('두 단계가 비슷해 온도와 흐름이 모두 영향을 준다.', 'The two are comparable, so both temperature and flow matter.'); },
    draw(g, W, H, s, t, P) {
      const x0 = 38, x1 = W - 12, y0 = 34, yb = H - 34, X = (T) => { const v = 1000 / (T + 273.15), a = 1000 / 1273.15, b = 1000 / 773.15; return x0 + (v - a) / (b - a) * (x1 - x0); }, Y = (r) => yb - clamp((Math.log10(r) + 2.3) / 4.3, 0, 1) * (yb - y0);
      ln(g, [[x0, y0], [x0, yb], [x1, yb]], P.line, 1.2);
      const line = (f, c, wd, dash) => { const p = []; for (let T = 500; T <= 1000; T += 10) p.push([X(T), Y(f(T))]); ln(g, p, c, wd, dash); };
      line(ks, P.p, 1.4, [5, 4]); line(HG[s.m], P.n, 1.4, [5, 4]); line((T) => cvd(T, s.m).r, P.ink, 2.6);
      const r = cvd(s.T, s.m); disc(g, X(s.T), Y(r.r), 6, P.ac); ln(g, [[X(s.T), yb], [X(s.T), Y(r.r)]], P.ac, 1.2, [3, 3]);
      key(g, x0 + 74, 18, [[P.p, L('반응', 'Reaction')], [P.n, L('공급', 'Supply')], [P.ink, L('실제', 'Actual')]]);
      [1000, 800, 650, 500].forEach((T) => tx(g, T + '℃', X(T), yb + 14, { c: P.sub, s: 10.5, a: T === 1000 ? 'left' : T === 500 ? 'right' : 'center' }));
      tx(g, L('← 고온     1/T     저온 →', '← hot     1/T     cold →'), (x0 + x1) / 2, yb + 28, { c: P.sub, s: 11, a: 'center' });
      tx(g, L('속도 (로그)', 'Rate (log)'), 6, 14, { c: P.sub, s: 11, w: 800 });
    }
  };

  // ========== CVD 2. 튜브 안의 가스 고갈 ==========
  const tube = (s) => { const N = 40, out = []; let c = 1; for (let i = 0; i < N; i++) { const x = (i + 0.5) / N, k = Math.exp(s.g * x * 0.045), r = k * c; out.push(r); c = Math.max(0, c - r * s.d / N); } return out; };
  REG['cvd-furnace'] = {
    title: () => L('뒤로 갈수록 모자라는 가스', 'Gas runs out toward the back'), h: () => 250, st: { d: 0.5, g: 0 },
    ctl: [{ k: 'd', n: () => L('가스가 소모되는 정도', 'Gas depletion'), min: 0, max: 0.8, step: 0.05, f: (s) => pc(s.d) }, { k: 'g', n: () => L('뒤쪽을 더 뜨겁게', 'Hotter at the back'), min: 0, max: 20, step: 1, f: (s) => '+' + s.g + ' ℃' }],
    auto(s, t) { const q = t % 14; s.d = q < 5 ? Math.round(q / 5 * 10) * 0.05 : 0.5; s.g = q < 6 ? 0 : Math.round(clamp((q - 6) / 5, 0, 1) * 16); },
    read(s) { const r = tube(s), a = Math.max.apply(0, r), b = Math.min.apply(0, r), u = (a - b) / (a + b); return [[L('앞 / 뒤 웨이퍼 두께', 'Front / back thickness'), '100 : ' + (r[r.length - 1] / r[0] * 100).toFixed(0)], [L('웨이퍼 간 편차 (모형)', 'Wafer-to-wafer spread'), '±' + (u * 100).toFixed(1) + '%']]; },
    say: (s) => { const r = tube(s), q = r[r.length - 1] / r[0]; return s.d === 0 && s.g === 0 ? L('가스가 남아돌면 위치에 따른 차이가 생기지 않는다.', 'With gas to spare there is no difference along the tube.') : q < 0.93 ? L('앞쪽에서 가스를 먼저 써 뒤쪽 웨이퍼가 얇아진다.', 'The front consumes gas first, so back wafers come out thin.') : q > 1.07 ? L('뒤를 너무 뜨겁게 하면 이번에는 뒤가 두꺼워진다.', 'Too hot at the back and now the back is thicker.') : L('모자라는 가스를 빨라진 반응으로 메워 두께가 고르다.', 'Faster reaction makes up for less gas, and thickness is even.'); },
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, yt = 34, yw = 104, r = tube(s), N = narrow(W) ? 16 : 26;
      rect(g, x0, yt, w, yw - yt + 10, P.n, 0.07); rr(g, x0, yt, w, yw - yt + 10, 12); g.strokeStyle = P.sub; g.lineWidth = 1.4; g.stroke();
      rect(g, x0 + 6, yt - 9, w - 12, 6, P.p, 0.25); for (let i = 0; i < 20; i++) rect(g, x0 + 6 + i * (w - 12) / 20, yt - 9, (w - 12) / 20 + 0.5, 6, P.p, i / 20 * s.g / 20 * 0.9);
      for (let i = 0; i < 60; i++) { const v = (t * 0.16 + hsh(i)) % 1; if (hsh(i + 33) < v * s.d) continue; disc(g, x0 + 8 + v * (w - 16), yt + 10 + hsh(i + 9) * (yw - yt - 12), 2.6, P.ok, 0.85); }
      for (let i = 0; i < N; i++) { const x = x0 + 24 + i / (N - 1) * (w - 48), v = r[Math.round(i / (N - 1) * (r.length - 1))]; rect(g, x - 1.5, yt + 16, 3, yw - yt - 18, P.n, 0.75); rect(g, x - 1.5 - 2.6 * v, yt + 16, 2.6 * v, yw - yt - 18, P.ac, 0.9); rect(g, x + 1.5, yt + 16, 2.6 * v, yw - yt - 18, P.ac, 0.9); }
      tx(g, L('가스 →', 'Gas →'), x0 + 2, 18, { c: P.ok, s: 11.5, w: 800 }); tx(g, L('가열선 (붉을수록 뜨거움)', 'Heater (redder = hotter)'), x0 + w, 18, { c: P.p, s: 11, w: 800, a: 'right' });
      const gt = yw + 40, gb = H - 22, Y = (v) => gb - clamp(v / 1.5, 0, 1) * (gb - gt);
      ln(g, [[x0, gb], [x0 + w, gb]], P.line, 1.2); ln(g, [[x0, Y(r[0])], [x0 + w, Y(r[0])]], P.sub, 1, [3, 4]);
      ln(g, r.map((v, i) => [x0 + 24 + i / (r.length - 1) * (w - 48), Y(v)]), P.ac, 2.4);
      tx(g, L('위치별 막 두께', 'Thickness by position'), x0 + 2, gt - 6, { c: P.sub, s: 11, w: 800 }); tx(g, L('앞', 'Front'), x0 + 24, H - 7, { c: P.sub, s: 11, a: 'center' }); tx(g, L('뒤', 'Back'), x0 + w - 24, H - 7, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== CVD 3. HDP: 쌓으면서 깎기 ==========
  // 폭 1, 깊이 3인 홈. 입구 모서리의 돌출(cusp)은 증착에 비례해 자라고 스퍼터가 깎는다.
  const hdp = (s) => { const R = s.r, cusp = clamp((R - 3) / 12, 0, 1), close = 1 - 0.55 * cusp, voidH = cusp > 0.05 ? clamp(cusp * 1.05, 0, 0.8) : 0; return { cusp, close, voidH, net: R / (R + 1) }; };
  REG['cvd-hdp'] = {
    title: () => L('쌓으면서 입구를 깎는다', 'Depositing while trimming the mouth'), h: () => 270, st: { r: 20, u: 1 },
    ctl: [{ k: 'r', n: () => L('증착 : 스퍼터 비', 'Deposition : sputter ratio'), min: 2, max: 20, step: 0.5, f: (s) => s.r.toFixed(1) + ' : 1' }, { k: 'u', n: () => L('채움 진행', 'Fill progress'), min: 0, max: 1, step: 0.01, f: (s) => pc(s.u) }],
    auto(s, t) { s.r = pick([18, 4], t, 7); s.u = saw(t % 7, 7, 2); },
    read(s) { const r = hdp(s); return [[L('남는 빈틈 (모형)', 'Void left (model)'), r.voidH > 0 ? L('홈 깊이의 ', '') + pc(r.voidH * 0.8) + L('', ' of depth') : L('없음', 'None')], [L('순 증착 속도 (상대)', 'Net deposition (rel.)'), pc(r.net)]]; },
    say: (s) => { const r = hdp(s); return r.voidH > 0 ? L('깎는 힘이 약하면 입구의 돌출이 먼저 맞닿아 안에 빈틈이 남는다.', 'With little sputtering the overhangs meet first and trap a void.') : L('이온이 모서리를 비스듬히 깎아 입구를 열어 두므로 아래부터 찬다. 대신 쌓이는 속도는 느려진다.', 'Ions shave the corners at an angle and keep the mouth open, so it fills bottom-up, but more slowly.'); },
    draw(g, W, H, s, t, P) {
      const r = hdp(s), cx = W / 2, dw = Math.min(110, W * 0.28), dh = 150, yt = 76, xl = cx - dw / 2, xr = cx + dw / 2, u = s.u, yb = yt + dh;
      area(g, [[14, yt], [xl, yt], [xl, yb], [xr, yb], [xr, yt], [W - 14, yt], [W - 14, H - 6], [14, H - 6]], P.n, 0.25);
      const T = 30 * u, cl = r.voidH > 0;
      if (!cl) {
        const fill = u * (dh + 14), top = yb - fill, side = dw * 0.14 * u;
        const c = T * (1 - clamp((u - 0.75) / 0.25, 0, 1));   // 모서리의 45° 면
        [[xl, 1], [xr, -1]].forEach(([x, d]) => area(g, [[x, yt], [x - d * c, yt - T], [x - d * 60, yt - T], [x - d * 60, yt]], P.ac));
        rect(g, 14, yt - T, xl - 74, T, P.ac); rect(g, xr + 60, yt - T, W - 74 - xr, T, P.ac);
        const dip = 10 * c / Math.max(1, T), sd = side * Math.min(1, c / Math.max(1, T));
        area(g, [[xl, yt], [xl + sd, yt + dip], [xl + sd, Math.max(yt, top - 6)], [cx, Math.max(yt - 6, top + 6)], [xr - sd, Math.max(yt, top - 6)], [xr - sd, yt + dip], [xr, yt], [xr, yb], [xl, yb]], P.ac);
        if (u >= 1) rect(g, xl, yt - T, dw, T + 2, P.ac);
      } else {
        const m = clamp(u / 0.7, 0, 1), vh = r.voidH * dh, side = dw * 0.18 * m, ov = (dw / 2 - side) * m;
        const prof = (x, d) => [[x, yb], [x, yt - T], [x + d * (side + ov * 0.9), yt - T * 0.7], [x + d * (side + ov), yt + 6], [x + d * side, yt + 34], [x + d * side * 0.8, yb - 14 * u]];
        area(g, prof(xl, 1), P.ac); area(g, prof(xr, -1), P.ac); rect(g, xl, yb - 16 * u, dw, 16 * u, P.ac);
        rect(g, 14, yt - T, xl - 14, T, P.ac); rect(g, xr, yt - T, W - 14 - xr, T, P.ac);
        if (u > 0.7) { rect(g, xl, yt - T, dw, 14 + T, P.ac); tx(g, L('빈틈', 'Void'), cx, yt + 20 + Math.min(vh, dh - 40) * 0.5, { c: P.p, s: 12, w: 800, a: 'center' }); }
      }
      for (let i = 0; i < 12; i++) { const v = (t * 0.8 + hsh(i)) % 1, x = 30 + hsh(i + 5) * (W - 60), y = mix(20, yt - T - 4, v); ln(g, [[x, y - 12], [x, y]], P.p, 1.4); disc(g, x, y, 3, P.p); const q = wig(i + 20, t, 10); disc(g, 30 + hsh(i + 23) * (W - 60) + q[0], 30 + hsh(i + 29) * 30 + q[1], 3, P.ok, 0.9); }
      key(g, 14, 15, [[P.ok, L('증착 원료', 'Precursor')], [P.p, L('가속된 이온', 'Fast ion')]]);
    }
  };

  // ========== ALD 1. 퍼지 ==========
  const mixAmt = (p) => Math.exp(-p / 1.2);
  REG['ald-purge'] = {
    title: () => L('퍼지가 짧으면 두 가스가 만난다', 'A short purge lets the gases meet'), h: () => 240, st: { p: 5 },
    ctl: [{ k: 'p', n: () => L('퍼지 시간', 'Purge time'), min: 0.5, max: 8, step: 0.5, f: (s) => s.p.toFixed(1) + L('초', ' s') }],
    auto(s, t) { s.p = Math.round((0.5 + 5.5 * (0.5 - 0.5 * Math.cos(t / 12 * TAU))) * 2) / 2; },
    read(s) { const m = mixAmt(s.p); return [[L('한 사이클 두께 (모형)', 'Growth per cycle (model)'), (1.0 + 1.6 * m).toFixed(2) + ' Å'], [L('한 사이클 시간', 'Cycle time'), (2 * s.p + 0.4).toFixed(1) + L('초', ' s')]]; },
    say: (s) => (mixAmt(s.p) > 0.25 ? L('남은 가스가 다음 가스와 공중에서 반응한다. 두께가 늘고 입자가 생긴다.', 'Leftover gas reacts with the next in the gas phase: extra growth and particles.') : mixAmt(s.p) > 0.04 ? L('조금 남은 가스 때문에 두께가 기준보다 약간 두껍다.', 'A little leftover gas makes growth slightly high.') : L('충분히 쓸어 내면 표면 반응만 남아 두께가 일정하다. 더 길게 해도 얻는 것이 없다.', 'Fully purged, only surface reactions remain. Longer purging gains nothing.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, yb = H - 44, m = mixAmt(s.p);
      rect(g, x0, 34, w, yb - 34, P.n, 0.06); rect(g, x0, yb, w, 12, P.n, 0.6); rect(g, x0, yb - 5, w, 5, P.ac, 0.85);
      const phase = (t % 4) / 4, a = phase < 0.5;
      for (let i = 0; i < 26; i++) { const q = wig(i, t * 1.6, 7), v = clamp((phase % 0.5) * 4 - hsh(i + 2) * 0.5, 0, 1); disc(g, x0 + 10 + ((hsh(i) + v * 0.08) % 1) * (w - 20) + q[0], 46 + hsh(i + 13) * (yb - 70) + q[1], 3.6, a ? P.p : P.ok, v); }
      for (let i = 0; i < Math.round(26 * m); i++) { const q = wig(i + 60, t * 1.4, 8); disc(g, x0 + 12 + hsh(i + 70) * (w - 24) + q[0], 46 + hsh(i + 81) * (yb - 70) + q[1], 3.6, a ? P.ok : P.p, 0.9); }
      for (let i = 0; i < Math.round(14 * m); i++) { const v = (t * 0.25 + hsh(i + 90)) % 1, x = x0 + 16 + hsh(i + 95) * (w - 32), y = mix(70, yb - 9, v); disc(g, x - 3, y, 3.4, P.p); disc(g, x + 3, y, 3.4, P.ok); disc(g, x, y - 4, 3, P.e); }
      key(g, x0, 18, [[P.p, L('전구체', 'Precursor')], [P.ok, L('반응물', 'Reactant')], [P.e, L('공중에서 생긴 입자', 'Gas-phase particle')]]);
      tx(g, L('웨이퍼 위의 막', 'Film on the wafer'), x0 + 4, H - 8, { c: P.ac, s: 11.5, w: 800 });
    }
  };

  // ========== ALD 2. 깊은 홀의 노출량 ==========
  // Gordon 모형(원통 홀): 필요한 노출 ∝ 1 + 19/4·a + 3/2·a², a = 깊이/지름
  const need2 = (a) => 1 + 4.75 * a + 1.5 * a * a;
  const reach = (ar, e) => { const need = need2(ar); if (e >= need) return 1; if (e <= 1) return 0; const a = (-4.75 + Math.sqrt(4.75 * 4.75 - 6 * (1 - e))) / 3; return clamp(a / ar, 0, 1); };
  REG['ald-dose'] = {
    title: () => L('깊을수록 훨씬 오래 넣어야 한다', 'Deeper holes need far longer doses'), h: () => 280, st: { a: 20, x: 2 },
    ctl: [{ k: 'a', n: () => L('홀의 종횡비', 'Aspect ratio'), min: 5, max: 100, step: 5, f: (s) => s.a + ' : 1' }, { k: 'x', n: () => L('전구체 노출량', 'Precursor exposure'), min: 0, max: 4.4, step: 0.05, f: (s) => '×' + Math.round(Math.pow(10, s.x)).toLocaleString('en-US') }],
    auto(s, t) { const q = t % 14; s.a = pick([20, 60], t, 14); s.x = Math.round(clamp(q / 11, 0, 1) * Math.log10(need2(s.a) * 1.15) * 20) / 20; },
    read(s) { return [[L('덮인 깊이', 'Depth covered'), pc(reach(s.a, Math.pow(10, s.x)))], [L('바닥까지 필요한 노출', 'Exposure for the bottom'), '×' + Math.round(need2(s.a)).toLocaleString('en-US')]]; },
    say: (s) => (reach(s.a, Math.pow(10, s.x)) < 1 ? L('위에서부터 차례로 포화된다. 노출이 모자라면 아래는 비어 있다.', 'Saturation fills from the top down; too little dose leaves the bottom bare.') : L('바닥까지 포화되면 더 넣어도 두께는 그대로이다.', 'Once saturated to the bottom, more dose adds no thickness.')),
    draw(g, W, H, s, t, P) {
      const cx = narrow(W) ? W * 0.24 : W * 0.28, yt = 44, yb = H - 20, h = yb - yt, dw = clamp(h / s.a * 4, 16, 60), f = reach(s.a, Math.pow(10, s.x));
      area(g, [[14, yt], [cx - dw / 2, yt], [cx - dw / 2, yb], [cx + dw / 2, yb], [cx + dw / 2, yt], [cx * 2 - 14, yt], [cx * 2 - 14, H - 6], [14, H - 6]], P.n, 0.25);
      const th = Math.min(5, dw * 0.28), d = h * f;
      rect(g, 14, yt - th, cx - dw / 2 - 14, th, P.ac); rect(g, cx + dw / 2, yt - th, cx - dw / 2 - 14, th, P.ac);
      rect(g, cx - dw / 2, yt, th, d, P.ac); rect(g, cx + dw / 2 - th, yt, th, d, P.ac); if (f >= 1) rect(g, cx - dw / 2, yb - th, dw, th, P.ac);
      for (let i = 0; i < 14; i++) { const v = (t * 0.35 + hsh(i)) % 1; disc(g, cx + Math.sin(v * 17 + i * 3) * (dw / 2 - th - 3), yt - 14 + v * (Math.max(16, d) + 10), 2.8, P.p, 0.9); }
      tx(g, L('전구체', 'Precursor'), cx, 18, { c: P.p, s: 11.5, w: 800, a: 'center' });
      const gx = cx * 2 + 14, gw = W - gx - 12, X = (a) => gx + a / 100 * gw, Y = (e) => yb - 14 - Math.log10(e) / 4.4 * (h - 20), pts = [];
      for (let a = 0; a <= 100; a += 4) pts.push([X(a), Y(need2(a))]);
      ln(g, [[gx, yt - 6], [gx, yb - 14], [gx + gw, yb - 14]], P.line, 1.2); ln(g, pts, P.ink, 2.2); disc(g, X(s.a), Y(need2(s.a)), 5, P.ink); disc(g, X(s.a), Y(Math.pow(10, s.x)), 5, f >= 1 ? P.ok : P.p);
      tx(g, L('필요한 노출', 'Needed'), gx + 4, yt - 12, { c: P.ink, s: 11, w: 800 }); tx(g, L('종횡비 →', 'Aspect ratio →'), gx + gw, yb + 2, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== ALD 3. 사이클 수와 시간 ==========
  REG['ald-count'] = {
    title: () => L('두께는 사이클 수로 정한다', 'Thickness is a count of cycles'), h: () => 220, st: { n: 5, c: 4 },
    ctl: [{ k: 'n', n: () => L('목표 두께', 'Target thickness'), min: 1, max: 30, step: 0.5, f: (s) => s.n + ' nm' }, { k: 'c', n: () => L('한 사이클 시간', 'Time per cycle'), min: 1, max: 12, step: 0.5, f: (s) => s.c + L('초', ' s') }],
    auto(s, t) { s.n = Math.round((2 + 18 * (0.5 - 0.5 * Math.cos(t / 14 * TAU))) * 2) / 2; s.c = 4; },
    read(s) { const cy = Math.round(s.n * 10), m = cy * s.c / 60; return [[L('필요한 사이클 (1 Å씩)', 'Cycles (1 Å each)'), cy + L('회', '')], [L('한 장씩 처리할 때', 'Single-wafer time'), m.toFixed(1) + L('분', ' min')]]; },
    say: (s) => (s.n * 10 * s.c / 60 > 5 ? L('두꺼운 막은 시간이 오래 걸린다. 배치 장비, 공간 분할 방식, CVD를 검토한다.', 'Thick films take long: consider batch or spatial tools, or CVD.') : L('수 nm의 얇은 막은 사이클 수로 두께를 정밀하게 맞출 수 있다.', 'For films of a few nanometers, counting cycles sets thickness precisely.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, yb = H - 30, H0 = yb - 40, th = s.n / 30 * H0, n = Math.max(2, Math.round(s.n * 2));
      rect(g, x0, yb, w, 12, P.n, 0.6); for (let i = 0; i < n; i++) rect(g, x0, yb - th * (i + 1) / n, w, th / n - 0.6, i % 2 ? P.ac : P.n, 0.75);
      const p = (t % 2) / 2, k = Math.floor(p * 4), lb = [L('① 전구체', '① Precursor'), L('② 퍼지', '② Purge'), L('③ 반응물', '③ Reactant'), L('④ 퍼지', '④ Purge')];
      lb.forEach((n_, i) => tx(g, n_, x0 + (i + 0.5) / 4 * w, 18, { c: i === k ? (i === 0 ? P.p : i === 2 ? P.ok : P.ink) : P.sub, s: narrow(W) ? 11 : 12, w: 800, a: 'center' }));
      if (k === 0 || k === 2) for (let i = 0; i < 24; i++) disc(g, x0 + 8 + hsh(i + k * 40) * (w - 16), Math.max(28, yb - th - 6 - hsh(i + 7) * 16 * (1 - (p * 4 % 1))), 3, k ? P.ok : P.p, 0.9);
      tx(g, s.n + ' nm', x0 + w - 4, yb - th - 5, { c: P.ink, s: 12, w: 800, a: 'right', bg: P.bg }); tx(g, L('웨이퍼', 'Wafer'), x0 + 4, H - 5, { c: P.sub, s: 11, w: 800 });
    }
  };

  // ========== 단차 피복성: 2차원 홈의 분자 흐름 모형 ==========
  // 홈 표면을 조각내고, 하늘에서 바로 오는 양 + 다른 조각에서 되튀어 오는 양(1-s)을 반복 계산한다.
  const cache = new Map();
  function trench(ar, st) {
    const id = ar + '_' + st; let r = cache.get(id); if (r) return r;
    const NW = 30, NB = 8, seg = [];
    for (let i = 0; i < NW; i++) seg.push([0, -i * ar / NW, 0, -(i + 1) * ar / NW]);            // 왼쪽 벽 (위→아래)
    for (let i = 0; i < NB; i++) seg.push([i / NB, -ar, (i + 1) / NB, -ar]);                    // 바닥
    for (let i = NW - 1; i >= 0; i--) seg.push([1, -(i + 1) * ar / NW, 1, -i * ar / NW]);       // 오른쪽 벽 (아래→위)
    const n = seg.length, d = (a, b, c, e) => Math.hypot(c - a, e - b), F = [], sky = [];
    seg.forEach((p, i) => {
      const len = d(p[0], p[1], p[2], p[3]), row = new Float64Array(n);
      seg.forEach((q, j) => { if (i === j) return; const same = (p[0] === p[2] && q[0] === q[2] && p[0] === q[0]) || (p[1] === p[3] && q[1] === q[3]); if (same) return;
        row[j] = Math.abs(d(p[0], p[1], q[2], q[3]) + d(p[2], p[3], q[0], q[1]) - d(p[0], p[1], q[0], q[1]) - d(p[2], p[3], q[2], q[3])) / (2 * len); });
      F.push(row); let sum = 0; for (let j = 0; j < n; j++) sum += row[j]; sky.push(Math.max(0, 1 - sum));
    });
    let G = sky.slice();
    for (let it = 0; it < 4000; it++) { let diff = 0; for (let i = 0; i < n; i++) { let v = sky[i]; const row = F[i]; for (let j = 0; j < n; j++) v += (1 - st) * row[j] * G[j]; diff = Math.max(diff, Math.abs(v - G[i])); G[i] = v; } if (diff < 2e-4) break; }
    const wall = G.slice(0, NW), bottom = G[NW + NB / 2 - 1];
    r = { wall, bottom, min: Math.min.apply(0, G), top: 1 }; cache.set(id, r); return r;
  }
  const STK = (x) => Math.pow(10, x), fmtS = (x) => { const v = STK(x); return v >= 0.1 ? v.toFixed(2) : v >= 0.01 ? v.toFixed(3) : v.toFixed(4); };
  REG['sc-flux'] = {
    title: () => L('덜 붙을수록 안까지 덮는다', 'Lower sticking covers deeper'), h: () => 280, st: { x: 0, a: 5 },
    ctl: [{ k: 'x', n: () => L('한 번 닿을 때 붙는 확률', 'Sticking probability per hit'), min: -3, max: 0, step: 0.25, f: (s) => fmtS(s.x) }, { k: 'a', n: () => L('홈의 종횡비', 'Aspect ratio'), min: 1, max: 10, step: 1, f: (s) => s.a + ' : 1' }],
    auto(s, t) { const K = [0, -0.5, -1, -1.5, -2, -2.5]; s.x = K[Math.floor(t / 2.2) % K.length]; s.a = 5; },
    read(s) { const r = trench(s.a, STK(s.x)); return [[L('바닥 / 윗면', 'Bottom / top'), pc(r.bottom)], [L('가장 얇은 곳 / 윗면', 'Thinnest / top'), pc(r.min)]]; },
    say: (s) => (s.x > -0.6 ? L('닿자마자 붙으면 입구 쪽에만 두껍게 쌓인다.', 'Sticking on first contact piles film near the mouth.') : s.x > -1.8 ? L('붙지 못하고 튕긴 입자가 벽을 오가며 안쪽까지 간다.', 'Particles that bounce off travel wall to wall and reach deeper.') : L('거의 붙지 않고 여러 번 튕기면 바닥까지 비슷한 두께로 쌓인다.', 'Bouncing many times before sticking, they coat almost evenly to the bottom.')),
    draw(g, W, H, s, t, P) {
      const r = trench(s.a, STK(s.x)), yt = 58, yb = H - 20, h = yb - yt, dw = clamp(h / s.a, 28, Math.min(96, W * 0.24)), cx = W * 0.3, xl = cx - dw / 2, xr = cx + dw / 2, T = Math.min(dw * 0.4, 20);
      area(g, [[14, yt], [xl, yt], [xl, yb], [xr, yb], [xr, yt], [cx * 2 - 14, yt], [cx * 2 - 14, H - 4], [14, H - 4]], P.n, 0.25);
      const NW = r.wall.length;
      [[xl, 1], [xr, -1]].forEach(([x, d]) => { const pts = [[x, yt - T]]; for (let i = 0; i < NW; i++) pts.push([x + d * T * r.wall[i], yt + (i + 0.5) / NW * h]); pts.push([x + d * T * r.wall[NW - 1], yb]); pts.push([x, yb]); area(g, pts, P.ac); });
      rect(g, 14, yt - T, xl - 14, T, P.ac); rect(g, xr, yt - T, cx * 2 - 14 - xr, T, P.ac); rect(g, xl, yb - T * r.bottom, dw, T * r.bottom, P.ac);
      for (let i = 0; i < 9; i++) { const u = (t * 0.25 + hsh(i)) % 1, depth = s.x > -0.6 ? 0.25 : s.x > -1.8 ? 0.65 : 1, y = yt - 30 + u * (30 + h * depth * mix(0.4, 1, hsh(i + 3))), tri = Math.abs(((u * (2 + depth * 5) + hsh(i + 9)) % 2) - 1); disc(g, xl + T + 2 + tri * Math.max(1, dw - 2 * T - 4), Math.min(y, yb - T), 2.8, P.p); }
      const gx = cx * 2 + 16, gw = W - gx - 12, pts = [];
      for (let i = 0; i < NW; i++) pts.push([gx + r.wall[i] * gw, yt + (i + 0.5) / NW * h]);
      ln(g, [[gx, yt], [gx, yb]], P.line, 1.2); ln(g, [[gx + gw, yt], [gx + gw, yb]], P.line, 1, [3, 4]); area(g, [[gx, yt]].concat(pts, [[gx, yb]]), P.ac, 0.16); ln(g, pts, P.ac, 2.2);
      tx(g, L('옆벽 두께', 'Wall thickness'), gx, 18, { c: P.ink, s: 11.5, w: 800 }); tx(g, '0', gx, yt - 6, { c: P.sub, s: 10.5 }); tx(g, '100%', gx + gw, yt - 6, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 단차 피복성: 막히며 생기는 빈틈 ==========
  const voidOf = (s) => { const r = trench(4, STK(s.x)), m = r.wall[0], k = r.wall.map((v) => Math.max(0, 1 - v / m)); let a = 0; k.forEach((v) => { a += v; }); return { r, m, frac: a / k.length }; };
  REG['sc-void'] = {
    title: () => L('입구가 먼저 닫히면 속이 빈다', 'If the mouth closes first, a void remains'), h: () => 280, st: { x: 0, u: 1 },
    ctl: [{ k: 'x', n: () => L('붙는 확률', 'Sticking probability'), min: -3, max: 0, step: 0.25, f: (s) => fmtS(s.x) }, { k: 'u', n: () => L('증착 진행', 'Deposition'), min: 0, max: 1, step: 0.01, f: (s) => pc(s.u) }],
    auto(s, t) { s.x = pick([0, -1, -2.5], t, 6); s.u = saw(t % 6, 6, 2); },
    read(s) { const v = voidOf(s); return [[L('닫힐 때 남는 빈틈 (모형)', 'Void at closure (model)'), L('홈의 ', '') + pc(v.frac) + L('', ' of the trench')], [L('모양', 'Shape'), v.frac > 0.25 ? L('큰 보이드', 'Large void') : v.frac > 0.05 ? L('길쭉한 틈', 'Narrow slit') : L('가운데 이음선', 'Center seam')]]; },
    say: (s) => (voidOf(s).frac > 0.25 ? L('입구 쪽이 빨리 두꺼워져 안쪽이 덜 찬 채 닫힌다.', 'The mouth thickens quickly and closes over an unfilled interior.') : voidOf(s).frac > 0.05 ? L('빈틈이 가늘어졌지만 아직 남는다.', 'The gap is slimmer but still there.') : L('벽이 아래까지 고르게 자라 가운데에서 만난다. 만난 면이 이음선(seam)으로 남는다.', 'Walls grow evenly and meet in the middle, leaving only a seam.')),
    draw(g, W, H, s, t, P) {
      const v = voidOf(s), yt = 56, yb = H - 18, h = yb - yt, dw = Math.min(h / 4, W * 0.3), cx = W / 2, xl = cx - dw / 2, xr = cx + dw / 2, u = s.u, NW = v.r.wall.length;
      area(g, [[14, yt], [xl, yt], [xl, yb], [xr, yb], [xr, yt], [W - 14, yt], [W - 14, H - 4], [14, H - 4]], P.n, 0.25);
      const T = dw / 2;
      [[xl, 1], [xr, -1]].forEach(([x, d]) => { const pts = [[x, yt - T * 0.7 * u]]; for (let i = 0; i < NW; i++) pts.push([x + d * Math.min(dw / 2, dw / 2 * u * v.r.wall[i] / v.m), yt + (i + 0.5) / NW * h]); pts.push([x + d * Math.min(dw / 2, dw / 2 * u * v.r.wall[NW - 1] / v.m), yb]); pts.push([x, yb]); area(g, pts, P.ac); });
      rect(g, 14, yt - T * 0.7 * u, xl - 14, T * 0.7 * u, P.ac); rect(g, xr, yt - T * 0.7 * u, W - 14 - xr, T * 0.7 * u, P.ac);
      rect(g, xl, yb - dw / 2 * u * v.r.bottom / v.m, dw, dw / 2 * u * v.r.bottom / v.m, P.ac);
      if (u >= 1) ln(g, [[cx, yt - T * 0.7], [cx, yt + 2]], P.ink, 1.2);
      for (let i = 0; i < 10; i++) { const q = (t * 0.5 + hsh(i)) % 1; disc(g, cx + (hsh(i + 2) - 0.5) * dw * 2.4, mix(18, yt - T * 0.7 * u - 5, q), 2.8, P.p, u < 1 ? 1 : 0.4); }
      tx(g, L('종횡비 4 : 1', 'Aspect ratio 4 : 1'), 14, 18, { c: P.sub, s: 11.5, w: 800 });
    }
  };
})();
