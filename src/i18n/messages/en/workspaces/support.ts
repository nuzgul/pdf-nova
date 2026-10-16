/**
 * Help & Support (/support, /support/ticket/<ref>): the support form, "My support tickets", the ticket page, the
 * Help & Support card on the account page and the emails sent to customers. Private pages (noindex).
 * Keep "PDF NOVA" untranslated. {ref} is a ticket number such as PN-2026-000123.
 */
const support = {
  meta: {
    title: 'Help & Support',
    description:
      'Contact the PDF NOVA team: ask a question or report a problem, and follow the answers to your support tickets.',
    /** Browser tab title of a ticket page. */
    ticketTitle: 'Support ticket {ref}',
  },
  page: {
    eyebrow: 'Help & Support',
    heading: 'How can we help?',
    intro:
      'Ask a question or tell us about a problem. No account is needed: we reply by email and on your ticket page.',
    /** {email} is the support email address. */
    notConfigured: 'The support form is not available on this site right now. Please email {email} instead.',
    emailUs: 'Prefer email? Write to {email}.',
    privacy:
      'Never send passwords. Attach a document only if it helps us understand the problem, and remove anything confidential first.',
  },
  form: {
    title: 'Send a request',
    name: 'Name',
    email: 'Email',
    /** Under the (read-only) email field when signed in. */
    emailAccount: 'We reply to the email address of your account.',
    subject: 'Subject',
    /** The category select. */
    category: 'Topic',
    message: 'Message',
    /** {max} is a number of characters. */
    messageHint: 'What did you do, what did you expect and what happened? Up to {max} characters.',
    attachment: 'Attachment (optional)',
    /** {size} is a number of megabytes. */
    attachmentHint: 'One PDF, PNG, JPEG or TXT file, up to {size} MB.',
    /** Label of a hidden anti-spam field: people never see it, screen readers skip it. */
    honeypot: 'Leave this field empty',
    submit: 'Send request',
    sending: 'Sending…',
    successTitle: 'Request sent',
    successRef: 'Your ticket number is {ref}.',
    /** {email} is the address the confirmation went to. */
    successEmailed: 'We sent a confirmation to {email}.',
    successGuestEmailed:
      'We sent a confirmation with a private link to this ticket to {email}. Keep that email: the link is how you follow the conversation.',
    successNoEmail:
      'No confirmation email could be sent right now. You can follow this ticket in My support tickets.',
    /** {email} is the support email address. */
    successGuestNoEmail:
      'The confirmation email could not be sent, so you will not receive a link to this ticket. Keep this number and mention it if you write to {email}.',
    /** Shown when the request could not reach the server. */
    networkError: 'Could not reach the server. Check your connection and try again.',
    viewTicket: 'Open the ticket',
    another: 'Send another request',
  },
  categories: {
    general: 'General question',
    pdf_tool: 'A PDF tool',
    conversion: 'File conversion',
    ai: 'AI features',
    account: 'Account and sign-in',
    billing: 'Billing',
    payment: 'Payment',
    refund: 'Refund',
    bug: 'Bug report',
    feature: 'Feature request',
    other: 'Other',
  },
  statuses: {
    open: 'Open',
    in_progress: 'In progress',
    waiting_customer: 'Waiting for your reply',
    resolved: 'Resolved',
    closed: 'Closed',
  },
  list: {
    title: 'My support tickets',
    empty: 'You have not opened any support tickets yet.',
    /** Column headings. */
    ref: 'Ticket',
    subject: 'Subject',
    status: 'Status',
    updated: 'Last update',
    /** {signIn} is the link "Sign in" (key `signInLink`). */
    signIn: '{signIn} to see the support tickets of your account.',
    signInLink: 'Sign in',
  },
  ticket: {
    /** Link back to /support. */
    back: 'Help & Support',
    /** {date} is a date and time. */
    opened: 'Opened {date}',
    category: 'Topic',
    status: 'Status',
    conversation: 'Conversation',
    /** Author of the customer's own messages. */
    you: 'You',
    team: 'PDF NOVA support',
    attachment: 'Attachment',
    replyLabel: 'Your reply',
    send: 'Send reply',
    sending: 'Sending…',
    sent: 'Reply sent.',
    reopenNote: 'Replying reopens the ticket.',
    close: 'Close ticket',
    closeConfirm: 'Close this ticket? You can reply later to reopen it.',
    closed: 'This ticket is closed. Reply to reopen it.',
    guestNote:
      'This page is private: anyone with its link can read and answer this ticket. Do not share the link.',
  },
  /** Card on the account page. */
  accountCard: {
    title: 'Help & Support',
    description: 'Questions, problems and your support tickets',
    body: 'Contact the PDF NOVA team and follow the answers to your requests.',
    link: 'Open Help & Support',
  },
  /** Emails to the customer, in the language of the page they used. {subject} is the ticket subject. */
  email: {
    confirmSubject: 'We received your request {ref}',
    confirmHeading: 'We received your request',
    confirmBody:
      'Thank you for contacting PDF NOVA. Your ticket number is {ref} (“{subject}”). We will reply by email and on the ticket page.',
    confirmGuest:
      'The button below is your private link to this ticket. Keep this email and do not forward it: anyone with the link can read and answer the ticket.',
    open: 'Open your ticket',
    replySubject: 'New reply to your request {ref}',
    replyHeading: 'The PDF NOVA team replied',
    replyIntro: 'Reply to your ticket {ref} (“{subject}”):',
    replyGuest: 'To answer, open the private link in the confirmation email for {ref}.',
    linkFallback: 'If the button does not work, copy this link into your browser:',
    /** {url} is the website address. */
    footer: 'This email is about your support request on the PDF NOVA website ({url}).',
  },
};

export default support;
