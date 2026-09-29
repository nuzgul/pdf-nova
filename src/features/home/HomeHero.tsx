import { Icon } from '@/components/icons/Icon';
import { TOOLS } from '@/features/tools/registry';
import { QuickStartDropzone } from '@/features/tools/components/QuickStartDropzone';
import { quickStartSuggestions } from '@/features/tools/quick-start';
import { StudioPreview } from './StudioPreview';

/** Homepage hero — Stitch "HERO SECTION". */
export function HomeHero() {
  return (
    <section className="from-surface via-surface-container-low to-surface relative w-full overflow-hidden bg-gradient-to-b px-4 pt-12 pb-24 sm:px-6 lg:px-12">
      {/* Ambient luminous micro-accents */}
      <div
        aria-hidden="true"
        className="bg-primary/5 pointer-events-none absolute top-12 left-1/2 -z-10 h-[340px] w-[720px] -translate-x-1/2 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="bg-tertiary-fixed/15 pointer-events-none absolute -top-24 right-10 -z-10 h-[420px] w-[420px] rounded-full blur-3xl"
      />
      <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
        <p className="bg-surface-container-high mb-6 inline-flex items-center gap-1.5 rounded-full px-3 py-1 shadow-sm">
          <span className="bg-tertiary h-2 w-2 animate-pulse rounded-full" aria-hidden="true" />
          <span className="text-section-header text-on-surface tracking-wider uppercase">
            All-in-one PDF workspace • Core tools run in your browser
          </span>
        </p>
        <h1 className="text-headline-xl-mobile text-on-surface sm:text-headline-xl mb-5 max-w-4xl tracking-tight lg:text-[54px] lg:leading-[62px]">
          Everything you need for PDFs. <br className="hidden sm:inline" />
          <span className="text-primary-container">In one place.</span>
        </h1>
        <p className="text-body-lg text-on-surface-variant mb-10 max-w-3xl leading-relaxed">
          Edit, convert, scan, sign, summarize, translate and manage documents with {TOOLS.length} tools. Core
          tools process files right on your device, so your documents stay private.
        </p>

        <QuickStartDropzone toolCount={TOOLS.length} suggestions={quickStartSuggestions()} />

        <ul className="text-label-md text-on-surface-variant mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-8">
          <li className="flex items-center gap-2">
            <Icon name="electric_bolt" size={18} className="text-tertiary" />
            No upload for local tools
          </li>
          <li aria-hidden="true" className="text-outline-variant hidden sm:inline">
            •
          </li>
          <li className="flex items-center gap-2">
            <Icon name="security" size={18} className="text-primary" />
            No sign-up required
          </li>
          <li aria-hidden="true" className="text-outline-variant hidden sm:inline">
            •
          </li>
          <li className="flex items-center gap-2">
            <Icon name="task_alt" size={18} className="text-secondary" />
            No watermarks
          </li>
        </ul>

        <StudioPreview />
      </div>
    </section>
  );
}
