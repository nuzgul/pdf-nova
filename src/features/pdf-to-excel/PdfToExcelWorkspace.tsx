'use client';

import Link from '@/i18n/Link';
import { useMemo, useState } from 'react';
import {
  ic_cloud,
  ic_devices,
  ic_grid_on,
  ic_info,
  ic_table_chart,
  ic_tune,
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
import { columnName } from '@/lib/convert/xlsx';
import { pdfToXlsx, XlsxConversionError, type SheetLayout, type XlsxResult } from '@/lib/convert/pdf-to-xlsx';
import { downloadBlob, outputName, sha256Hex } from '@/lib/files/download';
import { formatIndices, parsePageSelection } from '@/lib/pdf/ranges';
import { baseName, pluralize } from '@/lib/utils/format';

type Scope = 'all' | 'range';
type Engine = 'device' | 'cloud';

interface Outcome {
  files: ResultFile[];
  checksum: string;
  engine: Engine;
  summary?: Omit<XlsxResult, 'bytes'>;
}

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/**
 * PDF to Excel. On this device, text positions are turned into rows and
 * columns (tables) with real numeric cells and written as an XLSX workbook.
 * A configured server provider can be offered as a high-fidelity option.
 */
export default function PdfToExcelWorkspace({ slug, accept, cloudProvider }: WorkspaceProps) {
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
  const [layout, setLayout] = useState<SheetLayout>('per-page');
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
    const name = outputName(baseName(file.file.name), 'xlsx');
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
        return { files: [{ name: outName, blob }], checksum, engine };
      }
      step('Reading the PDF…');
      let result: XlsxResult;
      try {
        result = await pdfToXlsx(file.file, {
          pages: selection.pages,
          layout,
          signal,
          onProgress: (done, total) => {
            setProgress(done / total);
            step(`Reading tables on page ${Math.min(done + 1, total)} of ${total}…`);
          },
        });
      } catch (err) {
        if (err instanceof XlsxConversionError) throw new UserFacingError(err.message);
        throw err;
      }
      const { bytes, ...summary } = result;
      const blob = new Blob([bytes as BlobPart], { type: XLSX_TYPE });
      downloadBlob(blob, name);
      return {
        files: [
          {
            name,
            blob,
            detail: `${pluralize(result.sheets, 'sheet')} • ${pluralize(result.rows, 'row')}`,
          },
        ],
        checksum: await sha256Hex(bytes),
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
  const empty = done?.summary?.emptyPages ?? [];
  const preview = done?.summary?.preview ?? [];
  const width = Math.max(1, ...preview.map((r) => r.length));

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
              <SvgIcon d={ic_table_chart} size={18} /> Convert {pluralize(pageTotal, 'page')} to Excel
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
                  <SectionLabel>Workbook layout</SectionLabel>
                  <Segmented<SheetLayout>
                    label="Workbook layout"
                    value={layout}
                    onChange={setLayout}
                    options={[
                      { value: 'per-page', label: 'Sheet per page' },
                      { value: 'single', label: 'One sheet' },
                    ]}
                  />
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
              Columns are found from how the text lines up, and numbers such as 1,250.00, (300) or 12% become
              real numbers. Merged cells, borders and colours are not copied. Scanned pages need{' '}
              <Link href="/ocr-pdf" className="font-semibold text-primary underline">
                OCR PDF
              </Link>{' '}
              first.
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
              {task.state.status === 'error' && /OCR PDF/.test(task.state.message) && (
                <Link
                  href="/ocr-pdf"
                  className="self-start rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
                >
                  Go to OCR PDF
                </Link>
              )}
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
                    empty.length > 0 ? (
                      <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                        <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                        <span>
                          {empty.length === 1 ? 'Page' : 'Pages'} {formatIndices(empty)} had no selectable
                          text. Run{' '}
                          <Link href="/ocr-pdf" className="font-semibold underline">
                            OCR PDF
                          </Link>{' '}
                          first to include them.
                        </span>
                      </p>
                    ) : undefined
                  }
                />
              )}
              <StudioPanel
                title="Spreadsheet preview"
                icon={ic_grid_on}
                badge={
                  done?.summary ? (
                    <span className="text-label-sm text-on-surface-variant">
                      {pluralize(done.summary.tableRows, 'table row')} split into columns
                    </span>
                  ) : undefined
                }
              >
                {preview.length ? (
                  <div className="max-h-[520px] overflow-auto rounded-lg border border-hairline">
                    <table
                      aria-label="First sheet preview"
                      className="min-w-full border-collapse text-body-sm"
                    >
                      <thead>
                        <tr className="bg-surface-container text-label-sm text-on-surface-variant">
                          <th className="sticky top-0 w-10 border-b border-hairline bg-surface-container px-2 py-1" />
                          {Array.from({ length: width }, (_, i) => (
                            <th
                              key={i}
                              scope="col"
                              className="sticky top-0 border-b border-l border-hairline bg-surface-container px-2 py-1 font-semibold"
                            >
                              {columnName(i)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {preview.map((row, r) => (
                          <tr key={r} className="bg-surface-container-lowest">
                            <th
                              scope="row"
                              className="border-b border-hairline bg-surface-container px-2 py-1 text-label-sm text-on-surface-variant"
                            >
                              {r + 1}
                            </th>
                            {Array.from({ length: width }, (_, c) => (
                              <td
                                key={c}
                                className={`border-b border-l border-hairline px-2 py-1 whitespace-nowrap text-on-surface ${
                                  row.length > 1 && /^-?[\d.,]+%?$/.test(row[c] ?? '')
                                    ? 'text-right tabular-nums'
                                    : ''
                                }`}
                              >
                                {row[c] ?? ''}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-body-sm text-on-surface-variant">
                    {done?.engine === 'cloud'
                      ? 'Converted by the server; open the workbook to review it.'
                      : 'After conversion, the first rows of the workbook are shown here so you can check the columns.'}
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
