import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ocr.ts). Missing or '' keys fall back to English. */
const ocr: DeepPartial<WorkspaceMessages['ocr']> = {
  empty: {
    // Choose a scanned PDF or images
    choose: 'Gescanntes PDF oder Bilder auswählen',
    // PDF, JPG, PNG or WebP up to {max} MB — recognised on your device
    hint: 'PDF, JPG, PNG oder WebP bis {max} MB – wird auf Ihrem Gerät erkannt',
  },
  settings: {
    // Recognition engine
    engine: 'Texterkennungs-Engine',
    // Tesseract (LSTM) on this device
    engineValue: 'Tesseract (LSTM) auf diesem Gerät',
    // Pages are rendered at {dpi} DPI; nothing is uploaded.
    engineHint: 'Seiten werden mit {dpi} DPI gerendert; es wird nichts hochgeladen.',
    // Document languages
    languagesLegend: 'Dokumentsprachen',
    // Document languages (up to 3)
    languages: 'Dokumentsprachen (bis zu 3)',
    // Pages to recognise
    pages: 'Zu erkennende Seiten',
    // Skip pages with text
    skip: 'Seiten mit Text überspringen',
    // OCR every page
    all: 'OCR für jede Seite',
  },
  add: {
    // This PDF is password-protected. Unlock it first.
    encrypted: 'Dieses PDF ist passwortgeschützt. Entsperren Sie es zuerst.',
    // This file could not be read as a PDF.
    unreadable: 'Diese Datei konnte nicht als PDF gelesen werden.',
    // OCR works on one PDF at a time — using the first one.
    onePdf: 'OCR arbeitet jeweils mit einem PDF – das erste wird verwendet.',
    // Choose a PDF, or JPG/PNG/WebP images of documents.
    nothingUsable: 'Wählen Sie ein PDF oder JPG-/PNG-/WebP-Bilder von Dokumenten aus.',
    // Some files were skipped — only PDFs and images are supported.
    someSkipped: 'Einige Dateien wurden übersprungen – es werden nur PDFs und Bilder unterstützt.',
  },
  header: {
    images: {
      // one: {count} image
      one: '{count} Bild',
      // other: {count} images
      other: '{count} Bilder',
    },
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    words: {
      // one: {count} word
      one: '{count} Wort',
      // other: {count} words
      other: '{count} Wörter',
    },
    // {pages} • {size}
    summary: '{pages} • {size}',
    // {words} • {percent}% average confidence
    stats: '{words} • {percent} % durchschnittliche Sicherheit',
    // Copy all text
    copyAll: 'Gesamten Text kopieren',
    // Copied
    copied: 'Kopiert',
    // Run OCR again
    runAgain: 'OCR erneut ausführen',
    // Run OCR ({pages})
    run: 'OCR ausführen ({pages})',
  },
  steps: {
    // Choose at least one language.
    noLanguage: 'Wählen Sie mindestens eine Sprache aus.',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: '„{name}“ konnte nicht gelesen werden. Speichern Sie die Datei erneut als JPG oder PNG.',
    // Preparing images…
    preparing: 'Bilder werden vorbereitet …',
    // Loading the OCR engine…
    loadingEngine: 'OCR-Engine wird geladen …',
    // Loading the OCR engine… {percent}%
    loadingCore: 'OCR-Engine wird geladen … {percent} %',
    // Loading the language model… {percent}%
    loadingLanguage: 'Sprachmodell wird geladen … {percent} %',
    // Starting the OCR engine… {percent}%
    startingEngine: 'OCR-Engine wird gestartet … {percent} %',
    // Recognizing page {page} of {total}…
    recognizing: 'Seite {page} von {total} wird erkannt …',
    // Every page already has text, so there was nothing to recognise. Choose “OCR every page” to redo it.
    allHaveText:
      'Jede Seite enthält bereits Text, daher gab es nichts zu erkennen. Wählen Sie „OCR für jede Seite“, um es erneut durchzuführen.',
    // No text could be recognised. Check the language selection, and that pages are upright and not too blurry.
    noText:
      'Es konnte kein Text erkannt werden. Prüfen Sie die Sprachauswahl und ob die Seiten aufrecht und nicht zu unscharf sind.',
    // Adding the searchable text layer…
    addingLayer: 'Durchsuchbare Textebene wird hinzugefügt …',
    recognisedDetail: {
      // one: {count} page recognised
      one: '{count} Seite erkannt',
      // other: {count} pages recognised
      other: '{count} Seiten erkannt',
    },
  },
  pages: {
    // Pages
    title: 'Seiten',
    // Page {page}
    page: 'Seite {page}',
    // no text
    noText: 'kein Text',
    // has text
    hasText: 'enthält Text',
    // failed
    failed: 'fehlgeschlagen',
  },
  preview: {
    // The preview appears when recognition starts.
    placeholder: 'Die Vorschau erscheint, sobald die Erkennung beginnt.',
    // ≥ 90% confident
    high: '≥ 90 % sicher',
    // 70–90%
    medium: '70–90 %',
    // < 70% — check
    low: '< 70 % – prüfen',
    // {text} — {percent}%
    word: '{text} – {percent} %',
  },
  text: {
    // Recognised text
    title: 'Erkannter Text',
    // Text scope
    scope: 'Textumfang',
    // Page {page}
    thisPage: 'Seite {page}',
    // All pages
    allPages: 'Alle Seiten',
    // This page already has text.
    skippedPlaceholder: 'Diese Seite enthält bereits Text.',
    // Run OCR to see the text here.
    emptyPlaceholder: 'Führen Sie OCR aus, um den Text hier zu sehen.',
    // Download text (.txt)
    download: 'Text herunterladen (.txt)',
    // --- Page {page} ---
    pageMarker: '--- Seite {page} ---',
  },
  result: {
    // Searchable PDF
    title: 'Durchsuchbares PDF',
    // Your searchable PDF is ready
    ready: 'Ihr durchsuchbares PDF ist fertig',
    // {words} in {seconds} s. Pages look the same; the text can now be searched, selected and copied.
    summary:
      '{words} in {seconds} s. Die Seiten sehen unverändert aus; der Text lässt sich jetzt durchsuchen, markieren und kopieren.',
  },
};

export default ocr;
