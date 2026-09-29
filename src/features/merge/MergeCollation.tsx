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
    <div className="bg-surface-container-lowest flex flex-col gap-3 rounded-xl p-3 shadow-sm">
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
                  <span className="bg-primary-fixed text-primary rounded px-1 text-[10px]">PRO</span>
                </>
              ),
            },
          ]}
        />
      </div>

      <div className="bg-surface-container-low text-label-sm text-on-surface-variant flex items-center justify-between rounded-lg px-3 py-1.5">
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
                      className="group bg-surface-container-low relative flex flex-col gap-1 rounded-lg p-1.5 shadow-sm transition-shadow hover:shadow"
                    >
                      <PageThumbnail
                        file={plan.file.file}
                        pageNumber={pageIndex + 1}
                        rotation={plan.rotations[pageIndex] ?? 0}
                        width={150}
                        label={`Page ${pageIndex + 1} of ${plan.file.file.name}`}
                        overlay={
                          <div className="bg-primary/80 absolute inset-0 flex items-center justify-center gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => onRotate(plan.file.id, pageIndex)}
                              aria-label={`Rotate page ${pageIndex + 1} of document ${docIndex + 1}`}
                              className="bg-surface-container-lowest text-on-surface flex h-7 w-7 items-center justify-center rounded transition-transform hover:scale-110"
                            >
                              <SvgIcon d={ic_rotate_right} size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onExclude(plan.file.id, pageIndex)}
                              aria-label={`Leave out page ${pageIndex + 1} of document ${docIndex + 1}`}
                              className="bg-error text-on-error flex h-7 w-7 items-center justify-center rounded transition-transform hover:scale-110"
                            >
                              <SvgIcon d={ic_close} size={16} />
                            </button>
                          </div>
                        }
                      />
                      <div className="flex items-center justify-between px-1">
                        <span className="text-on-surface text-[10px] font-semibold">
                          Page {start + i + 1}
                        </span>
                        <span className="text-on-surface-variant text-[10px]">
                          Doc {pad(docIndex + 1)} • P{pageIndex + 1}
                        </span>
                      </div>
                    </li>
                  ))}
                  {hidden > 0 && (
                    <li className="bg-surface-container-high flex flex-col items-center justify-center gap-1 rounded-lg p-1.5 text-center">
                      <span className="text-title-sm text-primary font-bold">+{hidden}</span>
                      <span className="text-on-surface-variant text-[11px]">
                        More pages in Doc {pad(docIndex + 1)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleExpanded(plan.file.id)}
                        className="bg-surface-container-lowest text-primary hover:bg-surface mt-1 rounded px-2 py-0.5 text-[10px] font-semibold shadow-sm transition-colors"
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
                  className="text-label-sm text-primary self-end font-semibold hover:underline"
                >
                  Collapse
                </button>
              )}
              {next && (
                <div className="relative my-1.5 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="bg-primary/10 h-0.5 w-full" />
                  </div>
                  <p className="bg-primary-fixed text-label-sm text-on-primary-fixed relative flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold shadow-sm">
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
      <div className="bg-surface-container-high flex items-center justify-between gap-2 rounded-lg px-3 py-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="bg-primary h-2.5 w-2.5 shrink-0 rounded-full" aria-hidden="true" />
          <span className="text-label-md text-on-surface truncate font-semibold">
            Document {pad(docNumber)}: {plan.file.file.name}
          </span>
          <span className="text-label-sm text-on-surface-variant shrink-0">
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
            className="bg-surface-container-lowest text-label-sm text-on-surface focus-visible:ring-primary-container w-24 rounded px-1.5 py-0.5 text-center focus:outline-none focus-visible:ring-2"
          />
          {(plan.rangeText || Object.keys(plan.rotations).length > 0) && (
            <button
              type="button"
              onClick={onReset}
              aria-label={`Reset document ${docNumber}`}
              title="Reset range and rotation"
              className="text-on-surface-variant hover:text-on-surface rounded p-0.5"
            >
              <SvgIcon d={ic_undo} size={16} />
            </button>
          )}
        </div>
      </div>
      {plan.rangeError && <p className="text-body-sm text-error px-1">{plan.rangeError}</p>}
      {!plan.rangeError && plan.pages.length === 0 && (
        <p className="text-body-sm text-on-surface-variant px-1">All pages of this document are left out.</p>
      )}
    </div>
  );
}
