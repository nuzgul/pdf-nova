'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ic_search } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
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
 * implemented as a keyboard-accessible tool finder (⌘K / Ctrl+K).
 */
export function ToolFinder({ placeholder = 'Search tools… (⌘K)' }: { placeholder?: string }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<ToolIndexEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [active, setActive] = useState(0);

  const open = useCallback(() => {
    dialogRef.current?.showModal();
    setActive(0);
    loadIndex()
      .then(setEntries)
      .catch(() => setError(true));
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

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
    dialogRef.current?.close();
    setQuery('');
    router.push(`/${slug}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="bg-surface-container-lowest text-body-sm text-on-surface-variant hover:ring-surface-container-high relative flex h-10 w-full items-center rounded-xl pr-12 pl-10 text-left shadow-sm hover:ring-1"
      >
        <SvgIcon d={ic_search} size={18} className="absolute top-1/2 left-3 -translate-y-1/2" />
        <span className="truncate">{placeholder}</span>
        <kbd className="bg-surface-container-high text-label-sm text-on-surface-variant absolute top-1/2 right-3 hidden -translate-y-1/2 rounded px-1.5 py-0.5 font-sans sm:block">
          ⌘K
        </kbd>
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Find a tool"
        className="bg-surface-container-lowest text-on-surface backdrop:bg-on-surface/30 open:animate-fade-in mx-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] max-w-none rounded-2xl p-0 shadow-2xl"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="border-surface-container-high relative border-b">
          <SvgIcon
            d={ic_search}
            size={20}
            className="text-on-surface-variant absolute top-1/2 left-4 -translate-y-1/2"
          />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${results[active].slug}` : undefined}
            aria-label="Search tools"
            placeholder="Search tools, e.g. merge, compress, OCR"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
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
            className="text-body-lg placeholder:text-on-surface-variant h-14 w-full bg-transparent pr-4 pl-12 outline-none"
          />
        </div>
        <ul id={listId} role="listbox" aria-label="Tools" className="max-h-[50vh] overflow-y-auto p-2">
          {error && <li className="text-body-md text-error p-4">Could not load tools. Please try again.</li>}
          {!error && entries === null && (
            <li className="text-body-md text-on-surface-variant p-4">Loading…</li>
          )}
          {entries !== null && results.length === 0 && (
            <li className="text-body-md text-on-surface-variant p-4">No tools match “{query}”.</li>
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
                <span className="text-title-sm text-on-surface block">{r.name}</span>
                <span className="text-body-sm text-on-surface-variant block truncate">{r.summary}</span>
              </span>
              <span className="text-label-sm text-on-surface-variant shrink-0">{r.category}</span>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
