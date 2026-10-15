import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "ai" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/ai.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'ask-pdf': {
    // Ask PDF
    name: 'PDF befragen',
    // Chat with your PDF and get answers with page citations.
    summary: 'Chatten Sie mit Ihrem PDF und erhalten Sie Antworten mit Seitenangaben.',
    // Start Chat
    cta: 'Chat starten',
    seo: {
      // Ask PDF — Chat with Your PDF Using AI
      title: 'PDF befragen – per KI mit Ihrem PDF chatten',
      // Ask questions about any PDF and get clear answers with page citations. Find clauses, figures and definitions in long documents in seconds.
      description:
        'Stellen Sie Fragen zu einem PDF und erhalten Sie Antworten mit Seitenangaben. Finden Sie Klauseln, Zahlen und Definitionen in langen Dokumenten in Sekunden.',
      // Chat with Your PDF
      h1: 'Mit Ihrem PDF chatten',
      // Ask a question in plain language — “What is the notice period?” or “Summarise section 4” — and get an answer grounded in your document, with links to the exact pages it came from.
      intro:
        'Stellen Sie eine Frage in einfachen Worten – „Wie lang ist die Kündigungsfrist?“ oder „Fassen Sie Abschnitt 4 zusammen“ – und erhalten Sie eine Antwort, die auf Ihrem Dokument beruht, mit Verweisen auf die genauen Seiten, aus denen sie stammt.',
    },
    howTo: [
      // Open a PDF.
      'Öffnen Sie ein PDF.',
      // Type a question about the document.
      'Geben Sie eine Frage zum Dokument ein.',
      // Read the answer and click a citation to jump to the source page.
      'Lesen Sie die Antwort und klicken Sie auf eine Quellenangabe, um zur Quellseite zu springen.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Antworten mit Seitenangaben',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Über die Seitenverweise öffnen Sie die zitierte Quelle und prüfen die Antwort anhand Ihres Dokuments. KI kann Fehler machen, prüfen Sie wichtige Angaben daher nach.',
      },
      {
        // Your document stays yours
        title: 'Ihr Dokument bleibt Ihres',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Der Text wird in Ihrem Browser extrahiert und über PDF NOVA an Anthropic gesendet, um Ihre Anfrage zu beantworten. Das ursprüngliche PDF wird nicht an den KI-Dienst hochgeladen.',
      },
      {
        // Faster than scrolling
        title: 'Schneller als Scrollen',
        // Locate definitions, obligations, figures and dates across hundreds of pages without reading every one.
        body: 'Finden Sie Definitionen, Pflichten, Zahlen und Daten über Hunderte von Seiten, ohne jede einzelne zu lesen.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Was geschieht mit meinem Dokument?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Der Text Ihres PDFs, sein Dateiname und Ihre Fragen werden über PDF NOVA an Anthropic gesendet, um eine Antwort zu erzeugen. PDF NOVA speichert diese Inhalte weder in einer Datenbank noch in Anwendungsprotokollen. Der Anbieter verarbeitet übermittelte Daten gemäß seinen eigenen Bedingungen zu Aufbewahrung und Datennutzung.',
      },
      {
        // Can the AI make mistakes?
        q: 'Kann die KI Fehler machen?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Ja. KI-Ausgaben können unvollständig oder falsch sein – deshalb enthalten Antworten Seitenangaben. Prüfen Sie wichtige Fakten stets anhand der zitierten Seiten.',
      },
      {
        // Does it work with scanned PDFs?
        q: 'Funktioniert das auch mit gescannten PDFs?',
        // The AI reads the text layer of the PDF. For scans, run OCR PDF first so the text is available.
        a: 'Die KI liest die Textebene des PDFs. Führen Sie bei Scans zuerst „OCR PDF“ aus, damit der Text verfügbar ist.',
      },
    ],
  },
  'ask-multiple-pdfs': {
    // Ask Across PDFs
    name: 'Mehrere PDFs befragen',
    // Ask one question across several PDFs at once.
    summary: 'Eine Frage auf einmal an mehrere PDFs stellen.',
    // Start Chat
    cta: 'Chat starten',
    seo: {
      // Chat with Multiple PDFs — Cross-Document AI
      title: 'Mit mehreren PDFs chatten – KI über Dokumente hinweg',
      // Ask questions across several PDFs at once. Compare contracts, papers or reports and get answers that cite the document and page for every claim.
      description:
        'Stellen Sie Fragen an mehrere PDFs gleichzeitig. Vergleichen Sie Verträge, Fachartikel oder Berichte – jede Antwort nennt Dokument und Seite als Quelle.',
      // Ask Questions Across Multiple PDFs
      h1: 'Fragen an mehrere PDFs stellen',
      // Load a set of contracts, research papers or reports and ask one question across all of them. Answers name the document and page behind every statement.
      intro:
        'Laden Sie eine Reihe von Verträgen, Forschungsarbeiten oder Berichten und stellen Sie eine Frage an alle zugleich. Die Antworten nennen für jede Aussage das Dokument und die Seite dahinter.',
    },
    howTo: [
      // Add several PDFs.
      'Fügen Sie mehrere PDFs hinzu.',
      // Ask a question that spans the documents.
      'Stellen Sie eine Frage, die mehrere Dokumente umfasst.',
      // Follow the citations to each source.
      'Folgen Sie den Quellenangaben zu jeder Quelle.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Antworten mit Seitenangaben',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Über die Seitenverweise öffnen Sie die zitierte Quelle und prüfen die Antwort anhand Ihres Dokuments. KI kann Fehler machen, prüfen Sie wichtige Angaben daher nach.',
      },
      {
        // Your document stays yours
        title: 'Ihr Dokument bleibt Ihres',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Der Text wird in Ihrem Browser extrahiert und über PDF NOVA an Anthropic gesendet, um Ihre Anfrage zu beantworten. Das ursprüngliche PDF wird nicht an den KI-Dienst hochgeladen.',
      },
      {
        // Compare at a glance
        title: 'Vergleich auf einen Blick',
        // Ask how terms, results or figures differ between documents and get a side-by-side answer.
        body: 'Fragen Sie, wie sich Bedingungen, Ergebnisse oder Zahlen zwischen Dokumenten unterscheiden, und erhalten Sie eine Antwort im direkten Vergleich.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Was geschieht mit meinem Dokument?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Der Text Ihres PDFs, sein Dateiname und Ihre Fragen werden über PDF NOVA an Anthropic gesendet, um eine Antwort zu erzeugen. PDF NOVA speichert diese Inhalte weder in einer Datenbank noch in Anwendungsprotokollen. Der Anbieter verarbeitet übermittelte Daten gemäß seinen eigenen Bedingungen zu Aufbewahrung und Datennutzung.',
      },
      {
        // Can the AI make mistakes?
        q: 'Kann die KI Fehler machen?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Ja. KI-Ausgaben können unvollständig oder falsch sein – deshalb enthalten Antworten Seitenangaben. Prüfen Sie wichtige Fakten stets anhand der zitierten Seiten.',
      },
    ],
  },
  'summarize-pdf': {
    // Summarize PDF
    name: 'PDF zusammenfassen',
    // Get an overview, key points, decisions and figures with page references.
    summary: 'Eine Übersicht, Kernpunkte, Entscheidungen und Zahlen mit Seitenverweisen erhalten.',
    // Summarize File
    cta: 'Datei zusammenfassen',
    seo: {
      // Summarize PDF with AI — Overview & Key Points
      title: 'PDF per KI zusammenfassen – Überblick & Kernpunkte',
      // Generate a PDF overview with key points, decisions and figures. Follow AI page references to verify the summary against your document.
      description:
        'Erstellen Sie eine PDF-Übersicht mit Kernpunkten, Entscheidungen und Zahlen. Prüfen Sie die Zusammenfassung anhand der KI-Seitenverweise gegen Ihr Dokument.',
      // Summarize a PDF with AI
      h1: 'Ein PDF per KI zusammenfassen',
      // Get an overview of a report, paper or contract followed by key points, decisions and figures. Use the page references to check the generated summary against the source.
      intro:
        'Erhalten Sie einen Überblick über einen Bericht, eine Arbeit oder einen Vertrag, gefolgt von Kernpunkten, Entscheidungen und Zahlen. Mit den Seitenverweisen prüfen Sie die erzeugte Zusammenfassung anhand der Quelle.',
    },
    howTo: [
      // Open a PDF with selectable text, or run OCR first.
      'Öffnen Sie ein PDF mit markierbarem Text oder führen Sie zuerst OCR aus.',
      // Select Summarize.
      'Wählen Sie „Zusammenfassen“.',
      // Review the page references, then copy or download the summary as Markdown.
      'Prüfen Sie die Seitenverweise und kopieren Sie die Zusammenfassung anschließend oder laden Sie sie als Markdown herunter.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Antworten mit Seitenangaben',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Über die Seitenverweise öffnen Sie die zitierte Quelle und prüfen die Antwort anhand Ihres Dokuments. KI kann Fehler machen, prüfen Sie wichtige Angaben daher nach.',
      },
      {
        // Your document stays yours
        title: 'Ihr Dokument bleibt Ihres',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Der Text wird in Ihrem Browser extrahiert und über PDF NOVA an Anthropic gesendet, um Ihre Anfrage zu beantworten. Das ursprüngliche PDF wird nicht an den KI-Dienst hochgeladen.',
      },
      {
        // Overview and key details
        title: 'Überblick und wichtige Details',
        // The summary starts with a short overview, then lists key points, decisions and figures. Copy the result or download it as Markdown.
        body: 'Die Zusammenfassung beginnt mit einem kurzen Überblick und listet dann Kernpunkte, Entscheidungen und Zahlen auf. Kopieren Sie das Ergebnis oder laden Sie es als Markdown herunter.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Was geschieht mit meinem Dokument?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Der Text Ihres PDFs, sein Dateiname und Ihre Fragen werden über PDF NOVA an Anthropic gesendet, um eine Antwort zu erzeugen. PDF NOVA speichert diese Inhalte weder in einer Datenbank noch in Anwendungsprotokollen. Der Anbieter verarbeitet übermittelte Daten gemäß seinen eigenen Bedingungen zu Aufbewahrung und Datennutzung.',
      },
      {
        // Can the AI make mistakes?
        q: 'Kann die KI Fehler machen?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Ja. KI-Ausgaben können unvollständig oder falsch sein – deshalb enthalten Antworten Seitenangaben. Prüfen Sie wichtige Fakten stets anhand der zitierten Seiten.',
      },
      {
        // How long can the PDF be?
        q: 'Wie lang darf das PDF sein?',
        // Each request accepts up to 1.2 million characters of extracted document text. Longer documents are rejected rather than shortened silently; split them into smaller parts first. Scans need OCR before summarization.
        a: 'Jede Anfrage akzeptiert bis zu 1,2 Millionen Zeichen extrahierten Dokumenttext. Längere Dokumente werden abgelehnt, statt stillschweigend gekürzt zu werden; teilen Sie sie zunächst in kleinere Teile auf. Scans benötigen vor der Zusammenfassung OCR.',
      },
    ],
  },
  'translate-pdf': {
    // Translate PDF
    name: 'PDF übersetzen',
    // Translate PDF text into 45 languages and compare side by side.
    summary: 'PDF-Text in 45 Sprachen übersetzen und nebeneinander vergleichen.',
    // Translate Now
    cta: 'Jetzt übersetzen',
    seo: {
      // Translate PDF — AI Document Translation
      title: 'PDF übersetzen – KI-Dokumentübersetzung',
      // Translate the text of a PDF into 45 languages with AI. Review the original and the translation side by side, page by page, and download it as a Word document or text.
      description:
        'Übersetzen Sie den Text eines PDFs per KI in 45 Sprachen. Vergleichen Sie Original und Übersetzung seitenweise und laden Sie sie als Word oder Text herunter.',
      // Translate a PDF
      h1: 'Ein PDF übersetzen',
      // Translate contracts, manuals and research papers page by page. Headings, paragraphs and lists are kept, and you can read the original and the translation side by side before downloading it as Word or text.
      intro:
        'Übersetzen Sie Verträge, Handbücher und Forschungsarbeiten Seite für Seite. Überschriften, Absätze und Listen bleiben erhalten, und Sie können Original und Übersetzung nebeneinander lesen, bevor Sie sie als Word oder Text herunterladen.',
    },
    howTo: [
      // Open a PDF with selectable text (run OCR PDF first for scans).
      'Öffnen Sie ein PDF mit markierbarem Text (bei Scans zuerst „OCR PDF“ ausführen).',
      // Choose the language to translate into, and which pages.
      'Wählen Sie die Zielsprache und die Seiten, die übersetzt werden sollen.',
      // Review the side-by-side translation and download it as Word or text.
      'Prüfen Sie die Übersetzung im Nebeneinander und laden Sie sie als Word oder Text herunter.',
    ],
    benefits: [
      {
        // Your document stays yours
        title: 'Ihr Dokument bleibt Ihres',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Der Text wird in Ihrem Browser extrahiert und über PDF NOVA an Anthropic gesendet, um Ihre Anfrage zu beantworten. Das ursprüngliche PDF wird nicht an den KI-Dienst hochgeladen.',
      },
      {
        // Side-by-side review
        title: 'Prüfung im Nebeneinander',
        // Each page shows the original and the translation next to each other, so you can check the meaning as you read.
        body: 'Jede Seite zeigt Original und Übersetzung nebeneinander, sodass Sie beim Lesen die Bedeutung prüfen können.',
      },
      {
        // 45 languages
        title: '45 Sprachen',
        // Translate into major world languages, including right-to-left scripts such as Arabic and Hebrew. The source language is detected automatically.
        body: 'Übersetzen Sie in wichtige Weltsprachen, auch in Schriften von rechts nach links wie Arabisch und Hebräisch. Die Ausgangssprache wird automatisch erkannt.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Was geschieht mit meinem Dokument?',
        // The text of your PDF is read in your browser and sent in parts through PDF NOVA to Anthropic to translate it; the file itself and its name are not sent. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Der Text Ihres PDFs wird in Ihrem Browser gelesen und in Teilen über PDF NOVA an Anthropic gesendet, um ihn zu übersetzen; die Datei selbst und ihr Name werden nicht gesendet. PDF NOVA speichert diese Inhalte weder in einer Datenbank noch in Anwendungsprotokollen. Der Anbieter verarbeitet übermittelte Daten gemäß seinen eigenen Bedingungen zu Aufbewahrung und Datennutzung.',
      },
      {
        // Is the page layout kept?
        q: 'Bleibt das Seitenlayout erhalten?',
        // Headings, paragraphs and list items are kept and exported as a Word document or plain text. The original page layout, pictures and tables are not recreated.
        a: 'Überschriften, Absätze und Listenpunkte bleiben erhalten und werden als Word-Dokument oder als reiner Text exportiert. Das ursprüngliche Seitenlayout, Bilder und Tabellen werden nicht nachgebildet.',
      },
      {
        // Is machine translation good enough for legal documents?
        q: 'Ist maschinelle Übersetzung für juristische Dokumente gut genug?',
        // It is useful for understanding content, but important legal or medical documents should be reviewed by a qualified human translator.
        a: 'Sie ist nützlich, um Inhalte zu verstehen, wichtige juristische oder medizinische Dokumente sollten jedoch von einer qualifizierten menschlichen Übersetzerin oder einem qualifizierten Übersetzer geprüft werden.',
      },
    ],
  },
  'pdf-study-guide': {
    // AI Study Guide
    name: 'KI-Lernhilfe',
    // Create key concepts, definitions and review questions from a PDF.
    summary: 'Aus einem PDF Kernbegriffe, Definitionen und Wiederholungsfragen erstellen.',
    // Start Studying
    cta: 'Lernen starten',
    seo: {
      // AI PDF Study Guide — Concepts & Review Questions
      title: 'KI-Lernhilfe für PDFs – Begriffe & Wiederholungsfragen',
      // Create a study guide from PDF lecture notes or papers: key concepts, definitions and five review questions with answers and page references.
      description:
        'Erstellen Sie aus PDF-Vorlesungsnotizen eine Lernhilfe: Kernbegriffe, Definitionen und fünf Wiederholungsfragen mit Antworten und Seitenverweisen.',
      // Create a Study Guide from a PDF
      h1: 'Eine Lernhilfe aus einem PDF erstellen',
      // Open lecture slides, a textbook chapter or a paper to generate key concepts, terms with definitions and five review questions with answers. Check the page references as you study.
      intro:
        'Öffnen Sie Vorlesungsfolien, ein Lehrbuchkapitel oder eine Fachpublikation, um Kernbegriffe, Begriffe mit Definitionen und fünf Wiederholungsfragen mit Antworten zu erzeugen. Prüfen Sie beim Lernen die Seitenverweise.',
    },
    howTo: [
      // Open your study material.
      'Öffnen Sie Ihr Lernmaterial.',
      // Select Create study guide.
      'Wählen Sie „Lernhilfe erstellen“.',
      // Review the guide and page references, then copy it or download it as Markdown.
      'Prüfen Sie die Lernhilfe und die Seitenverweise und kopieren Sie sie anschließend oder laden Sie sie als Markdown herunter.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Antworten mit Seitenangaben',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Über die Seitenverweise öffnen Sie die zitierte Quelle und prüfen die Antwort anhand Ihres Dokuments. KI kann Fehler machen, prüfen Sie wichtige Angaben daher nach.',
      },
      {
        // Your document stays yours
        title: 'Ihr Dokument bleibt Ihres',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Der Text wird in Ihrem Browser extrahiert und über PDF NOVA an Anthropic gesendet, um Ihre Anfrage zu beantworten. Das ursprüngliche PDF wird nicht an den KI-Dienst hochgeladen.',
      },
      {
        // Questions for review
        title: 'Fragen zur Wiederholung',
        // Use the generated questions to review what you have learned, then check the answers and the source document.
        body: 'Nutzen Sie die erzeugten Fragen, um das Gelernte zu wiederholen, und prüfen Sie dann die Antworten und das Quelldokument.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Was geschieht mit meinem Dokument?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Der Text Ihres PDFs, sein Dateiname und Ihre Fragen werden über PDF NOVA an Anthropic gesendet, um eine Antwort zu erzeugen. PDF NOVA speichert diese Inhalte weder in einer Datenbank noch in Anwendungsprotokollen. Der Anbieter verarbeitet übermittelte Daten gemäß seinen eigenen Bedingungen zu Aufbewahrung und Datennutzung.',
      },
      {
        // Can the AI make mistakes?
        q: 'Kann die KI Fehler machen?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Ja. KI-Ausgaben können unvollständig oder falsch sein – deshalb enthalten Antworten Seitenangaben. Prüfen Sie wichtige Fakten stets anhand der zitierten Seiten.',
      },
    ],
  },
  'compare-pdf': {
    // Compare PDF
    name: 'PDFs vergleichen',
    // Highlight the differences between two versions of a PDF.
    summary: 'Unterschiede zwischen zwei Versionen eines PDFs hervorheben.',
    // Compare Files
    cta: 'Dateien vergleichen',
    seo: {
      // Compare PDF Files — Find Differences Online
      title: 'PDF-Dateien vergleichen – Unterschiede online finden',
      // Compare two PDF versions side by side. Additions, deletions and changes are highlighted so you can review contract and document revisions quickly.
      description:
        'Vergleichen Sie zwei PDF-Versionen nebeneinander. Ergänzungen, Löschungen und Änderungen werden hervorgehoben – ideal zur Prüfung von Vertragsüberarbeitungen.',
      // Compare Two PDF Files
      h1: 'Zwei PDF-Dateien vergleichen',
      // Spot what changed between two versions of a contract, policy or report. Text additions and deletions are highlighted side by side, with a list of every change.
      intro:
        'Erkennen Sie, was sich zwischen zwei Versionen eines Vertrags, einer Richtlinie oder eines Berichts geändert hat. Textergänzungen und -löschungen werden nebeneinander hervorgehoben, dazu gibt es eine Liste aller Änderungen.',
    },
    howTo: [
      // Add the original and the revised PDF.
      'Fügen Sie das Original und das überarbeitete PDF hinzu.',
      // Review highlighted differences page by page.
      'Prüfen Sie die hervorgehobenen Unterschiede Seite für Seite.',
      // Export the list of changes.
      'Exportieren Sie die Liste der Änderungen.',
    ],
    benefits: [
      {
        // Every change listed
        title: 'Jede Änderung aufgelistet',
        // A change list lets you step through each insertion and deletion instead of hunting visually.
        body: 'Mit einer Änderungsliste gehen Sie jede Einfügung und Löschung der Reihe nach durch, statt visuell zu suchen.',
      },
      {
        // Side-by-side view
        title: 'Ansicht im Nebeneinander',
        // Read extracted text side by side with additions and deletions highlighted. Images and formatting are not compared.
        body: 'Lesen Sie den extrahierten Text nebeneinander, wobei Ergänzungen und Löschungen hervorgehoben sind. Bilder und Formatierung werden nicht verglichen.',
      },
    ],
    faqs: [
      {
        // Can I compare scanned documents?
        q: 'Kann ich gescannte Dokumente vergleichen?',
        // Text comparison needs a text layer. Run OCR PDF on scanned versions first.
        a: 'Der Textvergleich setzt eine Textebene voraus. Führen Sie bei gescannten Versionen zuerst „OCR PDF“ aus.',
      },
    ],
  },
};

export default tools;
