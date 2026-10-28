import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/files.ts). Missing or '' keys fall back to English. */
const files: DeepPartial<WorkspaceMessages['files']> = {
  meta: {
    // Files
    title: 'Archivos',
    // Files opened or created in this browser tab — reuse them in any in-browser PDF NOVA tool.
    description:
      'Archivos abiertos o creados en esta pestaña del navegador: reutilícelos en cualquier herramienta de PDF NOVA del navegador.',
  },
  // Files
  heading: 'Archivos',
  // Local session
  localSession: 'Sesión local',
  // Files you open or create in this tab, ready to use in another tool. They stay in your browser’s memory — nothing is uploaded, and the list clears when you close the tab.
  intro:
    'Los archivos que abre o crea en esta pestaña, listos para usarse en otra herramienta. Permanecen en la memoria de su navegador: no se sube nada y la lista se borra al cerrar la pestaña.',
  // Storage
  storage: 'Almacenamiento',
  device: {
    // Your device
    title: 'Su dispositivo',
    // Downloads folder
    subtitle: 'Carpeta de descargas',
    // Always
    badge: 'Siempre',
    // Results are saved where your browser puts downloads. Keep anything you need before closing the tab.
    body: 'Los resultados se guardan donde su navegador guarda las descargas. Conserve lo que necesite antes de cerrar la pestaña.',
    // SHA-256 checksum shown for each result
    checksum: 'Suma de comprobación SHA-256 mostrada para cada resultado',
  },
  cloud: {
    // Cloud storage
    title: 'Almacenamiento en la nube',
    // Saved files & sync
    subtitle: 'Archivos guardados y sincronización',
    // Not set up
    badge: 'Sin configurar',
    // Saving files to an account needs a storage service, which isn’t enabled in this deployment.
    body: 'Guardar archivos en una cuenta requiere un servicio de almacenamiento, que no está habilitado en esta instalación.',
    // See plans
    plans: 'Ver los planes',
  },
  drives: {
    // Cloud drives
    title: 'Unidades en la nube',
    // Google Drive, Dropbox, OneDrive
    subtitle: 'Google Drive, Dropbox, OneDrive',
    // Connected per tab
    badge: 'Conectado por pestaña',
    // Open files from your drive into this list, or select files below and save them to your drive. Files go straight between this tab and your drive.
    body: 'Abre archivos de tu unidad en esta lista, o selecciona archivos abajo y guárdalos en tu unidad. Los archivos van directamente entre esta pestaña y tu unidad.',
  },
  local: {
    // In-browser processing
    title: 'Procesamiento en el navegador',
    // Local tools only
    subtitle: 'Solo herramientas locales',
    // On-device
    badge: 'En el dispositivo',
    // Tools marked “Runs in your browser” process files with your device’s CPU. Cloud tools say so before they upload anything.
    body: 'Las herramientas marcadas como «Se ejecuta en su navegador» procesan los archivos con la CPU de su dispositivo. Las herramientas en la nube lo indican antes de subir nada.',
    // Privacy details
    privacy: 'Detalles de privacidad',
  },
  // {several} — select them below and choose {openIn}, or start a tool:
  batch: '{several}: selecciónelos abajo y elija {openIn}, o inicie una herramienta:',
  // Work with several files
  batchStrong: 'Trabaje con varios archivos',
  tab: {
    // This tab
    title: 'Esta pestaña',
    // Memory only
    subtitle: 'Solo en memoria',
    // Active
    active: 'Activa',
    // {used} of {total}
    usage: '{used} de {total}',
    // Cleared when the tab closes
    cleared: 'Se borra al cerrar la pestaña',
    // Clear
    clear: 'Borrar',
  },
  add: {
    // Add files
    button: 'Añadir archivos',
    skipped: {
      // one: Skipped {count} file: only PDFs and images up to {max} MB.
      one: 'Se ha omitido {count} archivo: solo se admiten PDF e imágenes de hasta {max} MB.',
      // other: Skipped {count} files: only PDFs and images up to {max} MB.
      other: 'Se han omitido {count} archivos: solo se admiten PDF e imágenes de hasta {max} MB.',
    },
  },
  // Open in…
  openIn: 'Abrir en…',
  // No in-browser tool accepts this selection
  noTarget: 'Ninguna herramienta del navegador admite esta selección',
  table: {
    // Files in this tab
    heading: 'Archivos de esta pestaña',
    // Filter files
    filterLabel: 'Filtrar archivos',
    // All files ({count})
    all: 'Todos los archivos ({count})',
    // Opened ({count})
    opened: 'Abiertos ({count})',
    // Created ({count})
    created: 'Creados ({count})',
    // Filter by name
    nameFilter: 'Filtrar por nombre',
    // Filter by name…
    namePlaceholder: 'Filtrar por nombre…',
    // Oldest
    oldest: 'Más antiguos',
    // Newest
    newest: 'Más recientes',
    selected: {
      // one: {count} file selected
      one: '{count} archivo seleccionado',
      // other: {count} files selected
      other: '{count} archivos seleccionados',
    },
    // Download
    download: 'Descargar',
    // Remove from list
    removeFromList: 'Quitar de la lista',
    // Session file list is turned off
    off: 'La lista de archivos de la sesión está desactivada',
    // No files match this filter
    noMatch: 'Ningún archivo coincide con este filtro',
    // No files in this tab yet
    empty: 'Aún no hay archivos en esta pestaña',
    // Turn it back on in {settings} to reuse files across tools.
    offHint: 'Vuelva a activarla en {settings} para reutilizar archivos entre herramientas.',
    // Settings
    settingsLink: 'Ajustes',
    // Files you open or create with in-browser tools appear here so you can use them in another tool. This recent-files list is kept in tab memory and cleared when you close the tab. Separately, your active PDF is saved locally for refresh recovery; use Close Document to remove it.
    emptyHint:
      'Los archivos que abre o crea con las herramientas del navegador aparecen aquí para que pueda usarlos en otra herramienta. Esta lista de archivos recientes se conserva en la memoria de la pestaña y se borra al cerrarla. Por separado, su PDF activo se guarda localmente para poder recuperarlo al recargar la página; use Cerrar documento para quitarlo.',
    // Select all visible files
    selectAll: 'Seleccionar todos los archivos visibles',
    // Document
    document: 'Documento',
    // Details
    details: 'Detalles',
    // Added
    added: 'Añadido',
    // Source
    source: 'Origen',
    // Stored
    stored: 'Almacenado',
    // Actions
    actions: 'Acciones',
    // Select {name}
    select: 'Seleccionar {name}',
    // Created by {tool}
    createdBy: 'Creado por {tool}',
    // Opened in {tool}
    openedIn: 'Abierto en {tool}',
    places: {
      // Dashboard
      dashboard: 'Panel',
      // Files
      files: 'Archivos',
    },
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // File
    file: 'Archivo',
    // Created
    createdBadge: 'Creado',
    // Opened
    openedBadge: 'Abierto',
    // This tab only
    tabOnly: 'Solo esta pestaña',
    // Download {name}
    downloadFile: 'Descargar {name}',
    // Remove {name} from this list
    removeFile: 'Quitar {name} de esta lista',
    // {list} • {size} in this tab’s memory • nothing uploaded
    footer: '{list} • {size} en la memoria de esta pestaña • no se ha subido nada',
    // Showing {shown} of {total} files
    showing: 'Mostrando {shown} de {total} archivos',
    count: {
      // one: {count} file
      one: '{count} archivo',
      // other: {count} files
      other: '{count} archivos',
    },
    // Manage files
    manage: 'Gestionar archivos',
  },
};

export default files;
