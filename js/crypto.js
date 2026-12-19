(function () {
  function b64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function decryptPayload(encJson, password) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("이 브라우저에서는 보안 복호화가 차단되었습니다. GitHub Pages 주소(https)나 Chrome에서 열어 주세요.");
    }
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    const aesKey = await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: b64ToBytes(encJson.salt),
        iterations: encJson.iterations,
        hash: "SHA-256",
      },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    try {
      const plainBuf = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: b64ToBytes(encJson.iv) },
        aesKey,
        b64ToBytes(encJson.data)
      );
      return JSON.parse(new TextDecoder().decode(plainBuf));
    } catch (e) {
      throw new Error("비밀번호가 올바르지 않습니다.");
    }
  }

  window.ReportCrypto = { decryptPayload };
})();
