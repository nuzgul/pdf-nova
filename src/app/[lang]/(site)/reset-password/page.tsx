import type { Metadata } from 'next';
import { AccountMessages } from '@/features/account/AccountMessages';
import { AuthCard } from '@/features/account/AuthCard';
import { AuthUnavailable } from '@/features/account/AuthUnavailable';
import { first } from '@/features/account/page-helpers';
import { ResetPasswordForm } from '@/features/account/PasswordResetForms';
import { ButtonLink } from '@/components/ui/Button';
import { getT } from '@/i18n/server';
import { buildMetadata } from '@/lib/seo/metadata';
import { getPublicAuthInfo } from '@/services/auth/instance';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return buildMetadata({
    title: m.account.resetPassword.meta.title,
    description: m.account.resetPassword.meta.description,
    path: '/reset-password',
    locale,
    noindex: true,
  });
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { m } = await getT();
  const t = m.account.resetPassword;
  const info = getPublicAuthInfo();
  if (!info.configured) {
    return (
      <AccountMessages>
        <AuthUnavailable title={t.title} />
      </AccountMessages>
    );
  }
  const search = await searchParams;
  const token = first(search.token);
  // Better Auth sends ?error=INVALID_TOKEN when the emailed link is expired or already used.
  if (!info.canSendEmail || !token || first(search.error)) {
    return (
      <AuthCard title={t.title} intro={info.canSendEmail ? t.linkExpired : t.unavailableIntro}>
        {info.canSendEmail && (
          <ButtonLink href="/forgot-password" block>
            {t.requestNewLink}
          </ButtonLink>
        )}
        <ButtonLink href="/sign-in" variant="tonal" block>
          {t.backToSignIn}
        </ButtonLink>
      </AuthCard>
    );
  }
  return (
    <AccountMessages>
      <AuthCard title={t.title} intro={t.intro}>
        <ResetPasswordForm token={token} />
      </AuthCard>
    </AccountMessages>
  );
}
