import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** es: translate every '' — the English is in the comment above it (translator notes in ../en/nav.ts). Missing or '' keys fall back to English. */
const nav: DeepPartial<Messages['nav']> = {
  items: {
    // Tools & Features
    toolsFeatures: '',
    // AI Copilot
    aiCopilot: '',
    // Convert
    convert: '',
    // Edit PDF
    editPdf: '',
    // Create PDF
    createPdf: '',
    // Pricing
    pricing: '',
    // Home Dashboard
    homeDashboard: '',
    // Dashboard
    dashboard: '',
    // PDF Studio
    pdfStudio: '',
    // All Tools
    allTools: '',
    // Files & Cloud
    filesCloud: '',
    // Merge PDF
    mergePdf: '',
    // Split PDF
    splitPdf: '',
    // Compress PDF
    compressPdf: '',
    // PDF to JPG
    pdfToJpg: '',
    // Image to PDF
    imageToPdf: '',
    // Organize Pages
    organizePages: '',
    // Unlock PDF
    unlockPdf: '',
    // Crop PDF
    cropPdf: '',
    // Account
    account: '',
    // Sign in or account
    signInOrAccount: '',
    // Subscription
    subscription: '',
    // Settings
    settings: '',
    // PDF Editor
    pdfEditor: '',
    // Ask PDF
    askPdf: '',
    // AI Summarizer
    aiSummarizer: '',
    // PDF to Word
    pdfToWord: '',
    // Protect PDF
    protectPdf: '',
    // Redact PDF
    redactPdf: '',
    // Privacy & Files
    privacyFiles: '',
    privacyPolicy: 'Política de privacidad',
    termsOfUse: 'Condiciones de uso',
    deleteAccount: 'Eliminar la cuenta',
  },
  // Primary
  primary: '',
  // Try {brand}
  tryBrand: '',
  sections: {
    // Popular tools
    popularTools: '',
    // Account
    account: '',
    // Workspace
    workspace: '',
    // Tools Studio
    toolsStudio: '',
  },
  app: {
    // STUDIO
    studio: '',
    // Workspace navigation
    workspaceNav: '',
    // Core tools
    coreTools: '',
    // Local
    local: '',
    // Local tools keep files on this device
    localNote: '',
    // Search tools… (⌘K)
    searchPlaceholder: '',
    // Local tools • Files stay on this device
    localStatus: '',
  },
  footer: {
    // Online PDF tools for editing, converting, organizing and understanding documents. Core tools run entirely in your browser.
    about: '',
    // Browser-based processing
    browserProcessing: '',
    // No sign-up required
    noSignUp: '',
    // © {year} {brand}. All rights reserved.
    rights: '',
    // Core tools run locally in your browser
    localNote: '',
    // Contact
    contact: '',
    // Support
    support: '',
    columns: {
      // Workspace
      workspace: '',
      // Productivity
      productivity: '',
      // Security & Legal
      securityLegal: '',
    },
  },
};

export default nav;
