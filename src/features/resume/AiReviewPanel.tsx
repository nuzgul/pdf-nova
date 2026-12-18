'use client';
import { useState } from 'react';
import { ic_auto_awesome, ic_content_copy, ic_undo } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import type en from '@/i18n/messages/en/workspaces/resume';
import { postJson } from '@/features/cloud/api-client';
import { UpgradeNotice, useUpgradeMessage } from '@/features/cloud/CloudShared';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import { applyFix } from '@/lib/resume/apply-fix';
import { resumeToText, type Resume } from '@/lib/resume/model';
import type { ResumeAiRequest, ResumeAiResponse, ResumeReview, Severity } from '@/services/ai/resume-types';
import { cn } from '@/lib/utils/cn';
import { planAllows, planNameFor } from './access';
import type { Source } from './SourceCard';

type T = typeof en;
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const ORDER: Severity[] = ['high', 'medium', 'low'];
const SEVERITY_STYLE: Record<Severity, string> = {
  high: 'bg-error-container text-on-error-container',
  medium: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100',
  low: 'bg-surface-container-high text-on-surface-variant',
};
const secondary = cn(
  'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface hover:bg-surface-container-highest disabled:opacity-50',
  focusRing,
);

/**
 * "Find weak points with AI" and "Import into builder" (Pro, resume.ai-review). Cards come from /api/ai/resume, which
 * enforces the plan on the server; the panel only mirrors it. Apply changes the form (exact text match) and can be undone.
 */
export function AiReviewPanel({
  t,
  locked,
  signedIn,
  source,
  jobAd,
  resume,
  onResume,
  onQuickFixed,
  onImported,
}: {
  t: T;
  locked: boolean;
  signedIn: boolean;
  source: Source;
  jobAd: string;
  resume: Resume;
  onResume: (next: Resume) => void;
  /** "Quick fix with AI" finished: the workspace puts the rewritten resume in the form (and keeps the old one for Undo). */
  onQuickFixed: (fixed: Resume, changes: string[]) => void;
  /** The imported resume replaced the form. */
  onImported?: () => void;
}) {
  const a = t.ai;
  const { locale } = useI18n();
  const upgradeMessage = useUpgradeMessage();
  const task = useTask<void>();
  const [review, setReview] = useState<ResumeReview | null>(null);
  const [applied, setApplied] = useState<Set<number>>(new Set());
  const [missed, setMissed] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState<number | null>(null);
  const [refused, setRefused] = useState<{ signedIn: boolean; message?: string } | null>(null);
  const [imported, setImported] = useState<Resume | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const sourceText = source.kind === 'file' ? source.input.text : resumeToText(resume);
  const formSource = source.kind === 'form';
  const cards = (review?.weakPoints ?? [])
    .map((p, index) => ({ p, index }))
    .sort((x, y) => ORDER.indexOf(x.p.severity) - ORDER.indexOf(y.p.severity) || x.index - y.index);

  async function call(mode: ResumeAiRequest['mode']) {
    setRefused(null);
    setDone(null);
    const access = await planAllows(['resume.ai-review']);
    if (!access.allowed) {
      setRefused({ signedIn: access.signedIn });
      return;
    }
    const body: ResumeAiRequest = {
      mode,
      text: sourceText,
      locale,
      ...(mode !== 'import' && jobAd.trim() ? { jobAd } : {}),
    };
    await task.run(async (step, signal) => {
      step(mode === 'fix' ? a.quickFixRunning : a.running);
      try {
        const answer = await postJson<ResumeAiResponse>('/api/ai/resume', body, signal);
        if (answer.mode === 'review') {
          setReview(answer.review);
          setApplied(new Set());
          setMissed(new Set());
        } else if (answer.mode === 'fix') {
          // The old review's "Now" texts no longer match the rewritten resume.
          setReview(null);
          onQuickFixed(answer.resume, answer.changes);
        } else {
          setImported(answer.resume);
        }
      } catch (error) {
        const message = upgradeMessage(error);
        if (message) setRefused({ signedIn, message });
        throw error;
      }
    });
  }

  function apply(indexes: number[]) {
    let next = resume;
    const ok = new Set(applied);
    const bad = new Set(missed);
    for (const i of indexes) {
      const p = review!.weakPoints[i];
      const changed = applyFix(next, p.original, p.suggestion);
      if (changed) {
        next = changed;
        ok.add(i);
        bad.delete(i);
      } else bad.add(i);
    }
    if (next !== resume) onResume(next);
    setApplied(ok);
    setMissed(bad);
  }

  function undo(indexes: number[]) {
    let next = resume;
    const ok = new Set(applied);
    for (const i of indexes) {
      const p = review!.weakPoints[i];
      const changed = applyFix(next, p.suggestion, p.original);
      if (changed) next = changed;
      ok.delete(i);
    }
    if (next !== resume) onResume(next);
    setApplied(ok);
  }

  async function copy(i: number) {
    try {
      await navigator.clipboard.writeText(review!.weakPoints[i].suggestion);
      setCopied(i);
    } catch {
      setCopied(null);
    }
  }

  const pending = cards.filter(({ p, index }) => p.original && !applied.has(index)).map(({ index }) => index);
  const showNotice = locked || refused;
  const notice = showNotice ? (
    refused?.message ? (
      <UpgradeNotice message={refused.message} signIn={!refused.signedIn} />
    ) : (
      <UpgradeNotice
        message={fmt(t.pro.aiRequired, { plan: planNameFor('resume.ai-review') })}
        signIn={!(refused ? refused.signedIn : signedIn)}
      />
    )
  ) : null;
  const shown = showNotice ? null : review;

  return (
    <StudioPanel title={a.title} icon={ic_auto_awesome} headingLevel="h2">
      <p className="text-body-sm text-on-surface-variant">{a.intro}</p>
      {notice}
      {task.state.status === 'error' && <ErrorNotice message={task.state.message} onDismiss={task.reset} />}
      <div className="flex flex-col gap-1.5 rounded-xl bg-primary-fixed/40 p-3">
        <button
          type="button"
          disabled={task.running || !sourceText.trim()}
          onClick={() => void call('fix')}
          className={cn(
            'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-label-md font-semibold text-on-primary disabled:opacity-50',
            focusRing,
          )}
        >
          <SvgIcon d={ic_auto_awesome} size={18} />
          {a.quickFix}
        </button>
        <p className="text-body-sm text-on-primary-fixed">{a.quickFixNote}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={task.running || !sourceText.trim()}
          onClick={() => void call('review')}
          className={secondary}
        >
          <SvgIcon d={ic_auto_awesome} size={18} />
          {a.run}
        </button>
        {source.kind === 'file' && (
          <button
            type="button"
            disabled={task.running || !sourceText.trim()}
            onClick={() => void call('import')}
            className={secondary}
          >
            {a.importRun}
          </button>
        )}
      </div>
      {source.kind === 'file' && <p className="text-body-sm text-on-surface-variant">{a.importNote}</p>}
      {task.running && (
        <ProcessingNotice
          onDevice={false}
          step={task.state.status === 'running' ? task.state.step : ''}
          onCancel={task.cancel}
        />
      )}
      {imported && (
        <div
          role="alertdialog"
          aria-label={a.importConfirm}
          className="flex flex-col gap-2 rounded-xl bg-primary-fixed/50 p-3"
        >
          <p className="text-body-sm text-on-primary-fixed">{a.importConfirm}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onResume(imported);
                setImported(null);
                setReview(null);
                setDone(a.imported);
                onImported?.();
              }}
              className={cn(
                'min-h-10 rounded-lg bg-primary px-3 text-label-md font-semibold text-on-primary',
                focusRing,
              )}
            >
              {a.importReplace}
            </button>
            <button type="button" onClick={() => setImported(null)} className={secondary}>
              {a.importKeep}
            </button>
          </div>
        </div>
      )}
      {done && (
        <p role="status" className="text-body-sm text-on-surface">
          {done}
        </p>
      )}
      {shown ? (
        <div className="flex flex-col gap-3">
          {shown.summary && (
            <p className="text-body-sm text-on-surface">
              <span className="font-semibold">{a.summary}: </span>
              {shown.summary}
            </p>
          )}
          <p className="text-body-sm text-on-surface-variant" role="status">
            {cards.length ? fmt(a.found, { count: cards.length }) : a.none}
          </p>
          {cards.length > 0 && formSource && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!pending.length}
                onClick={() => apply(pending)}
                className={secondary}
              >
                {a.applyAll}
              </button>
              <button
                type="button"
                disabled={!applied.size}
                onClick={() => undo([...applied])}
                className={secondary}
              >
                <SvgIcon d={ic_undo} size={18} />
                {a.undoAll}
              </button>
            </div>
          )}
          <ul className="flex flex-col gap-2">
            {cards.map(({ p, index }) => (
              <li key={index} className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-label-sm font-semibold',
                      SEVERITY_STYLE[p.severity],
                    )}
                  >
                    {a.severity[p.severity]}
                  </span>
                  <span className="text-label-sm text-on-surface-variant">{a.sections[p.section]}</span>
                </div>
                <p className="text-label-md font-semibold text-on-surface">{p.issue}</p>
                {p.original && (
                  <p className="text-body-sm text-on-surface-variant">
                    <span className="font-semibold">{a.original}: </span>
                    <q className="[quotes:none]">{p.original}</q>
                  </p>
                )}
                <p className="text-body-sm text-on-surface">
                  <span className="font-semibold">{a.suggestion}: </span>
                  {p.suggestion}
                </p>
                {missed.has(index) && <p className="text-body-sm text-error">{a.notFound}</p>}
                {copied === index && (
                  <p role="status" className="text-body-sm text-on-surface-variant">
                    {a.copied}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {formSource &&
                    p.original &&
                    (applied.has(index) ? (
                      <button type="button" onClick={() => undo([index])} className={secondary}>
                        <SvgIcon d={ic_undo} size={18} />
                        {a.undo}
                        <span className="sr-only"> ({a.applied})</span>
                      </button>
                    ) : (
                      <button type="button" onClick={() => apply([index])} className={secondary}>
                        {a.apply}
                      </button>
                    ))}
                  <button type="button" onClick={() => void copy(index)} className={secondary}>
                    <SvgIcon d={ic_content_copy} size={18} />
                    {a.copy}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-body-sm text-on-surface-variant">{a.check}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2 opacity-60">
          <p className="text-body-sm text-on-surface-variant">{a.example}</p>
          <div aria-hidden className="h-16 rounded-xl bg-surface-container-low" />
          <div aria-hidden className="h-16 rounded-xl bg-surface-container-low" />
        </div>
      )}
    </StudioPanel>
  );
}
