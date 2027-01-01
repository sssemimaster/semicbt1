// 움직이는 그림: 패키징 (백그라인딩 · 다이싱 · 패키지 종류 · 와이어 본딩 · 몰딩 · 방열 · 플립칩) (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, ln, arw, sci, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const box = (g, x, y, w, h, c, lw) => { g.strokeStyle = c; g.lineWidth = lw || 1.5; g.strokeRect(x, y, w, h); };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const oval = (g, x, y, rx, ry, c, al) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const narrow = (W) => W < 520;
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;
  const wave = (t, sec) => 0.5 - 0.5 * Math.cos(cyc(t, sec) * TAU);
  const num = (v) => (v >= 100 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? v.toFixed(1) : v.toFixed(2));
  const KB = 8.617e-5, SI = '#64748b', AU = '#eab308', CU = '#d97706', EMC = '#475569', metal = '#94a3b8';
  const axes = (g, x0, y0, x1, y1, P) => ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1);

  // ========== 백그라인딩 1. 거친 연삭 · 고운 연삭 · 손상층 제거 ==========
  const GS = { rough: { t: 125, d: 12, n: () => L('거친 연삭', 'Rough grind') }, fine: { t: 100, d: 3, n: () => L('고운 연삭', 'Fine grind') }, relief: { t: 97, d: 0, n: () => L('손상층 제거', 'Stress relief') } };
  const dmg = (s) => GS[s.m].d * (s.m === 'relief' ? 1 : Math.sqrt(s.f));
  REG['grind-steps'] = {
    title: () => L('깎을 때 생긴 상처를 다음 단계가 걷어 낸다', 'Each step removes the damage of the last'), h: () => 250, st: { m: 'rough', f: 1 },
    ctl: [{ k: 'm', seg: Object.keys(GS).map((k) => [k, () => GS[k].n()]) }, { k: 'f', n: () => L('이송 속도 (상대값)', 'Feed rate (relative)'), min: 0.5, max: 2, step: 0.1, f: (s) => s.f.toFixed(1) + L('배', '×') }],
    auto(s, t) { s.m = ['rough', 'fine', 'relief'][Math.floor(Math.max(0, t) / 4.5) % 3]; s.f = 1; },
    read(s) { return [[L('웨이퍼 두께 (모형)', 'Thickness (model)'), GS[s.m].t + ' μm'], [L('표면 아래 손상 깊이 (모형)', 'Damage depth (model)'), dmg(s).toFixed(1) + ' μm']]; },
    say: (s) => (s.m === 'rough' ? L('큰 입자의 휠이 빠르게 깎는 대신 깊은 금을 남긴다.', 'A coarse wheel cuts fast but leaves deep cracks.') : s.m === 'fine' ? L('고운 휠이 거친 연삭의 손상층을 대부분 깎아 낸다.', 'A fine wheel grinds away most of the damaged layer.') : L('연마나 식각으로 남은 손상층까지 없애 칩이 튼튼해진다.', 'Polishing or etching removes the rest, making the die stronger.')),
    draw(g, W, H, s, t, P) {
      const x0 = 24, x1 = W - 24, base = H - 52, k = 0.9, th = GS[s.m].t * k, top = base - th, d = dmg(s) * 2.2;
      rect(g, x0 - 10, base, x1 - x0 + 20, 16, P.sub, 0.5); rect(g, x0, base - 8, x1 - x0, 8, P.ac, 0.7);
      rect(g, x0, top, x1 - x0, th - 8, SI, 0.55);
      if (d > 0.5) { rect(g, x0, top, x1 - x0, d, P.p, 0.35); for (let i = 0; i < 38; i++) { const x = x0 + (i + 0.5) / 38 * (x1 - x0), len = d * (0.5 + hsh(i) * 0.7); ln(g, [[x, top], [x + (hsh(i + 9) - 0.5) * 6, top + len * 0.5], [x + (hsh(i + 4) - 0.5) * 8, top + len]], P.p, 1.3); } }
      const wx = mix(x0 + 50, x1 - 50, wave(t, 5)), wy = top - 20;
      rect(g, wx - 44, wy - 14, 88, 14, s.m === 'relief' ? P.ok : metal); for (let i = 0; i < 12; i++) { const r = s.m === 'rough' ? 4.5 : s.m === 'fine' ? 2.4 : 1; disc(g, wx - 40 + i * 7.3, wy + 2 + Math.sin(t * 9 + i) * 1.5, r, P.ink, 0.7); }
      tx(g, s.m === 'relief' ? L('연마·식각', 'Polish / etch') : L('연삭 휠', 'Grinding wheel'), wx, wy - 20, { c: P.ink, s: 11.5, w: 800, a: 'center' });
      tx(g, L('앞면(회로)과 보호 테이프', 'Front side (circuits) and tape'), W / 2, base + 30, { c: P.ac, s: 11, w: 800, a: 'center' }); tx(g, L('뒷면이 위', 'Back side up'), x0, H - 5, { c: P.sub, s: 11, w: 800 });
    }
  };

  // ========== 백그라인딩 2. 얇을수록 휜다 ==========
  const bow = (um) => 6 * 100 / (180e9 * Math.pow(um * 1e-6, 2)) * 0.09 / 8 * 1000;   // mm. 막의 응력×두께 100 N/m
  REG['grind-warp'] = {
    title: () => L('두께가 절반이면 휨은 네 배', 'Half the thickness, four times the bow'), h: () => 230, st: { um: 775 },
    ctl: [{ k: 'um', n: () => L('웨이퍼 두께', 'Wafer thickness'), min: 50, max: 775, step: 25, f: (s) => s.um + ' μm' }],
    auto(s, t) { s.um = Math.round(mix(775, 75, ease(wave(t, 14))) / 25) * 25; },
    read(s) { const b = bow(s.um); return [[L('휨 (모형)', 'Bow (model)'), b < 1 ? Math.round(b * 1000) + ' μm' : b.toFixed(1) + ' mm'], [L('775 μm 대비', 'Versus 775 μm'), (b / bow(775)).toFixed(b / bow(775) < 10 ? 1 : 0) + L('배', '×')]]; },
    say: (s) => (s.um > 400 ? L('두꺼운 웨이퍼는 막의 힘을 버티며 거의 평평하다.', 'A thick wafer holds the film stress and stays nearly flat.') : s.um > 150 ? L('얇아지면서 휨이 빠르게 커진다.', 'As it thins, bow grows quickly.') : L('임시 지지 기판 없이는 옮기기 어려운 수준이다.', 'Hard to handle without a temporary carrier.')),
    draw(g, W, H, s, t, P) {
      const x0 = 26, x1 = W - 26, cx = W / 2, cy = 92, h = clamp(s.um / 775 * 34, 3, 34), sag = clamp(bow(s.um) * 7, 0, 76), pts = [], low = [];
      for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1, x = cx + u * (x1 - x0) / 2, y = cy - sag * u * u; pts.push([x, y]); low.push([x, y + h]); }
      area(g, [...pts, ...low.reverse()], SI, 0.6); ln(g, pts, P.ac, 3);
      ln(g, [[x0, cy + h + 14], [x1, cy + h + 14]], P.sub, 1.4, [5, 4]);
      tx(g, L('보라: 앞면의 막이 당기는 힘', 'Purple: tensile film on the front'), cx, 18, { c: P.ac, s: 11.5, w: 800, a: 'center' });
      tx(g, L('지름 300 mm (휨은 과장해 그림)', '300 mm across (bow exaggerated)'), cx, H - 30, { c: P.sub, s: 11, w: 800, a: 'center' }); tx(g, s.um + ' μm', cx, H - 8, { c: P.ink, s: 13, w: 800, a: 'center' });
    }
  };

  // ========== 다이싱. 자르는 폭과 칩 수 ==========
  const DM = { blade: { s: 80, n: () => L('블레이드', 'Blade') }, laser: { s: 40, n: () => L('레이저', 'Laser') }, stealth: { s: 15, n: () => L('스텔스', 'Stealth') } };
  const dpw = (a, st) => { const p = a + st / 1000, d = 294; return Math.floor(Math.PI * d * d / (4 * p * p) - Math.PI * d / (Math.SQRT2 * p)); };
  REG['dice-street'] = {
    title: () => L('자르는 길이 좁으면 칩이 더 나온다', 'Narrower streets give more dies'), h: () => 240, st: { m: 'blade', a: 2 },
    ctl: [{ k: 'm', seg: Object.keys(DM).map((k) => [k, () => DM[k].n()]) }, { k: 'a', n: () => L('칩 한 변', 'Die edge'), min: 0.5, max: 10, step: 0.5, f: (s) => s.a.toFixed(1) + ' mm' }],
    auto(s, t) { s.m = ['blade', 'laser', 'stealth'][Math.floor(Math.max(0, t) / 4) % 3]; s.a = cyc(t, 24) < 0.5 ? 1 : 5; },
    read(s) { const n = dpw(s.a, DM[s.m].s), b = dpw(s.a, DM.blade.s); return [[L('자르는 길의 폭 (모형)', 'Street width (model)'), DM[s.m].s + ' μm'], [L('웨이퍼당 칩 수', 'Dies per wafer'), n.toLocaleString('en-US')], [L('블레이드 대비', 'Versus blade'), '+' + ((n / b - 1) * 100).toFixed(1) + '%']]; },
    say: (s) => (s.a <= 2 ? L('칩이 작을수록 길이 차지하는 몫이 커서 이득도 크다.', 'The smaller the die, the larger the street share and the gain.') : L('큰 칩에서는 길의 폭이 칩 수에 주는 영향이 작다.', 'For large dies the street width matters little.')),
    draw(g, W, H, s, t, P) {
      const sw = DM[s.m].s, cell = Math.min(86, (W - 40) / 4), gap = Math.max(1.5, sw / 1000 / s.a * cell * 2.2), x0 = (W - cell * 4) / 2, y0 = 26, rows = Math.max(1, Math.floor((H - 52) / cell));
      rect(g, x0, y0, cell * 4, cell * rows, P.p, 0.25);
      for (let r = 0; r < rows; r++) for (let c = 0; c < 4; c++) rect(g, x0 + c * cell + gap / 2, y0 + r * cell + gap / 2, cell - gap, cell - gap, SI, 0.6);
      const bx = x0 + cell * 2, by = y0 + cyc(t, 2.4) * cell * rows;
      if (s.m === 'blade') { disc(g, bx, by, 13, metal); disc(g, bx, by, 3, P.ink); } else if (s.m === 'laser') { ln(g, [[bx, by - 30], [bx, by]], P.p, 2.5); disc(g, bx, by, 4.5, P.p); } else { ln(g, [[bx, y0], [bx, by]], P.e, 2, [3, 4]); disc(g, bx, by, 4, P.e); }
      tx(g, L('길의 폭은 잘 보이게 키워 그림', 'Streets drawn wider for clarity'), W / 2, H - 8, { c: P.sub, s: 11, w: 800, a: 'center' }); tx(g, s.m === 'stealth' ? L('속에 약한 층을 만들고 벌려 쪼갠다', 'Weak layer inside, then stretch to split') : s.m === 'laser' ? L('표면을 태워 파낸다', 'The surface is burned away') : L('날 두께만큼 사라진다', 'The blade width is lost'), W / 2, 17, { c: P.ink, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 패키지 1. 핀 수: 둘레와 면적 ==========
  const qfp = (s) => 4 * Math.floor(s.L / 0.5), bga = (s) => Math.pow(Math.max(0, Math.floor(s.L / s.p) - 1), 2);
  REG['pkg-pins'] = {
    title: () => L('둘레에 놓는가, 바닥 전체에 놓는가', 'Along the edge, or over the whole floor'), h: (w) => (narrow(w) ? 230 : 280), st: { L: 20, p: 1 },
    ctl: [{ k: 'L', n: () => L('패키지 한 변', 'Package edge'), min: 5, max: 35, step: 1, f: (s) => s.L + ' mm' }, { k: 'p', n: () => L('BGA 볼 간격', 'BGA ball pitch'), min: 0.5, max: 1.5, step: 0.1, f: (s) => s.p.toFixed(1) + ' mm' }],
    auto(s, t) { s.L = Math.round(mix(8, 32, wave(t, 14))); s.p = 1; },
    read(s) { return [[L('QFP (0.5 mm 간격 다리)', 'QFP (0.5 mm leads)'), qfp(s) + L('개', '')], [L('BGA 볼', 'BGA balls'), bga(s).toLocaleString('en-US') + L('개', '')], [L('BGA ÷ QFP', 'BGA ÷ QFP'), (bga(s) / Math.max(1, qfp(s))).toFixed(1) + L('배', '×')]]; },
    say: (s) => (bga(s) < qfp(s) ? L('작은 패키지에서는 둘레형도 밀리지 않는다.', 'For small packages the edge type keeps up.') : L('한 변이 길어질수록 면적형의 우위가 커진다.', 'The longer the edge, the further the area array pulls ahead.')),
    draw(g, W, H, s, t, P) {
      const half = W / 2, d = Math.min(half - 34, H - 58) * clamp(0.35 + s.L / 55, 0, 1), y = (H - 16) / 2;
      const a = half / 2, b = half + half / 2;
      rect(g, a - d / 2, y - d / 2, d, d, EMC, 0.85); const per = Math.floor(s.L / 0.5), show = Math.min(per, Math.floor(d / 3.2));
      for (let i = 0; i < show; i++) { const u = -d / 2 + (i + 0.5) * d / show, w = Math.max(1, d / show * 0.55); rect(g, a + u - w / 2, y - d / 2 - 8, w, 8, metal); rect(g, a + u - w / 2, y + d / 2, w, 8, metal); rect(g, a - d / 2 - 8, y + u - w / 2, 8, w, metal); rect(g, a + d / 2, y + u - w / 2, 8, w, metal); }
      rect(g, b - d / 2, y - d / 2, d, d, P.ok, 0.18); const n = Math.max(0, Math.floor(s.L / s.p) - 1);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) disc(g, b - d / 2 + (c + 1) * d / (n + 1), y - d / 2 + (r + 1) * d / (n + 1), Math.max(0.8, d / (n + 1) * 0.3), AU);
      tx(g, 'QFP', a, H - 10, { c: P.ink, s: 12, w: 800, a: 'center' }); tx(g, L('BGA (밑면)', 'BGA (bottom)'), b, H - 10, { c: P.ink, s: 12, w: 800, a: 'center' });
    }
  };

  // ========== 패키지 2. 습기 민감 등급 ==========
  const MSL = { '2a': 672, 3: 168, 4: 72, 5: 48 };
  REG['pkg-msl'] = {
    title: () => L('봉지를 연 뒤의 시간을 센다', 'The clock starts when the bag opens'), h: () => 220, st: { m: '3', h: 24 },
    ctl: [{ k: 'm', seg: [['2a', () => 'MSL 2a'], ['3', () => 'MSL 3'], ['4', () => 'MSL 4'], ['5', () => 'MSL 5']] }, { k: 'h', n: () => L('개봉 뒤 지난 시간', 'Hours since opening'), min: 0, max: 720, step: 8, f: (s) => s.h + L('시간', ' h') }],
    auto(s, t) { s.m = '3'; s.h = Math.round(mix(0, 280, cyc(t, 11)) / 8) * 8; },
    read(s) { const lim = MSL[s.m], left = lim - s.h; return [[L('허용 시간 (30 °C, 60% RH 이하)', 'Floor life (≤30 °C, 60% RH)'), lim + L('시간', ' h')], [L('남은 시간', 'Time left'), left > 0 ? left + L('시간', ' h') : L('초과', 'Over')], [L('리플로우 전 조치', 'Before reflow'), left > 0 ? L('바로 사용', 'Use as is') : L('굽고 나서 사용', 'Bake first')]]; },
    say: (s) => (s.h <= MSL[s.m] ? L('머금은 수분이 한도 안이라 납땜해도 견딘다.', 'Absorbed moisture is within limits, so soldering is safe.') : L('한도를 넘긴 채 납땜하면 안에서 수증기가 팽창해 벌어질 수 있다.', 'Soldered past the limit, steam inside can split the package.')),
    draw(g, W, H, s, t, P) {
      const lim = MSL[s.m], wet = clamp(s.h / lim, 0, 2), over = s.h > lim, cx = W / 2, pw = Math.min(260, W - 60), y = 44, ph = 72, puff = over && cyc(t, 2) > 0.5 ? 9 : 0;
      area(g, [[cx - pw / 2, y], [cx - pw / 4, y - puff], [cx + pw / 4, y - puff], [cx + pw / 2, y], [cx + pw / 2, y + ph], [cx - pw / 2, y + ph]], EMC, 0.75);
      rect(g, cx - pw / 4, y + ph * 0.55, pw / 2, 12, SI); rect(g, cx - pw / 2, y + ph, pw, 10, P.ok, 0.6); for (let i = 0; i < 8; i++) disc(g, cx - pw / 2 + (i + 0.5) * pw / 8, y + ph + 17, 6, metal);
      const n = Math.round(wet * 26); for (let i = 0; i < n; i++) disc(g, cx - pw / 2 + 8 + hsh(i) * (pw - 16), y + 8 + hsh(i + 30) * (ph - 16), 2.6, P.n);
      if (puff) { rect(g, cx - pw / 4, y + ph * 0.55 - puff, pw / 2, puff, P.bg); rect(g, cx - 56, y + ph * 0.55 - 30, 112, 20, P.bg, 0.92); tx(g, L('계면이 벌어짐', 'Interface splits'), cx, y + ph * 0.55 - 16, { c: P.p, s: 12, w: 800, a: 'center' }); }
      const bw = W - 48; rect(g, 24, H - 30, bw, 9, P.line); rect(g, 24, H - 30, bw * clamp(s.h / 720, 0, 1), 9, over ? P.p : P.ok); ln(g, [[24 + bw * lim / 720, H - 36], [24 + bw * lim / 720, H - 15]], P.ink, 2);
      tx(g, L('허용 한도', 'Limit'), clamp(24 + bw * lim / 720, 50, W - 50), H - 4, { c: P.ink, s: 11, w: 800, a: 'center' }); tx(g, L('파란 점: 머금은 수분', 'Blue dots: absorbed water'), cx, 16, { c: P.n, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 와이어 1. 본딩 순서 ==========
  const WS = [() => L('볼 형성', 'Ball formed'), () => L('1차 본딩', 'First bond'), () => L('루프', 'Loop'), () => L('2차 본딩', 'Second bond'), () => L('절단', 'Tear off')];
  REG['wire-cycle'] = {
    title: () => L('한 가닥을 잇는 다섯 동작', 'Five moves to place one wire'), h: () => 240, st: { m: '0' },
    ctl: [{ k: 'm', wrap: 1, seg: WS.map((n, i) => [String(i), n]) }],
    auto(s, t) { s.m = String(Math.floor(Math.max(0, t) / 2.4) % 5); },
    read(s) { return [[L('하는 일', 'What happens'), [L('불꽃으로 선 끝을 녹임', 'Spark melts the tip'), L('힘·초음파·열', 'Force, ultrasound, heat'), L('정해진 길로 이동', 'Tool traces a path'), L('선을 눌러 붙임', 'Wire pressed flat'), L('당겨서 끊음', 'Pulled apart')][+s.m]]]; },
    say: (s) => [L('녹은 끝이 표면 장력으로 둥근 볼이 된다.', 'Surface tension rounds the molten tip into a ball.'), L('볼이 납작해지며 칩의 알루미늄 패드에 붙는다.', 'The ball flattens and joins the aluminum pad on the die.'), L('선의 높이와 모양이 이 움직임에서 정해진다.', 'This motion sets the height and shape of the wire.'), L('기판 단자에 물고기 꼬리 모양의 자국이 남는다.', 'A fishtail-shaped mark is left on the substrate lead.'), L('남은 꼬리가 다음 볼의 재료가 된다.', 'The remaining tail becomes the next ball.')][+s.m],
    draw(g, W, H, s, t, P) {
      const m = +s.m, u = ease(clamp(cyc(t, 2.4) * 1.4, 0, 1)), base = H - 46, ax = W * 0.24, bx = W * 0.76, dieY = base - 44, subY = base - 8;
      rect(g, 14, base - 8, W - 28, 18, P.ok, 0.35); rect(g, ax - 56, dieY, 112, 36, SI, 0.75); rect(g, ax - 20, dieY - 4, 40, 5, metal); rect(g, bx - 24, subY - 4, 48, 5, metal);
      const loop = (k) => { const pts = []; for (let i = 0; i <= 30 * k; i++) { const v = i / 30, x = mix(ax, bx, v), y = mix(dieY - 12, subY - 5, v) - Math.sin(Math.PI * Math.pow(v, 0.65)) * 56; pts.push([x, y]); } return pts; };
      let tipx = ax, tipy = dieY - 40;
      if (m === 0) { tipy = dieY - 48; } else if (m === 1) { tipy = mix(dieY - 48, dieY - 12, u); } else if (m === 2) { const p = loop(u); const e = p[p.length - 1] || [ax, dieY - 12]; ln(g, p, AU, 3); tipx = e[0]; tipy = e[1]; } else if (m === 3) { ln(g, loop(1), AU, 3); tipx = bx; tipy = subY - 6 - (1 - u) * 16; } else { ln(g, loop(1), AU, 3); tipx = bx + u * 16; tipy = subY - 8 - u * 34; ln(g, [[tipx, tipy], [tipx, tipy + 9]], AU, 3); }
      if (m >= 1 || u > 0.95) { if (m >= 1) oval(g, ax, dieY - 8, m === 1 ? 7 + 5 * u : 12, m === 1 ? 7 - 2.5 * u : 4.5, AU); }
      area(g, [[tipx - 4, tipy], [tipx - 12, tipy - 44], [tipx + 12, tipy - 44], [tipx + 4, tipy]], P.sub, 0.85); ln(g, [[tipx, tipy - 44], [tipx, tipy - 62]], AU, 2);
      if (m === 0) { ln(g, [[tipx, tipy], [tipx, tipy + 6]], AU, 2.5); disc(g, tipx, tipy + 8 + u * 3, 2 + u * 5, AU); if (u < 0.8) { ln(g, [[tipx + 24, tipy + 20], [tipx + 12, tipy + 12], [tipx + 18, tipy + 14], [tipx + 7, tipy + 9]], P.e, 2); } }
      if (m === 1 && u > 0.6) for (let i = -1; i <= 1; i += 2) { const j = Math.sin(t * 40) * 3; arw(g, ax + i * 22 - j, dieY - 10, ax + i * 34 + j, dieY - 10, P.p, 1.6); }
      tx(g, L('캐필러리', 'Capillary'), tipx + 20, tipy - 34, { c: P.sub, s: 11, w: 800 }); tx(g, L('칩', 'Die'), ax, dieY + 23, { c: '#fff', s: 11.5, w: 800, a: 'center' }); tx(g, L('기판', 'Substrate'), bx, base + 26, { c: P.sub, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 와이어 2. 본딩 조건의 창 ==========
  const energy = (s) => s.us * (0.5 + s.f / 100) * (0.6 + s.T / 500);
  const verdict = (s) => { const e = energy(s); return e < 45 ? 0 : e > 95 || s.f > 85 ? 2 : 1; };
  REG['wire-window'] = {
    title: () => L('모자라면 안 붙고 지나치면 깨진다', 'Too little fails to bond, too much cracks'), h: () => 250, st: { f: 45, us: 60, T: 175 },
    ctl: [{ k: 'us', n: () => L('초음파 출력 (상대값)', 'Ultrasonic power (relative)'), min: 10, max: 120, step: 5, f: (s) => String(s.us) }, { k: 'f', n: () => L('누르는 힘 (상대값)', 'Bond force (relative)'), min: 10, max: 100, step: 5, f: (s) => String(s.f) }, { k: 'T', n: () => L('가열 온도', 'Stage temperature'), min: 25, max: 250, step: 25, f: (s) => s.T + ' °C' }],
    auto(s, t) { s.us = Math.round(mix(15, 110, wave(t, 13)) / 5) * 5; s.f = 45; s.T = cyc(t, 26) < 0.5 ? 175 : 25; },
    read(s) { return [[L('판정 (모형)', 'Verdict (model)'), [L('미접합·볼 들림', 'Non-stick / lift'), L('적정', 'Good'), L('패드 손상', 'Pad damage')][verdict(s)]]]; },
    say: (s) => (verdict(s) === 0 ? L('산화막이 덜 깨져 두 금속이 닿지 못한다.', 'The oxide is not broken, so the metals never meet.') : verdict(s) === 2 ? L('볼이 지나치게 눌리고 패드 아래 절연막에 금이 간다.', 'The ball is crushed and the dielectric under the pad cracks.') : L('산화막이 깨지고 새 금속면이 맞붙는다.', 'The oxide breaks and fresh metal surfaces join.')),
    draw(g, W, H, s, t, P) {
      const x0 = 40, x1 = W - 14, y0 = 14, y1 = H - 36, nx = 22, ny = 12, col = [P.sub, P.ok, P.p];
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const us = 10 + (i + 0.5) / nx * 110, f = 10 + (j + 0.5) / ny * 90, v = verdict({ us, f, T: s.T }); rect(g, x0 + i * (x1 - x0) / nx, y1 - (j + 1) * (y1 - y0) / ny, (x1 - x0) / nx - 1, (y1 - y0) / ny - 1, col[v], v === 1 ? 0.5 : 0.24); }
      axes(g, x0, y0, x1, y1, P); const X = x0 + (s.us - 10) / 110 * (x1 - x0), Y = y1 - (s.f - 10) / 90 * (y1 - y0); disc(g, X, Y, 8, P.bg); disc(g, X, Y, 5.5, col[verdict(s)]);
      tx(g, L('초음파 출력 →', 'Ultrasonic power →'), x1, y1 + 16, { c: P.sub, s: 11, w: 800, a: 'right' }); tx(g, L('힘 ↑', 'Force ↑'), 6, y0 + 10, { c: P.sub, s: 11, w: 800 });
      tx(g, L('회색: 미접합, 초록: 적정, 빨강: 손상', 'Gray: no bond, green: good, red: damage'), W / 2, H - 4, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 와이어 3. 금속간 화합물의 성장 ==========
  const IM = { au: { k: 1, n: () => L('금 선', 'Gold wire') }, cu: { k: 0.12, n: () => L('구리 선', 'Copper wire') } };
  const imc = (m, T, h) => 5 * IM[m].k * Math.sqrt(h / 1000 * Math.exp(0.7 / KB * (1 / 448 - 1 / (T + 273))));   // μm. 175 °C 1,000 h에 금 선 5 μm
  REG['wire-imc'] = {
    title: () => L('화합물 층은 시간의 제곱근으로 자란다', 'The compound grows with the square root of time'), h: () => 250, st: { T: 175, h: 500 },
    ctl: [{ k: 'T', n: () => L('보관 온도', 'Storage temperature'), min: 125, max: 200, step: 5, f: (s) => s.T + ' °C' }, { k: 'h', n: () => L('지난 시간', 'Time'), min: 0, max: 2000, step: 50, f: (s) => s.h.toLocaleString('en-US') + L('시간', ' h') }],
    auto(s, t) { s.T = 175; s.h = Math.round(mix(0, 2000, cyc(t, 10)) / 50) * 50; },
    read(s) { return [[L('금 선의 화합물 (모형)', 'Au-Al layer (model)'), imc('au', s.T, s.h).toFixed(1) + ' μm'], [L('구리 선의 화합물 (모형)', 'Cu-Al layer (model)'), imc('cu', s.T, s.h).toFixed(1) + ' μm']]; },
    say: (s) => (imc('au', s.T, s.h) < 1 ? L('얇은 화합물 층은 접합이 이루어졌다는 표시이다.', 'A thin compound layer shows that the bond formed.') : L('금 선에서는 층이 두꺼워지며 빈틈이 생길 수 있고, 구리 선은 훨씬 느리다.', 'With gold the layer thickens and voids can form; copper is far slower.')),
    draw(g, W, H, s, t, P) {
      const cols = [AU, CU];
      ['au', 'cu'].forEach((m, i) => { const cx = W * (i ? 0.75 : 0.25), py = 94, th = clamp(imc(m, s.T, s.h) * 2.8, 0.6, 26); rect(g, cx - 58, py, 116, 26, metal); oval(g, cx, py - th - 17, 40, 20, cols[i]); rect(g, cx - 40, py - th - 4, 80, th + 4, P.ac, 0.85);
        const nv = m === 'au' ? Math.floor(clamp((imc(m, s.T, s.h) - 2) * 2.4, 0, 12)) : 0; for (let k = 0; k < nv; k++) disc(g, cx - 34 + hsh(k) * 68, py - th - 3 + hsh(k + 7) * 3, 1.8 + hsh(k + 3) * 2, P.bg);
        tx(g, IM[m].n(), cx, 20, { c: cols[i], s: 12, w: 800, a: 'center' }); tx(g, L('알루미늄 패드', 'Al pad'), cx, py + 18, { c: '#0f172a', s: 10.5, w: 800, a: 'center' }); });
      const x0 = 44, x1 = W - 14, y0 = 138, y1 = H - 22, X = (h) => x0 + h / 2000 * (x1 - x0), Y = (v) => y1 - clamp(v / 12, 0, 1) * (y1 - y0);
      axes(g, x0, y0, x1, y1, P); ['au', 'cu'].forEach((m, i) => { const p = []; for (let h = 0; h <= 2000; h += 40) p.push([X(h), Y(imc(m, s.T, h))]); ln(g, p, cols[i], 2.2); disc(g, X(s.h), Y(imc(m, s.T, s.h)), 4.5, cols[i]); });
      tx(g, '12 μm', x0 - 3, y0 + 8, { c: P.sub, s: 10.5, a: 'right' }); [0, 1000, 2000].forEach((h) => tx(g, h.toLocaleString('en-US') + ' h', X(h), y1 + 14, { c: P.sub, s: 10.5, a: h === 0 ? 'left' : h === 2000 ? 'right' : 'center' }));
    }
  };

  // ========== 몰딩 1. 두 방식 ==========
  REG['mold-flow'] = {
    title: () => L('흘려 넣는가, 담그는가', 'Push it through, or dip into it'), h: () => 240, st: { m: 'tr', v: 1 },
    ctl: [{ k: 'm', seg: [['tr', () => L('트랜스퍼', 'Transfer')], ['co', () => L('컴프레션', 'Compression')]] }, { k: 'v', n: () => L('채우는 속도 (상대값)', 'Fill speed (relative)'), min: 0.5, max: 2, step: 0.1, f: (s) => s.v.toFixed(1) + L('배', '×') }],
    auto(s, t) { s.m = cyc(t, 12) < 0.5 ? 'tr' : 'co'; s.v = 1; },
    read(s) { const sw = s.m === 'tr' ? 6 * s.v : 0.8 * s.v; return [[L('와이어 쓸림 (모형)', 'Wire sweep (model)'), sw.toFixed(1) + '%'], [L('수지의 옆 흐름', 'Sideways flow'), s.m === 'tr' ? L('김', 'Long') : L('거의 없음', 'Almost none')]]; },
    say: (s) => (s.m === 'tr' ? L('입구에서 밀려온 수지가 와이어를 흐르는 쪽으로 민다.', 'Resin from the gate pushes the wires downstream.') : L('녹여 둔 수지에 천천히 담가 와이어가 거의 밀리지 않는다.', 'Lowering slowly into molten resin barely moves the wires.')),
    draw(g, W, H, s, t, P) {
      const x0 = 20, x1 = W - 20, y0 = 34, base = H - 46, u = clamp(cyc(t, 6 / (s.m === 'tr' ? s.v : 1)) * 1.35, 0, 1), tr = s.m === 'tr';
      box(g, x0, y0, x1 - x0, base - y0, P.sub, 2); rect(g, x0, base, x1 - x0, 10, P.ok, 0.5);
      const front = tr ? mix(x0, x1, u) : x1, level = tr ? y0 : mix(base - 14, y0 + 6, u);
      if (tr) rect(g, x0, y0, front - x0, base - y0, EMC, 0.55); else rect(g, x0, level, x1 - x0, base - level, EMC, 0.55);
      const n = narrow(W) ? 3 : 5, cw = (x1 - x0) / n;
      for (let i = 0; i < n; i++) { const cx = x0 + cw * (i + 0.5), hw = Math.min(30, cw * 0.28), hit = tr ? clamp((front - cx) / cw, 0, 1) : clamp((base - level - 30) / 40, 0, 1), sweep = hit * (tr ? 15 * s.v : 2);
        rect(g, cx - hw, base - 18, hw * 2, 18, SI);
        for (let k = -1; k <= 1; k += 2) { const a = cx + k * (hw - 5), b = cx + k * (hw + 16); ln(g, [[a, base - 18], [mix(a, b, 0.4) + sweep, base - 54], [b, base - 2]], AU, 2); } }
      if (tr) { arw(g, x0 - 16, base - 20, x0 + 8, base - 20, P.p, 3); tx(g, L('입구', 'Gate'), x0, y0 - 8, { c: P.p, s: 11.5, w: 800 }); }
      else { arw(g, W / 2, y0 - 26, W / 2, y0 - 4, P.p, 3); tx(g, L('눌러서 담금', 'Lowered in'), W / 2 + 10, y0 - 12, { c: P.p, s: 11.5, w: 800 }); }
      tx(g, L('보기 쉽게 기판을 아래에 둠', 'Substrate drawn at the bottom for clarity'), W / 2, H - 8, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 몰딩 2. 점도의 시간 변화 ==========
  const cure = (T) => { const k = Math.exp(0.75 / KB * (1 / 448 - 1 / (T + 273))) / 55, n0 = 20 * Math.exp(0.9 / KB * (1 / (T + 273) - 1 / 448)), ag = 0.55, pts = []; let a = 0, gel = null; for (let s = 0; s <= 90; s += 1) { const warm = 1 + 12 * Math.exp(-s / 4); const eta = a < ag ? n0 * warm * Math.pow(ag / (ag - a), 1.5 + a) : 1e6; pts.push([s, eta]); if (a >= ag && gel === null) gel = s; for (let i = 0; i < 10; i++) a += 0.1 * k * Math.pow(1 - a, 1.5) * (0.35 + a); } return { pts, gel }; };
  REG['mold-cure'] = {
    title: () => L('묽어졌다가 다시 걸쭉해진다', 'It thins, then thickens again'), h: () => 240, st: { T: 175 },
    ctl: [{ k: 'T', n: () => L('금형 온도', 'Mold temperature'), min: 160, max: 190, step: 5, f: (s) => s.T + ' °C' }],
    auto(s, t) { s.T = Math.round(mix(160, 190, wave(t, 14)) / 5) * 5; },
    read(s) { const c = cure(s.T), mn = Math.min(...c.pts.map((p) => p[1])), win = c.pts.filter((p) => p[1] < mn * 3).length; return [[L('가장 묽을 때 (모형)', 'Lowest viscosity (model)'), num(mn) + ' Pa·s'], [L('채울 수 있는 시간', 'Fill window'), win + L('초', ' s')], [L('굳기 시작 (겔화)', 'Gel time'), c.gel === null ? L('90초 이상', 'Over 90 s') : c.gel + L('초', ' s')]]; },
    say: (s) => (s.T >= 180 ? L('온도가 높으면 더 묽어지지만 채울 시간이 짧다.', 'Hotter is runnier, but the window to fill is short.') : s.T <= 165 ? L('시간은 넉넉하지만 걸쭉해 와이어가 더 밀린다.', 'More time, but thicker resin pushes the wires harder.') : L('녹으며 묽어지다가 반응이 진행되며 급히 굳는다.', 'It thins as it melts, then sets quickly as the reaction runs.')),
    draw(g, W, H, s, t, P) {
      const x0 = 44, x1 = W - 14, y0 = 16, y1 = H - 34, X = (v) => x0 + v / 90 * (x1 - x0), Y = (e) => y1 - clamp((Math.log10(e) - 0.8) / 2.7, 0, 1) * (y1 - y0);
      axes(g, x0, y0, x1, y1, P); [10, 100, 1000].forEach((v) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 1); tx(g, String(v), x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      const line = (T, col, w) => { ln(g, cure(T).pts.filter((p) => p[1] < 3000).map((p) => [X(p[0]), Y(p[1])]), col, w); };
      line(175, P.sub, 1.2); line(s.T, P.p, 2.8); tx(g, L('회색: 175 °C', 'Gray: 175 °C'), x0 + 8, y1 - 6, { c: P.sub, s: 11, w: 800 });
      const c = cure(s.T); if (c.gel !== null) { ln(g, [[X(c.gel), y0], [X(c.gel), y1]], P.ink, 1.2, [4, 4]); tx(g, L('겔화', 'Gel'), X(c.gel) - 5, y0 + 10, { c: P.ink, s: 11, w: 800, a: 'right' }); }
      const now = Math.floor(cyc(t, 6) * 90), p = c.pts[now]; if (p && p[1] < 3000) disc(g, X(p[0]), Y(p[1]), 5, P.p);
      [0, 30, 60, 90].forEach((v) => tx(g, String(v), X(v), y1 + 13, { c: P.sub, s: 10.5, a: 'center' })); tx(g, L('시간 (초)', 'Time (s)'), x1, y1 + 28, { c: P.sub, s: 11, a: 'right' }); tx(g, 'Pa·s', 6, y0 - 2, { c: P.sub, s: 10.5, w: 800 });
    }
  };

  // ========== 몰딩 3. 필러 비율 ==========
  const vf = (w) => (w / 2.2) / (w / 2.2 + (1 - w) / 1.2), cteM = (w) => vf(w) * 0.5 + (1 - vf(w)) * 60, vis = (w) => Math.pow(1 - vf(w) / 0.86, -2.15);
  REG['mold-filler'] = {
    title: () => L('실리카를 늘리면 덜 늘어나고 덜 흐른다', 'More silica: less expansion, less flow'), h: () => 230, st: { w: 80 },
    ctl: [{ k: 'w', n: () => L('실리카 비율 (무게)', 'Silica content (by weight)'), min: 60, max: 90, step: 1, f: (s) => s.w + '%' }],
    auto(s, t) { s.w = Math.round(mix(60, 90, wave(t, 13))); },
    read(s) { const w = s.w / 100; return [[L('부피 비율', 'By volume'), Math.round(vf(w) * 100) + '%'], [L('열팽창 계수 (모형)', 'CTE (model)'), cteM(w).toFixed(1) + ' ppm/°C'], [L('점도 배수 (모형)', 'Viscosity factor (model)'), num(vis(w)) + L('배', '×')]]; },
    say: (s) => (s.w < 72 ? L('흐르기는 좋지만 실리콘과의 팽창 차이가 크다.', 'It flows well, but expands far more than silicon.') : s.w < 86 ? L('팽창이 기판과 가까워지고 점도는 가파르게 오른다.', 'Expansion nears the substrate while viscosity climbs steeply.') : L('팽창은 작지만 좁은 틈과 와이어 사이를 채우기 어렵다.', 'Expansion is low, but narrow gaps become hard to fill.')),
    draw(g, W, H, s, t, P) {
      const x0 = 40, x1 = W - 46, y0 = 36, y1 = H - 34, X = (w) => x0 + (w - 60) / 30 * (x1 - x0), Yc = (v) => y1 - v / 35 * (y1 - y0), Yv = (v) => y1 - clamp(Math.log10(v) / 4, 0, 1) * (y1 - y0);
      axes(g, x0, y0, x1, y1, P); ln(g, [[x1, y0], [x1, y1]], P.line, 1);
      const a = [], b = []; for (let w = 60; w <= 90; w++) { a.push([X(w), Yc(cteM(w / 100))]); b.push([X(w), Yv(vis(w / 100))]); } ln(g, a, P.n, 2.4); ln(g, b, P.p, 2.4);
      ln(g, [[x0, Yc(2.6)], [x1, Yc(2.6)]], P.sub, 1.2, [4, 4]); tx(g, L('실리콘', 'Silicon'), x0 + 4, Yc(2.6) - 5, { c: P.sub, s: 10.5, w: 800 });
      disc(g, X(s.w), Yc(cteM(s.w / 100)), 5, P.n); disc(g, X(s.w), Yv(vis(s.w / 100)), 5, P.p);
      tx(g, L('팽창 ppm', 'CTE ppm'), 4, 14, { c: P.n, s: 11, w: 800 }); tx(g, L('점도 배수', 'Viscosity ×'), W - 4, 14, { c: P.p, s: 11, w: 800, a: 'right' });
      [0, 15, 30].forEach((v) => tx(g, String(v), x0 - 5, Yc(v) + 4, { c: P.sub, s: 10.5, a: 'right' })); [1, 100, 10000].forEach((v) => tx(g, v >= 10000 ? L('1만', '10k') : String(v), x1 + 5, Yv(v) + 4, { c: P.sub, s: 10.5 }));
      [60, 70, 80, 90].forEach((w) => tx(g, w + '%', X(w), y1 + 13, { c: P.sub, s: 10.5, a: 'center' }));
    }
  };

  // ========== 방열 1. 직렬 열 저항 ==========
  const parts = (s) => [[() => L('칩', 'Die'), 0.033], [() => 'TIM1', s.blt * 1e-6 / (s.k * 1e-4) + 0.02], [() => L('덮개', 'Lid'), 0.05], [() => 'TIM2', 0.06], [() => L('방열판→공기', 'Sink to air'), s.hs]];
  const tj = (s) => 40 + s.P * parts(s).reduce((a, p) => a + p[1], 0);
  REG['heat-chain'] = {
    title: () => L('열은 저항을 하나씩 지나 나간다', 'Heat crosses one resistance after another'), h: () => 250, st: { P: 100, blt: 50, k: 3, hs: 0.2 },
    ctl: [{ k: 'P', n: () => L('소비 전력', 'Power'), min: 10, max: 200, step: 10, f: (s) => s.P + ' W' }, { k: 'blt', n: () => L('TIM1 두께', 'TIM1 thickness'), min: 20, max: 150, step: 10, f: (s) => s.blt + ' μm' }, { k: 'k', n: () => L('TIM1 열전도도', 'TIM1 conductivity'), min: 2, max: 30, step: 1, f: (s) => s.k + ' W/m·K' }, { k: 'hs', n: () => L('방열판의 열 저항', 'Heat sink resistance'), min: 0.1, max: 0.4, step: 0.05, f: (s) => s.hs.toFixed(2) + ' K/W' }],
    auto(s, t) { s.P = 100; s.k = 3; s.hs = 0.2; s.blt = Math.round(mix(30, 140, wave(t, 14)) / 10) * 10; },
    read(s) { const all = parts(s).reduce((a, p) => a + p[1], 0); return [[L('칩 온도 (모형)', 'Junction temp (model)'), tj(s).toFixed(0) + ' °C'], [L('전체 열 저항', 'Total resistance'), all.toFixed(2) + ' K/W'], [L('TIM1의 몫', 'Share of TIM1'), Math.round(parts(s)[1][1] / all * 100) + '%']]; },
    say: (s) => (tj(s) > 105 ? L('칩 온도가 한계를 넘는다. 실제 칩은 그 전에 속도를 낮춘다.', 'Over the limit. A real chip would slow itself first.') : L('온도 차는 전력에 열 저항의 합을 곱한 값이다. 주위는 40 °C.', 'The rise is power times total resistance. Ambient 40 °C.')),
    draw(g, W, H, s, t, P) {
      const ps = parts(s), all = ps.reduce((a, p) => a + p[1], 0), x0 = 36, x1 = W - 14, y0 = 20, y1 = H - 56, Tm = Math.max(140, tj(s) + 10), Y = (T) => y1 - (T - 40) / (Tm - 40) * (y1 - y0), cols = [SI, P.p, P.ac, P.e, P.n];
      axes(g, x0, y0, x1, y1, P); ln(g, [[x0, Y(105)], [x1, Y(105)]], P.p, 1.2, [4, 4]); tx(g, '105 °C', x1, Y(105) - 5, { c: P.p, s: 10.5, w: 800, a: 'right' });
      let x = x0, T = tj(s); ps.forEach((p, i) => { const w = p[1] / all * (x1 - x0), T2 = T - s.P * p[1]; area(g, [[x, y1], [x, Y(T)], [x + w, Y(T2)], [x + w, y1]], cols[i], 0.4); ln(g, [[x, Y(T)], [x + w, Y(T2)]], cols[i], 2.4); x += w; T = T2; });
      disc(g, x0, Y(tj(s)), 5, P.p); for (let i = 0; i < 4; i++) { const v = (t * 0.3 + i / 4) % 1; disc(g, mix(x0, x1, v), y1 - 7, 2.6, P.p, 0.8); }
      tx(g, tj(s).toFixed(0) + ' °C', x0 + 8, Y(tj(s)) - 6, { c: P.ink, s: 11.5, w: 800 }); tx(g, '40 °C', x0 - 5, y1 + 4, { c: P.sub, s: 10.5, a: 'right' });
      let kx = 10, ky = H - 30; ps.forEach((p, i) => { const name = p[0](), wd = 22 + name.length * (narrow(W) ? 9 : 10); if (kx + wd > W - 6) { kx = 10; ky += 18; } rect(g, kx, ky - 8, 9, 9, cols[i]); tx(g, name, kx + 13, ky, { c: P.sub, s: 11, w: 800 }); kx += wd; });
    }
  };

  // ========== 방열 2. 시간에 따른 온도 ==========
  const ST = [[0.06, 0.004], [0.25, 1], [0.2, 80]];
  const zth = (sec) => ST.reduce((a, p) => a + p[0] * (1 - Math.exp(-sec / p[1])), 0);
  const tstr = (v) => (v < 1 ? Math.round(v * 1000) + ' ms' : v < 100 ? v.toFixed(v < 10 ? 1 : 0) + L('초', ' s') : Math.round(v / 60) + L('분', ' min'));
  REG['heat-time'] = {
    title: () => L('짧은 전력은 방열판까지 가지 않는다', 'A short burst never reaches the heat sink'), h: () => 240, st: { P: 100, e: -1 },
    ctl: [{ k: 'e', n: () => L('전력을 거는 시간', 'Duration of the load'), min: -3, max: 2.7, step: 0.1, f: (s) => tstr(Math.pow(10, s.e)) }, { k: 'P', n: () => L('전력', 'Power'), min: 20, max: 300, step: 10, f: (s) => s.P + ' W' }],
    auto(s, t) { s.e = Math.round(mix(-3, 2.7, wave(t, 16)) * 10) / 10; s.P = 100; },
    read(s) { const z = zth(Math.pow(10, s.e)); return [[L('온도 상승 (모형)', 'Temperature rise (model)'), (s.P * z).toFixed(1) + ' K'], [L('그때의 열 임피던스', 'Thermal impedance'), z.toFixed(3) + ' K/W']]; },
    say: (s) => (s.e < -1.5 ? L('열이 아직 칩 안에 머물러 칩의 열용량이 받아 낸다.', 'Heat is still inside the die, absorbed by its heat capacity.') : s.e < 1 ? L('접합 재료와 덮개까지 열이 퍼진다.', 'Heat spreads into the interface material and lid.') : L('방열판까지 데워져 정상 상태의 열 저항에 가까워진다.', 'The sink warms up and the steady resistance is reached.')),
    draw(g, W, H, s, t, P) {
      const x0 = 40, x1 = W - 14, y0 = 20, y1 = H - 34, X = (e) => x0 + (e + 3) / 5.7 * (x1 - x0), Y = (z) => y1 - z / 0.55 * (y1 - y0);
      axes(g, x0, y0, x1, y1, P); [0.25, 0.5].forEach((v) => { ln(g, [[x0, Y(v)], [x1, Y(v)]], P.line, 1); tx(g, v.toFixed(2), x0 - 5, Y(v) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      const p = []; for (let e = -3; e <= 2.71; e += 0.1) p.push([X(e), Y(zth(Math.pow(10, e)))]); area(g, [[x0, y1], ...p, [x1, y1]], P.p, 0.1); ln(g, p, P.p, 2.4);
      disc(g, X(s.e), Y(zth(Math.pow(10, s.e))), 5.5, P.p); ln(g, [[X(s.e), Y(zth(Math.pow(10, s.e)))], [X(s.e), y1]], P.ink, 1, [4, 4]);
      [[-3, '1 ms'], [-1, '0.1 s'], [0, '1 s'], [2, '100 s']].forEach(([e, n]) => tx(g, n, X(e), y1 + 14, { c: P.sub, s: 10.5, a: e === -3 ? 'left' : 'center' })); tx(g, 'K/W', 6, y0 - 4, { c: P.sub, s: 11, w: 800 });
      tx(g, L('칩', 'Die'), X(-2.4), y0 + 12, { c: P.sub, s: 11, w: 800, a: 'center' }); tx(g, L('덮개', 'Lid'), X(-0.2), y0 + 12, { c: P.sub, s: 11, w: 800, a: 'center' }); tx(g, L('방열판', 'Sink'), X(1.9), y0 + 12, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 플립칩 1. 열팽창 차이와 전단 변형 ==========
  const gam = (s) => 14.4e-6 * s.dT * (s.d * 1e-3) / (s.h * 1e-6) * (s.uf === 'y' ? 0.25 : 1), life = (s) => 5 / Math.pow(gam(s), 2);
  REG['flip-cte'] = {
    title: () => L('모서리 범프가 가장 많이 비틀린다', 'Corner bumps are twisted the most'), h: () => 240, st: { d: 7, h: 80, dT: 100, uf: 'n' },
    ctl: [{ k: 'uf', seg: [['n', () => L('언더필 없음', 'No underfill')], ['y', () => L('언더필 있음', 'Underfilled')]] }, { k: 'd', n: () => L('중심에서의 거리', 'Distance from center'), min: 1, max: 12, step: 1, f: (s) => s.d + ' mm' }, { k: 'h', n: () => L('범프 높이', 'Bump height'), min: 40, max: 120, step: 10, f: (s) => s.h + ' μm' }, { k: 'dT', n: () => L('온도 변화폭', 'Temperature swing'), min: 40, max: 150, step: 10, f: (s) => s.dT + ' °C' }],
    auto(s, t) { s.d = 7; s.h = 80; s.dT = 100; s.uf = cyc(t, 12) < 0.5 ? 'n' : 'y'; },
    read(s) { return [[L('전단 변형률 (모형)', 'Shear strain (model)'), (gam(s) * 100).toFixed(1) + '%'], [L('온도 순환 수명 (모형)', 'Thermal cycle life (model)'), Math.round(life(s)).toLocaleString('en-US') + L('회', ' cycles')]]; },
    say: (s) => (s.uf === 'y' ? L('언더필이 힘을 접합면 전체로 나눠 범프의 변형이 줄어든다.', 'Underfill spreads the load over the whole joint, easing the bumps.') : L('변형은 팽창 차이 × 온도 폭 × 거리를 높이로 나눈 값이다.', 'Strain is expansion mismatch × swing × distance over height.')),
    draw(g, W, H, s, t, P) {
      const ph = Math.sin(t * 1.8), cx = W / 2, cw = Math.min(W - 70, 420), yc = 58, hh = 20 + s.h * 0.45, ys = yc + 26 + hh, push = ph * clamp(gam(s) * 130, 0, 30), warm = ph > 0;
      rect(g, cx - cw / 2, yc, cw, 26, SI, 0.85); rect(g, cx - cw / 2 - 22 - push, ys, cw + 44 + 2 * push, 24, P.ok, 0.55);
      if (s.uf === 'y') rect(g, cx - cw / 2 - 6, yc + 26, cw + 12, hh, P.ac, 0.28);
      for (let i = -3; i <= 3; i++) { const u = i / 3, x = cx + u * (cw / 2 - 18), off = push * u * (s.d / 7), hot = Math.abs(off) > 9; area(g, [[x - 9, yc + 26], [x + 9, yc + 26], [x + 9 + off, ys], [x - 9 + off, ys]], hot ? P.p : metal); }
      tx(g, L('칩 (2.6 ppm/°C)', 'Die (2.6 ppm/°C)'), cx, yc + 17, { c: '#fff', s: 11.5, w: 800, a: 'center' }); tx(g, L('유기 기판 (약 17 ppm/°C)', 'Organic substrate (~17 ppm/°C)'), cx, ys + 42, { c: P.sub, s: 11.5, w: 800, a: 'center' });
      tx(g, warm ? L('가열: 기판이 더 늘어남', 'Heating: substrate grows more') : L('냉각: 기판이 더 줄어듦', 'Cooling: substrate shrinks more'), cx, 22, { c: warm ? P.p : P.n, s: 12, w: 800, a: 'center' });
      tx(g, L('변형은 과장해 그림', 'Strain exaggerated'), cx, H - 6, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 플립칩 2. 리플로우 ==========
  const prof = [[0, 25], [60, 150], [150, 190], [200, 245], [215, 245], [300, 60]];
  const tp = (x) => { for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return mix(prof[i - 1][1], prof[i][1], (x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0])); return 60; };
  const t1 = 174.5, t2 = 213 + (245 - 217) / (245 - 60) * 85 + 2;
  REG['flip-reflow'] = {
    title: () => L('녹은 솔더가 칩을 제자리로 끈다', 'Molten solder pulls the die into place'), h: () => 260, st: { sec: 0 },
    ctl: [{ k: 'sec', n: () => L('지난 시간', 'Elapsed time'), min: 0, max: 300, step: 5, f: (s) => s.sec + L('초', ' s') }],
    auto(s, t) { s.sec = Math.round(cyc(t, 12) * 60) * 5; },
    read(s) { const T = tp(s.sec); return [[L('온도 (모형)', 'Temperature (model)'), Math.round(T) + ' °C'], [L('솔더의 상태', 'Solder state'), T >= 217 ? L('녹음', 'Molten') : s.sec > 200 ? L('굳음', 'Solidified') : L('고체', 'Solid')]]; },
    say: (s) => (tp(s.sec) >= 217 ? L('표면 장력이 가장 작은 표면적을 만들며 어긋남을 바로잡는다.', 'Surface tension minimizes area and corrects the offset.') : s.sec < 150 ? L('천천히 데워 플럭스를 활성화하고 온도를 고르게 맞춘다.', 'Slow heating activates the flux and evens out temperature.') : s.sec > 200 ? L('식으며 솔더가 굳어 접합이 완성된다.', 'On cooling the solder freezes and the joint is done.') : L('녹는점 직전이다.', 'Just below the melting point.')),
    draw(g, W, H, s, t, P) {
      const T = tp(s.sec), molten = T >= 217, off = 26 * (s.sec < 190 ? 1 : s.sec > 215 ? 0 : 1 - ease((s.sec - 190) / 25)), x0 = 42, x1 = W - 14, y0 = 14, y1 = 112, X = (v) => x0 + v / 300 * (x1 - x0), Y = (v) => y1 - (v - 20) / 240 * (y1 - y0);
      axes(g, x0, y0, x1, y1, P); ln(g, [[x0, Y(217)], [x1, Y(217)]], P.p, 1.2, [4, 4]); tx(g, '217 °C', x0 - 4, Y(217) + 4, { c: P.p, s: 10.5, a: 'right' }); ln(g, prof.map((p) => [X(p[0]), Y(p[1])]), P.ink, 2); disc(g, X(s.sec), Y(T), 5.5, P.p);
      const cx = W / 2, cw = Math.min(250, W - 80), ys = H - 44;
      rect(g, cx - cw / 2 - 20, ys, cw + 40, 18, P.ok, 0.55); rect(g, cx - cw / 2 + off, ys - 50, cw, 24, SI, 0.85);
      for (let i = 0; i < 5; i++) { const bx = cx - cw / 2 + (i + 0.5) * cw / 5; rect(g, bx - 11, ys - 3, 22, 4, CU); rect(g, bx - 11 + off, ys - 27, 22, 4, CU); if (!molten && s.sec < 190) { disc(g, bx + off, ys - 13, 10, metal); continue; } g.beginPath(); g.moveTo(bx - 9 + off, ys - 23); g.quadraticCurveTo(bx + off / 2 - 18, ys - 13, bx - 9, ys - 3); g.lineTo(bx + 9, ys - 3); g.quadraticCurveTo(bx + off / 2 + 18, ys - 13, bx + 9 + off, ys - 23); g.closePath(); g.fillStyle = molten ? P.p : metal; g.fill(); }
      tx(g, L('칩', 'Die'), cx + off, ys - 34, { c: '#fff', s: 11.5, w: 800, a: 'center' }); tx(g, L('기판', 'Substrate'), cx, H - 8, { c: P.sub, s: 11.5, w: 800, a: 'center' });
    }
  };

  // ========== 플립칩 3. 간격과 단락 ==========
  const spread = (s) => (s.m === 'ball' ? 0.55 * s.p * 1.25 * Math.sqrt(s.v) : 0.5 * s.p * 1.06 * Math.pow(s.v, 0.25));
  REG['flip-bridge'] = {
    title: () => L('간격이 좁으면 솔더끼리 붙는다', 'At tight pitch the solder joins up'), h: () => 220, st: { m: 'ball', p: 130, v: 1 },
    ctl: [{ k: 'm', seg: [['ball', () => L('솔더 범프', 'Solder bump')], ['pil', () => L('구리 필러', 'Cu pillar')]] }, { k: 'p', n: () => L('범프 간격', 'Bump pitch'), min: 40, max: 150, step: 5, f: (s) => s.p + ' μm' }, { k: 'v', n: () => L('솔더 양 (상대값)', 'Solder volume (relative)'), min: 0.7, max: 2, step: 0.1, f: (s) => s.v.toFixed(1) + L('배', '×') }],
    auto(s, t) { s.m = cyc(t, 16) < 0.5 ? 'ball' : 'pil'; s.p = 100; s.v = Math.round(mix(1, 1.9, wave(t, 8)) * 10) / 10; },
    read(s) { const gap = s.p - spread(s); return [[L('녹았을 때의 폭 (모형)', 'Molten width (model)'), spread(s).toFixed(0) + ' μm'], [L('이웃과의 틈', 'Gap to neighbor'), gap > 8 ? gap.toFixed(0) + ' μm' : L('붙음', 'Bridged')]]; },
    say: (s) => (s.p - spread(s) <= 8 ? L('퍼진 솔더가 이웃과 만나 단락이 난다.', 'Spread solder meets its neighbor and shorts.') : s.m === 'pil' ? L('기둥은 녹지 않아 높이가 유지되고 옆으로 덜 퍼진다.', 'The pillar does not melt, keeping height and spreading less.') : L('솔더 전체가 녹으며 옆으로 퍼진다.', 'The whole bump melts and bulges sideways.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, sc = Math.min(1.5, (W - 40) / 320), pitch = s.p * sc, w = spread(s) * sc, ytop = 50, ybot = H - 52, br = s.p - spread(s) <= 8;
      rect(g, 14, ytop - 22, W - 28, 22, SI, 0.85); rect(g, 14, ybot, W - 28, 18, P.ok, 0.55);
      [-0.5, 0.5].forEach((k) => { const x = cx + k * pitch, pw = 0.46 * s.p * sc, col = br ? P.p : metal; if (s.m === 'ball') { rect(g, x - pw / 2, ytop, pw, 5, CU); rect(g, x - pw / 2, ybot - 5, pw, 5, CU); oval(g, x, (ytop + ybot) / 2, w / 2, (ybot - ytop) / 2 - 3, col); } else { const py = ybot - 30; rect(g, x - pw / 2, ytop, pw, py - ytop, CU); rect(g, x - pw / 2, ybot - 5, pw, 5, CU); oval(g, x, (py + ybot - 5) / 2, w / 2, (ybot - 5 - py) / 2 + 1, col); } });
      if (br) rect(g, cx - pitch / 2, (s.m === 'ball' ? (ytop + ybot) / 2 : ybot - 18) - 8, pitch, 16, P.p);
      tx(g, br ? L('단락', 'Short') : L('떨어져 있음', 'Separate'), cx, H - 8, { c: br ? P.p : P.ok, s: 12.5, w: 800, a: 'center' }); tx(g, L('칩', 'Die'), cx, ytop - 7, { c: '#fff', s: 11.5, w: 800, a: 'center' });
    }
  };
})();
