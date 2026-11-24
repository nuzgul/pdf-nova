'use client';
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { ic_check, ic_close, ic_image, ic_restart_alt, ic_workspace_premium } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { withBasePath } from '@/config/base-path';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/create';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { TextSetting, SelectSetting } from '@/features/workspace/Settings';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';
import { useTask } from '@/features/workspace/useTask';
import { UpgradeNotice, usePlanNotice } from '@/features/cloud/CloudShared';
import { FontLibrary } from '@/features/editor/FontLibrary';
import { libraryFont } from '@/features/editor/font-library';
import { PLANS } from '@/lib/entitlements/plans';
import { EntitlementService } from '@/lib/entitlements/service';
import { runPdfTask } from '@/lib/pdf/client';
import { closePdf, openPdf } from '@/lib/pdf/render';
import {
  MAX_IMAGE_BYTES,
  TEMPLATE_DESIGNS,
  defaultDesign,
  designFaces,
  designOf,
  faceKey,
  imageType,
  type TemplateDesign,
  type TemplateKind,
} from '@/lib/pdf/create-designs';
import { downloadBlob, pdfBlob } from '@/lib/files/download';
import { openActiveDocument, useDocumentChanges } from '@/lib/files/document-session';
import { cn } from '@/lib/utils/cn';
import type { CreateDocumentOptions } from '@/lib/pdf/create';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { applySample, loadSamples, thumbnailUrl, type SampleSet } from './templates';

type Tab = 'blank' | TemplateKind;
const TABS: Tab[] = ['blank', 'letter', 'resume', 'report', 'invoice'];
/** The Resume, Invoice & Report Maker is this studio opened on the three business documents only. */
const MAKER_TABS: TemplateKind[] = ['resume', 'invoice', 'report'];
const PRO_PLAN = PLANS[EntitlementService.requiredPlan('create.templates-pro')].name;
const initialOptions = (title: string, kind: TemplateKind): CreateDocumentOptions => ({
  template: kind,
  design: defaultDesign(kind).id,
  title,
  subtitle: '',
  body: '',
  pageSize: 'A4',
  accent: defaultDesign(kind).accent,
  invoice: { number: '001', currency: 'USD', items: [{ description: '', quantity: 1, price: 0 }] },
});
/**
 * Whether the visitor's plan includes the Pro templates, asked at download time so a slow or failed
 * /api/account/me never lets a Pro template through (fails closed: unknown means not included).
 */
async function proAccess(): Promise<{ allowed: boolean; signedIn: boolean }> {
  try {
    const response = await fetch(withBasePath('/api/account/me'), {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const body = (response.ok ? await response.json() : null) as { plan?: string; user?: unknown } | null;
    const planId = body?.plan && body.plan in PLANS ? (body.plan as keyof typeof PLANS) : 'free';
    return {
      allowed: EntitlementService.can({ planId }, 'create.templates-pro'),
      signedIn: Boolean(body?.user),
    };
  } catch {
    return { allowed: false, signedIn: false };
  }
}
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

function Area({
  label,
  value,
  onChange,
  rows = 8,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  children?: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-label-md font-medium text-on-surface">
      {label}
      <textarea
        aria-label={label}
        rows={rows}
        className="w-full rounded-lg bg-surface-container-low p-2 text-body-md font-normal focus:bg-surface-container focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        value={value}
        maxLength={200000}
        onChange={(e) => onChange(e.target.value)}
      />
      {children}
    </label>
  );
}

export default function CreateWorkspace({ slug }: WorkspaceProps) {
  const t = useWorkspaceMessages('create', en);
  const { locale } = useI18n();
  const maker = slug === 'resume-invoice-report-maker';
  const tabs: Tab[] = maker ? MAKER_TABS : TABS;
  const first: TemplateKind = maker ? 'resume' : 'letter';
  const [initial] = useState(() => initialOptions(t.settings.defaultTitle, first));
  const [options, setOptions] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<Tab>(first);
  const [samples, setSamples] = useState<SampleSet | null>(null);
  /** The visitor changed the text since a sample was put in: picking another design keeps it. */
  const [edited, setEdited] = useState(false);
  const [image, setImage] = useState<{ bytes: Uint8Array; url: string } | null>(null);
  const [imageError, setImageError] = useState(false);
  /** Set when a Pro template download was refused: shows the upgrade notice. */
  const [upgrade, setUpgrade] = useState<{ signedIn: boolean } | null>(null);
  const [previewRequest, setPreviewRequest] = useState(0);
  const [preview, setPreview] = useState<{
    file: File;
    pages: number;
    settings: CreateDocumentOptions;
  } | null>(null);
  const [page, setPage] = useState(1);
  const task = useTask<boolean>();
  const planNotice = usePlanNotice('create.templates-pro');
  const kind = options.template;
  const design = kind === 'blank' ? null : (designOf(options.design) ?? defaultDesign(kind));
  // The note under the buttons; the download itself is checked by proAccess(). Client-side only: the PDF is made
  // in the browser, so a determined visitor could bypass it.
  const locked = design?.tier === 'pro' && planNotice !== null;
  useEffect(
    () => () => {
      if (preview) void closePdf(preview.file);
    },
    [preview],
  );
  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image.url);
    },
    [image],
  );
  // First sample load (and a language change): fill the untouched template with its sample text.
  const samplesLoaded = useEffectEvent((set: SampleSet) => {
    setSamples(set);
    if (edited || !design) return;
    const next = applySample(options, design, set[design.id]);
    setOptions(next);
    if (options === saved) setSaved(next);
    setPreviewRequest((n) => n + 1);
  });
  useEffect(() => {
    let active = true;
    loadSamples(locale)
      .then((set) => active && samplesLoaded(set))
      .catch(() => {}); // no samples: the fields stay as they are
    return () => {
      active = false;
    };
  }, [locale]);
  const autoPreview = useEffectEvent(() => void generate(false));
  useEffect(() => {
    if (previewRequest) autoPreview();
  }, [previewRequest]);

  const set = (patch: Partial<CreateDocumentOptions>) => setOptions((o) => ({ ...o, ...patch }));
  const edit = (patch: Partial<CreateDocumentOptions>) => {
    set(patch);
    setEdited(true);
  };
  const editInvoice = (patch: Partial<CreateDocumentOptions['invoice']>) =>
    edit({ invoice: { ...options.invoice, ...patch } });
  /** A template pick is not unsaved work: an untouched document stays untouched. */
  function choose(next: CreateDocumentOptions) {
    setUpgrade(null);
    setOptions(next);
    if (options === saved) setSaved(next);
    setPreviewRequest((n) => n + 1);
  }
  const pick = (d: TemplateDesign) => choose(applySample(options, d, edited ? undefined : samples?.[d.id]));
  function restoreSample() {
    if (!design || !samples?.[design.id]) return;
    choose({ ...applySample(options, design, samples[design.id]), accent: options.accent });
    setEdited(false);
  }
  async function chooseImage(file: File | undefined) {
    if (!file) return;
    const bytes = file.size <= MAX_IMAGE_BYTES ? new Uint8Array(await file.arrayBuffer()) : null;
    if (!bytes || !imageType(bytes)) {
      setImageError(true);
      return;
    }
    setImageError(false);
    setImage({ bytes, url: URL.createObjectURL(file) });
    setPreviewRequest((n) => n + 1);
  }

  async function generate(save: boolean) {
    if (save && design?.tier === 'pro') {
      const access = await proAccess();
      if (!access.allowed) {
        setUpgrade({ signedIn: access.signedIn });
        return false;
      }
    }
    return Boolean(
      await task.run(async (step, signal) => {
        step(t.steps.creating);
        // The design's Font Library faces (fetched once per face, then cached by the font library).
        const faces = design
          ? Object.fromEntries(
              await Promise.all(
                designFaces(design).map(
                  async (f) =>
                    [faceKey(f), (await libraryFont(f.family, f.weight, f.italic)).bytes.slice()] as const,
                ),
              ),
            )
          : undefined;
        if (signal.aborted) return false;
        const payload: CreateDocumentOptions = {
          ...options,
          font: options.font ? { ...options.font, bytes: options.font.bytes.slice() } : undefined,
          faces,
          image: image && design?.image ? image.bytes.slice() : undefined,
          // The template fonts are Latin and pdf-lib does not shape Arabic: Arabic pages keep the English PDF text.
          labels: locale === 'ar' ? en.pdf : t.pdf,
          locale,
        };
        const bytes = await runPdfTask('createDocument', payload);
        if (signal.aborted) return false;
        const file = new File([pdfBlob(bytes)], `${t.settings.defaultName}.pdf`, { type: 'application/pdf' });
        const opened = await openPdf(file);
        if (!opened.ok || signal.aborted) {
          void closePdf(file);
          return false;
        }
        setPreview({ file, pages: opened.doc.numPages, settings: options });
        setPage(1);
        if (save) {
          await openActiveDocument(file, slug);
          setSaved(options);
          downloadBlob(file, file.name);
        }
        return true;
      }),
    );
  }
  useDocumentChanges({
    dirty: options !== saved,
    save: () => generate(true),
    discard: () => setOptions(saved),
  });

  const fields = t.settings.fields[kind];
  const names = t.templates.names as Record<string, string>;
  const syntax = t.settings.syntax;
  return (
    <div className="mx-auto grid max-w-[1720px] grid-cols-[minmax(0,1fr)] gap-4 px-4 py-4 lg:grid-cols-[320px_minmax(0,1fr)_320px]">
      <StudioPanel title={t.templates.title}>
        <div role="group" aria-label={t.templates.types} className="grid grid-cols-3 gap-1">
          {tabs.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={tab === k}
              onClick={() => setTab(k)}
              className={cn(
                'min-h-11 truncate rounded-lg px-2 text-label-md font-semibold transition-colors',
                focusRing,
                tab === k
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
              )}
            >
              {t.templates.kinds[k]}
            </button>
          ))}
        </div>
        <ul
          aria-label={t.templates.kinds[tab]}
          className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pt-1 pb-2 lg:grid lg:max-h-[70vh] lg:snap-none lg:grid-cols-2 lg:overflow-x-hidden lg:overflow-y-auto"
        >
          {tab === 'blank' ? (
            <li className="relative w-36 shrink-0 snap-start lg:w-auto">
              <button
                type="button"
                aria-pressed={kind === 'blank'}
                onClick={() => choose({ ...options, template: 'blank' })}
                className={cn(
                  'flex w-full flex-col gap-2 rounded-xl border p-1.5 text-start transition-colors',
                  focusRing,
                  kind === 'blank'
                    ? 'border-primary bg-primary-fixed/40 ring-1 ring-primary'
                    : 'border-outline-variant hover:bg-surface-container-low',
                )}
              >
                <span className="block aspect-[300/424] w-full rounded-md border border-outline-variant bg-white" />
                <span className="px-0.5 pb-0.5 text-label-sm font-semibold text-on-surface">
                  {t.templates.blankCard}
                </span>
              </button>
            </li>
          ) : (
            TEMPLATE_DESIGNS.filter((d) => d.kind === tab).map((d) => {
              const active = design?.id === d.id;
              return (
                // `relative`: the screen-reader text stays inside the scrolling row on phones.
                <li key={d.id} className="relative w-36 shrink-0 snap-start lg:w-auto">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => pick(d)}
                    className={cn(
                      'flex h-full w-full flex-col gap-2 rounded-xl border p-1.5 text-start transition-colors',
                      focusRing,
                      active
                        ? 'border-primary bg-primary-fixed/40 ring-1 ring-primary'
                        : 'border-outline-variant hover:bg-surface-container-low',
                    )}
                  >
                    <span className="relative block overflow-hidden rounded-md border border-outline-variant/70 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static picture from public/templates */}
                      <img
                        src={withBasePath(thumbnailUrl(d.id))}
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
                          className="absolute end-1.5 top-1.5 inline-flex items-center gap-0.5 rounded bg-inverse-surface px-1.5 py-0.5 text-[0.625rem] leading-4 font-bold tracking-wider text-inverse-on-surface uppercase shadow-sm"
                        >
                          <SvgIcon d={ic_workspace_premium} size={12} />
                          {t.templates.pro}
                        </span>
                      )}
                      {active && (
                        <span className="absolute start-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-primary text-on-primary shadow-sm">
                          <SvgIcon d={ic_check} size={14} />
                        </span>
                      )}
                    </span>
                    <span className="px-0.5 pb-0.5 text-label-sm leading-snug font-semibold text-on-surface">
                      {names[d.id]}
                      <span className="sr-only">
                        {' '}
                        ({d.tier === 'pro' ? t.templates.pro : t.templates.free})
                      </span>
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
        <p className="text-body-sm text-on-surface-variant">
          {tab === 'blank'
            ? t.templates.blankNote
            : fmt(t.templates.note, { count: TEMPLATE_DESIGNS.filter((d) => tabs.includes(d.kind)).length })}
        </p>
      </StudioPanel>
      <StudioPanel title={t.preview.title}>
        {preview ? (
          <>
            <div className="flex items-center justify-between">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                {t.preview.previous}
              </button>
              <span>{fmt(t.preview.pageOf, { page, count: preview.pages })}</span>
              <button disabled={page >= preview.pages} onClick={() => setPage((p) => p + 1)}>
                {t.preview.next}
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto">
              <PageThumbnail
                file={preview.file}
                pageNumber={page}
                width={650}
                label={fmt(t.preview.thumbnail, { page })}
              />
            </div>
            {preview.settings !== options && <p role="status">{t.preview.stale}</p>}
          </>
        ) : (
          <div className="grid min-h-80 place-items-center rounded-xl bg-surface-container-low p-6 text-center text-on-surface-variant">
            {t.preview.empty}
          </div>
        )}
      </StudioPanel>
      <StudioPanel title={t.settings.title}>
        <TextSetting label={fields.title} value={options.title} onChange={(title) => edit({ title })} />
        {kind !== 'blank' && (
          <TextSetting
            label={fields.subtitle}
            value={options.subtitle}
            onChange={(subtitle) => edit({ subtitle })}
            hint={fields.subtitleHint || undefined}
          />
        )}
        {edited && design && samples?.[design.id] && (
          <button
            type="button"
            onClick={restoreSample}
            className={cn(
              'inline-flex min-h-11 items-center gap-1.5 self-start rounded-lg px-3 text-label-md font-semibold text-primary hover:bg-primary-fixed/50',
              focusRing,
            )}
          >
            <SvgIcon d={ic_restart_alt} size={18} />
            {t.settings.useSample}
          </button>
        )}
        <SelectSetting
          label={t.settings.pageSize}
          value={options.pageSize}
          onChange={(pageSize) => set({ pageSize })}
          options={[
            { value: 'A4', label: t.settings.sizeA4 },
            { value: 'Letter', label: t.settings.sizeLetter },
          ]}
        />
        {design && (
          <>
            <label className="flex items-center justify-between gap-2 text-label-md font-medium text-on-surface">
              {t.settings.accent}
              <input
                aria-label={t.settings.accent}
                type="color"
                className="h-9 w-14 cursor-pointer rounded-md"
                value={options.accent}
                onChange={(e) => set({ accent: e.target.value })}
              />
            </label>
            {design.image && (
              <div className="flex flex-col gap-1">
                <span className="text-label-md font-medium text-on-surface">
                  {design.image === 'logo' ? t.settings.image.logo : t.settings.image.photo}
                </span>
                <div className="flex items-center gap-2">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- local object URL of the chosen picture
                    <img
                      src={image.url}
                      alt=""
                      className="size-11 rounded-md border border-outline-variant object-cover"
                    />
                  ) : (
                    <span className="grid size-11 place-items-center rounded-md border border-dashed border-outline-variant text-on-surface-variant">
                      <SvgIcon d={ic_image} size={20} />
                    </span>
                  )}
                  {/* The native file button would show the browser's language: our own label stands in for it. */}
                  <label className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-highest has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      aria-label={design.image === 'logo' ? t.settings.image.logo : t.settings.image.photo}
                      className="sr-only"
                      onChange={(e) => {
                        void chooseImage(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    {image ? t.settings.image.change : t.settings.image.choose}
                  </label>
                  {image && (
                    <button
                      type="button"
                      aria-label={t.settings.image.remove}
                      title={t.settings.image.remove}
                      onClick={() => {
                        setImage(null);
                        setPreviewRequest((n) => n + 1);
                      }}
                      className={cn(
                        'grid size-11 shrink-0 place-items-center rounded-lg hover:bg-surface-container-high',
                        focusRing,
                      )}
                    >
                      <SvgIcon d={ic_close} size={18} />
                    </button>
                  )}
                </div>
                <span
                  className={cn('text-body-sm', imageError ? 'text-error' : 'text-on-surface-variant')}
                  role={imageError ? 'alert' : undefined}
                >
                  {imageError ? t.settings.image.invalid : t.settings.image.hint}
                </span>
              </div>
            )}
            <FontLibrary
              bold={false}
              italic={false}
              value={options.font}
              onChange={(font) => set({ font })}
            />
          </>
        )}
        {kind !== 'blank' && kind !== 'invoice' && (
          <Area label={t.settings.content} value={options.body} rows={12} onChange={(body) => edit({ body })}>
            <details className="text-body-sm font-normal text-on-surface-variant">
              <summary className={cn('cursor-pointer py-1 font-semibold text-on-surface', focusRing)}>
                {syntax.title}
              </summary>
              <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                {(
                  [
                    'heading',
                    'entry',
                    'bullet',
                    'numbered',
                    'meter',
                    'callout',
                    'table',
                    'stat',
                    'columns',
                  ] as const
                ).map((k) => (
                  <div key={k} className="contents">
                    <dt>
                      <code className="rounded bg-surface-container-high px-1 whitespace-nowrap">
                        {syntax[k][0]}
                      </code>
                    </dt>
                    <dd>{syntax[k][1]}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-1">{syntax.paragraphs}</p>
            </details>
          </Area>
        )}
        {kind === 'invoice' && (
          <>
            <Area
              label={t.invoice.billTo}
              value={options.invoice.billTo ?? ''}
              rows={4}
              onChange={(billTo) => editInvoice({ billTo })}
            />
            <TextSetting
              label={t.invoice.number}
              value={options.invoice.number}
              onChange={(number) => editInvoice({ number })}
            />
            <div className="grid grid-cols-2 gap-2">
              <TextSetting
                label={t.invoice.issueDate}
                value={options.invoice.issueDate ?? ''}
                onChange={(issueDate) => editInvoice({ issueDate })}
              />
              <TextSetting
                label={design?.quote ? t.invoice.validUntil : t.invoice.dueDate}
                value={options.invoice.dueDate ?? ''}
                onChange={(dueDate) => editInvoice({ dueDate })}
              />
              <TextSetting
                label={t.invoice.currency}
                value={options.invoice.currency}
                onChange={(currency) => editInvoice({ currency: currency.toUpperCase() })}
              />
              <TextSetting
                label={t.invoice.taxRate}
                type="number"
                min={0}
                max={100}
                step={0.01}
                value={String(options.invoice.taxRate ?? 0)}
                onChange={(v) => editInvoice({ taxRate: Number(v) })}
              />
              <TextSetting
                label={t.invoice.discount}
                type="number"
                min={0}
                max={100}
                step={0.01}
                value={String(options.invoice.discount ?? 0)}
                onChange={(v) => editInvoice({ discount: Number(v) })}
              />
            </div>
            {options.invoice.items.map((item, i) => (
              <fieldset key={i} className="space-y-2 rounded-lg bg-surface-container-low p-2">
                <legend>{fmt(t.invoice.item, { n: i + 1 })}</legend>
                {(['description', 'quantity', 'price'] as const).map((key) => (
                  <TextSetting
                    key={key}
                    label={fmt(t.invoice[key], { n: i + 1 })}
                    type={key === 'description' ? 'text' : 'number'}
                    min={0}
                    step={0.01}
                    value={String(item[key])}
                    onChange={(value) =>
                      editInvoice({
                        items: options.invoice.items.map((v, n) =>
                          n === i ? { ...v, [key]: key === 'description' ? value : Number(value) } : v,
                        ),
                      })
                    }
                  />
                ))}
                <button
                  onClick={() => editInvoice({ items: options.invoice.items.filter((_, n) => n !== i) })}
                >
                  {fmt(t.invoice.remove, { n: i + 1 })}
                </button>
              </fieldset>
            ))}
            <button
              disabled={options.invoice.items.length >= 200}
              onClick={() =>
                editInvoice({ items: [...options.invoice.items, { description: '', quantity: 1, price: 0 }] })
              }
            >
              {t.invoice.add}
            </button>
            <Area
              label={t.invoice.notes}
              value={options.invoice.notes ?? ''}
              rows={4}
              onChange={(notes) => editInvoice({ notes })}
            />
          </>
        )}
        {task.state.status === 'error' && <ErrorNotice message={task.state.message} />}
        {upgrade && design?.tier === 'pro' ? (
          <UpgradeNotice message={fmt(t.pro.required, { plan: PRO_PLAN })} signIn={!upgrade.signedIn} />
        ) : (
          locked && (
            <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
              <SvgIcon d={ic_workspace_premium} size={18} className="shrink-0 text-primary" />
              {fmt(t.pro.note, { plan: PRO_PLAN })}
            </p>
          )
        )}
        {task.running ? (
          <ProcessingNotice
            step={task.state.status === 'running' ? task.state.step : ''}
            onCancel={task.cancel}
          />
        ) : (
          <>
            <button
              className="rounded-xl border border-outline-variant p-3"
              onClick={() => void generate(false)}
            >
              {t.settings.update}
            </button>
            <button className="rounded-xl bg-primary p-3 text-on-primary" onClick={() => void generate(true)}>
              {t.settings.create}
            </button>
          </>
        )}
      </StudioPanel>
    </div>
  );
}
