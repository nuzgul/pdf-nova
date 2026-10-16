import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/support.ts). Missing or '' keys fall back to English. */
const support: DeepPartial<WorkspaceMessages['support']> = {
  meta: {
    // Help & Support
    title: 'Aiuto e assistenza',
    // Contact the PDF NOVA team: ask a question or report a problem, and follow the answers to your support tickets.
    description:
      'Contatta il team di PDF NOVA: fai una domanda o segnala un problema e segui le risposte alle tue richieste di assistenza.',
    // Support ticket {ref}
    ticketTitle: 'Richiesta di assistenza {ref}',
  },
  page: {
    // Help & Support
    eyebrow: 'Aiuto e assistenza',
    // How can we help?
    heading: 'Come possiamo aiutarti?',
    // Ask a question or tell us about a problem. No account is needed: we reply by email and on your ticket page.
    intro:
      'Fai una domanda o descrivi un problema. Non serve un account: rispondiamo via email e sulla pagina della tua richiesta.',
    // The support form is not available on this site right now. Please email {email} instead.
    notConfigured:
      'Il modulo di assistenza non è disponibile su questo sito al momento. Scrivi invece a {email}.',
    // Prefer email? Write to {email}.
    emailUs: 'Preferisci l’email? Scrivi a {email}.',
    // Never send passwords. Attach a document only if it helps us understand the problem, and remove anything confidential first.
    privacy:
      'Non inviare mai password. Allega un documento solo se ci aiuta a capire il problema e rimuovi prima qualsiasi contenuto riservato.',
  },
  form: {
    // Send a request
    title: 'Invia una richiesta',
    // Name
    name: 'Nome',
    // Email
    email: 'Email',
    // We reply to the email address of your account.
    emailAccount: 'Rispondiamo all’indirizzo email del tuo account.',
    // Subject
    subject: 'Oggetto',
    // Topic
    category: 'Argomento',
    // Message
    message: 'Messaggio',
    // What did you do, what did you expect and what happened? Up to {max} characters.
    messageHint: 'Cosa hai fatto, cosa ti aspettavi e cosa è successo? Fino a {max} caratteri.',
    // Attachment (optional)
    attachment: 'Allegato (facoltativo)',
    // One PDF, PNG, JPEG or TXT file, up to {size} MB.
    attachmentHint: 'Un file PDF, PNG, JPEG o TXT, fino a {size} MB.',
    // Leave this field empty
    honeypot: 'Lascia vuoto questo campo',
    // Send request
    submit: 'Invia richiesta',
    // Sending…
    sending: 'Invio in corso…',
    // Request sent
    successTitle: 'Richiesta inviata',
    // Your ticket number is {ref}.
    successRef: 'Il numero della tua richiesta è {ref}.',
    // We sent a confirmation to {email}.
    successEmailed: 'Abbiamo inviato una conferma a {email}.',
    // We sent a confirmation with a private link to this ticket to {email}. Keep that email: the link is how you follow the conversation.
    successGuestEmailed:
      'Abbiamo inviato a {email} una conferma con un link privato a questa richiesta. Conserva quell’email: il link ti permette di seguire la conversazione.',
    // No confirmation email could be sent right now. You can follow this ticket in My support tickets.
    successNoEmail:
      'Al momento non è stato possibile inviare l’email di conferma. Puoi seguire questa richiesta in Le mie richieste di assistenza.',
    // The confirmation email could not be sent, so you will not receive a link to this ticket. Keep this number and mention it if you write to {email}.
    successGuestNoEmail:
      'Non è stato possibile inviare l’email di conferma, quindi non riceverai un link a questa richiesta. Annota questo numero e indicalo se scrivi a {email}.',
    // Could not reach the server. Check your connection and try again.
    networkError: 'Impossibile raggiungere il server. Controlla la connessione e riprova.',
    // Open the ticket
    viewTicket: 'Apri la richiesta',
    // Send another request
    another: 'Invia un’altra richiesta',
  },
  categories: {
    // General question
    general: 'Domanda generale',
    // A PDF tool
    pdf_tool: 'Uno strumento PDF',
    // File conversion
    conversion: 'Conversione di file',
    // AI features
    ai: 'Funzioni di IA',
    // Account and sign-in
    account: 'Account e accesso',
    // Billing
    billing: 'Fatturazione',
    // Payment
    payment: 'Pagamento',
    // Refund
    refund: 'Rimborso',
    // Bug report
    bug: 'Segnalazione di bug',
    // Feature request
    feature: 'Richiesta di funzionalità',
    // Other
    other: 'Altro',
  },
  statuses: {
    // Open
    open: 'Aperta',
    // In progress
    in_progress: 'In lavorazione',
    // Waiting for your reply
    waiting_customer: 'In attesa della tua risposta',
    // Resolved
    resolved: 'Risolta',
    // Closed
    closed: 'Chiusa',
  },
  list: {
    // My support tickets
    title: 'Le mie richieste di assistenza',
    // You have not opened any support tickets yet.
    empty: 'Non hai ancora aperto richieste di assistenza.',
    // {signIn} to see the support tickets of your account.
    signIn: '{signIn} per vedere le richieste di assistenza del tuo account.',
    // Sign in
    signInLink: 'Accedi',
  },
  ticket: {
    // Help & Support
    back: 'Aiuto e assistenza',
    // Opened {date}
    opened: 'Aperta il {date}',
    // Topic
    category: 'Argomento',
    // Status
    status: 'Stato',
    // Conversation
    conversation: 'Conversazione',
    // You
    you: 'Tu',
    // PDF NOVA support
    team: 'Assistenza PDF NOVA',
    // Attachment
    attachment: 'Allegato',
    // Your reply
    replyLabel: 'La tua risposta',
    // Send reply
    send: 'Invia risposta',
    // Sending…
    sending: 'Invio in corso…',
    // Reply sent.
    sent: 'Risposta inviata.',
    // Replying reopens the ticket.
    reopenNote: 'Rispondendo, la richiesta viene riaperta.',
    // Close ticket
    close: 'Chiudi richiesta',
    // Close this ticket? You can reply later to reopen it.
    closeConfirm: 'Chiudere questa richiesta? Potrai rispondere più tardi per riaprirla.',
    // This ticket is closed. Reply to reopen it.
    closed: 'Questa richiesta è chiusa. Rispondi per riaprirla.',
    // This page is private: anyone with its link can read and answer this ticket. Do not share the link.
    guestNote:
      'Questa pagina è privata: chiunque abbia il link può leggere e rispondere a questa richiesta. Non condividere il link.',
  },
  accountCard: {
    // Help & Support
    title: 'Aiuto e assistenza',
    // Questions, problems and your support tickets
    description: 'Domande, problemi e le tue richieste di assistenza',
    // Contact the PDF NOVA team and follow the answers to your requests.
    body: 'Contatta il team di PDF NOVA e segui le risposte alle tue richieste.',
    // Open Help & Support
    link: 'Apri Aiuto e assistenza',
  },
  email: {
    // We received your request {ref}
    confirmSubject: 'Abbiamo ricevuto la tua richiesta {ref}',
    // We received your request
    confirmHeading: 'Abbiamo ricevuto la tua richiesta',
    // Thank you for contacting PDF NOVA. Your ticket number is {ref} (“{subject}”). We will reply by email and on the ticket page.
    confirmBody:
      'Grazie per aver contattato PDF NOVA. Il numero della tua richiesta è {ref} («{subject}»). Ti risponderemo via email e sulla pagina della richiesta.',
    // The button below is your private link to this ticket. Keep this email and do not forward it: anyone with the link can read and answer the ticket.
    confirmGuest:
      'Il pulsante qui sotto è il tuo link privato a questa richiesta. Conserva questa email e non inoltrarla: chiunque abbia il link può leggere e rispondere alla richiesta.',
    // Open your ticket
    open: 'Apri la tua richiesta',
    // New reply to your request {ref}
    replySubject: 'Nuova risposta alla tua richiesta {ref}',
    // The PDF NOVA team replied
    replyHeading: 'Il team di PDF NOVA ha risposto',
    // Reply to your ticket {ref} (“{subject}”):
    replyIntro: 'Risposta alla tua richiesta {ref} («{subject}»):',
    // To answer, open the private link in the confirmation email for {ref}.
    replyGuest: 'Per rispondere, apri il link privato nell’email di conferma di {ref}.',
    // If the button does not work, copy this link into your browser:
    linkFallback: 'Se il pulsante non funziona, copia questo link nel browser:',
    // This email is about your support request on the PDF NOVA website ({url}).
    footer: 'Questa email riguarda la tua richiesta di assistenza sul sito di PDF NOVA ({url}).',
  },
};

export default support;
