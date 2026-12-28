// 메디컬 한눈에 '입결' 탭의 정시 자료를 수업 코드로 잠가 site/medical/data/jeong.bin 에 넣습니다.
// 사용:  PRACTICE_CODE=수업코드 node src/medical/jeong.js <정시 입결 JSON>
// JSON = [[계열, 대학(표 이름), 모집단위, 학년도, 전형(일반/지역인재/지역인재 저소득), 군, 모집, 지원, 경쟁률, 충원, [[성적 이름, 값]...], 비고], ...]
// 원자료: 각 대학 '20xx학년도 정시입시결과' PDF(cdn013.negagea.net/dgsmidc/omr/seoul/web/univ_info20xx/<대학>/<대학>_20xx학년도_정시입시결과.pdf)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..', '..'), out = path.join(root, 'site', 'medical', 'data');
const code = (process.env.PRACTICE_CODE || '').trim(), inp = process.argv[2];
if (!code || !inp) { console.error('PRACTICE_CODE와 JSON 파일을 주세요.'); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(path.join(out, 'meta.json'), 'utf8'));
const key = crypto.pbkdf2Sync(code, Buffer.from(meta.salt, 'base64'), meta.iter, 32, 'sha256');
const rows = JSON.parse(fs.readFileSync(inp, 'utf8'));
const plain = Buffer.from(JSON.stringify({ src: '각 대학 정시입시결과', rows }));
const iv = crypto.createHmac('sha256', key).update(plain).digest().subarray(0, 12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
fs.writeFileSync(path.join(out, 'jeong.bin'), Buffer.concat([iv, c.update(plain), c.final(), c.getAuthTag()]));
console.log('정시 줄', rows.length);
