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
    // Home, PDF Tools, AI Workspace
    home: 'Startseite',
    pdfTools: 'PDF-Werkzeuge',
    aiWorkspace: 'KI-Arbeitsbereich',
    // Dashboard
    dashboard: 'Dashboard',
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
    // Help & Support
    helpSupport: 'Hilfe & Support',
    blog: 'Blog',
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
    about: 'Über uns',
    contact: 'Kontakt',
  },
  // Primary
  primary: 'Hauptmenü',
  // Try Premium
  tryPremium: 'Premium testen',
  sections: {
    // Popular tools
    popularTools: 'Beliebte Werkzeuge',
    // Account
    account: 'Konto',
    // Workspace
    workspace: 'Arbeitsbereich',
  },
  app: {
    // Workspace navigation
    workspaceNav: 'Navigation des Arbeitsbereichs',
    // Core tools
    coreTools: 'Kernwerkzeuge',
    // Search tools…
    searchPlaceholder: 'Werkzeuge suchen…',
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

    legalNav: 'Rechtliches',
    // Core tools run locally in your browser
    localNote: 'Zentrale Werkzeuge laufen lokal in Ihrem Browser',
    // Created by {brand}
    credit: 'Erstellt von {brand}',
    // Contact
    contact: 'Kontakt',
    // Support
    support: 'Support',
    columns: {
      // Editing & composing
      editing: 'Bearbeiten & Gestalten',
      // Convert & organize
      convert: 'Konvertieren & Organisieren',
      // Sign & protect
      sign: 'Signieren & Schützen',
      // Workspace
      workspace: 'Arbeitsbereich',
    },
  },
};

export default nav;
