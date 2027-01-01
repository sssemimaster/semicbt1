// 움직이는 그림: 에너지 밴드 · 페르미 준위 · 캐리어 농도 · 드리프트와 확산 · 유효 질량 (live.js 다음에 불러온다)
// 값은 실리콘 300 K를 기본으로 실제 식으로 계산한다. 단순화한 곳은 설명 줄이나 본문에 적는다.
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, arw, hole, elec, flash, wig, sci, dope, Q, TAU } = LIVE.kit, REG = LIVE.REG;
  const KB = 8.617e-5, EPS_SI = 1.0359e-12;
  const volt = (v) => `${v.toFixed(2)} eV`;
  const pct = (v) => (v >= 0.995 ? '100%' : v >= 0.1 ? Math.round(v * 100) + '%' : v >= 0.001 ? (v * 100).toFixed(1) + '%' : sci(v * 100) + '%');
  const dot = (g, P, x, y, c, r) => { g.beginPath(); g.arc(x, y, r || 6, 0, TAU); g.fillStyle = c || P.ac; g.fill(); g.lineWidth = 2.2; g.strokeStyle = P.bg; g.stroke(); };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const box = (g, x, y, w, h, c, al, r) => { rr(g, x, y, w, h, r || 6); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const lg = Math.log10;

  // ---------- 실리콘의 평형 (전하 중성) ----------
  const egSi = (T) => 1.17 - 4.73e-4 * T * T / (T + 636), ncT = (T) => 3.2e19 * Math.pow(T / 300, 1.5), nvT = (T) => 1.8e19 * Math.pow(T / 300, 1.5);
  const niSi = (T) => Math.sqrt(ncT(T) * nvT(T)) * Math.exp(-egSi(T) / (2 * KB * T));
  // 페르미-디랙 적분 F_{1/2}/Γ(3/2)의 근사식(Aymerich-Humet)
  const fd = (x) => { const v = x * x * x * x + 50 + 33.6 * x * (1 - 0.68 * Math.exp(-0.17 * (x + 1) * (x + 1))); return 1 / (Math.exp(-x) + 1.32934 * Math.pow(v, -0.375)); };
  const EI = 0.045, NMOTT = 3e18;   // 도펀트 이온화 에너지(P, B). 이보다 진하면 모두 이온화된 것으로 둔다
  // 에너지는 가전자대 꼭대기에서 잰다
  function eq(nd, na, T) {
    const kt = KB * T, eg = egSi(T), Nc = ncT(T), Nv = nvT(T), ion = (N, d, g) => (N > NMOTT ? N : N / (1 + g * Math.exp(Math.min(d / kt, 300))));
    let a = -0.25, b = eg + 0.25;
    for (let i = 0; i < 52; i++) { const ef = (a + b) / 2, n = Nc * fd((ef - eg) / kt), p = Nv * fd(-ef / kt); if (n + ion(na, EI - ef, 4) - p - ion(nd, ef - (eg - EI), 2) > 0) b = ef; else a = ef; }
    const ef = (a + b) / 2; return { ef, eg, kt, n: Nc * fd((ef - eg) / kt), p: Nv * fd(-ef / kt), nd: ion(nd, ef - (eg - EI), 2), na: ion(na, EI - ef, 4), ni: niSi(T) };
  }

  // ========== 에너지 밴드 1. 원자에서 띠로 ==========
  const lev = (n, k) => { const a = []; for (let i = 1; i <= n; i++) a.push(Math.cos(Math.PI * i / (n + 1)) * k); return a; };
  REG['band-form'] = {
    title: () => L('원자가 모여 띠가 되는 과정', 'From atoms to bands'), h: (w) => (w < 520 ? 326 : 306), st: { n: 1, c: 1 },
    ctl: [{ k: 'n', n: () => L('원자 수', 'Number of atoms'), min: 1, max: 48, step: 1, f: (s) => String(Math.round(s.n)) }, { k: 'c', n: () => L('원자 사이의 거리', 'Spacing between atoms'), min: 0, max: 1, step: 0.01, f: (s) => (s.c > 0.9 ? L('결정 간격', 'Crystal spacing') : s.c < 0.08 ? L('멀리 떨어짐', 'Far apart') : L('가까워지는 중', 'Closing in')), tick: [[0, L('멀다', 'Far')], [1, L('가깝다', 'Near')]] }],
    auto(s, t) { const q = t % 19; s.c = q < 11 ? 1 : q < 13 ? 1 - ease((q - 11) / 1.6) : ease((q - 13.4) / 3.6); s.n = q < 11 ? Math.round(q < 1 ? 1 : q < 2.2 ? 2 : q < 3.4 ? 3 : q < 4.6 ? 4 : mix(4, 48, ease((q - 4.6) / 4))) : 48; },
    read(s) { const n = Math.round(s.n), h = 1.1 * s.c * s.c, w = n < 2 ? 0 : 2 * h * Math.cos(Math.PI / (n + 1)); return [[L('띠 하나의 준위 수', 'Levels per band'), String(n)], [L('띠 하나의 폭', 'Width of a band'), w.toFixed(2)], [L('두 띠 사이의 틈', 'Gap between them'), (2 * (1.7 - 0.05 * s.c) - w).toFixed(2)]]; },
    say(s) { const n = Math.round(s.n); return s.c < 0.1 ? L('서로 멀면 원자마다 같은 에너지의 준위를 따로 가진다.', 'Far apart, every atom has its own level at the same energy.') : n === 1 ? L('원자 하나에는 띄엄띄엄한 준위만 있다.', 'A single atom has only separate levels.') : n < 6 ? L('원자가 가까워지면 준위 하나가 원자 수만큼 갈라진다.', 'Bring atoms together and each level splits once per atom.') : L('원자가 많아지면 준위 사이가 촘촘해져 띠가 된다. 두 띠 사이에는 준위가 없는 틈이 남는다.', 'With many atoms the levels crowd into bands, leaving a gap with no levels.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 24, n = Math.round(s.n), show = Math.min(n, nr ? 12 : 20), c = s.c;
      // 원자 사슬
      const sp = mix((W - 2 * pad - 20) / Math.max(show - 1, 1), Math.min(26, (W - 2 * pad - 20) / Math.max(show - 1, 1)), c), x0 = W / 2 - sp * (show - 1) / 2;
      for (let i = 0; i < show; i++) { const X = x0 + i * sp; g.beginPath(); g.arc(X, 34, mix(9, 17, c), 0, TAU); g.fillStyle = P.n; g.globalAlpha = 0.16; g.fill(); g.globalAlpha = 1; dot(g, P, X, 34, P.ac, 5); }
      if (n > show) tx(g, `+ ${n - show}`, W - pad, 66, { c: P.sub, s: 12, a: 'right' });
      // 준위: 위(반결합)·아래(결합). 에너지 눈금은 설명용
      const y0 = 78, y1 = H - 10, mid = (y0 + y1) / 2, u = (y1 - y0) / 6.4, xa = pad + (nr ? 8 : 40), xb = W - pad - (nr ? 86 : 150);
      const C = 1.7 - 0.05 * c, half = 1.1 * c * c;
      arw(g, pad + 2, y1, pad + 2, y0, P.line, 1.4); tx(g, L('에너지', 'Energy'), pad + 8, y0 + 4, { c: P.sub, s: 11.5 });
      [[1, P.n], [-1, P.p]].forEach(([dir, col]) => {
        const center = dir * C, ys = lev(n, half).map((e) => mid - (center + e) * u);
        if (n > 5 && c > 0.5) box(g, xa + 14, mid - (center + half) * u - 2, xb - xa - 14, 2 * half * u + 4, col, 0.09, 4);
        ys.forEach((y) => ln(g, [[xa + 14, y], [xb, y]], col, n > 20 ? 1 : 2.2));
        // 전자: 아래 띠가 가득 찬다
        if (dir < 0) ys.forEach((y, i) => { if (n > 12 && i % Math.ceil(n / 12)) return; elec(g, P, xa + 24 + (xb - xa - 40) * hsh(i + 3), y, 1, 3.2); });
        const lab = dir > 0 ? (n > 5 ? L('전도대', 'Conduction band') : L('반결합 준위', 'Antibonding')) : (n > 5 ? L('가전자대', 'Valence band') : L('결합 준위', 'Bonding'));
        if (c > 0.15) tx(g, lab, xb + 10, mid - center * u + 4, { c: col, s: 12.5, w: 800 });
      });
      if (c > 0.6) { const top = -C + Math.max(...lev(n, half)), bot = -top, X = xb - 30; arw(g, X, mid, X, mid - bot * u + 1, P.e, 1.6); arw(g, X, mid, X, mid - top * u - 1, P.e, 1.6); tx(g, L('밴드갭', 'Band gap'), X - 8, mid + 4, { c: P.e, s: 12.5, w: 800, a: 'right', bg: P.bg }); }
    }
  };

  // ========== 에너지 밴드 2. 열로 올라간 전자 ==========
  const MAT = {
    Ge: { n: 'Ge', eg: (T) => 0.742 - 4.8e-4 * T * T / (T + 235), nc: 1.0e19, nv: 5.0e18 },
    Si: { n: 'Si', eg: egSi, nc: 3.2e19, nv: 1.8e19 },
    GaAs: { n: 'GaAs', eg: (T) => 1.519 - 5.405e-4 * T * T / (T + 204), nc: 4.7e17, nv: 9.0e18 },
    SiC: { n: '4H-SiC', eg: (T) => 3.267 - 6.5e-4 * T * T / (T + 1300), nc: 1.7e19, nv: 2.5e19 }
  };
  const niM = (m, T) => Math.sqrt(m.nc * m.nv) * Math.pow(T / 300, 1.5) * Math.exp(-m.eg(T) / (2 * KB * T));
  REG['band-heat'] = {
    title: () => L('밴드갭과 열로 생기는 캐리어', 'Band gap and thermally generated carriers'), h: (w) => (w < 520 ? 448 : 300), st: { m: 'Si', T: 300 },
    ctl: [{ k: 'm', seg: Object.keys(MAT).map((k) => [k, () => MAT[k].n]) }, { k: 'T', n: () => L('온도', 'Temperature'), min: 250, max: 700, step: 5, f: (s) => `${Math.round(s.T)} K (${Math.round(s.T - 273)} °C)` }],
    auto(s, t) { const K = ['Si', 'Ge', 'GaAs', 'SiC'], q = t % 24; s.m = K[Math.floor(q / 6)]; s.T = 300 + 320 * Math.sin(Math.PI * clamp(((q % 6) - 1.4) / 4.4, 0, 1)) ** 2; },
    read(s) { const m = MAT[s.m]; return [[L('밴드갭', 'Band gap'), volt(m.eg(s.T))], [L('진성 캐리어 농도', 'Intrinsic concentration'), sci(niM(m, s.T)) + ' cm⁻³'], [L('300 K 대비', 'Relative to 300 K'), '×' + sci(niM(m, s.T) / niM(m, 300))]]; },
    say(s) { return s.m === 'SiC' ? L('갭이 넓으면 높은 온도에서도 열로 생기는 캐리어가 거의 없다.', 'With a wide gap, almost no carriers are generated even when hot.') : s.m === 'Ge' ? L('갭이 좁아 상온에서도 열로 생기는 캐리어가 많다. 누설이 큰 까닭이다.', 'The narrow gap gives many carriers even at room temperature, hence high leakage.') : L('온도가 오르면 갭을 넘는 전자가 지수적으로 늘어난다.', 'Heating raises the number of electrons crossing the gap exponentially.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 24, m = MAT[s.m], eg = m.eg(s.T), ni = niM(m, s.T), bw = nr ? W - 2 * pad : (W - 2 * pad) * 0.4, ph = nr ? 214 : H - 16;
      const u = (ph - 84) / 3.4, mid = 12 + ph / 2, yc = mid - eg * u / 2, yv = mid + eg * u / 2;
      box(g, pad, yc - 30, bw, 30, P.nt); box(g, pad, yv, bw, 30, P.pt); ln(g, [[pad, yc], [pad + bw, yc]], P.n, 2); ln(g, [[pad, yv], [pad + bw, yv]], P.p, 2);
      tx(g, L('전도대', 'Conduction band'), pad + 6, yc - 34, { c: P.n, s: 12, w: 800 }); tx(g, L('가전자대', 'Valence band'), pad + 6, yv + 45, { c: P.p, s: 12, w: 800 });
      arw(g, pad + bw - 22, mid, pad + bw - 22, yc + 1, P.e, 1.5); arw(g, pad + bw - 22, mid, pad + bw - 22, yv - 1, P.e, 1.5); tx(g, volt(eg), pad + bw - 30, mid + 4, { c: P.e, s: 13, w: 800, a: 'right', bg: P.bg });
      const N = Math.round(clamp((lg(Math.max(ni, 1)) - 4) * 1.8, 0, 26));
      for (let i = 0; i < N; i++) { const q = wig(i, t, 2), X = pad + 10 + ((i * 0.618 + 0.07) % 1) * (bw - 60); elec(g, P, X + q[0], yc - 8 - hsh(i) * 14 + q[1] * 0.6, 1, 3.4); hole(g, P, X + q[1], yv + 8 + hsh(i + 7) * 14 + q[0] * 0.6, 1, 3.2); }
      if (N > 0) { const k = (t * 0.7) % 1, X = pad + 10 + hsh(Math.floor(t * 0.7)) * (bw - 60); arw(g, X, yv - 2, X, mix(yv - 2, yc + 2, ease(k)) - 0.1, P.e, 1.4); elec(g, P, X, mix(yv, yc - 6, ease(k)), 1, 3.6); }
      // ni – 1000/T
      const gx = nr ? pad + 40 : pad + bw + 62, gy = nr ? ph + 44 : 26, gw = W - pad - gx - 6, gh = H - gy - 34, xa = 1.4, xb = 4, ya = -10, yb = 18;
      const X = (T) => gx + (1000 / T - xa) / (xb - xa) * gw, Y = (v) => gy + gh - (clamp(lg(v), ya, yb) - ya) / (yb - ya) * gh;
      tx(g, L('진성 캐리어 농도 (cm⁻³)', 'Intrinsic concentration (cm⁻³)'), gx - 36, gy - 10, { c: P.sub, s: 12 });
      for (let e = -10; e <= 18; e += 7) { const y = gy + gh - (e - ya) / (yb - ya) * gh; ln(g, [[gx, y], [gx + gw, y]], P.line, 0.8); tx(g, `10${LIVE.kit.sup(e)}`, gx - 6, y + 4, { c: P.sub, s: 11, a: 'right' }); }
      [700, 500, 400, 300, 250].forEach((T) => tx(g, String(T), X(T), gy + gh + 16, { c: P.sub, s: 11, a: 'center' })); tx(g, 'K', gx + gw, gy + gh + 30, { c: P.sub, s: 11, a: 'right' });
      Object.keys(MAT).forEach((k) => { const p = []; for (let T = 250; T <= 700; T += 10) { const v = niM(MAT[k], T); if (lg(v) >= ya) p.push([X(T), Y(v)]); } const on = k === s.m; if (p.length > 1) { ln(g, p, on ? P.ac : P.sub, on ? 2.8 : 1.2); tx(g, MAT[k].n, p[0][0] + (k === 'SiC' ? 6 : -2), p[0][1] + (k === 'SiC' ? 0 : 14), { c: on ? P.ac : P.sub, s: 11.5, w: on ? 800 : 600, a: k === 'SiC' ? 'left' : 'right' }); } });
      if (lg(ni) >= ya) dot(g, P, X(s.T), Y(ni)); else tx(g, L('눈금 아래', 'Below the scale'), X(s.T), gy + gh - 6, { c: P.ac, s: 12, a: 'center', w: 800, bg: P.bg });
    }
  };

  // ========== 에너지 밴드 3. 직접 천이와 간접 천이 ==========
  REG['band-ek'] = {
    title: () => L('직접 천이와 간접 천이', 'Direct and indirect transitions'), h: (w) => (w < 520 ? 318 : 330), st: { m: 'Si', d: 'abs', e: 1.5 },
    ctl: [{ k: 'm', seg: [['Si', () => 'Si'], ['GaAs', () => 'GaAs']] }, { k: 'd', seg: [['abs', () => L('빛 흡수', 'Absorption')], ['emit', () => L('발광', 'Emission')]] }, { k: 'e', n: () => L('빛의 에너지', 'Photon energy'), min: 0.8, max: 3.8, step: 0.02, f: (s) => (s.d === 'emit' ? L('갭 에너지로 고정', 'Fixed at the gap') : `${s.e.toFixed(2)} eV · ${Math.round(1240 / s.e)} nm`) }],
    auto(s, t) { const q = t % 24; s.m = q < 12 ? 'Si' : 'GaAs'; s.d = q % 12 < 8 ? 'abs' : 'emit'; const k = q % 12; s.e = k < 2 ? 0.9 : k < 5 ? 1.7 : k < 8 ? mix(1.7, 3.6, ease((k - 5) / 1.5)) : 1.5; },
    read(s) { const si = s.m === 'Si', eg = si ? 1.12 : 1.42, dg = si ? 3.4 : 1.42; return [[L('밴드갭', 'Band gap'), volt(eg)], [L('갭에 해당하는 파장', 'Wavelength of the gap'), `${Math.round(1240 / eg)} nm`], [L('전이', 'Transition'), s.d === 'emit' ? (si ? L('포논 필요', 'Needs a phonon') : L('빛만 냄', 'Photon only')) : s.e < eg ? L('흡수 안 됨', 'Not absorbed') : s.e < dg ? L('간접 (약한 흡수)', 'Indirect (weak)') : L('직접 (강한 흡수)', 'Direct (strong)')]]; },
    say(s) { const si = s.m === 'Si'; if (s.d === 'emit') return si ? L('전도대 바닥과 가전자대 꼭대기의 운동량이 달라, 포논 없이는 빛을 내며 떨어질 수 없다. 그래서 발광이 매우 약하다.', 'The band edges sit at different momenta, so light emission needs a phonon and is very weak.') : L('운동량이 같은 자리에서 바로 떨어지며 갭만큼의 빛을 낸다.', 'The electron drops straight down at the same momentum and emits light of the gap energy.'); const eg = si ? 1.12 : 1.42; return s.e < eg ? L('광자의 에너지가 갭보다 작으면 전자를 올리지 못해 빛이 그대로 지나간다.', 'Below the gap a photon cannot lift an electron, so the light passes through.') : si && s.e < 3.4 ? L('빛은 수직으로만 올릴 수 있다. 전도대 바닥까지 가려면 포논이 운동량을 보태야 한다.', 'Light moves electrons only vertically; reaching the minimum needs a phonon to supply momentum.') : L('빛만으로 곧바로 올라간다.', 'Light alone lifts the electron straight up.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 24, si = s.m === 'Si', x0 = pad + 20, x1 = W - pad - 8, kx = (k) => mix(x0, x1, (k + 0.6) / 1.75), Y = (e) => H - 24 - (e + 1.3) / 5.5 * (H - 40);
      arw(g, x0 - 12, H - 20, x0 - 12, 10, P.line, 1.4); tx(g, L('에너지', 'Energy'), x0 - 6, 18, { c: P.sub, s: 11.5 }); ln(g, [[x0 - 12, H - 20], [x1, H - 20]], P.line, 1); tx(g, L('운동량 k', 'Momentum k'), x1, H - 5, { c: P.sub, s: 11.5, a: 'right' }); tx(g, '0', kx(0), H - 5, { c: P.sub, s: 11.5, a: 'center' }); ln(g, [[kx(0), H - 20], [kx(0), 12]], P.line, 0.8, [3, 4]);
      const ev = (k) => -2.6 * k * k;
      const ecs = si ? (k) => { const a = 3.4 - 5 * k * k, b = 1.12 + 6 * (k - 0.85) * (k - 0.85); return k < 0.35 ? Math.max(a, 2.2) : k < 0.55 ? mix(Math.max(a, 2.2), b, ease((k - 0.35) / 0.2)) : b; } : (k) => -0.07 * Math.log(Math.exp(-(1.42 + 9 * k * k) / 0.07) + Math.exp(-(1.71 + 4 * (k - 0.75) * (k - 0.75)) / 0.07));
      const cv = [], vv = []; for (let i = 0; i <= 90; i++) { const k = -0.45 + 1.55 * i / 90; cv.push([kx(k), Y(ecs(k))]); } for (let i = 0; i <= 60; i++) { const k = -0.6 + 1.2 * i / 60; vv.push([kx(k), Y(ev(k))]); }
      area(g, vv.concat([[vv[vv.length - 1][0], H - 20], [vv[0][0], H - 20]]), P.pt); ln(g, vv, P.p, 2.4); ln(g, cv, P.n, 2.4);
      tx(g, L('전도대', 'Conduction band'), x1, Y(ecs(1.1)) - 8, { c: P.n, s: 12, w: 800, a: 'right' }); tx(g, L('가전자대', 'Valence band'), kx(0.5), Y(ev(0.5)) + 16, { c: P.p, s: 12, w: 800 });
      const km = si ? 0.85 : 0, eg = si ? 1.12 : 1.42; ln(g, [[kx(-0.5), Y(eg)], [x1, Y(eg)]], P.sub, 1, [2, 4]); tx(g, 'E_{g} ' + volt(eg), kx(-0.5), Y(eg) + 15, { c: P.sub, s: 12 });
      const wave = (x, y, x2, y2, col) => { const p = [], len = Math.hypot(x2 - x, y2 - y), a = Math.atan2(y2 - y, x2 - x); for (let i = 0; i <= len; i += 2) { const o = Math.sin(i * 0.55 - t * 9) * 4; p.push([x + Math.cos(a) * i - Math.sin(a) * o, y + Math.sin(a) * i + Math.cos(a) * o]); } ln(g, p, col, 1.8); };
      const cyc = (t * 0.55) % 1;
      if (s.d === 'abs') {
        const X = kx(0), top = s.e, ok = s.e >= eg - 0.005;
        wave(x0, Y(-0.55), X - 8, Y(-0.05), P.e); tx(g, L('빛', 'Light'), x0, Y(-0.55) - 12, { c: P.e, s: 12, w: 800 });
        if (!ok) { wave(X + 8, Y(0.05), kx(0.55), Y(0.5), P.e); elec(g, P, X, Y(0), 1, 4.4); ln(g, [[X, Y(0)], [X, Y(top)]], P.e, 1.4, [4, 3]); }
        else {
          const k1 = ease(cyc / 0.4), k2 = ease((cyc - 0.5) / 0.35); arw(g, X, Y(0), X, Y(top) + 2, P.e, 2); hole(g, P, X, Y(0), 1, 4.6);
          if (si && s.e < 3.4) { if (cyc > 0.45) { wave(X + 6, Y(top), kx(km) - 8, Y(eg), P.ac); tx(g, L('포논', 'Phonon'), kx(0.4), Y((top + eg) / 2) - 24, { c: P.ac, s: 12, w: 800, a: 'center', bg: P.bg }); } elec(g, P, mix(X, kx(km), k2), mix(Y(0), Y(top), k1) + (Y(eg) - Y(top)) * k2, 1, 4.6); }
          else elec(g, P, X, si ? mix(Y(0), Y(top), k1) : mix(mix(Y(0), Y(top), k1), Y(eg), k2), 1, 4.6);
        }
      } else {
        const X = kx(0);
        hole(g, P, X, Y(0), 1, 4.8);
        if (!si) { const k = ease(cyc / 0.45); elec(g, P, X, mix(Y(eg), Y(0.05), k), 1, 4.6); if (cyc > 0.4) { wave(X + 10, Y(0.7), kx(0.55), Y(0.7) - 26, P.e); tx(g, L('빛', 'Light'), kx(0.55) + 6, Y(0.7) - 26, { c: P.e, s: 12.5, w: 800 }); flash(g, P, X, Y(0), (cyc - 0.45) / 0.3); } }
        else { const q = wig(3, t * 3, 1.6); elec(g, P, kx(km) + q[0], Y(eg) - 2 + q[1], 1, 4.6); ln(g, [[kx(km) - 10, Y(eg)], [X + 14, Y(0.15)]], P.sub, 1.2, [4, 4]); const mx = (kx(km) + X) / 2, my = (Y(eg) + Y(0)) / 2; ln(g, [[mx - 6, my - 6], [mx + 6, my + 6]], P.p, 2.4); ln(g, [[mx + 6, my - 6], [mx - 6, my + 6]], P.p, 2.4); tx(g, L('수직이 아니다', 'Not vertical'), mx + 12, my + 4, { c: P.p, s: 12, w: 800 }); }
      }
    }
  };

  // ========== 페르미 준위 1. 분포 ==========
  REG['fermi-dist'] = {
    title: () => L('페르미-디랙 분포', 'The Fermi–Dirac distribution'), h: (w) => (w < 520 ? 300 : 320), st: { T: 300, f: 0, m: 'lin' },
    ctl: [{ k: 'T', n: () => L('온도', 'Temperature'), min: 0, max: 900, step: 5, f: (s) => `${Math.round(s.T)} K` }, { k: 'f', n: () => L('페르미 준위 (갭 가운데 기준)', 'Fermi level (from mid-gap)'), min: -0.45, max: 0.45, step: 0.01, f: (s) => `${s.f > 0.004 ? '+' : s.f < -0.004 ? '−' : ''}${Math.abs(s.f).toFixed(2)} eV` }, { k: 'm', seg: [['lin', () => L('보통 눈금', 'Linear')], ['log', () => L('로그 눈금', 'Log')]] }],
    auto(s, t) { const q = t % 20; s.T = q < 7 ? mix(0, 900, ease((q - 1) / 5)) : q < 9 ? mix(900, 300, ease(q - 7)) : 300; s.f = q > 9 && q < 16 ? 0.38 * Math.sin((q - 9) / 7 * TAU) : 0; s.m = q >= 16 ? 'log' : 'lin'; },
    read(s) { const kt = KB * Math.max(s.T, 1), F = (e) => 1 / (1 + Math.exp(clamp((e - s.f) / kt, -500, 500))); return [['kT', `${(KB * s.T * 1000).toFixed(1)} meV`], [L('E_{c} 자리가 찬 확률', 'Filled at E_{c}'), s.T < 1 ? '0' : pct(F(0.56))], [L('E_{v} 자리가 빈 확률', 'Empty at E_{v}'), s.T < 1 ? '0' : pct(1 - F(-0.56))]]; },
    say: (s) => (s.T < 20 ? L('0 K에서는 페르미 준위 아래만 빠짐없이 채워진다.', 'At 0 K every state below the Fermi level is filled and none above.') : Math.abs(s.f) > 0.15 ? L('페르미 준위가 한쪽 띠에 가까워지면 그 띠의 캐리어가 지수적으로 늘어난다.', 'Moving the Fermi level toward a band raises that band’s carriers exponentially.') : s.m === 'log' ? L('로그 눈금에서는 꼬리가 직선이다. 에너지에 따라 확률이 지수적으로 줄어든다는 뜻이다.', 'On a log scale the tail is straight: the probability falls exponentially with energy.') : L('온도가 오르면 경계가 kT 정도의 폭으로 흐려진다.', 'Heating blurs the edge over a width of about kT.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, bw = (W - 2 * pad) * (nr ? 0.36 : 0.34), gx = pad + bw + (nr ? 26 : 50), gw = W - pad - gx - 4, Y = (e) => H / 2 - e / 0.9 * (H / 2 - 20), kt = KB * Math.max(s.T, 1), F = (e) => 1 / (1 + Math.exp(clamp((e - s.f) / kt, -500, 500)));
      box(g, pad, Y(0.88), bw, Y(0.56) - Y(0.88), P.nt); box(g, pad, Y(-0.56), bw, Y(-0.88) - Y(-0.56), P.pt); ln(g, [[pad, Y(0.56)], [pad + bw, Y(0.56)]], P.n, 2); ln(g, [[pad, Y(-0.56)], [pad + bw, Y(-0.56)]], P.p, 2);
      tx(g, 'E_{c}', pad + bw + 4, Y(0.56) + 4, { c: P.n, s: 12.5, w: 800 }); tx(g, 'E_{v}', pad + bw + 4, Y(-0.56) + 4, { c: P.p, s: 12.5, w: 800 });
      // 자리마다 채워진 비율 (점의 수는 로그에 가깝게 늘여 그린다)
      const cnt = (f) => (s.T < 1 ? 0 : Math.round(clamp((lg(f) + 12) * 1.7, 0, 20))), ne = cnt(F(0.57)), nh = cnt(1 - F(-0.57));
      for (let i = 0; i < ne; i++) { const q = wig(i, t, 1.6); elec(g, P, pad + 9 + ((i * 0.618 + 0.1) % 1) * (bw - 18) + q[0], Y(0.59) - hsh(i) * 20 + q[1] * 0.5, 1, 3.4); }
      for (let i = 0; i < nh; i++) { const q = wig(i + 40, t, 1.6); hole(g, P, pad + 9 + ((i * 0.618 + 0.5) % 1) * (bw - 18) + q[0], Y(-0.59) + hsh(i + 5) * 20 + q[1] * 0.5, 1, 3.2); }
      ln(g, [[pad, Y(s.f)], [gx + gw, Y(s.f)]], P.ok, 1.7, [6, 4]); tx(g, 'E_{F}', pad + 4, Y(s.f) - 6, { c: P.ok, s: 13, w: 800 });
      // f(E)
      const log = s.m === 'log', X = (f) => gx + (log ? clamp((lg(Math.max(f, 1e-30)) + 12) / 12, 0, 1) : f) * gw;
      [Y(0.56), Y(-0.56)].forEach((y) => ln(g, [[gx, y], [gx + gw, y]], P.line, 1, [2, 4])); ln(g, [[gx, Y(0.88)], [gx, Y(-0.88)]], P.line, 1.2);
      (log ? [[1e-12, '10⁻¹²'], [1e-6, '10⁻⁶'], [1, '1']] : [[0, '0'], [0.5, '0.5'], [1, '1']]).forEach(([v, n], i) => { ln(g, [[X(v), Y(0.88)], [X(v), Y(-0.88)]], P.line, 0.7); tx(g, n, X(v), Y(-0.88) + 15, { c: P.sub, s: 11, a: i === 2 ? 'right' : i ? 'center' : 'left' }); });
      const p = []; for (let i = 0; i <= 240; i++) { const e = 0.88 - 1.76 * i / 240; p.push([X(s.T < 1 ? (e < s.f ? 1 : 1e-30) : F(e)), Y(e)]); } ln(g, p, P.ac, 2.8);
      tx(g, L('전자가 있을 확률 f(E)', 'Occupation probability f(E)'), gx + gw, 13, { c: P.sub, s: 12, a: 'right' });
      dot(g, P, X(0.5), Y(s.f)); if (!log && s.T > 60) { const a = Y(s.f + 2 * kt), b = Y(s.f - 2 * kt), xx = X(0.5) + 40; ln(g, [[xx - 5, a], [xx, a], [xx, b], [xx - 5, b]], P.e, 1.4); tx(g, '4kT', xx + 6, (a + b) / 2 - 5, { c: P.e, s: 12, w: 800, bg: P.bg }); }
    }
  };

  // ========== 페르미 준위 2. 도핑과 온도 ==========
  REG['fermi-level'] = {
    title: () => L('도핑·온도와 페르미 준위', 'Fermi level vs doping and temperature'), h: (w) => (w < 520 ? 300 : 320), st: { m: 'n', a: 16, T: 300 },
    ctl: [{ k: 'm', seg: [['n', () => L('n형 (P)', 'n-type (P)')], ['p', () => L('p형 (B)', 'p-type (B)')]] }, { k: 'a', n: () => L('도핑 농도', 'Doping'), min: 14, max: 20, step: 0.05, f: (s) => dope(s.a) + ' cm⁻³' }, { k: 'T', n: () => L('온도', 'Temperature'), min: 40, max: 700, step: 5, f: (s) => `${Math.round(s.T)} K` }],
    auto(s, t) { const q = t % 24; s.m = q < 16 ? 'n' : 'p'; s.a = q < 7 ? mix(14, 20, ease((q - 1) / 5)) : q < 9 ? mix(20, 15, ease(q - 7)) : q < 16 ? 15 : mix(15, 18.5, ease((q - 17) / 5)); s.T = q > 9 && q < 16 ? (q < 12.5 ? mix(300, 40, ease((q - 9) / 2.5)) : mix(40, 700, ease((q - 12.5) / 3))) : 300; },
    read(s) { const N = 10 ** s.a, n = s.m === 'n', r = eq(n ? N : 0, n ? 0 : N, s.T), d = n ? r.eg - r.ef : r.ef; return [[n ? 'E_{c} − E_{F}' : 'E_{F} − E_{v}', `${d.toFixed(3)} eV`], [L('다수 캐리어', 'Majority carriers'), sci(n ? r.n : r.p) + ' cm⁻³'], [L('이온화 비율', 'Ionised fraction'), pct((n ? r.nd : r.na) / N)]]; },
    say(s) { const N = 10 ** s.a, n = s.m === 'n', r = eq(n ? N : 0, n ? 0 : N, s.T), d = n ? r.eg - r.ef : r.ef; return d < 0.02 ? L('페르미 준위가 띠 안이나 끝에 닿았다. 이를 축퇴 반도체라 한다.', 'The Fermi level has reached the band: a degenerate semiconductor.') : r.ni > N * 0.5 ? L('열로 생긴 캐리어가 도핑을 압도해 페르미 준위가 갭 가운데로 돌아온다.', 'Thermal carriers swamp the doping and the Fermi level returns to mid-gap.') : (n ? r.nd : r.na) / N < 0.9 ? L('온도가 낮아 일부 도펀트가 캐리어를 붙잡고 있다.', 'It is cold enough that some dopants still hold on to their carriers.') : L('도핑이 진할수록 다수 캐리어의 띠 쪽으로 다가간다.', 'Heavier doping moves it toward the majority carrier band.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, N = 10 ** s.a, n = s.m === 'n', x0 = pad + 4, x1 = W - pad - (nr ? 40 : 70), Y = (e) => H / 2 - 4 - e / 0.72 * (H / 2 - 30), X = (T) => mix(x0, x1, (T - 40) / 660);
      const ec = [], ev = [], ef = []; for (let T = 40; T <= 700; T += 10) { const r = eq(n ? N : 0, n ? 0 : N, T), m = r.eg / 2; ec.push([X(T), Y(m)]); ev.push([X(T), Y(-m)]); ef.push([X(T), Y(r.ef - m)]); }
      area(g, ec.concat([[x1, Y(0.72)], [x0, Y(0.72)]]), P.nt); area(g, ev.concat([[x1, Y(-0.72)], [x0, Y(-0.72)]]), P.pt); ln(g, ec, P.n, 2); ln(g, ev, P.p, 2); ln(g, [[x0, Y(0)], [x1, Y(0)]], P.sub, 1.1, [3, 5]);
      const r = eq(n ? N : 0, n ? 0 : N, s.T), m = r.eg / 2, lv = n ? m - EI : -m + EI; if (N <= NMOTT) { ln(g, [[x0, Y(lv)], [x1, Y(lv)]], P.e, 1.2, [2, 4]); tx(g, n ? 'E_{D}' : 'E_{A}', x1 - 8, Y(lv) + (n ? 13 : -5), { c: P.e, s: 12, w: 800, a: 'right' }); }
      ln(g, ef, P.ok, 2.8); tx(g, 'E_{c}', x1 + 6, ec[ec.length - 1][1] - 1, { c: P.n, s: 13, w: 800 }); tx(g, 'E_{i}', x1 + 6, Y(0) + 4, { c: P.sub, s: 12 }); tx(g, 'E_{v}', x1 + 6, ev[ev.length - 1][1] + 10, { c: P.p, s: 13, w: 800 });
      tx(g, L('전도대', 'Conduction band'), x0 + 6, Y(0.72) + 15, { c: P.n, s: 12, w: 800 }); tx(g, L('가전자대', 'Valence band'), x0 + 6, Y(-0.72) - 7, { c: P.p, s: 12, w: 800 });
      const cx = X(s.T), cy = Y(r.ef - m); ln(g, [[cx, Y(0.72)], [cx, Y(-0.72)]], P.ac, 1, [4, 4]); dot(g, P, cx, cy, P.ok); tx(g, 'E_{F}', cx + (cx > x1 - 50 ? -10 : 10), cy - 8, { c: P.ok, s: 13, w: 800, a: cx > x1 - 50 ? 'right' : 'left', bg: P.bg });
      [100, 300, 500, 700].forEach((T) => tx(g, T + ' K', X(T), H - 5, { c: P.sub, s: 11, a: T === 700 ? 'right' : 'center' }));
    }
  };

  // ========== 페르미 준위 3. 금속과 반도체의 접촉 ==========
  const MET = { Al: { wf: 4.28, ex: 0.70 }, Ti: { wf: 4.33, ex: 0.50 }, W: { wf: 4.55, ex: 0.67 }, Au: { wf: 5.10, ex: 0.79 } }, CHI = 4.05, XI = 0.21;
  const contact = (s) => { const m = MET[s.m], pb = s.j === 'ideal' ? m.wf - CHI : m.ex, vb = pb - XI; return { m, pb, vb, w: vb > 0 ? Math.sqrt(2 * EPS_SI * vb / (Q * 1e16)) * 1e7 : 0 }; };
  REG['fermi-contact'] = {
    title: () => L('금속과 반도체의 접촉', 'Metal–semiconductor contact'), h: (w) => (w < 520 ? 306 : 320), st: { m: 'W', j: 'real', u: 0 },
    ctl: [{ k: 'm', seg: Object.keys(MET).map((k) => [k, () => k]) }, { k: 'j', seg: [['ideal', () => L('일함수 차이만', 'Work function only')], ['real', () => L('실측값', 'Measured')]] }, { k: 'u', n: () => L('접촉 과정', 'Contact'), min: 0, max: 1, step: 0.005, f: (s) => (s.u < 0.2 ? L('떨어져 있음', 'Apart') : s.u < 0.95 ? L('전자 이동', 'Electrons moving') : L('평형', 'Equilibrium')) }],
    auto(s, t) { const K = [['Al', 'ideal'], ['Au', 'ideal'], ['Al', 'real'], ['Au', 'real']], q = t % 28, i = Math.floor(q / 7); s.m = K[i][0]; s.j = K[i][1]; s.u = clamp(((q % 7) - 1.2) / 2.6, 0, 1); },
    read(s) { const c = contact(s); return [[L('금속의 일함수', 'Metal work function'), volt(c.m.wf)], [L('n형 장벽 높이', 'Barrier on n-type'), volt(c.pb)], [L('공핍층 폭', 'Depletion width'), c.w ? `${Math.round(c.w)} nm` : '0']]; },
    say(s) { return s.u < 0.2 ? L('떨어져 있을 때는 진공 준위를 맞춰 비교한다. n형 실리콘의 페르미 준위가 더 높다.', 'Apart, they are compared at a common vacuum level. The n-type silicon has the higher Fermi level.') : s.j === 'ideal' ? L('일함수 차이만 따지면 장벽은 금속에 따라 크게 달라진다.', 'From work functions alone the barrier should depend strongly on the metal.') : L('실제 장벽은 금속을 바꿔도 덜 변한다. 계면의 상태가 페르미 준위를 붙잡기 때문이다.', 'Real barriers change much less with the metal because interface states pin the Fermi level.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, c = contact(s), u = s.u, k = ease((u - 0.2) / 0.75), gap = mix(nr ? 44 : 80, 0, ease(u / 0.25));
      const mw = (W - 2 * pad) * 0.3, xm = pad + mw, xs = xm + gap, xe = W - pad - (nr ? 30 : 46), px = (xe - xm) / 520, sc = (H - 70) / 2.3;
      // 에너지: 금속의 페르미 준위를 0으로 둔다
      const y0 = H * 0.54, Y = (e) => y0 - e * sc, efs = mix(c.m.wf - (CHI + XI), 0, k), ecb = efs + XI, ecs = mix(ecb, c.pb, k), w = c.w * px;
      box(g, pad, Y(0), mw, H - 8 - Y(0), P.soft); ln(g, [[pad, Y(0)], [xm, Y(0)]], P.ink, 2.4); tx(g, `${L('금속', 'Metal')} ${s.m}`, pad + 6, Y(0) + 18, { c: P.ink, s: 12.5, w: 800 });
      const prof = (d) => (d < w && w > 1 ? (ecs - ecb) * (1 - d / w) ** 2 : 0), Ec = [], Ev = []; for (let x = xs; x <= xe; x += 2) { const e = ecb + prof(x - xs); Ec.push([x, Y(e)]); Ev.push([x, Y(e - 1.12)]); }
      area(g, Ec.concat(Ev.slice().reverse()), P.soft); ln(g, Ec, P.n, 2.4); ln(g, Ev, P.p, 2.4); ln(g, [[xs, Y(efs)], [xe, Y(efs)]], P.ok, 1.8, [6, 4]); ln(g, [[pad, Y(0)], [xm, Y(0)]], P.ok, 1.8, [6, 4]);
      tx(g, 'E_{c}', xe + 5, Ec[Ec.length - 1][1] + 2, { c: P.n, s: 12.5, w: 800 }); tx(g, 'E_{F}', xe + 5, Y(efs) + 11, { c: P.ok, s: 12.5, w: 800 }); tx(g, 'E_{v}', xe + 5, Ev[Ev.length - 1][1] + 4, { c: P.p, s: 12.5, w: 800 }); tx(g, L('n형 실리콘', 'n-type silicon'), xe, H - 10, { c: P.sub, s: 12, a: 'right' });
      // 진공 준위 (접촉 전 비교용)
      if (u < 0.22) { const a = 1 - u / 0.22, vm = Math.min(c.m.wf * 0.28, 1.6); g.globalAlpha = a; const yv = Math.max(14, Y(0) - vm * sc); ln(g, [[pad, yv], [xe, yv]], P.sub, 1.2, [3, 3]); tx(g, L('진공 준위', 'Vacuum level'), xe, yv - 5, { c: P.sub, s: 11.5, a: 'right' }); arw(g, xm - 16, Y(0), xm - 16, yv, P.e, 1.4); tx(g, `φ_{m} ${c.m.wf.toFixed(2)}`, xm - 22, (Y(0) + yv) / 2, { c: P.e, s: 12, a: 'right', w: 800, bg: P.bg }); arw(g, xs + 22, Ec[0][1], xs + 22, yv, P.ac, 1.4); tx(g, `χ ${CHI.toFixed(2)}`, xs + 28, (Ec[0][1] + yv) / 2, { c: P.ac, s: 12, w: 800, bg: P.bg }); g.globalAlpha = 1; }
      // 옮겨 가는 전자와 남는 도너 이온
      const moving = u > 0.22 && u < 0.97; for (let i = 0; i < 5 && moving; i++) { const z = (t * 0.8 + i / 5) % 1, x = mix(xs + 50, xm - 20, z); elec(g, P, x, Y(Math.max(ecb, c.pb * k) + 0.07) - 6 * Math.sin(Math.PI * z), Math.min(1, z * 5, (1 - z) * 5), 3.6); }
      for (let i = 0; i < 10; i++) { const x = xs + 10 + i * Math.max(14, w / 5); if (x > xe - 6) break; const dep = x - xs < w * k; if (!dep) { const q = wig(i, t, 2); elec(g, P, x + q[0], Y(ecb) - 8 + q[1] * 0.4, 1, 3.5); } }
      for (let i = 0; i * 24 + 10 < w * k; i++) tx(g, '+', xs + 10 + i * 24, Y(ecb) + 12, { c: P.n, s: 13, w: 800, a: 'center' });
      if (k > 0.75) { g.globalAlpha = (k - 0.75) * 4; const X = xs + 12; arw(g, X, Y(0), X, Y(c.pb) + 1, P.e, 1.8); tx(g, `φ_{B} ${c.pb.toFixed(2)} eV`, X + 8, Y(c.pb) - 7, { c: P.e, s: 13, w: 800, bg: P.bg }); g.globalAlpha = 1; }
    }
  };

  // ========== 캐리어 농도 1. 자리 수 × 확률 ==========
  REG['carrier-dos'] = {
    title: () => L('자리 수와 채워질 확률의 곱', 'Density of states times occupation'), h: (w) => (w < 520 ? 306 : 320), st: { f: 0, T: 300 },
    ctl: [{ k: 'f', n: () => L('페르미 준위 (갭 가운데 기준)', 'Fermi level (from mid-gap)'), min: -0.42, max: 0.42, step: 0.005, f: (s) => `${s.f > 0.002 ? '+' : s.f < -0.002 ? '−' : ''}${Math.abs(s.f).toFixed(2)} eV`, tick: [[-0.42, L('p형', 'p-type')], [0, L('진성', 'Intrinsic')], [0.42, L('n형', 'n-type')]] }, { k: 'T', n: () => L('온도', 'Temperature'), min: 250, max: 600, step: 5, f: (s) => `${Math.round(s.T)} K` }],
    auto(s, t) { const q = t % 18; s.f = q < 12 ? 0.34 * Math.sin(q / 12 * TAU) : 0; s.T = q < 12 ? 300 : 300 + 280 * Math.sin(Math.PI * (q - 12) / 6) ** 2; },
    read(s) { const kt = KB * s.T, eg = egSi(s.T), n = ncT(s.T) * fd((s.f - eg / 2) / kt), p = nvT(s.T) * fd((-eg / 2 - s.f) / kt); return [[L('전자 농도 n', 'Electrons n'), sci(n) + ' cm⁻³'], [L('정공 농도 p', 'Holes p'), sci(p) + ' cm⁻³'], [L('곱 n·p', 'Product n·p'), sci(n * p)]]; },
    say: (s) => (s.T > 320 ? L('온도가 오르면 꼬리가 두꺼워져 전자와 정공이 함께 늘고, 곱도 커진다.', 'Heating fattens the tails: both carriers increase and so does the product.') : s.f > 0.04 ? L('페르미 준위가 올라가면 전자는 늘고 정공은 그만큼 줄어든다. 곱은 그대로이다.', 'Raising the Fermi level adds electrons and removes holes in proportion. The product stays put.') : s.f < -0.04 ? L('페르미 준위가 내려가면 정공이 늘고 전자가 줄어든다. 곱은 그대로이다.', 'Lowering it adds holes and removes electrons. The product stays put.') : L('진성 반도체에서는 전자와 정공의 수가 같다.', 'In an intrinsic semiconductor the two are equal.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 22, kt = KB * s.T, eg = egSi(s.T), Y = (e) => H / 2 + 8 - e / 0.86 * (H / 2 - 24), cw = (W - 2 * pad) / 3, ec = eg / 2;
      const F = (e) => 1 / (1 + Math.exp((e - s.f) / kt)), cols = [L('① 자리의 수', '① States'), L('② 채워질 확률', '② Occupation'), L('③ 곱 = 캐리어', '③ Product = carriers')];
      cols.forEach((n, i) => tx(g, n, pad + cw * i + cw / 2, 14, { c: P.sub, s: nr ? 11.5 : 12.5, w: 800, a: 'center' }));
      [ec, -ec].forEach((e, i) => { ln(g, [[pad, Y(e)], [W - pad, Y(e)]], i ? P.p : P.n, 1.2, [3, 4]); }); tx(g, 'E_{c}', pad, Y(ec) - 5, { c: P.n, s: 12, w: 800 }); tx(g, 'E_{v}', pad, Y(-ec) + 14, { c: P.p, s: 12, w: 800 });
      ln(g, [[pad, Y(s.f)], [W - pad, Y(s.f)]], P.ok, 1.6, [6, 4]); tx(g, 'E_{F}', W - pad, Y(s.f) - 5, { c: P.ok, s: 12.5, w: 800, a: 'right' });
      const a0 = pad + (nr ? 6 : 26), aw = cw - (nr ? 14 : 44);
      [[1, P.n, P.nt], [-1, P.p, P.pt]].forEach(([d, col, fill]) => { const p = [[a0, Y(d * ec)]]; for (let i = 0; i <= 30; i++) { const z = i / 30; p.push([a0 + Math.sqrt(z) * aw * (d > 0 ? 1 : 0.9), Y(d * (ec + z * 0.34))]); } p.push([a0, Y(d * (ec + 0.34))]); area(g, p, fill); ln(g, p.slice(1, -1), col, 2); });
      const fx0 = pad + cw + (nr ? 10 : 26), fw = cw - (nr ? 22 : 52); ln(g, [[fx0, Y(0.8)], [fx0, Y(-0.8)]], P.line, 1); ln(g, [[fx0 + fw, Y(0.8)], [fx0 + fw, Y(-0.8)]], P.line, 1, [2, 4]);
      const p = []; for (let i = 0; i <= 160; i++) { const e = 0.8 - 1.6 * i / 160; p.push([fx0 + F(e) * fw, Y(e)]); } ln(g, p, P.ac, 2.6); tx(g, '0', fx0, Y(-0.8) + 13, { c: P.sub, s: 11, a: 'center' }); tx(g, '1', fx0 + fw, Y(-0.8) + 13, { c: P.sub, s: 11, a: 'center' });
      // 곱: 크기는 로그로 눌러 보여 주고, 모양은 실제 분포
      const b0 = pad + 2 * cw + (nr ? 6 : 22), bw = cw - (nr ? 12 : 40);
      [[1, P.n, ncT(s.T) * fd((s.f - ec) / kt)], [-1, P.p, nvT(s.T) * fd((-ec - s.f) / kt)]].forEach(([d, col, num]) => {
        const size = clamp((lg(num) - 2) / 16, 0.04, 1) * bw, f = (z) => { const e = d * (ec + z); return Math.sqrt(z) / (1 + Math.exp(d * (e - s.f) / kt)); }; let mx = 0; const v = []; for (let i = 0; i <= 60; i++) { const z = i / 60 * 0.34, q = f(z); mx = Math.max(mx, q); v.push([q, z]); }
        const q = v.map(([a, z]) => [b0 + a / (mx || 1) * size, Y(d * (ec + z))]); area(g, [[b0, Y(d * ec)]].concat(q, [[b0, Y(d * (ec + 0.34))]]), col, 0.35); ln(g, q, col, 2);
        const N = Math.round(clamp((lg(num) - 2) * 1.1, 0, 18)); for (let i = 0; i < N; i++) { const w = wig(i + (d > 0 ? 0 : 30), t, 1.5); (d > 0 ? elec : hole)(g, P, b0 + 6 + ((i * 0.618) % 1) * (bw - 10) + w[0], Y(d * (ec + 0.03 + hsh(i) * 0.2)) + w[1] * 0.6, 0.9, 3); }
      });
    }
  };

  // ========== 캐리어 농도 2. 온도 ==========
  REG['carrier-temp'] = {
    title: () => L('온도에 따른 캐리어 농도', 'Carrier concentration vs temperature'), h: (w) => (w < 520 ? 290 : 310), st: { a: 16, T: 300 },
    ctl: [{ k: 'a', n: () => L('도너 농도', 'Donor doping'), min: 14, max: 18, step: 0.05, f: (s) => dope(s.a) + ' cm⁻³' }, { k: 'T', n: () => L('온도', 'Temperature'), min: 40, max: 900, step: 5, f: (s) => `${Math.round(s.T)} K` }],
    auto(s, t) { const q = t % 19; s.a = q < 12 ? 15 : mix(15, 17.5, Math.sin(Math.PI * (q - 12) / 7) ** 2); s.T = q < 10 ? mix(40, 900, clamp((q - 0.8) / 8.4, 0, 1)) : q < 12 ? mix(900, 450, ease((q - 10) / 2)) : 450; },
    read(s) { const N = 10 ** s.a, r = eq(N, 0, s.T); return [[L('전자 농도', 'Electrons'), sci(r.n) + ' cm⁻³'], [L('정공 농도', 'Holes'), r.p < 1 ? L('1 미만', 'Below 1') : sci(r.p) + ' cm⁻³'], [L('구간', 'Region'), r.ni > N ? L('진성', 'Intrinsic') : r.nd / N < 0.9 ? L('동결', 'Freeze-out') : L('소진', 'Saturation')]]; },
    say(s) { const N = 10 ** s.a, r = eq(N, 0, s.T); return r.ni > N ? L('열로 생긴 전자–정공 쌍이 도핑보다 많다. 도핑의 효과가 사라진다.', 'Thermal electron–hole pairs outnumber the dopants, so doping stops mattering.') : r.nd / N < 0.9 ? L('열에너지가 모자라 전자의 일부가 도너에 붙잡혀 있다.', 'There is not enough thermal energy, so some electrons stay on the donors.') : L('도너가 거의 모두 이온화되어 전자 수가 도핑 농도로 일정하다. 소자가 동작하는 구간이다.', 'Nearly all donors are ionised and the electron count equals the doping. Devices work here.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, x0 = pad + 34, x1 = W - pad - 4, y0 = 26, y1 = H - 24, X = (T) => mix(x0, x1, (T - 40) / 860), Y = (v) => y1 - (clamp(lg(Math.max(v, 1)), 10, 19) - 10) / 9 * (y1 - y0), N = 10 ** s.a;
      const pts = []; let a = null, b = null; for (let T = 40; T <= 900; T += 7) { const r = eq(N, 0, T); pts.push([T, r]); if (a == null && r.nd / N >= 0.9) a = T; if (b == null && r.ni >= N) b = T; }
      const zone = (l, r, n, c) => { if (r - l < 30) return; box(g, X(l), y0, X(r) - X(l), y1 - y0, c, 1, 2); tx(g, n, (X(l) + X(r)) / 2, y0 + 15, { c: P.sub, s: 12, w: 800, a: 'center' }); };
      zone(40, a || 40, L('동결', 'Freeze-out'), P.soft); zone(a || 40, b || 900, L('소진', 'Saturation'), P.dep); if (b) zone(b, 900, L('진성', 'Intrinsic'), P.soft);
      for (let e = 10; e <= 18; e += 2) { const y = Y(10 ** e); ln(g, [[x0, y], [x1, y]], P.line, 0.7); tx(g, `10${LIVE.kit.sup(e)}`, x0 - 5, y + 4, { c: P.sub, s: 11, a: 'right' }); }
      tx(g, 'cm⁻³', pad, 14, { c: P.sub, s: 11.5 }); [100, 300, 500, 700, 900].forEach((T) => tx(g, T + (T === 900 ? ' K' : ''), X(T), y1 + 16, { c: P.sub, s: 11, a: T === 900 ? 'right' : 'center' }));
      const line = (f, c, w, dash) => { const p = pts.map(([T, r]) => [T, f(r)]).filter(([, v]) => v >= 1e10).map(([T, v]) => [X(T), Y(v)]); if (p.length > 1) ln(g, p, c, w, dash); };
      ln(g, [[x0, Y(N)], [x1, Y(N)]], P.sub, 1.2, [2, 4]); tx(g, 'N_{D}', x1, Y(N) - 5, { c: P.sub, s: 12, a: 'right' }); line((r) => r.ni, P.e, 1.6, [6, 4]); line((r) => r.p, P.p, 2.2); line((r) => r.n, P.n, 2.8);
      const r = eq(N, 0, s.T), cx = X(s.T); ln(g, [[cx, y0], [cx, y1]], P.ac, 1, [4, 4]); if (r.n >= 1e10) dot(g, P, cx, Y(r.n), P.n); if (r.p >= 1e10) dot(g, P, cx, Y(r.p), P.p, 5);
      tx(g, L('전자 n', 'Electrons n'), x0 + 8, y1 - 10, { c: P.n, s: 12, w: 800, bg: P.bg }); tx(g, L('정공 p', 'Holes p'), x0 + (nr ? 72 : 96), y1 - 10, { c: P.p, s: 12, w: 800, bg: P.bg }); tx(g, 'n_{i}', x0 + (nr ? 132 : 170), y1 - 10, { c: P.e, s: 12, w: 800, bg: P.bg });
    }
  };

  // ========== 캐리어 농도 3. 생성과 재결합 ==========
  const TON = 40, TEND = 120, dn = (t, tau) => (t < TON ? 1 - Math.exp(-t / tau) : (1 - Math.exp(-TON / tau)) * Math.exp(-(t - TON) / tau)) * tau;
  REG['carrier-life'] = {
    title: () => L('과잉 캐리어와 수명', 'Excess carriers and lifetime'), h: (w) => (w < 520 ? 318 : 320), st: { c: 0, tau: 10 },
    ctl: [{ k: 'tau', n: () => L('소수 캐리어 수명 τ', 'Minority carrier lifetime τ'), min: 1, max: 30, step: 0.5, f: (s) => `${s.tau.toFixed(1)} µs` }, { k: 'c', n: () => L('시간', 'Time'), min: 0, max: TEND, step: 0.5, f: (s) => `${Math.round(s.c)} µs`, tick: [[0, L('빛 켬', 'Light on')], [TON, L('끔', 'Off')], [TEND, '']] }],
    auto(s, t) { const q = t % 30; s.tau = q < 10 ? 10 : q < 20 ? 3 : 25; s.c = clamp((q % 10 - 0.4) / 8.8, 0, 1) * TEND; },
    read(s) { const G = 1e20, v = dn(s.c, s.tau) * 1e-6 * G; return [[L('과잉 캐리어 Δn', 'Excess Δn'), sci(v) + ' cm⁻³'], [L('정상 상태 값 Gτ', 'Steady value Gτ'), sci(G * s.tau * 1e-6)], [L('확산 거리 √(Dτ)', 'Diffusion length √(Dτ)'), `${Math.round(Math.sqrt(12 * s.tau * 1e-6) * 1e4)} µm`]]; },
    say: (s) => (s.c < TON ? L('빛이 전자–정공 쌍을 계속 만든다. 재결합이 그만큼 빨라지면 늘기를 멈춘다.', 'Light keeps creating pairs until recombination catches up and the level stops rising.') : L('빛을 끄면 과잉 캐리어는 τ마다 약 37%로 줄어든다.', 'With the light off the excess falls to about 37% every τ.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, bw = nr ? W - 2 * pad : (W - 2 * pad) * 0.36, bh = nr ? 104 : H - 60, on = s.c < TON, y = 36;
      for (let i = 0; i < 5; i++) { const X = pad + bw * (i + 0.5) / 5, z = (t * 1.4 + i * 0.27) % 1; if (on) { const p = []; for (let k = 0; k <= 16; k++) p.push([X + Math.sin(k * 0.9) * 3, 6 + z * 14 + k]); ln(g, p, P.e, 1.7); } }
      box(g, pad, y, bw, bh, P.soft, 1, 9); tx(g, on ? L('빛을 비추는 중', 'Light on') : L('빛 꺼짐', 'Light off'), pad + bw, y + bh + 17, { c: on ? P.e : P.sub, s: 12, w: 800, a: 'right' }); tx(g, L('n형 실리콘', 'n-type silicon'), pad, y + bh + 17, { c: P.sub, s: 12 });
      const v = dn(s.c, s.tau), N = Math.round(v * 1.1);
      for (let i = 0; i < Math.min(N, 34); i++) { const a = wig(i, t, 3), X = pad + 14 + ((i * 0.75488 + 0.05) % 1) * (bw - 34), Yy = y + 14 + ((i * 0.56984 + 0.2) % 1) * (bh - 28); hole(g, P, X + a[0], Yy + a[1], 1, 3.6); elec(g, P, X + 9 + a[1], Yy - 5 + a[0], 1, 3.6); }
      if (N > 0) { const id = Math.floor(t * 2.2), k = (t * 2.2) % 1; flash(g, P, pad + 16 + hsh(id) * (bw - 32), y + 16 + hsh(id + 7) * (bh - 32), k); }
      const gx = nr ? pad + 4 : pad + bw + 34, gy = nr ? y + bh + 40 : 20, gw = W - pad - gx, gh = H - gy - 24, X = (c) => gx + c / TEND * gw, Y = (q) => gy + gh - q / 32 * gh;
      box(g, gx, gy, X(TON) - gx, gh, P.dep, 1, 2); ln(g, [[gx, gy + gh], [gx + gw, gy + gh]], P.line, 1.2); ln(g, [[gx, gy], [gx, gy + gh]], P.line, 1.2); tx(g, 'Δn', gx + 6, gy + 12, { c: P.sub, s: 12, w: 800 }); tx(g, L('시간', 'Time'), gx + gw, gy + gh + 16, { c: P.sub, s: 11.5, a: 'right' });
      if (s.tau > 2) { ln(g, [[gx, Y(s.tau)], [X(TON), Y(s.tau)]], P.sub, 1.1, [3, 4]); tx(g, 'Gτ', X(TON) + 5, Y(s.tau) + 4, { c: P.sub, s: 12 }); }
      const p = []; for (let c = 0; c <= TEND; c += 0.5) p.push([X(c), Y(dn(c, s.tau))]); ln(g, p, P.ac, 2.6); dot(g, P, X(s.c), Y(v));
      if (TON + s.tau < TEND - 6) { const a = dn(TON, s.tau), xx = X(TON + s.tau), yy = Y(a * Math.exp(-1)); ln(g, [[xx, gy + gh], [xx, yy], [X(TON), yy]], P.e, 1.1, [2, 3]); tx(g, 'τ', (X(TON) + xx) / 2, gy + gh - 6, { c: P.e, s: 12.5, w: 800, a: 'center' }); tx(g, '37%', xx + 5, yy - 4, { c: P.e, s: 11.5 }); }
    }
  };

  // ========== 드리프트 1. 열운동 위의 흐름 ==========
  const vsat = (E, n) => { const mu = n ? 1417 : 471, vs = n ? 1.07e7 : 0.837e7, b = n ? 1.109 : 1.213; return mu * E / Math.pow(1 + Math.pow(mu * E / vs, b), 1 / b); };
  REG['drift-walk'] = {
    title: () => L('열운동과 드리프트', 'Thermal motion and drift'), h: (w) => (w < 520 ? 250 : 262), st: { e: 0, m: 'n' },
    ctl: [{ k: 'm', seg: [['n', () => L('전자', 'Electrons')], ['p', () => L('정공', 'Holes')]] }, { k: 'e', n: () => L('전계 (오른쪽이 +)', 'Electric field (+ to the right)'), min: -5, max: 5, step: 0.1, f: (s) => `${s.e > 0.04 ? '+' : s.e < -0.04 ? '−' : ''}${Math.abs(s.e).toFixed(1)} kV/cm` }],
    auto(s, t) { const q = t % 22; s.m = q < 16 ? 'n' : 'p'; s.e = q < 4 ? 0 : q < 10 ? 3 * ease(q - 4) : q < 16 ? mix(3, -4, ease((q - 10) / 1.5)) : 4; },
    read(s) { const n = s.m === 'n', v = vsat(Math.abs(s.e) * 1000, n); return [[L('드리프트 속도', 'Drift velocity'), v ? sci(v) + ' cm/s' : '0'], [L('열운동 속도와의 비', 'Share of thermal speed'), pct(v / 1e7)], [L('저전계 이동도', 'Low-field mobility'), (n ? '1417' : '471') + ' cm²/V·s']]; },
    say: (s) => (Math.abs(s.e) < 0.1 ? L('전계가 없으면 아무리 빨리 움직여도 평균 이동은 0이다.', 'With no field the average displacement is zero however fast they move.') : s.m === 'n' ? L('전자는 전계의 반대쪽으로 흐른다. 전류의 방향은 전계와 같다.', 'Electrons drift against the field, so the current follows the field.') : L('정공은 전계 쪽으로 흐르며, 전자보다 느리다.', 'Holes drift along the field, more slowly than electrons.')),
    draw(g, W, H, s, t, P, dt, M) {
      const nr = W < 520, pad = nr ? 8 : 20, n = s.m === 'n', x0 = pad, y0 = 30, w = W - 2 * pad, h = H - 44, N = nr ? 16 : 30;
      if (!M.p) { M.p = []; for (let i = 0; i < N; i++) M.p.push({ x: hsh(i) * w, y: 10 + hsh(i + 31) * (h - 20), a: hsh(i + 7) * TAU, c: hsh(i + 3) * 0.3 }); M.tr = []; M.k = 0; }
      const drift = (n ? -1 : 1) * Math.sign(s.e) * vsat(Math.abs(s.e) * 1000, n) / 1e7 * 190;   // 화면에서는 흐름을 크게 그린다
      const th = n ? 120 : 95;
      if (dt > 0) M.p.forEach((p, i) => { p.c -= dt; if (p.c <= 0) { M.k++; p.a = hsh(M.k * 1.7 + i) * TAU; p.c = 0.08 + hsh(M.k + i * 3) * 0.36; if (!i) M.tr.push([p.x, p.y]); } p.x += (Math.cos(p.a) * th + drift) * dt; p.y += Math.sin(p.a) * th * dt; if (p.y < 8) { p.y = 16 - p.y; p.a = -p.a; } if (p.y > h - 8) { p.y = 2 * (h - 8) - p.y; p.a = -p.a; } if (p.x < 0 || p.x > w) { p.x = (p.x + w) % w; if (!i) M.tr = []; } if (!i && M.tr.length > 14) M.tr.shift(); });
      box(g, x0, y0, w, h, n ? P.nt : P.pt, 1, 10);
      if (Math.abs(s.e) > 0.05) { const d = Math.sign(s.e), len = 20 + Math.abs(s.e) * 16, cx = W / 2; arw(g, cx - d * len / 2, 14, cx + d * len / 2, 14, P.e, 3); tx(g, L('전계', 'Field'), cx - d * (len / 2 + 8), 19, { c: P.e, s: 12.5, w: 800, a: d > 0 ? 'right' : 'left' }); } else tx(g, L('전계 없음', 'No field'), W / 2, 19, { c: P.sub, s: 12.5, w: 800, a: 'center' });
      const p0 = M.p[0]; if (M.tr.length) ln(g, M.tr.concat([[p0.x, p0.y]]).map(([a, b]) => [x0 + a, y0 + b]), P.ac, 1.6);
      M.p.forEach((p, i) => { (n ? elec : hole)(g, P, x0 + p.x, y0 + p.y, i ? 0.75 : 1, i ? 3.6 : 5.6); }); dot(g, P, x0 + p0.x, y0 + p0.y, P.ac, 5);
    }
  };

  // ========== 드리프트 2. 이동도 ==========
  const arora = (N, T, n) => { const r = T / 300, mn = (n ? 88 : 54.3) * Math.pow(r, -0.57), md = (n ? 1252 : 407) * Math.pow(r, n ? -2.33 : -2.23), nr = (n ? 1.26e17 : 2.35e17) * Math.pow(r, 2.4), a = 0.88 * Math.pow(r, -0.146); return mn + md / (1 + Math.pow(N / nr, a)); };
  REG['drift-mu'] = {
    title: () => L('도핑·온도와 이동도', 'Mobility vs doping and temperature'), h: (w) => (w < 520 ? 272 : 296), st: { a: 16, T: 300 },
    ctl: [{ k: 'a', n: () => L('도핑 농도', 'Doping'), min: 14, max: 20, step: 0.05, f: (s) => dope(s.a) + ' cm⁻³' }, { k: 'T', n: () => L('온도', 'Temperature'), min: 250, max: 450, step: 5, f: (s) => `${Math.round(s.T)} K` }],
    auto(s, t) { const q = t % 18; s.a = q < 9 ? mix(14.5, 19.5, ease((q - 1) / 6.5)) : q < 11 ? mix(19.5, 15, ease((q - 9) / 1.8)) : 15; s.T = q < 11 ? 300 : 300 + 145 * Math.sin((q - 11) / 7 * Math.PI) ** 2; },
    read(s) { const N = 10 ** s.a, mn = arora(N, s.T, true), mp = arora(N, s.T, false), r = 1 / (Q * N * mn); return [[L('전자 이동도', 'Electron mobility'), `${Math.round(mn)} cm²/V·s`], [L('정공 이동도', 'Hole mobility'), `${Math.round(mp)} cm²/V·s`], [L('n형 비저항', 'n-type resistivity'), (r >= 0.01 ? +r.toPrecision(2) : sci(r)) + ' Ω·cm'], [L('전자 확산 계수', 'Electron diffusivity'), `${(mn * KB * s.T).toFixed(1)} cm²/s`]]; },
    say: (s) => (s.T > 330 ? L('온도가 오르면 격자 진동에 더 자주 부딪혀 이동도가 떨어진다. 도핑이 옅을수록 크게 떨어진다.', 'Heating increases lattice scattering, and lightly doped silicon loses the most.') : s.a > 17.5 ? L('도핑이 진하면 이온화된 불순물에 부딪히는 일이 늘어 이동도가 낮아진다.', 'Heavy doping adds ionised impurity scattering and lowers mobility.') : L('도핑이 옅은 구간에서는 격자 진동이 이동도를 정한다.', 'At light doping lattice vibrations set the mobility.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, x0 = pad + 30, x1 = W - pad - 6, y0 = 22, y1 = H - 40, X = (a) => mix(x0, x1, (a - 14) / 6), Y = (m) => y1 - m / 2200 * (y1 - y0);
      for (let m = 0; m <= 2000; m += 500) { ln(g, [[x0, Y(m)], [x1, Y(m)]], P.line, m ? 0.7 : 1.4); tx(g, String(m), x0 - 5, Y(m) + 4, { c: P.sub, s: 11, a: 'right' }); }
      for (let a = 14; a <= 20; a += 2) tx(g, `10${LIVE.kit.sup(a)}`, X(a), y1 + 16, { c: P.sub, s: 11, a: a === 20 ? 'right' : 'center' }); tx(g, L('도핑 농도 (cm⁻³)', 'Doping (cm⁻³)'), (x0 + x1) / 2, H - 6, { c: P.sub, s: 11.5, a: 'center' }); tx(g, 'cm²/V·s', pad, 13, { c: P.sub, s: 11.5 });
      const cur = (n, T) => { const p = []; for (let a = 14; a <= 20.001; a += 0.1) p.push([X(a), Y(arora(10 ** a, T, n))]); return p; };
      if (Math.abs(s.T - 300) > 8) { ln(g, cur(true, 300), P.n, 1.2, [4, 4]); ln(g, cur(false, 300), P.p, 1.2, [4, 4]); tx(g, L('점선 300 K', 'Dashed: 300 K'), x1, y0 + 4, { c: P.sub, s: 11.5, a: 'right' }); }
      ln(g, cur(true, s.T), P.n, 2.8); ln(g, cur(false, s.T), P.p, 2.8);
      const cx = X(s.a), mn = arora(10 ** s.a, s.T, true), mp = arora(10 ** s.a, s.T, false); ln(g, [[cx, y0], [cx, y1]], P.ac, 1, [4, 4]); dot(g, P, cx, Y(mn), P.n); dot(g, P, cx, Y(mp), P.p);
      tx(g, L('전자', 'Electrons'), X(14.2), Y(arora(10 ** 14.2, s.T, true)) - 9, { c: P.n, s: 12.5, w: 800 }); tx(g, L('정공', 'Holes'), X(14.2), Y(arora(10 ** 14.2, s.T, false)) - 9, { c: P.p, s: 12.5, w: 800 });
    }
  };

  // ========== 드리프트 3. 속도 포화 ==========
  REG['drift-vsat'] = {
    title: () => L('전계와 드리프트 속도', 'Drift velocity vs field'), h: (w) => (w < 520 ? 262 : 286), st: { x: 2.7 },
    ctl: [{ k: 'x', n: () => L('전계', 'Electric field'), min: 2, max: 5.3, step: 0.02, f: (s) => sci(10 ** s.x) + ' V/cm' }],
    auto(s, t) { const q = t % 13; s.x = q < 9 ? mix(2.2, 5.2, ease((q - 0.8) / 7.4)) : mix(5.2, 2.2, ease((q - 9.6) / 3)); },
    read(s) { const E = 10 ** s.x, a = vsat(E, true), b = vsat(E, false); return [[L('전자 속도', 'Electron velocity'), sci(a) + ' cm/s'], [L('정공 속도', 'Hole velocity'), sci(b) + ' cm/s'], [L('전자의 v/E', 'Electron v/E'), `${Math.round(a / E)} cm²/V·s`]]; },
    say: (s) => (s.x < 3.2 ? L('전계가 약하면 속도가 전계에 비례한다. 이 기울기가 이동도이다.', 'At low field the velocity is proportional to the field; the slope is the mobility.') : s.x < 4.4 ? L('광학 포논으로 에너지를 잃기 시작해 직선에서 벗어난다.', 'Carriers start losing energy to optical phonons and fall below the straight line.') : L('속도가 한계에 가까워져, 전계를 더 키워도 거의 빨라지지 않는다.', 'The velocity nears its limit and barely rises with more field.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, x0 = pad + 30, x1 = W - pad - 6, y0 = 24, y1 = H - 40, X = (x) => mix(x0, x1, (x - 2) / 3.3), Y = (v) => y1 - (clamp(lg(v), 4.5, 7.3) - 4.5) / 2.8 * (y1 - y0);
      [5, 6, 7].forEach((e) => { ln(g, [[x0, Y(10 ** e)], [x1, Y(10 ** e)]], P.line, 0.7); tx(g, `10${LIVE.kit.sup(e)}`, x0 - 5, Y(10 ** e) + 4, { c: P.sub, s: 11, a: 'right' }); });
      [2, 3, 4, 5].forEach((e) => { ln(g, [[X(e), y0], [X(e), y1]], P.line, 0.7); tx(g, `10${LIVE.kit.sup(e)}`, X(e), y1 + 16, { c: P.sub, s: 11, a: 'center' }); }); tx(g, L('전계 (V/cm)', 'Field (V/cm)'), (x0 + x1) / 2, H - 6, { c: P.sub, s: 11.5, a: 'center' }); tx(g, 'cm/s', pad, 14, { c: P.sub, s: 11.5 });
      [[true, P.n, 1417, 1.07e7], [false, P.p, 471, 0.837e7]].forEach(([n, c, mu, vs]) => { const p = [], q = []; for (let x = 2; x <= 5.31; x += 0.05) { p.push([X(x), Y(vsat(10 ** x, n))]); if (mu * 10 ** x < 1.9e7) q.push([X(x), Y(mu * 10 ** x)]); } ln(g, q, c, 1.2, [4, 4]); ln(g, p, c, 2.8); ln(g, [[X(4.4), Y(vs)], [x1, Y(vs)]], c, 1, [2, 4]); dot(g, P, X(s.x), Y(vsat(10 ** s.x, n)), c); });
      ln(g, [[X(s.x), y0], [X(s.x), y1]], P.ac, 1, [4, 4]); tx(g, L('전자', 'Electrons'), X(2.1), Y(vsat(10 ** 2.1, true)) - 9, { c: P.n, s: 12.5, w: 800 }); tx(g, L('정공', 'Holes'), X(2.4), Y(vsat(10 ** 2.4, false)) + 20, { c: P.p, s: 12.5, w: 800 });
      tx(g, L('점선: 이동도가 그대로일 때', 'Dashed: constant mobility'), x1, y1 - 8, { c: P.sub, s: 11.5, a: 'right', bg: P.bg });
    }
  };

  // ========== 드리프트 4. 떠내려가며 퍼지는 펄스 ==========
  const HS = { mu: 1900, D: 1900 * 0.02585, x0: 0.15, s0: 0.022 };
  REG['drift-packet'] = {
    title: () => L('소수 캐리어 펄스의 이동과 확산', 'A drifting, spreading carrier pulse'), h: (w) => (w < 520 ? 292 : 300), st: { c: 0, e: 12, tau: 120 },
    ctl: [{ k: 'c', n: () => L('주입 뒤 시간', 'Time after injection'), min: 0, max: 100, step: 0.5, f: (s) => `${Math.round(s.c)} µs` }, { k: 'e', n: () => L('전계', 'Field'), min: 0, max: 20, step: 0.5, f: (s) => `${s.e.toFixed(1)} V/cm` }, { k: 'tau', n: () => L('수명 τ', 'Lifetime τ'), min: 20, max: 200, step: 5, f: (s) => `${Math.round(s.tau)} µs` }],
    auto(s, t) { const q = t % 24; s.e = q < 8 ? 12 : q < 16 ? 0 : 12; s.tau = q < 16 ? 150 : 35; s.c = clamp((q % 8 - 0.5) / 6.6, 0, 1) * (q >= 8 && q < 16 ? 90 : 62); },
    read(s) { const c = s.c * 1e-6, sg = Math.sqrt(HS.s0 * HS.s0 + 2 * HS.D * c); return [[L('펄스 중심의 이동', 'Centre moved'), `${(HS.mu * s.e * c).toFixed(2)} cm`], [L('펄스 폭 σ', 'Pulse width σ'), `${(sg * 10).toFixed(2)} mm`], [L('남은 정공', 'Holes left'), pct(Math.exp(-s.c / s.tau))]]; },
    say: (s) => (s.e < 0.3 ? L('전계가 없으면 제자리에서 퍼지기만 한다.', 'With no field the pulse only spreads where it is.') : s.tau < 60 ? L('수명이 짧으면 도착하기 전에 재결합해 펄스의 넓이가 줄어든다.', 'With a short lifetime the holes recombine on the way and the area under the pulse shrinks.') : L('중심은 이동도로, 폭은 확산 계수로, 넓이는 수명으로 정해진다.', 'Mobility sets where the centre is, diffusivity the width, and lifetime the area.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, x0 = pad, x1 = W - pad, X = (x) => mix(x0, x1, x / 2), c = s.c * 1e-6, mu = HS.x0 + HS.mu * s.e * c, sg = Math.sqrt(HS.s0 * HS.s0 + 2 * HS.D * c), surv = Math.exp(-s.c / s.tau), by = H - 66;
      box(g, x0, by, x1 - x0, 34, P.nt, 1, 7); tx(g, L('n형 게르마늄 막대', 'n-type germanium bar'), (X(HS.x0) + X(1.35)) / 2, by + 50, { c: P.sub, s: 11.5, a: 'center' });
      const y1 = by - 12, amp = (y1 - 30), h = (x) => surv * (HS.s0 / sg) * Math.exp(-((x - mu) ** 2) / (2 * sg * sg));
      const p = []; for (let i = 0; i <= 200; i++) { const x = i / 100; p.push([X(x), y1 - h(x) * amp]); } area(g, [[x0, y1]].concat(p, [[x1, y1]]), P.p, 0.2); ln(g, p, P.p, 2.6); ln(g, [[x0, y1], [x1, y1]], P.line, 1.2);
      ln(g, [[X(HS.x0), y1], [X(HS.x0), by + 34]], P.e, 2); tx(g, L('주입', 'Inject'), X(HS.x0), by + 50, { c: P.e, s: 12, w: 800, a: 'center' }); ln(g, [[X(1.35), y1], [X(1.35), by + 34]], P.ac, 2); tx(g, L('검출', 'Collect'), X(1.35), by + 50, { c: P.ac, s: 12, w: 800, a: 'center' });
      for (let i = 0; i < Math.round(surv * 16); i++) { const u = (i + 0.5) / 16, z = Math.sqrt(-2 * Math.log(1 - u * 0.96)) * Math.cos(i * 2.4), q = wig(i, t, 1.4), xx = clamp(mu + z * sg, 0.01, 1.99); hole(g, P, X(xx) + q[0], by + 6 + hsh(i) * 10 + q[1] * 0.4, 1, 3.2); }
      if (s.e > 0.3) { arw(g, x1 - 80, 16, x1 - 20, 16, P.e, 2.4); tx(g, L('전계', 'Field'), x1 - 88, 21, { c: P.e, s: 12.5, w: 800, a: 'right' }); }
      if (h(mu) * amp > 10) { const yy = y1 - h(mu) * amp * 0.607; ln(g, [[X(mu - sg), yy], [X(mu + sg), yy]], P.ink, 1.3); tx(g, '2σ', X(mu + sg) + 5, yy + 4, { c: P.ink, s: 12 }); }
    }
  };

  // ========== 유효 질량 1. 띠의 모양 ==========
  const HB = 1.0546e-34, M0 = 9.109e-31, AL = 3e-10, E0 = HB * HB / (M0 * AL * AL) / Q;   // eV
  REG['mass-band'] = {
    title: () => L('에너지 띠의 모양과 유효 질량', 'Band shape and effective mass'), h: (w) => (w < 520 ? 430 : 410), st: { k: 0.05, w: 4 },
    ctl: [{ k: 'k', n: () => L('파수 k (힘을 계속 주면 늘어난다)', 'Wave number k (a steady force raises it)'), min: -1, max: 1, step: 0.005, f: (s) => `${s.k > 0.002 ? '+' : s.k < -0.002 ? '−' : ''}${Math.abs(s.k).toFixed(2)} π/a` }, { k: 'w', n: () => L('띠의 폭', 'Band width'), min: 1, max: 8, step: 0.1, f: (s) => `${s.w.toFixed(1)} eV` }],
    auto(s, t) { const q = t % 18; s.w = q < 12 ? 4 : 4 + 3.6 * Math.sin((q - 12) / 6 * TAU); s.k = q < 12 ? ((q / 12 * 2 + 1) % 2) - 1 : 0.06; },
    read(s) { const c = Math.cos(Math.PI * s.k), m = E0 / (s.w / 2 * c), v = s.w / 2 * Q * AL * Math.sin(Math.PI * s.k) / HB * 100; return [[L('속도', 'Velocity'), Math.abs(v) < 1e5 ? '0' : `${v < 0 ? '−' : ''}${sci(Math.abs(v))} cm/s`], [L('유효 질량 m*/m_{0}', 'Effective mass m*/m_{0}'), Math.abs(c) < 0.03 ? '∞' : (m < 0 ? '−' : '') + Math.abs(m).toFixed(2)]]; },
    say(s) { const c = Math.cos(Math.PI * s.k); return c > 0.7 ? L('띠 바닥 근처이다. 힘을 주는 방향으로 빨라지며, 질량은 거의 일정하다.', 'Near the bottom: it speeds up along the force and the mass is nearly constant.') : c > 0.05 ? L('곡선이 펴지면서 같은 힘에도 속도가 덜 바뀐다. 무거워지는 구간이다.', 'The curve straightens, so the same force changes the velocity less: it grows heavier.') : c > -0.05 ? L('곡률이 0이다. 힘을 주어도 속도가 바뀌지 않는다.', 'The curvature is zero and the force no longer changes the velocity.') : L('띠 꼭대기 근처이다. 힘을 주면 오히려 느려진다. 질량이 음수이며, 빈자리는 양의 질량을 가진 정공처럼 움직인다.', 'Near the top it slows down under the force: negative mass. A vacancy there behaves as a hole with positive mass.'); },
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 28, x0 = pad + 4, x1 = W - pad - 4, X = (k) => mix(x0, x1, (k + 1) / 2), c = Math.cos(Math.PI * s.k), hh = (H - 20) / 3;
      const panel = (i, name) => { const y = 8 + i * hh; ln(g, [[x0, y + hh - 10], [x1, y + hh - 10]], P.line, i < 2 ? 1 : 0); tx(g, name, x0, y + 12, { c: P.sub, s: 12, w: 800 }); return y; };
      box(g, X(0.5), 6, x1 - X(0.5), H - 22, P.pt, 1, 2); box(g, x0, 6, X(-0.5) - x0, H - 22, P.pt, 1, 2);
      let y = panel(0, L('에너지 E(k)', 'Energy E(k)')); const eh = hh - 36, amp = 0.35 + 0.65 * s.w / 8, Ee = (k) => y + hh - 16 - (1 - Math.cos(Math.PI * k)) / 2 * amp * eh; let p = []; for (let i = 0; i <= 100; i++) { const k = i / 50 - 1; p.push([X(k), Ee(k)]); } ln(g, p, P.ac, 2.6);
      const sl = Math.sin(Math.PI * s.k) * Math.PI / 2 * amp * eh, dx = (x1 - x0) / 2, ang = Math.atan2(-sl, dx), ex = X(s.k), ey = Ee(s.k); ln(g, [[ex - Math.cos(ang) * 34, ey - Math.sin(ang) * 34], [ex + Math.cos(ang) * 34, ey + Math.sin(ang) * 34]], P.e, 2); elec(g, P, ex, ey, 1, 6);
      y = panel(1, L('속도 = 기울기', 'Velocity = slope')); const m1 = y + hh / 2 + 2, va = (hh - 40) / 2; ln(g, [[x0, m1], [x1, m1]], P.line, 1, [3, 4]); p = []; for (let i = 0; i <= 100; i++) { const k = i / 50 - 1; p.push([X(k), m1 - Math.sin(Math.PI * k) * amp * va]); } ln(g, p, P.e, 2.4); dot(g, P, X(s.k), m1 - Math.sin(Math.PI * s.k) * amp * va, P.e, 5.5);
      y = panel(2, L('유효 질량 = 1 ÷ 곡률', 'Effective mass = 1 ÷ curvature')); const m2 = y + hh / 2 + 4, ma = (hh - 34) / 2, clip = 3; ln(g, [[x0, m2], [x1, m2]], P.line, 1, [3, 4]);
      [[-1, -0.5], [-0.5, 0.5], [0.5, 1]].forEach(([a, b]) => { p = []; for (let i = 1; i < 60; i++) { const k = mix(a, b, i / 60), m = E0 / (s.w / 2 * Math.cos(Math.PI * k)); if (Math.abs(m) <= clip) p.push([X(k), m2 - m / clip * ma]); } if (p.length > 1) ln(g, p, P.n, 2.4); });
      const m = E0 / (s.w / 2 * (Math.abs(c) < 1e-3 ? 1e-3 : c)); dot(g, P, X(s.k), m2 - clamp(m, -clip, clip) / clip * ma, P.n, 5.5);
      [[-1, '−π/a'], [0, '0'], [1, 'π/a']].forEach(([k, n]) => tx(g, n, X(k), H - 3, { c: P.sub, s: 11.5, a: k < 0 ? 'left' : k > 0 ? 'right' : 'center' })); ln(g, [[X(s.k), 20], [X(s.k), H - 18]], P.ac, 0.8, [3, 5]);
      tx(g, '+', x0 - 2, m2 - ma + 10, { c: P.sub, s: 13 }); tx(g, '−', x0 - 2, m2 + ma, { c: P.sub, s: 13 });
    }
  };

  // ========== 유효 질량 2. 여섯 골짜기와 변형 ==========
  const ML = 0.98, MT = 0.19;
  const valley = (d) => { const e = Math.exp(d / 25.85), f2 = 2 * e / (2 * e + 4), f4 = 1 - f2; return { f2, f4, m: 1 / (f2 / MT + f4 * (1 / ML + 1 / MT) / 2) }; };
  REG['mass-valleys'] = {
    title: () => L('실리콘의 여섯 골짜기와 변형', 'Silicon’s six valleys under strain'), h: (w) => (w < 520 ? 300 : 320), st: { d: 0, r: 0.6 },
    ctl: [{ k: 'd', n: () => L('면 방향 인장 변형이 만든 에너지 분리', 'Valley splitting from in-plane tensile strain'), min: 0, max: 200, step: 2, f: (s) => `${Math.round(s.d)} meV` }, { k: 'r', n: () => L('보는 각도', 'View angle'), min: 0, max: 1.5, step: 0.01, f: (s) => `${Math.round(s.r * 57.3)}°` }],
    auto(s, t) { const q = t % 14; s.d = q < 3 ? 0 : q < 8 ? 150 * ease((q - 3) / 3) : q < 11 ? 150 : 150 * (1 - ease((q - 11) / 2)); s.r = 0.6 + 0.35 * Math.sin(t * 0.35); },
    read(s) { const v = valley(s.d); return [[L('위·아래 골짜기의 전자', 'Electrons in the two z valleys'), pct(v.f2)], [L('면 안 전도 질량 m*/m_{0}', 'In-plane conduction mass'), v.m.toFixed(3)], [L('질량 비 (변형 전 대비)', 'Relative to unstrained'), pct(v.m / valley(0).m)]]; },
    say: (s) => (s.d < 10 ? L('변형이 없으면 여섯 골짜기의 에너지가 같아 전자가 고르게 나뉜다.', 'Unstrained, the six valleys are level and share the electrons equally.') : L('위·아래 골짜기가 낮아져 전자가 몰린다. 이 전자들은 면 방향으로 가벼운 횡 질량을 쓴다.', 'The two out-of-plane valleys drop and fill up. Their electrons move in the plane with the light transverse mass.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 10 : 24, cx = nr ? W * 0.4 : W * 0.34, cy = H / 2, R = Math.min(nr ? W * 0.26 : W * 0.2, H * 0.36), v = valley(s.d), ya = s.r, pt = 0.42;
      const pr = ([x, y, z]) => { const a = x * Math.cos(ya) - y * Math.sin(ya), b = x * Math.sin(ya) + y * Math.cos(ya); return [cx + a * R, cy - (z * Math.cos(pt) - b * Math.sin(pt)) * R, b * Math.cos(pt) + z * Math.sin(pt)]; };
      [[[1, 0, 0], 'k_{x}'], [[0, 1, 0], 'k_{y}'], [[0, 0, 1], 'k_{z}']].forEach(([d, n]) => { const a = pr(d.map((q) => q * -1.35)), b = pr(d.map((q) => q * 1.35)); ln(g, [a, b], P.line, 1.2); tx(g, n, b[0] + 4, b[1] - 2, { c: P.sub, s: 12 }); });
      const list = []; [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].forEach(([ax, sg]) => { const c = [0, 0, 0]; c[ax] = sg * 0.9; list.push({ ax, p: pr(c) }); });
      list.sort((a, b) => a.p[2] - b.p[2]);
      list.forEach(({ ax, p }) => {
        // 타원체의 윤곽: 세 축을 화면에 비춘 공분산에서 구한다
        const ax3 = [0, 1, 2].map((i) => { const d = [0, 0, 0]; d[i] = (i === ax ? 0.4 : 0.18); const q = pr(d), o = pr([0, 0, 0]); return [q[0] - o[0], q[1] - o[1]]; });
        let a = 0, b = 0, c = 0; ax3.forEach(([x, y]) => { a += x * x; b += x * y; c += y * y; }); const th = 0.5 * Math.atan2(2 * b, a - c), d = Math.sqrt((a - c) ** 2 / 4 + b * b), r1 = Math.sqrt((a + c) / 2 + d), r2 = Math.sqrt(Math.max((a + c) / 2 - d, 1));
        const pop = ax === 2 ? v.f2 / 2 : v.f4 / 4, col = ax === 2 ? P.n : P.ac;
        g.beginPath(); g.ellipse(p[0], p[1], r1, r2, th, 0, TAU); g.fillStyle = P.bg; g.fill(); g.globalAlpha = clamp(0.08 + pop * 1.9, 0.06, 0.92); g.fillStyle = col; g.fill(); g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 1.6; g.stroke();
      });
      // 에너지 준위와 전자 수
      const lx = nr ? W - pad - 78 : W * 0.68, lw = nr ? 78 : W - pad - lx, mid = H * 0.42, sp = s.d / 200 * H * 0.3;
      const level = (y, col, name, frac, n) => { ln(g, [[lx, y], [lx + lw, y]], col, 3); tx(g, name, lx, y - 22, { c: col, s: 12, w: 800 }); tx(g, pct(frac), lx + lw, nr ? y + 17 : y - 22, { c: col, s: 12, w: 800, a: 'right' }); const N = Math.round(frac * 12); for (let i = 0; i < N; i++) elec(g, P, lx + 5 + i * Math.min(9, (lw - 10) / 12), y - 8, 1, 3.5); };
      level(mid - sp * 0.35, P.ac, L('옆 4개', '4 in-plane'), v.f4); level(mid + (nr ? 62 : 46) + sp * 0.65, P.n, L('위·아래 2개', '2 along z'), v.f2);
      tx(g, L('전류는 x–y 면 안', 'Current flows in x–y'), lx + lw, H - 10, { c: P.sub, s: 11.5, a: 'right' });
    }
  };

  // ========== 유효 질량 3. 사이클로트론 공명 ==========
  const FREQ = 24e9, OM = TAU * FREQ, bres = (m) => OM * m * M0 / Q;
  const mang = (cos2) => 1 / Math.sqrt(cos2 / (MT * MT) + (1 - cos2) / (MT * ML));
  const drude = (wt, wc) => (1 + wt * wt + wc * wc) / ((1 + wc * wc - wt * wt) ** 2 + 4 * wt * wt);
  const peaks = (th) => { const a = th * Math.PI / 180; return [[mang(Math.cos(a) ** 2), 2, 'e'], [mang(Math.sin(a) ** 2 / 2), 4, 'e'], [0.16, 1.2, 'h'], [0.49, 2.4, 'h']]; };
  REG['mass-cyc'] = {
    title: () => L('사이클로트론 공명', 'Cyclotron resonance'), h: (w) => (w < 520 ? 292 : 304), st: { a: 30, q: 'cold' },
    ctl: [{ k: 'a', n: () => L('자기장의 방향 ([001]축에서)', 'Field direction (from [001])'), min: 0, max: 90, step: 1, f: (s) => `${Math.round(s.a)}°` }, { k: 'q', seg: [['cold', () => L('4 K 고순도', '4 K, high purity')], ['warm', () => L('충돌이 잦을 때', 'Frequent collisions')]] }],
    auto(s, t) { const q = t % 20; s.q = q < 14 ? 'cold' : 'warm'; s.a = q < 2 ? 0 : q < 12 ? mix(0, 90, ease((q - 2) / 9)) : q < 14 ? mix(90, 30, ease((q - 12) / 1.6)) : 30; },
    read(s) { const p = peaks(s.a); return [[L('전자 골짜기의 질량 (z축 2개)', 'Mass, two z valleys'), p[0][0].toFixed(2) + ' m_{0}'], [L('전자 골짜기의 질량 (옆 4개)', 'Mass, four side valleys'), p[1][0].toFixed(2) + ' m_{0}'], [L('주파수', 'Frequency'), '24 GHz']]; },
    say: (s) => (s.q === 'warm' ? L('한 바퀴를 돌기 전에 부딪히면 봉우리가 뭉개져 질량을 읽을 수 없다.', 'If carriers collide before completing a turn, the peaks smear out and no mass can be read.') : L('가벼운 캐리어일수록 약한 자기장에서 공명한다. 방향을 돌리면 전자의 봉우리가 움직인다.', 'Lighter carriers resonate at weaker fields. Rotating the field moves the electron peaks.')),
    draw(g, W, H, s, t, P) {
      const nr = W < 520, pad = nr ? 12 : 28, x0 = pad + 4, x1 = W - pad - 4, y0 = nr ? 88 : 30, y1 = H - 38, BM = 0.6, X = (B) => mix(x0, x1, B / BM), wt = s.q === 'cold' ? 18 : 1.2, pk = peaks(s.a);
      const f = (B) => pk.reduce((a, [m, n]) => a + n * drude(wt, wt * B / bres(m)), 0); let mx = 0; const v = []; for (let i = 0; i <= 320; i++) { const B = BM * i / 320, q = f(B); v.push([B, q]); mx = Math.max(mx, q); }
      const top = s.q === 'cold' ? mx : mx * 2.4, p = v.map(([B, q]) => [X(B), y1 - q / top * (y1 - y0 - 52)]); area(g, [[x0, y1]].concat(p, [[x1, y1]]), P.ac, 0.12); ln(g, p, P.ac, 2.4); ln(g, [[x0, y1], [x1, y1]], P.line, 1.2);
      for (let B = 0; B <= BM + 0.001; B += 0.1) { ln(g, [[X(B), y1], [X(B), y1 + 4]], P.sub, 1); tx(g, B.toFixed(1), X(B), y1 + 17, { c: P.sub, s: 11, a: B > BM - 0.01 ? 'right' : 'center' }); } tx(g, L('자기장 (T)', 'Magnetic field (T)'), (x0 + x1) / 2, H - 5, { c: P.sub, s: 11.5, a: 'center' }); tx(g, L('흡수', 'Absorption'), x0, y0 + 4, { c: P.sub, s: 12 });
      if (s.q === 'cold') { const used = []; pk.map(([m, , k]) => [bres(m), m, k]).sort((a, b) => a[0] - b[0]).forEach(([B, m, k]) => { if (B > BM) return; const X0 = X(B), row = used.filter((u) => Math.abs(u - X0) < 46).length; used.push(X0); const yy = y0 + 14 + row * 30; ln(g, [[X0, yy + 14], [X0, y1]], k === 'e' ? P.n : P.p, 1, [2, 4]); tx(g, k === 'e' ? L('전자', 'Electron') : L('정공', 'Hole'), X0, yy, { c: k === 'e' ? P.n : P.p, s: 11.5, w: 800, a: 'center', bg: P.bg }); tx(g, m.toFixed(2), X0, yy + 13, { c: k === 'e' ? P.n : P.p, s: 11.5, a: 'center', bg: P.bg }); }); }
      // 원운동: 가벼운 전자와 무거운 정공
      const ox = nr ? W / 2 : x1 - 86, oy = nr ? 38 : y0 + 44, R = nr ? 28 : 34;
      [[pk[0][0], R * 0.62, P.n, true, -46], [0.49, R, P.p, false, 46]].forEach(([m, r, c, isE, off]) => { const cxx = ox + off; g.beginPath(); g.arc(cxx, oy, r, 0, TAU); g.strokeStyle = P.line; g.lineWidth = 1.2; g.stroke(); const a = t * 0.9 / m * (isE ? 1 : -1); (isE ? elec : hole)(g, P, cxx + Math.cos(a) * r, oy + Math.sin(a) * r, 1, 4.6); tx(g, '×B', cxx, oy + 4, { c: P.sub, s: 11.5, a: 'center' }); });
    }
  };
})();
