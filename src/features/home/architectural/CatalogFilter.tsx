'use client';

import { useState, type ReactNode } from 'react';

export function CatalogFilter({
  children,
  filters,
}: {
  children: ReactNode;
  filters: { id: string; label: string; count: number }[];
}) {
  const [selected, setSelected] = useState('featured');
  return (
    <div className="nh-catalog" data-home-filter={selected}>
      <div className="nh-catalog-top">
        <div>
          <p className="nh-eyebrow">Architectural dock // document tools</p>
          <h2 id="catalog-heading">Precision Instruments Catalog</h2>
          <p>Focused tools for everyday document work. Choose an instrument and get started.</p>
        </div>
        <div className="nh-filters" role="group" aria-label="Filter tools">
          <button aria-pressed={selected === 'featured'} onClick={() => setSelected('featured')}>
            Popular tools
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
