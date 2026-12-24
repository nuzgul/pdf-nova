/**
 * Header, sidebar, mobile drawer and footer navigation (destinations live in src/config/navigation.ts).
 * Link labels that name a tool should match that tool's translated name where it makes sense.
 */
const nav = {
  /** Every navigation link label, by id (see src/config/navigation.ts). */
  items: {
    toolsFeatures: 'Tools & Features',
    aiCopilot: 'AI Copilot',
    convert: 'Convert',
    editPdf: 'Edit PDF',
    createPdf: 'Create PDF',
    pricing: 'Pricing',
    home: 'Home',
    pdfTools: 'PDF Tools',
    aiWorkspace: 'AI Workspace',
    dashboard: 'Dashboard',
    allTools: 'All Tools',
    filesCloud: 'Files & Cloud',
    mergePdf: 'Merge PDF',
    splitPdf: 'Split PDF',
    compressPdf: 'Compress PDF',
    pdfToJpg: 'PDF to JPG',
    imageToPdf: 'Image to PDF',
    organizePages: 'Organize Pages',
    unlockPdf: 'Unlock PDF',
    cropPdf: 'Crop PDF',
    account: 'Account',
    signInOrAccount: 'Sign in or account',
    subscription: 'Subscription',
    settings: 'Settings',
    helpSupport: 'Help & Support',
    blog: 'Blog',
    pdfEditor: 'PDF Editor',
    askPdf: 'Ask PDF',
    aiSummarizer: 'AI Summarizer',
    pdfToWord: 'PDF to Word',
    protectPdf: 'Protect PDF',
    redactPdf: 'Redact PDF',
    privacyFiles: 'Privacy & Files',
    privacyPolicy: 'Privacy Policy',
    termsOfUse: 'Terms of Use',
    deleteAccount: 'Delete account',
    about: 'About',
    contact: 'Contact',
  },
  /** aria-label of the header's main navigation. */
  primary: 'Primary',
  /** Header button that opens the pricing page (Pro plans). */
  tryPremium: 'Try Premium',
  /** Section headings in the mobile drawer and the app sidebar. */
  sections: {
    popularTools: 'Popular tools',
    account: 'Account',
    workspace: 'Workspace',
  },
  /** Workspace (app) shell: sidebar and top bar. */
  app: {
    workspaceNav: 'Workspace navigation',
    coreTools: 'Core tools',
    searchPlaceholder: 'Search tools…',
    localStatus: 'Local tools • Files stay on this device',
  },
  footer: {
    /** Short "about" paragraph next to the logo. */
    about:
      'Online PDF tools for editing, converting, organizing and understanding documents. Core tools run entirely in your browser.',
    browserProcessing: 'Browser-based processing',
    noSignUp: 'No sign-up required',
    /** {year} and {brand} are filled in. */
    rights: '© {year} {brand}. All rights reserved.',

    legalNav: 'Legal',
    localNote: 'Core tools run locally in your browser',
    /** Credit line at the very bottom; {brand} becomes the Hanoon LABS link. */
    credit: 'Created by {brand}',
    /** Labels before the contact and support e-mail addresses. */
    contact: 'Contact',
    support: 'Support',
    /** Footer column headings. */
    columns: {
      editing: 'Editing & composing',
      convert: 'Convert & organize',
      sign: 'Sign & protect',
      workspace: 'Workspace',
    },
  },
};

export default nav;
