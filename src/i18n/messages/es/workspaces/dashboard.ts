import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/dashboard.ts). Missing or '' keys fall back to English. */
const dashboard: DeepPartial<WorkspaceMessages['dashboard']> = {
  meta: {
    // Dashboard
    title: 'Panel',
    // Your PDF NOVA workspace: recent tools, files open in this tab and quick actions.
    description:
      'Su espacio de trabajo de PDF NOVA: herramientas recientes, archivos abiertos en esta pestaña y acciones rápidas.',
  },
  // Workspace • This device
  eyebrow: 'Espacio de trabajo • Este dispositivo',
  // Your PDF workspace
  heading: 'Su espacio de trabajo de PDF',
  toolsReady: {
    // one: {count} in-browser tool ready • {zero} of your files uploaded by it
    one: '{count} herramienta del navegador lista • {zero} de sus archivos subidos por ella',
    // other: {count} in-browser tools ready • {zero} of your files uploaded by them
    other: '{count} herramientas del navegador listas • {zero} de sus archivos subidos por ellas',
  },
  // 0 bytes
  zeroBytes: '0 bytes',
  // How files are handled
  howFilesAreHandled: 'Cómo se tratan los archivos',
  // Settings
  settings: 'Ajustes',
  // Workspace status
  status: 'Estado del espacio de trabajo',
  // Browser tools
  browserTools: 'Herramientas del navegador',
  // ready
  ready: 'listas',
  // Run on this device
  runOnDevice: 'Se ejecutan en este dispositivo',
  // • no upload
  noUpload: '• sin subidas',
  // Cloud services
  cloudServices: 'Servicios en la nube',
  // of {total} on
  servicesOn: 'de {total} activos',
  // Cloud service status
  serviceStatus: 'Estado de los servicios en la nube',
  capabilities: {
    // Office
    conversion: 'Office',
    // OCR
    ocr: 'OCR',
    // AI
    ai: 'IA',
    // Security
    'pdf-security': 'Seguridad',
    // Repair
    repair: 'Reparación',
    // Signing
    signing: 'Firma',
  },
  // (configured)
  configured: '(configurado)',
  // (not configured)
  notConfigured: '(sin configurar)',
  // Plan
  plan: 'Plan',
  // Free
  free: 'Gratis',
  // No account needed •
  noAccountNeeded: 'No necesita cuenta •',
  // Compare plans
  comparePlans: 'Comparar planes',
  // Quick actions:
  quickActions: 'Acciones rápidas:',
  actions: {
    // Images to PDF
    imagesToPdf: 'Imágenes a PDF',
    // Combine files
    combine: 'Combinar archivos',
    // Shrink a PDF
    shrink: 'Reducir un PDF',
    // Clean metadata
    cleanMetadata: 'Limpiar metadatos',
  },
  // Popular tools
  popularTools: 'Herramientas populares',
  // • All run in your browser
  allInBrowser: '• Todas se ejecutan en su navegador',
  // Explore all {count} tools
  exploreAll: 'Explorar las {count} herramientas',
  // Tool categories
  categoriesLabel: 'Categorías de herramientas',
  categoryTools: {
    // one: {count} tool • {ready} ready
    one: '{ready} de {count} herramienta lista',
    // other: {count} tools • {ready} ready
    other: '{ready} de {count} herramientas listas',
  },
  dropzone: {
    // In-browser engine
    engine: 'Motor en el navegador',
    // PDF, JPG, PNG, WebP up to {max} MB
    accepted: 'PDF, JPG, PNG, WebP de hasta {max} MB',
    // Drop a document to get started
    title: 'Suelte un documento para empezar',
    // Files stay in your browser — choose what to do with them next.
    intro: 'Los archivos permanecen en su navegador: elija después qué hacer con ellos.',
    selected: {
      // one: {count} file selected
      one: '{count} archivo seleccionado',
      // other: {count} files selected
      other: '{count} archivos seleccionados',
    },
    // {size} • What would you like to do?
    whatNext: '{size} • ¿Qué desea hacer?',
    // Mixed PDFs and images can’t go to one tool — pick files of one type.
    mixed:
      'No se pueden enviar PDF e imágenes mezclados a una misma herramienta: elija archivos de un solo tipo.',
    // Choose different files
    chooseOther: 'Elegir otros archivos',
    // Browse files
    browse: 'Examinar archivos',
    // Please choose PDF or image files (JPG, PNG, WebP).
    unsupported: 'Elija archivos PDF o de imagen (JPG, PNG, WebP).',
    // Files larger than {max} MB can’t be processed in the browser.
    tooLarge: 'Los archivos de más de {max} MB no se pueden procesar en el navegador.',
  },
  memory: {
    // Files in this tab
    title: 'Archivos en esta pestaña',
    files: {
      // one: file
      one: 'archivo',
      // other: files
      other: 'archivos',
    },
    // {size} in memory
    inMemory: '{size} en memoria',
    // Not uploaded
    notUploaded: 'Sin subir',
  },
  recent: {
    // Recently used tools
    title: 'Herramientas usadas recientemente',
    // On this device
    onDevice: 'En este dispositivo',
    // No tools used yet
    empty: 'Aún no se ha usado ninguna herramienta',
    // History is turned off
    off: 'El historial está desactivado',
    // Tools you open will appear here. Only the tool name is remembered — never your files.
    emptyHint:
      'Las herramientas que abra aparecerán aquí. Solo se recuerda el nombre de la herramienta, nunca sus archivos.',
    // Turn on “Remember recently used tools” in Settings to see them here.
    offHint: 'Active «Recordar las herramientas usadas recientemente» en Ajustes para verlas aquí.',
    remembered: {
      // one: {count} tool remembered in this browser
      one: '{count} herramienta recordada en este navegador',
      // other: {count} tools remembered in this browser
      other: '{count} herramientas recordadas en este navegador',
    },
    // Manage
    manage: 'Gestionar',
  },
};

export default dashboard;
