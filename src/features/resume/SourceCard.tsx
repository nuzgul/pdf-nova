'use client';
import { useState } from 'react';
import { ic_upload_file } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { fmt } from '@/i18n/format';
import type en from '@/i18n/messages/en/workspaces/resume';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { Segmented } from '@/features/workspace/Settings';
import { ErrorNotice } from '@/features/workspace/Feedback';
import type { AtsInput } from '@/lib/resume/ats-score';
import { extractResume } from '@/lib/resume/extract';
import { cn } from '@/lib/utils/cn';

type T = typeof en;
/** What the ATS check and the AI review read: the form, or a file the visitor chose. */
export type Source = { kind: 'form' } | { kind: 'file'; name: string; input: AtsInput };

const focusRing =
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary';
const ERRORS = ['invalid', 'encrypted', 'type', 'large'] as const;

/** Source picker and optional job ad, shared by the ATS and AI panels. */
export function SourceCard({
  t,
  source,
  onSource,
  jobAd,
  onJobAd,
}: {
  t: T;
  source: Source;
  onSource: (source: Source) => void;
  jobAd: string;
  onJobAd: (value: string) => void;
}) {
  const s = t.source;
  const [reading, setReading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(file: File | undefined) {
    if (!file) return;
    setError(null);
    setReading(file.name);
    try {
      onSource({ kind: 'file', name: file.name, input: await extractResume(file) });
    } catch (e) {
      const code = ERRORS.find((c) => c === (e as Error).message);
      setError(code ? s.errors[code] : s.errors.generic);
    } finally {
      setReading(null);
    }
  }

  return (
    <StudioPanel title={s.title} headingLevel="h2">
      <p className="text-body-sm text-on-surface-variant">{s.intro}</p>
      <Segmented
        label={s.group}
        value={source.kind}
        onChange={(kind) => {
          if (kind === 'form') onSource({ kind: 'form' });
          else if (source.kind !== 'file') document.getElementById('resume-file')?.click();
        }}
        options={[
          { value: 'form', label: s.form },
          { value: 'file', label: s.file },
        ]}
      />
      <div className="flex flex-col gap-1">
        <label
          className={cn(
            'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-highest',
            focusRing,
          )}
        >
          <SvgIcon d={ic_upload_file} size={18} />
          <input
            id="resume-file"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            onChange={(e) => {
              void choose(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {source.kind === 'file' ? s.change : s.choose}
        </label>
        <p className="text-body-sm text-on-surface-variant" role="status">
          {reading
            ? fmt(s.reading, { name: reading })
            : source.kind === 'file'
              ? fmt(s.loaded, {
                  name: source.name,
                  words: source.input.text.match(/\S+/g)?.length ?? 0,
                  pages: source.input.pages,
                })
              : s.hint}
        </p>
        {error && <ErrorNotice message={error} onDismiss={() => setError(null)} />}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="resume-job-ad" className="text-label-md font-medium text-on-surface">
          {s.jobAd}
        </label>
        <textarea
          id="resume-job-ad"
          rows={4}
          value={jobAd}
          maxLength={8000}
          onChange={(e) => onJobAd(e.target.value)}
          className="w-full rounded-lg bg-surface-container-low p-2 text-body-md text-on-surface focus:bg-surface-container-lowest focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
        />
        <p className="text-body-sm text-on-surface-variant">{s.jobAdHint}</p>
      </div>
    </StudioPanel>
  );
}
