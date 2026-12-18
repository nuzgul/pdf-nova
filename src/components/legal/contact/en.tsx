import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'help',
    title: 'Help with a tool or your account',
    body: (
      <p>
        If a tool does not work as expected, or you have a question about your account or a payment, open a
        request on the <Link href="/support">Help &amp; Support</Link> page. You can attach the file that
        causes the problem, and you can follow the answer on the same page.
      </p>
    ),
  },
  {
    id: 'email',
    title: 'Everything else',
    body: (
      <p>
        For general questions, feedback, partnerships or press, write to <Mail subject="Contact" />. We read
        every message and try to answer within a few working days.
      </p>
    ),
  },
  {
    id: 'privacy',
    title: 'Privacy requests',
    body: (
      <p>
        To access, correct or delete your personal data, write to <Mail subject="Privacy request" /> or delete
        your account yourself; see <Link href="/delete-account">Delete your account</Link> and our{' '}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    ),
  },
  {
    id: 'who',
    title: 'Who you are writing to',
    body: (
      <p>
        PDF NOVA is run by Hanoon LABS, an independent developer based in France. Read more on the{' '}
        <Link href="/about">About page</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Contact PDF NOVA',
  description:
    'How to reach PDF NOVA: the Help & Support page for questions about a tool, your account or a payment, and contact@pdf-nova.com for everything else.',
  eyebrow: 'Contact',
  intro: <p>We are happy to hear from you. Pick the option that fits your question.</p>,
  sections,
};
export default doc;
