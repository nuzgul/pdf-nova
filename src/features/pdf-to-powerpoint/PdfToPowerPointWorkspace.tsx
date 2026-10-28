'use client';

import Link from '@/i18n/Link';
import { useMemo, useState } from 'react';
import {
  ic_cloud,
  ic_devices,
  ic_image,
  ic_info,
  ic_slideshow,
  ic_text_fields,
  ic_tune,
  ic_view_agenda,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { postForFile } from '@/features/cloud/api-client';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { Segmented, TextSetting } from '@/features/workspace/Settings';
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
import en from '@/i18n/messages/en/workspaces/pdf-to-powerpoint';
import { fmtNodes } from '@/i18n/nodes';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { pdfToPptx, PptxConversionError, type PptxResult, type SlideMode } from '@/lib/convert/pdf-to-pptx';
import { downloadBlob, outputName, sha256Hex } from '@/lib/files/download';
import { formatIndices, parsePageSelection, type PageRangeError } from '@/lib/pdf/ranges';
import { baseName } from '@/lib/utils/format';

type Scope = 'all' | 'range';
type Engine = 'device' | 'cloud';

interface Outcome {
  files: ResultFile[];
  checksum: string;
  engine: Engine;
  mode: SlideMode;
  summary?: Omit<PptxResult, 'bytes'>;
}

const PPTX_TYPE = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

/**
 * PDF to PowerPoint. On this device each page becomes a slide: the text is
 * lifted off a picture of the page and put back as editable text boxes, or
 * the page is kept as an exact picture. A configured server provider can be
 * offered as a high-fidelity option.
 */
export default function PdfToPowerPointWorkspace({ slug, accept, cloudProvider }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('pdf-to-powerpoint', en);
  const c = useWorkspaceMessages('pdf-convert', enConvert);
  const errors = useScopedMessages('errors');
  const inches = (pt: number) => `${formatNumber(locale, +(pt / 72).toFixed(2))}″`;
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
  const [mode, setMode] = useState<SlideMode>('editable');
  const [engine, setEngine] = useState<Engine>('device');
  const [progress, setProgress] = useState<number | undefined>(undefined);
  const task = useTask<Outcome>();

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
    const name = outputName(baseName(file.file.name), 'pptx');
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
        return { files: [{ name: outName, blob }], checksum, engine, mode };
      }
      step(c.steps.readingPdf);
      let result: PptxResult;
      try {
        result = await pdfToPptx(file.file, {
          pages: selection.pages,
          mode,
          signal,
          onProgress: (done, total) => {
            setProgress(done / total);
            step(
              fmt(t.steps.building, {
                slide: formatNumber(locale, Math.min(done + 1, total)),
                total: formatNumber(locale, total),
              }),
            );
          },
        });
      } catch (err) {
        if (err instanceof PptxConversionError)
          throw new UserFacingError(
            { UNREADABLE: c.unreadable, OUTPUT_INVALID: t.errors.outputInvalid }[err.code],
          );
        throw err;
      }
      const { bytes, ...summary } = result;
      const blob = new Blob([bytes as BlobPart], { type: PPTX_TYPE });
      downloadBlob(blob, name);
      return {
        files: [
          {
            name,
            blob,
            detail:
              mode === 'editable'
                ? fmt(t.result.detail, {
                    slides: plural(locale, t.result.slides, result.slides),
                    textBoxes: plural(locale, t.result.textBoxes, result.textBoxes),
                  })
                : plural(locale, t.result.slides, result.slides),
          },
        ],
        checksum: await sha256Hex(bytes),
        engine,
        mode,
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
  const imageOnly = done?.mode === 'editable' ? (done.summary?.imageOnlyPages ?? []) : [];
  const outline = done?.summary?.outline ?? [];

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
              <SvgIcon d={ic_slideshow} size={18} />{' '}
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
              </div>
            )}
            {engine === 'device' && (
              <>
                <div className="flex flex-col gap-2">
                  <SectionLabel>{t.settings.slides}</SectionLabel>
                  <Segmented<SlideMode>
                    label={t.settings.content}
                    value={mode}
                    onChange={setMode}
                    options={[
                      {
                        value: 'editable',
                        label: (
                          <>
                            <SvgIcon d={ic_text_fields} size={16} /> {t.settings.editable}
                          </>
                        ),
                      },
                      {
                        value: 'image',
                        label: (
                          <>
                            <SvgIcon d={ic_image} size={16} /> {t.settings.exact}
                          </>
                        ),
                      },
                    ]}
                  />
                  <p className="text-body-sm text-on-surface-variant">
                    {mode === 'editable' ? t.settings.editableHint : t.settings.exactHint}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <SectionLabel>{c.pages.heading}</SectionLabel>
                  <Segmented<Scope>
                    label={c.pages.convertLabel}
                    value={scope}
                    onChange={setScope}
                    options={[
                      {
                        value: 'all',
                        label: count
                          ? fmt(c.pages.allCount, { count: formatNumber(locale, count) })
                          : c.pages.all,
                      },
                      { value: 'range', label: c.pages.custom },
                    ]}
                  />
                  {scope === 'range' && (
                    <TextSetting
                      label={c.pages.pageRange}
                      value={range}
                      onChange={setRange}
                      placeholder={
                        count > 1 ? fmt(c.pages.example, { last: Math.min(3, count) }) : c.pages.exampleOne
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
              {done && (
                <ResultCard
                  files={done.files}
                  checksum={done.checksum}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                  checksumNote={done.engine === 'cloud' ? c.engine.convertedOnServer : undefined}
                  extra={
                    imageOnly.length > 0 ? (
                      <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                        <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                        <span>
                          {fmtNodes(
                            plural(locale, t.result.imageOnly, imageOnly.length, {
                              pages: formatIndices(imageOnly),
                            }),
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
              <StudioPanel
                title={t.outline.title}
                icon={ic_view_agenda}
                badge={
                  done?.summary ? (
                    <span className="text-label-sm text-on-surface-variant">
                      {fmt(t.outline.size, {
                        width: inches(done.summary.width),
                        height: inches(done.summary.height),
                      })}
                    </span>
                  ) : undefined
                }
              >
                {outline.length && done?.mode === 'editable' ? (
                  <ol aria-label={t.outline.title} className="flex flex-col gap-3">
                    {outline.map((s) => (
                      <li key={s.slide} className="rounded-lg border border-hairline p-3">
                        <p className="text-label-sm font-semibold text-on-surface-variant">
                          {fmt(t.outline.slide, { slide: s.slide })}
                        </p>
                        {s.texts.length ? (
                          <ul className="mt-1 flex flex-col gap-0.5 text-body-sm text-on-surface">
                            {s.texts.map((text, i) => (
                              <li key={i} className="truncate">
                                {text}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-1 text-body-sm text-on-surface-variant">{t.outline.pictureOnly}</p>
                        )}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-body-sm text-on-surface-variant">
                    {done?.engine === 'cloud'
                      ? t.outline.server
                      : done
                        ? t.outline.exactDone
                        : t.outline.empty}
                  </p>
                )}
              </StudioPanel>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
