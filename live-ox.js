// 움직이는 그림: 산화 공정 (건식 · 습식 · Deal-Grove · 게이트 산화막 · 소자 격리 · 어닐링) (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, TAU, sci } = LIVE.kit, REG = LIVE.REG;
  const box = (g, x, y, w, h, c, al, r) => { if (w <= 0 || h <= 0) return; rr(g, x, y, w, h, r == null ? 6 : r); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const edge = (g, x, y, w, h, c, lw, r) => { rr(g, x, y, w, h, r == null ? 6 : r); g.strokeStyle = c; g.lineWidth = lw || 1.5; g.stroke(); };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const ring = (g, x, y, r, c, lw) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = lw || 1.4; g.stroke(); };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const pick = (K, t, sec) => K[Math.floor(Math.max(0, t) / sec) % K.length];
  const saw = (t, sec, hold) => clamp((Math.max(0, t) % sec) / (sec - (hold == null ? 1.5 : hold)), 0, 1);
  const narrow = (W) => W < 520;
  const kB = 8.617e-5, nm = (v) => (v < 10 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US')) + ' nm';

  // ---------- Deal-Grove 상수 (1기압). B: µm²/h, B/A: µm/h ----------
  const DG = { dry: { b: 772, eb: 1.23, l: { 111: 6.23e6, 100: 3.71e6 }, el: 2.0 }, wet: { b: 386, eb: 0.78, l: { 111: 1.63e8, 100: 9.7e7 }, el: 2.05 } };
  const dg = (amb, T, o, p) => { const c = DG[amb], K = T + 273.15, B = c.b * Math.exp(-c.eb / (kB * K)) * (p || 1), BA = c.l[o || 100] * Math.exp(-c.el / (kB * K)) * (p || 1); return { B, BA, A: B / BA }; };
  const grow = (c, x0, h) => { const t0 = (x0 * x0 + c.A * x0) / c.B; return (-c.A + Math.sqrt(c.A * c.A + 4 * c.B * (h + t0))) / 2; };   // µm
  const AMB = [['dry', () => L('건식 O₂', 'Dry O₂')], ['wet', () => L('습식 H₂O', 'Wet H₂O')]];

  // 로그/선형 그래프 틀
  function axes(g, P, a) {
    const { x0, x1, y0, y1 } = a;
    (a.xt || []).forEach(([u, s]) => { const x = mix(x0, x1, u); ln(g, [[x, y0], [x, y1]], P.line, 0.8, [3, 4]); tx(g, s, x, y1 + 15, { c: P.sub, s: 10.5, a: 'center' }); });
    (a.yt || []).forEach(([u, s]) => { const y = mix(y1, y0, u); ln(g, [[x0, y], [x1, y]], P.line, 0.8, [3, 4]); tx(g, s, x0 - 5, y + 4, { c: P.sub, s: 10.5, a: 'right' }); });
    ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1.4);
  }

  // ========== 건식 1. 산화막은 실리콘을 먹으며 자란다 ==========
  REG['ox-grow'] = {
    title: () => L('위로 56%, 아래로 44%', 'Up by 56%, down by 44%'), h: (w) => (narrow(w) ? 230 : 260), st: { d: 200, m: 'part' },
    ctl: [{ k: 'm', seg: [['all', () => L('전면 산화', 'Whole wafer')], ['part', () => L('한쪽만 산화', 'One side only')]] }, { k: 'd', n: () => L('산화막 두께', 'Oxide thickness'), min: 0, max: 500, step: 5, f: (s) => s.d.toFixed(0) + ' nm' }],
    auto(s, t) { s.m = pick(['part', 'all'], t, 8); s.d = Math.round(saw(t, 8, 2.5) * 100) * 5; },
    read(s) { return [[L('산화막 두께', 'Oxide'), nm(s.d)], [L('소모한 실리콘', 'Silicon used'), nm(s.d * 0.44)], [L('원래 표면 위', 'Above old surface'), nm(s.d * 0.56)]]; },
    say: (s) => (s.m === 'part' ? L('가린 쪽은 그대로이고, 산화한 쪽은 계면이 아래로 내려가 실리콘에 단차가 남는다.', 'The masked side stays put; on the oxidized side the interface moves down, leaving a step in the silicon.') : L('원래 실리콘 표면(점선)을 기준으로 막의 약 44%가 아래에 묻힌다.', 'About 44% of the film ends up below the original silicon surface (dashed).')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, part = s.m === 'part', mx = part ? mix(x0, x1, 0.42) : x0, y = 112, k = (narrow(W) ? 92 : 112) / 500, up = s.d * 0.56 * k, dn = s.d * 0.44 * k;
      box(g, x0, y, x1 - x0, H - y - 12, P.n, 0.22, 0);
      g.clearRect(mx, y, x1 - mx, dn); box(g, mx, y - up, x1 - mx, up + dn, P.e, 0.5, 0);
      if (part) { box(g, x0, y - 14, mx - x0, 14, P.ac, 0.75, 3); tx(g, L('마스크', 'Mask'), (x0 + mx) / 2, y - 19, { c: P.ac, s: 11.5, w: 800, a: 'center' }); }
      ln(g, [[x0, y], [x1, y]], P.p, 1.5, [6, 4]); tx(g, L('원래 표면', 'Original surface'), x1 - 4, y - up - 8, { c: P.p, s: 11, w: 800, a: 'right' });
      ln(g, [[mx, y + dn], [x1, y + dn]], P.n, 2.2);
      for (let i = 0; i < (narrow(W) ? 14 : 30); i++) { const v = (t * 0.33 + hsh(i)) % 1, x = mix(mx + 8, x1 - 8, hsh(i + 9)); const yy = v < 0.35 ? mix(14, y - up, v / 0.35) : mix(y - up, y + dn, (v - 0.35) / 0.65); disc(g, x, yy, 3.4, P.ok, 0.9); }
      if (up + dn > 20) tx(g, 'SiO₂', x1 - 10, y + (dn - up) / 2 + 4, { c: P.ink, s: 12.5, w: 800, a: 'right' });
      tx(g, L('실리콘', 'Silicon'), W / 2, H - 22, { c: P.n, s: 12.5, w: 800, a: 'center' }); tx(g, 'O₂ ↓', mx + 6, 18, { c: P.ok, s: 12, w: 800 });
    }
  };

  // ========== 건식 2. 두께가 만드는 색 (박막 간섭) ==========
  const SI = [[380, 6.59, 0.86], [400, 5.57, 0.39], [450, 4.67, 0.149], [500, 4.29, 0.073], [550, 4.08, 0.04], [600, 3.95, 0.027], [650, 3.85, 0.017], [700, 3.78, 0.012], [780, 3.70, 0.007]];
  const si = (w) => { let i = 0; while (i < SI.length - 2 && w > SI[i + 1][0]) i++; const a = SI[i], b = SI[i + 1], u = (w - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], u), mix(a[2], b[2], u)]; };
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cd = (a, b) => { const q = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
  const csq = (a) => { const r = Math.hypot(a[0], a[1]); return [Math.sqrt((r + a[0]) / 2), (a[1] < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (r - a[0]) / 2))]; };
  const refl = (w, d, deg) => {
    const n1 = 1.46, s0 = Math.sin(deg * Math.PI / 180), c0 = Math.cos(deg * Math.PI / 180), c1 = Math.sqrt(1 - (s0 / n1) ** 2), N2 = si(w), N2q = cm(N2, N2), u = csq([N2q[0] - s0 * s0, N2q[1]]);
    const ph = 4 * Math.PI * n1 * c1 * d / w, e = [Math.cos(ph), Math.sin(ph)];
    const one = (r01, r12) => { const a = cm(r12, e), num = [r01 + a[0], a[1]], b = [r01 * a[0], r01 * a[1]], den = [1 + b[0], b[1]], q = cd(num, den); return q[0] * q[0] + q[1] * q[1]; };
    const rs = one((c0 - n1 * c1) / (c0 + n1 * c1), cd([n1 * c1 - u[0], -u[1]], [n1 * c1 + u[0], u[1]]));
    const nn = cm(N2q, [c1, 0]), nu = cm([n1, 0], u);
    const rp = one((n1 * c0 - c1) / (n1 * c0 + c1), cd([nn[0] - nu[0], nn[1] - nu[1]], [nn[0] + nu[0], nn[1] + nu[1]]));
    return (rs + rp) / 2;
  };
  const gs = (x, m, a, b) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2);
  const CIE = []; for (let w = 390; w <= 730; w += 10) CIE.push([w, 1.056 * gs(w, 599.8, 37.9, 31) + 0.362 * gs(w, 442, 16, 26.7) - 0.065 * gs(w, 501.1, 20.4, 26.2), 0.821 * gs(w, 568.8, 46.9, 40.5) + 0.286 * gs(w, 530.9, 16.3, 31.1), 1.217 * gs(w, 437, 11.8, 36) + 0.681 * gs(w, 459, 26, 13.8)]);
  const white = CIE.reduce((a, c) => [a[0] + c[1], a[1] + c[2], a[2] + c[3]], [0, 0, 0]);
  const memo = {};
  const color = (d, deg) => {
    const key = d + ':' + deg; if (memo[key]) return memo[key];
    let X = 0, Y = 0, Z = 0; CIE.forEach(([w, x, y, z]) => { const r = refl(w, d, deg); X += r * x; Y += r * y; Z += r * z; });
    X *= 0.9505 / white[0]; Y /= white[1]; Z *= 1.089 / white[2];
    const lin = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
    const gray = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
    return (memo[key] = 'rgb(' + lin.map((v) => { v = clamp((gray + (v - gray) * 1.4) * 1.3, 0, 1); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); }).join(',') + ')');
  };
  REG['ox-color'] = {
    title: () => L('두께에 따라 달라지는 색', 'Color that follows thickness'), h: (w) => (narrow(w) ? 250 : 270), st: { d: 100, a: 0 },
    ctl: [{ k: 'd', n: () => L('산화막 두께', 'Oxide thickness'), min: 0, max: 600, step: 5, f: (s) => s.d.toFixed(0) + ' nm' }, { k: 'a', n: () => L('보는 각도(수직 0°)', 'Viewing angle (0° = straight down)'), min: 0, max: 70, step: 5, f: (s) => s.a.toFixed(0) + '°' }],
    auto(s, t) { s.d = Math.round((0.5 - 0.5 * Math.cos(t * TAU / 24)) * 120) * 5; s.a = 0; },
    read(s) { let lo = 1, wl = 0; for (let w = 400; w <= 700; w += 5) { const r = refl(w, s.d, s.a); if (r < lo) { lo = r; wl = w; } } return [[L('두께', 'Thickness'), nm(s.d)], [L('가장 약하게 반사되는 파장', 'Weakest reflection at'), wl + ' nm'], [L('그 파장의 반사율', 'Reflectance there'), (lo * 100).toFixed(0) + '%']]; },
    say: (s) => (s.d < 25 ? L('아주 얇은 막은 색 변화가 거의 없어 맨 실리콘처럼 회색으로 보인다.', 'A very thin film barely shifts the color, so it looks gray like bare silicon.') : s.a > 20 ? L('비스듬히 보면 막 속의 광로가 달라져 같은 두께도 다른 색이 된다.', 'Tilting changes the optical path inside the film, so the same thickness shows a different color.') : L('막 위와 아래에서 반사한 빛이 겹치며 특정 파장이 약해지고, 남은 빛이 색으로 보인다.', 'Light reflected from the top and bottom of the film interferes, cancelling some wavelengths; the rest gives the color.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), R = nr ? 56 : 66, cx = nr ? W / 2 : W * 0.26, cy = R + 10, d = Math.round(s.d / 5) * 5;
      disc(g, cx, cy, R, color(d, s.a)); ring(g, cx, cy, R, P.line, 1.5);
      const sx = 14, sw = W - 28, sy = H - 44, n = 120;
      for (let i = 0; i < n; i++) { g.fillStyle = color(i * 5, s.a); g.fillRect(sx + sw * i / n, sy, sw / n + 0.6, 22); }
      const mx = sx + sw * s.d / 600; ln(g, [[mx, sy - 6], [mx, sy + 28]], P.ink, 2.2);
      [0, 100, 200, 300, 400, 500, 600].forEach((v) => tx(g, String(v), clamp(sx + sw * v / 600, sx + 5, sx + sw - 10), sy + 38, { c: P.sub, s: 10.5, a: 'center' }));
      if (!nr) { const px = W * 0.5, pw = W * 0.46, y0 = 22, y1 = 128; axes(g, P, { x0: px, x1: px + pw, y0, y1, xt: [[0, '400'], [0.5, '550'], [1, '700 nm']], yt: [[0.25, '10%'], [0.75, '30%']] }); const pts = []; for (let w = 400; w <= 700; w += 5) pts.push([px + pw * (w - 400) / 300, mix(y1, y0, clamp(refl(w, s.d, s.a) / 0.4, 0, 1))]); ln(g, pts, P.ac, 2.4); tx(g, L('파장별 반사율', 'Reflectance by wavelength'), px + pw, 14, { c: P.sub, s: 11, a: 'right' }); }
      tx(g, L('계산한 근사색', 'Computed, approximate'), cx, cy + R + 16, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 건식 3. 염소와 이동성 이온 ==========
  const COX = 3.9 * 8.854e-14 / 2e-6, dvth = (s) => (s.v === 'p' ? -1.602e-19 * s.n * (s.h === 'on' ? 0.1 : 1) * 1e10 / COX : 0);
  REG['ox-ion'] = {
    title: () => L('움직이는 이온과 문턱 전압', 'Mobile ions and threshold voltage'), h: (w) => (narrow(w) ? 240 : 260), st: { v: 'p', n: 30, h: 'off', y: 0.5 },
    ctl: [{ k: 'v', seg: [['p', () => L('게이트 +', 'Gate +')], ['m', () => L('게이트 −', 'Gate −')]] }, { k: 'h', seg: [['off', () => L('O₂만', 'O₂ only')], ['on', () => L('염소 첨가', 'With chlorine')]] }, { k: 'n', n: () => L('Na⁺ 오염량', 'Na⁺ contamination'), min: 5, max: 80, step: 5, f: (s) => (s.n / 10).toFixed(1) + '×10¹¹ cm⁻²' }],
    auto(s, t) { s.v = pick(['p', 'm'], t, 4); s.h = pick(['off', 'off', 'on', 'on'], t, 4); },
    read(s) { return [[L('이온이 모인 곳', 'Ions sit near'), s.v === 'p' ? L('실리콘 계면', 'Si interface') : L('게이트 쪽', 'Gate side')], [L('움직일 수 있는 이온', 'Free ions'), s.h === 'on' ? L('약 10%(가정)', 'About 10% (assumed)') : L('전부', 'All')], [L('문턱 전압 변화(20 nm 막)', 'Vth shift (20 nm film)'), dvth(s).toFixed(2) + ' V']]; },
    say: (s) => (s.h === 'on' ? L('염소가 계면 근처에서 나트륨을 붙잡으면 전압을 바꿔도 문턱 전압이 거의 흔들리지 않는다.', 'Chlorine pins sodium near the interface, so switching the bias barely moves the threshold.') : s.v === 'p' ? L('게이트의 양전압이 Na⁺를 실리콘 쪽으로 민다. 채널이 더 쉽게 켜진다.', 'A positive gate pushes Na⁺ toward the silicon, so the channel turns on more easily.') : L('음전압이면 이온이 게이트 쪽으로 끌려가 채널에는 영향이 거의 없다.', 'A negative gate pulls the ions to the gate side, where they barely affect the channel.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, ya = 44, yb = H - 58;
      box(g, x0, 14, x1 - x0, ya - 14, P.ac, 0.6, 6); box(g, x0, ya, x1 - x0, yb - ya, P.e, 0.18, 0); box(g, x0, yb, x1 - x0, H - yb - 10, P.n, 0.25, 6);
      tx(g, L('게이트 ', 'Gate ') + (s.v === 'p' ? '+' : '−'), W / 2, 34, { c: P.bg, s: 13, w: 800, a: 'center' }); tx(g, L('실리콘', 'Silicon'), W / 2, H - 20, { c: P.n, s: 12.5, w: 800, a: 'center' }); tx(g, 'SiO₂', x0 + 8, (ya + yb) / 2 + 4, { c: P.e, s: 12, w: 800 });
      s.y += ((s.v === 'p' ? 1 : 0) - s.y) * 0.05;
      const n = Math.round(s.n / 2), cl = s.h === 'on', cols = narrow(W) ? 20 : 40;
      if (cl) for (let i = 0; i < cols; i++) { const x = mix(x0 + 48, x1 - 12, i / (cols - 1)); tx(g, 'Cl', x, yb - 3, { c: P.ok, s: 10, w: 800, a: 'center' }); }
      for (let i = 0; i < n; i++) { const trap = cl && i % 10 !== 0, x = mix(x0 + 52, x1 - 16, hsh(i * 3 + 1)), y = trap ? yb - 20 - hsh(i) * 5 : mix(ya + 12 + hsh(i) * 20, yb - 12 - hsh(i + 4) * 20, s.y) + Math.sin(t * 2 + i) * 3; disc(g, x, y, 7, P.p, trap ? 0.55 : 1); tx(g, '+', x, y + 3.8, { c: P.bg, s: 11, w: 800, a: 'center' }); }
      tx(g, 'Na⁺', x1 - 6, ya + 14, { c: P.p, s: 11.5, w: 800, a: 'right' });
    }
  };

  // ========== 습식 1. 녹는 양이 다르다 ==========
  REG['ox-solub'] = {
    title: () => L('산화막에 녹는 산화제의 양', 'How much oxidant dissolves in the oxide'), h: (w) => (narrow(w) ? 250 : 270), st: { p: 1 },
    ctl: [{ k: 'p', n: () => L('산화제 압력', 'Oxidant pressure'), min: 1, max: 5, step: 0.5, f: (s) => s.p.toFixed(1) + L('기압', ' atm') }],
    auto(s, t) { s.p = pick([1, 2, 3, 5], t, 4); },
    read(s) { const b = dg('wet', 1000, 100, 1).B / dg('dry', 1000, 100, 1).B; return [[L('O₂ 용해 농도', 'Dissolved O₂'), sci(5.2e16 * s.p) + ' cm⁻³'], [L('H₂O 용해 농도', 'Dissolved H₂O'), sci(3e19 * s.p) + ' cm⁻³'], [L('포물선 상수 비(습/건)', 'B ratio (wet/dry)'), '≈ ' + Math.round(b) + L('배', '×')]]; },
    say: (s) => (s.p > 1 ? L('압력을 높이면 녹는 양이 비례해 늘고, 그만큼 계면에 닿는 산화제가 많아진다.', 'Dissolved concentration rises in proportion to pressure, and so does the supply to the interface.') : L('1000 ℃, 1기압에서 수증기는 산소보다 약 600배 많이 녹는다. 확산은 오히려 느리지만 양의 차이가 훨씬 크다.', 'At 1000 °C and 1 atm, steam dissolves about 600 times more than O₂. It diffuses more slowly, but the supply gap is far larger.')),
    draw(g, W, H, s, t, P) {
      const gap = 12, bw = (W - 28 - gap) / 2, y0 = 34, y1 = H - 40;
      [[L('건식: O₂', 'Dry: O₂'), Math.round(s.p), P.ok, 46], [L('습식: H₂O', 'Wet: H₂O'), Math.round(577 * s.p), P.n, 12]].forEach(([n, c, col, sp], k) => {
        const x = 14 + k * (bw + gap); box(g, x, y0, bw, y1 - y0, P.e, 0.14, 8); box(g, x, y1, bw, 14, P.n, 0.4, 3);
        tx(g, n, x + bw / 2, 22, { c: col, s: 13, w: 800, a: 'center' }); tx(g, L('산화막', 'Oxide'), x + 8, y0 + 15, { c: P.sub, s: 10.5 }); tx(g, 'Si', x + bw / 2, y1 + 11, { c: P.ink, s: 10.5, w: 800, a: 'center' });
        g.fillStyle = col;
        for (let i = 0; i < c; i++) { const v = (hsh(i * 2 + k) + t * sp / 260) % 1, X = x + 6 + hsh(i * 5 + 3) * (bw - 12); if (c < 20) disc(g, X, mix(y0 + 22, y1 - 6, v), 4.4, col); else { g.globalAlpha = 0.85; g.fillRect(X, mix(y0 + 2, y1 - 3, v), 2, 2); g.globalAlpha = 1; } }
      });
      tx(g, L('점 하나의 수는 두 상자에서 같다', 'One dot means the same amount in both boxes'), W / 2, H - 8, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 습식 2. 두 방식의 속도 ==========
  REG['ox-race'] = {
    title: () => L('같은 시간, 다른 두께', 'Same time, different thickness'), h: (w) => (narrow(w) ? 240 : 280), st: { T: 1000, h: 1, o: '100' },
    ctl: [{ k: 'o', seg: [['100', () => '(100)'], ['111', () => '(111)']] }, { k: 'T', n: () => L('온도', 'Temperature'), min: 800, max: 1200, step: 10, f: (s) => s.T.toFixed(0) + ' ℃' }, { k: 'h', n: () => L('산화 시간', 'Oxidation time'), min: 0.1, max: 4, step: 0.1, f: (s) => s.h.toFixed(1) + L('시간', ' h') }],
    auto(s, t) { s.T = pick([1000, 900, 1100], t, 6); s.h = Math.max(0.1, Math.round(saw(t, 6, 1.5) * 40) / 10); s.o = '100'; },
    read(s) { const d = grow(dg('dry', s.T, s.o), 0, s.h), w = grow(dg('wet', s.T, s.o), 0, s.h); return [[L('건식', 'Dry'), nm(d * 1000)], [L('습식', 'Wet'), nm(w * 1000)], [L('두께 비', 'Ratio'), (w / d).toFixed(1) + L('배', '×')]]; },
    say: (s) => (s.T < 870 ? L('온도가 낮으면 두 방식 모두 매우 느리다. 그래도 습식이 훨씬 앞선다.', 'At low temperature both crawl, and wet is still far ahead.') : L('습식은 짧은 시간에 두꺼워지고, 건식은 천천히 자란다. 모델 값이라서 아주 얇은 건식 막은 실제로 이보다 두껍게 자란다.', 'Wet builds thickness quickly while dry creeps. These are model values: very thin dry films actually grow thicker than this.')),
    draw(g, W, H, s, t, P) {
      const x0 = 46, x1 = W - 14, y0 = 20, y1 = H - 30, cd = dg('dry', s.T, s.o), cw = dg('wet', s.T, s.o), top = Math.max(0.1, grow(cw, 0, 4)), step = top > 1.5 ? 0.5 : top > 0.6 ? 0.2 : top > 0.25 ? 0.1 : 0.05, yt = [];
      for (let v = 0; v <= top + 1e-9; v += step) yt.push([v / top, String(Math.round(v * 1000))]);
      axes(g, P, { x0, x1, y0, y1, xt: [[0.25, '1'], [0.5, '2'], [0.75, '3'], [1, '4 h']], yt });
      [[cw, 0, P.n, L('습식', 'Wet')], [cd, 0, P.ok, L('건식', 'Dry')]].forEach(([c, xi, col, n]) => { const p = []; for (let i = 0; i <= 80; i++) p.push([mix(x0, x1, i / 80), mix(y1, y0, clamp(grow(c, xi, i / 20) / top, 0, 1))]); ln(g, p, col, 2.6); const y = mix(y1, y0, clamp(grow(c, xi, s.h) / top, 0, 1)); disc(g, mix(x0, x1, s.h / 4), y, 5.5, col); tx(g, n, x1 - 4, clamp(p[80][1] - 8, 14, y1 - 8), { c: col, s: 12, w: 800, a: 'right' }); });
      tx(g, L('두께 (nm)', 'Thickness (nm)'), x0 + 4, 12, { c: P.sub, s: 11 });
    }
  };

  // ========== 습식 3. 건식–습식–건식: 먼저 자란 막이 위로 간다 ==========
  const dwd = (s) => { const c1 = dg('dry', 1000, 100), cw = dg('wet', 1000, 100), a = grow(c1, 0.025, s.a / 60), b = grow(cw, a, s.w / 60), c = grow(c1, b, s.b / 60); return [a, b - a, c - b]; };
  REG['ox-dwd'] = {
    title: () => L('먼저 키운 막은 표면 쪽에 남는다', 'The first oxide stays on top'), h: (w) => (narrow(w) ? 270 : 290), st: { a: 20, w: 20, b: 20, u: 1 },
    ctl: [{ k: 'u', n: () => L('진행', 'Progress'), min: 0, max: 1, step: 0.01, f: (s) => [L('첫 건식', 'First dry'), L('습식', 'Wet'), L('마지막 건식', 'Last dry')][Math.min(2, Math.floor(s.u * 3))] }, { k: 'w', n: () => L('습식 시간', 'Wet time'), min: 5, max: 60, step: 5, f: (s) => s.w.toFixed(0) + L('분', ' min') }],
    auto(s, t) { s.u = Math.round(saw(t, 9, 2.5) * 100) / 100; s.w = 20; },
    read(s) { const [a, b, c] = dwd(s); return [[L('표면 쪽(첫 건식)', 'Top (first dry)'), nm(a * 1000)], [L('가운데(습식)', 'Middle (wet)'), nm(b * 1000)], [L('계면 쪽(마지막 건식)', 'Interface (last dry)'), nm(c * 1000)]]; },
    say: (s) => (s.u < 0.34 ? L('건식으로 얇게 시작한다. 이 층은 뒤에 표면 쪽으로 밀려 올라간다.', 'A thin dry oxide comes first. It will end up at the surface.') : s.u < 0.67 ? L('새 산화막은 계면에서 생기므로 습식으로 자란 층은 첫 층 아래에 놓인다.', 'New oxide forms at the interface, so the wet-grown layer appears under the first one.') : L('마지막 건식 층이 실리콘과 맞닿는다. 계면 품질은 이 단계가 정한다.', 'The last dry layer touches the silicon, so this step sets the interface quality.')),
    draw(g, W, H, s, t, P) {
      const [a, b, c] = dwd(s), u = s.u * 3, k = [clamp(u, 0, 1), clamp(u - 1, 0, 1), clamp(u - 2, 0, 1)], th = [a * k[0], b * k[1], c * k[2]], nr = narrow(W);
      const max = dwd({ a: 20, w: 60, b: 20 }).reduce((p, q) => p + q, 0), sc = 100 / max, x0 = 14, x1 = W - (nr ? 14 : 150), yi = 156;
      const hs = th.map((v, i) => (i === 1 ? v * sc : k[i] * Math.max(20, v * sc))), ys = yi - (hs[0] + hs[1] + hs[2]) * 0.56, cols = [P.ok, P.n, P.ac], names = [L('첫 건식', 'First dry'), L('습식', 'Wet'), L('마지막 건식', 'Last dry')];
      let y = ys; hs.forEach((h, i) => { box(g, x0, y, x1 - x0, h, cols[i], 0.6, 0); if (h > 14) tx(g, names[i], x0 + 10, y + h / 2 + 4, { c: P.ink, s: 11.5, w: 800 }); y += h; });
      box(g, x0, y, x1 - x0, H - y - 26, P.sub, 0.28, 0); tx(g, L('실리콘', 'Silicon'), (x0 + x1) / 2, H - 34, { c: P.ink, s: 12, w: 800, a: 'center' });
      const now = Math.min(2, Math.floor(u)); if (s.u < 1) for (let i = 0; i < 10; i++) { const v = (t * 0.6 + hsh(i)) % 1; disc(g, mix(x0 + 90, x1 - 10, hsh(i + 3)), mix(12, y, v), 3.2, cols[now], 0.95); }
      ln(g, [[x0, y], [x1, y]], P.e, 2.4);
      if (!nr) { tx(g, L('← 표면', '← surface'), x1 + 8, ys + 10, { c: P.sub, s: 11 }); tx(g, L('← 새 막이 생기는 계면', '← growth front'), x1 + 8, y + 4, { c: P.e, s: 11, w: 800 }); }
      tx(g, L('1000 ℃ · 건식 각 20분 · 건식 층은 과장', '1000 °C · dry 20 min each · dry layers enlarged'), W / 2, H - 8, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== Deal-Grove 1. 산화제의 농도 분포 ==========
  const flux = (s) => { const c = dg(s.m, s.T, 100), half = c.A / 2, x = s.x / 1000, ci = 1 / (1 + x / half); return { c, ci, half: half * 1000, rate: c.B / (c.A + 2 * x) * 1000 }; };
  REG['dg-flux'] = {
    title: () => L('확산과 반응의 줄다리기', 'Diffusion versus reaction'), h: (w) => (narrow(w) ? 250 : 280), st: { x: 50, T: 1000, m: 'dry' },
    ctl: [{ k: 'm', seg: AMB }, { k: 'x', n: () => L('지금까지 자란 두께', 'Oxide grown so far'), min: 5, max: 800, step: 5, f: (s) => s.x.toFixed(0) + ' nm' }, { k: 'T', n: () => L('온도', 'Temperature'), min: 800, max: 1200, step: 10, f: (s) => s.T.toFixed(0) + ' ℃' }],
    auto(s, t) { s.m = 'dry'; s.T = 1000; s.x = Math.max(5, Math.round(saw(t, 9, 2) * 160) * 5); },
    read(s) { const f = flux(s); return [[L('계면의 산화제 농도', 'Oxidant at interface'), L('녹은 농도의 ', '') + (f.ci * 100).toFixed(0) + '%' + L('', ' of C*')], [L('속도를 정하는 쪽', 'Limited by'), f.ci > 0.6 ? L('계면 반응', 'Reaction') : f.ci < 0.4 ? L('확산', 'Diffusion') : L('둘 다', 'Both')], [L('지금의 성장 속도', 'Growth rate now'), f.rate.toFixed(f.rate < 10 ? 1 : 0) + ' nm/h']]; },
    say: (s) => { const f = flux(s); return f.ci > 0.6 ? L('막이 얇아 산화제가 계면까지 넉넉히 도착한다. 반응 속도가 전체를 정한다.', 'The film is thin, so oxidant reaches the interface easily and the reaction sets the pace.') : f.ci < 0.4 ? L('막이 두꺼워 건너오는 양이 적다. 계면에 온 산화제는 곧바로 반응해 버린다.', 'The film is thick and little gets across; whatever arrives reacts at once.') : L('확산과 반응이 비슷하게 맞서는 두께이다.', 'Here diffusion and reaction matter about equally.'); },
    draw(g, W, H, s, t, P) {
      const f = flux(s), nr = narrow(W), gx = nr ? 56 : 120, x1 = W - (nr ? 50 : 100), y0 = 40, y1 = H - 44, w = mix(36, x1 - gx, clamp(s.x / 800, 0, 1)), ix = gx + w, Y = (v) => mix(y1, y0, v);
      box(g, 8, y0, gx - 8, y1 - y0, P.ok, 0.12, 0); box(g, gx, y0, w, y1 - y0, P.e, 0.16, 0); box(g, ix, y0, W - 8 - ix, y1 - y0, P.n, 0.22, 0);
      tx(g, L('기체', 'Gas'), (8 + gx) / 2, y1 + 17, { c: P.ok, s: 11.5, w: 800, a: 'center' }); tx(g, 'SiO₂', gx + w / 2, y1 + 17, { c: P.e, s: 11.5, w: 800, a: 'center' }); tx(g, 'Si', (ix + W - 8) / 2, y1 + 17, { c: P.n, s: 11.5, w: 800, a: 'center' });
      ln(g, [[8, Y(1)], [gx, Y(1)], [ix, Y(f.ci)]], P.ac, 2.8); disc(g, gx, Y(1), 5, P.ac); disc(g, ix, Y(f.ci), 5, P.p);
      tx(g, 'C*', gx - 6, Y(1) - 8, { c: P.ac, s: 12, w: 800, a: 'right' }); tx(g, 'C_{i}', ix + 9, clamp(Y(f.ci) + 4, y0 + 12, y1 - 4), { c: P.p, s: 13, w: 800 });
      const n = Math.round(mix(3, 24, clamp(f.rate / flux({ m: s.m, T: s.T, x: 5 }).rate, 0, 1)));
      for (let i = 0; i < n; i++) { const v = (t * 0.28 + i / n) % 1, x = mix(12, ix, v), c = x < gx ? 1 : mix(1, f.ci, (x - gx) / w); disc(g, x, mix(y1 - 8, Y(c) + 8, hsh(i + 2)), 3.4, P.ok, 0.9); }
      tx(g, L('산화제 농도', 'Oxidant concentration'), 10, 14, { c: P.sub, s: 11 }); tx(g, L('두께 ', 'x = ') + s.x.toFixed(0) + ' nm', W - 10, 14, { c: P.ink, s: 12, w: 800, a: 'right' });
    }
  };

  // ========== Deal-Grove 2. 직선에서 제곱근으로 ==========
  const span = [0.01, 100], lg = (v, a, b) => Math.log(v / a) / Math.log(b / a);
  REG['dg-curve'] = {
    title: () => L('직선에서 제곱근으로', 'From linear to square root'), h: (w) => (narrow(w) ? 250 : 300), st: { m: 'dry', T: 1000, h: 1 },
    ctl: [{ k: 'm', seg: AMB }, { k: 'T', n: () => L('온도', 'Temperature'), min: 800, max: 1200, step: 10, f: (s) => s.T.toFixed(0) + ' ℃' }, { k: 'h', n: () => L('산화 시간', 'Time'), min: -2, max: 2, step: 0.05, f: (s) => { const v = 10 ** s.h; return v < 1 ? (v * 60).toFixed(v * 60 < 10 ? 1 : 0) + L('분', ' min') : v.toFixed(v < 10 ? 1 : 0) + L('시간', ' h'); } }],
    auto(s, t) { s.m = pick(['dry', 'wet'], t, 9); s.T = 1000; s.h = Math.round((-2 + 4 * saw(t, 9, 1.5)) * 20) / 20; },
    read(s) { const c = dg(s.m, s.T, 100), x = grow(c, 0, 10 ** s.h), slope = (x + c.A) / (2 * x + c.A); return [[L('두께', 'Thickness'), nm(x * 1000)], ['A', nm(c.A * 1000)], ['B', (c.B < 0.01 ? c.B.toFixed(4) : c.B.toFixed(3)) + ' µm²/h'], [L('기울기(지수)', 'Slope (exponent)'), slope.toFixed(2)]]; },
    say: (s) => { const c = dg(s.m, s.T, 100), x = grow(c, 0, 10 ** s.h), k = (x + c.A) / (2 * x + c.A); return k > 0.85 ? L('기울기가 1에 가깝다. 시간을 두 배로 하면 두께도 거의 두 배가 되는 선형 영역이다.', 'Slope near 1: doubling time nearly doubles thickness. This is the linear regime.') : k < 0.62 ? L('기울기가 0.5에 가깝다. 두께를 두 배로 하려면 시간이 네 배 가까이 드는 포물선 영역이다.', 'Slope near 0.5: doubling thickness takes about four times as long. This is the parabolic regime.') : L('두 영역 사이이다. 직선 점선과 제곱근 점선 어느 쪽에도 딱 붙지 않는다.', 'In between: the curve hugs neither the linear nor the square-root guide.'); },
    draw(g, W, H, s, t, P) {
      const x0 = 46, x1 = W - 22, y0 = 20, y1 = H - 30, c = dg(s.m, s.T, 100), Y = (um) => mix(y1, y0, clamp(lg(um * 1000, 0.3, 10000), 0, 1)), X = (h) => mix(x0, x1, lg(h, span[0], span[1]));
      axes(g, P, { x0, x1, y0, y1, xt: [[0, '0.01'], [0.25, '0.1'], [0.5, '1'], [0.75, '10'], [1, '100 h']], yt: [[lg(1, 0.3, 10000), '1'], [lg(10, 0.3, 10000), '10'], [lg(100, 0.3, 10000), '100'], [lg(1000, 0.3, 10000), '1000']] });
      const line = (f) => { const p = []; for (let i = 0; i <= 90; i++) { const h = span[0] * (span[1] / span[0]) ** (i / 90), v = f(h) * 1000; if (v >= 0.3 && v <= 10000) p.push([X(h), Y(f(h))]); } return p; };
      ln(g, line((h) => c.BA * h), P.n, 1.5, [6, 4]); ln(g, line((h) => Math.sqrt(c.B * h)), P.p, 1.5, [6, 4]); ln(g, line((h) => grow(c, 0, h)), P.ac, 2.8);
      disc(g, X(10 ** s.h), Y(grow(c, 0, 10 ** s.h)), 5.5, P.ac);
      tx(g, L('두께 (nm, 로그)', 'Thickness (nm, log)'), x0 + 4, 12, { c: P.sub, s: 11 }); tx(g, '(B/A)·t', x1 - 4, y1 - 24, { c: P.n, s: 11.5, w: 800, a: 'right' }); tx(g, '√(B·t)', x1 - 4, y1 - 8, { c: P.p, s: 11.5, w: 800, a: 'right' });
    }
  };

  // ========== Deal-Grove 3. 온도에 대한 민감도 ==========
  REG['dg-arr'] = {
    title: () => L('시간보다 온도가 예민하다', 'Temperature bites harder than time'), h: (w) => (narrow(w) ? 240 : 270), st: { m: 'dry', T: 1000, h: 1 },
    ctl: [{ k: 'm', seg: AMB }, { k: 'T', n: () => L('온도', 'Temperature'), min: 800, max: 1200, step: 10, f: (s) => s.T.toFixed(0) + ' ℃' }, { k: 'h', n: () => L('산화 시간', 'Time'), min: 0.25, max: 4, step: 0.25, f: (s) => s.h.toFixed(2) + L('시간', ' h') }],
    auto(s, t) { s.m = 'dry'; s.h = 1; s.T = 800 + Math.round(saw(t, 10, 2) * 40) * 10; },
    read(s) { const c = dg(s.m, s.T, 100), x = grow(c, 0, s.h); return [['B/A', (c.BA * 1000).toFixed(c.BA < 0.01 ? 1 : 0) + ' nm/h'], ['B', c.B.toFixed(c.B < 0.01 ? 4 : 3) + ' µm²/h'], [L('온도 +10 ℃ → 두께', 'Temp +10 °C → thickness'), '+' + ((grow(dg(s.m, s.T + 10, 100), 0, s.h) / x - 1) * 100).toFixed(1) + '%'], [L('시간 +1% → 두께', 'Time +1% → thickness'), '+' + ((grow(c, 0, s.h * 1.01) / x - 1) * 100).toFixed(1) + '%']]; },
    say: () => L('속도 상수는 온도에 지수적으로 커진다. 로그 눈금에서 직선이 되며, 기울기가 활성화 에너지이다.', 'The rate constants grow exponentially with temperature: straight lines on a log scale, with slopes set by the activation energies.'),
    draw(g, W, H, s, t, P) {
      const x0 = 46, x1 = W - 24, y0 = 20, y1 = H - 30, X = (T) => mix(x0, x1, (1 / (T + 273.15) - 1 / 1473.15) / (1 / 1073.15 - 1 / 1473.15)), Y = (v) => mix(y1, y0, clamp(lg(v, 1e-4, 20), 0, 1));
      axes(g, P, { x0, x1, y0, y1, xt: [1200, 1100, 1000, 900, 800].map((T) => [(X(T) - x0) / (x1 - x0), T + '℃']), yt: [1e-3, 1e-2, 1e-1, 1, 10].map((v) => [lg(v, 1e-4, 20), String(v)]) });
      [['B', P.p, L('B (µm²/h): 확산', 'B (µm²/h): diffusion')], ['BA', P.n, L('B/A (µm/h): 반응', 'B/A (µm/h): reaction')]].forEach(([k, col, n], i) => { const p = []; for (let T = 800; T <= 1200; T += 20) p.push([X(T), Y(dg(s.m, T, 100)[k])]); ln(g, p, col, 2.6); disc(g, X(s.T), Y(dg(s.m, s.T, 100)[k]), 5.5, col); tx(g, n, x0 + 8, y1 - 26 + i * 16, { c: col, s: 11.5, w: 800 }); });
      ln(g, [[X(s.T), y0], [X(s.T), y1]], P.ac, 1.2, [4, 4]); tx(g, L('왼쪽일수록 고온', 'Hotter to the left'), x1, 12, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 게이트 산화막 1. 얇아지면 새는 전류 ==========
  const leak = (t) => 10 ** ((2 - t) / 0.2), cox = (t) => 3.9 * 8.854e-14 / (t * 1e-7) * 1e6;
  REG['gox-leak'] = {
    title: () => L('얇을수록 세지만, 샌다', 'Thinner is stronger, and leakier'), h: (w) => (narrow(w) ? 240 : 260), st: { d: 2 },
    ctl: [{ k: 'd', n: () => L('SiO₂ 두께', 'SiO₂ thickness'), min: 1, max: 4, step: 0.1, f: (s) => s.d.toFixed(1) + ' nm' }],
    auto(s, t) { s.d = Math.round((2.5 + 1.5 * Math.cos(t * TAU / 12)) * 10) / 10; },
    read(s) { const r = leak(s.d); return [[L('단위 면적 용량', 'Capacitance'), cox(s.d).toFixed(2) + ' µF/cm²'], [L('누설(2 nm 대비, 근사)', 'Leakage vs 2 nm (approx.)'), r >= 1 ? sci(r) + L('배', '×') : '1/' + sci(1 / r)]]; },
    say: (s) => (s.d <= 1.5 ? L('원자 몇 층 두께에서는 전자가 막을 그대로 건넌다. 누설과 발열이 감당하기 어려워진다.', 'A few atomic layers thick, electrons tunnel straight through; leakage and heat become unmanageable.') : s.d >= 3 ? L('누설은 작지만 게이트가 채널을 제어하는 힘이 약하다.', 'Leakage is small but the gate’s grip on the channel is weak.') : L('0.2 nm 얇아질 때마다 누설이 약 10배 늘고, 용량은 약 10% 늘 뿐이다.', 'Each 0.2 nm thinner multiplies leakage about tenfold while adding only about 10% capacitance.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), x0 = 14, x1 = nr ? W * 0.66 : W * 0.7, ym = 120, th = s.d * 26;
      const ya = ym - th / 2, yb = ym + th / 2;
      box(g, x0, 22, x1 - x0, ya - 22, P.ac, 0.55, 6); box(g, x0, ya, x1 - x0, th, P.e, 0.22, 0); box(g, x0, yb, x1 - x0, H - yb - 10, P.n, 0.22, 6);
      for (let y = ya + 6; y < yb; y += 6.5) for (let x = x0 + 8; x < x1 - 4; x += 13) disc(g, x, y, 1.6, P.e, 0.7);
      tx(g, L('게이트', 'Gate'), x0 + 10, 40, { c: P.bg, s: 12.5, w: 800 }); tx(g, L('채널(실리콘)', 'Channel (silicon)'), x0 + 10, H - 20, { c: P.n, s: 12, w: 800 }); tx(g, 'SiO₂ ' + s.d.toFixed(1) + ' nm', x1 - 8, H - 20, { c: P.ink, s: 12, w: 800, a: 'right' });
      const rate = clamp((Math.log10(leak(s.d)) + 10) / 15, 0.02, 1), n = Math.round(30 * rate);
      for (let i = 0; i < n; i++) { const v = (t * 0.55 + hsh(i)) % 1, x = mix(x0 + 14, x1 - 14, hsh(i + 30)); disc(g, x, mix(yb + 24, ya - 22, v), 3.6, P.n); }
      const bx = x1 + 16, bw = (W - bx - 14 - 10) / 2, base = H - 30, hmax = base - 40;
      [[L('용량', 'C'), clamp(cox(s.d) / cox(1), 0.02, 1), P.ac, ''], [L('누설', 'Leak'), clamp((Math.log10(leak(s.d)) + 10) / 15, 0.02, 1), P.p, L('(로그)', '(log)')]].forEach(([n2, v, col, sub], i) => { const x = bx + i * (bw + 10); box(g, x, 40, bw, hmax, P.soft, 1, 4); box(g, x, base - hmax * v, bw, hmax * v, col, 0.85, 4); tx(g, n2, x + bw / 2, base + 14, { c: col, s: 11.5, w: 800, a: 'center' }); if (sub) tx(g, sub, x + bw / 2, base + 26, { c: P.sub, s: 9.5, a: 'center' }); });
    }
  };

  // ========== 게이트 산화막 2. High-k와 EOT ==========
  const HK = { sio2: [3.9, 'SiO₂'], al: [9, 'Al₂O₃'], hf: [22, 'HfO₂'] };
  const eot = (s) => s.il + s.d * 3.9 / HK[s.m][0];
  REG['gox-hik'] = {
    title: () => L('두껍지만 얇은 것처럼', 'Thick on paper, thin in effect'), h: (w) => (narrow(w) ? 240 : 260), st: { m: 'hf', d: 2.5, il: 0.5 },
    ctl: [{ k: 'm', seg: [['sio2', () => 'SiO₂'], ['al', () => 'Al₂O₃'], ['hf', () => 'HfO₂']] }, { k: 'd', n: () => L('막의 실제 두께', 'Physical thickness'), min: 1, max: 6, step: 0.1, f: (s) => s.d.toFixed(1) + ' nm' }, { k: 'il', n: () => L('계면 SiO₂ 층', 'Interfacial SiO₂'), min: 0, max: 1, step: 0.1, f: (s) => s.il.toFixed(1) + ' nm' }],
    auto(s, t) { s.m = pick(['sio2', 'al', 'hf'], t, 4); s.d = 2.5; s.il = s.m === 'sio2' ? 0 : 0.5; },
    read(s) { return [[L('비유전율 k', 'Dielectric constant k'), String(HK[s.m][0])], [L('실제 총 두께', 'Total physical'), nm(s.il + s.d)], ['EOT', eot(s).toFixed(2) + ' nm'], [L('용량', 'Capacitance'), cox(eot(s)).toFixed(2) + ' µF/cm²']]; },
    say: (s) => (s.m === 'sio2' ? L('SiO₂는 실제 두께가 곧 전기적 두께이다.', 'For SiO₂ the physical thickness is the electrical thickness.') : L('k가 큰 막은 두꺼워서 터널링이 줄지만, 전기적으로는 훨씬 얇은 SiO₂처럼 행동한다. 계면층은 EOT에 그대로 더해진다.', 'A high-k film is thick enough to curb tunneling yet acts like much thinner SiO₂. The interfacial layer adds to EOT in full.')),
    draw(g, W, H, s, t, P) {
      const gap = 14, bw = (W - 28 - gap) / 2, base = H - 52, sc = 20;
      [[L('실제 두께', 'As built'), s.il, s.d], [L('전기적으로는 (EOT)', 'Electrically (EOT)'), s.il, s.d * 3.9 / HK[s.m][0]]].forEach(([n, il, d], k) => {
        const x = 14 + k * (bw + gap), h1 = il * sc, h2 = d * sc;
        box(g, x, base, bw, 22, P.n, 0.35, 0); box(g, x, base - h1, bw, h1, P.e, 0.75, 0); box(g, x, base - h1 - h2, bw, h2, k ? P.e : s.m === 'sio2' ? P.e : P.ok, k ? 0.75 : s.m === 'sio2' ? 0.5 : 0.6, 0); box(g, x, base - h1 - h2 - 16, bw, 16, P.ac, 0.65, 0);
        tx(g, n, x + bw / 2, 16, { c: P.ink, s: 12, w: 800, a: 'center' }); tx(g, 'Si', x + bw / 2, base + 15, { c: P.ink, s: 11, w: 800, a: 'center' });
        if (h2 > 15) tx(g, k ? 'SiO₂ ' + L('환산', 'equivalent') : HK[s.m][1], x + bw / 2, base - h1 - h2 / 2 + 4, { c: P.ink, s: 11.5, w: 800, a: 'center' });
        tx(g, (il + d).toFixed(2) + ' nm', x + bw / 2, H - 10, { c: P.ac, s: 13, w: 800, a: 'center' });
      });
    }
  };

  // ========== 게이트 산화막 3. 결함이 이어지면 깨진다 ==========
  const ROWS = { thin: 3, mid: 5, thick: 8 }, COLS = 24;
  const SEED = { 3: 3, 5: 16, 8: 82 };   // 여러 번 돌린 것 중 가운데 값이 나오는 배치
  const tddbSim = (rows) => {   // 무작위로 결함을 하나씩 놓고 위아래가 이어지는 순간을 찾는다
    const order = Array.from({ length: rows * COLS }, (_, i) => i).sort((a, b) => hsh(a * 13 + rows + SEED[rows] * 101) - hsh(b * 13 + rows + SEED[rows] * 101));
    const on = new Set();
    for (let k = 0; k < order.length; k++) {
      on.add(order[k]);
      const from = new Map(), q = [];
      for (let c = 0; c < COLS; c++) if (on.has(c)) { from.set(c, -1); q.push(c); }
      while (q.length) {
        const i = q.shift(), r = Math.floor(i / COLS), c = i % COLS;
        if (r === rows - 1) { const path = []; for (let j = i; j >= 0; j = from.get(j)) path.push(j); return { order, n: k + 1, path }; }
        [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].forEach(([a, b]) => { const j = a * COLS + b; if (a >= 0 && a < rows && b >= 0 && b < COLS && on.has(j) && !from.has(j)) { from.set(j, i); q.push(j); } });
      }
    }
    return { order, n: order.length, path: [] };
  };
  const SIM = {}, sim = (m) => SIM[m] || (SIM[m] = tddbSim(ROWS[m]));
  REG['gox-tddb'] = {
    title: () => L('결함이 한 줄로 이어지는 순간', 'The moment defects connect'), h: (w) => (narrow(w) ? 230 : 260), st: { m: 'mid', u: 0.6 },
    ctl: [{ k: 'm', seg: [['thin', () => L('얇은 막', 'Thin')], ['mid', () => L('중간', 'Medium')], ['thick', () => L('두꺼운 막', 'Thick')]] }, { k: 'u', n: () => L('전압이 걸린 시간', 'Time under bias'), min: 0, max: 1, step: 0.01, f: (s) => (s.u * 100).toFixed(0) + '%' }],
    auto(s, t) { s.m = pick(['mid', 'thin', 'thick'], t, 8); s.u = Math.round(saw(t, 8, 2) * 100) / 100; },
    read(s) { const a = sim(s.m), n = Math.round(s.u * ROWS[s.m] * COLS); return [[L('생긴 결함', 'Defects'), Math.min(n, a.n) + L('개', '')], [L('파괴에 이르는 결함 비율', 'Defect fraction at breakdown'), (a.n / (ROWS[s.m] * COLS) * 100).toFixed(0) + '%'], [L('상태', 'State'), n >= a.n ? L('절연 파괴', 'Broken down') : L('절연 유지', 'Still insulating')]]; },
    say: (s) => (Math.round(s.u * ROWS[s.m] * COLS) >= sim(s.m).n ? L('게이트에서 채널까지 결함 경로가 생기면 전류가 그 길로 몰려 막이 깨진다.', 'Once a defect path joins gate to channel, current rushes through it and the film fails.') : L('결함은 아무 곳에나 하나씩 생긴다. 이어지기 전까지는 절연이 유지된다.', 'Defects appear one at a time at random spots. Until they connect, the film still insulates.')),
    draw(g, W, H, s, t, P) {
      const rows = ROWS[s.m], a = sim(s.m), n = Math.min(Math.round(s.u * rows * COLS), a.n), cw = Math.min((W - 28) / COLS, 18), x0 = (W - cw * COLS) / 2, y0 = (H - rows * cw) / 2, bad = n >= a.n, path = new Set(bad ? a.path : []);
      box(g, x0, y0 - 24, cw * COLS, 22, P.ac, 0.6, 4); box(g, x0, y0 + rows * cw + 2, cw * COLS, 22, P.n, 0.3, 4);
      tx(g, L('게이트', 'Gate'), W / 2, y0 - 9, { c: P.bg, s: 12, w: 800, a: 'center' }); tx(g, L('채널', 'Channel'), W / 2, y0 + rows * cw + 17, { c: P.n, s: 12, w: 800, a: 'center' });
      for (let i = 0; i < rows * COLS; i++) { const x = x0 + (i % COLS) * cw, y = y0 + Math.floor(i / COLS) * cw; box(g, x + 1, y + 1, cw - 2, cw - 2, P.e, 0.14, 2); }
      for (let k = 0; k < n; k++) { const i = a.order[k], x = x0 + (i % COLS) * cw, y = y0 + Math.floor(i / COLS) * cw; box(g, x + 1, y + 1, cw - 2, cw - 2, path.has(i) ? P.p : P.sub, path.has(i) ? 1 : 0.75, 2); }
      if (bad) { const c = a.path[0] % COLS, x = x0 + (c + 0.5) * cw; for (let i = 0; i < 7; i++) { const v = (t * 1.4 + i / 7) % 1; disc(g, x + Math.sin(i * 2 + t * 6) * 4, mix(y0 - 8, y0 + rows * cw + 8, v), 3, P.p); } tx(g, L('파괴', 'Breakdown'), x0 + cw * COLS, 16, { c: P.p, s: 13, w: 800, a: 'right' }); }
    }
  };

  // ========== 격리 1. LOCOS의 새 부리 ==========
  const beak = (s) => 0.55 * s.f * (s.p / 40) ** 0.5 * (150 / s.n) ** 0.5;   // nm, 경향만 보이는 모형
  REG['iso-locos'] = {
    title: () => L('질화막 밑으로 파고드는 산화', 'Oxidation creeping under the nitride'), h: (w) => (narrow(w) ? 240 : 270), st: { f: 500, p: 40, n: 150, u: 1 },
    ctl: [{ k: 'u', n: () => L('산화 진행', 'Oxidation progress'), min: 0, max: 1, step: 0.01, f: (s) => (s.u * 100).toFixed(0) + '%' }, { k: 'p', n: () => L('패드 산화막', 'Pad oxide'), min: 10, max: 60, step: 5, f: (s) => s.p.toFixed(0) + ' nm' }, { k: 'n', n: () => L('질화막', 'Nitride'), min: 80, max: 240, step: 10, f: (s) => s.n.toFixed(0) + ' nm' }],
    auto(s, t) { s.u = Math.round(saw(t, 7, 2.5) * 100) / 100; s.p = pick([40, 60, 15], t, 7); s.n = 150; },
    read(s) { const L1 = beak(s) * s.u; return [[L('필드 산화막', 'Field oxide'), nm(s.f * s.u)], [L('새 부리(한쪽, 모형)', 'Bird’s beak (one side, model)'), nm(L1)], [L('활성 영역 1 µm 중 남는 폭', 'Left of a 1 µm active area'), nm(Math.max(0, 1000 - 2 * L1))], [L('질화막 응력 위험', 'Nitride stress risk'), s.n / s.p > 6 ? L('큼', 'High') : s.n / s.p > 3 ? L('보통', 'Medium') : L('작음', 'Low')]]; },
    say: (s) => (s.p >= 50 ? L('패드 산화막이 두꺼우면 산화제가 옆으로 잘 스며들어 새 부리가 길어진다.', 'A thick pad oxide lets oxidant seep sideways, lengthening the beak.') : s.p <= 20 ? L('패드 산화막이 얇으면 새 부리는 짧지만 질화막 응력이 실리콘에 거의 그대로 전해진다.', 'A thin pad shortens the beak but passes nitride stress almost straight into the silicon.') : L('질화막이 가린 곳은 그대로이고 열린 곳만 자란다. 가장자리에서는 산화막이 안쪽으로 파고든다.', 'Only the open region grows, but at the edge the oxide wedges in under the mask.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), x0 = 14, x1 = W - 14, w = x1 - x0, e = x0 + w * 0.52, y = 130, sc = nr ? 0.13 : 0.16, up = s.f * 0.56 * sc * s.u, dn = s.f * 0.44 * sc * s.u, bk = beak(s) * s.u * (w / 1400), pad = Math.max(3, s.p * 0.16), nit = s.n * 0.13;
      const prof = (x) => { const d = x - e; return d >= 24 ? 1 : d <= -bk ? 0 : ease((d + bk) / (bk + 24)); };
      const top = [], bot = [], N = 120; for (let i = 0; i <= N; i++) { const x = mix(x0, x1, i / N), k = prof(x); top.push([x, y - pad - (up) * k]); bot.push([x, y + dn * k]); }
      area(g, bot.concat([[x1, H - 10], [x0, H - 10]]), P.n, 0.22); area(g, top.concat(bot.slice().reverse()), P.e, 0.55); ln(g, bot, P.n, 2);
      const ny = []; for (let i = 0; i <= 60; i++) { const x = mix(x0, e, i / 60); ny.push([x, y - pad - up * prof(x)]); }
      area(g, ny.concat(ny.slice().reverse().map(([x, v]) => [x, v - nit])), P.ac, 0.75);
      for (let i = 0; i < 12; i++) { const v = (t * 0.4 + hsh(i)) % 1; disc(g, mix(e + 10, x1 - 8, hsh(i + 5)), mix(12, y - up - pad - 26, v), 3.2, P.n, 0.9); }
      if (s.u > 0.1 && bk > 8) { ln(g, [[e - bk, y + dn + 22], [e, y + dn + 22]], P.p, 2.4); ln(g, [[e - bk, y + 6], [e - bk, y + dn + 28]], P.p, 1, [3, 3]); ln(g, [[e, y + 6], [e, y + dn + 28]], P.p, 1, [3, 3]); tx(g, L('새 부리', 'Bird’s beak'), e - bk / 2, y + dn + 40, { c: P.p, s: 11.5, w: 800, a: 'center' }); }
      tx(g, L('질화막', 'Nitride'), x0 + 8, y - pad - nit / 2 + 4, { c: P.bg, s: 11.5, w: 800 }); tx(g, L('필드 산화막', 'Field oxide'), x1 - 8, y - pad - up - 8, { c: P.e, s: 11.5, w: 800, a: 'right' });
      tx(g, L('활성 영역', 'Active area'), x0 + 8, H - 20, { c: P.n, s: 11.5, w: 800 }); tx(g, L('필드 영역', 'Field region'), x1 - 8, H - 20, { c: P.n, s: 11.5, w: 800, a: 'right' });
    }
  };

  // ========== 격리 2. STI 순서 ==========
  const STI = [() => L('패드 산화막 + 질화막', 'Pad oxide + nitride'), () => L('활성 영역 노광', 'Patterning'), () => L('트렌치 식각', 'Trench etch'), () => L('라이너 산화', 'Liner oxidation'), () => L('산화막 채우기', 'Oxide fill'), () => L('CMP로 평탄화', 'CMP'), () => L('질화막·패드 산화막 제거', 'Strip nitride and pad')];
  REG['iso-sti'] = {
    title: () => L('파고, 채우고, 갈아 낸다', 'Dig, fill, polish'), h: (w) => (narrow(w) ? 240 : 270), st: { s: 0 },
    ctl: [{ k: 's', n: () => L('단계', 'Step'), min: 0, max: 6, step: 1, f: (s) => (s.s + 1) + '/7' }],
    auto(s, t) { s.s = Math.floor(t / 2.4) % 7; },
    read(s) { return [[L('지금 단계', 'Now'), STI[s.s]()], [L('방법', 'Method'), [L('열산화 + CVD', 'Thermal + CVD'), L('노광·현상', 'Lithography'), L('건식 식각', 'Dry etch'), L('얇은 열산화', 'Thin thermal oxide'), 'HDP·HARP·FCVD', 'CMP', L('인산, 불산', 'Phosphoric, HF')][s.s]]]; },
    say: (s) => [L('질화막은 나중에 식각 마스크와 연마 정지층 노릇을 한다.', 'The nitride will serve as etch mask and polish stop.'), L('감광액으로 트랜지스터가 놓일 자리를 가린다.', 'Resist covers where the transistors will sit.'), L('가려지지 않은 실리콘을 비스듬한 벽의 홈으로 판다.', 'The exposed silicon is etched into a trench with sloped walls.'), L('식각으로 상한 벽을 산화로 정리하고 모서리를 둥글게 만든다.', 'A thin oxidation heals etch damage and rounds the corners.'), L('홈을 빈틈없이 메운다. 위에도 산화막이 두껍게 쌓인다.', 'The trench is filled without gaps; excess piles up on top.'), L('넘친 산화막을 갈아 내고 질화막에서 멈춘다.', 'The overburden is polished off, stopping on the nitride.'), L('질화막과 패드 산화막을 벗기면 평평한 격리가 남는다.', 'Removing nitride and pad leaves a nearly flat isolation.')][s.s],
    draw(g, W, H, s, t, P) {
      const k = s.s, x0 = 14, x1 = W - 14, w = x1 - x0, a = x0 + w * 0.36, b = x0 + w * 0.64, y = 100, dep = 90, in_ = w * 0.045;
      const si = k < 2 ? [[x0, y], [x1, y]] : [[x0, y], [a, y], [a + in_, y + dep], [b - in_, y + dep], [b, y], [x1, y]];
      area(g, si.concat([[x1, H - 10], [x0, H - 10]]), P.n, 0.25); ln(g, si, P.n, 2);
      if (k >= 4) { const t0 = k === 4 ? y - 29 : y - 30; area(g, [[a, y], [a + in_, y + dep], [b - in_, y + dep], [b, y], [b, t0], [a, t0]], P.e, 0.65); if (k === 4) { box(g, x0, y - 60, w, 31, P.e, 0.65, 0); } }
      if (k === 6) { /* 제거 뒤 */ } else [[x0, a], [b, x1]].forEach(([p, q]) => { box(g, p, y - 8, q - p, 8, P.e, 0.9, 0); box(g, p, y - 30, q - p, 22, P.ac, 0.7, 0); });
      if (k === 0 || k === 1) { box(g, a, y - 8, b - a, 8, P.e, 0.9, 0); box(g, a, y - 30, b - a, 22, P.ac, 0.7, 0); }
      if (k === 1) [[x0, a], [b, x1]].forEach(([p, q]) => box(g, p, y - 56, q - p, 24, P.p, 0.55, 3));
      if (k === 6) { box(g, a, y - 12, b - a, 12, P.e, 0.65, 2); }
      if (k === 3) ln(g, si, P.e, 5);
      if (k === 2 || k === 4) for (let i = 0; i < 12; i++) { const v = (t * 0.7 + hsh(i)) % 1; const x = mix(a + in_, b - in_, hsh(i + 4)); disc(g, x, mix(30, k === 2 ? y + dep - 4 : y - 62, v), 3, k === 2 ? P.p : P.e, 0.95); }
      if (k === 5) { const px = x0 + (Math.sin(t * 2) * 0.5 + 0.5) * (w - 90); box(g, px, y - 46, 90, 14, P.sub, 0.6, 4); tx(g, L('패드', 'Pad'), px + 45, y - 36, { c: P.bg, s: 10.5, w: 800, a: 'center' }); }
      tx(g, L('실리콘', 'Silicon'), x0 + 10, H - 20, { c: P.n, s: 12, w: 800 });
      tx(g, L('보라: 질화막 · 주황: 산화막', 'Violet: nitride · orange: oxide'), x1 - 4, H - 20, { c: P.sub, s: 10.5, a: 'right' });
      tx(g, (k + 1) + '. ' + STI[k](), W / 2, 20, { c: P.ink, s: 12.5, w: 800, a: 'center' });
    }
  };

  // ========== 격리 3. 좁은 홈 메우기 ==========
  // 홈 안의 단면을 높이별 좌우 두께로 계산한다(모형)
  const fill = (s) => {
    const N = 40, depth = s.ar, T = new Array(N).fill(0), u = s.u; let floor = 0, voidFrac = 0, closed = false;
    if (s.m === 'cvd') { for (let i = 0; i < N; i++) { const z = i / (N - 1); T[i] = u * 0.75 * (1 - Math.min(0.75, 0.17 * depth) * Math.min(1, z * 1.6)); } floor = u * 0.75 * Math.max(0.15, 1 - 0.17 * depth); let first = -1; for (let i = 0; i < N; i++) if (T[i] >= 0.5) { first = i; break; } if (first >= 0) { closed = true; let c = 0; for (let i = first; i < N; i++) if (T[i] < 0.5 && (N - i) / N * depth > floor) c += 1 - 2 * T[i]; voidFrac = c / N; } }
    else if (s.m === 'hdp') { const ok = depth <= 3.5; floor = u * depth * 1.15; for (let i = 0; i < N; i++) { const z = i / (N - 1); T[i] = u * (ok ? 0.12 : 0.62) * (1 - z * (ok ? 0.3 : 0.9)); } if (!ok) { floor = u * 0.62 * depth; if (u * 0.62 >= 0.5) { closed = true; let c = 0; for (let i = 0; i < N; i++) if (T[i] < 0.5 && (N - i) / N * depth > floor) c += 1 - 2 * T[i]; voidFrac = c / N; } } }
    else { floor = u * depth * 1.15; }
    return { N, T, floor: Math.min(floor, depth), voidFrac, closed, depth };
  };
  REG['iso-fill'] = {
    title: () => L('좁고 깊은 홈 메우기', 'Filling a narrow, deep trench'), h: (w) => (narrow(w) ? 260 : 290), st: { m: 'cvd', ar: 4, u: 1 },
    ctl: [{ k: 'm', seg: [['cvd', () => L('일반 CVD', 'Plain CVD')], ['hdp', () => 'HDP-CVD'], ['flow', () => L('흐르는 막', 'Flowable')]] }, { k: 'ar', n: () => L('종횡비(깊이/폭)', 'Aspect ratio'), min: 1, max: 8, step: 0.5, f: (s) => s.ar.toFixed(1) }, { k: 'u', n: () => L('증착 진행', 'Deposition'), min: 0, max: 1, step: 0.01, f: (s) => (s.u * 100).toFixed(0) + '%' }],
    auto(s, t) { s.m = pick(['cvd', 'hdp', 'flow'], t, 6); s.ar = 5; s.u = Math.round(saw(t, 6, 2) * 100) / 100; },
    read(s) { const f = fill(s); return [[L('채우는 방식', 'How it fills'), { cvd: L('입구가 더 두꺼움', 'Thicker at the mouth'), hdp: L('증착과 깎기를 동시에', 'Deposit and sputter'), flow: L('바닥부터 흘러 고임', 'Flows and fills upward') }[s.m]], [L('보이드', 'Void'), f.closed && f.voidFrac > 0.02 ? L('생김', 'Yes') : L('없음', 'No')], [L('남은 과제', 'Catch'), { cvd: L('낮은 종횡비만', 'Low ratios only'), hdp: L('종횡비 한계', 'Ratio limit'), flow: L('굳힐 때 수축', 'Shrinks on curing') }[s.m]]]; },
    say: (s) => (s.m === 'cvd' ? L('입구에 먼저 많이 쌓이면 위가 닫혀 안에 빈 공간이 남는다.', 'Deposition piles up at the mouth, pinches it shut and traps a void.') : s.m === 'hdp' ? (s.ar > 3.5 ? L('홈이 너무 깊으면 깎아 내는 속도가 따라가지 못해 결국 입구가 닫힌다.', 'When too deep, sputtering cannot keep the mouth open and it closes anyway.') : L('이온이 입구에 쌓인 것을 깎아 가며 바닥부터 채운다.', 'Ions trim the overhang while the film builds from the bottom.')) : L('액체처럼 흘러 바닥부터 찬다. 뒤에 열을 가해 단단한 산화막으로 바꾸며, 이때 줄어든다.', 'It flows like a liquid and fills from the bottom, then is cured into solid oxide, shrinking as it does.')),
    draw(g, W, H, s, t, P) {
      const f = fill(s), ww = 62, cx = W / 2, y0 = 66, h = Math.min(H - y0 - 22, 24 * f.depth), a = cx - ww / 2, b = cx + ww / 2;
      box(g, 14, y0, a - 14, H - y0 - 10, P.n, 0.25, 0); box(g, b, y0, W - 14 - b, H - y0 - 10, P.n, 0.25, 0); box(g, a, y0 + h, ww, H - y0 - h - 10, P.n, 0.25, 0);
      const over = s.u * 34, hz = h / f.depth;
      if (s.m !== 'flow') {
        const Lp = [], Rp = []; for (let i = 0; i < f.N; i++) { const y = y0 + h * i / (f.N - 1), d = Math.min(0.5, f.T[i]) * ww; Lp.push([a + d, y]); Rp.push([b - d, y]); }
        area(g, [[a, y0]].concat(Lp, [[a, y0 + h]]), P.e, 0.7); area(g, [[b, y0]].concat(Rp, [[b, y0 + h]]), P.e, 0.7);
      }
      const fh = Math.min(h, f.floor * hz); box(g, a, y0 + h - fh, ww, fh, P.e, 0.7, 0);
      const mouth = s.m === 'flow' ? 0 : Math.min(ww / 2, (f.T[0] || 0) * ww);
      if (s.m === 'flow') { if (s.u > 0.9) box(g, 14, y0 - (s.u - 0.9) * 200, W - 28, (s.u - 0.9) * 200, P.e, 0.7, 0); }
      else if (f.closed) box(g, 14, y0 - over, W - 28, over, P.e, 0.7, 0);
      else { box(g, 14, y0 - over, a + mouth - 14, over, P.e, 0.7, 4); box(g, b - mouth, y0 - over, W - 14 - (b - mouth), over, P.e, 0.7, 4); }
      if (f.closed && f.voidFrac > 0.02) tx(g, L('보이드', 'Void'), b + 10, y0 + h * 0.6, { c: P.p, s: 12.5, w: 800 });
      if (s.u < 1) for (let i = 0; i < 10; i++) { const v = (t * 0.8 + hsh(i)) % 1; disc(g, mix(30, W - 30, hsh(i + 8)), mix(6, y0 - over - 4, v), 2.8, P.e, 0.95); }
      tx(g, L('실리콘', 'Silicon'), 24, H - 20, { c: P.n, s: 12, w: 800 });
    }
  };

  // ========== 어닐링 1. 손상 복구와 활성화 ==========
  REG['anl-recover'] = {
    title: () => L('제자리를 찾는 원자들', 'Atoms finding their places'), h: (w) => (narrow(w) ? 240 : 260), st: { u: 0 },
    ctl: [{ k: 'u', n: () => L('열처리 진행', 'Anneal progress'), min: 0, max: 1, step: 0.01, f: (s) => (s.u * 100).toFixed(0) + '%' }],
    auto(s, t) { s.u = Math.round(saw(t, 8, 2.5) * 100) / 100; },
    read(s) { return [[L('결정 상태', 'Lattice'), s.u < 0.15 ? L('손상됨', 'Damaged') : s.u < 0.85 ? L('복구 중', 'Recovering') : L('대부분 복구', 'Mostly repaired')], [L('활성화한 도펀트(모형)', 'Activated dopants (model)'), Math.round(ease(clamp(s.u * 1.2, 0, 1)) * 100) + '%'], [L('도펀트 분포', 'Dopant spread'), s.u < 0.3 ? L('주입 직후', 'As implanted') : L('깊이 방향으로 퍼짐', 'Spreading deeper')]]; },
    say: (s) => (s.u < 0.15 ? L('주입 직후에는 원자가 밀려나 있고 도펀트는 틈새에 끼어 전기적으로 일하지 않는다.', 'Right after implant atoms are knocked loose and dopants sit between sites, electrically idle.') : s.u < 0.85 ? L('열을 받은 원자가 움직여 격자 자리를 찾는다. 도펀트도 자리에 들어가며 활성화된다.', 'Heated atoms move back onto lattice sites, and dopants that take a site become active.') : L('활성화는 되었지만 그동안 도펀트가 더 깊이 퍼졌다. 이 둘을 함께 따져야 한다.', 'Activation is done, but the dopants have also crept deeper. Both must be weighed together.')),
    draw(g, W, H, s, t, P) {
      const nr = narrow(W), cols = nr ? 13 : 24, rows = 8, gx = (W - 40) / (cols - 1), gy = (H - 66) / (rows - 1), x0 = 20, y0 = 30, dmgRows = 4.6;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c, dmg = r < dmgRows && hsh(i * 3 + 2) < 0.62, heal = clamp((s.u - 0.1 - hsh(i + 5) * 0.55) * 4 + (r - 2) * 0.1 * s.u, 0, 1), k = dmg ? 1 - ease(heal) : 0;
        const x = x0 + gx * c + (hsh(i) - 0.5) * gx * 0.9 * k + Math.sin(t * 9 + i) * s.u * (1 - s.u) * 5, y = y0 + gy * r + (hsh(i + 9) - 0.5) * gy * 0.9 * k;
        disc(g, x, y, 4.6, k > 0.35 ? P.sub : P.n, k > 0.35 ? 0.75 : 0.55);
      }
      for (let j = 0; j < (nr ? 9 : 16); j++) {
        const c = 1 + Math.floor(hsh(j + 40) * (cols - 2)), r = Math.floor(hsh(j + 60) * 3), act = ease(clamp((s.u - 0.15 - hsh(j) * 0.5) * 3.5, 0, 1)), sink = s.u * (0.6 + hsh(j + 3) * 2.2) * (s.u > 0.25 ? 1 : 0), rr2 = Math.min(rows - 1, r + Math.round(sink));
        const x = mix(x0 + gx * (c + 0.5), x0 + gx * c, act), y = mix(y0 + gy * (r + 0.5), y0 + gy * rr2, act);
        disc(g, x, y, 5.6, act > 0.9 ? P.p : P.e); if (act > 0.9) ring(g, x, y, 8.5, P.p, 1.4);
      }
      tx(g, L('웨이퍼 표면', 'Wafer surface'), 14, 14, { c: P.sub, s: 11 }); tx(g, L('주황: 비활성 도펀트 · 빨강 테: 활성', 'Orange: inactive dopant · ringed: active'), W - 10, H - 8, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 어닐링 2. 짧고 뜨겁게 ==========
  const ANL = { fur: { T: [800, 1000], def: 900, t: 1800, n: () => L('노 어닐', 'Furnace'), span: () => L('수십 분', 'tens of minutes'), tn: () => L('30분', '30 min') }, spk: { T: [950, 1100], def: 1050, t: 1.5, n: () => L('스파이크', 'Spike'), span: () => L('초 단위', 'seconds'), tn: () => L('약 1.5초', '≈1.5 s') }, ms: { T: [1150, 1350], def: 1300, t: 0.001, n: () => L('밀리초', 'Millisecond'), span: () => L('천분의 일 초', 'thousandths of a second'), tn: () => L('약 1 ms', '≈1 ms') } };
  const DB = (T) => 0.76 * Math.exp(-3.46 / (kB * (T + 273.15))), dlen = (T, sec) => Math.sqrt(DB(T) * sec) * 1e7;   // nm
  REG['anl-budget'] = {
    title: () => L('뜨겁게, 그러나 짧게', 'Hotter, but shorter'), h: (w) => (narrow(w) ? 240 : 260), st: { m: 'spk', d: 0 },
    ctl: [{ k: 'm', seg: [['fur', ANL.fur.n], ['spk', ANL.spk.n], ['ms', ANL.ms.n]] }, { k: 'd', n: () => L('최고 온도 조정', 'Peak temperature offset'), min: -50, max: 50, step: 10, f: (s) => (ANL[s.m].def + s.d) + ' ℃' }],
    auto(s, t) { s.m = pick(['fur', 'spk', 'ms'], t, 4.5); s.d = 0; },
    read(s) { const a = ANL[s.m], T = a.def + s.d; return [[L('최고 온도', 'Peak'), T + ' ℃'], [L('머무는 시간', 'Time at peak'), a.tn()], [L('붕소 확산 거리 √(Dt)', 'Boron diffusion √(Dt)'), nm(dlen(T, a.t))]]; },
    say: (s) => (s.m === 'fur' ? L('온도는 낮아도 오래 머물러 도펀트가 멀리 퍼진다.', 'The temperature is lower but the stay is long, so dopants travel far.') : s.m === 'spk' ? L('최고 온도에 닿자마자 식힌다. 더 뜨겁지만 확산 거리는 훨씬 짧다.', 'Heat to the peak and cool at once: hotter, yet far less diffusion.') : L('표면만 순간적으로 달군다. 확산은 거의 없지만 손상을 고칠 시간도 짧다.', 'Only the surface flashes hot. Diffusion almost vanishes, but so does time to repair damage.')),
    draw(g, W, H, s, t, P) {
      const x0 = 46, x1 = W - 12, y0 = 22, y1 = H - 66, a = ANL[s.m], T = a.def + s.d, Y = (v) => mix(y1, y0, clamp((v - 400) / 1000, 0, 1));
      axes(g, P, { x0, x1, y0, y1, yt: [[0.2, '600'], [0.6, '1000'], [1, '1400']] });
      const shape = { fur: [[0, 400], [0.25, T], [0.75, T], [1, 400]], spk: [[0, 400], [0.18, 650], [0.34, 650], [0.5, T], [0.66, 650], [1, 400]], ms: [[0, 400], [0.15, 700], [0.495, 700], [0.5, T], [0.505, 700], [0.85, 700], [1, 400]] }[s.m];
      const pts = shape.map(([u, v]) => [mix(x0, x1, u), Y(v)]); ln(g, pts, P.p, 2.8);
      const u = (t / 3) % 1; let i = 0; while (i < shape.length - 2 && u > shape[i + 1][0]) i++; disc(g, mix(x0, x1, u), Y(mix(shape[i][1], shape[i + 1][1], clamp((u - shape[i][0]) / (shape[i + 1][0] - shape[i][0]), 0, 1))), 5, P.p);
      tx(g, L('온도 (℃)', 'Temperature (°C)'), x0 + 4, 12, { c: P.sub, s: 11 }); tx(g, L('시간 눈금: ', 'Time scale: ') + a.span(), x1, y1 + 15, { c: P.sub, s: 11, a: 'right' });
      const len = dlen(T, a.t), bx = x0, bw = (x1 - x0) * clamp(len / 40, 0.008, 1); box(g, bx, H - 30, x1 - x0, 12, P.soft, 1, 6); box(g, bx, H - 30, Math.max(5, bw), 12, P.ac, 1, 6);
      tx(g, L('확산 거리 ', 'Diffusion ') + nm(len), x0, H - 36, { c: P.ac, s: 12, w: 800 }); tx(g, '40 nm', x1, H - 6, { c: P.sub, s: 10.5, a: 'right' }); tx(g, '0', x0, H - 6, { c: P.sub, s: 10.5 });
    }
  };

  // ========== 어닐링 3. 방사율과 온도 오차 ==========
  const realT = (set, e) => 1 / (1 / (set + 273.15) + (0.95 / 14388) * Math.log(e / 0.68)) - 273.15;
  REG['anl-emis'] = {
    title: () => L('고온계가 속는 까닭', 'Why the pyrometer is fooled'), h: (w) => (narrow(w) ? 250 : 270), st: { e: 0.5, set: 1050, c: 'off' },
    ctl: [{ k: 'c', seg: [['off', () => L('보정 없음', 'No correction')], ['on', () => L('방사율 보정', 'Emissivity corrected')]] }, { k: 'e', n: () => L('웨이퍼의 실제 방사율', 'Actual wafer emissivity'), min: 0.3, max: 0.9, step: 0.01, f: (s) => s.e.toFixed(2) }],
    auto(s, t) { s.c = pick(['off', 'off', 'off', 'on'], t, 4); s.e = Math.round((0.6 - 0.25 * Math.cos(t * TAU / 8)) * 100) / 100; s.set = 1050; },
    read(s) { const T = s.c === 'on' ? s.set : realT(s.set, s.e); return [[L('고온계 표시', 'Pyrometer reads'), s.set + ' ℃'], [L('실제 웨이퍼 온도', 'True wafer temperature'), Math.round(T) + ' ℃'], [L('오차', 'Error'), (T - s.set >= 0.5 ? '+' : '') + Math.round(T - s.set) + ' ℃']]; },
    say: (s) => (s.c === 'on' ? L('웨이퍼의 반사를 함께 재어 방사율을 구하면 막이 달라도 같은 온도를 맞출 수 있다.', 'Measuring reflection as well gives the emissivity, so different films reach the same temperature.') : s.e < 0.66 ? L('빛을 덜 내는 표면을 만나면 장비는 덜 뜨겁다고 착각해 램프를 더 켠다.', 'A surface that emits less looks cooler than it is, so the tool drives the lamps harder.') : s.e > 0.7 ? L('빛을 더 내는 표면은 더 뜨겁게 보여 실제로는 덜 가열된다.', 'A surface that emits more looks hotter, so it ends up underheated.') : L('장비가 가정한 방사율(0.68)과 같으면 표시와 실제가 일치한다.', 'At the assumed emissivity (0.68), reading and reality agree.')),
    draw(g, W, H, s, t, P) {
      const T = s.c === 'on' ? s.set : realT(s.set, s.e), hot = clamp((T - 950) / 200, 0, 1), cx = W / 2, wy = 112, ww = Math.min(W - 60, 360);
      for (let i = 0; i < 9; i++) { const x = cx - ww / 2 + ww * i / 8; disc(g, x, 30, 11, P.e, 0.25 + 0.6 * hot); disc(g, x, 30, 5, P.e); ln(g, [[x, 44], [x, 60]], P.e, 1.4, [3, 3]); }
      box(g, cx - ww / 2, wy - 16, ww, 7, P.ac, clamp(s.e, 0.25, 0.95), 2); box(g, cx - ww / 2, wy - 9, ww, 18, P.p, 0.25 + 0.65 * hot, 3);
      tx(g, L('웨이퍼 위의 막', 'Film on the wafer'), cx - ww / 2, wy - 22, { c: P.ac, s: 11, w: 800 }); tx(g, Math.round(T) + ' ℃', cx, wy + 5, { c: P.bg, s: 13, w: 800, a: 'center' });
      const py = H - 66; for (let i = 0; i < Math.round(s.e * 8); i++) { const v = (t * 0.8 + i / 8) % 1, x = cx + (hsh(i) - 0.5) * 50 * (1 - v); disc(g, x, mix(wy + 14, py - 6, v), 3, P.p, 0.9); }
      box(g, cx - 74, py, 148, 44, P.soft, 1, 10); edge(g, cx - 74, py, 148, 44, P.line, 1.4, 10);
      tx(g, L('고온계', 'Pyrometer'), cx, py + 16, { c: P.sub, s: 11, a: 'center' }); tx(g, s.set + ' ℃', cx, py + 35, { c: P.ink, s: 15, w: 800, a: 'center' });
    }
  };
})();
