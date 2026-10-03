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
  title: 'Pricing — Free PDF Tools & PDF NOVA Pro',
  description:
    'Use free PDF tools, OCR and PDF to Word without an account. Preview planned PDF NOVA Pro features and pricing. Paid subscriptions are not open yet.',
  path: '/pricing',
});

const highlights: { icon: IconName; title: string; body: string; tone: string }[] = [
  { icon: 'speed', title: 'Instant', body: 'Core tools run in your browser', tone: 'text-primary' },
  { icon: 'lock', title: 'No upload', body: 'Local tools never send files', tone: 'text-tertiary' },
  {
    icon: 'psychology',
    title: 'Cited AI',
    body: 'Requires a configured provider and access',
    tone: 'text-secondary',
  },
  {
    icon: 'cloud_sync',
    title: 'Cloud storage',
    body: 'Planned for Pro; not available yet',
    tone: 'text-primary',
  },
];

function Price({ plan }: { plan: PlanDefinition }) {
  return (
    <div>
      <p className="flex items-baseline gap-1">
        <span className="text-[40px] leading-none font-semibold tracking-tight text-on-surface">
          ${plan.annualMonthlyPrice}
        </span>
        <span className="text-body-md text-on-surface-variant">
          {plan.perSeat ? '/ seat / mo' : '/ month'}
        </span>
      </p>
      <p className="mt-1 text-label-sm text-on-surface-variant">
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
    return <Icon name="check" size={20} label="Included" className="mx-auto text-tertiary" />;
  if (value === false)
    return (
      <span aria-label="Not included" className="text-on-surface-variant">
        —
      </span>
    );
  return (
    <span className={cn(highlight ? 'font-semibold text-primary' : 'text-on-surface-variant')}>{value}</span>
  );
}

/** Pricing — Stitch "Pricing & Subscription Plans" (66f22be448e843a88effe3afedf1345d). */
export default function PricingPage() {
  const billing = isBillingConfigured();
  const sales = salesContactEmail();
  const { free, pro, enterprise } = PLANS;

  return (
    // overflow-x-clip: the 384px header glow is wider than a 375px phone; clip it at the screen edge.
    <div className="overflow-x-clip px-4 pb-10 sm:px-6">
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
            className="pointer-events-none absolute -top-10 -z-10 h-48 w-96 rounded-full bg-primary/10 blur-3xl"
          />
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1 text-label-sm text-primary">
            <Icon name="verified_user" size={15} />
            Free core tools • Pro preview
          </span>
          <h1 className="max-w-3xl text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            Subscription &amp; Plans
          </h1>
          <p className="mt-1.5 max-w-2xl text-body-lg text-on-surface-variant">
            Use free browser tools, including OCR and PDF to Word. Pro and Enterprise are planned offers;
            subscriptions, batch processing and cloud storage are not available yet.
          </p>
        </header>

        <div className="grid grid-cols-1 items-stretch gap-4 pt-4 lg:grid-cols-3">
          {/* Free */}
          <article className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-sm transition-all hover:shadow-md">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-label-md tracking-wider text-on-surface-variant uppercase">
                  {free.eyebrow}
                </span>
                <span className="rounded-md bg-surface-container px-2.5 py-1 text-label-sm text-on-surface-variant">
                  No sign-up
                </span>
              </div>
              <div>
                <h2 className="text-headline-md text-on-surface">{free.name}</h2>
                <p className="text-body-sm text-on-surface-variant">{free.tagline}</p>
              </div>
              <Price plan={free} />
              <ul className="flex flex-col gap-2 border-t border-surface-container pt-4">
                {free.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-body-sm text-on-surface">
                    <Icon name="check_circle" size={18} className="text-primary" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 pt-6">
              <Link
                href="/tools"
                className="flex h-11 w-full items-center justify-center gap-1 rounded-xl bg-surface-container text-label-md text-on-surface transition-colors hover:bg-surface-container-high"
              >
                <Icon name="done" size={18} /> Use free tools
              </Link>
            </div>
          </article>

          {/* Pro */}
          <article className="relative -mt-2 flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-xl shadow-primary-container/10 lg:-mt-3">
            <div className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary-container px-3 py-1 text-label-sm tracking-wide whitespace-nowrap text-on-primary shadow-md">
              <Icon name="star" size={14} /> RECOMMENDED FOR POWER USERS
            </div>
            <div className="flex flex-col gap-3 pt-1.5">
              <div className="flex items-center justify-between">
                <span className="text-label-md font-bold tracking-wider text-primary uppercase">
                  {pro.eyebrow}
                </span>
                <span className="rounded-md bg-secondary-fixed px-2.5 py-1 text-label-sm font-semibold text-on-secondary-fixed-variant">
                  Planned
                </span>
              </div>
              <div>
                <h2 className="flex items-center gap-1 text-headline-md text-on-surface">
                  {pro.name} <Icon name="bolt" size={22} className="text-primary" />
                </h2>
                <p className="text-body-sm text-on-surface-variant">{pro.tagline}</p>
              </div>
              <Price plan={pro} />
              <ul className="flex flex-col gap-2 border-t border-surface-container pt-4">
                {pro.highlights.map((h, i) => (
                  <li key={h} className="flex items-start gap-2 text-body-sm text-on-surface">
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
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container text-label-md text-on-primary shadow-md transition-all hover:bg-primary"
                >
                  <Icon name="verified" size={18} /> Upgrade to {pro.name}
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    disabled
                    className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container text-label-md text-on-primary opacity-60 shadow-md"
                  >
                    <Icon name="verified" size={18} /> Pro is launching soon
                  </button>
                  <p className="mt-2 text-center text-body-sm text-on-surface-variant">
                    Payments aren&apos;t enabled yet — free tools work now.
                  </p>
                </>
              )}
            </div>
          </article>

          {/* Enterprise */}
          <article className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-sm transition-all hover:shadow-md">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-label-md tracking-wider text-on-surface-variant uppercase">
                  {enterprise.eyebrow}
                </span>
                <span className="rounded-md bg-surface-container px-2.5 py-1 text-label-sm text-on-surface-variant">
                  Teams
                </span>
              </div>
              <div>
                <h2 className="text-headline-md text-on-surface">{enterprise.name}</h2>
                <p className="text-body-sm text-on-surface-variant">{enterprise.tagline}</p>
              </div>
              <Price plan={enterprise} />
              <ul className="flex flex-col gap-2 border-t border-surface-container pt-4">
                {enterprise.highlights.map((h, i) => (
                  <li key={h} className="flex items-start gap-2 text-body-sm text-on-surface">
                    <Icon name="check_circle" size={18} className="text-primary" />
                    {i === 0 ? <strong>{h}, plus:</strong> : h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 pt-6">
              {sales ? (
                <a
                  href={`mailto:${sales}?subject=${encodeURIComponent('PDF NOVA Enterprise')}`}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-inverse-surface text-label-md text-inverse-on-surface shadow-sm transition-all hover:bg-on-surface"
                >
                  <Icon name="business_center" size={18} /> Contact sales
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-inverse-surface text-label-md text-inverse-on-surface opacity-60 shadow-sm"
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
              className="flex items-center gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-container-high">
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
            <span className="text-section-header tracking-widest text-primary uppercase">Compare plans</span>
            <h2 id="matrix-heading" className="text-headline-lg text-on-surface">
              Feature Comparison
            </h2>
            <p className="mt-1 text-body-md text-on-surface-variant">
              What each plan includes, in plain terms.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl bg-surface-container-lowest shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low">
                  <th scope="col" className="px-6 py-3 text-title-sm text-on-surface">
                    Feature
                  </th>
                  <th scope="col" className="w-1/5 px-4 py-3 text-center text-title-sm text-on-surface">
                    Free
                  </th>
                  <th
                    scope="col"
                    className="w-1/5 bg-primary-fixed/50 px-4 py-3 text-center text-title-sm text-primary"
                  >
                    Pro
                  </th>
                  <th scope="col" className="w-1/5 px-4 py-3 text-center text-title-sm text-on-surface">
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
                      className="px-6 py-2.5 text-label-md font-bold tracking-wider text-primary uppercase"
                    >
                      {si + 1}. {section.title}
                    </th>
                  </tr>
                  {section.rows.map((row) => (
                    <tr key={row.feature} className="border-b border-surface-container-low last:border-0">
                      <th scope="row" className="px-6 py-3 text-label-md font-medium text-on-surface">
                        {row.feature}
                      </th>
                      <td className="px-4 py-3 text-center text-label-md">
                        <Cell value={row.free} />
                      </td>
                      <td className="px-4 py-3 text-center text-label-md">
                        <Cell value={row.pro} highlight />
                      </td>
                      <td className="px-4 py-3 text-center text-label-md font-semibold">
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
            <p className="mt-1 text-body-md text-on-surface-variant">
              Plans, privacy and how the tools work.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2">
            {PRICING_FAQS.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl bg-surface-container-lowest p-4 shadow-sm [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-title-sm text-on-surface">
                  <h3>{f.q}</h3>
                  <Icon
                    name="expand_more"
                    size={22}
                    className="text-on-surface-variant transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-1.5 border-t border-surface-container pt-2 text-body-md text-on-surface-variant">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <div className="relative mt-6 flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-surface-container-low p-8 shadow-sm md:flex-row">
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
              className="rounded-xl bg-surface-container-lowest px-4 py-2.5 text-label-md text-on-surface shadow-sm transition-colors hover:bg-surface-bright"
            >
              How files are handled
            </Link>
            <Link
              href="/tools"
              className="rounded-xl bg-primary-container px-4 py-2.5 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary"
            >
              Browse free tools
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
