import { createPrivateKey, sign } from 'node:crypto';

/** Apple accepts a client-secret JWT for at most 6 months; 150 days leaves a wide margin. */
const LIFETIME_SECONDS = 150 * 24 * 60 * 60;

const b64url = (value: Buffer | string) => Buffer.from(value).toString('base64url');

export interface AppleKey {
  teamId: string;
  keyId: string;
  /** The .p8 file contents. A literal "\n" (as stored in single-line env files) is accepted for line breaks. */
  privateKey: string;
  /** The Services ID (also the OAuth client id). */
  clientId: string;
}

/**
 * Sign in with Apple wants a client *secret* that is a short-lived ES256 JWT made from the .p8 key.
 * Generating it here means the owner never has to renew a secret by hand every six months.
 */
export function createAppleClientSecret(key: AppleKey, now = Date.now()): string {
  const issuedAt = Math.floor(now / 1000);
  const header = b64url(JSON.stringify({ alg: 'ES256', kid: key.keyId, typ: 'JWT' }));
  const payload = b64url(
    JSON.stringify({
      iss: key.teamId,
      iat: issuedAt,
      exp: issuedAt + LIFETIME_SECONDS,
      aud: 'https://appleid.apple.com',
      sub: key.clientId,
    }),
  );
  const privateKey = createPrivateKey(key.privateKey.replace(/\\n/g, '\n'));
  // JWTs use the raw r||s signature form, not DER.
  const signature = sign('sha256', Buffer.from(`${header}.${payload}`), {
    key: privateKey,
    dsaEncoding: 'ieee-p1363',
  });
  return `${header}.${payload}.${b64url(signature)}`;
}

/** Re-sign well before the previous secret expires; the secret is read on every Apple request. */
export function createAppleSecretSource(key: AppleKey): () => string {
  const REFRESH_MS = 30 * 24 * 60 * 60 * 1000;
  let cached: { secret: string; at: number } | undefined;
  return () => {
    const now = Date.now();
    if (!cached || now - cached.at > REFRESH_MS)
      cached = { secret: createAppleClientSecret(key, now), at: now };
    return cached.secret;
  };
}
