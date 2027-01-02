'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  ic_close,
  ic_expand_more,
  ic_fullscreen,
  ic_fullscreen_exit,
  ic_help,
  ic_keyboard_arrow_left,
  ic_keyboard_arrow_right,
  ic_lock,
  ic_photo_library,
  ic_picture_as_pdf,
  ic_redo,
  ic_undo,
  ic_view_sidebar,
  ic_warning,
  ic_zoom_in,
  ic_zoom_out,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useToolIdentity } from '@/features/workspace/tool-identity';
import type { WorkFile } from '@/features/workspace/useWorkFiles';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { withDocumentGuard } from '@/lib/files/document-session';
import { formatBytes } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { MAX_ZOOM, MIN_ZOOM } from './useWorkspaceLayout';

/** The editor's one-row document bar, and the popovers of its two bars. */

const ICON_BUTTON =
  'shrink-0 rounded-lg p-1.5 hover:bg-surface-container-high disabled:opacity-40 aria-pressed:bg-primary-fixed aria-pressed:text-primary max-md:pointer-coarse:p-2 md:pointer-coarse:p-2.5';
export const MENU_ITEM =
  'rounded-lg px-3 py-1.5 text-start text-label-md hover:bg-surface-container-high disabled:opacity-40';

function IconButton({
  label,
  title = label,
  icon,
  className,
  ...props
}: {
  label: string;
  title?: string;
  icon: string;
  className?: string;
  onClick: () => void;
  disabled?: boolean;
  'aria-pressed'?: boolean;
}) {
  return (
    <button type="button" aria-label={label} title={title} className={cn(ICON_BUTTON, className)} {...props}>
      <SvgIcon d={icon} size={18} />
    </button>
  );
}

const Divider = () => (
  <span className="h-5 w-px shrink-0 bg-surface-container-high max-md:hidden" aria-hidden="true" />
);

/**
 * A button with a panel below it: Escape and a press outside close it. A press on a `data-close` element in the
 * panel, or a form sent in it, closes it too; focus goes back to the button.
 */
export function Popover({
  label,
  trigger,
  triggerClass,
  children,
}: {
  label: string;
  trigger: ReactNode;
  triggerClass?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [open]);
  const onKeyDown = (e: KeyboardEvent) => {
    if (!open || e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };
  return (
    <div
      ref={root}
      data-popover
      className="relative shrink-0"
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label}
        title={label}
        className={triggerClass ?? ICON_BUTTON}
        onClick={() => setOpen((v) => !v)}
      >
        {trigger}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label={label}
          onClick={(e) => {
            if ((e.target as Element).closest('[data-close]')) close();
          }}
          onSubmit={close}
          // Below lg the trigger can sit anywhere in a wrapped bar: the panel goes to the middle of the window.
          className="absolute end-0 top-full z-30 mt-1 flex max-h-[70dvh] w-60 flex-col gap-0.5 overflow-y-auto rounded-xl border border-hairline bg-surface-container-lowest p-2 text-on-surface shadow-xl max-lg:fixed max-lg:inset-x-4 max-lg:top-1/4 max-lg:mx-auto max-lg:w-auto max-lg:max-w-xs"
        >
          {children}
        </div>
      )}
    </div>
  );
}

function PageStepper({ page, count, onPage }: { page: number; count: number; onPage: (p: number) => void }) {
  const t = useWorkspaceMessages('editor', en).bar;
  // What is being typed; the page is taken on Enter or on leaving the field.
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const n = Math.round(Number(draft));
    setDraft(null);
    if (draft && n >= 1) {
      const next = Math.min(count, n) - 1;
      if (next !== page) onPage(next);
    }
  };
  return (
    // The arrows go under 376 px and, under 768 px, in focus mode (the panels' buttons take their place): the pages
    // scroll, and the number can be typed.
    <div className="flex shrink-0 items-center" data-page-stepper>
      <IconButton
        label={t.prevPage}
        icon={ic_keyboard_arrow_left}
        className="in-data-focus:max-md:hidden max-[23.5rem]:hidden rtl:-scale-x-100"
        disabled={page === 0}
        onClick={() => onPage(page - 1)}
      />
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={count || 1}
        aria-label={t.pageNumber}
        title={t.pageNumber}
        value={draft ?? page + 1}
        onChange={(e) => setDraft(e.currentTarget.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
        }}
        className="h-7 w-11 [appearance:textfield] rounded border border-outline-variant bg-transparent text-center text-label-md tabular-nums [&::-webkit-inner-spin-button]:appearance-none"
      />
      {/* Under 376 px and, under 768 px, in focus mode the count gives its place (the panels' buttons are there). */}
      <span className="ms-1 text-label-md whitespace-nowrap text-on-surface-variant tabular-nums in-data-focus:max-md:hidden max-[23.5rem]:hidden">
        / {count}
      </span>
      <IconButton
        label={t.nextPage}
        icon={ic_keyboard_arrow_right}
        className="in-data-focus:max-md:hidden max-[23.5rem]:hidden rtl:-scale-x-100"
        disabled={page >= count - 1}
        onClick={() => onPage(page + 1)}
      />
    </div>
  );
}

export interface ZoomControls {
  zoom: number;
  presets: number[];
  set: (z: number) => void;
  step: (direction: 1 | -1) => void;
  fit: (mode: 'page' | 'width' | 'initial') => void;
}

function ZoomGroup({ zoom }: { zoom: ZoomControls }) {
  const t = useWorkspaceMessages('editor', en);
  const percent = Math.round(zoom.zoom * 100);
  const value = fmt(t.toolbar.zoomValue, { value: percent });
  const [custom, setCustom] = useState('');
  return (
    <div className="flex shrink-0 items-center">
      <IconButton label={t.toolbar.zoomOut} icon={ic_zoom_out} onClick={() => zoom.step(-1)} />
      <Popover
        label={`${t.bar.zoomMenu} (${value})`}
        triggerClass="flex h-7 min-w-16 max-md:min-w-12 items-center justify-center gap-0.5 rounded-lg px-1 text-label-md tabular-nums hover:bg-surface-container-high"
        trigger={
          <>
            <span data-zoom-value aria-live="polite">
              {value}
            </span>
            <SvgIcon d={ic_expand_more} size={16} className="max-md:hidden" />
          </>
        }
      >
        <button type="button" className={MENU_ITEM} data-close onClick={() => zoom.fit('page')}>
          {t.bar.fitPage}
        </button>
        <button type="button" className={MENU_ITEM} data-close onClick={() => zoom.fit('width')}>
          {t.toolbar.fitWidth}
        </button>
        <button type="button" className={MENU_ITEM} data-close onClick={() => zoom.set(1)}>
          {t.bar.actualSize}
        </button>
        <div className="grid grid-cols-3 gap-0.5 border-y border-hairline py-1">
          {zoom.presets.map((z) => (
            <button
              key={z}
              type="button"
              aria-pressed={Math.abs(z - zoom.zoom) < 0.005}
              className="rounded-lg py-1.5 text-label-md tabular-nums hover:bg-surface-container-high aria-pressed:bg-primary-fixed aria-pressed:text-primary"
              data-close
              onClick={() => zoom.set(z)}
            >
              {fmt(t.toolbar.zoomValue, { value: z * 100 })}
            </button>
          ))}
        </div>
        <form
          className="flex items-center justify-between gap-2 px-3 py-1"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(custom);
            if (!n) return;
            zoom.set(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, n / 100)));
            setCustom('');
          }}
        >
          <label className="flex flex-1 items-center justify-between gap-2 text-label-md">
            {t.bar.customZoom}
            <input
              type="number"
              min={MIN_ZOOM * 100}
              max={MAX_ZOOM * 100}
              placeholder={String(percent)}
              value={custom}
              onChange={(e) => setCustom(e.currentTarget.value)}
              className="w-20 rounded border border-outline-variant bg-transparent px-1.5 py-1 text-end tabular-nums"
            />
          </label>
        </form>
        <button type="button" className={MENU_ITEM} data-close onClick={() => zoom.fit('initial')}>
          {t.bar.resetZoom}
        </button>
      </Popover>
      <IconButton label={t.toolbar.zoomIn} icon={ic_zoom_in} onClick={() => zoom.step(1)} />
    </div>
  );
}

export function HelpButton({ hint }: { hint?: string }) {
  const t = useWorkspaceMessages('editor', en).bar;
  return (
    <Popover label={t.help} trigger={<SvgIcon d={ic_help} size={18} />}>
      <HelpText hint={hint} />
    </Popover>
  );
}

export function HelpText({ hint }: { hint?: string }) {
  const t = useWorkspaceMessages('editor', en).bar;
  return (
    <div className="flex flex-col gap-2 p-1 text-body-sm">
      {hint && <p>{hint}</p>}
      <p className="text-on-surface-variant">{t.selectionTips}</p>
      <p className="text-on-surface-variant">{t.shortcutTips}</p>
    </div>
  );
}

interface Layout {
  pages: boolean;
  pinned: boolean;
  focus: boolean;
  togglePages: () => void;
  toggleInspector: () => void;
  toggleFocus: () => void;
}

/** The page, the zoom, the panels and focus mode: in the document bar, or with the tools where the bar is short. */
export function ViewControls({
  page,
  pageCount,
  onPage,
  zoom,
  layout,
}: {
  page: number;
  pageCount: number;
  onPage: (page: number) => void;
  zoom: ZoomControls;
  layout: Layout;
}) {
  const t = useWorkspaceMessages('editor', en);
  // In focus mode there are panels on every screen size; else only from lg up.
  const panelButton = layout.focus ? '' : 'max-lg:hidden';
  return (
    <>
      <PageStepper page={page} count={pageCount} onPage={onPage} />
      <Divider />
      <ZoomGroup zoom={zoom} />
      <div className="flex shrink-0 items-center gap-0.5">
        <IconButton
          label={t.bar.pagesPanel}
          icon={ic_photo_library}
          className={panelButton}
          aria-pressed={layout.pages}
          onClick={layout.togglePages}
        />
        <IconButton
          label={t.bar.inspectorPanel}
          icon={ic_view_sidebar}
          // The icon's panel is on the right; mirrored where the Inspector is on the left.
          className={cn('rtl:-scale-x-100', panelButton)}
          aria-pressed={layout.pinned}
          onClick={layout.toggleInspector}
        />
        {layout.focus ? (
          <button
            type="button"
            onClick={layout.toggleFocus}
            title={t.bar.focusTitle}
            className="flex shrink-0 items-center gap-1 rounded-lg bg-primary-fixed px-2 py-1.5 text-label-md whitespace-nowrap text-primary"
          >
            <SvgIcon d={ic_fullscreen_exit} size={18} />
            <span className="max-lg:sr-only">{t.bar.exitFocus}</span>
          </button>
        ) : (
          <IconButton
            label={t.bar.focus}
            title={t.bar.focusTitle}
            icon={ic_fullscreen}
            aria-pressed={false}
            onClick={layout.toggleFocus}
          />
        )}
      </div>
    </>
  );
}

export function EditorBar({
  file,
  onClose,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  view,
  actions,
}: {
  file: WorkFile;
  onClose: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  /** ViewControls; nothing where the bar is short (a phone, a tablet): they are with the tools there. */
  view: ReactNode;
  /** Save status, Save, Download and the free-limit note, at the end side. */
  actions: ReactNode;
}) {
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('editor', en);
  const identity = useToolIdentity();
  const source = m.workspace.sourceFile;
  const broken = file.status === 'encrypted' || file.status === 'invalid';
  return (
    <div
      data-editor-bar
      className="relative flex min-h-10 shrink-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-surface-container-lowest px-2 py-0.5 shadow-sm max-sm:gap-x-0.5"
    >
      {identity && (
        // globals.css hides the page's own header while this is here; shown where the row has room for it.
        <div
          data-tool-identity
          className="hidden shrink-0 items-center gap-2 whitespace-nowrap min-[90rem]:flex"
        >
          {identity}
          <Divider />
        </div>
      )}
      <div className="flex min-w-36 flex-1 basis-36 items-center gap-2 max-sm:min-w-24 max-sm:basis-24">
        <SvgIcon
          d={broken ? (file.status === 'encrypted' ? ic_lock : ic_warning) : ic_picture_as_pdf}
          size={20}
          className={broken ? 'shrink-0 text-amber-700' : 'shrink-0 text-primary'}
        />
        <span
          className="min-w-0 truncate text-title-sm"
          title={`${file.file.name} · ${formatBytes(file.file.size, locale)}`}
        >
          {file.file.name}
        </span>
        {file.pageCount !== undefined && (
          <span className="shrink-0 rounded bg-primary-fixed px-2 py-0.5 text-label-sm font-medium whitespace-nowrap text-on-primary-fixed max-xl:hidden">
            {plural(locale, source.pages, file.pageCount)}
          </span>
        )}
        <button
          type="button"
          aria-label={fmt(source.closeLabel, { name: file.file.name })}
          title={source.close}
          onClick={() => withDocumentGuard(onClose, true)}
          className="close-document ms-auto max-[120rem]:px-1.5"
        >
          <SvgIcon d={ic_close} size={16} />
          <span className="sr-only min-[120rem]:not-sr-only">{source.close}</span>
        </button>
      </div>
      <div className="flex shrink-0 items-center">
        <IconButton
          label={t.toolbar.undo}
          title={t.toolbar.undoTitle}
          icon={ic_undo}
          disabled={!canUndo}
          onClick={onUndo}
        />
        <IconButton
          label={t.toolbar.redo}
          title={t.toolbar.redoTitle}
          icon={ic_redo}
          disabled={!canRedo}
          onClick={onRedo}
        />
      </div>
      {view && <Divider />}
      {view}
      {/* On a phone the free-limit note has a line of its own (max-sm:basis-full on it). */}
      <div className="ms-auto flex flex-wrap items-center justify-end gap-2 max-sm:contents">{actions}</div>
    </div>
  );
}
