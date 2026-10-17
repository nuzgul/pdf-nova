import { Icon } from '@/components/icons/Icon';
import { LegalDocument, legalMetadata } from '@/components/legal/LegalDocument';
import deleteAccount from '@/components/legal/delete-account';

export function generateMetadata() {
  return legalMetadata(deleteAccount, '/delete-account');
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
