// '내 등급으로 찾기'용 cuts.bin의 각 줄에 표본 수(등록인원, 없으면 모집인원+충원, 없으면 모집인원)를 붙입니다.
// 원본 엑셀 없이, 이미 암호화된 대학별 파일(data/u/<번호>.bin)에서 같은 대학·유형·전형·모집단위·캠퍼스·학년도 줄을 찾아 씁니다.
// 사용:  PRACTICE_CODE=수업코드 node src/admission/add_sizes.js
// (원본 엑셀로 results.py부터 다시 만들면 results.py가 같은 값을 넣으므로 이 도구는 필요 없음)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..', '..'), dir = path.join(root, 'site', 'ipkyul', 'data');
const code = (process.env.PRACTICE_CODE || '').trim(); if (!code) { console.error('PRACTICE_CODE(수업 코드)를 지정하세요.'); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
const key = crypto.pbkdf2Sync(code, Buffer.from(meta.salt, 'base64'), meta.iter, 32, 'sha256');
function open(f) { const b = fs.readFileSync(f), d = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12)); d.setAuthTag(b.subarray(b.length - 16)); return JSON.parse(Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()])); }
function seal(plain) { const iv = crypto.createHmac('sha256', key).update(plain).digest().subarray(0, 12), c = crypto.createCipheriv('aes-256-gcm', key, iv); return Buffer.concat([iv, c.update(plain), c.final(), c.getAuthTag()]); }
const num = v => typeof v === 'number' ? v : (/^\d+$/.test(String(v || '').trim()) ? +String(v).trim() : null);
const size = (a, e, f) => (num(e) > 0 ? num(e) : num(a) > 0 ? num(a) + (num(f) || 0) : null);
const index = open(path.join(dir, 'index.bin')), F = index.fields, I = {}; F.forEach((f, i) => I[f] = i);
const cuts = open(path.join(dir, 'cuts.bin')); let hit = 0;
const byU = {};
cuts.rows.forEach(r => {
  const id = String(r[0] + 1).padStart(2, '0');
  if (!byU[id]) { const u = open(path.join(dir, 'u', id + '.bin')), m = new Map(); u.rows.forEach(x => m.set([x[I.t], u.tabs.n[x[I.n]], x[I.m], u.tabs.c[x[I.c]], x[I.y]].join('|'), x)); byU[id] = { u, m }; }
  const x = byU[id].m.get([r[2], cuts.l[r[3]], r[4], r[5], r[6]].join('|'));
  r.length = 9; r.push(x ? size(x[I.a], x[I.e], x[I.f]) : null); if (r[9] != null) hit++;
});
fs.writeFileSync(path.join(dir, 'cuts.bin'), seal(Buffer.from(JSON.stringify(cuts))));
console.log('표본 수를 붙인 줄', hit, '/', cuts.rows.length);
