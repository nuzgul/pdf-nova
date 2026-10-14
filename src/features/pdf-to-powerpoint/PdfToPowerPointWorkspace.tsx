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
import { pdfToPptx, PptxConversionError, type PptxResult, type SlideMode } from '@/lib/convert/pdf-to-pptx';
import { downloadBlob, outputName, sha256Hex } from '@/lib/files/download';
import { formatIndices, parsePageSelection } from '@/lib/pdf/ranges';
import { baseName, pluralize } from '@/lib/utils/format';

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

const inches = (pt: number) => `${+(pt / 72).toFixed(2)}″`;

/**
 * PDF to PowerPoint. On this device each page becomes a slide: the text is
 * lifted off a picture of the page and put back as editable text boxes, or
 * the page is kept as an exact picture. A configured server provider can be
 * offered as a high-fidelity option.
 */
export default function PdfToPowerPointWorkspace({ slug, accept, cloudProvider }: WorkspaceProps) {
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
      return { pages: [], error: (err as Error).message };
    }
  }, [scope, range, count]);
  const pageTotal = selection.pages ? selection.pages.length : count;
  const canRun = Boolean(file && !problem && count > 0 && pageTotal > 0 && !selection.error);

  async function convert() {
    if (!file) return;
    setProgress(undefined);
    const name = outputName(baseName(file.file.name), 'pptx');
    await task.run(async (step, signal) => {
      if (engine === 'cloud') {
        step('Uploading and converting…');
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
      step('Reading the PDF…');
      let result: PptxResult;
      try {
        result = await pdfToPptx(file.file, {
          pages: selection.pages,
          mode,
          signal,
          onProgress: (done, total) => {
            setProgress(done / total);
            step(`Building slide ${Math.min(done + 1, total)} of ${total}…`);
          },
        });
      } catch (err) {
        if (err instanceof PptxConversionError) throw new UserFacingError(err.message);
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
                ? `${pluralize(result.slides, 'slide')} • ${pluralize(result.textBoxes, 'text box', 'text boxes')}`
                : pluralize(result.slides, 'slide'),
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
          <div className="max-w-xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          {count > 0 && (
            <button
              type="button"
              onClick={convert}
              disabled={!canRun || task.running}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary disabled:opacity-50"
            >
              <SvgIcon d={ic_slideshow} size={18} /> Convert {pluralize(pageTotal, 'page')} to PowerPoint
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          <StudioPanel title="Conversion settings" icon={ic_tune}>
            {cloudProvider && (
              <div className="flex flex-col gap-2">
                <SectionLabel>Engine</SectionLabel>
                <Segmented<Engine>
                  label="Conversion engine"
                  value={engine}
                  onChange={setEngine}
                  options={[
                    {
                      value: 'device',
                      label: (
                        <>
                          <SvgIcon d={ic_devices} size={16} /> This device
                        </>
                      ),
                    },
                    {
                      value: 'cloud',
                      label: (
                        <>
                          <SvgIcon d={ic_cloud} size={16} /> High fidelity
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
                  <SectionLabel>Slides</SectionLabel>
                  <Segmented<SlideMode>
                    label="Slide content"
                    value={mode}
                    onChange={setMode}
                    options={[
                      {
                        value: 'editable',
                        label: (
                          <>
                            <SvgIcon d={ic_text_fields} size={16} /> Editable text
                          </>
                        ),
                      },
                      {
                        value: 'image',
                        label: (
                          <>
                            <SvgIcon d={ic_image} size={16} /> Exact look
                          </>
                        ),
                      },
                    ]}
                  />
                  <p className="text-body-sm text-on-surface-variant">
                    {mode === 'editable'
                      ? 'Text becomes text boxes you can edit, in the original size, weight and colour. Pictures, shapes and backgrounds stay as one picture behind them.'
                      : 'Each page becomes a picture on its slide. It looks exactly like the PDF but the text cannot be edited.'}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <SectionLabel>Pages</SectionLabel>
                  <Segmented<Scope>
                    label="Pages to convert"
                    value={scope}
                    onChange={setScope}
                    options={[
                      { value: 'all', label: `All pages${count ? ` (${count})` : ''}` },
                      { value: 'range', label: 'Custom range' },
                    ]}
                  />
                  {scope === 'range' && (
                    <TextSetting
                      label="Page range"
                      value={range}
                      onChange={setRange}
                      placeholder={count > 1 ? `e.g. 1-${Math.min(3, count)}` : 'e.g. 1'}
                      error={selection.error ?? undefined}
                      hint={
                        selection.pages?.length && !selection.error
                          ? `Pages ${formatIndices(selection.pages)}`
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
              Slides take the size of the first page. Fonts the PDF embeds are replaced by the closest font
              installed with PowerPoint, so line widths can differ slightly. Charts and tables are not rebuilt
              as PowerPoint objects. Scanned pages need{' '}
              <Link href="/ocr-pdf" className="font-semibold text-primary underline">
                OCR PDF
              </Link>{' '}
              before their text can be edited.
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
                label="Choose a PDF"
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
                  checksumNote={
                    done.engine === 'cloud'
                      ? 'Converted on our server. The upload is deleted after conversion.'
                      : undefined
                  }
                  extra={
                    imageOnly.length > 0 ? (
                      <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                        <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                        <span>
                          {imageOnly.length === 1 ? 'Page' : 'Pages'} {formatIndices(imageOnly)} had no
                          editable text and {imageOnly.length === 1 ? 'is' : 'are'} kept as{' '}
                          {imageOnly.length === 1 ? 'a picture' : 'pictures'}. For scans, run{' '}
                          <Link href="/ocr-pdf" className="font-semibold underline">
                            OCR PDF
                          </Link>{' '}
                          first.
                        </span>
                      </p>
                    ) : undefined
                  }
                />
              )}
              <StudioPanel
                title="Slide outline"
                icon={ic_view_agenda}
                badge={
                  done?.summary ? (
                    <span className="text-label-sm text-on-surface-variant">
                      {inches(done.summary.width)} × {inches(done.summary.height)} slides
                    </span>
                  ) : undefined
                }
              >
                {outline.length && done?.mode === 'editable' ? (
                  <ol aria-label="Slide outline" className="flex flex-col gap-3">
                    {outline.map((s) => (
                      <li key={s.slide} className="rounded-lg border border-hairline p-3">
                        <p className="text-label-sm font-semibold text-on-surface-variant">Slide {s.slide}</p>
                        {s.texts.length ? (
                          <ul className="mt-1 flex flex-col gap-0.5 text-body-sm text-on-surface">
                            {s.texts.map((t, i) => (
                              <li key={i} className="truncate">
                                {t}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-1 text-body-sm text-on-surface-variant">Picture only</p>
                        )}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-body-sm text-on-surface-variant">
                    {done?.engine === 'cloud'
                      ? 'Converted by the server; open the presentation to review it.'
                      : done
                        ? 'Every slide is a picture of its page.'
                        : 'After conversion, the text boxes on the first slides are listed here so you can check them.'}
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
