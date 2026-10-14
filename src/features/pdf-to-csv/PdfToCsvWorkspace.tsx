'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ic_download,
  ic_folder_zip,
  ic_grid_on,
  ic_info,
  ic_table_chart,
  ic_tune,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { CheckboxSetting, SelectSetting, Segmented } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { csvBytes, csvCell, DEFAULT_CSV_OPTIONS, type CsvOptions } from '@/lib/convert/csv';
import { analyzePdfForCsv, type CsvAnalysis } from '@/lib/convert/pdf-to-csv';
import { downloadBlob, outputName, zipFiles } from '@/lib/files/download';
import { formatIndices } from '@/lib/pdf/ranges';
import { cn } from '@/lib/utils/cn';
import { baseName, pluralize } from '@/lib/utils/format';

type Mode = 'table' | 'page';

interface Item {
  id: string;
  label: string;
  detail: string;
  rows: string[][];
  fileName: string;
}

const PREVIEW_ROWS = 60;

/**
 * PDF to CSV for tables and receipts. The text positions of each page are turned into rows and columns
 * (the same detection as PDF to Excel); each table, or each page, can be saved as its own CSV file.
 */
export default function PdfToCsvWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const problem = fileProblem(file);
  const [analysis, setAnalysis] = useState<CsvAnalysis | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<Mode>('table');
  const [options, setOptions] = useState<CsvOptions>(DEFAULT_CSV_OPTIONS);
  const [unselected, setUnselected] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    const abort = new AbortController();
    analyzePdfForCsv(file.file, {
      signal: abort.signal,
      onProgress: (done, total) => !abort.signal.aborted && setProgress({ done, total }),
    })
      .then((result) => {
        if (abort.signal.aborted) return;
        setAnalysis(result);
        setActiveId(null);
        setUnselected(new Set());
      })
      .catch(() => !abort.signal.aborted && setFailed(true));
    return () => abort.abort();
  }, [file]);

  const base = file ? baseName(file.file.name) : 'document';
  const items = useMemo<Item[]>(() => {
    if (!analysis) return [];
    return mode === 'table'
      ? analysis.tables.map((t) => ({
          id: t.id,
          label: `Page ${t.page}, table ${t.index}`,
          detail: `${pluralize(t.rows.length, 'row')} × ${pluralize(t.columns, 'column')}`,
          rows: t.rows,
          fileName: outputName(`${base}_page-${t.page}_table-${t.index}`, 'csv'),
        }))
      : analysis.pages.map((p) => ({
          id: p.id,
          label: `Page ${p.page}`,
          detail: pluralize(p.rows.length, 'line'),
          rows: p.rows,
          fileName: outputName(`${base}_page-${p.page}`, 'csv'),
        }));
  }, [analysis, mode, base]);

  const chosen = items.filter((i) => !unselected.has(i.id));
  const active = items.find((i) => i.id === activeId) ?? items[0];
  const set = <K extends keyof CsvOptions>(key: K, value: CsvOptions[K]) =>
    setOptions((o) => ({ ...o, [key]: value }));

  /** The rows of the open item as they will be written, for the preview. */
  const preview = useMemo(
    () =>
      active
        ? active.rows
            .slice(0, PREVIEW_ROWS)
            .map((row) => row.map((cell) => csvCell(cell, options, row.length > 1)))
        : [],
    [active, options],
  );
  const width = Math.max(1, ...preview.map((r) => r.length));

  async function download(list: Item[]) {
    if (!list.length) return;
    const entries = list.map((i) => ({ name: i.fileName, bytes: csvBytes(i.rows, options) }));
    if (entries.length === 1) {
      downloadBlob(
        new Blob([entries[0].bytes as BlobPart], { type: 'text/csv;charset=utf-8' }),
        entries[0].name,
      );
      return;
    }
    downloadBlob(await zipFiles(entries), outputName(`${base}_csv`, 'zip'));
  }

  function toggle(id: string) {
    setUnselected((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function reset() {
    clear();
    setAnalysis(null);
    setProgress(null);
    setFailed(false);
    setActiveId(null);
  }

  const noText = analysis !== null && analysis.pages.length === 0;

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 max-w-xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          <StudioPanel title="CSV settings" icon={ic_tune}>
            <div className="flex flex-col gap-2">
              <SectionLabel>One CSV file per</SectionLabel>
              <Segmented<Mode>
                label="One CSV file per"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'table', label: 'Table' },
                  { value: 'page', label: 'Page' },
                ]}
              />
              <p className="text-body-sm text-on-surface-variant">
                {mode === 'table'
                  ? 'Only the detected tables are exported; text around them is left out.'
                  : 'Every line of the page is exported, tables in columns and other text in the first column.'}
              </p>
            </div>
            <SelectSetting<CsvOptions['delimiter']>
              label="Delimiter"
              value={options.delimiter}
              onChange={(v) => setOptions((o) => ({ ...o, delimiter: v, decimal: v === ';' ? ',' : '.' }))}
              options={[
                { value: ',', label: 'Comma ( , )' },
                { value: ';', label: 'Semicolon ( ; )' },
              ]}
            />
            <CheckboxSetting
              checked={options.bom}
              onChange={(v) => set('bom', v)}
              title="UTF-8 byte order mark"
              description="Lets Excel show accented and non-Latin letters correctly. Turn off for tools that dislike it."
            />
            <CheckboxSetting
              checked={options.numbers}
              onChange={(v) => set('numbers', v)}
              title="Write numbers as plain numbers"
              description="1,250.00 becomes 1250, (84.20) becomes -84.2 and $1,200 becomes 1200 in table rows. Turn off to keep the text as printed."
            />
            {options.numbers && (
              <SelectSetting<CsvOptions['decimal']>
                label="Decimal mark"
                value={options.decimal}
                onChange={(v) => set('decimal', v)}
                options={[
                  { value: '.', label: 'Point ( 1250.5 )' },
                  { value: ',', label: 'Comma ( 1250,5 )' },
                ]}
              />
            )}
          </StudioPanel>
          <div className="flex items-start gap-2 rounded-xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_info} size={18} className="mt-0.5 shrink-0 text-primary" />
            <p>
              Columns are found from how the text lines up. Cells that start with = + - or @ and are not
              numbers get a leading apostrophe so spreadsheets do not run them as formulas. Scanned pages need{' '}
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
          ) : failed ? (
            <ErrorNotice message="The tables could not be read from this PDF." />
          ) : !analysis ? (
            <ProcessingNotice
              step={progress ? `Reading page ${progress.done} of ${progress.total}…` : 'Opening PDF…'}
            />
          ) : noText ? (
            <div className="flex flex-col items-start gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
              <p className="text-title-sm text-on-surface">No text found</p>
              <p className="text-body-md text-on-surface-variant">
                This PDF looks like a scan or a photo — its pages are images. Run OCR PDF first so the numbers
                can be read, then open the result here.
              </p>
              <Link
                href="/ocr-pdf"
                className="rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
              >
                Go to OCR PDF
              </Link>
            </div>
          ) : (
            <>
              {analysis.emptyPages.length > 0 && (
                <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                  <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                  <span>
                    {analysis.emptyPages.length === 1 ? 'Page' : 'Pages'}{' '}
                    {formatIndices(analysis.emptyPages.map((p) => p - 1))} had no selectable text.{' '}
                    <Link href="/ocr-pdf" className="font-semibold underline">
                      Run OCR PDF
                    </Link>{' '}
                    to include them.
                  </span>
                </p>
              )}
              {items.length === 0 ? (
                <div className="flex flex-col items-start gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <p className="text-title-sm text-on-surface">No tables found</p>
                  <p className="text-body-md text-on-surface-variant">
                    No lines with two or more aligned columns were detected. Choose “Page” to export every
                    line of each page instead.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMode('page')}
                    className="rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
                  >
                    One CSV per page
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
                  <StudioPanel
                    title={mode === 'table' ? 'Tables found' : 'Pages'}
                    icon={ic_table_chart}
                    className="xl:col-span-4"
                    badge={
                      <span className="text-label-sm text-on-surface-variant">
                        {chosen.length} of {items.length} selected
                      </span>
                    }
                  >
                    <ul className="flex max-h-[420px] flex-col gap-1.5 overflow-y-auto pr-1">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className={cn(
                            'flex items-center gap-2 rounded-lg p-2',
                            item.id === active?.id ? 'bg-primary-fixed/50' : 'bg-surface-container-low',
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={!unselected.has(item.id)}
                            onChange={() => toggle(item.id)}
                            aria-label={`Include ${item.label}`}
                            className="h-4 w-4 shrink-0 accent-primary"
                          />
                          <button
                            type="button"
                            onClick={() => setActiveId(item.id)}
                            aria-pressed={item.id === active?.id}
                            className="min-w-0 flex-1 text-left"
                          >
                            <span className="block truncate text-label-md font-semibold text-on-surface">
                              {item.label}
                            </span>
                            <span className="block text-label-sm text-on-surface-variant">{item.detail}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void download([item])}
                            aria-label={`Download ${item.fileName}`}
                            className="shrink-0 rounded-lg p-1.5 text-primary hover:bg-surface-container-high"
                          >
                            <SvgIcon d={ic_download} size={18} />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => void download(chosen)}
                      disabled={!chosen.length}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-primary disabled:opacity-50"
                    >
                      <SvgIcon d={chosen.length > 1 ? ic_folder_zip : ic_download} size={20} />
                      {chosen.length > 1 ? `Download ${chosen.length} CSV files (ZIP)` : 'Download CSV'}
                    </button>
                  </StudioPanel>
                  <StudioPanel
                    title="CSV preview"
                    icon={ic_grid_on}
                    className="xl:col-span-8"
                    badge={
                      active ? (
                        <span className="text-label-sm text-on-surface-variant">
                          {active.label} • {active.fileName}
                        </span>
                      ) : undefined
                    }
                  >
                    <div className="max-h-[520px] overflow-auto rounded-lg border border-hairline">
                      <table aria-label="CSV preview" className="min-w-full border-collapse text-body-sm">
                        <tbody>
                          {preview.map((row, r) => (
                            <tr key={r} className="bg-surface-container-lowest">
                              {Array.from({ length: width }, (_, c) => (
                                <td
                                  key={c}
                                  className="border-b border-l border-hairline px-2 py-1 whitespace-nowrap text-on-surface first:border-l-0"
                                >
                                  {row[c] ?? ''}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {active && active.rows.length > PREVIEW_ROWS && (
                      <p className="text-label-sm text-on-surface-variant">
                        Showing the first {PREVIEW_ROWS} of {pluralize(active.rows.length, 'row')}; the file
                        has all of them.
                      </p>
                    )}
                  </StudioPanel>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
