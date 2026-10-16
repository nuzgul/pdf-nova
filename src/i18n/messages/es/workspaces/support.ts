import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/support.ts). Missing or '' keys fall back to English. */
const support: DeepPartial<WorkspaceMessages['support']> = {
  meta: {
    // Help & Support
    title: 'Ayuda y soporte',
    // Contact the PDF NOVA team: ask a question or report a problem, and follow the answers to your support tickets.
    description:
      'Contacta con el equipo de PDF NOVA: haz una pregunta o informa de un problema y sigue las respuestas a tus solicitudes de soporte.',
    // Support ticket {ref}
    ticketTitle: 'Solicitud de soporte {ref}',
  },
  page: {
    // Help & Support
    eyebrow: 'Ayuda y soporte',
    // How can we help?
    heading: '¿Cómo podemos ayudarte?',
    // Ask a question or tell us about a problem. No account is needed: we reply by email and on your ticket page.
    intro:
      'Haz una pregunta o cuéntanos un problema. No necesitas una cuenta: respondemos por correo electrónico y en la página de tu solicitud.',
    // The support form is not available on this site right now. Please email {email} instead.
    notConfigured:
      'El formulario de soporte no está disponible en este sitio en este momento. Escribe a {email}.',
    // Prefer email? Write to {email}.
    emailUs: '¿Prefieres el correo? Escribe a {email}.',
    // Never send passwords. Attach a document only if it helps us understand the problem, and remove anything confidential first.
    privacy:
      'Nunca envíes contraseñas. Adjunta un documento solo si nos ayuda a entender el problema y elimina antes cualquier información confidencial.',
  },
  form: {
    // Send a request
    title: 'Enviar una solicitud',
    // Name
    name: 'Nombre',
    // Email
    email: 'Correo electrónico',
    // We reply to the email address of your account.
    emailAccount: 'Respondemos a la dirección de correo de tu cuenta.',
    // Subject
    subject: 'Asunto',
    // Topic
    category: 'Tema',
    // Message
    message: 'Mensaje',
    // What did you do, what did you expect and what happened? Up to {max} characters.
    messageHint: '¿Qué hiciste, qué esperabas y qué ocurrió? Hasta {max} caracteres.',
    // Attachment (optional)
    attachment: 'Archivo adjunto (opcional)',
    // One PDF, PNG, JPEG or TXT file, up to {size} MB.
    attachmentHint: 'Un archivo PDF, PNG, JPEG o TXT, de hasta {size} MB.',
    // Leave this field empty
    honeypot: 'Deja este campo vacío',
    // Send request
    submit: 'Enviar solicitud',
    // Sending…
    sending: 'Enviando…',
    // Request sent
    successTitle: 'Solicitud enviada',
    // Your ticket number is {ref}.
    successRef: 'Tu número de solicitud es {ref}.',
    // We sent a confirmation to {email}.
    successEmailed: 'Hemos enviado una confirmación a {email}.',
    // We sent a confirmation with a private link to this ticket to {email}. Keep that email: the link is how you follow the conversation.
    successGuestEmailed:
      'Hemos enviado a {email} una confirmación con un enlace privado a esta solicitud. Guarda ese correo: el enlace es la forma de seguir la conversación.',
    // No confirmation email could be sent right now. You can follow this ticket in My support tickets.
    successNoEmail:
      'No se ha podido enviar el correo de confirmación en este momento. Puedes seguir esta solicitud en Mis solicitudes de soporte.',
    // The confirmation email could not be sent, so you will not receive a link to this ticket. Keep this number and mention it if you write to {email}.
    successGuestNoEmail:
      'No se ha podido enviar el correo de confirmación, así que no recibirás un enlace a esta solicitud. Guarda este número e indícalo si escribes a {email}.',
    // Could not reach the server. Check your connection and try again.
    networkError: 'No se puede conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.',
    // Open the ticket
    viewTicket: 'Abrir la solicitud',
    // Send another request
    another: 'Enviar otra solicitud',
  },
  categories: {
    // General question
    general: 'Pregunta general',
    // A PDF tool
    pdf_tool: 'Una herramienta PDF',
    // File conversion
    conversion: 'Conversión de archivos',
    // AI features
    ai: 'Funciones de IA',
    // Account and sign-in
    account: 'Cuenta e inicio de sesión',
    // Billing
    billing: 'Facturación',
    // Payment
    payment: 'Pago',
    // Refund
    refund: 'Reembolso',
    // Bug report
    bug: 'Informe de error',
    // Feature request
    feature: 'Sugerencia de función',
    // Other
    other: 'Otro',
  },
  statuses: {
    // Open
    open: 'Abierta',
    // In progress
    in_progress: 'En curso',
    // Waiting for your reply
    waiting_customer: 'Esperando tu respuesta',
    // Resolved
    resolved: 'Resuelta',
    // Closed
    closed: 'Cerrada',
  },
  list: {
    // My support tickets
    title: 'Mis solicitudes de soporte',
    // You have not opened any support tickets yet.
    empty: 'Todavía no has abierto ninguna solicitud de soporte.',
    // {signIn} to see the support tickets of your account.
    signIn: '{signIn} para ver las solicitudes de soporte de tu cuenta.',
    // Sign in
    signInLink: 'Inicia sesión',
  },
  ticket: {
    // Help & Support
    back: 'Ayuda y soporte',
    // Opened {date}
    opened: 'Abierta el {date}',
    // Topic
    category: 'Tema',
    // Status
    status: 'Estado',
    // Conversation
    conversation: 'Conversación',
    // You
    you: 'Tú',
    // PDF NOVA support
    team: 'Soporte de PDF NOVA',
    // Attachment
    attachment: 'Archivo adjunto',
    // Your reply
    replyLabel: 'Tu respuesta',
    // Send reply
    send: 'Enviar respuesta',
    // Sending…
    sending: 'Enviando…',
    // Reply sent.
    sent: 'Respuesta enviada.',
    // Replying reopens the ticket.
    reopenNote: 'Responder vuelve a abrir la solicitud.',
    // Close ticket
    close: 'Cerrar solicitud',
    // Close this ticket? You can reply later to reopen it.
    closeConfirm: '¿Cerrar esta solicitud? Puedes responder más tarde para volver a abrirla.',
    // This ticket is closed. Reply to reopen it.
    closed: 'Esta solicitud está cerrada. Responde para volver a abrirla.',
    // This page is private: anyone with its link can read and answer this ticket. Do not share the link.
    guestNote:
      'Esta página es privada: cualquiera con su enlace puede leer y responder esta solicitud. No compartas el enlace.',
  },
  accountCard: {
    // Help & Support
    title: 'Ayuda y soporte',
    // Questions, problems and your support tickets
    description: 'Preguntas, problemas y tus solicitudes de soporte',
    // Contact the PDF NOVA team and follow the answers to your requests.
    body: 'Contacta con el equipo de PDF NOVA y sigue las respuestas a tus solicitudes.',
    // Open Help & Support
    link: 'Abrir Ayuda y soporte',
  },
  email: {
    // We received your request {ref}
    confirmSubject: 'Hemos recibido tu solicitud {ref}',
    // We received your request
    confirmHeading: 'Hemos recibido tu solicitud',
    // Thank you for contacting PDF NOVA. Your ticket number is {ref} (“{subject}”). We will reply by email and on the ticket page.
    confirmBody:
      'Gracias por contactar con PDF NOVA. Tu número de solicitud es {ref} («{subject}»). Te responderemos por correo electrónico y en la página de la solicitud.',
    // The button below is your private link to this ticket. Keep this email and do not forward it: anyone with the link can read and answer the ticket.
    confirmGuest:
      'El botón de abajo es tu enlace privado a esta solicitud. Guarda este correo y no lo reenvíes: cualquiera con el enlace puede leer y responder la solicitud.',
    // Open your ticket
    open: 'Abrir tu solicitud',
    // New reply to your request {ref}
    replySubject: 'Nueva respuesta a tu solicitud {ref}',
    // The PDF NOVA team replied
    replyHeading: 'El equipo de PDF NOVA ha respondido',
    // Reply to your ticket {ref} (“{subject}”):
    replyIntro: 'Respuesta a tu solicitud {ref} («{subject}»):',
    // To answer, open the private link in the confirmation email for {ref}.
    replyGuest: 'Para responder, abre el enlace privado del correo de confirmación de {ref}.',
    // If the button does not work, copy this link into your browser:
    linkFallback: 'Si el botón no funciona, copia este enlace en tu navegador:',
    // This email is about your support request on the PDF NOVA website ({url}).
    footer: 'Este correo trata sobre tu solicitud de soporte en el sitio web de PDF NOVA ({url}).',
  },
};

export default support;
