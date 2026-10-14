import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const common: DeepPartial<Messages['common']> = {
  shortDescription: 'Outils PDF gratuits en ligne, directement dans votre navigateur',
  description:
    'Modifiez, convertissez, fusionnez, divisez, compressez, signez et organisez vos PDF en ligne. Les outils essentiels fonctionnent entièrement dans votre navigateur : vos fichiers restent sur votre appareil.',
  skipToContent: 'Aller au contenu',
  homeLink: 'Accueil {brand}',
  breadcrumbHome: 'Accueil',
  breadcrumbTools: 'Outils',
  breadcrumbAllTools: 'Tous les outils',
  breadcrumbPricing: 'Tarifs',
  breadcrumbPrivacy: 'Confidentialité',
  badgeFree: 'GRATUIT',
  badgePro: 'PRO',
  badgeSoon: 'Bientôt',
  notFound: {
    title: 'Page introuvable',
    heading: 'Cette page est introuvable',
    body: 'Le lien est peut-être rompu, ou la page a été déplacée. Essayez plutôt l’un de nos outils les plus utilisés.',
    browseAll: 'Voir tous les outils',
  },
};

export default common;
