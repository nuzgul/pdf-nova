import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'help',
    title: 'Hilfe zu einem Tool oder Ihrem Konto',
    body: (
      <p>
        Wenn ein Tool nicht wie erwartet funktioniert oder Sie eine Frage zu Ihrem Konto oder einer Zahlung
        haben, öffnen Sie eine Anfrage auf der Seite <Link href="/support">Hilfe &amp; Support</Link>. Sie
        können die Datei anhängen, die das Problem verursacht, und die Antwort auf derselben Seite verfolgen.
      </p>
    ),
  },
  {
    id: 'email',
    title: 'Alles andere',
    body: (
      <p>
        Für allgemeine Fragen, Feedback, Partnerschaften oder Presseanfragen schreiben Sie an{' '}
        <Mail subject="Contact" />. Wir lesen jede Nachricht und versuchen, innerhalb weniger Werktage zu
        antworten.
      </p>
    ),
  },
  {
    id: 'privacy',
    title: 'Datenschutzanfragen',
    body: (
      <p>
        Um Auskunft über Ihre personenbezogenen Daten zu erhalten, sie zu berichtigen oder zu löschen,
        schreiben Sie an <Mail subject="Privacy request" /> oder löschen Sie Ihr Konto selbst; siehe{' '}
        <Link href="/delete-account">Ihr PDF NOVA-Konto löschen</Link> und unsere{' '}
        <Link href="/privacy">Datenschutzerklärung</Link>.
      </p>
    ),
  },
  {
    id: 'who',
    title: 'An wen Sie schreiben',
    body: (
      <p>
        PDF NOVA wird von Hanoon LABS betrieben, einem unabhängigen Entwickler mit Sitz in Frankreich. Mehr
        dazu auf der Seite <Link href="/about">Über uns</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'PDF NOVA kontaktieren',
  description:
    'So erreichen Sie PDF NOVA: die Seite Hilfe & Support für Fragen zu einem Tool, Ihrem Konto oder einer Zahlung und contact@pdf-nova.com für alles andere.',
  eyebrow: 'Kontakt',
  intro: <p>Wir freuen uns, von Ihnen zu hören. Wählen Sie die Option, die zu Ihrer Frage passt.</p>,
  sections,
};
export default doc;
