import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/image-to-pdf.ts). Missing or '' keys fall back to English. */
const imageToPdf: DeepPartial<WorkspaceMessages['image-to-pdf']> = {
  // images
  defaultName: 'bilder',
  pages: {
    // one: {count} page
    one: '{count} Seite',
    // other: {count} pages
    other: '{count} Seiten',
  },
  images: {
    // Images
    title: 'Bilder',
    items: {
      // one: {count} item
      one: '{count} Element',
      // other: {count} items
      other: '{count} Elemente',
    },
    // + Add Images
    add: '+ Bilder hinzufügen',
    // JPG, PNG, WebP, GIF or BMP
    formats: 'JPG, PNG, WebP, GIF oder BMP',
    // Order
    order: 'Reihenfolge',
    // Sort by name
    sortByName: 'Nach Name sortieren',
    // Reverse order
    reverse: 'Reihenfolge umkehren',
    // Remove all images
    removeAll: 'Alle Bilder entfernen',
    // Remove all
    removeAllTitle: 'Alle entfernen',
    // Images, in page order
    listLabel: 'Bilder in Seitenreihenfolge',
    // Page {page} • {size}
    rowMeta: 'Seite {page} • {size}',
    // Total size
    totalSize: 'Gesamtgröße',
    // {size} in this tab
    inThisTab: '{size} in diesem Tab',
  },
  empty: {
    // Choose images
    choose: 'Bilder auswählen',
    // or drop them here — they stay on your device
    hint: 'oder hier ablegen – sie bleiben auf Ihrem Gerät',
  },
  preview: {
    // Page preview
    title: 'Seitenvorschau',
    // Each image becomes one page. Drag images in the list to reorder.
    intro: 'Jedes Bild wird zu einer Seite. Ziehen Sie Bilder in der Liste, um sie neu anzuordnen.',
    // Page {page}: {name}
    alt: 'Seite {page}: {name}',
    // Rotate page {page} clockwise
    rotate: 'Seite {page} im Uhrzeigersinn drehen',
    // Rotate 90°
    rotateTitle: 'Um 90° drehen',
    // Page {page}
    page: 'Seite {page}',
    // {degrees}°
    rotation: '{degrees}°',
  },
  settings: {
    // Page Settings
    title: 'Seiteneinstellungen',
    // Page size
    pageSize: 'Seitenformat',
    // Fit to image size
    fit: 'An Bildgröße anpassen',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'US Letter (8,5 × 11 Zoll)',
    // US Legal (8.5 × 14 in)
    legal: 'US Legal (8,5 × 14 Zoll)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Orientation
    orientation: 'Ausrichtung',
    // Auto
    auto: 'Automatisch',
    // Portrait
    portrait: 'Hochformat',
    // Landscape
    landscape: 'Querformat',
    // Image placement
    placement: 'Bildplatzierung',
    // Fit whole image
    contain: 'Ganzes Bild einpassen',
    // Fill page
    cover: 'Seite füllen',
    // Edges that don’t fit are cropped.
    coverNote: 'Nicht passende Ränder werden abgeschnitten.',
    // Margin
    margin: 'Rand',
    // None
    marginNone: 'Keiner',
    // Small
    marginSmall: 'Klein',
    // Large
    marginLarge: 'Groß',
    // File name
    fileName: 'Dateiname',
    // JPG and PNG images are embedded without recompression. Phone photos are rotated upright automatically.
    note: 'JPG- und PNG-Bilder werden ohne erneute Komprimierung eingebettet. Handyfotos werden automatisch aufgerichtet.',
    // Create PDF ({pages})
    run: 'PDF erstellen ({pages})',
  },
  steps: {
    // Add at least one image.
    noImages: 'Fügen Sie mindestens ein Bild hinzu.',
    // Preparing image {n} of {total}…
    preparing: 'Bild {n} von {total} wird vorbereitet …',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    unreadable: '„{name}“ konnte nicht gelesen werden. Speichern Sie die Datei erneut als JPG oder PNG.',
    // Creating PDF…
    creating: 'PDF wird erstellt …',
  },
};

export default imageToPdf;
