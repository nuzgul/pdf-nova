import type { ReactNode } from 'react';
import { JsonLd } from '@/components/seo/JsonLd';
import { Eyebrow } from '@/components/ui/Badge';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';

export const LEGAL_UPDATED = '14 October 2026';
export const LEGAL_EMAIL = 'contact@pdf-nova.com';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/** Long-form legal page (privacy, terms, deletion): header, contents, numbered sections. */
export function LegalDocument({
  eyebrow,
  eyebrowIcon,
  title,
  path,
  intro,
  sections,
}: {
  eyebrow: string;
  eyebrowIcon: ReactNode;
  title: string;
  path: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="px-4 py-16 sm:px-6 lg:px-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: title, path },
        ])}
      />
      <article className="mx-auto flex max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <Eyebrow tone="tertiary">
            {eyebrowIcon} {eyebrow}
          </Eyebrow>
          <h1 className="text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            {title}
          </h1>
          <p className="text-body-sm text-on-surface-variant">Last updated: {LEGAL_UPDATED}</p>
          <div className="flex flex-col gap-3 text-body-lg text-on-surface-variant [&_a]:font-semibold [&_a]:text-primary [&_a:hover]:underline">
            {intro}
          </div>
        </header>
        <nav aria-label="Contents" className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
          <h2 className="mb-2 text-section-header tracking-wider text-on-surface-variant uppercase">
            Contents
          </h2>
          <ol className="list-decimal space-y-1 pl-5 text-body-md">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-primary hover:underline">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {sections.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-h`}
            className="flex scroll-mt-24 flex-col gap-3"
          >
            <h2 id={`${s.id}-h`} className="text-headline-sm text-on-surface">
              {i + 1}. {s.title}
            </h2>
            <div className="flex flex-col gap-3 text-body-md text-on-surface-variant [&_a]:font-semibold [&_a]:text-primary [&_a:hover]:underline [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_strong]:text-on-surface [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
              {s.body}
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}

export function Mail({ subject }: { subject?: string }) {
  const href = `mailto:${LEGAL_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
  return <a href={href}>{LEGAL_EMAIL}</a>;
}
