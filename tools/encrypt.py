#!/usr/bin/env python3
"""사용법: python3 tools/encrypt.py "원하는비밀번호" [원본JSON경로]"""
import sys, os, json, base64
from pathlib import Path
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

if len(sys.argv) < 2 or len(sys.argv[1]) < 4:
    print('사용법: python3 tools/encrypt.py "4자이상비밀번호" [원본JSON경로]')
    sys.exit(1)

password = sys.argv[1]
input_path = Path(sys.argv[2] if len(sys.argv) > 2 else "raw_data/map_data.json")
map_data = json.loads(input_path.read_text(encoding="utf-8"))
iterations = 310000
salt = os.urandom(16)
iv = os.urandom(12)
key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=iterations).derive(password.encode("utf-8"))
ct = AESGCM(key).encrypt(iv, json.dumps(map_data, ensure_ascii=False, separators=(",", ":")).encode("utf-8"), None)
payload = {
    "alg": "AES-256-GCM",
    "kdf": "PBKDF2-SHA256",
    "iterations": iterations,
    "salt": base64.b64encode(salt).decode("ascii"),
    "iv": base64.b64encode(iv).decode("ascii"),
    "data": base64.b64encode(ct).decode("ascii"),
}
Path("data").mkdir(exist_ok=True)
Path("data/payload.js").write_text("window.__ENC_PAYLOAD__ = " + json.dumps(payload, separators=(",", ":")) + ";
", encoding="utf-8")
print("암호화 완료: data/payload.js")
