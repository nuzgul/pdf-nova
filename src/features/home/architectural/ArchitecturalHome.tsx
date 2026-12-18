import type { CSSProperties } from 'react';
import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/icon-map';
import { TOOLS } from '@/features/tools/registry';
import { fmt } from '@/i18n/format';
import { getHomeT, getLocalizedTools } from '@/i18n/server';
import { isToolAvailable } from '@/lib/seo/indexing';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { HomeGuides } from '@/features/home/HomeGuides';
import { HomeHero } from '@/features/home/HomeHero';
import { PricingSnapshot } from '@/features/home/PricingSnapshot';
import { Geometry } from './Geometry';
import { CatalogFilter } from './CatalogFilter';
import './home.css';
import './catalog.css';
import { AdSlot } from '@/features/ads/AdSlot';

/** The Resume Builder: a card in the Edit group and, in the Popular view, a card under the scanner's shared with the Invoice Generator. */
const MAKER = 'resume-builder';
const INVOICE = 'invoice-generator';
const featured = new Set([
  'edit-pdf',
  MAKER,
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
      MAKER,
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
    slugs: TOOLS.filter((t) => t.category === 'security').map((t) => t.slug),
  },
  { id: 'sign', slugs: TOOLS.filter((t) => t.category === 'sign-forms').map((t) => t.slug) },
  { id: 'ai', slugs: TOOLS.filter((t) => t.category === 'ai').map((t) => t.slug) },
] as const;

/** One icon per stop of the processing route and per point of the runtime card (same order as the copy). */
const ROUTE_ICONS: IconName[] = ['cloud_sync', 'auto_awesome', 'edit_note'];
const RUNTIME_ICONS: IconName[] = ['public', 'devices', 'history'];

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

/**
 * The maker card's picture: a form being filled in and the three documents it makes (an invoice, a report and, in
 * front, a resume). Played like the scan card (catalog.css, CatalogFilter): the fields type in, the pages fan out
 * of the form, the chart grows and the PDF mark lands. A schematic, not a screenshot; decorative.
 */
function MakePreview() {
  return (
    <div className="nh-stage nh-stage-make" aria-hidden="true">
      <div className="nh-stage-bar">
        <span data-on="true">
          <Icon name="person" size={15} />
        </span>
        <span>
          <Icon name="receipt_long" size={15} />
        </span>
        <span>
          <Icon name="bar_chart" size={15} />
        </span>
        <i />
        <b />
      </div>
      <div className="nh-make-form">
        <span className="nh-make-tabs">
          <i data-on="true" />
          <i />
          <i />
        </span>
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className="nh-make-field" style={{ '--k': k } as CSSProperties}>
            <i />
            <b />
          </span>
        ))}
      </div>
      <span className="nh-make-arrow">
        <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
      </span>
      <div className="nh-make-page nh-make-invoice">
        <i className="nh-mk-title" />
        <i className="nh-mk-meta" />
        <span className="nh-mk-table">
          <i />
          <i />
          <i />
          <i />
        </span>
        <b className="nh-mk-total" />
      </div>
      <div className="nh-make-page nh-make-report">
        <i className="nh-mk-title" />
        <i className="nh-ln nh-ln-a" />
        <i className="nh-ln nh-ln-b" />
        <span className="nh-mk-chart">
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="nh-make-page nh-make-resume">
        <span className="nh-mk-band">
          <b />
          <i />
          <i />
        </span>
        <i className="nh-mk-head" />
        <i className="nh-ln nh-ln-a" />
        <i className="nh-ln nh-ln-b" />
        <i className="nh-ln nh-ln-c" />
        <i className="nh-mk-head" />
        <span className="nh-mk-dots">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="nh-scan-tag nh-make-tag">PDF</span>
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
                      {/* Popular view only (catalog.css): right under the scanner's card, its words first. */}
                      {g.id === 'convert' && (
                        <article
                          className="nh-tool-card nh-flagship nh-flagship-make"
                          data-featured="true"
                          data-slug={MAKER}
                          style={{ '--i': g.slugs.length } as CSSProperties}
                        >
                          <div className="nh-flagship-copy">
                            <p className="nh-flagship-eyebrow">{h.catalog.makeEyebrow}</p>
                            <h4>{h.catalog.makeTitle}</h4>
                            <p className="nh-flagship-body">{h.catalog.makeBody}</p>
                            <ul className="nh-flagship-points">
                              <li>
                                <Icon name="electric_bolt" size={16} />
                                {h.catalog.inBrowser}
                              </li>
                              <li>
                                <Icon name="workspace_premium" size={16} />
                                {h.catalog.makeDetail}
                              </li>
                            </ul>
                            <div className="nh-flagship-actions">
                              <Link
                                href={`/${MAKER}`}
                                prefetch="intent"
                                aria-label={`${h.catalog.makeCta} – ${tools.require(MAKER).name}`}
                                className="nh-button nh-card-link"
                              >
                                {h.catalog.makeCta}
                                <Arrow />
                              </Link>
                              <Link
                                href={`/${INVOICE}`}
                                prefetch="intent"
                                aria-label={`${h.catalog.makeInvoiceCta} – ${tools.require(INVOICE).name}`}
                                className="nh-button nh-card-link nh-button-alt"
                              >
                                {h.catalog.makeInvoiceCta}
                                <Arrow />
                              </Link>
                            </div>
                          </div>
                          <MakePreview />
                        </article>
                      )}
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
          <section id="security" className="nh-section nh-trust">
            <div className="nh-container">
              <p className="nh-eyebrow">{h.security.eyebrow}</p>
              <h2>{h.security.title}</h2>
              <p className="nh-section-intro">{h.security.intro}</p>
              <div className="nh-bento">
                {/* Where a document is processed: a route with one stop per kind of tool. */}
                <article className="nh-route">
                  <p className="nh-eyebrow">{h.security.light.eyebrow}</p>
                  <h3>{h.security.light.title}</h3>
                  <ol className="nh-route-track">
                    {h.security.light.items.map((item, i) => (
                      <li key={item.title} style={{ '--i': i } as CSSProperties}>
                        <span className="nh-route-node" aria-hidden="true">
                          <Icon name={ROUTE_ICONS[i] ?? 'description'} size={20} />
                        </span>
                        <div>
                          <h4>{item.title}</h4>
                          <p>{item.body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <Link href="/tools" prefetch="intent" className="nh-trust-link">
                    {h.security.light.link} <Arrow />
                  </Link>
                </article>
                <article className="nh-runtime">
                  {/* A browser window's top edge: the runtime is the page itself. Decorative. */}
                  <div className="nh-runtime-window" aria-hidden="true">
                    <span className="nh-runtime-dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="nh-runtime-url">
                      <Icon name="lock" size={12} />
                      pdf-nova.com
                    </span>
                  </div>
                  <div className="nh-panel-heading">
                    <span className="nh-eyebrow">{h.security.dark.eyebrow}</span>
                    <span className="nh-pipe">{h.security.dark.tag}</span>
                  </div>
                  <h3>{h.security.dark.title}</h3>
                  <ul>
                    {h.security.dark.items.map((item, i) => (
                      <li key={item.title}>
                        <span className="nh-runtime-icon" aria-hidden="true">
                          <Icon name={RUNTIME_ICONS[i] ?? 'task_alt'} size={20} />
                        </span>
                        <div>
                          <h4>{item.title}</h4>
                          <p>{item.body}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Link href="/privacy" prefetch="intent" className="nh-trust-link">
                    {h.security.dark.link} <Arrow />
                  </Link>
                </article>
                <section className="nh-stats" aria-label={h.metrics.label}>
                  {[
                    [h.metrics.localLabel, String(localCount), h.metrics.localNote, 'memory'],
                    [h.metrics.accessLabel, h.metrics.accessValue, h.metrics.accessNote, 'lock_open'],
                    [h.metrics.documentsLabel, h.metrics.documentsValue, h.metrics.documentsNote, 'layers'],
                    [h.metrics.privacyLabel, h.metrics.privacyValue, h.metrics.privacyNote, 'shield_lock'],
                  ].map(([label, value, note, icon], i) => {
                    // "01 // Local tools": the number becomes a chip, the words the label.
                    const [num, words] = label.includes('//')
                      ? label.split('//').map((x) => x.trim())
                      : ['', label];
                    return (
                      <div key={label} className="nh-stat" style={{ '--i': i } as CSSProperties}>
                        <p className="nh-stat-label">
                          {num && <span aria-hidden="true">{num}</span>}
                          {words}
                        </p>
                        <span className="nh-stat-icon" aria-hidden="true">
                          <Icon name={icon as IconName} size={20} />
                        </span>
                        {i === 0 ? (
                          <span className="nh-stat-value nh-stat-ring">
                            {/* The share of all tools that run in the browser. */}
                            <svg
                              viewBox="0 0 44 44"
                              width="44"
                              height="44"
                              aria-hidden="true"
                              focusable="false"
                            >
                              <circle cx="22" cy="22" r="18" pathLength="100" />
                              <circle
                                cx="22"
                                cy="22"
                                r="18"
                                pathLength="100"
                                strokeDasharray={`${Math.round((localCount / TOOLS.length) * 100)} 100`}
                              />
                            </svg>
                            <strong>{value}</strong>
                          </span>
                        ) : (
                          <strong className="nh-stat-value">{value}</strong>
                        )}
                        <span className="nh-stat-note">{note}</span>
                      </div>
                    );
                  })}
                </section>
              </div>
            </div>
          </section>
          <HomeGuides />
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
