import { fmt } from '@/i18n/format';

/** "Chrome on Windows" from a User-Agent header, for the sessions list. Best effort, never throws. */
export function describeDevice(userAgent: string | null | undefined): string {
  const ua = (userAgent ?? '').slice(0, 400);
  if (!ua) return 'Unknown device';
  const browser = /Edg(?:e|A|iOS)?\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /Firefox\/|FxiOS\//.test(ua)
        ? 'Firefox'
        : /Chrome\/|CriOS\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : null;
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad|iPod/.test(ua)
        ? 'iOS'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'macOS'
          : /CrOS/.test(ua)
            ? 'ChromeOS'
            : /Linux|X11/.test(ua)
              ? 'Linux'
              : null;
  if (browser && os) return `${browser} on ${os}`;
  return browser ?? os ?? 'Unknown device';
}

/**
 * The address shown next to a session. Better Auth stores IPv6 clients as their /64 block, written out in
 * full ("2001:0db8:0001:0002:0000:…"); that is shortened to "2001:db8:1:2::/64". Loopback and the
 * unspecified address (local runs) are not worth showing, so they return null.
 */
export function describeIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  if (!ip.includes(':')) return ip === '127.0.0.1' ? null : ip;
  const groups = ip.split(':');
  if (groups.length !== 8) return ip === '::1' || ip === '::' ? null : ip;
  const prefix = groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, ''));
  const rest = groups.slice(4).every((group) => /^0+$/.test(group));
  if (rest && prefix.every((group) => group === '0')) return null;
  return rest ? `${prefix.join(':')}::/64` : ip;
}

/** The device name in the page language: the server writes "Chrome on Windows" / "Unknown device" in English. */
export function deviceLabel(
  device: string,
  t: { sessions: { unknownDevice: string; deviceOn: string } },
): string {
  if (device === 'Unknown device') return t.sessions.unknownDevice;
  const match = /^(.+) on (.+)$/.exec(device);
  return match ? fmt(t.sessions.deviceOn, { browser: match[1]!, os: match[2]! }) : device;
}
