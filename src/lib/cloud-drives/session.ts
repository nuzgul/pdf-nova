import type { DriveId } from '@/config/cloud-drives';

/**
 * Cloud-drive connections of this tab (docs/CLOUD_DRIVES.md). Access tokens live in this module's memory only:
 * never in storage, cookies or requests to PDF NOVA. Reloading or closing the tab forgets them; Disconnect
 * revokes them where the provider allows it. This module is tiny and loaded with the buttons; the provider code
 * (src/lib/cloud-drives/<drive>.ts) loads when a button is used.
 */
export interface DriveSession {
  accessToken: string;
  /** ms since epoch. */
  expiresAt: number;
  /** Microsoft only: renews tokens (24 h for single-page apps) for Graph and the file picker. */
  refreshToken?: string;
  /** Microsoft only: the account's directory ('consumers' for personal accounts). */
  tenant?: string;
  /** Microsoft only: tokens for other resources, by scope. */
  scoped?: Map<string, { accessToken: string; expiresAt: number }>;
}

const sessions = new Map<DriveId, DriveSession>();
const listeners = new Set<() => void>();
let version = 0;

const changed = () => {
  version++;
  listeners.forEach((listener) => listener());
};

/** A usable session: its token is valid for another minute, or it can renew itself. */
export function getSession(drive: DriveId): DriveSession | undefined {
  const session = sessions.get(drive);
  return session && (session.refreshToken || session.expiresAt - 60_000 > Date.now()) ? session : undefined;
}

export function setSession(drive: DriveId, session: DriveSession): void {
  sessions.set(drive, session);
  changed();
}

export function forgetSession(drive: DriveId): void {
  if (sessions.delete(drive)) changed();
}

/** For useSyncExternalStore: re-render connection badges when a drive connects or disconnects. */
export function subscribeSessions(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const sessionsVersion = () => version;

export type DriveErrorCode =
  'popupBlocked' | 'denied' | 'auth' | 'tooLarge' | 'quota' | 'network' | 'failed' | 'cancelled';

/** A cloud-drive failure the UI can explain (strings: i18n `drives.errors.<code>`). */
export class DriveError extends Error {
  constructor(
    readonly code: DriveErrorCode,
    /** File name for `tooLarge`. */
    readonly fileName?: string,
  ) {
    super(`Cloud drive error: ${code}`);
    this.name = 'DriveError';
  }
}

/**
 * Sign-in windows must open inside the click, before any `await`, or browsers block them. Dropbox saving and
 * every Microsoft action use our own sign-in window (OAuth code flow + PKCE); Google's library and the Dropbox
 * Chooser open their own.
 */
export function openAuthWindowIfNeeded(
  drive: DriveId,
  action: 'pick' | 'save' | 'connect',
): Window | null | undefined {
  const ownWindow = drive === 'microsoft' || (drive === 'dropbox' && action !== 'pick');
  if (!ownWindow || getSession(drive)) return undefined;
  return window.open('about:blank', 'pdfnova-drive-auth', 'popup,width=520,height=700');
}
