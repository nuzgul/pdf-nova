import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/toolPage.ts). Missing or '' keys fall back to English. */
const toolPage: DeepPartial<Messages['toolPage']> = {
  // Breadcrumb
  breadcrumb: 'Percorso di navigazione',
  // {tool} tool
  toolSection: 'Strumento {tool}',
  chips: {
    // Runs in your browser — no upload
    local: 'Funziona nel tuo browser — senza caricamento',
    // Browser + secure cloud processing
    hybrid: 'Elaborazione nel browser e nel cloud sicuro',
    // Secure cloud processing
    cloud: 'Elaborazione nel cloud sicuro',
    // PDF NOVA Pro
    pro: 'PDF NOVA Pro',
    // Free — no sign-up
    free: 'Gratis — senza registrazione',
    // Not available yet
    notAvailable: 'Non ancora disponibile',
  },
  // {tool} is not available on this site yet. Explore the working alternatives below.
  unavailableIntro:
    '{tool} non è ancora disponibile su questo sito. Scopri le alternative funzionanti qui sotto.',
  // How to use {tool}
  howToTitle: 'Come usare {tool}',
  // Why use {tool} on {brand}
  whyTitle: 'Perché usare {tool} su {brand}',
  // Processing on your device
  privacyLocalTitle: 'Elaborazione sul tuo dispositivo',
  // How your files are handled
  privacyOtherTitle: 'Come vengono gestiti i tuoi file',
  privacy: {
    // Document text, the file name and your questions are sent through PDF NOVA to Groq to generate the response. The original PDF stays in your browser. PDF NOVA does not save this content to a database or application logs; the provider has its own retention and data-use terms.
    ai: 'Il testo del documento, il nome del file e le tue domande vengono inviati tramite PDF NOVA ad Groq per generare la risposta. Il PDF originale resta nel tuo browser. PDF NOVA non salva questo contenuto in un database né nei log dell’applicazione; il fornitore ha propri termini di conservazione e di utilizzo dei dati.',
    // The in-browser converter processes your PDF on your device without uploading it. If the optional cloud engine is available and you choose it, your file is sent to the configured conversion provider, which has its own retention terms.
    pdfToWord:
      'Il convertitore nel browser elabora il tuo PDF sul tuo dispositivo senza caricarlo. Se il motore cloud opzionale è disponibile e lo scegli, il file viene inviato al fornitore di conversione configurato, che ha propri termini di conservazione.',
    // {tool} processes your file in your browser on your device. The file is not uploaded for processing. Download the result to keep a permanent copy. Your active PDF is saved locally in this browser for recovery across refreshes. Close Document removes it; recovery expires after 24 hours and is cleaned up when PDF NOVA next opens. Unsaved changes are not restored.
    local:
      '{tool} elabora il tuo file nel browser, sul tuo dispositivo. Il file non viene caricato per l’elaborazione. Scarica il risultato per conservarne una copia permanente. Il PDF attivo viene salvato localmente in questo browser per il ripristino dopo un aggiornamento della pagina. Chiudi documento lo rimuove; il ripristino scade dopo 24 ore e viene ripulito alla successiva apertura di PDF NOVA. Le modifiche non salvate non vengono ripristinate.',
    // Your file is sent to the configured conversion service to produce the result. PDF NOVA does not keep a document history or log document contents. Its local converter removes temporary files after each request; external providers have their own retention terms.
    cloud:
      'Il tuo file viene inviato al servizio di conversione configurato per produrre il risultato. PDF NOVA non conserva una cronologia dei documenti né registra il contenuto dei documenti. Il suo convertitore locale elimina i file temporanei dopo ogni richiesta; i fornitori esterni hanno propri termini di conservazione.',
  },
  // Related PDF tools
  relatedTitle: 'Strumenti PDF correlati',
  guidesTitle: 'Guide per questo strumento',
  video: {
    title: 'Video tutorial',
    play: 'Riproduci il video: {title}',
    note: 'Il video si carica da YouTube (youtube-nocookie.com) solo quando premi play. Commento in inglese.',
  },
  // Frequently asked questions
  faqTitle: 'Domande frequenti',
  unavailable: {
    // {tool} is not available yet
    notAvailableTitle: '{tool} non è ancora disponibile',
    // {tool} is coming soon
    comingSoonTitle: '{tool} arriverà presto',
    // {tool} is not open for use on this site yet. Try one of the available tools below while access to this service is being prepared.
    notAvailableBody:
      '{tool} non è ancora aperto all’uso su questo sito. Prova uno degli strumenti disponibili qui sotto mentre l’accesso a questo servizio è in preparazione.',
    // {tool} is planned but not implemented yet. You can use the available tools below today.
    comingSoonBody:
      '{tool} è previsto ma non ancora implementato. Puoi usare oggi gli strumenti disponibili qui sotto.',
    // Available today
    availableToday: 'Disponibili oggi',
    // Browse all tools
    browseAll: 'Sfoglia tutti gli strumenti',
  },
  card: {
    // About {tool}
    info: 'Informazioni su {tool}',
  },
};

export default toolPage;
