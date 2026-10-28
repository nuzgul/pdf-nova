import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/crop.ts). Missing or '' keys fall back to English. */
const crop: DeepPartial<WorkspaceMessages['crop']> = {
  margins: {
    // Measurement unit
    title: 'Maßeinheit',
    // Unit
    unitLabel: 'Einheit',
    // mm
    unitMm: 'mm',
    // in
    unitIn: 'in',
    // pt
    unitPt: 'pt',
    // Presets
    presets: 'Voreinstellungen',
    // Auto-detect content
    autoDetect: 'Inhalt automatisch erkennen',
    // Detecting…
    detecting: 'Wird erkannt …',
    // Trim {mm} mm from every edge
    trim: '{mm} mm von jedem Rand abschneiden',
    // No content found on this page to crop around.
    nothingFound: 'Auf dieser Seite wurde kein Inhalt zum Zuschneiden gefunden.',
    // Margins
    heading: 'Ränder',
    // Linked
    linked: 'Verknüpft',
    // Independent
    independent: 'Unabhängig',
    // Top
    top: 'Oben',
    // Bottom
    bottom: 'Unten',
    // Left
    left: 'Links',
    // Right
    right: 'Rechts',
  },
  preview: {
    // Choose a PDF
    choose: 'PDF auswählen',
    // Reset bounds
    reset: 'Grenzen zurücksetzen',
  },
  scope: {
    // Application scope
    title: 'Anwendungsbereich',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // Pages to crop
    label: 'Zuzuschneidende Seiten',
    // Current page only (page {page})
    current: 'Nur aktuelle Seite (Seite {page})',
    // All pages
    all: 'Alle Seiten',
    // All pages ({count})
    allCount: 'Alle Seiten ({count})',
    // Odd pages only
    odd: 'Nur ungerade Seiten',
    // Even pages only
    even: 'Nur gerade Seiten',
    // Custom range
    custom: 'Eigener Bereich',
    // Pages
    pagesField: 'Seiten',
    // e.g. 1-8, 12
    placeholder: 'z. B. 1-8, 12',
    // Sets the PDF crop box — lossless and reversible
    lossless: 'Legt die CropBox des PDFs fest – verlustfrei und umkehrbar',
    // Hidden content is not deleted (use Redact for that)
    hiddenNote: 'Ausgeblendeter Inhalt wird nicht gelöscht (dafür PDF schwärzen verwenden)',
    // Apply Crop & Download
    run: 'Zuschnitt anwenden & herunterladen',
  },
  steps: {
    // Choose at least one page to crop.
    noPages: 'Wählen Sie mindestens eine Seite zum Zuschneiden aus.',
    // Set a crop margin first — drag the edges of the box or enter values.
    noMargin:
      'Legen Sie zuerst einen Zuschneiderand fest – ziehen Sie an den Rahmenkanten oder geben Sie Werte ein.',
    // Reading file…
    reading: 'Datei wird gelesen …',
    cropping: {
      // one: Cropping {count} page…
      one: '{count} Seite wird zugeschnitten …',
      // other: Cropping {count} pages…
      other: '{count} Seiten werden zugeschnitten …',
    },
    // cropped
    suffixCropped: 'zugeschnitten',
  },
};

export default crop;
