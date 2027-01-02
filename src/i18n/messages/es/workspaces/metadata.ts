import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/metadata.ts). Missing or '' keys fall back to English. */
const metadata: DeepPartial<WorkspaceMessages['metadata']> = {
  // Choose a PDF
  choose: 'Elegir un PDF',
  properties: {
    // Hidden document properties
    title: 'Propiedades ocultas del documento',
    // Reading metadata…
    reading: 'Leyendo los metadatos…',
    // Present
    present: 'Presente',
    // Not set
    notSet: 'Sin definir',
    // Page content is not changed. Text inside the pages (such as names in a letter) is not metadata — use Redact PDF for that.
    note: 'El contenido de las páginas no cambia. El texto dentro de las páginas (como los nombres en una carta) no son metadatos: use Censurar PDF para eso.',
  },
  fields: {
    // Title
    title: 'Título',
    // Author
    author: 'Autor',
    // Subject
    subject: 'Asunto',
    // Keywords
    keywords: 'Palabras clave',
    // Creator (app)
    creator: 'Creador (aplicación)',
    // Producer
    producer: 'Productor',
    // Created
    created: 'Creado',
    // Modified
    modified: 'Modificado',
    // XMP metadata packet
    xmp: 'Paquete de metadatos XMP',
  },
  clean: {
    // Clean or edit
    title: 'Limpiar o editar',
    // Remove all metadata
    removeAll: 'Eliminar todos los metadatos',
    // Clears every property above, including the XMP packet.
    removeAllHint: 'Borra todas las propiedades anteriores, incluido el paquete XMP.',
    // Leave empty to remove
    placeholder: 'Déjelo vacío para eliminarlo',
    // Remove Metadata & Download
    removeButton: 'Eliminar metadatos y descargar',
    // Save Properties & Download
    saveButton: 'Guardar propiedades y descargar',
    // Metadata removed
    removedTitle: 'Metadatos eliminados',
    // Properties updated
    updatedTitle: 'Propiedades actualizadas',
  },
  steps: {
    // Reading file…
    reading: 'Leyendo el archivo…',
    // Removing metadata…
    removing: 'Eliminando los metadatos…',
    // Updating properties…
    updating: 'Actualizando las propiedades…',
  },
};

export default metadata;
