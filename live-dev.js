// 움직이는 그림: 서브스레숄드 · 누설 전류 · 단채널 효과 · 채널 길이 변조 · 핫 캐리어 (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, hole, elec, flash, wig, sci, sup, Q, EPS, NI, TAU } = LIVE.kit, REG = LIVE.REG;
  const EOX = 3.453e-13, cox = (nm) => EOX / (nm * 1e-7), vt = (T) => 8.617333e-5 * T, LN10 = Math.LN10, lg = Math.log10;
  const ni = (T) => NI * (T / 300) ** 1.5 * Math.exp(-1.12 / (2 * 8.617333e-5) * (1 / T - 1 / 300));
  const dot = (g, P, x, y, c, r) => { g.beginPath(); g.arc(x, y, r || 6, 0, TAU); g.fillStyle = c || P.ac; g.fill(); g.lineWidth = 2.2; g.strokeStyle = P.bg; g.stroke(); };
  const box = (g, x, y, w, h, c, al, r) => { rr(g, x, y, w, h, r == null ? 6 : r); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const poly = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const pre = (v, u) => { const a = Math.abs(v), k = a >= 1e-3 ? [1e3, 'm'] : a >= 1e-6 ? [1e6, 'µ'] : a >= 1e-9 ? [1e9, 'n'] : a >= 1e-12 ? [1e12, 'p'] : [1e15, 'f'], x = v * k[0]; return `${x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)} ${k[1]}${u}`; };
  const amp = (i) => pre(i, 'A/µm');
  const times = (r) => '×' + (r >= 1000 ? sci(r) : r >= 100 ? r.toFixed(0) : r >= 10 ? r.toFixed(1) : r >= 0.01 ? r.toFixed(2) : sci(r));
  const bis = (f, a, b) => { for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return (a + b) / 2; };
  const cyc = (K, t, sec) => { const q = (t / sec) % (K.length - 1), i = Math.floor(q); return mix(K[i], K[i + 1], ease((q - i) * 1.15)); };
  const nSD = (g, P, x, y, w, h) => { box(g, x, y, w, h, P.bg, 1, 5); box(g, x, y, w, h, P.n, 0.2, 5); rr(g, x, y, w, h, 5); g.strokeStyle = P.n; g.lineWidth = 1.5; g.stroke(); };

  // ========== 서브스레숄드 1. 장벽을 넘는 열의 꼬리 ==========
  const SB = { p0: 0.5, m: 1.3 }, sbB = (s) => SB.p0 - s.v / SB.m;
  REG['sub-barrier'] = {
    title: () => L('장벽을 넘는 열의 꼬리', 'The thermal tail over the barrier'), h: (w) => (w < 520 ? 420 : 300), st: { v: 0, T: 300 },
    ctl: [{ k: 'v', n: () => L('게이트 전압', 'Gate voltage'), min: 0, max: 0.4, step: 0.005, f: (s) => s.v.toFixed(3) + ' V' }, { k: 'T', n: () => L('온도', 'Temperature'), min: 200, max: 420, step: 1, f: (s) => s.T.toFixed(0) + ' K' }],
    auto(s, t) { const q = t % 18; s.v = q < 12 ? cyc([0, 0.12, 0.24, 0.36, 0.36, 0], q, 2.4) : 0.15; s.T = q < 12 ? 300 : cyc([300, 420, 220, 300], q - 12, 2); },
    read(s) { const b = sbB(s); return [[L('장벽 높이', 'Barrier height'), b.toFixed(3) + ' eV'], [L('장벽을 넘는 전자의 비율', 'Fraction above the barrier'), sci(Math.exp(-b / vt(s.T)))], [L('전류 (0 V, 300 K 대비)', 'Current vs 0 V, 300 K'), times(Math.exp(SB.p0 / vt(300) - b / vt(s.T)))]]; },
    say: (s) => (s.T > 330 ? L('온도가 높으면 분포의 꼬리가 길어져 같은 장벽을 더 많은 전자가 넘는다.', 'At higher temperature the tail is longer, so more electrons clear the same barrier.') : s.T < 270 ? L('온도가 낮으면 분포가 가파르게 떨어져 장벽을 넘는 전자가 급격히 줄어든다.', 'At low temperature the distribution falls steeply and very few electrons clear the barrier.') : L('게이트 전압이 장벽을 조금 낮출 때마다 넘는 전자가 일정한 배수로 늘어난다.', 'Each small drop of the barrier multiplies the number of electrons that clear it.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 24, bw = nr ? W - 2 * pad : (W - 2 * pad) * 0.58, bh = nr ? 220 : H - 16, b = sbB(s), base = 8 + bh * 0.72, k = bh * 0.62 / 0.55, Y = (e) => base - e * k;
      const x0 = pad, x1 = x0 + bw * 0.3, x2 = x0 + bw * 0.68, x3 = x0 + bw, dr = base + 34, cur = [[x0, base], [x1 - 12, base]];
      for (let i = 0; i <= 24; i++) { const q = i / 24, x = x1 - 12 + (x2 - x1 + 24) * q; cur.push([x, q < 0.16 ? mix(base, Y(b), ease(q / 0.16)) : q > 0.84 ? mix(Y(b), dr, ease((q - 0.84) / 0.16)) : Y(b)]); }
      cur.push([x3, dr]); poly(g, cur.concat([[x3, 8 + bh], [x0, 8 + bh]]), P.soft); ln(g, cur, P.ink, 2.4); ln(g, [[x0, Y(SB.p0)], [x3, Y(SB.p0)]], P.line, 1.2, [3, 4]);
      tx(g, L('0 V의 장벽', 'Barrier at 0 V'), x3, Y(SB.p0) - 6, { c: P.sub, s: 11.5, a: 'right' });
      tx(g, L('소스', 'Source'), x0, 8 + bh - 4, { c: P.n, s: 12.5, w: 800 }); tx(g, L('채널', 'Channel'), (x1 + x2) / 2, 8 + bh - 4, { c: P.sub, s: 12.5, w: 800, a: 'center' }); tx(g, L('드레인', 'Drain'), x3, 8 + bh - 4, { c: P.n, s: 12.5, w: 800, a: 'right' });
      arw(g, x1 + 6, base, x1 + 6, Y(b) + 2, P.ac, 1.6); tx(g, `φ_{b} ${b.toFixed(2)} eV`, x1 + 14, (base + Y(b)) / 2 + 5, { c: P.ac, s: 13, w: 800 });
      // 소스의 전자: 아래에 몰려 있고 위로 갈수록 드물다
      for (let i = 0; i < 70; i++) { const e = -Math.log(1 - hsh(i + 5) * 0.995) * vt(s.T) * 1.5, q = wig(i, t, 2.2), x = x0 + 6 + (x1 - x0 - 26) * hsh(i) + q[0]; elec(g, P, x, Y(Math.min(e, b - 0.02)) - 6 - Math.abs(q[1]), 0.85, 3.2); }
      const rate = clamp((SB.p0 / vt(300) - b / vt(s.T)) / LN10 / 7, 0, 1), n = Math.round(1 + rate * 11);
      for (let i = 0; i < n; i++) { const q = (t * 0.28 + i / n) % 1, x = mix(x1 - 20, x3 - 6, q), y = q < 0.12 ? mix(base - 10, Y(b) - 9, q / 0.12) : x < x2 ? Y(b) - 9 : mix(Y(b) - 9, dr - 8, clamp((x - x2) / 20, 0, 1)); elec(g, P, x, y, Math.min(1, q * 8, (1 - q) * 8), 3.6); }
      // 전자 에너지 분포 (로그 눈금)
      const gx = nr ? pad + 40 : x3 + 58, gw = W - pad - gx - (nr ? 6 : 0), gy = nr ? 262 : 30, gh = nr ? H - gy - 30 : H - 70, E = 0.55, D = 12, px = (d) => gx + d / D * gw, py = (e) => gy + gh - e / E * gh;
      tx(g, L('이 에너지보다 높은 전자의 비율', 'Fraction of electrons above E'), nr ? pad : x3 + 22, gy - 12, { c: P.sub, s: 12 });
      ln(g, [[gx, gy], [gx, gy + gh], [gx + gw, gy + gh]], P.line, 1.4);
      for (let d = 0; d <= D; d += 4) tx(g, d ? `10${sup(-d)}` : '1', px(d), gy + gh + 16, { c: P.sub, s: 11, a: 'center' });
      [0, 0.25, 0.5].forEach((e) => tx(g, e ? e.toFixed(2) : '0', gx - 6, py(e) + 4, { c: P.sub, s: 11, a: 'right' })); tx(g, 'eV', gx - 6, gy + 4, { c: P.sub, s: 11, a: 'right' });
      const end = (T) => { const e = Math.min(E, D * LN10 * vt(T)); return [px(e / vt(T) / LN10), py(e)]; };
      if (Math.abs(s.T - 300) > 3) ln(g, [[px(0), py(0)], end(300)], P.sub, 1.5, [5, 4]);
      ln(g, [[px(0), py(0)], end(s.T)], P.ac, 2.6); const d = Math.min(D, b / vt(s.T) / LN10);
      ln(g, [[gx, py(b)], [px(d), py(b)], [px(d), gy + gh]], P.e, 1.3, [3, 3]); dot(g, P, px(d), py(b), P.e, 5.5);
    }
  };

  // ========== 서브스레숄드 2. 게이트 전압의 분배 ==========
  function divi(s) { const C = cox(s.x), na = 10 ** s.a; let cd, w; if (s.m === 'thin') { w = 7; cd = 1 / (7e-7 / EPS + 25e-7 / EOX); } else { w = Math.sqrt(2 * EPS * 2 * vt(300) * Math.log(na / NI) / (Q * na)) * 1e7; cd = EPS / (w * 1e-7); } return { C, cd, w, m: 1 + cd / C }; }
  REG['sub-div'] = {
    title: () => L('게이트 전압이 장벽에 닿는 몫', 'How much of the gate voltage reaches the barrier'), h: (w) => (w < 520 ? 360 : 300), st: { x: 3, a: 18, m: 'bulk' },
    ctl: [{ k: 'm', seg: [['bulk', () => L('벌크', 'Bulk')], ['thin', () => L('얇은 몸체 (SOI)', 'Thin body (SOI)')]] }, { k: 'x', n: () => L('산화막 두께 (EOT)', 'Oxide thickness (EOT)'), min: 0.7, max: 10, step: 0.1, f: (s) => s.x.toFixed(1) + ' nm' }, { k: 'a', n: () => L('채널 도핑', 'Channel doping'), min: 16, max: 18.7, step: 0.05, f: (s) => sci(10 ** s.a) + ' cm⁻³' }],
    auto(s, t) { const q = t % 20; s.m = q < 13 ? 'bulk' : 'thin'; s.x = q < 6 ? cyc([3, 9, 1, 3], q, 2) : q < 13 ? 3 : cyc([3, 1, 3], q - 13, 3.5); s.a = q >= 6 && q < 13 ? cyc([18, 16.2, 18.6, 18], q - 6, 2.33) : 18; },
    read(s) { const r = divi(s); return [['C_{ox}', (r.C * 1e6).toFixed(2) + ' µF/cm²'], ['C_{d}', (r.cd * 1e6).toFixed(2) + ' µF/cm²'], [L('몸체 계수 m', 'Body factor m'), r.m.toFixed(2)], [L('스윙 (300 K)', 'Swing (300 K)'), (r.m * vt(300) * LN10 * 1000).toFixed(0) + ' mV/dec']]; },
    say: (s) => (s.m === 'thin' ? L('얇은 몸체 아래는 두꺼운 절연층이라 아래쪽 용량이 아주 작다. 게이트 전압 대부분이 장벽에 닿는다.', 'Under a thin body lies a thick insulator, so the lower capacitance is tiny and most of the gate voltage reaches the barrier.') : divi(s).m > 1.35 ? L('아래쪽 용량이 위쪽에 비해 크다. 게이트 전압의 상당 부분이 공핍층에 쓰인다.', 'The lower capacitance is large, so much of the gate voltage is spent across the depletion layer.') : L('산화막 용량이 공핍층 용량보다 훨씬 크면 표면 전위가 게이트를 거의 그대로 따라간다.', 'When the oxide capacitance dominates, the surface potential follows the gate closely.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 24, r = divi(s), cw = nr ? W * 0.5 - pad : 220, x0 = pad, ho = 10 + s.x * 5.2, hw = clamp(r.w * (nr ? 2.4 : 2), 28, nr ? 130 : 150), y0 = 22;
      tx(g, L('단면', 'Cross-section'), x0, 13, { c: P.sub, s: 12 });
      box(g, x0, y0, cw, 26, P.line); tx(g, L('게이트', 'Gate'), x0 + cw / 2, y0 + 17, { c: P.ink, s: 12.5, w: 800, a: 'center' });
      box(g, x0, y0 + 26, cw, ho, P.e, 0.25, 0); tx(g, L('산화막', 'Oxide'), x0 + cw / 2, y0 + 26 + ho / 2 + 4, { c: P.e, s: 12, w: 800, a: 'center' });
      const ys = y0 + 26 + ho; box(g, x0, ys, cw, hw, P.dep, 1, 0); box(g, x0, ys, cw, hw, P.soft, 1, 0); tx(g, s.m === 'thin' ? L('얇은 몸체 7 nm', 'Thin body, 7 nm') : `${L('공핍층', 'Depletion')} ${r.w.toFixed(0)} nm`, x0 + cw / 2, ys + Math.min(hw, 60) / 2 + 5, { c: P.ink, s: 12, a: 'center' });
      if (s.m === 'thin') { box(g, x0, ys + hw, cw, 56, P.e, 0.14, 0); tx(g, L('매몰 절연층', 'Buried oxide'), x0 + cw / 2, ys + hw + 33, { c: P.e, s: 12, a: 'center' }); } else box(g, x0, ys + hw, cw, 24, P.pt, 1, 0);
      ln(g, [[x0, ys], [x0 + cw, ys]], P.ac, 2.4);
      // 직렬 용량
      const cx = nr ? W * 0.62 : x0 + cw + 110, top = 26, mid = nr ? 112 : 128, bot = nr ? 198 : 228;
      const cap = (y, c, lb, w) => { ln(g, [[cx - w, y - 5], [cx + w, y - 5]], P.ink, 3); ln(g, [[cx - w, y + 5], [cx + w, y + 5]], P.ink, 3); tx(g, lb, cx + w + 8, y + 4, { c, s: 13, w: 800 }); };
      ln(g, [[cx, top], [cx, (top + mid) / 2 - 5]], P.sub, 1.6); cap((top + mid) / 2, P.e, 'C_{ox}', clamp(8 + r.C * 6e6, 10, nr ? 30 : 40)); ln(g, [[cx, (top + mid) / 2 + 5], [cx, (mid + bot) / 2 - 5]], P.sub, 1.6); cap((mid + bot) / 2, P.p, 'C_{d}', clamp(8 + r.cd * 3e7, 10, nr ? 30 : 40)); ln(g, [[cx, (mid + bot) / 2 + 5], [cx, bot]], P.sub, 1.6); ln(g, [[cx - 14, bot], [cx + 14, bot]], P.sub, 2.4); ln(g, [[cx - 8, bot + 6], [cx + 8, bot + 6]], P.sub, 2);
      tx(g, 'V_{G}', cx - 10, top + 4, { c: P.ink, s: 13, w: 800, a: 'right' }); dot(g, P, cx, mid, P.ac, 6); tx(g, 'ψ_{s}', cx - 12, mid + 5, { c: P.ac, s: 14, w: 800, a: 'right' });
      // 게이트 100 mV의 분배
      const bx = nr ? pad : cx + 92, by = nr ? 262 : 40, bw = nr ? W - 2 * pad : W - pad - bx, sh = 1 / r.m;
      tx(g, L('게이트를 100 mV 올리면', 'Raise the gate by 100 mV'), bx, by - 10, { c: P.sub, s: 12.5 });
      const row = (y, lb, v, c) => { tx(g, lb, bx, y - 5, { c: P.ink, s: 12 }); box(g, bx, y, bw, 22, P.soft); box(g, bx, y, Math.max(4, bw * v / 100), 22, c); tx(g, v.toFixed(0) + ' mV', bx + bw, y - 5, { c, s: 13, w: 800, a: 'right' }); };
      row(by + 18, L('장벽이 낮아지는 만큼', 'Barrier lowering'), 100 * sh, P.ac); row(by + (nr ? 62 : 76), L('공핍층이 가져가는 만큼', 'Dropped in the depletion layer'), 100 * (1 - sh), P.p);
    }
  };

  // ========== 서브스레숄드 3. 로그 곡선과 스윙 ==========
  const ekv = (vg, vth, m, T) => 1e-6 * Math.log(1 + Math.exp((vg - vth) / (2 * m * vt(T)))) ** 2, vthT = (s) => s.v - 0.001 * (s.T - 300);
  REG['sub-swing'] = {
    title: () => L('로그 전류 곡선과 스윙', 'The log current curve and the swing'), h: (w) => (w < 520 ? 286 : 320), st: { m: 1.3, v: 0.35, T: 300 },
    ctl: [{ k: 'm', n: () => L('몸체 계수 m', 'Body factor m'), min: 1, max: 2, step: 0.01, f: (s) => s.m.toFixed(2) }, { k: 'v', n: () => L('문턱 전압 (300 K)', 'Threshold (300 K)'), min: 0.15, max: 0.5, step: 0.005, f: (s) => s.v.toFixed(2) + ' V' }, { k: 'T', n: () => L('온도', 'Temperature'), min: 250, max: 400, step: 1, f: (s) => s.T.toFixed(0) + ' K' }],
    auto(s, t) { const q = t % 18; s.m = q < 6 ? cyc([1.3, 1.9, 1, 1.3], q, 2) : 1.3; s.v = q >= 6 && q < 12 ? cyc([0.35, 0.2, 0.45, 0.35], q - 6, 2) : 0.35; s.T = q >= 12 ? cyc([300, 398, 260, 300], q - 12, 2) : 300; },
    read(s) { const off = ekv(0, vthT(s), s.m, s.T), on = ekv(0.8, vthT(s), s.m, s.T); return [[L('서브스레숄드 스윙', 'Subthreshold swing'), (s.m * vt(s.T) * LN10 * 1000).toFixed(1) + ' mV/dec'], [L('꺼짐 전류 (0 V)', 'Off current (0 V)'), amp(off)], [L('켜짐/꺼짐 비 (0.8 V)', 'On/off ratio (0.8 V)'), sci(on / off)]]; },
    say: (s) => (s.T > 320 ? L('온도가 오르면 기울기가 완만해지고 곡선이 왼쪽으로 옮겨 꺼짐 전류가 크게 는다.', 'Heating flattens the slope and shifts the curve left, so the off current rises sharply.') : s.v < 0.3 ? L('문턱 전압을 낮추면 곡선 전체가 왼쪽으로 옮겨 꺼짐 전류가 지수적으로 커진다.', 'Lowering the threshold shifts the whole curve left and the off current grows exponentially.') : s.m > 1.5 ? L('m이 크면 같은 전류 변화에 더 큰 게이트 전압이 필요하다.', 'With a large m, the same current change needs more gate voltage.') : L('점선은 상온의 한계인 약 60 mV/dec의 기울기이다.', 'The dashed line shows the room-temperature limit of about 60 mV/dec.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 42 : 62, x1 = W - (nr ? 10 : 24), y0 = 20, y1 = H - 38, lo = -13, hi = -3, X = (v) => x0 + v / 0.8 * (x1 - x0), Y = (i) => y1 - (clamp(lg(i), lo, hi) - lo) / (hi - lo) * (y1 - y0), vth = vthT(s);
      for (let e = lo + 1; e <= hi; e += 2) { const y = Y(10 ** e); ln(g, [[x0, y], [x1, y]], P.line, 0.8); tx(g, `10${sup(e)}`, x0 - 6, y + 4, { c: P.sub, s: 11, a: 'right' }); }
      tx(g, 'I_{D} (A/µm)', x0 + 2, 13, { c: P.sub, s: 12 }); ln(g, [[x0, y1], [x1, y1]], P.line, 1.4);
      [0, 0.2, 0.4, 0.6, 0.8].forEach((v) => tx(g, v.toFixed(1), X(v), y1 + 16, { c: P.sub, s: 11, a: v === 0.8 ? 'right' : 'center' })); tx(g, L('게이트 전압 (V)', 'Gate voltage (V)'), x1, y1 + 31, { c: P.sub, s: 11.5, a: 'right' });
      const cu = (th, m, T) => { const p = []; for (let i = 0; i <= 100; i++) { const v = i * 0.008; p.push([X(v), Y(ekv(v, th, m, T))]); } return p; };
      ln(g, cu(0.35, 1.3, 300), P.sub, 1.5, [5, 5]); const ref = ekv(0, vth, s.m, s.T), vr = Math.min(vth, 0.06 * (lg(1e-6) - lg(ref)));
      if (vr > 0.02) { ln(g, [[X(0), Y(ref)], [X(vr), Y(ref * 10 ** (vr / 0.0595))]], P.e, 1.4, [2, 3]); }
      ln(g, cu(vth, s.m, s.T), P.ac, 2.8);
      ln(g, [[X(vth), y1], [X(vth), y0 + 16]], P.e, 1.2, [3, 4]); tx(g, 'V_{th}', X(vth) + 5, y0 + 26, { c: P.e, s: 13, w: 800 });
      // 전류 10배 계단
      const S = s.m * vt(s.T) * LN10, a = Math.max(0.01, vth - 2.6 * S), b = a + S, ia = ekv(a, vth, s.m, s.T), ib = ekv(b, vth, s.m, s.T);
      ln(g, [[X(a), Y(ia)], [X(b), Y(ia)], [X(b), Y(ib)]], P.ink, 1.6); tx(g, `${(S * 1000).toFixed(0)} mV`, X(b) + 5, Y(ia) + 4, { c: P.ink, s: 12, w: 800 }); tx(g, L('10배', '×10'), X(b) + 5, (Y(ia) + Y(ib)) / 2 + 2, { c: P.sub, s: 11.5 });
      dot(g, P, X(0), Y(ref), P.p, 6); tx(g, L('꺼짐 전류', 'Off current'), X(0) + 8, Y(ref) + 18, { c: P.p, s: 12, w: 800 });
    }
  };

  // ========== 누설 1. 네 갈래 경로 ==========
  function leaks(s) {
    const T = s.T + 273.15, vth = s.v - 0.001 * (s.T - 25);
    return [1e-6 * Math.exp(-vth / (1.3 * vt(T))), 6e-12 * 10 ** ((1.4 - s.x) / 0.2), 2e-12 * 10 ** ((1.4 - s.x) / 0.6) * (1 + 0.004 * (s.T - 25)), 1e-12 * ni(T) / ni(298.15)];
  }
  const LK = () => [L('서브스레숄드', 'Subthreshold'), L('게이트 터널링', 'Gate tunneling'), 'GIDL', L('접합', 'Junction')], LKC = (P) => [P.ac, P.e, P.p, P.ok];
  REG['leak-paths'] = {
    title: () => L('꺼진 트랜지스터의 새는 길', 'Leak paths of an off transistor'), h: (w) => (w < 520 ? 408 : 290), st: { T: 25, v: 0.35, x: 1.4 },
    ctl: [{ k: 'T', n: () => L('온도', 'Temperature'), min: 25, max: 125, step: 1, f: (s) => s.T.toFixed(0) + ' °C' }, { k: 'v', n: () => L('문턱 전압', 'Threshold voltage'), min: 0.2, max: 0.5, step: 0.005, f: (s) => s.v.toFixed(2) + ' V' }, { k: 'x', n: () => L('산화막 두께 (SiO₂)', 'Oxide thickness (SiO₂)'), min: 1, max: 2.4, step: 0.02, f: (s) => s.x.toFixed(2) + ' nm' }],
    auto(s, t) { const q = t % 18; s.T = q < 6 ? cyc([25, 125, 125, 25], q, 2) : 25; s.v = q >= 6 && q < 12 ? cyc([0.35, 0.22, 0.48, 0.35], q - 6, 2) : 0.35; s.x = q >= 12 ? cyc([1.4, 1.0, 2.2, 1.4], q - 12, 2) : 1.4; },
    read(s) { const a = leaks(s), sum = a.reduce((p, c) => p + c, 0), i = a.indexOf(Math.max(...a)); return [[L('꺼짐 전류 합', 'Total off current'), amp(sum)], [L('가장 큰 경로', 'Largest path'), LK()[i]], [L('25 °C 기준 대비', 'vs the 25 °C default'), times(sum / leaks({ T: 25, v: 0.35, x: 1.4 }).reduce((p, c) => p + c, 0))]]; },
    say: (s) => (s.x < 1.2 ? L('산화막이 얇아지면 터널링이 두께에 지수적으로 커져 가장 큰 경로가 된다. 값은 경향을 보이기 위한 예시이다.', 'Thin oxide makes tunneling grow exponentially until it dominates. Values are illustrative.') : s.T > 80 ? L('고온에서는 서브스레숄드와 접합 누설이 크게 늘고, 터널링은 거의 그대로이다. 값은 예시이다.', 'Hot silicon raises subthreshold and junction leakage sharply while tunneling barely changes. Values are illustrative.') : L('경로마다 민감한 변수가 다르다. 값은 경향을 보이기 위한 예시이다.', 'Each path responds to a different variable. Values are illustrative.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 24, sw = nr ? W - 2 * pad : (W - 2 * pad) * 0.56, x0 = pad, yg = 24, ho = 5 + (s.x - 1) * 14, ys = yg + 34 + ho, hs = (nr ? 218 : H - 10) - ys, a = leaks(s), C = LKC(P);
      box(g, x0, ys, sw, hs, P.pt, 1, 8); tx(g, L('P형 기판', 'P-type body'), x0 + 8, ys + hs - 8, { c: P.p, s: 12 });
      const xa = x0 + sw * 0.28, xb = x0 + sw * 0.72, jd = Math.min(46, hs * 0.42);
      nSD(g, P, x0 + 6, ys, xa - x0 - 6 + 8, jd); nSD(g, P, xb - 8, ys, x0 + sw - xb + 2, jd);
      tx(g, L('소스', 'Source'), x0 + 14, ys + jd / 2 + 4, { c: P.n, s: 12.5, w: 800 }); tx(g, L('드레인', 'Drain'), x0 + sw - 14, ys + jd / 2 + 4, { c: P.n, s: 12.5, w: 800, a: 'right' });
      box(g, xa, ys - ho, xb - xa, ho, P.e, 0.35, 0); box(g, xa, ys - ho - 34, xb - xa, 34, P.line, 1, 5); tx(g, L('게이트 0 V', 'Gate 0 V'), (xa + xb) / 2, ys - ho - 12, { c: P.ink, s: 12.5, w: 800, a: 'center' });
      const paths = [[[xa - 4, ys + 12], [xa + 16, ys + 8], [xb - 16, ys + 8], [xb + 4, ys + 12]], [[xa + (xb - xa) * 0.4, ys + 10], [xa + (xb - xa) * 0.4, ys - ho - 12]], [[xb + 3, ys + 5], [xb - 14, ys + 24], [xb - 26, ys + hs - 14]], [[xb + (x0 + sw - xb) * 0.55, ys + jd - 8], [xb + (x0 + sw - xb) * 0.55, ys + hs - 10]]];
      paths.forEach((p, k) => {
        ln(g, p, C[k], 1.3, [3, 4]); const len = []; let tot = 0; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); len.push(d); tot += d; }
        const n = Math.round(clamp((lg(a[k]) + 12.6) * 2.2, 0, 10)); for (let i = 0; i < n; i++) { let d = ((t * 38 / tot + i / n) % 1) * tot, j = 0; while (j < len.length - 1 && d > len[j]) d -= len[j++]; const q = d / len[j]; dot(g, P, mix(p[j][0], p[j + 1][0], q), mix(p[j][1], p[j + 1][1], q), C[k], 3.6); }
      });
      const nums = [[(xa + xb) / 2, ys + 24], [xa + (xb - xa) * 0.4 - 12, ys - ho - 2], [xb - 40, ys + hs * 0.6], [xb + (x0 + sw - xb) * 0.55 + 12, ys + hs * 0.72]];
      nums.forEach((p, k) => { box(g, p[0] - 9, p[1] - 9, 18, 18, C[k], 1, 9); tx(g, String(k + 1), p[0], p[1] + 4, { c: P.bg, s: 11.5, w: 800, a: 'center' }); });
      const bx = nr ? pad : x0 + sw + 30, bw = W - pad - bx, by = nr ? 244 : 30, rh = nr ? 40 : 58, f = (i) => clamp((lg(i) + 13) / 6, 0.01, 1);
      LK().forEach((name, k) => { const y = by + k * rh; tx(g, `${k + 1} ${name}`, bx, y - 4, { c: C[k], s: 12.5, w: 800 }); tx(g, amp(a[k]), bx + bw, y - 4, { c: P.ink, s: 12, a: 'right' }); box(g, bx, y + 2, bw, 11, P.soft); box(g, bx, y + 2, bw * f(a[k]), 11, C[k]); });
      if (!nr) tx(g, L('로그 눈금 막대: 100 fA/µm ~ 100 nA/µm', 'Log-scale bars, 100 fA/µm to 100 nA/µm'), bx, H - 6, { c: P.sub, s: 11 });
    }
  };

  // ========== 누설 2. 게이트 터널링과 high-k ==========
  const K1 = 5.89, K2 = 2.0, IL = 0.5, tun = (s) => { const hk = s.m === 'hk' ? (s.e - IL) * 22 / 3.9 : 0, t1 = s.m === 'hk' ? IL : s.e; return { t1, hk, phys: t1 + hk, S: 2 * (K1 * t1 + K2 * hk) }; };
  const less = (r) => (r >= 1 ? times(r) : r > 1e-4 ? '1/' + Math.round(1 / r).toLocaleString('en-US') : '1/' + sci(1 / r));
  REG['leak-tunnel'] = {
    title: () => L('같은 용량, 다른 두께', 'Same capacitance, different thickness'), h: (w) => (w < 520 ? 362 : 340), st: { e: 1.2, m: 'sio' },
    ctl: [{ k: 'm', seg: [['sio', () => 'SiO₂'], ['hk', () => L('high-k 적층', 'High-k stack')]] }, { k: 'e', n: () => L('등가 산화막 두께 (EOT)', 'Equivalent oxide thickness'), min: 0.8, max: 2.4, step: 0.02, f: (s) => s.e.toFixed(2) + ' nm' }],
    auto(s, t) { const q = t % 16; s.m = (q < 4) || (q >= 8 && q < 12) ? 'sio' : 'hk'; s.e = q < 8 ? 1.2 : cyc([1.2, 0.9, 2, 1.2], q - 8, 2.66); },
    read(s) { const r = tun(s); return [[L('실제 두께', 'Physical thickness'), r.phys.toFixed(1) + ' nm'], [L('터널링 확률', 'Tunneling probability'), sci(Math.exp(-r.S))], [L('같은 EOT의 SiO₂ 대비', 'vs SiO₂ of the same EOT'), s.m === 'sio' ? L('기준', 'Reference') : less(Math.exp(2 * K1 * s.e - r.S))]]; },
    say: (s) => (s.m === 'hk' ? L('계면층 0.5 nm 위에 HfO₂를 두껍게 올리면 게이트 용량은 같고 통과 확률은 훨씬 작아진다. 직사각형 장벽으로 단순화한 계산이다.', 'A thick HfO₂ film on a 0.5 nm interfacial layer keeps the same capacitance with far less tunneling. The barrier is simplified to rectangles.') : L('SiO₂는 두께가 0.2 nm 얇아질 때마다 통과 확률이 약 10배 커진다.', 'For SiO₂, every 0.2 nm thinner raises the tunneling probability about tenfold.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 24, r = tun(s), px = (nr ? W - 2 * pad - 130 : W - 2 * pad - 300) / 9, xa = pad + (nr ? 62 : 150), x1 = xa + r.t1 * px, x2 = x1 + r.hk * px, base = 150, Y = (e) => base - e * 36;
      tx(g, L('전자가 만나는 장벽', 'The barrier an electron meets'), pad, 14, { c: P.sub, s: 12 });
      box(g, pad, base, xa - pad, 34, P.nt, 1, 0); tx(g, L('채널', 'Channel'), pad + 6, base + 22, { c: P.n, s: 12.5, w: 800 });
      box(g, xa, Y(3.15), x1 - xa, base + 34 - Y(3.15), P.e, 0.3, 0); ln(g, [[pad, base], [xa, base], [xa, Y(3.15)], [x1, Y(3.15)]], P.ink, 2);
      tx(g, 'SiO₂ 3.15 eV', x1 + 6, Y(3.15) + 10, { c: P.e, s: 12, w: 800 });
      if (r.hk) { box(g, x1, Y(1.4), x2 - x1, base + 34 - Y(1.4), P.ac, 0.22, 0); ln(g, [[x1, Y(3.15)], [x1, Y(1.4)], [x2, Y(1.4)]], P.ink, 2); tx(g, 'HfO₂ 1.4 eV', x1 + 6, Y(1.4) - 7, { c: P.ac, s: 12, w: 800 }); }
      ln(g, [[x2, Y(r.hk ? 1.4 : 3.15)], [x2, base], [W - pad, base]], P.ink, 2); box(g, x2, base, W - pad - x2, 34, P.line, 0.6, 0); tx(g, L('게이트', 'Gate'), W - pad - 6, base + 22, { c: P.ink, s: 12.5, w: 800, a: 'right' });
      // 전자와 파동
      for (let i = 0; i < 8; i++) { const q = Math.abs(((t * 0.5 + hsh(i)) % 1) * 2 - 1); elec(g, P, pad + 8 + (xa - pad - 18) * q, base - 10 - hsh(i + 4) * 24, 1, 3.4); }
      const k = clamp((Math.exp(-r.S / 6)) * 30, 0.4, 8), w1 = []; for (let x = x2; x <= W - pad; x += 2) w1.push([x, base - 22 + Math.sin(x / 6 - t * 8) * k]); ln(g, w1, P.n, 1.4);
      const w0 = []; for (let x = pad; x <= xa; x += 2) w0.push([x, base - 48 + Math.sin(x / 6 - t * 8) * 9]); ln(g, w0, P.n, 1.6);
      // 파동 세기 (로그)
      const gy = base + 62, gh = H - gy - 22, D = 16, ly = (d) => gy + clamp(d, 0, D) / D * gh;
      tx(g, L('장벽 속에서 줄어드는 전자의 존재 확률 (로그)', 'Probability decaying inside the barrier (log)'), pad, gy - 10, { c: P.sub, s: 12 });
      [0, 5, 10, 15].forEach((d) => { ln(g, [[xa, ly(d)], [W - pad, ly(d)]], P.line, 0.7); tx(g, d ? `10${sup(-d)}` : '1', xa - 6, ly(d) + 4, { c: P.sub, s: 11, a: 'right', bg: P.bg }); });
      const d1 = 2 * K1 * r.t1 / LN10, d2 = r.S / LN10; ln(g, [[pad, ly(0)], [xa, ly(0)], [x1, ly(d1)], [x2, ly(d2)], [W - pad, ly(d2)]], P.ac, 2.6);
      if (r.hk) { const so = 2 * K1 * s.e / LN10, xs = xa + s.e * px; ln(g, [[xa, ly(0)], [xs, ly(so)], [W - pad, ly(so)]], P.e, 1.5, [5, 4]); tx(g, L('점선: 같은 EOT의 SiO₂', 'Dashed: SiO₂, same EOT'), W - pad, ly(1.9), { c: P.e, s: 11, a: 'right' }); }
      dot(g, P, x2, ly(d2), P.ac, 5);
    }
  };

  // ========== 누설 3. 꺼짐 구간의 전류 곡선 ==========
  function ivl(vg, T) { const K = T + 273.15, vth = 0.4 - 0.001 * (T - 25), sub = 1e-6 * Math.log(1 + Math.exp((vg - vth) / (2.6 * vt(K)))) ** 2 / 1, es = Math.max(0.05, 1.0 - vg), gidl = 3e-7 * es * Math.exp(-11 / es) * (1 + 0.004 * (T - 25)), floor = 1e-12 * ni(K) / ni(298.15) + 2e-13; return [sub, gidl, floor]; }
  REG['leak-iv'] = {
    title: () => L('게이트 전압에 따른 누설 성분', 'Leakage parts against gate voltage'), h: (w) => (w < 520 ? 276 : 310), st: { v: 0, T: 25 },
    ctl: [{ k: 'v', n: () => L('게이트 전압', 'Gate voltage'), min: -0.6, max: 0.8, step: 0.01, f: (s) => s.v.toFixed(2) + ' V' }, { k: 'T', n: () => L('온도', 'Temperature'), min: 25, max: 125, step: 1, f: (s) => s.T.toFixed(0) + ' °C' }],
    auto(s, t) { const q = t % 16; s.v = q < 10 ? cyc([0, -0.55, 0, 0.6, 0.6, 0], q, 2) : 0; s.T = q >= 10 ? cyc([25, 125, 25], q - 10, 3) : 25; },
    read(s) { const a = ivl(s.v, s.T), sum = a[0] + a[1] + a[2], i = a.indexOf(Math.max(...a)); return [[L('드레인 전류', 'Drain current'), amp(sum)], [L('지배하는 성분', 'Dominant part'), [L('서브스레숄드', 'Subthreshold'), 'GIDL', L('접합 바닥', 'Junction floor')][i]]]; },
    say: (s) => (s.v < -0.25 ? L('게이트를 음으로 더 내리면 게이트와 드레인의 전압 차가 커져 GIDL이 다시 올라온다.', 'Driving the gate further negative widens the gate–drain voltage, so GIDL climbs again.') : s.v > 0.35 ? L('문턱 전압을 넘으면 누설이 아니라 채널의 켜짐 전류이다.', 'Above threshold this is no longer leakage but the on current.') : L('꺼짐 부근에서는 직선으로 보이는 서브스레숄드 전류가 주를 이룬다. 값은 예시이다.', 'Near off, the straight subthreshold line dominates. Values are illustrative.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 42 : 62, x1 = W - (nr ? 10 : 24), y0 = 20, y1 = H - 38, lo = -13, hi = -4, X = (v) => x0 + (v + 0.6) / 1.4 * (x1 - x0), Y = (i) => y1 - (clamp(lg(Math.max(i, 1e-20)), lo, hi) - lo) / (hi - lo) * (y1 - y0);
      for (let e = lo + 1; e <= hi; e += 2) { const y = Y(10 ** e); ln(g, [[x0, y], [x1, y]], P.line, 0.8); tx(g, `10${sup(e)}`, x0 - 6, y + 4, { c: P.sub, s: 11, a: 'right' }); }
      tx(g, 'I_{D} (A/µm)', x0 + 2, 13, { c: P.sub, s: 12 }); ln(g, [[x0, y1], [x1, y1]], P.line, 1.4); ln(g, [[X(0), y0], [X(0), y1]], P.line, 1.4);
      [-0.6, -0.3, 0, 0.3, 0.6].forEach((v) => tx(g, String(v).replace('-', '−'), X(v), y1 + 16, { c: P.sub, s: 11, a: v === -0.6 ? 'left' : 'center' })); tx(g, L('게이트 전압 (V)', 'Gate voltage (V)'), x1, y1 + 31, { c: P.sub, s: 11.5, a: 'right' });
      const cu = (f) => { const p = []; for (let i = 0; i <= 140; i++) { const v = -0.6 + i * 0.01; p.push([X(v), Y(f(ivl(v, s.T)))]); } return p; };
      const clip = (p) => p.filter((q) => q[1] < y1 - 0.5);
      ln(g, clip(cu((a) => a[0])), P.ac, 1.5, [5, 4]); ln(g, clip(cu((a) => a[1])), P.p, 1.5, [5, 4]); ln(g, clip(cu((a) => a[2])), P.ok, 1.5, [5, 4]); ln(g, cu((a) => a[0] + a[1] + a[2]), P.ink, 2.6);
      tx(g, 'GIDL', X(-0.58), y0 + (y1 - y0) * 0.42, { c: P.p, s: 12.5, w: 800 }); tx(g, L('접합 바닥', 'Junction floor'), X(-0.2), Y(ivl(-0.2, s.T)[2]) + 16, { c: P.ok, s: 12, w: 800, a: 'center' }); tx(g, L('서브스레숄드', 'Subthreshold'), X(0.17), y0 + (y1 - y0) * 0.22, { c: P.ac, s: 12.5, w: 800, a: 'right' });
      const a = ivl(s.v, s.T); dot(g, P, X(s.v), Y(a[0] + a[1] + a[2]), P.e, 6);
    }
  };

  // ========== 누설 4. 직렬로 쌓은 트랜지스터 ==========
  function stk(s) {
    const T = vt(300), n = 1.3 * T, eta = s.e / 1000, gm = 0.1, i = (vgs, vds, vsb) => Math.exp((vgs - 0.35 + eta * vds - gm * vsb) / n) * (1 - Math.exp(-vds / T));
    const vx = bis((x) => i(-x, s.d - x, x) - i(0, x, 0), 0, s.d), one = i(0, s.d, 0), two = i(0, vx, 0); return { vx, one, two, r: one / two };
  }
  REG['leak-stack'] = {
    title: () => L('직렬로 쌓으면 덜 샌다', 'Stacked transistors leak less'), h: (w) => (w < 520 ? 268 : 274), st: { d: 0.8, e: 100 },
    ctl: [{ k: 'd', n: () => L('전원 전압', 'Supply voltage'), min: 0.4, max: 1.2, step: 0.01, f: (s) => s.d.toFixed(2) + ' V' }, { k: 'e', n: () => 'DIBL', min: 0, max: 200, step: 1, f: (s) => s.e.toFixed(0) + ' mV/V' }],
    auto(s, t) { const q = t % 14; s.e = q < 8 ? cyc([100, 190, 20, 100], q, 2.66) : 100; s.d = q >= 8 ? cyc([0.8, 1.2, 0.5, 0.8], q - 8, 2) : 0.8; },
    read(s) { const r = stk(s); return [[L('중간 마디 전압', 'Middle node voltage'), (r.vx * 1000).toFixed(0) + ' mV'], [L('직렬 두 개의 누설', 'Leakage of the stack'), times(r.two / r.one)], [L('줄어든 배수', 'Reduction'), r.r.toFixed(1) + L('배', '×')]]; },
    say: (s) => (s.e < 40 ? L('DIBL이 작으면 중간 마디가 낮게 머물러 줄어드는 폭도 작다.', 'With little DIBL the middle node stays low and the reduction is smaller.') : L('중간 마디가 조금 올라가면 위 트랜지스터의 게이트-소스 전압이 음이 되고, 두 트랜지스터의 드레인 전압이 나뉜다.', 'The middle node rises a little, giving the top transistor a negative gate–source voltage and splitting the drain voltage.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, r = stk(s), c1 = W * (nr ? 0.2 : 0.18), c2 = W * (nr ? 0.5 : 0.42), top = 34, bot = H - 30;
      const fet = (x, y, lb) => { ln(g, [[x, y - 26], [x, y - 12], [x + 12, y - 12], [x + 12, y + 12], [x, y + 12], [x, y + 26]], P.ink, 2); ln(g, [[x + 18, y - 11], [x + 18, y + 11]], P.ink, 2.6); ln(g, [[x + 18, y], [x + 32, y]], P.ink, 1.8); tx(g, lb, x + 35, y + 4, { c: P.sub, s: 11.5 }); };
      const rail = (x) => { ln(g, [[x - 16, top], [x + 16, top]], P.p, 2.6); tx(g, 'V_{DD}', x, top - 8, { c: P.p, s: 12.5, w: 800, a: 'center' }); ln(g, [[x - 14, bot], [x + 14, bot]], P.sub, 2.6); ln(g, [[x - 8, bot + 6], [x + 8, bot + 6]], P.sub, 2); };
      const flow = (x, i, c) => { const n = Math.round(clamp(1 + i * 7, 1, 8)); for (let k = 0; k < n; k++) { const q = (t * 0.25 * Math.max(0.35, i) + k / n) % 1; dot(g, P, x, mix(top + 4, bot - 4, q), c, 3.4); } };
      const yc = (top + bot) / 2; rail(c1); ln(g, [[c1, top], [c1, yc - 26]], P.ink, 2); fet(c1, yc, '0 V'); ln(g, [[c1, yc + 26], [c1, bot]], P.ink, 2); flow(c1, 1, P.p);
      const ya = top + (bot - top) * 0.28, yb = top + (bot - top) * 0.74; rail(c2); ln(g, [[c2, top], [c2, ya - 26]], P.ink, 2); fet(c2, ya, '0 V'); ln(g, [[c2, ya + 26], [c2, yb - 26]], P.ink, 2); fet(c2, yb, '0 V'); ln(g, [[c2, yb + 26], [c2, bot]], P.ink, 2); flow(c2, r.two / r.one, P.ac);
      dot(g, P, c2, (ya + yb) / 2, P.e, 6); tx(g, `V_{x} ${(r.vx * 1000).toFixed(0)} mV`, c2 + 10, (ya + yb) / 2 + 4, { c: P.e, s: 12.5, w: 800 });
      const bx = W * (nr ? 0.74 : 0.62), bw = (W - bx - 12) / 2 - 6, h = bot - top - 22, bar = (x, v, c, lb) => { box(g, x, top, bw, h, P.soft); box(g, x, top + h * (1 - v), bw, Math.max(3, h * v), c); tx(g, lb, x + bw / 2, bot + 2, { c: P.sub, s: 11.5, a: 'center' }); tx(g, v >= 0.995 ? '1' : v >= 0.01 ? v.toFixed(2) : sci(v), x + bw / 2, top + h * (1 - v) - 6, { c, s: 12.5, w: 800, a: 'center' }); };
      tx(g, L('누설 전류', 'Leakage'), bx, 14, { c: P.sub, s: 12 }); bar(bx, 1, P.p, L('하나', 'One')); bar(bx + bw + 10, clamp(r.two / r.one, 0, 1), P.ac, L('둘', 'Two'));
    }
  };

  // ========== 단채널 1. 전하 공유 ==========
  function share(s) {
    const na = 10 ** s.a, f = vt(300) * Math.log(na / NI), w = Math.sqrt(2 * EPS * 2 * f / (Q * na)) * 1e7, d = s.x * (Math.sqrt(1 + 2 * w / s.x) - 1), bot = s.l - 2 * d, part = bot >= 0 ? 1 - d / s.l : s.l / (4 * d);
    return { w, d, bot, part, dv: Q * na * w * 1e-7 / cox(2) * (1 - part) };
  }
  REG['sce-share'] = {
    title: () => L('소스·드레인이 나눠 갖는 전하', 'Charge shared with source and drain'), h: (w) => (w < 520 ? 290 : 320), st: { l: 150, x: 30, a: 18 },
    ctl: [{ k: 'l', n: () => L('채널 길이', 'Channel length'), min: 40, max: 200, step: 1, f: (s) => s.l.toFixed(0) + ' nm' }, { k: 'x', n: () => L('접합 깊이', 'Junction depth'), min: 10, max: 60, step: 1, f: (s) => s.x.toFixed(0) + ' nm' }, { k: 'a', n: () => L('채널 도핑', 'Channel doping'), min: 17.6, max: 18.7, step: 0.02, f: (s) => sci(10 ** s.a) + ' cm⁻³' }],
    auto(s, t) { const q = t % 18; s.l = q < 7 ? cyc([180, 50, 50, 180], q, 2.33) : 80; s.x = q >= 7 && q < 12.5 ? cyc([30, 60, 12, 30], q - 7, 1.83) : 30; s.a = q >= 12.5 ? cyc([18, 18.65, 17.7, 18], q - 12.5, 1.83) : 18; },
    read(s) { const r = share(s); return [[L('공핍층 깊이', 'Depletion depth'), r.w.toFixed(0) + ' nm'], [L('게이트가 만드는 몫', 'Share made by the gate'), (r.part * 100).toFixed(0) + '%'], [L('문턱 전압 감소', 'Threshold drop'), (r.dv * 1000).toFixed(0) + ' mV']]; },
    say: (s) => { const r = share(s); return r.bot < 0 ? L('두 접합의 영역이 아래에서 겹친다. 이 단순한 모형이 성립하는 범위를 벗어난 길이이다.', 'The two junction regions overlap below the gate, beyond the range of this simple model.') : r.part > 0.85 ? L('채널이 길면 소스·드레인이 가져가는 삼각형이 전체에 비해 작다.', 'In a long channel the corner triangles taken by source and drain are small.') : L('채널이 짧아지면 삼각형의 비중이 커져 게이트가 만들 전하가 줄고 문턱 전압이 내려간다.', 'As the channel shrinks the triangles take a larger share, the gate makes less charge, and the threshold drops.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 8 : 24, sd = nr ? 46 : 110, k = (W - 2 * pad - 2 * sd) / 200, cx = W / 2, xa = cx - s.l * k / 2, xb = cx + s.l * k / 2, ys = 62, r = share(s), kv = Math.min(k, (H - ys - 44) / 72), xj = s.x * kv, wd = r.w * kv;
      box(g, pad, ys, W - 2 * pad, H - ys - 8, P.pt, 1, 8);
      box(g, xa, ys - 7, xb - xa, 7, P.e, 0.35, 0); box(g, xa, ys - 39, xb - xa, 32, P.line, 1, 5); tx(g, L('게이트', 'Gate'), cx, ys - 18, { c: P.ink, s: 12.5, w: 800, a: 'center' });
      const d = r.d * k, m = Math.min(d, (xb - xa) / 2), q = r.bot < 0 ? wd * (xb - xa) / 2 / d : wd;
      // 게이트 몫(사다리꼴)과 접합 몫(삼각형)
      poly(g, [[xa, ys], [xb, ys], [xb - m, ys + q], [xa + m, ys + q]], P.ac, 0.24); poly(g, [[xa, ys], [xa + m, ys + q], [xa, ys + q]], P.e, 0.4); poly(g, [[xb, ys], [xb - m, ys + q], [xb, ys + q]], P.e, 0.4);
      ln(g, [[xa, ys], [xa + m, ys + q], [xb - m, ys + q], [xb, ys]], P.ac, 2); ln(g, [[pad, ys + wd], [xa, ys + wd]], P.sub, 1.4, [4, 4]); ln(g, [[xb, ys + wd], [W - pad, ys + wd]], P.sub, 1.4, [4, 4]);
      for (let y = ys + 10; y < ys + q - 4; y += 17) for (let x = xa + 10; x < xb - 4; x += 19) { const u = (y - ys) / q * m, own = x > xa + u && x < xb - u; g.strokeStyle = own ? P.ac : P.e; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x - 3.4, y); g.lineTo(x + 3.4, y); g.stroke(); }
      nSD(g, P, pad + 4, ys, xa - pad - 4, xj); nSD(g, P, xb, ys, W - pad - 4 - xb, xj);
      tx(g, L('소스', 'Source'), pad + 10, ys + xj / 2 + 4, { c: P.n, s: 12.5, w: 800 }); tx(g, L('드레인', 'Drain'), W - pad - 10, ys + xj / 2 + 4, { c: P.n, s: 12.5, w: 800, a: 'right' });
      const yb = ys + wd + 18; tx(g, L('게이트 몫', 'Gate share'), cx, yb, { c: P.ac, s: 12.5, w: 800, a: 'center', bg: P.bg }); tx(g, L('소스·드레인 몫', 'Source/drain share'), pad + 8, H - 16, { c: P.e, s: 12, w: 800 }); tx(g, `L ${s.l.toFixed(0)} nm`, W - pad - 8, H - 16, { c: P.sub, s: 12, a: 'right' });
    }
  };

  // ========== 단채널 2. 문턱 전압 롤오프와 DIBL ==========
  function roll(s, l, vd) {
    const na = 10 ** s.a, f = vt(300) * Math.log(na / NI), w = Math.sqrt(2 * EPS * 2 * f / (Q * na)), lt = Math.sqrt(EPS / EOX * s.x * 1e-7 * w), vbi = vt(300) * Math.log(na * 1e20 / (NI * NI)), v0 = -0.56 - f + 2 * f + Q * na * w / cox(s.x), u = l * 1e-7 / lt;
    return { lt: lt * 1e7, v: v0 - (2 * (vbi - 2 * f) + vd) * (Math.exp(-u / 2) + 2 * Math.exp(-u)), v0 };
  }
  REG['sce-rolloff'] = {
    title: () => L('문턱 전압 롤오프와 DIBL', 'Threshold roll-off and DIBL'), h: (w) => (w < 520 ? 286 : 320), st: { l: 80, x: 2, a: 18, d: 0.8 },
    ctl: [{ k: 'l', n: () => L('채널 길이', 'Channel length'), min: 30, max: 200, step: 1, f: (s) => s.l.toFixed(0) + ' nm' }, { k: 'd', n: () => L('높은 드레인 전압', 'High drain voltage'), min: 0.05, max: 1.2, step: 0.01, f: (s) => s.d.toFixed(2) + ' V' }, { k: 'x', n: () => L('산화막 두께', 'Oxide thickness'), min: 1, max: 4, step: 0.05, f: (s) => s.x.toFixed(2) + ' nm' }, { k: 'a', n: () => L('채널 도핑', 'Channel doping'), min: 17.8, max: 18.6, step: 0.02, f: (s) => sci(10 ** s.a) + ' cm⁻³' }],
    auto(s, t) { const q = t % 20; s.l = q < 7 ? cyc([180, 40, 40, 80], q, 2.33) : 60; s.d = q >= 7 && q < 11 ? cyc([0.8, 0.05, 1.2, 0.8], q - 7, 1.33) : 0.8; s.x = q >= 11 && q < 15.5 ? cyc([2, 4, 1, 2], q - 11, 1.5) : 2; s.a = q >= 15.5 ? cyc([18, 18.5, 17.85, 18], q - 15.5, 1.5) : 18; },
    read(s) { const a = roll(s, s.l, 0.05), b = roll(s, s.l, s.d); return [[L('척도 길이', 'Scale length'), a.lt.toFixed(1) + ' nm'], [L('문턱 전압 (높은 V_{DS})', 'Threshold at high V_{DS}'), b.v.toFixed(2) + ' V'], ['DIBL', s.d > 0.08 ? ((a.v - b.v) / (s.d - 0.05) * 1000).toFixed(0) + ' mV/V' : '–'], [L('누설 (긴 채널 대비)', 'Leakage vs long channel'), times(Math.exp((b.v0 - b.v) / (1.3 * vt(300))))]]; },
    say: (s) => (s.l / roll(s, s.l, 0.05).lt > 8 ? L('채널 길이가 척도 길이보다 훨씬 길어 문턱 전압이 거의 일정하다.', 'The channel is far longer than the scale length, so the threshold barely moves.') : s.x < 1.6 ? L('산화막이 얇으면 척도 길이가 줄어 롤오프가 더 짧은 길이로 밀린다.', 'A thinner oxide shortens the scale length and pushes the roll-off to shorter channels.') : L('짧은 쪽으로 갈수록 문턱 전압이 지수적으로 무너지고, 드레인 전압이 높으면 더 내려간다.', 'Toward short channels the threshold collapses exponentially, and a high drain voltage lowers it further.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 40 : 58, x1 = W - (nr ? 10 : 24), y0 = 22, y1 = H - 38, lo = -0.4, hi = 0.6, X = (l) => x0 + (l - 20) / 180 * (x1 - x0), Y = (v) => y1 - (clamp(v, lo, hi) - lo) / (hi - lo) * (y1 - y0);
      [-0.4, -0.2, 0, 0.2, 0.4, 0.6].forEach((v) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, v === 0 ? 1.4 : 0.8); tx(g, v.toFixed(1).replace('-', '−'), x0 - 6, Y(v) + 4, { c: P.sub, s: 11, a: 'right' }); });
      tx(g, L('문턱 전압 (V)', 'Threshold (V)'), x0 + 2, 13, { c: P.sub, s: 12 }); [20, 50, 100, 150, 200].forEach((l) => tx(g, String(l), X(l), y1 + 16, { c: P.sub, s: 11, a: l === 200 ? 'right' : 'center' })); tx(g, L('채널 길이 (nm)', 'Channel length (nm)'), x1, y1 + 31, { c: P.sub, s: 11.5, a: 'right' });
      const cu = (v) => { const p = []; for (let l = 20; l <= 200; l += 2) { const y = roll(s, l, v).v; if (y > lo) p.push([X(l), Y(y)]); } return p; };
      const v0 = roll(s, 200, 0.05).v0; ln(g, [[x0, Y(v0)], [x1, Y(v0)]], P.sub, 1.3, [3, 4]); tx(g, L('긴 채널', 'Long channel'), x1, Y(v0) - 6, { c: P.sub, s: 11.5, a: 'right' });
      ln(g, cu(0.05), P.n, 2.2); ln(g, cu(s.d), P.ac, 2.8);
      const a = roll(s, s.l, 0.05), b = roll(s, s.l, s.d); ln(g, [[X(s.l), y1], [X(s.l), y0]], P.line, 1.2, [3, 4]);
      if (Y(b.v) - Y(a.v) > 6) arw(g, X(s.l), Y(a.v), X(s.l), Y(b.v), P.e, 1.8);
      dot(g, P, X(s.l), Y(a.v), P.n, 5); dot(g, P, X(s.l), Y(b.v), P.ac, 5.5);
      tx(g, 'V_{DS} 0.05 V', x1, y1 - 24, { c: P.n, s: 12, w: 800, a: 'right' }); tx(g, `V_{DS} ${s.d.toFixed(2)} V`, x1, y1 - 7, { c: P.ac, s: 12, w: 800, a: 'right' });
    }
  };

  // ========== 채널 길이 변조 ==========
  const CL = { vt: 0.5, na: 4e17, phi: 0.44, vov: 0.8 }, dL = (vd, vov) => { if (vd <= vov) return 0; return Math.sqrt(2 * EPS / (Q * CL.na)) * (Math.sqrt(CL.phi + vd) - Math.sqrt(CL.phi + vov)) * 1e7; };
  REG['clm-pinch'] = {
    title: () => L('핀치오프점의 이동', 'The moving pinch-off point'), h: (w) => (w < 520 ? 252 : 262), st: { d: 0.2, l: 400 },
    ctl: [{ k: 'd', n: () => L('드레인 전압', 'Drain voltage'), min: 0.05, max: 2.5, step: 0.01, f: (s) => s.d.toFixed(2) + ' V' }, { k: 'l', n: () => L('채널 길이', 'Channel length'), min: 200, max: 1000, step: 10, f: (s) => s.l.toFixed(0) + ' nm' }],
    auto(s, t) { const q = t % 18; s.d = q < 11 ? cyc([0.2, 0.8, 2.4, 2.4, 0.2], q, 2.75) : 2.2; s.l = q >= 11 ? cyc([400, 200, 1000, 400], q - 11, 2.33) : 400; },
    read(s) { const d = dL(s.d, CL.vov), sat = s.d > CL.vov; return [[L('동작 영역', 'Region'), sat ? L('포화', 'Saturation') : L('선형', 'Linear')], [L('줄어든 길이 ΔL', 'Length lost ΔL'), d.toFixed(0) + ' nm'], [L('유효 채널 길이', 'Effective length'), (s.l - d).toFixed(0) + ' nm'], [L('전류 증가 (핀치오프 시점 대비)', 'Current gain since pinch-off'), sat ? `+${(d / (s.l - d) * 100).toFixed(1)}%` : '–']]; },
    say: (s) => (s.d <= CL.vov ? L('드레인 전압이 작으면 반전층이 드레인까지 이어져 있다. 핀치오프는 0.8 V에서 시작한다.', 'At low drain voltage the inversion layer reaches the drain. Pinch-off begins at 0.8 V.') : s.l < 320 ? L('짧은 채널에서는 같은 ΔL이 전체 길이의 큰 몫이어서 전류가 눈에 띄게 는다.', 'In a short channel the same ΔL is a large fraction, so the current rises noticeably.') : L('넘치는 전압은 드레인 끝의 공핍 구간이 떠맡고, 그만큼 반전층이 짧아진다.', 'The excess voltage drops across the depleted gap at the drain, shortening the inversion layer.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, sd = nr ? 54 : 130, x0 = pad + sd, x1 = W - pad - sd, ys = 88, d = dL(s.d, CL.vov), xp = x1 - (x1 - x0) * d / s.l, endV = Math.min(s.d, CL.vov);
      box(g, pad, ys, W - 2 * pad, H - ys - 30, P.pt, 1, 8);
      box(g, x0, ys - 10, x1 - x0, 10, P.e, 0.35, 0); box(g, x0, ys - 46, x1 - x0, 36, P.line, 1, 5); tx(g, `${L('게이트', 'Gate')} 1.3 V`, (x0 + x1) / 2, ys - 23, { c: P.ink, s: 12.5, w: 800, a: 'center' });
      nSD(g, P, pad + 4, ys, x0 - pad - 4, 62); nSD(g, P, x1, ys, W - pad - 4 - x1, 62);
      tx(g, L('소스', 'Source'), pad + (x0 - pad) / 2, ys + 36, { c: P.n, s: 12.5, w: 800, a: 'center' }); tx(g, L('드레인', 'Drain'), x1 + (W - pad - x1) / 2, ys + 36, { c: P.n, s: 12.5, w: 800, a: 'center' }); tx(g, `${s.d.toFixed(2)} V`, x1 + (W - pad - x1) / 2, ys + 52, { c: P.n, s: 11.5, a: 'center' });
      // 반전층: 두께는 게이트와 채널의 전압 차를 따른다
      const pts = [[x0, ys]], th = (u) => 22 * Math.sqrt(Math.max(0, 1 - u * (2 * (endV / CL.vov) - (endV / CL.vov) ** 2)));
      for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([mix(x0, xp, u), ys + th(u)]); } pts.push([xp, ys]); poly(g, pts, P.n, 0.55);
      if (d > 0.5) { box(g, xp, ys, x1 - xp, 34, P.dep, 1, 0); box(g, xp, ys, x1 - xp, 34, P.e, 0.18, 0); arw(g, (xp + x1) / 2, ys + 46, xp, ys + 46, P.e, 1.4); arw(g, (xp + x1) / 2, ys + 46, x1, ys + 46, P.e, 1.4); tx(g, `ΔL ${d.toFixed(0)} nm`, x1 - 2, ys + 63, { c: P.e, s: 12.5, w: 800, a: 'right' }); dot(g, P, xp, ys, P.e, 5); }
      const n = 16, sp = 0.18 + Math.min(s.d, CL.vov) * 0.25; for (let i = 0; i < n; i++) { const u = (t * sp + i / n) % 1, x = mix(x0 - 12, x1 + 14, u), in2 = x > xp; elec(g, P, x, ys + (in2 ? 7 + (x - xp) * 0.12 : 5 + hsh(i) * 3), Math.min(1, u * 9, (1 - u) * 9), 2.9); }
      arw(g, (x0 + xp) / 2, H - 14, x0, H - 14, P.sub, 1.2); arw(g, (x0 + xp) / 2, H - 14, xp, H - 14, P.sub, 1.2); tx(g, `L − ΔL = ${(s.l - d).toFixed(0)} nm`, (x0 + xp) / 2, H - 18, { c: P.sub, s: 12, a: 'center' });
    }
  };

  const lam = (l) => 40 / l * 0.6;   // λ(V⁻¹): 채널 400 nm에서 0.06
  const idc = (vg, vd, l) => { const o = vg - 0.5, k = 2e-3 * 400 / l; return vd < o ? k * (o * vd - vd * vd / 2) : k / 2 * o * o * (1 + lam(l) * (vd - o)); };
  REG['clm-out'] = {
    title: () => L('출력 곡선의 기울기', 'Slope of the output curve'), h: (w) => (w < 520 ? 286 : 320), st: { l: 400, g: 1.3, m: 'cu' },
    ctl: [{ k: 'm', seg: [['cu', () => L('출력 곡선', 'Output curves')], ['ex', () => L('왼쪽으로 연장', 'Extend to the left')]] }, { k: 'l', n: () => L('채널 길이', 'Channel length'), min: 200, max: 1000, step: 10, f: (s) => s.l.toFixed(0) + ' nm' }, { k: 'g', n: () => L('게이트 전압', 'Gate voltage'), min: 0.8, max: 1.5, step: 0.01, f: (s) => s.g.toFixed(2) + ' V' }],
    auto(s, t) { const q = t % 16; s.m = q < 9 ? 'cu' : 'ex'; s.l = q < 9 ? cyc([400, 200, 1000, 400], q, 3) : 400; s.g = 1.3; },
    read(s) { const o = s.g - 0.5, i = idc(s.g, o, s.l), la = lam(s.l), ro = 1 / (la * i); return [['λ', la.toFixed(3) + ' V⁻¹'], [L('출력 저항 r_{o}', 'Output resistance r_{o}'), (ro / 1000).toFixed(1) + ' kΩ'], [L('고유 이득 g_{m}r_{o}', 'Intrinsic gain g_{m}r_{o}'), (2 / (o * la)).toFixed(0)]]; },
    say: (s) => (s.m === 'ex' ? L('포화 구간의 직선을 왼쪽으로 늘이면 곡선들이 전압축의 거의 한 점, −1/λ 부근에서 만난다.', 'Extended leftward, the saturation lines meet the voltage axis near one point, about −1/λ.') : s.l < 320 ? L('채널이 짧으면 포화 구간이 눈에 띄게 기운다. 출력 저항과 이득이 작아진다.', 'A short channel tilts the saturation region visibly, lowering output resistance and gain.') : L('채널이 길수록 포화 구간이 수평에 가깝다. 점선은 이상적인 전류원이다.', 'A longer channel gives a flatter saturation region. The dashed line is an ideal current source.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, ex = s.m === 'ex', x0 = nr ? 38 : 56, x1 = W - (nr ? 10 : 24), y0 = 22, y1 = H - 38, la = lam(s.l), va = 1 / la, xa = ex ? -(va + 0.6) : 0, xb = 2.5;
      const imax = idc(1.5, 2.5, s.l) * 1.06, X = (v) => x0 + (v - xa) / (xb - xa) * (x1 - x0), Y = (i) => y1 - clamp(i / imax, 0, 1.05) * (y1 - y0);
      ln(g, [[x0, y1], [x1, y1]], P.line, 1.4); ln(g, [[X(0), y0], [X(0), y1]], P.line, 1.4); tx(g, 'I_{D}', X(0) + 6, 14, { c: P.sub, s: 12.5 }); tx(g, 'V_{DS} (V)', x1, y1 + 31, { c: P.sub, s: 11.5, a: 'right' });
      (ex ? [-Math.round(va * 2 / 3), -Math.round(va / 3), 0, 2] : [0, 1, 2]).forEach((v) => tx(g, String(v).replace('-', '−'), X(v), y1 + 16, { c: P.sub, s: 11, a: 'center' }));
      [0.9, 1.1, 1.3, 1.5].filter((v) => Math.abs(v - s.g) > 0.07).forEach((v) => { const p = []; for (let x = 0; x <= 2.5; x += 0.02) p.push([X(x), Y(idc(v, x, s.l))]); ln(g, p, P.line, 1.8); if (ex) ln(g, [[X(-va), y1], [X(v - 0.5), Y(idc(v, v - 0.5, s.l))]], P.line, 1.1, [4, 4]); });
      const o = s.g - 0.5, i0 = idc(s.g, o, s.l), p = []; for (let x = 0; x <= 2.5; x += 0.02) p.push([X(x), Y(idc(s.g, x, s.l))]);
      ln(g, [[X(o), Y(i0)], [x1, Y(i0)]], P.sub, 1.4, [3, 4]); if (ex) ln(g, [[X(-va), y1], [X(o), Y(i0)]], P.ac, 1.6, [6, 4]); ln(g, p, P.ac, 2.8); dot(g, P, X(o), Y(i0), P.e, 5);
      if (ex) { dot(g, P, X(-va), y1, P.p, 6); tx(g, `−1/λ = −${va.toFixed(1)} V`, X(-va) + 4, y1 - 12, { c: P.p, s: 12.5, w: 800 }); }
      else { tx(g, L('이상적인 전류원', 'Ideal source'), x1, Y(i0) + 15, { c: P.sub, s: 11, a: 'right' }); tx(g, L('핀치오프', 'Pinch-off'), X(o), Y(i0) + 18, { c: P.e, s: 11.5, a: 'center' }); }
    }
  };

  const MR = { vov: 0.2, vin: 0.7 };
  function mir(s, v) {
    const la = lam(s.l), tri = (x, k) => { const u = clamp(x / k, 0, 1); return u * (2 - u); };
    if (s.m === 'cas') { const gain = 2 / (MR.vov * la), knee = 2 * MR.vov; return v >= knee ? 1 + la * (v - MR.vin) / gain : (1 + la * (knee - MR.vin) / gain) * tri(v, knee); }
    return v >= MR.vov ? (1 + la * v) / (1 + la * MR.vin) : (1 + la * MR.vov) / (1 + la * MR.vin) * tri(v, MR.vov);
  }
  REG['clm-mirror'] = {
    title: () => L('전류 거울의 복사 오차', 'Copy error of a current mirror'), h: (w) => (w < 520 ? 262 : 296), st: { d: 1.5, l: 400, m: 'one' },
    ctl: [{ k: 'm', seg: [['one', () => L('단순', 'Simple')], ['cas', () => L('캐스코드', 'Cascode')]] }, { k: 'd', n: () => L('출력 전압', 'Output voltage'), min: 0.05, max: 2, step: 0.01, f: (s) => s.d.toFixed(2) + ' V' }, { k: 'l', n: () => L('채널 길이', 'Channel length'), min: 200, max: 1000, step: 10, f: (s) => s.l.toFixed(0) + ' nm' }],
    auto(s, t) { const q = t % 16; s.m = q < 9 ? 'one' : 'cas'; s.d = q < 6 ? cyc([0.7, 2, 0.2, 1.5], q, 2) : q < 9 ? 1.6 : cyc([1.6, 0.2, 2, 1.5], q - 9, 2.33); s.l = q >= 6 && q < 9 ? cyc([400, 1000, 200], q - 6, 1.5) : q >= 9 ? 200 : 400; },
    read(s) { const r = mir(s, s.d), e = (r - 1) * 100; return [[L('기준 전류', 'Reference'), '100 µA'], [L('출력 전류', 'Output current'), (100 * r).toFixed(1) + ' µA'], [L('오차', 'Error'), (e >= 0 ? '+' : '−') + Math.abs(e).toFixed(Math.abs(e) < 1 ? 2 : 1) + '%']]; },
    say: (s) => { const knee = s.m === 'cas' ? 0.4 : 0.2; return s.d < knee ? L('출력 전압이 너무 낮아 트랜지스터가 포화를 벗어났다.', 'The output voltage is too low and the transistor has left saturation.') : s.m === 'cas' ? L('캐스코드는 아래 트랜지스터의 드레인 전압을 붙들어 오차를 크게 줄인다. 대신 필요한 최소 전압이 높다.', 'A cascode pins the drain of the lower transistor and cuts the error, at the cost of a higher minimum voltage.') : L('출력 전압이 입력 쪽 0.7 V와 다를수록 채널 길이 변조 때문에 전류가 어긋난다.', 'The further the output is from the 0.7 V input side, the more channel length modulation skews the copy.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 40 : 58, x1 = W - (nr ? 10 : 24), y0 = 22, y1 = H - 38, lo = 0.8, hi = 1.3, X = (v) => x0 + v / 2 * (x1 - x0), Y = (r) => y1 - (clamp(r, lo, hi) - lo) / (hi - lo) * (y1 - y0);
      [0.8, 0.9, 1, 1.1, 1.2, 1.3].forEach((r) => { ln(g, [[x0, Y(r)], [x1, Y(r)]], r === 1 ? P.ok : P.line, r === 1 ? 1.6 : 0.8, r === 1 ? [6, 4] : []); tx(g, (r * 100).toFixed(0), x0 - 6, Y(r) + 4, { c: r === 1 ? P.ok : P.sub, s: 11, a: 'right' }); });
      tx(g, L('출력 전류 (µA)', 'Output current (µA)'), x0 + 2, 13, { c: P.sub, s: 12 }); [0, 0.5, 1, 1.5, 2].forEach((v) => tx(g, String(v), X(v), y1 + 16, { c: P.sub, s: 11, a: v === 2 ? 'right' : 'center' })); tx(g, L('출력 전압 (V)', 'Output voltage (V)'), x1, y1 + 31, { c: P.sub, s: 11.5, a: 'right' });
      const cu = (m) => { const p = []; for (let v = 0.02; v <= 2.001; v += 0.01) { const r = mir({ l: s.l, m }, v); if (r >= lo) p.push([X(v), Y(r)]); } return p; };
      ln(g, cu(s.m === 'one' ? 'cas' : 'one'), P.line, 1.8); ln(g, cu(s.m), P.ac, 2.8);
      ln(g, [[X(MR.vin), y1], [X(MR.vin), y0 + 14]], P.e, 1.2, [3, 4]); tx(g, L('입력 쪽 0.7 V', 'Input side 0.7 V'), X(MR.vin) + 5, y1 - 8, { c: P.e, s: 11.5 });
      const r = mir(s, s.d); dot(g, P, X(s.d), Y(r), P.p, 6); if (r >= lo && Math.abs(Y(r) - Y(1)) > 7) arw(g, X(s.d), Y(1), X(s.d), Y(r), P.p, 1.6);
    }
  };

  // ========== 핫 캐리어 ==========
  const AB = 2.0e6 / 1.7e6, BI = 1.7e6, ESAT = 5e4, lc = (tox, xj) => 0.22 * (tox * 1e-7) ** (1 / 3) * (xj * 1e-7) ** 0.5;
  function hc(s) {
    const len = s.l * 1e-7, vov = 0.8, vsat = ESAT * len * vov / (ESAT * len + vov), lx = lc(7, 100) + (s.m === 'ldd' ? 4e-6 : 0), ex = Math.max(0, s.d - vsat), em = Math.hypot(ex / lx, ESAT);
    return { vsat, lx, ex, em, r: ex > 0.05 ? AB * ex * Math.exp(-BI * lx / ex) : 0 };
  }
  REG['hci-field'] = {
    title: () => L('드레인 끝에서 뜨거워지는 전자', 'Electrons heating up at the drain'), h: (w) => (w < 520 ? 330 : 336), st: { d: 2.5, l: 350, m: 'no' },
    ctl: [{ k: 'm', seg: [['no', () => L('LDD 없음', 'No LDD')], ['ldd', () => 'LDD']] }, { k: 'd', n: () => L('드레인 전압', 'Drain voltage'), min: 0.5, max: 3.6, step: 0.01, f: (s) => s.d.toFixed(2) + ' V' }, { k: 'l', n: () => L('채널 길이', 'Channel length'), min: 180, max: 1000, step: 10, f: (s) => s.l.toFixed(0) + ' nm' }],
    auto(s, t) { const q = t % 18; s.m = q < 11 ? 'no' : 'ldd'; s.d = q < 7 ? cyc([1, 3.3, 3.3, 2.8], q, 2.33) : 3.0; s.l = q >= 7 && q < 11 ? cyc([350, 1000, 180, 350], q - 7, 1.33) : 350; },
    read(s) { const r = hc(s), a = hc(Object.assign({}, s, { m: 'no' })); return [[L('전계 정점', 'Peak field'), (r.em / 1000).toFixed(0) + ' kV/cm'], [L('기판 전류 비 I_{sub}/I_{D}', 'Substrate ratio I_{sub}/I_{D}'), r.r ? sci(r.r) : '0'], [L('LDD 없을 때 대비', 'vs no LDD'), s.m === 'ldd' && a.r ? times(r.r / a.r) : '–']]; },
    say: (s) => (s.m === 'ldd' ? L('옅게 도핑한 구간이 전압을 넓은 거리에 나눠 받아 전계의 정점이 낮아진다.', 'The lightly doped extension spreads the voltage over a longer distance and lowers the field peak.') : s.d < 1.6 ? L('드레인 전압이 낮으면 전자가 얻는 에너지가 작아 충돌 이온화가 거의 없다.', 'At low drain voltage electrons gain little energy and impact ionization is negligible.') : L('전계는 드레인 가장자리에 몰린다. 뜨거워진 전자가 전자-정공 쌍을 만들고 정공은 기판으로 빠진다.', 'The field piles up at the drain edge. Hot electrons create electron–hole pairs and the holes drain into the body.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, sd = nr ? 66 : 150, x0 = pad + sd, x1 = W - pad - sd, ys = 58, r = hc(s), px = (x1 - x0) / (s.l * 1e-7), ldd = s.m === 'ldd' ? 30 : 0, peak = x1 + ldd * 0.6;
      box(g, pad, ys, W - 2 * pad, 104, P.pt, 1, 8);
      box(g, x0, ys - 8, x1 - x0, 8, P.e, 0.35, 0); box(g, x0, ys - 36, x1 - x0, 28, P.line, 1, 5); tx(g, L('게이트', 'Gate'), (x0 + x1) / 2, ys - 17, { c: P.ink, s: 12.5, w: 800, a: 'center' });
      nSD(g, P, pad + 4, ys, x0 - pad - 4, 46); nSD(g, P, x1 + ldd, ys, W - pad - 4 - x1 - ldd, 46); if (ldd) { box(g, x1, ys, ldd + 4, 24, P.n, 0.1, 3); rr(g, x1, ys, ldd + 4, 24, 3); g.strokeStyle = P.n; g.lineWidth = 1; g.stroke(); tx(g, 'n−', x1 + ldd / 2, ys + 16, { c: P.n, s: 11, a: 'center' }); }
      tx(g, L('소스', 'Source'), pad + 12, ys + 28, { c: P.n, s: 12.5, w: 800 }); tx(g, L('드레인', 'Drain'), W - pad - 12, ys + 28, { c: P.n, s: 12.5, w: 800, a: 'right' });
      const heat = clamp((lg(r.r || 1e-12) + 6) / 4.5, 0, 1);
      if (heat > 0.02) { const gr = g.createRadialGradient(peak - 6, ys + 6, 2, peak - 6, ys + 6, 34); gr.addColorStop(0, P.p); gr.addColorStop(1, 'rgba(244,63,94,0)'); g.globalAlpha = heat * 0.75; g.fillStyle = gr; g.fillRect(peak - 40, ys - 2, 68, 42); g.globalAlpha = 1; }
      for (let i = 0; i < 11; i++) { const u = (t * 0.2 + i / 11) % 1, x = mix(x0 - 14, peak + 20, u * u * 0.6 + u * 0.4), h = clamp(1 - Math.abs(x - peak) / 46, 0, 1) * heat; elec(g, P, x, ys + 6 + hsh(i) * 4, Math.min(1, u * 9, (1 - u) * 9), 3.2 + h * 1.6); if (h > 0.05) { g.globalAlpha = h; dot(g, P, x, ys + 6 + hsh(i) * 4, P.p, 3.2 + h * 1.6); g.globalAlpha = 1; } }
      const nh = Math.round(heat * 6); for (let i = 0; i < nh; i++) { const u = (t * 0.45 + i / nh) % 1, x = peak - 8 - hsh(i + 2) * 14 - u * 22, y = ys + 10 + u * 88; if (u < 0.2) flash(g, P, peak - 8 - hsh(i + 2) * 14, ys + 10, u * 5); hole(g, P, x, y, Math.min(1, (1 - u) * 4), 3.4); elec(g, P, peak - 4 + u * 26, ys + 10 + hsh(i) * 14, Math.max(0, 1 - u * 2.4), 2.8); }
      tx(g, 'I_{sub}', peak - 44, ys + 98, { c: P.p, s: 12.5, w: 800, a: 'right' });
      // 채널 방향 전계
      const gy = ys + 134, gh = H - gy - 22, E = 6e5, Y = (e) => gy + gh - clamp(e / E, 0, 1.02) * gh, Xs = x0, pk = r.em;
      tx(g, L('채널 방향 전계', 'Field along the channel'), pad, gy - 8, { c: P.sub, s: 12 }); ln(g, [[x0, gy + gh], [W - pad, gy + gh]], P.line, 1.4);
      [2e5, 4e5].forEach((e) => { ln(g, [[x0, Y(e)], [W - pad, Y(e)]], P.line, 0.7); tx(g, `${e / 1000} kV/cm`, x0 - 5, Y(e) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      const ls = r.lx * Math.asinh(Math.sqrt(Math.max(0, pk * pk - ESAT * ESAT)) / ESAT), start = Math.max(x0 + 4, peak - ls * px), p = [];
      for (let x = Xs; x <= start; x += 3) p.push([x, Y(ESAT * (0.35 + 0.65 * ((x - Xs) / Math.max(1, start - Xs)) ** 3))]);
      for (let x = start; x <= peak; x += 2) p.push([x, Y(ESAT * Math.cosh((x - start) / px / r.lx))]); p.push([peak, Y(pk)]);
      for (let x = peak + 2; x <= W - pad; x += 2) p.push([x, Y(pk * Math.exp(-(x - peak) / (ldd ? 20 : 9)))]);
      if (ldd) { const a = hc(Object.assign({}, s, { m: 'no' })); ln(g, [[x1 - 12, Y(a.em)], [x1 + 12, Y(a.em)]], P.sub, 1.6, [4, 3]); tx(g, L('LDD 없을 때', 'No LDD'), x1 - 16, Y(a.em) + 4, { c: P.sub, s: 11, a: 'right' }); }
      poly(g, p.concat([[W - pad, gy + gh], [x0, gy + gh]]), P.p, 0.12); ln(g, p, P.p, 2.4); dot(g, P, peak, Y(pk), P.p, 5);
    }
  };

  function isub(vg, vd) { const vov = vg - 0.5; if (vov <= 0) return [0, 0]; const len = 1e-4, vs = ESAT * len * vov / (ESAT * len + vov), x = vd - vs, k = 2e-4, id = vd < vs ? k * (vov * vd - vd * vd / 2) / (1 + vd / (ESAT * len)) : k / 2 * vov * vov / (1 + vov / (ESAT * len)); return [x > 0.05 && vd >= vs ? id * AB * x * Math.exp(-BI * lc(7, 100) / x) : 0, id]; }
  const ipk = (vd) => { let best = 0.5, m = 0; for (let v = 0.52; v <= vd; v += 0.01) { const a = isub(v, vd)[0]; if (a > m) { m = a; best = v; } } return [best, m]; };
  REG['hci-isub'] = {
    title: () => L('기판 전류의 정점', 'Where the substrate current peaks'), h: (w) => (w < 520 ? 280 : 310), st: { g: 1.2, d: 2.8 },
    ctl: [{ k: 'g', n: () => L('게이트 전압', 'Gate voltage'), min: 0.5, max: 3.3, step: 0.01, f: (s) => s.g.toFixed(2) + ' V' }, { k: 'd', n: () => L('드레인 전압', 'Drain voltage'), min: 2, max: 3.3, step: 0.01, f: (s) => s.d.toFixed(2) + ' V' }],
    auto(s, t) { const q = t % 16; s.g = q < 10 ? cyc([0.6, 2.8, 1.2, 1.2], q, 3.33) : 1.25; s.d = q >= 10 ? cyc([2.8, 3.3, 2.2, 2.8], q - 10, 2) : 2.8; },
    read(s) { const a = isub(s.g, s.d), p = ipk(s.d); return [['I_{sub}', pre(a[0], 'A')], ['I_{D}', pre(a[1], 'A')], [L('정점의 게이트 전압', 'Gate voltage at the peak'), `${p[0].toFixed(2)} V (${(p[0] / s.d).toFixed(2)} V_{DS})`]]; },
    say: (s) => { const p = ipk(s.d)[0]; return s.g < p - 0.25 ? L('게이트 전압이 낮으면 흐르는 전자 자체가 적다.', 'At low gate voltage there are simply few electrons.') : s.g > p + 0.25 ? L('게이트 전압이 높으면 포화 전압이 올라 드레인 끝에 걸리는 전압이 줄어든다.', 'At high gate voltage the saturation voltage rises and less is left to drop at the drain end.') : L('전자가 충분히 많고 전계도 센 이 부근에서 스트레스 시험을 한다.', 'With plenty of electrons and a strong field, stress tests are run near this bias.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 40 : 58, x1 = W - (nr ? 10 : 24), y0 = 22, y1 = H - 38, X = (v) => x0 + (v - 0.5) / 2.8 * (x1 - x0), top = ipk(3.3)[1] * 1.08, Y = (i) => y1 - i / top * (y1 - y0);
      ln(g, [[x0, y1], [x1, y1]], P.line, 1.4); ln(g, [[x0, y0], [x0, y1]], P.line, 1.4); tx(g, 'I_{sub}', x0 + 6, 14, { c: P.p, s: 13, w: 800 });
      for (let i = 1; i <= 3; i++) { const v = top * i / 3.3; ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 0.7); tx(g, pre(v, 'A').replace(/\.\d+/, ''), x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); }
      [0.5, 1, 1.5, 2, 2.5, 3].forEach((v) => tx(g, String(v), X(v), y1 + 16, { c: P.sub, s: 11, a: v === 0.5 ? 'left' : 'center' })); tx(g, L('게이트 전압 (V)', 'Gate voltage (V)'), x1, y1 + 31, { c: P.sub, s: 11.5, a: 'right' });
      const cu = (vd, k) => { const p = []; for (let v = 0.5; v <= 3.3; v += 0.02) p.push([X(v), k === 1 ? y1 - isub(v, vd)[1] / (isub(3.3, 3.3)[1] * 1.05) * (y1 - y0) : Y(isub(v, vd)[0])]); return p; };
      ln(g, cu(s.d, 1), P.n, 1.6, [5, 4]); if (Math.abs(s.d - 2.8) > 0.05) ln(g, cu(2.8), P.line, 1.8); ln(g, cu(s.d), P.p, 2.8);
      tx(g, L('점선: 드레인 전류', 'Dashed: drain current'), x1, y0 + 4, { c: P.n, s: 11.5, a: 'right' });
      const p = ipk(s.d); ln(g, [[X(p[0]), y1], [X(p[0]), Y(p[1])]], P.e, 1.2, [3, 4]); tx(g, L('정점', 'Peak'), X(p[0]), Y(p[1]) - 10, { c: P.e, s: 12, w: 800, a: 'center' }); dot(g, P, X(s.g), Y(isub(s.g, s.d)[0]), P.p, 6);
    }
  };

  // 수명: 비율(I_sub/I_D)의 −3제곱. 3.3 V에서 1000초가 되도록 맞춘 예시
  const rat = (v) => { const x = v - 0.5; return AB * x * Math.exp(-9.4 / x); }, tau = (v) => 1000 * (rat(v) / rat(3.3)) ** -3, TEN = 3.156e8;
  const dur = (s) => (s >= 3.156e7 ? (s / 3.156e7 >= 1000 ? sci(s / 3.156e7) : (s / 3.156e7).toFixed(s < 3.156e8 ? 1 : 0)) + L('년', ' years') : s >= 86400 ? (s / 86400).toFixed(0) + L('일', ' days') : s >= 3600 ? (s / 3600).toFixed(1) + L('시간', ' hours') : s.toFixed(0) + L('초', ' s'));
  REG['hci-life'] = {
    title: () => L('가속 시험으로 수명 예측하기', 'Predicting lifetime by accelerated stress'), h: (w) => (w < 520 ? 286 : 310), st: { d: 2.0, n: 3 },
    ctl: [{ k: 'd', n: () => L('실제 사용 전압', 'Use voltage'), min: 1.6, max: 2.6, step: 0.01, f: (s) => s.d.toFixed(2) + ' V' }],
    auto(s, t) { const q = t % 14; s.n = q < 4.5 ? Math.min(3, Math.floor(q / 1.3) + 1) : 3; s.d = q < 5 ? 2.5 : cyc([2.5, 1.7, 2.3, 2.5], q - 5, 3); },
    read(s) { const life = tau(s.d), v10 = bis((v) => tau(v) - TEN, 1.2, 3.3); return [[L('예상 수명', 'Projected lifetime'), dur(life)], [L('10년을 보장하는 전압', 'Voltage for 10 years'), v10.toFixed(2) + ' V'], [L('10년 기준', '10-year target'), life >= TEN ? L('만족', 'Met') : L('미달', 'Not met')]]; },
    say: (s) => (s.n < 3 ? L('실제 전압보다 높은 전압에서 짧은 시간에 열화를 일으켜 수명을 잰다.', 'Stress at voltages above normal makes the device degrade quickly so its lifetime can be measured.') : tau(s.d) >= TEN ? L('측정점을 직선으로 잇고 사용 전압까지 늘여 읽는다. 값은 예시이다.', 'Fit a straight line through the points and read it at the use voltage. Values are illustrative.') : L('사용 전압이 높으면 10년 선 아래로 떨어진다. 전압을 낮추거나 전계를 줄여야 한다.', 'A higher use voltage falls below the 10-year line, so the voltage or the field must come down.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 44 : 64, x1 = W - (nr ? 10 : 24), y0 = 22, y1 = H - 38, a = 1 / 3.5, b = 1 / 1.6, X = (v) => x0 + (1 / v - a) / (b - a) * (x1 - x0), lo = 2, hi = 13, Y = (sec) => y1 - (clamp(lg(sec), lo, hi) - lo) / (hi - lo) * (y1 - y0);
      [[3600, L('1시간', '1 h')], [86400, L('1일', '1 day')], [3.156e7, L('1년', '1 y')], [TEN, L('10년', '10 y')], [3.156e10, L('1천 년', '1000 y')]].forEach(([v, lb]) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], v === TEN ? P.ok : P.line, v === TEN ? 1.8 : 0.8, v === TEN ? [6, 4] : []); tx(g, lb, x0 - 6, Y(v) + 4, { c: v === TEN ? P.ok : P.sub, s: 11, a: 'right' }); });
      tx(g, L('수명 (로그)', 'Lifetime (log)'), x0 + 2, 13, { c: P.sub, s: 12 }); ln(g, [[x0, y1], [x1, y1]], P.line, 1.4);
      [3.3, 2.75, 2.4, 2, 1.7].forEach((v) => tx(g, `${v} V`, X(v), y1 + 16, { c: P.sub, s: 11, a: 'center' })); tx(g, L('드레인 전압 (가로는 1/V)', 'Drain voltage (axis is 1/V)'), x1, y1 + 31, { c: P.sub, s: 11.5, a: 'right' });
      const p = []; for (let v = 3.4; v >= 1.6; v -= 0.02) { const y = tau(v); if (lg(y) <= hi) p.push([X(v), Y(y)]); }
      if (s.n >= 3) { ln(g, p, P.sub, 1.8, [5, 4]); }
      [3.3, 3.0, 2.75].slice(0, Math.max(1, s.n)).forEach((v) => dot(g, P, X(v), Y(tau(v)), P.p, 5.5)); tx(g, L('가속 측정점', 'Stress data'), X(3.0) + 8, Y(tau(3.0)) + 18, { c: P.p, s: 12, w: 800 });
      if (s.n >= 3) { const y = Y(tau(s.d)); ln(g, [[X(s.d), y1], [X(s.d), y], [x0, y]], P.ac, 1.3, [3, 3]); dot(g, P, X(s.d), y, P.ac, 6.5); tx(g, dur(tau(s.d)), X(s.d) - 10, y - 10, { c: P.ac, s: 12.5, w: 800, a: 'right' }); }
    }
  };
})();
