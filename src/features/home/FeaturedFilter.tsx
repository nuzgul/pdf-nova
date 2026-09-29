'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export type FeaturedGroup = 'all' | 'edit' | 'ai' | 'security';

/**
 * Filter chips for the homepage tool grid. Cards are server-rendered with a
 * `data-tool-groups` attribute; filtering only toggles `data-tool-filter` on
 * the container and CSS (globals.css) hides non-matching cards — no re-render
 * of the card markup and no card data shipped to the client.
 */
export function FeaturedFilter({
  total,
  header,
  children,
}: {
  total: number;
  header: ReactNode;
  children: ReactNode;
}) {
  const [filter, setFilter] = useState<FeaturedGroup>('all');
  const chips: { id: FeaturedGroup; label: string }[] = [
    { id: 'all', label: `All (${total})` },
    { id: 'edit', label: 'Edit & Convert' },
    { id: 'ai', label: 'AI & Cognitive' },
    { id: 'security', label: 'Security & OCR' },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        {header}
        <div
          role="group"
          aria-label="Filter tools"
          className="flex scrollbar-none items-center gap-2 overflow-x-auto pb-1"
        >
          {chips.map((chip) => {
            const active = chip.id === filter;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(chip.id)}
                className={cn(
                  'shrink-0 rounded-xl px-4 py-2 text-label-md transition-colors',
                  active
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface',
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>
      <div data-tool-filter={filter} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {children}
      </div>
    </div>
  );
}
