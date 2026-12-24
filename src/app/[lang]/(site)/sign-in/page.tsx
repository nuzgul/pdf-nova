import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { AccountMessages } from '@/features/account/AccountMessages';
import { AuthCard } from '@/features/account/AuthCard';
import { AuthUnavailable } from '@/features/account/AuthUnavailable';
import { authPageContext, first } from '@/features/account/page-helpers';
import { SignInForm } from '@/features/account/SignInForm';
import { localizePath } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { captchaSiteKey } from '@/services/security/turnstile';
import { buildMetadata } from '@/lib/seo/metadata';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return buildMetadata({
    title: m.account.signIn.meta.title,
    description: m.account.signIn.meta.description,
    path: '/sign-in',
    locale,
    noindex: true,
  });
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, m } = await getT();
  const t = m.account.signIn;
  const { info, next, search } = await authPageContext(searchParams);
  if (!info.configured) {
    return (
      <AccountMessages>
        <AuthUnavailable title={t.title} />
      </AccountMessages>
    );
  }

  const errorCode = first(search.error);
  const notice = first(search.verified) ? t.verified : first(search.reset) ? t.passwordChanged : undefined;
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
                  ? '/sign-up'
                  : `/sign-up?next=${encodeURIComponent(next)}`
              }
              className="text-primary underline underline-offset-2"
            >
              {t.footerLink}
            </Link>
          </>
        }
      >
        <SignInForm
          providers={info.providers}
          next={next}
          notice={notice}
          initialErrorCode={errorCode}
          limitReached={errorCode === 'SESSION_LIMIT_REACHED'}
          secondStep={first(search.twoFactor) === '1'}
          captchaSiteKey={captchaSiteKey()}
        />
      </AuthCard>
    </AccountMessages>
  );
}
