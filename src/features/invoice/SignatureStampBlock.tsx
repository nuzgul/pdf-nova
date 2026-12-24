'use client';
import { useEffect, useRef, useState } from 'react';
import { ic_close, ic_draw, ic_image, ic_workspace_premium } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { withBasePath } from '@/config/base-path';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/invoice';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { SignatureDialog, type SignatureImage } from '@/features/editor/SignatureDialog';
import { UpgradeNotice, usePlanNotice } from '@/features/cloud/CloudShared';
import { PLANS } from '@/lib/entitlements/plans';
import { EntitlementService } from '@/lib/entitlements/service';
import { imageType } from '@/lib/pdf/create-designs';
import { cn } from '@/lib/utils/cn';

/** A signature as the PDF wants it: PNG bytes, plus an object URL for the page. */
export interface SignatureValue {
  png: Uint8Array;
  width: number;
  height: number;
  url: string;
}
export interface StampValue {
  bytes: Uint8Array;
  url: string;
  /** Width in PDF points. */
  size: number;
}

export const MAX_STAMP_BYTES = 2 * 1024 * 1024;
/** The server's limit for a saved signature (services/account/signature.ts). */
const MAX_SIGNATURE_BYTES = 200 * 1024;
const API = '/api/account/signature';
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const button = cn(
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-highest',
  focusRing,
);
const iconButton = cn(
  'grid size-11 shrink-0 place-items-center rounded-lg hover:bg-surface-container-high',
  focusRing,
);

const blobUrl = (bytes: Uint8Array) =>
  URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/png' }));

/** A signature picture (PNG or JPG) as PNG bytes: the PDF and the account both take PNG. */
async function toPng(sig: SignatureImage): Promise<SignatureValue> {
  let png = sig.bytes;
  if (sig.mime !== 'image/png') {
    const bitmap = await createImageBitmap(new Blob([sig.bytes as BlobPart], { type: sig.mime }));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    if (blob) png = new Uint8Array(await blob.arrayBuffer());
  }
  return { png, width: sig.width, height: sig.height, url: blobUrl(png) };
}

function base64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Signature (draw, type, upload; Pro: saved to the account) and stamp (Pro) of the invoice. */
export function SignatureStampBlock({
  signature,
  onSignature,
  stamp,
  onStamp,
}: {
  signature: SignatureValue | null;
  onSignature: (value: SignatureValue | null) => void;
  stamp: StampValue | null;
  onStamp: (value: StampValue | null) => void;
}) {
  const t = useWorkspaceMessages('invoice', en);
  const [open, setOpen] = useState(false);
  const [fromAccount, setFromAccount] = useState(false);
  const [note, setNote] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [upgrade, setUpgrade] = useState<{ signedIn: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [stampError, setStampError] = useState(false);
  const cloudNotice = usePlanNotice('invoice.signature-cloud');
  const stampNotice = usePlanNotice('invoice.stamp');
  const cloudPlan = PLANS[EntitlementService.requiredPlan('invoice.signature-cloud')].name;
  const stampPlan = PLANS[EntitlementService.requiredPlan('invoice.stamp')].name;
  const current = useRef(signature);
  useEffect(() => {
    current.current = signature;
  }, [signature]);
  useEffect(
    () => () => {
      if (signature) URL.revokeObjectURL(signature.url);
    },
    [signature],
  );
  useEffect(
    () => () => {
      if (stamp) URL.revokeObjectURL(stamp.url);
    },
    [stamp],
  );

  // A signed-in person's saved signature loads first (nothing happens for guests: the call answers 401).
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(withBasePath(API), { credentials: 'same-origin', cache: 'no-store' });
        if (!res.ok || !active || current.current) return;
        const png = new Uint8Array(await res.arrayBuffer());
        const width = Number(res.headers.get('x-signature-width'));
        const height = Number(res.headers.get('x-signature-height'));
        if (!active || current.current || !width || !height) return;
        onSignature({ png, width, height, url: blobUrl(png) });
        setFromAccount(true);
      } catch {
        // Offline or accounts off: the signature simply stays local.
      }
    })();
    return () => {
      active = false;
    };
    // Once, when the tool opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    if (!signature) return;
    setNote(null);
    setUpgrade(null);
    if (signature.png.length > MAX_SIGNATURE_BYTES) {
      setNote({ kind: 'error', text: t.signature.tooLarge });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(withBasePath(API), {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          png: base64(signature.png),
          width: signature.width,
          height: signature.height,
        }),
      });
      if (res.ok) {
        setFromAccount(true);
        setNote({ kind: 'ok', text: t.signature.saved });
      } else if (res.status === 401 || res.status === 402) {
        // The server decides: a visitor is asked to sign in, a Free account to upgrade.
        setUpgrade({ signedIn: res.status === 402 });
      } else setNote({ kind: 'error', text: t.signature.notSaved });
    } catch {
      setNote({ kind: 'error', text: t.signature.notSaved });
    } finally {
      setBusy(false);
    }
  }
  async function deleteSaved() {
    setNote(null);
    try {
      const res = await fetch(withBasePath(API), { method: 'DELETE', credentials: 'same-origin' });
      if (res.ok) {
        setFromAccount(false);
        setNote({ kind: 'ok', text: t.signature.deleted });
      }
    } catch {
      setNote({ kind: 'error', text: t.signature.notSaved });
    }
  }
  async function chooseStamp(file: File | undefined) {
    if (!file) return;
    const bytes = file.size <= MAX_STAMP_BYTES ? new Uint8Array(await file.arrayBuffer()) : null;
    const type = bytes ? imageType(bytes) : null;
    if (!bytes || !type) {
      setStampError(true);
      return;
    }
    setStampError(false);
    onStamp({
      bytes,
      url: URL.createObjectURL(
        new Blob([bytes as BlobPart], { type: `image/${type === 'png' ? 'png' : 'jpeg'}` }),
      ),
      size: stamp?.size ?? 90,
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <span className="text-label-md font-semibold text-on-surface">{t.signature.title}</span>
        <div className="flex items-center gap-2">
          {signature ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL of the signature
            <img
              src={signature.url}
              alt={t.signature.alt}
              className="h-11 max-w-40 rounded-md border border-outline-variant bg-white object-contain p-1"
            />
          ) : (
            <span className="grid size-11 place-items-center rounded-md border border-dashed border-outline-variant text-on-surface-variant">
              <SvgIcon d={ic_draw} size={20} />
            </span>
          )}
          <button type="button" className={cn(button, 'flex-1')} onClick={() => setOpen(true)}>
            {signature ? t.signature.change : t.signature.add}
          </button>
          {signature && (
            <button
              type="button"
              className={iconButton}
              aria-label={t.signature.remove}
              title={t.signature.remove}
              onClick={() => {
                onSignature(null);
                setFromAccount(false);
                setNote(null);
              }}
            >
              <SvgIcon d={ic_close} size={18} />
            </button>
          )}
        </div>
        {signature && (
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} disabled={busy} onClick={() => void save()}>
              {busy ? t.signature.saving : t.signature.saveToAccount}
            </button>
            {fromAccount && (
              <button type="button" className={button} onClick={() => void deleteSaved()}>
                {t.signature.deleteSaved}
              </button>
            )}
          </div>
        )}
        {fromAccount && <p className="text-body-sm text-on-surface-variant">{t.signature.fromAccount}</p>}
        {cloudNotice && !upgrade && (
          <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_workspace_premium} size={18} className="shrink-0 text-primary" />
            {fmt(t.signature.proNote, { plan: cloudPlan })}
          </p>
        )}
        {upgrade && (
          <UpgradeNotice
            message={fmt(t.signature.proRequired, { plan: cloudPlan })}
            signIn={!upgrade.signedIn}
          />
        )}
        {note && (
          <p
            role={note.kind === 'error' ? 'alert' : 'status'}
            className={cn('text-body-sm', note.kind === 'error' ? 'text-error' : 'text-on-surface-variant')}
          >
            {note.text}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-label-md font-semibold text-on-surface">{t.stamp.title}</span>
        <div className="flex items-center gap-2">
          {stamp ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL of the stamp
            <img
              src={stamp.url}
              alt={t.stamp.alt}
              className="size-11 rounded-md border border-outline-variant bg-white object-contain"
            />
          ) : (
            <span className="grid size-11 place-items-center rounded-md border border-dashed border-outline-variant text-on-surface-variant">
              <SvgIcon d={ic_image} size={20} />
            </span>
          )}
          {/* The native file button would show the browser's language: our own label stands in for it. */}
          <label
            className={cn(
              button,
              'flex-1 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
            )}
          >
            <input
              type="file"
              accept="image/png,image/jpeg"
              aria-label={t.stamp.title}
              className="sr-only"
              onChange={(e) => {
                void chooseStamp(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            {stamp ? t.stamp.change : t.stamp.choose}
          </label>
          {stamp && (
            <button
              type="button"
              className={iconButton}
              aria-label={t.stamp.remove}
              title={t.stamp.remove}
              onClick={() => onStamp(null)}
            >
              <SvgIcon d={ic_close} size={18} />
            </button>
          )}
        </div>
        {stamp && (
          <label className="flex flex-col gap-1 text-label-md font-medium text-on-surface">
            {t.stamp.size}
            <input
              type="range"
              min={30}
              max={160}
              step={5}
              value={stamp.size}
              onChange={(e) => onStamp({ ...stamp, size: Number(e.target.value) })}
              className="accent-primary"
            />
          </label>
        )}
        <span
          className={cn('text-body-sm', stampError ? 'text-error' : 'text-on-surface-variant')}
          role={stampError ? 'alert' : undefined}
        >
          {stampError ? t.stamp.invalid : t.stamp.hint}
        </span>
        {stampNotice && (
          <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_workspace_premium} size={18} className="shrink-0 text-primary" />
            {fmt(t.stamp.proNote, { plan: stampPlan })}
          </p>
        )}
      </div>

      <SignatureDialog
        open={open}
        title={t.signature.dialogTitle}
        onClose={() => setOpen(false)}
        onPick={(image) => {
          setOpen(false);
          setFromAccount(false);
          setNote(null);
          void toPng(image).then(onSignature);
        }}
      />
    </div>
  );
}
