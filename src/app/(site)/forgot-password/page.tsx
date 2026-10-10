import { AuthCard } from '@/features/account/AuthCard';
import { AuthUnavailable } from '@/features/account/AuthUnavailable';
import { authPageContext } from '@/features/account/page-helpers';
import { ForgotPasswordForm } from '@/features/account/PasswordResetForms';
import { ButtonLink } from '@/components/ui/Button';
import { buildMetadata } from '@/lib/seo/metadata';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Reset password',
  description: 'Reset the password of your PDF NOVA account.',
  path: '/forgot-password',
  noindex: true,
});

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { info } = await authPageContext(searchParams);
  if (!info.configured) return <AuthUnavailable title="Reset password" />;

  if (!info.canSendEmail) {
    return (
      <AuthCard
        title="Reset password"
        intro="Password reset by email is not available yet on this site, because it cannot send email."
      >
        <p className="text-body-md text-on-surface-variant">
          If you cannot sign in, you can create a new account with a different email address. The free tools
          keep working without an account.
        </p>
        <ButtonLink href="/sign-in" variant="tonal" block>
          Back to sign in
        </ButtonLink>
      </AuthCard>
    );
  }
  return (
    <AuthCard
      title="Reset password"
      intro="Enter your email and we will send you a link to choose a new password."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
