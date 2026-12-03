# 탐구 주제 탐색기 작업 자료 암호화/복호화 (AES-256-GCM, 열쇠는 수업 코드에서 scrypt로 만듦)
# 수업 코드는 이 저장소에 적지 않습니다. 환경 변수 PRACTICE_CODE로 줍니다.
#   암호화: PRACTICE_CODE=코드 python3 backup_crypt.py enc 작업자료.zip explorer-backup/작업자료.zip.enc
#   복호화: PRACTICE_CODE=코드 python3 backup_crypt.py dec explorer-backup/작업자료.zip.enc 작업자료.zip
import os, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt
MAGIC = b'TSEBK1'
def key(code, salt): return Scrypt(salt=salt, length=32, n=2**15, r=8, p=1).derive(code.encode())
mode, src, dst = sys.argv[1:4]
code = os.environ['PRACTICE_CODE']
data = open(src, 'rb').read()
if mode == 'enc':
    salt, nonce = os.urandom(16), os.urandom(12)
    open(dst, 'wb').write(MAGIC + salt + nonce + AESGCM(key(code, salt)).encrypt(nonce, data, MAGIC))
else:
    assert data[:6] == MAGIC, '형식이 다릅니다'
    salt, nonce = data[6:22], data[22:34]
    open(dst, 'wb').write(AESGCM(key(code, salt)).decrypt(nonce, data[34:], MAGIC))
print(mode, src, '→', dst, os.path.getsize(dst))
