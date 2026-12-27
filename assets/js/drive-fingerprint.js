(() => {
  "use strict";
  const CHUNK_BYTES = 8 * 1024 * 1024;
  const PREFIX = "KCORE-SHA256-CHUNK-TREE-V1";
  const toHex = bytes => Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");
  async function fingerprint(file, onProgress) {
    if (!file || !Number.isSafeInteger(file.size) || typeof file.slice !== "function") {
      throw new TypeError("A readable File or Blob is required");
    }
    const chunkDigests = [];
    for (let offset = 0; offset < file.size; offset += CHUNK_BYTES) {
      const end = Math.min(offset + CHUNK_BYTES, file.size);
      const chunk = await file.slice(offset, end).arrayBuffer();
      chunkDigests.push(new Uint8Array(await crypto.subtle.digest("SHA-256", chunk)));
      if (typeof onProgress === "function") onProgress({ processed: end, total: file.size });
    }
    const prefix = new TextEncoder().encode(PREFIX);
    const manifest = new Uint8Array(prefix.length + 12 + chunkDigests.length * 32);
    manifest.set(prefix, 0);
    const view = new DataView(manifest.buffer);
    view.setBigUint64(prefix.length, BigInt(file.size), false);
    view.setUint32(prefix.length + 8, chunkDigests.length, false);
    chunkDigests.forEach((digest, index) => manifest.set(digest, prefix.length + 12 + index * 32));
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", manifest));
    return "sha256-chunk-tree-v1:" + toHex(digest);
  }
  window.KCDriveFingerprint = Object.freeze({ fingerprint, chunkBytes: CHUNK_BYTES, algorithm: "SHA-256 chunk tree v1" });
})();
