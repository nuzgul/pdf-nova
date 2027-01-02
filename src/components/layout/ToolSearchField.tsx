'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ic_arrow_forward, ic_close, ic_manage_search } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { setDirectoryQuery } from '@/features/tools/directory-query';
import { useI18n, useLocalePath } from '@/i18n/client';
import { splitLocale } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import Link from '@/i18n/Link';
import { withDocumentGuard } from '@/lib/files/document-session';
import { cn } from '@/lib/utils/cn';
import { FinderStatus, ToolOption, findTools, useToolIndex } from './app/tool-finder-shared';

/** True while the visitor is typing somewhere: "/" must then stay a plain character. */
function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
}

const kbd =
  'inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-hairline bg-surface-container-low px-1 font-mono text-[0.6875rem] leading-none text-on-surface-variant';

/**
 * Search field of the site header: type a tool name (any of the six languages, accents optional, synonyms
 * included) and pick a result from the list under the field. "/" or Ctrl/⌘+K puts the cursor in it.
 * Small screens show the tool finder dialog instead (ToolFinder), which shares the index and the ranking.
 *
 * On the tools directory (/tools) the field is the page's one search bar: what is typed filters the cards
 * of the directory (directory-query) and no list opens under the field.
 */
export function ToolSearchField({
  className,
  toolCount,
}: {
  className?: string;
  /** Workspace top bar: shows the directory's placeholder ("Search 49 tools, e.g. …"). */
  toolCount?: number;
}) {
  const router = useRouter();
  const { locale, m } = useI18n();
  const t = m.ui.finder;
  const onDirectory = splitLocale(usePathname()).path === '/tools';
  const localePath = useLocalePath();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const { entries, error, load } = useToolIndex(locale);
  const results = useMemo(() => findTools(entries, query), [entries, query]);
  const typed = query.trim() !== '';

  const show = useCallback(() => {
    setOpen(!onDirectory);
    load();
  }, [load, onDirectory]);

  // The directory filters with the typed text while it is on screen, and is left unfiltered after it.
  useEffect(() => {
    if (!onDirectory) return;
    setDirectoryQuery(query);
    return () => setDirectoryQuery('');
  }, [onDirectory, query]);

  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      const input = inputRef.current;
      // Hidden on small screens, where the dialog owns the shortcut.
      if (!input || input.getClientRects().length === 0) return;
      const commandK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      const slash = e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(e.target);
      if (!commandK && !slash) return;
      e.preventDefault();
      input.focus();
      input.select();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  function go(slug: string) {
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    withDocumentGuard(() => router.push(localePath(`/${slug}`)));
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      // First Escape closes the list, the next one empties the field.
      e.preventDefault();
      if (open) setOpen(false);
      else if (query) setQuery('');
      else e.currentTarget.blur();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return show();
      const last = results.length - 1;
      setActive((i) => (e.key === 'ArrowDown' ? (i >= last ? 0 : i + 1) : i <= 0 ? last : i - 1));
    } else if (e.key === 'Enter' && open && results[active]) {
      e.preventDefault();
      go(results[active].slug);
    }
  }

  return (
    <div
      ref={rootRef}
      className={cn('tool-search', className)}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      {/* A label: a click anywhere on the field puts the cursor in it. */}
      <label className="tool-search-field group/field">
        <SvgIcon
          d={ic_manage_search}
          size={20}
          className="text-on-surface-variant transition-colors duration-150 group-focus-within/field:text-primary"
        />
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          enterKeyHint="go"
          role="combobox"
          aria-expanded={open && !onDirectory}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `${listId}-${results[active].slug}` : undefined}
          aria-label={t.searchLabel}
          aria-keyshortcuts="/ Control+K Meta+K"
          placeholder={
            toolCount ? fmt(m.ui.directory.searchPlaceholder, { count: toolCount }) : t.fieldPlaceholder
          }
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            show();
          }}
          onFocus={show}
          onClick={show}
          onKeyDown={onKeyDown}
        />
        {typed ? (
          <button
            type="button"
            aria-label={t.clear}
            onClick={() => {
              setQuery('');
              setActive(0);
              inputRef.current?.focus();
            }}
            className="-me-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-highest hover:text-on-surface"
          >
            <SvgIcon d={ic_close} size={15} />
          </button>
        ) : (
          <kbd aria-hidden="true" className={cn(kbd, 'shrink-0 group-focus-within/field:hidden')}>
            /
          </kbd>
        )}
      </label>

      {/* Always rendered: it grows in under the field and shrinks back when it closes (globals.css .motion-menu);
          while closed it is display: none, out of the tab order and the accessibility tree. */}
      <div
        className="tool-search-panel motion-menu"
        data-origin="top"
        data-state={open && !onDirectory ? 'open' : 'closed'}
      >
        {!typed && entries !== null && results.length > 0 && (
          <p className="px-4.5 pt-3.5 pb-1 text-section-header tracking-wider text-on-surface-variant uppercase">
            {t.suggested}
          </p>
        )}
        <div className="p-2 pb-1.5">
          <FinderStatus entries={entries} error={error} results={results} query={query} />
          <ul
            id={listId}
            role="listbox"
            aria-label={t.resultsLabel}
            // Keep the cursor in the field while a result is clicked.
            onMouseDown={(e) => e.preventDefault()}
            className="max-h-[min(58vh,25rem)] overflow-y-auto overscroll-contain"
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
        <div className="flex items-center gap-3 border-t border-hairline px-4 py-2.5 text-label-sm text-on-surface-variant">
          <span aria-hidden="true" className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <kbd className={kbd}>↑↓</kbd>
              {t.hintNavigate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className={kbd}>↵</kbd>
              {t.hintOpen}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className={kbd}>{t.hintEscape}</kbd>
              {t.hintClose}
            </span>
          </span>
          {entries !== null && (
            <Link
              href="/tools"
              onClick={() => setOpen(false)}
              className="ms-auto inline-flex shrink-0 items-center gap-1 rounded-md font-semibold whitespace-nowrap text-primary hover:underline"
            >
              {fmt(t.browseAll, { count: entries.length })}
              <SvgIcon d={ic_arrow_forward} size={14} className="rtl:-scale-x-100" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
