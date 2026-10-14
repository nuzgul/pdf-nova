import Link from 'next/link';
import { AuthCard } from '@/features/account/AuthCard';
import { AuthUnavailable } from '@/features/account/AuthUnavailable';
import { socialErrorMessage } from '@/features/account/error-messages';
import { authPageContext, first } from '@/features/account/page-helpers';
import { SignInForm } from '@/features/account/SignInForm';
import { buildMetadata } from '@/lib/seo/metadata';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Sign in',
  description: 'Sign in to your PDF NOVA account.',
  path: '/sign-in',
  noindex: true,
});

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { info, next, search } = await authPageContext(searchParams);
  if (!info.configured) return <AuthUnavailable title="Sign in" />;

  const errorCode = first(search.error);
  const notice = first(search.verified)
    ? 'Your email is verified. Sign in to continue.'
    : first(search.reset)
      ? 'Your password was changed. Sign in with the new one.'
      : undefined;
  return (
    <AuthCard
      title="Sign in"
      intro="Welcome back. Your files stay in your browser either way."
      footer={
        <>
          New to PDF NOVA?{' '}
          <Link
            href={next === '/account' ? '/sign-up' : `/sign-up?next=${encodeURIComponent(next)}`}
            className="text-primary underline underline-offset-2"
          >
            Create an account
          </Link>
        </>
      }
    >
      <SignInForm
        providers={info.providers}
        next={next}
        notice={notice}
        initialError={socialErrorMessage(errorCode) ?? undefined}
        limitReached={errorCode === 'SESSION_LIMIT_REACHED'}
        secondStep={first(search.twoFactor) === '1'}
      />
    </AuthCard>
  );
}
