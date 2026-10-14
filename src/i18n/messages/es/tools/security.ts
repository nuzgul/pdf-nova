import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "security" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/security.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'protect-pdf': {
    // Protect PDF
    name: '',
    // Add a password and set printing and copying permissions.
    summary: '',
    // Protect File
    cta: '',
    seo: {
      // Protect PDF with a Password — AES Encryption
      title: '',
      // Password-protect a PDF with AES-256 encryption in your browser. Require a password to open the file and restrict printing, copying and editing.
      description: '',
      // Password Protect a PDF
      h1: '',
      // Encrypt a PDF so only people with the password can open it. You can also set an owner password that restricts printing, copying text and editing.
      intro: '',
    },
    howTo: [
      // Add the PDF you want to protect.
      '',
      // Enter an open password and choose which permissions to allow.
      '',
      // Download the encrypted PDF.
      '',
    ],
    benefits: [
      {
        // AES-256 encryption
        title: '',
        // Uses the strongest encryption defined by the PDF standard, supported by all modern PDF readers.
        body: '',
      },
      {
        // Granular permissions
        title: '',
        // Allow full printing, low-quality printing only, or none, and separately allow or block copying and editing.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Protect PDF free?
        q: '',
        // Yes. Protect PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Do permission restrictions stop everyone?
        q: '',
        // Adobe Acrobat and most PDF apps honour them, but some software ignores them. The open password is what keeps a file private; restrictions are a courtesy layer on top.
        a: '',
      },
      {
        // Can you recover my password if I forget it?
        q: '',
        // No. The password is not stored anywhere. Keep it in a password manager — without it the file cannot be opened.
        a: '',
      },
    ],
  },
  'unlock-pdf': {
    // Unlock PDF
    name: '',
    // Remove the password from a PDF you are authorised to open.
    summary: '',
    // Unlock File
    cta: '',
    seo: {
      // Unlock PDF — Remove a Known PDF Password
      title: '',
      // Remove password protection from a PDF when you know the password. Runs in your browser: the file and password are never uploaded.
      description: '',
      // Unlock a PDF
      h1: '',
      // Tired of typing the same password every time? If you know the password, create an unlocked copy of the PDF. Removing printing, copying or editing restrictions needs the permissions (owner) password.
      intro: '',
    },
    howTo: [
      // Add the password-protected PDF.
      '',
      // Enter the document password.
      '',
      // Download the unlocked copy.
      '',
    ],
    benefits: [
      {
        // For files you own
        title: '',
        // Unlocking requires the correct password. This tool does not crack, guess or bypass passwords.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Can you unlock a PDF without the password?
        q: '',
        // No. You need the password to remove encryption. Only unlock documents you are authorised to access.
        a: '',
      },
      {
        // Why is the open password not enough to remove restrictions?
        q: '',
        // If the author also blocked printing, copying or editing, removing the password would lift those restrictions too. That needs the permissions (owner) password the author set.
        a: '',
      },
    ],
  },
  'redact-pdf': {
    // Redact PDF
    name: '',
    // Permanently remove sensitive text and images.
    summary: '',
    // Redact
    cta: '',
    seo: {
      // Redact PDF — Permanently Remove Sensitive Data
      title: '',
      // Permanently remove names, account numbers and other sensitive information from PDFs in your browser. Search for words and patterns, review, then redact.
      description: '',
      // Redact a PDF
      h1: '',
      // Drawing a black box is not enough — the text underneath is still there. Redaction permanently removes what is under your marks from the file before you share it, and the result is checked for leftover text.
      intro: '',
    },
    howTo: [
      // Open the PDF you need to share.
      '',
      // Mark areas to redact, or search for words and patterns such as email addresses or card numbers.
      '',
      // Review the marks and apply redaction to download a sanitized copy.
      '',
    ],
    benefits: [
      {
        // True removal
        title: '',
        // Pages with marks are rebuilt from their image with the marked areas painted black, so the text, images and drawings under them are gone from the file.
        body: '',
      },
      {
        // Pattern search
        title: '',
        // Find every occurrence of a word or phrase, email addresses, phone numbers or card numbers across all pages, then review each match.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Is a black rectangle the same as redaction?
        q: '',
        // No. A drawn rectangle hides content visually but the text remains in the file. Redaction removes it permanently.
        a: '',
      },
      {
        // Can I still search the redacted pages?
        q: '',
        // Redacted pages become images, so their remaining text is no longer selectable. Run OCR PDF on the result to make the visible text searchable again. Pages without marks are not changed.
        a: '',
      },
      {
        // What else is removed?
        q: '',
        // Bookmarks, attachments, form fields, scripts and hidden metadata of the original are not carried over. You can choose to keep the title and author.
        a: '',
      },
    ],
  },
  'remove-pdf-metadata': {
    // Remove PDF Metadata
    name: '',
    // Strip author, title, software and date information from a PDF.
    summary: '',
    // Clean File
    cta: '',
    seo: {
      // Remove PDF Metadata — Clean Author & Properties
      title: '',
      // View and remove hidden PDF metadata such as author, creator software, title, keywords and dates before sharing. Runs privately in your browser.
      description: '',
      // Remove Metadata from a PDF
      h1: '',
      // PDFs quietly carry information about who created them, with which software and when. Inspect the document properties and strip them before you send the file outside your organisation.
      intro: '',
    },
    howTo: [
      // Open the PDF to see its current metadata.
      '',
      // Choose which fields to clear or edit.
      '',
      // Download the cleaned PDF.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // See what is hidden
        title: '',
        // Every document information field is listed, and an embedded XMP metadata packet is flagged, before you remove anything.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Remove PDF Metadata free?
        q: '',
        // Yes. Remove PDF Metadata is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // What metadata is removed?
        q: '',
        // Title, author, subject, keywords, creator application, producer, creation and modification dates, and the embedded XMP metadata packet.
        a: '',
      },
    ],
  },
  'watermark-pdf': {
    // Watermark PDF
    name: '',
    // Stamp text such as CONFIDENTIAL, or a logo image, across pages.
    summary: '',
    // Add Watermark
    cta: '',
    seo: {
      // Add Watermark to PDF — Text and Image Stamps
      title: '',
      // Add a text or image watermark (logo, stamp) to PDF pages. Control position, size, angle, tiling and opacity; PNG transparency is kept. Free, in your browser.
      description: '',
      // Add a Watermark to a PDF
      h1: '',
      // Mark documents as confidential, draft or copyrighted, or stamp your logo on every page. Choose text or a PNG or JPG image, set its size, angle, opacity and position, preview it on your pages and apply it to the whole document.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to watermark.
      '',
      // Choose Text and type the watermark, or choose Image and pick a PNG or JPG; adjust size, opacity, rotation and position.
      '',
      // Select “Add watermark” and download the stamped PDF.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Subtle or bold
        title: '',
        // Tune opacity and angle so the watermark is clearly visible without making the page hard to read.
        body: '',
      },
      {
        // Logos with transparency
        title: '',
        // An image watermark keeps the transparent parts of a PNG, can sit in a corner, in the centre or be repeated across the page, and is stored once in the file.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Watermark PDF free?
        q: '',
        // Yes. Watermark PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Can I use my logo as a watermark?
        q: '',
        // Yes. Choose Image, pick a PNG (transparency is kept) or JPG, and set its size as a share of the page width, its opacity, angle and position. Other image types are converted to PNG in your browser first.
        a: '',
      },
      {
        // Can the watermark be removed?
        q: '',
        // The watermark is drawn into the page content. Determined users with editing software may still remove it, so combine it with Protect PDF for sensitive files.
        a: '',
      },
    ],
  },
  'repair-pdf': {
    // Repair PDF
    name: '',
    // Recover damaged or corrupted PDF files.
    summary: '',
    // Repair File
    cta: '',
    seo: {
      // Repair PDF — Fix Corrupted or Damaged PDFs
      title: '',
      // Repair PDFs that will not open or show errors, in your browser. Rebuilds the file structure and recovers as many pages as possible, with a report.
      description: '',
      // Repair a Damaged PDF
      h1: '',
      // Interrupted downloads, failed email attachments and faulty exports can leave PDFs unreadable. Repair rebuilds the internal cross-reference structure and recovers the pages it can.
      intro: '',
    },
    howTo: [
      // Open the damaged PDF.
      '',
      // Repair it: the report lists what was wrong and what was fixed.
      '',
      // Check the recovered pages and download the repaired file.
      '',
    ],
    benefits: [
      {
        // Structure reconstruction
        title: '',
        // Broken cross-reference tables, cut-off endings, junk before the header and lost page lists are rebuilt so readers can open the file again.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Can every PDF be repaired?
        q: '',
        // Not always. If parts of the file are missing entirely, those pages cannot be recovered, but the remaining content usually can.
        a: '',
      },
    ],
  },
};

export default tools;
