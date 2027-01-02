import type { ToolDictionary } from '@/i18n/tools';
import edit from './edit';
import organize from './organize';
import ai from './ai';
import convert from './convert';
import security from './security';
import signForms from './sign-forms';
import create from './create';

/**
 * es: tool names and landing-page copy. Missing or '' values fall back to the English registry; a tool page is published in this language once its name, title, description, H1 and intro are translated.
 */
const dictionary: ToolDictionary = {
  categories: {
    edit: {
      // Edit & Markup
      name: 'Editar y anotar',
      // Edit text, annotate pages, and add page numbers, headers and footers.
      description: 'Edite texto, anote páginas y añada números de página, encabezados y pies de página.',
    },
    organize: {
      // Organize & Pages
      name: 'Organizar y páginas',
      // Reorder, split, merge, compress and restructure multi-page documents.
      description: 'Reordene, divida, combine, comprima y reestructure documentos de varias páginas.',
    },
    ai: {
      // AI & Document Intelligence
      name: 'IA e inteligencia documental',
      // Ask questions, summarize, translate, study and compare documents with cited answers.
      description: 'Haga preguntas, resuma, traduzca, estudie y compare documentos con respuestas citadas.',
    },
    convert: {
      // Convert & Export
      name: 'Convertir y exportar',
      // Convert PDFs to and from Office formats, images and text, and recognise scanned text.
      description:
        'Convierta PDF a formatos de Office, imágenes y texto, y viceversa, y reconozca texto escaneado.',
    },
    security: {
      // Security & Privacy
      name: 'Seguridad y privacidad',
      // Protect, unlock, redact, watermark, repair and clean up documents before sharing.
      description:
        'Proteja, desbloquee, censure, añada marcas de agua, repare y limpie documentos antes de compartirlos.',
    },
    'sign-forms': {
      // Sign & Forms
      name: 'Firma y formularios',
      // Sign documents, fill in forms and build fillable PDF forms.
      description: 'Firme documentos, rellene formularios y cree formularios PDF rellenables.',
    },
    create: {
      // Templates & Create
      name: 'Plantillas y creación',
      // Create new PDFs from professionally designed templates.
      description: 'Cree PDF nuevos a partir de plantillas de diseño profesional.',
    },
  },
  tools: { ...edit, ...organize, ...ai, ...convert, ...security, ...signForms, ...create },
};

export default dictionary;
