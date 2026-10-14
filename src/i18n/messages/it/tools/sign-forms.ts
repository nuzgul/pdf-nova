import type { ToolDictionary } from '@/i18n/tools';

/**
 * it: tool text for the "sign-forms" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/sign-forms.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'fill-pdf-form': {
    // Fill PDF Form
    name: '',
    // Complete fillable PDF forms: text fields, checkboxes and dropdowns.
    summary: '',
    // Fill Form
    cta: '',
    seo: {
      // Fill PDF Forms Online — Free & Private
      title: '',
      // Fill in PDF forms online: type into text fields, tick checkboxes and choose options, then save or flatten the completed form. No printing required.
      description: '',
      // Fill PDF Forms Online
      h1: '',
      // Complete application forms, tax forms and contracts without printing. Interactive fields are detected automatically; type your answers and download the completed PDF.
      intro: '',
    },
    howTo: [
      // Open a fillable PDF form.
      '',
      // Fill in the detected text fields, checkboxes, radio buttons and dropdowns.
      '',
      // Download the completed form — optionally flattened so it cannot be changed.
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
        // Optional flattening
        title: '',
        // Flatten the form to turn your answers into regular page content that recipients cannot edit.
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
        // What if my PDF has no fillable fields?
        q: '',
        // Use Edit PDF to type text, add check marks and sign anywhere on the page.
        a: '',
      },
      {
        // Which forms are supported?
        q: '',
        // Standard interactive (AcroForm) PDF forms: text fields, checkboxes, radio buttons, dropdowns and lists. Dynamic XFA-only forms need Adobe Acrobat or Reader. Answers are written with a Latin font, so other scripts are not supported yet.
        a: '',
      },
    ],
  },
  'sign-pdf': {
    // Sign PDF
    name: '',
    // Draw, type or upload your signature and place it on the PDF.
    summary: '',
    // Sign Document
    cta: '',
    seo: {
      // Sign PDF Online — Add Your Signature Free
      title: '',
      // Sign PDF documents online. Draw, type or upload a signature, place it anywhere on the page, add the date, and download the signed PDF.
      description: '',
      // Sign a PDF Online
      h1: '',
      // Sign contracts, forms and letters without printing and scanning. Create your signature by drawing, typing or uploading an image, then drag it into place on the page.
      intro: '',
    },
    howTo: [
      // Open the PDF you need to sign.
      '',
      // Create your signature — draw it, type it or upload an image.
      '',
      // Place and resize it on the page, add a date if needed and download the signed PDF.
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
        // Draw, type or upload
        title: '',
        // Use a mouse, trackpad, stylus or finger — or type your name in a handwriting style.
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
        // Is an electronic signature legally binding?
        q: '',
        // In many jurisdictions (including under the US ESIGN Act and the EU eIDAS regulation) simple electronic signatures are legally valid for most agreements. Some documents require advanced or qualified signatures — check the requirements for your document.
        a: '',
      },
      {
        // What is the difference between a signature image and a digital signature?
        q: '',
        // A signature image shows your signature on the page — that is what this tool adds. A cryptographic digital signature additionally proves the document has not changed since signing; certificate-based signing is not available yet.
        a: '',
      },
    ],
  },
  'pdf-form-builder': {
    // PDF Form Builder
    name: '',
    // Add fillable text fields, checkboxes and dropdowns to any PDF.
    summary: '',
    // Build Form
    cta: '',
    seo: {
      // Create Fillable PDF Forms — Form Builder
      title: '',
      // Turn any PDF into a fillable form. Add text fields, checkboxes, radio buttons and dropdowns, then share a form anyone can complete.
      description: '',
      // Create a Fillable PDF Form
      h1: '',
      // Convert a flat PDF into an interactive form. Drag fields onto the page, name them, set required fields and defaults, and download a standard AcroForm that works in readers that support AcroForms.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to turn into a form.
      '',
      // Drag text fields, checkboxes, radio groups and dropdowns onto the page.
      '',
      // Configure each field and download the fillable PDF.
      '',
    ],
    benefits: [
      {
        // Standard AcroForms
        title: '',
        // Fields are standard PDF form fields, compatible with Acrobat, Preview, browsers and mobile PDF apps.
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
        // Can recipients fill the form without special software?
        q: '',
        // Yes. Any modern PDF reader, including the one built into web browsers, can fill standard PDF forms.
        a: '',
      },
    ],
  },
};

export default tools;
