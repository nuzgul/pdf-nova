import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'help',
    title: 'Aiuto con uno strumento o con il tuo account',
    body: (
      <p>
        Se uno strumento non funziona come previsto, o hai una domanda sul tuo account o su un pagamento, apri
        una richiesta nella pagina <Link href="/support">Aiuto e assistenza</Link>. Puoi allegare il file che
        causa il problema e seguire la risposta nella stessa pagina.
      </p>
    ),
  },
  {
    id: 'email',
    title: 'Tutto il resto',
    body: (
      <p>
        Per domande generali, feedback, collaborazioni o stampa, scrivi a <Mail subject="Contact" />. Leggiamo
        ogni messaggio e cerchiamo di rispondere entro pochi giorni lavorativi.
      </p>
    ),
  },
  {
    id: 'privacy',
    title: 'Richieste sulla privacy',
    body: (
      <p>
        Per accedere ai tuoi dati personali, correggerli o eliminarli, scrivi a{' '}
        <Mail subject="Privacy request" /> oppure elimina tu stesso il tuo account; vedi{' '}
        <Link href="/delete-account">Elimina il tuo account PDF NOVA</Link> e la nostra{' '}
        <Link href="/privacy">Informativa sulla privacy</Link>.
      </p>
    ),
  },
  {
    id: 'who',
    title: 'A chi stai scrivendo',
    body: (
      <p>
        PDF NOVA è gestito da Hanoon LABS, uno sviluppatore indipendente con sede in Francia. Scopri di più
        nella pagina <Link href="/about">Chi siamo</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Contatta PDF NOVA',
  description:
    'Come raggiungere PDF NOVA: la pagina Aiuto e assistenza per domande su uno strumento, sul tuo account o su un pagamento, e contact@pdf-nova.com per tutto il resto.',
  eyebrow: 'Contatti',
  intro: <p>Ci fa piacere sentirti. Scegli l’opzione più adatta alla tua domanda.</p>,
  sections,
};
export default doc;
