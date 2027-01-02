import { Icon } from '@/components/icons/Icon';
import about from '@/components/legal/about';
import { LegalDocument, legalMetadata } from '@/components/legal/LegalDocument';

export function generateMetadata() {
  return legalMetadata(about, '/about');
}

export default async function AboutPage() {
  return <LegalDocument docs={about} eyebrowIcon={<Icon name="info" size={14} />} path="/about" info />;
}
