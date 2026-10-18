import 'server-only';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { isIP } from 'node:net';
import { join } from 'node:path';
import { floor, ipv4, ipv6High } from './geoip';

/**
 * Data-center / crawler networks (docs/ANALYTICS.md "Data-center networks"): Google (incl. Google Cloud), AWS,
 * Azure and Bingbot. Guest beacons from these addresses are dropped like bot user agents: they come from mail link
 * scanners, link previews and headless browsers that run our JavaScript with a normal browser User-Agent.
 * The providers' published range files are downloaded into the data folder (like the DB-IP file) and refreshed
 * weekly; lookups are in memory, so visitor IPs are never sent anywhere. BUILT_IN applies even without the files.
 */
export const BUILT_IN = [
  '2607:f8b0::/32',
  '2001:4860::/32',
  '66.249.64.0/19',
  '34.64.0.0/10',
  '35.184.0.0/13',
  '157.55.39.0/24',
  '207.46.13.0/24',
  '40.77.167.0/24',
];

interface Prefixes {
  prefixes?: { ipv4Prefix?: string; ipv6Prefix?: string; ip_prefix?: string }[];
  ipv6_prefixes?: { ipv6_prefix?: string }[];
  values?: { name?: string; properties?: { addressPrefixes?: string[] } }[];
}

/** Each provider's file; `min` = fewer ranges than this means a broken download (the old file is kept). */
const SOURCES: {
  name: string;
  url: () => Promise<string | null>;
  min: number;
  pick: (j: Prefixes) => unknown[];
}[] = [
  {
    name: 'google',
    url: async () => 'https://www.gstatic.com/ipranges/goog.json',
    min: 50,
    pick: (j) => (j.prefixes ?? []).map((p) => p.ipv4Prefix ?? p.ipv6Prefix),
  },
  {
    name: 'bing',
    url: async () => 'https://www.bing.com/toolbox/bingbot.json',
    min: 5,
    pick: (j) => (j.prefixes ?? []).map((p) => p.ipv4Prefix ?? p.ipv6Prefix),
  },
  {
    name: 'aws',
    url: async () => 'https://ip-ranges.amazonaws.com/ip-ranges.json',
    min: 1000,
    pick: (j) => [
      ...(j.prefixes ?? []).map((p) => p.ip_prefix),
      ...(j.ipv6_prefixes ?? []).map((p) => p.ipv6_prefix),
    ],
  },
  {
    // Microsoft publishes Azure's "Service Tags" under a weekly file name, linked from this download page.
    name: 'azure',
    url: async () => {
      const res = await fetch('https://www.microsoft.com/en-us/download/details.aspx?id=56519', {
        signal: AbortSignal.timeout(30_000),
      });
      return (
        (await res.text()).match(
          /https:\/\/download\.microsoft\.com\/download\/[\w/.-]+\/ServiceTags_Public_\d{8}\.json/,
        )?.[0] ?? null
      );
    },
    min: 1000,
    pick: (j) => j.values?.find((v) => v.name === 'AzureCloud')?.properties?.addressPrefixes ?? [],
  },
];

/** The CIDR strings of one provider's JSON (anything that is not a valid CIDR is left out). */
export function pickRanges(source: string, json: unknown): string[] {
  const s = SOURCES.find((x) => x.name === source);
  return s && json && typeof json === 'object'
    ? s.pick(json as Prefixes).filter((c): c is string => typeof c === 'string' && !!cidrRange(c))
    : [];
}

type Range = [number, number] | [bigint, bigint];

function cidrRange(cidr: string): Range | null {
  const [addr, bits] = cidr.trim().split('/');
  const p = Number(bits);
  const version = isIP(addr ?? '');
  if (!Number.isInteger(p) || p < 0 || p > (version === 4 ? 32 : 128) || !version) return null;
  if (version === 4) {
    const size = 2 ** (32 - p);
    const start = Math.floor(ipv4(addr) / size) * size;
    return [start, start + size - 1];
  }
  // IPv6 by its first 64 bits, like geoip.ts (a prefix longer than /64 covers its whole /64).
  const host = (BigInt(1) << BigInt(Math.max(0, 64 - p))) - BigInt(1);
  const start = ipv6High(addr) & ~host;
  return [start, start | host];
}

export interface RangeTable {
  v4Start: Float64Array;
  v4End: Float64Array;
  v6Start: BigUint64Array;
  v6End: BigUint64Array;
}

/** Sorted, merged ranges of `cidrs` for binary search; invalid entries are skipped. */
export function buildTable(cidrs: string[]): RangeTable {
  const v4: [number, number][] = [];
  const v6: [bigint, bigint][] = [];
  for (const c of cidrs) {
    const r = cidrRange(c);
    if (r) (typeof r[0] === 'number' ? v4 : v6).push(r as never);
  }
  const merge = <T extends number | bigint>(ranges: [T, T][]) => {
    ranges.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    const out: [T, T][] = [];
    for (const r of ranges) {
      const last = out.at(-1);
      if (last && r[0] <= last[1]) last[1] = r[1] > last[1] ? r[1] : last[1];
      else out.push([r[0], r[1]]);
    }
    return out;
  };
  const m4 = merge(v4);
  const m6 = merge(v6);
  return {
    v4Start: Float64Array.from(m4.map((r) => r[0])),
    v4End: Float64Array.from(m4.map((r) => r[1])),
    v6Start: BigUint64Array.from(m6.map((r) => r[0])),
    v6End: BigUint64Array.from(m6.map((r) => r[1])),
  };
}

export function inTable(table: RangeTable, ip: string | null): boolean {
  const version = ip ? isIP(ip) : 0;
  if (!ip || !version) return false;
  const [starts, ends, key] =
    version === 4
      ? [table.v4Start, table.v4End, ipv4(ip)]
      : [table.v6Start, table.v6End, ipv6High(ip.toLowerCase())];
  const i = floor(starts as ArrayLike<number | bigint>, key);
  return i >= 0 && key <= ends[i];
}

// ---------------------------------------------------------------------------------------------- the local files

const REFRESH_MS = 7 * 86_400_000;
const RETRY_MS = 3_600_000;

const state = globalThis as typeof globalThis & {
  __pdfNovaDc?: { table: RangeTable | null; loadedAt: number; stale: boolean; loading: Promise<void> | null };
};

/** One provider's ranges: a fresh download when the file is older than a week, else (or on failure) the file. */
async function sourceRanges(
  s: (typeof SOURCES)[number],
  dataDir: string,
): Promise<{ cidrs: string[]; ok: boolean }> {
  const path = join(dataDir, `ipranges-${s.name}.txt`);
  const mtime = (await stat(path).catch(() => null))?.mtimeMs ?? 0;
  if (Date.now() - mtime > REFRESH_MS) {
    try {
      const url = await s.url();
      const res = url ? await fetch(url, { signal: AbortSignal.timeout(60_000) }) : null;
      const cidrs = res?.ok ? pickRanges(s.name, await res.json()) : [];
      if (cidrs.length >= s.min) {
        await mkdir(dataDir, { recursive: true });
        await writeFile(`${path}.tmp`, cidrs.join('\n'));
        await rename(`${path}.tmp`, path);
        return { cidrs, ok: true };
      }
    } catch {
      // Keep the file we have.
    }
  }
  const old = mtime ? (await readFile(path, 'utf8').catch(() => '')).split('\n') : [];
  return { cidrs: old, ok: Date.now() - mtime <= REFRESH_MS };
}

async function load(dataDir: string): Promise<void> {
  const dc = state.__pdfNovaDc!;
  const results = await Promise.all(SOURCES.map((s) => sourceRanges(s, dataDir)));
  dc.table = buildTable([...BUILT_IN, ...results.flatMap((r) => r.cidrs)]);
  dc.loadedAt = Date.now();
  dc.stale = results.some((r) => !r.ok);
  if (dc.stale)
    console.warn(
      `[analytics] data-center IP ranges: ${results.filter((r) => !r.ok).length} provider file(s) not refreshed`,
    );
}

/**
 * True when `ip` belongs to a data-center / crawler network. Never throws; until the provider files are loaded
 * (first call after start) it waits for them, and without them only BUILT_IN applies.
 */
export async function isDataCenterIp(ip: string | null, dataDir: string): Promise<boolean> {
  const dc = (state.__pdfNovaDc ??= { table: null, loadedAt: 0, stale: false, loading: null });
  const due = !dc.table || Date.now() - dc.loadedAt > (dc.stale ? RETRY_MS : REFRESH_MS);
  if (due && !dc.loading)
    dc.loading = load(dataDir)
      .catch(() => {})
      .finally(() => (dc.loading = null));
  if (!dc.table && dc.loading) await dc.loading;
  return inTable(dc.table ?? buildTable(BUILT_IN), ip);
}
