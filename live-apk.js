// 움직이는 그림: 어드밴스드 패키징 (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const box = (g, x, y, w, h, c, lw) => { g.strokeStyle = c; g.lineWidth = lw || 1.2; g.setLineDash([]); g.strokeRect(x, y, w, h); };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;
  const wave = (t, sec) => { const u = cyc(t, sec) * 2; return u < 1 ? u : 2 - u; };
  const snap = (v, step) => Math.round(v / step) * step;
  const pick = (t, sec, list) => list[Math.floor(cyc(t, sec * list.length) * list.length)];
  const pct = (v) => (v * 100).toFixed(v > 0.995 ? 1 : 0) + '%';
  const commas = (v) => Math.round(v).toLocaleString('en-US');

  // ========== 칩렛: 수율 (결함이 무작위라고 본 푸아송 모형) ==========
  const yld = (aMm2, d0) => Math.exp(-d0 * aMm2 / 100);
  const chipCost = (s) => { const n = +s.n, a = s.A / n * (n > 1 ? 1.1 : 1); return { a, y: yld(a, s.d), si: n * a / yld(a, s.d) }; };
  REG['chip-yield'] = {
    title: () => L('큰 칩 하나와 작은 칩 여러 개', 'One big die or several small ones'), h: () => 260, st: { A: 600, d: 0.1, n: '4' },
    ctl: [{ k: 'n', seg: [['1', () => L('단일 칩', '1 die')], ['2', () => L('2개', '2')], ['4', () => L('4개', '4')], ['8', () => L('8개', '8')]] }, { k: 'A', n: () => L('필요한 전체 면적', 'Total area needed'), min: 100, max: 800, step: 50, f: (s) => s.A + ' mm²' }, { k: 'd', n: () => L('결함 밀도', 'Defect density'), min: 0.05, max: 0.4, step: 0.05, f: (s) => s.d.toFixed(2) + ' /cm²' }],
    auto(s, t) { s.A = 600; s.d = 0.1; s.n = pick(t, 3.5, ['1', '2', '4', '8']); },
    read(s) { const c = chipCost(s), one = chipCost({ A: s.A, d: s.d, n: 1 }); return [[L('다이 하나 면적', 'Area per die'), Math.round(c.a) + ' mm²'], [L('다이 하나 수율', 'Yield per die'), pct(c.y)], [L('제품당 실리콘', 'Silicon/product'), Math.round(c.si) + ' mm²'], [L('단일 칩 대비', 'vs one die'), Math.round(c.si / one.si * 100) + '%']]; },
    say: (s) => (+s.n === 1 ? L('결함 하나만 있어도 큰 칩 전체를 버린다.', 'A single defect scraps the whole large die.') : L('불량 조각만 버리므로 버리는 실리콘이 줄어든다. 연결 회로 10%를 더한 값이다.', 'Only bad pieces are thrown away. Includes 10% extra for links.')),
    draw(g, W, H, s, t, P) {
      const c = chipCost(s), N = +s.n, side = Math.min(H - 40, W * 0.46), cols = N === 1 ? 1 : N === 8 ? 4 : 2, rows = N / cols, gap = N > 1 ? 6 : 0;
      const sq = side * Math.sqrt(s.A / 800), x0 = 10 + (side - sq) / 2, y0 = 14 + (side - sq) / 2, cw = (sq - gap * (cols - 1)) / cols, ch = (sq - gap * (rows - 1)) / rows;
      const hit = new Set();
      const dots = []; for (let i = 0; i < Math.max(1, Math.round(s.d * s.A / 100)); i++) { const u = hsh(i + 3), v = hsh(i * 7 + 11); dots.push([x0 + u * sq, y0 + v * sq]); const cx = Math.min(cols - 1, Math.floor(u * cols)), cy = Math.min(rows - 1, Math.floor(v * rows)); hit.add(cy * cols + cx); }
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const bad = hit.has(r * cols + q), x = x0 + q * (cw + gap), y = y0 + r * (ch + gap); rect(g, x, y, cw, ch, bad ? P.p : P.ac, bad ? 0.28 : 0.22); box(g, x, y, cw, ch, bad ? P.p : P.ac, 1.6); }
      dots.forEach(([x, y]) => { disc(g, x, y, 3.5, P.p); });
      tx(g, L('빨간 점: 결함(예)', 'Red dots: defects (example)'), 10 + side / 2, H - 8, { c: P.sub, s: 11, a: 'center' });
      const gx = side + 44, gw = W - gx - 10; tx(g, L('양품 제품 하나에 드는 실리콘', 'Silicon per good product'), gx, 24, { c: P.ink, s: 11.5, w: 800 });
      const vals = [1, 2, 4, 8].map((n) => chipCost({ A: s.A, d: s.d, n }).si), mx = Math.max(...vals);
      [1, 2, 4, 8].forEach((n, i) => { const y = 40 + i * 46, on = n === N; tx(g, n === 1 ? L('단일 칩', '1 die') : L(n + '개', n + ' dies'), gx, y + 11, { c: on ? P.ac : P.sub, s: 11, w: 800 }); rect(g, gx, y + 17, gw * vals[i] / mx, 14, on ? P.ac : P.line, on ? 0.9 : 0.7); tx(g, Math.round(vals[i]) + ' mm²', gx + gw, y + 11, { c: on ? P.ink : P.sub, s: 11, w: 800, a: 'right' }); });
    }
  };

  // ========== 칩렛: UCIe 대역폭 ==========
  const RATES = [4, 8, 12, 16, 24, 32, 48, 64];
  const ucie = (s) => ({ lanes: s.p === 'std' ? 16 : 64, r: RATES[s.r], bw: (s.p === 'std' ? 16 : 64) * RATES[s.r] / 8 * s.m });
  REG['chip-link'] = {
    title: () => L('선의 수 × 선 하나의 속도', 'Lanes × speed per lane'), h: () => 230, st: { p: 'adv', r: 5, m: 1 },
    ctl: [{ k: 'p', seg: [['std', () => L('표준 패키지', 'Standard')], ['adv', () => L('고급 패키지', 'Advanced')]] }, { k: 'r', n: () => L('선 하나의 속도', 'Speed per lane'), min: 0, max: 7, step: 1, f: (s) => RATES[s.r] + ' GT/s' }, { k: 'm', n: () => L('모듈 수', 'Modules'), min: 1, max: 4, step: 1, f: (s) => String(s.m) }],
    auto(s, t) { s.p = cyc(t, 14) < 0.5 ? 'std' : 'adv'; s.r = Math.floor(cyc(t, 7) * 8); s.m = 1; },
    read(s) { const u = ucie(s); return [[L('모듈당 데이터 선', 'Lanes per module'), u.lanes + ''], [L('한 방향 대역폭', 'Bandwidth, one way'), commas(u.bw) + ' GB/s']]; },
    say: (s) => (s.p === 'std' ? L('유기 기판은 범프 간격이 넓어 선이 적다. 대신 값이 싸다.', 'Organic substrate: wider bump pitch, fewer lanes, lower cost.') : L('인터포저나 브리지는 간격이 좁아 같은 자리에 선을 네 배 놓는다.', 'Interposer or bridge: fine pitch fits four times the lanes.')),
    draw(g, W, H, s, t, P) {
      const u = ucie(s), dw = Math.min(W * 0.2, 110), x0 = 10, x1 = W - 10 - dw, top = 22, hh = H - 50;
      [[x0, L('칩렛 A', 'Die A')], [x1, L('칩렛 B', 'Die B')]].forEach(([x, n]) => { rect(g, x, top, dw, hh, P.soft); box(g, x, top, dw, hh, P.ac, 1.8); tx(g, n, x + dw / 2, top + hh / 2 + 4, { c: P.ink, s: 12, w: 800, a: 'center' }); });
      const n = s.p === 'std' ? 8 : 32, total = s.m * n;
      for (let i = 0; i < total; i++) { const y = top + 6 + (hh - 12) * (i + 0.5) / total; ln(g, [[x0 + dw, y], [x1, y]], P.line, 1); const ph = (t * (0.25 + s.r * 0.09) + hsh(i)) % 1; disc(g, mix(x0 + dw, x1, ph), y, total > 64 ? 1.3 : 2.2, P.e); }
      tx(g, L('선 하나가 그림에서 실제 2개', 'Each line drawn = 2 real lanes'), W / 2, H - 10, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 팬인과 팬아웃: 놓을 수 있는 볼의 수 ==========
  const balls = (s) => { const w = s.a + 2 * s.m, n = Math.floor(w / +s.p + 1e-9); return { w, n, tot: n * n }; };
  const dies300 = (side) => { const R = 147, d = side + 0.1; let c = 0; for (let x = -R; x < R; x += d) for (let y = -R; y < R; y += d) if ([[x, y], [x + side, y], [x, y + side], [x + side, y + side]].every(([u, v]) => u * u + v * v <= R * R)) c++; return c; };
  const DCACHE = {}; const dieN = (side) => { const k = side.toFixed(2); return DCACHE[k] || (DCACHE[k] = dies300(side)); };
  REG['fan-io'] = {
    title: () => L('바깥으로 넓히면 늘어나는 단자', 'Fanning out adds terminals'), h: () => 250, st: { a: 5, m: 1, p: '0.4' },
    ctl: [{ k: 'm', n: () => L('칩 바깥으로 넓힌 폭', 'Margin beyond the die'), min: 0, max: 3, step: 0.5, f: (s) => (s.m ? s.m.toFixed(1) + ' mm' : L('0 (팬인)', '0 (fan-in)')) }, { k: 'a', n: () => L('칩 한 변', 'Die side'), min: 3, max: 8, step: 0.5, f: (s) => s.a.toFixed(1) + ' mm' }, { k: 'p', seg: [['0.35', () => '0.35 mm'], ['0.4', () => '0.40 mm'], ['0.5', () => '0.50 mm']] }],
    auto(s, t) { s.a = 5; s.p = '0.4'; s.m = snap(wave(t, 12) * 3, 0.5); },
    read(s) { const b = balls(s); return [[L('패키지 한 변', 'Package side'), b.w.toFixed(1) + ' mm'], [L('솔더 볼 수', 'Solder balls'), commas(b.tot)], [L('300 mm 한 장', 'Per 300 mm'), commas(dieN(b.w)) + L('개', '')]]; },
    say: (s) => (s.m ? L('볼은 늘지만 패키지가 커져 한 장에서 나오는 수가 줄어든다.', 'More balls, but a larger package means fewer per wafer.') : L('팬인은 칩 면적 안에만 볼을 놓는다.', 'Fan-in keeps every ball inside the die area.')),
    draw(g, W, H, s, t, P) {
      const b = balls(s), S = H - 44, k = S / 14, cx = W / 2, cy = 12 + S / 2, w = b.w * k, a = s.a * k, pk = +s.p * k, off = (b.n - 1) * pk / 2;
      rect(g, cx - w / 2, cy - w / 2, w, w, P.line, 0.75); box(g, cx - w / 2, cy - w / 2, w, w, P.sub, 1.4); rect(g, cx - a / 2, cy - a / 2, a, a, P.ac, 0.2); box(g, cx - a / 2, cy - a / 2, a, a, P.ac, 2);
      for (let i = 0; i < b.n; i++) for (let j = 0; j < b.n; j++) { const x = cx - off + i * pk, y = cy - off + j * pk, inside = Math.abs(x - cx) <= a / 2 && Math.abs(y - cy) <= a / 2; disc(g, x, y, Math.max(1.4, pk * 0.28), inside ? P.ac : P.e); }
      tx(g, L('파랑: 칩 아래   주황: 몰딩 수지 아래', 'Blue: under die   Amber: under mold'), W / 2, H - 10, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 칩 밀림과 배선 위치 보정 ==========
  REG['fan-shift'] = {
    title: () => L('밀린 칩과 재배선의 만남', 'A shifted die meets the RDL'), h: () => 230, st: { d: 8, c: 'no' },
    ctl: [{ k: 'c', seg: [['no', () => L('보정 없음', 'No correction')], ['yes', () => L('칩마다 재서 보정', 'Measure and correct')]] }, { k: 'd', n: () => L('칩이 밀린 거리', 'Die shift'), min: 0, max: 30, step: 1, f: (s) => s.d + ' µm' }],
    auto(s, t) { s.c = cyc(t, 16) < 0.5 ? 'no' : 'yes'; s.d = Math.round(wave(t, 8) * 30); },
    read(s) { const e = s.c === 'yes' ? s.d * 0.1 : s.d, ov = clamp((25 - e) / 10, 0, 1); return [[L('남은 어긋남', 'Leftover offset'), (Math.round(e * 10) / 10) + ' µm'], [L('비아와 패드', 'Via on pad'), ov >= 1 ? L('온전히 닿음', 'Fully on') : ov > 0 ? L('일부만 닿음', 'Partial') : L('끊어짐', 'Open')]]; },
    say: (s) => (s.c === 'yes' ? L('칩의 실제 위치를 재고 노광 패턴을 옮기면 어긋남이 거의 사라진다.', 'Shifting the exposure to the measured die removes most of the offset.') : s.d >= 25 ? L('비아가 패드를 벗어나 회로가 끊어진다.', 'The via misses the pad and the circuit is open.') : L('설계 위치에 그대로 찍으면 밀린 만큼 어긋난다.', 'Printing at the design position leaves the full offset.')),
    draw(g, W, H, s, t, P) {
      const k = Math.min(3, (W - 40) / 120), cx = W / 2, e = s.c === 'yes' ? s.d * 0.1 : s.d, shift = s.d * k, y = 108;
      g.setLineDash([5, 4]); g.strokeStyle = P.sub; g.lineWidth = 1.2; g.strokeRect(cx - 20 * k, y - 20 * k, 40 * k, 40 * k); g.setLineDash([]);
      tx(g, L('점선: 설계한 패드 자리', 'Dashed: designed pad'), cx - 20 * k, y - 20 * k - 8, { c: P.sub, s: 11 });
      const px = cx + shift; rect(g, px - 20 * k, y - 20 * k, 40 * k, 40 * k, P.ac, 0.28); box(g, px - 20 * k, y - 20 * k, 40 * k, 40 * k, P.ac, 2);
      const vx = s.c === 'yes' ? cx + shift - e * k : cx, ok = e < 25;
      disc(g, vx, y, 5 * k, ok ? P.ok : P.p, 0.9);
      ln(g, [[vx, y], [vx, H - 44]], ok ? P.ok : P.p, 3 * k);
      tx(g, L('패드 40 µm', 'Pad 40 µm'), px + 20 * k - 5, y - 20 * k + 15, { c: P.ac, s: 11, w: 800, a: 'right' });
      tx(g, L('재배선 비아 10 µm (예)', 'RDL via 10 µm (example)'), vx, H - 26, { c: P.ink, s: 11, a: 'center' });
    }
  };

  // ========== HBM: 적층 수율 ==========
  const stackY = (s) => { const y = s.y / 100; return { raw: Math.pow(y, +s.n), fix: Math.pow(1 - (1 - y) * (1 - (s.r === 'yes' ? 0.7 : 0)), +s.n) }; };
  REG['hbm-yield'] = {
    title: () => L('한 단의 수율이 단수만큼 곱해진다', 'Yield multiplies layer by layer'), h: () => 240, st: { n: '12', y: 98, r: 'no' },
    ctl: [{ k: 'n', seg: [['4', () => L('4단', '4-high')], ['8', () => L('8단', '8-high')], ['12', () => L('12단', '12-high')], ['16', () => L('16단', '16-high')]] }, { k: 'y', n: () => L('한 단을 성공할 확률', 'Success per layer'), min: 95, max: 99.5, step: 0.5, f: (s) => s.y.toFixed(1) + '%' }, { k: 'r', seg: [['no', () => L('리페어 없음', 'No repair')], ['yes', () => L('여분으로 리페어', 'With spares')]] }],
    auto(s, t) { s.y = 98; s.n = pick(t, 3, ['4', '8', '12', '16']); s.r = cyc(t, 24) < 0.5 ? 'no' : 'yes'; },
    read(s) { const v = stackY(s); return [[L('스택 수율', 'Stack yield'), pct(s.r === 'yes' ? v.fix : v.raw)], [L('버리는 스택', 'Stacks scrapped'), L('100개 중 ', '') + Math.round(100 * (1 - (s.r === 'yes' ? v.fix : v.raw))) + L('개', ' of 100')]]; },
    say: (s) => (s.r === 'yes' ? L('불량의 70%를 여분 경로로 살린다고 가정한 값이다.', 'Assumes spare paths recover 70% of failures.') : L('단이 늘수록 같은 수율이라도 스택 전체의 성공률이 떨어진다.', 'With more layers the same per-layer yield gives fewer good stacks.')),
    draw(g, W, H, s, t, P) {
      const sw = Math.min(W * 0.36, 180), x = 12, lh = (H - 40) / 17, v = stackY(s), y = s.r === 'yes' ? v.fix : v.raw;
      for (let i = 0; i < +s.n; i++) { const yy = H - 30 - lh * (i + 2), show = cyc(t, 3) * (+s.n + 3) > i; rect(g, x, yy + 1, sw, lh - 2, P.ac, show ? 0.55 : 0.2); }
      rect(g, x, H - 30 - lh, sw, lh - 1, P.e, 0.8); tx(g, L('베이스 다이', 'Base die'), x + sw / 2, H - 10, { c: P.sub, s: 11, a: 'center' });
      const gx = x + sw + 30, cell = Math.min((W - gx - 10) / 10, (H - 40) / 10), good = Math.round(y * 100);
      for (let i = 0; i < 100; i++) rect(g, gx + (i % 10) * cell, 14 + Math.floor(i / 10) * cell, cell - 2, cell - 2, i < good ? P.ok : P.p, i < good ? 0.75 : 0.65);
      tx(g, L('스택 100개 중 양품', 'Good stacks out of 100'), gx + cell * 5, 14 + cell * 10 + 16, { c: P.ink, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== HBM: 쌓은 다이의 온도 (1차원 열 저항 모형) ==========
  /* 방열판은 맨 위. 층 사이를 지나는 열은 아래에서 생긴 열의 합. DRAM 한 장 1 W */
  const temps = (s) => { const r = s.b === 'hyb' ? 0.03 : 0.08, n = s.n + 1, out = []; let T = 55 + (s.P + s.n) * 0.3;
    for (let i = n - 1; i >= 0; i--) { out[i] = T; if (i > 0) T += r * (s.P + i - 1); }
    return out; };
  REG['hbm-heat'] = {
    title: () => L('아래에서 난 열이 위로 빠져나가는 길', 'Heat climbing out of the stack'), h: () => 250, st: { n: 12, P: 20, b: 'bump' },
    ctl: [{ k: 'b', seg: [['bump', () => L('마이크로 범프', 'Microbumps')], ['hyb', () => L('하이브리드 본딩', 'Hybrid bond')]] }, { k: 'n', n: () => L('DRAM 단수', 'DRAM layers'), min: 4, max: 16, step: 4, f: (s) => s.n + L('단', '') }, { k: 'P', n: () => L('베이스 다이 발열', 'Base die power'), min: 5, max: 30, step: 5, f: (s) => s.P + ' W' }],
    auto(s, t) { s.P = 20; s.n = pick(t, 3.5, [4, 8, 12, 16]); s.b = cyc(t, 28) < 0.5 ? 'bump' : 'hyb'; },
    read(s) { const v = temps(s); return [[L('맨 아래 온도', 'Bottom temp'), Math.round(v[0]) + ' °C'], [L('맨 위 온도', 'Top temp'), Math.round(v[v.length - 1]) + ' °C'], [L('위아래 차이', 'Difference'), Math.round(v[0] - v[v.length - 1]) + ' °C']]; },
    say: (s) => (s.b === 'hyb' ? L('다이 사이가 얇아지면 같은 열도 적은 온도 차로 빠진다.', 'Thinner gaps pass the same heat with a smaller temperature step.') : L('방열판에서 먼 아래쪽이 가장 뜨겁다. 층이 늘수록 더 올라간다.', 'The bottom, farthest from the sink, runs hottest.')),
    draw(g, W, H, s, t, P) {
      const v = temps(s), n = v.length, x = 14, sw = Math.min(W * 0.44, 220), lh = (H - 58) / 17, base = H - 20;
      rect(g, x, base - lh * (n + 1) - 8, sw, 7, P.sub, 0.8); tx(g, L('방열판', 'Heat sink'), x + sw + 8, base - lh * (n + 1) - 1, { c: P.sub, s: 11 });
      v.forEach((T, i) => { const y = base - lh * (i + 1), k = clamp((T - 55) / 70, 0, 1); rect(g, x, y + 1, sw, lh - 2, P.ac, 0.25); rect(g, x, y + 1, sw, lh - 2, P.p, k); });
      for (let i = 0; i < 5; i++) { const ph = (t * 0.45 + i / 5) % 1; disc(g, x + sw * (0.15 + 0.17 * i), base - ph * lh * n, 2.4, P.e, 1 - ph * 0.5); }
      const gx = x + sw + 62, gw = W - gx - 14, X = (T) => gx + clamp((T - 55) / 70, 0, 1) * gw;
      ln(g, [[gx, 20], [gx, base]], P.line, 1); ln(g, v.map((T, i) => [X(T), base - lh * (i + 0.5)]), P.p, 2.4); v.forEach((T, i) => disc(g, X(T), base - lh * (i + 0.5), 2.4, P.p));
      tx(g, '55 °C', gx, H - 4, { c: P.sub, s: 10.5 }); tx(g, '125 °C', gx + gw, H - 4, { c: P.sub, s: 10.5, a: 'right' }); tx(g, L('층별 온도(모형)', 'Per layer (model)'), gx + gw, 14, { c: P.p, s: 11, w: 800, a: 'right' });
    }
  };

  // ========== 하이브리드 본딩: 간격과 접속 수 ==========
  const PIT = [55, 40, 25, 10, 6, 3, 1];
  REG['hyb-pitch'] = {
    title: () => L('간격을 절반으로 줄이면 접속은 네 배', 'Half the pitch, four times the links'), h: () => 230, st: { i: 1 },
    ctl: [{ k: 'i', n: () => L('접속 간격', 'Connection pitch'), min: 0, max: 6, step: 1, f: (s) => PIT[s.i] + ' µm' }],
    auto(s, t) { s.i = Math.floor(wave(t, 14) * 6.99); },
    read(s) { const p = PIT[s.i]; return [[L('1 mm² 안의 접속', 'Links per mm²'), commas(1e6 / (p * p))], [L('접합 방식', 'Joint type'), p >= 25 ? L('마이크로 범프', 'Microbump') : p >= 10 ? L('미세 범프 한계', 'Bump limit') : L('하이브리드', 'Hybrid')]]; },
    say: (s) => (PIT[s.i] >= 25 ? L('땜납 공을 쓰는 범위이다.', 'Solder balls still work here.') : PIT[s.i] >= 10 ? L('간격이 좁아지면 녹은 땜납끼리 붙기 쉬워진다.', 'At tight pitch molten solder tends to bridge.') : L('범프를 없애고 구리 패드를 직접 붙이는 영역이다.', 'Bumps disappear and copper pads bond directly.')),
    draw(g, W, H, s, t, P) {
      const p = PIT[s.i], S = H - 46, x = (W - S) / 2, y = 12, view = 100, k = S / view, n = Math.floor(view / p);
      rect(g, x, y, S, S, P.soft); box(g, x, y, S, S, P.sub, 1.2);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) disc(g, x + (i + 0.5) * p * k + (S - n * p * k) / 2, y + (j + 0.5) * p * k + (S - n * p * k) / 2, Math.max(0.7, p * k * 0.27), p >= 25 ? P.sub : p >= 10 ? P.e : P.ac);
      tx(g, L('한 변 100 µm', '100 µm square'), W / 2, H - 12, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 하이브리드 본딩: 패인 구리가 부풀어 맞닿는 온도 (모형) ==========
  const grow = (T) => 2 * (17 - 0.6) * 1e-6 * 1000 * (T - 25); /* 1 µm 높이 구리, 주변에 갇힌 효과 2배. nm */
  REG['hyb-anneal'] = {
    title: () => L('살짝 패인 구리가 열에 부풀어 만난다', 'Recessed copper swells to meet'), h: () => 240, st: { T: 25, d: 4 },
    ctl: [{ k: 'T', n: () => L('가열 온도', 'Anneal temperature'), min: 25, max: 400, step: 25, f: (s) => s.T + ' °C' }, { k: 'd', n: () => L('패드 하나의 패임', 'Dishing per pad'), min: 1, max: 12, step: 1, f: (s) => s.d + ' nm' }],
    auto(s, t) { s.d = 4; s.T = snap(mix(25, 400, ease(wave(t, 10) * 1.15)), 25); },
    read(s) { const gap = Math.max(0, 2 * s.d - 2 * grow(s.T)); return [[L('패드 하나가 자란 높이', 'Growth per pad'), grow(s.T).toFixed(1) + ' nm'], [L('남은 틈', 'Remaining gap'), gap.toFixed(1) + ' nm'], [L('구리 연결', 'Copper joint'), gap > 0 ? L('떨어져 있음', 'Apart') : L('맞닿음', 'Touching')]]; },
    say: (s) => (s.T <= 25 ? L('상온에서는 산화막끼리만 붙고 구리 사이에는 틈이 있다.', 'At room temperature only the oxide bonds; copper is apart.') : 2 * grow(s.T) >= 2 * s.d ? L('구리가 틈을 메우고 눌리며 원자가 서로 섞인다.', 'Copper closes the gap, presses together and interdiffuses.') : L('아직 틈이 남는다. 온도를 올리거나 패임을 줄여야 한다.', 'A gap remains: raise temperature or reduce dishing.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, mid = H / 2 - 6, pw = Math.min(W * 0.3, 190), ox = Math.min(W * 0.46, 330), sc = 2.6, hd = s.d * sc, gr = Math.min(grow(s.T), s.d) * sc, over = Math.max(0, grow(s.T) - s.d);
      const face = hd - gr;
      rect(g, cx - ox, mid - 70, ox * 2, 140, P.n, 0.22); rect(g, cx - pw / 2, mid - 70, pw, 140, P.e, 0.9); rect(g, cx - pw / 2, mid - face, pw, face * 2, P.bg);
      ln(g, [[cx - ox, mid], [cx - pw / 2, mid]], P.ink, 1.4); ln(g, [[cx + pw / 2, mid], [cx + ox, mid]], P.ink, 1.4);
      if (over > 0) ln(g, [[cx - pw / 2, mid], [cx + pw / 2, mid]], P.p, 2);
      tx(g, L('산화막', 'Oxide'), cx - ox + 8, mid - 30, { c: P.ink, s: 11.5, w: 800 }); tx(g, L('구리', 'Cu'), cx, mid - 40, { c: P.bg, s: 13, w: 800, a: 'center' }); tx(g, L('구리', 'Cu'), cx, mid + 48, { c: P.bg, s: 13, w: 800, a: 'center' });
      tx(g, L('세로 방향을 크게 과장한 그림', 'Vertical direction greatly exaggerated'), cx, H - 8, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 2.5D: 배선 폭과 간격이 정하는 신호선 수 ==========
  const LS = { org: 10, rdl: 2, si: 0.5 };
  const wires = (s) => Math.floor(s.w * 1000 / (2 * LS[s.m])) * s.k;
  REG['ip-wires'] = {
    title: () => L('같은 폭에 몇 가닥을 놓을 수 있나', 'How many wires fit in the same width'), h: () => 220, st: { m: 'org', w: 6, k: 1 },
    ctl: [{ k: 'm', seg: [['org', () => L('유기 기판 10 µm', 'Org. 10 µm')], ['rdl', () => L('RDL 2 µm', 'RDL 2 µm')], ['si', () => L('실리콘 0.5 µm', 'Si 0.5 µm')]], wrap: 1 }, { k: 'w', n: () => L('칩이 마주 보는 폭', 'Facing edge width'), min: 2, max: 10, step: 1, f: (s) => s.w + ' mm' }, { k: 'k', n: () => L('신호 배선층 수', 'Signal layers'), min: 1, max: 4, step: 1, f: (s) => s.k + '' }],
    auto(s, t) { s.w = 6; s.k = 1; s.m = pick(t, 3.5, ['org', 'rdl', 'si']); },
    read(s) { const n = wires(s); return [[L('놓을 수 있는 선', 'Wires that fit'), commas(n)], [L('HBM 데이터 선 1,024개', 'HBM 1,024 data wires'), n >= 1024 ? L('들어감', 'Fit') : L('모자람', 'Too few')]]; },
    say: (s) => (s.m === 'org' ? L('기판의 굵은 배선으로는 HBM 하나의 신호도 받기 어렵다.', 'Coarse substrate wiring can barely take even one HBM.') : s.m === 'rdl' ? L('유기 인터포저는 중간 정도의 밀도를 싼 값에 낸다.', 'An organic RDL interposer gives medium density at lower cost.') : L('반도체 공정으로 만든 배선은 한 층으로도 여유가 있다.', 'Wiring made with chip processes has room to spare on one layer.')),
    draw(g, W, H, s, t, P) {
      const dw = Math.min(W * 0.2, 110), x0 = 10, x1 = W - 10 - dw, top = 20, hh = H - 46;
      [[x0, L('연산 칩', 'Logic')], [x1, 'HBM']].forEach(([x, n]) => { rect(g, x, top, dw, hh, P.soft); box(g, x, top, dw, hh, P.ac, 1.8); tx(g, n, x + dw / 2, top + hh / 2 + 4, { c: P.ink, s: 12, w: 800, a: 'center' }); });
      const shown = clamp(Math.round(wires(s) / 100), 2, 70);
      for (let i = 0; i < shown; i++) { const y = top + 4 + (hh - 8) * (i + 0.5) / shown; ln(g, [[x0 + dw, y], [x1, y]], P.ac, s.m === 'org' ? 2.4 : s.m === 'rdl' ? 1.4 : 0.9); disc(g, mix(x0 + dw, x1, (t * 0.4 + hsh(i)) % 1), y, 2, P.e); }
      tx(g, L('선 하나가 그림에서 실제 약 100개', 'Each line drawn ≈ 100 real wires'), W / 2, H - 8, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 2.5D: 인터포저 크기와 웨이퍼 한 장의 수 ==========
  const RET = 858;
  const ipN = (k) => { const a = RET * k, w = k <= 1 ? 26 : 26 * Math.ceil(k / 2), h = a / w, R = 147; const out = []; const cols = Math.floor(300 / w), rows = Math.floor(300 / h);
    let best = []; for (const ox of [0, w / 2]) for (const oy of [0, h / 2]) { const list = []; for (let i = -cols; i <= cols; i++) for (let j = -rows; j <= rows; j++) { const x = i * w + ox, y = j * h + oy; if ([[x, y], [x + w, y], [x, y + h], [x + w, y + h]].every(([u, v]) => u * u + v * v <= R * R)) list.push([x, y]); } if (list.length > best.length) best = list; }
    out.push(...best); return { a, w, h, list: out }; };
  const IPC = {}; const ipc = (k) => IPC[k] || (IPC[k] = ipN(k));
  REG['ip-size'] = {
    title: () => L('인터포저가 커지면 한 장에서 덜 나온다', 'Bigger interposers, fewer per wafer'), h: () => 250, st: { k: 2 },
    ctl: [{ k: 'k', n: () => L('한 번 노광 면적의 배수', 'Multiple of one exposure field'), min: 1, max: 5, step: 1, f: (s) => s.k + '×' }],
    auto(s, t) { s.k = pick(t, 2.8, [1, 2, 3, 4, 5]); },
    read(s) { const v = ipc(s.k); return [[L('인터포저 면적', 'Interposer area'), commas(v.a) + ' mm²'], [L('300 mm 한 장', 'Per 300 mm wafer'), v.list.length + L('개', '')], [L('나눠 찍기', 'Stitching'), s.k > 1 ? L('필요', 'Needed') : L('불필요', 'Not needed')]]; },
    say: (s) => (s.k === 1 ? L('노광 한 번에 찍히는 크기이다.', 'This fits in a single exposure.') : L('경계를 이어 찍어야 하고, 둥근 가장자리에서 버리는 면적이 커진다.', 'Fields must be stitched, and more area is lost at the round edge.')),
    draw(g, W, H, s, t, P) {
      const v = ipc(s.k), S = Math.min(H - 20, W - 20), cx = W / 2, cy = H / 2, k = S / 300;
      g.beginPath(); g.arc(cx, cy, 150 * k, 0, TAU); g.fillStyle = P.soft; g.fill(); g.strokeStyle = P.sub; g.lineWidth = 1.4; g.stroke();
      const lit = Math.floor(cyc(t, 2.8) * (v.list.length + 4));
      v.list.forEach(([x, y], i) => { const px = cx + x * k, py = cy + y * k, w = v.w * k, h = v.h * k; rect(g, px + 1, py + 1, w - 2, h - 2, P.ac, i <= lit ? 0.35 : 0.18); box(g, px + 1, py + 1, w - 2, h - 2, P.ac, 1.4);
        if (s.k > 1) { const nf = Math.ceil(s.k / 2); for (let f = 1; f < nf; f++) ln(g, [[px + w * f / nf, py + 2], [px + w * f / nf, py + h - 2]], P.sub, 1, [3, 3]); ln(g, [[px + 2, py + h / 2], [px + w - 2, py + h / 2]], P.sub, 1, [3, 3]); } });
    }
  };

  // ========== TSV: 바닥부터 채우는 도금 ==========
  REG['tsv-fill'] = {
    title: () => L('입구가 먼저 막히면 속이 빈다', 'Close the mouth first and a void stays'), h: () => 250, st: { m: 'add', t: 0 },
    ctl: [{ k: 'm', seg: [['plain', () => L('첨가제 없음', 'No additives')], ['add', () => L('첨가제 있음', 'With additives')]] }, { k: 't', n: () => L('도금 진행', 'Plating progress'), min: 0, max: 100, step: 5, f: (s) => s.t + '%' }],
    auto(s, t) { s.m = cyc(t, 16) < 0.5 ? 'plain' : 'add'; s.t = snap(Math.min(1, cyc(t, 8) * 1.25) * 100, 5); },
    read(s) { return [[L('바닥 성장', 'Bottom growth'), s.m === 'add' ? L('빠름', 'Fast') : L('느림', 'Slow')], [L('결과', 'Result'), s.t < 100 ? L('채우는 중', 'Filling') : s.m === 'add' ? L('빈틈 없음', 'Void-free') : L('보이드', 'Void')]]; },
    say: (s) => (s.m === 'add' ? L('입구의 성장은 막고 바닥의 성장을 도와 아래에서부터 차오른다.', 'The mouth is held back and the bottom helped, so it fills upward.') : L('구리 이온이 입구에 몰려 먼저 두꺼워지고 안쪽에 빈 공간이 갇힌다.', 'Ions crowd the mouth, which thickens first and traps a void.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, hw = Math.min(40, W * 0.1), top = 46, dep = H - 78, u = s.t / 100, bot = top + dep;
      rect(g, cx - hw - 90, top, 90, dep + 14, P.line, 0.9); rect(g, cx + hw, top, 90, dep + 14, P.line, 0.9); rect(g, cx - hw, bot, hw * 2, 14, P.line, 0.9);
      g.fillStyle = P.e;
      if (s.m === 'add') { const h = dep * u; rect(g, cx - hw, bot - h, hw * 2, h, P.e, 0.9); rect(g, cx - hw, top, 4, dep, P.e, 0.5); rect(g, cx + hw - 4, top, 4, dep, P.e, 0.5); }
      else { const N = 30; for (let i = 0; i < N; i++) { const f = (i + 0.5) / N, w = Math.min(hw, 4 + hw * u * (1.45 - f * 0.95)); const y = top + dep * i / N; rect(g, cx - hw, y, w, dep / N + 0.6, P.e, 0.9); rect(g, cx + hw - w, y, w, dep / N + 0.6, P.e, 0.9); } rect(g, cx - hw, bot - (4 + hw * u * 0.5), hw * 2, 4 + hw * u * 0.5, P.e, 0.9); }
      if (u > 0) rect(g, cx - hw - 90, top - 6 * u, 90, 6 * u, P.e, 0.9), rect(g, cx + hw, top - 6 * u, 90, 6 * u, P.e, 0.9);
      if (s.t < 100) for (let i = 0; i < 8; i++) { const ph = (t * 0.7 + i / 8) % 1; disc(g, cx + (hsh(i) - 0.5) * hw * (s.m === 'add' ? 0.9 : 2.6 - ph * 2), mix(8, s.m === 'add' ? bot - dep * u : top + 10, ph), 2.6, P.e, 0.9); }
      tx(g, L('실리콘', 'Si'), cx - hw - 45, top + dep / 2, { c: P.ink, s: 11.5, w: 800, a: 'center' }); tx(g, L('구리', 'Cu'), cx + hw + 96, top + 2, { c: P.e, s: 11.5, w: 800 });
      tx(g, L('점: 구리 이온', 'Dots: copper ions'), cx, H - 6, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== TSV: 지름과 깊이가 정하는 저항·정전 용량 ==========
  const tsv = (s) => { const r = s.D / 2 * 1e-6, l = s.L * 1e-6, tox = 0.2e-6; return { R: 1.9e-8 * l / (Math.PI * r * r) * 1000, C: TAU * 3.9 * 8.854e-12 * l / Math.log((r + tox) / r) * 1e15, ar: s.L / s.D }; };
  REG['tsv-size'] = {
    title: () => L('굵기와 깊이의 절충', 'Trading width against depth'), h: () => 240, st: { D: 5, L: 50 },
    ctl: [{ k: 'D', n: () => L('지름', 'Diameter'), min: 2, max: 20, step: 1, f: (s) => s.D + ' µm' }, { k: 'L', n: () => L('깊이', 'Depth'), min: 30, max: 100, step: 10, f: (s) => s.L + ' µm' }],
    auto(s, t) { s.L = 50; s.D = Math.round(mix(2, 20, wave(t, 14))); },
    read(s) { const v = tsv(s); return [[L('저항', 'Resistance'), v.R.toFixed(v.R < 10 ? 1 : 0) + ' mΩ'], [L('정전 용량', 'Capacitance'), Math.round(v.C) + ' fF'], [L('깊이 ÷ 지름', 'Aspect ratio'), (Math.round(v.ar * 10) / 10) + '']]; },
    say: (s) => { const a = s.L / s.D; return a > 12 ? L('깊이가 지름의 열 배를 넘으면 식각과 도금이 어려워진다.', 'Beyond a ratio of about ten, etching and filling get hard.') : s.D >= 12 ? L('저항은 작지만 자리를 많이 차지하고 정전 용량이 크다.', 'Low resistance, but it takes space and adds capacitance.') : L('가늘면 많이 놓을 수 있지만 저항이 커진다.', 'Thin vias pack densely but resist more.'); },
    draw(g, W, H, s, t, P) {
      const cx = W / 2, k = (H - 70) / 100, d = s.L * k, w = s.D * k, top = 30;
      rect(g, 30, top, W - 60, d, P.line, 0.7); const n = Math.max(1, Math.floor((W - 100) / Math.max(w * 2.4, 22)));
      for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * Math.max(w * 2.4, 22); rect(g, x - w / 2 - 2, top, w + 4, d, P.ac, 0.8); rect(g, x - w / 2, top, w, d, P.e, 0.95); disc(g, x, top + d * ((t * 0.6 + hsh(i)) % 1), Math.min(3, w / 2), P.ink); }
      tx(g, L('같은 폭의 실리콘에 놓은 TSV', 'TSVs across the same silicon width'), cx, 18, { c: P.ink, s: 11.5, w: 800, a: 'center' }); tx(g, L('파랑 테두리: 절연막(0.2 µm 가정)', 'Blue edge: liner (0.2 µm assumed)'), cx, H - 10, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== TSV: 응력이 닿는 거리와 금지 영역 (모형) ==========
  const S0 = 150; /* 구멍 벽에서의 응력 MPa */
  const dmu = (D, r) => 0.07 * S0 * Math.pow(D / 2 / r, 2); /* % */
  const koz = (D, th) => D / 2 * Math.sqrt(0.07 * S0 / th);
  REG['tsv-koz'] = {
    title: () => L('TSV에서 멀어질수록 줄어드는 영향', 'The effect fades with distance'), h: () => 240, st: { D: 5, th: 2 },
    ctl: [{ k: 'D', n: () => L('TSV 지름', 'TSV diameter'), min: 2, max: 10, step: 1, f: (s) => s.D + ' µm' }, { k: 'th', n: () => L('허용하는 이동도 변화', 'Allowed mobility shift'), min: 1, max: 5, step: 1, f: (s) => s.th + '%' }],
    auto(s, t) { s.th = 2; s.D = Math.round(mix(2, 10, wave(t, 10))); },
    read(s) { const r = koz(s.D, s.th); return [[L('금지 영역 반지름', 'Keep-out radius'), r.toFixed(1) + ' µm'], [L('금지 영역 면적', 'Keep-out area'), commas(Math.PI * r * r) + ' µm²']]; },
    say: () => L('지름을 두 배로 하면 금지 영역의 면적은 네 배가 된다.', 'Doubling the diameter quadruples the keep-out area.'),
    draw(g, W, H, s, t, P) {
      const S = H - 30, cx = S / 2 + 8, cy = S / 2 + 12, k = S / 2 / 36, r = koz(s.D, s.th) * k;
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = cx + i * S / 9.4, y = cy + j * S / 9.4, out = Math.hypot(x - cx, y - cy) > r; rect(g, x - 5, y - 5, 10, 10, out ? P.ok : P.p, out ? 0.6 : 0.15); }
      g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.globalAlpha = 0.14; g.fillStyle = P.p; g.fill(); g.globalAlpha = 1; g.setLineDash([5, 4]); g.strokeStyle = P.p; g.lineWidth = 1.6; g.stroke(); g.setLineDash([]);
      disc(g, cx, cy, s.D / 2 * k, P.e);
      const x0 = cx + S / 2 + 30, x1 = W - 12, y0 = 24, y1 = H - 30, X = (v) => x0 + v / 36 * (x1 - x0), Y = (v) => y1 - clamp(v / 10.5, 0, 1) * (y1 - y0);
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1); const pts = []; for (let v = s.D / 2; v <= 36; v += 0.5) pts.push([X(v), Y(dmu(s.D, v))]); ln(g, pts, P.p, 2.4);
      ln(g, [[x0, Y(s.th)], [x1, Y(s.th)]], P.sub, 1, [4, 4]); ln(g, [[X(koz(s.D, s.th)), y0], [X(koz(s.D, s.th)), y1]], P.p, 1, [3, 3]);
      tx(g, L('변화(모형)', 'Shift (model)'), x0 + 4, 16, { c: P.p, s: 11, w: 800 }); tx(g, L('중심에서 36 µm', '36 µm from center'), x1, H - 12, { c: P.sub, s: 10.5, a: 'right' }); tx(g, s.th + '%', x1, Y(s.th) - 4, { c: P.sub, s: 10.5, a: 'right' });
    }
  };
})();
