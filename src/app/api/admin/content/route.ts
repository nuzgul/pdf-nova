import type { DatabaseSync } from 'node:sqlite';
import { revalidatePath } from 'next/cache';
import { getTool } from '@/features/tools/registry';
import { isLocale, LOCALES, type Locale } from '@/i18n/config';
import { getLocalizedTools, getMessages } from '@/i18n/dictionaries';
import { adminRoute, audit, badRequest, readJson, requirePermission } from '@/services/admin/guard';
import { NO_STORE } from '@/services/api/errors';
import {
  CONTENT_KINDS,
  ContentError,
  homeKeys,
  SLUG,
  validateContent,
  type ContentKind,
} from '@/services/content/model';
import { seoPages } from '@/services/content/pages';
import { deleteEntry, getEntry, publishEntry, saveDraft, unpublishEntry } from '@/services/content/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Body = Record<string, unknown>;

/** A form value that differs from the default (an unchanged default is not stored as an override). */
const changed = (value: unknown, fallback: string) =>
  typeof value === 'string' && value.trim() && value.trim() !== fallback ? value : undefined;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The admin forms (features/admin/AdminActions ActionForm) post flat strings; this builds the entry. */
async function fromForm(
  db: DatabaseSync,
  kind: ContentKind,
  key: string,
  locale: Locale,
  body: Body,
): Promise<unknown> {
  switch (kind) {
    case 'seo': {
      const page = (await seoPages(locale)).find((p) => p.path === key)!;
      return {
        title: changed(body.title, page.title),
        description: changed(body.description, page.description),
        image: body.image,
        noindex: body.noindex === 'yes' || undefined,
        sitemap: body.sitemap === 'exclude' ? false : undefined,
      };
    }
    case 'tool': {
      const tool = (await getLocalizedTools(locale)).require(key);
      const howTo = String(body.howTo ?? '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const faqs: { q: string; a: string }[] = [];
      for (let i = 0; i < 20; i++) {
        const q = String(body[`faq${i}q`] ?? '').trim();
        const a = String(body[`faq${i}a`] ?? '').trim();
        if (q || a) faqs.push({ q, a });
      }
      return {
        h1: changed(body.h1, tool.seo.h1),
        intro: changed(body.intro, tool.seo.intro),
        howTo: howTo.length && !same(howTo, tool.howTo) ? howTo : undefined,
        faqs:
          faqs.length &&
          !same(
            faqs,
            tool.faqs.map(({ q, a }) => ({ q, a })),
          )
            ? faqs
            : undefined,
      };
    }
    case 'home': {
      // The form posts one section at a time (fields `h.<path>`): other sections keep their draft values.
      const next: Record<string, string> = { ...(getEntry(db, 'home', 'home', locale)?.draft as object) };
      for (const [path, fallback] of Object.entries(homeKeys((await getMessages(locale)).home))) {
        if (!(`h.${path}` in body)) continue;
        const value = changed(body[`h.${path}`], fallback);
        if (value === undefined) delete next[path];
        else next[path] = value;
      }
      return next;
    }
    case 'article':
      return { title: body.title, description: body.description, body: body.body, image: body.image };
  }
}

async function checkKey(kind: ContentKind, key: string, locale: Locale): Promise<void> {
  const ok =
    kind === 'seo'
      ? (await seoPages(locale)).some((p) => p.path === key)
      : kind === 'tool'
        ? Boolean(getTool(key))
        : kind === 'home'
          ? key === 'home'
          : SLUG.test(key);
  if (!ok)
    badRequest(
      kind === 'article'
        ? 'Slug: lowercase letters, digits and hyphens only (at most 80).'
        : 'This page is not editable here.',
    );
}

/** The internal routes (app/[lang]/…) whose cached HTML shows this entry. */
function affectedPaths(kind: ContentKind, key: string, locale: Locale): string[] {
  const route = (l: Locale, path: string) => `/${l}${path === '/' ? '' : path}`;
  switch (kind) {
    case 'seo': // a noindex change also changes the hreflang of the other languages
      return [...LOCALES.map((l) => route(l, key)), '/sitemap.xml'];
    case 'tool': // the directory shows tool intros too
      return [route(locale, `/${key}`), route(locale, '/tools')];
    case 'home':
      return [route(locale, '/')];
    case 'article': // hreflang of the article and the list follow the languages it is published in
      return [...LOCALES.flatMap((l) => [route(l, '/blog'), route(l, `/blog/${key}`)]), '/sitemap.xml'];
  }
}

/**
 * POST /api/admin/content { action: save | publish | unpublish | delete, kind, key, locale, …form fields }.
 * save stores a validated draft (visitors see nothing until publish); publish/unpublish/delete regenerate the
 * affected pages (revalidatePath) so the live HTML changes without a rebuild. Audited without the text itself.
 */
export const POST = adminRoute('content.read', async (request, admin) => {
  const body = await readJson(request, 400 * 1024);
  requirePermission(admin, 'content.write');
  const kind = body.kind as ContentKind;
  const locale = body.locale;
  const key = String(body.key ?? '').trim();
  if (!CONTENT_KINDS.includes(kind)) badRequest('Unknown content type.');
  if (!isLocale(locale)) return badRequest('Unknown language.');
  await checkKey(kind, key, locale);
  const target = { type: `content.${kind}`, id: `${key} [${locale}]` };

  if (body.action === 'save') {
    let saved: { data: object; warnings: string[] };
    try {
      saved = validateContent(
        kind,
        await fromForm(admin.db, kind, key, locale, body),
        new Set(Object.keys(homeKeys((await getMessages(locale)).home))),
      );
    } catch (error) {
      if (error instanceof ContentError) return badRequest(error.message);
      throw error;
    }
    const status = saveDraft(admin.db, kind, key, locale, saved.data as never, admin.userId);
    const fields = Object.keys(saved.data);
    audit(admin, 'content.save', target, `Draft saved: ${fields.join(', ') || 'no overrides'}`);
    return Response.json({ ok: true, status, warnings: saved.warnings }, { headers: NO_STORE });
  }

  const actions = { publish: publishEntry, unpublish: unpublishEntry, delete: deleteEntry } as const;
  const action = body.action as keyof typeof actions;
  if (!Object.hasOwn(actions, action)) return badRequest('Unknown action.');
  const done =
    action === 'publish'
      ? publishEntry(admin.db, kind, key, locale, admin.userId)
      : actions[action](admin.db, kind, key, locale);
  if (!done) return badRequest(action === 'publish' ? 'Save a draft first.' : 'Nothing to change.');
  for (const path of affectedPaths(kind, key, locale)) revalidatePath(path);
  audit(admin, `content.${action}`, target);
  return Response.json({ ok: true }, { headers: NO_STORE });
});
