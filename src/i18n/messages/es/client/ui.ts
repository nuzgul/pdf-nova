import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

const ui: DeepPartial<Messages['client']['ui']> = {
  account: {
    // Account menu
    menuLabel: 'Menú de la cuenta',
    // Account menu for {name}
    menuLabelFor: 'Menú de la cuenta de {name}',
    // Account
    menu: 'Cuenta',
    // Account
    dashboard: 'Panel',
    account: 'Cuenta',
    // Billing & subscription
    billing: 'Facturación y suscripción',
    // Sign out
    signOut: 'Cerrar sesión',
    // Accounts are not set up on this site yet. Every free tool works without one.
    notConfigured:
      'Las cuentas aún no están configuradas en este sitio. Todas las herramientas gratuitas funcionan sin una.',
    // Accounts are unavailable right now. The free tools still work.
    unavailable:
      'Las cuentas no están disponibles en este momento. Las herramientas gratuitas siguen funcionando.',
    // Continue as guest
    continueAsGuest: 'Continuar como invitado',
    // Sign in
    signIn: 'Iniciar sesión',
    // Create account
    createAccount: 'Crear cuenta',
    // Free tools work without an account.
    freeWithoutAccount: 'Las herramientas gratuitas funcionan sin cuenta.',
  },
  finder: {
    // Find a tool
    dialogLabel: 'Buscar una herramienta',
    // Search tools
    searchLabel: 'Buscar herramientas',
    // Search tools, e.g. merge, compress, OCR
    searchPlaceholder: 'Buscar herramientas, p. ej. unir, comprimir, OCR',
    // Tools
    resultsLabel: 'Herramientas',
    // Could not load tools. Please try again.
    loadFailed: 'No se han podido cargar las herramientas. Inténtelo de nuevo.',
    // Loading…
    loading: 'Cargando…',
    // No tools match “{query}”.
    noMatch: 'Ninguna herramienta coincide con «{query}».',
    fieldPlaceholder: 'Buscar cualquier herramienta PDF…',
    clear: 'Borrar búsqueda',
    suggested: 'Herramientas populares',
    browseAll: 'Ver las {count} herramientas',
    hintNavigate: 'navegar',
    hintOpen: 'abrir',
    hintClose: 'cerrar',
    hintEscape: 'esc',
    notAvailable: 'Aún no disponible',
  },
  quickOpen: {
    // New / Upload
    newUpload: 'Nuevo / Subir',
    // Open a file
    dialogLabel: 'Abrir un archivo',
    // Close
    close: 'Cerrar',
  },
  sidebar: {
    // Show sidebar
    show: 'Expandir la barra lateral',
    // Hide sidebar
    hide: 'Contraer la barra lateral',
  },
  theme: {
    // Switch light or dark theme
    toggle: 'Cambiar entre el tema claro y el oscuro',
  },
  documentGuard: {
    // Unsaved changes
    title: 'Cambios sin guardar',
    // Close this document and remove its local recovery data? You have changes that have not been saved.
    closeAndRemove:
      '¿Cerrar este documento y eliminar sus datos de recuperación locales? Tiene cambios que aún no se han descargado.',
    // Save your changes before leaving this tool?
    saveBeforeLeaving: '¿Guardar los cambios antes de salir de esta herramienta?',
    // The document could not be saved. Stay here to resolve the error, or discard your changes.
    saveFailed:
      'No se ha podido guardar el documento. Permanezca aquí para resolver el error o descarte los cambios.',
    // Cancel
    cancel: 'Cancelar',
    // Discard Changes
    discard: 'Descartar cambios',
    // Saving…
    saving: 'Guardando…',
    // Browser storage is unavailable or full. This document is available in this tab only; keep a downloaded copy before closing.
    storageFull:
      'El almacenamiento del navegador no está disponible o está lleno. Este documento solo está disponible en esta pestaña; guarde una copia descargada antes de cerrar.',
    // Document recovery is unavailable in this browser. Keep a downloaded copy before closing.
    recoveryUnavailable:
      'La recuperación de documentos no está disponible en este navegador. Guarde una copia descargada antes de cerrar.',
    // Save & Continue
    saveAndContinue: 'Guardar y continuar',
  },
  quickStart: {
    // Please choose a PDF or an image file (JPG, PNG, WebP).
    unsupported: 'Elija un archivo PDF o una imagen (JPG, PNG, WebP).',
    // Files larger than {max} MB are not supported in the browser.
    tooLarge: 'Los archivos de más de {max} MB no se admiten en el navegador.',
    // Choose Local File
    chooseLocalFile: 'Elegir archivo local',
    // Choose a PDF
    choosePdf: 'Elegir un PDF',
    choosePdfOrImage: 'Elegir un PDF o una imagen',
    // Explore all {count} tools
    exploreAll: 'Explorar las {count} herramientas',
    // or drop files here (max {max} MB)
    dropHint: 'o suelte los archivos aquí (máx. {max} MB)',
    // {count} files selected
    filesSelected: '{count} archivos seleccionados',
    // Clear selection
    clearSelection: 'Borrar selección',
    // What would you like to do?
    whatToDo: '¿Qué desea hacer?',
    // Pick a tool from the {directory} to continue.
    pickFromDirectory: 'Elija una herramienta del {directory} para continuar.',
    // tools directory
    toolsDirectory: 'directorio de herramientas',
    // Instant in-browser processing
    instantInBrowser: 'Procesamiento instantáneo en el navegador',
    // Files stay on your device
    staysOnDevice: 'Los archivos permanecen en su dispositivo',
    // Multi-file support
    multiFile: 'Compatible con varios archivos',
  },
  directory: {
    // Search tools
    searchLabel: 'Buscar herramientas',
    // Search {count} tools, e.g. OCR, merge, redact
    searchPlaceholder: 'Buscar entre {count} herramientas, p. ej. OCR, unir, censurar',
    // Filter by plan
    filterLabel: 'Filtrar por plan',
    // All ({count})
    filterAll: 'Todas',
    // Free ({count})
    filterFree: 'Gratis',
    // Pro Features ({count})
    filterPro: 'Funciones Pro',
    // Layout
    layoutLabel: 'Diseño',
    // Grid view
    gridView: 'Vista de cuadrícula',
    // List view
    listView: 'Vista de lista',
  },
  toolList: {
    // Could not load the list view.
    loadFailed: 'No se ha podido cargar la vista de lista.',
    // No tools match your search.
    noMatch: 'Ninguna herramienta coincide con su búsqueda.',
    // Tool & function
    columnTool: 'Herramienta y función',
    // Category
    columnCategory: 'Categoría',
    // Processing
    columnProcessing: 'Procesamiento',
    // Tier
    columnTier: 'Nivel',
    // Action
    columnAction: 'Acción',
    // Runs in your browser
    processingLocal: 'Se ejecuta en su navegador',
    // Browser + secure cloud
    processingHybrid: 'Navegador + nube segura',
    // Secure cloud processing
    processingCloud: 'Procesamiento seguro en la nube',
    // Available now
    available: 'Disponible ahora',
    // Coming soon
    comingSoon: 'Próximamente',
    // Free
    free: 'Gratis',
    // Pro
    pro: 'Pro',
    // Run
    run: 'Ejecutar',
    // Launch
    launch: 'Abrir',
  },
};

export default ui;
