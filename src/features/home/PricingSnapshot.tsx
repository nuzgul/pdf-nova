import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { buttonClasses } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { PLANS } from '@/lib/entitlements/plans';
import { isCheckoutOpen } from '@/services/billing/open';

/** Stitch "PRICING CALLOUT BANNER & QUICK COMPARISON". Prices come from lib/entitlements/plans, text from messages. */
export async function PricingSnapshot() {
  const { m } = await getT();
  const p = m.pricing;
  const free = p.plans.free;
  const pro = p.plans.pro;
  // "Available now" text only when visitors can really buy (live Stripe keys).
  const open = isCheckoutOpen();
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="w-full bg-surface px-4 py-20 sm:px-6 lg:px-12"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-12">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="pricing-heading" className="text-headline-lg text-on-surface">
            {p.snapshot.heading}
          </h2>
          <p className="mt-2 text-body-md text-on-surface-variant">
            {open ? p.live.snapshotIntro : p.snapshot.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-8 shadow-sm">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-headline-sm text-on-surface">{free.name}</h3>
                <span className="rounded-full bg-surface-container-high px-3 py-1 text-label-sm font-semibold text-on-surface">
                  {p.snapshot.freePrice}
                </span>
              </div>
              <p className="mb-6 text-body-md text-on-surface-variant">{free.tagline}</p>
              <ul className="space-y-3 text-body-sm text-on-surface">
                {free.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2">
                    <Icon name="check" size={18} className="text-tertiary" />
                    {h}
                  </li>
                ))}
                <li className="flex items-center gap-2 text-on-surface-variant">
                  <Icon name="close" size={18} className="text-outline-variant" />
                  {p.snapshot.noAi}
                </li>
              </ul>
            </div>
            <div className="pt-8">
              <Link
                href="/tools"
                className={buttonClasses({ variant: 'neutral', block: true, className: 'py-3' })}
              >
                {p.snapshot.useFree}
              </Link>
            </div>
          </article>

          <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-surface-container-lowest to-surface-container-low p-8 shadow-xl">
            <div className="absolute end-0 top-0 rounded-es-xl bg-primary px-4 py-1 text-label-sm font-bold tracking-wider text-on-primary uppercase shadow-sm">
              {open ? p.live.snapshotRibbon : p.snapshot.plannedOffer}
            </div>
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-headline-sm text-primary">{pro.name}</h3>
                <p className="text-end">
                  <span className="text-headline-sm font-bold text-on-surface">
                    ${PLANS.pro.monthlyPrice}
                  </span>
                  <span className="text-label-sm text-on-surface-variant"> {p.snapshot.perMonth}</span>
                </p>
              </div>
              <p className="mb-6 text-body-md text-on-surface-variant">
                {open ? p.live.proTagline : pro.tagline}
              </p>
              <ul className="space-y-3 text-body-sm text-on-surface">
                {pro.highlights.map((h, i) => (
                  <li key={h} className="flex items-center gap-2">
                    <Icon name="check" size={18} className="text-tertiary" />
                    {i === 0 ? <strong>{h}</strong> : h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-8">
              <Link href="/pricing" className={buttonClasses({ block: true, className: 'py-3.5' })}>
                {fmt(open ? p.live.snapshotCta : p.snapshot.preview, { name: pro.name })}
              </Link>
            </div>
          </article>
        </div>

        <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-2xl bg-primary-container p-8 text-on-primary shadow-xl sm:p-12 md:flex-row">
          <div className="z-10 space-y-2 text-center md:text-start">
            <h2 className="text-headline-lg font-semibold text-on-primary">{p.snapshot.readyHeading}</h2>
            <p className="max-w-xl text-body-md text-on-primary-container">{p.snapshot.readyBody}</p>
          </div>
          <Link
            href="/tools"
            className={buttonClasses({ variant: 'inverse', className: 'z-10 px-8 py-3.5' })}
          >
            {fmt(p.snapshot.getStarted, { name: siteConfig.name })}
          </Link>
        </div>
      </div>
    </section>
  );
}
