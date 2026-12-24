'use client';
import { useEffect, useRef, useState } from 'react';
import {
  ic_auto_awesome,
  ic_check,
  ic_download,
  ic_edit_document,
  ic_fact_check,
  ic_workspace_premium,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { withBasePath } from '@/config/base-path';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import createEn from '@/i18n/messages/en/workspaces/create';
import en from '@/i18n/messages/en/workspaces/resume';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { UpgradeNotice } from '@/features/cloud/CloudShared';
import { loadSamples } from '@/features/create/templates';
import { libraryFont } from '@/features/editor/font-library';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';
import { SelectSetting } from '@/features/workspace/Settings';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob } from '@/lib/files/download';
import { openActiveDocument } from '@/lib/files/document-session';
import { PdfTaskError, runPdfTask } from '@/lib/pdf/client';
import type { CreateDocumentOptions } from '@/lib/pdf/create';
import {
  TEMPLATE_DESIGNS,
  designFaces,
  designOf,
  faceKey,
  type TemplateDesign,
} from '@/lib/pdf/create-designs';
import { closePdf, openPdf } from '@/lib/pdf/render';
import type { AtsInput } from '@/lib/resume/ats-score';
import { DRAFT_KEY, isBlank, parseDraft } from '@/lib/resume/draft';
import { emptyResume, fromCreateBody, resumeToText, toCreateFields, type Resume } from '@/lib/resume/model';
import { cn } from '@/lib/utils/cn';
import { lacks, planAllows, planNameFor, useAccount } from './access';
import { AiReviewPanel } from './AiReviewPanel';
import { AtsPanel } from './AtsPanel';
import { ResumeForm } from './ResumeForm';
import { SourceCard, type Source } from './SourceCard';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const DESIGNS = TEMPLATE_DESIGNS.filter((d) => d.kind === 'resume');
const FALLBACK = 'resume-classic';
const ATS_DESIGN = 'resume-ats';
/** The feature a design's download needs: the ATS-safe design is part of the ATS feature, the others of the Pro templates. */
const featureOf = (d: TemplateDesign) =>
  d.tier === 'free'
    ? null
    : d.id === ATS_DESIGN
      ? ('resume.ats' as const)
      : ('create.templates-pro' as const);

function readDraft() {
  try {
    return parseDraft(localStorage.getItem(DRAFT_KEY));
  } catch {
    return null; // storage blocked: start empty
  }
}

export default function ResumeWorkspace({ slug }: WorkspaceProps) {
  const t = useWorkspaceMessages('resume', en);
  const create = useWorkspaceMessages('create', createEn);
  const { locale } = useI18n();
  const account = useAccount();
  const [stored] = useState(readDraft);
  const [resume, setResume] = useState<Resume>(() => stored?.resume ?? emptyResume());
  const [designId, setDesignId] = useState(() =>
    designOf(stored?.design ?? '') ? stored!.design : FALLBACK,
  );
  const [accent, setAccent] = useState<string | undefined>(stored?.accent);
  const [pageSize, setPageSize] = useState<'A4' | 'Letter'>(stored?.pageSize ?? 'A4');
  const [source, setSource] = useState<Source>({ kind: 'form' });
  const [jobAd, setJobAd] = useState('');
  const [confirm, setConfirm] = useState<'sample' | 'clear' | null>(null);
  const [preview, setPreview] = useState<{ file: File; pages: number; key: string } | null>(null);
  const [page, setPage] = useState(1);
  const [refused, setRefused] = useState<{ signedIn: boolean } | null>(null);
  const task = useTask<boolean>();
  const errors = useScopedMessages('errors');
  /** Why the live preview could not be made (shown in place of the preview, e.g. a character the font lacks). */
  const [previewError, setPreviewError] = useState<string | null>(null);
  /** First screen (create or analyse), then the chosen view. */
  const [view, setView] = useState<'start' | 'create' | 'analyse'>('start');
  /** The last quick fix: what changed, and the resume before it (for Undo). */
  const [fixed, setFixed] = useState<{ changes: string[]; before: Resume } | null>(null);
  const [undone, setUndone] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const open = (next: 'create' | 'analyse') => {
    setView(next);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };
  function quickFixed(next: Resume, changes: string[]) {
    setFixed({ changes, before: resume });
    setUndone(false);
    setResume(next);
    setSource({ kind: 'form' });
    open('create');
  }

  const design = designOf(designId) ?? DESIGNS[0];
  const feature = featureOf(design);
  const color = accent ?? design.accent;
  // The design fonts are Latin and pdf-lib does not shape Arabic: Arabic pages keep the English PDF headings.
  const fields = toCreateFields(resume, locale === 'ar' ? en.pdf : t.pdf, { side: !!design.side });
  const blank = isBlank(resume);
  const key = JSON.stringify([fields, design.id, color, pageSize]);
  const formKey = JSON.stringify([resume, design.id]);
  // A blank form shows no preview, whatever was built before it was cleared.
  const shown = blank ? null : preview;
  const names = create.templates.names as Record<string, string>;

  // Draft: saved a moment after each change, on this device only.
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ resume, design: design.id, accent, pageSize }));
      } catch {
        // storage full or blocked: the form still works
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [resume, design.id, accent, pageSize]);

  async function build(): Promise<File> {
    // The design's Font Library faces (fetched once per face, then cached by the font library).
    const faces = Object.fromEntries(
      await Promise.all(
        designFaces(design).map(
          async (f) => [faceKey(f), (await libraryFont(f.family, f.weight, f.italic)).bytes.slice()] as const,
        ),
      ),
    );
    const payload: CreateDocumentOptions = {
      template: 'resume',
      design: design.id,
      ...fields,
      pageSize,
      accent: color,
      invoice: { number: '', currency: 'USD', items: [] },
      faces,
      // The template fonts are Latin and pdf-lib does not shape Arabic: Arabic pages keep the English PDF text.
      labels: locale === 'ar' ? createEn.pdf : create.pdf,
      locale,
    };
    const bytes = await runPdfTask('createDocument', payload);
    return new File([pdfBlob(bytes)], outputName(resume.name || t.defaultName, 'pdf', t.defaultName), {
      type: 'application/pdf',
    });
  }

  // Live preview: rebuilt a moment after the last change (any design previews, Pro ones included).
  const latest = useRef(0);
  const previewFile = useRef<File | null>(null);
  const showPreview = (next: { file: File; pages: number; key: string } | null) => {
    if (previewFile.current) void closePdf(previewFile.current);
    previewFile.current = next?.file ?? null;
    setPreview(next);
  };
  useEffect(
    () => () => {
      if (previewFile.current) void closePdf(previewFile.current);
    },
    [],
  );
  useEffect(() => {
    const run = ++latest.current;
    if (blank) return; // an old preview stays closed (see `shown`) until the form has content again
    const timer = setTimeout(async () => {
      try {
        const file = await build();
        const opened = await openPdf(file);
        if (run !== latest.current || !opened.ok) {
          void closePdf(file);
          return;
        }
        showPreview({ file, pages: opened.doc.numPages, key });
        setPage((p) => Math.min(p, opened.doc.numPages));
        setPreviewError(null);
      } catch (err) {
        // The preview keeps the last good version and shows the "older than your last change" note, with the reason.
        if (run === latest.current && err instanceof PdfTaskError) setPreviewError(errorText(err, errors, locale));
      }
    }, 700);
    return () => clearTimeout(timer);
    // `build` and `showPreview` read the same inputs as `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, blank]);

  async function download() {
    setRefused(null);
    if (feature) {
      const access = await planAllows([feature]);
      if (!access.allowed) {
        setRefused({ signedIn: access.signedIn });
        return;
      }
    }
    await task.run(async (step, signal) => {
      step(t.preview.creating);
      const file = await build();
      if (signal.aborted) return false;
      await openActiveDocument(file, slug);
      downloadBlob(file, file.name);
      return true;
    });
  }

  async function loadSample() {
    setConfirm(null);
    const set = await loadSamples(locale);
    const sample = set[design.id] ?? set[FALLBACK];
    setResume(fromCreateBody(sample.title, sample.subtitle, sample.body));
    setSource({ kind: 'form' });
  }
  const ask = (what: 'sample' | 'clear') => {
    if (!blank) setConfirm(what);
    else if (what === 'sample') void loadSample();
  };

  const formInput = (): AtsInput => {
    const text = resumeToText(resume, t.pdf);
    return {
      text,
      pages: shown?.pages ?? Math.max(1, Math.ceil((text.match(/\S+/g)?.length ?? 0) / 500)),
      hasTextLayer: true,
      twoColumns: !!design.side,
    };
  };

  const locked = feature !== null && lacks(account.planId, feature);
  const note = design.side ? t.design.twoColumns : design.id === ATS_DESIGN ? t.design.ats : null;
  const btn = cn(
    'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface hover:bg-surface-container-highest disabled:opacity-50',
    focusRing,
  );
  const confirmText = confirm === 'sample' ? t.form.confirmSample : t.form.confirmClear;

  const proPlan = planNameFor('resume.ai-review');
  const cardClass = cn(
    'group flex h-full flex-col items-start gap-3 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 text-start shadow-sm transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6',
    focusRing,
  );
  const analysis = (
    <>
      <SourceCard t={t} source={source} onSource={setSource} jobAd={jobAd} onJobAd={setJobAd} />
      <AtsPanel
        t={t}
        locked={lacks(account.planId, 'resume.ats')}
        signedIn={account.signedIn}
        source={source}
        jobAd={jobAd}
        formInput={formInput}
        formKey={formKey}
      />
      <AiReviewPanel
        t={t}
        locked={lacks(account.planId, 'resume.ai-review')}
        signedIn={account.signedIn}
        source={source}
        jobAd={jobAd}
        resume={resume}
        onResume={setResume}
        onQuickFixed={quickFixed}
        onImported={() => open('create')}
      />
    </>
  );

  if (view === 'start')
    return (
      <div ref={top} className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
        <h2 className="mb-4 text-center text-title-lg font-semibold text-on-surface">{t.start.heading}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <button type="button" onClick={() => open('create')} className={cardClass}>
            <span className="grid size-12 place-items-center rounded-xl bg-primary-fixed text-on-primary-fixed">
              <SvgIcon d={ic_edit_document} size={26} />
            </span>
            <span className="text-title-md font-semibold text-on-surface">{t.start.createTitle}</span>
            <span className="text-body-md text-on-surface-variant">{t.start.createBody}</span>
            {!blank && <span className="text-body-sm text-on-surface-variant">{t.start.draftNote}</span>}
            <span className="mt-auto inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-label-md font-semibold text-on-primary">
              {t.start.createCta}
            </span>
          </button>
          <button type="button" onClick={() => open('analyse')} className={cardClass}>
            <span className="grid size-12 place-items-center rounded-xl bg-primary-fixed text-on-primary-fixed">
              <SvgIcon d={ic_fact_check} size={26} />
            </span>
            <span className="text-title-md font-semibold text-on-surface">{t.start.analyseTitle}</span>
            <span className="text-body-md text-on-surface-variant">{t.start.analyseBody}</span>
            <span className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
              <SvgIcon d={ic_workspace_premium} size={16} className="mt-0.5 shrink-0 text-primary" />
              {fmt(t.start.pro, { plan: proPlan })}
            </span>
            <span className="mt-auto inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-label-md font-semibold text-on-primary">
              {t.start.analyseCta}
            </span>
          </button>
        </div>
      </div>
    );

  const modeBar = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-container-low px-3 py-2">
      <p className="flex items-center gap-1.5 text-label-md font-semibold text-on-surface">
        <SvgIcon d={view === 'create' ? ic_edit_document : ic_fact_check} size={18} className="text-primary" />
        {view === 'create' ? t.start.createMode : t.start.analyseMode}
      </p>
      <button type="button" onClick={() => setView('start')} className={btn}>
        {t.start.back}
      </button>
    </div>
  );

  if (view === 'analyse')
    return (
      <div ref={top} className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
        {modeBar}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">{analysis}</div>
      </div>
    );

  return (
    <div ref={top} className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {modeBar}
      {fixed && (
        <div
          role="status"
          className="mb-4 flex flex-col gap-2 rounded-2xl border border-primary/40 bg-primary-fixed/40 p-4"
        >
          <p className="flex items-center gap-1.5 text-title-sm font-semibold text-on-primary-fixed">
            <SvgIcon d={ic_auto_awesome} size={20} />
            {t.fixed.title}
          </p>
          <p className="text-body-sm text-on-primary-fixed">{t.fixed.intro}</p>
          {fixed.changes.length > 0 && (
            <ul className="list-disc ps-5 text-body-sm text-on-primary-fixed">
              {fixed.changes.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setResume(fixed.before);
                setFixed(null);
                setUndone(true);
              }}
              className={btn}
            >
              {t.fixed.undo}
            </button>
            <button type="button" onClick={() => setFixed(null)} className={btn}>
              {t.fixed.dismiss}
            </button>
          </div>
        </div>
      )}
      {undone && (
        <p role="status" className="mb-4 text-body-sm text-on-surface">
          {t.fixed.undone}
        </p>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <div className="flex flex-col gap-4">
          <StudioPanel title={t.form.title}>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => ask('sample')} className={btn}>
                {t.form.loadSample}
              </button>
              <button type="button" onClick={() => ask('clear')} disabled={blank} className={btn}>
                {t.form.clear}
              </button>
            </div>
            {confirm && (
              <div
                role="alertdialog"
                aria-label={confirmText}
                className="flex flex-col gap-2 rounded-xl bg-primary-fixed/50 p-3"
              >
                <p className="text-body-sm text-on-primary-fixed">{confirmText}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm === 'sample') void loadSample();
                      else {
                        setResume(emptyResume());
                        setConfirm(null);
                      }
                    }}
                    className={cn(
                      'min-h-10 rounded-lg bg-primary px-3 text-label-md font-semibold text-on-primary',
                      focusRing,
                    )}
                  >
                    {t.form.confirmYes}
                  </button>
                  <button type="button" onClick={() => setConfirm(null)} className={btn}>
                    {t.form.confirmNo}
                  </button>
                </div>
              </div>
            )}
            <p className="text-body-sm text-on-surface-variant">
              {t.form.draft} {t.form.sampleNote}
            </p>
          </StudioPanel>
          <ResumeForm resume={resume} onChange={setResume} t={t} />
        </div>
        <div className="flex flex-col gap-4 lg:sticky lg:top-4">
          <StudioPanel title={t.design.title}>
            <ul
              aria-label={t.design.names}
              className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pt-1 pb-2 lg:grid lg:max-h-72 lg:snap-none lg:grid-cols-4 lg:overflow-x-hidden lg:overflow-y-auto"
            >
              {DESIGNS.map((d) => {
                const active = d.id === design.id;
                return (
                  <li key={d.id} className="relative w-28 shrink-0 snap-start lg:w-auto">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setDesignId(d.id);
                        setAccent(undefined);
                        setRefused(null);
                      }}
                      className={cn(
                        'flex h-full w-full flex-col gap-1.5 rounded-xl border p-1.5 text-start transition-colors',
                        focusRing,
                        active
                          ? 'border-primary bg-primary-fixed/40 ring-1 ring-primary'
                          : 'border-outline-variant hover:bg-surface-container-low',
                      )}
                    >
                      <span className="relative block overflow-hidden rounded-md border border-outline-variant/70 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static picture from public/templates */}
                        <img
                          src={withBasePath(`/templates/${d.id}.webp`)}
                          alt=""
                          width={300}
                          height={424}
                          loading="lazy"
                          decoding="async"
                          className="block h-auto w-full"
                        />
                        {d.tier === 'pro' && (
                          <span
                            aria-hidden
                            className="absolute end-1 top-1 inline-flex items-center gap-0.5 rounded bg-inverse-surface px-1 py-0.5 text-[0.625rem] leading-4 font-bold tracking-wider text-inverse-on-surface uppercase shadow-sm"
                          >
                            <SvgIcon d={ic_workspace_premium} size={12} />
                            {t.design.pro}
                          </span>
                        )}
                        {active && (
                          <span className="absolute start-1 top-1 grid size-5 place-items-center rounded-full bg-primary text-on-primary shadow-sm">
                            <SvgIcon d={ic_check} size={14} />
                          </span>
                        )}
                      </span>
                      <span className="px-0.5 text-label-sm leading-snug font-semibold text-on-surface">
                        {names[d.id]}
                        <span className="sr-only"> ({d.tier === 'pro' ? t.design.pro : t.design.free})</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {note && <p className="text-body-sm text-on-surface-variant">{note}</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-2 text-label-md font-medium text-on-surface">
                {t.design.accent}
                <input
                  aria-label={t.design.accent}
                  type="color"
                  className="h-9 w-14 cursor-pointer rounded-md"
                  value={color}
                  onChange={(e) => setAccent(e.target.value)}
                />
              </label>
              <SelectSetting
                label={t.design.pageSize}
                value={pageSize}
                onChange={setPageSize}
                options={[
                  { value: 'A4', label: t.design.sizeA4 },
                  { value: 'Letter', label: t.design.sizeLetter },
                ]}
              />
            </div>
          </StudioPanel>
          <StudioPanel title={t.preview.title}>
            {shown ? (
              <>
                <div className="flex items-center justify-between gap-2 text-label-md text-on-surface">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className={btn}
                  >
                    {t.preview.previous}
                  </button>
                  <span>{fmt(t.preview.pageOf, { page, count: shown.pages })}</span>
                  <button
                    type="button"
                    disabled={page >= shown.pages}
                    onClick={() => setPage((p) => p + 1)}
                    className={btn}
                  >
                    {t.preview.next}
                  </button>
                </div>
                <div className="max-h-[70vh] overflow-auto rounded-lg bg-surface-container-low">
                  <PageThumbnail
                    file={shown.file}
                    pageNumber={page}
                    width={650}
                    label={fmt(t.preview.thumbnail, { page })}
                  />
                </div>
                {shown.key !== key && (
                  <p role="status" className="text-body-sm text-on-surface-variant">
                    {t.preview.stale}
                  </p>
                )}
              </>
            ) : (
              <div className="grid min-h-60 place-items-center rounded-xl bg-surface-container-low p-6 text-center text-on-surface-variant">
                {t.preview.empty}
              </div>
            )}
            {previewError && !blank && task.state.status !== 'error' && <ErrorNotice message={previewError} />}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {refused && feature ? (
              <UpgradeNotice
                message={fmt(t.pro.required, { plan: planNameFor(feature) })}
                signIn={!refused.signedIn}
              />
            ) : (
              locked &&
              feature && (
                <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
                  <SvgIcon d={ic_workspace_premium} size={18} className="shrink-0 text-primary" />
                  {fmt(t.pro.note, { plan: planNameFor(feature) })}
                </p>
              )
            )}
            {task.running ? (
              <ProcessingNotice
                step={task.state.status === 'running' ? task.state.step : ''}
                onCancel={task.cancel}
              />
            ) : (
              <button
                type="button"
                disabled={blank}
                onClick={() => void download()}
                className={cn(
                  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-label-md font-semibold text-on-primary disabled:opacity-50',
                  focusRing,
                )}
              >
                <SvgIcon d={ic_download} size={18} />
                {t.preview.download}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">{analysis}</div>
    </div>
  );
}
