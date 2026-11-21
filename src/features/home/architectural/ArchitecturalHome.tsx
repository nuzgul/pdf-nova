import type { CSSProperties } from 'react';
import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { TOOLS } from '@/features/tools/registry';
import { fmt } from '@/i18n/format';
import { getHomeT, getLocalizedTools } from '@/i18n/server';
import { isToolAvailable } from '@/lib/seo/indexing';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { HomeHero } from '@/features/home/HomeHero';
import { PricingSnapshot } from '@/features/home/PricingSnapshot';
import { Geometry } from './Geometry';
import { CatalogFilter } from './CatalogFilter';
import './home.css';
import './catalog.css';
import { AdSlot } from '@/features/ads/AdSlot';

const featured = new Set([
  'edit-pdf',
  'redact-pdf',
  'annotate-pdf',
  'merge-pdf',
  'pdf-to-word',
  'compress-pdf',
  'ocr-pdf',
  'scan-to-pdf',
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
      'scan-to-pdf',
      ...TOOLS.filter(
        (t) => t.category === 'convert' && !['pdf-to-word', 'ocr-pdf', 'scan-to-pdf'].includes(t.slug),
      ).map((t) => t.slug),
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

/**
 * The flagship card's picture: a schematic of the editor (a page, one selected text box with its handles, the
 * tool strip), not a screenshot and with no invented content. On hover the box is nudged like a dragged object
 * and a line gets highlighted (home.css). Decorative, so hidden from assistive technology.
 */
function EditorPreview({ sample }: { sample: string }) {
  return (
    <div className="nh-stage" aria-hidden="true">
      <div className="nh-stage-bar">
        <span data-on="true">
          <Icon name="title" size={15} />
        </span>
        <span>
          <Icon name="image" size={15} />
        </span>
        <span>
          <Icon name="draw" size={15} />
        </span>
        <span>
          <Icon name="ink_highlighter" size={15} />
        </span>
        <i />
        <b />
      </div>
      <div className="nh-stage-page">
        <i className="nh-ln nh-ln-title" />
        <i className="nh-ln nh-ln-a" />
        <i className="nh-ln nh-ln-b" />
        <div className="nh-stage-edit">
          <span>{sample}</span>
          <b />
          <i data-h="tl" />
          <i data-h="tr" />
          <i data-h="bl" />
          <i data-h="br" />
          <svg className="nh-stage-cursor" viewBox="0 0 24 24" width="22" height="22">
            <path d="M5 3.5l13.5 7.6-5.9 1.5-2.6 5.6z" />
          </svg>
        </div>
        <i className="nh-ln nh-ln-c" />
        <i className="nh-ln nh-ln-mark" />
        <i className="nh-ln nh-ln-d" />
        <div className="nh-stage-figure">
          <Icon name="image" size={20} />
        </div>
      </div>
    </div>
  );
}

/**
 * The scan card's picture: a phone photo of a page lying at an angle on a desk, and the straight, clean page
 * the scanner makes of it. A schematic, not a screenshot. When the card comes into view (and when the pointer
 * enters it) the page's corners are found, the page lifts out of the photo and a light bar wipes the yellow
 * light off it (catalog.css, CatalogFilter). Decorative, so hidden from assistive technology.
 */
function ScanPreview() {
  return (
    <div className="nh-stage nh-stage-scan" aria-hidden="true">
      <div className="nh-stage-bar">
        <span>
          <Icon name="image" size={15} />
        </span>
        <span data-on="true">
          <Icon name="crop" size={15} />
        </span>
        <span>
          <Icon name="document_scanner" size={15} />
        </span>
        <i />
        <b />
      </div>
      <div className="nh-scan-shot">
        <div className="nh-scan-sheet">
          <i className="nh-ln nh-ln-title" />
          <i className="nh-ln nh-ln-a" />
          <i className="nh-ln nh-ln-b" />
          <i className="nh-ln nh-ln-c" />
          <i className="nh-ln nh-ln-d" />
          <b data-c="tl" />
          <b data-c="tr" />
          <b data-c="br" />
          <b data-c="bl" />
        </div>
      </div>
      <span className="nh-scan-arrow">
        <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
      </span>
      <div className="nh-scan-page">
        <i className="nh-ln nh-ln-title" />
        <i className="nh-ln nh-ln-a" />
        <i className="nh-ln nh-ln-b" />
        <i className="nh-ln nh-ln-c" />
        <i className="nh-ln nh-ln-d" />
        <i className="nh-ln nh-ln-a" />
        <i className="nh-ln nh-ln-b" />
        <span className="nh-scan-wipe" />
        <span className="nh-scan-tag">PDF</span>
      </div>
    </div>
  );
}

export async function ArchitecturalHome() {
  const { locale, m } = await getHomeT();
  const h = m.home;
  const tools = await getLocalizedTools(locale);
  const localCount = TOOLS.filter((t) => t.status === 'live' && t.processing !== 'cloud').length;
  return (
    <>
      <div className="nova-home">
        <div className="nh-restored-header">
          <SiteHeader />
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
                  title: h.catalog.title,
                  intro: h.catalog.intro,
                  filterLabel: h.catalog.filterLabel,
                  popular: h.catalog.popular,
                  scrollPrev: h.catalog.scrollPrev,
                  scrollNext: h.catalog.scrollNext,
                }}
                popular={{
                  count: featured.size,
                  countLabel: fmt(h.catalog.groupCount, { count: featured.size }),
                }}
                filters={groups.map((g) => ({
                  id: g.id,
                  label: h.catalog.groups[g.id].label,
                  count: g.slugs.length,
                  countLabel: fmt(h.catalog.groupCount, { count: g.slugs.length }),
                }))}
              >
                {groups.map((g, i) => (
                  <section
                    className="nh-catalog-group"
                    key={g.id}
                    data-catalog-group={g.id}
                    data-featured-group={g.slugs.some((s) => featured.has(s))}
                  >
                    {/* The tool count is shown once per category, from the registry: as plain text when the
                        category is open, as the "view all" button in the Popular view. */}
                    <div className="nh-group-title">
                      <span className="nh-group-num" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3>{h.catalog.groups[g.id].title}</h3>
                      <span className="nh-group-rule" aria-hidden="true" />
                      <span className="nh-group-count">
                        {fmt(h.catalog.groupCount, { count: g.slugs.length })}
                      </span>
                      <button type="button" className="nh-group-all" data-catalog-open={g.id}>
                        {fmt(h.catalog.viewAll, { count: g.slugs.length })}
                        <Arrow />
                      </button>
                    </div>
                    <div className="nh-card-grid">
                      {g.slugs.map((slug, index) => {
                        const t = tools.require(slug),
                          available = isToolAvailable(t),
                          openLabel = fmt(h.catalog.openTool, { tool: t.name }),
                          // Position in the entrance stagger (home.css caps it).
                          order = { '--i': index } as CSSProperties;
                        if (slug === 'edit-pdf')
                          return (
                            <article
                              key={slug}
                              className="nh-tool-card nh-flagship"
                              data-featured="true"
                              data-slug={slug}
                              style={order}
                            >
                              <div className="nh-flagship-copy">
                                <p className="nh-flagship-eyebrow">{h.catalog.flagshipEyebrow}</p>
                                <h4>{fmt(h.catalog.flagshipTitle, { tool: t.name })}</h4>
                                <p className="nh-flagship-body">{h.catalog.flagshipBody}</p>
                                <ul className="nh-flagship-points">
                                  <li>
                                    <Icon name="electric_bolt" size={16} />
                                    {h.catalog.inBrowser}
                                  </li>
                                  <li>
                                    <Icon name="edit_document" size={16} />
                                    {h.catalog.flagshipDetail}
                                  </li>
                                </ul>
                                <div className="nh-flagship-actions">
                                  {/* The name starts with the visible words, for people who speak the label. */}
                                  <Link
                                    href={`/${slug}`}
                                    prefetch="intent"
                                    aria-label={`${h.catalog.launchEditor} – ${t.name}`}
                                    className="nh-button nh-card-link"
                                  >
                                    {h.catalog.launchEditor}
                                    <Arrow />
                                  </Link>
                                </div>
                              </div>
                              <EditorPreview sample={t.name} />
                            </article>
                          );
                        if (slug === 'scan-to-pdf')
                          return (
                            <article
                              key={slug}
                              className="nh-tool-card nh-flagship nh-flagship-scan"
                              data-featured="true"
                              data-slug={slug}
                              style={order}
                            >
                              <div className="nh-flagship-copy">
                                <p className="nh-flagship-eyebrow">{h.catalog.scanEyebrow}</p>
                                <h4>{h.catalog.scanTitle}</h4>
                                <p className="nh-flagship-body">{h.catalog.scanBody}</p>
                                <ul className="nh-flagship-points">
                                  <li>
                                    <Icon name="electric_bolt" size={16} />
                                    {h.catalog.inBrowser}
                                  </li>
                                  <li>
                                    <Icon name="crop" size={16} />
                                    {h.catalog.scanDetail}
                                  </li>
                                </ul>
                                <div className="nh-flagship-actions">
                                  <Link
                                    href={`/${slug}`}
                                    prefetch="intent"
                                    aria-label={`${h.catalog.scanCta} – ${t.name}`}
                                    className="nh-button nh-card-link"
                                  >
                                    {h.catalog.scanCta}
                                    <Arrow />
                                  </Link>
                                </div>
                              </div>
                              <ScanPreview />
                            </article>
                          );
                        return (
                          <article
                            key={slug}
                            className="nh-tool-card"
                            data-featured={featured.has(slug)}
                            data-available={available}
                            data-slug={slug}
                            style={order}
                          >
                            <span className="nh-card-icon">
                              <Icon name={t.icon} size={22} />
                            </span>
                            <div className="nh-card-text">
                              <h4>
                                <Link
                                  href={`/${slug}`}
                                  prefetch="intent"
                                  aria-label={openLabel}
                                  className="nh-card-link"
                                >
                                  {t.name}
                                </Link>
                              </h4>
                              <p>{t.summary}</p>
                              {!available && <span className="nh-card-tag">{h.catalog.notAvailable}</span>}
                            </div>
                            <span className="nh-card-arrow" aria-hidden="true">
                              <Arrow />
                            </span>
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
      </div>
      {/* Outside .nova-home, so the homepage-only element styles (h2 size, link underline) do not reach it. */}
      <SiteFooter />
    </>
  );
}
