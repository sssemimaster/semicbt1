// 이론 글의 움직이는 그림. 본문의 {{live:<id>|설명}} 자리에 그린다.
// - 값은 모두 실제 식으로 계산한다(실리콘, 계단 접합, 공핍 근사). 눈금을 줄이거나 늘린 곳은 그림에 적는다.
// - 처음에는 저절로 움직이며 보여 주고, 손을 대면 그때부터는 만진 값대로만 움직인다.
// - 화면 밖에 있거나 탭이 가려지면 멈춘다. '동작 줄이기' 설정이면 멈춘 그림으로 시작한다.
(function () {
  'use strict';
  const REG = {}, L = (ko, en) => (window.LANG === 'en' ? en : ko), TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const hsh = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sub = (s) => esc(s).replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>');

  // ---------- 물리 ----------
  const Q = 1.602e-19, EPS = 1.0359e-12, NI = 1e10, EG = 1.12, VT0 = 0.02585;
  // 계단 접합: 내장 전위(V), 공핍층 폭(nm), 접합 용량(nF/cm²), 최대 전계(MV/cm)
  function jn(na, nd, v) {
    const vbi = VT0 * Math.log(na * nd / (NI * NI)), b = Math.max(vbi - v, 0.02), W = Math.sqrt(2 * EPS / Q * (1 / na + 1 / nd) * b);
    return { vbi, b, W: W * 1e7, xp: W * 1e7 * nd / (na + nd), xn: W * 1e7 * na / (na + nd), C: EPS / W * 1e9, E: 2 * b / W / 1e6 };
  }
  // 전류 밀도(A/cm²): 확산 전류 + 공핍층 재결합 전류 + 직렬 저항
  const niR = (T) => Math.pow(T / 298, 1.5) * Math.exp(-EG / (2 * 8.617e-5) * (1 / T - 1 / 298));
  const J0 = (T) => 1e-12 * niR(T) ** 2, JR = (T) => 9e-10 * niR(T), RS = 2e-2, vt = (T) => 8.617e-5 * T;
  const jJ = (v, T, real) => J0(T) * (Math.exp(v / vt(T)) - 1) + (real ? JR(T) * (Math.exp(v / (2 * vt(T))) - 1) : 0);
  function jV(v, T, real) { if (!real) return jJ(v, T, false); let a = 0, b = v; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (m + jJ(m, T, true) * RS > v) b = m; else a = m; } return jJ(a, T, true); }

  // ---------- 그리기 도우미 ----------
  const pal = () => (document.documentElement.classList.contains('dark')
    ? { ink: '#f1f5f9', sub: '#9fb0c6', line: '#2b3b58', bg: '#0f1729', soft: 'rgba(148,163,184,.08)', p: '#fb7185', pt: 'rgba(251,113,133,.13)', n: '#60a5fa', nt: 'rgba(96,165,250,.13)', dep: 'rgba(251,191,36,.12)', e: '#fbbf24', ac: '#a5b4fc', ok: '#34d399' }
    : { ink: '#0f172a', sub: '#566579', line: '#d5dce6', bg: '#ffffff', soft: 'rgba(100,116,139,.07)', p: '#e11d48', pt: 'rgba(244,63,94,.09)', n: '#2563eb', nt: 'rgba(37,99,235,.09)', dep: 'rgba(245,158,11,.13)', e: '#b45309', ac: '#4f46e5', ok: '#059669' });
  let FF = 'sans-serif';
  // 글자: _{아래} ^{위} 첨자를 쓸 수 있다
  function tx(g, s, x, y, o) {
    o = o || {}; const sz = o.s || 12, al = o.a || 'left', w = o.w || 600, seg = []; let m; const re = /([_^])\{([^}]*)\}|([^_^]+|[_^])/g;
    while ((m = re.exec(s))) seg.push(m[1] ? { t: m[2], k: m[1] } : { t: m[3], k: '' });
    const font = (k) => `${w} ${k ? sz * 0.74 : sz}px ${FF}`; let W = 0; seg.forEach((q) => { g.font = font(q.k); q.w = g.measureText(q.t).width; W += q.w; });
    let X = al === 'center' ? x - W / 2 : al === 'right' ? x - W : x; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    if (o.bg) { g.fillStyle = o.bg; rr(g, X - 5, y - sz, W + 10, sz * 1.42, 5); g.fill(); }
    g.fillStyle = o.c || '#000'; seg.forEach((q) => { g.font = font(q.k); g.fillText(q.t, X, y + (q.k === '_' ? sz * 0.24 : q.k === '^' ? -sz * 0.36 : 0)); X += q.w; }); return W;
  }
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const ln = (g, pts, c, w, dash) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = c; g.lineWidth = w || 1.5; g.setLineDash(dash || []); g.lineJoin = 'round'; g.stroke(); g.setLineDash([]); };
  function arw(g, x0, y0, x1, y1, c, w) { const a = Math.atan2(y1 - y0, x1 - x0), h = 5 + (w || 1.5); ln(g, [[x0, y0], [x1 - Math.cos(a) * h * 0.7, y1 - Math.sin(a) * h * 0.7]], c, w); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - h * Math.cos(a - 0.45), y1 - h * Math.sin(a - 0.45)); g.lineTo(x1 - h * Math.cos(a + 0.45), y1 - h * Math.sin(a + 0.45)); g.closePath(); g.fillStyle = c; g.fill(); }
  const hole = (g, P, x, y, al, r) => { g.globalAlpha = al == null ? 1 : al; g.beginPath(); g.arc(x, y, r || 3.7, 0, TAU); g.fillStyle = P.bg; g.fill(); g.strokeStyle = P.p; g.lineWidth = 1.8; g.stroke(); g.globalAlpha = 1; };
  const elec = (g, P, x, y, al, r) => { g.globalAlpha = al == null ? 1 : al; g.beginPath(); g.arc(x, y, r || 3.9, 0, TAU); g.fillStyle = P.n; g.fill(); g.globalAlpha = 1; };
  const flash = (g, P, x, y, k) => { if (k <= 0 || k >= 1) return; g.globalAlpha = 1 - k; g.beginPath(); g.arc(x, y, 3 + k * 11, 0, TAU); g.strokeStyle = P.e; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; };
  const wig = (i, t, a) => [(Math.sin(t * (1.1 + hsh(i) * 1.5) + i * 2.1) + Math.sin(t * (2.3 + hsh(i + 9)) + i) * 0.6) * a, (Math.cos(t * (1.3 + hsh(i + 3) * 1.4) + i * 1.7) + Math.sin(t * (1.9 + hsh(i + 5)) + i * 3) * 0.6) * a];

  // P·N 단면. 공핍층 안의 이온만 또렷하게 보인다
  function sect(g, P, o) {
    const { x0, y0, w, h, xj, dp, dn } = o, gp = o.gap || 0;
    [[x0 - gp, xj - gp, P.pt, P.p], [xj + gp, x0 + w + gp, P.nt, P.n]].forEach(([a, b, f]) => { rr(g, a, y0, b - a, h, 8); g.fillStyle = f; g.fill(); });
    if (dp + dn > 0.5) { g.fillStyle = P.bg; g.fillRect(xj - dp, y0, dp + dn, h); g.fillStyle = P.dep; g.fillRect(xj - dp, y0, dp + dn, h); }
    const sx = o.sx || 24, rows = Math.max(3, Math.round(h / 30)), sy = h / rows;
    for (let s = -1; s <= 1; s += 2) for (let i = 0; ; i++) {
      const d = (i + 0.5) * sx, X = xj + s * (d + gp); if (s < 0 ? X < x0 - gp + 6 : X > x0 + w + gp - 6) break;
      const k = clamp(((s < 0 ? dp : dn) - d) / 10 + 0.5, 0, 1); g.globalAlpha = mix(0.26, 1, k); g.strokeStyle = s < 0 ? P.p : P.n; g.lineWidth = 1.7;
      for (let r = 0; r < rows; r++) { const Y = y0 + sy * (r + 0.5) + (i % 2 ? 4 : -4); g.beginPath(); g.moveTo(X - 3.6, Y); g.lineTo(X + 3.6, Y); if (s > 0) { g.moveTo(X, Y - 3.6); g.lineTo(X, Y + 3.6); } g.stroke(); if (k > 0.05) { g.globalAlpha *= 0.55; g.beginPath(); g.arc(X, Y, 7, 0, TAU); g.lineWidth = 1; g.stroke(); g.globalAlpha = mix(0.26, 1, k); g.lineWidth = 1.7; } }
    }
    g.globalAlpha = 1; if (gp < 1) ln(g, [[xj, y0], [xj, y0 + h]], P.line, 1);
  }
  // 중성 영역의 다수 캐리어. n: [P쪽 개수, N쪽 개수]
  function crowd(g, P, o, t, n) {
    const { x0, y0, w, h, xj, dp, dn } = o, gp = o.gap || 0;
    for (let s = 0; s < 2; s++) for (let i = 0; i < n[s]; i++) {
      const u = (i * 0.75488 + 0.13) % 1, v = (i * 0.56984 + 0.37) % 1, q = wig(i + s * 50, t, 2.6); const a = s ? xj : x0, b = s ? x0 + w : xj; let X = a + 7 + u * (b - a - 14); const Y = y0 + 9 + v * (h - 18) + q[1];
      const d = Math.abs(X - xj) - (s ? dn : dp); if (d < 6) continue; X += q[0] * clamp((d - 6) / 6, 0, 1) + (s ? gp : -gp); (s ? elec : hole)(g, P, X, Y, clamp((d - 6) / 8, 0, 1));
    }
  }
  const sup = (n) => String(n).replace(/./g, (c) => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }[c]));
  const sci = (v) => { if (!(Math.abs(v) > 0)) return '0'; let e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; if (m >= 9.95) { m = 1; e++; } return e >= -2 && e <= 2 ? String(+v.toPrecision(2)) : `${m.toFixed(1)}×10${sup(e)}`; };
  const dope = (l) => { const e = Math.floor(l + 1e-6), m = 10 ** (l - e); return m < 1.05 ? `10${sup(e)}` : `${m.toFixed(1)}×10${sup(e)}`; };

  // ========== 1. 접합의 형성 ==========
  REG['pn-form'] = {
    title: () => L('접합의 형성', 'How the junction forms'), h: (w) => (w < 520 ? 372 : 400), st: { u: 0 },
    ctl: [{ k: 'u', n: () => L('시간', 'Time'), min: 0, max: 1, step: 0.002, f: (s) => (s.u < 0.14 ? L('접촉 전', 'Before contact') : s.u < 0.72 ? L('확산', 'Diffusion') : L('평형', 'Equilibrium')) }],
    auto(s, t) { const q = t % 17; s.u = clamp((q - 0.8) / 10.5, 0, 1); },
    say: (s) => (s.u < 0.14 ? L('따로 있을 때 두 영역은 모두 중성이다. 이온과 캐리어의 전하가 상쇄된다.', 'Apart, both regions are neutral: ion and carrier charges cancel.') : s.u < 0.72 ? L('정공은 N쪽으로, 전자는 P쪽으로 확산해 재결합한다. 접합면에는 이온만 남는다.', 'Holes diffuse to the N side and electrons to the P side, then recombine. Only ions are left at the interface.') : L('드리프트가 확산과 같은 크기가 되어 공핍층이 더 넓어지지 않는다.', 'Drift now equals diffusion, so the depletion region stops growing.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 26, D = nr ? 46 : 84, u = s.u, k = u > 0.14 ? 1 - Math.exp(-4.6 * (u - 0.14) / 0.6) : 0, d = D * k, gp = (1 - ease(u / 0.14)) * (nr ? 14 : 26);
      const o = { x0: pad + (nr ? 14 : 26), y0: 26, w: W - 2 * pad - (nr ? 28 : 52), h: nr ? 126 : 140, dp: d, dn: d, gap: gp, sx: nr ? 20 : 25 }; o.xj = o.x0 + o.w / 2;
      tx(g, L('P형', 'P-type'), o.x0 - gp, 17, { c: P.p, s: 13, w: 800 }); tx(g, L('N형', 'N-type'), o.x0 + o.w + gp, 17, { c: P.n, s: 13, w: 800, a: 'right' });
      if (k > 0.3) tx(g, L('공핍층', 'Depletion region'), o.xj, 17, { c: P.e, s: 12.5, w: 800, a: 'center' });
      sect(g, P, o);
      // 캐리어: 공핍층이 될 자리에 있던 것은 건너가 재결합한다
      const N = nr ? 46 : 78;
      for (let q = 0; q < 2; q++) for (let i = 0; i < N; i++) {
        const sg = q ? 1 : -1, v = (i * 0.56984 + 0.37) % 1, a = ((i * 0.75488 + 0.13) % 1) * (o.w / 2 - 14) + 6, wv = wig(i + q * 50, t, 2.4), Y = o.y0 + 9 + v * (o.h - 18) + wv[1];
        let al = 1, X = o.xj + sg * (a + gp) + wv[0];
        if (a < D * 0.985 + 5) {
          const ui = 0.14 + 0.6 / 4.6 * -Math.log(Math.max(1e-3, 1 - Math.max(0, a - 5) / D)) - 0.015, c = clamp((u - ui) / 0.085, 0, 1);
          if (c > 0) { const to = o.xj - sg * (D + 12 + hsh(i + q * 77) * (o.w / 2 - D - 26) * 0.55); X = mix(X, to, ease(c)); al = c > 0.86 ? (1 - c) / 0.14 : 1; if (c > 0.8 && c < 1) flash(g, P, to, Y, (c - 0.8) / 0.2); }
        }
        if (al > 0) (q ? elec : hole)(g, P, X, Y, al);
      }
      // 평형: 넘어가는 정공과 되돌아오는 정공이 같은 수
      if (u > 0.72) { const f = (t / 2.4) % 1, b = (t / 2.4 + 0.5) % 1, y = o.y0 + o.h; [[f, 1, 0.3], [b, -1, 0.7]].forEach(([c, dr, yy]) => { const X = o.xj + dr * mix(-D - 16, D + 16, c), Y = y - o.h * yy, a = Math.min(1, c * 6, (1 - c) * 6); ln(g, [[X - dr * 22, Y], [X - dr * 6, Y]], dr > 0 ? P.p : P.e, 2); hole(g, P, X, Y, a, 4.4); }); }
      if (k > 0.12) { const m = d * 0.72; g.globalAlpha = clamp((k - 0.12) * 2, 0, 1); [0.5].forEach((f) => arw(g, o.xj + m, o.y0 + o.h * f, o.xj - m, o.y0 + o.h * f, P.e, 2 + k)); g.globalAlpha = 1; }
      // 확산과 드리프트의 크기
      const y1 = o.y0 + o.h + 22, full = o.w * 0.36, cx = o.xj, df = u > 0.14 ? 1 - 0.42 * k : 0, dr = 0.58 * k;
      if (u > 0.14) { arw(g, cx + 8, y1, cx + 8 + full * df, y1, P.p, 3); arw(g, cx - 8, y1, cx - 8 - full * Math.max(dr, 0.04), y1, P.e, 3); tx(g, L('정공의 확산', 'Hole diffusion'), cx + 8, y1 + 18, { c: P.p, s: 12 }); tx(g, L('정공의 드리프트', 'Hole drift'), cx - 8, y1 + 18, { c: P.e, s: 12, a: 'right' }); }
      // 같은 위치축의 전하·전계·전위
      let y = y1 + (nr ? 38 : 40); const hh = (H - y - 4) / 3, A = hh * 0.36, xs = [o.x0, o.xj - d, o.xj, o.xj + d, o.x0 + o.w];
      ln(g, [[o.xj - d, y], [o.xj - d, H - 2]], P.line, 1, [3, 4]); ln(g, [[o.xj + d, y], [o.xj + d, H - 2]], P.line, 1, [3, 4]);
      [[L('전하 밀도', 'Charge'), 0], [L('전계', 'Field'), 1], [L('전위', 'Potential'), 2]].forEach(([n, i]) => {
        const m = y + hh * (i + 0.5); ln(g, [[xs[0], m], [xs[4], m]], P.line, 1); tx(g, n, xs[0], m - 6, { c: P.sub, s: 12 }); if (k < 0.01) return;
        if (i === 0) { g.fillStyle = P.p; g.globalAlpha = 0.28; g.fillRect(xs[1], m, d, A); g.fillStyle = P.n; g.fillRect(xs[2], m - A, d, A); g.globalAlpha = 1; ln(g, [[xs[0], m], [xs[1], m], [xs[1], m + A], [xs[2], m + A], [xs[2], m - A], [xs[3], m - A], [xs[3], m], [xs[4], m]], P.ink, 1.8); }
        if (i === 1) ln(g, [[xs[0], m], [xs[1], m], [xs[2], m + A * k * 1.25], [xs[3], m], [xs[4], m]], P.e, 2.2);
        if (i === 2) { const p = [[xs[0], m + A * k * k], [xs[1], m + A * k * k]]; for (let j = 0; j <= 24; j++) { const z = j / 12 - 1, v = z < 0 ? (1 + z) ** 2 - 1 : 1 - (1 - z) ** 2; p.push([o.xj + z * d, m - v * A * k * k]); } p.push([xs[4], m - A * k * k]); ln(g, p, P.ac, 2.4); if (k > 0.8) { const X = xs[3] + (nr ? 14 : 24); arw(g, X, m, X, m - A * k * k + 1, P.ac, 1.4); arw(g, X, m, X, m + A * k * k - 1, P.ac, 1.4); tx(g, L('V_{bi}', 'V_{bi}'), X + 9, m + 4, { c: P.ac, s: 13, w: 800 }); } }
      });
    }
  };

  // ========== 2. 도핑과 공핍층 ==========
  REG['pn-dope'] = {
    title: () => L('도핑에 따른 공핍층', 'Depletion region and doping'), h: (w) => (w < 520 ? 268 : 290), st: { a: 17, d: 16.3 },
    ctl: [{ k: 'a', n: () => L('P쪽 도핑', 'P-side doping'), min: 16, max: 18, step: 0.02, f: (s) => dope(s.a) + ' cm⁻³', c: 'p' }, { k: 'd', n: () => L('N쪽 도핑', 'N-side doping'), min: 16, max: 18, step: 0.02, f: (s) => dope(s.d) + ' cm⁻³', c: 'n' }],
    auto(s, t) { const K = [[17, 16.3], [18, 16.1], [18, 18], [16.1, 18], [16.1, 16.1], [17, 16.3]], q = (t / 3.2) % 5, i = Math.floor(q), k = ease((q - i) * 1.7); s.a = mix(K[i][0], K[i + 1][0], k); s.d = mix(K[i][1], K[i + 1][1], k); },
    read(s) { const j = jn(10 ** s.a, 10 ** s.d, 0); return [[L('내장 전위', 'Built-in potential'), j.vbi.toFixed(2) + ' V'], [L('공핍층 폭', 'Depletion width'), j.W.toFixed(0) + ' nm'], [L('P쪽 / N쪽', 'P side / N side'), `${j.xp.toFixed(0)} / ${j.xn.toFixed(0)} nm`], [L('최대 전계', 'Peak field'), j.E.toFixed(2) + ' MV/cm']]; },
    say(s) { const r = s.a - s.d; return Math.abs(r) < 0.18 ? L('도핑이 같으면 양쪽으로 같은 폭만큼 펼쳐진다.', 'With equal doping it spreads equally to both sides.') : r > 0 ? L('N쪽 도핑이 더 옅다. 전하량을 맞추려고 N쪽으로 더 깊게 펼쳐진다.', 'The N side is lighter, so the region reaches deeper into it to balance the charge.') : L('P쪽 도핑이 더 옅다. 전하량을 맞추려고 P쪽으로 더 깊게 펼쳐진다.', 'The P side is lighter, so the region reaches deeper into it to balance the charge.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 26, j = jn(10 ** s.a, 10 ** s.d, 0), o = { x0: pad, y0: 26, w: W - 2 * pad, h: nr ? 104 : 118, sx: nr ? 19 : 24 }; o.xj = W / 2; const px = (o.w / 2 - 8) / 345; o.dp = j.xp * px; o.dn = j.xn * px;
      tx(g, L('P형', 'P-type'), o.x0, 17, { c: P.p, s: 13, w: 800 }); tx(g, L('N형', 'N-type'), o.x0 + o.w, 17, { c: P.n, s: 13, w: 800, a: 'right' });
      sect(g, P, o); const c = (l) => Math.round(mix(nr ? 12 : 18, nr ? 54 : 96, (l - 16) / 2)); crowd(g, P, o, t, [c(s.a), c(s.d)]);
      // 전위: 세로 눈금은 1 V 기준으로 고정
      const y0 = o.y0 + o.h + 30, y1 = H - 26, vy = (v) => y1 - v * (y1 - y0), B = j.vbi, sh = B * j.xp / (j.xp + j.xn), p = [[o.x0, vy(0)], [o.xj - o.dp, vy(0)]];
      ln(g, [[o.xj - o.dp, o.y0 + o.h], [o.xj - o.dp, y1]], P.line, 1, [3, 4]); ln(g, [[o.xj + o.dn, o.y0 + o.h], [o.xj + o.dn, y1]], P.line, 1, [3, 4]);
      for (let i = 1; i <= 16; i++) { const z = i / 16; p.push([o.xj - o.dp * (1 - z), vy(sh * z * z)]); } for (let i = 1; i <= 16; i++) { const z = i / 16; p.push([o.xj + o.dn * z, vy(B - (B - sh) * (1 - z) ** 2)]); } p.push([o.x0 + o.w, vy(B)]);
      ln(g, [[o.x0, vy(0)], [o.x0 + o.w, vy(0)]], P.line, 1); ln(g, p, P.ac, 2.6); tx(g, L('전위', 'Potential'), o.x0, vy(0) - 9, { c: P.sub, s: 12 });
      const X = o.x0 + o.w - (nr ? 12 : 30); arw(g, X, vy(0), X, vy(B) + 2, P.ac, 1.5); tx(g, `V_{bi} ${B.toFixed(2)} V`, X - 8, (vy(0) + vy(B)) / 2 + 5, { c: P.ac, s: 13, w: 800, a: 'right', bg: P.bg });
      const bx = o.x0, by = H - 7; ln(g, [[bx, by - 4], [bx, by], [bx + 100 * px, by], [bx + 100 * px, by - 4]], P.sub, 1.3); tx(g, '100 nm', bx + 100 * px + 7, by + 2, { c: P.sub, s: 11.5 });
    }
  };

  // ========== 3. 바이어스 ==========
  REG['pn-bias'] = {
    title: () => L('외부 전압과 에너지 장벽', 'Applied voltage and the barrier'), h: (w) => (w < 520 ? 424 : 372), st: { v: 0 },
    ctl: [{ k: 'v', n: () => L('외부 전압 (P쪽 기준 +)', 'Applied voltage (+ on the P side)'), min: -2, max: 0.7, step: 0.01, f: (s) => `${s.v > 0.005 ? '+' : s.v < -0.005 ? '−' : ''}${Math.abs(s.v).toFixed(2)} V`, tick: [[-2, L('역방향', 'Reverse')], [0, '0'], [0.7, L('순방향', 'Forward')]] }],
    auto(s, t) { const K = [0, 0, 0.66, 0.66, 0, -2, -2, 0], q = (t / 2.3) % 7, i = Math.floor(q); s.v = mix(K[i], K[i + 1], ease(q - i)); },
    read(s) { const j = jn(1e17, 1e17, s.v); return [[L('장벽 높이', 'Barrier'), (j.vbi - s.v).toFixed(2) + ' eV'], [L('공핍층 폭', 'Depletion width'), j.W.toFixed(0) + ' nm'], [L('접합 용량', 'Junction capacitance'), j.C.toFixed(0) + ' nF/cm²'], [L('전류 밀도', 'Current density'), (s.v < 0 ? '−' : '') + sci(Math.abs(jV(Math.abs(s.v) < 0.004 ? 0 : s.v, 298, false))) + ' A/cm²']]; },
    say: (s) => (s.v > 0.35 ? L('장벽이 낮아져 다수 캐리어가 넘어간다. 넘어간 쪽에서 소수 캐리어가 되어 퍼지다 재결합한다.', 'The barrier is low. Majority carriers cross it, spread as minority carriers and recombine.') : s.v > 0.04 ? L('장벽은 낮아졌지만 아직 넘는 캐리어가 적다.', 'The barrier is lower, but few carriers can cross yet.') : s.v < -0.04 ? L('장벽이 높아져 다수 캐리어가 막힌다. 열로 생긴 소수 캐리어만 전계에 쓸려 간다.', 'The barrier is higher and blocks majority carriers. Only thermally generated minority carriers are swept across.') : L('확산과 드리프트가 상쇄되어 알짜 전류가 0이다.', 'Diffusion and drift cancel, so the net current is zero.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, v = s.v, j = jn(1e17, 1e17, v), lw = nr ? W - 2 * pad : Math.round((W - 2 * pad) * 0.66), o = { x0: pad, y0: 26, w: lw, h: nr ? 92 : 104, sx: nr ? 18 : 23 }; o.xj = o.x0 + lw / 2; const px = lw * 0.3 / 135; o.dp = j.xp * px; o.dn = j.xn * px;
      tx(g, L('P형', 'P-type'), o.x0, 17, { c: P.p, s: 13, w: 800 }); tx(g, L('N형', 'N-type'), o.x0 + o.w, 17, { c: P.n, s: 13, w: 800, a: 'right' }); tx(g, L('공핍층', 'Depletion'), o.xj, 17, { c: P.e, s: 12, w: 800, a: 'center' });
      sect(g, P, o); crowd(g, P, o, t, nr ? [30, 30] : [52, 52]);
      // 에너지 밴드: 전자 에너지가 위쪽. 눈금은 그대로(1 eV = pe px)
      const yb = o.y0 + o.h + 24, hb = nr ? 168 : H - yb - 8, pe = (hb - 26) / (2.9 + EG), B = j.b, top = yb + 16, U = (x) => { const d = x - o.xj; if (d <= -o.dp) return B; if (d >= o.dn) return 0; const z = d < 0 ? (d + o.dp) / o.dp : 1 - (o.dn - d) / o.dn; return d < 0 ? B - B / 2 * z * z : B / 2 * (1 - z) ** 2; };
      const base = top + 1.45 * pe, ec = (x) => base + (B / 2 - U(x)) * pe, ev = (x) => ec(x) + EG * pe;
      const A = [], C = []; for (let x = o.x0; x <= o.x0 + lw; x += 3) { A.push([x, ec(x)]); C.push([x, ev(x)]); }
      g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); C.slice().reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.fillStyle = P.soft; g.fill();
      ln(g, [[o.xj - o.dp, o.y0 + o.h], [o.xj - o.dp, yb + hb]], P.line, 1, [3, 4]); ln(g, [[o.xj + o.dn, o.y0 + o.h], [o.xj + o.dn, yb + hb]], P.line, 1, [3, 4]);
      ln(g, A, P.ink, 2.2); ln(g, C, P.ink, 2.2); const xl = o.x0 + 2, xr = o.x0 + lw - 2, efp = ev(o.x0) - VT0 * Math.log(1.83e19 / 1e17) * pe, efn = ec(o.x0 + lw) + VT0 * Math.log(2.82e19 / 1e17) * pe;
      tx(g, 'E_{C}', xl, ec(xl) - 7, { c: P.ink, s: 13 }); tx(g, 'E_{V}', xr, ev(xr) + 17, { c: P.ink, s: 13, a: 'right' });
      ln(g, [[o.x0, efp], [o.xj - o.dp * 0.2, efp]], P.ok, 1.6, [6, 4]); ln(g, [[o.xj + o.dn * 0.2, efn], [o.x0 + lw, efn]], P.ok, 1.6, [6, 4]); if (Math.abs(v) < 0.02) ln(g, [[o.x0, efp], [o.x0 + lw, efn]], P.ok, 1.6, [6, 4]);
      tx(g, Math.abs(v) < 0.02 ? 'E_{F}' : 'E_{Fn}', xr, efn + 15, { c: P.ok, s: 12.5, a: 'right' }); if (Math.abs(v) >= 0.02) tx(g, 'E_{Fp}', xl, efp - 5, { c: P.ok, s: 12.5 });
      // 밴드 위의 캐리어
      const nb = nr ? 9 : 13; for (let i = 0; i < nb; i++) { const q = wig(i, t, 1.6), span = lw / 2 - o.dn - 22; elec(g, P, o.xj + o.dn + 12 + span * ((i + 0.5) / nb) + q[0], ec(xr) - 7 - hsh(i) * 7 - Math.abs(q[1]), 1, 3.5); hole(g, P, o.xj - o.dp - 12 - span * ((i + 0.5) / nb) + q[0], ev(xl) + 7 + hsh(i + 30) * 7 + Math.abs(q[1]), 1, 3.4); }
      // 흐름: 순방향은 장벽을 넘어가고, 역방향은 소수 캐리어가 쓸려 간다
      const fw = clamp(v / 0.66, 0, 1) ** 2.2, n = Math.round(fw * (nr ? 9 : 14)), lim = lw / 2 - 12;
      for (let i = 0; i < n; i++) {
        const z = (t * 0.42 + i / Math.max(1, n)) % 1, id = Math.floor(t * 0.42 + i / Math.max(1, n)) * 31 + i, end = 0.45 + hsh(id) * 0.5, c = z / end, yy = o.y0 + 12 + hsh(id + 5) * (o.h - 24); if (c > 1.25) continue;
        const X = mix(-o.dp - 26, o.dn + (lim - o.dn) * end, Math.min(c, 1)), a = Math.min(1, c * 8);
        if (c < 1) { hole(g, P, o.xj + X, yy, a); elec(g, P, o.xj - X, o.y0 + o.h - (yy - o.y0), a); elec(g, P, o.xj - X, ec(o.xj - X) - 8 - hsh(id) * 5, a, 3.5); hole(g, P, o.xj + X, ev(o.xj + X) + 8 + hsh(id) * 5, a, 3.4); } else { const f = (c - 1) / 0.25; flash(g, P, o.xj + X, yy, f); flash(g, P, o.xj - X, o.y0 + o.h - (yy - o.y0), f); }
      }
      if (v < -0.04) { const z = (t / 2.6) % 1, a = Math.min(1, z * 6, (1 - z) * 6), X = mix(-o.dp - 30, o.dn + 30, z); elec(g, P, o.xj + X, o.y0 + o.h * 0.32, a); elec(g, P, o.xj + X, ec(o.xj + X) - 7, a, 3.5); hole(g, P, o.xj - X, o.y0 + o.h * 0.7, a); hole(g, P, o.xj - X, ev(o.xj - X) + 7, a, 3.4); }
      // 장벽 높이
      const Xb = o.xj + Math.min(o.dn + 16, lw / 2 - 74), yt = ec(xl), yd = ec(xr); ln(g, [[o.xj - o.dp, yt], [Xb + 6, yt]], P.ac, 1, [2, 3]); if (yd - yt > 12) { arw(g, Xb, yd - 2, Xb, yt + 1, P.ac, 1.6); tx(g, L('장벽 ', 'Barrier ') + `${(j.vbi - v).toFixed(2)} eV`, Xb + 8, Math.min(yt + 16, (yt + yd) / 2 + 5), { c: P.ac, s: 12.5, w: 800, bg: P.bg }); } else tx(g, L('장벽 ', 'Barrier ') + `${(j.vbi - v).toFixed(2)} eV`, Xb + 8, yt - 20, { c: P.ac, s: 12.5, w: 800 });
      // 전류–전압 곡선
      const gx = nr ? pad + 8 : o.x0 + lw + 34, gw = W - pad - gx - 4, gy = nr ? yb + hb + 16 : 30, gh = (nr ? H - 8 : H - 30) - gy, X0 = gx + gw * 2 / 2.75, Y0 = gy + gh * (nr ? 0.8 : 0.8), jm = jV(0.7, 298, false), vx = (q) => X0 + q * gw / 2.75, iy = (q) => Y0 - jV(q, 298, false) / jm * (Y0 - gy - 6);
      ln(g, [[gx, Y0], [gx + gw, Y0]], P.line, 1.2); ln(g, [[X0, gy], [X0, gy + gh]], P.line, 1.2); const cv = []; for (let q = -2; q <= 0.7; q += 0.01) cv.push([vx(q), iy(q) + (q < 0 ? 2.5 : 0)]); ln(g, cv, P.ac, 2.4);
      tx(g, L('전류', 'Current'), X0 - 7, gy + 10, { c: P.sub, s: 12, a: 'right' }); tx(g, L('전압', 'Voltage'), gx, Y0 - 7, { c: P.sub, s: 12 }); g.beginPath(); g.arc(vx(v), iy(v) + (v < 0 ? 2.5 : 0), 6, 0, TAU); g.fillStyle = P.ac; g.fill(); g.lineWidth = 2.5; g.strokeStyle = P.bg; g.stroke();
    }
  };

  // ========== 4. 전류–전압 특성 ==========
  REG['pn-iv'] = {
    title: () => L('전류–전압 특성', 'Current–voltage characteristic'), h: (w) => (w < 520 ? 300 : 340), st: { v: 0.5, T: 25, ax: 'log', m: 'id' },
    ctl: [{ k: 'v', n: () => L('순방향 전압', 'Forward voltage'), min: 0.02, max: 0.85, step: 0.005, f: (s) => s.v.toFixed(2) + ' V' }, { k: 'T', n: () => L('온도', 'Temperature'), min: 25, max: 125, step: 1, f: (s) => Math.round(s.T) + ' °C' },
      { k: 'ax', seg: [['log', () => L('로그 눈금', 'Log scale')], ['lin', () => L('선형 눈금', 'Linear scale')]] }, { k: 'm', seg: [['id', () => L('이상적인 접합', 'Ideal junction')], ['re', () => L('실제 접합', 'Real junction')]] }],
    auto(s, t) { const q = t % 24; s.T = 25; s.v = q < 7 ? mix(0.1, 0.72, ease(q / 6)) : q < 12 ? 0.5 : q < 17 ? 0.5 : mix(0.1, 0.84, ease((q - 17) / 6)); if (q >= 7 && q < 17) s.T = 25 + 100 * Math.sin(Math.PI * (q - 7) / 10) ** 2; s.ax = 'log'; s.m = q >= 17 ? 're' : 'id'; },
    read(s) { const T = s.T + 273, r = s.m === 're'; return [[L('전류 밀도', 'Current density'), sci(jV(s.v, T, r)) + ' A/cm²'], [L('전류 10배당 전압', 'Voltage per decade'), (() => { const a = jV(s.v, T, r), b = jV(s.v + 0.002, T, r); return Math.round(2 / Math.log10(b / a)) + ' mV'; })()], [L('포화 전류 밀도', 'Saturation current'), sci(J0(T)) + ' A/cm²']]; },
    say: (s) => (s.ax === 'lin' ? L('선형 눈금에서는 0.6~0.7 V 부근에서 갑자기 켜지는 것처럼 보인다.', 'On a linear scale the diode seems to switch on suddenly near 0.6–0.7 V.') : s.m === 're' ? (s.v < 0.34 ? L('낮은 전압: 공핍층 안의 재결합 전류가 더 크다.', 'Low voltage: recombination inside the depletion region dominates.') : s.v < 0.74 ? L('중간 전압: 확산 전류가 지배하는 이상적인 구간.', 'Mid voltage: diffusion current dominates, close to ideal.') : L('높은 전압: 중성 영역의 직렬 저항에 전압이 걸려 기울기가 눕는다.', 'High voltage: series resistance takes part of the voltage and the curve bends over.')) : s.T > 35 ? L('온도가 오르면 같은 전압에서 전류가 크게 늘고, 곡선은 왼쪽으로 옮겨 간다.', 'Heating raises the current at a given voltage; the curve shifts left.') : L('로그 눈금에서는 직선이다. 약 60 mV마다 전류가 10배가 된다.', 'On a log scale it is a straight line: about 60 mV per tenfold current.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, x0 = nr ? 46 : 62, x1 = W - (nr ? 12 : 26), y0 = 16, y1 = H - 34, lg = s.ax === 'log', T = s.T + 273, r = s.m === 're', X = (v) => x0 + v / 0.9 * (x1 - x0), lo = -12, hi = 2, Y = (j) => (lg ? y1 - (Math.log10(Math.max(j, 1e-14)) - lo) / (hi - lo) * (y1 - y0) : y1 - j / 1 * (y1 - y0));
      for (let e = lo; e <= hi; e += 2) { const yy = lg ? Y(10 ** e) : y1 - (e - lo) / (hi - lo) * (y1 - y0); ln(g, [[x0, yy], [x1, yy]], P.line, e === lo ? 1.4 : 0.8); tx(g, lg ? `10^{${e}}`.replace('-', '−') : ((e - lo) / (hi - lo)).toFixed(1), x0 - 7, yy + 4, { c: P.sub, s: 11.5, a: 'right' }); }
      for (let v = 0; v <= 0.81; v += 0.2) { ln(g, [[X(v), y0], [X(v), y1]], P.line, v ? 0.8 : 1.4); tx(g, v.toFixed(1), X(v), y1 + 16, { c: P.sub, s: 11.5, a: 'center' }); }
      tx(g, L('전압 (V)', 'Voltage (V)'), x1, y1 + 29, { c: P.sub, s: 12, a: 'right' }); tx(g, 'A/cm²', x0 + 7, y0 + 11, { c: P.sub, s: 12 });
      g.save(); g.beginPath(); g.rect(x0, y0 - 2, x1 - x0, y1 - y0 + 2); g.clip();
      const cv = (TT, re) => { const p = []; for (let vj = 0.002; vj < 0.95; vj += 0.004) { const jj = jJ(vj, TT, re), v = re ? vj + jj * RS : vj; if (v > 0.92) { p.push([X(v), Y(jj)]); break; } p.push([X(v), Y(jj)]); } return p; };
      if (s.T > 27) ln(g, cv(298, r), P.sub, 1.6, [5, 5]); if (r) ln(g, cv(T, false), P.sub, 1.4, [2, 4]); ln(g, cv(T, r), s.T > 27 ? P.p : P.ac, 2.8); g.restore();
      if (s.T > 27 && lg) tx(g, '25 °C', X(0.42), Y(jV(0.42, 298, r)) + 18, { c: P.sub, s: 12 });
      if (r && lg && s.T < 30) [[0.2, L('재결합 전류', 'Recombination'), -6, -14, 'right'], [0.56, L('이상적인 구간', 'Ideal region'), 12, 16, 'left'], [0.87, L('직렬 저항', 'Series resistance'), 0, 26, 'right']].forEach(([v, n, dx, dy, a]) => tx(g, n, Math.max(X(v) + dx, a === 'right' ? x0 + (nr ? 72 : 90) : 0), Y(jV(v, T, true)) + dy, { c: P.e, s: 12.5, w: 800, a, bg: P.bg }));
      const j = jV(s.v, T, r), cx = X(s.v), cy = clamp(Y(j), y0, y1); ln(g, [[cx, y1], [cx, cy], [x0, cy]], s.T > 27 ? P.p : P.ac, 1, [3, 4]);
      if (lg && !r && s.v > 0.2 && s.v < 0.7) { const dv = vt(T) * Math.LN10, xa = X(s.v + dv), ya = Y(j * 10); ln(g, [[cx, cy], [xa, cy], [xa, ya]], P.e, 1.8); tx(g, L(`${Math.round(dv * 1000)} mV에 10배`, `×10 per ${Math.round(dv * 1000)} mV`), xa + 8, cy + 3, { c: P.e, s: 12.5, w: 800, bg: P.bg }); }
      g.beginPath(); g.arc(cx, cy, 6.5, 0, TAU); g.fillStyle = s.T > 27 ? P.p : P.ac; g.fill(); g.lineWidth = 2.5; g.strokeStyle = P.bg; g.stroke();
    }
  };

  // ========== 5. 역방향 항복 ==========
  const AV = { bv: 60, n: 1e16 }, ZN = { bv: 4, n: 2e18 };
  REG['pn-break'] = {
    title: () => L('역방향 항복', 'Reverse breakdown'), h: (w) => (w < 520 ? 318 : 336), st: { m: 'av', r: 0.5 },
    ctl: [{ k: 'm', seg: [['av', () => L('애벌런치 항복', 'Avalanche')], ['zn', () => L('제너 항복', 'Zener')]] }, { k: 'r', n: () => L('역방향 전압', 'Reverse voltage'), min: 0.1, max: 1, step: 0.005, f: (s) => `${(s.r * (s.m === 'av' ? AV.bv : ZN.bv)).toFixed(s.m === 'av' ? 0 : 1)} V` }],
    auto(s, t) { const q = t % 22; s.m = q < 11 ? 'av' : 'zn'; s.r = mix(0.3, 1, ease(((q % 11) - 0.8) / 5)); },
    read(s) { const a = s.m === 'av', V = s.r * (a ? AV.bv : ZN.bv), W = a ? Math.sqrt(2 * EPS / Q / AV.n * (V + 0.8)) * 1e4 : jn(ZN.n, ZN.n, -V).W, E = a ? 2 * (V + 0.8) / (W * 1e-4) / 1e6 : jn(ZN.n, ZN.n, -V).E; return [[L('공핍층 폭', 'Depletion width'), a ? W.toFixed(1) + ' µm' : W.toFixed(0) + ' nm'], [L('최대 전계', 'Peak field'), E.toFixed(2) + ' MV/cm'], a ? [L('전류 증배', 'Multiplication'), s.r > 0.995 ? L('발산', 'Diverges') : '×' + (1 / (1 - s.r ** 4)).toFixed(1)] : [L('터널링 거리', 'Tunneling distance'), (EG / (E * 1e6) * 1e7).toFixed(1) + ' nm']]; },
    say: (s) => (s.m === 'av' ? (s.r < 0.72 ? L('전자가 에너지를 얻어도 격자와 부딪치며 잃는다.', 'Electrons gain energy but lose it again to the lattice.') : L('전계에서 얻은 에너지로 원자를 때려 새 전자–정공 쌍을 만들고, 그 캐리어가 다시 쌍을 만든다.', 'Electrons gain enough energy to knock loose new electron–hole pairs, which then create more.')) : s.r < 0.6 ? L('공핍층이 수십 nm로 얇지만 아직 터널링이 드물다.', 'The region is only tens of nanometres wide, but tunneling is still rare.') : L('P쪽 가전자대의 전자가 금지대를 통과해 N쪽 전도대로 곧바로 넘어간다.', 'Electrons in the P-side valence band tunnel through the gap straight into the N-side conduction band.')),
    draw(g, W, H, s, t, P, dt, M) {
      const nr = W < 520, av = s.m === 'av', pad = nr ? 10 : 26, eg = nr ? 40 : 46, half = (W - 2 * pad) * (av ? 0.37 : 0.085), xj = W * (av ? 0.5 : 0.44), drop = av ? mix(50, H - 128, s.r) : mix(34, H - 128, s.r), yT = 44, a = xj - half, b = xj + half;
      const ec = (x) => { const z = clamp((x - a) / (b - a), 0, 1); return yT + drop * (z < 0.5 ? 2 * z * z : 1 - 2 * (1 - z) ** 2); }, ev = (x) => ec(x) + eg;
      g.fillStyle = P.dep; g.fillRect(a, 24, b - a, H - 50); const A = [], C = []; for (let x = pad; x <= W - pad; x += 2) { A.push([x, ec(x)]); C.push([x, ev(x)]); }
      g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); C.slice().reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.fillStyle = P.soft; g.fill(); ln(g, A, P.ink, 2.2); ln(g, C, P.ink, 2.2);
      tx(g, L('P형', 'P-type'), pad, 16, { c: P.p, s: 13, w: 800 }); tx(g, L('N형', 'N-type'), W - pad, H - 8, { c: P.n, s: 13, w: 800, a: 'right' }); tx(g, L('공핍층', 'Depletion region'), xj, 16, { c: P.e, s: 12.5, w: 800, a: 'center' });
      tx(g, 'E_{C}', pad, yT - 7, { c: P.ink, s: 13 }); tx(g, 'E_{V}', pad, yT + eg + 18, { c: P.ink, s: 13 }); tx(g, L('세로 방향은 축소', 'Vertical axis compressed'), pad, H - 8, { c: P.sub, s: 11.5 });
      if (M.m !== s.m) { M.m = s.m; M.q = []; M.nx = 0; } M.q = M.q || [];
      if (av) {
        M.nx -= dt; if (M.nx <= 0 && M.q.length < 70) { M.q.push({ k: 'e', x: a - 24, y: ec(a) - 6, h: 0 }); M.nx = 0.7 + Math.random() * 0.8; M.q[M.q.length - 1].y -= Math.random() * 9; }
        const th = eg * 1.15, pr = clamp((s.r - 0.66) / 0.3, 0, 1), add = [];
        M.q.forEach((c) => {
          c.h += dt; if (c.k === 'f') { flash(g, P, c.x, c.y, c.h / 0.45); c.dead = c.h > 0.45; return; }
          if (c.k === 'h') { c.x -= (a < c.x ? 92 : 30) * dt; hole(g, P, c.x, ev(c.x) + 7, clamp((c.x - pad) / 24, 0, 1)); c.dead = c.x < pad; return; }
          c.x += (c.x > a && c.x < b ? 96 : 42) * dt; const e = ec(c.x) - 6; if (c.x > b) c.y += (e - c.y) * Math.min(1, dt * 7);
          if (e - c.y > th && c.x < b) { if (Math.random() < pr && M.q.length < 70) { add.push({ k: 'f', x: c.x, y: e - 4, h: 0 }, { k: 'e', x: c.x - 5, y: e, h: 0 }, { k: 'h', x: c.x - 5, y: 0, h: 0 }); c.y = e; } else c.y += (e - c.y) * 0.72; }
          elec(g, P, c.x, c.y, clamp((W - pad - c.x) / 24, 0, 1)); c.dead = c.x > W - pad;
        }); M.q = M.q.filter((c) => !c.dead).concat(add);
      } else {
        for (let i = 0; i < 16; i++) { const q = wig(i, t, 1.4); elec(g, P, pad + 10 + (a - pad - 16) * ((i % 8 + 0.5) / 8) + q[0], ev(pad) + 8 + (i >> 3) * 11 + Math.abs(q[1]), 1, 3.5); }
        M.nx -= dt; const pr = clamp((s.r - 0.45) / 0.55, 0, 1) ** 2, room = drop - eg; if (M.nx <= 0 && room > 8 && pr > 0.01) { const f = ev(a) + 6 + Math.random() * Math.min(room - 6, 46); M.q.push({ x: a - 20, y: f, h: 0 }); M.nx = mix(1.3, 0.13, pr); }
        M.q.forEach((c) => { c.h += dt; let xa = a, xb = b; for (let x = a; x < b; x++) { if (ev(x) < c.y) xa = x; if (ec(x) < c.y) xb = x; } const inG = c.x > xa && c.x < xb; if (inG || (c.x > xa - 30 && c.x < xb + 30)) ln(g, [[xa, c.y], [xb, c.y]], P.e, 1.6, [3, 3]); c.x += (inG ? 210 : 74) * dt; elec(g, P, c.x, c.y, (inG ? 0.45 : 1) * clamp((W - pad - c.x) / 24, 0, 1)); if (c.x > xb + 8) c.y += (ec(c.x) - 7 - c.y) * Math.min(1, dt * 3); c.dead = c.x > W - pad; });
        M.q = M.q.filter((c) => !c.dead);
      }
      // 오른쪽 위 빈자리: 역방향 전류 곡선
      const gw = nr ? 92 : 176, gh = nr ? 74 : 104, gx = W - pad - gw, gy = 26, I = (r) => clamp(av ? 0.05 / (1 - Math.min(r, 0.9999) ** 9) - 0.05 : Math.exp((r - 1) * 7), 0, 1); if (!av || gx > b - 40 || !nr) { rr(g, gx - 8, gy - 6, gw + 12, gh + 24, 8); g.fillStyle = P.bg; g.fill(); g.strokeStyle = P.line; g.lineWidth = 1; g.stroke(); const p = []; for (let r = 0; r <= 1.0001; r += 0.01) p.push([gx + r * (gw - 8), gy + gh - 4 - I(r) * (gh - 10)]); ln(g, [[gx, gy], [gx, gy + gh - 4], [gx + gw - 4, gy + gh - 4]], P.line, 1.2); ln(g, p, P.ac, 2.2); g.beginPath(); g.arc(gx + s.r * (gw - 8), gy + gh - 4 - I(s.r) * (gh - 10), 5, 0, TAU); g.fillStyle = P.ac; g.fill(); tx(g, L('역방향 전압', 'Reverse voltage'), gx + gw - 4, gy + gh + 12, { c: P.sub, s: 11.5, a: 'right' }); tx(g, L('전류', 'Current'), gx + 6, gy + 9, { c: P.sub, s: 11.5 }); }
    }
  };

  // ========== 6. 동작 구간별 쓰임 ==========
  const USE = {
    rect: { n: () => L('정류 다이오드', 'Rectifier'), d: () => L('순방향은 통과시키고 역방향은 막아, 교류에서 한쪽 방향의 전류만 꺼낸다.', 'Passes forward current and blocks reverse, so only one half of an AC wave gets through.'), b: () => L('순방향과 역방향', 'Forward and reverse') },
    zen: { n: () => L('제너 다이오드', 'Zener diode'), d: () => L('항복 구간에서는 전류가 변해도 전압이 거의 일정하다. 기준 전압과 과전압 보호에 쓴다.', 'In breakdown the voltage barely changes with current: used for references and over-voltage protection.'), b: () => L('역방향 항복', 'Reverse breakdown') },
    pd: { n: () => L('포토다이오드', 'Photodiode'), d: () => L('역방향으로 공핍층을 넓혀 두고 빛이 만든 전자–정공 쌍을 전계로 모은다. 이미지 센서의 화소가 이 구조이다.', 'Reverse bias widens the region; its field collects the pairs made by light. Image-sensor pixels work this way.'), b: () => L('역방향, 빛', 'Reverse, lit') },
    sol: { n: () => L('태양전지', 'Solar cell'), d: () => L('빛이 만든 캐리어를 내장 전계가 갈라놓아 외부로 전력을 낸다. 전압은 순방향이고 전류는 반대로 흐른다.', 'The built-in field separates light-generated carriers and delivers power: forward voltage, reverse current.'), b: () => L('순방향 전압, 반대 방향 전류', 'Forward voltage, reverse current') },
    led: { n: () => L('발광 다이오드', 'LED'), d: () => L('순방향으로 넣은 전자와 정공이 재결합하며 빛을 낸다. 실리콘 대신 직접 천이형 반도체를 쓴다.', 'Injected electrons and holes recombine and emit light. Direct-gap materials are used instead of silicon.'), b: () => L('순방향', 'Forward') },
    var: { n: () => L('가변 용량 다이오드', 'Varactor'), d: () => L('역방향 전압으로 공핍층 폭을 바꾸면 접합 용량이 변한다. 주파수를 맞추는 회로에 쓴다.', 'Reverse voltage changes the depletion width and so the capacitance. Used to tune frequency.'), b: () => L('역방향', 'Reverse') }
  };
  REG['pn-use'] = {
    title: () => L('동작 구간별 쓰임', 'Uses by operating region'), h: (w) => (w < 520 ? 380 : 290), st: { k: 'rect' }, ctl: [{ k: 'k', seg: Object.keys(USE).map((k) => [k, USE[k].n]), wrap: 1 }],
    auto(s, t) { s.k = Object.keys(USE)[Math.floor(t / 4.5) % 6]; }, read: (s) => [[L('동작 구간', 'Operating region'), USE[s.k].b()]], say: (s) => USE[s.k].d(),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, k = s.k, pad = nr ? 10 : 26, gw = nr ? W - 2 * pad : (W - 2 * pad) * 0.48, gh = nr ? 196 : H - 20, x0 = pad, y0 = 10, X0 = x0 + gw * 0.52, Y0 = y0 + gh * 0.52, lit = k === 'pd' || k === 'sol', il = gh * 0.2;
      const I = (u) => (u > 0 ? (Math.exp(u * 7) - 1) / (Math.exp(7 * 0.62) - 1) * gh * 0.46 : u < -0.72 ? -(Math.exp((-u - 0.72) * 26) - 1) * 7 - 3 : u * 4), pt = (u, L2) => [X0 + u * gw * 0.5, Y0 - I(u) + (L2 ? il : 0)];
      ln(g, [[x0, Y0], [x0 + gw, Y0]], P.line, 1.2); ln(g, [[X0, y0], [X0, y0 + gh]], P.line, 1.2); tx(g, 'V', x0 + gw - 2, Y0 - 6, { c: P.sub, s: 13, a: 'right' }); tx(g, 'I', X0 + 7, y0 + 11, { c: P.sub, s: 13 });
      g.save(); g.beginPath(); g.rect(x0, y0, gw, gh); g.clip(); const cv = (a, b, L2) => { const p = []; for (let u = a; u <= b; u += 0.005) p.push(pt(u, L2)); return p; }; ln(g, cv(-0.95, 0.64), P.sub, 1.8); if (lit) ln(g, cv(-0.95, 0.7, true), P.e, 1.8, [5, 4]);
      const R = { rect: [-0.6, 0.62], zen: [-0.88, -0.735], pd: [-0.6, -0.1], sol: [0.02, 0.46], led: [0.34, 0.62], var: [-0.6, -0.05] }[k]; ln(g, cv(R[0], R[1], lit), P.ac, 5); g.restore();
      const tr = k === 'rect' ? Math.sin(t * 1.8) : Math.sin(t * 1.1) * 0.5 + 0.5, u = k === 'rect' ? (tr > 0 ? tr * 0.6 : tr * 0.58) : mix(R[0], R[1], 0.1 + tr * 0.8), q = pt(u, lit); g.beginPath(); g.arc(q[0], clamp(q[1], y0 + 4, y0 + gh - 4), 6.5, 0, TAU); g.fillStyle = P.ac; g.fill(); g.lineWidth = 2.5; g.strokeStyle = P.bg; g.stroke();
      if (lit) tx(g, L('빛을 받은 곡선', 'Under light'), pt(-0.66, true)[0], pt(-0.5, true)[1] + 19, { c: P.e, s: 12 });
      // 오른쪽(폰은 아래): 그 구간에서 일어나는 일
      const bx = nr ? pad : x0 + gw + 34, bw = W - pad - bx, by = nr ? y0 + gh + 12 : 24, bh = H - by - (nr ? 8 : 24);
      if (k === 'rect' || k === 'zen') {
        const wv = (fn, yy, hh, c, n) => { ln(g, [[bx, yy + hh / 2], [bx + bw, yy + hh / 2]], P.line, 1); const p = []; for (let x = 0; x <= bw; x += 2) p.push([bx + x, yy + hh / 2 - fn(t * 1.8 - (bw - x) / 26) * hh * 0.42]); ln(g, p, c, 2.4); tx(g, n, bx, yy + 4, { c: P.sub, s: 12 }); };
        if (k === 'rect') { wv(Math.sin, by + 6, bh / 2 - 12, P.sub, L('입력', 'Input')); wv((a) => Math.max(0, Math.sin(a)), by + bh / 2 + 10, bh / 2 - 12, P.ac, L('출력', 'Output')); } else { const f = (a) => 0.72 + 0.26 * Math.sin(a) + 0.08 * Math.sin(a * 2.7); wv(f, by + 6, bh / 2 - 12, P.sub, L('입력 전압', 'Input voltage')); wv((a) => Math.min(f(a), 0.5), by + bh / 2 + 10, bh / 2 - 12, P.ac, L('출력 전압', 'Output voltage')); }
      } else {
        const wd = k === 'var' ? 0.1 + 0.22 * Math.sqrt(0.08 + 1 - tr) : k === 'pd' ? 0.27 : k === 'led' ? 0.06 : 0.17, o = { x0: bx, y0: by + (lit ? 22 : 8), w: bw, h: bh - (lit ? 24 : k === 'var' ? 34 : 10), sx: 21 }; o.xj = bx + bw / 2; o.dp = o.dn = bw * wd; sect(g, P, o); crowd(g, P, o, t, [nr ? 20 : 24, nr ? 20 : 24]);
        const wave = (x, y, a, len, c) => { g.save(); g.translate(x, y); g.rotate(a); const p = []; for (let i = 0; i <= len; i += 1.5) p.push([i, Math.sin(i * 0.75) * 3]); ln(g, p, c, 1.7); g.restore(); };
        if (lit) for (let i = 0; i < 4; i++) { const z = (t * 0.5 + i / 4) % 1, id = Math.floor(t * 0.5 + i / 4) * 7 + i, X = o.xj + (hsh(id) - 0.5) * o.dp * 1.4, Y = o.y0 + o.h * (0.2 + 0.6 * hsh(id + 3)); if (z < 0.3) { const yy = mix(o.y0 - 24, Y - 20, z / 0.3); wave(X, yy, Math.PI / 2, 20, P.e); } else { const d = (z - 0.3) / 0.7 * (o.dp + 46), a = Math.min(1, (1 - z) * 5); flash(g, P, X, Y, (z - 0.3) / 0.14); elec(g, P, X + d, Y, a); hole(g, P, X - d, Y, a); } }
        if (k === 'led') for (let i = 0; i < 5; i++) { const z = (t * 0.55 + i / 5) % 1, id = Math.floor(t * 0.55 + i / 5) * 9 + i, Y = o.y0 + o.h * (0.15 + 0.7 * hsh(id)), X = o.xj + (hsh(id + 2) - 0.5) * 46; if (z < 0.5) { const d = (0.5 - z) * 2 * bw * 0.3; hole(g, P, X - d, Y); elec(g, P, X + d, Y); } else { const d = (z - 0.5) * 2; flash(g, P, X, Y, d * 1.6); g.globalAlpha = 1 - d; const a = hsh(id + 4) * TAU; wave(X + Math.cos(a) * (6 + d * 46), Y + Math.sin(a) * (6 + d * 30), a, 18, P.e); g.globalAlpha = 1; } }
        if (k === 'var') { arw(g, o.xj, o.y0 + o.h + 12, o.xj - o.dp, o.y0 + o.h + 12, P.e, 1.6); arw(g, o.xj, o.y0 + o.h + 12, o.xj + o.dn, o.y0 + o.h + 12, P.e, 1.6); tx(g, L('폭이 넓을수록 용량 감소', 'Wider region, smaller capacitance'), o.xj, o.y0 + o.h + 30, { c: P.e, s: 12, a: 'center' }); }
      }
    }
  };

  // ---------- 틀 ----------
  const CSS = `.lf{margin:1.9rem 0!important;padding:0;border:1px solid var(--lf-l);border-radius:18px;background:var(--lf-b);overflow:hidden;--lf-l:#dfe5ee;--lf-b:#fff;--lf-s:#f6f8fb;--lf-i:#0f172a;--lf-m:#566579;--lf-a:#4f46e5;--lf-p:#e11d48;--lf-n:#2563eb}html.dark .lf{--lf-l:#26344f;--lf-b:#0f1729;--lf-s:#131d33;--lf-i:#f1f5f9;--lf-m:#9fb0c6;--lf-a:#a5b4fc;--lf-p:#fb7185;--lf-n:#60a5fa}
.lf-h{display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.55rem .5rem .1rem 1.15rem}.lf-h b{font-size:1rem;font-weight:800;letter-spacing:-.01em;color:var(--lf-i)}.lf-h button{display:grid;place-items:center;width:2.75rem;height:2.75rem;border:0;border-radius:50%;background:none;color:var(--lf-m)}.lf-h svg{width:1.15rem;height:1.15rem}
.lf-c{display:block;width:100%;touch-action:pan-y}.lf-r{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(8.2rem,1fr));gap:1px;margin:.5rem 0 0!important;border-top:1px solid var(--lf-l);border-bottom:1px solid var(--lf-l);background:var(--lf-l)}.lf-r div{padding:.5rem .4rem .5rem 1.15rem;background:var(--lf-b)}.lf-r dt{margin:0;font-size:.78rem;font-weight:600;line-height:1.5;color:var(--lf-m)}.lf-r dd{margin:0!important;padding:0!important;font-size:1.02rem;font-weight:800;line-height:1.5;color:var(--lf-i);font-variant-numeric:tabular-nums;white-space:nowrap}
@media(max-width:600px){.lf-r{grid-template-columns:1fr 1fr}.lf-r div:last-child:nth-child(odd){grid-column:1/-1}.lf-g.w button{font-size:.82rem;line-height:1.35;white-space:normal;word-break:keep-all}}
.lf-k{display:flex;flex-wrap:wrap;gap:.7rem 1.6rem;padding:.95rem 1.15rem .3rem}.lf-k label{flex:1 1 14rem;min-width:0}.lf-k label>span{display:flex;justify-content:space-between;gap:.6rem;font-size:.88rem;font-weight:700;line-height:1.5;color:var(--lf-m)}.lf-k label b{font-weight:800;color:var(--lf-a);font-variant-numeric:tabular-nums;white-space:nowrap}.lf-k .p b{color:var(--lf-p)}.lf-k .n b{color:var(--lf-n)}
.lf-k input{display:block;width:100%;height:2.3rem;margin:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer}.lf-k input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:var(--lf-l)}.lf-k input::-moz-range-track{height:6px;border-radius:3px;background:var(--lf-l)}.lf-k input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-9px;border:4px solid var(--lf-b);border-radius:50%;background:var(--lf-a);box-shadow:0 1px 5px rgba(15,23,42,.35)}.lf-k input::-moz-range-thumb{width:17px;height:17px;border:4px solid var(--lf-b);border-radius:50%;background:var(--lf-a);box-shadow:0 1px 5px rgba(15,23,42,.35)}.lf-k .p input::-webkit-slider-thumb{background:var(--lf-p)}.lf-k .n input::-webkit-slider-thumb{background:var(--lf-n)}.lf-k input:focus-visible{outline:2px solid var(--lf-a);outline-offset:2px;border-radius:8px}
.lf-t{position:relative;display:block!important;height:1.2rem;margin:-.35rem 12px 0}.lf-t i{position:absolute;transform:translateX(-50%);font-style:normal;font-size:.78rem;font-weight:600;color:var(--lf-m);white-space:nowrap}.lf-t i:first-child{transform:none;margin-left:-12px}.lf-t i:last-child{transform:translateX(-100%);margin-left:12px}
.lf-g{display:flex;flex:1 1 14rem;gap:3px;padding:3px;border-radius:12px;background:var(--lf-s)}.lf-g button{flex:1;min-height:2.5rem;padding:0 .5rem;border:0;border-radius:9px;background:none;font-size:.88rem;font-weight:700;color:var(--lf-m);white-space:nowrap}.lf-g button[aria-pressed=true]{background:var(--lf-b);color:var(--lf-a);box-shadow:0 1px 3px rgba(15,23,42,.16)}.lf-g.w{display:grid;grid-template-columns:repeat(3,1fr)}@media(min-width:760px){.lf-g.w{grid-template-columns:repeat(6,1fr)}}
.lf-y{min-height:3.4em;margin:0!important;padding:.55rem 1.15rem 1rem;font-size:.94rem;line-height:1.7;color:var(--lf-m)}.lf-y:first-letter{margin:0}`;
  const IC = { play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.500z"/></svg>', pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.600v14H7zM13.400 5H17v14h-3.600z"/></svg>' };
  const live = new Set(); let raf = 0, last = 0;
  function loop(now) { raf = 0; const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now; live.forEach((v) => { if (v.on && v.seen) v.step(dt); }); kick(); }
  function kick() { if (!raf && !document.hidden && [...live].some((v) => v.on && v.seen)) { raf = requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange', () => { last = performance.now(); kick(); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target._lf; if (!v) return; if (!e.target.isConnected) { live.delete(v); io.unobserve(e.target); return; } v.seen = e.isIntersecting; if (v.seen) { last = performance.now(); v.paint(0); } kick(); }), { rootMargin: '80px 0px' });
  const ro = new ResizeObserver((es) => es.forEach((e) => { const v = e.target.parentNode && e.target.parentNode._lf; if (v) v.size(e.contentRect.width); }));
  new MutationObserver(() => live.forEach((v) => v.paint(0))).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  function mount(fig) {
    const f = REG[fig.dataset.lv]; if (!f || fig._lf) return; if (!document.getElementById('lfCss')) { const s = document.createElement('style'); s.id = 'lfCss'; s.textContent = CSS; document.head.appendChild(s); FF = getComputedStyle(document.body).fontFamily || FF; }
    const s = Object.assign({}, f.st), M = {}; let t = 0, W = 0, H = 0, auto = !still, said = '', rd = '';
    fig.classList.add('lf'); fig.innerHTML = `<div class="lf-h"><b>${esc(f.title())}</b><button type="button"></button></div><canvas class="lf-c" role="img"></canvas>${f.read ? '<dl class="lf-r"></dl>' : ''}<div class="lf-k">${f.ctl.map((c) => (c.seg ? `<div class="lf-g${c.wrap ? ' w' : ''}" role="group">${c.seg.map(([v, n]) => `<button type="button" data-k="${c.k}" data-v="${v}">${esc(n())}</button>`).join('')}</div>` : `<label class="${c.c || ''}"><span>${esc(c.n())}<b data-o="${c.k}"></b></span><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}">${c.tick ? `<span class="lf-t" aria-hidden="true">${c.tick.map(([v, n]) => `<i style="left:${(v - c.min) / (c.max - c.min) * 100}%">${esc(n)}</i>`).join('')}</span>` : ''}</label>`)).join('')}</div><p class="lf-y"></p>`;
    const cv = fig.querySelector('canvas'), g = cv.getContext('2d'), bt = fig.querySelector('.lf-h button'), dl = fig.querySelector('.lf-r'), sy = fig.querySelector('.lf-y'), ins = [...fig.querySelectorAll('input')], sg = [...fig.querySelectorAll('.lf-g button')], out = [...fig.querySelectorAll('[data-o]')];
    const v = { on: !still, seen: false,
      step(dt) { t += dt; if (auto && f.auto) f.auto(s, t); v.paint(dt); },
      paint(dt) {
        if (!W) return; const P = pal(); g.setTransform(v.r, 0, 0, v.r, 0, 0); g.clearRect(0, 0, W, H); f.draw(g, W, H, s, t, P, dt || 0, M);
        ins.forEach((i) => { const q = String(s[i.dataset.k]); if (document.activeElement !== i || auto) { if (i._q !== q) { i._q = q; i.value = q; } } }); f.ctl.forEach((c) => { if (c.f) { const o = out.find((x) => x.dataset.o === c.k), q = c.f(s); if (o._q !== q) { o._q = q; o.textContent = q; } } }); sg.forEach((b) => { const q = String(s[b.dataset.k] === b.dataset.v); if (b._q !== q) { b._q = q; b.setAttribute('aria-pressed', q); } });
        if (dl) { const q = f.read(s).map(([a, b]) => `<div><dt>${sub(a)}</dt><dd>${sub(b)}</dd></div>`).join(''); if (q !== rd) { const n = f.read(s); if (!rd || dl.children.length !== n.length) dl.innerHTML = q; else n.forEach(([a, b], i) => { const d = dl.children[i]; d.firstChild._q !== a && (d.firstChild.innerHTML = sub((d.firstChild._q = a))); d.lastChild._q !== b && (d.lastChild.innerHTML = sub((d.lastChild._q = b))); }); rd = q; } }
        const y = f.say(s); if (y !== said) { said = y; sy.textContent = y; cv.setAttribute('aria-label', f.title() + '. ' + y); }
      },
      size(w) { w = Math.round(w); if (!w || w === W) return; W = w; H = f.h(w); v.r = Math.min(2.5, devicePixelRatio || 1); cv.width = W * v.r; cv.height = H * v.r; cv.style.height = H + 'px'; v.paint(0); } };
    const btn = () => { bt.innerHTML = v.on ? IC.pause : IC.play; bt.setAttribute('aria-label', v.on ? L('멈추기', 'Pause') : L('움직이기', 'Play')); }; btn();
    bt.onclick = () => { v.on = !v.on; if (v.on && !auto) { auto = true; } last = performance.now(); btn(); kick(); };
    const hand = (k, val) => { auto = false; s[k] = val; if (!v.on && !still) { v.on = true; btn(); last = performance.now(); } v.paint(0); kick(); };
    ins.forEach((i) => i.addEventListener('input', () => hand(i.dataset.k, +i.value))); sg.forEach((b) => b.addEventListener('click', () => hand(b.dataset.k, b.dataset.v)));
    fig._lf = v; live.add(v); ro.observe(cv); io.observe(fig);
  }
  // 다른 그림 파일(live-fet.js …)이 함께 쓰는 도우미
  const kit = { L, clamp, mix, ease, hsh, tx, rr, ln, arw, hole, elec, flash, wig, sci, sup, dope, Q, EPS, NI, EG, VT0, TAU };
  window.LIVE = { REG, kit, mount, all: (root) => (root || document).querySelectorAll('figure[data-lv]').forEach(mount), jn, jV };
})();
