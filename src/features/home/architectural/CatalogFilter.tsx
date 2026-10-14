'use client';

import { useState, type ReactNode } from 'react';

/** Catalog heading + filter buttons. Labels come translated from the server (home.catalog). */
export function CatalogFilter({
  children,
  filters,
  labels,
}: {
  children: ReactNode;
  filters: { id: string; label: string; count: number }[];
  labels: { eyebrow: string; title: string; intro: string; filterLabel: string; popular: string };
}) {
  const [selected, setSelected] = useState('featured');
  return (
    <div className="nh-catalog" data-home-filter={selected}>
      <div className="nh-catalog-top">
        <div>
          <p className="nh-eyebrow">{labels.eyebrow}</p>
          <h2 id="catalog-heading">{labels.title}</h2>
          <p>{labels.intro}</p>
        </div>
        <div className="nh-filters" role="group" aria-label={labels.filterLabel}>
          <button aria-pressed={selected === 'featured'} onClick={() => setSelected('featured')}>
            {labels.popular}
          </button>
          {filters.map((f) => (
            <button key={f.id} aria-pressed={selected === f.id} onClick={() => setSelected(f.id)}>
              {f.label}
              <small>({f.count})</small>
            </button>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
