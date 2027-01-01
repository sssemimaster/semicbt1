// 움직이는 그림: EDS (프로브 검사 · 리페어 · 번인 · 수율) (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, hsh, tx, ln, arw, sci, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const box = (g, x, y, w, h, c, lw) => { g.strokeStyle = c; g.lineWidth = lw || 1.5; g.strokeRect(x, y, w, h); };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const ring = (g, x, y, r, c, lw) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = lw || 1.5; g.stroke(); };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const narrow = (W) => W < 520;
  const pc = (v, d) => (v * 100).toFixed(d == null ? 0 : d) + '%';
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;
  const wave = (t, sec) => 0.5 - 0.5 * Math.cos(cyc(t, sec) * TAU);
  const KB = 8.617e-5;
  const metal = '#94a3b8', pad = '#cbd5e1';

  // ========== EDS 1. 탐침 접촉 ==========
  const rcon = (s) => 0.2 + 12 / s.od + 3 * s.n / 50 * 40 / (s.od + 20);   // Ω. s.n: 청소 뒤 접촉 수(천 번)
  REG['eds-probe'] = {
    title: () => L('눌러 긁어야 전기가 통한다', 'Pressing and scrubbing makes the contact'), h: () => 230, st: { od: 50, n: 0 },
    ctl: [{ k: 'od', n: () => L('더 누르는 양 (오버드라이브)', 'Overdrive'), min: 5, max: 100, step: 5, f: (s) => s.od + ' μm' }, { k: 'n', n: () => L('청소 뒤 접촉 횟수', 'Touchdowns since cleaning'), min: 0, max: 50, step: 1, f: (s) => (s.n ? L(s.n + ',000번', s.n + ',000') : L('0번', '0')) }],
    auto(s, t) { const p = cyc(t, 18); if (p < 0.5) { s.od = Math.round(mix(5, 95, wave(p * 18, 9)) / 5) * 5; s.n = 0; } else { s.od = 30; s.n = Math.round(clamp((p - 0.5) * 2.4, 0, 1) * 50); } },
    read(s) { const r = rcon(s); return [[L('접촉 저항 (모형)', 'Contact resistance (model)'), r.toFixed(2) + ' Ω'], [L('패드의 긁힌 길이', 'Scrub mark length'), (s.od * 0.25).toFixed(0) + ' μm'], [L('판정에 미치는 영향', 'Effect on the result'), r > 1.5 ? L('정상 칩도 탈락', 'Good chips fail') : s.od > 75 ? L('패드 손상 우려', 'Pad damage risk') : L('안정', 'Stable')]]; },
    say: (s) => (rcon(s) > 1.5 ? (s.n > 10 ? L('탐침 끝에 쌓인 산화물과 알루미늄 찌꺼기가 저항을 키운다.', 'Oxide and aluminum debris on the tip raise the resistance.') : L('누르는 힘이 약하면 패드 표면의 산화막을 뚫지 못한다.', 'Too little force fails to break the oxide on the pad.')) : s.od > 75 ? L('깊게 긁으면 패드와 아래 층이 상해 이후 본딩에 지장이 생긴다.', 'A deep scrub harms the pad and layers below, hurting later bonding.') : L('탐침이 미끄러지며 산화막을 긁어 내고 금속끼리 닿는다.', 'The tip slides, scrapes through the oxide and reaches bare metal.')),
    draw(g, W, H, s, t, P) {
      const cy = H - 62, x0 = 16, x1 = W - 16, tip = W * 0.5, down = clamp(Math.sin(cyc(t, 2.6) * Math.PI) * 1.6, 0, 1), slide = down * s.od * 0.55;
      rect(g, x0, cy, x1 - x0, 46, P.n, 0.14); rect(g, tip - 70, cy, 150, 16, pad); rect(g, tip - 70, cy - 2.5, 150, 2.5, P.ac, 0.7);
      const mark = s.od * 0.55; if (down > 0.6 || s.od) rect(g, tip, cy - 2.5, mark, 4 + s.od / 20, P.p, 0.55);
      const tx0 = tip + slide, ty = cy - (1 - down) * 26;
      ln(g, [[x1 - 8, 24], [x1 - 40, 42], [tx0 + 46, ty - 40 + s.od * 0.12 * down], [tx0, ty]], metal, 7);
      area(g, [[tx0 - 2, ty], [tx0 + 12, ty - 14], [tx0 + 4, ty - 17]], metal);
      disc(g, tx0, ty - 1, 2 + s.n / 12, P.ink, 0.55);
      tx(g, L('탐침', 'Probe tip'), Math.min(x1 - 60, tx0 + 52), ty - 22, { c: P.sub, s: 11.5, w: 800 });
      tx(g, L('알루미늄 패드', 'Aluminum pad'), tip - 70, cy + 32, { c: P.sub, s: 11.5, w: 800 });
      tx(g, L('보라: 산화막, 빨강: 긁힌 자국', 'Purple: oxide, red: scrub mark'), x0, H - 4, { c: P.sub, s: 11, w: 800 });
      const r = rcon(s), bw = Math.min(150, W * 0.4); tx(g, L('접촉 저항', 'Resistance'), x0, 18, { c: P.ink, s: 11.5, w: 800 });
      rect(g, x0, 26, bw, 9, P.line); rect(g, x0, 26, bw * clamp(r / 4, 0.02, 1), 9, r > 1.5 ? P.p : P.ok);
      ln(g, [[x0 + bw * 1.5 / 4, 22], [x0 + bw * 1.5 / 4, 39]], P.ink, 1.5);
    }
  };

  // ========== EDS 2. 동시 검사 ==========
  const NX = 24, cells = (() => { const a = []; for (let r = 0; r < NX; r++) for (let c = 0; c < NX; c++) { const x = (c + 0.5) / NX * 2 - 1, y = (r + 0.5) / NX * 2 - 1; if (x * x + y * y <= 0.98) a.push([c, r]); } return a; })();
  const SITE = { 1: [1, 1], 4: [2, 2], 16: [4, 4], 64: [8, 8] };
  const tds = (n) => { const [w, h] = SITE[n], set = new Map(); cells.forEach(([c, r]) => set.set(Math.floor(r / h) + ':' + Math.floor(c / w), [Math.floor(c / w), Math.floor(r / h)])); return [...set.values()].sort((a, b) => a[1] - b[1] || (a[1] % 2 ? b[0] - a[0] : a[0] - b[0])); };
  const TD = { 1: tds(1), 4: tds(4), 16: tds(16), 64: tds(64) };
  const wtime = (s) => TD[s.m].length * (s.sec + 0.5) / 60;
  REG['eds-parallel'] = {
    title: () => L('여러 칩을 한 번에 검사한다', 'Testing many dies at once'), h: (w) => (narrow(w) ? 280 : 300), st: { m: '1', sec: 10 },
    ctl: [{ k: 'm', seg: [['1', () => L('1개씩', '1 site')], ['4', () => L('4개', '4 sites')], ['16', () => L('16개', '16 sites')], ['64', () => L('64개', '64 sites')]] }, { k: 'sec', n: () => L('한 번의 검사 시간', 'Test time per touchdown'), min: 1, max: 60, step: 1, f: (s) => s.sec + L('초', ' s') }],
    auto(s, t) { s.m = ['1', '4', '16', '64'][Math.floor(Math.max(0, t) / 5) % 4]; s.sec = 10; },
    read(s) { const n = TD[s.m].length; return [[L('칩 수', 'Dies'), String(cells.length)], [L('접촉 횟수', 'Touchdowns'), n + L('번', '')], [L('웨이퍼 한 장의 검사 시간', 'Time per wafer'), wtime(s).toFixed(1) + L('분', ' min')], [L('탐침 자리의 활용', 'Site use'), pc(cells.length / (n * +s.m))]]; },
    say: (s) => (s.m === '1' ? L('칩 하나씩 대면 접촉 횟수가 칩 수와 같다.', 'One die at a time means one touchdown per die.') : s.m === '64' ? L('웨이퍼 가장자리에서 빈 자리가 생겨 시간이 배수만큼 줄지는 않는다.', 'Sites hang off the wafer edge, so time does not fall by the full factor.') : L('동시에 대는 칩이 늘수록 접촉 횟수가 줄어든다.', 'More dies per touchdown means fewer touchdowns.')),
    draw(g, W, H, s, t, P) {
      const R = Math.min(H - 16, W - 16) / 2, cx = W / 2, cy = H / 2, d = 2 * R / NX, x0 = cx - R, y0 = cy - R, list = TD[s.m], [w, h] = SITE[s.m], now = Math.floor(cyc(t, 5) * list.length);
      disc(g, cx, cy, R + 4, P.n, 0.1);
      const done = new Map(list.map((b, i) => [b[1] + ':' + b[0], i]));
      cells.forEach(([c, r]) => { const i = done.get(Math.floor(r / h) + ':' + Math.floor(c / w)); rect(g, x0 + c * d + 0.5, y0 + r * d + 0.5, d - 1, d - 1, i < now ? (hsh(r * 47 + c) < 0.1 ? P.p : P.ok) : i === now ? P.ac : P.line, i < now ? 0.75 : 1); });
      const b = list[Math.min(now, list.length - 1)]; box(g, x0 + b[0] * w * d, y0 + b[1] * h * d, w * d, h * d, P.ink, 2);
    }
  };

  // ========== EDS 3. 판정 기준 ==========
  const gauss = (x, m, sd) => Math.exp(-0.5 * Math.pow((x - m) / sd, 2)) / (sd * Math.sqrt(TAU));
  const cdf = (x, m, sd) => { const z = (x - m) / (sd * Math.SQRT2), a = Math.abs(z), u = 1 / (1 + 0.5 * a), e = u * Math.exp(-a * a - 1.26551223 + u * (1.00002368 + u * (0.37409196 + u * (0.09678418 + u * (-0.18628806 + u * (0.27886807 + u * (-1.13520398 + u * (1.48851587 + u * (-0.82215223 + u * 0.17087277))))))))); return z >= 0 ? 1 - e / 2 : e / 2; };
  const PB = 0.1, gm = (s) => (s.T === 'hot' ? 4.2 : 3), bm = (s) => (s.T === 'hot' ? 7.6 : 6.4);
  const judge = (s) => { const over = (1 - cdf(s.lim, gm(s), 0.8)) * (1 - PB), esc = cdf(s.lim, bm(s), 1.1) * PB, pass = (1 - PB) * cdf(s.lim, gm(s), 0.8) + esc; return { over, esc: esc / pass, pass }; };
  REG['eds-limit'] = {
    title: () => L('기준선을 어디에 긋는가', 'Where to draw the limit'), h: () => 230, st: { lim: 5, T: 'room' },
    ctl: [{ k: 'T', seg: [['room', () => L('상온', 'Room')], ['hot', () => L('고온', 'Hot')]] }, { k: 'lim', n: () => L('누설 전류 기준 (상대값)', 'Leakage limit (relative)'), min: 3, max: 8, step: 0.1, f: (s) => s.lim.toFixed(1) }],
    auto(s, t) { s.lim = Math.round(mix(3.4, 7.4, wave(t, 13)) * 10) / 10; s.T = cyc(t, 26) < 0.5 ? 'room' : 'hot'; },
    read(s) { const r = judge(s); return [[L('합격 비율', 'Pass rate'), pc(r.pass, 1)], [L('탈락한 정상 칩', 'Good dies rejected'), pc(r.over, 1)], [L('합격품 속 불량', 'Bad among passed'), pc(r.esc, 2)]]; },
    say: (s) => { const r = judge(s); return r.over > 0.03 ? L('기준이 빡빡하면 멀쩡한 칩까지 버려 수율이 낮아진다.', 'A tight limit throws away good dies and lowers yield.') : r.esc > 0.02 ? L('기준이 느슨하면 불량이 섞여 나간다.', 'A loose limit lets bad dies through.') : L('두 분포 사이에 두면 양쪽 손실이 모두 작다.', 'Between the two populations, both losses are small.'); },
    draw(g, W, H, s, t, P) {
      const x0 = 18, x1 = W - 18, y1 = H - 30, X = (v) => x0 + (v - 0.5) / 10 * (x1 - x0), Y = (d) => y1 - d * (y1 - 34) / 0.5;
      const draw1 = (m, sd, k, col) => { const pts = []; for (let v = 0.5; v <= 10.51; v += 0.1) pts.push([X(v), Y(gauss(v, m, sd) * k)]); area(g, [[x0, y1], ...pts, [x1, y1]], col, 0.18); ln(g, pts, col, 2); };
      draw1(gm(s), 0.8, 1 - PB, P.ok); draw1(bm(s), 1.1, PB * 2.6, P.p);
      ln(g, [[x0, y1], [x1, y1]], P.line, 1); ln(g, [[X(s.lim), 24], [X(s.lim), y1]], P.ink, 2, [6, 4]);
      tx(g, L('기준', 'Limit'), X(s.lim), 18, { c: P.ink, s: 11.5, w: 800, a: 'center' });
      tx(g, L('정상 칩', 'Good dies'), X(gm(s)), Y(0.47), { c: P.ok, s: 11.5, w: 800, a: 'center', bg: P.bg }); tx(g, L('불량 칩', 'Bad dies'), X(bm(s)), Y(0.17), { c: P.p, s: 11.5, w: 800, a: 'center', bg: P.bg });
      tx(g, L('합격 ← 누설 전류 → 불량', 'Pass ← leakage → fail'), W / 2, H - 8, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== EDS 4. 검출률과 출하 불량 ==========
  const dl = (y, T) => 1 - Math.pow(y, 1 - T);
  const ppm = (v) => (v * 1e6 >= 10000 ? pc(v, 1) : Math.round(v * 1e6).toLocaleString('en-US') + ' ppm');
  REG['eds-escape'] = {
    title: () => L('놓친 불량은 검출률과 수율이 함께 정한다', 'Escapes depend on both coverage and yield'), h: () => 240, st: { y: 0.8, T: 0.95 },
    ctl: [{ k: 'y', n: () => L('실제 수율', 'True yield'), min: 0.5, max: 0.95, step: 0.05, f: (s) => pc(s.y) }, { k: 'T', n: () => L('불량 검출률', 'Fault coverage'), min: 0.9, max: 0.999, step: 0.001, f: (s) => pc(s.T, 1) }],
    auto(s, t) { s.y = 0.8; s.T = Math.round(mix(0.9, 0.999, wave(t, 14)) * 1000) / 1000; },
    read(s) { return [[L('합격품 속 불량 (모형)', 'Bad among passed (model)'), ppm(dl(s.y, s.T))], [L('검사에서 걸러진 비율', 'Rejected at test'), pc(1 - Math.pow(s.y, s.T), 1)]]; },
    say: (s) => (s.T > 0.99 ? L('검출률을 높일수록 남는 불량이 거의 비례해 줄어든다.', 'Raising coverage cuts the escapes almost in proportion.') : L('검사가 찾지 못하는 결함은 합격품에 섞여 나간다.', 'Faults the test cannot see leave with the passing parts.')),
    draw(g, W, H, s, t, P) {
      const x0 = 50, x1 = W - 16, y0 = 20, y1 = H - 34, X = (T) => x0 + (T - 0.9) / 0.1 * (x1 - x0), Y = (d) => y1 - clamp((Math.log10(d * 1e6) - 1.5) / 3.5, 0, 1) * (y1 - y0);
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1);
      [100, 1000, 10000, 100000].forEach((v) => { ln(g, [[x0, Y(v / 1e6)], [x1, Y(v / 1e6)]], P.line, 1); tx(g, v >= 10000 ? v / 10000 + L('만', '0k') : String(v), x0 - 5, Y(v / 1e6) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      [[0.9, P.p], [s.y, P.ac]].forEach(([y, c], k) => { const pts = []; for (let T = 0.9; T <= 0.9991; T += 0.001) pts.push([X(T), Y(dl(y, T))]); ln(g, pts, c, k ? 2.6 : 1.2, k ? null : [4, 4]); });
      disc(g, X(s.T), Y(dl(s.y, s.T)), 5.5, P.ac);
      [0.9, 0.95, 1].forEach((T) => tx(g, pc(T), X(T), y1 + 13, { c: P.sub, s: 10.5, a: T === 1 ? 'right' : 'center' })); tx(g, L('검출률', 'Coverage'), x1, y1 + 28, { c: P.sub, s: 11, a: 'right' }); tx(g, 'ppm', 8, y0 - 6, { c: P.sub, s: 11, w: 800 });
      tx(g, L('점선: 수율 90%', 'Dashed: 90% yield'), x0 + 4, y1 - 6, { c: P.p, s: 11, w: 800 });
    }
  };

  // ========== 리페어 1. 여분의 수와 수율 ==========
  const ypc = (v) => (v < 0.0001 ? L('0.01% 미만', '< 0.01%') : pc(v, v < 0.01 ? 2 : 1));
  const pois = (lam, R) => { let p = Math.exp(-lam), sum = p; for (let k = 1; k <= R; k++) { p *= lam / k; sum += p; } return Math.min(1, sum); };
  REG['rep-yield'] = {
    title: () => L('여분 몇 줄이 수율을 바꾼다', 'A few spare lines change the yield'), h: () => 240, st: { lam: 8, R: 10 },
    ctl: [{ k: 'lam', n: () => L('칩당 평균 불량 줄 수', 'Mean faulty lines per chip'), min: 1, max: 20, step: 1, f: (s) => s.lam + L('개', '') }, { k: 'R', n: () => L('여분 줄 수', 'Spare lines'), min: 0, max: 32, step: 1, f: (s) => s.R + L('개', '') }],
    auto(s, t) { s.lam = 8; s.R = Math.round(wave(t, 15) * 22); },
    read(s) { return [[L('여분이 없을 때 수율', 'Yield with no spares'), ypc(Math.exp(-s.lam))], [L('여분을 쓸 때 수율 (모형)', 'Yield with spares (model)'), ypc(pois(s.lam, s.R))]]; },
    say: (s) => (s.R < s.lam * 0.6 ? L('여분이 불량보다 훨씬 적으면 대부분의 칩을 살리지 못한다.', 'With far fewer spares than faults, most chips stay dead.') : s.R < s.lam * 1.7 ? L('평균 불량 수 근처에서 수율이 가파르게 오른다.', 'Near the mean fault count, yield climbs steeply.') : L('충분한 뒤에는 더 넣어도 면적만 늘고 수율은 거의 그대로이다.', 'Past enough, extra spares add area but little yield.')),
    draw(g, W, H, s, t, P) {
      const x0 = 42, x1 = W - 14, y0 = 20, y1 = H - 34, X = (R) => x0 + (R + 0.5) / 33 * (x1 - x0), Y = (v) => y1 - v * (y1 - y0), bw = Math.max(2, (x1 - x0) / 33 - 2);
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1);
      [0.5, 1].forEach((v) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 1); tx(g, pc(v), x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      for (let R = 0; R <= 32; R++) rect(g, X(R) - bw / 2, Y(pois(s.lam, R)), bw, y1 - Y(pois(s.lam, R)), R === s.R ? P.ac : P.n, R === s.R ? 1 : 0.28);
      ln(g, [[X(s.lam), y0], [X(s.lam), y1]], P.p, 1.4, [5, 4]); tx(g, L('평균 불량 수', 'Mean faults'), X(s.lam) + 5, y0 + 10, { c: P.p, s: 11, w: 800 });
      [0, 8, 16, 24, 32].forEach((R) => tx(g, String(R), X(R), y1 + 13, { c: P.sub, s: 10.5, a: 'center' })); tx(g, L('여분 줄 수', 'Spare lines'), x1, y1 + 28, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 리페어 2. 행과 열의 배분 ==========
  const PAT = { a: [[1, 1], [1, 4], [1, 7], [3, 2], [5, 2]], b: [[0, 5], [2, 5], [4, 5], [6, 5], [6, 1], [6, 3]], c: [[0, 0], [1, 3], [3, 6], [5, 1], [7, 4]] };
  const bits = (v) => { let n = 0; while (v) { n += v & 1; v >>= 1; } return n; };
  const solve = (pat, sr, sc) => { let best = null; for (let m = 0; m < 256; m++) { if (bits(m) > sr) continue; const cols = [...new Set(PAT[pat].filter(([r]) => !(m >> r & 1)).map((f) => f[1]))]; if (cols.length > sc) continue; const rows = [0, 1, 2, 3, 4, 5, 6, 7].filter((r) => m >> r & 1); if (!best || rows.length + cols.length < best.rows.length + best.cols.length) best = { rows, cols }; } return best; };
  REG['rep-solve'] = {
    title: () => L('어느 줄을 여분으로 바꿀 것인가', 'Which lines to swap for spares'), h: (w) => (narrow(w) ? 270 : 300), st: { m: 'a', sr: 1, sc: 1 },
    ctl: [{ k: 'm', seg: [['a', () => L('예 1', 'Case 1')], ['b', () => L('예 2', 'Case 2')], ['c', () => L('예 3', 'Case 3')]] }, { k: 'sr', n: () => L('여분 행', 'Spare rows'), min: 0, max: 3, step: 1, f: (s) => s.sr + L('개', '') }, { k: 'sc', n: () => L('여분 열', 'Spare columns'), min: 0, max: 3, step: 1, f: (s) => s.sc + L('개', '') }],
    auto(s, t) { const k = Math.floor(Math.max(0, t) / 5) % 4; [s.m, s.sr, s.sc] = [['a', 1, 1], ['b', 1, 1], ['c', 2, 2], ['c', 3, 2]][k]; },
    read(s) { const r = solve(s.m, s.sr, s.sc); return [[L('불량 셀', 'Faulty cells'), PAT[s.m].length + L('개', '')], [L('바꾸는 줄', 'Lines replaced'), r ? L(`행 ${r.rows.length}, 열 ${r.cols.length}`, `${r.rows.length} row, ${r.cols.length} col`) : L('해 없음', 'No solution')], [L('판정', 'Verdict'), r ? L('살림', 'Repaired') : L('불량 칩', 'Bad die')]]; },
    say: (s) => (!solve(s.m, s.sr, s.sc) ? L('남은 여분으로는 모든 불량을 덮을 수 없다.', 'The spares available cannot cover every fault.') : s.m === 'c' ? L('흩어진 불량은 하나마다 줄 하나가 든다.', 'Scattered faults cost one line each.') : L('불량이 많이 몰린 줄부터 바꾸면 나머지가 쉽게 풀린다.', 'Swap the crowded line first and the rest falls into place.')),
    draw(g, W, H, s, t, P) {
      const d = Math.min((H - 40) / 8, (W - 32) / 8), x0 = (W - d * 8) / 2, y0 = 12, sol = solve(s.m, s.sr, s.sc), fail = new Set(PAT[s.m].map(([r, c]) => r * 8 + c));
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { rect(g, x0 + c * d + 1.5, y0 + r * d + 1.5, d - 3, d - 3, P.line, 0.8); if (fail.has(r * 8 + c)) { disc(g, x0 + (c + 0.5) * d, y0 + (r + 0.5) * d, d * 0.26, P.p); } }
      if (sol) { const shown = Math.floor(cyc(t, 5) * 8); let i = 0; sol.rows.forEach((r) => { if (i++ <= shown) { rect(g, x0, y0 + r * d + 1, d * 8, d - 2, P.ok, 0.32); box(g, x0, y0 + r * d + 1, d * 8, d - 2, P.ok, 2); } }); sol.cols.forEach((c) => { if (i++ <= shown) { rect(g, x0 + c * d + 1, y0, d - 2, d * 8, P.ac, 0.28); box(g, x0 + c * d + 1, y0, d - 2, d * 8, P.ac, 2); } }); }
      tx(g, sol ? L('초록: 여분 행, 보라: 여분 열', 'Green: spare row, purple: spare column') : L('덮이지 않는 불량이 남는다', 'Some faults stay uncovered'), W / 2, H - 8, { c: sol ? P.sub : P.p, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 리페어 3. 퓨즈와 주소 ==========
  REG['rep-fuse'] = {
    title: () => L('주소를 견주어 여분으로 돌린다', 'The address is compared and redirected'), h: () => 260, st: { m: 'on', a: 2 },
    ctl: [{ k: 'm', seg: [['off', () => L('퓨즈 기록 전', 'Before fusing')], ['on', () => L('퓨즈 기록 후', 'After fusing')]] }, { k: 'a', n: () => L('읽으려는 행 주소', 'Row address requested'), min: 0, max: 7, step: 1, f: (s) => s.a + L('번', '') }],
    auto(s, t) { s.a = [2, 5, 6, 5, 0, 5][Math.floor(Math.max(0, t) / 2.4) % 6]; s.m = cyc(t, 28.8) < 0.75 ? 'on' : 'off'; },
    read(s) { const hit = s.m === 'on' && s.a === 5; return [[L('퓨즈에 적힌 주소', 'Address in the fuses'), s.m === 'on' ? L('5번', '5') : L('없음', 'None')], [L('켜지는 행', 'Row activated'), hit ? L('여분 행', 'Spare row') : L(s.a + '번 행', 'Row ' + s.a)], [L('읽은 결과', 'Read result'), s.a === 5 && !hit ? L('오류', 'Error') : L('정상', 'Correct')]]; },
    say: (s) => (s.a !== 5 ? L('퓨즈와 다른 주소는 원래 행이 그대로 켜진다.', 'An address unlike the fused one opens its own row.') : s.m === 'on' ? L('주소가 일치하면 원래 행을 끄고 여분 행을 켠다.', 'On a match the original row stays off and the spare opens.') : L('기록하지 않으면 불량 행이 그대로 읽힌다.', 'Without fusing, the faulty row is read as it is.')),
    draw(g, W, H, s, t, P) {
      const ax = W * 0.4, aw = W - ax - 16, rh = (H - 66) / 8, y0 = 10, hit = s.m === 'on' && s.a === 5;
      for (let r = 0; r < 8; r++) { const y = y0 + r * rh, on = r === s.a && !hit; rect(g, ax, y + 2, aw, rh - 4, on ? P.ac : P.line, on ? 0.85 : 0.7); tx(g, String(r), ax - 6, y + rh / 2 + 4, { c: P.sub, s: 11, w: 800, a: 'right' }); if (r === 5) { for (let c = 2; c < 7; c += 3) disc(g, ax + aw * c / 8, y + rh / 2, rh * 0.22, P.p); } }
      const sy = y0 + 8 * rh + 10; rect(g, ax, sy, aw, rh - 2, hit ? P.ok : P.line, hit ? 0.9 : 0.7); box(g, ax, sy, aw, rh - 2, P.ok, 1.5); tx(g, L('여분', 'Spare'), ax - 6, sy + rh / 2 + 4, { c: P.ok, s: 11, w: 800, a: 'right' });
      const bw = Math.min(104, ax - 62), by = H * 0.32; box(g, 10, by, bw, 44, hit ? P.ok : P.sub, 2); tx(g, L('주소 비교기', 'Comparator'), 10 + bw / 2, by + 19, { c: P.ink, s: 11.5, w: 800, a: 'center' }); tx(g, s.m === 'on' ? L('퓨즈: 5', 'Fuse: 5') : L('퓨즈: 비어 있음', 'Fuse: empty'), 10 + bw / 2, by + 36, { c: P.sub, s: 10.5, w: 800, a: 'center' });
      arw(g, 10 + bw / 2, by - 30, 10 + bw / 2, by - 2, P.n, 2); tx(g, L('주소 ' + s.a, 'Addr ' + s.a), 10 + bw / 2, by - 36, { c: P.n, s: 12, w: 800, a: 'center' });
      const ty = hit ? sy + rh / 2 : y0 + (s.a + 0.5) * rh, v = cyc(t, 1.2), vx = ax - 48; ln(g, [[10 + bw, by + 22], [vx, by + 22], [vx, ty], [hit ? ax - 40 : ax - 17, ty]], hit ? P.ok : P.n, 2); disc(g, mix(10 + bw, vx, v), by + 22, 3.5, hit ? P.ok : P.n);
    }
  };

  // ========== 번인 1. 욕조 곡선 ==========
  const W0 = 0.002, ETA = 1000, AFB = 80, RND = 50e-9;   // 약한 칩 2000 ppm, 우발 고장 50 FIT
  const Fw = (h) => 1 - Math.exp(-Math.sqrt(h / ETA));
  const haz = (h) => W0 * 0.5 / Math.sqrt(ETA * h) * Math.exp(-Math.sqrt(h / ETA)) + RND + 6 / 4e5 * Math.pow(h / 4e5, 5);
  const ship = (s) => { const e = s.bi * AFB, caught = W0 * Fw(e), left = W0 * (Fw(e + 8760) - Fw(e)) + RND * 8760; return { e, caught, left }; };
  REG['burn-tub'] = {
    title: () => L('초기 고장 구간을 공장에서 지난다', 'The early-failure stretch is passed in the factory'), h: () => 250, st: { bi: 6 },
    ctl: [{ k: 'bi', n: () => L('번인 시간', 'Burn-in time'), min: 0, max: 48, step: 1, f: (s) => s.bi + L('시간', ' h') }],
    auto(s, t) { s.bi = Math.round(Math.pow(wave(t, 14), 2) * 48); },
    read(s) { const r = ship(s); return [[L('실제 사용으로 환산', 'Equivalent use'), r.e.toLocaleString('en-US') + L('시간', ' h')], [L('번인에서 걸러짐', 'Caught in burn-in'), ppm(r.caught)], [L('출하 후 1년 고장 (모형)', 'Failures in year one (model)'), ppm(r.left)]]; },
    say: (s) => (s.bi === 0 ? L('번인을 하지 않으면 약한 칩의 고장이 사용 중에 나타난다.', 'Without burn-in, weak chips fail in the field.') : s.bi < 12 ? L('처음 몇 시간이 가장 많이 걸러 낸다.', 'The first few hours catch the most.') : L('길게 해도 걸러지는 양은 점점 적게 늘어난다.', 'Each extra hour catches less and less.')),
    draw(g, W, H, s, t, P) {
      const x0 = 30, x1 = W - 14, y0 = 18, y1 = H - 36, X = (h) => x0 + (Math.log10(h)) / 5.6 * (x1 - x0), Y = (v) => y1 - clamp((Math.log10(v) + 8.4) / 4, 0, 1) * (y1 - y0), e = Math.max(1, s.bi * AFB);
      if (s.bi) rect(g, x0, y0, X(e) - x0, y1 - y0, P.ac, 0.12);
      const pts = []; for (let k = 0; k <= 140; k++) { const h = Math.pow(10, k / 140 * 5.6); pts.push([X(h), Y(haz(h))]); } ln(g, pts, P.ink, 2.4);
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1);
      if (s.bi) { ln(g, [[X(e), y0], [X(e), y1]], P.ac, 2); disc(g, X(e), Y(haz(e)), 5, P.ac); tx(g, L('출하', 'Ship'), X(e) + 5, y0 + 10, { c: P.ac, s: 11.5, w: 800 }); }
      tx(g, L('초기', 'Early'), X(6), y1 - 8, { c: P.sub, s: 11.5, w: 800, a: 'center' }); tx(g, L('우발', 'Random'), X(9000), y1 - 8, { c: P.sub, s: 11.5, w: 800, a: 'center' }); tx(g, L('마모', 'Wear-out'), x1, y1 - 8, { c: P.sub, s: 11.5, w: 800, a: 'right' });
      [1, 100, 10000].forEach((h) => tx(g, h.toLocaleString('en-US'), X(h), y1 + 13, { c: P.sub, s: 10.5, a: 'center' })); tx(g, L('사용 시간 (로그 눈금)', 'Hours of use (log scale)'), x1, y1 + 28, { c: P.sub, s: 11, a: 'right' }); tx(g, L('고장률', 'Failure rate'), 8, 12, { c: P.sub, s: 11, w: 800 });
    }
  };

  // ========== 번인 2. 가속 계수 ==========
  const aft = (s) => Math.exp(0.7 / KB * (1 / 328 - 1 / (s.T + 273))), afv = (s) => Math.exp(6 * (s.V - 1));
  const dur = (h) => (h < 48 ? h.toFixed(0) + L('시간', ' h') : h < 24 * 365 ? (h / 24).toFixed(0) + L('일', ' days') : (h / 8760).toFixed(1) + L('년', ' yr'));
  REG['burn-af'] = {
    title: () => L('온도와 전압이 시간을 앞당긴다', 'Temperature and voltage speed up time'), h: () => 190, st: { T: 125, V: 1.2, h: 6 },
    ctl: [{ k: 'T', n: () => L('번인 온도', 'Burn-in temperature'), min: 55, max: 150, step: 5, f: (s) => s.T + ' °C' }, { k: 'V', n: () => L('전압 (정격 대비)', 'Voltage vs nominal'), min: 1, max: 1.4, step: 0.05, f: (s) => s.V.toFixed(2) + L('배', '×') }, { k: 'h', n: () => L('번인 시간', 'Burn-in time'), min: 1, max: 48, step: 1, f: (s) => s.h + L('시간', ' h') }],
    auto(s, t) { s.T = Math.round(mix(55, 140, wave(t, 14)) / 5) * 5; s.V = cyc(t, 28) < 0.5 ? 1 : 1.2; s.h = 6; },
    read(s) { return [[L('온도 가속 계수', 'Temperature factor'), aft(s).toFixed(aft(s) < 10 ? 1 : 0) + L('배', '×')], [L('전압 가속 계수 (모형)', 'Voltage factor (model)'), afv(s).toFixed(1) + L('배', '×')], [L('실제 사용으로 환산', 'Equivalent use'), dur(s.h * aft(s) * afv(s))]]; },
    say: () => L('사용 조건은 55 °C, 정격 전압, 활성화 에너지 0.7 eV로 두었다. 두 배수는 서로 곱해진다.', 'Use condition: 55 °C, nominal voltage, 0.7 eV. The two factors multiply.'),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, top = Math.log10(48 * aft({ T: 150 }) * afv({ V: 1.4 })), X = (h) => x0 + clamp(Math.log10(Math.max(1, h)) / top, 0, 1) * (x1 - x0);
      const bar = (y, h, col, label) => { tx(g, label, x0, y - 6, { c: P.ink, s: 11.5, w: 800 }); rect(g, x0, y, x1 - x0, 16, P.line, 0.6); rect(g, x0, y, Math.max(3, X(h) - x0), 16, col); tx(g, dur(h), x1, y - 6, { c: col, s: 12, w: 800, a: 'right' }); };
      bar(28, s.h, P.sub, L('번인 장치에서', 'In the oven')); bar(72, s.h * aft(s), P.n, L('온도만 높였을 때', 'Temperature alone')); bar(116, s.h * aft(s) * afv(s), P.p, L('전압까지 높였을 때', 'With voltage too'));
      [[24, L('하루', '1 day')], [720, L('한 달', '1 month')], [8760, L('1년', '1 yr')]].forEach(([h, n]) => { ln(g, [[X(h), 140], [X(h), 148]], P.sub, 1.4); tx(g, n, X(h), 162, { c: P.sub, s: 10.5, a: 'center' }); });
      tx(g, L('로그 눈금', 'Log scale'), x1, H - 6, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 번인 3. 열 폭주 ==========
  const heat = (s, T) => 5 + s.lk * 4 * Math.pow(2, (T - 125) / 15), cool = (s, T) => (T - 100) / s.th;
  const settle = (s) => { let T = 100; for (let i = 0; i < 600; i++) { const n = 100 + s.th * heat(s, T); if (n > 260) return null; if (Math.abs(n - T) < 0.01) return n; T = n; } return null; };
  REG['burn-run'] = {
    title: () => L('식히는 능력을 넘으면 멈추지 않는다', 'Past the cooling limit, heating runs away'), h: () => 250, st: { lk: 1, th: 1 },
    ctl: [{ k: 'lk', n: () => L('칩의 누설 크기', 'Leakage of the chip'), min: 0.5, max: 5, step: 0.25, f: (s) => s.lk.toFixed(2) + L('배', '×') }, { k: 'th', n: () => L('냉각 열저항 (작을수록 잘 식힘)', 'Thermal resistance (lower cools better)'), min: 0.3, max: 2, step: 0.1, f: (s) => s.th.toFixed(1) + ' °C/W' }],
    auto(s, t) { s.th = 1.2; s.lk = Math.round(mix(0.5, 5, wave(t, 14)) * 4) / 4; },
    read(s) { const T = settle(s); return [[L('오븐 온도', 'Oven temperature'), '100 °C'], [L('칩이 머무는 온도 (모형)', 'Chip settles at (model)'), T ? T.toFixed(0) + ' °C' : L('없음', 'Never')], [L('상태', 'State'), T ? L('안정', 'Stable') : L('열 폭주', 'Runaway')]]; },
    say: (s) => (settle(s) ? L('나는 열과 빠지는 열이 만나는 온도에서 멈춘다.', 'It stops where heat made equals heat removed.') : L('어느 온도에서도 나는 열이 더 많아 온도가 계속 오른다.', 'At every temperature more heat is made than removed, so it keeps rising.')),
    draw(g, W, H, s, t, P) {
      const x0 = 42, x1 = W - 14, y0 = 18, y1 = H - 34, X = (T) => x0 + (T - 100) / 100 * (x1 - x0), Y = (q) => y1 - q / 100 * (y1 - y0);
      g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
      const a = [], b = []; for (let T = 100; T <= 200; T += 2) { a.push([X(T), Y(heat(s, T))]); b.push([X(T), Y(cool(s, T))]); } ln(g, a, P.p, 2.4); ln(g, b, P.n, 2.4); g.restore();
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1);
      const T = settle(s); if (T && T <= 200) { disc(g, X(T), Y(heat(s, T)), 6, P.ok); }
      let now = 100; const n = Math.floor(cyc(t, 5) * 16), path = [[X(100), Y(0)]]; for (let i = 0; i < n && now < 200; i++) { const q = heat(s, now), nx = 100 + s.th * q; path.push([X(now), Y(q)], [X(nx), Y(q)]); now = nx; }
      g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); ln(g, path, P.ink, 1.2); g.restore();
      tx(g, L('빨강: 나는 열, 파랑: 빠지는 열', 'Red: heat made, blue: heat removed'), x0 + 6, y0 + 8, { c: P.sub, s: 11, w: 800 });
      [100, 125, 150, 175, 200].forEach((v) => tx(g, String(v), X(v), y1 + 13, { c: P.sub, s: 10.5, a: v === 200 ? 'right' : 'center' })); tx(g, L('칩 온도 (°C)', 'Chip temperature (°C)'), x1, y1 + 28, { c: P.sub, s: 11, a: 'right' }); tx(g, 'W', 14, y0 + 4, { c: P.sub, s: 11, w: 800 });
    }
  };

  // ========== 수율 1. 칩 크기와 웨이퍼 맵 ==========
  const RW = 147;   // mm, 가장자리 3 mm 제외
  const prng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // 씨앗이 같으면 같은 결함 지도
  const defects = (n, mode) => { const rnd = prng(20270), a = []; while (a.length < n) { let x, y; if (mode === 'c' && rnd() < 0.85) { const k = Math.floor(rnd() * 6), r = Math.sqrt(rnd()) * 24, th = rnd() * TAU; x = [-70, 60, 20, -40, 95, -5][k] + r * Math.cos(th); y = [-55, -35, 80, 70, 40, -110][k] + r * Math.sin(th); } else { x = (rnd() * 2 - 1) * 150; y = (rnd() * 2 - 1) * 150; } if (x * x + y * y <= 150 * 150) a.push([x, y]); } return a; };
  const memo = new Map();
  const wmap = (side, D, mode) => { const key = side + '|' + D + '|' + mode; if (memo.has(key)) return memo.get(key); const dies = [], n = Math.ceil(RW / side); for (let r = -n; r < n; r++) for (let c = -n; c < n; c++) { const x = c * side, y = r * side, far = Math.max(x * x, (x + side) * (x + side)) + Math.max(y * y, (y + side) * (y + side)); if (far <= RW * RW) dies.push({ x, y, bad: 0 }); } const def = defects(Math.round(D * Math.PI * 225), mode), at = new Map(dies.map((d) => [Math.round(d.x / side) + ':' + Math.round(d.y / side), d])); def.forEach(([x, y]) => { const d = at.get(Math.floor(x / side) + ':' + Math.floor(y / side)); if (d) d.bad++; }); const out = { dies, def, good: dies.filter((d) => !d.bad).length }; if (memo.size > 80) memo.clear(); memo.set(key, out); return out; };
  const drawMap = (g, W, H, side, m, P) => { const R = Math.min(H - 14, W - 14) / 2, cx = W / 2, cy = H / 2, k = R / 150; disc(g, cx, cy, R, P.n, 0.1); ring(g, cx, cy, R, P.sub, 1); m.dies.forEach((d) => rect(g, cx + d.x * k + 0.5, cy + d.y * k + 0.5, side * k - 1, side * k - 1, d.bad ? P.p : P.ok, d.bad ? 0.75 : 0.5)); m.def.forEach(([x, y]) => disc(g, cx + x * k, cy + y * k, 1.5, P.ink)); };
  REG['yld-map'] = {
    title: () => L('칩이 클수록 결함에 더 많이 걸린다', 'Bigger dies catch more defects'), h: (w) => (narrow(w) ? 300 : 340), st: { side: 10, D: 0.2 },
    ctl: [{ k: 'side', n: () => L('칩 한 변의 길이', 'Die edge'), min: 5, max: 30, step: 1, f: (s) => s.side + ' mm' }, { k: 'D', n: () => L('결함 밀도', 'Defect density'), min: 0.05, max: 1, step: 0.05, f: (s) => s.D.toFixed(2) + ' /cm²' }],
    auto(s, t) { s.side = Math.round(mix(6, 28, wave(t, 16))); s.D = 0.2; },
    read(s) { const m = wmap(s.side, s.D, 'r'); return [[L('웨이퍼당 칩 수', 'Dies per wafer'), m.dies.length.toLocaleString('en-US')], [L('양품', 'Good dies'), m.good.toLocaleString('en-US')], [L('수율', 'Yield'), pc(m.good / m.dies.length, 1)], [L('포아송 모형의 값', 'Poisson model'), pc(Math.exp(-s.D * s.side * s.side / 100), 1)]]; },
    say: (s) => (s.side > 18 ? L('큰 칩은 수도 적고 결함 하나에 잃는 면적도 크다.', 'Large dies are few, and one defect costs a lot of area.') : s.side < 9 ? L('작은 칩은 결함이 있어도 버리는 면적이 작다.', 'With small dies a defect wastes little area.') : L('300 mm 웨이퍼에서 가장자리 3 mm를 빼고 온전한 칩만 센다.', '300 mm wafer, 3 mm edge excluded, whole dies only.')),
    draw(g, W, H, s, t, P) { drawMap(g, W, H, s.side, wmap(s.side, s.D, 'r'), P); }
  };

  // ========== 수율 2. 뭉친 결함 ==========
  REG['yld-cluster'] = {
    title: () => L('같은 수의 결함도 뭉치면 수율이 높다', 'The same defects, clustered, cost less'), h: (w) => (narrow(w) ? 300 : 340), st: { m: 'r', D: 0.5 },
    ctl: [{ k: 'm', seg: [['r', () => L('고르게 흩어짐', 'Scattered')], ['c', () => L('몇 곳에 뭉침', 'Clustered')]] }, { k: 'D', n: () => L('결함 밀도', 'Defect density'), min: 0.1, max: 1, step: 0.05, f: (s) => s.D.toFixed(2) + ' /cm²' }],
    auto(s, t) { s.m = cyc(t, 9) < 0.5 ? 'r' : 'c'; s.D = 0.5; },
    read(s) { const m = wmap(12, s.D, s.m); return [[L('결함 수', 'Defects'), String(m.def.length)], [L('결함이 든 칩', 'Dies hit'), String(m.dies.length - m.good)], [L('수율', 'Yield'), pc(m.good / m.dies.length, 1)]]; },
    say: (s) => (s.m === 'c' ? L('한 칩에 결함이 여러 개 겹치면 그만큼 다른 칩은 무사하다.', 'Defects piling onto the same die leave other dies untouched.') : L('흩어진 결함은 대부분 서로 다른 칩을 망친다.', 'Scattered defects mostly ruin different dies.')),
    draw(g, W, H, s, t, P) { drawMap(g, W, H, 12, wmap(12, s.D, s.m), P); }
  };

  // ========== 수율 3. 수율 모형 ==========
  const YM = [[() => L('포아송', 'Poisson'), (x) => Math.exp(-x)], [() => L('머피', 'Murphy'), (x) => (x < 1e-6 ? 1 : Math.pow((1 - Math.exp(-x)) / x, 2))], [() => L('음이항', 'Neg. binomial'), (x, a) => Math.pow(1 + x / a, -a)]];
  REG['yld-model'] = {
    title: () => L('모형에 따라 큰 칩의 예측이 갈린다', 'Models disagree most for large dies'), h: () => 250, st: { x: 1, a: 2 },
    ctl: [{ k: 'x', n: () => L('면적 × 결함 밀도 (AD)', 'Area × defect density (AD)'), min: 0, max: 4, step: 0.1, f: (s) => s.x.toFixed(1) }, { k: 'a', n: () => L('뭉침 지수 α (작을수록 심함)', 'Cluster parameter α (lower is lumpier)'), min: 0.5, max: 10, step: 0.5, f: (s) => s.a.toFixed(1) }],
    auto(s, t) { s.x = Math.round(wave(t, 14) * 35) / 10; s.a = 2; },
    read(s) { return YM.map((m) => [m[0](), pc(m[1](s.x, s.a), 1)]); },
    say: (s) => (s.x < 0.4 ? L('AD가 작으면 세 모형이 거의 같은 값을 준다.', 'For small AD the three models nearly agree.') : L('AD가 크면 결함이 뭉친다고 보는 모형일수록 수율을 높게 잡는다.', 'For large AD, models that allow clustering predict higher yield.')),
    draw(g, W, H, s, t, P) {
      const x0 = 42, x1 = W - 14, y0 = 30, y1 = H - 34, X = (v) => x0 + v / 4 * (x1 - x0), Y = (v) => y1 - v * (y1 - y0), col = [P.p, P.n, P.ok];
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1);
      [0.5, 1].forEach((v) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 1); tx(g, pc(v), x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      YM.forEach((m, i) => { const pts = []; for (let v = 0; v <= 4.001; v += 0.08) pts.push([X(v), Y(m[1](v, s.a))]); ln(g, pts, col[i], 2.2); });
      ln(g, [[X(s.x), y0], [X(s.x), y1]], P.ink, 1, [4, 4]); YM.forEach((m, i) => disc(g, X(s.x), Y(m[1](s.x, s.a)), 4, col[i]));
      let kx = x0 + 10; YM.forEach((m, i) => { disc(g, kx + 4, 14, 4, col[i]); kx += 13 + tx(g, m[0](), kx + 11, 18, { c: col[i], s: 11, w: 800 }) + 10; });
      [0, 1, 2, 3, 4].forEach((v) => tx(g, String(v), X(v), y1 + 13, { c: P.sub, s: 10.5, a: 'center' })); tx(g, 'AD', x1, y1 + 28, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== 수율 4. 쌓는 제품 ==========
  const stk = (s) => { const bond = Math.pow(0.995, s.n - 1); return { bond, all: Math.pow(s.m === 'kgd' ? 1 - dl(s.y, 0.99) : s.y, s.n) * bond }; };
  REG['yld-stack'] = {
    title: () => L('여러 칩을 쌓으면 수율이 곱해진다', 'Stacking multiplies the yields'), h: () => 250, st: { y: 0.9, n: 8, m: 'raw' },
    ctl: [{ k: 'm', seg: [['raw', () => L('검사 없이 쌓기', 'Stack untested')], ['kgd', () => L('양품만 골라 쌓기', 'Stack tested dies')]] }, { k: 'y', n: () => L('칩 하나의 수율', 'Yield of one die'), min: 0.7, max: 0.99, step: 0.01, f: (s) => pc(s.y) }, { k: 'n', n: () => L('쌓는 칩 수', 'Dies in the stack'), min: 2, max: 16, step: 1, f: (s) => s.n + L('개', '') }],
    auto(s, t) { s.y = 0.9; s.n = [2, 4, 8, 12, 16][Math.floor(Math.max(0, t) / 2.6) % 5]; s.m = cyc(t, 26) < 0.5 ? 'raw' : 'kgd'; },
    read(s) { const r = stk(s); return [[L('적층품 수율 (모형)', 'Stack yield (model)'), pc(r.all, 1)], [L('접합만의 수율', 'Bonding alone'), pc(r.bond, 1)]]; },
    say: (s) => (s.m === 'raw' ? L('불량 칩 하나가 섞이면 함께 쌓은 정상 칩까지 버린다.', 'One bad die scraps the good dies stacked with it.') : L('검사로 거른 칩만 쌓으면 남는 손실은 대부분 접합에서 나온다.', 'With screened dies, most of the remaining loss is bonding.')),
    draw(g, W, H, s, t, P) {
      const cols = narrow(W) ? 5 : 9, cw = (W - 24) / cols, lh = Math.min(11, (H - 44) / 17), y1 = H - 34, q = s.m === 'kgd' ? 1 - dl(s.y, 0.99) : s.y, round = Math.floor(Math.max(0, t) / 2.6); let good = 0;
      for (let c = 0; c < cols; c++) {
        let ok = true; for (let i = 0; i < s.n; i++) { const bad = hsh(c * 53 + i * 7 + round * 211) > q || (i && hsh(c * 91 + i * 17 + round * 61) > 0.995); if (bad) ok = false; rect(g, 12 + c * cw + cw * 0.14, y1 - (i + 1) * lh, cw * 0.72, lh - 2, bad ? P.p : P.n, bad ? 1 : 0.5); }
        if (ok) good++; tx(g, ok ? '○' : '×', 12 + c * cw + cw / 2, y1 + 16, { c: ok ? P.ok : P.p, s: 15, w: 800, a: 'center' });
      }
      tx(g, L(`이번에 만든 ${cols}개 중 ${good}개 정상`, `${good} of ${cols} stacks good this round`), W / 2, H - 4, { c: P.sub, s: 11.5, w: 800, a: 'center' });
    }
  };
})();
