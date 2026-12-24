import { createHmac } from 'node:crypto';

/**
 * Authenticator-app codes (RFC 6238: HMAC-SHA1, 30 s steps, 6 digits) for the tests, computed from the
 * `secret=` of the otpauth:// address the account page shows. Test code only: it lets the unit and browser
 * tests play the part of the phone.
 */
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Decode(value: string): Buffer {
  let bits = '';
  for (const char of value.replace(/=+$/, '').toUpperCase()) {
    const index = BASE32.indexOf(char);
    if (index < 0) throw new Error('Not a base32 secret');
    bits += index.toString(2).padStart(5, '0');
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

/** The secret (base32) inside an otpauth:// address. */
export function secretFromUri(uri: string): string {
  const secret = new URL(uri).searchParams.get('secret');
  if (!secret) throw new Error('No secret in the otpauth address');
  return secret;
}

/** The 6-digit code for a base32 secret at a moment in time (default: now; `stepOffset` = whole 30 s steps). */
export function totpCode(secret: string, { now = Date.now(), stepOffset = 0 } = {}): string {
  const counter = Math.floor(now / 30_000) + stepOffset;
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const hash = createHmac('sha1', base32Decode(secret)).update(message).digest();
  const offset = hash[hash.length - 1]! & 0xf;
  const binary =
    ((hash[offset]! & 0x7f) << 24) | (hash[offset + 1]! << 16) | (hash[offset + 2]! << 8) | hash[offset + 3]!;
  return String(binary % 1_000_000).padStart(6, '0');
}
