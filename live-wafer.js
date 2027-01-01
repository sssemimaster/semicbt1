// 움직이는 그림: 실리콘 잉곳 · 초크랄스키 · CMP · 웨이퍼 세정 · 에피택시 (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, TAU } = LIVE.kit, REG = LIVE.REG;
  const box = (g, x, y, w, h, c, al, r) => { rr(g, x, y, w, h, r == null ? 6 : r); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const edge = (g, x, y, w, h, c, lw, r) => { rr(g, x, y, w, h, r == null ? 6 : r); g.strokeStyle = c; g.lineWidth = lw || 1.5; g.stroke(); };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const ring = (g, x, y, r, c, lw, dash) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = lw || 1.4; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const cyc = (K, t, sec) => { const q = (Math.max(0, t) / sec) % (K.length - 1), i = Math.floor(q); return mix(K[i], K[i + 1], ease((q - i) * 1.15)); };
  const pick = (K, t, sec) => K[Math.floor(Math.max(0, t) / sec) % K.length];
  const won = (n) => Math.round(n).toLocaleString('en-US');
  const narrow = (W) => W < 520;

  // ========== 잉곳 1. 정제 단계와 순도 ==========
  const ROUTE = [
    { n: () => L('규석', 'Quartz'), p: () => L('SiO₂ 광석', 'SiO₂ ore'), bad: 0.24 },
    { n: () => L('금속급', 'Metallurgical'), p: () => '98~99%', bad: 0.1 },
    { n: () => L('증류한 기체', 'Distilled gas'), p: () => 'SiHCl₃', bad: 0.025 },
    { n: () => L('폴리실리콘', 'Polysilicon'), p: () => L('9N 이상', '9N or better'), bad: 0 },
    { n: () => L('단결정', 'Single crystal'), p: () => L('배열 정렬', 'One lattice'), bad: 0 }
  ];
  REG['ing-route'] = {
    title: () => L('모래에서 단결정까지', 'From sand to single crystal'), h: (w) => (narrow(w) ? 268 : 286), st: { s: 0 },
    ctl: [{ k: 's', n: () => L('단계', 'Stage'), min: 0, max: 4, step: 1, f: (s) => ROUTE[s.s].n() }],
    auto(s, t) { s.s = Math.floor(t / 2.6) % 5; },
    read(s) { const r = ROUTE[s.s]; return [[L('상태', 'Form'), [L('고체 광석', 'Solid ore'), L('고체 덩어리', 'Solid lumps'), L('액체·기체', 'Liquid, gas'), L('다결정 막대', 'Polycrystal rod'), L('원기둥 결정', 'Cylinder crystal')][s.s]], [L('순도', 'Purity'), r.p()], [L('방법', 'Method'), [L('채광·선별', 'Mining'), L('탄소로 환원', 'Carbon reduction'), L('염화수소와 반응 후 증류', 'HCl, then distillation'), L('지멘스법', 'Siemens process'), L('녹여서 다시 키움', 'Melt and regrow')][s.s]]]; },
    say: (s) => [L('석영 광석은 실리콘이 산소와 결합한 상태이고 불순물도 섞여 있다.', 'Quartz is silicon bonded to oxygen, with impurities mixed in.'), L('전기로에서 탄소와 함께 가열해 산소를 떼어 낸다. 아직 불순물이 1~2% 남는다.', 'Heating with carbon in an arc furnace strips the oxygen. One or two percent of impurities remain.'), L('기체가 되는 화합물로 바꾸면 끓는점 차이를 이용해 불순물을 걸러 낼 수 있다.', 'As a volatile compound, impurities can be separated by their boiling points.'), L('뜨겁게 달군 실리콘 막대 위에 기체를 분해해 쌓는다. 순도는 높지만 결정 방향이 제각각이다.', 'The gas is decomposed onto hot silicon rods. Very pure, but the grains point every way.'), L('녹였다가 씨앗 결정을 따라 굳히면 전체가 한 방향의 결정이 된다.', 'Melted and frozen onto a seed, the whole piece takes one orientation.')][s.s],
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), n = 5, bw = (W - 16) / n;
      ROUTE.forEach((r, i) => { const x = 8 + bw * i; box(g, x + 3, 8, bw - 6, 30, i === s.s ? P.ac : P.soft, 1, 8); tx(g, r.n(), x + bw / 2, 27, { c: i === s.s ? P.bg : P.sub, s: nr ? 9.5 : 12, w: 800, a: 'center' }); });
      const cols = nr ? 12 : 22, rows = 7, gap = Math.min((W - 40) / cols, 26), x0 = (W - gap * (cols - 1)) / 2, y0 = 66, total = cols * rows, st = ROUTE[s.s];
      for (let i = 0; i < total; i++) {
        const c = i % cols, r = Math.floor(i / cols), poly = s.s === 3, grain = Math.floor((c + Math.floor(hsh(r) * 3)) / 4) + Math.floor(r / 3) * 7;
        let x = x0 + gap * c, y = y0 + gap * r;
        if (poly) { x += (hsh(grain + 3) - 0.5) * 9 + (r % 3) * (hsh(grain) - 0.5) * 5; y += (hsh(grain + 8) - 0.5) * 9 + (c % 4) * (hsh(grain + 5) - 0.5) * 4; }
        else if (s.s < 3) { x += Math.sin(t * 1.7 + i) * (s.s === 2 ? 3.4 : 1.2); y += Math.cos(t * 1.4 + i * 2) * (s.s === 2 ? 3.4 : 1.2); }
        const bad = hsh(i * 7 + 1) < st.bad, oxy = s.s === 0 && i % 2 === 1;
        disc(g, x, y, bad ? 5.4 : oxy ? 3.4 : 5, bad ? P.p : oxy ? P.sub : P.n, bad ? 1 : oxy ? 0.5 : 0.8);
      }
      tx(g, L('파랑: 실리콘 · 빨강: 불순물(과장)' + (s.s === 0 ? ' · 회색: 산소' : ''), 'Blue: Si · red: impurity (exaggerated)' + (s.s === 0 ? ' · gray: O' : '')), W - 8, H - 8, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 잉곳 2. 편석 ==========
  const KSEG = { B: 0.8, P: 0.35, As: 0.3, Sb: 0.023 }, conc = (k, f) => k * (1 - f) ** (k - 1);
  const usable = (s) => { const k = KSEG[s.d], top = (1 + s.tol / 100) * k; let f = 0; while (f < 0.99 && conc(k, f) <= top) f += 0.005; return Math.min(f, 0.99); };
  REG['ing-seg'] = {
    title: () => L('아래로 갈수록 진해지는 도펀트', 'Dopant grows richer down the ingot'), h: (w) => (narrow(w) ? 250 : 286), st: { d: 'B', f: 0, tol: 30 },
    ctl: [{ k: 'd', seg: [['B', () => L('붕소', 'Boron')], ['P', () => L('인', 'Phosphorus')], ['As', () => L('비소', 'Arsenic')], ['Sb', () => L('안티모니', 'Antimony')]] }, { k: 'f', n: () => L('굳은 비율', 'Fraction frozen'), min: 0, max: 0.9, step: 0.01, f: (s) => (s.f * 100).toFixed(0) + '%' }, { k: 'tol', n: () => L('허용 농도 증가', 'Allowed rise'), min: 10, max: 100, step: 5, f: (s) => '+' + s.tol.toFixed(0) + '%' }],
    auto(s, t) { s.d = pick(['B', 'P', 'Sb', 'P'], t, 7); s.f = clamp((t % 7) / 5.5, 0, 1) * 0.9; },
    read(s) { const k = KSEG[s.d], r = conc(k, s.f) / k; return [[L('편석 계수 k', 'Segregation k'), String(k)], [L('지금 위치의 농도', 'Concentration here'), L('윗끝의 ', '') + r.toFixed(2) + L('배', '× the top')], [L('비저항(근사)', 'Resistivity (approx.)'), L('윗끝의 ', '') + (1 / r).toFixed(2) + L('배', '× the top')], [L('규격에 드는 길이', 'Length in spec'), (usable(s) * 100).toFixed(0) + '%']]; },
    say: (s) => (KSEG[s.d] > 0.6 ? L('k가 1에 가까우면 고체와 액체의 농도가 비슷해 잉곳 전체가 고른 편이다.', 'With k near 1 the solid takes almost what the melt holds, so the ingot is fairly uniform.') : KSEG[s.d] > 0.1 ? L('결정이 받아들이지 않은 도펀트가 남은 용융액에 쌓여, 나중에 굳는 아래쪽이 진해진다.', 'Dopant rejected by the crystal piles up in the remaining melt, so the later-frozen end is richer.') : L('k가 아주 작으면 윗끝과 아랫부분의 농도가 몇 배씩 달라져 규격에 드는 길이가 짧다.', 'With a very small k the ends differ several-fold and little of the ingot meets the spec.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), k = KSEG[s.d], iw = nr ? 54 : 84, ix = nr ? 10 : 30, y0 = 20, y1 = H - 34, x0 = ix + iw + (nr ? 38 : 70), x1 = W - (nr ? 10 : 30), ok = usable(s), maxR = 5, X = (r) => mix(x0, x1, clamp((r - 0.5) / (maxR - 0.5), 0, 1)), Y = (f) => mix(y0, y1, f);
      for (let i = 0; i < 60; i++) { const f = i / 60 * s.f; g.fillStyle = P.n; g.globalAlpha = clamp(0.16 + 0.2 * (conc(k, f) / k), 0, 0.95); g.fillRect(ix, Y(f), iw, Math.max(0, s.f * (y1 - y0) / 60) + 0.6); g.globalAlpha = 1; }
      edge(g, ix, y0, iw, y1 - y0, P.line, 1.4, 8); ln(g, [[ix - 4, Y(s.f)], [ix + iw + 4, Y(s.f)]], P.e, 2.4); box(g, ix, Y(s.f), iw, y1 - Y(s.f), P.e, 0.12, 0);
      tx(g, L('굳은 결정', 'Crystal'), ix + iw / 2, 12, { c: P.sub, s: 11, a: 'center' }); tx(g, L('남은 용융액', 'Melt left'), ix + iw / 2, y1 + 16, { c: P.e, s: 11, w: 800, a: 'center' });
      box(g, x0, y0, x1 - x0, Y(ok) - y0, P.ok, 0.1, 0); ln(g, [[x0, y0], [x0, y1]], P.line, 1.4);
      [1, 2, 3, 4, 5].forEach((r) => { ln(g, [[X(r), y0], [X(r), y1]], P.line, 0.8, [3, 4]); tx(g, r + L('배', '×'), X(r), y1 + 16, { c: P.sub, s: 10.5, a: 'center' }); });
      Object.keys(KSEG).forEach((d) => { const kk = KSEG[d], p = []; for (let f = 0; f <= 0.97; f += 0.01) { const r = conc(kk, f) / kk; if (r > maxR) break; p.push([X(r), Y(f)]); } ln(g, p, d === s.d ? P.ac : P.line, d === s.d ? 2.8 : 1.2); });
      const r = conc(k, s.f) / k; if (r <= maxR) disc(g, X(r), Y(s.f), 5.5, P.e);
      ln(g, [[X(1 + s.tol / 100), y0], [X(1 + s.tol / 100), y1]], P.p, 1.6, [5, 4]); tx(g, L('규격 상한', 'Spec limit'), X(1 + s.tol / 100) + 5, y1 - 6, { c: P.p, s: 10.5, w: 800 });
      tx(g, L('윗끝 대비 농도 →', 'Concentration vs top →'), x1, 12, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 잉곳 3. 자르고 다듬기 ==========
  const SL = [
    { n: () => L('자르기', 'Slicing'), um: 895, rough: 9, dmg: 16 },
    { n: () => L('가장자리 둥글리기', 'Edge rounding'), um: 895, rough: 9, dmg: 16 },
    { n: () => L('래핑·연삭', 'Lapping, grinding'), um: 850, rough: 3, dmg: 8 },
    { n: () => L('식각', 'Etching'), um: 815, rough: 2, dmg: 0 },
    { n: () => L('연마', 'Polishing'), um: 775, rough: 0, dmg: 0 }
  ];
  REG['ing-slice'] = {
    title: () => L('잘라 낸 원판이 웨이퍼가 되기까지', 'From sawn disc to wafer'), h: (w) => (narrow(w) ? 236 : 260), st: { s: 0 },
    ctl: [{ k: 's', n: () => L('단계', 'Step'), min: 0, max: 4, step: 1, f: (s) => SL[s.s].n() }],
    auto(s, t) { s.s = Math.floor(t / 3) % 5; },
    read(s) { const a = SL[s.s]; return [[L('단계', 'Step'), a.n()], [L('두께(300 mm 예)', 'Thickness (300 mm e.g.)'), '≈ ' + a.um + ' µm'], [L('표면', 'Surface'), [L('톱자국', 'Saw marks'), L('톱자국', 'Saw marks'), L('평평, 손상층', 'Flat, damaged'), L('손상층 제거', 'Damage removed'), L('거울면', 'Mirror')][s.s]]]; },
    say: (s) => [L('가는 강선 여러 가닥이 잉곳을 한 번에 수백 장으로 자른다. 표면에 물결 자국과 손상층이 남는다.', 'A web of fine wire cuts the ingot into hundreds of discs at once, leaving waves and a damaged layer.'), L('모서리가 날카로우면 잘 깨지고 조각이 생긴다. 가장자리를 둥글게 간다.', 'A sharp rim chips and sheds particles, so the edge is ground round.'), L('양면을 갈아 두께를 맞추고 물결을 없앤다.', 'Both faces are ground to even out thickness and remove waviness.'), L('갈면서 생긴 결정 손상층을 화학 용액으로 녹여 낸다.', 'A chemical etch dissolves the layer of crystal damage left by grinding.'), L('마지막으로 연마해 원자 수준으로 매끈한 거울면을 만든다.', 'A final polish gives a mirror surface smooth to the atomic scale.')][s.s],
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), a = SL[s.s], x0 = nr ? 20 : 90, x1 = W - (nr ? 20 : 90), th = a.um / 895 * (nr ? 84 : 100), ym = 96, top = ym - th / 2, bot = ym + th / 2, round = s.s >= 1, n = 90;
      const rough = (x, side) => (Math.sin(x * 0.19 + side) * 0.6 + (hsh(Math.floor(x / 7) + side * 31) - 0.5)) * a.rough;
      const pts = []; for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n), e = round ? Math.min(1, Math.min(x - x0, x1 - x) / 26) : 1; pts.push([x, top + rough(x, 0) + (1 - Math.sqrt(1 - (1 - e) ** 2)) * th * 0.38]); }
      for (let i = n; i >= 0; i--) { const x = mix(x0, x1, i / n), e = round ? Math.min(1, Math.min(x - x0, x1 - x) / 26) : 1; pts.push([x, bot + rough(x, 2) - (1 - Math.sqrt(1 - (1 - e) ** 2)) * th * 0.38]); }
      area(g, pts, P.n, 0.22); ln(g, pts.concat([pts[0]]), P.n, 1.8);
      if (a.dmg) [[top, 1], [bot, -1]].forEach(([y, d]) => { for (let i = 0; i < (nr ? 40 : 80); i++) { const x = mix(x0 + 22, x1 - 22, hsh(i + d * 7)), len = a.dmg * (0.4 + hsh(i + 5) * 0.6); ln(g, [[x, y + d * 3], [x + (hsh(i + 2) - 0.5) * 6, y + d * (3 + len)]], P.p, 1.3); } });
      if (s.s === 0) for (let i = 0; i < 4; i++) { const x = mix(x0, x1, (i + 0.5) / 4); ln(g, [[x, 14], [x, 178]], P.sub, 1.2, [2, 3]); disc(g, x, 14 + ((t * 60 + i * 30) % 160), 3, P.e); }
      if (s.s === 2 || s.s === 4) { [top - 14, bot + 4].forEach((y, i) => { box(g, x0, y, x1 - x0, 10, P.e, 0.35, 3); for (let k = 0; k < 14; k++) { const u = (t * 0.25 * (i ? -1 : 1) + k / 14 + 10) % 1; ln(g, [[mix(x0, x1 - 8, u), y + 2], [mix(x0, x1 - 8, u) + 8, y + 8]], P.e, 1.4); } }); }
      if (s.s === 3) for (let i = 0; i < 24; i++) { const u = (t * 0.4 + hsh(i)) % 1; disc(g, mix(x0, x1, hsh(i + 40)), i % 2 ? top - 4 - u * 34 : bot + 4 + u * 34, 2.6, P.ok, 1 - u); }
      const yb = H - 40, bx = x0, bw = x1 - x0; tx(g, L('두께', 'Thickness'), bx, yb - 8, { c: P.sub, s: 11 }); box(g, bx, yb, bw, 12, P.soft, 1, 6); box(g, bx, yb, bw * a.um / 895, 12, P.ac, 0.85, 6); tx(g, a.um + ' µm', bx + bw * a.um / 895, yb + 27, { c: P.ac, s: 11.5, w: 800, a: 'right' });
      if (a.dmg) tx(g, L('빨강: 결정 손상', 'Red: crystal damage'), x1, yb - 8, { c: P.p, s: 11, a: 'right' });
    }
  };

  // ========== 잉곳 4. 웨이퍼 한 장의 다이 수 ==========
  function dies(s) {
    const D = +s.w, R = D / 2 - 3, side = Math.sqrt(s.a), out = []; let full = 0, part = 0;
    const m = Math.ceil(D / 2 / side);
    for (let i = -m; i < m; i++) for (let j = -m; j < m; j++) {
      const x = i * side, y = j * side, c = [[x, y], [x + side, y], [x, y + side], [x + side, y + side]].map(([a, b]) => Math.hypot(a, b) <= R), n = c.filter(Boolean).length;
      if (n === 4) { full++; out.push([x, y, 1]); } else if (n > 0) { part++; out.push([x, y, 0]); }
    }
    return { full, part, side, out };
  }
  REG['ing-die'] = {
    title: () => L('웨이퍼가 커지면 늘어나는 다이', 'Bigger wafer, more dies'), h: (w) => (narrow(w) ? 300 : 340), st: { w: '300', a: 100 },
    ctl: [{ k: 'w', seg: [['150', () => '150 mm'], ['200', () => '200 mm'], ['300', () => '300 mm']] }, { k: 'a', n: () => L('다이 면적', 'Die area'), min: 25, max: 800, step: 5, f: (s) => s.a.toFixed(0) + ' mm²' }],
    auto(s, t) { s.w = pick(['150', '200', '300', '300'], t, 3.2); s.a = (t % 25.6) < 12.8 ? 100 : Math.round(cyc([100, 600, 100], t, 6.4) / 5) * 5; },
    read(s) { const d = dies(s), use = d.full * s.a / (Math.PI * (+s.w / 2) ** 2); return [[L('온전한 다이', 'Whole dies'), won(d.full)], [L('잘린 다이', 'Partial dies'), won(d.part)], [L('면적 활용률', 'Area used'), (use * 100).toFixed(0) + '%']]; },
    say: (s) => (s.a > 300 ? L('다이가 크면 원의 가장자리에서 버리는 면적이 늘고, 결함 하나에 잃는 면적도 크다.', 'Large dies waste more at the round edge, and each defect costs more area.') : L('지름이 커지면 가장자리에서 잘려 나가는 비율이 줄어 한 장에서 얻는 다이가 면적 비율보다 더 늘어난다.', 'A larger diameter loses proportionally less at the rim, so die count grows even faster than area.')),
    draw(g, W, H, s, t, P) {
      const d = dies(s), Rm = (H - 34) / 2, cx = W / 2, cy = Rm + 10, k = Rm / 150, D = +s.w, px = (v) => v * k;
      disc(g, cx, cy, px(D / 2), P.soft); ring(g, cx, cy, px(D / 2), P.sub, 1.6); ring(g, cx, cy, px(D / 2 - 3), P.line, 1, [3, 3]);
      g.save(); g.beginPath(); g.arc(cx, cy, px(D / 2), 0, TAU); g.clip(); d.out.forEach(([x, y, f]) => { const w = px(d.side) - 1; g.globalAlpha = f ? 0.8 : 0.28; g.fillStyle = f ? P.ac : P.p; g.fillRect(cx + px(x) + 0.5, cy + px(y) + 0.5, Math.max(1, w), Math.max(1, w)); g.globalAlpha = 1; }); g.restore();
      const flat = s.w === '150';   // 150 mm는 직선(플랫), 그 위는 홈(노치)으로 방향을 표시한다
      if (flat) { area(g, [[cx - px(28.8), cy + px(69.3)], [cx + px(28.8), cy + px(69.3)], [cx + px(28.8), cy + px(77)], [cx - px(28.8), cy + px(77)]], P.bg); ln(g, [[cx - px(28.8), cy + px(69.3)], [cx + px(28.8), cy + px(69.3)]], P.sub, 1.8); }
      else { disc(g, cx, cy + px(D / 2), 4, P.bg); ring(g, cx, cy + px(D / 2), 4, P.sub, 1.4); }
      tx(g, flat ? L('아래 직선: 플랫(결정 방향 표시)', 'Bottom edge: flat (orientation)') : L('아래 홈: 노치(결정 방향 표시)', 'Bottom mark: notch (orientation)'), W - 8, H - 6, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 초크랄스키 1. 끌어올리는 순서 ==========
  const CZP = [() => L('녹이기', 'Melting'), () => L('씨앗 담그기', 'Dipping the seed'), () => L('넥', 'Neck'), () => L('크라운', 'Crown'), () => L('바디', 'Body'), () => L('테일', 'Tail')];
  const czPhase = (u) => (u < 0.08 ? 0 : u < 0.16 ? 1 : u < 0.28 ? 2 : u < 0.4 ? 3 : u < 0.86 ? 4 : 5);
  const czR = (l, len) => (l < 26 ? 4 : l < 56 ? mix(4, 34, ease((l - 26) / 30)) : l < len - 34 ? 34 : mix(34, 3, clamp((l - (len - 34)) / 34, 0, 1)));
  REG['cz-pull'] = {
    title: () => L('씨앗에서 잉곳까지', 'From seed to ingot'), h: (w) => (narrow(w) ? 330 : 356), st: { u: 0 },
    ctl: [{ k: 'u', n: () => L('진행', 'Progress'), min: 0, max: 1, step: 0.005, f: (s) => CZP[czPhase(s.u)]() }],
    auto(s, t) { s.u = clamp((t % 16) / 14.5, 0, 1); },
    read(s) { const p = czPhase(s.u); return [[L('구간', 'Stage'), CZP[p]()], [L('끌어올림', 'Pulling'), [L('정지', 'None'), L('정지', 'None'), L('빠르게', 'Fast'), L('느리게', 'Slow'), L('일정하게', 'Steady'), L('서서히 빠르게', 'Gradually faster')][p]], [L('지름', 'Diameter'), ['–', '–', L('수 mm', 'A few mm'), L('넓어짐', 'Widening'), L('목표 지름', 'Target'), L('줄어듦', 'Tapering')][p]]]; },
    say: (s) => [L('석영 도가니의 폴리실리콘을 히터로 녹여 녹는점(약 1414 ℃) 바로 위에 둔다.', 'Heaters melt polysilicon in a quartz crucible and hold it just above the melting point, about 1414 ℃.'), L('정해진 방향으로 자른 작은 단결정 씨앗을 용융액 표면에 댄다.', 'A small seed crystal cut along a chosen direction touches the melt surface.'), L('가늘고 길게 끌어올려, 담글 때의 열충격으로 생긴 전위를 옆면으로 빠져나가게 한다.', 'A thin neck is drawn so that dislocations from the thermal shock run out to the side surface.'), L('속도와 온도를 낮춰 지름을 목표까지 넓힌다.', 'Speed and temperature are lowered to widen the crystal to the target diameter.'), L('지름을 일정하게 지키며 길게 키운다. 웨이퍼가 되는 부분이다.', 'The diameter is held while the crystal grows long. This part becomes wafers.'), L('지름을 서서히 줄여 떼어 낸다. 갑자기 떼면 열충격으로 전위가 바디까지 올라온다.', 'The tip is tapered off. A sudden break would send dislocations back up into the body.')][czPhase(s.u)],
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), cx = W / 2, cw = nr ? 190 : 260, top = 214, bot = H - 22, len = 190, grow = clamp((s.u - 0.16) / 0.82, 0, 1) * len, p = czPhase(s.u);
      const meltTop = top + 14 + grow * 0.24, lift = p === 0 ? 1 - clamp(s.u / 0.08, 0, 1) : 0;
      box(g, cx - cw / 2 - 30, top - 6, 16, bot - top, P.e, 0.35 + 0.15 * Math.sin(t * 3), 5); box(g, cx + cw / 2 + 14, top - 6, 16, bot - top, P.e, 0.35 + 0.15 * Math.sin(t * 3 + 1), 5);
      ln(g, [[cx - cw / 2, top - 14], [cx - cw / 2, bot - 14], [cx - cw / 2 + 24, bot], [cx + cw / 2 - 24, bot], [cx + cw / 2, bot - 14], [cx + cw / 2, top - 14]], P.sub, 5);
      area(g, [[cx - cw / 2 + 3, meltTop], [cx + cw / 2 - 3, meltTop], [cx + cw / 2 - 3, bot - 16], [cx + cw / 2 - 25, bot - 3], [cx - cw / 2 + 25, bot - 3], [cx - cw / 2 + 3, bot - 16]], P.e, 0.3);
      if (p === 0) for (let i = 0; i < 26; i++) { const x = cx - cw / 2 + 12 + hsh(i) * (cw - 24), y = mix(meltTop + 2, bot - 12, hsh(i + 7)); box(g, x - 6, y - 5, 12 * lift, 10 * lift, P.n, 0.7, 2); }
      const yb = meltTop - (p === 1 ? 0 : p === 0 ? 40 * lift + 12 : 0), yTop = yb - grow;
      ln(g, [[cx, 6], [cx, yTop - 16]], P.sub, 2); box(g, cx - 5, yTop - 18, 10, 18, P.ac, 1, 2);
      if (grow > 0) { const R = [], Lf = []; for (let l = 0; l <= grow; l += 2) { const r = czR(l, len); R.push([cx + r, yTop + l]); Lf.push([cx - r, yTop + l]); } const pts = R.concat(Lf.reverse()); area(g, pts, P.n, 0.55); ln(g, pts.concat([pts[0]]), P.n, 1.6);
        const r = czR(grow, len); for (let k = 0; k < 3; k++) { const a = t * 2.4 + k * TAU / 3; if (Math.sin(a) > 0 && r > 6) disc(g, cx + Math.cos(a) * (r - 3), yb - 7, 2.4, P.bg); } ln(g, [[cx - r - 5, yb], [cx + r + 5, yb]], P.e, 3); }
      for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, u = (t * 0.22 + i / 12) % 1, a = u * TAU, x = cx + side * (cw * 0.24 + Math.cos(a) * cw * 0.16), y = (meltTop + bot) / 2 + Math.sin(a) * side * (bot - meltTop) * 0.26; if (p > 0) disc(g, x, y, 2.2, P.e, 0.7); }
      const lab = (str, y, c) => tx(g, str, nr ? W - 6 : cx + cw / 2 + 44, y, { c: c || P.sub, s: 11, a: nr ? 'right' : 'left' });
      lab(L('씨앗', 'Seed'), Math.max(16, yTop - 6), P.ac); if (grow > 60) lab(L('잉곳', 'Ingot'), yTop + grow * 0.6, P.n);
      tx(g, L('히터', 'Heater'), cx - cw / 2 - 22, bot + 16, { c: P.sub, s: 11, a: 'center' }); tx(g, L('석영 도가니', 'Quartz crucible'), cx, bot + 16, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 초크랄스키 2. V/G와 결함 ==========
  const XI = 0.134, vg = (s, r) => s.v / (s.g * (1 + (s.e / 100) * r * r));
  const vgSplit = (s) => { const q = (s.v / (XI * s.g) - 1) / (s.e / 100 || 1e-6); return q >= 1 ? 1 : q <= 0 ? 0 : Math.sqrt(q); };   // 이 반지름 안쪽은 공공 우세
  REG['cz-vg'] = {
    title: () => L('속도와 온도 구배가 정하는 결함', 'Defects set by speed and gradient'), h: (w) => (narrow(w) ? 392 : 300), st: { v: 0.5, g: 3, e: 30 },
    ctl: [{ k: 'v', n: () => L('끌어올리는 속도 V', 'Pull speed V'), min: 0.2, max: 0.9, step: 0.01, f: (s) => s.v.toFixed(2) + ' mm/min' }, { k: 'g', n: () => L('중심의 온도 구배 G', 'Gradient at centre G'), min: 2, max: 5, step: 0.1, f: (s) => s.g.toFixed(1) + ' K/mm' }, { k: 'e', n: () => L('가장자리 구배 증가', 'Extra gradient at edge'), min: 0, max: 60, step: 1, f: (s) => s.e.toFixed(0) + '%' }],
    auto(s, t) { s.v = Math.round(cyc([0.66, 0.5, 0.32, 0.5, 0.66], t, 4) * 100) / 100; s.g = 3; s.e = 30; },
    read(s) { const c = vg(s, 0), ed = vg(s, 1), sp = vgSplit(s); return [[L('중심의 V/G', 'V/G at centre'), c.toFixed(3)], [L('가장자리의 V/G', 'V/G at edge'), ed.toFixed(3)], [L('임계값', 'Critical value'), '≈ ' + XI + ' mm²/(min·K)'], [L('우세한 점결함', 'Dominant defect'), sp >= 0.999 ? L('전면 공공', 'Vacancy, whole wafer') : sp <= 0.001 ? L('전면 틈새 원자', 'Interstitial, whole wafer') : L('안쪽 공공, 바깥 틈새', 'Vacancy inside, interstitial outside')]]; },
    say: (s) => { const sp = vgSplit(s); return sp >= 0.999 ? L('빨리 끌어올리면 V/G가 웨이퍼 전체에서 임계값보다 커, 빈자리가 남아 작은 공동으로 뭉친다.', 'Pulling fast keeps V/G above critical everywhere: surplus vacancies cluster into tiny voids.') : sp <= 0.001 ? L('느리게 끌어올리면 전체가 틈새 원자 우세가 되고, 뭉치면 전위 고리가 생긴다.', 'Pulling slowly leaves interstitials everywhere, which cluster into dislocation loops.') : L('중간 속도에서는 경계가 고리 모양으로 나타난다. 그 안쪽 근처에 산화 유기 적층 결함(OSF) 띠가 생기기 쉽다.', 'In between, the boundary appears as a ring. A band of oxidation-induced stacking faults (OSF) tends to form just inside it.'); },
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), R = nr ? 74 : 112, cx = nr ? W / 2 : 150, cy = R + 20, sp = vgSplit(s);
      disc(g, cx, cy, R, P.e, 0.35); if (sp > 0) disc(g, cx, cy, R * sp, P.bg); if (sp > 0) disc(g, cx, cy, R * sp, P.n, 0.4); ring(g, cx, cy, R, P.sub, 1.6);
      for (let i = 0; i < 90; i++) { const r = Math.sqrt(hsh(i)), a = hsh(i + 100) * TAU, x = cx + Math.cos(a) * r * (R - 5), y = cy + Math.sin(a) * r * (R - 5), dist = Math.abs(vg(s, r) - XI) / XI; if (dist < 0.06 || hsh(i + 3) > dist * 2.2 + 0.1) continue; if (r < sp) ring(g, x, y, 3, P.n, 1.6); else disc(g, x, y, 2.8, P.e); }
      if (sp > 0.05 && sp < 1) ring(g, cx, cy, R * sp * 0.93, P.p, 3);
      const x0 = nr ? 40 : 320, x1 = W - (nr ? 12 : 30), y0 = nr ? 2 * R + 56 : 34, y1 = H - 40, top = 0.32, X = (r) => mix(x0, x1, r), Y = (v) => mix(y1, y0, clamp(v / top, 0, 1));
      box(g, x0, y0, x1 - x0, Y(XI) - y0, P.n, 0.08, 0); box(g, x0, Y(XI), x1 - x0, y1 - Y(XI), P.e, 0.08, 0); ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1.4);
      ln(g, [[x0, Y(XI)], [x1, Y(XI)]], P.p, 1.6, [5, 4]); tx(g, String(XI), x0 - 5, Y(XI) + 4, { c: P.p, s: 10.5, w: 800, a: 'right' }); tx(g, '0', x0 - 5, y1 + 4, { c: P.sub, s: 10.5, a: 'right' });
      const pts = []; for (let r = 0; r <= 1.001; r += 0.02) pts.push([X(r), Y(vg(s, r))]); ln(g, pts, P.ac, 2.8);
      tx(g, L('공공 우세', 'Vacancy rich'), x1 - 4, y0 + 14, { c: P.n, s: 11, w: 800, a: 'right' }); tx(g, L('틈새 원자 우세', 'Interstitial rich'), x1 - 4, y1 - 6, { c: P.e, s: 11, w: 800, a: 'right' });
      tx(g, L('중심', 'Centre'), x0, y1 + 17, { c: P.sub, s: 11 }); tx(g, L('가장자리', 'Edge'), x1, y1 + 17, { c: P.sub, s: 11, a: 'right' }); tx(g, 'V/G', x0 + 6, y0 - 8, { c: P.sub, s: 11 });
      tx(g, L('빨간 고리: OSF 띠', 'Red ring: OSF band'), cx, cy + R + 18, { c: P.p, s: 11, a: 'center' });
    }
  };

  // ========== 초크랄스키 3. 용융액의 산소 ==========
  const oxy = (s) => clamp((0.55 + s.rc * 0.045) * (s.m === 'on' ? 0.45 : 1) * (1.15 - s.ar / 400), 0.05, 1.4);
  REG['cz-melt'] = {
    title: () => L('산소가 결정에 들어가는 길', 'How oxygen reaches the crystal'), h: (w) => (narrow(w) ? 268 : 296), st: { m: 'off', rc: 6, ar: 80 },
    ctl: [{ k: 'm', seg: [['off', () => L('자기장 없음', 'No field')], ['on', () => L('자기장 인가 (MCZ)', 'Magnetic field (MCZ)')]] }, { k: 'rc', n: () => L('도가니 회전', 'Crucible rotation'), min: 1, max: 12, step: 1, f: (s) => s.rc.toFixed(0) + ' rpm' }, { k: 'ar', n: () => L('아르곤 유량', 'Argon flow'), min: 20, max: 150, step: 5, f: (s) => s.ar.toFixed(0) + ' L/min' }],
    auto(s, t) { s.m = pick(['off', 'on'], t, 6); s.rc = 6; s.ar = 80; },
    read(s) { const o = oxy(s); return [[L('결정의 산소(상대값)', 'Oxygen in crystal (relative)'), (o * 100).toFixed(0)], [L('용융액 흐름', 'Melt flow'), s.m === 'on' ? L('잔잔함', 'Calm') : L('거셈', 'Turbulent')]]; },
    say: (s) => (s.m === 'on' ? L('전기가 통하는 용융 실리콘은 자기장 속에서 흐름이 억제된다. 도가니에서 녹은 산소가 결정까지 덜 옮겨진다.', 'Conducting molten silicon is braked by a magnetic field, so less dissolved oxygen is carried to the crystal.') : L('석영 도가니가 조금씩 녹아 산소가 나온다. 대부분 표면에서 SiO 기체로 날아가고 일부가 결정에 들어간다.', 'The quartz crucible slowly dissolves and releases oxygen. Most leaves the surface as SiO gas and some enters the crystal.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), cx = W / 2, cw = Math.min(W - (nr ? 60 : 300), 380), top = 92, bot = H - 30, o = oxy(s), calm = s.m === 'on' ? 0.3 : 1;
      ln(g, [[cx - cw / 2, top - 30], [cx - cw / 2, bot - 16], [cx - cw / 2 + 26, bot], [cx + cw / 2 - 26, bot], [cx + cw / 2, bot - 16], [cx + cw / 2, top - 30]], P.sub, 7);
      area(g, [[cx - cw / 2 + 4, top], [cx + cw / 2 - 4, top], [cx + cw / 2 - 4, bot - 18], [cx + cw / 2 - 28, bot - 4], [cx - cw / 2 + 28, bot - 4], [cx - cw / 2 + 4, bot - 18]], P.e, 0.25);
      box(g, cx - cw * 0.18, 10, cw * 0.36, top - 10, P.n, 0.5, 4); ln(g, [[cx - cw * 0.18, top], [cx + cw * 0.18, top]], P.e, 3); tx(g, L('결정', 'Crystal'), cx, 40, { c: P.ink, s: 12, w: 800, a: 'center' });
      if (s.m === 'on') for (let i = 1; i < 4; i++) { const y = mix(top, bot, i / 4); arw(g, cx - cw / 2 - 30, y, cx - cw / 2 - 6, y, P.ac, 2); arw(g, cx + cw / 2 + 6, y, cx + cw / 2 + 30, y, P.ac, 2); }
      const N = Math.round(12 + s.rc * 2);
      for (let i = 0; i < N; i++) {
        const side = i % 2 ? 1 : -1, u = (t * (0.05 + s.rc * 0.008) + hsh(i)) % 1, a = u * TAU, amp = calm;
        const x = cx + side * (cw * 0.26 + Math.cos(a) * cw * 0.2 * amp) + Math.sin(t * 3 + i) * 7 * amp, y = (top + bot) / 2 + Math.sin(a) * side * (bot - top) * 0.36 * amp + (hsh(i + 4) - 0.5) * (bot - top) * (1 - amp) * 0.6;
        disc(g, clamp(x, cx - cw / 2 + 8, cx + cw / 2 - 8), clamp(y, top + 6, bot - 8), 3.4, P.p, 0.85);
      }
      const nOut = Math.round(5 + s.ar / 15);
      for (let i = 0; i < nOut; i++) { const u = (t * (0.15 + s.ar / 600) + i / nOut) % 1, side = i % 2 ? 1 : -1, x = cx + side * mix(cw * 0.22, cw * 0.5, u); disc(g, x, top - 4 - u * 46, 3, P.p, (1 - u) * 0.8); if (i % 3 === 0) arw(g, x - side * 14, 16 + u * 30, x - side * 2, 28 + u * 30, P.line, 1.4); }
      const inC = Math.max(1, Math.round(o * 12)); for (let i = 0; i < inC; i++) disc(g, cx - cw * 0.15 + hsh(i + 9) * cw * 0.3, top - 8 - ((hsh(i) * 60 + t * 6) % (top - 24)), 3, P.p);
      tx(g, 'SiO ↑', cx + cw * 0.4, 20, { c: P.p, s: 12, w: 800, a: 'center' }); tx(g, 'Ar ↓', cx - cw * 0.4, 20, { c: P.sub, s: 12, w: 800, a: 'center' }); tx(g, L('빨강: 산소', 'Red: oxygen'), W - 8, H - 8, { c: P.p, s: 11, a: 'right' });
    }
  };

  // ========== CMP 1. 평탄화 ==========
  const PROF = (() => { const a = []; for (let i = 0; i < 120; i++) { const u = i / 120; a.push((u > 0.08 && u < 0.2) || (u > 0.28 && u < 0.33) || (u > 0.38 && u < 0.43) || (u > 0.48 && u < 0.53) || (u > 0.66 && u < 0.92) ? 1 : 0); } return a; })();
  function polish(s) {
    const h = PROF.map((v) => 0.55 + v * 0.45);
    if (s.m === 'etch') return h.map((v) => v - s.t * 0.5);
    for (let k = 0; k < Math.round(s.t * 100); k++) { const top = Math.max(...h), soft = 0.07; let w = h.map((v) => clamp((v - (top - soft)) / soft, 0, 1)); const sum = w.reduce((a, b) => a + b, 0), rate = 0.005 * Math.min(2.6, h.length / Math.max(sum, 1)); w.forEach((q, i) => { h[i] -= q * rate; }); }
    return h;
  }
  const stepOf = (h) => Math.max(...h) - Math.min(...h);
  REG['cmp-flat'] = {
    title: () => L('튀어나온 곳부터 깎인다', 'High spots go first'), h: (w) => (narrow(w) ? 240 : 270), st: { m: 'cmp', t: 0 },
    ctl: [{ k: 'm', seg: [['cmp', () => 'CMP'], ['etch', () => L('전면 식각(비교)', 'Blanket etch (compare)')]] }, { k: 't', n: () => L('시간', 'Time'), min: 0, max: 1, step: 0.01, f: (s) => (s.t * 100).toFixed(0) }],
    auto(s, t) { s.m = (t % 16) < 10 ? 'cmp' : 'etch'; const q = t % 16; s.t = q < 10 ? clamp(q / 8, 0, 1) : clamp((q - 10) / 5, 0, 1); },
    read(s) { const h = polish(s); return [[L('남은 단차', 'Step left'), (stepOf(h) / 0.45 * 100).toFixed(0) + '%'], [L('방식', 'Method'), s.m === 'cmp' ? L('패드가 닿는 곳만', 'Where the pad touches') : L('모든 곳이 같은 속도', 'Same rate everywhere')]]; },
    say: (s) => (s.m === 'cmp' ? L('압력이 튀어나온 곳에 몰려 그곳이 먼저 깎이고, 높이가 같아지면 전체가 함께 천천히 깎인다.', 'Pressure concentrates on the high spots, which go first. Once level, everything wears together more slowly.') : L('전체를 똑같이 깎으면 두께만 줄고 울퉁불퉁한 모양은 그대로 남는다.', 'Removing equally everywhere only thins the film. The bumps stay.')),
    draw(g, W, H, s, t, P) {
      const h = polish(s), x0 = 16, x1 = W - 16, base = H - 22, k = H - 108, X = (i) => mix(x0, x1, i / (h.length - 1)), Y = (v) => base - v * k, top = Math.max(...h);
      const old = PROF.map((v, i) => [X(i), Y(0.55 + v * 0.45)]); ln(g, old, P.sub, 1.2, [4, 4]);
      area(g, [[x0, base]].concat(h.map((v, i) => [X(i), Y(v)]), [[x1, base]]), P.n, 0.3); ln(g, h.map((v, i) => [X(i), Y(v)]), P.n, 2.2);
      if (s.m === 'cmp') { const py = Y(top) - 16; box(g, x0, py - 22, x1 - x0, 26, P.e, 0.35, 5); for (let i = 0; i < 46; i++) { const u = (i / 46 + t * 0.08) % 1, x = mix(x0 + 4, x1 - 4, u); disc(g, x, py + 8, 3, P.e); } h.forEach((v, i) => { if (i % 3 === 0 && top - v < 0.03) { arw(g, X(i), py - 38, X(i), py - 25, P.p, 1.6); } }); tx(g, L('패드 + 슬러리', 'Pad + slurry'), x0 + 8, py - 5, { c: P.ink, s: 11.5, w: 800 }); }
      else for (let i = 0; i < 18; i++) { const x = mix(x0 + 10, x1 - 10, i / 17), u = (t * 0.8 + hsh(i)) % 1; arw(g, x, 8 + u * 20, x, 24 + u * 20, P.ac, 1.6); }
      box(g, x0, base, x1 - x0, 12, P.soft, 1, 0); tx(g, L('기판 · 점선은 처음 모양', 'Substrate · dashed: starting shape'), x1, H - 2, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== CMP 2. 프레스턴 식 ==========
  const KP = 1.5e-13, rrOf = (s) => KP * s.p * 6894.76 * s.v * 60e9;   // nm/min
  REG['cmp-preston'] = {
    title: () => L('압력과 속도가 정하는 연마 속도', 'Pressure and speed set the removal rate'), h: (w) => (narrow(w) ? 356 : 288), st: { p: 3, v: 1, z: 0 },
    ctl: [{ k: 'p', n: () => L('압력 P', 'Pressure P'), min: 1, max: 6, step: 0.1, f: (s) => s.p.toFixed(1) + ' psi' }, { k: 'v', n: () => L('상대 속도 V', 'Relative speed V'), min: 0.3, max: 2, step: 0.05, f: (s) => s.v.toFixed(2) + ' m/s' }, { k: 'z', n: () => L('가장자리 압력 차이', 'Edge pressure offset'), min: -20, max: 20, step: 1, f: (s) => (s.z > 0 ? '+' : '') + s.z.toFixed(0) + '%' }],
    auto(s, t) { s.p = Math.round(cyc([3, 5, 3, 1.5, 3], t, 3) * 10) / 10; s.v = Math.round(cyc([1, 1.4, 0.8, 1], t, 5) * 20) / 20; s.z = (t % 24) < 12 ? 0 : Math.round(cyc([0, 15, -12, 0], t, 4)); },
    read(s) { const r = rrOf(s), u = Math.abs(s.z) / (200 + s.z) * 100; return [[L('제거율', 'Removal rate'), r.toFixed(0) + ' nm/min'], [L('500 nm 깎는 시간', 'Time for 500 nm'), (500 / r * 60).toFixed(0) + ' s'], [L('웨이퍼 안 불균일', 'Within-wafer spread'), '±' + u.toFixed(1) + '%']]; },
    say: (s) => (Math.abs(s.z) > 5 ? L('가장자리 압력이 다르면 테두리만 더 깎이거나 덜 깎인다. 연마 헤드는 구역별로 압력을 따로 준다.', 'A different edge pressure over- or under-polishes the rim. Polishing heads press each zone separately.') : L('제거율은 압력과 상대 속도의 곱에 비례한다. 비례 상수에 슬러리, 패드, 막의 성질이 들어 있다.', 'Removal rate is proportional to pressure times speed. The constant holds the slurry, pad and film.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), R = nr ? 66 : 96, cx = nr ? W / 2 : 140, cy = R * 1.22 + 6, r = rrOf(s);
      disc(g, cx, cy, R * 1.22, P.e, 0.14); for (let i = 1; i < 5; i++) ring(g, cx, cy, R * 1.22 * i / 5, P.line, 1);
      g.save(); g.translate(cx, cy); g.rotate(t * s.v * 1.8); disc(g, 0, 0, R * 0.9, P.n, 0.35); ring(g, 0, 0, R * 0.9, P.n, 2); ring(g, 0, 0, R * 0.72, Math.abs(s.z) > 5 ? P.p : P.n, Math.abs(s.z) > 5 ? 2 : 0.8, [4, 4]); ln(g, [[0, 0], [R * 0.86, 0]], P.n, 1.4); disc(g, 0, R * 0.9, 4, P.bg); g.restore();
      arw(g, cx + R * 1.28, cy - 10, cx + R * 1.28, cy + 20 * s.v, P.e, 2.4);
      const x0 = nr ? 46 : 318, x1 = W - (nr ? 12 : 30), y0 = nr ? 2 * R + 62 : 30, y1 = H - 36, top = 800, Y = (v) => mix(y1, y0, clamp(v / top, 0, 1));
      ln(g, [[x0, y0 - 8], [x0, y1], [x1, y1]], P.line, 1.4); [200, 400, 600, 800].forEach((v) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 0.8, [3, 4]); tx(g, String(v), x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      const bar = []; for (let i = 0; i <= 40; i++) { const q = i / 40 * 2 - 1, e = Math.max(0, (Math.abs(q) - 0.7) / 0.3), v = r * (1 + s.z / 100 * e * e); bar.push([mix(x0 + 8, x1 - 4, i / 40), Y(v)]); }
      area(g, [[x0 + 8, y1]].concat(bar, [[x1 - 4, y1]]), P.ac, 0.22); ln(g, bar, P.ac, 2.8);
      tx(g, L('제거율 (nm/min)', 'Rate (nm/min)'), x0 + 6, y0 - 12, { c: P.sub, s: 11 }); tx(g, L('가장자리', 'Edge'), x0 + 8, y1 + 17, { c: P.sub, s: 11 }); tx(g, L('중심', 'Centre'), (x0 + x1) / 2, y1 + 17, { c: P.sub, s: 11, a: 'center' }); tx(g, L('가장자리', 'Edge'), x1, y1 + 17, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== CMP 3. 디싱과 침식 ==========
  const dish = (s) => (s.o / 100) * 60 * (1 - Math.exp(-s.w / 8)), erode = (s) => (s.o / 100) * 70 * (s.d / 100) ** 2;
  REG['cmp-dish'] = {
    title: () => L('지나치게 갈면 파이고 낮아진다', 'Over-polish dishes and erodes'), h: () => 206, st: { o: 0, w: 10, d: 50 },
    ctl: [{ k: 'o', n: () => L('과연마', 'Over-polish'), min: 0, max: 100, step: 2, f: (s) => s.o.toFixed(0) + '%' }, { k: 'w', n: () => L('배선 폭', 'Line width'), min: 0.5, max: 20, step: 0.5, f: (s) => s.w.toFixed(1) + ' µm' }, { k: 'd', n: () => L('배선 밀도', 'Pattern density'), min: 10, max: 90, step: 5, f: (s) => s.d.toFixed(0) + '%' }],
    auto(s, t) { s.o = Math.round(clamp((t % 6) / 4.5, 0, 1) * 30) * 2; const q = Math.floor(t / 6) % 4; s.w = [10, 20, 2, 2][q]; s.d = [40, 40, 40, 85][q]; },
    read(s) { return [[L('디싱(배선 파임)', 'Dishing (metal)'), dish(s).toFixed(0) + ' nm'], [L('침식(밀집부 낮아짐)', 'Erosion (dense area)'), erode(s).toFixed(0) + ' nm'], [L('표면', 'Surface'), dish(s) + erode(s) < 5 ? L('평평', 'Flat') : L('단차 생김', 'Stepped')]]; },
    say: (s) => (s.o < 10 ? L('구리를 모두 걷어 낸 순간에는 표면이 평평하다. 그러나 웨이퍼마다 남는 곳이 없도록 더 갈아야 한다.', 'At the instant the copper clears the surface is flat. Extra polishing is still needed so none is left anywhere.') : s.w > 5 ? L('넓은 구리선은 패드가 휘어 들어가 가운데가 접시처럼 파인다.', 'Over a wide copper line the pad sags in and hollows the middle like a dish.') : L('배선이 빽빽한 곳은 산화막까지 함께 닳아 구역 전체가 낮아진다.', 'Where lines are dense the oxide between them wears too and the whole area sinks.')),
    draw(g, W, H, s, t, P) {
      const x0 = 16, x1 = W - 16, y0 = 74, depth = 86, k = 0.55, er = erode(s) * k, di = dish(s) * k;
      const a = [x0 + (x1 - x0) * 0.28, x0 + (x1 - x0) * 0.8], n = 5, pitch = (a[1] - a[0]) / n, lw = pitch * s.d / 100, wmax = (x1 - x0) * 0.18;
      const surf = (x) => y0 + (x > a[0] - 14 && x < a[1] + 14 ? er * clamp(Math.min(x - a[0] + 14, a[1] + 14 - x) / 28, 0, 1) : 0);
      const pts = [[x0, y0 + depth]]; for (let x = x0; x <= x1; x += 3) pts.push([x, surf(x)]); pts.push([x1, y0 + depth]); area(g, pts, P.sub, 0.22);
      const lines = []; for (let i = 0; i < n; i++) lines.push([a[0] + pitch * i + (pitch - lw) / 2, lw]); lines.push([x0 + 10, mix(8, wmax, clamp(s.w / 20, 0, 1))]);
      lines.forEach(([x, w]) => { const top = [], d = x < x0 + 20 ? di : di * 0.2; for (let i = 0; i <= 14; i++) { const u = i / 14, xx = x + w * u; top.push([xx, surf(xx) + d * Math.sin(Math.PI * u)]); } area(g, top.concat([[x + w, y0 + 46], [x, y0 + 46]]), P.e, 0.85); ln(g, top, P.e, 1.8); });
      ln(g, [[x0, y0], [x1, y0]], P.p, 1.2, [5, 4]); tx(g, L('점선: 원하는 평면', 'Dashed: wanted surface'), x1, y0 - 8, { c: P.p, s: 11, a: 'right' });
      const py = 24 + (1 - s.o / 100) * 6; box(g, x0, py, x1 - x0, 20, P.e, 0.25, 5); tx(g, L('패드', 'Pad'), x0 + 8, py + 15, { c: P.ink, s: 11.5, w: 800 });
      tx(g, L('설정한 폭의 선', 'Line of set width'), x0 + 10, y0 + 64, { c: P.sub, s: 11 }); tx(g, L('빽빽한 선', 'Dense lines'), (a[0] + a[1]) / 2, y0 + 64, { c: P.sub, s: 11, a: 'center' }); tx(g, L('주황: 구리 · 회색: 산화막', 'Amber: Cu · gray: oxide'), x1, H - 8, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 세정 1. SC-1이 파티클을 떼는 방식 ==========
  REG['cln-lift'] = {
    title: () => L('밑을 깎아 파티클을 띄운다', 'Undercutting lifts the particle'), h: (w) => (narrow(w) ? 236 : 262), st: { t: 0 },
    ctl: [{ k: 't', n: () => L('SC-1 처리 시간', 'SC-1 time'), min: 0, max: 1, step: 0.01, f: (s) => (s.t * 10).toFixed(1) + L('분', ' min') }],
    auto(s, t) { s.t = clamp((t % 9) / 7.5, 0, 1); },
    read(s) { return [[L('산화와 식각', 'Oxidise and etch'), L('계속 반복', 'Repeating')], [L('깎인 실리콘', 'Silicon removed'), (s.t * 3).toFixed(1) + ' nm'], [L('파티클', 'Particle'), s.t < 0.45 ? L('붙어 있음', 'Stuck') : s.t < 0.62 ? L('떨어지는 중', 'Coming loose') : L('떨어짐', 'Released')]]; },
    say: (s) => (s.t < 0.45 ? L('과산화수소가 표면을 얇게 산화시키면 암모니아가 그 산화막을 녹인다. 파티클 밑의 표면이 조금씩 깎인다.', 'Peroxide grows a thin oxide and ammonia dissolves it. The surface under the particle is eaten away bit by bit.') : L('바닥과의 접촉이 끊긴 파티클은 같은 부호의 전하를 띤 표면에서 밀려나 다시 붙지 않는다.', 'Once contact is broken, the particle is pushed off by the like-charged surface and does not reattach.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), cx = W / 2, R = nr ? 38 : 48, y0 = 132, dig = s.t * 34, free = clamp((s.t - 0.45) / 0.55, 0, 1), py = y0 - R + 4 - ease(free) * 30, px = cx + ease(free) * 64;
      const surf = (x) => y0 + dig * (Math.abs(x - cx) < R * 0.75 ? clamp((s.t - 0.25) / 0.3, 0, 1) : 1);
      const pts = [[10, H - 16]]; for (let x = 10; x <= W - 10; x += 3) pts.push([x, surf(x)]); pts.push([W - 10, H - 16]); area(g, pts, P.sub, 0.25);
      ln(g, pts.slice(1, -1), P.p, 3); ln(g, [[10, y0], [W - 10, y0]], P.sub, 1, [4, 4]);
      disc(g, px, py, R, P.e, 0.75); tx(g, L('파티클', 'Particle'), px, py + 5, { c: P.bg, s: 13, w: 800, a: 'center' });
      if (free > 0) for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; tx(g, '−', px + Math.cos(a) * (R - 10), py + Math.sin(a) * (R - 8) + 4, { c: P.bg, s: 14, w: 800, a: 'center' }); tx(g, '−', cx - 90 + i * 30, surf(cx - 90 + i * 30) + 18, { c: P.n, s: 16, w: 800, a: 'center' }); }
      for (let i = 0; i < 20; i++) { const u = (t * 0.25 + hsh(i)) % 1, x = mix(20, W - 20, hsh(i + 30)), y = mix(18, y0 - 8, u); if (Math.hypot(x - px, y - py) > R + 8) { disc(g, x, y, 3, i % 2 ? P.n : P.ok, 0.8); } }
      tx(g, L('초록: H₂O₂(산화) · 파랑: NH₄OH(식각)', 'Green: H₂O₂ (oxidise) · blue: NH₄OH (etch)'), 10, 14, { c: P.sub, s: 11 });
      tx(g, L('붉은 선: 산화막 · 점선: 처음 표면', 'Red: oxide · dashed: original surface'), W - 10, H - 4, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 세정 2. pH와 표면 전하 ==========
  const IEP = { sio2: 2.5, sin: 5, al: 9 }, zeta = (iep, ph) => -55 * Math.tanh((ph - iep) / 2.6);
  const act = (a, b) => (a * b < 0 && Math.min(Math.abs(a), Math.abs(b)) > 4 ? -1 : Math.abs(a) < 12 || Math.abs(b) < 12 ? 0 : 1);   // 1 반발, -1 당김, 0 약함
  REG['cln-zeta'] = {
    title: () => L('pH에 따라 밀거나 당긴다', 'pH decides push or pull'), h: (w) => (narrow(w) ? 320 : 300), st: { ph: 10.5, p: 'sin' },
    ctl: [{ k: 'p', seg: [['sio2', () => L('SiO₂ 입자', 'SiO₂ particle')], ['sin', () => L('Si₃N₄ 입자', 'Si₃N₄ particle')], ['al', () => L('Al₂O₃ 입자', 'Al₂O₃ particle')]] }, { k: 'ph', n: () => 'pH', min: 1, max: 12, step: 0.1, f: (s) => s.ph.toFixed(1) + (s.ph >= 9.5 && s.ph <= 11.5 ? L(' (SC-1 부근)', ' (near SC-1)') : s.ph <= 2 ? L(' (SC-2 부근)', ' (near SC-2)') : '') }],
    auto(s, t) { s.p = pick(['sin', 'al', 'sio2'], t, 10); s.ph = Math.round(cyc([10.5, 1.5, 10.5], t, 5) * 10) / 10; },
    read(s) { const a = zeta(IEP.sio2, s.ph), b = zeta(IEP[s.p], s.ph), f = act(a, b); return [[L('웨이퍼(산화막) 전위', 'Wafer (oxide) potential'), (a > 0 ? '+' : '') + a.toFixed(0) + ' mV'], [L('입자 전위', 'Particle potential'), (b > 0 ? '+' : '') + b.toFixed(0) + ' mV'], [L('둘 사이', 'Between them'), f === 0 ? L('반발 약함', 'Weak repulsion') : f > 0 ? L('서로 민다', 'Repel') : L('서로 당긴다', 'Attract')]]; },
    say: (s) => { const a = zeta(IEP.sio2, s.ph), b = zeta(IEP[s.p], s.ph); const f = act(a, b); return f === 0 ? L('전위가 0에 가까운 pH(등전점 부근)에서는 반발이 거의 없어 입자가 쉽게 들러붙는다.', 'Near zero potential (the isoelectric point) there is little repulsion and particles stick easily.') : f > 0 ? L('둘 다 같은 부호로 대전되어 밀어낸다. 떨어진 입자가 다시 붙지 않는다.', 'Both carry the same sign and repel, so a released particle stays off.') : L('부호가 반대라 서로 당긴다. 산성 용액에서 입자가 다시 붙기 쉬운 이유이다.', 'Opposite signs attract, which is why particles redeposit easily in acid.'); },
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), a = zeta(IEP.sio2, s.ph), b = zeta(IEP[s.p], s.ph), x0 = 40, x1 = nr ? W - 10 : W * 0.62, y0 = 18, y1 = nr ? 168 : H - 34, X = (p) => mix(x0, x1, (p - 1) / 11), Y = (v) => mix(y1, y0, (v + 60) / 120);
      box(g, X(9.5), y0, X(11.5) - X(9.5), y1 - y0, P.ok, 0.1, 0); ln(g, [[x0, y0], [x0, y1]], P.line, 1.4); ln(g, [[x0, Y(0)], [x1, Y(0)]], P.sub, 1); [-50, 50].forEach((v) => tx(g, (v > 0 ? '+' : '') + v, x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' })); tx(g, '0', x0 - 5, Y(0) + 4, { c: P.sub, s: 10.5, a: 'right' });
      [[IEP.sio2, P.n], [IEP[s.p], P.e]].forEach(([i, c], k) => { const pts = []; for (let p = 1; p <= 12.01; p += 0.2) pts.push([X(p), Y(zeta(i, p))]); ln(g, pts, c, k ? 2.2 : 3, k ? [6, 4] : []); disc(g, X(s.ph), Y(zeta(i, s.ph)), 5, c); });
      ln(g, [[X(s.ph), y0], [X(s.ph), y1]], P.ac, 1.4, [3, 3]); [2, 4, 6, 8, 10, 12].forEach((p) => tx(g, String(p), X(p), y1 + 16, { c: P.sub, s: 10.5, a: 'center' })); tx(g, 'pH', x0 - 22, y1 + 16, { c: P.sub, s: 11 }); tx(g, 'mV', x0 + 6, 12, { c: P.sub, s: 11 });
      const cx = nr ? W / 2 : W * 0.81, wy = nr ? H - 30 : 222, f = act(a, b), py = wy - 34 - (f > 0 ? 26 + Math.sin(t * 2) * 6 : f < 0 ? 0 : 10 + Math.sin(t * 3) * 10);
      box(g, cx - 90, wy - 10, 180, 22, P.n, 0.3, 4); disc(g, cx, py, 22, P.e, 0.8);
      for (let i = -3; i <= 3; i++) tx(g, Math.abs(a) < 4 ? '0' : a > 0 ? '+' : '−', cx + i * 26, wy + 6, { c: P.ink, s: 13, w: 800, a: 'center' });
      tx(g, Math.abs(b) < 4 ? '0' : b > 0 ? '+' : '−', cx, py + 5, { c: P.bg, s: 18, w: 800, a: 'center' });
      if (f) [-34, 34].forEach((d) => arw(g, cx + d, f > 0 ? wy - 18 : wy - 44, cx + d, f > 0 ? wy - 44 : wy - 18, f > 0 ? P.ok : P.p, 2.4));
      tx(g, L('— 웨이퍼', '— Wafer'), nr ? 10 : cx - 90, nr ? 204 : 26, { c: P.n, s: 11.5, w: 800 }); tx(g, L('- - 입자', '- - Particle'), nr ? 90 : cx - 10, nr ? 204 : 26, { c: P.e, s: 11.5, w: 800 });
    }
  };

  // ========== 세정 3. 말릴 때 무너지는 패턴 ==========
  const GAM = { w: 72, ipa: 22, sc: 0 }, ESI = 150e9, LW = 10e-9;
  const bend = (s) => { const P = 2 * (GAM[s.q] / 1000) / (s.s * 1e-9), h = s.h * 1e-9; return { P, d: 3 * P * h ** 4 / (2 * ESI * LW ** 3) * 1e9 }; };
  REG['cln-dry'] = {
    title: () => L('마르면서 패턴을 잡아당긴다', 'Drying pulls patterns together'), h: (w) => (narrow(w) ? 250 : 276), st: { q: 'w', h: 120, s: 20 },
    ctl: [{ k: 'q', seg: [['w', () => L('물', 'Water')], ['ipa', () => 'IPA'], ['sc', () => L('초임계 CO₂', 'Supercritical CO₂')]] }, { k: 'h', n: () => L('패턴 높이', 'Pattern height'), min: 50, max: 250, step: 5, f: (s) => s.h.toFixed(0) + ' nm' }, { k: 's', n: () => L('패턴 간격', 'Spacing'), min: 10, max: 40, step: 1, f: (s) => s.s.toFixed(0) + ' nm' }],
    auto(s, t) { s.q = pick(['w', 'ipa', 'sc'], t, 7); s.s = 20; s.h = Math.round(clamp((t % 7) / 5, 0, 1) * 30) * 5 + 50; },
    read(s) { const b = bend(s); return [[L('표면 장력', 'Surface tension'), GAM[s.q] + ' mN/m'], [L('모세관 압력', 'Capillary pressure'), (b.P / 1e6).toFixed(1) + ' MPa'], [L('선 끝의 휨', 'Tip deflection'), b.d > 999 ? '> 999 nm' : b.d.toFixed(1) + ' nm'], [L('결과', 'Result'), 2 * b.d >= s.s ? L('붙어 버림', 'Collapsed') : L('서 있음', 'Standing')]]; },
    say: (s) => (s.q === 'sc' ? L('초임계 상태에서는 액체와 기체의 경계가 없어 표면 장력이 0이다. 패턴을 당기는 힘이 생기지 않는다.', 'A supercritical fluid has no liquid-gas interface, so surface tension is zero and nothing pulls on the pattern.') : 2 * bend(s).d >= s.s ? L('틈에 남은 액체의 표면 장력이 양옆 선을 끌어당겨 끝이 맞붙었다. 한번 붙으면 잘 떨어지지 않는다.', 'Liquid left in the gap has pulled the lines until their tips met. Once stuck they rarely part.') : L('표면 장력이 작은 액체로 바꾸거나 패턴이 낮으면 휨이 작아 버틴다. 휨은 높이의 네 제곱으로 커진다.', 'A low-tension liquid or a shorter line bends less and survives. Deflection grows with the fourth power of height.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), b = bend(s), fall = 2 * b.d >= s.s, base = H - 30, hpx = s.h * (H - 80) / 250, w = nr ? 16 : 22, gap = s.s * (nr ? 1.5 : 2.2), n = 6, total = n * w + (n - 1) * gap, x0 = (W - total) / 2, frac = fall ? 1 : clamp(2 * b.d / s.s, 0, 1);
      box(g, x0 - 24, base, total + 48, 14, P.sub, 0.35, 3);
      for (let i = 0; i < n; i++) {
        const dir = i % 2 ? -1 : 1, x = x0 + i * (w + gap), d = dir * frac * gap / 2, L1 = [], R1 = [];
        for (let k = 0; k <= 12; k++) { const u = k / 12, off = d * u * u; L1.push([x + off, base - hpx * u]); R1.push([x + w + off, base - hpx * u]); }
        if (dir > 0 && s.q !== 'sc') { const level = 0.75, pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12 * level; pts.push([x + w + d * u * u, base - hpx * u]); } const xr = x + w + gap, dd = -frac * gap / 2, right = []; for (let k = 12; k >= 0; k--) { const u = k / 12 * level; right.push([xr + dd * u * u, base - hpx * u]); } const mid = (pts[12][0] + right[0][0]) / 2; area(g, pts.concat([[mid, pts[12][1] + Math.min(8, gap / 3)]], right), P.n, 0.4); }
        area(g, L1.concat(R1.reverse()), fall ? P.p : P.ac, 0.75);
      }
      if (s.q === 'sc') for (let i = 0; i < 40; i++) disc(g, x0 - 20 + ((hsh(i) * (total + 40) + t * 14) % (total + 40)), 20 + hsh(i + 5) * (base - 26), 2, P.ok, 0.5);
      tx(g, L('선폭 10 nm 실리콘 선(모형)', '10 nm wide Si lines (model)'), W - 8, H - 4, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 에피 1. 원자가 자리를 찾는 조건 ==========
  const order = (s) => clamp(((s.T - 650) / 350) * (1.35 - s.f / 3) * (s.ox === 'dirty' ? 0.18 : 1), 0, 1);
  REG['epi-grow'] = {
    title: () => L('원자가 제자리를 찾으려면', 'Atoms need time to find their sites'), h: (w) => (narrow(w) ? 264 : 290), st: { T: 1000, f: 1, ox: 'clean' },
    ctl: [{ k: 'ox', seg: [['clean', () => L('깨끗한 표면', 'Clean surface')], ['dirty', () => L('산화막이 남은 표면', 'Oxide left on surface')]] }, { k: 'T', n: () => L('온도', 'Temperature'), min: 650, max: 1150, step: 10, f: (s) => s.T.toFixed(0) + ' ℃' }, { k: 'f', n: () => L('원료 공급량', 'Supply rate'), min: 0.3, max: 2.5, step: 0.1, f: (s) => s.f.toFixed(1) + '×' }],
    auto(s, t) { const q = Math.floor(t / 6) % 4; s.T = [1050, 750, 1050, 1050][q]; s.f = [1, 1, 2.5, 1][q]; s.ox = q === 3 ? 'dirty' : 'clean'; },
    read(s) { const o = order(s); return [[L('쌓인 층', 'Grown layer'), o > 0.75 ? L('단결정', 'Single crystal') : o > 0.35 ? L('결함 많음', 'Defective') : L('다결정', 'Polycrystal')], [L('제자리에 앉은 비율(모형)', 'Atoms on site (model)'), (50 + o * 50).toFixed(0) + '%']]; },
    say: (s) => (s.ox === 'dirty' ? L('산화막에 덮이면 새 원자는 기판의 배열을 알 수 없어 제멋대로 뭉친다.', 'Covered by oxide, new atoms cannot sense the substrate lattice and clump at random.') : order(s) > 0.75 ? L('충분히 뜨겁고 천천히 쌓이면 원자가 표면을 돌아다니다 계단 끝의 안정한 자리에 붙는다.', 'Hot and slow enough, atoms wander until they lock into stable sites at step edges.') : L('온도가 낮거나 너무 빨리 쌓이면 자리를 찾기 전에 다음 층이 덮어 결함이 생긴다.', 'Too cold or too fast, the next layer buries atoms before they find a site, leaving defects.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), cols = nr ? 16 : 28, d = Math.min((W - 20) / cols, 22), x0 = (W - d * cols) / 2 + d / 2, base = H - 16, o = order(s), dirty = s.ox === 'dirty';
      for (let r = 0; r < 3; r++) for (let c = 0; c < cols; c++) disc(g, x0 + c * d, base - r * d, d * 0.42, P.n, 0.75);
      const oy = base - 2 * d - d * 0.62; if (dirty) box(g, x0 - d / 2, oy - 5, cols * d, 7, P.p, 0.9, 2);
      const filled = Math.floor(((t % 6) / 5.4) * cols * 4);
      for (let i = 0; i < Math.min(filled, cols * 4); i++) { const r = Math.floor(i / cols), c = i % cols, bad = hsh(i * 13 + 5) > 0.5 + o * 0.5, j = bad ? (hsh(i) - 0.5) * d * 0.7 : 0, k = bad ? (hsh(i + 7) - 0.5) * d * 0.6 : 0; disc(g, x0 + c * d + j, base - (3 + r) * d - (dirty ? 7 : 0) + k, d * 0.42, bad ? P.e : P.ac, bad ? 0.95 : 0.8); }
      const nFly = Math.round(5 * s.f + 2); for (let i = 0; i < nFly; i++) { const u = (t * (0.4 + s.f * 0.25) + hsh(i)) % 1, x = x0 + hsh(i + 50) * d * (cols - 1) + (u > 0.6 ? Math.sin(t * 5 + i) * (s.T - 600) / 18 : 0), y = mix(6, base - 7 * d - 8, Math.min(1, u / 0.6)); disc(g, x, y, d * 0.3, P.ac, 0.9); }
      tx(g, L('파랑: 기판 · 주황: 어긋난 원자', 'Blue: substrate · amber: misplaced'), 10, 14, { c: P.sub, s: 11 });
    }
  };

  // ========== 에피 2. 온도와 성장 속도 ==========
  const kB = 8.617e-5, rate = (T, f) => { const K = T + 273.15, rs = 2.0e7 * Math.exp(-1.6 / (kB * K)), rm = 1.1 * f * (K / 1373) ** 0.8; return { rs, rm, r: 1 / (1 / rs + 1 / rm) }; };
  REG['epi-rate'] = {
    title: () => L('반응이 느린가, 공급이 느린가', 'Is reaction or supply the limit?'), h: (w) => (narrow(w) ? 260 : 300), st: { T: 850, f: 1 },
    ctl: [{ k: 'T', n: () => L('온도', 'Temperature'), min: 650, max: 1200, step: 5, f: (s) => s.T.toFixed(0) + ' ℃' }, { k: 'f', n: () => L('원료 유량', 'Source flow'), min: 0.5, max: 2, step: 0.1, f: (s) => s.f.toFixed(1) + '×' }],
    auto(s, t) { s.T = Math.round(cyc([750, 1150, 750], t, 6) / 5) * 5; s.f = (t % 24) < 12 ? 1 : 2; },
    read(s) { const q = rate(s.T, s.f), q2 = rate(s.T + 10, s.f); return [[L('성장 속도(모형)', 'Growth rate (model)'), q.r < 0.1 ? (q.r * 1000).toFixed(0) + ' nm/min' : q.r.toFixed(2) + ' µm/min'], [L('지배 구간', 'Regime'), q.rs < q.rm ? L('표면 반응', 'Surface reaction') : L('기체 공급', 'Mass transport')], [L('10 ℃ 오르면', 'Per +10 ℃'), '+' + ((q2.r / q.r - 1) * 100).toFixed(1) + '%']]; },
    say: (s) => { const q = rate(s.T, s.f); return q.rs < q.rm ? L('낮은 온도에서는 표면 반응이 병목이다. 온도에 지수적으로 민감해 웨이퍼 온도를 아주 고르게 해야 한다.', 'At low temperature the surface reaction is the bottleneck. It is exponentially sensitive, so temperature must be very uniform.') : L('높은 온도에서는 기체가 도착하는 만큼만 자란다. 온도보다 가스 흐름의 균일성이 중요하다.', 'At high temperature growth is set by how much gas arrives, so flow uniformity matters more than temperature.'); },
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), x0 = nr ? 44 : 70, x1 = W - (nr ? 10 : 40), y0 = 22, y1 = H - 38, X = (T) => mix(x0, x1, (1 / 923.15 - 1 / (T + 273.15)) / (1 / 923.15 - 1 / 1473.15)), Y = (r) => mix(y1, y0, clamp((Math.log10(r) + 2.2) / 2.7, 0, 1));
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1.4); [[0.01, '0.01'], [0.1, '0.1'], [1, '1']].forEach(([v, n]) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 0.8, [3, 4]); tx(g, n, x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      const path = (key) => { const p = []; for (let T = 650; T <= 1200; T += 5) { const v = rate(T, s.f)[key]; if (v <= 3.1) p.push([X(T), Y(v)]); } return p; };
      ln(g, path('rs'), P.n, 1.2, [5, 4]); ln(g, path('rm'), P.e, 1.2, [5, 4]); ln(g, path('r'), P.ac, 3);
      const q = rate(s.T, s.f); ln(g, [[X(s.T), y0], [X(s.T), y1]], P.ac, 1, [3, 3]); disc(g, X(s.T), Y(q.r), 6, P.ac);
      [700, 800, 900, 1000, 1100].forEach((T) => tx(g, T + '℃', X(T), y1 + 16, { c: P.sub, s: nr ? 9.5 : 11, a: 'center' }));
      tx(g, L('µm/min (로그)', 'µm/min (log)'), x0 + 6, 14, { c: P.sub, s: 11 }); tx(g, L('- - 반응 한계', '- - Reaction limit'), x1, y1 - 26, { c: P.n, s: 11, w: 800, a: 'right' }); tx(g, L('- - 공급 한계', '- - Supply limit'), x1, y1 - 10, { c: P.e, s: 11, w: 800, a: 'right' });
      tx(g, L('가로축은 1/T', 'x axis is 1/T'), x1, H - 4, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 에피 3. SiGe의 임계 두께 ==========
  const fmis = (x) => 0.0418 * x, B = 0.384, NU = 0.28;
  const iter = (A) => { let h = 50; for (let i = 0; i < 60; i++) h = Math.max(B * 1.05, A * (Math.log(h / B) + 1)); return h; };
  const hMB = (x) => iter(B * (1 - NU * 0.25) / (8 * Math.PI * fmis(x) * (1 + NU) * 0.5));
  const hPB = (x) => { const a = 0.5431 + 0.0227 * x, A = (1 - NU) / (1 + NU) / (16 * Math.PI * Math.SQRT2) * (0.4 * 0.4 / a) / fmis(x) ** 2; let h = 100; for (let i = 0; i < 60; i++) h = Math.max(0.6, A * Math.log(h / 0.4)); return h; };
  const state = (s) => { const x = s.x / 100; return s.h <= hMB(x) ? 0 : s.h <= hPB(x) ? 1 : 2; };
  REG['epi-crit'] = {
    title: () => L('얼마나 두껍게 버틸 수 있나', 'How thick can strain hold?'), h: (w) => (narrow(w) ? 396 : 300), st: { x: 30, h: 10 },
    ctl: [{ k: 'x', n: () => L('저마늄 비율', 'Germanium fraction'), min: 10, max: 60, step: 1, f: (s) => s.x.toFixed(0) + '%' }, { k: 'h', n: () => L('SiGe 두께', 'SiGe thickness'), min: 3, max: 120, step: 1, f: (s) => s.h.toFixed(0) + ' nm' }],
    auto(s, t) { s.x = (t % 20) < 10 ? 25 : 45; s.h = Math.round(cyc([5, 70, 5], t, 5)); },
    read(s) { const x = s.x / 100; return [[L('격자 불일치', 'Lattice mismatch'), (fmis(x) * 100).toFixed(2) + '%'], [L('평형 임계 두께', 'Equilibrium limit'), hMB(x).toFixed(0) + ' nm'], [L('준안정 한계', 'Metastable limit'), hPB(x).toFixed(0) + ' nm'], [L('상태', 'State'), [L('안정(변형 유지)', 'Stable, strained'), L('준안정', 'Metastable'), L('전위 발생(완화)', 'Relaxed, dislocated')][state(s)]]]; },
    say: (s) => [L('두께가 평형 임계값보다 얇으면 SiGe가 실리콘 간격에 맞춰 눌린 채 안정하게 자란다.', 'Below the equilibrium limit SiGe grows stably, squeezed to the silicon spacing.'), L('낮은 온도에서 쌓아 버티고 있는 상태이다. 이후의 높은 온도 공정에서 풀릴 수 있다.', 'It holds only because growth was cold. A later hot step can relax it.'), L('쌓인 변형 에너지를 이기지 못해 어긋난 선(전위)이 생기며 힘이 풀린다.', 'The stored strain is too large: misfit dislocations form and release it.')][state(s)],
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), st = state(s), cols = 11, d = nr ? 17 : 19, x0 = nr ? (W - cols * d) / 2 + d / 2 : 36, base = 180, nl = clamp(Math.round(s.h / 12) + 1, 1, 5), stretch = 1 + fmis(s.x / 100) * 4;
      for (let r = 0; r < 3; r++) for (let c = 0; c < cols; c++) { disc(g, x0 + c * d, base - r * d, 5.5, P.n, 0.8); if (c) ln(g, [[x0 + (c - 1) * d + 5, base - r * d], [x0 + c * d - 5, base - r * d]], P.line, 1.4); }
      for (let r = 0; r < nl; r++) { const y = base - (3 + r) * d - (st < 2 ? r * d * (stretch - 1) : 0); for (let c = 0; c < cols; c++) { const rel = st === 2 && r > 0, x = rel ? x0 + (c - (cols - 1) / 2) * d * (1 + (stretch - 1) * 0.6) + (cols - 1) / 2 * d : x0 + c * d; if (rel && (x > x0 + (cols - 1) * d + 8 || x < x0 - 8)) continue; disc(g, x, y, 5.5, hsh(r * 31 + c) < s.x / 100 ? P.e : P.ac, 0.9); ln(g, [[x, y + 5], [x0 + c * d, y + (st < 2 ? d * stretch : d) - 5]], P.line, 1.2); } }
      if (st === 2) [2, 7].forEach((c) => { const x = x0 + c * d + d / 2, y = base - 2.5 * d; ln(g, [[x - 7, y], [x + 7, y]], P.p, 3); ln(g, [[x, y], [x, y - 12]], P.p, 3); });
      tx(g, L('Si 기판', 'Si substrate'), x0 - 6, base + 22, { c: P.n, s: 11, w: 800 }); tx(g, 'SiGe', x0 + (cols - 1) * d, base + 22, { c: P.e, s: 11, w: 800, a: 'right' });
      const a0 = nr ? 44 : 300, a1 = W - (nr ? 12 : 24), b0 = nr ? 228 : 22, b1 = H - 36, X = (x) => mix(a0, a1, (x - 10) / 50), Y = (h) => mix(b1, b0, clamp(Math.log10(h / 3) / Math.log10(400 / 3), 0, 1));
      ln(g, [[a0, b0], [a0, b1], [a1, b1]], P.line, 1.4); [3, 10, 30, 100, 400].forEach((h) => { ln(g, [[a0, Y(h)], [a1, Y(h)]], P.line, 0.8, [3, 4]); tx(g, String(h), a0 - 5, Y(h) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      const mb = [], pb = []; for (let x = 10; x <= 60; x += 2) { mb.push([X(x), Y(hMB(x / 100))]); pb.push([X(x), Y(hPB(x / 100))]); }
      area(g, mb.concat([[a1, b1], [a0, b1]]), P.ok, 0.14); area(g, mb.concat(pb.slice().reverse()), P.e, 0.14); ln(g, mb, P.ok, 2.4); ln(g, pb, P.e, 2.4);
      disc(g, X(s.x), Y(s.h), 6.5, [P.ok, P.e, P.p][st]); ring(g, X(s.x), Y(s.h), 9.5, P.ink, 1.2);
      [10, 20, 30, 40, 50, 60].forEach((x) => tx(g, x + '%', X(x), b1 + 16, { c: P.sub, s: 10.5, a: 'center' })); tx(g, L('두께 (nm)', 'Thickness (nm)'), a0 + 6, b0 - 6, { c: P.sub, s: 11 }); tx(g, L('안정', 'Stable'), a0 + 8, b1 - 8, { c: P.ok, s: 11, w: 800 }); tx(g, L('완화', 'Relaxed'), a1 - 6, b0 + 14, { c: P.p, s: 11, w: 800, a: 'right' }); tx(g, L('Ge 비율', 'Ge fraction'), a1, H - 4, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 에피 4. 선택적 성장 ==========
  const sel = (s) => ({ grow: Math.max(0, 1 - s.hcl / 110), nuc: Math.max(0, 1 - s.hcl / 45) });
  REG['epi-sel'] = {
    title: () => L('실리콘 위에만 쌓기', 'Growing only on silicon'), h: (w) => (narrow(w) ? 222 : 250), st: { hcl: 0 },
    ctl: [{ k: 'hcl', n: () => L('HCl 비율(모형)', 'HCl ratio (model)'), min: 0, max: 100, step: 5, f: (s) => s.hcl.toFixed(0) }],
    auto(s, t) { s.hcl = [0, 25, 60, 90][Math.floor(t / 5) % 4]; },
    read(s) { const q = sel(s); return [[L('실리콘 위 성장 속도', 'Rate on silicon'), (q.grow * 100).toFixed(0) + '%'], [L('산화막 위 결정 씨앗', 'Nuclei on oxide'), q.nuc > 0.5 ? L('많음', 'Many') : q.nuc > 0 ? L('조금', 'A few') : L('없음', 'None')], [L('선택성', 'Selectivity'), q.nuc > 0 ? L('깨짐', 'Lost') : L('확보', 'Held')]]; },
    say: (s) => { const q = sel(s); return q.nuc > 0.5 ? L('염화수소가 없으면 산화막 위에도 작은 결정이 생겨 자란다.', 'Without HCl, small crystals also nucleate and grow on the oxide.') : q.nuc > 0 ? L('염소가 불안정한 씨앗을 깎아 내지만 아직 일부가 남는다.', 'Chlorine etches away unstable nuclei, but some still survive.') : s.hcl > 70 ? L('선택성은 확실하지만 실리콘 위의 성장까지 크게 느려진다.', 'Selectivity is secure, but growth on silicon slows badly too.') : L('산화막 위의 씨앗은 생기는 즉시 깎이고, 실리콘 위의 결정만 자란다.', 'Nuclei on the oxide are etched as soon as they form, and only the crystal on silicon grows.'); },
    draw(g, W, H, s, t, P) {
      const q = sel(s), base = H - 46, x0 = 14, x1 = W - 14, w = x1 - x0, win = [x0 + w * 0.34, x0 + w * 0.66], u = clamp((t % 5) / 4, 0, 1), hh = u * q.grow * 62;
      box(g, x0, base, w, 30, P.n, 0.35, 0); [[x0, win[0]], [win[1], x1]].forEach(([a, b]) => { box(g, a, base - 22, b - a, 22, P.sub, 0.4, 0); });
      if (hh > 1) { area(g, [[win[0], base], [win[0], base - Math.min(hh, 22)], [win[0] + Math.max(0, hh - 22) * 0.5, base - hh], [win[1] - Math.max(0, hh - 22) * 0.5, base - hh], [win[1], base - Math.min(hh, 22)], [win[1], base]], P.e, 0.8); }
      for (let i = 0; i < 16; i++) { const left = i % 2, a = left ? x0 + 8 : win[1] + 8, b = left ? win[0] - 8 : x1 - 8, x = mix(a, b, hsh(i)), r = q.nuc * u * (4 + hsh(i + 3) * 7); if (r > 0.5) disc(g, x, base - 22 - r * 0.5, r, P.e, 0.85); }
      for (let i = 0; i < 14; i++) { const v = (t * 0.5 + hsh(i)) % 1; disc(g, mix(x0 + 10, x1 - 10, hsh(i + 20)), mix(8, base - 70, v), 3.2, P.ac, 0.9); }
      for (let i = 0; i < Math.round(s.hcl / 8); i++) { const v = (t * 0.45 + hsh(i + 60)) % 1; disc(g, mix(x0 + 10, x1 - 10, hsh(i + 70)), mix(base - 30, 10, v), 3.2, P.ok, 0.9); }
      tx(g, L('산화막', 'Oxide'), x0 + 8, base - 7, { c: P.ink, s: 11.5, w: 800 }); tx(g, L('산화막', 'Oxide'), x1 - 8, base - 7, { c: P.ink, s: 11.5, w: 800, a: 'right' }); tx(g, L('Si 기판', 'Si substrate'), W / 2, base + 20, { c: P.ink, s: 11.5, w: 800, a: 'center' });
      tx(g, L('보라: 실리콘 원료 · 초록: 빠져나가는 염화물', 'Violet: Si source · green: chlorides leaving'), W - 10, H - 4, { c: P.sub, s: 10.5, a: 'right' });
    }
  };
})();
