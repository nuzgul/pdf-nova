import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "create" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/create.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    // Create PDF
    name: 'Crear PDF',
    // Create blank pages, invoices, resumes, letters and reports from templates.
    summary: 'Cree páginas en blanco, facturas, currículos, cartas e informes a partir de plantillas.',
    // Browse Templates
    cta: 'Ver plantillas',
    seo: {
      // Create PDF from Templates — Invoices, Resumes
      title: 'Crear PDF desde plantillas: facturas y currículos',
      // Create professional PDFs from ready-made templates: blank pages, invoices, resumes, letters and reports. Fill in the fields, preview and download instantly.
      description:
        'Cree PDF profesionales a partir de plantillas: páginas en blanco, facturas, currículos, cartas e informes. Rellene, previsualice y descargue al instante.',
      // Create a PDF from a Template
      h1: 'Crear un PDF a partir de una plantilla',
      // Start from a professionally designed template, fill in your details and download a polished PDF. No design software or word processor needed.
      intro:
        'Empiece con una plantilla de diseño profesional, rellene sus datos y descargue un PDF pulido. No necesita software de diseño ni un procesador de textos.',
    },
    howTo: [
      // Pick a template from the gallery.
      'Elija una plantilla de la galería.',
      // Fill in the fields and adjust the design.
      'Rellene los campos y ajuste el diseño.',
      // Download your PDF.
      'Descargue su PDF.',
    ],
    benefits: [
      {
        // Designed templates
        title: 'Plantillas con diseño profesional',
        // Invoices, resumes, cover letters, and reports with clean typography and layout.
        body: 'Facturas, currículos, cartas de presentación e informes con una tipografía y una maquetación limpias.',
      },
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // No sign-up, no watermark
        title: 'Sin registro y sin marcas de agua',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Abra la página y empiece a trabajar. Los resultados son PDF limpios, sin ninguna marca añadida.',
      },
    ],
    faqs: [
      {
        // Can I save my own templates?
        q: '¿Puedo guardar mis propias plantillas?',
        // Download the generated PDF to keep it. Saving custom templates or syncing them across devices is not available.
        a: 'Descargue el PDF generado para conservarlo. No es posible guardar plantillas personalizadas ni sincronizarlas entre dispositivos.',
      },
    ],
  },
  'resume-builder': {
    // Resume Builder
    name: 'Creador de CV',
    // Build a resume section by section, check its ATS score and fix weak points with AI.
    summary: 'Crea un CV sección por sección, comprueba su puntuación ATS y corrige los puntos débiles con IA.',
    // Build My Resume
    cta: 'Crear mi CV',
    seo: {
      // Resume Builder with ATS Score & AI Review
      title: 'Creador de CV con puntuación ATS y revisión con IA',
      // Build a clean resume from a simple form, download a print-ready PDF, rate an existing resume for ATS and let AI point out weak parts with rewrites.
      description: 'Crea un CV limpio con un formulario sencillo, descarga un PDF listo para imprimir, evalúa un CV existente para ATS y deja que la IA señale las partes débiles con reescrituras.',
      // Resume Builder with ATS Check
      h1: 'Creador de CV con análisis ATS',
      // Fill in your experience, education and skills, pick a design and download a PDF. Pro adds an ATS-safe design, an ATS score for any resume and an AI review that rewrites the weak parts.
      intro: 'Rellena tu experiencia, formación y habilidades, elige un diseño y descarga un PDF. Pro añade un diseño compatible con ATS, una puntuación ATS para cualquier CV y una revisión con IA que reescribe las partes débiles.',
    },
    howTo: [
      // Fill in your details, or upload your current resume to rate it.
      'Rellena tus datos o sube tu CV actual para evaluarlo.',
      // Check the ATS score and apply the suggested fixes.
      'Revisa la puntuación ATS y aplica las correcciones sugeridas.',
      // Pick a design and download your PDF.
      'Elige un diseño y descarga tu PDF.',
    ],
    benefits: [
      {
        // ATS score
        title: 'Puntuación ATS',
        // Eight checks that applicant tracking systems care about: readable text, sections, dates, bullets, length and job-ad keywords.
        body: 'Ocho comprobaciones que importan a los sistemas de seguimiento de candidatos: texto legible, secciones, fechas, viñetas, extensión y palabras clave de la oferta.',
      },
      {
        // AI weak-point review
        title: 'Revisión de puntos débiles con IA',
        // AI finds the weak lines of your resume and writes a stronger version you can apply in one click.
        body: 'La IA encuentra las líneas débiles de tu CV y escribe una versión más sólida que puedes aplicar con un clic.',
      },
      {
        // Files stay on your device
        title: 'Tus archivos se quedan en tu dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se hace en tu navegador. Tu documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
    ],
    faqs: [
      {
        // What is an ATS score?
        q: '¿Qué es una puntuación ATS?',
        // Many employers read resumes with an applicant tracking system (ATS). The score shows how easily such a system can read your resume and how well it matches a job ad you paste.
        a: 'Muchas empresas leen los CV con un sistema de seguimiento de candidatos (ATS). La puntuación indica con qué facilidad ese sistema puede leer tu CV y cuánto encaja con la oferta de empleo que pegues.',
      },
      {
        // Is my resume sent anywhere?
        q: '¿Mi CV se envía a algún sitio?',
        // The form, the designs and the ATS score work on your device. Only the AI review sends the resume text to our AI provider, when you ask for it.
        a: 'El formulario, los diseños y la puntuación ATS funcionan en tu dispositivo. Solo la revisión con IA envía el texto del CV a nuestro proveedor de IA, y únicamente cuando la pides.',
      },
      {
        // What is free?
        q: '¿Qué es gratis?',
        // The form and the Free designs are free with no sign-up. The ATS-safe design, the ATS score and the AI review are part of the Pro plan.
        a: 'El formulario y los diseños gratuitos son gratis y sin registro. El diseño compatible con ATS, la puntuación ATS y la revisión con IA forman parte del plan Pro.',
      },
    ],
  },
  'invoice-generator': {
    // Invoice Generator
    name: 'Generador de facturas',
    // Make invoices with VAT per line, totals in your currency, your signature and stamp.
    summary: 'Crea facturas con IVA por línea, totales en tu moneda, tu firma y tu sello.',
    // Create an Invoice
    cta: 'Crear una factura',
    seo: {
      // Free Invoice Generator with VAT & Signature
      title: 'Generador de facturas gratis con IVA y firma',
      // Create a professional PDF invoice: VAT or sales tax per line, automatic totals, currency set for your country, signature drawn on screen and your company stamp.
      description: 'Crea una factura profesional en PDF: IVA o impuesto sobre ventas por línea, totales automáticos, moneda adaptada a tu país, firma dibujada en pantalla y sello de tu empresa.',
      // Invoice Generator
      h1: 'Generador de facturas',
      // Add your items and the tax, totals and currency are worked out for you. Sign on screen and download a PDF. Pro saves your signature to your account and adds your company stamp.
      intro: 'Añade tus artículos y el impuesto, los totales y la moneda se calculan por ti. Firma en pantalla y descarga un PDF. Pro guarda tu firma en tu cuenta y añade el sello de tu empresa.',
    },
    howTo: [
      // Enter your business, your client and the items.
      'Introduce tu negocio, tu cliente y los artículos.',
      // Check the VAT and totals, then sign the invoice.
      'Revisa el IVA y los totales y firma la factura.',
      // Download the PDF invoice.
      'Descarga la factura en PDF.',
    ],
    benefits: [
      {
        // Tax worked out for you
        title: 'Impuestos calculados por ti',
        // VAT, TVA, GST or sales tax per line, a breakdown per rate, discount and shipping, rounded correctly.
        body: 'IVA, GST o impuesto sobre ventas por línea, desglose por tipo, descuento y envío, con redondeo correcto.',
      },
      {
        // Signature and stamp
        title: 'Firma y sello',
        // Sign with your mouse or finger. Pro keeps your signature in your account and adds your stamp or seal.
        body: 'Firma con el ratón o con el dedo. Pro guarda tu firma en tu cuenta y añade tu sello o estampilla.',
      },
      {
        // Files stay on your device
        title: 'Tus archivos se quedan en tu dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se hace en tu navegador. Tu documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
    ],
    faqs: [
      {
        // How is the currency chosen?
        q: '¿Cómo se elige la moneda?',
        // We guess your country from your connection and preset its currency, tax name and standard rate. You can change them at any time and we remember your choice.
        a: 'Deducimos tu país a partir de tu conexión y rellenamos su moneda, el nombre del impuesto y el tipo estándar. Puedes cambiarlos en cualquier momento y recordamos tu elección.',
      },
      {
        // Where is my signature stored?
        q: '¿Dónde se guarda mi firma?',
        // On your device unless you are on Pro and choose to save it to your account, so you can use it on any device. You can delete it at any time.
        a: 'En tu dispositivo, salvo que tengas Pro y elijas guardarla en tu cuenta para usarla en cualquier dispositivo. Puedes borrarla en cualquier momento.',
      },
    ],
  },
};

export default tools;
