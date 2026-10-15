import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ai.ts). Missing or '' keys fall back to English. */
const ai: DeepPartial<WorkspaceMessages['ai']> = {
  documents: {
    // Document
    titleOne: 'Documento',
    // Documents
    titleMany: 'Documentos',
    // Choose a PDF
    choose: 'Elegir un PDF',
    // Add another PDF
    addAnother: 'Añadir otro PDF',
    // Reading text… {percent}%
    reading: 'Leyendo el texto… {percent}%',
    // Could not read this PDF
    failed: 'No se ha podido leer este PDF',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // Remove {name}
    remove: 'Quitar {name}',
    limit: {
      // one: This tool accepts up to {count} PDF.
      one: 'Esta herramienta admite hasta {count} PDF.',
      // other: This tool accepts up to {count} PDFs.
      other: 'Esta herramienta admite hasta {count} PDF.',
    },
    // The text is extracted in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to answer your request.
    privacy:
      'El texto se extrae en su navegador. Solo ese texto —no el archivo— se envía a nuestro proveedor de IA (Anthropic) para responder a su solicitud.',
  },
  notices: {
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'No se ha encontrado texto en este PDF. Si es un escaneo, ejecute antes OCR de PDF.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    tooLong:
      'Este documento es demasiado largo para que el asistente de IA lo procese de una vez. Divídalo en partes más pequeñas e inténtelo de nuevo.',
  },
  chat: {
    // Ask anything about the document. Answers link to the pages they come from.
    emptyReady:
      'Pregunte lo que quiera sobre el documento. Las respuestas enlazan a las páginas de las que proceden.',
    // Add a PDF to start.
    emptyWaiting: 'Añada un PDF para empezar.',
    // Your question
    questionLabel: 'Su pregunta',
    // Ask a question about the document…
    placeholder: 'Haga una pregunta sobre el documento…',
    // Ask
    ask: 'Preguntar',
    // Reading the document…
    reading: 'Leyendo el documento…',
  },
  result: {
    // Writing…
    writing: 'Escribiendo…',
    // Get an overview and the key points, each linked to its page.
    summarizeHint: 'Obtenga una visión general y los puntos clave, cada uno enlazado con su página.',
    // Get key concepts, definitions and review questions, each linked to its page.
    studyHint:
      'Obtenga conceptos clave, definiciones y preguntas de repaso, cada uno enlazado con su página.',
    // Summarize
    summarize: 'Resumir',
    // Create study guide
    studyGuide: 'Crear guía de estudio',
    // Regenerate
    regenerate: 'Volver a generar',
    // Copy
    copy: 'Copiar',
    // Copied
    copied: 'Copiado',
    // Download .md
    downloadMd: 'Descargar .md',
    // summary
    nameSummary: 'resumen',
    // study_guide
    nameStudyGuide: 'guia_de_estudio',
    // document
    nameDocument: 'documento',
  },
  answer: {
    // The answer was cut short because it reached the length limit.
    truncated: 'La respuesta se ha cortado porque ha alcanzado el límite de longitud.',
    // p. {page}
    page: 'p. {page}',
    // pp. {start}–{end}
    pages: 'pp. {start}–{end}',
    // {name}, {pages}
    inDocument: '{name}, {pages}',
    // Document
    document: 'Documento',
  },
  source: {
    // Source
    title: 'Fuente',
    // Select a page reference in an answer to see the quoted passage and the page it comes from.
    hint: 'Seleccione una referencia de página en una respuesta para ver el pasaje citado y la página de la que procede.',
    // {name} • {pages}
    inDocument: '{name} • {pages}',
    // Page {page}
    page: 'Página {page}',
    // Pages {start}–{end}
    pages: 'Páginas {start}–{end}',
  },
};

export default ai;
