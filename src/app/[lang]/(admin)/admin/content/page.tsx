import { withBasePath } from '@/config/base-path';
import { ActionButton, ActionForm, type FormField } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import type { AdminFormat } from '@/features/admin/format';
import { getAdminText } from '@/features/admin/i18n';
import { Badge, Card, NoAccess, NotAvailable, PageHeader, Table, Td } from '@/features/admin/ui';
import { TOOLS } from '@/features/tools/registry';
import { isLocale, LOCALE_NAMES, LOCALES, localizePath, type Locale } from '@/i18n/config';
import { getLocalizedTools, getMessages } from '@/i18n/dictionaries';
import { fmt } from '@/i18n/format';
import Link from '@/i18n/Link';
import type { WorkspaceMessages } from '@/i18n/messages/en/workspaces';
import { cn } from '@/lib/utils/cn';
import { can } from '@/services/admin/rbac';
import { homeKeys, LIMITS, SLUG, type SeoData, type ToolData } from '@/services/content/model';
import { LEGAL_PATHS, seoPages, type SeoPage } from '@/services/content/pages';
import { getEntry, listEntries, type ContentEntry, type ContentStatus } from '@/services/content/store';

const API = '/api/admin/content';
const TAB_KEYS = ['seo', 'tools', 'home', 'blog'] as const;
type Tab = (typeof TAB_KEYS)[number];
type T = WorkspaceMessages['admin-content'];

type Search = {
  tab?: string;
  locale?: string;
  path?: string;
  tool?: string;
  section?: string;
  slug?: string;
};

const href = (params: Search) =>
  `/admin/content?${new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][])}`;

function StatusBadge({ status, t }: { status?: ContentStatus; t: T }) {
  if (!status) return <Badge>{t.status.default}</Badge>;
  if (status === 'draft') return <Badge tone="warn">{t.status.draft}</Badge>;
  if (status === 'changed') return <Badge tone="brand">{t.status.changed}</Badge>;
  return <Badge tone="ok">{t.status.published}</Badge>;
}

function Length({ text, warn }: { text: string; warn: number }) {
  return (
    <span
      className={cn(
        'text-label-sm tabular-nums',
        text.length > warn ? 'text-error' : 'text-on-surface-variant',
      )}
    >
      {text.length}/{warn}
    </span>
  );
}

/** Publish / unpublish / revert buttons and the preview link of one entry. */
function EntryActions({
  kind,
  entryKey,
  locale,
  entry,
  previewPath,
  removeLabel,
  t,
  f,
}: {
  kind: string;
  entryKey: string;
  locale: Locale;
  entry: ContentEntry | null;
  previewPath: string;
  removeLabel?: string;
  t: T;
  f: AdminFormat;
}) {
  const body = { kind, key: entryKey, locale };
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
      <StatusBadge status={entry?.status} t={t} />
      {entry && (
        <a
          href={withBasePath(`${API}/preview?path=${encodeURIComponent(localizePath(locale, previewPath))}`)}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center rounded-lg border border-outline-variant px-3 py-1.5 text-label-md hover:bg-surface-container"
        >
          {t.entry.previewDraft}
        </a>
      )}
      {entry && entry.status !== 'published' && (
        <ActionButton
          endpoint={API}
          body={{ ...body, action: 'publish' }}
          label={t.entry.publish}
          tone="primary"
          confirm={t.entry.publishConfirm}
        />
      )}
      {entry?.published && (
        <ActionButton
          endpoint={API}
          body={{ ...body, action: 'unpublish' }}
          label={t.entry.unpublish}
          confirm={t.entry.unpublishConfirm}
        />
      )}
      {entry && (
        <ActionButton
          endpoint={API}
          body={{ ...body, action: 'delete' }}
          label={removeLabel ?? t.entry.revert}
          tone="danger"
          confirm={t.entry.deleteConfirm}
        />
      )}
      {entry && (
        <span className="text-label-sm text-on-surface-variant">
          {fmt(t.entry.updated, { date: f.date(entry.updatedAt) })}
          {entry.publishedAt ? ` · ${fmt(t.entry.firstPublished, { date: f.date(entry.publishedAt) })}` : ''}
        </span>
      )}
    </div>
  );
}

export default async function AdminContent({ searchParams }: { searchParams: Promise<Search> }) {
  const admin = await adminPage('content.read');
  if (!admin) return <NoAccess />;
  const { t, f, locale: adminLocale } = await getAdminText('admin-content');
  const sp = await searchParams;
  const tab: Tab = sp.tab && (TAB_KEYS as readonly string[]).includes(sp.tab) ? (sp.tab as Tab) : 'seo';
  const locale: Locale = isLocale(sp.locale) ? sp.locale : 'en';
  const write = can(admin.role, 'content.write');

  return (
    <>
      <PageHeader title={t.title} intro={t.intro} />
      <nav
        aria-label={t.sectionsLabel}
        className="mb-3 flex flex-wrap gap-1 rounded-lg bg-surface-container p-1"
      >
        {TAB_KEYS.map((k) => (
          <Link
            key={k}
            href={href({ tab: k, locale })}
            aria-current={k === tab ? 'page' : undefined}
            className={cn(
              'rounded-md px-3 py-1 text-label-md',
              k === tab ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant',
            )}
          >
            {t.tabs[k]}
          </Link>
        ))}
      </nav>
      {tab !== 'blog' && (
        <nav aria-label={t.languageLabel} className="mb-4 flex flex-wrap gap-2 text-label-md">
          {LOCALES.map((l) => (
            <Link
              key={l}
              href={href({ ...sp, tab, locale: l })}
              aria-current={l === locale ? 'true' : undefined}
              className={cn(
                'rounded-md border px-2 py-0.5',
                l === locale ? 'border-primary text-primary' : 'border-hairline text-on-surface-variant',
              )}
            >
              {LOCALE_NAMES[l]}
            </Link>
          ))}
        </nav>
      )}
      {!write && <p className="mb-4 text-body-sm text-on-surface-variant">{t.readOnlyRole}</p>}
      {tab === 'seo' && (
        <SeoTab admin={admin} locale={locale} sp={sp} write={write} t={t} f={f} adminLocale={adminLocale} />
      )}
      {tab === 'tools' && (
        <ToolsTab admin={admin} locale={locale} sp={sp} write={write} t={t} f={f} adminLocale={adminLocale} />
      )}
      {tab === 'home' && (
        <HomeTab admin={admin} locale={locale} sp={sp} write={write} t={t} f={f} adminLocale={adminLocale} />
      )}
      {tab === 'blog' && <BlogTab admin={admin} sp={sp} write={write} t={t} f={f} />}
    </>
  );
}

type TabProps = {
  admin: NonNullable<Awaited<ReturnType<typeof adminPage>>>;
  locale: Locale;
  sp: Search;
  write: boolean;
  t: T;
  f: AdminFormat;
  /** The admin UI language (page and tool names), not the content language. */
  adminLocale: Locale;
};

async function SeoTab({ admin, locale, sp, write, t, f, adminLocale }: TabProps) {
  const [pages, adminTools] = await Promise.all([seoPages(locale), getLocalizedTools(adminLocale)]);
  const pageKeys: Record<string, keyof T['pages']> = {
    '/': 'home',
    '/tools': 'tools',
    '/pricing': 'pricing',
    '/blog': 'blog',
  };
  /** Page name in the admin language: fixed pages by path, tool pages by the tool's own name. */
  const label = (p: SeoPage) =>
    pageKeys[p.path] ? t.pages[pageKeys[p.path]] : (adminTools.get(p.path.slice(1))?.name ?? p.label);
  const entries = new Map(listEntries(admin.db, 'seo', locale).map((e) => [e.key, e]));
  const selected = pages.find((p) => p.path === sp.path);
  const entry = selected ? (entries.get(selected.path) ?? null) : null;
  const draft: SeoData = entry?.draft ?? {};
  return (
    <>
      {selected && (
        <Card title={`${label(selected)} (${selected.path}) — ${LOCALE_NAMES[locale]}`} className="mb-4">
          <p className="mb-3 text-body-sm text-on-surface-variant">
            {t.seo.keepDefault} {selected.absoluteTitle ? t.seo.homeTitleAsIs : t.seo.titleSuffix}{' '}
            {fmt(t.seo.aim, { title: LIMITS.titleWarn, description: LIMITS.descriptionWarn })}
          </p>
          {write ? (
            <ActionForm
              endpoint={API}
              base={{ action: 'save', kind: 'seo', key: selected.path, locale }}
              submit={t.entry.saveDraft}
              fields={[
                {
                  name: 'title',
                  label: fmt(t.seo.metaTitle, { max: LIMITS.titleMax }),
                  type: 'text',
                  defaultValue: draft.title ?? selected.title,
                },
                {
                  name: 'description',
                  label: fmt(t.seo.metaDescription, { max: LIMITS.descriptionMax }),
                  type: 'textarea',
                  maxLength: LIMITS.descriptionMax,
                  defaultValue: draft.description ?? selected.description,
                },
                {
                  name: 'image',
                  label: t.seo.image,
                  type: 'text',
                  defaultValue: draft.image ?? '',
                },
                {
                  name: 'noindex',
                  label: t.seo.searchEngines,
                  type: 'select',
                  defaultValue: draft.noindex ? 'yes' : '',
                  options: [
                    { value: '', label: t.seo.indexDefault },
                    { value: 'yes', label: t.seo.noindex },
                  ],
                },
                {
                  name: 'sitemap',
                  label: t.seo.sitemap,
                  type: 'select',
                  defaultValue: draft.sitemap === false ? 'exclude' : '',
                  options: [
                    { value: '', label: t.seo.sitemapInclude },
                    { value: 'exclude', label: t.seo.sitemapExclude },
                  ],
                },
              ]}
            />
          ) : (
            <p className="text-body-sm">{draft.title ?? selected.title}</p>
          )}
          {write && (
            <EntryActions
              kind="seo"
              entryKey={selected.path}
              locale={locale}
              entry={entry}
              previewPath={selected.path}
              t={t}
              f={f}
            />
          )}
        </Card>
      )}
      <Card>
        <Table head={t.seo.head}>
          {pages.map((p) => {
            const e = entries.get(p.path);
            const live = (e?.published ?? {}) as SeoData;
            const title = live.title ?? p.title;
            const description = live.description ?? p.description;
            return (
              <tr key={p.path}>
                <Td>
                  {label(p)}
                  <span className="block text-label-sm text-on-surface-variant">{p.path}</span>
                </Td>
                <Td className="max-w-80">{title}</Td>
                <Td>
                  <Length text={title} warn={LIMITS.titleWarn} />
                </Td>
                <Td>
                  <Length text={description} warn={LIMITS.descriptionWarn} />
                </Td>
                <Td>
                  {live.noindex && <Badge tone="warn">noindex</Badge>}{' '}
                  {live.sitemap === false && <Badge tone="warn">{t.seo.notInSitemap}</Badge>}
                </Td>
                <Td>
                  <StatusBadge status={e?.status} t={t} />
                </Td>
                <Td>
                  <Link
                    href={href({ tab: 'seo', locale, path: p.path })}
                    className="text-primary hover:underline"
                  >
                    {write ? t.actions.edit : t.actions.view}
                  </Link>
                </Td>
              </tr>
            );
          })}
          {LEGAL_PATHS.map((path) => (
            <tr key={path}>
              <Td>
                {path}
                <span className="block text-label-sm text-on-surface-variant">{t.seo.legalPage}</span>
              </Td>
              <Td colSpan={6} className="text-on-surface-variant">
                {t.seo.legalReadOnly}
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

async function ToolsTab({ admin, locale, sp, write, t, f, adminLocale }: TabProps) {
  const [tools, adminTools] = await Promise.all([getLocalizedTools(locale), getLocalizedTools(adminLocale)]);
  const tool = sp.tool ? tools.get(sp.tool) : undefined;
  const entries = new Map(listEntries(admin.db, 'tool', locale).map((e) => [e.key, e]));
  return (
    <>
      <Card title={t.tools.choose} className="mb-4">
        <ul className="flex flex-wrap gap-2 text-label-md">
          {TOOLS.map((tl) => (
            <li key={tl.slug}>
              <Link
                href={href({ tab: 'tools', locale, tool: tl.slug })}
                aria-current={tl.slug === tool?.slug ? 'true' : undefined}
                className={cn(
                  'inline-block rounded-md border px-2 py-0.5',
                  tl.slug === tool?.slug
                    ? 'border-primary text-primary'
                    : 'border-hairline text-on-surface-variant hover:text-on-surface',
                )}
              >
                {adminTools.get(tl.slug)?.name ?? tl.name}
                {entries.has(tl.slug) ? ' •' : ''}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-label-sm text-on-surface-variant">{t.tools.legend}</p>
      </Card>
      {tool && (
        <ToolEditor
          admin={admin}
          locale={locale}
          slug={tool.slug}
          write={write}
          t={t}
          f={f}
          toolName={adminTools.get(tool.slug)?.name ?? tool.name}
        />
      )}
    </>
  );
}

async function ToolEditor({
  admin,
  locale,
  slug,
  write,
  t,
  f,
  toolName,
}: {
  admin: TabProps['admin'];
  locale: Locale;
  slug: string;
  write: boolean;
  t: T;
  f: AdminFormat;
  toolName: string;
}) {
  const tool = (await getLocalizedTools(locale)).require(slug);
  const entry = getEntry(admin.db, 'tool', slug, locale);
  const draft: ToolData = entry?.draft ?? {};
  const faqs = draft.faqs ?? tool.faqs;
  const fields: FormField[] = [
    {
      name: 'h1',
      label: fmt(t.tools.h1, { max: LIMITS.titleMax }),
      type: 'text',
      defaultValue: draft.h1 ?? tool.seo.h1,
    },
    {
      name: 'intro',
      label: t.tools.introField,
      type: 'textarea',
      maxLength: LIMITS.text,
      defaultValue: draft.intro ?? tool.seo.intro,
    },
    {
      name: 'howTo',
      label: t.tools.howTo,
      type: 'textarea',
      maxLength: 4000,
      defaultValue: (draft.howTo ?? tool.howTo).join('\n'),
    },
    // Existing questions plus two empty slots; a question with both fields emptied is removed.
    ...Array.from({ length: Math.min(20, faqs.length + 2) }, (_, i): FormField[] => [
      {
        name: `faq${i}q`,
        label: fmt(t.tools.faqQuestion, { n: i + 1 }),
        type: 'text',
        defaultValue: faqs[i]?.q ?? '',
      },
      {
        name: `faq${i}a`,
        label: fmt(t.tools.faqAnswer, { n: i + 1 }),
        type: 'textarea',
        maxLength: LIMITS.text,
        defaultValue: faqs[i]?.a ?? '',
      },
    ]).flat(),
  ];
  return (
    <Card title={`${toolName} (/${slug}) — ${LOCALE_NAMES[locale]}`}>
      <p className="mb-3 text-body-sm text-on-surface-variant">{t.tools.intro}</p>
      {write ? (
        <ActionForm
          endpoint={API}
          base={{ action: 'save', kind: 'tool', key: slug, locale }}
          submit={t.entry.saveDraft}
          fields={fields}
        />
      ) : (
        <p className="text-body-sm">{draft.h1 ?? tool.seo.h1}</p>
      )}
      {write && (
        <EntryActions
          kind="tool"
          entryKey={slug}
          locale={locale}
          entry={entry}
          previewPath={`/${slug}`}
          t={t}
          f={f}
        />
      )}
    </Card>
  );
}

async function HomeTab({ admin, locale, sp, write, t, f }: TabProps) {
  const defaults = homeKeys((await getMessages(locale)).home);
  const sections = [...new Set(Object.keys(defaults).map((k) => k.split('.')[0]))];
  const section = sp.section && sections.includes(sp.section) ? sp.section : sections[0];
  const entry = getEntry(admin.db, 'home', 'home', locale);
  const draft = (entry?.draft ?? {}) as Record<string, string>;
  const keys = Object.keys(defaults).filter((k) => k === section || k.startsWith(`${section}.`));
  return (
    <Card title={fmt(t.home.title, { name: LOCALE_NAMES[locale] })}>
      <p className="mb-3 text-body-sm text-on-surface-variant">
        {t.home.intro} {f.plural(t.home.changed, Object.keys(draft).length)}
      </p>
      <nav aria-label={t.home.sectionsLabel} className="mb-4 flex flex-wrap gap-2 text-label-md">
        {sections.map((s) => (
          <Link
            key={s}
            href={href({ tab: 'home', locale, section: s })}
            aria-current={s === section ? 'true' : undefined}
            className={cn(
              'rounded-md border px-2 py-0.5',
              s === section ? 'border-primary text-primary' : 'border-hairline text-on-surface-variant',
            )}
          >
            {s}
          </Link>
        ))}
      </nav>
      {write ? (
        <ActionForm
          endpoint={API}
          base={{ action: 'save', kind: 'home', key: 'home', locale }}
          submit={t.entry.saveDraft}
          fields={keys.map((k) => ({
            name: `h.${k}`,
            label: k,
            type: defaults[k].length > 80 ? 'textarea' : 'text',
            maxLength: LIMITS.text,
            defaultValue: draft[k] ?? defaults[k],
          }))}
        />
      ) : (
        <ul className="space-y-1 text-body-sm">
          {keys.map((k) => (
            <li key={k}>
              <strong>{k}</strong>: {draft[k] ?? defaults[k]}
            </li>
          ))}
        </ul>
      )}
      {write && (
        <EntryActions kind="home" entryKey="home" locale={locale} entry={entry} previewPath="/" t={t} f={f} />
      )}
    </Card>
  );
}

const articleFields = (
  t: T,
  draft?: {
    title?: string;
    description?: string;
    image?: string;
    body?: string;
  },
): FormField[] => [
  {
    name: 'title',
    label: fmt(t.blog.fieldTitle, { max: LIMITS.titleMax }),
    type: 'text',
    required: true,
    defaultValue: draft?.title,
  },
  {
    name: 'description',
    label: fmt(t.blog.fieldDescription, { max: LIMITS.descriptionMax }),
    type: 'textarea',
    required: true,
    maxLength: LIMITS.descriptionMax,
    defaultValue: draft?.description,
  },
  {
    name: 'image',
    label: t.blog.fieldImage,
    type: 'text',
    defaultValue: draft?.image,
  },
  {
    name: 'body',
    label: t.blog.fieldBody,
    type: 'textarea',
    required: true,
    maxLength: LIMITS.body,
    defaultValue: draft?.body,
  },
];

function BlogTab({ admin, sp, write, t, f }: Omit<TabProps, 'locale' | 'adminLocale'>) {
  const articles = listEntries(admin.db, 'article');
  const locale: Locale = isLocale(sp.locale) ? sp.locale : 'en';
  const entry = sp.slug && SLUG.test(sp.slug) ? getEntry(admin.db, 'article', sp.slug, locale) : null;
  return (
    <>
      {entry && (
        <Card title={`/blog/${entry.key} — ${LOCALE_NAMES[locale]}`} className="mb-4">
          {write ? (
            <ActionForm
              endpoint={API}
              base={{ action: 'save', kind: 'article', key: entry.key, locale }}
              submit={t.entry.saveDraft}
              fields={articleFields(t, entry.draft)}
            />
          ) : (
            <p className="text-body-sm">{entry.draft.title}</p>
          )}
          {write && (
            <EntryActions
              kind="article"
              entryKey={entry.key}
              locale={locale}
              entry={entry}
              previewPath={`/blog/${entry.key}`}
              removeLabel={t.blog.deleteArticle}
              t={t}
              f={f}
            />
          )}
        </Card>
      )}
      <Card title={t.blog.articles} className="mb-4">
        <Table head={t.blog.head} empty={t.blog.empty}>
          {articles.map((a) => (
            <tr key={`${a.key}-${a.locale}`}>
              <Td>
                {a.draft.title}
                <span className="block text-label-sm text-on-surface-variant">/blog/{a.key}</span>
              </Td>
              <Td>{isLocale(a.locale) ? LOCALE_NAMES[a.locale] : a.locale}</Td>
              <Td>
                <StatusBadge status={a.status} t={t} />
              </Td>
              <Td>{f.date(a.updatedAt)}</Td>
              <Td>
                <div className="flex flex-wrap items-center gap-1">
                  <Link
                    href={href({ tab: 'blog', locale: a.locale, slug: a.key })}
                    className="text-primary hover:underline"
                  >
                    {write ? t.actions.edit : t.actions.view}
                  </Link>
                  {write && a.status !== 'published' && (
                    <ActionButton
                      endpoint={API}
                      body={{ kind: 'article', key: a.key, locale: a.locale, action: 'publish' }}
                      label={t.entry.publish}
                      tone="primary"
                      confirm={t.entry.publishConfirm}
                    />
                  )}
                  {write && a.published && (
                    <ActionButton
                      endpoint={API}
                      body={{ kind: 'article', key: a.key, locale: a.locale, action: 'unpublish' }}
                      label={t.entry.unpublish}
                      confirm={t.entry.unpublishConfirm}
                    />
                  )}
                </div>
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
      {write ? (
        <Card title={t.blog.newArticle}>
          <p className="mb-3 text-body-sm text-on-surface-variant">{t.blog.newIntro}</p>
          <ActionForm
            endpoint={API}
            base={{ action: 'save', kind: 'article' }}
            submit={t.blog.createDraft}
            resetOnSuccess
            fields={[
              {
                name: 'key',
                label: t.blog.slug,
                type: 'text',
                required: true,
                placeholder: 'how-to-merge-pdfs',
              },
              {
                name: 'locale',
                label: t.blog.language,
                type: 'select',
                options: LOCALES.map((l) => ({ value: l, label: LOCALE_NAMES[l] })),
              },
              ...articleFields(t),
            ]}
          />
        </Card>
      ) : (
        <NotAvailable title={t.blog.readOnlyTitle}>
          <p>{t.blog.readOnlyBody}</p>
        </NotAvailable>
      )}
    </>
  );
}
