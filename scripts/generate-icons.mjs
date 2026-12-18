#!/usr/bin/env node
/**
 * Generates the icon modules in src/components/icons from @material-symbols/svg-400:
 *   ic/<name>.ts  one path constant per file, so a page's JavaScript carries only the icons it imports
 *   paths.ts      re-exports them: the import site for client code (`import { ic_close } from '…/paths'`)
 *   icon-map.ts   name → path map for the server <Icon> and other server code (never imported by client code)
 *
 * Stitch screens use the "Material Symbols Outlined" icon font (≈1 MB). We ship
 * only the icons we reference, as inline SVG path data, so there is no icon
 * font download and no FOUT / layout shift.
 *
 * Icons are discovered by scanning src/ for:
 *   <Icon name="call_merge" …>      name="…"
 *   icon: 'call_merge'               (tool registry, nav config, …)
 *   icon="…" / leadingIcon="…" / trailingIcon="…"
 * Append `_fill` to use the filled variant (e.g. name="verified_fill").
 *
 * Run: npm run icons   (also runs automatically before dev/build)
 */
import { readFile, writeFile, readdir, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const pkgDir = path.join(root, 'node_modules/@material-symbols/svg-400/outlined');
const iconsDir = path.join(srcDir, 'components/icons');
const outFile = path.join(iconsDir, 'paths.ts');
const mapFile = path.join(iconsDir, 'icon-map.ts');
const leafDir = path.join(iconsDir, 'ic');
/**
 * Some names used by Stitch (the icon *font* supports aliases such as
 * auto_awesome / expand_more) are missing from the npm SVG package. Those are
 * fetched once from Google's Material Symbols CDN and committed here so builds
 * stay offline and deterministic.
 */
const extraDir = path.join(root, 'scripts/icons-extra');

/** Icons always generated even if not found by the scanner (e.g. built dynamically). */
const ALWAYS = ['close', 'menu', 'search', 'check', 'arrow_forward', 'expand_more', 'error', 'info'];

const PATTERN = /\b(?:name|icon|leadingIcon|trailingIcon|iconName)\s*[=:]\s*\{?\s*["'`]([a-z0-9_]+)["'`]/g;
/** Client components import individual path constants: import { ic_close } from '…/paths'. */
const NAMED_IMPORT = /\bic_([a-z0-9_]+)\b/g;

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (/\.(tsx?|mdx?)$/.test(entry.name) && ![outFile, mapFile].includes(full) && dir !== leafDir)
      out.push(full);
  }
  return out;
}

function resolveSvg(name) {
  const direct = path.join(pkgDir, `${name}.svg`);
  if (existsSync(direct)) return direct;
  if (name.endsWith('_fill')) {
    const filled = path.join(pkgDir, `${name.slice(0, -5)}-fill.svg`);
    if (existsSync(filled)) return filled;
  }
  const extra = path.join(extraDir, `${name}.svg`);
  if (existsSync(extra)) return extra;
  return null;
}

/** Try Google's CDN for a name missing from the npm package; cache it in scripts/icons-extra. */
async function fetchExtra(name) {
  if (!/^[a-z0-9_]+$/.test(name) || process.env.ICONS_OFFLINE) return null;
  const fill = name.endsWith('_fill');
  const base = fill ? name.slice(0, -5) : name;
  const url = `https://fonts.gstatic.com/s/i/short-term/release/materialsymbolsoutlined/${base}/${fill ? 'fill1' : 'default'}/48px.svg`;
  try {
    const svg = execFileSync('curl', ['-sSfL', '-m', '15', url], {
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString();
    if (!svg.includes('<path')) return null;
    await mkdir(extraDir, { recursive: true });
    const file = path.join(extraDir, `${name}.svg`);
    await writeFile(file, svg);
    console.log(`icons: fetched "${name}" from the Material Symbols CDN`);
    return file;
  } catch {
    return null;
  }
}

// Names that matched the scanner but are not icons (e.g. form field names) — skip the CDN lookup.
const missingFile = path.join(extraDir, 'not-icons.txt');
const knownMissing = new Set(
  existsSync(missingFile)
    ? (await readFile(missingFile, 'utf8'))
        .split(/\r?\n/)
        .map((name) => name.trim())
        .filter(Boolean)
    : [],
);
const newlyMissing = [];

const names = new Set(ALWAYS);
for (const file of await walk(srcDir)) {
  const text = await readFile(file, 'utf8');
  for (const [, name] of text.matchAll(PATTERN)) names.add(name);
  for (const [, name] of text.matchAll(NAMED_IMPORT)) names.add(name);
}

const entries = [];
const skipped = [];
for (const name of [...names].sort()) {
  let svg = resolveSvg(name);
  if (!svg && !knownMissing.has(name)) {
    svg = await fetchExtra(name);
    if (!svg) newlyMissing.push(name);
  }
  if (!svg) {
    skipped.push(name);
    continue;
  }
  const markup = await readFile(svg, 'utf8');
  const d = [...markup.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]).join(' ');
  if (!d) throw new Error(`No path data in ${svg}`);
  entries.push([name, d]);
}

const header = `// AUTO-GENERATED by scripts/generate-icons.mjs — do not edit by hand.
// Material Symbols Outlined (Apache-2.0), viewBox "0 -960 960 960".
// Run \`npm run icons\` after referencing a new icon name.
`;
const files = new Map([
  [
    outFile,
    `${header}//
// Client components: import individual constants, e.g.
//   import { ic_close } from '@/components/icons/paths';  <SvgIcon d={ic_close} />
// Each constant is its own module (./ic), so a page's JavaScript carries only the icons it uses.
// Server components: <Icon name="close" /> (icon-map.ts, never shipped to the browser).

${entries.map(([n]) => `export { ic_${n} } from './ic/${n}';`).join('\n')}

export type { IconName } from './icon-map';
`,
  ],
  [
    mapFile,
    `${header}// Name → path map for server code (<Icon>, the tool index). Client components import from ./paths.

${entries.map(([n]) => `import { ic_${n} } from './ic/${n}';`).join('\n')}

export const ICON_PATHS = {
${entries.map(([n]) => `  ${JSON.stringify(n)}: ic_${n},`).join('\n')}
} as const;

export type IconName = keyof typeof ICON_PATHS;
`,
  ],
  ...entries.map(([n, d]) => [
    path.join(leafDir, `${n}.ts`),
    `export const ic_${n} = ${JSON.stringify(d)};\n`,
  ]),
]);

await mkdir(leafDir, { recursive: true });
let changed = 0;
for (const [file, text] of files) {
  const previous = existsSync(file) ? await readFile(file, 'utf8') : '';
  if (previous.replace(/\r\n/g, '\n') === text) continue;
  await writeFile(file, text);
  changed++;
}
for (const name of await readdir(leafDir)) {
  if (files.has(path.join(leafDir, name))) continue;
  await rm(path.join(leafDir, name)); // an icon nothing references any more
  changed++;
}
console.log(
  changed
    ? `icons: wrote ${entries.length} icons to ${path.relative(root, iconsDir)} (${changed} files changed)`
    : `icons: ${entries.length} icons up to date`,
);
if (newlyMissing.length) {
  await mkdir(extraDir, { recursive: true });
  await writeFile(missingFile, [...knownMissing, ...newlyMissing].sort().join('\n') + '\n');
}
// Strings like name="password" also match the scanner; only report plausible icon names.
const suspicious = skipped.filter((n) => n.includes('_') || n.length > 3);
if (suspicious.length && process.env.ICONS_VERBOSE) {
  console.log(`icons: ignored ${suspicious.length} non-icon matches: ${suspicious.join(', ')}`);
}
