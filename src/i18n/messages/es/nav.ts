import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const nav: DeepPartial<Messages['nav']> = {
  items: {
    // Tools & Features
    toolsFeatures: 'Herramientas y funciones',
    // AI Copilot
    aiCopilot: 'Copiloto de IA',
    // Convert
    convert: 'Convertir',
    // Edit PDF
    editPdf: 'Editar PDF',
    // Create PDF
    createPdf: 'Crear PDF',
    // Pricing
    pricing: 'Precios',
    // Home Dashboard
    homeDashboard: 'Panel de inicio',
    // Dashboard
    dashboard: 'Panel',
    // PDF Studio
    pdfStudio: 'Estudio PDF',
    // All Tools
    allTools: 'Todas las herramientas',
    // Files & Cloud
    filesCloud: 'Archivos y nube',
    // Merge PDF
    mergePdf: 'Unir PDF',
    // Split PDF
    splitPdf: 'Dividir PDF',
    // Compress PDF
    compressPdf: 'Comprimir PDF',
    // PDF to JPG
    pdfToJpg: 'PDF a JPG',
    // Image to PDF
    imageToPdf: 'Imagen a PDF',
    // Organize Pages
    organizePages: 'Organizar páginas',
    // Unlock PDF
    unlockPdf: 'Desbloquear PDF',
    // Crop PDF
    cropPdf: 'Recortar PDF',
    // Account
    account: 'Cuenta',
    // Sign in or account
    signInOrAccount: 'Iniciar sesión o cuenta',
    // Subscription
    subscription: 'Suscripción',
    // Settings
    settings: 'Ajustes',
    // PDF Editor
    pdfEditor: 'Editor de PDF',
    // Ask PDF
    askPdf: 'Preguntar al PDF',
    // AI Summarizer
    aiSummarizer: 'Resumen con IA',
    // PDF to Word
    pdfToWord: 'PDF a Word',
    // Protect PDF
    protectPdf: 'Proteger PDF',
    // Redact PDF
    redactPdf: 'Censurar PDF',
    // Privacy & Files
    privacyFiles: 'Privacidad y archivos',
    privacyPolicy: 'Política de privacidad',
    termsOfUse: 'Condiciones de uso',
    deleteAccount: 'Eliminar la cuenta',
  },
  // Primary
  primary: 'Principal',
  // Try {brand}
  tryBrand: 'Probar {brand}',
  sections: {
    // Popular tools
    popularTools: 'Herramientas populares',
    // Account
    account: 'Cuenta',
    // Workspace
    workspace: 'Espacio de trabajo',
    // Tools Studio
    toolsStudio: 'Estudio de herramientas',
  },
  app: {
    // STUDIO
    studio: 'ESTUDIO',
    // Workspace navigation
    workspaceNav: 'Navegación del espacio de trabajo',
    // Core tools
    coreTools: 'Herramientas principales',
    // Local
    local: 'Local',
    // Local tools keep files on this device
    localNote: 'Las herramientas locales mantienen los archivos en este dispositivo',
    // Search tools… (⌘K)
    searchPlaceholder: 'Buscar herramientas… (⌘K)',
    // Local tools • Files stay on this device
    localStatus: 'Herramientas locales • Los archivos permanecen en este dispositivo',
  },
  footer: {
    // Online PDF tools for editing, converting, organizing and understanding documents. Core tools run entirely in your browser.
    about:
      'Herramientas PDF en línea para editar, convertir, organizar y comprender documentos. Las herramientas principales se ejecutan íntegramente en su navegador.',
    // Browser-based processing
    browserProcessing: 'Procesamiento en el navegador',
    // No sign-up required
    noSignUp: 'No requiere registro',
    // © {year} {brand}. All rights reserved.
    rights: '© {year} {brand}. Todos los derechos reservados.',
    // Core tools run locally in your browser
    localNote: 'Las herramientas principales se ejecutan localmente en su navegador',
    // Contact
    contact: 'Contacto',
    // Support
    support: 'Soporte',
    columns: {
      // Workspace
      workspace: 'Espacio de trabajo',
      // Productivity
      productivity: 'Productividad',
      // Security & Legal
      securityLegal: 'Seguridad y legal',
    },
  },
};

export default nav;
