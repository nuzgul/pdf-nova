import type { ReactNode } from 'react';

/** The centred card the sign-in, sign-up and password pages share. */
export function AuthCard({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-12 sm:py-16">
      <header className="flex flex-col gap-1">
        <h1 className="text-headline-lg tracking-tight text-on-surface">{title}</h1>
        {intro && <p className="text-body-md text-on-surface-variant">{intro}</p>}
      </header>
      <div className="flex flex-col gap-5 rounded-2xl bg-surface-container-lowest p-5 shadow-sm sm:p-6">
        {children}
      </div>
      {footer && <p className="text-center text-body-md text-on-surface-variant">{footer}</p>}
    </div>
  );
}

/** "or" rule between social buttons and the email form. */
export function OrDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-label-sm text-on-surface-variant" role="separator">
      <span className="h-px flex-1 bg-outline-variant" />
      {label}
      <span className="h-px flex-1 bg-outline-variant" />
    </div>
  );
}
