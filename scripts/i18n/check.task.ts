/**
 * `npm run i18n:check` — reports, per locale, missing / empty / extra / mismatched keys in the UI
 * dictionaries (src/i18n/messages/<locale>/*.ts, compared with en), in the workspace strings
 * (src/i18n/messages/<locale>/workspaces/*, per namespace) and in the tool text
 * (src/i18n/messages/<locale>/tools/*, compared with the registry). Missing and empty keys fall back to
 * English and are only reported; extra keys and mismatches (wrong type, list length, {placeholders})
 * fail the check. Also warns when en/tools is out of date with the registry (run `npm run i18n:extract`).
 */
import { isAdminLocale, isAdminNamespace } from '@/features/admin/locales';
import { expect, test } from 'vitest';
import { TOOL_CATEGORIES, TOOLS } from '@/features/tools/registry';
import { compareMessages, hasErrors, type KeyReport } from '@/i18n/check';
import { LOCALE_READY, LOCALES } from '@/i18n/config';
import { getToolDictionary, rawMessages, rawWorkspaceMessages } from '@/i18n/dictionaries';
import en from '@/i18n/messages/en';
import enWorkspaces from '@/i18n/messages/en/workspaces';
import englishTools from '@/i18n/messages/en/tools';
import { toolText } from '@/i18n/tools';

const LIST_LIMIT = 40;

function list(title: string, keys: string[]) {
  if (keys.length === 0) return '';
  const shown = keys.slice(0, LIST_LIMIT).map((k) => `    ${k}`);
  if (keys.length > LIST_LIMIT) shown.push(`    … and ${keys.length - LIST_LIMIT} more`);
  return `  ${title} (${keys.length}):\n${shown.join('\n')}\n`;
}

function summary(report: KeyReport) {
  const done = report.total - report.missing.length - report.empty.length;
  return `${done}/${report.total} translated, ${report.missing.length} missing, ${report.empty.length} empty, ${report.extra.length} extra, ${report.mismatched.length} mismatched`;
}

test('i18n dictionaries', async () => {
  const englishToolSource = {
    categories: Object.fromEntries(
      TOOL_CATEGORIES.map((c) => [c.id, { name: c.name, description: c.description }]),
    ),
    tools: Object.fromEntries(TOOLS.map((t) => [t.slug, toolText(t)])),
  };
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const stale =
    Object.keys(englishTools.tools).length !== TOOLS.length ||
    TOOLS.some((t) => !same(toolText(t), englishTools.tools[t.slug])) ||
    TOOL_CATEGORIES.some((c) => !same(englishToolSource.categories[c.id], englishTools.categories[c.id]));
  const lines: string[] = [];
  if (stale) {
    lines.push(
      '⚠ src/i18n/messages/en/tools is out of date with the registry — run `npm run i18n:extract`.\n',
    );
  }

  let failed = false;
  for (const locale of LOCALES.filter((l) => l !== 'en')) {
    const ui = compareMessages(en, await rawMessages(locale), '', undefined, locale);
    const tools = compareMessages(englishToolSource, await getToolDictionary(locale));
    const translated = (await rawWorkspaceMessages(locale)) as Record<string, unknown>;
    const workspaces = Object.entries(enWorkspaces)
      // Admin namespaces exist only in the admin languages (src/features/admin/locales.ts).
      .filter(([ns]) => !isAdminNamespace(ns) || isAdminLocale(locale))
      .map(
        ([ns, english]) =>
          [`workspaces/${ns}`, compareMessages(english, translated[ns], ns, undefined, locale)] as const,
      );
    failed ||= hasErrors(ui) || hasErrors(tools) || workspaces.some(([, r]) => hasErrors(r));
    lines.push(`${locale}${LOCALE_READY[locale] ? ' (published)' : ' (not published: LOCALE_READY false)'}`);
    lines.push(`  UI:    ${summary(ui)}`);
    for (const [name, report] of workspaces) lines.push(`  ${name}: ${summary(report)}`);
    lines.push(`  tools: ${summary(tools)}`);
    for (const [name, report] of [['UI', ui] as const, ...workspaces, ['tools', tools] as const]) {
      // Gaps are listed once a translation has started (an untouched skeleton would list everything).
      const started = report.missing.length + report.empty.length < report.total;
      lines.push(
        list(`${name} extra (error)`, report.extra) +
          list(`${name} mismatched (error)`, report.mismatched) +
          (started ? list(`${name} missing`, report.missing) + list(`${name} empty`, report.empty) : ''),
      );
    }
  }
  // Straight to stdout: Vitest hides console output of passing tests.
  process.stdout.write(`\n${lines.filter(Boolean).join('\n')}\n`);
  expect(failed, 'extra or mismatched keys — see the report above').toBe(false);
});
