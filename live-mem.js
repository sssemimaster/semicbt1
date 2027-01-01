// 움직이는 그림: DRAM · 리프레시 · SRAM · NAND 플래시 · 3D NAND (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, elec, flash, sci, TAU } = LIVE.kit, REG = LIVE.REG;
  const dot = (g, P, x, y, c, r) => { g.beginPath(); g.arc(x, y, r || 6, 0, TAU); g.fillStyle = c || P.ac; g.fill(); g.lineWidth = 2.2; g.strokeStyle = P.bg; g.stroke(); };
  const box = (g, x, y, w, h, c, al, r) => { rr(g, x, y, w, h, r == null ? 6 : r); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const edge = (g, x, y, w, h, c, lw, r) => { rr(g, x, y, w, h, r == null ? 6 : r); g.strokeStyle = c; g.lineWidth = lw || 1.5; g.stroke(); };
  const cyc = (K, t, sec) => { const q = (t / sec) % (K.length - 1), i = Math.floor(q); return mix(K[i], K[i + 1], ease((q - i) * 1.15)); };
  const pick = (K, t, sec) => K[Math.floor(t / sec) % K.length];
  const flow = (g, P, pts, t, n, c, speed) => {
    const seg = []; let all = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); all += d; }
    for (let k = 0; k < n; k++) {
      let d = ((t * (speed || 0.35) + k / n) % 1) * all, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const u = seg[i] ? d / seg[i] : 0; g.beginPath(); g.arc(mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u), 3.4, 0, TAU); g.fillStyle = c; g.fill();
    }
  };
  const won = (n) => Math.round(n).toLocaleString('en-US');

  // ========== DRAM 1. 셀 배열 ==========
  const AR = { idle: 0, act: 1, col: 2, pre: 3 };
  REG['dram-array'] = {
    title: () => L('행을 열고 열을 고른다', 'Open a row, then pick a column'), h: (w) => (w < 520 ? 300 : 322), st: { p: 'idle', r: 2, c: 3 },
    ctl: [{ k: 'p', seg: [['idle', () => L('대기', 'Idle')], ['act', () => L('행 열기', 'Open row')], ['col', () => L('열 선택', 'Pick column')], ['pre', () => L('닫기', 'Close')]] }, { k: 'r', n: () => L('행', 'Row'), min: 0, max: 4, step: 1, f: (s) => s.r.toFixed(0) }, { k: 'c', n: () => L('열', 'Column'), min: 0, max: 5, step: 1, f: (s) => s.c.toFixed(0) }],
    auto(s, t) { const q = t % 10; s.p = q < 2 ? 'idle' : q < 4.5 ? 'act' : q < 8 ? 'col' : 'pre'; s.r = (Math.floor(t / 10) * 2 + 2) % 5; s.c = q < 6 ? 3 : 1; },
    read(s) { const a = AR[s.p]; return [[L('명령', 'Command'), ['–', 'ACT', 'RD', 'PRE'][a]], [L('열려 있는 행', 'Open row'), a === 1 || a === 2 ? String(s.r) : L('없음', 'None')], [L('센스 앰프에 담긴 비트', 'Bits held in sense amps'), a === 1 || a === 2 ? '6' : '0'], [L('밖으로 나가는 비트', 'Bit sent out'), a === 2 ? String(hsh(s.r * 11 + s.c) > 0.5 ? 1 : 0) : '–']]; },
    say: (s) => [L('모든 워드라인이 꺼져 있고, 비트라인은 전원 전압의 절반으로 맞춰져 있다.', 'All wordlines are off and the bitlines rest at half the supply voltage.'), L('워드라인 하나가 켜지면 그 행의 모든 셀이 비트라인에 연결되고, 센스 앰프가 행 전체를 읽어 붙잡는다.', 'One wordline turns on, every cell in that row connects to its bitline, and the sense amplifiers capture the whole row.'), L('열 주소로 센스 앰프 하나를 골라 값을 내보낸다. 같은 행의 다른 열은 곧바로 이어서 읽을 수 있다.', 'The column address picks one sense amplifier. Other columns of the same row can follow at once.'), L('워드라인을 내려 값을 셀에 가두고, 다음 행을 위해 비트라인을 다시 절반으로 맞춘다.', 'The wordline drops, the values stay in the cells, and the bitlines return to half voltage for the next row.')][AR[s.p]],
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 44 : 110, x1 = W - (nr ? 12 : 90), y0 = 34, dy = nr ? 34 : 38, dx = (x1 - x0) / 6, a = AR[s.p], on = a === 1 || a === 2, ya = y0 + 5 * dy + 8;
      for (let c = 0; c < 6; c++) { const x = x0 + dx * (c + 0.5); ln(g, [[x - 13, 16], [x - 13, ya]], on ? P.ac : P.line, on ? 2 : 1.4); tx(g, `BL${c}`, x - 13, 12, { c: P.sub, s: 10.5, a: 'center' }); }
      for (let r = 0; r < 5; r++) {
        const y = y0 + dy * r + 14, sel = on && r === s.r; ln(g, [[x0 - 6, y - 12], [x1, y - 12]], sel ? P.e : P.line, sel ? 3 : 1.4); tx(g, `WL${r}`, x0 - 10, y - 8, { c: sel ? P.e : P.sub, s: 11.5, w: sel ? 800 : 600, a: 'right' });
        for (let c = 0; c < 6; c++) {
          const x = x0 + dx * (c + 0.5), v = hsh(r * 11 + c) > 0.5; ln(g, [[x, y - 12], [x, y - 7]], sel ? P.e : P.line, 1.4); box(g, x - 7, y - 7, 14, 8, sel ? P.e : P.line, 1, 2); ln(g, [[x - 13, y - 3], [x - 7, y - 3]], sel ? P.ac : P.line, sel ? 2 : 1.2);
          ln(g, [[x + 7, y - 3], [x + 13, y - 3], [x + 13, y + 3]], P.sub, 1.2); box(g, x + 5, y + 3, 16, 12, v ? P.n : P.soft, v ? 0.75 : 1, 3); edge(g, x + 5, y + 3, 16, 12, P.sub, 1, 3);
          if (sel) flow(g, P, [[x + 13, y + 3], [x + 13, y - 3], [x - 13, y - 3], [x - 13, y + 22]], t, 1, v ? P.n : P.sub, 0.8);
        }
      }
      for (let c = 0; c < 6; c++) {
        const x = x0 + dx * (c + 0.5) - 13, v = hsh(s.r * 11 + c) > 0.5, pickc = a === 2 && c === s.c;
        box(g, x - 14, ya, 28, 24, on ? (v ? P.n : P.soft) : P.soft, on && v ? 0.75 : 1); edge(g, x - 14, ya, 28, 24, pickc ? P.e : P.sub, pickc ? 2.6 : 1); tx(g, on ? (v ? '1' : '0') : '', x, ya + 16, { c: v ? P.bg : P.ink, s: 13, w: 800, a: 'center' });
        if (pickc) { arw(g, x, ya + 26, x, ya + 52, P.e, 2); tx(g, L('출력', 'Output'), x, ya + 68, { c: P.e, s: 12.5, w: 800, a: 'center' }); }
      }
      tx(g, nr ? 'SA' : L('센스 앰프', 'Sense amps'), nr ? 6 : 14, ya + 16, { c: P.sub, s: 12 });
    }
  };

  // ========== DRAM 2. 읽기 파형 ==========
  const VDD = 1.1, dvOf = (cs, cb) => VDD / 2 * cs / (cs + cb);
  function wave(s, k) {
    const one = s.v === '1', d = dvOf(s.cs, s.cb) * (one ? 1 : -1), full = one ? VDD : 0, h = VDD / 2;
    const share = ease((k - 0.22) / 0.22), amp = ease((k - 0.52) / 0.26);
    return { bl: mix(h + d * share, full, amp), cell: mix(mix(full, h + d, share), full, amp), wl: clamp((k - 0.18) / 0.05, 0, 1) - clamp((k - 0.9) / 0.05, 0, 1) };
  }
  const phase = (k) => (k < 0.18 ? 0 : k < 0.48 ? 1 : k < 0.72 ? 2 : k < 0.9 ? 3 : 4);
  REG['dram-read'] = {
    title: () => L('읽는 동안의 비트라인 전압', 'Bitline voltage during a read'), h: (w) => (w < 520 ? 268 : 306), st: { v: '1', cs: 10, cb: 40, k: 0 },
    ctl: [{ k: 'v', seg: [['1', () => L('저장값 1', 'Stored 1')], ['0', () => L('저장값 0', 'Stored 0')]] }, { k: 'k', n: () => L('시간', 'Time'), min: 0, max: 1, step: 0.005, f: (s) => [L('프리차지', 'Precharge'), L('전하 공유', 'Charge sharing'), L('증폭', 'Sensing'), L('복원', 'Restore'), L('닫힘', 'Closed')][phase(s.k)] }, { k: 'cs', n: () => L('셀 용량 C_S', 'Cell capacitance C_S'), min: 4, max: 25, step: 0.5, f: (s) => s.cs.toFixed(1) + ' fF' }, { k: 'cb', n: () => L('비트라인 용량 C_BL', 'Bitline capacitance C_BL'), min: 20, max: 150, step: 1, f: (s) => s.cb.toFixed(0) + ' fF' }],
    auto(s, t) { const q = t % 7; s.k = clamp(q / 6, 0, 1); s.v = Math.floor(t / 7) % 2 ? '0' : '1'; },
    read(s) { const w = wave(s, s.k); return [[L('신호 ΔV', 'Signal ΔV'), (dvOf(s.cs, s.cb) * 1000).toFixed(0) + ' mV'], [L('비트라인', 'Bitline'), w.bl.toFixed(3) + ' V'], [L('셀 전압', 'Cell voltage'), w.cell.toFixed(3) + ' V']]; },
    say: (s) => (dvOf(s.cs, s.cb) < 0.05 ? L('비트라인이 셀보다 훨씬 커서 신호가 아주 작다. 센스 앰프가 잘못 읽기 쉬운 조건이다.', 'The bitline dwarfs the cell, so the signal is tiny and easy for the sense amplifier to misread.') : [L('비트라인을 전원 전압의 절반(0.55 V)에 맞춰 두고 기다린다.', 'The bitline waits at half the supply, 0.55 V.'), L('워드라인이 켜지면 셀과 비트라인이 전하를 나눠 갖는다. 셀의 전압은 원래 값을 잃는다.', 'The wordline turns on and cell and bitline share charge. The cell loses its original voltage.'), L('센스 앰프가 작은 차이를 전원 전압이나 0 V까지 키운다.', 'The sense amplifier stretches the small difference to the supply or to 0 V.'), L('키워진 전압이 셀로 되돌아가 값이 다시 채워진다.', 'The amplified voltage flows back and refills the cell.'), L('워드라인이 꺼지고 셀은 다시 갇힌다.', 'The wordline drops and the cell is isolated again.')][phase(s.k)]),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 40 : 62, x1 = W - (nr ? 10 : 24), y0 = 24, y1 = H - 52, X = (k) => mix(x0, x1, k), Y = (v) => mix(y1, y0, v / VDD);
      [[0, L('프리차지', 'Precharge')], [0.18, L('전하 공유', 'Sharing')], [0.48, L('증폭', 'Sensing')], [0.72, L('복원', 'Restore')]].forEach(([k, n], i) => { if (i % 2 === 0) box(g, X(k), y0 - 8, X([0.18, 0.48, 0.72, 0.9][i]) - X(k), y1 - y0 + 8, P.soft, 1, 0); tx(g, n, (X(k) + X([0.18, 0.48, 0.72, 0.9][i])) / 2, y1 + 18, { c: phase(s.k) === i ? P.ac : P.sub, s: nr ? 10.5 : 12, w: phase(s.k) === i ? 800 : 600, a: 'center' }); });
      ln(g, [[x0, y0 - 8], [x0, y1], [x1, y1]], P.line, 1.4); [0, VDD / 2, VDD].forEach((v) => { tx(g, v.toFixed(2), x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 0.8, [3, 4]); }); tx(g, 'V', x0 + 6, 12, { c: P.sub, s: 11.5 });
      const path = (key, to) => { const p = []; for (let k = 0; k <= to + 1e-9; k += 0.005) p.push([X(k), Y(wave(s, k)[key])]); return p; };
      ['bl', 'cell'].forEach((key) => ln(g, path(key, 1), P.line, 1.4, key === 'cell' ? [5, 4] : []));
      if (s.k > 0) { ln(g, path('cell', s.k), P.e, 2, [5, 4]); ln(g, path('bl', s.k), P.ac, 2.8); }
      const w = wave(s, s.k); dot(g, P, X(s.k), Y(w.cell), P.e, 5); dot(g, P, X(s.k), Y(w.bl), P.ac, 6);
      const d = dvOf(s.cs, s.cb) * (s.v === '1' ? 1 : -1), xm = X(0.5); ln(g, [[xm - 14, Y(VDD / 2 + d)], [xm + 14, Y(VDD / 2 + d)]], P.p, 1.4); arw(g, xm, Y(VDD / 2), xm, Y(VDD / 2 + d), P.p, 1.8); tx(g, 'ΔV', xm - 7, (Y(VDD / 2) + Y(VDD / 2 + d)) / 2 + 4, { c: P.p, s: 12.5, w: 800, a: 'right' });
      tx(g, L('— 비트라인', '— Bitline'), x0, H - 12, { c: P.ac, s: 12, w: 800 }); tx(g, L('- - 셀', '- - Cell'), x0 + (nr ? 90 : 110), H - 12, { c: P.e, s: 12, w: 800 });
    }
  };

  // ========== DRAM 3. 커패시터의 치수 ==========
  const EOX = 3.453e-13, capF = (s) => EOX / (s.e * 1e-7) * (s.m === 'cyl' ? 1.7 : 1) * Math.PI * s.d * s.h * 1e-14 * 1e15;
  REG['dram-cap'] = {
    title: () => L('좁은 자리에서 용량 만들기', 'Making capacitance on a small footprint'), h: (w) => (w < 520 ? 270 : 300), st: { m: 'cyl', h: 1000, d: 30, e: 0.5 },
    ctl: [{ k: 'm', seg: [['pil', () => L('기둥형 (바깥면)', 'Pillar (one face)')], ['cyl', () => L('원통형 (안팎)', 'Cylinder (two faces)')]] }, { k: 'h', n: () => L('높이', 'Height'), min: 300, max: 2000, step: 20, f: (s) => s.h.toFixed(0) + ' nm' }, { k: 'd', n: () => L('지름', 'Diameter'), min: 20, max: 60, step: 1, f: (s) => s.d.toFixed(0) + ' nm' }, { k: 'e', n: () => L('유전막 두께 (EOT)', 'Dielectric (EOT)'), min: 0.35, max: 1.2, step: 0.01, f: (s) => s.e.toFixed(2) + ' nm' }],
    auto(s, t) { const q = t % 18; s.m = q < 12 ? 'cyl' : 'pil'; s.h = q < 6 ? cyc([1000, 1800, 600, 1000], q, 2) : 1000; s.d = q >= 6 && q < 12 ? cyc([30, 55, 22, 30], q - 6, 2) : 30; s.e = q >= 12 ? cyc([0.5, 1, 0.38, 0.5], q - 12, 2) : 0.5; },
    read(s) { const c = capF(s); return [[L('셀 용량', 'Capacitance'), c.toFixed(1) + ' fF'], [L('종횡비 (높이/지름)', 'Aspect ratio'), (s.h / s.d).toFixed(0)], [L('읽기 신호 ΔV', 'Read signal ΔV'), (dvOf(c, 40) * 1000).toFixed(0) + ' mV']]; },
    say: (s) => (s.h / s.d > 40 ? L('폭에 비해 너무 높다. 기둥이 휘거나 붙기 쉽고, 구멍을 파고 막을 고르게 입히기도 어렵다.', 'Too tall for its width: pillars bend or touch, and etching and coating become difficult.') : capF(s) < 7 ? L('용량이 작아 읽기 신호가 줄어든다.', 'The capacitance is small, so the read signal shrinks.') : L('바닥 면적은 그대로 두고 옆면의 넓이로 용량을 만든다. 비트라인 용량 40 fF를 가정한 신호이다.', 'Capacitance comes from side area, not footprint. The signal assumes a 40 fF bitline.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, base = H - 38, hh = (H - 70) * s.h / 2000, dw = s.d * (nr ? 0.62 : 0.75), n = nr ? 5 : 8, x0 = nr ? 40 : 120, step = (W - x0 - (nr ? 12 : 100)) / n;
      box(g, x0 - 8, base, step * n + 16, 14, P.line, 1, 3); tx(g, L('셀 트랜지스터', 'Cell transistors'), x0 + step * n / 2, base + 30, { c: P.sub, s: 12, a: 'center' });
      for (let i = 0; i < n; i++) {
        const x = x0 + step * (i + 0.5), lean = s.h / s.d > 40 ? Math.sin(t * 1.4 + i * 2.6) * (s.h / s.d - 40) * 0.12 : 0, q = (dx, dy) => [x + dx + lean * dy, base - hh * dy];
        const shape = (w, top, c, al) => { g.beginPath(); const A = q(-w / 2, 0), B = q(-w / 2, top), C = q(w / 2, top), D = q(w / 2, 0); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.lineTo(D[0], D[1]); g.closePath(); g.globalAlpha = al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
        const ew = 2 + s.e * 4; shape(dw + ew * 2, 1 + ew / Math.max(1, hh), P.e, 0.45); shape(dw, 1, P.ac, 0.85); if (s.m === 'cyl') { shape(dw * 0.7, 0.99, P.e, 0.45); shape(Math.max(1, dw * 0.7 - ew * 2), 0.99, P.bg, 1); }
      }
      ln(g, [[x0 - 20, base], [x0 - 20, base - hh]], P.sub, 1.4); arw(g, x0 - 20, base - hh / 2, x0 - 20, base - hh, P.sub, 1.4); arw(g, x0 - 20, base - hh / 2, x0 - 20, base, P.sub, 1.4); tx(g, 'h', x0 - 26, base - hh / 2 + 4, { c: P.sub, s: 13, w: 800, a: 'right' });
      tx(g, L('보라: 전극 · 갈색: 유전막', 'Violet: electrode · amber: dielectric'), W - (nr ? 8 : 24), 16, { c: P.sub, s: 11.5, a: 'right' });
    }
  };

  // ========== DRAM 4. 로우 해머 ==========
  const HM = { a: 139000, b: 4800 }, hmState = (s) => { const n = 10 ** s.n, th = HM[s.g], since = s.m === 'mit' ? n % (th / 2) : n; return { n, th, q: clamp(1 - since / th * 0.5, 0, 1), flip: since >= th }; };
  REG['dram-hammer'] = {
    title: () => L('옆 행을 두드리면', 'Hammering the row next door'), h: (w) => (w < 520 ? 252 : 262), st: { g: 'a', m: 'off', n: 3 },
    ctl: [{ k: 'g', seg: [['a', () => L('2014년 한계', '2014 threshold')], ['b', () => L('2020년 한계', '2020 threshold')]] }, { k: 'm', seg: [['off', () => L('대책 없음', 'No defense')], ['mit', () => L('횟수 세어 갱신', 'Count and refresh')]] }, { k: 'n', n: () => L('갱신 전까지 여닫은 횟수', 'Activations before refresh'), min: 2, max: 5.4, step: 0.01, f: (s) => won(10 ** s.n) }],
    auto(s, t) { const q = t % 20; s.g = q < 10 ? 'a' : 'b'; s.m = q % 10 < 6 ? 'off' : 'mit'; s.n = q % 10 < 6 ? cyc([2, 5.4, 5.4], q % 10, 3) : 5.3; },
    read(s) { const r = hmState(s); return [[L('여닫은 횟수', 'Activations'), won(r.n)], [L('값이 뒤집히는 횟수', 'Flip threshold'), won(r.th)], [L('이웃 행', 'Neighbor rows'), r.flip ? L('값 뒤집힘', 'Bits flipped') : L('정상', 'Intact')]]; },
    say: (s) => { const r = hmState(s); return s.m === 'mit' ? L('행마다 여닫은 횟수를 세고, 한계에 닿기 전에 이웃 행을 먼저 갱신한다.', 'Activations are counted per row and neighbors are refreshed before the threshold is reached.') : r.flip ? L('이웃 행의 전하가 판정선 아래로 떨어져 값이 뒤집혔다. 그 행은 한 번도 열지 않았다.', 'Charge in the neighbor rows fell below the decision level and bits flipped, though those rows were never opened.') : L('가운데 행을 열고 닫을 때마다 이웃 셀의 전하가 조금씩 빠진다.', 'Each open and close of the middle row drains a little charge from its neighbors.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, r = hmState(s), x0 = nr ? L(62, 80) : 150, x1 = W - (nr ? 10 : 90), n = nr ? 8 : 14, dx = (x1 - x0) / n, hit = Math.floor(t * 7) % 2;
      for (let row = 0; row < 5; row++) {
        const y = 14 + row * 46, ag = row === 2, vic = row === 1 || row === 3, q = vic ? r.q : 0.98;
        ln(g, [[x0 - 4, y + 2], [x1, y + 2]], ag && hit ? P.e : P.line, ag && hit ? 4 : 1.6);
        tx(g, ag ? L('두드린 행', 'Aggressor') : vic ? L('이웃 행', 'Neighbor') : L('먼 행', 'Far row'), x0 - 10, y + 24, { c: ag ? P.e : vic && r.flip ? P.p : P.sub, s: 12, w: ag || vic ? 800 : 600, a: 'right' });
        for (let c = 0; c < n; c++) {
          const x = x0 + dx * c + 3, bad = vic && r.flip && hsh(row * 17 + c) > 0.55, v = bad ? 0.15 : q * (0.92 + hsh(row + c * 7) * 0.08);
          box(g, x, y + 8, dx - 6, 30, P.soft, 1, 4); box(g, x, y + 8 + 30 * (1 - v), dx - 6, 30 * v, bad ? P.p : P.n, ag ? 0.5 : 0.75, 4); if (bad) edge(g, x, y + 8, dx - 6, 30, P.p, 2, 4);
        }
        ln(g, [[x0, y + 23], [x1, y + 23]], P.sub, 0.8, [2, 4]);
      }
    }
  };

  // ========== 리프레시 1. 새는 전하와 다시 쓰기 ==========
  const retOf = (T) => 150 * 2 ** ((85 - T) / 10), ms = (v) => (v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + ' s' : v.toFixed(0) + ' ms');
  REG['ref-decay'] = {
    title: () => L('새기 전에 다시 쓴다', 'Rewrite before it leaks away'), h: (w) => (w < 520 ? 236 : 262), st: { T: 85, p: 6 },
    ctl: [{ k: 'p', n: () => L('갱신 주기', 'Refresh period'), min: 4, max: 9, step: 0.05, f: (s) => ms(2 ** s.p) }, { k: 'T', n: () => L('온도', 'Temperature'), min: 25, max: 105, step: 1, f: (s) => s.T.toFixed(0) + ' °C' }],
    auto(s, t) { const q = t % 16; s.p = q < 8 ? cyc([6, 8, 5, 6], q, 2.66) : 6; s.T = q >= 8 ? cyc([85, 105, 45, 85], q - 8, 2.66) : 85; },
    read(s) { const r = retOf(s.T), p = 2 ** s.p; return [[L('이 셀의 유지 시간', 'Retention of this cell'), ms(r)], [L('갱신 주기', 'Refresh period'), ms(p)], [L('결과', 'Result'), p <= r ? L('값 유지', 'Data kept') : L('값 손실', 'Data lost')]]; },
    say: (s) => (2 ** s.p > retOf(s.T) ? L('다시 쓰기 전에 전압이 판정선 아래로 내려갔다. 다음 갱신은 1을 0으로 읽고, 그 0을 그대로 다시 써 넣는다.', 'The voltage fell below the decision level before the rewrite. The next refresh reads the 1 as 0 and writes that 0 back.') : s.T > 88 ? L('온도가 높으면 빨리 새서, 같은 주기라도 여유가 줄어든다.', 'Heat makes it leak faster, so the same period leaves less margin.') : L('판정선에 닿기 전에 읽어서 다시 써 넣으면 전압이 처음으로 돌아온다.', 'Reading and rewriting before it reaches the line restores the full voltage.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 40 : 60, x1 = W - (nr ? 10 : 24), y0 = 20, y1 = H - 34, span = 1024, r = retOf(s.T), p = 2 ** s.p, tau = r / Math.LN2, X = (v) => mix(x0, x1, v / span), Y = (v) => mix(y1, y0, v);
      ln(g, [[x0, y0 - 6], [x0, y1], [x1, y1]], P.line, 1.4); ln(g, [[x0, Y(0.5)], [x1, Y(0.5)]], P.p, 1.4, [5, 4]); tx(g, L('판정선', 'Decision level'), x1, Y(0.5) + 16, { c: P.p, s: 11.5, a: 'right' });
      [0, 256, 512, 768, 1024].forEach((v) => tx(g, v ? v + '' : '0', X(v), y1 + 16, { c: P.sub, s: 11, a: v === 1024 ? 'right' : 'center' })); tx(g, 'ms', x0 - 6, y1 + 16, { c: P.sub, s: 11, a: 'right' }); tx(g, L('셀 전압', 'Cell voltage'), x0 + 4, 12, { c: P.sub, s: 12 });
      const lost = p > r, now = (t * 140) % span; let pts = [];
      for (let v = 0; v <= span; v += 2) {
        const k = Math.floor(v / p), u = v - k * p, dead = lost && (k > 0 || u > r), val = lost && k > 0 ? 0.015 : Math.exp(-u / tau);
        pts.push([X(v), Y(val), dead]); if (Math.floor((v + 2) / p) > k) { if (v + 2 <= span) ln(g, [[X((k + 1) * p), Y(val)], [X((k + 1) * p), Y(lost ? 0.015 : 1)]], P.ok, 1.6, [3, 3]); }
      }
      ln(g, pts.filter((q) => !q[2]), P.ac, 2.4); if (lost) ln(g, pts.filter((q) => q[2]), P.p, 2.4);
      const i = Math.min(pts.length - 1, Math.floor(now / 2)); dot(g, P, pts[i][0], pts[i][1], pts[i][2] ? P.p : P.ac, 6);
    }
  };

  // ========== 리프레시 2. 행마다 다른 주기 ==========
  const ROWS = 4194304, B1 = 28, B2 = 978, REF = { all: 4 * ROWS, bin: 4 * B1 + 2 * B2 + (ROWS - B1 - B2) };
  REG['ref-bins'] = {
    title: () => L('약한 행만 자주 갱신하기', 'Refreshing only weak rows often'), h: (w) => (w < 520 ? 250 : 262), st: { m: 'all' },
    ctl: [{ k: 'm', seg: [['all', () => L('모든 행 64 ms', 'All rows every 64 ms')], ['bin', () => L('유지 시간별 (RAIDR)', 'By retention (RAIDR)')]] }],
    auto(s, t) { s.m = Math.floor(t / 8) % 2 ? 'bin' : 'all'; },
    read(s) { return [[L('256 ms 동안 갱신한 행', 'Row refreshes per 256 ms'), won(REF[s.m])], [L('모두 갱신 대비', 'Against refreshing all'), s.m === 'all' ? '100%' : (REF.bin / REF.all * 100).toFixed(0) + '%']]; },
    say: (s) => (s.m === 'all' ? L('가장 약한 셀에 맞춰 모든 행을 64 ms마다 갱신한다. 32 GB 시스템의 행은 약 420만 개이다.', 'Every row is refreshed every 64 ms to suit the weakest cell. A 32 GB system has about 4.2 million rows.') : L('64~128 ms 칸의 28행은 64 ms, 128~256 ms 칸의 978행은 128 ms, 나머지는 256 ms마다 갱신한다.', '28 rows in the 64–128 ms bin refresh every 64 ms, 978 rows in the 128–256 ms bin every 128 ms, and the rest every 256 ms.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 60, cols = nr ? 16 : 30, rows = 7, dx = (W - 2 * pad) / cols, dy = 24, slot = Math.floor(t * 1.6) % 4;
      for (let k = 0; k < 4; k++) { const x = pad + (W - 2 * pad) / 4 * k; box(g, x + 2, 8, (W - 2 * pad) / 4 - 4, 22, k === slot ? P.ac : P.soft); tx(g, `${k * 64}–${(k + 1) * 64} ms`, x + (W - 2 * pad) / 8, 23, { c: k === slot ? P.bg : P.sub, s: nr ? 10.5 : 12, w: 800, a: 'center' }); }
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const id = r * cols + c, weak = id === (nr ? 21 : 38), mid = !weak && (id % (nr ? 37 : 53) === 9), on = s.m === 'all' || weak || (mid && slot % 2 === 0) || slot === 0, x = pad + c * dx + 1, y = 40 + r * dy;
        const col = weak ? P.p : mid ? P.e : P.n; box(g, x, y, dx - 2, dy - 4, col, on ? (weak || mid ? 1 : 0.7) : weak || mid ? 0.45 : 0.12, 3);
      }
      const ly = 40 + rows * dy + 18; [[P.p, L('64 ms 필요', 'needs 64 ms')], [P.e, L('128 ms 필요', 'needs 128 ms')], [P.n, L('256 ms로 충분', '256 ms is enough')]].forEach(([c, n], i) => { const x = pad + i * (nr ? 110 : 170); box(g, x, ly - 10, 12, 12, c, 1, 3); tx(g, n, x + 17, ly, { c: P.sub, s: nr ? 11 : 12.5 }); });
      tx(g, L('약한 행의 수는 과장해 그렸다', 'Weak rows are exaggerated in number'), W - pad, H - 8, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 리프레시 3. 막히는 시간 ==========
  const RFC = { 8: 195, 16: 295, 32: 410 }, cost = (s) => ({ rfc: RFC[s.d], refi: s.T === 'h' ? 1950 : 3900 });
  REG['ref-cost'] = {
    title: () => L('갱신이 차지하는 시간', 'Time taken by refresh'), h: (w) => (w < 520 ? 190 : 200), st: { d: '16', T: 'n' },
    ctl: [{ k: 'd', seg: [['8', () => '8 Gb'], ['16', () => '16 Gb'], ['32', () => '32 Gb']] }, { k: 'T', seg: [['n', () => L('85 °C 이하', 'Up to 85 °C')], ['h', () => L('85~95 °C', '85–95 °C')]] }],
    auto(s, t) { s.d = pick(['8', '16', '32'], t, 3); s.T = Math.floor(t / 9) % 2 ? 'h' : 'n'; },
    read(s) { const c = cost(s); return [['tREFI', (c.refi / 1000).toFixed(2) + ' µs'], ['tRFC', c.rfc + ' ns'], [L('접근할 수 없는 시간', 'Time blocked'), (c.rfc / c.refi * 100).toFixed(1) + '%']]; },
    say: (s) => (s.T === 'h' ? L('고온에서는 갱신 명령이 두 배로 자주 와서 막히는 시간도 두 배가 된다.', 'At high temperature refresh commands come twice as often, doubling the blocked time.') : L('DDR5의 전체 뱅크 갱신은 평균 tREFI마다 한 번 들어가고, tRFC 동안 읽기와 쓰기를 막는다. 칩 용량이 클수록 tRFC가 길다.', 'A DDR5 all-bank refresh arrives on average every tREFI and blocks access for tRFC. Larger chips need a longer tRFC.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 40, span = 19500, c = cost(s), X = (v) => mix(pad, W - pad, v / span), y = 44, h = 62;
      box(g, pad, y, W - 2 * pad, h, P.n, 0.22, 8); for (let v = 0; v < span; v += c.refi) { box(g, X(v), y, Math.max(2, X(c.rfc) - pad), h, P.p, 1, 3); }
      const now = (t * 2600) % span, busy = now % c.refi < c.rfc; ln(g, [[X(now), y - 10], [X(now), y + h + 10]], P.ink, 2); tx(g, busy ? L('갱신 중', 'Refreshing') : L('읽기·쓰기 가능', 'Available'), clamp(X(now), pad + 50, W - pad - 50), y - 18, { c: busy ? P.p : P.n, s: 12.5, w: 800, a: 'center' });
      [0, 5000, 10000, 15000].forEach((v) => tx(g, v / 1000 + ' µs', X(v), y + h + 30, { c: P.sub, s: 11, a: v ? 'center' : 'left' }));
      box(g, pad, H - 22, 12, 12, P.p, 1, 3); tx(g, L('갱신', 'Refresh'), pad + 17, H - 12, { c: P.sub, s: 12 }); box(g, pad + 90, H - 22, 12, 12, P.n, 0.35, 3); tx(g, L('접근 가능', 'Access allowed'), pad + 107, H - 12, { c: P.sub, s: 12 });
    }
  };

  // ========== SRAM: 트랜지스터 모형 (EKV 꼴) ==========
  const VT = 0.35, N = 1.3, UT = 0.02585;
  const ids = (vg, vs, vd, vth) => { const vp = (vg - (vth == null ? VT : vth)) / N, f = (v) => Math.log1p(Math.exp((vp - v) / (2 * UT))) ** 2; return f(vs) - f(vd); };
  function out(vin, vdd, k, read) { let a = 0, b = vdd; for (let i = 0; i < 26; i++) { const m = (a + b) / 2, net = k.pd * ids(vin, 0, m) - k.pu * ids(vdd - vin, 0, vdd - m) - (read ? k.pg * ids(vdd, m, vdd) : 0); if (net > 0) b = m; else a = m; } return (a + b) / 2; }
  function curve(vdd, k, read) { const y = []; for (let i = 0; i <= 100; i++) y.push(out(vdd * i / 100, vdd, k, read)); return (x) => { const u = clamp(x / vdd, 0, 1) * 100, i = Math.min(99, Math.floor(u)); return mix(y[i], y[i + 1], u - i); }; }
  function snm(f, vdd) {
    let best = 0, at = null;
    for (let i = 1; i < 60; i++) {
      const c = vdd * i / 60; let a = 0, b = vdd; for (let j = 0; j < 22; j++) { const m = (a + b) / 2; if (f(m) - m > c) a = m; else b = m; }
      const xa = a; a = -c; b = vdd; for (let j = 0; j < 22; j++) { const m = (a + b) / 2; if (m - f(m + c) < 0) a = m; else b = m; }
      if (xa - a > best) { best = xa - a; at = [a, a + c]; }
    }
    return { v: best, at };
  }
  const memo = (key, fn) => { const C = memo.c || (memo.c = new Map()); if (!C.has(key)) { if (C.size > 120) C.clear(); C.set(key, fn()); } return C.get(key); };

  // ========== SRAM 1. 6T 셀의 동작 ==========
  REG['sram-cell'] = {
    title: () => L('6T 셀의 유지·읽기·쓰기', 'Hold, read and write in a 6T cell'), h: (w) => (w < 520 ? 262 : 282), st: { m: 'hold', q: '0' },
    ctl: [{ k: 'm', seg: [['hold', () => L('유지', 'Hold')], ['read', () => L('읽기', 'Read')], ['write', () => L('쓰기', 'Write')]] }, { k: 'q', seg: [['0', () => L('지금 Q = 0', 'Q is 0')], ['1', () => L('지금 Q = 1', 'Q is 1')]] }],
    auto(s, t) { const q = t % 16; s.m = q % 8 < 2.5 ? 'hold' : q % 8 < 5.2 ? 'read' : 'write'; s.q = q < 8 ? '0' : '1'; },
    read(s) { const q = +s.q, w = s.m === 'write'; return [[L('워드라인', 'Wordline'), s.m === 'hold' ? L('꺼짐', 'Off') : L('켜짐', 'On')], ['Q / QB', w ? `${q} → ${1 - q} / ${1 - q} → ${q}` : `${q} / ${1 - q}`], [L('비트라인 BL / BLB', 'Bitlines BL / BLB'), s.m === 'hold' ? L('채워 둠 / 채워 둠', 'High / High') : w ? (q ? '0 / 1' : '1 / 0') : q ? L('유지 / 하강', 'High / Falling') : L('하강 / 유지', 'Falling / High')]]; },
    say: (s) => (s.m === 'hold' ? L('두 인버터가 서로의 출력을 입력으로 받아 값을 붙잡는다. 패스게이트는 닫혀 있다.', 'Each inverter feeds the other and holds the value. The pass gates are closed.') : s.m === 'read' ? L('0인 쪽 비트라인의 전하가 패스게이트와 풀다운을 지나 접지로 빠진다. 이 전압 차이를 감지 증폭기가 읽는다.', 'Charge on the bitline of the 0 side drains through pass gate and pull-down. The sense amplifier reads that difference.') : L('비트라인을 반대 값으로 몰아 노드를 끌어내리면 되먹임이 뒤집혀 새 값이 자리 잡는다.', 'Driving the bitlines to the opposite value drags a node down, the feedback flips and the new value settles.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, cx = W / 2, bx = nr ? 22 : Math.max(60, cx - 250), q = +s.q, on = s.m !== 'hold', flip = s.m === 'write' && (t % 1.6) > 0.8, v = flip ? 1 - q : q, yn = 148, nx = nr ? 74 : 118, iw = nr ? 54 : 80;
      [[bx, 'BL'], [W - bx, 'BLB']].forEach(([x, n]) => { ln(g, [[x, 40], [x, H - 20]], P.ac, 2.4); tx(g, n, x, H - 5, { c: P.sub, s: 12, w: 800, a: 'center' }); });
      ln(g, [[6, 24], [W - 6, 24]], on ? P.e : P.line, on ? 3.4 : 1.6); tx(g, 'WL', 8, 16, { c: on ? P.e : P.sub, s: 12.5, w: 800 });
      [-1, 1].forEach((d) => {
        const x = cx + d * nx, val = d < 0 ? v : 1 - v, edgeX = d < 0 ? bx : W - bx, mx = (x + edgeX) / 2;
        ln(g, [[edgeX, yn], [x, yn]], on ? P.ink : P.line, on ? 2 : 1.4); ln(g, [[mx, 24], [mx, yn - 18]], on ? P.e : P.line, 1.4); box(g, mx - 16, yn - 18, 32, 14, on ? P.e : P.line, 1, 3); tx(g, 'PG', mx, yn + 20, { c: P.sub, s: 11.5, w: 800, a: 'center' });
        ln(g, [[x, 74], [x, 232]], P.line, 1.4); box(g, x - iw / 2, 76, iw, 34, val ? P.p : P.soft, val ? 0.9 : 1); tx(g, 'PU', x, 98, { c: val ? P.bg : P.sub, s: 12.5, w: 800, a: 'center' }); box(g, x - iw / 2, 188, iw, 34, val ? P.soft : P.n, val ? 1 : 0.9); tx(g, 'PD', x, 210, { c: val ? P.sub : P.bg, s: 12.5, w: 800, a: 'center' });
        const bar = cx + d * (nx - iw / 2 - 9), other = cx - d * (nx - iw / 2 - 9), gy = d < 0 ? 170 : 126;
        ln(g, [[bar, 93], [bar, 205]], P.sub, 1.4); ln(g, [[bar, 93], [x - d * iw / 2, 93]], P.sub, 1.4); ln(g, [[bar, 205], [x - d * iw / 2, 205]], P.sub, 1.4);
        ln(g, [[x, yn], [bar - d * 6, yn], [other, gy]], val ? P.p : P.n, 1.4, [5, 3]); g.beginPath(); g.arc(other, gy, 3, 0, TAU); g.fillStyle = val ? P.p : P.n; g.fill();
        tx(g, 'V_{DD}', x, 66, { c: P.p, s: 11.5, a: 'center' }); ln(g, [[x - 10, 232], [x + 10, 232]], P.sub, 2); ln(g, [[x - 5, 237], [x + 5, 237]], P.sub, 2);
        if (s.m === 'read' && !val) flow(g, P, [[edgeX, 70], [edgeX, yn], [x, yn], [x, 232]], t, 5, P.e, 0.45);
        if (s.m === 'write' && (d < 0 ? q : !q) && !flip) flow(g, P, [[x, yn], [edgeX, yn], [edgeX, H - 24]], t, 5, P.e, 0.6);
      });
      [-1, 1].forEach((d) => { const x = cx + d * nx, val = d < 0 ? v : 1 - v; dot(g, P, x, yn, val ? P.p : P.n, 11); tx(g, String(val), x, yn + 4, { c: P.bg, s: 12, w: 800, a: 'center' }); tx(g, d < 0 ? 'Q' : 'QB', x - d * 4, yn - 18, { c: P.ink, s: 12.5, w: 800, a: 'center', bg: P.bg }); });
    }
  };

  // ========== SRAM 2. 나비 곡선 ==========
  const kOf = (s) => ({ pd: s.b, pg: 1, pu: 1 / 1.8 });
  const bfly = (s) => memo(`b${s.m}${s.vdd.toFixed(2)}_${s.b.toFixed(2)}`, () => { const f = curve(s.vdd, kOf(s), s.m === 'read'); return { f, s: snm(f, s.vdd) }; });
  REG['sram-snm'] = {
    title: () => L('나비 곡선과 잡음 여유', 'Butterfly curve and noise margin'), h: (w) => (w < 520 ? 300 : 340), st: { m: 'hold', vdd: 0.8, b: 1.5 },
    ctl: [{ k: 'm', seg: [['hold', () => L('유지', 'Hold')], ['read', () => L('읽기', 'Read')]] }, { k: 'vdd', n: () => L('전원 전압', 'Supply voltage'), min: 0.4, max: 1.1, step: 0.02, f: (s) => s.vdd.toFixed(2) + ' V' }, { k: 'b', n: () => L('베타비 (풀다운/패스게이트)', 'Beta ratio (PD/PG)'), min: 0.8, max: 3, step: 0.05, f: (s) => s.b.toFixed(2) }],
    auto(s, t) { const q = t % 18; s.m = q < 4 ? 'hold' : 'read'; s.b = q >= 5 && q < 11 ? cyc([1.5, 3, 0.8, 1.5], q - 5, 2) : 1.5; s.vdd = q >= 11 ? cyc([0.8, 0.46, 1.08, 0.8], q - 11, 2.33) : 0.8; },
    read(s) { const r = bfly(s); return [['SNM', (r.s.v * 1000).toFixed(0) + ' mV'], [L('전원 전압 대비', 'Share of supply'), (r.s.v / s.vdd * 100).toFixed(0) + '%']]; },
    say: (s) => (s.m === 'hold' ? L('두 곡선이 만든 두 날개 속의 가장 큰 정사각형이 견딜 수 있는 잡음의 크기이다.', 'The largest square inside the two wings is the noise the cell can withstand.') : L('읽을 때는 패스게이트가 0 노드를 끌어올려 날개가 좁아진다. 베타비가 클수록 덜 좁아진다.', 'During a read the pass gate lifts the 0 node and narrows the wings. A larger beta ratio narrows them less.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, r = bfly(s), S = Math.min(H - 52, W - (nr ? 56 : 120)), x0 = (W - S) / 2 + (nr ? 12 : 0), y1 = H - 34, X = (v) => x0 + v / 1.1 * S, Y = (v) => y1 - v / 1.1 * S;
      ln(g, [[x0, y1 - S], [x0, y1], [x0 + S, y1]], P.line, 1.4); ln(g, [[X(0), Y(0)], [X(s.vdd), Y(s.vdd)]], P.line, 1, [3, 4]);
      [0, 0.5, 1].forEach((v) => { tx(g, String(v), X(v), y1 + 16, { c: P.sub, s: 11, a: 'center' }); tx(g, String(v), x0 - 6, Y(v) + 4, { c: P.sub, s: 11, a: 'right' }); }); tx(g, 'Q (V)', x0 + S, y1 + 29, { c: P.sub, s: 11.5, a: 'right' }); tx(g, 'QB (V)', x0 + 4, y1 - S + 4, { c: P.sub, s: 11.5 });
      const A = [], B = []; for (let i = 0; i <= 100; i++) { const x = s.vdd * i / 100, y = r.f(x); A.push([X(x), Y(y)]); B.push([X(y), Y(x)]); } ln(g, A, P.ac, 2.6); ln(g, B, P.p, 2.6);
      if (r.s.at && r.s.v > 0.004) { const [x, y] = r.s.at, w = r.s.v; [[x, y], [y, x]].forEach(([a, b]) => { box(g, X(a), Y(b + w), X(w) - x0, X(w) - x0, P.e, 0.25, 2); edge(g, X(a), Y(b + w), X(w) - x0, X(w) - x0, P.e, 1.8, 2); }); }
    }
  };

  // ========== SRAM 3. 읽기와 쓰기의 힘겨루기 ==========
  function fight(s) { return memo(`f${s.b.toFixed(2)}_${s.g.toFixed(2)}_${s.d.toFixed(0)}`, () => {
    const vdd = 0.8, x = s.d / 1000, pg = 1, pd = s.b, pu = 1 / s.g;
    const half = (ok) => { let a = 0, b = vdd; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (ok(m)) b = m; else a = m; } return a; };
    const vm = half((m) => pd * ids(m, 0, m, VT - x) - pu * ids(vdd - m, 0, vdd - m) > 0);   // 맞은편 인버터의 뒤집힘 기준
    const rd = half((m) => pd * ids(vdd, 0, m, VT + x) - pg * ids(vdd, m, vdd, VT - x) > 0);
    const wr = half((m) => pg * ids(vdd, 0, m, VT + x) - pu * ids(vdd, 0, vdd - m, VT - x) > 0);
    return { vm, rd, wr };
  }); }
  REG['sram-ratio'] = {
    title: () => L('읽기와 쓰기의 힘겨루기', 'Read against write'), h: (w) => (w < 520 ? 216 : 226), st: { b: 1.5, g: 1.8, d: 0 },
    ctl: [{ k: 'b', n: () => L('베타비 (풀다운/패스게이트)', 'Beta ratio (PD/PG)'), min: 0.4, max: 3, step: 0.05, f: (s) => s.b.toFixed(2) }, { k: 'g', n: () => L('감마비 (패스게이트/풀업)', 'Gamma ratio (PG/PU)'), min: 0.4, max: 3, step: 0.05, f: (s) => s.g.toFixed(2) }, { k: 'd', n: () => L('문턱 전압 편차 (불리한 쪽)', 'Threshold mismatch (worst case)'), min: 0, max: 200, step: 5, f: (s) => s.d.toFixed(0) + ' mV' }],
    auto(s, t) { const q = t % 22; s.b = q < 7 ? cyc([1.5, 0.6, 3, 1.5], q, 2.33) : q >= 14 ? 1 : 1.5; s.g = q >= 7 && q < 14 ? cyc([1.8, 0.4, 3, 1.8], q - 7, 2.33) : 1.8; s.d = q >= 14 ? Math.round(cyc([0, 200, 200, 0], q - 14, 2.66) / 5) * 5 : 0; },
    read(s) { const r = fight(s); return [[L('읽기', 'Read'), r.rd < r.vm ? L('값 유지', 'Value kept') : L('읽다가 뒤집힘', 'Flips on read')], [L('쓰기', 'Write'), r.wr < r.vm ? L('써짐', 'Writes') : L('안 써짐', 'Write fails')]]; },
    say: (s) => { const r = fight(s); return r.rd >= r.vm ? L('읽는 동안 0 노드가 뒤집힘 기준을 넘었다. 값을 읽었을 뿐인데 값이 바뀐다.', 'The 0 node crossed the trip point during a read. Merely reading changes the value.') : r.wr >= r.vm ? L('풀업이 너무 강해 패스게이트가 1 노드를 기준 아래로 끌어내리지 못한다.', 'The pull-up is too strong for the pass gate to drag the 1 node below the trip point.') : s.d > 50 ? L('트랜지스터마다 문턱 전압이 다르면 읽기와 쓰기의 여유가 함께 줄어든다.', 'When thresholds differ from transistor to transistor, both read and write margins shrink.') : L('읽을 때는 0 노드가 기준 아래에 머물고, 쓸 때는 1 노드가 기준 아래로 내려간다. 둘 다 성립해야 한다.', 'On a read the 0 node stays below the trip point, and on a write the 1 node falls below it. Both must hold.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, r = fight(s), pad = nr ? 12 : 40, w = W - 2 * pad, X = (v) => pad + v / 0.8 * w;
      [[54, L('읽을 때 0 노드의 전압 (낮아야 안전)', 'Voltage of the 0 node on read (low is safe)'), r.rd, r.rd < r.vm], [142, L('쓸 때 1 노드의 전압 (낮아야 써짐)', 'Voltage of the 1 node on write (low writes)'), r.wr, r.wr < r.vm]].forEach(([y, n, v, ok]) => {
        tx(g, n, pad, y - 12, { c: P.ink, s: 12.5, w: 800 }); box(g, pad, y, w, 30, P.soft); box(g, pad, y, X(r.vm) - pad, 30, P.ok, 0.16); box(g, pad, y, Math.max(4, X(v) - pad), 30, ok ? P.ok : P.p, 0.85);
        ln(g, [[X(r.vm), y - 5], [X(r.vm), y + 36]], P.ink, 2); tx(g, `${(v * 1000).toFixed(0)} mV`, Math.min(X(v) + 8, W - pad - 56), y + 49, { c: ok ? P.ok : P.p, s: 12, w: 800 });
      });
      tx(g, `${L('뒤집힘 기준', 'Trip point')} ${(r.vm * 1000).toFixed(0)} mV`, X(r.vm), H - 8, { c: P.sub, s: 11.5, a: 'center' });
    }
  };

  // ========== NAND 1. 스트링 ==========
  const held = (i) => hsh(i * 5 + 2) > 0.5;   // 선택하지 않은 셀의 저장 상태(전자가 갇힘)
  REG['nand-string'] = {
    title: () => L('직렬 스트링에서 셀 하나 다루기', 'Working on one cell in a series string'), h: (w) => (w < 520 ? 228 : 244), st: { m: 'read', s: 3, v: '1' },
    ctl: [{ k: 'm', seg: [['read', () => L('읽기', 'Read')], ['pgm', () => L('프로그램', 'Program')], ['ers', () => L('지우기', 'Erase')]] }, { k: 'v', seg: [['1', () => L('고른 셀 1 (지움)', 'Cell is 1 (erased)')], ['0', () => L('고른 셀 0 (씀)', 'Cell is 0 (written)')]] }, { k: 's', n: () => L('고른 셀', 'Selected cell'), min: 0, max: 7, step: 1, f: (s) => 'WL' + s.s.toFixed(0) }],
    auto(s, t) { const q = t % 16; s.m = q < 8 ? 'read' : q < 12 ? 'pgm' : 'ers'; s.v = q < 4 ? '1' : q < 8 ? '0' : '1'; s.s = q < 8 ? 3 : 5; },
    read(s) { return s.m === 'read' ? [[L('고른 워드라인', 'Selected wordline'), L('기준 전압', 'Reference')], [L('나머지 워드라인', 'Other wordlines'), L('패스 전압 약 6 V', 'Pass, about 6 V')], [L('스트링 전류', 'String current'), s.v === '1' ? L('흐름', 'Flows') : L('없음', 'None')], [L('읽은 값', 'Value read'), s.v]] : s.m === 'pgm' ? [[L('고른 워드라인', 'Selected wordline'), L('약 18 V', 'about 18 V')], [L('채널', 'Channel'), '0 V'], [L('바뀌는 범위', 'What changes'), L('셀 하나', 'One cell')]] : [[L('워드라인', 'Wordlines'), '0 V'], [L('기판(p웰)', 'Body (p-well)'), L('약 20 V', 'about 20 V')], [L('바뀌는 범위', 'What changes'), L('블록 전체', 'Whole block')]]; },
    say: (s) => (s.m === 'read' ? (s.v === '1' ? L('나머지 셀은 패스 전압으로 모두 켠다. 고른 셀의 문턱 전압이 기준보다 낮아 전류가 흐른다.', 'Pass voltage turns all other cells on. The selected cell’s threshold is below the reference, so current flows.') : L('고른 셀에 전자가 갇혀 문턱 전압이 기준보다 높다. 이 셀이 꺼져 스트링 전류가 끊긴다.', 'Trapped electrons raise the selected cell’s threshold above the reference. It stays off and cuts the string current.')) : s.m === 'pgm' ? L('높은 전압이 걸린 셀에서만 전자가 터널 산화막을 뚫고 저장층으로 들어간다.', 'Only in the cell with high voltage do electrons tunnel through the oxide into the storage layer.') : L('기판을 높은 전압으로 올리면 블록의 모든 셀에서 전자가 빠져나간다.', 'Raising the body to a high voltage pulls electrons out of every cell in the block.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 8 : 60, x1 = W - x0, n = 10, dx = (x1 - x0) / n, yc = 148, m = s.m, on = m === 'read' && s.v === '1';
      ln(g, [[x0, yc + 14], [x1, yc + 14]], on ? P.ac : P.line, 4); tx(g, L('비트라인', 'Bit line'), x0, yc + 40, { c: P.sub, s: 11.5 }); tx(g, L('소스 라인', 'Source line'), x1, yc + 40, { c: P.sub, s: 11.5, a: 'right' });
      for (let i = 0; i < n; i++) {
        const x = x0 + i * dx + 2, w = dx - 4, sel = i === 0 || i === 9, c = i - 1, me = !sel && c === s.s;
        if (sel) { box(g, x, yc - 28, w, 36, P.line, 1, 4); tx(g, i ? 'GSL' : 'SSL', x + w / 2, yc - 5, { c: P.ink, s: nr ? 9.5 : 11.5, w: 800, a: 'center' }); continue; }
        const full = m === 'ers' ? 1 - clamp((t % 4) / 2.5, 0, 1) : me ? (m === 'pgm' ? clamp((t % 4) / 2.5, 0, 1) : s.v === '0' ? 1 : 0) : held(c) ? 1 : 0;
        box(g, x, yc - 48, w, 28, me ? P.e : P.line, me ? 0.9 : 1, 4); box(g, x, yc - 16, w, 20, P.e, 0.16, 2); edge(g, x, yc - 16, w, 20, me ? P.e : P.line, me ? 2 : 1, 2);
        const ne = Math.round(full * 3); for (let k = 0; k < ne; k++) elec(g, P, x + w / 2 + (k - (ne - 1) / 2) * (nr ? 7 : 11), yc - 6, 1, nr ? 2.8 : 3.6);
        tx(g, `WL${c}`, x + w / 2, yc - 56, { c: me ? P.e : P.sub, s: nr ? 9.5 : 11.5, w: me ? 800 : 600, a: 'center' });
        tx(g, m === 'read' ? (me ? 'Vref' : '6 V') : m === 'pgm' ? (me ? '18 V' : '9 V') : '0 V', x + w / 2, yc - 30, { c: me ? P.bg : P.ink, s: nr ? 9.5 : 11.5, w: 800, a: 'center' });
        if (me && m === 'pgm') for (let k = 0; k < 3; k++) { const u = (t * 0.9 + k / 3) % 1; elec(g, P, x + w * (0.3 + k * 0.2), mix(yc + 14, yc - 6, u), 1 - u * 0.4, 3); }
        if (m === 'ers') for (let k = 0; k < 2; k++) { const u = (t * 0.9 + k / 2 + c * 0.1) % 1; elec(g, P, x + w * (0.33 + k * 0.34), mix(yc - 6, yc + 30, u), (1 - u) * full, 3); }
      }
      if (on) for (let k = 0; k < 12; k++) { const u = (t * 0.22 + k / 12) % 1; elec(g, P, mix(x1, x0, u), yc + 14, 1, 3.4); }
      if (m === 'ers') { box(g, x0 + dx, yc + 30, dx * 8, 22, P.p, 0.16, 4); tx(g, L('p웰 20 V', 'p-well 20 V'), x0 + dx * 5, yc + 45, { c: P.p, s: 12, w: 800, a: 'center' }); }
      tx(g, L('전압 값은 문헌의 대표 예', 'Voltages are typical published examples'), x1, 16, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== NAND 2. ISPP ==========
  const gauss = (i) => Math.sqrt(-2 * Math.log(hsh(i) * 0.998 + 0.001)) * Math.cos(TAU * hsh(i + 500));
  const NC = 240, OFF = Array.from({ length: NC }, (_, i) => clamp(gauss(i + 7) * 0.45, -1.1, 1.1)), VV = 2, V0 = 14;
  function ispp(step) { return memo('i' + step.toFixed(2), () => { const H = [OFF.map((o) => -2.2 + o * 0.6)]; for (let k = 0; k < 40; k++) { const vp = V0 + k * step, prev = H[k]; if (prev.every((v) => v >= VV)) break; H.push(prev.map((v, i) => (v >= VV ? v : Math.max(v, vp - 15.5 - OFF[i])))); } return H; }); }
  REG['nand-ispp'] = {
    title: () => L('한 단계씩 올려 쓰기 (ISPP)', 'Programming in steps (ISPP)'), h: (w) => (w < 520 ? 262 : 292), st: { d: 0.5, k: 0 },
    ctl: [{ k: 'd', n: () => L('전압 계단', 'Voltage step'), min: 0.2, max: 1.2, step: 0.05, f: (s) => s.d.toFixed(2) + ' V' }, { k: 'k', n: () => L('펄스', 'Pulses'), min: 0, max: 1, step: 0.01, f: (s) => { const H = ispp(s.d); return `${Math.round(s.k * (H.length - 1))} / ${H.length - 1}`; } }],
    auto(s, t) { const q = t % 16; s.d = q < 8 ? 0.5 : 1.1; s.k = clamp((q % 8) / 6.5, 0, 1); },
    read(s) { const H = ispp(s.d), n = Math.round(s.k * (H.length - 1)), d = H[n], done = d.filter((v) => v >= VV); const w = done.length > 1 ? Math.max(...done) - Math.min(...done) : 0; return [[L('지금 펄스 전압', 'Pulse voltage'), n ? (V0 + (n - 1) * s.d).toFixed(1) + ' V' : '–'], [L('검증 통과', 'Passed verify'), `${Math.round(done.length / NC * 100)}%`], [L('통과한 셀의 분포 폭', 'Width of passed cells'), w ? w.toFixed(2) + ' V' : '–'], [L('전체 펄스 수', 'Total pulses'), String(H.length - 1)]]; },
    say: (s) => (s.d > 0.8 ? L('계단이 크면 펄스가 적어 빠르지만, 문턱 전압이 목표를 크게 지나쳐 분포가 넓어진다.', 'A large step needs few pulses and is fast, but cells overshoot the target and spread widely.') : s.d < 0.35 ? L('계단이 작으면 분포가 좁아지지만 펄스와 검증 횟수가 늘어 느려진다.', 'A small step gives a narrow distribution but more pulses and verifies make it slow.') : L('펄스마다 읽어 보고 목표를 넘은 셀은 더 쓰지 않는다. 빠른 셀과 느린 셀이 비슷한 자리에 멈춘다.', 'After each pulse the cells are checked and those past the target stop. Fast and slow cells end up close together.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 40, Hs = ispp(s.d), n = Math.round(s.k * (Hs.length - 1)), d = Hs[n], X = (v) => pad + (v + 3.4) / 7.4 * (W - 2 * pad), base = H - 40, ph = base - 96;
      const nmax = Math.max(1, Hs.length - 1), bw = (W - 2 * pad) / nmax;
      for (let k = 1; k <= nmax; k++) { const v = V0 + (k - 1) * s.d, h = 8 + (v - V0) / Math.max(1, (nmax - 1) * s.d) * 40; box(g, pad + (k - 1) * bw + 1, 58 - h, Math.max(2, bw * 0.55), h, k <= n ? P.ac : P.line, 1, 2); }
      tx(g, L('프로그램 펄스 (점점 높게)', 'Program pulses (rising)'), pad, 74, { c: P.sub, s: 12 });
      const bins = {}; d.forEach((v) => { const b = Math.round(v / 0.15); bins[b] = (bins[b] || 0) + 1; }); const top = Math.max(30, ...Object.values(bins));
      Object.entries(bins).forEach(([b, c]) => { const v = b * 0.15, h = c / top * ph; box(g, X(v - 0.065), base - h, X(0.13) - X(0), h, v >= VV - 0.07 ? P.ok : P.n, 0.85, 2); });
      ln(g, [[pad, base], [W - pad, base]], P.line, 1.4); ln(g, [[X(VV), base], [X(VV), 88]], P.e, 1.8, [5, 4]); tx(g, L('검증 전압 2 V', 'Verify level 2 V'), X(VV) - 6, 98, { c: P.e, s: 11.5, w: 800, a: 'right' });
      [-2, 0, 2, 4].forEach((v) => tx(g, String(v).replace('-', '−'), X(v), base + 16, { c: P.sub, s: 11, a: 'center' })); tx(g, L('문턱 전압 (V)', 'Threshold voltage (V)'), W - pad, base + 32, { c: P.sub, s: 11.5, a: 'right' });
    }
  };

  // ========== NAND 3. 문턱 전압 분포 ==========
  const Qf = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = 0.3989423 * Math.exp(-x * x / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? p : 1 - p; };
  function dist(s) {
    const bits = +s.n, K = 2 ** bits, mu = [], sg = [], m0 = [], base = [0.14, 0.16, 0.1, 0.05][bits - 1];   // 상태가 많을수록 더 촘촘하게 써 넣는다
    for (let i = 0; i < K; i++) { const v = i ? (K === 2 ? 2.5 : 0.4 + (i - 1) * 4.6 / (K - 2)) : -2; m0.push(v); mu.push(v - (i ? s.a * 0.35 * (0.4 + 0.6 * i / (K - 1)) : -s.a * 0.15)); sg.push(i ? base * (1 + s.a * 0.4) : 0.3 + s.a * 0.07); }
    const ref = []; for (let i = 0; i < K - 1; i++) { const adj = s.r === 'adj', src = adj ? mu : m0, w0 = adj ? sg[i] : i ? base : 0.3, w1 = adj ? sg[i + 1] : base; ref.push((src[i] * w1 + src[i + 1] * w0) / (w0 + w1)); }
    let e = 0; ref.forEach((x, i) => { e += (Qf((x - mu[i]) / sg[i]) + Qf((mu[i + 1] - x) / sg[i + 1])) / K; });
    return { bits, K, mu, sg, ref, ber: e / bits };
  }
  REG['nand-vth'] = {
    title: () => L('문턱 전압을 나누어 담기', 'Dividing the threshold window'), h: (w) => (w < 520 ? 230 : 262), st: { n: '1', a: 0, r: 'fix' },
    ctl: [{ k: 'n', seg: [['1', () => 'SLC'], ['2', () => 'MLC'], ['3', () => 'TLC'], ['4', () => 'QLC']] }, { k: 'r', seg: [['fix', () => L('기준 전압 고정', 'Fixed read levels')], ['adj', () => L('기준 전압 따라 옮김', 'Shifted read levels')]] }, { k: 'a', n: () => L('마모와 방치', 'Wear and storage time'), min: 0, max: 1, step: 0.01, f: (s) => (s.a * 100).toFixed(0) + '%' }],
    auto(s, t) { const q = t % 24; s.n = pick(['1', '2', '3', '4'], q, 3); s.a = 0; s.r = 'fix'; if (q >= 12) { s.n = '3'; s.a = q < 17 ? clamp((q - 12) / 4, 0, 1) : 1; s.r = q < 18 ? 'fix' : 'adj'; } },
    read(s) { const d = dist(s); return [[L('상태 수', 'States'), String(d.K)], [L('읽기 기준 전압', 'Read levels'), String(d.K - 1)], [L('비트 오류율 (그림의 모형)', 'Bit error rate (model)'), d.ber < 1e-9 ? '< 1×10⁻⁹' : sci(d.ber)]]; },
    say: (s) => (s.a > 0.4 && s.r === 'fix' ? L('전자가 빠져나가 분포가 왼쪽으로 밀리고 넓어졌다. 고정된 기준 전압에 걸친 셀은 틀리게 읽힌다.', 'Electrons leaked and the distributions moved left and widened. Cells across a fixed level are misread.') : s.a > 0.4 ? L('기준 전압을 밀린 분포의 골짜기로 옮겨 다시 읽으면 오류가 크게 준다.', 'Moving the read levels into the new valleys and reading again cuts the errors sharply.') : +s.n > 2 ? L('상태가 많아질수록 이웃 사이가 좁아져 작은 전압 변화에도 값이 틀릴 수 있다.', 'More states crowd together, so a small voltage change can flip the value.') : L('문턱 전압의 높낮이 범위를 나눠 상태를 만든다. 가장 왼쪽은 지운 상태이다.', 'The threshold window is divided into states. The leftmost is the erased state.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 8 : 40, d = dist(s), X = (v) => pad + (v + 3.2) / 8.9 * (W - 2 * pad), base = H - 38, top = 26;
      d.mu.forEach((m, i) => { const sg = d.sg[i], amp = (base - top) * Math.min(1, 0.09 / sg + 0.45), p = [[X(m - 3.6 * sg), base]]; for (let k = -3.6; k <= 3.6; k += 0.3) p.push([X(m + k * sg), base - amp * Math.exp(-k * k / 2)]); p.push([X(m + 3.6 * sg), base]); const c = i % 2 ? P.ac : P.n; g.beginPath(); p.forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.globalAlpha = 0.28; g.fillStyle = c; g.fill(); g.globalAlpha = 1; ln(g, p, c, 1.8);
        if (d.K <= 8 || !nr) tx(g, ((d.K - 1) ^ i ^ (i >> 1)).toString(2).padStart(d.bits, '0'), X(m), top - 10 + (d.K > 8 && i % 2 ? 11 : 0), { c: P.ink, s: d.K > 4 ? 9.5 : 12.5, w: 800, a: 'center' }); });
      d.ref.forEach((x) => ln(g, [[X(x), base], [X(x), top + 4]], P.e, 1.4, [4, 3]));
      ln(g, [[pad, base], [W - pad, base]], P.line, 1.4); [-2, 0, 2, 4].forEach((v) => tx(g, String(v).replace('-', '−'), X(v), base + 16, { c: P.sub, s: 11, a: 'center' })); tx(g, L('문턱 전압 (V)', 'Threshold voltage (V)'), W - pad, base + 31, { c: P.sub, s: 11.5, a: 'right' }); tx(g, L('점선: 읽기 기준', 'Dashed: read levels'), pad, base + 31, { c: P.e, s: 11.5 });
    }
  };

  // ========== NAND 4. 가비지 컬렉션 ==========
  REG['nand-gc'] = {
    title: () => L('지우려면 먼저 옮긴다', 'Move first, then erase'), h: (w) => (w < 520 ? 210 : 220), st: { u: 4 },
    ctl: [{ k: 'u', n: () => L('지울 블록에 남은 유효 페이지', 'Valid pages left in the victim block'), min: 0, max: 15, step: 1, f: (s) => s.u.toFixed(0) + ' / 16' }],
    auto(s, t) { s.u = pick([4, 12, 0, 14, 8], t, 6); },
    read(s) { return [[L('옮겨 써야 할 페이지', 'Pages to copy'), String(s.u)], [L('새로 생기는 빈 자리', 'Space gained'), String(16 - s.u)], [L('쓰기 증폭', 'Write amplification'), (16 / (16 - s.u)).toFixed(2) + '×']]; },
    say: (s) => (s.u > 10 ? L('유효 페이지가 많으면 옮기는 쓰기가 늘어난다. 빈 공간이 적은 SSD가 느려지고 빨리 닳는 까닭이다.', 'Many valid pages mean much copying. That is why a nearly full SSD is slower and wears faster.') : L('유효한 페이지만 새 블록에 옮겨 쓴 뒤 블록 전체를 지운다.', 'Only valid pages are copied to a fresh block, then the whole block is erased.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, cw = nr ? (W - 60) / 2 : 220, x0 = nr ? 10 : W / 2 - cw - 45, x1 = W - x0 - cw, q = (t % 6) / 6, moved = clamp((q - 0.15) / 0.5, 0, 1) * s.u, erased = q > 0.72, dw = (cw - 5) / 4, dh = 30;
      const valid = [...Array(16).keys()].sort((a, b) => hsh(a + 3) - hsh(b + 3)).slice(0, s.u).sort((a, b) => a - b);
      tx(g, L('지울 블록', 'Victim block'), x0, 16, { c: P.ink, s: 12.5, w: 800 }); tx(g, L('새 블록', 'Fresh block'), x1, 16, { c: P.ink, s: 12.5, w: 800 });
      for (let i = 0; i < 16; i++) {
        const c = i % 4, r = Math.floor(i / 4), y = 26 + r * (dh + 4), isV = valid.includes(i);
        box(g, x0 + c * dw + 2, y, dw - 3, dh, erased ? P.soft : isV ? P.ac : P.p, erased ? 1 : isV ? 0.9 : 0.28, 4); if (!erased && !isV) { ln(g, [[x0 + c * dw + 10, y + 8], [x0 + c * dw + dw - 9, y + dh - 8]], P.p, 1.6); }
        box(g, x1 + c * dw + 2, y, dw - 3, dh, i < moved ? P.ac : P.soft, i < moved ? 0.9 : 1, 4);
      }
      const i = Math.floor(moved); if (i < s.u && q > 0.15) { const a = valid[i], u = moved - i, sx = x0 + (a % 4) * dw + dw / 2, sy = 26 + Math.floor(a / 4) * (dh + 4) + dh / 2, ex = x1 + (i % 4) * dw + dw / 2, ey = 26 + Math.floor(i / 4) * (dh + 4) + dh / 2; box(g, mix(sx, ex, u) - 10, mix(sy, ey, u) - 8, 20, 16, P.e, 1, 4); }
      if (erased) { tx(g, L('블록 전체 지움', 'Whole block erased'), x0 + cw / 2, 26 + 2 * (dh + 4) + 4, { c: P.ink, s: 13, w: 800, a: 'center', bg: P.bg }); flash(g, P, x0 + cw / 2, 60, (q - 0.72) * 4); }
      tx(g, L('보라: 유효 · 빗금: 무효', 'Violet: valid · struck: invalid'), W / 2, H - 8, { c: P.sub, s: 11.5, a: 'center' });
    }
  };

  // ========== 3D NAND 1. 채널 홀 단면 ==========
  REG['v3d-cell'] = {
    title: () => L('구멍 하나에 층마다 셀 하나', 'One cell per layer around one hole'), h: (w) => (w < 520 ? 262 : 292), st: { m: 'hold', s: 2 },
    ctl: [{ k: 'm', seg: [['hold', () => L('구조', 'Structure')], ['pgm', () => L('프로그램', 'Program')], ['read', () => L('읽기', 'Read')]] }, { k: 's', n: () => L('고른 워드라인', 'Selected wordline'), min: 0, max: 5, step: 1, f: (s) => 'WL' + s.s.toFixed(0) }],
    auto(s, t) { const q = t % 15; s.m = q < 5 ? 'hold' : q < 10 ? 'pgm' : 'read'; s.s = Math.floor(t / 5) % 3 + 1; },
    read(s) { return [[L('고른 층', 'Selected layer'), 'WL' + s.s], [L('채널', 'Channel'), L('폴리실리콘 원통', 'Poly-Si tube')], [L('저장층', 'Storage layer'), L('질화막 (전하 트랩)', 'Nitride (charge trap)')]]; },
    say: (s) => (s.m === 'hold' ? L('위에서 보면 게이트가 채널을 둥글게 감싼다. 바깥부터 블로킹 산화막, 질화막, 터널 산화막, 채널 순이다.', 'From above the gate surrounds the channel: blocking oxide, nitride, tunnel oxide and channel from outside in.') : s.m === 'pgm' ? L('고른 층에만 높은 전압을 걸면 그 높이의 질화막에 전자가 들어간다.', 'High voltage on one layer drives electrons into the nitride at that height.') : L('다른 층은 모두 켜 두고, 고른 층에 기준 전압을 걸어 채널 전류가 흐르는지 본다.', 'All other layers are switched on and the selected one gets the reference, to see whether current flows.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, R = nr ? 64 : 92, cx = nr ? R + 10 : W * 0.26, cy = 128, sx = nr ? cx + R + 26 : W * 0.54, sw = W - sx - (nr ? 8 : 60), mid = sx + sw / 2;
      const disc = (r, c, al) => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
      box(g, cx - R - 8, cy - R - 8, 2 * R + 16, 2 * R + 16, P.line, 1, 10); disc(R, P.bg); disc(R, P.e, 0.2); disc(R * 0.82, P.bg); disc(R * 0.82, P.p, 0.25); disc(R * 0.6, P.bg); disc(R * 0.6, P.e, 0.2); disc(R * 0.47, P.n, 0.75); disc(R * 0.3, P.bg);
      tx(g, L('위에서 본 구멍', 'Hole from above'), cx, cy - R - 16, { c: P.sub, s: 12, a: 'center' }); tx(g, L('워드라인', 'Wordline'), cx - R, cy - R + 6, { c: P.ink, s: 10.5, w: 800 });
      [[0.91, L('블로킹', 'Block'), P.e], [0.71, L('질화막', 'Nitride'), P.p], [0.535, L('터널', 'Tunnel'), P.e], [0.385, L('채널', 'Channel'), P.bg]].forEach(([r, n, c]) => tx(g, n, cx, cy + R * r + 4, { c: c === P.bg ? P.bg : P.ink, s: nr ? 9 : 11, w: 800, a: 'center' }));
      if (s.m === 'pgm') for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3, u = (t * 0.7 + hsh(i)) % 1, r = mix(R * 0.4, R * 0.71, u); elec(g, P, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 3); }
      tx(g, L('옆에서 본 단면', 'Side view'), mid, 14, { c: P.sub, s: 12, a: 'center' });
      for (let i = 0; i < 6; i++) {
        const y = 24 + i * 34, sel = i === s.s; box(g, sx, y, sw, 22, sel && s.m !== 'hold' ? P.e : P.line, sel && s.m !== 'hold' ? 0.85 : 1, 3); tx(g, 'WL' + i, sx + 5, y + 15, { c: sel && s.m !== 'hold' ? P.bg : P.sub, s: 10.5, w: 800 });
        if (s.m === 'pgm' && sel) [-1, 1].forEach((d) => { for (let k = 0; k < 2; k++) elec(g, P, mid + d * 14, y + 7 + k * 9, clamp((t % 5) - k, 0, 1), 3); });
        if (s.m === 'read') tx(g, sel ? 'Vref' : 'Vpass', sx + sw - 5, y + 15, { c: sel ? P.bg : P.sub, s: 10.5, w: 800, a: 'right' });
      }
      [[22, P.e, 0.25], [18, P.p, 0.3], [10, P.e, 0.25], [7, P.n, 0.8], [3, P.bg, 1]].forEach(([r, c, al]) => { g.globalAlpha = 1; g.fillStyle = P.bg; g.fillRect(mid - r, 20, 2 * r, 212); g.globalAlpha = al; g.fillStyle = c; g.fillRect(mid - r, 20, 2 * r, 212); g.globalAlpha = 1; });
      if (s.m === 'pgm') { const y = 24 + s.s * 34; [-1, 1].forEach((d) => { for (let k = 0; k < 2; k++) elec(g, P, mid + d * 14, y + 7 + k * 9, clamp((t % 5) - k, 0, 1), 3); }); }
      if (s.m === 'read') for (let i = 0; i < 8; i++) { const u = (t * 0.3 + i / 8) % 1; elec(g, P, mid + (i % 2 ? 5 : -5), mix(232, 20, u), 1, 3); }
      tx(g, L('워드라인 사이의 빈칸은 절연막', 'Gaps between wordlines are insulator'), W - 8, H - 8, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== 3D NAND 2. 층 수와 구멍의 깊이 ==========
  const PITCH = 45, DIA = 110, hole3 = (s) => { const h = s.n * PITCH / 1000, d = h / s.k; return { h, d, ar: d * 1000 / DIA }; };
  REG['v3d-hole'] = {
    title: () => L('층을 올리면 구멍이 깊어진다', 'More layers, deeper holes'), h: (w) => (w < 520 ? 290 : 320), st: { n: 128, k: '1' },
    ctl: [{ k: 'n', n: () => L('워드라인 층 수', 'Wordline layers'), min: 32, max: 500, step: 1, f: (s) => s.n.toFixed(0) + L('단', '') }, { k: 'k', seg: [['1', () => L('한 번에', 'One deck')], ['2', () => L('두 번 나눠', 'Two decks')], ['3', () => L('세 번 나눠', 'Three decks')]] }],
    auto(s, t) { const q = t % 16; s.n = q < 6 ? cyc([32, 128, 321], q, 3) : 321; s.k = q < 10 ? '1' : q < 13 ? '2' : '3'; },
    read(s) { const r = hole3({ n: s.n, k: +s.k }); return [[L('적층 높이', 'Stack height'), r.h.toFixed(1) + ' µm'], [L('한 번에 뚫는 깊이', 'Depth per etch'), r.d.toFixed(1) + ' µm'], [L('종횡비', 'Aspect ratio'), r.ar.toFixed(0) + ' : 1']]; },
    say: (s) => { const r = hole3({ n: s.n, k: +s.k }); return r.ar > 80 ? L('한 번에 뚫기에는 너무 깊다. 아래로 갈수록 좁아지고 휘기 쉬워 셀의 크기가 층마다 달라진다.', 'Too deep for one etch. The hole narrows and bends toward the bottom, so cells differ from layer to layer.') : +s.k > 1 ? L('나눠 뚫으면 한 번의 종횡비가 낮아진다. 대신 위아래 구멍을 정확히 이어야 한다.', 'Splitting lowers the aspect ratio per etch, but the upper and lower holes must line up.') : L('층 간격 45 nm, 구멍 지름 110 nm를 가정한 값이다.', 'Values assume a 45 nm layer pitch and a 110 nm hole.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, k = +s.k, r = hole3({ n: s.n, k }), top = 18, full = H - 46, hh = Math.max(18, full * r.h / 22.5), base = top + full, x0 = nr ? 44 : W * 0.2, w = W - x0 - (nr ? 10 : W * 0.2), nh = nr ? 5 : 8, dx = w / nh;
      box(g, x0, base, w, 12, P.line, 1, 2); tx(g, L('기판', 'Substrate'), x0 + w / 2, base + 27, { c: P.sub, s: 12, a: 'center' });
      const lines = clamp(Math.round(s.n / 8), 4, 48); box(g, x0, base - hh, w, hh, P.e, 0.12, 2); for (let i = 0; i < lines; i++) box(g, x0, base - hh * (i + 0.7) / lines, w, Math.max(1, hh / lines * 0.45), P.line, 1, 0);
      const dh = hh / k, narrow = clamp(r.ar / 120, 0.08, 0.6);
      for (let i = 0; i < nh; i++) for (let d = 0; d < k; d++) {
        const x = x0 + dx * (i + 0.5), yb = base - dh * d, yt = yb - dh, wt = nr ? 16 : 20, wb = wt * (1 - narrow), bend = r.ar > 80 ? Math.sin(i * 2.3 + d) * (r.ar - 80) * 0.14 : 0;
        g.beginPath(); g.moveTo(x - wt / 2, yt); g.lineTo(x + wt / 2, yt); g.quadraticCurveTo(x + wb / 2 + bend, (yt + yb) / 2, x + wb / 2 + bend * 0.5, yb); g.lineTo(x - wb / 2 + bend * 0.5, yb); g.quadraticCurveTo(x - wb / 2 + bend, (yt + yb) / 2, x - wt / 2, yt); g.closePath(); g.fillStyle = P.ac; g.globalAlpha = 0.8; g.fill(); g.globalAlpha = 1;
      }
      for (let d = 1; d < k; d++) ln(g, [[x0 - 8, base - dh * d], [x0 + w + 8, base - dh * d]], P.p, 1.8, [5, 4]);
      arw(g, x0 - 16, base - hh / 2, x0 - 16, base - hh, P.sub, 1.4); arw(g, x0 - 16, base - hh / 2, x0 - 16, base, P.sub, 1.4); tx(g, `${r.h.toFixed(1)}`, x0 - 20, base - hh / 2 - 2, { c: P.sub, s: 11.5, w: 800, a: 'right' }); tx(g, 'µm', x0 - 20, base - hh / 2 + 12, { c: P.sub, s: 11, a: 'right' });
    }
  };
})();
