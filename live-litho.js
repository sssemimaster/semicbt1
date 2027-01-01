// 움직이는 그림: 포토 공정 (흐름 · 멀티 패터닝 · OPC · 레지스트 · 해상도 · 노광 · EUV) (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, mix, ease, hsh, tx, rr, ln, TAU } = LIVE.kit, REG = LIVE.REG;
  const box = (g, x, y, w, h, c, al, r) => { if (w <= 0 || h <= 0) return; rr(g, x, y, w, h, r == null ? 6 : r); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const ring = (g, x, y, r, c, lw) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = lw || 1.4; g.stroke(); };
  const area = (g, pts, c, al) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const pick = (K, t, sec) => K[Math.floor(Math.max(0, t) / sec) % K.length];
  const saw = (t, sec, hold) => clamp((Math.max(0, t) % sec) / (sec - (hold == null ? 1.5 : hold)), 0, 1);
  const narrow = (W) => W < 520;
  const f1 = (v) => (Math.abs(v) < 10 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US'));
  const nm = (v) => f1(v) + ' nm';
  const gauss = (i) => Math.sqrt(-2 * Math.log(hsh(i) * 0.998 + 0.001)) * Math.cos(TAU * hsh(i + 517));
  // 상태가 같으면 다시 계산하지 않는다
  const memo = (M, key, fn) => (M.k === key ? M.v : ((M.k = key), (M.v = fn())));
  function curve(g, x0, x1, y0, y1, fn, c, lw, dash, n) { const p = []; for (let i = 0; i <= (n || 120); i++) { const u = i / (n || 120); p.push([mix(x0, x1, u), mix(y1, y0, clamp(fn(u), 0, 1))]); } ln(g, p, c, lw || 2.4, dash); }

  // ========== 흐름 1. 한 층이 만들어지는 여덟 단계 ==========
  const STEPS = [
    [() => L('표면 처리', 'Priming'), () => L('표면의 물기를 없애고 HMDS를 입혀 감광막이 붙게 한다.', 'Water is driven off and HMDS applied so the resist will stick.')],
    [() => L('감광막 도포', 'Coating'), () => L('감광액을 떨어뜨리고 회전시켜 얇고 고르게 편다.', 'Resist is dispensed and spun into a thin, even film.')],
    [() => L('소프트 베이크', 'Soft bake'), () => L('가열판에서 구워 용매를 날린다.', 'A hotplate bake drives off solvent.')],
    [() => L('노광', 'Exposure'), () => L('마스크를 지난 빛이 감광막에 보이지 않는 상(잠상)을 남긴다.', 'Light through the mask leaves a latent image in the resist.')],
    [() => L('노광 후 가열', 'Post-exposure bake'), () => L('빛이 만든 산이 반응을 일으켜 녹는 성질이 바뀐다.', 'Acid made by the light reacts and changes solubility.')],
    [() => L('현상', 'Develop'), () => L('현상액이 녹는 부분을 씻어 내 패턴이 드러난다.', 'The developer washes away the soluble part, revealing the pattern.')],
    [() => L('식각', 'Etch'), () => L('남은 감광막이 가리지 않은 자리의 아래 막을 깎는다.', 'The film is etched where resist does not cover it.')],
    [() => L('감광막 제거', 'Strip'), () => L('애싱과 세정으로 감광막을 벗긴다. 패턴이 막에 남았다.', 'Ashing and cleaning remove the resist; the pattern stays in the film.')]];
  REG['pho-steps'] = {
    title: () => L('감광막의 무늬가 막으로 옮겨진다', 'From resist pattern to film pattern'), h: (w) => (narrow(w) ? 230 : 260), st: { n: 1, m: 'pos' },
    ctl: [{ k: 'm', seg: [['pos', () => L('포지티브', 'Positive')], ['neg', () => L('네거티브', 'Negative')]] }, { k: 'n', n: () => L('단계', 'Step'), min: 1, max: 8, step: 1, f: (s) => `${s.n} / 8` }],
    auto(s, t) { s.n = 1 + Math.floor(t / 1.9) % 8; s.m = pick(['pos', 'neg'], t, 15.2); },
    read(s) { return [[L('지금 단계', 'Step now'), STEPS[s.n - 1][0]()], [L('장비', 'Tool'), s.n <= 3 || s.n === 5 || s.n === 6 ? L('트랙', 'Track') : s.n === 4 ? L('스캐너', 'Scanner') : s.n === 7 ? L('식각 장비', 'Etcher') : L('애셔·세정기', 'Asher, cleaner')]]; },
    say: (s) => STEPS[s.n - 1][1](),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, w = x1 - x0, n = s.n, pos = s.m === 'pos', open = [[0.16, 0.34], [0.62, 0.84]], yF = H - 66, fh = 30, rh = 40, yR = yF - rh;
      const inOpen = (u) => open.some(([a, b]) => u >= a && u <= b), parts = [0, 0.16, 0.34, 0.62, 0.84, 1];
      rect(g, x0, yF + fh, w, H - yF - fh - 8, P.n, 0.25); tx(g, L('웨이퍼', 'Wafer'), x0 + 8, H - 16, { c: P.n, s: 11.5, w: 800 });
      for (let i = 0; i < parts.length - 1; i++) { const a = parts[i], b = parts[i + 1], o = inOpen((a + b) / 2), xa = x0 + a * w, ww = (b - a) * w, cut = o === pos;
        if (!(n >= 7 && cut)) rect(g, xa, yF, ww, fh, P.e, 0.55); else if (n === 7) rect(g, xa, yF, ww, fh, P.e, 0.55 * (1 - ease((t % 1.9) / 1.4)));
        if (n >= 2 && n <= 7) { const gone = n >= 6 && cut; if (!gone) { rect(g, xa, yR, ww, rh, P.ac, n === 2 ? 0.35 : 0.55); if (o && (n === 4 || n === 5 || (n >= 6 && !pos))) rect(g, xa, yR, ww, rh, P.p, n === 4 ? 0.25 : 0.45); } } }
      if (n >= 2 && n <= 7) tx(g, L('감광막', 'Resist'), x0 + 8, yR - 6, { c: P.ac, s: 11.5, w: 800 }); tx(g, L('가공할 막', 'Film'), x1 - 8, yF + fh - 10, { c: P.ink, s: 11.5, w: 800, a: 'right' });
      if (n === 1) for (let i = 0; i < 26; i++) { const v = (t * 0.7 + hsh(i)) % 1; disc(g, x0 + hsh(i + 3) * w, mix(yF - 4, 16, v), 2.6, P.ok, 1 - v); }
      if (n === 2) { const v = (t % 1.9) / 1.9; disc(g, W / 2, mix(14, yR - 5, ease(v * 2)), 6, P.ac, 0.9); }
      if (n === 3 || n === 5) { for (let i = 0; i < 9; i++) { const x = x0 + (i + 0.5) * w / 9, v = (t * 0.9 + i * 0.11) % 1; ln(g, [[x, yR - 6 - v * 26], [x + 4, yR - 12 - v * 26], [x, yR - 18 - v * 26]], P.p, 1.6); } }
      if (n === 4) { rect(g, x0, 34, w, 10, P.ink, 0.75); open.forEach(([a, b]) => g.clearRect(x0 + a * w, 33, (b - a) * w, 12)); tx(g, L('마스크', 'Mask'), x0 + 4, 27, { c: P.ink, s: 11.5, w: 800 });
        open.forEach(([a, b]) => { for (let i = 0; i < 5; i++) { const x = x0 + mix(a, b, (i + 0.5) / 5) * w; ln(g, [[x, 14], [x, yR - 4]], P.p, 1.4, [5, 5]); disc(g, x, mix(14, yR - 4, (t * 1.3 + i * 0.2) % 1), 2.6, P.p); } }); }
      if (n === 6) for (let i = 0; i < 40; i++) { const v = (t * 0.8 + hsh(i)) % 1; disc(g, x0 + hsh(i + 7) * w, mix(16, yR - 3, v), 2.4, P.n, 0.75); }
      if (n === 7 || n === 8) { if (n === 7) for (let i = 0; i < 26; i++) { const v = (t * 1.1 + hsh(i)) % 1, x = x0 + hsh(i + 5) * w; ln(g, [[x, mix(12, yR - 16, v)], [x, mix(12, yR - 16, v) + 10]], P.p, 1.6); } }
    }
  };

  // ========== 흐름 2. 스핀 코팅 두께 ==========
  const RES = { arf: [120, () => L('묽은 감광액', 'Thin resist')], krf: [400, () => L('중간 점도', 'Medium')], thick: [1500, () => L('점도 높음', 'Viscous')] };
  REG['pho-spin'] = {
    title: () => L('빨리 돌릴수록 얇아진다', 'Faster spin, thinner film'), h: (w) => (narrow(w) ? 250 : 270), st: { m: 'krf', v: 3000 },
    ctl: [{ k: 'm', seg: Object.keys(RES).map((k) => [k, RES[k][1]]) }, { k: 'v', n: () => L('회전 속도', 'Spin speed'), min: 1000, max: 6000, step: 100, f: (s) => s.v.toFixed(0) + ' rpm' }],
    auto(s, t) { s.m = pick(['krf', 'arf', 'thick'], t, 7); s.v = 1000 + Math.round(saw(t, 7, 1.5) * 50) * 100; },
    read(s) { const h = RES[s.m][0] * Math.sqrt(3000 / s.v); return [[L('감광막 두께', 'Film thickness'), nm(h)], [L('3000 rpm 대비', 'vs 3000 rpm'), (h / RES[s.m][0]).toFixed(2) + L('배', '×')]]; },
    say: () => L('두께는 회전 속도의 제곱근에 대략 반비례한다. 속도를 네 배로 올려야 절반이 된다. 두께의 큰 범위는 감광액의 점도가 정한다.', 'Thickness goes roughly as one over the square root of spin speed: four times the speed halves it. Viscosity sets the overall range.'),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, cy = 80, R = narrow(W) ? 66 : 74, h = RES[s.m][0] * Math.sqrt(3000 / s.v), a = t * s.v / 900;
      g.save(); g.translate(cx, cy); g.scale(1, 0.52); disc(g, 0, 0, R, P.n, 0.3); disc(g, 0, 0, R * 0.93, P.ac, 0.2 + 0.5 * clamp(h / 1800, 0.05, 1));
      for (let i = 0; i < 4; i++) { g.beginPath(); for (let j = 0; j <= 20; j++) { const q = j / 20, ang = a + i * TAU / 4 - q * 1.4; g[j ? 'lineTo' : 'moveTo'](Math.cos(ang) * q * R * 0.9, Math.sin(ang) * q * R * 0.9); } g.strokeStyle = P.ac; g.globalAlpha = 0.6; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; } g.restore();
      for (let i = 0; i < Math.round(s.v / 400); i++) { const v = (t * 1.2 + hsh(i)) % 1, ang = hsh(i + 2) * TAU + v; const r = R * (1 + v * 0.9); disc(g, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.52, 2.4, P.ac, 1 - v); }
      const x0 = 30, x1 = W - 30, yb = H - 26, k = 70 / 2700, fh = Math.max(2, h * k);
      rect(g, x0, yb - 14, x1 - x0, 14, P.n, 0.3); rect(g, x0, yb - 14 - fh, x1 - x0, fh, P.ac, 0.65);
      tx(g, L('단면', 'Cross-section'), x0, H - 8, { c: P.sub, s: 11 }); tx(g, nm(h), x1, yb - 20 - fh, { c: P.ac, s: 12.5, w: 800, a: 'right' });
    }
  };

  // ========== 흐름 3. 정재파와 PEB ==========
  const wavePr = (s) => { const n = 1.76, lam = 248, per = lam / (2 * n), r = s.b === 'on' ? 0.08 : 0.45, damp = Math.exp(-2 * Math.PI * Math.PI * s.d * s.d / (per * per)); return { per, amp: 2 * r / (1 + r * r) * damp, damp }; };
  REG['pho-wave'] = {
    title: () => L('옆면의 물결무늬가 지워진다', 'Smoothing the rippled sidewall'), h: (w) => (narrow(w) ? 250 : 270), st: { d: 0, b: 'off' },
    ctl: [{ k: 'b', seg: [['off', () => L('반사 방지막 없음', 'No BARC')], ['on', () => L('반사 방지막 있음', 'With BARC')]] }, { k: 'd', n: () => L('PEB 중 산의 확산 거리', 'Acid diffusion in PEB'), min: 0, max: 35, step: 1, f: (s) => s.d.toFixed(0) + ' nm' }],
    auto(s, t) { s.b = pick(['off', 'on'], t, 9); s.d = Math.round(saw(t, 9, 3) * 30); },
    read(s) { const w = wavePr(s); return [[L('줄무늬 간격 λ/2n', 'Fringe period λ/2n'), nm(w.per)], [L('남은 빛 세기 요동', 'Intensity ripple left'), '±' + (w.amp * 100).toFixed(0) + '%']]; },
    say: (s) => (s.d > 18 ? L('확산 거리가 줄무늬 간격에 견줄 만해지면 물결이 거의 사라진다. 대신 옆으로도 번져 선폭이 흐려진다.', 'Once diffusion is comparable to the fringe period the ripple nearly vanishes, at the cost of sideways blur.') : s.b === 'on' ? L('아래층의 반사를 줄이면 줄무늬 자체가 약해진다.', 'Cutting reflection from below weakens the fringes themselves.') : L('들어온 빛과 바닥에서 반사한 빛이 겹쳐 깊이 방향으로 밝고 어두운 층이 생긴다.', 'Incoming and reflected light overlap, making bright and dark layers through the depth.')),
    draw(g, W, H, s, t, P) {
      const { per, amp } = wavePr(s), d = 400, yt = 26, yb = H - 44, hh = yb - yt, mid = W / 2, half = narrow(W) ? 46 : 64, A = narrow(W) ? 22 : 30;
      const I = (z) => 1 - amp * Math.cos(TAU * (d - z) / per);
      [[14, mid - half - A], [mid + half + A, W - 14]].forEach(([a, b]) => { for (let i = 0; i < 80; i++) { const z = i / 80 * d; rect(g, a, yt + i / 80 * hh, b - a, hh / 80 + 0.6, P.p, clamp((I(z) - 0.2) * 0.3, 0.02, 0.55)); } });
      const edgeX = (sg) => { const p = []; for (let i = 0; i <= 160; i++) { const z = i / 160 * d; p.push([mid + sg * (half + A * (1 - I(z))), yt + i / 160 * hh]); } return p; };
      const l = edgeX(-1), r = edgeX(1); area(g, l.concat(r.slice().reverse()), P.ac, 0.55); ln(g, l, P.ac, 2.2); ln(g, r, P.ac, 2.2);
      rect(g, 14, yb, W - 28, 16, s.b === 'on' ? P.ok : P.n, s.b === 'on' ? 0.8 : 0.5); rect(g, 14, yb + 16, W - 28, 16, P.n, 0.25);
      tx(g, L('남는 선', 'Line that stays'), mid, yt + hh / 2, { c: P.ink, s: 12, w: 800, a: 'center' }); tx(g, L('빛이 닿은 곳', 'Exposed'), 18, yt - 8, { c: P.p, s: 11.5, w: 800 });
      tx(g, s.b === 'on' ? L('반사 방지막', 'BARC') : L('기판', 'Substrate'), W - 18, yb + 12, { c: P.ink, s: 11, w: 800, a: 'right' }); tx(g, L('감광막 400 nm · KrF', '400 nm resist · KrF'), W / 2, H - 2, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 멀티 1. LELE와 오버레이 ==========
  const lele = (s) => { const p = 40, w = 20, a = p - w - s.o, b = p - w + s.o; return { a, b, min: Math.min(a, b) }; };
  REG['mp-lele'] = {
    title: () => L('두 번째 노광이 어긋나면', 'When the second exposure slips'), h: (w) => (narrow(w) ? 240 : 260), st: { o: 0, u: 1 },
    ctl: [{ k: 'u', n: () => L('진행', 'Progress'), min: 0, max: 1, step: 0.01, f: (s) => (s.u < 0.5 ? L('1차 노광·식각', 'Litho-etch 1') : L('2차 노광·식각', 'Litho-etch 2')) }, { k: 'o', n: () => L('2차 노광의 어긋남', 'Overlay error of exposure 2'), min: -12, max: 12, step: 0.5, f: (s) => (s.o > 0 ? '+' : '') + s.o.toFixed(1) + ' nm' }],
    auto(s, t) { const q = t % 14; s.u = clamp(q / 4, 0, 1); s.o = q < 5 ? 0 : Math.round(Math.sin((q - 5) / 9 * TAU) * 18) / 2; },
    read(s) { const r = lele(s); return [[L('B 왼쪽 간격', 'Space left of B'), nm(r.b)], [L('B 오른쪽 간격', 'Space right of B'), nm(r.a)], [L('목표 간격', 'Target'), '20 nm']]; },
    say: (s) => (s.u < 0.5 ? L('첫 마스크는 한 칸씩 건너뛴 선만 찍는다. 피치가 80 nm라 여유가 있다.', 'Mask 1 prints every other line, at a relaxed 80 nm pitch.') : Math.abs(s.o) > 6 ? L('한쪽 간격이 크게 좁아졌다. 단락 위험과 용량 변화가 커진다.', 'One space is badly squeezed: short risk and capacitance shift rise.') : L('두 번째 마스크의 선이 사이에 들어가 피치가 40 nm가 된다.', 'Mask 2 lines drop in between, giving a 40 nm pitch.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, sc = (x1 - x0) / 240, y0 = 34, h = H - 96, show = clamp((s.u - 0.5) * 2.2, 0, 1);
      rect(g, x0, y0, x1 - x0, h, P.n, 0.1);
      for (let i = 0; i < 3; i++) { const x = x0 + (10 + i * 80) * sc; rect(g, x, y0, 20 * sc, h * clamp(s.u * 2.4 - i * 0.1, 0, 1), P.ac, 0.85); tx(g, 'A', x + 10 * sc, y0 - 6, { c: P.ac, s: 12, w: 800, a: 'center' });
        const xb = x0 + (50 + i * 80 + s.o) * sc; if (show > 0) { rect(g, xb, y0, 20 * sc, h * show, P.ok, 0.85); tx(g, 'B', xb + 10 * sc, y0 + h + 14, { c: P.ok, s: 12, w: 800, a: 'center' }); } }
      if (show >= 1) { const r = lele(s), yy = y0 + h + 30, dim = (a, b, v) => { ln(g, [[x0 + a * sc, yy], [x0 + b * sc, yy]], v < 14 ? P.p : P.sub, 2); ln(g, [[x0 + a * sc, yy - 5], [x0 + a * sc, yy + 5]], v < 14 ? P.p : P.sub, 2); ln(g, [[x0 + b * sc, yy - 5], [x0 + b * sc, yy + 5]], v < 14 ? P.p : P.sub, 2); tx(g, nm(v), x0 + (a + b) / 2 * sc, yy + 18, { c: v < 14 ? P.p : P.ink, s: 11.5, w: 800, a: 'center' }); }; dim(30, 50 + s.o, r.b); dim(70 + s.o, 90, r.a); }
    }
  };

  // ========== 멀티 2. SADP와 피치 워크 ==========
  const SAD = [() => L('맨드릴 패턴', 'Mandrel'), () => L('막 증착', 'Deposit'), () => L('에치백', 'Etch back'), () => L('맨드릴 제거', 'Pull mandrel'), () => L('아래 막 식각', 'Transfer')];
  REG['mp-sadp'] = {
    title: () => L('막 두께가 선폭이 된다', 'Film thickness becomes line width'), h: (w) => (narrow(w) ? 230 : 250), st: { n: 5, m: 20, w: 20 },
    ctl: [{ k: 'n', n: () => L('단계', 'Step'), min: 1, max: 5, step: 1, f: (s) => SAD[s.n - 1]() }, { k: 'm', n: () => L('맨드릴 선폭 (목표 20 nm)', 'Mandrel width (target 20 nm)'), min: 12, max: 28, step: 1, f: (s) => s.m.toFixed(0) + ' nm' }, { k: 'w', n: () => L('스페이서 두께 (목표 20 nm)', 'Spacer thickness (target 20 nm)'), min: 14, max: 24, step: 1, f: (s) => s.w.toFixed(0) + ' nm' }],
    auto(s, t) { const q = t % 16; s.n = Math.min(5, 1 + Math.floor(q / 1.6)); s.m = q < 9 ? 20 : Math.round(20 + 6 * Math.sin((q - 9) / 7 * TAU)); s.w = 20; },
    read(s) { const s2 = 80 - s.m - 2 * s.w; return [[L('선폭', 'Line width'), nm(s.w)], [L('맨드릴 자리 간격', 'Space at mandrel'), nm(s.m)], [L('이웃 사이 간격', 'Space between'), s2 > 0 ? nm(s2) : L('붙음', 'merged')], [L('피치 워크', 'Pitch walk'), nm(Math.abs(s.m - s2))]]; },
    say: (s) => (s.n < 5 ? L('거친 피치 80 nm의 맨드릴 옆벽에 막을 남기면 선이 두 배가 된다.', 'Keeping film on the sidewalls of 80 nm-pitch mandrels doubles the line count.') : Math.abs(s.m - (80 - s.m - 2 * s.w)) > 1 ? L('두 간격이 번갈아 달라진다. 이것이 피치 워크이다.', 'The two spaces alternate in size: that is pitch walk.') : L('맨드릴 하나에 선 두 개, 피치는 40 nm가 된다.', 'Two lines per mandrel: the pitch is now 40 nm.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, sc = (x1 - x0) / 240, yb = H - 44, fh = 34, mh = 66, n = s.n;
      rect(g, x0, yb + fh, x1 - x0, 18, P.n, 0.3);
      const X = (v) => x0 + v * sc, clipW = (a, b) => [clamp(a, 0, 240), clamp(b, 0, 240)], seg = (a, b, y, h, c, al) => { const [p, q] = clipW(a, b); rect(g, X(p), y, (q - p) * sc, h, c, al); };
      if (n < 5) seg(0, 240, yb, fh, P.e, 0.5); else for (let i = 0; i < 3; i++) { const c = 40 + i * 80; [-1, 1].forEach((d) => { const a = d < 0 ? c - s.m / 2 - s.w : c + s.m / 2; seg(a, a + s.w, yb, fh, P.e, 0.75); }); }
      for (let i = 0; i < 3; i++) { const c = 40 + i * 80, a = c - s.m / 2, b = c + s.m / 2;
        if (n <= 3) seg(a, b, yb - mh, mh, P.n, 0.65);
        if (n === 2) { seg(a - s.w, a, yb - mh - s.w * sc, mh + s.w * sc, P.ok, 0.7); seg(b, b + s.w, yb - mh - s.w * sc, mh + s.w * sc, P.ok, 0.7); seg(a, b, yb - mh - s.w * sc, s.w * sc, P.ok, 0.7); seg(b + s.w, b + 80 - s.m - s.w, yb - s.w * sc, s.w * sc, P.ok, 0.7); if (!i) seg(0, a - s.w, yb - s.w * sc, s.w * sc, P.ok, 0.7); }
        if (n >= 3) { seg(a - s.w, a, yb - mh, mh, P.ok, n === 5 ? 0.35 : 0.85); seg(b, b + s.w, yb - mh, mh, P.ok, n === 5 ? 0.35 : 0.85); } }
      tx(g, n <= 3 ? L('회색: 맨드릴 · 초록: 스페이서', 'Grey: mandrel · green: spacer') : L('초록: 스페이서 · 주황: 아래 막', 'Green: spacer · orange: film'), W / 2, 18, { c: P.sub, s: 11, a: 'center' });
      tx(g, SAD[n - 1](), W / 2, 36, { c: P.ink, s: 12.5, w: 800, a: 'center' });
    }
  };

  // ========== 멀티 3. 피치별 선택지 ==========
  const WAYS = [[76, 'ArF', 'ArF single', 1], [40, 'ArF LELE', 'ArF LELE', 2], [40, 'ArF SADP', 'ArF SADP', 2], [28, 'EUV', 'EUV single', 1], [20, 'ArF SAQP', 'ArF SAQP', 2], [16, 'High-NA', 'High-NA EUV', 1], [14, 'EUV SADP', 'EUV SADP', 2]];
  REG['mp-pitch'] = {
    title: () => L('목표 피치에 닿는 방법', 'Which methods reach the pitch'), h: () => 252, st: { p: 40 },
    ctl: [{ k: 'p', n: () => L('목표 피치', 'Target pitch'), min: 14, max: 100, step: 1, f: (s) => s.p.toFixed(0) + ' nm' }],
    auto(s, t) { s.p = Math.round(mix(96, 16, ease(saw(t, 12, 2)))); },
    read(s) { const ok = WAYS.filter((w) => w[0] <= s.p); return [[L('가능한 방식', 'Methods that reach'), String(ok.length)], [L('노광 1회로 되는 것', 'Single exposure'), ok.filter((w) => w[3] === 1).map((w) => w[1]).join('·') || L('없음', 'none')]]; },
    say: (s) => (s.p >= 76 ? L('ArF 액침 한 번으로 충분한 영역이다.', 'A single ArF immersion exposure is enough here.') : s.p >= 40 ? L('ArF는 나눠 찍어야 하고, EUV는 한 번에 찍는다.', 'ArF needs splitting; EUV does it in one shot.') : L('노광 한 번의 선택지가 줄고 여러 번 나누는 방식이 필요해진다.', 'Single-exposure choices run out and multiple patterning is needed.')),
    draw(g, W, H, s, t, P) {
      const x0 = 78, x1 = W - 14, sc = (x1 - x0) / 100;
      WAYS.forEach(([min, ko, en, k], i) => { const y = 26 + i * 30, ok = min <= s.p; box(g, x0 + min * sc, y, (100 - min) * sc, 18, ok ? (k === 1 ? P.ac : P.ok) : P.n, ok ? 0.8 : 0.22, 4); tx(g, L(ko === 'ArF' ? 'ArF 액침' : ko, en.replace(' single', '')), x0 - 6, y + 13, { c: ok ? P.ink : P.sub, s: 10.5, w: ok ? 800 : 500, a: 'right' }); tx(g, '≥ ' + min, x0 + min * sc + 5, y + 13, { c: P.ink, s: 10.5, w: 700 }); });
      const x = x0 + s.p * sc; ln(g, [[x, 18], [x, H - 16]], P.p, 2, [5, 4]); tx(g, nm(s.p), clamp(x, x0 + 20, x1 - 20), 13, { c: P.p, s: 11.5, w: 800, a: 'center' }); tx(g, L('대략의 값 · 보라: 노광 1회, 초록: 분할', 'Approximate · purple: one exposure, green: split'), W / 2, H - 3, { c: P.sub, s: 10, a: 'center' });
    }
  };

  // ========== OPC 1. 설계와 인쇄된 모양 ==========
  const NX = 84, NY = 66, SIG = 4.4;
  function opcCalc(w, fix) {
    const mk = () => new Float32Array(NX * NY), design = mk(), mask = mk(), fill = (a, x0, y0, x1, y1, v) => { for (let y = Math.max(0, y0); y < Math.min(NY, y1); y++) for (let x = Math.max(0, x0); x < Math.min(NX, x1); x++) a[y * NX + x] = v; };
    const W = Math.round(w / 4), xa = 22, ye = 10, yc = 50, xe = 70;   // ㄴ자: 세로 팔 끝 ye, 가로 팔 끝 xe
    [design, mask].forEach((a) => { fill(a, xa, ye, xa + W, yc + W, 1); fill(a, xa, yc, xe, yc + W, 1); });
    if (fix) { const e = Math.max(2, Math.round(W * 0.22)); fill(mask, xa - e, ye - e, xa + W + e, ye + e + 1, 1); fill(mask, xe - e - 1, yc - e, xe + e, yc + W + e, 1); fill(mask, xa - e, yc + W - e, xa + e, yc + W + e, 1); fill(mask, xa + W, yc - e, xa + W + e, yc, 0); }
    const R = Math.ceil(SIG * 3), K = []; let sum = 0; for (let i = -R; i <= R; i++) { const v = Math.exp(-i * i / (2 * SIG * SIG)); K.push(v); sum += v; }
    const tmp = mk(), out = mk();
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { let v = 0; for (let i = -R; i <= R; i++) { const q = x + i; if (q >= 0 && q < NX) v += mask[y * NX + q] * K[i + R]; } tmp[y * NX + x] = v / sum; }
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { let v = 0; for (let i = -R; i <= R; i++) { const q = y + i; if (q >= 0 && q < NY) v += tmp[q * NX + x] * K[i + R]; } out[y * NX + x] = v / sum; }
    const on = mk(); let bad = 0, area0 = 0; for (let i = 0; i < NX * NY; i++) { on[i] = out[i] * out[i] > 0.24 ? 1 : 0; if (on[i] !== design[i]) bad++; area0 += design[i]; }
    let top = yc; const cx = xa + (W >> 1); for (let y = 0; y < yc; y++) if (on[y * NX + cx]) { top = y; break; }
    return { design, mask, on, err: bad / area0, short: (top - ye) * 4 };
  }
  REG['opc-image'] = {
    title: () => L('그린 대로 찍히지 않는다', 'What you draw is not what prints'), h: (w) => (narrow(w) ? 270 : 320), st: { w: 44, o: 'off' },
    ctl: [{ k: 'o', seg: [['off', () => L('설계 그대로', 'Mask = design')], ['on', () => L('OPC 적용', 'With OPC')]] }, { k: 'w', n: () => L('선폭', 'Line width'), min: 32, max: 80, step: 4, f: (s) => s.w.toFixed(0) + ' nm' }],
    auto(s, t) { s.o = pick(['off', 'on'], t, 4); s.w = pick([44, 44, 60, 60, 36, 36], t, 4); },
    read(s) { const r = opcCalc(s.w, s.o === 'on'); return [[L('선 끝 단축', 'Line-end pullback'), nm(Math.max(0, r.short))], [L('설계와 다른 면적', 'Area mismatch'), (r.err * 100).toFixed(0) + '%']]; },
    say: (s) => (s.o === 'on' ? L('끝에는 덧붙이고 안쪽 모서리는 파내면 인쇄 모양이 설계에 가까워진다. 마스크는 설계와 덜 닮는다.', 'Adding to ends and notching the inner corner brings the print closer to the design, while the mask looks less like it.') : L('빛이 번져 모서리는 둥글어지고 선 끝은 짧아진다. 선이 가늘수록 심하다.', 'Blur rounds corners and pulls line ends back, worse for thinner lines.')),
    draw(g, W, H, s, t, P, dt, M) {
      const r = memo(M, s.w + s.o, () => opcCalc(s.w, s.o === 'on')), c = Math.min((W - 24) / NX, (H - 40) / NY), ox = (W - c * NX) / 2, oy = 8;
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x; if (r.on[i]) rect(g, ox + x * c, oy + y * c, c + 0.5, c + 0.5, P.ac, 0.55); }
      const edges = (a, col, lw, dash) => { g.beginPath(); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const v = a[y * NX + x], rx = x + 1 < NX ? a[y * NX + x + 1] : 0, dn = y + 1 < NY ? a[(y + 1) * NX + x] : 0; if (v !== rx) { g.moveTo(ox + (x + 1) * c, oy + y * c); g.lineTo(ox + (x + 1) * c, oy + (y + 1) * c); } if (v !== dn) { g.moveTo(ox + x * c, oy + (y + 1) * c); g.lineTo(ox + (x + 1) * c, oy + (y + 1) * c); } } g.setLineDash(dash || []); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); g.setLineDash([]); };
      edges(r.design, P.ink, 1.6); if (s.o === 'on') edges(r.mask, P.p, 1.4, [4, 3]);
      tx(g, L('검은 선: 설계 · 칠: 인쇄', 'Line: design · fill: print') + (s.o === 'on' ? L(' · 점선: 마스크', ' · dashed: mask') : ''), W / 2, H - 8, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== OPC 2. 조명 모양과 회절광 ==========
  const SRC = (m) => { const a = []; for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) { const x = i / 10, y = j / 10, r = Math.hypot(x, y); if (m === 'conv' ? r <= 0.5 : m === 'ann' ? r >= 0.6 && r <= 0.9 : Math.hypot(Math.abs(x) - 0.7, y) <= 0.2) a.push([x, y]); } return a; };
  const SRCP = { conv: SRC('conv'), ann: SRC('ann'), dip: SRC('dip') };
  function grat(p, m) {
    const f = 193 / 1.35 / p, A = [1 / Math.PI, 0.5, 1 / Math.PI], N = 48, I = new Array(N + 1).fill(0), S = SRCP[m]; let both = 0;
    S.forEach(([x, y]) => { const pass = [-1, 0, 1].map((k) => Math.hypot(x + k * f, y) <= 1); if (pass[1] && (pass[0] || pass[2])) both++; for (let i = 0; i <= N; i++) { let re = 0, im = 0; for (let k = -1; k <= 1; k++) if (pass[k + 1]) { const ph = TAU * k * i / N * 2; re += A[k + 1] * Math.cos(ph); im += A[k + 1] * Math.sin(ph); } I[i] += re * re + im * im; } });
    const J = I.map((v) => v / S.length), mx = Math.max(...J), mn = Math.min(...J); return { f, I: J, c: (mx - mn) / (mx + mn + 1e-9), both: both / S.length };
  }
  REG['opc-pupil'] = {
    title: () => L('렌즈에 들어오는 회절광', 'Which orders enter the lens'), h: (w) => (narrow(w) ? 290 : 300), st: { p: 120, m: 'conv' },
    ctl: [{ k: 'm', seg: [['conv', () => L('일반 조명', 'Conventional')], ['ann', () => L('환형', 'Annular')], ['dip', () => L('이중극', 'Dipole')]] }, { k: 'p', n: () => L('선 간격 (피치)', 'Line pitch'), min: 74, max: 300, step: 2, f: (s) => s.p.toFixed(0) + ' nm' }],
    auto(s, t) { s.m = pick(['conv', 'ann', 'dip'], t, 7); s.p = Math.round(mix(280, 76, ease(saw(t, 7, 1.5))) / 2) * 2; },
    read(s) { const r = grat(s.p, s.m); return [[L('0차와 1차가 함께 드는 광원', 'Source giving 0th + 1st'), (r.both * 100).toFixed(0) + '%'], [L('상의 대비', 'Image contrast'), (r.c * 100).toFixed(0) + '%']]; },
    say: (s) => { const r = grat(s.p, s.m); return r.c < 0.02 ? L('회절광이 하나만 들어와 줄무늬가 맺히지 않는다.', 'Only one order gets in, so no fringes form.') : s.m === 'conv' ? L('정면 조명은 피치가 좁아지면 1차광이 렌즈 밖으로 나가 대비를 잃는다.', 'With on-axis light the first orders leave the lens at small pitch and contrast is lost.') : L('비스듬한 조명은 회절 무늬를 밀어 0차와 1차를 함께 담는다.', 'Tilted light shifts the pattern so 0th and 1st order both fit.'); },
    draw(g, W, H, s, t, P) {
      const r = grat(s.p, s.m), cx = W / 2, cy = 88, R = Math.min(64, (W - 30) / 6), S = SRCP[s.m];
      disc(g, cx, cy, R, P.n, 0.14); ring(g, cx, cy, R, P.n, 2);
      [-1, 0, 1].forEach((k) => { const col = k ? P.ok : P.p; S.forEach(([x, y]) => { const u = x + k * r.f, X = cx + u * R, Y = cy + y * R; if (X < 4 || X > W - 4) return; const inside = Math.hypot(u, y) <= 1; disc(g, X, Y, R / 22, inside ? col : P.sub, inside ? 0.8 : 0.22); }); tx(g, (k > 0 ? '+1' : String(k)) + L('차', ''), clamp(cx + k * r.f * R, 20, W - 20), cy + R + 18, { c: col, s: 11.5, w: 800, a: 'center' }); });
      tx(g, L('동공', 'Pupil'), cx, cy - R - 6, { c: P.sub, s: 11, a: 'center' });
      const y0 = 192, y1 = H - 18; ln(g, [[20, y1], [W - 20, y1]], P.line, 1.2); curve(g, 20, W - 20, y0, y1, (u) => r.I[Math.round(u * 48)] / 1.4, P.ac, 2.6, null, 48);
      tx(g, L('웨이퍼에 맺힌 빛의 세기', 'Intensity on the wafer'), 22, y0 - 4, { c: P.sub, s: 11 });
    }
  };

  // ========== OPC 3. 위상 반전 마스크 ==========
  function psm(p, m) {
    const N = 128, T = 2 * p, t = [], lam = 193 / 1.35;
    for (let i = 0; i < N; i++) { const x = i / N * T, cell = Math.floor(x / p), open = (x % p) > p * 0.28 && (x % p) < p * 0.72; t.push(open ? (m === 'alt' && cell === 1 ? -1 : 1) : m === 'att' ? -Math.sqrt(0.06) : 0); }
    const C = []; for (let k = -6; k <= 6; k++) { let re = 0, im = 0; for (let i = 0; i < N; i++) { const a = -TAU * k * i / N; re += t[i] * Math.cos(a); im += t[i] * Math.sin(a); } C.push([k, re / N, im / N]); }
    const I = new Array(N).fill(0), E = new Array(N).fill(0), S = [-0.3, -0.15, 0, 0.15, 0.3];
    S.forEach((s) => { const pass = C.filter(([k]) => Math.abs(k * lam / T + s) <= 1.0001); for (let i = 0; i < N; i++) { let re = 0, im = 0; pass.forEach(([k, a, b]) => { const ph = TAU * k * i / N; re += a * Math.cos(ph) - b * Math.sin(ph); im += a * Math.sin(ph) + b * Math.cos(ph); }); I[i] += (re * re + im * im) / S.length; if (s === 0) E[i] = re; } });
    const mx = Math.max(...I), mn = Math.min(...I); return { t, I, E, c: (mx - mn) / (mx + mn + 1e-9) };
  }
  REG['opc-psm'] = {
    title: () => L('위상을 뒤집으면 경계가 선명해진다', 'Flipping phase sharpens edges'), h: (w) => (narrow(w) ? 300 : 320), st: { p: 170, m: 'bin' },
    ctl: [{ k: 'm', seg: [['bin', () => L('이진 마스크', 'Binary')], ['att', () => L('감쇠형', 'Attenuated')], ['alt', () => L('교번', 'Alternating')]] }, { k: 'p', n: () => L('선 간격 (피치)', 'Line pitch'), min: 90, max: 260, step: 2, f: (s) => s.p.toFixed(0) + ' nm' }],
    auto(s, t) { s.m = pick(['bin', 'att', 'alt'], t, 5); s.p = Math.floor(t / 15) % 2 ? 200 : 170; },
    read(s) { return [[L('상의 대비', 'Image contrast'), (psm(s.p, s.m).c * 100).toFixed(0) + '%']]; },
    say: (s) => (s.m !== 'alt' && s.p < 144 ? L('이 간격에서는 정면에서 온 빛의 1차 회절광이 렌즈에 들어오지 못해 전기장이 평평하다. 비스듬히 온 빛만 무늬를 만든다.', 'At this pitch light from straight on loses its first orders, so its field is flat; only tilted rays make a pattern.') : s.m === 'alt' ? L('이웃한 개구부의 위상이 반대라 경계에서 전기장이 0을 지난다. 어두운 선이 확실해진다.', 'Neighbouring openings have opposite phase, so the field crosses zero between them and the dark line is firm.') : s.m === 'att' ? L('차광부를 지난 약한 반대 위상의 빛이 번진 빛을 상쇄한다.', 'Weak, phase-flipped light through the dark area cancels the spill.') : L('모든 개구부의 위상이 같아 번진 빛이 서로 더해진다.', 'All openings share one phase, so the spill adds up.')),
    draw(g, W, H, s, t, P, dt, M) {
      const r = memo(M, s.p + s.m, () => psm(s.p, s.m)), x0 = 16, x1 = W - 16, N = 128, X = (i) => mix(x0, x1, i / N);
      for (let i = 0; i < N; i++) { const v = r.t[i]; rect(g, X(i), 24, (x1 - x0) / N + 0.6, 16, v > 0 ? P.p : v < -0.5 ? P.ok : v < 0 ? P.n : P.ink, v > 0.5 || v < -0.5 ? 0.35 : v < 0 ? 0.6 : 0.85); }
      tx(g, L('마스크', 'Mask'), x0, 18, { c: P.sub, s: 11 });
      const ym = 112, A = 42; ln(g, [[x0, ym], [x1, ym]], P.line, 1.2, [4, 4]); ln(g, r.E.map((v, i) => [X(i), ym - v * A]), P.ac, 2.4); tx(g, L('전기장: 정면에서 온 빛 (부호 포함)', 'Field from on-axis light (signed)'), x0, 58, { c: P.ac, s: 11, w: 800 });
      const yb = H - 22, hh = 92; ln(g, [[x0, yb], [x1, yb]], P.line, 1.2); const p = r.I.map((v, i) => [X(i), yb - clamp(v, 0, 1.25) / 1.25 * hh]); area(g, [[x0, yb]].concat(p, [[X(N - 1), yb]]), P.p, 0.18); ln(g, p, P.p, 2.4); tx(g, L('빛의 세기 = 전기장²', 'Intensity = field²'), x0, yb - hh - 4, { c: P.p, s: 11, w: 800 });
    }
  };

  // ========== 레지스트 1. 톤과 노광량 ==========
  const toneT = (x, dose, m) => { const er = (u) => 0.5 * (1 + Math.tanh(u * 1.25)), I = er((x - 0.32) / 0.05) * er((0.68 - x) / 0.05) * dose, q = I <= 0 ? 0 : Math.pow(I / 0.5, 7), diss = q / (1 + q); return m === 'pos' ? 1 - diss : diss; };
  REG['pr-tone'] = {
    title: () => L('녹는 쪽이 바뀌면 무늬가 뒤집힌다', 'Flip which part dissolves'), h: (w) => (narrow(w) ? 260 : 280), st: { d: 1, m: 'pos' },
    ctl: [{ k: 'm', seg: [['pos', () => L('포지티브', 'Positive')], ['neg', () => L('네거티브', 'Negative')], ['ntd', () => L('네거티브 톤 현상', 'Negative-tone develop')]] }, { k: 'd', n: () => L('노광량 (상대값)', 'Dose (relative)'), min: 0, max: 2, step: 0.05, f: (s) => s.d.toFixed(2) }],
    auto(s, t) { s.m = pick(['pos', 'neg', 'ntd'], t, 7); s.d = Math.round(saw(t, 7, 2.5) * 24) / 20; },
    read(s) { let n = 0; for (let i = 0; i < 200; i++) if (toneT(i / 200, s.d, s.m === 'pos' ? 'pos' : 'neg') < 0.5) n++; return [[s.m === 'pos' ? L('열린 홈의 폭', 'Opening width') : L('남은 막의 폭', 'Remaining width'), ((s.m === 'pos' ? n : 200 - n) / 2).toFixed(0) + L('% (화면 폭 대비)', '% of view')]]; },
    say: (s) => (s.d < 0.5 ? L('노광량이 문턱에 못 미치면 녹는 성질이 거의 바뀌지 않는다.', 'Below the threshold dose, solubility hardly changes.') : s.m === 'pos' ? L('빛을 받은 가운데가 녹아 홈이 된다. 노광량이 늘면 홈이 넓어진다.', 'The exposed middle dissolves into a trench that widens with dose.') : s.m === 'neg' ? L('빛을 받은 가운데가 엮여 남고 나머지가 녹는다.', 'The exposed middle cross-links and stays; the rest dissolves.') : L('포지티브 감광막을 유기 용매로 현상해, 빛을 받은 부분을 남긴다.', 'A positive resist developed in organic solvent keeps the exposed part.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, w = x1 - x0, yb = H - 34, rh = 90, m = s.m === 'pos' ? 'pos' : 'neg';
      rect(g, x0 + 0, 40, w * 0.32, 10, P.ink, 0.8); rect(g, x0 + w * 0.68, 40, w * 0.32, 10, P.ink, 0.8); tx(g, L('마스크', 'Mask'), x0 + 2, 34, { c: P.ink, s: 11.5, w: 800 });
      for (let i = 0; i < 18; i++) { const x = x0 + w * mix(0.34, 0.66, hsh(i)), v = (t * 0.9 + hsh(i + 4)) % 1; if (i < s.d * 9) disc(g, x, mix(52, yb - rh - 4, v), 2.6, P.p); }
      const pts = [[x0, yb]]; for (let i = 0; i <= 120; i++) { const u = i / 120; pts.push([x0 + u * w, yb - rh * toneT(u, s.d, m)]); } pts.push([x1, yb]); area(g, pts, P.ac, 0.6); ln(g, pts, P.ac, 2);
      ln(g, [[x0, yb - rh], [x1, yb - rh]], P.sub, 1, [4, 4]); tx(g, L('현상 전 두께', 'Before develop'), x1 - 4, yb - rh - 6, { c: P.sub, s: 10.5, a: 'right' });
      rect(g, x0, yb, w, 18, P.n, 0.35); tx(g, L('현상 후 남은 감광막', 'Resist after develop'), W / 2, H - 4, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 레지스트 2. 화학 증폭 ==========
  const GX = 40, GY = 16;
  function car(q, u) {
    const prot = new Uint8Array(GX * GY).fill(1), acids = []; for (let i = 0; i < 26; i++) acids.push({ x: hsh(i) * GX * 0.45, y: hsh(i + 40) * GY, live: true });
    const quench = []; if (q) for (let i = 0; i < 14; i++) quench.push({ x: mix(GX * 0.34, GX * 0.8, hsh(i + 90)), y: hsh(i + 130) * GY, live: true });
    const steps = Math.round(u * 90); let n = 0;
    for (let k = 0; k < steps; k++) acids.forEach((a, i) => { if (!a.live) return; a.x = clamp(a.x + gauss(i * 97 + k) * 0.55, 0, GX - 0.01); a.y = clamp(a.y + gauss(i * 131 + k + 3) * 0.55, 0, GY - 0.01); const c = Math.floor(a.y) * GX + Math.floor(a.x); if (prot[c]) { prot[c] = 0; n++; } quench.forEach((z) => { if (z.live && a.live && Math.hypot(a.x - z.x, a.y - z.y) < 1.5) { z.live = false; a.live = false; } }); });
    let front = 0; for (let x = GX - 1; x >= 0; x--) { let c = 0; for (let y = 0; y < GY; y++) if (!prot[y * GX + x]) c++; if (c >= GY * 0.35) { front = x + 1; break; } }
    return { prot, acids, quench, n, front };
  }
  REG['pr-acid'] = {
    title: () => L('산 하나가 여러 자리를 바꾼다', 'One acid changes many sites'), h: (w) => (narrow(w) ? 210 : 260), st: { u: 0.5, q: 'off' },
    ctl: [{ k: 'q', seg: [['off', () => L('퀜처 없음', 'No quencher')], ['on', () => L('퀜처 첨가', 'With quencher')]] }, { k: 'u', n: () => L('PEB 시간', 'PEB time'), min: 0, max: 1, step: 0.02, f: (s) => Math.round(s.u * 100) + '%' }],
    auto(s, t) { s.q = pick(['off', 'on'], t, 9); s.u = Math.round(saw(t, 9, 2.5) * 50) / 50; },
    read(s) { const r = car(s.q === 'on', s.u), live = r.acids.filter((a) => a.live).length; return [[L('남은 산', 'Acids left'), String(live)], [L('풀린 보호기', 'Sites deprotected'), String(r.n)], [L('산 1개당', 'Per acid'), (r.n / 26).toFixed(1)]]; },
    say: (s) => (s.u < 0.04 ? L('노광 직후에는 빛을 받은 왼쪽에 산만 생겼다.', 'Right after exposure there are only acids, on the exposed left.') : s.q === 'on' ? L('퀜처가 경계를 넘는 산을 붙잡아 번짐을 줄인다.', 'Quencher catches acids that stray past the edge.') : L('산은 소모되지 않고 옮겨 다니며 보호기를 뗀다. 경계 너머로도 번진다.', 'Acid is not used up; it moves on deprotecting, even past the edge.')),
    draw(g, W, H, s, t, P, dt, M) {
      const r = memo(M, s.u + s.q, () => car(s.q === 'on', s.u)), c = Math.min((W - 20) / GX, (H - 44) / GY), ox = (W - c * GX) / 2, oy = 24;
      for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) rect(g, ox + x * c + 0.7, oy + y * c + 0.7, c - 1.4, c - 1.4, r.prot[y * GX + x] ? P.n : P.ac, r.prot[y * GX + x] ? 0.22 : 0.7);
      r.quench.forEach((z) => { if (z.live) ring(g, ox + z.x * c, oy + z.y * c, c * 0.5, P.ok, 2); });
      r.acids.forEach((a) => { if (a.live) { disc(g, ox + a.x * c, oy + a.y * c, c * 0.42, P.p); } });
      const xe = ox + GX * 0.45 * c; ln(g, [[xe, 12], [xe, oy + GY * c + 6]], P.ink, 1.6, [5, 4]); tx(g, L('빛 받은 쪽', 'Exposed'), xe - 6, 16, { c: P.p, s: 11, w: 800, a: 'right' }); tx(g, L('안 받은 쪽', 'Unexposed'), xe + 6, 16, { c: P.sub, s: 11, w: 800 });
      tx(g, L('빨간 점: 산 · 보라 칸: 녹게 된 자리', 'Red: acid · purple: now soluble') + (s.q === 'on' ? L(' · 초록: 퀜처', ' · green: quencher') : ''), W / 2, H - 6, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 레지스트 3. 광자 샷 노이즈 ==========
  const PX = 32, PY = 32;   // 2 nm 화소, 64 nm × 64 nm
  function shot(lam, dose) {
    const E = 6.626e-34 * 3e8 / (lam * 1e-9), perNm2 = dose * 1e-3 / 1e14 / E, n0 = perNm2 * 4 * 0.2, raw = [];
    for (let y = 0; y < PY; y++) for (let x = 0; x < PX; x++) { const u = (x + 0.5) / PX, I = u > 0.25 && u < 0.75 ? 1 : 0.06, mean = n0 * I; raw.push(Math.max(0, mean + Math.sqrt(mean) * gauss(y * PX + x + 11))); }
    const bl = raw.map((v, i) => { const x = i % PX, y = (i / PX) | 0; let sum = 0, w = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const a = x + dx, b = (y + dy + PY) % PY; if (a < 0 || a >= PX) continue; const k = Math.exp(-(dx * dx + dy * dy) / 4.5); sum += raw[b * PX + a] * k; w += k; } return sum / w; });
    const th = n0 * 0.5, L1 = [], R1 = [];
    const cross = (y, from, dir) => { let x = from; while (x > 0 && x < PX - 1 && bl[y * PX + x] >= th) x += dir; const a = bl[y * PX + x], b = bl[y * PX + x - dir]; return (x - dir * clamp((th - a) / (b - a + 1e-9), 0, 1) + 0.5) * 2; };
    for (let y = 0; y < PY; y++) { L1.push(cross(y, PX >> 1, -1)); R1.push(cross(y, PX >> 1, 1)); }
    const sd = (a) => { const m = a.reduce((p, q) => p + q, 0) / a.length; return Math.sqrt(a.reduce((p, q) => p + (q - m) ** 2, 0) / a.length); };
    return { raw, n0, perNm2, L1, R1, ler: 3 * (sd(L1) + sd(R1)) / 2 };
  }
  REG['pr-shot'] = {
    title: () => L('광자가 적으면 가장자리가 흔들린다', 'Few photons, ragged edges'), h: (w) => (narrow(w) ? 250 : 290), st: { m: 'euv', d: 20 },
    ctl: [{ k: 'm', seg: [['euv', () => 'EUV 13.5 nm'], ['arf', () => 'ArF 193 nm']] }, { k: 'd', n: () => L('노광량', 'Dose'), min: 5, max: 80, step: 1, f: (s) => s.d.toFixed(0) + ' mJ/cm²' }],
    auto(s, t) { s.m = pick(['euv', 'arf'], t, 9); s.d = Math.round(mix(8, 60, ease(saw(t, 9, 2.5)))); },
    read(s) { const r = shot(s.m === 'euv' ? 13.5 : 193, s.d); return [[L('1 nm²에 닿는 광자', 'Photons per nm²'), r.perNm2.toFixed(0)], [L('가장자리 거칠기 3σ (모형)', 'Edge roughness 3σ (model)'), r.ler.toFixed(1) + ' nm']]; },
    say: (s) => (s.m === 'euv' ? L('EUV는 광자 하나의 에너지가 커서 같은 노광량이면 개수가 적다. 노광량을 늘리면 매끈해지지만 처리량이 준다.', 'Each EUV photon carries more energy, so fewer arrive for the same dose. More dose smooths the edge but costs throughput.') : L('같은 노광량에서 ArF는 광자가 약 14배 많아 훨씬 고르다.', 'At the same dose ArF delivers about 14 times more photons and is far smoother.')),
    draw(g, W, H, s, t, P, dt, M) {
      const r = memo(M, s.m + s.d, () => shot(s.m === 'euv' ? 13.5 : 193, s.d)), c = Math.min((H - 30) / PY, (W - 24) / PX), ox = (W - c * PX) / 2, oy = 8;
      rect(g, ox, oy, c * PX, c * PY, P.n, 0.08);
      for (let i = 0; i < PX * PY; i++) rect(g, ox + (i % PX) * c, oy + ((i / PX) | 0) * c, c + 0.4, c + 0.4, P.ac, clamp(r.raw[i] / (r.n0 * 1.7), 0, 0.85));
      [r.L1, r.R1].forEach((e) => ln(g, e.map((x, y) => [ox + x / 2 * c, oy + (y + 0.5) * c]), P.p, 2.4));
      [16, 48].forEach((x) => ln(g, [[ox + x / 2 * c, oy], [ox + x / 2 * c, oy + PY * c]], P.ink, 1, [4, 4]));
      tx(g, L('점선: 의도한 가장자리 · 빨간 선: 결과 (64 nm 창)', 'Dashed: intended · red: result (64 nm view)'), W / 2, H - 6, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 해상도 1. NA와 파장 ==========
  const LAM = { i: 365, krf: 248, arf: 193 };
  REG['res-na'] = {
    title: () => L('각도를 넓히면 잘게, 대신 얕게', 'Wider cone: finer but shallower'), h: (w) => (narrow(w) ? 260 : 290), st: { m: 'arf', a: 0.75, k: 0.35 },
    ctl: [{ k: 'm', seg: [['i', () => 'i-line 365'], ['krf', () => 'KrF 248'], ['arf', () => 'ArF 193']] }, { k: 'a', n: () => L('개구수 NA (공기)', 'Numerical aperture (in air)'), min: 0.4, max: 0.93, step: 0.01, f: (s) => s.a.toFixed(2) }, { k: 'k', n: () => L('공정 계수 k₁', 'Process factor k₁'), min: 0.25, max: 0.8, step: 0.01, f: (s) => s.k.toFixed(2) }],
    auto(s, t) { s.m = pick(['arf', 'krf', 'i'], t, 8); s.a = Math.round(mix(0.45, 0.93, ease(saw(t, 8, 2))) * 100) / 100; s.k = 0.35; },
    read(s) { const l = LAM[s.m]; return [[L('해상도 (반피치)', 'Resolution (half pitch)'), nm(s.k * l / s.a)], [L('초점 심도 (k₂=0.5)', 'Depth of focus (k₂=0.5)'), nm(0.5 * l / (s.a * s.a))]]; },
    say: () => L('해상도는 NA에 반비례하지만 초점 심도는 NA의 제곱에 반비례한다. NA를 두 배로 하면 초점 심도는 4분의 1이 된다.', 'Resolution goes as 1/NA but depth of focus as 1/NA². Doubling NA cuts focus depth to a quarter.'),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, fy = H - 66, th = Math.asin(s.a), l = LAM[s.m], ly = 40, hw = Math.min(W / 2 - 14, (fy - ly) * Math.tan(th)), yl = fy - hw / Math.tan(th), dof = clamp(0.5 * l / (s.a * s.a) * 0.07, 3, 90), spot = clamp(s.k * l / s.a * 0.35, 3, 90);
      const col = s.m === 'i' ? '#7c5cff' : s.m === 'krf' ? P.ac : P.ok;
      area(g, [[cx - hw, yl], [cx + hw, yl], [cx + spot / 2, fy], [cx - spot / 2, fy]], col, 0.2);
      [-1, 1].forEach((d) => { ln(g, [[cx + d * hw, yl], [cx + d * spot / 2, fy]], col, 2); for (let i = 0; i < 3; i++) { const v = (t * 0.6 + i / 3) % 1; disc(g, mix(cx + d * hw, cx + d * spot / 2, v), mix(yl, fy, v), 3, col); } });
      box(g, cx - hw - 8, yl - 14, 2 * hw + 16, 14, P.n, 0.5, 7); tx(g, L('렌즈', 'Lens'), cx, yl - 20, { c: P.sub, s: 11, a: 'center' });
      rect(g, cx - 90, fy - dof / 2, 180, dof, P.p, 0.16); ln(g, [[cx - 90, fy - dof / 2], [cx + 90, fy - dof / 2]], P.p, 1, [4, 3]); ln(g, [[cx - 90, fy + dof / 2], [cx + 90, fy + dof / 2]], P.p, 1, [4, 3]);
      ln(g, [[cx - spot / 2, fy], [cx + spot / 2, fy]], P.ink, 4); tx(g, L('초점 범위', 'Focus range'), cx + 96, fy + 4, { c: P.p, s: 11, w: 800 });
      tx(g, '±' + (th * 180 / Math.PI).toFixed(0) + '°', cx, yl + 24, { c: P.ink, s: 12, w: 800, a: 'center' }); tx(g, L('폭은 상대 비교용', 'Sizes for comparison only'), W / 2, H - 6, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 해상도 2. 액침 ==========
  const NG = 1.56;
  REG['res-imm'] = {
    title: () => L('물을 채우면 빛이 빠져나온다', 'Water lets the steep rays out'), h: (w) => (narrow(w) ? 260 : 280), st: { a: 0.8, m: 'air' },
    ctl: [{ k: 'm', seg: [['air', () => L('공기 (n=1.00)', 'Air (n=1.00)')], ['water', () => L('초순수 (n=1.44)', 'Water (n=1.44)')]] }, { k: 'a', n: () => L('렌즈 가장자리 광선의 NA', 'NA of the edge ray'), min: 0.5, max: 1.35, step: 0.01, f: (s) => s.a.toFixed(2) }],
    auto(s, t) { s.m = pick(['air', 'water'], t, 7); s.a = Math.round(mix(0.6, 1.35, ease(saw(t, 7, 2.5))) * 100) / 100; },
    read(s) { const n = s.m === 'air' ? 1 : 1.44, st = s.a / n; return [[L('렌즈 안 각도', 'Angle in lens'), (Math.asin(s.a / NG) * 180 / Math.PI).toFixed(0) + '°'], [L('틈 속 각도', 'Angle in gap'), st < 1 ? (Math.asin(st) * 180 / Math.PI).toFixed(0) + '°' : L('전반사', 'reflected')]]; },
    say: (s) => (s.m === 'air' && s.a >= 1 ? L('공기로는 sinθ가 1을 넘을 수 없어, 가파른 광선은 렌즈 안으로 되돌아간다. 웨이퍼에 닿지 못한다.', 'In air sinθ cannot exceed 1, so the steep ray reflects back into the lens and never reaches the wafer.') : s.m === 'water' && s.a >= 1 ? L('물속에서는 NA가 1을 넘는 광선도 웨이퍼에 닿는다.', 'Through water even rays with NA above 1 reach the wafer.') : L('경계에서 광선이 꺾인다. NA = n·sinθ는 층이 바뀌어도 같은 값이다.', 'The ray bends at the boundary; NA = n·sinθ stays the same across layers.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, y2 = H - 52, y1 = y2 - 56, gap = y2 - y1, n = s.m === 'air' ? 1 : 1.44, st = s.a / n, tg = Math.asin(s.a / NG), water = s.m === 'water';
      box(g, 14, 20, W - 28, y1 - 20, P.n, 0.25, 8); tx(g, L('렌즈 (n=1.56)', 'Lens (n=1.56)'), 22, 38, { c: P.ink, s: 11.5, w: 800 });
      rect(g, 14, y1, W - 28, gap, water ? P.ac : P.n, water ? 0.2 : 0.04); tx(g, water ? L('물', 'Water') : L('공기', 'Air'), 22, y1 + 18, { c: P.sub, s: 11.5, w: 800 });
      rect(g, 14, y2, W - 28, 20, P.e, 0.55); tx(g, L('감광막·웨이퍼', 'Resist and wafer'), W / 2, y2 + 34, { c: P.sub, s: 11, a: 'center' });
      const maxW = W / 2 - 22, v = (t * 0.8) % 1, dash = (p) => disc(g, p[0], p[1], 3.4, P.p);
      [-1, 1].forEach((d) => {
        if (st >= 1) { const xi = cx + d * 54, h = Math.min(y1 - 24, (maxW - 54) / Math.tan(tg)), a = [xi + d * h * Math.tan(tg), y1 - h]; ln(g, [a, [xi, y1]], P.p, 2.6); ln(g, [[xi, y1], [2 * xi - a[0], a[1]]], P.p, 2, [5, 4]); dash([mix(a[0], xi, v), mix(a[1], y1, v)]); disc(g, xi, y1, 5, P.p); return; }
        const tn = Math.tan(Math.asin(st)), run = gap * tn;
        if (run >= maxW) { const e = [cx + d * maxW, y2 - maxW / tn]; ln(g, [e, [cx, y2]], P.p, 2.6); dash([mix(e[0], cx, v), mix(e[1], y2, v)]); return; }
        const xi = cx + d * run, h = Math.min(y1 - 24, Math.max(0, maxW - run) / Math.tan(tg)), a = [xi + d * h * Math.tan(tg), y1 - h];
        ln(g, [a, [xi, y1], [cx, y2]], P.p, 2.6); dash(v < 0.5 ? [mix(a[0], xi, v * 2), mix(a[1], y1, v * 2)] : [mix(xi, cx, v * 2 - 1), mix(y1, y2, v * 2 - 1)]);
      });
    }
  };

  // ========== 해상도 3. 공정 창 ==========
  const cdF = (F, E, na) => { const z = F / (0.5 * 193 / (na * na)); return 45 * (1 - 0.9 * (E - 1) - (0.16 + 0.55 * (E - 1)) * z * z); };
  const dofOf = (E, na) => { let n = 0; for (let F = -300; F <= 300; F += 2) if (Math.abs(cdF(F, E, na) - 45) <= 4.5) n++; return Math.max(0, n - 1) * 2; };
  REG['res-window'] = {
    title: () => L('초점과 노광량의 허용 범위', 'How far focus and dose may stray'), h: (w) => (narrow(w) ? 260 : 290), st: { F: 0, E: 1, a: 1.1 },
    ctl: [{ k: 'E', n: () => L('노광량 (상대값)', 'Dose (relative)'), min: 0.86, max: 1.14, step: 0.01, f: (s) => s.E.toFixed(2) }, { k: 'F', n: () => L('초점 어긋남', 'Defocus'), min: -150, max: 150, step: 5, f: (s) => (s.F > 0 ? '+' : '') + s.F.toFixed(0) + ' nm' }, { k: 'a', n: () => 'NA', min: 0.9, max: 1.35, step: 0.01, f: (s) => s.a.toFixed(2) }],
    auto(s, t) { s.a = 1.1; s.E = [1, 1.06, 0.94, 1][Math.floor(t / 5) % 4]; s.F = Math.round(Math.sin(t * 1.3) * 24) * 5; },
    read(s) { const c = cdF(s.F, s.E, s.a); return [[L('선폭 (목표 45)', 'CD (target 45)'), c.toFixed(1) + ' nm'], [L('판정', 'Verdict'), Math.abs(c - 45) <= 4.5 ? L('규격 안', 'In spec') : L('규격 밖', 'Out of spec')], [L('이 노광량의 초점 심도', 'DOF at this dose'), dofOf(s.E, s.a) + ' nm']]; },
    say: () => L('곡선은 노광량마다의 선폭이다(보쉬엉 곡선). 분홍 띠(목표 ±10%) 안에 머무는 초점 폭이 초점 심도이다. NA를 올리면 곡선이 가팔라진다.', 'Each curve is CD at one dose (Bossung curve). The focus span inside the band (target ±10%) is the depth of focus. Higher NA steepens the curves.'),
    draw(g, W, H, s, t, P) {
      const x0 = 40, x1 = W - 12, y0 = 20, y1 = H - 34, Y = (c) => mix(y1, y0, clamp((c - 32) / 28, 0, 1)), X = (F) => mix(x0, x1, (F + 150) / 300);
      rect(g, x0, Y(49.5), x1 - x0, Y(40.5) - Y(49.5), P.p, 0.13);
      [35, 45, 55].forEach((c) => { ln(g, [[x0, Y(c)], [x1, Y(c)]], P.line, 0.8, [3, 4]); tx(g, String(c), x0 - 5, Y(c) + 4, { c: P.sub, s: 10.5, a: 'right' }); });
      [-150, 0, 150].forEach((F) => tx(g, String(F), clamp(X(F), x0 + 10, x1 - 12), y1 + 16, { c: P.sub, s: 10.5, a: 'center' }));
      ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1.4);
      [0.92, 1, 1.08, s.E].forEach((E, i) => { const p = []; for (let F = -150; F <= 150; F += 5) { const c = cdF(F, E, s.a); if (c >= 32 && c <= 60) p.push([X(F), Y(c)]); } ln(g, p, i === 3 ? P.ac : P.n, i === 3 ? 2.8 : 1.2); });
      disc(g, X(s.F), Y(cdF(s.F, s.E, s.a)), 6, Math.abs(cdF(s.F, s.E, s.a) - 45) <= 4.5 ? P.ok : P.p);
      tx(g, L('선폭 (nm)', 'CD (nm)'), 4, 12, { c: P.sub, s: 11 }); tx(g, L('초점 (nm) · 모형 곡선', 'Focus (nm) · model curves'), W / 2, H - 3, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 노광 1. 스텝 앤 스캔 ==========
  const wph = (v) => 3600 / (96 * ((33 + 8) / v + 0.05) + 3);
  const SHOTS = []; for (let r = 0; r < 7; r++) { const row = []; for (let c = 0; c < 9; c++) if (Math.hypot((c - 4) * 26, (r - 3) * 33) < 140) row.push([c, r]); SHOTS.push(...(r % 2 ? row.reverse() : row)); }
  REG['exp-scan'] = {
    title: () => L('마스크와 웨이퍼가 마주 달린다', 'Mask and wafer scan in opposite directions'), h: (w) => (narrow(w) ? 310 : 314), st: { v: 700 },
    ctl: [{ k: 'v', n: () => L('웨이퍼 스캔 속도', 'Wafer scan speed'), min: 200, max: 900, step: 25, f: (s) => s.v.toFixed(0) + ' mm/s' }],
    auto(s) { s.v = 700; },
    read(s) { return [[L('마스크 스캔 속도', 'Mask scan speed'), Math.round(s.v * 4).toLocaleString('en-US') + ' mm/s'], [L('시간당 웨이퍼 (96샷 모형)', 'Wafers per hour (96-shot model)'), wph(s.v).toFixed(0)]]; },
    say: () => L('빛은 가는 띠(슬릿)로만 지나간다. 4배 크게 그린 마스크가 4배 빠르게, 웨이퍼와 반대 방향으로 움직이며 한 샷을 훑는다.', 'Light passes only through a narrow slit. The 4× mask moves four times faster, opposite to the wafer, to sweep one shot.'),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, rate = s.v / 500, q = t * rate, i = Math.floor(q) % SHOTS.length, u = q % 1, dir = Math.floor(q) % 2 ? -1 : 1;
      const mh = 56, my = 22 + dir * mix(-16, 16, u); box(g, cx - 30, my, 60, mh, P.n, 0.3, 4); for (let k = 1; k < 6; k++) ln(g, [[cx - 24, my + k * mh / 6], [cx + 24, my + k * mh / 6]], P.ink, 1.6);
      rect(g, cx - 40, 47, 80, 7, P.p, 0.5); tx(g, L('마스크', 'Mask'), cx - 46, 40, { c: P.ink, s: 11.5, w: 800, a: 'right' }); tx(g, dir > 0 ? '↓ ×4' : '↑ ×4', cx + 46, 56, { c: P.ac, s: 13, w: 800 });
      area(g, [[cx - 30, 54], [cx + 30, 54], [cx + 8, 112], [cx - 8, 112]], P.p, 0.18); box(g, cx - 36, 82, 72, 10, P.ac, 0.35, 5); tx(g, L('투영 렌즈', 'Lens'), cx + 46, 91, { c: P.sub, s: 11 });
      const cw = Math.min(17, (W - 40) / 12), ch = cw * 33 / 26, wy = 200;
      disc(g, cx, wy, Math.min(86, (W - 30) / 2), P.n, 0.14); ring(g, cx, wy, Math.min(86, (W - 30) / 2), P.n, 1.6);
      SHOTS.forEach(([c, r], k) => { const x = cx + (c - 4.5) * cw, y = wy + (r - 3.5) * ch; if (k < i) rect(g, x + 1, y + 1, cw - 2, ch - 2, P.ok, 0.45); else if (k === i) { rect(g, x + 1, dir > 0 ? y + 1 + (ch - 2) * (1 - u) : y + 1, cw - 2, (ch - 2) * u, P.ok, 0.7); ln(g, [[x, dir > 0 ? y + ch * (1 - u) : y + ch * u], [x + cw, dir > 0 ? y + ch * (1 - u) : y + ch * u]], P.p, 2.6); } rr(g, x + 1, y + 1, cw - 2, ch - 2, 1); g.strokeStyle = P.sub; g.globalAlpha = 0.5; g.lineWidth = 0.8; g.stroke(); g.globalAlpha = 1; });
      tx(g, L('샷 ', 'Shot ') + (i + 1) + ' / ' + SHOTS.length + L(' · 최대 26 × 33 mm', ' · up to 26 × 33 mm'), cx, H - 5, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 노광 2. 오버레이 보정 ==========
  const ovl = (s, x, y) => { const R = 150; let dx = s.x - s.r * y / R + s.g * x / R, dy = s.r * x / R + s.g * y / R; const hx = 1.2 * Math.sin(x / 47) * Math.cos(y / 61), hy = 1.2 * Math.sin((x + y) / 53); dx += hx; dy += hy; if (s.c === 'on') { dx = hx + 0.25 * gauss(x * 3 + y + 900); dy = hy + 0.25 * gauss(y * 3 + x + 400); } return [dx, dy]; };
  const PTS = []; for (let x = -120; x <= 120; x += 40) for (let y = -120; y <= 120; y += 40) if (Math.hypot(x, y) <= 135) PTS.push([x, y]);
  REG['exp-overlay'] = {
    title: () => L('어긋남을 재서 되돌린다', 'Measure the misalignment, take it out'), h: (w) => (narrow(w) ? 270 : 300), st: { x: 4, r: 3, g: 2, c: 'off' },
    ctl: [{ k: 'c', seg: [['off', () => L('보정 없음', 'Uncorrected')], ['on', () => L('정렬 보정', 'Aligned')]] }, { k: 'x', n: () => L('이동', 'Translation'), min: -8, max: 8, step: 0.5, f: (s) => s.x.toFixed(1) + ' nm' }, { k: 'r', n: () => L('회전 (가장자리 기준)', 'Rotation (at the edge)'), min: -8, max: 8, step: 0.5, f: (s) => s.r.toFixed(1) + ' nm' }, { k: 'g', n: () => L('늘어남 (가장자리 기준)', 'Scaling (at the edge)'), min: -8, max: 8, step: 0.5, f: (s) => s.g.toFixed(1) + ' nm' }],
    auto(s, t) { const K = [[6, 0, 0], [0, 6, 0], [0, 0, 6], [4, 3, -3]][Math.floor(t / 6) % 4]; s.x = K[0]; s.r = K[1]; s.g = K[2]; s.c = t % 6 < 3.4 ? 'off' : 'on'; },
    read(s) { const m = Math.max(...PTS.map(([x, y]) => Math.hypot(...ovl(s, x, y)))); return [[L('가장 큰 어긋남', 'Largest error'), m.toFixed(1) + ' nm']]; },
    say: (s) => (s.c === 'on' ? L('이동·회전·늘어남처럼 규칙적인 성분은 계산해 없앤다. 불규칙한 성분은 남아서 더 많은 마크와 샷별 보정이 필요하다.', 'Regular terms such as shift, rotation and scale are removed; irregular residue remains and needs more marks and per-shot correction.') : L('아래층과의 위치 차이를 화살표로 크게 늘려 그렸다.', 'Arrows show the offset from the layer below, greatly magnified.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, cy = H / 2 - 6, R = Math.min(H / 2 - 22, W / 2 - 16), k = R / 150, mag = 2.1;
      disc(g, cx, cy, R, P.n, 0.12); ring(g, cx, cy, R, P.n, 1.6);
      PTS.forEach(([x, y]) => { const X = cx + x * k, Y = cy - y * k, [dx, dy] = ovl(s, x, y), ex = X + dx * mag, ey = Y - dy * mag, col = Math.hypot(dx, dy) > 3 ? P.p : P.ok; disc(g, X, Y, 2.4, P.sub, 0.7); ln(g, [[X, Y], [ex, ey]], col, 2); disc(g, ex, ey, 2.8, col); });
      tx(g, L('빨강: 3 nm 초과', 'Red: over 3 nm'), W / 2, H - 6, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== 노광 3. 레벨링 ==========
  const surf = (x, a) => a * (0.65 * Math.sin(x / 26 * TAU * 0.8 + 0.6) + 0.3 * Math.sin(x / 26 * TAU * 2.1) + 0.08 * Math.sin(x * 4.1));
  const stage = (x, a) => { let sum = 0; for (let i = -10; i <= 10; i++) sum += surf(clamp(x + i * 0.4, 0, 26), a); return sum / 21; };
  const defoc = (s) => { let m = 0; for (let x = 0; x <= 26; x += 0.25) m = Math.max(m, Math.abs(surf(x, s.a) - (s.c === 'on' ? stage(x, s.a) : 0))); return m; };
  REG['exp-level'] = {
    title: () => L('울퉁불퉁한 표면을 초점에 맞춘다', 'Keeping a bumpy surface in focus'), h: (w) => (narrow(w) ? 230 : 250), st: { a: 70, c: 'off' },
    ctl: [{ k: 'c', seg: [['off', () => L('레벨링 없음', 'No leveling')], ['on', () => L('레벨링', 'Leveling')]] }, { k: 'a', n: () => L('표면 높낮이', 'Surface height variation'), min: 10, max: 150, step: 5, f: (s) => '±' + s.a.toFixed(0) + ' nm' }],
    auto(s, t) { s.c = t % 12 < 5 ? 'off' : 'on'; s.a = 70; },
    read(s) { const m = defoc(s); return [[L('가장 큰 초점 어긋남', 'Worst defocus'), nm(m)], [L('초점 심도 ±45 nm', 'DOF ±45 nm'), m <= 45 ? L('안', 'inside') : L('벗어남', 'outside')]]; },
    say: (s) => (s.c === 'on' ? L('미리 잰 높이 지도에 맞춰 스테이지가 오르내린다. 슬릿보다 잘게 굽은 곳은 따라갈 수 없다.', 'The stage follows a height map measured beforehand. Bumps finer than the slit cannot be followed.') : L('스테이지가 가만히 있으면 높낮이가 그대로 초점 어긋남이 된다.', 'With a still stage every height difference becomes defocus.')),
    draw(g, W, H, s, t, P) {
      const x0 = 14, x1 = W - 14, ym = 112, k = 0.42, X = (x) => mix(x0, x1, x / 26), pos = (t * 5) % 26, off = (x) => (s.c === 'on' ? stage(pos, s.a) : 0) * (x === null ? 0 : 1);
      rect(g, x0, ym - 45 * k, x1 - x0, 90 * k, P.p, 0.13); ln(g, [[x0, ym], [x1, ym]], P.p, 1.4, [6, 4]); tx(g, L('분홍: 초점 면 ±45 nm', 'Pink: focal plane ±45 nm'), x0 + 2, 16, { c: P.p, s: 11, w: 800 });
      const p = []; for (let x = 0; x <= 26; x += 0.2) p.push([X(x), ym - (surf(x, s.a) - off(x)) * k]); area(g, p.concat([[x1, H - 26], [x0, H - 26]]), P.n, 0.25); ln(g, p, P.n, 2.4);
      const sx = X(pos), sw = (x1 - x0) * 8 / 26 / 2; rect(g, clamp(sx - sw / 2, x0, x1 - sw), 24, sw, H - 50, P.ac, 0.12); tx(g, L('슬릿', 'Slit'), clamp(sx, x0 + 16, x1 - 16), 20, { c: P.ac, s: 11, w: 800, a: 'center' });
      tx(g, L('웨이퍼 표면 (26 mm 구간)', 'Wafer surface (26 mm span)'), W / 2, H - 8, { c: P.sub, s: 11, a: 'center' });
    }
  };

  // ========== EUV 1. 거울을 거칠수록 ==========
  REG['euv-mirror'] = {
    title: () => L('거울을 지날 때마다 빛이 줄어든다', 'Light lost at every mirror'), h: (w) => (narrow(w) ? 230 : 250), st: { n: 11, r: 0.68 },
    ctl: [{ k: 'n', n: () => L('거치는 거울 수', 'Mirrors in the path'), min: 1, max: 12, step: 1, f: (s) => s.n.toFixed(0) }, { k: 'r', n: () => L('거울 하나의 반사율', 'Reflectivity per mirror'), min: 0.6, max: 0.75, step: 0.01, f: (s) => Math.round(s.r * 100) + '%' }],
    auto(s, t) { s.n = 1 + Math.floor(t / 0.9) % 11; s.r = 0.68; },
    read(s) { const q = Math.pow(s.r, s.n); return [[L('남는 빛', 'Light left'), (q * 100).toFixed(q < 0.1 ? 1 : 0) + '%'], [L('광원 600 W 중', 'Of a 600 W source'), f1(600 * q) + ' W']]; },
    say: () => L('남는 빛은 반사율을 거울 수만큼 곱한 값이다. 반사율 1%p 차이도 열 번 거치면 크게 벌어진다.', 'What is left is reflectivity multiplied by itself once per mirror, so even 1 point matters after ten bounces.'),
    draw(g, W, H, s, t, P) {
      const x0 = 26, x1 = W - 26, step = (x1 - x0) / 13, pt = (i) => [x0 + i * step, i === 0 || i === 13 ? 70 : i % 2 ? 112 : 34];
      for (let i = 0; i <= s.n; i++) { const a = pt(i), b = pt(i + 1), q = Math.pow(s.r, i); ln(g, [a, b], P.ac, 1 + 7 * q); const v = (t * 1.6 - i * 0.18) % 1; if (v > 0) disc(g, mix(a[0], b[0], v), mix(a[1], b[1], v), 2 + 3 * q, P.p); }
      for (let i = 1; i <= s.n; i++) { const [x, y] = pt(i); box(g, x - 10, i % 2 ? y : y - 7, 20, 7, P.n, 0.85, 2); }
      tx(g, L('광원', 'Source'), 4, 56, { c: P.ink, s: 11, w: 800 });
      const by = H - 18, bw = (x1 - x0) / 13; for (let i = 0; i <= 12; i++) { const h = Math.pow(s.r, i) * 66; box(g, x0 + i * bw + 2, by - h, bw - 4, h, i === s.n ? P.p : P.ac, i <= s.n ? 0.85 : 0.22, 3); }
      tx(g, L('거울 수 0 → 12에 따른 남는 빛', 'Light left for 0 to 12 mirrors'), W / 2, H - 3, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== EUV 2. 주석 플라즈마 광원 ==========
  REG['euv-source'] = {
    title: () => L('주석 방울을 쏘아 빛을 얻는다', 'Light from shooting tin droplets'), h: (w) => (narrow(w) ? 250 : 270), st: { m: 'now', u: 0 },
    ctl: [{ k: 'm', seg: [['now', () => L('초당 5만 방울', '50,000 drops/s')], ['next', () => L('초당 10만 (1000 W 시연)', '100,000 (1000 W demo)')]] }, { k: 'u', n: () => L('한 방울의 일생', 'Life of one droplet'), min: 0, max: 1, step: 0.005, f: (s) => (s.u < 0.35 ? L('낙하', 'Falling') : s.u < 0.6 ? L('사전 펄스', 'Pre-pulse') : L('주 펄스·발광', 'Main pulse, light')) }],
    auto(s, t) { s.u = Math.round((t % 5) / 5 * 200) / 200; },
    read(s) { return [[L('초당 방울 수', 'Droplets per second'), s.m === 'now' ? '50,000' : '100,000'], [L('광원 출력', 'Source power'), s.m === 'now' ? L('600 W 안팎', 'about 600 W') : '1,000 W']]; },
    say: (s) => (s.u < 0.35 ? L('녹은 주석 방울이 진공 속으로 떨어진다. 실제 속도는 눈으로 볼 수 없을 만큼 빠르다.', 'A molten tin droplet falls into vacuum, in reality far too fast to see.') : s.u < 0.6 ? L('약한 레이저가 먼저 방울을 납작한 원반으로 편다.', 'A weak laser pulse first flattens the drop into a disc.') : L('CO₂ 레이저 주 펄스가 플라즈마를 만들고, 집광 거울이 13.5 nm 빛을 모아 중간 초점으로 보낸다.', 'The CO₂ main pulse makes plasma; the collector gathers the 13.5 nm light to the intermediate focus.')),
    draw(g, W, H, s, t, P) {
      const cx = W * 0.4, cy = 128, fx = W - 40, u = s.u;
      g.beginPath(); g.ellipse(cx + 6, cy, Math.min(66, W * 0.2), 92, 0, Math.PI * 0.62, Math.PI * 1.38); g.strokeStyle = P.n; g.lineWidth = 7; g.stroke(); tx(g, L('집광 거울', 'Collector'), 10, H - 10, { c: P.sub, s: 11 });
      const dx = cx, n = s.m === 'now' ? 4 : 8; for (let i = 1; i < n; i++) { const y = cy - i * 96 / n; if (y > 16) disc(g, dx, y - 4, 3.4, P.n, 0.8); }
      tx(g, L('주석 방울', 'Tin drops'), dx + 10, 22, { c: P.sub, s: 11 });
      if (u < 0.35) disc(g, dx, mix(cy - 40, cy, u / 0.35), 6, P.n);
      else if (u < 0.6) { const k = ease((u - 0.35) / 0.25); g.beginPath(); g.ellipse(dx, cy, mix(6, 3, k), mix(6, 17, k), 0, 0, TAU); g.fillStyle = P.n; g.fill(); }
      else { const k = (u - 0.6) / 0.4; disc(g, dx, cy, 10 + 16 * Math.sin(Math.PI * k), P.p, 0.35); disc(g, dx, cy, 7, '#ffd34d', 1 - k * 0.5);
        [-1, -0.55, 0.55, 1].forEach((a) => { const mx = cx - Math.min(60, W * 0.18) + Math.abs(a) * 22, my = cy + a * 72; const p1 = clamp(k * 2.2, 0, 1), p2 = clamp(k * 2.2 - 1, 0, 1); ln(g, [[dx, cy], [mix(dx, mx, p1), mix(cy, my, p1)]], P.ac, 2.2); if (p2 > 0) ln(g, [[mx, my], [mix(mx, fx, p2), mix(my, cy, p2)]], P.ac, 2.2); }); }
      if (u >= 0.35) { const a = u < 0.6; if ((u > 0.35 && u < 0.45) || (u >= 0.6 && u < 0.74)) ln(g, [[W - 16, cy + 70], [dx + 6, cy + 2]], a ? P.ok : P.p, a ? 2 : 4.5); }
      disc(g, fx, cy, 4.5, P.ink); tx(g, L('중간 초점', 'Interm. focus'), fx, cy - 12, { c: P.ink, s: 11, w: 800, a: 'center' }); tx(g, L('레이저', 'Laser'), W - 14, cy + 86, { c: P.sub, s: 11, a: 'right' });
    }
  };

  // ========== EUV 3. 마스크 그림자 ==========
  const shad = (s) => { const one = s.h * Math.tan(s.a * Math.PI / 180), m = s.d === 'h' ? 2 * one : 0; return { one, m, w: m / 4 }; };
  REG['euv-shadow'] = {
    title: () => L('비스듬한 빛이 만드는 그림자', 'Shadows from tilted light'), h: (w) => (narrow(w) ? 250 : 270), st: { h: 60, a: 6, d: 'h' },
    ctl: [{ k: 'd', seg: [['h', () => L('빛을 가로지르는 선', 'Line across the light')], ['v', () => L('빛과 나란한 선', 'Line along the light')]] }, { k: 'h', n: () => L('흡수체 높이', 'Absorber height'), min: 30, max: 80, step: 2, f: (s) => s.h.toFixed(0) + ' nm' }, { k: 'a', n: () => L('입사각', 'Incidence angle'), min: 0, max: 10, step: 0.5, f: (s) => s.a.toFixed(1) + '°' }],
    auto(s, t) { s.d = pick(['h', 'v'], t, 9); s.h = Math.round(mix(40, 74, ease(saw(t, 9, 3))) / 2) * 2; s.a = 6; },
    read(s) { const r = shad(s); return [[L('마스크 위 치우침 (기하 근사)', 'Bias on mask (geometric)'), r.m.toFixed(1) + ' nm'], [L('웨이퍼에서 (÷4)', 'On the wafer (÷4)'), r.w.toFixed(1) + ' nm']]; },
    say: (s) => (s.d === 'v' ? L('빛이 선을 따라 비스듬히 들어오면 옆벽이 가리지 않는다. 그래서 방향에 따라 선폭이 다르게 찍힌다.', 'Light tilted along the line is not blocked by its walls, so CD differs with line direction.') : L('들어올 때와 나갈 때 흡수체 벽이 거울 일부를 가려, 선이 설계보다 넓게 보인다.', 'The absorber walls hide some mirror on the way in and out, making the line look wider.')),
    draw(g, W, H, s, t, P) {
      const cx = W / 2, yr = H - 78, k = 1.1, h = s.h * k, w = 70, th = s.a * Math.PI / 180 * (s.d === 'h' ? 1 : 0), tn = Math.tan(th), big = Math.tan(th * 3);
      for (let i = 0; i < 12; i++) rect(g, 14, yr + i * 4, W - 28, 4, i % 2 ? P.ac : P.n, i % 2 ? 0.35 : 0.65);
      tx(g, L('Mo/Si 다층 거울', 'Mo/Si multilayer'), 18, yr + 64, { c: P.sub, s: 11 });
      box(g, cx - w / 2, yr - h, w, h, P.ink, 0.82, 2); tx(g, L('흡수체', 'Absorber'), cx, yr - h - 6, { c: P.ink, s: 11.5, w: 800, a: 'center' });
      const sh = h * big; if (sh > 1) [[cx - w / 2 - sh, sh], [cx + w / 2, sh]].forEach(([x, ww]) => { rect(g, x, yr - 5, ww, 8, P.p, 0.85); });
      for (let i = 0; i < 4; i++) { const xr = [cx - w / 2 - sh - 30, cx - w / 2 - sh - 8, cx + w / 2 + sh + 8, cx + w / 2 + sh + 30][i], top = 22, dxx = (yr - top) * big, v = (t * 0.7 + i * 0.17) % 1, a = [xr - dxx, top], b = [xr, yr], c = [xr + dxx, top]; ln(g, [a, b, c], P.p, 1.6); const q = v < 0.5 ? [mix(a[0], b[0], v * 2), mix(a[1], b[1], v * 2)] : [mix(b[0], c[0], v * 2 - 1), mix(b[1], c[1], v * 2 - 1)]; disc(g, q[0], q[1], 3, P.p); }
      if (tn === 0) tx(g, L('이 단면에서는 빛이 곧게 보인다', 'Light looks straight in this cut'), cx, 16, { c: P.sub, s: 11, a: 'center' });
      tx(g, L('각도는 3배 과장해 그림', 'Angle drawn 3× larger'), W - 16, H - 4, { c: P.sub, s: 10.5, a: 'right' });
    }
  };
})();
