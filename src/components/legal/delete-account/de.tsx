import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'in-app',
    title: 'Ihr Konto in der App löschen',
    body: (
      <>
        <ol>
          <li>Öffnen Sie PDF NOVA und tippen Sie oben auf dem Bildschirm auf die Profilschaltfläche.</li>
          <li>
            Gehen Sie zu <strong>Sicherheit</strong> &rarr; <strong>Konto löschen</strong>.
          </li>
          <li>
            Lesen Sie die Zusammenfassung und bestätigen Sie dann durch erneute Anmeldung (Passwort, Google
            oder Microsoft).
          </li>
        </ol>
        <p>Das Konto und seine Serverdaten werden sofort gelöscht.</p>
      </>
    ),
  },
  {
    id: 'by-email',
    title: 'Ihr Konto ohne die App löschen',
    body: (
      <p>
        Wenn Sie die App nicht mehr haben, schreiben Sie eine E-Mail an{' '}
        <Mail subject="Mein PDF NOVA-Konto löschen" /> von der Adresse Ihres Kontos, mit dem Betreff „Mein PDF
        NOVA-Konto löschen“. Wir können Sie bitten zu bestätigen, dass das Konto Ihnen gehört. Wir löschen es
        innerhalb von 30 Tagen und bestätigen per E-Mail.
      </p>
    ),
  },
  {
    id: 'deleted',
    title: 'Was gelöscht wird',
    body: (
      <ul>
        <li>
          Ihr PDF NOVA-Konto (E-Mail-Adresse, Name, Anmeldemethoden und Benutzer-ID, gespeichert von Firebase
          Authentication).
        </li>
        <li>Ihr Pro-Statuseintrag und das mit dem Konto verknüpfte Google-Play-Kauftoken.</li>
        <li>Ihre synchronisierten App-Einstellungen.</li>
        <li>Alle Ihre Vault-Sync-Vaults, Geräte und verschlüsselten Dokumente auf unserem Server.</li>
        <li>
          Auf dem Gerät, von dem aus Sie löschen: die Anmeldesitzung, die Vault-Sync-Schlüssel und jedes
          verbundene Cloud-Laufwerk.
        </li>
      </ul>
    ),
  },
  {
    id: 'kept',
    title: 'Was nicht gelöscht wird',
    body: (
      <ul>
        <li>
          <strong>Dokumente auf Ihrem Telefon.</strong> Sie werden durch das Löschen des Kontos nie gelöscht.
          Entfernen Sie sie in der App oder deinstallieren Sie diese (oder nutzen Sie Android-Einstellungen
          &rarr; Apps &rarr; PDF NOVA &rarr; Speicher &rarr; Speicher leeren).
        </li>
        <li>
          <strong>Abonnements.</strong> Das Löschen des Kontos kündigt kein Google-Play-Abonnement. Kündigen
          Sie es in Google Play &rarr; Zahlungen und Abos.
        </li>
        <li>
          <strong>Dateien in Ihren eigenen Cloud-Laufwerken</strong> (Google Drive, OneDrive, Dropbox) bleiben
          in diesen Laufwerken.
        </li>
        <li>
          Aufzeichnungen, die Google über Ihre Käufe führt, und kurzlebige Server-Protokolle werden nach ihrem
          üblichen Zeitplan entfernt (siehe <Link href="/privacy">Datenschutzerklärung</Link>).
        </li>
      </ul>
    ),
  },
  {
    id: 'partial',
    title: 'Nur einen Teil der Daten löschen',
    body: (
      <ul>
        <li>
          <strong>Nur Vault Sync:</strong> Wählen Sie in Einstellungen &rarr; Vault Sync „Vault vom Server
          löschen“; Ihr Konto bleibt bestehen.
        </li>
        <li>
          <strong>Dokumente und gespeicherte Signaturen:</strong> Löschen Sie sie einzeln in der App.
        </li>
        <li>
          <strong>Werbedaten:</strong> Ändern Sie Ihre Wahl unter Einstellungen &rarr;
          Werbe-Datenschutzoptionen oder setzen Sie Ihre Werbe-ID in den Android-Einstellungen zurück.
        </li>
      </ul>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Ihr PDF NOVA-Konto löschen',
  description:
    'Wie Sie Ihr PDF NOVA-Konto und seine Daten löschen, über die Android-App oder per E-Mail, und was gelöscht oder behalten wird.',
  eyebrow: 'Konto',
  intro: (
    <p>
      Sie können Ihr PDF NOVA-Konto und seine Daten jederzeit löschen, über die App oder per E-Mail. Die PDF
      NOVA-App wird von Innova Mobile &amp; Web (Frankreich) herausgegeben; bei Fragen kontaktieren Sie <Mail />.
    </p>
  ),
  sections,
};
export default doc;
