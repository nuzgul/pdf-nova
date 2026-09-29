'use client';

import { useId, useState } from 'react';
import {
  ic_build,
  ic_close,
  ic_document_scanner,
  ic_lock,
  ic_lock_open,
  ic_picture_as_pdf,
  ic_tune,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CheckboxSetting } from '@/features/workspace/Settings';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, sha256Hex } from '@/lib/files/download';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';
import { CloudApiError, postForFile } from './api-client';
import { FileSummary, UploadNotice, UpgradeNotice, useCloudFile } from './CloudShared';

type Operation = 'ocr' | 'protect' | 'unlock' | 'repair';

const OPERATIONS: Record<string, { op: Operation; icon: string; action: string; step: string }> = {
  'ocr-pdf': {
    op: 'ocr',
    icon: ic_document_scanner,
    action: 'Recognize Text & Download',
    step: 'Recognizing text…',
  },
  'protect-pdf': { op: 'protect', icon: ic_lock, action: 'Protect & Download', step: 'Encrypting…' },
  'unlock-pdf': {
    op: 'unlock',
    icon: ic_lock_open,
    action: 'Unlock & Download',
    step: 'Removing protection…',
  },
  'repair-pdf': { op: 'repair', icon: ic_build, action: 'Repair & Download', step: 'Rebuilding the file…' },
};

/** Must match OCR_LANGUAGES in services/processing/options.ts. */
const LANGUAGES: [string, string][] = [
  ['eng', 'English'],
  ['deu', 'German'],
  ['fra', 'French'],
  ['spa', 'Spanish'],
  ['ita', 'Italian'],
  ['por', 'Portuguese'],
  ['nld', 'Dutch'],
  ['pol', 'Polish'],
  ['tur', 'Turkish'],
  ['rus', 'Russian'],
  ['ukr', 'Ukrainian'],
  ['ara', 'Arabic'],
  ['hin', 'Hindi'],
  ['jpn', 'Japanese'],
  ['kor', 'Korean'],
  ['chi_sim', 'Chinese (Simplified)'],
];

function PasswordField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md font-medium text-on-surface">
        {label}
      </label>
      <input
        id={id}
        type="password"
        autoComplete="new-password"
        value={value}
        maxLength={128}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
      />
      {hint && <p className="text-body-sm text-on-surface-variant">{hint}</p>}
    </div>
  );
}

/**
 * OCR, Protect, Unlock and Repair via /api/process/* (processing worker with
 * OCRmyPDF + qpdf). Rendered only when PROCESSING_SERVICE_URL is configured.
 */
export default function CloudProcessWorkspace({ slug, name, accept }: WorkspaceProps) {
  const config = OPERATIONS[slug];
  const { file, add, clear, rejected, dismissRejected } = useCloudFile(accept, slug);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const [upgrade, setUpgrade] = useState<string | null>(null);
  const [languages, setLanguages] = useState<string[]>(['eng']);
  const [skipText, setSkipText] = useState(true);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);

  function options(): Record<string, unknown> {
    switch (config.op) {
      case 'ocr':
        return { languages, skipText };
      case 'protect':
        if (!password) throw new UserFacingError('Enter a password.');
        if (password !== confirm) throw new UserFacingError('The passwords do not match.');
        return { userPassword: password, allowPrinting, allowCopying };
      case 'unlock':
        return { password };
      default:
        return {};
    }
  }

  async function start() {
    if (!file) return;
    setUpgrade(null);
    await task.run(async (step) => {
      const form = new FormData();
      form.append('options', JSON.stringify(options()));
      form.append('file', file);
      step(config.step);
      try {
        const { blob, name: outName } = await postForFile(
          `/api/process/${config.op}`,
          form,
          `${baseName(file.name)}_${config.op}.pdf`,
        );
        const checksum = await sha256Hex(new Uint8Array(await blob.arrayBuffer()));
        downloadBlob(blob, outName);
        return { files: [{ name: outName, blob }], checksum };
      } catch (error) {
        if (error instanceof CloudApiError && error.code === 'UPGRADE_REQUIRED') setUpgrade(error.message);
        throw error;
      }
    });
  }

  function reset() {
    task.reset();
    clear();
    setUpgrade(null);
    setPassword('');
    setConfirm('');
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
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
            <StudioPanel title="Source PDF" icon={ic_picture_as_pdf}>
              <div className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-error-container text-error">
                  <SvgIcon d={ic_picture_as_pdf} size={22} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-title-sm text-on-surface" title={file.name}>
                    {file.name}
                  </span>
                  <FileSummary file={file} />
                </span>
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Remove file"
                  className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-high"
                >
                  <SvgIcon d={ic_close} size={18} />
                </button>
              </div>
            </StudioPanel>
          )}

          {config.op !== 'repair' && (
            <StudioPanel title="Options" icon={ic_tune}>
              {config.op === 'ocr' && (
                <>
                  <fieldset className="flex flex-col gap-2">
                    <legend className="mb-1 text-label-md font-medium text-on-surface">
                      Document languages (up to 3)
                    </legend>
                    <div className="flex flex-wrap gap-1.5">
                      {LANGUAGES.map(([code, label]) => {
                        const on = languages.includes(code);
                        return (
                          <button
                            key={code}
                            type="button"
                            aria-pressed={on}
                            disabled={!on && languages.length >= 3}
                            onClick={() =>
                              setLanguages((l) =>
                                on ? (l.length > 1 ? l.filter((x) => x !== code) : l) : [...l, code],
                              )
                            }
                            className={cn(
                              'rounded-lg px-2.5 py-1 text-label-md transition-colors disabled:opacity-40',
                              on
                                ? 'bg-primary-container text-on-primary'
                                : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  <CheckboxSetting
                    checked={skipText}
                    onChange={setSkipText}
                    title="Skip pages that already have text"
                    description="Only scanned pages are recognized; digital text is left untouched."
                  />
                </>
              )}
              {config.op === 'protect' && (
                <>
                  <PasswordField label="Password to open" value={password} onChange={setPassword} />
                  <PasswordField label="Confirm password" value={confirm} onChange={setConfirm} />
                  <CheckboxSetting
                    checked={allowPrinting}
                    onChange={setAllowPrinting}
                    title="Allow printing"
                    description="Readers who know the password can print."
                  />
                  <CheckboxSetting
                    checked={allowCopying}
                    onChange={setAllowCopying}
                    title="Allow copying text"
                    description="Readers can copy text and images."
                  />
                  <p className="text-body-sm text-on-surface-variant">
                    Encrypted with AES-256. We can’t recover a forgotten password.
                  </p>
                </>
              )}
              {config.op === 'unlock' && (
                <PasswordField
                  label="Current password"
                  value={password}
                  onChange={setPassword}
                  hint="Leave empty if the PDF opens without a password but blocks printing or editing. Only unlock files you’re allowed to."
                />
              )}
            </StudioPanel>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <StudioPanel title={name} icon={config.icon}>
            <UploadNotice what="your PDF" />
            {upgrade && <UpgradeNotice message={upgrade} />}
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} onDevice={false} />
            )}
            {task.state.status === 'error' && !upgrade && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' ? (
              <ResultCard
                files={task.state.result.files}
                checksum={task.state.result.checksum}
                checksumNote="Checksum computed on this device for the file you received."
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
              />
            ) : (
              <button
                type="button"
                onClick={start}
                disabled={!file || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={config.icon} size={20} /> {config.action}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
