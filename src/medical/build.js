// 메디컬 한눈에(site/medical/)의 '입결' 탭 자료를 만듭니다.
// 대학 입결(site/ipkyul/data/)을 수업 코드로 열어 의예·치의예·한의예·약학·수의예 줄만 골라, 같은 수업 코드로 다시 잠가 site/medical/data/ 에 넣어요.
// 사용:  PRACTICE_CODE=수업코드 node src/medical/build.js      (입결을 새로 넣은 뒤 한 번 더 돌리면 됨)
// 만들어지는 파일:  data/meta.json { salt, iter } (잠그지 않음),  data/med.bin (잠금: { years, T, u, rows })
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..', '..'), src = path.join(root, 'site', 'ipkyul', 'data'), out = path.join(root, 'site', 'medical', 'data');
const code = (process.env.PRACTICE_CODE || '').trim();
if (!code) { console.error('PRACTICE_CODE(수업 코드)를 지정하세요.'); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(path.join(src, 'meta.json'), 'utf8'));
const key = crypto.pbkdf2Sync(code, Buffer.from(meta.salt, 'base64'), meta.iter, 32, 'sha256');
function open(f) {
  const b = fs.readFileSync(f), d = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12));
  d.setAuthTag(b.subarray(b.length - 16));
  return JSON.parse(Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()]).toString('utf8'));
}
function seal(plain) {   // 내용이 같으면 결과도 같도록 iv를 내용에서 만든다
  const iv = crypto.createHmac('sha256', key).update(plain).digest().subarray(0, 12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, c.update(plain), c.final(), c.getAuthTag()]);
}
// 모집단위 이름 → 계열. 약과학·한약학·제약·신약·수산생명의학·스포츠의학처럼 이름만 비슷한 곳은 뺀다.
function group(m) {
  m = m.replace(/\s+/g, '');
  if (/^(의예과|의학과|의학부)$/.test(m)) return '의';
  if (/^(치의예과|치의학과|치의학전문대학원)/.test(m)) return '치';
  if (/^(한의예과|한의학전문대학원)/.test(m)) return '한';
  if (/^(약학과|약학부|약학전공|약학계열|약학대학|미래산업약학전공)$/.test(m)) return '약';
  if (/^(수의예과|수의학과|수의과대학|수의대학)$/.test(m)) return '수';
  return '';
}
const idx = open(path.join(src, 'index.bin')), F = idx.fields, I = {}; F.forEach((f, i) => I[f] = i);
const U = [], rows = [], years = new Set();
for (const u of idx.univ) {
  const d = open(path.join(src, 'u', u.id + '.bin')), T = d.tabs; let ui = -1;
  for (const r of d.rows) {
    const g = group(r[I.m]); if (!g) continue;
    if (ui < 0) { ui = U.length; U.push(u.n); }
    years.add(r[I.y]);
    // [계열, 대학, 캠퍼스, 모집단위, 연도, 유형, 전형(묶음 이름), 전형(그해 이름), 모집, 경쟁률, 충원, 평균, 50%컷, 70%컷, 성적 기준, 비고]
    const n = T.n[r[I.n]] || '';
    rows.push([g, ui, T.c[r[I.c]] || '', r[I.m], r[I.y], r[I.t], (T.j ? T.j[r[I.j]] : '') || n, n, r[I.a], r[I.k], r[I.f], r[I.p], r[I.h], r[I.s], T.q[r[I.q]] || '', r[I.x] || '']);
  }
}
const data = { years: [...years].sort(), T: ['교과', '종합', '논술', '실기', '기타'], u: U, rows };
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify({ salt: meta.salt, iter: meta.iter }) + '\n');
fs.writeFileSync(path.join(out, 'med.bin'), seal(Buffer.from(JSON.stringify(data))));
const by = {}; rows.forEach(r => by[r[0]] = (by[r[0]] || 0) + 1);
console.log('대학', U.length, '곳, 줄', rows.length, by);
