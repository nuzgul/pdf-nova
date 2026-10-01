'use client';

import { commitActiveDocument } from '@/lib/files/document-session';

import Link from 'next/link';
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
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { openPdf, renderPage } from '@/lib/pdf/render';
import { inspectPdf, protectPdf, SecurityTaskError, unlockPdf } from '@/lib/qpdf/client';
import type { EncryptionInfo, ProtectOptions } from '@/lib/qpdf/security';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';

type Printing = ProtectOptions['printing'];

/** Rough entropy estimate (length × log2 of the character pool) — a guide, not a guarantee. */
function strength(password: string): { bits: number; label: string; tone: string } {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;
  const bits = Math.round(password.length * Math.log2(Math.max(pool, 1)));
  if (bits < 40) return { bits, label: 'Weak', tone: 'bg-error' };
  if (bits < 60) return { bits, label: 'Fair', tone: 'bg-amber-500' };
  if (bits < 80) return { bits, label: 'Strong', tone: 'bg-tertiary' };
  return { bits, label: 'Very strong', tone: 'bg-tertiary' };
}

function PasswordField({
  label,
  value,
  onChange,
  hint,
  autoComplete = 'new-password',
}: {
  label: string;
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
          className="h-10 w-full rounded-lg bg-surface-container-low pr-10 pl-3 text-label-md text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container/40"
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={shown}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-on-surface-variant hover:text-on-surface"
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
        {allowed === undefined ? 'Hidden' : allowed ? 'Allowed' : 'Blocked'}
      </span>
    </li>
  );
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
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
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
    if (!file || file.status === 'loading') return;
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
          error: error instanceof SecurityTaskError ? error.message : 'This PDF could not be read.',
        });
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  // Preview: the source if it opens, otherwise the unlocked result.
  const done = task.state.status === 'done' ? task.state.result : null;
  useEffect(() => {
    const source = done?.preview ?? (file?.status === 'ready' ? file.file : null);
    if (!source) return;
    let cancelled = false;
    openPdf(source).then(async (r) => {
      if (!r.ok || cancelled || !previewRef.current) return;
      await renderPage(r.doc, 1, previewRef.current, 460).catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [file, done]);

  async function run() {
    if (!file) return;
    await task.run(async (step, signal) => {
      const bytes = new Uint8Array(await file.file.arrayBuffer());
      let out: Uint8Array;
      try {
        if (mode === 'protect') {
          if (!password) throw new UserFacingError('Enter a password to open the PDF.');
          if (password !== confirm) throw new UserFacingError('The passwords do not match.');
          step('Encrypting with AES-256…');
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
          step('Checking the password and removing protection…');
          out = await unlockPdf(bytes, password, signal);
        }
      } catch (error) {
        if (error instanceof SecurityTaskError && error.code !== 'CANCELLED')
          throw new UserFacingError(error.message);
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
        files: [{ name, blob, detail: mode === 'protect' ? 'AES-256 encrypted' : 'No password' }],
        checksum,
        preview: mode === 'unlock' ? blob : file.file,
      };
    });
  }

  function reset() {
    task.reset();
    clear();
    setPassword('');
    setConfirm('');
    setOwnerPassword('');
    setInspection(null);
  }

  const alreadyProtected = mode === 'protect' && info?.encrypted;
  const notEncrypted = mode === 'unlock' && info && !info.encrypted;
  const canRun =
    Boolean(file && info && !inspectError && !alreadyProtected && !notEncrypted) &&
    (mode === 'unlock' ||
      (password.length > 0 && password === confirm && (!restricted || ownerPassword.length > 0)));
  const action = mode === 'protect' ? 'Encrypt & Download' : 'Unlock & Download';

  const passwordPanel =
    mode === 'protect' ? (
      <StudioPanel title="Passwords" icon={ic_key}>
        <PasswordField label="Password to open" value={password} onChange={setPassword} />
        {password && (
          <div className="flex flex-col gap-1" aria-live="polite">
            <div className="flex items-center justify-between text-label-sm">
              <span className="text-on-surface-variant">Estimated strength</span>
              <span className="font-semibold text-on-surface">
                {meter.label} (~{meter.bits} bits)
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
        <PasswordField label="Confirm password" value={confirm} onChange={setConfirm} />
        {confirm && confirm !== password && (
          <p className="text-body-sm text-error">The passwords do not match.</p>
        )}
        <PasswordField
          label={`Permissions password${restricted ? '' : ' (optional)'}`}
          value={ownerPassword}
          onChange={setOwnerPassword}
          hint="Needed to change or remove the restrictions. Must differ from the open password."
        />
        <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
          <SvgIcon d={ic_info} size={16} className="mt-0.5 shrink-0 text-primary" />
          We can’t recover a forgotten password — nothing is stored or sent anywhere.
        </p>
      </StudioPanel>
    ) : (
      <StudioPanel title="Password" icon={ic_key}>
        <PasswordField
          label="Document password"
          value={password}
          onChange={setPassword}
          autoComplete="off"
          hint={
            info?.encrypted && !info.requiresPassword
              ? 'This PDF opens freely but restricts some actions: enter its permissions (owner) password.'
              : 'The password that opens the PDF, or its permissions (owner) password.'
          }
        />
        <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
          <SvgIcon d={ic_info} size={16} className="mt-0.5 shrink-0 text-primary" />
          Only unlock files you are allowed to. Forgotten passwords can’t be recovered or guessed here.
        </p>
      </StudioPanel>
    );

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          <button
            type="button"
            onClick={run}
            disabled={!canRun || task.running}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-secondary-container disabled:opacity-50"
          >
            <SvgIcon d={mode === 'protect' ? ic_lock : ic_lock_open} size={18} /> {action}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          {passwordPanel}
          <StudioPanel title="Encryption" icon={ic_enhanced_encryption}>
            <p className="text-body-sm text-on-surface-variant">
              {mode === 'protect'
                ? 'AES-256 (PDF 2.0 standard). Opens in Adobe Acrobat X and later, browsers, and current PDF apps.'
                : 'Runs on this device with qpdf. The file and password never leave your browser.'}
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
                onFiles={add}
                label="Choose a PDF"
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : (
            <>
              {inspectError && <ErrorNotice message={inspectError} />}
              {alreadyProtected && (
                <ErrorNotice message="This PDF is already password-protected. Unlock it first, then protect it again." />
              )}
              {notEncrypted && (
                <div className="flex flex-col items-start gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <p className="text-title-sm text-on-surface">This PDF isn’t password-protected</p>
                  <p className="text-body-md text-on-surface-variant">There is nothing to unlock.</p>
                  <Link
                    href="/protect-pdf"
                    className="rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
                  >
                    Protect it instead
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
                  title={mode === 'protect' ? 'Your PDF is protected' : 'Your PDF is unlocked'}
                  files={done.files}
                  checksum={done.checksum}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                  extra={
                    <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
                      <SvgIcon d={ic_check_circle} size={16} className="mt-0.5 shrink-0 text-tertiary" />
                      {mode === 'protect'
                        ? 'Verified: the new file needs the password to open and has the permissions you chose.'
                        : 'Verified: the new file opens without a password and has no restrictions.'}
                    </p>
                  }
                />
              )}
              <StudioPanel title="Preview" icon={ic_shield_lock}>
                {file.status === 'ready' || done?.preview ? (
                  <div className="flex max-h-[560px] items-start justify-center overflow-auto rounded-lg bg-surface-container-low p-4">
                    <canvas
                      ref={previewRef}
                      role="img"
                      aria-label="Preview of page 1"
                      className="h-auto max-w-full bg-white shadow-md"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 rounded-lg bg-surface-container-low px-4 py-12 text-center">
                    <SvgIcon d={ic_lock} size={36} className="text-on-surface-variant" />
                    <p className="text-body-md text-on-surface-variant">
                      {file.status === 'encrypted'
                        ? 'This PDF needs a password to open. It will be shown here once unlocked.'
                        : 'Reading the file…'}
                    </p>
                  </div>
                )}
              </StudioPanel>
            </>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          {mode === 'protect' ? (
            <StudioPanel title="Permissions" icon={ic_shield_lock}>
              <div className="flex flex-col gap-2">
                <SectionLabel>Printing</SectionLabel>
                <Segmented<Printing>
                  label="Printing"
                  value={printing}
                  onChange={setPrinting}
                  options={[
                    { value: 'full', label: 'Allowed' },
                    { value: 'low', label: 'Low quality' },
                    { value: 'none', label: 'Blocked' },
                  ]}
                />
              </div>
              <CheckboxSetting
                checked={copying}
                onChange={setCopying}
                title="Allow copying text and images"
              />
              <CheckboxSetting
                checked={editing}
                onChange={setEditing}
                title="Allow editing, forms and comments"
              />
              <p className="text-body-sm text-on-surface-variant">
                {restricted
                  ? 'Restrictions need a permissions password. Most PDF apps honour them, but they are not a substitute for the open password.'
                  : 'No restrictions: anyone with the open password can print, copy and edit.'}
              </p>
            </StudioPanel>
          ) : (
            <StudioPanel title="Protection found" icon={ic_shield_lock}>
              {!info ? (
                <p className="text-body-sm text-on-surface-variant">
                  {file ? 'Reading the file…' : 'Add a PDF to see how it is protected.'}
                </p>
              ) : info.encrypted ? (
                <>
                  <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface">
                    <li className="flex justify-between gap-2">
                      <span className="text-on-surface-variant">Password to open</span>
                      <span className="font-semibold">
                        {info.requiresPassword ? 'Required' : 'Not required'}
                      </span>
                    </li>
                    <li className="flex justify-between gap-2">
                      <span className="text-on-surface-variant">Encryption</span>
                      <span className="font-semibold">{info.method ?? 'Hidden until unlocked'}</span>
                    </li>
                  </ul>
                  <SectionLabel>Restrictions</SectionLabel>
                  <ul className="flex flex-col gap-1.5">
                    <PermissionRow icon={ic_print} label="Printing" allowed={describePrinting(info)} />
                    <PermissionRow
                      icon={ic_content_copy}
                      label="Copying"
                      allowed={info.permissions['extract for any purpose']}
                    />
                    <PermissionRow
                      icon={ic_edit_document}
                      label="Editing"
                      allowed={info.permissions['modify anything']}
                    />
                  </ul>
                </>
              ) : (
                <p className="text-body-sm text-on-surface-variant">Not encrypted.</p>
              )}
            </StudioPanel>
          )}
        </div>
      </div>
    </div>
  );
}
