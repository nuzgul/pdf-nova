import { withBasePath } from '@/config/base-path';
import { ActionButton, ActionForm, type FormField } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, fmtDate, NoAccess, NotAvailable, PageHeader, Table, Td } from '@/features/admin/ui';
import { TOOLS } from '@/features/tools/registry';
import { isLocale, LOCALE_NAMES, LOCALES, localizePath, type Locale } from '@/i18n/config';
import { getLocalizedTools, getMessages } from '@/i18n/dictionaries';
import Link from '@/i18n/Link';
import { cn } from '@/lib/utils/cn';
import { can } from '@/services/admin/rbac';
import { homeKeys, LIMITS, SLUG, type SeoData, type ToolData } from '@/services/content/model';
import { LEGAL_PATHS, seoPages } from '@/services/content/pages';
import { getEntry, listEntries, type ContentEntry, type ContentStatus } from '@/services/content/store';

const API = '/api/admin/content';
const TABS = { seo: 'Pages SEO', tools: 'Tools', home: 'Homepage', blog: 'Blog' } as const;
type Tab = keyof typeof TABS;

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

function StatusBadge({ status }: { status?: ContentStatus }) {
  if (!status) return <Badge>Default</Badge>;
  if (status === 'draft') return <Badge tone="warn">Draft, not published</Badge>;
  if (status === 'changed') return <Badge tone="brand">Published · newer draft</Badge>;
  return <Badge tone="ok">Published</Badge>;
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
  removeLabel = 'Revert to default',
}: {
  kind: string;
  entryKey: string;
  locale: Locale;
  entry: ContentEntry | null;
  previewPath: string;
  removeLabel?: string;
}) {
  const body = { kind, key: entryKey, locale };
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
      <StatusBadge status={entry?.status} />
      {entry && (
        <a
          href={withBasePath(`${API}/preview?path=${encodeURIComponent(localizePath(locale, previewPath))}`)}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center rounded-lg border border-outline-variant px-3 py-1.5 text-label-md hover:bg-surface-container"
        >
          Preview draft
        </a>
      )}
      {entry && entry.status !== 'published' && (
        <ActionButton
          endpoint={API}
          body={{ ...body, action: 'publish' }}
          label="Publish"
          tone="primary"
          confirm="Publish this draft to visitors now? The live page is regenerated within seconds."
        />
      )}
      {entry?.published && (
        <ActionButton
          endpoint={API}
          body={{ ...body, action: 'unpublish' }}
          label="Unpublish"
          confirm="Visitors see the default text again (the draft is kept)."
        />
      )}
      {entry && (
        <ActionButton
          endpoint={API}
          body={{ ...body, action: 'delete' }}
          label={removeLabel}
          tone="danger"
          confirm="Delete the draft and the published version of this entry?"
        />
      )}
      {entry && (
        <span className="text-label-sm text-on-surface-variant">
          Updated {fmtDate(entry.updatedAt)}
          {entry.publishedAt ? ` · first published ${fmtDate(entry.publishedAt)}` : ''}
        </span>
      )}
    </div>
  );
}

export default async function AdminContent({ searchParams }: { searchParams: Promise<Search> }) {
  const admin = await adminPage('content.read');
  if (!admin) return <NoAccess />;
  const sp = await searchParams;
  const tab: Tab = sp.tab && sp.tab in TABS ? (sp.tab as Tab) : 'seo';
  const locale: Locale = isLocale(sp.locale) ? sp.locale : 'en';
  const write = can(admin.role, 'content.write');

  return (
    <>
      <PageHeader
        title="Content & SEO"
        intro="Overrides on top of the texts in the code and translation files, per language. Save a draft, preview it on the real page, then publish: the live page is regenerated without a deploy. Unpublish or revert to go back to the default."
      />
      <nav
        aria-label="Content sections"
        className="mb-3 flex flex-wrap gap-1 rounded-lg bg-surface-container p-1"
      >
        {(Object.keys(TABS) as Tab[]).map((t) => (
          <Link
            key={t}
            href={href({ tab: t, locale })}
            aria-current={t === tab ? 'page' : undefined}
            className={cn(
              'rounded-md px-3 py-1 text-label-md',
              t === tab ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant',
            )}
          >
            {TABS[t]}
          </Link>
        ))}
      </nav>
      {tab !== 'blog' && (
        <nav aria-label="Language" className="mb-4 flex flex-wrap gap-2 text-label-md">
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
      {!write && (
        <p className="mb-4 text-body-sm text-on-surface-variant">
          Your role can read content but not change it.
        </p>
      )}
      {tab === 'seo' && <SeoTab admin={admin} locale={locale} sp={sp} write={write} />}
      {tab === 'tools' && <ToolsTab admin={admin} locale={locale} sp={sp} write={write} />}
      {tab === 'home' && <HomeTab admin={admin} locale={locale} sp={sp} write={write} />}
      {tab === 'blog' && <BlogTab admin={admin} sp={sp} write={write} />}
    </>
  );
}

type TabProps = {
  admin: NonNullable<Awaited<ReturnType<typeof adminPage>>>;
  locale: Locale;
  sp: Search;
  write: boolean;
};

async function SeoTab({ admin, locale, sp, write }: TabProps) {
  const pages = await seoPages(locale);
  const entries = new Map(listEntries(admin.db, 'seo', locale).map((e) => [e.key, e]));
  const selected = pages.find((p) => p.path === sp.path);
  const entry = selected ? (entries.get(selected.path) ?? null) : null;
  const draft: SeoData = entry?.draft ?? {};
  return (
    <>
      {selected && (
        <Card title={`${selected.label} (${selected.path}) — ${LOCALE_NAMES[locale]}`} className="mb-4">
          <p className="mb-3 text-body-sm text-on-surface-variant">
            Empty or unchanged fields keep the default.{' '}
            {selected.absoluteTitle
              ? 'The homepage title is used as is.'
              : 'Titles get " | PDF NOVA" appended.'}{' '}
            Aim for a title up to {LIMITS.titleWarn} and a description up to {LIMITS.descriptionWarn}{' '}
            characters.
          </p>
          {write ? (
            <ActionForm
              endpoint={API}
              base={{ action: 'save', kind: 'seo', key: selected.path, locale }}
              submit="Save draft"
              fields={[
                {
                  name: 'title',
                  label: `Meta title (max ${LIMITS.titleMax})`,
                  type: 'text',
                  defaultValue: draft.title ?? selected.title,
                },
                {
                  name: 'description',
                  label: `Meta description (max ${LIMITS.descriptionMax})`,
                  type: 'textarea',
                  maxLength: LIMITS.descriptionMax,
                  defaultValue: draft.description ?? selected.description,
                },
                {
                  name: 'image',
                  label: 'Social image URL (https:// or /path; empty = default card)',
                  type: 'text',
                  defaultValue: draft.image ?? '',
                },
                {
                  name: 'noindex',
                  label: 'Search engines',
                  type: 'select',
                  defaultValue: draft.noindex ? 'yes' : '',
                  options: [
                    { value: '', label: 'Default (indexing policy)' },
                    { value: 'yes', label: 'noindex in this language' },
                  ],
                },
                {
                  name: 'sitemap',
                  label: 'Sitemap',
                  type: 'select',
                  defaultValue: draft.sitemap === false ? 'exclude' : '',
                  options: [
                    { value: '', label: 'Include (default)' },
                    { value: 'exclude', label: 'Exclude from sitemap.xml' },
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
            />
          )}
        </Card>
      )}
      <Card>
        <Table head={['Page', 'Effective title', 'Title', 'Description', 'Flags', 'Status', '']}>
          {pages.map((p) => {
            const e = entries.get(p.path);
            const live = (e?.published ?? {}) as SeoData;
            const title = live.title ?? p.title;
            const description = live.description ?? p.description;
            return (
              <tr key={p.path}>
                <Td>
                  {p.label}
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
                  {live.sitemap === false && <Badge tone="warn">not in sitemap</Badge>}
                </Td>
                <Td>
                  <StatusBadge status={e?.status} />
                </Td>
                <Td>
                  <Link
                    href={href({ tab: 'seo', locale, path: p.path })}
                    className="text-primary hover:underline"
                  >
                    {write ? 'Edit' : 'View'}
                  </Link>
                </Td>
              </tr>
            );
          })}
          {LEGAL_PATHS.map((path) => (
            <tr key={path}>
              <Td>
                {path}
                <span className="block text-label-sm text-on-surface-variant">Legal page</span>
              </Td>
              <Td colSpan={6} className="text-on-surface-variant">
                Read-only: legal text needs the owner&apos;s approval and ships with a deploy (src/components/legal, one file per language).
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}

async function ToolsTab({ admin, locale, sp, write }: TabProps) {
  const tools = await getLocalizedTools(locale);
  const tool = sp.tool ? tools.get(sp.tool) : undefined;
  const entries = new Map(listEntries(admin.db, 'tool', locale).map((e) => [e.key, e]));
  return (
    <>
      <Card title="Choose a tool" className="mb-4">
        <ul className="flex flex-wrap gap-2 text-label-md">
          {TOOLS.map((t) => (
            <li key={t.slug}>
              <Link
                href={href({ tab: 'tools', locale, tool: t.slug })}
                aria-current={t.slug === tool?.slug ? 'true' : undefined}
                className={cn(
                  'inline-block rounded-md border px-2 py-0.5',
                  t.slug === tool?.slug
                    ? 'border-primary text-primary'
                    : 'border-hairline text-on-surface-variant hover:text-on-surface',
                )}
              >
                {t.name}
                {entries.has(t.slug) ? ' •' : ''}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-label-sm text-on-surface-variant">
          • = has a draft or published text in this language.
        </p>
      </Card>
      {tool && <ToolEditor admin={admin} locale={locale} slug={tool.slug} write={write} />}
    </>
  );
}

async function ToolEditor({
  admin,
  locale,
  slug,
  write,
}: {
  admin: TabProps['admin'];
  locale: Locale;
  slug: string;
  write: boolean;
}) {
  const tool = (await getLocalizedTools(locale)).require(slug);
  const entry = getEntry(admin.db, 'tool', slug, locale);
  const draft: ToolData = entry?.draft ?? {};
  const faqs = draft.faqs ?? tool.faqs;
  const fields: FormField[] = [
    { name: 'h1', label: `H1 (max ${LIMITS.titleMax})`, type: 'text', defaultValue: draft.h1 ?? tool.seo.h1 },
    {
      name: 'intro',
      label: 'Intro',
      type: 'textarea',
      maxLength: LIMITS.text,
      defaultValue: draft.intro ?? tool.seo.intro,
    },
    {
      name: 'howTo',
      label: 'How-to steps (one per line, at most 12)',
      type: 'textarea',
      maxLength: 4000,
      defaultValue: (draft.howTo ?? tool.howTo).join('\n'),
    },
    // Existing questions plus two empty slots; a question with both fields emptied is removed.
    ...Array.from({ length: Math.min(20, faqs.length + 2) }, (_, i): FormField[] => [
      { name: `faq${i}q`, label: `FAQ ${i + 1} — question`, type: 'text', defaultValue: faqs[i]?.q ?? '' },
      {
        name: `faq${i}a`,
        label: `FAQ ${i + 1} — answer`,
        type: 'textarea',
        maxLength: LIMITS.text,
        defaultValue: faqs[i]?.a ?? '',
      },
    ]).flat(),
  ];
  return (
    <Card title={`${tool.name} (/${slug}) — ${LOCALE_NAMES[locale]}`}>
      <p className="mb-3 text-body-sm text-on-surface-variant">
        Shown on the tool page; the FAQ also feeds its FAQPage structured data. Keep every answer true for
        what the tool actually does. Unchanged fields keep the default text.
      </p>
      {write ? (
        <ActionForm
          endpoint={API}
          base={{ action: 'save', kind: 'tool', key: slug, locale }}
          submit="Save draft"
          fields={fields}
        />
      ) : (
        <p className="text-body-sm">{draft.h1 ?? tool.seo.h1}</p>
      )}
      {write && (
        <EntryActions kind="tool" entryKey={slug} locale={locale} entry={entry} previewPath={`/${slug}`} />
      )}
    </Card>
  );
}

async function HomeTab({ admin, locale, sp, write }: TabProps) {
  const defaults = homeKeys((await getMessages(locale)).home);
  const sections = [...new Set(Object.keys(defaults).map((k) => k.split('.')[0]))];
  const section = sp.section && sections.includes(sp.section) ? sp.section : sections[0];
  const entry = getEntry(admin.db, 'home', 'home', locale);
  const draft = (entry?.draft ?? {}) as Record<string, string>;
  const keys = Object.keys(defaults).filter((k) => k === section || k.startsWith(`${section}.`));
  return (
    <Card title={`Homepage text — ${LOCALE_NAMES[locale]}`}>
      <p className="mb-3 text-body-sm text-on-surface-variant">
        Every text of the homepage, by section. {'{placeholders}'} such as {'{count}'} are filled in by the
        page; keep them. The homepage title and description are on the Pages SEO tab.{' '}
        {Object.keys(draft).length} text
        {Object.keys(draft).length === 1 ? '' : 's'} changed in the draft.
      </p>
      <nav aria-label="Homepage sections" className="mb-4 flex flex-wrap gap-2 text-label-md">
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
          submit="Save draft"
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
      {write && <EntryActions kind="home" entryKey="home" locale={locale} entry={entry} previewPath="/" />}
    </Card>
  );
}

const articleFields = (draft?: {
  title?: string;
  description?: string;
  image?: string;
  body?: string;
}): FormField[] => [
  {
    name: 'title',
    label: `Title / H1 (max ${LIMITS.titleMax})`,
    type: 'text',
    required: true,
    defaultValue: draft?.title,
  },
  {
    name: 'description',
    label: `Description (meta and list, max ${LIMITS.descriptionMax})`,
    type: 'textarea',
    required: true,
    maxLength: LIMITS.descriptionMax,
    defaultValue: draft?.description,
  },
  {
    name: 'image',
    label: 'Social image URL (optional, https:// or /path)',
    type: 'text',
    defaultValue: draft?.image,
  },
  {
    name: 'body',
    label:
      'Body — ## heading, ### subheading, - list, 1. list, **bold**, *italic*, [text](https://… or /path). No HTML.',
    type: 'textarea',
    required: true,
    maxLength: LIMITS.body,
    defaultValue: draft?.body,
  },
];

function BlogTab({ admin, sp, write }: Omit<TabProps, 'locale'>) {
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
              submit="Save draft"
              fields={articleFields(entry.draft)}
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
              removeLabel="Delete article"
            />
          )}
        </Card>
      )}
      <Card title="Articles" className="mb-4">
        <Table head={['Article', 'Language', 'Status', 'Updated', '']} empty="No articles yet.">
          {articles.map((a) => (
            <tr key={`${a.key}-${a.locale}`}>
              <Td>
                {a.draft.title}
                <span className="block text-label-sm text-on-surface-variant">/blog/{a.key}</span>
              </Td>
              <Td>{isLocale(a.locale) ? LOCALE_NAMES[a.locale] : a.locale}</Td>
              <Td>
                <StatusBadge status={a.status} />
              </Td>
              <Td>{fmtDate(a.updatedAt)}</Td>
              <Td>
                <Link
                  href={href({ tab: 'blog', locale: a.locale, slug: a.key })}
                  className="text-primary hover:underline"
                >
                  {write ? 'Edit' : 'View'}
                </Link>
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
      {write ? (
        <Card title="New article">
          <p className="mb-3 text-body-sm text-on-surface-variant">
            One article per language: use the same slug to publish a translation (hreflang links only the
            languages it is published in). Saving creates a draft; visitors see nothing until you publish.
          </p>
          <ActionForm
            endpoint={API}
            base={{ action: 'save', kind: 'article' }}
            submit="Create draft"
            resetOnSuccess
            fields={[
              {
                name: 'key',
                label: 'Slug (a-z, 0-9, -)',
                type: 'text',
                required: true,
                placeholder: 'how-to-merge-pdfs',
              },
              {
                name: 'locale',
                label: 'Language',
                type: 'select',
                options: LOCALES.map((l) => ({ value: l, label: LOCALE_NAMES[l] })),
              },
              ...articleFields(),
            ]}
          />
        </Card>
      ) : (
        <NotAvailable title="Read-only">
          <p>Your role can read articles but not write them.</p>
        </NotAvailable>
      )}
    </>
  );
}
