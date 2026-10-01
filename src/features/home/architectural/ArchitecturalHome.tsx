import Link from 'next/link';
import Image from 'next/image';
import localFont from 'next/font/local';
import { Icon } from '@/components/icons/Icon';
import { TOOLS, requireTool } from '@/features/tools/registry';
import { isToolAvailable } from '@/lib/seo/indexing';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { HomeHero } from '@/features/home/HomeHero';
import { PricingSnapshot } from '@/features/home/PricingSnapshot';
import { Geometry } from './Geometry';
import { CatalogFilter } from './CatalogFilter';
import './home.css';

const hanken = localFont({
  src: '../../../styles/fonts/home/hanken-grotesk-latin.woff2',
  weight: '400 700',
  variable: '--font-home-body',
  display: 'swap',
});
const space = localFont({
  src: '../../../styles/fonts/home/space-grotesk-latin.woff2',
  weight: '400 700',
  variable: '--font-home-display',
  display: 'swap',
});
const workflows = [
  {
    name: 'Legal & Document Sanitization',
    tag: 'Review / Redact / Protect',
    slugs: ['pdf-editor', 'redact-pdf', 'remove-pdf-metadata', 'protect-pdf'],
    notes: [
      'Review text and mark the areas you want to change.',
      'Permanently remove marked content by rebuilding affected pages.',
      'Remove supported document information and metadata.',
      'Save a password-protected copy with AES-256 encryption.',
    ],
  },
  {
    name: 'Architectural & Blueprint Collation',
    tag: 'PDF sheets / Page layout',
    slugs: ['merge-pdf', 'organize-pdf', 'crop-pdf', 'resize-pdf'],
    notes: [
      'Combine your existing PDF sheets into one document.',
      'Reorder, rotate and remove pages from your drawing set.',
      'Trim page margins with visual crop controls.',
      'Fit the assembled document to your chosen page size.',
    ],
  },
  {
    name: 'Financial Reports & Text Extraction',
    tag: 'Reports / Scans / Documents',
    slugs: ['scan-to-pdf', 'ocr-pdf', 'pdf-to-text', 'pdf-to-word'],
    notes: [
      'Capture paper statements or import existing photos.',
      'Recognize printed text in six supported languages.',
      'Extract selectable text as plain text or Markdown.',
      'Reconstruct an editable Word document from PDF content.',
    ],
  },
  {
    name: 'Forms, Signatures & Secure Sharing',
    tag: 'AcroForms / Simple signatures',
    slugs: ['pdf-form-builder', 'fill-pdf-form', 'sign-pdf', 'protect-pdf'],
    notes: [
      'Add text fields, checkboxes, dropdowns and radio groups.',
      'Complete form fields and keep them editable or flatten them.',
      'Draw, type or reuse a saved signature image.',
      'Encrypt the finished PDF before sharing it yourself.',
    ],
  },
  {
    name: 'Research & Document Intelligence',
    tag: 'Text / Compare / AI options',
    slugs: ['ocr-pdf', 'pdf-to-text', 'compare-pdf', 'summarize-pdf'],
    notes: [
      'Make scanned pages searchable before reviewing them.',
      'Read and export the document’s existing text layer.',
      'Compare extracted text between two document versions.',
      'AI summaries require a configured provider and visitor access.',
    ],
  },
];
const featured = new Set([
  'edit-pdf',
  'redact-pdf',
  'annotate-pdf',
  'merge-pdf',
  'pdf-to-word',
  'compress-pdf',
  'ocr-pdf',
]);
const groups = [
  {
    id: 'edit',
    label: 'Edit & Markup',
    title: 'Edit & document markup',
    slugs: [
      'edit-pdf',
      'redact-pdf',
      'annotate-pdf',
      'pdf-editor',
      'add-page-numbers',
      'watermark-pdf',
      'create-pdf',
    ],
  },
  {
    id: 'convert',
    label: 'Convert',
    title: 'Convert, collate & text extraction',
    slugs: [
      'merge-pdf',
      'pdf-to-word',
      'compress-pdf',
      'ocr-pdf',
      ...TOOLS.filter((t) => t.category === 'convert' && !['pdf-to-word', 'ocr-pdf'].includes(t.slug)).map(
        (t) => t.slug,
      ),
    ],
  },
  {
    id: 'organize',
    label: 'Organize',
    title: 'Pages & document structure',
    slugs: TOOLS.filter((t) => t.category === 'organize').map((t) => t.slug),
  },
  {
    id: 'security',
    label: 'Security',
    title: 'Security & privacy',
    slugs: TOOLS.filter((t) => t.category === 'security' && t.slug !== 'redact-pdf').map((t) => t.slug),
  },
  {
    id: 'sign',
    label: 'Sign & Forms',
    title: 'Signatures & interactive forms',
    slugs: TOOLS.filter((t) => t.category === 'sign-forms').map((t) => t.slug),
  },
  {
    id: 'ai',
    label: 'Intelligence',
    title: 'Compare & document intelligence',
    slugs: TOOLS.filter((t) => t.category === 'ai').map((t) => t.slug),
  },
];

function Brand() {
  return (
    <Link href="/" aria-label="PDF NOVA home" className="nh-brand">
      <Image src="/images/home/stitch-emblem.png" alt="" width={32} height={32} />
      <span>
        PDF NOVA<small>Document Engine</small>
      </span>
    </Link>
  );
}
function Arrow() {
  return <Icon name="arrow_forward" size={16} />;
}

export function ArchitecturalHome() {
  const localCount = TOOLS.filter((t) => t.status === 'live' && t.processing !== 'cloud').length;
  return (
    <div className={`nova-home ${hanken.variable} ${space.variable}`}>
      <div className="nh-restored-header">
        <SiteHeader showSearch accountLabel="Dashboard" />
      </div>
      <main id="main" className="nh-restored-main">
        <div className="nh-restored-hero">
          <Geometry className="nh-hero-compass" />
          <Geometry className="nh-left-compass" />
          <HomeHero />
        </div>
        <section id="popular-tools" className="nh-section nh-instruments" aria-labelledby="catalog-heading">
          <Geometry className="nh-catalog-compass" />
          <div className="nh-container nh-relative">
            <CatalogFilter filters={groups.map((g) => ({ id: g.id, label: g.label, count: g.slugs.length }))}>
              {groups.map((g, i) => (
                <section
                  className="nh-catalog-group"
                  key={g.id}
                  data-catalog-group={g.id}
                  data-featured-group={g.slugs.some((s) => featured.has(s))}
                >
                  <div className="nh-group-title">
                    <h3>
                      ■ Category 0{i + 1}: {g.title}
                    </h3>
                    <span>
                      {g.slugs.length} instruments // suite 1{String.fromCharCode(65 + i)}
                    </span>
                  </div>
                  <div className="nh-card-grid">
                    {g.slugs.map((slug) => {
                      const t = requireTool(slug),
                        available = isToolAvailable(t);
                      return (
                        <article
                          key={slug}
                          className={`nh-tool-card ${slug === 'edit-pdf' ? 'nh-flagship' : ''}`}
                          data-featured={featured.has(slug)}
                        >
                          {slug === 'edit-pdf' ? (
                            <>
                              <p className="nh-eyebrow">Flagship instrument</p>
                              <h4>{t.name} &amp; Document Markup</h4>
                              <p>
                                Add text, images and annotations. Match detected text styles with visual
                                replacement overlays.
                              </p>
                              <div className="nh-tool-detail">
                                <Icon name="edit_document" size={17} />
                                <span>Direct object manipulation</span>
                              </div>
                            </>
                          ) : (
                            <>
                              <span className="nh-card-icon">
                                <Icon name={t.icon} size={24} />
                              </span>
                              <h4>{t.name}</h4>
                              <p>{t.summary}</p>
                            </>
                          )}
                          <div className="nh-card-bottom">
                            <span>{available ? 'In your browser' : 'Not available yet'}</span>
                            <Link
                              href={`/${slug}`}
                              aria-label={`Open ${t.name}`}
                              className={slug === 'edit-pdf' ? 'nh-button' : ''}
                            >
                              {slug === 'edit-pdf' ? 'Launch Editor' : 'Explore'}
                              <Arrow />
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </CatalogFilter>
            <Link href="/tools" className="nh-all-tools">
              Explore all {TOOLS.length} tools in the directory <Arrow />
            </Link>
          </div>
        </section>
        <section id="workflows" className="nh-workflows nh-section">
          <Geometry className="nh-workflow-compass" />
          <div className="nh-container nh-relative">
            <p className="nh-eyebrow">Document workflow suites // 5 starting points</p>
            <h2>
              Engineered Document Workflows // 5<br className="nh-desktop-break" /> Purposeful Pipelines
            </h2>
            <p className="nh-section-intro">
              A practical route from source file to finished document. Open each stage as needed; compatible
              tools share your active PDF. These are guided workflows, not automatic batch jobs.
            </p>
            <div className="nh-workflow-list">
              {workflows.map((w, i) => (
                <article className="nh-workflow" key={w.name}>
                  <div className="nh-workflow-heading">
                    <div>
                      <span className="nh-pipe">PIPE-0{i + 1}</span>
                      <h3>{w.name}</h3>
                      <span className="nh-tag">{w.tag}</span>
                    </div>
                    <Link className="nh-button" href={`/${w.slugs[0]}`}>
                      Start workflow <Arrow />
                    </Link>
                  </div>
                  <ol className="nh-stages">
                    {w.slugs.map((slug, n) => {
                      const t = requireTool(slug);
                      const available = isToolAvailable(t);
                      return (
                        <li key={slug}>
                          <div>
                            <span>Stage 0{n + 1}</span>
                            <span>{available ? 'Local tool' : 'Provider required'}</span>
                          </div>
                          <Link href={`/${slug}`}>{t.name}</Link>
                          <p>{w.notes[n]}</p>
                          <Link className="nh-stage-open" href={`/${slug}`}>
                            {available ? 'Open tool' : 'View availability'} <Arrow />
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="security" className="nh-section">
          <div className="nh-container">
            <p className="nh-eyebrow">Document architecture // Privacy &amp; performance</p>
            <h2>A Lighter Way to Work with PDFs.</h2>
            <p className="nh-section-intro">
              Start in your browser. Choose local tools for everyday work, with clear boundaries around
              server-dependent features.
            </p>
            <div className="nh-comparison">
              <article className="nh-comparison-light">
                <p className="nh-eyebrow">Know your processing route</p>
                <h3>Choose the right tool for the job</h3>
                <ul>
                  <li>
                    <span>↗</span>
                    <div>
                      <h4>Provider-dependent conversions</h4>
                      <p>
                        Office conversions need an available server engine. Availability is shown before you
                        begin.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>↗</span>
                    <div>
                      <h4>AI is an optional service</h4>
                      <p>
                        AI tools require a configured provider. Their data handling differs from local PDF
                        processing.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>↗</span>
                    <div>
                      <h4>Understand editing limits</h4>
                      <p>
                        Text replacement uses a visual overlay. Permanent redaction is a separate tool that
                        rebuilds affected pages.
                      </p>
                    </div>
                  </li>
                </ul>
                <Link href="/tools">
                  Check tool availability <Arrow />
                </Link>
              </article>
              <article className="nh-comparison-dark">
                <div className="nh-panel-heading">
                  <span className="nh-eyebrow">Browser-based document workspace</span>
                  <span className="nh-pipe">Local core tools</span>
                </div>
                <h3>PDF NOVA Browser Runtime</h3>
                <ul>
                  <li>
                    <Icon name="task_alt" size={22} />
                    <div>
                      <h4>No desktop installation</h4>
                      <p>Open a tool and work in your browser. PDF engines load when you need them.</p>
                    </div>
                  </li>
                  <li>
                    <Icon name="task_alt" size={22} />
                    <div>
                      <h4>Your files stay on your device</h4>
                      <p>
                        Local tools process documents in browser workers. Files are not uploaded for those
                        operations.
                      </p>
                    </div>
                  </li>
                  <li>
                    <Icon name="task_alt" size={22} />
                    <div>
                      <h4>Continue where you left off</h4>
                      <p>
                        The active PDF carries between compatible tools. Local recovery restores the committed
                        file after a refresh.
                      </p>
                    </div>
                  </li>
                </ul>
                <Link href="/privacy">
                  Read our privacy approach <Arrow />
                </Link>
              </article>
            </div>
          </div>
        </section>
        <section className="nh-container nh-metrics" aria-label="Workspace capabilities">
          {[
            ['01 // Local tools', String(localCount), 'Implemented browser tools'],
            ['02 // Access', 'No sign-up', 'Start with free local tools'],
            ['03 // Documents', 'One session', 'Reuse your PDF across compatible tools'],
            ['04 // Privacy', 'Your device', 'Local processing for core tools'],
          ].map(([label, value, note]) => (
            <div key={label}>
              <p className="nh-eyebrow">{label}</p>
              <strong>{value}</strong>
              <span>{note}</span>
            </div>
          ))}
        </section>
        <div className="nh-pricing">
          <Geometry className="nh-pricing-compass" />
          <PricingSnapshot />
        </div>
      </main>
      <footer className="nh-footer">
        <div className="nh-container">
          <div className="nh-footer-grid">
            <div>
              <Brand />
              <p>
                A focused document workspace. Core PDF tools run locally, with clear availability for
                provider-dependent features.
              </p>
              <Link href="/privacy">Read our privacy policy</Link>
            </div>
            {[
              {
                title: 'Editing & composing',
                links: [
                  ['Edit PDF', '/edit-pdf'],
                  ['Create PDF', '/create-pdf'],
                  ['Add Header & Footer', '/add-page-numbers'],
                  ['Annotate PDF', '/annotate-pdf'],
                ],
              },
              {
                title: 'Convert & organize',
                links: [
                  ['PDF to Word', '/pdf-to-word'],
                  ['Merge PDF', '/merge-pdf'],
                  ['Compress PDF', '/compress-pdf'],
                  ['OCR PDF', '/ocr-pdf'],
                ],
              },
              {
                title: 'Sign & protect',
                links: [
                  ['Sign PDF', '/sign-pdf'],
                  ['Form Builder', '/pdf-form-builder'],
                  ['Redact PDF', '/redact-pdf'],
                  ['Protect PDF', '/protect-pdf'],
                ],
              },
              {
                title: 'Workspace',
                links: [
                  ['All tools', '/tools'],
                  ['Dashboard', '/dashboard'],
                  ['Files', '/files'],
                  ['Pricing', '/pricing'],
                ],
              },
            ].map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h2>{g.title}</h2>
                {g.links.map(([label, href]) => (
                  <Link key={href} href={href}>
                    {label}
                  </Link>
                ))}
              </nav>
            ))}
          </div>
          <div className="nh-footer-bottom">
            <span>© {new Date().getFullYear()} PDF NOVA. All rights reserved.</span>
            <span>
              <i /> Built for focused document work
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
