import type { ToolBenefit, ToolDefinition, ToolFaq } from '../types';
import { ACCEPT_PDF } from './shared';

const benefitCitations: ToolBenefit = {
  icon: 'format_quote',
  title: 'Answers with page citations',
  body: 'Every answer points to the pages it came from, so you can check the source in one click instead of trusting a black box.',
};

const benefitAiPrivacy: ToolBenefit = {
  icon: 'shield_lock',
  title: 'Your document stays yours',
  body: 'Text is extracted in your browser and sent to our AI service only to answer your request. Documents are not used to train AI models.',
};

const faqAiData: ToolFaq = {
  q: 'What happens to my document?',
  a: 'The text of your PDF is extracted in your browser and sent over HTTPS to the PDF NOW AI service to generate the response. It is not stored after the request completes and is never used to train models.',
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
    summary: 'Get a concise summary, key points and action items.',
    cta: 'Summarize File',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_ai_study_summary_copilot',
    featured: 11,
    seo: {
      title: 'Summarize PDF with AI — Key Points in Seconds',
      description:
        'Summarize long PDFs into a short overview, key points and action items. Each point links back to the page it came from so you can verify it.',
      h1: 'Summarize a PDF with AI',
      intro:
        'Get the gist of a long report, paper or contract in seconds. Choose a short overview, bullet-point key takeaways or an action-item list — each with page references.',
    },
    howTo: ['Open a PDF.', 'Choose the summary style and length.', 'Read, copy or export the summary.'],
    benefits: [
      benefitCitations,
      benefitAiPrivacy,
      {
        icon: 'tune',
        title: 'Summaries your way',
        body: 'Pick an executive overview, detailed section-by-section notes or a checklist of decisions and deadlines.',
      },
    ],
    faqs: [
      faqAiData,
      faqAiAccuracy,
      {
        q: 'How long can the PDF be?',
        a: 'Long documents are processed in sections and then combined, so reports of several hundred pages are supported.',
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
    status: 'planned',
    workspace: 'unavailable',
    summary: 'Translate PDF documents and compare side by side.',
    cta: 'Translate Now',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_translate_multilingual_dual_pane_studio',
    featured: 12,
    seo: {
      title: 'Translate PDF — AI Document Translation',
      description:
        'Translate PDF documents into dozens of languages. Review the original and translation side by side, page by page, and export the translated text.',
      h1: 'Translate a PDF',
      intro:
        'Translate contracts, manuals and research papers while keeping the page structure. Read the original and the translation side by side to check meaning as you go.',
    },
    howTo: [
      'Open a PDF.',
      'Choose the target language.',
      'Review the side-by-side translation and export it.',
    ],
    benefits: [
      benefitAiPrivacy,
      {
        icon: 'view_column',
        title: 'Side-by-side review',
        body: 'Original and translated pages are shown in parallel panes that scroll together.',
      },
      {
        icon: 'language',
        title: 'Many languages',
        body: 'Translate between major world languages, including right-to-left scripts.',
      },
    ],
    faqs: [
      faqAiData,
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
    summary: 'Turn lecture notes and textbooks into flashcards and quizzes.',
    cta: 'Start Studying',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_ai_study_summary_copilot',
    seo: {
      title: 'PDF to Flashcards & Quiz — AI Study Guide',
      description:
        'Turn lecture notes, textbooks and papers into flashcards, practice questions and a study summary. Every card links back to the source page.',
      h1: 'Create a Study Guide from a PDF',
      intro:
        'Upload lecture slides, a textbook chapter or a paper and get a structured study guide: a summary, key terms, flashcards and practice questions — each tied to the page it came from.',
    },
    howTo: [
      'Open your study material.',
      'Choose flashcards, quiz or summary.',
      'Study in the browser or export the cards.',
    ],
    benefits: [
      benefitCitations,
      benefitAiPrivacy,
      {
        icon: 'style',
        title: 'Active recall built in',
        body: 'Flashcards and practice questions help you remember more than re-reading highlights.',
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
    processing: 'hybrid',
    backend: 'ai',
    status: 'planned',
    workspace: 'unavailable',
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
        body: 'Both versions scroll together with differences highlighted in place.',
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
