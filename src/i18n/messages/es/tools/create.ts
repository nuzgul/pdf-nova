import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "create" category. Translate every '' from ../../en/tools/create.ts (same keys, same list order).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    name: '',
    summary: '',
    cta: '',
    seo: {
      title: '',
      description: '',
      h1: '',
      intro: '',
    },
    howTo: ['', '', ''],
    benefits: [
      {
        title: '',
        body: '',
      },
      {
        title: '',
        body: '',
      },
      {
        title: '',
        body: '',
      },
    ],
    faqs: [
      {
        q: '',
        a: '',
      },
    ],
  },
};

export default tools;
