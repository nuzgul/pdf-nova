import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { JsonLd } from '@/components/seo/JsonLd';
import { Eyebrow } from '@/components/ui/Badge';
import { siteConfig } from '@/config/site';
import { TOOLS } from '@/features/tools/registry';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
  title: 'How PDF NOVA Handles Your Files',
  description:
    'Which PDF NOVA tools process files in your browser, which need our servers, and what happens to your documents in each case.',
  path: '/privacy',
});

const sections: { icon: IconName; title: string; body: string[] }[] = [
  {
    icon: 'laptop_mac',
    title: 'Tools that run in your browser',
    body: [
      'The local tools — including Merge PDF, OCR, password protection and the in-browser PDF to Word converter — process your file on your own device.',
      'Files are not uploaded for local processing. The active PDF and its last saved revision are stored locally in IndexedDB for refresh recovery. Recovery expires after 24 hours and is removed when PDF NOVA next opens, or immediately when you choose Close Document. Unsaved edits are not restored after refresh. Copies you download remain on your device.',
    ],
  },
  {
    icon: 'cloud_sync',
    title: 'Tools that need a server',
    body: [
      'Office document conversion and some other format conversions require a configured server or provider. PDF to Word also offers an optional cloud engine when that provider is configured. The workspace explains when a file will be uploaded.',
      'PDF NOVA does not keep uploads in a document database or log file names and contents. The local LibreOffice converter removes its temporary directory after each request. External providers have their own retention terms; immediate deletion by those providers is not guaranteed by this application.',
    ],
  },
  {
    icon: 'smart_toy',
    title: 'AI features',
    body: [
      'When configured, Ask PDF, Ask Across PDFs, summaries and study guides send extracted text, document file names and your questions through PDF NOVA to Anthropic. The original PDF is not sent to the AI provider. Translation is not available yet.',
      'PDF NOVA does not save AI request content to a database or application logs. Anthropic handles submitted data under its own retention and data-use terms.',
    ],
  },
  {
    icon: 'person',
    title: 'Accounts',
    body: [
      'The free local tools work without an account. Accounts, subscriptions and cloud storage are not available yet. The recent-files list lives in this tab’s memory. The separate active-document recovery copy stays in this browser for up to 24 hours; Close Document removes it. Saved signatures are kept only when you opt in and can be deleted from the Signature Vault.',
    ],
  },
];

export default function PrivacyPage() {
  const local = TOOLS.filter((t) => t.status === 'live' && t.processing === 'local').length;
  return (
    <div className="px-4 py-16 sm:px-6 lg:px-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Privacy & files', path: '/privacy' },
        ])}
      />
      <article className="mx-auto flex max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <Eyebrow tone="tertiary">
            <Icon name="shield" size={14} /> Privacy by architecture
          </Eyebrow>
          <h1 className="text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            How {siteConfig.name} handles your files
          </h1>
          <p className="text-body-lg text-on-surface-variant">
            {local} tools currently offer processing on your device. The directory also includes planned and
            provider-dependent tools. Here is how each type handles documents.
          </p>
        </header>
        {sections.map((s) => (
          <section key={s.title} className="flex gap-4 rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-fixed/40 text-primary">
              <Icon name={s.icon} size={24} />
            </span>
            <div className="flex flex-col gap-2">
              <h2 className="text-headline-sm text-on-surface">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p} className="text-body-md text-on-surface-variant">
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}
        <p className="text-body-sm text-on-surface-variant">
          This page describes how the product processes files. See all tools and how each one works in the{' '}
          <Link href="/tools" className="font-semibold text-primary hover:underline">
            tools directory
          </Link>
          .
        </p>
      </article>
    </div>
  );
}
