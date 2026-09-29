import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { JsonLd } from '@/components/seo/JsonLd';
import { PRICING_FAQS, PRICING_MATRIX } from '@/features/pricing/matrix';
import { PLANS, type PlanDefinition } from '@/lib/entitlements/plans';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/utils/cn';
import { isBillingConfigured, salesContactEmail } from '@/services/billing';

export const metadata = buildMetadata({
  title: 'Pricing — Free PDF Tools & PDF NOW Pro',
  description:
    'Core PDF tools are free with no sign-up. PDF NOW Pro adds AI chat and summaries with citations, OCR, batch processing and cloud storage.',
  path: '/pricing',
});

const highlights: { icon: IconName; title: string; body: string; tone: string }[] = [
  { icon: 'speed', title: 'Instant', body: 'Core tools run in your browser', tone: 'text-primary' },
  { icon: 'lock', title: 'No upload', body: 'Local tools never send files', tone: 'text-tertiary' },
  { icon: 'psychology', title: 'Cited AI', body: 'Answers link to source pages', tone: 'text-secondary' },
  {
    icon: 'cloud_sync',
    title: 'Cloud storage',
    body: 'Sync files across devices (Pro)',
    tone: 'text-primary',
  },
];

function Price({ plan }: { plan: PlanDefinition }) {
  return (
    <div>
      <p className="flex items-baseline gap-1">
        <span className="text-on-surface text-[40px] leading-none font-semibold tracking-tight">
          ${plan.annualMonthlyPrice}
        </span>
        <span className="text-body-md text-on-surface-variant">
          {plan.perSeat ? '/ seat / mo' : '/ month'}
        </span>
      </p>
      <p className="text-label-sm text-on-surface-variant mt-1">
        {plan.annualMonthlyPrice === 0
          ? 'Free forever — no card needed'
          : plan.perSeat
            ? `Billed annually (minimum ${plan.minimumSeats} seats)`
            : `Billed annually at $${(plan.annualMonthlyPrice ?? 0) * 12} / year`}
      </p>
    </div>
  );
}

function Cell({ value, highlight }: { value: string | boolean; highlight?: boolean }) {
  if (value === true)
    return <Icon name="check" size={20} label="Included" className="text-tertiary mx-auto" />;
  if (value === false)
    return (
      <span aria-label="Not included" className="text-on-surface-variant">
        —
      </span>
    );
  return (
    <span className={cn(highlight ? 'text-primary font-semibold' : 'text-on-surface-variant')}>{value}</span>
  );
}

/** Pricing — Stitch "Pricing & Subscription Plans" (66f22be448e843a88effe3afedf1345d). */
export default function PricingPage() {
  const billing = isBillingConfigured();
  const sales = salesContactEmail();
  const { free, pro, enterprise } = PLANS;

  return (
    <div className="px-4 pb-10 sm:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Pricing', path: '/pricing' },
          ]),
          faqJsonLd(PRICING_FAQS),
        ]}
      />
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 pt-3 pb-8">
        <header className="relative flex w-full flex-col items-center text-center">
          <div
            aria-hidden="true"
            className="bg-primary/10 pointer-events-none absolute -top-10 -z-10 h-48 w-96 rounded-full blur-3xl"
          />
          <span className="bg-surface-container-high text-label-sm text-primary mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1">
            <Icon name="verified_user" size={15} />
            Free core tools • Pro when you need more
          </span>
          <h1 className="text-headline-xl-mobile text-on-surface sm:text-headline-xl max-w-3xl tracking-tight">
            Subscription &amp; Plans
          </h1>
          <p className="text-body-lg text-on-surface-variant mt-1.5 max-w-2xl">
            Everyday PDF tools are free. Choose Pro for AI document intelligence, OCR, batch processing and
            cloud storage.
          </p>
        </header>

        <div className="grid grid-cols-1 items-stretch gap-4 pt-4 lg:grid-cols-3">
          {/* Free */}
          <article className="bg-surface-container-lowest flex flex-col justify-between rounded-2xl p-6 shadow-sm transition-all hover:shadow-md">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-label-md text-on-surface-variant tracking-wider uppercase">
                  {free.eyebrow}
                </span>
                <span className="bg-surface-container text-label-sm text-on-surface-variant rounded-md px-2.5 py-1">
                  No sign-up
                </span>
              </div>
              <div>
                <h2 className="text-headline-md text-on-surface">{free.name}</h2>
                <p className="text-body-sm text-on-surface-variant">{free.tagline}</p>
              </div>
              <Price plan={free} />
              <ul className="border-surface-container flex flex-col gap-2 border-t pt-4">
                {free.highlights.map((h) => (
                  <li key={h} className="text-body-sm text-on-surface flex items-start gap-2">
                    <Icon name="check_circle" size={18} className="text-primary" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 pt-6">
              <Link
                href="/tools"
                className="bg-surface-container text-label-md text-on-surface hover:bg-surface-container-high flex h-11 w-full items-center justify-center gap-1 rounded-xl transition-colors"
              >
                <Icon name="done" size={18} /> Use free tools
              </Link>
            </div>
          </article>

          {/* Pro */}
          <article className="bg-surface-container-lowest shadow-primary-container/10 relative -mt-2 flex flex-col justify-between rounded-2xl p-6 shadow-xl lg:-mt-3">
            <div className="bg-primary-container text-label-sm text-on-primary absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full px-3 py-1 tracking-wide whitespace-nowrap shadow-md">
              <Icon name="star" size={14} /> RECOMMENDED FOR POWER USERS
            </div>
            <div className="flex flex-col gap-3 pt-1.5">
              <div className="flex items-center justify-between">
                <span className="text-label-md text-primary font-bold tracking-wider uppercase">
                  {pro.eyebrow}
                </span>
                <span className="bg-secondary-fixed text-label-sm text-on-secondary-fixed-variant rounded-md px-2.5 py-1 font-semibold">
                  Most popular
                </span>
              </div>
              <div>
                <h2 className="text-headline-md text-on-surface flex items-center gap-1">
                  {pro.name} <Icon name="bolt" size={22} className="text-primary" />
                </h2>
                <p className="text-body-sm text-on-surface-variant">{pro.tagline}</p>
              </div>
              <Price plan={pro} />
              <ul className="border-surface-container flex flex-col gap-2 border-t pt-4">
                {pro.highlights.map((h, i) => (
                  <li key={h} className="text-body-sm text-on-surface flex items-start gap-2">
                    <Icon name="check_circle" size={18} className="text-primary" />
                    {i === 0 ? <strong>{h}, plus:</strong> : h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 pt-6">
              {billing ? (
                <Link
                  href="/api/billing/checkout?plan=pro"
                  className="bg-primary-container text-label-md text-on-primary hover:bg-secondary-container flex h-11 w-full items-center justify-center gap-1.5 rounded-xl shadow-md transition-all"
                >
                  <Icon name="verified" size={18} /> Upgrade to {pro.name}
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    disabled
                    className="bg-primary-container text-label-md text-on-primary flex h-11 w-full items-center justify-center gap-1.5 rounded-xl opacity-60 shadow-md"
                  >
                    <Icon name="verified" size={18} /> Pro is launching soon
                  </button>
                  <p className="text-body-sm text-on-surface-variant mt-2 text-center">
                    Payments aren&apos;t enabled yet — free tools work now.
                  </p>
                </>
              )}
            </div>
          </article>

          {/* Enterprise */}
          <article className="bg-surface-container-lowest flex flex-col justify-between rounded-2xl p-6 shadow-sm transition-all hover:shadow-md">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-label-md text-on-surface-variant tracking-wider uppercase">
                  {enterprise.eyebrow}
                </span>
                <span className="bg-surface-container text-label-sm text-on-surface-variant rounded-md px-2.5 py-1">
                  Teams
                </span>
              </div>
              <div>
                <h2 className="text-headline-md text-on-surface">{enterprise.name}</h2>
                <p className="text-body-sm text-on-surface-variant">{enterprise.tagline}</p>
              </div>
              <Price plan={enterprise} />
              <ul className="border-surface-container flex flex-col gap-2 border-t pt-4">
                {enterprise.highlights.map((h, i) => (
                  <li key={h} className="text-body-sm text-on-surface flex items-start gap-2">
                    <Icon name="check_circle" size={18} className="text-primary" />
                    {i === 0 ? <strong>{h}, plus:</strong> : h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 pt-6">
              {sales ? (
                <a
                  href={`mailto:${sales}?subject=${encodeURIComponent('PDF NOW Enterprise')}`}
                  className="bg-inverse-surface text-label-md text-inverse-on-surface hover:bg-on-surface flex h-11 w-full items-center justify-center gap-1.5 rounded-xl shadow-sm transition-all"
                >
                  <Icon name="business_center" size={18} /> Contact sales
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="bg-inverse-surface text-label-md text-inverse-on-surface flex h-11 w-full items-center justify-center gap-1.5 rounded-xl opacity-60 shadow-sm"
                >
                  <Icon name="business_center" size={18} /> Enterprise coming soon
                </button>
              )}
            </div>
          </article>
        </div>

        <ul className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 md:grid-cols-4">
          {highlights.map((h) => (
            <li
              key={h.title}
              className="bg-surface-container-lowest flex items-center gap-3 rounded-2xl p-4 shadow-sm"
            >
              <span className="bg-surface-container-high flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
                <Icon name={h.icon} size={24} className={h.tone} />
              </span>
              <span className="flex flex-col">
                <span className="text-headline-sm text-on-surface">{h.title}</span>
                <span className="text-body-sm text-on-surface-variant">{h.body}</span>
              </span>
            </li>
          ))}
        </ul>

        <section aria-labelledby="matrix-heading" className="flex flex-col gap-4 pt-6">
          <div className="flex flex-col items-center text-center">
            <span className="text-section-header text-primary tracking-widest uppercase">Compare plans</span>
            <h2 id="matrix-heading" className="text-headline-lg text-on-surface">
              Feature Comparison
            </h2>
            <p className="text-body-md text-on-surface-variant mt-1">
              What each plan includes, in plain terms.
            </p>
          </div>
          <div className="bg-surface-container-lowest overflow-x-auto rounded-2xl shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low">
                  <th scope="col" className="text-title-sm text-on-surface px-6 py-3">
                    Feature
                  </th>
                  <th scope="col" className="text-title-sm text-on-surface w-1/5 px-4 py-3 text-center">
                    Free
                  </th>
                  <th
                    scope="col"
                    className="bg-primary-fixed/50 text-title-sm text-primary w-1/5 px-4 py-3 text-center"
                  >
                    Pro
                  </th>
                  <th scope="col" className="text-title-sm text-on-surface w-1/5 px-4 py-3 text-center">
                    Enterprise
                  </th>
                </tr>
              </thead>
              {PRICING_MATRIX.map((section, si) => (
                <tbody key={section.title}>
                  <tr className="bg-surface-container-low/60">
                    <th
                      colSpan={4}
                      scope="colgroup"
                      className="text-label-md text-primary px-6 py-2.5 font-bold tracking-wider uppercase"
                    >
                      {si + 1}. {section.title}
                    </th>
                  </tr>
                  {section.rows.map((row) => (
                    <tr key={row.feature} className="border-surface-container-low border-b last:border-0">
                      <th scope="row" className="text-label-md text-on-surface px-6 py-3 font-medium">
                        {row.feature}
                      </th>
                      <td className="text-label-md px-4 py-3 text-center">
                        <Cell value={row.free} />
                      </td>
                      <td className="text-label-md px-4 py-3 text-center">
                        <Cell value={row.pro} highlight />
                      </td>
                      <td className="text-label-md px-4 py-3 text-center font-semibold">
                        <Cell value={row.enterprise} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </section>

        <section
          aria-labelledby="pricing-faq-heading"
          className="mx-auto flex w-full max-w-4xl flex-col gap-4 pt-4"
        >
          <div className="flex flex-col items-center text-center">
            <h2 id="pricing-faq-heading" className="text-headline-md text-on-surface">
              Frequently Asked Questions
            </h2>
            <p className="text-body-md text-on-surface-variant mt-1">
              Plans, privacy and how the tools work.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2">
            {PRICING_FAQS.map((f) => (
              <details
                key={f.q}
                className="group bg-surface-container-lowest rounded-xl p-4 shadow-sm [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="text-title-sm text-on-surface flex cursor-pointer list-none items-center justify-between gap-4">
                  <h3>{f.q}</h3>
                  <Icon
                    name="expand_more"
                    size={22}
                    className="text-on-surface-variant transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="border-surface-container text-body-md text-on-surface-variant mt-1.5 border-t pt-2">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <div className="bg-surface-container-low relative mt-6 flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl p-8 shadow-sm md:flex-row">
          <div className="z-10 flex max-w-xl flex-col gap-1.5">
            <h2 className="text-headline-md text-on-surface">Not sure which plan you need?</h2>
            <p className="text-body-md text-on-surface-variant">
              Start with the free tools — no account required. See exactly how your files are handled before
              you decide.
            </p>
          </div>
          <div className="z-10 flex shrink-0 items-center gap-3">
            <Link
              href="/privacy"
              className="bg-surface-container-lowest text-label-md text-on-surface hover:bg-surface-bright rounded-xl px-4 py-2.5 shadow-sm transition-colors"
            >
              How files are handled
            </Link>
            <Link
              href="/tools"
              className="bg-primary-container text-label-md text-on-primary hover:bg-secondary-container rounded-xl px-4 py-2.5 shadow-sm transition-colors"
            >
              Browse free tools
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
