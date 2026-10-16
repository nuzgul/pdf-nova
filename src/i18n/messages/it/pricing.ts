import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/pricing.ts). Missing or '' keys fall back to English. */
const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    // Pricing — Free PDF Tools & PDF NOVA Pro
    title: 'Prezzi — Strumenti PDF gratuiti e PDF NOVA Pro',
    // Use free PDF tools, OCR and PDF to Word without an account. Preview planned PDF NOVA Pro features and pricing. Paid subscriptions are not open yet.
    description:
      'Usa strumenti PDF gratuiti, OCR e PDF in Word senza account. Anteprima di funzioni e prezzi previsti di PDF NOVA Pro. Abbonamenti a pagamento non ancora aperti.',
  },
  hero: {
    // Free core tools • Pro preview
    badge: 'Strumenti principali gratuiti • Anteprima Pro',
    // Subscription & Plans
    heading: 'Abbonamento e piani',
    // Use free browser tools, including OCR and PDF to Word. Pro and Enterprise are planned offers; subscriptions, batch processing and cloud storage are not available yet.
    intro:
      'Usa gli strumenti gratuiti nel browser, inclusi OCR e PDF in Word. Pro ed Enterprise sono offerte previste; abbonamenti, elaborazione in blocco e archiviazione cloud non sono ancora disponibili.',
  },
  price: {
    // / month
    perMonth: '/ mese',
    // Free forever — no card needed
    freeForever: 'Gratis per sempre — nessuna carta richiesta',
    billedMonthly: 'Fatturazione mensile, disdici quando vuoi',
  },
  plans: {
    free: {
      // Free Forever
      name: 'Gratis per sempre',
      // Community Tier
      eyebrow: 'Livello Community',
      // Essential document tools for everyday reading and quick light edits.
      tagline:
        'Strumenti documentali essenziali per la lettura di ogni giorno e per piccole modifiche rapide.',
      highlights: [
        // Merge, split, organize, rotate, crop and compress PDFs
        'Unisci, dividi, organizza, ruota, ritaglia e comprimi i PDF',
        // Core tools run in your browser — files stay on your device
        'Gli strumenti principali funzionano nel tuo browser — i file restano sul tuo dispositivo',
        // PDF to JPG/PNG, images to PDF, PDF to text and PDF to Word
        'PDF in JPG/PNG, immagini in PDF, PDF in testo e PDF in Word',
        // OCR and searchable PDFs in your browser
        'OCR e PDF ricercabili nel tuo browser',
        // Page numbers, watermarks and metadata cleanup
        'Numeri di pagina, filigrane e pulizia dei metadati',
        // No account required
        'Nessun account richiesto',
      ],
      // No sign-up
      badge: 'Nessuna registrazione',
      // Use free tools
      cta: 'Usa gli strumenti gratuiti',
    },
    pro: {
      // PDF NOVA Pro
      name: 'PDF NOVA Pro',
      // Individual & Pro
      eyebrow: 'Individuale e Pro',
      // Planned paid offer for AI, batch processing and cloud storage.
      tagline: 'Offerta a pagamento prevista per IA, elaborazione in blocco e archiviazione cloud.',
      highlights: [
        // Everything in Free
        'Tutto ciò che è incluso in Free',
        // AI chat, summaries, study guides and PDF translation
        'Chat IA, riepiloghi, guide di studio e traduzione di PDF',
        // 2 GB cloud conversions planned (current server upload cap: 100 MB)
        'Conversioni cloud da 2 GB previste (limite attuale di caricamento sul server: 100 MB)',
        // Batch processing planned (up to 100 files per job)
        'Elaborazione in blocco prevista (fino a 100 file per operazione)',
        // 50 GB cloud storage with 90-day history planned
        'Archiviazione cloud da 50 GB con cronologia di 90 giorni prevista',
      ],
      // Planned
      badge: 'Previsto',
      // RECOMMENDED FOR POWER USERS
      recommended: 'CONSIGLIATO PER GLI UTENTI AVANZATI',
      // Upgrade to {name}
      upgrade: 'Passa a {name}',
      // Pro is launching soon
      soon: 'Pro sarà presto disponibile',
      // Payments aren't enabled yet — free tools work now.
      paymentsOff: 'I pagamenti non sono ancora attivi — gli strumenti gratuiti funzionano già adesso.',
    },
    enterprise: {
      // Enterprise
      name: 'Enterprise',
      // Teams & Legal
      eyebrow: 'Team e area legale',
      // Planned team offer; administration and SSO are not available yet.
      tagline: 'Offerta per i team prevista; amministrazione e SSO non sono ancora disponibili.',
      highlights: [
        // Everything in Pro
        'Tutto ciò che è incluso in Pro',
        // Centralized team administration planned
        'Amministrazione centralizzata del team prevista',
        // SSO / SAML integration planned
        'Integrazione SSO / SAML prevista',
        // Audit logging planned
        'Registro di controllo previsto',
        // Priority support planned
        'Assistenza prioritaria prevista',
      ],
      // Teams
      badge: 'Team',
      // Contact sales
      contactSales: 'Contatta le vendite',
      // Enterprise coming soon
      soon: 'Enterprise in arrivo',
    },
    // {item}, plus:
    plus: '{item}, più:',
    badges: {
      // FREE
      free: 'GRATIS',
      // PRO
      pro: 'PRO',
      // ENTERPRISE
      enterprise: 'ENTERPRISE',
    },
  },
  highlights: [
    {
      // Instant
      title: 'Immediato',
      // Core tools run in your browser
      body: 'Gli strumenti principali funzionano nel tuo browser',
    },
    {
      // No upload
      title: 'Nessun caricamento',
      // Local tools never send files
      body: 'Gli strumenti locali non inviano mai file',
    },
    {
      // Cited AI
      title: 'IA con citazioni',
      // Requires a configured provider and access
      body: 'Richiede un fornitore configurato e l’accesso',
    },
    {
      // Cloud storage
      title: 'Archiviazione cloud',
      // Planned for Pro; not available yet
      body: 'Prevista per Pro; non ancora disponibile',
    },
  ],
  matrix: {
    // Compare plans
    eyebrow: 'Confronta i piani',
    // Feature Comparison
    heading: 'Confronto delle funzioni',
    // What each plan includes, in plain terms.
    intro: 'Cosa include ogni piano, in parole semplici.',
    columns: {
      // Feature
      feature: 'Funzione',
      // Free
      free: 'Free',
      // Pro
      pro: 'Pro',
      // Enterprise
      enterprise: 'Enterprise',
    },
    // Included
    included: 'Incluso',
    // Not included
    notIncluded: 'Non incluso',
    cells: {
      // Unlimited
      unlimited: 'Illimitato',
      // Not available
      notAvailable: 'Non disponibile',
      // In your browser
      inBrowser: 'Nel tuo browser',
      // Planned
      planned: 'Previsto',
      // Provider + access required
      providerAccess: 'Richiede fornitore e accesso',
      // Not implemented
      notImplemented: 'Non implementato',
      // {size} MB per file
      mbPerFile: '{size} MB per file',
      // {size} GB per file
      gbPerFile: '{size} GB per file',
      // {size} GB
      gb: '{size} GB',
      // {size} TB
      tb: '{size} TB',
      // {value} planned
      withPlanned: '{value} (previsto)',
      // {count} files per job planned
      filesPerJobPlanned: '{count} file per operazione (previsti)',
      // {count} days planned
      daysPlanned: '{count} giorni (previsti)',
    },
    processing: {
      // Processing
      title: 'Elaborazione',
      // In-browser tools (merge, split, compress…)
      inBrowser: 'Strumenti nel browser (unisci, dividi, comprimi…)',
      // Cloud file size (provider required; current cap 100 MB)
      cloudFile: 'Dimensione dei file nel cloud (richiede un fornitore; limite attuale 100 MB)',
      // Batch processing (not available yet)
      batch: 'Elaborazione in blocco (non ancora disponibile)',
    },
    security: {
      // Security & privacy
      title: 'Sicurezza e privacy',
      // Local processing for core tools
      localCore: 'Elaborazione locale per gli strumenti principali',
      // Password protection
      password: 'Protezione con password',
      // Permanent redaction
      redaction: 'Oscuramento permanente',
      // SSO / SAML
      sso: 'SSO / SAML',
    },
    ai: {
      // AI & OCR
      title: 'IA e OCR',
      // Ask PDF, summaries & study guides
      askPdf: 'Chiedi al PDF, riepiloghi e guide di studio',
      // Translation
      translation: 'Traduzione',
      // Ask across multiple PDFs
      askMultiple: 'Domande su più PDF',
      // OCR & searchable PDFs
      ocr: 'OCR e PDF ricercabili',
      // PDF to Word
      pdfToWord: 'PDF in Word',
    },
    storage: {
      // Storage & signatures
      title: 'Archiviazione e firme',
      // Cloud storage
      cloudStorage: 'Archiviazione cloud',
      // Simple e-signatures
      simpleSignatures: 'Firme elettroniche semplici',
      // Certificate-based digital signatures
      certificateSignatures: 'Firme digitali basate su certificato',
      // Version history
      history: 'Cronologia delle versioni',
    },
  },
  // Frequently Asked Questions
  faqHeading: 'Domande frequenti',
  // Plans, privacy and how the tools work.
  faqIntro: 'Piani, privacy e funzionamento degli strumenti.',
  faqs: [
    {
      // Can I use PDF NOVA without paying?
      q: 'Posso usare PDF NOVA senza pagare?',
      // Yes. Core tools such as Merge, Split, Compress, Organize and PDF to JPG are free, need no account and add no watermark.
      a: 'Sì. Gli strumenti principali come Unisci, Dividi, Comprimi, Organizza e PDF in JPG sono gratuiti, non richiedono un account e non aggiungono filigrane.',
    },
    {
      // Does PDF NOVA store or inspect my documents?
      q: 'PDF NOVA archivia o ispeziona i miei documenti?',
      // Local processing does not upload your file. Cloud tools send files or extracted text to the configured provider to produce your result. PDF NOVA does not keep a document history; external providers have their own retention terms.
      a: 'L’elaborazione locale non carica il tuo file. Gli strumenti cloud inviano file o testo estratto al fornitore configurato per produrre il risultato. PDF NOVA non conserva una cronologia dei documenti; i fornitori esterni hanno propri termini di conservazione.',
    },
    {
      // What does Pro add?
      q: 'Cosa aggiunge Pro?',
      // Pro is a planned paid offer. AI and some conversion tools have integrations that require a configured provider and access. Translation, batch processing, cloud storage and version history are not available yet. Browser OCR and PDF to Word are already free.
      a: 'Pro è un’offerta a pagamento prevista. L’IA e alcuni strumenti di conversione hanno integrazioni che richiedono un fornitore configurato e l’accesso. Traduzione, elaborazione in blocco, archiviazione cloud e cronologia delle versioni non sono ancora disponibili. L’OCR nel browser e PDF in Word sono già gratuiti.',
    },
    {
      // Can I subscribe to Pro now?
      q: 'Posso abbonarmi a Pro adesso?',
      // Paid subscriptions are not open yet. Prices and paid features shown here are a preview. Purchase, cancellation and refund terms will be provided when billing launches.
      a: 'Gli abbonamenti a pagamento non sono ancora aperti. I prezzi e le funzioni a pagamento mostrati qui sono un’anteprima. Le condizioni di acquisto, disdetta e rimborso saranno fornite al lancio della fatturazione.',
    },
  ],
  cta: {
    // Not sure which plan you need?
    heading: 'Non sai quale piano ti serve?',
    // Start with the free tools — no account required. See exactly how your files are handled before you decide.
    body: 'Inizia con gli strumenti gratuiti — nessun account richiesto. Scopri esattamente come vengono gestiti i tuoi file prima di decidere.',
    // How files are handled
    privacy: 'Come vengono gestiti i file',
    // Browse free tools
    tools: 'Sfoglia gli strumenti gratuiti',
  },
  snapshot: {
    // Transparent, honest pricing
    heading: 'Prezzi trasparenti e onesti',
    // Everyday PDF tools, OCR and PDF to Word are free. Preview the planned Pro offer; paid subscriptions, batch processing and cloud storage are not open yet.
    intro:
      'Gli strumenti PDF di uso quotidiano, l’OCR e PDF in Word sono gratuiti. Guarda l’anteprima dell’offerta Pro prevista; abbonamenti a pagamento, elaborazione in blocco e archiviazione cloud non sono ancora aperti.',
    // $0 / month
    freePrice: '$0 / mese',
    // AI summaries and chat
    noAi: 'Riepiloghi e chat IA',
    // Use Free Tools Now
    useFree: 'Usa subito gli strumenti gratuiti',
    // Planned Pro offer
    plannedOffer: 'Offerta Pro prevista',
    // / month
    perMonth: '/ mese',
    // Preview {name}
    preview: 'Anteprima di {name}',
    // Ready to transform your document workflow?
    readyHeading: 'Pronto a trasformare il tuo flusso di lavoro documentale?',
    // Private, fast PDF tools that work right in your browser — no installation and no sign-up.
    readyBody:
      'Strumenti PDF veloci e privati che funzionano direttamente nel tuo browser — nessuna installazione e nessuna registrazione.',
    // Get Started with {name}
    getStarted: 'Inizia con {name}',
  },
  live: {
    metaDescription:
      'Usa strumenti PDF gratuiti, OCR e PDF in Word senza account. Passa a PDF NOVA Pro con un abbonamento mensile o un acquisto unico a vita, con pagamento sicuro tramite Stripe.',
    heroBadge: 'Strumenti di base gratuiti • Pro disponibile',
    heroIntro:
      'Usa gratuitamente gli strumenti nel browser, inclusi OCR e PDF in Word. Pro ed Enterprise sono disponibili ora; elaborazione in batch, archiviazione cloud e amministrazione del team sono ancora in programma.',
    proTagline:
      'Piano a pagamento per gli strumenti IA; elaborazione in batch e archiviazione cloud sono in programma.',
    proBadge: 'Disponibile',
    enterpriseTagline:
      'Piano business; amministrazione del team, SSO e registro di controllo non sono ancora disponibili.',
    busy: 'Apertura del pagamento sicuro…',
    cancelled: 'Pagamento annullato: non ti è stato addebitato nulla.',
    paymentNote:
      'Pagamento sicuro con Stripe. Prezzi in dollari statunitensi; potrebbero essere applicate imposte.',
    lifetime: {
      name: 'Pro a vita',
      body: 'Tutte le funzioni Pro, per sempre, con un unico pagamento. Nessun rinnovo.',
      once: 'una tantum',
      buy: 'Acquista a vita',
    },
    faqPro: {
      q: 'Cosa aggiunge Pro?',
      a: 'Pro sblocca gli strumenti a pagamento, come la chat IA, i riepiloghi e alcune conversioni; richiedono un provider configurato. Traduzione, elaborazione in batch, archiviazione cloud e cronologia delle versioni non sono ancora disponibili. L’OCR nel browser e PDF in Word restano gratuiti.',
    },
    faqSubscribe: {
      q: 'Come mi abbono o disdico?',
      a: 'Scegli Pro (mensile o a vita) o Enterprise in questa pagina e paga su una pagina di pagamento Stripe sicura. I piani mensili si rinnovano ogni mese finché non li disdici; puoi disdire, cambiare carta e scaricare le fatture in Fatturazione, nella pagina del tuo account. Il piano a vita è un unico pagamento senza rinnovi.',
    },
    snapshotIntro:
      'Gli strumenti PDF di tutti i giorni, l’OCR e PDF in Word sono gratuiti. Pro aggiunge strumenti IA a un piccolo prezzo mensile o con un unico pagamento a vita; elaborazione in batch e archiviazione cloud sono ancora in programma.',
    snapshotRibbon: 'Piano Pro',
    snapshotCta: 'Ottieni {name}',
  },
};

export default pricing;
