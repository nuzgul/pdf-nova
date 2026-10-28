import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'Biblioteca de plantillas',
    // blank
    blank: 'en blanco',
    // letter
    letter: 'carta',
    // resume
    resume: 'currículum',
    // report
    report: 'informe',
    // invoice
    invoice: 'factura',
    // Five local starting layouts. No account or cloud storage required.
    note: 'Cinco diseños iniciales locales. No requiere cuenta ni almacenamiento en la nube.',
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
    // Document title
    documentTitle: 'Título del documento',
    // Subtitle / contact details
    subtitle: 'Subtítulo / datos de contacto',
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
    // Seller, recipient and payment details
    contentInvoice: 'Datos del vendedor, del destinatario y del pago',
    // Start a line with # for a section heading. Long documents paginate automatically.
    contentHint:
      'Empiece una línea con # para crear un encabezado de sección. Los documentos largos se paginan automáticamente.',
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
  steps: {
    // Creating your PDF…
    creating: 'Creando su PDF…',
  },
};

export default create;
