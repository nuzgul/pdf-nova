/**
 * Building blocks shared by the cloud tools (src/features/cloud/CloudShared.tsx): Convert, OCR / Repair, the AI
 * tools and Translate PDF. Sent with each of those tool pages (BORROWED in the tool page). The upload and
 * privacy texts are legal-style disclosures: keep their meaning exact (what leaves the device, what is kept).
 */
const cloudShared = {
  /** Statement shown before anything is uploaded: the file is sent to our server, processed and returned. */
  upload: {
    /** Tools that take any document (Word, Excel, images…). */
    file: 'This tool runs on our server: your file is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.',
    /** Tools that take a PDF. */
    pdf: 'This tool runs on our server: your PDF is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.',
    /** Link to the privacy page, after the sentence. */
    privacy: 'Privacy details',
  },

  /** Shown when the tool needs a paid plan: before any work, or after the server's refusal (errors.api.upgradeRequired). */
  upgrade: {
    /** Link to the pricing page. */
    seePlans: 'See plans',
    /** Link to the sign-in page, for visitors without an account (a Pro account unlocks the tool). */
    signIn: 'Sign in',
    /** Shown before work starts when the visitor's plan lacks the tool. {plan} is the plan name. */
    required: 'This tool is part of the {plan} plan.',
  },

  /** AI tools, signed-in plans with AI: this month's AI allowance. {percent} is a number, {date} e.g. "1 November". */
  allowance: {
    used: 'AI allowance: {percent}% used this month · renews on {date}',
    usedUp: 'This month’s AI allowance is used up · renews on {date}',
  },

  /** Under the chosen file's name. {size} is a formatted size, e.g. "1.2 MB". */
  fileSummary: '{size} • uploaded only when you start',

  /** Why the chosen file was refused. */
  rejected: {
    type: 'This file type is not supported by this tool.',
    /** {max} is a whole number of megabytes. */
    size: 'Files up to {max} MB are supported. Compress or split the file first, then try again.',
  },

  /** Result card of Convert and OCR / Repair. */
  checksumNote: 'Checksum computed on this device for the file you received.',
};

export default cloudShared;
