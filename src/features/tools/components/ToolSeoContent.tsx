import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { siteConfig } from '@/config/site';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { toolTier } from '../registry';
import type { ArticleSummary } from '@/services/content/read';
import type { ToolCategory, ToolDefinition } from '../types';
import { ToolCard } from './ToolCard';

/**
 * Explanatory content rendered below the tool: breadcrumb and processing chips (the intro sentence is in
 * ToolHeader, above the tool), how it works, benefits,
 * privacy, related tools (contextual internal links), blog guides that link to the tool and FAQs.
 * Uses native <details> for the FAQ accordion — accessible with zero JS.
 * `tool` and `related` are localized registry entries.
 */
export async function ToolSeoContent({
  tool,
  category,
  related,
  available,
  availability,
  guides,
}: {
  tool: ToolDefinition;
  category: ToolCategory;
  related: ToolDefinition[];
  /** Hide usage claims until this tool can be used in this deployment. */
  available: boolean;
  /** Availability per related tool slug (computed on the server). */
  availability: Record<string, boolean>;
  /** Published blog guides in this language that link to the tool. */
  guides: Pick<ArticleSummary, 'slug' | 'title' | 'description'>[];
}) {
  const { m } = await getT();
  const t = m.toolPage;
  const pro = toolTier(tool) === 'pro';
  const privacy =
    tool.backend === 'ai'
      ? t.privacy.ai
      : tool.slug === 'pdf-to-word'
        ? t.privacy.pdfToWord
        : tool.processing === 'local'
          ? fmt(t.privacy.local, { tool: tool.name })
          : t.privacy.cloud;
  return (
    <div className="mx-auto flex max-w-[1720px] flex-col gap-12 px-4 pt-4 pb-16 sm:px-6">
      <div className="flex flex-col gap-2">
        <nav aria-label={t.breadcrumb}>
          <ol className="flex flex-wrap items-center gap-1.5 text-label-sm text-on-surface-variant">
            <li>
              <Link
                href="/"
                prefetch="intent"
                className="inline-flex min-h-6 items-center transition-colors hover:text-primary"
              >
                {m.common.breadcrumbHome}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} className="rtl:-scale-x-100" />
            </li>
            <li>
              <Link
                href="/tools"
                className="inline-flex min-h-6 items-center transition-colors hover:text-primary"
              >
                {m.common.breadcrumbTools}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} className="rtl:-scale-x-100" />
            </li>
            <li>
              <Link
                href={`/tools#${category.id}`}
                className="inline-flex min-h-6 items-center transition-colors hover:text-primary"
              >
                {category.name}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} className="rtl:-scale-x-100" />
            </li>
            <li aria-current="page" className="font-semibold text-on-surface">
              {tool.name}
            </li>
          </ol>
        </nav>
        {available && (
          <ul className="flex flex-wrap items-center gap-1.5">
            <li className="flex items-center gap-1.5 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
              {tool.processing === 'local' ? (
                <Icon name="shield_lock" size={14} className="text-tertiary" />
              ) : (
                <Icon name="cloud_upload" size={14} className="text-primary" />
              )}
              {tool.processing === 'local'
                ? t.chips.local
                : tool.processing === 'hybrid'
                  ? t.chips.hybrid
                  : t.chips.cloud}
            </li>
            <li className="flex items-center gap-1.5 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
              <span
                className={
                  pro ? 'h-1.5 w-1.5 rounded-full bg-primary' : 'h-1.5 w-1.5 rounded-full bg-tertiary'
                }
                aria-hidden="true"
              />
              {pro ? t.chips.pro : t.chips.free}
            </li>
          </ul>
        )}
      </div>
      {available && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              aria-labelledby="how-heading"
              className="rounded-2xl bg-surface-container-lowest p-6 shadow-card lg:col-span-5"
            >
              <h2 id="how-heading" className="mb-4 text-headline-sm text-on-surface">
                {fmt(t.howToTitle, { tool: tool.name })}
              </h2>
              <ol className="flex flex-col gap-4">
                {tool.howTo.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container text-label-md font-semibold text-on-primary">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 text-body-md text-on-surface">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="why-heading" className="lg:col-span-7">
              <h2 id="why-heading" className="mb-4 text-headline-sm text-on-surface">
                {fmt(t.whyTitle, { tool: tool.name, brand: siteConfig.name })}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {tool.benefits.map((b) => (
                  <div key={b.title} className="border-s-2 border-primary-container/40 ps-4">
                    <Icon name={b.icon} size={24} className="mb-2 text-primary" />
                    <h3 className="text-title-sm text-on-surface">{b.title}</h3>
                    <p className="mt-1 text-body-sm text-on-surface-variant">{b.body}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section
            aria-labelledby="privacy-heading"
            className="flex flex-col gap-3 rounded-2xl bg-surface-container-low p-6 md:flex-row md:items-center"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tertiary/10 text-tertiary">
              <Icon name={tool.processing === 'local' ? 'verified_user' : 'cloud_sync'} size={24} />
            </span>
            <div>
              <h2 id="privacy-heading" className="text-title-md text-on-surface">
                {tool.processing === 'local' && tool.slug !== 'pdf-to-word'
                  ? t.privacyLocalTitle
                  : t.privacyOtherTitle}
              </h2>
              <p className="mt-1 text-body-md text-on-surface-variant">{privacy}</p>
            </div>
          </section>
        </>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-4 text-headline-sm text-on-surface">
            {t.relatedTitle}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((r) => (
              <li key={r.slug} className="flex">
                <ToolCard tool={r} available={availability[r.slug] ?? false} className="w-full" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {guides.length > 0 && (
        <section aria-labelledby="guides-heading">
          <h2 id="guides-heading" className="mb-4 text-headline-sm text-on-surface">
            {t.guidesTitle}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {guides.map((g) => (
              <li key={g.slug} className="flex">
                <Link
                  href={`/blog/${g.slug}`}
                  className="flex w-full flex-col gap-1 rounded-xl bg-surface-container-lowest p-4 shadow-card transition-shadow hover:shadow-raised"
                >
                  <span className="text-title-sm text-on-surface">{g.title}</span>
                  <span className="text-body-sm text-on-surface-variant">{g.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {available && tool.faqs.length > 0 && (
        <section aria-labelledby="faq-heading" className="w-full max-w-3xl">
          <h2 id="faq-heading" className="mb-4 text-headline-sm text-on-surface">
            {t.faqTitle}
          </h2>
          <div className="flex flex-col gap-3">
            {tool.faqs.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl bg-surface-container-lowest shadow-card open:shadow-raised [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 text-title-sm text-on-surface">
                  <h3>{f.q}</h3>
                  <Icon
                    name="expand_more"
                    size={22}
                    className="text-on-surface-variant transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="px-4 pb-4 text-body-md text-on-surface-variant">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
