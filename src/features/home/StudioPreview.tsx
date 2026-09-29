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
      className="bg-surface-container-lowest relative mt-16 w-full max-w-6xl overflow-hidden rounded-2xl text-left shadow-2xl select-none"
    >
      {/* Window chrome */}
      <div className="bg-surface-container flex h-11 items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="bg-error/70 h-3 w-3 shrink-0 rounded-full" />
          <span className="h-3 w-3 shrink-0 rounded-full bg-amber-400" />
          <span className="bg-tertiary h-3 w-3 shrink-0 rounded-full" />
          <span className="text-label-sm text-on-surface-variant ml-4 flex min-w-0 items-center gap-1 font-medium">
            <Icon name="description" size={16} className="text-primary" />
            <span className="truncate">Master_Agreement_Q3_Final.pdf</span>
            <span className="bg-surface-container-high text-tertiary ml-2 hidden rounded px-1.5 py-0.5 text-[10px] font-bold sm:inline">
              SAVED LOCALLY
            </span>
          </span>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <span className="text-label-sm text-on-surface-variant">Page 1 of 8</span>
          <div className="bg-surface-container-lowest text-on-surface flex items-center gap-2 rounded-lg px-2 py-1 shadow-sm">
            <Icon name="zoom_out" size={16} />
            <span className="text-label-sm">125%</span>
            <Icon name="zoom_in" size={16} />
          </div>
          <span className="bg-primary-container text-label-sm text-on-primary flex items-center gap-1 rounded-lg px-3 py-1">
            <Icon name="download" size={14} /> Export
          </span>
        </div>
      </div>

      {/* Workspace grid */}
      <div className="bg-surface-container-low grid min-h-[460px] grid-cols-12">
        {/* Page thumbnails */}
        <div className="bg-surface-container-lowest hidden flex-col gap-3 overflow-hidden p-3 md:col-span-2 md:flex">
          <div className="flex items-center justify-between pb-2">
            <span className="text-section-header text-on-surface-variant uppercase">Pages (8)</span>
            <Icon name="view_module" size={16} className="text-on-surface-variant" />
          </div>
          <div className="bg-primary/10 flex flex-col items-center gap-1 rounded-xl p-2">
            <div className="bg-surface-container-lowest flex h-24 w-full flex-col justify-between rounded p-2 shadow-sm">
              <div className="bg-surface-container-high h-2 w-full rounded" />
              <div className="bg-surface-container-high h-2 w-3/4 rounded" />
              <div className="bg-surface-container-high h-2 w-5/6 rounded" />
              <div className="bg-primary/30 h-2 w-1/2 rounded" />
            </div>
            <span className="text-label-sm text-primary font-semibold">01</span>
          </div>
          <div className="bg-surface flex flex-col items-center gap-1 rounded-xl p-2">
            <div className="bg-surface-container-lowest flex h-24 w-full flex-col justify-between rounded p-2 shadow-sm">
              <div className="bg-surface-container-high h-2 w-full rounded" />
              <div className="bg-surface-container-high h-2 w-full rounded" />
              <div className="bg-surface-container-high h-2 w-4/5 rounded" />
              <div className="bg-surface-container-high h-2 w-2/3 rounded" />
            </div>
            <span className="text-label-sm text-on-surface-variant">02</span>
          </div>
        </div>

        {/* Document canvas */}
        <div className="bg-surface-container-low relative col-span-12 flex flex-col items-center justify-center overflow-hidden p-6 md:col-span-7">
          <div className="bg-surface-container-lowest absolute top-4 z-10 flex items-center gap-2 rounded-xl px-3 py-1.5 shadow-md">
            <Icon name="format_bold" size={18} className="text-on-surface m-1" />
            <Icon name="format_italic" size={18} className="text-on-surface m-1" />
            <Icon name="ink_highlighter" size={18} className="text-on-surface m-1" />
            <span className="bg-surface-container-high h-4 w-px" />
            <Icon name="draw" size={18} className="text-on-surface m-1" />
            <Icon name="edit_note" size={18} className="text-on-surface m-1" />
            <span className="bg-tertiary-fixed text-on-tertiary-fixed rounded-full px-2 py-0.5 text-[11px] font-semibold">
              Edit mode
            </span>
          </div>
          <div className="bg-surface-container-lowest relative mt-6 w-full max-w-lg rounded-xl p-8 shadow-lg">
            <div className="flex items-center justify-between pb-4">
              <div className="bg-primary/20 h-4 w-32 rounded" />
              <div className="bg-surface-container-high h-3 w-16 rounded" />
            </div>
            <div className="space-y-3 pt-2">
              <div className="bg-on-surface/80 h-6 w-3/4 rounded" />
              <div className="bg-surface-container-high mt-2 h-3 w-full rounded" />
              <div className="bg-surface-container-high h-3 w-11/12 rounded" />
              <div className="bg-surface-container-high h-3 w-4/5 rounded" />
            </div>
            <div className="bg-primary-fixed/30 relative mt-6 rounded-xl p-4">
              <span className="bg-primary text-on-primary absolute -top-2 left-3 rounded px-2 py-0.5 text-[10px] font-semibold uppercase">
                Text edit
              </span>
              <p className="text-body-sm text-on-surface font-medium">
                “Section 4.1: The liability limitation clause applies to all parties…”
              </p>
              <div className="text-primary mt-2 flex items-center justify-between text-xs font-semibold">
                <span>Font: Inter Bold (embedded)</span>
                <span className="text-tertiary">✓ Saved</span>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between pt-4">
              <div>
                <div className="bg-surface-container-high mb-1 h-2 w-20 rounded" />
                <div className="text-headline-sm text-primary italic">Alexandra Morgan</div>
                <span className="text-on-surface-variant text-[10px]">Signed electronically</span>
              </div>
              <div className="bg-tertiary-container/20 text-tertiary flex h-12 w-12 items-center justify-center rounded-xl">
                <Icon name="verified" size={28} />
              </div>
            </div>
          </div>
        </div>

        {/* AI panel */}
        <div className="bg-surface-container-lowest hidden flex-col justify-between p-4 shadow-sm md:col-span-3 md:flex">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-1.5">
                <Icon name="smart_toy" size={20} className="text-primary" />
                <span className="text-title-sm text-on-surface">AI Copilot</span>
              </div>
              <span className="bg-surface-container-high text-label-sm text-primary rounded px-2 py-0.5 font-semibold">
                PRO
              </span>
            </div>
            <div className="bg-surface-container-low space-y-2 rounded-xl p-3 text-xs">
              <div className="text-on-surface flex items-center gap-1 font-semibold">
                <Icon name="summarize" size={14} className="text-tertiary" /> Executive Summary
              </div>
              <p className="text-on-surface-variant text-[12px] leading-relaxed">
                Key risk: Section 4.1 caps indemnity liability at 30 days of fees.
              </p>
              <div className="text-primary flex items-center gap-1 pt-1 text-[11px] font-semibold">
                <Icon name="link" size={13} /> Jump to Page 1, §4.1
              </div>
            </div>
            <div className="bg-surface-container-high rounded-xl p-3 text-xs">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-on-surface font-medium">Language</span>
                <span className="text-tertiary font-semibold">English</span>
              </div>
              <p className="text-on-surface-variant text-[11px]">Translate to German, Spanish or Japanese.</p>
            </div>
          </div>
          <div className="bg-surface-container-low mt-4 flex items-center gap-2 rounded-xl p-2 pt-3">
            <span className="text-on-surface-variant w-full text-xs">Ask anything about this PDF…</span>
            <span className="bg-primary-container text-on-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-lg">
              <Icon name="arrow_upward" size={14} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
