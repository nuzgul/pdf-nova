import type { Metadata } from 'next';
import NextLink from 'next/link';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/seo/JsonLd';
import { Eyebrow } from '@/components/ui/Badge';
import { siteConfig } from '@/config/site';
import { localeDir, type Locale } from '@/i18n/config';
import { intlLocale } from '@/i18n/intl';
import { getT } from '@/i18n/server';
import { websiteMailto } from '@/lib/contact';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

const LEGAL_UPDATED = new Date(Date.UTC(2026, 10, 14));

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/** One legal page in one language (src/components/legal/<page>/<locale>.tsx). */
export interface LegalDoc {
  title: string;
  description: string;
  eyebrow: string;
  intro: ReactNode;
  sections: LegalSection[];
}

/** Page chrome around the translated text; `english` is the note shown on translations. */
const LABELS: Record<Locale, { updated: string; contents: string; english: string; englishLink: string }> = {
  en: { updated: 'Last updated', contents: 'Contents', english: '', englishLink: '' },
  fr: {
    updated: 'Dernière mise à jour',
    contents: 'Sommaire',
    english: 'Cette traduction est fournie pour votre confort. En cas de divergence, la',
    englishLink: 'version anglaise fait foi',
  },
  es: {
    updated: 'Última actualización',
    contents: 'Contenido',
    english: 'Esta traducción se ofrece para su comodidad. En caso de discrepancia, prevalece la',
    englishLink: 'versión en inglés',
  },
  de: {
    updated: 'Zuletzt aktualisiert',
    contents: 'Inhalt',
    english: 'Diese Übersetzung dient nur der Information. Bei Abweichungen ist die',
    englishLink: 'englische Fassung maßgeblich',
  },
  it: {
    updated: 'Ultimo aggiornamento',
    contents: 'Indice',
    english: 'Questa traduzione è fornita per comodità. In caso di discrepanze prevale la',
    englishLink: 'versione inglese',
  },
  ar: {
    updated: 'آخر تحديث',
    contents: 'المحتويات',
    english: 'هذه الترجمة مقدَّمة للتيسير. وفي حال وجود أي اختلاف، تكون',
    englishLink: 'النسخة الإنجليزية هي المرجع',
  },
};

export async function legalMetadata(
  docs: Record<Locale, LegalDoc>,
  path: string,
  noindex = false,
): Promise<Metadata> {
  const { locale } = await getT();
  const { title, description } = docs[locale];
  return buildMetadata({ title, description, path, locale, noindex });
}

/**
 * Long-form legal page (privacy, terms, deletion) in the page language: header, contents, numbered sections.
 * `info` pages (about, contact) drop the date, the English-prevails note, the contents and the numbering.
 */
export async function LegalDocument({
  docs,
  eyebrowIcon,
  path,
  info = false,
}: {
  docs: Record<Locale, LegalDoc>;
  eyebrowIcon: ReactNode;
  path: string;
  info?: boolean;
}) {
  const { locale, m } = await getT();
  const { title, eyebrow, intro, sections } = docs[locale];
  const t = LABELS[locale];
  const updated = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: 'long', timeZone: 'UTC' }).format(
    LEGAL_UPDATED,
  );
  return (
    <div className="px-4 py-16 sm:px-6 lg:px-12">
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: m.common.breadcrumbHome, path: '/' },
            { name: title, path },
          ],
          locale,
        )}
      />
      <article
        lang={locale}
        dir={localeDir(locale)}
        className="surface-card mx-auto flex max-w-[54rem] flex-col gap-8 p-6 sm:p-10"
      >
        <header className="flex flex-col gap-3">
          <Eyebrow tone="tertiary">
            {eyebrowIcon} {eyebrow}
          </Eyebrow>
          <h1 className="text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            {title}
          </h1>
          {!info && (
            <p className="text-body-sm text-on-surface-variant">
              {t.updated}: {updated}
            </p>
          )}
          <div className="flex flex-col gap-3 text-body-lg text-on-surface-variant [&_a]:font-semibold [&_a]:text-primary [&_a:hover]:underline">
            {intro}
            {t.english && !info && (
              <p className="text-body-sm">
                {t.english}{' '}
                <NextLink href={path} hrefLang="en">
                  {t.englishLink}
                </NextLink>
                .
              </p>
            )}
          </div>
        </header>
        {!info && (
          <nav aria-label={t.contents} className="rounded-2xl bg-surface-container-low p-6">
            <h2 className="mb-2 text-section-header tracking-wider text-on-surface-variant uppercase">
              {t.contents}
            </h2>
            <ol className="list-decimal space-y-1 ps-5 text-body-md">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-primary hover:underline">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        {sections.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-h`}
            className="flex scroll-mt-24 flex-col gap-3"
          >
            <h2 id={`${s.id}-h`} className="text-headline-sm text-on-surface">
              {info ? s.title : `${i + 1}. ${s.title}`}
            </h2>
            <div className="flex flex-col gap-3 text-body-md text-on-surface-variant [&_a]:font-semibold [&_a]:text-primary [&_a:hover]:underline [&_li]:ps-1 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:ps-5 [&_strong]:text-on-surface [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:ps-5">
              {s.body}
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}

/** The contact address, tagged as a website message (the app has its own support mail). */
export function Mail({ subject = 'Question' }: { subject?: string }) {
  return <a href={websiteMailto(siteConfig.contactEmail, subject)}>{siteConfig.contactEmail}</a>;
}
