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
  'resume-invoice-report-maker': {
    // Resume, Invoice & Report Maker
    name: 'Creador de CV, facturas e informes',
    // Make a resume, an invoice or a report from ready designs with sample text, then download a PDF.
    summary:
      'Crea un CV, una factura o un informe a partir de diseños listos con texto de ejemplo y descarga un PDF.',
    // Start a Document
    cta: 'Empezar un documento',
    seo: {
      // Resume, Invoice & Report Maker — PDF Templates
      title: 'Creador de CV, facturas e informes — plantillas PDF',
      // Make a resume, an invoice or a business report in minutes: pick one of 36 designs, replace the sample text and download a clean PDF. Free designs need no sign-up.
      description:
        'Crea un CV, una factura o un informe de empresa en minutos: elige uno de los 36 diseños, sustituye el texto de ejemplo y descarga un PDF limpio. Los diseños gratuitos no requieren registro.',
      // Make a Resume, Invoice or Report
      h1: 'Crea un CV, una factura o un informe',
      // Pick a design, replace the sample text with your own and download a print-ready PDF. 15 designs are free; 21 Pro designs add cover pages, photos, sidebars and premium fonts.
      intro:
        'Elige un diseño, sustituye el texto de ejemplo por el tuyo y descarga un PDF listo para imprimir. 15 diseños son gratuitos; los 21 diseños Pro añaden portadas, fotos, columnas laterales y fuentes premium.',
    },
    howTo: [
      // Choose Resume, Invoice or Report and pick a design.
      'Elige CV, Factura o Informe y un diseño.',
      // Replace the sample text with your own details.
      'Sustituye el texto de ejemplo por tus datos.',
      // Preview it and download your PDF.
      'Previsualízalo y descarga tu PDF.',
    ],
    benefits: [
      {
        // 36 ready designs
        title: '36 diseños listos',
        // Resumes, invoices and reports with sample text written for real jobs and businesses, ready to edit.
        body: 'CV, facturas e informes con texto de ejemplo escrito para empleos y empresas reales, listos para editar.',
      },
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Free and Pro designs
        title: 'Diseños gratuitos y Pro',
        // 15 designs are free with no sign-up. Pro designs add cover pages, photos, two-column layouts and premium fonts.
        body: '15 diseños son gratuitos y sin registro. Los diseños Pro añaden portadas, fotos, diseños a dos columnas y fuentes premium.',
      },
    ],
    faqs: [
      {
        // Are the templates free?
        q: '¿Las plantillas son gratuitas?',
        // Five designs of each type are free and need no account. The other seven of each type are part of the Pro plan; you can preview them for free.
        a: 'Cinco diseños de cada tipo son gratuitos y no requieren cuenta. Los otros siete de cada tipo forman parte del plan Pro; puedes previsualizarlos gratis.',
      },
      {
        // Can I add my photo or logo?
        q: '¿Puedo añadir mi foto o mi logotipo?',
        // Yes. Designs with a photo or logo area take a PNG or JPG of up to 5 MB. The picture stays on your device.
        a: 'Sí. Los diseños con zona de foto o logotipo admiten un PNG o JPG de hasta 5 MB. La imagen se queda en tu dispositivo.',
      },
    ],
  },
};

export default tools;
