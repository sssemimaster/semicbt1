// 움직이는 그림: 설계 직무 (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, tx, rr, ln, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const box = (g, x, y, w, h, c, al, r) => { rr(g, x, y, w, h, r == null ? 7 : r); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;
  const pick = (t, sec, list) => list[Math.floor(Math.max(0, t) / sec) % list.length];

  // ========== 입력 조합을 모두 넣어 보는 시간: 1초에 10억 개 ==========
  const YEAR = 3.156e7;
  const span = (sec) => (sec < 1e-3 ? (sec * 1e6).toFixed(sec < 1e-5 ? 1 : 0) + ' µs' : sec < 1 ? (sec * 1000).toFixed(0) + ' ms' : sec < 120 ? sec.toFixed(1) + L('초', ' s') : sec < 7200 ? (sec / 60).toFixed(0) + L('분', ' min') : sec < 172800 ? (sec / 3600).toFixed(1) + L('시간', ' h') : sec < YEAR * 2 ? (sec / 86400).toFixed(0) + L('일', ' days') : Math.round(sec / YEAR).toLocaleString('en-US') + L('년', ' years'));
  REG['dsn-cover'] = {
    title: () => L('모든 입력을 다 넣어 볼 수 없다', 'Not every input can be tried'), h: () => 170, st: { b: 32 },
    ctl: [{ k: 'b', n: () => L('입력 비트 수', 'Input bits'), min: 8, max: 64, step: 2, f: (s) => s.b + ' bit' }],
    auto(s, t) { s.b = pick(t, 2.4, [16, 32, 48, 64]); },
    read(s) { return [[L('조합의 수', 'Combinations'), '2^' + s.b], [L('1초에 10억 개씩 넣는 시간', 'Time at a billion per second'), span(Math.pow(2, s.b) / 1e9)]]; },
    say: (s) => (s.b <= 32 ? L('비트가 적으면 전부 넣어 볼 수 있다.', 'With few bits, everything can be tried.') : L('그래서 검증은 전부가 아니라 위험한 경우를 골라 넣고, 빠진 곳을 재는 일이 된다.', 'So verification picks the risky cases and measures what was left out.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, lg = Math.log10(Math.pow(2, s.b) / 1e9), px = (v) => x0 + (v + 7) / 19 * (x1 - x0);
      tx(g, L('걸리는 시간 (로그 눈금)', 'Time taken (log scale)'), x0, 20, { c: P.sub, s: 11.5, w: 800 });
      box(g, x0, 46, x1 - x0, 22, P.soft); box(g, x0, 46, clamp(px(lg) - x0, 6, x1 - x0), 22, lg > Math.log10(86400) ? P.p : P.ac, 0.85);
      [[L('1초', '1 s'), 0], [L('1일', '1 day'), Math.log10(86400)], [L('1년', '1 yr'), Math.log10(YEAR)], [L('1만 년', '10k yr'), Math.log10(YEAR * 1e4)]].forEach(([n, v], i) => { ln(g, [[px(v), 40], [px(v), 78]], P.sub, 1, [3, 3]); tx(g, n, px(v), i % 2 ? 108 : 93, { c: P.sub, s: 11, a: 'center' }); });
      for (let i = 0; i < 24; i++) disc(g, x0 + (x1 - x0) * i / 23, 140, 3.2, (i + Math.floor(t * 8)) % 24 < 5 ? P.ac : P.line);
    }
  };

  // ========== 버그를 찾은 곳에 따라 다시 하는 걸음 ==========
  const STEP = [() => L('스펙', 'Spec'), () => L('아키텍처', 'Architecture'), () => 'RTL', () => L('검증', 'Verify'), () => L('합성', 'Synthesis'), () => L('물리설계', 'Physical'), () => L('사인오프', 'Sign-off'), () => L('테이프아웃', 'Tape-out'), () => L('제조·테스트', 'Fab & test')];
  const FOUND = [3, 5, 8];
  REG['dsn-redo'] = {
    title: () => L('늦게 찾을수록 다시 하는 걸음이 는다', 'The later it is found, the more is redone'), h: () => 168, st: { f: '0' },
    ctl: [{ k: 'f', n: () => L('RTL 버그를 찾은 때', 'When an RTL bug is found'), seg: [['0', () => L('검증', 'Verification')], ['1', () => L('물리설계', 'Physical design')], ['2', () => L('칩이 나온 뒤', 'After silicon')]], wrap: true }],
    auto(s, t) { s.f = pick(t, 3, ['0', '1', '2']); },
    read(s) { return [[L('다시 거치는 걸음', 'Steps redone'), FOUND[+s.f] - 2 + 1 + L('개', '')], [L('마스크·제조', 'Masks and fab'), s.f === '2' ? L('다시 해야 함', 'Must be redone') : L('영향 없음', 'Not affected')]]; },
    say: (s) => (s.f === '0' ? L('코드를 고치고 테스트를 다시 돌리면 된다.', 'Fix the code and rerun the tests.') : s.f === '1' ? L('합성과 배치·배선까지 다시 거쳐야 한다.', 'Synthesis and place-and-route have to be done again.') : L('마스크를 다시 만들고 제조를 다시 기다린다.', 'New masks are made and the fab run is waited for again.')),
    draw(g, W, H, s, t, P) {
      const cols = W < 520 ? 3 : 5, gap = 8, bw = (W - 20 - gap * (cols - 1)) / cols, found = FOUND[+s.f], k = t ? Math.floor(cyc(t, 3) * 1.6 * (found - 1)) : 9;
      STEP.forEach((n, i) => { const x = 10 + (i % cols) * (bw + gap), y = 10 + Math.floor(i / cols) * 50, redo = i >= 2 && i <= found, lit = redo && i - 2 <= k; box(g, x, y, bw, 40, redo ? P.p : P.ac, redo ? (lit ? 0.22 : 0.09) : 0.08); tx(g, (i + 1) + '. ' + n(), x + bw / 2, y + 25, { c: redo ? P.p : P.sub, s: 11.5, w: 800, a: 'center' }); if (i === found) { rr(g, x, y, bw, 40, 7); g.strokeStyle = P.p; g.lineWidth = 2; g.stroke(); } });
    }
  };

  // ========== 전압과 속도, 전력: 알파 거듭제곱 지연 모형 (Vth 0.3 V, α 1.3), 동적 전력 ∝ V²f ==========
  const freq = (v) => Math.pow(v - 0.3, 1.3) / v, F0 = freq(0.8);
  REG['dsn-vf'] = {
    title: () => L('전압 하나가 속도와 전력을 함께 움직인다', 'One voltage moves speed and power together'), h: () => 220, st: { v: 0.8 },
    ctl: [{ k: 'v', n: () => L('전원 전압', 'Supply voltage'), min: 0.55, max: 1.05, step: 0.01, f: (s) => s.v.toFixed(2) + ' V' }],
    auto(s, t) { const v = cyc(t, 12) * 2; s.v = Math.round((0.55 + 0.5 * (v < 1 ? v : 2 - v)) * 100) / 100; },
    read(s) { const f = freq(s.v) / F0, p = (s.v / 0.8) ** 2 * f; return [[L('최고 속도 (0.8 V = 100)', 'Top speed (0.8 V = 100)'), String(Math.round(f * 100))], [L('그때의 동적 전력', 'Dynamic power then'), String(Math.round(p * 100))], [L('연산당 에너지', 'Energy per operation'), String(Math.round((s.v / 0.8) ** 2 * 100))]]; },
    say: (s) => (s.v > 0.85 ? L('속도를 조금 더 얻는 데 전력이 훨씬 크게 든다.', 'A little more speed costs far more power.') : s.v < 0.75 ? L('전압을 낮추면 전력이 크게 줄지만 느려진다.', 'Lowering the voltage saves much power but slows the chip.') : L('문턱 전압 0.3 V인 단순 모형이다. 누설 전력은 뺐다.', 'A simple model with a 0.3 V threshold; leakage is left out.')),
    draw(g, W, H, s, t, P) {
      const x0 = 34, x1 = W - 12, y0 = 16, y1 = H - 32, px = (v) => x0 + (v - 0.55) / 0.5 * (x1 - x0), py = (v) => y1 - v / 2.4 * (y1 - y0);
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1.2);
      const A = [], B = []; for (let i = 0; i <= 50; i++) { const v = 0.55 + i * 0.01, f = freq(v) / F0; A.push([px(v), py(f)]); B.push([px(v), py((v / 0.8) ** 2 * f)]); } ln(g, A, P.ac, 2.4); ln(g, B, P.p, 2.4);
      const f = freq(s.v) / F0; ln(g, [[px(s.v), y0], [px(s.v), y1]], P.sub, 1, [3, 3]); disc(g, px(s.v), py(f), 4.5, P.ac); disc(g, px(s.v), py((s.v / 0.8) ** 2 * f), 4.5, P.p);
      tx(g, L('보라: 속도', 'Purple: speed'), x0 + 8, y0 + 6, { c: P.ac, s: 11, w: 800 }); tx(g, L('빨강: 전력', 'Red: power'), x0 + 8, y0 + 22, { c: P.p, s: 11, w: 800 });
      tx(g, '100', x0 - 5, py(1) + 4, { c: P.sub, s: 10, a: 'right' }); tx(g, '0.55 V', x0, y1 + 14, { c: P.sub, s: 10.5 }); tx(g, '1.05 V', x1, y1 + 14, { c: P.sub, s: 10.5, a: 'right' }); tx(g, L('전원 전압', 'Supply voltage'), (x0 + x1) / 2, y1 + 28, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 게이트와 진리표 ==========
  const GATE = { and: (a, b) => a & b, or: (a, b) => a | b, xor: (a, b) => a ^ b, nand: (a, b) => 1 - (a & b) };
  REG['dsn-logic'] = {
    title: () => L('입력을 바꾸면 진리표의 줄이 옮겨 간다', 'Changing inputs moves along the truth table'), h: () => 200, st: { g: 'and', a: '0', b: '0' },
    ctl: [{ k: 'g', n: () => L('게이트', 'Gate'), seg: [['and', () => 'AND'], ['or', () => 'OR'], ['xor', () => 'XOR'], ['nand', () => 'NAND']] }, { k: 'a', n: () => L('입력 a', 'Input a'), seg: [['0', () => '0'], ['1', () => '1']] }, { k: 'b', n: () => L('입력 b', 'Input b'), seg: [['0', () => '0'], ['1', () => '1']] }],
    auto(s, t) { const n = Math.floor(Math.max(0, t) / 1.1), r = n % 4; s.g = ['and', 'or', 'xor', 'nand'][Math.floor(n / 4) % 4]; s.a = String(r >> 1); s.b = String(r & 1); },
    read(s) { return [[L('출력', 'Output'), String(GATE[s.g](+s.a, +s.b))], [L('RTL 코드', 'RTL code'), s.g === 'and' ? 'y = a & b' : s.g === 'or' ? 'y = a | b' : s.g === 'xor' ? 'y = a ^ b' : 'y = ~(a & b)']]; },
    say: (s) => ({ and: L('AND는 둘 다 1일 때만 1이다.', 'AND is 1 only when both are 1.'), or: L('OR는 하나라도 1이면 1이다.', 'OR is 1 if either is 1.'), xor: L('XOR는 두 입력이 다를 때 1이다.', 'XOR is 1 when the inputs differ.'), nand: L('NAND는 AND를 뒤집은 것이다.', 'NAND is AND inverted.') }[s.g]),
    draw(g, W, H, s, t, P) {
      const y = GATE[s.g](+s.a, +s.b), tw = Math.min(150, W * 0.42), tX = W - tw - 12, cx = (W - tw - 24) / 2;
      const c = (v) => (v ? P.ac : P.line);
      ln(g, [[10, 70], [cx - 34, 70]], c(+s.a), 3); ln(g, [[10, 130], [cx - 34, 130]], c(+s.b), 3); ln(g, [[cx + 34, 100], [cx + 64, 100]], c(y), 3);
      box(g, cx - 34, 52, 68, 96, P.ac, 0.1, 10); tx(g, s.g.toUpperCase(), cx, 105, { c: P.ink, s: 13, w: 800, a: 'center' });
      tx(g, 'a = ' + s.a, 10, 60, { c: P.ink, s: 12, w: 800 }); tx(g, 'b = ' + s.b, 10, 150, { c: P.ink, s: 12, w: 800 }); tx(g, 'y = ' + y, cx + 64, 90, { c: y ? P.ac : P.sub, s: 12, w: 800, a: 'right' });
      const col = [tX + tw * 0.18, tX + tw * 0.5, tX + tw * 0.82];
      ['a', 'b', 'y'].forEach((n, i) => tx(g, n, col[i], 30, { c: P.sub, s: 12, w: 800, a: 'center' })); ln(g, [[tX, 40], [tX + tw, 40]], P.line, 1.2);
      for (let r = 0; r < 4; r++) { const a = r >> 1, b = r & 1, on = a === +s.a && b === +s.b, Y = 48 + r * 34; if (on) box(g, tX, Y, tw, 30, P.ac, 0.16); [a, b, GATE[s.g](a, b)].forEach((v, i) => tx(g, String(v), col[i], Y + 20, { c: on ? P.ink : P.sub, s: 13, w: on ? 800 : 600, a: 'center' })); }
    }
  };

  // ========== 4비트 덧셈기의 올림 전파 ==========
  const carries = (a, b) => { const c = [0], sum = []; let len = 0, run = 0; for (let i = 0; i < 4; i++) { const x = (a >> i) & 1, y = (b >> i) & 1; sum.push(x ^ y ^ c[i]); c.push((x & y) | (c[i] & (x ^ y))); run = x & y ? 1 : c[i] && x ^ y ? run + 1 : 0; len = Math.max(len, run); } return { c, sum, len }; };
  const bin = (v, n) => v.toString(2).padStart(n, '0');
  REG['dsn-carry'] = {
    title: () => L('올림이 자리를 타고 넘어가는 시간', 'Time for the carry to ripple across'), h: () => 216, st: { a: 15, b: 1 },
    ctl: [{ k: 'a', n: () => 'a', min: 0, max: 15, step: 1, f: (s) => s.a + ' (' + bin(s.a, 4) + ')' }, { k: 'b', n: () => 'b', min: 0, max: 15, step: 1, f: (s) => s.b + ' (' + bin(s.b, 4) + ')' }],
    auto(s, t) { const k = pick(t, 3.2, [[15, 1], [5, 10], [7, 1], [3, 3]]); s.a = k[0]; s.b = k[1]; },
    read(s) { const r = carries(s.a, s.b); return [[L('합', 'Sum'), s.a + s.b + ' (' + bin(s.a + s.b, 5) + ')'], [L('올림이 이어지는 단 수', 'Stages the carry crosses'), r.len + L('단', '')]]; },
    say: (s) => (carries(s.a, s.b).len >= 3 ? L('아랫자리에서 생긴 올림이 윗자리까지 차례로 전해져야 답이 정해진다.', 'A carry born at the bottom must travel up stage by stage before the answer settles.') : L('올림이 멀리 가지 않으면 답이 빨리 정해진다.', 'When the carry does not travel far, the answer settles quickly.')),
    draw(g, W, H, s, t, P) {
      const r = carries(s.a, s.b), gap = 10, bw = (W - 24 - gap * 3) / 4, k = t ? Math.floor(cyc(t, 3.2) * 7) : 4;
      for (let i = 0; i < 4; i++) {
        const x = 12 + (3 - i) * (bw + gap), done = i < k;
        tx(g, 'a=' + ((s.a >> i) & 1) + '  b=' + ((s.b >> i) & 1), x + bw / 2, 24, { c: P.ink, s: 11.5, w: 800, a: 'center' });
        ln(g, [[x + bw / 2, 32], [x + bw / 2, 60]], P.line, 2); box(g, x, 60, bw, 62, done ? P.ac : P.sub, done ? 0.18 : 0.08);
        tx(g, L('가산기 ', 'Adder ') + i, x + bw / 2, 96, { c: done ? P.ink : P.sub, s: 11, w: 800, a: 'center' });
        tx(g, done ? String(r.sum[i]) : '?', x + bw / 2, 160, { c: done ? P.ac : P.sub, s: 18, w: 800, a: 'center' }); ln(g, [[x + bw / 2, 122], [x + bw / 2, 140]], P.line, 2);
        if (i < 3) { const on = r.c[i + 1] && done; ln(g, [[x, 91], [x - gap, 91]], on ? P.p : P.line, on ? 4 : 2); if (on) tx(g, '1', x - gap / 2, 82, { c: P.p, s: 11, w: 800, a: 'center' }); }
      }
      tx(g, L('빨강: 다음 자리로 넘어가는 올림', 'Red: carry passed to the next place'), W / 2, 194, { c: P.p, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 칩 면적과 양품 수: 300 mm 웨이퍼, 가장자리 3 mm 제외, 푸아송 수율 ==========
  const die = (A, D) => { const d = 294, gross = Math.floor(Math.PI * d * d / 4 / A - Math.PI * d / Math.sqrt(2 * A)), y = Math.exp(-(A / 100) * D); return { gross, y, good: Math.round(gross * y) }; };
  REG['dsn-die'] = {
    title: () => L('면적이 두 배면 양품은 절반보다 더 준다', 'Double the area, fewer than half the good dies'), h: () => 230, st: { a: 100, d: 0.2 },
    ctl: [{ k: 'a', n: () => L('칩 면적', 'Die area'), min: 25, max: 600, step: 25, f: (s) => s.a + ' mm²' }, { k: 'd', n: () => L('결함 밀도', 'Defect density'), min: 0.05, max: 0.5, step: 0.05, f: (s) => s.d.toFixed(2) + ' /cm²' }],
    auto(s, t) { const k = pick(t, 3, [[100, 0.2], [200, 0.2], [400, 0.2], [400, 0.4]]); s.a = k[0]; s.d = k[1]; },
    read(s) { const r = die(s.a, s.d); return [[L('웨이퍼당 칩', 'Dies per wafer'), r.gross + L('개', '')], [L('수율', 'Yield'), (r.y * 100).toFixed(0) + ' %'], [L('양품', 'Good dies'), r.good + L('개', '')]]; },
    say: () => L('결함이 무작위로 떨어진다고 본 푸아송 모형이다. 실제 공정의 수율 모형은 이보다 복잡하다.', 'A Poisson model with randomly placed defects. Real yield models are more involved.'),
    draw(g, W, H, s, t, P) {
      const R = (H - 16) / 2, cx = W / 2, cy = H / 2, side = Math.sqrt(s.a) / 150 * R, y = die(s.a, s.d).y;
      g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.strokeStyle = P.line; g.lineWidth = 2; g.stroke();
      tx(g, L('보라: 양품', 'Purple: good'), 8, 18, { c: P.ac, s: 11, w: 800 }); tx(g, L('빨강: 불량', 'Red: bad'), 8, 34, { c: P.p, s: 11, w: 800 });
      const n = Math.ceil(R / side);
      for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) {
        const x = i * side, yy = j * side, far = Math.max(Math.hypot(x, yy), Math.hypot(x + side, yy), Math.hypot(x, yy + side), Math.hypot(x + side, yy + side));
        if (far > R * 0.98) continue;
        const u = (((i * 73 + j * 151 + 977) * 0.6180339) % 1 + 1) % 1;
        rect(g, cx + x + 0.6, cy + yy + 0.6, side - 1.2, side - 1.2, u < y ? P.ac : P.p, u < y ? 0.7 : 0.8);
      }
    }
  };

  // ========== 표본 속도와 에일리어싱: 신호 9 kHz ==========
  const SIG = 9;
  const alias = (fs) => Math.abs(SIG - fs * Math.round(SIG / fs));
  REG['dsn-alias'] = {
    title: () => L('느리게 읽으면 다른 신호로 보인다', 'Read too slowly and it looks like another signal'), h: () => 200, st: { fs: 40 },
    ctl: [{ k: 'fs', n: () => L('표본 속도 (1초에 읽는 횟수)', 'Sample rate (readings per second)'), min: 10, max: 48, step: 1, f: (s) => s.fs + ',000' }],
    auto(s, t) { s.fs = pick(t, 3.2, [40, 24, 12, 10]); },
    read(s) { return [[L('원래 신호', 'Actual signal'), '9 kHz'], [L('읽은 점이 나타내는 신호', 'What the samples show'), +alias(s.fs).toFixed(1) + ' kHz']]; },
    say: (s) => (s.fs > 2 * SIG ? L('신호 주파수의 두 배보다 빨리 읽으면 원래 신호를 되살릴 수 있다.', 'Sampling faster than twice the signal frequency lets it be recovered.') : L('두 배보다 느려서, 읽은 점들이 더 느린 가짜 신호를 그린다.', 'Slower than twice, so the samples trace a slower false signal.')),
    draw(g, W, H, s, t, P) {
      const x0 = 12, x1 = W - 12, mid = 96, A = 62, T = 1, px = (ms) => x0 + ms / T * (x1 - x0);
      ln(g, [[x0, mid], [x1, mid]], P.line, 1);
      const wave = (f, sign, c, w, dash) => { const p = []; for (let i = 0; i <= 300; i++) { const ms = i / 300 * T; p.push([px(ms), mid - sign * A * Math.sin(TAU * f * ms)]); } ln(g, p, c, w, dash); };
      wave(SIG, 1, P.sub, 1.2);
      const k = Math.round(SIG / s.fs), fa = alias(s.fs);
      wave(fa, SIG - s.fs * k >= 0 ? 1 : -1, P.ac, 2.4);
      const shown = t ? Math.floor(cyc(t, 3.2) * 1.5 * s.fs) + 1 : 99;
      for (let i = 0; i <= s.fs && i < shown; i++) { const ms = i / s.fs; disc(g, px(ms), mid - A * Math.sin(TAU * SIG * ms), 3.6, P.p); }
      tx(g, L('회색: 원래 신호', 'Grey: actual'), x0, 186, { c: P.sub, s: 11, w: 800 }); tx(g, L('보라: 점으로 되살린 신호', 'Purple: rebuilt'), x1, 186, { c: P.ac, s: 11, w: 800, a: 'right' });
    }
  };

  // ========== 비트 수와 계단: 입력 범위 1 V ==========
  REG['dsn-quant'] = {
    title: () => L('비트가 하나 늘면 계단이 두 배', 'One more bit doubles the steps'), h: () => 200, st: { n: 3 },
    ctl: [{ k: 'n', n: () => L('비트 수', 'Bits'), min: 2, max: 8, step: 1, f: (s) => s.n + ' bit' }],
    auto(s, t) { s.n = pick(t, 2.2, [2, 3, 4, 6, 8]); },
    read(s) { const q = 1000 / 2 ** s.n; return [[L('계단 수', 'Steps'), String(2 ** s.n)], [L('계단 하나 (범위 1 V)', 'One step (1 V range)'), q.toFixed(q < 10 ? 1 : 0) + ' mV'], [L('가장 큰 오차', 'Largest error'), '±' + (q / 2).toFixed(q < 20 ? 1 : 0) + ' mV']]; },
    say: () => L('읽은 전압을 가장 가까운 계단으로 바꾼다. 남는 차이가 양자화 오차다.', 'Each reading is rounded to the nearest step; the leftover is quantisation error.'),
    draw(g, W, H, s, t, P) {
      const x0 = 12, x1 = W - 12, y0 = 14, y1 = H - 26, N = 2 ** s.n, py = (v) => y1 - v * (y1 - y0), f = (u) => 0.5 + 0.44 * Math.sin(TAU * u + cyc(t, 8) * TAU);
      const A = [], B = []; for (let i = 0; i <= 240; i++) { const u = i / 240, v = f(u), q = (Math.min(N - 1, Math.floor(v * N)) + 0.5) / N; A.push([x0 + u * (x1 - x0), py(v)]); B.push([x0 + u * (x1 - x0), py(q)]); }
      if (N <= 32) for (let i = 0; i <= N; i++) ln(g, [[x0, py(i / N)], [x1, py(i / N)]], P.line, 0.6);
      ln(g, A, P.sub, 1.4); ln(g, B, P.ac, 2.4);
      tx(g, L('회색: 원래 전압', 'Grey: input voltage'), x0, H - 6, { c: P.sub, s: 11, w: 800 }); tx(g, L('보라: 숫자로 바꾼 값', 'Purple: digital value'), x1, H - 6, { c: P.ac, s: 11, w: 800, a: 'right' });
    }
  };

  // ========== LDO의 효율과 열 ==========
  REG['dsn-ldo'] = {
    title: () => L('낮춘 만큼의 전압은 열이 된다', 'The voltage dropped turns into heat'), h: () => 176, st: { vi: 1.2, i: 100 },
    ctl: [{ k: 'vi', n: () => L('입력 전압 (출력 1.0 V)', 'Input voltage (output 1.0 V)'), min: 1.1, max: 3.3, step: 0.1, f: (s) => s.vi.toFixed(1) + ' V' }, { k: 'i', n: () => L('부하 전류', 'Load current'), min: 10, max: 500, step: 10, f: (s) => s.i + ' mA' }],
    auto(s, t) { const k = pick(t, 2.8, [[1.2, 100], [1.8, 100], [3.3, 100], [3.3, 500]]); s.vi = k[0]; s.i = k[1]; },
    read(s) { const heat = (s.vi - 1) * s.i; return [[L('효율 (최대)', 'Efficiency (at best)'), (100 / s.vi).toFixed(0) + ' %'], [L('LDO에서 나는 열', 'Heat in the LDO'), heat >= 1000 ? (heat / 1000).toFixed(2) + ' W' : Math.round(heat) + ' mW']]; },
    say: (s) => (100 / s.vi > 75 ? L('입력과 출력의 차이가 작으면 손실이 적다.', 'A small drop from input to output loses little.') : L('차이가 클수록, 전류가 많을수록 열이 커진다.', 'The bigger the drop and the current, the more heat.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, w = W - 28, eff = 1 / s.vi;
      tx(g, L('입력 전력', 'Input power'), x0, 20, { c: P.sub, s: 11.5, w: 800 });
      box(g, x0, 30, w * eff - 2, 46, P.ac, 0.8); box(g, x0 + w * eff, 30, w * (1 - eff), 46, P.p, 0.8);
      tx(g, L('부하로', 'To load'), x0 + 4, 96, { c: P.ac, s: 11.5, w: 800 }); tx(g, L('열로', 'To heat'), x0 + w - 4, 96, { c: P.p, s: 11.5, w: 800, a: 'right' });
      const heat = (s.vi - 1) * s.i / 1000, n = Math.round(clamp(heat * 14, 0, 16));
      for (let i = 0; i < n; i++) { const x = x0 + w * (i + 0.5) / 16, u = cyc(t + i * 0.23, 1.4), y = 160 - u * 44, p = []; for (let k = 0; k < 8; k++) p.push([x + Math.sin(k + t * 4) * 3, y - k * 2.5]); g.globalAlpha = 1 - u; ln(g, p, P.e, 2); g.globalAlpha = 1; }
    }
  };
})();
