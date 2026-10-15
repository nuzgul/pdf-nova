import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/nav.ts). Missing or '' keys fall back to English. */
const nav: DeepPartial<Messages['nav']> = {
  items: {
    // Tools & Features
    toolsFeatures: 'Werkzeuge & Funktionen',
    // AI Copilot
    aiCopilot: 'KI-Copilot',
    // Convert
    convert: 'Konvertieren',
    // Edit PDF
    editPdf: 'PDF bearbeiten',
    // Create PDF
    createPdf: 'PDF erstellen',
    // Pricing
    pricing: 'Preise',
    // Home Dashboard
    homeDashboard: 'Start-Dashboard',
    // Dashboard
    dashboard: 'Dashboard',
    // PDF Studio
    pdfStudio: 'PDF Studio',
    // All Tools
    allTools: 'Alle Werkzeuge',
    // Files & Cloud
    filesCloud: 'Dateien & Cloud',
    // Merge PDF
    mergePdf: 'PDF zusammenfügen',
    // Split PDF
    splitPdf: 'PDF teilen',
    // Compress PDF
    compressPdf: 'PDF komprimieren',
    // PDF to JPG
    pdfToJpg: 'PDF in JPG',
    // Image to PDF
    imageToPdf: 'Bild in PDF',
    // Organize Pages
    organizePages: 'Seiten organisieren',
    // Unlock PDF
    unlockPdf: 'PDF entsperren',
    // Crop PDF
    cropPdf: 'PDF zuschneiden',
    // Account
    account: 'Konto',
    // Sign in or account
    signInOrAccount: 'Anmelden oder Konto',
    // Subscription
    subscription: 'Abonnement',
    // Settings
    settings: 'Einstellungen',
    // PDF Editor
    pdfEditor: 'PDF-Editor',
    // Ask PDF
    askPdf: 'PDF befragen',
    // AI Summarizer
    aiSummarizer: 'KI-Zusammenfassung',
    // PDF to Word
    pdfToWord: 'PDF in Word',
    // Protect PDF
    protectPdf: 'PDF schützen',
    // Redact PDF
    redactPdf: 'PDF schwärzen',
    // Privacy & Files
    privacyFiles: 'Datenschutz & Dateien',
    privacyPolicy: 'Datenschutzerklärung',
    termsOfUse: 'Nutzungsbedingungen',
    deleteAccount: 'Konto löschen',
  },
  // Primary
  primary: 'Hauptmenü',
  // Try {brand}
  tryBrand: '{brand} testen',
  sections: {
    // Popular tools
    popularTools: 'Beliebte Werkzeuge',
    // Account
    account: 'Konto',
    // Workspace
    workspace: 'Arbeitsbereich',
    // Tools Studio
    toolsStudio: 'Werkzeug-Studio',
  },
  app: {
    // STUDIO
    studio: 'STUDIO',
    // Workspace navigation
    workspaceNav: 'Navigation des Arbeitsbereichs',
    // Core tools
    coreTools: 'Kernwerkzeuge',
    // Local
    local: 'Lokal',
    // Local tools keep files on this device
    localNote: 'Lokale Werkzeuge belassen Dateien auf diesem Gerät',
    // Search tools… (⌘K)
    searchPlaceholder: 'Werkzeuge suchen… (⌘K)',
    // Local tools • Files stay on this device
    localStatus: 'Lokale Werkzeuge • Dateien bleiben auf diesem Gerät',
  },
  footer: {
    // Online PDF tools for editing, converting, organizing and understanding documents. Core tools run entirely in your browser.
    about:
      'Online-PDF-Tools zum Bearbeiten, Konvertieren, Organisieren und Verstehen von Dokumenten. Die zentralen Werkzeuge laufen vollständig in Ihrem Browser.',
    // Browser-based processing
    browserProcessing: 'Verarbeitung im Browser',
    // No sign-up required
    noSignUp: 'Keine Anmeldung erforderlich',
    // © {year} {brand}. All rights reserved.
    rights: '© {year} {brand}. Alle Rechte vorbehalten.',
    // Core tools run locally in your browser
    localNote: 'Zentrale Werkzeuge laufen lokal in Ihrem Browser',
    // Contact
    contact: 'Kontakt',
    // Support
    support: 'Support',
    columns: {
      // Workspace
      workspace: 'Arbeitsbereich',
      // Productivity
      productivity: 'Produktivität',
      // Security & Legal
      securityLegal: 'Sicherheit & Recht',
    },
  },
};

export default nav;
