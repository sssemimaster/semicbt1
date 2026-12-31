/* 반도체 새김 서비스 워커 — 오프라인에서도 열리게 한다.
   - 이 사이트의 파일(화면·데이터): 네트워크 우선(항상 최신), 느리거나 끊기면 저장해 둔 것을 보여 준다.
   - 내용으로 만든 10자리 버전이 붙은 파일(?v=1234567890)과 vendor/ 라이브러리: 바뀌지 않으므로 저장해 둔 것을 바로 쓴다. 숫자는 scripts/stamp_versions.py 가 맞춘다.
   - 외부 글꼴: 저장해 둔 것 우선. VERSION 의 v 뒤 숫자를 올리면 옛 저장분이 모두 지워진다(보통은 필요 없음). */
const VERSION = 'semicbt-v110-1726594699';
const SHELL = ['./', 'index.html', 'tw.css', 'vendor/marked.umd.js', 'vendor/purify.min.js', 'vendor/katex/katex.min.css', 'vendor/katex/katex.min.js', 'vendor/katex/auto-render.min.js', 'manifest.webmanifest', 'data/questions.json', 'data/interviews.json', 'data/theories.json', 'data/theory_pages.json', 'data/careers.json', 'data/majors.json', 'data/track.json', 'data/glossary.json', 'data/formulas.json', 'data/course.json', 'data/updates.json'];
const EXTERNAL = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.tailwindcss.com'];

// 스크립트는 화면이 실제로 부르는 주소(버전 숫자 포함)로 저장한다. 주소는 index.html 과 site.js 안에서 찾는다 → 두 번째 방문부터 바로 뜬다
const textOf = (c, u) => c.match(u).then((r) => (r ? r.text() : ''));
const addAll = (c, us) => Promise.all(us.map((u) => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {})));
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => addAll(c, SHELL)
    .then(() => textOf(c, 'index.html')).then((t) => { const us = t.match(/(?:site|i18n)\.js\?v=\d{10}/g) || []; return addAll(c, us).then(() => us.find((u) => u.startsWith('site'))); })
    .then((site) => (site ? textOf(c, site) : '')).then((t) => addAll(c, t.match(/(?:roadmap|formula|board)\.js\?v=\d{10}/g) || []))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const put = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {}); } return res; };

function networkFirst(req) {
  return new Promise((resolve) => {
    let done = false;
    const fallback = () => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : null));
    const t = setTimeout(() => fallback().then((hit) => { if (hit && !done) { done = true; resolve(hit); } }), 4000);
    fetch(req, { cache: 'no-cache' }).then((res) => { clearTimeout(t); if (!done) { done = true; resolve(put(req, res)); } else put(req, res); })
      .catch(() => { clearTimeout(t); if (!done) { done = true; fallback().then((hit) => resolve(hit || Response.error())); } });
  });
}
function cacheFirst(req) {
  // 저장된 응답이 '불투명(opaque)'인데 이번 요청은 CORS(SRI 검사용)면 그 저장분은 쓸 수 없어 스크립트가 막히므로, 새로 받는다.
  return caches.match(req).then((hit) => (hit && !(hit.type === 'opaque' && req.mode === 'cors')) ? hit : fetch(req).then((res) => put(req, res)));
}

// 버전이 붙은 파일: 저장분이 있으면 바로 보여 주고, 뒤에서 한 번 더 확인해 다르면 바꿔 둔다(배포 도중에 어긋난 파일을 받았어도 다음 방문에 바로잡힌다).
// 없으면 받아서 저장하고 같은 파일의 옛 버전은 지운다. 끊겼을 때는 옛 버전이라도 보여 준다
function fixedFile(e, req, url) {
  const get = () => fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then((res) => {
    if (!res || !res.ok) return res;
    const copy = res.clone();
    const save = caches.open(VERSION).then((c) => c.keys().then((ks) => Promise.all(ks.filter((k) => { const u = new URL(k.url); return u.pathname === url.pathname && u.search && u.search !== url.search; }).map((k) => c.delete(k)))).then(() => c.put(req.url, copy))).catch(() => {});
    e.waitUntil(save);
    return res;
  });
  return caches.match(req).then((hit) => {
    if (hit) { if (url.search) e.waitUntil(get().catch(() => {})); return hit; }
    return get().catch(() => caches.match(req, { ignoreSearch: true }).then((old) => old || Response.error()));
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.headers.has('range')) return;   // 영상은 조각으로 나눠 받으므로 저장하지 않고 그대로 통과
  const url = new URL(req.url);
  if (url.origin === self.location.origin && url.pathname.startsWith('/__/')) return;   // 로그인 도우미 파일은 저장하지 않고 그대로 통과
  if (url.origin === self.location.origin) { e.respondWith(/^\?v=\d{10}$/.test(url.search) || /\/vendor\//.test(url.pathname) ? fixedFile(e, req, url) : networkFirst(req)); return; }
  if (EXTERNAL.includes(url.hostname)) e.respondWith(cacheFirst(req));
});
