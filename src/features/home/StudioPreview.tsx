import { Icon } from '@/components/icons/Icon';

/**
 * Decorative product preview from the Stitch hero ("High-Fidelity Studio
 * Mockup Window"). Rebuilt in HTML/CSS instead of shipping a screenshot, and
 * hidden from assistive technology because it is illustrative only.
 */
export function StudioPreview() {
  return (
    <div
      aria-hidden="true"
      className="relative mt-16 w-full max-w-6xl overflow-hidden rounded-2xl bg-surface-container-lowest text-left shadow-2xl select-none"
    >
      {/* Window chrome */}
      <div className="flex h-11 items-center justify-between bg-surface-container px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-3 w-3 shrink-0 rounded-full bg-error/70" />
          <span className="h-3 w-3 shrink-0 rounded-full bg-amber-400" />
          <span className="h-3 w-3 shrink-0 rounded-full bg-tertiary" />
          <span className="ml-4 flex min-w-0 items-center gap-1 text-label-sm font-medium text-on-surface-variant">
            <Icon name="description" size={16} className="text-primary" />
            <span className="truncate">Master_Agreement_Q3_Final.pdf</span>
            <span className="ml-2 hidden rounded bg-surface-container-high px-1.5 py-0.5 text-[10px] font-bold text-tertiary sm:inline">
              SAVED LOCALLY
            </span>
          </span>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <span className="text-label-sm text-on-surface-variant">Page 1 of 8</span>
          <div className="flex items-center gap-2 rounded-lg bg-surface-container-lowest px-2 py-1 text-on-surface shadow-sm">
            <Icon name="zoom_out" size={16} />
            <span className="text-label-sm">125%</span>
            <Icon name="zoom_in" size={16} />
          </div>
          <span className="flex items-center gap-1 rounded-lg bg-primary-container px-3 py-1 text-label-sm text-on-primary">
            <Icon name="download" size={14} /> Export
          </span>
        </div>
      </div>

      {/* Workspace grid */}
      <div className="grid min-h-[460px] grid-cols-12 bg-surface-container-low">
        {/* Page thumbnails */}
        <div className="hidden flex-col gap-3 overflow-hidden bg-surface-container-lowest p-3 md:col-span-2 md:flex">
          <div className="flex items-center justify-between pb-2">
            <span className="text-section-header text-on-surface-variant uppercase">Pages (8)</span>
            <Icon name="view_module" size={16} className="text-on-surface-variant" />
          </div>
          <div className="flex flex-col items-center gap-1 rounded-xl bg-primary/10 p-2">
            <div className="flex h-24 w-full flex-col justify-between rounded bg-surface-container-lowest p-2 shadow-sm">
              <div className="h-2 w-full rounded bg-surface-container-high" />
              <div className="h-2 w-3/4 rounded bg-surface-container-high" />
              <div className="h-2 w-5/6 rounded bg-surface-container-high" />
              <div className="h-2 w-1/2 rounded bg-primary/30" />
            </div>
            <span className="text-label-sm font-semibold text-primary">01</span>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-xl bg-surface p-2">
            <div className="flex h-24 w-full flex-col justify-between rounded bg-surface-container-lowest p-2 shadow-sm">
              <div className="h-2 w-full rounded bg-surface-container-high" />
              <div className="h-2 w-full rounded bg-surface-container-high" />
              <div className="h-2 w-4/5 rounded bg-surface-container-high" />
              <div className="h-2 w-2/3 rounded bg-surface-container-high" />
            </div>
            <span className="text-label-sm text-on-surface-variant">02</span>
          </div>
        </div>

        {/* Document canvas */}
        <div className="relative col-span-12 flex flex-col items-center justify-center overflow-hidden bg-surface-container-low p-6 md:col-span-7">
          <div className="absolute top-4 z-10 flex items-center gap-2 rounded-xl bg-surface-container-lowest px-3 py-1.5 shadow-md">
            <Icon name="format_bold" size={18} className="m-1 text-on-surface" />
            <Icon name="format_italic" size={18} className="m-1 text-on-surface" />
            <Icon name="ink_highlighter" size={18} className="m-1 text-on-surface" />
            <span className="h-4 w-px bg-surface-container-high" />
            <Icon name="draw" size={18} className="m-1 text-on-surface" />
            <Icon name="edit_note" size={18} className="m-1 text-on-surface" />
            <span className="rounded-full bg-tertiary-fixed px-2 py-0.5 text-[11px] font-semibold text-on-tertiary-fixed">
              Edit mode
            </span>
          </div>
          <div className="relative mt-6 w-full max-w-lg rounded-xl bg-surface-container-lowest p-8 shadow-lg">
            <div className="flex items-center justify-between pb-4">
              <div className="h-4 w-32 rounded bg-primary/20" />
              <div className="h-3 w-16 rounded bg-surface-container-high" />
            </div>
            <div className="space-y-3 pt-2">
              <div className="h-6 w-3/4 rounded bg-on-surface/80" />
              <div className="mt-2 h-3 w-full rounded bg-surface-container-high" />
              <div className="h-3 w-11/12 rounded bg-surface-container-high" />
              <div className="h-3 w-4/5 rounded bg-surface-container-high" />
            </div>
            <div className="relative mt-6 rounded-xl bg-primary-fixed/30 p-4">
              <span className="absolute -top-2 left-3 rounded bg-primary px-2 py-0.5 text-[10px] font-semibold text-on-primary uppercase">
                Text edit
              </span>
              <p className="text-body-sm font-medium text-on-surface">
                “Section 4.1: The liability limitation clause applies to all parties…”
              </p>
              <div className="mt-2 flex items-center justify-between text-xs font-semibold text-primary">
                <span>Font: Inter Bold (embedded)</span>
                <span className="text-tertiary">✓ Saved</span>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between pt-4">
              <div>
                <div className="mb-1 h-2 w-20 rounded bg-surface-container-high" />
                <div className="text-headline-sm text-primary italic">Alexandra Morgan</div>
                <span className="text-[10px] text-on-surface-variant">Signed electronically</span>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-tertiary-container/20 text-tertiary">
                <Icon name="verified" size={28} />
              </div>
            </div>
          </div>
        </div>

        {/* AI panel */}
        <div className="hidden flex-col justify-between bg-surface-container-lowest p-4 shadow-sm md:col-span-3 md:flex">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-1.5">
                <Icon name="smart_toy" size={20} className="text-primary" />
                <span className="text-title-sm text-on-surface">AI Copilot</span>
              </div>
              <span className="rounded bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-primary">
                PLANNED
              </span>
            </div>
            <div className="space-y-2 rounded-xl bg-surface-container-low p-3 text-xs">
              <div className="flex items-center gap-1 font-semibold text-on-surface">
                <Icon name="summarize" size={14} className="text-tertiary" /> Executive Summary
              </div>
              <p className="text-[12px] leading-relaxed text-on-surface-variant">
                Key risk: Section 4.1 caps indemnity liability at 30 days of fees.
              </p>
              <div className="flex items-center gap-1 pt-1 text-[11px] font-semibold text-primary">
                <Icon name="link" size={13} /> Jump to Page 1, §4.1
              </div>
            </div>
            <div className="rounded-xl bg-surface-container-high p-3 text-xs">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-medium text-on-surface">Language</span>
                <span className="font-semibold text-tertiary">English</span>
              </div>
              <p className="text-[11px] text-on-surface-variant">
                Translation is planned and requires a provider.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-surface-container-low p-2 pt-3">
            <span className="w-full text-xs text-on-surface-variant">Ask anything about this PDF…</span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary">
              <Icon name="arrow_upward" size={14} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
