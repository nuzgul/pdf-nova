'use client';

import {
  restoreDocumentSession,
  getActiveDocument,
  openActiveDocument,
  closeActiveDocument,
  withDocumentGuard,
  commitActiveDocument,
} from '@/lib/files/document-session';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ic_close,
  ic_content_copy,
  ic_description,
  ic_document_scanner,
  ic_download,
  ic_language,
  ic_picture_as_pdf,
  ic_play_arrow,
  ic_translate,
  ic_tune,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { siteConfig } from '@/config/site';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { Segmented } from '@/features/workspace/Settings';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { prepareImage } from '@/lib/files/images';
import { recordSessionFiles } from '@/lib/files/session-files';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { closePdf, openPdf, renderPage } from '@/lib/pdf/render';
import { createOcrEngine, OCR_LANGUAGES, type OcrLanguage, type OcrPageResult } from '@/lib/ocr/tesseract';
import { cn } from '@/lib/utils/cn';
import { baseName, formatBytes, isImageFile, isPdfFile, pluralize } from '@/lib/utils/format';

/** Render resolution for recognition (scanner standard). */
const OCR_DPI = 300;
/** Longest side cap, to bound memory on very large pages. */
const MAX_SIDE = 4200;
/** Pages with at least this many characters of real text are skipped in "skip" mode. */
const EXISTING_TEXT_CHARS = 40;

type Source = { kind: 'pdf'; file: File; pages: number } | { kind: 'images'; files: File[] };
type PageState =
  | { status: 'pending' }
  | { status: 'skipped' }
  | { status: 'done'; result: OcrPageResult }
  | { status: 'failed' };

interface Outcome {
  pdf: ResultFile;
  checksum: string;
  base: Blob;
  pages: PageState[];
  seconds: number;
}

const confidenceTone = (c: number) =>
  c >= 90
    ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
    : c >= 70
      ? 'bg-amber-100 text-amber-900'
      : 'bg-error-container text-on-error-container';

async function canvasToPng(canvas: HTMLCanvasElement | OffscreenCanvas): Promise<Blob> {
  if ('convertToBlob' in canvas) return canvas.convertToBlob({ type: 'image/png' });
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) throw new Error('encode failed');
  return blob;
}

/** Page preview with recognised word boxes coloured by confidence (Stitch OCR studio). */
function OcrPreview({ file, page, result }: { file: Blob; page: number; result: OcrPageResult | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [aspect, setAspect] = useState(1.414);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const r = await openPdf(file);
      if (!r.ok || cancelled || !canvasRef.current) return;
      const a = await renderPage(r.doc, page + 1, canvasRef.current, 560);
      if (!cancelled) setAspect(a);
    })();
    return () => {
      cancelled = true;
    };
  }, [file, page]);
  return (
    <div
      className="relative mx-auto w-full max-w-[560px] bg-white shadow-md"
      style={{ aspectRatio: `1 / ${aspect}` }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        aria-label={`Page ${page + 1}`}
        role="img"
      />
      {result && (
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 ${result.imageWidth} ${result.imageHeight}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {result.words.map((w, i) => (
            <rect
              key={i}
              x={w.x0}
              y={w.y0}
              width={w.x1 - w.x0}
              height={w.y1 - w.y0}
              fill={w.confidence >= 90 ? '#10b981' : w.confidence >= 70 ? '#f59e0b' : '#ef4444'}
              fillOpacity={0.14}
              stroke={w.confidence >= 90 ? '#059669' : w.confidence >= 70 ? '#d97706' : '#dc2626'}
              strokeOpacity={0.6}
              strokeWidth={Math.max(1, result.imageWidth / 700)}
            >
              <title>{`${w.text} — ${Math.round(w.confidence)}%`}</title>
            </rect>
          ))}
        </svg>
      )}
    </div>
  );
}

/**
 * OCR PDF / Make PDF Searchable — Stitch "OCR Text Extraction Studio".
 * Tesseract (WASM) runs on this device: pages are rendered at 300 DPI,
 * recognised, and Tesseract's own invisible text layer is laid over each
 * original page, so the PDF looks the same but can be searched and copied.
 */
export default function OcrWorkspace({ slug, accept }: WorkspaceProps) {
  const [source, setSource] = useState<Source | null>(null);
  const [rejected, setRejected] = useState<string | null>(null);
  const [languages, setLanguages] = useState<OcrLanguage[]>(['eng']);
  const [mode, setMode] = useState<'skip' | 'all'>('skip');
  const [pages, setPages] = useState<PageState[]>([]);
  const [progress, setProgress] = useState(0);
  const [current, setCurrent] = useState(0);
  const [tab, setTab] = useState<'page' | 'all'>('page');
  const [copied, setCopied] = useState(false);
  const task = useTask<Outcome>();
  const outcome = task.state.status === 'done' ? task.state.result : null;
  const pageCount = source ? (source.kind === 'pdf' ? source.pages : source.files.length) : 0;

  useEffect(() => {
    let active = true;
    void restoreDocumentSession().then(async () => {
      const document = getActiveDocument();
      if (!document) return;
      const result = await openPdf(document.committedDocument);
      if (active && result.ok)
        setSource(
          (current) =>
            current ?? { kind: 'pdf', file: document.committedDocument, pages: result.doc.numPages },
        );
    });
    return () => {
      active = false;
    };
  }, []);

  async function add(list: FileList | File[] | null) {
    const picked = Array.from(list ?? []);
    if (!picked.length) return;
    task.reset();
    setPages([]);
    const max = siteConfig.localMaxFileMb * 1024 * 1024;
    if (picked.some((f) => f.size > max)) {
      setRejected(`Files over ${siteConfig.localMaxFileMb} MB can't be processed in the browser.`);
      return;
    }
    const pdf = picked.find(isPdfFile);
    if (pdf) {
      const r = await openPdf(pdf);
      if (!r.ok) {
        setRejected(
          r.reason === 'encrypted'
            ? 'This PDF is password-protected. Unlock it first.'
            : 'This file could not be read as a PDF.',
        );
        return;
      }
      setRejected(picked.length > 1 ? 'OCR works on one PDF at a time — using the first one.' : null);
      setSource({ kind: 'pdf', file: pdf, pages: r.doc.numPages });
      recordSessionFiles([pdf], 'opened', slug);
      openActiveDocument(pdf, slug);
    } else {
      const images = picked.filter(isImageFile);
      if (!images.length) {
        setRejected('Choose a PDF, or JPG/PNG/WebP images of documents.');
        return;
      }
      setRejected(
        images.length < picked.length
          ? 'Some files were skipped — only PDFs and images are supported.'
          : null,
      );
      setSource({ kind: 'images', files: images });
      recordSessionFiles(images, 'opened', slug);
    }
    setCurrent(0);
  }

  function clear() {
    void closeActiveDocument();
    if (source?.kind === 'pdf') void closePdf(source.file);
    task.reset();
    setSource(null);
    setPages([]);
    setProgress(0);
  }

  async function run() {
    if (!source) return;
    const started = performance.now();
    await task.run(async (step, signal) => {
      if (!languages.length) throw new UserFacingError('Choose at least one language.');
      const total = pageCount;
      const states: PageState[] = Array.from({ length: total }, () => ({ status: 'pending' }));
      setPages([...states]);
      setProgress(0);

      let engine: Awaited<ReturnType<typeof createOcrEngine>> | undefined;
      try {
        // 1. Base PDF: the original, or one page per image.
        let base: Uint8Array;
        if (source.kind === 'pdf') {
          base = await fileBytes(source.file);
        } else {
          step('Preparing images…');
          const prepared = [];
          for (const f of source.files) {
            signal.throwIfAborted();
            const p = await prepareImage(f).catch(() => {
              throw new UserFacingError(`“${f.name}” could not be read. Try re-saving it as JPG or PNG.`);
            });
            prepared.push(p);
          }
          base = await runPdfTask('imagesToPdf', prepared, { pageSize: 'fit' });
        }
        const baseBlob = pdfBlob(base.slice());

        // 2. Engine (downloads the language models on first use, then caches them).
        step('Loading the OCR engine…');
        engine = await createOcrEngine(
          languages,
          (status, p) => {
            if (status.includes('loading') || status.includes('initializ'))
              step(`Loading ${status.replace(/^loading /, '')}… ${Math.round(p * 100)}%`);
          },
          signal,
        );
        const opened = source.kind === 'pdf' ? await openPdf(source.file) : null;
        const layers: { page: number; pdf: Uint8Array }[] = [];
        for (let i = 0; i < total; i++) {
          if (signal.aborted) return undefined as never;
          setCurrent(i);
          // Skip pages that already have a text layer.
          if (opened?.ok && mode === 'skip') {
            const p = await opened.doc.getPage(i + 1);
            const content = await p.getTextContent();
            const chars = content.items.reduce((n, it) => n + ('str' in it ? it.str.trim().length : 0), 0);
            if (chars >= EXISTING_TEXT_CHARS) {
              states[i] = { status: 'skipped' };
              setPages([...states]);
              setProgress((i + 1) / total);
              continue;
            }
          }
          step(`Recognizing page ${i + 1} of ${total}…`);
          let canvas: HTMLCanvasElement;
          if (opened?.ok) {
            const p = await opened.doc.getPage(i + 1);
            const base1 = p.getViewport({ scale: 1 });
            const scale = Math.min(OCR_DPI / 72, MAX_SIDE / Math.max(base1.width, base1.height));
            const vp = p.getViewport({ scale });
            canvas = document.createElement('canvas');
            canvas.width = Math.floor(vp.width);
            canvas.height = Math.floor(vp.height);
            await p.render({ canvas, viewport: vp }).promise;
            p.cleanup();
          } else {
            const bmp = await createImageBitmap(source.kind === 'images' ? source.files[i] : source.file);
            const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
            canvas = document.createElement('canvas');
            canvas.width = Math.round(bmp.width * scale);
            canvas.height = Math.round(bmp.height * scale);
            const ctx = canvas.getContext('2d')!;
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
            bmp.close();
          }
          const png = await canvasToPng(canvas);
          const { width, height } = canvas;
          canvas.width = canvas.height = 0;
          try {
            const result = await engine.recognize(png, width, height, OCR_DPI);
            states[i] = { status: 'done', result };
            if (result.words.length) layers.push({ page: i, pdf: result.textLayer });
          } catch {
            if (signal.aborted) return undefined as never;
            states[i] = { status: 'failed' };
          }
          setPages([...states]);
          setProgress((i + 1) / total);
        }

        const recognised = states.filter((s) => s.status === 'done').length;
        const skipped = states.filter((s) => s.status === 'skipped').length;
        if (!recognised && skipped === total) {
          throw new UserFacingError(
            'Every page already has text, so there was nothing to recognise. Choose “OCR every page” to redo it.',
          );
        }
        if (!layers.length) {
          throw new UserFacingError(
            'No text could be recognised. Check the language selection, and that pages are upright and not too blurry.',
          );
        }
        step('Adding the searchable text layer…');
        const out = await runPdfTask('ocrLayers', base, layers);
        const checksum = await sha256Hex(out);
        const name =
          source.kind === 'pdf'
            ? outputName(`${baseName(source.file.name)}_ocr`, 'pdf')
            : outputName(`${baseName(source.files[0].name)}_ocr`, 'pdf');
        const pdf = { name, blob: pdfBlob(out), detail: `${pluralize(recognised, 'page')} recognised` };
        if (signal.aborted) return undefined as never;
        await commitActiveDocument(new File([pdf.blob], pdf.name, { type: 'application/pdf' }), slug);
        if (!signal.aborted) downloadBlob(pdf.blob, pdf.name);
        return {
          pdf,
          checksum,
          base: baseBlob,
          pages: states,
          seconds: (performance.now() - started) / 1000,
        };
      } finally {
        void engine?.terminate();
      }
    });
  }

  const results = outcome?.pages ?? pages;
  const currentResult =
    results[current]?.status === 'done' ? (results[current] as { result: OcrPageResult }).result : null;
  const allText = useMemo(
    () =>
      (outcome?.pages ?? [])
        .map((p, i) => (p.status === 'done' ? `--- Page ${i + 1} ---\n${p.result.text.trim()}` : null))
        .filter(Boolean)
        .join('\n\n'),
    [outcome],
  );
  const shownText = tab === 'all' ? allText : (currentResult?.text.trim() ?? '');
  const stats = useMemo(() => {
    const done = results.filter((p): p is { status: 'done'; result: OcrPageResult } => p.status === 'done');
    const words = done.reduce((n, p) => n + p.result.words.length, 0);
    const conf = words
      ? done.reduce((n, p) => n + p.result.confidence * p.result.words.length, 0) / words
      : 0;
    return { pages: done.length, words, conf };
  }, [results]);

  const settings = (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <div className="flex flex-col gap-1 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
        <SectionLabel>Recognition engine</SectionLabel>
        <p className="text-title-sm text-on-surface">Tesseract (LSTM) on this device</p>
        <p className="text-body-sm text-on-surface-variant">
          Pages are rendered at {OCR_DPI} DPI; nothing is uploaded.
        </p>
      </div>
      <fieldset className="flex flex-col gap-1.5 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
        <legend className="sr-only">Document languages</legend>
        <span className="flex items-center gap-1.5">
          <SvgIcon d={ic_language} size={16} className="text-primary" />
          <SectionLabel>Document languages (up to 3)</SectionLabel>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(OCR_LANGUAGES) as OcrLanguage[]).map((code) => {
            const on = languages.includes(code);
            return (
              <button
                key={code}
                type="button"
                aria-pressed={on}
                disabled={task.running || (!on && languages.length >= 3)}
                onClick={() =>
                  setLanguages((l) => (on ? (l.length > 1 ? l.filter((x) => x !== code) : l) : [...l, code]))
                }
                className={cn(
                  'rounded-lg px-2.5 py-1 text-label-md transition-colors disabled:opacity-40',
                  on
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
                )}
              >
                {OCR_LANGUAGES[code]}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
        <span className="flex items-center gap-1.5">
          <SvgIcon d={ic_tune} size={16} className="text-primary" />
          <SectionLabel>Pages to recognise</SectionLabel>
        </span>
        <Segmented
          label="Pages to recognise"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'skip', label: 'Skip pages with text' },
            { value: 'all', label: 'OCR every page' },
          ]}
        />
      </div>
    </div>
  );

  if (!source) {
    return (
      <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
        <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
          <AddFilesZone
            variant="hero"
            accept={accept}
            multiple
            onFiles={(l) => void add(l)}
            label="Choose a scanned PDF or images"
            hint={`PDF, JPG, PNG or WebP up to ${siteConfig.localMaxFileMb} MB — recognised on your device`}
          />
          {rejected && (
            <div className="mt-3">
              <ErrorNotice message={rejected} onDismiss={() => setRejected(null)} />
            </div>
          )}
        </div>
        <div className="mt-3">{settings}</div>
      </div>
    );
  }

  const previewFile = outcome?.base ?? (source.kind === 'pdf' ? source.file : null);
  const sourceName = source.kind === 'pdf' ? source.file.name : pluralize(source.files.length, 'image');
  const sourceSize = source.kind === 'pdf' ? source.file.size : source.files.reduce((n, f) => n + f.size, 0);

  return (
    <div className="mx-auto flex max-w-[1720px] flex-col gap-4 px-4 py-4 sm:px-6">
      {/* Header card */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm md:flex-row md:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
            <SvgIcon d={ic_document_scanner} size={26} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-title-md text-on-surface" title={sourceName}>
              {sourceName}
            </p>
            <p className="text-label-sm text-on-surface-variant">
              {pluralize(pageCount, 'page')} • {formatBytes(sourceSize)}
              {stats.pages > 0 &&
                ` • ${stats.words.toLocaleString('en-US')} words • ${Math.round(stats.conf)}% average confidence`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => withDocumentGuard(clear, true)}
            aria-label="Close Document"
            className="flex items-center gap-1 rounded-lg p-1.5 text-label-sm text-on-surface-variant hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_close} size={18} />
            <span>Close Document</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {outcome && (
            <button
              type="button"
              onClick={() =>
                navigator.clipboard?.writeText(allText).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                })
              }
              className="flex items-center gap-1.5 rounded-xl bg-surface-container-low px-4 py-2.5 text-label-md font-semibold text-primary hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_content_copy} size={18} /> {copied ? 'Copied' : 'Copy all text'}
            </button>
          )}
          <button
            type="button"
            onClick={() => void run()}
            disabled={task.running}
            className="flex items-center gap-1.5 rounded-xl bg-primary-container px-4 py-2.5 text-title-sm text-on-primary shadow-md hover:bg-secondary-container disabled:opacity-50"
          >
            <SvgIcon d={ic_play_arrow} size={20} />
            {outcome ? 'Run OCR again' : `Run OCR (${pluralize(pageCount, 'page')})`}
          </button>
        </div>
      </div>

      {settings}

      {rejected && <ErrorNotice message={rejected} onDismiss={() => setRejected(null)} />}
      {task.state.status === 'running' && (
        <ProcessingNotice step={task.state.step} progress={progress} onCancel={task.cancel} />
      )}
      {task.state.status === 'error' && <ErrorNotice message={task.state.message} onDismiss={task.reset} />}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <aside className="lg:col-span-2" aria-label="Pages">
          <StudioPanel title="Pages">
            <ul className="flex max-h-[70vh] flex-row gap-2 overflow-auto lg:flex-col">
              {Array.from({ length: pageCount }, (_, i) => {
                const st = results[i];
                return (
                  <li key={i} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setCurrent(i)}
                      aria-current={i === current ? 'page' : undefined}
                      className={cn(
                        'flex w-28 items-center justify-between gap-1 rounded-lg px-2 py-2 text-label-md lg:w-full',
                        i === current
                          ? 'bg-primary-fixed/60 font-semibold text-primary'
                          : 'hover:bg-surface-container-low',
                      )}
                    >
                      Page {i + 1}
                      {st?.status === 'done' && (
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 text-[10px] font-semibold',
                            confidenceTone(st.result.confidence),
                          )}
                        >
                          {st.result.words.length ? `${Math.round(st.result.confidence)}%` : 'no text'}
                        </span>
                      )}
                      {st?.status === 'skipped' && (
                        <span className="text-[10px] text-on-surface-variant">has text</span>
                      )}
                      {st?.status === 'failed' && <span className="text-[10px] text-error">failed</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </StudioPanel>
        </aside>

        <div className="lg:col-span-5">
          <StudioPanel title={`Page ${current + 1}`} icon={ic_description}>
            {previewFile ? (
              <OcrPreview file={previewFile} page={current} result={currentResult} />
            ) : (
              <p className="rounded-xl bg-surface-container-low p-8 text-center text-body-sm text-on-surface-variant">
                The preview appears when recognition starts.
              </p>
            )}
            <p className="flex flex-wrap gap-3 text-[11px] text-on-surface-variant">
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/40" /> ≥ 90% confident
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/40" /> 70–90%
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-red-500/40" /> &lt; 70% — check
              </span>
            </p>
          </StudioPanel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <StudioPanel title="Recognised text" icon={ic_translate}>
            <div
              role="group"
              aria-label="Text scope"
              className="flex gap-1 rounded-lg bg-surface-container-low p-1"
            >
              {(['page', 'all'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tab === t}
                  onClick={() => setTab(t)}
                  className={cn(
                    'flex-1 rounded-md py-1.5 text-label-md',
                    tab === t
                      ? 'bg-surface-container-lowest font-semibold text-primary shadow-sm'
                      : 'text-on-surface-variant',
                  )}
                >
                  {t === 'page' ? `Page ${current + 1}` : 'All pages'}
                </button>
              ))}
            </div>
            <label htmlFor="ocr-text" className="sr-only">
              Recognised text
            </label>
            <textarea
              id="ocr-text"
              readOnly
              value={shownText}
              dir="auto"
              placeholder={
                results[current]?.status === 'skipped'
                  ? 'This page already has text.'
                  : 'Run OCR to see the text here.'
              }
              className="h-80 w-full resize-y rounded-lg bg-surface-container-low p-3 font-mono text-body-sm text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
            {outcome && (
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    new Blob([allText], { type: 'text/plain;charset=utf-8' }),
                    outputName(`${baseName(outcome.pdf.name).replace(/_ocr$/, '')}_text`, 'txt'),
                  )
                }
                className="flex items-center justify-center gap-1.5 rounded-xl bg-surface-container-low px-4 py-2.5 text-label-md font-semibold text-primary hover:bg-surface-container-high"
              >
                <SvgIcon d={ic_download} size={18} /> Download text (.txt)
              </button>
            )}
          </StudioPanel>
          {outcome && (
            <StudioPanel title="Searchable PDF" icon={ic_picture_as_pdf}>
              <ResultCard
                title="Your searchable PDF is ready"
                files={[outcome.pdf]}
                checksum={outcome.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={clear}
                extra={
                  <p className="text-label-sm text-on-surface-variant">
                    {stats.words.toLocaleString('en-US')} words in {outcome.seconds.toFixed(1)} s. Pages look
                    the same; the text can now be searched, selected and copied.
                  </p>
                }
              />
            </StudioPanel>
          )}
        </div>
      </div>
    </div>
  );
}
