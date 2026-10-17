import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { siteConfig } from '@/config/site';
import { TOOLS } from '@/features/tools/registry';
import { fmt } from '@/i18n/format';
import { getHomeT, getLocalizedTools } from '@/i18n/server';
import { isToolAvailable } from '@/lib/seo/indexing';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { HomeHero } from '@/features/home/HomeHero';
import { PricingSnapshot } from '@/features/home/PricingSnapshot';
import { Geometry } from './Geometry';
import { CatalogFilter } from './CatalogFilter';
import './home.css';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { websiteMailto } from '@/lib/contact';
import { LEGAL_LINKS } from '@/config/navigation';
import { AdSlot } from '@/features/ads/AdSlot';

/** Tools behind each workflow's four stages (copy in messages home.workflows.items, same order). */
const WORKFLOW_SLUGS = [
  ['pdf-editor', 'redact-pdf', 'remove-pdf-metadata', 'protect-pdf'],
  ['merge-pdf', 'organize-pdf', 'crop-pdf', 'resize-pdf'],
  ['scan-to-pdf', 'ocr-pdf', 'pdf-to-text', 'pdf-to-word'],
  ['pdf-form-builder', 'fill-pdf-form', 'sign-pdf', 'protect-pdf'],
  ['ocr-pdf', 'pdf-to-text', 'compare-pdf', 'summarize-pdf'],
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
  { id: 'organize', slugs: TOOLS.filter((t) => t.category === 'organize').map((t) => t.slug) },
  {
    id: 'security',
    slugs: TOOLS.filter((t) => t.category === 'security' && t.slug !== 'redact-pdf').map((t) => t.slug),
  },
  { id: 'sign', slugs: TOOLS.filter((t) => t.category === 'sign-forms').map((t) => t.slug) },
  { id: 'ai', slugs: TOOLS.filter((t) => t.category === 'ai').map((t) => t.slug) },
] as const;

function Arrow() {
  // Points forward in the reading direction.
  return <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />;
}

export async function ArchitecturalHome() {
  const { locale, m } = await getHomeT();
  const h = m.home;
  const tools = await getLocalizedTools(locale);
  const name = (slug: string) => tools.require(slug).name;
  const localCount = TOOLS.filter((t) => t.status === 'live' && t.processing !== 'cloud').length;
  const footerColumns = [
    {
      title: h.footer.columns.editing,
      links: [
        [m.nav.items.editPdf, '/edit-pdf'],
        [m.nav.items.createPdf, '/create-pdf'],
        [h.footer.links.addHeaderFooter, '/add-page-numbers'],
        [name('annotate-pdf'), '/annotate-pdf'],
      ],
    },
    {
      title: h.footer.columns.convert,
      links: [
        [m.nav.items.pdfToWord, '/pdf-to-word'],
        [m.nav.items.mergePdf, '/merge-pdf'],
        [m.nav.items.compressPdf, '/compress-pdf'],
        [name('ocr-pdf'), '/ocr-pdf'],
      ],
    },
    {
      title: h.footer.columns.sign,
      links: [
        [name('sign-pdf'), '/sign-pdf'],
        [h.footer.links.formBuilder, '/pdf-form-builder'],
        [m.nav.items.redactPdf, '/redact-pdf'],
        [m.nav.items.protectPdf, '/protect-pdf'],
      ],
    },
    {
      title: h.footer.columns.workspace,
      links: [
        [h.footer.links.allTools, '/tools'],
        [h.footer.links.dashboard, '/dashboard'],
        [h.footer.links.files, '/files'],
        [h.footer.links.pricing, '/pricing'],
      ],
    },
  ];
  return (
    <div className="nova-home">
      <div className="nh-restored-header">
        <SiteHeader showSearch />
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
            <CatalogFilter
              labels={{
                eyebrow: h.catalog.eyebrow,
                title: h.catalog.title,
                intro: h.catalog.intro,
                filterLabel: h.catalog.filterLabel,
                popular: h.catalog.popular,
              }}
              filters={groups.map((g) => ({
                id: g.id,
                label: h.catalog.groups[g.id].label,
                count: g.slugs.length,
              }))}
            >
              {groups.map((g, i) => (
                <section
                  className="nh-catalog-group"
                  key={g.id}
                  data-catalog-group={g.id}
                  data-featured-group={g.slugs.some((s) => featured.has(s))}
                >
                  <div className="nh-group-title">
                    <h3>
                      {fmt(h.catalog.groupHeading, {
                        number: `0${i + 1}`,
                        title: h.catalog.groups[g.id].title,
                      })}
                    </h3>
                    <span>
                      {fmt(h.catalog.groupMeta, {
                        count: g.slugs.length,
                        suite: `1${String.fromCharCode(65 + i)}`,
                      })}
                    </span>
                  </div>
                  <div className="nh-card-grid">
                    {g.slugs.map((slug) => {
                      const t = tools.require(slug),
                        available = isToolAvailable(t);
                      return (
                        <article
                          key={slug}
                          className={`nh-tool-card ${slug === 'edit-pdf' ? 'nh-flagship' : ''}`}
                          data-featured={featured.has(slug)}
                        >
                          {slug === 'edit-pdf' ? (
                            <>
                              <p className="nh-eyebrow">{h.catalog.flagshipEyebrow}</p>
                              <h4>{fmt(h.catalog.flagshipTitle, { tool: t.name })}</h4>
                              <p>{h.catalog.flagshipBody}</p>
                              <div className="nh-tool-detail">
                                <Icon name="edit_document" size={17} />
                                <span>{h.catalog.flagshipDetail}</span>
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
                            <span>{available ? h.catalog.inBrowser : h.catalog.notAvailable}</span>
                            <Link
                              href={`/${slug}`}
                              prefetch="intent"
                              aria-label={fmt(h.catalog.openTool, { tool: t.name })}
                              className={slug === 'edit-pdf' ? 'nh-button' : ''}
                            >
                              {slug === 'edit-pdf' ? h.catalog.launchEditor : h.catalog.explore}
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
            <Link href="/tools" prefetch="intent" className="nh-all-tools">
              {fmt(h.catalog.allTools, { count: TOOLS.length })} <Arrow />
            </Link>
          </div>
        </section>
        {/* Free-plan visitors only, decided by the server at runtime (renders nothing otherwise). */}
        <div className="nh-container">
          <AdSlot placement="home-mid" className="py-8" />
        </div>
        <section id="workflows" className="nh-workflows nh-section">
          <Geometry className="nh-workflow-compass" />
          <div className="nh-container nh-relative">
            <p className="nh-eyebrow">{h.workflows.eyebrow}</p>
            <h2>
              {h.workflows.titleLine1}
              <br className="nh-desktop-break" /> {h.workflows.titleLine2}
            </h2>
            <p className="nh-section-intro">{h.workflows.intro}</p>
            <div className="nh-workflow-list">
              {h.workflows.items.map((w, i) => (
                <article className="nh-workflow" key={WORKFLOW_SLUGS[i].join()}>
                  <div className="nh-workflow-heading">
                    <div>
                      <span className="nh-pipe">PIPE-0{i + 1}</span>
                      <h3>{w.name}</h3>
                      <span className="nh-tag">{w.tag}</span>
                    </div>
                    <Link className="nh-button" href={`/${WORKFLOW_SLUGS[i][0]}`} prefetch="intent">
                      {h.workflows.start} <Arrow />
                    </Link>
                  </div>
                  <ol className="nh-stages">
                    {WORKFLOW_SLUGS[i].map((slug, n) => {
                      const t = tools.require(slug);
                      const available = isToolAvailable(t);
                      return (
                        <li key={slug}>
                          <div>
                            <span>{fmt(h.workflows.stage, { number: `0${n + 1}` })}</span>
                            <span>{available ? h.workflows.localTool : h.workflows.providerRequired}</span>
                          </div>
                          <Link href={`/${slug}`} prefetch="intent">
                            {t.name}
                          </Link>
                          <p>{w.notes[n]}</p>
                          <Link className="nh-stage-open" href={`/${slug}`} prefetch="intent">
                            {available ? h.workflows.openTool : h.workflows.viewAvailability} <Arrow />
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
            <p className="nh-eyebrow">{h.security.eyebrow}</p>
            <h2>{h.security.title}</h2>
            <p className="nh-section-intro">{h.security.intro}</p>
            <div className="nh-comparison">
              <article className="nh-comparison-light">
                <p className="nh-eyebrow">{h.security.light.eyebrow}</p>
                <h3>{h.security.light.title}</h3>
                <ul>
                  {h.security.light.items.map((item) => (
                    <li key={item.title}>
                      <span className="rtl:-scale-x-100">↗</span>
                      <div>
                        <h4>{item.title}</h4>
                        <p>{item.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <Link href="/tools" prefetch="intent">
                  {h.security.light.link} <Arrow />
                </Link>
              </article>
              <article className="nh-comparison-dark">
                <div className="nh-panel-heading">
                  <span className="nh-eyebrow">{h.security.dark.eyebrow}</span>
                  <span className="nh-pipe">{h.security.dark.tag}</span>
                </div>
                <h3>{h.security.dark.title}</h3>
                <ul>
                  {h.security.dark.items.map((item) => (
                    <li key={item.title}>
                      <Icon name="task_alt" size={22} />
                      <div>
                        <h4>{item.title}</h4>
                        <p>{item.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <Link href="/privacy" prefetch="intent">
                  {h.security.dark.link} <Arrow />
                </Link>
              </article>
            </div>
          </div>
        </section>
        <section className="nh-container nh-metrics" aria-label={h.metrics.label}>
          {[
            [h.metrics.localLabel, String(localCount), h.metrics.localNote],
            [h.metrics.accessLabel, h.metrics.accessValue, h.metrics.accessNote],
            [h.metrics.documentsLabel, h.metrics.documentsValue, h.metrics.documentsNote],
            [h.metrics.privacyLabel, h.metrics.privacyValue, h.metrics.privacyNote],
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
              <Link
                href="/"
                prefetch="intent"
                aria-label={fmt(m.common.homeLink, { brand: siteConfig.name })}
                className="nh-brand"
              >
                <span>
                  <BrandLogo height={28} />
                  <small>{h.brandTagline}</small>
                </span>
              </Link>
              <p>{h.footer.about}</p>
              <Link href="/privacy" prefetch="intent">
                {h.footer.privacyLink}
              </Link>
              <p className="nh-footer-contact">
                <a href={websiteMailto(siteConfig.contactEmail, 'Question')}>
                  {m.nav.footer.contact}: {siteConfig.contactEmail}
                </a>
                <a href={websiteMailto(siteConfig.supportEmail, 'Support request')}>
                  {m.nav.footer.support}: {siteConfig.supportEmail}
                </a>
              </p>
            </div>
            {footerColumns.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h2>{g.title}</h2>
                {g.links.map(([label, href]) => (
                  <Link key={href} href={href} prefetch="intent">
                    {label}
                  </Link>
                ))}
              </nav>
            ))}
          </div>
          <div className="nh-footer-bottom">
            <span>{fmt(h.footer.rights, { year: new Date().getFullYear(), brand: siteConfig.name })}</span>
            <nav aria-label="Legal" className="nh-footer-legal">
              {LEGAL_LINKS.map((link) => (
                <Link key={link.href} href={link.href} prefetch="intent">
                  {m.nav.items[link.id]}
                </Link>
              ))}
            </nav>
            <span>
              <i /> {h.footer.tagline}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
