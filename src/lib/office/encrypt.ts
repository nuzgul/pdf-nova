/**
 * Password protection for Word, Excel and PowerPoint files (.docx, .xlsx, .pptx and their macro variants), the
 * way Office itself does it: ECMA-376 "Agile" encryption ([MS-OFFCRYPTO] 2.3.4.10) — AES-256-CBC, SHA-512,
 * 100 000 spins — stored in an OLE compound file. Runs on this device with Web Crypto; nothing is uploaded.
 * The result opens with the password in Microsoft Office 2010 and later and in LibreOffice.
 */
import { sha512 as sha512Sync } from '@noble/hashes/sha2.js';
import * as CFB from 'cfb';

type Bytes = Uint8Array<ArrayBuffer>;

type OfficeEncryptCode = 'UNREADABLE' | 'LEGACY_OR_ENCRYPTED' | 'PASSWORD_TOO_LONG' | 'CANCELLED';

class OfficeEncryptError extends Error {
  readonly code: OfficeEncryptCode;
  constructor(code: OfficeEncryptCode) {
    super(code);
    this.name = 'OfficeEncryptError';
    this.code = code;
  }
}

/** Office refuses longer passwords. */
const OFFICE_PASSWORD_MAX = 255;

const SPIN_COUNT = 100_000;
const SEGMENT = 4096;
const BLOCK_VERIFIER_INPUT = [0xfe, 0xa7, 0xd2, 0x76, 0x3b, 0x4b, 0x9e, 0x79];
const BLOCK_VERIFIER_VALUE = [0xd7, 0xaa, 0x0f, 0x6d, 0x30, 0x61, 0x34, 0x4e];
const BLOCK_KEY_VALUE = [0x14, 0x6e, 0x0b, 0xe7, 0xab, 0xac, 0xd0, 0xd6];
const BLOCK_HMAC_KEY = [0x5f, 0xb2, 0xad, 0x01, 0x0c, 0xb9, 0xe1, 0xf6];
const BLOCK_HMAC_VALUE = [0xa0, 0x67, 0x7f, 0x02, 0xb2, 0x2c, 0x84, 0x33];

function concat(...parts: ArrayLike<number>[]): Bytes {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

function le32(value: number): Bytes {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value, true);
  return out;
}

function utf16le(text: string): Bytes {
  const out = new Uint8Array(text.length * 2);
  const view = new DataView(out.buffer);
  for (let i = 0; i < text.length; i++) view.setUint16(i * 2, text.charCodeAt(i), true);
  return out;
}

/** Zero-padded copy whose length is a multiple of `block`. */
function padded(data: ArrayLike<number>, block: number): Bytes {
  const out = new Uint8Array(Math.ceil(data.length / block) * block);
  out.set(data);
  return out;
}

const base64 = (data: Uint8Array) => btoa(String.fromCharCode(...data));

async function sha512(...parts: ArrayLike<number>[]): Promise<Bytes> {
  return new Uint8Array(await crypto.subtle.digest('SHA-512', concat(...parts)));
}

const aesKey = (raw: Bytes) => crypto.subtle.importKey('raw', raw, 'AES-CBC', false, ['encrypt']);

/** AES-CBC without padding: `data` is block-aligned, and the padding block Web Crypto appends is dropped. */
async function aesCbc(key: CryptoKey, iv: Bytes, data: Bytes): Promise<Bytes> {
  const out = await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, key, data);
  return new Uint8Array(out.slice(0, data.length));
}

/** Length-prefixed UTF-16 string padded to 4 bytes ([MS-OFFCRYPTO] UNICODE-LP-P4). */
function lp(text: string): Bytes {
  const raw = utf16le(text);
  return concat(le32(raw.length), padded(raw, 4));
}

/** The fixed "\x06DataSpaces" streams that tell Office how the package is transformed. */
function dataSpaces(): [string, Bytes][] {
  const version = concat(le32(1), le32(1), le32(1));
  return [
    ['\u0006DataSpaces/Version', concat(lp('Microsoft.Container.DataSpaces'), version)],
    [
      '\u0006DataSpaces/DataSpaceMap',
      concat(
        le32(8),
        le32(1),
        le32(0x68),
        le32(1),
        le32(0),
        lp('EncryptedPackage'),
        lp('StrongEncryptionDataSpace'),
      ),
    ],
    [
      '\u0006DataSpaces/DataSpaceInfo/StrongEncryptionDataSpace',
      concat(le32(8), le32(1), lp('StrongEncryptionTransform')),
    ],
    [
      '\u0006DataSpaces/TransformInfo/StrongEncryptionTransform/\u0006Primary',
      concat(
        le32(0x58),
        le32(1),
        lp('{FF9A3F03-56EF-4613-BDD5-5A41C1D07246}'),
        lp('Microsoft.Container.EncryptionTransform'),
        version,
        le32(0),
        le32(0),
        le32(0),
        le32(4),
      ),
    ],
  ];
}

/**
 * Returns the password-protected copy of an OOXML file. Throws `OfficeEncryptError`:
 * UNREADABLE (not an Office file), LEGACY_OR_ENCRYPTED (.doc/.xls/.ppt, or already protected),
 * PASSWORD_TOO_LONG, CANCELLED.
 */
export async function encryptOffice(
  bytes: Uint8Array,
  password: string,
  signal?: AbortSignal,
): Promise<Uint8Array> {
  const stop = () => {
    if (signal?.aborted) throw new OfficeEncryptError('CANCELLED');
  };
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0)
    throw new OfficeEncryptError('LEGACY_OR_ENCRYPTED');
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new OfficeEncryptError('UNREADABLE');
  if (password.length > OFFICE_PASSWORD_MAX) throw new OfficeEncryptError('PASSWORD_TOO_LONG');

  const random = (length: number) => crypto.getRandomValues(new Uint8Array(length));
  const keySalt = random(16);
  const passwordSalt = random(16);
  const secret = random(32);
  const key = await aesKey(secret);

  // The package, in 4096-byte segments, each with its own IV.
  const size = bytes.length;
  const pkg = new Uint8Array(8 + Math.ceil(size / 16) * 16);
  const header = new DataView(pkg.buffer);
  header.setUint32(0, size >>> 0, true);
  header.setUint32(4, Math.floor(size / 2 ** 32), true);
  for (let index = 0, offset = 0; offset < size; index++, offset += SEGMENT) {
    if (index % 256 === 0) stop();
    const iv = (await sha512(keySalt, le32(index))).slice(0, 16);
    const segment = padded(bytes.subarray(offset, Math.min(offset + SEGMENT, size)), 16);
    pkg.set(await aesCbc(key, iv, segment), 8 + offset);
  }

  // Integrity: an HMAC over the encrypted package, itself encrypted with the package key.
  const hmacKey = random(64);
  const hmac = await crypto.subtle.sign(
    'HMAC',
    await crypto.subtle.importKey('raw', hmacKey, { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']),
    pkg,
  );
  const encryptedHmacKey = await aesCbc(key, (await sha512(keySalt, BLOCK_HMAC_KEY)).slice(0, 16), hmacKey);
  const encryptedHmacValue = await aesCbc(
    key,
    (await sha512(keySalt, BLOCK_HMAC_VALUE)).slice(0, 16),
    new Uint8Array(hmac),
  );

  // Password → key: SHA-512 of salt + password, spun 100 000 times, then one hash per purpose.
  // Synchronous hashing here: 100 000 awaited Web Crypto calls take several seconds.
  let spun: Uint8Array = sha512Sync(concat(passwordSalt, utf16le(password)));
  const round = new Uint8Array(4 + 64);
  const counter = new DataView(round.buffer);
  for (let i = 0; i < SPIN_COUNT; i++) {
    counter.setUint32(0, i, true);
    round.set(spun, 4);
    spun = sha512Sync(round);
  }
  const withPassword = async (blockKey: number[], data: Bytes) =>
    aesCbc(await aesKey((await sha512(spun, blockKey)).slice(0, 32)), passwordSalt, data);
  const verifierInput = random(16);
  const encryptedVerifierInput = await withPassword(BLOCK_VERIFIER_INPUT, verifierInput);
  const encryptedVerifierValue = await withPassword(BLOCK_VERIFIER_VALUE, await sha512(verifierInput));
  const encryptedKeyValue = await withPassword(BLOCK_KEY_VALUE, secret);
  stop();

  const cipher =
    'saltSize="16" blockSize="16" keyBits="256" hashSize="64" cipherAlgorithm="AES" cipherChaining="ChainingModeCBC" hashAlgorithm="SHA512"';
  const xml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    '<encryption xmlns="http://schemas.microsoft.com/office/2006/encryption" xmlns:p="http://schemas.microsoft.com/office/2006/keyEncryptor/password" xmlns:c="http://schemas.microsoft.com/office/2006/keyEncryptor/certificate">' +
    `<keyData ${cipher} saltValue="${base64(keySalt)}"/>` +
    `<dataIntegrity encryptedHmacKey="${base64(encryptedHmacKey)}" encryptedHmacValue="${base64(encryptedHmacValue)}"/>` +
    '<keyEncryptors><keyEncryptor uri="http://schemas.microsoft.com/office/2006/keyEncryptor/password">' +
    `<p:encryptedKey spinCount="${SPIN_COUNT}" ${cipher} saltValue="${base64(passwordSalt)}" encryptedVerifierHashInput="${base64(encryptedVerifierInput)}" encryptedVerifierHashValue="${base64(encryptedVerifierValue)}" encryptedKeyValue="${base64(encryptedKeyValue)}"/>` +
    '</keyEncryptor></keyEncryptors></encryption>';
  // Version 4.4, flags 0x40 = Agile.
  const info = concat([4, 0, 4, 0, 0x40, 0, 0, 0], new TextEncoder().encode(xml));

  const container = CFB.utils.cfb_new();
  for (const [path, content] of dataSpaces()) CFB.utils.cfb_add(container, path, content);
  CFB.utils.cfb_add(container, 'EncryptionInfo', info);
  CFB.utils.cfb_add(container, 'EncryptedPackage', pkg);
  CFB.utils.cfb_del(container, '\u0001Sh33tJ5');
  return new Uint8Array(CFB.write(container, { type: 'array' }) as ArrayLike<number>);
}
