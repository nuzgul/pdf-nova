import { ButtonLink } from '@/components/ui/Button';
import { AuthCard } from './AuthCard';

/** Shown instead of a form when this deployment has no AUTH_SECRET (accounts off). Honest, not a dead form. */
export function AuthUnavailable({ title }: { title: string }) {
  return (
    <AuthCard title={title} intro="Accounts are not set up on this site yet.">
      <p className="text-body-md text-on-surface-variant">
        Every free tool works without an account, and your files stay in your browser.
      </p>
      <ButtonLink href="/tools" block>
        Continue as guest
      </ButtonLink>
    </AuthCard>
  );
}
