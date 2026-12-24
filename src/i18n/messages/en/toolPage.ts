/**
 * Tool landing pages (/merge-pdf …): the shared frame around each tool — hero chips, section headings,
 * privacy notes, the "not available" state — and tool cards. Each tool's own copy (name, H1, intro,
 * how-to, FAQ) is in tools/<category>.ts. {tool} = the tool's translated name, {brand} = PDF NOVA.
 */
const toolPage = {
  /** aria-label of the breadcrumb <nav>. */
  breadcrumb: 'Breadcrumb',
  /** aria-label of the section that holds the tool itself. */
  toolSection: '{tool} tool',
  /** Hero chips. */
  chips: {
    local: 'Runs in your browser — no upload',
    hybrid: 'Browser + secure cloud processing',
    cloud: 'Secure cloud processing',
    pro: 'PDF NOVA Pro',
    free: 'Free — no sign-up',
    notAvailable: 'Not available yet',
  },
  /** Replaces the intro when the tool cannot be used on this site. */
  unavailableIntro: '{tool} is not available on this site yet. Explore the working alternatives below.',
  howToTitle: 'How to use {tool}',
  whyTitle: 'Why use {tool} on {brand}',
  /** Heading of the privacy box: tools that run on the device / everything else. */
  privacyLocalTitle: 'Processing on your device',
  privacyOtherTitle: 'How your files are handled',
  /** Privacy box text by processing route. Keep every caveat — this is what users rely on. */
  privacy: {
    ai: 'Document text, the file name and your questions are sent through PDF NOVA to Groq to generate the response. The original PDF stays in your browser. PDF NOVA does not save this content to a database or application logs; the provider has its own retention and data-use terms.',
    pdfToWord:
      'The in-browser converter processes your PDF on your device without uploading it. If the optional cloud engine is available and you choose it, your file is sent to the configured conversion provider, which has its own retention terms.',
    local:
      '{tool} processes your file in your browser on your device. The file is not uploaded for processing. Download the result to keep a permanent copy. Your active PDF is saved locally in this browser for recovery across refreshes. Close Document removes it; recovery expires after 24 hours and is cleaned up when PDF NOVA next opens. Unsaved changes are not restored.',
    cloud:
      'Your file is sent to the configured conversion service to produce the result. PDF NOVA does not keep a document history or log document contents. Its local converter removes temporary files after each request; external providers have their own retention terms.',
  },
  relatedTitle: 'Related PDF tools',
  guidesTitle: 'Guides for this tool',
  /** Tutorial video under the tool (click to load). {title} is the video's own (English) title. */
  video: {
    title: 'Video tutorial',
    play: 'Play the video: {title}',
    note: 'The video loads from YouTube (youtube-nocookie.com) only when you press play.',
  },
  faqTitle: 'Frequently asked questions',
  /** Placeholder shown instead of the tool when it cannot be used yet. */
  unavailable: {
    notAvailableTitle: '{tool} is not available yet',
    comingSoonTitle: '{tool} is coming soon',
    notAvailableBody:
      '{tool} is not open for use on this site yet. Try one of the available tools below while access to this service is being prepared.',
    comingSoonBody: '{tool} is planned but not implemented yet. You can use the available tools below today.',
    availableToday: 'Available today',
    browseAll: 'Browse all tools',
  },
  /** Tool cards (directory, related tools). */
  card: {
    /** aria-label of the (i) button that shows a tool's description. {tool} = tool name. */
    info: 'About {tool}',
  },
};

export default toolPage;
