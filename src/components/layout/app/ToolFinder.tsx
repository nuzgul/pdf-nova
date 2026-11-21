'use client';

import { withDocumentGuard } from '@/lib/files/document-session';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ic_search } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useDialogHistory } from '@/hooks/useDialogHistory';
import { useI18n, useLocalePath } from '@/i18n/client';
import { cn } from '@/lib/utils/cn';
import { FinderStatus, ToolOption, findTools, useToolIndex } from './tool-finder-shared';

/**
 * Stitch top-bar search ("Search documents, OCR text, or commands… ⌘K"),
 * implemented as a keyboard-accessible tool finder (⌘K / Ctrl+K; no visible shortcut badge).
 * `compact` is the round search button of the site header on small screens; wider screens show the inline
 * ToolSearchField there, with the same index, ranking and result rows (tool-finder-shared).
 */
export function ToolFinder({
  placeholder = 'Search tools…',
  compact = false,
  className,
}: {
  placeholder?: string;
  compact?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const { locale, m } = useI18n();
  const t = m.ui.finder;
  const localePath = useLocalePath();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const { entries, error, load } = useToolIndex(locale);
  // Back closes the finder (useDialogHistory); Esc and focus return stay native.
  const { open: openDialog, closeForNavigation } = useDialogHistory(dialogRef);

  const open = useCallback(() => {
    openDialog();
    setActive(0);
    load();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [load, openDialog]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // Only the search control that is on screen answers the shortcut (the header has two, one per width).
      if (buttonRef.current?.getClientRects().length === 0) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const results = useMemo(() => findTools(entries, query, 8), [entries, query]);

  function go(slug: string) {
    // The finder's history entry is replaced by the tool page, so Back returns to the page before.
    const replace = closeForNavigation();
    setQuery('');
    withDocumentGuard(() =>
      replace ? router.replace(localePath(`/${slug}`)) : router.push(localePath(`/${slug}`)),
    );
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={open}
        aria-keyshortcuts="Control+K Meta+K"
        className={cn(
          'relative flex items-center text-on-surface-variant transition-colors',
          compact
            ? 'h-10 w-10 shrink-0 justify-center rounded-full hover:bg-surface-container-high hover:text-on-surface pointer-coarse:h-11 pointer-coarse:w-11'
            : 'h-11 w-full rounded-xl border border-outline bg-surface-container-lowest ps-10 pe-3 text-start text-body-sm hover:bg-surface-container-low',
          className,
        )}
      >
        <SvgIcon
          d={ic_search}
          size={compact ? 20 : 18}
          className={compact ? undefined : 'absolute start-3 top-1/2 -translate-y-1/2'}
        />
        <span className={compact ? 'sr-only' : 'truncate'}>{compact ? t.searchLabel : placeholder}</span>
      </button>
      <dialog
        ref={dialogRef}
        aria-label={t.dialogLabel}
        className="mx-auto mt-[max(1rem,10vh)] w-[min(36rem,calc(100vw-2rem))] max-w-none rounded-2xl bg-surface-container-lowest p-0 text-on-surface shadow-2xl backdrop:bg-on-surface/30 open:animate-fade-in"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="relative border-b border-surface-container-high">
          <SvgIcon
            d={ic_search}
            size={20}
            className="absolute start-4 top-1/2 -translate-y-1/2 text-on-surface-variant"
          />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${results[active].slug}` : undefined}
            aria-label={t.searchLabel}
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                // Search inputs otherwise consume Escape to clear their native value first.
                e.preventDefault();
                dialogRef.current?.close();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, results.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter' && results[active]) {
                e.preventDefault();
                go(results[active].slug);
              }
            }}
            className="h-14 w-full bg-transparent ps-12 pe-4 text-body-lg outline-none placeholder:text-on-surface-variant"
          />
        </div>
        <div className="p-2">
          <FinderStatus entries={entries} error={error} results={results} query={query} />
          <ul
            id={listId}
            role="listbox"
            aria-label={t.resultsLabel}
            className="max-h-[50vh] overflow-y-auto overscroll-contain"
          >
            {results.map((r, i) => (
              <ToolOption
                key={r.slug}
                id={`${listId}-${r.slug}`}
                entry={r}
                query={query}
                active={i === active}
                onActive={() => setActive(i)}
                onPick={() => go(r.slug)}
              />
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
