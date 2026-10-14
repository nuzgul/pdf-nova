import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "ai" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/ai.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'ask-pdf': {
    // Ask PDF
    name: '',
    // Chat with your PDF and get answers with page citations.
    summary: '',
    // Start Chat
    cta: '',
    seo: {
      // Ask PDF — Chat with Your PDF Using AI
      title: '',
      // Ask questions about any PDF and get clear answers with page citations. Find clauses, figures and definitions in long documents in seconds.
      description: '',
      // Chat with Your PDF
      h1: '',
      // Ask a question in plain language — “What is the notice period?” or “Summarise section 4” — and get an answer grounded in your document, with links to the exact pages it came from.
      intro: '',
    },
    howTo: [
      // Open a PDF.
      '',
      // Type a question about the document.
      '',
      // Read the answer and click a citation to jump to the source page.
      '',
    ],
    benefits: [
      {
        // Answers with page citations
        title: '',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: '',
      },
      {
        // Your document stays yours
        title: '',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: '',
      },
      {
        // Faster than scrolling
        title: '',
        // Locate definitions, obligations, figures and dates across hundreds of pages without reading every one.
        body: '',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: '',
      },
      {
        // Can the AI make mistakes?
        q: '',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: '',
      },
      {
        // Does it work with scanned PDFs?
        q: '',
        // The AI reads the text layer of the PDF. For scans, run OCR PDF first so the text is available.
        a: '',
      },
    ],
  },
  'ask-multiple-pdfs': {
    // Ask Across PDFs
    name: '',
    // Ask one question across several PDFs at once.
    summary: '',
    // Start Chat
    cta: '',
    seo: {
      // Chat with Multiple PDFs — Cross-Document AI
      title: '',
      // Ask questions across several PDFs at once. Compare contracts, papers or reports and get answers that cite the document and page for every claim.
      description: '',
      // Ask Questions Across Multiple PDFs
      h1: '',
      // Load a set of contracts, research papers or reports and ask one question across all of them. Answers name the document and page behind every statement.
      intro: '',
    },
    howTo: [
      // Add several PDFs.
      '',
      // Ask a question that spans the documents.
      '',
      // Follow the citations to each source.
      '',
    ],
    benefits: [
      {
        // Answers with page citations
        title: '',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: '',
      },
      {
        // Your document stays yours
        title: '',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: '',
      },
      {
        // Compare at a glance
        title: '',
        // Ask how terms, results or figures differ between documents and get a side-by-side answer.
        body: '',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: '',
      },
      {
        // Can the AI make mistakes?
        q: '',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: '',
      },
    ],
  },
  'summarize-pdf': {
    // Summarize PDF
    name: '',
    // Get an overview, key points, decisions and figures with page references.
    summary: '',
    // Summarize File
    cta: '',
    seo: {
      // Summarize PDF with AI — Overview & Key Points
      title: '',
      // Generate a PDF overview with key points, decisions and figures. Follow AI page references to verify the summary against your document.
      description: '',
      // Summarize a PDF with AI
      h1: '',
      // Get an overview of a report, paper or contract followed by key points, decisions and figures. Use the page references to check the generated summary against the source.
      intro: '',
    },
    howTo: [
      // Open a PDF with selectable text, or run OCR first.
      '',
      // Select Summarize.
      '',
      // Review the page references, then copy or download the summary as Markdown.
      '',
    ],
    benefits: [
      {
        // Answers with page citations
        title: '',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: '',
      },
      {
        // Your document stays yours
        title: '',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: '',
      },
      {
        // Overview and key details
        title: '',
        // The summary starts with a short overview, then lists key points, decisions and figures. Copy the result or download it as Markdown.
        body: '',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: '',
      },
      {
        // Can the AI make mistakes?
        q: '',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: '',
      },
      {
        // How long can the PDF be?
        q: '',
        // Each request accepts up to 1.2 million characters of extracted document text. Longer documents are rejected rather than shortened silently; split them into smaller parts first. Scans need OCR before summarization.
        a: '',
      },
    ],
  },
  'translate-pdf': {
    // Translate PDF
    name: '',
    // Translate PDF text into 45 languages and compare side by side.
    summary: '',
    // Translate Now
    cta: '',
    seo: {
      // Translate PDF — AI Document Translation
      title: '',
      // Translate the text of a PDF into 45 languages with AI. Review the original and the translation side by side, page by page, and download it as a Word document or text.
      description: '',
      // Translate a PDF
      h1: '',
      // Translate contracts, manuals and research papers page by page. Headings, paragraphs and lists are kept, and you can read the original and the translation side by side before downloading it as Word or text.
      intro: '',
    },
    howTo: [
      // Open a PDF with selectable text (run OCR PDF first for scans).
      '',
      // Choose the language to translate into, and which pages.
      '',
      // Review the side-by-side translation and download it as Word or text.
      '',
    ],
    benefits: [
      {
        // Your document stays yours
        title: '',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: '',
      },
      {
        // Side-by-side review
        title: '',
        // Each page shows the original and the translation next to each other, so you can check the meaning as you read.
        body: '',
      },
      {
        // 45 languages
        title: '',
        // Translate into major world languages, including right-to-left scripts such as Arabic and Hebrew. The source language is detected automatically.
        body: '',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '',
        // The text of your PDF is read in your browser and sent in parts through PDF NOVA to Anthropic to translate it; the file itself and its name are not sent. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: '',
      },
      {
        // Is the page layout kept?
        q: '',
        // Headings, paragraphs and list items are kept and exported as a Word document or plain text. The original page layout, pictures and tables are not recreated.
        a: '',
      },
      {
        // Is machine translation good enough for legal documents?
        q: '',
        // It is useful for understanding content, but important legal or medical documents should be reviewed by a qualified human translator.
        a: '',
      },
    ],
  },
  'pdf-study-guide': {
    // AI Study Guide
    name: '',
    // Create key concepts, definitions and review questions from a PDF.
    summary: '',
    // Start Studying
    cta: '',
    seo: {
      // AI PDF Study Guide — Concepts & Review Questions
      title: '',
      // Create a study guide from PDF lecture notes or papers: key concepts, definitions and five review questions with answers and page references.
      description: '',
      // Create a Study Guide from a PDF
      h1: '',
      // Open lecture slides, a textbook chapter or a paper to generate key concepts, terms with definitions and five review questions with answers. Check the page references as you study.
      intro: '',
    },
    howTo: [
      // Open your study material.
      '',
      // Select Create study guide.
      '',
      // Review the guide and page references, then copy it or download it as Markdown.
      '',
    ],
    benefits: [
      {
        // Answers with page citations
        title: '',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: '',
      },
      {
        // Your document stays yours
        title: '',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: '',
      },
      {
        // Questions for review
        title: '',
        // Use the generated questions to review what you have learned, then check the answers and the source document.
        body: '',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: '',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: '',
      },
      {
        // Can the AI make mistakes?
        q: '',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: '',
      },
    ],
  },
  'compare-pdf': {
    // Compare PDF
    name: '',
    // Highlight the differences between two versions of a PDF.
    summary: '',
    // Compare Files
    cta: '',
    seo: {
      // Compare PDF Files — Find Differences Online
      title: '',
      // Compare two PDF versions side by side. Additions, deletions and changes are highlighted so you can review contract and document revisions quickly.
      description: '',
      // Compare Two PDF Files
      h1: '',
      // Spot what changed between two versions of a contract, policy or report. Text additions and deletions are highlighted side by side, with a list of every change.
      intro: '',
    },
    howTo: [
      // Add the original and the revised PDF.
      '',
      // Review highlighted differences page by page.
      '',
      // Export the list of changes.
      '',
    ],
    benefits: [
      {
        // Every change listed
        title: '',
        // A change list lets you step through each insertion and deletion instead of hunting visually.
        body: '',
      },
      {
        // Side-by-side view
        title: '',
        // Read extracted text side by side with additions and deletions highlighted. Images and formatting are not compared.
        body: '',
      },
    ],
    faqs: [
      {
        // Can I compare scanned documents?
        q: '',
        // Text comparison needs a text layer. Run OCR PDF on scanned versions first.
        a: '',
      },
    ],
  },
};

export default tools;
