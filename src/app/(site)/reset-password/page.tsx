import { AuthCard } from '@/features/account/AuthCard';
import { AuthUnavailable } from '@/features/account/AuthUnavailable';
import { first } from '@/features/account/page-helpers';
import { ResetPasswordForm } from '@/features/account/PasswordResetForms';
import { ButtonLink } from '@/components/ui/Button';
import { buildMetadata } from '@/lib/seo/metadata';
import { getPublicAuthInfo } from '@/services/auth/instance';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Choose a new password',
  description: 'Choose a new password for your PDF NOVA account.',
  path: '/reset-password',
  noindex: true,
});

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const info = getPublicAuthInfo();
  if (!info.configured) return <AuthUnavailable title="Choose a new password" />;
  const search = await searchParams;
  const token = first(search.token);
  // Better Auth sends ?error=INVALID_TOKEN when the emailed link is expired or already used.
  if (!info.canSendEmail || !token || first(search.error)) {
    return (
      <AuthCard
        title="Choose a new password"
        intro={
          info.canSendEmail
            ? 'This link has expired or was already used.'
            : 'Password reset by email is not available yet on this site.'
        }
      >
        {info.canSendEmail && (
          <ButtonLink href="/forgot-password" block>
            Request a new link
          </ButtonLink>
        )}
        <ButtonLink href="/sign-in" variant="tonal" block>
          Back to sign in
        </ButtonLink>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Choose a new password" intro="Pick a password you do not use anywhere else.">
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
