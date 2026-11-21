import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const directory: DeepPartial<Messages['directory']> = {
  meta: {
    title: 'Tous les outils PDF : fusionner, convertir, compresser…',
    description:
      'Découvrez les {count} outils PDF NOVA et ceux à venir. Des outils gratuits dans le navigateur pour fusionner, modifier, convertir, faire de l’OCR et plus encore.',
  },
  eyebrow: 'Annuaire des outils',
  localCount: '{count} outils fonctionnent dans votre navigateur',
  h1: 'Annuaire des outils PDF',
  intro:
    'Parcourez les outils disponibles et ceux à venir pour organiser, modifier, convertir, sécuriser et signer vos PDF. Chaque carte indique sa disponibilité et son mode de traitement.',
  availableCount: '{count} disponibles maintenant',
  soonCount: '{count} bientôt disponibles',
  categoriesLabel: 'Catégories d’outils',
  catalogIndex: 'Index du catalogue',
  allTools: 'Tous les outils',
  batchTitle: 'Traitement par lots',
  batchBody:
    'Appliquer une même opération à de nombreux fichiers est prévu pour PDF NOVA Pro. Le traitement par lots n’est pas encore disponible.',
  batchCta: 'Voir les offres Pro',
  categoryCount: '{count} outils',
  empty:
    'Aucun outil ne correspond à votre recherche. Essayez un autre mot, comme « fusionner » ou « convertir ».',
  guaranteeTitle: 'Garantie de traitement local',
  guaranteeBody:
    'Les outils marqués « Dans votre navigateur » traitent les fichiers en mémoire, sur votre appareil. Les fichiers ne sont jamais envoyés.',
  howItWorks: 'Comment ça marche',
  proFeatures: 'Voir les fonctions Pro prévues',
};

export default directory;
