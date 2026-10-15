'use client';

import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { ic_visibility, ic_visibility_off } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import en from '@/i18n/messages/en/workspaces/account-forms';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { cn } from '@/lib/utils/cn';

const inputClasses =
  'w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-body-md text-on-surface placeholder:text-outline disabled:opacity-60';

interface FieldProps extends Omit<ComponentProps<'input'>, 'id' | 'name'> {
  label: string;
  /** The form field name (FormData key). Not called `name` so the icon scanner does not read it as an icon. */
  field: string;
  hint?: ReactNode;
}

/** A labelled text input; the hint is announced with the input. */
export function TextField({ label, field, hint, className, ...props }: FieldProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md text-on-surface">
        {label}
      </label>
      <input
        id={id}
        name={field}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={cn(inputClasses, className)}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-body-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Password input with a show/hide switch (so people can check what they typed on a phone). */
export function PasswordField({ label, field, hint, className, ...props }: FieldProps) {
  const id = useId();
  const t = useWorkspaceMessages('account-forms', en);
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md text-on-surface">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={field}
          type={shown ? 'text' : 'password'}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={cn(inputClasses, 'pe-11', className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShown((value) => !value)}
          aria-label={shown ? t.common.hidePassword : t.common.showPassword}
          aria-pressed={shown}
          className="absolute inset-y-0 end-0 flex w-11 items-center justify-center rounded-e-xl text-on-surface-variant hover:text-on-surface"
        >
          <SvgIcon d={shown ? ic_visibility_off : ic_visibility} size={20} />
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

/** Error / success line under a form. Announced by screen readers when it changes. */
export function FormMessage({ tone, children }: { tone: 'error' | 'success' | 'info'; children: ReactNode }) {
  if (!children) return <p role="status" aria-live="polite" className="min-h-0" />;
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-xl px-3 py-2 text-body-sm',
        tone === 'error' && 'bg-error-container text-on-error-container',
        tone === 'success' && 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
        tone === 'info' && 'bg-surface-container text-on-surface',
      )}
    >
      {children}
    </p>
  );
}
