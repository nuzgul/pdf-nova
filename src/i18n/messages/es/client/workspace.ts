import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

const workspace: DeepPartial<Messages['client']['workspace']> = {
  skeleton: {
    // Loading tool
    loading: 'Cargando la herramienta',
  },
  maintenance: {
    // Under maintenance — we’ll be back soon with cooler features
    title: 'En mantenimiento: volveremos pronto con funciones aún mejores',
  },

  addFiles: {
    // Choose files
    chooseFiles: 'Elegir archivos',
    // Choose a file
    chooseFile: 'Elegir un archivo',
    // or drop files here — up to {max} MB each
    dropFilesHint: 'o suelte los archivos aquí — hasta {max} MB cada uno',
    // or drop a file here — up to {max} MB each
    dropFileHint: 'o suelte un archivo aquí — hasta {max} MB',
    // + Add Files from Computer
    addFromComputer: '+ Añadir archivos desde el ordenador',
    // or drop files directly here
    dropDirectlyHint: 'o suelte los archivos directamente aquí',
  },
  processing: {
    // On this device
    onDevice: 'En este dispositivo',
    // On our server
    onServer: 'En nuestro servidor',
    // Cancel
    cancel: 'Cancelar',
  },
  error: {
    // Dismiss
    dismiss: 'Cerrar',
    // Get help
    getHelp: 'Obtener ayuda',
  },
  result: {
    // Your file is ready
    title: 'Su archivo está listo',
    // Download
    download: 'Descargar',
    // Download {name}
    downloadFile: 'Descargar {name}',
    // ({percent}% smaller)
    smaller: '({percent}% más pequeño)',
    // Use this file in another tool
    useFileElsewhere: 'Usar este archivo en otra herramienta',
    // Use these files in another tool
    useFilesElsewhere: 'Usar estos archivos en otra herramienta',
    // SHA-256 checksum
    checksumLabel: 'Suma de comprobación SHA-256',
    // Copy full checksum
    copyChecksum: 'Copiar la suma de comprobación completa',
    // Copied
    copied: 'Copiado',
    // Created on this device. Your files were not uploaded.
    checksumNote: 'Creado en este dispositivo. Sus archivos no se han subido.',
    // Start over
    startOver: 'Empezar de nuevo',
  },
  fileRow: {
    // Reading… • {size}
    reading: 'Leyendo… • {size}',
    // Password-protected — unlock it first
    encrypted: 'Protegido con contraseña: desbloquéelo primero',
    // Not a readable PDF
    invalid: 'No es un PDF legible',
    // one: {count} Page | other: {count} Pages
    pages: { one: '{count} página', other: '{count} páginas' },
    // Reorder {name} (position {position}). Use arrow keys to move.
    reorder: 'Reordenar {name} (posición {position}). Use las teclas de flecha para moverlo.',
    // Remove {name}
    removeLabel: 'Quitar {name}',
    // Remove File
    remove: 'Quitar archivo',
  },
  sourceFile: {
    // one: {count} Page | other: {count} Pages
    pages: { one: '{count} página', other: '{count} páginas' },
    // Close Document: {name}
    closeLabel: 'Cerrar documento: {name}',
    // Close Document
    close: 'Cerrar documento',
    // This PDF is password-protected. Unlock it first, then open it here.
    encrypted: 'Este PDF está protegido con contraseña. Desbloquéelo primero y luego ábralo aquí.',
    // This file could not be read as a PDF. It may be damaged.
    invalid: 'No se ha podido leer este archivo como PDF. Puede que esté dañado.',
  },
  pageGrid: {
    // Page {number}
    page: 'Página {number}',
    // p. {number}
    pageShort: 'p. {number}',
    // Excluded
    excluded: 'Excluida',
  },
  pageThumbnail: {
    // Preview unavailable
    previewUnavailable: 'Vista previa no disponible',
  },
  stampPreview: {
    // Preview of page {number}
    previewOf: 'Vista previa de la página {number}',
    // Previous page
    previousPage: 'Página anterior',
    // Next page
    nextPage: 'Página siguiente',
    // Page {page} of {total}
    pageOf: 'Página {page} de {total}',
  },
  task: {
    // Preparing…
    preparing: 'Preparando…',
    // Something went wrong while processing your file. Please try again.
    genericError: 'Algo ha salido mal al procesar su archivo. Inténtelo de nuevo.',
  },
  files: {
    // Only PDF files can be added here.
    onlyPdf: 'Aquí solo se pueden añadir archivos PDF.',
    onlyPdfOrImage: 'Aquí solo se pueden añadir archivos PDF e imágenes (JPG, PNG, WebP).',
    imageUnreadable: 'No se pudo leer esa imagen. Pruebe con un JPG o PNG.',
    // Only JPG, PNG, WebP, GIF and BMP images can be added here.
    onlyImages: 'Aquí solo se pueden añadir imágenes JPG, PNG, WebP, GIF y BMP.',
    // Files over {max} MB can't be processed in the browser.
    tooLarge: 'Los archivos de más de {max} MB no se pueden procesar en el navegador.',
  },
};

export default workspace;
