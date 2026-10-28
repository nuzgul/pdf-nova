import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ocr.ts). Missing or '' keys fall back to English. */
const ocr: DeepPartial<WorkspaceMessages['ocr']> = {
  empty: {
    // Choose a scanned PDF or images
    choose: 'Choisir un PDF numérisé ou des images',
    // PDF, JPG, PNG or WebP up to {max} MB — recognised on your device
    hint: 'PDF, JPG, PNG ou WebP jusqu’à {max} Mo — reconnaissance sur votre appareil',
  },
  settings: {
    // Recognition engine
    engine: 'Moteur de reconnaissance',
    // Tesseract (LSTM) on this device
    engineValue: 'Tesseract (LSTM) sur cet appareil',
    // Pages are rendered at {dpi} DPI; nothing is uploaded.
    engineHint: 'Les pages sont rendues à {dpi} DPI ; rien n’est envoyé.',
    // Document languages
    languagesLegend: 'Langues du document',
    // Document languages (up to 3)
    languages: 'Langues du document (3 maximum)',
    // Pages to recognise
    pages: 'Pages à reconnaître',
    // Skip pages with text
    skip: 'Ignorer les pages contenant du texte',
    // OCR every page
    all: 'Reconnaître toutes les pages',
  },
  add: {
    // This PDF is password-protected. Unlock it first.
    encrypted: 'Ce PDF est protégé par mot de passe. Déverrouillez-le d’abord.',
    // This file could not be read as a PDF.
    unreadable: 'Ce fichier n’a pas pu être lu comme un PDF.',
    // OCR works on one PDF at a time — using the first one.
    onePdf: 'L’OCR traite un seul PDF à la fois — le premier est utilisé.',
    // Choose a PDF, or JPG/PNG/WebP images of documents.
    nothingUsable: 'Choisissez un PDF, ou des images JPG/PNG/WebP de documents.',
    // Some files were skipped — only PDFs and images are supported.
    someSkipped: 'Certains fichiers ont été ignorés — seuls les PDF et les images sont pris en charge.',
  },
  header: {
    images: {
      // one: {count} image
      one: '{count} image',
      // other: {count} images
      other: '{count} images',
    },
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    words: {
      // one: {count} word
      one: '{count} mot',
      // other: {count} words
      other: '{count} mots',
    },
    // {pages} • {size}
    summary: '{pages} • {size}',
    // {words} • {percent}% average confidence
    stats: '{words} • {percent} % de confiance moyenne',
    // Copy all text
    copyAll: 'Copier tout le texte',
    // Copied
    copied: 'Copié',
    // Run OCR again
    runAgain: 'Relancer l’OCR',
    // Run OCR ({pages})
    run: 'Lancer l’OCR ({pages})',
  },
  steps: {
    // Choose at least one language.
    noLanguage: 'Choisissez au moins une langue.',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: '« {name} » n’a pas pu être lu. Essayez de l’enregistrer à nouveau en JPG ou PNG.',
    // Preparing images…
    preparing: 'Préparation des images…',
    // Loading the OCR engine…
    loadingEngine: 'Chargement du moteur OCR…',
    // Loading the OCR engine… {percent}%
    loadingCore: 'Chargement du moteur OCR… {percent} %',
    // Loading the language model… {percent}%
    loadingLanguage: 'Chargement du modèle de langue… {percent} %',
    // Starting the OCR engine… {percent}%
    startingEngine: 'Démarrage du moteur OCR… {percent} %',
    // Recognizing page {page} of {total}…
    recognizing: 'Reconnaissance de la page {page} sur {total}…',
    // Every page already has text, so there was nothing to recognise. Choose “OCR every page” to redo it.
    allHaveText:
      'Toutes les pages contiennent déjà du texte, il n’y avait donc rien à reconnaître. Choisissez « Reconnaître toutes les pages » pour la refaire.',
    // No text could be recognised. Check the language selection, and that pages are upright and not too blurry.
    noText:
      'Aucun texte n’a pu être reconnu. Vérifiez le choix de la langue, ainsi que le fait que les pages sont droites et pas trop floues.',
    // Adding the searchable text layer…
    addingLayer: 'Ajout de la couche de texte interrogeable…',
    recognisedDetail: {
      // one: {count} page recognised
      one: '{count} page reconnue',
      // other: {count} pages recognised
      other: '{count} pages reconnues',
    },
  },
  pages: {
    // Pages
    title: 'Pages',
    // Page {page}
    page: 'Page {page}',
    // no text
    noText: 'aucun texte',
    // has text
    hasText: 'contient du texte',
    // failed
    failed: 'échec',
  },
  preview: {
    // The preview appears when recognition starts.
    placeholder: 'L’aperçu apparaît au lancement de la reconnaissance.',
    // ≥ 90% confident
    high: '≥ 90 % de confiance',
    // 70–90%
    medium: '70–90 %',
    // < 70% — check
    low: '< 70 % — à vérifier',
    // {text} — {percent}%
    word: '{text} — {percent} %',
  },
  text: {
    // Recognised text
    title: 'Texte reconnu',
    // Text scope
    scope: 'Portée du texte',
    // Page {page}
    thisPage: 'Page {page}',
    // All pages
    allPages: 'Toutes les pages',
    // This page already has text.
    skippedPlaceholder: 'Cette page contient déjà du texte.',
    // Run OCR to see the text here.
    emptyPlaceholder: 'Lancez l’OCR pour afficher le texte ici.',
    // Download text (.txt)
    download: 'Télécharger le texte (.txt)',
    // --- Page {page} ---
    pageMarker: '--- Page {page} ---',
  },
  result: {
    // Searchable PDF
    title: 'PDF interrogeable',
    // Your searchable PDF is ready
    ready: 'Votre PDF interrogeable est prêt',
    // {words} in {seconds} s. Pages look the same; the text can now be searched, selected and copied.
    summary:
      '{words} en {seconds} s. Les pages ont le même aspect ; le texte peut désormais être recherché, sélectionné et copié.',
  },
};

export default ocr;
