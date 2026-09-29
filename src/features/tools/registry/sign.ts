import type { ToolDefinition } from '../types';
import { ACCEPT_PDF, benefitLocal, benefitNoAccount, faqLocalPrivacy } from './shared';

export const signTools: ToolDefinition[] = [
  {
    slug: 'sign-pdf',
    name: 'Sign PDF',
    icon: 'draw',
    category: 'sign-forms',
    feature: 'sign.simple',
    processing: 'local',
    status: 'live',
    workspace: 'editor',
    summary: 'Draw, type or upload your signature and place it on the PDF.',
    cta: 'Sign Document',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_esign_cryptographic_notary_studio',
    featured: 7,
    seo: {
      title: 'Sign PDF Online — Add Your Signature Free',
      description:
        'Sign PDF documents online. Draw, type or upload a signature, place it anywhere on the page, add the date, and download the signed PDF.',
      h1: 'Sign a PDF Online',
      intro:
        'Sign contracts, forms and letters without printing and scanning. Create your signature by drawing, typing or uploading an image, then drag it into place on the page.',
    },
    howTo: [
      'Open the PDF you need to sign.',
      'Create your signature — draw it, type it or upload an image.',
      'Place and resize it on the page, add a date if needed and download the signed PDF.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'gesture',
        title: 'Draw, type or upload',
        body: 'Use a mouse, trackpad, stylus or finger — or type your name in a handwriting style.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Is an electronic signature legally binding?',
        a: 'In many jurisdictions (including under the US ESIGN Act and the EU eIDAS regulation) simple electronic signatures are legally valid for most agreements. Some documents require advanced or qualified signatures — check the requirements for your document.',
      },
      {
        q: 'What is the difference between a signature image and a digital signature?',
        a: 'A signature image shows your signature on the page — that is what this tool adds. A cryptographic digital signature additionally proves the document has not changed since signing; certificate-based signing is not available yet.',
      },
    ],
    related: ['fill-pdf-form', 'pdf-editor', 'protect-pdf', 'merge-pdf'],
  },
  {
    slug: 'pdf-form-builder',
    name: 'PDF Form Builder',
    icon: 'dynamic_form',
    category: 'sign-forms',
    feature: 'forms.build',
    processing: 'local',
    status: 'planned',
    workspace: 'unavailable',
    summary: 'Add fillable text fields, checkboxes and dropdowns to any PDF.',
    cta: 'Build Form',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_form_builder_interactive_acroforms_studio',
    seo: {
      title: 'Create Fillable PDF Forms — Form Builder',
      description:
        'Turn any PDF into a fillable form. Add text fields, checkboxes, radio buttons, dropdowns and signature fields, then share a form anyone can complete.',
      h1: 'Create a Fillable PDF Form',
      intro:
        'Convert a flat PDF into an interactive form. Drag fields onto the page, name them, set required fields and defaults, and download a standard AcroForm that works in every PDF reader.',
    },
    howTo: [
      'Open the PDF you want to turn into a form.',
      'Drag text fields, checkboxes, radio groups, dropdowns and signature boxes onto the page.',
      'Configure each field and download the fillable PDF.',
    ],
    benefits: [
      {
        icon: 'check_box',
        title: 'Standard AcroForms',
        body: 'Fields are standard PDF form fields, compatible with Acrobat, Preview, browsers and mobile PDF apps.',
      },
      benefitLocal,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Can recipients fill the form without special software?',
        a: 'Yes. Any modern PDF reader, including the one built into web browsers, can fill standard PDF forms.',
      },
    ],
    related: ['fill-pdf-form', 'sign-pdf', 'pdf-editor', 'create-pdf'],
  },
];
