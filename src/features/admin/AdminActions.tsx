'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { withBasePath } from '@/config/base-path';
import { useI18n, useLocalePath } from '@/i18n/client';
import { errorText, type ErrorParams } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/admin';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { cn } from '@/lib/utils/cn';

/**
 * Client pieces of the admin dashboard: every change is a POST to an /api/admin route (which re-checks the
 * admin's role on the server), then the server-rendered page refreshes. Sensitive actions ask for
 * confirmation (and a reason when the server requires one) in a native <dialog>.
 */
type Failure = { key?: string; params?: ErrorParams; message?: string; status?: number };

async function post(endpoint: string, body: Record<string, unknown>): Promise<Failure | null> {
  try {
    const res = await fetch(withBasePath(endpoint), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) return null;
    const data = (await res.json().catch(() => null)) as { error?: Failure } | null;
    return { ...data?.error, status: res.status };
  } catch {
    return {};
  }
}

/** A failed post in the admin language: its message key translated (admin-errors / errors.api), else its English. */
function useFailureText(): (failure: Failure) => string {
  const t = useWorkspaceMessages('admin', en).actions;
  const { locale } = useI18n();
  const messages = {
    ...(useScopedMessages('errors') as object | undefined),
    ...(useScopedMessages('admin-errors') as object | undefined),
  };
  return (failure) =>
    failure.status === undefined
      ? t.networkError
      : errorText(failure, messages, locale) || fmt(t.requestFailed, { status: failure.status });
}

/** `confirm`: the button inside the dialog. A dangerous action is solid red only there; its trigger is a soft pill. */
const buttonClass = (tone: 'danger' | 'primary' | 'neutral', confirm = false) =>
  cn(
    'inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-label-md font-semibold transition-colors disabled:opacity-50',
    tone === 'danger' &&
      (confirm
        ? 'bg-error text-on-error hover:opacity-90'
        : 'bg-error/10 text-error hover:bg-error hover:text-on-error'),
    tone === 'primary' && 'bg-primary-container text-on-primary hover:bg-primary',
    tone === 'neutral' && 'border border-outline-variant text-on-surface hover:bg-surface-container',
  );

export function ActionButton({
  endpoint,
  body,
  label,
  confirm,
  reason,
  tone = 'neutral',
  redirectTo,
}: {
  endpoint: string;
  body: Record<string, unknown>;
  label: string;
  /** Confirmation text; omit for harmless actions. */
  confirm?: string;
  /** Ask for a reason (sent as `reason`). */
  reason?: string;
  tone?: 'danger' | 'primary' | 'neutral';
  /** Locale-free page to open after success (e.g. the list, once the item is deleted) instead of refreshing. */
  redirectTo?: string;
}) {
  const router = useRouter();
  const localePath = useLocalePath();
  const t = useWorkspaceMessages('admin', en).actions;
  const failureText = useFailureText();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [why, setWhy] = useState('');

  async function run() {
    setBusy(true);
    setError(null);
    const failure = await post(endpoint, reason ? { ...body, reason: why } : body);
    setBusy(false);
    if (failure) return setError(failureText(failure));
    dialog.current?.close();
    setWhy('');
    if (redirectTo) router.push(localePath(redirectTo));
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        disabled={busy}
        className={buttonClass(tone)}
        onClick={() => (confirm || reason ? dialog.current?.showModal() : void run())}
      >
        {label}
      </button>
      {error && !confirm && !reason && (
        <span role="alert" className="ms-2 text-label-sm text-error">
          {error}
        </span>
      )}
      {(confirm || reason) && (
        <dialog
          ref={dialog}
          className="motion-pop m-auto w-[min(440px,calc(100vw-32px))] rounded-2xl bg-surface-container-lowest p-6 text-on-surface shadow-xl backdrop:bg-black/40"
          aria-label={label}
        >
          <form
            method="dialog"
            onSubmit={(e) => {
              e.preventDefault();
              void run();
            }}
          >
            <h2 className="text-title-lg">{label}</h2>
            {confirm && <p className="my-3 text-body-md">{confirm}</p>}
            {reason && (
              <label className="my-3 block text-label-md">
                {reason}
                <textarea
                  required
                  maxLength={300}
                  value={why}
                  onChange={(e) => setWhy(e.target.value)}
                  className="mt-1 block h-20 w-full rounded-lg border border-outline-variant bg-surface p-2 text-body-sm"
                />
              </label>
            )}
            {error && (
              <p role="alert" className="mb-3 text-body-sm text-error">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={buttonClass('neutral')}
                onClick={() => dialog.current?.close()}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={busy}
                className={buttonClass(tone === 'neutral' ? 'primary' : tone, true)}
              >
                {busy ? t.working : t.confirm}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'select' | 'textarea';
  options?: { value: string; label: string }[];
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  step?: string;
  /** Textareas: longest accepted text (default 300). */
  maxLength?: number;
}

/** A small form posting `{ ...base, ...fields }` (numbers sent as numbers, empty optional numbers as null). */
export function ActionForm({
  endpoint,
  base,
  fields,
  submit,
  confirm,
  resetOnSuccess,
}: {
  endpoint: string;
  base: Record<string, unknown>;
  fields: FormField[];
  submit: string;
  confirm?: string;
  /** Empty the form after a successful post (e.g. a reply box). */
  resetOnSuccess?: boolean;
}) {
  const router = useRouter();
  const t = useWorkspaceMessages('admin', en).actions;
  const failureText = useFailureText();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirm && !window.confirm(confirm)) return;
    const element = event.currentTarget;
    const form = new FormData(element);
    const body: Record<string, unknown> = { ...base };
    for (const f of fields) {
      const raw = String(form.get(f.name) ?? '').trim();
      body[f.name] = f.type === 'number' ? (raw === '' ? null : Number(raw)) : raw;
    }
    setBusy(true);
    setError(null);
    setDone(false);
    const failure = await post(endpoint, body);
    setBusy(false);
    if (failure) return setError(failureText(failure));
    if (resetOnSuccess) element.reset();
    setDone(true);
    router.refresh();
  }

  const input =
    'mt-1 block w-full rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  return (
    <form onSubmit={(e) => void onSubmit(e)} className="flex flex-wrap items-end gap-3">
      {fields.map((f) => (
        <label
          key={f.name}
          className={cn('text-label-md', f.type === 'textarea' ? 'w-full' : 'min-w-40 flex-1')}
        >
          {f.label}
          {f.type === 'select' ? (
            <select name={f.name} defaultValue={f.defaultValue} required={f.required} className={input}>
              {f.options?.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : f.type === 'textarea' ? (
            <textarea
              name={f.name}
              defaultValue={f.defaultValue}
              required={f.required}
              maxLength={f.maxLength ?? 300}
              placeholder={f.placeholder}
              className={cn(input, (f.maxLength ?? 300) > 300 ? 'h-40' : 'h-20')}
            />
          ) : (
            <input
              name={f.name}
              type={f.type}
              step={f.step}
              defaultValue={f.defaultValue}
              required={f.required}
              placeholder={f.placeholder}
              className={input}
            />
          )}
        </label>
      ))}
      <button type="submit" disabled={busy} className={buttonClass('primary')}>
        {busy ? t.saving : submit}
      </button>
      {error && (
        <p role="alert" className="w-full text-body-sm text-error">
          {error}
        </p>
      )}
      {done && !error && (
        <p role="status" className="w-full text-body-sm text-tertiary">
          {t.saved}
        </p>
      )}
    </form>
  );
}
