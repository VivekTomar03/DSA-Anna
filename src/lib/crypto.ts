import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { dataDir } from "./store";

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, length: number) => Promise<Buffer>;

let cachedSecret: string | undefined;

/** APP_SECRET, or in development a random secret kept next to the local database. */
function appSecret(): string {
  if (cachedSecret) return cachedSecret;
  if (process.env.APP_SECRET) return (cachedSecret = process.env.APP_SECRET);
  if (process.env.NODE_ENV === "production" && !process.env.TECHDSA_ALLOW_FILE_SECRET) {
    throw new Error("APP_SECRET is not set. Set it before running in production (see .env.example).");
  }
  const file = path.join(dataDir(), "secret");
  try {
    cachedSecret = readFileSync(file, "utf8").trim();
  } catch {
    mkdirSync(dataDir(), { recursive: true });
    try {
      writeFileSync(file, randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
    } catch {
      // another request created it first
    }
    cachedSecret = readFileSync(file, "utf8").trim();
  }
  return cachedSecret!;
}

const keyFor = (purpose: string) => createHash("sha256").update(`${purpose}:${appSecret()}`).digest();

export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFor("encrypt"), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
}

export function decrypt(sealed: string): string {
  const raw = Buffer.from(sealed, "base64");
  const decipher = createDecipheriv("aes-256-gcm", keyFor("encrypt"), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}

export function sign(value: string): string {
  return createHmac("sha256", keyFor("session")).update(value).digest("base64url");
}

export function sameString(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `${salt.toString("base64")}:${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const actual = await scryptAsync(password, Buffer.from(salt, "base64"), 64);
  return timingSafeEqual(actual, Buffer.from(hash, "base64"));
}

export const newId = () => randomBytes(9).toString("base64url");
export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
