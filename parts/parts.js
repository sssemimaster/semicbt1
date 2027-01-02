/* 분해 도감: 장비·소자·패키지를 3D 로 분해해 부품마다 배우는 화면.
   site.js 가 #view-parts 를 처음 열 때 vendor/three.min.js 와 이 파일, parts/etch.js 를 불러온다.
   여기에는 그리는 도구와 화면, 목록에 보이는 소개(STUB)만 있다. 모델과 글은 PARTS.add(...) 로 등록한다.
     - 무료: parts/etch.js (식각 챔버, ESC, 샤워헤드)
     - 유료: semicbt-api 저장소의 premium-parts/ (이용권을 확인한 서버가 GET /content/parts-<id> 로 보낸다)
   새 물건: 유료 파일을 만들고 서버를 먼저 반영한 뒤, 아래 STUB 한 줄과 parts/img/<id>.webp 를 더한다. */
(function () {
'use strict';
const FREE = 'etch';
const STUB = [
  { id: 'etch', n: 'CCP 식각 챔버', cat: '장비', parts: 21, sub: 2, ids: ['etch', 'esc', 'shower'], one: '위아래 두 전극 사이에 플라즈마를 만들어 막을 깎는 챔버' },
  { id: 'icp', n: 'ICP 식각 챔버', cat: '장비', parts: 8, sub: 0, ids: ['icp'], one: '코일의 자기장으로 짙은 플라즈마를 만들어 깎는 챔버' },
  { id: 'pecvd', n: 'PECVD 챔버', cat: '장비', parts: 8, sub: 0, ids: ['pecvd'], one: '플라즈마로 가스를 분해해 낮은 온도에서 막을 쌓는 챔버' },
  { id: 'ald', n: 'ALD 챔버', cat: '장비', parts: 9, sub: 0, ids: ['ald'], one: '가스를 번갈아 넣어 원자층 단위로 막을 쌓는 챔버' },
  { id: 'pvd', n: '스퍼터링(PVD) 챔버', cat: '장비', parts: 8, sub: 0, ids: ['pvd'], one: '이온으로 금속 판을 때려 튀어나온 원자를 쌓는 챔버' },
  { id: 'ecp', n: 'ECP 구리 도금 장비', cat: '장비', parts: 10, sub: 0, ids: ['ecp'], one: '전기를 흘려 웨이퍼의 좁은 홈을 구리로 채우는 장비' },
  { id: 'ion', n: '이온 주입기', cat: '장비', parts: 9, sub: 0, ids: ['ion'], one: '불순물 이온을 골라 가속해 웨이퍼 속에 박아 넣는 장비' },
  { id: 'euv', n: 'EUV 노광기', cat: '장비', parts: 8, sub: 0, ids: ['euv'], one: '13.5 nm 빛을 거울로만 모아 회로 무늬를 찍는 장비' },
  { id: 'track', n: '포토 트랙', cat: '장비', parts: 10, sub: 0, ids: ['track'], one: '감광액을 바르고 굽고 현상하는, 노광기와 붙어 있는 장비' },
  { id: 'furn', n: '수직 확산로', cat: '장비', parts: 8, sub: 0, ids: ['furn'], one: '웨이퍼 100장 안팎을 세워 쌓아 한꺼번에 가열하는 장비' },
  { id: 'rtp', n: 'RTP 급속 열처리', cat: '장비', parts: 9, sub: 0, ids: ['rtp'], one: '램프로 웨이퍼를 몇 초 만에 천 도 안팎까지 올렸다 식히는 장비' },
  { id: 'cmp', n: 'CMP 장비', cat: '장비', parts: 8, sub: 0, ids: ['cmp'], one: '슬러리와 패드로 웨이퍼 표면을 평평하게 가는 장비' },
  { id: 'clean', n: '매엽 세정기', cat: '장비', parts: 10, sub: 0, ids: ['clean'], one: '웨이퍼를 한 장씩 돌리며 약액을 뿌려 씻는 장비' },
  { id: 'sem', n: 'CD-SEM', cat: '장비', parts: 9, sub: 0, ids: ['sem'], one: '가는 전자빔으로 선폭을 재는 계측 장비' },
  { id: 'insp', n: '광학 결함 검사기', cat: '장비', parts: 9, sub: 0, ids: ['insp'], one: '빛으로 웨이퍼를 훑어 이웃 칩과 다른 곳을 찾는 장비' },
  { id: 'grow', n: '잉곳 성장로', cat: '장비', parts: 11, sub: 0, ids: ['grow'], one: '녹인 실리콘에서 단결정 기둥을 끌어올리는 장비' },
  { id: 'scrub', n: '스크러버', cat: '장비', parts: 10, sub: 0, ids: ['scrub'], one: '공정에서 나온 유해 가스를 태우고 물로 씻는 장비' },
  { id: 'dice', n: '다이싱 장비', cat: '장비', parts: 9, sub: 0, ids: ['dice'], one: '웨이퍼를 칩 하나하나로 자르는 장비' },
  { id: 'tcb', n: 'TC 본더', cat: '장비', parts: 9, sub: 0, ids: ['tcb'], one: '얇은 칩을 한 장씩 얹고 열과 힘으로 붙여 쌓는 장비' },
  { id: 'turbo', n: '터보펌프', cat: '부품', parts: 8, sub: 0, ids: ['turbo'], one: '회전 날개로 기체 분자를 쳐 내 고진공을 만드는 펌프' },
  { id: 'mfc', n: 'MFC', cat: '부품', parts: 8, sub: 0, ids: ['mfc'], one: '가스의 질량 유량을 재고 밸브로 맞추는 부품' },
  { id: 'probe', n: '프로브 카드', cat: '부품', parts: 8, sub: 0, ids: ['probe'], one: '바늘 수천 개로 웨이퍼 위 칩과 검사 장비를 잇는 부품' },
  { id: 'mask', n: '포토마스크·펠리클', cat: '부품', parts: 9, sub: 0, ids: ['mask'], one: '회로 무늬의 원판과 그 앞을 덮는 먼지막이' },
  { id: 'dry', n: '드라이 펌프', cat: '부품', parts: 10, sub: 0, ids: ['dry'], one: '기름 없이 챔버의 공기와 공정 가스를 빼내는 펌프' },
  { id: 'match', n: 'RF 매칭 박스', cat: '부품', parts: 10, sub: 0, ids: ['match'], one: '고주파 전력이 플라즈마로 잘 들어가게 맞춰 주는 장치' },
  { id: 'mosfet', n: '평면 MOSFET', cat: '소자', parts: 9, sub: 0, ids: ['mosfet'], one: '게이트 전압으로 전류를 켜고 끄는 가장 기본 트랜지스터' },
  { id: 'finfet', n: 'FinFET', cat: '소자', parts: 8, sub: 0, ids: ['finfet'], one: '얇게 세운 실리콘 벽을 게이트가 세 면에서 감싸는 트랜지스터' },
  { id: 'gaa', n: 'GAA 나노시트 트랜지스터', cat: '소자', parts: 9, sub: 0, ids: ['gaa'], one: '게이트가 얇은 채널 판의 네 면을 모두 감싸는 트랜지스터' },
  { id: 'inv', n: 'CMOS 인버터', cat: '소자', parts: 10, sub: 0, ids: ['inv'], one: 'NMOS와 PMOS를 짝지어 0과 1을 뒤집는 기본 회로' },
  { id: 'beol', n: '구리 배선층', cat: '소자', parts: 10, sub: 0, ids: ['beol'], one: '수십억 트랜지스터를 잇는 여러 층의 금속 길' },
  { id: 'dram', n: 'DRAM 셀', cat: '소자', parts: 9, sub: 0, ids: ['dram'], one: '트랜지스터 하나와 축전기 하나로 1비트를 담는 메모리' },
  { id: 'nand', n: '3D NAND', cat: '소자', parts: 14, sub: 1, ids: ['nand', 'hole'], one: '워드라인을 수직으로 쌓고 구멍을 뚫어 셀을 만든 메모리' },
  { id: 'cis', n: '이미지 센서', cat: '소자', parts: 8, sub: 0, ids: ['cis'], one: '빛을 전자로 바꿔 화소마다 세는 반도체' },
  { id: 'sic', n: 'SiC 전력 MOSFET', cat: '소자', parts: 10, sub: 0, ids: ['sic'], one: '큰 전압과 전류를 적은 손실로 여닫는 스위치' },
  { id: 'wb', n: '와이어 본딩 패키지', cat: '패키지', parts: 9, sub: 0, ids: ['wb'], one: '칩과 기판을 가는 금속선으로 잇는 가장 널리 쓰는 패키지' },
  { id: 'pkg', n: 'HBM 2.5D 패키지', cat: '패키지', parts: 13, sub: 1, ids: ['pkg', 'stack'], one: '로직 칩과 HBM을 인터포저 위에 나란히 놓은 패키지' },
  { id: 'foup', n: 'FOUP', cat: '운반', parts: 9, sub: 0, ids: ['foup'], one: '300 mm 웨이퍼 25장을 담아 장비 사이로 나르는 밀폐 용기' },
  { id: 'oht', n: 'OHT·로드 포트', cat: '운반', parts: 10, sub: 0, ids: ['oht'], one: '천장을 달리며 웨이퍼 용기를 장비에 내려 주는 운반 설비' }
];
const OBJ = {}, MODEL = {}, FLOW = {}, F = {};
// 그리기 도구: 재질, 모서리를 다듬은 도형, 겹쳐 쌓는 부드러운 그림자
const T3 = window.THREE, PI = Math.PI, V3 = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z);

// ── 재질 ─────────────────────────────────────
const tex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); if (srgb) t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; };
const memo = {}, once = (k, f) => memo[k] || (memo[k] = f());
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// 선반 가공 자국(원둘레 방향의 가는 줄)
const turned = () => once('turned', () => { const t = tex(4, 512, (c, w, h) => { const R = rnd(7); for (let y = 0; y < h; y++) { const g = 178 + R() * 62; c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(0, y, w, 1); } }, false); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(1, .7); return t; });
const grain = () => once('grain', () => { const t = tex(256, 256, (c, w, h) => { const R = rnd(11), d = c.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const g = 196 + R() * 52; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }, false); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(.6, .6); return t; });
const phys = (o) => new T3.MeshPhysicalMaterial(o);
const mat = (color, metalness = 0, roughness = .5, opacity = 1) => phys({ color, metalness, roughness, opacity, transparent: opacity < 1, depthWrite: opacity >= 1, roughnessMap: grain() });
const M = {
  alu: (c = 0xd3d6da, r = .42) => phys({ color: c, metalness: 1, roughness: r, roughnessMap: turned(), anisotropy: .65 }),     // 선반 가공
  mill: (c = 0xcdd0d5, r = .5) => phys({ color: c, metalness: 1, roughness: r, roughnessMap: grain() }),                        // 밀링 가공
  steel: (r = .3) => phys({ color: 0xb9bdc4, metalness: 1, roughness: r, roughnessMap: grain() }),
  black: () => phys({ color: 0x23262c, metalness: .35, roughness: .55, roughnessMap: grain() }),                                 // 흑색 아노다이징
  si: () => phys({ color: 0x59606c, metalness: .92, roughness: .16 }),
  poly: () => phys({ color: 0x6d7480, metalness: .75, roughness: .34, roughnessMap: grain() }),
  cer: (c = 0xf1ece0) => phys({ color: c, metalness: 0, roughness: .46, clearcoat: .25, clearcoatRoughness: .5 }),
  yttria: () => phys({ color: 0xe9eae6, metalness: 0, roughness: .82 }),
  quartz: (o = .34) => phys({ color: 0xe4f0f6, metalness: 0, roughness: .06, opacity: o, transparent: true, depthWrite: false, clearcoat: 1, clearcoatRoughness: .04, side: T3.DoubleSide }),
  glass: (c, o) => phys({ color: c, metalness: 0, roughness: .08, opacity: o, transparent: true, depthWrite: false, clearcoat: 1, clearcoatRoughness: .05 }),
  cu: (r = .32) => phys({ color: 0xd8895a, metalness: 1, roughness: r, roughnessMap: grain() }),
  gold: (r = .28) => phys({ color: 0xe9bf62, metalness: 1, roughness: r }),
  w: (r = .34) => phys({ color: 0xbcc1c9, metalness: 1, roughness: r, roughnessMap: grain() }),
  coat: (c = 0xc1c8f3, r = .5) => phys({ color: c, metalness: 0, roughness: r, clearcoat: .3, clearcoatRoughness: .45 }),                     // 파스텔 도장
  rub: () => phys({ color: 0x17181b, metalness: 0, roughness: .78 }),
  plas: (c, r = .42) => phys({ color: c, metalness: 0, roughness: r, clearcoat: .35, clearcoatRoughness: .35, roughnessMap: grain() }),
  gem: (c, r = .3) => phys({ color: c, metalness: .05, roughness: r, clearcoat: .7, clearcoatRoughness: .2 }),                   // 소자 모형용
};

// ── 도형 ─────────────────────────────────────
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const mv = (m, x, y, z) => { m.userData.v = V3(x, y, z); return m; };
const grp = (...m) => { const g = new T3.Group(); m.flat(Infinity).forEach((x) => g.add(x)); return g; };
const mesh = (g, m) => { const o = new T3.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
// 단면 윤곽 [r, y] 를 축 둘레로 돌린다. 모서리는 둥글게 깎는다
function rev(pts, m, { a0 = 0, a1 = PI * 2, open = false, f = .035, s = 96 } = {}) {
  const n = pts.length, L = [], seg = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return { d: [x / l, y / l], n: [y / l, -x / l], l }; };
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (open && (i === 0 || i === n - 1)) { const q = i ? seg(pts[i - 1], p) : seg(p, pts[1]); L.push([p[0], p[1], ...q.n]); continue; }
    const A = seg(pts[(i + n - 1) % n], p), B = seg(p, pts[(i + 1) % n]), t = Math.min(f, A.l * .42, B.l * .42), a = [p[0] - A.d[0] * t, p[1] - A.d[1] * t], b = [p[0] + B.d[0] * t, p[1] + B.d[1] * t];
    for (let k = 0; k <= 3; k++) { const u = k / 3, w = 1 - u, nx = A.n[0] * w + B.n[0] * u, ny = A.n[1] * w + B.n[1] * u, l = Math.hypot(nx, ny) || 1; L.push([w * w * a[0] + 2 * u * w * p[0] + u * u * b[0], w * w * a[1] + 2 * u * w * p[1] + u * u * b[1], nx / l, ny / l]); }
  }
  if (!open) L.push(L[0].slice());
  const P = [], N = [], U = [], I = [], k = L.length; let v = 0; const vs = L.map((q, i) => (i && (v += Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1])), v));
  const full = a1 - a0 > PI * 2 - .01, S = Math.max(8, Math.round(s * (a1 - a0) / (PI * 2)));
  for (let i = 0; i <= S; i++) { const a = a0 + (a1 - a0) * i / S, c = Math.cos(a), z = -Math.sin(a); L.forEach((q, j) => { P.push(q[0] * c, q[1], q[0] * z); N.push(q[2] * c, q[3], q[2] * z); U.push(a * 2, vs[j]); }); }
  for (let i = 0; i < S; i++) for (let j = 0; j < k - 1; j++) { const p = i * k + j; I.push(p, p + k, p + 1, p + 1, p + k, p + k + 1); }
  if (!full && !open) { const C = L.slice(0, -1).map((q) => new T3.Vector2(q[0], q[1])), F = T3.ShapeUtils.triangulateShape(C, []); [[a0, -1], [a1, 1]].forEach(([a, sg]) => { const o = P.length / 3, c = Math.cos(a), z = -Math.sin(a), tx = -Math.sin(a) * sg, tz = -Math.cos(a) * sg; C.forEach((q) => { P.push(q.x * c, q.y, q.x * z); N.push(tx, 0, tz); U.push(q.x, q.y); }); F.forEach(([x, y, w]) => (sg < 0 ? I.push(o + x, o + y, o + w) : I.push(o + x, o + w, o + y))); }); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I); return mesh(g, m);
}
const cyl = (r, h, m, y = 0, x = 0, z = 0, r2 = r, s = r > 1 ? 96 : 36, f) => at(rev([[0, 0], [r, 0], [r2, h], [0, h]], m, { open: true, s, f: f ?? Math.min(.04, r * .18) }), x, y, z);
const ring = (ro, ri, h, m, y = 0, a0, a1, f) => at(rev([[ri, 0], [ro, 0], [ro, h], [ri, h]], m, { a0, a1, f }), 0, y, 0);
// 꺾임이 큰 모서리만 각지게 남기는 법선
function crease(g, deg = 35) {
  const p = g.attributes.position, n = p.count, F = [], mp = new Map(), a = V3(), b = V3(), c = V3(), lim = Math.cos(deg * PI / 180), key = (i) => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`, K = [];
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const q = b.clone().cross(c), w = q.length(); q.normalize(); F.push(q); for (let j = 0; j < 3; j++) { const k = key(i + j); K.push(k); if (w > 1e-9) { const l = mp.get(k); l ? l.push([q, w]) : mp.set(k, [[q, w]]); } } }
  const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = F[(i / 3) | 0], s = V3(); (mp.get(K[i]) || []).forEach(([q, w]) => { if (q.dot(f) > lim) s.addScaledVector(q, Math.sqrt(w)); }); if (s.lengthSq() < 1e-12) s.copy(f); s.normalize(); N.set([s.x, s.y, s.z], i * 3); } g.setAttribute('normal', new T3.BufferAttribute(N, 3)); return g;
}
const extr = (s, h, b = .03, seg = 24) => { b = Math.min(b, h * .3); let g = new T3.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: b > .002, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: seg }); if (g.index) g = g.toNonIndexed(); g.translate(0, 0, b); return crease(g); };
const lift = (s, h, m, y = 0, seg = 24, b = .03) => { const g = extr(s, h, b, seg); g.rotateX(-PI / 2); return at(mesh(g, m), 0, y, 0); };
const circ = (r, x = 0, y = 0, n = r > .8 ? 72 : r > .2 ? 24 : 14) => { const p = new T3.Path(); for (let i = 0; i <= n; i++) { const a = -i / n * PI * 2, X = x + r * Math.cos(a), Y = y + r * Math.sin(a); i ? p.lineTo(X, Y) : p.moveTo(X, Y); } return p; };
const plate = (r, h, m, y, holes, seg = 12, b = .02) => { const s = new T3.Shape(); s.absarc(0, 0, r, 0, PI * 2, false); holes.forEach(([x, z, q]) => s.holes.push(circ(q, x, -z))); const g = extr(s, h, b, seg * 4); return at(mesh(g.rotateX(-PI / 2), m), 0, y, 0); };
const rrect = (w, d, r, P = T3.Shape) => { const s = new P(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
const poly = (q, P = T3.Shape) => { const s = new P(); q.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); return s; };
const box = (w, h, d, m, x = 0, y = 0, z = 0, r = .05) => {
  r = Math.min(r, w * .3, h * .3, d * .3); const g = new T3.BoxGeometry(1, 1, 1, 5, 5, 5).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, q = V3();
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.sign(X), b = Math.sign(Y), c = Math.sign(Z); q.set(X - a * .1, Y - b * .1, Z - c * .1).normalize(); p.setXYZ(i, a * (w / 2 - r) + q.x * r, b * (h / 2 - r) + q.y * r, c * (d / 2 - r) + q.z * r); n.setXYZ(i, q.x, q.y, q.z); }
  return at(mesh(g, m), x, y + h / 2, z);
};
const pipe = (pts, r, m, seg = 80, rs = 14) => mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map((p) => V3(...p))), seg, r, rs), m);
const inst = (g, m, list) => { const o = new T3.InstancedMesh(g, m, list.length), d = new T3.Object3D(); list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.rotation.set(q[3] || 0, q[4] || 0, q[5] || 0, 'YXZ'); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.computeBoundingBox(); o.computeBoundingSphere(); return o; };
const cg = (r, h, s = 16, f) => cyl(r, h, null, 0, 0, 0, r, s, f).geometry.translate(0, -h / 2, 0);
const polar = (rings) => rings.flatMap(([r, n, q, off = 0]) => Array.from({ length: n }, (_, i) => { const a = off + i / n * PI * 2; return [r * Math.cos(a), r * Math.sin(a), q]; }));
const cells = (nx, nz, px, pz) => { const o = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) o.push([(i - (nx - 1) / 2) * px, (j - (nz - 1) / 2) * pz]); return o; };
// 육각 홈 볼트. list = [x, y, z]
const bolts = (list, r = .11) => [inst(cg(r, r * 1.1, 20), M.steel(.28), list.map(([x, y, z]) => [x, y + r * .55, z])), inst(new T3.CylinderGeometry(r * .52, r * .52, .02, 6), M.rub(), list.map(([x, y, z]) => [x, y + r * 1.1, z]))];
const flat = (g, t, m = .3, r = .35, x = {}) => { const o = mesh(g, phys({ map: t, metalness: m, roughness: r, ...x })); o.userData.decal = 1; o.castShadow = false; return o; };
const face = (w, d, t, x, y, z, m, r, e) => at(flat(new T3.PlaneGeometry(w, d).rotateX(-PI / 2), t, m, r, e), x, y + .008, z);
const lay = (m, x, y, z, ax = 'z') => { if (ax === 'z') m.rotation.z = PI / 2; else m.rotation.x = PI / 2; return at(m, x, y, z); };

// ── 렌더러 ───────────────────────────────────
function Studio(cv, R = 4) {
  const gl = new T3.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, premultipliedAlpha: true }); gl.shadowMap.enabled = true; gl.shadowMap.type = T3.PCFSoftShadowMap; gl.toneMapping = T3.ACESFilmicToneMapping; gl.toneMappingExposure = 1; gl.setClearColor(0, 0);
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(9, 1, 10, 1200);
  { // 촬영용 조명 상자를 반사 환경으로 굽는다
    const s = new T3.Scene(), b = new T3.BoxGeometry(1, 1, 1), add = (c, i, x, y, z, w, h, d) => { const m = new T3.Mesh(b, new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(w, h, d); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T3.Mesh(new T3.SphereGeometry(40, 32, 20), new T3.ShaderMaterial({ side: T3.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float t=smoothstep(-.5,.7,p.y);gl_FragColor=vec4(mix(vec3(.24,.245,.26),vec3(.66,.68,.72),t),1.);}' })));
    add('#fff', 9, -5, 17, 6, 13, 9, .2); add('#fff', 6, -18, 5, 7, 5, 15, .2); add('#eef3ff', 4.5, 18, 6, 4, 4, 14, .2); add('#fff6ea', 3, 6, 5, 20, 12, 3, .2); add('#dfe6ff', 3, 2, 7, -20, 20, 4, .2);
    const pm = new T3.PMREMGenerator(gl); scene.environment = pm.fromScene(s, .015).texture; pm.dispose();
  }
  const mk = (i, c) => { const l = new T3.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.radius = 2; scene.add(l, l.target); return l; };
  const key = mk(2.3, 0xfffaf2), dome = mk(1.5, 0xeef2ff);
  const floor = new T3.Mesh(new T3.PlaneGeometry(1, 1).rotateX(-PI / 2), new T3.ShadowMaterial({ color: 0x1b2033, opacity: .26 })); floor.layers.set(2); cam.layers.enable(2); floor.receiveShadow = true; floor.renderOrder = -5; scene.add(floor);
  const quad = new T3.Mesh(new T3.PlaneGeometry(2, 2)), oc = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'; quad.frustumCulled = false;
  const lineM = new T3.ShaderMaterial({ side: T3.DoubleSide, clipping: true, blending: T3.NoBlending, vertexShader: 'varying vec3 vN;varying float vZ;\n#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main(){\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\nvN=normalize(transformedNormal);\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\nvZ=-mvPosition.z;}', fragmentShader: 'varying vec3 vN;varying float vZ;\n#include <common>\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\nvec3 n=gl_FrontFacing?normalize(vN):vec3(0.,0.,1.);gl_FragColor=vec4(n*.5+.5,vZ);gl_FragDepth=gl_FragCoord.z-(gl_FrontFacing?0.:1e-5);}' });
  const inkM = new T3.ShaderMaterial({ uniforms: { a: { value: null }, g: { value: null }, m: { value: null }, on: { value: 0 }, mr: { value: new T3.Vector2() }, hue: { value: new T3.Color(0x4f46e5) }, px: { value: new T3.Vector2() }, r: { value: 8 }, ink: { value: new T3.Color(0x26364a) }, k: { value: .72 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a,g,m;uniform vec2 px,mr;uniform float r,k,on;uniform vec3 ink,hue;varying vec2 u;vec4 G(vec2 o){vec4 t=texture2D(g,u+o*px);if(t.a<1.)t=vec4(.5,.5,.5,1e4);return t;}void main(){vec4 c=G(vec2(0.)),x0=G(vec2(-1.,0.)),x1=G(vec2(1.,0.)),y0=G(vec2(0.,-1.)),y1=G(vec2(0.,1.));float dn=max(max(length(x0.xyz-c.xyz),length(x1.xyz-c.xyz)),max(length(y0.xyz-c.xyz),length(y1.xyz-c.xyz)));float dz=max(max(x0.a+x1.a-2.*c.a,y0.a+y1.a-2.*c.a),0.);float e=0.;if(c.a<9e3){e=max(smoothstep(.1,.34,dn)*.8,smoothstep(r*.02,r*.05,dz));}vec4 b=texture2D(a,u);for(int i=1;i<4;i++){if(any(isnan(b))||any(isinf(b)))b=texture2D(a,u+vec2(float(i)*2.,float(i))*px);}if(any(isnan(b))||any(isinf(b)))b=vec4(0.);b.rgb=mix(b.rgb,ink*b.a,e*k);float mz=texture2D(m,u).a;if(on>0.&&mz>=1.&&mz<c.a+r*.03)b.rgb=mix(b.rgb,hue*b.a,.3);if(on>0.&&mz<1.){float h=0.;for(int i=0;i<12;i++){float t=float(i)*.5236;vec2 d=vec2(cos(t),sin(t))*mr;for(int j=1;j<3;j++){vec2 q=u+d*float(j)*.5;float z=texture2D(m,q).a;if(z>=1.){float f=texture2D(g,q).a;h=max(h,(f>=1.&&z>f+r*.03)?.28:1.);}}}b=mix(b,vec4(hue,1.),h);}gl_FragColor=b;}', blending: T3.NoBlending, depthTest: false, depthWrite: false, toneMapped: false });
  const mixM = new T3.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a,b;uniform float k;varying vec2 u;void main(){vec4 x=texture2D(a,u),y=texture2D(b,u);if(k>=1.||any(isnan(x))||any(isinf(x)))x=y;if(any(isnan(y))||any(isinf(y)))y=x;gl_FragColor=mix(x,y,k);}', blending: T3.NoBlending, depthTest: false, depthWrite: false, toneMapped: false });
  const outM = new T3.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a;varying vec2 u;void main(){vec4 c=texture2D(a,u);gl_FragColor=vec4(c.rgb/max(c.a,1e-4),c.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb*=gl_FragColor.a;}', blending: T3.NoBlending, depthTest: false, depthWrite: false });
  let A, B, C, D, F, Q, w = 1, h = 1, n = 0;
  const size = (W, H, dpr) => { w = Math.max(1, Math.round(W * dpr)); h = Math.max(1, Math.round(H * dpr)); gl.setPixelRatio(1); gl.setSize(w, h, false); [A, B, C, D, F, Q].forEach((t) => t?.dispose()); const o = { type: T3.HalfFloatType, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false }; A = new T3.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: R }); B = new T3.WebGLRenderTarget(w, h, o); C = new T3.WebGLRenderTarget(w, h, o); F = new T3.WebGLRenderTarget(w, h, o); D = new T3.WebGLRenderTarget(w, h, { type: T3.HalfFloatType, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }); Q = new T3.WebGLRenderTarget(w, h, { type: T3.HalfFloatType, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }); PX = dpr; inkM.uniforms.px.value.set(Math.max(1, dpr * .62) / w, Math.max(1, dpr * .62) / h); cam.aspect = W / H; cam.updateProjectionMatrix(); n = 0; };
  const c0 = V3(); let rad = 8, lift = .16;
  const frameOn = (box) => { box.getCenter(c0); rad = box.getSize(V3()).length() / 2 + .3; floor.position.set(c0.x, box.min.y - rad * lift, c0.z); floor.scale.setScalar(rad * 9); for (const l of [key, dome]) { const s = l.shadow.camera; s.left = s.bottom = -rad * 1.25; s.right = s.top = rad * 1.25; s.near = 1; s.far = rad * 8; s.updateProjectionMatrix(); l.target.position.copy(c0); l.target.updateMatrixWorld(); l.shadow.normalBias = rad * .0032; } };
  let planes = null, PX = 1, wide = 1;
  const put = (l, x, y, z) => l.position.set(x, y, z).normalize().multiplyScalar(rad * 4).add(c0);
  const pass = (m, t) => { quad.material = m; gl.setRenderTarget(t); gl.render(quad, oc); };
  // 한 장 그리기. n 이 늘수록 빛의 위치를 바꿔 가며 평균을 낸다
  const draw = (reset) => {
    if (reset) n = 0; const i = n, g1 = (i * .7548776662) % 1, g2 = (i * .5698402909) % 1, g3 = (i * .8191725134 + .3) % 1, g4 = (i * .6710436067 + .6) % 1;
    if (!i) { put(key, -.55, 1.1, .62); put(dome, .5, 1, .45); } else { const a = g1 * PI * 2, q = Math.sqrt(g2) * .3; put(key, -.55 + q * Math.cos(a), 1.1, .62 + q * Math.sin(a)); const y = .16 + .84 * g3, t = g4 * PI * 2, s = Math.sqrt(1 - y * y); put(dome, s * Math.cos(t), y, s * Math.sin(t)); }
    if (i) cam.setViewOffset(w, h, (g2 - .5), (g3 - .5), w, h); else cam.clearViewOffset();
    gl.setRenderTarget(A); gl.clear(); gl.render(scene, cam); cam.layers.disable(2); lineM.clippingPlanes = gl.localClippingEnabled ? planes : null; scene.overrideMaterial = lineM; const env = scene.environment, au = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.setRenderTarget(D); gl.clear(); gl.render(scene, cam); if (inkM.uniforms.on.value) { cam.layers.set(3); gl.setRenderTarget(Q); gl.clear(); gl.render(scene, cam); cam.layers.set(0); inkM.uniforms.mr.value.set(2.6 * PX * wide / w, 2.6 * PX * wide / h); } gl.shadowMap.autoUpdate = au; scene.overrideMaterial = null; scene.environment = env; cam.layers.enable(2);
    inkM.uniforms.a.value = A.texture; inkM.uniforms.g.value = D.texture; inkM.uniforms.m.value = Q.texture; inkM.uniforms.r.value = rad; pass(inkM, F); mixM.uniforms.a.value = B.texture; mixM.uniforms.b.value = F.texture; mixM.uniforms.k.value = 1 / (i + 1); pass(mixM, C); [B, C] = [C, B]; n++; cam.clearViewOffset();
  };
  const show = () => { outM.uniforms.a.value = B.texture; pass(outM, null); };
  return { gl, scene, cam, floor, key, dome, size, frameOn, draw, show, ink: inkM.uniforms.ink.value, mark(on, c) { inkM.uniforms.on.value = on ? 1 : 0; if (c != null) inkM.uniforms.hue.value.set(c); }, set wide(v) { wide = v; }, set planes(v) { planes = v; }, set lift(v) { lift = v; }, get n() { return n; } };
}

// ── 모델 부속 ───────────────────────────
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const waferTex = () => once('wafer', () => tex(1024, 1024, (c, w) => {
  const g = c.createLinearGradient(0, 0, w, w); g.addColorStop(0, '#8f97b8'); g.addColorStop(.3, '#a99cc4'); g.addColorStop(.55, '#86a6b8'); g.addColorStop(.8, '#b3a58f'); g.addColorStop(1, '#7f8bb0'); c.fillStyle = g; c.fillRect(0, 0, w, w);
  const R = rnd(5), dx = 74, dy = 88; for (let x = 6; x < w; x += dx) for (let y = 4; y < w; y += dy) { c.fillStyle = 'rgba(38,44,66,.42)'; c.fillRect(x, y, dx - 5, dy - 5); for (let i = 0; i < 9; i++) { c.fillStyle = `hsla(${200 + R() * 90},30%,${45 + R() * 30}%,.5)`; c.fillRect(x + 4 + R() * 44, y + 4 + R() * 56, 6 + R() * 18, 5 + R() * 20); } }
}));
const chipTex = (hue, seed, n = 110) => tex(512, 512, (c, w) => { const R = rnd(seed); c.fillStyle = `hsl(${hue} 18% 26%)`; c.fillRect(0, 0, w, w); for (let i = 0; i < n; i++) { const x = Math.floor(R() * 20) * 25.6, y = Math.floor(R() * 20) * 25.6, a = 23 + Math.floor(R() * 4) * 25.6, b = 23 + Math.floor(R() * 3) * 25.6, H = hue + R() * 70 - 35; c.fillStyle = `hsl(${H} ${18 + R() * 26}% ${30 + R() * 26}%)`; c.fillRect(x + 1, y + 1, a, b); c.fillStyle = 'rgba(255,255,255,.07)'; for (let q = 0; q < b; q += 5) c.fillRect(x + 1, y + 1 + q, a, 1.5); } });
const IRI = { iridescence: .85, iridescenceIOR: 1.7, iridescenceThicknessRange: [160, 480] };
const waferDisc = (r, y, h = .05) => [cyl(r, h, M.si(), y, 0, 0, r, 128, .02), at(flat(new T3.CircleGeometry(r - .04, 96).rotateX(-PI / 2), waferTex(), .72, .2, IRI), 0, y + h + .006, 0)];
const deg = (a) => a * PI / 180, OPEN = [deg(328), deg(212 + 360)];
const circle = (r, n, y, off = 0, skip) => polar([[r, n, 0, off]]).filter(([x, z]) => !skip || !skip(x, z)).map(([x, z]) => [x, y, z]);
// 흡기 플랜지, 날개 몸통처럼 보이는 펌프 겉모습
const pumpBody = (x, y, z, k = 1) => { const g = grp(cyl(1.18, .24, M.alu(), 1.62), circle(1.02, 10, 1.86).length ? bolts(circle(1.02, 10, 1.86), .06) : [], cyl(.86, 1.62, M.mill(0xb9bdc4), 0), [0, 1, 2, 3, 4].map((i) => cyl(1.02, .1, M.alu(0xb4b9c1), .18 + i * .26)), cyl(1.08, .2, M.alu(), -.2), box(.9, .5, .5, M.black(), 0, -.7, .5), lay(cyl(.2, .75, M.steel(), 0), -.85, .02, 0), lay(cyl(.32, .08, M.steel(), 0), -1.6, .02, 0)); g.scale.setScalar(k); return at(g, x, y, z); };

const bodyWall = (ri, h, y, col = 0xc1c8f3) => {
  const L = ri + .56, x = ri * .83, z = -Math.sqrt(ri * ri - x * x), a = Math.atan2(z, x), k = .9, s = new T3.Shape(); s.moveTo(x, -L); s.lineTo(L - k, -L); s.quadraticCurveTo(L, -L, L, -L + k); s.lineTo(L, L - k); s.quadraticCurveTo(L, L, L - k, L); s.lineTo(-L + k, L); s.quadraticCurveTo(-L, L, -L, L - k); s.lineTo(-L, -L + k); s.quadraticCurveTo(-L, -L, -L + k, -L); s.lineTo(-x, -L); s.lineTo(-x, z); s.absarc(0, 0, ri, PI - a, a, true); s.closePath();
  const b = rrect(L * 2, L * 2, .9); b.holes.push(circ(1.05)); const q = L - .66;
  return [lift(s, h, M.coat(col), y, 64, .12), lift(b, .34, M.coat(0xacb5ea), y - .36, 48, .05), bolts([[q, q], [-q, q], [q, -q], [-q, -q], [0, -q - .2], [2.6, -q - .2], [-2.6, -q - .2], [q + .2, 0], [-q - .2, 0], [q + .2, 2.6], [-q - .2, 2.6], [q + .2, -2.6], [-q - .2, -2.6]].map(([u, v]) => [u, y + h, v]), .13), box(.35, 1.1, 4.6, M.alu(0xbfc4cb), -L - .1, y + h * .5, .2), box(.06, .34, 3.7, M.rub(), -L - .29, y + h * .5 + .38, .2, .02)];
};
const bellows = (r, y0, y1, n) => { const c = [[0, y0]]; for (let i = 0; i < n; i++) { const d = (y1 - y0) / n; c.push([r, y0 + i * d], [r * 1.2, y0 + (i + .5) * d]); } c.push([r, y1], [0, y1]); return rev(c, M.steel(.26), { open: true, f: .04, s: 64 }); };
const radial = (r, n, y, s, m, off = 0) => inst(cg(s, .06, 12, .005), m, Array.from({ length: n }, (_, i) => { const a = off + i / n * PI * 2; return [r * Math.cos(a), y, r * Math.sin(a), 0, -a, PI / 2]; }));

// ── 원리 그림 부속. 조절 값을 받아 SVG 조각을 만든다 ──
const fr = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${r}" class="${c}"/>`;
const fp = (d, c) => `<path d="${d}" class="${c}"/>`, ft = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
const fc = (x, y, r, c, t = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>${t ? `<text x="${x}" y="${y + 3.6}" text-anchor="middle" class="q">${t}</text>` : ''}`;
const fa = (x1, y1, x2, y2, c = 'ion') => { const a = Math.atan2(y2 - y1, x2 - x1), k = 5; return fp(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}M${(x2 - k * Math.cos(a - .5)).toFixed(1)} ${(y2 - k * Math.sin(a - .5)).toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${(x2 - k * Math.cos(a + .5)).toFixed(1)} ${(y2 - k * Math.sin(a + .5)).toFixed(1)}`, c); };
const N_ = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

const back = (n, f) => Array.from({ length: n }, (_, i) => f(PI * (.04 + .92 * i / (n - 1)), i)), P2 = (r, a, y) => [r * Math.cos(a), y, -r * Math.sin(a) - .02];

// ───────── 물건 등록
const split = (s, d) => s.split(d).map((x) => x.trim()).filter(Boolean);
const parse = (t) => split(t, /^#/m).map((b, i) => {
  const [head, ...rows] = split(b, '\n'), m = head.match(/^(\S+) (.+?) @([-\d.,]+)(?: >(\S+))?$/), p = { id: m[1], n: m[2], d: m[3].split(',').map(Number), sub: m[4], bad: [], i };
  rows.forEach((r) => { const k = r.slice(0, r.indexOf(':')), v = r.slice(r.indexOf(':') + 1).trim(); if (k === '재질') p.m = v; if (k === '한줄') p.f = v; if (k === '재료') p.why = v; if (k === '원리') p.how = split(v, /;(?= )/).map((x) => split(x, '|')); if (k === '수치') p.spec = split(v, /;(?= )/).map((x) => { const j = x.indexOf('='); return [x.slice(0, j), x.slice(j + 1)]; }); if (k === '이상') p.bad.push(split(v, '|')); if (k === '질문') p.q = split(v, '|'); if (k === '꼬리') p.q2 = split(v, '|'); if (k === '연결') p.rel = split(v, ';').map((x) => { const j = x.indexOf(' '); return [x.slice(0, j), x.slice(j + 1)]; }); });
  return p;
});
const LIB = { IRI, M, N_, OPEN, P2, PI, T3, V3, at, back, bellows, bodyWall, bolts, box, cells, cg, chipTex, circ, circle, clamp, crease, cyl, deg, extr, fa, face, fc, flat, fp, fr, ft, grain, grp, inst, lay, lift, mat, mesh, mv, once, phys, pipe, plate, polar, poly, pumpBody, radial, rev, ring, rnd, rrect, tex, turned, waferDisc, waferTex };
function add(make) { const L = make(LIB); for (const id in L) { const x = L[id], o = x.o; o.id = id; o.parts = parse(x.text); OBJ[id] = o; MODEL[id] = x.model; FLOW[id] = x.flow; for (const k in x.fig) F[id + '/' + k] = x.fig[k]; } }

// 작동 움직임(mv)과 보충 설명. p = { 부품: [깊이 읽기, '항목=값; …', '점검; …'] }, run = 단계별 보충 글, bad = 고장 사례 추가
function more(data) {
  for (const id in data) {
    const o = OBJ[id], x = data[id]; if (!o) continue;
    if (x.mv) o.mv = x.mv; if (x.rv) o.rv = x.rv; if (x.run) o.deep = x.run; if (x.bad) o.bad.push(...x.bad);
    for (const k in x.p || {}) { const p = o.parts.find((q) => q.id === k); if (!p) continue; const [deep, spec, chk] = x.p[k]; p.deep = deep; if (spec) p.spec = p.spec.concat(split(spec, /;(?= )/).map((t) => { const j = t.indexOf('='); return [t.slice(0, j), t.slice(j + 1)]; })); if (chk) p.chk = split(chk, /;(?= )/); }
  }
}

const E = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), $ = (s) => room.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, lite = !!window.PARTS_LITE;
const load = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch (e) { return v; } };
const seen = new Set(load('semiParts', [])), saveSeen = () => { try { localStorage.setItem('semiParts', JSON.stringify([...seen])); } catch (e) {} };
let api = null, home = null, room = null, query = '', cat = '전체';
const stubOf = (id) => STUB.find((s) => s.ids.includes(id)), isOpen = (s) => s.id === FREE || api.can(s.id);
const seenN = (s) => [...seen].filter((k) => s.ids.includes(k.split('/')[0])).length;
const LOCK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

// ───────── 목록
function shelf() {
  if (!home) return; const cats = ['전체', ...new Set(STUB.map((s) => s.cat))];
  if (!home.firstChild) { home.innerHTML = '<input class="bh-q" type="search" placeholder="부품 이름 검색 (예: 포커스 링)" aria-label="부품 이름 검색" autocomplete="off"><div class="bh-hits"></div><div class="bh-cats"></div><div class="bh-grid"></div>'; home.querySelector('.bh-q').oninput = (e) => { query = e.target.value; search(); }; home.querySelector('.bh-q').onfocus = () => { STUB.filter((s) => isOpen(s) && !OBJ[s.id]).forEach((s) => api.load(s.id).then(search, () => {})); }; }
  home.querySelector('.bh-cats').innerHTML = cats.map((c) => `<button type="button" aria-pressed="${c === cat}" data-c="${c}">${c}</button>`).join('');
  home.querySelector('.bh-grid').innerHTML = STUB.filter((s) => cat === '전체' || s.cat === cat).map((s) => { const n = seenN(s), ok = isOpen(s), free = s.id === FREE; return `<button type="button" class="bh-it${free ? ' big' : ''}" data-o="${s.id}"><span class="ph"><img alt="" src="${api.base}img/${s.id}.webp" loading="lazy" decoding="async" width="1000" height="900">${ok ? '' : `<i class="lk">${LOCK}</i>`}</span><span class="tx"><b>${E(s.n)}</b><span>${E(s.one)}</span><small>${n ? `<em>${n}/${s.parts} 확인</em>` : free && !api.pass() ? '<em>무료 맛보기</em>' : `부품 ${s.parts}개`}</small></span></button>`; }).join('');
  search();
}
function search() {
  const box = home && home.querySelector('.bh-hits'); if (!box) return; const f = (x) => x.toLowerCase().replace(/\s/g, ''), q = f(query); if (!q) { box.innerHTML = ''; return; }
  const L = Object.values(OBJ).flatMap((o) => o.parts.filter((p) => f(p.n + p.m).includes(q)).map((p) => [o, p])), T2 = STUB.filter((s) => f(s.n).includes(q)), no = STUB.filter((s) => !isOpen(s)).length;
  box.innerHTML = T2.map((s) => `<button type="button" data-o="${s.id}"><b>${E(s.n)}</b><span>${E(s.cat)}</span></button>`).join('') + L.slice(0, 7).map(([o, p]) => `<button type="button" data-o="${o.id}" data-p="${p.id}"><b>${E(p.n)}</b><span>${E(o.parent ? OBJ[o.parent].n + ' › ' + o.n : o.n)}</span></button>`).join('') + (no ? `<p>이용권 항목 ${no}종의 부품은 검색에서 빠짐</p>` : L.length + T2.length ? '' : '<p>일치하는 부품 없음</p>');
}
const homeClick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { cat = b.dataset.c; shelf(); } else if (b.dataset.o) api.go(b.dataset.o, b.dataset.p); };

// ───────── 3D
let St = null, cur = null, tab = 's', mode = 'fit', sel = null, step = 0, bad = 0, e = 0, eTo = 0, az = 0, el = 0, azT = 0, elT = 0, zoom = 1, pan = V3(), C = null, G = null, still = 0, umode = null, tl = 0, cutK = 0, cutV = 0, eV = 0, dirty = true, flow = null, plasma = null, guide = null, dprK = 1, full = true, pop = 0;
const isDark = () => document.documentElement.classList.contains('dark');
let cv = null; const cut = new T3.Plane(V3(0, 0, -1), 0), INK = 0x26364a;
function boot() { if (St) return true; try { St = Studio(cv, lite ? 0 : 4); } catch (err) { St = null; return false; } St.planes = [cut]; const t = tex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(38,54,74,.95)'); g.addColorStop(.45, 'rgba(38,54,74,.5)'); g.addColorStop(1, 'rgba(38,54,74,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }); St.floor.material = new T3.MeshBasicMaterial({ map: t, transparent: true, opacity: .3, depthWrite: false }); return true; }
function build(o) {
  const raw = MODEL[o.id](), g = new T3.Group(), parts = {}, dk = isDark(), bg = new T3.Color(dk ? 0x59648c : 0xf1f3fd), gA = phys({ color: bg, roughness: .95 }), gB = phys({ color: bg, roughness: .9, transparent: true, opacity: .16, depthWrite: false }), gC = phys({ color: bg.clone().multiplyScalar(.9), roughness: .9, transparent: true, opacity: .3, depthWrite: false }), mats = [gA, gB, gC];
  for (const p of o.parts) {
    const h = raw[p.id], ms = [], cs = []; h.traverse((m) => { if (!m.isMesh) return; m.userData.pid = p.id; ms.push([m, m.material]); mats.push(m.material); });
    ms.forEach(([m, k]) => { if (m.isInstancedMesh || m.userData.decal) return; const col = k.color.clone().multiplyScalar(k.metalness > .5 ? .86 : .96), c = new T3.Mesh(m.geometry, new T3.MeshBasicMaterial({ color: col, side: T3.BackSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -120 })); c.raycast = () => {}; c.visible = false; c.userData.col = col; cs.push(c); mats.push(c.material); });
    let i = 0; ms.forEach(([m]) => { if (!m.isInstancedMesh && !m.userData.decal) m.add(cs[i++]); });
    h.children.forEach((c) => { Object.assign(c.userData, { p0: c.position.clone(), q0: c.quaternion.clone(), s0: c.scale.clone(), own: p.id }); }); h.userData.own = p.id; const home = V3(...p.d); parts[p.id] = { p, h, ms, cs, home, e: 0, ev: 0, w: 8 - Math.min(2.6, home.length() * .35) }; g.add(h);
  }
  mats.forEach((m) => { m.clipShadows = true; m.clippingPlanes = [cut]; }); return { o, g, parts, gA, gB, gC, mats, bg, capBg: bg.clone().multiplyScalar(.8), dk, act: new Map(), far: 10 };
}
// ── 움직임: 부품(또는 부품 속 몇 번째 조각)마다 목표 자세를 두고 부드럽게 따라간다
// 키 'part' 또는 'part:0-3,5'. 값 [x,y,z] 는 고정 자세, { k: [[x,y,z, sx,sy,sz, 각도]…], d: 구간 초, once, spin, swing, T, ax, at }
const REST = [0, 0, 0, 1, 1, 1, 0], AXIS = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) }, RQ = new T3.Quaternion(), RV = V3();
const full7 = (a) => REST.map((d, i) => (a[i] ?? d)), ease = (u) => u * u * (3 - 2 * u);
function targetOf(sp, t) {
  if (!sp) return REST;
  if (Array.isArray(sp)) return full7(sp);
  let v = REST;
  if (sp.k) { const n = sp.k.length, d = sp.d || 1; let i, u; if (n < 2) { i = 0; u = 0; } else if (sp.once) { i = Math.min(n - 2, Math.floor(t / d)); u = clamp(t / d - i, 0, 1); } else { i = Math.floor(t / d) % n; u = (t / d) % 1; } const a = full7(sp.k[i]), b = full7(sp.k[sp.once ? Math.min(n - 1, i + 1) : (i + 1) % n]); v = a.map((q, j) => q + (b[j] - q) * ease(u)); }
  if (sp.swing) { v = full7(v); v[6] += sp.swing * Math.sin(t / (sp.T || 3) * PI * 2); }
  return v;
}
function spring(x, v, to, w, dt) { const ex = Math.exp(-w * dt), d = x - to, tmp = (v + w * d) * dt; v = (v - w * tmp) * ex; x = to + (d + tmp) * ex; if (Math.abs(x - to) < .0015 && Math.abs(v) < .01) return [to, 0, false]; return [x, v, true]; }
const picks = (M, key) => { const [pid, ids] = key.split(':'), q = M.parts[pid]; if (!q) return []; if (!ids) return [q.h]; return ids.split(',').flatMap((r) => { const [a, b] = r.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => q.h.children[a + i]); }).filter(Boolean); };
// 지금 보이는 장면의 움직임 목록
function specNow() { const o = cur.o, out = Object.assign({}, tab === 'r' && o.mv ? o.mv[step] : null); if (spin) for (const k in o.spin) if (!out[k]) out[k] = { spin: o.spin[k] }; return out; }
function actor(key) { let a = cur.act.get(key); if (!a) { a = { key, list: picks(cur, key), x: REST.slice(), v: REST.map(() => 0), ang: 0, av: 0, sp: null, cfg: {} }; cur.act.set(key, a); } return a; }
function assign() { const S = specNow(); tl = calm ? 1e4 : -.25; for (const a of cur.act.values()) a.sp = null; for (const k in S) { const a = actor(k); a.sp = S[k]; if (!Array.isArray(S[k])) a.cfg = { at: S[k].at || a.cfg.at, ax: S[k].ax || (S[k].k || S[k].swing || S[k].spin ? 'y' : a.cfg.ax) }; } }
// 분해 정도(ex)와 움직임 자세(pose)를 모형에 반영
function layout(M, ex, pose) {
  for (const i in M.parts) { const q = M.parts[i], k = ex(q); q.h.position.copy(q.home).multiplyScalar(k); q.h.quaternion.identity(); q.h.scale.set(1, 1, 1); q.h.children.forEach((c) => { const u = c.userData; c.position.copy(u.p0); if (u.v) c.position.addScaledVector(u.v, k); c.quaternion.copy(u.q0); c.scale.copy(u.s0); }); }
  for (const a of M.act.values()) {
    const v = pose(a); if (!v) continue; const ax = AXIS[a.cfg.ax || 'y'], at = a.cfg.at || [0, 0, 0], ang = v[6] + v.spin;
    RQ.setFromAxisAngle(ax, ang);
    for (const ob of a.list) { const p = ob.position, part = M.parts[ob.userData.own], base = part ? RV.copy(part.home).multiplyScalar(ex(part)) : RV.set(0, 0, 0); p.sub(base); p.set((p.x - at[0]) * v[3], (p.y - at[1]) * v[4], (p.z - at[2]) * v[5]).applyQuaternion(RQ); p.x += at[0] + v[0]; p.y += at[1] + v[1]; p.z += at[2] + v[2]; p.add(base); ob.quaternion.premultiply(RQ); ob.scale.set(ob.scale.x * v[3], ob.scale.y * v[4], ob.scale.z * v[5]); const gone = v[3] * v[4] * v[5] < .002; if (gone) { ob.visible = false; ob.userData.off = 1; } else if (ob.userData.off) { ob.visible = true; ob.userData.off = 0; } }
  }
  M.g.updateMatrixWorld(true);
}
const poseNow = (a) => Object.assign(a.x.slice(), { spin: a.ang });
const apply = () => layout(cur, (q) => q.e, poseNow);
function motion(dt) { // 한 프레임 진행. 달라진 것이 있으면 true
  let moved = false; tl += dt; const t = Math.max(0, tl);
  { let m; [e, eV, m] = calm ? [eTo, 0, e !== eTo] : spring(e, eV, eTo, 6.5, dt); moved = moved || m; }
  for (const i in cur.parts) { const q = cur.parts[i]; if (q.e === eTo && !q.ev) continue; [q.e, q.ev] = calm ? [eTo, 0] : spring(q.e, q.ev, eTo, q.w, dt); moved = true; }
  for (const a of cur.act.values()) {
    const to = targetOf(a.sp, t);
    for (let i = 0; i < 7; i++) { if (a.x[i] === to[i] && !a.v[i]) continue; if (calm) { a.x[i] = to[i]; a.v[i] = 0; } else [a.x[i], a.v[i]] = spring(a.x[i], a.v[i], to[i], 9, dt); moved = true; }
    const rate = !calm && a.sp && a.sp.spin;
    if (rate) { a.av += (rate - a.av) * (1 - Math.exp(-dt * 3)); a.ang += a.av * dt; moved = true; }
    else if (a.ang || a.av) { const turn = PI * 2, home = Math.round((a.ang + a.av * .35) / turn) * turn; [a.ang, a.av] = spring(a.ang, a.av, home, 5, dt); if (a.ang === home) a.ang = 0; moved = true; }
  }
  { const to = mode === 'cut' ? 1 : 0; if (cutK !== to || cutV) { let m; [cutK, cutV, m] = calm ? [to, 0, true] : spring(cutK, cutV, to, 5.5, dt); moved = true; cutAt(); if (!cutK) caps(); } }
  return moved;
}
const cutAt = () => { cut.constant = cutK > .002 ? cur.far + (cur.o.cz + .001 - cur.far) * cutK : 1e4; };
const caps = () => { const H = hi(), on = mode === 'cut' || cutK > .002; for (const k in cur.parts) { const q = cur.parts[k]; q.cs.forEach((c) => { c.visible = on; c.material.color.copy(!H || H.includes(k) ? c.userData.col : cur.capBg); }); } };
const boxOf = (h) => { const b = new T3.Box3(), t = new T3.Box3(); h.updateMatrixWorld(true); h.traverse((c) => { if (!c.isMesh || c.userData.col) return; const g = c.isInstancedMesh ? c : c.geometry; if (!g.boundingBox) g.computeBoundingBox(); b.union(t.copy(g.boundingBox).applyMatrix4(c.matrixWorld)); }); return b; };
const dirOf = (a, t) => V3(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t));
function fit(boxes, a, t, asp, pad) {
  const b = new T3.Box3(); boxes.forEach((x) => b.union(x)); const c = b.getCenter(V3()), f = dirOf(a, t), r = V3(Math.cos(a), 0, -Math.sin(a)), u = f.clone().cross(r), k = Math.tan(St.cam.fov * PI / 360); let m = [1e9, -1e9, 1e9, -1e9, -1e9];
  boxes.forEach((q) => { for (let i = 0; i < 8; i++) { const p = V3(i & 1 ? q.max.x : q.min.x, i & 2 ? q.max.y : q.min.y, i & 4 ? q.max.z : q.min.z).sub(c), x = p.dot(r), y = p.dot(u); m = [Math.min(m[0], x), Math.max(m[1], x), Math.min(m[2], y), Math.max(m[3], y), Math.max(m[4], p.dot(f))]; } });
  return { d: m[4] + Math.max((m[1] - m[0]) / 2 * pad / (k * asp), (m[3] - m[2]) / 2 * pad / k), c: c.addScaledVector(r, (m[0] + m[1]) / 2).addScaledVector(u, (m[2] + m[3]) / 2) };
}
const symptom = () => (mini && (mini.ext.parts || (cur.o.sym && cur.o.sym[mini.ext.th]) || [])[bad]) || null;   // 글 속 창의 사례별 의심 부품. [] 는 장비 밖 원인
const hi = () => (tab === 's' ? (sel ? [sel] : null) : tab === 'r' ? cur.o.run[step][2] : tab === 'b' ? [cur.o.bad[bad][1]] : tab === 'm' ? symptom() && symptom().filter((i) => cur.parts[i]) : null);
function goal() { // 화면 상태에 맞는 카메라 자리
  const o = cur.o, k = eTo, asp = St.cam.aspect, narrow = cv.clientWidth < 620, all = {};
  const take = () => { for (const i in cur.parts) { const b = boxOf(cur.parts[i].h); all[i] ? all[i].union(b) : (all[i] = b); } };
  // 작동 탭은 모든 단계의 자세를 합쳐 잡아, 단계를 넘길 때 화면이 흔들리지 않게 한다
  const scenes = tab === 'r' && o.mv ? o.mv.map((m) => m || {}) : [specNow()];
  for (const S of scenes) { for (const key in S) { const a = actor(key), sp = S[key]; if (!Array.isArray(sp)) a.cfg = { at: sp.at || a.cfg.at, ax: sp.ax || a.cfg.ax }; } const n = Math.max(1, ...Object.values(S).map((sp) => (sp.k ? sp.k.length : 1))); for (let f = 0; f < n; f++) { layout(cur, () => k, (a) => { const sp = S[a.key]; if (!sp) return null; const v = Array.isArray(sp) ? full7(sp) : sp.k ? full7(sp.k[Math.min(f, sp.k.length - 1)]) : REST.slice(); return Object.assign(v, { spin: 0 }); }); take(); } }
  const boxes = Object.values(all); let far = 0; boxes.forEach((b) => { far = Math.max(far, b.max.z); }); cur.far = far + .3; if (mode === 'cut') boxes.forEach((b) => { if (b.min.z < o.cz) b.max.z = Math.min(b.max.z, o.cz); });
  const names = tab === 's' && (k > .5 || mode === 'cut'), q = fit(boxes, azT, elT, asp, names ? (narrow ? (mode === 'cut' ? 1.62 : 1.42) : 1.24) : 1.16);
  const wb = new T3.Box3(); boxes.forEach((b) => wb.union(b)); if (mode === 'cut') wb.max.z = Math.max(wb.max.z, o.cz); apply(); cutAt(); G = { ...q, box: wb, foot: boxOf(cur.g) }; if (!C || calm) C = { d: q.d, c: q.c.clone(), dv: 0, cv: V3() }; St.frameOn(wb); const s = wb.getSize(V3()); St.floor.scale.set(Math.max(s.x, 6) * 1.25, 1, Math.max(s.z, 6) * 1.25); St.floor.position.y = wb.min.y - s.length() * .1; dirty = true;
}
function paint() { // 고른 부품만 실제 재질, 나머지는 선화
  const H = hi(), ghost = mode === 'fit' ? cur.gC : null; St.gl.localClippingEnabled = true; cutAt();   // 조립 상태에서는 나머지를 비쳐 보이게 해서 안쪽 부품도 드러난다
  for (const k in cur.parts) { const q = cur.parts[k], on = !H || H.includes(k); q.ms.forEach(([m, mt]) => { m.material = on ? mt : ghost || (mt.transparent ? cur.gB : cur.gA); if (H && on) m.layers.enable(3); else m.layers.disable(3); m.castShadow = !m.userData.decal && (on || (!ghost && !mt.transparent)); if (m.userData.decal) m.visible = on; }); }
  caps(); St.mark(!!H, tab === 'b' || tab === 'm' ? 0xe11d48 : cur.dk ? 0xa5b4fc : 0x4f46e5); pop = H && !calm ? 1 : 0; if (plasma) plasma.visible = false; dirty = true;
}
function guides() { if (guide) { St.scene.remove(guide); guide.geometry.dispose(); } guide = null; if (e < .03 || (hi() && tab !== 's') || mode === 'cut') return; const p = []; for (const k in cur.parts) { const q = cur.parts[k]; if (q.home.lengthSq() < .5) continue; const c = q.c0 || (q.c0 = boxOf(q.h).getCenter(V3()).addScaledVector(q.home, -q.e)); p.push(c.clone(), c.clone().addScaledVector(q.home, q.e)); } if (!p.length) return; guide = new T3.LineSegments(new T3.BufferGeometry().setFromPoints(p), new T3.LineDashedMaterial({ color: cur.dk ? 0xc7d0f5 : INK, transparent: true, opacity: .55, dashSize: .22, gapSize: .2 })); guide.computeLineDistances(); guide.layers.set(2); guide.raycast = () => {}; St.scene.add(guide); }

// 입자. FLOW[id][번호]() = [색, 점 목록, 수, 속도]
let spin = false, fading = [], fadeIn = 0; const dot = new T3.SphereGeometry(1, 12, 10);
function setFlow(n) {
  if (flow) { fading.push(flow); flow = null; } if (plasma) { St.scene.remove(plasma); plasma = null; } fadeIn = calm ? 1 : 0; spin = n != null && n !== -1; if (!spin) return; const rad = cur.o.dot || .1, pl = cur.o.plasma;
  if (n >= 0) { const g = new T3.Group(); flow = { g, t: 0, k: fadeIn, r: FLOW[cur.o.id][n]().map(([c, pts, k, v], j) => { const m = new T3.InstancedMesh(dot, new T3.MeshBasicMaterial({ color: c }), k); m.frustumCulled = false; m.raycast = () => {}; m.layers.set(2); g.add(m); return { s: new T3.CatmullRomCurve3(pts.map((p) => V3(...p)), false, 'catmullrom', .12).getSpacedPoints(160), m, n: k, v, o: (j * .618) % 1, rad }; }) }; St.scene.add(g); }
  if (pl && (n === -2 || n === pl[3])) { const t = tex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.78, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }); plasma = new T3.Group(); for (let i = 0; i < 14; i++) { const u = i / 13, m = new T3.Mesh(new T3.CircleGeometry(pl[2], 64).rotateX(-PI / 2), new T3.MeshBasicMaterial({ map: t, color: 0x8a5cf0, transparent: true, opacity: .13 * Math.sin(PI * (.12 + .76 * u)), depthWrite: false, side: T3.DoubleSide, clippingPlanes: [cut] })); m.position.y = pl[0] + u * (pl[1] - pl[0]); m.raycast = () => {}; m.layers.set(2); plasma.add(m); } St.scene.add(plasma); }
}
const M4 = new T3.Matrix4(), QI = new T3.Quaternion(), S1 = V3();
const killFlow = (f) => { St.scene.remove(f.g); f.r.forEach((r) => { r.m.material.dispose(); r.m.dispose(); }); };
function tick(flow, dt) { flow.t += calm ? 0 : dt; for (const r of flow.r) { for (let i = 0; i < r.n; i++) { const u = (r.o + i / r.n + flow.t * r.v) % 1, x = u * 160, a = Math.floor(x), p = r.s[a].clone().lerp(r.s[Math.min(160, a + 1)], x - a); r.m.setMatrixAt(i, M4.compose(p, QI, S1.setScalar(r.rad * flow.k * Math.min(1, u * 10, (1 - u) * 10)))); } r.m.instanceMatrix.needsUpdate = true; } }

// ───────── 이름표
const tv = V3(), im = new T3.Matrix4();
const spots = (q) => q.sp || (q.sp = q.ms.filter(([m]) => !m.userData.decal).flatMap(([c]) => { const at = c.geometry.attributes.position, n = c.isInstancedMesh ? c.count : at.count, st = Math.max(1, Math.ceil(n / 50)), l = []; for (let i = 0; i < n; i += st) { const p = V3(); if (c.isInstancedMesh) { c.getMatrixAt(i, im); p.setFromMatrixPosition(im); } else p.fromBufferAttribute(at, i); l.push([c, p]); } return l; }));
const edge = (q, r, w, h) => { let bx = r ? -1e9 : 1e9, by = 0; for (const [c, p] of spots(q)) { tv.copy(p).applyMatrix4(c.matrixWorld); if (mode === 'cut' && tv.z > cur.o.cz + .05) continue; tv.project(St.cam); const x = (tv.x + 1) / 2 * w; if (r ? x > bx : x < bx) { bx = x; by = (1 - tv.y) / 2 * h; } } return [bx, by]; };
function tags() {
  const bx = $('.bh-tags'), sv = $('.bh-lines'), w = cv.clientWidth, h = cv.clientHeight, H = hi(), ids = tab === 's' ? (e > .5 || mode === 'cut' ? cur.o.parts.map((p) => p.id) : sel ? [sel] : []) : (H || []); const key = cur.o.id + ids.join();
  if (bx.dataset.k !== key) { bx.dataset.k = key; bx.innerHTML = ids.map((i) => `<button type="button" tabindex="-1" data-p="${i}">${E(cur.parts[i].p.n)}</button>`).join(''); } if (!ids.length) { sv.innerHTML = ''; return; } [...bx.children].forEach((b) => { const v = String(!!H && H.includes(b.dataset.p)); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
  const L = ids.map((id, i) => { const q = cur.parts[id], a = edge(q, 0, w, h), b = edge(q, 1, w, h); return { q, id, b: bx.children[i], x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, a, z: b, w: bx.children[i].offsetWidth }; }).filter((l) => { const ok = Math.abs(l.a[0]) < 1e8; l.b.hidden = !ok; return ok; }), s = [...L].sort((a, b) => a.x - b.x), n = Math.ceil(s.length / 2); let left = s.slice(0, n), right = s.slice(n);
  if (s.length > 1 && s[s.length - 1].x - s[0].x < w * .16) { const v = [...L].sort((a, b) => a.y - b.y); left = v.filter((_, i) => i % 2); right = v.filter((_, i) => !(i % 2)); } if (s.length === 1) { left = []; right = s; }
  let d = ''; [[left, 0], [right, 1]].forEach(([g, r]) => { g.forEach((l) => { [l.x, l.y] = r ? l.z : l.a; }); g.sort((a, b) => a.y - b.y); const gap = 35, y1 = h - (tab === 's' ? 92 : 38); let y = 8; g.forEach((l) => { l.t = Math.max(y, Math.min(l.y - 13, y1)); y = l.t + gap; }); for (let i = g.length - 1; i >= 0; i--) { const m = y1 - (g.length - 1 - i) * gap; if (g[i].t > m) g[i].t = m; }
    g.forEach((l) => { const x = r ? w - l.w - 8 : 8, ax = r ? x : x + l.w, sl = H && H.includes(l.id) ? ' class="on"' : ''; l.b.style.transform = `translate(${x}px,${l.t}px)`; if (r ? l.x > ax : l.x < ax) return; const mx = r ? ax - 10 : ax + 10; d += `<path${sl} d="M${ax} ${l.t + 15}H${mx}L${l.x.toFixed(1)} ${l.y.toFixed(1)}"/><circle${sl} cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="${sl ? 3.4 : 2}"/>`; }); }); sv.innerHTML = d;
}

// ───────── 화면 전환
let lockS = null;
function drop() { if (!cur) return; setFlow(null); fading.forEach(killFlow); fading = []; if (guide) { St.scene.remove(guide); guide = null; } St.scene.remove(cur.g); cur.g.traverse((m) => m.geometry?.dispose()); cur.mats.forEach((m) => m.dispose()); cur = null; G = null; }
function msg(t, retry) { if (mini) $('.bh-cue').innerHTML = `<p>${E(t)}</p>`; $('.bh-tabs').innerHTML = ''; $('.bh-mode').hidden = true; $('.bh-panel').innerHTML = `<p class="f">${E(t)}</p>${retry ? '<div class="nx"><button type="button" class="pri" data-a="retry">다시 불러오기</button></div>' : ''}`; }
// 물건 열기. 잠긴 물건은 그림과 이용권 안내만 보여 준다
let want = null;
function enter(id, p) {
  const s = stubOf(id); if (!s) return api.go(''); want = [id, p]; drop(); lockS = null; $('.bh-tags').innerHTML = ''; $('.bh-tags').dataset.k = ''; $('.bh-lines').innerHTML = ''; $('.bh-hint').hidden = true; $('.bh-lock-img').hidden = true; $('canvas').style.visibility = 'hidden'; $('.bh-panel').scrollTop = 0;
  if (!isOpen(s)) { lockS = s; $('.bh-lock-img').src = `${api.base}img/${s.id}.webp`; $('.bh-lock-img').hidden = false; $('.bh-mode').hidden = true; $('.bh-tabs').innerHTML = ''; crumb(); lockCard(); return; }
  crumb();
  if (!OBJ[id]) { msg('모델을 불러오는 중'); api.load(s.id).then(() => { if (want && want[0] === id) { if (OBJ[id]) enter(id, p); else api.go(s.id); } }, () => { if (want && want[0] === id) msg('모델을 불러오지 못함. 인터넷 연결 확인 후 다시 시도', true); }); return; }
  const o = OBJ[id]; if (!boot()) { msg('이 브라우저에서는 3D 화면을 그릴 수 없음. 다른 브라우저에서 열기'); return; }
  cur = build(o); St.scene.add(cur.g); tab = 's'; sel = null; step = bad = 0; zoom = 1; pan.set(0, 0, 0); [az, el] = [azT, elT] = o.view; C = null; e = eTo = eV = 0; cutK = cutV = 0; umode = null; mode = 'fit'; size(); $('canvas').style.visibility = '';
  if (mini) return cue();
  setMode(homeView()); if (p && cur.parts[p]) pick(p); else { sync(); hint('이름이나 부품을 누르면 설명'); }
}
function crumb() { const l = []; if (cur || OBJ[want[0]]) for (let o = OBJ[want[0]]; o; o = OBJ[o.parent]) l.unshift(o); else l.push(stubOf(want[0])); $('.bh-crumb').innerHTML = l.map((o, i) => (i < l.length - 1 ? `<button type="button" data-o="${o.id}">${E(o.n)}</button><i>›</i>` : `<span>${E(o.n)}</span>`)).join(''); }
const onBack = () => { if (cur && sel && tab === 's') { sel = null; api.mark(''); sync(); } else api.up(cur && cur.o.parent ? cur.o.parent : ''); };
let ht; const hint = (s) => { const h = $('.bh-hint'); h.textContent = s; h.hidden = false; clearTimeout(ht); ht = setTimeout(() => { h.hidden = true; }, 3200); };
// 화면 전환 원칙: 조립·분해·단면은 사용자가 고른 대로 두고, 작동·고장에서는 흩뜨리지 않은 한 가지 보기로 고정한다
const workView = () => cur.o.rv || (cur.o.noCut ? 'fit' : cur.o.start === 'cut' || cur.o.run.some((r) => r[3] === 'cut') ? 'cut' : 'fit');
const homeView = () => umode || cur.o.start || 'open';
function setMode(m) {
  const changed = m !== mode; mode = m; eTo = m === 'open' ? 1 : 0; if (calm) { e = eTo; cutK = m === 'cut' ? 1 : 0; for (const k in cur.parts) cur.parts[k].e = e; }
  if (changed) { const v = cur.o.view; [azT, elT] = m === 'cut' ? [Math.min(v[0], .5), clamp(v[1], .3, .42)] : v; zoom = 1; pan.set(0, 0, 0); }
}
function sync(top = true) { setFlow(tab === 'r' ? cur.o.run[step][4] : null); assign(); paint(); goal(); segs(); panel(); if (top) $('.bh-panel').scrollTop = 0; }
function pick(id) { if (mini && mini.cue[0] !== 's') return; sel = id; seen.add(cur.o.id + '/' + id); saveSeen(); api.mark(id); sync(); }
function segs() { const m = [['fit', '조립'], ['open', '분해'], ['cut', '단면']].filter(([k]) => k !== 'cut' || !cur.o.noCut); $('.bh-mode').hidden = tab !== 's'; $('.bh-mode').innerHTML = m.map(([k, n]) => `<button type="button" data-m="${k}" aria-pressed="${k === mode}">${n}</button>`).join(''); }
const modeClick = (ev) => { const m = ev.target.closest('button')?.dataset.m; if (!m) return; umode = m; if (sel && m === 'fit') { sel = null; api.mark(''); } setMode(m); sync(false); };
const tabClick = (ev) => { const t = ev.target.closest('button')?.dataset.t; if (t) toTab(t); };
function toTab(t) { tab = t; sel = null; api.mark(''); if (t === 'r') runStep(0); else if (t === 'b') badCase(0); else { if (t === 's') setMode(homeView()); sync(); } }
function runStep(i) { tab = 'r'; step = i; setMode(workView()); sync(); }
function badCase(i) { tab = 'b'; bad = i; setMode(workView()); sync(); }

// ───────── 설명
const list = (a) => `<ol class="how">${a.map(([t, x]) => `<li><b>${E(t)}</b><p>${E(x)}</p></li>`).join('')}</ol>`;
const qa = (q, a, c = '') => `<details class="qa ${c}"><summary>${E(q)}</summary><p>${E(a)}</p></details>`;
// 같은 주제의 이론 글과 장비 체험
const links = (o) => { const th = (o.th || []).map((i) => [i, api.title(i)]).filter((x) => x[1]), lb = o.lab && api.labTitle(o.lab); return th.length || lb ? `<h3>이어서 보기</h3><div class="rel">${th.map(([i, t]) => `<button type="button" data-th="${i}"><b>${E(t)}</b><span>이론</span></button>`).join('')}${lb ? `<button type="button" data-lab="${o.lab}"><b>${E(lb)}</b><span>직접 조작</span></button>` : ''}</div>` : ''; };
function lockCard() { const s = lockS; $('.bh-panel').innerHTML = `<div class="lock"><h2>${E(s.n)}</h2><p>${E(s.one)}</p><dl class="toc"><div><dt>구조</dt><dd>부품 ${s.parts}개${s.sub ? ', 내부까지 분해' : ''}</dd></div><div><dt>작동</dt><dd>단계별 움직임</dd></div><div><dt>고장</dt><dd>증상별 확인 순서</dd></div><div><dt>면접</dt><dd>질문 ${s.parts * 2}개와 답</dd></div></dl>${api.wait() ? '<p class="f">이용권 확인 중</p>' : `${api.price()}<button type="button" class="pri" data-a="buy">이용권 보기</button>${api.user() ? '' : '<button type="button" class="alt" data-a="login">이용권이 있으면 로그인</button>'}<button type="button" class="alt" data-a="free">무료 맛보기: 식각 챔버</button>`}</div>`; }
let figV = 0;
function figHTML(k) { const f = F[k]; if (!f) return ''; figV = f.range ? f.range[2] : f.at || 0; const r = f.d(figV); return `<section class="fig" data-k="${k}"><h3>${E(f.t)}</h3><svg viewBox="0 0 340 192" role="img" aria-label="${E(f.t)} 개념도">${r[0]}</svg><p class="cap">${E(r[1])}</p>${f.range ? `<label class="rg"><span>${f.range[0]}</span><input class="figr" type="range" min="0" max="100" value="${figV}" aria-label="${E(f.t)}"><span>${f.range[1]}</span></label>` : `<div class="seg">${f.seg.map((s, i) => `<button type="button" data-f="${i}" aria-pressed="${i === figV}">${E(s)}</button>`).join('')}</div>`}</section>`; }
function figSet(v) { const s = $('.fig'), f = F[s.dataset.k], r = f.d(v); s.querySelector('svg').innerHTML = r[0]; s.querySelector('.cap').textContent = r[1]; s.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.f === v)); }
function panel() {
  if (mini) return miniPanel();
  const o = cur.o, T = [['s', '구조'], ['r', '작동'], ['b', '고장'], ['q', '면접']]; $('.bh-tabs').innerHTML = T.map(([k, n]) => `<button type="button" data-t="${k}" aria-pressed="${k === tab}">${n}</button>`).join(''); segs(); let h = '';
  if (tab === 's' && sel) {
    const p = cur.parts[sel].p, N = o.parts.length, sub = p.sub && OBJ[p.sub], nx = o.parts[p.i + 1];
    h = `<div class="hd"><span class="no">${p.i + 1}/${N}</span><h2>${E(p.n)}</h2><p class="m">${E(p.m)}</p></div><p class="f">${E(p.f)}</p>${sub ? `<button type="button" class="in" data-go="${p.sub}"><span>${sub.parent === o.id ? '안쪽까지 분해' : `${E(sub.n)} 자세히`}</span><small>부품 ${sub.parts.length}개</small></button>` : ''}<h3>작동 원리</h3>${list(p.how)}${figHTML(o.id + '/' + sel)}${p.deep ? `<h3>깊이 읽기</h3><p class="t">${E(p.deep)}</p>` : ''}<h3>핵심 수치</h3><dl class="spec">${p.spec.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join('')}</dl><h3>재료를 고른 이유</h3><p class="t">${E(p.why)}</p>${p.chk ? `<h3>점검 항목</h3><ul class="pm">${p.chk.map((x) => `<li>${E(x)}</li>`).join('')}</ul>` : ''}<h3>이상과 대응</h3>${p.bad.map(([a, b, c]) => `<div class="bad"><b>${E(a)}</b><dl><div><dt>원인</dt><dd>${E(b)}</dd></div><div><dt>대응</dt><dd>${E(c)}</dd></div></dl></div>`).join('')}<h3>면접 질문</h3>${qa(...p.q)}${qa(...p.q2, 'sub')}<h3>함께 볼 부품</h3><div class="rel">${p.rel.map(([i, x]) => `<button type="button" data-p="${i}"><b>${E(cur.parts[i].p.n)}</b><span>${E(x)}</span></button>`).join('')}</div><div class="nx">${p.i ? `<button type="button" data-p="${o.parts[p.i - 1].id}">이전</button>` : '<button type="button" data-a="list">목록</button>'}<button type="button" class="pri" ${nx ? `data-p="${nx.id}"` : 'data-tab="r"'}>다음: ${nx ? E(nx.n) : '작동 과정'}</button></div>`;
  } else if (tab === 's') h = `<h2>${E(o.n)}</h2><p class="f">${E(o.intro)}</p><h3>부품 ${o.parts.length}개</h3><div class="pl">${o.parts.map((p) => `<button type="button" data-p="${p.id}" class="${seen.has(o.id + '/' + p.id) ? 'ok' : ''}"><i>${p.i + 1}</i><span><b>${E(p.n)}</b><small>${E(p.f)}</small></span></button>`).join('')}</div>${links(o)}<p class="note">${E(o.note)}</p>`;
  else if (tab === 'r') { const r = o.run[step]; h = `<div class="dots">${o.run.map((x, i) => `<button type="button" data-step="${i}" aria-pressed="${i === step}" aria-label="${i + 1}단계 ${E(x[0])}">${i + 1}</button>`).join('')}</div><h2>${E(r[0])}</h2><p class="f">${E(r[1])}</p>${o.deep && o.deep[step] ? `<p class="t">${E(o.deep[step])}</p>` : ''}<h3>이 단계의 부품</h3><div class="rel">${r[2].map((i) => `<button type="button" data-p="${i}"><b>${E(cur.parts[i].p.n)}</b><span>${E(cur.parts[i].p.f)}</span></button>`).join('')}</div><div class="nx">${step ? '<button type="button" data-step="' + (step - 1) + '">이전</button>' : ''}<button type="button" class="pri" ${step < o.run.length - 1 ? `data-step="${step + 1}"` : 'data-tab="b"'}>다음: ${step < o.run.length - 1 ? E(o.run[step + 1][0]) : '고장 사례'}</button></div>`; }
  else if (tab === 'b') { const b = o.bad[bad]; h = `${o.bad.length > 1 ? `<div class="cases">${o.bad.map((x, i) => `<button type="button" data-bad="${i}" aria-pressed="${i === bad}">${E(x[0])}</button>`).join('')}</div>` : ''}<h2>${E(b[0])}</h2><p class="m">의심 부품: ${E(cur.parts[b[1]].p.n)}</p><h3>생기는 이유</h3><p class="t">${E(b[2])}</p><h3>확인 순서</h3><ol class="chk">${b[3].map((x) => `<li>${E(x)}</li>`).join('')}</ol><h3>조치</h3><p class="t">${E(b[4])}</p><div class="nx"><button type="button" data-p="${b[1]}">부품 보기</button><button type="button" class="pri" ${bad < o.bad.length - 1 ? `data-bad="${bad + 1}"` : 'data-tab="q"'}>다음: ${bad < o.bad.length - 1 ? '다른 사례' : '면접 질문'}</button></div>`; }
  else h = `<h2>면접 질문 ${o.parts.length * 2}개</h2><p class="f">질문을 보고 먼저 답해 본 뒤 눌러서 확인</p>${o.parts.map((p) => `<h3>${E(p.n)}</h3>${qa(...p.q)}${qa(...p.q2, 'sub')}`).join('')}`;
  $('.bh-panel').innerHTML = h; dirty = true;
}
const panelClick = (ev) => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset; if (d.go) return api.go(d.go); if (d.th) return api.theory(d.th); if (d.lab) return api.lab(d.lab); if (d.p) { tab = 's'; return pick(d.p); } if (d.tab) return toTab(d.tab); if (d.step) return runStep(+d.step); if (d.bad) return badCase(+d.bad); if (d.f) return figSet(+d.f); if (d.a === 'list') { sel = null; api.mark(''); sync(); } if (d.a === 'free') api.go(FREE); if (d.a === 'buy') api.buy(); if (d.a === 'login') api.login(); if (d.a === 'retry') enter(...want); };

// ───────── 글 속 작은 창: 같은 보기 화면을 글 안에 넣어 쓴다. 창은 한 번에 하나만 켜진다.
// cue = ['s'] 분해해서 부품 누르기 · ['r', 단계] 작동 흐름 · ['b'] 글의 사례를 누르면 의심 부품 표시
// ext = { th: 글 id, parts: 사례별 부품(없으면 물건의 sym), sel: 펼친 사례 번호, off: 창이 떠날 때 }
let mini = null;
function cue() { const [k, i] = mini.cue; sel = null; if (k === 'r') runStep(i || 0); else { tab = k === 'b' ? 'm' : 's'; bad = k === 'b' ? mini.ext.sel : 0; setMode(k === 'b' ? workView() : 'open'); sync(); } }
function miniPanel() {
  const o = cur.o, k = mini.cue[0], box = $('.bh-cue'); let h = ''; $('.bh-mode').hidden = k !== 's';
  if (k === 's') { segs(); const p = sel && cur.parts[sel].p; h = p ? `<p><b>${E(p.n)}</b> ${E(p.f)}</p>` : '<p>부품이나 이름을 누르면 설명</p>'; }
  else if (k === 'r') h = `<div class="bh-chips">${o.run.map((r, i) => `<button type="button" data-i="${i}" aria-pressed="${i === step}">${E(r[0])}</button>`).join('')}</div><p>${E(o.run[step][1])}</p>`;
  else { const ids = symptom(); if (ids && !ids.length) h = '<p>원인이 이 장비 밖에 있는 사례</p>'; }
  const x = box.querySelector('.bh-chips')?.scrollLeft || 0; box.innerHTML = h; box.hidden = !h; if (x) box.querySelector('.bh-chips').scrollLeft = x; dirty = true;
}
const cueClick = (ev) => { const b = ev.target.closest('button'); if (b && cur && mini && mini.cue[0] === 'r') runStep(+b.dataset.i); };
function leave() { mini.holder.classList.remove('on'); if (mini.ext.off) mini.ext.off(); }
function unmini() { if (!mini) return; leave(); mini = null; drop(); want = null; lockS = null; room.classList.remove('bh-mini'); room.style.top = ''; $('.bh-cue').hidden = false; room.setAttribute('role', 'dialog'); room.hidden = true; document.body.appendChild(room); }

// ───────── 손짓
const ray = new T3.Raycaster(), PV = new T3.Vector2(), ptr = new Map(); let g0 = null;
const hit = (ev) => { const r = cv.getBoundingClientRect(); PV.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(PV, St.cam); return ray.intersectObject(cur.g, true).find((x) => mode !== 'cut' || x.point.z < cur.o.cz + .02)?.object.userData.pid; };
const up = (ev) => { if (!ptr.delete(ev.pointerId) || !cur || ptr.size) return; if (g0.m <= 6 && ev.type === 'pointerup') { const id = hit(ev); if (id && id !== sel) { tab = 's'; pick(id); } else if (sel && !id) { sel = null; api.mark(''); sync(); } } };
function size() { const s = $('.bh-stage'), w = s.clientWidth, h = s.clientHeight; if (!w || !h || !St) return; St.size(w, h, Math.min(devicePixelRatio || 1, 2) * (full ? 1 : dprK)); dirty = true; }
let last = 0, slow = 0, on = false; const run = () => { if (!on) { on = true; requestAnimationFrame(frame); } }; const MAXN = lite ? 10 : 72;
function frame(t) {
  if (mini && !room.isConnected) unmini();   // 글을 떠나면 창을 거둔다
  if (!room || room.hidden) { on = false; return; } requestAnimationFrame(frame); if (mini && !mini.seen) { last = t; return; } /* 화면 밖의 창은 그리지 않는다 */ const raw = t - last, dt = Math.min(.05, raw / 1000); last = t; if (!cur || !G || document.hidden) return; let mv = dirty; dirty = false; const k = calm ? 1 : 1 - Math.exp(-dt * 7);
  if (motion(dt)) { apply(); guides(); mv = true; } else if (mv) guides();
  // 카메라도 천천히 출발해 천천히 멈춘다
  if (Math.abs(G.d - C.d) > G.d * .001 || C.c.distanceTo(G.c) > .01) { if (calm) { C.d = G.d; C.c.copy(G.c); } else { [C.d, C.dv] = spring(C.d, C.dv, G.d, 6, dt); for (const a of ['x', 'y', 'z']) [C.c[a], C.cv[a]] = spring(C.c[a], C.cv[a], G.c[a], 6, dt); } mv = true; }
  if (Math.abs(azT - az) + Math.abs(elT - el) > .002) { az += (azT - az) * k; el += (elT - el) * k; mv = true; }
  // 입자와 플라즈마는 부품이 자리를 잡은 뒤에 켠다
  const settled = Math.abs(eTo - e) < .06 && Math.abs((mode === 'cut' ? 1 : 0) - cutK) < .06 && tl > .15; if (settled && fadeIn < 1) fadeIn = Math.min(1, fadeIn + dt * 2.2);
  for (let i = fading.length - 1; i >= 0; i--) { const f = fading[i]; f.k -= dt * 4; if (f.k <= 0) { killFlow(f); fading.splice(i, 1); } else tick(f, dt); mv = true; }
  if (flow || plasma) { if (flow) { flow.k = fadeIn; tick(flow, dt); } if (plasma) { const f = (1 + .05 * Math.sin(t / 130)) * fadeIn; plasma.children.forEach((m, i) => { m.material.opacity = .13 * Math.sin(PI * (.12 + .76 * i / 13)) * f; }); } if (!calm) mv = true; }
  if (pop > 0) { pop = Math.max(0, pop - dt * 2.6); St.wide = 1 + 1.5 * pop * pop; mv = true; }
  if (plasma) plasma.visible = true;
  if (mv) { still = 0; if (full && dprK < 1) { full = false; size(); dirty = false; } if (!lite && raw > 48 && raw < 400) { if (++slow > 14 && dprK > .55) { dprK *= .75; slow = 0; full = false; size(); } } else slow = Math.max(0, slow - 1); const c = C.c.clone().add(pan); St.cam.position.copy(dirOf(az, el)).multiplyScalar(C.d * zoom).add(c); St.cam.lookAt(c); St.cam.updateMatrixWorld(); St.draw(true); St.show(); tags(); }
  else if (!full && ++still > 6) { full = true; size(); dirty = false; const c = C.c.clone().add(pan); St.cam.position.copy(dirOf(az, el)).multiplyScalar(C.d * zoom).add(c); St.cam.lookAt(c); St.cam.updateMatrixWorld(); St.draw(true); St.show(); }
  else if (St.n < MAXN) { const n = raw < 24 ? 2 : 1; for (let i = 0; i < n; i++) St.draw(false); St.show(); }
}
// ───────── 사이트와 연결
const theme = () => { if (!cur || cur.dk === isDark()) return; if (mini) return enter(cur.o.id); const s = sel, t = tab, i = step, b = bad, m = mode; enter(cur.o.id); if (!cur) return; if (t === 's') { umode = m; setMode(m); sel = s; sync(); } else if (t === 'r') runStep(i); else if (t === 'b') badCase(b); else toTab(t); };
function build1() { // 보는 화면은 처음 열 때 한 번만 만든다
  room = document.createElement('div'); room.className = 'bh bh-room'; room.hidden = true; room.tabIndex = -1; room.setAttribute('role', 'dialog'); room.setAttribute('aria-label', '분해 도감'); room.dataset.noi18n = ''; room.dataset.noicon = '';
  room.innerHTML = '<div class="bh-bar"><button type="button" aria-label="뒤로"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><nav class="bh-crumb" aria-label="분해 단계"></nav></div><div class="bh-stage"><canvas tabindex="0" aria-label="3D 분해도. 화살표 키로 회전, 더하기와 빼기 키로 확대와 축소"></canvas><img class="bh-lock-img" alt="" hidden><svg class="bh-lines" aria-hidden="true"></svg><div class="bh-tags"></div><div class="bh-hint" hidden></div><div class="bh-mode" hidden></div></div><div class="bh-tabs"></div><section class="bh-panel" aria-live="polite"></section><div class="bh-cue"></div>';
  document.body.appendChild(room); cv = $('canvas');
  room.querySelector('.bh-bar > button').onclick = onBack; $('.bh-crumb').onclick = (ev) => { const b = ev.target.closest('button'); if (b) api.go(b.dataset.o); };
  $('.bh-tags').onclick = (ev) => { const b = ev.target.closest('button'); if (b) { tab = 's'; pick(b.dataset.p); } }; $('.bh-mode').onclick = modeClick; $('.bh-tabs').onclick = tabClick; $('.bh-panel').onclick = panelClick; $('.bh-cue').onclick = cueClick; $('.bh-panel').oninput = (ev) => { if (ev.target.className === 'figr') figSet(+ev.target.value); };
  room.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !mini) { ev.stopPropagation(); onBack(); } });
  cv.addEventListener('pointerdown', (ev) => { if (!cur) return; cv.setPointerCapture(ev.pointerId); ptr.set(ev.pointerId, [ev.clientX, ev.clientY]); g0 = ptr.size === 1 ? { m: 0 } : { m: 99 }; });
  cv.addEventListener('pointermove', (ev) => { const o = ptr.get(ev.pointerId); if (!o || !cur) return; const dx = ev.clientX - o[0], dy = ev.clientY - o[1]; g0.m += Math.abs(dx) + Math.abs(dy);
    if (ptr.size === 2) { const q = [...ptr].find(([k]) => k !== ev.pointerId)[1], a = Math.hypot(o[0] - q[0], o[1] - q[1]), b = Math.hypot(ev.clientX - q[0], ev.clientY - q[1]); if (a > 10) zoom = clamp(zoom * a / b, .25, 1.6); const k = 2 * Math.tan(St.cam.fov * PI / 360) / cv.clientHeight * C.d * zoom / 2; pan.addScaledVector(V3().setFromMatrixColumn(St.cam.matrixWorld, 0), -dx * k).addScaledVector(V3().setFromMatrixColumn(St.cam.matrixWorld, 1), dy * k); } else if (g0.m > 6) { az -= dx * .009; el = clamp(el + dy * .008, -1.2, 1.4); azT = az; elT = el; } ptr.set(ev.pointerId, [ev.clientX, ev.clientY]); dirty = true; });
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', (ev) => { if (mini && !ev.ctrlKey) return; ev.preventDefault(); zoom = clamp(zoom * Math.exp(ev.deltaY * .0012), .25, 1.6); dirty = true; }, { passive: false });
  cv.addEventListener('keydown', (ev) => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[ev.key]; if (k) { azT = az += k[0]; elT = el = clamp(el + k[1], -1.2, 1.4); } else if ('+='.includes(ev.key)) zoom = clamp(zoom * .9, .25, 1.6); else if (ev.key === '-') zoom = clamp(zoom * 1.1, .25, 1.6); else return; ev.preventDefault(); dirty = true; });
  new ResizeObserver(() => { if (cur) { size(); goal(); } }).observe($('.bh-stage')); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
window.PARTS = {
  list: STUB, add, more,
  mount(el, a) { api = a; if (home !== el) { home = el; el.classList.add('bh'); el.onclick = homeClick; } shelf(); },
  mini(holder, id, c, a, ext) { api = a; if (!room) build1(); if (mini && mini.holder === holder) return false; if (mini) leave();
    const y = holder.getBoundingClientRect().top, m = mini = { holder, cue: c, seen: true, ext: ext || {} }; room.style.top = ''; room.classList.add('bh-mini'); room.setAttribute('role', 'group'); room.hidden = false; document.body.classList.remove('bh-on'); holder.classList.add('on'); holder.insertBefore(room, holder.querySelector('.bh-art-full')); const d = holder.getBoundingClientRect().top - y; if (d) window.scrollBy(0, d);   // 위의 창이 접혀도 누른 자리는 그대로
    new IntersectionObserver((es, ob) => { if (mini !== m) return ob.disconnect(); m.seen = es[es.length - 1].isIntersecting; if (m.seen) dirty = true; }).observe(holder);
    if (cur && cur.o.id === id && !lockS) { size(); cue(); } else enter(id); run(); return true; },
  pickCase(i) { if (!mini) return; mini.ext.sel = i; if (cur && tab === 'm') { bad = i; sync(); } },
  unmini,
  show(id, p) { unmini(); if (!room) build1(); room.hidden = false; document.body.classList.add('bh-on'); if (cur && cur.o.id === id && !lockS && isOpen(stubOf(id))) { if (p && p !== sel && cur.parts[p]) { tab = 's'; pick(p); } } else enter(id, p); run(); if (!room.contains(document.activeElement)) room.focus({ preventScroll: true }); },
  hide() { unmini(); if (room && !room.hidden) { drop(); want = null; lockS = null; room.hidden = true; } document.body.classList.remove('bh-on'); },
  refresh() { shelf(); if (!room || room.hidden || !want) return; const ok = isOpen(stubOf(want[0])); if (lockS ? ok : !ok) enter(...want); else if (lockS) lockCard(); },
};
})();
