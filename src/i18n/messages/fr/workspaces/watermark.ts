import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/watermark.ts). Missing or '' keys fall back to English. */
const watermark: DeepPartial<WorkspaceMessages['watermark']> = {
  empty: {
    // Choose a PDF
    choose: 'Choisir un PDF',
  },
  mark: {
    // Mark configuration
    title: 'Configuration du filigrane',
    // Watermark type
    type: 'Type de filigrane',
    // Text
    text: 'Texte',
    // Image
    image: 'Image',
  },
  text: {
    // Watermark text
    label: 'Texte du filigrane',
    // Tokens: {n} (page number), {date}
    hint: 'Variables : {n} (numéro de page), {date}',
    // Ink colour
    ink: 'Couleur de l’encre',
    // Indigo
    indigo: 'Indigo',
    // Red
    red: 'Rouge',
    // Graphite
    graphite: 'Graphite',
    // Green
    green: 'Vert',
  },
  presets: {
    // CONFIDENTIAL
    confidential: 'CONFIDENTIEL',
    // DRAFT
    draft: 'BROUILLON',
    // DO NOT COPY
    doNotCopy: 'NE PAS COPIER',
    // APPROVED
    approved: 'APPROUVÉ',
    // SAMPLE
    sample: 'EXEMPLE',
  },
  logo: {
    // Watermark image
    label: 'Image du filigrane',
    // Chosen watermark image
    alt: 'Image de filigrane choisie',
    // Remove watermark image
    remove: 'Retirer l’image du filigrane',
    // Choose another image
    chooseAnother: 'Choisir une autre image',
    // Choose image (PNG or JPG)
    choose: 'Choisir une image (PNG ou JPG)',
    // Watermark image file
    file: 'Fichier image du filigrane',
    // This image could not be read. Use a PNG or JPG file.
    error: 'Impossible de lire cette image. Utilisez un fichier PNG ou JPG.',
    // PNG transparency is kept. The picture is embedded in the PDF; it is not uploaded anywhere.
    note: 'La transparence des PNG est conservée. L’image est intégrée au PDF ; elle n’est envoyée nulle part.',
  },
  settings: {
    // Transparency
    transparency: 'Transparence',
    // Size
    size: 'Taille',
    // {value} pt
    points: '{value} pt',
    // {percent} of page width
    ofPageWidth: '{percent} de la largeur de la page',
    // Image size
    imageSize: 'Taille de l’image',
    // Angle
    angle: 'Angle',
    // {label} ({angle}°)
    anglePreset: '{label} ({angle}°)',
    // Horizontal
    horizontal: 'Horizontal',
    // Diagonal
    diagonal: 'Diagonal',
    // Subtle
    subtle: 'Léger',
  },
  layout: {
    // Layout
    title: 'Disposition',
    // Full repeat
    tile: 'Répétition complète',
    // Center
    center: 'Centré',
    // Footer band
    footer: 'Bandeau de pied',
    // Top left
    topLeft: 'Haut gauche',
    // Top right
    topRight: 'Haut droite',
    // Bottom left
    bottomLeft: 'Bas gauche',
    // Bottom right
    bottomRight: 'Bas droite',
  },
  scope: {
    // Application scope
    title: 'Pages concernées',
    // Pages
    label: 'Pages',
    // All pages
    all: 'Toutes les pages',
    // All pages ({count})
    allWithCount: 'Toutes les pages ({count})',
    // Same watermark on every page
    allBody: 'Même filigrane sur chaque page',
    // First page only
    first: 'Première page uniquement',
    // Cover page
    firstBody: 'Page de couverture',
    // Custom pages
    custom: 'Pages personnalisées',
    // e.g. 2-17
    customBody: 'ex. : 2-17',
    // Pages
    pages: 'Pages',
    // e.g. 1-5, 8
    pagesPlaceholder: 'ex. : 1-5, 8',
  },
  export: {
    // Export
    title: 'Export',
    // The watermark is drawn into each page's content, so it prints and appears in every PDF reader.
    note: 'Le filigrane est dessiné dans le contenu de chaque page : il s’imprime et s’affiche dans tous les lecteurs PDF.',
    // A picture is stored once in the file and reused on every page.
    noteImage: 'Une image est stockée une seule fois dans le fichier et réutilisée sur chaque page.',
    // Add Watermark & Download
    run: 'Ajouter le filigrane et télécharger',
  },
  steps: {
    // Enter the watermark text.
    needsText: 'Saisissez le texte du filigrane.',
    // Choose the watermark image.
    needsImage: 'Choisissez l’image du filigrane.',
    // Reading file…
    reading: 'Lecture du fichier…',
    // Stamping {pages}…
    stamping: 'Application du filigrane sur {pages}…',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
  },
};

export default watermark;
