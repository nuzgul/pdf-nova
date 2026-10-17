import { Icon } from '@/components/icons/Icon';
import { LegalDocument, legalMetadata } from '@/components/legal/LegalDocument';
import terms from '@/components/legal/terms';

export function generateMetadata() {
  return legalMetadata(terms, '/terms');
}

export default async function TermsPage() {
  return <LegalDocument docs={terms} eyebrowIcon={<Icon name="description" size={14} />} path="/terms" />;
}
