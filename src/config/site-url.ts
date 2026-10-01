const LOCAL_ORIGIN = 'http://localhost:3000';

/** Local/private hosts must never become canonical search destinations. */
function isLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (
    (!host.includes('.') && !host.includes(':')) ||
    /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(host)
  )
    return true;

  // URL normalizes abbreviated IPv4 (e.g. 127.1) before this check.
  const ipv4 = host.split('.').map(Number);
  if (ipv4.length === 4 && ipv4.every((part) => Number.isInteger(part) && part >= 0 && part <= 255)) {
    const [a, b] = ipv4;
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }

  const ipv6 = host.replace(/^\[|\]$/g, '');
  return (
    ipv6.includes(':') &&
    (ipv6 === '::' ||
      ipv6 === '::1' ||
      /^f[cd]/.test(ipv6) ||
      /^fe[89ab]/.test(ipv6) ||
      // IPv4-mapped addresses are not suitable public canonical hosts.
      ipv6.startsWith('::ffff:'))
  );
}

/**
 * A canonical base is an HTTP(S) origin, never a path or a URL with credentials.
 * Missing/local origins keep local production builds working but disable indexing.
 * Public preview builds can also opt out with NEXT_PUBLIC_ALLOW_INDEXING=false.
 */
export function resolveSiteUrl(
  configuredUrl?: string,
  indexingOverride?: string,
): {
  url: string;
  allowIndexing: boolean;
} {
  const configured = configuredUrl?.trim();
  const override = indexingOverride?.trim().toLowerCase();
  if (override && override !== 'true' && override !== 'false') {
    throw new Error('NEXT_PUBLIC_ALLOW_INDEXING must be true, false or unset.');
  }
  if (!configured) return { url: LOCAL_ORIGIN, allowIndexing: false };

  const invalid = () =>
    new Error(
      'NEXT_PUBLIC_SITE_URL must be an http(s) origin without a path, query, fragment or credentials.',
    );
  if (!/^https?:\/\/[^/?#@\\\s]+\/?$/i.test(configured)) throw invalid();
  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    throw invalid();
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) throw invalid();

  return {
    url: parsed.origin,
    allowIndexing: override !== 'false' && !isLocalHostname(parsed.hostname),
  };
}
