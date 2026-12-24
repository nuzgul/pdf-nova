import type { ToolDictionary } from '@/i18n/tools';
import edit from './edit';
import organize from './organize';
import ai from './ai';
import convert from './convert';
import security from './security';
import signForms from './sign-forms';
import create from './create';

/**
 * it: tool names and landing-page copy. Missing or '' values fall back to the English registry; a tool page is published in this language once its name, title, description, H1 and intro are translated.
 */
const dictionary: ToolDictionary = {
  categories: {
    edit: {
      // Edit & Markup
      name: 'Modifica e annotazione',
      // Edit text, annotate pages, and add page numbers, headers and footers.
      description:
        'Modifica il testo, annota le pagine e aggiungi numeri di pagina, intestazioni e piè di pagina.',
    },
    organize: {
      // Organize & Pages
      name: 'Organizzazione e pagine',
      // Reorder, split, merge, compress and restructure multi-page documents.
      description: 'Riordina, dividi, unisci, comprimi e ristruttura documenti di più pagine.',
    },
    ai: {
      // AI & Document Intelligence
      name: 'IA e intelligenza documentale',
      // Ask questions, summarize, translate, study and compare documents with cited answers.
      description:
        'Fai domande, riassumi, traduci, studia e confronta documenti con risposte corredate di citazioni.',
    },
    convert: {
      // Convert & Export
      name: 'Converti ed esporta',
      // Convert PDFs to and from Office formats, images and text, and recognise scanned text.
      description:
        'Converti PDF da e verso formati Office, immagini e testo, e riconosci il testo scansionato.',
    },
    security: {
      // Security & Privacy
      name: 'Sicurezza e privacy',
      // Protect, unlock, redact, watermark, repair and clean up documents before sharing.
      description:
        'Proteggi, sblocca, oscura, aggiungi filigrane, ripara e ripulisci i documenti prima di condividerli.',
    },
    'sign-forms': {
      // Sign & Forms
      name: 'Firma e moduli',
      // Sign documents, fill in forms and build fillable PDF forms.
      description: 'Firma documenti, compila moduli e crea moduli PDF compilabili.',
    },
    create: {
      // Templates & Create
      name: 'Modelli e creazione',
      // Create new PDFs from professionally designed templates.
      description: 'Crea nuovi PDF da modelli progettati da professionisti.',
    },
  },
  tools: { ...edit, ...organize, ...ai, ...convert, ...security, ...signForms, ...create },
};

export default dictionary;
