import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ai.ts). Missing or '' keys fall back to English. */
const ai: DeepPartial<WorkspaceMessages['ai']> = {
  documents: {
    // Document
    titleOne: 'Document',
    // Documents
    titleMany: 'Documents',
    // Choose a PDF
    choose: 'Choisir un PDF',
    // Add another PDF
    addAnother: 'Ajouter un autre PDF',
    // Reading text… {percent}%
    reading: 'Lecture du texte… {percent} %',
    // Could not read this PDF
    failed: 'Impossible de lire ce PDF',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // Remove {name}
    remove: 'Retirer {name}',
    limit: {
      // one: This tool accepts up to {count} PDF.
      one: 'Cet outil accepte {count} PDF au maximum.',
      // other: This tool accepts up to {count} PDFs.
      other: 'Cet outil accepte {count} PDF au maximum.',
    },
    // The text is extracted in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to answer your request.
    privacy:
      'Le texte est extrait dans votre navigateur. Seul ce texte — et non le fichier — est envoyé à notre fournisseur d’IA (Anthropic) pour répondre à votre demande.',
  },
  notices: {
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'Aucun texte n’a été trouvé dans ce PDF. S’il s’agit d’un scan, utilisez d’abord OCR PDF.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    tooLong:
      'Ce document est trop long pour être traité en une seule fois par l’assistant IA. Divisez-le en parties plus petites, puis réessayez.',
  },
  chat: {
    // Ask anything about the document. Answers link to the pages they come from.
    emptyReady:
      'Posez n’importe quelle question sur le document. Les réponses renvoient aux pages dont elles proviennent.',
    // Add a PDF to start.
    emptyWaiting: 'Ajoutez un PDF pour commencer.',
    // Your question
    questionLabel: 'Votre question',
    // Ask a question about the document…
    placeholder: 'Posez une question sur le document…',
    // Ask
    ask: 'Poser la question',
    // Reading the document…
    reading: 'Lecture du document…',
  },
  result: {
    // Writing…
    writing: 'Rédaction…',
    // Get an overview and the key points, each linked to its page.
    summarizeHint: 'Obtenez une vue d’ensemble et les points clés, avec un lien vers la page correspondante.',
    // Get key concepts, definitions and review questions, each linked to its page.
    studyHint:
      'Obtenez les notions clés, les définitions et des questions de révision, avec un lien vers la page correspondante.',
    // Summarize
    summarize: 'Résumer',
    // Create study guide
    studyGuide: 'Créer un guide d’étude',
    // Regenerate
    regenerate: 'Régénérer',
    // Copy
    copy: 'Copier',
    // Copied
    copied: 'Copié',
    // Download .md
    downloadMd: 'Télécharger en .md',
    // summary
    nameSummary: 'resume',
    // study_guide
    nameStudyGuide: 'guide_etude',
    // document
    nameDocument: 'document',
  },
  answer: {
    // The answer was cut short because it reached the length limit.
    truncated: 'La réponse a été coupée car elle a atteint la limite de longueur.',
    // p. {page}
    page: 'p. {page}',
    // pp. {start}–{end}
    pages: 'p. {start}–{end}',
    // {name}, {pages}
    inDocument: '{name}, {pages}',
    // Document
    document: 'Document',
  },
  source: {
    // Source
    title: 'Source',
    // Select a page reference in an answer to see the quoted passage and the page it comes from.
    hint: 'Sélectionnez une référence de page dans une réponse pour voir le passage cité et la page dont il provient.',
    // {name} • {pages}
    inDocument: '{name} • {pages}',
    // Page {page}
    page: 'Page {page}',
    // Pages {start}–{end}
    pages: 'Pages {start}–{end}',
  },
};

export default ai;
