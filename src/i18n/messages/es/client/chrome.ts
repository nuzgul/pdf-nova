import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

const chrome: DeepPartial<Messages['client']['chrome']> = {
  // Language
  language: 'Idioma',
  // Language: {language}
  currentLanguage: 'Idioma: {language}',
  // Change language
  changeLanguage: 'Cambiar de idioma',
  // Open menu
  openMenu: 'Abrir el menú',
  // Close menu
  closeMenu: 'Cerrar el menú',
  // Site navigation
  siteNavigation: 'Navegación del sitio',
  // Mobile
  mobileNavigation: 'Móvil',
  // Advertisement
  advertisement: 'Publicidad',
};

export default chrome;
