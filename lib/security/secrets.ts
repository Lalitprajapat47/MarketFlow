import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const PREFIX = "enc:v1:";

function getEncryptionKey(): Buffer {
  const configured = process.env.TOKEN_ENCRYPTION_KEY;
  if (!configured) {
    throw new Error("TOKEN_ENCRYPTION_KEY is required to store connected-account credentials.");
  }

  let key: Buffer;
  try {
    key = Buffer.from(configured, "base64");
  } catch {
    throw new Error("TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  }

  if (key.length !== 32) {
    throw new Error("TOKEN_ENCRYPTION_KEY must decode to exactly 32 bytes.");
  }

  return key;
}

/** Encrypts a credential using AES-256-GCM with a fresh nonce. */
export function encryptSecret(value: string): string {
  if (!value) return value;
  if (value.startsWith(PREFIX)) return value;

  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${PREFIX}${iv.toString("base64url")}.${tag.toString("base64url")}.${ciphertext.toString("base64url")}`;
}

/**
 * Decrypts new encrypted values. Values without the version prefix are
 * treated as legacy plaintext so existing connected accounts keep working
 * until users reconnect them and their credentials are re-saved encrypted.
 */
export function decryptSecret(value: string | null | undefined): string {
  if (!value) return "";

  if (!value.startsWith(PREFIX)) {
    return value;
  }

  const parts = value.slice(PREFIX.length).split(".");
  if (parts.length !== 3) {
    throw new Error("Stored credential has an invalid encrypted format.");
  }

  const [ivPart, tagPart, ciphertextPart] = parts;
  const iv = Buffer.from(ivPart, "base64url");
  const tag = Buffer.from(tagPart, "base64url");
  const ciphertext = Buffer.from(ciphertextPart, "base64url");

  if (iv.length !== 12 || tag.length !== 16 || ciphertext.length === 0) {
    throw new Error("Stored credential has invalid encryption metadata.");
  }

  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
  decipher.setAuthTag(tag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
