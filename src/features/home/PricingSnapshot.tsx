import Link from '@/i18n/Link';
import { Geometry } from '@/components/brand/Geometry';
import { Icon } from '@/components/icons/Icon';
import { siteConfig } from '@/config/site';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { PLANS } from '@/lib/entitlements/plans';
import { isCheckoutOpen } from '@/services/billing/open';
import './pricing.css';

/**
 * Home page: the two plans side by side and the closing call to action. Each plan is a card with a header band
 * (name, price) and its list; the Pro band and the call to action use the deep-red "stage" of the catalog's
 * flagship cards. Prices come from lib/entitlements/plans, text from messages (pricing.snapshot).
 */
export async function PricingSnapshot() {
  const { m } = await getT();
  const p = m.pricing;
  const free = p.plans.free;
  const pro = p.plans.pro;
  // "Available now" text only when visitors can really buy (live Stripe keys).
  const open = isCheckoutOpen();
  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="pr">
      <div className="pr-wrap">
        <header className="pr-head">
          <h2 id="pricing-heading">{p.snapshot.heading}</h2>
          <p>{open ? p.live.snapshotIntro : p.snapshot.intro}</p>
        </header>

        <div className="pr-grid">
          <article className="pr-card">
            <div className="pr-band">
              <h3>{free.name}</h3>
              <p className="pr-price">
                <span>${PLANS.free.monthlyPrice}</span>
                <small>{p.snapshot.perMonth}</small>
              </p>
              <p className="pr-tagline">{free.tagline}</p>
            </div>
            <ul className="pr-list">
              {free.highlights.map((h) => (
                <li key={h}>
                  <span className="pr-tick">
                    <Icon name="check" size={14} />
                  </span>
                  {h}
                </li>
              ))}
              <li data-off="true">
                <span className="pr-tick">
                  <Icon name="close" size={14} />
                </span>
                {p.snapshot.noAi}
              </li>
            </ul>
            <Link href="/tools" className="pr-btn">
              {p.snapshot.useFree}
              <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
            </Link>
          </article>

          <article className="pr-card pr-card-pro">
            <div className="pr-band">
              <span className="pr-ribbon">{open ? p.live.snapshotRibbon : p.snapshot.plannedOffer}</span>
              <h3>{pro.name}</h3>
              <p className="pr-price">
                <span>${PLANS.pro.monthlyPrice}</span>
                <small>{p.snapshot.perMonth}</small>
              </p>
              <p className="pr-tagline">{open ? p.live.proTagline : pro.tagline}</p>
            </div>
            <ul className="pr-list">
              {pro.highlights.map((h, i) => (
                <li key={h}>
                  <span className="pr-tick">
                    <Icon name="check" size={14} />
                  </span>
                  {i === 0 ? <strong>{h}</strong> : h}
                </li>
              ))}
            </ul>
            <Link href="/pricing" className="pr-btn pr-btn-pro">
              {fmt(open ? p.live.snapshotCta : p.snapshot.preview, { name: pro.name })}
              <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
            </Link>
          </article>
        </div>

        <div className="pr-cta">
          <Geometry className="pr-cta-compass" />
          <div className="pr-cta-copy">
            <h2>{p.snapshot.readyHeading}</h2>
            <p>{p.snapshot.readyBody}</p>
          </div>
          <Link href="/tools" className="pr-cta-btn">
            {fmt(p.snapshot.getStarted, { name: siteConfig.name })}
            <Icon name="arrow_forward" size={18} className="rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}
