import type { ToolDefinition } from '../types';
import { ACCEPT_PDF, benefitLocal, benefitNoAccount, faqFree, faqLocalPrivacy } from './shared';

/** Protect PDF also password-protects Office files (src/lib/office/encrypt.ts). */
const ACCEPT_OFFICE_PROTECT =
  '.docx,.docm,.xlsx,.xlsm,.pptx,.pptm,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation';

export const securityTools: ToolDefinition[] = [
  {
    slug: 'protect-pdf',
    name: 'Protect PDF',
    icon: 'lock',
    category: 'security',
    feature: 'security.protect',
    processing: 'local',
    status: 'live',
    workspace: 'security',
    summary: 'Add a password to a PDF, Word or Excel file, and set PDF printing and copying permissions.',
    cta: 'Protect File',
    accept: `${ACCEPT_PDF},${ACCEPT_OFFICE_PROTECT}`,
    stitchScreen: 'pdf_now_protect_permissions_enclave',
    seo: {
      title: 'Protect PDF with a Password — AES Encryption',
      description:
        'Password-protect a PDF with AES-256 encryption in your browser. Require a password to open the file and restrict printing, copying and editing.',
      h1: 'Password Protect a PDF',
      intro:
        'Encrypt a PDF so only people with the password can open it. You can also set an owner password that restricts printing, copying text and editing. Word, Excel and PowerPoint files (.docx, .xlsx, .pptx) can be password-protected here too.',
    },
    howTo: [
      'Add the PDF you want to protect.',
      'Enter an open password and choose which permissions to allow.',
      'Download the encrypted PDF.',
    ],
    benefits: [
      {
        icon: 'enhanced_encryption',
        title: 'AES-256 encryption',
        body: 'Uses the strongest encryption defined by the PDF standard, supported by all modern PDF readers.',
      },
      {
        icon: 'admin_panel_settings',
        title: 'Granular permissions',
        body: 'Allow full printing, low-quality printing only, or none, and separately allow or block copying and editing.',
      },
      benefitLocal,
    ],
    faqs: [
      faqFree('Protect PDF'),
      faqLocalPrivacy,
      {
        q: 'Do permission restrictions stop everyone?',
        a: 'Adobe Acrobat and most PDF apps honour them, but some software ignores them. The open password is what keeps a file private; restrictions are a courtesy layer on top.',
      },
      {
        q: 'Can you recover my password if I forget it?',
        a: 'No. The password is not stored anywhere. Keep it in a password manager — without it the file cannot be opened.',
      },
      {
        q: 'Can I password-protect Word and Excel files too?',
        a: 'Yes. Add a .docx, .xlsx or .pptx file and set a password. It is encrypted with AES-256, the same way Microsoft Office does it, so Word, Excel, PowerPoint and LibreOffice ask for the password to open it. Printing and copying permissions exist for PDFs only.',
      },
    ],
    related: ['unlock-pdf', 'redact-pdf', 'watermark-pdf', 'remove-pdf-metadata'],
  },
  {
    slug: 'unlock-pdf',
    name: 'Unlock PDF',
    icon: 'lock_open',
    category: 'security',
    feature: 'security.protect',
    processing: 'local',
    status: 'live',
    workspace: 'security',
    summary: 'Remove the password from a PDF you are authorised to open.',
    cta: 'Unlock File',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_unlock_pdf_password_decryption_enclave',
    seo: {
      title: 'Unlock PDF — Remove a Known PDF Password',
      description:
        'Remove password protection from a PDF when you know the password. Runs in your browser: the file and password are never uploaded.',
      h1: 'Unlock a PDF',
      intro:
        'Tired of typing the same password every time? If you know the password, create an unlocked copy of the PDF. Removing printing, copying or editing restrictions needs the permissions (owner) password.',
    },
    howTo: ['Add the password-protected PDF.', 'Enter the document password.', 'Download the unlocked copy.'],
    benefits: [
      {
        icon: 'key',
        title: 'For files you own',
        body: 'Unlocking requires the correct password. This tool does not crack, guess or bypass passwords.',
      },
      benefitLocal,
      benefitNoAccount,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Can you unlock a PDF without the password?',
        a: 'No. You need the password to remove encryption. Only unlock documents you are authorised to access.',
      },
      {
        q: 'Why is the open password not enough to remove restrictions?',
        a: 'If the author also blocked printing, copying or editing, removing the password would lift those restrictions too. That needs the permissions (owner) password the author set.',
      },
    ],
    related: ['protect-pdf', 'edit-pdf', 'compress-pdf', 'merge-pdf'],
  },
  {
    slug: 'redact-pdf',
    name: 'Redact PDF',
    icon: 'indeterminate_check_box',
    category: 'security',
    feature: 'redact.local',
    processing: 'local',
    status: 'live',
    workspace: 'redact',
    summary: 'Permanently remove sensitive text and images.',
    cta: 'Redact',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_redact_sanitize_privacy_studio',
    seo: {
      title: 'Redact PDF — Permanently Remove Sensitive Data',
      description:
        'Permanently remove names, account numbers and other sensitive information from PDFs in your browser. Search for words and patterns, review, then redact.',
      h1: 'Redact a PDF',
      intro:
        'Drawing a black box is not enough — the text underneath is still there. Redaction permanently removes what is under your marks from the file before you share it, and the result is checked for leftover text.',
    },
    howTo: [
      'Open the PDF you need to share.',
      'Mark areas to redact, or search for words and patterns such as email addresses or card numbers.',
      'Review the marks and apply redaction to download a sanitized copy.',
    ],
    benefits: [
      {
        icon: 'visibility_off',
        title: 'True removal',
        body: 'Pages with marks are rebuilt from their image with the marked areas painted black, so the text, images and drawings under them are gone from the file.',
      },
      {
        icon: 'manage_search',
        title: 'Pattern search',
        body: 'Find every occurrence of a word or phrase, email addresses, phone numbers or card numbers across all pages, then review each match.',
      },
      benefitLocal,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Is a black rectangle the same as redaction?',
        a: 'No. A drawn rectangle hides content visually but the text remains in the file. Redaction removes it permanently.',
      },
      {
        q: 'Can I still search the redacted pages?',
        a: 'Redacted pages become images, so their remaining text is no longer selectable. Run OCR PDF on the result to make the visible text searchable again. Pages without marks are not changed.',
      },
      {
        q: 'What else is removed?',
        a: 'Bookmarks, attachments, form fields, scripts and hidden metadata of the original are not carried over. You can choose to keep the title and author.',
      },
    ],
    related: ['remove-pdf-metadata', 'protect-pdf', 'crop-pdf', 'watermark-pdf'],
  },
  {
    slug: 'remove-pdf-metadata',
    name: 'Remove PDF Metadata',
    icon: 'cleaning_services',
    category: 'security',
    feature: 'metadata.local',
    processing: 'local',
    status: 'live',
    workspace: 'metadata',
    summary: 'Strip author, title, software and date information from a PDF.',
    cta: 'Clean File',
    accept: ACCEPT_PDF,
    seo: {
      title: 'Remove PDF Metadata — Clean Author & Properties',
      description:
        'View and remove hidden PDF metadata such as author, creator software, title, keywords and dates before sharing. Runs privately in your browser.',
      h1: 'Remove Metadata from a PDF',
      intro:
        'PDFs quietly carry information about who created them, with which software and when. Inspect the document properties and strip them before you send the file outside your organisation.',
    },
    howTo: [
      'Open the PDF to see its current metadata.',
      'Choose which fields to clear or edit.',
      'Download the cleaned PDF.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'visibility',
        title: 'See what is hidden',
        body: 'Every document information field is listed, and an embedded XMP metadata packet is flagged, before you remove anything.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Remove PDF Metadata'),
      faqLocalPrivacy,
      {
        q: 'What metadata is removed?',
        a: 'Title, author, subject, keywords, creator application, producer, creation and modification dates, and the embedded XMP metadata packet.',
      },
    ],
    related: ['redact-pdf', 'protect-pdf', 'compress-pdf', 'watermark-pdf'],
  },
  {
    slug: 'watermark-pdf',
    name: 'Watermark PDF',
    icon: 'branding_watermark',
    category: 'security',
    feature: 'stamp.basic',
    processing: 'local',
    status: 'live',
    workspace: 'watermark',
    summary: 'Stamp text such as CONFIDENTIAL, or a logo image, across pages.',
    cta: 'Add Watermark',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_watermark_legal_stamp_studio',
    seo: {
      title: 'Add Watermark to PDF — Text and Image Stamps',
      description:
        'Add a text or image watermark (logo, stamp) to PDF pages. Control position, size, angle, tiling and opacity; PNG transparency is kept. Free, in your browser.',
      h1: 'Add a Watermark to a PDF',
      intro:
        'Mark documents as confidential, draft or copyrighted, or stamp your logo on every page. Choose text or a PNG or JPG image, set its size, angle, opacity and position, preview it on your pages and apply it to the whole document.',
    },
    howTo: [
      'Open the PDF you want to watermark.',
      'Choose Text and type the watermark, or choose Image and pick a PNG or JPG; adjust size, opacity, rotation and position.',
      'Select “Add watermark” and download the stamped PDF.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'opacity',
        title: 'Subtle or bold',
        body: 'Tune opacity and angle so the watermark is clearly visible without making the page hard to read.',
      },
      {
        icon: 'image',
        title: 'Logos with transparency',
        body: 'An image watermark keeps the transparent parts of a PNG, can sit in a corner, in the centre or be repeated across the page, and is stored once in the file.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Watermark PDF'),
      faqLocalPrivacy,
      {
        q: 'Can I use my logo as a watermark?',
        a: 'Yes. Choose Image, pick a PNG (transparency is kept) or JPG, and set its size as a share of the page width, its opacity, angle and position. Other image types are converted to PNG in your browser first.',
      },
      {
        q: 'Can the watermark be removed?',
        a: 'The watermark is drawn into the page content. Determined users with editing software may still remove it, so combine it with Protect PDF for sensitive files.',
      },
    ],
    related: ['add-page-numbers', 'protect-pdf', 'sign-pdf', 'redact-pdf'],
  },
  {
    slug: 'repair-pdf',
    name: 'Repair PDF',
    icon: 'build',
    category: 'security',
    feature: 'repair',
    processing: 'local',
    status: 'live',
    workspace: 'repair',
    summary: 'Recover damaged or corrupted PDF files.',
    cta: 'Repair File',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_repair_reconstruct_studio',
    seo: {
      title: 'Repair PDF — Fix Corrupted or Damaged PDFs',
      description:
        'Repair PDFs that will not open or show errors, in your browser. Rebuilds the file structure and recovers as many pages as possible, with a report.',
      h1: 'Repair a Damaged PDF',
      intro:
        'Interrupted downloads, failed email attachments and faulty exports can leave PDFs unreadable. Repair rebuilds the internal cross-reference structure and recovers the pages it can.',
    },
    howTo: [
      'Open the damaged PDF.',
      'Repair it: the report lists what was wrong and what was fixed.',
      'Check the recovered pages and download the repaired file.',
    ],
    benefits: [
      {
        icon: 'healing',
        title: 'Structure reconstruction',
        body: 'Broken cross-reference tables, cut-off endings, junk before the header and lost page lists are rebuilt so readers can open the file again.',
      },
      benefitLocal,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Can every PDF be repaired?',
        a: 'Not always. If parts of the file are missing entirely, those pages cannot be recovered, but the remaining content usually can.',
      },
    ],
    related: ['compress-pdf', 'pdf-to-pdfa', 'unlock-pdf', 'merge-pdf'],
  },
];
