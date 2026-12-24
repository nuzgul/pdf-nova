import { Icon } from '@/components/icons/Icon';
import { LegalDocument, legalMetadata } from '@/components/legal/LegalDocument';
import deleteAccount from '@/components/legal/delete-account';

export function generateMetadata() {
  // Account housekeeping, not a search landing page: reachable (footer, app, privacy page) but noindex.
  return legalMetadata(deleteAccount, '/delete-account', true);
}

export default async function DeleteAccountPage() {
  return (
    <LegalDocument
      docs={deleteAccount}
      eyebrowIcon={<Icon name="delete" size={14} />}
      path="/delete-account"
    />
  );
}
