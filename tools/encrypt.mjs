#!/usr/bin/env node
// 사용법: node tools/encrypt.mjs "원하는비밀번호" raw_data/map_data.json
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const password = process.argv[2];
const inputPath = process.argv[3] || "raw_data/map_data.json";
if (!password || password.length < 4) {
  console.error('사용법: node tools/encrypt.mjs "4자이상비밀번호" [원본JSON경로]');
  process.exit(1);
}

const mapDataObj = JSON.parse(fs.readFileSync(path.resolve(inputPath), "utf8"));
const iterations = 310000;
const salt = crypto.randomBytes(16);
const iv = crypto.randomBytes(12);
const key = crypto.pbkdf2Sync(password, salt, iterations, 32, "sha256");
const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const encrypted = Buffer.concat([cipher.update(Buffer.from(JSON.stringify(mapDataObj), "utf8")), cipher.final()]);
const payload = {
  alg: "AES-256-GCM",
  kdf: "PBKDF2-SHA256",
  iterations,
  salt: salt.toString("base64"),
  iv: iv.toString("base64"),
  data: Buffer.concat([encrypted, cipher.getAuthTag()]).toString("base64"),
};
fs.mkdirSync(path.resolve("data"), { recursive: true });
fs.writeFileSync(path.resolve("data/payload.js"), "window.__ENC_PAYLOAD__ = " + JSON.stringify(payload) + ";\n", "utf8");
console.log("암호화 완료: data/payload.js");
