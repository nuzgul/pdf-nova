import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/support.ts). Missing or '' keys fall back to English. */
const support: DeepPartial<WorkspaceMessages['support']> = {
  meta: {
    // Help & Support
    title: '',
    // Contact the PDF NOVA team: ask a question or report a problem, and follow the answers to your support tickets.
    description: '',
    // Support ticket {ref}
    ticketTitle: '',
  },
  page: {
    // Help & Support
    eyebrow: '',
    // How can we help?
    heading: '',
    // Ask a question or tell us about a problem. No account is needed: we reply by email and on your ticket page.
    intro: '',
    // The support form is not available on this site right now. Please email {email} instead.
    notConfigured: '',
    // Prefer email? Write to {email}.
    emailUs: '',
    // Never send passwords. Attach a document only if it helps us understand the problem, and remove anything confidential first.
    privacy: '',
  },
  form: {
    // Send a request
    title: '',
    // Name
    name: '',
    // Email
    email: '',
    // We reply to the email address of your account.
    emailAccount: '',
    // Subject
    subject: '',
    // Topic
    category: '',
    // Message
    message: '',
    // What did you do, what did you expect and what happened? Up to {max} characters.
    messageHint: '',
    // Attachment (optional)
    attachment: '',
    // One PDF, PNG, JPEG or TXT file, up to {size} MB.
    attachmentHint: '',
    // Leave this field empty
    honeypot: '',
    // Send request
    submit: '',
    // Sending…
    sending: '',
    // Request sent
    successTitle: '',
    // Your ticket number is {ref}.
    successRef: '',
    // We sent a confirmation to {email}.
    successEmailed: '',
    // We sent a confirmation with a private link to this ticket to {email}. Keep that email: the link is how you follow the conversation.
    successGuestEmailed: '',
    // No confirmation email could be sent right now. You can follow this ticket in My support tickets.
    successNoEmail: '',
    // The confirmation email could not be sent, so you will not receive a link to this ticket. Keep this number and mention it if you write to {email}.
    successGuestNoEmail: '',
    // Open the ticket
    viewTicket: '',
    // Send another request
    another: '',
  },
  categories: {
    // General question
    general: '',
    // A PDF tool
    pdf_tool: '',
    // File conversion
    conversion: '',
    // AI features
    ai: '',
    // Account and sign-in
    account: '',
    // Billing
    billing: '',
    // Payment
    payment: '',
    // Refund
    refund: '',
    // Bug report
    bug: '',
    // Feature request
    feature: '',
    // Other
    other: '',
  },
  statuses: {
    // Open
    open: '',
    // In progress
    in_progress: '',
    // Waiting for your reply
    waiting_customer: '',
    // Resolved
    resolved: '',
    // Closed
    closed: '',
  },
  list: {
    // My support tickets
    title: '',
    // You have not opened any support tickets yet.
    empty: '',
    // Ticket
    ref: '',
    // Subject
    subject: '',
    // Status
    status: '',
    // Last update
    updated: '',
    // {signIn} to see the support tickets of your account.
    signIn: '',
    // Sign in
    signInLink: '',
  },
  ticket: {
    // Help & Support
    back: '',
    // Opened {date}
    opened: '',
    // Topic
    category: '',
    // Status
    status: '',
    // Conversation
    conversation: '',
    // You
    you: '',
    // PDF NOVA support
    team: '',
    // Attachment
    attachment: '',
    // Your reply
    replyLabel: '',
    // Send reply
    send: '',
    // Sending…
    sending: '',
    // Reply sent.
    sent: '',
    // Replying reopens the ticket.
    reopenNote: '',
    // Close ticket
    close: '',
    // Close this ticket? You can reply later to reopen it.
    closeConfirm: '',
    // This ticket is closed. Reply to reopen it.
    closed: '',
    // This page is private: anyone with its link can read and answer this ticket. Do not share the link.
    guestNote: '',
  },
  accountCard: {
    // Help & Support
    title: '',
    // Questions, problems and your support tickets
    description: '',
    // Contact the PDF NOVA team and follow the answers to your requests.
    body: '',
    // Open Help & Support
    link: '',
  },
  email: {
    // We received your request {ref}
    confirmSubject: '',
    // We received your request
    confirmHeading: '',
    // Thank you for contacting PDF NOVA. Your ticket number is {ref} (“{subject}”). We will reply by email and on the ticket page.
    confirmBody: '',
    // The button below is your private link to this ticket. Keep this email and do not forward it: anyone with the link can read and answer the ticket.
    confirmGuest: '',
    // Open your ticket
    open: '',
    // New reply to your request {ref}
    replySubject: '',
    // The PDF NOVA team replied
    replyHeading: '',
    // Reply to your ticket {ref} (“{subject}”):
    replyIntro: '',
    // To answer, open the private link in the confirmation email for {ref}.
    replyGuest: '',
    // If the button does not work, copy this link into your browser:
    linkFallback: '',
    // This email is about your support request on the PDF NOVA website ({url}).
    footer: '',
  },
};

export default support;
