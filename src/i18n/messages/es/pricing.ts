import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    // Pricing — Free PDF Tools & PDF NOVA Pro
    title: 'Precios: herramientas PDF gratis y PDF NOVA Pro',
    // Use free PDF tools, OCR and PDF to Word without an account. Preview planned PDF NOVA Pro features and pricing. Paid subscriptions are not open yet.
    description:
      'Use herramientas PDF gratuitas, OCR y PDF a Word sin cuenta. Vea funciones y precios previstos de PDF NOVA Pro. Las suscripciones de pago aún no están abiertas.',
  },
  hero: {
    // Free core tools • Pro preview
    badge: 'Herramientas principales gratuitas • Avance de Pro',
    // Subscription & Plans
    heading: 'Suscripción y planes',
    // Use free browser tools, including OCR and PDF to Word. Pro and Enterprise are planned offers; subscriptions, batch processing and cloud storage are not available yet.
    intro:
      'Use herramientas gratuitas en el navegador, incluidos OCR y PDF a Word. Pro y Enterprise son ofertas previstas; las suscripciones, el procesamiento por lotes y el almacenamiento en la nube aún no están disponibles.',
  },
  price: {
    // / month
    perMonth: '/ mes',
    // Free forever — no card needed
    freeForever: 'Gratis para siempre: sin tarjeta',
    billedMonthly: 'Facturación mensual, cancele cuando quiera',
  },
  plans: {
    free: {
      // Free Forever
      name: 'Gratis para siempre',
      // Community Tier
      eyebrow: 'Nivel comunitario',
      // Essential document tools for everyday reading and quick light edits.
      tagline: 'Herramientas documentales esenciales para la lectura diaria y ediciones rápidas y ligeras.',
      highlights: [
        // Merge, split, organize, rotate, crop and compress PDFs
        'Unir, dividir, organizar, girar, recortar y comprimir PDF',
        // Core tools run in your browser — files stay on your device
        'Las herramientas principales se ejecutan en su navegador: los archivos permanecen en su dispositivo',
        // PDF to JPG/PNG, images to PDF, PDF to text and PDF to Word
        'PDF a JPG/PNG, imágenes a PDF, PDF a texto y PDF a Word',
        // OCR and searchable PDFs in your browser
        'OCR y PDF con texto buscable en su navegador',
        // Page numbers, watermarks and metadata cleanup
        'Números de página, marcas de agua y limpieza de metadatos',
        // No account required
        'No requiere cuenta',
      ],
      // No sign-up
      badge: 'Sin registro',
      // Use free tools
      cta: 'Usar herramientas gratuitas',
    },
    pro: {
      // PDF NOVA Pro
      name: 'PDF NOVA Pro',
      // Individual & Pro
      eyebrow: 'Particulares y profesionales',
      // Planned paid offer for AI, batch processing and cloud storage.
      tagline: 'Oferta de pago prevista para IA, procesamiento por lotes y almacenamiento en la nube.',
      highlights: [
        // Everything in Free
        'Todo lo del plan Gratis',
        // AI chat, summaries, study guides and PDF translation
        'Chat con IA, resúmenes, guías de estudio y traducción de PDF',
        // 2 GB cloud conversions planned (current server upload cap: 100 MB)
        'Conversiones en la nube de hasta 2 GB previstas (límite actual de subida al servidor: 100 MB)',
        // Batch processing planned (up to 100 files per job)
        'Procesamiento por lotes previsto (hasta 100 archivos por trabajo)',
        // 50 GB cloud storage with 90-day history planned
        'Almacenamiento en la nube de 50 GB con historial de 90 días previsto',
      ],
      // Planned
      badge: 'Previsto',
      // RECOMMENDED FOR POWER USERS
      recommended: 'RECOMENDADO PARA USUARIOS AVANZADOS',
      // Upgrade to {name}
      upgrade: 'Pasar a {name}',
      // Pro is launching soon
      soon: 'Pro llegará pronto',
      // Payments aren't enabled yet — free tools work now.
      paymentsOff: 'Los pagos aún no están habilitados: las herramientas gratuitas funcionan ya.',
    },
    enterprise: {
      // Enterprise
      name: 'Enterprise',
      // Teams & Legal
      eyebrow: 'Equipos y departamentos jurídicos',
      // Planned team offer; administration and SSO are not available yet.
      tagline: 'Oferta prevista para equipos; la administración y el SSO aún no están disponibles.',
      highlights: [
        // Everything in Pro
        'Todo lo del plan Pro',
        // Centralized team administration planned
        'Administración centralizada del equipo prevista',
        // SSO / SAML integration planned
        'Integración SSO / SAML prevista',
        // Audit logging planned
        'Registro de auditoría previsto',
        // Priority support planned
        'Soporte prioritario previsto',
      ],
      // Teams
      badge: 'Equipos',
      // Contact sales
      contactSales: 'Contactar con ventas',
      // Enterprise coming soon
      soon: 'Enterprise llegará pronto',
    },
    // {item}, plus:
    plus: '{item}, y además:',
    badges: {
      // FREE
      free: 'GRATIS',
      // PRO
      pro: 'PRO',
      // ENTERPRISE
      enterprise: 'ENTERPRISE',
    },
  },
  highlights: [
    {
      // Instant
      title: 'Al instante',
      // Core tools run in your browser
      body: 'Las herramientas principales se ejecutan en su navegador',
    },
    {
      // No upload
      title: 'Sin subida de archivos',
      // Local tools never send files
      body: 'Las herramientas locales nunca envían archivos',
    },
    {
      // Cited AI
      title: 'IA con citas',
      // Requires a configured provider and access
      body: 'Requiere un proveedor configurado y acceso',
    },
    {
      // Cloud storage
      title: 'Almacenamiento en la nube',
      // Planned for Pro; not available yet
      body: 'Previsto para Pro; aún no disponible',
    },
  ],
  matrix: {
    // Compare plans
    eyebrow: 'Comparar planes',
    // Feature Comparison
    heading: 'Comparación de funciones',
    // What each plan includes, in plain terms.
    intro: 'Qué incluye cada plan, en términos sencillos.',
    columns: {
      // Feature
      feature: 'Función',
      // Free
      free: 'Gratis',
      // Pro
      pro: 'Pro',
      // Enterprise
      enterprise: 'Enterprise',
    },
    // Included
    included: 'Incluido',
    // Not included
    notIncluded: 'No incluido',
    cells: {
      // Unlimited
      unlimited: 'Ilimitado',
      // Not available
      notAvailable: 'No disponible',
      // In your browser
      inBrowser: 'En su navegador',
      // Planned
      planned: 'Previsto',
      // Provider + access required
      providerAccess: 'Requiere proveedor + acceso',
      // Not implemented
      notImplemented: 'No implementado',
      // {size} MB per file
      mbPerFile: '{size} MB por archivo',
      // {size} GB per file
      gbPerFile: '{size} GB por archivo',
      // {size} GB
      gb: '{size} GB',
      // {size} TB
      tb: '{size} TB',
      // {value} planned
      withPlanned: '{value} previsto',
      // {count} files per job planned
      filesPerJobPlanned: '{count} archivos por trabajo previstos',
      // {count} days planned
      daysPlanned: '{count} días previstos',
    },
    processing: {
      // Processing
      title: 'Procesamiento',
      // In-browser tools (merge, split, compress…)
      inBrowser: 'Herramientas en el navegador (unir, dividir, comprimir…)',
      // Cloud file size (provider required; current cap 100 MB)
      cloudFile: 'Tamaño de archivo en la nube (requiere proveedor; límite actual de 100 MB)',
      // Batch processing (not available yet)
      batch: 'Procesamiento por lotes (aún no disponible)',
    },
    security: {
      // Security & privacy
      title: 'Seguridad y privacidad',
      // Local processing for core tools
      localCore: 'Procesamiento local en las herramientas principales',
      // Password protection
      password: 'Protección con contraseña',
      // Permanent redaction
      redaction: 'Censura permanente',
      // SSO / SAML
      sso: 'SSO / SAML',
    },
    ai: {
      // AI & OCR
      title: 'IA y OCR',
      // Ask PDF, summaries & study guides
      askPdf: 'Preguntar al PDF, resúmenes y guías de estudio',
      // Translation
      translation: 'Traducción',
      // Ask across multiple PDFs
      askMultiple: 'Preguntar sobre varios PDF a la vez',
      // OCR & searchable PDFs
      ocr: 'OCR y PDF con texto buscable',
      // PDF to Word
      pdfToWord: 'PDF a Word',
    },
    storage: {
      // Storage & signatures
      title: 'Almacenamiento y firmas',
      // Cloud storage
      cloudStorage: 'Almacenamiento en la nube',
      // Simple e-signatures
      simpleSignatures: 'Firmas electrónicas simples',
      // Certificate-based digital signatures
      certificateSignatures: 'Firmas digitales basadas en certificado',
      // Version history
      history: 'Historial de versiones',
    },
  },
  // Frequently Asked Questions
  faqHeading: 'Preguntas frecuentes',
  // Plans, privacy and how the tools work.
  faqIntro: 'Planes, privacidad y cómo funcionan las herramientas.',
  faqs: [
    {
      // Can I use PDF NOVA without paying?
      q: '¿Puedo usar PDF NOVA sin pagar?',
      // Yes. Core tools such as Merge, Split, Compress, Organize and PDF to JPG are free, need no account and add no watermark.
      a: 'Sí. Las herramientas principales, como Unir, Dividir, Comprimir, Organizar y PDF a JPG, son gratuitas, no requieren cuenta y no añaden marcas de agua.',
    },
    {
      // Does PDF NOVA store or inspect my documents?
      q: '¿PDF NOVA almacena o inspecciona mis documentos?',
      // Local processing does not upload your file. Cloud tools send files or extracted text to the configured provider to produce your result. PDF NOVA does not keep a document history; external providers have their own retention terms.
      a: 'El procesamiento local no sube su archivo. Las herramientas en la nube envían archivos o texto extraído al proveedor configurado para generar su resultado. PDF NOVA no conserva un historial de documentos; los proveedores externos tienen sus propias condiciones de conservación.',
    },
    {
      // What does Pro add?
      q: '¿Qué añade Pro?',
      // Pro is a planned paid offer. AI and some conversion tools have integrations that require a configured provider and access. Translation, batch processing, cloud storage and version history are not available yet. Browser OCR and PDF to Word are already free.
      a: 'Pro es una oferta de pago prevista. La IA y algunas herramientas de conversión tienen integraciones que requieren un proveedor configurado y acceso. La traducción, el procesamiento por lotes, el almacenamiento en la nube y el historial de versiones aún no están disponibles. El OCR del navegador y PDF a Word ya son gratuitos.',
    },
    {
      // Can I subscribe to Pro now?
      q: '¿Puedo suscribirme a Pro ahora?',
      // Paid subscriptions are not open yet. Prices and paid features shown here are a preview. Purchase, cancellation and refund terms will be provided when billing launches.
      a: 'Las suscripciones de pago aún no están abiertas. Los precios y las funciones de pago que se muestran aquí son un avance. Las condiciones de compra, cancelación y reembolso se facilitarán cuando se inicie la facturación.',
    },
  ],
  cta: {
    // Not sure which plan you need?
    heading: '¿No sabe qué plan necesita?',
    // Start with the free tools — no account required. See exactly how your files are handled before you decide.
    body: 'Empiece con las herramientas gratuitas, sin necesidad de cuenta. Vea exactamente cómo se gestionan sus archivos antes de decidir.',
    // How files are handled
    privacy: 'Cómo se gestionan los archivos',
    // Browse free tools
    tools: 'Explorar herramientas gratuitas',
  },
  snapshot: {
    // Transparent, honest pricing
    heading: 'Precios transparentes y honestos',
    // Everyday PDF tools, OCR and PDF to Word are free. Preview the planned Pro offer; paid subscriptions, batch processing and cloud storage are not open yet.
    intro:
      'Las herramientas PDF de uso diario, el OCR y PDF a Word son gratuitos. Vea la oferta Pro prevista; las suscripciones de pago, el procesamiento por lotes y el almacenamiento en la nube aún no están abiertos.',
    // $0 / month
    freePrice: '$0 / mes',
    // AI summaries and chat
    noAi: 'Resúmenes y chat con IA',
    // Use Free Tools Now
    useFree: 'Usar ya las herramientas gratuitas',
    // Planned Pro offer
    plannedOffer: 'Oferta Pro prevista',
    // / month
    perMonth: '/ mes',
    // Preview {name}
    preview: 'Vista previa de {name}',
    // Ready to transform your document workflow?
    readyHeading: '¿Listo para transformar su flujo de trabajo documental?',
    // Private, fast PDF tools that work right in your browser — no installation and no sign-up.
    readyBody:
      'Herramientas PDF privadas y rápidas que funcionan directamente en su navegador: sin instalación y sin registro.',
    // Get Started with {name}
    getStarted: 'Empezar con {name}',
  },
  live: {
    metaDescription:
      'Use herramientas PDF gratuitas, OCR y PDF a Word sin cuenta. Pase a PDF NOVA Pro de forma mensual o con una compra única de por vida, con pago seguro a través de Stripe.',
    heroBadge: 'Herramientas básicas gratis • Pro disponible',
    heroIntro:
      'Use gratis las herramientas del navegador, incluidos OCR y PDF a Word. Pro y Enterprise ya están disponibles; el procesamiento por lotes, el almacenamiento en la nube y la administración de equipos siguen previstos.',
    proTagline:
      'Plan de pago para las herramientas de IA; el procesamiento por lotes y el almacenamiento en la nube están previstos.',
    proBadge: 'Disponible',
    enterpriseTagline:
      'Plan para empresas; la administración de equipos, el SSO y el registro de auditoría aún no están disponibles.',
    busy: 'Abriendo el pago seguro…',
    cancelled: 'Pago cancelado: no se le ha cobrado nada.',
    paymentNote: 'Pago seguro con Stripe. Precios en dólares estadounidenses; pueden aplicarse impuestos.',
    lifetime: {
      name: 'Pro de por vida',
      body: 'Todas las funciones de Pro, para siempre, con un solo pago. Sin renovaciones.',
      once: 'una vez',
      buy: 'Comprar de por vida',
    },
    faqPro: {
      q: '¿Qué añade Pro?',
      a: 'Pro desbloquea las herramientas de pago, como el chat con IA, los resúmenes y algunas conversiones; necesitan un proveedor configurado. La traducción, el procesamiento por lotes, el almacenamiento en la nube y el historial de versiones aún no están disponibles. El OCR en el navegador y PDF a Word siguen siendo gratuitos.',
    },
    faqSubscribe: {
      q: '¿Cómo me suscribo o cancelo?',
      a: 'Elija Pro (mensual o de por vida) o Enterprise en esta página y pague en una página de pago segura de Stripe. Los planes mensuales se renuevan cada mes hasta que los cancele; puede cancelar, cambiar la tarjeta y descargar facturas en Facturación, en la página de su cuenta. El plan de por vida es un único pago sin renovaciones.',
    },
    snapshotIntro:
      'Las herramientas PDF de uso diario, el OCR y PDF a Word son gratuitos. Pro añade herramientas de IA por un pequeño precio mensual o un único pago de por vida; el procesamiento por lotes y el almacenamiento en la nube siguen previstos.',
    snapshotRibbon: 'Plan Pro',
    snapshotCta: 'Obtener {name}',
  },
};

export default pricing;
