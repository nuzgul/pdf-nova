import { Icon } from '@/components/icons/Icon';
import { ICON_PATHS } from '@/components/icons/icon-map';
import { siteConfig } from '@/config/site';
import { TOOLS } from '@/features/tools/registry';
import { QuickStartDropzone } from '@/features/tools/components/QuickStartDropzone';
import { quickStartSuggestions } from '@/features/tools/quick-start';
import { fmt } from '@/i18n/format';
import { getHomeT, getLocalizedTools } from '@/i18n/server';
import { PromoVideo } from './PromoVideo';
import { ToolMarquee } from './ToolMarquee';

/** Homepage hero — Stitch "HERO SECTION". */
export async function HomeHero() {
  const { locale, m } = await getHomeT();
  const h = m.home.hero;
  const tools = await getLocalizedTools(locale);
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-surface via-surface-container-low to-surface px-4 pt-12 pb-24 sm:px-6 lg:px-12">
      {/* Ambient luminous micro-accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-1/2 -z-10 h-[340px] w-[720px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-10 -z-10 h-[420px] w-[420px] rounded-full bg-tertiary-fixed/15 blur-3xl"
      />
      <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
        <p className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1 shadow-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-tertiary" aria-hidden="true" />
          <span className="text-section-header tracking-wider text-on-surface uppercase">{h.eyebrow}</span>
        </p>
        <h1 className="mb-5 max-w-4xl text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl lg:text-[54px] lg:leading-[62px]">
          {/* Brand in the H1 so "PDF NOVA" searches match the homepage's main heading. */}
          <span className="mb-3 block text-title-sm tracking-[0.2em] text-primary uppercase">
            {siteConfig.name}
          </span>
          {h.titleLine1} <br className="hidden sm:inline" />
          <span className="text-primary-container">{h.titleLine2}</span>
        </h1>
        <p className="mb-10 max-w-3xl text-body-lg leading-relaxed text-on-surface-variant">{h.intro}</p>

        <QuickStartDropzone
          toolCount={TOOLS.length}
          suggestions={quickStartSuggestions(tools)}
          animatedExplore
        />
        <ToolMarquee
          tools={tools.list.map((t): [string, string, string] => [t.slug, t.name, ICON_PATHS[t.icon]])}
          label={fmt(m.home.marquee, { count: tools.list.length })}
        />

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-4 text-label-md text-on-surface-variant sm:gap-8">
          <li className="flex items-center gap-2">
            <Icon name="electric_bolt" size={18} className="text-tertiary" />
            {h.noUpload}
          </li>
          <li aria-hidden="true" className="hidden text-outline-variant sm:inline">
            •
          </li>
          <li className="flex items-center gap-2">
            <Icon name="security" size={18} className="text-primary" />
            {h.noSignUp}
          </li>
          <li aria-hidden="true" className="hidden text-outline-variant sm:inline">
            •
          </li>
          <li className="flex items-center gap-2">
            <Icon name="task_alt" size={18} className="text-secondary" />
            {h.noWatermarks}
          </li>
        </ul>

        <PromoVideo locale={locale} label={h.previewNote} />
        <p className="nh-promo-note text-body-sm text-on-surface-variant">{h.previewNote}</p>
      </div>
    </section>
  );
}
