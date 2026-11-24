'use client';
import { useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ic_check, ic_close, ic_image, ic_workspace_premium } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { withBasePath } from '@/config/base-path';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import createEn from '@/i18n/messages/en/workspaces/create';
import invoiceEn from '@/i18n/messages/en/workspaces/invoice';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { SelectSetting } from '@/features/workspace/Settings';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';
import { useTask } from '@/features/workspace/useTask';
import { UpgradeNotice, usePlanNotice } from '@/features/cloud/CloudShared';
import { FontLibrary } from '@/features/editor/FontLibrary';
import { libraryFont } from '@/features/editor/font-library';
import { thumbnailUrl } from '@/features/create/templates';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import type { FeatureKey } from '@/lib/entitlements/features';
import { PLANS } from '@/lib/entitlements/plans';
import { EntitlementService } from '@/lib/entitlements/service';
import { downloadBlob, pdfBlob } from '@/lib/files/download';
import { openActiveDocument } from '@/lib/files/document-session';
import { presetFor } from '@/lib/invoice/countries';
import { nextInvoiceNumber } from '@/lib/invoice/number';
import { runPdfTask } from '@/lib/pdf/client';
import {
  MAX_IMAGE_BYTES,
  TEMPLATE_DESIGNS,
  defaultDesign,
  designFaces,
  designOf,
  faceKey,
  imageType,
} from '@/lib/pdf/create-designs';
import { closePdf, openPdf } from '@/lib/pdf/render';
import type { CreateDocumentOptions } from '@/lib/pdf/create';
import type { EmbeddedFont } from '@/lib/pdf/editor-model';
import { cn } from '@/lib/utils/cn';
import { InvoiceForm } from './InvoiceForm';
import { SignatureStampBlock, type SignatureValue, type StampValue } from './SignatureStampBlock';
import {
  countryStore,
  draftStore,
  invoiceOptions,
  newDraft,
  numberStore,
  sellerStore,
  totalsOf,
  type Draft,
  type Seller,
} from './model';

const INVOICE_DESIGNS = TEMPLATE_DESIGNS.filter((d) => d.kind === 'invoice');
const PRO_DESIGN_PLAN = PLANS[EntitlementService.requiredPlan('create.templates-pro')].name;
const PRO_STAMP_PLAN = PLANS[EntitlementService.requiredPlan('invoice.stamp')].name;
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/**
 * Whether the visitor's plan includes every feature, asked at download time so a slow or failed /api/account/me
 * never lets a Pro item through (fails closed). The PDF is made in the browser, so this is a courtesy gate, as
 * for the Pro designs of Create PDF.
 */
async function lacking(features: FeatureKey[]): Promise<{ missing: FeatureKey | null; signedIn: boolean }> {
  try {
    const response = await fetch(withBasePath('/api/account/me'), {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const body = (response.ok ? await response.json() : null) as { plan?: string; user?: unknown } | null;
    const planId = body?.plan && body.plan in PLANS ? (body.plan as keyof typeof PLANS) : 'free';
    return {
      missing: features.find((f) => !EntitlementService.can({ planId }, f)) ?? null,
      signedIn: Boolean(body?.user),
    };
  } catch {
    return { missing: features[0] ?? null, signedIn: false };
  }
}

export default function InvoiceWorkspace({ slug }: WorkspaceProps) {
  const t = useWorkspaceMessages('invoice', invoiceEn);
  const c = useWorkspaceMessages('create', createEn);
  const { locale } = useI18n();
  const seller = useSyncExternalStore(sellerStore.subscribe, sellerStore.get, sellerStore.getServerSnapshot);
  const chosenCountry = useSyncExternalStore(
    countryStore.subscribe,
    countryStore.get,
    countryStore.getServerSnapshot,
  );
  const storedNumber = useSyncExternalStore(
    numberStore.subscribe,
    numberStore.get,
    numberStore.getServerSnapshot,
  );
  const [detected, setDetected] = useState<string | null>(null);
  const [currencyChoice, setCurrencyChoice] = useState<string | null>(null);
  const [typed, setDraft] = useState<Draft>(
    () => (typeof window === 'undefined' ? null : draftStore.get())?.draft ?? newDraft(),
  );
  /** The number the visitor typed; until then the one after the last download. */
  const [typedNumber, setTypedNumber] = useState<string | null>(null);
  const [designId, setDesignId] = useState(() => {
    const id = (typeof window === 'undefined' ? null : draftStore.get())?.designId;
    return designOf(id ?? undefined)?.kind === 'invoice' ? id! : defaultDesign('invoice').id;
  });
  const [accent, setAccent] = useState<string | null>(
    () => (typeof window === 'undefined' ? null : draftStore.get())?.accent ?? null,
  );
  const [pageSize, setPageSize] = useState<'A4' | 'Letter'>('A4');
  const [font, setFont] = useState<EmbeddedFont | undefined>();
  const [logo, setLogo] = useState<{ bytes: Uint8Array; url: string } | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [signature, setSignature] = useState<SignatureValue | null>(null);
  const [stamp, setStamp] = useState<StampValue | null>(null);
  const [upgrade, setUpgrade] = useState<{ message: string; signedIn: boolean } | null>(null);
  const [preview, setPreview] = useState<{ file: File; pages: number; made: string } | null>(null);
  const [page, setPage] = useState(1);
  const task = useTask<boolean>();
  /** A download is being made: a preview (automatic or asked for) must not start and cancel it. */
  const saving = useRef(false);
  const designNotice = usePlanNotice('create.templates-pro');

  const design = designOf(designId) ?? defaultDesign('invoice');
  // The preset: the visitor's choice, else the detected country, else the browser's region, else EUR / VAT / 20.
  const browserLocale = typeof navigator === 'undefined' ? undefined : navigator.language;
  const country = chosenCountry ?? detected;
  const preset = useMemo(() => presetFor(country, browserLocale), [country, browserLocale]);
  const currency = currencyChoice ?? preset.currency;
  const shownCountry = country ?? (preset.country || null);
  const draft = useMemo(
    () => ({ ...typed, number: typedNumber ?? storedNumber ?? typed.number }),
    [typed, typedNumber, storedNumber],
  );
  const totals = useMemo(() => totalsOf(draft, preset, currency), [draft, preset, currency]);
  const next = nextInvoiceNumber(draft.number);

  // The visitor's country from the server (no answer: the browser's region is used).
  useEffect(() => {
    let active = true;
    fetch(withBasePath('/api/geo'), { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { country?: unknown } | null) => {
        if (active && typeof body?.country === 'string' && /^[A-Z]{2}$/.test(body.country))
          setDetected(body.country);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(
    () => () => {
      if (preview) void closePdf(preview.file);
    },
    [preview],
  );
  useEffect(
    () => () => {
      if (logo) URL.revokeObjectURL(logo.url);
    },
    [logo],
  );
  // First preview, and again (once the visitor pauses) whenever the design, signature, stamp or style changes.
  const autoPreview = useEffectEvent(() => void generate(false));
  useEffect(() => {
    const timer = setTimeout(autoPreview, 400);
    return () => clearTimeout(timer);
  }, [designId, signature, stamp, logo, font, pageSize]);

  // The draft is kept in this browser (debounced), without the signature and stamp pictures.
  useEffect(() => {
    const timer = setTimeout(() => draftStore.set({ draft: typed, designId, accent }), 400);
    return () => clearTimeout(timer);
  }, [typed, designId, accent]);
  function newInvoice() {
    draftStore.clear();
    setDraft(newDraft());
    setTypedNumber(draft.number);
    setUpgrade(null);
  }

  const patchSeller = (patch: Partial<Seller>) => sellerStore.set({ ...seller, ...patch });
  const patchDraft = ({ number, ...rest }: Partial<Draft>) => {
    if (number !== undefined) setTypedNumber(number);
    setDraft((d) => ({ ...d, ...rest }));
  };
  const madeKey = JSON.stringify([draft, seller, currency, accent]);

  async function chooseLogo(file: File | undefined) {
    if (!file) return;
    const bytes = file.size <= MAX_IMAGE_BYTES ? new Uint8Array(await file.arrayBuffer()) : null;
    if (!bytes || !imageType(bytes)) {
      setLogoError(true);
      return;
    }
    setLogoError(false);
    setLogo({ bytes, url: URL.createObjectURL(file) });
  }

  async function generate(save: boolean) {
    if (saving.current) return false;
    if (!save) return make(false);
    saving.current = true;
    try {
      return await make(true);
    } finally {
      saving.current = false;
    }
  }

  async function make(save: boolean) {
    if (save) {
      const features: FeatureKey[] = [];
      if (design.tier === 'pro') features.push('create.templates-pro');
      if (stamp) features.push('invoice.stamp');
      if (features.length) {
        const access = await lacking(features);
        if (access.missing) {
          setUpgrade({
            message:
              access.missing === 'invoice.stamp'
                ? fmt(t.stamp.proRequired, { plan: PRO_STAMP_PLAN })
                : fmt(t.pro.designRequired, { plan: PRO_DESIGN_PLAN }),
            signedIn: access.signedIn,
          });
          return false;
        }
      }
      setUpgrade(null);
    }
    return Boolean(
      await task.run(async (step, signal) => {
        step(c.steps.creating);
        const faces = Object.fromEntries(
          await Promise.all(
            designFaces(design).map(
              async (f) =>
                [faceKey(f), (await libraryFont(f.family, f.weight, f.italic)).bytes.slice()] as const,
            ),
          ),
        );
        if (signal.aborted) return false;
        const payload: CreateDocumentOptions = {
          template: 'invoice',
          design: design.id,
          title: seller.name.trim() || t.title,
          subtitle: '',
          body: '',
          pageSize,
          accent: accent ?? design.accent,
          font: font ? { ...font, bytes: font.bytes.slice() } : undefined,
          faces,
          image: logo && design.image ? logo.bytes.slice() : undefined,
          // The template fonts are Latin and pdf-lib does not shape Arabic: Arabic pages keep the English PDF text.
          labels: locale === 'ar' ? createEn.pdf : c.pdf,
          locale: preset.locale,
          invoice: invoiceOptions({
            seller,
            draft,
            preset,
            currency,
            locale: locale === 'ar' ? 'en' : locale,
            exemptText: t.extras.exemptText,
            signature: signature
              ? { png: signature.png.slice(), width: signature.width, height: signature.height }
              : undefined,
            stamp: stamp ? { bytes: stamp.bytes.slice(), size: stamp.size } : undefined,
          }),
        };
        const bytes = await runPdfTask('createDocument', payload);
        if (signal.aborted) return false;
        const file = new File([pdfBlob(bytes)], `${t.actions.fileName}-${draft.number || '001'}.pdf`, {
          type: 'application/pdf',
        });
        const opened = await openPdf(file);
        if (!opened.ok || signal.aborted) {
          void closePdf(file);
          return false;
        }
        setPreview({ file, pages: opened.doc.numPages, made: madeKey });
        setPage(1);
        if (save) {
          await openActiveDocument(file, slug);
          downloadBlob(file, file.name);
          // The next invoice starts one number higher.
          const following = nextInvoiceNumber(draft.number);
          numberStore.set(following);
          setTypedNumber(null);
        }
        return true;
      }),
    );
  }

  const stale = preview !== null && preview.made !== madeKey;
  const locked = design.tier === 'pro' && designNotice !== null;
  const names = c.templates.names as Record<string, string>;

  return (
    <div className="mx-auto grid max-w-[1720px] grid-cols-[minmax(0,1fr)] gap-4 px-4 py-4 lg:grid-cols-[300px_minmax(0,1fr)_minmax(0,1fr)]">
      <StudioPanel title={t.designs.title}>
        <ul
          aria-label={t.designs.title}
          className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pt-1 pb-2 lg:grid lg:max-h-[75vh] lg:snap-none lg:grid-cols-2 lg:overflow-x-hidden lg:overflow-y-auto"
        >
          {INVOICE_DESIGNS.map((d) => {
            const active = d.id === design.id;
            return (
              <li key={d.id} className="relative w-36 shrink-0 snap-start lg:w-auto">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setUpgrade(null);
                    setDesignId(d.id);
                  }}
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
                        {c.templates.pro}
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
                      ({d.tier === 'pro' ? c.templates.pro : c.templates.free})
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="text-body-sm text-on-surface-variant">
          {fmt(t.designs.note, { count: INVOICE_DESIGNS.length })}
        </p>
      </StudioPanel>

      <StudioPanel title={t.title}>
        <InvoiceForm
          locale={locale}
          preset={preset}
          country={shownCountry}
          onCountry={(code) => {
            countryStore.set(code);
            setCurrencyChoice(null);
          }}
          currency={currency}
          onCurrency={setCurrencyChoice}
          seller={seller}
          onSeller={patchSeller}
          draft={draft}
          onDraft={patchDraft}
          totals={totals}
        >
          <fieldset className="flex min-w-0 flex-col gap-3 rounded-xl border border-outline-variant/60 p-3">
            <legend className="px-1 text-label-md font-semibold text-on-surface">
              {t.signature.title} · {t.stamp.title}
            </legend>
            <SignatureStampBlock
              signature={signature}
              onSignature={setSignature}
              stamp={stamp}
              onStamp={setStamp}
            />
          </fieldset>
          <fieldset className="flex min-w-0 flex-col gap-3 rounded-xl border border-outline-variant/60 p-3">
            <legend className="px-1 text-label-md font-semibold text-on-surface">{t.appearance.title}</legend>
            <SelectSetting
              label={t.appearance.pageSize}
              value={pageSize}
              onChange={setPageSize}
              options={[
                { value: 'A4', label: t.appearance.sizeA4 },
                { value: 'Letter', label: t.appearance.sizeLetter },
              ]}
            />
            <label className="flex items-center justify-between gap-2 text-label-md font-medium text-on-surface">
              {t.appearance.accent}
              <input
                aria-label={t.appearance.accent}
                type="color"
                className="h-9 w-14 cursor-pointer rounded-md"
                value={accent ?? design.accent}
                onChange={(e) => setAccent(e.target.value)}
              />
            </label>
            {design.image === 'logo' && (
              <div className="flex flex-col gap-1">
                <span className="text-label-md font-medium text-on-surface">{t.appearance.logo}</span>
                <div className="flex items-center gap-2">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- local object URL of the chosen picture
                    <img
                      src={logo.url}
                      alt=""
                      className="size-11 rounded-md border border-outline-variant object-contain"
                    />
                  ) : (
                    <span className="grid size-11 place-items-center rounded-md border border-dashed border-outline-variant text-on-surface-variant">
                      <SvgIcon d={ic_image} size={20} />
                    </span>
                  )}
                  <label className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-highest has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      aria-label={t.appearance.logo}
                      className="sr-only"
                      onChange={(e) => {
                        void chooseLogo(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    {logo ? t.appearance.logoChange : t.appearance.logoChoose}
                  </label>
                  {logo && (
                    <button
                      type="button"
                      aria-label={t.appearance.logoRemove}
                      title={t.appearance.logoRemove}
                      onClick={() => setLogo(null)}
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
                  className={cn('text-body-sm', logoError ? 'text-error' : 'text-on-surface-variant')}
                  role={logoError ? 'alert' : undefined}
                >
                  {logoError ? t.appearance.logoInvalid : t.appearance.logoHint}
                </span>
              </div>
            )}
            <FontLibrary bold={false} italic={false} value={font} onChange={setFont} />
          </fieldset>
        </InvoiceForm>
      </StudioPanel>

      <StudioPanel title={c.preview.title} className="lg:sticky lg:top-4 lg:self-start">
        {preview ? (
          <>
            <div className="flex items-center justify-between">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                {c.preview.previous}
              </button>
              <span>{fmt(c.preview.pageOf, { page, count: preview.pages })}</span>
              <button disabled={page >= preview.pages} onClick={() => setPage((p) => p + 1)}>
                {c.preview.next}
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto">
              <PageThumbnail
                file={preview.file}
                pageNumber={page}
                width={650}
                label={fmt(c.preview.thumbnail, { page })}
              />
            </div>
            {stale && <p role="status">{c.preview.stale}</p>}
          </>
        ) : (
          <div className="grid min-h-80 place-items-center rounded-xl bg-surface-container-low p-6 text-center text-on-surface-variant">
            {c.preview.empty}
          </div>
        )}
        {task.state.status === 'error' && <ErrorNotice message={task.state.message} />}
        {upgrade ? (
          <UpgradeNotice message={upgrade.message} signIn={!upgrade.signedIn} />
        ) : (
          locked && (
            <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
              <SvgIcon d={ic_workspace_premium} size={18} className="shrink-0 text-primary" />
              {fmt(t.pro.designNote, { plan: PRO_DESIGN_PLAN })}
            </p>
          )
        )}
        <button
          type="button"
          className={cn('rounded-xl border border-outline-variant p-3', focusRing)}
          onClick={newInvoice}
        >
          {t.actions.newInvoice}
        </button>
        <p className="text-body-sm text-on-surface-variant">{fmt(t.actions.nextNumber, { number: next })}</p>
        {task.running ? (
          <ProcessingNotice
            step={task.state.status === 'running' ? task.state.step : ''}
            onCancel={task.cancel}
          />
        ) : (
          <>
            <button
              type="button"
              className={cn('rounded-xl border border-outline-variant p-3', focusRing)}
              onClick={() => void generate(false)}
            >
              {t.actions.preview}
            </button>
            <button
              type="button"
              className={cn('rounded-xl bg-primary p-3 text-on-primary', focusRing)}
              onClick={() => void generate(true)}
            >
              {t.actions.download}
            </button>
          </>
        )}
      </StudioPanel>
    </div>
  );
}
