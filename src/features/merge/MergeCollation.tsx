'use client';

import {
  ic_arrow_downward,
  ic_close,
  ic_rotate_right,
  ic_undo,
  ic_view_stream,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';
import { Segmented } from '@/features/workspace/Settings';
import { pluralize } from '@/lib/utils/format';
import type { DocPlan } from './plan';

const pad = (n: number) => String(n).padStart(2, '0');
const PREVIEW_LIMIT = 4;

/** Center column — Stitch "Visual Collation & Page Flow Stream". */
export function MergeCollation({
  plans,
  expanded,
  onToggleExpanded,
  onRangeChange,
  onRotate,
  onExclude,
  onResetDoc,
}: {
  plans: DocPlan[];
  expanded: Set<string>;
  onToggleExpanded: (id: string) => void;
  onRangeChange: (id: string, value: string) => void;
  onRotate: (id: string, pageIndex: number) => void;
  onExclude: (id: string, pageIndex: number) => void;
  onResetDoc: (id: string) => void;
}) {
  const totalPages = plans.reduce((n, p) => n + p.pages.length, 0);
  // Global page number where each document starts in the merged output.
  const starts = plans.map((_, i) => plans.slice(0, i).reduce((n, p) => n + p.pages.length, 0));

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
      <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-title-md text-on-surface">Visual Collation &amp; Page Flow</h2>
          <p className="text-body-sm text-on-surface-variant">
            Preview the merged order, fine-tune page ranges, rotate or leave out pages.
          </p>
        </div>
        <Segmented
          label="Merge mode"
          value="sequential"
          onChange={() => {}}
          options={[
            { value: 'sequential', label: 'Sequential' },
            {
              value: 'duplex',
              disabled: true,
              label: (
                <>
                  Duplex Interleave{' '}
                  <span className="rounded bg-primary-fixed px-1 text-[10px] text-primary">PRO</span>
                </>
              ),
            },
          ]}
        />
      </div>

      <div className="flex items-center justify-between rounded-lg bg-surface-container-low px-3 py-1.5 text-label-sm text-on-surface-variant">
        <span className="flex items-center gap-1.5">
          <SvgIcon d={ic_view_stream} size={16} className="text-primary" />
          Displaying {pluralize(totalPages, 'page')} across {pluralize(plans.length, 'document')}
        </span>
      </div>

      <div className="flex max-h-[820px] flex-col gap-3 overflow-y-auto pr-1">
        {plans.map((plan, docIndex) => {
          const start = starts[docIndex];
          const end = start + plan.pages.length;
          const isExpanded = expanded.has(plan.file.id);
          const visible =
            isExpanded || plan.pages.length <= PREVIEW_LIMIT
              ? plan.pages
              : plan.pages.slice(0, PREVIEW_LIMIT - 1);
          const hidden = plan.pages.length - visible.length;
          const next = plans[docIndex + 1];
          return (
            <div key={plan.file.id} className="flex flex-col gap-1.5">
              <DocHeader
                plan={plan}
                docNumber={docIndex + 1}
                onRangeChange={(v) => onRangeChange(plan.file.id, v)}
                onReset={() => onResetDoc(plan.file.id)}
              />
              {plan.pages.length > 0 && (
                <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {visible.map((pageIndex, i) => (
                    <li
                      key={`${pageIndex}-${i}`}
                      className="group relative flex flex-col gap-1 rounded-lg bg-surface-container-low p-1.5 shadow-sm transition-shadow hover:shadow"
                    >
                      <PageThumbnail
                        file={plan.file.file}
                        pageNumber={pageIndex + 1}
                        rotation={plan.rotations[pageIndex] ?? 0}
                        width={150}
                        label={`Page ${pageIndex + 1} of ${plan.file.file.name}`}
                        overlay={
                          <div className="absolute inset-0 flex items-center justify-center gap-1 bg-primary/80 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => onRotate(plan.file.id, pageIndex)}
                              aria-label={`Rotate page ${pageIndex + 1} of document ${docIndex + 1}`}
                              className="flex h-7 w-7 items-center justify-center rounded bg-surface-container-lowest text-on-surface transition-transform hover:scale-110"
                            >
                              <SvgIcon d={ic_rotate_right} size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onExclude(plan.file.id, pageIndex)}
                              aria-label={`Leave out page ${pageIndex + 1} of document ${docIndex + 1}`}
                              className="flex h-7 w-7 items-center justify-center rounded bg-error text-on-error transition-transform hover:scale-110"
                            >
                              <SvgIcon d={ic_close} size={16} />
                            </button>
                          </div>
                        }
                      />
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-semibold text-on-surface">
                          Page {start + i + 1}
                        </span>
                        <span className="text-[10px] text-on-surface-variant">
                          Doc {pad(docIndex + 1)} • P{pageIndex + 1}
                        </span>
                      </div>
                    </li>
                  ))}
                  {hidden > 0 && (
                    <li className="flex flex-col items-center justify-center gap-1 rounded-lg bg-surface-container-high p-1.5 text-center">
                      <span className="text-title-sm font-bold text-primary">+{hidden}</span>
                      <span className="text-[11px] text-on-surface-variant">
                        More pages in Doc {pad(docIndex + 1)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleExpanded(plan.file.id)}
                        className="mt-1 rounded bg-surface-container-lowest px-2 py-0.5 text-[10px] font-semibold text-primary shadow-sm transition-colors hover:bg-surface"
                      >
                        Expand all
                      </button>
                    </li>
                  )}
                </ul>
              )}
              {isExpanded && plan.pages.length > PREVIEW_LIMIT && (
                <button
                  type="button"
                  onClick={() => onToggleExpanded(plan.file.id)}
                  className="self-end text-label-sm font-semibold text-primary hover:underline"
                >
                  Collapse
                </button>
              )}
              {next && (
                <div className="relative my-1.5 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="h-0.5 w-full bg-primary/10" />
                  </div>
                  <p className="relative flex items-center gap-1.5 rounded-full bg-primary-fixed px-3 py-1 text-label-sm font-semibold text-on-primary-fixed shadow-sm">
                    <SvgIcon d={ic_arrow_downward} size={14} />
                    Page {end} → Page {end + 1} (Doc {pad(docIndex + 1)} → Doc {pad(docIndex + 2)})
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DocHeader({
  plan,
  docNumber,
  onRangeChange,
  onReset,
}: {
  plan: DocPlan;
  docNumber: number;
  onRangeChange: (value: string) => void;
  onReset: () => void;
}) {
  const inputId = `range-${plan.file.id}`;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-high px-3 py-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <span className="truncate text-label-md font-semibold text-on-surface">
            Document {pad(docNumber)}: {plan.file.file.name}
          </span>
          <span className="shrink-0 text-label-sm text-on-surface-variant">
            ({pluralize(plan.file.pageCount ?? 0, 'page')})
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <label htmlFor={inputId} className="text-label-sm text-on-surface-variant">
            Range:
          </label>
          <input
            id={inputId}
            type="text"
            value={plan.rangeText}
            placeholder={`1-${plan.file.pageCount ?? ''}`}
            aria-invalid={plan.rangeError ? true : undefined}
            onChange={(e) => onRangeChange(e.target.value)}
            className="w-24 rounded bg-surface-container-lowest px-1.5 py-0.5 text-center text-label-sm text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          />
          {(plan.rangeText || Object.keys(plan.rotations).length > 0) && (
            <button
              type="button"
              onClick={onReset}
              aria-label={`Reset document ${docNumber}`}
              title="Reset range and rotation"
              className="rounded p-0.5 text-on-surface-variant hover:text-on-surface"
            >
              <SvgIcon d={ic_undo} size={16} />
            </button>
          )}
        </div>
      </div>
      {plan.rangeError && <p className="px-1 text-body-sm text-error">{plan.rangeError}</p>}
      {!plan.rangeError && plan.pages.length === 0 && (
        <p className="px-1 text-body-sm text-on-surface-variant">All pages of this document are left out.</p>
      )}
    </div>
  );
}
