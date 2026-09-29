import { Icon } from '@/components/icons/Icon';
import { relatedTools } from '../registry';
import type { ToolDefinition } from '../types';
import { ToolCard } from './ToolCard';

/**
 * Explanatory content rendered below the tool: how it works, benefits,
 * privacy, related tools (contextual internal links) and FAQs.
 * Uses native <details> for the FAQ accordion — accessible with zero JS.
 */
export function ToolSeoContent({
  tool,
  availability,
}: {
  tool: ToolDefinition;
  /** Availability per related tool slug (computed on the server). */
  availability: Record<string, boolean>;
}) {
  const related = relatedTools(tool);
  return (
    <div className="mx-auto flex max-w-[1720px] flex-col gap-12 px-4 pt-4 pb-16 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="how-heading"
          className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm lg:col-span-5"
        >
          <h2 id="how-heading" className="mb-4 text-headline-sm text-on-surface">
            How to use {tool.name}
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
            Why use {tool.name} on PDF NOW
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
            {tool.processing === 'local'
              ? 'Your files never leave your device'
              : 'How your files are handled'}
          </h2>
          <p className="mt-1 text-body-md text-on-surface-variant">
            {tool.processing === 'local'
              ? `${tool.name} runs entirely in your web browser. Your PDF is read into memory on your device, processed in a background worker and saved straight back to your downloads — it is never uploaded to PDF NOW or anyone else.`
              : `To process your document, it is sent over an encrypted HTTPS connection to the PDF NOW processing service. Files are used only to produce your result, are never logged or used for training, and are deleted automatically after a short retention window.`}
          </p>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-4 text-headline-sm text-on-surface">
            Related PDF tools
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

      {tool.faqs.length > 0 && (
        <section aria-labelledby="faq-heading" className="mx-auto w-full max-w-3xl">
          <h2 id="faq-heading" className="mb-4 text-center text-headline-md text-on-surface">
            Frequently asked questions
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
