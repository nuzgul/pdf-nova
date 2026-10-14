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
      name: '',
      description: '',
    },
    organize: {
      name: '',
      description: '',
    },
    ai: {
      name: '',
      description: '',
    },
    convert: {
      name: '',
      description: '',
    },
    security: {
      name: '',
      description: '',
    },
    'sign-forms': {
      name: '',
      description: '',
    },
    create: {
      name: '',
      description: '',
    },
  },
  tools: { ...edit, ...organize, ...ai, ...convert, ...security, ...signForms, ...create },
};

export default dictionary;
