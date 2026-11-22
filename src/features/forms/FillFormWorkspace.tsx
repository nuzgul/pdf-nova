'use client';

import { useOperationSession } from '@/features/workspace/useOperationSession';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import Link from '@/i18n/Link';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/fill-form';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  ic_chevron_left,
  ic_chevron_right,
  ic_dynamic_form,
  ic_info,
  ic_task_alt,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CheckboxSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { PdfTaskError, runPdfTask } from '@/lib/pdf/client';
import type { FormFieldInfo, FormInfo, FormValue, FormValues } from '@/lib/pdf/forms';
import { openPdf } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';

const inputClass =
  'w-full rounded-lg bg-surface-container-low px-3 py-2 text-label-md text-on-surface focus:bg-surface-container-lowest disabled:opacity-60';

const isEmpty = (v: FormValue | undefined) =>
  v === undefined || v === '' || v === false || (Array.isArray(v) && !v.length);
const same = (a: FormValue, b: FormValue) => JSON.stringify(a) === JSON.stringify(b);
const fieldId = (name: string) => `field-${name.replace(/[^A-Za-z0-9_-]/g, '_')}`;

/** Page render with clickable field outlines (the page itself shows the filled values). */
function FormPage({
  doc,
  pageIndex,
  fields,
  active,
  onPick,
}: {
  doc: PDFDocumentProxy;
  pageIndex: number;
  fields: FormFieldInfo[];
  active: string | null;
  onPick: (name: string) => void;
}) {
  const t = useWorkspaceMessages('fill-form', en).preview;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [cssWidth, setCssWidth] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setCssWidth(Math.min(900, Math.floor(entry.contentRect.width))),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!cssWidth) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      const page = await doc.getPage(pageIndex + 1);
      if (cancelled || !canvasRef.current) return;
      const base = page.getViewport({ scale: 1 });
      setSize({ w: base.width, h: base.height });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: (cssWidth / base.width) * dpr });
      const canvas = canvasRef.current;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      task = page.render({ canvas, viewport });
      await task.promise.catch(() => {});
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, pageIndex, cssWidth]);

  return (
    <div ref={wrapRef} className="w-full">
      <div className="relative mx-auto bg-white shadow-md" style={{ width: cssWidth || undefined }}>
        <canvas
          ref={canvasRef}
          className="block h-auto w-full"
          role="img"
          aria-label={fmt(t.pageLabel, { page: pageIndex + 1 })}
        />
        {size && (
          <svg
            viewBox={`0 0 ${size.w} ${size.h}`}
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {fields.flatMap((f) =>
              f.widgets
                .filter((w) => w.page === pageIndex)
                .map((w, i) => (
                  <rect
                    key={`${f.name}-${i}`}
                    x={w.x}
                    y={w.y}
                    width={w.w}
                    height={w.h}
                    fill="#4648d4"
                    fillOpacity={f.name === active ? 0.14 : 0.05}
                    stroke="#4648d4"
                    strokeOpacity={f.name === active ? 1 : 0.45}
                    strokeWidth={f.name === active ? 2 : 1}
                    vectorEffect="non-scaling-stroke"
                    className={f.readOnly ? '' : 'cursor-pointer'}
                    onClick={() => !f.readOnly && onPick(f.name)}
                  />
                )),
            )}
          </svg>
        )}
      </div>
    </div>
  );
}

function FieldInput({
  field,
  value,
  onChange,
  onFocus,
}: {
  field: FormFieldInfo;
  value: FormValue;
  onChange: (value: FormValue) => void;
  onFocus: () => void;
}) {
  const t = useWorkspaceMessages('fill-form', en).fields;
  const id = fieldId(field.name);
  const label = (
    <span className="text-label-md font-medium text-on-surface">
      {field.label}
      {field.required && (
        <span className="text-error" aria-hidden="true">
          {' '}
          *
        </span>
      )}
      {field.readOnly && <span className="text-label-sm text-on-surface-variant"> {t.readOnly}</span>}
    </span>
  );
  const common = { id, onFocus, disabled: field.readOnly, 'aria-required': field.required || undefined };

  switch (field.kind) {
    case 'text':
      return (
        <label htmlFor={id} className="flex flex-col gap-1">
          {label}
          {field.multiline ? (
            <textarea
              {...common}
              rows={3}
              value={String(value)}
              maxLength={field.maxLength}
              onChange={(e) => onChange(e.target.value)}
              className={cn(inputClass, 'resize-y')}
            />
          ) : (
            <input
              {...common}
              value={String(value)}
              maxLength={field.maxLength}
              onChange={(e) => onChange(e.target.value)}
              className={cn(inputClass, 'h-10 py-0')}
            />
          )}
        </label>
      );
    case 'checkbox':
      return (
        <label htmlFor={id} className="flex items-center gap-2">
          <input
            {...common}
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          {label}
        </label>
      );
    case 'radio':
      return (
        <fieldset className="flex flex-col gap-1" onFocus={onFocus}>
          <legend className="mb-1">{label}</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {(field.options ?? []).map((option) => (
              <label key={option} className="flex items-center gap-1.5 text-body-sm text-on-surface">
                <input
                  type="radio"
                  name={id}
                  disabled={field.readOnly}
                  checked={value === option}
                  onChange={() => onChange(option)}
                  className="accent-primary"
                />
                {option}
              </label>
            ))}
            {value !== '' && !field.readOnly && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-label-sm font-semibold text-primary"
              >
                {t.clear}
              </button>
            )}
          </div>
        </fieldset>
      );
    case 'dropdown':
      return (
        <label htmlFor={id} className="flex flex-col gap-1">
          {label}
          {field.editable ? (
            <>
              <input
                {...common}
                list={`${id}-options`}
                value={String(value)}
                onChange={(e) => onChange(e.target.value)}
                className={cn(inputClass, 'h-10 py-0')}
              />
              <datalist id={`${id}-options`}>
                {(field.options ?? []).map((o) => (
                  <option key={o} value={o} />
                ))}
              </datalist>
            </>
          ) : (
            <select
              {...common}
              value={String(value)}
              onChange={(e) => onChange(e.target.value)}
              className={cn(inputClass, 'h-10 py-0')}
            >
              <option value="">—</option>
              {(field.options ?? []).map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          )}
        </label>
      );
    case 'list': {
      const selected = Array.isArray(value) ? value : [];
      return (
        <fieldset className="flex flex-col gap-1" onFocus={onFocus}>
          <legend className="mb-1">{label}</legend>
          {(field.options ?? []).map((o) => (
            <label key={o} className="flex items-center gap-1.5 text-body-sm text-on-surface">
              <input
                type={field.multiSelect ? 'checkbox' : 'radio'}
                name={id}
                disabled={field.readOnly}
                checked={selected.includes(o)}
                onChange={(e) =>
                  onChange(
                    field.multiSelect
                      ? e.target.checked
                        ? [...selected, o]
                        : selected.filter((x) => x !== o)
                      : [o],
                  )
                }
                className="accent-primary"
              />
              {o}
            </label>
          ))}
        </fieldset>
      );
    }
    default:
      return (
        <p className="text-body-sm text-on-surface-variant">
          {fmt(field.kind === 'signature' ? t.signature : t.button, { label: field.label })}
        </p>
      );
  }
}

/**
 * Fill PDF Form — AcroForm fields (text, checkboxes, radio buttons, dropdowns,
 * lists) filled in the browser with pdf-lib. The preview is the real filled
 * file, regenerated as you type.
 */
export default function FillFormWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('fill-form', en);
  const errors = useScopedMessages('errors');
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const problem = fileProblem(file);
  const [form, setForm] = useState<{ file: File; info?: FormInfo; error?: PdfTaskError } | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const [flatten, setFlatten] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [preview, setPreview] = useState<PDFDocumentProxy | null>(null);
  const previewRef = useRef<PDFDocumentProxy | null>(null);
  const [previewError, setPreviewError] = useState<Error | null>(null);
  const sourceBytes = useRef<Uint8Array | null>(null);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const current = form && form.file === file?.file ? form : null;
  const info = current?.info ?? null;

  // Read the form once per file.
  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    file.file.arrayBuffer().then(async (buffer) => {
      const bytes = new Uint8Array(buffer);
      sourceBytes.current = bytes;
      try {
        const result = await runPdfTask('readForm', bytes.slice());
        if (cancelled) return;
        setForm({ file: file.file, info: result });
        setValues(Object.fromEntries(result.fields.map((f) => [f.name, f.value])));
      } catch (error) {
        if (!cancelled)
          setForm({
            file: file.file,
            error:
              error instanceof PdfTaskError
                ? error
                : PdfTaskError.of('FORM_UNREADABLE', 'pdf.formUnreadable'),
          });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [file]);

  const editable = useMemo(
    () => info?.fields.filter((f) => !f.readOnly && f.kind !== 'signature' && f.kind !== 'button') ?? [],
    [info],
  );
  const changed = useMemo(() => {
    const out: FormValues = {};
    for (const f of editable)
      if (values[f.name] !== undefined && !same(values[f.name], f.value)) out[f.name] = values[f.name];
    return out;
  }, [editable, values]);
  const missing = editable.filter((f) => f.required && isEmpty(values[f.name]));
  const pageCount = file?.pageCount ?? 0;

  // Live preview: fill (not flattened) and render the result, debounced.
  useEffect(() => {
    if (!info || !sourceBytes.current) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const bytes = Object.keys(changed).length
          ? await runPdfTask('fillForm', sourceBytes.current!.slice(), changed, { flatten: false })
          : sourceBytes.current!.slice();
        const opened = await openPdf(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
        if (cancelled) {
          if (opened.ok) void opened.doc.loadingTask.destroy();
          return;
        }
        if (!opened.ok) return;
        setPreviewError(null);
        const old = previewRef.current;
        previewRef.current = opened.doc;
        setPreview(opened.doc);
        if (old && old !== opened.doc) void old.loadingTask.destroy();
      } catch (error) {
        if (!cancelled)
          setPreviewError(error instanceof PdfTaskError ? error : new Error('Preview unavailable'));
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [info, changed]);

  function focusField(name: string) {
    setActive(name);
    const el = document.getElementById(fieldId(name));
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el?.focus({ preventScroll: true });
  }

  const markSessionSaved = useOperationSession(JSON.stringify({ changed, flatten }), Boolean(file), () =>
    save(),
  );

  async function save() {
    if (!file || !sourceBytes.current) return;
    await task.run(async (step, signal) => {
      step(flatten ? t.steps.fillingFlatten : t.steps.filling);
      const out = await runPdfTask('fillForm', sourceBytes.current!.slice(), changed, { flatten });
      step(t.steps.checking);
      const check = await runPdfTask('readForm', out.slice());
      if (
        flatten
          ? check.fields.length !== 0
          : Object.entries(changed).some(([name, v]) => {
              const f = check.fields.find((x) => x.name === name);
              return !f || !same(f.value, v);
            })
      )
        throw new UserFacingError(t.steps.unverified);
      const name = outputName(`${baseName(file.file.name)}_${t.save.suffix}`, 'pdf');
      const blob = pdfBlob(out);
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([blob], name, { type: 'application/pdf' }), slug);
      markSessionSaved();
      if (!signal.aborted) downloadBlob(blob, name);
      return {
        files: [
          {
            name,
            blob,
            detail: `${plural(locale, t.result.filled, Object.keys(changed).length)}${flatten ? ` • ${t.result.flattened}` : ''}`,
          },
        ],
        checksum: await sha256Hex(out),
      };
    });
  }

  function reset() {
    task.reset();
    clear();
    setForm(null);
    setValues({});
    setPreview(null);
    setActive(null);
    setPageIndex(0);
    sourceBytes.current = null;
  }

  const byPage = useMemo(() => {
    const groups = new Map<number, FormFieldInfo[]>();
    for (const f of info?.fields ?? []) {
      const page = f.widgets[0]?.page ?? -1;
      groups.set(page, [...(groups.get(page) ?? []), f]);
    }
    return [...groups.entries()].sort((a, b) => a[0] - b[0]);
  }, [info]);

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-3xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          {info && info.fields.length > 0 && (
            <button
              type="button"
              onClick={save}
              disabled={task.running}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary disabled:opacity-50"
            >
              <SvgIcon d={ic_task_alt} size={18} /> {t.save.button}
            </button>
          )}
        </div>
      )}

      {!file ? (
        <div className="mx-auto max-w-3xl rounded-xl bg-surface-container-lowest p-3 shadow-sm">
          <AddFilesZone variant="hero" accept={accept} multiple={false} onFiles={add} label={t.chooseFile} />
          {rejected && (
            <div className="mt-3">
              <ErrorNotice message={rejected} onDismiss={dismissRejected} />
            </div>
          )}
        </div>
      ) : problem ? (
        <ErrorNotice message={problem} />
      ) : current?.error ? (
        <ErrorNotice message={errorText(current.error, errors, locale)} />
      ) : !info ? (
        <ProcessingNotice step={t.reading} />
      ) : info.fields.length === 0 ? (
        <div className="flex max-w-2xl flex-col items-start gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
          <p className="text-title-sm text-on-surface">{info.xfa ? t.noFields.titleXfa : t.noFields.title}</p>
          <p className="text-body-md text-on-surface-variant">
            {info.xfa ? t.noFields.bodyXfa : t.noFields.body}
          </p>
          {!info.xfa && (
            <Link
              href="/edit-pdf"
              className="rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
            >
              {t.noFields.openEditor}
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <StudioPanel
              title={t.fields.title}
              icon={ic_dynamic_form}
              badge={
                <span className="text-label-sm text-on-surface-variant">
                  {plural(locale, t.fields.count, info.fields.length)}
                </span>
              }
            >
              <form
                className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pe-1"
                onSubmit={(e) => e.preventDefault()}
                aria-label={t.fields.label}
              >
                {byPage.map(([page, fields]) => (
                  <div key={page} className="flex flex-col gap-3">
                    <p className="text-label-sm font-semibold tracking-wide text-on-surface-variant uppercase">
                      {page >= 0 ? fmt(t.fields.page, { page: page + 1 }) : t.fields.unplaced}
                    </p>
                    {fields.map((f) => (
                      <div
                        key={f.name}
                        className={cn('rounded-lg p-2', active === f.name && 'bg-primary-fixed/40')}
                      >
                        <FieldInput
                          field={f}
                          value={values[f.name] ?? f.value}
                          onChange={(v) => setValues((old) => ({ ...old, [f.name]: v }))}
                          onFocus={() => {
                            setActive(f.name);
                            if (f.widgets[0]) setPageIndex(f.widgets[0].page);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </form>
            </StudioPanel>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-container-lowest px-3 py-2 shadow-sm">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={t.preview.previous}
                  disabled={pageIndex === 0}
                  onClick={() => setPageIndex((p) => p - 1)}
                  className="rounded-lg p-1.5 hover:bg-surface-container-high disabled:opacity-40"
                >
                  <SvgIcon d={ic_chevron_left} size={20} className="rtl:-scale-x-100" />
                </button>
                <span className="text-label-md text-on-surface">
                  {fmt(t.preview.pageOf, { page: pageIndex + 1, count: pageCount })}
                </span>
                <button
                  type="button"
                  aria-label={t.preview.next}
                  disabled={pageIndex >= pageCount - 1}
                  onClick={() => setPageIndex((p) => p + 1)}
                  className="rounded-lg p-1.5 hover:bg-surface-container-high disabled:opacity-40"
                >
                  <SvgIcon d={ic_chevron_right} size={20} className="rtl:-scale-x-100" />
                </button>
              </div>
              <span className="text-label-sm text-on-surface-variant">{t.preview.hint}</span>
            </div>
            {previewError && (
              <ErrorNotice
                message={
                  previewError instanceof PdfTaskError
                    ? errorText(previewError, errors, locale)
                    : t.preview.unavailable
                }
              />
            )}
            <div className="max-h-[78vh] overflow-auto rounded-xl bg-surface-container-low p-3">
              {preview ? (
                <FormPage
                  doc={preview}
                  pageIndex={pageIndex}
                  fields={info.fields}
                  active={active}
                  onPick={focusField}
                />
              ) : (
                <ProcessingNotice step={t.preview.rendering} />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-3">
            <StudioPanel title={t.save.title} icon={ic_task_alt}>
              <CheckboxSetting
                checked={flatten}
                onChange={setFlatten}
                title={t.save.flatten}
                description={t.save.flattenHint}
              />
              {info.xfa && (
                <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                  <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0" />
                  {t.save.xfaRemoved}
                </p>
              )}
              {missing.length > 0 && (
                <p className="flex items-start gap-1.5 text-body-sm text-amber-800" role="status">
                  <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0" />
                  {plural(locale, t.save.missing, missing.length, {
                    names:
                      missing
                        .slice(0, 3)
                        .map((f) => f.label)
                        .join(', ') + (missing.length > 3 ? '…' : ''),
                  })}
                </p>
              )}
              <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
                <SvgIcon d={ic_info} size={16} className="mt-0.5 shrink-0 text-primary" />
                {t.save.note}
              </p>
              {task.state.status === 'running' && (
                <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
              )}
              {task.state.status === 'error' && (
                <ErrorNotice message={task.state.message} onDismiss={task.reset} />
              )}
              {task.state.status === 'done' && (
                <ResultCard
                  files={task.state.result.files}
                  checksum={task.state.result.checksum}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                />
              )}
            </StudioPanel>
          </div>
        </div>
      )}
    </div>
  );
}
