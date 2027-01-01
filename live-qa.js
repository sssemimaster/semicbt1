// 움직이는 그림: 분석·품질 직무 (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, hsh, tx, rr, ln, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;
  const pick = (t, sec, list) => list[Math.floor(Math.max(0, t) / sec) % list.length];
  // 정규분포의 누적 확률
  const cdf = (z) => { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x); return z >= 0 ? (1 + y) / 2 : (1 - y) / 2; };
  const pdf = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

  // ========== 알아채기까지의 시간과 영향받는 로트 ==========
  const RATE = 2;
  REG['qa-late'] = {
    title: () => L('늦게 알아챌수록 잡을 로트가 는다', 'The later it is noticed, the more lots to hold'), h: () => 180, st: { h: 6 },
    ctl: [{ k: 'h', n: () => L('이상이 생기고 알아채기까지', 'Time from fault to detection'), min: 1, max: 24, step: 1, f: (s) => s.h + L('시간', ' h') }],
    auto(s, t) { s.h = pick(t, 2.4, [1, 6, 12, 24]); },
    read(s) { return [[L('그동안 지나간 로트', 'Lots that passed meanwhile'), s.h * RATE + L('로트', ' lots')], [L('웨이퍼로는 (로트당 25장)', 'In wafers (25 per lot)'), (s.h * RATE * 25).toLocaleString('en-US') + L('장', '')]]; },
    say: () => L('그 장비에 시간당 2로트가 지난다고 둔 예시다. 지나간 로트는 모두 확인 대상이 된다.', 'An example with 2 lots an hour through the tool. Every lot that passed has to be checked.'),
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, n = s.h * RATE, cols = 16, c = w / cols, shown = t ? Math.min(n, Math.floor(cyc(t, 2.4) * 1.5 * n) + 1) : n;
      tx(g, L('이상 발생', 'Fault'), x0, 18, { c: P.p, s: 11.5, w: 800 }); tx(g, L('알아챈 시점까지 지나간 로트', 'Lots until noticed'), x0 + w, 18, { c: P.sub, s: 11, a: 'right' });
      for (let i = 0; i < 48; i++) { const x = x0 + (i % cols) * c, y = 30 + Math.floor(i / cols) * 44; rr(g, x + 2, y, c - 4, 34, 4); g.globalAlpha = i < shown ? 0.85 : 1; g.fillStyle = i < shown ? P.p : P.soft; g.fill(); g.globalAlpha = 1; }
    }
  };

  // ========== Cpk와 규격 밖 비율: 규격 90~110, 정규분포 ==========
  const cap = (m, sd) => ({ cpk: Math.min(110 - m, m - 90) / (3 * sd), out: cdf((90 - m) / sd) + 1 - cdf((110 - m) / sd) });
  REG['qa-cap'] = {
    title: () => L('치우침과 퍼짐이 Cpk를 깎는다', 'Off-centre and wide both cut Cpk'), h: () => 220, st: { m: 100, s: 2 },
    ctl: [{ k: 'm', n: () => L('평균', 'Mean'), min: 92, max: 108, step: 0.5, f: (s) => s.m.toFixed(1) }, { k: 's', n: () => L('표준편차 σ', 'Standard deviation σ'), min: 1, max: 5, step: 0.1, f: (s) => s.s.toFixed(1) }],
    auto(s, t) { const k = pick(t, 3, [[100, 2], [104, 2], [100, 4], [106, 3]]); s.m = k[0]; s.s = k[1]; },
    read(s) { const c = cap(s.m, s.s), ppm = c.out * 1e6; return [['Cpk', c.cpk.toFixed(2)], [L('100만 개 중 규격 밖', 'Out of spec per million'), ppm < 1 ? L('1개 미만', 'under 1') : Math.round(ppm).toLocaleString('en-US') + L('개', '')]]; },
    say(s) { const c = cap(s.m, s.s).cpk; return c >= 1.33 ? L('규격까지 여유가 있다.', 'There is room to the limits.') : Math.abs(s.m - 100) >= 3 ? L('평균이 치우쳤다. 조건을 옮겨 가운데로 되돌리는 문제다.', 'The mean is off centre: move the condition back to the middle.') : L('가운데에 있어도 퍼짐이 크면 여유가 없다. 흔들림의 원인을 찾는 문제다.', 'Even centred, a wide spread leaves no room: find the source of variation.'); },
    draw(g, W, H, s, t, P) {
      const x0 = 12, x1 = W - 12, y1 = H - 28, px = (v) => x0 + (v - 80) / 40 * (x1 - x0), py = (d) => y1 - Math.min(d, 0.42) / 0.42 * (y1 - 24);
      ln(g, [[x0, y1], [x1, y1]], P.line, 1.2);
      const pts = []; for (let v = 80; v <= 120; v += 0.25) pts.push([px(v), py(pdf(v, s.m, s.s))]);
      [[80, 90], [110, 120]].forEach(([a, b]) => { g.beginPath(); g.moveTo(px(a), y1); for (let v = a; v <= b; v += 0.25) g.lineTo(px(v), py(pdf(v, s.m, s.s))); g.lineTo(px(b), y1); g.globalAlpha = 0.55; g.fillStyle = P.p; g.fill(); g.globalAlpha = 1; });
      ln(g, pts, P.ac, 2.6);
      [90, 110].forEach((v) => { ln(g, [[px(v), 14], [px(v), y1]], P.p, 1.4, [5, 4]); tx(g, String(v), px(v), y1 + 16, { c: P.p, s: 11, w: 800, a: 'center' }); });
      tx(g, '100', px(100), y1 + 16, { c: P.sub, s: 11, a: 'center' }); ln(g, [[px(s.m), py(pdf(s.m, s.m, s.s))], [px(s.m), y1]], P.ac, 1.2, [3, 3]);
      tx(g, L('점선: 규격 한계', 'Dashed: spec limits'), x0, 14, { c: P.sub, s: 10.5 });
    }
  };

  // ========== 표본 크기와 추정의 흔들림: 참값 평균 100, σ 2 ==========
  const gauss = (i) => Math.sqrt(-2 * Math.log(Math.max(1e-6, hsh(i * 2 + 1)))) * Math.cos(TAU * hsh(i * 2 + 2));
  const draws = (n, k) => { const v = []; for (let i = 0; i < n; i++) v.push(100 + 2 * gauss(k * 137 + i)); const m = v.reduce((a, b) => a + b, 0) / n; return { m, sd: Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)) }; };
  REG['qa-sample'] = {
    title: () => L('적게 재면 추정이 흔들린다', 'Few measurements give shaky estimates'), h: () => 220, st: { n: '5' },
    ctl: [{ k: 'n', n: () => L('한 번에 재는 개수', 'Measurements per sample'), seg: [['5', () => '5'], ['25', () => '25'], ['100', () => '100']] }],
    auto(s, t) { s.n = pick(t, 3.5, ['5', '25', '100']); },
    read(s) { const a = []; for (let k = 0; k < 30; k++) a.push(draws(+s.n, k)); const r = (f) => Math.min(...a.map(f)).toFixed(1) + ' ~ ' + Math.max(...a.map(f)).toFixed(1); return [[L('평균 추정의 범위', 'Range of mean estimates'), r((x) => x.m)], [L('σ 추정의 범위', 'Range of σ estimates'), r((x) => x.sd)]]; },
    say: () => L('참값이 평균 100, σ 2인 같은 공정을 30번 따로 잰 결과다. 점 하나가 한 번의 추정이다.', 'The same process (true mean 100, σ 2) sampled 30 separate times. Each dot is one estimate.'),
    draw(g, W, H, s, t, P) {
      const x0 = 36, x1 = W - 12, y0 = 16, y1 = H - 32, px = (m) => x0 + (m - 97) / 6 * (x1 - x0), py = (sd) => y1 - sd / 4 * (y1 - y0);
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1.2); ln(g, [[px(100), y0], [px(100), y1]], P.ok, 1.2, [4, 4]); ln(g, [[x0, py(2)], [x1, py(2)]], P.ok, 1.2, [4, 4]);
      const shown = t ? Math.min(30, Math.floor(cyc(t, 3.5) * 45) + 1) : 30;
      for (let k = 0; k < shown; k++) { const d = draws(+s.n, k); disc(g, clamp(px(d.m), x0, x1), clamp(py(d.sd), y0, y1), 4, P.ac, 0.75); }
      tx(g, L('σ 추정', 'σ estimate'), x0 + 6, y0 + 6, { c: P.sub, s: 10.5, w: 800 }); tx(g, '2', x0 - 6, py(2) + 4, { c: P.ok, s: 10.5, a: 'right' }); tx(g, '0', x0 - 6, y1 + 4, { c: P.sub, s: 10.5, a: 'right' });
      tx(g, '97', x0, y1 + 14, { c: P.sub, s: 10.5 }); tx(g, '100', px(100), y1 + 14, { c: P.ok, s: 10.5, a: 'center' }); tx(g, '103', x1, y1 + 14, { c: P.sub, s: 10.5, a: 'right' }); tx(g, L('평균 추정', 'Mean estimate'), (x0 + x1) / 2, y1 + 28, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 두 챔버의 값이 섞일 때: 각 σ 1.5, 절반씩 ==========
  REG['qa-mix'] = {
    title: () => L('섞어 보면 사라지는 차이', 'A gap that hides in the mix'), h: () => 210, st: { d: 6, v: '0' },
    ctl: [{ k: 'd', n: () => L('두 챔버의 평균 차이', 'Gap between chamber means'), min: 0, max: 10, step: 0.5, f: (s) => s.d.toFixed(1) }, { k: 'v', n: () => L('보는 방법', 'View'), seg: [['0', () => L('합쳐서', 'Combined')], ['1', () => L('챔버별', 'By chamber')]] }],
    auto(s, t) { s.d = pick(t, 6, [6, 3, 9]); s.v = Math.floor(Math.max(0, t) / 3) % 2 ? '1' : '0'; },
    read(s) { return [[L('전체 σ', 'Overall σ'), Math.sqrt(2.25 + s.d * s.d / 4).toFixed(2)], [L('챔버 하나의 σ', 'σ of one chamber'), '1.50']]; },
    say: (s) => (s.d > 3 ? L('합친 분포는 봉우리가 둘이고, 전체 평균은 어느 챔버의 값도 아니다.', 'The combined shape has two peaks, and the overall mean belongs to neither chamber.') : s.d > 0 ? L('차이가 작으면 봉우리는 하나로 보이지만 σ는 커진다.', 'With a small gap it looks like one peak, yet σ grows.') : L('차이가 없으면 합쳐도 모양이 같다.', 'With no gap, combining changes nothing.')),
    draw(g, W, H, s, t, P) {
      const x0 = 12, x1 = W - 12, y1 = H - 28, px = (v) => x0 + (v - 88) / 24 * (x1 - x0), py = (d) => y1 - d / 0.28 * (y1 - 20), a = 100 - s.d / 2, b = 100 + s.d / 2;
      ln(g, [[x0, y1], [x1, y1]], P.line, 1.2);
      const line = (f, c, w) => { const p = []; for (let v = 88; v <= 112; v += 0.2) p.push([px(v), py(f(v))]); ln(g, p, c, w); };
      if (s.v === '1') { line((v) => pdf(v, a, 1.5), P.n, 2.4); line((v) => pdf(v, b, 1.5), P.e, 2.4); tx(g, L('챔버 A', 'Chamber A'), x0, 14, { c: P.n, s: 11, w: 800 }); tx(g, L('챔버 B', 'Chamber B'), x1, 14, { c: P.e, s: 11, w: 800, a: 'right' }); }
      else line((v) => (pdf(v, a, 1.5) + pdf(v, b, 1.5)) / 2, P.ac, 2.6);
      ln(g, [[px(100), 22], [px(100), y1]], P.sub, 1, [3, 4]); tx(g, L('전체 평균 100', 'Overall mean 100'), px(100), y1 + 16, { c: P.sub, s: 11, a: 'center' });
    }
  };
})();
