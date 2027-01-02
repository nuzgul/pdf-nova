import type { ToolDictionary } from '@/i18n/tools';
import edit from './edit';
import organize from './organize';
import ai from './ai';
import convert from './convert';
import security from './security';
import signForms from './sign-forms';
import create from './create';

/**
 * fr: tool names and landing-page copy. Missing or '' values fall back to the English registry; a tool page is published in this language once its name, title, description, H1 and intro are translated.
 */
const dictionary: ToolDictionary = {
  categories: {
    edit: {
      // Edit & Markup
      name: 'Modifier et annoter',
      // Edit text, annotate pages, and add page numbers, headers and footers.
      description:
        'Modifiez le texte, annotez les pages et ajoutez numéros de page, en-têtes et pieds de page.',
    },
    organize: {
      // Organize & Pages
      name: 'Organiser les pages',
      // Reorder, split, merge, compress and restructure multi-page documents.
      description:
        'Réorganisez, divisez, fusionnez, compressez et restructurez des documents de plusieurs pages.',
    },
    ai: {
      // AI & Document Intelligence
      name: 'IA et analyse de documents',
      // Ask questions, summarize, translate, study and compare documents with cited answers.
      description:
        'Posez des questions, résumez, traduisez, étudiez et comparez des documents avec des réponses accompagnées de citations.',
    },
    convert: {
      // Convert & Export
      name: 'Convertir et exporter',
      // Convert PDFs to and from Office formats, images and text, and recognise scanned text.
      description:
        'Convertissez des PDF vers et depuis les formats Office, les images et le texte, et reconnaissez le texte des documents numérisés.',
    },
    security: {
      // Security & Privacy
      name: 'Sécurité et confidentialité',
      // Protect, unlock, redact, watermark, repair and clean up documents before sharing.
      description:
        'Protégez, déverrouillez, caviardez, ajoutez un filigrane, réparez et nettoyez vos documents avant de les partager.',
    },
    'sign-forms': {
      // Sign & Forms
      name: 'Signature et formulaires',
      // Sign documents, fill in forms and build fillable PDF forms.
      description: 'Signez des documents, remplissez des formulaires et créez des formulaires PDF à remplir.',
    },
    create: {
      // Templates & Create
      name: 'Modèles et création',
      // Create new PDFs from professionally designed templates.
      description: 'Créez de nouveaux PDF à partir de modèles conçus par des professionnels.',
    },
  },
  tools: { ...edit, ...organize, ...ai, ...convert, ...security, ...signForms, ...create },
};

export default dictionary;
