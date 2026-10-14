/**
 * Privacy page ("How PDF NOVA handles your files"). English is the source for every locale. Translate
 * faithfully: this page describes real commitments and limits, so do not add, remove or soften any of them.
 * `{name}` / `{count}` placeholders are filled in by the code and must be kept as is.
 */
const privacy = {
  meta: {
    title: 'How PDF NOVA Handles Your Files',
    description:
      'Which PDF NOVA tools process files in your browser, which need our servers, and what happens to your documents in each case.',
  },
  /** Breadcrumb name in the structured data. */
  breadcrumb: 'Privacy & files',
  badge: 'Privacy by architecture',
  /** {name} = PDF NOVA. */
  heading: 'How {name} handles your files',
  /** {count} = number of tools that run on the visitor's device. */
  intro:
    '{count} tools currently offer processing on your device. The directory also includes planned and provider-dependent tools. Here is how each type handles documents.',
  /** Four sections, in this order (the icons are fixed in the code). Each body entry is one paragraph. */
  sections: [
    {
      title: 'Tools that run in your browser',
      body: [
        'The local tools — including Merge PDF, OCR, password protection and the in-browser PDF to Word converter — process your file on your own device.',
        'Files are not uploaded for local processing. The active PDF and its last saved revision are stored locally in IndexedDB for refresh recovery. Recovery expires after 24 hours and is removed when PDF NOVA next opens, or immediately when you choose Close Document. Unsaved edits are not restored after refresh. Copies you download remain on your device.',
      ],
    },
    {
      title: 'Tools that need a server',
      body: [
        'Office document conversion and some other format conversions require a configured server or provider. PDF to Word also offers an optional cloud engine when that provider is configured. The workspace explains when a file will be uploaded.',
        'PDF NOVA does not keep uploads in a document database or log file names and contents. The local LibreOffice converter removes its temporary directory after each request. External providers have their own retention terms; immediate deletion by those providers is not guaranteed by this application.',
      ],
    },
    {
      title: 'AI features',
      body: [
        'When configured, Ask PDF, Ask Across PDFs, summaries and study guides send extracted text, document file names and your questions through PDF NOVA to Anthropic. The original PDF is not sent to the AI provider. Translation is not available yet.',
        'PDF NOVA does not save AI request content to a database or application logs. Anthropic handles submitted data under its own retention and data-use terms.',
      ],
    },
    {
      title: 'Accounts',
      body: [
        'The free local tools work without an account. Accounts, subscriptions and cloud storage are not available yet. The recent-files list lives in this tab’s memory. The separate active-document recovery copy stays in this browser for up to 24 hours; Close Document removes it. Saved signatures are kept only when you opt in and can be deleted from the Signature Vault.',
      ],
    },
  ],
  /** Closing note. `{link}` is replaced by the link below (to the tools directory). */
  footer:
    'This page describes how the product processes files. See all tools and how each one works in the {link}.',
  footerLink: 'tools directory',
};

export default privacy;
