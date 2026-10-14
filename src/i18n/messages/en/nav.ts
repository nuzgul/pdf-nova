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
    homeDashboard: 'Home Dashboard',
    dashboard: 'Dashboard',
    pdfStudio: 'PDF Studio',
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
  },
  /** aria-label of the header's main navigation. */
  primary: 'Primary',
  /** Header button that opens the tools directory. {brand} = PDF NOVA. */
  tryBrand: 'Try {brand}',
  /** Section headings in the mobile drawer and the app sidebar. */
  sections: {
    popularTools: 'Popular tools',
    account: 'Account',
    workspace: 'Workspace',
    toolsStudio: 'Tools Studio',
  },
  /** Workspace (app) shell: sidebar and top bar. */
  app: {
    /** Small label under the logo in the sidebar. */
    studio: 'STUDIO',
    workspaceNav: 'Workspace navigation',
    coreTools: 'Core tools',
    local: 'Local',
    localNote: 'Local tools keep files on this device',
    searchPlaceholder: 'Search tools… (⌘K)',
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
    localNote: 'Core tools run locally in your browser',
    /** Labels before the contact and support e-mail addresses. */
    contact: 'Contact',
    support: 'Support',
    /** Footer column headings. */
    columns: {
      workspace: 'Workspace',
      productivity: 'Productivity',
      securityLegal: 'Security & Legal',
    },
  },
};

export default nav;
