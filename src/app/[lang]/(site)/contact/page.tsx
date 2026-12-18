import { Icon } from '@/components/icons/Icon';
import contact from '@/components/legal/contact';
import { LegalDocument, legalMetadata } from '@/components/legal/LegalDocument';

export function generateMetadata() {
  return legalMetadata(contact, '/contact');
}

export default async function ContactPage() {
  return <LegalDocument docs={contact} eyebrowIcon={<Icon name="help" size={14} />} path="/contact" info />;
}
