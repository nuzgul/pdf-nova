import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Wer wir sind',
    body: (
      <p>
        PDF NOVA wird von Hanoon LABS entwickelt und betrieben, einem unabhängigen Entwickler mit Sitz in
        Frankreich. Wir entwerfen, entwickeln und pflegen die Website pdf-nova.com und die Android-App PDF
        NOVA selbst und beantworten auch die Support-Nachrichten selbst. Hinter dem Produkt stehen weder ein
        großes Unternehmen noch Investoren: Es wird durch Abonnements von PDF NOVA Pro und, auf der
        kostenlosen Website, durch Werbung finanziert.
      </p>
    ),
  },
  {
    id: 'what',
    title: 'Was PDF NOVA kann',
    body: (
      <>
        <p>
          PDF NOVA bringt die alltägliche PDF-Arbeit an einem Ort zusammen: Text und Bilder bearbeiten,
          zusammenführen, teilen, komprimieren, drehen und Seiten organisieren, von und nach Word, Excel,
          PowerPoint und Bildern konvertieren, Formulare ausfüllen und unterschreiben, gescannte Dokumente per
          OCR erkennen, Dateien schützen oder entsperren und Fragen zu einem langen Dokument mit KI stellen.
          Siehe <Link href="/tools">alle Tools</Link>.
        </p>
        <p>
          Die meisten Tools sind kostenlos und brauchen kein Konto. PDF NOVA Pro bietet zusätzlich die
          KI-Tools und höhere Limits; siehe <Link href="/pricing">Preise</Link>. Die Website ist auf Englisch,
          Französisch, Spanisch, Deutsch, Italienisch und Arabisch verfügbar.
        </p>
      </>
    ),
  },
  {
    id: 'files',
    title: 'Wie Ihre Dateien behandelt werden',
    body: (
      <>
        <p>
          Wir haben PDF NOVA so gebaut, dass Ihre Dokumente bei Ihnen bleiben, wann immer das technisch
          möglich ist:
        </p>
        <ul>
          <li>
            <strong>Browser-Tools</strong> (Zusammenführen, Teilen, Komprimieren, Bearbeiten, Unterschreiben,
            OCR und viele mehr) laufen vollständig in Ihrem Webbrowser. Die Datei wird nie hochgeladen: Auf
            unserer Seite gibt es nichts zu löschen.
          </li>
          <li>
            <strong>Server-Tools</strong> (einige Office-Konvertierungen und die KI-Tools) benötigen einen
            Server. Jedes Tool weist darauf hin, bevor etwas Ihren Browser verlässt. Konvertierte Dateien
            werden gelöscht, sobald das Ergebnis zurückgegeben wurde, und wir speichern weder Text noch Fragen
            oder Antworten der KI-Tools.
          </li>
          <li>
            Wir verkaufen keine personenbezogenen Daten und verwenden Ihre Dokumente nicht, um KI-Modelle zu
            trainieren.
          </li>
        </ul>
        <p>
          Die Einzelheiten stehen in unserer <Link href="/privacy">Datenschutzerklärung</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'guides',
    title: 'Anleitungen',
    body: (
      <p>
        In unserem <Link href="/blog">Blog</Link> finden Sie Schritt-für-Schritt-Anleitungen für häufige
        Aufgaben, etwa ein gescanntes PDF durchsuchbar machen, ein PDF für den E-Mail-Versand komprimieren
        oder ein Dokument unterschreiben, ohne es auszudrucken. Sie beruhen auf den tatsächlichen Tools, mit
        ihren Grenzen und den Problemen, auf die Nutzer wirklich stoßen.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Kontakt',
    body: (
      <p>
        Fragen, Ideen oder ein Fehler, den Sie melden möchten: Schreiben Sie an{' '}
        <Mail subject="About PDF NOVA" /> oder besuchen Sie die <Link href="/contact">Kontaktseite</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Über PDF NOVA',
  description:
    'Wer hinter PDF NOVA steht, was die Tools können und wie Ihre Dateien behandelt werden: Die meisten Tools laufen in Ihrem Browser, Ihre Dokumente bleiben also auf Ihrem Gerät.',
  eyebrow: 'Über uns',
  intro: (
    <p>
      PDF NOVA ist eine Sammlung von Online-PDF-Tools, die einfach, schnell und privat sein sollen: Der größte
      Teil der Arbeit geschieht in Ihrem eigenen Browser, nicht auf unseren Servern.
    </p>
  ),
  sections,
};
export default doc;
