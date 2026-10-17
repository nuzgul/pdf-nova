import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

const chrome: DeepPartial<Messages['client']['chrome']> = {
  language: 'Langue',
  currentLanguage: 'Langue : {language}',
  changeLanguage: 'Changer de langue',
  openMenu: 'Ouvrir le menu',
  closeMenu: 'Fermer le menu',
  siteNavigation: 'Navigation du site',
  mobileNavigation: 'Mobile',
  advertisement: 'Publicité',
};

export default chrome;
