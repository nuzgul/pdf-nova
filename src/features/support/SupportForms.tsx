'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { buttonClasses } from '@/components/ui/Button';
import { Turnstile } from '@/components/ui/Turnstile';
import { withBasePath } from '@/config/base-path';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import Link from '@/i18n/Link';
import { fmtNodes } from '@/i18n/nodes';
import en from '@/i18n/messages/en/workspaces/support';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { cn } from '@/lib/utils/cn';

/**
 * Help & Support forms: the new-request form and the reply box of a ticket. Both post multipart forms to
 * /api/support/*; the server validates everything again and decides who may write to a ticket.
 */
const CATEGORIES = Object.keys(en.categories) as (keyof typeof en.categories)[];
const MESSAGE_MAX = 10_000;
const ATTACHMENT_MB = 5;
const ACCEPT = '.pdf,.png,.jpg,.jpeg,.txt,application/pdf,image/png,image/jpeg,text/plain';
/** Hidden anti-spam field (kept in a constant: the icon scanner reads `name="…"` literals). */
const HONEYPOT = 'website';

const inputClass =
  'w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-body-md text-on-surface placeholder:text-outline read-only:bg-surface-container-low read-only:text-on-surface-variant';

/** A labelled control. `field` is the form field name (not `name`: the icon scanner reads `name="…"` as an icon). */
function Field({
  label,
  field,
  hint,
  children,
}: {
  label: string;
  field: string;
  hint?: string;
  children: (props: { id: string; name: string }) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md text-on-surface">
        {label}
      </label>
      {children({ id, name: field })}
      {hint && <p className="text-body-sm text-on-surface-variant">{hint}</p>}
    </div>
  );
}

/** POSTs a form; resolves to the JSON body, or throws the text to show. */
function usePost() {
  const { locale } = useI18n();
  const errors = useScopedMessages('errors');
  const t = useWorkspaceMessages('support', en);
  return async (endpoint: string, form: FormData): Promise<Record<string, unknown>> => {
    let res: Response;
    try {
      res = await fetch(withBasePath(endpoint), { method: 'POST', body: form });
    } catch {
      throw new Error(t.form.networkError);
    }
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (res.ok && data) return data;
    const error = (data?.error ?? {}) as {
      key?: string;
      params?: Record<string, string | number>;
      message?: string;
    };
    throw new Error(errorText(error, errors, locale) || t.form.networkError);
  };
}

const ErrorText = ({ children }: { children: string | null }) =>
  children ? (
    <p role="alert" className="rounded-lg bg-error-container/60 p-3 text-body-sm text-on-error-container">
      {children}
    </p>
  ) : null;

export function SupportForm({
  signedIn,
  name,
  email,
  supportEmail,
  captchaSiteKey,
}: {
  signedIn: boolean;
  name: string;
  email: string;
  supportEmail: string;
  captchaSiteKey: string | null;
}) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('support', en);
  const post = usePost();
  const router = useRouter();
  const openedAt = useRef(0);
  const errors = useScopedMessages('errors');
  const captchaToken = useRef<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ ref: string; emailSent: boolean; email: string } | null>(null);

  useEffect(() => {
    openedAt.current = Date.now();
  }, [done]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    form.set('elapsed', String(Date.now() - openedAt.current));
    form.set('locale', locale);
    if (captchaToken.current) form.set('captchaToken', captchaToken.current);
    setBusy(true);
    setError(null);
    try {
      const data = await post('/api/support/tickets', form);
      setDone({
        ref: String(data.ref),
        emailSent: data.emailSent === true,
        email: String(form.get('email') ?? email),
      });
      if (signedIn) router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setCaptchaReset((n) => n + 1); // a token works once
    }
  }

  if (done) {
    const note = done.emailSent
      ? fmt(signedIn ? t.form.successEmailed : t.form.successGuestEmailed, { email: done.email })
      : signedIn
        ? t.form.successNoEmail
        : fmt(t.form.successGuestNoEmail, { email: supportEmail });
    return (
      <div
        role="status"
        className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
      >
        <h2 className="text-headline-sm text-on-surface">{t.form.successTitle}</h2>
        <p className="text-body-md text-on-surface">
          {fmtNodes(t.form.successRef, {
            ref: (
              <strong data-testid="ticket-ref" className="font-mono">
                {done.ref}
              </strong>
            ),
          })}
        </p>
        <p className="text-body-md text-on-surface-variant">{note}</p>
        <div className="flex flex-wrap gap-2">
          {signedIn && (
            <Link href={`/support/ticket/${done.ref}`} className={buttonClasses({ size: 'sm' })}>
              {t.form.viewTicket}
            </Link>
          )}
          <button
            type="button"
            className={buttonClasses({ variant: 'neutral', size: 'sm' })}
            onClick={() => setDone(null)}
          >
            {t.form.another}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      className="relative flex flex-col gap-4 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
    >
      <h2 className="text-headline-sm text-on-surface">{t.form.title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field field="name" label={t.form.name}>
          {(p) => (
            <input
              {...p}
              required
              maxLength={100}
              autoComplete="name"
              defaultValue={name}
              className={inputClass}
            />
          )}
        </Field>
        <Field field="email" label={t.form.email} hint={signedIn ? t.form.emailAccount : undefined}>
          {(p) => (
            <input
              {...p}
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              defaultValue={email}
              readOnly={signedIn}
              className={inputClass}
            />
          )}
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field field="subject" label={t.form.subject}>
          {(p) => <input {...p} required minLength={3} maxLength={150} className={inputClass} />}
        </Field>
        <Field field="category" label={t.form.category}>
          {(p) => (
            <select {...p} defaultValue="general" className={inputClass}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t.categories[c]}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <Field
        field="message"
        label={t.form.message}
        hint={fmt(t.form.messageHint, { max: MESSAGE_MAX.toLocaleString(locale) })}
      >
        {(p) => (
          <textarea
            {...p}
            required
            minLength={10}
            maxLength={MESSAGE_MAX}
            rows={7}
            className={cn(inputClass, 'min-h-40')}
          />
        )}
      </Field>
      <Field
        field="file"
        label={t.form.attachment}
        hint={fmt(t.form.attachmentHint, { size: ATTACHMENT_MB })}
      >
        {(p) => <input {...p} type="file" accept={ACCEPT} className="text-body-sm text-on-surface-variant" />}
      </Field>
      {/* Honeypot: off-screen and skipped by keyboard and screen readers; bots that fill every field are refused. */}
      <div aria-hidden="true" className="absolute -start-[10000px] h-px w-px overflow-hidden">
        <label>
          {t.form.honeypot}
          <input name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <Turnstile
        siteKey={captchaSiteKey}
        action="support_ticket"
        resetKey={captchaReset}
        onToken={(token) => (captchaToken.current = token)}
        onError={() => setError(errorText({ key: 'api.captchaRequired' }, errors, locale))}
      />
      <ErrorText>{error}</ErrorText>
      <div>
        <button type="submit" disabled={busy} className={buttonClasses()}>
          {busy ? t.form.sending : t.form.submit}
        </button>
      </div>
    </form>
  );
}

/** Reply box and Close button of a ticket page (customer side). */
export function TicketReply({
  ticketRef,
  guestKey,
  closed,
}: {
  ticketRef: string;
  /** The guest's private key from the link (undefined for signed-in customers). */
  guestKey?: string;
  closed: boolean;
}) {
  const t = useWorkspaceMessages('support', en).ticket;
  const post = usePost();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const endpoint = `/api/support/tickets/${ticketRef}`;

  async function run(form: FormData, after?: () => void) {
    if (guestKey) form.set('key', guestKey);
    setBusy(true);
    setError(null);
    setSent(false);
    try {
      await post(endpoint, form);
      after?.();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function onReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    form.set('action', 'reply');
    void run(form, () => {
      element.reset();
      setSent(true);
    });
  }

  function onClose() {
    if (!window.confirm(t.closeConfirm)) return;
    const form = new FormData();
    form.set('action', 'close');
    void run(form);
  }

  return (
    <form
      onSubmit={onReply}
      className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
    >
      <Field field="message" label={t.replyLabel} hint={closed ? t.closed : t.reopenNote}>
        {(p) => (
          <textarea {...p} required maxLength={MESSAGE_MAX} rows={5} className={cn(inputClass, 'min-h-32')} />
        )}
      </Field>
      <Field field="file" label={t.attachment}>
        {(p) => <input {...p} type="file" accept={ACCEPT} className="text-body-sm text-on-surface-variant" />}
      </Field>
      <ErrorText>{error}</ErrorText>
      {sent && (
        <p role="status" className="text-body-sm text-tertiary">
          {t.sent}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={buttonClasses({ size: 'sm' })}>
          {busy ? t.sending : t.send}
        </button>
        {!closed && (
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className={buttonClasses({ variant: 'neutral', size: 'sm' })}
          >
            {t.close}
          </button>
        )}
      </div>
    </form>
  );
}
