import { Icon } from '@/components/icons/Icon';
import { LegalDocument, legalMetadata } from '@/components/legal/LegalDocument';
import privacy from '@/components/legal/privacy';

export function generateMetadata() {
  return legalMetadata(privacy, '/privacy');
}

export default async function PrivacyPage() {
  return <LegalDocument docs={privacy} eyebrowIcon={<Icon name="shield" size={14} />} path="/privacy" />;
}
