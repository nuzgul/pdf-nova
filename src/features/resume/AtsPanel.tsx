'use client';
import { useState, type ReactNode } from 'react';
import { ic_check_circle, ic_error, ic_fact_check, ic_warning } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import Link from '@/i18n/Link';
import { fmt } from '@/i18n/format';
import type en from '@/i18n/messages/en/workspaces/resume';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { UpgradeNotice } from '@/features/cloud/CloudShared';
import { scoreResume, type AtsCheck, type AtsInput, type AtsResult } from '@/lib/resume/ats-score';
import { cn } from '@/lib/utils/cn';
import { planAllows, planNameFor } from './access';
import { focusField } from './ResumeForm';
import type { Source } from './SourceCard';

type T = typeof en;
/** The check's sentence in the page language: its message key and values, with item names translated. */
function detailText(c: AtsCheck, a: T['ats']): string {
  const template = (a.details as Record<string, string>)[c.key] ?? c.key;
  const items = a.items as Record<string, string>;
  const params = Object.fromEntries(
    Object.entries(c.params ?? {}).map(([k, v]) => [
      k,
      k === 'list'
        ? String(v)
            .split(',')
            .map((id) => items[id] ?? id)
            .join(', ')
        : v,
    ]),
  );
  return fmt(template, params);
}
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const STATUS_STYLE: Record<AtsCheck['status'], { icon: string; color: string }> = {
  pass: { icon: ic_check_circle, color: 'text-emerald-700 dark:text-emerald-400' },
  warn: { icon: ic_warning, color: 'text-amber-700 dark:text-amber-400' },
  fail: { icon: ic_error, color: 'text-error' },
};
const ringColor = (score: number) =>
  score >= 80
    ? 'text-emerald-600 dark:text-emerald-400'
    : score >= 55
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-error';

/** Score ring 0–100; `score` null draws the empty placeholder shown when the plan lacks the feature. */
function ScoreRing({ score, t }: { score: number | null; t: T }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div
      role={score === null ? 'presentation' : 'img'}
      aria-label={score === null ? undefined : fmt(t.ats.scoreLabel, { score })}
      className="relative size-32 shrink-0"
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="10"
          className="stroke-surface-container-high"
        />
        {score !== null && (
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - score / 100)}
            className={cn('stroke-current transition-[stroke-dashoffset]', ringColor(score))}
          />
        )}
      </svg>
      <span className="absolute inset-0 grid place-content-center text-center" aria-hidden>
        <span className="text-headline-sm font-bold text-on-surface">{score ?? '–'}</span>
        <span className="text-label-sm text-on-surface-variant">{t.ats.outOf}</span>
      </span>
    </div>
  );
}

/**
 * "Rate my resume" (Pro, resume.ats): the rule-based ATS check of the form or an uploaded file, run in the browser.
 * Guests and Free show the panel empty with the upgrade notice.
 */
export function AtsPanel({
  t,
  locked,
  signedIn,
  source,
  jobAd,
  formInput,
  formKey,
}: {
  t: T;
  /** The plan lacks `resume.ats` (client-side note; the click checks again). */
  locked: boolean;
  signedIn: boolean;
  source: Source;
  jobAd: string;
  /** The form as ATS input (text, pages, design columns), read when the button is clicked. */
  formInput: () => AtsInput;
  /** Changes whenever the form changes: a rating of an older form is marked as out of date. */
  formKey: string;
}) {
  const a = t.ats;
  const [run, setRun] = useState<{ result: AtsResult; source: Source['kind']; key: string } | null>(null);
  const [refused, setRefused] = useState<{ signedIn: boolean } | null>(null);

  async function rate() {
    setRefused(null);
    const access = await planAllows(['resume.ats']);
    if (!access.allowed) {
      setRefused({ signedIn: access.signedIn });
      return;
    }
    const base = source.kind === 'file' ? source.input : formInput();
    setRun({
      result: scoreResume({ ...base, jobAd: jobAd.trim() || undefined }),
      source: source.kind,
      key: formKey,
    });
  }

  const shown = locked || refused ? null : run;
  const result = shown?.result ?? null;
  const verdict = result ? (result.score >= 80 ? 'strong' : result.score >= 55 ? 'fair' : 'weak') : null;
  const stale = shown?.source === 'form' && source.kind === 'form' && shown.key !== formKey;
  const scanned =
    shown?.source === 'file' && result?.checks.find((c) => c.id === 'readable')?.status === 'fail';
  const notice: ReactNode =
    refused || locked ? (
      <UpgradeNotice
        message={fmt(t.pro.atsRequired, { plan: planNameFor('resume.ats') })}
        signIn={!(refused ? refused.signedIn : signedIn)}
      />
    ) : null;

  return (
    <StudioPanel title={a.title} icon={ic_fact_check} headingLevel="h2">
      {notice}
      <div className={cn('flex flex-col gap-3', !result && 'opacity-60')}>
        <div className="flex items-center gap-4">
          <ScoreRing score={result?.score ?? null} t={t} />
          <p className="text-body-md text-on-surface" role="status">
            {verdict ? a.verdicts[verdict] : a.example}
          </p>
        </div>
        {result ? (
          <ul className="flex flex-col gap-1.5">
            {result.checks.map((c) => {
              const style = STATUS_STYLE[c.status];
              const body = (
                <>
                  <SvgIcon d={style.icon} size={22} className={cn('mt-0.5 shrink-0', style.color)} />
                  <span className="flex min-w-0 flex-1 flex-col text-start">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2 text-label-md font-semibold text-on-surface">
                      <span>
                        {a.checks[c.id]}
                        <span className="sr-only"> ({a.status[c.status]})</span>
                      </span>
                      <span className="text-label-sm font-medium text-on-surface-variant">
                        {fmt(a.points, { points: c.points, max: c.max })}
                      </span>
                    </span>
                    <span className="text-body-sm text-on-surface-variant">{detailText(c, a)}</span>
                  </span>
                </>
              );
              const form = shown?.source === 'form';
              const canFocus = form && c.field && source.kind === 'form';
              return (
                <li key={c.id}>
                  {canFocus ? (
                    <button
                      type="button"
                      title={a.goToField}
                      onClick={() => focusField(c.field!)}
                      className={cn(
                        'flex w-full items-start gap-2 rounded-lg bg-surface-container-low p-2.5 hover:bg-surface-container',
                        focusRing,
                      )}
                    >
                      {body}
                    </button>
                  ) : (
                    <div className="flex items-start gap-2 rounded-lg bg-surface-container-low p-2.5">
                      {body}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div aria-hidden className="flex flex-col gap-1.5">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-12 rounded-lg bg-surface-container-low" />
            ))}
          </div>
        )}
        {result && (result.matched.length > 0 || result.missing.length > 0) && (
          <div className="flex flex-col gap-2 text-body-sm">
            {(
              [
                ['matched', result.matched],
                ['missing', result.missing],
              ] as const
            ).map(
              ([key, words]) =>
                words.length > 0 && (
                  <div key={key}>
                    <p className="font-semibold text-on-surface">{a[key]}</p>
                    <ul className="mt-1 flex flex-wrap gap-1">
                      {words.map((w) => (
                        <li
                          key={w}
                          className={cn(
                            'rounded-full px-2 py-0.5 text-label-sm',
                            key === 'matched'
                              ? 'bg-surface-container-high text-on-surface'
                              : 'bg-error-container text-on-error-container',
                          )}
                        >
                          {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                ),
            )}
          </div>
        )}
        {stale && <p className="text-body-sm text-on-surface-variant">{a.stale}</p>}
        {scanned && (
          <p className="text-body-sm text-on-surface">
            {a.scanTip}{' '}
            <Link href="/ocr-pdf" className="font-semibold text-primary underline-offset-2 hover:underline">
              {a.ocr}
            </Link>
          </p>
        )}
        {result && shown?.source === 'file' && (
          <p className="text-body-sm text-on-surface-variant">{a.fileFixes}</p>
        )}
      </div>
      <button
        type="button"
        disabled={source.kind === 'form' && !formInput().text.trim()}
        onClick={() => void rate()}
        className={cn(
          'inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-label-md font-semibold text-on-primary disabled:opacity-50',
          focusRing,
        )}
      >
        {a.run}
      </button>
    </StudioPanel>
  );
}
