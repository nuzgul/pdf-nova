import { createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto';
import * as CFB from 'cfb';
import { describe, expect, it } from 'vitest';
import { encryptOffice } from './encrypt';

// A reader written against [MS-OFFCRYPTO] with node:crypto, independent of the Web Crypto code under test.
// The same output was opened in Microsoft Word and Excel (right password opens, wrong one is refused).
const sha512 = (...parts: Uint8Array[]) => createHash('sha512').update(Buffer.concat(parts)).digest();
const le32 = (n: number) => {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(n);
  return b;
};
function aes(key: Uint8Array, iv: Uint8Array, data: Uint8Array) {
  const d = createDecipheriv('aes-256-cbc', key, iv).setAutoPadding(false);
  return Buffer.concat([d.update(data), d.final()]);
}

function decrypt(file: Uint8Array, password: string): Buffer | 'WRONG_PASSWORD' {
  const cfb = CFB.read(file, { type: 'array' });
  const stream = (name: string) => Buffer.from(CFB.find(cfb, name)!.content as Uint8Array);
  const info = stream('EncryptionInfo');
  expect([...info.subarray(0, 8)]).toEqual([4, 0, 4, 0, 0x40, 0, 0, 0]);
  const xml = info.subarray(8).toString('utf8');
  const attr = (name: string, from = 0) =>
    Buffer.from(new RegExp(`${name}="([^"]+)"`).exec(xml.slice(from))![1], 'base64');
  const keySalt = attr('saltValue');
  const passwordSalt = attr('saltValue', xml.indexOf('<p:encryptedKey'));
  let h = sha512(passwordSalt, Buffer.from(password, 'utf16le'));
  for (let i = 0; i < 100_000; i++) h = sha512(le32(i), h);
  const derived = (block: number[]) => sha512(h, Buffer.from(block)).subarray(0, 32);
  const verifierInput = aes(
    derived([0xfe, 0xa7, 0xd2, 0x76, 0x3b, 0x4b, 0x9e, 0x79]),
    passwordSalt,
    attr('encryptedVerifierHashInput'),
  );
  const verifierHash = aes(
    derived([0xd7, 0xaa, 0x0f, 0x6d, 0x30, 0x61, 0x34, 0x4e]),
    passwordSalt,
    attr('encryptedVerifierHashValue'),
  );
  if (!sha512(verifierInput).equals(verifierHash)) return 'WRONG_PASSWORD';
  const secret = aes(
    derived([0x14, 0x6e, 0x0b, 0xe7, 0xab, 0xac, 0xd0, 0xd6]),
    passwordSalt,
    attr('encryptedKeyValue'),
  );

  const pkg = stream('EncryptedPackage');
  const iv = (block: number[]) => sha512(keySalt, Buffer.from(block)).subarray(0, 16);
  const hmacKey = aes(secret, iv([0x5f, 0xb2, 0xad, 0x01, 0x0c, 0xb9, 0xe1, 0xf6]), attr('encryptedHmacKey'));
  const hmacValue = aes(
    secret,
    iv([0xa0, 0x67, 0x7f, 0x02, 0xb2, 0x2c, 0x84, 0x33]),
    attr('encryptedHmacValue'),
  );
  expect(createHmac('sha512', hmacKey).update(pkg).digest().equals(hmacValue)).toBe(true);

  const size = pkg.readUInt32LE(0);
  const parts: Buffer[] = [];
  for (let index = 0, offset = 8; offset < pkg.length; index++, offset += 4096)
    parts.push(
      aes(secret, sha512(keySalt, le32(index)).subarray(0, 16), pkg.subarray(offset, offset + 4096)),
    );
  return Buffer.concat(parts).subarray(0, size);
}

const fakeDocx = (length: number) => Buffer.concat([Buffer.from('PK\u0003\u0004'), randomBytes(length - 4)]);

describe('encryptOffice', () => {
  it('writes an Office compound file that decrypts with the password only', async () => {
    const source = fakeDocx(10_001); // spans three segments, last one not block-aligned
    const out = await encryptOffice(new Uint8Array(source), 'Tr0ub4dor & 3 é');
    expect([...out.subarray(0, 4)]).toEqual([0xd0, 0xcf, 0x11, 0xe0]);
    expect(Buffer.from(out).includes(source.subarray(0, 64))).toBe(false);
    const cfb = CFB.read(out, { type: 'array' });
    expect(cfb.FullPaths).toContain(
      'Root Entry/\u0006DataSpaces/TransformInfo/StrongEncryptionTransform/\u0006Primary',
    );
    expect(decrypt(out, 'Tr0ub4dor & 3 é')).toEqual(source);
    expect(decrypt(out, 'tr0ub4dor & 3 é')).toBe('WRONG_PASSWORD');
  }, 30_000);

  it('refuses old or already protected files, other files and overlong passwords', async () => {
    const locked = await encryptOffice(new Uint8Array(fakeDocx(100)), 'pw');
    await expect(encryptOffice(locked, 'pw')).rejects.toThrow('LEGACY_OR_ENCRYPTED');
    await expect(encryptOffice(new TextEncoder().encode('%PDF-1.7'), 'pw')).rejects.toThrow('UNREADABLE');
    await expect(encryptOffice(new Uint8Array(fakeDocx(100)), 'x'.repeat(256))).rejects.toThrow(
      'PASSWORD_TOO_LONG',
    );
  });

  it('stops when cancelled', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(encryptOffice(new Uint8Array(fakeDocx(100)), 'pw', controller.signal)).rejects.toThrow(
      'CANCELLED',
    );
  });
});
