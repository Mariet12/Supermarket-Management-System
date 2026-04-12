import { scryptSync, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";

/** فك ترميز salt بتنسيق Werkzeug (base64url بدون padding) */
function decodeSalt(segment: string): Buffer {
  let b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  return Buffer.from(b64, "base64");
}

/**
 * التحقق من كلمة المرور المخزنة بتنسيق Werkzeug 3 (scrypt:n:r:p$salt$hex)
 * متوافق مع قاعدة البيانات القادمة من Flask.
 */
export function verifyWerkzeugScrypt(stored: string, plain: string): boolean {
  const m = stored.match(/^scrypt:(\d+):(\d+):(\d+)\$([^$]+)\$(.+)$/);
  if (!m) return false;
  const n = Number(m[1]);
  const r = Number(m[2]);
  const p = Number(m[3]);
  const saltSeg = m[4];
  const hashHex = m[5];
  try {
    const salt = decodeSalt(saltSeg);
    const expected = Buffer.from(hashHex, "hex");
    const maxmem = 128 * n * r * 8;
    const derived = scryptSync(plain, salt, 64, { N: n, r, p, maxmem });
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyPassword(stored: string, plain: string): boolean {
  if (stored.startsWith("scrypt:")) return verifyWerkzeugScrypt(stored, plain);
  if (stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$")) {
    return bcrypt.compareSync(plain, stored);
  }
  return false;
}

export function hashBcrypt(plain: string): string {
  return bcrypt.hashSync(plain, 12);
}
