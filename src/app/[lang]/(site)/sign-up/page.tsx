import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { AccountMessages } from '@/features/account/AccountMessages';
import { AuthCard } from '@/features/account/AuthCard';
import { AuthUnavailable } from '@/features/account/AuthUnavailable';
import { authPageContext } from '@/features/account/page-helpers';
import { SignUpForm } from '@/features/account/SignUpForm';
import { localizePath } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { captchaSiteKey } from '@/services/security/turnstile';
import { buildMetadata } from '@/lib/seo/metadata';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return buildMetadata({
    title: m.account.signUp.meta.title,
    description: m.account.signUp.meta.description,
    path: '/sign-up',
    locale,
    noindex: true,
  });
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, m } = await getT();
  const t = m.account.signUp;
  const { info, next } = await authPageContext(searchParams);
  if (!info.configured) {
    return (
      <AccountMessages>
        <AuthUnavailable title={t.title} />
      </AccountMessages>
    );
  }

  return (
    <AccountMessages>
      <AuthCard
        title={t.title}
        intro={t.intro}
        footer={
          <>
            {t.footer}{' '}
            <Link
              href={
                next === localizePath(locale, '/account')
                  ? '/sign-in'
                  : `/sign-in?next=${encodeURIComponent(next)}`
              }
              className="text-primary underline underline-offset-2"
            >
              {t.footerLink}
            </Link>
          </>
        }
      >
        <SignUpForm
          providers={info.providers}
          next={next}
          canSendEmail={info.canSendEmail}
          captchaSiteKey={captchaSiteKey()}
        />
      </AuthCard>
    </AccountMessages>
  );
}
