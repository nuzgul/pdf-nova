import type { ToolDictionary } from '@/i18n/tools';
import edit from './edit';
import organize from './organize';
import ai from './ai';
import convert from './convert';
import security from './security';
import signForms from './sign-forms';
import create from './create';

/**
 * de: tool names and landing-page copy. Missing or '' values fall back to the English registry; a tool page is published in this language once its name, title, description, H1 and intro are translated.
 */
const dictionary: ToolDictionary = {
  categories: {
    edit: {
      // Edit & Markup
      name: 'Bearbeiten & Markieren',
      // Edit text, annotate pages, and add page numbers, headers and footers.
      description: 'Text bearbeiten, Seiten annotieren sowie Seitenzahlen, Kopf- und Fußzeilen hinzufügen.',
    },
    organize: {
      // Organize & Pages
      name: 'Organisieren & Seiten',
      // Reorder, split, merge, compress and restructure multi-page documents.
      description:
        'Mehrseitige Dokumente neu ordnen, teilen, zusammenfügen, komprimieren und umstrukturieren.',
    },
    ai: {
      // AI & Document Intelligence
      name: 'KI & Dokumentenintelligenz',
      // Ask questions, summarize, translate, study and compare documents with cited answers.
      description:
        'Fragen stellen, zusammenfassen, übersetzen, lernen und Dokumente vergleichen – mit Quellenangaben in den Antworten.',
    },
    convert: {
      // Convert & Export
      name: 'Konvertieren & Exportieren',
      // Convert PDFs to and from Office formats, images and text, and recognise scanned text.
      description:
        'PDFs in und aus Office-Formaten, Bildern und Text umwandeln und gescannten Text erkennen.',
    },
    security: {
      // Security & Privacy
      name: 'Sicherheit & Datenschutz',
      // Protect, unlock, redact, watermark, repair and clean up documents before sharing.
      description:
        'Dokumente vor dem Teilen schützen, entsperren, schwärzen, mit Wasserzeichen versehen, reparieren und bereinigen.',
    },
    'sign-forms': {
      // Sign & Forms
      name: 'Signieren & Formulare',
      // Sign documents, fill in forms and build fillable PDF forms.
      description: 'Dokumente signieren, Formulare ausfüllen und ausfüllbare PDF-Formulare erstellen.',
    },
    create: {
      // Templates & Create
      name: 'Vorlagen & Erstellen',
      // Create new PDFs from professionally designed templates.
      description: 'Neue PDFs aus professionell gestalteten Vorlagen erstellen.',
    },
  },
  tools: { ...edit, ...organize, ...ai, ...convert, ...security, ...signForms, ...create },
};

export default dictionary;
