import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { JsonLd } from '@/components/seo/JsonLd';
import { pricingMatrix } from '@/features/pricing/matrix';
import { fmt } from '@/i18n/format';
import type { Messages } from '@/i18n/messages/en';
import { getT } from '@/i18n/server';
import { PLANS, type PlanDefinition } from '@/lib/entitlements/plans';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/jsonld';
import { pageMetadata } from '@/services/content/read';
import { cn } from '@/lib/utils/cn';
import { availableProducts, salesContactEmail } from '@/services/billing';
import { PRODUCTS, type ProductKey } from '@/services/billing/catalog';
import { isCheckoutOpen } from '@/services/billing/open';
import { CheckoutButton, CheckoutCancelledNotice } from '@/features/pricing/CheckoutButton';
import { billingErrorTexts } from '@/features/pricing/billing-texts';
import { websiteMailto } from '@/lib/contact';
import { siteConfig } from '@/config/site';

/** Content & SEO overrides: regenerated on publish (revalidatePath) and at most every 5 minutes. */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return pageMetadata({
    title: m.pricing.meta.title,
    description: isCheckoutOpen() ? m.pricing.live.metaDescription : m.pricing.meta.description,
    path: '/pricing',
    locale,
  });
}

/** Icon and colour of the four tiles under the plan cards; their text is `pricing.highlights`, in the same order. */
const HIGHLIGHT_STYLES: { icon: IconName; tone: string }[] = [
  { icon: 'speed', tone: 'text-primary' },
  { icon: 'lock', tone: 'text-tertiary' },
  { icon: 'psychology', tone: 'text-secondary' },
  { icon: 'workspace_premium', tone: 'text-primary' },
];

function Price({ plan, t }: { plan: PlanDefinition; t: Messages['pricing']['price'] }) {
  return (
    <div>
      <p className="flex items-baseline gap-1">
        <span className="text-[2.5rem] leading-none font-semibold tracking-tight text-on-surface">
          ${plan.monthlyPrice}
        </span>
        <span className="text-body-md text-on-surface-variant">{t.perMonth}</span>
      </p>
      <p className="mt-1 text-label-sm text-on-surface-variant">
        {plan.monthlyPrice === 0 ? t.freeForever : t.billedMonthly}
      </p>
    </div>
  );
}

function Cell({
  value,
  highlight,
  included,
  notIncluded,
}: {
  value: string | boolean;
  highlight?: boolean;
  included: string;
  notIncluded: string;
}) {
  if (value === true)
    return <Icon name="check" size={20} label={included} className="mx-auto text-tertiary" />;
  if (value === false)
    return (
      <span aria-label={notIncluded} className="text-on-surface-variant">
        —
      </span>
    );
  return (
    <span className={cn(highlight ? 'font-semibold text-primary' : 'text-on-surface-variant')}>{value}</span>
  );
}

/** Pricing — Stitch "Pricing & Subscription Plans" (66f22be448e843a88effe3afedf1345d). */
export default async function PricingPage() {
  const { locale, m } = await getT();
  const p = m.pricing;
  const plans = p.plans;
  // Buy buttons and the "available now" text only when visitors can really buy (live Stripe keys).
  const open = isCheckoutOpen();
  const live = p.live;
  const products = open ? availableProducts() : [];
  const canBuy = (key: ProductKey) => products.includes(key);
  const errors = open ? await billingErrorTexts(locale) : null;
  const faqs = open ? [p.faqs[0], p.faqs[1], live.faqPro, live.faqSubscribe] : p.faqs;
  // Enterprise enquiries: SALES_CONTACT_EMAIL when set, else the public contact mailbox.
  const sales = salesContactEmail() ?? siteConfig.contactEmail;
  const { free, pro, enterprise } = PLANS;
  const usd = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
  const matrix = pricingMatrix(p, locale);

  return (
    // overflow-x-clip: the 384px header glow is wider than a 375px phone; clip it at the screen edge.
    <div className="overflow-x-clip px-4 pb-10 sm:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd(
            [
              { name: m.common.breadcrumbHome, path: '/' },
              { name: m.common.breadcrumbPricing, path: '/pricing' },
            ],
            locale,
          ),
          faqJsonLd(faqs, locale),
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
            {open ? live.heroBadge : p.hero.badge}
          </span>
          <h1 className="max-w-3xl text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            {p.hero.heading}
          </h1>
          <p className="mt-1.5 max-w-2xl text-body-lg text-on-surface-variant">
            {open ? live.heroIntro : p.hero.intro}
          </p>
        </header>

        {open && <CheckoutCancelledNotice text={live.cancelled} />}

        <div className="grid grid-cols-1 items-stretch gap-4 pt-4 lg:grid-cols-3">
          {/* Free */}
          <article className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-sm transition hover:shadow-md">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-label-md tracking-wider text-on-surface-variant uppercase">
                  {plans.free.eyebrow}
                </span>
                <span className="rounded-md bg-surface-container px-2.5 py-1 text-label-sm text-on-surface-variant">
                  {plans.free.badge}
                </span>
              </div>
              <div>
                <h2 className="text-headline-md text-on-surface">{plans.free.name}</h2>
                <p className="text-body-sm text-on-surface-variant">{plans.free.tagline}</p>
              </div>
              <Price plan={free} t={p.price} />
              <ul className="flex flex-col gap-2 border-t border-surface-container pt-4">
                {plans.free.highlights.map((h) => (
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
                <Icon name="done" size={18} /> {plans.free.cta}
              </Link>
            </div>
          </article>

          {/* Pro */}
          <article className="relative -mt-2 flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-xl shadow-primary-container/10 lg:-mt-3">
            <div className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary-container px-3 py-1 text-label-sm tracking-wide whitespace-nowrap text-on-primary shadow-md">
              <Icon name="star" size={14} /> {plans.pro.recommended}
            </div>
            <div className="flex flex-col gap-3 pt-1.5">
              <div className="flex items-center justify-between">
                <span className="text-label-md font-bold tracking-wider text-primary uppercase">
                  {plans.pro.eyebrow}
                </span>
                <span className="rounded-md bg-secondary-fixed px-2.5 py-1 text-label-sm font-semibold text-on-secondary-fixed-variant">
                  {open ? live.proBadge : plans.pro.badge}
                </span>
              </div>
              <div>
                <h2 className="flex items-center gap-1 text-headline-md text-on-surface">
                  {plans.pro.name} <Icon name="bolt" size={22} className="text-primary" />
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  {open ? live.proTagline : plans.pro.tagline}
                </p>
              </div>
              <Price plan={pro} t={p.price} />
              <ul className="flex flex-col gap-2 border-t border-surface-container pt-4">
                {plans.pro.highlights.map((h, i) => (
                  <li key={h} className="flex items-start gap-2 text-body-sm text-on-surface">
                    <Icon name="check_circle" size={18} className="text-primary" />
                    {i === 0 ? <strong>{fmt(plans.plus, { item: h })}</strong> : h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 pt-6">
              {errors && canBuy('pro-monthly') ? (
                <CheckoutButton
                  product="pro-monthly"
                  busyLabel={live.busy}
                  errors={errors}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container text-label-md text-on-primary shadow-md transition hover:bg-primary disabled:opacity-60"
                >
                  <Icon name="verified" size={18} /> {fmt(plans.pro.upgrade, { name: plans.pro.name })}
                </CheckoutButton>
              ) : (
                <>
                  <button
                    type="button"
                    disabled
                    className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container text-label-md text-on-primary opacity-60 shadow-md"
                  >
                    <Icon name="verified" size={18} /> {plans.pro.soon}
                  </button>
                  <p className="mt-2 text-center text-body-sm text-on-surface-variant">
                    {plans.pro.paymentsOff}
                  </p>
                </>
              )}
              {errors && canBuy('pass-7day') && (
                <div
                  id="pass"
                  className="mt-4 flex scroll-mt-24 flex-col gap-2 rounded-xl bg-primary-fixed/40 p-4"
                >
                  <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-title-sm text-on-surface">
                    {live.pass.name}
                    <span>
                      <span className="text-headline-sm font-semibold">
                        {usd(PRODUCTS['pass-7day'].amount)}
                      </span>{' '}
                      <span className="text-body-sm text-on-surface-variant">{live.pass.once}</span>
                    </span>
                  </p>
                  <p className="text-body-sm text-on-surface-variant">{live.pass.body}</p>
                  <CheckoutButton
                    product="pass-7day"
                    busyLabel={live.busy}
                    errors={errors}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container text-label-md text-on-primary transition hover:bg-primary disabled:opacity-60"
                  >
                    <Icon name="bolt" size={18} /> {live.pass.buy}
                  </CheckoutButton>
                </div>
              )}
              {errors && canBuy('pro-annual') && (
                <div className="mt-4 flex flex-col gap-2 rounded-xl bg-surface-container-low p-4">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-title-sm text-on-surface">
                    {live.annual.name}
                    <span>
                      <span className="text-headline-sm font-semibold">
                        {usd(PRODUCTS['pro-annual'].amount)}
                      </span>{' '}
                      <span className="text-body-sm text-on-surface-variant">{live.annual.per}</span>
                    </span>
                  </p>
                  <p className="text-body-sm text-on-surface-variant">
                    {fmt(live.annual.body, { perMonth: usd(Math.round(PRODUCTS['pro-annual'].amount / 12)) })}
                  </p>
                  <CheckoutButton
                    product="pro-annual"
                    busyLabel={live.busy}
                    errors={errors}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-surface-container-high text-label-md text-on-surface transition-colors hover:bg-surface-container-highest disabled:opacity-60"
                  >
                    <Icon name="verified" size={18} /> {live.annual.buy}
                  </CheckoutButton>
                </div>
              )}
              {errors && canBuy('lifetime') && (
                <div className="mt-4 flex flex-col gap-2 rounded-xl bg-surface-container-low p-4">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-title-sm text-on-surface">
                    {live.lifetime.name}
                    <span>
                      <span className="text-headline-sm font-semibold">{usd(PRODUCTS.lifetime.amount)}</span>{' '}
                      <span className="text-body-sm text-on-surface-variant">{live.lifetime.once}</span>
                    </span>
                  </p>
                  <p className="text-body-sm text-on-surface-variant">{live.lifetime.body}</p>
                  <CheckoutButton
                    product="lifetime"
                    busyLabel={live.busy}
                    errors={errors}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-surface-container-high text-label-md text-on-surface transition-colors hover:bg-surface-container-highest disabled:opacity-60"
                  >
                    <Icon name="all_inclusive" size={18} /> {live.lifetime.buy}
                  </CheckoutButton>
                </div>
              )}
            </div>
          </article>

          {/* Enterprise */}
          <article className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-sm transition hover:shadow-md">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-label-md tracking-wider text-on-surface-variant uppercase">
                  {plans.enterprise.eyebrow}
                </span>
                <span className="rounded-md bg-surface-container px-2.5 py-1 text-label-sm text-on-surface-variant">
                  {plans.enterprise.badge}
                </span>
              </div>
              <div>
                <h2 className="text-headline-md text-on-surface">{plans.enterprise.name}</h2>
                <p className="text-body-sm text-on-surface-variant">
                  {open ? live.enterpriseTagline : plans.enterprise.tagline}
                </p>
              </div>
              <Price plan={enterprise} t={p.price} />
              <ul className="flex flex-col gap-2 border-t border-surface-container pt-4">
                {plans.enterprise.highlights.map((h, i) => (
                  <li key={h} className="flex items-start gap-2 text-body-sm text-on-surface">
                    <Icon name="check_circle" size={18} className="text-primary" />
                    {i === 0 ? <strong>{fmt(plans.plus, { item: h })}</strong> : h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 pt-6">
              {errors && canBuy('enterprise-monthly') ? (
                <>
                  <CheckoutButton
                    product="enterprise-monthly"
                    busyLabel={live.busy}
                    errors={errors}
                    className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-inverse-surface text-label-md text-inverse-on-surface shadow-sm transition hover:opacity-90 disabled:opacity-60"
                  >
                    <Icon name="business_center" size={18} />{' '}
                    {fmt(plans.pro.upgrade, { name: plans.enterprise.name })}
                  </CheckoutButton>
                  {sales && (
                    <a
                      href={websiteMailto(sales, 'Enterprise enquiry')}
                      className="mt-2 block text-center text-label-md text-primary underline underline-offset-2"
                    >
                      {plans.enterprise.contactSales}
                    </a>
                  )}
                </>
              ) : sales ? (
                <a
                  href={websiteMailto(sales, 'Enterprise enquiry')}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-inverse-surface text-label-md text-inverse-on-surface shadow-sm transition hover:opacity-90"
                >
                  <Icon name="business_center" size={18} /> {plans.enterprise.contactSales}
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-inverse-surface text-label-md text-inverse-on-surface opacity-60 shadow-sm"
                >
                  <Icon name="business_center" size={18} /> {plans.enterprise.soon}
                </button>
              )}
            </div>
          </article>
        </div>

        {open && <p className="text-center text-body-sm text-on-surface-variant">{live.paymentNote}</p>}

        <ul className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 md:grid-cols-4">
          {p.highlights.map((h, i) => (
            <li
              key={h.title}
              className="flex items-center gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-container-high">
                <Icon name={HIGHLIGHT_STYLES[i].icon} size={24} className={HIGHLIGHT_STYLES[i].tone} />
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
            <span className="text-section-header tracking-widest text-primary uppercase">
              {p.matrix.eyebrow}
            </span>
            <h2 id="matrix-heading" className="text-headline-lg text-on-surface">
              {p.matrix.heading}
            </h2>
            <p className="mt-1 text-body-md text-on-surface-variant">{p.matrix.intro}</p>
          </div>
          <div className="overflow-x-auto rounded-2xl bg-surface-container-lowest shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-start">
              <thead>
                <tr className="bg-surface-container-low">
                  <th scope="col" className="px-6 py-3 text-title-sm text-on-surface">
                    {p.matrix.columns.feature}
                  </th>
                  <th scope="col" className="w-1/5 px-4 py-3 text-center text-title-sm text-on-surface">
                    {p.matrix.columns.free}
                  </th>
                  <th
                    scope="col"
                    className="w-1/5 bg-primary-fixed/50 px-4 py-3 text-center text-title-sm text-primary"
                  >
                    {p.matrix.columns.pro}
                  </th>
                  <th scope="col" className="w-1/5 px-4 py-3 text-center text-title-sm text-on-surface">
                    {p.matrix.columns.enterprise}
                  </th>
                </tr>
              </thead>
              {matrix.map((section, si) => (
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
                        <Cell
                          value={row.free}
                          included={p.matrix.included}
                          notIncluded={p.matrix.notIncluded}
                        />
                      </td>
                      <td className="px-4 py-3 text-center text-label-md">
                        <Cell
                          value={row.pro}
                          highlight
                          included={p.matrix.included}
                          notIncluded={p.matrix.notIncluded}
                        />
                      </td>
                      <td className="px-4 py-3 text-center text-label-md font-semibold">
                        <Cell
                          value={row.enterprise}
                          included={p.matrix.included}
                          notIncluded={p.matrix.notIncluded}
                        />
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
              {p.faqHeading}
            </h2>
            <p className="mt-1 text-body-md text-on-surface-variant">{p.faqIntro}</p>
          </div>
          <div className="flex w-full flex-col gap-2">
            {faqs.map((f) => (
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
            <h2 className="text-headline-md text-on-surface">{p.cta.heading}</h2>
            <p className="text-body-md text-on-surface-variant">{p.cta.body}</p>
          </div>
          <div className="z-10 flex shrink-0 items-center gap-3">
            <Link
              href="/privacy"
              className="rounded-xl bg-surface-container-lowest px-4 py-2.5 text-label-md text-on-surface shadow-sm transition-colors hover:bg-surface-bright"
            >
              {p.cta.privacy}
            </Link>
            <Link
              href="/tools"
              className="rounded-xl bg-primary-container px-4 py-2.5 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary"
            >
              {p.cta.tools}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
