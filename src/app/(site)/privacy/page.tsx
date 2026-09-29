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
  title: 'How PDF NOW Handles Your Files',
  description:
    'Which PDF NOW tools process files in your browser, which need our servers, and what happens to your documents in each case.',
  path: '/privacy',
});

const sections: { icon: IconName; title: string; body: string[] }[] = [
  {
    icon: 'laptop_mac',
    title: 'Tools that run in your browser',
    body: [
      'Tools labelled “Runs in your browser” — such as Merge PDF — read your file into your browser’s memory and process it in a background Web Worker on your own device.',
      'The file is never uploaded. When you close the tab, the data is gone. You can confirm this in your browser’s developer tools: no request containing your document is sent.',
    ],
  },
  {
    icon: 'cloud_sync',
    title: 'Tools that need a server',
    body: [
      'Some tasks — converting Office documents, OCR, password protection and AI features — require server-side processing. These tools are clearly labelled “Secure cloud processing” before you add a file.',
      'Files are sent over HTTPS, used only to produce your result, and deleted automatically after a short retention window. Document contents and file names are not written to logs.',
    ],
  },
  {
    icon: 'smart_toy',
    title: 'AI features',
    body: [
      'For Ask PDF, summaries, translation and study guides, the text of your document is extracted in your browser and sent to our AI service to generate the response. Your documents are not used to train AI models.',
    ],
  },
  {
    icon: 'person',
    title: 'Accounts',
    body: [
      'You can use the tools without an account. Accounts, cloud storage and history are optional and will be clearly explained when they launch.',
    ],
  },
];

export default function PrivacyPage() {
  const local = TOOLS.filter((t) => t.processing === 'local').length;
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
            {local} of our {TOOLS.length} tools are designed to work entirely on your device. Here is exactly
            what happens to your documents with each type of tool.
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
