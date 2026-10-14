import type { ToolDictionary } from '@/i18n/tools';
import edit from './edit';
import organize from './organize';
import ai from './ai';
import convert from './convert';
import security from './security';
import signForms from './sign-forms';
import create from './create';

/**
 * ar: tool names and landing-page copy. Missing or '' values fall back to the English registry; a tool page is published in this language once its name, title, description, H1 and intro are translated.
 */
const dictionary: ToolDictionary = {
  categories: {
    edit: {
      // Edit & Markup
      name: '',
      // Edit text, annotate pages, and add page numbers, headers and footers.
      description: '',
    },
    organize: {
      // Organize & Pages
      name: '',
      // Reorder, split, merge, compress and restructure multi-page documents.
      description: '',
    },
    ai: {
      // AI & Document Intelligence
      name: '',
      // Ask questions, summarize, translate, study and compare documents with cited answers.
      description: '',
    },
    convert: {
      // Convert & Export
      name: '',
      // Convert PDFs to and from Office formats, images and text, and recognise scanned text.
      description: '',
    },
    security: {
      // Security & Privacy
      name: '',
      // Protect, unlock, redact, watermark, repair and clean up documents before sharing.
      description: '',
    },
    'sign-forms': {
      // Sign & Forms
      name: '',
      // Sign documents, fill in forms and build fillable PDF forms.
      description: '',
    },
    create: {
      // Templates & Create
      name: '',
      // Create new PDFs from professionally designed templates.
      description: '',
    },
  },
  tools: { ...edit, ...organize, ...ai, ...convert, ...security, ...signForms, ...create },
};

export default dictionary;
