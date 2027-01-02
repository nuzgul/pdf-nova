import type { Metadata } from 'next';
import { AccountMessages } from '@/features/account/AccountMessages';
import { AuthCard } from '@/features/account/AuthCard';
import { AuthUnavailable } from '@/features/account/AuthUnavailable';
import { authPageContext } from '@/features/account/page-helpers';
import { ForgotPasswordForm } from '@/features/account/PasswordResetForms';
import { ButtonLink } from '@/components/ui/Button';
import { getT } from '@/i18n/server';
import { captchaSiteKey } from '@/services/security/turnstile';
import { buildMetadata } from '@/lib/seo/metadata';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return buildMetadata({
    title: m.account.forgotPassword.meta.title,
    description: m.account.forgotPassword.meta.description,
    path: '/forgot-password',
    locale,
    noindex: true,
  });
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { m } = await getT();
  const t = m.account.forgotPassword;
  const { info } = await authPageContext(searchParams);
  if (!info.configured) {
    return (
      <AccountMessages>
        <AuthUnavailable title={t.title} />
      </AccountMessages>
    );
  }

  if (!info.canSendEmail) {
    return (
      <AuthCard title={t.title} intro={t.unavailableIntro}>
        <p className="text-body-md text-on-surface-variant">{t.unavailableBody}</p>
        <ButtonLink href="/sign-in" variant="tonal" block>
          {t.backToSignIn}
        </ButtonLink>
      </AuthCard>
    );
  }
  return (
    <AccountMessages>
      <AuthCard title={t.title} intro={t.intro}>
        <ForgotPasswordForm captchaSiteKey={captchaSiteKey()} />
      </AuthCard>
    </AccountMessages>
  );
}
