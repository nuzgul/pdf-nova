// CI dependency audit: `npm audit --omit=dev --json | node scripts/audit-check.mjs`.
// Fails on any high or critical advisory except those listed below, each with why it does not reach the site.
// Remove an entry as soon as a fixed version exists (then `npm update` the package instead).
const IGNORED = {
  // picomatch ReDoS (no fixed release as of 2026-11-18). Only reached through vitest, which better-auth lists as an
  // optional peer (its test helpers); the site never runs vitest or matches user-given globs.
  'GHSA-fc5q-39xc-vjpf': 'picomatch via vitest (test runner, never run by the site)',
};

let input = '';
for await (const chunk of process.stdin) input += chunk;
const { vulnerabilities = {} } = JSON.parse(input.replace(/^﻿/, ''));
const failing = Object.values(vulnerabilities)
  .flatMap((v) => v.via.filter((a) => typeof a === 'object'))
  .filter((a) => ['high', 'critical'].includes(a.severity))
  .filter((a) => !Object.keys(IGNORED).some((id) => a.url?.endsWith(id)));

for (const a of failing) console.error(`${a.severity}: ${a.name} — ${a.title} (${a.url})`);
for (const [id, why] of Object.entries(IGNORED)) console.log(`ignored ${id}: ${why}`);
process.exit(failing.length ? 1 : 0);
