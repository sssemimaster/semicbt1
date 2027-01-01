// 움직이는 그림: 금속 배선 (RC 지연 · Low-k · 구리 다마신 · 배리어 · 실리사이드 · 전자 이동) (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, sci, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const narrow = (W) => W < 520;
  const pc = (v) => (v * 100).toFixed(0) + '%';
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;
  const wave = (t, sec) => 0.5 - 0.5 * Math.cos(cyc(t, sec) * TAU);
  const num = (v) => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2));
  const ohm = (v) => (v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + ' kΩ' : num(v) + ' Ω');
  const CU = '#d97706';   // 구리

  // ========== RC 1. 선폭과 저항 ==========
  const line = (s) => { const wc = Math.max(1, s.w - 2 * s.b), hc = 2 * s.w - s.b, rho = 1.68 * (1 + 39 / wc), R = rho * 1e4 / (wc * hc), C = 0.149e-15; return { wc, hc, rho, R, frac: wc * hc / (s.w * 2 * s.w), tau: 0.38 * R * 100 * C * 100 * 1e12 }; };
  REG['rc-scale'] = {
    title: () => L('가늘어질수록 저항이 가파르게 는다', 'Thinner lines, steeply higher resistance'), h: () => 250, st: { w: 40, b: 3 },
    ctl: [{ k: 'w', n: () => L('배선 폭', 'Line width'), min: 10, max: 100, step: 2, f: (s) => s.w + ' nm' }, { k: 'b', n: () => L('배리어 두께 (한쪽)', 'Barrier per side'), min: 1, max: 4, step: 0.5, f: (s) => s.b.toFixed(1) + ' nm' }],
    auto(s, t) { s.w = Math.round(mix(100, 12, wave(t, 14)) / 2) * 2; s.b = 3; },
    read(s) { const r = line(s); return [[L('구리가 차지하는 단면', 'Copper share of the section'), pc(r.frac)], [L('구리 비저항 (모형)', 'Cu resistivity (model)'), r.rho.toFixed(2) + ' μΩ·cm'], [L('1 μm당 저항', 'Resistance per μm'), ohm(r.R)], [L('100 μm 배선의 지연', 'Delay of a 100 μm line'), num(r.tau) + ' ps']]; },
    say: (s) => (s.w > 60 ? L('폭이 넓으면 비저항이 벌크 구리(1.68)에 가깝다.', 'A wide line stays close to bulk copper (1.68).') : s.w > 25 ? L('폭이 전자의 평균 자유 경로(약 39 nm)에 가까워지며 비저항이 오른다.', 'As the width nears the 39 nm mean free path, resistivity climbs.') : L('벽에 자주 부딪히고 배리어 몫까지 커져 저항이 급히 는다.', 'Frequent wall collisions and the barrier share push resistance up fast.')),
    draw(g, W, H, s, t, P) {
      const r = line(s), bw = Math.min(86, W * 0.2), bh = bw * 1.7, y0 = 34, cx = W * 0.2, bf = s.b / s.w * bw;
      rect(g, cx - bw / 2 - 26, y0, bw + 52, bh + 16, P.n, 0.1);
      rect(g, cx - bw / 2, y0, bw, bh, P.ac, 0.85); rect(g, cx - bw / 2 + bf, y0, bw - 2 * bf, bh - bf, CU);
      tx(g, L('단면', 'Section'), cx, 20, { c: P.sub, s: 11.5, w: 800, a: 'center' }); tx(g, 'Cu', cx, y0 + bh / 2, { c: '#fff', s: 12, w: 800, a: 'center' });
      tx(g, s.w + ' nm', cx, y0 + bh + 34, { c: P.ink, s: 12, w: 800, a: 'center' }); tx(g, L('배리어', 'Barrier'), cx, y0 + bh + 52, { c: P.ac, s: 11, w: 800, a: 'center' });
      // 위에서 본 배선 속 전자
      const x0 = W * 0.42, x1 = W - 14, hw = mix(14, 62, clamp((s.w - 10) / 90, 0, 1)), ym = y0 + bh / 2;
      tx(g, L('배선 속 전자의 길', 'Electron paths along the line'), (x0 + x1) / 2, 20, { c: P.sub, s: 11.5, w: 800, a: 'center' });
      rect(g, x0, ym - hw - 5, x1 - x0, 5, P.ac, 0.85); rect(g, x0, ym + hw, x1 - x0, 5, P.ac, 0.85); rect(g, x0, ym - hw, x1 - x0, hw * 2, CU, 0.14);
      const step = mix(14, 74, clamp((s.w - 10) / 90, 0, 1));
      for (let k = 0; k < 3; k++) {
        const pts = []; let i = 0; for (let x = x0; x <= x1 + step; x += step, i++) pts.push([Math.min(x, x1), ym + ((i + k) % 2 ? 1 : -1) * hw * (0.45 + 0.5 * hsh(i + k * 7))]);
        ln(g, pts, P.n, 1.1);
        const v = (t * 0.22 * (0.4 + s.w / 100) + k / 3) % 1, f = v * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(f)), u = f - j; disc(g, mix(pts[j][0], pts[j + 1][0], u), mix(pts[j][1], pts[j + 1][1], u), 4, P.n);
      }
      tx(g, L('부딪히는 간격이 좁을수록 저항이 크다', 'Closer collisions, higher resistance'), (x0 + x1) / 2, H - 10, { c: P.ink, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== RC 2. 길이와 리피터 ==========
  const dly = (len, n) => n * 20 + 1900 * Math.pow(len / 5, 2) / (n + 1);   // ps. r=1 Ω/μm, c=0.2 fF/μm, 리피터 20 ps
  REG['rc-length'] = {
    title: () => L('긴 배선은 잘라서 보낸다', 'Long wires are cut into pieces'), h: () => 260, st: { len: 5, n: 0 },
    ctl: [{ k: 'len', n: () => L('배선 길이', 'Wire length'), min: 1, max: 10, step: 0.5, f: (s) => s.len + ' mm' }, { k: 'n', n: () => L('리피터 수', 'Repeaters'), min: 0, max: 24, step: 1, f: (s) => s.n + L('개', '') }],
    auto(s, t) { s.len = 5; s.n = Math.round(wave(t, 16) * 20); },
    read(s) { const best = Math.max(0, Math.round(Math.sqrt(1900 * Math.pow(s.len / 5, 2) / 20)) - 1); return [[L('전체 지연 (모형)', 'Total delay (model)'), dly(s.len, s.n).toFixed(0) + ' ps'], [L('배선만의 지연', 'Wire part'), (dly(s.len, s.n) - 20 * s.n).toFixed(0) + ' ps'], [L('리피터 지연', 'Repeater part'), 20 * s.n + ' ps'], [L('지연이 가장 작은 수', 'Best count'), best + L('개', '')]]; },
    say: (s) => { const best = Math.sqrt(1900 * Math.pow(s.len / 5, 2) / 20) - 1; return s.n < best - 2 ? L('구간이 길어 배선 지연이 대부분이다. 길이의 제곱으로 늘어난다.', 'Segments are long, so wire delay dominates and grows with length squared.') : s.n > best + 3 ? L('너무 많이 넣으면 리피터 자체의 지연이 더해진다.', 'With too many, the repeaters’ own delay adds up.') : L('배선 지연과 리피터 지연이 비슷할 때 전체가 가장 작다.', 'The total is smallest when wire and repeater delay are about equal.'); },
    draw(g, W, H, s, t, P) {
      const x0 = 22, x1 = W - 22, y = 46, n = s.n, v = cyc(t, mix(1.4, 4.5, clamp(dly(s.len, s.n) / 2000, 0, 1))), X = x0 + v * (x1 - x0);
      ln(g, [[x0, y], [x1, y]], P.line, 7); ln(g, [[x0, y], [X, y]], CU, 7);
      for (let i = 1; i <= n; i++) { const x = x0 + i / (n + 1) * (x1 - x0), a = Math.min(9, (x1 - x0) / (n + 1) * 0.4); area(g, [[x - a, y - 11], [x + a, y], [x - a, y + 11]], x < X ? P.ac : P.sub); }
      disc(g, X, y, 5.5, P.p);
      tx(g, L('보내는 쪽', 'Driver'), x0, 24, { c: P.sub, s: 11, w: 800 }); tx(g, L('받는 쪽', 'Receiver'), x1, 24, { c: P.sub, s: 11, w: 800, a: 'right' });
      // 지연 - 리피터 수 곡선
      const gx0 = 44, gx1 = W - 16, gy0 = 88, gy1 = H - 32, top = Math.max(200, Math.min(dly(s.len, 0), 2400)), PX = (k) => gx0 + k / 24 * (gx1 - gx0), PY = (d) => gy1 - clamp(d / top, 0, 1) * (gy1 - gy0);
      ln(g, [[gx0, gy0], [gx0, gy1], [gx1, gy1]], P.line, 1);
      const pts = []; for (let k = 0; k <= 24; k++) pts.push([PX(k), PY(dly(s.len, k))]); ln(g, pts, P.ink, 2);
      ln(g, [[PX(0), PY(0)], [PX(24), PY(480)]], P.ac, 1.2, [4, 4]);
      disc(g, PX(s.n), PY(dly(s.len, s.n)), 5, P.p);
      tx(g, L('지연 (ps)', 'Delay (ps)'), 8, gy0 - 8, { c: P.sub, s: 11, w: 800 }); tx(g, top.toFixed(0), gx0 - 5, gy0 + 8, { c: P.sub, s: 10.5, a: 'right' });
      [0, 8, 16, 24].forEach((k) => tx(g, String(k), PX(k), gy1 + 13, { c: P.sub, s: 10.5, a: 'center' })); tx(g, L('리피터 수', 'Repeaters'), gx1, gy1 + 27, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== RC 3. 대체 금속 ==========
  const MET = [['Cu', 1.68, 39, 2.5, () => L('구리+배리어', 'Cu + barrier')], ['Ru', 7.6, 6.7, 0, () => 'Ru'], ['Co', 6.2, 11.8, 0, () => 'Co'], ['Mo', 5.34, 11.2, 0, () => 'Mo']];
  const rOf = (m, w) => { const wc = Math.max(1, w - 2 * m[3]); return m[1] * (1 + m[2] / wc) * 1e4 / (wc * (2 * w - m[3])); };
  REG['rc-metal'] = {
    title: () => L('아주 가는 선에서는 순위가 바뀐다', 'In very thin lines the ranking flips'), h: (w) => (narrow(w) ? 250 : 280), st: { w: 40 },
    ctl: [{ k: 'w', n: () => L('배선 폭', 'Line width'), min: 8, max: 60, step: 1, f: (s) => s.w + ' nm' }],
    auto(s, t) { s.w = Math.round(mix(55, 9, wave(t, 14))); },
    read(s) { return MET.map((m) => [m[4](), ohm(rOf(m, s.w)) + '/μm']); },
    say: (s) => (rOf(MET[0], s.w) < Math.min(rOf(MET[1], s.w), rOf(MET[3], s.w)) ? L('이 폭에서는 벌크 저항이 낮은 구리가 여전히 가장 낮다.', 'At this width copper, with the lowest bulk resistivity, still wins.') : L('배리어가 거의 필요 없고 평균 자유 경로가 짧은 금속이 구리보다 낮아진다.', 'Metals needing little barrier and having a short mean free path now beat copper.')),
    draw(g, W, H, s, t, P) {
      const x0 = 46, x1 = W - 14, y0 = 30, y1 = H - 34, X = (w) => x0 + (w - 8) / 52 * (x1 - x0), Y = (r) => y1 - clamp((Math.log10(r) - 0.6) / 3.2, 0, 1) * (y1 - y0), col = [CU, P.n, P.p, P.ok];
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1);
      [10, 100, 1000].forEach((v) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 1); tx(g, String(v), x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      MET.forEach((m, i) => { const pts = []; for (let w = 8; w <= 60; w++) pts.push([X(w), Y(rOf(m, w))]); ln(g, pts, col[i], i ? 1.8 : 2.8); });
      ln(g, [[X(s.w), y0], [X(s.w), y1]], P.ink, 1, [4, 4]); MET.forEach((m, i) => disc(g, X(s.w), Y(rOf(m, s.w)), 4, col[i]));
      let kx = x0 + 10; MET.forEach((m, i) => { disc(g, kx + 4, 14, 4, col[i]); kx += 13 + tx(g, m[4](), kx + 11, 18, { c: col[i], s: 11, w: 800 }) + 10; });
      [10, 20, 30, 40, 50, 60].forEach((w) => tx(g, String(w), X(w), y1 + 13, { c: P.sub, s: 10.5, a: 'center' })); tx(g, L('폭 (nm)', 'Width (nm)'), x1, y1 + 28, { c: P.sub, s: 11, a: 'right' }); tx(g, 'Ω/μm', 6, y0 - 4, { c: P.sub, s: 11, w: 800 });
    }
  };

  // ========== Low-k 1. 분극 ==========
  const MAT = { sio: { k: 3.9, p: 1, void: 0, n: () => 'SiO₂' }, coh: { k: 3.0, p: 0.65, void: 0, n: () => 'SiOCH' }, por: { k: 2.3, p: 0.65, void: 0.35, n: () => L('다공성', 'Porous') }, air: { k: 1.0, p: 0, void: 1, n: () => L('에어갭', 'Air gap') } };
  REG['lowk-polar'] = {
    title: () => L('덜 분극될수록 정전용량이 작다', 'Less polarization, less capacitance'), h: () => 240, st: { m: 'sio' },
    ctl: [{ k: 'm', wrap: 1, seg: Object.keys(MAT).map((k) => [k, () => MAT[k].n()]) }],
    auto(s, t) { s.m = ['sio', 'coh', 'por', 'air'][Math.floor(Math.max(0, t) / 4.5) % 4]; },
    read(s) { const m = MAT[s.m]; return [[L('비유전율 k', 'Relative permittivity k'), m.k.toFixed(1)], [L('배선 사이 정전용량 (SiO₂ 대비)', 'Line-to-line capacitance vs SiO₂'), pc(m.k / 3.9)]]; },
    say: (s) => ({ sio: L('전기장 방향에 따라 Si-O 결합의 전하가 크게 치우친다.', 'Charge in the Si-O bonds shifts strongly with the field.'), coh: L('분극이 작은 Si-C, C-H 결합이 섞여 덜 치우친다.', 'Less polar Si-C and C-H bonds shift less.'), por: L('빈 구멍은 분극되지 않아 막 전체의 k가 더 내려간다.', 'Empty pores do not polarize, so the film’s k drops further.'), air: L('배선 사이가 공기이면 분극할 물질이 거의 없다.', 'With air between lines there is almost nothing to polarize.') })[s.m],
    draw(g, W, H, s, t, P) {
      const m = MAT[s.m], x0 = 40, x1 = W - 40, y0 = 28, y1 = H - 42, ph = Math.sin(t * 2.2), hi = ph >= 0;
      rect(g, x0 - 22, y0, 16, y1 - y0, CU); rect(g, x1 + 6, y0, 16, y1 - y0, CU);
      tx(g, hi ? '+' : '−', x0 - 14, y0 - 8, { c: P.p, s: 16, w: 800, a: 'center' }); tx(g, hi ? '−' : '+', x1 + 14, y0 - 8, { c: P.n, s: 16, w: 800, a: 'center' });
      const cols = narrow(W) ? 5 : 10, rows = 4, dx = (x1 - x0) / cols, dy = (y1 - y0) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c, x = x0 + dx * (c + 0.5), y = y0 + dy * (r + 0.5);
        if (hsh(i + 5) < m.void) { g.beginPath(); g.arc(x, y, Math.min(dx, dy) * 0.34, 0, TAU); g.strokeStyle = P.line; g.lineWidth = 1; g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); continue; }
        const sh = ph * 9 * (s.m === 'sio' ? 1 : s.m === 'coh' ? 0.55 : 0.5);
        disc(g, x, y, 10, P.ink, 0.1); disc(g, x - sh, y, 4.5, P.n); disc(g, x + sh, y, 4.5, P.p);
      }
      tx(g, L('배선 A', 'Line A'), x0 - 14, y1 + 16, { c: P.sub, s: 11, w: 800, a: 'center' }); tx(g, L('배선 B', 'Line B'), x1 + 14, y1 + 16, { c: P.sub, s: 11, w: 800, a: 'center' });
      const bw = x1 - x0; rect(g, x0, H - 14, bw, 8, P.line); rect(g, x0, H - 14, bw * m.k / 3.9, 8, P.ac); tx(g, L('정전용량', 'Capacitance'), W / 2, H - 20, { c: P.ink, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== Low-k 2. 기공률 ==========
  const brug = (p) => { let a = 1, b = 3; for (let i = 0; i < 40; i++) { const k = (a + b) / 2, f = (1 - p) * (3 - k) / (3 + 2 * k) + p * (1 - k) / (1 + 2 * k); if (f > 0) a = k; else b = k; } return (a + b) / 2; };
  REG['lowk-pore'] = {
    title: () => L('구멍을 늘리면 k와 강도가 함께 내려간다', 'More pores lower both k and strength'), h: () => 250, st: { p: 0.1 },
    ctl: [{ k: 'p', n: () => L('기공률', 'Porosity'), min: 0, max: 0.55, step: 0.01, f: (s) => pc(s.p) }],
    auto(s, t) { s.p = Math.round(wave(t, 13) * 55) / 100; },
    read(s) { return [[L('비유전율 k (모형)', 'k (model)'), brug(s.p).toFixed(2)], [L('탄성률 (모형)', 'Elastic modulus (model)'), (16 * Math.pow(1 - s.p, 3)).toFixed(1) + ' GPa'], [L('구멍의 연결', 'Pore connection'), s.p < 0.2 ? L('대부분 따로 떨어짐', 'Mostly closed') : s.p < 0.35 ? L('이어지기 시작', 'Starting to link') : L('서로 이어짐', 'Connected')]]; },
    say: (s) => (s.p < 0.15 ? L('단단하지만 k가 아직 높다.', 'Strong, but k is still high.') : s.p < 0.35 ? L('k는 내려가고 막은 빠르게 물러진다.', 'k falls while the film weakens quickly.') : L('구멍이 이어져 플라즈마, 수분, 구리가 안쪽까지 들어갈 길이 생긴다.', 'Linked pores open paths for plasma, moisture and copper.')),
    draw(g, W, H, s, t, P) {
      const bw = narrow(W) ? W - 110 : W * 0.6, x0 = 14, y0 = 30, h = H - 44, cols = Math.floor(bw / 24), rows = Math.floor(h / 24), dx = bw / cols, dy = h / rows;
      rect(g, x0, y0, bw, h, P.n, 0.28);
      const on = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows && hsh(r * 31 + c + 3) < s.p;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (!on(c, r)) continue; const x = x0 + dx * (c + 0.5), y = y0 + dy * (r + 0.5);
        if (on(c + 1, r)) ln(g, [[x, y], [x + dx, y]], P.bg, 9); if (on(c, r + 1)) ln(g, [[x, y], [x, y + dy]], P.bg, 9);
        disc(g, x, y, Math.min(dx, dy) * 0.38, P.bg);
      }
      tx(g, L('막의 단면', 'Film cross-section'), x0, 20, { c: P.sub, s: 11.5, w: 800 });
      [[brug(s.p) / 3, P.ac, 'k', brug(s.p).toFixed(1)], [Math.pow(1 - s.p, 3), P.ok, L('강도', 'Stiffness'), pc(Math.pow(1 - s.p, 3))]].forEach(([v, c, n, val], i) => {
        const x = x0 + bw + 26 + i * 40; rect(g, x, y0, 22, h - 18, P.line, 0.6); rect(g, x, y0 + (h - 18) * (1 - v), 22, (h - 18) * v, c);
        tx(g, n, x + 11, y0 + h - 2, { c, s: 11, w: 800, a: 'center' }); tx(g, val, x + 11, 20, { c: P.ink, s: 11, w: 800, a: 'center' });
      });
    }
  };

  // ========== Low-k 3. 플라즈마 손상 ==========
  const dmg = (s) => { const d = 12 * Math.sqrt(s.sec / 60) * (s.seal === 'y' ? 0.25 : 1), f = 2 * d / 40; return { d, k: 1 / (f / 6 + (1 - f) / 2.4) }; };
  REG['lowk-damage'] = {
    title: () => L('벽면부터 k가 다시 오른다', 'k creeps back up from the sidewalls'), h: () => 250, st: { sec: 0, seal: 'n' },
    ctl: [{ k: 'seal', seg: [['n', () => L('그대로 노출', 'Exposed')], ['y', () => L('기공 밀봉', 'Pores sealed')]] }, { k: 'sec', n: () => L('플라즈마 노출 시간', 'Plasma exposure'), min: 0, max: 60, step: 1, f: (s) => s.sec + L('초', ' s') }],
    auto(s, t) { s.seal = cyc(t, 20) < 0.5 ? 'n' : 'y'; s.sec = Math.round(clamp(cyc(t, 10) * 1.35, 0, 1) * 60); },
    read(s) { const r = dmg(s); return [[L('손상 깊이 (한쪽)', 'Damage depth per side'), r.d.toFixed(1) + ' nm'], [L('배선 사이의 유효 k (모형)', 'Effective k (model)'), r.k.toFixed(2)], [L('처음 대비 정전용량', 'Capacitance vs start'), pc(r.k / 2.4)]]; },
    say: (s) => (s.sec < 5 ? L('손상 전. 기공 벽이 메틸기로 덮여 물을 밀어낸다.', 'Undamaged. Methyl groups on pore walls repel water.') : s.seal === 'y' ? L('벽의 구멍을 막아 두면 라디칼이 깊이 들어가지 못한다.', 'Sealed sidewall pores keep radicals from going deep.') : L('탄소가 빠진 자리에 수분이 붙어 k가 오른다.', 'Where carbon is lost, water sticks and k rises.')),
    draw(g, W, H, s, t, P) {
      const r = dmg(s), x0 = W * 0.18, x1 = W * 0.82, y0 = 50, y1 = H - 20, s40 = x1 - x0, d = r.d / 40 * s40;
      rect(g, x0 - 50, y0, 50, y1 - y0, CU); rect(g, x1, y0, 50, y1 - y0, CU); tx(g, 'Cu', x0 - 25, (y0 + y1) / 2, { c: '#fff', s: 12, w: 800, a: 'center' }); tx(g, 'Cu', x1 + 25, (y0 + y1) / 2, { c: '#fff', s: 12, w: 800, a: 'center' });
      rect(g, x0, y0, s40, y1 - y0, P.n, 0.14); rect(g, x0, y0, d, y1 - y0, P.p, 0.18); rect(g, x1 - d, y0, d, y1 - y0, P.p, 0.18);
      for (let i = 0; i < 46; i++) {
        const x = x0 + 8 + hsh(i) * (s40 - 16), y = y0 + 8 + hsh(i + 60) * (y1 - y0 - 16), near = Math.min(x - x0, x1 - x) < d;
        g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fillStyle = P.bg; g.fill(); g.strokeStyle = near ? P.p : P.n; g.lineWidth = 1.5; g.stroke(); if (near) disc(g, x, y, 3.4, P.p, 0.9);
      }
      if (s.seal === 'y') { rect(g, x0 - 1, y0, 3, y1 - y0, P.ok); rect(g, x1 - 2, y0, 3, y1 - y0, P.ok); }
      if (s.sec > 0 && s.sec < 60) for (let i = 0; i < 12; i++) { const v = (t * 0.8 + hsh(i + 9)) % 1; disc(g, i % 2 ? x0 + 4 + v * d : x1 - 4 - v * d, mix(y0, y1, hsh(i + 20)), 2.6, P.e); }
      tx(g, L('초록: 밀봉막', 'Green: seal'), W - 10, 20, { c: P.ok, s: 11, w: 800, a: 'right' }); tx(g, L('빨강: 수분을 머금은 손상 층', 'Red: damaged, wet layer'), 10, 20, { c: P.p, s: 11, w: 800 });
      tx(g, L('low-k', 'low-k'), W / 2, 40, { c: P.sub, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 구리 1. 도금 ==========
  const thick = (s) => s.j * s.sec * 0.3675;   // nm. 2가 구리, 전류 효율 100 %
  REG['cu-plate'] = {
    title: () => L('흘린 전하만큼 구리가 쌓인다', 'Copper builds up with the charge passed'), h: () => 250, st: { j: 10, sec: 60 },
    ctl: [{ k: 'j', n: () => L('전류 밀도', 'Current density'), min: 2, max: 30, step: 1, f: (s) => s.j + ' mA/cm²' }, { k: 'sec', n: () => L('도금 시간', 'Plating time'), min: 0, max: 120, step: 2, f: (s) => s.sec + L('초', ' s') }],
    auto(s, t) { s.j = [10, 20, 5][Math.floor(Math.max(0, t) / 8) % 3]; s.sec = Math.round(clamp(cyc(t, 8) * 1.25, 0, 1) * 60) * 2; },
    read(s) { return [[L('단위 면적당 전하', 'Charge per area'), (s.j * s.sec / 1000).toFixed(2) + ' C/cm²'], [L('도금 두께', 'Plated thickness'), thick(s).toFixed(0) + ' nm'], [L('분당 두께', 'Rate'), (s.j * 60 * 0.3675).toFixed(0) + ' nm/min']]; },
    say: () => L('구리 이온 하나가 전자 2개를 받아 원자가 된다. 두께는 전류×시간에 비례한다.', 'Each copper ion takes two electrons. Thickness scales with current × time.'),
    draw(g, W, H, s, t, P) {
      const x0 = 30, x1 = W - 30, yw = 44, ya = H - 36, th = clamp(thick(s) / 900, 0, 1) * 60;
      rect(g, x0, yw, x1 - x0, ya - yw, P.n, 0.09);
      rect(g, x0, yw - 14, x1 - x0, 14, P.ink, 0.55); rect(g, x0, yw, x1 - x0, 4, P.ac); rect(g, x0, yw + 4, x1 - x0, th, CU); rect(g, x0, ya, x1 - x0, 14, CU, 0.8);
      const n = narrow(W) ? 14 : 28; for (let i = 0; i < n; i++) { const v = (t * (0.08 + s.j / 110) + hsh(i)) % 1, x = x0 + (i + 0.5) / n * (x1 - x0), y = mix(ya - 6, yw + 10 + th, v); disc(g, x, y, 7, CU, 0.9); tx(g, '2+', x, y + 3, { c: '#fff', s: 8.5, w: 800, a: 'center' }); }
      tx(g, L('웨이퍼 (음극, 시드층)', 'Wafer (cathode, seed)'), W / 2, 20, { c: P.ink, s: 11.5, w: 800, a: 'center' }); tx(g, L('구리 양극', 'Copper anode'), W / 2, H - 6, { c: CU, s: 11.5, w: 800, a: 'center' }); tx(g, 'Cu²⁺ + 2e⁻ → Cu', x0 + 4, ya - 8, { c: P.sub, s: 11, w: 800, bg: P.bg });
    }
  };

  // ========== 구리 2. 홈 채우기 ==========
  REG['cu-fill'] = {
    title: () => L('바닥부터 채워야 빈틈이 없다', 'Fill from the bottom to avoid voids'), h: () => 280, st: { m: 'none', u: 0 },
    ctl: [{ k: 'm', wrap: 1, seg: [['none', () => L('첨가제 없음', 'No additives')], ['conf', () => L('고르게 성장', 'Conformal')], ['sup', () => L('슈퍼필링', 'Superfill')]] }, { k: 'u', n: () => L('도금 시간', 'Plating time'), min: 0, max: 1, step: 0.01, f: (s) => pc(s.u) }],
    auto(s, t) { s.m = ['none', 'conf', 'sup'][Math.floor(Math.max(0, t) / 7) % 3]; s.u = Math.round(clamp(cyc(t, 7) * 1.3, 0, 1) * 100) / 100; },
    read(s) { const full = s.u >= 0.8; return [[L('성장 방식', 'Growth'), s.m === 'none' ? L('입구가 더 빠름', 'Mouth first') : s.m === 'conf' ? L('어디나 같은 속도', 'Even growth') : L('바닥이 가장 빠름', 'Bottom first')], [L('홈 안의 결함', 'Defect in the trench'), !full ? L('채우는 중', 'Filling') : s.m === 'none' ? L('보이드', 'Void') : s.m === 'conf' ? L('가운데 이음매(심)', 'Center seam') : L('없음', 'None')]]; },
    say: (s) => (s.m === 'none' ? L('입구 모서리가 먼저 맞붙으면 안에 빈 공간이 갇힌다.', 'The mouth pinches off first and traps a void.') : s.m === 'conf' ? L('두 벽이 가운데에서 만나 이음매가 남는다.', 'The two walls meet in the middle and leave a seam.') : L('바닥에 모인 가속제가 아래에서부터 밀어 올린다.', 'Accelerator crowding at the bottom pushes the fill upward.')),
    draw(g, W, H, s, t, P) {
      const w = Math.min(110, W * 0.3), x0 = W / 2 - w / 2, x1 = W / 2 + w / 2, ys = 88, yb = H - 20, D = yb - ys, u = s.u, tf = u * 40;
      rect(g, 16, ys, W - 32, H - ys - 6, P.n, 0.14); rect(g, x0, ys, w, D, P.bg);
      ln(g, [[16, ys], [x0, ys], [x0, yb], [x1, yb], [x1, ys], [W - 16, ys]], P.ac, 4);
      const field = () => rect(g, 16, ys - tf, W - 32, tf, CU);
      if (s.m === 'sup') {
        const side = Math.min(u, 0.8) * w * 0.13, rise = clamp(u / 0.8, 0, 1), top = yb - rise * D, bump = clamp((u - 0.72) / 0.28, 0, 1) * 16;
        rect(g, 16, ys - tf, x0 - 16 + side, tf, CU); rect(g, x1 - side, ys - tf, W - 16 - x1 + side, tf, CU); rect(g, x0, ys, side, D, CU); rect(g, x1 - side, ys, side, D, CU); rect(g, x0, top, w, yb - top, CU);
        if (rise >= 1) rect(g, x0, ys - tf, w, tf, CU);
        if (bump > 0) { g.beginPath(); g.ellipse(W / 2, ys - tf + 1, w * 0.62, bump, 0, Math.PI, TAU); g.fillStyle = CU; g.fill(); }
        if (rise < 1) for (let i = 0; i < 7; i++) disc(g, mix(x0 + side + 5, x1 - side - 5, i / 6), top - 3 - Math.sin(i / 6 * Math.PI) * -4, 3, P.p);
      } else {
        const T = u * w * 0.78, none = s.m === 'none', at = (f) => (none ? 1.5 - f : 1);   // f: 깊이 비율
        const Tc = none ? Math.min(T, w / 3) : Math.min(T, w / 2);
        field();
        // 구리를 홈 전체에 칠하고 남은 빈 공간을 그 위에 비운다
        rect(g, x0, ys - tf, w, D + tf, CU);
        const left = [], right = [];
        for (let i = 0; i <= 40; i++) { const f = i / 40, y = mix(ys - tf, yb - Tc * at(1), f), fd = clamp((y - ys) / D, 0, 1), th = Tc * at(fd); if (w - 2 * th > 0.5) { left.push([x0 + th, y]); right.push([x1 - th, y]); } }
        if (left.length > 1) area(g, left.concat(right.reverse()), P.bg);
        if (!none && T >= w / 2) ln(g, [[W / 2, ys - tf + 2], [W / 2, yb - w / 2]], P.ink, 1.4, [4, 3]);
        if (none && T >= w / 3) tx(g, L('보이드', 'Void'), W / 2, ys + D * 0.72, { c: P.p, s: 12, w: 800, a: 'center' });
      }
      tx(g, L('구리', 'Copper'), 20, 20, { c: CU, s: 12, w: 800 }); tx(g, L('배리어·시드', 'Barrier + seed'), W - 16, 20, { c: P.ac, s: 11.5, w: 800, a: 'right' });
      if (s.m === 'sup') tx(g, L('빨강: 가속제', 'Red: accelerator'), W / 2, 20, { c: P.p, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 구리 3. CMP ==========
  const dish = (s) => { const o = Math.max(0, s.u - 0.75) / 0.25, k = s.dm === 'y' ? 0.5 : 1; return { dish: o * 40 * k, ero: o * 30 * k }; };
  REG['cu-cmp'] = {
    title: () => L('더 갈면 넓은 선은 패이고 빽빽한 곳은 낮아진다', 'Over-polish dishes wide lines and erodes dense ones'), h: () => 240, st: { u: 0, dm: 'n' },
    ctl: [{ k: 'dm', seg: [['n', () => L('더미 패턴 없음', 'No dummy fill')], ['y', () => L('더미 패턴 있음', 'With dummy fill')]] }, { k: 'u', n: () => L('연마 시간', 'Polish time'), min: 0, max: 1, step: 0.01, f: (s) => pc(s.u) }],
    auto(s, t) { s.dm = cyc(t, 20) < 0.5 ? 'n' : 'y'; s.u = Math.round(clamp(cyc(t, 10) * 1.2, 0, 1) * 100) / 100; },
    read(s) { const r = dish(s); return [[L('단계', 'Step'), s.u < 0.55 ? L('넘친 구리 제거', 'Bulk copper') : s.u < 0.75 ? L('배리어 제거', 'Barrier removal') : L('더 갈기', 'Over-polish')], [L('디싱 (모형)', 'Dishing (model)'), r.dish.toFixed(0) + ' nm'], [L('침식 (모형)', 'Erosion (model)'), r.ero.toFixed(0) + ' nm']]; },
    say: (s) => (s.u < 0.55 ? L('홈 밖의 구리를 빠르게 걷어 낸다.', 'Copper outside the trenches comes off fast.') : s.u < 0.75 ? L('배리어까지 걷어야 선과 선이 분리된다.', 'The barrier must go too, or lines stay shorted.') : s.dm === 'y' ? L('빈자리를 더미 패턴으로 채워 밀도를 맞추면 덜 패인다.', 'Evening out density with dummy fill reduces both.') : L('남은 잔여물을 없애려 더 갈수록 두께가 줄어 저항이 커진다.', 'Each extra bit of polish thins lines and raises resistance.')),
    draw(g, W, H, s, t, P) {
      const ys = 96, yb = H - 30, x0 = 12, x1 = W - 12, X = (f) => x0 + f * (x1 - x0), r = dish(s), top = ys - 44 * (1 - clamp(s.u / 0.55, 0, 1));
      const ero = r.ero * 0.45, dis = r.dish * 0.5;
      const surf = (f) => { if (s.u < 0.75) return top; let y = ys; if (f > 0.54 && f < 0.94) y += ero * Math.sin((f - 0.54) / 0.4 * Math.PI) ** 0.5; if (f > 0.1 && f < 0.42) y += dis * Math.sin((f - 0.1) / 0.32 * Math.PI) ** 0.6; return y; };
      const lines = [[0.1, 0.42]]; for (let i = 0; i < 6; i++) lines.push([0.56 + i * 0.065, 0.56 + i * 0.065 + 0.034]);
      const body = (a, b, y0, c, al) => { const pts = []; for (let i = 0; i <= 30; i++) { const f = mix(a, b, i / 30); pts.push([X(f), Math.max(y0, surf(f))]); } area(g, pts.concat([[X(b), yb], [X(a), yb]]), c, al); };
      body(0, 1, 0, P.n, 0.22);
      lines.forEach(([a, b]) => { const pts = []; for (let i = 0; i <= 20; i++) { const f = mix(a, b, i / 20); pts.push([X(f), surf(f)]); } area(g, pts.concat([[X(b), ys + 52], [X(a), ys + 52]]), CU); ln(g, [[X(a), surf(a)], [X(a), ys + 52], [X(b), ys + 52], [X(b), surf(b)]], P.ac, 2.5); });
      if (s.u < 0.55) rect(g, x0, top, x1 - x0, ys - top, CU);
      if (s.u >= 0.55 && s.u < 0.75) { const bar = 1 - (s.u - 0.55) / 0.2; rect(g, x0, ys - 3, x1 - x0, 5 * bar, P.ac); }
      ln(g, [[x0, ys], [x1, ys]], P.sub, 1, [4, 4]);
      if (s.dm === 'y') [0.035, 0.455, 0.505, 0.955].forEach((f) => rect(g, X(f) - 5, Math.max(ys, surf(f)), 10, 18, CU, 0.6));
      const px = X(0.5) + Math.sin(t * 2) * 30, py = Math.min(surf(0.26), top) - 14 - (s.u >= 0.75 ? -Math.min(6, ero) : 0);
      rr(g, px - (x1 - x0) * 0.4, py - 12, (x1 - x0) * 0.8, 12, 4); g.fillStyle = P.sub; g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1;
      tx(g, L('연마 패드', 'Polishing pad'), W / 2, 18, { c: P.sub, s: 11.5, w: 800, a: 'center' }); tx(g, L('넓은 배선', 'Wide line'), X(0.26), H - 10, { c: CU, s: 11.5, w: 800, a: 'center' }); tx(g, L('빽빽한 배선', 'Dense lines'), X(0.74), H - 10, { c: CU, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 배리어 1. 단면에서의 몫 ==========
  const frac = (s) => { const wc = Math.max(1, s.w - 2 * s.b), f = wc * (2 * s.w - s.b) / (2 * s.w * s.w), size = (1 + 39 / wc) / (1 + 39 / s.w); return { f, r: size / f }; };
  REG['bm-fraction'] = {
    title: () => L('배리어가 구리의 자리를 가져간다', 'The barrier takes copper’s room'), h: () => 250, st: { w: 40, b: 3 },
    ctl: [{ k: 'w', n: () => L('홈 폭', 'Trench width'), min: 10, max: 80, step: 2, f: (s) => s.w + ' nm' }, { k: 'b', n: () => L('배리어+라이너 두께 (한쪽)', 'Barrier + liner per side'), min: 0.5, max: 4, step: 0.5, f: (s) => s.b.toFixed(1) + ' nm' }],
    auto(s, t) { s.w = Math.round(mix(80, 14, wave(t, 13)) / 2) * 2; s.b = 3; },
    read(s) { const r = frac(s); return [[L('구리 단면의 비율', 'Copper area share'), pc(r.f)], [L('배리어가 없을 때 대비 저항 (모형)', 'Resistance vs no barrier (model)'), r.r.toFixed(2) + L('배', '×')]]; },
    say: (s) => (s.b / s.w < 0.05 ? L('홈이 넓으면 배리어는 거의 티가 나지 않는다.', 'In a wide trench the barrier hardly matters.') : s.b / s.w < 0.14 ? L('두께는 그대로인데 홈이 줄어 배리어의 몫이 커진다.', 'The thickness stays while the trench shrinks, so its share grows.') : L('단면의 상당 부분이 배리어라서 저항이 크게 오른다.', 'Much of the section is barrier, so resistance rises sharply.')),
    draw(g, W, H, s, t, P) {
      const h = H - 70, w = h / 2, y0 = 40, cols = [[W * 0.28, 0, L('배리어 없음 (비교)', 'No barrier (ref.)')], [W * 0.72, s.b / s.w * w, L('배리어 있음', 'With barrier')]];
      cols.forEach(([cx, b, n]) => {
        rect(g, cx - w / 2 - 22, y0, w + 44, h + 14, P.n, 0.14); rect(g, cx - w / 2, y0, w, h, P.ac); rect(g, cx - w / 2 + b, y0, w - 2 * b, h - b, CU);
        rect(g, cx - w / 2 - 22, y0 - 7, w + 44, 7, P.ok, 0.7);
        tx(g, n, cx, 18, { c: P.ink, s: 11.5, w: 800, a: 'center' }); tx(g, 'Cu', cx, y0 + h / 2, { c: '#fff', s: 12, w: 800, a: 'center' });
      });
      tx(g, L('초록: 캡핑막', 'Green: cap'), W / 2, H - 8, { c: P.ok, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 배리어 2. 확산 ==========
  REG['bm-diffuse'] = {
    title: () => L('한 곳만 끊겨도 구리가 새어 나간다', 'One gap is enough for copper to leak'), h: () => 240, st: { m: 'none', u: 0 },
    ctl: [{ k: 'm', wrap: 1, seg: [['none', () => L('배리어 없음', 'No barrier')], ['full', () => L('온전한 배리어', 'Intact barrier')], ['hole', () => L('끊긴 배리어', 'Broken barrier')]] }, { k: 'u', n: () => L('열·전압을 가한 시간', 'Time under heat and bias'), min: 0, max: 1, step: 0.01, f: (s) => pc(s.u) }],
    auto(s, t) { s.m = ['none', 'full', 'hole'][Math.floor(Math.max(0, t) / 7) % 3]; s.u = Math.round(clamp(cyc(t, 7) * 1.25, 0, 1) * 100) / 100; },
    read(s) { const q = s.m === 'none' ? s.u : s.m === 'hole' ? s.u * 0.35 : 0; return [[L('절연막에 번진 구리', 'Copper in the dielectric'), s.m === 'full' || q < 0.01 ? L('없음', 'None') : q < 0.15 ? L('조금', 'A little') : L('많음', 'A lot')], [L('옆 배선까지의 누설 위험', 'Leakage risk to the next line'), q > 0.6 ? L('단락에 가까움', 'Near a short') : q > 0.15 ? L('커짐', 'Rising') : L('낮음', 'Low')]]; },
    say: (s) => (s.m === 'none' ? L('구리 이온이 전기장을 타고 절연막 속으로 들어간다.', 'Copper ions drift into the dielectric with the field.') : s.m === 'full' ? L('치밀하고 끊김 없는 막이 구리를 가둔다.', 'A dense, continuous film keeps copper in.') : L('끊긴 한 곳이 통로가 되어 그 둘레로 번진다.', 'The single gap becomes a channel and copper spreads from it.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, xa = W * 0.3, xb = W - 44, y0 = 30, y1 = H - 24, hy = (y0 + y1) / 2;
      rect(g, x0, y0, xa - x0, y1 - y0, CU); rect(g, xa, y0, xb - xa, y1 - y0, P.n, 0.12); rect(g, xb, y0, 30, y1 - y0, CU);
      if (s.m !== 'none') { if (s.m === 'full') rect(g, xa - 4, y0, 9, y1 - y0, P.ac); else { rect(g, xa - 4, y0, 9, hy - 14 - y0, P.ac); rect(g, xa - 4, hy + 14, 9, y1 - hy - 14, P.ac); } }
      const n = s.m === 'none' ? 70 : s.m === 'hole' ? 34 : 0, reach = (xb - xa - 8) * s.u;
      for (let i = 0; i < n; i++) {
        const born = hsh(i + 2) * 0.7; if (s.u < born) continue; const v = Math.min(1, (s.u - born) * 1.6);
        let x = xa + 8 + reach * hsh(i + 11) * v + 2 * Math.sin(t * 2 + i), y = y0 + 6 + hsh(i + 23) * (y1 - y0 - 12);
        if (s.m === 'hole') y = clamp(hy + (hsh(i + 23) - 0.5) * (18 + (x - xa) * 1.3), y0 + 6, y1 - 6);
        disc(g, clamp(x, xa + 6, xb - 5), y, 4, CU);
      }
      tx(g, L('구리 배선', 'Cu line'), x0, 20, { c: CU, s: 11.5, w: 800 }); tx(g, L('절연막', 'Dielectric'), (xa + xb) / 2, 20, { c: P.sub, s: 11.5, w: 800, a: 'center' }); tx(g, L('옆 배선', 'Next line'), xb + 30, 20, { c: CU, s: 11.5, w: 800, a: 'right' });
      if (s.m !== 'none') tx(g, L('배리어', 'Barrier'), xa, H - 7, { c: P.ac, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 콘택 1. 장벽과 도핑 ==========
  const cont = (s) => {
    const N = Math.pow(10, s.N), Wd = Math.sqrt(2 * 11.7 * 8.854e-14 * s.phi / (1.602e-19 * N)) * 1e7, E00 = 1.85e-11 * Math.sqrt(N / 0.3), kT = 0.02585, E0 = E00 / Math.tanh(E00 / kT);
    return { Wd, x: E00 / kT, rho: 4e-9 * Math.exp(s.phi / E0) };
  };
  REG['sil-contact'] = {
    title: () => L('도핑을 높이면 장벽이 얇아진다', 'Heavier doping thins the barrier'), h: () => 250, st: { N: 18, phi: 0.5 },
    ctl: [{ k: 'N', n: () => L('표면 도핑 농도', 'Surface doping'), min: 17, max: 21, step: 0.1, f: (s) => sci(Math.pow(10, s.N)) + ' /cm³' }, { k: 'phi', n: () => L('장벽 높이', 'Barrier height'), min: 0.2, max: 0.8, step: 0.05, f: (s) => s.phi.toFixed(2) + ' eV' }],
    auto(s, t) { s.N = Math.round(mix(17.4, 20.8, wave(t, 14)) * 10) / 10; s.phi = 0.5; },
    read(s) { const r = cont(s); return [[L('장벽의 폭', 'Barrier width'), num(r.Wd) + ' nm'], [L('전자가 지나는 방식', 'How electrons cross'), r.x < 0.5 ? L('장벽 위로 넘음', 'Over the top') : r.x < 5 ? L('올라가다 뚫음', 'Climb + tunnel') : L('바로 뚫음', 'Tunneling')], [L('접촉 비저항 (모형)', 'Contact resistivity (model)'), sci(r.rho) + ' Ω·cm²']]; },
    say: (s) => { const r = cont(s); return r.x < 0.5 ? L('장벽이 두꺼워 열에너지를 얻은 소수의 전자만 넘는다.', 'The barrier is thick; only a few hot electrons get over.') : r.x < 5 ? L('장벽이 얇아져 위쪽의 좁은 곳을 뚫는 전자가 늘어난다.', 'The barrier narrows and more electrons tunnel near the top.') : L('장벽이 몇 nm라서 전자가 대부분 그대로 뚫고 지나간다.', 'Only a few nm thick: most electrons tunnel straight through.'); },
    draw(g, W, H, s, t, P) {
      const r = cont(s), xm = W * 0.3, x1 = W - 14, ef = H - 72, h = s.phi * 150, wd = clamp(r.Wd * 4.2, 7, (x1 - xm) * 0.9);
      rect(g, 14, ef, xm - 14, H - ef - 18, CU, 0.35); ln(g, [[14, ef], [xm, ef]], CU, 2.5);
      const pts = [[xm, ef - h]]; for (let i = 1; i <= 40; i++) { const u = i / 40; pts.push([xm + u * wd, ef - h * (1 - u) * (1 - u)]); } pts.push([x1, ef]);
      area(g, [[xm, H - 18]].concat(pts, [[x1, H - 18]]), P.n, 0.1); ln(g, pts, P.n, 2.5);
      ln(g, [[xm, ef - h], [xm, ef]], P.ink, 1, [3, 3]); ln(g, [[14, ef], [x1, ef]], P.line, 1, [4, 4]);
      const over = r.x < 0.5, thr = r.x >= 5, yt = over ? ef - h - 7 : thr ? ef - 7 : ef - h * 0.45;
      for (let i = 0; i < (over ? 3 : thr ? 10 : 6); i++) {
        const v = (t * 0.45 + hsh(i)) % 1, X = mix(x1 - 10, 24, v), inB = X > xm && X < xm + wd, y = over ? (X > xm + wd ? mix(ef - 7, yt, clamp((x1 - X) / (x1 - xm - wd), 0, 1)) : X > xm ? yt : mix(yt, ef + 8, clamp((xm - X) / 40, 0, 1))) : (X > xm + wd ? mix(ef - 7, yt, clamp((x1 - X) / (x1 - xm - wd), 0, 1)) : inB ? yt : mix(yt, ef + 10, clamp((xm - X) / 40, 0, 1)));
        disc(g, X, y, 4, P.n, inB && !over ? 0.4 : 1);
      }
      disc(g, 18, 16, 4, P.n); tx(g, L('전자', 'Electrons'), 27, 20, { c: P.n, s: 11.5, w: 800 }); tx(g, L('파란 선: 전도대, 점선: 페르미 준위', 'Blue: conduction band, dashed: Fermi level'), x1, 20, { c: P.sub, s: 10.5, w: 800, a: 'right' });
      tx(g, L('실리사이드', 'Silicide'), 18, H - 6, { c: CU, s: 11.5, w: 800 }); tx(g, L('n형 실리콘', 'n-type Si'), x1, H - 6, { c: P.n, s: 11.5, w: 800, a: 'right' });
      tx(g, L('장벽', 'Barrier'), xm - 6, ef - h / 2, { c: P.ink, s: 11.5, w: 800, a: 'right' }); tx(g, num(r.Wd) + ' nm', xm + wd / 2 + 4, ef + 16, { c: P.ink, s: 11, w: 800, a: 'center' }); ln(g, [[xm, ef + 22], [xm + wd, ef + 22]], P.ink, 1.5);
    }
  };

  // ========== 콘택 2. 면적 ==========
  const rcont = (s) => Math.pow(10, s.r) / (Math.PI * Math.pow(s.d / 2 * 1e-7, 2));
  REG['sil-size'] = {
    title: () => L('콘택이 작아지면 저항이 급히 커진다', 'Small contacts mean big resistance'), h: () => 230, st: { d: 40, r: -8.7 },
    ctl: [{ k: 'd', n: () => L('콘택 지름', 'Contact diameter'), min: 10, max: 60, step: 1, f: (s) => s.d + ' nm' }, { k: 'r', n: () => L('접촉 비저항', 'Contact resistivity'), min: -9, max: -7, step: 0.1, f: (s) => sci(Math.pow(10, s.r)) + ' Ω·cm²' }],
    auto(s, t) { s.d = Math.round(mix(55, 12, wave(t, 13))); s.r = -8.7; },
    read(s) { const R = rcont(s); return [[L('콘택 하나의 저항', 'One contact'), ohm(R)], [L('소스·드레인 두 곳', 'Source plus drain'), ohm(2 * R)], [L('채널 2 kΩ과 합쳤을 때 콘택의 몫', 'Contact share with a 2 kΩ channel'), pc(2 * R / (2 * R + 2000))]]; },
    say: (s) => (s.d > 35 ? L('넓은 콘택에서는 채널 저항이 대부분이다.', 'With wide contacts the channel dominates.') : L('저항은 면적에 반비례해 지름이 절반이면 4배가 된다.', 'Resistance goes as 1/area: half the diameter means four times.')),
    draw(g, W, H, s, t, P) {
      const cx = W * 0.22, cy = 92, R = s.d * 1.15;
      g.beginPath(); g.arc(cx, cy, 69, 0, TAU); g.strokeStyle = P.line; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
      disc(g, cx, cy, R, CU); tx(g, s.d + ' nm', cx, H - 44, { c: P.ink, s: 12.5, w: 800, a: 'center' }); tx(g, L('콘택 바닥', 'Contact floor'), cx, 16, { c: P.sub, s: 11.5, w: 800, a: 'center' });
      for (let i = 0; i < 14; i++) { const a = hsh(i) * TAU, q = Math.sqrt(hsh(i + 4)) * (R - 4), v = (t * 0.9 + hsh(i + 8)) % 1; disc(g, cx + q * Math.cos(a), cy + q * Math.sin(a), 2.6, '#fff', 1 - v); }
      const x0 = W * 0.46, bw = W - x0 - 14, tot = 2 * rcont(s) + 2000, fc = 2 * rcont(s) / tot;
      tx(g, L('전류가 지나는 저항의 나눔', 'Where the resistance sits'), x0, 60, { c: P.sub, s: 11.5, w: 800 });
      rect(g, x0, 72, bw * fc / 2, 40, CU); rect(g, x0 + bw * fc / 2, 72, bw * (1 - fc), 40, P.n, 0.75); rect(g, x0 + bw * (1 - fc / 2), 72, bw * fc / 2, 40, CU);
      tx(g, L('주황: 콘택', 'Orange: contacts'), x0, 134, { c: CU, s: 11.5, w: 800 }); tx(g, L('파랑: 채널', 'Blue: channel'), x0, 154, { c: P.n, s: 11.5, w: 800 });
    }
  };

  // ========== 콘택 3. TLM ==========
  const tlm = (s) => { const rho = Math.pow(10, s.r), LT = Math.sqrt(rho / s.rs) * 1e4, Rc = s.rs * LT / 10; return { LT, Rc, R: (d) => 2 * Rc + s.rs * d / 10 }; };   // 전극 폭 10 μm
  REG['sil-tlm'] = {
    title: () => L('간격 0의 저항이 콘택의 몫이다', 'The zero-gap value is the contacts'), h: () => 260, st: { r: -6, rs: 20 },
    ctl: [{ k: 'r', n: () => L('접촉 비저항', 'Contact resistivity'), min: -7, max: -5, step: 0.1, f: (s) => sci(Math.pow(10, s.r)) + ' Ω·cm²' }, { k: 'rs', n: () => L('면저항', 'Sheet resistance'), min: 5, max: 40, step: 1, f: (s) => s.rs + ' Ω/□' }],
    auto(s, t) { const k = Math.floor(Math.max(0, t) / 6) % 3; s.r = [-6, -5.4, -6][k]; s.rs = [20, 20, 35][k]; },
    read(s) { const r = tlm(s); return [[L('y절편 = 2Rc', 'Y intercept = 2Rc'), ohm(2 * r.Rc)], [L('기울기 = 면저항/폭', 'Slope = Rsh / width'), (s.rs / 10).toFixed(1) + ' Ω/μm'], [L('전달 길이 LT', 'Transfer length LT'), r.LT.toFixed(2) + ' μm']]; },
    say: () => L('전극 간격을 바꿔 가며 잰 저항을 직선으로 이으면 콘택과 막의 몫이 나뉜다.', 'A straight line through resistances at several gaps separates contacts from film.'),
    draw(g, W, H, s, t, P) {
      const r = tlm(s), x0 = 44, x1 = W - 14, y0 = 74, y1 = H - 32, XM = 9, top = 46, X = (d) => x0 + (d + 2) / (XM + 2) * (x1 - x0), Y = (v) => y1 - clamp(v / top, 0, 1) * (y1 - y0), G = [1, 2, 4, 6, 8];
      const i = Math.floor(Math.max(0, t) * 1.2) % 5;
      // 전극 배열
      let px = 12; const u = (W - 24 - 6 * 22) / 21; for (let k = 0; k < 6; k++) { rect(g, px, 20, 22, 28, CU); if (k < 5) { rect(g, px + 22, 28, G[k] * u, 12, P.n, k === i ? 0.9 : 0.3); tx(g, G[k] + '', px + 22 + G[k] * u / 2, 60, { c: k === i ? P.ink : P.sub, s: 10.5, w: 800, a: 'center' }); px += 22 + G[k] * u; } }
      tx(g, L('전극 간격 (μm)', 'Gap (μm)'), 12, 13, { c: P.sub, s: 11, w: 800 });
      ln(g, [[X(0), y0], [X(0), y1]], P.line, 1.5); ln(g, [[x0, y1], [x1, y1]], P.line, 1);
      const d0 = Math.max(-2, -2 * r.Rc * 10 / s.rs); ln(g, [[X(d0), Y(r.R(d0))], [X(XM), Y(r.R(XM))]], P.ink, 1.2, [5, 4]); ln(g, [[X(0), Y(r.R(0))], [X(8), Y(r.R(8))]], P.ink, 2);
      G.forEach((d, k) => disc(g, X(d), Y(r.R(d)), k === i ? 6 : 4, P.p)); disc(g, X(0), Y(2 * r.Rc), 5, CU);
      tx(g, '2Rc', X(0) - 7, Y(2 * r.Rc) - 7, { c: CU, s: 11.5, w: 800, a: 'right' }); tx(g, 'R (Ω)', 8, y0, { c: P.sub, s: 11, w: 800 });
      [0, 2, 4, 6, 8].forEach((d) => tx(g, String(d), X(d), y1 + 14, { c: P.sub, s: 10.5, a: 'center' })); tx(g, L('간격 (μm)', 'Gap (μm)'), x1, y1 + 28, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 전자 이동 1. 원자의 이동 ==========
  const KB = 8.617e-5, rate = (j, T, Ea, n) => Math.pow(j, n) * Math.exp(Ea / KB * (1 / 378 - 1 / (T + 273)));
  REG['em-wind'] = {
    title: () => L('전자에 밀려 원자가 옮겨 간다', 'Electrons push the atoms along'), h: () => 250, st: { j: 2, T: 105, u: 0 },
    ctl: [{ k: 'j', n: () => L('전류 밀도', 'Current density'), min: 0.5, max: 4, step: 0.5, f: (s) => s.j.toFixed(1) + ' MA/cm²' }, { k: 'T', n: () => L('배선 온도', 'Line temperature'), min: 65, max: 145, step: 5, f: (s) => s.T + ' °C' }, { k: 'u', n: () => L('흐른 시간', 'Elapsed time'), min: 0, max: 1, step: 0.01, f: (s) => pc(s.u) }],
    auto(s, t) { s.j = 2; s.T = 105; s.u = Math.round(clamp(cyc(t, 11) * 1.2, 0, 1) * 100) / 100; },
    read(s) { const q = rate(s.j, s.T, 0.9, 2), d = s.u * clamp(Math.sqrt(q) / 2, 0.15, 1.8); return [[L('진행 속도 (1 MA/cm², 105 °C 대비)', 'Speed vs 1 MA/cm² at 105 °C'), num(q) + L('배', '×')], [L('배선 상태', 'Line condition'), d < 0.2 ? L('정상', 'Normal') : d < 0.75 ? L('보이드 성장, 저항 증가', 'Void growing') : L('단선', 'Open')]]; },
    say: (s) => (s.u < 0.2 ? L('전자가 양극 쪽으로 흐르며 원자에 운동량을 넘긴다.', 'Electrons flow to the anode and hand momentum to atoms.') : L('원자가 빠진 음극 쪽에 보이드, 쌓인 양극 쪽에 힐록이 생긴다.', 'Voids open where atoms leave and hillocks rise where they pile up.')),
    draw(g, W, H, s, t, P) {
      const x0 = 26, x1 = W - 26, y0 = 104, y1 = 164, d = s.u * clamp(Math.sqrt(rate(s.j, s.T, 0.9, 2)) / 2, 0.15, 1.8), vd = clamp(d, 0, 1);
      rect(g, 10, y0 - 34, W - 20, y1 - y0 + 68, P.n, 0.1); rect(g, x0, y0, x1 - x0, y1 - y0, CU);
      rect(g, x0 + 4, y0 - 44, 34, 44, CU); rect(g, x1 - 38, y1, 34, 44, CU);
      ln(g, [[x0, y0 - 1.5], [x1, y0 - 1.5]], P.ok, 3);
      if (vd > 0.03) { const vw = 20 + vd * 46, vh = clamp(vd * (y1 - y0) * 1.15, 4, y1 - y0); g.beginPath(); g.ellipse(x0 + 24, y0, vw / 2, vh, 0, 0, Math.PI); g.fillStyle = P.bg; g.fill(); g.strokeStyle = P.p; g.lineWidth = 1.5; g.stroke(); }
      const hl = clamp(d, 0, 1.3) * 30; if (hl > 2) { g.beginPath(); g.ellipse(x1 - 26, y0 - 3, 18, hl, 0, Math.PI, TAU); g.fillStyle = CU; g.fill(); }
      const n = narrow(W) ? 10 : 22; for (let i = 0; i < n; i++) { const v = (t * 0.06 * s.j + hsh(i)) % 1; disc(g, mix(x0 + 44, x1 - 10, v), mix(y0 + 10, y1 - 10, hsh(i + 13)), 5.5, '#fff', 0.5); }
      for (let i = 0; i < n; i++) { const v = (t * 0.25 * s.j + hsh(i + 40)) % 1; disc(g, mix(x0 + 10, x1 - 10, v), mix(y0 + 8, y1 - 8, hsh(i + 51)), 3, P.n); }
      arw(g, W * 0.34, H - 22, W * 0.66, H - 22, P.n, 2); tx(g, L('전자의 흐름', 'Electron flow'), W / 2, H - 6, { c: P.n, s: 11.5, w: 800, a: 'center' });
      tx(g, L('음극 (보이드)', 'Cathode (void)'), 12, 20, { c: P.p, s: 11.5, w: 800 }); tx(g, L('양극 (힐록)', 'Anode (hillock)'), W - 12, 20, { c: CU, s: 11.5, w: 800, a: 'right' });
    }
  };

  // ========== 전자 이동 2. 가속 시험 ==========
  const afac = (s) => Math.pow(s.j, +s.n) * Math.exp(s.Ea / KB * (1 / 378 - 1 / (s.T + 273)));
  const life = (h) => (h < 24 * 365 ? sci(h) + L('시간', ' h') : (h / 8760 >= 1000 ? sci(h / 8760) : num(h / 8760)) + L('년', ' yr'));
  REG['em-black'] = {
    title: () => L('가혹한 조건의 100시간을 사용 조건으로 옮기기', 'Carrying 100 stress hours to use conditions'), h: () => 250, st: { j: 2, T: 300, Ea: 0.9, n: '2' },
    ctl: [{ k: 'n', seg: [['1', () => 'n = 1'], ['2', () => 'n = 2']] }, { k: 'T', n: () => L('시험 온도', 'Test temperature'), min: 200, max: 350, step: 5, f: (s) => s.T + ' °C' }, { k: 'j', n: () => L('시험 전류 밀도', 'Test current density'), min: 1, max: 4, step: 0.5, f: (s) => s.j.toFixed(1) + ' MA/cm²' }, { k: 'Ea', n: () => L('활성화 에너지', 'Activation energy'), min: 0.7, max: 1.1, step: 0.05, f: (s) => s.Ea.toFixed(2) + ' eV' }],
    auto(s, t) { s.T = Math.round(mix(220, 340, wave(t, 14)) / 5) * 5; s.j = 2; s.Ea = 0.9; s.n = cyc(t, 28) < 0.5 ? '2' : '1'; },
    read(s) { const a = afac(s); return [[L('가속 계수', 'Acceleration factor'), sci(a) + L('배', '×')], [L('시험에서 수명 100시간이면 사용 조건에서', '100 h in test means, in use'), life(100 * a)]]; },
    say: () => L('사용 조건은 1 MA/cm², 105 °C로 두었다. 활성화 에너지가 조금만 달라도 예측이 크게 바뀐다.', 'Use condition: 1 MA/cm² at 105 °C. A small change in Ea moves the prediction a lot.'),
    draw(g, W, H, s, t, P) {
      const x0 = 46, x1 = W - 16, y0 = 24, y1 = H - 34, ix = (T) => 1000 / (T + 273), a = ix(360), b = ix(90), X = (T) => x0 + (ix(T) - a) / (b - a) * (x1 - x0), tu = 100 * afac(s), Y = (h) => y1 - clamp((Math.log10(h) - 1) / 8, 0, 1) * (y1 - y0);
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1);
      [2, 4, 6, 8].forEach((e) => { ln(g, [[x0, Y(Math.pow(10, e))], [x1, Y(Math.pow(10, e))]], P.line, 1); tx(g, '10^{' + e + '}', x0 - 5, Y(Math.pow(10, e)) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      const at = (T, j) => 100 * afac(s) / (Math.pow(j, +s.n) * Math.exp(s.Ea / KB * (1 / 378 - 1 / (T + 273))));
      const stress = [], use = []; for (let T = 90; T <= 360; T += 10) { stress.push([X(T), Y(at(T, s.j))]); use.push([X(T), Y(at(T, 1))]); }
      ln(g, stress, P.p, 1.4, [5, 4]); ln(g, use, P.n, 2.2);
      disc(g, X(s.T), Y(100), 5.5, P.p); disc(g, X(105), Y(tu), 5.5, P.n);
      arw(g, X(s.T) + 8, Y(100) - 4, X(105) - 9, Y(tu) + 6, P.ink, 1.4);
      tx(g, L('시험', 'Test'), X(s.T), Y(100) + 18, { c: P.p, s: 11.5, w: 800, a: 'center' }); tx(g, L('사용', 'Use'), X(105) - 8, Y(tu) - 8, { c: P.n, s: 11.5, w: 800, a: 'right' });
      [300, 200, 105].forEach((T) => tx(g, T + '°C', X(T), y1 + 13, { c: P.sub, s: 10.5, a: 'center' })); tx(g, L('온도 (1/T 눈금)', 'Temperature (1/T scale)'), x1, y1 + 28, { c: P.sub, s: 11, a: 'right' }); tx(g, L('수명 (시간)', 'Life (h)'), 8, 16, { c: P.sub, s: 11, w: 800 });
    }
  };

  // ========== 전자 이동 3. 블레치 효과 ==========
  const JL = (s) => s.j * 1e6 * s.len * 1e-4;   // A/cm
  REG['em-blech'] = {
    title: () => L('짧은 선에서는 되미는 힘이 이긴다', 'In short lines the back-push wins'), h: () => 230, st: { len: 10, j: 1.5 },
    ctl: [{ k: 'len', n: () => L('배선 길이', 'Line length'), min: 5, max: 100, step: 5, f: (s) => s.len + ' μm' }, { k: 'j', n: () => L('전류 밀도', 'Current density'), min: 0.5, max: 3, step: 0.5, f: (s) => s.j.toFixed(1) + ' MA/cm²' }],
    auto(s, t) { s.len = Math.round(mix(5, 70, wave(t, 14)) / 5) * 5; s.j = 1.5; },
    read(s) { return [[L('전류 밀도 × 길이', 'Current density × length'), JL(s).toFixed(0) + ' A/cm'], [L('이 전류의 한계 길이 (모형)', 'Critical length here (model)'), (3000 / (s.j * 100)).toFixed(0) + ' μm'], [L('판정', 'Verdict'), JL(s) <= 3000 ? L('이동이 멈춤', 'Drift stops') : L('보이드가 자람', 'Void grows')]]; },
    say: (s) => (JL(s) <= 3000 ? L('양 끝의 응력 차가 전자 바람과 맞서 원자 이동이 멈춘다.', 'The stress difference between the ends balances the electron wind.') : L('선이 길면 응력 기울기가 완만해 전자 바람을 막지 못한다.', 'In a long line the stress gradient is too gentle to stop the wind.')),
    draw(g, W, H, s, t, P) {
      const len = mix(70, W - 60, clamp((s.len - 5) / 95, 0, 1)), x0 = (W - len) / 2, x1 = x0 + len, y0 = 84, y1 = 124, bad = JL(s) > 3000, back = clamp(3000 / JL(s), 0, 1);
      const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, P.n); gr.addColorStop(0.5, CU); gr.addColorStop(1, P.p); g.fillStyle = gr; g.fillRect(x0, y0, len, y1 - y0);
      rect(g, x0 - 10, y0 - 22, 10, y1 - y0 + 44, P.ac); rect(g, x1, y0 - 22, 10, y1 - y0 + 44, P.ac);
      if (bad) { const v = clamp(cyc(t, 5) * 1.3, 0, 1) * clamp((JL(s) - 3000) / 3000, 0.25, 1) * 30; rect(g, x0, y0, v, y1 - y0, P.bg); ln(g, [[x0 + v, y0], [x0 + v, y1]], P.p, 1.5); }
      arw(g, W / 2 - 40, 46, W / 2 + 40, 46, P.n, 3); tx(g, L('전자 바람', 'Electron wind'), W / 2, 30, { c: P.n, s: 11.5, w: 800, a: 'center' });
      arw(g, W / 2 + 40 * back, 156, W / 2 - 40 * back, 156, P.p, 3); tx(g, L('응력이 되미는 힘', 'Stress back-push'), W / 2, 176, { c: P.p, s: 11.5, w: 800, a: 'center' });
      tx(g, L('인장', 'Tension'), Math.min(x0, (x0 + x1) / 2 - 62), H - 22, { c: P.n, s: 11.5, w: 800 }); tx(g, L('압축', 'Compression'), Math.max(x1, (x0 + x1) / 2 + 86), H - 22, { c: P.p, s: 11.5, w: 800, a: 'right' });
      tx(g, L('보라: 원자를 막는 벽', 'Purple: blocking ends'), W / 2, H - 5, { c: P.ac, s: 11, w: 800, a: 'center' });
    }
  };
})();
