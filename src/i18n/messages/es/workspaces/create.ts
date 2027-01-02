import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'Biblioteca de plantillas',
    // Template type
    types: 'Tipo de plantilla',
    kinds: {
      // Blank
      blank: 'En blanco',
      // Letter
      letter: 'Carta',
      // Resume
      resume: 'Currículum',
      // Report
      report: 'Informe',
      // Invoice
      invoice: 'Factura',
    },
    // Blank page
    blankCard: 'Página en blanco',
    // One empty page in the size you choose, ready to fill in another tool.
    blankNote: 'Una página vacía del tamaño que elija, lista para completarla en otra herramienta.',
    // Pro
    pro: 'Pro',
    // Free
    free: 'Gratis',
    // {count} designs: 5 Free and 7 Pro for each type, each with sample text ready to edit. Everything is created in your browser.
    note: '{count} diseños: 5 gratuitos y 7 Pro de cada tipo, cada uno con un texto de ejemplo listo para editar. Todo se crea en su navegador.',
    names: {
      // Classic Cover Letter
      'letter-classic': 'Carta de presentación clásica',
      // Business Letter
      'letter-business': 'Carta comercial',
      // Minimal Thank-You Note
      'letter-minimal': 'Nota de agradecimiento minimalista',
      // Complaint Letter
      'letter-complaint': 'Carta de reclamación',
      // Resignation Letter
      'letter-resignation': 'Carta de dimisión',
      // Executive Proposal Letter
      'letter-executive': 'Carta de propuesta ejecutiva',
      // Monogram Recommendation
      'letter-recommendation': 'Recomendación con monograma',
      // Sidebar Cover Letter
      'letter-sidebar': 'Carta de presentación con barra lateral',
      // Lease Renewal Notice
      'letter-notice': 'Aviso de renovación de alquiler',
      // Creative Pitch Letter
      'letter-pitch': 'Carta de propuesta creativa',
      // Formal Termination Notice
      'letter-legal': 'Aviso formal de rescisión',
      // Elegant Client Thank-You
      'letter-gratitude': 'Agradecimiento elegante al cliente',
      // Classic Finance Resume
      'resume-classic': 'Currículum clásico de finanzas',
      'resume-ats': 'Currículum compatible con ATS',
      // Modern Developer Resume
      'resume-modern': 'Currículum moderno de desarrollador',
      // Graduate Two-Column Resume
      'resume-graduate': 'Currículum de recién titulado a dos columnas',
      // Sales Manager Resume
      'resume-sales': 'Currículum de director comercial',
      // Registered Nurse Resume
      'resume-nurse': 'Currículum de enfermera titulada',
      // Executive Sidebar Resume
      'resume-executive': 'Currículum ejecutivo con barra lateral',
      // Designer Resume with Photo
      'resume-designer': 'Currículum de diseñadora con foto',
      // Tech Lead Resume
      'resume-tech': 'Currículum de líder técnico',
      // Elegant Marketing Resume
      'resume-elegant': 'Currículum elegante de marketing',
      // Bold Project Manager Resume
      'resume-bold': 'Currículum audaz de jefe de proyecto',
      // Teacher Resume
      'resume-teacher': 'Currículum de docente',
      // Minimal Architect Resume
      'resume-architect': 'Currículum minimalista de arquitecto',
      // Business Report
      'report-business': 'Informe empresarial',
      // Project Status Report
      'report-status': 'Informe de estado del proyecto',
      // Meeting Minutes
      'report-minutes': 'Acta de reunión',
      // Research Paper
      'report-research': 'Artículo de investigación',
      // Monthly KPI Report
      'report-kpi': 'Informe mensual de KPI',
      // Annual Report with Cover
      'report-annual': 'Informe anual con portada',
      // Business Proposal
      'report-proposal': 'Propuesta comercial',
      // Quarterly Business Review
      'report-quarterly': 'Revisión trimestral del negocio',
      // White Paper
      'report-whitepaper': 'Libro blanco',
      // Marketing Plan
      'report-marketing': 'Plan de marketing',
      // Case Study
      'report-casestudy': 'Caso de éxito',
      // Board Executive Summary
      'report-board': 'Resumen ejecutivo para el consejo',
      // Freelance Design Invoice
      'invoice-freelance': 'Factura de diseño freelance',
      // Hourly Consulting Invoice
      'invoice-consulting': 'Factura de consultoría por horas',
      // Product Sales Invoice
      'invoice-product': 'Factura de venta de productos',
      // Home Services Invoice
      'invoice-services': 'Factura de servicios a domicilio',
      // Classic Accounting Invoice
      'invoice-classic': 'Factura contable clásica',
      // Agency Retainer Invoice
      'invoice-agency': 'Factura de iguala de agencia',
      // Construction Quote
      'invoice-quote': 'Presupuesto de obra',
      // Photography Studio Invoice
      'invoice-photo': 'Factura de estudio fotográfico',
      // IT Services Invoice
      'invoice-it': 'Factura de servicios informáticos',
      // Legal & Advisory Invoice
      'invoice-legal': 'Factura jurídica y de asesoría',
      // Wholesale Order Invoice
      'invoice-wholesale': 'Factura de pedido mayorista',
      // Interior Design Invoice
      'invoice-interior': 'Factura de interiorismo',
    },
  },
  pro: {
    // Pro template: preview it for free; downloading it is part of the {plan} plan.
    note: 'Plantilla Pro: la vista previa es gratuita; la descarga forma parte del plan {plan}.',
    // This template is part of the {plan} plan. You can keep previewing it, or choose a Free template.
    required:
      'Esta plantilla forma parte del plan {plan}. Puede seguir viendo la vista previa o elegir una plantilla gratuita.',
  },
  preview: {
    // Document preview
    title: 'Vista previa del documento',
    // Choose a template, enter your details and preview your PDF.
    empty: 'Elija una plantilla, introduzca sus datos y previsualice su PDF.',
    // Previous page
    previous: 'Página anterior',
    // Next page
    next: 'Página siguiente',
    // Page {page} of {count}
    pageOf: 'Página {page} de {count}',
    // Created PDF page {page}
    thumbnail: 'Página {page} del PDF creado',
    // Settings changed. Update preview to see the new PDF.
    stale: 'Los ajustes han cambiado. Actualice la vista previa para ver el nuevo PDF.',
  },
  settings: {
    // Document settings
    title: 'Ajustes del documento',
    fields: {
      blank: {
        // Document title
        title: 'Título del documento',
        // Subtitle
        subtitle: 'Subtítulo',
        //
        subtitleHint: '',
      },
      letter: {
        // Your name
        title: 'Su nombre',
        // Your contact details
        subtitle: 'Sus datos de contacto',
        // Separate items with |, for example: email | phone | city.
        subtitleHint: 'Separe los elementos con |, por ejemplo: correo | teléfono | ciudad.',
      },
      resume: {
        // Full name
        title: 'Nombre completo',
        // Headline and contact details
        subtitle: 'Titular y datos de contacto',
        // The first item is your headline. Separate items with |.
        subtitleHint: 'El primer elemento es su titular profesional. Separe los elementos con |.',
      },
      report: {
        // Document title
        title: 'Título del documento',
        // Subtitle and details
        subtitle: 'Subtítulo y datos',
        // The first item is the subtitle, then details such as author and date. Separate items with |.
        subtitleHint:
          'El primer elemento es el subtítulo; después, datos como el autor y la fecha. Sepárelos con |.',
      },
      invoice: {
        // Business name
        title: 'Nombre de la empresa',
        // Business details
        subtitle: 'Datos de la empresa',
        // Address, email, phone, tax number… separated by |.
        subtitleHint: 'Dirección, correo, teléfono, NIF… separados por |.',
      },
    },
    // Page size
    pageSize: 'Tamaño de página',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'Carta de EE. UU.',
    // Accent color
    accent: 'Color de énfasis',
    // Document content
    content: 'Contenido del documento',
    // Use sample text
    useSample: 'Usar el texto de ejemplo',
    syntax: {
      // Formatting help
      title: 'Ayuda de formato',
      heading: [
        // # Experience
        '# Experiencia',
        // Section heading
        'Encabezado de sección',
      ],
      entry: [
        // ## Job title | 2022 – 2026
        '## Puesto | 2022 – 2026',
        // Entry with a date on the right
        'Entrada con una fecha a la derecha',
      ],
      bullet: [
        // - Text
        '- Texto',
        // Bullet point
        'Viñeta',
      ],
      numbered: [
        // 1. Text
        '1. Texto',
        // Numbered item
        'Elemento numerado',
      ],
      meter: [
        // - Skill [80%]
        '- Habilidad [80%]',
        // Skill meter
        'Indicador de habilidad',
      ],
      callout: [
        // > Text
        '> Texto',
        // Highlighted box
        'Recuadro destacado',
      ],
      table: [
        // | Item | Price |
        '| Artículo | Precio |',
        // Table row (the first row is the header)
        'Fila de tabla (la primera fila es el encabezado)',
      ],
      stat: [
        // ! 42% | Growth
        '! 42% | Crecimiento',
        // Key figure
        'Cifra clave',
      ],
      columns: [
        // ---
        '---',
        // Two-column designs: lines above it go to the side column
        'Diseños a dos columnas: las líneas de arriba van a la columna lateral',
      ],
      // Leave an empty line between paragraphs. Long documents continue on new pages.
      paragraphs: 'Deje una línea vacía entre párrafos. Los documentos largos continúan en páginas nuevas.',
    },
    image: {
      // Choose picture
      choose: 'Elegir imagen',
      // Change picture
      change: 'Cambiar imagen',
      // Logo
      logo: 'Logotipo',
      // Photo
      photo: 'Foto',
      // PNG or JPG, up to 5 MB.
      hint: 'PNG o JPG, hasta 5 MB.',
      // Remove picture
      remove: 'Quitar la imagen',
      // Use a PNG or JPG picture of at most 5 MB.
      invalid: 'Use una imagen PNG o JPG de 5 MB como máximo.',
    },
    // Your letter
    defaultTitle: 'Su carta',
    // document
    defaultName: 'documento',
    // Update preview
    update: 'Actualizar la vista previa',
    // Create & Download PDF
    create: 'Crear y descargar PDF',
  },
  invoice: {
    // Invoice number
    number: 'Número de factura',
    // Currency code
    currency: 'Código de moneda',
    // Issue date
    issueDate: 'Fecha de emisión',
    // Due date
    dueDate: 'Fecha de vencimiento',
    // Valid until
    validUntil: 'Válido hasta',
    // Tax rate (%)
    taxRate: 'Tipo de IVA (%)',
    // Discount (%)
    discount: 'Descuento (%)',
    // Bill to (client details)
    billTo: 'Facturar a (datos del cliente)',
    // Notes and payment details
    notes: 'Notas y datos de pago',
    // Item {n}
    item: 'Concepto {n}',
    // description {n}
    description: 'descripción {n}',
    // quantity {n}
    quantity: 'cantidad {n}',
    // price {n}
    price: 'precio {n}',
    // Remove item {n}
    remove: 'Quitar el concepto {n}',
    // Add invoice item
    add: 'Añadir un concepto a la factura',
  },
  pdf: {
    // Invoice
    invoice: 'Factura',
    // Quote
    quote: 'Presupuesto',
    // No.
    number: 'N.º',
    // Issue date
    issueDate: 'Fecha de emisión',
    // Due date
    dueDate: 'Vencimiento',
    // Valid until
    validUntil: 'Válido hasta',
    // Bill to
    billTo: 'Facturar a',
    // Description
    description: 'Descripción',
    // Qty
    quantity: 'Cant.',
    // Unit price
    unitPrice: 'Precio unitario',
    // Amount
    amount: 'Importe',
    // Subtotal
    subtotal: 'Subtotal',
    // Discount ({rate}%)
    discount: 'Descuento ({rate} %)',
    // Tax ({rate}%)
    tax: 'IVA ({rate} %)',
    // Total
    total: 'Total',
    // Total due
    totalDue: 'Total a pagar',
    // Notes
    notes: 'Notas',
    // Accepted by (name and signature)
    acceptance: 'Aceptado por (nombre y firma)',
    // Date
    date: 'Fecha',
    // Page {n} of {count}
    vat: 'IVA',
    shipping: 'Envío',
    taxId: 'NIF / ID fiscal',
    payment: 'Datos de pago',
    page: 'Página {n} de {count}',
  },
  steps: {
    // Creating your PDF…
    creating: 'Creando su PDF…',
  },
};

export default create;
