import { afterEach, describe, expect, it, vi } from 'vitest';
import { isAdminLocale, isAdminNamespace } from '@/features/admin/locales';
import { getTool, TOOLS } from '@/features/tools/registry';
import { compareMessages, hasErrors } from './check';
import { isLocale, LOCALE_READY, LOCALES, localeDir, localizePath, splitLocale } from './config';
import {
  getLocalizedTools,
  getToolDictionary,
  getWorkspaceMessages,
  pageLocales,
  rawMessages,
  rawWorkspaceMessages,
} from './dictionaries';
import { fmt, mergeMessages, type Plural } from './format';
import { plural } from './intl';
import en from './messages/en';
import enWorkspaces from './messages/en/workspaces';
import { isToolTranslated, localizeTool, toolText } from './tools';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('locale paths', () => {
  it('keeps English unprefixed and prefixes other locales', () => {
    expect(localizePath('en', '/merge-pdf')).toBe('/merge-pdf');
    expect(localizePath('en', '/')).toBe('/');
    expect(localizePath('fr', '/merge-pdf')).toBe('/fr/merge-pdf');
    expect(localizePath('fr', '/')).toBe('/fr');
    expect(localizePath('ar', '/tools#convert')).toBe('/ar/tools#convert');
    expect(localizePath('de', '/?x=1')).toBe('/de?x=1');
    expect(localizePath('de', '/sign-in?next=%2Faccount')).toBe('/de/sign-in?next=%2Faccount');
  });

  it('leaves external, hash and API links alone', () => {
    for (const href of [
      'https://example.org/a',
      '//cdn.example.org/x',
      '#faq',
      'mailto:a@b.c',
      '/api/health',
    ])
      expect(localizePath('fr', href)).toBe(href);
  });

  it('splits a pathname into locale and locale-free path (internal /en/… included)', () => {
    expect(splitLocale('/fr/merge-pdf')).toEqual({ locale: 'fr', path: '/merge-pdf' });
    expect(splitLocale('/fr')).toEqual({ locale: 'fr', path: '/' });
    expect(splitLocale('/merge-pdf')).toEqual({ locale: 'en', path: '/merge-pdf' });
    expect(splitLocale('/en/merge-pdf')).toEqual({ locale: 'en', path: '/merge-pdf' });
    expect(splitLocale('/')).toEqual({ locale: 'en', path: '/' });
    expect(splitLocale('/xx/merge-pdf')).toEqual({ locale: 'en', path: '/xx/merge-pdf' });
    for (const locale of LOCALES) expect(splitLocale(localizePath(locale, '/tools')).path).toBe('/tools');
  });

  it('knows its locales and directions', () => {
    expect(LOCALES).toEqual(['en', 'fr', 'es', 'de', 'it', 'ar']);
    expect(isLocale('fr')).toBe(true);
    expect(isLocale('xx')).toBe(false);
    expect(localeDir('ar')).toBe('rtl');
    expect(localeDir('fr')).toBe('ltr');
  });

  it('builds absolute URLs with and without a base path', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://pdf.example.org');
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/pdf-nova');
    const { absoluteUrl } = await import('@/config/site');
    expect(absoluteUrl(localizePath('fr', '/merge-pdf'))).toBe(
      'https://pdf.example.org/pdf-nova/fr/merge-pdf',
    );
    expect(absoluteUrl(localizePath('en', '/'))).toBe('https://pdf.example.org/pdf-nova');
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '');
    vi.resetModules();
    const root = await import('@/config/site');
    expect(root.absoluteUrl(localizePath('fr', '/'))).toBe('https://pdf.example.org/fr');
    expect(root.absoluteUrl(localizePath('en', '/merge-pdf'))).toBe('https://pdf.example.org/merge-pdf');
  });
});

describe('dictionaries', () => {
  it('formats placeholders', () => {
    expect(fmt('Is {tool} free?', { tool: 'Merge PDF' })).toBe('Is Merge PDF free?');
    expect(fmt('{a} {missing}', { a: 1 })).toBe('1 {missing}');
  });

  it('falls back to English for missing, empty and outdated entries', () => {
    const base = { a: 'A', b: 'B', list: ['x', 'y'], nested: { c: 'C' } };
    expect(
      mergeMessages(base, { a: 'Á', b: '  ', list: ['only one'], nested: {}, extra: 'ignored' }),
    ).toEqual({
      a: 'Á',
      b: 'B',
      list: ['x', 'y'],
      nested: { c: 'C' },
    });
    expect(mergeMessages(base, { list: ['1', ''] })).toEqual({ ...base, list: ['1', 'y'] });
  });

  it('reports missing, empty, extra and mismatched keys', () => {
    const report = compareMessages(
      { a: 'A {n}', b: 'B', c: ['1', '2'], d: { e: 'E' } },
      { a: 'Á', b: '', c: ['1'], d: { e: 'É', z: 'Z' } },
    );
    expect(report.empty).toEqual(['b']);
    expect(report.extra).toEqual(['d.z']);
    expect(report.mismatched).toEqual(['a (placeholders {n} vs {})', 'c (list of 2 expected)']);
    expect(hasErrors(report)).toBe(true);
    expect(compareMessages({ a: 'A' }, {}).missing).toEqual(['a']);
  });

  it('has a complete French UI dictionary and no structural errors in any locale', async () => {
    const fr = compareMessages(en, await rawMessages('fr'), '', undefined, 'fr');
    expect(fr.missing).toEqual([]);
    expect(fr.empty).toEqual([]);
    for (const locale of LOCALES) {
      const report = compareMessages(en, await rawMessages(locale), '', undefined, locale);
      expect({ locale, extra: report.extra, mismatched: report.mismatched }).toEqual({
        locale,
        extra: [],
        mismatched: [],
      });
    }
  });

  it('has valid workspace strings: no structural errors, and French complete once a namespace is started', async () => {
    for (const locale of LOCALES) {
      const translated = (await rawWorkspaceMessages(locale)) as Record<string, unknown>;
      for (const [ns, english] of Object.entries(enWorkspaces)) {
        const report = compareMessages(english, translated[ns], ns, undefined, locale);
        expect({ locale, extra: report.extra, mismatched: report.mismatched }).toEqual({
          locale,
          extra: [],
          mismatched: [],
        });
        // A namespace a translator has started must be finished (untouched skeletons fall back to English).
        const started = report.missing.length + report.empty.length < report.total;
        if (locale === 'fr' && started)
          expect({ ns, gaps: [...report.missing, ...report.empty] }).toEqual({ ns, gaps: [] });
      }
    }
    // Loads every locale's dictionaries: slow on a busy machine.
  }, 30_000);

  it('has the admin dashboard complete in French and Arabic, and no admin files in other languages', async () => {
    for (const locale of LOCALES.filter((l) => l !== 'en')) {
      const translated = (await rawWorkspaceMessages(locale)) as Record<string, unknown>;
      for (const [ns, english] of Object.entries(enWorkspaces).filter(([ns]) => isAdminNamespace(ns))) {
        if (!isAdminLocale(locale)) {
          expect({ locale, ns, file: translated[ns] }).toEqual({ locale, ns, file: undefined });
          continue;
        }
        const report = compareMessages(english, translated[ns], ns, undefined, locale);
        expect({ locale, ns, gaps: [...report.missing, ...report.empty] }).toEqual({ locale, ns, gaps: [] });
      }
    }
    // Loads every locale's dictionaries: slow on a busy machine.
  }, 30_000);

  it('sends a page only the namespaces it asks for, merged over English (nothing on English pages)', async () => {
    const names = Object.keys(enWorkspaces);
    expect(await getWorkspaceMessages('en', names)).toBeUndefined();
    const fr = (await getWorkspaceMessages('fr', ['merge', 'errors.ranges', 'no-such-namespace'])) as Record<
      string,
      Record<string, unknown>
    >;
    expect(Object.keys(fr)).toEqual(['merge', 'errors']);
    expect(Object.keys(fr.errors)).toEqual(['ranges']);
    // Every published locale is translated now, so Arabic sends its own merge strings.
    expect(Object.keys((await getWorkspaceMessages('ar', ['merge'])) ?? {})).toEqual(['merge']);
  });

  it('formats plurals with the rules of each language', () => {
    const pages = { one: '{count} page', other: '{count} pages' } as Plural;
    expect(plural('en', pages, 1)).toBe('1 page');
    expect(plural('en', pages, 1200)).toBe('1,200 pages');
    expect(plural('fr', { one: '{count} page', other: '{count} pages' }, 0)).toBe('0 page');
    const ar = { zero: 'z', one: 'o', two: 't', few: 'f{count}', many: 'm{count}', other: 'x{count}' };
    expect([0, 1, 2, 3, 11, 100].map((n) => plural('ar', ar, n))).toEqual([
      'z',
      'o',
      't',
      'f3',
      'm11',
      'x100',
    ]);
    // A category the translation lacks uses `other`; a plural with an empty `other` keeps English entirely.
    expect(plural('ar', { other: '{count} ص' }, 2)).toBe('2 ص');
    expect(mergeMessages({ p: pages }, { p: { one: 'une', other: '' } })).toEqual({ p: pages });
    expect(mergeMessages({ p: pages }, { p: { one: 'x', few: 'y', other: 'z' } })).toEqual({
      p: { one: 'x', few: 'y', other: 'z' },
    });
    const report = compareMessages(
      { p: pages },
      { p: { one: 'a', other: 'b {n}', bad: 'c' } },
      '',
      undefined,
      'ar',
    );
    expect(report.missing).toEqual(['p.zero', 'p.two', 'p.few', 'p.many']);
    expect(report.extra).toEqual(['p.bad']);
    expect(report.mismatched).toEqual(['p.other (placeholders {count} vs {n})']);
  });

  it('has structurally valid tool dictionaries (translations may lag behind new tools)', async () => {
    const english = { categories: {}, tools: Object.fromEntries(TOOLS.map((t) => [t.slug, toolText(t)])) };
    for (const locale of LOCALES) {
      const dict = await getToolDictionary(locale);
      const report = compareMessages(english, { categories: {}, tools: dict.tools });
      expect({ locale, extra: report.extra, mismatched: report.mismatched }).toEqual({
        locale,
        extra: [],
        mismatched: [],
      });
    }
    // Loads every locale's tool files: slow on the first (cold) transform.
  }, 30_000);

  it('localizes tools field by field and keeps English where a translation is missing', async () => {
    const merge = getTool('merge-pdf')!;
    const partial = localizeTool(merge, { name: 'Fusionner', seo: { h1: '' } });
    expect(partial.name).toBe('Fusionner');
    expect(partial.seo.h1).toBe(merge.seo.h1);
    expect(partial.benefits.map((b) => b.icon)).toEqual(merge.benefits.map((b) => b.icon));
    expect(isToolTranslated({ name: 'Fusionner' })).toBe(false);

    const fr = await getLocalizedTools('fr');
    expect(fr.require('merge-pdf').name).toBe('Fusionner des PDF');
    expect(fr.require('merge-pdf').slug).toBe('merge-pdf');
    expect(fr.translated('merge-pdf')).toBe(true);
    expect((await getLocalizedTools('de')).require('merge-pdf').name).toBe('PDF zusammenfügen');
  });

  it('publishes tool pages only in ready locales with a translation', async () => {
    expect(await pageLocales()).toEqual(LOCALES.filter((l) => LOCALE_READY[l]));
    expect(await pageLocales('merge-pdf')).toEqual(expect.arrayContaining(['en', 'fr']));
  });
});

describe('hreflang metadata', () => {
  it('links every published language plus x-default, and noindexes unpublished ones', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://pdf.example.org');
    const { buildMetadata } = await import('@/lib/seo/metadata');
    const fr = buildMetadata({
      title: 'Fusionner',
      description: 'd',
      path: '/merge-pdf',
      locale: 'fr',
      locales: ['en', 'fr'],
    });
    expect(fr.alternates).toEqual({
      canonical: 'https://pdf.example.org/fr/merge-pdf',
      languages: {
        en: 'https://pdf.example.org/merge-pdf',
        fr: 'https://pdf.example.org/fr/merge-pdf',
        'x-default': 'https://pdf.example.org/merge-pdf',
      },
    });
    expect(fr.robots).toMatchObject({ index: true });
    expect(fr.openGraph).toMatchObject({ locale: 'fr_FR', url: 'https://pdf.example.org/fr/merge-pdf' });

    const de = buildMetadata({
      title: 'Merge',
      description: 'd',
      path: '/merge-pdf',
      locale: 'de',
      locales: ['en', 'fr'],
    });
    expect(de.alternates).toEqual({ canonical: 'https://pdf.example.org/de/merge-pdf' });
    expect(de.robots).toMatchObject({ index: false, follow: true });

    const home = buildMetadata({ title: 'Home', description: 'd', path: '/', locale: 'en' });
    expect(home.alternates?.languages).toMatchObject({ fr: 'https://pdf.example.org/fr' });

    const privateFr = buildMetadata({
      title: 'F',
      description: 'd',
      path: '/files',
      locale: 'fr',
      noindex: true,
    });
    expect(privateFr.alternates).toEqual({ canonical: 'https://pdf.example.org/fr/files' });
    expect(privateFr.robots).toMatchObject({ index: false });
  });
});
