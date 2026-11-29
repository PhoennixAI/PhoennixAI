import crypto from 'crypto';
import bcrypt from 'bcryptjs';

function getEncryptionKey(): Buffer {
  const rawKey = process.env.TWO_FACTOR_ENCRYPTION_KEY;
  if (!rawKey || rawKey.length < 32) {
    throw new Error('TWO_FACTOR_ENCRYPTION_KEY must be set and at least 32 characters.');
  }
  if (/^[0-9a-fA-F]{64}$/.test(rawKey)) {
    return Buffer.from(rawKey, 'hex');
  }
  return crypto.createHash('sha256').update(rawKey).digest();
}

/** Encrypts a sensitive string (such as a TOTP secret) with AES-256-GCM. */
export function encryptSecret(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/** Decrypts an AES-256-GCM payload encrypted by encryptSecret. */
export function decryptSecret(payload: string): string {
  const parts = payload.split(':');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted payload');
  }
  const [ivHex, tagHex, dataHex] = parts;
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

/** Computes a SHA-256 hex digest for single-use token storage. */
export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/** Generates a URL-safe hex token of cryptographically strong entropy. */
export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

const BACKUP_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** Generates N formatted XXXX-XXXX recovery backup codes using a crystal-clear alphabet. */
export function generateBackupCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const bytes = crypto.randomBytes(8);
    let raw = '';
    for (let j = 0; j < 8; j++) {
      raw += BACKUP_ALPHABET[bytes[j] % BACKUP_ALPHABET.length];
    }
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4)}`);
  }
  return codes;
}

/** Hashes plaintext backup codes with bcrypt for safe storage in MySQL. */
export async function hashBackupCodes(codes: string[]): Promise<string> {
  const normalizedHashes = await Promise.all(
    codes.map((c) => bcrypt.hash(c.replace(/[^A-Z0-9]/gi, '').toUpperCase(), 10))
  );
  return JSON.stringify(normalizedHashes);
}

/** Verifies an input backup code and returns updated JSON excluding the consumed code. */
export async function consumeBackupCode(
  inputCode: string,
  storedJson: string | null | undefined
): Promise<{ valid: boolean; remainingJson: string }> {
  if (!storedJson) {
    return { valid: false, remainingJson: '[]' };
  }
  let hashes: string[] = [];
  try {
    const parsed = JSON.parse(storedJson);
    if (!Array.isArray(parsed)) return { valid: false, remainingJson: storedJson };
    hashes = parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return { valid: false, remainingJson: storedJson };
  }

  const normalized = inputCode.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  if (normalized.length !== 8) {
    return { valid: false, remainingJson: storedJson };
  }

  for (let i = 0; i < hashes.length; i++) {
    const matched = await bcrypt.compare(normalized, hashes[i]);
    if (matched) {
      const updated = hashes.filter((_, idx) => idx !== i);
      return { valid: true, remainingJson: JSON.stringify(updated) };
    }
  }

  return { valid: false, remainingJson: storedJson };
}

