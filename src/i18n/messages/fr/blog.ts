import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'Guides PDF : modifier, convertir, signer (tutoriels)',
    description: 'Articles et guides pour travailler avec des fichiers PDF, par l’équipe PDF NOVA.',
  },
  title: 'Guides et tutoriels PDF',
  intro: 'Guides et actualités sur PDF NOVA et le travail avec les documents PDF.',
  empty: 'Aucun article n’a encore été publié dans cette langue.',
  published: 'Publié le {date}',
  readMore: 'Lire l’article',
  allArticles: 'Tous les articles',
  updated: 'Mis à jour le {date}',
  readingTime: '{n} min de lecture',
  topicsLabel: 'Parcourir par thème',
  topics: {
    edit: 'Modifier, signer et formulaires',
    convert: 'Convertir des PDF',
    organize: 'Organiser et compresser',
    scan: 'Numérisations et OCR',
    security: 'Sécurité et confidentialité',
    ai: 'Outils d’IA',
    guides: 'Astuces et dépannage',
  },
  ctaTitle: 'Prêt à essayer ?',
  ctaButton: 'Ouvrir {tool}',
  ctaInline: 'Ouvrir {tool} maintenant',
  related: 'Guides associés',
};

export default blog;
