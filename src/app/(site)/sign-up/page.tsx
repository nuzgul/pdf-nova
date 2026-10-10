import Link from 'next/link';
import { AuthCard } from '@/features/account/AuthCard';
import { AuthUnavailable } from '@/features/account/AuthUnavailable';
import { authPageContext } from '@/features/account/page-helpers';
import { SignUpForm } from '@/features/account/SignUpForm';
import { buildMetadata } from '@/lib/seo/metadata';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Create account',
  description: 'Create a free PDF NOVA account.',
  path: '/sign-up',
  noindex: true,
});

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { info, next } = await authPageContext(searchParams);
  if (!info.configured) return <AuthUnavailable title="Create account" />;

  return (
    <AuthCard
      title="Create account"
      intro="Free, with any email address. Every free tool also works without one."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href={next === '/account' ? '/sign-in' : `/sign-in?next=${encodeURIComponent(next)}`}
            className="text-primary underline underline-offset-2"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm providers={info.providers} next={next} canSendEmail={info.canSendEmail} />
    </AuthCard>
  );
}
