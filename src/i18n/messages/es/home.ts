import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const home: DeepPartial<Messages['home']> = {
  meta: {
    // PDF NOVA — Free Online PDF Tools: Edit, Convert, Merge & Sign
    title: 'PDF NOVA: PDF gratis para editar, convertir, unir y firmar',
    // Free online PDF tools to merge, split, compress, convert, edit and sign PDFs. Core tools run in your browser, so your files stay on your device.
    description:
      'Unir, dividir, comprimir, convertir, editar y firmar PDF gratis. Las herramientas principales funcionan en el navegador y los archivos no salen del dispositivo.',
  },
  hero: {
    // All-in-one PDF workspace • Core tools run in your browser
    eyebrow: 'Espacio de trabajo PDF todo en uno • Las herramientas principales se ejecutan en su navegador',
    // Everything you need for PDFs.
    titleLine1: 'Todo lo que necesita para sus PDF.',
    // In one place.
    titleLine2: 'En un solo lugar.',
    // Edit, merge, convert, sign and organize PDFs with free browser tools, including OCR and password protection. Explore the full directory to find the right tool for the job.
    intro:
      'Edite, combine, convierta, firme y organice PDF con herramientas gratuitas del navegador, con OCR y protección con contraseña incluidos. Explore el directorio completo para encontrar la herramienta adecuada para cada tarea.',
    // No upload for local tools
    noUpload: 'Sin subida de archivos en las herramientas locales',
    // No sign-up required
    noSignUp: 'No requiere registro',
    // No watermarks
    noWatermarks: 'Sin marcas de agua',
    // Illustrative studio preview. AI features require a configured provider and are not currently available.
    previewNote:
      'Vista previa ilustrativa del estudio. Las funciones de IA requieren un proveedor configurado y actualmente no están disponibles.',
  },
  // All {count} tools
  marquee: 'Las {count} herramientas',
  preview: {
    // SAVED LOCALLY
    savedLocally: 'GUARDADO LOCALMENTE',
    // Page 1 of 8
    pageOf: 'Página 1 de 8',
    // Export
    export: 'Exportar',
    // Pages (8)
    pages: 'Páginas (8)',
    // Edit mode
    editMode: 'Modo de edición',
    // Text edit
    textEdit: 'Edición de texto',
    // “Section 4.1: The liability limitation clause applies to all parties…”
    quote: '«Sección 4.1: La cláusula de limitación de responsabilidad se aplica a todas las partes…»',
    // Font: Inter Bold (embedded)
    font: 'Fuente: Inter Bold (incrustada)',
    // ✓ Saved
    saved: '✓ Guardado',
    // Signed electronically
    signedElectronically: 'Firmado electrónicamente',
    // AI Copilot
    aiCopilot: 'Copiloto de IA',
    // PLANNED
    planned: 'PREVISTO',
    // Executive Summary
    summaryTitle: 'Resumen ejecutivo',
    // Key risk: Section 4.1 caps indemnity liability at 30 days of fees.
    summaryText:
      'Riesgo clave: la sección 4.1 limita la responsabilidad por indemnización a 30 días de honorarios.',
    // Jump to Page 1, §4.1
    jumpTo: 'Ir a la página 1, §4.1',
    // Language
    language: 'Idioma',
    // English
    languageValue: 'Inglés',
    // Translation is planned and requires a provider.
    translationPlanned: 'La traducción está prevista y requiere un proveedor.',
    // Ask anything about this PDF…
    askPlaceholder: 'Pregunte lo que quiera sobre este PDF…',
  },
  // Document Engine
  brandTagline: 'Motor documental',
  catalog: {
    // Architectural dock // document tools
    eyebrow: 'Muelle arquitectónico // herramientas de documentos',
    // Precision Instruments Catalog
    title: 'Catálogo de instrumentos de precisión',
    // Focused tools for everyday document work. Choose an instrument and get started.
    intro: 'Herramientas concretas para el trabajo diario con documentos. Elija un instrumento y empiece.',
    // Filter tools
    filterLabel: 'Filtrar herramientas',
    // Popular tools
    popular: 'Herramientas populares',
    groups: {
      edit: {
        // Edit & Markup
        label: 'Editar y anotar',
        // Edit & document markup
        title: 'Edición y anotación de documentos',
      },
      convert: {
        // Convert
        label: 'Convertir',
        // Convert, collate & text extraction
        title: 'Conversión, compaginación y extracción de texto',
      },
      organize: {
        // Organize
        label: 'Organizar',
        // Pages & document structure
        title: 'Páginas y estructura del documento',
      },
      security: {
        // Security
        label: 'Seguridad',
        // Security & privacy
        title: 'Seguridad y privacidad',
      },
      sign: {
        // Sign & Forms
        label: 'Firma y formularios',
        // Signatures & interactive forms
        title: 'Firmas y formularios interactivos',
      },
      ai: {
        // Intelligence
        label: 'Inteligencia',
        // Compare & document intelligence
        title: 'Comparación e inteligencia documental',
      },
    },
    // ■ Category {number}: {title}
    groupHeading: '■ Categoría {number}: {title}',
    // {count} instruments // suite {suite}
    groupMeta: '{count} instrumentos // serie {suite}',
    // Flagship instrument
    flagshipEyebrow: 'Instrumento estrella',
    // {tool} & Document Markup
    flagshipTitle: '{tool} y anotación de documentos',
    // Add text, images and annotations. Match detected text styles with visual replacement overlays.
    flagshipBody:
      'Añada texto, imágenes y anotaciones. Iguale los estilos de texto detectados con superposiciones visuales de reemplazo.',
    // Direct object manipulation
    flagshipDetail: 'Manipulación directa de objetos',
    // In your browser
    inBrowser: 'En su navegador',
    // Not available yet
    notAvailable: 'Aún no disponible',
    // Open {tool}
    openTool: 'Abrir {tool}',
    // Launch Editor
    launchEditor: 'Abrir el editor',
    // Explore
    explore: 'Explorar',
    // Explore all {count} tools in the directory
    allTools: 'Explore las {count} herramientas del directorio',
  },
  workflows: {
    // Document workflow suites // 5 starting points
    eyebrow: 'Conjuntos de flujos de trabajo documentales // 5 puntos de partida',
    // Engineered Document Workflows // 5
    titleLine1: 'Flujos de trabajo documentales diseñados // 5',
    // Purposeful Pipelines
    titleLine2: 'Canalizaciones con propósito',
    // A practical route from source file to finished document. Open each stage as needed; compatible tools share your active PDF. These are guided workflows, not automatic batch jobs.
    intro:
      'Un camino práctico del archivo de origen al documento terminado. Abra cada etapa cuando la necesite; las herramientas compatibles comparten su PDF activo. Son flujos de trabajo guiados, no procesos por lotes automáticos.',
    // Start workflow
    start: 'Iniciar flujo de trabajo',
    // Stage {number}
    stage: 'Etapa {number}',
    // Local tool
    localTool: 'Herramienta local',
    // Provider required
    providerRequired: 'Requiere proveedor',
    // Open tool
    openTool: 'Abrir herramienta',
    // View availability
    viewAvailability: 'Ver disponibilidad',
    items: [
      {
        // Legal & Document Sanitization
        name: 'Revisión legal y saneamiento de documentos',
        // Review / Redact / Protect
        tag: 'Revisar / Censurar / Proteger',
        notes: [
          // Review text and mark the areas you want to change.
          'Revise el texto y marque las zonas que desea cambiar.',
          // Permanently remove marked content by rebuilding affected pages.
          'Elimine de forma permanente el contenido marcado reconstruyendo las páginas afectadas.',
          // Remove supported document information and metadata.
          'Elimine la información del documento y los metadatos admitidos.',
          // Save a password-protected copy with AES-256 encryption.
          'Guarde una copia protegida con contraseña y cifrado AES-256.',
        ],
      },
      {
        // Architectural & Blueprint Collation
        name: 'Compaginación arquitectónica y de planos',
        // PDF sheets / Page layout
        tag: 'Hojas PDF / Maquetación de páginas',
        notes: [
          // Combine your existing PDF sheets into one document.
          'Combine sus hojas PDF existentes en un solo documento.',
          // Reorder, rotate and remove pages from your drawing set.
          'Reordene, gire y elimine páginas de su conjunto de planos.',
          // Trim page margins with visual crop controls.
          'Recorte los márgenes de las páginas con controles visuales.',
          // Fit the assembled document to your chosen page size.
          'Ajuste el documento ensamblado al tamaño de página que elija.',
        ],
      },
      {
        // Financial Reports & Text Extraction
        name: 'Informes financieros y extracción de texto',
        // Reports / Scans / Documents
        tag: 'Informes / Escaneos / Documentos',
        notes: [
          // Capture paper statements or import existing photos.
          'Capture extractos en papel o importe fotos existentes.',
          // Recognize printed text in six supported languages.
          'Reconozca texto impreso en seis idiomas admitidos.',
          // Extract selectable text as plain text or Markdown.
          'Extraiga texto seleccionable como texto sin formato o Markdown.',
          // Reconstruct an editable Word document from PDF content.
          'Reconstruya un documento de Word editable a partir del contenido del PDF.',
        ],
      },
      {
        // Forms, Signatures & Secure Sharing
        name: 'Formularios, firmas e intercambio seguro',
        // AcroForms / Simple signatures
        tag: 'AcroForms / Firmas simples',
        notes: [
          // Add text fields, checkboxes, dropdowns and radio groups.
          'Añada campos de texto, casillas de verificación, listas desplegables y grupos de botones de opción.',
          // Complete form fields and keep them editable or flatten them.
          'Complete los campos del formulario y manténgalos editables o aplánelos.',
          // Draw, type or reuse a saved signature image.
          'Dibuje, escriba o reutilice una imagen de firma guardada.',
          // Encrypt the finished PDF before sharing it yourself.
          'Cifre el PDF terminado antes de compartirlo por su cuenta.',
        ],
      },
      {
        // Research & Document Intelligence
        name: 'Investigación e inteligencia documental',
        // Text / Compare / AI options
        tag: 'Texto / Comparar / Opciones de IA',
        notes: [
          // Make scanned pages searchable before reviewing them.
          'Haga que las páginas escaneadas admitan búsquedas antes de revisarlas.',
          // Read and export the document’s existing text layer.
          'Lea y exporte la capa de texto existente del documento.',
          // Compare extracted text between two document versions.
          'Compare el texto extraído de dos versiones de un documento.',
          // AI summaries require a configured provider and visitor access.
          'Los resúmenes con IA requieren un proveedor configurado y acceso para visitantes.',
        ],
      },
    ],
  },
  security: {
    // Document architecture // Privacy & performance
    eyebrow: 'Arquitectura documental // Privacidad y rendimiento',
    // A Lighter Way to Work with PDFs.
    title: 'Una forma más ligera de trabajar con PDF.',
    // Start in your browser. Choose local tools for everyday work, with clear boundaries around server-dependent features.
    intro:
      'Empiece en su navegador. Elija herramientas locales para el trabajo diario, con límites claros en las funciones que dependen del servidor.',
    light: {
      // Know your processing route
      eyebrow: 'Conozca su ruta de procesamiento',
      // Choose the right tool for the job
      title: 'Elija la herramienta adecuada para cada tarea',
      items: [
        {
          // Provider-dependent conversions
          title: 'Conversiones que dependen de un proveedor',
          // Office conversions need an available server engine. Availability is shown before you begin.
          body: 'Las conversiones de Office necesitan un motor de servidor disponible. La disponibilidad se muestra antes de empezar.',
        },
        {
          // AI is an optional service
          title: 'La IA es un servicio opcional',
          // AI tools require a configured provider. Their data handling differs from local PDF processing.
          body: 'Las herramientas de IA requieren un proveedor configurado. Su tratamiento de los datos difiere del procesamiento local de PDF.',
        },
        {
          // Understand editing limits
          title: 'Conozca los límites de la edición',
          // Text replacement uses a visual overlay. Permanent redaction is a separate tool that rebuilds affected pages.
          body: 'El reemplazo de texto usa una superposición visual. La censura permanente es una herramienta aparte que reconstruye las páginas afectadas.',
        },
      ],
      // Check tool availability
      link: 'Consultar la disponibilidad de las herramientas',
    },
    dark: {
      // Browser-based document workspace
      eyebrow: 'Espacio de trabajo documental en el navegador',
      // Local core tools
      tag: 'Herramientas principales locales',
      // PDF NOVA Browser Runtime
      title: 'Entorno de ejecución de PDF NOVA en el navegador',
      items: [
        {
          // No desktop installation
          title: 'Sin instalación de escritorio',
          // Open a tool and work in your browser. PDF engines load when you need them.
          body: 'Abra una herramienta y trabaje en su navegador. Los motores PDF se cargan cuando los necesita.',
        },
        {
          // Your files stay on your device
          title: 'Sus archivos permanecen en su dispositivo',
          // Local tools process documents in browser workers. Files are not uploaded for those operations.
          body: 'Las herramientas locales procesan los documentos en workers del navegador. Los archivos no se suben en esas operaciones.',
        },
        {
          // Continue where you left off
          title: 'Continúe donde lo dejó',
          // The active PDF carries between compatible tools. Local recovery restores the committed file after a refresh.
          body: 'El PDF activo pasa de una herramienta compatible a otra. La recuperación local restaura el archivo confirmado tras recargar la página.',
        },
      ],
      // Read our privacy approach
      link: 'Lea nuestro enfoque de privacidad',
    },
  },
  metrics: {
    // Workspace capabilities
    label: 'Capacidades del espacio de trabajo',
    // 01 // Local tools
    localLabel: '01 // Herramientas locales',
    // Implemented browser tools
    localNote: 'Herramientas de navegador implementadas',
    // 02 // Access
    accessLabel: '02 // Acceso',
    // No sign-up
    accessValue: 'Sin registro',
    // Start with free local tools
    accessNote: 'Empiece con herramientas locales gratuitas',
    // 03 // Documents
    documentsLabel: '03 // Documentos',
    // One session
    documentsValue: 'Una sesión',
    // Reuse your PDF across compatible tools
    documentsNote: 'Reutilice su PDF en las herramientas compatibles',
    // 04 // Privacy
    privacyLabel: '04 // Privacidad',
    // Your device
    privacyValue: 'Su dispositivo',
    // Local processing for core tools
    privacyNote: 'Procesamiento local en las herramientas principales',
  },
  footer: {
    // A focused document workspace. Core PDF tools run locally, with clear availability for provider-dependent features.
    about:
      'Un espacio de trabajo documental centrado en lo esencial. Las herramientas PDF principales se ejecutan en local, con una disponibilidad clara para las funciones que dependen de un proveedor.',
    // Read our privacy policy
    privacyLink: 'Lea nuestra política de privacidad',
    columns: {
      // Editing & composing
      editing: 'Edición y composición',
      // Convert & organize
      convert: 'Convertir y organizar',
      // Sign & protect
      sign: 'Firmar y proteger',
      // Workspace
      workspace: 'Espacio de trabajo',
    },
    links: {
      // Add Header & Footer
      addHeaderFooter: 'Añadir encabezado y pie de página',
      // Form Builder
      formBuilder: 'Creador de formularios',
      // All tools
      allTools: 'Todas las herramientas',
      // Dashboard
      dashboard: 'Panel',
      // Files
      files: 'Archivos',
      // Pricing
      pricing: 'Precios',
    },
    // © {year} {brand}. All rights reserved.
    rights: '© {year} {brand}. Todos los derechos reservados.',
    // Built for focused document work
    tagline: 'Creado para trabajar con documentos sin distracciones',
  },
};

export default home;
