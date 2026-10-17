import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'Blog',
    description: 'Articoli e guide per lavorare con i file PDF, dal team di PDF NOVA.',
  },
  title: 'Blog',
  intro: 'Guide e novità su PDF NOVA e sul lavoro con i documenti PDF.',
  empty: 'Non è ancora stato pubblicato alcun articolo in questa lingua.',
  published: 'Pubblicato il {date}',
  readMore: 'Leggi l’articolo',
  allArticles: 'Tutti gli articoli',
};

export default blog;
