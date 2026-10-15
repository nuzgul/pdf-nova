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
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { formatNumber, intlLocale, plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/ocr';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { prepareImage } from '@/lib/files/images';
import { recordSessionFiles } from '@/lib/files/session-files';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { closePdf, openPdf, renderPage } from '@/lib/pdf/render';
import { createOcrEngine, OCR_LANGUAGES, type OcrLanguage, type OcrPageResult } from '@/lib/ocr/tesseract';
import { cn } from '@/lib/utils/cn';
import { baseName, formatBytes, isImageFile, isPdfFile } from '@/lib/utils/format';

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

/** Language models → the language codes Intl knows. */
const LANGUAGE_TAGS: Record<OcrLanguage, string> = {
  eng: 'en',
  fra: 'fr',
  ara: 'ar',
  spa: 'es',
  deu: 'de',
  ita: 'it',
};

/** The name of an OCR language in the page language ("French" / "français" → "Français"). */
function languageName(code: OcrLanguage, locale: string): string {
  const name = new Intl.DisplayNames(intlLocale(locale), { type: 'language' }).of(LANGUAGE_TAGS[code]);
  return name ? name.charAt(0).toLocaleUpperCase(intlLocale(locale)) + name.slice(1) : OCR_LANGUAGES[code];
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
  const t = useWorkspaceMessages('ocr', en);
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
        aria-label={fmt(t.pages.page, { page: page + 1 })}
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
              <title>{fmt(t.preview.word, { text: w.text, percent: Math.round(w.confidence) })}</title>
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
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('ocr', en);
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
      setRejected(fmt(m.workspace.files.tooLarge, { max: siteConfig.localMaxFileMb }));
      return;
    }
    const pdf = picked.find(isPdfFile);
    if (pdf) {
      const r = await openPdf(pdf);
      if (!r.ok) {
        setRejected(r.reason === 'encrypted' ? t.add.encrypted : t.add.unreadable);
        return;
      }
      setRejected(picked.length > 1 ? t.add.onePdf : null);
      setSource({ kind: 'pdf', file: pdf, pages: r.doc.numPages });
      recordSessionFiles([pdf], 'opened', slug);
      openActiveDocument(pdf, slug);
    } else {
      const images = picked.filter(isImageFile);
      if (!images.length) {
        setRejected(t.add.nothingUsable);
        return;
      }
      setRejected(images.length < picked.length ? t.add.someSkipped : null);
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
      if (!languages.length) throw new UserFacingError(t.steps.noLanguage);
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
          step(t.steps.preparing);
          const prepared = [];
          for (const f of source.files) {
            signal.throwIfAborted();
            const p = await prepareImage(f).catch(() => {
              throw new UserFacingError(fmt(t.steps.imageUnreadable, { name: f.name }));
            });
            prepared.push(p);
          }
          base = await runPdfTask('imagesToPdf', prepared, { pageSize: 'fit' });
        }
        const baseBlob = pdfBlob(base.slice());

        // 2. Engine (downloads the language models on first use, then caches them).
        step(t.steps.loadingEngine);
        engine = await createOcrEngine(
          languages,
          (status, p) => {
            if (status.includes('loading') || status.includes('initializ')) {
              const message = status.includes('language')
                ? t.steps.loadingLanguage
                : status.includes('core')
                  ? t.steps.loadingCore
                  : t.steps.startingEngine;
              step(fmt(message, { percent: Math.round(p * 100) }));
            }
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
          step(fmt(t.steps.recognizing, { page: i + 1, total }));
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
          throw new UserFacingError(t.steps.allHaveText);
        }
        if (!layers.length) {
          throw new UserFacingError(t.steps.noText);
        }
        step(t.steps.addingLayer);
        const out = await runPdfTask('ocrLayers', base, layers);
        const checksum = await sha256Hex(out);
        const name =
          source.kind === 'pdf'
            ? outputName(`${baseName(source.file.name)}_ocr`, 'pdf')
            : outputName(`${baseName(source.files[0].name)}_ocr`, 'pdf');
        const pdf = {
          name,
          blob: pdfBlob(out),
          detail: plural(locale, t.steps.recognisedDetail, recognised),
        };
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
        .map((p, i) =>
          p.status === 'done' ? `${fmt(t.text.pageMarker, { page: i + 1 })}\n${p.result.text.trim()}` : null,
        )
        .filter(Boolean)
        .join('\n\n'),
    [outcome, t],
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
        <SectionLabel>{t.settings.engine}</SectionLabel>
        <p className="text-title-sm text-on-surface">{t.settings.engineValue}</p>
        <p className="text-body-sm text-on-surface-variant">{fmt(t.settings.engineHint, { dpi: OCR_DPI })}</p>
      </div>
      <fieldset className="flex flex-col gap-1.5 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
        <legend className="sr-only">{t.settings.languagesLegend}</legend>
        <span className="flex items-center gap-1.5">
          <SvgIcon d={ic_language} size={16} className="text-primary" />
          <SectionLabel>{t.settings.languages}</SectionLabel>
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
                {languageName(code, locale)}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
        <span className="flex items-center gap-1.5">
          <SvgIcon d={ic_tune} size={16} className="text-primary" />
          <SectionLabel>{t.settings.pages}</SectionLabel>
        </span>
        <Segmented
          label={t.settings.pages}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'skip', label: t.settings.skip },
            { value: 'all', label: t.settings.all },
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
            label={t.empty.choose}
            hint={fmt(t.empty.hint, { max: siteConfig.localMaxFileMb })}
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
  const sourceName =
    source.kind === 'pdf' ? source.file.name : plural(locale, t.header.images, source.files.length);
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
              {fmt(t.header.summary, {
                pages: plural(locale, t.header.pages, pageCount),
                size: formatBytes(sourceSize, locale),
              })}
              {stats.pages > 0 &&
                ` • ${fmt(t.header.stats, {
                  words: plural(locale, t.header.words, stats.words),
                  percent: Math.round(stats.conf),
                })}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => withDocumentGuard(clear, true)}
            aria-label={m.workspace.sourceFile.close}
            className="flex items-center gap-1 rounded-lg p-1.5 text-label-sm text-on-surface-variant hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_close} size={18} />
            <span>{m.workspace.sourceFile.close}</span>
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
              <SvgIcon d={ic_content_copy} size={18} /> {copied ? t.header.copied : t.header.copyAll}
            </button>
          )}
          <button
            type="button"
            onClick={() => void run()}
            disabled={task.running}
            className="flex items-center gap-1.5 rounded-xl bg-primary-container px-4 py-2.5 text-title-sm text-on-primary shadow-md hover:bg-primary disabled:opacity-50"
          >
            <SvgIcon d={ic_play_arrow} size={20} />
            {outcome
              ? t.header.runAgain
              : fmt(t.header.run, { pages: plural(locale, t.header.pages, pageCount) })}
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
        <aside className="lg:col-span-2" aria-label={t.pages.title}>
          <StudioPanel title={t.pages.title}>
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
                      {fmt(t.pages.page, { page: i + 1 })}
                      {st?.status === 'done' && (
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 text-[10px] font-semibold',
                            confidenceTone(st.result.confidence),
                          )}
                        >
                          {st.result.words.length ? `${Math.round(st.result.confidence)}%` : t.pages.noText}
                        </span>
                      )}
                      {st?.status === 'skipped' && (
                        <span className="text-[10px] text-on-surface-variant">{t.pages.hasText}</span>
                      )}
                      {st?.status === 'failed' && (
                        <span className="text-[10px] text-error">{t.pages.failed}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </StudioPanel>
        </aside>

        <div className="lg:col-span-5">
          <StudioPanel title={fmt(t.pages.page, { page: current + 1 })} icon={ic_description}>
            {previewFile ? (
              <OcrPreview file={previewFile} page={current} result={currentResult} />
            ) : (
              <p className="rounded-xl bg-surface-container-low p-8 text-center text-body-sm text-on-surface-variant">
                {t.preview.placeholder}
              </p>
            )}
            <p className="flex flex-wrap gap-3 text-[11px] text-on-surface-variant">
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/40" /> {t.preview.high}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/40" /> {t.preview.medium}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-red-500/40" /> {t.preview.low}
              </span>
            </p>
          </StudioPanel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <StudioPanel title={t.text.title} icon={ic_translate}>
            <div
              role="group"
              aria-label={t.text.scope}
              className="flex gap-1 rounded-lg bg-surface-container-low p-1"
            >
              {(['page', 'all'] as const).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  aria-pressed={tab === scope}
                  onClick={() => setTab(scope)}
                  className={cn(
                    'flex-1 rounded-md py-1.5 text-label-md',
                    tab === scope
                      ? 'bg-surface-container-lowest font-semibold text-primary shadow-sm'
                      : 'text-on-surface-variant',
                  )}
                >
                  {scope === 'page' ? fmt(t.text.thisPage, { page: current + 1 }) : t.text.allPages}
                </button>
              ))}
            </div>
            <label htmlFor="ocr-text" className="sr-only">
              {t.text.title}
            </label>
            <textarea
              id="ocr-text"
              readOnly
              value={shownText}
              dir="auto"
              placeholder={
                results[current]?.status === 'skipped' ? t.text.skippedPlaceholder : t.text.emptyPlaceholder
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
                <SvgIcon d={ic_download} size={18} /> {t.text.download}
              </button>
            )}
          </StudioPanel>
          {outcome && (
            <StudioPanel title={t.result.title} icon={ic_picture_as_pdf}>
              <ResultCard
                title={t.result.ready}
                files={[outcome.pdf]}
                checksum={outcome.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={clear}
                extra={
                  <p className="text-label-sm text-on-surface-variant">
                    {fmt(t.result.summary, {
                      words: plural(locale, t.header.words, stats.words),
                      seconds: formatNumber(locale, outcome.seconds, {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      }),
                    })}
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
