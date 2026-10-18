import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    title: 'Precios: herramientas PDF gratis y PDF NOVA Pro',
    description:
      'Use herramientas PDF gratuitas, OCR y PDF a Word sin cuenta. Descubra PDF NOVA Pro: herramientas de IA con una asignación mensual. Las suscripciones de pago aún no están abiertas.',
  },
  hero: {
    badge: 'Herramientas principales gratuitas • Avance de Pro',
    heading: 'Suscripción y planes',
    intro:
      'Use herramientas gratuitas en el navegador, incluidos OCR y PDF a Word. Pro añade herramientas de IA con una asignación mensual; las suscripciones de pago aún no están abiertas.',
  },
  price: {
    perMonth: '/ mes',
    freeForever: 'Gratis para siempre: sin tarjeta',
    billedMonthly: 'Facturación mensual, cancele cuando quiera',
  },
  plans: {
    free: {
      name: 'Gratis para siempre',
      eyebrow: 'Nivel comunitario',
      tagline: 'Herramientas documentales esenciales para la lectura diaria y ediciones rápidas y ligeras.',
      highlights: [
        'Unir, dividir, organizar, girar, recortar y comprimir PDF',
        'Las herramientas principales se ejecutan en su navegador: los archivos permanecen en su dispositivo',
        'PDF a JPG/PNG, imágenes a PDF, PDF a texto y PDF a Word',
        'OCR y PDF con texto buscable en su navegador',
        'Números de página, marcas de agua y limpieza de metadatos',
        'No requiere cuenta',
      ],
      badge: 'Sin registro',
      cta: 'Usar herramientas gratuitas',
    },
    pro: {
      name: 'PDF NOVA Pro',
      eyebrow: 'Particulares y profesionales',
      tagline:
        'Herramientas de IA con una asignación mensual, conversiones en el servidor más grandes y sin anuncios.',
      highlights: [
        'Todo lo del plan Gratis',
        'Chat con IA, resúmenes, guías de estudio y traducción de PDF',
        '2 millones de tokens de IA al mes (unas 1.500 páginas de texto)',
        'Conversiones de Office a PDF de hasta 100 MB por archivo (Gratis: 50 MB)',
        'Sin anuncios',
      ],
      badge: 'Previsto',
      recommended: 'RECOMENDADO PARA USUARIOS AVANZADOS',
      upgrade: 'Pasar a {name}',
      soon: 'Pro llegará pronto',
      paymentsOff: 'Los pagos aún no están habilitados: las herramientas gratuitas funcionan ya.',
    },
    enterprise: {
      name: 'Enterprise',
      eyebrow: 'Equipos y departamentos jurídicos',
      tagline:
        'Para un uso intensivo de la IA; la administración de equipos y el SSO aún no están disponibles.',
      highlights: [
        'Todo lo del plan Pro',
        '10 millones de tokens de IA al mes (unas 7.500 páginas de texto)',
      ],
      badge: 'Equipos',
      contactSales: 'Contactar con ventas',
      soon: 'Enterprise llegará pronto',
    },
    plus: '{item}, y además:',
    badges: { free: 'GRATIS', pro: 'PRO', enterprise: 'ENTERPRISE' },
  },
  highlights: [
    { title: 'Al instante', body: 'Las herramientas principales se ejecutan en su navegador' },
    { title: 'Sin subida de archivos', body: 'Las herramientas locales nunca envían archivos' },
    { title: 'IA con citas', body: 'Las respuestas indican la página de la que proceden' },
    { title: 'Sin anuncios', body: 'Las cuentas Pro y Enterprise no ven anuncios' },
  ],
  matrix: {
    eyebrow: 'Comparar planes',
    heading: 'Comparación de funciones',
    intro: 'Qué incluye cada plan, en términos sencillos.',
    columns: { feature: 'Función', free: 'Gratis', pro: 'Pro', enterprise: 'Enterprise' },
    included: 'Incluido',
    notIncluded: 'No incluido',
    cells: {
      unlimited: 'Ilimitado',
      inBrowser: 'En su navegador',
      mbPerFile: '{size} MB por archivo',
      aiTokens: '{count} millones de tokens (unas {pages} páginas)',
    },
    processing: {
      title: 'Procesamiento',
      inBrowser: 'Herramientas en el navegador (unir, dividir, comprimir…)',
      cloudFile: 'Conversiones en el servidor (Office a PDF, PDF/A)',
    },
    security: {
      title: 'Seguridad y privacidad',
      localCore: 'Procesamiento local en las herramientas principales',
      password: 'Protección con contraseña',
      redaction: 'Censura permanente',
    },
    ai: {
      title: 'IA y OCR',
      allowance: 'Asignación de IA al mes',
      askPdf: 'Preguntar al PDF, resúmenes y guías de estudio',
      translation: 'Traducción',
      askMultiple: 'Preguntar sobre varios PDF a la vez',
      ocr: 'OCR y PDF con texto buscable',
      pdfToWord: 'PDF a Word',
    },
    extras: {
      title: 'Firmas y anuncios',
      simpleSignatures: 'Firmas electrónicas simples',
      noAds: 'Sin anuncios',
    },
  },
  faqHeading: 'Preguntas frecuentes',
  faqIntro: 'Planes, privacidad y cómo funcionan las herramientas.',
  faqs: [
    {
      q: '¿Puedo usar PDF NOVA sin pagar?',
      a: 'Sí. Las herramientas principales, como Unir, Dividir, Comprimir, Organizar y PDF a JPG, son gratuitas, no requieren cuenta y no añaden marcas de agua.',
    },
    {
      q: '¿PDF NOVA almacena o inspecciona mis documentos?',
      a: 'El procesamiento local no sube su archivo. Las herramientas en la nube envían archivos o texto extraído al proveedor configurado para generar su resultado. PDF NOVA no conserva un historial de documentos; los proveedores externos tienen sus propias condiciones de conservación.',
    },
    {
      q: '¿Qué añade Pro?',
      a: 'Pro añade las herramientas de IA (chat, resúmenes, guías de estudio y traducción) con una asignación mensual de IA, conversiones en el servidor más grandes y sin anuncios. El OCR del navegador y PDF a Word ya son gratuitos.',
    },
    {
      q: '¿Puedo suscribirme a Pro ahora?',
      a: 'Las suscripciones de pago aún no están abiertas. Los precios y las funciones de pago que se muestran aquí son un avance. Las condiciones de compra, cancelación y reembolso se facilitarán cuando se inicie la facturación.',
    },
  ],
  cta: {
    heading: '¿No sabe qué plan necesita?',
    body: 'Empiece con las herramientas gratuitas, sin necesidad de cuenta. Vea exactamente cómo se gestionan sus archivos antes de decidir.',
    privacy: 'Cómo se gestionan los archivos',
    tools: 'Explorar herramientas gratuitas',
  },
  snapshot: {
    heading: 'Precios transparentes y honestos',
    intro:
      'Las herramientas PDF de uso diario, el OCR y PDF a Word son gratuitos. Descubra la oferta Pro: herramientas de IA con una asignación mensual. Las suscripciones de pago aún no están abiertas.',
    freePrice: '$0 / mes',
    noAi: 'Resúmenes y chat con IA',
    useFree: 'Usar ya las herramientas gratuitas',
    plannedOffer: 'Oferta Pro prevista',
    perMonth: '/ mes',
    preview: 'Vista previa de {name}',
    readyHeading: '¿Listo para transformar su flujo de trabajo documental?',
    readyBody:
      'Herramientas PDF privadas y rápidas que funcionan directamente en su navegador: sin instalación y sin registro.',
    getStarted: 'Empezar con {name}',
  },
  live: {
    metaDescription:
      'Use herramientas PDF gratuitas, OCR y PDF a Word sin cuenta. Pase a PDF NOVA Pro de forma mensual o con una compra única de por vida, con pago seguro a través de Stripe.',
    heroBadge: 'Herramientas básicas gratis • Pro disponible',
    heroIntro:
      'Use gratis las herramientas del navegador, incluidos OCR y PDF a Word. Pro añade herramientas de IA con una asignación mensual, por un pequeño precio mensual o un único pago de por vida.',
    proTagline:
      'Herramientas de IA con una asignación mensual, conversiones en el servidor más grandes y sin anuncios.',
    proBadge: 'Disponible',
    enterpriseTagline:
      'Para un uso intensivo de la IA; la administración de equipos y el SSO aún no están disponibles.',
    busy: 'Abriendo el pago seguro…',
    cancelled: 'Pago cancelado: no se le ha cobrado nada.',
    paymentNote: 'Pago seguro con Stripe. Precios en dólares estadounidenses; pueden aplicarse impuestos.',
    lifetime: {
      name: 'Pro de por vida',
      body: 'Todas las funciones de Pro, para siempre, con un solo pago. Sin renovaciones. Incluye cada mes la asignación de IA de Pro.',
      once: 'una vez',
      buy: 'Comprar de por vida',
    },
    faqPro: {
      q: '¿Qué añade Pro?',
      a: 'Pro añade las herramientas de IA (chat, resúmenes, guías de estudio y traducción) con una asignación mensual de IA que se renueva el día 1 de cada mes (vea la tabla de arriba), conversiones en el servidor más grandes y sin anuncios. El OCR en el navegador y PDF a Word siguen siendo gratuitos.',
    },
    faqSubscribe: {
      q: '¿Cómo me suscribo o cancelo?',
      a: 'Elija Pro (mensual o de por vida) o Enterprise en esta página y pague en una página de pago segura de Stripe. Los planes mensuales se renuevan cada mes hasta que los cancele; puede cancelar, cambiar la tarjeta y descargar facturas en Facturación, en la página de su cuenta. El plan de por vida es un único pago sin renovaciones.',
    },
    snapshotIntro:
      'Las herramientas PDF de uso diario, el OCR y PDF a Word son gratuitos. Pro añade herramientas de IA con una asignación mensual por un pequeño precio mensual o un único pago de por vida.',
    snapshotRibbon: 'Plan Pro',
    snapshotCta: 'Obtener {name}',
  },
};

export default pricing;
