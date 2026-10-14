import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** es: translate every '' — the English is in the comment above it (translator notes in ../en/toolPage.ts). Missing or '' keys fall back to English. */
const toolPage: DeepPartial<Messages['toolPage']> = {
  // Breadcrumb
  breadcrumb: '',
  // {tool} tool
  toolSection: '',
  chips: {
    // Runs in your browser — no upload
    local: '',
    // Browser + secure cloud processing
    hybrid: '',
    // Secure cloud processing
    cloud: '',
    // PDF NOVA Pro
    pro: '',
    // Free — no sign-up
    free: '',
    // Not available yet
    notAvailable: '',
  },
  // {tool} is not available on this site yet. Explore the working alternatives below.
  unavailableIntro: '',
  // How to use {tool}
  howToTitle: '',
  // Why use {tool} on {brand}
  whyTitle: '',
  // Processing on your device
  privacyLocalTitle: '',
  // How your files are handled
  privacyOtherTitle: '',
  privacy: {
    // Document text, the file name and your questions are sent through PDF NOVA to Anthropic to generate the response. The original PDF stays in your browser. PDF NOVA does not save this content to a database or application logs; the provider has its own retention and data-use terms.
    ai: '',
    // The in-browser converter processes your PDF on your device without uploading it. If the optional cloud engine is available and you choose it, your file is sent to the configured conversion provider, which has its own retention terms.
    pdfToWord: '',
    // {tool} processes your file in your browser on your device. The file is not uploaded for processing. Download the result to keep a permanent copy. Your active PDF is saved locally in this browser for recovery across refreshes. Close Document removes it; recovery expires after 24 hours and is cleaned up when PDF NOVA next opens. Unsaved changes are not restored.
    local: '',
    // Your file is sent to the configured conversion service to produce the result. PDF NOVA does not keep a document history or log document contents. Its local converter removes temporary files after each request; external providers have their own retention terms.
    cloud: '',
  },
  // Related PDF tools
  relatedTitle: '',
  // Frequently asked questions
  faqTitle: '',
  unavailable: {
    // {tool} is not available yet
    notAvailableTitle: '',
    // {tool} is coming soon
    comingSoonTitle: '',
    // {tool} is not open for use on this site yet. Try one of the available tools below while access to this service is being prepared.
    notAvailableBody: '',
    // {tool} is planned but not implemented yet. You can use the available tools below today.
    comingSoonBody: '',
    // Available today
    availableToday: '',
    // Browse all tools
    browseAll: '',
  },
  card: {
    // Launch
    launch: '',
    // Coming soon
    comingSoon: '',
  },
};

export default toolPage;
