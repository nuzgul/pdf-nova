'use client';

import { withDocumentGuard } from '@/lib/files/document-session';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ic_search } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useDialogHistory } from '@/hooks/useDialogHistory';
import { useI18n, useLocalePath } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { loadToolIndex as loadIndex, type ToolIndexEntry } from '@/features/tools/tool-index-client';
import { cn } from '@/lib/utils/cn';

function score(entry: ToolIndexEntry, q: string): number {
  const name = entry.name.toLowerCase();
  if (name.startsWith(q)) return 3;
  if (name.includes(q)) return 2;
  if (entry.terms.includes(q)) return 1;
  return 0;
}

/**
 * Stitch top-bar search ("Search documents, OCR text, or commands… ⌘K"),
 * implemented as a keyboard-accessible tool finder (⌘K / Ctrl+K; no visible shortcut badge).
 */
export function ToolFinder({
  placeholder = 'Search tools…',
  compact = false,
}: {
  placeholder?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const { locale, m } = useI18n();
  const t = m.ui.finder;
  const localePath = useLocalePath();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<ToolIndexEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [active, setActive] = useState(0);
  // Back closes the finder (useDialogHistory); Esc and focus return stay native.
  const { open: openDialog, closeForNavigation } = useDialogHistory(dialogRef);

  const open = useCallback(() => {
    openDialog();
    setActive(0);
    loadIndex(locale)
      .then(setEntries)
      .catch(() => setError(true));
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [locale, openDialog]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const results = useMemo(() => {
    if (!entries) return [];
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 8);
    return entries
      .map((e) => ({ e, s: score(e, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8)
      .map((x) => x.e);
  }, [entries, query]);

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
        type="button"
        onClick={open}
        aria-keyshortcuts="Control+K Meta+K"
        className={cn(
          'relative flex h-11 items-center rounded-xl border border-outline bg-surface-container-lowest text-start text-body-sm text-on-surface-variant transition-colors hover:bg-surface-container-low',
          compact ? 'w-11 shrink-0' : 'w-full ps-10 pe-3',
        )}
      >
        <SvgIcon d={ic_search} size={18} className="absolute start-3 top-1/2 -translate-y-1/2" />
        <span className={compact ? 'sr-only' : 'truncate'}>{placeholder}</span>
      </button>
      <dialog
        ref={dialogRef}
        aria-label={t.dialogLabel}
        className="mx-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] max-w-none rounded-2xl bg-surface-container-lowest p-0 text-on-surface shadow-2xl backdrop:bg-on-surface/30 open:animate-fade-in"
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
        <ul
          id={listId}
          role="listbox"
          aria-label={t.resultsLabel}
          className="max-h-[50vh] overflow-y-auto p-2"
        >
          {error && <li className="p-4 text-body-md text-error">{t.loadFailed}</li>}
          {!error && entries === null && (
            <li className="p-4 text-body-md text-on-surface-variant">{t.loading}</li>
          )}
          {entries !== null && results.length === 0 && (
            <li className="p-4 text-body-md text-on-surface-variant">{fmt(t.noMatch, { query })}</li>
          )}
          {results.map((r, i) => (
            <li
              key={r.slug}
              id={`${listId}-${r.slug}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r.slug)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5',
                i === active ? 'bg-surface-container-high' : 'hover:bg-surface-container-low',
              )}
            >
              <span className="min-w-0">
                <span className="block text-title-sm text-on-surface">{r.name}</span>
                <span className="block truncate text-body-sm text-on-surface-variant">{r.summary}</span>
              </span>
              <span className="shrink-0 text-label-sm text-on-surface-variant">{r.category}</span>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
