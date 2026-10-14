import { Icon } from '@/components/icons/Icon';
import { siteConfig } from '@/config/site';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import type { ToolDefinition } from '../types';
import { ToolCard } from './ToolCard';

/**
 * Explanatory content rendered below the tool: how it works, benefits,
 * privacy, related tools (contextual internal links) and FAQs.
 * Uses native <details> for the FAQ accordion — accessible with zero JS.
 * `tool` and `related` are localized registry entries.
 */
export async function ToolSeoContent({
  tool,
  related,
  available,
  availability,
}: {
  tool: ToolDefinition;
  related: ToolDefinition[];
  /** Hide usage claims until this tool can be used in this deployment. */
  available: boolean;
  /** Availability per related tool slug (computed on the server). */
  availability: Record<string, boolean>;
}) {
  const { m } = await getT();
  const t = m.toolPage;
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
      {available && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              aria-labelledby="how-heading"
              className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm lg:col-span-5"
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
                  <div key={b.title} className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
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
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((r) => (
              <li key={r.slug} className="flex">
                <ToolCard
                  tool={r}
                  available={availability[r.slug] ?? false}
                  variant="compact"
                  className="w-full"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {available && tool.faqs.length > 0 && (
        <section aria-labelledby="faq-heading" className="mx-auto w-full max-w-3xl">
          <h2 id="faq-heading" className="mb-4 text-center text-headline-md text-on-surface">
            {t.faqTitle}
          </h2>
          <div className="flex flex-col gap-3">
            {tool.faqs.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl bg-surface-container-lowest shadow-sm open:shadow-md [&_summary::-webkit-details-marker]:hidden"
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
