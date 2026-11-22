import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/nav.ts). Missing or '' keys fall back to English. */
const nav: DeepPartial<Messages['nav']> = {
  items: {
    // Tools & Features
    toolsFeatures: 'Strumenti e funzioni',
    // AI Copilot
    aiCopilot: 'Copilota IA',
    // Convert
    convert: 'Converti',
    // Edit PDF
    editPdf: 'Modifica PDF',
    // Create PDF
    createPdf: 'Crea PDF',
    // Pricing
    pricing: 'Prezzi',
    // Home, PDF Tools, AI Workspace
    home: 'Home',
    pdfTools: 'Strumenti PDF',
    aiWorkspace: 'Spazio IA',
    // Dashboard
    dashboard: 'Dashboard',
    // All Tools
    allTools: 'Tutti gli strumenti',
    // Files & Cloud
    filesCloud: 'File e cloud',
    // Merge PDF
    mergePdf: 'Unisci PDF',
    // Split PDF
    splitPdf: 'Dividi PDF',
    // Compress PDF
    compressPdf: 'Comprimi PDF',
    // PDF to JPG
    pdfToJpg: 'PDF in JPG',
    // Image to PDF
    imageToPdf: 'Immagine in PDF',
    // Organize Pages
    organizePages: 'Organizza pagine',
    // Unlock PDF
    unlockPdf: 'Sblocca PDF',
    // Crop PDF
    cropPdf: 'Ritaglia PDF',
    // Account
    account: 'Account',
    // Sign in or account
    signInOrAccount: 'Accedi o vai all’account',
    // Subscription
    subscription: 'Abbonamento',
    // Settings
    settings: 'Impostazioni',
    // Help & Support
    helpSupport: 'Aiuto e assistenza',
    blog: 'Blog',
    // PDF Editor
    pdfEditor: 'Editor PDF',
    // Ask PDF
    askPdf: 'Chiedi al PDF',
    // AI Summarizer
    aiSummarizer: 'Riassunto IA',
    // PDF to Word
    pdfToWord: 'PDF in Word',
    // Protect PDF
    protectPdf: 'Proteggi PDF',
    // Redact PDF
    redactPdf: 'Oscura PDF',
    // Privacy & Files
    privacyFiles: 'Privacy e file',
    privacyPolicy: 'Informativa sulla privacy',
    termsOfUse: "Condizioni d'uso",
    deleteAccount: "Elimina l'account",
    about: 'Chi siamo',
    contact: 'Contatti',
  },
  // Primary
  primary: 'Principale',
  // Try Premium
  tryPremium: 'Prova Premium',
  sections: {
    // Popular tools
    popularTools: 'Strumenti più usati',
    // Account
    account: 'Account',
    // Workspace
    workspace: 'Area di lavoro',
  },
  app: {
    // Workspace navigation
    workspaceNav: 'Navigazione dell’area di lavoro',
    // Core tools
    coreTools: 'Strumenti principali',
    // Search tools…
    searchPlaceholder: 'Cerca strumenti…',
    // Local tools • Files stay on this device
    localStatus: 'Strumenti locali • I file restano su questo dispositivo',
  },
  footer: {
    // Online PDF tools for editing, converting, organizing and understanding documents. Core tools run entirely in your browser.
    about:
      'Strumenti PDF online per modificare, convertire, organizzare e comprendere i documenti. Gli strumenti principali funzionano interamente nel tuo browser.',
    // Browser-based processing
    browserProcessing: 'Elaborazione nel browser',
    // No sign-up required
    noSignUp: 'Nessuna registrazione necessaria',
    // © {year} {brand}. All rights reserved.
    rights: '© {year} {brand}. Tutti i diritti riservati.',

    legalNav: 'Note legali',
    // Core tools run locally in your browser
    localNote: 'Gli strumenti principali funzionano in locale nel tuo browser',
    // Created by {brand}
    credit: 'Creato da {brand}',
    // Contact
    contact: 'Contatti',
    // Support
    support: 'Assistenza',
    columns: {
      // Editing & composing
      editing: 'Modifica e composizione',
      // Convert & organize
      convert: 'Converti e organizza',
      // Sign & protect
      sign: 'Firma e proteggi',
      // Workspace
      workspace: 'Area di lavoro',
    },
  },
};

export default nav;
