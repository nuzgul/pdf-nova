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
};

export default tools;
