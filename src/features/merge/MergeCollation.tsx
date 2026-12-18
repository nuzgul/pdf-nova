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
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/merge';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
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
  const { locale } = useI18n();
  const t = useWorkspaceMessages('merge', en).collation;
  const totalPages = plans.reduce((n, p) => n + p.pages.length, 0);
  // Global page number where each document starts in the merged output.
  const starts = plans.map((_, i) => plans.slice(0, i).reduce((n, p) => n + p.pages.length, 0));

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
      <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-title-md text-on-surface">{t.title}</h2>
          <p className="text-body-sm text-on-surface-variant">{t.intro}</p>
        </div>
        <Segmented
          label={t.mode}
          value="sequential"
          onChange={() => {}}
          options={[
            { value: 'sequential', label: t.sequential },
            {
              value: 'duplex',
              disabled: true,
              label: (
                <>
                  {t.duplex}{' '}
                  <span className="rounded bg-primary-fixed px-1 text-[0.625rem] text-primary">{t.pro}</span>
                </>
              ),
            },
          ]}
        />
      </div>

      <div className="flex items-center justify-between rounded-lg bg-surface-container-low px-3 py-1.5 text-label-sm text-on-surface-variant">
        <span className="flex items-center gap-1.5">
          <SvgIcon d={ic_view_stream} size={16} className="text-primary" />
          {fmt(t.displaying, {
            pages: plural(locale, t.pages, totalPages),
            documents: plural(locale, t.documents, plans.length),
          })}
        </span>
      </div>

      <div className="flex max-h-[820px] flex-col gap-3 overflow-y-auto pe-1">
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
                        label={fmt(t.thumbnail, { page: pageIndex + 1, name: plan.file.file.name })}
                        overlay={
                          <div className="absolute inset-0 flex items-center justify-center gap-1 bg-primary/80 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => onRotate(plan.file.id, pageIndex)}
                              aria-label={fmt(t.rotate, { page: pageIndex + 1, doc: docIndex + 1 })}
                              className="flex h-7 w-7 items-center justify-center rounded bg-surface-container-lowest text-on-surface transition-transform hover:scale-110"
                            >
                              <SvgIcon d={ic_rotate_right} size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onExclude(plan.file.id, pageIndex)}
                              aria-label={fmt(t.leaveOut, { page: pageIndex + 1, doc: docIndex + 1 })}
                              className="flex h-7 w-7 items-center justify-center rounded bg-error text-on-error transition-transform hover:scale-110"
                            >
                              <SvgIcon d={ic_close} size={16} />
                            </button>
                          </div>
                        }
                      />
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[0.625rem] font-semibold text-on-surface">
                          {fmt(t.outputPage, { page: start + i + 1 })}
                        </span>
                        <span className="text-[0.625rem] text-on-surface-variant">
                          {fmt(t.source, { doc: pad(docIndex + 1), page: pageIndex + 1 })}
                        </span>
                      </div>
                    </li>
                  ))}
                  {hidden > 0 && (
                    <li className="flex flex-col items-center justify-center gap-1 rounded-lg bg-surface-container-high p-1.5 text-center">
                      <span className="text-title-sm font-bold text-primary">+{hidden}</span>
                      <span className="text-[0.6875rem] text-on-surface-variant">
                        {fmt(t.morePages, { doc: pad(docIndex + 1) })}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleExpanded(plan.file.id)}
                        className="mt-1 rounded bg-surface-container-lowest px-2 py-0.5 text-[0.625rem] font-semibold text-primary shadow-sm transition-colors hover:bg-surface"
                      >
                        {t.expand}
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
                  {t.collapse}
                </button>
              )}
              {next && (
                <div className="relative my-1.5 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="h-0.5 w-full bg-primary/10" />
                  </div>
                  <p className="relative flex items-center gap-1.5 rounded-full bg-primary-fixed px-3 py-1 text-label-sm font-semibold text-on-primary-fixed shadow-sm">
                    <SvgIcon d={ic_arrow_downward} size={14} />
                    {fmt(t.boundary, {
                      end,
                      next: end + 1,
                      doc: pad(docIndex + 1),
                      nextDoc: pad(docIndex + 2),
                    })}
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
  const { locale } = useI18n();
  const t = useWorkspaceMessages('merge', en).collation;
  const errors = useScopedMessages('errors');
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-high px-3 py-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <span className="truncate text-label-md font-semibold text-on-surface">
            {fmt(t.document, { doc: pad(docNumber), name: plan.file.file.name })}
          </span>
          <span className="shrink-0 text-label-sm text-on-surface-variant">
            {plural(locale, t.pageCount, plan.file.pageCount ?? 0)}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <label htmlFor={inputId} className="text-label-sm text-on-surface-variant">
            {t.range}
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
              aria-label={fmt(t.reset, { doc: docNumber })}
              title={t.resetTitle}
              className="rounded p-0.5 text-on-surface-variant hover:text-on-surface"
            >
              <SvgIcon d={ic_undo} size={16} />
            </button>
          )}
        </div>
      </div>
      {plan.rangeError && (
        <p className="px-1 text-body-sm text-error">{errorText(plan.rangeError, errors, locale)}</p>
      )}
      {!plan.rangeError && plan.pages.length === 0 && (
        <p className="px-1 text-body-sm text-on-surface-variant">{t.allLeftOut}</p>
      )}
    </div>
  );
}
