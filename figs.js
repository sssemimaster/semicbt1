/* 이론 글 속 '눌러 보는 그림' 1: 공통 도우미와 기초 이론 그림. site.js 의 hydrateDiagrams 가 글을 열 때 불러온다. 고치면 site.js 의 FIG_V 를 올린다. */
    // 공통 도우미
    const dgT = (x, y, str, cls = '', anchor = 'middle') => `<text class="dg-t ${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${escH(typeof T === 'function' ? T(str) : str)}</text>`;
    const dgSvg = (label, body, vb = '0 0 400 300') => `<svg viewBox="${vb}" role="img" aria-label="${escH(typeof T === 'function' ? T(label) : label)}">${body}</svg>`;
    const dgFlow = (d, rev) => `<path class="dg-flow ${rev ? 'rev' : ''}" d="${d}"/>`;
    const dgArrow = (x1, y1, x2, y2, cls = 'dg-line') => {
      const a = Math.atan2(y2 - y1, x2 - x1), h = 7, p = (t) => `${(x2 - h * Math.cos(a + t)).toFixed(1)},${(y2 - h * Math.sin(a + t)).toFixed(1)}`;
      return `<path class="${cls}" d="M${x1} ${y1} L${x2} ${y2}"/><path d="M${x2} ${y2} L${p(.45)} L${p(-.45)} Z" fill="currentColor"/>`;
    };
    const dgDots = (xs, y, kind) => xs.map((x, i) => kind === 'e'
      ? `<circle cx="${x}" cy="${y + (i % 2 ? 7 : -7)}" r="4.5" fill="#60a5fa"/>`
      : `<circle cx="${x}" cy="${y + (i % 2 ? 7 : -7)}" r="4.5" fill="none" stroke="#f87171" stroke-width="2"/>`).join('');
    const DIAGRAMS = {
      'dram-cell': {
        title: 'DRAM 셀 (1T1C) 동작',
        states: [
          { id: 'standby', label: '대기', wl: '0V', on: false, bl: '1/2 Vcc', node: '0 또는 1', charged: null, flow: null,
            desc: '워드라인이 0V라서 트랜지스터가 꺼져 있다. 커패시터는 전하를 가둔 채 값(0 또는 1)을 기억하고, 비트라인은 읽기에 대비해 1/2 Vcc로 미리 충전(프리차지)되어 있다.' },
          { id: 'write1', label: '쓰기 1', wl: 'Vpp (Vcc보다 높음)', on: true, bl: 'Vcc', node: 'Vcc', charged: true, flow: 'in',
            desc: '워드라인을 Vcc보다 높은 전압(Vpp)으로 올려 트랜지스터를 켜고, 비트라인에 Vcc를 건다. 전하가 비트라인에서 커패시터로 흘러 들어가 Vcc까지 충전되면 1이 저장된다.' },
          { id: 'write0', label: '쓰기 0', wl: 'Vpp (Vcc보다 높음)', on: true, bl: '0V', node: '0V', charged: false, flow: 'out',
            desc: '트랜지스터를 켜고 비트라인을 0V로 둔다. 커패시터의 전하가 비트라인으로 빠져나가 0V가 되면 0이 저장된다.' },
          { id: 'read1', label: '읽기 (1 저장)', wl: 'Vpp (Vcc보다 높음)', on: true, bl: '1/2 Vcc + ΔV', node: 'Vcc → 전하 공유', charged: true, flow: 'out',
            desc: '트랜지스터를 켜면 커패시터(Vcc)와 비트라인(1/2 Vcc)이 전하를 나눠 갖는다. 비트라인 전압이 1/2 Vcc보다 ΔV만큼 아주 조금 올라가고, 센스 앰프가 이 차이를 증폭해 1로 판정한다. 읽는 동안 셀 전압이 흐트러지므로(파괴 읽기) 같은 값을 다시 써 넣어야 한다.' },
          { id: 'read0', label: '읽기 (0 저장)', wl: 'Vpp (Vcc보다 높음)', on: true, bl: '1/2 Vcc − ΔV', node: '0V → 전하 공유', charged: false, flow: 'in',
            desc: '커패시터(0V)가 비트라인의 전하 일부를 가져가서 비트라인 전압이 1/2 Vcc보다 ΔV만큼 조금 내려간다. 센스 앰프가 이 차이를 증폭해 0으로 판정하고, 마찬가지로 값을 다시 써 넣는다.' },
        ],
        svg(s) {
          const flow = s.flow ? `<path class="dg-flow ${s.flow === 'out' ? 'rev' : ''}" d="M62 140 H250 V168"/>` : '';
          const fill = s.charged === null ? '' : (s.charged ? '<rect class="dg-charge" x="232" y="172" width="36" height="10" rx="1"/>' : '');
          return `<svg viewBox="0 0 400 300" role="img" aria-label="DRAM 셀 회로도: ${escH(s.label)}">
            <path class="dg-line" d="M20 62 H380"/>
            <text class="dg-t" x="380" y="46" text-anchor="end">WL  <tspan class="dg-volt">V_WL = ${escH(s.wl)}</tspan></text>
            <path class="dg-line" d="M62 18 V258"/>
            <text class="dg-t" x="34" y="34">BL</text>
            <text class="dg-t" x="62" y="282" text-anchor="middle"><tspan class="dg-volt">V_BL = ${escH(s.bl)}</tspan></text>
            <circle cx="170" cy="62" r="4.5" fill="currentColor"/>
            <path class="dg-line" d="M170 62 V98"/>
            <path class="dg-line dg-thick" d="M146 98 H194"/>
            <path class="dg-line dg-thick" d="M150 110 H190"/>
            <path class="dg-line" d="M150 110 V140 H62 M190 110 V140 H250 V170"/>
            <circle cx="62" cy="140" r="4.5" fill="currentColor"/>
            <text class="${s.on ? 'dg-on' : 'dg-off'}" x="204" y="90" font-size="15">${s.on ? 'ON' : 'OFF'}</text>
            ${fill}
            <path class="dg-line dg-thick" d="M228 170 H272 M228 184 H272"/>
            <path class="dg-line" d="M250 184 V214 M234 214 H266 M240 220 H260 M246 226 H254"/>
            <text class="dg-t dg-volt" x="266" y="152">(${escH(s.node)})</text>
            <text class="dg-t dg-sub" x="284" y="181">C</text>
            ${flow}
          </svg>`;
        }
      },
      'mosfet': {
        title: 'MOSFET 동작 영역 (NMOS 단면)',
        states: [
          { id: 'off', label: '차단', vg: 'Vgs < Vth', vd: 'Vds > 0', ch: 'none', cond: '게이트 전압이 문턱 전압보다 낮음', cur: 'Id ≈ 0 (꺼짐)',
            desc: '게이트 전압이 문턱 전압(Vth)보다 낮아 기판 표면에 채널이 만들어지지 않는다. 소스와 드레인 사이에 n-p-n 장벽이 그대로 남아서 전류가 거의 흐르지 않는다.' },
          { id: 'lin', label: '선형', vg: 'Vgs > Vth', vd: 'Vds 작음', ch: 'full', cond: 'Vds < Vgs − Vth', cur: 'Id ∝ Vds (저항처럼)',
            desc: '게이트 전압이 Vth보다 높으면 기판 표면에 전자가 모여 반전층(채널)이 생긴다. 드레인 전압이 낮으면 채널이 소스에서 드레인까지 끊김 없이 이어지고, 전류는 Vds에 비례해 늘어난다. 소자가 전압으로 조절되는 저항처럼 동작한다.' },
          { id: 'sat', label: '포화', vg: 'Vgs > Vth', vd: 'Vds 큼', ch: 'pinch', cond: 'Vds ≥ Vgs − Vth', cur: 'Id ≈ 일정',
            desc: '드레인 전압이 Vgs − Vth 이상이 되면 드레인 쪽 채널이 끊긴 모양(핀치오프)이 된다. 전자는 핀치오프 지점에서 드레인 쪽 강한 전계에 끌려 넘어가고, Vds를 더 올려도 전류는 거의 늘지 않고 일정해진다.' },
          { id: 'clm', label: '채널 길이 변조', vg: 'Vgs > Vth', vd: 'Vds 더 큼', ch: 'pinch2', cond: '포화 영역에서 Vds 증가', cur: 'Id 조금 증가',
            desc: '포화 영역에서 Vds를 더 높이면 핀치오프 지점이 소스 쪽으로 이동해 실제로 전류를 만드는 채널 길이가 ΔL만큼 짧아진다. 그만큼 전류가 조금씩 늘어나는 현상이 채널 길이 변조이다. 채널이 짧을수록 두드러진다.' },
        ],
        svg(s) {
          const ch = { none: `<path class="dg-depl" d="M140 140 Q200 188 260 140"/>${dgT(200, 174, '공핍층', 'dg-sub')}`,
            full: '<rect class="dg-ch" x="140" y="140" width="120" height="12"/>',
            pinch: `<path class="dg-ch" d="M140 140 H236 L140 154 Z"/>${dgT(236, 166, '핀치오프', 'dg-sub')}`,
            pinch2: `<path class="dg-ch" d="M140 140 H222 L140 154 Z"/><path class="dg-line" d="M222 156 H236 M222 152 V160 M236 152 V160"/>${dgT(229, 174, 'ΔL', 'dg-sub')}` }[s.ch];
          const flow = s.ch === 'none' ? '' : dgFlow('M92 146 H308');
          return dgSvg('NMOS 단면: ' + s.label, `
            <path class="dg-line" d="M100 140 V70 M200 100 V70 M300 140 V70"/>
            ${dgT(100, 46, '소스 S')}${dgT(100, 62, '0V', 'dg-volt')}${dgT(200, 46, '게이트 G')}${dgT(200, 62, s.vg, 'dg-volt')}${dgT(300, 46, '드레인 D')}${dgT(300, 62, s.vd, 'dg-volt')}
            <rect class="dg-p" x="40" y="140" width="320" height="110" rx="3"/>
            <rect class="dg-n" x="60" y="140" width="80" height="44"/><rect class="dg-n" x="260" y="140" width="80" height="44"/>
            ${dgT(100, 170, 'n+')}${dgT(300, 170, 'n+')}
            <rect class="dg-ox" x="140" y="130" width="120" height="10"/><rect class="dg-met" x="140" y="100" width="120" height="30"/>
            ${dgT(200, 120, '게이트 전극', 'dg-sub')}${dgT(200, 235, 'p형 기판 (Body)', 'dg-sub')}
            ${ch}${flow}
            ${dgT(200, 272, s.cur, 'dg-volt')}${dgT(200, 290, s.cond, 'dg-sub')}`);
        }
      },
      'pn-junction': {
        title: 'PN 접합 (공핍층과 바이어스)',
        states: [
          { id: 'eq', label: '평형 (전압 없음)', w: 28, e: 44, bat: null, cur: '전류 없음',
            desc: '접합이 만들어지면 p쪽 정공과 n쪽 전자가 서로 확산해 접합 근처에서 만나 사라지고, 이온화된 도펀트(p쪽 −, n쪽 +)만 남은 공핍층이 생긴다. 이 이온들이 만드는 내부 전계가 확산을 막아 평형을 이루고, 전류는 흐르지 않는다.' },
          { id: 'fwd', label: '순방향 바이어스', w: 14, e: 22, bat: 'fwd', cur: '큰 전류가 흐름 (확산 전류)',
            desc: 'p쪽에 +, n쪽에 −를 걸면 외부 전압이 내부 전계(장벽)를 줄인다. 공핍층이 좁아지고, 정공과 전자가 장벽을 넘어 접합을 건너가면서 큰 전류가 흐른다. 전압이 조금만 올라도 전류가 급격히 커진다.' },
          { id: 'rev', label: '역방향 바이어스', w: 50, e: 74, bat: 'rev', cur: '전류 ≈ 0 (아주 작은 역방향 전류)',
            desc: 'p쪽에 −, n쪽에 +를 걸면 외부 전압이 내부 전계를 키워 공핍층이 넓어지고 장벽이 높아진다. 다수 캐리어는 접합을 넘지 못하고, 소수 캐리어가 만드는 아주 작은 역방향 전류만 흐른다.' },
        ],
        svg(s) {
          const L = 200 - s.w, R = 200 + s.w, cols = Math.max(1, Math.round(s.w / 16)), st = s.w / cols;
          const ions = [110, 140, 170].map(y => Array.from({ length: cols }, (_, c) =>
            `${dgT(L + st * (c + .5), y + 5, '−', 'dg-volt')}${dgT(200 + st * (c + .5), y + 5, '+', 'dg-volt')}`).join('')).join('');
          const xs = (a, b) => { const out = []; for (let x = a; x <= b; x += 26) out.push(x); return out; };
          const holes = [110, 140, 170].map((y, i) => dgDots(xs(60 + (i % 2) * 13, L - 10), y, 'h').replace(/cy="[\d.]+"/g, `cy="${y}"`)).join('');
          const elecs = [110, 140, 170].map((y, i) => dgDots(xs(R + 12 + (i % 2) * 13, 336), y, 'e').replace(/cy="[\d.]+"/g, `cy="${y}"`)).join('');
          let bat = '';
          if (s.bat) {
            const f = s.bat === 'fwd';
            bat = `<path class="dg-line" d="M50 190 V240 H188 M350 190 V240 H212"/>
              <path class="dg-line dg-thick" d="M188 ${f ? '226 V254' : '233 V247'}"/><path class="dg-line dg-thick" d="M212 ${f ? '233 V247' : '226 V254'}"/>
              ${dgT(176, 232, f ? '+' : '−', 'dg-volt')}${dgT(224, 232, f ? '−' : '+', 'dg-volt')}`;
          } else bat = '<path class="dg-line" d="M50 190 V240 H350 V190"/>';
          const flow = s.bat === 'fwd' ? dgFlow('M188 240 H50 V97 H350 V240 H212') : '';
          return dgSvg('PN 접합: ' + s.label, `
            <rect class="dg-p" x="40" y="90" width="160" height="100"/><rect class="dg-n" x="200" y="90" width="160" height="100"/>
            <rect class="dg-deplf" x="${L}" y="90" width="${2 * s.w}" height="100"/><path class="dg-depl" d="M${L} 90 V190 M${R} 90 V190"/>
            ${holes}${elecs}${ions}
            ${dgT(60, 80, 'p형', 'dg-sub')}${dgT(340, 80, 'n형', 'dg-sub')}
            ${dgArrow(200 + s.e / 2, 60, 200 - s.e / 2, 60)}${dgT(200, 50, '내부 전계 E', 'dg-sub')}
            <path class="dg-line" d="M${L} 200 V206 M${R} 200 V206 M${L} 203 H${R}"/>${dgT(200, 222, '공핍층', 'dg-sub')}
            ${bat}${flow}
            ${dgT(200, 290, s.cur, 'dg-volt')}`);
        }
      },
      'band-doping': {
        title: '에너지 밴드와 도핑',
        states: [
          { id: 'mat', label: '금속·반도체·절연체',
            desc: '전도는 밴드갭(Eg)이 좌우한다. 금속은 전도대와 가전자대가 겹쳐 전자가 자유롭게 움직이고, 절연체는 갭이 너무 커서 전자가 전도대로 올라가지 못한다. 반도체는 갭이 작아(Si 약 1.1 eV) 온도나 도핑으로 전도를 조절할 수 있다.' },
          { id: 'int', label: '진성 반도체',
            desc: '불순물이 없는 진성 반도체에서는 열에너지로 전자가 가전자대에서 전도대로 올라가며 전자와 정공이 같은 수로 생긴다. 페르미 준위(EF)는 갭의 가운데 근처에 있다.' },
          { id: 'n', label: 'n형 도핑',
            desc: '인(P)이나 비소(As) 같은 도너를 넣으면 전도대 바로 아래에 도너 준위(Ed)가 생겨 전자가 쉽게 전도대로 올라간다. 전자가 많아지고, 페르미 준위가 전도대 쪽으로 올라간다.' },
          { id: 'p', label: 'p형 도핑',
            desc: '붕소(B) 같은 억셉터를 넣으면 가전자대 바로 위에 억셉터 준위(Ea)가 생겨 가전자대의 전자를 받아 간다. 가전자대에 정공이 많아지고, 페르미 준위가 가전자대 쪽으로 내려간다.' },
        ],
        svg(s) {
          if (s.id === 'mat') {
            const col = (cx, name, sub, condY, condH, metal) => `
              <rect class="dg-n" x="${cx - 36}" y="${condY}" width="72" height="${condH}"/><rect class="dg-p" x="${cx - 36}" y="170" width="72" height="50"/>
              ${dgT(cx, 247, name)}${dgT(cx, 265, sub, 'dg-sub')}${metal ? dgDots([cx - 16, cx, cx + 16], 150, 'e') : ''}`;
            return dgSvg('금속·반도체·절연체의 밴드 비교', `
              ${col(80, '금속', '밴드가 겹침', 110, 70, true)}${col(200, '반도체', 'Eg ≈ 1.1 eV (Si)', 100, 42)}${col(320, '절연체', 'Eg ≈ 9 eV (SiO₂)', 38, 52)}
              ${dgT(80, 104, '전도대', 'dg-sub')}${dgT(200, 94, '전도대', 'dg-sub')}${dgT(320, 32, '전도대', 'dg-sub')}
              ${dgT(80, 214, '가전자대', 'dg-sub')}${dgT(200, 214, '가전자대', 'dg-sub')}${dgT(320, 214, '가전자대', 'dg-sub')}
              ${dgArrow(200, 144, 200, 168)}${dgArrow(200, 168, 200, 144)}${dgT(214, 160, 'Eg', 'dg-volt', 'start')}
              ${dgArrow(320, 92, 320, 168)}${dgArrow(320, 168, 320, 92)}${dgT(334, 135, 'Eg', 'dg-volt', 'start')}`);
          }
          const efY = { int: 145, n: 118, p: 172 }[s.id];
          const lvl = s.id === 'n' ? `<path class="dg-depl" d="M150 102 H250"/>${dgT(346, 106, 'Ed', 'dg-sub', 'start')}${dgArrow(180, 100, 180, 86)}${dgArrow(220, 100, 220, 86)}`
            : s.id === 'p' ? `<path class="dg-depl" d="M150 188 H250"/>${dgT(346, 192, 'Ea', 'dg-sub', 'start')}${dgArrow(180, 214, 180, 192)}${dgArrow(220, 214, 220, 192)}` : '';
          const ne = { int: 3, n: 8, p: 1 }[s.id], nh = { int: 3, n: 1, p: 8 }[s.id];
          const xs = (n) => Array.from({ length: n }, (_, i) => 92 + i * (230 / Math.max(1, n - 1)));
          return dgSvg('에너지 밴드: ' + s.label, `
            <rect class="dg-n" x="60" y="40" width="280" height="50"/><rect class="dg-p" x="60" y="200" width="280" height="50"/>
            <path class="dg-line dg-thick" d="M60 90 H340 M60 200 H340"/>
            ${dgT(346, 94, 'Ec', 'dg-sub', 'start')}${dgT(346, 204, 'Ev', 'dg-sub', 'start')}${dgT(120, 58, '전도대', 'dg-sub')}${dgT(120, 242, '가전자대', 'dg-sub')}
            ${dgArrow(72, 96, 72, 194)}${dgArrow(72, 194, 72, 96)}${dgT(84, 140, 'Eg', 'dg-volt', 'start')}
            <path class="dg-depl" d="M100 ${efY} H340" style="stroke:var(--hl-accent);opacity:1"/>${dgT(346, efY + 4, 'EF', 'dg-volt', 'start')}
            ${lvl}${dgDots(xs(ne), 66, 'e')}${dgDots(xs(nh), 224, 'h')}
            ${dgT(200, 280, { int: '전자 수 = 정공 수', n: '전자 ≫ 정공 (다수 캐리어: 전자)', p: '정공 ≫ 전자 (다수 캐리어: 정공)' }[s.id], 'dg-volt')}`);
        }
      },
      'photo-process': {
        title: '포토 공정: 패턴이 옮겨지는 과정',
        states: [
          { id: 'coat', label: '① 감광막 도포',
            desc: '웨이퍼 위의 막(산화막 등) 위에 빛에 반응하는 감광막(포토레지스트, PR)을 얇고 고르게 입힌다. 보통 웨이퍼를 돌려 퍼뜨리는 스핀 코팅을 쓴다.' },
          { id: 'expose', label: '② 노광',
            desc: '회로 패턴이 새겨진 포토마스크를 통해 빛(UV)을 쪼인다. 빛을 받은 감광막은 화학적 성질이 바뀐다. 그림은 빛 받은 부분이 현상액에 녹는 포지티브 PR의 경우이다.' },
          { id: 'develop', label: '③ 현상',
            desc: '현상액으로 씻어내면 빛을 받은 부분의 감광막이 녹아 없어지고, 마스크 패턴과 같은 모양의 감광막만 남는다.' },
          { id: 'etch', label: '④ 식각',
            desc: '감광막이 없는 곳의 막만 식각으로 깎아낸다. 남은 감광막은 식각으로부터 아래 막을 보호하는 마스크 역할을 한다.' },
          { id: 'strip', label: '⑤ 감광막 제거',
            desc: '남은 감광막을 제거하면 마스크의 패턴이 웨이퍼 위의 막에 그대로 옮겨진 상태가 된다. 이 과정을 층마다 되풀이해 회로를 쌓는다.' },
        ],
        svg(s) {
          const blocks = [[30, 100], [140, 200], [240, 310]], gaps = [[100, 140], [200, 240]];
          const R = (x1, x2, y, h, c, extra = '') => `<rect class="${c}" x="${x1}" y="${y}" width="${x2 - x1}" height="${h}" ${extra}/>`;
          const film = s.id === 'etch' || s.id === 'strip' ? blocks.map(b => R(b[0], b[1], 206, 26, 'dg-film')).join('') : R(30, 310, 206, 26, 'dg-film');
          let pr = '', extra = '';
          if (s.id === 'coat') pr = R(30, 310, 176, 30, 'dg-pr');
          if (s.id === 'expose') {
            pr = blocks.map(b => R(b[0], b[1], 176, 30, 'dg-pr')).join('') + gaps.map(g => R(g[0], g[1], 176, 30, 'dg-prx')).join('');
            extra = blocks.map(b => R(b[0], b[1], 120, 14, 'dg-mask')).join('') + dgT(316, 132, '포토마스크', 'dg-sub', 'start') +
              [120, 220].map(x => dgFlow(`M${x} 80 V172`)).join('') + dgT(170, 78, 'UV 빛', 'dg-volt');
          }
          if (s.id === 'develop' || s.id === 'etch') pr = blocks.map(b => R(b[0], b[1], 176, 30, 'dg-pr')).join('');
          if (s.id === 'etch') extra = [120, 220].map(x => dgFlow(`M${x} 130 V204`)).join('') + dgT(170, 126, '식각', 'dg-volt');
          if (s.id === 'coat') extra = '<path d="M170 112 q-7 12 0 17 q7 -5 0 -17 Z" fill="#f472b6"/>' + dgArrow(170, 132, 170, 172) + dgT(170, 98, '감광액을 떨어뜨리고 웨이퍼를 돌림', 'dg-volt');
          if (s.id === 'develop') extra = [120, 220].map(x => dgFlow(`M${x} 120 V172`)).join('') + dgT(170, 108, '현상액으로 빛 받은 부분을 녹여냄', 'dg-volt');
          if (s.id === 'strip') extra = blocks.map(b => `<rect class="dg-depl" x="${b[0]}" y="176" width="${b[1] - b[0]}" height="30"/>`).join('') + dgT(170, 150, '남은 감광막을 벗겨냄(스트립)', 'dg-volt');
          const prLabel = s.id === 'strip' ? '' : dgT(316, 196, '감광막(PR)', 'dg-sub', 'start');
          return dgSvg('포토 공정: ' + s.label, `
            ${R(30, 310, 232, 30, 'dg-fsub')}${film}${pr}${extra}
            ${prLabel}${dgT(316, 223, '막(산화막 등)', 'dg-sub', 'start')}${dgT(316, 252, '웨이퍼(Si)', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 55 400 245');
        }
      },
      'etch-profile': {
        title: '식각 프로파일',
        states: [
          { id: 'iso', label: '등방성 식각',
            desc: '습식 식각처럼 방향성이 없는 식각은 깊이 방향과 옆 방향으로 비슷한 속도로 진행된다. 마스크 아래까지 파고드는 언더컷이 생겨 미세한 패턴을 만들기 어렵다.' },
          { id: 'aniso', label: '이방성 식각',
            desc: '건식(플라즈마) 식각은 이온이 위에서 아래로 가속되어 부딪히기 때문에 주로 수직 방향으로 식각된다. 마스크 모양이 거의 그대로 전사되어 미세 패턴에 적합하다.' },
          { id: 'bowing', label: '보잉(Bowing)',
            desc: '깊은 홀이나 트렌치에서는 이온이 마스크 모서리나 측벽에서 산란·반사되어 측벽 중간을 때릴 수 있다. 그러면 측벽 중간이 바깥으로 불룩해지는 보잉이 생긴다.' },
          { id: 'lowsel', label: '낮은 선택비',
            desc: '식각 선택비는 식각할 막과 마스크·아래층의 식각 속도 비이다. 선택비가 낮으면 마스크가 빨리 닳고, 막이 뚫린 뒤에도 아래층이 함께 깎인다.' },
        ],
        svg(s) {
          const cav = { iso: '<path class="dg-void" d="M95 125 A75 75 0 0 0 245 125 Z"/>',
            aniso: '<rect class="dg-void" x="140" y="125" width="60" height="100"/>',
            bowing: '<path class="dg-void" d="M140 125 C140 142 126 152 126 170 C126 190 145 198 146 225 H194 C195 198 214 190 214 170 C214 152 200 142 200 125 Z"/>',
            lowsel: '<rect class="dg-void" x="140" y="125" width="60" height="125"/>' }[s.id];
          const mTop = s.id === 'lowsel' ? 119 : 105, mH = s.id === 'lowsel' ? 6 : 20;
          const ghost = s.id === 'lowsel' ? '<path class="dg-depl" d="M30 105 H140 V125 M200 125 V105 H310"/>' : '';
          const arrows = s.id === 'iso'
            ? `${dgArrow(150, 150, 108, 150)}${dgArrow(190, 150, 232, 150)}${dgArrow(170, 168, 170, 190)}${dgT(170, 88, '모든 방향으로 식각', 'dg-volt')}`
            : [150, 170, 190].map(x => dgArrow(x, 62, x, 100)).join('') + dgT(170, 54, '이온 (수직 입사)', 'dg-volt');
          return dgSvg('식각 프로파일: ' + s.label, `
            <rect class="dg-fsub" x="30" y="235" width="280" height="30"/><rect class="dg-film" x="30" y="125" width="280" height="110"/>
            ${cav}${ghost}
            <rect class="dg-mask" x="30" y="${mTop}" width="110" height="${mH}"/><rect class="dg-mask" x="200" y="${mTop}" width="110" height="${mH}"/>
            ${arrows}
            ${dgT(316, 118, '마스크', 'dg-sub', 'start')}${dgT(316, 185, '식각할 막', 'dg-sub', 'start')}${dgT(316, 254, '아래층', 'dg-sub', 'start')}
            ${dgT(200, 288, s.label, 'dg-volt')}`);
        }
      },
      'step-coverage': {
        title: '박막 증착과 단차 피복성',
        states: [
          { id: 'pvd', label: 'PVD (스퍼터링)', t: 26, sd: 6, b: 12, o: 16, q: '단차 피복성: 낮음', src: 'straight',
            desc: '스퍼터링으로 튀어나온 원자가 주로 위에서 직선으로 날아와 쌓인다. 상단과 홈 입구 모서리에는 막이 두껍고, 측벽과 바닥은 얇다. 입구가 좁아지는 오버행이 생겨 깊은 홈에는 불리하다.' },
          { id: 'cvd', label: 'CVD', t: 20, sd: 14, b: 16, o: 4, q: '단차 피복성: 중간', src: 'diffuse',
            desc: '기체가 표면에서 반응해 막이 생긴다. 기체가 홈 속으로 퍼져 들어가므로 PVD보다 측벽과 바닥에도 잘 쌓인다. 다만 입구 쪽이 조금 더 두꺼워질 수 있다.' },
          { id: 'ald', label: 'ALD', t: 14, sd: 14, b: 14, o: 0, q: '단차 피복성: 거의 100% (균일)', src: 'ald',
            desc: '전구체를 번갈아 넣어 표면에 한 층씩 흡착·반응시키는 방식이다. 표면 반응이 포화되면 멈추는 자기 제한 성장이라서 상단·측벽·바닥 두께가 거의 같은 균일한 막(conformal)이 된다. 대신 성장 속도는 느리다.' },
        ],
        svg(s) {
          const R = (x, y, w, h, c = 'dg-film') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
          const src = s.src === 'straight' ? [80, 125, 170, 215, 260].map(x => dgArrow(x, 40, x, 82)).join('') + dgT(170, 30, '원자 (직진 입사)', 'dg-volt')
            : s.src === 'diffuse' ? [[90, 40, 110, 84], [150, 40, 160, 84], [200, 40, 180, 84], [250, 40, 232, 84]].map(a => dgArrow(...a)).join('') + dgT(170, 30, '반응 기체 (확산)', 'dg-volt')
            : dgT(170, 30, '전구체 A → 퍼지 → 전구체 B → 퍼지 (반복)', 'dg-volt');
          const over = s.o ? `<rect class="dg-film" x="130" y="${110 - s.t}" width="${s.o}" height="${s.t * 1.5}" rx="4"/><rect class="dg-film" x="${210 - s.o}" y="${110 - s.t}" width="${s.o}" height="${s.t * 1.5}" rx="4"/>` : '';
          return dgSvg('박막 증착: ' + s.label, `
            <path class="dg-fsub" d="M30 110 H130 V230 H210 V110 H310 V270 H30 Z"/>
            ${R(30, 110 - s.t, 100, s.t)}${R(210, 110 - s.t, 100, s.t)}${R(130, 110, s.sd, 120)}${R(210 - s.sd, 110, s.sd, 120)}${R(130, 230 - s.b, 80, s.b)}${over}
            ${src}
            ${dgT(316, 104, '상단', 'dg-sub', 'start')}${s.o > 8 ? dgT(316, 124, '오버행', 'dg-sub', 'start') : ''}${dgT(316, 170, '측벽', 'dg-sub', 'start')}${dgT(316, 250, '바닥', 'dg-sub', 'start')}
            ${dgT(170, 288, s.q, 'dg-volt')}`);
        }
      },
      'channel-length-mod': {
        title: '채널 길이 변조',
        states: [
          { id: 'lin', label: '선형 영역', pin: null, q: 'V_DS가 작음 · 채널이 소스에서 드레인까지 이어짐',
            desc: 'V_DS가 작으면 게이트 아래 채널이 소스에서 드레인까지 거의 균일하게 이어지고, 전류는 V_DS에 거의 비례해 늘어난다.' },
          { id: 'sat', label: '핀치오프 (포화 시작)', pin: 246, q: 'V_DS = V_GS − V_th · 드레인 쪽 끝에서 채널이 끊김',
            desc: 'V_DS가 V_GS − V_th에 이르면 드레인 쪽 끝에서 게이트와 드레인 사이 전압차가 문턱 전압만큼으로 줄어 채널이 사라진다(핀치오프). 이때부터 전류가 포화된다.' },
          { id: 'clm', label: '채널 길이 변조', pin: 214, q: 'V_DS > V_GS − V_th · 핀치오프점이 소스 쪽으로 이동',
            desc: 'V_DS를 더 올리면 핀치오프점이 소스 쪽으로 밀려나 채널이 끊기는 구간(공핍 영역)이 길어지고, 전류가 흐르는 유효 채널 길이는 L에서 L − ΔL로 짧아진다. 전류는 유효 채널 길이에 반비례하므로 포화 영역에서도 V_DS가 오르면 전류가 조금씩 증가한다. 채널이 짧은 소자일수록 ΔL/L이 커서 영향이 크다.' },
        ],
        svg(s) {
          const S = 150, D = 250, p = s.pin, y = 110;
          const ch = p === null ? `<path class="dg-ch" d="M${S} ${y} H${D} V${y + 9} H${S} Z"/>` : `<path class="dg-ch" d="M${S} ${y} H${p} L${p - 2} ${y + 3} L${S} ${y + 10} Z"/>`;
          const clm = s.id === 'clm';
          const depl = p !== null ? `<rect class="dg-deplf" x="${p}" y="${y}" width="${D + 10 - p}" height="44"/><path class="dg-depl" d="M${p} ${y} V${y + 44} H${D + 10}"/>` : '';
          const flowEnd = p === null ? D : D + 30;
          const bot = clm
            ? `${dgArrow(S + 2, 226, p, 226)}${dgArrow(p, 226, S + 2, 226)}${dgT((S + p) / 2, 244, "유효 길이 L′", 'dg-volt')}${dgArrow(p + 2, 226, D + 10, 226)}${dgArrow(D + 10, 226, p + 2, 226)}${dgT((p + D + 10) / 2, 244, 'ΔL', 'dg-volt')}`
            : '';
          return dgSvg('채널 길이 변조: ' + s.label, `
            <rect class="dg-p" x="50" y="${y}" width="300" height="100"/>
            <rect class="dg-n" x="90" y="${y}" width="${S - 90}" height="44"/><rect class="dg-n" x="${D}" y="${y}" width="${340 - D}" height="44"/>
            ${depl}${ch}
            <rect class="dg-ox" x="${S}" y="${y - 8}" width="${D - S}" height="8"/><rect class="dg-met" x="${S}" y="70" width="${D - S}" height="${y - 8 - 70}"/>
            ${dgFlow(`M${S - 40} ${y + 5} H${flowEnd}`)}
            ${dgT(200, 62, '게이트', 'dg-sub')}${dgT(120, y + 28, 'n+ 소스', 'dg-sub')}${dgT(295, y + 28, 'n+ 드레인', 'dg-sub')}${dgT(120, y + 78, 'p형 기판', 'dg-sub')}
            ${p === null ? '' : `<path class="dg-line" d="M${p} ${y + 8} V${y + 60}" style="stroke-dasharray:3 3"/>` + dgT(p, y + 74, '핀치오프점', 'dg-volt')}
            ${bot || `${dgArrow(S + 2, 226, D - 2, 226)}${dgArrow(D - 2, 226, S + 2, 226)}${dgT(200, 244, '채널 길이 L', 'dg-sub')}`}
            ${dgT(200, 280, s.q, 'dg-volt')}`);
        }
      },
      'gate-oxide': {
        title: '게이트 산화막과 누설 전류',
        states: [
          { id: 'thick', label: '두꺼운 SiO₂', t: 30, leak: 0, e: 2, q: '게이트 제어 약함 · 누설 전류 거의 없음',
            desc: '산화막이 두꺼우면 게이트 전압이 채널에 약하게 전해져 같은 전압으로 모을 수 있는 채널 전하(반전층 전하)가 적다. 대신 전자가 산화막을 뚫고 새는 누설은 거의 없다.' },
          { id: 'thin', label: '얇은 SiO₂ (약 1 nm)', t: 8, leak: 3, e: 6, q: '게이트 제어 강함 · 터널링 누설 전류 큼',
            desc: '소자를 줄이며 산화막을 아주 얇게 하면 게이트가 채널을 강하게 제어한다. 하지만 두께가 1 nm 안팎이 되면 전자가 양자역학적 터널링으로 산화막을 직접 통과해 게이트 누설 전류가 크게 늘어난다.' },
          { id: 'highk', label: 'High-k + 금속 게이트', t: 22, leak: 1, e: 6, hk: true, q: '전기적 두께(EOT)는 얇게 · 물리 두께는 두껍게',
            desc: '하프늄 산화물(HfO₂) 같은 High-k 물질은 유전율이 SiO₂(약 3.9)보다 훨씬 높아서, 물리적으로 더 두껍게 만들어도 SiO₂ 얇은 막과 같은 게이트 제어력(같은 EOT)을 낸다. 두꺼운 만큼 터널링 누설이 크게 줄어든다. 2000년대 후반 양산 공정부터 금속 게이트와 함께 쓰이기 시작했다.' },
        ],
        svg(s) {
          const y0 = 98, t = s.t, yb = y0 + t;
          const leak = [0, 1, 2].slice(0, s.leak).map(i => dgFlow(`M${150 + i * 50} ${yb + 24} V${y0 - 6}`, true)).join('');
          const el = dgDots(Array.from({ length: s.e }, (_, i) => 100 + i * 40), yb + 30, 'e').replace(/cy="/g, 'cy="');
          return dgSvg('게이트 산화막: ' + s.label, `
            <rect class="dg-met" x="70" y="56" width="240" height="${y0 - 56}"/>
            <rect class="${s.hk ? 'dg-hk' : 'dg-ox'}" x="70" y="${y0}" width="240" height="${t}"/>
            <rect class="dg-si" x="70" y="${yb}" width="240" height="${250 - yb}"/>
            ${leak}${el}
            ${dgT(316, 82, '게이트', 'dg-sub', 'start')}${dgT(316, y0 + t / 2 + 4, s.hk ? 'High-k 막' : '산화막', 'dg-sub', 'start')}${dgT(316, yb + 40, '채널(Si)', 'dg-sub', 'start')}
            ${dgArrow(52, y0 + t / 2, 52, y0)}${dgArrow(52, y0 + t / 2, 52, yb)}${dgT(46, y0 + t / 2 + 4, '두께', 'dg-sub', 'end')}
            ${dgT(200, 280, s.q, 'dg-volt')}`);
        }
      },
      'cvd-reactor': {
        title: 'CVD 반응 과정',
        states: [
          { id: 'feed', label: '① 기체 공급', film: 0, ads: 0, by: 0, out: false, q: '반응 기체가 위에서 웨이퍼로 공급됨',
            desc: '반응 기체(전구체)를 샤워헤드로 챔버에 넣는다. 예를 들어 실리콘 산화막은 SiH₄나 TEOS 같은 실리콘 원료와 산소 계열 기체를 쓴다. 기체는 웨이퍼 위의 얇은 경계층을 지나 표면으로 확산한다.' },
          { id: 'ads', label: '② 표면 흡착', film: 0, ads: 1, by: 0, out: false, q: '기체 분자가 가열된 웨이퍼 표면에 달라붙음',
            desc: '가열된 웨이퍼 표면에 기체 분자가 달라붙는다(흡착). 표면의 온도가 반응에 필요한 에너지를 준다. 플라즈마를 쓰는 PECVD는 플라즈마로 기체를 활성화해서 더 낮은 온도에서도 반응시킨다.' },
          { id: 'rxn', label: '③ 표면 반응·막 성장', film: 10, ads: 0, by: 1, out: false, q: '표면에서 반응해 고체 막이 쌓이고 부산물이 생김',
            desc: '흡착한 분자들이 표면에서 화학 반응을 일으켜 고체 막이 되어 쌓인다. 이 반응에서 막이 되지 않는 부산물(기체)도 함께 생긴다. 반응이 표면에서 일어나기 때문에 PVD보다 홈 안쪽에도 막이 비교적 잘 입혀진다.' },
          { id: 'exh', label: '④ 부산물 배출', film: 16, ads: 0, by: 1, out: true, q: '부산물과 남은 기체는 펌프로 배기',
            desc: '반응 부산물과 쓰고 남은 기체는 진공 펌프로 챔버 밖으로 빼낸다. 부산물이 막 속에 남으면 불순물이 되므로 잘 배출해야 한다. 이 과정이 반복되며 막이 계속 두꺼워진다.' },
        ],
        svg(s) {
          const wy = 200, fh = s.film;
          const gas = s.id === 'feed' ? [150, 200, 250].map(x => dgArrow(x, 82, x, 150)).join('') + dgT(200, 56, '반응 기체', 'dg-volt') : '';
          const ads = s.ads ? [140, 170, 200, 230, 260].map(x => `<circle cx="${x}" cy="${wy - 6}" r="5" fill="#f59e0b"/>`).join('') : '';
          const by = s.by && !s.out ? [150, 210, 260].map(x => `<circle cx="${x}" cy="${wy - fh - 22}" r="4.5" fill="none" stroke="#f87171" stroke-width="2"/>${dgArrow(x, wy - fh - 30, x, wy - fh - 56)}`).join('') : '';
          const out = s.out ? [150, 190].map(y0 => dgArrow(150, wy - fh - 26 - (y0 - 150) / 2, 336, wy - fh - 26 - (y0 - 150) / 2)).join('') + dgT(342, wy - fh - 20, '배기', 'dg-sub', 'start') : '';
          return dgSvg('CVD: ' + s.label, `
            <rect class="dg-fsub" x="46" y="52" width="308" height="214" rx="6" style="fill-opacity:.04"/>
            <path class="dg-line" d="M110 78 H290"/>${[130, 160, 190, 220, 250, 270].map(x => `<circle cx="${x}" cy="78" r="2" fill="currentColor"/>`).join('')}
            ${dgT(66, 74, '샤워헤드', 'dg-sub', 'start')}
            <rect class="dg-heat" x="100" y="${wy + 10}" width="200" height="16"/>${dgT(66, wy + 22, '히터', 'dg-sub', 'start')}
            <rect class="dg-si" x="110" y="${wy}" width="180" height="10"/>
            ${fh ? `<rect class="dg-film" x="110" y="${wy - fh}" width="180" height="${fh}"/>` : ''}
            ${gas}${ads}${by}${out}
            ${dgT(200, 284, s.q, 'dg-volt')}`);
        }
      },
      'ald-cycle': {
        title: 'ALD 한 사이클',
        states: [
          { id: 'a', label: '① 전구체 A 주입', a: 'ads', film: false, purge: false, q: '표면의 자리가 모두 차면 흡착이 멈춤 (자기 제한)',
            desc: '첫 번째 전구체 A를 넣으면 표면의 빈 자리에 한 층만 달라붙는다. 표면이 가득 차면 더 이상 붙지 않으므로, 넣는 양이 많아도 한 층에서 멈춘다. 이것이 ALD의 자기 제한 성질이다.' },
          { id: 'p1', label: '② 퍼지', a: 'ads', film: false, purge: true, q: '남은 A는 불활성 기체로 씻어냄',
            desc: '불활성 기체로 챔버를 씻어 표면에 붙지 않은 A를 내보낸다. 표면에 달라붙은 한 층만 남는다. A와 B가 챔버 안에서 섞이지 않게 해서 기체 상태의 반응(CVD처럼 되는 것)을 막는다.' },
          { id: 'b', label: '③ 반응물 B 주입', a: 'rxn', film: true, purge: false, q: 'B가 A 층과 반응해 막 한 층이 생김',
            desc: '두 번째 반응물 B(예: 물, 오존, 플라즈마)를 넣으면 표면의 A 층과 반응해 원하는 박막 한 층이 만들어진다. 이 반응도 표면의 A가 다 쓰이면 멈춘다.' },
          { id: 'p2', label: '④ 퍼지', a: 'none', film: true, purge: true, q: '1사이클 끝 · 원자층 한 층 성장 (보통 0.1 nm 안팎)',
            desc: '남은 B와 부산물을 다시 씻어낸다. 한 사이클에 보통 0.1 nm(1 Å) 안팎의 막이 자란다. 이 사이클을 반복하는 횟수로 두께를 정확히 조절한다. 대신 성장 속도는 느리다.' },
        ],
        svg(s) {
          const sy = 214, X = [100, 140, 180, 220, 260, 300];
          const ads = s.a === 'ads' ? X.map(x => `<circle cx="${x}" cy="${sy - 7}" r="7" fill="#f59e0b"/>`).join('') : s.a === 'rxn' ? X.map(x => `<circle cx="${x}" cy="${sy - 7}" r="7" fill="#f59e0b" fill-opacity=".45"/>`).join('') : '';
          const feedA = s.id === 'a' ? [120, 200, 280].map(x => `<circle cx="${x}" cy="110" r="7" fill="#f59e0b"/>${dgArrow(x, 122, x, 162)}`).join('') + dgT(200, 78, '전구체 A', 'dg-volt') : '';
          const feedB = s.id === 'b' ? [120, 200, 280].map(x => `<circle cx="${x}" cy="110" r="7" fill="#60a5fa"/>${dgArrow(x, 122, x, 162)}`).join('') + dgT(200, 78, '반응물 B', 'dg-volt') : '';
          const purge = s.purge ? [110, 140, 170].map(y => dgArrow(70, y, 330, y)).join('') + dgT(200, 90, '불활성 기체로 퍼지', 'dg-volt') : '';
          const newf = s.film ? `<rect class="dg-film" x="80" y="${sy - 12}" width="240" height="12"/>` : '';
          return dgSvg('ALD: ' + s.label, `
            <rect class="dg-fsub" x="60" y="${sy + 24}" width="280" height="28"/>
            <rect class="dg-film" x="80" y="${sy + 0 + (s.film ? 0 : 0)}" width="240" height="24" style="fill-opacity:.25"/>
            ${newf ? '' : ''}${s.film ? `<rect class="dg-film" x="80" y="${sy - 12}" width="240" height="12"/>` : ''}
            ${ads}${feedA}${feedB}${purge}
            ${dgT(346, sy + 10, '이전 사이클의 막', 'dg-sub', 'start')}${dgT(346, sy + 42, '기판', 'dg-sub', 'start')}
            ${dgT(200, 284, s.q, 'dg-volt')}`);
        }
      },
      'plasma-etch': {
        title: '플라즈마 식각',
        states: [
          { id: 'gen', label: '① 플라즈마 생성', q: '기체 → 이온 · 전자 · 라디칼', depth: 0, acc: false,
            desc: '식각 기체에 RF 전력을 걸면 기체가 전자와 이온, 반응성이 큰 라디칼(중성 조각)이 섞인 플라즈마가 된다. 전체적으로는 중성이지만 이온과 라디칼이 식각의 재료가 된다.' },
          { id: 'acc', label: '② 이온 가속', q: '바이어스 전압이 이온을 수직으로 가속', depth: 0, acc: true,
            desc: '웨이퍼 쪽에 건 바이어스 전압이 플라즈마와 웨이퍼 사이(쉬스)에 전기장을 만든다. 양이온은 이 전기장에서 웨이퍼 표면에 수직으로 가속되어 부딪힌다. 이 방향성이 이방성 식각의 이유다.' },
          { id: 'etch', label: '③ 식각 진행', q: '바닥: 이온 충돌 + 화학 반응 · 측벽: 보호막', depth: 30, acc: true,
            desc: '홈 바닥에서는 이온 충돌이 결합을 끊고 라디칼이 반응해 휘발성 부산물이 만들어져 막이 깎인다. 측벽에는 이온이 거의 닿지 않고 보호막(폴리머)이 쌓여 옆으로는 식각되지 않는다. 그래서 마스크 모양대로 수직으로 파들어간다. 부산물은 펌프로 배기한다.' },
        ],
        svg(s) {
          const rnd = (n, a, b) => Array.from({ length: n }, (_, i) => a + ((i * 53 + 17) % 100) / 100 * (b - a));
          const xs = [96, 130, 164, 198, 232, 266, 300];
          const plasma = xs.map((x, i) => {
            const y = 84 + (i * 37) % 46, k = i % 3;
            return k === 0 ? `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="#f87171" stroke-width="2"/>` : k === 1 ? `<circle cx="${x}" cy="${y}" r="3" fill="#60a5fa"/>` : `<circle cx="${x}" cy="${y}" r="4.5" fill="#f59e0b"/>`;
          }).join('');
          const acc = s.acc ? [176, 200, 224].map(x => dgArrow(x, 146, x, 184 + (s.depth ? 18 : 0))).join('') : '';
          const side = s.depth ? `<path class="dg-hlp" d="M160 196 V${196 + s.depth} M240 196 V${196 + s.depth}"/>` : '';
          return dgSvg('플라즈마 식각: ' + s.label, `
            <rect class="dg-mask" x="80" y="44" width="240" height="6"/>${dgT(330, 52, 'RF', 'dg-volt', 'start')}
            <rect class="dg-deplf" x="80" y="58" width="240" height="84" rx="10"/><path class="dg-depl" d="M80 142 H320"/>
            ${plasma}${dgT(330, 100, '플라즈마', 'dg-sub', 'start')}${dgT(330, 164, '쉬스', 'dg-sub', 'start')}
            ${acc}
            <rect class="dg-fsub" x="110" y="236" width="180" height="26"/>
            <rect class="dg-film" x="110" y="196" width="180" height="40"/>
            ${s.depth ? `<rect class="dg-void" x="160" y="196" width="80" height="${s.depth}"/>` : ''}
            <rect class="dg-mask" x="110" y="188" width="50" height="8"/><rect class="dg-mask" x="240" y="188" width="50" height="8"/>
            ${side}${s.depth ? dgArrow(190, 150, 190, 196) : ''}
            ${dgT(298, 224, '식각할 막', 'dg-sub', 'start')}
            ${dgT(200, 284, s.q, 'dg-volt')}`);
        }
      },
      'resolution-dof': {
        title: '해상도와 초점 심도',
        states: [
          { id: 'base', label: '기준', hw: 56, d: 22, r: 30, per: 26, q1: '해상도 R = k₁ · λ / NA', q2: '초점 심도 DOF = k₂ · λ / NA²',
            desc: '노광 장비의 해상도(만들 수 있는 최소 선폭) R은 빛의 파장 λ에 비례하고 렌즈의 개구수 NA에 반비례한다. 초점 심도(DOF)는 웨이퍼가 초점에서 위아래로 벗어나도 패턴이 선명하게 찍히는 범위로, 클수록 공정이 안정적이다.' },
          { id: 'na', label: 'NA를 키우면', hw: 86, d: 10, r: 20, per: 26, q1: '해상도 좋아짐 (R 작아짐)', q2: '초점 심도는 NA²에 반비례해 크게 줄어듦',
            desc: 'NA는 렌즈가 빛을 모으는 각도에 해당한다. NA를 키우면 R이 작아져 더 가는 선폭을 만들 수 있다. 하지만 DOF는 NA의 제곱에 반비례하므로 크게 줄어, 웨이퍼 평탄도와 초점 제어가 훨씬 까다로워진다.' },
          { id: 'lam', label: '파장을 줄이면', hw: 56, d: 15, r: 21, per: 15, q1: '해상도 좋아짐 (R 작아짐)', q2: '초점 심도도 λ에 비례해 줄어듦',
            desc: '파장 λ를 줄이면 R이 작아진다. 이것이 노광 광원을 KrF, ArF, EUV로 바꿔 온 이유다. DOF도 λ에 비례하므로 같이 줄어든다. 다만 EUV는 NA가 작은 렌즈로도 충분한 해상도를 얻을 수 있어 NA 증가의 부담을 덜 수 있다.' },
        ],
        svg(s) {
          const fy = 190, hw = s.hw;
          const wave = (() => { let d = 'M110 40'; for (let x = 110; x <= 290; x += 3) d += ` L${x} ${(36 + 7 * Math.sin((x - 110) / s.per * Math.PI * 2)).toFixed(1)}`; return `<path class="dg-line" d="${d}" style="stroke-width:1.6"/>`; })();
          return dgSvg('해상도와 초점 심도: ' + s.label, `
            ${wave}${dgT(330, 40, '빛 (파장 λ)', 'dg-sub', 'start')}
            <path class="dg-line" d="M${200 - 70} 86 Q200 66 ${200 + 70} 86 Q200 106 ${200 - 70} 86 Z" style="fill:currentColor;fill-opacity:.12"/>${dgT(330, 90, '렌즈', 'dg-sub', 'start')}
            <path class="dg-line" d="M${200 - hw} 96 L200 ${fy} L${200 + hw} 96" style="stroke-width:1.6;stroke:var(--hl-accent)"/>
            <rect class="dg-fsub" x="70" y="${fy}" width="260" height="30"/><path class="dg-line" d="M70 ${fy} H330"/>
            <path class="dg-depl" d="M${200 - 76} ${fy - s.d} H${200 + 76} M${200 - 76} ${fy + s.d} H${200 + 76}"/>
            ${dgArrow(296, fy, 296, fy - s.d)}${dgArrow(296, fy, 296, fy + s.d)}${dgT(306, fy - 28, '초점 심도', 'dg-sub', 'start')}
            <rect class="dg-pr" x="${200 - s.r / 2}" y="${fy - 8}" width="${s.r}" height="8"/>${dgT(200, fy + 48, '↑ 찍히는 선폭', 'dg-sub')}
            ${dgT(200, 270, s.q1, 'dg-volt')}${dgT(200, 288, s.q2, 'dg-volt')}`);
        }
      },
      'tsv-process': {
        title: 'TSV 형성 과정',
        states: [
          { id: 'etch', label: '① TSV 홀 식각', q: '깊은 반응성 이온 식각(DRIE)으로 깊은 구멍을 팜',
            desc: '실리콘에 칩을 수직으로 관통할 구멍을 판다. 구멍이 가늘고 깊어서 식각과 측벽 보호를 번갈아 하는 보슈(Bosch) 방식의 깊은 반응성 이온 식각(DRIE)을 주로 쓴다.' },
          { id: 'liner', label: '② 절연막·배리어·시드', q: '절연막(SiO₂) → 배리어(Ta/TaN) → 구리 시드',
            desc: '구멍 안쪽에 먼저 절연막(SiO₂)을 입혀 구리가 실리콘과 전기적으로 닿지 않게 한다. 그 위에 구리가 퍼지는 것을 막는 배리어(Ta, TaN 등)와 도금용 구리 시드층을 얇게 입힌다.' },
          { id: 'fill', label: '③ 구리 충진 + CMP', q: '전기도금으로 구리를 채우고 CMP로 윗면 평탄화',
            desc: '시드층을 전극으로 삼아 구리를 전기도금해서 구멍을 채운다. 위로 넘친 구리는 CMP로 깎아 평탄하게 만든다. 이렇게 하면 실리콘 안에 구리 기둥이 세워진다.' },
          { id: 'thin', label: '④ 웨이퍼 박화·후면 노출', q: '뒷면을 갈아 내어 구리 기둥 끝을 드러냄',
            desc: '웨이퍼 뒷면을 연삭(백그라인딩)하고 연마해서 실리콘을 얇게 만들면 구리 기둥의 끝이 뒷면으로 드러난다. 이제 앞면과 뒷면이 구리 기둥으로 연결되어, 칩을 위아래로 쌓아 신호와 전력을 통과시킬 수 있다.' },
        ],
        svg(s) {
          const thin = s.id === 'thin', y1 = 92, y2 = thin ? 206 : 262;
          const hole = `x="180" y="${y1}" width="40" height="${150}"`;
          const lin = s.id === 'liner' ? `<path class="dg-line dg-hl" d="M180 ${y1} V242 H220 V${y1}"/><path class="dg-line" style="stroke:#a78bfa" d="M184 ${y1} V238 H216 V${y1}"/>` : '';
          const cu = s.id === 'fill' || thin ? `<rect class="dg-cu" x="180" y="${y1}" width="40" height="${thin ? 118 : 150}"/>` : '';
          const cut = thin ? `<rect class="dg-deplf" x="60" y="206" width="280" height="56"/><path class="dg-depl" d="M60 206 H340"/>${dgT(200, 236, '연삭으로 제거', 'dg-sub')}` : '';
          return dgSvg('TSV: ' + s.label, `
            <rect class="dg-ox" x="60" y="72" width="280" height="20"/>${dgT(346, 86, '배선층', 'dg-sub', 'start')}
            <rect class="dg-si" x="60" y="${y1}" width="280" height="${y2 - y1}"/>${dgT(346, 150, '실리콘', 'dg-sub', 'start')}
            ${s.id === 'etch' || s.id === 'liner' ? `<rect class="dg-void" ${hole}/>` : ''}
            ${lin}${cu}${cut}
            ${s.id === 'etch' ? dgArrow(200, 54, 200, 90) + dgT(200, 46, '식각 이온', 'dg-volt') : ''}
            ${dgT(200, 284, s.q, 'dg-volt')}`);
        }
      },
      'damascene': {
        title: '구리 다마신 공정',
        states: [
          { id: 'trench', label: '① 홈 만들기',
            desc: '구리는 건식 식각으로 깎기 어려워서, 먼저 절연막에 배선 모양의 홈(트렌치)을 파는 방식을 쓴다. 이것이 다마신 공정의 출발점이다.' },
          { id: 'barrier', label: '② 배리어·시드층',
            desc: '홈 안쪽과 표면 전체에 배리어 금속(Ta, TaN 등)과 얇은 구리 시드층을 입힌다. 배리어는 구리가 절연막과 실리콘 속으로 퍼져 소자를 망치는 것을 막는다.' },
          { id: 'plate', label: '③ 구리 전기도금',
            desc: '시드층을 전극으로 삼아 구리를 전기도금하면 홈이 구리로 채워지고, 표면에도 구리가 넘치게 쌓인다.' },
          { id: 'cmp', label: '④ CMP 평탄화',
            desc: '화학적 기계 연마(CMP)로 표면에 넘친 구리와 배리어를 깎아내면 홈 안의 구리만 남아 배선이 된다. 표면이 평탄해져 다음 층을 쌓기 좋다.' },
        ],
        svg(s) {
          const dielec = '<path class="dg-ox" d="M30 130 H130 V190 H210 V130 H310 V250 H30 Z"/>';
          let layers = '';
          if (s.id === 'barrier') layers = '<path class="dg-bar" d="M30 128 H130 V188 H210 V128 H310"/>';
          if (s.id === 'plate') layers = '<rect class="dg-cu" x="30" y="104" width="280" height="22"/><rect class="dg-cu" x="132" y="126" width="76" height="62"/><path class="dg-bar" d="M30 128 H130 V188 H210 V128 H310"/>';
          if (s.id === 'cmp') layers = '<rect class="dg-cu" x="132" y="130" width="76" height="58"/><path class="dg-bar" d="M130 130 V190 H210 V130"/>' + dgArrow(250, 100, 290, 100) + dgArrow(290, 100, 250, 100) + dgT(270, 90, 'CMP 연마', 'dg-volt');
          return dgSvg('구리 다마신: ' + s.label, `
            <rect class="dg-fsub" x="30" y="250" width="280" height="20"/>${dielec}${layers}
            ${dgT(316, 215, '절연막', 'dg-sub', 'start')}${dgT(316, 264, '하부층', 'dg-sub', 'start')}
            ${s.id !== 'trench' ? dgT(316, 192, '배리어', 'dg-sub', 'start') : ''}${s.id === 'plate' || s.id === 'cmp' ? dgT(316, s.id === 'plate' ? 118 : 160, '구리', 'dg-sub', 'start') : ''}
            ${dgT(170, 288, s.label, 'dg-volt')}`, '0 80 400 220');
        }
      },
      'finfet-gaa': {
        title: '게이트가 채널을 감싸는 방식',
        states: [
          { id: 'planar', label: '평면(Planar)', sides: '1면',
            desc: '평면 구조에서는 게이트가 채널의 위쪽 한 면만 덮는다. 채널이 짧아지면 드레인 쪽 전계가 게이트를 거치지 않고 채널에 영향을 주어, 꺼진 상태에서도 누설 전류가 커진다.' },
          { id: 'fin', label: 'FinFET', sides: '3면',
            desc: 'FinFET은 채널을 얇게 세운 핀(Fin) 모양으로 만들고, 게이트가 위와 양옆 세 면을 감싼다. 게이트의 채널 제어력이 좋아져 누설이 줄고 단채널 효과가 억제된다.' },
          { id: 'gaa', label: 'GAA 나노시트', sides: '4면(사방)',
            desc: 'GAA(Gate-All-Around)는 가로로 쌓은 나노시트 채널을 게이트가 네 면 모두 감싼다. 제어력이 가장 좋고, 시트의 폭과 개수로 구동 전류를 조절할 수 있다.' },
        ],
        svg(s) {
          let body = '';
          if (s.id === 'planar') body = `
            <rect class="dg-fsub" x="30" y="200" width="280" height="62"/>
            <rect class="dg-met" x="120" y="150" width="100" height="40"/><rect class="dg-ox" x="120" y="190" width="100" height="8"/>
            <path class="dg-line dg-hl" d="M120 200 H220"/>
            ${dgT(316, 175, '게이트', 'dg-sub', 'start')}${dgT(316, 196, '산화막', 'dg-sub', 'start')}${dgT(316, 235, '기판(채널은 표면)', 'dg-sub', 'start')}
            ${dgArrow(170, 132, 170, 146)}${dgT(170, 124, '게이트가 위에서만', 'dg-volt')}`;
          if (s.id === 'fin') body = `
            <rect class="dg-fsub" x="30" y="236" width="280" height="26"/>
            <rect class="dg-met" x="126" y="106" width="88" height="130"/><rect class="dg-ox" x="140" y="120" width="60" height="116"/>
            <rect class="dg-si" x="146" y="126" width="48" height="110"/>
            <path class="dg-line dg-hl" d="M146 236 V126 H194 V236"/>
            ${dgT(316, 150, '게이트', 'dg-sub', 'start')}${dgT(316, 175, '핀(채널)', 'dg-sub', 'start')}${dgT(316, 250, '기판', 'dg-sub', 'start')}
            ${dgArrow(170, 78, 170, 102)}${dgArrow(104, 170, 122, 170)}${dgArrow(236, 170, 218, 170)}${dgT(170, 70, '위·양옆 3면에서 제어', 'dg-volt')}`;
          if (s.id === 'gaa') body = `
            <rect class="dg-fsub" x="30" y="236" width="280" height="26"/>
            <rect class="dg-met" x="116" y="100" width="108" height="136"/>
            ${[112, 152, 192].map(y => `<rect class="dg-ox" x="126" y="${y - 4}" width="88" height="26"/><rect class="dg-si" x="130" y="${y}" width="80" height="18"/><rect class="dg-hl" x="130" y="${y}" width="80" height="18" style="fill:none"/>`).join('')}
            ${dgT(316, 150, '게이트', 'dg-sub', 'start')}${dgT(316, 175, '나노시트(채널)', 'dg-sub', 'start')}${dgT(316, 250, '기판', 'dg-sub', 'start')}
            ${dgT(170, 84, '시트마다 사방을 감싸서 제어', 'dg-volt')}`;
          return dgSvg('게이트 구조: ' + s.label, `${body}${dgT(170, 288, s.label + ' — 게이트가 감싸는 면: ' + s.sides, 'dg-volt')}`);
        }
      },
      'hbm-tsv': {
        title: 'HBM과 2.5D 패키징',
        states: [
          { id: 'struct', label: '구조',
            desc: 'HBM은 DRAM 칩을 여러 층 쌓고, 칩을 수직으로 관통하는 전극(TSV)과 마이크로 범프로 층 사이를 연결한다. 이렇게 쌓은 HBM 스택은 실리콘 인터포저 위에서 GPU 같은 프로세서 바로 옆에 놓인다(2.5D 패키징).' },
          { id: 'path', label: '데이터 경로',
            desc: '프로세서와 HBM의 베이스 다이는 인터포저 안의 짧고 촘촘한 배선으로 연결되고, 베이스 다이에서 TSV를 타고 위쪽 DRAM 층으로 신호가 오간다. 짧은 거리와 넓은 입출력(HBM3까지 스택당 1024비트) 덕분에 대역폭이 높다.' },
        ],
        svg(s) {
          const dies = [1, 2, 3, 4].map(k => `<rect class="dg-n" x="238" y="${208 - k * 16}" width="104" height="12"/>${[250, 290, 330].map(x => `<rect class="dg-fsub" x="${x - 4}" y="${204 - (k - 1) * 16}" width="8" height="4"/>`).join('')}`).join('');
          const tsv = [252, 290, 328].map(x => `<path class="dg-line dg-hl" d="M${x} 226 V148" style="stroke-width:2"/>`).join('');
          const ub = (x) => `<rect class="dg-fsub" x="${x - 4}" y="226" width="8" height="8"/>`;
          const flow = s.id === 'path' ? dgFlow('M105 226 V244 H290 V150') : '';
          return dgSvg('HBM 구조: ' + s.label, `
            <rect class="dg-fsub" x="20" y="262" width="360" height="16"/>${dgT(200, 274, '패키지 기판', 'dg-sub')}
            <rect class="dg-si" x="30" y="234" width="340" height="18"/><path class="dg-line" d="M105 244 H290" style="stroke-width:1.4"/>${dgT(40, 247, '인터포저', 'dg-sub', 'start')}
            <rect class="dg-p" x="50" y="190" width="110" height="36"/>${dgT(105, 212, '프로세서 (GPU 등)')}
            ${[75, 105, 135].map(ub).join('')}
            <rect class="dg-n" x="236" y="208" width="108" height="18"/>${dgT(290, 221, '베이스 다이', 'dg-sub')}
            ${[252, 290, 328].map(ub).join('')}
            ${dies}${tsv}${flow}
            ${dgT(290, 132, 'HBM 스택 (DRAM 4층 예)', 'dg-volt')}${dgT(356, 162, 'TSV', 'dg-sub', 'start')}
            ${dgT(200, 292, s.label, 'dg-volt')}`, '0 112 400 190');
        }
      },
      'czochralski': {
        title: '초크랄스키(CZ) 단결정 성장',
        states: [
          { id: 'seed', label: '① 시드 접촉', L: [24, 0, 0, 0], hl: 0,
            desc: '석영 도가니에서 실리콘을 녹여(녹는점 약 1,414℃) 둔 뒤, 원하는 결정 방향을 가진 종자 결정(시드)을 용융 실리콘 표면에 살짝 담근다.' },
          { id: 'neck', label: '② 넥 성장', L: [24, 40, 0, 0], hl: 1,
            desc: '시드를 회전시키며 천천히 끌어올리면서 먼저 가늘고 긴 목(넥)을 만든다. 시드와 접촉할 때 생긴 결함(전위)이 가는 넥을 따라 빠져나가 이후 결정이 결함 없이 자라게 한다.' },
          { id: 'crown', label: '③ 크라운', L: [24, 40, 34, 0], hl: 2,
            desc: '끌어올리는 속도와 온도를 조절해 결정의 지름을 목표 크기까지 서서히 넓힌다. 이 원뿔 모양 부분이 크라운이다.' },
          { id: 'body', label: '④ 바디 성장', L: [24, 40, 34, 60], hl: 3,
            desc: '목표 지름에서 일정한 속도로 끌어올려 원통형 단결정 잉곳(바디)을 키운다. 이 잉곳을 얇게 잘라 연마하면 웨이퍼가 된다.' },
        ],
        svg(s) {
          const [a, b, c, d] = s.L, total = a + b + c + d, top = 208 - total;
          let y = top; const parts = [];
          const add = (h, shape, i) => { parts.push(`<path class="dg-si ${s.hl === i ? 'dg-hlp' : ''}" d="${shape(y, h)}"/>`); y += h; };
          add(a, (y, h) => `M194 ${y} H206 V${y + h} H194 Z`, 0);
          if (b) add(b, (y, h) => `M195 ${y} H205 V${y + h} H195 Z`, 1);
          if (c) add(c, (y, h) => `M195 ${y} H205 L242 ${y + h} H158 Z`, 2);
          if (d) add(d, (y, h) => `M158 ${y} H242 V${y + h} H158 Z`, 3);
          return dgSvg('초크랄스키 공정: ' + s.label, `
            <path class="dg-line" d="M200 16 V${top}"/>${dgArrow(222, 40, 222, 24)}${dgT(232, 36, '끌어올림', 'dg-sub', 'start')}${dgT(232, 52, '결정 회전 ↻', 'dg-sub', 'start')}
            <rect class="dg-heat" x="104" y="205" width="12" height="70"/><rect class="dg-heat" x="284" y="205" width="12" height="70"/>${dgT(98, 228, '히터', 'dg-sub', 'end')}
            <path class="dg-melt" d="M131 208 H269 V250 Q269 274 240 274 H160 Q131 274 131 250 Z"/>
            <path class="dg-line" d="M130 200 V250 Q130 276 160 276 H240 Q270 276 270 250 V200"/>
            ${parts.join('')}
            ${dgT(200, 248, '용융 실리콘', 'dg-sub')}${dgT(200, 292, '석영 도가니 (결정과 반대 방향으로 회전)', 'dg-sub')}
            ${dgT(272, 120, ['시드', '넥', '크라운', '바디(잉곳)'][s.hl], 'dg-volt', 'start')}`);
        }
      }
      ,
      'oxidation': {
        title: '열산화: 실리콘 표면이 산화막으로 변하는 과정',
        states: [
          { id: 'start', label: '① 산화 시작', t: 8, flow: false, brk: false, q: '고온에서 산소가 실리콘 표면과 만남',
            desc: '고온(약 800~1,200℃)의 로에 웨이퍼를 넣고 산소(건식)나 수증기(습식)를 흘린다. 실리콘 표면이 산화제와 만나 얇은 SiO₂ 막이 생기기 시작한다.' },
          { id: 'grow', label: '② 산화제 확산·반응', t: 36, flow: true, brk: false, q: '산화제가 막을 통과해 실리콘 계면에서 반응',
            desc: '막이 생긴 뒤에는 산화제가 이미 만들어진 SiO₂ 막 속으로 퍼져 들어가 실리콘과의 경계(계면)에서 반응한다. 새 막은 바깥이 아니라 계면 쪽에서 자라며, 막이 두꺼워질수록 산화제가 지나야 할 거리가 늘어 성장 속도가 느려진다.' },
          { id: 'thick', label: '③ 막 성장·실리콘 소모', t: 72, flow: true, brk: true, q: 'SiO₂ 두께의 약 44%는 실리콘이 소모된 자리',
            desc: '산화막이 두꺼워지는 만큼 실리콘이 소모되어 표면이 내려간다. 두께의 약 44%는 원래 실리콘이 있던 자리이고, 나머지 약 56%는 처음 표면 위로 부풀어 오른다. 건식은 느리지만 치밀한 막을, 습식은 두꺼운 막을 빠르게 만든다.' },
        ],
        svg(s) {
          const y0 = 150, t = s.t, top = y0 - t * 0.56, bot = y0 + t * 0.44, X1 = 90, X2 = 270;
          const gas = [130, 180, 230].map(x => dgArrow(x, 66, x, top - 8)).join('');
          const inside = s.flow ? [150, 210].map(x => dgFlow(`M${x} ${top + 2} V${bot - 2}`)).join('') : '';
          const brk = s.brk ? `${dgArrow(284, top + 2, 284, y0)}${dgArrow(284, y0, 284, top + 2)}${dgT(294, (top + y0) / 2 + 4, '위 56%', 'dg-sub', 'start')}${dgArrow(284, y0 + 2, 284, bot)}${dgArrow(284, bot, 284, y0 + 2)}${dgT(294, (y0 + bot) / 2 + 4, '아래 44%', 'dg-sub', 'start')}` : '';
          return dgSvg('열산화: ' + s.label, `
            <rect class="dg-si" x="${X1}" y="${bot}" width="${X2 - X1}" height="${250 - bot}"/>
            <rect class="dg-ox" x="${X1}" y="${top}" width="${X2 - X1}" height="${bot - top}"/>
            <path class="dg-line" d="M${X1 - 6} ${y0} H${X2 + 6}" style="stroke-dasharray:4 4;opacity:.7;stroke-width:1.6"/>
            <rect class="dg-heat" x="${X1}" y="254" width="${X2 - X1}" height="10"/>
            ${dgT(X1 - 6, 262, '고온 가열', 'dg-sub', 'end')}
            ${dgT(X1 - 8, y0 + 4, '처음 표면', 'dg-sub', 'end')}
            ${dgT(180, 44, s.id === 'start' ? 'O₂ (건식) · H₂O (습식)' : '산화제 O₂ · H₂O', 'dg-volt')}
            ${gas}${inside}
            ${t >= 30 ? dgT(180, top + 15, 'SiO₂', 'dg-sub') : ''}${dgT(180, 232, '실리콘', 'dg-sub')}
            ${brk}
            ${dgT(200, 290, s.q, 'dg-volt')}`);
        }
      },
      'process-flow': {
        title: '반도체 제조 8대 공정 한눈에 보기',
        states: [
          { id: 'all', label: '전체 흐름', hl: 0, q: '점선 안의 4단계는 층마다 되풀이된다',
            desc: '웨이퍼를 만든 뒤 산화막을 입히고, 포토·식각·증착과 이온 주입·배선을 층마다 되풀이해 회로를 쌓는다. 완성된 웨이퍼는 EDS에서 칩별로 검사하고, 잘라서 패키징하면 부품이 된다. 1~6단계가 전공정, 8단계가 후공정이다. 단계를 누르면 아래 단면에 층이 쌓여 가는 모습이 나온다.' },
          { id: 's1', label: '1 웨이퍼', hl: 1, q: '단결정 실리콘 원판 하나에서 시작한다',
            desc: '정제한 실리콘으로 단결정 잉곳을 키우고, 잘라서 거울처럼 연마한 원판이 웨이퍼이다. 이후 모든 공정이 이 위에서 이뤄진다.' },
          { id: 's2', label: '2 산화', hl: 2, q: '표면에 절연막(SiO₂)이 생긴다',
            desc: '고온에서 실리콘 표면을 산화시켜 절연막을 만든다. 표면 보호막과 게이트 절연막으로 쓰이며, 중간에 다시 나오기도 한다.' },
          { id: 's3', label: '3 포토', hl: 3, q: '감광막이 회로 모양의 틀이 된다',
            desc: '감광막을 바르고 마스크를 거쳐 빛을 쬔 뒤 현상하면, 회로 모양의 틀이 웨이퍼 위에 남는다. 틀 사이로 아래 막이 드러난다.' },
          { id: 's4', label: '4 식각', hl: 4, q: '틀이 가리지 않은 부분의 막이 깎인다',
            desc: '감광막 틀이 덮고 있지 않은 막을 제거해서, 평면에 그린 그림을 입체 구조로 바꾼다. 다 깎은 뒤에는 감광막도 벗겨 낸다.' },
          { id: 's5', label: '5 증착·주입', hl: 5, q: '실리콘에 불순물이 들어가고 막이 쌓인다',
            desc: '이온 주입으로 드러난 실리콘에 불순물을 넣어 n형 영역을 만들고, CVD 같은 증착으로 위에 절연막을 쌓는다.' },
          { id: 's6', label: '6 배선', hl: 6, q: '금속이 소자를 서로 연결한다',
            desc: '절연막에 구멍을 뚫어 구리 같은 금속으로 채우고, 그 위에 금속선을 이어 소자들을 서로 연결한다. 이 단계까지가 전공정이다.' },
          { id: 's7', label: '7 EDS', hl: 7, q: '탐침이 전극에 닿아 칩을 검사한다',
            desc: '프로브 카드의 가는 탐침을 칩의 전극에 대고 전기 신호를 보내 양품과 불량을 가른다. 전공정과 후공정 사이의 검사 단계이다.' },
          { id: 's8', label: '8 패키징', hl: 8, q: '칩을 잘라 기판에 붙이고 수지로 감싼다',
            desc: '다이싱으로 칩을 자르고 기판에 붙인 뒤 금속선으로 연결하고 몰딩 수지로 감싸면, 보드에 실을 수 있는 부품이 된다. 이 단계가 후공정이다.' },
        ],
        svg(s) {
          const NM = ['웨이퍼', '산화', '포토', '식각', '증착·주입', '배선', 'EDS', '패키징'];
          const C = [62, 154, 246, 338], P = [[0, 40], [1, 40], [0, 130], [1, 130], [2, 130], [3, 130], [2, 226], [3, 226]];
          const box = (i) => {
            const [c, y] = P[i], x = C[c] - 38, on = s.hl === i + 1;
            return `<rect class="dg-fsub" x="${x}" y="${y}" width="76" height="40" rx="8"/>`
              + `<rect class="${on ? 'dg-hl' : 'dg-line'}" x="${x}" y="${y}" width="76" height="40" rx="8" style="${on ? '' : 'stroke-width:1.4;opacity:.55'}"/>`
              + dgT(C[c], y + 16, String(i + 1), 'dg-volt') + dgT(C[c], y + 33, NM[i], 'dg-sub');
          };
          const lp = s.hl === 0 ? 'stroke:var(--hl-accent);stroke-width:2.2' : 'stroke:currentColor;stroke-width:1.5;opacity:.5';
          const flow = `
            <rect x="6" y="108" width="388" height="92" rx="14" fill="none" style="${lp};stroke-dasharray:5 4"/>
            ${dgT(388, 123, '층마다 반복 ↻', 'dg-sub', 'end')}
            ${[0, 1, 2, 3, 4, 5, 6, 7].map(box).join('')}
            ${dgArrow(102, 60, 114, 60)}
            <path class="dg-line" d="M154 80 V98 H62 V126" style="stroke-width:1.6"/>${dgArrow(62, 118, 62, 129)}
            ${dgArrow(102, 150, 114, 150)}${dgArrow(194, 150, 206, 150)}${dgArrow(286, 150, 298, 150)}
            <path class="dg-line" d="M320 170 V186 H80" style="stroke-dasharray:4 3;stroke-width:1.4;opacity:.7"/>${dgArrow(80, 186, 80, 171)}
            <path class="dg-line" d="M338 170 V210 H246 V222" style="stroke-width:1.6"/>${dgArrow(246, 214, 246, 225)}
            ${dgArrow(286, 246, 298, 246)}
            ${dgT(12, 242, '전공정: 1~6단계', 'dg-sub', 'start')}${dgT(12, 260, '후공정: 8단계', 'dg-sub', 'start')}`;
          // 아래 단면: 단계를 누르면 그 단계까지 쌓인 층이 보이고, 이번 단계에서 새로 생긴 층은 테두리가 강조된다. (전체 흐름 탭은 완성된 모습)
          const n = s.hl, sec = n === 0 ? 6 : n, hi = (k) => (n === k ? 'dg-hlp' : '');
          const seg = (xs, y, h, cls) => xs.map(([a, b]) => `<rect class="${cls}" x="${a}" y="${y}" width="${b - a}" height="${h}"/>`).join('');
          let sect = '', lab = [];
          if (sec <= 7) {
            sect += `<rect class="dg-si ${hi(1)}" x="96" y="400" width="264" height="44"/>`; lab.push([432, '실리콘']);
            if (sec >= 2) lab.push([392, '산화막']);
            if (sec === 2 || sec === 3) sect += `<rect class="dg-ox ${hi(2)}" x="96" y="384" width="264" height="16"/>`;
            if (sec >= 4) sect += seg([[96, 150], [200, 250], [300, 360]], 384, 16, 'dg-ox ' + hi(4));
            if (sec === 3) { sect += seg([[96, 150], [200, 250], [300, 360]], 360, 24, 'dg-pr ' + hi(3)); lab.push([372, '감광막']); }
            if (sec >= 5) {
              sect += seg([[150, 200], [250, 300]], 400, 18, 'dg-n ' + hi(5));
              sect += `<rect class="dg-film ${hi(5)}" x="96" y="362" width="264" height="22"/>` + seg([[150, 200], [250, 300]], 384, 16, 'dg-film ' + hi(5));
              lab.push([410, 'n+ 영역'], [373, '절연막']);
            }
            if (sec >= 6) { sect += seg([[165, 185], [265, 285]], 362, 38, 'dg-met ' + hi(6)) + `<rect class="dg-met ${hi(6)}" x="165" y="352" width="120" height="10"/>`; lab.push([357, '금속']); }
            if (sec === 7) sect += `<rect class="dg-fsub" x="190" y="304" width="70" height="12" rx="3" style="fill-opacity:.25"/><path class="dg-line ${hi(7)}" d="M217 316 L225 350 L233 316 Z" style="fill:currentColor;fill-opacity:.4"/>${dgT(268, 322, '프로브', 'dg-sub', 'start')}`;
          } else {
            sect = `<rect class="dg-fsub" x="104" y="338" width="244" height="74" rx="10" style="fill-opacity:.12"/><rect class="dg-line" x="104" y="338" width="244" height="74" rx="10" style="stroke-width:1.4;opacity:.5"/>`
              + `<rect class="dg-si dg-hlp" x="190" y="394" width="72" height="16"/><rect class="dg-met" x="190" y="390" width="72" height="4"/>`
              + `<path class="dg-line dg-hlp" d="M196 391 Q150 340 124 410 M256 391 Q302 340 328 410" style="stroke-width:1.8"/>`
              + `<rect class="dg-fsub" x="96" y="410" width="264" height="14" style="fill-opacity:.28"/>`
              + [124, 174, 224, 274, 328].map(x => `<circle cx="${x}" cy="434" r="6" fill="#94a3b8"/>`).join('');
            lab.push([420, '기판'], [372, '몰딩'], [437, '솔더볼'], [396, '칩']);
          }
          const head = n === 0 ? '완성된 칩의 단면 (예시)' : n === 8 ? '패키지 단면' : '웨이퍼 단면 (층이 누적됨)';
          const labs = lab.map(([y, t]) => dgT(90, y + 4, t, 'dg-sub', 'end')).join('');
          return dgSvg('제조 8대 공정: ' + s.label, `${flow}
            <path class="dg-line" d="M12 290 H388" style="stroke-width:1;opacity:.25"/>
            ${dgT(12, 314, head, 'dg-sub', 'start')}
            ${sect}${labs}
            ${dgT(200, 472, s.q, 'dg-volt')}`, '0 0 400 484');
        }
      }
      ,
      'device-map': {
        title: '반도체 소자 지도',
        states: [
          { id: 'all', label: '전체 지도', q: '재료에서 출발해 소자, 회로, 칩으로 쌓인다',
            desc: '반도체 소자는 하는 일에 따라 나뉜다. 다이오드는 전류를 한 방향으로만 통과시키고, 트랜지스터는 전압으로 전류를 켜고 끄며, 이를 짝지어 논리 회로를 만들고, 전하를 가두어 메모리를 만든다. 모두 도핑한 실리콘의 PN 접합에서 출발한다.' },
          { id: 'diode', label: '다이오드', q: '전류를 한 방향으로만 통과시킨다',
            desc: 'p형과 n형을 맞댄 PN 접합이다. p쪽에 (+)를 걸면 전류가 흐르고, 반대로 걸면 막힌다. 교류를 직류로 바꾸는 정류 등에 쓰이며, 이 접합의 원리는 트랜지스터 안에도 그대로 들어 있다.' },
          { id: 'tr', label: '트랜지스터', q: '게이트 전압으로 전류의 길을 연다',
            desc: 'MOSFET이 대표적이다. 게이트에 전압을 걸면 소스와 드레인 사이에 전류가 흐르는 길(채널)이 생기고, 전압을 빼면 길이 사라진다. 전압으로 제어하는 스위치이자 신호를 키우는 증폭기이다.' },
          { id: 'cmos', label: 'CMOS 논리', q: '입력을 뒤집는 스위치 한 쌍',
            desc: 'NMOS와 PMOS를 한 쌍으로 묶으면 입력을 뒤집는 인버터가 되고, 이를 조합해 NAND, NOR 같은 게이트와 연산 회로를 만든다. 값이 바뀔 때만 전류가 흐르는 구조라서 오늘날 논리 칩의 표준이다.' },
          { id: 'mem', label: '메모리', q: '전하를 가두어 0과 1을 기억한다',
            desc: '트랜지스터에 저장 요소를 더하면 메모리가 된다. DRAM은 커패시터에, SRAM은 맞물린 인버터에, NAND 플래시는 게이트 속에 정보를 담는다.' },
        ],
        svg(s) {
          const N = [['diode', 52, '다이오드', '한 방향만'], ['tr', 150, '트랜지스터', '전압 스위치'], ['cmos', 248, 'CMOS 논리', '논리 연산'], ['mem', 346, '메모리', '정보 저장']];
          const node = ([id, cx, nm, sb]) => {
            const on = s.id === id;
            return `<rect class="dg-fsub" x="${cx - 43}" y="88" width="86" height="46" rx="8"/><rect class="${on ? 'dg-hl' : 'dg-line'}" x="${cx - 43}" y="88" width="86" height="46" rx="8" style="${on ? '' : 'stroke-width:1.4;opacity:.55'}"/>${dgT(cx, 108, nm)}${dgT(cx, 125, sb, 'dg-sub')}`;
          };
          const tree = `<rect class="dg-fsub" x="140" y="12" width="120" height="34" rx="8"/><rect class="dg-line" x="140" y="12" width="120" height="34" rx="8" style="stroke-width:1.4;opacity:.55"/>${dgT(200, 34, '반도체 소자', 'dg-title')}
            <path class="dg-line" d="M200 46 V66 M52 66 H346 M52 66 V88 M150 66 V88 M248 66 V88 M346 66 V88" style="stroke-width:1.4;opacity:.55"/>
            ${dgArrow(193, 111, 205, 111)}${N.map(node).join('')}`;
          let p = '';
          if (s.id === 'all') {
            const B = [['1', '도핑 실리콘'], ['2', 'PN 접합'], ['3', '트랜지스터'], ['4', '논리·메모리']];
            p = B.map(([n, t], i) => { const x = 8 + i * 100; return `<rect class="dg-fsub" x="${x}" y="186" width="84" height="44" rx="8"/><rect class="dg-line" x="${x}" y="186" width="84" height="44" rx="8" style="stroke-width:1.4;opacity:.55"/>${dgT(x + 42, 204, n, 'dg-volt')}${dgT(x + 42, 221, t, 'dg-sub')}${i < 3 ? dgArrow(x + 86, 208, x + 98, 208) : ''}`; }).join('');
          } else if (s.id === 'diode') {
            p = `<path class="dg-line" d="M90 225 H150 M196 225 H256"/><path class="dg-line" d="M150 195 V255 L196 225 Z" style="fill:currentColor;fill-opacity:.15"/><path class="dg-line dg-thick" d="M196 195 V255"/>
              ${dgT(120, 214, 'p형', 'dg-sub')}${dgT(226, 214, 'n형', 'dg-sub')}
              ${dgT(173, 172, '순방향: 흐른다', 'dg-on')}${dgFlow('M100 184 H246')}${dgT(173, 284, '역방향: 막힌다', 'dg-off')}`;
          } else if (s.id === 'tr') {
            p = `<path class="dg-line" d="M96 225 H150 M150 195 V255 M162 195 V207 M162 217 V233 M162 243 V255 M162 201 H220 V170 M162 249 H220 V280"/>
              ${dgT(96, 213, '게이트', 'dg-sub', 'start')}${dgT(230, 180, '드레인', 'dg-sub', 'start')}${dgT(230, 290, '소스', 'dg-sub', 'start')}${dgFlow('M220 176 V274')}`;
          } else if (s.id === 'cmos') {
            p = `<path class="dg-line" d="M100 225 H150 M218 225 H290"/><path class="dg-line" d="M150 198 V252 L206 225 Z" style="fill:currentColor;fill-opacity:.15"/><circle class="dg-line" cx="212" cy="225" r="6"/>
              ${dgT(104, 214, 'A', 'dg-volt', 'start')}${dgT(286, 214, 'Y', 'dg-volt', 'end')}
              ${dgT(200, 176, '= PMOS 1개 + NMOS 1개', 'dg-sub')}${dgT(200, 282, '입력 0 → 출력 1,  입력 1 → 출력 0', 'dg-sub')}`;
          } else {
            const cell = (x, nm, sub, ic) => `<rect class="dg-fsub" x="${x}" y="170" width="110" height="82" rx="8"/><rect class="dg-line" x="${x}" y="170" width="110" height="82" rx="8" style="stroke-width:1.4;opacity:.55"/>${ic}${dgT(x + 55, 273, nm)}${dgT(x + 55, 290, sub, 'dg-sub')}`;
            const dram = `<rect class="dg-line" x="26" y="198" width="26" height="26" rx="4"/>${dgT(39, 216, 'T', 'dg-sub')}<path class="dg-line" d="M52 211 H76 M76 200 V222 M84 200 V222 M84 211 H100"/><rect class="dg-ch" x="77" y="201" width="6" height="20"/>`;
            const sram = `<path class="dg-line" d="M170 186 V206 L190 196 Z M230 236 V216 L210 226 Z M190 196 H246 V226 H230 M210 226 H154 V196 H170" style="fill:none"/>`;
            const nand = `<rect class="dg-met" x="290" y="182" width="76" height="10"/><rect class="dg-ox" x="290" y="192" width="76" height="4"/><rect class="dg-ch" x="296" y="198" width="64" height="10" style="fill-opacity:.35"/><rect class="dg-ox" x="290" y="208" width="76" height="4"/><rect class="dg-si" x="284" y="212" width="88" height="30"/><rect class="dg-n" x="284" y="212" width="20" height="14"/><rect class="dg-n" x="352" y="212" width="20" height="14"/>`;
            p = cell(12, 'DRAM', '커패시터 전하', dram) + cell(145, 'SRAM', '맞물린 인버터', sram) + cell(278, 'NAND', '게이트 속 전하', nand);
          }
          const sep = s.id === 'mem' ? '' : '';
          return dgSvg('반도체 소자 지도: ' + s.label, `${tree}${p}${dgT(200, 316, s.q, 'dg-volt')}`, '0 0 400 326');
        }
      },
      'cmos-inverter': {
        title: 'CMOS 인버터의 동작',
        states: [
          { id: 'low', label: '입력 0 (Low)', a: 0, q: '입력 0 → PMOS 켜짐 → 출력 1',
            desc: '입력이 0이면 PMOS가 켜지고 NMOS는 꺼진다. 출력이 전원(VDD)에 연결되어 1이 된다. NMOS가 꺼져 있어서 전원에서 접지로 가는 길은 막혀 있다.' },
          { id: 'high', label: '입력 1 (High)', a: 1, q: '입력 1 → NMOS 켜짐 → 출력 0',
            desc: '입력이 1이면 NMOS가 켜지고 PMOS는 꺼진다. 출력이 접지에 연결되어 0이 된다. 이번에는 PMOS가 꺼져 있어서 역시 전원에서 접지로 가는 길이 막혀 있다. 값이 바뀌는 순간을 빼면 전류가 거의 흐르지 않아 소비 전력이 작다.' },
        ],
        svg(s) {
          const a = s.a, boxes = [['PMOS', 70, a === 0], ['NMOS', 180, a === 1]].map(([nm, y, on]) =>
            `<rect class="dg-void" x="160" y="${y}" width="80" height="50" rx="8"/><rect class="dg-fsub" x="160" y="${y}" width="80" height="50" rx="8"/><rect class="${on ? 'dg-hl' : 'dg-line'}" x="160" y="${y}" width="80" height="50" rx="8" style="${on ? '' : 'stroke-width:1.4;opacity:.55'}"/>${dgT(200, y + 22, nm)}${dgT(200, y + 40, on ? 'ON' : 'OFF', on ? 'dg-on' : 'dg-off')}`).join('');
          return dgSvg('CMOS 인버터: ' + s.label, `
            <path class="dg-line" d="M170 36 H230 M200 36 V70 M200 120 V180 M200 230 V262 M170 262 H230 M200 150 H300 M60 150 H120 M120 95 V205 M120 95 H160 M120 205 H160"/>
            <circle cx="200" cy="150" r="3.5" fill="currentColor"/><circle cx="120" cy="150" r="3.5" fill="currentColor"/>
            ${a === 0 ? dgFlow('M200 40 V150 H296') : dgFlow('M296 150 H200 V258')}${boxes}
            ${dgT(240, 30, '전원 (VDD)', 'dg-sub', 'start')}${dgT(240, 278, '접지 (0 V)', 'dg-sub', 'start')}
            ${dgT(20, 138, '입력 A', 'dg-sub', 'start')}${dgT(20, 172, '= ' + a, 'dg-volt', 'start')}${dgT(308, 138, '출력 Y', 'dg-sub', 'start')}${dgT(308, 172, '= ' + (1 - a), 'dg-volt', 'start')}
            ${dgT(200, 314, s.q, 'dg-volt')}`, '0 0 400 324');
        }
      },
      // ---------- CMOS 인버터를 8대 공정으로 한 층씩 쌓기 (옆에서 본 단면) ----------
      'cmos-build': {
        title: 'CMOS 인버터가 만들어지는 순서',
        states: [
          { id: 'wafer', label: '① 웨이퍼', k: 0, used: [0], q: '바탕은 아무것도 없는 p형 실리콘 판',
            desc: '출발점은 불순물을 조금 섞은 p형 실리콘 웨이퍼다. 표면은 거울처럼 매끈하고 아직 회로는 없다. 여기에 NMOS와 PMOS 한 쌍을 나란히 만들어 인버터 하나를 완성해 볼 것이다.' },
          { id: 'sti', label: '② 소자 분리', k: 1, used: [1, 2, 3, 4], q: '트랜지스터 사이에 절연 벽(STI) 세우기',
            desc: '산화막과 질화막을 입히고, 포토로 틀을 만들고, 식각으로 얕은 홈을 판 뒤, 홈을 절연막으로 채워 평평하게 간다. 이 절연 벽(STI)이 트랜지스터끼리 전기가 새지 않게 막아 준다. 벽 사이의 섬이 트랜지스터가 들어설 자리(활성 영역)다.' },
          { id: 'well', label: '③ 웰', k: 2, used: [2, 4], q: 'PMOS 자리만 n형으로 바꾸기',
            desc: '기판은 p형이어서 NMOS는 그대로 만들 수 있지만, PMOS는 n형 바닥이 필요하다. 포토로 PMOS 자리만 열어 두고 이온 주입으로 n형 영역(n-well)을 만든다. 열처리로 불순물을 퍼뜨려 깊고 고르게 자리 잡게 한다.' },
          { id: 'gate', label: '④ 게이트', k: 3, used: [1, 4, 2, 3], q: '얇은 산화막 위에 게이트 올리기',
            desc: '먼저 열산화로 아주 얇은 게이트 산화막을 키운다. 그 위에 폴리실리콘을 증착하고, 포토와 식각으로 게이트 모양만 남긴다. 두 트랜지스터의 게이트는 입력(Vin)을 받는 스위치 손잡이가 된다.' },
          { id: 'sd', label: '⑤ 소스·드레인', k: 4, used: [2, 4], q: '게이트 양옆에 전류가 드나드는 문 만들기',
            desc: '포토로 NMOS 쪽만 열고 n형 불순물(인·비소)을 박아 n+ 소스·드레인을 만든다. 다음엔 PMOS 쪽만 열고 p형 불순물(붕소)로 p+ 소스·드레인을 만든다. 게이트가 가린 바로 아래는 불순물이 닿지 않아 채널 자리로 남는다. 이후 열처리로 결정 손상을 고친다.' },
          { id: 'ct', label: '⑥ 콘택', k: 5, used: [4, 2, 3], q: '절연막을 덮고 구멍을 뚫어 금속 기둥 세우기',
            desc: '트랜지스터 전체를 절연막으로 덮은 뒤, 소스·드레인과 게이트 위에 포토와 식각으로 가는 구멍을 뚫는다. 구멍을 텅스텐으로 채우고 CMP로 평평하게 갈면 위쪽 배선과 닿는 금속 기둥(콘택)이 된다.' },
          { id: 'wire', label: '⑦ 배선', k: 6, used: [5, 2, 3, 4], q: '금속선으로 NMOS와 PMOS를 인버터로 묶기',
            desc: '금속 1층에서 NMOS 소스는 접지(GND)로, PMOS 소스는 전원(VDD)으로, 두 드레인은 서로 이어 출력(Vout)으로 묶는다. 두 게이트는 위층(금속 2층)으로 올라가 입력(Vin) 하나로 합친다. 이렇게 이어야 비로소 회로(인버터)가 된다.' },
          { id: 'test', label: '⑧ 검사·포장', k: 7, used: [6, 7], q: '웨이퍼째 검사한 뒤 잘라서 포장',
            desc: '웨이퍼에는 같은 칩이 수백~수천 개 찍혀 있다. EDS에서 프로브 카드의 바늘을 칩의 패드에 대 전기 신호를 넣고 합격·불량을 가린다. 이후 합격한 칩만 잘라 포장(패키징)해 외부와 연결되는 부품으로 만든다.' }
        ],
        svg(s) {
          const k = s.k, S = 190;
          const R = (x, y, w, h, c, st, ex = '') => st <= k ? `<rect class="${c}${st === k && k < 7 ? ' dg-new' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" ${ex}/>` : '';
          const L = (st, x, y, t, c = 'dg-sub') => st === k ? dgT(x, y, t, c) : '';
          const Lk = (from, x, y, t, c = 'dg-sub') => k >= from ? dgT(x, y, t, c) : '';
          const NF = 'style="fill:#60a5fa;fill-opacity:.62"', PF = 'style="fill:#f87171;fill-opacity:.55"', WF = 'style="fill:#64748b;fill-opacity:.9"', GF = 'style="fill:#fb923c;fill-opacity:.6"';
          const ILD = 'style="fill:#a78bfa;fill-opacity:.12"', MF = 'style="fill:#fbbf24;fill-opacity:.8"';
          const gx = [102, 266], cx = [79, 117, 155, 244, 281, 318];
          let o = '';
          o += R(20, S, 360, 62, 'dg-si', 0);
          o += R(200, S, 162, 48, 'dg-n', 2, 'style="fill-opacity:.3"');
          o += [22, 188, 350].map(x => R(x, S, 24, 26, 'dg-ox', 1, 'style="fill-opacity:.55"')).join('');
          o += R(52, S, 54, 14, '', 4, NF) + R(128, S, 54, 14, '', 4, NF) + R(218, S, 52, 14, '', 4, PF) + R(292, S, 52, 14, '', 4, PF);
          o += gx.map(x => R(x, S - 4, 30, 4, 'dg-ox', 3, 'style="fill-opacity:.95"') + R(x, S - 22, 30, 18, '', 3, GF)).join('');
          o += R(20, S - 60, 360, 60, '', 5, ILD);
          o += cx.map((x, i) => (i === 1 || i === 4) ? R(x - 5, S - 60, 10, 38, '', 5, WF) : R(x - 5, S - 60, 10, 60, '', 5, WF)).join('');
          o += R(20, S - 108, 360, 48, '', 6, ILD);
          o += R(64, S - 72, 30, 12, '', 6, MF) + R(105, S - 72, 24, 12, '', 6, MF) + R(143, S - 72, 113, 12, '', 6, MF) + R(269, S - 72, 24, 12, '', 6, MF) + R(303, S - 72, 30, 12, '', 6, MF);
          o += R(112, S - 90, 10, 18, '', 6, WF) + R(276, S - 90, 10, 18, '', 6, WF) + R(105, S - 102, 188, 12, '', 6, MF);
          if (k < 5) o += `<rect x="20" y="82" width="360" height="${S - 82 - (k >= 3 ? 24 : 2)}" rx="4" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-dasharray="4 5"/>`;   // 앞으로 막과 배선이 쌓일 빈 자리
          // 이름표
          o += L(0, 200, S + 34, 'p형 실리콘 웨이퍼');
          o += Lk(2, 281, S + 36, 'n-well', 'dg-sub') + (k >= 1 ? dgT(110, S + 48, 'p형 기판', 'dg-sub') : '');
          o += L(1, 34, S - 8, 'STI') + L(1, 200, S - 8, 'STI') + L(1, 362, S - 8, 'STI');
          o += L(3, 117, S - 28, '게이트') + L(3, 281, S - 28, '게이트');
          o += (k >= 4 && k < 6 ? dgT(79, S + 11, 'n+', 'dg-sub') + dgT(155, S + 11, 'n+', 'dg-sub') + dgT(244, S + 11, 'p+', 'dg-sub') + dgT(318, S + 11, 'p+', 'dg-sub') : '');
          o += L(4, 79, S + 30, '소스') + L(4, 155, S + 30, '드레인') + L(4, 244, S + 30, '드레인') + L(4, 318, S + 30, '소스');
          o += L(4, 117, S - 8, 'NMOS') + L(4, 281, S - 8, 'PMOS');
          o += L(5, 200, S - 66, '텅스텐 콘택', 'dg-volt');
          o += (k < 5 ? dgT(200, 130, k < 3 ? '위쪽은 아직 비어 있다' : '이 위에 절연막과 배선이 쌓일 자리', 'dg-sub') : '');
          o += (k >= 6 ? dgT(79, S - 78, 'GND') + dgT(200, S - 78, 'Vout', 'dg-volt') + dgT(318, S - 78, 'VDD') : '') + (k === 6 ? dgT(199, S - 114, 'Vin', 'dg-volt') : '');
          if (k === 7) {
            o += `<rect class="dg-fsub" x="140" y="36" width="120" height="16" rx="3"/>${dgT(200, 48, '프로브 카드', 'dg-sub')}<path class="dg-line" d="M199 52 V${S - 102}"/><path d="M199 ${S - 100} l-4 -8 h8 Z" fill="currentColor"/>${dgT(270, 48, 'EDS', 'dg-volt', 'start')}${dgT(330, 64, '합격', 'dg-on')}`;
          }
          // 이 단계에서 쓰인 8대 공정
          const nm = ['웨이퍼', '산화', '포토', '식각', '증착·주입', '배선', 'EDS', '패키징'], w = [44, 40, 40, 40, 58, 40, 40, 48];
          let x = (400 - (w.reduce((a, b) => a + b, 0) + 35)) / 2, chips = '';
          nm.forEach((n, i) => {
            const on = s.used.includes(i);
            chips += `<g opacity="${on ? 1 : .42}"><rect x="${x.toFixed(1)}" y="262" width="${w[i]}" height="18" rx="9" style="${on ? 'fill:#22d3ee;fill-opacity:.25;stroke:#22d3ee' : 'fill:currentColor;fill-opacity:.07;stroke:none'}"/>${dgT((x + w[i] / 2).toFixed(1), 274.5, n, '').replace('class="dg-t "', `class="dg-t" style="font-size:10px;${on ? 'font-weight:700' : ''}"`)}</g>`;
            x += w[i] + 5;
          });
          return dgSvg('CMOS 인버터 단면: ' + s.label, o + chips + dgT(200, 296, s.q, 'dg-volt').replace('<text ', '<text data-fit-done="1" style="font-size:12.5px" '), '0 28 400 276');
        }
      },
      // ---------- 같은 인버터를 위에서 본 모습: 마스크 한 장이 층 하나 ----------
      'cmos-topview': {
        title: '위에서 본 CMOS 인버터: 마스크 한 장 = 층 하나',
        states: [
          { id: 'act', label: '① 활성 영역', k: 0, q: '마스크 1: 트랜지스터가 들어설 섬 정하기',
            desc: '위에서 보면 트랜지스터가 놓일 자리는 절연 벽(STI)에 둘러싸인 가로 띠 두 개다. 위쪽이 PMOS 자리, 아래쪽이 NMOS 자리다. 이 모양은 첫 번째 포토 마스크에 그려져 있다.' },
          { id: 'well', label: '② n-well', k: 1, q: '마스크 2: PMOS 쪽을 n형 바닥으로 지정',
            desc: '위쪽 절반을 열어 n형 웰을 만든다. 마스크의 파란 영역만 이온이 들어가고 나머지는 감광막이 막는다.' },
          { id: 'poly', label: '③ 게이트', k: 2, q: '마스크 3: 두 띠를 세로로 가로지르는 게이트',
            desc: '세로로 선 폴리실리콘 한 줄이 두 띠를 가로지른다. 게이트가 활성 영역을 가로지르는 자리가 곧 트랜지스터의 채널 자리다. 이 선의 폭이 채널 길이이고, 미세화는 이 폭을 줄이는 일이다.' },
          { id: 'sd', label: '④ 소스·드레인', k: 3, q: '마스크 4·5: 게이트 양옆에만 불순물 주입',
            desc: '게이트가 막아 준 덕분에 게이트 양옆의 띠에만 불순물이 들어간다. 위쪽은 p+(빨강), 아래쪽은 n+(파랑)이다. 게이트가 마스크 역할도 하므로 소스·드레인이 게이트에 자동으로 맞춰진다(자기 정렬).' },
          { id: 'ct', label: '⑤ 콘택', k: 4, q: '마스크 6: 위층과 닿을 구멍의 위치',
            desc: '소스·드레인 4곳과 게이트 1곳에 작은 사각형 구멍이 뚫린다. 이 구멍이 텅스텐으로 채워져 금속 배선과 닿는다.' },
          { id: 'm1', label: '⑥ 금속 1', k: 5, q: '마스크 7: 선을 그어 회로 완성',
            desc: '위쪽 소스는 전원(VDD), 아래쪽 소스는 접지(GND)로, 두 드레인은 세로선으로 이어 출력(Vout)이 된다. 게이트는 입력(Vin) 선과 닿는다. 마스크를 한 장씩 쌓아 올린 결과가 인버터 한 개다.' }
        ],
        svg(s) {
          const k = s.k;
          const R = (x, y, w, h, c, st, ex = '') => st <= k ? `<rect class="${c}${st === k ? ' dg-new' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" ${ex}/>` : '';
          const NF = 'style="fill:#60a5fa;fill-opacity:.6"', PF = 'style="fill:#f87171;fill-opacity:.55"', WF = 'style="fill:#64748b;fill-opacity:.95"', GF = 'style="fill:#fb923c;fill-opacity:.65"', MF = 'style="fill:#fbbf24;fill-opacity:.7"';
          let o = '';
          o += `<rect class="dg-fsub" x="40" y="30" width="320" height="226" rx="6"/>`;
          o += R(40, 30, 320, 112, 'dg-n', 1, 'style="fill-opacity:.22"');
          o += R(70, 62, 260, 40, 'dg-si', 0, 'style="fill-opacity:.55"') + R(70, 176, 260, 40, 'dg-si', 0, 'style="fill-opacity:.55"');
          o += R(70, 62, 120, 40, '', 3, PF) + R(210, 62, 120, 40, '', 3, PF) + R(70, 176, 120, 40, '', 3, NF) + R(210, 176, 120, 40, '', 3, NF);
          o += R(190, 44, 20, 186, '', 2, GF);
          o += [[100, 82], [300, 82], [100, 196], [300, 196]].map(([x, y]) => R(x - 6, y - 6, 12, 12, '', 4, WF)).join('') + R(194, 130, 12, 12, '', 4, WF);
          o += R(60, 40, 280, 12, '', 5, MF) + R(94, 40, 12, 52, '', 5, MF) + R(60, 222, 280, 12, '', 5, MF) + R(94, 186, 12, 48, '', 5, MF);
          o += R(294, 76, 12, 126, '', 5, MF) + R(150, 124, 56, 24, '', 5, MF);
          const t = (st, x, y, a, c) => st <= k ? dgT(x, y, a, c || 'dg-sub') : '';
          o += t(0, 380, 86, 'PMOS', 'dg-sub').replace('text-anchor="middle"', 'text-anchor="end"') + t(0, 380, 200, 'NMOS', 'dg-sub').replace('text-anchor="middle"', 'text-anchor="end"');
          o += t(1, 60, 128, 'n-well', 'dg-sub').replace('text-anchor="middle"', 'text-anchor="start"');
          o += (k >= 2 && k < 5 ? t(2, 200, 244, '게이트', 'dg-volt') : '');
          o += (k >= 3 ? dgT(130, 90, 'p+', 'dg-sub') + dgT(270, 90, 'p+', 'dg-sub') + dgT(130, 204, 'n+', 'dg-sub') + dgT(270, 204, 'n+', 'dg-sub') : '');
          o += t(5, 60, 34, 'VDD', 'dg-volt').replace('text-anchor="middle"', 'text-anchor="start"') + t(5, 60, 252, 'GND', 'dg-volt').replace('text-anchor="middle"', 'text-anchor="start"') + t(5, 330, 144, 'Vout', 'dg-volt') + t(5, 128, 142, 'Vin', 'dg-volt');
          return dgSvg('위에서 본 CMOS 인버터: ' + s.label, o + dgT(200, 276, s.q, 'dg-volt').replace('<text ', '<text data-fit-done="1" style="font-size:12.5px" '), '0 14 400 276');
        }
      },
      'memory-compare': {
        title: '메모리 셀 비교: DRAM · SRAM · NAND',
        states: [
          { id: 'dram', label: 'DRAM (1T1C)', q: '커패시터의 전하 유무로 0과 1을 기억',
            desc: '트랜지스터 한 개와 커패시터 한 개로 셀을 만든다. 워드라인이 트랜지스터를 켜면 비트라인과 커패시터가 이어져 전하를 쓰고 읽는다. 전하가 서서히 새기 때문에 주기적으로 다시 써 주는 리프레시가 필요하고, 전원이 꺼지면 값이 사라진다. 셀이 작아 대용량 주기억장치에 쓴다.' },
          { id: 'sram', label: 'SRAM (6T)', q: '맞물린 인버터가 값을 붙잡고 있다',
            desc: '인버터 두 개가 서로의 출력을 입력으로 받아 한 값을 계속 붙잡아 두고, 접근 트랜지스터 두 개로 읽고 쓴다. 모두 6개의 트랜지스터가 든다. 리프레시가 필요 없고 빠르지만 셀이 커서 용량을 키우기 어려워, CPU 캐시처럼 작고 빠른 메모리에 쓴다. 전원이 꺼지면 값이 사라진다.' },
          { id: 'nand', label: 'NAND 플래시', q: '게이트 속에 가둔 전자가 문턱 전압을 바꾼다',
            desc: '절연막으로 둘러싸인 플로팅 게이트에 전자를 넣거나 빼서 트랜지스터의 문턱 전압을 바꾸고, 이 차이로 0과 1을 구분한다. 전자가 절연막에 갇혀 있어서 전원이 꺼져도 값이 남는다. 쓰기와 지우기는 느리지만 집적도가 높아 SSD 같은 저장장치에 쓰이며, 셀을 수직으로 쌓은 3D NAND가 주류이다.' },
        ],
        svg(s) {
          let b = '';
          if (s.id === 'dram') {
            b = `<path class="dg-line" d="M50 70 H350 M180 70 V120 M90 100 V232 M90 145 H140 M220 145 H280 V170 M262 170 H298 M262 182 H298 M280 182 V212 M266 212 H294 M272 219 H288"/>
              <circle cx="180" cy="70" r="3.5" fill="currentColor"/><rect class="dg-fsub" x="140" y="120" width="80" height="50" rx="6"/><rect class="dg-line" x="140" y="120" width="80" height="50" rx="6"/>
              <rect class="dg-ch" x="263" y="171" width="34" height="10"/>
              ${dgT(180, 150, '트랜지스터', 'dg-sub')}${dgT(50, 58, '워드라인 (WL)', 'dg-sub', 'start')}${dgT(90, 252, '비트라인 (BL)', 'dg-sub')}${dgT(306, 180, '커패시터', 'dg-sub', 'start')}${dgT(306, 196, '(전하 저장)', 'dg-sub', 'start')}`;
          } else if (s.id === 'sram') {
            b = `<path class="dg-line" d="M110 100 V140 L160 120 Z M290 200 V160 L240 180 Z M160 120 H320 V180 H290 M240 180 H80 V120 H110" style="fill:none"/>
              ${dgT(135, 96, '인버터 1', 'dg-sub')}${dgT(265, 224, '인버터 2', 'dg-sub')}${dgT(200, 256, '+ 접근 트랜지스터 2개 = 6T', 'dg-sub')}${dgT(200, 60, '서로의 출력이 서로의 입력', 'dg-volt')}`;
          } else {
            b = `<rect class="dg-met" x="60" y="70" width="190" height="22"/><rect class="dg-ox" x="60" y="92" width="190" height="8"/><rect class="dg-ch" x="72" y="100" width="166" height="24" style="fill-opacity:.35"/><rect class="dg-ox" x="60" y="124" width="190" height="10"/><rect class="dg-si" x="60" y="134" width="190" height="46"/><rect class="dg-n" x="60" y="134" width="44" height="22"/><rect class="dg-n" x="206" y="134" width="44" height="22"/>
              ${[100, 130, 160, 190].map(x => `<circle cx="${x}" cy="112" r="4.5" fill="#60a5fa"/>`).join('')}${dgFlow('M155 170 V138')}
              ${dgT(262, 86, '컨트롤 게이트', 'dg-sub', 'start')}${dgT(262, 116, '플로팅 게이트', 'dg-sub', 'start')}${dgT(262, 133, '터널 산화막', 'dg-sub', 'start')}${dgT(262, 168, '채널 (Si)', 'dg-sub', 'start')}
              ${dgT(155, 210, '전자가 터널링으로 들어간다', 'dg-sub')}${dgT(155, 232, '→ 문턱 전압이 올라간다', 'dg-volt')}`;
          }
          return dgSvg('메모리 셀: ' + s.label, `${b}${dgT(200, 290, s.q, 'dg-volt')}`);
        }
      }
      ,
      'nextgen-map': {
        title: '차세대 반도체 기술 지도',
        states: [
          { id: 'all', label: '전체 지도', q: '반도체가 마주한 세 개의 벽',
            desc: '반도체는 더 작게 만들기 어렵고(미세화 한계), 전력과 열이 한계에 부딪히고(전력 벽), 연산 속도를 데이터 공급이 따라가지 못하는(메모리 벽) 세 가지 벽을 만났다. 한 가지 기술로는 풀리지 않아 트랜지스터, 노광·배선, 메모리, 패키징을 함께 바꾸고 있다.' },
          { id: 'tr', label: '트랜지스터', q: '게이트가 채널을 더 많이 감싸는 쪽으로',
            desc: '게이트가 채널을 감싸는 면을 늘려 누설을 줄여 왔다. 지금은 GAA 나노시트가 양산 중이고, 다음 후보는 n형과 p형을 위아래로 쌓는 CFET이다. 더 먼 미래에는 실리콘 대신 2차원 소재 채널도 연구된다.',
            rows: [['GAA 나노시트', '양산'], ['CFET', '연구'], ['2D 소재 채널', '연구']] },
          { id: 'litho', label: '노광·배선', q: '더 가는 선을 새기고, 전원은 뒤로 보낸다',
            desc: 'EUV로 가는 선을 새기고, NA를 키운 High-NA EUV가 도입되기 시작했다. 배선에서는 전원선을 웨이퍼 뒷면으로 옮기는 후면 전력이 앞면 배선의 혼잡과 전압 강하를 줄인다.',
            rows: [['EUV (NA 0.33)', '양산'], ['High-NA EUV', '도입 중'], ['후면 전력', '도입 중']] },
          { id: 'mem', label: '메모리', q: '쌓고, 가까이 붙이고, 새로 만든다',
            desc: 'DRAM을 여러 장 쌓은 HBM이 AI 가속기 옆에서 데이터를 공급하고, 3D NAND는 수백 단까지 셀을 쌓는다. 셀 자체를 쌓는 3D DRAM과, 저항으로 기억하는 새 메모리는 연구와 틈새 적용 단계이다.',
            rows: [['HBM', '양산'], ['3D NAND', '양산'], ['3D DRAM · MRAM 등', '연구']] },
          { id: 'pkg', label: '패키징', q: '큰 칩 하나 대신 작은 칩을 잇고 쌓는다',
            desc: '칩을 기능별로 나눠 만든 칩렛을 인터포저 위에 잇는 2.5D 패키징이 이미 양산 중이다. 칩을 위로 쌓고 구리 패드로 직접 접합하는 하이브리드 본딩은 도입이 시작되었다.',
            rows: [['칩렛 + 2.5D', '양산'], ['하이브리드 본딩 3D', '도입 중'], ['칩렛 표준 (UCIe)', '도입 중']] },
        ],
        svg(s) {
          const N = [['tr', 52, '트랜지스터', '구조 혁신'], ['litho', 150, '노광·배선', '패턴·전력'], ['mem', 248, '메모리', '데이터 공급'], ['pkg', 346, '패키징', '칩 쌓기']];
          const node = ([id, cx, nm, sb]) => {
            const on = s.id === id;
            return `<rect class="dg-fsub" x="${cx - 43}" y="88" width="86" height="46" rx="8"/><rect class="${on ? 'dg-hl' : 'dg-line'}" x="${cx - 43}" y="88" width="86" height="46" rx="8" style="${on ? '' : 'stroke-width:1.4;opacity:.55'}"/>${dgT(cx, 108, nm)}${dgT(cx, 125, sb, 'dg-sub')}`;
          };
          const tree = `<rect class="dg-fsub" x="110" y="12" width="180" height="34" rx="8"/><rect class="dg-line" x="110" y="12" width="180" height="34" rx="8" style="stroke-width:1.4;opacity:.55"/>${dgT(200, 34, '차세대 반도체 기술', 'dg-title')}
            <path class="dg-line" d="M200 46 V66 M52 66 H346 M52 66 V88 M150 66 V88 M248 66 V88 M346 66 V88" style="stroke-width:1.4;opacity:.55"/>${N.map(node).join('')}`;
          let p = '';
          if (s.id === 'all') {
            const W = [['미세화 한계', '줄일수록 어렵다'], ['전력·열 벽', '전력이 곧 한계'], ['메모리 벽', '데이터가 병목']];
            p = W.map(([t, u], i) => { const x = 8 + i * 133; return `<rect class="dg-fsub" x="${x}" y="170" width="118" height="58" rx="8"/><rect class="dg-line" x="${x}" y="170" width="118" height="58" rx="8" style="stroke-width:1.4;opacity:.55"/>${dgT(x + 59, 194, t)}${dgT(x + 59, 214, u, 'dg-sub')}`; }).join('')
              + `${dgArrow(200, 236, 200, 262)}${dgT(200, 286, '해결책은 네 갈래', 'dg-volt')}`;
          } else {
            const ST = { '양산': ['#10b981', '양산'], '도입 중': ['#f59e0b', '도입 중'], '연구': ['#94a3b8', '연구'] };
            p = s.rows.map(([nm, st], i) => { const y = 168 + i * 42, c = ST[st][0];
              return `<rect class="dg-fsub" x="12" y="${y}" width="376" height="34" rx="8"/><rect class="dg-line" x="12" y="${y}" width="376" height="34" rx="8" style="stroke-width:1.2;opacity:.4"/>${dgT(26, y + 22, nm, '', 'start')}<rect x="304" y="${y + 6}" width="72" height="22" rx="11" fill="${c}" fill-opacity=".22" stroke="${c}"/>${dgT(340, y + 21, ST[st][1], 'dg-sub')}`; }).join('');
          }
          return dgSvg('차세대 기술 지도: ' + s.label, `${tree}${p}${dgT(200, 318, s.q, 'dg-volt')}`, '0 0 400 330');
        }
      },
      'transistor-roadmap': {
        title: '트랜지스터 구조의 흐름: 게이트가 감싸는 면',
        states: [
          { id: 'planar', label: '평면', n: 1, era: '2010년 무렵까지', q: '게이트가 채널 위쪽 한 면만 감싼다',
            desc: '게이트가 채널 위쪽 한 면만 감싼다. 소자가 작아지자 게이트가 채널을 충분히 제어하지 못해, 꺼져 있어도 전류가 새는 단채널 효과가 커졌다.' },
          { id: 'finfet', label: 'FinFET', n: 3, era: '2011년 양산 시작 (인텔 22nm)', q: '채널을 핀으로 세워 세 면을 감싼다',
            desc: '채널을 얇은 핀 모양으로 세우고 게이트가 위와 양옆 세 면을 감싼다. 제어력이 좋아져 누설이 줄었고, 오랫동안 표준 구조였다.' },
          { id: 'gaa', label: 'GAA 나노시트', n: 4, era: '2022년~ 삼성 · 2025년~ TSMC·인텔', q: '시트를 게이트가 네 면 모두 감싼다',
            desc: '채널을 눕힌 얇은 시트 여러 장으로 만들고 게이트가 네 면을 모두 감싼다. 삼성이 3nm에서 먼저 양산했고, TSMC와 인텔도 2025년부터 2nm급 공정에 도입했다. 시트의 폭과 장수로 전류를 조절할 수 있다.' },
          { id: 'cfet', label: 'CFET', n: 4, era: '연구 단계 · 2030년대 도입 전망', q: 'n형과 p형을 위아래로 쌓는다',
            desc: 'n형과 p형 트랜지스터를 나란히 놓는 대신 위아래로 쌓아 같은 면적에 두 배의 소자를 넣는다. 연구 기관 imec은 2030년대 초(A7 노드 무렵) 도입을 전망하고, 주요 업체들이 시제품을 선보였다.' },
        ],
        svg(s) {
          let b = '';
          const sub = (y, h) => `<rect class="dg-si" x="90" y="${y}" width="220" height="${h}"/>`;
          if (s.id === 'planar') {
            b = `${sub(212, 52)}<rect class="dg-n" x="90" y="212" width="40" height="16"/><rect class="dg-n" x="270" y="212" width="40" height="16"/><rect class="dg-ch" x="130" y="212" width="140" height="7"/><rect class="dg-ox" x="130" y="205" width="140" height="7"/><rect class="dg-met" x="130" y="140" width="140" height="65"/>
              ${dgArrow(200, 112, 200, 136)}${dgT(200, 104, '게이트 1면', 'dg-volt')}`;
          } else if (s.id === 'finfet') {
            b = `${sub(240, 26)}<rect class="dg-si" x="184" y="140" width="32" height="100"/><path class="dg-met" fill-rule="evenodd" d="M148 120 H252 V240 H148 Z M180 140 H220 V240 H180 Z"/><path class="dg-line dg-hlp" d="M184 238 V144 H216 V238" style="stroke-width:3"/>
              ${dgT(200, 104, '게이트 3면', 'dg-volt')}`;
          } else if (s.id === 'gaa') {
            b = `${sub(262, 22)}<rect class="dg-met" x="140" y="112" width="120" height="150"/>${[136, 174, 212].map(y => `<rect class="dg-ox" x="164" y="${y - 3}" width="72" height="20"/><rect class="dg-si" x="168" y="${y}" width="64" height="14"/><rect class="dg-hl" x="166" y="${y - 2}" width="68" height="18" rx="2"/>`).join('')}
              ${dgT(200, 96, '게이트 4면', 'dg-volt')}`;
          } else {
            b = `${sub(262, 22)}<rect class="dg-met" x="140" y="76" width="120" height="186"/>${[104, 132].map(y => `<rect class="dg-n" x="168" y="${y}" width="64" height="14" style="fill-opacity:.7"/><rect class="dg-hl" x="166" y="${y - 2}" width="68" height="18" rx="2"/>`).join('')}
              <rect class="dg-ox" x="150" y="160" width="100" height="14"/>${[188, 216].map(y => `<rect class="dg-p" x="168" y="${y}" width="64" height="14" style="fill-opacity:.7"/><rect class="dg-hl" x="166" y="${y - 2}" width="68" height="18" rx="2"/>`).join('')}
              ${dgT(272, 124, 'n형 (위)', 'dg-sub', 'start')}${dgT(272, 232, 'p형 (아래)', 'dg-sub', 'start')}${dgT(272, 172, '분리막', 'dg-sub', 'start')}${dgT(200, 60, '게이트 공유 · 두 종류를 수직으로', 'dg-volt')}`;
          }
          return dgSvg('트랜지스터 구조: ' + s.label, `${dgT(200, 28, s.era, 'dg-sub')}${b}${dgT(200, 312, s.q, 'dg-volt')}`, '0 0 400 322');
        }
      },
      'litho-roadmap': {
        title: '노광의 진화: 파장은 짧게, NA는 크게',
        states: [
          { id: 'arfi', label: 'ArF 액침 (193nm)', lam: '파장 193 nm (ArF)', wl: 58, hw: 128, na: 'NA 1.35', size: 43, water: true, q: '물을 채운 렌즈로 193nm 빛을 모은다',
            desc: '파장 193nm의 심자외선을 렌즈와 웨이퍼 사이를 물로 채워 모은다(NA 약 1.35). 이 방식으로 한 번에 새길 수 있는 선폭에는 한계가 있어, 더 가는 패턴은 여러 번 나눠 새기는 멀티 패터닝으로 만들었다.' },
          { id: 'euv', label: 'EUV (13.5nm)', lam: '파장 13.5 nm (EUV)', wl: 16, hw: 28, na: 'NA 0.33', size: 12, water: false, q: '파장을 크게 줄여 한 번에 더 가는 선을',
            desc: '파장 13.5nm의 극자외선을 쓴다. 이 파장은 거의 모든 물질에 흡수되어 렌즈 대신 거울을 쓰고 진공 속에서 노광한다. 파장이 크게 줄어 한 번에 새기는 선이 훨씬 가늘어지고, 멀티 패터닝 횟수가 줄었다.' },
          { id: 'hna', label: 'High-NA EUV', lam: '파장 13.5 nm (EUV)', wl: 16, hw: 52, na: 'NA 0.55', size: 7, water: false, q: 'NA를 키워 더 가는 선을 한 번에',
            desc: '같은 EUV 파장에서 NA를 0.33에서 0.55로 키워 더 가는 선을 새긴다. 인텔이 14A 공정에 먼저 쓸 계획이고 SK hynix도 DRAM용으로 장비를 들였다. 장비가 매우 비싸서 TSMC처럼 기존 EUV를 더 쓰는 쪽을 택한 회사도 있어, 도입 시점은 회사마다 다르다.' },
        ],
        svg(s) {
          const w = s.wl, pts = []; let d = 'M60 62';
          for (let x = 60, up = true; x < 340; x += w / 2, up = !up) d += ` q${w / 4} ${up ? -9 : 9} ${w / 2} 0`;
          const cone = `<path class="dg-fsub" d="M200 214 L${200 - s.hw} 128 H${200 + s.hw} Z" style="fill-opacity:.14"/><path class="dg-line" d="M200 214 L${200 - s.hw} 128 M200 214 L${200 + s.hw} 128" style="stroke-width:1.6"/>`;
          const feat = [0, 1, 2, 3, 4].map(i => `<rect class="dg-met" x="${160 + i * 20}" y="206" width="${Math.max(3, Math.min(10, s.size / 4.5))}" height="8"/>`).join('');
          return dgSvg('노광: ' + s.label, `
            ${dgT(200, 30, s.lam, 'dg-volt')}<path class="dg-line" d="${d}" style="stroke:var(--hl-accent);stroke-width:2"/>${dgArrow(200, 84, 200, 124)}
            ${cone}${s.hw >= 100 ? dgT(200, 150, s.na, 'dg-sub') : dgT(200 + s.hw + 8, 146, s.na, 'dg-sub', 'start')}
            ${s.water ? '<rect class="dg-hk" x="176" y="204" width="48" height="10"/>' + dgT(236, 204, '(물)', 'dg-sub', 'start') : ''}
            <rect class="dg-si" x="110" y="214" width="180" height="12"/>${feat}
            ${dgT(60, 250, '최소 선폭 ≈ k₁·λ/NA  (k₁ = 0.3 가정)', 'dg-sub', 'start')}
            <rect class="dg-ch" x="60" y="260" width="${s.size * 4}" height="16" rx="3" style="fill-opacity:.7"/>${dgT(60 + s.size * 4 + 8, 273, '약 ' + s.size + ' nm', 'dg-volt', 'start')}
            ${dgT(200, 304, s.q, 'dg-volt')}`, '0 0 400 316');
        }
      },
      'power-delivery': {
        title: '전원을 어디로 보낼까: 전면 vs 후면',
        states: [
          { id: 'front', label: '전면 전력 (기존)', back: false, q: '신호선과 전원선이 위쪽 배선층을 함께 쓴다',
            desc: '기존에는 전원선과 신호선이 모두 트랜지스터 위쪽 배선층에 있다. 같은 공간을 나눠 쓰다 보니 배선이 복잡해지고, 전원이 여러 층을 내려오는 동안 전압이 떨어진다.' },
          { id: 'back', label: '후면 전력 (BSPDN)', back: true, q: '전원선은 뒷면에서, 신호선은 앞면에서',
            desc: '전원선을 웨이퍼 뒷면으로 옮기고 앞면은 신호선만 쓴다. 전원이 뒷면에서 짧게 트랜지스터로 연결되어 전압 강하가 줄고 앞면 배선에 여유가 생긴다. 대신 웨이퍼를 뒤집어 얇게 갈고 뒷면에 배선을 만드는 공정이 추가된다. 인텔은 18A에 PowerVia로 도입했고, TSMC는 A16(Super Power Rail)에서 2026년 하반기 양산을 목표로 한다.' },
        ],
        svg(s) {
          const pw = (x1, x2, y) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="7" rx="2" fill="#f59e0b" fill-opacity=".8"/>`;
          const sg = (segs, y) => segs.map(([a, b]) => `<path class="dg-line" d="M${a} ${y} H${b}" style="stroke-width:2"/>`).join('');
          const tr = `<rect class="dg-si" x="40" y="204" width="320" height="22"/>${[70, 150, 230, 310].map(x => `<rect class="dg-n" x="${x - 18}" y="204" width="14" height="10"/><rect class="dg-n" x="${x + 6}" y="204" width="14" height="10"/><rect class="dg-met" x="${x - 4}" y="194" width="10" height="10"/>`).join('')}`;
          let stack = `<rect class="dg-fsub" x="40" y="62" width="320" height="124" rx="6" style="fill-opacity:.06"/>`, extra = '';
          if (!s.back) {
            stack += pw(50, 350, 70) + sg([[60, 150], [180, 260], [290, 340]], 100) + pw(50, 170, 124) + sg([[200, 340]], 128) + sg([[60, 120], [150, 230]], 160) + pw(260, 350, 156);
            extra = `<path d="M110 74 V204 M290 74 V204" stroke="#f59e0b" stroke-width="3" fill="none"/><path class="dg-line" d="M160 128 V194 M240 160 V194" style="stroke-width:1.6"/>
              ${dgArrow(110, 40, 110, 66)}${dgArrow(290, 40, 290, 66)}${dgT(200, 48, '전원 공급 (위에서)', 'dg-volt')}`;
          } else {
            stack += sg([[60, 150], [180, 260], [290, 340]], 90) + sg([[70, 130], [160, 230], [260, 340]], 124) + sg([[60, 120], [150, 250], [280, 340]], 158);
            extra = `<path class="dg-line" d="M160 124 V194 M240 158 V194 M110 90 V124" style="stroke-width:1.6"/>
              <rect class="dg-si" x="40" y="226" width="320" height="14" style="fill-opacity:.2"/>${pw(50, 350, 248)}<path d="M110 204 V252 M290 204 V252" stroke="#f59e0b" stroke-width="3" fill="none"/>
              ${dgArrow(110, 296, 110, 262)}${dgArrow(290, 296, 290, 262)}${dgT(200, 290, '전원 공급 (뒤에서)', 'dg-volt')}`;
          }
          return dgSvg('전원 공급: ' + s.label, `${stack}${tr}${extra}
            <rect x="110" y="317" width="16" height="7" rx="2" fill="#f59e0b" fill-opacity=".8"/>${dgT(132, 324, '전원선', 'dg-sub', 'start')}<path class="dg-line" d="M200 320 H222" style="stroke-width:2"/>${dgT(228, 324, '신호선', 'dg-sub', 'start')}
            ${dgT(200, 348, s.q, 'dg-volt')}`, '0 0 400 358');
        }
      },
      'memory-future': {
        title: '메모리의 다음 단계: 쌓거나, 새로 만들거나',
        states: [
          { id: 'nand', label: '3D NAND', q: '셀을 위로 쌓아 용량을 키운다',
            desc: '평면에서 셀을 더 줄이기 어려워지자 셀을 수직으로 쌓는다. 워드라인 층과 절연층을 번갈아 쌓고 구멍을 수직으로 뚫어 채널을 만든 뒤, 층마다 셀이 생긴다. 층수를 계속 늘려 지금은 수백 단까지 나온다.' },
          { id: 'dram', label: '3D DRAM (연구)', q: '같은 면적에 셀을 층층이 더 넣는다',
            desc: 'DRAM 셀은 지금 한 층에 나란히 놓인다. 셀 자체를 여러 층으로 쌓아 같은 면적에 더 많이 넣으려는 3D DRAM이 연구되고 있다. 3D NAND보다 구조가 까다로워 아직 양산에 이르지 못했다.' },
          { id: 'new', label: '새 메모리', q: '전하 대신 저항으로 기억한다',
            desc: '정보를 전하가 아니라 저항의 높고 낮음으로 저장한다. MRAM은 자석의 방향, ReRAM은 산화물 속 전도 통로, PCM은 물질의 결정·비정질 상태를 쓴다. 전원이 꺼져도 남고 빠르지만, DRAM이나 NAND를 대체할 만큼 집적도와 비용을 맞추지 못해 틈새 용도가 중심이다.' },
        ],
        svg(s) {
          let b = '';
          if (s.id === 'nand') {
            b = [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect class="dg-met" x="80" y="${74 + i * 18}" width="220" height="9"/><rect class="dg-ch" x="170" y="${72 + i * 18}" width="40" height="13" style="fill-opacity:.4"/>`).join('')
              + `<rect class="dg-si" x="182" y="64" width="16" height="164"/><rect class="dg-si" x="60" y="228" width="260" height="14"/>`
              + `${dgT(190, 46, '층수를 계속 늘린다 ↑', 'dg-volt')}${dgT(312, 96, '워드라인', 'dg-sub', 'start')}${dgT(312, 114, '(층마다 셀)', 'dg-sub', 'start')}${dgT(312, 190, '수직 채널', 'dg-sub', 'start')}`;
          } else if (s.id === 'dram') {
            const cell = (x, y) => `<rect class="dg-fsub" x="${x}" y="${y}" width="22" height="26" rx="3"/><rect class="dg-line" x="${x}" y="${y}" width="22" height="26" rx="3" style="stroke-width:1.2"/><rect class="dg-ch" x="${x + 6}" y="${y + 3}" width="10" height="10"/>`;
            b = `${dgT(100, 62, '지금: 한 층', 'dg-sub')}${[0, 1, 2, 3].map(i => cell(44 + i * 28, 150)).join('')}<rect class="dg-si" x="36" y="180" width="124" height="8"/>`
              + `${dgArrow(172, 160, 212, 160)}${dgT(290, 62, '3D DRAM: 층층이', 'dg-sub')}${[0, 1, 2].map(r => [0, 1, 2, 3].map(i => cell(232 + i * 28, 90 + r * 36)).join('')).join('')}<rect class="dg-si" x="224" y="200" width="124" height="8"/>`;
          } else {
            const box = (x, nm, sb, ic) => `<rect class="dg-fsub" x="${x}" y="70" width="116" height="136" rx="8"/><rect class="dg-line" x="${x}" y="70" width="116" height="136" rx="8" style="stroke-width:1.4;opacity:.55"/>${ic}${dgT(x + 58, 232, nm)}${dgT(x + 58, 250, sb, 'dg-sub')}`;
            const mram = `<rect class="dg-met" x="30" y="100" width="80" height="14"/>${dgArrow(50, 107, 90, 107)}<rect class="dg-ox" x="30" y="114" width="80" height="8"/><rect class="dg-met" x="30" y="122" width="80" height="14"/>${dgArrow(50, 129, 90, 129)}${dgT(70, 166, '자화 방향', 'dg-sub')}`;
            const reram = `<rect class="dg-met" x="162" y="92" width="80" height="10"/><rect class="dg-ox" x="162" y="102" width="80" height="48"/><rect class="dg-met" x="162" y="150" width="80" height="10"/><path d="M202 102 V150" stroke="#f59e0b" stroke-width="4"/>${dgT(202, 184, '전도 통로', 'dg-sub')}`;
            const pcm = `<rect class="dg-met" x="294" y="92" width="80" height="10"/><rect class="dg-film" x="294" y="102" width="80" height="50"/>${[0, 1, 2, 3].map(i => [0, 1, 2].map(j => `<circle cx="${304 + i * 8}" cy="${112 + j * 12}" r="2.5" fill="currentColor"/>`).join('')).join('')}${[0, 1, 2, 3].map(i => [0, 1, 2].map(j => `<circle cx="${342 + i * 8 + ((j + i) % 2) * 3}" cy="${110 + j * 12 + (i % 2) * 4}" r="2.5" fill="currentColor"/>`).join('')).join('')}${dgT(334, 170, '결정 | 비정질', 'dg-sub')}`;
            b = box(12, 'MRAM', '자석의 방향', mram) + box(142, 'ReRAM', '산화물 속 길', reram) + box(272, 'PCM', '상 변화', pcm);
          }
          return dgSvg('메모리 미래: ' + s.label, `${b}${dgT(200, 284, s.q, 'dg-volt')}`, '0 0 400 296');
        }
      },
      'packaging-evolution': {
        title: '패키징의 진화: 큰 칩 하나에서 쌓는 칩으로',
        states: [
          { id: 'mono', label: '큰 칩 하나', q: '한 칩에 모든 기능을 담는다',
            desc: '프로세서, 캐시, 입출력을 한 칩에 모두 담는다. 칩이 커질수록 불량이 한 곳에만 생겨도 칩 전체를 버려야 해서 수율이 떨어지고 비용이 오른다.' },
          { id: 'chiplet', label: '칩렛 + 2.5D', q: '작은 칩을 인터포저 위에 나란히 잇는다',
            desc: '기능별로 작은 칩(칩렛)을 따로 만들어 인터포저 위에 나란히 붙인다. 필요한 칩만 최신 공정으로 만들 수 있고, HBM도 이 방식으로 프로세서 옆에 붙는다. UCIe 같은 표준으로 칩렛을 잇는 시도도 늘고 있다.' },
          { id: 'stack', label: '3D 적층', q: '칩을 위로 쌓아 거리를 줄인다',
            desc: '칩을 위로 쌓고 칩 사이를 구리 패드로 직접 접합하는 하이브리드 본딩과 TSV로 잇는다. 연결 거리가 짧아지고 연결 수가 크게 늘어난다. 대신 안쪽 칩의 열이 빠져나가기 어렵고 접합 공정이 까다롭다.' },
        ],
        svg(s) {
          const balls = [90, 130, 170, 210, 250, 290, 330].map(x => `<circle cx="${x}" cy="272" r="6" fill="#94a3b8"/>`).join('');
          const base = (y0) => `<rect class="dg-fsub" x="60" y="${y0}" width="280" height="16" style="fill-opacity:.3"/><rect class="dg-line" x="60" y="${y0}" width="280" height="16" style="stroke-width:1.2"/>${dgT(200, y0 + 12, '패키지 기판', 'dg-sub')}`;
          let b = '';
          if (s.id === 'mono') {
            b = `${base(240)}<rect class="dg-si dg-hlp" x="100" y="168" width="200" height="64"/>${dgT(200, 206, '큰 칩 하나', '')}${dgT(200, 150, '프로세서 · 캐시 · 입출력 전부', 'dg-sub')}`;
          } else if (s.id === 'chiplet') {
            const hbm = (x) => [0, 1, 2, 3].map(i => `<rect class="dg-si" x="${x}" y="${176 + i * 10}" width="34" height="8"/>`).join('') + `<rect class="dg-met" x="${x}" y="216" width="34" height="6"/>` + dgT(x + 17, 170, 'HBM', 'dg-sub');
            b = `${base(244)}<rect class="dg-ox" x="64" y="224" width="272" height="20"/>${dgT(200, 238, '인터포저', 'dg-sub')}${hbm(70)}${hbm(250)}<rect class="dg-si dg-hlp" x="116" y="168" width="82" height="54"/>${dgT(157, 200, 'GPU', '')}<rect class="dg-si dg-hlp" x="208" y="190" width="34" height="32"/>${dgT(225, 210, 'I/O', 'dg-sub')}<rect class="dg-si dg-hlp" x="296" y="196" width="34" height="26"/>`;
          } else {
            b = `${base(244)}<rect class="dg-si" x="110" y="196" width="180" height="40"/>${dgT(200, 222, '아래 칩 (로직)', 'dg-sub')}${Array.from({ length: 16 }, (_, i) => `<rect class="dg-met" x="${126 + i * 10}" y="191" width="5" height="5"/>`).join('')}<rect class="dg-si dg-hlp" x="126" y="150" width="148" height="41"/>${dgT(200, 176, '위 칩 (캐시 · 메모리)', 'dg-sub')}
              ${dgT(200, 134, '구리 패드로 직접 접합 (하이브리드 본딩)', 'dg-sub')}<path class="dg-line" d="M150 196 V238 M200 196 V238 M250 196 V238" style="stroke:#f59e0b;stroke-width:2.2"/>`;
          }
          return dgSvg('패키징: ' + s.label, `${b}${balls}${dgT(200, 304, s.q, 'dg-volt')}`, '0 104 400 212');
        }
      }

    };
    // ===== 주제별 전용 그림 (1차: 포토·식각·배선) =====
    // 같은 그림을 여러 주제에 돌려 쓰지 않도록, 주제마다 그 내용만 보여 주는 그림을 따로 둔다. 항목 모양은 위 DIAGRAMS 와 같다.
    const dgR = (x1, x2, y, h, c, ex = '') => `<rect class="${c}" x="${x1}" y="${y}" width="${x2 - x1}" height="${h}" ${ex}/>`;
    Object.assign(DIAGRAMS, {
      'resist-tone': {
        title: '포토레지스트: 포지티브와 네거티브',
        states: [
          { id: 'pos', label: '포지티브 PR',
            desc: '빛을 받은 부분이 현상액에 녹는 감광막이다. 마스크의 투명한 자리가 뚫리고, 어두운 부분 아래의 감광막이 남는다. 미세 패턴에 유리해서 요즘 가장 널리 쓰인다.' },
          { id: 'neg', label: '네거티브 PR',
            desc: '빛을 받은 부분이 굳어(가교) 현상액에 녹지 않는 감광막이다. 빛 받은 자리가 남고 나머지가 씻겨 나가서 마스크와 반대 모양이 된다. 현상액이 스며들어 부풀기 쉬워 미세 패턴에는 불리하다.' },
          { id: 'car', label: '화학증폭형(CAR)',
            desc: '빛을 받으면 광산발생제(PAG)가 산(H⁺)을 만든다. 노광 뒤 가열(PEB)하는 동안 이 산이 촉매처럼 수많은 반응을 연쇄로 일으켜, 적은 빛으로도 충분히 반응한다(감도가 높다). KrF·ArF·EUV용 감광막이 이 방식이다. 단, 산이 퍼지는 거리만큼 선 가장자리가 거칠어질(LER) 수 있다.' },
        ],
        svg(s) {
          const mask = dgR(30, 130, 104, 12, 'dg-mask') + dgR(210, 310, 104, 12, 'dg-mask') + dgT(316, 114, '포토마스크', 'dg-sub', 'start');
          const beam = (y2) => [150, 170, 190].map(x => dgFlow(`M${x} 70 V${y2}`)).join('') + dgT(170, 62, 'UV 빛', 'dg-volt');
          let pr = '', ex = '', lab = '';
          if (s.id === 'pos') {
            pr = dgR(30, 130, 176, 30, 'dg-pr') + dgR(210, 310, 176, 30, 'dg-pr') + dgR(130, 210, 176, 30, 'dg-prx');
            ex = beam(170) + dgT(170, 196, '녹아 없어짐', 'dg-sub');
          } else if (s.id === 'neg') {
            pr = dgR(130, 210, 176, 30, 'dg-pr') + dgR(30, 130, 176, 30, 'dg-prx') + dgR(210, 310, 176, 30, 'dg-prx');
            ex = beam(170) + dgT(80, 196, '씻겨 나감', 'dg-sub') + dgT(260, 196, '씻겨 나감', 'dg-sub');
          } else {
            pr = dgR(30, 310, 176, 30, 'dg-pr') + dgR(130, 210, 176, 30, 'dg-prx');
            ex = beam(146) + dgT(170, 164, 'PAG → 산(H⁺) 생성', 'dg-volt') +
              [[150, 192], [170, 186], [190, 192]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="currentColor"/>`).join('') +
              dgArrow(126, 191, 104, 191) + dgArrow(214, 191, 236, 191) + dgT(66, 196, '산이 퍼지며', 'dg-sub') + dgT(274, 196, '연쇄 반응', 'dg-sub');
          }
          return dgSvg('포토레지스트: ' + s.label, `
            ${dgR(30, 310, 232, 30, 'dg-fsub')}${dgR(30, 310, 206, 26, 'dg-film')}${pr}${mask}${ex}
            ${dgT(316, 192, '감광막(PR)', 'dg-sub', 'start')}${dgT(316, 223, '막', 'dg-sub', 'start')}${dgT(316, 252, '웨이퍼', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 40 400 260');
        }
      },
      'exposure-scanner': {
        title: '노광 장비(스캐너)의 구조',
        states: [
          { id: 'light', label: '광원·조명계',
            desc: '광원에서 나온 빛(KrF 248 nm, ArF 193 nm 등)을 조명계가 세기와 방향이 고르게 다듬어 레티클로 보낸다. 빛이 한쪽으로 치우치면 웨이퍼 위치에 따라 선폭이 달라진다.' },
          { id: 'reticle', label: '레티클',
            desc: '레티클(포토마스크)에는 회로 패턴이 웨이퍼 위 크기의 4배로 새겨져 있다. 빛은 투명한 부분만 통과해 패턴 모양의 빛이 된다. 먼지가 앉으면 모든 칩에 같은 불량이 찍히므로 펠리클이라는 보호막을 씌운다.' },
          { id: 'lens', label: '투영 렌즈',
            desc: '투영 렌즈가 레티클의 패턴을 1/4로 줄여 웨이퍼에 맺는다. 렌즈가 모을 수 있는 빛의 각도(NA)가 클수록 더 가는 선을 그린다. EUV는 빛이 렌즈에 흡수되어서 렌즈 대신 거울을 쓴다.' },
          { id: 'scan', label: '스텝 앤 스캔',
            desc: '스캐너는 레티클과 웨이퍼를 서로 반대 방향으로 움직이며, 가느다란 띠 모양의 빛으로 훑어서 한 칸(샷)을 노광한다. 한 칸이 끝나면 웨이퍼가 다음 칸으로 건너가 같은 일을 되풀이해 웨이퍼 전체를 채운다.' },
        ],
        svg(s) {
          const on = (ids, box) => ids.includes(s.id) ? `<rect class="dg-hl" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="5"/>` : '';
          const lab = (y, t) => dgT(254, y, t, 'dg-sub', 'start');
          return dgSvg('노광 장비 구조: ' + s.label, `
            <polygon points="125,92 215,92 188,198 152,198" fill="#fbbf24" fill-opacity=".22"/>
            ${dgR(130, 210, 12, 22, 'dg-hk')}${dgR(120, 220, 44, 22, 'dg-fsub')}
            ${dgR(100, 138, 84, 8, 'dg-mask')}${dgR(152, 188, 84, 8, 'dg-mask')}${dgR(202, 240, 84, 8, 'dg-mask')}
            <ellipse class="dg-hk" cx="170" cy="118" rx="62" ry="7"/><ellipse class="dg-hk" cx="170" cy="144" rx="50" ry="7"/><ellipse class="dg-hk" cx="170" cy="170" rx="34" ry="7"/>
            ${dgR(140, 200, 206, 8, 'dg-si')}${dgR(120, 220, 214, 20, 'dg-fsub')}
            ${on(['light'], [112, 6, 116, 64])}${on(['reticle'], [92, 78, 156, 20])}${on(['lens'], [102, 106, 136, 80])}
            ${on(['scan'], [112, 200, 116, 36])}
            ${lab(26, '광원')}${lab(58, '조명계')}${lab(94, '레티클 (4배 크기)')}${lab(146, '투영 렌즈 (1/4 축소)')}${lab(214, '웨이퍼')}${lab(232, '웨이퍼 스테이지')}
            ${s.id === 'scan' ? dgT(92, 106, '레티클 ←', 'dg-volt', 'end') + dgT(108, 228, '웨이퍼 →', 'dg-volt', 'end') : ''}
            ${dgT(170, 262, s.label, 'dg-volt')}`, '0 0 400 272');
        }
      },
      'multi-patterning': {
        title: '멀티 패터닝: 피치를 절반으로',
        states: [
          { id: 'mandrel', label: 'SADP ① 맨드릴',
            desc: '한 번의 노광으로 찍을 수 있는 넉넉한 간격으로 맨드릴(임시 기둥)을 만든다. 이 간격(피치)은 최종 패턴의 두 배다.' },
          { id: 'deposit', label: 'SADP ② 스페이서 증착',
            desc: '맨드릴의 위·옆·바닥 전체에 얇은 막을 고르게 입힌다. 이 막의 두께가 최종 선폭을 정한다. 그래서 ALD처럼 두께를 정밀하게 조절하는 방식을 쓴다.' },
          { id: 'etch', label: 'SADP ③ 스페이서 식각',
            desc: '수직으로만 깎는 식각(이방성)으로 위와 바닥의 막을 걷어내면, 맨드릴 옆면에 붙은 막(스페이서)만 남는다.' },
          { id: 'strip', label: 'SADP ④ 맨드릴 제거',
            desc: '맨드릴만 골라 없애면 스페이서가 선 모양으로 남는다. 맨드릴 하나가 선 두 개를 만들어서 선의 수는 두 배, 간격(피치)은 절반이 된다. 이 패턴으로 아래 막을 식각한다.' },
          { id: 'lele', label: 'LELE (두 번 노광·식각)',
            desc: '마스크 두 장으로 선을 절반씩 나눠 따로 노광·식각한다. 두 번째 패턴이 첫 번째 사이에 정확히 들어가야 해서 겹침 정밀도(오버레이)가 중요하고, 공정이 늘어 비용이 든다. SADP는 간격이 스스로 정해져 오버레이 부담이 적다.' },
        ],
        svg(s) {
          if (s.id === 'lele') {
            const row = (xs, y, c) => xs.map(x => dgR(x, x + 20, y, 22, c)).join('');
            return dgSvg('멀티 패터닝: ' + s.label, `
              ${dgT(30, 60, '마스크 1 → 노광·식각 (피치 80)', 'dg-sub', 'start')}${row([50, 130, 210, 290], 68, 'dg-pr')}
              ${dgT(30, 130, '마스크 2 → 노광·식각 (피치 80, 40 밀려 있음)', 'dg-sub', 'start')}${row([90, 170, 250], 138, 'dg-hk')}
              ${dgArrow(170, 168, 170, 196)}
              ${dgT(30, 214, '합치면 피치 40', 'dg-volt', 'start')}${row([50, 130, 210, 290], 224, 'dg-pr')}${row([90, 170, 250], 224, 'dg-hk')}
              ${dgT(170, 284, s.label, 'dg-volt')}`, '0 40 400 260');
          }
          const M = [60, 140, 220];
          let body = '';
          if (s.id === 'deposit') body += dgR(30, 310, 210, 20, 'dg-hk') + M.map(x => dgR(x - 20, x + 40, 160, 20, 'dg-hk') + dgR(x - 20, x, 180, 50, 'dg-hk') + dgR(x + 20, x + 40, 180, 50, 'dg-hk')).join('');
          if (s.id === 'etch') body += M.map(x => dgR(x - 20, x, 180, 50, 'dg-hk') + dgR(x + 20, x + 40, 180, 50, 'dg-hk')).join('');
          if (s.id === 'strip') body += M.map(x => dgR(x - 20, x, 180, 50, 'dg-hk') + dgR(x + 20, x + 40, 180, 50, 'dg-hk')).join('');
          if (s.id !== 'strip') body += M.map(x => dgR(x, x + 20, 180, 50, 'dg-mask')).join('');
          const dim = s.id === 'strip' ? `${dgT(70, 150, '피치 40', 'dg-volt')}<path class="dg-line" d="M50 158 H90 M50 154 V162 M90 154 V162"/>`
            : `${dgT(110, 150, '피치 80', 'dg-volt')}<path class="dg-line" d="M70 158 H150 M70 154 V162 M150 154 V162"/>`;
          const lbl = { mandrel: '맨드릴', deposit: '스페이서 막', etch: '스페이서', strip: '스페이서' }[s.id];
          return dgSvg('멀티 패터닝: ' + s.label, `
            ${dgR(30, 310, 250, 22, 'dg-fsub')}${dgR(30, 310, 230, 20, 'dg-film')}${body}${dim}
            ${dgT(316, 216, lbl, 'dg-sub', 'start')}${dgT(316, 244, '아래 막', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 100 400 200');
        }
      },
      'opc': {
        title: 'OPC: 빛 번짐을 미리 보정하기',
        states: [
          { id: 'ideal', label: '① 설계 패턴',
            desc: '칩 설계에서는 선을 이렇게 반듯한 직사각형으로 그린다. 웨이퍼 위에도 이 모양 그대로 만들어지길 바란다.' },
          { id: 'blur', label: '② 보정 없이 노광',
            desc: '패턴이 노광 파장에 가까울 만큼 작아지면 빛이 퍼지며(회절) 모양이 흐려진다. 모서리는 둥글어지고 선 끝은 짧아져서(라인 엔드 풀백) 설계와 다른 모양이 찍힌다.' },
          { id: 'opc', label: '③ OPC 마스크',
            desc: 'OPC(광학 근접 보정)는 이 번짐을 미리 계산해서 마스크 모양을 일부러 바꿔 둔다. 줄어들 선 끝을 넓게(해머헤드) 만들고, 모서리에는 세리프라는 작은 돌기를 더하기도 한다.' },
          { id: 'result', label: '④ 보정 후 결과',
            desc: '보정한 마스크로 노광하면 빛 번짐이 보정분과 맞물려 설계에 훨씬 가까운 모양이 찍힌다. 칩 전체의 패턴마다 이 계산을 해야 해서 컴퓨터 계산량이 매우 크다.' },
          { id: 'sraf', label: '⑤ 보조 패턴(SRAF)',
            desc: '외따로 있는 선 옆에는 아주 가는 보조 패턴(SRAF)을 둔다. 너무 가늘어서 웨이퍼에는 찍히지 않지만, 빛이 느끼는 주변을 촘촘한 패턴처럼 만들어서 초점이 조금 어긋나도 선폭이 덜 변한다(초점 심도 확대).' },
        ],
        svg(s) {
          const target = '<rect class="dg-depl" x="140" y="60" width="60" height="160"/>';
          let body = '', lbl = '', note = '';
          if (s.id === 'ideal') { body = dgR(140, 200, 60, 160, 'dg-mask'); lbl = '설계한 모양'; }
          if (s.id === 'blur') { body = target + '<rect class="dg-pr" x="143" y="84" width="54" height="112" rx="26"/>'; lbl = '웨이퍼에 찍힌 모양'; note = dgT(216, 76, '선 끝이 짧아짐', 'dg-volt', 'start') + dgT(216, 214, '모서리가 둥글어짐', 'dg-volt', 'start'); }
          if (s.id === 'opc') { body = '<path class="dg-mask" d="M126 60 H214 V82 H200 V198 H214 V220 H126 V198 H140 V82 H126 Z"/>'; lbl = '보정한 마스크'; note = dgT(224, 72, '끝을 넓힘(해머헤드)', 'dg-volt', 'start'); }
          if (s.id === 'result') { body = target + '<rect class="dg-pr" x="141" y="63" width="58" height="154" rx="9"/>'; lbl = '보정 후 웨이퍼'; note = dgT(216, 150, '설계와 거의 같음', 'dg-volt', 'start'); }
          if (s.id === 'sraf') { body = dgR(155, 185, 60, 160, 'dg-mask') + dgR(110, 118, 60, 160, 'dg-mask', 'style="fill-opacity:.45"') + dgR(222, 230, 60, 160, 'dg-mask', 'style="fill-opacity:.45"'); lbl = '주 패턴 + 보조 패턴'; note = dgT(170, 244, '보조 패턴은 웨이퍼에 안 찍힘', 'dg-volt'); }
          return dgSvg('OPC: ' + s.label, `${body}${dgT(170, 38, lbl, 'dg-sub')}${note}${dgT(170, 284, s.label, 'dg-volt')}`);
        }
      },
      'wet-etch': {
        title: '습식 식각: 약액이 녹여내는 모양',
        states: [
          { id: 'start', label: '① 약액에 닿음',
            desc: '습식 식각은 웨이퍼를 식각 약액(산·염기 용액)에 담가 막을 화학 반응으로 녹여내는 방식이다. 마스크가 덮지 않은 구멍으로 약액이 닿으면 반응이 시작된다.' },
          { id: 'mid', label: '② 사방으로 퍼짐',
            desc: '약액은 모든 방향으로 비슷한 속도로 막을 녹인다(등방성). 아래로 파고드는 만큼 옆으로도 파고들어서 마스크 아래까지 깎여 나간다.' },
          { id: 'end', label: '③ 언더컷',
            desc: '막 두께만큼 파고들어 아래층에 닿으면 식각이 끝난다. 이때 옆으로도 막 두께만큼 깎인 언더컷이 생긴다. 그래서 선폭이 막 두께보다 작은 미세 패턴에는 쓰기 어렵다.' },
          { id: 'sel', label: '④ 높은 선택비',
            desc: '대신 약액은 녹이는 물질이 정해져 있어 아래층은 거의 깎이지 않는다(선택비가 높다). 예를 들어 불산(HF)은 산화막은 녹이지만 실리콘은 거의 건드리지 않는다. 장비가 단순하고 빠르며 플라즈마 손상이 없어서, 막 전체를 벗기거나 세정할 때 많이 쓴다.' },
        ],
        svg(s) {
          const r = { start: 18, mid: 42, end: 60, sel: 60 }[s.id];
          const cav = `<path class="dg-void" d="M${120 - r} 140 A${r} ${r} 0 0 0 120 ${140 + r} H220 A${r} ${r} 0 0 0 ${220 + r} 140 Z"/>`;
          const ex = s.id === 'end' ? dgT(88, 168, '언더컷', 'dg-volt') + dgT(252, 168, '언더컷', 'dg-volt')
            : s.id === 'sel' ? dgT(170, 224, '아래층은 거의 안 깎임', 'dg-volt') : '';
          return dgSvg('습식 식각: ' + s.label, `
            ${dgR(30, 310, 200, 40, 'dg-si')}${dgR(30, 310, 140, 60, 'dg-film')}${cav}
            ${dgR(30, 120, 124, 16, 'dg-mask')}${dgR(220, 310, 124, 16, 'dg-mask')}
            ${[150, 170, 190].map(x => dgArrow(x, 78, x, 116)).join('')}${dgT(170, 68, '식각 약액', 'dg-volt')}${ex}
            ${dgT(316, 134, '마스크', 'dg-sub', 'start')}${dgT(316, 175, '식각할 막', 'dg-sub', 'start')}${dgT(316, 224, '아래층', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 40 400 260');
        }
      },
      'bowing': {
        title: '보잉: 측벽이 불룩해지는 이유',
        states: [
          { id: 'ion', label: '① 이상적인 식각',
            desc: '깊은 홀을 식각할 때 이온이 위에서 아래로 곧게 떨어져 바닥만 깎는 것이 이상적이다. 측벽은 거의 그대로 수직으로 남는다.' },
          { id: 'scatter', label: '② 이온이 튕김',
            desc: '그런데 일부 이온은 마스크 모서리나 측벽 위쪽에 부딪혀 튕겨 나가, 맞은편 측벽 중간을 때린다. 한 곳이 계속 얻어맞으면 옆으로 깎여 나간다.' },
          { id: 'bow', label: '③ 보잉 발생',
            desc: '그 결과 측벽 중간이 바깥으로 불룩한 활 모양(보잉)이 생긴다. 이웃한 홀과의 간격이 줄어 단락 위험이 커지고, 이어지는 증착에서 홀 속이 빈틈없이 채워지지 않을 수 있다.' },
          { id: 'fix', label: '④ 대책',
            desc: '식각 가스에서 생기는 폴리머로 측벽을 보호하고(패시베이션), 압력과 바이어스 전압을 조절해 이온의 산란을 줄이며, 마스크 모양을 다듬어서 보잉을 줄인다.' },
        ],
        svg(s) {
          const path = { ion: '<rect class="dg-void" x="140" y="125" width="60" height="70"/>',
            scatter: '<rect class="dg-void" x="140" y="125" width="60" height="90"/>',
            bow: '<path class="dg-void" d="M140 125 C140 142 126 152 126 170 C126 190 145 198 146 225 H194 C195 198 214 190 214 170 C214 152 200 142 200 125 Z"/>',
            fix: '<rect class="dg-void" x="140" y="125" width="60" height="100"/>' + dgR(140, 145, 125, 100, 'dg-pr') + dgR(195, 200, 125, 100, 'dg-pr') }[s.id];
          let ex = '';
          if (s.id === 'ion') ex = [150, 170, 190].map(x => dgArrow(x, 62, x, 100)).join('') + dgT(170, 54, '이온 (수직 입사)', 'dg-volt');
          if (s.id === 'scatter') ex = dgArrow(190, 62, 199, 148) + dgArrow(199, 150, 142, 180) + '<circle cx="142" cy="181" r="6" class="dg-hl" fill="none" stroke="var(--hl-accent)" stroke-width="2.4"/>' + dgT(170, 54, '튕긴 이온이 맞은편 중간을 때림', 'dg-volt');
          if (s.id === 'bow') ex = dgArrow(114, 170, 126, 170) + dgArrow(226, 170, 214, 170) + dgT(170, 100, '가장 불룩한 곳', 'dg-volt');
          if (s.id === 'fix') ex = dgT(170, 100, '측벽 보호막(폴리머)', 'dg-volt');
          return dgSvg('보잉: ' + s.label, `
            ${dgR(30, 310, 235, 30, 'dg-fsub')}${dgR(30, 310, 125, 110, 'dg-film')}${path}
            ${dgR(30, 140, 105, 20, 'dg-mask')}${dgR(200, 310, 105, 20, 'dg-mask')}${ex}
            ${dgT(316, 118, '마스크', 'dg-sub', 'start')}${dgT(316, 185, '식각할 막', 'dg-sub', 'start')}${dgT(316, 254, '아래층', 'dg-sub', 'start')}
            ${dgT(170, 288, s.label, 'dg-volt')}`);
        }
      },
      'selectivity': {
        title: '식각 선택비',
        states: [
          { id: 'high', label: '선택비 높음',
            desc: '선택비가 높으면 식각할 막만 빠르게 깎이고, 마스크와 아래층은 거의 그대로 남는다. 막이 다 뚫린 뒤 조금 더 식각해도(과도 식각) 아래층이 안전하다.' },
          { id: 'low', label: '선택비 낮음',
            desc: '선택비가 낮으면 막이 뚫리기 전에 마스크가 얇아져서 패턴이 무너지고, 막이 뚫린 뒤에는 아래층까지 파고든다. 아래층이 깎이면 소자 특성이 달라지거나 불량이 된다.' },
          { id: 'calc', label: '선택비 계산',
            desc: '선택비는 두 물질의 식각 속도의 비이다. 예를 들어 막이 분당 100 nm, 마스크가 분당 20 nm 깎이면 선택비는 5 : 1이다(예시 값). 막을 두껍게 팔수록 높은 선택비가 필요하고, 그렇지 않으면 마스크를 그만큼 두껍게 올려야 한다.' },
        ],
        svg(s) {
          if (s.id === 'calc') {
            return dgSvg('식각 선택비: ' + s.label, `
              ${dgT(170, 44, '선택비 = 막 식각 속도 ÷ 마스크 식각 속도', 'dg-volt')}
              ${dgT(30, 96, '막', 'dg-t', 'start')}${dgR(90, 270, 80, 24, 'dg-film')}${dgT(276, 97, '100 nm/분', 'dg-sub', 'start')}
              ${dgT(30, 146, '마스크', 'dg-t', 'start')}${dgR(90, 126, 130, 24, 'dg-mask')}${dgT(132, 147, '20 nm/분', 'dg-sub', 'start')}
              ${dgT(170, 208, '100 ÷ 20 = 5', 'dg-volt')}${dgT(170, 234, '→ 선택비 5 : 1 (예시)', 'dg-t')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const hi = s.id === 'high';
          const hole = hi ? dgR(140, 200, 125, 82, 'dg-void') : dgR(140, 200, 125, 115, 'dg-void');
          const mTop = hi ? 101 : 119;
          return dgSvg('식각 선택비: ' + s.label, `
            ${dgR(30, 310, 205, 60, 'dg-si')}${dgR(30, 310, 125, 80, 'dg-film')}${hole}
            <path class="dg-depl" d="M30 95 H140 V125 M200 125 V95 H310"/>
            ${dgR(30, 140, mTop, 125 - mTop, 'dg-mask')}${dgR(200, 310, mTop, 125 - mTop, 'dg-mask')}
            ${[150, 170, 190].map(x => dgArrow(x, 58, x, 92)).join('')}${dgT(170, 50, '이온', 'dg-volt')}
            ${dgT(316, 112, '마스크', 'dg-sub', 'start')}${dgT(316, 168, '식각할 막', 'dg-sub', 'start')}${dgT(316, 240, '아래층', 'dg-sub', 'start')}
            ${hi ? dgT(170, 232, '아래층 안전', 'dg-volt') : dgT(170, 262, '아래층까지 파임', 'dg-off')}
            ${dgT(170, 288, s.label, 'dg-volt')}`);
        }
      },
      'low-k': {
        title: 'Low-k 절연막: 배선 사이의 정전용량',
        states: [
          { id: 'sio2', label: 'SiO₂ (k≈3.9)',
            desc: '이웃한 배선은 절연막을 사이에 둔 커패시터가 된다. 그 정전용량(C)은 절연막의 비유전율 k에 비례하고, 신호 지연(RC)과 전력 소모를 키운다. 전통적으로 쓴 실리콘 산화막(SiO₂)은 k가 약 3.9다.' },
          { id: 'lowk', label: 'Low-k (k≈2.5~3)',
            desc: '산화막에 탄소를 섞는(SiOC) 식으로 k를 3 안팎까지 낮춘다. k가 낮은 만큼 정전용량이 줄어 신호가 빨라지고 전력도 줄어든다.' },
          { id: 'ulk', label: '초저유전율 (k<2.5)',
            desc: '절연막에 작은 구멍(기공)을 많이 만들면 k를 2.5 아래로 더 낮출 수 있다. 공기의 k가 1에 가깝기 때문이다. 대신 막이 약해서 CMP 때 깨지기 쉽고, 식각·세정 중 손상되어 k가 다시 올라갈 수 있다.' },
          { id: 'air', label: '에어갭 (k≈1)',
            desc: '배선 사이를 아예 비워 공기로 두는 에어갭도 쓰인다. 정전용량은 가장 작지만 구조가 약해지고 공정이 어려워 일부 층에만 적용된다.' },
        ],
        svg(s) {
          const grid = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) grid.push([36 + c * 31 + (r % 2) * 15, 110 + r * 21]);
          const sel = { sio2: [], lowk: grid.filter((_, i) => i % 4 === 1), ulk: grid, air: [] }[s.id];
          const dots = sel.filter(p => !((p[0] > 94 && p[0] < 166 || p[0] > 214 && p[0] < 286) && p[1] > 122 && p[1] < 218) && p[0] < 300 && p[1] < 222)
            .map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${s.id === 'ulk' ? 3.8 : 3}" fill="var(--tbl-bg)" stroke="currentColor" stroke-opacity=".5"/>`).join('');
          const air = s.id === 'air' ? '<rect class="dg-void" x="164" y="126" width="52" height="88"/><path class="dg-depl" d="M164 126 H216 V214 H164 Z"/>' : '';
          const field = [146, 170, 194].map(y => `<path d="M164 ${y} H216" stroke="currentColor" stroke-width="1.6" stroke-opacity=".55" stroke-dasharray="4 3" fill="none"/>`).join('');
          return dgSvg('Low-k: ' + s.label, `
            ${dgR(30, 310, 100, 140, 'dg-ox')}${dots}${air}
            ${dgR(100, 164, 126, 88, 'dg-cu')}${dgR(216, 280, 126, 88, 'dg-cu')}${field}
            ${dgT(132, 176, '+', 'dg-t')}${dgT(248, 176, '−', 'dg-t')}${dgT(132, 118, '배선 A', 'dg-sub')}${dgT(248, 118, '배선 B', 'dg-sub')}
            ${dgT(190, 232, 'C ∝ k', 'dg-volt')}${dgT(316, 170, '절연막', 'dg-sub', 'start')}
            ${dgT(170, 272, s.label, 'dg-volt')}`, '0 80 400 210');
        }
      },
      'cmp': {
        title: 'CMP: 화학적·기계적으로 평탄하게',
        states: [
          { id: 'tool', label: '① 장비 구조',
            desc: 'CMP(화학적 기계 연마) 장비는 웨이퍼를 아래로 향하게 연마 헤드에 붙여, 회전하는 연마 패드에 눌러 대고 그 사이에 연마 입자와 약품이 섞인 슬러리를 흘려 넣는다. 헤드와 패드가 함께 돌면서 웨이퍼 전체가 고르게 닳는다.' },
          { id: 'remove', label: '② 깎아내는 중',
            desc: '슬러리의 약품이 표면을 화학적으로 무르게 만들고, 연마 입자와 패드가 그것을 기계적으로 긁어낸다. 튀어나온 곳이 먼저 닳기 때문에 표면이 점점 평평해진다.' },
          { id: 'flat', label: '③ 평탄화 완료',
            desc: '배선 홈 밖의 구리가 다 닳아 없어지고 절연막이 드러나면 연마를 멈춘다. 모터 전류나 빛 반사의 변화로 끝나는 때를 알아낸다(종점 검출). 홈 안의 구리만 남아 배선이 되고 표면은 평탄하다.' },
          { id: 'dish', label: '④ 과연마 문제',
            desc: '너무 오래 연마하면 넓은 구리 배선은 가운데가 움푹 패이고(디싱), 배선이 촘촘한 곳은 절연막까지 얇아진다(침식). 두께가 흔들리면 저항이 달라지고 위에 쌓는 층도 어긋난다.' },
        ],
        svg(s) {
          if (s.id === 'tool') {
            return dgSvg('CMP 장비: ' + s.label, `
              ${dgR(40, 300, 196, 22, 'dg-fsub')}${dgR(40, 300, 182, 14, 'dg-hk')}
              ${dgR(120, 240, 112, 40, 'dg-fsub')}${dgR(132, 228, 152, 8, 'dg-si')}${dgR(132, 228, 160, 22, 'dg-si', 'style="fill-opacity:.55"')}${dgR(132, 228, 178, 4, 'dg-cu')}
              <path d="M276 150 q-6 10 0 14 q6 -4 0 -14 Z" fill="#f472b6"/>${dgArrow(276, 126, 276, 146)}${dgT(276, 118, '슬러리', 'dg-volt')}
              ${dgArrow(134, 98, 226, 98)}${dgT(180, 90, '헤드 회전', 'dg-sub')}${dgArrow(84, 238, 256, 238)}${dgT(170, 256, '플래튼(패드) 회전', 'dg-sub')}
              ${dgT(316, 134, '연마 헤드', 'dg-sub', 'start')}${dgT(316, 172, '웨이퍼', 'dg-sub', 'start')}${dgT(316, 192, '연마 패드', 'dg-sub', 'start')}
              ${dgT(170, 288, s.label, 'dg-volt')}`, '0 70 400 230');
          }
          const ox = (extra) => `<path class="dg-ox" d="${extra}"/>`;
          if (s.id === 'dish') {
            return dgSvg('CMP: ' + s.label, `
              ${dgR(30, 310, 250, 20, 'dg-fsub')}
              ${ox('M30 150 H40 V210 H140 V150 H180 V158 H190 V210 H210 V158 H230 V210 H250 V158 H270 V210 H290 V158 H310 V250 H30 Z')}
              <path class="dg-cu" d="M40 210 V150 Q90 176 140 150 V210 Z"/>${[190, 230, 270].map(x => dgR(x, x + 20, 158, 52, 'dg-cu')).join('')}
              <path class="dg-depl" d="M30 150 H310"/>
              ${dgT(90, 232, '디싱', 'dg-volt')}${dgT(240, 232, '침식', 'dg-volt')}${dgT(90, 265, '구리가 움푹 패임', 'dg-sub')}${dgT(240, 265, '절연막이 얇아짐', 'dg-sub')}
              ${dgT(316, 150, '원래 높이', 'dg-sub', 'start')}
              ${dgT(170, 284, s.label, 'dg-volt')}`, '0 80 400 220');
          }
          const flat = s.id === 'flat';
          const trench = 'M30 150 H130 V210 H210 V150 H310 V250 H30 Z';
          const cu = flat ? dgR(132, 208, 150, 58, 'dg-cu')
            : dgR(30, 310, 126, 24, 'dg-cu') + dgR(132, 208, 150, 58, 'dg-cu') + '<path d="M30 126 Q80 112 130 126 Q170 138 210 126 Q260 112 310 126" class="dg-line" stroke-width="1.2" opacity=".5"/>';
          const padY = flat ? 118 : 94;
          const parts = [60, 100, 150, 190, 230, 270].map((x, i) => `<circle cx="${x}" cy="${padY + 22 + (i % 2) * 3}" r="2.6" fill="currentColor"/>`).join('');
          return dgSvg('CMP: ' + s.label, `
            ${dgR(30, 310, 250, 20, 'dg-fsub')}${ox(trench)}${cu}<path class="dg-bar" d="M130 150 V210 H210 V150"/>
            ${dgR(30, 310, padY, 14, 'dg-hk')}${parts}
            ${dgArrow(240, padY - 10, 290, padY - 10)}${dgT(200, padY - 8, '패드 이동', 'dg-sub')}
            ${dgT(316, padY + 10, '연마 패드', 'dg-sub', 'start')}${dgT(316, padY + 30, '연마 입자', 'dg-sub', 'start')}
            ${flat ? dgT(170, 232, '표면이 평탄해짐', 'dg-volt') : dgT(170, 232, '튀어나온 곳부터 닳음', 'dg-volt')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 70 400 230');
        }
      },
      'barrier-metal': {
        title: '배리어 메탈: 구리가 퍼지지 않게',
        states: [
          { id: 'none', label: '① 배리어가 없으면',
            desc: '구리는 절연막과 실리콘 속에서 아주 빨리 퍼져 나가는 금속이다. 배리어 없이 구리를 홈에 채우면 구리 원자가 절연막으로 번지고, 아래 트랜지스터에 닿으면 소자 특성을 망가뜨리는 오염원이 된다.' },
          { id: 'with', label: '② 배리어가 막는다',
            desc: '홈 안쪽을 배리어 금속(Ta, TaN 등)으로 먼저 감싸면 구리 원자가 빠져나가지 못한다. 배리어는 구리가 절연막에 잘 붙게 하는 역할도 한다.' },
          { id: 'liner', label: '③ 두 겹 구조',
            desc: '배리어는 보통 두 겹이다. 질화탄탈럼(TaN)이 확산을 막고, 그 위의 탄탈럼(Ta)이 구리가 잘 붙도록 돕는다. 그 위에 구리 시드층을 입힌 뒤 구리를 도금한다.' },
          { id: 'thin', label: '④ 미세화의 문제',
            desc: '배선 폭이 줄어도 배리어는 일정 두께 이상이 필요해서, 폭에서 배리어가 차지하는 비율이 커진다. 구리가 들어갈 단면이 줄어 저항이 급격히 오르므로, 더 얇은 배리어나 코발트·루테늄 같은 대체 금속이 쓰이거나 연구되고 있다.' },
        ],
        svg(s) {
          if (s.id === 'liner') {
            const L = (c, x1, x2) => `<rect x="${x1}" y="96" width="${x2 - x1}" height="124" fill="${c[0]}" fill-opacity="${c[1]}"/>`;
            const key = (x, y, c, t) => `<rect x="${x}" y="${y - 10}" width="12" height="12" fill="${c[0]}" fill-opacity="${Math.max(c[1], .5)}"/>${dgT(x + 18, y, t, 'dg-t', 'start')}`;
            const TaN = ['#64748b', .8], Ta = ['#38bdf8', .6], SD = ['#f59e0b', .4];
            return dgSvg('배리어 메탈: ' + s.label, `
              ${dgR(30, 110, 96, 124, 'dg-ox')}${L(TaN, 110, 134)}${L(Ta, 134, 158)}${L(SD, 158, 174)}${dgR(174, 310, 96, 124, 'dg-cu')}
              ${dgT(70, 162, '절연막', 'dg-sub')}${dgT(242, 162, '구리 배선', 'dg-t')}
              ${dgArrow(300, 78, 140, 78)}${dgT(220, 68, '구리가 퍼지려는 방향', 'dg-volt')}
              ${key(40, 248, TaN, 'TaN: 확산 차단')}${key(200, 248, Ta, 'Ta: 접착·젖음')}${key(40, 272, SD, '구리 시드층')}
              ${dgT(316, 292, '※ 두께는 과장해서 그림', 'dg-sub', 'end')}`, '0 40 400 270');
          }
          if (s.id === 'thin') {
            return dgSvg('배리어 메탈: ' + s.label, `
              ${dgR(30, 310, 230, 20, 'dg-fsub')}<path class="dg-ox" d="M30 120 H40 V200 H140 V120 H200 V200 H250 V120 H310 V230 H30 Z"/>
              ${dgR(40, 140, 120, 80, 'dg-bar', 'style="fill:#64748b;fill-opacity:.8;stroke:none"')}${dgR(52, 128, 120, 70, 'dg-cu')}
              ${dgR(200, 250, 120, 80, 'dg-bar', 'style="fill:#64748b;fill-opacity:.8;stroke:none"')}${dgR(212, 238, 120, 70, 'dg-cu')}
              ${dgT(90, 226, '구리 76%', 'dg-volt')}${dgT(225, 226, '구리 52%', 'dg-volt')}
              ${dgT(90, 104, '넓은 배선', 'dg-sub')}${dgT(225, 104, '좁은 배선', 'dg-sub')}
              ${dgT(316, 160, '배리어', 'dg-sub', 'start')}${dgT(170, 262, '※ 배리어 두께는 같게 그린 예시', 'dg-sub')}
              ${dgT(170, 290, s.label, 'dg-volt')}`, '0 70 400 235');
          }
          const none = s.id === 'none';
          const atoms = none ? [[110, 150], [96, 170], [226, 158], [242, 178], [172, 206], [150, 224], [196, 232]] : [];
          return dgSvg('배리어 메탈: ' + s.label, `
            ${dgR(30, 310, 250, 20, 'dg-fsub')}<path class="dg-ox" d="M30 130 H130 V190 H210 V130 H310 V250 H30 Z"/>
            ${dgR(132, 208, 130, 58, 'dg-cu')}${none ? '' : '<path class="dg-bar" d="M130 128 V190 H210 V128"/>'}
            ${atoms.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#f59e0b"/>`).join('')}
            ${none ? dgArrow(128, 160, 112, 160) + dgArrow(212, 160, 228, 160) + dgArrow(170, 194, 170, 210) + dgT(170, 112, '구리 원자가 절연막으로 번짐', 'dg-off') : dgT(170, 112, '배리어가 구리를 가둠', 'dg-on') + dgT(114, 166, '✕', 'dg-off') + dgT(226, 166, '✕', 'dg-off') + dgT(170, 214, '✕', 'dg-off')}
            ${dgT(316, 215, '절연막', 'dg-sub', 'start')}${dgT(316, 264, '하부층', 'dg-sub', 'start')}${dgT(316, 168, '구리', 'dg-sub', 'start')}${none ? '' : dgT(316, 192, '배리어', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 90 400 210');
        }
      },
    });
    // ===== 주제별 전용 그림 (2차: 소자·반도체 물리) =====
    // NMOS 단면 공통 부품: 기판·소스·드레인·게이트. o.sx2/o.dx1 은 소스 오른쪽 끝/드레인 왼쪽 끝 (채널 길이를 바꿀 때)
    const dgMos = (o = {}) => {
      const sx2 = o.sx2 ?? 120, dx1 = o.dx1 ?? 220, g1 = sx2 - 10, g2 = dx1 + 10;
      return `${dgR(30, 310, 160, 90, 'dg-p')}${dgR(50, sx2, 160, 38, 'dg-n')}${dgR(dx1, 290, 160, 38, 'dg-n')}
        ${dgR(g1, g2, 150, 10, 'dg-ox')}${dgR(g1, g2, 124, 26, 'dg-met')}
        ${dgT((50 + sx2) / 2, o.inLabel ? 184 : 183, o.inLabel ? '소스' : 'n⁺', 'dg-sub')}${dgT((dx1 + 290) / 2, o.inLabel ? 184 : 183, o.inLabel ? '드레인' : 'n⁺', 'dg-sub')}
        ${o.inLabel ? '' : dgT((50 + sx2) / 2, 214, '소스', 'dg-sub') + dgT((dx1 + 290) / 2, 214, '드레인', 'dg-sub')}${o.noSub ? '' : dgT(170, 240, 'p형 기판', 'dg-sub')}${dgT(g2 + 8, 140, '게이트', 'dg-sub', 'start')}`;
    };
    const dgAxes = (xl, yl, x0 = 50, y0 = 230, x1 = 340, y1 = 36) => `<path class="dg-line" d="M${x0} ${y1} V${y0} H${x1}"/>${dgT(x1, y0 + 18, xl, 'dg-sub', 'end')}${dgT(x0 + 6, y1 + 2, yl, 'dg-sub', 'start')}`;
    const dgCirc = (x, y, c = 'var(--hl-accent)') => `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`;
    // 페르미-디랙 분포: 세로가 에너지, 가로가 점유 확률 f. ef 는 페르미 준위의 y 좌표, kt 는 열에너지(px)
    const dgFermi = (ef, kt) => { const pts = []; for (let y = 40; y <= 230; y += 3) pts.push([+(70 + 240 / (1 + Math.exp((ef - y) / kt))).toFixed(1), y]); return pts; };
    const dgPoly = (pts) => 'M' + pts.map(p => p.join(' ')).join(' L');
    Object.assign(DIAGRAMS, {
      'threshold-voltage': {
        title: '문턱 전압: 채널이 생기는 순간',
        states: [
          { id: 'off', label: '① V_G < V_th (꺼짐)',
            desc: '게이트 전압이 낮으면 게이트 아래 표면의 정공이 밀려나 공핍층만 생기고, 전류가 흐를 전자의 통로는 없다. 소스와 드레인 사이가 막혀 있다.' },
          { id: 'vth', label: '② V_G = V_th',
            desc: '게이트 전압을 올리면 표면의 전자 농도가 기판의 정공 농도와 같아지는 순간이 온다. 그때부터 표면이 n형처럼 바뀌며 반전층(채널)이 생기기 시작하고, 이때의 게이트 전압이 문턱 전압(V_th)이다.' },
          { id: 'on', label: '③ V_G > V_th (켜짐)',
            desc: '문턱 전압을 넘겨 전압을 더 올리면 채널의 전자가 늘어나 소스에서 드레인으로 전류가 흐른다. V_G가 클수록 채널이 두꺼워져 전류가 커진다.' },
          { id: 'curve', label: '④ V_th를 바꾸는 것',
            desc: 'I_D–V_G 곡선에서 곧게 오르는 구간을 연장해 전압 축과 만나는 점을 V_th로 읽는 방법이 흔하다. 기판 도핑이 짙거나 게이트 산화막이 두꺼우면 채널을 만들기 어려워 V_th가 올라가고(곡선이 오른쪽으로 이동), 반대면 내려간다.' },
        ],
        svg(s) {
          if (s.id === 'curve') {
            return dgSvg('문턱 전압: ' + s.label, `${dgAxes('V_G →', 'I_D ↑')}
              <path class="dg-line" d="M60 225 Q150 222 190 175 L300 46"/>
              <path class="dg-depl" d="M141 232 L190 175"/><path class="dg-depl" d="M141 232 V150"/>${dgCirc(141, 230)}${dgT(141, 250, 'V_th', 'dg-volt')}
              <path class="dg-line dg-hl" stroke-dasharray="5 4" d="M110 225 Q200 222 240 175 L350 46" style="stroke:#f472b6"/>
              ${dgArrow(150, 120, 200, 120)}${dgT(176, 108, 'V_th 증가', 'dg-volt')}
              ${dgT(338, 196, '도핑 짙음·산화막 두꺼움', 'dg-sub', 'end')}${dgT(338, 212, '→ 오른쪽으로 이동', 'dg-sub', 'end')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const vg = { off: 'V_G = 0 V  (V_th보다 낮음)', vth: 'V_G = V_th', on: 'V_G > V_th' }[s.id];
          const dep = `<rect class="dg-deplf" x="120" y="160" width="100" height="${s.id === 'on' ? 28 : 36}"/><path class="dg-depl" d="M120 ${s.id === 'on' ? 188 : 196} H220"/>`;
          const ch = s.id === 'off' ? '' : dgR(120, 220, 160, s.id === 'on' ? 9 : 3, 'dg-ch');
          const flow = s.id === 'on' ? dgFlow('M80 170 H260') + dgT(170, 206, 'I_D', 'dg-volt') : '';
          return dgSvg('문턱 전압: ' + s.label, `${dgMos()}${dep}${ch}${flow}
            <path class="dg-line" d="M170 124 V102"/>${dgT(170, 92, vg, 'dg-volt')}
            ${s.id === 'off' ? dgT(170, 184, '공핍층', 'dg-sub') : ''}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 70 400 230');
        }
      },
      'subthreshold': {
        title: '서브스레숄드 전류와 스윙',
        states: [
          { id: 'log', label: '① 로그 눈금으로 보기',
            desc: 'I_D를 로그 눈금으로 그리면, V_G가 V_th보다 낮아도 전류가 0이 아니라 V_G에 따라 지수적으로 변하는 직선 구간이 보인다. 이 구간의 전류가 서브스레숄드 전류이며, 꺼진 상태에서 새는 전류의 주된 원인이다.' },
          { id: 'ss', label: '② 스윙(SS)의 뜻',
            desc: '서브스레숄드 스윙(SS)은 전류를 10배(1 decade) 늘리는 데 필요한 게이트 전압이다. 단위는 mV/dec이고, 값이 작을수록 곡선이 가팔라서 적은 전압 변화로 켜고 끌 수 있다.' },
          { id: 'compare', label: '③ SS가 작으면',
            desc: '같은 V_th에서 SS가 작은 소자는 V_G = 0일 때의 전류가 훨씬 작다. 꺼져 있을 때 덜 새므로 대기 전력이 줄어든다. 게이트가 채널을 잘 제어할수록(산화막이 얇을수록, FinFET·GAA일수록) SS가 작아진다.' },
          { id: 'barrier', label: '④ 왜 60 mV/dec인가',
            desc: '소스에서 채널로 넘어가는 장벽을 열에너지가 큰 전자만 넘는다. 넘는 전자 수는 장벽 높이에 지수적으로 달라지므로, 게이트로 장벽을 낮추면 전류가 지수적으로 는다. 이 열적 한계 때문에 실온의 SS는 약 60 mV/dec 아래로 내려가지 않는다(kT/q·ln10).' },
        ],
        svg(s) {
          if (s.id === 'barrier') {
            return dgSvg('서브스레숄드: ' + s.label, `
              <path class="dg-line" d="M50 36 V230 H340"/>${dgT(56, 40, '전자 에너지 ↑', 'dg-sub', 'start')}${dgT(340, 248, '소스 → 채널 → 드레인', 'dg-sub', 'end')}
              <path class="dg-line dg-thick" d="M50 140 H110 C140 140 150 90 180 90 C215 90 225 170 255 170 H340"/>
              <path class="dg-depl" d="M110 140 C140 140 150 122 180 122 C215 122 225 170 255 170" style="stroke:#f472b6;opacity:1"/>
              ${[[62, 128], [78, 122], [92, 128], [70, 112], [86, 108], [78, 96]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#60a5fa"/>`).join('')}
              <path d="M96 104 C130 50 200 52 250 150" fill="none" stroke="var(--hl-accent)" stroke-width="2.6" stroke-dasharray="5 4"/>${dgArrow(244, 138, 250, 152, 'dg-line dg-hl')}
              ${dgT(236, 40, '장벽을 넘는 전자 (열에너지)', 'dg-volt')}
              ${dgT(180, 112, '장벽', 'dg-sub')}${dgT(240, 118, 'V_G ↑ → 장벽 ↓', 'dg-sub', 'start')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const head = `${dgAxes('V_G →', 'log I_D ↑')}`;
          const base = 'M55 222 C72 222 82 220 96 210 L196 120 C216 102 262 80 330 72';
          if (s.id === 'log') {
            return dgSvg('서브스레숄드: ' + s.label, `${head}<path class="dg-line dg-thick" d="${base}"/>
              <path class="dg-depl" d="M196 236 V120"/>${dgT(196, 252, 'V_th', 'dg-volt')}
              ${dgT(216, 178, '서브스레숄드 영역', 'dg-volt', 'start')}${dgT(216, 195, '(V_G < V_th인데도 전류가 흐름)', 'dg-sub', 'start')}
              ${dgT(262, 58, '켜짐', 'dg-sub')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          if (s.id === 'ss') {
            return dgSvg('서브스레숄드: ' + s.label, `${head}<path class="dg-line dg-thick" d="${base}"/>
              <path class="dg-line dg-hl" d="M116 192 H176 V138" stroke-dasharray="5 4"/>
              ${dgT(146, 212, 'ΔV_G = SS', 'dg-volt')}${dgT(184, 168, '전류 10배', 'dg-volt', 'start')}${dgT(184, 184, '(1 decade)', 'dg-sub', 'start')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          return dgSvg('서브스레숄드: ' + s.label, `${head}
            <path class="dg-line dg-hl" d="M55 224 H118 L190 120 C215 95 270 78 330 70"/>
            <path class="dg-line" opacity=".65" d="M55 214 L190 120 C215 95 270 78 330 70"/>
            <path class="dg-depl" d="M70 236 V40"/>${dgT(70, 252, 'V_G = 0', 'dg-sub')}
            ${dgCirc(70, 224)}${dgCirc(70, 203, '#f87171')}
            <path class="dg-line" d="M82 204 H92 M82 224 H92 M87 204 V224"/>${dgT(98, 218, '꺼짐 전류 차이', 'dg-volt', 'start')}
            <path class="dg-line dg-hl" d="M200 58 H226"/>${dgT(232, 62, 'SS 작음 (가파름)', 'dg-sub', 'start')}
            <path class="dg-line" opacity=".65" d="M200 78 H226"/>${dgT(232, 82, 'SS 큼', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`);
        }
      },
      'hot-carrier': {
        title: '핫 캐리어: 드레인 끝의 뜨거운 전자',
        states: [
          { id: 'field', label: '① 드레인 끝의 강한 전계',
            desc: '드레인 전압이 걸리면 채널의 전자는 소스에서 드레인으로 가속된다. 채널이 짧아지면 같은 전압이 더 짧은 거리에 걸려, 드레인 끝에서 전계가 가장 세진다. 이곳에서 전자는 열평형보다 훨씬 큰 에너지를 얻는다(핫 캐리어).' },
          { id: 'impact', label: '② 충돌 이온화',
            desc: '에너지가 큰 전자가 격자와 부딪치면 전자-정공 쌍이 새로 생긴다(충돌 이온화). 생긴 정공은 기판으로 빠져 기판 전류(I_sub)가 되고, 이 전류는 핫 캐리어가 얼마나 많은지 재는 지표로 쓰인다.' },
          { id: 'inject', label: '③ 산화막 주입',
            desc: '일부 뜨거운 전자는 실리콘과 산화막 사이의 에너지 장벽을 넘어 게이트 산화막으로 들어가 갇히거나, 계면의 결합을 끊어 결함을 만든다.' },
          { id: 'degrade', label: '④ 소자 열화',
            desc: '갇힌 전하와 계면 결함이 쌓이면 시간이 지날수록 V_th가 이동하고 전류와 상호 컨덕턴스가 줄어든다. 드레인 끝의 도핑을 옅게 해 전계를 낮추는 LDD 구조를 쓰면 열화가 느려진다.' },
        ],
        svg(s) {
          if (s.id === 'degrade') {
            return dgSvg('핫 캐리어: ' + s.label, `${dgAxes('스트레스 시간 →', 'I_D (처음 대비) ↑')}
              <path class="dg-line dg-thick" d="M60 70 C120 85 170 120 330 160" style="stroke:#f87171"/>
              <path class="dg-line dg-thick" d="M60 70 C150 72 250 90 330 105" style="stroke:var(--hl-accent)"/>
              <path class="dg-depl" d="M60 120 H340"/>${dgT(62, 138, '허용 한계(예시)', 'dg-sub', 'start')}${dgT(332, 188, 'LDD 없음: 빨리 열화', 'dg-off', 'end')}${dgT(332, 90, 'LDD 적용: 느리게 열화', 'dg-on', 'end')}
              
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const arrows = s.id === 'field' ? dgArrow(126, 174, 146, 174) + dgArrow(152, 174, 184, 174) + dgArrow(190, 174, 228, 174) + dgT(170, 268, '전자가 점점 가속됨', 'dg-sub') : '';
          const hot = `<ellipse cx="226" cy="166" rx="30" ry="16" fill="#f87171" fill-opacity="${s.id === 'field' ? .4 : .22}"/>`;
          let ex = '';
          if (s.id === 'field') ex = dgT(262, 112, '전계 최대', 'dg-off', 'start');
          if (s.id === 'impact') ex = dgT(238, 168, '✶', 'dg-volt') + dgCirc(250, 162, '#60a5fa') + '<circle cx="224" cy="176" r="4.5" fill="none" stroke="#f87171" stroke-width="2"/>'
            + dgArrow(236, 184, 236, 226) + dgT(248, 232, 'I_sub', 'dg-volt', 'start') + dgT(170, 268, '충돌 → 전자·정공 쌍 생성', 'dg-sub');
          if (s.id === 'inject') ex = dgArrow(232, 166, 232, 140) + dgT(238, 164, '−', 'dg-off') + dgT(216, 164, '−', 'dg-off') + dgT(204, 158, '×', 'dg-off') + dgT(194, 158, '×', 'dg-off')
            + dgT(170, 268, '산화막에 갇힘(−) · 계면 결함(×)', 'dg-sub');
          return dgSvg('핫 캐리어: ' + s.label, `${dgMos()}${dgR(120, 220, 160, 8, 'dg-ch')}${hot}${arrows}${ex}
            ${dgT(170, 292, s.label, 'dg-volt')}`, '0 80 400 220');
        }
      },
      'mos-cap': {
        title: 'MOS 커패시터: 축적·공핍·반전',
        states: [
          { id: 'accum', label: '① 축적 (V_G < 0)',
            desc: 'p형 기판에 게이트 음전압을 걸면 다수 캐리어인 정공이 산화막 쪽 표면으로 끌려와 쌓인다. 표면까지 전하가 꽉 차서 커패시터는 산화막 하나만 있는 것처럼 동작한다(정전용량이 크다).' },
          { id: 'deplete', label: '② 공핍 (0 < V_G < V_th)',
            desc: '게이트에 양전압을 걸면 정공이 표면에서 밀려나고, 움직이지 못하는 음이온(억셉터)만 남은 공핍층이 생긴다. 공핍층이 산화막과 직렬 커패시터가 되어 전체 정전용량이 줄어든다.' },
          { id: 'invert', label: '③ 반전 (V_G > V_th)',
            desc: '전압이 문턱 전압을 넘으면 표면에 전자가 모여 p형 표면이 n형처럼 바뀐다(반전층). 이 반전층이 MOSFET의 채널이다. 이때 공핍층은 최대 폭에서 더는 넓어지지 않는다.' },
          { id: 'cv', label: '④ C–V 곡선',
            desc: '게이트 전압에 따른 정전용량 그래프다. 축적에서는 산화막 정전용량 C_ox로 크고, 공핍에서 내려가며, 반전에서는 측정 주파수에 따라 달라진다. 느린 신호에서는 반전층 전자가 따라와 C_ox로 돌아오고, 빠른 신호에서는 따라오지 못해 낮게 머문다.' },
        ],
        svg(s) {
          if (s.id === 'cv') {
            return dgSvg('MOS 커패시터: ' + s.label, `${dgAxes('V_G →', 'C ↑')}
              <path class="dg-line dg-thick" d="M60 80 H120 C150 80 160 190 200 196 H330"/>
              <path class="dg-line" stroke-dasharray="5 4" d="M200 196 C235 190 250 100 275 82 H330"/>
              ${dgT(70, 70, 'C_ox', 'dg-volt', 'start')}${dgT(90, 250, '축적', 'dg-sub')}${dgT(160, 250, '공핍', 'dg-sub')}${dgT(260, 250, '반전', 'dg-sub')}
              <path class="dg-depl" d="M130 236 V60 M200 236 V60"/>
              ${dgT(262, 70, '느린 신호', 'dg-sub', 'start')}${dgT(300, 186, '빠른 신호', 'dg-sub', 'end')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const dep = { accum: 0, deplete: 36, invert: 58 }[s.id];
          const tag = { accum: 'V_G < 0', deplete: '0 < V_G < V_th', invert: 'V_G > V_th' }[s.id];
          const sign = { accum: '−', deplete: '+', invert: '+' }[s.id];
          const dots = [120, 150, 180, 210];
          let ch = '';
          if (s.id === 'accum') ch = dots.map(x => `<circle cx="${x}" cy="${166}" r="4.5" fill="none" stroke="#f87171" stroke-width="2"/>`).join('') + dots.map(x => `<circle cx="${x + 15}" cy="${182}" r="4.5" fill="none" stroke="#f87171" stroke-width="2"/>`).join('') + dgT(250, 176, '정공이 모임', 'dg-sub', 'start');
          if (s.id === 'deplete') ch = `<rect class="dg-deplf" x="100" y="152" width="140" height="${dep}"/><path class="dg-depl" d="M100 ${152 + dep} H240"/>` + [120, 150, 180, 210].map(x => dgT(x, 176, '−', 'dg-sub')).join('') + dgT(250, 176, '공핍층', 'dg-sub', 'start');
          if (s.id === 'invert') ch = `<rect class="dg-deplf" x="100" y="152" width="140" height="${dep}"/><path class="dg-depl" d="M100 ${152 + dep} H240"/>` + dots.map(x => `<circle cx="${x + 5}" cy="157" r="4" fill="#60a5fa"/>`).join('') + dgT(250, 168, '전자(반전층)', 'dg-sub', 'start') + dgT(250, 200, '공핍층', 'dg-sub', 'start');
          return dgSvg('MOS 커패시터: ' + s.label, `
            ${dgR(100, 240, 152, 98, 'dg-p')}${dgR(100, 240, 142, 10, 'dg-ox')}${dgR(100, 240, 116, 26, 'dg-met')}
            ${ch}${dgT(170, 133, '게이트 ' + sign, 'dg-sub')}
            <path class="dg-line" d="M170 116 V96"/>${dgT(170, 88, tag, 'dg-volt')}
            ${dgT(250, 150, '산화막', 'dg-sub', 'start')}${dgT(250, 236, 'p형 기판', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 60 400 240');
        }
      },
      'short-channel': {
        title: '단채널 효과: 게이트 제어력이 약해진다',
        states: [
          { id: 'long', label: '① 긴 채널',
            desc: '채널이 충분히 길면 게이트 아래 공핍층을 대부분 게이트가 정한다. 소스·드레인 쪽 공핍층은 가장자리에만 걸쳐서, 문턱 전압이 채널 길이와 거의 상관없이 일정하다.' },
          { id: 'short', label: '② 짧은 채널',
            desc: '채널이 짧아지면 소스·드레인의 공핍층이 채널 가운데까지 파고든다. 게이트가 제어할 전하가 줄어 문턱 전압이 낮아지고(롤오프), 심하면 두 공핍층이 맞닿아 게이트와 무관한 전류가 흐른다(펀치스루).' },
          { id: 'dibl', label: '③ DIBL',
            desc: '드레인 전압이 높아지면 드레인 전계가 소스 쪽 에너지 장벽을 낮춘다(DIBL). 게이트가 닫으려 해도 장벽이 낮아져 있어 꺼짐 전류가 늘고 문턱 전압이 내려간다. 단위는 mV/V이고 작을수록 좋다.' },
          { id: 'fix', label: '④ 대책',
            desc: '게이트가 채널을 더 많은 면에서 감싸게 하고(FinFET·GAA), 산화막을 얇게 하며, 채널 아래는 얇은 실리콘이나 도핑 조절(할로)로 공핍층의 침범을 줄여 게이트 제어력을 되찾는다.' },
        ],
        svg(s) {
          if (s.id === 'dibl') {
            return dgSvg('단채널 효과: ' + s.label, `
              <path class="dg-line" d="M50 36 V230 H340"/>${dgT(56, 40, '전자 에너지 ↑', 'dg-sub', 'start')}${dgT(340, 248, '소스 → 채널 → 드레인', 'dg-sub', 'end')}
              <path class="dg-line dg-thick" d="M50 150 H110 C140 150 150 90 180 90 C210 90 220 130 250 130 H340"/>
              <path class="dg-line dg-thick" d="M50 150 H110 C140 150 150 120 180 120 C215 120 225 190 255 190 H340" style="stroke:#f87171"/>
              ${dgT(300, 118, '낮은 V_DS', 'dg-sub')}${dgT(300, 208, '높은 V_DS', 'dg-off')}
              ${dgArrow(180, 92, 180, 116, 'dg-line dg-hl')}${dgT(172, 80, '장벽이 낮아짐', 'dg-volt', 'end')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const longc = s.id === 'long';
          const o = { noSub: true, ...(longc ? { sx2: 110, dx1: 230 } : { sx2: 150, dx1: 190 }) };
          const r = longc ? 22 : (s.id === 'fix' ? 16 : 34);
          const dep = `<rect class="dg-deplf" x="${40}" y="156" width="${o.sx2 + r - 40}" height="${38 + r}" rx="${r}"/><rect class="dg-deplf" x="${o.dx1 - r}" y="156" width="${300 - o.dx1 + r}" height="${38 + r}" rx="${r}"/>`;
          const hint = s.id === 'short' ? dgT(170, 236, '공핍층이 맞닿으려 함', 'dg-off') : (s.id === 'long' ? dgT(170, 236, '공핍층은 가장자리에만', 'dg-sub') : dgT(170, 236, '할로 도핑으로 공핍층 침범 억제', 'dg-on'));
          const fix = s.id === 'fix' ? `<ellipse cx="${o.sx2 + 6}" cy="190" rx="11" ry="15" fill="#f87171" fill-opacity=".4"/><ellipse cx="${o.dx1 - 6}" cy="190" rx="11" ry="15" fill="#f87171" fill-opacity=".4"/>${dgT(170, 206, '할로', 'dg-sub')}` : '';
          const lbl = dgT(170, 116, longc ? '채널 길이 L (김)' : '채널 길이 L (짧음)', 'dg-volt');
          return dgSvg('단채널 효과: ' + s.label, `${dgMos(o)}${dep}${fix}${hint}${lbl}
            <path class="dg-line" d="M${o.sx2} 258 H${o.dx1} M${o.sx2} 253 V263 M${o.dx1} 253 V263"/>
            ${dgT(170, 286, s.label, 'dg-volt')}`, '0 90 400 205');
        }
      },
      'gaa-nanosheet': {
        title: 'GAA 나노시트: 사방으로 감싸는 게이트',
        states: [
          { id: 'gaa', label: '① 구조 (채널 단면)',
            desc: '얇고 넓은 실리콘 시트(나노시트)를 여러 장 수직으로 쌓고, 게이트가 각 시트의 위·아래·양옆 네 면을 모두 감싼다. 채널 단면을 정면에서 본 그림이다.' },
          { id: 'vsfin', label: '② FinFET과 비교',
            desc: 'FinFET은 핀의 위와 양옆 세 면만 게이트가 감싸고 아래는 기판과 이어져 있다. GAA는 네 면을 모두 감싸 채널을 더 꽉 제어하므로, 같은 크기에서 꺼짐 누설이 적다.' },
          { id: 'width', label: '③ 시트 폭 조절',
            desc: '핀 구조는 핀 개수로만 전류를 조절하지만, 나노시트는 시트의 폭을 설계로 바꿀 수 있다. 폭을 넓히면 전류가 늘고, 좁히면 게이트 제어와 면적이 유리해져서 회로마다 알맞게 고를 수 있다.' },
          { id: 'process', label: '④ 만드는 방법',
            desc: '실리콘과 실리콘 게르마늄(SiGe)을 번갈아 쌓은 뒤 핀 모양으로 식각하고, SiGe만 골라 제거한다. 그러면 실리콘 시트가 공중에 떠 있는 빈틈이 생기고, 그 빈틈에 게이트 물질을 채워 시트를 감싼다.' },
        ],
        svg(s) {
          const sheets = (cx, w, ys) => ys.map(y => dgR(cx - w / 2, cx + w / 2, y, 11, 'dg-si', 'style="fill-opacity:.8"')).join('');
          const gaa = (cx, w, ys, top, bot) => dgR(cx - w / 2 - 14, cx + w / 2 + 14, top, bot - top, 'dg-met') + sheets(cx, w, ys);
          if (s.id === 'gaa') {
            return dgSvg('GAA 나노시트: ' + s.label, `
              ${dgR(40, 200, 214, 26, 'dg-fsub')}${gaa(120, 90, [118, 148, 178], 96, 212)}
              ${dgT(206, 106, '게이트', 'dg-sub', 'start')}${dgT(206, 128, '나노시트(채널)', 'dg-sub', 'start')}${dgT(206, 232, '기판', 'dg-sub', 'start')}
              ${dgT(170, 262, '게이트가 시트의 네 면을 모두 감쌈', 'dg-volt')}${dgT(170, 288, s.label, 'dg-volt')}`, '0 80 400 220');
          }
          if (s.id === 'vsfin') {
            return dgSvg('GAA 나노시트: ' + s.label, `
              ${dgR(30, 380, 214, 26, 'dg-fsub')}
              ${dgR(70, 140, 100, 76, 'dg-met')}${dgR(94, 116, 130, 84, 'dg-si', 'style="fill-opacity:.8"')}
              ${gaa(290, 70, [124, 152, 180], 100, 212)}
              ${dgT(105, 240, 'FinFET', 'dg-t')}${dgT(105, 258, '게이트가 세 면', 'dg-sub')}${dgT(290, 240, 'GAA 나노시트', 'dg-t')}${dgT(290, 258, '게이트가 네 면', 'dg-sub')}
              ${dgT(170, 288, s.label, 'dg-volt')}`, '0 80 400 220');
          }
          if (s.id === 'width') {
            return dgSvg('GAA 나노시트: ' + s.label, `
              ${dgR(30, 380, 214, 26, 'dg-fsub')}
              ${gaa(110, 110, [124, 152, 180], 100, 212)}${gaa(290, 50, [124, 152, 180], 100, 212)}
              ${dgT(110, 240, '넓은 시트', 'dg-t')}${dgT(110, 258, '전류 ↑', 'dg-sub')}${dgT(290, 240, '좁은 시트', 'dg-t')}${dgT(290, 258, '제어력·면적 ↑', 'dg-sub')}
              ${dgT(170, 288, s.label, 'dg-volt')}`, '0 80 400 220');
          }
          const layer = (x, i, c) => dgR(x, x + 80, 214 - (i + 1) * 20, 20, c);
          const seq = ['dg-melt', 'dg-si', 'dg-melt', 'dg-si', 'dg-melt', 'dg-si', 'dg-melt'];
          return dgSvg('GAA 나노시트: ' + s.label, `
            ${seq.map((c, i) => layer(60, i, c)).join('')}
            ${dgT(100, 236, 'Si / SiGe 교대 적층', 'dg-sub')}
            ${dgArrow(160, 140, 214, 140)}${dgT(187, 130, 'SiGe만 식각', 'dg-volt')}
            ${[1, 3, 5].map(i => dgR(230, 310, 214 - (i + 1) * 20 + 4, 12, 'dg-si', 'style="fill-opacity:.8"')).join('')}
            ${dgT(270, 236, 'Si 시트만 남은 빈틈', 'dg-sub')}
            ${dgR(60, 72, 44, 12, 'dg-melt')}${dgT(78, 55, 'SiGe', 'dg-sub', 'start')}${dgR(120, 132, 44, 12, 'dg-si')}${dgT(138, 55, 'Si', 'dg-sub', 'start')}
            ${dgT(170, 288, s.label, 'dg-volt')}`, '0 30 400 270');
        }
      },
      'ion-implant': {
        title: '이온 주입',
        states: [
          { id: 'beam', label: '① 장비 구성',
            desc: '도펀트 기체를 이온으로 만들고(이온 소스), 자기장으로 원하는 이온만 골라(질량 분석), 전압으로 가속해(가속관) 웨이퍼에 쏜다. 빔을 넓게 훑거나 웨이퍼를 움직여 전면에 고르게 주입한다.' },
          { id: 'profile', label: '② 깊이별 농도',
            desc: '주입된 이온은 종 모양으로 퍼져 특정 깊이(Rp)에서 가장 짙다. 에너지를 높이면 더 깊이, 도즈(이온 수)를 늘리면 더 짙게 들어간다. 기판 도핑과 만나는 깊이가 접합 깊이다.' },
          { id: 'damage', label: '③ 결정 손상',
            desc: '빠른 이온은 지나는 길의 실리콘 원자를 때려서 격자를 무너뜨린다. 주입된 도펀트도 격자 자리에 들어가지 못해 전기적으로 비활성이다. 그래서 주입 뒤에는 열처리(어닐링)로 격자를 복구하고 도펀트를 활성화해야 한다.' },
          { id: 'channel', label: '④ 채널링',
            desc: '결정 방향과 나란히 쏘면 이온이 원자 사이의 빈 통로를 따라 예상보다 훨씬 깊이 들어간다(채널링). 웨이퍼를 약 7° 기울여 주입하거나 표면에 얇은 산화막을 두어서 이를 막는다.' },
        ],
        svg(s) {
          if (s.id === 'beam') {
            const row = (y, t, sub) => dgR(30, 150, y, 44, 'dg-fsub') + dgT(90, y + 27, t, 'dg-t') + dgT(160, y + 27, sub, 'dg-sub', 'start');
            return dgSvg('이온 주입: ' + s.label, `
              ${row(24, '이온 소스', '도펀트 기체를 이온으로')}${dgArrow(90, 68, 90, 92)}
              ${row(94, '질량 분석', '원하는 이온만 거름')}${dgArrow(90, 138, 90, 162)}
              ${row(164, '가속관', '전압으로 에너지(깊이) 결정')}${dgArrow(90, 208, 90, 232)}
              ${row(234, '웨이퍼', '빔이 훑으며 고르게 주입')}
              ${dgT(170, 292, s.label, 'dg-volt')}`, '0 10 400 295');
          }
          if (s.id === 'profile') {
            const bell = (x0, c) => `<path class="dg-line dg-thick" style="stroke:${c}" d="M${x0 - 90} 230 C${x0 - 50} 230 ${x0 - 40} 70 ${x0} 70 S${x0 + 50} 230 ${x0 + 90} 230"/>`;
            return dgSvg('이온 주입: ' + s.label, `${dgAxes('깊이 →', '농도 ↑')}
              <path class="dg-depl" d="M50 190 H340"/>${dgT(338, 184, '기판 도핑', 'dg-sub', 'end')}
              ${bell(150, '#94a3b8')}${bell(210, 'var(--hl-accent)')}
              <path class="dg-depl" d="M210 232 V70"/>${dgT(210, 250, 'Rp', 'dg-volt')}
              ${dgCirc(269, 190)}${dgT(274, 208, '접합 깊이', 'dg-sub', 'start')}
              ${dgT(110, 62, '낮은 에너지', 'dg-sub')}${dgT(262, 62, '높은 에너지 → 깊이 ↑', 'dg-volt', 'start')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const atoms = [];
          for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
            const y0 = 140 + r * 22, dmg = r < 3;
            const jx = dmg ? ((c * 7 + r * 5) % 9 - 4) : 0, jy = dmg ? ((c * 5 + r * 3) % 7 - 3) : 0;
            atoms.push(`<circle cx="${60 + c * 30 + jx}" cy="${y0 + jy}" r="4.2" fill="currentColor" opacity="${dmg ? .35 : .65}"/>`);
          }
          if (s.id === 'damage') {
            return dgSvg('이온 주입: ' + s.label, `${atoms.join('')}
              ${[100, 180, 250].map(x => dgArrow(x, 58, x + 8, 126)).join('')}${dgT(170, 50, '고속 이온', 'dg-volt')}
              <circle cx="120" cy="170" r="4.2" fill="#f59e0b"/><circle cx="215" cy="150" r="4.2" fill="#f59e0b"/><circle cx="170" cy="190" r="4.2" fill="#f59e0b"/>
              <path class="dg-depl" d="M40 196 H300"/>
              ${dgT(292, 160, '격자 파괴', 'dg-off', 'start')}${dgT(292, 232, '결정 유지', 'dg-sub', 'start')}${dgT(292, 118, '주황: 도펀트', 'dg-sub', 'start')}${dgT(292, 134, '(자리 못 잡음)', 'dg-sub', 'start')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const lat = [];
          for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) lat.push(`<circle cx="${60 + c * 30}" cy="${130 + r * 22}" r="4.2" fill="currentColor" opacity=".65"/>`);
          return dgSvg('이온 주입: ' + s.label, `${lat.join('')}
            <path d="M105 56 L105 238" fill="none" stroke="var(--hl-accent)" stroke-width="2.6" stroke-dasharray="6 4"/>${dgArrow(105, 224, 105, 240, 'dg-line dg-hl')}
            <path d="M215 56 L245 150" fill="none" stroke="#f87171" stroke-width="2.6" stroke-dasharray="6 4"/>${dgCirc(246, 150, '#f87171')}
            ${dgT(100, 46, '축 방향: 깊이 들어감', 'dg-on')}${dgT(250, 46, '7° 기울임', 'dg-volt', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 30 400 270');
        }
      },
      'carrier-conc': {
        title: '캐리어 농도: 도핑이 정하는 전자와 정공',
        states: [
          { id: 'intrinsic', label: '① 진성 반도체',
            desc: '도핑하지 않은 실리콘은 열로 만들어진 전자와 정공이 같은 수(n = p = n_i)이다. 상온 실리콘의 n_i는 약 10¹⁰ cm⁻³로, 실리콘 원자 밀도(약 5×10²² cm⁻³)에 비하면 극히 적다.' },
          { id: 'ntype', label: '② n형 도핑',
            desc: '도너를 10¹⁶ cm⁻³ 넣으면 전자가 약 10¹⁶으로 크게 늘고, 정공은 np = n_i²에 따라 약 10⁴로 줄어든다. 다수 캐리어(전자)는 도핑이 정하고, 소수 캐리어(정공)는 이 관계로 정해진다.' },
          { id: 'ptype', label: '③ p형 도핑',
            desc: '억셉터를 10¹⁶ cm⁻³ 넣으면 정공이 약 10¹⁶으로 늘고 전자는 약 10⁴로 줄어든다. 도핑 농도가 n_i보다 훨씬 크면 다수 캐리어 수는 도핑 농도와 거의 같다.' },
          { id: 'temp', label: '④ 온도에 따른 변화',
            desc: '온도가 낮으면 도펀트가 다 이온화되지 못하고(동결), 상온 부근에서는 다수 캐리어 수가 도핑 농도로 일정하다(소진 영역). 온도가 아주 높아지면 열로 생기는 전자·정공(n_i)이 도핑을 압도해 진성처럼 변한다.' },
        ],
        svg(s) {
          if (s.id === 'temp') {
            return dgSvg('캐리어 농도: ' + s.label, `${dgAxes('온도 →', 'log n ↑')}
              <path class="dg-line dg-thick" d="M60 214 C75 214 85 120 125 108 H225 C265 108 285 70 330 46"/>
              <path class="dg-line" opacity=".6" stroke-dasharray="5 4" d="M60 236 C150 234 230 200 330 52"/>
              ${dgT(78, 160, '동결', 'dg-sub', 'start')}${dgT(175, 98, '소진 영역: n ≈ N_D', 'dg-volt')}${dgT(268, 164, '진성 n_i', 'dg-sub', 'start')}${dgT(296, 38, '진성 영역', 'dg-sub')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const e = { intrinsic: [10, 10], ntype: [16, 4], ptype: [4, 16] }[s.id];
          const bar = (x, ex, c, l) => dgR(x, x + 56, 230 - ex * 11, ex * 11, c) + dgT(x + 28, 222 - ex * 11, '10' + String(ex).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join(''), 'dg-volt') + dgT(x + 28, 248, l, 'dg-t');
          return dgSvg('캐리어 농도: ' + s.label, `
            <path class="dg-line" d="M70 230 H340"/>
            ${bar(110, e[0], 'dg-n', '전자 n')}${bar(220, e[1], 'dg-p', '정공 p')}
            ${dgT(60, 40, '농도 (cm⁻³, 로그 눈금 느낌)', 'dg-sub', 'start')}${dgT(170, 266, 'n × p = n_i²  (n_i ≈ 10¹⁰)', 'dg-sub')}
            ${dgT(170, 290, s.label, 'dg-volt')}`, '0 0 400 296');
        }
      },
      'fermi-dirac': {
        title: '페르미-디랙 분포와 페르미 준위',
        states: [
          { id: 'zero', label: '① 절대영도 (0 K)',
            desc: '절대영도에서는 페르미 준위(E_F)보다 낮은 에너지 상태는 전자가 모두 차 있고(확률 1), 높은 상태는 모두 비어 있다(확률 0). E_F가 채워진 곳과 빈 곳의 경계다.' },
          { id: 'warm', label: '② 온도가 오르면',
            desc: '온도가 오르면 열에너지로 E_F 근처의 경계가 흐려진다. 일부 전자가 E_F 위의 상태로 올라가고, 그만큼 아래에는 빈자리가 생긴다. 흐려지는 폭은 약 kT이다.' },
          { id: 'half', label: '③ E_F에서는 1/2',
            desc: '온도와 상관없이 E_F에서의 점유 확률은 정확히 1/2이다. 반도체에서는 E_F가 밴드갭 안에 있어 그 자리에 전자가 실제로 있지 않아도, 전자가 얼마나 찼는지를 가늠하는 기준 에너지가 된다.' },
          { id: 'ntype', label: '④ n형: E_F가 위로',
            desc: '도너를 넣으면 E_F가 전도대 쪽으로 올라간다. 그러면 전도대 안쪽에서 전자가 있을 확률(파란 면적)이 진성일 때보다 훨씬 커서 전자가 많아진다. E_F가 전도대에 가까울수록 전자 수가 지수적으로 는다.' },
        ],
        svg(s) {
          const ax = `<path class="dg-line" d="M70 30 V232 H318"/>${dgT(190, 266, '점유 확률 f →', 'dg-sub')}${dgT(76, 36, '에너지 ↑', 'dg-sub', 'start')}${dgT(70, 250, '0', 'dg-sub')}${dgT(310, 250, '1', 'dg-sub')}`;
          const EFy = s.id === 'ntype' ? 100 : 135;
          const ef = `<path class="dg-depl" d="M70 ${EFy} H318"/>${dgT(324, EFy + 4, 'E_F', 'dg-volt', 'start')}`;
          if (s.id === 'zero') return dgSvg('페르미-디랙: ' + s.label, `${ax}${ef}<path class="dg-line dg-thick" d="M70 40 V135 H310 V230"/>${dgT(170, 284, s.label, 'dg-volt')}`);
          if (s.id === 'warm') return dgSvg('페르미-디랙: ' + s.label, `${ax}${ef}<path class="dg-line" opacity=".5" stroke-dasharray="5 4" d="M70 40 V135 H310 V230"/><path class="dg-line dg-thick" d="${dgPoly(dgFermi(135, 12))}"/>
            ${dgT(200, 70, '경계가 흐려짐(약 kT)', 'dg-volt', 'start')}${dgT(170, 284, s.label, 'dg-volt')}`);
          if (s.id === 'half') return dgSvg('페르미-디랙: ' + s.label, `${ax}${ef}<path class="dg-line dg-thick" d="${dgPoly(dgFermi(135, 12))}"/>
            <path class="dg-depl" d="M190 135 V232"/>${dgCirc(190, 135)}${dgT(190, 250, '1/2', 'dg-volt')}${dgT(206, 124, 'f(E_F) = 1/2', 'dg-volt', 'start')}${dgT(170, 284, s.label, 'dg-volt')}`);
          const pts = dgFermi(100, 12), pts0 = dgFermi(135, 12);
          const up = pts.filter(p => p[1] <= 80), dn = pts0.filter(p => p[1] >= 190);
          const area = `M70 ${up[0][1]} ` + up.map(p => `L${p.join(' ')}`).join(' ') + ` L70 ${up[up.length - 1][1]} Z`;
          return dgSvg('페르미-디랙: ' + s.label, `${ax}
            <path class="dg-line" d="M70 80 H318 M70 190 H318" opacity=".5"/>${dgT(324, 84, 'E_c', 'dg-sub', 'start')}${dgT(324, 194, 'E_v', 'dg-sub', 'start')}
            <path class="dg-depl" d="M70 135 H318"/>${dgT(324, 139, '진성 E_F', 'dg-sub', 'start')}
            <path class="dg-line" opacity=".5" stroke-dasharray="5 4" d="${dgPoly(pts0)}"/>
            <path class="dg-n" d="${area}" style="fill-opacity:.5"/>
            <path class="dg-depl" d="M70 100 H318" style="stroke:var(--hl-accent);opacity:1"/>${dgT(324, 104, 'E_F(n형)', 'dg-volt', 'start')}
            <path class="dg-line dg-thick" d="${dgPoly(pts)}"/>
            ${dgT(110, 62, '전도대의 전자', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`);
        }
      },
      'drift-diffusion': {
        title: '드리프트 전류와 확산 전류',
        states: [
          { id: 'drift', label: '① 드리프트: 전계로 이동',
            desc: '반도체에 전계(E)를 걸면 전자는 전계와 반대 방향으로, 정공은 같은 방향으로 끌려간다. 전하가 밀려 움직이는 평균 속도는 전계에 비례한다(이동도 μ). 전류의 방향은 전자·정공 모두 전계 방향이다.' },
          { id: 'diffusion', label: '② 확산: 농도 차로 이동',
            desc: '전계가 없어도 캐리어가 한쪽에 몰려 있으면, 무질서한 열운동 때문에 농도가 높은 곳에서 낮은 곳으로 퍼져 나간다. 농도 기울기가 가파를수록 확산 전류가 크다.' },
          { id: 'balance', label: '③ PN 접합의 평형',
            desc: 'PN 접합에서는 정공이 p에서 n으로, 전자가 n에서 p로 확산한다. 그 결과 접합부에 전계가 생겨 드리프트가 반대로 끌어당긴다. 평형에서는 둘이 정확히 상쇄되어 순수한 전류가 0이다.' },
        ],
        svg(s) {
          const e = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#60a5fa"/>`, h = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="#f87171" stroke-width="2"/>`;
          const bar = dgR(40, 340, 110, 80, 'dg-fsub');
          if (s.id === 'drift') {
            return dgSvg('드리프트와 확산: ' + s.label, `${bar}
              ${[[90, 130], [170, 165], [250, 128], [300, 170], [140, 150]].map(p => e(p[0], p[1])).join('')}${[[110, 170], [200, 135], [270, 150], [320, 128]].map(p => h(p[0], p[1])).join('')}
              ${dgArrow(80, 70, 300, 70, 'dg-line')}${dgT(190, 58, '전계 E →', 'dg-volt')}
              ${dgArrow(190, 215, 100, 215)}${dgT(145, 238, '전자: 전계 반대로', 'dg-sub')}${dgArrow(210, 215, 300, 215)}${dgT(255, 238, '정공: 전계 방향', 'dg-sub')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          if (s.id === 'diffusion') {
            return dgSvg('드리프트와 확산: ' + s.label, `${bar}
              ${[[60, 125], [75, 150], [90, 130], [105, 165], [120, 140], [70, 172], [130, 120], [145, 160], [100, 185], [160, 132], [180, 160], [250, 140], [310, 165]].map(p => e(p[0], p[1])).join('')}
              ${dgArrow(100, 215, 300, 215)}${dgT(200, 236, '농도 높음 → 낮음으로 퍼짐', 'dg-volt')}
              ${dgT(90, 100, '많음', 'dg-sub')}${dgT(300, 100, '적음', 'dg-sub')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          return dgSvg('드리프트와 확산: ' + s.label, `${dgR(40, 180, 110, 80, 'dg-p')}${dgR(220, 340, 110, 80, 'dg-n')}${dgR(180, 220, 110, 80, 'dg-deplf')}
            ${[[70, 135], [100, 170], [130, 140], [150, 175], [90, 120]].map(p => h(p[0], p[1])).join('')}${[[250, 130], [290, 165], [320, 140], [270, 180], [240, 160]].map(p => e(p[0], p[1])).join('')}
            ${dgT(110, 100, 'p형', 'dg-sub')}${dgT(280, 100, 'n형', 'dg-sub')}${dgT(200, 100, '공핍층', 'dg-sub')}
            ${dgArrow(150, 62, 250, 62)}${dgT(200, 52, '정공 확산 →', 'dg-volt')}
            ${dgArrow(250, 210, 150, 210)}${dgT(200, 232, '← 전계에 의한 드리프트', 'dg-volt')}
            ${dgT(200, 254, '두 전류가 상쇄 → 순전류 0', 'dg-on')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 40 400 260');
        }
      },
      'anneal-rtp': {
        title: '어닐링과 RTP',
        states: [
          { id: 'why', label: '① 주입 직후',
            desc: '이온 주입 직후의 실리콘은 격자가 무너지고, 도펀트(주황)는 격자 자리를 못 잡고 틈새에 끼어 있어서 전기적으로 일하지 못한다. 열처리가 꼭 필요하다.' },
          { id: 'heal', label: '② 가열하면',
            desc: '높은 온도로 가열하면 원자가 움직일 에너지를 얻어 격자가 제자리로 복구되고, 도펀트가 격자 자리로 들어가 전기적으로 활성화된다. 이 과정이 어닐링이다.' },
          { id: 'diffuse', label: '③ 너무 오래 가열하면',
            desc: '열처리가 길면 도펀트가 가만히 있지 않고 깊이 퍼져 접합이 원하는 것보다 깊어진다(점선 → 실선). 트랜지스터가 작아질수록 얕은 접합이 필요해서 이 확산이 문제가 된다.' },
          { id: 'rtp', label: '④ RTP: 짧고 빠르게',
            desc: 'RTP(급속 열처리)는 램프로 웨이퍼를 초 단위로 빠르게 가열하고 곧바로 식힌다. 일반 확산로가 수십 분이 걸리는 것과 달리 활성화는 충분히 시키면서 도펀트의 확산은 최소로 억제한다.' },
        ],
        svg(s) {
          if (s.id === 'rtp') {
            return dgSvg('어닐링: ' + s.label, `${dgAxes('시간 →', '온도 ↑')}
              <path class="dg-line dg-thick" style="stroke:#fb923c" d="M60 220 C100 220 120 120 150 110 H300"/>
              <path class="dg-line dg-thick" style="stroke:var(--hl-accent)" d="M60 220 H90 L112 60 L124 220 H320"/>
              ${dgT(222, 98, '확산로: 수십 분 유지', 'dg-sub', 'start')}${dgT(140, 56, 'RTP: 초 단위 스파이크', 'dg-volt', 'start')}
              ${dgT(170, 284, s.label, 'dg-volt')}`);
          }
          const atoms = [];
          for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
            const dmg = s.id === 'why' && r < 3;
            const jx = dmg ? ((c * 7 + r * 5) % 9 - 4) : 0, jy = dmg ? ((c * 5 + r * 3) % 7 - 3) : 0;
            atoms.push(`<circle cx="${60 + c * 30 + jx}" cy="${120 + r * 24 + jy}" r="4.2" fill="currentColor" opacity="${dmg ? .35 : .65}"/>`);
          }
          let dop = '', note = '';
          if (s.id === 'why') { dop = [[105, 158], [180, 146], [220, 170]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4.4" fill="#f59e0b"/>`).join(''); note = dgT(292, 150, '격자 파괴', 'dg-off', 'start') + dgT(292, 168, '비활성', 'dg-off', 'start'); }
          if (s.id === 'heal') { dop = [[90, 120], [150, 144], [210, 120]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#f59e0b"/>`).join(''); note = dgT(292, 150, '격자 복구', 'dg-on', 'start') + dgT(292, 168, '활성화', 'dg-on', 'start'); }
          if (s.id === 'diffuse') { dop = [[90, 144], [150, 192], [210, 168], [120, 216], [240, 216]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#f59e0b"/>`).join('') + '<path class="dg-depl" d="M40 150 H280"/><path class="dg-line dg-hl" d="M40 222 H280" stroke-dasharray="5 4"/>' + dgArrow(284, 152, 284, 220) + dgT(292, 180, '접합이', 'dg-off', 'start') + dgT(292, 198, '깊어짐', 'dg-off', 'start'); }
          return dgSvg('어닐링: ' + s.label, `${atoms.join('')}${dop}${note}${s.id === 'why' ? dgArrow(60, 60, 60, 100) + dgT(76, 66, '이온 주입', 'dg-volt', 'start') : ''}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 40 400 260');
        }
      },
      'leakage': {
        title: '누설 전류의 종류',
        states: [
          { id: 'paths', label: '① 새는 길 네 가지',
            desc: '꺼져 있어도 트랜지스터에서는 전류가 새는 길이 여러 개 있다. ① 소스에서 드레인으로 새는 서브스레숄드 전류, ② 게이트에서 채널로 터널링하는 게이트 누설, ③ 드레인과 기판 사이 접합 누설, ④ 게이트와 드레인이 겹친 곳의 GIDL이다.' },
          { id: 'tunnel', label: '② 게이트 터널링',
            desc: '산화막이 아주 얇아지면 전자가 장벽을 넘지 않고 파동처럼 통과해 버린다(터널링). 산화막이 얇을수록 이 전류가 급격히 커진다. 그래서 물리적으로 더 두꺼운 High-k 산화막으로 같은 정전용량을 얻어 누설을 줄인다.' },
          { id: 'fix', label: '③ 대책 정리',
            desc: '누설 경로마다 대책이 다르다. 서브스레숄드는 V_th를 높이거나 FinFET·GAA로 게이트 제어력을 키우고, 게이트 누설은 High-k를 쓰며, 접합과 GIDL은 도핑 분포를 다듬는다. 칩 전체로는 쓰지 않는 블록의 전원을 끄는 파워 게이팅도 쓴다.' },
        ],
        svg(s) {
          if (s.id === 'tunnel') {
            return dgSvg('누설 전류: ' + s.label, `
              ${dgR(40, 130, 90, 100, 'dg-met')}${dgR(130, 170, 90, 100, 'dg-ox')}${dgR(170, 340, 90, 100, 'dg-si')}
              ${dgT(85, 70, '게이트', 'dg-sub')}${dgT(150, 70, '얇은 산화막', 'dg-sub')}${dgT(255, 70, '채널(실리콘)', 'dg-sub')}
              ${dgArrow(100, 130, 200, 130, 'dg-line dg-hl')}${dgT(150, 120, '터널링', 'dg-volt')}
              ${dgT(262, 128, '산화막이 두꺼우면', 'dg-sub', 'start')}${dgT(262, 146, '통과하기 어려움', 'dg-sub', 'start')}
              <path class="dg-line" d="M130 224 V240 M170 224 V240 M130 232 H170"/>${dgT(150, 256, '두께 t_ox', 'dg-sub')}
              ${dgT(170, 284, s.label, 'dg-volt')}`, '0 50 400 250');
          }
          if (s.id === 'fix') {
            const rows = [['서브스레숄드', 'V_th 높이기 · FinFET·GAA'], ['게이트 터널링', 'High-k 산화막'], ['접합 · GIDL', '도핑 분포 조절 (LDD 등)'], ['대기 전력', '파워 게이팅 (전원 차단)']];
            return dgSvg('누설 전류: ' + s.label, rows.map((r, i) => `${dgR(30, 140, 36 + i * 54, 40, 'dg-fsub')}${dgT(85, 61 + i * 54, r[0], 'dg-t')}${dgArrow(146, 56 + i * 54, 170, 56 + i * 54)}${dgT(178, 61 + i * 54, r[1], 'dg-volt', 'start')}`).join('') + dgT(170, 284, s.label, 'dg-volt'));
          }
          const n = (x, y, k) => `<circle cx="${x}" cy="${y}" r="9" fill="var(--badge-bg)" stroke="currentColor" stroke-width="1.4"/>` + dgT(x, y + 4.5, k, 'dg-volt');
          return dgSvg('누설 전류: ' + s.label, `${dgMos({ noSub: true, inLabel: true })}
            <path class="dg-line dg-hl" d="M90 200 C130 240 210 240 250 200" fill="none"/>${dgArrow(244, 206, 252, 198, 'dg-line dg-hl')}${n(170, 232, '①')}
            ${dgArrow(170, 150, 170, 168)}${n(184, 142, '②')}
            ${dgArrow(278, 198, 278, 234, 'dg-line')}${n(294, 232, '③')}
            <path class="dg-line" d="M214 156 C226 162 228 178 226 190" fill="none"/>${n(206, 196, '④')}
            ${dgT(40, 262, '①서브스레숄드  ②게이트 터널링  ③접합 누설  ④GIDL', 'dg-sub', 'start')}
            ${dgT(170, 284, s.label, 'dg-volt')}`, '0 90 400 205');
        }
      },
    });
    // ===== 주제별 전용 그림 (3차: 패키징·후공정·테스트) =====
    const dgS3 = (l, b, vb = '-10 40 440 245') => dgSvg(l, b, vb);
    const dgBall = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f59e0b" fill-opacity=".85"/>`;
    Object.assign(DIAGRAMS, {
      'chiplet-ucie': {
        title: '칩렛과 UCIe',
        states: [
          { id: 'mono', label: '① 큰 칩 하나로 만들면',
            desc: '모든 기능을 칩 하나에 넣으면 칩이 커진다. 웨이퍼 위 결함은 곳곳에 흩어져 있어서 칩이 클수록 결함을 하나라도 만날 확률이 커지고, 한 곳만 불량이어도 칩 전체를 버려야 한다.' },
          { id: 'split', label: '② 작은 칩렛으로 쪼개면',
            desc: '기능별로 작은 칩(칩렛)으로 나누어 만들면 칩 하나의 면적이 작아 수율이 높다. 불량 칩렛만 버리고 검사를 통과한 칩렛끼리 조합해 하나의 시스템으로 묶는다.' },
          { id: 'mix', label: '③ 칩렛마다 알맞은 공정',
            desc: '연산 코어는 비싸고 앞선 공정으로, 입출력이나 아날로그 회로는 값싼 성숙 공정으로 만들 수 있다. 기능마다 알맞은 공정을 골라 비용과 성능을 함께 챙긴다.' },
          { id: 'ucie', label: '④ UCIe: 칩렛 사이의 표준',
            desc: 'UCIe는 칩렛끼리 데이터를 주고받는 방식을 표준으로 정한 규격이다. 프로토콜 계층, 다이 간 어댑터, 물리 계층으로 나뉘어서, 서로 다른 회사가 만든 칩렛도 같은 규칙으로 연결할 수 있다.' },
        ],
        svg(s) {
          const x = (cx, cy) => `<path class="dg-line" stroke="#ef4444" stroke-width="3" d="M${cx - 8} ${cy - 8} L${cx + 8} ${cy + 8} M${cx + 8} ${cy - 8} L${cx - 8} ${cy + 8}"/>`;
          if (s.id === 'mono') return dgS3('칩렛: ' + s.label, `${dgR(100, 280, 70, 150, 'dg-si')}${x(210, 120)}
            ${dgT(190, 148, '큰 칩 (모든 기능)', 'dg-t')}${dgT(190, 250, '결함 하나 → 칩 전체 폐기', 'dg-off')}${dgT(170, 286, s.label, 'dg-volt')}`);
          if (s.id === 'split') {
            const b = [[100, 80], [196, 80], [100, 166], [196, 166]];
            return dgS3('칩렛: ' + s.label, b.map((p, i) => dgR(p[0], p[0] + 84, p[1], 70, i === 1 ? 'dg-p' : 'dg-si')).join('') + x(238, 115)
              + dgT(142, 120, 'OK', 'dg-on') + dgT(142, 206, 'OK', 'dg-on') + dgT(238, 206, 'OK', 'dg-on') + dgT(190, 64, '불량 칩렛만 버림', 'dg-off') + dgT(210, 270, s.label, 'dg-volt'));
          }
          if (s.id === 'mix') {
            const bx = [[50, 'CPU 코어', '최신 공정', 'dg-hk'], [150, 'I/O', '성숙 공정', 'dg-n'], [250, '메모리 I/F', '다른 공정', 'dg-ox']];
            return dgS3('칩렛: ' + s.label, dgR(40, 350, 190, 16, 'dg-fsub') + bx.map(b => dgR(b[0], b[0] + 90, 100, 80, b[3]) + dgT(b[0] + 45, 138, b[1], 'dg-t') + dgT(b[0] + 45, 158, b[2], 'dg-volt')).join('')
              + bx.map(b => dgR(b[0] + 20, b[0] + 70, 180, 10, 'dg-melt')).join('') + dgT(195, 214, '인터포저 / 기판 위에 한데 묶음', 'dg-sub') + dgT(210, 270, s.label, 'dg-volt'));
          }
          const col = (cx) => ['프로토콜', '다이 간 어댑터', '물리 계층'].map((t, i) => dgR(cx, cx + 100, 80 + i * 44, 38, i === 2 ? 'dg-hk' : 'dg-fsub') + dgT(cx + 50, 104 + i * 44, t, 'dg-sub')).join('');
          return dgS3('칩렛: ' + s.label, `${col(50)}${col(250)}${dgArrow(150, 190, 250, 190)}${dgArrow(250, 190, 150, 190)}${dgT(200, 180, 'UCIe 링크', 'dg-volt')}
            ${dgT(100, 72, '칩렛 A', 'dg-t')}${dgT(300, 72, '칩렛 B', 'dg-t')}${dgT(210, 270, s.label, 'dg-volt')}`);
        }
      },
      'fowlp': {
        title: '팬아웃 웨이퍼 레벨 패키지 (FOWLP)',
        states: [
          { id: 'fanin', label: '① 팬인 (기존)',
            desc: '기존 웨이퍼 레벨 패키지(팬인)는 연결 단자(솔더 볼)를 칩 면적 안에만 둘 수 있다. 칩이 작아질수록 볼을 놓을 자리가 모자라 연결 수가 한계에 부딪힌다.' },
          { id: 'fanout', label: '② 팬아웃 구조',
            desc: '팬아웃은 칩 주위를 몰딩 수지로 넓혀 놓고, 재배선층(RDL)으로 배선을 칩 바깥까지 펼친다. 볼을 칩 면적 밖에도 놓을 수 있어 연결 수가 늘고, 기판 없이 얇고 짧은 배선으로 연결된다.' },
          { id: 'mold', label: '③ 공정 ① 재구성',
            desc: '웨이퍼를 잘라 얻은 좋은 칩만 캐리어 위에 간격을 두고 다시 늘어놓고, 몰딩 수지로 덮어 새로운 둥근 판(재구성 웨이퍼)을 만든다.' },
          { id: 'rdl', label: '④ 공정 ② RDL',
            desc: '캐리어를 떼어 낸 면에 절연막과 구리 배선(RDL)을 사진·도금 공정으로 쌓는다. 칩 패드에서 시작한 배선이 칩 바깥의 볼 자리까지 이어진다.' },
          { id: 'ball', label: '⑤ 공정 ③ 볼·절단',
            desc: '배선 끝 자리에 솔더 볼을 붙이고 칩 단위로 자르면 패키지가 완성된다.' },
        ],
        svg(s) {
          const die = (x, w = 80) => dgR(x, x + w, 112, 36, 'dg-si');
          if (s.id === 'fanin') return dgS3('FOWLP: ' + s.label, `${die(130, 100)}${dgR(130, 230, 148, 10, 'dg-fsub')}${[150, 180, 210].map(x => dgBall(x, 172)).join('')}
            <path class="dg-depl" d="M130 150 V190 M230 150 V190"/>${dgT(180, 214, '볼은 칩 면적 안에만', 'dg-off')}${dgT(180, 96, '칩', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'fanout') return dgS3('FOWLP: ' + s.label, `${dgR(50, 290, 100, 48, 'dg-ox')}${die(130, 80)}${dgR(50, 290, 148, 10, 'dg-fsub')}
            ${[70, 120, 170, 220, 270].map(x => dgBall(x, 172)).join('')}<path class="dg-line" d="M150 150 L70 164 M170 150 L120 164 M190 150 L220 164 M200 150 L270 164" stroke-width="1.6"/>
            <path class="dg-depl" d="M130 150 V190 M210 150 V190"/>${dgT(76, 214, '칩 밖에도 볼', 'dg-on', 'start')}${dgT(170, 92, '몰딩 수지 + 칩', 'dg-sub')}${dgT(316, 154, 'RDL', 'dg-sub', 'start')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'mold') return dgS3('FOWLP: ' + s.label, `${dgR(40, 300, 150, 16, 'dg-fsub')}${dgR(40, 300, 90, 60, 'dg-ox')}${[60, 150, 240].map(x => die(x, 60).replace('y="112"', 'y="114"')).join('')}
            ${dgT(170, 78, '몰딩 수지로 덮음', 'dg-sub')}${dgT(316, 160, '캐리어', 'dg-sub', 'start')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'rdl') return dgS3('FOWLP: ' + s.label, `${dgR(40, 300, 90, 60, 'dg-ox')}${[60, 150, 240].map(x => dgR(x, x + 60, 114, 36, 'dg-si')).join('')}${dgR(40, 300, 150, 12, 'dg-fsub')}
            ${[[90, 72], [180, 162], [270, 252]].map(p => `<path class="dg-cu" d="M${p[0] - 20} 152 L${p[1] - 14} 156 L${p[1] + 14} 156 L${p[0] + 20} 152 Z" style="fill:#f59e0b;fill-opacity:.7"/>`).join('')}
            ${dgT(170, 190, '구리 배선(RDL)을 칩 바깥까지 펼침', 'dg-volt')}${dgT(170, 78, '캐리어 제거', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          return dgS3('FOWLP: ' + s.label, `${dgR(40, 300, 90, 60, 'dg-ox')}${[60, 150, 240].map(x => dgR(x, x + 60, 114, 36, 'dg-si')).join('')}${dgR(40, 300, 150, 10, 'dg-fsub')}
            ${[60, 100, 150, 190, 240, 280].map(x => dgBall(x, 172, 7)).join('')}<path class="dg-line" stroke-dasharray="5 4" d="M105 80 V200 M195 80 V200"/>${dgT(105, 222, '절단', 'dg-volt')}${dgT(195, 222, '절단', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
        }
      },
      'package-types': {
        title: '패키지 종류: QFP · BGA · CSP',
        states: [
          { id: 'qfp', label: '① QFP',
            desc: 'QFP는 칩을 수지로 덮고 사방 가장자리로 금속 리드를 뽑아낸 구조다. 만들기 쉽고 값이 싸지만 연결 단자가 가장자리에만 있어서 핀 수를 늘리기 어렵고 패키지가 칩보다 훨씬 크다.' },
          { id: 'bga', label: '② BGA',
            desc: 'BGA는 패키지 바닥 전체에 솔더 볼을 격자로 배치한다. 같은 면적에 훨씬 많은 단자를 둘 수 있고 연결 거리가 짧아 신호 특성이 좋아서 고성능 칩에 널리 쓴다.' },
          { id: 'csp', label: '③ CSP',
            desc: 'CSP는 패키지 크기가 칩 크기에 가까운(대략 칩 면적의 1.2배 이하) 패키지다. 작고 가벼워 스마트폰 같은 소형 기기에 알맞다.' },
          { id: 'pins', label: '④ 단자 배치 비교',
            desc: '위에서 본 단자 배치다. QFP는 가장자리 한 줄, BGA는 바닥 전체의 격자, CSP는 작은 면적의 격자다. 단자를 놓을 수 있는 면적이 넓을수록 핀 수를 늘리기 쉽다.' },
        ],
        svg(s) {
          if (s.id === 'pins') {
            const sq = (x, y, w, dots) => dgR(x, x + w, y, w, 'dg-fsub') + dots.map(d => `<circle cx="${x + d[0]}" cy="${y + d[1]}" r="3.4" fill="#f59e0b"/>`).join('');
            const edge = []; for (let i = 0; i < 7; i++) { edge.push([8 + i * 14, 8], [8 + i * 14, 92], [8, 8 + i * 14], [92, 8 + i * 14]); }
            const grid = (n, w, m) => { const o = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o.push([m + i * ((w - 2 * m) / (n - 1)), m + j * ((w - 2 * m) / (n - 1))]); return o; };
            return dgS3('패키지: ' + s.label, `${sq(30, 90, 100, edge)}${sq(150, 90, 100, grid(6, 100, 12))}${sq(272, 112, 56, grid(3, 56, 10))}
              ${dgT(80, 212, 'QFP', 'dg-t')}${dgT(80, 230, '가장자리', 'dg-sub')}${dgT(200, 212, 'BGA', 'dg-t')}${dgT(200, 230, '바닥 전체 격자', 'dg-sub')}${dgT(300, 212, 'CSP', 'dg-t')}${dgT(300, 230, '작고 가벼움', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          }
          if (s.id === 'qfp') return dgS3('패키지: ' + s.label, `${dgR(100, 260, 100, 66, 'dg-ox')}${dgR(140, 220, 152, 8, 'dg-fsub')}${dgR(150, 210, 138, 14, 'dg-si')}
            <path class="dg-line" d="M154 138 Q135 118 112 148 M206 138 Q225 118 248 148" stroke-width="1.6"/>
            ${dgR(60, 112, 146, 6, 'dg-met')}${dgR(60, 68, 146, 30, 'dg-met')}${dgR(248, 300, 146, 6, 'dg-met')}${dgR(292, 300, 146, 30, 'dg-met')}
            ${dgT(180, 92, '수지(몰드)', 'dg-sub')}${dgT(64, 196, '리드', 'dg-sub')}${dgT(170, 214, '칩 + 와이어, 리드는 가장자리로', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'bga') return dgS3('패키지: ' + s.label, `${dgR(70, 290, 150, 12, 'dg-ox')}${dgR(90, 270, 90, 60, 'dg-ox', 'style="fill-opacity:.15"')}${dgR(140, 220, 132, 18, 'dg-si')}
            <path class="dg-line" d="M144 132 Q118 112 106 148 M216 132 Q242 112 254 148" stroke-width="1.6"/>
            ${[90, 126, 162, 198, 234, 270].map(x => dgBall(x, 176)).join('')}${dgT(180, 92, '칩 + 수지', 'dg-sub')}${dgT(316, 156, '기판', 'dg-sub', 'start')}${dgT(180, 214, '바닥 전체에 솔더 볼', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          return dgS3('패키지: ' + s.label, `<rect class="dg-depl" x="108" y="112" width="124" height="52"/>${dgR(120, 220, 126, 22, 'dg-si')}${dgR(120, 220, 148, 6, 'dg-fsub')}${[134, 170, 206].map(x => dgBall(x, 166, 7)).join('')}
            ${dgT(170, 96, '패키지 ≈ 칩 크기 (1.2배 이하)', 'dg-volt')}${dgT(316, 138, '칩', 'dg-sub', 'start')}${dgT(170, 214, '칩 바로 아래에 단자', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
        }
      },
      'interposer-25d': {
        title: '2.5D 인터포저',
        states: [
          { id: 'why', label: '① 왜 인터포저인가',
            desc: '프로세서와 메모리 사이에는 수천 가닥의 신호선이 필요하다. 일반 패키지 기판의 배선은 굵고 간격이 넓어 이 많은 선을 짧게 연결하기 어렵다. 실리콘으로 만든 얇은 판 위에 칩 공정으로 가는 배선을 그리면 촘촘하게 이을 수 있다.' },
          { id: 'struct', label: '② 단면 구조',
            desc: '위에서부터 칩, 마이크로 범프, 실리콘 인터포저, 큰 범프(C4), 패키지 기판, 솔더 볼 순서다. 칩끼리는 인터포저 위 가는 배선으로 옆으로 연결되고, 인터포저를 관통하는 구멍(TSV)이 아래 기판과 전원·신호를 이어 준다.' },
          { id: 'signal', label: '③ 신호가 지나가는 길',
            desc: '옆 칩으로 가는 신호는 마이크로 범프를 내려가 인터포저의 가는 배선을 따라 수 mm만 가서 다시 올라간다. 짧고 촘촘한 배선 덕에 선 수를 크게 늘리면서 전력과 지연을 줄인다.' },
          { id: 'issue', label: '④ 과제',
            desc: '큰 칩 여러 개를 얹으려면 인터포저도 커져서 값이 비싸고 휘기 쉬우며 만들 수 있는 크기에도 한계가 있다. 그래서 실리콘 대신 유기 재료 배선층을 쓰거나, 칩 사이에만 작은 실리콘 조각(브리지)을 넣는 방식이 나왔다.' },
        ],
        svg(s) {
          if (s.id === 'why') {
            const thick = [0, 1, 2].map(i => `<path class="dg-line dg-thick" d="M110 ${92 + i * 10} H230" style="stroke:#f59e0b"/>`).join('');
            const thin = Array.from({ length: 12 }, (_, i) => `<path class="dg-line" d="M110 ${178 + i * 3.4} H230" stroke-width="1.2"/>`).join('');
            return dgS3('인터포저: ' + s.label, `${dgT(180, 70, '일반 기판: 굵은 배선, 적은 수', 'dg-sub')}${dgR(50, 110, 84, 34, 'dg-si')}${dgR(230, 290, 84, 34, 'dg-si')}${thick}
              ${dgT(180, 160, '실리콘 인터포저: 가는 배선, 많은 수', 'dg-volt')}${dgR(50, 110, 170, 44, 'dg-si')}${dgR(230, 290, 170, 44, 'dg-si')}${thin}
              ${dgT(210, 270, s.label, 'dg-volt')}`);
          }
          if (s.id === 'struct') {
            return dgS3('인터포저: ' + s.label, `${dgR(60, 160, 60, 26, 'dg-si')}${dgR(190, 290, 60, 26, 'dg-si')}
              ${[72, 100, 132, 200, 232, 264].map(x => `<circle cx="${x}" cy="90" r="3.4" fill="#f59e0b"/>`).join('')}
              ${dgR(50, 300, 94, 28, 'dg-hk')}<path class="dg-line" d="M68 104 H150 M190 104 H280" stroke-width="1.4"/>${[100, 250].map(x => dgR(x, x + 6, 98, 26, 'dg-cu')).join('')}
              ${[66, 120, 186, 240, 284].map(x => `<circle cx="${x}" cy="136" r="5" fill="#f59e0b"/>`).join('')}
              ${dgR(40, 310, 144, 18, 'dg-ox')}${[70, 130, 200, 260].map(x => dgBall(x, 164, 6)).join('')}
              ${dgT(316, 72, '칩', 'dg-sub', 'start')}${dgT(316, 90, '마이크로 범프', 'dg-sub', 'start')}${dgT(316, 112, '인터포저', 'dg-sub', 'start')}${dgT(316, 140, 'C4 범프', 'dg-sub', 'start')}${dgT(316, 158, '패키지 기판', 'dg-sub', 'start')}${dgT(316, 178, '솔더 볼', 'dg-sub', 'start')}${dgT(115, 128, 'TSV', 'dg-volt')}
              ${dgT(210, 270, s.label, 'dg-volt')}`, '-10 40 440 250');
          }
          if (s.id === 'signal') {
            return dgS3('인터포저: ' + s.label, `${dgR(60, 150, 70, 26, 'dg-si')}${dgR(210, 300, 70, 26, 'dg-si')}${dgR(40, 320, 108, 28, 'dg-hk')}
              <path d="M90 100 V122 H260 V100" fill="none" stroke="var(--hl-accent)" stroke-width="3" stroke-dasharray="6 5"/>${dgArrow(260, 108, 260, 100, 'dg-line dg-hl')}
              ${[90, 260].map(x => dgBall(x, 106, 4)).join('')}${dgR(40, 320, 138, 16, 'dg-ox')}
              ${dgT(175, 150, '짧고 촘촘한 배선 (수 mm)', 'dg-volt')}${dgT(105, 62, '칩 A', 'dg-sub')}${dgT(255, 62, '칩 B', 'dg-sub')}${dgT(170, 210, '선 수 ↑, 전력·지연 ↓', 'dg-on')}${dgT(210, 270, s.label, 'dg-volt')}`, '-10 40 440 250');
          }
          return dgS3('인터포저: ' + s.label, `${dgR(40, 190, 150, 28, 'dg-hk')}${dgR(50, 110, 112, 36, 'dg-si')}${dgR(120, 180, 112, 36, 'dg-si')}
            ${dgR(210, 360, 170, 16, 'dg-ox')}${dgR(215, 275, 132, 36, 'dg-si')}${dgR(295, 355, 132, 36, 'dg-si')}${dgR(262, 308, 164, 10, 'dg-hk')}
            ${dgT(115, 106, '큰 인터포저 전체', 'dg-sub')}${dgT(285, 106, '칩 사이만 작은 브리지', 'dg-sub')}${dgT(115, 208, '비싸고 휘기 쉬움', 'dg-off')}${dgT(285, 208, '필요한 곳만 연결', 'dg-on')}
            ${dgT(210, 270, s.label, 'dg-volt')}`, '-10 40 440 250');
        }
      },
      'hybrid-bonding': {
        title: '하이브리드 본딩',
        states: [
          { id: 'bump', label: '① 범프 방식의 한계',
            desc: '범프로 잇는 방식은 칩 사이에 간격이 있고 범프와 언더필이 들어간다. 범프를 일정 크기보다 작게 만들기 어려워 연결 간격(피치)이 수십 μm 수준에서 막히고, 간격이 있어 열과 전기 신호의 길도 길어진다.' },
          { id: 'prep', label: '② 표면 준비 (CMP)',
            desc: '붙일 두 면을 CMP로 거울처럼 평평하게 간다. 절연막(산화막) 속 구리 패드는 일부러 살짝 오목하게(수 nm) 만든다. 표면이 이렇게 평평하고 깨끗해야 접합이 된다.' },
          { id: 'contact', label: '③ 접촉 (상온)',
            desc: '두 칩을 정렬해 맞대면 산화막끼리 먼저 붙는다. 이때는 구리 패드 사이에 아주 얇은 틈이 남아 있다.' },
          { id: 'anneal', label: '④ 열처리 (어닐링)',
            desc: '가열하면 구리가 산화막보다 더 많이 팽창해 틈을 메우고 서로 맞닿아 확산하며 하나로 이어진다. 산화막은 기계적으로, 구리는 전기적으로 동시에 접합된다(그래서 하이브리드). 범프가 없어 간격이 수 μm 이하까지 줄어든다.' },
        ],
        svg(s) {
          const pads = [100, 180, 260];
          if (s.id === 'bump') return dgS3('하이브리드 본딩: ' + s.label, `${dgR(50, 310, 60, 36, 'dg-si')}${dgR(50, 310, 96, 56, 'dg-ox', 'style="fill-opacity:.18"')}${dgR(50, 310, 152, 36, 'dg-si')}
            ${pads.map(x => dgR(x - 14, x + 14, 96, 56, 'dg-met', 'style="fill:#f59e0b;fill-opacity:.8"')).join('')}${dgT(180, 50, '칩 A', 'dg-sub')}${dgT(180, 208, '칩 B', 'dg-sub')}
            ${dgT(316, 128, '범프 + 언더필', 'dg-sub', 'start')}${dgT(170, 236, '피치 수십 μm, 사이 간격이 큼', 'dg-off')}${dgT(210, 270, s.label, 'dg-volt')}`);
          const g = s.id === 'prep' ? 40 : 0;
          const topOx = dgR(50, 310, 100, 14, 'dg-ox'), topDie = dgR(50, 310, 60, 40, 'dg-si');
          const by = 114 + g;
          const botOx = dgR(50, 310, by, 14, 'dg-ox'), botDie = dgR(50, 310, by + 14, 40, 'dg-si');
          if (s.id === 'prep') return dgS3('하이브리드 본딩: ' + s.label, `${topDie}${topOx}${botOx}${botDie}
            ${pads.map(x => dgR(x - 15, x + 15, 100, 10, 'dg-cu') + dgR(x - 15, x + 15, by + 4, 10, 'dg-cu')).join('')}
            ${dgT(316, 96, '평탄한 산화막', 'dg-sub', 'start')}${dgT(316, 112, 'Cu는 살짝 오목', 'dg-sub', 'start')}${dgArrow(180, 124, 180, 150)}
            ${dgT(170, 244, 'CMP로 거울처럼 평평하게', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'contact') return dgS3('하이브리드 본딩: ' + s.label, `${topDie}${topOx}${botOx}${botDie}
            ${pads.map(x => dgR(x - 15, x + 15, 100, 10, 'dg-cu') + dgR(x - 15, x + 15, by + 4, 10, 'dg-cu') + dgR(x - 15, x + 15, 110, 8, 'dg-void')).join('')}
            ${dgT(316, 114, '산화막끼리 접합', 'dg-sub', 'start')}${dgT(316, 128, '(상온)', 'dg-sub', 'start')}${dgT(180, 188, '구리 사이엔 아주 얇은 틈', 'dg-off')}${dgT(210, 270, s.label, 'dg-volt')}`);
          return dgS3('하이브리드 본딩: ' + s.label, `${topDie}${topOx}${botOx}${botDie}
            ${pads.map(x => dgR(x - 17, x + 17, 100, 28, 'dg-cu')).join('')}
            ${[100, 180, 260].map(x => dgArrow(x - 30, 114, x - 18, 114)).join('')}${dgT(316, 114, '구리 팽창·확산', 'dg-sub', 'start')}${dgT(316, 130, '→ 한 덩어리', 'dg-sub', 'start')}
            ${dgT(170, 190, '산화막 = 기계적, 구리 = 전기적 접합', 'dg-on')}${dgT(210, 270, s.label, 'dg-volt')}`);
        }
      },
      'flip-chip': {
        title: '플립칩 접합 과정',
        states: [
          { id: 'bump', label: '① 범프 형성',
            desc: '칩의 패드 위에 금속층(UBM)을 입히고 그 위에 솔더(땜납) 범프를 만든다. 범프는 칩 가장자리뿐 아니라 면 전체에 격자로 배열할 수 있다.' },
          { id: 'align', label: '② 뒤집어 정렬',
            desc: '칩을 뒤집어(flip) 범프가 달린 면이 기판을 향하게 하고, 범프를 기판의 패드에 맞춰 올린다.' },
          { id: 'reflow', label: '③ 리플로우',
            desc: '열을 가해 솔더를 녹였다 식히면 범프가 기판 패드에 접합된다. 녹은 솔더는 표면 장력으로 패드 쪽으로 끌려가서 칩이 조금 어긋나도 제자리로 맞춰지는(자기 정렬) 효과가 있다.' },
          { id: 'underfill', label: '④ 언더필',
            desc: '칩과 기판 사이 틈에 에폭시(언더필)를 모세관 현상으로 흘려 넣고 굳힌다. 칩과 기판은 열팽창 정도가 달라서 범프에 응력이 몰리는데, 언더필이 이를 퍼뜨려 범프가 끊어지는 것을 막는다.' },
        ],
        svg(s) {
          const xs = [90, 140, 190, 240, 290].map(x => x - 10);
          const bumpUp = (y) => xs.map(x => dgR(x - 10, x + 10, y + 8, 6, 'dg-met') + `<circle cx="${x}" cy="${y}" r="10" fill="#f59e0b" fill-opacity=".85"/>`).join('');
          if (s.id === 'bump') return dgS3('플립칩: ' + s.label, `${dgR(50, 310, 130, 40, 'dg-si')}${bumpUp(124)}${dgT(316, 150, '칩', 'dg-sub', 'start')}${dgT(180, 92, '패드 위 UBM + 솔더 범프', 'dg-volt')}${dgT(170, 200, '면 전체에 격자로 배열 가능', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          const sub = (y) => dgR(40, 320, y, 24, 'dg-ox') + xs.map(x => dgR(x - 12, x + 12, y - 4, 4, 'dg-met')).join('');
          const dieDown = (y) => dgR(50, 310, y, 36, 'dg-si');
          if (s.id === 'align') return dgS3('플립칩: ' + s.label, `${dieDown(60)}${xs.map(x => `<circle cx="${x}" cy="106" r="10" fill="#f59e0b" fill-opacity=".85"/>`).join('')}${sub(160)}
            ${dgT(316, 78, '칩 (범프면 ↓)', 'dg-sub', 'start')}${dgT(316, 174, '기판', 'dg-sub', 'start')}${dgT(170, 214, '칩을 뒤집어 범프를 기판 패드에 맞춤', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          const joint = xs.map(x => `<path d="M${x - 10} 96 Q${x - 15} 126 ${x - 11} 152 H${x + 11} Q${x + 15} 126 ${x + 10} 96 Z" fill="#f59e0b" fill-opacity=".85"/>`).join('');
          if (s.id === 'reflow') return dgS3('플립칩: ' + s.label, `${dieDown(60)}${joint}${sub(156)}
            ${[110, 190, 270].map(x => `<path class="dg-heat" d="M${x} 214 q-5 -8 0 -16 t0 -16"/>`).join('')}${dgT(316, 128, '녹았다 굳은 솔더', 'dg-sub', 'start')}${dgT(170, 244, '가열 → 용융 → 냉각, 자기 정렬', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`, '-10 20 440 280');
          return dgS3('플립칩: ' + s.label, `${dgR(40, 320, 96, 60, 'dg-ox', 'style="fill-opacity:.22"')}${dieDown(60)}${joint}${sub(156)}
            ${dgArrow(24, 128, 60, 128)}${dgT(316, 128, '언더필(에폭시)', 'dg-sub', 'start')}${dgT(170, 214, '틈을 채워 범프 응력 분산', 'dg-on')}${dgT(210, 270, s.label, 'dg-volt')}`, '-10 20 440 280');
        }
      },
      'wire-bonding': {
        title: '와이어 본딩 과정',
        states: [
          { id: 'ball', label: '① 볼 형성',
            desc: '캐필러리(가는 관)에서 나온 금속 와이어 끝에 불꽃(방전)을 일으키면 끝이 녹아 작은 공 모양이 된다.' },
          { id: 'first', label: '② 1차 본딩',
            desc: '캐필러리가 공을 칩의 패드에 눌러 붙인다. 열, 압력, 초음파를 함께 주어 금속끼리 결합시키는 볼 본딩이다.' },
          { id: 'second', label: '③ 루프와 2차 본딩',
            desc: '와이어를 풀며 호(루프)를 그리며 기판의 리드 위로 이동해 눌러 붙이고(스티치) 와이어를 끊는다. 이렇게 와이어 하나가 칩 패드와 리드를 이어 준다.' },
          { id: 'vars', label: '④ 본딩 변수',
            desc: '힘(압력), 초음파 세기와 시간, 온도가 접합 품질을 정한다. 너무 약하면 덜 붙어 떨어지고, 너무 세면 패드가 깨지거나 패드 아래 구조가 손상된다. 그래서 알맞은 범위를 찾아 관리한다.' },
        ],
        svg(s) {
          const base = dgR(60, 200, 190, 30, 'dg-si') + dgR(60, 200, 180, 10, 'dg-met') + dgR(240, 330, 196, 24, 'dg-ox') + dgR(244, 324, 188, 8, 'dg-met');
          const cap = (x, y) => `<path class="dg-hk" d="M${x - 12} ${y - 70} H${x + 12} L${x + 5} ${y} H${x - 5} Z"/>`;
          if (s.id === 'ball') return dgS3('와이어 본딩: ' + s.label, `${base}${cap(130, 120)}<path class="dg-line" d="M130 50 V128" stroke-width="1.4"/><circle cx="130" cy="134" r="9" fill="#f59e0b"/>
            <path class="dg-volt" d="M160 140 l8 -10 l-4 0 l8 -10" fill="none" stroke="#fbbf24" stroke-width="2"/>${dgT(184, 138, '방전(불꽃)', 'dg-sub', 'start')}${dgT(316, 52, '캐필러리', 'dg-sub', 'start')}${dgT(130, 246, '칩 패드', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'first') return dgS3('와이어 본딩: ' + s.label, `${base}${cap(130, 172)}<path class="dg-line" d="M130 102 V172" stroke-width="1.4"/><ellipse cx="130" cy="178" rx="16" ry="6" fill="#f59e0b"/>
            ${dgArrow(160, 120, 160, 160)}${dgT(172, 140, '압력', 'dg-sub', 'start')}${dgT(316, 140, '열·압력·초음파', 'dg-volt', 'start')}${dgT(130, 246, '칩 패드', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'second') return dgS3('와이어 본딩: ' + s.label, `${base}${cap(284, 184)}<path class="dg-line" d="M130 176 Q150 80 284 112 V184" stroke-width="1.6" fill="none"/><ellipse cx="130" cy="178" rx="14" ry="5" fill="#f59e0b"/>
            <ellipse cx="284" cy="190" rx="14" ry="4" fill="#f59e0b"/>${dgT(180, 82, '루프', 'dg-sub')}${dgT(130, 246, '칩 패드', 'dg-sub')}${dgT(284, 246, '리드', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          const row = (y, name, lo, hi) => dgT(50, y, name, 'dg-t', 'start') + dgR(130, 190, y - 12, 16, 'dg-off', 'style="fill-opacity:.25"') + dgR(190, 250, y - 12, 16, 'dg-on', 'style="fill-opacity:.3"') + dgR(250, 310, y - 12, 16, 'dg-off', 'style="fill-opacity:.25"');
          return dgS3('와이어 본딩: ' + s.label, `${row(90, '힘')}${row(130, '초음파')}${row(170, '온도')}${row(210, '시간')}
            ${dgT(160, 70, '덜 붙음', 'dg-off')}${dgT(220, 70, '적정', 'dg-on')}${dgT(280, 70, '패드 손상', 'dg-off')}${dgT(210, 270, s.label, 'dg-volt')}`);
        }
      },
      'molding': {
        title: '몰딩 공정 (EMC)',
        states: [
          { id: 'place', label: '① 칩 장착',
            desc: '와이어 본딩까지 끝난 칩을 몰드(금형) 안에 넣고 닫는다. 한쪽에는 가루를 뭉친 에폭시 몰딩 컴파운드(EMC) 알약이 들어 있다.' },
          { id: 'fill', label: '② 주입',
            desc: '알약을 가열해 녹이고 플런저로 눌러 러너와 게이트를 따라 캐비티로 밀어 넣는다. 고온으로 점도가 낮아져야 칩과 와이어 사이를 잘 파고들지만, 압력이 너무 세면 와이어가 휜다.' },
          { id: 'cure', label: '③ 경화',
            desc: '몰드 온도(180 °C 안팎)에서 에폭시가 가교 반응으로 굳는다. 필요하면 꺼낸 뒤 오븐에서 한 번 더 구워(포스트 큐어) 완전히 굳힌다.' },
          { id: 'defect', label: '④ 불량 유형',
            desc: '공기가 갇히면 공극(보이드), 수지 흐름에 밀리면 와이어가 휘어 닿는 와이어 스윕, 수지가 덜 차면 미충진이 생긴다. 모두 온도·압력·점도·주입 속도를 맞춰 줄인다.' },
        ],
        svg(s) {
          const pkg = `${dgR(60, 300, 200, 14, 'dg-ox')}${dgR(130, 230, 166, 34, 'dg-si')}`;
          const wires = (sw) => `<path class="dg-line" d="M140 166 Q${sw ? 125 : 105} ${sw ? 128 : 130} 80 200 M220 166 Q${sw ? 262 : 255} ${sw ? 128 : 130} 280 200" fill="none" stroke-width="1.5"/>`;
          const cav = `<path class="dg-line" d="M50 214 V120 H310 V214" fill="none" stroke-dasharray="6 4"/>`;
          if (s.id === 'place') return dgS3('몰딩: ' + s.label, `${cav}${pkg}${wires(false)}${dgR(8, 42, 150, 40, 'dg-ox', 'style="fill-opacity:.5"')}${dgT(25, 144, 'EMC', 'dg-sub')}${dgT(180, 104, '몰드 캐비티(빈 공간)', 'dg-sub')}${dgT(170, 244, '칩 + 와이어를 금형 안에 넣음', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'fill') return dgS3('몰딩: ' + s.label, `${cav}${pkg}${wires(false)}${dgR(52, 190, 122, 78, 'dg-ox', 'style="fill-opacity:.35"').replace('y="122"', 'y="122"')}${dgArrow(12, 168, 50, 168)}
            ${dgT(30, 150, '플런저', 'dg-sub')}${dgT(250, 150, '공기 배출', 'dg-sub')}${dgT(120, 104, '녹은 EMC가 밀고 들어감', 'dg-volt')}${dgT(170, 244, '점도 ↓(고온) · 압력으로 채움', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'cure') return dgS3('몰딩: ' + s.label, `${dgR(50, 310, 120, 94, 'dg-ox', 'style="fill-opacity:.4"')}${pkg}${wires(false)}
            ${[110, 180, 250].map(x => `<path class="dg-heat" d="M${x} 112 q-5 -8 0 -16 t0 -16"/>`).join('')}${dgT(170, 244, '가열로 가교 반응 → 단단히 굳음', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          return dgS3('몰딩: ' + s.label, `${dgR(50, 310, 120, 94, 'dg-ox', 'style="fill-opacity:.4"')}${dgR(50, 90, 120, 94, 'dg-void')}${pkg}${wires(true)}
            <circle cx="226" cy="140" r="7" fill="var(--bg,#fff)" stroke="#ef4444" stroke-width="2"/><circle cx="254" cy="158" r="5" fill="var(--bg,#fff)" stroke="#ef4444" stroke-width="2"/>
            ${dgT(60, 108, '미충진', 'dg-sub')}${dgT(165, 108, '와이어 스윕', 'dg-sub')}${dgT(268, 108, '보이드', 'dg-sub')}${dgT(170, 244, '온도·압력·점도·속도 관리가 핵심', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
        }
      },
      'thermal-path': {
        title: '패키지 열 방출 경로',
        states: [
          { id: 'path', label: '① 열이 지나가는 길',
            desc: '열은 칩에서 열 계면 소재(TIM), 덮개(리드), 또 한 겹의 TIM, 방열판을 거쳐 공기로 빠져나간다. 칩 아래의 범프와 기판을 통해 아래로 빠지는 길도 있다.' },
          { id: 'series', label: '② 열 저항은 더해진다',
            desc: '각 구간은 열이 지나가기 어려운 정도(열 저항)를 가지고 있고, 직렬로 이어지면 모두 더해진다. 열 저항은 온도 차를 전력으로 나눈 값(Rth = ΔT / P)이라서, 저항이 클수록 같은 전력에서 칩이 더 뜨거워진다.' },
          { id: 'improve', label: '③ 개선: 틈 없애기',
            desc: '열이 가장 어려워하는 곳은 서로 맞닿은 면의 미세한 틈(공기)이다. 열전도율이 높은 TIM으로 틈을 메우고, 방열판 면적과 열 비아를 늘리면 저항이 줄어든다.' },
        ],
        svg(s) {
          if (s.id === 'path') return dgS3('열 방출: ' + s.label, `${[70, 100, 130, 160, 190, 220].map(x => dgR(x, x + 12, 40, 36, 'dg-met')).join('')}${dgR(60, 240, 76, 8, 'dg-met')}
            ${dgR(60, 240, 90, 10, 'dg-fsub')}${dgR(60, 240, 108, 6, 'dg-melt')}${dgR(90, 210, 118, 28, 'dg-si')}${dgR(60, 240, 150, 6, 'dg-fsub')}${dgR(40, 260, 156, 20, 'dg-ox')}${[80, 130, 180, 230].map(x => dgBall(x, 190, 6)).join('')}
            ${dgArrow(150, 116, 150, 84, 'dg-line dg-hl')}${dgArrow(150, 140, 150, 186, 'dg-line')}
            ${dgT(270, 62, '방열판', 'dg-sub', 'start')}${dgT(270, 94, '덮개(리드)', 'dg-sub', 'start')}${dgT(270, 116, 'TIM', 'dg-sub', 'start')}${dgT(270, 136, '칩', 'dg-sub', 'start')}${dgT(270, 170, '기판', 'dg-sub', 'start')}
            ${dgT(170, 232, '위쪽이 주된 길, 아래(범프·기판)는 보조', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'series') {
            const seg = [[40, 70, '칩→\n덮개', 'dg-si'], [110, 40, 'TIM', 'dg-melt'], [150, 90, '덮개·방열판', 'dg-met'], [240, 80, '공기 대류', 'dg-fsub']];
            return dgS3('열 방출: ' + s.label, `${seg.map(g => dgR(g[0], g[0] + g[1], 120, 40, g[3]) + dgT(g[0] + g[1] / 2, 144, g[2].split('\n')[0], 'dg-sub')).join('')}
              ${dgT(30, 112, 'Tj', 'dg-volt', 'end')}${dgT(330, 112, 'T공기', 'dg-volt', 'start')}${dgArrow(40, 100, 330, 100, 'dg-line dg-hl')}
              ${dgT(180, 200, 'Rth = ΔT / P', 'dg-t')}${dgT(180, 222, '직렬 구간의 저항이 모두 더해짐', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
          }
          const stack = (x, good) => `${dgR(x, x + 120, 90, 24, 'dg-fsub')}${dgR(x, x + 120, 114, 12, 'dg-melt')}${dgR(x, x + 120, 126, 28, 'dg-si')}
            ${good ? '' : [x + 20, x + 52, x + 90].map(c => `<ellipse cx="${c}" cy="120" rx="7" ry="4" fill="var(--bg,#fff)" stroke="#ef4444" stroke-width="1.5"/>`).join('')}
            ${dgArrow(x + 60, 150, x + 60, 74, good ? 'dg-line dg-hl' : 'dg-line')}`;
          return dgS3('열 방출: ' + s.label, `${stack(50, false)}${stack(210, true)}${dgT(110, 180, '틈(공기)이 막음', 'dg-off')}${dgT(270, 180, '틈 없이 밀착', 'dg-on')}${dgT(110, 70, '열 흐름 ↓', 'dg-sub')}${dgT(270, 70, '열 흐름 ↑', 'dg-volt')}
            ${dgT(170, 214, '열전도율 높은 TIM · 큰 방열판 · 열 비아', 'dg-sub')}${dgT(210, 270, s.label, 'dg-volt')}`);
        }
      },
      'backgrind-dicing': {
        title: '백그라인딩과 다이싱',
        states: [
          { id: 'tape', label: '① 보호 테이프',
            desc: '회로가 있는 앞면에 보호 테이프를 붙이고 척에 올린다. 뒷면이 위로 오게 놓아 갈아 낼 준비를 한다. 테이프는 연마 중 회로를 보호하고 웨이퍼를 받쳐 준다.' },
          { id: 'grind', label: '② 백그라인딩',
            desc: '회전하는 연마 휠로 뒷면을 갈아 두께를 780 μm 안팎에서 수십~100 μm 대로 줄인다. 얇아야 패키지에 넣기 쉽고 열도 잘 빠지지만, 얇을수록 깨지거나 휘기 쉬워서 두께와 평탄도를 정밀하게 관리한다.' },
          { id: 'dice', label: '③ 블레이드 다이싱',
            desc: '얇아진 웨이퍼를 다이싱 테이프에 붙여 틀에 고정하고, 칩 사이 길(스크라이브 라인)을 회전하는 다이아몬드 블레이드로 자른다. 자른 틈(커프)만큼 재료가 사라지고, 가장자리가 깨지는 치핑이 생길 수 있다.' },
          { id: 'stealth', label: '④ 레이저 스텔스 다이싱',
            desc: '레이저를 웨이퍼 안쪽 한 층에 모아 변질층을 만들고, 테이프를 늘려 그 선을 따라 쪼갠다. 물과 가루가 거의 없고 폭이 좁아서 얇은 웨이퍼에 알맞다.' },
        ],
        svg(s) {
          if (s.id === 'tape') return dgS3('백그라인딩·다이싱: ' + s.label, `${dgR(60, 300, 110, 60, 'dg-si')}${dgR(60, 300, 170, 6, 'dg-hk')}${dgR(60, 300, 176, 12, 'dg-fsub')}${dgR(40, 320, 188, 14, 'dg-met')}
            ${dgT(316, 134, '웨이퍼 뒷면(위)', 'dg-sub', 'start')}${dgT(316, 168, '회로 면 ↓', 'dg-sub', 'start')}${dgT(316, 186, '보호 테이프', 'dg-sub', 'start')}${dgT(316, 204, '척(고정판)', 'dg-sub', 'start')}${dgT(170, 244, '회로 면을 테이프로 보호하고 뒤집어 올림', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          if (s.id === 'grind') return dgS3('백그라인딩·다이싱: ' + s.label, `<path class="dg-line" stroke-dasharray="5 4" d="M60 110 H300"/>${dgR(60, 300, 142, 28, 'dg-si')}${dgR(60, 300, 170, 6, 'dg-hk')}${dgR(60, 300, 176, 12, 'dg-fsub')}${dgR(40, 320, 188, 14, 'dg-met')}
            ${dgR(120, 240, 104, 36, 'dg-hk')}<path class="dg-line" d="M130 140 H230" stroke-width="3"/><path class="dg-flow" d="M250 88 q22 0 22 -22"/>${dgT(316, 108, '연마 휠 ⟳', 'dg-sub', 'start')}${dgT(316, 124, '원래 두께', 'dg-sub', 'start')}${dgT(316, 160, '얇아진 웨이퍼', 'dg-sub', 'start')}
            ${dgT(170, 232, '약 780 μm → 수십~100 μm 대', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          const dies = [[60, 125], [135, 170], [190, 235], [245, 300]];
          if (s.id === 'dice') return dgS3('백그라인딩·다이싱: ' + s.label, `${dies.map(d => dgR(d[0], d[1], 160, 24, 'dg-si')).join('')}${dgR(40, 320, 184, 8, 'dg-fsub')}${dgR(20, 40, 176, 30, 'dg-met')}${dgR(320, 340, 176, 30, 'dg-met')}
            ${dgR(174, 186, 90, 94, 'dg-hk')}<path class="dg-flow" d="M200 80 q22 0 22 22"/>${dgT(316, 110, '블레이드(회전)', 'dg-sub', 'start')}${dgT(316, 160, '커프(자른 폭)', 'dg-sub', 'start')}${dgT(180, 224, '다이싱 테이프 + 프레임', 'dg-sub')}${dgT(68, 156, '치핑', 'dg-off')}
            ${dgT(170, 248, '칩 사이 길을 따라 절단', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
          return dgS3('백그라인딩·다이싱: ' + s.label, `${dgR(60, 300, 150, 26, 'dg-si')}${dgR(40, 320, 176, 8, 'dg-fsub')}
            <path class="dg-line" d="M150 50 L180 164 M210 50 L180 164" stroke="#f59e0b" stroke-width="2.4"/><circle cx="180" cy="164" r="5" fill="#f59e0b"/>
            <path class="dg-line" stroke-dasharray="3 3" d="M60 164 H300"/>${dgArrow(24, 190, 60, 190)}${dgArrow(336, 190, 300, 190)}${dgT(316, 130, '레이저', 'dg-sub', 'start')}${dgT(316, 168, '내부 변질층', 'dg-sub', 'start')}
            ${dgT(180, 220, '테이프를 늘리면 선을 따라 분리', 'dg-volt')}${dgT(210, 270, s.label, 'dg-volt')}`);
        }
      }
    });
    // ===== 주제별 전용 그림 (4차: 그림이 없던 주제) =====
    const dgBox = (x, y, w, h, t, c = 'dg-fsub') => dgR(x, x + w, y, h, c) + dgT(x + w / 2, y + h / 2 + 4, t, 'dg-sub');
    const dgChain = (items, y, w = 80, gap = 22, x0 = 20, c = 'dg-fsub') => items.map((t, i) => dgBox(x0 + i * (w + gap), y, w, 34, t, c)
      + (i < items.length - 1 ? dgArrow(x0 + i * (w + gap) + w + 2, y + 17, x0 + (i + 1) * (w + gap) - 2, y + 17) : '')).join('');
    const g4rnd = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    Object.assign(DIAGRAMS, {
      'sti-locos': {
        title: '소자 격리: LOCOS와 STI',
        states: [
          { id: 'locos', label: '① LOCOS',
            desc: '소자 영역(활성 영역)을 질화막으로 덮고, 노출된 자리를 열산화해 두꺼운 산화막(필드 산화막)을 키운다. 산화막이 실리콘을 먹으며 자라 표면 아래로 파고들어 반쯤 묻힌 모양이 된다.' },
          { id: 'beak', label: '② 새 부리 문제',
            desc: '산소가 질화막 가장자리 아래로 옆으로도 스며들어 산화막이 활성 영역 쪽으로 파고든다. 이 새 부리(bird’s beak) 때문에 활성 영역이 줄고 간격을 좁히기 어려워 미세화에 불리하다.' },
          { id: 'sti', label: '③ STI',
            desc: '실리콘에 좁은 홈(트렌치)을 파고 산화막을 채운 뒤 CMP로 평평하게 간다. 옆으로 퍼지지 않아 격리 폭이 좁고 표면이 평탄해서 미세 공정의 표준이다.' },
        ],
        svg(s) {
          if (s.id === 'locos') return dgS3('소자 격리: ' + s.label, `${dgR(40, 320, 170, 60, 'dg-si')}${dgR(60, 135, 154, 16, 'dg-hk')}${dgR(225, 300, 154, 16, 'dg-hk')}
            <path class="dg-ox" d="M130 170 Q150 146 180 146 Q210 146 230 170 Q210 204 180 204 Q150 204 130 170 Z"/>
            ${dgT(97, 140, '질화막(마스크)', 'dg-sub')}${dgT(262, 140, '활성 영역', 'dg-sub')}${dgT(180, 232, '필드 산화막(열산화로 성장)', 'dg-volt')}${dgT(316, 190, '실리콘', 'dg-sub', 'start')}`);
          if (s.id === 'beak') return dgS3('소자 격리: ' + s.label, `${dgR(40, 320, 150, 80, 'dg-si')}${dgR(40, 200, 118, 32, 'dg-hk')}
            <path class="dg-ox" d="M130 150 L205 146 Q250 104 330 108 L330 210 Q250 214 200 180 Q160 160 130 150 Z"/>
            ${dgArrow(110, 100, 150, 140)}${dgT(106, 92, '새 부리', 'dg-off')}${dgT(120, 106, '', 'dg-sub')}${dgT(316, 100, '필드 산화막', 'dg-sub', 'start')}${dgT(100, 214, '활성 영역이 줄어듦', 'dg-sub')}
            ${dgT(210, 248, '산화막이 마스크 아래로 파고듦', 'dg-volt')}`);
          return dgS3('소자 격리: ' + s.label, `${dgR(40, 320, 150, 90, 'dg-si')}${dgR(40, 150, 134, 16, 'dg-hk')}${dgR(210, 320, 134, 16, 'dg-hk')}${dgR(150, 210, 134, 78, 'dg-ox')}
            ${dgT(95, 124, '질화막', 'dg-sub')}${dgT(265, 124, '질화막', 'dg-sub')}${dgT(180, 124, '', 'dg-sub')}${dgT(180, 180, '트렌치', 'dg-sub')}${dgT(180, 196, '산화막', 'dg-sub')}${dgT(180, 252, '홈을 파고 산화막을 채워 CMP로 평탄화', 'dg-volt')}`);
        }
      },
      'silicide': {
        title: '금속 실리사이드와 콘택',
        states: [
          { id: 'dep', label: '① 금속 증착',
            desc: '트랜지스터를 다 만든 뒤 웨이퍼 전체에 니켈·코발트·티타늄 같은 금속을 얇게 입힌다.' },
          { id: 'react', label: '② 열처리로 반응',
            desc: '가열하면 금속이 실리콘과 닿은 곳(소스·드레인, 게이트 위)에서만 반응해 실리사이드가 된다. 산화막·스페이서 위의 금속은 반응하지 않는다.' },
          { id: 'strip', label: '③ 남은 금속 제거',
            desc: '반응하지 않은 금속만 약액으로 씻어 낸다. 마스크 없이 실리콘이 있는 자리에만 실리사이드가 남아 스스로 정렬된다(살리사이드).' },
          { id: 'contact', label: '④ 콘택 연결',
            desc: '절연막을 덮고 구멍을 뚫어 금속 플러그를 넣는다. 플러그가 실리콘 대신 실리사이드에 닿아 접촉 저항이 크게 낮아진다.' },
        ],
        svg(s) {
          const base = `${dgR(40, 320, 196, 40, 'dg-si')}${dgR(60, 158, 196, 14, 'dg-n')}${dgR(242, 320, 196, 14, 'dg-n')}${dgR(170, 230, 192, 4, 'dg-ox')}${dgR(170, 230, 160, 32, 'dg-fsub')}${dgR(158, 170, 164, 32, 'dg-ox')}${dgR(230, 242, 164, 32, 'dg-ox')}${dgT(316, 210, '소스·드레인', 'dg-sub', 'start')}${dgT(200, 150, '게이트', 'dg-sub')}`;
          const metal = dgR(60, 158, 190, 6, 'dg-met') + dgR(242, 320, 190, 6, 'dg-met') + dgR(170, 230, 154, 6, 'dg-met') + dgR(158, 170, 158, 6, 'dg-met') + dgR(230, 242, 158, 6, 'dg-met');
          const sil = dgR(60, 158, 196, 8, 'dg-cu') + dgR(242, 320, 196, 8, 'dg-cu') + dgR(170, 230, 160, 8, 'dg-cu');
          if (s.id === 'dep') return dgS3('실리사이드: ' + s.label, `${base}${metal}${dgT(105, 180, '금속 막', 'dg-sub')}${dgT(210, 258, '니켈·코발트 등을 전면에 증착', 'dg-volt')}`);
          if (s.id === 'react') return dgS3('실리사이드: ' + s.label, `${base}${dgR(158, 170, 158, 6, 'dg-met')}${dgR(230, 242, 158, 6, 'dg-met')}${sil}${[100, 280].map(x => `<path class="dg-heat" d="M${x} 262 q-5 -8 0 -16 t0 -16"/>`).join('')}${dgT(105, 190, '실리사이드', 'dg-sub')}${dgT(210, 258, '실리콘과 닿은 곳에서만 반응', 'dg-volt')}`);
          if (s.id === 'strip') return dgS3('실리사이드: ' + s.label, `${base}${sil}${dgT(105, 190, '실리사이드', 'dg-sub')}${dgT(210, 258, '남은 금속은 제거 → 자기 정렬', 'dg-volt')}`);
          return dgS3('실리사이드: ' + s.label, `${dgR(40, 320, 112, 84, 'dg-ox', 'style="fill-opacity:.25"')}${base}${sil}${dgR(88, 114, 112, 84, 'dg-met')}${dgR(262, 288, 112, 84, 'dg-met')}${dgT(101, 104, '콘택 플러그', 'dg-sub')}${dgT(210, 258, '플러그 ↔ 실리사이드: 접촉 저항 ↓', 'dg-on')}`);
        }
      },
      'rca-clean': {
        title: 'RCA 세정',
        states: [
          { id: 'sc1', label: '① SC-1',
            desc: '암모니아수·과산화수소·물을 섞은 용액이다. 표면을 살짝 산화시키고 녹이는 일을 되풀이하면서 유기물과 입자를 떼어 낸다.' },
          { id: 'sc2', label: '② SC-2',
            desc: '염산·과산화수소·물을 섞은 용액이다. 금속 이온(철·구리 등)을 녹여 씻어 낸다.' },
          { id: 'hf', label: '③ HF 처리',
            desc: '묽은 불산으로 표면의 자연 산화막을 벗겨 낸다. 산화막 속에 갇혀 있던 오염물도 함께 떨어져 나가 깨끗한 실리콘 면이 드러난다.' },
          { id: 'order', label: '④ 순서',
            desc: '대표적으로 SC-1 → HF → SC-2 순서로 진행하고, 각 단계 사이에는 순수(DI water)로 헹군다. 마지막에 건조한다.' },
        ],
        svg(s) {
          if (s.id === 'order') return dgS3('RCA 세정: ' + s.label, `${dgChain(['SC-1', 'HF', 'SC-2', '린스·건조'], 100)}${dgT(210, 170, '각 단계 사이에는 순수(DI water)로 헹굼', 'dg-sub')}${dgT(210, 192, '유기물·입자 → 자연 산화막 → 금속 이온', 'dg-volt')}`);
          const wafer = (x) => dgR(x, x + 130, 170, 40, 'dg-si');
          const part = (x) => [18, 52, 84, 112].map((d, i) => `<circle cx="${x + d}" cy="${i % 2 ? 163 : 161}" r="${i % 2 ? 5 : 7}" fill="#9ca3af"/>`).join('');
          const ion = (x) => [14, 40, 66, 92, 116].map(d => dgT(x + d, 164, '+', 'dg-volt')).join('');
          const ox = (x) => dgR(x, x + 130, 162, 8, 'dg-ox');
          const spec = { sc1: [part, (x) => '', 'NH₄OH + H₂O₂ + H₂O', '입자·유기물 제거'], sc2: [ion, (x) => '', 'HCl + H₂O₂ + H₂O', '금속 이온 제거'], hf: [ox, (x) => '', 'HF + H₂O', '자연 산화막 제거'] }[s.id];
          return dgS3('RCA 세정: ' + s.label, `${wafer(40)}${spec[0](40)}${wafer(250)}${spec[1](250)}${dgArrow(180, 150, 240, 150)}${dgT(105, 146, '세정 전', 'dg-sub')}${dgT(315, 146, '세정 후', 'dg-sub')}${dgT(210, 232, spec[2], 'dg-sub')}${dgT(210, 252, spec[3], 'dg-volt')}`);
        }
      },
      'deal-grove': {
        title: 'Deal-Grove 모델',
        states: [
          { id: 'steps', label: '① 세 단계',
            desc: '산화막이 자라려면 ① 산화제(O₂ 또는 H₂O)가 기체에서 산화막 표면으로 오고, ② 산화막 속을 확산해 실리콘 쪽으로 이동하고, ③ 실리콘 계면에서 반응해야 한다. 가장 느린 단계가 전체 속도를 정한다.' },
          { id: 'lin', label: '② 얇을 때: 선형',
            desc: '산화막이 얇으면 산화제가 금방 계면에 닿아서 계면 반응 속도가 전체를 정한다. 두께가 시간에 비례해 자란다.' },
          { id: 'par', label: '③ 두꺼울 때: 포물선',
            desc: '산화막이 두꺼워지면 산화제가 계면까지 가는 데 오래 걸려 확산이 전체 속도를 정한다. 두께가 시간의 제곱근에 비례해 점점 느리게 자란다.' },
        ],
        svg(s) {
          if (s.id === 'steps') return dgS3('Deal-Grove: ' + s.label, `${dgT(180, 76, '산화제 (O₂ / H₂O)', 'dg-sub')}${dgR(60, 300, 124, 40, 'dg-ox')}${dgR(60, 300, 164, 50, 'dg-si')}
            ${dgArrow(110, 84, 110, 120)}${dgArrow(180, 130, 180, 160)}<circle cx="250" cy="164" r="7" fill="#f59e0b"/>${dgT(120, 106, '', 'dg-sub')}
            ${dgT(316, 100, '① 표면으로 공급', 'dg-sub', 'start')}${dgT(316, 146, '② 산화막 속 확산', 'dg-sub', 'start')}${dgT(316, 178, '③ 계면에서 반응', 'dg-sub', 'start')}${dgT(210, 250, '가장 느린 단계가 속도를 결정', 'dg-volt')}`);
          const pts = [], seg = [];
          for (let i = 0; i <= 40; i++) { const t = i / 40, y = (Math.sqrt(1 + 30 * t) - 1) / (Math.sqrt(31) - 1); pts.push([70 + 280 * t, 220 - 130 * y, t]); }
          const path = (a, b) => 'M' + pts.filter(p => p[2] >= a && p[2] <= b).map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
          const lin = s.id === 'lin';
          return dgS3('Deal-Grove: ' + s.label, `<path class="dg-line" d="M70 80 V220 H350"/>${dgT(70, 72, '두께', 'dg-sub')}${dgT(350, 238, '시간', 'dg-sub')}
            <path class="dg-line" d="${path(0, 1)}" fill="none" stroke-width="2"/>
            <path d="${path(lin ? 0 : 0.5, lin ? 0.12 : 1)}" fill="none" stroke="#f59e0b" stroke-width="4.5"/>
            ${lin ? `<path class="dg-line" stroke-dasharray="5 4" d="M70 220 L170 100"/>${dgT(200, 120, '두께 ∝ 시간', 'dg-volt', 'start')}${dgT(210, 270, '반응 속도가 속도를 정함 (얇은 막)', 'dg-sub')}` : `${dgT(250, 130, '두께 ∝ √시간', 'dg-volt', 'start')}${dgT(210, 270, '확산 속도가 속도를 정함 (두꺼운 막)', 'dg-sub')}`}`);
        }
      },
      'oxide-dry': {
        title: '건식 산화',
        states: [
          { id: 'rxn', label: '① 산소와 반응',
            desc: '높은 온도에서 순수한 산소(O₂)를 흘려 실리콘을 산화시킨다(Si + O₂ → SiO₂). 산소가 이미 자란 산화막 속을 확산해 실리콘 계면에서 반응한다.' },
          { id: 'dense', label: '② 치밀한 막',
            desc: '느리게 자라는 대신 막이 치밀하고 절연 특성과 계면 품질이 좋다. 그래서 결함이 적어야 하는 얇은 막에 알맞다.' },
          { id: 'gate', label: '③ 쓰임',
            desc: '게이트 산화막처럼 얇고 품질이 중요한 막을 만들 때 쓴다. 두꺼운 막을 키우기에는 시간이 너무 오래 걸린다.' },
        ],
        svg(s) {
          if (s.id === 'rxn') return dgS3('건식 산화: ' + s.label, `${[100, 180, 260].map(x => dgT(x, 96, 'O₂', 'dg-volt') + dgArrow(x, 104, x, 134)).join('')}${dgR(60, 300, 140, 28, 'dg-ox')}${dgR(60, 300, 168, 50, 'dg-si')}${dgT(316, 158, 'SiO₂', 'dg-sub', 'start')}${dgT(316, 196, 'Si', 'dg-sub', 'start')}${dgT(210, 256, 'Si + O₂ → SiO₂', 'dg-volt')}`);
          if (s.id === 'dense') {
            const dots = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 14; c++) dots.push(`<circle cx="${84 + c * 15}" cy="${150 + r * 11}" r="3.2" fill="#6366f1" fill-opacity=".8"/>`);
            return dgS3('건식 산화: ' + s.label, `${dgR(60, 300, 140, 38, 'dg-ox')}${dgR(60, 300, 178, 40, 'dg-si')}${dots.join('')}${dgT(316, 160, '촘촘한 막', 'dg-sub', 'start')}${dgT(210, 110, '성장은 느림 · 막은 치밀', 'dg-volt')}${dgT(210, 256, '절연 특성·계면 품질 우수', 'dg-on')}`);
          }
          return dgS3('건식 산화: ' + s.label, `${dgR(60, 300, 190, 40, 'dg-si')}${dgR(120, 240, 186, 4, 'dg-ox')}${dgR(120, 240, 154, 32, 'dg-fsub')}${dgT(180, 144, '게이트', 'dg-sub')}${dgT(316, 188, '얇은 게이트 산화막', 'dg-sub', 'start')}${dgT(210, 256, '얇고 품질이 중요한 막에 사용', 'dg-volt')}`);
        }
      },
      'oxide-wet': {
        title: '습식 산화',
        states: [
          { id: 'rxn', label: '① 수증기와 반응',
            desc: '산소 대신 수증기(H₂O)를 써서 실리콘을 산화시킨다(Si + 2H₂O → SiO₂ + 2H₂). 수증기는 산화막 속에서 산소보다 훨씬 빨리 확산한다.' },
          { id: 'rate', label: '② 성장 속도',
            desc: '같은 온도와 시간에서 건식 산화보다 몇 배 빠르게 두꺼운 막이 자란다.' },
          { id: 'use', label: '③ 쓰임과 한계',
            desc: '두꺼운 필드 산화막이나 마스크용 산화막처럼 두께가 필요한 곳에 쓴다. 막 밀도는 건식보다 낮은 편이라 필요하면 열처리(어닐링)로 보완한다.' },
        ],
        svg(s) {
          if (s.id === 'rxn') return dgS3('습식 산화: ' + s.label, `${[100, 180, 260].map(x => dgT(x, 96, 'H₂O', 'dg-volt') + dgArrow(x, 104, x, 124)).join('')}${dgR(60, 300, 130, 44, 'dg-ox')}${dgR(60, 300, 174, 44, 'dg-si')}${dgT(316, 156, 'SiO₂', 'dg-sub', 'start')}${dgT(316, 198, 'Si', 'dg-sub', 'start')}${dgT(210, 256, 'Si + 2H₂O → SiO₂ + 2H₂', 'dg-volt')}`);
          if (s.id === 'rate') return dgS3('습식 산화: ' + s.label, `${dgT(70, 124, '건식', 'dg-t', 'end')}${dgR(80, 150, 106, 28, 'dg-ox')}${dgT(70, 184, '습식', 'dg-t', 'end')}${dgR(80, 280, 168, 28, 'dg-ox')}${dgT(210, 120, '', 'dg-sub')}${dgT(316, 122, '얇게 성장', 'dg-sub', 'start')}${dgT(290, 186, '두껍게 성장', 'dg-sub', 'start')}${dgT(210, 256, '같은 온도·시간에서 습식이 몇 배 빠름', 'dg-volt')}`);
          return dgS3('습식 산화: ' + s.label, `${dgR(60, 300, 170, 40, 'dg-si')}${dgR(60, 300, 120, 50, 'dg-ox')}${dgT(316, 148, '두꺼운 산화막', 'dg-sub', 'start')}${dgT(210, 100, '필드 산화막 · 마스크용', 'dg-volt')}${dgT(210, 256, '막 밀도는 낮은 편 → 필요하면 어닐링', 'dg-sub')}`);
        }
      },
      'electromigration': {
        title: '전자 이동 (Electromigration)',
        states: [
          { id: 'wind', label: '① 전자 바람',
            desc: '배선에 센 전류가 흐르면 움직이는 전자가 금속 원자와 부딪히며 원자를 전자 흐름 방향으로 조금씩 밀어낸다. 이것을 전자 바람이라고 부른다.' },
          { id: 'fail', label: '② 단선과 단락',
            desc: '원자가 빠져나간 쪽에는 빈틈(보이드)이 생겨 저항이 커지다가 끊어지고, 원자가 쌓이는 쪽에는 돌기(힐록)가 솟아 이웃 배선과 붙을 수 있다.' },
          { id: 'fix', label: '③ 대책',
            desc: '전류 밀도를 낮추고(배선을 굵게), 배선 윗면과 계면의 원자 이동을 막는 캡 층이나 합금을 쓴다. 온도가 높을수록 수명이 급격히 줄어드는 것도 고려해 설계한다.' },
        ],
        svg(s) {
          const atoms = (x1, x2) => { const o = []; for (let r = 0; r < 3; r++) for (let x = x1; x <= x2; x += 18) o.push(`<circle cx="${x + (r % 2) * 9}" cy="${142 + r * 14}" r="5" fill="#f59e0b" fill-opacity=".85"/>`); return o.join(''); };
          if (s.id === 'wind') return dgS3('전자 이동: ' + s.label, `${dgR(60, 330, 130, 52, 'dg-met', 'style="fill-opacity:.22"')}${atoms(72, 316)}${[90, 170, 250].map(x => `<circle cx="${x}" cy="108" r="5" fill="#60a5fa"/>` + dgArrow(x + 8, 108, x + 40, 108)).join('')}${dgT(316, 106, 'e⁻', 'dg-volt', 'start')}${dgArrow(150, 196, 250, 196)}${dgT(210, 218, '금속 원자도 밀려감', 'dg-sub')}${dgT(210, 256, '전자가 원자를 밀어 이동 (전자 바람)', 'dg-volt')}`);
          if (s.id === 'fail') return dgS3('전자 이동: ' + s.label, `${dgR(60, 330, 130, 52, 'dg-met', 'style="fill-opacity:.22"')}${atoms(140, 316)}${dgR(64, 134, 130, 52, 'dg-void')}<path class="dg-met" d="M300 130 Q312 92 326 130 Z"/>
            ${dgT(100, 120, '보이드', 'dg-off')}${dgT(100, 208, '→ 단선', 'dg-sub')}${dgT(312, 84, '힐록', 'dg-off')}${dgT(312, 208, '→ 단락', 'dg-sub')}${dgArrow(170, 108, 250, 108)}${dgT(210, 100, 'e⁻ 흐름', 'dg-sub')}${dgT(210, 256, '빠져나간 쪽 빈틈, 쌓이는 쪽 돌기', 'dg-volt')}`);
          return dgS3('전자 이동: ' + s.label, `${dgBox(60, 90, 300, 36, '전류 밀도 ↓ (배선을 굵게)', 'dg-hk')}${dgBox(60, 138, 300, 36, '캡 층·배리어로 계면 확산 억제', 'dg-hk')}${dgBox(60, 186, 300, 36, '구리 합금 · 코발트 캡', 'dg-hk')}${dgT(210, 258, '원자가 움직이는 길을 막는다', 'dg-volt')}`);
        }
      },
      'dram-refresh': {
        title: 'DRAM 리프레시',
        states: [
          { id: 'leak', label: '① 전하가 샌다',
            desc: '커패시터에 저장된 전하는 트랜지스터 누설 등으로 조금씩 빠져나간다. 시간이 지나 전압이 센스 앰프가 구별할 수 있는 한계 아래로 내려가면 값을 잃는다.' },
          { id: 'refresh', label: '② 주기적으로 다시 씀',
            desc: '전압이 한계에 닿기 전에 행(row) 단위로 읽어서 같은 값을 다시 써 준다. 이 일을 정해진 주기(tREFI)마다 모든 행에 대해 되풀이한다.' },
          { id: 'cost', label: '③ 비용',
            desc: '리프레시하는 동안은 그 뱅크를 읽고 쓸 수 없고 전력도 쓴다. 용량이 커져 행이 많아질수록 이 부담이 커져서 성능과 전력의 걸림돌이 된다.' },
        ],
        svg(s) {
          const axes = `<path class="dg-line" d="M70 80 V220 H350"/>${dgT(70, 72, '셀 전압', 'dg-sub')}${dgT(350, 238, '시간', 'dg-sub')}<path class="dg-line" stroke-dasharray="5 4" d="M70 170 H350"/>${dgT(350, 188, '센싱 한계', 'dg-off', 'end')}`;
          if (s.id === 'leak') return dgS3('리프레시: ' + s.label, `${axes}<path d="M70 100 Q170 104 250 170 T340 212" fill="none" stroke="#f59e0b" stroke-width="3"/>${dgT(90, 94, 'Vcc', 'dg-sub')}${dgT(210, 262, '시간이 지나면 전압이 한계 아래로', 'dg-volt')}`);
          if (s.id === 'refresh') { let d = 'M70 100'; for (let i = 0; i < 4; i++) { const x0 = 70 + i * 70; d += ` L${x0 + 62} 150 L${x0 + 62} 100`; } return dgS3('리프레시: ' + s.label, `${axes}<path d="${d}" fill="none" stroke="#f59e0b" stroke-width="3"/>${dgT(210, 78, 'tREFI마다 다시 씀', 'dg-volt')}${dgT(210, 262, '한계에 닿기 전에 되살린다', 'dg-on')}`);
          }
          return dgS3('리프레시: ' + s.label, `${dgT(40, 130, '읽기·쓰기', 'dg-sub', 'start')}${[0, 1, 2, 3, 4, 5].map(i => dgR(120 + i * 48, 164 + i * 48, 112, 28, i % 3 === 2 ? 'dg-off' : 'dg-on', 'style="fill-opacity:.35"')).join('')}${dgT(260, 100, '■ 리프레시(접근 불가)', 'dg-off')}${dgT(210, 232, '리프레시 중 지연 · 전력 소모', 'dg-sub')}${dgT(210, 258, '용량이 클수록 행이 늘어 부담 ↑', 'dg-volt')}`);
        }
      },
      'effective-mass': {
        title: '유효 질량',
        states: [
          { id: 'band', label: '① 밴드의 곡률',
            desc: '결정 안에서 전자의 에너지 E와 운동량 k 관계는 밴드 바닥 근처에서 포물선 모양이다. 이 곡선의 휜 정도(곡률)가 전자가 외부 힘에 얼마나 잘 반응하는지를 정하고, 이를 질량처럼 나타낸 값이 유효 질량이다.' },
          { id: 'cmp', label: '② 가벼움과 무거움',
            desc: '곡선이 가파르게 휘면(곡률 큼) 유효 질량이 작아 전자가 같은 힘에 쉽게 가속되고 이동도가 크다. 완만하면 유효 질량이 커서 이동도가 작다.' },
          { id: 'np', label: '③ 전자와 정공',
            desc: '실리콘에서 정공의 유효 질량은 전자보다 대체로 커서 정공 이동도가 낮다. 그래서 같은 전류를 내려면 PMOS를 NMOS보다 넓게 만들어야 한다.' },
        ],
        svg(s) {
          const par = (a, cx = 200, by = 210) => { const p = []; for (let i = -20; i <= 20; i++) { const k = i / 20; p.push(`${(cx + k * 110).toFixed(1)} ${(by - a * k * k).toFixed(1)}`); } return 'M' + p.join(' L'); };
          const ax = `<path class="dg-line" d="M200 60 V220 M80 220 H320"/>${dgT(200, 54, 'E', 'dg-sub')}${dgT(326, 224, 'k', 'dg-sub', 'start')}`;
          if (s.id === 'band') return dgS3('유효 질량: ' + s.label, `${ax}<path d="${par(130)}" fill="none" stroke="#f59e0b" stroke-width="3"/>${dgT(316, 110, '곡률 ↑', 'dg-sub', 'start')}${dgT(316, 126, '→ m* ↓', 'dg-sub', 'start')}${dgT(210, 258, 'E ∝ k² / m*', 'dg-volt')}`);
          if (s.id === 'cmp') return dgS3('유효 질량: ' + s.label, `${ax}<path d="${par(150)}" fill="none" stroke="#60a5fa" stroke-width="3"/><path d="${par(60)}" fill="none" stroke="#f87171" stroke-width="3"/>${dgT(100, 100, '가벼움 (m* 작음)', 'dg-sub')}${dgT(310, 175, '무거움 (m* 큼)', 'dg-sub')}${dgT(210, 258, '가벼울수록 가속이 쉽고 이동도 ↑', 'dg-volt')}`);
          return dgS3('유효 질량: ' + s.label, `${dgT(70, 120, '전자', 'dg-t', 'end')}${dgR(80, 160, 104, 24, 'dg-n')}${dgT(70, 164, '정공', 'dg-t', 'end')}${dgR(80, 230, 148, 24, 'dg-p')}${dgT(250, 120, '', 'dg-sub')}${dgT(316, 120, '더 가벼움', 'dg-sub', 'start')}${dgT(316, 164, '더 무거움', 'dg-sub', 'start')}${dgT(210, 220, '→ 정공 이동도 ↓ → PMOS는 더 넓게', 'dg-volt')}`);
        }
      },
      'repair-redundancy': {
        title: '리페어와 리던던시',
        states: [
          { id: 'spare', label: '① 여분을 미리 만든다',
            desc: '메모리는 셀이 수십억 개라 완벽하게 만들기 어렵다. 그래서 처음부터 여분의 행과 열(리던던시)을 함께 만들어 둔다.' },
          { id: 'test', label: '② 불량 주소를 찾는다',
            desc: '웨이퍼 테스트(EDS)에서 모든 셀을 읽고 써 보아 불량 셀의 주소를 알아낸다.' },
          { id: 'fix', label: '③ 여분으로 바꿔치기',
            desc: '퓨즈(레이저 또는 전기)를 끊어 불량 주소를 여분 행으로 연결한다. 이후 그 주소로 들어오는 접근은 여분 행이 대신 처리한다. 이 작업이 리페어다.' },
        ],
        svg(s) {
          const cell = (r, c, cls) => dgR(60 + c * 30, 60 + c * 30 + 24, 76 + r * 26, 20, cls);
          let g = '';
          for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) g += cell(r, c, 'dg-fsub');
          for (let c = 0; c < 8; c++) g += cell(5, c, 'dg-hk');
          g += dgT(316, 224, '여분 행', 'dg-sub', 'start');
          const bad = `<path class="dg-line" stroke="#ef4444" stroke-width="3" d="M${60 + 3 * 30 + 4} ${76 + 2 * 26 + 3} l16 14 m0 -14 l-16 14"/>`;
          if (s.id === 'spare') return dgS3('리페어: ' + s.label, `${g}${bad}${dgT(210, 60, '메모리 셀 배열', 'dg-sub')}${dgT(210, 258, '불량 셀 하나 + 여분 행', 'dg-volt')}`);
          if (s.id === 'test') return dgS3('리페어: ' + s.label, `${g}${dgR(60, 300, 76 + 2 * 26 - 3, 26, 'dg-heat', 'style="fill-opacity:.18"')}${bad}${dgT(316, 126, '불량 주소', 'dg-off', 'start')}${dgT(210, 60, '모든 셀을 읽고 써 보며 검사', 'dg-sub')}${dgT(210, 258, '불량 셀의 행 주소 확인', 'dg-volt')}`);
          return dgS3('리페어: ' + s.label, `${g.replace(`x="60" y="${76 + 2 * 26}"`, 'x="60" y="999"')}${dgR(60, 300, 76 + 2 * 26, 20, 'dg-off', 'style="fill-opacity:.2"')}${bad}${dgArrow(310, 76 + 2 * 26 + 10, 310, 76 + 5 * 26 + 8, 'dg-line dg-hl')}${dgT(316, 126, '막힌 행', 'dg-sub', 'start')}${dgT(210, 60, '불량 행 → 여분 행으로 연결', 'dg-sub')}${dgT(210, 258, '퓨즈로 주소를 바꿔 치기', 'dg-on')}`);
        }
      },
      'sram-6t': {
        title: 'SRAM 6T 셀',
        states: [
          { id: 'struct', label: '① 구조',
            desc: 'SRAM 셀은 인버터 두 개를 서로 맞물려 놓은 것(트랜지스터 4개)과, 이를 비트라인에 연결하는 접근 트랜지스터 2개로 이루어진 6T 구조다.' },
          { id: 'hold', label: '② 유지',
            desc: '워드라인(WL)이 0이면 접근 트랜지스터가 꺼져 셀이 비트라인과 끊긴다. 맞물린 두 인버터가 서로 값을 붙들어 주므로 전원이 있는 한 값이 유지되고 리프레시가 필요 없다.' },
          { id: 'read', label: '③ 읽기',
            desc: '비트라인을 미리 높게 충전한 뒤 WL을 켠다. 0을 저장한 쪽 비트라인이 살짝 내려가고, 그 차이를 센스 앰프가 읽는다.' },
          { id: 'write', label: '④ 쓰기',
            desc: 'WL을 켠 채 한쪽 비트라인을 0, 반대쪽을 1로 세게 구동해 두 인버터의 상태를 뒤집는다.' },
        ],
        svg(s) {
          const v = { struct: ['Q', 'Q̄', 'WL', '', ''], hold: ['1', '0', 'WL = 0', '', ''], read: ['1', '0', 'WL = 1', 'BL 높게', 'BL̄ 살짝 ↓'], write: ['0→1', '1→0', 'WL = 1', 'BL = 1', 'BL̄ = 0'] }[s.id];
          const on = s.id === 'read' || s.id === 'write';
          const inv = (x, dir) => `<path class="dg-line" fill="none" stroke-width="2" d="${dir > 0 ? `M${x} 112 V168 L${x + 50} 140 Z` : `M${x + 50} 112 V168 L${x} 140 Z`}"/>`;
          return dgS3('SRAM: ' + s.label, `<path class="dg-line" d="M70 70 V250 M350 70 V250"/>${dgT(70, 62, 'BL', 'dg-sub')}${dgT(350, 62, 'BL̄', 'dg-sub')}
            ${inv(150, -1)}${inv(220, 1)}<path class="dg-line" fill="none" d="M142 140 H130 M270 140 H290 M130 140 V84 H210 V128 H220 M290 140 V186 H210 V152 H200"/>
            ${dgR(112, 148, 198, 22, on ? 'dg-on' : 'dg-off', 'style="fill-opacity:.3"')}${dgR(272, 308, 198, 22, on ? 'dg-on' : 'dg-off', 'style="fill-opacity:.3"')}
            <path class="dg-line" d="M130 140 V198 M290 186 V198 M112 210 H70 M308 210 H350"/><path class="dg-line" stroke-dasharray="4 3" d="M60 246 H360 M130 220 V246 M290 220 V246"/>
            ${dgT(130, 128, v[0], 'dg-volt')}${dgT(290, 128, v[1], 'dg-volt')}${dgT(210, 258, v[2], 'dg-sub')}${dgT(130, 214, 'M5', 'dg-sub')}${dgT(290, 214, 'M6', 'dg-sub')}
            ${v[3] ? dgT(70, 100, v[3], 'dg-sub', 'start') : ''}${v[4] ? dgT(350, 100, v[4], 'dg-sub', 'end') : ''}${dgT(210, 74, '인버터 2개', 'dg-sub')}`);
        }
      },
      'burn-in': {
        title: '번인 테스트',
        states: [
          { id: 'tub', label: '① 욕조 곡선',
            desc: '제품의 고장률은 시간에 따라 욕조 모양이다. 처음에는 제조 결함 때문에 일찍 고장 나는 초기 불량이 많고, 그 뒤에는 낮고 일정하다가, 오래 쓰면 마모로 다시 늘어난다.' },
          { id: 'stress', label: '② 초기 구간을 앞당긴다',
            desc: '번인은 고온과 높은 전압 같은 스트레스를 걸어 초기 불량 구간을 짧은 시간에 미리 지나게 한다. 이때 고장 나는 칩을 걸러내면 출하된 제품은 안정 구간에서 시작한다.' },
          { id: 'trade', label: '③ 시간과 비용',
            desc: '번인을 길게 할수록 초기 불량을 더 걸러내지만 시간·장비·전력 비용이 늘고, 정상 칩의 수명도 조금 소모된다. 그래서 적당한 조건을 찾는다.' },
        ],
        svg(s) {
          if (s.id === 'trade') return dgS3('번인: ' + s.label, `${dgT(130, 100, '짧게', 'dg-t')}${dgR(80, 120, 150, 40, 'dg-on', 'style="fill-opacity:.35"')}${dgR(130, 170, 170, 20, 'dg-off', 'style="fill-opacity:.35"')}${dgT(290, 100, '길게', 'dg-t')}${dgR(240, 280, 110, 80, 'dg-on', 'style="fill-opacity:.35"')}${dgR(290, 330, 130, 60, 'dg-off', 'style="fill-opacity:.35"')}
            ${dgT(130, 212, '불량 일부 통과', 'dg-sub')}${dgT(130, 228, '비용 ↓', 'dg-sub')}${dgT(290, 212, '불량 더 걸러냄', 'dg-sub')}${dgT(290, 228, '비용·수명 소모 ↑', 'dg-sub')}${dgT(150, 258, '■ 걸러낸 불량', 'dg-on')}${dgT(270, 258, '■ 비용', 'dg-off')}`);
          return dgS3('번인: ' + s.label, `<path class="dg-line" d="M70 80 V220 H350"/>${dgT(70, 72, '고장률', 'dg-sub')}${dgT(350, 238, '시간', 'dg-sub')}
            ${s.id === 'stress' ? dgR(70, 150, 100, 120, 'dg-heat', 'style="fill-opacity:.2"') : ''}
            <path d="M70 100 Q108 205 150 205 L260 205 Q305 205 345 100" fill="none" stroke="#f59e0b" stroke-width="3"/><path class="dg-line" stroke-dasharray="4 3" d="M150 90 V220 M260 90 V220"/>
            ${dgT(110, 88, '초기 불량', 'dg-sub')}${dgT(205, 88, '정상 사용', 'dg-sub')}${dgT(305, 88, '마모', 'dg-sub')}
            ${s.id === 'stress' ? dgT(210, 262, '고온·고전압으로 초기 구간을 미리 통과', 'dg-volt') : dgT(210, 262, '시간에 따른 고장률', 'dg-volt')}`);
        }
      },
      'nand-string': {
        title: 'NAND 플래시',
        states: [
          { id: 'string', label: '① 스트링',
            desc: 'NAND는 셀 여러 개를 직렬로 이어 한 줄(스트링)로 만든다. 양 끝의 선택 트랜지스터(SSL, GSL)가 비트라인과 소스 라인에 연결하고, 셀 사이에는 접점이 없어서 작은 면적에 많이 담을 수 있다.' },
          { id: 'prog', label: '② 프로그램',
            desc: '제어 게이트에 높은 전압을 주면 채널의 전자가 터널 산화막을 뚫고 플로팅 게이트(또는 전하 트랩층)로 들어가 갇힌다. 전자가 쌓이면 문턱 전압이 올라간다.' },
          { id: 'erase', label: '③ 지우기',
            desc: '기판에 높은 전압을 걸어 갇힌 전자를 빼낸다. 지우기는 셀 하나가 아니라 블록 단위로 한꺼번에 한다.' },
          { id: 'read', label: '④ 읽기',
            desc: '전자가 있으면 문턱 전압이 높고 없으면 낮다. 선택한 셀에는 두 상태 사이의 기준 전압을 주고, 같은 스트링의 나머지 셀에는 높은 전압을 주어 켠 뒤 전류가 흐르는지로 0과 1을 구분한다.' },
        ],
        svg(s) {
          if (s.id === 'string') return dgS3('NAND: ' + s.label, `<path class="dg-line" d="M40 160 H380"/>${dgR(54, 82, 140, 40, 'dg-hk')}${[0, 1, 2, 3, 4, 5].map(i => dgR(96 + i * 38, 126 + i * 38, 140, 40, 'dg-fsub') + dgT(111 + i * 38, 134, '', 'dg-sub')).join('')}${dgR(326, 354, 140, 40, 'dg-hk')}
            ${dgT(68, 132, 'SSL', 'dg-sub')}${dgT(340, 132, 'GSL', 'dg-sub')}${dgT(205, 132, '셀 (직렬)', 'dg-sub')}${dgT(40, 200, '비트라인', 'dg-sub', 'start')}${dgT(380, 200, '소스 라인', 'dg-sub', 'end')}${dgT(210, 258, '셀을 직렬로 이어 면적 절약', 'dg-volt')}`);
          if (s.id === 'read') { const hump = (cx) => `M${cx - 55} 200 Q${cx} 90 ${cx + 55} 200`; return dgS3('NAND: ' + s.label, `<path class="dg-line" d="M60 200 H360"/><path d="${hump(140)}" fill="#60a5fa" fill-opacity=".3" stroke="#60a5fa" stroke-width="2"/><path d="${hump(280)}" fill="#f87171" fill-opacity=".3" stroke="#f87171" stroke-width="2"/><path class="dg-line" stroke-dasharray="5 4" d="M210 90 V204"/>
            ${dgT(140, 222, '지운 셀 (1)', 'dg-sub')}${dgT(280, 222, '프로그램 셀 (0)', 'dg-sub')}${dgT(210, 82, '읽기 전압', 'dg-volt')}${dgT(360, 216, 'Vth', 'dg-sub')}${dgT(210, 258, '문턱 전압 분포 사이에서 구분', 'dg-volt')}`); }
          const el = (pos) => [150, 180, 210].map(x => `<circle cx="${x}" cy="${pos ? 115 : 154}" r="4" fill="#60a5fa"/>`).join('');
          return dgS3('NAND: ' + s.label, `${dgR(110, 250, 76, 20, 'dg-met')}${dgR(110, 250, 96, 6, 'dg-ox')}${dgR(110, 250, 102, 22, 'dg-hk')}${dgR(110, 250, 124, 6, 'dg-ox')}${dgR(60, 300, 130, 56, 'dg-si')}
            ${dgT(316, 90, '제어 게이트', 'dg-sub', 'start')}${dgT(316, 118, '플로팅 게이트', 'dg-sub', 'start')}${dgT(316, 140, '터널 산화막', 'dg-sub', 'start')}${dgT(316, 168, '채널', 'dg-sub', 'start')}
            ${s.id === 'prog' ? `${el(true)}${dgArrow(180, 148, 180, 124, 'dg-line dg-hl')}${dgT(180, 66, '제어 게이트 + 고전압', 'dg-volt')}${dgT(210, 232, '전자가 갇힘 → 문턱 전압 ↑ (프로그램)', 'dg-sub')}` : `${el(false)}${dgArrow(180, 160, 180, 204, 'dg-line dg-hl')}${dgT(180, 66, '기판에 고전압', 'dg-volt')}${dgT(210, 232, '전자가 빠짐 → 문턱 전압 ↓ (지우기, 블록 단위)', 'dg-sub')}`}`);
        }
      },
      'rc-delay': {
        title: 'RC 지연',
        states: [
          { id: 'rc', label: '① R과 C',
            desc: '배선에는 저항(R)이 있고, 이웃한 배선 사이에는 전기를 모으는 정전용량(C)이 생긴다. 신호는 이 R이 C를 충전하는 시간만큼 늦어져서 지연이 대략 R × C에 비례한다.' },
          { id: 'scale', label: '② 미세화의 영향',
            desc: '미세화로 트랜지스터 자체는 점점 빨라지지만, 배선은 가늘어져 R이 커지고 서로 가까워져 C도 커진다. 그래서 첨단 공정에서는 배선 지연이 전체 속도를 좌우한다.' },
          { id: 'fix', label: '③ 줄이는 방법',
            desc: 'R을 줄이려고 구리나 코발트 같은 낮은 저항 금속과 얇은 배리어를 쓰고, C를 줄이려고 Low-k 절연막이나 에어갭을 쓴다. 긴 배선에는 중간에 리피터(증폭기)를 넣거나 굵은 상층 배선을 쓴다.' },
        ],
        svg(s) {
          if (s.id === 'rc') return dgS3('RC 지연: ' + s.label, `${dgR(40, 320, 200, 20, 'dg-ox')}${[110, 190, 270].map(x => dgR(x, x + 36, 130, 70, 'dg-cu')).join('')}${dgT(148, 230, '', 'dg-sub')}
            ${dgT(128, 118, 'R', 'dg-volt')}${dgT(165, 164, 'C', 'dg-volt')}${dgT(245, 164, 'C', 'dg-volt')}${dgArrow(128, 132, 128, 200, 'dg-line')}${dgT(316, 168, '배선(R)', 'dg-sub', 'start')}${dgT(210, 256, '지연 ≈ R × C', 'dg-volt')}`);
          if (s.id === 'scale') return dgS3('RC 지연: ' + s.label, `<path class="dg-line" d="M60 80 V220 H350"/>${[0, 1, 2].map(i => dgR(90 + i * 90, 120 + i * 90, 220 - [70, 50, 34][i], [70, 50, 34][i], 'dg-n') + dgR(124 + i * 90, 154 + i * 90, 220 - [20, 46, 82][i], [20, 46, 82][i], 'dg-hl', 'style="fill:#f59e0b;fill-opacity:.7"')).join('')}
            ${dgT(110, 236, '구세대', 'dg-sub')}${dgT(200, 236, '중간', 'dg-sub')}${dgT(290, 236, '최신', 'dg-sub')}${[['#60a5fa', '게이트 지연', 100], ['#f59e0b', '배선 지연', 118]].map(l => `<rect x="300" y="${l[2] - 10}" width="11" height="11" style="fill:${l[0]};fill-opacity:.7"/>` + dgT(316, l[2], l[1], 'dg-sub', 'start')).join('')}${dgT(210, 262, '배선 지연이 점점 커짐 (개념도)', 'dg-volt')}`);
          return dgS3('RC 지연: ' + s.label, `${dgBox(60, 92, 300, 32, 'R ↓  구리·코발트, 얇은 배리어', 'dg-hk')}${dgBox(60, 136, 300, 32, 'C ↓  Low-k 절연막, 에어갭', 'dg-hk')}${dgBox(60, 180, 300, 32, '구조  리피터 삽입, 굵은 상층 배선', 'dg-hk')}${dgT(210, 258, '저항과 정전용량을 함께 줄인다', 'dg-volt')}`);
        }
      },
      'epitaxy': {
        title: '에피택시 성장',
        states: [
          { id: 'grow', label: '① 결정을 이어서 키움',
            desc: '에피택시는 기판 결정 위에 같은 배열로 원자를 쌓아 새 결정층을 키우는 방법이다. 기판의 결정 방향을 그대로 따르므로 결함이 적은 단결정층이 된다.' },
          { id: 'dope', label: '② 농도를 따로 조절',
            desc: '기판과 별개로 에피층의 도핑 농도와 두께를 정할 수 있다. 예를 들어 농도가 짙은 기판 위에 옅은 에피층을 얹으면 소자 특성과 기판 저항을 따로 맞출 수 있다.' },
          { id: 'hetero', label: '③ 다른 재료로 키우기',
            desc: '실리콘 위에 격자 간격이 더 큰 SiGe를 키우면 같은 간격으로 억지로 맞춰지며 눌려 변형(스트레인)이 생긴다. 이 변형이 캐리어 이동도를 높이는 데 쓰인다.' },
        ],
        svg(s) {
          const lat = (y, n, r, fill, dx = 24) => Array.from({ length: n }, (_, i) => `<circle cx="${70 + i * dx}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
          const sub = [0, 1, 2, 3].map(i => lat(190 + i * 18, 11, 6, '#94a3b8')).join('');
          if (s.id === 'grow') return dgS3('에피택시: ' + s.label, `${sub}${[0, 1].map(i => lat(154 - i * 18, 11, 6, '#f59e0b')).join('')}${dgT(316, 160, '에피층', 'dg-sub', 'start')}${dgT(316, 210, '기판', 'dg-sub', 'start')}${[100, 180, 260].map(x => dgArrow(x, 82, x, 112)).join('')}${dgT(210, 74, '원료 가스', 'dg-sub')}${dgT(210, 274, '기판의 배열을 그대로 따라 쌓임', 'dg-volt')}`);
          if (s.id === 'dope') return dgS3('에피택시: ' + s.label, `${dgR(60, 300, 140, 36, 'dg-p', 'style="fill-opacity:.35"')}${dgR(60, 300, 176, 70, 'dg-p')}${dgT(316, 162, '에피층 (옅은 도핑)', 'dg-sub', 'start')}${dgT(316, 214, '기판 (짙은 도핑)', 'dg-sub', 'start')}${dgT(180, 124, '소자는 이 층에 만듦', 'dg-volt')}${dgT(210, 262, '농도·두께를 기판과 별개로 결정', 'dg-sub')}`);
          return dgS3('에피택시: ' + s.label, `${sub}${[0, 1].map(i => lat(154 - i * 16, 11, 8, '#f87171')).join('')}${dgT(316, 140, 'SiGe (격자 큼)', 'dg-sub', 'start')}${dgT(316, 210, 'Si 기판', 'dg-sub', 'start')}${dgArrow(100, 150, 100, 124, 'dg-line dg-hl')}${dgT(210, 274, '눌려서 변형 → 이동도 ↑', 'dg-volt')}`);
        }
      },
      'euv-optics': {
        title: 'EUV 광학계',
        states: [
          { id: 'mirror', label: '① 렌즈 대신 거울',
            desc: 'EUV(13.5 nm)는 유리를 포함한 거의 모든 물질이 흡수해서 렌즈를 쓸 수 없다. 대신 몰리브덴(Mo)과 실리콘(Si)을 수십 겹 번갈아 쌓은 다층막 거울로 빛을 반사한다. 공기도 EUV를 흡수하기 때문에 장비 안은 진공이다.' },
          { id: 'source', label: '② 광원',
            desc: '떨어지는 주석(Sn) 방울에 강한 CO₂ 레이저를 쏴서 뜨거운 플라즈마를 만들고, 여기서 나오는 13.5 nm 빛을 집광 거울로 모은다.' },
          { id: 'path', label: '③ 빛이 가는 길',
            desc: '광원에서 나온 빛은 조명 거울, 반사형 마스크, 투영 거울을 거쳐 웨이퍼에 닿는다. 거울 한 장은 빛의 약 70% 안팎만 반사해서 거울이 많을수록 빛이 크게 줄어들기 때문에 강한 광원이 필요하다.' },
        ],
        svg(s) {
          if (s.id === 'mirror') return dgS3('EUV: ' + s.label, `${Array.from({ length: 14 }, (_, i) => dgR(130, 290, 160 + i * 5, 5, i % 2 ? 'dg-si' : 'dg-met')).join('')}${dgArrow(100, 80, 190, 156)}${dgArrow(190, 156, 280, 80)}${dgT(316, 190, 'Mo/Si 다층막', 'dg-sub', 'start')}${dgT(70, 74, '13.5 nm', 'dg-volt')}${dgT(210, 258, '렌즈는 불가 → 반사 거울, 장비 안은 진공', 'dg-sub')}`);
          if (s.id === 'source') return dgS3('EUV: ' + s.label, `<path class="dg-line" fill="none" stroke-width="2" d="M100 240 Q210 90 320 240"/>${[80, 110, 140].map(y => `<circle cx="210" cy="${y}" r="5" fill="#9ca3af"/>`).join('')}<circle cx="210" cy="176" r="12" fill="#f59e0b"/><path class="dg-line" stroke="#fbbf24" stroke-width="2" d="M184 176 H198 M222 176 H236 M210 150 V162 M210 190 V202 M192 158 l8 8 M228 194 l-8 -8 M228 158 l-8 8 M192 194 l8 -8"/>
            ${dgArrow(50, 176, 190, 176)}${dgT(50, 166, 'CO₂ 레이저', 'dg-sub', 'start')}${dgT(250, 94, '주석 방울', 'dg-sub', 'start')}${dgT(250, 150, '플라즈마', 'dg-sub', 'start')}${dgT(210, 262, '집광 거울이 13.5 nm 빛을 모음', 'dg-volt')}`);
          return dgS3('EUV: ' + s.label, `${dgChain(['광원', '조명계', '마스크', '투영 거울', '웨이퍼'], 110, 70, 16, 4, 'dg-hk')}<path class="dg-line" stroke-dasharray="6 4" fill="none" d="M0 96 H416 V164 H0 Z"/>${dgT(210, 88, '장비 전체가 진공', 'dg-sub')}${dgT(210, 188, '(마스크는 반사형)', 'dg-sub')}${dgT(210, 258, '거울 1장당 약 70% 안팎만 반사', 'dg-volt')}`);
        }
      },
      'yield-map': {
        title: '수율',
        states: [
          { id: 'map', label: '① 칩 단위 합격·불량',
            desc: '웨이퍼에는 같은 칩이 격자로 수백~수천 개 만들어진다. 결함이 칩 안에 하나라도 있으면 그 칩은 불량이고, 수율은 전체 칩 중 합격한 칩의 비율이다.' },
          { id: 'size', label: '② 칩 크기',
            desc: '결함이 같은 수로 흩어져 있어도 칩이 작을수록 결함을 피한 칩이 많다. 같은 웨이퍼에서 큰 칩보다 작은 칩의 수율이 높은 이유다.' },
          { id: 'eq', label: '③ 수율 식',
            desc: '결함이 무작위로 퍼져 있다고 보면 수율은 Y = e^(−D·A)로 근사된다. D는 단위 면적당 결함 수, A는 칩 면적이다. 면적이나 결함 밀도가 커질수록 수율이 급격히 떨어진다.' },
        ],
        svg(s) {
          const wafer = (cx, cy, R, d, seed, nDef) => {
            const rnd = g4rnd(seed), def = [];
            for (let i = 0; i < nDef; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * R; def.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
            let out = `<circle cx="${cx}" cy="${cy}" r="${R}" class="dg-fsub"/>`, tot = 0, ok = 0;
            for (let y = cy - R; y + d <= cy + R; y += d) for (let x = cx - R; x + d <= cx + R; x += d) {
              const cs = [[x, y], [x + d, y], [x, y + d], [x + d, y + d]];
              if (!cs.every(c => Math.hypot(c[0] - cx, c[1] - cy) <= R)) continue;
              const bad = def.some(p => p[0] >= x && p[0] < x + d && p[1] >= y && p[1] < y + d);
              tot++; if (!bad) ok++;
              out += `<rect x="${(x + 1).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="${d - 2}" height="${d - 2}" style="fill:${bad ? '#ef4444' : '#34d399'};fill-opacity:.55"/>`;
            }
            out += def.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" fill="#111827"/>`).join('');
            return { svg: out, tot, ok };
          };
          if (s.id === 'map') { const w = wafer(150, 150, 95, 19, 7, 14); return dgS3('수율: ' + s.label, `${w.svg}${dgT(316, 120, '■ 합격', 'dg-on', 'start')}${dgT(316, 140, '■ 불량', 'dg-off', 'start')}${dgT(316, 180, `${w.ok} / ${w.tot}`, 'dg-sub', 'start')}${dgT(316, 198, '수율 ' + Math.round(100 * w.ok / w.tot) + '%', 'dg-volt', 'start')}`); }
          if (s.id === 'size') { const a = wafer(100, 140, 70, 35, 11, 12), b = wafer(320, 140, 70, 14, 11, 12); return dgS3('수율: ' + s.label, `${a.svg}${b.svg}${dgT(100, 240, '큰 칩: 수율 ' + Math.round(100 * a.ok / a.tot) + '%', 'dg-sub')}${dgT(320, 240, '작은 칩: 수율 ' + Math.round(100 * b.ok / b.tot) + '%', 'dg-sub')}${dgT(210, 266, '결함 수는 같다', 'dg-volt')}`, '-10 40 440 245'); }
          const cv = (D) => { const p = []; for (let i = 0; i <= 40; i++) { const A = i / 40 * 3; p.push(`${(70 + 280 * i / 40).toFixed(1)} ${(220 - 130 * Math.exp(-D * A)).toFixed(1)}`); } return 'M' + p.join(' L'); };
          return dgS3('수율: ' + s.label, `<path class="dg-line" d="M70 80 V220 H350"/>${dgT(70, 72, '수율', 'dg-sub')}${dgT(350, 238, '칩 면적', 'dg-sub')}<path d="${cv(0.35)}" fill="none" stroke="#34d399" stroke-width="3"/><path d="${cv(1.1)}" fill="none" stroke="#ef4444" stroke-width="3"/>${dgT(300, 128, '결함 적음', 'dg-on')}${dgT(190, 166, '결함 많음', 'dg-off')}${dgT(210, 262, 'Y = e^(−D·A)', 'dg-volt')}`);
        }
      },
      'eds-flow': {
        title: 'EDS 테스트 흐름',
        states: [
          { id: 'flow', label: '① 전체 흐름',
            desc: 'EDS는 웨이퍼를 자르기 전에 칩 하나하나를 전기적으로 검사하는 공정이다. 프로브 카드로 칩에 신호를 주고 테스터가 결과를 판정해서 합격·불량으로 나눈다.' },
          { id: 'probe', label: '② 프로브 카드',
            desc: '프로브 카드의 가는 바늘이 칩 패드에 닿아 전원과 신호를 넣고 응답을 읽는다. 웨이퍼를 한 칩씩 옮겨 가며 검사한다.' },
          { id: 'bin', label: '③ 분류 지도',
            desc: '결과는 웨이퍼 위치별 지도(웨이퍼 맵)로 남는다. 합격, 리페어로 살릴 수 있는 칩, 불량으로 나누고 리페어 후 다시 검사한다. 이 지도로 불량 패턴을 보고 공정 문제를 찾는다.' },
        ],
        svg(s) {
          if (s.id === 'flow') return dgS3('EDS: ' + s.label, `${dgChain(['웨이퍼', '프로브 카드', '테스터', '합격 판정'], 90)}${dgChain(['불량 표시', '리페어', '재검사'], 160, 96, 28, 62, 'dg-hk')}${dgArrow(250, 124, 250, 156)}${dgT(210, 258, '다이싱 전에 칩마다 전기 검사', 'dg-volt')}`);
          if (s.id === 'probe') return dgS3('EDS: ' + s.label, `${dgR(100, 320, 84, 20, 'dg-hk')}${[130, 170, 210, 250, 290].map(x => `<path class="dg-line" d="M${x} 104 L${x} 140 L${x - 4 + (x > 210 ? 4 : 0)} 166" stroke-width="1.6"/>`).join('')}${dgR(70, 340, 170, 30, 'dg-si')}${[130, 170, 210, 250, 290].map(x => dgR(x - 7, x + 7, 164, 6, 'dg-met')).join('')}
            ${dgT(100, 76, '프로브 카드', 'dg-sub', 'start')}${dgT(316, 138, '바늘', 'dg-sub', 'start')}${dgT(316, 210, '웨이퍼(칩 패드)', 'dg-sub', 'start')}${dgT(210, 258, '바늘이 패드에 닿아 신호를 주고받음', 'dg-volt')}`);
          const R = 90, cx = 150, cy = 150, d = 20, rnd = g4rnd(23); let g = `<circle cx="${cx}" cy="${cy}" r="${R}" class="dg-fsub"/>`;
          for (let y = cy - R; y + d <= cy + R; y += d) for (let x = cx - R; x + d <= cx + R; x += d) {
            if (![[x, y], [x + d, y], [x, y + d], [x + d, y + d]].every(c => Math.hypot(c[0] - cx, c[1] - cy) <= R)) continue;
            const r = rnd(), edge = Math.hypot(x + d / 2 - cx, y + d / 2 - cy) > R * 0.72; const c = r < (edge ? 0.28 : 0.06) ? '#ef4444' : r < (edge ? 0.4 : 0.2) ? '#f59e0b' : '#34d399';
            g += `<rect x="${x + 1}" y="${y + 1}" width="${d - 2}" height="${d - 2}" style="fill:${c};fill-opacity:.6"/>`;
          }
          return dgS3('EDS: ' + s.label, `${g}${[['#34d399', '합격', 116], ['#f59e0b', '리페어 대상', 136], ['#ef4444', '불량', 156]].map(l => `<rect x="316" y="${l[2] - 10}" width="11" height="11" style="fill:${l[0]};fill-opacity:.7"/>` + dgT(333, l[2], l[1], 'dg-sub', 'start')).join('')}${dgT(316, 192, '가장자리 불량 ↑', 'dg-sub', 'start')}${dgT(210, 266, '웨이퍼 맵으로 불량 패턴 분석', 'dg-volt')}`);
        }
      }
    });
    // ===== 장비 구조도 2세대(PECVD·CMP·이온 주입): 카드형 블록 + 번호(작동 순서) + 계통 강조 =====
    // 부품을 카드로 놓고 화살표로 흐름을 잇는다. 계통을 누르면 그 계통만 밝아지고 흐름선이 움직인다. 숫자는 글 [작동 순서] 표의 단계와 같다.
    const EQC = { sky: '#38bdf8', vio: '#a78bfa', amb: '#f59e0b', grn: '#34d399', ros: '#fb7185', tea: '#2dd4bf' };
    function dgEq(cfg, s) {
      const f = s.focus || null, on = (g) => !f || [].concat(g).some(x => f.includes(x));
      const tx = (x, y, t, st, a = 'start', c = 'dg-lb') => `<text class="dg-t ${c}" x="${x}" y="${y}" text-anchor="${a}" style="${st || ''}">${escH(t)}</text>`;
      let o = '';
      (cfg.zones || []).forEach(z => {
        o += `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="16" fill="currentColor" fill-opacity=".035" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="2 5"/>`
          + tx(z.a === 'end' ? z.x + z.w - 14 : z.a === 'start' ? z.x + 14 : z.x + z.w / 2, z.y + 14, z.t, 'letter-spacing:.08em;opacity:.55;font-size:9.5px;font-weight:700', z.a || 'middle', 'dg-lb dg-xs');
      });
      (cfg.links || []).forEach(l => {
        const act = on(l.g), hot = f && act, c = EQC[l.c || 'vio'], p = l.p, n = p.length, [x2, y2] = p[n - 1], [x1, y1] = p[n - 2];
        const an = Math.atan2(y2 - y1, x2 - x1), h = 7.5, q = (t) => `${(x2 - h * Math.cos(an + t)).toFixed(1)},${(y2 - h * Math.sin(an + t)).toFixed(1)}`;
        const d = 'M' + p.map(v => v.join(' ')).join(' L'), col = hot ? c : 'currentColor', op = hot ? 1 : f ? .12 : .5;
        o += `<path class="${hot ? 'dg-flow' : ''}" d="${d}" fill="none" style="stroke:${col};stroke-width:${hot ? 2.6 : 1.5}" stroke-linecap="round" stroke-linejoin="round" ${l.dash && !hot ? 'stroke-dasharray="4 4"' : ''} opacity="${op}"/><polygon points="${x2},${y2} ${q(.5)} ${q(-.5)}" fill="${col}" opacity="${op}"/>`;
        if (l.t) o += tx(l.t[0], l.t[1], l.t[2], `opacity:${f && !act ? .15 : .7};font-size:9.5px`, 'start', 'dg-lb dg-xs');
      });
      Object.values(cfg.nodes).forEach(n => {
        const a = on(n.g), hot = f && a, c = EQC[n.c], cy = n.y + n.h / 2, cp = n.w < 150;
        o += `<g opacity="${a ? 1 : .26}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="11" fill="${c}" fill-opacity="${hot ? .2 : n.hero ? .16 : .09}" stroke="${c}" stroke-opacity="${hot ? 1 : .5}" stroke-width="${hot ? 2.2 : 1.2}"/>${n.deco ? n.deco(n) : ''}`;
        const bx = cp ? n.x + n.w - 15 : n.x + 18, by = cp ? n.y + 15 : cy;
        if (n.n) o += `<circle cx="${bx}" cy="${by}" r="9" fill="${c}"/>` + tx(bx, by + 3.6, n.n, 'fill:#0b1220;font-size:10.5px;font-weight:800', 'middle', 'dg-lb');
        const x0 = cp ? n.x + 11 : n.x + 36;
        o += tx(x0, cp ? n.y + 20 : cy - 3, n.t, 'font-size:12.5px;font-weight:700') + tx(x0, cp ? n.y + 35 : cy + 12, n.s, '', 'start', 'dg-lb dg-xs');
        if (n.k) { const w = n.k.length * 10.2 + 16, px = n.x + n.w - w - 10; o += `<rect x="${px}" y="${n.y + 8}" width="${w}" height="17" rx="8.5" fill="none" stroke="${c}" stroke-opacity=".9"/>` + tx(px + w / 2, n.y + 20, n.k, `fill:${c};font-size:10px;font-weight:700`, 'middle', 'dg-lb dg-xs'); }
        o += '</g>';
      });
      return dgSvg(cfg.label + ': ' + s.label, o + tx(200, cfg.vb[1] - 10, cfg.note, 'opacity:.6;font-size:10px', 'middle', 'dg-lb dg-xs'), `0 0 400 ${cfg.vb[1]}`);
    }
    const eqDots = (pts, c) => (n) => pts.map(([dx, dy, k]) => `<circle cx="${n.x + dx}" cy="${n.y + dy}" r="${k ? 2.6 : 3.6}" ${k ? `fill="${EQC[c]}"` : `fill="none" stroke="${EQC[c]}" stroke-width="1.8"`} opacity=".85"/>`).join('');
    // ===== PVD(스퍼터링) 장비 사용 가이드 전용 그림: 챔버 단면·원리·칩 단면·클러스터·마그네트론·구멍 안 증착·공정 변수·균일도·불량 단면 =====
    // ===== PVD(스퍼터링) 가이드용 그림 모음 (harness 와 index.html 양쪽에서 같은 코드를 쓴다) =====
    const pvdOn = (f, g) => !f || [].concat(g).some(x => f.includes(x));
    const pvdG = (f, g, inner, extra = '') => `<g opacity="${pvdOn(f, g) ? 1 : .18}" ${extra}>${inner}</g>`;
    const pvdDefs = (p) => `<defs>
      <linearGradient id="${p}Mt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#94a3b8" stop-opacity=".55"/><stop offset=".45" stop-color="#e2e8f0" stop-opacity=".5"/><stop offset="1" stop-color="#94a3b8" stop-opacity=".55"/></linearGradient>
      <linearGradient id="${p}Cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24" stop-opacity=".85"/><stop offset="1" stop-color="#d97706" stop-opacity=".85"/></linearGradient>
      <linearGradient id="${p}Si" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#94a3b8" stop-opacity=".75"/><stop offset="1" stop-color="#64748b" stop-opacity=".75"/></linearGradient>
      <radialGradient id="${p}Pl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c4b5fd" stop-opacity=".75"/><stop offset=".55" stop-color="#a78bfa" stop-opacity=".3"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient>
      <radialGradient id="${p}Pl2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e9d5ff" stop-opacity=".95"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient>
    </defs>`;
    const pvdR = (x, y, w, h, fill, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 0}" style="fill:${fill};stroke:currentColor;stroke-width:${o.sw || 1.2};stroke-opacity:${o.so || .7}${o.dash ? ';stroke-dasharray:' + o.dash : ''}"/>`;
    const pvdL = (d, o = {}) => `<path d="${d}" style="fill:${o.fill || 'none'};stroke:${o.c || 'currentColor'};stroke-width:${o.sw || 1.2};stroke-opacity:${o.so || .7};stroke-linecap:round;stroke-linejoin:round${o.dash ? ';stroke-dasharray:' + o.dash : ''}"/>`;
    const pvdTx = (x, y, t, o = {}) => `<text class="dg-t dg-lb ${o.xs === 0 ? '' : 'dg-xs'}" x="${x}" y="${y}" text-anchor="${o.a || 'start'}" style="${o.st || ''}">${escH(typeof T === 'function' ? T(t) : t)}</text>`;
    const pvdNum = (x, y, n, c) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${c}"/>` + `<text class="dg-t dg-lb" x="${x}" y="${y + 3.7}" text-anchor="middle" style="fill:#0b1220;font-size:10.5px;font-weight:800">${n}</text>`;
    const pvdCall = (f, g, n, c, mx, my, tx, ty, lines, px, py, a = 'start') => pvdG(f, g,
      pvdL(`M${mx} ${my} L${px} ${py}`, { so: .45, sw: 1 }) + `<circle cx="${px}" cy="${py}" r="2" fill="currentColor" opacity=".7"/>` + pvdNum(mx, my, n, c)
      + lines.map((t, i) => pvdTx(tx, ty + i * 12, t, { a, st: 'font-size:10.5px;font-weight:600;opacity:.95' })).join(''));

    // ===== 기초 이론 보강용 소자 그림 (PN 접합·MOS 커패시터·MOSFET·문턱 전압) =====
    // 장비 가이드(pvd-*)와 같은 방식: 그라디언트 영역 + 번호/직접 표기 + 상태별 강조
    const devDefs = (p) => `<defs>
      <linearGradient id="${p}P" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f87171" stop-opacity=".32"/><stop offset="1" stop-color="#f87171" stop-opacity=".12"/></linearGradient>
      <linearGradient id="${p}N" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#60a5fa" stop-opacity=".12"/><stop offset="1" stop-color="#60a5fa" stop-opacity=".34"/></linearGradient>
      <linearGradient id="${p}Mt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#94a3b8" stop-opacity=".55"/><stop offset=".45" stop-color="#e2e8f0" stop-opacity=".5"/><stop offset="1" stop-color="#94a3b8" stop-opacity=".55"/></linearGradient>
      <linearGradient id="${p}Ox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4b5fd" stop-opacity=".55"/><stop offset="1" stop-color="#a78bfa" stop-opacity=".35"/></linearGradient>
      <linearGradient id="${p}Dp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3a3a3" stop-opacity=".38"/><stop offset="1" stop-color="#a3a3a3" stop-opacity=".05"/></linearGradient>
      <linearGradient id="${p}Ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8" stop-opacity=".95"/><stop offset="1" stop-color="#38bdf8" stop-opacity=".35"/></linearGradient>
    </defs>`;
    // 라벨 글자 줄이기(fitDiagramLabels)를 건너뛴다: 이 그림의 글자는 상자 크기에 맞춰 직접 배치했다
    const devTx = (x, y, t, o = {}) => pvdTx(x, y, t, o).replace('<text ', '<text data-fit-done="1" ');
    const devE = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#60a5fa"/>`;
    const devH = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#f87171" stroke-width="1.6"/>`;
    const devB = (x, y, t) => `<text class="dg-t dg-lb" x="${x}" y="${y}" text-anchor="middle" style="font-size:11px;font-weight:800">${t}</text>`;
    const devAx = (x1, y1, x2, y2, c = 'currentColor', o = .75) => { // 선 + 화살촉(색 지정)
      const a = Math.atan2(y2 - y1, x2 - x1), h = 6.5, p = (t) => `${(x2 - h * Math.cos(a + t)).toFixed(1)},${(y2 - h * Math.sin(a + t)).toFixed(1)}`;
      return `<path d="M${x1} ${y1} L${x2} ${y2}" style="fill:none;stroke:${c};stroke-width:1.5;stroke-opacity:${o};stroke-linecap:round"/><path d="M${x2} ${y2} L${p(.45)} L${p(-.45)} Z" fill="${c}" fill-opacity="${o}"/>`;
    };

    Object.assign(DIAGRAMS, {
      // ---------- PN 접합: 단면 + 에너지 밴드 + I–V ----------
      'pn-bands': {
        title: 'PN 접합: 단면, 에너지 밴드, 전류',
        wide: true,
        states: [
          { id: 'eq', label: '① 평형 (V = 0)', wd: 26, V: 0, desc: '접합이 만들어지는 순간 p쪽 정공과 n쪽 전자가 농도 차이로 서로 건너가 만나 사라진다. 이온화된 도펀트(p쪽 −, n쪽 +)만 남은 공핍층이 생기고, 이 이온들이 만드는 내부 전계(E)가 확산을 막는다. 확산 전류와 전계가 끄는 드리프트 전류가 정확히 맞서 순 전류는 0이다. 에너지 밴드로 보면 페르미 준위가 전체에서 한 줄로 평평하고, p쪽 밴드가 n쪽보다 높게 어긋나 있다. 이 어긋남이 전자·정공이 넘어야 할 내장 장벽이다.' },
          { id: 'fwd', label: '② 순방향 (p쪽 +)', wd: 14, V: 1, desc: 'p쪽에 +, n쪽에 −를 걸면 외부 전압이 내부 전계와 반대로 작용해 장벽이 낮아지고 공핍층도 좁아진다. 장벽을 넘을 수 있는 전자와 정공이 지수적으로 늘어, 전압이 조금만 올라가도 전류가 크게 커진다. 에너지 밴드에서는 두 쪽의 페르미 준위가 걸어 준 전압만큼 갈라진다. 넘어간 캐리어는 반대편에서 소수 캐리어가 되어 확산하다가 재결합한다.' },
          { id: 'rev', label: '③ 역방향 (p쪽 −)', wd: 44, V: -1, desc: 'p쪽에 −, n쪽에 +를 걸면 외부 전압이 내부 전계를 도와 장벽이 높아지고 공핍층이 넓어진다. 다수 캐리어는 높아진 장벽을 넘지 못한다. 흐르는 것은 공핍층 가장자리에서 열로 생겨 전계에 쓸려 내려가는 소수 캐리어뿐이어서, 전류는 전압과 거의 무관한 아주 작은 포화 전류이다. 공핍층이 넓어졌다는 것은 접합 용량이 줄어들었다는 뜻이기도 하다.' },
          { id: 'iv', label: '④ I–V 곡선', desc: '세 상태를 한 곡선 위에 놓으면 다이오드의 성질이 보인다. 순방향에서는 전류가 지수적으로 커지고, 역방향에서는 아주 작은 포화 전류에서 평평하다. 실리콘에서 전류가 눈에 띄게 흐르기 시작하는 순방향 전압은 보통 1 V 아래이다. 역방향 전압을 계속 키우면 어느 지점에서 항복이 일어나 전류가 급증한다.' },
        ],
        svg(s) {
          const p = 'pnb';
          let o = devDefs(p);
          if (s.id === 'iv') {
            const x0 = 170, y0 = 180;
            const pts = []; for (let i = 0; i <= 40; i++) { const v = i / 40, cur = (Math.exp(v / .17) - 1) / (Math.exp(1 / .17) - 1); pts.push(`${(x0 + v * 175).toFixed(1)},${(y0 - cur * 150).toFixed(1)}`); }
            o += pvdL(`M44 ${y0} H372`, { so: .55 }) + pvdL(`M${x0} 36 V330`, { so: .55 });
            o += `<path d="M${x0 - 4} 40 l4 -8 l4 8" fill="currentColor" opacity=".6"/><path d="M366 ${y0 - 4} l8 4 l-8 4" fill="currentColor" opacity=".6"/>`;
            o += devTx(372, y0 + 16, 'V (p쪽 기준)', { a: 'end', st: 'font-size:10.5px;opacity:.8' }) + devTx(x0 + 8, 44, 'I', { st: 'font-size:12px;font-weight:700' });
            o += pvdL(`M${x0} ${y0} L${pts.join(' L')}`, { c: '#10b981', sw: 2.6, so: .95 });
            o += pvdL(`M${x0} ${y0 + 7} H104 Q92 ${y0 + 7} 90 ${y0 + 30} L87 ${y0 + 120}`, { c: '#f87171', sw: 2.6, so: .95 });
            // 점 표시
            const dot = (x, y, n, c) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="#0b1220" stroke-width="1"/>` + devTx(x + (n === '③' ? -9 : 9), y - 8, n, { a: n === '③' ? 'end' : 'start', st: 'font-size:12px;font-weight:800;opacity:1' });
            o += dot(x0, y0, '①', '#94a3b8') + dot(x0 + 128, y0 - 150 * ((Math.exp(128 / 175 / .17) - 1) / (Math.exp(1 / .17) - 1)), '②', '#10b981') + dot(130, y0 + 7, '③', '#f87171');
            o += pvdL(`M${x0 + 118} ${y0 + 6} V${y0 - 6}`, { so: 0 });
            o += devTx(x0 + 106, y0 + 26, '무릎 ≈ 0.6–0.7 V (Si)', { a: 'middle', st: 'font-size:10.5px;font-weight:600' }) + pvdL(`M${x0 + 106} ${y0 + 15} V${y0 + 4}`, { so: .45, sw: 1 });
            o += devTx(x0 + 8, y0 + 56, '전압에 따라 지수적으로 증가', { st: 'font-size:12px;font-weight:700;fill:#10b981;opacity:1' });
            o += devTx(x0 + 8, y0 + 72, '지수 증가: 상온에서 약 60 mV마다 10배', { st: 'font-size:10.5px;opacity:.85' });
            o += devTx(120, y0 - 24, '역방향 포화 전류 −I_s', { a: 'middle', st: 'font-size:10.5px;fill:#f87171;opacity:1;font-weight:600' }) + pvdL(`M120 ${y0 - 14} V${y0 + 4}`, { c: '#f87171', so: .55, sw: 1 });
            o += devTx(84, y0 + 138, '항복 V_BR', { a: 'start', st: 'font-size:10.5px;fill:#f87171;opacity:1;font-weight:600' });
            o += devTx(200, 346, '순방향은 켜짐, 역방향은 거의 꺼짐 — 한 방향만 통과시키는 스위치', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' });
            return dgSvg('PN 접합 I–V 곡선', o, '0 0 400 358');
          }
          const wd = s.wd, V = s.V, L = 200 - wd, R = 200 + wd;
          const yn = 232; // 장벽 높이(px): 평형 44, 순방향 20, 역방향 68
          const barrier = V === 0 ? 44 : V > 0 ? 20 : 68, yp = yn - barrier, gap = 70;
          // ===== 위: 회로 =====
          const lblPlus = V > 0 ? ['+', '−'] : ['−', '+'];
          if (V === 0) o += pvdL('M36 50 V22 H364 V50', { sw: 1.6 }) + devTx(200, 17, 'V = 0 (단락)', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
          else o += pvdL('M36 50 V22 H188 M212 22 H364 V50', { sw: 1.6 })
            + pvdL('M188 12 V32', { sw: 2.6, so: .95 }) + pvdL('M200 17 V27', { sw: 3.4, so: .95 }) + pvdL('M212 12 V32', { sw: 2.6, so: .95, so2: 0 })
            + devTx(178, 14, lblPlus[0], { a: 'end', st: 'font-size:13px;font-weight:800;fill:var(--badge-fg);opacity:1' }) + devTx(222, 14, lblPlus[1], { a: 'start', st: 'font-size:13px;font-weight:800;fill:var(--badge-fg);opacity:1' });
          // ===== 단면 =====
          o += pvdR(30, 50, 10, 60, `url(#${p}Mt)`) + pvdR(360, 50, 10, 60, `url(#${p}Mt)`);
          o += pvdR(40, 50, 160, 60, `url(#${p}P)`) + pvdR(200, 50, 160, 60, `url(#${p}N)`);
          o += `<rect x="${L}" y="50" width="${2 * wd}" height="60" style="fill:currentColor;fill-opacity:.1;stroke:currentColor;stroke-opacity:.55;stroke-width:1.2;stroke-dasharray:4 3"/>`;
          o += devTx(70, 44, 'p형', { a: 'middle', st: 'font-size:11px;font-weight:700;opacity:.95' }) + devTx(330, 44, 'n형', { a: 'middle', st: 'font-size:11px;font-weight:700;opacity:.95' });
          const cols = Math.max(1, Math.round(wd / 12));
          for (let c = 0; c < cols; c++) for (let r = 0; r < 3; r++) {
            const dx = (c + .5) * (wd / cols), y = 68 + r * 17;
            o += `<text class="dg-t" x="${200 - dx}" y="${y + 4}" text-anchor="middle" style="font-size:12px;font-weight:800;fill:#f87171">−</text><text class="dg-t" x="${200 + dx}" y="${y + 4}" text-anchor="middle" style="font-size:12px;font-weight:800;fill:#60a5fa">+</text>`;
          }
          const hx = [52, 80, 108, 136, 164], ex = [236, 264, 292, 320, 348];
          hx.forEach((x, i) => { if (x < L - 6) o += devH(x, 64 + (i % 3) * 18); });
          ex.forEach((x, i) => { if (x > R + 6) o += devE(x, 64 + ((i + 1) % 3) * 18); });
          // 확산/흐름 표시
          if (V > 0) {
            o += devAx(176, 88, 224, 88, '#f87171', .9) + devAx(224, 100, 176, 100, '#60a5fa', .9);
          }
          o += devAx(R - 3 + (V < 0 ? 0 : 0), 124, L + 3, 124, 'var(--hl-accent)', .95) + devTx(R + 8, 128, 'E', { a: 'start', st: 'font-size:12px;font-weight:800;fill:var(--hl-accent);opacity:1' });
          o += pvdL(`M${L} 114 V119 M${R} 114 V119 M${L} 116.5 H${R}`, { so: .5, sw: 1 });
          o += devTx(L - 4, 126, '공핍층 W', { a: 'end', st: 'font-size:10.5px;font-weight:600' });
          // ===== 아래: 에너지 밴드 =====
          const ec = (a, b, x0, x1) => `M${x0} ${a} H${L} Q${200 - wd / 2 + 0} ${a} 200 ${(a + b) / 2} Q${200 + wd / 2} ${b} ${R} ${b} H${x1}`;
          const ecP = yp, ecN = yn, evP = yp + gap, evN = yn + gap;
          o += pvdL(ec(ecP, ecN, 40, 360), { c: 'var(--hl-accent)', sw: 2.4, so: 1 }) + pvdL(ec(evP, evN, 40, 360), { sw: 2.4, so: .85 });
          o += devTx(34, ecP - 6, 'E_C', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:var(--hl-accent);opacity:1' }) + devTx(34, evP + 14, 'E_V', { a: 'start', st: 'font-size:10.5px;font-weight:800;opacity:.95' });
          o += `<path d="M44 ${ecP + 3} V${evP - 3}" style="stroke:currentColor;stroke-opacity:.35;stroke-width:1;stroke-dasharray:2 3"/>`;
          if (V === 0) {
            const ef = ecN + 12; // 평형 페르미 준위
            o += pvdL(`M40 ${ef} H360`, { c: '#10b981', dash: '5 4', sw: 1.6, so: .95 }) + devTx(368, ef + 4, 'E_F', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#10b981;opacity:1' });
          } else {
            const fn = ecN + 12, fp = fn + (V > 0 ? 26 : -24); // 준위가 qV만큼 벌어짐
            o += pvdL(`M40 ${fp} H200`, { c: '#10b981', dash: '5 4', sw: 1.6, so: .95 }) + pvdL(`M200 ${fn} H360`, { c: '#10b981', dash: '5 4', sw: 1.6, so: .95 });
            o += devTx(46, fp - 4, 'E_Fp', { a: 'start', st: 'font-size:10px;font-weight:800;fill:#10b981;opacity:1' }) + devTx(356, fn + 12, 'E_Fn', { a: 'end', st: 'font-size:10px;font-weight:800;fill:#10b981;opacity:1' });
            o += devAx(372, Math.min(fp, fn), 372, Math.max(fp, fn) , '#10b981', .0) + pvdL(`M366 ${fn} H378 M366 ${fp} H378 M372 ${fn} V${fp}`, { c: '#10b981', so: .9, sw: 1.3 }) + devTx(372, Math.max(fn, fp) + 14, 'qV', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#10b981;opacity:1' });
          }
          // 장벽 표시
          o += `<path d="M${L - 18} ${ecN} H${L}" style="stroke:currentColor;stroke-opacity:.45;stroke-width:1;stroke-dasharray:2 3"/>` + devAx(L - 12, ecP + 2, L - 12, ecN - 2, 'var(--hl-accent)', .95) + devAx(L - 12, ecN - 2, L - 12, ecP + 2, 'var(--hl-accent)', .95);
          o += devTx(L - 18, (ecP + ecN) / 2 + 4, V === 0 ? '내장 장벽' : V > 0 ? '장벽 낮아짐' : '장벽 높아짐', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:var(--hl-accent);opacity:1' });
          // 캐리어 (전도대의 전자, 가전자대의 정공)
          [250, 290, 330].forEach(x => o += devE(x, ecN - 7)); [70, 110, 150].forEach(x => o += devH(x, evP + 8));
          if (V > 0) {
            o += `<path class="dg-flow" d="M262 ${ecN - 15} C226 ${ecN - 15} 214 ${ecP - 15} 170 ${ecP - 15}" style="stroke:#60a5fa"/>` + `<path class="dg-flow" d="M138 ${evP + 15} C176 ${evP + 15} 186 ${evN + 15} 238 ${evN + 15}" style="stroke:#f87171"/>`;
            o += devTx(170, ecP - 22, '전자가 장벽을 넘음', { a: 'middle', st: 'font-size:10px;font-weight:600;fill:#60a5fa;opacity:1' }) + devTx(262, evN + 28, '정공이 장벽을 넘음', { a: 'middle', st: 'font-size:10px;font-weight:600;fill:#f87171;opacity:1' });
          } else if (V < 0) {
            o += devTx(312, ecN - 26, '✕ 장벽이 높아 막힘', { a: 'middle', st: 'font-size:10px;font-weight:700;fill:#ef4444;opacity:1' });
            o += `<path class="dg-flow" d="M150 ${ecP - 11} C190 ${ecP - 11} 200 ${ecN - 11} 244 ${ecN - 11}" style="stroke:#60a5fa"/>` + devTx(100, ecP - 20, '소수 캐리어(열 생성)만 내려감', { a: 'start', st: 'font-size:10px;font-weight:600;fill:#60a5fa;opacity:1' });
          } else {
            o += devTx(300, ecN + 42, '확산 ⇄ 드리프트 균형', { a: 'middle', st: 'font-size:10px;font-weight:600;opacity:.95' });
          }
          const cur = { eq: '순 전류 = 0 (확산과 드리프트가 상쇄)', fwd: '순방향: 장벽 ↓ → 전류 지수 증가', rev: '역방향: 장벽 ↑ → 전류 ≈ −I_s (아주 작음)' }[s.id];
          o += devTx(200, 350, cur, { a: 'middle', st: 'font-size:11px;font-weight:700;fill:var(--badge-fg);opacity:1' });
          return dgSvg('PN 접합: ' + s.label, o, '0 0 400 358');
        }
      },
    });
    Object.assign(DIAGRAMS, {
      // ---------- MOS 커패시터: 단면 + 에너지 밴드 + C–V ----------
      'mos-bands': {
        title: 'MOS 커패시터: 전하, 에너지 밴드, C–V (p형 기판)',
        wide: true,
        states: [
          { id: 'acc', label: '① 축적 (V_G < 0)', Vg: -26, ps: -12, W: 26, desc: '게이트에 음전압을 걸면 p형 기판의 다수 캐리어인 정공이 산화막 계면으로 끌려와 쌓인다. 에너지 밴드는 표면에서 위로 휘어 E_V가 페르미 준위에 가까워지고(그래서 표면의 정공 농도가 늘어난다), 계면에 모인 전하가 곧 축전기의 아래판이다. 전하가 산화막 바로 옆에 있으므로 두 판 사이 거리는 산화막 두께뿐이고, 용량은 산화막 용량 그대로여서 가장 크다.' },
          { id: 'fb', label: '② 플랫밴드 (V_G = V_FB)', Vg: 0, ps: 0, W: 0, desc: '밴드가 표면까지 평평해져 기판에 전하 쏠림이 없는 상태이다. 이 순간의 게이트 전압을 플랫밴드 전압이라고 한다. 게이트와 실리콘의 일함수가 같고 산화막에 전하가 없는 이상적인 경우에는 0 V이고, 실제로는 일함수 차이와 산화막 속 고정 전하 때문에 0이 아니다. C–V 곡선에서 이 점을 찾아 산화막 전하를 가늠한다.' },
          { id: 'dep', label: '③ 공핍 (0 < V_G < V_T)', Vg: 38, ps: 22, W: 70, desc: '게이트에 양전압을 걸면 정공이 계면에서 밀려나고 이온화된 억셉터(−)만 남은 공핍층이 생긴다. 밴드는 표면에서 아래로 휘고, 휜 정도가 표면 전위이다. 게이트의 +전하는 공핍층의 −전하가 맞받는다. 공핍층이 산화막 뒤에 직렬로 하나 더 놓인 용량이 되므로 전체 용량이 줄어든다. 표면 전위가 클수록, 기판 도핑이 옅을수록 공핍층은 더 넓어진다.' },
          { id: 'inv', label: '④ 반전 (V_G ≥ V_T)', Vg: 76, ps: 42, W: 84, desc: '표면 전위가 기판 도핑이 정하는 값(페르미 전위의 두 배)에 이르면 표면의 전자 농도가 기판의 정공 농도와 같아진다. 이 순간의 게이트 전압이 문턱 전압이고, 그 이상에서는 표면에 전자가 모여 n형처럼 바뀐 반전층(채널)이 생긴다. 이때부터 공핍층 폭은 최댓값에서 거의 더 늘어나지 않고, 게이트를 더 올리면 늘어난 전하는 반전층 전자가 받는다. MOSFET에서는 소스·드레인이 이 전자를 공급한다.' },
          { id: 'cv', label: '⑤ C–V 곡선', desc: '게이트 전압을 훑으며 용량을 재면 세 구간이 한눈에 보인다. 축적에서는 용량이 산화막 용량과 같고, 공핍에서는 공핍층 용량이 직렬로 끼어 용량이 떨어진다. 반전에서는 측정 주파수가 갈린다. 고주파에서는 소수 캐리어(전자)가 신호를 따라가지 못해 용량이 최솟값에 머물고, 저주파에서는 전자가 따라가 용량이 다시 산화막 용량으로 돌아온다. 이 곡선에서 산화막 두께, 도핑 농도, 플랫밴드 전압, 문턱 전압을 읽는다.' },
        ],
        svg(s) {
          const p = 'mosb';
          let o = devDefs(p);
          const Y = 224; // 기판 페르미 준위 높이
          if (s.id === 'cv') {
            const x0 = 50, y0 = 300, xa = 140, xt = 250;
            o += `<rect x="${x0}" y="40" width="${xa - x0}" height="${y0 - 40}" fill="#f87171" fill-opacity=".07"/><rect x="${xa}" y="40" width="${xt - xa}" height="${y0 - 40}" fill="#a3a3a3" fill-opacity=".12"/><rect x="${xt}" y="40" width="${372 - xt}" height="${y0 - 40}" fill="#60a5fa" fill-opacity=".09"/>`;
            o += pvdL(`M${x0} 36 V${y0} H376`, { so: .6 }) + `<path d="M${x0 - 4} 42 l4 -8 l4 8" fill="currentColor" opacity=".6"/><path d="M370 ${y0 - 4} l8 4 l-8 4" fill="currentColor" opacity=".6"/>`;
            o += devTx(x0 + 8, 40, 'C', { st: 'font-size:12px;font-weight:800;opacity:1' }) + devTx(376, y0 + 18, 'V_G', { a: 'end', st: 'font-size:11px;font-weight:700;opacity:.9' });
            o += devTx((x0 + xa) / 2, 58, '축적', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:#f87171;opacity:1' }) + devTx((xa + xt) / 2, 58, '공핍', { a: 'middle', st: 'font-size:11px;font-weight:800;opacity:.9' }) + devTx((xt + 372) / 2, 58, '반전', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:#60a5fa;opacity:1' });
            o +=             o += `<path d="M${x0} 78 H140 C176 82 214 222 ${xt} 234 H372" style="fill:none;stroke:var(--hl-accent);stroke-width:2.8;stroke-linecap:round"/>`;
            o += `<path d="M140 78 C176 82 204 190 232 208 C250 218 266 160 296 80 H372" style="fill:none;stroke:#60a5fa;stroke-width:2.4;stroke-dasharray:6 4;stroke-linecap:round"/>`;
            o += pvdL(`M${x0} 78 H372`, { so: .25, dash: '2 4' }) + devTx(x0 + 4, 71, '산화막 용량 (최댓값)', { st: 'font-size:10.5px;font-weight:700;opacity:1' });
            o += pvdL(`M${x0} 234 H372`, { so: .25, dash: '2 4' }) + devTx(x0 + 4, 250, 'C_min', { st: 'font-size:10.5px;font-weight:700;opacity:1' });
            o += pvdL(`M${xa} ${y0} V${y0 + 6}`, { so: .7 }) + devTx(xa, y0 + 18, 'V_FB', { a: 'middle', st: 'font-size:10.5px;font-weight:800;opacity:1' }) + pvdL(`M${xt} ${y0} V${y0 + 6}`, { so: .7 }) + devTx(xt, y0 + 18, 'V_T', { a: 'middle', st: 'font-size:10.5px;font-weight:800;opacity:1' });
            o += devTx(330, 210, '고주파', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:var(--hl-accent);opacity:1' }) + devTx(330, 130, '저주파', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#60a5fa;opacity:1' });
            o += devTx(195, 280, '공핍층 용량이 직렬로 끼어', { a: 'middle', st: 'font-size:10px;opacity:.85' }) + devTx(195, 292, 'C가 줄어드는 구간', { a: 'middle', st: 'font-size:10px;opacity:.85' });
            o += devTx(200, 346, '산화막과 공핍층이 직렬로 이어져 용량 감소', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:var(--badge-fg);opacity:1' });
            return dgSvg('MOS 커패시터 C–V 곡선', o, '0 0 400 358');
          }
          const Vg = s.Vg, ps = s.ps, W = s.W, Efm = Y + Vg;
          const XM = 70, XO = 100, XS0 = 100, XE = 372; // 금속 끝, 산화막 끝(= 반도체 시작)
          const ecB = 170, evB = 240, eiB = 205;
          // 밴드 휨 곡선: 표면(XO)에서 ps 만큼 내려가(+)/올라가(−) 벌크로 수렴
          const bend = (yb) => {
            if (!ps) return `M${XO} ${yb} H${XE}`;
            const w = Math.max(W, 10);
            return `M${XO} ${yb + ps} Q${XO + w / 2} ${yb} ${XO + w} ${yb} H${XE}`;
          };
          // ===== 위: 단면 (옆으로 눕힘: 왼쪽이 게이트) =====
          o += pvdR(30, 36, 40, 76, `url(#${p}Mt)`) + pvdR(70, 36, 30, 76, `url(#${p}Ox)`) + pvdR(100, 36, 272, 76, `url(#${p}P)`);
          o += devTx(50, 30, '게이트', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' }) + devTx(85, 30, '산화막', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' }) + devTx(300, 30, 'p형 실리콘 기판', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' });
          if (s.id === 'dep' || s.id === 'inv') {
            o += `<rect x="100" y="36" width="${W}" height="76" style="fill:url(#${p}Dp);stroke:currentColor;stroke-opacity:.5;stroke-width:1.1;stroke-dasharray:4 3"/>`;
            const n = Math.max(2, Math.round(W / 16));
            for (let c = 0; c < n; c++) for (let r = 0; r < 3; r++) o += `<text class="dg-t" x="${100 + (c + .5) * W / n + (s.id === 'inv' ? 3 : 0)}" y="${58 + r * 22}" text-anchor="middle" style="font-size:12px;font-weight:800;fill:#f87171">−</text>`;
            o += pvdL(`M100 118 V123 M${100 + W} 118 V123 M100 120.5 H${100 + W}`, { so: .5, sw: 1 }) + devTx(100 + W / 2, 135, s.id === 'inv' ? 'W_max' : 'W', { a: 'middle', st: 'font-size:10.5px;font-weight:800;opacity:1' });
          }
          const sgn = (ch, y, c) => `<text class="dg-t" x="61" y="${y + 4}" text-anchor="middle" style="font-size:12px;font-weight:800;fill:${c}">${ch}</text>`;
          const nGate = { acc: 3, fb: 0, dep: 3, inv: 5 }[s.id];
          for (let i = 0; i < nGate; i++) o += sgn(Vg < 0 ? '−' : '+', 52 + i * 14, Vg < 0 ? '#60a5fa' : '#f87171');
          if (s.id === 'acc') [[108, 50], [108, 64], [108, 78], [108, 92], [114, 57], [114, 71], [114, 85], [122, 62], [122, 82]].forEach(([x, y]) => o += devH(x, y, 3.2));
          if (s.id === 'inv') for (let i = 0; i < 5; i++) o += devE(106, 50 + i * 14, 3.2);
          if (s.id === 'inv') o += devTx(100 + W + 10, 66, '계면의 전자 = 반전층', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#60a5fa;opacity:1' }) + devTx(100 + W + 10, 82, '그 뒤는 공핍층의 −이온', { a: 'start', st: 'font-size:10.5px;font-weight:600;opacity:.9' });
          if (s.id === 'acc') o += devTx(104, 132, '계면에 정공 축적', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#f87171;opacity:1' });
          if (s.id === 'fb') o += devTx(236, 74, '전하 없음, 밴드 평평', { a: 'middle', st: 'font-size:11px;font-weight:700;opacity:.9' });
          if (s.id === 'dep') o += devTx(100 + W + 10, 74, '정공이 밀려나고 −이온이 남음', { a: 'start', st: 'font-size:10.5px;font-weight:600;opacity:.9' });
          // ===== 아래: 에너지 밴드 =====
          const top = 156;
          // 금속(게이트): 블록 + 페르미 준위
          o += pvdR(30, Efm - 14, 40, 28, `url(#${p}Mt)`) + pvdL(`M30 ${Efm} H70`, { c: '#10b981', dash: '5 4', sw: 1.6, so: .95 });
          o += devTx(50, Efm + 26, '게이트', { a: 'middle', st: 'font-size:10px;opacity:.85' }) + devTx(50, Efm - 18, 'E_Fm', { a: 'middle', st: 'font-size:10px;font-weight:800;fill:#10b981;opacity:1' });
          // 산화막: 상자 + 전도대 경사선
          const ecs = ecB + ps; // 표면 전도대
          const oxTop = Math.min(Efm - 50, ecs - 50) - 10, oxBot = Math.max(Efm + 20, evB + ps + 20);
          o += `<rect x="${XM}" y="${oxTop}" width="${XO - XM}" height="${oxBot - oxTop}" style="fill:url(#${p}Ox);stroke:currentColor;stroke-opacity:.35;stroke-width:1"/>`;
          o += pvdL(`M${XM} ${Efm - 50} L${XO} ${ecs - 50}`, { c: 'var(--hl-accent)', sw: 1.8, so: .8 });
          // 반도체 밴드
          o += pvdL(bend(ecB), { c: 'var(--hl-accent)', sw: 2.4, so: 1 }) + pvdL(bend(evB), { sw: 2.4, so: .85 }) + pvdL(bend(eiB), { dash: '3 3', so: .45, sw: 1.2 });
          o += pvdL(`M${XO} ${Y} H${XE}`, { c: '#10b981', dash: '5 4', sw: 1.6, so: .95 });
          o += devTx(XE - 2, ecB - 8, 'E_C', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:var(--hl-accent);opacity:1' }) + devTx(XE - 2, evB + 16, 'E_V', { a: 'end', st: 'font-size:10.5px;font-weight:800;opacity:.95' }) + devTx(XE - 2, Y - 5, 'E_F', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#10b981;opacity:1' }) + devTx(XE - 2, eiB - 5, 'E_i', { a: 'end', st: 'font-size:10px;opacity:.6' });
          // 표면 전위·캐리어 표시
          if (ps > 0) {
            o += devAx(XO + 8, eiB, XO + 8, eiB + ps, 'var(--badge-fg)', .95) + devTx(XO + 14, eiB + ps + 14, 'ψ_s', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:var(--badge-fg);opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' });
          }
          if (s.id === 'inv') { for (let i = 0; i < 3; i++) o += devE(XO + 8 + i * 8, ecs + 7 - i * 1, 3.1); o += devTx(236, 306, '표면에서 E_C가 E_F에 가까워져 전자가 모임', { a: 'middle', st: 'font-size:10.5px;font-weight:600;fill:#60a5fa;opacity:1' }); o += devTx(236, 321, 'ψ_s = 2φ_F: 표면 E_i가 E_F보다 φ_F 아래', { a: 'middle', st: 'font-size:10.5px;opacity:.85' }); }
          if (s.id === 'acc') { [XO + 6, XO + 16, XO + 26].forEach(x => o += devH(x, evB + ps - 8, 3.1)); o += devTx(236, 306, '표면에서 E_V가 E_F에 가까워져 정공이 모임', { a: 'middle', st: 'font-size:10.5px;font-weight:600;fill:#f87171;opacity:1' }); }
          if (s.id === 'dep') o += devTx(236, 306, '표면 정공이 밀려나 E_V가 E_F에서 멀어짐', { a: 'middle', st: 'font-size:10.5px;font-weight:600;opacity:.9' });
          if (s.id === 'fb') o += devTx(236, 306, 'E_Fm = E_F, 밴드가 표면까지 평평', { a: 'middle', st: 'font-size:10.5px;font-weight:600;opacity:.9' });
          const cur = { acc: '용량 최대 (산화막 용량)', fb: '밴드가 표면까지 평평', dep: '용량 감소 (공핍층이 직렬로 추가)', inv: '표면이 반전 → 문턱 전압, 채널 형성' }[s.id];
          o += devTx(200, 346, cur, { a: 'middle', st: 'font-size:11px;font-weight:700;fill:var(--badge-fg);opacity:1' });
          return dgSvg('MOS 커패시터: ' + s.label, o, '0 0 400 358');
        }
      },
    });
    // MOSFET 곡선 도우미: I_D = V_ov·V − V²/2 (선형), V ≥ V_ov 이면 V_ov²/2 (포화). 단위 눈금은 호출하는 쪽에서 정한다.
    const fetId = (vov, v, lam = 0) => v < vov ? vov * v - v * v / 2 : vov * vov / 2 * (1 + lam * (v - vov));
    Object.assign(DIAGRAMS, {
      // ---------- MOSFET: 단면 + I–V ----------
      'mosfet-iv': {
        title: 'MOSFET: 채널 모양과 I–V 특성 (NMOS)',
        wide: true,
        states: [
          { id: 'off', label: '① 차단 (V_GS < V_th)', desc: '게이트 전압이 문턱 전압보다 낮으면 게이트 밑에는 공핍층만 있고 전자 채널이 없다. 소스와 드레인 사이는 n⁺–p–n⁺ 두 개의 PN 접합이 등을 맞댄 모양이라 전류가 거의 흐르지 못한다. 이 상태가 디지털 회로의 0(꺼짐)이다. 완전히 0은 아니고 서브스레숄드 누설이 조금 흐른다.' },
          { id: 'lin', label: '② 선형 (V_DS 작음)', desc: 'V_GS가 V_th를 넘으면 게이트 밑 계면에 전자가 모여 소스와 드레인을 잇는 채널이 생긴다. 드레인 전압이 작을 때는 채널이 끊김 없이 이어지고 거의 일정한 두께라서, 채널은 게이트 전압으로 저항값이 바뀌는 저항처럼 행동한다. 드레인 전류는 드레인 전압에 거의 비례한다.' },
          { id: 'sat', label: '③ 포화 (핀치오프)', desc: '드레인 전압이 커져 게이트 전압에서 문턱 전압을 뺀 값에 이르면, 드레인 끝에서 게이트와 채널 사이 전압차가 문턱 전압까지 줄어 채널 전자 농도가 0이 된다. 이 점이 핀치오프다. 전자는 채널 끝에서 드레인 쪽 공핍 영역의 강한 전계에 휩쓸려 드레인으로 넘어간다. 이때부터 드레인 전압을 더 올려도 늘어난 전압은 공핍 영역이 떠안아 전류가 거의 일정하다. 이 영역의 전류는 게이트 전압이 문턱 전압을 넘은 만큼의 제곱에 비례한다.' },
          { id: 'iv', label: '④ I_D–V_DS 곡선', desc: '게이트 전압을 단계별로 올리며 드레인 전압에 따른 전류를 그리면 곡선 묶음이 된다. 점선 포물선이 선형과 포화를 가르는 경계이다. 경계의 왼쪽에서는 전류가 드레인 전압과 함께 늘고, 오른쪽에서는 거의 평평하다. 포화 영역에서 곡선이 살짝 기울어지는 것은 채널 길이 변조 때문이며 기울기가 출력 저항을 정한다. 아날로그 증폭기는 포화 영역에서, 디지털 스위치는 차단과 선형 영역에서 쓴다.' },
          { id: 'tf', label: '⑤ I_D–V_GS 곡선', desc: '드레인 전압을 포화가 되도록 고정하고 게이트 전압을 훑으면 전달 특성이 나온다. 문턱 전압 이하에서는 전류가 지수적으로 아주 작게 흐르고(서브스레숄드), 그 위에서는 전류가 게이트 전압이 문턱 전압을 넘은 만큼의 제곱에 비례해 커진다. 곡선의 기울기(전달 컨덕턴스)가 클수록 게이트 전압이 전류를 잘 바꾼다. 실제 소자에서 문턱 전압은 전류의 제곱근을 그려 직선으로 외삽해 읽는 방법이 흔히 쓰인다.' },
        ],
        svg(s) {
          const p = 'fet';
          let o = devDefs(p);
          const st = s.id;
          // ---- 곡선 도우미 (원점 ox,oy, 단위 px) ----
          const curve = (ox, oy, ux, uy, vov, vmax, lam) => { const pts = []; for (let i = 0; i <= 60; i++) { const v = vmax * i / 60; pts.push(`${(ox + v * ux).toFixed(1)},${(oy - fetId(vov, v, lam) * uy).toFixed(1)}`); } return `M${pts.join(' L')}`; };
          const bound = (ox, oy, ux, uy, vmax) => { const pts = []; for (let v = 0; v <= vmax; v += .05) pts.push(`${(ox + v * ux).toFixed(1)},${(oy - v * v / 2 * uy).toFixed(1)}`); return `M${pts.join(' L')}`; };
          if (st === 'iv') {
            const ox = 56, oy = 300, ux = 80, uy = 52, vm = 4.0;
            o += pvdL(`M${ox} 36 V${oy} H376`, { so: .6 }) + `<path d="M${ox - 4} 42 l4 -8 l4 8" fill="currentColor" opacity=".6"/><path d="M370 ${oy - 4} l8 4 l-8 4" fill="currentColor" opacity=".6"/>`;
            o += devTx(ox + 8, 40, 'I_D', { st: 'font-size:12px;font-weight:800;opacity:1' }) + devTx(376, oy + 18, 'V_DS', { a: 'end', st: 'font-size:11px;font-weight:700;opacity:.9' });
            o += pvdL(bound(ox, oy, ux, uy, 2.9), { dash: '4 4', so: .6, sw: 1.4 });
            [[1, '#94a3b8'], [2, '#94a3b8'], [2.9, 'var(--hl-accent)']].forEach(([v, c], i) => o += pvdL(curve(ox, oy, ux, uy, v === 2.9 ? 2.9 : v, vm, .045), { c, sw: i === 2 ? 2.8 : 2.2, so: i === 2 ? 1 : .9 }));
            o += devTx(ox + 4 * ux + 2, oy - fetId(2.9, 4, .045) * uy + 4, '', {});
            [[1, 'V_GS 낮음'], [2, 'V_GS 중간'], [2.9, 'V_GS 높음']].forEach(([v, t]) => o += devTx(ox + vm * ux - 4, oy - fetId(v, vm, .045) * uy - 6, t, { a: 'end', st: 'font-size:10px;font-weight:700;opacity:.95' }));
            o += devTx(ox + 36, 66, '선형 (트라이오드)', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#60a5fa;opacity:1' }) + devTx(ox + 36, 80, '저항처럼 V_DS에 비례', { a: 'start', st: 'font-size:10px;opacity:.85' });
            o += devTx(356, 128, '포화 (평평한 구간)', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:var(--hl-accent);opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' }) + devTx(356, 142, '채널 길이 변조로 살짝 기움', { a: 'end', st: 'font-size:10px;opacity:.85;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' });
            o += devTx(ox + 2.9 * ux * .5 + 8, oy - 2.9 * 2.9 / 2 * uy * .25 + 30, '', {});
            o += devTx(ox + 2 * ux + 10, oy - 14, 'V_DS = V_GS − V_th', { a: 'start', st: 'font-size:10px;font-weight:700;opacity:.9' }) + pvdL(`M${ox + 2 * ux + 8} ${oy - 18} L${ox + 1.5 * ux} ${oy - 1.5 * 1.5 / 2 * uy}`, { so: .5, sw: 1 });
            o += devTx(200, 346, '경계 V_DS = V_GS − V_th 를 넘으면 포화', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:var(--badge-fg);opacity:1' });
            return dgSvg('MOSFET I_D–V_DS 곡선', o, '0 0 400 358');
          }
          if (st === 'tf') {
            const ox = 70, oy = 300, vt = 1.0;
            o += pvdL(`M${ox} 36 V${oy} H376`, { so: .6 }) + `<path d="M${ox - 4} 42 l4 -8 l4 8" fill="currentColor" opacity=".6"/><path d="M370 ${oy - 4} l8 4 l-8 4" fill="currentColor" opacity=".6"/>`;
            o += devTx(ox + 8, 40, 'I_D (포화)', { st: 'font-size:12px;font-weight:800;opacity:1' }) + devTx(376, oy + 18, 'V_GS', { a: 'end', st: 'font-size:11px;font-weight:700;opacity:.9' });
            const X = (v) => ox + 90 * v, Yv = (i) => oy - i * 64; // V_GS 단위 90px, 전류 단위 64px
            let d = `M${X(vt)} ${oy}`; for (let v = vt; v <= 2.9; v += .05) d += ` L${X(v).toFixed(1)} ${Yv((v - vt) ** 2).toFixed(1)}`;
            o += pvdL(d, { c: 'var(--hl-accent)', sw: 2.8, so: 1 });
            o += pvdL(`M${ox} ${oy - 1} C${X(.35)} ${oy - 1} ${X(.7)} ${oy - 3} ${X(vt)} ${oy - 4}`, { c: '#60a5fa', dash: '4 3', sw: 2, so: .95 });
            o += pvdL(`M${X(vt)} ${oy} V${oy + 7}`, { so: .75 }) + devTx(X(vt), oy + 19, 'V_th', { a: 'middle', st: 'font-size:11px;font-weight:800;opacity:1' });
            o += pvdL(`M${X(vt)} ${oy - 4} V60`, { so: .3, dash: '3 4', sw: 1 });
            o += devTx(X(.5), oy - 38, '서브스레숄드', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#60a5fa;opacity:1' }) + devTx(X(.5), oy - 25, '지수로 작은 전류', { a: 'middle', st: 'font-size:10px;opacity:.85' });
            o += devTx(ox + 24, 80, '전류는 과구동 전압의', { a: 'start', st: 'font-size:11px;font-weight:800;fill:var(--hl-accent);opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' }) + devTx(ox + 24, 95, '제곱에 비례', { a: 'start', st: 'font-size:11px;font-weight:800;fill:var(--hl-accent);opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' });
            // 접선(g_m)
            const v0 = 2.1, i0 = (v0 - vt) ** 2, sl = 2 * (v0 - vt);
            o += pvdL(`M${X(v0 - .5)} ${Yv(i0 - .5 * sl)} L${X(v0 + .45)} ${Yv(i0 + .45 * sl)}`, { c: '#10b981', sw: 1.6, so: .95, dash: '5 3' }) + `<circle cx="${X(v0)}" cy="${Yv(i0)}" r="4" fill="#10b981"/>`;
            o += devTx(X(v0) + 10, Yv(i0) + 22, '기울기 = 전달 컨덕턴스', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#10b981;opacity:1' });
            o += devTx(200, 346, 'V_th를 넘으면 전류가 제곱으로 커진다', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:var(--badge-fg);opacity:1' });
            return dgSvg('MOSFET I_D–V_GS 곡선', o, '0 0 400 358');
          }
          // ===== 단면 (차단·선형·포화) =====
          const lbl = { off: ['V_GS < V_th', '(낮음)'], lin: ['V_GS > V_th', ''], sat: ['V_GS > V_th', ''] }[st];
          const vds = { off: 'V_DS > 0', lin: 'V_DS 작음', sat: 'V_DS 충분히 큼' }[st];
          o += pvdR(30, 84, 340, 76, `url(#${p}P)`) + pvdR(30, 160, 340, 8, `url(#${p}Mt)`) + devTx(200, 178, '기판 (Body) 0 V', { a: 'middle', st: 'font-size:10px;opacity:.85' });
          // 채널 아래 공핍층
          const dep = { off: 30, lin: 26, sat: 28 }[st];
          o += `<path d="M140 84 C140 ${84 + dep} 260 ${84 + dep} 260 84 Z" style="fill:url(#${p}Dp);stroke:currentColor;stroke-opacity:.5;stroke-width:1.1;stroke-dasharray:4 3"/>` + devTx(200, 84 + dep - 4, '공핍층', { a: 'middle', st: 'font-size:10px;opacity:.85' });
          // 소스·드레인
          o += pvdR(54, 84, 86, 40, `url(#${p}N)`) + pvdR(260, 84, 86, 40, `url(#${p}N)`);
          o += `<rect x="54" y="84" width="86" height="40" style="fill:#60a5fa;fill-opacity:.12"/><rect x="260" y="84" width="86" height="40" style="fill:#60a5fa;fill-opacity:.12"/>`;
          o += devTx(97, 112, 'n⁺ 소스', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' }) + devTx(303, 112, 'n⁺ 드레인', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' });
          // 게이트 스택
          o += pvdR(140, 58, 120, 18, `url(#${p}Mt)`) + pvdR(140, 76, 120, 8, `url(#${p}Ox)`);
          o += devTx(200, 71, '게이트', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' }) + devTx(137, 81, '산화막', { a: 'end', st: 'font-size:9.5px;opacity:.7' });
          // 리드·전압 표기
          o += pvdR(78, 74, 30, 10, `url(#${p}Mt)`) + pvdR(292, 74, 30, 10, `url(#${p}Mt)`);
          o += pvdL('M93 74 V40 M307 74 V40 M200 58 V40', { sw: 1.5 });
          o += devTx(93, 32, 'S  0 V', { a: 'middle', st: 'font-size:10.5px;font-weight:800;opacity:1' }) + devTx(200, 32, 'G  ' + lbl[0], { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:var(--badge-fg);opacity:1' }) + devTx(307, 32, 'D  ' + vds.split(' ')[0] + ' ' + (vds.split(' ').slice(1).join(' ')), { a: 'middle', st: 'font-size:10px;font-weight:800;opacity:1' });
          if (st === 'off') {
            o += devTx(200, 138, '채널 없음', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:#ef4444;opacity:1' });
            o += devTx(200, 196, 'n⁺ – p – n⁺ 장벽이 그대로 남아 전류 ≈ 0', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' });
          } else {
            const poly = st === 'lin' ? '140,84 260,84 260,89 140,92' : '140,84 236,84 140,92';
            o += `<polygon points="${poly}" fill="url(#${p}Ch)" stroke="#38bdf8" stroke-width="1" stroke-opacity=".8"/>`;
            o += `<path class="dg-flow" d="M70 88 H330" style="stroke:#60a5fa;stroke-width:2.2"/>`;
            o += devAx(307, 44, 307, 58, '#f59e0b', .95) + devTx(318, 56, 'I_D', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#f59e0b;opacity:1' });
            o += devTx(168, 138, '반전층(전자 채널)', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#38bdf8;opacity:1' }) + pvdL('M168 128 V93', { c: '#38bdf8', so: .5, sw: 1 });
          }
          if (st === 'sat') {
            o += devTx(236, 152, '핀치오프', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:var(--hl-accent);opacity:1' }) + pvdL('M236 142 V89', { c: 'var(--hl-accent)', so: .8, sw: 1.2 }) + `<circle cx="236" cy="84" r="3.2" fill="var(--hl-accent)"/>`;
            o += `<rect x="236" y="84" width="24" height="16" style="fill:#a3a3a3;fill-opacity:.25;stroke:var(--hl-accent);stroke-opacity:.8;stroke-width:1;stroke-dasharray:3 2"/>`;
            o += devTx(312, 140, '채널 끝 전자가 강한 전계로', { a: 'middle', st: 'font-size:9.5px;opacity:.85' }) + devTx(312, 152, '드레인으로 휩쓸려 감', { a: 'middle', st: 'font-size:9.5px;opacity:.85' });
          }
          if (st === 'lin') o += devTx(200, 196, '채널이 소스~드레인을 잇고 저항처럼 행동', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' });
          if (st === 'sat') o += devTx(200, 196, '드레인 쪽 채널 소멸 → V_DS를 올려도 I_D ≈ 일정', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' });
          // ===== 아래: 작동점 표시 미니 I–V =====
          const ox = 60, oy = 336, ux = 76, uy = 18, vm = 4.1;
          o += pvdL(`M${ox} 214 V${oy} H372`, { so: .5, sw: 1.1 }) + devTx(372, oy - 4, 'V_DS', { a: 'end', st: 'font-size:9.5px;opacity:.8' }) + devTx(ox + 6, 222, 'I_D', { st: 'font-size:9.5px;font-weight:700;opacity:.8' });
          o += pvdL(bound(ox, oy, ux, uy, 2.9), { dash: '3 3', so: .35, sw: 1 });
          [1, 2, 2.9].forEach(v => o += pvdL(curve(ox, oy, ux, uy, v, vm, .045), { c: '#94a3b8', so: .45, sw: 1.4 }));
          if (st === 'off') {
            o += pvdL(`M${ox} ${oy - 1.5} H372`, { c: '#ef4444', sw: 2.4, so: 1 }) + `<circle cx="${ox + 130}" cy="${oy - 1.5}" r="5" fill="#ef4444"/>` + devTx(ox + 142, oy - 10, 'I_D ≈ 0', { a: 'start', st: 'font-size:10px;font-weight:800;fill:#ef4444;opacity:1' });
          } else {
            o += pvdL(curve(ox, oy, ux, uy, 2.9, vm, .045), { c: 'var(--hl-accent)', sw: 2.6, so: 1 });
            const v = st === 'lin' ? .5 : 3.3;
            o += `<circle cx="${ox + v * ux}" cy="${oy - fetId(2.9, v, .045) * uy}" r="5" fill="${st === 'lin' ? '#60a5fa' : 'var(--hl-accent)'}" stroke="#0b1220"/>`;
            o += devTx(ox + v * ux + (st === 'lin' ? 10 : -8), oy - fetId(2.9, v, .045) * uy - (st === 'lin' ? -2 : 9), '현재 작동점', { a: st === 'lin' ? 'start' : 'end', st: 'font-size:10px;font-weight:800;opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' });
          }
          return dgSvg('MOSFET: ' + s.label, o, '0 0 400 358');
        }
      },
    });
    Object.assign(DIAGRAMS, {
      // ---------- 문턱 전압: 구성 요소와 변화 요인 ----------
      'vth-build': {
        title: '문턱 전압: 구성 요소와 변화 요인',
        wide: true,
        states: [
          { id: 'sum', label: '① 구성 요소', desc: '문턱 전압은 세 덩어리의 합이다. 먼저 V_FB는 밴드를 평평하게 만드는 데 드는 전압으로, 게이트와 실리콘의 일함수 차이와 산화막 속 전하를 보정한다. 다음 2φ_F는 표면 전자 농도를 기판 정공 농도와 같게 만들 만큼 밴드를 휘는 데 필요한 표면 전위이다. 마지막 항은 그 순간 생긴 공핍층의 −전하(Q_dep)를 게이트가 맞받기 위해 산화막에 걸어야 하는 전압이다. 아래 숫자는 N_A = 10¹⁷ cm⁻³, t_ox = 5 nm, V_FB = 0으로 가정한 예이다.' },
          { id: 'dop', label: '② 기판 도핑 N_A ↑', desc: '기판 도핑을 높이면 두 항이 함께 커진다. 정공이 많아졌으니 반전을 만들려면 더 크게 휘어야 해서 표면을 뒤집는 데 필요한 전위가 커지고, 공핍층은 얇아져도 단위 면적당 −전하량은 늘어 산화막에 걸리는 전압도 커진다. 그래서 문턱 전압이 오른다. 공정에서는 채널 이온 주입으로 표면 도핑을 조절해 원하는 값을 맞춘다.' },
          { id: 'tox', label: '③ 산화막 t_ox ↑', desc: '산화막이 두꺼워지면 산화막 용량이 작아져 같은 공핍 전하를 맞받는 데 더 큰 전압이 들고, 문턱 전압이 오른다. 게이트가 채널을 쥐는 힘이 약해진다는 뜻이기도 하다. 반대로 산화막을 얇게 하면 문턱 전압과 함께 게이트 제어력이 좋아지지만 터널링 누설이 커지므로, 미세 공정에서는 유전율이 높은 High-k로 물리적으로는 두껍게, 전기적으로는 얇게 만든다.' },
          { id: 'body', label: '④ 바디 효과 (V_SB > 0)', desc: '소스 전압이 기판보다 높아지면 채널 전자 쪽 전위가 올라 반전층을 만들기가 더 어려워진다. 같은 표면 전위를 만들려면 공핍층이 더 깊어져야 하고 공핍 전하가 늘어, 문턱 전압이 오른다. 직렬로 쌓인 트랜지스터(NAND의 위쪽 등)에서 소스 전위가 떠 있는 소자의 문턱 전압이 오르는 것이 대표적인 사례이다.' },
        ],
        svg(s) {
          const p = 'vth';
          let o = devDefs(p);
          if (s.id === 'sum') {
            const x0 = 64, k = 200; // 1 V = 200 px
            const rows = [
              { y: 52, t: 'V_FB', sub: '플랫밴드 전압: 밴드를 평평하게 만드는 전압', v: 0, w: 0, note: '이상적 0 V · n⁺ 폴리 NMOS는 약 −1 V', c: '#94a3b8' },
              { y: 112, t: '2φ_F', sub: '표면을 기판 도핑만큼 반대형으로 뒤집는 휨', v: .83, w: 166, note: '≈ 0.83 V', c: '#60a5fa', start: 0 },
              { y: 172, t: 'Q_dep / C_ox', sub: '공핍 −전하를 게이트가 맞받는 산화막 전압', v: .24, w: 48, note: '≈ 0.24 V', c: '#f59e0b', start: 166 },
              { y: 232, t: 'V_th', sub: '세 항의 합', v: 1.07, w: 214, note: '≈ 1.07 V', c: 'var(--badge-fg)', start: 0 },
            ];
            rows.forEach((r, i) => {
              o += devTx(24, r.y - 12, r.t, { a: 'start', st: 'font-size:12px;font-weight:800;opacity:1' }) + devTx(24 + (r.t.length > 8 ? 100 : 46), r.y - 12, r.sub, { a: 'start', st: 'font-size:9.5px;opacity:.85' });
              o += pvdR(x0, r.y - 2, 286, 22, 'rgba(148,163,184,.08)', { so: .15, sw: .8 });
              if (r.w) o += pvdR(x0 + (r.start || 0), r.y - 2, r.w, 22, r.c, { so: .6, sw: 1 }).replace('<rect', '<rect fill-opacity=".72"');
              else o += pvdL(`M${x0} ${r.y - 4} V${r.y + 22}`, { c: '#94a3b8', sw: 3 }) ;
              o += devTx(x0 + (r.start || 0) + r.w + 8, r.y + 14, r.note, { a: 'start', st: 'font-size:10.5px;font-weight:800;opacity:1' });
            });
            o += pvdL(`M${x0 + 166} 112 V200 M${x0 + 214} 172 V258`, { so: .3, dash: '3 3', sw: 1 }) + pvdL(`M${x0} 52 V258`, { so: .3, dash: '3 3', sw: 1 });
            o += devTx(200, 292, '문턱 전압 = 출발선 맞추기 + 표면 뒤집기 + 이온 전하 받치기', { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg);opacity:1' });
            o += devTx(200, 346, 'V_FB는 게이트 재료, 나머지 두 항은 기판 도핑과 산화막이 정한다', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' });
            return dgSvg('문턱 전압 구성 요소', o, '0 0 400 358');
          }
          // ---- 위: 전/후 미니 단면 ----
          const mini = (x0, w, tox, dep, nIon, ttl, extra = '') => {
            let m = pvdR(x0, 28, w, 7, `url(#${p}Mt)`) + pvdR(x0, 35, w, tox, `url(#${p}Ox)`) + pvdR(x0, 35 + tox, w, 112 - 35 - tox, `url(#${p}P)`);
            m += `<rect x="${x0}" y="${35 + tox}" width="${w}" height="${dep}" style="fill:url(#${p}Dp);stroke:currentColor;stroke-opacity:.5;stroke-width:1;stroke-dasharray:4 3"/>`;
            const cols = Math.max(2, Math.round(nIon / 3)), rows = Math.max(1, Math.round(nIon / cols));
            for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) m += `<text class="dg-t" x="${x0 + (c + .5) * w / cols}" y="${35 + tox + (r + .75) * dep / rows}" text-anchor="middle" style="font-size:10px;font-weight:800;fill:#f87171">−</text>`;
            return m + devTx(x0 + w / 2, 128, ttl, { a: 'middle', st: 'font-size:10.5px;font-weight:800;opacity:1' }) + extra;
          };
          const ex = { dop: [[4, 46, 6, 'N_A 낮음'], [4, 30, 15, 'N_A 높음']], tox: [[4, 40, 9, 't_ox 얇음 (C_ox 큼)'], [14, 40, 9, 't_ox 두꺼움 (C_ox 작음)']], body: [[4, 34, 9, 'V_SB = 0'], [4, 56, 14, 'V_SB > 0 (공핍층 더 깊음)']] }[s.id];
          o += mini(26, 150, ...ex[0]) + mini(224, 150, ...ex[1]);
          o += devAx(184, 74, 216, 74, 'var(--hl-accent)', .95);
          const cap = { dop: '−전하량 Q_dep ∝ √N_A 증가, 2φ_F 증가', tox: 'C_ox 감소 → 같은 Q_dep에 더 큰 전압', body: 'Q_dep 증가 → 더 큰 전압' }[s.id];
          o += devTx(200, 146, cap, { a: 'middle', st: 'font-size:10px;font-weight:700;fill:var(--hl-accent);opacity:1' });
          // ---- 아래: I_D–V_GS (포화) 이동 ----
          const ox = 52, oy = 306, ux = 84, uy = 20, v1 = 1.0, v2 = { dop: 1.5, tox: 1.45, body: 1.6 }[s.id];
          o += pvdL(`M${ox} 160 V${oy} H370`, { so: .55 }) + devTx(376, oy + 4, 'V_GS', { a: 'end', st: 'font-size:10.5px;font-weight:700;opacity:.9' }) + devTx(ox + 6, 168, 'I_D', { st: 'font-size:10.5px;font-weight:700;opacity:.9' });
          const cv = (vt) => { let d = `M${ox + vt * ux} ${oy}`; for (let v = vt; v <= 3.7; v += .05) d += ` L${(ox + v * ux).toFixed(1)} ${(oy - (v - vt) ** 2 * uy).toFixed(1)}`; return d; };
          o += pvdL(cv(v1), { c: '#94a3b8', dash: '5 4', sw: 2, so: .9 }) + pvdL(cv(v2), { c: 'var(--hl-accent)', sw: 2.8, so: 1 });
          o += pvdL(`M${ox + v1 * ux} ${oy} V${oy + 6}`, { so: .7 }) + devTx(ox + v1 * ux, oy + 15, 'V_th 전', { a: 'middle', st: 'font-size:10px;opacity:.85' }) + pvdL(`M${ox + v2 * ux} ${oy} V${oy + 6}`, { c: 'var(--hl-accent)', so: .9 }) + devTx(ox + v2 * ux + 14, oy + 15, 'V_th 후', { a: 'middle', st: 'font-size:10px;font-weight:800;fill:var(--hl-accent);opacity:1' });
          const lv = 3, my = oy - lv * uy, xa = ox + (v1 + Math.sqrt(lv)) * ux, xb = ox + (v2 + Math.sqrt(lv)) * ux; // 같은 전류 수준에서 두 곡선 사이의 간격
          o += devAx(xa + 3, my, xb - 3, my, 'var(--hl-accent)', .95) + devTx(xa - 6, my + 4, '오른쪽으로 이동', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:var(--hl-accent);opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' });
          o += devTx(200, 346, '같은 V_GS에서 전류가 줄어든다 = 켜기가 더 어려워진다', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' });
          return dgSvg('문턱 전압: ' + s.label, o, '0 0 400 358');
        }
      },
    });
    Object.assign(DIAGRAMS, {
      // ---------- PN 접합: 형성 과정과 전하·전계·전위 분포 ----------
      'pn-build': {
        title: 'PN 접합: 형성 과정과 전하·전계·전위 분포',
        wide: true,
        states: [
          { id: 'sep', label: '① 접촉 전', desc: 'p형 반도체는 정공이 많고, n형 반도체는 전자가 많다. 각각의 덩어리 안에서는 움직이는 캐리어의 전하를 도핑으로 박혀 있는 이온(p형은 −, n형은 +)이 정확히 상쇄하므로 전기적으로 중성이다. 두 덩어리를 붙이면 접합면을 사이에 두고 정공과 전자의 농도가 극단적으로 달라진다.' },
          { id: 'dif', label: '② 확산', desc: '붙이는 순간 농도가 높은 쪽에서 낮은 쪽으로 캐리어가 퍼진다. p쪽 정공은 n쪽으로, n쪽 전자는 p쪽으로 건너가고, 건너간 캐리어는 그곳의 다수 캐리어와 만나 재결합해 사라진다. 이것이 확산 전류이다.' },
          { id: 'eq', label: '③ 평형', desc: '접합면 근처의 캐리어가 사라지면 그 자리에 도핑 이온만 남는다. p쪽에는 −이온, n쪽에는 +이온이 드러나 공핍층(depletion region)이 되고, 이 전하 쌍이 n쪽에서 p쪽을 향하는 내부 전계를 만든다. 전계는 정공을 p쪽으로, 전자를 n쪽으로 되돌리는 드리프트 전류를 일으킨다. 확산이 커질수록 전계도 커지다가 두 전류가 같아지는 순간 더 이상 변하지 않는다. 이것이 열평형이며 순 전류는 0이다.' },
          { id: 'prof', label: '④ 분포', desc: '평형 상태의 공핍층을 위치에 따라 그려 보면 세 그래프가 서로 이어진다. 전하 밀도는 p쪽에서 음, n쪽에서 양인 직사각형 모양이다. 이를 한 번 적분하면 전계가 되어 접합면에서 최대인 삼각형이 되고, 전계를 한 번 더 적분하면 전위가 되어 p쪽에서 n쪽으로 내장 전위만큼 올라가는 S자 곡선이 된다.' },
        ],
        svg(s) {
          const p = 'pnf', st = s.id;
          let o = devDefs(p);
          const J = 200, X1 = 36, X2 = 364;
          const hole = (x, y) => devH(x, y, 4), elec = (x, y) => devE(x, y, 4);
          const ion = (x, y, sg) => `<text class="dg-t" data-fit-done="1" x="${x}" y="${y + 4}" text-anchor="middle" style="font-size:12px;font-weight:700;fill:${sg === '−' ? '#ef4444' : '#2563eb'};opacity:.85">${sg}</text>`;
          const legend = (ly = 346) => {
            let l = hole(44, ly) + devTx(54, ly + 4, '정공', { st: 'font-size:10px;opacity:.9' }) + elec(100, ly) + devTx(110, ly + 4, '전자', { st: 'font-size:10px;opacity:.9' });
            l += ion(156, ly, '−') + devTx(165, ly + 4, '고정 −이온(억셉터)', { st: 'font-size:10px;opacity:.9' }) + ion(280, ly, '+') + devTx(289, ly + 4, '고정 +이온(도너)', { st: 'font-size:10px;opacity:.9' });
            return l;
          };
          if (st !== 'prof') {
            const gapW = st === 'sep' ? 9 : 0, wd = st === 'eq' ? 27 : 0;
            const yT = 56, h = 112;
            o += pvdR(X1, yT, J - gapW - X1, h, `url(#${p}P)`) + pvdR(J + gapW, yT, X2 - J - gapW, h, `url(#${p}N)`);
            if (st === 'eq') o += `<rect x="${J - wd}" y="${yT}" width="${2 * wd}" height="${h}" style="fill:#94a3b8;fill-opacity:.3;stroke:currentColor;stroke-opacity:.55;stroke-dasharray:4 3;stroke-width:1.1"/>`;
            o += devTx(110, yT - 8, 'p형', { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:#ef4444;opacity:1' }) + devTx(290, yT - 8, 'n형', { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:#2563eb;opacity:1' });
            const ys = [78, 112, 146], xp = [60, 96, 132, 168], xn = [232, 268, 304, 340];
            ys.forEach((y, r) => {
              xp.forEach((x, c) => { const out = st === 'eq' && x > J - wd - 6; if (!out) o += hole(x, y); o += ion(x + 17, y + (r % 2 ? -10 : 10) * 0, '−'); });
              xn.forEach((x) => { const out = st === 'eq' && x < J + wd + 6; if (!out) o += elec(x, y); o += ion(x - 17, y, '+'); });
            });
            if (st === 'eq') {
              // 공핍층 안의 이온만 남김(위에서 그린 −/+ 중 공핍 안쪽은 진하게)
              [78, 112, 146].forEach((y) => { o += ion(J - 20, y, '−') + ion(J - 9, y, '−') + ion(J + 9, y, '+') + ion(J + 20, y, '+'); });
              o += devAx(J + 17, 98, J - 17, 98, '#16a34a', 1) + devTx(J, 91, 'E', { a: 'middle', st: 'font-size:12px;font-weight:800;fill:#16a34a;opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' });
              o += pvdL(`M${J - wd} ${yT + h + 6} V${yT + h + 12} H${J + wd} V${yT + h + 6}`, { so: .6 }) + devTx(J, yT + h + 25, '공핍층', { a: 'middle', st: 'font-size:10.5px;font-weight:800;opacity:.95' });
            }
            if (st === 'sep') {
              o += devTx(110, 192, '다수 캐리어: 정공', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' }) + devTx(110, 206, '고정 이온: − (억셉터)', { a: 'middle', st: 'font-size:10px;opacity:.85' });
              o += devTx(290, 192, '다수 캐리어: 전자', { a: 'middle', st: 'font-size:10.5px;font-weight:700;opacity:.95' }) + devTx(290, 206, '고정 이온: + (도너)', { a: 'middle', st: 'font-size:10px;opacity:.85' });
              o += devTx(200, 242, '각 덩어리는 전기적으로 중성', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:var(--badge-fg);opacity:1' });
              o += devTx(200, 262, '붙이면 접합면 양쪽의 캐리어 농도가 극단적으로 다르다', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
            }
            if (st === 'dif') {
              o += devAx(150, 98, 252, 98, '#ef4444', .95) + devTx(152, 93, '정공 확산', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#ef4444;opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' });
              o += devAx(250, 130, 148, 130, '#2563eb', .95) + devTx(248, 125, '전자 확산', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#2563eb;opacity:1;paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px' });
              o += `<circle cx="${J}" cy="112" r="14" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="3 3"/>` + devTx(J, 192, '접합면에서 만나 재결합', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#b45309;opacity:1' });
              o += pvdL(`M${J} 127 V180`, { c: '#f59e0b', so: .6, sw: 1 });
              o += devTx(200, 242, '농도가 높은 쪽 → 낮은 쪽으로 퍼진다', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:var(--badge-fg);opacity:1' });
              o += devTx(200, 262, '건너간 캐리어는 반대편의 다수 캐리어와 만나 사라진다', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
            }
            if (st === 'eq') {
              const r = (y, t, dir, c) => devTx(70, y + 4, t, { a: 'start', st: `font-size:10.5px;font-weight:800;fill:${c};opacity:1` });
              o += pvdR(52, 206, 296, 98, 'transparent', { rx: 8, so: .3 });
              o += devTx(64, 226, '확산 (농도 차)', { st: 'font-size:10.5px;font-weight:800;opacity:.95' }) + devTx(176, 226, '정공', { st: 'font-size:10px;fill:#ef4444;opacity:1;font-weight:700' }) + devAx(204, 222, 242, 222, '#ef4444', .95) + devTx(262, 226, '전자', { st: 'font-size:10px;fill:#2563eb;opacity:1;font-weight:700' }) + devAx(336, 222, 298, 222, '#2563eb', .95);
              o += devTx(64, 254, '드리프트 (전계)', { st: 'font-size:10.5px;font-weight:800;opacity:.95' }) + devTx(176, 254, '정공', { st: 'font-size:10px;fill:#ef4444;opacity:1;font-weight:700' }) + devAx(242, 250, 204, 250, '#ef4444', .95) + devTx(262, 254, '전자', { st: 'font-size:10px;fill:#2563eb;opacity:1;font-weight:700' }) + devAx(298, 250, 336, 250, '#2563eb', .95);
              o += pvdL('M64 266 H336', { so: .35, sw: 1 });
              o += devTx(200, 286, '두 전류가 같아져 순 전류 = 0 (평형)', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:var(--badge-fg);opacity:1' });
            }
            o += st === 'eq' ? legend() : legend(300);
            return dgSvg('PN 접합 형성 과정', o, st === 'eq' ? '0 0 400 358' : '0 0 400 316');
          }
          // ===== ④ 분포: 단면 + ρ, E, V =====
          const L = 174, R = 226;
          o += pvdR(X1, 22, J - X1, 36, `url(#${p}P)`) + pvdR(J, 22, X2 - J, 36, `url(#${p}N)`);
          o += `<rect x="${L}" y="22" width="${R - L}" height="36" style="fill:#94a3b8;fill-opacity:.35;stroke:currentColor;stroke-opacity:.55;stroke-dasharray:4 3;stroke-width:1.1"/>`;
          o += devTx(100, 44, 'p형', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:#ef4444;opacity:1' }) + devTx(300, 44, 'n형', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:#2563eb;opacity:1' });
          o += pvdL(`M${L} 62 V336 M${J} 62 V336 M${R} 62 V336`, { so: .3, dash: '3 4', sw: 1 });
          // ρ
          const z1 = 112;
          o += devTx(44, 80, '전하 밀도 ρ', { st: 'font-size:10.5px;font-weight:800;opacity:.95' }) + pvdL(`M44 ${z1} H360`, { so: .55 });
          o += `<rect x="${L}" y="${z1}" width="${J - L}" height="28" style="fill:#ef4444;fill-opacity:.55"/><rect x="${J}" y="${z1 - 28}" width="${R - J}" height="28" style="fill:#2563eb;fill-opacity:.55"/>`;
          o += devTx(L - 6, z1 + 22, '−qN_A (p쪽 −이온)', { a: 'end', st: 'font-size:10px;font-weight:700;fill:#ef4444;opacity:1' }) + devTx(R + 6, z1 - 12, '+qN_D (n쪽 +이온)', { a: 'start', st: 'font-size:10px;font-weight:700;fill:#2563eb;opacity:1' });
          // E
          const z2 = 178;
          o += devTx(44, 168, '전계 E', { st: 'font-size:10.5px;font-weight:800;opacity:.95' }) + pvdL(`M44 ${z2} H360`, { so: .55 });
          o += `<path d="M${L} ${z2} L${J} ${z2 + 52} L${R} ${z2} Z" style="fill:#16a34a;fill-opacity:.4;stroke:#16a34a;stroke-width:1.6"/>`;
          o += devTx(R + 8, z2 + 40, '접합면에서 최대', { a: 'start', st: 'font-size:10px;font-weight:700;fill:#16a34a;opacity:1' }) + devTx(L - 6, z2 + 18, '방향: n → p', { a: 'end', st: 'font-size:10px;opacity:.85' });
          // V
          const yLo = 322, yHi = 272;
          o += devTx(44, 262, '전위 V', { st: 'font-size:10.5px;font-weight:800;opacity:.95' });
          o += `<path d="M44 ${yLo} H${L} Q${(L + J) / 2} ${yLo} ${J} ${(yLo + yHi) / 2} Q${(J + R) / 2} ${yHi} ${R} ${yHi} H360" style="fill:none;stroke:var(--hl-accent);stroke-width:2.6"/>`;
          o += pvdL(`M296 ${yLo} H330 M296 ${yHi} H330`, { so: .4, dash: '3 3', sw: 1 }) + devAx(313, yLo - 2, 313, yHi + 2, 'currentColor', .8) + devAx(313, yHi + 2, 313, yLo - 2, 'currentColor', .8);
          o += devTx(318, (yLo + yHi) / 2 + 4, 'V_bi', { a: 'start', st: 'font-size:11px;font-weight:800;opacity:1' });
          o += devTx(L, 346, '−x_p', { a: 'middle', st: 'font-size:10px;font-weight:700;opacity:.9' }) + devTx(J, 346, '0', { a: 'middle', st: 'font-size:10px;font-weight:700;opacity:.9' }) + devTx(R, 346, 'x_n', { a: 'middle', st: 'font-size:10px;font-weight:700;opacity:.9' });
          return dgSvg('PN 접합의 전하·전계·전위 분포', o, '0 0 400 358');
        },
      },
    });
    Object.assign(DIAGRAMS, {
      // ---------- MOS 구조: 적층, 전압 분배, 전하 균형 ----------
      'mos-split': {
        title: 'MOS 구조: 게이트 전압과 전하의 분배',
        wide: true,
        states: [
          { id: 'stack', label: '① 적층 구조', desc: 'MOS는 이름이 곧 적층 순서이다. 위에서부터 금속(Metal, 요즘은 도핑한 폴리실리콘이나 금속 게이트), 산화막(Oxide, 절연체), 반도체(Semiconductor, 실리콘 기판)이다. 게이트와 기판이 전극이 되고 그 사이에 절연체가 끼어 있으므로 평행판 커패시터와 같은 구조이다. 산화막은 전류를 막고 전계만 전달한다.' },
          { id: 'split', label: '② 전압 분배', desc: '게이트에 건 전압은 산화막과 반도체 표면이 나눠 갖는다. 산화막에는 전하가 거의 없으므로 전위가 직선으로 떨어지고(V_ox), 반도체 안에서는 공핍층 전하 때문에 곡선으로 떨어진다. 반도체 표면과 기판 깊은 곳의 전위차가 표면 전위 ψ_s이다. 이상적인 경우 게이트 전압은 산화막 전압과 표면 전위를 더한 값이다.' },
          { id: 'charge', label: '③ 전하 균형', desc: '게이트에 +전하가 쌓이면 구조 전체가 중성이어야 하므로 반도체에는 같은 양의 −전하가 생긴다. 이 −전하는 공핍층의 −이온과 표면에 모인 전자(반전층)로 이루어진다. 게이트 전압이 문턱 전압보다 낮으면 대부분을 공핍층 전하가 맡고, 문턱 전압을 넘으면 늘어나는 전하는 거의 반전층 전자가 맡는다.' },
        ],
        svg(s) {
          const p = 'mss', st = s.id;
          let o = devDefs(p);
          const gy = 40, oy = 78, sy = 106, by = 252; // 게이트 / 산화막 / 기판 / 하단
          const x0 = st === 'stack' ? 96 : 44, w = st === 'stack' ? 150 : 92;
          o += pvdR(x0, gy, w, oy - gy, `url(#${p}Mt)`) + pvdR(x0, oy, w, sy - oy, `url(#${p}Ox)`) + pvdR(x0, sy, w, by - sy, `url(#${p}P)`) + pvdR(x0, by, w, 12, `url(#${p}Mt)`);
          const cx = x0 + w / 2;
          o += devTx(cx, gy + 22, '게이트', { a: 'middle', st: 'font-size:10.5px;font-weight:800;opacity:.95' });
          o += devTx(cx, oy + 17, '산화막', { a: 'middle', st: 'font-size:10px;font-weight:700;opacity:.9' });
          if (st !== 'charge') o += devTx(cx, sy + 40, 'p형 실리콘', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#ef4444;opacity:1' }) + devTx(cx, sy + 54, '기판', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#ef4444;opacity:1' });
          if (st === 'stack') {
            // 전압원 배선
            o += pvdL(`M${x0} ${gy + 14} H60 V258 H${x0}`, { sw: 1.5, so: .8 });
            o += `<circle cx="60" cy="150" r="13" fill="var(--tbl-bg)" stroke="currentColor" stroke-opacity=".8" stroke-width="1.5"/>` + devTx(60, 148, '+', { a: 'middle', st: 'font-size:11px;font-weight:800;opacity:1' }) + devTx(60, 160, '−', { a: 'middle', st: 'font-size:11px;font-weight:800;opacity:1' });
            o += devTx(46, 126, 'V_G', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:var(--badge-fg);opacity:1' });
            // 오른쪽 해설
            const call = (y, t1, t2, py) => pvdL(`M${x0 + w + 4} ${py} L${x0 + w + 24} ${y - 4}`, { so: .45, sw: 1 }) + devTx(x0 + w + 28, y, t1, { st: 'font-size:10.5px;font-weight:800;opacity:.95' }) + (t2 ? devTx(x0 + w + 28, y + 13, t2, { st: 'font-size:10px;opacity:.85' }) : '');
            o += call(gy + 14, '게이트 전극', '폴리실리콘 또는 금속', gy + 14);
            o += call(oy + 16, '게이트 산화막', '절연체: 전류 차단', oy + 14);
            o += call(sy + 40, '반도체 기판', '', sy + 40);
            o += call(by + 10, '기판 접점', '(바디, 기준 0 V)', by + 6);
            o += devTx(200, 300, '전극 둘 + 사이의 절연체 = 커패시터 구조', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:var(--badge-fg);opacity:1' });
            o += devTx(200, 320, 'M – O – S 는 위에서 아래로 쌓은 순서', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
            return dgSvg('MOS 구조 적층도', o, '0 0 400 340');
          }
          // 공통: 오른쪽 그래프
          const ax = 176, arrowTop = 40;
          if (st === 'split') {
            const xB = 196, xS = 268, xG = 356; // 기판 전위 0, 표면 ψ_s, 게이트 V_G
            o += pvdL(`M${xB} 34 V${by}`, { so: .5 }) + devTx(xB, 30, '전위', { a: 'middle', st: 'font-size:10px;font-weight:800;opacity:.9' });
            // 곡선
            o += `<path d="M${xG} ${gy} V${oy} L${xS} ${sy} Q${xB} ${sy + 44} ${xB} ${sy + 88} V${by}" style="fill:none;stroke:var(--hl-accent);stroke-width:2.8"/>`;
            o += pvdL(`M${xG} ${oy} V${oy + 8}`, { so: 0 });
            // 치수
            o += devAx(xB + 2, 70, xG - 2, 70, 'currentColor', .0) + pvdL(`M${xB} 62 V70 M${xG} 62 V${gy}`, { so: .4, sw: 1 });
            o += devAx(xB + 2, 60, xG - 2, 60, 'currentColor', .85) + devAx(xG - 2, 60, xB + 2, 60, 'currentColor', .85) + devTx((xB + xG) / 2, 54, 'V_G (게이트 전압)', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:var(--badge-fg);opacity:1' });
            o += devAx(xS + 2, 92, xG - 2, 92, '#8b5cf6', .95) + devAx(xG - 2, 92, xS + 2, 92, '#8b5cf6', .95) + devTx((xS + xG) / 2, 86, 'V_ox', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:#8b5cf6;opacity:1' });
            o += devAx(xB + 2, 150, xS - 2, 150, '#10b981', .95) + devAx(xS - 2, 150, xB + 2, 150, '#10b981', .95) + devTx(250, 144, 'ψ_s', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:#10b981;opacity:1' });
            o += pvdL(`M${xS} ${sy} V150`, { so: .35, sw: 1, dash: '3 3' });
            o += devTx(396, oy + 46, '산화막: 직선으로 강하', { a: 'end', st: 'font-size:10px;font-weight:700;fill:#8b5cf6;opacity:1' }) + devTx(396, oy + 59, '(전하가 거의 없음)', { a: 'end', st: 'font-size:10px;opacity:.85' });
            o += devTx(xS + 16, sy + 76, '반도체: 곡선으로 강하', { a: 'start', st: 'font-size:10px;font-weight:700;fill:#10b981;opacity:1' }) + devTx(xS + 16, sy + 89, '(공핍층 이온의 전하)', { a: 'start', st: 'font-size:10px;opacity:.85' });
            o += devTx(200, 300, 'V_G = V_ox + ψ_s', { a: 'middle', st: 'font-size:12.5px;font-weight:800;fill:var(--badge-fg);opacity:1' });
            o += devTx(200, 320, 'ψ_s가 충분히 커지면(약 2φ_F) 표면이 반전된다', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
            return dgSvg('MOS 전압 분배', o, '0 0 400 340');
          }
          // 전하 균형
          // 왼쪽 스택에 전하 표기
          for (let i = 0; i < 4; i++) o += devTx(x0 + 14 + i * 21, gy + 38, '+', { a: 'middle', st: 'font-size:13px;font-weight:800;fill:#b45309;opacity:1' });
          for (let i = 0; i < 4; i++) o += devE(x0 + 12 + i * 22, sy + 9, 3.6);
          const dx = x0 + 6;
          o += `<rect x="${x0}" y="${sy + 15}" width="${w}" height="62" style="fill:#94a3b8;fill-opacity:.28;stroke:currentColor;stroke-opacity:.5;stroke-dasharray:4 3;stroke-width:1.1"/>`;
          for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) o += devTx(x0 + 18 + i * 28, sy + 40 + j * 22, '−', { a: 'middle', st: 'font-size:13px;font-weight:800;fill:#ef4444;opacity:1' });
          o += devTx(cx, sy + 100, 'p형 기판', { a: 'middle', st: 'font-size:10px;opacity:.75' });
          // 오른쪽: 전하 장부
          const bx = 170, bw = 190;
          o += devTx(bx, 52, '전하의 균형 (단위 면적당)', { st: 'font-size:11px;font-weight:800;opacity:.95' });
          const QG = 150, Qn = 50;
          o += pvdR(bx, 70, QG, 28, '#f59e0b', { so: .8, rx: 3 }) + devTx(bx + QG / 2, 89, '+Q_G (게이트)', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#0b1220;opacity:1' });
          o += devTx(bx + QG + 8, 89, '=', { st: 'font-size:13px;font-weight:800;opacity:.9' });
          o += pvdR(bx, 116, QG - Qn, 28, '#ef4444', { so: .8, rx: 3 }) + pvdR(bx + QG - Qn, 116, Qn, 28, '#60a5fa', { so: .8, rx: 3 });
          o += devTx(bx + (QG - Qn) / 2, 135, '−Q_dep', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#0b1220;opacity:1' }) + devTx(bx + QG - Qn / 2, 135, '−Q_n', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#0b1220;opacity:1' });
          o += devTx(bx + (QG - Qn) / 2, 160, '공핍층 이온', { a: 'middle', st: 'font-size:10px;opacity:.9' }) + devTx(bx + QG - Qn / 2, 160, '반전층', { a: 'middle', st: 'font-size:10px;opacity:.9' }) + devTx(bx + QG - Qn / 2, 172, '전자', { a: 'middle', st: 'font-size:10px;opacity:.9' });
          o += pvdL(`M${bx + QG} 100 V114`, { so: .5, sw: 1, dash: '3 3' }) + pvdL(`M${bx} 100 V114`, { so: .5, sw: 1, dash: '3 3' });
          o += devTx(bx, 208, 'V_G < V_T:', { st: 'font-size:10.5px;font-weight:800;opacity:.95' }) + devTx(bx + 62, 208, '공핍층 이온이 대부분을 맞받는다', { st: 'font-size:10px;opacity:.9' });
          o += devTx(bx, 226, 'V_G > V_T:', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb;opacity:1' }) + devTx(bx + 62, 226, '늘어나는 전하는 거의 전자(반전층)', { st: 'font-size:10px;opacity:.9' });
          o += devTx(200, 300, '게이트 +전하 = 반도체 −전하 (이온 + 전자)', { a: 'middle', st: 'font-size:12.5px;font-weight:800;fill:var(--badge-fg);opacity:1' });
          o += devTx(200, 320, '전체 구조는 전기적으로 중성이다', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
          return dgSvg('MOS 전하 균형', o, '0 0 400 340');
        },
      },
    });
    Object.assign(DIAGRAMS, {
      // ---------- MOSFET 구조: 단면, 평면(W·L), NMOS/PMOS, 스위치 모델 ----------
      'mosfet-struct': {
        title: 'MOSFET의 구조: 단자, 채널 길이와 폭, NMOS와 PMOS',
        wide: true,
        states: [
          { id: 'sec', label: '① 단면 구조 (NMOS)', desc: 'p형 실리콘 기판(바디) 위에 게이트 산화막과 게이트 전극이 올라가 있고, 게이트 양쪽 기판 안에 n⁺로 진하게 도핑한 소스와 드레인이 있다. 게이트 아래 소스와 드레인 사이의 영역이 채널 영역이다. 단자는 게이트, 소스, 드레인, 기판(바디) 네 개이다. 옆의 소자와는 산화막으로 채운 소자 분리(STI) 구조로 전기적으로 떼어 놓는다.' },
          { id: 'top', label: '② 위에서 본 구조 (W, L)', desc: '위에서 보면 활성 영역(소스·드레인이 있는 영역)을 게이트 띠가 가로지른다. 전류가 흐르는 방향의 게이트 폭이 채널 길이 L이고, 전류 방향에 수직인 폭이 채널 폭 W이다. 전류는 넓을수록(W) 많이 흐르고 길수록(L) 적게 흐르므로 W/L이 설계자가 정하는 가장 직접적인 변수이다.' },
          { id: 'pair', label: '③ NMOS와 PMOS', desc: 'NMOS는 p형 기판에 n⁺ 소스·드레인을 만들고 채널을 흐르는 캐리어는 전자이다. PMOS는 n형 영역(N웰) 안에 p⁺ 소스·드레인을 만들고 캐리어는 정공이다. NMOS는 게이트 전압이 소스보다 충분히 높을 때, PMOS는 충분히 낮을 때 채널이 생긴다. 같은 기판 위에 N웰을 만들어 PMOS를 함께 두면 CMOS 회로가 된다.' },
          { id: 'sym', label: '④ 회로 기호와 스위치 모델', desc: '회로도에서는 NMOS를 게이트·드레인·소스가 달린 기호로 그린다. 디지털 회로에서는 게이트 전압이 낮으면 열린 스위치, 높으면 작은 저항(켜짐 저항)을 가진 닫힌 스위치로 단순화해 쓴다. 이 두 상태가 논리 0과 1을 만드는 바탕이다.' },
        ],
        svg(s) {
          const p = 'mst', st = s.id;
          let o = devDefs(p);
          const t11 = (x, y, t, a = 'middle', w = 700, c = '') => devTx(x, y, t, { a, st: `font-size:10.5px;font-weight:${w};opacity:1;${c ? 'fill:' + c + ';' : ''}` });
          const halo = ';paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px';
          // 한 개의 트랜지스터 단면을 그린다
          const xsec = (x0, y0, w, h, kind, o2 = {}) => {
            const n = kind === 'n', ch = n ? '#60a5fa' : '#f87171';
            let r = '';
            const sd = w * .26, sdh = h * .38, gx = x0 + w * .3, gw = w * .4;
            r += pvdR(x0, y0, w, h, n ? `url(#${p}P)` : `url(#${p}N)`);
            r += pvdR(x0 + w * .08, y0, sd, sdh, n ? `url(#${p}N)` : `url(#${p}P)`) + pvdR(x0 + w * (.92 - .26), y0, sd, sdh, n ? `url(#${p}N)` : `url(#${p}P)`);
            r += `<rect x="${x0 + w * .08}" y="${y0}" width="${sd}" height="${sdh}" style="fill:${n ? '#60a5fa' : '#f87171'};fill-opacity:.16"/><rect x="${x0 + w * .66}" y="${y0}" width="${sd}" height="${sdh}" style="fill:${n ? '#60a5fa' : '#f87171'};fill-opacity:.16"/>`;
            r += pvdR(gx, y0 - 8, gw, 8, `url(#${p}Ox)`) + pvdR(gx, y0 - 8 - h * .2, gw, h * .2, `url(#${p}Mt)`);
            if (o2.chan) r += `<path d="M${gx} ${y0 + 2} H${gx + gw}" style="stroke:${ch};stroke-width:3;stroke-dasharray:5 3;stroke-opacity:.95"/>`;
            return r;
          };
          if (st === 'sec') {
            const x0 = 30, y0 = 140, w = 340, h = 112;
            // 소자 분리
            o += pvdR(x0, y0, w, h, `url(#${p}P)`);
            o += `<rect x="${x0}" y="${y0}" width="40" height="50" style="fill:#94a3b8;fill-opacity:.45;stroke:currentColor;stroke-opacity:.5;stroke-width:1.1"/><rect x="${x0 + w - 40}" y="${y0}" width="40" height="50" style="fill:#94a3b8;fill-opacity:.45;stroke:currentColor;stroke-opacity:.5;stroke-width:1.1"/>`;
            o += t11(50, y0 + 30, 'STI', 'middle', 700) + t11(350, y0 + 30, 'STI', 'middle', 700);
            o += pvdR(84, y0, 70, 42, `url(#${p}N)`) + pvdR(246, y0, 70, 42, `url(#${p}N)`);
            o += `<rect x="84" y="${y0}" width="70" height="42" style="fill:#60a5fa;fill-opacity:.16"/><rect x="246" y="${y0}" width="70" height="42" style="fill:#60a5fa;fill-opacity:.16"/>`;
            o += t11(119, y0 + 26, 'n⁺ 소스') + t11(281, y0 + 26, 'n⁺ 드레인');
            // 게이트 스택
            o += pvdR(154, y0 - 8, 92, 8, `url(#${p}Ox)`) + pvdR(154, y0 - 34, 92, 26, `url(#${p}Mt)`);
            o += pvdR(148, y0 - 34, 6, 34, '#94a3b8', { so: .5 }) + pvdR(246, y0 - 34, 6, 34, '#94a3b8', { so: .5 });
            o += t11(200, y0 - 16, '게이트 전극');
            // 접점과 배선
            o += pvdR(104, y0 - 12, 30, 12, `url(#${p}Mt)`) + pvdR(266, y0 - 12, 30, 12, `url(#${p}Mt)`);
            o += pvdL(`M119 ${y0 - 12} V62 M281 ${y0 - 12} V62 M200 ${y0 - 34} V62`, { sw: 1.6, so: .85 });
            o += devTx(119, 52, 'S 소스', { a: 'middle', st: 'font-size:11px;font-weight:800;opacity:1' }) + devTx(200, 52, 'G 게이트', { a: 'middle', st: 'font-size:11px;font-weight:800;fill:var(--badge-fg);opacity:1' }) + devTx(281, 52, 'D 드레인', { a: 'middle', st: 'font-size:11px;font-weight:800;opacity:1' });
            // 채널 영역 표시
            o += `<rect x="154" y="${y0}" width="92" height="34" style="fill:none;stroke:#38bdf8;stroke-width:1.6;stroke-dasharray:5 3"/>`;
            o += t11(200, y0 + 22, '채널 영역', 'middle', 800, '#0284c7');
            o += devAx(154, y0 + 50, 246, y0 + 50, 'currentColor', .85) + devAx(246, y0 + 50, 154, y0 + 50, 'currentColor', .85) + t11(200, y0 + 64, 'L (채널 길이)', 'middle', 800);
            o += t11(200, y0 + 96, 'p형 기판 (바디)', 'middle', 800, '#ef4444');
            o += pvdR(150, y0 + h, 100, 8, `url(#${p}Mt)`) + pvdL(`M200 ${y0 + h + 8} V${y0 + h + 18}`, { sw: 1.6, so: .85 }) + devTx(200, y0 + h + 30, 'B 기판 단자', { a: 'middle', st: 'font-size:11px;font-weight:800;opacity:1' });
            o += t11(200, 322, '단자 4개 : 게이트 · 소스 · 드레인 · 기판', 'middle', 800, 'var(--badge-fg)');
            return dgSvg('MOSFET 단면 구조', o, '0 0 400 340');
          }
          if (st === 'top') {
            const ax0 = 64, ax1 = 336, ay0 = 96, ay1 = 232;
            o += pvdR(30, 78, 340, 172, `url(#${p}Dp)`);
            o += t11(200, 270, '바깥은 소자 분리(STI) 산화막', 'middle', 600);
            o += pvdR(ax0, ay0, ax1 - ax0, ay1 - ay0, `url(#${p}N)`);
            o += `<rect x="${ax0}" y="${ay0}" width="${ax1 - ax0}" height="${ay1 - ay0}" style="fill:#60a5fa;fill-opacity:.14"/>`;
            o += pvdR(170, 76, 60, 176, `url(#${p}Mt)`);
            o += t11(200, 118, '게이트', 'middle', 800);
            o += t11(116, 130, '소스', 'middle', 800) + t11(284, 130, '드레인', 'middle', 800);
            o += t11(116, 146, 'n⁺', 'middle', 600) + t11(284, 146, 'n⁺', 'middle', 600);
            o += devAx(86, 170, 170, 170, '#f59e0b', 1) + devAx(230, 170, 314, 170, '#f59e0b', 1) + `<path d="M170 170 H230" style="stroke:#f59e0b;stroke-width:2;stroke-dasharray:4 3"/>`;
            o += t11(200, 190, '전류 방향', 'middle', 800, '#b45309') + `<text class="dg-t" data-fit-done="1" x="200" y="204" text-anchor="middle" style="font-size:9.5px;opacity:.85">(게이트 아래가 채널)</text>`;
            // 치수
            o += devAx(170, 62, 230, 62, 'currentColor', .85) + devAx(230, 62, 170, 62, 'currentColor', .85) + t11(240, 66, 'L 채널 길이', 'start', 800);
            o += devAx(350, ay0, 350, ay1, 'currentColor', .85) + devAx(350, ay1, 350, ay0, 'currentColor', .85);
            o += `<text class="dg-t" data-fit-done="1" x="356" y="164" text-anchor="start" style="font-size:10.5px;font-weight:800">W</text>`;
            o += pvdL(`M336 ${ay0} H356 M336 ${ay1} H356`, { so: .4, sw: 1 });
            o += t11(200, 300, '전류는 W에 비례하고 L에 반비례', 'middle', 800, 'var(--badge-fg)');
            o += t11(200, 320, 'W = 전류가 지나는 통로의 폭, L = 지나야 하는 거리', 'middle', 600);
            return dgSvg('MOSFET 평면 구조', o, '0 0 400 340');
          }
          if (st === 'pair') {
            o += xsec(20, 98, 170, 78, 'n', { chan: true }) + xsec(210, 98, 170, 78, 'p', { chan: true });
            // PMOS는 N웰: 바깥에 웰 윤곽 표시
            o += t11(105, 64, 'NMOS', 'middle', 800, '#2563eb') + t11(295, 64, 'PMOS', 'middle', 800, '#ef4444');
            o += t11(105, 192, 'p형 기판', 'middle', 700, '#ef4444') + t11(295, 192, 'N웰 (n형 영역)', 'middle', 700, '#2563eb');
            o += t11(66, 124, 'n⁺', 'middle', 600) + t11(144, 124, 'n⁺', 'middle', 600) + t11(256, 124, 'p⁺', 'middle', 600) + t11(334, 124, 'p⁺', 'middle', 600);
            const rows = [['채널 캐리어', '전자 (−)', '정공 (+)'], ['켜지는 조건', '게이트가 소스보다 높을 때', '게이트가 소스보다 낮을 때'], ['소스 연결(CMOS)', '낮은 전위(접지)', '높은 전위(전원)']];
            rows.forEach((r, i) => {
              const y = 226 + i * 28;
              o += pvdL(`M24 ${y - 14} H376`, { so: .18, sw: 1 });
              o += devTx(24, y + 3, r[0], { st: 'font-size:9.5px;font-weight:700;opacity:.75' });
              o += devTx(126, y + 3, r[1], { st: 'font-size:10px;font-weight:700;opacity:1;fill:#2563eb' });
              o += devTx(262, y + 3, r[2], { st: 'font-size:10px;font-weight:700;opacity:1;fill:#ef4444' });
            });
            o += t11(200, 328, '두 종류를 한 칩에 함께 두면 CMOS', 'middle', 800, 'var(--badge-fg)');
            return dgSvg('NMOS와 PMOS', o, '0 0 400 346');
          }
          // 회로 기호와 스위치 모델
          const sym = (cx, cy) => {
            let r = '';
            r += pvdL(`M${cx - 52} ${cy} H${cx - 18} M${cx - 18} ${cy - 22} V${cy + 22}`, { sw: 1.8, so: .9 });
            r += pvdL(`M${cx - 8} ${cy - 22} V${cy - 12} M${cx - 8} ${cy - 6} V${cy + 6} M${cx - 8} ${cy + 12} V${cy + 22}`, { sw: 1.8, so: .9 });
            r += pvdL(`M${cx - 8} ${cy - 17} H${cx + 14} V${cy - 42} M${cx - 8} ${cy + 17} H${cx + 14} V${cy + 42} M${cx - 8} ${cy} H${cx + 14}`, { sw: 1.8, so: .9 });
            r += `<path d="M${cx - 8} ${cy} l7 -4 v8 z" fill="currentColor" opacity=".85"/>`;
            r += devTx(cx - 54, cy - 6, 'G', { a: 'end', st: 'font-size:10.5px;font-weight:800;opacity:1' }) + devTx(cx + 20, cy - 36, 'D', { st: 'font-size:10.5px;font-weight:800;opacity:1' }) + devTx(cx + 20, cy + 46, 'S', { st: 'font-size:10.5px;font-weight:800;opacity:1' });
            return r;
          };
          const sw = (cx, cy, on) => {
            let r = pvdL(`M${cx} ${cy - 46} V${cy - 14} M${cx} ${cy + 14} V${cy + 46}`, { sw: 1.8, so: .9 });
            r += `<circle cx="${cx}" cy="${cy - 14}" r="3" fill="currentColor"/><circle cx="${cx}" cy="${cy + 14}" r="3" fill="currentColor"/>`;
            if (on) {
              r += pvdL(`M${cx} ${cy - 14} V${cy + 14}`, { c: '#16a34a', sw: 2.6, so: 1 });
              r += devTx(cx + 12, cy + 4, 'R_on', { st: 'font-size:10.5px;font-weight:800;fill:#16a34a;opacity:1' });
            } else r += pvdL(`M${cx} ${cy + 14} L${cx + 16} ${cy - 10}`, { c: '#ef4444', sw: 2.6, so: 1 });
            return r;
          };
          [[10, false], [205, true]].forEach(([px, on], i) => {
            o += pvdR(px, 44, 185, 204, 'transparent', { rx: 10, so: .3 });
            o += devTx(px + 92, 66, on ? 'V_G 높음 (V_th 이상)' : 'V_G 낮음 (V_th 미만)', { a: 'middle', st: `font-size:11px;font-weight:800;fill:${on ? '#16a34a' : '#ef4444'};opacity:1` });
            o += devAx(px + 50, 66 + 14, px + 50, 66 + 14, 'currentColor', 0);
            o += sym(px + 66, 150) + devTx(px + 112, 154, '≈', { a: 'middle', st: 'font-size:16px;font-weight:800;opacity:.8' }) + sw(px + 142, 150, on);
            o += devTx(px + 92, 226, on ? '켜짐: 닫힌 스위치' : '꺼짐: 열린 스위치', { a: 'middle', st: 'font-size:11px;font-weight:800;opacity:1' });
            o += devTx(px + 92, 240, on ? '(작은 저항으로 연결)' : '(전류 거의 0)', { a: 'middle', st: 'font-size:10px;opacity:.85' });
          });
          o += t11(200, 282, '디지털 회로: 꺼짐과 켜짐이 논리 0과 1', 'middle', 800, 'var(--badge-fg)');
          o += t11(200, 302, 'PMOS는 반대: 게이트가 낮을 때 켜진다', 'middle', 600);
          return dgSvg('MOSFET 회로 기호와 스위치 모델', o, '0 0 400 320');
        },
      },
    });
    Object.assign(DIAGRAMS, {
      // ---------- 문턱 전압 추출: 세 가지 측정 방법 ----------
      'vth-measure': {
        title: '문턱 전압의 측정 방법 세 가지',
        wide: true,
        states: [
          { id: 'lin', label: '① 선형 외삽법', desc: '드레인 전압을 아주 낮게 고정하고 전류–게이트 전압 곡선을 그린 뒤, 기울기가 가장 큰 점에서 접선을 긋는다. 이 접선이 게이트 전압 축과 만나는 점에서 드레인 전압의 절반을 빼면 문턱 전압이다. 가장 널리 쓰이는 방법이지만, 이동도 저하로 곡선이 휘면 접선의 위치가 달라져 결과가 접선을 긋는 점에 따라 흔들린다.' },
          { id: 'cc', label: '② 일정 전류법', desc: '전류를 로그 눈금으로 그리면 서브스레숄드 구간은 직선이다. 정해 둔 기준 전류 (예: 100 nA × W/L)에 이르는 게이트 전압을 문턱 전압으로 정의한다. 곡선을 외삽하지 않아 사람이나 프로그램에 따른 차이가 작고, 자동 측정과 공정 관리에 적합하다. 다만 기준 전류를 정한 값에 따라 결과가 달라지므로 어떤 기준을 썼는지 함께 적어야 한다.' },
          { id: 'sqrt', label: '③ √I_D 외삽법', desc: '포화 영역에서는 전류가 문턱 전압을 넘은 만큼의 제곱에 비례하므로 전류의 제곱근을 게이트 전압에 대해 그리면 직선이 된다. 이 직선 부분을 연장해 게이트 전압 축과 만나는 점이 문턱 전압이다. 서브스레숄드 전류 때문에 휘는 낮은 전압 구간과, 이동도 저하로 눌리는 높은 전압 구간은 제외하고 직선 구간만 쓴다.' },
        ],
        svg(s) {
          const p = 'vtm', st = s.id;
          let o = devDefs(p);
          const ox = 60, oy = 290, top = 54;
          const axes = (xl, yl) => pvdL(`M${ox} ${top - 8} V${oy} H378`, { so: .6 }) + `<path d="M${ox - 4} ${top - 2} l4 -8 l4 8" fill="currentColor" opacity=".6"/><path d="M372 ${oy - 4} l8 4 l-8 4" fill="currentColor" opacity=".6"/>`
            + devTx(ox + 8, top - 4, yl, { st: 'font-size:11.5px;font-weight:800;opacity:1' }) + devTx(378, oy + 18, xl, { a: 'end', st: 'font-size:11px;font-weight:700;opacity:.9' });
          const soft = (u, s2) => s2 * Math.log(1 + Math.exp(u / s2));
          const halo = 'paint-order:stroke;stroke:var(--tbl-bg);stroke-width:3px;';
          const lab = (x, y, t, a, c, w = 800, fs = 10.5) => devTx(x, y, t, { a, st: `font-size:${fs}px;font-weight:${w};fill:${c};opacity:1;${halo}` });
          const maxSlope = (f, v0, v1) => { let best = null; for (let v = v0; v <= v1; v += .005) { const d = (f(v + .005) - f(v - .005)) / .01; if (!best || d > best.d) best = { v, d, y: f(v) }; } return best; };
          if (st === 'lin') {
            const vt0 = 1.0, f = (v) => { const u = soft(v - vt0, .07); return u / (1 + .5 * u); };
            const X = (v) => ox + v * 100, Y = (i) => oy - i * 200;
            o += axes('V_GS', 'I_D  (V_DS 작음)');
            let d = ''; for (let v = 0; v <= 3.02; v += .03) d += (d ? ' L' : 'M') + `${X(v).toFixed(1)},${Y(f(v)).toFixed(1)}`;
            o += pvdL(d, { c: 'var(--hl-accent)', sw: 2.8, so: 1 });
            const m = maxSlope(f, 1.15, 2.4), vi = m.v - m.y / m.d;
            o += pvdL(`M${X(vi)} ${oy} L${X(m.v + 1.3)} ${Y(m.y + 1.3 * m.d)}`, { c: '#10b981', sw: 1.8, so: 1, dash: '6 3' });
            o += `<circle cx="${X(m.v)}" cy="${Y(m.y)}" r="4.5" fill="#10b981" stroke="#0b1220" stroke-width="1"/><circle cx="${X(vi)}" cy="${oy}" r="4.5" fill="#10b981" stroke="#0b1220" stroke-width="1"/>`;
            o += lab(X(m.v) + 10, Y(m.y) + 22, '기울기(g_m)가 최대인 점', 'start', '#059669');
            o += lab(X(vi) - 8, oy - 12, '접선과 V_GS 축의 교점', 'end', '#059669');
            o += pvdL(`M${X(vi)} ${oy} V${oy + 8}`, { so: .75 }) + lab(X(vi), oy + 20, 'V_th + V_DS/2', 'middle', 'currentColor', 800, 10.5);
            o += devTx(200, 326, '절편에서 V_DS의 절반을 빼서 보정', { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg);opacity:1' });
            return dgSvg('선형 외삽법', o, '0 0 400 342');
          }
          if (st === 'cc') {
            const vt = .5, S = .09, Iref = 1e-7;
            const f = (v) => { const a = Iref * Math.pow(10, (v - vt) / S), b = 4e-5 * Math.pow(Math.max(v - vt + .2, 0), 2) + 1e-30; return 1 / (1 / a + 1 / b); };
            const X = (v) => ox + v * 260, Y = (i) => oy - (Math.log10(i) + 10) * 38;
            o += axes('V_GS', 'I_D (로그 눈금)');
            [-10, -8, -6, -4].forEach((e) => { o += pvdL(`M${ox} ${Y(Math.pow(10, e))} H378`, { so: .12, sw: 1 }) + devTx(ox - 6, Y(Math.pow(10, e)) + 4, { '-10': '0.1 nA', '-8': '10 nA', '-6': '1 µA', '-4': '100 µA' }[e], { a: 'end', st: 'font-size:10px;opacity:.8' }); });
            let d = ''; for (let v = 0; v <= 1.2; v += .01) { if (f(v) < 1.02e-10) continue; d += (d ? ' L' : 'M') + `${X(v).toFixed(1)},${Y(f(v)).toFixed(1)}`; }
            o += pvdL(d, { c: 'var(--hl-accent)', sw: 2.8, so: 1 });
            let vc = 0; for (let v = 0; v < 1.2; v += .001) if (f(v) >= Iref) { vc = v; break; }
            o += pvdL(`M${ox} ${Y(Iref)} H378`, { c: '#10b981', sw: 1.5, so: .95, dash: '6 3' }) + pvdL(`M${X(vc)} ${Y(Iref)} V${oy}`, { c: '#10b981', sw: 1.5, so: .95, dash: '3 3' });
            o += `<circle cx="${X(vc)}" cy="${Y(Iref)}" r="4.5" fill="#10b981" stroke="#0b1220" stroke-width="1"/>`;
            o += lab(372, Y(Iref) - 8, '기준 전류 I_ref  (예: 100 nA × W/L)', 'end', '#059669');
            o += pvdL(`M${X(vc)} ${oy} V${oy + 8}`, { so: .75 }) + lab(X(vc), oy + 20, 'V_th', 'middle', 'currentColor', 800, 11);
            o += lab(X(.36) + 14, Y(f(.36)) + 2, '서브스레숄드:', 'start', '#2563eb', 800, 10) + lab(X(.36) + 14, Y(f(.36)) + 14, '로그 눈금에서 직선', 'start', '#2563eb', 800, 10);
            o += devTx(200, 326, 'I_D 가 I_ref 에 이르는 V_GS 를 V_th 로 정의', { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg);opacity:1' });
            return dgSvg('일정 전류법', o, '0 0 400 342');
          }
          const vt0 = 1.0, g = (v) => { const u = soft(v - vt0, .09); return u / (1 + .22 * u); };
          const X = (v) => ox + v * 100, Y = (i) => oy - i * 150;
          o += axes('V_GS', '√I_D  (포화)');
          let d = ''; for (let v = 0; v <= 3.02; v += .03) d += (d ? ' L' : 'M') + `${X(v).toFixed(1)},${Y(g(v)).toFixed(1)}`;
          o += pvdL(d, { c: 'var(--hl-accent)', sw: 2.8, so: 1 });
          const m = maxSlope(g, 1.2, 2.4), vi = m.v - m.y / m.d;
          o += pvdL(`M${X(vi)} ${oy} L${X(m.v + 1)} ${Y(m.y + m.d)}`, { c: '#10b981', sw: 1.8, so: 1, dash: '6 3' });
          o += `<circle cx="${X(vi)}" cy="${oy}" r="4.5" fill="#10b981" stroke="#0b1220" stroke-width="1"/>`;
          o += pvdL(`M${X(vi)} ${oy} V${oy + 8}`, { so: .75 }) + lab(X(vi), oy + 20, 'V_th', 'middle', 'currentColor', 800, 11);
          o += lab(X(1.3) + 6, Y(g(1.3)) - 20, '직선 구간만 사용', 'start', '#059669');
          o += lab(X(.15), Y(.12) - 14, '서브스레숄드로', 'start', '#2563eb', 800, 10) + lab(X(.15), Y(.12) - 2, '휘는 구간은 제외', 'start', '#2563eb', 800, 10);
          o += lab(X(2.4) + 4, Y(g(2.4)) - 32, '이동도 저하로', 'end', '#b45309', 800, 10) + lab(X(2.4) + 4, Y(g(2.4)) - 19, '눌리는 구간 제외', 'end', '#b45309', 800, 10);
          o += devTx(200, 326, '직선을 연장해 V_GS 축과 만나는 점 = V_th', { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg);opacity:1' });
          return dgSvg('√I_D 외삽법', o, '0 0 400 342');
        },
      },
    });

    // ===== 반도체 물리 기초 이론 보강용 그림 (밴드 형성 · 상태 수와 점유 · 페르미 준위의 이동 · 드리프트) =====
    const phRnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
    // 무작위 걸음: n걸음, 걸음 길이 len, 걸음마다 x 방향으로 bx만큼 치우침
    const phWalk = (x0, y0, n, len, bx, seed) => {
      const r = phRnd(seed), pts = [[x0, y0]];
      for (let i = 0; i < n; i++) { const a = r() * 6.2832, l = len * (0.65 + 0.7 * r()), p = pts[i]; pts.push([+(p[0] + Math.cos(a) * l + bx).toFixed(1), +(p[1] + Math.sin(a) * l).toFixed(1)]); }
      return pts;
    };
    const phCap = (t) => devTx(200, 318, t, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' });
    const phLv = (x1, x2, y, c = 'currentColor', sw = 2.4, so = .9) => pvdL(`M${x1} ${y}H${x2}`, { c, sw, so });
    const phEAxis = (x = 52, y1 = 300, y2 = 40) => pvdL(`M${x} ${y1} V${y2}`, { so: .6 }) + `<path d="M${x - 6} ${y2 + 8} l6 -10 l6 10" fill="currentColor" opacity=".6"/>` + devTx(x - 9, y2 + 4, '에너지', { a: 'end', st: 'font-size:11px;opacity:.8' });
    const phEmpty = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity=".45" stroke-dasharray="2 2"/>`;

    Object.assign(DIAGRAMS, {
      // ---------- 에너지 밴드가 만들어지는 과정 ----------
      'band-formation': {
        title: '에너지 밴드의 형성: 원자 하나에서 결정까지',
        states: [
          { id: 'atom', label: '① 원자 하나', desc: '떨어져 있는 원자 하나의 전자는 정해진 몇 개의 에너지 준위에만 머문다. 실리콘의 바깥 전자 4개는 3s 준위(자리 2개)와 3p 준위(자리 6개)에 놓이고, 3p 자리 대부분은 비어 있다. 준위 사이는 띄엄띄엄 떨어져 있다.' },
          { id: 'pair', label: '② 원자 둘이 가까워지면', desc: '두 원자가 가까워져 전자 구름이 겹치면 준위 하나가 에너지가 낮은 결합 준위와 높은 반결합 준위로 갈라진다. 전자는 낮은 쪽부터 채워지므로 결합 준위에 자리 잡고, 이것이 공유 결합이 에너지를 아끼는 이유다. 실리콘에서는 s와 p 준위가 섞인 네 개의 sp³ 혼성 궤도가 이웃 원자와 이렇게 갈라진다.' },
          { id: 'many', label: '③ 원자가 N개 모이면', desc: '원자가 N개 모이면 혼성 궤도 4N개가 결합 준위 2N개와 반결합 준위 2N개로 갈라진다. 이 준위들은 서로 너무 가까워 사실상 이어진 띠로 보이고, 두 띠 사이에는 준위가 하나도 없는 틈이 남는다.' },
          { id: 'crystal', label: '④ 실리콘 결정', desc: '아래쪽 띠(가전자대)는 결합 준위로 이루어져 전자로 가득 차 있고, 위쪽 띠(전도대)는 반결합 준위로 이루어져 비어 있다. 두 띠 사이의 틈이 밴드갭이며, 상온 실리콘에서 약 1.12 eV이다. 전자는 이 틈 안에 머물 수 없다.' },
          { id: 'hole', label: '⑤ 전자가 올라가면 정공', desc: '열이나 빛에서 밴드갭 이상의 에너지를 받은 전자가 가전자대에서 전도대로 올라가면 가전자대에 빈자리가 남는다. 이웃 전자가 이 빈자리로 옮겨 가면 빈자리는 반대 방향으로 이동한다. 이 빈자리가 양전하처럼 움직이는 정공이다.' },
        ],
        svg(s) {
          let o = phEAxis();
          const cap = { atom: '원자 하나: 띄엄띄엄한 준위', pair: '원자 둘: 준위가 둘로 갈라짐', many: '원자 N개: 촘촘한 준위가 띠가 됨', crystal: '실리콘 결정: 가득 찬 띠와 빈 띠', hole: '전자가 올라가면 빈자리(정공)가 생김' }[s.id];
          if (s.id === 'atom') {
            const slots = (x0, y, n, filled) => { let h = ''; for (let i = 0; i < n; i++) { const x = x0 + i * 24; h += i < filled ? devE(x, y - 8, 4.2) : phEmpty(x, y - 8); } return h; };
            o += phLv(118, 292, 110) + slots(142, 110, 6, 2) + phLv(118, 292, 215) + slots(190, 215, 2, 2).replace(/cx="190"/, 'cx="190"');
            o += devTx(118, 90, '3p 준위', { xs: 0, st: 'font-weight:700' }) + devTx(118, 234, '3s 준위', { xs: 0, st: 'font-weight:700' });
            o += devTx(300, 106, '자리 6개', { st: 'font-size:11px' }) + devTx(300, 120, '전자 2개', { st: 'font-size:11px' }) + devTx(300, 211, '자리 2개', { st: 'font-size:11px' }) + devTx(300, 225, '전자 2개', { st: 'font-size:11px' });
            o += devTx(205, 56, '바깥 전자 4개의 에너지 준위', { a: 'middle', st: 'font-size:11.5px;opacity:.85' });
          } else if (s.id === 'pair') {
            o += phLv(70, 128, 160) + phLv(272, 330, 160) + phLv(160, 240, 96, '#f59e0b') + phLv(160, 240, 224, '#10b981');
            o += pvdL('M128 160 L160 96 M128 160 L160 224 M272 160 L240 96 M272 160 L240 224', { dash: '3 3', so: .5 });
            o += devE(188, 216, 4.2) + devE(212, 216, 4.2);
            o += devTx(99, 184, '원자 A', { a: 'middle' }) + devTx(301, 184, '원자 B', { a: 'middle' });
            o += devTx(200, 84, '반결합 준위 (위로)', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:#d97706' }) + devTx(200, 246, '결합 준위 (아래로)', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:#059669' });
            o += devTx(99, 148, '원래 준위', { a: 'middle', st: 'font-size:10.5px;opacity:.8' }) + devTx(301, 148, '원래 준위', { a: 'middle', st: 'font-size:10.5px;opacity:.8' });
          } else if (s.id === 'many') {
            for (let i = 0; i < 10; i++) { o += phLv(140, 260, 72 + i * 6.6, '#f59e0b', 2, .85) + phLv(140, 260, 196 + i * 6.6, '#10b981', 2, .85); }
            o += pvdL('M268 72 V131 M268 196 V255', { so: .6 });
            o += devTx(276, 100, '반결합 준위 2N개', { st: 'font-size:11px;font-weight:700;fill:#d97706' }) + devTx(276, 226, '결합 준위 2N개', { st: 'font-size:11px;font-weight:700;fill:#059669' });
            o += devTx(200, 168, '준위가 없는 틈', { a: 'middle', st: 'font-size:11.5px;opacity:.85' });
            o += devAx(200, 138, 200, 190, 'currentColor', .5) + devAx(200, 190, 200, 138, 'currentColor', .5);
          } else {
            const VB = 'rgba(96,165,250,.26)', CB = 'rgba(251,191,36,.2)';
            o += pvdR(110, 66, 180, 62, CB, { sw: 1.4, dash: s.id === 'hole' ? '' : '' }) + pvdR(110, 204, 180, 58, VB, { sw: 1.4 });
            o += devTx(100, 132, 'E_c', { a: 'end', st: 'font-size:11px;font-weight:700' }) + devTx(100, 208, 'E_v', { a: 'end', st: 'font-size:11px;font-weight:700' });
            o += devTx(298, 98, '전도대', { st: 'font-size:12px;font-weight:700' }) + devTx(298, 233, '가전자대', { st: 'font-size:12px;font-weight:700' });
            const hx = 200, hy = 216;
            for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
              const x = 128 + c * 18, y = 216 + r * 18;
              if (s.id === 'hole' && r === 0 && x === 200) continue;
              o += devE(x, y, 3.6);
            }
            if (s.id === 'hole') {
              o += devH(hx, hy, 4.2) + devE(172, 100, 4.6);
              o += devAx(236, 205, 236, 116, '#f59e0b', .9) + devTx(244, 168, '에너지 ≥ E_g', { st: 'font-size:10.5px;font-weight:700;fill:#d97706' });
              o += devTx(184, 104, '자유 전자', { st: 'font-size:10.5px;opacity:.85' });
              o += devAx(176, 282, 126, 282, '#60a5fa', .9) + devTx(150, 298, '전자', { a: 'middle', st: 'font-size:10.5px' });
              o += devAx(224, 282, 274, 282, '#f87171', .9) + devTx(250, 298, '정공(빈자리)', { a: 'middle', st: 'font-size:10.5px' });
            } else {
              o += devTx(200, 102, '비어 있음', { a: 'middle', st: 'font-size:11px;opacity:.75' });
              o += devAx(200, 140, 200, 192, 'currentColor', .7) + devAx(200, 192, 200, 140, 'currentColor', .7);
              o += devTx(212, 170, '밴드갭 E_g', { st: 'font-size:11.5px;font-weight:700' });
              o += devTx(200, 282, '전자가 가득 차 있음', { a: 'middle', st: 'font-size:11px;opacity:.75' });
            }
          }
          return dgSvg(s.label, o + phCap(cap), '0 0 400 330');
        },
      },

      // ---------- 상태 수 × 점유 확률 = 캐리어 분포 ----------
      'carrier-dos': {
        title: '캐리어 농도: 자리 수와 점유 확률의 곱',
        states: [
          { id: 'dos', label: '① 자리 수', desc: '전도대 바닥과 가전자대 꼭대기에서 위아래로 멀어질수록 전자가 들어갈 수 있는 자리(상태)가 늘어난다. 밴드갭 안에는 자리가 없다.' },
          { id: 'fermi', label: '② 채워질 확률', desc: '각 자리가 전자로 채워질 확률은 페르미-디랙 분포가 정한다. 페르미 준위에서 확률이 1/2이고, 위로 갈수록 급격히 0에 가까워진다. 전도대 바닥은 페르미 준위에서 멀어 확률이 아주 작고, 가전자대는 거의 1이다.' },
          { id: 'intr', label: '③ 곱: 진성 반도체', desc: '자리 수와 채워질 확률을 곱하면 전도대의 전자 분포와 가전자대의 정공 분포가 나온다. 전도대 바닥 근처의 얇은 띠가 전자 수(파란 면적)이고, 가전자대 꼭대기 근처에 정공 수(빨간 면적)가 같은 크기로 생긴다. 페르미 준위가 갭 가운데에 있는 진성 반도체의 모습이다.' },
          { id: 'ntype', label: '④ 곱: n형 반도체', desc: '도너를 넣어 페르미 준위가 전도대 쪽으로 올라가면 전도대에서 채워질 확률이 한꺼번에 커져 전자 면적이 크게 늘고, 가전자대에서는 비워질 확률이 줄어 정공 면적이 거의 사라진다. 도핑이 캐리어 수를 정하는 방식이 이것이다.' },
        ],
        svg(s) {
          const Ec = 100, Ev = 200, X0 = 74;
          let o = phEAxis(60, 296, 28);
          o += pvdL(`M60 ${Ec} H350`, { dash: '4 4', so: .55 }) + pvdL(`M60 ${Ev} H350`, { dash: '4 4', so: .55 });
          o += devTx(356, Ec + 4, 'E_c', { st: 'font-size:11px;font-weight:700' }) + devTx(356, Ev + 4, 'E_v', { st: 'font-size:11px;font-weight:700' });
          const U = 66, KT = 14;
          const fF = (y, ef) => 1 / (1 + Math.exp((ef - y) / KT));
          const poly = (pts) => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
          const humps = (ef, k) => {
            const nC = [[X0, Ec]], pV = [[X0, Ev]];
            for (let u = 0; u <= U; u += 1.5) { nC.push([X0 + k * Math.sqrt(u) * fF(Ec - u, ef), Ec - u]); pV.push([X0 + k * 0.88 * Math.sqrt(u) * (1 - fF(Ev + u, ef)), Ev + u]); }
            nC.push([X0, Ec - U]); pV.push([X0, Ev + U]);
            return [nC, pV];
          };
          // n형(E_F=128)일 때 전자 봉우리가 190px가 되도록 눈금을 맞춘다. ③과 ④는 같은 눈금을 쓴다.
          let mx = 0; for (let u = 0; u <= U; u += 1) mx = Math.max(mx, Math.sqrt(u) * fF(Ec - u, 128));
          const K = 186 / mx;
          if (s.id === 'dos') {
            const cb = [[X0, Ec]], vb = [[X0, Ev]];
            for (let u = 0; u <= U; u += 1.5) { cb.push([X0 + 200 * Math.sqrt(u / U), Ec - u]); vb.push([X0 + 176 * Math.sqrt(u / U), Ev + u]); }
            cb.push([X0, Ec - U]); vb.push([X0, Ev + U]);
            o += `<path d="${poly(cb)} Z" fill="rgba(251,191,36,.22)" stroke="#d97706" stroke-width="1.6"/><path d="${poly(vb)} Z" fill="rgba(96,165,250,.25)" stroke="#2563eb" stroke-width="1.6"/>`;
            o += devTx(210, 162, '갭 안에는 자리가 없다', { a: 'middle', st: 'font-size:11.5px;opacity:.85' });
            o += devTx(290, 60, '전도대의 자리', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:#d97706' }) + devTx(280, 264, '가전자대의 자리', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:#3b82f6' });
            o += devTx(210, 296, '자리 수 →', { a: 'middle', st: 'font-size:10.5px;opacity:.75' });
          } else if (s.id === 'fermi') {
            const ef = 150, pts = []; for (let y = 28; y <= 296; y += 3) pts.push([70 + 250 * fF(y, ef), y]);
            o += pvdL(`M70 ${ef} H350`, { c: '#10b981', sw: 1.6, dash: '5 4', so: .9 }) + devTx(356, ef + 4, 'E_F', { st: 'font-size:11px;font-weight:700;fill:#059669' });
            o += pvdL(poly(pts), { sw: 2.8, so: .95 });
            o += devTx(110, 78, '전도대: 채워질 확률이 거의 0', { st: 'font-size:11px;opacity:.9' }) + devTx(86, 262, '가전자대: 거의 1', { st: 'font-size:11px;opacity:.9' });
            o += `<circle cx="${70 + 125}" cy="${ef}" r="4.2" fill="#10b981"/>` + devTx(70 + 135, ef - 8, '확률 1/2', { st: 'font-size:11px;font-weight:700;fill:#059669' });
            o += devTx(70, 296, '0', { a: 'middle', st: 'font-size:10.5px;opacity:.75' }) + devTx(320, 296, '1', { a: 'middle', st: 'font-size:10.5px;opacity:.75' }) + devTx(195, 296, '채워질 확률 →', { a: 'middle', st: 'font-size:10.5px;opacity:.75' });
          } else {
            const ef = s.id === 'ntype' ? 128 : 150;
            const [nC, pV] = humps(ef, K);
            o += pvdL(`M60 ${ef} H350`, { c: '#10b981', sw: 1.6, dash: '5 4', so: .9 }) + devTx(356, ef + 4, 'E_F', { st: 'font-size:11px;font-weight:700;fill:#059669' });
            o += `<path d="${poly(nC)} Z" fill="rgba(96,165,250,.45)" stroke="#2563eb" stroke-width="1.6"/><path d="${poly(pV)} Z" fill="rgba(248,113,113,.45)" stroke="#dc2626" stroke-width="1.6"/>`;
            o += devTx(190, 66, '전자 수 (파란 면적)', { st: 'font-size:11px;font-weight:700;fill:#3b82f6' });
            o += devTx(150, 250, '정공 수 (빨간 면적)', { st: 'font-size:11px;font-weight:700;fill:#ef4444' });
            o += devTx(210, 296, '같은 눈금, 모양이 보이도록 흐림 폭을 키워 그림', { a: 'middle', st: 'font-size:10px;opacity:.7' });
          }
          const cap = { dos: '자리 수: 갭 안은 비어 있음', fermi: '채워질 확률: 페르미 준위에서 1/2', intr: '진성: 전자와 정공이 같은 크기', ntype: 'n형: 전자 면적이 크게 늘어남' }[s.id];
          return dgSvg(s.label, o + devTx(200, 318, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 330');
        },
      },

      // ---------- 온도에 따른 페르미 준위의 이동 (n형) ----------
      'fermi-shift': {
        title: '온도에 따른 페르미 준위의 이동',
        states: [
          { id: 'low', label: '① 저온 (동결)', desc: '온도가 아주 낮으면 대부분의 도너가 전자를 붙잡고 있어 전도대로 올라가는 전자가 적다. 이때 페르미 준위는 도너 준위와 전도대 바닥 사이에 놓인다.' },
          { id: 'room', label: '② 상온 (소진)', desc: '온도가 오르면 도너가 거의 모두 전자를 내놓아(이온화) 전자 수가 도너 수와 같아진다. 페르미 준위는 도너 준위 아래로 내려오고, 상온 부근에서 이 상태가 넓은 온도 범위에 걸쳐 유지된다.' },
          { id: 'high', label: '③ 고온 (진성)', desc: '온도가 아주 높아지면 열로 생기는 전자·정공이 도핑으로 생긴 전자보다 많아진다. 전자와 정공이 거의 같은 수가 되고, 페르미 준위는 밴드갭 가운데로 돌아온다. 소자는 더 이상 n형처럼 동작하지 않는다.' },
          { id: 'plot', label: '④ 온도에 따른 이동', desc: '온도를 올리면 페르미 준위는 전도대 쪽에서 출발해 서서히 내려오다가, 고온에서 밴드갭 가운데로 수렴한다. 도핑이 많을수록 이 곡선은 전도대 가까이에 오래 머문다.' },
        ],
        svg(s) {
          const Ec = 98, Ed = 116, Ei = 176, Ev = 258;
          let o = phEAxis(52, 300, 36);
          const frame = (x1, x2) => pvdL(`M${x1} ${Ec} H${x2}`, { sw: 2.2, so: .9 }) + pvdL(`M${x1} ${Ev} H${x2}`, { sw: 2.2, so: .9 }) + pvdL(`M${x1} ${Ed} H${x2}`, { dash: '4 3', c: '#f59e0b', so: .9 }) + pvdL(`M${x1} ${Ei} H${x2}`, { dash: '2 4', so: .45 });
          if (s.id === 'plot') {
            o += pvdL('M70 292 H350', { so: .6 }) + `<path d="M344 286 l10 6 l-10 6" fill="currentColor" opacity=".6"/>` + devTx(350, 310, '온도 →', { a: 'end', st: 'font-size:10.5px;opacity:.75' });
            o += frame(70, 330);
            o += devTx(336, Ec + 4, 'E_c', { st: 'font-size:11px;font-weight:700' }) + devTx(336, Ed + 14, 'E_d', { st: 'font-size:11px;font-weight:700;fill:#d97706' }) + devTx(336, Ei + 4, 'E_i', { st: 'font-size:11px;opacity:.8' }) + devTx(336, Ev + 4, 'E_v', { st: 'font-size:11px;font-weight:700' });
            o += pvdL(`M70 ${(Ec + Ed) / 2 - 2} C112 ${(Ec + Ed) / 2 + 1} 128 124 166 138 C230 152 262 160 296 172 C310 175 318 176 330 176`, { c: '#10b981', sw: 3, so: .95 });
            o += pvdL('M120 40 V292 M262 40 V292', { dash: '2 4', so: .35 });
            o += devTx(95, 62, '동결', { a: 'middle', st: 'font-size:11px;font-weight:700' }) + devTx(191, 62, '소진 (상온 부근)', { a: 'middle', st: 'font-size:11px;font-weight:700' }) + devTx(298, 62, '진성', { a: 'middle', st: 'font-size:11px;font-weight:700' });
            o += devTx(190, 112, 'E_F', { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:#059669' }).replace('y="112"', 'y="160"');
          } else {
            o += frame(90, 300);
            o += devTx(84, Ec + 4, 'E_c', { a: 'end', st: 'font-size:11px;font-weight:700' }) + devTx(84, Ed + 16, 'E_d', { a: 'end', st: 'font-size:11px;font-weight:700;fill:#d97706' }) + devTx(84, Ei + 4, 'E_i', { a: 'end', st: 'font-size:11px;opacity:.8' }) + devTx(84, Ev + 4, 'E_v', { a: 'end', st: 'font-size:11px;font-weight:700' });
            const ef = { low: (Ec + Ed) / 2 - 2, room: 146, high: Ei }[s.id];
            o += pvdL(`M90 ${ef} H300`, { c: '#10b981', sw: 2.2, so: .95 }) + devTx(308, ef + 4, 'E_F', { st: 'font-size:11.5px;font-weight:800;fill:#059669' });
            const don = [120, 150, 180, 210, 240, 270];
            if (s.id === 'low') {
              o += don.slice(0, 5).map(x => devE(x, Ed, 3.4)).join('') + devE(200, Ec - 9, 3.4);
              o += devTx(200, 140, '도너에 붙잡힌 전자가 대부분', { a: 'middle', st: 'font-size:11px;opacity:.9' });
              o += devTx(200, 66, '전도대로 올라간 전자는 적음', { a: 'middle', st: 'font-size:11px;opacity:.9' });
            } else if (s.id === 'room') {
              o += don.map(x => `<text class="dg-t" x="${x}" y="${Ed - 3}" text-anchor="middle" data-fit-done="1" style="font-size:12px;font-weight:800;fill:#f87171">+</text>`).join('');
              o += don.map((x, i) => devE(x - 10 + (i % 2) * 8, Ec - 9 - (i % 2) * 7, 3.4)).join('');
              o += devTx(200, 62, '도너가 전자를 내놓아 전도대로', { a: 'middle', st: 'font-size:11px;opacity:.9' });
              o += devTx(200, 214, '전자 수 ≈ 도너 수', { a: 'middle', st: 'font-size:11.5px;font-weight:700;fill:#3b82f6' });
            } else {
              o += don.map(x => `<text class="dg-t" x="${x}" y="${Ed - 3}" text-anchor="middle" data-fit-done="1" style="font-size:12px;font-weight:800;fill:#f87171;opacity:.6">+</text>`).join('');
              o += [130, 170, 210, 250].map((x, i) => devE(x, Ec - 9 - (i % 2) * 7, 3.4)).join('') + [130, 170, 210, 250].map((x, i) => devH(x, Ev + 10 + (i % 2) * 7, 3.6)).join('');
              o += devTx(200, 62, '열로 올라간 전자', { a: 'middle', st: 'font-size:11px;opacity:.9' }) + devTx(200, 296, '남겨진 정공: 전자와 같은 수', { a: 'middle', st: 'font-size:11px;opacity:.9' });
            }
          }
          const cap = { low: '저온: E_F가 E_d와 E_c 사이', room: '상온: E_F가 E_d 아래로', high: '고온: E_F가 갭 가운데(E_i)로', plot: 'n형의 E_F는 온도가 오르면 내려온다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 324, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 336');
        },
      },

      // ---------- 무작위 열운동 위에 얹히는 드리프트 ----------
      'carrier-walk': {
        title: '드리프트: 무작위 운동에 얹힌 한 방향 이동',
        states: [
          { id: 'none', label: '① 전계가 없을 때', desc: '전자는 열에너지 때문에 아주 빠르게 움직이지만, 격자 진동이나 불순물에 부딪혀 방향이 바뀌는 일을 되풀이한다. 방향이 제각각이라 오래 지켜보면 제자리 근처에 머문다. 전류가 흐르지 않는 이유다.' },
          { id: 'field', label: '② 전계가 있을 때', desc: '같은 무작위 운동에 전계가 거는 힘이 더해진다. 충돌과 충돌 사이에 전자는 전계 반대쪽으로 조금씩 가속되고, 충돌하면 방향이 다시 흩어진다. 이 과정이 되풀이되면 전체적으로 한쪽으로 천천히 흘러가고, 이 평균 속도가 드리프트 속도이다.' },
          { id: 'scatter', label: '③ 충돌이 잦으면', desc: '같은 전계에서도 충돌이 드문 쪽은 충돌 사이에 더 오래 가속되어 같은 시간에 멀리 간다. 충돌이 잦으면 가속될 틈이 없어 조금밖에 못 간다. 이 차이가 이동도이고, 충돌 원인은 격자 진동(온도가 높을수록 강함)과 이온화된 불순물(도핑이 많을수록 강함)이다.' },
        ],
        svg(s) {
          let o = '';
          const path = (pts, c, sw = 1.6) => pvdL('M' + pts.map(p => p.join(' ')).join(' L'), { c, sw, so: .9 });
          const ends = (pts) => `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="4.6" fill="#10b981"/><circle cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="4.6" fill="#60a5fa" stroke="currentColor" stroke-width="1.2"/>`;
          const fieldArrow = (y) => devAx(120, y, 290, y, '#f59e0b', .9) + devTx(205, y - 8, '전계 E →', { a: 'middle', st: 'font-size:11.5px;font-weight:700;fill:#d97706' });
          if (s.id === 'none') {
            const p = phWalk(200, 160, 20, 34, 0, 17);
            o += path(p, '#60a5fa') + ends(p);
            o += devTx(200, 50, '무질서한 열운동: 방향이 제각각', { a: 'middle', st: 'font-size:11.5px;opacity:.9' });
            o += devTx(p[0][0] + 8, p[0][1] - 9, '출발', { a: 'middle', st: 'font-size:10.5px;font-weight:700;fill:#059669' });
            o += devTx(200, 296, '오래 지나도 출발점 근처에 머문다', { a: 'middle', st: 'font-size:11px;opacity:.85' });
          } else if (s.id === 'field') {
            const p = phWalk(312, 150, 20, 34, -9, 17);
            o += fieldArrow(60) + path(p, '#60a5fa') + ends(p);
            o += devAx(p[0][0] - 6, 246, p[p.length - 1][0] + 6, 246, '#2563eb', .9) + devTx((p[0][0] + p[p.length - 1][0]) / 2, 266, '전자의 평균 이동 (드리프트)', { a: 'middle', st: 'font-size:11px;font-weight:700;fill:#3b82f6' });
            o += devTx(p[0][0] + 6, p[0][1] - 10, '출발', { a: 'middle', st: 'font-size:10.5px;font-weight:700;fill:#059669' });
          } else {
            const a = phWalk(336, 122, 8, 44, -17, 7), b = phWalk(336, 232, 16, 22, -4.2, 5);
            o += fieldArrow(40);
            o += path(a, '#60a5fa') + ends(a) + path(b, '#a78bfa') + ends(b);
            o += devTx(30, 96, '충돌이 드묾', { st: 'font-size:11.5px;font-weight:800;fill:#3b82f6' }) + devTx(30, 110, '→ 멀리 이동 (이동도 큼)', { st: 'font-size:10.5px;opacity:.9' });
            o += devTx(30, 262, '충돌이 잦음', { st: 'font-size:11.5px;font-weight:800;fill:#8b5cf6' }) + devTx(30, 276, '→ 조금 이동 (이동도 작음)', { st: 'font-size:10.5px;opacity:.9' });
            o += devTx(200, 296, '같은 전계, 같은 시간', { a: 'middle', st: 'font-size:11px;opacity:.85' });
          }
          const cap = { none: '전계 없음: 평균 이동 0', field: '전계 있음: 느린 한 방향 이동이 얹힘', scatter: '충돌이 잦을수록 이동도가 작아짐' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      // ===== 배치 3: 유효 질량 · 서브스레숄드 · 단채널 · 누설 =====
      'mass-band': {
        title: '밴드의 모양과 유효 질량',
        states: [
          { id: 'vel', label: '① 에너지와 속도', desc: '결정 속 전자의 속도는 에너지 곡선의 기울기이다. 밴드 바닥과 꼭대기에서는 곡선이 평평해서 속도가 0이고, 가운데에서 가장 빠르다. 같은 힘을 받아도 속도가 바뀌는 정도는 곡선의 모양에 따라 달라진다.' },
          { id: 'curv', label: '② 곡률이 질량을 정한다', desc: '속도가 바뀌는 정도, 즉 가속의 크기는 곡선이 얼마나 휘어 있는지로 정해진다. 바닥 근처에서는 곡선이 포물선과 닮아 있고 휘어짐이 커서 가볍게 반응한다. 곡선이 직선에 가까워지는 가운데에서는 힘을 줘도 속도가 거의 바뀌지 않아 질량이 매우 큰 것처럼 보인다.' },
          { id: 'neg', label: '③ 꼭대기와 정공', desc: '밴드 꼭대기 근처에서는 곡선이 아래로 휘어 있어서, 전자는 힘을 받으면 힘의 반대 방향으로 가속된다. 질량이 음수인 것처럼 보이는 이 구간의 거동은, 전자가 빠진 빈 상태를 양전하와 양의 질량을 가진 입자(정공)로 보면 자연스럽게 설명된다.' },
        ],
        svg(s) {
          const KX = (k) => 210 + k / Math.PI * 138;
          const eY = (k) => 134 - 46 * (1 - Math.cos(k));
          const vY = (k) => 196 - 26 * Math.sin(k);
          const mY = (k) => 266 - 26 * Math.cos(k);
          const ks = []; for (let k = -Math.PI; k <= Math.PI + 1e-6; k += 0.1) ks.push(k);
          const curve = (fy, c, sw = 2.6, from = -Math.PI, to = Math.PI) => pvdL('M' + ks.filter(k => k >= from - 1e-6 && k <= to + 1e-6).map(k => KX(k).toFixed(1) + ' ' + fy(k).toFixed(1)).join(' L'), { c, sw, so: .95 });
          let o = '';
          // 축과 눈금
          o += pvdL('M70 134 H352', { so: .35 }) + pvdL('M70 196 H352', { so: .3, dash: '3 4' }) + pvdL('M70 266 H352', { so: .3, dash: '3 4' });
          o += devTx(64, 92, '에너지', { a: 'end', st: 'font-size:11px;font-weight:700' });
          o += devTx(64, 200, '속도', { a: 'end', st: 'font-size:11px;font-weight:700;opacity:' + (s.id === 'curv' ? '.35' : '1') });
          o += devTx(64, 262, '곡률', { a: 'end', st: 'font-size:11px;font-weight:700;opacity:' + (s.id === 'vel' ? '.35' : '1') });
          o += devTx(64, 276, '(1/질량)', { a: 'end', st: 'font-size:10px;opacity:' + (s.id === 'vel' ? '.3' : '.8') });
          o += devTx(KX(-Math.PI), 304, '−π/a', { a: 'middle', st: 'font-size:10.5px;opacity:.75' }) + devTx(KX(0), 304, '0', { a: 'middle', st: 'font-size:10.5px;opacity:.75' }) + devTx(KX(Math.PI), 304, 'π/a', { a: 'middle', st: 'font-size:10.5px;opacity:.75' });
          o += devTx(366, 304, 'k', { a: 'start', st: 'font-size:11px;font-weight:700' });
          if (s.id === 'vel') {
            o += curve(eY, 'currentColor') + curve(vY, '#3b82f6');
            o += pvdL(`M${KX(1.05) - 34} ${eY(1.05) + 34 * Math.sin(1.05) * 46 / 138 * Math.PI} L${KX(1.05) + 34} ${eY(1.05) - 34 * Math.sin(1.05) * 46 / 138 * Math.PI}`, { c: '#f59e0b', sw: 2, so: .95 });
            o += `<circle cx="${KX(1.05)}" cy="${eY(1.05)}" r="3.8" fill="#f59e0b"/>` + `<circle cx="${KX(1.05)}" cy="${vY(1.05)}" r="3.8" fill="#f59e0b"/>` + pvdL(`M${KX(1.05)} ${eY(1.05)} V${vY(1.05)}`, { c: '#f59e0b', sw: 1, dash: '2 3', so: .8 });
            o += devTx(KX(1.05) + 12, eY(1.05) + 14, '기울기', { st: 'font-size:11px;font-weight:800;fill:#d97706' });
            o += devTx(KX(0), 122, '바닥: 기울기 0', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
            o += devTx(KX(-Math.PI) + 4, 30, '꼭대기: 기울기 0', { st: 'font-size:10.5px;opacity:.85' });
            o += devTx(KX(1.57) + 22, vY(1.57) - 12, '속도 최대', { a: 'middle', st: 'font-size:10.5px;font-weight:700;fill:#3b82f6' });
          } else if (s.id === 'curv') {
            o += curve(eY, 'currentColor');
            const par = []; for (let k = -1.5; k <= 1.5; k += 0.1) par.push(KX(k).toFixed(1) + ' ' + (134 - 46 * (k * k / 2)).toFixed(1));
            o += pvdL('M' + par.join(' L'), { c: '#f59e0b', sw: 2, dash: '5 4', so: .95 });
            o += devTx(KX(0), 150, '바닥: 포물선과 닮음', { a: 'middle', st: 'font-size:10.5px;font-weight:700;fill:#d97706' });
            o += curve(mY, '#10b981', 2.6, -Math.PI / 2, Math.PI / 2) + curve(mY, '#ef4444', 2.6, Math.PI / 2, Math.PI) + curve(mY, '#ef4444', 2.6, -Math.PI, -Math.PI / 2);
            o += `<circle cx="${KX(0)}" cy="${mY(0)}" r="3.8" fill="#10b981"/>` + `<circle cx="${KX(Math.PI / 2)}" cy="${mY(Math.PI / 2)}" r="3.8" fill="currentColor"/>`;
            o += devTx(KX(0), 222, '휘어짐 큼 → 가벼움', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#059669' });
            o += devTx(352, 248, '0 → 질량 매우 큼', { a: 'end', st: 'font-size:10px;opacity:.9' });
          } else {
            o += curve(eY, 'currentColor') + curve(eY, '#ef4444', 3.4, Math.PI / 2, Math.PI) + curve(eY, '#ef4444', 3.4, -Math.PI, -Math.PI / 2);
            o += curve(mY, '#10b981', 2.6, -Math.PI / 2, Math.PI / 2) + curve(mY, '#ef4444', 2.6, Math.PI / 2, Math.PI) + curve(mY, '#ef4444', 2.6, -Math.PI, -Math.PI / 2);
            o += devH(KX(Math.PI) - 18, eY(Math.PI) + 3, 4.6) + devTx(KX(Math.PI) - 30, eY(Math.PI) - 8, '빈 상태 = 정공', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            o += devTx(KX(0), 152, '전자 (양의 질량)', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#059669' });
            o += devTx(KX(2.55), 238, '곡률이 음 → 음의 질량처럼 거동', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
          }
          const cap = { vel: '속도는 에너지 곡선의 기울기', curv: '곡률이 클수록 유효 질량이 작다', neg: '꼭대기의 빈 자리는 양의 질량의 정공' }[s.id];
          return dgSvg(s.label, o + devTx(200, 326, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 338');
        },
      },
      'mass-valleys': {
        title: '실리콘 전도대의 여섯 골짜기와 변형의 효과',
        states: [
          { id: 'one', label: '① 한 골짜기', desc: '실리콘의 전도대 바닥은 브릴루앙 영역 중심이 아니라 축 방향으로 치우친 곳에 있고, 그 주변의 같은 에너지 면은 한쪽으로 길쭉한 타원체이다. 길쭉한 방향(종 방향)으로는 에너지가 천천히 올라가 무겁게(약 0.98) 반응하고, 짧은 두 방향(횡 방향)으로는 가볍게(약 0.19) 반응한다.' },
          { id: 'six', label: '② 여섯 골짜기', desc: '같은 모양의 골짜기가 세 축의 양쪽에 모두 6개 있다. 방향마다 질량이 다르지만 여섯 개가 서로 다른 방향을 향하고 있어서 결정 전체의 전기 전도는 방향에 상관없이 같다. 전도를 따질 때와 상태 수를 셀 때는 서로 다른 방식으로 평균한 값(전도 유효 질량 약 0.26, 상태 밀도 유효 질량 약 1.08)을 쓴다.' },
          { id: 'strain', label: '③ 변형을 주면', desc: '실리콘 층을 면 방향으로 잡아당기면 여섯 골짜기의 에너지가 갈라진다. 면에 수직인 방향의 두 골짜기가 내려가 전자가 주로 여기에 모이고, 이 골짜기에서 면 안의 방향은 가벼운 횡 질량에 해당한다. 가벼워진 질량과 줄어든 골짜기 사이 산란이 이동도를 높인다.' },
        ],
        svg(s) {
          const ell = (cx, cy, ang, rl, rt, fill, st) => `<ellipse cx="${cx}" cy="${cy}" rx="${rl}" ry="${rt}" transform="rotate(${ang} ${cx} ${cy})" fill="${fill}" stroke="${st}" stroke-width="1.6"/>`;
          let o = '';
          if (s.id === 'one') {
            o += devAx(60, 160, 340, 160, 'currentColor', .45) + devTx(344, 164, 'k', { st: 'font-size:11px;font-weight:700' });
            o += devAx(200, 280, 200, 36, 'currentColor', .45) + devTx(206, 42, 'k', { st: 'font-size:11px;font-weight:700' });
            o += ell(262, 160, 0, 62, 26, 'rgba(96,165,250,.28)', '#2563eb');
            o += `<circle cx="262" cy="160" r="3" fill="#2563eb"/>`;
            o += devAx(262, 160, 324, 160, '#d97706', .95) + devTx(294, 204, '길쭉한 방향: 무거움 약 0.98', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            o += devAx(262, 160, 262, 134, '#059669', .95) + devTx(268, 122, '짧은 방향: 가벼움 약 0.19', { st: 'font-size:10.5px;font-weight:800;fill:#059669' });
            o += devTx(262, 222, '에너지가 같은 면(타원체)', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
            o += devTx(100, 120, '타원이 길쭉할수록', { st: 'font-size:10.5px;opacity:.85' }) + devTx(100, 134, '그 방향 질량이 무겁다', { st: 'font-size:10.5px;opacity:.85' });
            o += devTx(200, 300, '골짜기 중심은 영역 중심에서 떨어져 있다', { a: 'middle', st: 'font-size:10.5px;opacity:.75' });
          } else if (s.id === 'six') {
            o += devAx(60, 160, 340, 160, 'currentColor', .4) + devTx(344, 164, 'k', { st: 'font-size:11px;font-weight:700' });
            o += devAx(200, 280, 200, 30, 'currentColor', .4) + devTx(206, 36, 'k', { st: 'font-size:11px;font-weight:700' });
            o += devAx(120, 230, 285, 90, 'currentColor', .4) + devTx(290, 90, 'k', { st: 'font-size:11px;font-weight:700' });
            const f = 'rgba(96,165,250,.3)', st = '#2563eb';
            o += ell(268, 160, 0, 44, 18, f, st) + ell(132, 160, 0, 44, 18, f, st);
            o += ell(200, 78, 90, 38, 16, f, st) + ell(200, 242, 90, 38, 16, f, st);
            o += ell(246, 112, -40, 34, 14, 'rgba(167,139,250,.32)', '#7c3aed') + ell(154, 208, -40, 34, 14, 'rgba(167,139,250,.32)', '#7c3aed');
            o += devTx(30, 40, '골짜기 6개', { st: 'font-size:11.5px;font-weight:800' });
            o += devTx(30, 56, '(세 축의 양쪽)', { st: 'font-size:10.5px;opacity:.8' });
            o += devTx(30, 268, '전도 유효 질량 약 0.26', { st: 'font-size:10.5px;font-weight:700;fill:#059669' }) + devTx(30, 284, '상태 밀도 유효 질량 약 1.08', { st: 'font-size:10.5px;font-weight:700;fill:#d97706' });
            o += devTx(30, 298, '(전자 질량 m0 기준, 계산값)', { st: 'font-size:10px;opacity:.7' });
          } else {
            o += phEAxis(70, 296, 30);
            o += phLv(90, 210, 200, '#6b7280', 2.2, .75) + devTx(100, 192, '변형 전: 6개가 같은 높이', { st: 'font-size:10.5px;opacity:.9' });
            o += devAx(214, 200, 246, 200, 'currentColor', .6);
            o += phLv(252, 352, 252, '#2563eb', 3) + devTx(256, 270, '2개: 면에 수직으로 긴 골짜기', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            o += phLv(252, 352, 140, '#9ca3af', 2.2, .8) + devTx(256, 130, '4개: 면 안에서 긴 골짜기', { st: 'font-size:10.5px;opacity:.9' });
            for (let i = 0; i < 6; i++) o += devE(264 + i * 14, 244 - (i % 2) * 5);
            o += devAx(236, 150, 236, 242, '#f59e0b', .95) + devTx(244, 176, '갈라짐', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            o += devTx(86, 284, '전자는 낮은 두 골짜기에 모이고,', { st: 'font-size:10px;opacity:.85' }) + devTx(86, 297, '면 안 방향 질량은 가벼운 횡 질량(약 0.19)', { st: 'font-size:10px;opacity:.85' });
          }
          const cap = { one: '길쭉한 타원체: 방향마다 다른 질량', six: '여섯 골짜기가 합쳐져 등방적인 전도', strain: '면 방향 인장: 골짜기가 갈라져 가벼워진다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      'sub-barrier': {
        title: '서브스레숄드 전류: 장벽을 넘는 열의 꼬리',
        states: [
          { id: 'tail', label: '① 장벽과 열의 꼬리', desc: '꺼진 트랜지스터에서도 소스와 채널 사이에는 에너지 장벽이 있다. 소스의 전자는 열에너지 때문에 에너지가 제각각이고, 장벽보다 큰 에너지를 가진 전자가 극히 일부 있다. 이 전자들이 장벽을 넘어 드레인으로 가는 것이 서브스레숄드 전류이며, 전자들의 이동은 전계가 아니라 농도 차이에 의한 확산이다.' },
          { id: 'lower', label: '② 게이트가 장벽을 낮춘다', desc: '게이트 전압을 올리면 채널 표면의 전위가 올라가 장벽이 낮아진다. 장벽이 낮아질수록 넘을 수 있는 전자의 비율은 지수 함수처럼 급격히 늘어난다. 그래서 문턱 전압 아래에서도 전류가 게이트 전압에 지수적으로 반응한다.' },
          { id: 'cap', label: '③ 게이트 전압의 일부만 전달', desc: '게이트 전압은 산화막 용량과 공핍층 용량으로 나뉜다. 표면 전위로 전달되는 몫은 Cox/(Cox+Cd)이고, 나머지는 공핍층이 가져간다. 몸체 계수 m(1+Cd/Cox)가 1보다 클수록 같은 게이트 전압 변화가 장벽을 덜 낮추고, 스윙이 그만큼 커진다.' },
          { id: 'temp', label: '④ 온도가 오르면', desc: '전자 수를 에너지에 따라 로그로 그리면 기울기가 −1/kT인 직선이다. 온도가 오르면 기울기가 완만해져서, 같은 장벽을 넘는 전자가 크게 늘어난다. 이 때문에 스윙은 절대온도에 비례한다.' },
        ],
        svg(s) {
          let o = '';
          const prof = (lift, drop) => {
            const pts = [];
            for (let x = 70; x <= 350; x += 5) {
              const t = (x - 70) / 280;
              let y;
              if (x < 150) y = 214;
              else if (x < 210) y = 214 - lift * (0.5 - 0.5 * Math.cos(Math.PI * (x - 150) / 60));
              else if (x < 270) y = 214 - lift + (lift + drop) * (0.5 - 0.5 * Math.cos(Math.PI * (x - 210) / 60));
              else y = 214 + drop;
              pts.push([x, +y.toFixed(1)]);
            }
            return pts;
          };
          const poly = (p) => 'M' + p.map(a => a.join(' ')).join(' L');
          if (s.id === 'tail' || s.id === 'lower') {
            o += phEAxis(52, 296, 30);
            const lift0 = 88, lift1 = s.id === 'lower' ? 50 : lift0;
            if (s.id === 'lower') o += pvdL(poly(prof(lift0, 18)), { sw: 2, dash: '5 4', so: .45 });
            o += pvdL(poly(prof(lift1, 18)), { c: '#d97706', sw: 3, so: .95 });
            o += devTx(110, 252, '소스', { a: 'middle', st: 'font-size:11.5px;font-weight:800' }) + devTx(240, 252, '채널', { a: 'middle', st: 'font-size:11.5px;font-weight:800' }) + devTx(318, 252, '드레인', { a: 'middle', st: 'font-size:11.5px;font-weight:800' });
            o += devTx(352, 224, '전도대 바닥', { a: 'end', st: 'font-size:10px;opacity:.7' });
            // 소스의 전자: 에너지가 높을수록 드물다
            const rows = [[206, 7], [196, 5], [186, 3], [176, 2], [164, 1]];
            rows.forEach(([y, n]) => { for (let i = 0; i < n; i++) o += devE(76 + i * 11 + (y % 3) * 2, y); });
            const top = 214 - lift1;
            const topY = top + 0;
            o += pvdL(`M126 ${topY} H280`, { dash: '3 4', so: .5 });
            o += devTx(286, topY + 4, s.id === 'lower' ? '낮아진 장벽' : '장벽 높이', { st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            const nOver = s.id === 'lower' ? 3 : 1;
            for (let i = 0; i < nOver; i++) o += devE(224 + i * 12, topY - 8 - (i % 2) * 6);
            o += devAx(236 + nOver * 6, topY - 14, 300, topY + 14 + (s.id === 'lower' ? 0 : 6), '#3b82f6', .95);
            o += devTx(72, 142, '에너지가 높을수록', { st: 'font-size:10.5px;opacity:.85' }) + devTx(72, 155, '전자가 드물다(꼬리)', { st: 'font-size:10.5px;opacity:.85' });
            if (s.id === 'lower') {
              o += devAx(166, 214 - lift0 + 6, 166, 214 - lift1 + 2, '#10b981', .95);
              o += devTx(160, 186, '게이트 ↑', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#059669' });
              o += devTx(200, 282, '장벽이 낮아질수록 넘는 전자가 지수적으로 증가', { a: 'middle', st: 'font-size:10px;opacity:.85' });
            } else {
              o += devTx(200, 282, '전자는 열에너지로 장벽을 넘는다 (확산 전류)', { a: 'middle', st: 'font-size:10px;opacity:.85' });
            }
          } else if (s.id === 'cap') {
            // 직렬 용량 모형
            const cap = (y, label, sub) => pvdL(`M150 ${y} H250`, { sw: 2.6, so: .9 }) + pvdL(`M150 ${y + 10} H250`, { sw: 2.6, so: .9 }) + pvdL(`M200 ${y - 22} V${y}`, { so: .8 }) + pvdL(`M200 ${y + 10} V${y + 32}`, { so: .8 }) + devTx(262, y + 9, label, { st: 'font-size:11.5px;font-weight:800' }) + devTx(262, y + 23, sub, { st: 'font-size:10px;opacity:.8' });
            o += pvdL('M200 40 V60', { so: .8 }) + devTx(200, 32, '게이트', { a: 'middle', st: 'font-size:11.5px;font-weight:800' });
            o += cap(82, 'Cox', '산화막 용량');
            o += `<circle cx="200" cy="146" r="4" fill="#f59e0b"/>` + devTx(212, 150, '표면(채널)', { st: 'font-size:11px;font-weight:800;fill:#d97706' });
            o += pvdL('M200 114 V146', { so: .8 }) + pvdL('M200 146 V170', { so: .8 });
            o += cap(172, 'Cd', '공핍층 용량');
            o += pvdL('M200 214 V232', { so: .8 }) + pvdL('M184 232 H216', { sw: 2, so: .9 }) + pvdL('M190 238 H210', { sw: 2, so: .9 }) + pvdL('M195 244 H205', { sw: 2, so: .9 });
            o += devTx(200, 258, '기판(0 V)', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
            o += devAx(110, 60, 110, 142, '#3b82f6', .95) + devTx(100, 100, '게이트 전압', { a: 'end', st: 'font-size:11px;font-weight:800;fill:#2563eb' }) + devTx(100, 114, '변화 ΔV', { a: 'end', st: 'font-size:11px;font-weight:800;fill:#2563eb' });
            o += devAx(330, 146, 330, 112, '#d97706', .95) + devTx(336, 98, '표면 전위', { st: 'font-size:10.5px;font-weight:800;fill:#d97706' }) + devTx(336, 111, '변화 ΔV/m', { st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            o += devTx(200, 286, 'm = 1 + Cd/Cox  (보통 1.2~1.5)', { a: 'middle', st: 'font-size:11px;font-weight:800' });
          } else {
            // 로그 분포
            o += pvdL('M70 40 V270 H350', { so: .6 });
            o += devTx(64, 48, '전자 수', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(64, 60, '(로그)', { a: 'end', st: 'font-size:10px;opacity:.7' }) + devTx(350, 286, '전자의 에너지 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            o += pvdL('M70 80 L350 204', { c: '#3b82f6', sw: 2.8, so: .95 }) + pvdL('M70 80 L350 154', { c: '#ef4444', sw: 2.8, so: .95 });
            o += devTx(330, 240, '낮은 온도: 기울기 가파름', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#2563eb' }) + devTx(344, 116, '높은 온도: 완만', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            o += pvdL('M260 40 V270', { dash: '4 4', so: .6 }) + devTx(262, 50, '장벽 높이', { st: 'font-size:10.5px;font-weight:700' });
            o += `<circle cx="260" cy="${80 + (260 - 70) / 280 * 124}" r="4" fill="#3b82f6"/><circle cx="260" cy="${80 + (260 - 70) / 280 * 74}" r="4" fill="#ef4444"/>`;
            o += pvdL(`M260 ${80 + (260 - 70) / 280 * 74} V${80 + (260 - 70) / 280 * 124}`, { c: '#f59e0b', sw: 1.6, so: .9 });
            o += devTx(252, 190, '장벽을 넘는', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#d97706' }) + devTx(252, 203, '전자가 크게 늘어남', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            o += devTx(210, 300, '스윙 = m (kT/q) ln10 → 절대온도에 비례', { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
          }
          const cap = { tail: '열 분포의 꼬리가 장벽을 넘는다', lower: '장벽이 낮아지면 전류가 지수적으로 늘어난다', cap: '게이트 전압은 용량 비율로 나뉜다', temp: '온도가 오르면 같은 장벽에서 전류가 늘어난다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      'sce-curves': {
        title: '단채널 효과가 드러나는 곡선들',
        states: [
          { id: 'roll', label: '① 문턱 전압 롤오프', desc: '채널이 충분히 길면 문턱 전압은 길이와 상관없이 일정하다. 채널이 어느 길이 아래로 짧아지면 소스와 드레인이 채널 아래 전하의 일부를 대신 만들어 게이트가 만들어야 할 전하가 줄고, 문턱 전압이 급격히 내려간다.' },
          { id: 'dibl', label: '② DIBL', desc: '드레인 전압을 높이면 드레인의 전계가 소스 쪽 장벽을 낮춰서, 같은 게이트 전압에서 전류가 늘고 곡선이 왼쪽으로 옮겨 간다. 이동한 전압을 드레인 전압의 차이로 나눈 값이 DIBL이고, 게이트 전압이 0인 꺼짐 상태의 전류가 이만큼 커진다.' },
          { id: 'ss', label: '③ 스윙 악화', desc: '긴 채널의 곡선은 가파르게 꺼진다. 짧은 채널에서는 게이트가 채널 전위를 충분히 잡지 못해 기울기가 완만해지고, 같은 문턱 전압이어도 게이트 전압 0에서의 꺼짐 전류가 훨씬 커진다.' },
          { id: 'lam', label: '④ 구조별 척도 길이', desc: '짧은 채널 효과가 채널 길이에 따라 줄어드는 정도는 척도 길이라는 값으로 정리된다. 게이트가 채널을 더 많은 면에서 감싸는 구조일수록 척도 길이가 짧아서, 같은 채널 길이에서도 영향이 작고 더 짧은 채널까지 쓸 수 있다. 그림은 경향만 나타낸 개략도이다.' },
        ],
        svg(s) {
          let o = '';
          const dec = (v, vt, ss) => { const d = (v - vt) / ss; return d > 0 ? 1.3 * (1 - Math.exp(-d / 1.3)) : d; };
          // 로그 전류 그래프 틀: x=게이트 전압(0~1 V), y=10^-6~10^1(상대)
          const gx = (v) => 70 + v * 270, gy = (d) => 120 - d * 22;
          const logPts = (vt, ss, shift = 0) => { const p = []; for (let v = 0; v <= 1.001; v += 0.02) { const y = Math.min(Math.max(gy(dec(v, vt, ss)), 34), 282); p.push(gx(v).toFixed(1) + ' ' + y.toFixed(1)); } return 'M' + p.join(' L'); };
          const axes = (xl, yl) => pvdL('M70 36 V284 H350', { so: .6 }) + devTx(64, 46, yl, { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 298, xl, { a: 'end', st: 'font-size:10.5px;opacity:.85' });
          if (s.id === 'roll') {
            o += axes('채널 길이 L →', '문턱 전압');
            const pts = []; for (let L = 0; L <= 1.001; L += 0.02) { const x = 70 + L * 270; const y = 90 + 120 * Math.exp(-L * 4.6) * 0.99; pts.push(x.toFixed(1) + ' ' + Math.min(y, 270).toFixed(1)); }
            // 오른쪽이 긴 채널: L이 클수록 y가 위로(문턱 전압 일정)
            o += pvdL('M' + pts.join(' L'), { c: '#d97706', sw: 3, so: .95 });
            o += pvdL('M70 90 H350', { dash: '4 4', so: .45 }) + devTx(346, 82, '긴 채널의 문턱 전압', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            o += devTx(84, 258, '짧은 채널: 급격히 낮아짐', { st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            o += devTx(210, 126, '충분히 길면 일정', { a: 'middle', st: 'font-size:10.5px;font-weight:700;fill:#059669' });
            o += devAx(84, 242, 84, 214, '#d97706', .8);
            o += devTx(150, 196, '선폭이 흔들리면 문턱 전압도', { st: 'font-size:10px;opacity:.8' }) + devTx(150, 208, '이 기울기만큼 흔들린다', { st: 'font-size:10px;opacity:.8' });
          } else if (s.id === 'dibl') {
            o += axes('게이트 전압 →', '전류(로그)');
            o += pvdL(logPts(0.5, 0.075), { c: '#3b82f6', sw: 3, so: .95 }) + pvdL(logPts(0.38, 0.082), { c: '#ef4444', sw: 3, so: .95 });
            o += pvdL(`M${gx(0)} 36 V284`, { so: 0 }) ;
            o += devTx(gx(0.62), gy(-1.2), '낮은 드레인 전압', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            o += devTx(gx(0.34), gy(0.45), '높은 드레인 전압', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            const yA = gy(dec(0, 0.5, 0.075)), yB = gy(dec(0, 0.38, 0.082));
            o += `<circle cx="${gx(0)}" cy="${yA}" r="4" fill="#3b82f6"/><circle cx="${gx(0)}" cy="${yB}" r="4" fill="#ef4444"/>`;
            o += pvdL(`M${gx(0)} ${yB - 0} V${yA}`, { c: '#f59e0b', sw: 1.6, so: .9 });
            o += devTx(64, 236, '꺼짐 전류', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#d97706' }) + devTx(64, 249, '증가', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            const yc = gy(-2.5), xb = gx(0.5 - 2.5 * 0.075), xr = gx(0.38 - 2.5 * 0.082);
            o += devAx(xb - 2, yc, xr + 2, yc, '#f59e0b', .95) + devTx(xb + 8, yc + 4, '이동폭', { a: 'start', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            o += devTx(210, 314, 'DIBL = 이동폭 ÷ 드레인 전압 차이 (mV/V)', { a: 'middle', st: 'font-size:10px;opacity:.8' });
          } else if (s.id === 'ss') {
            o += axes('게이트 전압 →', '전류(로그)');
            o += pvdL(logPts(0.42, 0.065), { c: '#3b82f6', sw: 3, so: .95 }) + pvdL(logPts(0.42, 0.11), { c: '#ef4444', sw: 3, so: .95 });
            o += devTx(gx(0.5), gy(-1.2), '긴 채널: 가파름', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb' }) + devTx(78, 58, '짧은 채널: 완만함', { st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            const yA = gy(dec(0, 0.42, 0.065)), yB = gy(dec(0, 0.42, 0.11));
            o += `<circle cx="${gx(0)}" cy="${Math.min(yA, 282)}" r="4" fill="#3b82f6"/><circle cx="${gx(0)}" cy="${yB}" r="4" fill="#ef4444"/>`;
            o += devTx(78, 72, '게이트 0 V(점)의 꺼짐 전류가 큼', { st: 'font-size:10.5px;font-weight:700' });
            o += devTx(210, 314, '문턱 전압이 같아도 기울기가 완만하면 더 많이 샌다', { a: 'middle', st: 'font-size:10px;opacity:.8' });
          } else {
            o += pvdL('M70 36 V284 H350', { so: .6 }) + devTx(64, 46, '단채널 효과', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(64, 58, '크기', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 300, '채널 길이 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            const cv = (lam, c) => { const p = []; for (let L = 0.04; L <= 1.001; L += 0.02) p.push((70 + L * 270).toFixed(1) + ' ' + (284 - 232 * Math.exp(-L / lam)).toFixed(1)); return pvdL('M' + p.join(' L'), { c, sw: 3, so: .95 }); };
            o += cv(0.34, '#ef4444') + cv(0.2, '#d97706') + cv(0.11, '#059669');
            o += devTx(346, 58, '벌크 평면: 척도 길이 큼', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' }) + devTx(346, 72, '(영향이 멀리까지)', { a: 'end', st: 'font-size:10px;opacity:.8' });
            o += devTx(250, 170, 'FinFET (게이트 세 면)', { st: 'font-size:10.5px;font-weight:800;fill:#b45309' });
            o += devTx(250, 232, 'GAA (게이트 사방)', { st: 'font-size:10.5px;font-weight:800;fill:#059669' });
            o += pvdL('M150 36 V284', { dash: '4 4', so: .55 }) + devTx(154, 280, '같은 길이', { st: 'font-size:10px;opacity:.8' });
            o += devTx(210, 316, '개략도: 실제 값이 아니라 경향', { a: 'middle', st: 'font-size:10px;opacity:.7' });
          }
          const cap = { roll: '짧아질수록 문턱 전압이 내려간다', dibl: '드레인 전압이 높으면 곡선이 왼쪽으로', ss: '게이트 제어력이 약하면 완만하게 꺼진다', lam: '게이트가 많이 감쌀수록 짧은 채널을 견딘다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 334, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 342');
        },
      },
      'leak-iv': {
        title: '꺼짐 전류의 성분과 변수',
        states: [
          { id: 'parts', label: '① 성분', desc: '게이트 전압에 따른 드레인 전류를 로그 눈금으로 그리면 서브스레숄드 전류는 문턱 전압 아래에서 직선으로 줄어든다. 게이트 전압을 더 낮추면 게이트와 드레인이 겹친 곳의 터널링(GIDL)이 오히려 늘어나 곡선이 다시 올라가고, 게이트 터널링과 접합 누설은 거의 일정한 바닥을 만든다. 실제 꺼짐 전류는 이들의 합이다.' },
          { id: 'temp', label: '② 온도', desc: '온도가 오르면 문턱 전압이 내려가고 스윙도 커져 서브스레숄드 곡선이 크게 올라간다. 터널링으로 흐르는 전류는 온도에 둔감해서 거의 그대로이다. 그래서 고온에서는 서브스레숄드 전류가 꺼짐 전류를 지배하게 된다. 그림의 곡선은 이해를 돕는 개략도이다.' },
          { id: 'vt', label: '③ 문턱 전압 선택', desc: '같은 소자에서 문턱 전압을 낮추면 켜짐 전류는 조금 늘지만 꺼짐 전류는 크게 늘어난다. 곡선이 100 mV 옮겨지면 꺼짐 전류는 스윙으로 정해지는 배수만큼 늘어난다. 그래서 설계에서는 빨라야 하는 경로에만 낮은 문턱 전압의 트랜지스터를 쓰고 나머지에는 높은 값을 쓴다.' },
        ],
        svg(s) {
          let o = '';
          const X0 = 70, XW = 280, V0 = -0.5, V1 = 1.0;
          const gx = (v) => X0 + (v - V0) / (V1 - V0) * XW;
          const gy = (d) => 64 - 26 * d;
          const sub = (v, vt, ss) => { const d = (v - vt) / ss; return d > 0 ? 1.5 * (1 - Math.exp(-d / 1.5)) : d; };
          const sum = (arr) => Math.log10(arr.reduce((a, b) => a + Math.pow(10, b), 0));
          const gidl = (v) => -7.3 - 6.6 * v;
          const gate = (v) => -6.2 + 1.0 * v;
          const jn = () => -7.6;
          const pts = (f) => { const p = []; for (let v = V0; v <= V1 + 1e-6; v += 0.02) { const y = Math.min(Math.max(gy(f(v)), 34), 284); p.push(gx(v).toFixed(1) + ' ' + y.toFixed(1)); } return 'M' + p.join(' L'); };
          const tot = (vt, ss) => (v) => sum([sub(v, vt, ss), gidl(v), gate(v), jn()]);
          o += pvdL(`M${X0} 36 V284 H350`, { so: .6 }) + devTx(64, 46, '전류(로그)', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 300, '게이트 전압 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
          o += pvdL(`M${gx(0)} 36 V284`, { dash: '4 4', so: .55 }) + devTx(gx(0) + 5, 48, '꺼짐 (0 V)', { st: 'font-size:10.5px;font-weight:700' });
          if (s.id === 'parts') {
            const f = (v) => sub(v, 0.5, 0.085);
            o += pvdL(pts(f), { c: '#3b82f6', sw: 2.4, so: .95 }) + pvdL(pts(gidl), { c: '#8b5cf6', sw: 2.4, so: .95 }) + pvdL(pts(gate), { c: '#d97706', sw: 2.4, so: .95 }) + pvdL(pts(jn), { c: '#059669', sw: 2.4, so: .95 });
            o += pvdL(pts(tot(0.5, 0.085)), { sw: 3.4, so: .95 });
            o += devTx(gx(0.62), gy(f(0.62)) + 16, '서브스레숄드', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            o += devTx(gx(-0.47), 212, 'GIDL', { st: 'font-size:10.5px;font-weight:800;fill:#7c3aed' });
            o += devTx(gx(0.25), gy(gate(0.25)) + 18, '게이트 터널링', { st: 'font-size:10.5px;font-weight:800;fill:#b45309' });
            o += devTx(gx(0.32), gy(jn()) + 15, '접합 누설', { st: 'font-size:10.5px;font-weight:800;fill:#059669' });
            o += devTx(gx(-0.47), 96, '굵은 선: 합계', { st: 'font-size:10.5px;font-weight:800' });
          } else if (s.id === 'temp') {
            const t1 = tot(0.5, 0.085), t2 = tot(0.42, 0.102);
            o += pvdL(pts(gidl), { c: '#8b5cf6', sw: 1.6, so: .6, dash: '4 3' }) + pvdL(pts(gate), { c: '#d97706', sw: 1.6, so: .6, dash: '4 3' });
            o += pvdL(pts(t1), { c: '#3b82f6', sw: 3, so: .95 }) + pvdL(pts(t2), { c: '#ef4444', sw: 3, so: .95 });
            o += `<circle cx="${gx(0)}" cy="${gy(t1(0))}" r="4" fill="#3b82f6"/><circle cx="${gx(0)}" cy="${gy(t2(0))}" r="4" fill="#ef4444"/>`;
            o += devTx(gx(0.78), gy(t1(0.78)) + 16, '상온', { st: 'font-size:11px;font-weight:800;fill:#2563eb' });
            o += devTx(gx(0.26), gy(t2(0.26)) - 8, '고온', { a: 'end', st: 'font-size:11px;font-weight:800;fill:#dc2626' });
            o += devTx(350, 252, '터널링 성분은 온도에 둔감(점선)', { a: 'end', st: 'font-size:10px;opacity:.85' });
            o += devTx(gx(0) - 6, 62, '점 = 꺼짐 전류', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
          } else {
            const cs = [[0.65, '#059669'], [0.5, '#3b82f6'], [0.35, '#ef4444']];
            cs.forEach(([vt, c]) => { const t = tot(vt, 0.085); o += pvdL(pts(t), { c, sw: 3, so: .95 }); o += `<circle cx="${gx(0)}" cy="${gy(t(0))}" r="3.8" fill="${c}"/>`; });
            [['낮은 문턱 전압', '#ef4444', 84], ['중간', '#3b82f6', 98], ['높은 문턱 전압', '#059669', 112]].forEach(([t, c, y]) => { o += pvdL(`M76 ${y - 4} H90`, { c, sw: 3, so: .95 }) + devTx(96, y, t, { st: 'font-size:10.5px;font-weight:800;fill:' + c }); });
            o += devTx(gx(0) - 6, 62, '점 = 꺼짐 전류', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            o += devTx(350, 244, '낮은 문턱 전압: 꺼짐 전류는 크게 늘고', { a: 'end', st: 'font-size:10px;opacity:.9' }) + devTx(350, 257, '켜짐 전류는 조금만 늘어난다', { a: 'end', st: 'font-size:10px;opacity:.9' });
          }
          const cap = { parts: '꺼짐 전류는 여러 경로의 합이다', temp: '온도가 오르면 서브스레숄드 전류가 지배한다', vt: '문턱 전압을 낮추면 꺼짐 전류가 급증한다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      // ===== 배치 4: 핫 캐리어·채널 길이 변조·게이트 산화막·FinFET·GAA =====
      'hci-bias': {
        title: '핫 캐리어가 가장 많이 생기는 조건',
        states: [
          { id: 'peak', label: '① 기판 전류의 정점', desc: '드레인 전압을 고정하고 게이트 전압을 올리면 드레인 전류는 계속 늘지만, 충돌 이온화로 생기는 기판 전류는 중간에서 가장 크다. 게이트 전압이 낮으면 흐르는 전자가 적고, 높으면 드레인 끝의 전계가 약해지기 때문이다. 이 정점(게이트 전압이 드레인 전압의 절반 안팎)이 NMOS 핫 캐리어 열화의 최악 조건이다.' },
          { id: 'ldd', label: '② 드레인 끝의 전계', desc: '핫 캐리어를 만드는 것은 드레인 끝에 몰린 강한 가로 방향 전계이다. 드레인 가장자리에 옅게 도핑한 영역(LDD)을 두면 전압이 더 넓은 거리에 나뉘어 전계의 정점이 낮아지고, 같은 전압에서도 뜨거워지는 전자가 줄어든다.' },
          { id: 'temp', label: '③ 온도', desc: '핫 캐리어 열화는 온도가 낮을수록 대체로 심해진다. 낮은 온도에서는 격자 진동이 줄어 전자가 부딪히지 않고 달릴 수 있는 거리(평균 자유 행로)가 길어져, 같은 전계에서도 더 큰 에너지를 얻는다. 열에 의해 망가지는 다른 열화 현상과 경향이 반대인 점이 특징이다.' },
        ],
        svg(s) {
          let o = '';
          const X = (v) => 70 + v * 280;
          const isub = (v) => { const x = v / 0.45; return Math.pow(x, 3) * Math.exp(3 * (1 - x)); };
          const path = (fy, from = 0, to = 1) => { const p = []; for (let v = from; v <= to + 1e-6; v += 0.01) p.push(X(v).toFixed(1) + ' ' + fy(v).toFixed(1)); return 'M' + p.join(' L'); };
          if (s.id === 'peak') {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + devTx(64, 46, '전류', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 298, '게이트 전압 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            o += pvdL(`M${X(0.45)} 40 V270`, { dash: '4 4', so: .5 }) + devTx(X(0.45), 286, 'VG ≈ VD/2', { a: 'middle', st: 'font-size:10.5px;font-weight:700' });
            o += pvdL(path((v) => 270 - 60 * Math.pow(v, 1.6)), { c: '#3b82f6', sw: 2.4, so: .95 });
            o += pvdL(path((v) => 270 - 150 * isub(v)), { c: '#8b5cf6', sw: 3, so: .95 });
            o += devTx(X(0.45) - 8, 112, '기판 전류(충돌 이온화)', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#7c3aed' });
            o += devTx(346, 194, '드레인 전류', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            o += devTx(78, 64, '게이트 전압이 낮으면', { st: 'font-size:10.5px;opacity:.85' }) + devTx(78, 77, '전자가 적다', { st: 'font-size:10.5px;opacity:.85' });
            o += devTx(346, 64, '높으면 드레인 끝의', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(346, 77, '전계가 약해진다', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
          } else if (s.id === 'ldd') {
            o += pvdR(70, 40, 50, 36, 'rgba(52,211,153,.45)') + pvdR(120, 40, 14, 36, 'rgba(52,211,153,.2)') + pvdR(134, 40, 122, 36, 'rgba(148,163,184,.18)') + pvdR(256, 40, 14, 36, 'rgba(52,211,153,.2)') + pvdR(270, 40, 60, 36, 'rgba(52,211,153,.45)');
            o += devTx(95, 62, '소스', { a: 'middle', st: 'font-size:10.5px;font-weight:700' }) + devTx(195, 62, '채널', { a: 'middle', st: 'font-size:10.5px;font-weight:700' }) + devTx(300, 62, '드레인', { a: 'middle', st: 'font-size:10.5px;font-weight:700' });
            o += devTx(263, 90, 'LDD', { a: 'middle', st: 'font-size:10px;font-weight:800;fill:#059669' });
            o += pvdL('M70 112 V270 H350', { so: .6 }) + devTx(64, 124, '가로 전계', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 298, '소스 → 드레인', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            const g = (cx, amp, w) => (x) => 270 - amp * Math.exp(-Math.pow((x - cx) / w, 2));
            const gp = (f) => { const p = []; for (let x = 70; x <= 350; x += 3) p.push(x + ' ' + f(x).toFixed(1)); return 'M' + p.join(' L'); };
            o += pvdL(gp(g(268, 130, 22)), { c: '#ef4444', sw: 2.6, so: .95, dash: '5 4' }) + pvdL(gp(g(262, 80, 40)), { c: '#10b981', sw: 3, so: .95 });
            o += devTx(246, 150, '일반 드레인: 정점이 뾰족하다', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            o += devTx(222, 196, 'LDD: 낮고 넓게 퍼진다', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#059669' });
          } else {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + devTx(64, 46, '기판 전류', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 298, '게이트 전압 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            o += pvdL(path((v) => 270 - 100 * isub(v)), { c: '#3b82f6', sw: 3, so: .95 }) + pvdL(path((v) => 270 - 135 * isub(v)), { c: '#ef4444', sw: 3, so: .95 });
            o += devTx(X(0.45) + 8, 270 - 135 - 4, '낮은 온도', { st: 'font-size:10.5px;font-weight:800;fill:#dc2626' }) + devTx(X(0.45) + 52, 270 - 100 + 14, '상온', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            o += devTx(78, 60, '낮은 온도에서 더 심하다', { st: 'font-size:10.5px;font-weight:800' }) + devTx(78, 74, '평균 자유 행로가 길어져', { st: 'font-size:10.5px;opacity:.85' }) + devTx(78, 87, '같은 전계에서도 더 뜨거워진다', { st: 'font-size:10.5px;opacity:.85' });
          }
          const cap = { peak: '기판 전류가 가장 큰 곳이 최악의 조건', ldd: 'LDD는 전계의 정점을 낮춘다', temp: '핫 캐리어는 낮은 온도에서 심해진다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      'hci-bond': {
        title: '수소 결합이 끊겨 생기는 계면 결함',
        states: [
          { id: 'pass', label: '① 수소로 막은 계면', desc: '실리콘 표면 원자는 산화막과 맞닿는 계면에서 결합 손 하나가 남는다. 이것을 그대로 두면 전자를 붙잡는 결함이 되므로, 제조 마지막 열처리에서 수소를 붙여 결합을 막아 둔다.' },
          { id: 'break', label: '② 뜨거운 전자가 끊는다', desc: '충분한 에너지의 전자가 계면의 실리콘-수소 결합에 부딪치면 수소가 떨어져 나간다. 막혀 있던 결합 손이 다시 열려 계면 결함이 하나 생긴다. 한 번의 충돌이 아니라 여러 번의 충돌이 겹쳐 끊는 경우도 많다고 알려져 있다.' },
          { id: 'shift', label: '③ 특성이 변한다', desc: '결함이 늘수록 전자가 계면에 붙잡혀 문턱 전압이 올라가고, 이동도가 줄어 전류의 기울기도 완만해진다. 스트레스를 가한 뒤의 곡선이 처음보다 오른쪽 아래로 밀린 모양이 된다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id !== 'shift') {
            o += pvdR(70, 60, 270, 70, 'rgba(148,163,184,.22)', { so: .35 }) + devTx(80, 78, 'SiO₂ (산화막)', { st: 'font-size:10.5px;font-weight:700;opacity:.9' });
            o += pvdL('M70 130 H340', { dash: '5 4', so: .55 }) + devTx(336, 148, '계면', { a: 'end', st: 'font-size:10px;opacity:.8' });
            o += pvdR(70, 130, 270, 140, 'rgba(96,165,250,.16)', { so: .25 }) + devTx(80, 266, '실리콘', { st: 'font-size:10.5px;font-weight:700;opacity:.9' });
            for (let i = 0; i < 5; i++) {
              const x = 100 + i * 50, broken = s.id === 'break' && i === 2;
              o += pvdL(`M${x} 182 V250`, { so: .6 }) + `<circle cx="${x}" cy="250" r="10" fill="#60a5fa"/><circle cx="${x}" cy="182" r="10" fill="#60a5fa"/>`;
              if (!broken) o += pvdL(`M${x} 172 V150`, { c: '#f59e0b', sw: 1.6, so: .9 }) + `<circle cx="${x}" cy="146" r="6" fill="#f59e0b"/>`;
              else o += pvdL(`M${x} 172 V158`, { c: '#ef4444', sw: 1.8, so: .95, dash: '2 3' }) + devTx(x + 14, 160, '결합 손', { st: 'font-size:10px;font-weight:800;fill:#dc2626' });
            }
            o += devTx(318, 122, '수소(H)', { a: 'middle', st: 'font-size:10px;font-weight:800;fill:#d97706' });
            if (s.id === 'pass') {
              o += pvdL('M318 126 L254 142', { c: '#f59e0b', sw: 1, so: .7 });
            } else {
              o += `<circle cx="215" cy="100" r="6" fill="#f59e0b"/>` + devAx(206, 132, 213, 108, '#f59e0b', .9);
              o += `<circle cx="86" cy="214" r="5" fill="#3b82f6"/>` + devAx(94, 212, 188, 192, '#3b82f6', .95) + devTx(80, 232, '뜨거운 전자', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
              o += devTx(200, 288, '끊어진 자리 = 계면 결함(트랩)', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            }
          } else {
            const X = (v) => 70 + v * 280;
            const cur = (vt, k) => { const p = []; for (let v = 0; v <= 1.0001; v += 0.02) { const h = Math.max(0, v - vt); p.push(X(v).toFixed(1) + ' ' + (270 - 190 * k * Math.pow(h, 1.15)).toFixed(1)); } return 'M' + p.join(' L'); };
            o += pvdL('M70 36 V270 H350', { so: .6 }) + devTx(64, 46, '드레인 전류', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 298, '게이트 전압 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            o += pvdL(cur(0.3, 1.4), { c: '#3b82f6', sw: 3, so: .95 }) + pvdL(cur(0.38, 1.2), { c: '#ef4444', sw: 3, so: .95, dash: '6 4' });
            o += devTx(X(0.55), 150, '처음', { a: 'end', st: 'font-size:11px;font-weight:800;fill:#2563eb' }) + devTx(X(0.78), 224, '스트레스 후', { a: 'start', st: 'font-size:11px;font-weight:800;fill:#dc2626' });
            o += devAx(X(0.3), 256, X(0.38), 256, '#f59e0b', .95) + devTx(X(0.34), 246, '문턱 전압 상승', { a: 'middle', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
            o += devAx(X(0.85), 136, X(0.85), 172, '#f59e0b', .95) + devTx(X(0.85) - 8, 144, '전류 감소', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
          }
          const cap = { pass: '실리콘 표면 원자마다 수소가 붙어 있다', break: '수소가 떨어지면 결함이 생긴다', shift: '문턱 전압이 오르고 전류가 줄어든다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      'clm-output': {
        title: '출력 특성의 기울기와 채널 길이',
        states: [
          { id: 'ideal', label: '① 이상적인 전류원', desc: '이상적인 트랜지스터는 포화 영역에서 드레인 전압을 올려도 전류가 변하지 않는다. 그러면 곡선이 수평이고 출력 저항이 무한대라서 완벽한 전류원이 된다.' },
          { id: 'real', label: '② 실제 곡선', desc: '실제 소자의 포화 영역 곡선은 오른쪽으로 갈수록 조금씩 올라간다. 이 기울기가 출력 전도도이고 역수가 출력 저항이다. 게이트 전압이 클수록(전류가 클수록) 같은 비율의 기울기가 더 큰 전류 변화를 만든다.' },
          { id: 'length', label: '③ 채널 길이에 따라', desc: '같은 게이트 전압에서 채널이 긴 소자의 곡선은 거의 평평하고 짧은 소자의 곡선은 더 가파르게 올라간다. 채널이 짧을수록 줄어든 길이가 전체에서 차지하는 비율이 크기 때문이다.' },
        ],
        svg(s) {
          let o = '';
          const curve = (h, vs, lam, c, sw, dash) => { const p = []; for (let vd = 0; vd <= 280; vd += 4) { const t = vd / vs; const y = vd < vs ? h * (1 - Math.pow(1 - t, 2)) : h * (1 + lam * (vd - vs)); p.push((70 + vd).toFixed(1) + ' ' + (270 - y).toFixed(1)); } return pvdL('M' + p.join(' L'), { c, sw, so: .95, dash }); };
          o += pvdL('M70 36 V270 H350', { so: .6 }) + devTx(64, 46, '드레인 전류', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 298, '드레인 전압 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
          if (s.id === 'ideal' || s.id === 'real') {
            const lam = s.id === 'ideal' ? 0 : 0.0022;
            [[60, 52, 'VGS₁'], [105, 68, 'VGS₂'], [150, 84, 'VGS₃']].forEach(([h, vs, nm]) => {
              o += curve(h, vs, lam, '#3b82f6', 2.6);
              o += devTx(346, 270 - h * (1 + lam * (280 - vs)) - 6, nm, { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            });
            if (s.id === 'ideal') {
              o += devTx(78, 64, '포화 영역: 기울기 0', { st: 'font-size:10.5px;font-weight:800;fill:#059669' }) + devTx(78, 77, '출력 저항 무한대', { st: 'font-size:10.5px;opacity:.85' });
            } else {
              const x1 = 70 + 170, x2 = 70 + 250, h = 150, y1 = 270 - h * (1 + lam * (170 - 84)), y2 = 270 - h * (1 + lam * (250 - 84));
              o += pvdL(`M${x1} ${y1} H${x2} V${y2}`, { c: '#f59e0b', sw: 1.4, so: .9, dash: '3 3' });
              o += devTx((x1 + x2) / 2, y1 + 14, 'ΔVDS', { a: 'middle', st: 'font-size:10px;font-weight:800;fill:#d97706' }) + devTx(x2 + 6, (y1 + y2) / 2 + 4, 'ΔID', { st: 'font-size:10px;font-weight:800;fill:#d97706' });
              o += devTx(78, 64, '포화 영역의 기울기 = 1/ro', { st: 'font-size:10.5px;font-weight:800;fill:#d97706' }) + devTx(78, 77, '(출력 전도도의 역수)', { st: 'font-size:10.5px;opacity:.85' });
            }
          } else {
            o += curve(120, 64, 0, 'currentColor', 1.4, '4 4');
            o += curve(120, 64, 0.0006, '#3b82f6', 3) + curve(120, 64, 0.003, '#ef4444', 3);
            o += devTx(346, 62, '짧은 채널: 기울기 큼', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            o += devTx(346, 126, '긴 채널: 거의 평평', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            o += devTx(346, 170, '이상적(수평)', { a: 'end', st: 'font-size:10.5px;opacity:.8' });
          }
          const cap = { ideal: '이상적인 전류원은 곡선이 수평이다', real: '실제 곡선은 포화 영역에서도 기울어 있다', length: '짧은 채널일수록 기울기가 크다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      'oxide-growth': {
        title: '열산화막의 성장',
        states: [
          { id: 'reg', label: '① 직선에서 포물선으로', desc: '산화막이 얇을 때는 실리콘 표면에서의 반응이 속도를 정해 두께가 시간에 비례해 자란다. 막이 두꺼워지면 산소가 이미 생긴 산화막을 뚫고 확산해 가야 하므로 성장이 느려져, 두께가 시간의 제곱근에 가깝게 늘어난다. 이 두 구간을 이은 것이 딜-그로브(Deal-Grove) 모델이다.' },
          { id: 'thin', label: '② 얇은 막은 더 빠르다', desc: '건식 산화로 아주 얇은 막(약 25 nm 이하)을 키울 때는 실제 성장이 모델 예측보다 빠르다. 모델은 두꺼운 막에 잘 맞기 때문에, 게이트 산화막처럼 얇은 막에는 초기 구간을 따로 보정한 모델(Massoud 등)을 쓴다.' },
          { id: 'temp', label: '③ 온도의 영향', desc: '온도가 높을수록 반응과 확산이 모두 빨라져 같은 시간에 더 두꺼운 막이 자란다. 같은 두께에 이르는 시간으로 보면, 온도를 올릴수록 시간이 크게 짧아진다. 얇은 게이트 산화막은 제어하기 쉽도록 낮은 온도나 짧은 시간으로 키운다.' },
        ],
        svg(s) {
          let o = '';
          const tau = 0.08, X = (t) => 70 + t * 280;
          const xt = (t, c) => c * (Math.sqrt(1 + t / tau) - 1);
          const path = (f, a = 0, b = 1) => { const p = []; for (let t = a; t <= b + 1e-6; t += 0.01) p.push(X(t).toFixed(1) + ' ' + (270 - f(t)).toFixed(1)); return 'M' + p.join(' L'); };
          o += pvdL('M70 36 V270 H350', { so: .6 }) + devTx(64, 46, '산화막 두께', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 298, '산화 시간 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
          const c0 = 63.7;
          if (s.id === 'reg' || s.id === 'thin') {
            o += pvdL(path((t) => xt(t, c0)), { c: '#3b82f6', sw: 3, so: .95 });
            if (s.id === 'reg') {
              const sl = c0 * (1 / (2 * tau));
              o += pvdL(`M70 270 L${X(0.3)} ${270 - sl * 0.3}`, { c: '#f59e0b', sw: 1.6, so: .9, dash: '4 3' });
              o += pvdL(path((t) => c0 * (Math.sqrt(t / tau) - 1), 0.4, 1), { c: '#10b981', sw: 1.6, so: .9, dash: '4 3' });
              o += devTx(176, 244, '초기: 직선(반응이 속도를 정함)', { st: 'font-size:10.5px;font-weight:800;fill:#d97706' });
              o += devTx(346, 60, '이후: √시간에 비례', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#059669' }) + devTx(346, 73, '(산소 확산이 속도를 정함)', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            } else {
              o += pvdL(path((t) => xt(t, c0) + 20 * (1 - Math.exp(-t / 0.04))), { c: '#ef4444', sw: 3, so: .95 });
              o += devTx(78, 60, '얇은 구간(약 25 nm 이하)에서는', { st: 'font-size:10.5px;opacity:.85' }) + devTx(78, 73, '실제(빨강)가 모델(파랑)보다 빠르다', { st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
              o += devTx(346, 190, '모델', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#2563eb' }) + devTx(346, 66, '실제', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            }
          } else {
            const T = 75;
            [[31.8, '낮은 온도', '#059669'], [63.7, '중간', '#3b82f6'], [82.8, '높은 온도', '#ef4444']].forEach(([c, nm, col]) => {
              o += pvdL(path((t) => xt(t, c)), { c: col, sw: 2.8, so: .95 });
              const t = tau * (Math.pow(T / c + 1, 2) - 1);
              if (t <= 1) o += pvdL(`M${X(t)} ${270 - T} V270`, { c: col, sw: 1.2, so: .8, dash: '3 3' });
              o += devTx(346, 270 - xt(1, c) - 6, nm, { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:' + col });
            });
            o += pvdL(`M70 ${270 - T} H350`, { dash: '4 4', so: .45 }) + devTx(76, 270 - T - 6, '목표 두께', { st: 'font-size:10px;opacity:.85' });
            o += devTx(78, 60, '같은 두께에 이르는 시간이', { st: 'font-size:10.5px;opacity:.85' }) + devTx(78, 73, '온도가 높을수록 짧아진다', { st: 'font-size:10.5px;font-weight:800' });
          }
          const cap = { reg: '얇을 땐 직선, 두꺼워지면 제곱근', thin: '아주 얇은 막은 모델보다 빨리 자란다', temp: '온도가 높을수록 빨리 자란다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      'oxide-defects': {
        title: '산화막 속 결함이 쌓여 파괴로 이어지는 과정',
        states: [
          { id: 'new', label: '① 처음 상태', desc: '막 만든 산화막에는 결함이 거의 없다. 게이트와 채널 사이는 확실한 절연체이고 누설 전류도 작다.' },
          { id: 'stress', label: '② 결함이 쌓인다', desc: '게이트에 전압이 걸린 채 오래 쓰면 산화막을 지나는 전하가 결합을 끊어 결함(트랩)이 무작위로 생겨난다. 결함이 늘수록 전자가 결함을 징검다리 삼아 새는 전류가 서서히 커진다.' },
          { id: 'break', label: '③ 길이 이어지면 파괴', desc: '결함이 우연히 게이트에서 채널까지 한 줄로 이어지면 그 길로 전류가 쏟아져 절연이 깨진다(시간 의존 절연 파괴, TDDB). 산화막이 얇을수록 이어야 할 거리가 짧아서 적은 결함으로도 파괴가 일어난다.' },
        ],
        svg(s) {
          let o = '';
          o += pvdR(80, 50, 240, 30, 'rgba(251,191,36,.5)') + devTx(200, 70, '게이트', { a: 'middle', st: 'font-size:11px;font-weight:800' });
          o += pvdR(80, 80, 240, 90, 'rgba(148,163,184,.22)') + devTx(326, 128, '산화막', { st: 'font-size:10.5px;font-weight:700' });
          o += pvdR(80, 170, 240, 46, 'rgba(96,165,250,.3)') + devTx(200, 198, '실리콘 채널', { a: 'middle', st: 'font-size:11px;font-weight:800' });
          o += devAx(62, 80, 62, 170, 'currentColor', .6) + devAx(62, 170, 62, 80, 'currentColor', .6) + devTx(56, 130, 'tox', { a: 'end', st: 'font-size:10.5px;font-weight:800' });
          const pts = [[100, 98], [140, 150], [180, 110], [225, 138], [270, 95], [300, 160], [120, 125], [205, 160], [250, 118], [160, 92], [290, 128], [110, 160], [235, 160], [150, 128], [265, 150]];
          const mark = (x, y, c) => pvdL(`M${x - 3.5} ${y - 3.5} L${x + 3.5} ${y + 3.5} M${x + 3.5} ${y - 3.5} L${x - 3.5} ${y + 3.5}`, { c, sw: 1.8, so: .95 });
          const n = { new: 2, stress: 11, break: 15 }[s.id];
          pts.slice(0, n).forEach(([x, y]) => { o += mark(x, y, '#64748b'); });
          if (s.id === 'break') {
            const ch = [[196, 86], [186, 104], [194, 122], [186, 142], [196, 160], [192, 168]];
            o += pvdL('M' + ch.map(a => a.join(' ')).join(' L'), { c: '#ef4444', sw: 2.2, so: .9, dash: '3 3' });
            ch.forEach(([x, y]) => { o += mark(x, y, '#ef4444'); });
            o += devAx(250, 70, 204, 108, '#ef4444', .9) + devTx(254, 70, '전류 경로', { st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
          }
          const note = { new: ['새 산화막: 결함이 거의 없다', '누설 전류가 작다'], stress: ['오래 쓸수록 결함이 늘어난다', '(약한 누설이 서서히 커진다)'], break: ['얇을수록 이어야 할 거리가 짧아', '적은 결함으로도 파괴가 일어난다'] }[s.id];
          o += devTx(200, 250, note[0], { a: 'middle', st: 'font-size:11px;font-weight:800' }) + devTx(200, 266, note[1], { a: 'middle', st: 'font-size:10.5px;opacity:.85' });
          const cap = { new: '결함이 없는 산화막', stress: '결함이 무작위로 쌓인다', break: '결함의 길이 이어지면 절연이 깨진다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      'fin-width': {
        title: '핀의 크기와 전류',
        states: [
          { id: 'weff', label: '① 유효 폭', desc: '핀 하나에서 전류가 흐르는 길은 윗면과 양옆 두 면이다. 그래서 핀 하나의 유효 폭은 핀 높이의 두 배에 핀 폭을 더한 값이 된다. 높고 좁은 핀일수록 같은 바닥 면적에서 유효 폭이 크다.' },
          { id: 'quant', label: '② 개수 단위의 전류', desc: '핀의 높이는 공정으로 정해져 있어서 설계자는 핀 개수로만 전류를 정한다. 전류가 한 칸씩 뛰는 이 성질을 폭의 양자화라고 부른다. 나노시트는 시트의 폭을 설계로 바꿀 수 있어서 전류를 더 촘촘하게 고를 수 있다.' },
          { id: 'trade', label: '③ 핀 폭의 두 얼굴', desc: '핀이 얇을수록 게이트가 채널을 꽉 잡아 단채널 효과가 줄지만, 너무 얇으면 전자가 계면에 더 자주 부딪혀 이동도가 떨어지고 소스·드레인으로 이어지는 저항이 커진다. 그래서 두 요구의 균형점에서 폭을 고른다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'weff') {
            o += pvdR(60, 215, 100, 40, 'rgba(148,163,184,.3)', { so: .4 }) + pvdR(240, 215, 100, 40, 'rgba(148,163,184,.3)', { so: .4 }) + devTx(110, 240, '절연층', { a: 'middle', st: 'font-size:10px;opacity:.85' });
            o += pvdR(160, 215, 80, 40, 'rgba(96,165,250,.3)', { so: .4 });
            o += pvdR(170, 98, 60, 117, 'rgba(251,191,36,.55)');
            o += pvdR(182, 110, 36, 145, 'rgba(96,165,250,.55)');
            o += pvdL('M182 215 V110 H218 V215', { c: '#10b981', sw: 3.2, so: .95 });
            o += devAx(182, 90, 218, 90, 'currentColor', .7) + devAx(218, 90, 182, 90, 'currentColor', .7) + devTx(200, 80, '핀 폭', { a: 'middle', st: 'font-size:10.5px;font-weight:800' });
            o += devAx(256, 110, 256, 215, 'currentColor', .7) + devAx(256, 215, 256, 110, 'currentColor', .7) + devTx(264, 168, '핀 높이', { st: 'font-size:10.5px;font-weight:800' });
            o += devTx(70, 112, '게이트', { st: 'font-size:10.5px;font-weight:800' }) + devTx(70, 270, '실리콘 기판', { st: 'font-size:10.5px;font-weight:700;opacity:.9' });
            o += devTx(64, 150, '초록 선: 전류가', { st: 'font-size:10px;font-weight:800;fill:#059669' }) + devTx(64, 163, '흐르는 면', { st: 'font-size:10px;font-weight:800;fill:#059669' });
            o += devTx(330, 112, '유효 폭', { a: 'end', st: 'font-size:11px;font-weight:800' }) + devTx(330, 128, '= 2 × 높이', { a: 'end', st: 'font-size:10.5px;opacity:.9' }) + devTx(330, 142, '+ 핀 폭', { a: 'end', st: 'font-size:10.5px;opacity:.9' });
          } else if (s.id === 'quant') {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + devTx(64, 46, '구동 전류', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(350, 298, '핀 개수 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            [1, 2, 3, 4].forEach((n, i) => {
              const x = 100 + i * 62, h = 38 * n;
              o += pvdR(x - 18, 270 - h, 36, h, 'rgba(96,165,250,.5)') + devTx(x, 284, String(n), { a: 'middle', st: 'font-size:10.5px;font-weight:700' });
            });
            o += pvdL('M80 246 L330 98', { c: '#8b5cf6', sw: 2.6, so: .95, dash: '6 4' });
            o += devTx(78, 60, 'FinFET: 핀 개수 단위로만', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            o += devTx(78, 74, '나노시트: 시트 폭으로 촘촘히(보라 점선)', { st: 'font-size:10.5px;font-weight:800;fill:#7c3aed' });
          } else {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + devTx(350, 298, '핀 폭 →', { a: 'end', st: 'font-size:10.5px;opacity:.85' }) + devTx(64, 46, '불리한 정도', { a: 'end', st: 'font-size:10.5px;opacity:.85' });
            const p1 = [], p2 = [];
            for (let x = 80; x <= 340; x += 5) { const t = (x - 80) / 260; p1.push(x + ' ' + (250 - 190 * Math.pow(t, 1.5)).toFixed(1)); p2.push(x + ' ' + (60 + 190 * Math.pow(1 - t, 1.8) * 0.9).toFixed(1)); }
            o += pvdL('M' + p1.join(' L'), { c: '#ef4444', sw: 3, so: .95 }) + pvdL('M' + p2.join(' L'), { c: '#3b82f6', sw: 3, so: .95 });
            o += devTx(340, 214, '단채널 효과', { a: 'end', st: 'font-size:10.5px;font-weight:800;fill:#dc2626' });
            o += devTx(340, 227, '(핀이 넓을수록 커짐)', { a: 'end', st: 'font-size:10px;opacity:.85' });
            o += devTx(84, 56, '이동도 저하·접촉 저항', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb' }) + devTx(84, 69, '(핀이 얇을수록 커짐)', { st: 'font-size:10px;opacity:.85' });
            o += pvdL('M168 40 V270', { dash: '4 4', so: .55 }) + devTx(172, 282, '균형점에서 고른다', { st: 'font-size:10.5px;font-weight:800' });
          }
          const cap = { weff: '핀 하나의 유효 폭은 윗면과 양옆을 합친 값', quant: '핀은 개수 단위, 나노시트는 폭도 조절', trade: '얇을수록 좋은 점과 나쁜 점이 함께 온다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 322, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 334');
        },
      },
      'nanosheet-flow': {
        title: '나노시트 트랜지스터를 만드는 순서',
        states: [
          { id: 'stack', label: '① 번갈아 쌓기', desc: '기판 위에 실리콘과 실리콘 게르마늄(SiGe)을 번갈아 에피택시로 얇게 쌓는다. 실리콘 층이 나중에 채널(나노시트)이 되고 SiGe 층은 자리를 잡아 주다가 사라지는 희생층이다.' },
          { id: 'sd', label: '② 게이트 자리와 소스·드레인', desc: '쌓인 층을 핀 모양으로 식각하고, 그 위에 진짜 게이트가 들어갈 자리를 임시 게이트(더미)로 만든다. 양옆의 적층을 파내고 소스·드레인 결정을 새로 키워 채운다.' },
          { id: 'spacer', label: '③ 안쪽 스페이서', desc: '더미 게이트 아래 SiGe 층의 끝을 옆에서 조금씩 파낸 뒤 절연체로 채운다. 이 안쪽 스페이서가 나중에 들어올 게이트와 소스·드레인 사이를 갈라 기생 용량을 줄인다.' },
          { id: 'release', label: '④ 채널 해방과 게이트', desc: '더미 게이트를 걷어 내고 SiGe만 골라 식각하면 실리콘 시트가 공중에 떠 있는 틈이 생긴다. 그 틈으로 게이트 절연막과 금속을 채우면 게이트가 시트의 사방을 감싼다.' },
        ],
        svg(s) {
          let o = '';
          const SI = 'rgba(96,165,250,.6)', GE = 'rgba(244,114,182,.5)', SD = 'rgba(52,211,153,.5)', DI = 'rgba(71,85,105,.85)', GT = 'rgba(251,191,36,.6)';
          const lv = [{ t: 'ge', y: 238 }, { t: 'si', y: 222 }, { t: 'ge', y: 212 }, { t: 'si', y: 196 }, { t: 'ge', y: 186 }, { t: 'si', y: 170 }];
          const hh = (t) => (t === 'si' ? 16 : 10);
          o += pvdR(50, 250, 300, 36, 'rgba(148,163,184,.3)', { so: .4 }) + devTx(60, 272, '실리콘 기판', { st: 'font-size:10.5px;font-weight:700;opacity:.9' });
          if (s.id === 'stack') {
            lv.forEach(({ t, y }) => { o += pvdR(60, y, 190, hh(t), t === 'si' ? SI : GE, { so: .5 }); });
            o += pvdL('M252 178 H260', { so: .6 }) + pvdL('M252 217 H260', { so: .6 });
            o += devTx(264, 182, '실리콘(채널이 될 층)', { st: 'font-size:10.5px;font-weight:800;fill:#2563eb' });
            o += devTx(264, 221, 'SiGe(사라질 희생층)', { st: 'font-size:10.5px;font-weight:800;fill:#db2777' });
            o += devTx(200, 296, '실리콘과 SiGe를 번갈아 쌓는다', { a: 'middle', st: 'font-size:10.5px;font-weight:800' });
          } else {
            if (s.id !== 'release') {
              o += pvdR(60, 170, 100, 80, SD, { so: .5 }) + pvdR(240, 170, 100, 80, SD, { so: .5 });
              lv.forEach(({ t, y }) => { o += pvdR(160, y, 80, hh(t), t === 'si' ? SI : GE, { so: .5 }); });
              if (s.id === 'spacer') lv.forEach(({ t, y }) => { if (t === 'ge') o += pvdR(160, y, 10, hh(t), DI, { so: .4 }) + pvdR(230, y, 10, hh(t), DI, { so: .4 }); });
              o += pvdR(150, 110, 100, 60, 'rgba(148,163,184,.5)', { so: .5, dash: '4 3' }) + devTx(200, 144, '더미 게이트', { a: 'middle', st: 'font-size:10.5px;font-weight:800' });
              o += pvdR(140, 130, 10, 40, DI, { so: .4 }) + pvdR(250, 130, 10, 40, DI, { so: .4 });
            } else {
              o += pvdR(150, 110, 100, 140, GT, { so: .5 });
              o += pvdR(60, 170, 90, 80, SD, { so: .5 }) + pvdR(250, 170, 90, 80, SD, { so: .5 });
              lv.forEach(({ t, y }) => { if (t === 'ge') o += pvdR(150, y, 10, hh(t), DI, { so: .4 }) + pvdR(240, y, 10, hh(t), DI, { so: .4 }); else o += pvdR(160, y, 80, 16, SI, { so: .6 }); });
              o += devTx(200, 132, '금속 게이트', { a: 'middle', st: 'font-size:10.5px;font-weight:800' });
            }
            o += devTx(110, 214, '소스', { a: 'middle', st: 'font-size:11px;font-weight:800' }) + devTx(290, 214, '드레인', { a: 'middle', st: 'font-size:11px;font-weight:800' });
            const lab = { sd: ['소스·드레인 결정을 새로 키운다', ''], spacer: ['SiGe 끝을 파내고 절연체로 채운다', '(어두운 칸이 안쪽 스페이서)'], release: ['SiGe를 걷어 내고 게이트로 감싼다', '(시트 사이 틈도 게이트가 채운다)'] }[s.id];
            o += devTx(200, 298, lab[0], { a: 'middle', st: 'font-size:10.5px;font-weight:800' });
            if (lab[1]) o += devTx(200, 311, lab[1], { a: 'middle', st: 'font-size:10px;opacity:.85' });
          }
          const cap = { stack: '희생층과 채널층을 번갈아 쌓는다', sd: '임시 게이트를 세우고 소스·드레인을 키운다', spacer: '안쪽 스페이서가 게이트와 소스·드레인을 가른다', release: '희생층을 걷어 내고 게이트를 채운다' }[s.id];
          return dgSvg(s.label, o + devTx(200, 328, cap, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' }), '0 0 400 338');
        },
      },
    });

    // ===== 배치 5: 이온 주입·어닐링·CVD·플라즈마 식각·포토레지스트 =====
    const b5T = (x, y, t, o = {}) => devTx(x, y, t, { a: o.a, st: 'font-size:' + (o.s || 10.5) + 'px;' + (o.b ? 'font-weight:800;' : '') + (o.f ? 'fill:' + o.f + ';' : '') + (o.o ? 'opacity:' + o.o + ';' : '') });
    const b5Cap = (t) => devTx(200, 322, t, { a: 'middle', st: 'font-size:11.5px;font-weight:800;fill:var(--badge-fg)' });
    const b5Dot = (x, y, r, f, o = .9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" fill-opacity="${o}"/>`;
    const b5Lat = (x0, y0, cols, rows, dx, dy, f, r = 3.2) => { let s = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += b5Dot(x0 + i * dx, y0 + j * dy, r, f, .75); return s; };
    const b5G = (cx, w, h, base = 270) => (x) => base - h * Math.exp(-Math.pow((x - cx) / w, 2));
    const b5P = (f, a = 70, b = 350, st = 3) => { const p = []; for (let x = a; x <= b; x += st) p.push(x + ' ' + f(x).toFixed(1)); return 'M' + p.join(' L'); };
    Object.assign(DIAGRAMS, {
      'implant-stopping': {
        title: '주입된 이온이 멈추는 자리',
        states: [
          { id: 'stop', label: '① 멈추는 방식', desc: '실리콘 속으로 들어간 이온은 두 가지 방식으로 에너지를 잃는다. 하나는 원자핵과 부딪히는 것(핵 저지), 다른 하나는 전자의 바다를 헤치며 끌려 나가는 것(전자 저지)이다. 가볍거나 빠른 이온은 전자 저지가 우세해서 깊이 들어가고, 무겁거나 느린 이온은 핵과 자주 부딪혀 얕게 멈추며 격자를 더 많이 망가뜨린다.' },
          { id: 'energy', label: '② 에너지와 깊이', desc: '이온이 멈추는 깊이에는 평균과 흩어짐이 있다. 비정질 같은 물질에서는 그 분포가 종 모양(가우스)에 가깝고, 평균 깊이가 투영 거리(Rp), 퍼진 정도가 표준편차(ΔRp)이다. 에너지를 올리면 분포의 중심이 깊어지고 폭도 넓어진다.' },
          { id: 'dose', label: '③ 도즈와 농도', desc: '도즈는 단위 면적에 넣은 이온의 총 개수이다. 같은 에너지에서 도즈를 두 배로 하면 분포의 모양과 깊이는 그대로이고 높이만 두 배가 된다. 그래서 깊이는 에너지로, 농도는 도즈로 따로 정할 수 있다.' },
          { id: 'channel', label: '④ 채널링과 기울임', desc: '결정 격자에는 원자가 늘어선 사이로 길쭉한 빈 통로가 있다. 이온이 이 통로 방향으로 들어가면 거의 부딪히지 않고 훨씬 깊이 달려가 분포에 긴 꼬리가 생긴다. 이를 막으려고 웨이퍼를 약 7° 기울여 이온이 처음부터 원자와 부딪히게 한다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'stop') {
            o += pvdR(70, 70, 280, 190, 'rgba(96,165,250,.14)', { so: .3 }) + pvdL('M70 70 H350', { sw: 1.6, so: .8 }) + b5T(76, 62, '웨이퍼 표면', { o: .8, s: 10 });
            o += b5Lat(90, 90, 14, 8, 20, 22, '#60a5fa', 2.2);
            o += pvdL('M130 70 L131 100 L129 130 L132 165 L130 200 L131 232', { c: '#f59e0b', sw: 2.6, so: .95 }) + devAx(131, 222, 131, 240, '#f59e0b', .95);
            o += pvdL('M270 70 L282 96 L262 112 L286 128 L270 140', { c: '#ef4444', sw: 2.6, so: .95 }) + b5Dot(270, 140, 4, '#ef4444', 1);
            o += b5T(70, 275, '주황: 가벼운 이온(B), 전자와 부딪히며 서서히 멈춘다', { b: 1, f: '#d97706', s: 10 });
            o += b5T(70, 288, '빨강: 무거운 이온(As), 핵과 부딪혀 얕게 멈추고 격자를 많이 깬다', { b: 1, f: '#dc2626', s: 10 });
            o += b5T(200, 304, '핵 저지: 원자핵과의 충돌  ·  전자 저지: 전자와의 마찰', { a: 'middle', s: 10, b: 1 });
          } else if (s.id === 'energy' || s.id === 'dose') {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + b5T(64, 46, '농도', { a: 'end', o: .85 }) + b5T(350, 298, '깊이 →', { a: 'end', o: .85 });
            if (s.id === 'energy') {
              o += pvdL(b5P(b5G(120, 36, 190)), { c: '#3b82f6', sw: 3, so: .95 }) + pvdL(b5P(b5G(220, 56, 120)), { c: '#ef4444', sw: 3, so: .95 });
              o += pvdL('M120 80 V270', { dash: '4 4', so: .5 }) + pvdL('M220 150 V270', { dash: '4 4', so: .5 }) + b5T(120, 284, 'Rp', { a: 'middle', b: 1, s: 10.5 }) + b5T(220, 284, 'Rp', { a: 'middle', b: 1, s: 10.5 });
              o += pvdL('M220 196 H276', { c: 'currentColor', sw: 1.2, so: .7 }) + b5T(280, 200, 'ΔRp(퍼진 정도)', { b: 1, s: 10 });
              o += b5T(150, 96, '낮은 에너지: 얕고 좁다', { b: 1, f: '#2563eb' }) + b5T(346, 126, '높은 에너지: 깊고 넓고 낮다', { a: 'end', b: 1, f: '#dc2626' });
            } else {
              o += pvdL(b5P(b5G(150, 44, 100)), { c: '#3b82f6', sw: 2.8, so: .95 }) + pvdL(b5P(b5G(150, 44, 200)), { c: '#10b981', sw: 2.8, so: .95 });
              o += pvdL('M150 70 V270', { dash: '4 4', so: .5 }) + b5T(150, 284, 'Rp(그대로)', { a: 'middle', b: 1, s: 10 });
              o += b5T(206, 90, '도즈 2배: 높이만 2배', { b: 1, f: '#059669' }) + b5T(206, 160, '도즈 1배', { b: 1, f: '#2563eb' });
              o += b5T(346, 230, '깊이 = 에너지로,', { a: 'end', s: 10, o: .85 }) + b5T(346, 243, '농도 = 도즈로 정한다', { a: 'end', s: 10, o: .85 });
            }
          } else {
            o += pvdR(70, 70, 280, 190, 'rgba(96,165,250,.1)', { so: .3 }) + pvdL('M70 70 H350', { sw: 1.6, so: .8 });
            for (let i = 0; i < 13; i++) for (let j = 0; j < 8; j++) o += b5Dot(88 + i * 21, 88 + j * 22, 3, '#60a5fa', .8);
            o += pvdL('M109 60 V250', { c: '#ef4444', sw: 2.6, so: .95 }) + devAx(109, 236, 109, 254, '#ef4444', .95);
            o += pvdL('M258 60 L262 76 L254 88 L266 99 L258 108', { c: '#3b82f6', sw: 2.6, so: .95 }) + b5Dot(258, 108, 4, '#3b82f6', 1);
            o += b5T(70, 275, '빨강: 통로 방향으로 들어가 깊이 달려간다(꼬리)', { b: 1, f: '#dc2626', s: 10 });
            o += b5T(70, 288, '파랑: 약 7° 기울이면 처음부터 부딪혀 얕게 멈춘다', { b: 1, f: '#2563eb', s: 10 });
            o += b5T(200, 304, '결정 속 원자 사이에 길쭉한 빈 통로가 있다', { a: 'middle', b: 1, s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ stop: '이온은 핵과 전자에 에너지를 빼앗기며 멈춘다', energy: '에너지가 높을수록 깊고 넓게 퍼진다', dose: '도즈는 분포의 높이를 정한다', channel: '기울여 넣어 통로를 피한다' }[s.id]), '0 0 400 334');
        },
      },
      'implant-damage': {
        title: '주입이 남기는 손상과 복구',
        states: [
          { id: 'cascade', label: '① 충돌 연쇄', desc: '고속 이온이 원자와 부딪히면 원자가 제자리에서 튕겨 나가고, 튕겨 난 원자가 다시 다른 원자를 튕긴다. 이렇게 연쇄적으로 격자 자리가 비고(빈자리) 틈새로 밀려난 원자(틈새 원자)가 생긴다.' },
          { id: 'amorph', label: '② 비정질층과 끝 범위', desc: '도즈가 충분히 크거나 무거운 이온을 쓰면 손상이 겹쳐 표면 쪽이 결정 구조를 잃은 비정질층이 된다. 비정질층이 끝나는 경계 바로 아래에는 남은 틈새 원자들이 모여 있는 끝 범위(EOR) 결함 영역이 생기며, 이것이 어닐링 때 문제를 일으킨다.' },
          { id: 'regrow', label: '③ 재결정화와 활성화', desc: '열을 가하면 비정질층이 아래의 결정을 본떠 아래에서 위로 다시 결정이 되어 간다(고상 에피택시 재성장). 이때 도펀트가 격자 자리를 차지하면 전기적으로 활성화된다. 다만 끝 범위 결함은 이 과정에서도 남아 도펀트를 끌고 다니는 원인이 된다.' },
        ],
        svg(s) {
          let o = pvdR(70, 70, 280, 190, 'rgba(96,165,250,.1)', { so: .3 }) + pvdL('M70 70 H350', { sw: 1.6, so: .8 });
          if (s.id === 'cascade') {
            o += b5Lat(88, 88, 13, 8, 21, 22, '#60a5fa', 3);
            o += pvdL('M160 60 L162 84 L180 106 L170 132', { c: '#f59e0b', sw: 2.6, so: .95 }) + b5Dot(170, 132, 4.5, '#f59e0b', 1);
            [[203, 90], [192, 134], [130, 112], [226, 114], [172, 158]].forEach(([x, y]) => { o += b5Dot(x, y, 3.2, '#ef4444', 1); });
            [[172, 88], [172, 110], [172, 154], [151, 110]].forEach(([x, y]) => { o += `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".7"/>`; });
            o += b5T(70, 275, '빨강: 틈새 원자(밀려난 원자)   빈 원: 빈자리', { b: 1, f: '#dc2626', s: 10 });
            o += b5T(70, 288, '주황: 입사 이온의 경로', { b: 1, f: '#d97706', s: 10 }) + b5T(200, 303, '한 번 부딪히면 많은 원자가 자리를 옮길 수 있다', { a: 'middle', s: 10, o: .85 });
          } else if (s.id === 'amorph') {
            o += pvdR(70, 70, 280, 90, 'rgba(244,114,182,.15)', { so: .3 });
            for (let i = 0; i < 70; i++) o += b5Dot(78 + ((i * 53) % 270), 78 + ((i * 37) % 76), 2.4, '#f472b6', .75);
            o += b5Lat(88, 184, 13, 4, 21, 22, '#60a5fa', 3);
            o += pvdL('M70 160 H350', { dash: '4 3', so: .6 });
            o += b5T(70, 275, '분홍: 비정질층(결정 구조 없음)', { b: 1, f: '#db2777', s: 10 }) + b5T(70, 288, '파랑: 결정 실리콘', { b: 1, f: '#2563eb', s: 10 });
            [[130, 170], [175, 172], [226, 169], [275, 173], [318, 170]].forEach(([x, y]) => { o += `<ellipse cx="${x}" cy="${y}" rx="11" ry="3.4" fill="none" stroke="#ef4444" stroke-width="1.5"/>`; });
            o += b5T(214, 275, '빨간 타원: 끝 범위(EOR) 결함', { b: 1, f: '#dc2626', s: 10 });
            o += b5T(200, 303, '비정질층이 끝나는 경계 바로 아래에 결함이 남는다', { a: 'middle', s: 10, o: .85 });
          } else {
            o += pvdR(70, 70, 280, 50, 'rgba(244,114,182,.15)', { so: .3 });
            for (let i = 0; i < 28; i++) o += b5Dot(78 + ((i * 53) % 270), 78 + ((i * 37) % 36), 2.4, '#f472b6', .75);
            o += b5Lat(88, 138, 13, 5, 21, 22, '#60a5fa', 3);
            [[109, 138], [193, 160], [277, 138], [151, 182], [235, 204], [319, 160]].forEach(([x, y]) => { o += b5Dot(x, y, 4, '#10b981', 1); });
            o += pvdL('M70 120 H350', { c: '#f59e0b', sw: 1.8, so: .9, dash: '5 3' });
            o += b5T(70, 275, '주황 점선: 재결정 경계가 위로 올라간다', { b: 1, f: '#d97706', s: 10 });
            o += b5T(70, 288, '초록: 격자 자리를 차지한 도펀트(활성)', { b: 1, f: '#059669', s: 10 });
            o += b5T(200, 303, '결정이 아래에서 위로 되살아나며 도펀트를 격자에 앉힌다', { a: 'middle', s: 10, o: .85 });
          }
          return dgSvg(s.label, o + b5Cap({ cascade: '충돌이 이어져 격자가 헝클어진다', amorph: '손상이 쌓이면 비정질층이 된다', regrow: '열로 결정을 되살리고 도펀트를 앉힌다' }[s.id]), '0 0 400 334');
        },
      },
      'anneal-budget': {
        title: '열처리의 시간·온도와 도펀트의 움직임',
        states: [
          { id: 'budget', label: '① 열 이력', desc: '도펀트가 퍼지는 양은 온도와 시간이 함께 정한다. 오래 가열하는 노(furnace) 열처리는 확산이 많고, 수 초 이내로 올렸다 내리는 스파이크는 훨씬 덜 퍼진다. 밀리초 단위의 플래시·레이저는 확산을 거의 만들지 않지만 결함 복구가 부족할 수 있다.' },
          { id: 'ted', label: '② 과도 증속 확산', desc: '주입 손상에서 생긴 틈새 원자는 열을 받으면 붕소와 짝을 지어 평소보다 훨씬 빠르게 움직인다. 이 때문에 어닐링 초기에 붕소가 정상 확산 예상보다 깊이 퍼진다. 틈새 원자가 소진되면 이 현상은 멈추기 때문에 과도(transient) 증속 확산이라고 부른다.' },
          { id: 'active', label: '③ 활성과 비활성', desc: '어닐링의 목적은 도펀트를 격자 자리에 앉혀 활성화하는 것이다. 평형 용해도보다 많은 도펀트를 순간적으로 활성화할 수 있지만(준안정), 이후 열공정을 거치면 원래의 평형 수준으로 되돌아가 일부가 다시 비활성이 된다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'budget') {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + b5T(64, 46, '온도', { a: 'end', o: .85 }) + b5T(350, 298, '시간 →', { a: 'end', o: .85 });
            o += pvdL('M70 268 L84 176 H206 L220 268', { c: '#3b82f6', sw: 3, so: .95 });
            o += pvdL('M232 268 L250 118 L268 268', { c: '#f59e0b', sw: 3, so: .95 });
            o += pvdL('M280 268 L287 62 L294 268', { c: '#ef4444', sw: 3, so: .95 });
            o += b5T(78, 166, '노: 낮은 온도에서 오래', { b: 1, f: '#2563eb', s: 10 });
            o += b5T(244, 124, '스파이크: 수 초', { a: 'end', b: 1, f: '#d97706', s: 10 });
            o += b5T(346, 52, '플래시·레이저: 밀리초', { a: 'end', b: 1, f: '#dc2626', s: 10 });
            o += b5T(78, 82, '시간은 실제 비율이 아니다.', { s: 10, o: .85 }) + b5T(78, 95, '높고 짧을수록 확산이 적다', { s: 10, o: .85 });
          } else if (s.id === 'ted') {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + b5T(64, 46, '농도', { a: 'end', o: .85 }) + b5T(350, 298, '깊이 →', { a: 'end', o: .85 });
            const f0 = (x) => 270 - 190 * Math.exp(-Math.pow((x - 90) / 34, 2));
            o += pvdL(b5P(f0), { c: 'currentColor', sw: 1.8, so: .55, dash: '4 4' });
            o += pvdL(b5P((x) => 270 - 190 * Math.exp(-Math.pow((x - 96) / 46, 2))), { c: '#3b82f6', sw: 3, so: .95 });
            o += pvdL(b5P((x) => 270 - 190 * Math.exp(-Math.pow((x - 100) / 76, 2))), { c: '#ef4444', sw: 3, so: .95 });
            o += b5T(346, 150, '빨강: 틈새 원자 때문에', { a: 'end', b: 1, f: '#dc2626', s: 10 }) + b5T(346, 163, '훨씬 깊이 퍼진 붕소', { a: 'end', b: 1, f: '#dc2626', s: 10 });
            o += b5T(346, 200, '파랑: 정상 확산만 있을 때', { a: 'end', b: 1, f: '#2563eb', s: 10 }) + b5T(346, 230, '점선: 주입 직후', { a: 'end', o: .8, s: 10 });
          } else {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + b5T(64, 46, '활성 도펀트', { a: 'end', o: .85 });
            const bars = [[100, 40, '주입 직후'], [190, 190, '재결정·ms 어닐 후'], [280, 120, '이후 열공정']];
            bars.forEach(([x, h, t]) => { o += pvdR(x - 24, 270 - h, 48, h, 'rgba(16,185,129,.55)', { so: .3 }) + b5T(x, 284, t, { a: 'middle', s: 9.5 }); });
            o += pvdL('M76 ' + (270 - 120) + ' H350', { c: '#ef4444', sw: 1.6, so: .9, dash: '5 4' }) + b5T(346, 270 - 120 - 6, '평형 용해도', { a: 'end', b: 1, f: '#dc2626', s: 10 });
            o += devAx(270, 270 - 188, 270, 270 - 126, '#f59e0b', .95) + b5T(262, 270 - 160, '다시 줄어든다', { a: 'end', b: 1, f: '#d97706', s: 10 });
            o += b5T(78, 60, '용해도 위의 활성은 준안정이다', { b: 1, s: 10.5 });
          }
          return dgSvg(s.label, o + b5Cap({ budget: '온도와 시간이 확산의 양을 정한다', ted: '틈새 원자가 붕소를 빠르게 퍼뜨린다', active: '준안정 활성은 열을 받으면 줄어든다' }[s.id]), '0 0 400 334');
        },
      },
      'rtp-chamber': {
        title: '램프 가열 급속 열처리',
        states: [
          { id: 'lamp', label: '① 구조', desc: 'RTP는 웨이퍼만 램프로 직접 가열하는 차가운 벽(cold wall) 방식이다. 챔버와 석영 창은 거의 뜨거워지지 않아 열용량이 작고, 램프를 끄면 곧 식는다. 온도는 웨이퍼에서 나오는 적외선을 읽는 고온계(파이로미터)로 재서 램프 출력을 되먹임으로 조절한다.' },
          { id: 'emis', label: '② 패턴과 방사율', desc: '웨이퍼 위의 막과 패턴이 달라지면 같은 램프 빛도 흡수되는 정도가 다르고, 고온계가 읽는 복사 세기도 달라진다. 그래서 패턴이 다른 구역은 같은 설정에서도 온도가 다르게 오를 수 있고, 잰 값 자체에도 오차가 생긴다.' },
          { id: 'edge', label: '③ 가장자리와 슬립', desc: '웨이퍼 가장자리는 열이 더 빠져나가 온도 분포가 고르지 못하기 쉽다. 온도 차이가 크면 열 응력이 결정에 미끄럼선(슬립)이라는 전위를 만든다. 그래서 램프를 구역별로 나누어 가장자리를 보정한다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'lamp') {
            for (let i = 0; i < 8; i++) o += pvdR(92 + i * 30, 62, 18, 14, 'rgba(245,158,11,.7)', { rx: 4 });
            o += b5T(200, 54, '텅스텐 할로겐 램프', { a: 'middle', b: 1, f: '#d97706', s: 10 });
            o += pvdR(80, 92, 240, 8, 'rgba(148,163,184,.45)', { so: .3 }) + b5T(326, 100, '석영 창', { s: 10, o: .85 });
            o += pvdR(100, 150, 200, 6, 'rgba(96,165,250,.8)', { so: .3 }) + b5T(106, 172, '웨이퍼', { b: 1, s: 10.5 });
            for (let i = 0; i < 6; i++) o += devAx(112 + i * 35, 106, 112 + i * 35, 144, '#f59e0b', .75);
            o += pvdR(80, 214, 240, 8, 'rgba(148,163,184,.45)', { so: .3 });
            o += pvdR(190, 236, 20, 18, 'rgba(139,92,246,.7)', { rx: 3 }) + devAx(200, 230, 200, 160, '#8b5cf6', .9);
            o += b5T(220, 252, '고온계(웨이퍼의 복사를 읽는다)', { b: 1, f: '#7c3aed', s: 10 });
            o += pvdR(60, 82, 280, 148, 'none', { sw: 1.2, so: .45, dash: '4 3' }) + b5T(66, 242, '', {});
            o += b5T(200, 288, '웨이퍼만 뜨겁고, 챔버 벽은 차갑다', { a: 'middle', b: 1, s: 10.5 });
          } else if (s.id === 'emis') {
            const zones = [[80, 'rgba(96,165,250,.8)', '조밀한 패턴'], [160, 'rgba(250,204,21,.6)', '빈 영역'], [240, 'rgba(244,114,182,.6)', '금속막']];
            zones.forEach(([x, c, t]) => { o += pvdR(x, 130, 70, 14, c, { so: .3 }) + b5T(x + 35, 160, t, { a: 'middle', s: 9.5 }); });
            for (let i = 0; i < 9; i++) o += devAx(88 + i * 30, 90, 88 + i * 30, 124, '#f59e0b', .7);
            b5T(0, 0, '');
            const hs = [60, 96, 74];
            zones.forEach(([x, c], i) => { o += pvdR(x + 15, 260 - hs[i], 40, hs[i], 'rgba(239,68,68,.55)', { so: .3 }); });
            o += pvdL('M70 262 H330', { so: .6 }) + b5T(66, 232, '온도', { a: 'end', o: .85, s: 10 });
            o += b5T(200, 288, '같은 램프라도 막에 따라 온도가 다르게 오른다', { a: 'middle', b: 1, s: 10.5 });
          } else {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + b5T(64, 46, '온도', { a: 'end', o: .85 }) + b5T(350, 298, '웨이퍼 중심 → 가장자리', { a: 'end', o: .85 });
            o += pvdL(b5P((x) => 130 + 40 * Math.pow(Math.max(0, (x - 70) / 280), 4) * 3.2), { c: '#ef4444', sw: 3, so: .95 }) + pvdL(b5P((x) => 130 + 10 * Math.pow(Math.max(0, (x - 70) / 280), 4) * 3.2), { c: '#10b981', sw: 3, so: .95 });
            o += b5T(346, 200, '가장자리 열 손실을 그대로 두면', { a: 'end', b: 1, f: '#dc2626', s: 10 }) + b5T(346, 213, '온도가 어긋나 슬립이 생긴다', { a: 'end', b: 1, f: '#dc2626', s: 10 });
            o += b5T(346, 100, '구역별 램프로 보정하면', { a: 'end', b: 1, f: '#059669', s: 10 }) + b5T(346, 113, '평평해진다', { a: 'end', b: 1, f: '#059669', s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ lamp: '램프, 석영 창, 웨이퍼, 고온계', emis: '패턴이 다르면 흡수와 읽기가 달라진다', edge: '가장자리의 온도 차이가 슬립을 만든다' }[s.id]), '0 0 400 334');
        },
      },
      'cvd-regime': {
        title: 'CVD의 속도를 정하는 것',
        states: [
          { id: 'arr', label: '① 온도에 따른 속도', desc: '증착 속도는 두 단계 가운데 느린 쪽이 정한다. 낮은 온도에서는 표면 반응이 느려서 온도에 매우 민감하게 변한다(반응 한계). 온도가 높아지면 반응은 충분히 빨라져서 기체가 표면에 도착하는 속도가 한계가 되고, 이 속도는 온도에 둔감하다(물질 이동 한계).' },
          { id: 'lp', label: '② 반응 한계: LPCVD', desc: '압력을 낮추면 기체 분자가 훨씬 빨리 확산해서 공급이 병목이 아니게 된다. 그러면 표면 반응이 속도를 정하므로, 웨이퍼를 촘촘히 세워 넣어도 모든 웨이퍼 면에 비슷하게 증착된다. 대신 온도를 정밀하게 맞추는 것이 중요하다.' },
          { id: 'pe', label: '③ 플라즈마의 도움', desc: '플라즈마 CVD는 전극 사이의 플라즈마가 전구체 기체를 쪼개 반응성이 큰 조각(라디칼)을 만든다. 열 대신 플라즈마가 반응 에너지를 대 주기 때문에 웨이퍼를 낮은 온도로 유지한 채 막을 얻을 수 있다. 대신 막에 수소가 많이 섞이는 편이다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'arr') {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + b5T(64, 46, '증착 속도(로그)', { a: 'end', o: .85, s: 10 }) + b5T(350, 298, '← 높은 온도      낮은 온도 →', { a: 'end', o: .85 });
            o += pvdL(b5P((x) => { const t = (x - 70) / 280; const mt = 118 + 14 * (1 - t); const kin = 118 + 190 * Math.max(0, t - 0.22); return Math.min(262, Math.max(mt, kin)); }), { c: '#3b82f6', sw: 3.2, so: .95 });
            o += b5T(120, 96, '물질 이동 한계', { b: 1, f: '#2563eb' }) + b5T(120, 109, '(기체 공급이 속도를 정함, 온도에 둔감)', { s: 9.5, o: .85 });
            o += b5T(346, 176, '표면 반응 한계', { a: 'end', b: 1, f: '#dc2626' }) + b5T(346, 189, '(온도에 매우 민감)', { a: 'end', s: 9.5, o: .85 });
            o += pvdL('M168 120 V270', { dash: '4 4', so: .5 }) + b5T(168, 284, '전환점', { a: 'middle', s: 10, b: 1 });
          } else if (s.id === 'lp') {
            o += pvdR(70, 70, 260, 160, 'rgba(148,163,184,.12)', { rx: 8, so: .3, dash: '4 3' });
            for (let i = 0; i < 9; i++) o += pvdR(100 + i * 24, 88, 6, 120, 'rgba(96,165,250,.8)', { so: .25 });
            for (let i = 0; i < 8; i++) { o += devAx(112 + i * 24 + 0, 76, 112 + i * 24, 118, '#10b981', .75); }
            o += devAx(46, 148, 98, 148, '#10b981', .9) + b5T(40, 140, '기체', { a: 'end', b: 1, f: '#059669' }) + devAx(330, 148, 372, 148, '#94a3b8', .8) + b5T(340, 140, '배기', { s: 10, o: .85 });
            o += b5T(200, 250, '압력이 낮아 기체가 빨리 퍼진다', { a: 'middle', b: 1, s: 10.5 }) + b5T(200, 266, '웨이퍼를 촘촘히 세워도 고르게 증착', { a: 'middle', s: 10, o: .85 });
          } else {
            o += pvdR(90, 80, 220, 8, 'rgba(148,163,184,.6)', { so: .3 }) + b5T(200, 74, '상부 전극(RF)', { a: 'middle', b: 1, s: 10 });
            o += pvdR(90, 200, 220, 8, 'rgba(148,163,184,.6)', { so: .3 }) + pvdR(130, 190, 140, 10, 'rgba(96,165,250,.85)', { so: .3 }) + b5T(200, 226, '웨이퍼(낮은 온도)', { a: 'middle', b: 1, s: 10 });
            o += pvdR(90, 90, 220, 100, 'rgba(236,72,153,.14)', { so: .0 }) + b5T(200, 134, '플라즈마', { a: 'middle', b: 1, f: '#db2777', s: 11 });
            [[130, 110], [180, 150], [240, 112], [284, 140], [160, 120]].forEach(([x, y]) => { o += b5Dot(x, y, 4, '#ec4899', .9); });
            o += b5T(200, 160, '', {}) + b5T(98, 158, 'SiH₄, NH₃가 쪼개져', { s: 9.5, o: .9 }) + b5T(98, 170, '반응성 조각이 된다', { s: 9.5, o: .9 });
            [210, 245, 280].forEach((x) => { o += devAx(x, 168, x, 188, '#ec4899', .8); });
            o += b5T(200, 262, '열이 아니라 플라즈마가 반응 에너지를 댄다', { a: 'middle', b: 1, s: 10.5 });
          }
          return dgSvg(s.label, o + b5Cap({ arr: '낮은 온도는 반응 한계, 높은 온도는 공급 한계', lp: '저압에서는 반응이 속도를 정한다', pe: '플라즈마로 낮은 온도에서 증착한다' }[s.id]), '0 0 400 334');
        },
      },
      'etch-synergy': {
        title: '이온이 화학 반응을 도와 깎는 원리',
        states: [
          { id: 'syn', label: '① 합쳐지면 커진다', desc: '반응성 기체만 있어도, 이온 빔만 있어도 실리콘은 느리게 깎인다. 그런데 둘을 동시에 쓰면 속도가 단순한 합보다 훨씬 커진다. 1979년 Coburn과 Winters가 보인 이 시너지가 반응성 이온 식각(RIE)의 바탕이다. 이온이 부딪히는 자리에서만 반응이 빨라지므로 방향성도 얻는다.' },
          { id: 'sheath', label: '② 시스와 이온 에너지', desc: '플라즈마와 웨이퍼 사이에는 전자가 빠져나가 양전하가 남은 얇은 층(시스)이 있고, 여기에 걸리는 전압이 이온을 웨이퍼로 가속한다. ICP나 이중 전원 장비에서는 플라즈마를 만드는 소스 전력은 이온의 개수를, 웨이퍼에 거는 바이어스 전력은 이온의 에너지를 주로 정한다.' },
          { id: 'wall', label: '③ 측벽 보호', desc: '이온은 거의 수직으로 떨어져 바닥의 보호막을 걷어 내며 식각을 이끈다. 측벽에는 이온이 거의 닿지 않아 가스에서 생긴 폴리머 같은 보호막이 남아 옆으로 깎이는 것을 막는다. 이 균형 덕분에 수직한 단면이 얻어진다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'syn') {
            o += pvdL('M70 36 V270 H350', { so: .6 }) + b5T(64, 46, '식각 속도', { a: 'end', o: .85 });
            [[110, 22, '이온만'], [200, 30, '기체만'], [290, 190, '둘 다']].forEach(([x, h, t], i) => { o += pvdR(x - 28, 270 - h, 56, h, i === 2 ? 'rgba(239,68,68,.6)' : 'rgba(96,165,250,.6)', { so: .3 }) + b5T(x, 286, t, { a: 'middle', b: 1, s: 10.5 }); });
            o += b5T(346, 60, '합보다 훨씬 크다', { a: 'end', b: 1, f: '#dc2626' }) + b5T(346, 73, '(세기는 개념적 표시)', { a: 'end', s: 9.5, o: .8 });
          } else if (s.id === 'sheath') {
            o += pvdR(70, 52, 280, 86, 'rgba(236,72,153,.16)', { so: 0 }) + b5T(210, 84, '플라즈마', { a: 'middle', b: 1, f: '#db2777', s: 11 });
            o += pvdR(70, 138, 280, 40, 'rgba(250,204,21,.18)', { so: 0 }) + b5T(78, 156, '시스(양전하층)', { b: 1, f: '#b45309', s: 10 }) + b5T(78, 169, '이온을 가속한다', { b: 1, f: '#b45309', s: 10 });
            o += pvdR(110, 178, 200, 8, 'rgba(96,165,250,.85)', { so: .3 }) + b5T(210, 202, '웨이퍼', { a: 'middle', b: 1, s: 10.5 });
            [170, 205, 240, 275, 308].forEach((x) => { o += b5Dot(x, 110, 4, '#ec4899', 1) + devAx(x, 118, x, 174, '#ec4899', .9); });
            o += pvdR(40, 236, 100, 26, 'rgba(16,185,129,.2)', { rx: 5, so: .5 }) + b5T(90, 253, '소스 전력', { a: 'middle', b: 1, f: '#059669', s: 10.5 }) + b5T(90, 276, '→ 이온의 개수', { a: 'middle', s: 10, o: .9 });
            o += pvdR(260, 236, 100, 26, 'rgba(139,92,246,.2)', { rx: 5, so: .5 }) + b5T(310, 253, '바이어스 전력', { a: 'middle', b: 1, f: '#7c3aed', s: 10.5 }) + b5T(310, 276, '→ 이온의 에너지', { a: 'middle', s: 10, o: .9 });
          } else {
            o += pvdR(70, 100, 100, 28, 'rgba(250,204,21,.5)', { so: .3 }) + pvdR(230, 100, 120, 28, 'rgba(250,204,21,.5)', { so: .3 }) + b5T(120, 92, '마스크', { a: 'middle', s: 10, b: 1 });
            o += pvdR(70, 128, 100, 130, 'rgba(96,165,250,.3)', { so: .3 }) + pvdR(230, 128, 120, 130, 'rgba(96,165,250,.3)', { so: .3 }) + pvdR(170, 214, 60, 44, 'rgba(96,165,250,.3)', { so: .3 });
            o += pvdL('M168 128 V212', { c: '#f59e0b', sw: 3.4, so: .95 }) + pvdL('M232 128 V212', { c: '#f59e0b', sw: 3.4, so: .95 });
            [186, 200, 214].forEach((x) => { o += devAx(x, 70, x, 208, '#ec4899', .9); });
            o += b5T(60, 170, '측벽 보호막', { a: 'end', b: 1, f: '#d97706', s: 10 }) + devAx(62, 172, 164, 172, '#f59e0b', .7);
            o += b5T(346, 288, '바닥: 이온이 보호막을 걷으며 식각', { a: 'end', b: 1, f: '#db2777', s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ syn: '이온과 기체가 함께 있을 때 속도가 크게 오른다', sheath: '소스는 개수를, 바이어스는 에너지를 정한다', wall: '바닥은 이온이, 옆면은 보호막이 지킨다' }[s.id]), '0 0 400 334');
        },
      },
      'etch-arde': {
        title: '패턴이 좁고 깊을수록 느려지는 식각',
        states: [
          { id: 'lag', label: '① 좁은 홈이 늦다', desc: '같은 시간 식각해도 넓은 홈은 깊게, 좁은 홈은 얕게 파인다. 홈이 깊어질수록(종횡비가 커질수록) 식각 속도가 줄어드는 이 현상을 종횡비 의존 식각(ARDE) 또는 RIE lag이라고 한다. 한 웨이퍼 위의 좁고 넓은 패턴이 서로 다른 깊이로 파여 문제가 된다.' },
          { id: 'cause', label: '② 알려진 원인', desc: '깊은 홈의 바닥에는 반응 기체와 이온이 덜 도달하고 부산물도 빠져나오기 어렵다. 이온이 벽에 부딪혀 에너지를 잃거나 마스크와 벽에 쌓인 전하가 이온의 길을 휘게 하는 효과도 거론된다. 어느 원인이 우세한지는 가스와 장비에 따라 다르며 모델마다 강조점이 다르다.' },
        ],
        svg(s) {
          const holes = s.id === 'lag' ? [[90, 90, 120], [210, 40, 84], [280, 18, 52]] : [[150, 30, 150], [230, 36, 120]];
          let d = 'M70 70 H350 V240 H70 Z';
          holes.forEach(([x, w, h]) => { d += ` M${x} 70 H${x + w} V${70 + h} H${x} Z`; });
          let o = `<path d="${d}" fill="rgba(96,165,250,.2)" fill-rule="evenodd"/>` + pvdL('M70 70 H' + holes[0][0], { so: .6 }) + pvdL('M350 70 H' + (holes[holes.length - 1][0] + holes[holes.length - 1][1]), { so: .6 });
          holes.forEach(([x, w, h]) => { o += pvdL(`M${x} 70 V${70 + h} H${x + w} V70`, { sw: 1.6, so: .75 }); });
          if (s.id === 'lag') {
            o += b5T(135, 210, '넓다', { a: 'middle', b: 1, s: 10.5 }) + b5T(230, 210, '중간', { a: 'middle', b: 1, s: 10.5 }) + b5T(289, 210, '좁다', { a: 'middle', b: 1, s: 10.5 });
            o += b5T(135, 224, '가장 깊다', { a: 'middle', s: 10, f: '#dc2626', b: 1 }) + b5T(289, 224, '가장 얕다', { a: 'middle', s: 10, f: '#2563eb', b: 1 });
            o += b5T(200, 262, '같은 시간, 같은 조건', { a: 'middle', s: 10, o: .85 });
          } else {
            [158, 166].forEach((x) => { o += devAx(x, 46, x, 130, '#ec4899', .85); });
            o += pvdL('M176 130 L168 150', { c: '#ec4899', sw: 1.6, so: .8 }) + b5Dot(168, 152, 3, '#ec4899', 1);
            o += devAx(248, 190, 248, 130, '#f59e0b', .85) + b5T(272, 156, '부산물이', { s: 9.5, b: 1, f: '#d97706' }) + b5T(272, 168, '빠져나와야 한다', { s: 9.5, b: 1, f: '#d97706' });
            o += b5T(70, 262, '바닥까지 가는 이온·기체가 줄고 부산물도 나오기 어렵다', { s: 10, b: 1 });
            o += b5T(346, 56, '+ 전하 쌓임, 벽 충돌 등', { a: 'end', s: 9.5, o: .85 });
          }
          return dgSvg(s.label, o + b5Cap({ lag: '좁은 홈일수록 같은 시간에 얕게 파인다', cause: '깊은 바닥에는 공급과 배출이 모두 어렵다' }[s.id]), '0 0 400 334');
        },
      },
      'resist-amplify': {
        title: '화학 증폭형 레지스트가 반응하는 과정',
        states: [
          { id: 'acid', label: '① 노광: 산 만들기', desc: '빛을 받은 자리의 광산 발생제(PAG)가 분해되어 산(H⁺)을 만든다. 이 단계에서는 아직 막의 용해도가 달라지지 않았고, 산의 분포가 잠재적인 상(잠상)으로 저장된 상태이다.' },
          { id: 'peb', label: '② 노광 후 베이크: 연쇄 반응', desc: '열을 가하면 산이 이동하며 고분자의 보호기를 차례로 떼어 낸다. 산은 반응에서 소모되지 않고 다음 보호기로 옮겨 가기 때문에 산 하나가 수백 번에 이르는 반응을 일으킬 수 있다. 보호기가 떨어진 곳은 알칼리 현상액에 녹게 된다.' },
          { id: 'blur', label: '③ 산 확산과 번짐', desc: '산이 노광 경계를 넘어 퍼지면 빛을 받지 않은 쪽에서도 반응이 일어나 패턴이 번지고 거칠어진다. 이를 줄이려고 염기성 첨가제(퀜처)로 산을 붙잡고, 베이크 온도와 시간을 조절한다. 감도와 해상도를 맞바꾸는 선택이다.' },
        ],
        svg(s) {
          let o = pvdR(70, 120, 280, 56, 'rgba(148,163,184,.22)', { so: .3 }) + pvdR(70, 176, 280, 24, 'rgba(96,165,250,.35)', { so: .3 }) + b5T(346, 214, '기판', { a: 'end', s: 10, o: .85 }) + b5T(346, 114, '레지스트 막', { a: 'end', s: 10, o: .85 });
          if (s.id === 'acid') {
            o += pvdR(70, 56, 100, 10, 'rgba(30,41,59,.75)', { so: .3 }) + pvdR(250, 56, 100, 10, 'rgba(30,41,59,.75)', { so: .3 }) + b5T(120, 50, '마스크', { a: 'middle', s: 10, b: 1 });
            [186, 200, 214, 228].forEach((x) => { o += devAx(x, 62, x, 118, '#f59e0b', .85); });
            for (let i = 0; i < 12; i++) { const x = 82 + i * 23, ex = x > 172 && x < 248; o += b5Dot(x, 148, 4, ex ? '#ef4444' : '#94a3b8', ex ? 1 : .6); }
            o += b5T(210, 232, '빨강: 산(H⁺)이 생긴 자리', { a: 'middle', b: 1, f: '#dc2626', s: 10 }) + b5T(210, 246, '회색: 아직 분해되지 않은 PAG', { a: 'middle', s: 10, o: .85 });
          } else if (s.id === 'peb') {
            for (let i = 0; i < 14; i++) { const x = 84 + i * 20, ex = x > 170 && x < 250, open = ex; o += `<rect x="${x - 4}" y="${open ? 166 : 164}" width="8" height="8" fill="${open ? 'none' : '#3b82f6'}" stroke="#3b82f6" stroke-width="1.3" opacity=".9"/>`; }
            o += b5Dot(190, 142, 5, '#ef4444', 1) + b5Dot(232, 146, 5, '#ef4444', 1);
            [[196, 152, 184, 164], [186, 152, 206, 164], [226, 152, 214, 164], [236, 152, 246, 164]].forEach(([a, b, c, d]) => { o += devAx(a, b, c, d, '#ef4444', .8); });
            o += pvdL('M70 132 H350', { c: '#f59e0b', sw: 0, so: 0 }) + b5T(76, 100, '열(PEB)', { b: 1, f: '#d97706', s: 10.5 }) + devAx(100, 104, 100, 120, '#f59e0b', .9);
            o += b5T(210, 232, '파랑 네모: 보호기(막힘)   빈 네모: 떨어져 나가 녹는 상태', { a: 'middle', s: 9.5, o: .9 }) + b5T(210, 246, '산은 소모되지 않고 다음 보호기로 옮겨 간다', { a: 'middle', b: 1, s: 10 });
          } else {
            o += pvdL('M172 100 V200', { c: '#3b82f6', sw: 1.4, so: .9, dash: '4 3' }) + pvdL('M248 100 V200', { c: '#3b82f6', sw: 1.4, so: .9, dash: '4 3' }) + b5T(210, 94, '설계된 노광 경계', { a: 'middle', b: 1, f: '#2563eb', s: 10 });
            [[130, 146], [150, 156], [160, 140], [186, 150], [204, 146], [226, 154], [262, 148], [276, 158], [290, 142]].forEach(([x, y]) => { o += b5Dot(x, y, 3.6, '#ef4444', x > 172 && x < 248 ? 1 : .7); });
            [[140, 164], [284, 164]].forEach(([x, y]) => { o += b5Dot(x, y, 4, '#10b981', 1); });
            o += b5T(346, 232, '초록: 산을 붙잡는 퀜처', { a: 'end', b: 1, f: '#059669', s: 10 }) + b5T(346, 246, '빨강이 경계를 넘으면 패턴이 번진다', { a: 'end', b: 1, f: '#dc2626', s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ acid: '빛은 산을 만들 뿐, 용해도는 아직 그대로이다', peb: '산 하나가 많은 보호기를 연쇄적으로 떼어 낸다', blur: '산이 번질수록 패턴이 흐려진다' }[s.id]), '0 0 400 334');
        },
      },
      'resist-rls': {
        title: '레지스트의 세 가지 요구와 한계',
        states: [
          { id: 'tri', label: '① 해상도·거칠기·감도', desc: '레지스트의 성능은 해상도(R), 선 가장자리 거칠기(L), 감도(S)로 따진다. 감도를 높여 노광량을 줄이면 해상도와 거칠기가 나빠지는 식으로 한 가지를 좋게 하면 다른 것이 희생되는 관계여서 RLS 삼각형이라고 부른다.' },
          { id: 'shot', label: '② 광자 수의 흔들림', desc: '같은 에너지의 빛이라도 EUV 광자 하나의 에너지는 193 nm 빛의 약 14배라서 광자의 개수가 훨씬 적다. 광자가 적으면 어느 자리에 몇 개가 떨어지는지가 우연에 크게 좌우되어(샷 노이즈) 선 가장자리가 흔들리고, 드물게는 선이 끊기거나 이어지는 결함이 생긴다.' },
          { id: 'ntd', label: '③ 같은 막, 반대 현상', desc: '화학 증폭형 포지티브 레지스트는 노광 후 극성이 바뀐다. 알칼리 현상액은 극성이 커진 노광부를 녹이고, 유기 용매(n-부틸 아세테이트 등)는 반대로 극성이 작은 미노광부를 녹인다. 후자가 네거티브 톤 현상(NTD)이며, 밝은 마스크로 좁은 홈과 접촉 구멍을 만들 때 쓰인다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'tri') {
            o += pvdL('M200 60 L90 240 L310 240 Z', { c: 'currentColor', sw: 2, so: .6, fill: 'rgba(139,92,246,.1)' });
            o += b5T(200, 50, '해상도', { a: 'middle', b: 1, f: '#2563eb', s: 12 }) + b5T(80, 258, '거칠기(LER)', { a: 'middle', b: 1, f: '#dc2626', s: 11.5 }) + b5T(320, 258, '감도', { a: 'middle', b: 1, f: '#059669', s: 12 });
            o += b5T(200, 160, '하나를 좋게 하면', { a: 'middle', b: 1, s: 10.5 }) + b5T(200, 175, '다른 둘이 나빠진다', { a: 'middle', b: 1, s: 10.5 });
          } else if (s.id === 'shot') {
            const panel = (x0, n, c, t) => { let q = pvdR(x0, 76, 150, 130, 'rgba(148,163,184,.1)', { so: .35 }); q += pvdR(x0 + 55, 76, 40, 130, 'rgba(250,204,21,.15)', { so: 0 }); for (let i = 0; i < n; i++) q += b5Dot(x0 + 6 + ((i * 97) % 138), 82 + ((i * 53) % 118), 2, c, .9); q += b5T(x0 + 75, 224, t, { a: 'middle', b: 1, f: c, s: 10 }); return q; };
            o += panel(40, 150, '#3b82f6', 'DUV: 광자가 많다') + panel(210, 22, '#ef4444', 'EUV: 광자가 적다');
            o += b5T(200, 252, '같은 선을 그려도 EUV는 점이 드물어 가장자리가 들쭉날쭉', { a: 'middle', s: 10, o: .9 });
          } else {
            const col = (x0, t, f, sol, keepMid) => {
              let q = b5T(x0 + 75, 76, t, { a: 'middle', b: 1, f, s: 10.5 });
              q += pvdR(x0, 96, 150, 38, 'rgba(148,163,184,.22)', { so: .3 }) + pvdR(x0 + 55, 96, 40, 38, 'rgba(244,114,182,.45)', { so: .3 }) + b5T(x0 + 75, 119, '노광', { a: 'middle', s: 9.5 });
              q += devAx(x0 + 75, 140, x0 + 75, 164, 'currentColor', .6) + b5T(x0 + 82, 156, '현상', { s: 9.5, o: .85 });
              if (keepMid) q += pvdR(x0 + 55, 172, 40, 38, 'rgba(244,114,182,.45)', { so: .3 }) + pvdR(x0, 172, 55, 38, 'none', { so: .3, dash: '3 3', sw: 1 }) + pvdR(x0 + 95, 172, 55, 38, 'none', { so: .3, dash: '3 3', sw: 1 });
              else q += pvdR(x0, 172, 55, 38, 'rgba(148,163,184,.22)', { so: .3 }) + pvdR(x0 + 95, 172, 55, 38, 'rgba(148,163,184,.22)', { so: .3 }) + pvdR(x0 + 55, 172, 40, 38, 'none', { so: .3, dash: '3 3', sw: 1 });
              q += b5T(x0 + 75, 232, sol, { a: 'middle', s: 10, b: 1 });
              return q;
            };
            o += col(40, '알칼리 현상', '#2563eb', '노광부가 녹는다', false) + col(210, '유기 용매 현상(NTD)', '#dc2626', '미노광부가 녹는다', true);
            o += b5T(200, 270, '같은 포지티브 레지스트에서 반대 패턴이 나온다', { a: 'middle', s: 10, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ tri: '하나를 좋게 하면 다른 하나가 나빠진다', shot: 'EUV는 광자가 적어 우연의 영향이 크다', ntd: '현상액에 따라 남는 부분이 반대가 된다' }[s.id]), '0 0 400 334');
        },
      },
    });


    // ===== 배치 6: 노광·해상도·EUV·OPC·멀티 패터닝 =====
    Object.assign(DIAGRAMS, {
      'litho-window': {
        title: '초점과 노광량의 여유',
        states: [
          { id: 'bossung', label: '① 초점에 따른 선폭', desc: '초점과 노광량을 바꿔 가며 같은 패턴을 찍고 선폭(CD)을 재면, 초점이 정확할 때 선폭이 가장 크고 벗어날수록 달라지는 곡선이 나온다(보쉬엉 곡선). 선폭이 허용 범위 안에 드는 초점의 폭이 실제 초점 심도이다.' },
          { id: 'window', label: '② 프로세스 윈도우', desc: '허용 범위를 만족하는 초점과 노광량의 조합을 영역으로 그리면 공정 여유(프로세스 윈도우)가 된다. 이 안에서 가장 큰 직사각형의 폭이 초점 심도, 높이가 노광량 여유이며, 둘은 서로 맞바꾸는 관계이다. 높은 NA와 낮은 k₁은 이 영역을 줄인다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'bossung') {
            o += pvdL('M70 40 V260 H350', { so: .6 }) + b5T(64, 50, '선폭', { a: 'end', o: .85 }) + b5T(350, 282, '초점 →', { a: 'end', o: .85 });
            o += pvdR(70, 85, 280, 30, 'rgba(16,185,129,.14)', { so: 0 }) + b5T(76, 80, '허용 선폭', { s: 10, b: 1, f: '#059669' });
            [['#3b82f6', 40, '노광량 적음'], ['#10b981', 100, '적정'], ['#ef4444', 150, '노광량 많음']].forEach(([c, y0, t]) => {
              const f = (x) => y0 + 70 * Math.pow((x - 210) / 90, 2);
              o += pvdL(b5P(f, 110, 310, 4), { c, sw: 2.8, so: .95 }) + b5T(316, f(310) + 4, t, { s: 9.5, b: 1, f: c });
            });
            o += pvdL('M168 115 V252 M252 115 V252', { dash: '3 3', so: .5 });
            o += devAx(168, 258, 252, 258, 'currentColor', .8) + devAx(252, 258, 168, 258, 'currentColor', .8) + b5T(210, 276, '초점 심도', { a: 'middle', s: 10, b: 1 });
          } else {
            o += pvdL('M70 40 V260 H350', { so: .6 }) + b5T(64, 50, '노광량', { a: 'end', o: .85 }) + b5T(350, 282, '초점 →', { a: 'end', o: .85 });
            o += `<ellipse cx="210" cy="150" rx="110" ry="80" fill="rgba(16,185,129,.2)" stroke="#10b981" stroke-width="2"/>`;
            o += `<ellipse cx="210" cy="150" rx="62" ry="46" fill="rgba(239,68,68,.12)" stroke="#ef4444" stroke-width="2" stroke-dasharray="5 4"/>`;
            o += pvdR(150, 112, 120, 76, 'none', { sw: 1.6, so: .8 }) + b5T(210, 154, '가장 큰 직사각형', { a: 'middle', s: 9.5, b: 1 });
            o += devAx(150, 198, 270, 198, 'currentColor', .8) + b5T(210, 212, '초점 심도', { a: 'middle', s: 10, b: 1 }) + devAx(280, 188, 280, 112, 'currentColor', .8) + b5T(280, 100, '노광량 여유', { a: 'end', s: 10, b: 1 });
            o += b5T(346, 240, '초록: 일반 조건의 윈도우', { a: 'end', s: 10, b: 1, f: '#059669' }) + b5T(346, 254, '빨강 점선: NA↑·k₁↓일 때 줄어든 윈도우', { a: 'end', s: 10, b: 1, f: '#dc2626' });
          }
          return dgSvg(s.label, o + b5Cap(s.id === 'bossung' ? '선폭이 허용 범위인 초점의 폭이 초점 심도이다' : '초점과 노광량이 함께 만드는 공정 여유'), '0 0 400 334');
        },
      },
      'scanner-align': {
        title: '정렬과 초점 맞추기',
        states: [
          { id: 'overlay', label: '① 오버레이', desc: '이전 층 위에 이번 층을 겹쳐 찍을 때 위치가 어긋난 정도가 오버레이 오차이다. 비아가 아래 배선에서 빗나가면 접촉이 불량이거나 옆 배선과 단락된다. 웨이퍼의 정렬 마크 위치를 읽어 스테이지를 보정해 오차를 줄인다.' },
          { id: 'level', label: '② 레벨링', desc: '웨이퍼 표면의 높낮이는 초점 심도에 비해 작지 않다. 레벨 센서가 표면 높이 지도를 먼저 측정하고, 노광하는 동안 스테이지가 웨이퍼를 기울이고 올렸다 내려 초점 면에 표면을 맞춘다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'overlay') {
            o += pvdR(70, 190, 280, 50, 'rgba(148,163,184,.22)', { so: .3 }) + b5T(346, 258, '이전 층 절연막', { a: 'end', s: 10, o: .85 });
            [100, 186, 272].forEach((x) => { o += pvdR(x, 196, 42, 18, 'rgba(59,130,246,.7)', { so: .3 }); });
            o += b5T(78, 232, '아래 배선', { s: 10, b: 1, f: '#2563eb' });
            o += pvdR(70, 140, 280, 50, 'rgba(148,163,184,.12)', { so: .3 });
            o += pvdR(114, 142, 14, 50, 'rgba(239,68,68,.8)', { so: .3 }) + pvdR(200, 142, 14, 50, 'rgba(239,68,68,.8)', { so: .3 }) + pvdR(318, 142, 14, 50, 'rgba(239,68,68,.8)', { so: .3 });
            o += devAx(293, 128, 325, 128, '#dc2626', .95) + b5T(309, 118, '어긋남', { a: 'middle', s: 10, b: 1, f: '#dc2626' });
            o += b5T(130, 112, '이번 층 비아(빨강)', { a: 'middle', s: 10, b: 1, f: '#dc2626' });
            o += pvdR(80, 66, 20, 20, 'none', { sw: 1.6, so: .7 }) + pvdL('M90 62 V90 M76 76 H104', { so: .6 }) + b5T(110, 80, '정렬 마크', { s: 10, b: 1 });
            o += b5T(200, 286, '오른쪽 비아는 배선을 벗어나 접촉이 불량하다', { a: 'middle', s: 10, o: .9 });
          } else {
            o += pvdL('M120 56 H280 L260 80 H140 Z', { c: 'currentColor', sw: 1.6, so: .7, fill: 'rgba(148,163,184,.25)' }) + b5T(290, 70, '투영 렌즈', { s: 10, b: 1 });
            const hgt = (x) => 190 + 16 * Math.sin((x - 70) / 38) * (x > 70 ? 1 : 0);
            let d = 'M70 ' + hgt(70); for (let x = 74; x <= 350; x += 4) d += ' L' + x + ' ' + hgt(x).toFixed(1);
            d += ' V250 H70 Z';
            o += `<path d="${d}" fill="rgba(96,165,250,.3)" stroke="#3b82f6" stroke-width="2"/>`;
            o += pvdL('M120 120 H280', { c: '#10b981', sw: 2.4, so: .95, dash: '6 3' }) + b5T(284, 124, '초점 면', { s: 10, b: 1, f: '#059669' });
            o += pvdL('M70 150 L130 ' + (hgt(130) - 4) + ' L190 150', { c: '#f59e0b', sw: 1.8, so: .9 }) + b5T(70, 142, '레벨 센서', { s: 10, b: 1, f: '#d97706' });
            o += devAx(200, 232, 200, 252, '#ec4899', .9) + b5T(200, 268, '스테이지가 표면을 초점 면에 맞춘다', { a: 'middle', s: 10, b: 1, f: '#db2777' });
            o += b5T(200, 286, '먼저 높이 지도를 재고, 노광 중에 따라 움직인다', { a: 'middle', s: 10, o: .9 });
          }
          return dgSvg(s.label, o + b5Cap(s.id === 'overlay' ? '층과 층의 위치 어긋남이 오버레이 오차이다' : '표면을 초점 면에 맞춰야 선폭이 일정하다'), '0 0 400 334');
        },
      },
    });

    Object.assign(DIAGRAMS, {
      'ret-illumination': {
        title: '조명 모양으로 미세 패턴을 살리기',
        states: [
          { id: 'conv', label: '① 기본 조명', desc: '선과 간격이 반복되는 패턴은 빛을 0차와 ±1차 등으로 갈라 회절시키고, 렌즈가 이 중 최소 두 개를 모아야 줄무늬 상이 만들어진다. 기본 조명(광축 정렬)에서는 피치가 미세해지면 ±1차 빛이 렌즈 밖으로 나가 상이 사라진다.' },
          { id: 'annular', label: '② 환형', desc: '조명을 고리 모양으로 바꾸면 비스듬히 입사하는 빛이 생기고, 회절 무늬가 한쪽으로 밀려 0차와 한쪽 1차가 렌즈 안으로 들어온다. 기본 조명과 사중극의 절충이다.' },
          { id: 'quad', label: '③ 사중극', desc: '대각선 네 점에서 비추면 가로와 세로 방향 패턴을 모두 살릴 수 있다. 사중극 조명은 특정 피치에 맞춰 최적화할 수 있으나 다른 피치에서는 효과가 작아진다.' },
          { id: 'dipole', label: '④ 이중극', desc: '두 점에서 비추면 한 방향으로 늘어선 선·간격에 대해 0차와 1차가 대칭으로 렌즈에 들어와 두 빔 간섭이 되고 대비가 가장 좋다. 직각 방향의 패턴은 별도 노광이 필요해 이중극 조명은 한 방향 패턴에 주로 쓰인다.' },
        ],
        svg(s) {
          const id = s.id, cx1 = 120, cy = 150, r = 52;
          let o = b5T(cx1, 84, '조명(광원 모양)', { a: 'middle', s: 10.5, b: 1 }) + `<circle cx="${cx1}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.5"/>`;
          const fill = 'rgba(245,158,11,.75)';
          if (id === 'conv') o += `<circle cx="${cx1}" cy="${cy}" r="14" fill="${fill}"/>`;
          if (id === 'annular') o += `<circle cx="${cx1}" cy="${cy}" r="${r - 6}" fill="none" stroke="${fill}" stroke-width="12"/>`;
          if (id === 'quad') [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { o += `<circle cx="${cx1 + a * 30}" cy="${cy + b * 30}" r="11" fill="${fill}"/>`; });
          if (id === 'dipole') [-1, 1].forEach((a) => { o += `<circle cx="${cx1 + a * 34}" cy="${cy}" r="12" fill="${fill}"/>`; });
          const cx2 = 290, R = 56;
          o += b5T(cx2, 84, '렌즈 동공과 회절 빛', { a: 'middle', s: 10.5, b: 1 }) + `<circle cx="${cx2}" cy="${cy}" r="${R}" fill="rgba(148,163,184,.1)" stroke="currentColor" stroke-opacity=".6" stroke-width="1.8"/>`;
          const spot = (x, ok, t) => `<circle cx="${x}" cy="${cy}" r="7" fill="${ok ? 'rgba(16,185,129,.9)' : 'none'}" stroke="${ok ? '#059669' : '#ef4444'}" stroke-width="2" ${ok ? '' : 'stroke-dasharray="3 2"'}/>` + b5T(x, cy + 22, t, { a: 'middle', s: 9.5, b: 1, f: ok ? '#059669' : '#dc2626' });
          const sp = id === 'conv' ? [[-80, false, '-1'], [0, true, '0'], [80, false, '+1']] : id === 'annular' ? [[-76, false, '-1'], [-30, true, '0'], [38, true, '+1']] : id === 'quad' ? [[-78, false, '-1'], [-26, true, '0'], [26, true, '+1']] : [[-80, false, '-1'], [-34, true, '0'], [34, true, '+1']];
          sp.forEach(([dx, ok, t]) => { o += spot(cx2 + dx, ok, t); });
          o += b5T(200, 246, id === 'conv' ? '±1차가 렌즈 밖으로: 줄무늬가 안 만들어진다' : '0차와 1차가 함께 들어와 두 빔 간섭이 된다', { a: 'middle', s: 10.5, b: 1, f: id === 'conv' ? '#dc2626' : '#059669' });
          o += b5T(200, 266, '초록: 렌즈가 모은 빛   빨간 점선: 렌즈 밖으로 나간 빛', { a: 'middle', s: 9.5, o: .85 });
          return dgSvg(s.label, o + b5Cap({ conv: '미세 피치에서는 ±1차가 렌즈에 못 들어간다', annular: '비스듬한 빛이 회절 무늬를 렌즈 쪽으로 옮긴다', quad: '가로·세로 두 방향의 패턴을 함께 살린다', dipole: '한 방향의 선·간격에 대비가 가장 좋다' }[id]), '0 0 400 334');
        },
      },
      'ret-psm': {
        title: '위상을 이용해 선명한 경계 만들기',
        states: [
          { id: 'binary', label: '① 일반 마스크', desc: '일반(이진) 마스크에서는 이웃한 두 개구부를 지난 빛의 가장자리가 같은 위상으로 더해져, 어두워야 할 사이 영역에도 빛이 남아 두 패턴이 붙으려 한다.' },
          { id: 'alt', label: '② 교번 위상 반전', desc: '이웃한 개구부 하나에 180°의 위상 차를 주면 사이 영역에서 두 빛이 서로 상쇄되어 확실히 어두워진다. 해상도 향상은 크지만 위상 배치에 제약이 있고 마스크 제작이 어렵다.' },
          { id: 'att', label: '③ 감쇠형 위상 반전', desc: '차광막 대신 빛을 조금(수 %에서 20% 안팎) 통과시키면서 위상을 180° 바꾸는 막을 쓴다. 이 빛이 개구부 가장자리의 퍼진 빛을 상쇄해 경계가 선명해진다. 기존 설계 방식을 그대로 쓸 수 있어 널리 쓰인다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const glass = (y) => pvdR(70, y, 280, 8, 'rgba(148,163,184,.4)', { so: .3 });
          o += glass(66);
          const block = (x, w, c) => pvdR(x, 54, w, 12, c, { so: .3 });
          if (id === 'att') { o += block(70, 110, 'rgba(139,92,246,.6)') + block(220, 130, 'rgba(139,92,246,.6)'); o += b5T(76, 48, '위상 반전막(조금 투과)', { s: 9.5, b: 1, f: '#7c3aed' }); o += b5T(200, 96, '개구부', { a: 'middle', s: 10, b: 1 }); }
          else { o += block(70, 60, 'rgba(30,41,59,.8)') + block(170, 60, 'rgba(30,41,59,.8)') + block(270, 80, 'rgba(30,41,59,.8)'); o += b5T(150, 96, '개구부', { a: 'middle', s: 10, b: 1 }) + b5T(250, 96, '개구부', { a: 'middle', s: 10, b: 1 }); if (id === 'alt') o += pvdR(136, 66, 28, 8, 'rgba(239,68,68,.7)', { so: .3 }) + pvdR(236, 66, 28, 8, 'rgba(59,130,246,.7)', { so: .3 }) + b5T(150, 108, '0°', { a: 'middle', s: 9.5, b: 1, f: '#dc2626' }) + b5T(250, 108, '180°', { a: 'middle', s: 9.5, b: 1, f: '#2563eb' }); }
          const base = 200, A = 48;
          o += pvdL(`M70 ${base} H350`, { so: .5 }) + b5T(64, 130, '빛의 진폭', { a: 'end', s: 9.5, o: .85 });
          const g = (x, c, w) => Math.exp(-Math.pow((x - c) / w, 2));
          if (id === 'att') {
            const f = (x) => g(x, 200, 34) - 0.22 * g(x, 200, 78);
            o += pvdL(b5P((x) => base - A * f(x), 80, 340, 3), { c: '#7c3aed', sw: 3, so: .95 }) + b5T(346, base + 62, '양쪽 가장자리의 음의 진폭이 번진 빛을 지운다', { a: 'end', s: 9.5, b: 1, f: '#7c3aed' });
          } else {
            const sg = id === 'alt' ? -1 : 1;
            o += pvdL(b5P((x) => base - A * g(x, 150, 40), 80, 340, 3), { c: '#ef4444', sw: 1.6, so: .6 }) + pvdL(b5P((x) => base - sg * A * g(x, 250, 40), 80, 340, 3), { c: '#3b82f6', sw: 1.6, so: .6 });
            o += pvdL(b5P((x) => base - A * (g(x, 150, 40) + sg * g(x, 250, 40)), 80, 340, 3), { c: 'currentColor', sw: 3, so: .95 });
            o += pvdL('M200 ' + (base - 60) + ' V' + (base + 56), { dash: '3 3', so: .5 }) + b5T(200, base + 72, id === 'alt' ? '사이는 상쇄되어 0' : '사이에 빛이 남는다', { a: 'middle', s: 10, b: 1, f: id === 'alt' ? '#059669' : '#dc2626' });
          }
          o += b5T(200, 296, id === 'binary' ? '굵은 선: 두 빛의 합' : id === 'alt' ? '굵은 선: 반대 위상이라 합이 사이에서 0' : '굵은 선: 한 개구부의 빛', { a: 'middle', s: 10, o: .9 });
          return dgSvg(s.label, o + b5Cap({ binary: '같은 위상의 빛은 사이 영역에서 더해진다', alt: '반대 위상의 빛은 사이 영역에서 상쇄된다', att: '위상이 반대인 약한 빛이 경계를 날카롭게 한다' }[id]), '0 0 400 334');
        },
      },
      'opc-loop': {
        title: 'OPC가 마스크를 고치는 과정',
        states: [
          { id: 'epe', label: '① 목표와 예측의 차이', desc: '설계가 원하는 모양(목표)을 그대로 마스크에 그리면, 실제 웨이퍼에는 모서리가 둥글고 선 끝이 짧아진 모양이 나온다. 목표 윤곽과 예측 윤곽 사이의 거리를 가장자리 배치 오차(EPE)라고 하며 OPC는 이를 줄이는 방향으로 마스크 가장자리를 움직인다.' },
          { id: 'loop', label: '② 반복 계산', desc: '모델 기반 OPC는 마스크 가장자리를 작은 조각으로 나눠 광학·레지스트 모델로 인쇄 결과를 예측하고, 목표와의 차이만큼 조각을 옮기는 일을 오차가 충분히 작아질 때까지 반복한다. 한 조각을 옮기면 이웃에도 영향이 가서 전체를 함께 맞춰야 한다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'epe') {
            o += pvdL('M110 90 H290 V146 H110 Z', { c: '#2563eb', sw: 2.2, so: .95, dash: '5 3' });
            o += `<path d="M122 92 H266 Q280 92 280 106 V130 Q280 144 266 144 H122 Q112 144 112 134 V102 Q112 92 122 92 Z" fill="none" stroke="#ef4444" stroke-width="2.4"/>`;
            o += b5T(200, 76, '파랑 점선: 설계 목표   빨강: 그대로 노광했을 때 예측', { a: 'middle', s: 10, b: 1 });
            o += devAx(290, 118, 282, 118, '#d97706', .95) + b5T(300, 122, '선 끝이 짧아짐', { s: 10, b: 1, f: '#d97706' });
            o += b5T(200, 176, '모서리가 둥글다', { a: 'middle', s: 10, o: .9 }) + b5T(200, 214, 'EPE: 목표와 예측 윤곽 사이의 거리를 조각마다 잰다', { a: 'middle', s: 10.5, b: 1 });
            o += pvdL('M70 240 H350', { so: .3 }) + b5T(200, 262, '마스크를 목표 그대로 그리면 이렇게 번진다', { a: 'middle', s: 10, o: .9 });
          } else {
            const nodes = [[110, 110, '마스크 모양'], [290, 110, '인쇄 결과 예측'], [290, 200, 'EPE 계산'], [110, 200, '가장자리 이동'], [110, 50, '목표 설계']];
            nodes.forEach(([x, y, t], i) => { o += pvdR(x - 56, y - 16, 112, 32, i === 4 ? 'rgba(16,185,129,.18)' : 'rgba(96,165,250,.18)', { rx: 8, so: .6 }) + b5T(x, y + 4, t, { a: 'middle', s: 10, b: 1 }); });
            o += devAx(166, 110, 232, 110, 'currentColor', .7) + devAx(290, 128, 290, 182, 'currentColor', .7) + devAx(232, 200, 168, 200, 'currentColor', .7) + devAx(110, 182, 110, 128, 'currentColor', .7) + devAx(110, 68, 110, 92, '#059669', .8);
            o += b5T(190, 156, '모델이 인쇄 결과를 예측', { a: 'middle', s: 9.5, o: .85 });
            o += b5T(300, 156, '목표와 비교', { s: 9.5, o: .85 });
            o += b5T(200, 244, '오차가 충분히 작아질 때까지 반복하고 종료', { a: 'middle', s: 10, b: 1, f: '#059669' });
            o += b5T(200, 292, '한 조각을 옮기면 이웃 조각에도 영향이 가서 전체를 함께 맞춘다', { a: 'middle', s: 10, o: .9 });
          }
          return dgSvg(s.label, o + b5Cap(s.id === 'epe' ? '목표와 예측 윤곽의 차이를 줄이는 것이 OPC이다' : '예측하고, 비교하고, 옮기는 일을 반복한다'), '0 0 400 334');
        },
      },
    });

    const b6R = (x, y, w, h, f, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${f};${o.st ? 'stroke:' + o.st + ';stroke-width:1.2;' : 'stroke:none;'}"/>`;
    Object.assign(DIAGRAMS, {
      'euv-source': {
        title: 'EUV 빛을 만드는 과정',
        states: [
          { id: 'pre', label: '① 사전 펄스', desc: '진공 챔버 안에서 지름이 수십 마이크로미터인 용융 주석 방울이 초당 수만 개씩 떨어진다. 약한 레이저(사전 펄스)가 먼저 방울을 때려 얇은 원반 모양으로 펴 두면, 다음 레이저가 더 넓은 면에 닿아 빛으로 바뀌는 비율이 올라간다.' },
          { id: 'main', label: '② 주 펄스와 플라즈마', desc: '펴진 주석 원반을 고출력 CO₂ 레이저가 때리면 주석이 수십만 도의 플라즈마가 된다. 이온화된 주석(Sn⁸⁺~Sn¹⁴⁺ 등)이 에너지를 잃으며 13.5 nm 빛을 내는데, 빛은 사방으로 퍼지고 입력 레이저 에너지 중 EUV로 모이는 몫은 몇 % 수준에 불과하다.' },
          { id: 'collect', label: '③ 집광', desc: '13.5 nm 빛은 거의 모든 물질에 흡수되므로 렌즈를 쓸 수 없다. 플라즈마를 감싸는 타원 모양의 다층 반사 거울(집광기)이 빛을 모아 중간 초점으로 보내고, 거기서 스캐너의 조명부로 이어진다. 주석 부스러기가 집광기에 쌓이므로 수소 가스로 날리고 닦아낸다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'pre') {
            [70, 110].forEach((y) => { o += `<circle cx="250" cy="${y}" r="6" fill="#94a3b8"/>`; });
            o += b5T(266, 74, '주석 방울', { s: 10, b: 1 }) + devAx(250, 124, 250, 138, 'currentColor', .5);
            o += `<circle cx="250" cy="156" r="6" fill="#94a3b8"/>` + devAx(70, 156, 238, 156, '#3b82f6', .95) + b5T(70, 146, '사전 펄스(약한 레이저)', { s: 10, b: 1, f: '#2563eb' });
            o += devAx(250, 170, 250, 200, 'currentColor', .5);
            o += `<ellipse cx="250" cy="226" rx="34" ry="4.5" fill="#94a3b8"/>` + b5T(250, 252, '얇은 원반으로 펴진 주석', { a: 'middle', s: 10, b: 1 });
          } else if (id === 'main') {
            o += `<ellipse cx="240" cy="150" rx="30" ry="4.5" fill="#94a3b8"/>`;
            o += devAx(60, 150, 200, 150, '#dc2626', .95) + pvdL('M60 144 H200 M60 156 H200', { c: '#dc2626', sw: 1.2, so: .5 }) + b5T(60, 134, 'CO₂ 주 펄스(고출력)', { s: 10, b: 1, f: '#dc2626' });
            o += `<circle cx="240" cy="150" r="30" fill="rgba(250,204,21,.4)"/><circle cx="240" cy="150" r="16" fill="rgba(250,204,21,.8)"/>`;
            for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x1 = 240 + 34 * Math.cos(a), y1 = 150 + 34 * Math.sin(a), x2 = 240 + 62 * Math.cos(a), y2 = 150 + 62 * Math.sin(a); o += pvdL(`M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`, { c: '#8b5cf6', sw: 1.6, so: .85 }); }
            o += b5T(240, 232, '주석 플라즈마', { a: 'middle', s: 10, b: 1 }) + b5T(240, 247, '13.5 nm 빛이 사방으로 나간다', { a: 'middle', s: 10, b: 1, f: '#7c3aed' });
          } else {
            o += pvdL('M118 62 Q56 150 118 238', { c: '#0ea5e9', sw: 5, so: .9 }) + b5T(60, 262, '집광 거울(다층막)', { s: 10, b: 1, f: '#0284c7' });
            o += `<circle cx="150" cy="150" r="9" fill="rgba(250,204,21,.85)"/>` + b5T(150, 182, '플라즈마', { a: 'middle', s: 10, b: 1 });
            [[112, 82], [92, 150], [112, 218]].forEach(([x, y]) => { o += devAx(x, y, 320, 150, '#8b5cf6', .8); });
            o += `<circle cx="320" cy="150" r="5" fill="#8b5cf6"/>` + b5T(320, 134, '중간 초점', { a: 'middle', s: 10, b: 1 }) + b5T(326, 204, '→ 스캐너 조명부', { a: 'end', s: 10, o: .9 });
            o += b5T(200, 288, '렌즈 대신 거울: 13.5 nm는 모든 물질에 흡수된다', { a: 'middle', s: 10, o: .9 });
          }
          return dgSvg(s.label, o + b5Cap({ pre: '약한 레이저로 먼저 주석 방울을 편다', main: '주 펄스가 주석을 플라즈마로 만든다', collect: '거울이 사방으로 퍼진 빛을 한 점으로 모은다' }[id]), '0 0 400 334');
        },
      },
      'euv-mask': {
        title: 'EUV 반사형 마스크',
        states: [
          { id: 'layers', label: '① 마스크의 층 구조', desc: 'EUV는 투과해 주는 재료가 없어 마스크도 반사형이다. 기판 위에 몰리브덴과 실리콘을 수십 쌍 번갈아 쌓은 다층막이 빛을 반사하고, 그 위의 흡수체(탄탈럼 계열 등)가 패턴을 이룬다. 빛은 수직이 아니라 약 6° 기울어 입사한다.' },
          { id: 'shadow', label: '② 그림자 효과', desc: '빛이 기울어 들어오므로 흡수체 가장자리의 높이가 그림자를 만든다. 같은 선이라도 방향이 빛의 기울기와 나란한지에 따라 선폭과 위치가 달라지고, 대비도 떨어진다. 이를 마스크 3D 효과라고 하며, 마스크 설계에서 따로 보정해야 한다.' },
        ],
        svg(s) {
          const sh = s.id === 'shadow'; let o = '';
          o += b6R(70, 236, 230, 16, 'rgba(148,163,184,.45)', { st: 'currentColor' }) + b5T(308, 248, '기판', { s: 10, o: .85 });
          for (let i = 0; i < 9; i++) o += b6R(70, 206 + i * 3.4, 230, 1.8, i % 2 ? 'rgba(59,130,246,.85)' : 'rgba(251,191,36,.9)');
          o += b5T(308, 222, 'Mo/Si 다층막', { s: 9.5, b: 1, f: '#0369a1' }) + b5T(308, 234, '(수십 쌍)', { s: 9.5, b: 1, f: '#0369a1' });
          o += b6R(70, 202, 230, 3, 'rgba(16,185,129,.9)') + b5T(308, 205, 'Ru 보호막', { s: 9.5, b: 1, f: '#059669' });
          o += b6R(90, 164, 50, 38, 'rgba(100,116,139,.9)', { st: 'currentColor' }) + b6R(200, 164, 50, 38, 'rgba(100,116,139,.9)', { st: 'currentColor' });
          o += b5T(115, 186, '흡수체', { a: 'middle', s: 10, b: 1, f: '#f1f5f9' }) + b5T(225, 186, '흡수체', { a: 'middle', s: 10, b: 1, f: '#f1f5f9' });
          o += devAx(118, 70, 170, 202, '#ec4899', .95) + b5T(70, 60, '입사(약 6°, 각도는 크게 그림)', { s: 9.5, b: 1, f: '#db2777' });
          o += devAx(170, 202, 222, 70, '#8b5cf6', .95) + b5T(230, 76, '반사', { s: 9.5, b: 1, f: '#7c3aed' });
          if (sh) { o += b6R(140, 198, 16, 5, 'rgba(220,38,38,.95)'); o += b6R(70, 272, 12, 8, 'rgba(220,38,38,.95)') + b5T(88, 280, '흡수체 가장자리의 그림자: 이 구간은 반사가 줄어든다', { s: 9.5, b: 1, f: '#dc2626' }); }
          else o += b5T(200, 290, '투과 마스크가 아니라 거울 위에 패턴을 올린 구조이다', { a: 'middle', s: 10, o: .9 });
          return dgSvg(s.label, o + b5Cap(sh ? '기울어진 빛과 흡수체 높이가 그림자를 만든다' : '다층막이 반사하고 흡수체가 패턴을 만든다'), '0 0 400 334');
        },
      },
      'high-na': {
        title: 'High-NA EUV',
        states: [
          { id: 'cone', label: '① 더 넓게 모으기', desc: '렌즈(거울)가 빛을 모으는 각도가 넓을수록 NA가 크고 더 작은 점으로 모인다. 기존 EUV는 NA 0.33이고 High-NA는 0.55로, 같은 파장으로 더 미세한 패턴을 한 번 노광으로 그릴 수 있다. 대가는 거울이 커지고 설계가 어려워지는 것이다.' },
          { id: 'anamorphic', label: '② 4배와 8배', desc: 'NA를 키우면서 마스크 크기와 거울 배치를 감당하기 위해 가로는 4배, 세로는 8배로 다르게 줄이는 비등방 축소를 쓴다. 대신 한 번에 찍는 영역이 기존의 절반(26×16.5 mm)이 되어 큰 칩은 이어 붙이거나 두 번에 나눠 찍어야 한다.' },
        ],
        svg(s) {
          let o = '';
          if (s.id === 'cone') {
            const cone = (cx, dx, c, t, a) => pvdL(`M${cx - dx} 90 L${cx} 220 L${cx + dx} 90`, { c, sw: 2.6, so: .95 }) + b5T(cx, 76, t, { a: 'middle', s: 11, b: 1, f: c }) + b5T(cx, 260, a, { a: 'middle', s: 10, b: 1, f: c });
            o += cone(115, 49, '#d97706', 'NA 0.33', '모으는 각도가 좁다') + cone(285, 92, '#059669', 'NA 0.55', '모으는 각도가 넓다');
            o += pvdR(70, 220, 90, 8, 'rgba(96,165,250,.55)', { so: .4 }) + pvdR(240, 220, 90, 8, 'rgba(96,165,250,.55)', { so: .4 });
            o += b5T(200, 286, '각도가 클수록 더 작은 점으로 모인다', { a: 'middle', s: 10, o: .9 });
          } else {
            o += pvdR(44, 92, 100, 150, 'rgba(148,163,184,.14)', { so: .6 }) + b5T(94, 82, '마스크', { a: 'middle', s: 10.5, b: 1 });
            o += `<ellipse cx="94" cy="167" rx="30" ry="60" fill="rgba(139,92,246,.35)" stroke="#8b5cf6" stroke-width="2"/>` + b5T(94, 258, '같은 원이 세로로 길게 그려진다', { a: 'middle', s: 9.5, o: .9 });
            o += devAx(150, 167, 220, 167, 'currentColor', .7) + b5T(185, 156, '가로 ÷4', { a: 'middle', s: 9.5, b: 1 }) + b5T(185, 184, '세로 ÷8', { a: 'middle', s: 9.5, b: 1 });
            o += pvdR(240, 92, 90, 100, 'none', { so: .5, dash: '4 3' }) + b5T(285, 82, '웨이퍼: 기존 영역 26×33 mm', { a: 'middle', s: 9.5, o: .9 });
            o += pvdR(240, 92, 90, 50, 'rgba(16,185,129,.2)', { so: .8, sw: 1.8 }) + `<circle cx="285" cy="117" r="9" fill="rgba(139,92,246,.5)" stroke="#8b5cf6" stroke-width="2"/>`;
            o += b5T(285, 214, 'High-NA 영역(초록)', { a: 'middle', s: 10, b: 1, f: '#059669' }) + b5T(285, 228, '26×16.5 mm, 기존의 절반', { a: 'middle', s: 10, b: 1, f: '#059669' });
            o += b5T(285, 258, '웨이퍼에서는 다시 원이 된다', { a: 'middle', s: 9.5, o: .9 });
          }
          return dgSvg(s.label, o + b5Cap(s.id === 'cone' ? 'NA 0.33에서 0.55로: 더 넓은 각도로 모은다' : '가로 4배·세로 8배 축소, 영역은 절반'), '0 0 400 334');
        },
      },
      'sadp-flow': {
        title: '스페이서로 피치 절반 만들기',
        states: [
          { id: 'mandrel', label: '① 맨드릴', desc: '노광과 식각으로 맨드릴(심) 패턴을 만든다. 맨드릴의 피치는 노광 장비가 한 번에 찍을 수 있는 한계 이상이어야 한다.' },
          { id: 'dep', label: '② 스페이서 증착', desc: '맨드릴 위에 얇은 막을 균일하게 덮는다. ALD처럼 단차 피복성이 좋은 증착이 쓰이며, 이 막의 두께가 곧 최종 선폭을 정한다.' },
          { id: 'etch', label: '③ 에치백', desc: '수직 방향 식각으로 평평한 면의 막을 걷어내면 맨드릴 옆면의 막만 남는다. 이 남은 부분이 스페이서이다.' },
          { id: 'pull', label: '④ 맨드릴 제거', desc: '맨드릴만 선택적으로 벗겨내면 맨드릴 하나당 스페이서 둘이 남는다. 선의 개수가 두 배, 피치가 절반이 된다.' },
          { id: 'trans', label: '⑤ 패턴 전사', desc: '스페이서를 마스크로 아래 하드마스크를 식각하면 피치가 절반인 패턴이 만들어진다. 선폭은 노광이 아니라 증착한 막의 두께가 정했기에 노광 오차의 영향이 작다.' },
        ],
        svg(s) {
          const id = s.id, xs = [90, 170, 250, 330]; let o = '';
          o += b6R(60, 220, 320, 28, 'rgba(148,163,184,.4)', { st: 'currentColor' }) + b5T(66, 242, '식각할 막', { s: 9.5, o: .85 });
          if (id !== 'trans') o += b6R(60, 200, 320, 20, 'rgba(100,116,139,.55)', { st: 'currentColor' }) + b5T(374, 213, '하드마스크', { a: 'end', s: 9.5, b: 1, f: '#f1f5f9' });
          else { for (let x = 70; x < 380; x += 40) o += b6R(x, 200, 20, 20, 'rgba(100,116,139,.8)', { st: 'currentColor' }); o += b5T(374, 196, '하드마스크 선', { a: 'end', s: 9.5, b: 1 }); }
          const SP = 'rgba(16,185,129,.85)', MA = 'rgba(245,158,11,.85)';
          if (id === 'mandrel' || id === 'dep') xs.forEach((x) => { o += b6R(x, 150, 20, 50, MA, { st: 'currentColor' }); });
          if (id === 'dep') { o += b6R(60, 180, 320, 20, SP); xs.forEach((x) => { o += b6R(x - 20, 130, 60, 20, SP) + b6R(x - 20, 150, 20, 30, SP) + b6R(x + 20, 150, 20, 30, SP); }); xs.forEach((x) => { o += b6R(x, 150, 20, 50, MA, { st: 'currentColor' }); }); }
          if (id === 'etch' || id === 'pull') xs.forEach((x) => { if (id === 'etch') o += b6R(x, 150, 20, 50, MA, { st: 'currentColor' }); o += b6R(x - 20, 150, 20, 50, SP, { st: 'currentColor' }) + b6R(x + 20, 150, 20, 50, SP, { st: 'currentColor' }); });
          const lab = { mandrel: ['맨드릴', 90, 138, MA], dep: ['스페이서 막(균일한 두께)', 250, 118, SP], etch: ['스페이서(옆면에만 남음)', 250, 140, SP], pull: ['스페이서 쌍', 210, 140, SP], trans: ['', 0, 0, ''] }[id];
          if (lab[0]) o += b5T(lab[1], lab[2], lab[0], { a: 'middle', s: 10, b: 1, f: id === 'mandrel' ? '#d97706' : '#059669' });
          const pitch = id === 'pull' || id === 'trans';
          o += pvdL(pitch ? 'M70 272 H110 M70 266 V278 M110 266 V278' : 'M90 272 H170 M90 266 V278 M170 266 V278', { so: .7 }) + b5T(pitch ? 130 : 190, 276, pitch ? '피치 P/2' : '맨드릴 피치 P', { s: 10, b: 1 });
          o += b5T(200, 294, '', {});
          return dgSvg(s.label, o + b5Cap({ mandrel: '노광으로 만들 수 있는 거친 피치의 심', dep: '막 두께가 최종 선폭을 정한다', etch: '옆면의 막만 남긴다', pull: '선이 두 배로 늘고 피치가 절반이 된다', trans: '스페이서가 새 마스크가 된다' }[id]), '0 96 400 238');
        },
      },
      'lele-flow': {
        title: '두 번 찍고 두 번 식각하기',
        states: [
          { id: 'a', label: '① 첫 번째 노광·식각', desc: '전체 패턴의 절반(A군)을 첫 번째 마스크로 노광하고 식각해 하드마스크에 옮긴다. 각 마스크 안에서는 선 사이가 넉넉하므로 기존 장비로 찍을 수 있다.' },
          { id: 'b', label: '② 두 번째 노광·식각', desc: '두 번째 마스크로 나머지 절반(B군)을 A군 사이사이에 찍는다. 두 번의 노광이 이어져 피치가 절반이 된다.' },
          { id: 'ovl', label: '③ 오버레이 오차', desc: '두 번째 노광이 첫 번째에서 조금만 어긋나도 B선이 한쪽으로 쏠려 이웃과의 간격이 하나는 좁고 하나는 넓어진다. 좁은 쪽은 단락 위험이 커지고 넓은 쪽은 배선 사이 용량과 선폭 균일도에 영향을 준다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b6R(60, 220, 320, 28, 'rgba(148,163,184,.4)', { st: 'currentColor' });
          const A = 'rgba(59,130,246,.85)', B = 'rgba(239,68,68,.85)';
          for (let k = 0; k < 4; k++) o += b6R(90 + k * 80, 170, 20, 50, A, { st: 'currentColor' });
          o += b5T(70, 160, 'A군(첫 번째 마스크)', { s: 10, b: 1, f: '#2563eb' });
          if (id !== 'a') { const d = id === 'ovl' ? 9 : 0; for (let k = 0; k < 3; k++) o += b6R(130 + k * 80 + d, 170, 20, 50, B, { st: 'currentColor' }); o += b5T(330, 160, 'B군', { s: 10, b: 1, f: '#dc2626' }); }
          if (id === 'ovl') { o += pvdL('M110 238 H139 M110 232 V244 M139 232 V244', { c: '#2563eb', so: .95 }) + b5T(124, 256, '넓다', { a: 'middle', s: 9.5, b: 1, f: '#2563eb' }) + pvdL('M159 238 H170 M159 232 V244 M170 232 V244', { c: '#d97706', so: .95 }) + b5T(164, 256, '좁다', { a: 'middle', s: 9.5, b: 1, f: '#d97706' }); o += b5T(200, 280, '한쪽 간격은 넓고 다른 쪽은 좁아진다', { a: 'middle', s: 10, b: 1, f: '#d97706' }); o += devAx(180, 140, 191, 140, '#dc2626', .95) + b5T(180, 130, '어긋남', { a: 'middle', s: 10, b: 1, f: '#dc2626' }); }
          else o += b5T(200, 270, id === 'a' ? '이 마스크만으로는 선 사이가 넉넉하다' : '선 사이가 고르게 나뉜다', { a: 'middle', s: 10, o: .9 });
          return dgSvg(s.label, o + b5Cap({ a: '첫 번째 마스크가 절반을 만든다', b: '두 번째 마스크가 사이를 채운다', ovl: '두 노광의 어긋남이 간격 불균일이 된다' }[id]), '0 106 400 228');
        },
      },
      'pitch-walk': {
        title: '피치 워크',
        states: [
          { id: 'ideal', label: '① 이상적인 경우', desc: '맨드릴 선폭과 스페이서 두께가 목표대로면 만들어진 선 사이의 간격이 모두 같다.' },
          { id: 'walk', label: '② 피치 워크', desc: '맨드릴 선폭이 목표에서 어긋나거나 스페이서 두께가 고르지 않으면, 맨드릴이 있던 간격(S1)과 이웃 맨드릴 사이 간격(S2)이 달라져 선들이 두 가지 간격으로 번갈아 놓인다. 오버레이 오차와 달리 한 번의 노광 안에서 생기는 오차이다.' },
        ],
        svg(s) {
          const w = s.id === 'walk', g = w ? 8 : 0; let o = '';
          o += b6R(60, 220, 320, 28, 'rgba(148,163,184,.4)', { st: 'currentColor' });
          const xs = []; for (let k = 0; k < 7; k++) xs.push(70 + k * 40 + (k % 2 ? g : -g * 0)) ;
          xs.forEach((x, k) => { o += b6R(x, 170, 20, 50, 'rgba(16,185,129,.85)', { st: 'currentColor' }); });
          o += b5T(70, 160, '스페이서로 만든 선', { s: 10, b: 1, f: '#059669' });
          const mk = (x1, x2, t, c) => pvdL(`M${x1} 240 H${x2} M${x1} 234 V246 M${x2} 234 V246`, { c, so: .95 }) + b5T((x1 + x2) / 2, 262, t, { a: 'middle', s: 10, b: 1, f: c });
          if (w) { o += mk(xs[0] + 20, xs[1], 'S1', '#2563eb') + mk(xs[1] + 20, xs[2], 'S2', '#dc2626'); o += b5T(200, 290, 'S1과 S2가 번갈아 반복된다', { a: 'middle', s: 10, b: 1 }); }
          else { o += mk(xs[0] + 20, xs[1], 'S', '#059669') + mk(xs[1] + 20, xs[2], 'S', '#059669'); o += b5T(200, 290, '모든 간격이 같다', { a: 'middle', s: 10, o: .9 }); }
          return dgSvg(s.label, o + b5Cap(w ? '간격이 두 가지로 번갈아 나타난다' : '간격이 모두 같다'), '0 136 400 198');
        },
      },
    });

    // ===== 배치 7: 박막·식각 이론용 그림 =====
    const b7Sub = 'rgba(148,163,184,.4)';
    const b7Path = (d, f, st = true) => `<path d="${d}" style="fill:${f};fill-rule:evenodd;${st ? 'stroke:currentColor;stroke-width:1;stroke-opacity:.6;stroke-linejoin:round' : 'stroke:none'}"/>`;
    const b7Poly = (pts, f) => b7Path('M' + pts.map((p) => p.join(' ')).join(' L') + ' Z', f);
    const b7Lines = (x, y, arr, o = {}) => arr.map((t, i) => b5T(x, y + i * (o.dy || 14), t, { a: o.a, s: o.s || 10, o: o.o || .92, b: o.b })).join('');
    const b7Mask = 'rgba(100,116,139,.6)', b7Film = 'rgba(245,158,11,.45)', b7Under = 'rgba(59,130,246,.42)', b7Poli = 'rgba(139,92,246,.75)';
    Object.assign(DIAGRAMS, {
      'sc-sticking': {
        title: '부착 확률이 단차 피복성을 정한다',
        states: [
          { id: 'hi', label: '부착 확률 높음', desc: '부착 확률이 큰 입자는 홈 입구에 닿는 순간 거의 다 붙는다. 그래서 윗면과 입구에 막이 먼저 두껍게 쌓이고 모서리에는 튀어나온 오버행이 생긴다. 오버행이 입구를 좁히면 안쪽으로 들어오는 입자가 더 줄어 옆면과 바닥은 얇아진다. 스퍼터링 같은 방향성 증착이 여기에 가깝다. 이 그림은 개념도이다.' },
          { id: 'lo', label: '부착 확률 낮음', desc: '부착 확률이 작으면 입자가 표면에 닿아도 대부분 붙지 않고 튕겨 나가 홈 안을 여러 번 오간다. 그동안 입구와 바닥이 비슷한 기회를 얻어 두께가 고르게 쌓인다. ALD와 일부 CVD 반응이 이 경우이다. 같은 홈이라도 부착 확률이 작을수록 피복성이 좋아진다.' },
          { id: 'pinch', label: '입구가 닫히면', desc: '입구의 오버행이 양쪽에서 자라 서로 맞닿으면 입구가 먼저 닫히고, 그 안쪽은 빈 공간(보이드)으로 남는다. 한 번 닫히면 안쪽에는 더 이상 입자가 들어가지 못한다. 보이드는 저항 증가와 신뢰성 문제의 원인이 된다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const F = 'rgba(59,130,246,.8)';
          o += b7Path('M60 130 L160 130 L160 260 L240 260 L240 130 L340 130 L340 290 L60 290 Z', b7Sub);
          if (id === 'hi') {
            o += b7Poly([[60, 130], [160, 130], [160, 260], [240, 260], [240, 130], [340, 130], [340, 114], [232, 114], [222, 126], [222, 138], [226, 160], [231, 200], [235, 245], [236, 257], [164, 257], [165, 245], [169, 200], [174, 160], [178, 138], [178, 126], [168, 114], [60, 114]], F);
            o += devAx(146, 64, 170, 108, '#d97706', .95) + devAx(254, 64, 230, 108, '#d97706', .95) + devAx(200, 64, 200, 140, '#d97706', .45);
            o += b7Lines(66, 196, ['입구·윗면', '두껍다'], { s: 10, b: 1 }) + b7Lines(246, 196, ['바닥·옆면', '얇다'], { s: 10, b: 1 });
          } else if (id === 'lo') {
            o += b7Poly([[60, 130], [160, 130], [160, 260], [240, 260], [240, 130], [340, 130], [340, 120], [231, 120], [231, 251], [169, 251], [169, 120], [60, 120]], F);
            o += pvdL('M200 66 L212 140 L176 186 L226 222 L196 246', { c: '#d97706', dash: '4 3', sw: 1.7, so: .95 }) + b5Dot(196, 246, 3, '#d97706');
            o += b7Lines(66, 196, ['어디나', '거의 같다'], { s: 10, b: 1 }) + b7Lines(246, 196, ['바닥도', '윗면과 비슷'], { s: 10, b: 1 });
          } else {
            o += b7Path('M60 130 L160 130 L160 260 L240 260 L240 130 L340 130 L340 108 L60 108 Z M182 152 L195 141 L205 141 L218 152 L226 215 L232 250 L168 250 L174 215 Z', F);
            o += devAx(146, 58, 172, 98, '#d97706', .95) + devAx(254, 58, 228, 98, '#d97706', .95);
            o += b7Lines(66, 196, ['입구가', '먼저 막힘'], { s: 10, b: 1 }) + b7Lines(246, 196, ['안쪽은 빈 공간', '(보이드)'], { s: 10, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ hi: '닿는 첫 자리에서 거의 다 붙는다', lo: '여러 번 튕기며 안쪽까지 간다', pinch: '입구가 먼저 닫혀 속이 빈다' }[id]), '0 46 400 288');
        },
      },
      'sel-overetch': {
        title: '마스크 소모와 과식각',
        states: [
          { id: 's0', label: '① 식각 시작', desc: '식각이 시작되기 전 단면이다. 마스크가 가린 곳은 그대로 남고 열린 곳만 깎인다. 폭이 넓은 홈과 좁은 홈이 함께 있다. 좁고 깊은 홈은 바닥으로 이온과 라디칼이 덜 도달해 더 천천히 깎인다.' },
          { id: 's1', label: '② 넓은 홈이 먼저 도달', desc: '넓은 홈은 대상막을 다 깎고 하부막에 먼저 닿았다. 좁은 홈은 아직 중간이다. 그동안 마스크도 조금씩 닳아 얇아졌다. 마스크 선택비가 낮을수록 이 닳는 양이 커진다.' },
          { id: 's2', label: '③ 과식각', desc: '좁은 홈이 바닥에 닿을 때까지 식각을 이어 가는 구간이 과식각이다. 이미 드러난 넓은 홈의 하부막은 이 시간 동안 계속 깎인다. 하부막 선택비가 높으면 조금만 파이고 멈춘다.' },
          { id: 's3', label: '④ 선택비가 모자라면', desc: '선택비가 모자라면 두 곳이 동시에 무너진다. 하부막이 과식각을 버티지 못하고 뚫리고, 마스크는 모서리부터 닳아 패턴이 둥글어진다. 이 그림은 학습용 개념도이며 두께와 홈 폭의 비율은 실제와 다르다.' },
        ],
        svg(s) {
          const P = { s0: { dw: 0, dn: 0, l: 0, tm: 120, c: 0 }, s1: { dw: 100, dn: 60, l: 0, tm: 125, c: 3 }, s2: { dw: 100, dn: 100, l: 10, tm: 130, c: 5 }, s3: { dw: 100, dn: 100, l: 30, tm: 136, c: 10 } }[s.id];
          const { dw, dn, l, tm, c } = P; let o = '';
          o += b7Path(`M60 280 L60 250 L100 250 L100 ${250 + l} L160 ${250 + l} L160 250 L340 250 L340 280 Z`, b7Under);
          o += b7Path(`M60 250 L60 150 L100 150 L100 ${150 + dw} L160 ${150 + dw} L160 150 L250 150 L250 ${150 + dn} L274 ${150 + dn} L274 150 L340 150 L340 250 Z`, b7Film);
          o += b7Poly([[60, 150], [60, tm], [100 - c, tm], [100, tm + c], [100, 150]], b7Mask);
          o += b7Poly([[160, 150], [160, tm + c], [160 + c, tm], [250 - c, tm], [250, tm + c], [250, 150]], b7Mask);
          o += b7Poly([[274, 150], [274, tm + c], [274 + c, tm], [340, tm], [340, 150]], b7Mask);
          const T = { s0: [['식각 가스가 열린 곳만 깎는다', 200, 100]], s1: [['넓은 홈: 하부막 노출', 130, 100], ['좁은 홈: 아직', 262, 100]], s2: [['하부막이 계속 깎임', 130, 100], ['좁은 홈 도달', 262, 100]], s3: [['하부막 뚫림', 130, 100], ['마스크 모서리 소진', 262, 100]] }[s.id];
          T.forEach((t) => { o += b5T(t[1], t[2], t[0], { a: 'middle', s: 10.5, b: 1, f: s.id === 's3' ? '#ef4444' : undefined }); });
          [[60, b7Mask, '마스크'], [130, b7Film, '대상막'], [215, b7Under, '하부막(멈춤층)']].forEach((g) => { o += b6R(g[0], 296, 10, 10, g[1], { st: 'currentColor' }) + b5T(g[0] + 14, 305, g[2], { s: 10, o: .9 }); });
          return dgSvg(s.label, o + b5Cap({ s0: '넓은 홈과 좁은 홈이 함께 있다', s1: '마스크가 조금씩 닳는다', s2: '먼저 드러난 하부막이 더 깎인다', s3: '마스크와 하부막이 함께 무너진다' }[s.id]), '0 80 400 254');
        },
      },
      'sel-polymer': {
        title: '산화막 위와 실리콘 위의 폴리머 차이',
        states: [
          { id: 'both', label: '나란히 비교', desc: '탄소와 불소를 함께 쓰는 식각 가스는 표면에 얇은 폴리머(탄소·불소 막)를 쌓으면서 깎는다. 산화막(SiO₂) 위에서는 폴리머가 얇게 유지되어 식각이 계속되고, 실리콘 위에서는 폴리머가 두꺼워져 식각이 느려지거나 멈춘다. 이 차이가 산화막 대 실리콘 선택비를 만든다.' },
          { id: 'ox', label: '산화막 위', desc: '산화막은 막 속에 산소를 품고 있다. 이온이 때리면 이 산소가 폴리머의 탄소와 만나 CO·CO₂ 기체로 빠져나가므로 폴리머가 두꺼워지지 않는다. 얇아진 폴리머 사이로 불소가 표면에 닿아 SiO₂를 SiF₄ 기체로 바꾸어 깎는다.' },
          { id: 'si', label: '실리콘 위', desc: '실리콘에는 산소가 없어 폴리머를 태워 줄 것이 없다. 이온이 때려도 폴리머가 계속 쌓여 두꺼워지고, 불소가 실리콘 표면까지 닿지 못해 식각이 느려지거나 멈춘다. 그래서 같은 가스로 산화막은 깎이고 실리콘은 남는다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const panel = (x0, type, sub) => {
            const th = type === 'ox' ? 8 : 28, top = 230 - th; let q = '';
            q += b6R(x0, 230, 150, 50, type === 'ox' ? b7Under : 'rgba(148,163,184,.55)', { st: 'currentColor' });
            q += b6R(x0, top, 150, th, b7Poli);
            q += b5T(x0 + 75, 261, type === 'ox' ? 'SiO₂' : 'Si', { a: 'middle', s: 11, b: 1 });
            [25, 125].forEach((dx) => { q += devAx(x0 + dx, 150, x0 + dx, top - 3, '#d97706', .95); });
            q += b5T(x0 + 75, 142, '이온', { a: 'middle', s: 10, b: 1, f: '#d97706' });
            if (type === 'ox') {
              q += devAx(x0 + 47, 224, x0 + 47, 196, '#059669', .95) + devAx(x0 + 102, 224, x0 + 102, 196, '#059669', .95);
              q += b5T(x0 + 75, 192, 'CO·CO₂', { a: 'middle', s: 10, b: 1, f: '#059669' });
              q += b5Dot(x0 + 36, 205, 2.6, '#3b82f6') + b5Dot(x0 + 118, 208, 2.6, '#3b82f6');
            } else {
              [[28, 190], [60, 178], [92, 196], [124, 184], [46, 208]].forEach((p) => { q += b5Dot(x0 + p[0], p[1], 2.6, '#3b82f6'); });
              q += b5T(x0 + 75, 168, '불소(F) 라디칼', { a: 'middle', s: 10, f: '#3b82f6', b: 1 });
            }
            if (sub) q += b5T(x0 + 75, 296, type === 'ox' ? '폴리머 얇음 → 식각 계속' : '폴리머 두꺼움 → 식각 정지', { a: 'middle', s: 10, b: 1 });
            return q;
          };
          if (id === 'both') o += panel(30, 'ox', true) + panel(220, 'si', true);
          else {
            o += panel(30, id, false);
            const L = id === 'ox' ? ['산화막 속 산소가', '폴리머를 태워 날려 보냄', '→ 폴리머가 얇게 유지', '→ 불소가 닿아 SiO₂ 식각'] : ['산소가 없어 폴리머가', '계속 쌓여 두꺼워짐', '→ 불소가 표면에 못 닿음', '→ 식각이 느려지고 멈춤'];
            o += b7Lines(196, 190, L, { s: 10.5, dy: 17, b: 0 });
          }
          return dgSvg(s.label, o + b5Cap({ both: '같은 가스, 다른 폴리머 두께', ox: '산소가 폴리머를 없앤다', si: '폴리머가 쌓여 식각을 막는다' }[id]), '0 110 400 224');
        },
      },
      'dry-spectrum': {
        title: '건식 식각: 화학과 물리의 비율',
        states: [
          { id: 'chem', label: '화학적 식각', desc: '라디칼의 화학 반응만 쓰면 반응이 모든 방향에서 일어나 마스크 밑까지 파고드는 등방성 식각이 된다. 대신 대상 막과 잘 반응하는 물질만 골라 깎아 선택비가 높고 이온 손상이 적다.' },
          { id: 'rie', label: '이온 보조(RIE)', desc: '바이어스로 가속된 이온이 바닥을 때려 반응을 돕고, 옆벽에는 보호 폴리머가 쌓여 옆 반응을 막는다. 수직 단면과 적당한 선택비를 함께 얻는다. 대부분의 건식 식각이 이 영역에서 조건을 맞춘다.' },
          { id: 'phys', label: '물리적 식각', desc: '이온 충돌만으로 깎으면 방향이 곧아 수직으로 파인다. 하지만 충돌은 막의 종류를 가리지 않아 마스크도 같이 깎이고(선택비 낮음), 손상과 떨어져 나온 물질이 다시 붙는 문제가 있다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const film = { chem: 'M60 170 L170 170 C152 170 130 190 132 214 C134 238 168 250 200 250 C232 250 266 238 268 214 C270 190 248 170 230 170 L340 170 L340 270 L60 270 Z', rie: 'M60 170 L170 170 L170 250 L230 250 L230 170 L340 170 L340 270 L60 270 Z', phys: 'M60 170 L170 170 L173 240 L227 240 L230 170 L340 170 L340 270 L60 270 Z' }[id];
          o += b7Path(film, b7Film);
          if (id === 'phys') { o += b7Poly([[60, 170], [60, 150], [152, 150], [170, 168], [170, 170]], b7Mask) + b7Poly([[340, 170], [340, 150], [248, 150], [230, 168], [230, 170]], b7Mask); }
          else { o += b6R(60, 150, 110, 20, b7Mask, { st: 'currentColor' }) + b6R(230, 150, 110, 20, b7Mask, { st: 'currentColor' }); }
          if (id === 'rie') o += pvdL('M169 172 L169 246', { c: '#8b5cf6', sw: 2.6, so: .95 }) + pvdL('M231 172 L231 246', { c: '#8b5cf6', sw: 2.6, so: .95 });
          const ion = (x) => devAx(x, 66, x, 146, '#d97706', .95);
          const rad = (x0, x1) => devAx(x0, 70, x1, 146, '#3b82f6', .7);
          if (id === 'chem') [-3, -2, -1, 0, 1, 2, 3].forEach((i) => { o += rad(200 + i * 36, 200 + i * 7); });
          if (id === 'phys') [182, 200, 218].forEach((x) => { o += ion(x); });
          if (id === 'rie') { [186, 214].forEach((x) => { o += ion(x); }); [-2, -1, 1, 2].forEach((i) => { o += rad(200 + i * 44, 200 + i * 9); }); }
          const T = { chem: ['선택비 높음', '등방성'], rie: ['수직+선택비', '균형'], phys: ['선택비 낮음', '마스크도', '깎임'] }[id];
          o += b7Lines(274, 206, T, { s: 9.5, b: 1 });
          o += pvdL('M70 284 H330', { sw: 2, so: .45 });
          [[70, 'chem'], [200, 'rie'], [330, 'phys']].forEach((p) => { o += p[1] === id ? `<circle cx="${p[0]}" cy="284" r="7" fill="#8b5cf6"/>` : b5Dot(p[0], 284, 3.5, 'currentColor', .45); });
          o += b5T(70, 301, '화학', { a: 'middle', s: 10 }) + b5T(200, 301, '이온 보조', { a: 'middle', s: 10 }) + b5T(330, 301, '물리', { a: 'middle', s: 10 });
          return dgSvg(s.label, o + b5Cap({ chem: '라디칼만: 등방성, 선택비 높음', rie: '이온 + 라디칼 + 측벽 보호', phys: '이온 충돌만: 수직, 선택비 낮음' }[id]), '0 56 400 278');
        },
      },
      'pvd-evap': {
        title: 'PVD의 두 방식: 증발과 스퍼터링',
        states: [
          { id: 'evap', label: '증발', desc: '고진공에서 재료를 가열해 증기로 만들면 원자가 가스와 거의 부딪히지 않고 직선으로 날아가 웨이퍼에 닿는다. 원자의 에너지가 낮고 방향이 곧아 홈 안쪽을 덮기 어렵고 막이 덜 치밀하며 밀착이 약한 편이다.' },
          { id: 'sput', label: '스퍼터링', desc: '타깃을 이온으로 때려 원자를 떼어 내는 방식이다. 원자가 더 높은 에너지로 나오고 낮은 압력의 아르곤 가스와 부딪히며 날아와 막이 치밀하고 밀착이 좋다. 방향은 여러 갈래로 퍼져 입구 쪽이 더 두꺼워질 수 있다.' },
          { id: 'alloy', label: '합금 조성', desc: '두 원소의 증기압이 다르면 증발에서는 증기압이 높은 원소가 먼저 많이 날아가 막의 조성이 원료와 달라진다. 스퍼터링은 원자를 충돌로 떼어 내므로 막의 조성이 타깃과 거의 같다. 그림의 비율은 개념 예시이다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'evap') {
            o += b6R(110, 60, 180, 14, b7Sub, { st: 'currentColor' }) + b5T(104, 71, '웨이퍼', { a: 'end', s: 10 });
            o += b7Poly([[165, 290], [175, 262], [225, 262], [235, 290]], b7Film) + b5T(160, 280, '도가니', { a: 'end', s: 10 });
            o += pvdL('M170 302 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6', { c: '#ef4444', sw: 1.6, so: .9 }) + b5T(244, 306, '가열', { s: 10, f: '#ef4444', b: 1 });
            [130, 165, 200, 235, 270].forEach((x) => { o += pvdL(`M200 262 L${x} 80`, { c: '#d97706', dash: '2 4', sw: 1.4, so: .85 }) + b5Dot(x, 80, 2.6, '#d97706'); });
            o += b7Lines(14, 166, ['고진공', '충돌 없음'], { s: 10, b: 1 }) + b7Lines(294, 166, ['직선으로 비행', '낮은 에너지'], { s: 10, b: 1 });
          } else if (id === 'sput') {
            o += b6R(110, 60, 180, 14, b7Film, { st: 'currentColor' }) + b5T(104, 71, '타깃', { a: 'end', s: 10 });
            o += b6R(110, 262, 180, 14, b7Sub, { st: 'currentColor' }) + b5T(104, 273, '웨이퍼', { a: 'end', s: 10 });
            o += b6R(116, 84, 168, 50, 'rgba(139,92,246,.14)', { st: 'rgba(139,92,246,.6)' }) + b5T(122, 98, '아르곤 플라즈마', { s: 9.5, f: '#8b5cf6', b: 1 });
            [150, 200, 250].forEach((x) => { o += b5Dot(x, 122, 3, '#d97706') + devAx(x, 118, x, 80, '#d97706', .95); });
            o += pvdL('M170 140 L186 176 L160 208 L190 240 L180 258', { c: '#3b82f6', dash: '4 3', sw: 1.5, so: .95 }) + b5Dot(180, 258, 2.8, '#3b82f6');
            o += pvdL('M236 140 L216 170 L246 204 L222 232 L236 258', { c: '#3b82f6', dash: '4 3', sw: 1.5, so: .95 }) + b5Dot(236, 258, 2.8, '#3b82f6');
            o += b7Lines(294, 170, ['충돌하며 비행', '높은 에너지'], { s: 10, b: 1 }) + b5T(294, 92, 'Ar⁺ 이온', { s: 10, f: '#d97706', b: 1 });
          } else {
            const A = '#3b82f6', B = '#d97706';
            const bar = (y, a, b, t) => b5T(110, y - 6, t, { s: 10.5, b: 1 }) + b6R(110, y, a, 22, A, { st: 'currentColor' }) + b6R(110 + a, y, b, 22, B, { st: 'currentColor' });
            o += bar(100, 90, 90, '원료: A와 B가 반반');
            o += devAx(200, 128, 200, 150, 'currentColor', .6) + bar(170, 130, 50, '증발로 쌓은 막: A가 더 많다');
            o += devAx(200, 198, 200, 220, 'currentColor', .6) + bar(240, 90, 90, '스퍼터링으로 쌓은 막: 원료와 같다');
            o += b6R(110, 288, 10, 10, A, { st: 'currentColor' }) + b5T(124, 297, '증기압 높은 원소 A', { s: 10 }) + b6R(250, 288, 10, 10, B, { st: 'currentColor' }) + b5T(264, 297, '원소 B', { s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ evap: '직선으로 날아와 낮은 에너지로 쌓인다', sput: '충돌로 떼어 내 높은 에너지로 쌓인다', alloy: '증발은 조성이 변하고 스퍼터링은 유지된다' }[id]), '0 50 400 284');
        },
      },
    });

    // ===== 배치 7 교체: 무료 이론 전용 그림 (장비 가이드 전용 그림을 쓰지 않도록 새로 그린 것) =====
    const f7Ion = '#d97706', f7Atom = '#3b82f6', f7Gas = 'rgba(148,163,184,.8)';
    const f7Lat = (x0, y0, cols, rows, dx, dy, skip) => { let s = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { if (skip && skip[0] === i && skip[1] === j) continue; s += b5Dot(x0 + i * dx, y0 + j * dy, 4.2, 'rgba(100,116,139,.85)'); } return s; };
    const f7Ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:none;stroke:currentColor;stroke-width:1.1;stroke-opacity:.6;stroke-dasharray:3 3"/>`;
    Object.assign(DIAGRAMS, {
      'sp-cascade': {
        title: '이온 하나가 원자를 튕겨 내는 과정',
        states: [
          { id: 'in', label: '① 이온 가속', desc: '플라즈마 속의 아르곤 양이온(Ar⁺)이 타깃에 걸린 음전압에 끌려 타깃 표면으로 가속된다. 이온이 가진 에너지는 이 가속 거리에서 얻은 것이다.' },
          { id: 'cas', label: '② 연쇄 충돌', desc: '이온이 표면에 부딪히면 이온 하나가 한 번에 원자를 떼어 내는 것이 아니라, 충격이 타깃 속 원자들 사이에서 당구공처럼 연쇄 충돌로 번진다.' },
          { id: 'out', label: '③ 원자 방출', desc: '번져 나간 충격이 표면 가까이의 원자에게 되돌아와 결합을 끊을 만큼의 에너지를 주면, 그 원자가 타깃 밖으로 튕겨 나와 웨이퍼 쪽으로 날아간다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b6R(60, 62, 280, 100, b7Sub, { st: 'currentColor' });
          o += f7Lat(78, 78, 14, 4, 19.5, 21, id === 'out' ? [8, 3] : null);
          o += b5T(68, 56, '타깃 (음전압)', { s: 10, b: 1 });
          if (id === 'in') {
            o += `<circle cx="200" cy="240" r="9" fill="${f7Ion}"/>` + b5T(200, 243.5, '+', { a: 'middle', s: 12, b: 1, f: '#0b1220' });
            o += devAx(200, 226, 200, 170, f7Ion, .95);
            o += b5T(216, 244, '아르곤 이온 Ar⁺', { s: 10.5, b: 1 }) + b5T(216, 200, '타깃으로 가속', { s: 10.5 });
          } else if (id === 'cas') {
            o += `<circle cx="205" cy="120" r="8" fill="${f7Ion}"/>`;
            [[205, 120, 178, 108], [205, 120, 232, 106], [205, 120, 182, 138], [205, 120, 228, 138], [178, 108, 160, 92], [232, 106, 250, 90], [232, 106, 252, 128]].forEach((a) => { o += devAx(a[0], a[1], a[2], a[3], f7Ion, .85); });
            o += b5T(200, 196, '충격이 원자들 사이로', { a: 'middle', s: 11, b: 1 }) + b5T(200, 212, '연쇄 충돌로 번진다', { a: 'middle', s: 11, b: 1 });
          } else {
            o += f7Ring(78 + 8 * 19.5, 78 + 3 * 21, 6);
            o += `<circle cx="292" cy="236" r="6.5" fill="${f7Atom}"/>`;
            o += devAx(240, 150, 286, 228, f7Atom, .95);
            o += b5T(186, 214, '튕겨 나온 원자', { s: 10.5, b: 1 }) + b5T(186, 230, '(대부분 중성)', { s: 10 });
            o += devAx(292, 246, 292, 280, f7Atom, .8);
          }
          o += b6R(60, 288, 280, 10, 'rgba(100,116,139,.55)', { st: 'currentColor' }) + b5T(68, 312, '웨이퍼', { s: 10, b: 1 });
          return dgSvg(s.label, o + b5Cap({ in: '이온이 음전압에 끌려 타깃으로 간다', cas: '충격이 타깃 속에서 번진다', out: '표면 원자가 결합이 끊겨 튕겨 나온다' }[id]), '0 42 400 292');
        },
      },
      'sp-magnet': {
        title: '자석이 만드는 플라즈마 고리',
        states: [
          { id: 'off', label: '자석 없음', desc: '자석이 없으면 전자가 타깃 앞에서 머물지 못하고 금방 웨이퍼나 벽 쪽으로 빠져나간다. 전자가 가스와 부딪혀 이온을 만들 기회가 적어 플라즈마가 약하고, 타깃을 때리는 이온도 적다.' },
          { id: 'on', label: '자석 있음', desc: '타깃 뒤의 자석이 만든 자기장선이 타깃 앞면을 아치 모양으로 덮는다. 전자는 자기장선에 붙어 나선을 그리며 오래 머물고, 그동안 가스를 더 많이 이온화한다. 그 결과 타깃 바로 앞에 이온 밀도가 높은 고리 모양 플라즈마가 모인다.' },
          { id: 'wear', label: '타깃이 닳는 모양', desc: '이온이 자기장이 센 고리 아래에 몰리므로 타깃도 그 자리만 깊게 파인다. 타깃 전체를 고르게 쓰지 못하고, 파인 자리가 한계에 닿으면 타깃을 교체한다. 자석을 움직이면 파이는 자리가 퍼져서 타깃을 더 오래 쓰고 균일도도 유지된다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const arcs = ['M116 120 Q158 196 200 120', 'M200 120 Q242 196 284 120'];
          if (id === 'wear') o += b7Path('M70 100 L330 100 L330 120 L264 120 L242 109 L220 120 L180 120 L158 109 L136 120 L70 120 Z', 'rgba(100,116,139,.55)');
          else o += b6R(70, 100, 260, 20, 'rgba(100,116,139,.55)', { st: 'currentColor' });
          o += b5T(76, 94, '타깃', { s: 10, b: 1 });
          if (id === 'off') {
            [[130, 122, 112, 250], [200, 122, 204, 250], [270, 122, 290, 250]].forEach((p) => { o += pvdL(`M${p[0]} ${p[1]} L${p[2]} ${p[3]}`, { c: f7Atom, dash: '4 3', sw: 1.4, so: .8 }); o += b5Dot(p[0], p[1] + 30, 3, '#a855f7', .9) + b5Dot((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, 3, '#a855f7', .9); });
            o += b5T(200, 214, '전자가 곧바로 빠져나간다', { a: 'middle', s: 10.5, b: 1 });
          } else {
            [[100, 62, 'N', '#ef4444'], [184, 62, 'S', '#3b82f6'], [268, 62, 'N', '#ef4444']].forEach((m) => { o += b6R(m[0], m[1], 32, 34, m[3], { st: 'currentColor' }) + b5T(m[0] + 16, m[1] + 22, m[2], { a: 'middle', s: 13, b: 1, f: '#fff' }); });
            arcs.forEach((a) => { o += pvdL(a, { c: '#a855f7', sw: 15, so: .22 }) + pvdL(a, { c: '#a855f7', sw: 1.6, so: .9 }); });
            [[0.16, 0], [0.34, 0], [0.5, 0], [0.66, 0], [0.84, 0]].forEach((t) => { arcs.forEach((a, k) => { const x0 = k ? 200 : 116, x1 = k ? 284 : 200, cx = (x0 + x1) / 2, u = t[0], x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, y = (1 - u) * (1 - u) * 120 + 2 * u * (1 - u) * 196 + u * u * 120; o += b5Dot(x, y, 3, '#a855f7', .95); }); });
            o += b5T(200, 228, '전자가 자기장선을 따라 감돈다', { a: 'middle', s: 10.5, b: 1 });
            if (id === 'wear') {
              o += b5T(158, 90, '깊게 파임', { a: 'middle', s: 10, b: 1, f: '#ef4444' }) + b5T(242, 90, '깊게 파임', { a: 'middle', s: 10, b: 1, f: '#ef4444' });
            } else {
              o += b5T(200, 244, '이온이 이 자리에 몰린다', { a: 'middle', s: 10.5 });
            }
          }
          o += b6R(70, 276, 260, 10, 'rgba(100,116,139,.55)', { st: 'currentColor' }) + b5T(76, 302, '웨이퍼', { s: 10, b: 1 });
          return dgSvg(s.label, o + b5Cap({ off: '전자가 빠져나가 플라즈마가 약하다', on: '전자가 갇혀 타깃 앞에 플라즈마가 모인다', wear: '플라즈마 고리 아래의 타깃이 깊게 파인다' }[id]), '0 50 400 284');
        },
      },
      'sp-knobs': {
        title: '압력, 거리, 바이어스가 바꾸는 것',
        states: [
          { id: 'lo', label: '압력 낮음', desc: '압력이 낮으면 가스가 적어 튕겨 나온 원자가 중간에 부딪히지 않고 곧게 날아온다. 에너지도 거의 그대로 웨이퍼에 닿는다. 압력이 너무 낮으면 플라즈마가 꺼질 수 있다.' },
          { id: 'hi', label: '압력 높음', desc: '압력이 높으면 가는 길에 가스와 자주 부딪혀 방향이 흩어지고 에너지도 잃는다. 막이 더 부드럽게 쌓이지만, 깊은 구멍 바닥으로 들어가는 원자는 줄어든다.' },
          { id: 'near', label: '거리 가까움', desc: '타깃과 웨이퍼가 가까우면 원자가 도착하는 양이 많아 증착 속도가 빠르고 넓은 면에 고르게 쌓인다. 대신 여러 각도로 퍼진 원자가 그대로 닿아 비스듬히 오는 원자가 많다.' },
          { id: 'far', label: '거리 멂', desc: '멀리 떨어뜨리면 비스듬히 날아간 원자는 옆으로 빠지고 수직에 가까운 원자만 웨이퍼에 닿는다. 깊은 구멍 바닥에는 유리하지만 닿는 양이 줄어 증착 속도가 떨어진다.' },
          { id: 'bias', label: '웨이퍼 바이어스', desc: '금속 원자가 이온이 된 경우에는 웨이퍼에 거는 음전압이 이온을 수직으로 끌어당기고 에너지를 키운다. 구멍 바닥에는 도움이 되지만 너무 세면 이미 쌓인 막을 깎고 웨이퍼를 가열한다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const wy = id === 'near' ? 190 : 262;
          o += b6R(70, 58, 260, 12, 'rgba(100,116,139,.55)', { st: 'currentColor' }) + b5T(76, 52, '타깃', { s: 10, b: 1 });
          o += b6R(70, wy, 260, 12, 'rgba(100,116,139,.55)', { st: 'currentColor' }) + b5T(76, wy + 26, '웨이퍼', { s: 10, b: 1 });
          if (id === 'lo') {
            [['M140 72 L108 258', 108], ['M200 72 L200 258', 200], ['M262 72 L296 258', 296]].forEach((p) => { o += pvdL(p[0], { c: f7Atom, sw: 1.7, so: .9 }) + b5Dot(p[1], 258, 3.4, f7Atom); });
          } else if (id === 'hi') {
            o += pvdL('M150 72 L136 112 L172 146 L150 196 L186 232 L172 258', { c: f7Atom, sw: 1.7, so: .9 }) + pvdL('M250 72 L268 108 L236 150 L262 200 L232 238 L250 258', { c: f7Atom, sw: 1.7, so: .9 });
            [[120, 100], [210, 96], [296, 130], [100, 170], [208, 190], [300, 200], [150, 230], [280, 240], [236, 130], [178, 168]].forEach((g) => { o += b5Dot(g[0], g[1], 3.2, f7Gas, .9); });
          } else if (id === 'near') {
            [['M120 72 L90 188', 90], ['M180 72 L150 188', 150], ['M220 72 L250 188', 250], ['M280 72 L316 188', 316], ['M200 72 L200 188', 200]].forEach((p) => { o += pvdL(p[0], { c: f7Atom, sw: 1.6, so: .9 }) + b5Dot(p[1], 188, 3.2, f7Atom); });
          } else if (id === 'far') {
            [['M180 72 L186 258', 186], ['M200 72 L200 258', 200], ['M220 72 L214 258', 214]].forEach((p) => { o += pvdL(p[0], { c: f7Atom, sw: 1.6, so: .9 }) + b5Dot(p[1], 258, 3.2, f7Atom); });
            [['M120 72 L76 170', 76], ['M280 72 L324 170', 324]].forEach((p) => { o += pvdL(p[0], { c: f7Atom, dash: '4 3', sw: 1.4, so: .6 }) + b5Dot(p[1], 170, 3, f7Gas); });
            o += b5T(112, 214, '옆으로 빠진다', { a: 'middle', s: 10 }) + b5T(288, 214, '옆으로 빠진다', { a: 'middle', s: 10 });
          } else {
            [140, 200, 260].forEach((x) => { o += devAx(x, 84, x, 252, f7Ion, .95); o += b5Dot(x, 84, 5, f7Ion); });
            o += b5T(330, 284, '−', { a: 'end', s: 14, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ lo: '압력이 낮으면 곧게, 에너지를 지키며 온다', hi: '압력이 높으면 방향이 흩어진다', near: '가까우면 빠르지만 비스듬하다', far: '멀면 수직 원자만 오고 느리다', bias: '바이어스가 이온을 수직으로 당긴다' }[id]), '0 44 400 292');
        },
      },
      'sp-hole': {
        title: '구멍 속으로 원자를 보내는 방법',
        states: [
          { id: 'plain', label: '일반 스퍼터링', desc: '원자가 넓은 각도로 날아오므로 비스듬히 오는 원자가 구멍 입구 모서리에 먼저 붙는다. 입구에 튀어나온 오버행이 자라 입구를 좁히고, 옆면과 바닥은 얇아진다.' },
          { id: 'collim', label: '롱 스로·콜리메이터', desc: '벌집 모양 판(콜리메이터)을 지나게 하거나 타깃을 멀리 두면 비스듬한 원자가 걸러져 수직에 가까운 원자만 남는다. 바닥까지 닿는 비율은 좋아지지만 걸러 낸 만큼 증착 속도가 떨어진다.' },
          { id: 'ipvd', label: '이온화 PVD', desc: '금속 원자를 이온으로 만들어 웨이퍼에 건 바이어스 전압으로 수직으로 끌어당긴다. 바닥에 막이 잘 쌓이고, 에너지가 큰 이온이 바닥의 막을 일부 다시 쳐 내(리스퍼터링) 옆면으로 옮기므로 오버행도 줄어든다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b7Path('M60 150 L160 150 L160 262 L240 262 L240 150 L340 150 L340 292 L60 292 Z', b7Sub);
          const F = 'rgba(59,130,246,.8)';
          if (id === 'plain') {
            o += b7Poly([[60, 150], [160, 150], [160, 262], [240, 262], [240, 150], [340, 150], [340, 134], [228, 134], [222, 146], [226, 190], [233, 245], [234, 257], [166, 257], [167, 245], [174, 190], [178, 146], [172, 134], [60, 134]], F);
            [['M130 60 L168 134'], ['M200 60 L180 134'], ['M270 60 L232 134'], ['M290 60 L240 134']].forEach((p) => { o += pvdL(p[0], { c: f7Atom, sw: 1.5, so: .8 }); });
            o += b5T(68, 214, '입구 오버행', { s: 10, b: 1 }) + b5T(246, 214, '바닥은 얇다', { s: 10, b: 1 });
          } else if (id === 'collim') {
            o += b7Poly([[60, 150], [160, 150], [160, 262], [240, 262], [240, 150], [340, 150], [340, 138], [233, 138], [232, 150], [234, 220], [236, 248], [236, 254], [164, 254], [164, 248], [166, 220], [168, 150], [167, 138], [60, 138]], F);
            [78, 112, 146, 180, 214, 248, 282, 316].forEach((x) => { o += b6R(x, 82, 6, 16, 'rgba(100,116,139,.75)', { st: 'currentColor' }); });
            o += b5T(200, 76, '콜리메이터(벌집 모양 판)', { a: 'middle', s: 10, b: 1 });
            [['M193 100 L196 132'], ['M211 100 L206 132'], ['M165 66 L182 94', 1], ['M236 66 L222 94', 1]].forEach((p) => { o += pvdL(p[0], { c: f7Atom, sw: 1.5, so: p[1] ? .35 : .85, dash: p[1] ? '3 3' : undefined }); });
            o += b5T(68, 214, '입구는 덜 막힌다', { s: 10, b: 1 }) + b5T(246, 214, '바닥 비율 증가', { s: 10, b: 1 });
          } else {
            o += b7Poly([[60, 150], [160, 150], [160, 262], [240, 262], [240, 150], [340, 150], [340, 142], [236, 142], [236, 218], [234, 244], [164, 244], [166, 218], [164, 142], [60, 142]], F);
            o += b6R(166, 244, 68, 14, F);
            [182, 200, 218].forEach((x) => { o += devAx(x, 66, x, 120, f7Ion, .95); o += b5Dot(x, 66, 4, f7Ion); });
            o += pvdL('M196 244 L172 226', { c: f7Atom, dash: '3 3', sw: 1.4, so: .85 }) + pvdL('M206 244 L232 226', { c: f7Atom, dash: '3 3', sw: 1.4, so: .85 });
            o += b5T(68, 214, '옆면에도 막이 붙는다', { s: 10, b: 1 }) + b5T(246, 208, '바닥에 두껍게', { s: 10, b: 1 });
            o += b5T(330, 304, '웨이퍼에 바이어스 (−)', { a: 'end', s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ plain: '비스듬한 원자가 입구에 먼저 붙는다', collim: '수직에 가까운 원자만 남긴다', ipvd: '이온을 끌어당겨 바닥까지 보낸다' }[id]), '0 50 400 288');
        },
      },
      'na-water': {
        title: '공기와 물일 때의 개구수 상한',
        states: [
          { id: 'air', label: '공기(굴절률 1)', desc: '렌즈와 웨이퍼 사이가 공기이면 굴절률이 1이라, 빛이 들어오는 각도가 아무리 커져도 개구수는 1을 넘지 못한다. 빛이 웨이퍼에 닿는 각도가 90도에 가까워지면 더 넓힐 수 없기 때문이다.' },
          { id: 'water', label: '물(굴절률 약 1.44)', desc: '틈을 물로 채우면 굴절률이 1을 넘는다. 같은 각도에서도 개구수가 굴절률 배만큼 커져, 같은 렌즈 설계로 더 큰 개구수를 쓸 수 있다. 상용 ArF 액침 장비는 1.35를 쓴다.' },
        ],
        svg(s) {
          const w = s.id === 'water'; let o = '';
          o += b7Path('M110 80 L290 80 L240 140 L160 140 Z', 'rgba(148,163,184,.4)');
          o += b5T(200, 114, '투영 렌즈', { a: 'middle', s: 10.5, b: 1 });
          o += b6R(60, 140, 280, 52, w ? 'rgba(56,189,248,.35)' : 'rgba(0,0,0,0)', {}) + b5T(70, 172, w ? '물 (n ≈ 1.44)' : '공기 (n = 1)', { s: 10.5, b: 1 });
          o += b6R(60, 192, 280, 22, 'rgba(100,116,139,.55)', { st: 'currentColor' }) + b5T(200, 207, '웨이퍼 (감광막)', { a: 'middle', s: 10.5, b: 1 });
          [-1, 1].forEach((k) => { o += pvdL(`M${200 + k * 40} 140 L200 192`, { c: '#d97706', sw: 1.9, so: .95 }); });
          o += b5T(200, 244, w ? '개구수의 상한 ≈ 물의 굴절률 1.44' : '개구수의 상한 = 공기의 굴절률 1', { a: 'middle', s: 11, b: 1 });
          o += b5T(200, 264, w ? '실제 장비는 NA 1.35를 쓴다' : '그래서 NA는 1 미만에 머문다', { a: 'middle', s: 10.5 });
          return dgSvg(s.label, o + b5Cap(w ? '굴절률이 커져 같은 각도에서도 NA가 커진다' : '굴절률 1이라 NA는 1을 넘지 못한다'), '0 66 400 266');
        },
      },
    });

    Object.assign(DIAGRAMS, {
      'ald-surf': {
        title: 'TMA와 물로 산화막을 한 층 쌓는 과정',
        states: [
          { id: 'a', label: '① TMA 주입', desc: '웨이퍼 표면은 수산기(–OH)로 덮여 있다. TMA가 들어오면 표면의 수산기와 반응해 달라붙고, TMA의 메틸기 하나가 메탄(CH₄)이 되어 떨어져 나간다. 표면은 메틸기로 덮이고, 메틸기끼리는 더 반응하지 않으므로 자리가 차면 반응이 멈춘다.' },
          { id: 'b', label: '② 퍼지', desc: '반응하지 못한 TMA와 부산물인 메탄을 질소나 아르곤 같은 퍼지 가스로 쓸어 낸다. 이 단계에서 두 가스가 웨이퍼 위가 아니라 공간에서 만나는 일을 막는다.' },
          { id: 'c', label: '③ 물 주입', desc: '물(H₂O)이 들어와 표면의 메틸기와 반응하면 메틸기가 수산기로 바뀌면서 다시 메탄이 나온다. 알루미늄과 산소가 이어진 산화막 한 겹이 완성되고, 표면은 다시 수산기로 덮인다.' },
          { id: 'd', label: '④ 퍼지', desc: '남은 물과 메탄을 쓸어 낸다. 표면이 처음처럼 수산기로 덮인 채 막이 한 겹 두꺼워졌으므로 같은 순서를 반복할 수 있다. 한 사이클의 두께는 보통 1 Å 안팎이다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const ft = id === 'd' ? 224 : 236; const xs = [88, 144, 200, 256, 312];
          o += b6R(60, 252, 280, 42, b7Sub, { st: 'currentColor' });
          o += b6R(60, ft, 280, 252 - ft, 'rgba(59,130,246,.45)', {});
          if (id === 'd') o += b6R(60, 224, 280, 12, 'rgba(245,158,11,.45)', {}) + b5T(334, 233, '새 층', { a: 'end', s: 9.5, b: 1 });
          const grp = (x, t) => pvdL(`M${x} ${ft} L${x} ${ft - 14}`, { c: 'currentColor', sw: 1.6, so: .7 }) + b5T(x, ft - 18, t, { a: 'middle', s: 9.5, b: 1 });
          xs.forEach((x) => { o += grp(x, id === 'a' || id === 'd' ? 'OH' : 'CH₃'); });
          if (id === 'a') {
            [[144, 'TMA'], [200, 'TMA'], [256, 'TMA']].forEach((m) => { o += `<circle cx="${m[0]}" cy="108" r="14" fill="${f7Ion}" fill-opacity=".85"/>` + b5T(m[0], 111, m[1], { a: 'middle', s: 8.5, b: 1, f: '#0b1220' }) + devAx(m[0], 124, m[0], 188, f7Ion, .9); });
            o += b5T(200, 160, '표면 −OH와 반응', { s: 10.5, b: 1, a: 'middle' });
            o += b5T(330, 144, '메탄(CH₄) 방출', { a: 'end', s: 10 }) + b5Dot(318, 170, 3.2, f7Gas) + b5Dot(300, 190, 3.2, f7Gas);
          } else if (id === 'b') {
            o += `<circle cx="110" cy="130" r="13" fill="none" stroke="${f7Ion}" stroke-dasharray="3 3"/>` + b5T(110, 133, 'TMA', { a: 'middle', s: 8.5 });
            o += devAx(130, 130, 330, 130, 'currentColor', .6);
            o += b5T(220, 118, '퍼지 가스가 남은 분자를 쓸어 낸다', { a: 'middle', s: 10.5, b: 1 });
            [[172, 160], [228, 168], [284, 156]].forEach((p) => { o += b5Dot(p[0], p[1], 3.2, f7Gas); });
            o += b5T(200, 196, '부산물(CH₄)도 함께 배기', { a: 'middle', s: 10 });
          } else if (id === 'c') {
            [[172, 'H₂O'], [228, 'H₂O']].forEach((m) => { o += `<circle cx="${m[0]}" cy="108" r="13" fill="${f7Atom}" fill-opacity=".85"/>` + b5T(m[0], 111, m[1], { a: 'middle', s: 8.5, b: 1, f: '#0b1220' }) + devAx(m[0], 123, m[0], 188, f7Atom, .9); });
            o += b5T(200, 160, '메틸기를 −OH로 바꾼다', { a: 'middle', s: 10.5, b: 1 });
            [[284, 170], [310, 150]].forEach((p) => { o += b5Dot(p[0], p[1], 3.2, f7Gas); });
            o += b5T(330, 132, '메탄 방출', { a: 'end', s: 10 });
          } else {
            o += devAx(70, 130, 330, 130, 'currentColor', .6);
            o += b5T(200, 118, '남은 물과 부산물을 쓸어 낸다', { a: 'middle', s: 10.5, b: 1 });
            o += b5T(200, 160, '표면이 다시 −OH로 덮였다', { a: 'middle', s: 10.5 });
          }
          return dgSvg(s.label, o + b5Cap({ a: '전구체가 표면 자리에만 붙고 멈춘다', b: '남은 전구체를 퍼지로 제거한다', c: '반응물이 표면을 산화막으로 바꾼다', d: '한 층이 늘고 표면이 처음 상태로 돌아온다' }[id]), '0 56 400 276');
        },
      },
      'ald-curve': {
        title: '주입 시간과 사이클당 두께',
        states: [
          { id: 'rise', label: '노출이 모자랄 때', desc: '주입 시간이 짧으면 표면의 반응 자리가 다 차기 전에 가스가 끊긴다. 이 구간에서는 시간을 늘릴수록 사이클당 두께가 늘어나므로 주입 시간이 조금만 흔들려도 두께가 달라진다.' },
          { id: 'sat', label: '포화 구간', desc: '반응 자리가 모두 차면 전구체를 더 넣어도 두께가 늘지 않는다. 곡선이 평평해지는 이 구간에서 공정을 운영하면 주입량이 조금 흔들려도 두께가 같다. ALD 레시피 개발은 이 지점을 측정으로 찾는 일에서 시작한다.' },
          { id: 'cvd', label: '포화가 안 될 때', desc: '퍼지가 모자라 두 가스가 섞이거나, 온도가 높아 전구체가 스스로 분해되면 표면 반응과 무관하게 막이 쌓인다. 이때는 시간을 늘릴수록 두께가 계속 늘어나 곡선이 평평해지지 않고, CVD처럼 불균일해진다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const f = (x) => 262 - 130 * (1 - Math.exp(-(x - 80) / 42));
          o += pvdL('M80 262 L340 262', { c: 'currentColor', sw: 1.4, so: .7 }) + pvdL('M80 262 L80 96', { c: 'currentColor', sw: 1.4, so: .7 });
          o += b5T(340, 280, '전구체 주입 시간 →', { a: 'end', s: 10 }) + b5T(84, 90, '사이클당 두께', { s: 10 });
          if (id === 'sat') o += b6R(220, 100, 120, 162, 'rgba(34,197,94,.14)', {}) + b5T(280, 208, '포화 구간', { a: 'middle', s: 10.5, b: 1 }) + b5T(280, 224, '(운영 구간)', { a: 'middle', s: 10 });
          if (id === 'cvd') o += pvdL(b5P((x) => x < 200 ? f(x) : f(200) - 0.25 * (x - 200), 200, 340, 4).replace(/^M/, 'M'), { c: '#ef4444', sw: 1.8, so: .9, dash: '5 3' }) + b5T(336, 92, '계속 늘어난다', { a: 'end', s: 10, b: 1, f: '#ef4444' });
          o += pvdL(b5P(f, 80, 340, 4), { c: f7Atom, sw: 2.2, so: .95 });
          const mx = { rise: 116, sat: 290, cvd: 290 }[id];
          if (id !== 'cvd') o += pvdL(`M${mx} 262 L${mx} ${f(mx)}`, { c: f7Ion, sw: 1.2, so: .7, dash: '3 3' }) + b5Dot(mx, f(mx), 5, f7Ion);
          if (id === 'rise') o += b5T(132, f(116) + 28, '시간을 늘리면 두께도 늘어난다', { s: 10.5, b: 1 });
          if (id === 'sat') o += b5T(280, f(290) + 26, '더 넣어도 같다', { a: 'middle', s: 10.5, b: 1 });
          return dgSvg(s.label, o + b5Cap({ rise: '반응 자리가 다 차기 전에는 시간에 따라 변한다', sat: '자리가 차면 두께가 더 늘지 않는다', cvd: '분해·퍼지 부족이면 포화가 사라진다' }[id]), '0 70 400 262');
        },
      },
      'ald-temp': {
        title: '온도에 따른 사이클당 두께',
        states: [
          { id: 'win', label: 'ALD 창', desc: '온도가 알맞은 범위 안에 있으면 자기 제한 반응이 유지되어 사이클당 두께가 온도에 거의 상관없이 일정하다. 이 범위가 ALD 창이다. 창의 위치는 전구체와 반응물의 조합마다 다르다.' },
          { id: 'low', label: '창보다 낮을 때', desc: '온도가 너무 낮으면 두 가지 문제가 생긴다. 전구체가 표면에서 응결되어 여러 겹으로 붙으면 두께가 늘고, 반응이 너무 느려 끝나지 못하면 두께가 준다.' },
          { id: 'high', label: '창보다 높을 때', desc: '온도가 너무 높으면 전구체가 스스로 분해되어 표면 반응과 무관하게 쌓이므로 CVD 성분이 섞여 두께가 늘고 불균일해진다. 반대로 붙었던 전구체가 열을 받아 떨어져 나가면 두께가 줄어든다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += pvdL('M80 262 L340 262', { c: 'currentColor', sw: 1.4, so: .7 }) + pvdL('M80 262 L80 96', { c: 'currentColor', sw: 1.4, so: .7 });
          o += b5T(340, 280, '온도 →', { a: 'end', s: 10 }) + b5T(84, 90, '사이클당 두께', { s: 10 });
          o += b6R(150, 100, 120, 162, 'rgba(34,197,94,.14)', {});
          o += b5T(210, 118, 'ALD 창', { a: 'middle', s: 10.5, b: 1 });
          const up = (x) => x < 150 ? 180 - 70 * Math.pow((150 - x) / 70, 2) : 180 - 70 * Math.pow((x - 270) / 70, 2);
          const dn = (x) => x < 150 ? 180 + 70 * Math.pow((150 - x) / 70, 2) : 180 + 70 * Math.pow((x - 270) / 70, 2);
          const L = id === 'low' || id === 'win', Rr = id === 'high' || id === 'win';
          const faint = id === 'win';
          const dd = (fn, a, b, c) => pvdL(b5P(fn, a, b, 4), { c, sw: faint ? 1.3 : 1.9, so: faint ? .35 : .95, dash: '5 3' });
          if (L) o += dd(up, 80, 150, '#ef4444') + dd(dn, 80, 150, f7Ion);
          if (Rr) o += dd(up, 270, 340, '#ef4444') + dd(dn, 270, 340, f7Ion);
          o += pvdL('M150 180 L270 180', { c: f7Atom, sw: 2.4, so: .95 });
          if (id === 'low') o += b5T(102, 102, '응결: 두께 증가', { s: 10, b: 1, f: '#ef4444' }) + b5T(102, 246, '반응 느림: 두께 감소', { s: 10, b: 1, f: '#d97706' });
          if (id === 'high') o += b5T(318, 102, '분해(CVD): 증가', { a: 'end', s: 10, b: 1, f: '#ef4444' }) + b5T(318, 246, '탈리: 감소', { a: 'end', s: 10, b: 1, f: '#d97706' });
          if (id === 'win') o += b5T(210, 164, '두께가 일정', { a: 'middle', s: 10.5, b: 1 });
          return dgSvg(s.label, o + b5Cap({ win: '창 안에서는 온도에 둔감하다', low: '낮은 쪽은 응결과 느린 반응이 문제다', high: '높은 쪽은 분해와 탈리가 문제다' }[id]), '0 70 400 262');
        },
      },
      'ald-trench': {
        title: '깊은 홈 속으로 들어가는 전구체',
        states: [
          { id: 'short', label: '노출이 짧을 때', desc: '전구체는 홈 입구 쪽 표면에 먼저 붙으며 소모되므로, 입구가 포화된 뒤에야 안쪽으로 전달된다. 주입 시간이 짧으면 안쪽에는 아직 닿지 못해 입구는 덮이고 바닥은 비어 있다.' },
          { id: 'full', label: '노출이 충분할 때', desc: '입구에서 바닥까지 모든 표면이 포화될 때까지 주입하면 윗면, 옆면, 바닥이 같은 두께로 덮인다. 홈이 깊을수록 포화에 더 오래 걸려서, 필요한 노출은 종횡비의 제곱에 비례해 늘어난다고 알려져 있다.' },
          { id: 'rad', label: '플라즈마 라디칼', desc: '플라즈마 ALD의 라디칼은 낮은 온도에서도 반응하지만 홈 안쪽 벽에 부딪히면 서로 결합해 사라지는 재결합을 겪는다. 그래서 너무 깊은 구조에서는 바닥에 닿는 라디칼이 모자라 열 ALD보다 불리할 수 있다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const F = 'rgba(59,130,246,.85)';
          o += b7Path('M60 150 L160 150 L160 270 L240 270 L240 150 L340 150 L340 294 L60 294 Z', b7Sub);
          o += b6R(60, 142, 100, 8, F, {}) + b6R(240, 142, 100, 8, F, {});
          if (id === 'short') {
            o += b7Poly([[160, 150], [168, 150], [165, 204], [160, 226]], F) + b7Poly([[240, 150], [232, 150], [235, 204], [240, 226]], F);
            [180, 200, 220].forEach((x) => { o += devAx(x, 78, x, 140, f7Ion, .9); });
            o += b5T(200, 70, '전구체', { a: 'middle', s: 10, b: 1 });
            o += b5T(64, 218, '입구에서 먼저 소모', { s: 10, b: 1 }) + b5T(246, 262, '바닥은 비어 있다', { s: 10, b: 1 });
          } else if (id === 'full') {
            o += b6R(160, 150, 8, 120, F, {}) + b6R(232, 150, 8, 120, F, {}) + b6R(168, 262, 64, 8, F, {});
            [180, 200, 220].forEach((x) => { o += devAx(x, 78, x, 140, f7Ion, .9); });
            o += b5T(200, 70, '전구체', { a: 'middle', s: 10, b: 1 });
            o += b5T(64, 218, '어디서나 같은 두께', { s: 10, b: 1 });
          } else {
            o += b7Poly([[160, 150], [168, 150], [166, 210], [163, 246], [160, 252]], F) + b7Poly([[240, 150], [232, 150], [234, 210], [237, 246], [240, 252]], F);
            o += pvdL('M190 78 L184 146 L168 176 L202 190 L232 212', { c: f7Atom, sw: 1.5, so: .9 });
            o += b5T(174, 182, '×', { a: 'middle', s: 13, b: 1, f: '#ef4444' }) + b5T(232, 218, '×', { a: 'middle', s: 13, b: 1, f: '#ef4444' });
            o += b5T(200, 70, '라디칼', { a: 'middle', s: 10, b: 1 });
            o += b5T(64, 218, '벽에서 재결합', { s: 10, b: 1 }) + b5T(246, 262, '바닥은 얇다', { s: 10, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ short: '입구가 먼저 포화되고 안쪽은 늦는다', full: '충분히 넣으면 바닥까지 고르게 덮인다', rad: '라디칼이 벽에서 사라져 바닥이 부족하다' }[id]), '0 56 400 276');
        },
      },
    });

    Object.assign(DIAGRAMS, {
      'dry-wall': {
        title: '옆벽 보호막의 두께와 단면',
        states: [
          { id: 'ok', label: '알맞은 보호막', desc: '식각 중에 가스 속 탄소 성분이나 식각 생성물이 옆벽에 얇은 보호막을 쌓는다. 바닥은 이온이 계속 때려 보호막이 벗겨져 아래로 깎이고, 이온이 거의 닿지 않는 옆벽은 보호막이 남아 옆으로 깎이지 않는다.' },
          { id: 'none', label: '보호막이 모자랄 때', desc: '보호막이 모자라면 라디칼이 옆벽을 직접 깎는다. 마스크 밑이 파이는 언더컷이 생기거나 옆벽이 둥글게 불룩해진다.' },
          { id: 'thick', label: '보호막이 두꺼울 때', desc: '보호막이 너무 두꺼우면 홈이 위에서 아래로 갈수록 좁아지는 테이퍼 모양이 된다. 심하면 바닥의 이온 경로가 막혀 식각이 멈춘다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const hole = { ok: [[140, 168], [140, 250], [260, 250], [260, 168]], none: [[140, 168], [118, 188], [108, 220], [128, 250], [272, 250], [292, 220], [282, 188], [260, 168]], thick: [[140, 168], [152, 198], [170, 250], [230, 250], [248, 198], [260, 168]] }[id];
          o += b6R(60, 276, 280, 16, b7Under, { st: 'currentColor' });
          o += b7Path('M60 168 L340 168 L340 276 L60 276 Z M' + hole.map((p) => p.join(' ')).join(' L') + ' Z', b7Film);
          o += b6R(60, 150, 80, 18, b7Mask, { st: 'currentColor' }) + b6R(260, 150, 80, 18, b7Mask, { st: 'currentColor' });
          if (id === 'ok') o += b6R(140, 170, 4, 78, b7Poli, {}) + b6R(256, 170, 4, 78, b7Poli, {});
          if (id === 'thick') o += pvdL('M142 172 L156 200 L172 248', { c: b7Poli, sw: 7, so: .9 }) + pvdL('M258 172 L244 200 L228 248', { c: b7Poli, sw: 7, so: .9 });
          [175, 225].forEach((x) => { o += devAx(x, 98, x, 238, f7Ion, .9); });
          o += pvdL('M96 96 L136 190', { c: f7Atom, dash: '3 3', sw: 1.4, so: .85 }) + pvdL('M304 96 L264 190', { c: f7Atom, dash: '3 3', sw: 1.4, so: .85 });
          o += b5T(200, 90, '이온(수직)', { a: 'middle', s: 10, b: 1 }) + b5T(86, 90, '라디칼(사방)', { a: 'middle', s: 10, b: 1 });
          const lg = { ok: '옆벽 보호막', none: '보호막 없음', thick: '두꺼운 보호막' }[id];
          [[60, b7Mask, '마스크'], [128, b7Film, '대상막'], [196, b7Poli, lg]].forEach((g) => { o += b6R(g[0], 296, 10, 10, g[1], { st: 'currentColor' }) + b5T(g[0] + 14, 305, g[2], { s: 10, o: .9 }); });
          return dgSvg(s.label, o + b5Cap({ ok: '바닥은 깎이고 옆벽은 보호된다', none: '옆벽을 지키지 못해 불룩해진다', thick: '보호막이 두꺼워 아래가 좁아진다' }[id]), '0 70 400 262');
        },
      },
      'dry-plasma': {
        title: '플라즈마를 만드는 두 방식',
        states: [
          { id: 'ccp', label: '축전 결합(CCP)', desc: '마주 보는 한 쌍의 전극 사이에 전기장을 걸어 플라즈마를 만든다. 웨이퍼가 놓인 전극에 건 전력 하나가 플라즈마 밀도와 이온 에너지를 함께 정하므로 이온 에너지가 높고, 두 가지를 따로 조절하기는 어렵다.' },
          { id: 'icp', label: '유도 결합(ICP)', desc: '챔버 위의 코일에 전류를 흘려 만든 유도 전기장으로 밀도 높은 플라즈마를 만든다. 웨이퍼 쪽 전극에는 따로 바이어스 전력을 걸어 이온 에너지를 독립적으로 조절한다.' },
        ],
        svg(s) {
          const icp = s.id === 'icp'; let o = '';
          o += pvdR(80, 78, 240, 196, 'rgba(0,0,0,0)', { rx: 6, so: .5 });
          o += `<ellipse cx="200" cy="${icp ? 138 : 170}" rx="${icp ? 96 : 84}" ry="${icp ? 46 : 56}" fill="rgba(167,139,250,.28)"/>` + b5T(200, icp ? 140 : 172, '플라즈마', { a: 'middle', s: 10.5, b: 1 });
          o += b6R(130, 252, 140, 10, 'rgba(100,116,139,.7)', { st: 'currentColor' }) + b6R(150, 244, 100, 8, 'rgba(59,130,246,.55)', { st: 'currentColor' });
          o += b5T(200, 239, '웨이퍼', { a: 'middle', s: 9.5, b: 1 });
          o += pvdL('M200 262 L200 288', { c: 'currentColor', sw: 1.4, so: .7 }) + `<circle cx="200" cy="296" r="9" fill="rgba(251,191,36,.85)"/>` + b5T(200, 299.5, '~', { a: 'middle', s: 12, b: 1, f: '#0b1220' });
          if (icp) {
            o += b6R(110, 84, 180, 8, 'rgba(148,163,184,.5)', { st: 'currentColor' });
            o += pvdL('M120 70 Q132 52 144 70 T168 70 T192 70 T216 70 T240 70 T264 70', { c: '#ef4444', sw: 2.2, so: .9 }) + b5T(200, 50, '코일', { a: 'middle', s: 10.5, b: 1 });
            o += pvdL('M264 70 L330 70 L330 98', { c: 'currentColor', sw: 1.4, so: .7 }) + `<circle cx="330" cy="108" r="9" fill="rgba(251,191,36,.85)"/>` + b5T(330, 111.5, '~', { a: 'middle', s: 12, b: 1, f: '#0b1220' });
            o += b5T(336, 132, '소스 전력', { a: 'end', s: 10, b: 1 }) + b5T(214, 299.5, '바이어스 전력', { s: 10, b: 1 });
            o += b5T(200, 214, '밀도는 코일, 이온 에너지는 바이어스', { a: 'middle', s: 10.5, b: 1 });
          } else {
            o += b6R(110, 96, 180, 10, 'rgba(100,116,139,.7)', { st: 'currentColor' }) + b5T(116, 92, '접지 전극', { s: 10 });
            o += b5T(214, 299.5, 'RF 전력', { s: 10, b: 1 });
            o += b5T(200, 222, '전력 하나가 밀도와 이온 에너지를 함께 정한다', { a: 'middle', s: 10.5, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap(icp ? '밀도와 이온 에너지를 따로 조절한다' : '두 전극 사이에 플라즈마가 생긴다'), '0 42 400 292');
        },
      },
      'dry-ctrl': {
        title: '전력, 압력, 가스가 바꾸는 것',
        states: [
          { id: 'src', label: '소스 전력', desc: '소스 전력은 플라즈마의 밀도를 정한다. 클수록 라디칼과 이온이 많아져 식각 속도가 빨라진다.' },
          { id: 'bias', label: '바이어스 전력', desc: '바이어스 전력은 웨이퍼 쪽으로 이온을 가속하는 정도, 곧 이온 에너지를 정한다. 클수록 이온이 세게 부딪혀 수직성과 속도가 좋아지지만 선택비가 떨어지고 손상이 커진다.' },
          { id: 'press', label: '압력', desc: '압력은 이온이 가는 길에 가스와 부딪히는 횟수를 정한다. 낮을수록 이온이 곧게 날아와 수직성이 좋고, 높을수록 방향이 흩어져 옆벽을 때린다.' },
          { id: 'gas', label: '가스 비율', desc: '폴리머를 만드는 가스가 많으면 옆벽 보호막이 두꺼워져 테이퍼가 되고, 불소 같은 식각 성분이 많으면 보호막이 얇아져 언더컷이 생긴다. 가스 비율로 단면의 기울기를 조절한다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const hole = id === 'gas' ? [[140, 168], [152, 198], [170, 250], [262, 250], [286, 222], [276, 190], [260, 168]] : [[140, 168], [140, 250], [260, 250], [260, 168]];
          o += b6R(60, 276, 280, 16, b7Under, { st: 'currentColor' });
          o += b7Path('M60 168 L340 168 L340 276 L60 276 Z M' + hole.map((p) => p.join(' ')).join(' L') + ' Z', b7Film);
          o += b6R(60, 150, 80, 18, b7Mask, { st: 'currentColor' }) + b6R(260, 150, 80, 18, b7Mask, { st: 'currentColor' });
          if (id === 'src') {
            [160, 180, 200, 220, 240].forEach((x) => { o += devAx(x, 110, x, 232, f7Ion, .85); });
            for (let i = 0; i < 14; i++) o += b5Dot(82 + i * 18.5, 96 + (i % 3) * 18, 3, f7Atom, .85);
            o += b5T(200, 78, '입자가 많아진다 → 속도 증가', { a: 'middle', s: 10.5, b: 1 });
          } else if (id === 'bias') {
            [180, 220].forEach((x) => { o += `<path d="M${x} 90 L${x} 236" style="stroke:${f7Ion};stroke-width:3.4;stroke-opacity:.9;fill:none"/>` + devAx(x, 210, x, 242, f7Ion, .95); });
            o += b5T(200, 78, '이온이 세게 부딪힌다', { a: 'middle', s: 10.5, b: 1 });
          } else if (id === 'press') {
            o += pvdL('M170 96 L184 128 L156 156 L138 196', { c: f7Ion, sw: 1.7, so: .9 }) + pvdL('M230 96 L214 130 L246 160 L262 200', { c: f7Ion, sw: 1.7, so: .9 }) + pvdL('M200 96 L198 140 L214 176 L196 226', { c: f7Ion, sw: 1.7, so: .9 });
            [[120, 120], [166, 110], [236, 116], [284, 128], [200, 150], [150, 140], [260, 146]].forEach((g) => { o += b5Dot(g[0], g[1], 3.2, f7Gas, .9); });
            o += b5T(200, 78, '가스와 부딪혀 방향이 흩어진다', { a: 'middle', s: 10.5, b: 1 });
          } else {
            o += pvdL('M142 172 L154 200 L172 248', { c: b7Poli, sw: 7, so: .9 });
            [180, 220].forEach((x) => { o += devAx(x, 110, x, 232, f7Ion, .85); });
            o += b5T(100, 94, '폴리머 가스 많음', { a: 'middle', s: 10.5, b: 1 }) + b5T(100, 108, '→ 테이퍼', { a: 'middle', s: 10.5, b: 1 });
            o += b5T(306, 94, '식각 성분 많음', { a: 'middle', s: 10.5, b: 1 }) + b5T(306, 108, '→ 언더컷', { a: 'middle', s: 10.5, b: 1 });
          }
          [[60, b7Mask, '마스크'], [128, b7Film, '대상막'], [196, b7Under, '하부막']].forEach((g) => { o += b6R(g[0], 296, 10, 10, g[1], { st: 'currentColor' }) + b5T(g[0] + 14, 305, g[2], { s: 10, o: .9 }); });
          return dgSvg(s.label, o + b5Cap({ src: '밀도를 올리면 식각이 빨라진다', bias: '이온 에너지를 올리면 곧아지지만 선택비가 준다', press: '압력이 높으면 이온 방향이 흩어진다', gas: '가스 비율이 단면의 기울기를 바꾼다' }[id]), '0 70 400 262');
        },
      },
    });

    // ===== 배치 8: 산화·소자 격리·습식 식각·포토 이론용 그림 (무료 이론 전용으로 새로 그린 것) =====
    const g8Ox = 'rgba(167,139,250,.5)', g8Si = 'rgba(148,163,184,.4)', g8Red = '#ef4444', g8Gr = '#16a34a';
    const g8Box = (x, y, w, h, t, on, o = {}) => b6R(x, y, w, h, on ? 'rgba(245,158,11,.28)' : 'rgba(148,163,184,.14)', { st: 'currentColor' }).replace('style="', `style="${on ? '' : 'opacity:.55;'}`) + b5T(x + w / 2, y + h / 2 + 4, t, { a: 'middle', s: o.s || 10.5, b: on, o: on ? 1 : .65 });
    const g8Curve = (k, H, a = 80, b = 340, st = 4, cap) => { const q = Math.sqrt(1 + k) - 1; const p = []; for (let x = a; x <= b; x += st) { const u = (x - 80) / 260, y = 262 - H * (Math.sqrt(1 + k * u) - 1) / q; if (cap && y < cap) break; p.push(x + ' ' + y.toFixed(1)); } return 'M' + p.join(' L'); };
    Object.assign(DIAGRAMS, {
      'dg-growth': {
        title: '산화 시간과 산화막 두께',
        states: [
          { id: 'lin', label: '얇을 때: 직선', desc: '산화막이 얇은 동안에는 산화제가 계면까지 금방 닿는다. 이때 속도를 정하는 것은 계면의 반응이라서 두께가 시간에 거의 비례해 직선처럼 늘어난다.' },
          { id: 'par', label: '두꺼울 때: 점점 느려짐', desc: '산화막이 두꺼워지면 산화제가 막 속을 지나 계면까지 가는 길이 길어진다. 속도를 정하는 것이 확산으로 바뀌어 두께가 시간의 제곱근에 가깝게 늘고, 시간이 갈수록 성장이 느려진다. 포화되어 멈추는 것은 아니다.' },
          { id: 'thin', label: '아주 얇은 건식 산화', desc: '건식 산화에서 막이 수십 nm 이하일 때는 모델의 예측보다 실제 성장이 빠르다. 그래서 얇은 게이트 산화막을 설계할 때는 이 구간을 따로 보정한 모델을 쓴다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += pvdL('M80 262 L340 262', { sw: 1.4, so: .7 }) + pvdL('M80 262 L80 96', { sw: 1.4, so: .7 });
          o += b5T(340, 280, '산화 시간 →', { a: 'end', s: 10 }) + b5T(84, 90, '산화막 두께', { s: 10 });
          const f = (x) => 262 - 115 * (Math.sqrt(1 + 12 * (x - 80) / 260) - 1) / (Math.sqrt(13) - 1) * 1.0;
          if (id === 'lin') {
            o += b6R(80, 100, 66, 162, 'rgba(245,158,11,.16)', {});
            o += pvdL('M80 262 L170 140', { c: f7Ion, sw: 1.4, so: .8, dash: '5 3' });
            o += b5T(180, 128, '직선에 가까움', { s: 10.5, b: 1 }) + b5T(180, 143, '(반응이 속도를 정함)', { s: 10 });
          }
          if (id === 'par') {
            o += b6R(210, 100, 130, 162, 'rgba(34,197,94,.14)', {});
            o += b5T(278, 232, '점점 완만해짐', { a: 'middle', s: 10.5, b: 1 }) + b5T(278, 247, '(확산이 속도를 정함)', { a: 'middle', s: 10 });
          }
          if (id === 'thin') {
            const g = (x) => f(x) - 26 * (1 - Math.exp(-(x - 80) / 14));
            o += pvdL(b5P(g, 80, 340, 4), { c: g8Red, sw: 2, so: .95, dash: '5 3' });
            o += b5T(100, 180, '실제 성장(빠름)', { s: 10.5, b: 1, f: g8Red }) + b5T(230, 224, '모델 예측', { s: 10.5, b: 1, f: f7Atom });
          }
          o += pvdL(b5P(f, 80, 340, 4), { c: f7Atom, sw: 2.3, so: .95 });
          return dgSvg(s.label, o + b5Cap({ lin: '얇을 때는 계면 반응이 속도를 정한다', par: '두꺼울수록 확산 때문에 점점 느려진다', thin: '아주 얇은 건식 산화는 예측보다 빠르다' }[id]), '0 70 400 262');
        },
      },
      'ox-compare': {
        title: '건식 산화와 습식 산화의 성장 속도',
        states: [
          { id: 'same', label: '같은 온도에서', desc: '같은 온도와 시간이라면 습식 산화막이 건식 산화막보다 훨씬 두껍게 자란다. 산화막 속에 녹아 들어가는 산화제의 양이 수증기 쪽이 훨씬 많기 때문이다.' },
          { id: 'temp', label: '온도를 올리면', desc: '두 방식 모두 온도를 올리면 속도가 빨라진다. 반응과 확산이 모두 열로 활성화되는 과정이라 온도에 지수적으로 민감하다. 그래서 산화 두께를 정확히 맞추려면 온도 제어가 중요하다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += pvdL('M80 262 L340 262', { sw: 1.4, so: .7 }) + pvdL('M80 262 L80 96', { sw: 1.4, so: .7 });
          o += b5T(340, 280, '산화 시간 →', { a: 'end', s: 10 }) + b5T(84, 90, '산화막 두께', { s: 10 });
          o += pvdL(g8Curve(30, 165), { c: f7Atom, sw: 2.3, so: .95 }) + pvdL(g8Curve(10, 40), { c: f7Ion, sw: 2.3, so: .95 });
          o += b5T(224, 124, '습식', { a: 'middle', s: 11, b: 1, f: f7Atom }) + b5T(336, 240, '건식', { a: 'end', s: 11, b: 1, f: f7Ion });
          if (id === 'temp') {
            o += pvdL(g8Curve(70, 250, 80, 340, 4, 100), { c: f7Atom, sw: 1.6, so: .8, dash: '5 3' }) + pvdL(g8Curve(16, 78), { c: f7Ion, sw: 1.6, so: .8, dash: '5 3' });
            o += b5T(128, 156, '온도 ↑', { a: 'end', s: 10.5, b: 1 }) + b5T(300, 212, '온도 ↑', { a: 'middle', s: 10.5, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ same: '같은 조건이면 습식이 몇 배 빠르다', temp: '온도가 오르면 둘 다 크게 빨라진다' }[id]), '0 70 400 262');
        },
      },
      'locos-beak': {
        title: 'LOCOS에서 새 부리가 생기는 과정',
        states: [
          { id: 'mask', label: '질화막으로 덮기', desc: '실리콘 위에 얇은 패드 산화막을 깔고 그 위에 질화막을 올린 뒤, 소자를 만들 활성 영역만 남기고 필드 영역의 질화막을 걷어 낸다. 질화막은 산소를 거의 통과시키지 않아 산화를 막는 마스크가 된다.' },
          { id: 'grow', label: '필드 산화', desc: '높은 온도에서 산화제를 보내면 질화막이 없는 자리만 산화막이 두껍게 자란다. 산화막은 실리콘을 소모하며 자라므로 절반쯤은 원래 표면 아래로 파고들고 나머지는 위로 올라온다.' },
          { id: 'beak', label: '새 부리', desc: '산화제는 패드 산화막을 따라 질화막 가장자리 밑으로도 옆으로 스며든다. 그 결과 산화막이 활성 영역 쪽으로 쐐기처럼 파고들며 질화막 끝을 들어 올리는데, 이 모양이 새 부리 같아 버즈빅이라고 부른다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b6R(40, 200, 320, 62, g8Si, {});
          if (id === 'mask') {
            o += b6R(40, 194, 320, 6, g8Ox, {}) + b6R(40, 170, 100, 24, b7Mask, {}) + b6R(260, 170, 100, 24, b7Mask, {});
            o += b5T(90, 162, '질화막', { a: 'middle', s: 10.5, b: 1 }) + b5T(310, 162, '질화막', { a: 'middle', s: 10.5, b: 1 });
            o += b5T(200, 160, '필드 영역', { a: 'middle', s: 10.5, b: 1 }) + b5T(90, 232, '활성 영역', { a: 'middle', s: 10.5 }) + b5T(310, 232, '활성 영역', { a: 'middle', s: 10.5 });
            o += b5T(200, 187, '패드 산화막', { a: 'middle', s: 9.5, o: .8 });
          } else if (id === 'grow') {
            o += b6R(40, 194, 100, 6, g8Ox, {}) + b6R(260, 194, 100, 6, g8Ox, {});
            o += b6R(40, 170, 100, 24, b7Mask, {}) + b6R(260, 170, 100, 24, b7Mask, {});
            o += b7Poly([[140, 194], [150, 174], [250, 174], [260, 194], [260, 200], [250, 220], [150, 220], [140, 200]], g8Ox);
            o += devAx(200, 110, 200, 164, f7Ion, .9) + b5T(212, 122, '산화제(O₂, H₂O)', { s: 10.5, b: 1 });
            o += b5T(200, 202, '필드 산화막', { a: 'middle', s: 10.5, b: 1 });
          } else {
            o += b7Poly([[40, 170], [96, 170], [110, 166], [150, 150], [150, 162], [118, 190], [96, 194], [40, 194]], b7Mask) + b7Poly([[360, 170], [304, 170], [290, 166], [250, 150], [250, 162], [282, 190], [304, 194], [360, 194]], b7Mask);
            o += b6R(40, 194, 60, 6, g8Ox, {}) + b6R(300, 194, 60, 6, g8Ox, {});
            o += b7Poly([[92, 196], [118, 190], [150, 172], [250, 172], [282, 190], [308, 196], [282, 202], [250, 222], [150, 222], [118, 202]], g8Ox);
            o += devAx(158, 184, 116, 196, f7Ion, .95) + devAx(242, 184, 284, 196, f7Ion, .95);
            o += b5T(200, 202, '필드 산화막', { a: 'middle', s: 10.5, b: 1 }) + b5T(100, 242, '활성 영역이 줄어든다', { a: 'middle', s: 10, b: 1, f: g8Red });
            o += pvdL('M84 232 L96 204', { c: g8Red, so: .8 }) + b5T(66, 140, '새 부리', { a: 'middle', s: 10.5, b: 1, f: g8Red }) + pvdL('M78 146 L100 186', { c: g8Red, so: .7 });
          }
          return dgSvg(s.label, o + b5Cap({ mask: '질화막이 덮은 곳은 산화되지 않는다', grow: '열려 있는 필드 영역에서만 산화막이 자란다', beak: '산화제가 옆으로 스며 활성 영역을 잠식한다' }[id]), '0 90 400 242');
        },
      },
      'sti-flow': {
        title: 'STI 공정의 순서',
        states: [
          { id: 'etch', label: '트렌치 식각', desc: '질화막과 패드 산화막을 패터닝한 뒤, 열린 자리의 실리콘을 건식 식각으로 파서 얕은 홈(트렌치)을 만든다. 질화막은 뒤에서 연마를 멈추는 기준층도 된다.' },
          { id: 'liner', label: '라이너 산화', desc: '트렌치 벽면을 얇게 열산화한다. 식각으로 손상된 표면을 정리하고, 각진 모서리를 둥글게 만드는 효과가 있다.' },
          { id: 'fill', label: '산화막 채우기', desc: '증착으로 트렌치를 산화막으로 채운다. 깊고 좁은 홈이라 빈 곳 없이 채우려면 갭 필 성능이 좋은 증착(HDP-CVD 등)이 필요하고, 웨이퍼 전체에 산화막이 두껍게 덮인다.' },
          { id: 'cmp', label: 'CMP', desc: '화학 기계 연마로 위에 덮인 산화막을 갈아낸다. 질화막은 산화막보다 훨씬 천천히 갈리므로 질화막 위에서 연마가 사실상 멈추고 표면이 평평해진다.' },
          { id: 'strip', label: '질화막 제거', desc: '뜨거운 인산으로 질화막을 벗기고, 불산 계열로 패드 산화막을 제거한다. 이때 트렌치 가장자리의 산화막도 조금 깎여 홈(디봇)이 생길 수 있어 조건을 조심해서 잡아야 한다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const tr = 'M40 200 L150 200 L156 244 L244 244 L250 200 L360 200 L360 262 L40 262 Z';
          o += b7Path(tr, g8Si);
          const nit = id !== 'strip';
          if (nit) o += b6R(40, 194, 110, 6, g8Ox, {}) + b6R(250, 194, 110, 6, g8Ox, {}) + b6R(40, 170, 110, 24, b7Mask, {}) + b6R(250, 170, 110, 24, b7Mask, {});
          if (id === 'liner') o += pvdL('M150 200 L156 244 L244 244 L250 200', { c: '#8b5cf6', sw: 3.6, so: .95 });
          if (id === 'fill') o += b7Poly([[40, 150], [360, 150], [360, 170], [250, 170], [250, 200], [244, 244], [156, 244], [150, 200], [150, 170], [40, 170]], g8Ox);
          if (id === 'cmp') o += b7Poly([[150, 170], [250, 170], [250, 200], [244, 244], [156, 244], [150, 200]], g8Ox);
          if (id === 'strip') o += b7Poly([[150, 188], [250, 188], [250, 200], [244, 244], [156, 244], [150, 200]], g8Ox);
          if (id === 'etch') o += b5T(200, 150, '트렌치', { a: 'middle', s: 10.5, b: 1 }) + b5T(90, 162, '질화막', { a: 'middle', s: 10 }) + b5T(310, 162, '질화막', { a: 'middle', s: 10 });
          if (id === 'liner') o += b5T(200, 150, '라이너 산화막', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'fill') o += b5T(200, 134, '증착한 산화막', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'cmp') o += b5T(200, 150, '연마 후 평평한 표면', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'strip') o += b5T(200, 166, '활성 영역과 거의 같은 높이', { a: 'middle', s: 10.5, b: 1 }) + b5T(90, 232, '활성 영역', { a: 'middle', s: 10 }) + b5T(310, 232, '활성 영역', { a: 'middle', s: 10 });
          return dgSvg(s.label, o + b5Cap({ etch: '질화막을 마스크로 실리콘에 홈을 판다', liner: '벽면을 얇게 산화해 손상과 모서리를 다듬는다', fill: '홈을 산화막으로 채우고 위까지 덮는다', cmp: '질화막에서 멈추며 표면이 평탄해진다', strip: '질화막과 패드 산화막을 벗겨 낸다' }[id]), '0 100 400 232');
        },
      },
      'sti-issue': {
        title: 'STI에서 생기는 대표 문제',
        states: [
          { id: 'corner', label: '트렌치 모서리', desc: '트렌치 윗모서리가 각져 있으면 그 위를 지나는 게이트 전계가 모서리에 몰리고 게이트 산화막도 얇아지기 쉽다. 모서리를 둥글게 다듬는 것이 라이너 산화의 중요한 목적이다.' },
          { id: 'divot', label: '디봇', desc: '질화막과 패드 산화막을 벗기는 습식 공정에서 트렌치 가장자리의 산화막이 더 깎여 홈이 생긴다. 그 위에 게이트 물질이 파고들면 모서리 전계가 커지고 트랜지스터 특성이 흐트러진다.' },
          { id: 'void', label: '보이드', desc: '홈이 좁고 깊은데 입구가 먼저 막히면 안쪽에 빈 공간이 남는다. 이후 습식 공정에서 약액이 스며들거나 위에 올리는 막의 재료가 들어차 단락을 만들 수 있다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const si = id === 'corner' ? 'M40 200 L142 200 L148 252 L252 252 L254 212 Q254 200 264 200 L360 200 L360 270 L40 270 Z' : 'M40 200 L142 200 L148 252 L252 252 L258 200 L360 200 L360 270 L40 270 Z';
          o += b7Path(si, g8Si);
          if (id === 'corner') o += b7Path('M142 200 L148 252 L252 252 L254 212 Q254 200 264 200 Z', g8Ox);
          else if (id === 'divot') o += b7Poly([[143, 210], [156, 204], [244, 204], [257, 210], [252, 252], [148, 252]], g8Ox);
          else o += b7Poly([[142, 200], [258, 200], [252, 252], [148, 252]], g8Ox);
          o += b6R(40, 196, 320, 4, 'rgba(250,204,21,.7)', {}) + b6R(40, 170, 320, 26, b7Poli, {});
          if (id === 'divot') o += b7Path('M142 200 L143 210 L156 204 L160 200 Z', b7Poli, false) + b7Path('M258 200 L257 210 L244 204 L240 200 Z', b7Poli, false);
          const ring = (x, y, c) => `<circle cx="${x}" cy="${y}" r="12" style="fill:none;stroke:${c};stroke-width:1.6;stroke-dasharray:3 3"/>`;
          if (id === 'corner') {
            o += ring(142, 201, g8Red) + ring(259, 203, g8Gr);
            o += b5T(120, 152, '각진 모서리', { a: 'middle', s: 10.5, b: 1, f: g8Red }) + b5T(120, 165, '(전계가 몰림)', { a: 'middle', s: 10, f: g8Red });
            o += b5T(284, 152, '둥근 모서리', { a: 'middle', s: 10.5, b: 1, f: g8Gr }) + b5T(284, 165, '(전계가 퍼짐)', { a: 'middle', s: 10, f: g8Gr });
          }
          if (id === 'divot') o += ring(146, 205, g8Red) + ring(254, 205, g8Red) + b5T(200, 156, '가장자리가 파인 디봇', { a: 'middle', s: 10.5, b: 1, f: g8Red });
          if (id === 'void') o += `<ellipse cx="200" cy="230" rx="8" ry="16" style="fill:rgba(15,23,42,.65);stroke:${g8Red};stroke-width:1.4"/>` + b5T(200, 156, '입구가 먼저 막혀 남은 빈 공간', { a: 'middle', s: 10.5, b: 1, f: g8Red }) + pvdL('M200 162 L200 212', { c: g8Red, so: .7, dash: '3 3' });
          o += b5T(90, 232, '활성 영역', { a: 'middle', s: 10 }) + b5T(310, 232, '활성 영역', { a: 'middle', s: 10 }) + b5T(54, 187, '게이트', { s: 10, f: '#fff', b: 1 });
          return dgSvg(s.label, o + b5Cap({ corner: '둥글게 다듬은 모서리가 전계 집중을 줄인다', divot: '벗기는 습식 공정에서 가장자리가 파일 수 있다', void: '갭 필이 나쁘면 안쪽에 빈 공간이 남는다' }[id]), '0 120 400 212');
        },
      },
      'we-rate': {
        title: '습식 식각 속도를 정하는 요인',
        states: [
          { id: 'steps', label: '세 단계', desc: '습식 식각은 먼저 약액 속 반응 물질이 표면까지 확산해 오고, 표면에서 반응해 막이 녹고, 생긴 부산물이 표면에서 멀어지는 순서로 진행된다. 세 단계 가운데 가장 느린 것이 전체 속도를 정한다.' },
          { id: 'rxn', label: '반응이 느릴 때', desc: '표면 반응이 가장 느린 단계이면 식각 속도는 온도에 아주 민감하고, 약액을 저어 주어도 거의 달라지지 않는다. 온도 제어만 정확하면 웨이퍼 위치와 패턴 밀도에 상관없이 균일하게 깎인다.' },
          { id: 'diff', label: '확산이 느릴 때', desc: '물질 이동이 가장 느린 단계이면 약액을 젓거나 웨이퍼를 흔들수록 경계층이 얇아져 속도가 빨라진다. 반면 위치에 따라 약액 공급이 달라 균일도가 나빠지고, 패턴이 촘촘한 곳이 더 느리게 깎이기 쉽다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'steps') {
            o += b6R(60, 236, 280, 26, 'rgba(245,158,11,.4)', { st: 'currentColor' }) + b6R(60, 224, 100, 12, b7Mask, {}) + b6R(240, 224, 100, 12, b7Mask, {});
            o += b5T(110, 216, '마스크', { a: 'middle', s: 10 }) + b5T(290, 216, '마스크', { a: 'middle', s: 10 });
            o += devAx(176, 146, 176, 218, f7Atom, .95) + b5T(170, 138, '① 반응 물질이 다가온다', { a: 'end', s: 10.5, b: 1 });
            o += devAx(228, 218, 228, 146, '#64748b', .95) + b5T(234, 138, '③ 부산물이 멀어진다', { s: 10.5, b: 1 });
            o += b5Dot(202, 231, 5, f7Ion, .95) + b5T(200, 253, '② 표면에서 반응해 막이 녹는다', { a: 'middle', s: 10.5, b: 1 });
          } else {
            o += pvdL('M80 262 L340 262', { sw: 1.4, so: .7 }) + pvdL('M80 262 L80 96', { sw: 1.4, so: .7 });
            o += b5T(84, 90, '식각 속도', { s: 10 });
            if (id === 'rxn') {
              o += b5T(340, 280, '온도 →', { a: 'end', s: 10 });
              o += pvdL(b5P((x) => 262 - 4 - 150 * (Math.exp(3.2 * (x - 80) / 260) - 1) / (Math.exp(3.2) - 1), 80, 340, 4), { c: f7Atom, sw: 2.3, so: .95 });
              o += b5T(110, 120, '온도에 따라 급격히 변한다', { s: 10.5, b: 1 }) + b5T(110, 135, '(저어도 거의 그대로)', { s: 10 });
            } else {
              o += b5T(340, 280, '교반(젓는 정도) →', { a: 'end', s: 10 });
              o += pvdL(b5P((x) => 262 - 30 - 105 * (1 - Math.exp(-(x - 80) / 70)), 80, 340, 4), { c: f7Ion, sw: 2.3, so: .95 });
              o += b5T(200, 126, '저을수록 빨라지다 한계에 이른다', { a: 'middle', s: 10.5, b: 1 });
            }
          }
          return dgSvg(s.label, o + b5Cap({ steps: '가장 느린 단계가 전체 속도를 정한다', rxn: '반응이 느린 식각은 온도 제어가 핵심이다', diff: '확산이 느린 식각은 교반이 핵심이다' }[id]), '0 70 400 262');
        },
      },
      'we-si': {
        title: '실리콘 습식 식각: 등방성과 결정 방향성',
        states: [
          { id: 'iso', label: '질산+불산: 둥글게', desc: '질산이 실리콘을 산화시키고 불산이 그 산화막을 녹이는 혼합 용액은 결정 방향과 상관없이 모든 방향으로 비슷하게 깎는다. 그래서 마스크 아래까지 둥글게 파고드는 등방성 식각이 된다.' },
          { id: 'aniso', label: '수산화칼륨: 각도가 정해짐', desc: '수산화칼륨(KOH)이나 TMAH 같은 강알칼리 용액은 결정면에 따라 식각 속도가 크게 다르다. (100) 웨이퍼에서는 (111)면이 매우 천천히 깎여 거의 멈추므로, 약 54.7°로 기운 벽을 가진 V자 홈이 만들어진다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'iso') o += b7Path('M40 200 L150 200 Q150 258 200 258 Q250 258 250 200 L360 200 L360 270 L40 270 Z', g8Si);
          else o += b7Path('M40 200 L170 200 L200 244 L230 200 L360 200 L360 270 L40 270 Z', g8Si);
          o += b6R(40, 184, 130, 16, b7Mask, {}) + b6R(230, 184, 130, 16, b7Mask, {});
          o += b5T(105, 176, '마스크', { a: 'middle', s: 10 }) + b5T(295, 176, '마스크', { a: 'middle', s: 10 });
          if (id === 'iso') {
            o += devAx(200, 130, 200, 178, f7Atom, .9) + b5T(212, 142, '약액', { s: 10.5, b: 1 });
            o += devAx(200, 226, 154, 226, f7Ion, .9) + devAx(200, 226, 246, 226, f7Ion, .9) + b5T(200, 214, '마스크 아래까지', { a: 'middle', s: 10, b: 1 });
          } else {
            o += pvdL('M170 200 L200 244', { c: g8Red, sw: 1.4, so: .9 }) + b5T(116, 238, '(111)면', { a: 'middle', s: 10.5, b: 1, f: g8Red }) + pvdL('M140 234 L184 224', { c: g8Red, so: .7 });
            o += b5T(256, 238, '약 54.7°', { a: 'middle', s: 10.5, b: 1 });
            o += devAx(200, 130, 200, 178, f7Atom, .9) + b5T(212, 142, '약액', { s: 10.5, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ iso: '결정 방향과 상관없이 모든 방향으로 깎인다', aniso: '결정면마다 속도가 달라 각이 진 홈이 된다' }[id]), '0 120 400 212');
        },
      },
      'ph-coat': {
        title: '스핀 코팅의 과정',
        states: [
          { id: 'drop', label: '감광액 떨어뜨리기', desc: '진공 척 위에 웨이퍼를 고정하고 가운데에 감광액을 떨어뜨린다. 약액의 점도와 양이 이후의 두께와 균일도를 좌우한다.' },
          { id: 'spin', label: '고속 회전', desc: '웨이퍼를 빠르게 돌리면 원심력으로 감광액이 바깥으로 퍼지고 남는 양이 날아간다. 용매가 증발하면서 두께가 정해지는데, 회전 속도가 높을수록 얇아지고 점도가 높을수록 두꺼워진다.' },
          { id: 'edge', label: '가장자리 정리', desc: '표면장력 때문에 웨이퍼 가장자리에는 감광막이 볼록하게 쌓이기 쉽다. 이 에지 비드를 그대로 두면 장비에 닿거나 초점에 영향을 주므로, 가장자리에 용제를 뿌려 제거한다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b6R(176, 258, 48, 24, 'rgba(100,116,139,.55)', { st: 'currentColor' }) + b5T(200, 296, '진공 척', { a: 'middle', s: 10 });
          o += b6R(80, 250, 240, 8, 'rgba(148,163,184,.6)', { st: 'currentColor' }) + b5T(60, 262, '웨이퍼', { a: 'end', s: 10 });
          if (id === 'drop') {
            o += b6R(192, 140, 16, 40, 'rgba(100,116,139,.6)', { st: 'currentColor' }) + `<path d="M200 180 Q196 192 200 198 Q204 192 200 180 Z" style="fill:${f7Ion}"/>`;
            o += `<ellipse cx="200" cy="246" rx="30" ry="5" style="fill:${f7Ion};opacity:.8"/>` + b5T(216, 156, '감광액 노즐', { s: 10.5, b: 1 }) + b5T(244, 232, '감광액', { s: 10.5, b: 1 });
          } else if (id === 'spin') {
            o += b6R(80, 245, 240, 5, f7Ion, {}).replace('style="', 'style="opacity:.75;');
            o += `<path d="M120 210 A82 20 0 0 1 280 210" style="fill:none;stroke:currentColor;stroke-width:1.5;stroke-opacity:.65;stroke-dasharray:4 3"/>` + `<path d="M280 210 l-8 -6 M280 210 l-9 5" style="fill:none;stroke:currentColor;stroke-width:1.5;stroke-opacity:.65"/>` + b5T(200, 180, '고속 회전', { a: 'middle', s: 10.5, b: 1 });
            o += b5Dot(62, 238, 3, f7Ion) + b5Dot(48, 224, 2.5, f7Ion) + b5Dot(338, 238, 3, f7Ion) + b5Dot(352, 224, 2.5, f7Ion) + devAx(318, 246, 336, 240, f7Ion, .8) + devAx(82, 246, 64, 240, f7Ion, .8);
            o += b5T(200, 232, '균일하게 얇아진다', { a: 'middle', s: 10.5, b: 1 });
          } else {
            o += b6R(80, 245, 240, 5, f7Ion, {}).replace('style="', 'style="opacity:.75;');
            o += b7Path('M80 245 L92 237 L104 245 Z', f7Ion, false) + b7Path('M320 245 L308 237 L296 245 Z', f7Ion, false);
            o += b5T(124, 226, '에지 비드', { a: 'start', s: 10.5, b: 1 }) + pvdL('M122 224 L102 238', { so: .6 });
            o += b6R(84, 170, 14, 40, 'rgba(100,116,139,.6)', { st: 'currentColor' }) + devAx(91, 212, 91, 236, '#0ea5e9', .9);
            o += b5T(206, 196, '가장자리에 용제를 뿌려 제거', { a: 'middle', s: 10.5, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ drop: '웨이퍼 가운데에 감광액을 올린다', spin: '원심력이 얇고 고른 막을 만든다', edge: '가장자리의 볼록한 부분을 제거한다' }[id]), '0 110 400 222');
        },
      },
      'ph-peb': {
        title: '노광 후 가열(PEB)이 하는 일',
        states: [
          { id: 'wave', label: '정재파 무늬', desc: '노광한 빛이 아래층에서 반사되어 들어오는 빛과 겹치면 감광막 깊이 방향으로 밝고 어두운 줄무늬(정재파)가 생긴다. 현상하면 선의 옆면에 물결 모양 요철이 남는다.' },
          { id: 'peb', label: 'PEB 후', desc: '노광 후 가열을 하면 노광으로 만들어진 산이 퍼지며 줄무늬 사이를 평균내듯 섞는다. 그 결과 옆면의 물결이 줄고 선 모양이 매끈해진다.' },
          { id: 'amp', label: '화학 증폭', desc: '화학 증폭형 감광막에서는 노광으로 생긴 산 한 분자가 가열 중 여러 보호기를 연쇄로 떼어 낸다. 산이 소모되지 않고 촉매처럼 일하므로 적은 빛으로도 큰 화학 변화를 얻는다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'amp') {
            o += b5T(200, 118, '노광 직후', { a: 'middle', s: 10.5, b: 1 }) + b5T(200, 214, '가열(PEB) 중과 후', { a: 'middle', s: 10.5, b: 1 });
            for (let i = 0; i < 6; i++) { o += b5Dot(80 + i * 48, 148, 9, f7Atom, .75); o += b5Dot(80 + i * 48, 244, 9, f7Ion, .85); }
            o += b5Dot(152, 148, 7, g8Red, 1) + b5Dot(152, 244, 7, g8Red, 1);
            o += b5T(152, 130, '산', { a: 'middle', s: 10, b: 1, f: g8Red });
            o += devAx(152, 160, 152, 232, g8Red, .8) + b5T(170, 196, '산 하나가 여러 곳을 연쇄로 바꾼다', { s: 10 });
            o += b5T(80, 282, '파랑: 현상액에 안 녹음', { s: 10, f: f7Atom, b: 1 }) + b5T(240, 282, '주황: 현상액에 녹음', { s: 10, f: f7Ion, b: 1 });
          } else {
            o += b6R(40, 250, 320, 12, g8Si, {});
            const amp = id === 'wave' ? 7 : 1.6;
            const side = (x0, dir) => { const p = []; for (let y = 250; y >= 160; y -= 3) p.push((x0 + dir * amp * Math.sin((250 - y) / 6.5)).toFixed(1) + ' ' + y); return p; };
            const L = side(150, -1), R = side(250, 1);
            o += `<path d="M${L.join(' L')} L${R.slice().reverse().join(' L')} Z" style="fill:rgba(245,158,11,.4);stroke:currentColor;stroke-width:1.1;stroke-opacity:.7"/>`;
            o += b5T(200, 214, '감광막 선', { a: 'middle', s: 10.5, b: 1 });
            if (id === 'wave') { o += b5T(96, 214, '물결 무늬', { a: 'middle', s: 10.5, b: 1, f: g8Red }) + pvdL('M120 208 L142 202', { c: g8Red, so: .8 }); o += b5T(310, 214, '정재파', { a: 'middle', s: 10.5, b: 1, f: g8Red }); }
            else { o += b5T(96, 214, '매끈한 옆면', { a: 'middle', s: 10.5, b: 1, f: g8Gr }) + pvdL('M126 210 L146 206', { c: g8Gr, so: .8 }) + b5T(310, 214, '산이 퍼지며 평균화', { a: 'middle', s: 10.5, b: 1, f: g8Gr }); }
          }
          return dgSvg(s.label, o + b5Cap({ wave: '반사된 빛과 겹쳐 옆면에 요철이 생긴다', peb: '산이 퍼지며 요철을 매끈하게 만든다', amp: '산은 소모되지 않고 여러 번 일한다' }[id]), '0 100 400 232');
        },
      },
      'ph-track': {
        title: '트랙과 스캐너의 연결',
        states: [
          { id: 'pre', label: '노광 전 (트랙)', desc: '트랙은 웨이퍼를 받아 표면을 건조하고 접착 촉진 처리를 한 뒤, 감광액을 코팅하고 소프트 베이크로 용매를 날려 노광을 받을 상태로 만든다. 단계마다 정해진 온도로 식히는 과정도 들어간다.' },
          { id: 'scan', label: '노광 (스캐너)', desc: '스캐너가 웨이퍼를 이미 새겨진 패턴에 정렬하고 마스크의 상을 투영해 노광한다. 트랙과 스캐너가 인라인으로 붙어 있어 웨이퍼가 대기 없이 오간다.' },
          { id: 'post', label: '노광 후 (트랙)', desc: '다시 트랙으로 돌아온 웨이퍼는 노광 후 가열(PEB)과 현상으로 패턴이 드러나고, 이어서 선폭과 정렬 상태를 검사한다. 불량이면 감광막을 벗기고 다시 시작할 수 있다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const on1 = id === 'pre', on2 = id === 'scan', on3 = id === 'post';
          o += g8Box(20, 110, 108, 34, '① 접착 처리', on1) + g8Box(146, 110, 108, 34, '② 감광액 코팅', on1) + g8Box(272, 110, 108, 34, '③ 소프트 베이크', on1);
          o += devAx(128, 127, 144, 127, 'currentColor', .6) + devAx(254, 127, 270, 127, 'currentColor', .6);
          o += pvdL('M326 144 L326 176', { so: .6 }) + devAx(326, 168, 326, 186, 'currentColor', .6);
          o += g8Box(20, 190, 360, 34, '④ 스캐너: 정렬과 노광', on2);
          o += pvdL('M74 224 L74 252', { so: .6 }) + devAx(74, 244, 74, 262, 'currentColor', .6);
          o += g8Box(20, 266, 108, 34, '⑤ 노광 후 가열', on3) + g8Box(146, 266, 108, 34, '⑥ 현상', on3) + g8Box(272, 266, 108, 34, '⑦ 검사', on3);
          o += devAx(128, 283, 144, 283, 'currentColor', .6) + devAx(254, 283, 270, 283, 'currentColor', .6);
          o += b5T(200, 100, '트랙', { a: 'middle', s: 10, b: 1, o: on1 ? 1 : .55 });
          return dgSvg(s.label, o + b5Cap({ pre: '코팅과 베이크로 노광받을 준비를 한다', scan: '스캐너가 정렬하고 패턴을 노광한다', post: '가열·현상으로 패턴을 드러내고 검사한다' }[id]), '0 84 400 248');
        },
      },
    });

    // ===== 배치 9: 금속 배선(구리 다마신·RC 지연·Low-k·전자 이동) 이론용 그림 (무료 이론 전용으로 새로 그린 것) =====
    const g9Cu = 'rgba(217,119,6,.55)', g9Ild = 'rgba(167,139,250,.26)', g9Cap = 'rgba(59,130,246,.5)', g9Dark = 'rgba(15,23,42,.62)', g9Gr = 'rgba(16,185,129,.7)';
    const g9Void = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" style="fill:${g9Dark};stroke:currentColor;stroke-width:1;stroke-opacity:.6"/>`;
    const g9Axes = (xl, yl) => pvdL('M80 262 L340 262', { sw: 1.4, so: .7 }) + pvdL('M80 262 L80 96', { sw: 1.4, so: .7 }) + b5T(340, 280, xl, { a: 'end', s: 10 }) + b5T(84, 90, yl, { s: 10 });
    Object.assign(DIAGRAMS, {
      'dam-dual': {
        title: '이중 다마신의 구조와 순서',
        states: [
          { id: 'via', label: '① 비아 홈', desc: '위쪽 절연막에 포토와 식각으로 아래층 배선까지 이어질 비아 홈을 먼저 판다. 이 그림은 비아를 먼저 파는 방식이고, 배선 홈을 먼저 파는 방식도 있다. 식각은 아래 배선을 덮은 캡핑막에서 멈춘다.' },
          { id: 'trench', label: '② 배선 홈', desc: '비아 위쪽을 넓혀 배선이 놓일 홈을 판다. 캡핑막이 열려 아래층 구리가 드러나면 비아와 배선 홈이 하나로 이어진 모양이 된다. 식각 뒤 세정으로 잔여물을 걷어 낸다.' },
          { id: 'fill', label: '③ 한 번에 채우기', desc: '배리어와 시드층을 입히고 구리를 도금하면 비아와 배선 홈이 한 번에 채워진다. 이어서 넘친 구리를 CMP로 깎아 평탄하게 만든다. 비아와 배선 사이에 경계 없이 같은 구리로 이어진다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b6R(40, 214, 320, 48, g9Ild, {}) + b6R(150, 214, 100, 40, g9Cu, { st: 'currentColor' });
          o += id === 'via' ? b6R(40, 208, 320, 6, g9Cap, {}) : b6R(40, 208, 145, 6, g9Cap, {}) + b6R(215, 208, 145, 6, g9Cap, {});
          if (id === 'via') {
            o += b7Path('M40 100 L185 100 L185 208 L215 208 L215 100 L360 100 L360 208 L40 208 Z', g9Ild) + b6R(40, 92, 145, 8, b7Mask, {}) + b6R(215, 92, 145, 8, b7Mask, {});
            o += b5T(200, 82, '비아 홈', { a: 'middle', s: 10.5, b: 1 });
          } else if (id === 'trench') {
            o += b7Path('M40 100 L120 100 L120 150 L185 150 L185 208 L215 208 L215 150 L280 150 L280 100 L360 100 L360 208 L40 208 Z', g9Ild) + b6R(40, 92, 80, 8, b7Mask, {}) + b6R(280, 92, 80, 8, b7Mask, {});
            o += b5T(200, 82, '배선 홈', { a: 'middle', s: 10.5, b: 1 }) + b5T(200, 190, '비아', { a: 'middle', s: 10.5, b: 1 });
          } else {
            o += b7Path('M40 100 L120 100 L120 150 L185 150 L185 208 L215 208 L215 150 L280 150 L280 100 L360 100 L360 208 L40 208 Z', g9Ild);
            o += b7Path('M120 100 L280 100 L280 150 L215 150 L215 208 L185 208 L185 150 L120 150 Z', g9Cu, false);
            o += pvdL('M120 100 L120 150 L185 150 L185 208 L215 208 L215 150 L280 150 L280 100', { sw: 2.6, so: .85 });
            o += b5T(200, 130, '배선', { a: 'middle', s: 10.5, b: 1 }) + b5T(200, 190, '비아', { a: 'middle', s: 10.5, b: 1 }) + b5T(200, 82, 'CMP로 평탄화한 표면', { a: 'middle', s: 10.5, b: 1 });
          }
          o += b5T(78, 170, '층간', { a: 'middle', s: 10.5 }) + b5T(78, 184, '절연막', { a: 'middle', s: 10.5 });
          o += b5T(200, 240, '아래층 배선', { a: 'middle', s: 10.5, b: 1 }) + b5T(322, 240, '캡핑막', { a: 'middle', s: 10 }) + pvdL('M316 230 L308 216', { so: .6 });
          return dgSvg(s.label, o + b5Cap({ via: '비아 홈은 캡핑막에서 멈춘다', trench: '위쪽을 넓혀 배선 홈과 이어 붙인다', fill: '비아와 배선을 같은 구리로 한 번에 채운다' }[id]), '0 70 400 262');
        },
      },
      'dam-fill': {
        title: '구리 도금으로 홈 채우기',
        states: [
          { id: 'void', label: '첨가제가 없을 때', desc: '도금이 홈 벽과 바닥에서 비슷한 속도로 자라면(같은 두께로 덮는 성장) 입구 쪽 막이 먼저 맞붙어 입구가 막힌다. 안쪽에 남은 빈 공간이 보이드이고, 홈이 깊고 좁을수록 잘 생긴다.' },
          { id: 'super', label: '첨가제가 있을 때', desc: '도금액의 억제제는 입구와 윗면의 성장을 늦추고, 가속제는 홈 바닥에 모여 성장을 촉진한다. 그래서 구리가 바닥에서부터 차오르듯 채워지는 슈퍼필링이 일어나 보이드가 생기지 않는다.' },
          { id: 'over', label: '채운 뒤', desc: '홈이 다 차면 윗면에 구리가 두껍게 남는다. 넘친 구리를 CMP로 갈아 홈 안에만 남긴다. 이 때문에 일부러 홈 높이보다 두껍게 도금한다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b7Path('M40 110 L170 110 L170 230 L230 230 L230 110 L360 110 L360 262 L40 262 Z', g9Ild);
          if (id === 'void') {
            o += b7Path('M40 98 L360 98 L360 110 L230 110 L230 230 L170 230 L170 110 L40 110 Z M200 128 L207 150 L208 195 L204 220 L196 220 L192 195 L193 150 Z', g9Cu, false);
            o += b7Poly([[200, 128], [207, 150], [208, 195], [204, 220], [196, 220], [192, 195], [193, 150]], g9Dark);
            o += b5T(250, 170, '보이드', { s: 10.5, b: 1, f: g8Red }) + pvdL('M248 166 L210 170', { c: g8Red, so: .8 });
            o += b5T(200, 84, '입구가 먼저 막힌다', { a: 'middle', s: 10.5, b: 1 });
          } else if (id === 'super') {
            o += b7Path('M171 172 Q200 164 229 172 L229 230 L171 230 Z', g9Cu, false);
            o += b6R(40, 106, 130, 4, g9Cu, {}) + b6R(230, 106, 130, 4, g9Cu, {});
            for (let y = 124; y <= 164; y += 14) o += b5Dot(174, y, 2.4, f7Atom) + b5Dot(226, y, 2.4, f7Atom);
            for (let x = 60; x <= 160; x += 18) o += b5Dot(x, 104, 2.4, f7Atom);
            for (let x = 244; x <= 344; x += 18) o += b5Dot(x, 104, 2.4, f7Atom);
            for (let x = 180; x <= 220; x += 13) o += b5Dot(x, 176, 2.6, f7Ion);
            o += devAx(200, 160, 200, 126, f7Ion, .9);
            o += b5T(300, 150, '억제제', { a: 'middle', s: 10.5, b: 1, f: f7Atom }) + b5T(300, 164, '입구·윗면 성장 억제', { a: 'middle', s: 10 });
            o += b5T(104, 212, '가속제', { a: 'middle', s: 10.5, b: 1, f: f7Ion }) + b5T(104, 226, '바닥 성장 촉진', { a: 'middle', s: 10 }) + pvdL('M140 206 L176 186', { c: f7Ion, so: .8 });
          } else {
            o += b7Path('M40 98 L360 98 L360 110 L230 110 L230 230 L170 230 L170 110 L40 110 Z', g9Cu, false) + b6R(170, 110, 60, 120, g9Cu, {});
            o += pvdL('M40 110 L360 110', { sw: 1.4, dash: '5 3', so: .85 }) + b5T(300, 92, '여기까지 CMP로 제거', { a: 'middle', s: 10.5, b: 1 });
            o += b5T(200, 170, '구리', { a: 'middle', s: 10.5, b: 1 });
          }
          o += pvdL('M170 110 L170 230 L230 230 L230 110', { sw: 2.2, so: .8 }) + b5T(104, 248, '절연막', { a: 'middle', s: 10.5 });
          return dgSvg(s.label, o + b5Cap({ void: '입구가 먼저 닫히면 안쪽에 빈 공간이 남는다', super: '첨가제가 구리를 바닥에서부터 차오르게 한다', over: '넘친 구리는 CMP로 깎아 낸다' }[id]), '0 70 400 262');
        },
      },
      'dam-cmp': {
        title: 'CMP가 만드는 디싱과 침식',
        states: [
          { id: 'ideal', label: '이상적인 표면', desc: '이상적으로는 넓은 배선과 촘촘한 배선, 그리고 절연막의 윗면이 모두 같은 높이로 평탄해야 한다.' },
          { id: 'dish', label: '디싱', desc: '넓은 배선에서는 연마포가 무른 구리를 더 많이 깎아 배선 가운데가 접시처럼 움푹 패인다. 배선이 넓을수록 깊어지고, 패인 만큼 배선 단면적이 줄어 저항이 커진다.' },
          { id: 'erode', label: '침식', desc: '가는 배선이 촘촘히 모인 구역에서는 구리와 절연막이 함께 더 깎여 구역 전체가 주변보다 낮아진다. 배선 밀도가 높은 곳일수록 심해서, 층 전체의 두께 편차로 이어진다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const topA = id === 'erode' ? 162 : 150;
          o += b7Path(id === 'erode' ? 'M40 150 L222 150 L228 162 L332 162 L338 150 L360 150 L360 262 L40 262 Z' : 'M40 150 L360 150 L360 262 L40 262 Z', g9Ild);
          o += id === 'dish' ? b7Path('M70 150 Q120 178 170 150 L170 220 L70 220 Z', g9Cu) : b6R(70, 150, 100, 70, g9Cu, { st: 'currentColor' });
          for (let k = 0; k < 5; k++) o += b6R(230 + 22 * k, topA, 10, 220 - topA, g9Cu, { st: 'currentColor' });
          o += b5T(120, 132, '넓은 배선', { a: 'middle', s: 10.5, b: 1 }) + b5T(280, 132, '촘촘한 배선', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'dish') {
            o += pvdL('M60 150 L180 150', { sw: 1.2, dash: '4 3', so: .8 }) + devAx(120, 152, 120, 170, g8Red, .9) + b5T(176, 166, '움푹 패임', { s: 10.5, b: 1, f: g8Red });
            o += b5T(120, 244, '가운데가 접시처럼 깎임', { a: 'middle', s: 10.5 });
          } else if (id === 'erode') {
            o += pvdL('M200 150 L360 150', { sw: 1.2, dash: '4 3', so: .8 }) + devAx(350, 151, 350, 161, g8Red, .9) + b5T(280, 244, '구역 전체가 낮아짐', { a: 'middle', s: 10.5 });
          }
          return dgSvg(s.label, o + b5Cap({ ideal: '모든 영역이 같은 높이로 평탄하다', dish: '넓은 배선 가운데가 접시처럼 패인다', erode: '촘촘한 구역이 통째로 낮아진다' }[id]), '0 70 400 262');
        },
      },
      'rc-wire': {
        title: '배선 사이의 정전용량',
        states: [
          { id: 'comp', label: '용량이 생기는 곳', desc: '서로 마주 보는 두 배선은 사이의 절연막을 끼운 커패시터가 된다. 같은 층의 옆 배선, 위층과 아래층 배선과의 용량이 모두 더해져 배선 한 가닥이 감당하는 전체 정전용량이 된다. 배선이 촘촘하고 높이가 클수록 옆 배선과의 용량 비중이 커진다.' },
          { id: 'pitch', label: '간격이 줄면', desc: '마주 보는 배선 옆면의 용량은 면적(높이와 길이)에 비례하고 간격에 반비례한다. 미세화로 간격이 좁아지면 옆면 사이의 용량이 빠르게 늘어난다. 같은 이유로 절연막의 유전율을 낮추는 것이 효과적이다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'comp') {
            o += b6R(40, 70, 320, 190, g9Ild, {});
            o += b6R(180, 78, 40, 32, g9Cu, { st: 'currentColor' }) + b6R(100, 142, 40, 40, g9Cu, { st: 'currentColor' }) + b6R(180, 142, 40, 40, g9Cu, { st: 'currentColor', }) + b6R(260, 142, 40, 40, g9Cu, { st: 'currentColor' }) + b6R(180, 214, 40, 32, g9Cu, { st: 'currentColor' });
            o += devAx(142, 162, 178, 162, g8Red, .95) + devAx(178, 162, 142, 162, g8Red, .95) + devAx(222, 162, 258, 162, g8Red, .95) + devAx(258, 162, 222, 162, g8Red, .95);
            o += devAx(200, 112, 200, 140, f7Atom, .95) + devAx(200, 140, 200, 112, f7Atom, .95) + devAx(200, 184, 200, 212, f7Atom, .95) + devAx(200, 212, 200, 184, f7Atom, .95);
            o += b5T(200, 166, '중심', { a: 'middle', s: 10, b: 1 }) + b5T(76, 100, '위층', { a: 'middle', s: 10.5 }) + b5T(76, 166, '같은 층', { a: 'middle', s: 10.5 }) + b5T(76, 234, '아래층', { a: 'middle', s: 10.5 });
            o += b6R(120, 270, 9, 9, g8Red, {}) + b5T(134, 279, '옆 배선과의 용량', { s: 10.5, b: 1 }) + b6R(250, 270, 9, 9, f7Atom, {}) + b5T(264, 279, '위·아래 층과의 용량', { s: 10.5, b: 1 });
          } else {
            o += b6R(40, 100, 320, 130, g9Ild, {});
            o += b6R(70, 120, 26, 90, g9Cu, { st: 'currentColor' }) + b6R(140, 120, 26, 90, g9Cu, { st: 'currentColor' });
            o += b6R(236, 120, 26, 90, g9Cu, { st: 'currentColor' }) + b6R(276, 120, 26, 90, g9Cu, { st: 'currentColor' });
            for (const y of [135, 150, 165, 180, 195]) o += pvdL(`M96 ${y} L140 ${y}`, { c: g8Red, sw: 1, so: .8, dash: '3 3' });
            for (const y of [135, 150, 165, 180, 195]) o += pvdL(`M262 ${y} L276 ${y}`, { c: g8Red, sw: 2.6, so: .95 });
            o += b5T(118, 250, '간격 넓음', { a: 'middle', s: 10.5, b: 1 }) + b5T(118, 264, '→ 용량 작음', { a: 'middle', s: 10.5 });
            o += b5T(269, 250, '간격 좁음', { a: 'middle', s: 10.5, b: 1 }) + b5T(269, 264, '→ 용량 큼', { a: 'middle', s: 10.5 });
            o += devAx(60, 122, 60, 208, 'currentColor', .6) + devAx(60, 208, 60, 122, 'currentColor', .6) + b5T(56, 168, '높이', { a: 'end', s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ comp: '옆·위·아래 배선이 모두 용량을 더한다', pitch: '마주 보는 간격이 좁을수록 용량이 커진다' }[id]), '0 70 400 262');
        },
      },
      'rc-length': {
        title: '배선 길이와 지연',
        states: [
          { id: 'curve', label: '길이의 제곱', desc: '배선의 저항과 정전용량이 모두 길이에 비례하므로 지연은 길이의 제곱에 비례해 커진다. 길이가 두 배가 되면 지연은 약 네 배가 된다.' },
          { id: 'rep', label: '리피터로 나누기', desc: '긴 배선 중간에 리피터(버퍼)를 넣어 구간으로 나누면 전체 지연이 길이에 거의 비례하는 정도로 줄어든다. 다만 리피터 자체의 지연과 면적, 전력이 들어서 짧은 배선에서는 오히려 손해이다.' },
        ],
        svg(s) {
          const id = s.id; let o = g9Axes('배선 길이 →', '신호 지연');
          const par = (x) => 262 - 160 * Math.pow((x - 80) / 260, 2);
          o += pvdL(b5P(par, 80, 340, 4), { c: g8Red, sw: 2.3, so: .95, dash: id === 'rep' ? '5 3' : undefined });
          if (id === 'curve') {
            o += b5T(100, 126, '길이가 2배면', { s: 10.5, b: 1 }) + b5T(100, 141, '지연은 약 4배', { s: 10.5, b: 1 });
          } else {
            const lin = (x) => 262 - 70 * (x - 80) / 260;
            o += pvdL(b5P(lin, 80, 340, 4), { c: f7Atom, sw: 2.3, so: .95 });
            for (const x of [167, 253]) o += b5Dot(x, lin(x), 4.2, f7Atom);
            o += pvdL('M194 262 L194 210', { sw: 1.2, dash: '3 3', so: .7 }) + b5T(194, 204, '이보다 길면 이득', { a: 'middle', s: 10, b: 1 });
            o += b5T(300, 238, '리피터 사용', { a: 'middle', s: 10.5, b: 1, f: f7Atom }) + b5T(126, 150, '리피터 없음', { s: 10.5, b: 1, f: g8Red });
          }
          return dgSvg(s.label, o + b5Cap({ curve: '길이가 길어질수록 지연이 급격히 커진다', rep: '구간을 나누면 길이에 비례해 늘어난다' }[id]), '0 70 400 262');
        },
      },
      'rc-size': {
        title: '배선이 가늘어질 때 저항이 커지는 이유',
        states: [
          { id: 'barrier', label: '배리어가 차지하는 몫', desc: '배리어의 두께는 확산을 막는 데 필요한 만큼은 있어야 해서 선폭만큼 줄이기 어렵다. 선폭이 좁아지면 같은 두께의 배리어가 단면에서 차지하는 비율이 커지고, 그만큼 구리가 지나는 단면이 줄어든다.' },
          { id: 'scatter', label: '전자의 산란', desc: '구리 속 전자의 평균 자유 경로는 실온에서 약 40 nm이다. 선폭이 이 길이에 가까워지면 전자가 배선 표면과 결정립 경계에 자주 부딪혀 비저항이 벌크 구리보다 커진다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'barrier') {
            o += b6R(40, 110, 320, 120, g9Ild, {});
            o += b6R(60, 140, 100, 70, 'rgba(30,41,59,.8)', {}) + b6R(66, 140, 88, 64, g9Cu, {});
            o += b6R(250, 140, 30, 70, 'rgba(30,41,59,.8)', {}) + b6R(256, 140, 18, 64, g9Cu, {});
            o += b5T(110, 130, '넓은 배선', { a: 'middle', s: 10.5, b: 1 }) + b5T(265, 130, '좁은 배선', { a: 'middle', s: 10.5, b: 1 });
            o += b5T(110, 228, '구리가 단면 대부분', { a: 'middle', s: 10 }) + b5T(265, 228, '구리 단면이 크게 줄어듦', { a: 'middle', s: 10 });
            o += pvdL('M205 160 L168 162', { so: .6 }) + pvdL('M205 160 L248 162', { so: .6 }) + b5T(205, 158, '배리어', { a: 'middle', s: 10.5, b: 1 }) + b5T(205, 172, '두께는 비슷', { a: 'middle', s: 10 });
          } else {
            o += b6R(40, 90, 320, 180, g9Ild, {});
            o += b6R(50, 110, 300, 60, g9Cu, { st: 'currentColor' }) + b6R(50, 206, 300, 22, g9Cu, { st: 'currentColor' });
            for (const x of [150, 250]) o += pvdL(`M${x} 110 L${x + 6} 170`, { dash: '3 3', so: .5 });
            for (const x of [90, 120, 150, 180, 210, 240, 270, 300]) o += pvdL(`M${x} 206 L${x + 4} 228`, { dash: '3 3', so: .5 });
            o += pvdL('M62 140 L150 132 L240 148 L338 138', { c: f7Atom, sw: 2, so: .95 }) + devAx(300, 139, 340, 138, f7Atom, .95);
            o += pvdL('M62 217 L84 208 L108 226 L132 209 L156 226 L180 209 L204 226 L228 209 L252 226 L276 209 L300 226 L324 211', { c: f7Atom, sw: 2, so: .95 }) + devAx(310, 220, 340, 214, f7Atom, .95);
            o += b5T(200, 190, '넓은 배선: 거의 직진', { a: 'middle', s: 10.5, b: 1 }) + b5T(200, 250, '좁은 배선: 표면과 경계에 자주 부딪힘', { a: 'middle', s: 10.5, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ barrier: '배리어가 선폭에 비해 두꺼워진다', scatter: '선폭이 좁으면 전자가 자주 산란된다' }[id]), '0 70 400 262');
        },
      },
      'lowk-damage': {
        title: 'Low-k 막의 식각 손상',
        states: [
          { id: 'intact', label: '손상 전', desc: '다공성 SiOCH 막의 기공 벽은 메틸기(-CH₃)가 덮고 있어 물을 밀어낸다. 이 상태에서 기공 속의 공기 덕분에 유전율이 낮다.' },
          { id: 'damage', label: '플라즈마 손상', desc: '식각이나 애싱 플라즈마의 라디칼과 이온, 자외선이 노출된 벽면에서 메틸기를 떼어 낸다(탄소 고갈). 탄소가 빠진 자리는 공기 중 수분을 흡수하는 곳이 되어, 손상층의 유전율이 크게 올라간다.' },
          { id: 'seal', label: '밀봉과 복구', desc: '손상 뒤에는 탄소를 다시 채우는 복구 처리를 하거나, 노출된 기공을 얇은 막으로 밀봉해 수분과 도금 공정의 물질이 스며들지 않게 막는다. 밀봉막이 두꺼우면 막 전체의 유전율이 다시 올라가므로 얇게 한다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b7Path('M40 130 L170 130 L170 230 L230 230 L230 130 L360 130 L360 262 L40 262 Z', g9Ild);
          for (let x = 52; x <= 350; x += 22) for (let y = 146; y <= 254; y += 20) {
            if (x > 156 && x < 244 && y < 244) continue;
            if (x <= 118 && y <= 186) continue;
            const wet = id === 'damage' && ((x >= 140 && x <= 252 && y >= 130 && y <= 250));
            o += `<circle cx="${x}" cy="${y}" r="4.5" style="fill:${wet ? 'rgba(59,130,246,.4)' : 'none'};stroke:currentColor;stroke-width:1;stroke-opacity:.35"/>`;
          }
          if (id !== 'intact') o += pvdL('M163 130 L163 237 L237 237 L237 130', { c: g8Red, sw: 14, so: id === 'seal' ? .12 : .3 });
          if (id === 'seal') o += pvdL('M170 130 L170 230 L230 230 L230 130', { c: f7Atom, sw: 4, so: .95 });
          if (id === 'intact') o += b5T(98, 150, '기공이 있는', { a: 'middle', s: 10.5, b: 1 }) + b5T(98, 164, 'low-k 막', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'damage') {
            o += b5T(98, 150, '손상층', { a: 'middle', s: 10.5, b: 1, f: g8Red }) + b5T(98, 164, '탄소가 빠지고', { a: 'middle', s: 10 }) + b5T(98, 178, '수분이 스며듦', { a: 'middle', s: 10 }) + pvdL('M136 154 L156 160', { c: g8Red, so: .8 });
            o += b5T(200, 190, 'H₂O', { a: 'middle', s: 10.5, b: 1, f: f7Atom }) + devAx(200, 120, 200, 140, f7Atom, .9);
          }
          if (id === 'seal') o += b5T(98, 150, '밀봉막', { a: 'middle', s: 10.5, b: 1, f: f7Atom }) + b5T(98, 164, '얇게 입혀', { a: 'middle', s: 10 }) + b5T(98, 178, '수분을 막음', { a: 'middle', s: 10 }) + pvdL('M136 154 L166 164', { c: f7Atom, so: .8 });
          o += b5T(200, 118, '식각으로 판 홈', { a: 'middle', s: 10.5, b: 1 });
          return dgSvg(s.label, o + b5Cap({ intact: '기공 벽을 메틸기가 덮고 있다', damage: '벽면의 탄소가 빠지고 수분이 들어온다', seal: '밀봉과 복구로 손상층을 줄인다' }[id]), '0 70 400 262');
        },
      },
      'lowk-tradeoff': {
        title: '기공과 기계적 강도의 맞바꿈',
        states: [
          { id: 'k', label: '유전율', desc: '기공률이 늘수록 막 속의 공기 비율이 커져 유전율 k가 내려간다. 공기의 k는 1이다.' },
          { id: 'e', label: '기계적 강도', desc: '기공이 늘수록 막의 뼈대가 가늘어져 탄성률과 파괴 강도가 함께 크게 떨어진다. 유전율을 낮추는 일과 강도를 지키는 일이 서로 부딪힌다.' },
          { id: 'limit', label: '쓸 수 있는 한계', desc: '막은 식각, CMP, 배리어 증착, 패키징의 응력을 견딜 만큼의 강도가 필요하다. 그 한계가 쓸 수 있는 기공률의 상한을 정하므로, 같은 기공률에서 강도를 더 높인 재료가 중요하다.' },
        ],
        svg(s) {
          const id = s.id; let o = g9Axes('기공률 →', '상대적인 크기(모양만 정성적으로)');
          const kf = (x) => 112 + 90 * (x - 80) / 260, ef = (x) => 262 - 150 * Math.pow(1 - (x - 80) / 260, 2);
          o += pvdL(b5P(kf, 80, 340, 4), { c: f7Atom, sw: 2.3, so: id === 'k' || id === 'limit' ? .95 : .4 });
          o += b5T(330, kf(330) - 8, '유전율 k', { a: 'end', s: 10.5, b: 1, f: f7Atom });
          if (id !== 'k') {
            o += pvdL(b5P(ef, 80, 340, 4), { c: g8Red, sw: 2.3, so: .95 }) + b5T(230, 242, '기계적 강도', { s: 10.5, b: 1, f: g8Red });
          }
          if (id === 'limit') {
            o += b6R(173, 96, 167, 166, 'rgba(239,68,68,.12)', {}) + b6R(80, 96, 93, 166, 'rgba(34,197,94,.12)', {});
            o += pvdL('M80 200 L340 200', { c: g8Red, sw: 1.2, so: .8, dash: '4 3' }) + pvdL('M173 96 L173 262', { sw: 1.2, so: .7, dash: '4 3' });
            o += b5T(126, 116, '사용 가능', { a: 'middle', s: 10.5, b: 1, f: g8Gr }) + b5T(256, 116, '파손 위험', { a: 'middle', s: 10.5, b: 1, f: g8Red }) + b5T(88, 214, '견딜 최소 강도', { s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ k: '기공이 늘수록 유전율이 내려간다', e: '그러나 기계적 강도도 함께 떨어진다', limit: '강도의 한계가 기공률의 상한을 정한다' }[id]), '0 70 400 262');
        },
      },
      'em-path': {
        title: '구리 배선에서 원자가 움직이는 길',
        states: [
          { id: 'paths', label: '원자의 이동 경로', desc: '구리 원자는 격자 안(벌크)보다 계면과 결정립 경계를 따라 훨씬 쉽게 움직인다. 다마신 배선에서는 구리와 캡핑막이 만나는 윗면 계면이 가장 빠른 길로 알려져 있고, 결정립 경계와 배리어 계면이 그다음이다.' },
          { id: 'cap', label: '금속 캡', desc: '구리 윗면에 코발트 같은 금속 캡을 입히면 구리와 캡 사이의 결합이 강해져 계면 이동이 느려지고 수명이 늘어난다. 다만 저항과 공정이 늘어난다.' },
          { id: 'via', label: '보이드가 생기는 곳', desc: '전자가 배선으로 들어오는 쪽(음극 끝)에서는 원자가 빠져나가 보이드가 생기고, 반대쪽 끝에는 원자가 쌓여 돌기(힐록)가 솟는다. 비아 바닥은 전류가 모여들고 원자 이동이 막히지 않아 보이드가 자주 생긴다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b6R(40, 96, 320, 166, g9Ild, {}) + b6R(90, 150, 220, 65, g9Cu, { st: 'currentColor' });
          o += pvdL('M90 150 L90 215 L310 215 L310 150', { sw: 3, so: .85 });
          for (const [a, b] of [[150, 156], [272, 278]]) o += pvdL(`M${a} 152 L${b} 214`, { dash: '3 3', so: .5 });
          if (id === 'paths') {
            o += b6R(90, 142, 220, 8, g9Cap, {});
            o += devAx(110, 146, 290, 146, g8Red, .95) + b5T(200, 128, '캡 계면: 가장 빠른 길', { a: 'middle', s: 10.5, b: 1, f: g8Red });
            o += devAx(153, 156, 156, 208, '#f59e0b', .95) + b5T(120, 236, '결정립 경계', { a: 'middle', s: 10.5, b: 1 }) + pvdL('M130 226 L150 212', { so: .6 });
            o += devAx(170, 210, 292, 210, f7Atom, .9) + b5T(262, 236, '배리어 계면', { a: 'middle', s: 10.5, b: 1, f: f7Atom });
            o += b5T(214, 184, '벌크: 가장 느림', { a: 'middle', s: 10.5, b: 1 });
          } else if (id === 'cap') {
            o += b6R(90, 138, 220, 12, g9Gr, {});
            o += devAx(110, 146, 290, 146, g8Red, .3) + b5T(200, 122, '금속 캡: 계면 이동이 느려짐', { a: 'middle', s: 10.5, b: 1, f: g8Gr });
            o += b5T(200, 184, '구리 배선', { a: 'middle', s: 10.5, b: 1 }) + b5T(300, 248, '(저항·공정은 늘어남)', { a: 'end', s: 10 });
          } else {
            o += b6R(90, 142, 15, 8, g9Cap, {}) + b6R(145, 142, 165, 8, g9Cap, {});
            o += b6R(105, 96, 40, 54, g9Cu, { st: 'currentColor' }) + b6R(80, 80, 100, 16, g9Cu, { st: 'currentColor' });
            o += devAx(125, 104, 125, 140, '#0ea5e9', .95) + devAx(140, 190, 290, 190, '#0ea5e9', .95);
            o += b5T(215, 206, '전자 흐름', { a: 'middle', s: 10.5, b: 1, f: '#0ea5e9' });
            o += g9Void(124, 154, 14, 7) + b5T(100, 244, '보이드(전자가 들어오는 쪽)', { s: 10.5, b: 1, f: g8Red }) + pvdL('M126 236 L124 162', { c: g8Red, so: .8 });
            o += b7Poly([[296, 150], [306, 128], [318, 150]], g9Cu) + b5T(300, 118, '쌓여서 솟은 돌기', { a: 'middle', s: 10.5, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ paths: '구리 윗면 계면이 가장 쉬운 이동 길이다', cap: '금속 캡이 계면에서의 이동을 막는다', via: '전자가 들어오는 쪽에 빈틈이 생긴다' }[id]), '0 70 400 262');
        },
      },
      'em-black': {
        title: '전류와 온도가 전자 이동 수명에 미치는 영향',
        states: [
          { id: 'j', label: '전류 밀도', desc: '전류 밀도가 커질수록 전자 바람이 세져 수명이 줄어든다. 경험적으로 수명은 전류 밀도의 거듭제곱에 반비례하고, 그 지수 n은 대체로 1에서 2 사이로 보고된다.' },
          { id: 'T', label: '온도', desc: '온도가 오르면 원자가 확산하기 쉬워져 수명이 지수적으로 줄어든다. 그래프의 기울기가 원자 이동의 활성화 에너지를 말해 주며, 이 값으로 어느 경로의 확산이 지배적인지 짐작한다.' },
          { id: 'extrap', label: '가속 시험과 외삽', desc: '실제 사용 조건에서는 수명이 너무 길어 직접 잴 수 없다. 높은 전류와 온도로 가속해 수명을 재고, 이 관계를 사용 조건까지 연장해 수명을 예측한다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'j') {
            o += g9Axes('전류 밀도(로그) →', '수명(로그)') + pvdL('M110 120 L320 232', { c: f7Atom, sw: 2.4, so: .95 });
            o += b5T(180, 140, '전류 밀도가 커지면', { s: 10.5, b: 1 }) + b5T(180, 155, '수명이 급격히 줄어든다', { s: 10.5, b: 1 });
          } else if (id === 'T') {
            o += g9Axes('1 / 온도 →', '수명(로그)') + pvdL('M110 232 L320 120', { c: g8Red, sw: 2.4, so: .95 });
            o += b5T(100, 128, '온도가 낮을수록', { s: 10.5, b: 1 }) + b5T(100, 143, '수명이 지수적으로 길다', { s: 10.5, b: 1 });
          } else {
            o += g9Axes('스트레스(전류 밀도·온도) →', '수명(로그)');
            o += b6R(250, 96, 80, 166, 'rgba(245,158,11,.16)', {});
            o += pvdL('M270 214 L320 242', { c: f7Atom, sw: 2.4, so: .95 }) + pvdL('M110 114 L270 214', { c: f7Atom, sw: 2.2, so: .9, dash: '5 3' });
            o += b5Dot(280, 220, 4.5, f7Atom) + b5Dot(305, 234, 4.5, f7Atom);
            o += `<circle cx="110" cy="114" r="5" style="fill:none;stroke:${f7Atom};stroke-width:2"/>`;
            o += b5T(122, 106, '사용 조건(외삽)', { s: 10.5, b: 1 }) + b5T(290, 118, '가속 시험', { a: 'middle', s: 10.5, b: 1, f: f7Ion }) + b5T(290, 132, '(실측 구간)', { a: 'middle', s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ j: '전류 밀도가 높을수록 수명이 짧다', T: '온도가 높을수록 수명이 짧다', extrap: '가속 시험 결과를 사용 조건으로 연장한다' }[id]), '0 70 400 262');
        },
      },
      'em-blech': {
        title: '짧은 배선은 전자 이동을 견딘다 (블레치 효과)',
        states: [
          { id: 'wind', label: '원자가 밀려난다', desc: '전자 바람에 밀려 원자가 전자가 가는 쪽으로 움직인다. 양 끝이 비아로 막혀 있으면 원자가 빠져나간 음극 쪽에는 인장 응력이, 원자가 쌓이는 양극 쪽에는 압축 응력이 생긴다.' },
          { id: 'short', label: '짧을 때', desc: '쌓인 응력의 차이는 원자를 되돌려 보내는 힘이 된다. 배선이 짧고 전류가 작으면 이 되밀림이 전자 바람과 균형을 이루어 응력이 보이드를 만드는 한계에 닿기 전에 원자 이동이 멈춘다.' },
          { id: 'long', label: '길 때', desc: '배선이 길거나 전류가 크면(전류 밀도와 길이의 곱이 한계를 넘으면) 응력이 한계를 넘고, 음극 끝에서 보이드가 생겨 자란다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b6R(80, 214, 240, 22, g9Cu, { st: 'currentColor' }) + b6R(80, 196, 12, 40, g9Dark, {}) + b6R(308, 196, 12, 40, g9Dark, {});
          if (id === 'wind') {
            o += devAx(110, 204, 290, 204, '#0ea5e9', .95) + b5T(200, 190, '전자 흐름', { a: 'middle', s: 10.5, b: 1, f: '#0ea5e9' });
            for (const x of [120, 150, 180, 210, 240, 270]) o += b5Dot(x, 225, 3.2, f7Ion, .85);
            o += g9Void(98, 225, 5, 8) + b7Poly([[296, 214], [304, 200], [308, 214]], g9Cu);
            o += b5T(86, 258, '음극 쪽:', { s: 10.5, b: 1 }) + b5T(86, 272, '원자 모자람(인장)', { s: 10.5 }) + b5T(314, 258, '양극 쪽:', { a: 'end', s: 10.5, b: 1 }) + b5T(314, 272, '원자 쌓임(압축)', { a: 'end', s: 10.5 });
            o += b5T(200, 150, '양 끝이 비아로 막혀 원자가 빠져나가지 못한다', { a: 'middle', s: 10.5 });
          } else {
            o += pvdL('M80 150 L320 150', { sw: 1.2, dash: '3 3', so: .5 }) + pvdL('M80 118 L320 118', { c: g8Red, sw: 1.4, so: .85, dash: '5 3' });
            o += b5T(66, 112, '인장', { a: 'end', s: 10 }) + b5T(66, 190, '압축', { a: 'end', s: 10 }) + b5T(66, 154, '0', { a: 'end', s: 10 });
            o += b5T(318, 110, '보이드가 생기는 한계 응력', { a: 'end', s: 10, b: 1, f: g8Red });
            if (id === 'short') {
              o += pvdL('M92 132 L308 168', { c: f7Atom, sw: 2.4, so: .95 }) + b5T(200, 262, '되밀림이 전자 바람과 균형 → 이동이 멈춘다', { a: 'middle', s: 10.5, b: 1, f: g8Gr });
            } else {
              o += pvdL('M92 88 L308 214', { c: f7Atom, sw: 2.4, so: .95 }) + b5Dot(146, 118, 4.5, g8Red) + g9Void(100, 225, 6, 9);
              o += b5T(200, 262, '한계를 넘으면 음극 끝에서 보이드가 자란다', { a: 'middle', s: 10.5, b: 1, f: g8Red });
            }
            o += b5T(200, 86, '배선 안의 응력', { a: 'middle', s: 10.5, b: 1 });
          }
          return dgSvg(s.label, o + b5Cap({ wind: '양 끝이 막혀 있으면 응력이 쌓인다', short: '짧은 배선은 되밀림으로 버틴다', long: '긴 배선은 응력이 한계를 넘는다' }[id]), '0 70 400 262');
        },
      },
    });
    // ===== 배치 10: DRAM·NAND·3D NAND·High-k/Metal Gate·HBM 이론용 그림 (무료 이론 전용으로 새로 그린 것) =====
    const g10Si = 'rgba(148,163,184,.4)', g10N = 'rgba(59,130,246,.42)', g10Cu = 'rgba(245,158,11,.55)', g10Pl = 'rgba(59,130,246,.5)', g10Ox = 'rgba(167,139,250,.28)', g10Nit = 'rgba(239,68,68,.4)', g10Gr = 'rgba(16,185,129,.5)', g10Red = '#ef4444', g10El = '#60a5fa', g10Dark = 'rgba(15,23,42,.62)';
    const g10Sm = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
    const g10Gauss = (c, s, h) => (x) => h * Math.exp(-((x - c) * (x - c)) / (2 * s * s));
    const g10Axes = (xl, yl, xy = 280) => pvdL('M80 262 L340 262', { sw: 1.4, so: .7 }) + pvdL('M80 262 L80 96', { sw: 1.4, so: .7 }) + (xl ? b5T(340, xy, xl, { a: 'end', s: 10 }) : '') + b5T(84, 90, yl, { s: 10 });
    Object.assign(DIAGRAMS, {
      'dram-sense': {
        title: 'DRAM 읽기 동안의 비트라인 전압',
        states: [
          { id: 'pre', label: '① 프리차지', desc: '읽기 전에 비트라인을 전원 전압의 절반(½VDD)으로 맞춘다. 센스 앰프는 이 값을 기준으로 삼아 "더 높은가, 더 낮은가"만 가려내면 된다.' },
          { id: 'share', label: '② 전하 공유', desc: '워드라인이 올라가 트랜지스터가 켜지면 셀과 비트라인이 전하를 나눠 갖는다. 1을 저장한 셀은 비트라인 전압을 조금 올리고, 0을 저장한 셀은 조금 내린다. 비트라인 용량이 셀보다 훨씬 커서 변화량(ΔV)이 작다.' },
          { id: 'amp', label: '③ 증폭', desc: '센스 앰프가 켜지면 작은 차이가 서로 반대 방향으로 벌어진다. 높은 쪽은 전원 전압까지, 낮은 쪽은 0 V까지 올라가고 내려간다.' },
          { id: 'restore', label: '④ 복원', desc: '트랜지스터가 켜져 있는 동안 증폭된 전압이 셀로 되돌아가 셀 전압도 원래 값으로 채워진다. 읽기 전의 값이 복원된 뒤에 워드라인을 닫는다.' },
        ],
        svg(s) {
          const id = s.id, tmax = { pre: 140, share: 188, amp: 266, restore: 330 }[id];
          const sm = (x) => g10Sm((x - 140) / 48), sg = (x) => g10Sm((x - 188) / 78);
          const bl1 = (x) => x < 140 ? 180 : x < 188 ? 180 - 14 * sm(x) : 166 - 56 * sg(x);
          const bl0 = (x) => x < 140 ? 180 : x < 188 ? 180 + 14 * sm(x) : 194 + 56 * sg(x);
          const c1 = (x) => x < 140 ? 110 : x < 188 ? 110 + 56 * sm(x) : bl1(x);
          const c0 = (x) => x < 140 ? 250 : x < 188 ? 250 - 56 * sm(x) : bl0(x);
          const seg = (f, c, dash) => pvdL(b5P(f, 90, tmax, 2), { c, sw: dash ? 1.8 : 2.6, so: dash ? .75 : .95, dash });
          let o = g10Axes('시간 →', '전압');
          const band = { pre: [90, 140], share: [140, 188], amp: [188, 266], restore: [266, 330] }[id];
          o += b6R(band[0], 96, band[1] - band[0], 166, 'rgba(245,158,11,.13)', {});
          for (const [v, y] of [['VDD', 110], ['½VDD', 180], ['0', 250]]) o += pvdL(`M80 ${y} L340 ${y}`, { sw: 1, so: .3, dash: '4 4' }) + b5T(74, y + 4, v, { a: 'end', s: 10 });
          o += seg(c1, f7Ion, '2 3') + seg(c0, f7Atom, '2 3') + seg(bl1, f7Ion) + seg(bl0, f7Atom);
          o += pvdL('M268 128 L284 128', { c: f7Ion, sw: 2.6 }) + b5T(288, 132, '1 저장', { s: 10 }) + pvdL('M268 144 L284 144', { c: f7Atom, sw: 2.6 }) + b5T(288, 148, '0 저장', { s: 10 }) + pvdL('M268 160 L284 160', { sw: 1.6, dash: '2 3' }) + b5T(288, 164, '셀 전압', { s: 10 });
          if (id === 'pre') o += b5T(118, 164, '½VDD로 맞춤', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'share') o += pvdL('M192 166 L192 194', { sw: 1.4, so: .8 }) + b5T(198, 184, 'ΔV (작다)', { s: 10.5, b: 1 }) + b5T(92, 206, '셀 전압도', { s: 10 }) + b5T(92, 219, '함께 변한다', { s: 10 });
          if (id === 'amp') o += b5T(336, 194, '센스 앰프가 차이를 키운다', { a: 'end', s: 10.5, b: 1 });
          if (id === 'restore') o += pvdL('M322 100 L322 262', { sw: 1.3, so: .6, dash: '4 3' }) + b5T(318, 232, '워드라인 닫힘', { a: 'end', s: 10.5, b: 1 }) + b5T(314, 194, '셀도 원래 값으로 채워진다', { a: 'end', s: 10.5, b: 1 });
          return dgSvg(s.label, o + b5Cap({ pre: '비트라인을 ½VDD로 맞춰 둔다', share: '전하를 나누면 전압이 조금만 움직인다', amp: '센스 앰프가 작은 차이를 끝까지 키운다', restore: '증폭된 전압이 셀을 다시 채운다' }[id]), '0 70 400 262');
        },
      },
      'dram-cap': {
        title: 'DRAM 커패시터의 구조',
        states: [
          { id: 'trench', label: '트렌치', desc: '실리콘 기판에 깊은 구멍을 파고 그 벽면을 커패시터 전극으로 쓴다. 표면은 평평하게 두고 용량을 아래쪽으로 확보하는 방식으로, IBM·인피니언·큐몬다 등이 썼다.' },
          { id: 'stack', label: '스택', desc: '트랜지스터와 비트라인을 만든 뒤 그 위에 높은 원통을 세워 전극으로 쓴다. 전극 면적을 위쪽으로 키우는 방식이고 지금의 DRAM 대부분이 이 방식이다.' },
          { id: 'tall', label: '높아질 때의 문제', desc: '용량을 지키려고 원통을 높이고 가늘게 만들면 종횡비가 커져 원통이 휘고 이웃과 달라붙기 쉽다. 구멍을 파고 막을 입히는 공정도 어려워진다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const top = id === 'trench' ? 168 : 214;
          o += b6R(30, top + 16, 340, 270 - top - 16 + 14, g10Si, {}) + b6R(80, top + 16, 44, 14, g10N, {}) + b6R(176, top + 16, 44, 14, g10N, {});
          o += b6R(128, top + 2, 44, 14, b7Poli, {}) + b5T(150, top + 13, '워드라인', { a: 'middle', s: 9 });
          o += b6R(100, top - 64, 4, 80, g10Cu, {}) + b6R(80, top - 70, 44, 8, g10Cu, {}) + b5T(102, top - 76, '비트라인', { a: 'middle', s: 10 });
          if (id === 'trench') {
            o += b6R(194, top + 16, 16, 248 - top, g10Cu, { st: 'currentColor' });
            o += b5T(250, 218, '기판 속에 판 구멍', { s: 10.5, b: 1 }) + b5T(250, 232, '(안쪽 벽이 전극)', { s: 10 }) + pvdL('M246 214 L214 214', { so: .5, sw: 1 });
          } else {
            const B = top + 16, cyl = (x, t, w, sh) => b7Poly([[x + sh, t], [x + w + sh, t], [x + w, B], [x, B]], g10Pl) + b7Poly([[x + 4 + sh, t + 4], [x + w - 4 + sh, t + 4], [x + w - 4, B], [x + 4, B]], g10Cu);
            if (id === 'stack') o += cyl(198, top - 100, 34, 0) + b5T(250, top - 80, '원통형 전극', { s: 10.5, b: 1 }) + b5T(250, top - 66, '(위로 높이 세움)', { s: 10 }) + pvdL(`M246 ${top - 76} L234 ${top - 70}`, { so: .5, sw: 1 });
            else {
              o += cyl(204, top - 104, 22, 0) + cyl(244, top - 104, 22, -22);
              o += b5T(200, top - 116, '종횡비가 커지면 휘고 달라붙는다', { a: 'middle', s: 10.5, b: 1, f: g10Red });
            }
          }
          o += b5T(36, 298, '실리콘 기판', { s: 10 });
          return dgSvg(s.label, o + b5Cap({ trench: '용량을 기판 아래쪽으로 확보한다', stack: '용량을 위쪽으로 높이 세워 확보한다', tall: '높고 가늘수록 쓰러지기 쉽다' }[id]), '0 70 400 262');
        },
      },
      'dram-leak': {
        title: 'DRAM 셀의 누설과 온도',
        states: [
          { id: 'path', label: '전하가 새는 길', desc: '꺼진 트랜지스터에서도 접합을 통해 기판으로, 채널을 통해 비트라인 쪽으로 전하가 샌다. 게이트와 접합이 겹친 곳에서는 전기장이 세서 GIDL이 생기고, 커패시터 유전체를 통과하는 누설도 있다.' },
          { id: 'temp', label: '온도와 갱신 주기', desc: '온도가 오르면 누설이 늘어 데이터가 버티는 시간이 짧아지므로 갱신 주기도 줄어든다. DDR4 데이터시트는 85 ℃ 이하 64 ms, 85~95 ℃ 32 ms, 95~105 ℃ 16 ms로 규정한다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'path') {
            o += b6R(40, 210, 320, 70, g10Si, {}) + b6R(80, 210, 46, 16, g10N, {}) + b6R(194, 210, 46, 16, g10N, {}) + b6R(130, 196, 60, 14, b7Poli, {}) + b5T(160, 207, '워드라인', { a: 'middle', s: 9 });
            o += b6R(101, 148, 4, 62, g10Cu, {}) + b6R(70, 140, 66, 8, g10Cu, {}) + b5T(103, 132, '비트라인', { a: 'middle', s: 10 });
            o += b6R(207, 140, 14, 70, g10Cu, {}) + b6R(250, 140, 12, 70, g10Pl, {}) + b5T(214, 132, '저장 전극', { a: 'middle', s: 10 }) + b5T(256, 132, '플레이트', { a: 'middle', s: 10 });
            o += devAx(224, 175, 247, 175, g10Red, .9) + b5T(268, 170, '유전체', { s: 10.5, b: 1, f: g10Red }) + b5T(268, 183, '누설', { s: 10.5, b: 1, f: g10Red });
            o += devAx(217, 228, 217, 262, g10Red, .9) + b5T(226, 258, '접합 누설', { s: 10.5, b: 1, f: g10Red });
            o += devAx(188, 238, 130, 238, g10Red, .9) + b5T(160, 254, '서브스레숄드 누설', { a: 'middle', s: 10.5, b: 1, f: g10Red });
            o += `<circle cx="194" cy="210" r="4.5" style="fill:none;stroke:${g10Red};stroke-width:2"/>` + pvdL('M180 186 L192 205', { so: .6, sw: 1 }) + b5T(176, 180, 'GIDL', { a: 'middle', s: 10.5, b: 1, f: g10Red });
            o += b5T(300, 246, '실리콘 기판', { s: 10 });
          } else {
            o += g10Axes('', '전체 행을 한 번 갱신하는 주기');
            const bars = [['85 ℃ 이하', 64, 140], ['85~95 ℃', 32, 70], ['95~105 ℃', 16, 35]];
            bars.forEach((b, i) => { const x = 104 + i * 80; o += b6R(x, 262 - b[2], 52, b[2], i === 0 ? g10Gr : i === 1 ? g10Cu : 'rgba(239,68,68,.5)', { st: 'currentColor' }) + b5T(x + 26, 262 - b[2] - 6, b[1] + ' ms', { a: 'middle', s: 11, b: 1 }) + b5T(x + 26, 277, b[0], { a: 'middle', s: 10 }); });
            o += b5T(248, 122, '온도가 오를수록', { a: 'middle', s: 10.5, b: 1 }) + b5T(248, 136, '더 자주 갱신한다', { a: 'middle', s: 10.5, b: 1 }) + devAx(206, 150, 290, 150, g10Red, .8);
          }
          return dgSvg(s.label, o + b5Cap({ path: '꺼진 상태에서도 전하는 여러 길로 샌다', temp: '고온에서는 갱신 주기가 짧아진다' }[id]), '0 70 400 262');
        },
      },
      'nand-org': {
        title: 'NAND의 페이지와 블록',
        states: [
          { id: 'write', label: '① 페이지 쓰기', desc: '읽기와 쓰기는 같은 워드라인에 붙은 셀 묶음인 페이지 단위로 한다. 한 번 쓴 페이지는 지우기 전에는 다시 쓸 수 없다.' },
          { id: 'erase', label: '② 블록 지우기', desc: '지우기는 여러 페이지로 이루어진 블록 전체를 한꺼번에 한다. 블록 안의 모든 셀이 같은 기판 영역을 공유하기 때문이다.' },
          { id: 'rewrite', label: '③ 고쳐 쓰기', desc: '데이터를 고칠 때는 옛 페이지를 그 자리에서 덮어쓰지 못한다. 새 페이지에 쓰고 옛 페이지에는 무효 표시만 해 둔다.' },
          { id: 'gc', label: '④ 가비지 컬렉션', desc: '무효 페이지가 쌓이면 유효한 페이지만 새 블록으로 옮기고 낡은 블록을 지워 빈 블록으로 되돌린다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const FREE = 'rgba(148,163,184,.12)', VAL = g10Gr, INV = 'rgba(148,163,184,.4)', NEW = 'rgba(245,158,11,.6)';
          const A = { write: ['V', 'V', 'N', 'F', 'F', 'F', 'F', 'F'], erase: ['E', 'E', 'E', 'E', 'E', 'E', 'E', 'E'], rewrite: ['V', 'V', 'I', 'V', 'N', 'F', 'F', 'F'], gc: ['V', 'I', 'I', 'V', 'I', 'V', 'I', 'I'] }[id];
          const B = id === 'gc' ? ['V', 'V', 'V', 'F', 'F', 'F', 'F', 'F'] : ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'];
          const draw = (x, arr, name, dim) => {
            let r = b6R(x - 10, 98, 130, 168, 'rgba(148,163,184,.08)', { st: 'currentColor' }).replace('stroke:currentColor;', 'stroke:currentColor;stroke-opacity:.45;') + b5T(x + 55, 90, name, { a: 'middle', s: 10.5, b: 1 });
            arr.forEach((c, i) => {
              const y = 104 + i * 20, f = { F: FREE, V: VAL, I: INV, N: NEW, E: 'rgba(239,68,68,.22)' }[c];
              r += b6R(x, y, 110, 16, f, {}) + (c === 'I' ? pvdL(`M${x + 50} ${y + 3} L${x + 60} ${y + 13} M${x + 60} ${y + 3} L${x + 50} ${y + 13}`, { sw: 1.3, so: .6 }) : '');
            });
            return r;
          };
          o += draw(40, A, '블록 A') + draw(230, B, '블록 B');
          if (id === 'write') o += pvdL('M152 134 L176 134', { so: .6 }) + b5T(158, 138, '이 페이지만', { s: 10.5, b: 1 }) + b5T(158, 151, '쓰고 읽는다', { s: 10.5, b: 1 });
          if (id === 'erase') o += b5T(166, 176, '블록 전체를', { s: 10, b: 1 }) + b5T(166, 190, '한꺼번에', { s: 10, b: 1 }) + b5T(166, 204, '지운다', { s: 10, b: 1 }) + b5T(95, 188, '지움', { a: 'middle', s: 11, b: 1, f: g10Red });
          if (id === 'rewrite') o += `<path d="M118 154 C 140 154 140 192 118 194" style="fill:none;stroke:${f7Ion};stroke-width:1.6;stroke-linecap:round"/>` + b5T(168, 160, '옛 페이지는', { s: 10, b: 1 }) + b5T(168, 173, '무효 표시만', { s: 10, b: 1 }) + b5T(168, 200, '새 데이터는', { s: 10, b: 1 }) + b5T(168, 213, '새 자리에', { s: 10, b: 1 });
          if (id === 'gc') {
            [[0, 0], [3, 1], [5, 2]].forEach(([a, b]) => { o += pvdL(`M150 ${112 + a * 20} C 190 ${112 + a * 20} 190 ${112 + b * 20} 228 ${112 + b * 20}`, { c: f7Ion, sw: 1.6, so: .85 }); });
            o += b5T(40, 288, '유효 페이지만 옮기고 블록 A를 지운다', { s: 10.5, b: 1 });
          }
          o += b6R(262, 280, 10, 8, VAL, {}) + b5T(276, 288, '유효', { s: 9.5 }) + b6R(302, 280, 10, 8, INV, {}) + b5T(316, 288, '무효', { s: 9.5 }) + b6R(342, 280, 10, 8, FREE, { st: 'currentColor' }) + b5T(356, 288, '빈 페이지', { s: 9.5 });
          return dgSvg(s.label, o + b5Cap({ write: '쓰기와 읽기는 페이지 단위이다', erase: '지우기는 블록 단위이다', rewrite: '덮어쓰지 않고 새 페이지에 쓴다', gc: '유효한 페이지만 모아 블록을 비운다' }[id]), '0 70 400 262');
        },
      },
      'nand-vth': {
        title: '문턱 전압 분포와 읽기 기준 전압',
        states: [
          { id: 'slc', label: 'SLC (1비트)', desc: '문턱 전압 상태가 2개이고 기준 전압이 하나다. 두 분포 사이가 넓어 오류에 가장 강하다. 지운 상태의 분포는 보통 프로그램한 상태보다 넓다.' },
          { id: 'mlc', label: 'MLC (2비트)', desc: '상태가 4개로 늘고 기준 전압이 3개가 필요하다. 같은 범위를 4등분하므로 분포 사이 간격이 좁아진다.' },
          { id: 'tlc', label: 'TLC (3비트)', desc: '상태가 8개이고 기준 전압이 7개이다. 분포를 아주 좁게 만들어야 하므로 프로그램 펄스를 조금씩 올리며 검증하는 과정이 길어진다.' },
          { id: 'qlc', label: 'QLC (4비트)', desc: '상태가 16개, 기준 전압이 15개이다. 간격이 매우 좁아서 작은 전하 변화에도 값이 틀리기 쉽고 쓰기 속도와 쓰기·지우기 횟수가 줄어든다.' },
          { id: 'worn', label: '열화된 TLC', desc: '쓰기·지우기가 쌓이거나 시간이 지나면 분포가 넓어지고 이동한다. 이웃한 분포가 기준 전압을 넘어 겹친 부분의 셀은 다른 값으로 읽힌다.' },
        ],
        svg(s) {
          const id = s.id, n = { slc: 2, mlc: 4, tlc: 8, qlc: 16, worn: 8 }[id], sp = 200 / (n - 1);
          const sig = id === 'worn' ? sp * .36 : sp * (n === 2 ? .075 : .13);
          let o = g10Axes('문턱 전압 →', '셀 수', 302);
          const hue = ['#60a5fa', '#34d399', '#fbbf24', '#f87171'];
          for (let i = 0; i < n; i++) {
            const c = 110 + i * sp, sg = (i === 0 && id !== 'worn') ? sig * 1.5 : sig, hgt = (i === 0 && id !== 'worn') ? 118 / 1.5 * 1.15 : 118, f = g10Gauss(c, sg, hgt);
            const d = 'M' + (c - 3.2 * sg).toFixed(1) + ' 262 ' + b5P((x) => 262 - f(x), c - 3.2 * sg, c + 3.2 * sg, 2).replace('M', 'L') + ' L' + (c + 3.2 * sg).toFixed(1) + ' 262 Z';
            o += `<path d="${d}" style="fill:${hue[i % 4]};fill-opacity:.38;stroke:${hue[i % 4]};stroke-width:1.2;stroke-opacity:.9"/>`;
          }
          for (let i = 0; i < n - 1; i++) { const x = 110 + (i + .5) * sp; o += pvdL(`M${x.toFixed(1)} 262 L${x.toFixed(1)} 118`, { c: g10Red, sw: 1.2, so: .75, dash: '4 3' }); }
          o += b5T(340, 112, '읽기 기준 전압 ' + (n - 1) + '개', { a: 'end', s: 10.5, b: 1, f: g10Red });
          if (id === 'slc') { o += b5T(110, 279, '1 (지운 상태)', { a: 'middle', s: 10.5, b: 1 }) + b5T(300, 279, '0 (프로그램)', { a: 'middle', s: 10.5, b: 1 }); }
          if (id === 'mlc') ['11', '10', '00', '01'].forEach((t, i) => { o += b5T(110 + i * sp, 278, t, { a: 'middle', s: 10.5, b: 1 }); });
          if (id === 'worn') o += b5T(210, 136, '겹친 부분은 오류', { a: 'middle', s: 10.5, b: 1, f: g10Red });
          return dgSvg(s.label, o + b5Cap({ slc: '상태가 2개이면 간격이 넉넉하다', mlc: '상태가 4개이면 간격이 줄어든다', tlc: '상태가 8개이면 분포를 아주 좁혀야 한다', qlc: '상태가 16개이면 여유가 거의 없다', worn: '분포가 퍼지면 이웃 상태와 겹친다' }[id]), '0 70 400 262');
        },
      },
    });
    Object.assign(DIAGRAMS, {
      'v3d-cell': {
        title: '3D NAND 수직 채널 셀',
        states: [
          { id: 'struct', label: '구조', desc: '워드라인(텅스텐) 층과 산화막이 번갈아 쌓여 있고, 이를 수직으로 관통하는 구멍(채널 홀)의 벽에 바깥쪽부터 블로킹 산화막, 전하 트랩(질화막), 터널 산화막, 채널(폴리실리콘)이 입혀져 있다. 구멍과 워드라인 층이 만나는 곳이 셀 하나이다.' },
          { id: 'prog', label: '프로그램', desc: '선택한 워드라인에 높은 전압을 주면 채널의 전자가 터널 산화막을 지나 그 층 높이의 질화막에 갇힌다. 질화막은 절연체라서 전자가 갇힌 자리에 머무른다.' },
          { id: 'spread', label: '전하의 퍼짐', desc: '질화막은 위아래 셀에 걸쳐 이어져 있어서, 시간이 지나면 갇힌 전하가 질화막을 따라 이웃 셀 쪽으로 서서히 퍼질 수 있다. 전하 트랩 방식의 보존 특성이 약해지는 원인이다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const BLK = 'rgba(59,130,246,.5)', TUN = 'rgba(16,185,129,.5)', CH = 'rgba(100,116,139,.85)';
          o += b6R(30, 100, 220, 170, g10Ox, {});
          for (const y of [112, 170, 228]) o += b6R(30, y, 60, 30, g10Cu, {}) + b6R(190, y, 60, 30, g10Cu, {});
          const lay = [[90, 5, BLK], [95, 6, g10Nit], [101, 5, TUN], [106, 12, CH]];
          lay.forEach(([x, w, c]) => { o += b6R(x, 100, w, 170, c, {}) + b6R(190 - (x - 90) - w, 100, w, 170, c, {}); });
          o += b6R(118, 100, 44, 170, 'rgba(148,163,184,.14)', {});
          o += b5T(140, 92, '채널 홀', { a: 'middle', s: 10.5, b: 1 });
          [['워드라인(텅스텐)', g10Cu], ['블로킹 산화막', BLK], ['전하 트랩(질화막)', g10Nit], ['터널 산화막', TUN], ['채널(폴리실리콘)', CH], ['층간 산화막', g10Ox]].forEach(([t, c], i) => { o += b6R(262, 112 + i * 22, 10, 10, c, { st: 'currentColor' }) + b5T(278, 121 + i * 22, t, { s: 10 }); });
          if (id === 'prog') {
            o += b5T(60, 189, '높은 전압', { a: 'middle', s: 9.5, b: 1 });
            for (const y of [176, 185, 194]) o += b5Dot(98, y, 2.2, g10El, 1) + b5Dot(182, y, 2.2, g10El, 1);
            o += devAx(113, 185, 103, 185, g10El, 1) + devAx(167, 185, 177, 185, g10El, 1);
            o += b5T(262, 268, '전자가 질화막에 갇힘', { s: 10.5, b: 1 });
          }
          if (id === 'spread') {
            for (const y of [176, 185, 194]) o += b5Dot(98, y, 2.2, g10El, 1) + b5Dot(182, y, 2.2, g10El, 1);
            for (const y of [150, 160, 210, 220]) o += b5Dot(98, y, 2.2, g10El, .45) + b5Dot(182, y, 2.2, g10El, .45);
            o += devAx(98, 160, 98, 148, g10Red, .8) + devAx(98, 210, 98, 222, g10Red, .8);
            o += b5T(262, 262, '질화막을 따라', { s: 10.5, b: 1, f: g10Red }) + b5T(262, 276, '위아래로 퍼질 수 있다', { s: 10.5, b: 1, f: g10Red });
          }
          return dgSvg(s.label, o + b5Cap({ struct: '구멍과 워드라인 층이 만나는 곳마다 셀이 생긴다', prog: '선택한 층 높이의 질화막에만 전자가 갇힌다', spread: '전하는 질화막을 따라 천천히 퍼질 수 있다' }[id]), '0 70 400 262');
        },
      },
      'v3d-flow': {
        title: '3D NAND 제조 순서',
        states: [
          { id: 'stack', label: '① 교대 적층', desc: '산화막과 질화막을 번갈아 수십~수백 겹 쌓는다. 질화막은 나중에 워드라인이 될 자리를 잡아 주는 희생층이다.' },
          { id: 'hole', label: '② 채널 홀', desc: '적층 전체를 위에서 아래까지 한 번에 뚫어 구멍을 낸다. 구멍 벽에 블로킹 산화막, 질화막, 터널 산화막, 채널을 차례로 입힌다. 종횡비가 50을 넘는 이 식각이 가장 어렵다.' },
          { id: 'stair', label: '③ 계단·슬릿', desc: '가장자리를 계단 모양으로 깎아 층마다 접점이 내려갈 자리를 만든다. 또 적층에 긴 틈(슬릿)을 내어 다음 단계에서 약품이 들어갈 길을 만든다.' },
          { id: 'rep', label: '④ 게이트 교체', desc: '슬릿으로 약품을 넣어 질화막만 녹여 내고, 비어 있는 자리를 텅스텐으로 채워 워드라인을 만든다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const OX = g10Ox, SN = g10Nit;
          const stair = id === 'stair' || id === 'rep';
          for (let i = 0; i < 8; i++) {
            const y = 102 + i * 20, isN = i % 2 === 1, x0 = stair ? 150 - (7 - i) * 0 - (i) * 12 : 60;
            const f = isN ? (id === 'rep' ? 'rgba(245,158,11,.75)' : SN) : OX;
            o += b6R(x0, y, 340 - x0, 20, f, { st: 'currentColor' }).replace('stroke:currentColor;', 'stroke:currentColor;stroke-opacity:.35;');
            if (stair && isN) o += b6R(x0 + 4, 94, 5, y - 94, g10Cu, {});
          }
          o += b6R(40, 262, 320, 16, g10Si, {});
          if (id === 'hole' || stair) for (const x of [190, 250]) o += b6R(x, 102, 16, 160, g10Dark, {}) + b6R(x + 3, 102, 10, 160, 'rgba(148,163,184,.35)', {});
          if (stair) o += b6R(298, 102, 8, 160, g10Dark, {});
          if (id === 'stack') o += b6R(70, 80, 10, 10, OX, { st: 'currentColor' }) + b5T(86, 89, '산화막', { s: 10 }) + b6R(140, 80, 10, 10, SN, { st: 'currentColor' }) + b5T(156, 89, '질화막(희생층)', { s: 10 });
          if (id === 'hole') o += b5T(230, 92, '채널 홀', { a: 'middle', s: 10.5, b: 1 }) + pvdL('M230 96 L230 102', { so: .5 });
          if (stair) o += b5T(62, 88, '층마다 접점', { s: 10.5, b: 1 }) + b5T(302, 94, '슬릿', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'rep') for (const y of [132, 172, 212, 252]) o += devAx(296, y, 262, y, g10Red, .85);
          if (id === 'rep') o += b5T(300, 288, '질화막을 녹이고 텅스텐을 채움', { a: 'end', s: 10.5, b: 1 });
          return dgSvg(s.label, o + b5Cap({ stack: '산화막과 질화막을 번갈아 쌓는다', hole: '전체 높이를 한 번에 뚫는다', stair: '층마다 접점을 낼 계단과 약품이 들어갈 슬릿', rep: '희생층을 걷어 내고 금속 워드라인을 채운다' }[id]), '0 70 400 262');
        },
      },
      'v3d-stack': {
        title: '3D NAND 단수를 늘리는 방법',
        states: [
          { id: 'one', label: '한 번에 쌓기', desc: '모든 층을 한 번에 쌓고 한 번에 뚫으면 공정이 단순하다. 그러나 층이 늘수록 구멍의 종횡비가 커지고 웨이퍼가 더 휜다.' },
          { id: 'deck', label: '스트링 적층', desc: '높이를 나눠 쌓는다. 한 덩어리(덱)를 쌓고 뚫은 뒤 그 위에 다음 덱을 쌓고 뚫어 구멍을 이어 붙인다. 구멍 하나의 종횡비가 낮아지지만 덱 사이의 정렬이 중요하다.' },
          { id: 'cua', label: '주변 회로를 아래로', desc: '페이지 버퍼와 워드라인 구동 회로를 셀 배열 옆이 아니라 아래에 만든다(CMOS under array). 같은 용량에서 칩 면적이 줄어든다.' },
          { id: 'bond', label: '웨이퍼를 붙이기', desc: '셀 웨이퍼와 주변 회로 웨이퍼를 따로 만든 뒤 구리 패드로 맞붙인다. 주변 회로가 셀 쪽의 열 공정을 겪지 않아 트랜지스터 성능을 따로 최적화할 수 있다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const ARR = 'rgba(245,158,11,.4)', PER = 'rgba(59,130,246,.45)';
          if (id === 'one') {
            o += b6R(140, 110, 120, 160, ARR, { st: 'currentColor' }) + b6R(194, 110, 12, 160, g10Dark, {});
            o += devAx(290, 112, 290, 268, 'currentColor', .7) + devAx(290, 268, 290, 112, 'currentColor', .7);
            o += b5T(300, 184, '깊이가 수 μm', { s: 10.5, b: 1 }) + b5T(300, 198, '이상으로 늘어난다', { s: 10.5, b: 1 });
            o += b5T(200, 100, '종횡비 50 이상의 구멍', { a: 'middle', s: 10.5, b: 1 });
          }
          if (id === 'deck') {
            [[222, 'deck1', 0], [166, 'deck2', 4], [110, 'deck3', -3]].forEach(([y, n, sh], i) => { o += b6R(140, y, 120, 54, ARR, { st: 'currentColor' }) + b6R(194 + sh, y, 12, 54, g10Dark, {}) + b5T(120, y + 31, '덱 ' + (i + 1), { a: 'end', s: 10.5, b: 1 }); });
            o += b6R(140, 276, 120, 8, g10Si, {});
            for (const y of [220, 164]) o += pvdL(`M140 ${y} L260 ${y}`, { c: g10Red, sw: 1.6, so: .8, dash: '4 3' });
            o += b5T(274, 223, '덱 사이 이음', { s: 10.5, b: 1, f: g10Red }) + b5T(274, 237, '정렬이 중요', { s: 10.5, b: 1, f: g10Red }) + pvdL('M270 220 L262 220', { so: .6 });
          }
          if (id === 'cua') {
            o += b6R(30, 262, 150, 10, g10Si, {}) + b6R(40, 180, 74, 82, ARR, { st: 'currentColor' }) + b6R(118, 214, 54, 48, PER, { st: 'currentColor' });
            o += b5T(77, 172, '셀 배열', { a: 'middle', s: 10 }) + b5T(145, 208, '주변 회로', { a: 'middle', s: 10 }) + b5T(105, 292, '옆에 둠: 면적 넓음', { a: 'middle', s: 10.5, b: 1 });
            o += pvdL('M40 278 L172 278', { so: .6 });
            o += b6R(230, 262, 100, 10, g10Si, {}) + b6R(236, 218, 88, 44, PER, { st: 'currentColor' }) + b6R(236, 130, 88, 88, ARR, { st: 'currentColor' });
            o += b5T(280, 122, '셀 배열', { a: 'middle', s: 10 }) + b5T(280, 244, '주변 회로(아래)', { a: 'middle', s: 10 }) + b5T(280, 292, '아래에 둠(CuA): 면적 좁음', { a: 'middle', s: 10.5, b: 1 });
            o += pvdL('M236 278 L324 278', { so: .6 });
          }
          if (id === 'bond') {
            o += b6R(120, 112, 160, 66, ARR, { st: 'currentColor' }) + b5T(200, 150, '셀 웨이퍼', { a: 'middle', s: 11, b: 1 });
            o += b6R(120, 192, 160, 66, PER, { st: 'currentColor' }) + b5T(200, 230, '주변 회로 웨이퍼', { a: 'middle', s: 11, b: 1 });
            for (let i = 0; i < 9; i++) o += b6R(130 + i * 17, 182, 9, 6, g10Cu, { st: 'currentColor' });
            o += pvdL('M120 185 L280 185', { so: .5, dash: '3 3' }) + b5T(292, 189, '구리 패드로 접합', { s: 10.5, b: 1 });
            o += devAx(200, 100, 200, 112, 'currentColor', .7) + b5T(200, 94, '뒤집어 붙임', { a: 'middle', s: 10 });
          }
          return dgSvg(s.label, o + b5Cap({ one: '층이 높을수록 한 번에 뚫기가 어렵다', deck: '나눠서 쌓고 뚫은 뒤 이어 붙인다', cua: '주변 회로를 셀 아래에 두어 면적을 줄인다', bond: '따로 만든 두 웨이퍼를 맞붙인다' }[id]), '0 70 400 262');
        },
      },
    });
    Object.assign(DIAGRAMS, {
      'hk-eot': {
        title: 'EOT와 폴리 공핍, 일함수',
        states: [
          { id: 'eot', label: 'EOT: 같은 용량, 두꺼운 막', desc: '실리콘 위에 얇은 계면층을 두고 High-k 막을 올리면, 물리적으로는 3 nm 넘게 두꺼워도 전기적으로는 1 nm 안팎의 SiO₂와 같은 용량을 낸다. 막이 두꺼워서 터널링 누설은 크게 줄어든다. 두께 값은 이해를 돕기 위한 예시이다.' },
          { id: 'poly', label: '폴리 공핍과 금속 게이트', desc: '폴리실리콘 게이트는 전압이 걸리면 산화막 쪽 캐리어가 밀려나 공핍층이 생기고, 이 층이 절연막처럼 작동해 실효 두께가 늘어난다. 금속 게이트는 캐리어가 많아 공핍이 거의 없다.' },
          { id: 'wf', label: '일함수 맞추기', desc: '문턱 전압은 게이트의 일함수가 정한다. NMOS 게이트는 실리콘의 전도대 가까이, PMOS 게이트는 가전자대 가까이에 일함수가 놓여야 한다. 계면에서 페르미 준위가 고정되면 일함수가 가운데 쪽으로 끌려와 문턱 전압이 원하는 값에서 벗어난다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          if (id === 'eot') {
            const k = 36, y0 = 250;
            o += b6R(80, y0, 70, 16, g10Si, {}) + b6R(80, y0 - k, 70, k, g10Ox, { st: 'currentColor' }) + b6R(80, y0 - k - 12, 70, 12, g10Cu, {});
            o += b5T(115, y0 - k - 22, 'SiO₂ 1 nm', { a: 'middle', s: 10.5, b: 1 });
            for (const x of [92, 115, 138]) o += devAx(x, y0 - 2, x, y0 - k + 2, g10Red, .9);
            o += b5T(115, 288, '누설 큼', { a: 'middle', s: 10.5, b: 1, f: g10Red });
            o += b6R(230, y0, 70, 16, g10Si, {}) + b6R(230, y0 - 18, 70, 18, 'rgba(16,185,129,.4)', { st: 'currentColor' }) + b6R(230, y0 - 126, 70, 108, g10Pl, { st: 'currentColor' }) + b6R(230, y0 - 138, 70, 12, g10Cu, {});
            o += b5T(265, y0 - 148, '계면층 + High-k', { a: 'middle', s: 10.5, b: 1 });
            o += devAx(265, y0 - 4, 265, y0 - 22, g10Gr, .6) + b5T(265, 288, '누설 작음', { a: 'middle', s: 10.5, b: 1, f: g10Gr });
            o += pvdL(`M312 ${y0} L320 ${y0} L320 ${y0 - 126} L312 ${y0 - 126}`, { so: .7 }) + b5T(326, y0 - 56, '물리 두께', { s: 10 }) + b5T(326, y0 - 43, '약 3.5 nm', { s: 10, b: 1 });
            o += pvdL(`M160 ${y0} L168 ${y0} L168 ${y0 - k} L160 ${y0 - k}`, { so: .7 }) + b5T(174, y0 - 14, 'EOT', { s: 10, b: 1 });
            o += pvdL(`M230 ${y0 - k} L300 ${y0 - k}`, { sw: 1.2, so: .6, dash: '4 3' }) + b5T(226, y0 - k + 4, 'EOT 1 nm', { a: 'end', s: 10, b: 1 });
          }
          if (id === 'poly') {
            const y0 = 250;
            o += b6R(80, y0, 70, 16, g10Si, {}) + b6R(80, y0 - 24, 70, 24, g10Ox, { st: 'currentColor' }) + b6R(80, y0 - 36, 70, 12, g10Dark, {}) + b6R(80, y0 - 100, 70, 64, b7Poli, {});
            o += b5T(115, y0 - 110, '폴리실리콘 게이트', { a: 'middle', s: 10.5, b: 1 }) + b5T(115, 288, '공핍층이 두께를 늘림', { a: 'middle', s: 10.5, b: 1, f: g10Red });
            o += pvdL(`M70 ${y0} L62 ${y0} L62 ${y0 - 36} L70 ${y0 - 36}`, { so: .7 }) + b5T(56, y0 - 14, '전기적', { a: 'end', s: 10 }) + b5T(56, y0 - 1, '두께', { a: 'end', s: 10 });
            o += b6R(230, y0, 70, 16, g10Si, {}) + b6R(230, y0 - 24, 70, 24, g10Ox, { st: 'currentColor' }) + b6R(230, y0 - 88, 70, 64, g10Cu, {});
            o += b5T(265, y0 - 98, '금속 게이트', { a: 'middle', s: 10.5, b: 1 }) + b5T(265, 288, '공핍 없음', { a: 'middle', s: 10.5, b: 1, f: g10Gr });
            o += pvdL(`M310 ${y0} L318 ${y0} L318 ${y0 - 24} L310 ${y0 - 24}`, { so: .7 }) + b5T(324, y0 - 8, 'EOT', { s: 10, b: 1 });
            o += pvdL(`M150 ${y0 - 30} L160 ${y0 - 30}`, { so: .6, sw: 1 }) + b5T(164, y0 - 26, '공핍층', { s: 10.5, b: 1 });
          }
          if (id === 'wf') {
            const y = (E) => 120 + (E - 3.8) * 75;
            o += pvdL(`M70 ${y(4.05)} L350 ${y(4.05)}`, { sw: 2, so: .85 }) + pvdL(`M70 ${y(5.17)} L350 ${y(5.17)}`, { sw: 2, so: .85 }) + pvdL(`M70 ${y(4.61)} L350 ${y(4.61)}`, { sw: 1, so: .45, dash: '4 4' });
            o += b5T(350, y(4.05) - 6, '실리콘 전도대', { a: 'end', s: 10, b: 1 }) + b5T(350, y(5.17) + 15, '실리콘 가전자대', { a: 'end', s: 10, b: 1 }) + b5T(350, y(4.61) - 5, '밴드갭 가운데', { a: 'end', s: 10 });
            o += b6R(100, y(4.15) - 5, 90, 10, g10Cu, { st: 'currentColor' }) + b5T(145, y(4.15) - 12, 'NMOS용 금속', { a: 'middle', s: 10.5, b: 1 });
            o += b6R(240, y(5.04) - 5, 90, 10, g10Pl, { st: 'currentColor' }) + b5T(236, y(5.04) + 4, 'PMOS용 금속', { a: 'end', s: 10.5, b: 1 });
            o += devAx(145, y(4.15) + 8, 145, y(4.5), g10Red, .85) + devAx(285, y(5.04) - 7, 285, y(4.72), g10Red, .85);
            o += b5T(76, 196, '페르미 준위가 고정되면', { s: 10, b: 1, f: g10Red }) + b5T(76, 209, '가운데 쪽으로 밀린다', { s: 10, b: 1, f: g10Red });
            o += b5T(350, 98, '진공 준위에서 잰 값, 아래로 갈수록 크다', { a: 'end', s: 9.5 });
          }
          return dgSvg(s.label, o + b5Cap({ eot: '같은 용량을 더 두꺼운 막으로 얻는다', poly: '폴리 공핍은 EOT를 키우고 금속은 그렇지 않다', wf: 'NMOS와 PMOS에 서로 다른 금속이 필요하다' }[id]), '0 70 400 262');
        },
      },
      'hk-flow': {
        title: '대체 금속 게이트(게이트 라스트) 공정',
        states: [
          { id: 'dummy', label: '① 더미 게이트', desc: '먼저 폴리실리콘으로 더미 게이트를 세우고 스페이서, 소스·드레인, 실리사이드까지 고온 공정을 모두 마친다. 이 단계에서 일함수 금속은 아직 쓰이지 않는다.' },
          { id: 'remove', label: '② 더미 제거', desc: '층간 절연막을 평탄하게 갈아 더미 게이트 윗면을 드러내고, 폴리실리콘을 선택적으로 녹여 홈을 만든다. 게이트가 놓일 자리가 스페이서 사이의 빈 홈이 된다.' },
          { id: 'fill', label: '③ 금속 채우기', desc: '홈 안쪽에 일함수 금속을 얇게 입히고, 나머지를 알루미늄이나 텅스텐 같은 채움 금속으로 채운다. NMOS와 PMOS에 서로 다른 일함수 금속을 쓴다. 넘친 금속이 윗면을 덮는다.' },
          { id: 'cmp', label: '④ CMP', desc: '넘친 금속을 CMP로 갈아 층간 절연막과 높이를 맞춘다. 홈 안의 금속만 남아 금속 게이트가 완성된다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          o += b6R(40, 240, 320, 30, g10Si, {}) + b6R(80, 228, 70, 14, g10N, {}) + b6R(250, 228, 70, 14, g10N, {});
          o += b6R(40, 160, 110, 68, g10Ox, { st: 'currentColor' }).replace('stroke:currentColor;', 'stroke:currentColor;stroke-opacity:.35;') + b6R(250, 160, 110, 68, g10Ox, { st: 'currentColor' }).replace('stroke:currentColor;', 'stroke:currentColor;stroke-opacity:.35;');
          o += b6R(150, 160, 10, 68, 'rgba(100,116,139,.7)', {}) + b6R(240, 160, 10, 68, 'rgba(100,116,139,.7)', {});
          o += b6R(160, 224, 80, 4, 'rgba(16,185,129,.55)', {});
          if (id === 'dummy') o += b6R(160, 160, 80, 64, b7Poli, {}) + b5T(200, 196, '더미 폴리', { a: 'middle', s: 10.5, b: 1 }) + b5T(200, 150, '고온 공정을 모두 마친 상태', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'remove') o += b6R(160, 160, 80, 64, g10Dark, {}) + b5T(200, 196, '빈 홈', { a: 'middle', s: 10.5, b: 1, f: '#e2e8f0' }) + b5T(200, 150, '폴리실리콘을 선택적으로 제거', { a: 'middle', s: 10.5, b: 1 });
          if (id === 'fill' || id === 'cmp') {
            o += b6R(160, 160, 80, 64, g10Cu, {}) + b6R(160, 160, 4, 64, g10Pl, {}) + b6R(236, 160, 4, 64, g10Pl, {}) + b6R(160, 220, 80, 4, g10Pl, {});
            if (id === 'fill') o += b6R(40, 142, 320, 18, g10Cu, {}) + b5T(200, 132, '넘친 금속', { a: 'middle', s: 10.5, b: 1 });
            if (id === 'cmp') o += b5T(200, 150, '높이를 맞춘 금속 게이트', { a: 'middle', s: 10.5, b: 1 });
            o += pvdL('M164 200 L100 262', { so: .5, sw: 1 }) + b5T(98, 278, '일함수 금속', { a: 'middle', s: 10 }) + pvdL('M200 184 L232 262', { so: .5, sw: 1 }) + b5T(240, 278, '채움 금속', { a: 'middle', s: 10 });
          }
          o += b5T(95, 215, '소스', { a: 'middle', s: 10 }) + b5T(285, 215, '드레인', { a: 'middle', s: 10 });
          return dgSvg(s.label, o + b5Cap({ dummy: '임시 폴리 게이트로 고온 공정을 먼저 끝낸다', remove: '더미를 걷어 내고 게이트 자리를 비운다', fill: '일함수 금속과 채움 금속을 차례로 채운다', cmp: 'CMP로 평탄하게 만들어 완성한다' }[id]), '0 70 400 262');
        },
      },
      'hbm-width': {
        title: 'DDR5와 HBM의 폭·속도·대역폭',
        states: [
          { id: 'w', label: '입출력 폭', desc: 'DDR5 모듈의 데이터 폭은 64비트이고, HBM3와 HBM3E 스택은 1024비트, HBM4는 2048비트이다. HBM은 신호선 수가 압도적으로 많다.' },
          { id: 'v', label: '핀당 속도', desc: '핀 하나가 보내는 속도는 HBM3(6.4 Gbps)가 DDR5-6400과 같다. HBM3E는 약 9.2 Gbps까지 올라가고, HBM4는 규격상 최대 8 Gbps로 오히려 속도를 낮추고 폭을 넓혔다.' },
          { id: 'bw', label: '대역폭', desc: '대역폭은 폭에 속도를 곱하고 8로 나눈 값이다. 폭의 차이 덕분에 속도가 비슷해도 HBM의 대역폭이 열 배 이상 크다. 값은 이론적인 최댓값이다.' },
        ],
        svg(s) {
          const id = s.id; let o = '';
          const rows = [['DDR5-6400', 64, 6.4, 51.2], ['HBM3', 1024, 6.4, 819.2], ['HBM3E', 1024, 9.2, 1177.6], ['HBM4 (규격)', 2048, 8, 2048]];
          const unit = { w: ['비트', 2048], v: ['Gbps', 9.2], bw: ['GB/s', 2048] }[id];
          rows.forEach((r, i) => {
            const v = { w: r[1], v: r[2], bw: r[3] }[id], len = Math.max(4, 190 * v / unit[1]), y = 112 + i * 40;
            o += b5T(100, y + 15, r[0], { a: 'end', s: 10.5, b: 1 }) + b6R(108, y, len, 22, i === 0 ? g10Si : g10Cu, { st: 'currentColor' }) + b5T(108 + len + 6, y + 15, (id === 'bw' ? (v >= 1000 ? (v / 1000).toFixed(2) + ' TB/s' : Math.round(v * 10) / 10 + ' GB/s') : id === 'w' ? v + '비트' : v + ' Gbps'), { s: 10.5, b: 1 });
          });
          return dgSvg(s.label, o + b5Cap({ w: 'HBM은 신호선의 수로 대역폭을 키운다', v: '핀당 속도는 DDR5와 크게 다르지 않다', bw: '폭 × 속도 ÷ 8 = 이론 최대 대역폭' }[id]), '0 70 400 262');
        },
      },
    });


    function fitDiagramLabels(root) {
      if (!root || !root.querySelectorAll) return;
      // 먼저 길이를 모두 재고, 그다음에 한꺼번에 고친다. 재고 고치기를 번갈아 하면 글자마다 배치를 다시 계산해 글을 열 때 멈칫한다
      const todo = [];
      root.querySelectorAll('svg text').forEach(el => {
        if (el.dataset.fitDone) return;
        const inlineSize = (el.getAttribute('style') || '').match(/font-size:\s*([\d.]+)px/);
        const base = parseFloat(el.getAttribute('font-size')) || (inlineSize ? parseFloat(inlineSize[1]) : 0) || (el.classList.contains('dg-xs') ? 9.5 : el.classList.contains('dg-lb') ? 10.5 : 11.5);
        const max = el.classList.contains('dg-xs') ? 108 : el.classList.contains('dg-lb') ? 132 : 158;
        try { todo.push([el, base, max, el.getComputedTextLength()]); } catch (e) {}
      });
      todo.forEach(([el, base, max, len]) => {
        el.dataset.fitDone = '1';
        if (len <= max) return;
        let size = base;
        while (size > 7.2 && len * size / base > max) size -= 0.5;   // 글자 길이는 글자 크기에 비례한다
        el.style.fontSize = size + 'px';
        if (len * size / base > max) { el.setAttribute('textLength', String(max)); el.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      });
    }
