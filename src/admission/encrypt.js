// 정리한 입결(results.py 출력)을 기출문제와 같은 수업 코드로 암호화해서 site/admission/data/ 에 넣습니다.
// 사용:  PRACTICE_CODE=수업코드 node src/admission/encrypt.js <results.py 출력 폴더>
// 키는 기출문제와 같게 만든다(site/practice/data/index.json의 salt·iter). 그래서 학생이 기출문제에서 한 번 넣은 코드로 바로 열린다.
// 만들어지는 파일
//   data/meta.json   : { salt, iter }                       (암호화하지 않음)
//   data/index.bin   : { fields, univ: [{ id, n, g, rows, years, units }] }   (암호화)
//   data/u/<id>.bin  : { name, tabs, rows }                  (암호화)
//   data/cuts.bin    : 모집단위·전형별 최근 컷(results.py의 cuts.json) (암호화)
// 암호화: PBKDF2-SHA256으로 만든 키, AES-256-GCM. 파일 = iv(12바이트) + 암호문 + 태그.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..', '..'), outDir = path.join(root, 'site', 'admission', 'data');
const inDir = process.argv[2];
const code = (process.env.PRACTICE_CODE || '').trim();
if (!code) { console.error('PRACTICE_CODE(수업 코드)를 지정하세요.'); process.exit(1); }
if (!inDir || !fs.existsSync(path.join(inDir, 'index.json'))) { console.error('results.py 출력 폴더를 주세요.'); process.exit(1); }

const pr = path.join(root, 'site', 'practice', 'data');
const meta = JSON.parse(fs.readFileSync(path.join(pr, 'index.json'), 'utf8'));
const salt = Buffer.from(meta.salt, 'base64'), ITER = meta.iter;
const key = crypto.pbkdf2Sync(code, salt, ITER, 32, 'sha256');
// 수업 코드 확인: 기출문제 파일이 지금 코드로 열리지 않으면 멈춘다
const probe = fs.readdirSync(pr).find(f => /^u_.*\.bin$/.test(f));
try {
  const b = fs.readFileSync(path.join(pr, probe)), d = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12));
  d.setAuthTag(b.subarray(b.length - 16)); d.update(b.subarray(12, b.length - 16)); d.final();
} catch (e) { console.error('수업 코드가 기출문제와 다릅니다. 멈춥니다.'); process.exit(1); }

function seal(plain) {   // 내용이 같으면 결과도 같도록 iv를 내용에서 만든다
  const iv = crypto.createHmac('sha256', key).update(plain).digest().subarray(0, 12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, c.update(plain), c.final(), c.getAuthTag()]);
}
function put(file, buf) { if (!fs.existsSync(file) || !fs.readFileSync(file).equals(buf)) fs.writeFileSync(file, buf); }

fs.mkdirSync(path.join(outDir, 'u'), { recursive: true });
put(path.join(outDir, 'meta.json'), Buffer.from(JSON.stringify({ salt: meta.salt, iter: ITER }) + '\n'));
const index = JSON.parse(fs.readFileSync(path.join(inDir, 'index.json'), 'utf8'));
put(path.join(outDir, 'index.bin'), seal(Buffer.from(JSON.stringify(index))));
put(path.join(outDir, 'cuts.bin'), seal(fs.readFileSync(path.join(inDir, 'cuts.json'))));   // '내 등급으로 찾기'용 최근 컷
const keep = new Set();
for (const u of index.univ) {
  const plain = fs.readFileSync(path.join(inDir, 'u', u.id + '.json'));
  put(path.join(outDir, 'u', u.id + '.bin'), seal(plain)); keep.add(u.id + '.bin');
}
let removed = 0;
for (const f of fs.readdirSync(path.join(outDir, 'u'))) if (!keep.has(f)) { fs.unlinkSync(path.join(outDir, 'u', f)); removed++; }
console.log(`대학 ${index.univ.length}곳 암호화${removed ? `, 지난 파일 ${removed}개 지움` : ''}`);
