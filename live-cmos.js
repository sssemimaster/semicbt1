// 움직이는 그림: CMOS 인버터 통합 공정 (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, tx, ln, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;

  // ========== 인버터의 동작: 제곱 법칙 모형. VDD 1.0 V, 문턱 전압 0.3 V ==========
  const VDD = 1, VT = 0.3;
  const ids = (k, vov, vds) => (vov <= 0 ? 1e-6 * k * vds : k * (vds < vov ? vov * vds - vds * vds / 2 : vov * vov / 2) * (1 + 0.1 * vds));
  const solve = (vin, r) => { const kn = 1, kp = 0.5 * r; let lo = 0, hi = VDD; for (let i = 0; i < 40; i++) { const v = (lo + hi) / 2; if (ids(kn, vin - VT, v) > ids(kp, VDD - vin - VT, VDD - v)) hi = v; else lo = v; } const v = (lo + hi) / 2; return { v, i: ids(kn, vin - VT, v) }; };
  const vm = (r) => { const q = Math.sqrt(1 / (0.5 * r)); return (VDD - VT + VT * q) / (1 + q); };
  REG['inv-switch'] = {
    title: () => L('한쪽이 켜지면 다른 쪽은 꺼진다', 'When one is on, the other is off'), h: () => 260, st: { v: 0, r: 2 },
    ctl: [{ k: 'v', n: () => L('입력 전압', 'Input voltage'), min: 0, max: 1, step: 0.05, f: (s) => s.v.toFixed(2) + ' V' }, { k: 'r', n: () => L('PMOS 폭 ÷ NMOS 폭', 'PMOS width ÷ NMOS width'), min: 1, max: 4, step: 0.5, f: (s) => s.r.toFixed(1) }],
    auto(s, t) { const u = cyc(t, 12) * 2; s.v = Math.round((u < 1 ? u : 2 - u) * 20) / 20; s.r = 2; },
    read(s) { const o = solve(s.v, s.r); return [[L('출력 전압', 'Output voltage'), o.v.toFixed(2) + ' V'], [L('켜진 소자', 'Conducting'), s.v <= VT ? 'PMOS' : s.v >= VDD - VT ? 'NMOS' : L('둘 다', 'Both')], [L('전환 전압', 'Switching point'), vm(s.r).toFixed(2) + ' V']]; },
    say: (s) => (s.v <= VT ? L('입력이 0에 가까우면 PMOS만 켜져 출력이 전원에 붙는다.', 'Near 0 only the PMOS conducts and the output sits at supply.') : s.v >= VDD - VT ? L('입력이 1에 가까우면 NMOS만 켜져 출력이 접지에 붙는다.', 'Near 1 only the NMOS conducts and the output sits at ground.') : L('전환하는 짧은 구간에만 둘 다 켜져 전류가 전원에서 접지로 샌다.', 'Only while switching do both conduct and leak current through.')),
    draw(g, W, H, s, t, P) {
      const o = solve(s.v, s.r), pOn = s.v < VDD - VT, nOn = s.v > VT, cx = Math.min(W * 0.2, 110), top = 26, bot = H - 26, mid = (top + bot) / 2;
      const bx = (y, on, name, col) => { rect(g, cx - 30, y - 22, 60, 44, P.soft); rect(g, cx - 30, y - 22, 60, 44, on ? col : P.line, on ? 0.3 : 0.5); g.strokeStyle = on ? col : P.sub; g.lineWidth = on ? 2.4 : 1.2; g.strokeRect(cx - 30, y - 22, 60, 44); tx(g, name, cx, y + 1, { c: P.ink, s: 11.5, w: 800, a: 'center' }); tx(g, on ? L('켜짐', 'on') : L('꺼짐', 'off'), cx, y + 15, { c: on ? col : P.sub, s: 10.5, w: 800, a: 'center' }); };
      const py = top + 40, ny = bot - 40;
      ln(g, [[cx, top], [cx, bot]], P.sub, 1.6); ln(g, [[cx - 24, top], [cx + 24, top]], P.p, 3); ln(g, [[cx - 24, bot], [cx + 24, bot]], P.n, 3);
      ln(g, [[cx, mid], [cx + 48, mid]], P.ink, 2); disc(g, cx, mid, 4, P.ink); tx(g, L('출력', 'Out'), cx + 50, mid - 6, { c: P.ink, s: 11, w: 800 }); tx(g, o.v.toFixed(2) + ' V', cx + 50, mid + 12, { c: P.ac, s: 12, w: 800 });
      tx(g, 'VDD', cx + 28, top + 4, { c: P.p, s: 11, w: 800 }); tx(g, 'GND', cx + 28, bot + 4, { c: P.n, s: 11, w: 800 });
      const flow = s.v <= VT ? [top, mid, P.p] : s.v >= VDD - VT ? [mid, bot, P.n] : [top, bot, P.e];
      if (s.v > VT && s.v < VDD - VT) for (let i = 0; i < 4; i++) disc(g, cx, mix(flow[0], flow[1], (t * 0.5 + i / 4) % 1), 3.2, flow[2]); else ln(g, [[cx, flow[0]], [cx, flow[1]]], flow[2], 3);
      bx(py, pOn, 'PMOS', P.p); bx(ny, nOn, 'NMOS', P.n);
      const x0 = cx + 112, x1 = W - 12, y0 = 20, y1 = H - 36, X = (v) => x0 + v * (x1 - x0), Y = (v) => y1 - v * (y1 - y0);
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1); ln(g, [[x0, y1], [x1, y0]], P.line, 1, [4, 4]);
      const a = [], b = []; for (let i = 0; i <= 60; i++) { const v = i / 60, q = solve(v, s.r); a.push([X(v), Y(q.v)]); b.push([X(v), Y(clamp(q.i * 32, 0, 1))]); }
      ln(g, b, P.e, 1.4); ln(g, a, P.ac, 2.6); disc(g, X(s.v), Y(o.v), 5.5, P.ac); disc(g, X(s.v), Y(clamp(o.i * 32, 0, 1)), 3.5, P.e);
      tx(g, L('출력', 'Out'), x0 + 4, y0 - 6, { c: P.ac, s: 11, w: 800 }); tx(g, L('전류(모형)', 'Current (model)'), x1, y0 - 6, { c: P.e, s: 11, w: 800, a: 'right' });
      tx(g, '0', x0, y1 + 13, { c: P.sub, s: 10.5 }); tx(g, '1 V', x1, y1 + 13, { c: P.sub, s: 10.5, a: 'right' }); tx(g, L('입력', 'Input'), (x0 + x1) / 2, y1 + 27, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 장면마다 쌓이는 공정 횟수 (이 글의 단순화한 흐름) ==========
  const PR = [() => L('산화', 'Oxidation'), () => L('포토', 'Litho'), () => L('식각', 'Etch'), () => L('이온 주입', 'Implant'), () => L('증착', 'Deposition'), () => 'CMP'];
  const SC = [
    [() => L('웨이퍼', 'Wafer'), [0, 0, 0, 0, 0, 0]], [() => L('소자 분리', 'Isolation'), [1, 1, 1, 0, 2, 1]], [() => L('웰', 'Well'), [0, 1, 0, 1, 0, 0]], [() => L('게이트', 'Gate'), [1, 1, 1, 0, 1, 0]],
    [() => L('소스·드레인', 'Source/drain'), [0, 2, 0, 2, 0, 0]], [() => L('콘택', 'Contact'), [0, 1, 1, 0, 2, 2]], [() => L('배선', 'Wiring'), [0, 1, 1, 0, 2, 1]], [() => L('검사·포장', 'Test/pack'), [0, 0, 0, 0, 0, 0]]];
  const sum = (n, k) => SC.slice(0, n).reduce((a, r) => a + r[1][k], 0);
  REG['tally-count'] = {
    title: () => L('장면이 넘어갈수록 쌓이는 횟수', 'How the step counts pile up'), h: () => 240, st: { n: 1 },
    ctl: [{ k: 'n', n: () => L('장면', 'Scene'), min: 1, max: 8, step: 1, f: (s) => s.n + '. ' + SC[s.n - 1][0]() }],
    auto(s, t) { s.n = 1 + Math.floor(cyc(t, 16) * 8); },
    read(s) { return [[L('포토 누적', 'Litho so far'), sum(s.n, 1) + L('번', '×')], [L('공정 누적 (여섯 가지)', 'All six so far'), PR.reduce((a, _, k) => a + sum(s.n, k), 0) + L('번', ' steps')]]; },
    say: (s) => [L('바탕이 되는 웨이퍼는 한 번만 준비한다.', 'The base wafer is prepared only once.'), L('벽 하나를 세우는 데 다섯 가지 동작이 나온다.', 'Building one wall already takes five kinds of step.'), L('깎지 않고 성질만 바꾸는 장면이다.', 'A scene that changes properties without removing anything.'), L('채널 길이가 정해지는 장면이다.', 'The scene that sets the channel length.'), L('두 종류의 소자를 따로 주입하느라 포토가 두 번 든다.', 'Two device types need two separate litho steps.'), L('구멍을 뚫고 금속을 채우며 평탄화가 두 번 든다.', 'Holes are opened and filled, with two planarizations.'), L('배선층이 늘면 이 장면이 층마다 되풀이된다.', 'Each extra metal layer repeats this scene.'), L('여기서는 막을 만들지 않고 검사하고 포장한다.', 'No new films here: test and package.')][s.n - 1],
    draw(g, W, H, s, t, P) {
      const x0 = W < 520 ? 74 : 96, x1 = W - 34, rh = (H - 30) / 6, unit = (x1 - x0) / 7;
      PR.forEach((name, k) => { const y = 8 + k * rh, prev = sum(s.n - 1, k), add = SC[s.n - 1][1][k]; tx(g, name(), x0 - 8, y + rh / 2 + 4, { c: P.ink, s: 11.5, w: 800, a: 'right' });
        for (let i = 0; i < 7; i++) rect(g, x0 + i * unit + 1, y + 6, unit - 2, rh - 12, i < prev ? P.ac : i < prev + add ? P.p : P.line, i < prev ? 0.75 : i < prev + add ? 0.85 + 0.15 * Math.sin(t * 5) : 0.35);
        tx(g, String(prev + add), x1 + 8, y + rh / 2 + 4, { c: add ? P.p : P.sub, s: 12, w: 800 }); });
      tx(g, L('빨강: 이번 장면에서 늘어난 횟수', 'Red: added in this scene'), W / 2, H - 6, { c: P.p, s: 11, w: 800, a: 'center' });
    }
  };
})();
