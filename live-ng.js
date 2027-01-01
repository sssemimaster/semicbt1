// 움직이는 그림: 차세대 소자 (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, hsh, tx, ln, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const box = (g, x, y, w, h, c, lw) => { g.strokeStyle = c; g.lineWidth = lw || 1.2; g.setLineDash([]); g.strokeRect(x, y, w, h); };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;
  const wave = (t, sec) => { const u = cyc(t, sec) * 2; return u < 1 ? u : 2 - u; };
  const snap = (v, step) => Math.round(v / step) * step;
  const pick = (t, sec, list) => list[Math.floor(cyc(t, sec * list.length) * list.length)];

  // ========== High-k: 같은 EOT에서의 게이트 누설 (직접 터널링 근사) ==========
  const KIL = 12.8, KHK = 4.2, IL = 0.5, KH = 20;
  const leakExp = (eot, m) => (m === '0' ? -KIL * eot : -KIL * IL - KHK * (eot - IL) * KH / 3.9);
  const lg10 = (e) => e / Math.LN10, REF = lg10(leakExp(1.2, '0'));
  const times = (v) => { if (v < 1e-6) return L('백만분의 1 미만', 'under 1/10⁶'); if (v >= 1) return L(v.toFixed(v < 10 ? 1 : 0) + '배', v.toFixed(v < 10 ? 1 : 0) + '×'); const r = 1 / v, n = Math.round(r >= 100 ? +r.toPrecision(2) : r); return L(n.toLocaleString('en-US') + '분의 1', '1/' + n.toLocaleString('en-US')); };
  REG['hk-leak'] = {
    title: () => L('같은 용량, 다른 두께', 'Same capacitance, different thickness'), h: () => 250, st: { e: 1.2, m: '1' },
    ctl: [{ k: 'm', seg: [['0', () => L('SiO₂만', 'SiO₂ only')], ['1', () => L('계면층 + HfO₂', 'Interface + HfO₂')]] }, { k: 'e', n: () => 'EOT', min: 0.7, max: 2, step: 0.1, f: (s) => s.e.toFixed(1) + ' nm' }],
    auto(s, t) { s.e = 1.2; s.m = pick(t, 4, ['0', '1']); },
    read(s) { const tk = s.m === '0' ? s.e : IL + (s.e - IL) * KH / 3.9; return [[L('실제 두께', 'Physical thickness'), tk.toFixed(1) + ' nm'], [L('누설 (SiO₂ 1.2 nm 대비)', 'Leakage vs 1.2 nm'), times(Math.pow(10, lg10(leakExp(s.e, s.m)) - REF))]]; },
    say: (s) => (s.m === '0' ? L('SiO₂는 0.2 nm 얇아질 때마다 누설이 약 10배가 된다.', 'With SiO₂, each 0.2 nm thinner means about 10× more leakage.') : L('막이 두꺼워져 같은 EOT에서도 누설이 크게 줄어든다.', 'The film is thicker, so leakage falls sharply at the same EOT.')),
    draw(g, W, H, s, t, P) {
      const lw = Math.min(W * 0.36, 180), k = 17, by = H - 34, x = 14, tIL = s.m === '0' ? s.e : IL, tHK = s.m === '0' ? 0 : (s.e - IL) * KH / 3.9;
      rect(g, x, by, lw, 22, P.soft); box(g, x, by, lw, 22, P.sub, 1); tx(g, L('실리콘', 'Silicon'), x + lw / 2, by + 15, { c: P.ink, s: 11, w: 800, a: 'center' });
      const h1 = tIL * k, h2 = tHK * k; rect(g, x, by - h1, lw, h1, P.n, 0.55); if (tHK) rect(g, x, by - h1 - h2, lw, h2, P.ac, 0.45);
      const top = by - h1 - h2; rect(g, x, top - 18, lw, 18, P.e, 0.85); tx(g, L('게이트', 'Gate'), x + lw / 2, top - 5, { c: '#fff', s: 11, w: 800, a: 'center' });
      if (tHK) tx(g, 'HfO₂ ' + tHK.toFixed(1) + ' nm', x + lw / 2, by - h1 - h2 / 2 + 4, { c: P.ink, s: 11, w: 800, a: 'center' });
      const npt = Math.round(lw / 14); for (let i = 0; i < npt; i++) { const hot = Math.pow(10, clamp(lg10(leakExp(s.e, s.m)) - REF, -4, 3)); if (hsh(i + 5) > clamp(hot * 0.5, 0.03, 1)) continue; const ph = (t * 0.6 + hsh(i)) % 1; disc(g, x + 7 + i * 14, mix(by, top - 4, ph), 2.6, P.p); }
      const gx = x + lw + 40, gw = W - gx - 10, gy = 30, gh = H - 66;
      const px = (e) => gx + (e - 0.7) / 1.3 * gw, py = (v) => gy + (4 - clamp(v, -14, 4)) / 18 * gh;
      ln(g, [[gx, gy], [gx, gy + gh], [gx + gw, gy + gh]], P.line, 1.2);
      ['0', '1'].forEach((m) => { const pts = []; for (let i = 0; i <= 26; i++) { const e = 0.7 + i * 0.05; pts.push([px(e), py(lg10(leakExp(e, m)) - REF)]); } ln(g, pts, m === '0' ? P.p : P.ac, m === s.m ? 2.6 : 1.2); });
      disc(g, px(s.e), py(lg10(leakExp(s.e, s.m)) - REF), 5, s.m === '0' ? P.p : P.ac);
      tx(g, L('누설 (로그, 모형)', 'Leakage (log, model)'), gx + gw, 16, { c: P.sub, s: 10.5, w: 800, a: 'right' });
      tx(g, 'SiO₂', px(1.62), py(lg10(leakExp(1.6, '0')) - REF) - 8, { c: P.p, s: 11, w: 800 }); tx(g, 'HfO₂', px(0.75), py(lg10(leakExp(0.75, '1')) - REF) + 18, { c: P.ac, s: 11, w: 800 });
      tx(g, 'EOT 0.7', gx, gy + gh + 15, { c: P.sub, s: 10.5 }); tx(g, '2.0 nm', gx + gw, gy + gh + 15, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== High-k: EOT의 구성과 폴리 공핍 ==========
  const cet = (s) => { const eot = s.il + s.t * 3.9 / s.k, dep = s.g === 'p' ? 0.4 : 0; return { eot, dep, sum: eot + dep }; };
  REG['hk-eot'] = {
    title: () => L('EOT를 이루는 것', 'What makes up the EOT'), h: () => 190, st: { il: 0.6, t: 2, k: 20, g: 'm' },
    ctl: [{ k: 'g', seg: [['p', () => L('폴리실리콘 게이트', 'Poly-Si gate')], ['m', () => L('금속 게이트', 'Metal gate')]] }, { k: 'il', n: () => L('계면층(SiO₂) 두께', 'Interface layer'), min: 0.3, max: 1, step: 0.1, f: (s) => s.il.toFixed(1) + ' nm' }, { k: 't', n: () => L('High-k 막 두께', 'High-k thickness'), min: 1, max: 3, step: 0.25, f: (s) => s.t.toFixed(2) + ' nm' }, { k: 'k', n: () => L('High-k 비유전율', 'High-k constant'), min: 10, max: 30, step: 5, f: (s) => String(s.k) }],
    auto(s, t) { s.il = 0.6; s.t = 2; s.k = 20; s.g = pick(t, 4, ['p', 'm']); },
    read(s) { const c = cet(s); return [['EOT', c.eot.toFixed(2) + ' nm'], [L('폴리 공핍 포함', 'With depletion'), c.sum.toFixed(2) + ' nm']]; },
    say: (s) => (s.g === 'p' ? L('폴리실리콘의 공핍층이 절연막처럼 더해진다.', 'The depleted poly layer adds like extra insulator.') : L('금속은 공핍이 거의 없어 EOT가 그대로 남는다.', 'Metal barely depletes, so only the EOT remains.')),
    draw(g, W, H, s, t, P) {
      const c = cet(s), x = 12, w = W - 24, k = w / 2.4, y = 58, hh = 44;
      const parts = [[s.il, P.n, L('계면층', 'IL')], [s.t * 3.9 / s.k, P.ac, 'High-k'], [c.dep, P.p, L('폴리 공핍', 'Poly depl.')]];
      let cx = x; parts.forEach(([v, col, name], i) => { if (!v) return; const ww = v * k; rect(g, cx, y, ww, hh, col, 0.5); box(g, cx, y, ww, hh, col, 1.4); if (ww > 44) { tx(g, name, cx + ww / 2, y + 19, { c: P.ink, s: 11, w: 800, a: 'center' }); tx(g, v.toFixed(2), cx + ww / 2, y + 34, { c: P.ink, s: 11, a: 'center' }); } else tx(g, name, cx + ww / 2, y - 8 - (i % 2) * 13, { c: col, s: 10.5, w: 800, a: 'center' }); cx += ww; });
      tx(g, L('SiO₂로 환산한 두께 (nm)', 'SiO₂-equivalent thickness (nm)'), x, 16, { c: P.sub, s: 11, w: 800 });
      ln(g, [[x, y + hh + 16], [x + w, y + hh + 16]], P.line, 1.2);
      for (let v = 0; v <= 2.4; v += 0.4) { ln(g, [[x + v * k, y + hh + 12], [x + v * k, y + hh + 20]], P.line, 1.2); tx(g, v.toFixed(1), clamp(x + v * k, x + 8, x + w - 10), y + hh + 34, { c: P.sub, s: 10.5, a: 'center' }); }
    }
  };

  // ========== 후면 전력: 전원 전압 강하 (앞면 공급 대비 30% 감소를 가정) ==========
  const drop = (s) => { const d = s.i * 0.8 * (s.w === 'back' ? 0.7 : 1); return { d, v: 700 - d }; };
  REG['bs-drop'] = {
    title: () => L('전원이 내려오는 길', 'The path power takes'), h: () => 260, st: { w: 'front', i: 70 },
    ctl: [{ k: 'w', seg: [['front', () => L('앞면 공급', 'Front side')], ['back', () => L('후면 공급', 'Back side')]] }, { k: 'i', n: () => L('회로가 끌어 쓰는 전류', 'Current drawn'), min: 20, max: 100, step: 5, f: (s) => s.i + ' %' }],
    auto(s, t) { s.i = 70; s.w = pick(t, 4, ['front', 'back']); },
    read(s) { const r = drop(s); return [[L('전압 강하', 'IR drop'), Math.round(r.d) + ' mV'], [L('소자에 닿는 전압', 'At the device'), Math.round(r.v) + ' mV'], [L('전원 0.7 V 대비', 'Of 0.7 V lost'), (r.d / 7).toFixed(1) + ' %']]; },
    say: (s) => (s.w === 'front' ? L('가는 배선층을 여러 층 지나며 전압이 떨어진다. 신호선과 자리도 다툰다.', 'Voltage drops through many thin layers, which signals also need.') : L('뒷면의 굵은 배선으로 짧게 들어와 덜 떨어지고, 앞면은 신호만 쓴다.', 'Thick backside wires are short, and the front is left to signals.')),
    draw(g, W, H, s, t, P) {
      const x = 12, w = W - 24, back = s.w === 'back', dy = back ? 128 : 178;
      const sig = (y0, n) => { for (let i = 0; i < n; i++) { const y = y0 + i * 18, step = 16 + i * 5; for (let q = x + 6; q < x + w - 10; q += step + 8) rect(g, q, y, Math.min(step, x + w - q - 2), 8 - (i < 2 ? 0 : 2), P.ac, 0.28); } };
      rect(g, x, dy, w, 20, P.soft); box(g, x, dy, w, 20, P.sub, 1.2); tx(g, L('트랜지스터', 'Transistors'), x + 8, dy + 14, { c: P.ink, s: 11, w: 800 });
      const px = [x + w * 0.38, x + w * 0.66, x + w * 0.9];
      if (back) { sig(36, 5); rect(g, x, dy + 52, w, 26, P.e, 0.85); tx(g, L('뒷면 전원 배선', 'Backside power wires'), x + w / 2, dy + 69, { c: '#fff', s: 11, w: 800, a: 'center' }); px.forEach((q) => { rect(g, q - 5, dy + 20, 10, 32, P.e, 0.85); }); }
      else { rect(g, x, 12, w, 22, P.e, 0.85); tx(g, L('가장 위의 굵은 전원선', 'Thick power wire on top'), x + 8, 27, { c: '#fff', s: 11, w: 800 }); sig(44, 7); px.forEach((q) => { for (let y = 34; y < dy; y += 18) { rect(g, q - 2.5, y, 5, 12, P.e); rect(g, q - 11, y + 12, 22, 6, P.e); } }); }
      tx(g, L('앞면 배선층', 'Front-side layers'), x + 4, back ? 24 : dy - 6, { c: P.sub, s: 10.5, w: 800 });
      px.forEach((q, j) => { for (let i = 0; i < 4; i++) { const ph = (t * (back ? 0.9 : 0.35) * (0.4 + s.i / 100) + i / 4 + j * 0.13) % 1; disc(g, q, back ? mix(dy + 54, dy + 20, ph) : mix(34, dy, ph), 2.8, P.p); } });
    }
  };

  // ========== 후면 전력: 연결 위치에 따른 방식 ==========
  const WAYS = { fr: { a: 100, n: () => L('앞면 전원선', 'Front-side rails'), h: () => L('낮음', 'Low') }, bpr: { a: 85, n: () => L('묻힌 전원선', 'Buried rail'), h: () => L('중간', 'Medium') }, via: { a: 80, n: () => L('전원 비아', 'Power via'), h: () => L('높음', 'High') }, sd: { a: 75, n: () => L('소스·드레인 직결', 'Direct to S/D'), h: () => L('가장 높음', 'Highest') } };
  REG['bs-way'] = {
    title: () => L('뒷면 전원을 어디에 잇는가', 'Where backside power connects'), h: () => 250, st: { w: 'bpr' },
    ctl: [{ k: 'w', seg: [['fr', () => L('앞면', 'Front')], ['bpr', () => L('묻힌 선', 'Buried')], ['via', () => L('전원 비아', 'Via')], ['sd', () => L('직결', 'Direct')]] }],
    auto(s, t) { s.w = pick(t, 3.5, ['fr', 'bpr', 'via', 'sd']); },
    read(s) { const v = WAYS[s.w]; return [[L('방식', 'Scheme'), v.n()], [L('표준 셀 면적(예)', 'Cell area (example)'), v.a + ' %'], [L('공정 난이도', 'Process difficulty'), v.h()]]; },
    say: (s) => ({ fr: () => L('전원선 두 줄이 셀 안의 배선 자리를 차지한다.', 'Two power rails take up routing room in the cell.'), bpr: () => L('전원선을 기판에 묻고 뒷면에서 관통 전극으로 잇는다.', 'The rail is buried and fed from behind by a through via.'), via: () => L('셀의 전원선 없이 비아가 소자의 접점까지 올라온다.', 'With no rail, a via rises to the device contact.'), sd: () => L('뒷면에서 소스·드레인에 바로 닿는다. 정렬이 가장 까다롭다.', 'Contacts source and drain from behind; alignment is hardest.') }[s.w])(),
    draw(g, W, H, s, t, P) {
      const cw = Math.min(W - 24, 420), x = (W - cw) / 2, dy = 104, w = s.w;
      [36, 62].forEach((y) => { for (let i = 0; i < 6; i++) rect(g, x + 10 + i * (cw - 20) / 6, y, (cw - 20) / 6 - 10, 9, P.ac, 0.3); });
      tx(g, L('앞면 신호 배선', 'Front-side signals'), x, 20, { c: P.sub, s: 10.5, w: 800 });
      rect(g, x, dy, cw, 66, P.soft); box(g, x, dy, cw, 66, P.line, 1);
      const sx = x + cw * 0.2, gx = x + cw * 0.46, dx = x + cw * 0.72, sw = cw * 0.14;
      [[sx, 'S'], [dx, 'D']].forEach(([q, n]) => { rect(g, q, dy + 8, sw, 22, P.n, 0.5); tx(g, n, q + sw / 2, dy + 23, { c: P.ink, s: 12, w: 800, a: 'center' }); });
      rect(g, gx, dy - 12, cw * 0.18, 42, P.ac, 0.55); tx(g, 'G', gx + cw * 0.09, dy + 12, { c: P.ink, s: 12, w: 800, a: 'center' });
      let path;
      if (w === 'fr') { const rx = x + cw * 0.08; rect(g, rx - 8, dy - 70, 34, 12, P.e); ln(g, [[rx + 9, dy - 58], [rx + 9, dy + 4], [sx + 4, dy + 14]], P.e, 5); tx(g, L('전원선', 'Power rail'), rx + 32, dy - 60, { c: P.e, s: 10.5, w: 800 }); path = [[rx + 9, dy - 58], [rx + 9, dy + 4], [sx + 8, dy + 14]]; }
      else {
        rect(g, x, dy + 100, cw, 22, P.e, 0.85); tx(g, L('뒷면 전원 배선', 'Backside power'), x + cw / 2, dy + 115, { c: '#fff', s: 11, w: 800, a: 'center' });
        if (w === 'bpr') { const rx = x + cw * 0.08; rect(g, rx, dy + 30, 20, 30, P.e); rect(g, rx + 7, dy + 60, 6, 40, P.e); ln(g, [[rx + 10, dy + 30], [rx + 10, dy + 18], [sx, dy + 18]], P.e, 5); tx(g, L('묻힌 선', 'Rail'), rx + 26, dy + 48, { c: P.e, s: 10.5, w: 800 }); path = [[rx + 10, dy + 100], [rx + 10, dy + 18], [sx + 8, dy + 18]]; }
        else if (w === 'via') { const vx = sx - 14; rect(g, vx, dy + 14, 8, 86, P.e); ln(g, [[vx + 4, dy + 18], [sx + 2, dy + 18]], P.e, 5); path = [[vx + 4, dy + 100], [vx + 4, dy + 18], [sx + 8, dy + 18]]; }
        else { const vx = sx + sw / 2; rect(g, vx - 6, dy + 30, 12, 70, P.e); path = [[vx, dy + 100], [vx, dy + 30]]; }
      }
      const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), tot = lens.reduce((a, b) => a + b, 0);
      for (let k = 0; k < 4; k++) { let d = ((t * 0.4 + k / 4) % 1) * tot, i = 0; while (i < lens.length - 1 && d > lens[i]) d -= lens[i++]; const u = d / lens[i]; disc(g, mix(path[i][0], path[i + 1][0], u), mix(path[i][1], path[i + 1][1], u), 3, P.p); }
      tx(g, L('단면 개념도', 'Schematic cross-section'), x + cw, H - 8, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== FinFET: 유효 폭 ==========
  const weff = (s) => { const one = 2 * s.h + 8, tot = s.n * one, foot = s.n * +s.p; return { one, tot, foot, x: tot / foot }; };
  REG['fin-weff'] = {
    title: () => L('세워서 늘리는 채널 폭', 'More channel width by standing up'), h: () => 240, st: { h: 42, n: 2, p: '42' },
    ctl: [{ k: 'h', n: () => L('핀 높이', 'Fin height'), min: 20, max: 60, step: 2, f: (s) => s.h + ' nm' }, { k: 'n', n: () => L('핀 개수', 'Number of fins'), min: 1, max: 4, step: 1, f: (s) => String(s.n) }, { k: 'p', seg: [['60', () => L('간격 60', 'Pitch 60')], ['42', () => L('간격 42', 'Pitch 42')], ['30', () => L('간격 30', 'Pitch 30')]] }],
    auto(s, t) { s.h = 42; s.p = '42'; s.n = pick(t, 2.5, [1, 2, 3, 4]); },
    read(s) { const w = weff(s); return [[L('유효 폭', 'Effective width'), w.tot + ' nm'], [L('차지하는 바닥 폭', 'Footprint width'), w.foot + ' nm'], [L('같은 바닥의 평면 대비', 'vs planar'), w.x.toFixed(1) + L('배', '×')]]; },
    say: () => L('핀 폭 8 nm로 둔 값이다. 전류는 핀 개수의 정수배로만 고를 수 있다.', 'Fin width 8 nm. Current can only be chosen in whole fins.'),
    draw(g, W, H, s, t, P) {
      const p = +s.p, k = Math.min((W - 30) / (4 * 60), 1.9), base = H - 52, w = 8 * k, h = s.h * k * 1.25, tot = s.n * p * k, x0 = (W - tot) / 2;
      rect(g, 10, base, W - 20, 16, P.soft); box(g, 10, base, W - 20, 16, P.line, 1);
      for (let i = 0; i < s.n; i++) { const cx = x0 + (i + 0.5) * p * k; rect(g, cx - w / 2, base - h, w, h, P.n, 0.55); ln(g, [[cx - w / 2 - 2, base], [cx - w / 2 - 2, base - h - 2], [cx + w / 2 + 2, base - h - 2], [cx + w / 2 + 2, base]], P.ac, 3); for (let q = 0; q < 2; q++) { const u = (t * 0.45 + q / 2 + i * 0.21) % 1, len = 2 * h + w, d = u * len; const pt = d < h ? [cx - w / 2 - 2, base - d] : d < h + w ? [cx - w / 2 + (d - h), base - h - 2] : [cx + w / 2 + 2, base - h + (d - h - w)]; disc(g, pt[0], pt[1], 2.8, P.p); } }
      ln(g, [[x0, base + 28], [x0 + tot, base + 28]], P.sub, 1.4); ln(g, [[x0, base + 23], [x0, base + 33]], P.sub, 1.4); ln(g, [[x0 + tot, base + 23], [x0 + tot, base + 33]], P.sub, 1.4);
      tx(g, L('바닥 폭', 'Footprint') + ' ' + s.n * p + ' nm', W / 2, base + 44, { c: P.sub, s: 11, w: 800, a: 'center' });
      tx(g, L('굵은 선: 게이트가 닿는 채널 면', 'Thick line: channel surface under the gate'), W / 2, 18, { c: P.ac, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 게이트가 감싸는 면과 단채널 효과 (특성 길이 모형) ==========
  const ST = { 1: { n: 1, tsi: 15 }, 3: { n: 3, tsi: 6 }, 4: { n: 4, tsi: 5 } };
  const sce = (s) => { const q = ST[s.m], lam = Math.sqrt(3 / q.n * q.tsi * 0.9); return { lam, dibl: 800 * Math.exp(-s.g / (4 * lam)), ss: 60 * (1 + 3 * Math.exp(-s.g / (3 * lam))) }; };
  REG['fin-sce'] = {
    title: () => L('게이트가 감싸는 면이 늘면', 'When the gate covers more sides'), h: () => 230, st: { m: '3', g: 24 },
    ctl: [{ k: 'm', seg: [['1', () => L('평면 (1면)', 'Planar (1)')], ['3', () => L('FinFET (3면)', 'FinFET (3)')], ['4', () => L('GAA (4면)', 'GAA (4)')]] }, { k: 'g', n: () => L('게이트 길이', 'Gate length'), min: 14, max: 60, step: 2, f: (s) => s.g + ' nm' }],
    auto(s, t) { s.g = 24; s.m = pick(t, 3.5, ['1', '3', '4']); },
    read(s) { const r = sce(s); return [['DIBL', Math.round(r.dibl) + ' mV/V'], [L('스윙', 'Swing'), Math.round(r.ss) + ' mV/dec']]; },
    say: (s) => (s.m === '1' ? L('게이트에서 먼 아래쪽으로 드레인 전계가 스며든다.', 'The drain field leaks in far below the gate.') : s.m === '3' ? L('얇은 핀을 세 면에서 잡아 드레인의 영향이 줄어든다.', 'Gating a thin fin on three sides weakens the drain.') : L('네 면을 모두 감싸 드레인 전계가 들어올 틈이 가장 적다.', 'Wrapping all four sides leaves the drain the least room.')),
    draw(g, W, H, s, t, P) {
      const cx = Math.min(W * 0.26, 130), cy = H / 2 + 6, m = s.m;
      if (m === '1') { rect(g, cx - 70, cy - 10, 140, 70, P.soft); box(g, cx - 70, cy - 10, 140, 70, P.sub, 1); rect(g, cx - 70, cy - 40, 140, 30, P.ac, 0.6); tx(g, L('게이트', 'Gate'), cx, cy - 21, { c: P.ink, s: 11.5, w: 800, a: 'center' }); tx(g, L('채널', 'Channel'), cx, cy + 8, { c: P.ink, s: 11, a: 'center' }); }
      else if (m === '3') { rect(g, cx - 70, cy + 46, 140, 18, P.soft); rect(g, cx - 40, cy - 48, 80, 94, P.ac, 0.6); rect(g, cx - 16, cy - 30, 32, 76, P.bg); rect(g, cx - 16, cy - 30, 32, 76, P.n, 0.55); tx(g, L('게이트', 'Gate'), cx, cy - 37, { c: P.ink, s: 11, w: 800, a: 'center' }); tx(g, L('핀', 'Fin'), cx, cy + 12, { c: P.ink, s: 11, w: 800, a: 'center' }); }
      else { rect(g, cx - 52, cy - 52, 104, 112, P.ac, 0.6); [-36, -2, 32].forEach((dy) => { rect(g, cx - 34, cy + dy, 68, 16, P.bg); rect(g, cx - 34, cy + dy, 68, 16, P.n, 0.55); }); tx(g, L('게이트', 'Gate'), cx, cy - 40, { c: P.ink, s: 11, w: 800, a: 'center' }); }
      const gx = cx + 96, gw = W - gx - 10, gy = 30, gh = H - 72, r = sce(s);
      const px = (v) => gx + (v - 14) / 46 * gw, py = (v) => gy + gh - clamp(v, 0, 400) / 400 * gh;
      ln(g, [[gx, gy], [gx, gy + gh], [gx + gw, gy + gh]], P.line, 1.2);
      ['1', '3', '4'].forEach((q) => { const pts = []; for (let v = 14; v <= 60; v += 2) pts.push([px(v), py(sce({ m: q, g: v }).dibl)]); ln(g, pts, q === m ? P.p : P.line, q === m ? 2.6 : 1.2); });
      disc(g, px(s.g), py(r.dibl), 5, P.p);
      tx(g, L('DIBL (모형)', 'DIBL (model)'), gx + gw, 18, { c: P.sub, s: 10.5, w: 800, a: 'right' }); tx(g, '14 nm', gx, gy + gh + 15, { c: P.sub, s: 10.5 }); tx(g, '60 nm', gx + gw, gy + gh + 15, { c: P.sub, s: 10.5, a: 'right' });
    }
  };

  // ========== GAA: 시트 장수와 폭 ==========
  const gaa = (s) => { const one = 2 * (s.w + 5), tot = s.n * one; let drive = 0; for (let i = 0; i < s.n; i++) drive += one / (1 + 0.035 * i * i); return { tot, drive }; };
  REG['gaa-weff'] = {
    title: () => L('시트를 넓히고 쌓기', 'Wider sheets, taller stacks'), h: () => 250, st: { w: 24, n: 3 },
    ctl: [{ k: 'w', n: () => L('시트 폭', 'Sheet width'), min: 10, max: 50, step: 2, f: (s) => s.w + ' nm' }, { k: 'n', n: () => L('쌓는 장수', 'Sheets stacked'), min: 1, max: 6, step: 1, f: (s) => String(s.n) }],
    auto(s, t) { s.w = 24; s.n = pick(t, 2, [1, 2, 3, 4, 5, 6]); },
    read(s) { const a = gaa(s), b = s.n > 1 ? gaa({ w: s.w, n: s.n - 1 }) : null; return [[L('유효 폭', 'Effective width'), a.tot + ' nm'], [L('전류로 치면(모형)', 'Usable (model)'), Math.round(a.drive) + ' nm'], [L('마지막 한 장의 이득', 'Gain from last sheet'), b ? '+' + Math.round((a.drive / b.drive - 1) * 100) + ' %' : '-']]; },
    say: (s) => (s.n >= 5 ? L('아래쪽 시트는 전류가 지나는 길이 길어 보태는 몫이 작다.', 'Lower sheets have a longer current path and add less.') : L('유효 폭은 시트 둘레를 장수만큼 더한 값이다. 두께는 5 nm로 둔다.', 'Effective width is the sheet perimeter times the count. Thickness 5 nm.')),
    draw(g, W, H, s, t, P) {
      const k = Math.min((W * 0.6) / 60, 5), sw = s.w * k, th = 11, gap = 13, cx = W / 2, base = H - 30, tot = s.n * (th + gap) + gap;
      rect(g, cx - sw / 2 - 16, base - tot, sw + 32, tot, P.ac, 0.45); box(g, cx - sw / 2 - 16, base - tot, sw + 32, tot, P.ac, 1.4);
      rect(g, cx - sw / 2 - 40, base, sw + 80, 16, P.soft); box(g, cx - sw / 2 - 40, base, sw + 80, 16, P.line, 1);
      for (let i = 0; i < s.n; i++) { const y = base - gap - (i + 1) * th - i * gap, y2 = y, share = 1 / (1 + 0.035 * (s.n - 1 - i) ** 2); rect(g, cx - sw / 2, y2, sw, th, P.bg); rect(g, cx - sw / 2, y2, sw, th, P.n, 0.25 + 0.5 * share); box(g, cx - sw / 2, y2, sw, th, P.n, 1.4); for (let q = 0; q < Math.max(1, Math.round(5 * share)); q++) { const u = (t * 0.5 + hsh(i * 9 + q)) % 1; disc(g, cx - sw / 2 + u * sw, y2 + th / 2, 2.4, P.p); } }
      tx(g, L('게이트가 시트를 사방에서 감싼 단면', 'Cross-section: gate around every sheet'), cx, 18, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== GAA: 채널 해방의 선택비 ==========
  const rel = (s) => { const lost = Math.min(6, 2 * (s.w / 2) * 1.2 / s.q); return { lost, left: 6 - lost }; };
  REG['gaa-release'] = {
    title: () => L('SiGe만 녹여 내기', 'Removing only the SiGe'), h: () => 230, st: { q: 40, w: 30, p: 100 },
    ctl: [{ k: 'q', n: () => L('SiGe : Si 선택비', 'SiGe : Si selectivity'), min: 10, max: 100, step: 5, f: (s) => s.q + ' : 1' }, { k: 'w', n: () => L('시트 폭', 'Sheet width'), min: 16, max: 60, step: 2, f: (s) => s.w + ' nm' }, { k: 'p', n: () => L('식각 진행', 'Etch progress'), min: 0, max: 100, step: 5, f: (s) => s.p + ' %' }],
    auto(s, t) { s.w = 30; s.q = cyc(t, 12) < 0.5 ? 10 : 80; s.p = snap(Math.min(1, cyc(t, 6) * 1.4) * 100, 5); },
    read(s) { const r = rel(s), u = s.p / 100; return [[L('남은 시트 두께', 'Sheet thickness left'), (6 - r.lost * u).toFixed(1) + ' nm'], [L('깎인 실리콘', 'Silicon lost'), (r.lost * u).toFixed(1) + ' nm']]; },
    say: (s) => (rel(s).lost > 1.5 ? L('선택비가 낮으면 남겨야 할 시트까지 눈에 띄게 얇아진다.', 'Low selectivity visibly thins the sheets that should stay.') : L('선택비가 높아 시트의 두께가 거의 그대로 남는다.', 'High selectivity leaves the sheets nearly full thickness.')),
    draw(g, W, H, s, t, P) {
      const sw = Math.min(W * 0.62, 340) * (0.55 + s.w / 130), x = (W - sw) / 2, r = rel(s), u = s.p / 100, k = 4.6, lost = r.lost * u * k, depth = sw / 2 * Math.min(1, u * 1.2);
      let y = 34;
      for (let i = 0; i < 3; i++) {
        rect(g, x, y, sw, 30, P.p, 0.3); rect(g, x, y, depth, 30, P.bg); rect(g, x + sw - depth, y, depth, 30, P.bg); y += 30;
        const h = 6 * k - lost; rect(g, x, y + lost / 2, sw, h, P.n, 0.7); box(g, x, y, sw, 6 * k, P.line, 1); y += 6 * k;
      }
      rect(g, x - 14, 22, 14, y - 22, P.soft); rect(g, x + sw, 22, 14, y - 22, P.soft); box(g, x - 14, 22, 14, y - 22, P.sub, 1); box(g, x + sw, 22, 14, y - 22, P.sub, 1);
      if (u < 0.82) [-1, 1].forEach((dir) => { for (let i = 0; i < 3; i++) { const yy = 34 + i * (30 + 6 * k) + 15, from = dir < 0 ? x + depth + 4 : x + sw - depth - 4; disc(g, from - dir * 0 + Math.sin(t * 6 + i) * 2, yy, 3.5, P.e); } });
      tx(g, L('분홍: SiGe(희생층)   파랑: Si 시트', 'Pink: SiGe (sacrificial)   Blue: Si sheet'), W / 2, H - 10, { c: P.sub, s: 11, a: 'center' });
      tx(g, L('두께는 크게 그렸다', 'Thickness exaggerated'), W - 10, 14, { c: P.sub, s: 10.5, a: 'right' });
    }
  };
})();
