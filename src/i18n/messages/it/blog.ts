import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'Guide PDF: modificare, convertire e firmare (tutorial)',
    description: 'Articoli e guide per lavorare con i file PDF, dal team di PDF NOVA.',
  },
  title: 'Guide e tutorial PDF',
  intro: 'Guide e novità su PDF NOVA e sul lavoro con i documenti PDF.',
  empty: 'Non è ancora stato pubblicato alcun articolo in questa lingua.',
  published: 'Pubblicato il {date}',
  readMore: 'Leggi l’articolo',
  allArticles: 'Tutti gli articoli',
  updated: 'Aggiornato il {date}',
  readingTime: '{n} min di lettura',
  topicsLabel: 'Sfoglia per argomento',
  topics: {
    edit: 'Modificare, firmare e moduli',
    convert: 'Convertire PDF',
    organize: 'Organizzare e comprimere',
    scan: 'Scansioni e OCR',
    security: 'Sicurezza e privacy',
    ai: 'Strumenti IA',
    guides: 'Consigli e risoluzione dei problemi',
  },
  ctaTitle: 'Pronto a provarlo?',
  ctaButton: 'Apri {tool}',
  ctaInline: 'Apri {tool} ora',
  related: 'Guide correlate',
};

export default blog;
