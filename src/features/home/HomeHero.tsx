import { Icon } from '@/components/icons/Icon';
import { getTool, TOOLS } from '@/features/tools/registry';
import { HeroDropzone, type HeroSuggestion } from './HeroDropzone';
import { StudioPreview } from './StudioPreview';

/** Tools offered after a file is dropped on the hero card (only working, local tools). */
const SUGGESTED = [
  'merge-pdf',
  'split-pdf',
  'compress-pdf',
  'organize-pdf',
  'pdf-to-jpg',
  'add-page-numbers',
  'watermark-pdf',
  'pdf-to-text',
  'image-to-pdf',
];

function heroSuggestions(): HeroSuggestion[] {
  return SUGGESTED.map((slug) => getTool(slug))
    .filter((t) => t !== undefined && t.status === 'live' && t.processing === 'local')
    .map((t) => ({
      slug: t!.slug,
      name: t!.name,
      icon: <Icon name={t!.icon} size={18} />,
      input: t!.slug === 'image-to-pdf' ? 'image' : 'pdf',
      multiple: Boolean(t!.multiple),
    }));
}

/** Homepage hero — Stitch "HERO SECTION". */
export function HomeHero() {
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
          <span className="text-section-header uppercase tracking-wider text-on-surface">
            All-in-one PDF workspace • Core tools run in your browser
          </span>
        </p>
        <h1 className="mb-5 max-w-4xl text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl lg:text-[54px] lg:leading-[62px]">
          Everything you need for PDFs. <br className="hidden sm:inline" />
          <span className="text-primary-container">In one place.</span>
        </h1>
        <p className="mb-10 max-w-3xl text-body-lg leading-relaxed text-on-surface-variant">
          Edit, convert, scan, sign, summarize, translate and manage documents with {TOOLS.length} tools.
          Core tools process files right on your device, so your documents stay private.
        </p>

        <HeroDropzone toolCount={TOOLS.length} suggestions={heroSuggestions()} />

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-4 text-label-md text-on-surface-variant sm:gap-8">
          <li className="flex items-center gap-2">
            <Icon name="electric_bolt" size={18} className="text-tertiary" />
            No upload for local tools
          </li>
          <li aria-hidden="true" className="hidden text-outline-variant sm:inline">
            •
          </li>
          <li className="flex items-center gap-2">
            <Icon name="security" size={18} className="text-primary" />
            No sign-up required
          </li>
          <li aria-hidden="true" className="hidden text-outline-variant sm:inline">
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
