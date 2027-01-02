'use client';

import { ButtonLink } from '@/components/ui/Button';
import { AuthCard } from './AuthCard';
import { useAccountForms } from './useAccountForms';

/** Shown instead of a form when this deployment has no AUTH_SECRET (accounts off). Honest, not a dead form. */
export function AuthUnavailable({ title }: { title: string }) {
  const { t } = useAccountForms();
  return (
    <AuthCard title={title} intro={t.errors.notSetUp}>
      <p className="text-body-md text-on-surface-variant">{t.unavailable.body}</p>
      <ButtonLink href="/tools" block>
        {t.common.continueAsGuest}
      </ButtonLink>
    </AuthCard>
  );
}
