import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'Blog',
    description: 'Articles et guides pour travailler avec des fichiers PDF, par l’équipe PDF NOVA.',
  },
  title: 'Blog',
  intro: 'Guides et actualités sur PDF NOVA et le travail avec les documents PDF.',
  empty: 'Aucun article n’a encore été publié dans cette langue.',
  published: 'Publié le {date}',
  readMore: 'Lire l’article',
  allArticles: 'Tous les articles',
};

export default blog;
