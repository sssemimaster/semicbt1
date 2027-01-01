// 움직이는 그림: 현장 직무 (live.js 다음에 불러온다)
(function () {
  'use strict';
  const { L, clamp, tx, rr, ln, TAU } = LIVE.kit, REG = LIVE.REG;
  const rect = (g, x, y, w, h, c, al) => { if (w <= 0 || h <= 0) return; g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  const box = (g, x, y, w, h, c, al, r) => { rr(g, x, y, w, h, r == null ? 8 : r); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const disc = (g, x, y, r, c, al) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.globalAlpha = al == null ? 1 : al; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
  const cyc = (t, sec) => (Math.max(0, t) % sec) / sec;
  const pick = (t, sec, list) => list[Math.floor(Math.max(0, t) / sec) % list.length];
  const onoff = (k, ko, en, a, b) => ({ k, n: () => L(ko, en), seg: [['0', () => L(a[0], a[1])], ['1', () => L(b[0], b[1])]] });
  // 가로 세로 축
  const axes = (g, P, x0, y0, x1, y1) => ln(g, [[x0, y0], [x0, y1], [x1, y1]], P.line, 1.2);

  // ========== MTBF와 MTTR이 정하는 가동 가능 비율 ==========
  REG['fab-avail'] = {
    title: () => L('덜 멈추기와 빨리 살리기', 'Fewer stops and faster repair'), h: () => 176, st: { f: 100, r: 4 },
    ctl: [{ k: 'f', n: () => L('MTBF (평균 고장 간격)', 'MTBF (mean time between failures)'), min: 20, max: 300, step: 10, f: (s) => s.f + L('시간', ' h') }, { k: 'r', n: () => L('MTTR (평균 수리 시간)', 'MTTR (mean time to repair)'), min: 1, max: 24, step: 1, f: (s) => s.r + L('시간', ' h') }],
    auto(s, t) { const k = pick(t, 2.6, [[100, 4], [200, 4], [200, 12], [50, 12], [50, 2]]); s.f = k[0]; s.r = k[1]; },
    read(s) { const a = s.f / (s.f + s.r); return [[L('가동 가능 비율', 'Availability'), (a * 100).toFixed(1) + ' %'], [L('30일 중 고장 정지', 'Failure downtime in 30 days'), Math.round(720 * (1 - a)) + L('시간', ' h')]]; },
    say: () => L('가동 가능 비율 = MTBF ÷ (MTBF + MTTR). 고장 정지만 따진 값이고 계획 정비는 뺐다.', 'Availability = MTBF ÷ (MTBF + MTTR). Failure stops only; planned maintenance is left out.'),
    draw(g, W, H, s, t, P) {
      const a = s.f / (s.f + s.r), x0 = 12, w = W - 24, total = 720, cycle = s.f + s.r;
      tx(g, L('30일 (720시간)', '30 days (720 h)'), x0, 20, { c: P.sub, s: 11.5, w: 800 });
      box(g, x0, 32, w, 44, P.ac, 0.75, 6);
      for (let at = s.f; at < total; at += cycle) rect(g, x0 + at / total * w, 32, Math.max(1.5, Math.min(s.r, total - at) / total * w), 44, P.p);
      tx(g, L('보라: 가동 가능', 'Purple: available'), x0, 96, { c: P.ac, s: 11, w: 800 }); tx(g, L('빨강: 고장으로 정지', 'Red: stopped by failure'), x0 + w, 96, { c: P.p, s: 11, w: 800, a: 'right' });
      box(g, x0, 122, w, 22, P.soft, 1, 6); box(g, x0, 122, w * a, 22, P.ac, 0.8, 6);
      tx(g, (a * 100).toFixed(1) + ' %', x0 + w / 2, 166, { c: P.ink, s: 13, w: 800, a: 'center' });
    }
  };

  // ========== 입자의 낙하: 스토크스 식(커닝햄 보정), 입자 밀도 2000 kg/m³, 높이 3 m ==========
  const vset = (um) => { const d = um * 1e-6, lam = 66e-9, Cc = 1 + (2 * lam / d) * (1.257 + 0.4 * Math.exp(-0.55 * d / lam)); return 2000 * d * d * 9.81 * Cc / (18 * 1.81e-5); };
  const dur = (sec) => (sec < 90 ? Math.round(sec) + L('초', ' s') : sec < 5400 ? Math.round(sec / 60) + L('분', ' min') : sec < 172800 ? (sec / 3600).toFixed(1) + L('시간', ' h') : Math.round(sec / 86400) + L('일', ' days'));
  REG['fab-fall'] = {
    title: () => L('작은 입자는 거의 가라앉지 않는다', 'Small particles barely settle'), h: () => 240, st: { d: 0.5, a: '1' },
    ctl: [{ k: 'd', n: () => L('입자 지름', 'Particle diameter'), min: 0.1, max: 20, step: 0.1, f: (s) => s.d.toFixed(1) + ' µm' }, onoff('a', '아래 방향 기류 (0.4 m/s)', 'Downward airflow (0.4 m/s)', ['끔', 'Off'], ['켬', 'On'])],
    auto(s, t) { s.d = pick(t, 3, [0.5, 0.5, 5, 5, 20, 20]); s.a = Math.floor(Math.max(0, t) / 3) % 2 ? '1' : '0'; },
    read(s) { const v = vset(s.d) + (s.a === '1' ? 0.4 : 0); return [[L('자체 침강 속도', 'Own settling speed'), (vset(s.d) * 1000).toPrecision(2) + ' mm/s'], [L('3 m 내려오는 시간', 'Time to fall 3 m'), dur(3 / v)]]; },
    say: (s) => (s.a === '1' ? L('입자를 바닥으로 데려가는 것은 무게가 아니라 기류다.', 'It is the airflow, not weight, that carries particles to the floor.') : s.d < 2 ? L('기류가 없으면 작은 입자는 몇 시간씩 공중에 남는다.', 'Without airflow a small particle stays aloft for hours.') : L('큰 입자는 스스로도 비교적 빨리 가라앉는다.', 'Large particles settle fairly fast by themselves.')),
    draw(g, W, H, s, t, P) {
      const x0 = W * 0.18, x1 = W - W * 0.18, y0 = 22, y1 = H - 30, v = vset(s.d) + (s.a === '1' ? 0.4 : 0), T = 3 / v, sec = clamp(Math.log10(1 + T) * 2.2, 2, 12);
      rect(g, x0, y0 - 8, x1 - x0, 8, P.line); rect(g, x0, y1, x1 - x0, 8, P.line);
      tx(g, L('천장', 'Ceiling'), x0 - 8, y0, { c: P.sub, s: 11, a: 'right' }); tx(g, L('바닥', 'Floor'), x0 - 8, y1 + 8, { c: P.sub, s: 11, a: 'right' });
      if (s.a === '1') for (let i = 0; i < 6; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / 6, y = y0 + ((t * 70 + i * 37) % (y1 - y0 - 24)); ln(g, [[x, y], [x, y + 18]], P.n, 1.4); ln(g, [[x - 3, y + 13], [x, y + 18], [x + 3, y + 13]], P.n, 1.4); }
      const k = cyc(t, sec), r = clamp(2.5 + Math.log10(s.d * 10) * 2.4, 2.5, 8);
      for (let i = 0; i < 5; i++) { const u = (k + i * 0.2) % 1; disc(g, x0 + (x1 - x0) * (0.12 + i * 0.19), y0 + r + u * (y1 - y0 - 2 * r), r, P.p, 0.85); }
      tx(g, L('화면의 속도는 실제보다 압축해 보인다', 'Motion on screen is time-compressed'), W / 2, H - 4, { c: P.sub, s: 10.5, a: 'center' });
    }
  };

  // ========== 방전: 인체 모형(100 pF). 소자로는 1.5 kΩ, 접지띠로는 1 MΩ ==========
  REG['fab-esd'] = {
    title: () => L('같은 전하, 다른 흘러가는 속도', 'Same charge, different speed of release'), h: () => 220, st: { v: 2000, m: '0' },
    ctl: [{ k: 'v', n: () => L('몸에 쌓인 전압', 'Voltage on the body'), min: 100, max: 5000, step: 100, f: (s) => s.v.toLocaleString('en-US') + ' V' }, onoff('m', '빠져나가는 길', 'Way out', ['소자로 바로', 'Into a device'], ['접지띠 (1 MΩ)', 'Wrist strap (1 MΩ)'])],
    auto(s, t) { s.m = Math.floor(Math.max(0, t) / 4) % 2 ? '1' : '0'; s.v = pick(t, 8, [2000, 500, 4000]); },
    read(s) { const R = s.m === '1' ? 1e6 : 1500, i = s.v / R; return [[L('최대 전류', 'Peak current'), i >= 0.1 ? i.toFixed(2) + ' A' : (i * 1000).toFixed(1) + ' mA'], [L('37%까지 줄어드는 시간', 'Time to fall to 37%'), s.m === '1' ? '100 µs' : '150 ns']]; },
    say: (s) => (s.m === '1' ? L('저항이 커서 전류가 작게, 천천히 빠진다. 소자를 해치지 않는 길이다.', 'The large resistance lets charge out gently and slowly, a path that spares devices.') : s.v < 3000 ? L('사람은 느끼지 못하는 전압인데도 순간 전류가 크다.', 'A voltage a person cannot feel still drives a large current for an instant.') : L('짧은 순간에 큰 전류가 소자로 몰린다.', 'A large current rushes into the device in a very short time.')),
    draw(g, W, H, s, t, P) {
      const x0 = 42, x1 = W - 12, y0 = 20, y1 = H - 34, slow = s.m === '1', imax = 5000 / 1500;
      axes(g, P, x0, y0, x1, y1);
      const i0 = s.v / (slow ? 1e6 : 1500), pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60; pts.push([x0 + u * (x1 - x0), y1 - (i0 * Math.exp(-u * 5)) / imax * (y1 - y0)]); }
      ln(g, pts, slow ? P.ok : P.p, 2.6);
      const u = cyc(t, 2.6), px = x0 + u * (x1 - x0), py = y1 - i0 * Math.exp(-u * 5) / imax * (y1 - y0); disc(g, px, py, 4.5, slow ? P.ok : P.p);
      tx(g, L('전류', 'Current'), x0 + 6, y0 + 8, { c: P.sub, s: 10.5, w: 800 }); tx(g, '3.3 A', x0 - 6, y0 + 4, { c: P.sub, s: 10.5, a: 'right' }); tx(g, '0', x0 - 6, y1 + 4, { c: P.sub, s: 10.5, a: 'right' });
      tx(g, '0', x0, y1 + 14, { c: P.sub, s: 10.5 }); tx(g, slow ? '500 µs' : '750 ns', x1, y1 + 14, { c: P.sub, s: 10.5, a: 'right' }); tx(g, L('시간', 'Time'), (x0 + x1) / 2, y1 + 29, { c: P.sub, s: 11, w: 800, a: 'center' });
      tx(g, slow ? L('전류가 작아 바닥에 붙어 보인다', 'Too small to rise off the axis') : '', (x0 + x1) / 2, y1 - 12, { c: P.ok, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 누출과 배기, 자동 차단: 농도는 경보값을 1로 둔 상댓값 ==========
  const vent = (leak, q, shut) => { const out = []; let c = 0, on = true, at = -1; for (let i = 0; i <= 120; i++) { const tm = i * 0.25; out.push([tm, c]); c += (((on ? leak : 0) - q * c) / 20) * 0.25; if (shut && on && c >= 1) { on = false; at = tm + 0.25; } } return { out, at }; };
  REG['fab-vent'] = {
    title: () => L('배기와 자동 차단이 하는 일', 'What exhaust and auto shut-off do'), h: () => 230, st: { g: 12, q: 5, c: '1' },
    ctl: [{ k: 'g', n: () => L('새는 양 (상댓값)', 'Leak rate (relative)'), min: 2, max: 20, step: 1, f: (s) => String(s.g) }, { k: 'q', n: () => L('배기 세기 (상댓값)', 'Exhaust strength (relative)'), min: 1, max: 20, step: 1, f: (s) => String(s.q) }, onoff('c', '감지기의 자동 차단', 'Detector shut-off', ['끔', 'Off'], ['켬', 'On'])],
    auto(s, t) { const k = pick(t, 3.4, [[12, 5, '0'], [12, 5, '1'], [12, 16, '1'], [4, 5, '1']]); s.g = k[0]; s.q = k[1]; s.c = k[2]; },
    read(s) { const r = vent(s.g, s.q, s.c === '1'), peak = Math.max(...r.out.map((p) => p[1])); return [[L('최고 농도 (경보 = 1)', 'Peak level (alarm = 1)'), peak.toFixed(2)], [L('공급', 'Supply'), r.at >= 0 ? L('경보 후 차단됨', 'Shut at the alarm') : peak >= 1 ? L('계속 새는 중', 'Still leaking') : L('경보 아래', 'Below alarm')]]; },
    say: (s) => (s.g / s.q < 1 ? L('배기가 충분하면 새더라도 경보값 아래에서 멈춘다.', 'With enough exhaust the level settles below the alarm even while leaking.') : s.c === '1' ? L('배기만으로 모자라도 공급을 끊으면 농도가 다시 내려간다.', 'Even when exhaust is not enough, cutting supply brings the level back down.') : L('배기가 못 따라가는데 차단이 없으면 농도가 높은 채로 남는다.', 'If exhaust cannot keep up and nothing shuts off, the level stays high.')),
    draw(g, W, H, s, t, P) {
      const r = vent(s.g, s.q, s.c === '1'), x0 = 34, x1 = W - 12, y0 = 18, y1 = H - 32, top = 4, py = (c) => y1 - Math.min(c, top) / top * (y1 - y0), px = (tm) => x0 + tm / 30 * (x1 - x0);
      axes(g, P, x0, y0, x1, y1); ln(g, [[x0, py(1)], [x1, py(1)]], P.p, 1.3, [5, 4]); tx(g, L('경보', 'Alarm'), x1, py(1) - 6, { c: P.p, s: 11, w: 800, a: 'right' });
      const u = cyc(t, 3.4) * 1.3, n = Math.max(2, Math.round(clamp(u, 0, 1) * 120));
      ln(g, r.out.map((p) => [px(p[0]), py(p[1])]), P.line, 2); ln(g, r.out.slice(0, n + 1).map((p) => [px(p[0]), py(p[1])]), P.ac, 2.6);
      if (r.at >= 0 && n * 0.25 >= r.at) { ln(g, [[px(r.at), y0], [px(r.at), y1]], P.ok, 1.3, [3, 3]); tx(g, L('차단', 'Shut'), px(r.at) + 5, y1 - 8, { c: P.ok, s: 11, w: 800 }); }
      tx(g, L('농도', 'Level'), x0 + 6, y0 + 10, { c: P.sub, s: 10.5, w: 800 }); tx(g, L('시간', 'Time'), (x0 + x1) / 2, y1 + 18, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 인터락: 조건이 모두 맞아야 돈다 ==========
  REG['fab-lock'] = {
    title: () => L('하나라도 어긋나면 멈춘다', 'One mismatch stops the tool'), h: () => 196, st: { d: '1', c: '1', f: '1' },
    ctl: [onoff('d', '도어 (사람)', 'Door (people)', ['열림', 'Open'], ['닫힘', 'Closed']), onoff('c', '냉각수 (장비)', 'Coolant (tool)', ['부족', 'Low'], ['정상', 'Normal']), onoff('f', '가스 유량 (웨이퍼)', 'Gas flow (wafer)', ['이탈', 'Off-spec'], ['정상', 'Normal'])],
    auto(s, t) { const k = pick(t, 2.4, ['111', '011', '111', '101', '111', '110']); s.d = k[0]; s.c = k[1]; s.f = k[2]; },
    read(s) { const ok = s.d === '1' && s.c === '1' && s.f === '1'; return [[L('장비', 'Tool'), ok ? 'Run' : L('정지', 'Stopped')], [L('막은 인터락', 'Blocking interlock'), s.d === '0' ? L('안전', 'Safety') : s.c === '0' ? L('장비 보호', 'Equipment') : s.f === '0' ? L('공정', 'Process') : L('없음', 'None')]]; },
    say: (s) => (s.d === '1' && s.c === '1' && s.f === '1' ? L('세 조건이 모두 맞아 장비가 돈다.', 'All three conditions are met, so the tool runs.') : L('멈춘 이유를 확인하는 것이 먼저다. 조건을 우회하지 않는다.', 'Check why it stopped first. The condition is not bypassed.')),
    draw(g, W, H, s, t, P) {
      const items = [[s.d, L('도어', 'Door')], [s.c, L('냉각수', 'Coolant')], [s.f, L('가스 유량', 'Gas flow')]], ok = items.every((i) => i[0] === '1');
      const bw = Math.min(104, (W - 40) / 3), gap = 8, x0 = (W - bw * 3 - gap * 2) / 2;
      items.forEach((it, i) => { const x = x0 + i * (bw + gap), good = it[0] === '1', c = good ? P.ok : P.p; box(g, x, 14, bw, 44, c, 0.14); tx(g, it[1], x + bw / 2, 33, { c: P.ink, s: 12, w: 800, a: 'center' }); tx(g, good ? L('충족', 'Met') : L('어긋남', 'Failed'), x + bw / 2, 50, { c, s: 11, w: 800, a: 'center' }); ln(g, [[x + bw / 2, 58], [x + bw / 2, 82], [W / 2, 82]], c, 2); });
      ln(g, [[W / 2, 82], [W / 2, 104]], ok ? P.ok : P.p, 3);
      const w = Math.min(210, W - 40), x = (W - w) / 2; box(g, x, 106, w, 66, ok ? P.ok : P.p, 0.14, 10);
      for (let i = 0; i < 8; i++) disc(g, x + 30 + i * (w - 60) / 7, 128, 4, ok ? P.ok : P.line, ok ? 0.3 + 0.7 * Math.max(0, Math.sin(t * 5 - i * 0.8)) : 1);
      tx(g, ok ? L('운전 중', 'Running') : L('정지', 'Stopped'), W / 2, 160, { c: ok ? P.ok : P.p, s: 14, w: 800, a: 'center' });
    }
  };

  // ========== WIP과 처리량, 사이클 타임: 병목 하루 5로트, 처리만 걸리는 시간 2일인 이상적인 라인 ==========
  const CAP = 5, RAW = 2, th = (w) => Math.min(CAP, w / RAW), ct = (w) => w / th(w);
  REG['fab-little'] = {
    title: () => L('많이 넣는다고 많이 나오지 않는다', 'Putting in more does not mean more out'), h: () => 270, st: { w: 8 },
    ctl: [{ k: 'w', n: () => L('팹 안의 WIP', 'WIP in the fab'), min: 2, max: 30, step: 1, f: (s) => s.w + L('로트', ' lots') }],
    auto(s, t) { const v = cyc(t, 14) * 2; s.w = Math.round(2 + 28 * (v < 1 ? v : 2 - v)); },
    read(s) { return [[L('처리량', 'Throughput'), th(s.w).toFixed(1) + L('로트/일', ' lots/day')], [L('사이클 타임', 'Cycle time'), ct(s.w).toFixed(1) + L('일', ' days')]]; },
    say: (s) => (s.w < 10 ? L('WIP이 적으면 병목 장비가 일감을 기다려 처리량이 모자란다.', 'With little WIP the bottleneck waits for work and output falls short.') : s.w === 10 ? L('병목이 쉬지 않으면서 대기도 없는 지점이다.', 'The point where the bottleneck never idles and nothing queues.') : L('처리량은 그대로이고, 늘어난 WIP은 대기 시간이 된다.', 'Output stays the same and the extra WIP turns into waiting.')),
    draw(g, W, H, s, t, P) {
      const x0 = 30, x1 = W - 12, px = (w) => x0 + (w - 2) / 28 * (x1 - x0);
      [[L('처리량 (로트/일)', 'Throughput (lots/day)'), th, 6, P.ac, 22, 112], [L('사이클 타임 (일)', 'Cycle time (days)'), ct, 7, P.p, 146, 236]].forEach(([name, fn, top, c, y0, y1]) => {
        axes(g, P, x0, y0, x1, y1); const pts = []; for (let w = 2; w <= 30; w++) pts.push([px(w), y1 - fn(w) / top * (y1 - y0)]); ln(g, pts, c, 2.4);
        ln(g, [[px(10), y0], [px(10), y1]], P.line, 1, [3, 4]); disc(g, px(s.w), y1 - fn(s.w) / top * (y1 - y0), 5, c); tx(g, name, x0 + 4, y0 - 7, { c, s: 11, w: 800 });
        tx(g, String(top), x0 - 5, y0 + 4, { c: P.sub, s: 10, a: 'right' }); tx(g, '0', x0 - 5, y1 + 4, { c: P.sub, s: 10, a: 'right' });
      });
      tx(g, '2', x0, 250, { c: P.sub, s: 10.5 }); tx(g, '30', x1, 250, { c: P.sub, s: 10.5, a: 'right' }); tx(g, 'WIP', (x0 + x1) / 2, 262, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 장비가 바쁠수록 늘어나는 대기: 대기열 기본 모형(M/M/1), 대기 ÷ 처리 = u/(1−u) ==========
  const wq = (u) => u / (1 - u);
  REG['fab-queue'] = {
    title: () => L('장비가 바쁠수록 줄이 길어진다', 'The busier the tool, the longer the line'), h: () => 220, st: { u: 80 },
    ctl: [{ k: 'u', n: () => L('장비가 일하는 비율', 'Share of time the tool is busy'), min: 30, max: 95, step: 1, f: (s) => s.u + ' %' }],
    auto(s, t) { const v = cyc(t, 14) * 2; s.u = Math.round(30 + 65 * (v < 1 ? v : 2 - v)); },
    read(s) { return [[L('평균 대기 ÷ 처리 시간', 'Mean wait ÷ process time'), wq(s.u / 100).toFixed(1) + L('배', '×')]]; },
    say: (s) => (s.u < 65 ? L('여유가 있을 때는 줄이 짧다.', 'With spare time the line stays short.') : s.u < 85 ? L('바빠질수록 대기가 가파르게 늘기 시작한다.', 'As it gets busier, waiting starts to climb steeply.') : L('거의 쉬지 않게 돌리면 대기가 처리 시간의 몇 배를 넘어선다.', 'Running it almost nonstop makes waiting many times the process time.')),
    draw(g, W, H, s, t, P) {
      const x0 = 34, x1 = W - 12, y0 = 16, y1 = H - 70, top = 20, px = (u) => x0 + (u - 30) / 65 * (x1 - x0), py = (v) => y1 - Math.min(v, top) / top * (y1 - y0);
      axes(g, P, x0, y0, x1, y1); const pts = []; for (let u = 30; u <= 95; u++) pts.push([px(u), py(wq(u / 100))]); ln(g, pts, P.ac, 2.4); disc(g, px(s.u), py(wq(s.u / 100)), 5, P.p);
      tx(g, '20', x0 - 5, y0 + 4, { c: P.sub, s: 10, a: 'right' }); tx(g, '0', x0 - 5, y1 + 4, { c: P.sub, s: 10, a: 'right' }); tx(g, '30 %', x0, y1 + 13, { c: P.sub, s: 10.5 }); tx(g, '95 %', x1, y1 + 13, { c: P.sub, s: 10.5, a: 'right' });
      const n = Math.min(14, Math.round(wq(s.u / 100))), by = H - 18, bx = x1 - 40;
      box(g, bx, by - 13, 38, 26, P.ac, 0.8, 5); tx(g, L('장비', 'Tool'), bx + 19, by + 4, { c: '#fff', s: 10.5, w: 800, a: 'center' });
      for (let i = 0; i < n; i++) box(g, bx - 16 - i * ((bx - x0 - 20) / 14), by - 9, 11, 18, P.p, 0.75, 3);
      tx(g, L('대기 중인 로트 (개념)', 'Lots waiting (schematic)'), x0, by - 16, { c: P.sub, s: 10.5 });
    }
  };

  // ========== 하루 24시간의 상태 구성 ==========
  REG['fab-oee'] = {
    title: () => L('하루가 어디에 쓰였나', 'Where the day went'), h: () => 150, st: { run: 62, pm: 10, down: 8 },
    ctl: [{ k: 'run', n: () => 'Run', min: 30, max: 75, step: 1, f: (s) => s.run + ' %' }, { k: 'pm', n: () => 'PM', min: 0, max: 15, step: 1, f: (s) => s.pm + ' %' }, { k: 'down', n: () => 'Down', min: 0, max: 10, step: 1, f: (s) => s.down + ' %' }],
    auto(s, t) { const k = pick(t, 2.8, [[62, 10, 8], [70, 10, 8], [62, 4, 2], [50, 15, 10]]); s.run = k[0]; s.pm = k[1]; s.down = k[2]; },
    read(s) { const idle = 100 - s.run - s.pm - s.down; return [['Idle', idle + ' %'], [L('가동률 (Run 비율)', 'Utilization (Run share)'), s.run + ' %']]; },
    say: (s) => (s.down >= 8 ? L('계획에 없던 정지(Down)가 크면 설비 문제부터 본다.', 'When unplanned stops (Down) are large, look at the equipment first.') : 100 - s.run - s.pm - s.down >= 25 ? L('Idle이 길면 일감이 끊긴 이유를 앞 공정과 반송에서 찾는다.', 'When Idle is long, look upstream and at transport for why work stopped arriving.') : L('Idle은 나머지 시간으로 계산했다.', 'Idle is whatever time is left.')),
    draw(g, W, H, s, t, P) {
      const parts = [['Run', s.run, P.ac], ['Idle', 100 - s.run - s.pm - s.down, P.sub], ['PM', s.pm, P.e], ['Down', s.down, P.p]], x0 = 12, w = W - 24; let x = x0;
      parts.forEach(([n, v, c]) => { const pw = v / 100 * w; rect(g, x + 1, 30, pw - 2, 56, c, 0.8); if (pw > 34) tx(g, v + ' %', x + pw / 2, 63, { c: '#fff', s: 12, w: 800, a: 'center' }); x += pw; });
      tx(g, L('24시간', '24 hours'), x0, 20, { c: P.sub, s: 11.5, w: 800 });
      parts.forEach(([n, v, c], i) => { const lx = x0 + i * w / 4; box(g, lx, 104, 11, 11, c, 0.85, 3); tx(g, n, lx + 16, 114, { c: P.ink, s: 11.5, w: 800 }); tx(g, (v * 0.24).toFixed(1) + L('시간', ' h'), lx, 134, { c: P.sub, s: 11 }); });
    }
  };

  // ========== Track-in의 확인 ==========
  REG['fab-track'] = {
    title: () => L('Track-in이 확인하는 세 가지', 'Three things Track-in checks'), h: () => 176, st: { a: '1', b: '1', c: '1' },
    ctl: [onoff('a', '로트의 단계', 'Lot step', ['다른 단계', 'Wrong step'], ['맞는 단계', 'Right step']), onoff('b', '장비 상태', 'Tool state', ['Down', 'Down'], ['Idle', 'Idle']), onoff('c', '레시피', 'Recipe', ['불일치', 'Mismatch'], ['일치', 'Match'])],
    auto(s, t) { const k = pick(t, 2.4, ['111', '011', '111', '101', '111', '110']); s.a = k[0]; s.b = k[1]; s.c = k[2]; },
    read(s) { return [[L('MES의 답', 'MES answer'), s.a + s.b + s.c === '111' ? L('투입 허가', 'Start allowed') : L('투입 거부', 'Start refused')]]; },
    say: (s) => (s.a === '0' ? L('로트가 다른 단계에 있다. 앞 공정의 Track-out 여부를 확인한다.', 'The lot is at another step. Check whether the previous step was tracked out.') : s.b === '0' ? L('장비가 처리할 수 있는 상태가 아니다.', 'The tool is not in a state to process.') : s.c === '0' ? L('고른 레시피가 이 로트의 지정과 다르다.', 'The selected recipe differs from the one set for this lot.') : L('세 가지가 모두 맞아 처리가 시작된다.', 'All three match, so processing starts.')),
    draw(g, W, H, s, t, P) {
      const ok = s.a + s.b + s.c === '111', stop = s.a === '0' ? 0 : s.b === '0' ? 1 : s.c === '0' ? 2 : 3, x0 = 34, x1 = W - 40, y = 76;
      const gx = (i) => x0 + (x1 - x0) * (i + 1) / 4;
      ln(g, [[x0, y], [x1, y]], P.line, 3);
      [L('단계', 'Step'), L('상태', 'State'), L('레시피', 'Recipe')].forEach((n, i) => { const good = [s.a, s.b, s.c][i] === '1', c = good ? P.ok : P.p; rect(g, gx(i) - 4, y - 30, 8, good ? 14 : 60, c); tx(g, n, gx(i), y - 42, { c: P.ink, s: 12, w: 800, a: 'center' }); tx(g, good ? '✓' : '✕', gx(i), y + 52, { c, s: 15, w: 800, a: 'center' }); });
      const end = stop === 3 ? x1 : gx(stop) - 22, k = clamp(cyc(t, 2.4) * 1.5, 0, 1);
      box(g, x0 - 16 + (end - x0 + 8) * k, y - 12, 30, 24, ok ? P.ac : P.p, 0.9, 5); tx(g, 'Lot', x0 - 1 + (end - x0 + 8) * k, y + 4, { c: '#fff', s: 10.5, w: 800, a: 'center' });
      tx(g, ok ? L('시작 시각, 작업자, 장비가 기록된다', 'Start time, operator and tool are recorded') : L('거부 사유가 화면에 표시된다', 'The reason for refusal is shown'), W / 2, 162, { c: ok ? P.ok : P.p, s: 12, w: 800, a: 'center' });
    }
  };

  // ========== FOUP 매핑 ==========
  const BAD = [null, { at: 7, k: 'empty' }, { at: 12, k: 'double' }, { at: 7, k: 'tilt' }];
  REG['fab-map'] = {
    title: () => L('꺼내기 전에 슬롯부터 센다', 'Slots are counted before any wafer moves'), h: () => 300, st: { m: '0' },
    ctl: [{ k: 'm', n: () => L('FOUP 안의 상태', 'Inside the FOUP'), seg: [['0', () => L('정상', 'Normal')], ['1', () => L('빈 슬롯', 'Empty slot')], ['2', () => L('겹침', 'Doubled')], ['3', () => L('비스듬', 'Tilted')]], wrap: true }],
    auto(s, t) { s.m = String(Math.floor(Math.max(0, t) / 4) % 4); },
    read(s) { const b = BAD[+s.m]; return [[L('매핑 결과', 'Mapping result'), !b ? L('25장 정상', '25 wafers, normal') : L('슬롯 ', 'Slot ') + b.at + ' ' + (b.k === 'empty' ? L('비어 있음', 'empty') : b.k === 'double' ? L('두 장 겹침', 'doubled') : L('비스듬함', 'tilted'))]]; },
    say: (s) => (s.m === '0' ? L('이상이 없으면 로봇이 한 장씩 꺼낸다.', 'With nothing wrong, the robot takes wafers one at a time.') : s.m === '1' ? L('지시된 장수와 다르면 확인이 끝날 때까지 진행하지 않는다.', 'If the count differs from the order, it waits until checked.') : L('로봇 팔이 부딪힐 수 있어 멈춘다. 문을 다시 열거나 손대지 않는다.', 'The arm could hit it, so the tool stops. Nobody reopens or touches it.')),
    draw(g, W, H, s, t, P) {
      const b = BAD[+s.m], w = Math.min(220, W - 90), x = (W - w) / 2, y0 = 16, sh = 10.4, k = clamp(cyc(t, 4) * 1.6, 0, 1), scan = 25 * k;
      rr(g, x - 8, y0 - 6, w + 16, 25 * sh + 12, 8); g.strokeStyle = P.line; g.lineWidth = 2; g.stroke();
      for (let n = 1; n <= 25; n++) {
        const y = y0 + (25 - n) * sh + sh / 2, seen = n <= scan, bad = b && b.at === n, c = seen ? (bad ? P.p : P.ac) : P.sub;
        if (bad && b.k === 'empty') { if (seen) ln(g, [[x + 12, y], [x + w - 12, y]], P.p, 1.2, [3, 4]); }
        else if (bad && b.k === 'double') { ln(g, [[x, y - 2], [x + w, y - 2]], c, 2.6); ln(g, [[x, y + 2], [x + w, y + 2]], c, 2.6); }
        else if (bad) ln(g, [[x, y - sh * 0.9], [x + w, y + sh * 0.5]], c, 3);
        else ln(g, [[x, y], [x + w, y]], c, 3);
        if (n === 1 || n % 5 === 0) tx(g, String(n), x - 16, y + 4, { c: P.sub, s: 10, a: 'right' });
      }
      if (k < 1) { const y = y0 + (25 - scan) * sh; ln(g, [[x - 14, y], [x + w + 14, y]], P.ok, 2, [6, 4]); tx(g, L('센서', 'Sensor'), x + w + 18, y + 4, { c: P.ok, s: 10.5, w: 800 }); }
    }
  };

  // ========== 질소 퍼지: 30 L 용기에 완전 혼합, 주변 습도 45% ==========
  const rh = (q, m) => 45 * Math.exp(-q * m / 30);
  REG['fab-purge'] = {
    title: () => L('질소를 흘리면 안쪽이 마른다', 'Nitrogen flow dries the inside'), h: () => 210, st: { q: 20 },
    ctl: [{ k: 'q', n: () => L('질소 유량', 'Nitrogen flow'), min: 5, max: 60, step: 5, f: (s) => s.q + ' L/min' }],
    auto(s, t) { s.q = pick(t, 3.2, [10, 20, 40, 60]); },
    read(s) { return [[L('1분 뒤 상대 습도', 'Humidity after 1 min'), rh(s.q, 1).toFixed(0) + ' %'], [L('5% 아래까지', 'Time to below 5%'), (30 / s.q * Math.log(9)).toFixed(1) + L('분', ' min')]]; },
    say: () => L('용기 안이 고르게 섞인다고 본 단순한 모형이다. 실제 용기는 흐름이 닿지 않는 곳이 있어 더 느리다.', 'A simple model with perfect mixing. Real containers have dead spots and dry more slowly.'),
    draw(g, W, H, s, t, P) {
      const x0 = 34, x1 = W - 12, y0 = 16, y1 = H - 32, px = (m) => x0 + m / 8 * (x1 - x0), py = (v) => y1 - v / 50 * (y1 - y0);
      axes(g, P, x0, y0, x1, y1); const pts = []; for (let i = 0; i <= 64; i++) pts.push([px(i / 8), py(rh(s.q, i / 8))]); ln(g, pts, P.n, 2.6);
      ln(g, [[x0, py(5)], [x1, py(5)]], P.sub, 1, [4, 4]); tx(g, '5 %', x0 - 5, py(5) + 3, { c: P.sub, s: 10, a: 'right' }); tx(g, '45 %', x0 - 5, py(45) + 4, { c: P.sub, s: 10, a: 'right' });
      const m = cyc(t, 3.2) * 8; disc(g, px(m), py(rh(s.q, m)), 4.5, P.p);
      tx(g, L('상대 습도', 'Relative humidity'), x0 + 8, y0 + 8, { c: P.sub, s: 10.5, w: 800 }); tx(g, '0', x0, y1 + 14, { c: P.sub, s: 10.5 }); tx(g, L('8분', '8 min'), x1, y1 + 14, { c: P.sub, s: 10.5, a: 'right' }); tx(g, L('퍼지 시간', 'Purge time'), (x0 + x1) / 2, y1 + 28, { c: P.sub, s: 11, w: 800, a: 'center' });
    }
  };

  // ========== 일지 한 줄에 담긴 것 ==========
  const LOG = [
    [() => L('언제', 'When'), () => '14:20', () => L('언제 일어났나?', 'When did it happen?')],
    [() => L('어디', 'Where'), () => L('3번 장비 챔버 B, 로트 A1234', 'Tool 3 chamber B, lot A1234'), () => L('어느 장비, 어느 로트인가?', 'Which tool and which lot?')],
    [() => L('현상', 'What'), () => L('압력 이탈 알람', 'pressure deviation alarm'), () => L('무슨 일이었나?', 'What actually happened?')],
    [() => L('조치', 'Done'), () => L('재시작 안 함, 14:35 설비 호출', 'not restarted, equipment called 14:35'), () => L('손을 댔나, 누구를 불렀나?', 'Was it touched, who was called?')],
    [() => L('남은 일', 'To do'), () => L('16시 점검 후 재개 여부 확인', 'check at 16:00 whether to resume'), () => L('내가 이어서 할 일은?', 'What do I have to do next?')],
  ];
  REG['fab-log'] = {
    title: () => L('빠진 칸만큼 되묻게 된다', 'Every missing field is a question back'), h: () => 262, st: { n: 1 },
    ctl: [{ k: 'n', n: () => L('채운 항목', 'Fields filled in'), min: 0, max: 5, step: 1, f: (s) => s.n + ' / 5' }],
    auto(s, t) { s.n = pick(t, 2, [0, 1, 2, 3, 4, 5, 5]); },
    read(s) { return [[L('받는 사람이 되물을 것', 'Questions the reader still has'), 5 - s.n + L('가지', '')]]; },
    say: (s) => (s.n === 5 ? L('쓴 사람을 찾지 않아도 바로 이어서 일할 수 있다.', 'The next person can carry on without finding the writer.') : L('적은 사람에게는 당연한 것이 읽는 사람에게는 빈칸이다.', 'What is obvious to the writer is a blank to the reader.')),
    draw(g, W, H, s, t, P) {
      const x = 10, w = W - 20;
      LOG.forEach((it, i) => { const y = 8 + i * 50, on = i < s.n; box(g, x, y, w, 44, on ? P.ac : P.p, on ? 0.09 : 0.07); tx(g, it[0](), x + 10, y + 18, { c: on ? P.ac : P.p, s: 11.5, w: 800 }); tx(g, on ? it[1]() : '? ' + it[2](), x + 10, y + 35, { c: on ? P.ink : P.sub, s: 11.5, w: on ? 800 : 600 }); });
    }
  };

  // ========== 하는 방식이 여럿이면 결과가 퍼진다: 한 방식 안의 표준편차 1, 방식 사이 평균은 고르게 벌어짐, 규격 ±4 ==========
  const OFF = [[0], [-1.2, 1.2], [-1.8, 0, 1.8], [-2.4, -0.8, 0.8, 2.4]];
  const dens = (x, list) => list.reduce((a, m) => a + Math.exp(-((x - m) ** 2) / 2), 0) / list.length / Math.sqrt(2 * Math.PI);
  const outOf = (list) => { let a = 0; for (let x = -12; x <= 12; x += 0.01) if (Math.abs(x) > 4) a += dens(x, list) * 0.01; return a; };
  REG['fab-drift'] = {
    title: () => L('하는 방식이 여럿이면 결과가 퍼진다', 'More ways of doing it, wider results'), h: () => 210, st: { k: 1 },
    ctl: [{ k: 'k', n: () => L('현장에서 쓰이는 방식의 수', 'Number of ways in use'), min: 1, max: 4, step: 1, f: (s) => s.k + L('가지', '') }],
    auto(s, t) { s.k = pick(t, 2.6, [1, 2, 3, 4]); },
    read(s) { const l = OFF[s.k - 1], sd = Math.sqrt(1 + l.reduce((a, m) => a + m * m, 0) / l.length), p = outOf(l) * 1e6; return [[L('전체 산포 (한 방식 = 1)', 'Overall spread (one way = 1)'), sd.toFixed(2)], [L('100만 개 중 규격 밖', 'Out of spec per million'), Math.round(p).toLocaleString('en-US') + L('개', '')]]; },
    say: (s) => (s.k === 1 ? L('모두가 같은 순서로 하면 남는 산포는 공정 자체의 것뿐이다.', 'When everyone follows one order, only the process’s own spread remains.') : L('방식마다 중심이 어긋나 합친 분포가 넓어지고, 어느 방식 탓인지도 가리기 어렵다.', 'Each way is centred differently, so the combined spread widens and the cause is hard to separate.')),
    draw(g, W, H, s, t, P) {
      const x0 = 12, x1 = W - 12, y1 = H - 30, px = (x) => x0 + (x + 6) / 12 * (x1 - x0), py = (d) => y1 - d / 0.42 * (y1 - 18), l = OFF[s.k - 1];
      ln(g, [[x0, y1], [x1, y1]], P.line, 1.2);
      [-4, 4].forEach((v) => { ln(g, [[px(v), 14], [px(v), y1]], P.p, 1.4, [5, 4]); tx(g, L('규격', 'Limit'), px(v), y1 + 16, { c: P.p, s: 11, w: 800, a: 'center' }); });
      if (s.k > 1) l.forEach((m) => { const p = []; for (let x = -6; x <= 6; x += 0.15) p.push([px(x), py(dens(x, [m]) / l.length)]); ln(g, p, P.sub, 1.1); });
      const pts = []; for (let x = -6; x <= 6; x += 0.15) pts.push([px(x), py(dens(x, l))]); ln(g, pts, P.ac, 2.6);
      tx(g, L('보라: 합친 결과', 'Purple: combined result'), W / 2, H - 2, { c: P.ac, s: 11, w: 800, a: 'center' });
    }
  };
})();
