import type { ToolBenefit, ToolDefinition, ToolFaq } from '../types';
import { ACCEPT_PDF } from './shared';

const benefitCitations: ToolBenefit = {
  icon: 'format_quote',
  title: 'Answers with page citations',
  body: 'Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.',
};

const benefitAiPrivacy: ToolBenefit = {
  icon: 'shield_lock',
  title: 'Your document stays yours',
  body: 'Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.',
};

const faqAiData: ToolFaq = {
  q: 'What happens to my document?',
  a: 'The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.',
};

const faqAiAccuracy: ToolFaq = {
  q: 'Can the AI make mistakes?',
  a: 'Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.',
};

export const aiTools: ToolDefinition[] = [
  {
    slug: 'ask-pdf',
    name: 'Ask PDF',
    icon: 'smart_toy',
    category: 'ai',
    feature: 'ai.chat',
    processing: 'cloud',
    backend: 'ai',
    status: 'needs-backend',
    workspace: 'ai',
    summary: 'Chat with your PDF and get answers with page citations.',
    cta: 'Start Chat',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_ai_ask_pdf_workspace',
    featured: 13,
    seo: {
      title: 'Ask PDF — Chat with Your PDF Using AI',
      description:
        'Ask questions about any PDF and get clear answers with page citations. Find clauses, figures and definitions in long documents in seconds.',
      h1: 'Chat with Your PDF',
      intro:
        'Ask a question in plain language — “What is the notice period?” or “Summarise section 4” — and get an answer grounded in your document, with links to the exact pages it came from.',
    },
    howTo: [
      'Open a PDF.',
      'Type a question about the document.',
      'Read the answer and click a citation to jump to the source page.',
    ],
    benefits: [
      benefitCitations,
      benefitAiPrivacy,
      {
        icon: 'bolt',
        title: 'Faster than scrolling',
        body: 'Locate definitions, obligations, figures and dates across hundreds of pages without reading every one.',
      },
    ],
    faqs: [
      faqAiData,
      faqAiAccuracy,
      {
        q: 'Does it work with scanned PDFs?',
        a: 'The AI reads the text layer of the PDF. For scans, run OCR PDF first so the text is available.',
      },
    ],
    related: ['summarize-pdf', 'ask-multiple-pdfs', 'translate-pdf', 'pdf-to-text'],
  },
  {
    slug: 'ask-multiple-pdfs',
    name: 'Ask Across PDFs',
    icon: 'forum',
    category: 'ai',
    feature: 'ai.multi-document',
    processing: 'cloud',
    backend: 'ai',
    status: 'needs-backend',
    workspace: 'ai',
    summary: 'Ask one question across several PDFs at once.',
    cta: 'Start Chat',
    accept: ACCEPT_PDF,
    multiple: true,
    stitchScreen: 'pdf_now_ai_ask_pdf_workspace',
    seo: {
      title: 'Chat with Multiple PDFs — Cross-Document AI',
      description:
        'Ask questions across several PDFs at once. Compare contracts, papers or reports and get answers that cite the document and page for every claim.',
      h1: 'Ask Questions Across Multiple PDFs',
      intro:
        'Load a set of contracts, research papers or reports and ask one question across all of them. Answers name the document and page behind every statement.',
    },
    howTo: [
      'Add several PDFs.',
      'Ask a question that spans the documents.',
      'Follow the citations to each source.',
    ],
    benefits: [
      benefitCitations,
      benefitAiPrivacy,
      {
        icon: 'compare',
        title: 'Compare at a glance',
        body: 'Ask how terms, results or figures differ between documents and get a side-by-side answer.',
      },
    ],
    faqs: [faqAiData, faqAiAccuracy],
    related: ['ask-pdf', 'compare-pdf', 'summarize-pdf', 'merge-pdf'],
  },
  {
    slug: 'summarize-pdf',
    name: 'Summarize PDF',
    icon: 'summarize',
    category: 'ai',
    feature: 'ai.summarize',
    processing: 'cloud',
    backend: 'ai',
    status: 'needs-backend',
    workspace: 'ai',
    summary: 'Get an overview, key points, decisions and figures with page references.',
    cta: 'Summarize File',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_ai_study_summary_copilot',
    featured: 11,
    seo: {
      title: 'Summarize PDF with AI — Overview & Key Points',
      description:
        'Generate a PDF overview with key points, decisions and figures. Follow AI page references to verify the summary against your document.',
      h1: 'Summarize a PDF with AI',
      intro:
        'Get an overview of a report, paper or contract followed by key points, decisions and figures. Use the page references to check the generated summary against the source.',
    },
    howTo: [
      'Open a PDF with selectable text, or run OCR first.',
      'Select Summarize.',
      'Review the page references, then copy or download the summary as Markdown.',
    ],
    benefits: [
      benefitCitations,
      benefitAiPrivacy,
      {
        icon: 'tune',
        title: 'Overview and key details',
        body: 'The summary starts with a short overview, then lists key points, decisions and figures. Copy the result or download it as Markdown.',
      },
    ],
    faqs: [
      faqAiData,
      faqAiAccuracy,
      {
        q: 'How long can the PDF be?',
        a: 'Each request accepts up to 1.2 million characters of extracted document text. Longer documents are rejected rather than shortened silently; split them into smaller parts first. Scans need OCR before summarization.',
      },
    ],
    related: ['ask-pdf', 'pdf-study-guide', 'translate-pdf', 'pdf-to-text'],
  },
  {
    slug: 'translate-pdf',
    name: 'Translate PDF',
    icon: 'translate',
    category: 'ai',
    feature: 'ai.translate',
    processing: 'cloud',
    backend: 'ai',
    status: 'needs-backend',
    workspace: 'translate',
    summary: 'Translate PDF text into 45 languages and compare side by side.',
    cta: 'Translate Now',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_translate_multilingual_dual_pane_studio',
    featured: 12,
    seo: {
      title: 'Translate PDF — AI Document Translation',
      description:
        'Translate the text of a PDF into 45 languages with AI. Review the original and the translation side by side, page by page, and download it as a Word document or text.',
      h1: 'Translate a PDF',
      intro:
        'Translate contracts, manuals and research papers page by page. Headings, paragraphs and lists are kept, and you can read the original and the translation side by side before downloading it as Word or text.',
    },
    howTo: [
      'Open a PDF with selectable text (run OCR PDF first for scans).',
      'Choose the language to translate into, and which pages.',
      'Review the side-by-side translation and download it as Word or text.',
    ],
    benefits: [
      benefitAiPrivacy,
      {
        icon: 'view_column',
        title: 'Side-by-side review',
        body: 'Each page shows the original and the translation next to each other, so you can check the meaning as you read.',
      },
      {
        icon: 'language',
        title: '45 languages',
        body: 'Translate into major world languages, including right-to-left scripts such as Arabic and Hebrew. The source language is detected automatically.',
      },
    ],
    faqs: [
      {
        q: 'What happens to my document?',
        a: 'The text of your PDF is read in your browser and sent in parts through PDF NOVA to Anthropic to translate it; the file itself and its name are not sent. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.',
      },
      {
        q: 'Is the page layout kept?',
        a: 'Headings, paragraphs and list items are kept and exported as a Word document or plain text. The original page layout, pictures and tables are not recreated.',
      },
      {
        q: 'Is machine translation good enough for legal documents?',
        a: 'It is useful for understanding content, but important legal or medical documents should be reviewed by a qualified human translator.',
      },
    ],
    related: ['ocr-pdf', 'summarize-pdf', 'ask-pdf', 'pdf-to-word'],
  },
  {
    slug: 'pdf-study-guide',
    name: 'AI Study Guide',
    icon: 'school',
    category: 'ai',
    feature: 'ai.study',
    processing: 'cloud',
    backend: 'ai',
    status: 'needs-backend',
    workspace: 'ai',
    summary: 'Create key concepts, definitions and review questions from a PDF.',
    cta: 'Start Studying',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_ai_study_summary_copilot',
    seo: {
      title: 'AI PDF Study Guide — Concepts & Review Questions',
      description:
        'Create a study guide from PDF lecture notes or papers: key concepts, definitions and five review questions with answers and page references.',
      h1: 'Create a Study Guide from a PDF',
      intro:
        'Open lecture slides, a textbook chapter or a paper to generate key concepts, terms with definitions and five review questions with answers. Check the page references as you study.',
    },
    howTo: [
      'Open your study material.',
      'Select Create study guide.',
      'Review the guide and page references, then copy it or download it as Markdown.',
    ],
    benefits: [
      benefitCitations,
      benefitAiPrivacy,
      {
        icon: 'style',
        title: 'Questions for review',
        body: 'Use the generated questions to review what you have learned, then check the answers and the source document.',
      },
    ],
    faqs: [faqAiData, faqAiAccuracy],
    related: ['summarize-pdf', 'ask-pdf', 'translate-pdf', 'pdf-to-text'],
  },
  {
    slug: 'compare-pdf',
    name: 'Compare PDF',
    icon: 'difference',
    category: 'ai',
    feature: 'compare',
    processing: 'local',
    status: 'live',
    workspace: 'compare',
    summary: 'Highlight the differences between two versions of a PDF.',
    cta: 'Compare Files',
    accept: ACCEPT_PDF,
    multiple: true,
    stitchScreen: 'pdf_now_compare_pdfs_diff_studio',
    seo: {
      title: 'Compare PDF Files — Find Differences Online',
      description:
        'Compare two PDF versions side by side. Additions, deletions and changes are highlighted so you can review contract and document revisions quickly.',
      h1: 'Compare Two PDF Files',
      intro:
        'Spot what changed between two versions of a contract, policy or report. Text additions and deletions are highlighted side by side, with a list of every change.',
    },
    howTo: [
      'Add the original and the revised PDF.',
      'Review highlighted differences page by page.',
      'Export the list of changes.',
    ],
    benefits: [
      {
        icon: 'difference',
        title: 'Every change listed',
        body: 'A change list lets you step through each insertion and deletion instead of hunting visually.',
      },
      {
        icon: 'view_column',
        title: 'Side-by-side view',
        body: 'Read extracted text side by side with additions and deletions highlighted. Images and formatting are not compared.',
      },
    ],
    faqs: [
      {
        q: 'Can I compare scanned documents?',
        a: 'Text comparison needs a text layer. Run OCR PDF on scanned versions first.',
      },
    ],
    related: ['ask-multiple-pdfs', 'pdf-to-text', 'annotate-pdf', 'merge-pdf'],
  },
];
