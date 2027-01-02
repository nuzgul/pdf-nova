import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: the English source and translator notes are in ../en/pricing.ts. Missing or '' keys fall back to English. */
const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    title: 'Prezzi — Strumenti PDF gratuiti e PDF NOVA Pro',
    description:
      'Usa strumenti PDF gratuiti, OCR e PDF in Word senza account. Scopri PDF NOVA Pro: strumenti IA con un’assegnazione mensile. Abbonamenti a pagamento non ancora aperti.',
  },
  hero: {
    badge: 'Strumenti principali gratuiti • Anteprima Pro',
    heading: 'Abbonamento e piani',
    intro:
      'Usa gli strumenti gratuiti nel browser, inclusi OCR e PDF in Word. Pro aggiunge strumenti IA con un’assegnazione mensile; gli abbonamenti a pagamento non sono ancora aperti.',
  },
  price: {
    perMonth: '/ mese',
    freeForever: 'Gratis per sempre — nessuna carta richiesta',
    billedMonthly: 'Fatturazione mensile, disdici quando vuoi',
  },
  plans: {
    free: {
      name: 'Gratis per sempre',
      eyebrow: 'Livello Community',
      tagline:
        'Strumenti documentali essenziali per la lettura di ogni giorno e per piccole modifiche rapide.',
      highlights: [
        'Modifica testo e immagini dei PDF: 3 download al giorno',
        'Unisci, dividi, organizza, ruota, ritaglia e comprimi i PDF',
        'Gli strumenti principali funzionano nel tuo browser — i file restano sul tuo dispositivo',
        'PDF in JPG/PNG, immagini in PDF, PDF in testo e PDF in Word',
        'OCR e PDF ricercabili nel tuo browser',
        'Numeri di pagina, filigrane e pulizia dei metadati',
        'Nessun account richiesto',
      ],
      badge: 'Nessuna registrazione',
      cta: 'Usa gli strumenti gratuiti',
    },
    pro: {
      name: 'PDF NOVA Pro',
      eyebrow: 'Individuale e Pro',
      tagline:
        'Strumenti IA con un’assegnazione mensile, conversioni sul server più grandi e nessuna pubblicità.',
      highlights: [
        'Tutto ciò che è incluso in Free',
        'Download illimitati con Modifica PDF (Gratis: 3 al giorno)',
        'Chat IA, riepiloghi, guide di studio e traduzione di PDF',
        '2 milioni di token IA al mese (circa 1.500 pagine di testo)',
        'Conversioni da Office a PDF fino a 100 MB per file (Free: 50 MB)',
        'Nessuna pubblicità',
      ],
      badge: 'Previsto',
      recommended: 'CONSIGLIATO PER GLI UTENTI AVANZATI',
      upgrade: 'Passa a {name}',
      soon: 'Pro sarà presto disponibile',
      paymentsOff: 'I pagamenti non sono ancora attivi — gli strumenti gratuiti funzionano già adesso.',
    },
    enterprise: {
      name: 'Enterprise',
      eyebrow: 'Team e area legale',
      tagline: 'Per un uso intensivo dell’IA; amministrazione del team e SSO non sono ancora disponibili.',
      highlights: [
        'Tutto ciò che è incluso in Pro',
        '10 milioni di token IA al mese (circa 7.500 pagine di testo)',
      ],
      badge: 'Team',
      contactSales: 'Contatta le vendite',
      soon: 'Enterprise in arrivo',
    },
    plus: '{item}, più:',
    badges: { free: 'GRATIS', pro: 'PRO', enterprise: 'ENTERPRISE' },
  },
  highlights: [
    { title: 'Immediato', body: 'Gli strumenti principali funzionano nel tuo browser' },
    { title: 'Nessun caricamento', body: 'Gli strumenti locali non inviano mai file' },
    { title: 'IA con citazioni', body: 'Le risposte indicano la pagina da cui provengono' },
    { title: 'Nessuna pubblicità', body: 'Gli account Pro ed Enterprise non vedono pubblicità' },
  ],
  matrix: {
    eyebrow: 'Confronta i piani',
    heading: 'Confronto delle funzioni',
    intro: 'Cosa include ogni piano, in parole semplici.',
    columns: { feature: 'Funzione', free: 'Free', pro: 'Pro', enterprise: 'Enterprise' },
    included: 'Incluso',
    notIncluded: 'Non incluso',
    cells: {
      unlimited: 'Illimitato',
      inBrowser: 'Nel tuo browser',
      mbPerFile: '{size} MB per file',
      aiTokens: '{count} milioni di token (circa {pages} pagine)',
    },
    processing: {
      title: 'Elaborazione',
      inBrowser: 'Strumenti nel browser (unisci, dividi, comprimi…)',
      cloudFile: 'Conversioni sul server (Office in PDF, PDF/A)',
    },
    security: {
      title: 'Sicurezza e privacy',
      localCore: 'Elaborazione locale per gli strumenti principali',
      password: 'Protezione con password',
      redaction: 'Oscuramento permanente',
    },
    ai: {
      title: 'IA e OCR',
      allowance: 'Assegnazione IA al mese',
      askPdf: 'Chiedi al PDF, riepiloghi e guide di studio',
      translation: 'Traduzione',
      askMultiple: 'Domande su più PDF',
      ocr: 'OCR e PDF ricercabili',
      pdfToWord: 'PDF in Word',
    },
    extras: {
      title: 'Firme e pubblicità',
      simpleSignatures: 'Firme elettroniche semplici',
      noAds: 'Nessuna pubblicità',
    },
  },
  faqHeading: 'Domande frequenti',
  faqIntro: 'Piani, privacy e funzionamento degli strumenti.',
  faqs: [
    {
      q: 'Posso usare PDF NOVA senza pagare?',
      a: 'Sì. Gli strumenti principali come Unisci, Dividi, Comprimi, Organizza e PDF in JPG sono gratuiti, non richiedono un account e non aggiungono filigrane.',
    },
    {
      q: 'PDF NOVA archivia o ispeziona i miei documenti?',
      a: 'L’elaborazione locale non carica il tuo file. Gli strumenti cloud inviano file o testo estratto al fornitore configurato per produrre il risultato. PDF NOVA non conserva una cronologia dei documenti; i fornitori esterni hanno propri termini di conservazione.',
    },
    {
      q: 'Cosa aggiunge Pro?',
      a: 'Pro aggiunge gli strumenti IA — chat, riepiloghi, guide di studio e traduzione — con un’assegnazione IA mensile, conversioni sul server più grandi e nessuna pubblicità. L’OCR nel browser e PDF in Word sono già gratuiti.',
    },
    {
      q: 'Posso abbonarmi a Pro adesso?',
      a: 'Gli abbonamenti a pagamento non sono ancora aperti. I prezzi e le funzioni a pagamento mostrati qui sono un’anteprima. Le condizioni di acquisto, disdetta e rimborso saranno fornite al lancio della fatturazione.',
    },
  ],
  cta: {
    heading: 'Non sai quale piano ti serve?',
    body: 'Inizia con gli strumenti gratuiti — nessun account richiesto. Scopri esattamente come vengono gestiti i tuoi file prima di decidere.',
    privacy: 'Come vengono gestiti i file',
    tools: 'Sfoglia gli strumenti gratuiti',
  },
  snapshot: {
    heading: 'Prezzi trasparenti e onesti',
    intro:
      'Gli strumenti PDF di uso quotidiano, l’OCR e PDF in Word sono gratuiti. Scopri l’offerta Pro: strumenti IA con un’assegnazione mensile. Gli abbonamenti a pagamento non sono ancora aperti.',
    freePrice: '$0 / mese',
    noAi: 'Riepiloghi e chat IA',
    useFree: 'Usa subito gli strumenti gratuiti',
    plannedOffer: 'Offerta Pro prevista',
    perMonth: '/ mese',
    preview: 'Anteprima di {name}',
    readyHeading: 'Pronto a trasformare il tuo flusso di lavoro documentale?',
    readyBody:
      'Strumenti PDF veloci e privati che funzionano direttamente nel tuo browser — nessuna installazione e nessuna registrazione.',
    getStarted: 'Inizia con {name}',
  },
  live: {
    metaDescription:
      'Usa strumenti PDF gratuiti, OCR e PDF in Word senza account. Passa a PDF NOVA Pro al mese, all’anno, con un pass di 7 giorni o con un unico pagamento a vita, pagato in sicurezza con Stripe.',
    heroBadge: 'Strumenti di base gratuiti • Pro disponibile',
    heroIntro:
      'Usa strumenti gratuiti nel browser, tra cui OCR e PDF in Word. Pro aggiunge download illimitati con Modifica PDF e strumenti di IA: al mese, all’anno, per 7 giorni o a vita.',
    proTagline:
      'Download illimitati con Modifica PDF, strumenti di IA con un’assegnazione mensile, conversioni server più grandi e nessuna pubblicità.',
    proBadge: 'Disponibile',
    enterpriseTagline:
      'Per un uso intensivo dell’IA; amministrazione del team e SSO non sono ancora disponibili.',
    busy: 'Apertura del pagamento sicuro…',
    cancelled: 'Pagamento annullato: non ti è stato addebitato nulla.',
    paymentNote:
      'Pagamento sicuro con Stripe. Prezzi in dollari statunitensi; potrebbero essere applicate imposte.',
    lifetime: {
      name: 'Pro a vita',
      body: 'Tutte le funzioni Pro, per sempre, con un unico pagamento. Nessun rinnovo. Include ogni mese l’assegnazione IA di Pro.',
      once: 'una tantum',
      buy: 'Acquista a vita',
    },
    annual: {
      name: 'Pro annuale',
      body: 'Tutte le funzioni Pro per un anno, fatturate una volta l’anno: circa {perMonth} al mese. Si rinnova ogni anno finché non lo disdici.',
      per: '/ anno',
      buy: 'Scegli annuale',
    },
    pass: {
      name: 'Pass 7 giorni',
      body: 'Tutte le funzioni Pro per 7 giorni, con un solo pagamento. Non si rinnova nulla: ideale per un singolo lavoro.',
      once: 'una volta',
      buy: 'Prendi il pass 7 giorni',
    },
    faqPro: {
      q: 'Cosa aggiunge Pro?',
      a: 'Pro aggiunge download illimitati con Modifica PDF (Gratis: 3 al giorno), gli strumenti di IA — chat, riassunti, guide di studio e traduzione — con un’assegnazione mensile di IA che si rinnova il 1° di ogni mese (vedi la tabella sopra), conversioni server più grandi e nessuna pubblicità. L’OCR nel browser e PDF in Word restano gratuiti.',
    },
    faqSubscribe: {
      q: 'Come mi abbono o disdico?',
      a: 'Scegli Pro (mensile, annuale, pass di 7 giorni o a vita) o Enterprise in questa pagina e paga su una pagina di pagamento Stripe sicura. I piani mensili e annuali si rinnovano finché non li disdici; puoi disdire, cambiare carta e scaricare le fatture in Fatturazione nella pagina del tuo account. Il pass di 7 giorni e il piano a vita sono un unico pagamento senza rinnovi.',
    },
    snapshotIntro:
      'Gli strumenti PDF di tutti i giorni, l’OCR e PDF in Word sono gratuiti. Pro aggiunge download illimitati con Modifica PDF e strumenti di IA: al mese, all’anno, per 7 giorni o a vita.',
    snapshotRibbon: 'Piano Pro',
    snapshotCta: 'Ottieni {name}',
  },
};

export default pricing;
