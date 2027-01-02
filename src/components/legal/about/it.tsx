import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Chi siamo',
    body: (
      <p>
        PDF NOVA è creato e gestito da Hanoon LABS, uno sviluppatore indipendente con sede in Francia.
        Progettiamo, sviluppiamo e manteniamo noi stessi il sito web pdf-nova.com e l’app Android PDF NOVA, e
        rispondiamo noi stessi anche ai messaggi di assistenza. Dietro il prodotto non ci sono grandi aziende
        né investitori: è finanziato dagli abbonamenti a PDF NOVA Pro e, sul sito gratuito, dalla pubblicità.
      </p>
    ),
  },
  {
    id: 'what',
    title: 'Cosa fa PDF NOVA',
    body: (
      <>
        <p>
          PDF NOVA riunisce in un unico posto il lavoro quotidiano con i PDF: modificare testo e immagini,
          unire, dividere, comprimere, ruotare e organizzare le pagine, convertire da e verso Word, Excel,
          PowerPoint e immagini, compilare e firmare moduli, applicare l’OCR ai documenti scansionati,
          proteggere o sbloccare file e fare domande su un documento lungo con l’IA. Vedi{' '}
          <Link href="/tools">tutti gli strumenti</Link>.
        </p>
        <p>
          La maggior parte degli strumenti è gratuita e non richiede un account. PDF NOVA Pro aggiunge gli
          strumenti di IA e limiti più alti; vedi i <Link href="/pricing">prezzi</Link>. Il sito web è
          disponibile in inglese, francese, spagnolo, tedesco, italiano e arabo.
        </p>
      </>
    ),
  },
  {
    id: 'files',
    title: 'Come vengono trattati i tuoi file',
    body: (
      <>
        <p>
          Abbiamo creato PDF NOVA perché i tuoi documenti restino con te ogni volta che è tecnicamente
          possibile:
        </p>
        <ul>
          <li>
            <strong>Gli strumenti del browser</strong> (unire, dividere, comprimere, modificare, firmare, OCR
            e molti altri) funzionano interamente nel tuo browser web. Il file non viene mai caricato: da
            parte nostra non c’è nulla da eliminare.
          </li>
          <li>
            <strong>Gli strumenti server</strong> (alcune conversioni Office e gli strumenti di IA) richiedono
            un server. Ogni strumento lo indica prima che qualsiasi cosa lasci il tuo browser. I file
            convertiti vengono eliminati non appena il risultato è stato restituito e non conserviamo il
            testo, le domande o le risposte degli strumenti di IA.
          </li>
          <li>Non vendiamo dati personali e non usiamo i tuoi documenti per addestrare modelli di IA.</li>
        </ul>
        <p>
          I dettagli sono nella nostra <Link href="/privacy">Informativa sulla privacy</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'guides',
    title: 'Guide',
    body: (
      <p>
        Il nostro <Link href="/blog">blog</Link> offre guide passo passo per le attività più comuni, come
        rendere ricercabile un PDF scansionato, comprimere un PDF per inviarlo via e-mail o firmare un
        documento senza stamparlo. Sono scritte a partire dagli strumenti reali, con i loro limiti e i
        problemi che le persone incontrano davvero.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contatti',
    body: (
      <p>
        Domande, idee o un bug da segnalare: scrivi a <Mail subject="About PDF NOVA" /> oppure vedi la{' '}
        <Link href="/contact">pagina dei contatti</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Informazioni su PDF NOVA',
  description:
    'Chi crea PDF NOVA, cosa fanno gli strumenti e come vengono trattati i tuoi file: la maggior parte degli strumenti funziona nel tuo browser, quindi i documenti restano sul tuo dispositivo.',
  eyebrow: 'Chi siamo',
  intro: (
    <p>
      PDF NOVA è un insieme di strumenti PDF online pensati per essere semplici, veloci e privati: la maggior
      parte del lavoro avviene nel tuo browser, non sui nostri server.
    </p>
  ),
  sections,
};
export default doc;
