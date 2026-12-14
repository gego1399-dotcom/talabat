import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16_384, r: 8, p: 1 };

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_LENGTH, SCRYPT_OPTIONS, (error, key) => {
      if (error) reject(error);
      else resolve(key as Buffer);
    });
  });
}

/** Stores passwords as salted scrypt hashes; plaintext passwords are never persisted. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt);
  return `scrypt$${SCRYPT_OPTIONS.N}$${SCRYPT_OPTIONS.r}$${SCRYPT_OPTIONS.p}$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, n, r, p, salt, hash] = storedHash.split("$");
  if (
    algorithm !== "scrypt" ||
    n !== String(SCRYPT_OPTIONS.N) ||
    r !== String(SCRYPT_OPTIONS.r) ||
    p !== String(SCRYPT_OPTIONS.p) ||
    !salt || !/^[a-f0-9]{32}$/.test(salt) ||
    !hash || !/^[a-f0-9]{128}$/.test(hash)
  ) return false;

  const expected = Buffer.from(hash, "hex");
  if (expected.length !== KEY_LENGTH) return false;

  try {
    const actual = await new Promise<Buffer>((resolve, reject) => {
      scryptCallback(password, salt, expected.length, {
        N: Number(n),
        r: Number(r),
        p: Number(p),
      }, (error, key) => {
        if (error) reject(error);
        else resolve(key as Buffer);
      });
    });
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
