import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const common: DeepPartial<Messages['common']> = {
  // Free online PDF tools that run in your browser
  shortDescription: 'Herramientas PDF gratuitas en línea que se ejecutan en su navegador',
  // Edit, convert, merge, split, compress, sign and organize PDFs online. Core tools run entirely in your browser, so your files stay on your device.
  description:
    'Edite, combine, divida, comprima, convierta y firme PDF en línea. Las herramientas principales funcionan en el navegador: sus archivos no salen del dispositivo.',
  // Skip to content
  skipToContent: 'Saltar al contenido',
  // {brand} home
  homeLink: 'Inicio de {brand}',
  // Home
  breadcrumbHome: 'Inicio',
  // Tools
  breadcrumbTools: 'Herramientas',
  // All Tools
  breadcrumbAllTools: 'Todas las herramientas',
  // Pricing
  breadcrumbPricing: 'Precios',
  // FREE
  badgeFree: 'GRATIS',
  // PRO
  badgePro: 'PRO',
  // Soon
  badgeSoon: 'Próximamente',
  notFound: {
    // Page not found
    title: 'Página no encontrada',
    // We couldn’t find that page
    heading: 'No hemos encontrado esa página',
    // The link may be broken or the page may have moved. Try one of our most popular tools instead.
    body: 'Puede que el enlace esté roto o que la página se haya movido. Pruebe mejor con una de nuestras herramientas más populares.',
    // Browse all tools
    browseAll: 'Ver todas las herramientas',
  },
};

export default common;
