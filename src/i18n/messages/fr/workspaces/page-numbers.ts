import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/page-numbers.ts). Missing or '' keys fall back to English. */
const pageNumbers: DeepPartial<WorkspaceMessages['page-numbers']> = {
  empty: {
    // Choose a PDF
    choose: 'Choisir un PDF',
  },
  modes: {
    // Page Numbers
    pageNumbers: 'Numéros de page',
    // Header & Footer
    headerFooter: 'En-tête et pied de page',
  },
  placement: {
    // Placement
    title: 'Emplacement',
    // Position
    label: 'Position',
    // Top left
    topLeft: 'En haut à gauche',
    // Top centre
    topCenter: 'En haut au centre',
    // Top right
    topRight: 'En haut à droite',
    // Bottom left
    bottomLeft: 'En bas à gauche',
    // Bottom centre
    bottomCenter: 'En bas au centre',
    // Bottom right
    bottomRight: 'En bas à droite',
    // T left
    shortTopLeft: 'H. gauche',
    // T centre
    shortTopCenter: 'H. centre',
    // T right
    shortTopRight: 'H. droite',
    // B left
    shortBottomLeft: 'B. gauche',
    // B centre
    shortBottomCenter: 'B. centre',
    // B right
    shortBottomRight: 'B. droite',
  },
  numbering: {
    // Numbering
    title: 'Numérotation',
    // Numbering pattern
    label: 'Format de numérotation',
    // Pattern
    pattern: 'Format',
    // Page {n} of {total}
    patternPageOfTotal: 'Page {n} sur {total}',
    // {n} / {total}
    patternSlash: '{n} / {total}',
    // — {n} —
    patternDashes: '— {n} —',
    // Page {n}
    patternPage: 'Page {n}',
    // {n}
    patternPlain: '{n}',
    // Custom pattern
    custom: 'Format personnalisé',
    // Tokens: {n}, {total}, {date}
    customHint: 'Variables : {n}, {total}, {date}',
    // Start counter at
    startAt: 'Commencer le compteur à',
    // Start on page
    startOnPage: 'Commencer à la page',
    // Pages 1–{first} are left without numbers.
    leftBlank: 'Les pages 1 à {first} restent sans numéro.',
  },
  typography: {
    // Typography
    title: 'Typographie',
    // Font size
    fontSize: 'Taille de police',
    // Margin
    margin: 'Marge',
    // Colour
    color: 'Couleur',
    // Graphite
    graphite: 'Graphite',
    // Black
    black: 'Noir',
    // Indigo
    indigo: 'Indigo',
    // Grey
    grey: 'Gris',
  },
  headerText: {
    // Header text
    title: 'Texte d’en-tête',
    // Top left
    topLeft: 'En haut à gauche',
    // Top right
    topRight: 'En haut à droite',
    // e.g. Q4 Financial Report
    topLeftPlaceholder: 'ex. : Rapport financier T4',
    // e.g. Confidential — {date}
    topRightPlaceholder: 'ex. : Confidentiel — {date}',
    // Also supports {n}, {total} and {date}.
    topRightHint: 'Accepte aussi {n}, {total} et {date}.',
  },
  export: {
    // Export
    title: 'Export',
    // Numbers are added as real text on top of your pages. The original content is not changed.
    note: 'Les numéros sont ajoutés sous forme de vrai texte par-dessus vos pages. Le contenu d’origine n’est pas modifié.',
    // Add Page Numbers & Download
    run: 'Ajouter les numéros de page et télécharger',
    // Apply Header & Footer & Download
    runHeaderFooter: 'Appliquer l’en-tête et le pied de page et télécharger',
  },
  steps: {
    // The numbering pattern must include {n}.
    needsToken: 'Le format de numérotation doit contenir {n}.',
    // Reading file…
    reading: 'Lecture du fichier…',
    // Adding page numbers…
    numbering: 'Ajout des numéros de page…',
    // Exporting PDF: {done} / {total} pages
    exporting: 'Export du PDF : {done} / {total} pages',
  },
  headerFooter: {
    // Layout preset
    preset: 'Modèle de mise en page',
    // Custom layout
    presetCustom: 'Mise en page personnalisée',
    // Simple Page Number
    presetSimple: 'Numéro de page simple',
    // Corporate
    presetCorporate: 'Entreprise',
    // Confidential
    presetConfidential: 'Confidentiel',
    // Report
    presetReport: 'Rapport',
    // Signed Document
    presetSigned: 'Document signé',
    // CONFIDENTIAL
    confidentialText: 'CONFIDENTIEL',
    // Header
    header: 'En-tête',
    // Footer
    footer: 'Pied de page',
    // Left
    left: 'Gauche',
    // Center
    center: 'Centre',
    // Right
    right: 'Droite',
    // Zone content
    content: 'Contenu de la zone',
    // Empty
    contentEmpty: 'Vide',
    // Text
    contentText: 'Texte',
    // Page Number
    contentPage: 'Numéro de page',
    // Total Pages
    contentTotal: 'Nombre de pages',
    // Date
    contentDate: 'Date',
    // Time
    contentTime: 'Heure',
    // Filename
    contentFilename: 'Nom du fichier',
    // Document title
    contentTitle: 'Titre du document',
    // Image
    contentImage: 'Image',
    // Logo
    contentLogo: 'Logo',
    // Signature
    contentSignature: 'Signature',
    // Zone text
    text: 'Texte de la zone',
    // Tokens: {n}, {total}, {date}, {filename}, {title}
    textHint: 'Variables : {n}, {total}, {date}, {filename}, {title}',
    // Document title
    title: 'Titre du document',
    // Upload image
    upload: 'Importer une image',
    // Header/footer image
    uploadLabel: 'Image d’en-tête ou de pied de page',
    // This image could not be read. Try a PNG or JPEG.
    imageError: 'Impossible de lire cette image. Essayez un PNG ou un JPEG.',
    // Choose / Create Signature
    signature: 'Choisir / créer une signature',
    // Choose an image or signature to include this zone in the output.
    imageHint: 'Choisissez une image ou une signature pour inclure cette zone dans le résultat.',
    // Image width (pt)
    imageWidth: 'Largeur de l’image (pt)',
    // Image width
    imageWidthLabel: 'Largeur de l’image',
    // Font size
    fontSize: 'Taille de police',
    // Zone font size
    fontSizeLabel: 'Taille de police de la zone',
    // Bold
    bold: 'Gras',
    // Italic
    italic: 'Italique',
    // Color
    color: 'Couleur',
    // Zone color
    colorLabel: 'Couleur de la zone',
    // Upload the matching font style; synthetic styles are not exported.
    syntheticStyle:
      'Importez le style de police correspondant ; les styles synthétiques ne sont pas exportés.',
    // Alignment
    alignment: 'Alignement',
    // Zone alignment
    alignmentLabel: 'Alignement de la zone',
    // left
    alignLeft: 'gauche',
    // center
    alignCenter: 'centre',
    // right
    alignRight: 'droite',
    // Opacity
    opacity: 'Opacité',
    // Zone opacity
    opacityLabel: 'Opacité de la zone',
    // Margin (pt)
    margin: 'Marge (pt)',
    // Zone margin
    marginLabel: 'Marge de la zone',
    // Page range
    range: 'Plage de pages',
    // Header/footer page range
    rangeLabel: 'Plage de pages de l’en-tête et du pied de page',
    // All pages, or 1-3, 5
    rangePlaceholder: 'Toutes les pages, ou 1-3, 5',
    // Odd/even pages
    parityLabel: 'Pages paires/impaires',
    // All pages
    parityAll: 'Toutes les pages',
    // Odd pages
    parityOdd: 'Pages impaires',
    // Even pages
    parityEven: 'Pages paires',
    // Divider lines
    divider: 'Lignes de séparation',
    // Different first page
    differentFirst: 'Première page différente',
    // Edit first-page zones
    editFirst: 'Modifier les zones de la première page',
  },
};

export default pageNumbers;
