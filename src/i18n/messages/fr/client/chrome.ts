import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

const chrome: DeepPartial<Messages['client']['chrome']> = {
  language: 'Langue',
  currentLanguage: 'Langue : {language}',
  changeLanguage: 'Changer de langue',
  openMenu: 'Ouvrir le menu',
  closeMenu: 'Fermer le menu',
  siteNavigation: 'Navigation du site',

  /** Error page (error.tsx). */

  errorHeading: 'Une erreur est survenue',

  errorBody: 'Cette page a rencontré un problème inattendu. Réessayez ou retournez à la page d’accueil.',

  errorRetry: 'Réessayer',

  errorHome: 'Aller à l’accueil',
  mobileNavigation: 'Mobile',
  advertisement: 'Publicité',
};

export default chrome;
