'use client';

import { commitActiveDocument } from '@/lib/files/document-session';

import Link from '@/i18n/Link';
import { useEffect, useId, useRef, useState } from 'react';
import {
  ic_check_circle,
  ic_content_copy,
  ic_edit_document,
  ic_enhanced_encryption,
  ic_info,
  ic_key,
  ic_lock,
  ic_lock_open,
  ic_print,
  ic_shield_lock,
  ic_visibility,
  ic_visibility_off,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CheckboxSetting, Segmented } from '@/features/workspace/Settings';
import { SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles, type WorkFile } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/security';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { openPdf, renderPage } from '@/lib/pdf/render';
import { inspectPdf, protectPdf, SecurityTaskError, unlockPdf } from '@/lib/qpdf/client';
import type { EncryptionInfo, ProtectOptions } from '@/lib/qpdf/security';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';

type Printing = ProtectOptions['printing'];

/** Word, Excel and PowerPoint files Protect PDF also locks (old .doc/.xls/.ppt get a clear message). */
const OFFICE_FILE = /\.(docx?|docm|xlsx?|xlsm|pptx?|pptm)$/i;
/** The file, its encrypted copy and the container are all in memory at once. */
const OFFICE_MAX_MB = 100;

/** Rough entropy estimate (length × log2 of the character pool) — a guide, not a guarantee. */
function strength(password: string): {
  bits: number;
  level: 'weak' | 'fair' | 'strong' | 'veryStrong';
  tone: string;
} {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;
  const bits = Math.round(password.length * Math.log2(Math.max(pool, 1)));
  if (bits < 40) return { bits, level: 'weak', tone: 'bg-error' };
  if (bits < 60) return { bits, level: 'fair', tone: 'bg-amber-500' };
  if (bits < 80) return { bits, level: 'strong', tone: 'bg-tertiary' };
  return { bits, level: 'veryStrong', tone: 'bg-tertiary' };
}

function PasswordField({
  label,
  showLabel,
  hideLabel,
  value,
  onChange,
  hint,
  autoComplete = 'new-password',
}: {
  label: string;
  /** aria-labels of the button that shows / hides the password. */
  showLabel: string;
  hideLabel: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  autoComplete?: string;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md font-medium text-on-surface">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          autoComplete={autoComplete}
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="h-10 w-full rounded-lg bg-surface-container-low ps-3 pe-10 text-label-md text-on-surface focus:bg-surface-container-lowest"
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? hideLabel : showLabel}
          aria-pressed={shown}
          className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-on-surface-variant hover:text-on-surface"
        >
          <SvgIcon d={shown ? ic_visibility_off : ic_visibility} size={18} />
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-body-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  );
}

function PermissionRow({
  icon,
  label,
  allowed,
}: {
  icon: string;
  label: string;
  allowed: boolean | undefined;
}) {
  const t = useWorkspaceMessages('security', en);
  return (
    <li className="flex items-center gap-2 rounded-lg bg-surface-container-low px-3 py-2 text-body-sm text-on-surface">
      <SvgIcon d={icon} size={18} className="text-on-surface-variant" />
      <span className="flex-1">{label}</span>
      <span
        className={cn(
          'rounded px-1.5 py-0.5 text-label-sm font-semibold',
          allowed === undefined
            ? 'bg-surface-container-high text-on-surface-variant'
            : allowed
              ? 'bg-tertiary-fixed/60 text-tertiary'
              : 'bg-error-container/60 text-on-error-container',
        )}
      >
        {allowed === undefined ? t.found.unknown : allowed ? t.permissions.allowed : t.permissions.blocked}
      </span>
    </li>
  );
}

/** The engine reports its messages in English: show the translation when the text is one of the known ones. */
function engineText(message: string, failures: typeof en.failures): string {
  const key = (Object.keys(en.failures) as (keyof typeof en.failures)[]).find(
    (k) => en.failures[k] === message,
  );
  return key ? failures[key] : message;
}

const describePrinting = (info: EncryptionInfo) =>
  info.permissions['print high resolution'] ?? info.permissions['print low resolution'];

/**
 * Protect PDF / Unlock PDF — qpdf (WASM) in a dedicated worker. AES-256
 * encryption; unlocking needs the correct password and never lifts the
 * author's restrictions without the permissions (owner) password.
 * Layout adapted from Stitch "Protect & Permissions" / "Unlock PDF" screens.
 */
export default function SecurityWorkspace({ slug, accept }: WorkspaceProps) {
  const mode = slug === 'unlock-pdf' ? 'unlock' : 'protect';
  const { m } = useI18n();
  const t = useWorkspaceMessages('security', en);
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  // A Word / Excel / PowerPoint file (Protect only): kept apart from the PDF list and the PDF document session.
  const [office, setOffice] = useState<WorkFile | null>(null);
  const [officeError, setOfficeError] = useState<string | null>(null);
  const file = office ?? files[0];
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [printing, setPrinting] = useState<Printing>('full');
  const [copying, setCopying] = useState(true);
  const [editing, setEditing] = useState(true);
  // Protection read from the current file (keyed by file id so a new file never shows stale data).
  const [inspection, setInspection] = useState<{ id: string; info?: EncryptionInfo; error?: string } | null>(
    null,
  );
  const current = inspection && inspection.id === file?.id ? inspection : null;
  const info = current?.info ?? null;
  const inspectError = current?.error ?? null;
  const previewRef = useRef<HTMLCanvasElement>(null);
  const task = useTask<{ files: ResultFile[]; checksum: string; preview: Blob }>();
  const restricted = printing !== 'full' || !copying || !editing;
  const meter = strength(password);

  // Read the file's current protection (no password) as soon as it is added.
  useEffect(() => {
    if (!file || office || file.status === 'loading') return;
    let cancelled = false;
    const id = file.id;
    file.file
      .arrayBuffer()
      .then((buffer) => inspectPdf(new Uint8Array(buffer)))
      .then((result) => !cancelled && setInspection({ id, info: result }))
      .catch((error: unknown) => {
        if (cancelled) return;
        setInspection({
          id,
          error:
            error instanceof SecurityTaskError ? engineText(error.message, t.failures) : t.file.unreadable,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [file, office, t]);

  // Preview: the source if it opens, otherwise the unlocked result.
  const done = task.state.status === 'done' ? task.state.result : null;
  useEffect(() => {
    const source = done?.preview ?? (file?.status === 'ready' ? file.file : null);
    if (!source || office) return;
    let cancelled = false;
    openPdf(source).then(async (r) => {
      if (!r.ok || cancelled || !previewRef.current) return;
      await renderPage(r.doc, 1, previewRef.current, 460).catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [file, office, done]);

  function addFiles(incoming: File[] | FileList | null) {
    const picked = Array.from(incoming ?? [])[0];
    if (mode !== 'protect' || !picked || !OFFICE_FILE.test(picked.name)) {
      setOfficeError(null);
      return add(incoming);
    }
    if (picked.size > OFFICE_MAX_MB * 1024 * 1024)
      return setOfficeError(fmt(m.workspace.files.tooLarge, { max: OFFICE_MAX_MB }));
    setOfficeError(null);
    dismissRejected();
    setOffice({ id: `office-${Date.now().toString(36)}`, file: picked, kind: 'pdf', status: 'ready' });
  }

  async function run() {
    if (!file) return;
    await task.run(async (step, signal) => {
      const bytes = new Uint8Array(await file.file.arrayBuffer());
      if (office) {
        step(t.steps.encrypting);
        const { encryptOffice } = await import('@/lib/office/encrypt');
        const out = await encryptOffice(bytes, password, signal).catch((error: unknown) => {
          const code = error instanceof Error && error.name === 'OfficeEncryptError' ? error.message : '';
          if (code === 'LEGACY_OR_ENCRYPTED') throw new UserFacingError(t.office.legacy);
          if (code === 'UNREADABLE') throw new UserFacingError(t.office.unreadable);
          if (code === 'PASSWORD_TOO_LONG') throw new UserFacingError(t.office.passwordTooLong);
          throw error;
        });
        const extension = (/\.([a-z]+)$/i.exec(file.file.name)?.[1] ?? 'docx').toLowerCase();
        const name = outputName(`${baseName(file.file.name)}_protected`, extension);
        const blob = new Blob([out.slice().buffer], { type: file.file.type || 'application/octet-stream' });
        const checksum = await sha256Hex(out);
        if (signal.aborted) return undefined as never;
        downloadBlob(blob, name);
        return { files: [{ name, blob, detail: t.steps.encryptedDetail }], checksum, preview: blob };
      }
      let out: Uint8Array;
      try {
        if (mode === 'protect') {
          if (!password) throw new UserFacingError(t.steps.needPassword);
          if (password !== confirm) throw new UserFacingError(t.passwords.mismatch);
          step(t.steps.encrypting);
          out = await protectPdf(
            bytes,
            {
              userPassword: password,
              ownerPassword: restricted ? ownerPassword : undefined,
              printing,
              copying,
              editing,
            },
            signal,
          );
        } else {
          step(t.steps.unlocking);
          out = await unlockPdf(bytes, password, signal);
        }
      } catch (error) {
        if (error instanceof SecurityTaskError && error.code !== 'CANCELLED')
          throw new UserFacingError(engineText(error.message, t.failures));
        throw error;
      }
      const name = outputName(
        `${baseName(file.file.name)}_${mode === 'protect' ? 'protected' : 'unlocked'}`,
        'pdf',
      );
      const blob = pdfBlob(out);
      const checksum = await sha256Hex(out);
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([blob], name, { type: 'application/pdf' }), slug);
      if (!signal.aborted) downloadBlob(blob, name);
      return {
        files: [
          { name, blob, detail: mode === 'protect' ? t.steps.encryptedDetail : t.steps.unlockedDetail },
        ],
        checksum,
        preview: mode === 'unlock' ? blob : file.file,
      };
    });
  }

  function reset() {
    task.reset();
    clear();
    setOffice(null);
    setOfficeError(null);
    setPassword('');
    setConfirm('');
    setOwnerPassword('');
    setInspection(null);
  }

  const alreadyProtected = mode === 'protect' && info?.encrypted;
  const notEncrypted = mode === 'unlock' && info && !info.encrypted;
  const canRun = office
    ? password.length > 0 && password === confirm
    : Boolean(file && info && !inspectError && !alreadyProtected && !notEncrypted) &&
      (mode === 'unlock' ||
        (password.length > 0 && password === confirm && (!restricted || ownerPassword.length > 0)));
  const action = mode === 'protect' ? t.actions.encrypt : t.actions.unlock;

  const passwordPanel =
    mode === 'protect' ? (
      <StudioPanel title={t.passwords.title} icon={ic_key}>
        <PasswordField
          label={t.passwords.open}
          showLabel={t.passwords.showOpen}
          hideLabel={t.passwords.hideOpen}
          value={password}
          onChange={setPassword}
        />
        {password && (
          <div className="flex flex-col gap-1" aria-live="polite">
            <div className="flex items-center justify-between text-label-sm">
              <span className="text-on-surface-variant">{t.passwords.strengthLabel}</span>
              <span className="font-semibold text-on-surface">
                {fmt(t.passwords.strengthValue, { label: t.passwords[meter.level], bits: meter.bits })}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-container-high">
              <div
                className={cn('h-full rounded-full', meter.tone)}
                style={{ width: `${Math.min(100, (meter.bits / 90) * 100)}%` }}
              />
            </div>
          </div>
        )}
        <PasswordField
          label={t.passwords.confirm}
          showLabel={t.passwords.showConfirm}
          hideLabel={t.passwords.hideConfirm}
          value={confirm}
          onChange={setConfirm}
        />
        {confirm && confirm !== password && <p className="text-body-sm text-error">{t.passwords.mismatch}</p>}
        {!office && (
          <PasswordField
            label={restricted ? t.passwords.owner : t.passwords.ownerOptional}
            showLabel={t.passwords.showOwner}
            hideLabel={t.passwords.hideOwner}
            value={ownerPassword}
            onChange={setOwnerPassword}
            hint={t.passwords.ownerHint}
          />
        )}
        <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
          <SvgIcon d={ic_info} size={16} className="mt-0.5 shrink-0 text-primary" />
          {t.passwords.noRecovery}
        </p>
      </StudioPanel>
    ) : (
      <StudioPanel title={t.passwords.unlockTitle} icon={ic_key}>
        <PasswordField
          label={t.passwords.document}
          showLabel={t.passwords.showDocument}
          hideLabel={t.passwords.hideDocument}
          value={password}
          onChange={setPassword}
          autoComplete="off"
          hint={
            info?.encrypted && !info.requiresPassword ? t.passwords.ownerOnlyHint : t.passwords.documentHint
          }
        />
        <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
          <SvgIcon d={ic_info} size={16} className="mt-0.5 shrink-0 text-primary" />
          {t.passwords.unlockNote}
        </p>
      </StudioPanel>
    );

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-3xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          <button
            type="button"
            onClick={run}
            disabled={!canRun || task.running}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary disabled:opacity-50"
          >
            <SvgIcon d={mode === 'protect' ? ic_lock : ic_lock_open} size={18} /> {action}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          {passwordPanel}
          <StudioPanel title={t.encryption.title} icon={ic_enhanced_encryption}>
            <p className="text-body-sm text-on-surface-variant">
              {office ? t.office.encryption : mode === 'protect' ? t.encryption.protect : t.encryption.unlock}
            </p>
          </StudioPanel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5 xl:col-span-6">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={addFiles}
                label={mode === 'protect' ? t.office.choose : t.file.choose}
              />
              {(officeError ?? rejected) && (
                <div className="mt-3">
                  <ErrorNotice
                    message={officeError ?? rejected ?? ''}
                    onDismiss={() => {
                      setOfficeError(null);
                      dismissRejected();
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <>
              {inspectError && <ErrorNotice message={inspectError} />}
              {alreadyProtected && <ErrorNotice message={t.failures.alreadyEncrypted} />}
              {notEncrypted && (
                <div className="flex flex-col items-start gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <p className="text-title-sm text-on-surface">{t.file.notProtectedTitle}</p>
                  <p className="text-body-md text-on-surface-variant">{t.file.notProtectedBody}</p>
                  <Link
                    href="/protect-pdf"
                    className="rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
                  >
                    {t.file.protectInstead}
                  </Link>
                </div>
              )}
              {task.state.status === 'running' && (
                <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
              )}
              {task.state.status === 'error' && (
                <ErrorNotice message={task.state.message} onDismiss={task.reset} />
              )}
              {done && (
                <ResultCard
                  title={
                    office
                      ? t.office.protectedTitle
                      : mode === 'protect'
                        ? t.steps.protectedTitle
                        : t.steps.unlockedTitle
                  }
                  files={done.files}
                  checksum={done.checksum}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                  reusable={!office}
                  extra={
                    <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
                      <SvgIcon d={ic_check_circle} size={16} className="mt-0.5 shrink-0 text-tertiary" />
                      {office
                        ? t.office.protectedNote
                        : mode === 'protect'
                          ? t.steps.protectedVerified
                          : t.steps.unlockedVerified}
                    </p>
                  }
                />
              )}
              <StudioPanel title={t.file.previewTitle} icon={ic_shield_lock}>
                {office ? (
                  <div className="flex flex-col items-center gap-2 rounded-lg bg-surface-container-low px-4 py-12 text-center">
                    <SvgIcon d={ic_lock} size={36} className="text-on-surface-variant" />
                    <p className="text-body-md text-on-surface-variant">{t.office.noPreview}</p>
                  </div>
                ) : file.status === 'ready' || done?.preview ? (
                  <div className="flex max-h-[560px] items-start justify-center overflow-auto rounded-lg bg-surface-container-low p-4">
                    <canvas
                      ref={previewRef}
                      role="img"
                      aria-label={fmt(m.workspace.stampPreview.previewOf, { number: 1 })}
                      className="h-auto max-w-full bg-white shadow-md"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 rounded-lg bg-surface-container-low px-4 py-12 text-center">
                    <SvgIcon d={ic_lock} size={36} className="text-on-surface-variant" />
                    <p className="text-body-md text-on-surface-variant">
                      {file.status === 'encrypted' ? t.file.previewNeedsPassword : t.file.reading}
                    </p>
                  </div>
                )}
              </StudioPanel>
            </>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          {office ? (
            <StudioPanel title={t.permissions.title} icon={ic_shield_lock}>
              <p className="text-body-sm text-on-surface-variant">{t.office.permissionsNote}</p>
            </StudioPanel>
          ) : mode === 'protect' ? (
            <StudioPanel title={t.permissions.title} icon={ic_shield_lock}>
              <div className="flex flex-col gap-2">
                <SectionLabel>{t.permissions.printing}</SectionLabel>
                <Segmented<Printing>
                  label={t.permissions.printing}
                  value={printing}
                  onChange={setPrinting}
                  options={[
                    { value: 'full', label: t.permissions.allowed },
                    { value: 'low', label: t.permissions.lowQuality },
                    { value: 'none', label: t.permissions.blocked },
                  ]}
                />
              </div>
              <CheckboxSetting checked={copying} onChange={setCopying} title={t.permissions.allowCopying} />
              <CheckboxSetting checked={editing} onChange={setEditing} title={t.permissions.allowEditing} />
              <p className="text-body-sm text-on-surface-variant">
                {restricted ? t.permissions.restricted : t.permissions.unrestricted}
              </p>
            </StudioPanel>
          ) : (
            <StudioPanel title={t.found.title} icon={ic_shield_lock}>
              {!info ? (
                <p className="text-body-sm text-on-surface-variant">
                  {file ? t.found.reading : t.found.addFile}
                </p>
              ) : info.encrypted ? (
                <>
                  <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface">
                    <li className="flex justify-between gap-2">
                      <span className="text-on-surface-variant">{t.found.passwordToOpen}</span>
                      <span className="font-semibold">
                        {info.requiresPassword ? t.found.required : t.found.notRequired}
                      </span>
                    </li>
                    <li className="flex justify-between gap-2">
                      <span className="text-on-surface-variant">{t.found.encryption}</span>
                      <span className="font-semibold">
                        {info.method === en.found.rc4 ? t.found.rc4 : (info.method ?? t.found.hidden)}
                      </span>
                    </li>
                  </ul>
                  <SectionLabel>{t.found.restrictions}</SectionLabel>
                  <ul className="flex flex-col gap-1.5">
                    <PermissionRow
                      icon={ic_print}
                      label={t.found.printing}
                      allowed={describePrinting(info)}
                    />
                    <PermissionRow
                      icon={ic_content_copy}
                      label={t.found.copying}
                      allowed={info.permissions['extract for any purpose']}
                    />
                    <PermissionRow
                      icon={ic_edit_document}
                      label={t.found.editing}
                      allowed={info.permissions['modify anything']}
                    />
                  </ul>
                </>
              ) : (
                <p className="text-body-sm text-on-surface-variant">{t.found.notEncrypted}</p>
              )}
            </StudioPanel>
          )}
        </div>
      </div>
    </div>
  );
}
