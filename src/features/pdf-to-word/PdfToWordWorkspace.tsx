'use client';

import Link from '@/i18n/Link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ic_cloud,
  ic_description,
  ic_devices,
  ic_image,
  ic_info,
  ic_transform,
  ic_tune,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { postForFile } from '@/features/cloud/api-client';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CheckboxSetting, Segmented, TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { formatNumber, plural } from '@/i18n/intl';
import enConvert from '@/i18n/messages/en/workspaces/pdf-convert';
import en from '@/i18n/messages/en/workspaces/pdf-to-word';
import { fmtNodes } from '@/i18n/nodes';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { DocxConversionError, pdfToDocx, type DocxResult } from '@/lib/convert/pdf-to-docx';
import { downloadBlob, outputName, sha256Hex } from '@/lib/files/download';
import { formatIndices, parsePageSelection, type PageRangeError } from '@/lib/pdf/ranges';
import { openPdf, renderPage } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';

type Scope = 'all' | 'range';
type Engine = 'device' | 'cloud';

interface Outcome {
  files: ResultFile[];
  checksum: string;
  engine: Engine;
  summary?: Omit<DocxResult, 'blob'>;
}

/** Message key of the tag shown before each block of the rebuilt document. */
const KIND_TAG = {
  heading1: 'heading1',
  heading2: 'heading2',
  paragraph: 'paragraph',
  bullet: 'bullet',
  image: 'imageTag',
} as const satisfies Record<DocxResult['outline'][number]['kind'], string>;

/**
 * PDF to Word. Runs on this device by default: text is rebuilt into Word
 * paragraphs, headings, lists and bold/italic runs, and embedded images are
 * extracted. When a conversion server is configured, a cloud option offers
 * higher-fidelity layout (tables, columns, exact positioning).
 */
export default function PdfToWordWorkspace({ slug, accept, cloudProvider }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('pdf-to-word', en);
  const c = useWorkspaceMessages('pdf-convert', enConvert);
  const errors = useScopedMessages('errors');
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const problem = fileProblem(file);
  const [scope, setScope] = useState<Scope>('all');
  const [range, setRange] = useState('');
  const [includeImages, setIncludeImages] = useState(true);
  const [engine, setEngine] = useState<Engine>('device');
  const [progress, setProgress] = useState<number | undefined>(undefined);
  /** The last conversion failed for lack of text: offer the OCR PDF tool. */
  const [needsOcr, setNeedsOcr] = useState(false);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const task = useTask<Outcome>();

  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    openPdf(file.file).then(async (r) => {
      if (!r.ok || cancelled || !previewRef.current) return;
      await renderPage(r.doc, 1, previewRef.current, 420).catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [file]);

  const selection = useMemo(() => {
    if (scope === 'all' || !count)
      return { pages: undefined as number[] | undefined, error: null as string | null };
    if (!range.trim()) return { pages: [], error: null };
    try {
      return { pages: parsePageSelection(range, count), error: null };
    } catch (err) {
      return { pages: [], error: errorText(err as PageRangeError, errors, locale) };
    }
  }, [scope, range, count, errors, locale]);
  const pageTotal = selection.pages ? selection.pages.length : count;
  const canRun = Boolean(file && !problem && count > 0 && pageTotal > 0 && !selection.error);

  async function convert() {
    if (!file) return;
    setProgress(undefined);
    setNeedsOcr(false);
    const name = outputName(baseName(file.file.name), 'docx');
    await task.run(async (step, signal) => {
      if (engine === 'cloud') {
        step(c.steps.uploading);
        const form = new FormData();
        form.append('file', file.file);
        const { blob, name: outName } = await postForFile(
          `/api/convert?tool=${encodeURIComponent(slug)}`,
          form,
          name,
          signal,
        );
        const checksum = await sha256Hex(new Uint8Array(await blob.arrayBuffer()));
        downloadBlob(blob, outName);
        return { files: [{ name: outName, blob }], checksum, engine };
      }
      step(c.steps.readingPdf);
      let result: DocxResult;
      try {
        result = await pdfToDocx(file.file, {
          pages: selection.pages,
          includeImages,
          signal,
          onProgress: (done, total) => {
            setProgress(done / total);
            step(
              fmt(t.steps.rebuilding, {
                page: formatNumber(locale, Math.min(done + 1, total)),
                total: formatNumber(locale, total),
              }),
            );
          },
        });
      } catch (err) {
        if (err instanceof DocxConversionError) {
          setNeedsOcr(err.code === 'NO_TEXT');
          throw new UserFacingError(
            { NO_TEXT: t.errors.noText, OUTPUT_INVALID: t.errors.outputInvalid, UNREADABLE: c.unreadable }[
              err.code
            ],
          );
        }
        throw err;
      }
      step(t.steps.checking);
      const { blob, ...summary } = result;
      const checksum = await sha256Hex(new Uint8Array(await blob.arrayBuffer()));
      downloadBlob(blob, name);
      return {
        files: [
          {
            name,
            blob,
            detail: fmt(result.images ? t.result.detailImages : t.result.detail, {
              pages: plural(locale, c.pageCount, result.pages),
              paragraphs: plural(locale, t.result.paragraphs, result.paragraphs),
              images: plural(locale, t.result.images, result.images),
            }),
          },
        ],
        checksum,
        engine,
        summary,
      };
    });
    setProgress(undefined);
  }

  function reset() {
    task.reset();
    clear();
    setRange('');
    setScope('all');
  }

  const done = task.state.status === 'done' ? task.state.result : null;
  const scanned = done?.summary?.imageOnlyPages ?? [];

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-3xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          {count > 0 && (
            <button
              type="button"
              onClick={convert}
              disabled={!canRun || task.running}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary disabled:opacity-50"
            >
              <SvgIcon d={ic_transform} size={18} />{' '}
              {fmt(t.convert, { pages: plural(locale, c.pageCount, pageTotal) })}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          <StudioPanel title={c.settingsTitle} icon={ic_tune}>
            {cloudProvider && (
              <div className="flex flex-col gap-2">
                <SectionLabel>{c.engine.heading}</SectionLabel>
                <Segmented<Engine>
                  label={c.engine.label}
                  value={engine}
                  onChange={setEngine}
                  options={[
                    {
                      value: 'device',
                      label: (
                        <>
                          <SvgIcon d={ic_devices} size={16} /> {c.engine.device}
                        </>
                      ),
                    },
                    {
                      value: 'cloud',
                      label: (
                        <>
                          <SvgIcon d={ic_cloud} size={16} /> {c.engine.cloud}
                        </>
                      ),
                    },
                  ]}
                />
                <p className="text-body-sm text-on-surface-variant">
                  {engine === 'device' ? t.settings.deviceNote : t.settings.cloudNote}
                </p>
              </div>
            )}
            {engine === 'device' && (
              <>
                <div role="radiogroup" aria-label={c.pages.convertLabel} className="flex flex-col gap-2">
                  <SectionLabel>{c.pages.heading}</SectionLabel>
                  {(
                    [
                      {
                        id: 'all',
                        label: count
                          ? fmt(c.pages.allCount, { count: formatNumber(locale, count) })
                          : c.pages.all,
                      },
                      { id: 'range', label: c.pages.custom },
                    ] as const
                  ).map((o) => (
                    <label
                      key={o.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-label-md text-on-surface has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container',
                        scope === o.id ? 'bg-primary-fixed/50' : 'bg-surface-container-low',
                      )}
                    >
                      <input
                        type="radio"
                        name="scope"
                        checked={scope === o.id}
                        onChange={() => setScope(o.id)}
                        className="accent-primary"
                      />
                      {o.label}
                    </label>
                  ))}
                  {scope === 'range' && (
                    <TextSetting
                      label={c.pages.pageRange}
                      value={range}
                      onChange={setRange}
                      placeholder={
                        count > 1
                          ? fmt(t.settings.example, { last: Math.min(3, count), end: count })
                          : c.pages.exampleOne
                      }
                      error={selection.error ?? undefined}
                      hint={
                        selection.pages?.length && !selection.error
                          ? fmt(c.pages.selected, { pages: formatIndices(selection.pages) })
                          : undefined
                      }
                    />
                  )}
                </div>
                <CheckboxSetting
                  checked={includeImages}
                  onChange={setIncludeImages}
                  title={t.settings.images}
                  description={t.settings.imagesHint}
                />
              </>
            )}
          </StudioPanel>
          <div className="flex items-start gap-2 rounded-xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_info} size={18} className="mt-0.5 shrink-0 text-primary" />
            <p>
              {fmtNodes(t.settings.info, {
                ocr: (
                  <Link href="/ocr-pdf" className="font-semibold text-primary underline">
                    {c.ocrPdf}
                  </Link>
                ),
              })}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-8 xl:col-span-9">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label={c.choosePdf}
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : problem ? (
            <ErrorNotice message={problem} />
          ) : (
            <>
              {task.state.status === 'running' && (
                <ProcessingNotice
                  step={task.state.step}
                  onDevice={engine === 'device'}
                  progress={progress}
                  onCancel={task.cancel}
                />
              )}
              {task.state.status === 'error' && <ErrorNotice message={task.state.message} />}
              {task.state.status === 'error' && needsOcr && (
                <Link
                  href="/ocr-pdf"
                  className="self-start rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
                >
                  {c.goToOcr}
                </Link>
              )}
              {done && (
                <ResultCard
                  files={done.files}
                  checksum={done.checksum}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                  checksumNote={done.engine === 'cloud' ? c.engine.convertedOnServer : undefined}
                  extra={
                    scanned.length > 0 ? (
                      <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                        <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                        <span>
                          {fmtNodes(
                            plural(
                              locale,
                              includeImages ? t.result.scannedPictures : t.result.scanned,
                              scanned.length,
                              { pages: formatIndices(scanned) },
                            ),
                            {
                              ocr: (
                                <Link href="/ocr-pdf" className="font-semibold underline">
                                  {c.ocrPdf}
                                </Link>
                              ),
                            },
                          )}
                        </span>
                      </p>
                    ) : undefined
                  }
                />
              )}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <StudioPanel title={t.source.title} icon={ic_description}>
                  <div className="flex max-h-[560px] items-start justify-center overflow-auto rounded-lg bg-surface-container-low p-4">
                    <canvas
                      ref={previewRef}
                      role="img"
                      aria-label={fmt(t.source.alt, { page: 1 })}
                      className="h-auto max-w-full bg-white shadow-md"
                    />
                  </div>
                </StudioPanel>
                <StudioPanel title={t.outline.title} icon={ic_image}>
                  {done?.summary ? (
                    <ol
                      aria-label={t.outline.list}
                      className="flex max-h-[560px] flex-col gap-1 overflow-y-auto"
                    >
                      {done.summary.outline.map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 rounded-lg bg-surface-container-low px-2 py-1.5"
                        >
                          <span className="w-9 shrink-0 rounded bg-surface-container-high px-1 text-center text-[0.625rem] leading-5 font-semibold text-on-surface-variant">
                            {t.outline[KIND_TAG[b.kind]]}
                          </span>
                          <span
                            className={cn(
                              'min-w-0 flex-1 truncate text-body-sm text-on-surface',
                              b.kind.startsWith('heading') && 'font-semibold',
                            )}
                          >
                            {b.kind === 'image' ? t.outline.image : b.text}
                          </span>
                        </li>
                      ))}
                      {done.summary.paragraphs + done.summary.images > done.summary.outline.length && (
                        <li className="px-2 text-label-sm text-on-surface-variant">
                          {fmt(t.outline.more, {
                            count: formatNumber(
                              locale,
                              done.summary.paragraphs + done.summary.images - done.summary.outline.length,
                            ),
                          })}
                        </li>
                      )}
                    </ol>
                  ) : (
                    <p className="text-body-sm text-on-surface-variant">
                      {done?.engine === 'cloud' ? t.outline.server : t.outline.empty}
                    </p>
                  )}
                </StudioPanel>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
