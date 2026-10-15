import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "ai" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/ai.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'ask-pdf': {
    // Ask PDF
    name: 'Preguntar al PDF',
    // Chat with your PDF and get answers with page citations.
    summary: 'Converse con su PDF y obtenga respuestas con citas de página.',
    // Start Chat
    cta: 'Iniciar chat',
    seo: {
      // Ask PDF — Chat with Your PDF Using AI
      title: 'Preguntar al PDF: converse con su PDF usando IA',
      // Ask questions about any PDF and get clear answers with page citations. Find clauses, figures and definitions in long documents in seconds.
      description:
        'Haga preguntas sobre cualquier PDF y obtenga respuestas claras con citas de página. Encuentre cláusulas, cifras y definiciones en documentos largos en segundos.',
      // Chat with Your PDF
      h1: 'Converse con su PDF',
      // Ask a question in plain language — “What is the notice period?” or “Summarise section 4” — and get an answer grounded in your document, with links to the exact pages it came from.
      intro:
        'Haga una pregunta en lenguaje natural («¿Cuál es el plazo de preaviso?» o «Resuma la sección 4») y obtenga una respuesta basada en su documento, con enlaces a las páginas exactas de donde procede.',
    },
    howTo: [
      // Open a PDF.
      'Abra un PDF.',
      // Type a question about the document.
      'Escriba una pregunta sobre el documento.',
      // Read the answer and click a citation to jump to the source page.
      'Lea la respuesta y haga clic en una cita para ir a la página de origen.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Respuestas con citas de página',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Las referencias de página permiten abrir la fuente citada y comprobar la respuesta con su documento. La IA puede cometer errores, así que verifique los detalles importantes.',
      },
      {
        // Your document stays yours
        title: 'Su documento sigue siendo suyo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'El texto se extrae en su navegador y se envía a Anthropic a través de PDF NOVA para responder a su solicitud. El PDF original no se sube al servicio de IA.',
      },
      {
        // Faster than scrolling
        title: 'Más rápido que desplazarse por el documento',
        // Locate definitions, obligations, figures and dates across hundreds of pages without reading every one.
        body: 'Localice definiciones, obligaciones, cifras y fechas en cientos de páginas sin leerlas todas.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '¿Qué ocurre con mi documento?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'El texto de su PDF, su nombre de archivo y sus preguntas se envían a través de PDF NOVA a Anthropic para generar una respuesta. PDF NOVA no guarda este contenido en una base de datos ni en los registros de la aplicación. El proveedor trata los datos enviados conforme a sus propias condiciones de conservación y de uso de datos.',
      },
      {
        // Can the AI make mistakes?
        q: '¿Puede la IA cometer errores?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Sí. El resultado de la IA puede ser incompleto o erróneo, por eso las respuestas incluyen citas de página. Verifique siempre los datos importantes con las páginas citadas.',
      },
      {
        // Does it work with scanned PDFs?
        q: '¿Funciona con PDF escaneados?',
        // The AI reads the text layer of the PDF. For scans, run OCR PDF first so the text is available.
        a: 'La IA lee la capa de texto del PDF. En los documentos escaneados, ejecute primero OCR de PDF para que el texto esté disponible.',
      },
    ],
  },
  'ask-multiple-pdfs': {
    // Ask Across PDFs
    name: 'Preguntar a varios PDF',
    // Ask one question across several PDFs at once.
    summary: 'Haga una pregunta a varios PDF a la vez.',
    // Start Chat
    cta: 'Iniciar chat',
    seo: {
      // Chat with Multiple PDFs — Cross-Document AI
      title: 'Chat con varios PDF: IA entre documentos',
      // Ask questions across several PDFs at once. Compare contracts, papers or reports and get answers that cite the document and page for every claim.
      description:
        'Haga preguntas a varios PDF a la vez. Compare contratos, artículos o informes y obtenga respuestas que citan el documento y la página de cada afirmación.',
      // Ask Questions Across Multiple PDFs
      h1: 'Haga preguntas a varios PDF a la vez',
      // Load a set of contracts, research papers or reports and ask one question across all of them. Answers name the document and page behind every statement.
      intro:
        'Cargue un conjunto de contratos, artículos de investigación o informes y haga una sola pregunta sobre todos ellos. Las respuestas indican el documento y la página en que se basa cada afirmación.',
    },
    howTo: [
      // Add several PDFs.
      'Añada varios PDF.',
      // Ask a question that spans the documents.
      'Haga una pregunta que abarque los documentos.',
      // Follow the citations to each source.
      'Siga las citas hasta cada fuente.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Respuestas con citas de página',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Las referencias de página permiten abrir la fuente citada y comprobar la respuesta con su documento. La IA puede cometer errores, así que verifique los detalles importantes.',
      },
      {
        // Your document stays yours
        title: 'Su documento sigue siendo suyo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'El texto se extrae en su navegador y se envía a Anthropic a través de PDF NOVA para responder a su solicitud. El PDF original no se sube al servicio de IA.',
      },
      {
        // Compare at a glance
        title: 'Compare de un vistazo',
        // Ask how terms, results or figures differ between documents and get a side-by-side answer.
        body: 'Pregunte en qué se diferencian las condiciones, los resultados o las cifras entre documentos y obtenga una respuesta comparativa.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '¿Qué ocurre con mi documento?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'El texto de su PDF, su nombre de archivo y sus preguntas se envían a través de PDF NOVA a Anthropic para generar una respuesta. PDF NOVA no guarda este contenido en una base de datos ni en los registros de la aplicación. El proveedor trata los datos enviados conforme a sus propias condiciones de conservación y de uso de datos.',
      },
      {
        // Can the AI make mistakes?
        q: '¿Puede la IA cometer errores?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Sí. El resultado de la IA puede ser incompleto o erróneo, por eso las respuestas incluyen citas de página. Verifique siempre los datos importantes con las páginas citadas.',
      },
    ],
  },
  'summarize-pdf': {
    // Summarize PDF
    name: 'Resumir PDF',
    // Get an overview, key points, decisions and figures with page references.
    summary:
      'Obtenga una visión general, los puntos clave, las decisiones y las cifras, con referencias de página.',
    // Summarize File
    cta: 'Resumir archivo',
    seo: {
      // Summarize PDF with AI — Overview & Key Points
      title: 'Resumir PDF con IA: visión general y puntos clave',
      // Generate a PDF overview with key points, decisions and figures. Follow AI page references to verify the summary against your document.
      description:
        'Genere una visión general de un PDF con puntos clave, decisiones y cifras. Siga las referencias de página de la IA para verificar el resumen con su documento.',
      // Summarize a PDF with AI
      h1: 'Resumir un PDF con IA',
      // Get an overview of a report, paper or contract followed by key points, decisions and figures. Use the page references to check the generated summary against the source.
      intro:
        'Obtenga una visión general de un informe, artículo o contrato, seguida de puntos clave, decisiones y cifras. Use las referencias de página para comprobar el resumen generado con la fuente.',
    },
    howTo: [
      // Open a PDF with selectable text, or run OCR first.
      'Abra un PDF con texto seleccionable o ejecute primero el OCR.',
      // Select Summarize.
      'Seleccione Resumir.',
      // Review the page references, then copy or download the summary as Markdown.
      'Revise las referencias de página y luego copie o descargue el resumen como Markdown.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Respuestas con citas de página',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Las referencias de página permiten abrir la fuente citada y comprobar la respuesta con su documento. La IA puede cometer errores, así que verifique los detalles importantes.',
      },
      {
        // Your document stays yours
        title: 'Su documento sigue siendo suyo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'El texto se extrae en su navegador y se envía a Anthropic a través de PDF NOVA para responder a su solicitud. El PDF original no se sube al servicio de IA.',
      },
      {
        // Overview and key details
        title: 'Visión general y detalles clave',
        // The summary starts with a short overview, then lists key points, decisions and figures. Copy the result or download it as Markdown.
        body: 'El resumen empieza con una breve visión general y después enumera los puntos clave, las decisiones y las cifras. Copie el resultado o descárguelo como Markdown.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '¿Qué ocurre con mi documento?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'El texto de su PDF, su nombre de archivo y sus preguntas se envían a través de PDF NOVA a Anthropic para generar una respuesta. PDF NOVA no guarda este contenido en una base de datos ni en los registros de la aplicación. El proveedor trata los datos enviados conforme a sus propias condiciones de conservación y de uso de datos.',
      },
      {
        // Can the AI make mistakes?
        q: '¿Puede la IA cometer errores?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Sí. El resultado de la IA puede ser incompleto o erróneo, por eso las respuestas incluyen citas de página. Verifique siempre los datos importantes con las páginas citadas.',
      },
      {
        // How long can the PDF be?
        q: '¿Qué extensión puede tener el PDF?',
        // Each request accepts up to 1.2 million characters of extracted document text. Longer documents are rejected rather than shortened silently; split them into smaller parts first. Scans need OCR before summarization.
        a: 'Cada solicitud admite hasta 1,2 millones de caracteres de texto extraído del documento. Los documentos más largos se rechazan en lugar de acortarse en silencio; divídalos primero en partes más pequeñas. Los documentos escaneados necesitan OCR antes de resumirse.',
      },
    ],
  },
  'translate-pdf': {
    // Translate PDF
    name: 'Traducir PDF',
    // Translate PDF text into 45 languages and compare side by side.
    summary: 'Traduzca el texto del PDF a 45 idiomas y compare ambas versiones en paralelo.',
    // Translate Now
    cta: 'Traducir ahora',
    seo: {
      // Translate PDF — AI Document Translation
      title: 'Traducir PDF: traducción de documentos con IA',
      // Translate the text of a PDF into 45 languages with AI. Review the original and the translation side by side, page by page, and download it as a Word document or text.
      description:
        'Traduzca el texto de un PDF a 45 idiomas con IA. Revise el original y la traducción en paralelo, página a página, y descárguela como documento de Word o texto.',
      // Translate a PDF
      h1: 'Traducir un PDF',
      // Translate contracts, manuals and research papers page by page. Headings, paragraphs and lists are kept, and you can read the original and the translation side by side before downloading it as Word or text.
      intro:
        'Traduzca contratos, manuales y artículos de investigación página a página. Se conservan los títulos, los párrafos y las listas, y puede leer el original y la traducción en paralelo antes de descargarla como Word o texto.',
    },
    howTo: [
      // Open a PDF with selectable text (run OCR PDF first for scans).
      'Abra un PDF con texto seleccionable (ejecute antes OCR de PDF en los documentos escaneados).',
      // Choose the language to translate into, and which pages.
      'Elija el idioma al que traducir y qué páginas.',
      // Review the side-by-side translation and download it as Word or text.
      'Revise la traducción en paralelo y descárguela como Word o texto.',
    ],
    benefits: [
      {
        // Your document stays yours
        title: 'Su documento sigue siendo suyo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'El texto se extrae en su navegador y se envía a Anthropic a través de PDF NOVA para responder a su solicitud. El PDF original no se sube al servicio de IA.',
      },
      {
        // Side-by-side review
        title: 'Revisión en paralelo',
        // Each page shows the original and the translation next to each other, so you can check the meaning as you read.
        body: 'Cada página muestra el original y la traducción una junto a otra, para que pueda comprobar el significado mientras lee.',
      },
      {
        // 45 languages
        title: '45 idiomas',
        // Translate into major world languages, including right-to-left scripts such as Arabic and Hebrew. The source language is detected automatically.
        body: 'Traduzca a los principales idiomas del mundo, incluidas escrituras de derecha a izquierda como el árabe y el hebreo. El idioma de origen se detecta automáticamente.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '¿Qué ocurre con mi documento?',
        // The text of your PDF is read in your browser and sent in parts through PDF NOVA to Anthropic to translate it; the file itself and its name are not sent. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'El texto de su PDF se lee en su navegador y se envía por partes a través de PDF NOVA a Anthropic para traducirlo; el archivo en sí y su nombre no se envían. PDF NOVA no guarda este contenido en una base de datos ni en los registros de la aplicación. El proveedor trata los datos enviados conforme a sus propias condiciones de conservación y de uso de datos.',
      },
      {
        // Is the page layout kept?
        q: '¿Se conserva el diseño de la página?',
        // Headings, paragraphs and list items are kept and exported as a Word document or plain text. The original page layout, pictures and tables are not recreated.
        a: 'Se conservan los títulos, los párrafos y los elementos de lista, y se exportan como documento de Word o texto sin formato. No se recrean el diseño original de la página, las imágenes ni las tablas.',
      },
      {
        // Is machine translation good enough for legal documents?
        q: '¿Es suficiente la traducción automática para documentos legales?',
        // It is useful for understanding content, but important legal or medical documents should be reviewed by a qualified human translator.
        a: 'Es útil para entender el contenido, pero los documentos legales o médicos importantes deben ser revisados por un traductor humano cualificado.',
      },
    ],
  },
  'pdf-study-guide': {
    // AI Study Guide
    name: 'Guía de estudio con IA',
    // Create key concepts, definitions and review questions from a PDF.
    summary: 'Cree conceptos clave, definiciones y preguntas de repaso a partir de un PDF.',
    // Start Studying
    cta: 'Empezar a estudiar',
    seo: {
      // AI PDF Study Guide — Concepts & Review Questions
      title: 'Guía de estudio de PDF con IA: conceptos y preguntas',
      // Create a study guide from PDF lecture notes or papers: key concepts, definitions and five review questions with answers and page references.
      description:
        'Cree una guía de estudio con apuntes o artículos en PDF: conceptos clave, definiciones y cinco preguntas de repaso con respuestas y referencias de página.',
      // Create a Study Guide from a PDF
      h1: 'Cree una guía de estudio a partir de un PDF',
      // Open lecture slides, a textbook chapter or a paper to generate key concepts, terms with definitions and five review questions with answers. Check the page references as you study.
      intro:
        'Abra diapositivas de clase, un capítulo de un libro de texto o un artículo para generar conceptos clave, términos con definiciones y cinco preguntas de repaso con respuestas. Compruebe las referencias de página mientras estudia.',
    },
    howTo: [
      // Open your study material.
      'Abra su material de estudio.',
      // Select Create study guide.
      'Seleccione Crear guía de estudio.',
      // Review the guide and page references, then copy it or download it as Markdown.
      'Revise la guía y las referencias de página, y luego cópiela o descárguela como Markdown.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Respuestas con citas de página',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Las referencias de página permiten abrir la fuente citada y comprobar la respuesta con su documento. La IA puede cometer errores, así que verifique los detalles importantes.',
      },
      {
        // Your document stays yours
        title: 'Su documento sigue siendo suyo',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'El texto se extrae en su navegador y se envía a Anthropic a través de PDF NOVA para responder a su solicitud. El PDF original no se sube al servicio de IA.',
      },
      {
        // Questions for review
        title: 'Preguntas de repaso',
        // Use the generated questions to review what you have learned, then check the answers and the source document.
        body: 'Use las preguntas generadas para repasar lo aprendido y luego compruebe las respuestas y el documento de origen.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '¿Qué ocurre con mi documento?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'El texto de su PDF, su nombre de archivo y sus preguntas se envían a través de PDF NOVA a Anthropic para generar una respuesta. PDF NOVA no guarda este contenido en una base de datos ni en los registros de la aplicación. El proveedor trata los datos enviados conforme a sus propias condiciones de conservación y de uso de datos.',
      },
      {
        // Can the AI make mistakes?
        q: '¿Puede la IA cometer errores?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Sí. El resultado de la IA puede ser incompleto o erróneo, por eso las respuestas incluyen citas de página. Verifique siempre los datos importantes con las páginas citadas.',
      },
    ],
  },
  'compare-pdf': {
    // Compare PDF
    name: 'Comparar PDF',
    // Highlight the differences between two versions of a PDF.
    summary: 'Resalte las diferencias entre dos versiones de un PDF.',
    // Compare Files
    cta: 'Comparar archivos',
    seo: {
      // Compare PDF Files — Find Differences Online
      title: 'Comparar archivos PDF: encuentre diferencias en línea',
      // Compare two PDF versions side by side. Additions, deletions and changes are highlighted so you can review contract and document revisions quickly.
      description:
        'Compare dos versiones de un PDF en paralelo. Se resaltan las adiciones, eliminaciones y cambios para revisar rápido las versiones de contratos y documentos.',
      // Compare Two PDF Files
      h1: 'Comparar dos archivos PDF',
      // Spot what changed between two versions of a contract, policy or report. Text additions and deletions are highlighted side by side, with a list of every change.
      intro:
        'Detecte qué ha cambiado entre dos versiones de un contrato, una política o un informe. Las adiciones y eliminaciones de texto se resaltan en paralelo, con una lista de cada cambio.',
    },
    howTo: [
      // Add the original and the revised PDF.
      'Añada el PDF original y el revisado.',
      // Review highlighted differences page by page.
      'Revise las diferencias resaltadas página a página.',
      // Export the list of changes.
      'Exporte la lista de cambios.',
    ],
    benefits: [
      {
        // Every change listed
        title: 'Cada cambio, en una lista',
        // A change list lets you step through each insertion and deletion instead of hunting visually.
        body: 'Una lista de cambios permite recorrer cada inserción y eliminación en lugar de buscarlas a simple vista.',
      },
      {
        // Side-by-side view
        title: 'Vista en paralelo',
        // Read extracted text side by side with additions and deletions highlighted. Images and formatting are not compared.
        body: 'Lea el texto extraído en paralelo, con las adiciones y eliminaciones resaltadas. No se comparan las imágenes ni el formato.',
      },
    ],
    faqs: [
      {
        // Can I compare scanned documents?
        q: '¿Puedo comparar documentos escaneados?',
        // Text comparison needs a text layer. Run OCR PDF on scanned versions first.
        a: 'La comparación de texto necesita una capa de texto. Ejecute primero OCR de PDF en las versiones escaneadas.',
      },
    ],
  },
};

export default tools;
