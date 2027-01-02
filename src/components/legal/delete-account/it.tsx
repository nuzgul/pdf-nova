import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'in-app',
    title: 'Elimina il tuo account nell’app',
    body: (
      <>
        <ol>
          <li>Apri PDF NOVA e tocca il pulsante del profilo nella parte alta dello schermo.</li>
          <li>
            Vai su <strong>Sicurezza</strong> &rarr; <strong>Elimina account</strong>.
          </li>
          <li>Leggi il riepilogo, poi conferma accedendo di nuovo (password, Google o Microsoft).</li>
        </ol>
        <p>L’account e i suoi dati sul server vengono eliminati immediatamente.</p>
      </>
    ),
  },
  {
    id: 'by-email',
    title: 'Elimina il tuo account senza l’app',
    body: (
      <p>
        Se non hai più l’app, scrivi a <Mail subject="Elimina il mio account PDF NOVA" /> dall’indirizzo del
        tuo account, con l’oggetto «Elimina il mio account PDF NOVA». Potremmo chiederti di confermare che
        l’account è tuo. Lo eliminiamo entro 30 giorni e te lo confermiamo via email.
      </p>
    ),
  },
  {
    id: 'deleted',
    title: 'Cosa viene eliminato',
    body: (
      <ul>
        <li>
          Il tuo account PDF NOVA (indirizzo email, nome, metodi di accesso e ID utente, conservati da
          Firebase Authentication).
        </li>
        <li>Il record del tuo stato Pro e il token di acquisto di Google Play collegato all’account.</li>
        <li>Le preferenze dell’app sincronizzate.</li>
        <li>Tutti i tuoi vault, dispositivi e documenti cifrati di Vault Sync presenti sul nostro server.</li>
        <li>
          Sul dispositivo da cui elimini: la sessione di accesso, le chiavi di Vault Sync e ogni cloud drive
          collegato.
        </li>
      </ul>
    ),
  },
  {
    id: 'kept',
    title: 'Cosa non viene eliminato',
    body: (
      <ul>
        <li>
          <strong>I documenti sul tuo telefono.</strong> Non vengono mai eliminati con l’eliminazione
          dell’account. Rimuovili nell’app oppure disinstalla l’app (o usa Impostazioni di Android &rarr; App
          &rarr; PDF NOVA &rarr; Spazio di archiviazione &rarr; Cancella dati).
        </li>
        <li>
          <strong>Gli abbonamenti.</strong> L’eliminazione dell’account non annulla un abbonamento di Google
          Play. Annullalo in Google Play &rarr; Pagamenti e abbonamenti.
        </li>
        <li>
          <strong>I file nei tuoi cloud drive</strong> (Google Drive, OneDrive, Dropbox) restano in quei
          drive.
        </li>
        <li>
          I dati che Google conserva sui tuoi acquisti e i log del server di breve durata vengono rimossi
          secondo i loro tempi normali (vedi l’<Link href="/privacy">Informativa sulla privacy</Link>).
        </li>
      </ul>
    ),
  },
  {
    id: 'partial',
    title: 'Elimina solo alcuni dati',
    body: (
      <ul>
        <li>
          <strong>Solo Vault Sync:</strong> in Impostazioni &rarr; Vault Sync scegli Elimina la cassaforte dal
          server; il tuo account resta.
        </li>
        <li>
          <strong>Documenti e firme salvate:</strong> eliminali uno per uno nell’app.
        </li>
        <li>
          <strong>Dati pubblicitari:</strong> cambia la tua scelta in Impostazioni &rarr; Scelte di privacy
          per la pubblicità, oppure reimposta il tuo ID pubblicitario nelle impostazioni di Android.
        </li>
      </ul>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Elimina il tuo account PDF NOVA',
  description:
    'Come eliminare il tuo account PDF NOVA e i suoi dati, dall’app Android o via email, e cosa viene eliminato o conservato.',
  eyebrow: 'Account',
  intro: (
    <p>
      Puoi eliminare il tuo account PDF NOVA e i suoi dati in qualsiasi momento, dall’app o via email. L’app
      PDF NOVA è pubblicata da uno sviluppatore individuale; per qualsiasi domanda scrivi a <Mail />.
    </p>
  ),
  sections,
};
export default doc;
