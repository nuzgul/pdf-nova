import 'server-only';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { isIP } from 'node:net';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';

/**
 * IP address → country (ISO 3166 alpha-2) from DB-IP's free "IP to Country Lite" database (CC BY 4.0,
 * https://db-ip.com — the admin pages show the required attribution). The file is downloaded once a month into the
 * data folder next to the accounts database and searched in memory: visitor IPs are never sent to anyone.
 * Reserved/private ranges and anything not found are null ("Unknown"). Country ≠ physical location (VPNs,
 * proxies, mobile carriers).
 */
export interface GeoTable {
  v4Start: Uint32Array;
  v4End: Uint32Array;
  v4Cc: string[];
  /** IPv6 ranges by their first 64 bits (allocations are /64 or wider). */
  v6Start: BigUint64Array;
  v6End: BigUint64Array;
  v6Cc: string[];
}

export const ipv4 = (ip: string) => ip.split('.').reduce((n, part) => n * 256 + Number(part), 0);

/** The first 64 bits of an IPv6 address. */
export function ipv6High(ip: string): bigint {
  const [head, tail] = ip.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups =
    tail === undefined
      ? left
      : [...left, ...Array<string>(8 - left.length - right.length).fill('0'), ...right];
  return BigInt(
    `0x${groups
      .slice(0, 4)
      .map((g) => g.padStart(4, '0'))
      .join('')}`,
  );
}

/** Parses DB-IP's CSV ("start,end,CC" per line, IPv4 then IPv6, sorted by start). */
export function parseGeoCsv(csv: string): GeoTable {
  const v4: { start: number[]; end: number[]; cc: string[] } = { start: [], end: [], cc: [] };
  const v6: { start: bigint[]; end: bigint[]; cc: string[] } = { start: [], end: [], cc: [] };
  // ~710k lines: scanned in place (no split into an array of lines) to keep the load light.
  for (let at = 0; at < csv.length;) {
    const nl = csv.indexOf('\n', at);
    const line = csv.slice(at, nl < 0 ? csv.length : nl).trim();
    at = nl < 0 ? csv.length : nl + 1;
    const [start, end, cc] = line.split(',');
    if (!start || !end || !cc || cc.length !== 2) continue;
    if (start.includes(':')) {
      if (isIP(start) !== 6 || isIP(end) !== 6) continue;
      v6.start.push(ipv6High(start));
      v6.end.push(ipv6High(end));
      v6.cc.push(cc);
    } else {
      const s = ipv4(start);
      const e = ipv4(end);
      if (!Number.isInteger(s) || !Number.isInteger(e)) continue;
      v4.start.push(s);
      v4.end.push(e);
      v4.cc.push(cc);
    }
  }
  return {
    v4Start: Uint32Array.from(v4.start),
    v4End: Uint32Array.from(v4.end),
    v4Cc: v4.cc,
    v6Start: BigUint64Array.from(v6.start),
    v6End: BigUint64Array.from(v6.end),
    v6Cc: v6.cc,
  };
}

/** Last index whose start ≤ key, or -1. */
export function floor<T extends number | bigint>(starts: ArrayLike<T>, key: T): number {
  let lo = 0;
  let hi = starts.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (starts[mid] <= key) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

/** Country code of `ip`, or null when the address is invalid, reserved ("ZZ") or not in the table. */
export function lookupCountry(table: GeoTable, ip: string | null): string | null {
  const version = ip ? isIP(ip) : 0;
  if (!ip || !version) return null;
  let cc: string | undefined;
  if (version === 4) {
    const key = ipv4(ip);
    const i = floor(table.v4Start, key);
    if (i >= 0 && key <= table.v4End[i]) cc = table.v4Cc[i];
  } else {
    const key = ipv6High(ip.toLowerCase());
    const i = floor(table.v6Start, key);
    if (i >= 0 && key <= table.v6End[i]) cc = table.v6Cc[i];
  }
  return cc && cc !== 'ZZ' ? cc : null;
}

// ---------------------------------------------------------------------------------------------- the local file

const FILE = 'dbip-country-lite.csv.gz';
const REFRESH_MS = 32 * 86_400_000;
const RETRY_MS = 3_600_000;
const url = (month: Date) =>
  `https://download.db-ip.com/free/dbip-country-lite-${month.toISOString().slice(0, 7)}.csv.gz`;

// One state per process (Next may load route handlers and pages as separate module copies).
const state = globalThis as typeof globalThis & {
  __pdfNovaGeo?: { table: GeoTable | null; fileTime: number; loading: Promise<void> | null; triedAt: number };
};

const parseGz = (gz: Buffer) => parseGeoCsv(gunzipSync(gz).toString('utf8'));

/** This month's file (or last month's early in the month) once it parses into a full table; else null. */
async function download(path: string): Promise<GeoTable | null> {
  const now = new Date();
  for (const month of [now, new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))]) {
    const res = await fetch(url(month), { signal: AbortSignal.timeout(60_000) }).catch(() => null);
    if (!res?.ok) continue;
    const gz = Buffer.from(await res.arrayBuffer());
    const table = parseGz(gz);
    if (table.v4Cc.length < 100_000) continue;
    await mkdir(dirname(path), { recursive: true });
    await writeFile(`${path}.tmp`, gz);
    await rename(`${path}.tmp`, path);
    return table;
  }
  return null;
}

async function load(dataDir: string): Promise<void> {
  const geo = state.__pdfNovaGeo!;
  geo.triedAt = Date.now();
  const path = join(dataDir, FILE);
  try {
    const mtime = (await stat(path).catch(() => null))?.mtimeMs ?? 0;
    const fresh = Date.now() - mtime > REFRESH_MS ? await download(path).catch(() => null) : null;
    if (fresh) [geo.table, geo.fileTime] = [fresh, Date.now()];
    // Download failed: keep (or load) the file we have, however old.
    else if (mtime && !geo.table) [geo.table, geo.fileTime] = [parseGz(await readFile(path)), mtime];
  } catch (error) {
    console.warn(
      `[analytics] IP country database unavailable: ${error instanceof Error ? error.message : error}`,
    );
  }
}

/**
 * Country of `ip` from the local database, loading (and when older than a month, refreshing) it first. Never
 * throws; null while the database cannot be obtained. `dataDir` is the folder of the accounts database.
 */
export async function countryOf(ip: string | null, dataDir: string): Promise<string | null> {
  const geo = (state.__pdfNovaGeo ??= { table: null, fileTime: 0, loading: null, triedAt: 0 });
  const due = !geo.table || Date.now() - geo.fileTime > REFRESH_MS;
  if (due && !geo.loading && Date.now() - geo.triedAt > (geo.table ? RETRY_MS : 60_000)) {
    geo.loading = load(dataDir).finally(() => (geo.loading = null));
  }
  // The first lookups wait for the initial load; a monthly refresh happens in the background.
  if (!geo.table && geo.loading) await geo.loading;
  return geo.table ? lookupCountry(geo.table, ip) : null;
}
