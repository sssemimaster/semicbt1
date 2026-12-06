// 직무 성향 테스트 점검: 모든 직무가 결과로 나올 수 있는지, 한 직무에 쏠리지 않는지 확인한다.  node scripts/check_job_test.js
const F = require('../job-test/data.js'), jobs = require('../data/careers.json');
const ids = jobs.map((j) => j.id), missing = ids.filter((i) => !F.JOB[i]), extra = Object.keys(F.JOB).filter((i) => !ids.includes(i));
const N = 200000, top = {}, top3 = {}; let seed = 7;
const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
for (let i = 0; i < N; i++) {
  const r = F.score(F.Q.map((q) => rnd(q.o.length))).rank;
  top[r[0].id] = (top[r[0].id] || 0) + 1; r.slice(0, 3).forEach((x) => { top3[x.id] = (top3[x.id] || 0) + 1; });
}
const pct = (m, i) => ((m[i] || 0) / N * 100).toFixed(1);
console.log([...ids].sort((a, b) => (top[b] || 0) - (top[a] || 0)).map((i) => `${i} ${pct(top, i)}/${pct(top3, i)}`).join('  '));
const never = ids.filter((i) => !top[i]), heavy = ids.filter((i) => (top[i] || 0) / N > 0.08);
if (missing.length || extra.length || never.length || heavy.length) { console.error('문제 있음', { missing, extra, never, heavy }); process.exit(1); }
console.log('OK: 직무', ids.length, '개 모두 나올 수 있어요');
