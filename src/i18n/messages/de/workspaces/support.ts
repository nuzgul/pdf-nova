import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/support.ts). Missing or '' keys fall back to English. */
const support: DeepPartial<WorkspaceMessages['support']> = {
  meta: {
    // Help & Support
    title: 'Hilfe & Support',
    // Contact the PDF NOVA team: ask a question or report a problem, and follow the answers to your support tickets.
    description:
      'Kontaktieren Sie das PDF NOVA Team: Stellen Sie eine Frage oder melden Sie ein Problem und verfolgen Sie die Antworten auf Ihre Support-Anfragen.',
    // Support ticket {ref}
    ticketTitle: 'Support-Anfrage {ref}',
  },
  page: {
    // Help & Support
    eyebrow: 'Hilfe & Support',
    // How can we help?
    heading: 'Wie können wir helfen?',
    // Ask a question or tell us about a problem. No account is needed: we reply by email and on your ticket page.
    intro:
      'Stellen Sie eine Frage oder schildern Sie ein Problem. Kein Konto nötig: Wir antworten per E-Mail und auf der Seite Ihrer Anfrage.',
    // The support form is not available on this site right now. Please email {email} instead.
    notConfigured:
      'Das Support-Formular ist auf dieser Website derzeit nicht verfügbar. Bitte schreiben Sie stattdessen an {email}.',
    // Prefer email? Write to {email}.
    emailUs: 'Lieber per E-Mail? Schreiben Sie an {email}.',
    // Never send passwords. Attach a document only if it helps us understand the problem, and remove anything confidential first.
    privacy:
      'Senden Sie niemals Passwörter. Hängen Sie ein Dokument nur an, wenn es uns hilft, das Problem zu verstehen, und entfernen Sie vorher alles Vertrauliche.',
  },
  form: {
    // Send a request
    title: 'Anfrage senden',
    // Name
    name: 'Name',
    // Email
    email: 'E-Mail',
    // We reply to the email address of your account.
    emailAccount: 'Wir antworten an die E-Mail-Adresse Ihres Kontos.',
    // Subject
    subject: 'Betreff',
    // Topic
    category: 'Thema',
    // Message
    message: 'Nachricht',
    // What did you do, what did you expect and what happened? Up to {max} characters.
    messageHint: 'Was haben Sie getan, was haben Sie erwartet und was ist passiert? Bis zu {max} Zeichen.',
    // Attachment (optional)
    attachment: 'Anhang (optional)',
    // One PDF, PNG, JPEG or TXT file, up to {size} MB.
    attachmentHint: 'Eine PDF-, PNG-, JPEG- oder TXT-Datei, bis zu {size} MB.',
    // Leave this field empty
    honeypot: 'Dieses Feld leer lassen',
    // Send request
    submit: 'Anfrage senden',
    // Sending…
    sending: 'Wird gesendet…',
    // Request sent
    successTitle: 'Anfrage gesendet',
    // Your ticket number is {ref}.
    successRef: 'Ihre Anfragenummer ist {ref}.',
    // We sent a confirmation to {email}.
    successEmailed: 'Wir haben eine Bestätigung an {email} gesendet.',
    // We sent a confirmation with a private link to this ticket to {email}. Keep that email: the link is how you follow the conversation.
    successGuestEmailed:
      'Wir haben eine Bestätigung mit einem privaten Link zu dieser Anfrage an {email} gesendet. Bewahren Sie diese E-Mail auf: Über den Link verfolgen Sie die Unterhaltung.',
    // No confirmation email could be sent right now. You can follow this ticket in My support tickets.
    successNoEmail:
      'Es konnte gerade keine Bestätigungs-E-Mail gesendet werden. Sie können diese Anfrage unter „Meine Support-Anfragen“ verfolgen.',
    // The confirmation email could not be sent, so you will not receive a link to this ticket. Keep this number and mention it if you write to {email}.
    successGuestNoEmail:
      'Die Bestätigungs-E-Mail konnte nicht gesendet werden, daher erhalten Sie keinen Link zu dieser Anfrage. Notieren Sie diese Nummer und geben Sie sie an, wenn Sie an {email} schreiben.',
    // Could not reach the server. Check your connection and try again.
    networkError: 'Der Server ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    // Open the ticket
    viewTicket: 'Anfrage öffnen',
    // Send another request
    another: 'Weitere Anfrage senden',
  },
  categories: {
    // General question
    general: 'Allgemeine Frage',
    // A PDF tool
    pdf_tool: 'Ein PDF-Werkzeug',
    // File conversion
    conversion: 'Dateikonvertierung',
    // AI features
    ai: 'KI-Funktionen',
    // Account and sign-in
    account: 'Konto und Anmeldung',
    // Billing
    billing: 'Abrechnung',
    // Payment
    payment: 'Zahlung',
    // Refund
    refund: 'Erstattung',
    // Bug report
    bug: 'Fehlerbericht',
    // Feature request
    feature: 'Funktionswunsch',
    // Other
    other: 'Sonstiges',
  },
  statuses: {
    // Open
    open: 'Offen',
    // In progress
    in_progress: 'In Bearbeitung',
    // Waiting for your reply
    waiting_customer: 'Wartet auf Ihre Antwort',
    // Resolved
    resolved: 'Gelöst',
    // Closed
    closed: 'Geschlossen',
  },
  list: {
    // My support tickets
    title: 'Meine Support-Anfragen',
    // You have not opened any support tickets yet.
    empty: 'Sie haben noch keine Support-Anfragen gestellt.',
    // {signIn} to see the support tickets of your account.
    signIn: '{signIn}, um die Support-Anfragen Ihres Kontos zu sehen.',
    // Sign in
    signInLink: 'Melden Sie sich an',
  },
  ticket: {
    // Help & Support
    back: 'Hilfe & Support',
    // Opened {date}
    opened: 'Erstellt am {date}',
    // Topic
    category: 'Thema',
    // Status
    status: 'Status',
    // Conversation
    conversation: 'Unterhaltung',
    // You
    you: 'Sie',
    // PDF NOVA support
    team: 'PDF NOVA Support',
    // Attachment
    attachment: 'Anhang',
    // Your reply
    replyLabel: 'Ihre Antwort',
    // Send reply
    send: 'Antwort senden',
    // Sending…
    sending: 'Wird gesendet…',
    // Reply sent.
    sent: 'Antwort gesendet.',
    // Replying reopens the ticket.
    reopenNote: 'Eine Antwort öffnet die Anfrage wieder.',
    // Close ticket
    close: 'Anfrage schließen',
    // Close this ticket? You can reply later to reopen it.
    closeConfirm: 'Diese Anfrage schließen? Sie können später antworten, um sie wieder zu öffnen.',
    // This ticket is closed. Reply to reopen it.
    closed: 'Diese Anfrage ist geschlossen. Antworten Sie, um sie wieder zu öffnen.',
    // This page is private: anyone with its link can read and answer this ticket. Do not share the link.
    guestNote:
      'Diese Seite ist privat: Jeder mit dem Link kann diese Anfrage lesen und beantworten. Geben Sie den Link nicht weiter.',
  },
  accountCard: {
    // Help & Support
    title: 'Hilfe & Support',
    // Questions, problems and your support tickets
    description: 'Fragen, Probleme und Ihre Support-Anfragen',
    // Contact the PDF NOVA team and follow the answers to your requests.
    body: 'Kontaktieren Sie das PDF NOVA Team und verfolgen Sie die Antworten auf Ihre Anfragen.',
    // Open Help & Support
    link: 'Hilfe & Support öffnen',
  },
  email: {
    // We received your request {ref}
    confirmSubject: 'Wir haben Ihre Anfrage {ref} erhalten',
    // We received your request
    confirmHeading: 'Wir haben Ihre Anfrage erhalten',
    // Thank you for contacting PDF NOVA. Your ticket number is {ref} (“{subject}”). We will reply by email and on the ticket page.
    confirmBody:
      'Vielen Dank, dass Sie PDF NOVA kontaktiert haben. Ihre Anfragenummer ist {ref} („{subject}“). Wir antworten per E-Mail und auf der Seite der Anfrage.',
    // The button below is your private link to this ticket. Keep this email and do not forward it: anyone with the link can read and answer the ticket.
    confirmGuest:
      'Die Schaltfläche unten ist Ihr privater Link zu dieser Anfrage. Bewahren Sie diese E-Mail auf und leiten Sie sie nicht weiter: Jeder mit dem Link kann die Anfrage lesen und beantworten.',
    // Open your ticket
    open: 'Ihre Anfrage öffnen',
    // New reply to your request {ref}
    replySubject: 'Neue Antwort auf Ihre Anfrage {ref}',
    // The PDF NOVA team replied
    replyHeading: 'Das PDF NOVA Team hat geantwortet',
    // Reply to your ticket {ref} (“{subject}”):
    replyIntro: 'Antwort auf Ihre Anfrage {ref} („{subject}“):',
    // To answer, open the private link in the confirmation email for {ref}.
    replyGuest: 'Um zu antworten, öffnen Sie den privaten Link aus der Bestätigungs-E-Mail zu {ref}.',
    // If the button does not work, copy this link into your browser:
    linkFallback: 'Falls die Schaltfläche nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:',
    // This email is about your support request on the PDF NOVA website ({url}).
    footer: 'Diese E-Mail betrifft Ihre Support-Anfrage auf der PDF NOVA Website ({url}).',
  },
};

export default support;
