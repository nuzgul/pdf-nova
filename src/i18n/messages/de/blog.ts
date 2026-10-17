import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'Blog',
    description: 'Artikel und Anleitungen zur Arbeit mit PDF-Dateien vom PDF NOVA-Team.',
  },
  title: 'Blog',
  intro: 'Anleitungen und Neuigkeiten zu PDF NOVA und zur Arbeit mit PDF-Dokumenten.',
  empty: 'In dieser Sprache wurden noch keine Artikel veröffentlicht.',
  published: 'Veröffentlicht am {date}',
  readMore: 'Artikel lesen',
  allArticles: 'Alle Artikel',
};

export default blog;
