import { INPUT, OUTPUT, runQpdf, type QpdfLoader } from './engine';

/**
 * Protect / Unlock with qpdf (AES-256, PDF 2.0 "R6"). Passwords never leave
 * this module except as qpdf arguments inside the WASM instance; messages
 * shown to users never contain them.
 *
 * Unlock policy ("correct password only", no bypass):
 * - the owner (permissions) password removes all protection;
 * - the open (user) password is enough only when the author set no
 *   printing/copying/editing restrictions — otherwise removing the password
 *   would also lift restrictions the user has no right to lift.
 */

export type SecurityErrorCode =
  | 'NOT_ENCRYPTED'
  | 'ALREADY_ENCRYPTED'
  | 'WRONG_PASSWORD'
  | 'OWNER_PASSWORD_REQUIRED'
  | 'INVALID_INPUT'
  | 'UNREADABLE'
  | 'OUTPUT_INVALID';

export class SecurityError extends Error {
  constructor(
    readonly code: SecurityErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'SecurityError';
  }
}

export interface EncryptionInfo {
  encrypted: boolean;
  /** A password is needed just to open the file. */
  requiresPassword: boolean;
  /** Which password the supplied one matched (null: none / not supplied / wrong). */
  supplied: 'user' | 'owner' | null;
  /** The author restricted printing, copying or editing. */
  restricted: boolean;
  permissions: Record<string, boolean>;
  /** Encryption revision (6 = AES-256). */
  revision: number | null;
  /** Human-readable cipher, e.g. "AES-256" (null when unknown). */
  method: string | null;
}

const METHODS: Record<string, string> = { AESv3: 'AES-256', AESv2: 'AES-128', RC4: 'RC4 (weak)' };

export interface ProtectOptions {
  /** Needed to open the PDF. */
  userPassword: string;
  /** Needed to change permissions. Required (and different) when anything is restricted. */
  ownerPassword?: string;
  printing: 'full' | 'low' | 'none';
  copying: boolean;
  editing: boolean;
}

const pw = (password: string) => `--password=${password}`;

export function parseEncryption(lines: string[]): Omit<EncryptionInfo, 'requiresPassword'> {
  const text = lines.join('\n');
  if (!/^R = \d+/m.test(text)) {
    return {
      encrypted: false,
      supplied: null,
      restricted: false,
      permissions: {},
      revision: null,
      method: null,
    };
  }
  const permissions: Record<string, boolean> = {};
  for (const line of lines) {
    const m = line.match(/^\s*((?:extract|print|modify)[^:]*):\s*(allowed|not allowed)\s*$/i);
    if (m) permissions[m[1].trim().toLowerCase()] = m[2].toLowerCase() === 'allowed';
  }
  const supplied = /Supplied password is owner password/i.test(text)
    ? 'owner'
    : /Supplied password is user password/i.test(text)
      ? 'user'
      : null;
  const revision = Number(text.match(/^R = (\d+)/m)?.[1] ?? NaN);
  const cipher =
    text.match(/^file encryption method: (\S+)/m)?.[1] ??
    text.match(/^stream encryption method: (\S+)/m)?.[1];
  return {
    method: cipher ? (METHODS[cipher] ?? cipher) : null,
    encrypted: true,
    supplied,
    restricted: Object.values(permissions).some((allowed) => !allowed),
    permissions,
    revision: Number.isFinite(revision) ? revision : null,
  };
}

/** Encryption state of a PDF, optionally checking a password. */
export async function inspect(
  load: QpdfLoader,
  bytes: Uint8Array,
  password?: string,
): Promise<EncryptionInfo> {
  const shown = await runQpdf(
    load,
    ['--show-encryption', ...(password !== undefined ? [pw(password)] : []), INPUT],
    bytes,
  );
  const info = parseEncryption(shown.lines);
  const invalidPassword = shown.lines.some((l) => /invalid password/i.test(l));
  if (!info.encrypted && invalidPassword) {
    // Needs a password to open and none (or a wrong one) was given: details stay hidden.
    return { ...info, encrypted: true, requiresPassword: true, supplied: null };
  }
  if (!info.encrypted) {
    if (shown.code === 0 && shown.lines.some((l) => /not encrypted/i.test(l)))
      return { ...info, requiresPassword: false };
    throw new SecurityError('UNREADABLE', 'This file could not be read as a PDF. Try Repair PDF first.');
  }
  if (invalidPassword) info.supplied = null;
  // --requires-password: 3 = encrypted but opens without a password. A file that needs one
  // exits 0, or 2 with "invalid password" (qpdf tries the empty password).
  const needs = await runQpdf(load, ['--requires-password', INPUT], bytes);
  const requiresPassword = needs.code === 0 || needs.lines.some((l) => /invalid password/i.test(l));
  return { ...info, requiresPassword };
}

export function protectArgs(options: ProtectOptions): string[] {
  const restricted = options.printing !== 'full' || !options.copying || !options.editing;
  const owner = options.ownerPassword || options.userPassword;
  return [
    '--encrypt',
    `--user-password=${options.userPassword}`,
    `--owner-password=${owner}`,
    '--bits=256',
    ...(restricted
      ? [
          `--print=${options.printing}`,
          `--modify=${options.editing ? 'all' : 'none'}`,
          `--extract=${options.copying ? 'y' : 'n'}`,
        ]
      : []),
    '--',
    INPUT,
    OUTPUT,
  ];
}

/** Encrypt with AES-256 and verify the result opens with the new password(s) and has the requested permissions. */
export async function protect(
  load: QpdfLoader,
  bytes: Uint8Array,
  options: ProtectOptions,
): Promise<Uint8Array> {
  if (!options.userPassword) throw new SecurityError('INVALID_INPUT', 'Enter a password.');
  const restricted = options.printing !== 'full' || !options.copying || !options.editing;
  if (restricted && (!options.ownerPassword || options.ownerPassword === options.userPassword)) {
    throw new SecurityError(
      'INVALID_INPUT',
      'To restrict printing, copying or editing, set a permissions password that differs from the open password.',
    );
  }
  const current = await inspect(load, bytes);
  if (current.encrypted) {
    throw new SecurityError(
      'ALREADY_ENCRYPTED',
      'This PDF is already password-protected. Unlock it first, then protect it again.',
    );
  }

  const run = await runQpdf(load, protectArgs(options), bytes);
  if ((run.code !== 0 && run.code !== 3) || !run.output) {
    throw new SecurityError('UNREADABLE', 'This PDF could not be encrypted. Try Repair PDF first.');
  }

  const opened = await inspect(load, run.output, options.userPassword);
  const ok =
    opened.encrypted &&
    opened.requiresPassword &&
    opened.revision === 6 &&
    opened.supplied !== null &&
    opened.restricted === restricted &&
    (options.printing === 'full') === (opened.permissions['print high resolution'] ?? true) &&
    options.copying === (opened.permissions['extract for any purpose'] ?? true);
  if (!ok)
    throw new SecurityError(
      'OUTPUT_INVALID',
      'The protected file could not be verified, so it was not saved.',
    );
  if (options.ownerPassword) {
    const owner = await inspect(load, run.output, options.ownerPassword);
    if (owner.supplied !== 'owner')
      throw new SecurityError(
        'OUTPUT_INVALID',
        'The protected file could not be verified, so it was not saved.',
      );
  }
  return run.output;
}

/** Remove encryption with the correct password (see the policy above) and verify the result is unencrypted. */
export async function unlock(load: QpdfLoader, bytes: Uint8Array, password: string): Promise<Uint8Array> {
  const info = await inspect(load, bytes, password);
  if (!info.encrypted) {
    throw new SecurityError(
      'NOT_ENCRYPTED',
      'This PDF isn’t password-protected, so there is nothing to unlock.',
    );
  }
  if (info.supplied === null) {
    throw new SecurityError(
      'WRONG_PASSWORD',
      info.requiresPassword || password
        ? 'That password is not correct.'
        : 'Enter the permissions (owner) password to remove the restrictions.',
    );
  }
  if (info.supplied === 'user' && info.restricted) {
    throw new SecurityError(
      'OWNER_PASSWORD_REQUIRED',
      info.requiresPassword
        ? 'That password opens the PDF, but its author also restricted printing, copying or editing. Enter the permissions (owner) password to remove all protection.'
        : 'This PDF opens without a password, but its author restricted printing, copying or editing. Enter the permissions (owner) password to remove the restrictions.',
    );
  }

  const run = await runQpdf(load, [pw(password), '--decrypt', INPUT, OUTPUT], bytes);
  if ((run.code !== 0 && run.code !== 3) || !run.output) {
    throw new SecurityError('UNREADABLE', 'This PDF could not be decrypted. It may be damaged.');
  }
  const check = await inspect(load, run.output);
  if (check.encrypted) {
    throw new SecurityError(
      'OUTPUT_INVALID',
      'The unlocked file could not be verified, so it was not saved.',
    );
  }
  return run.output;
}
