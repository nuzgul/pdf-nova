import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/account.ts). Missing or '' keys fall back to English. */
const account: DeepPartial<Messages['account']> = {
  signIn: {
    meta: {
      // Sign in
      title: 'Accedi',
      // Sign in to your PDF NOVA account.
      description: 'Accedi al tuo account PDF NOVA.',
    },
    // Sign in
    title: 'Accedi',
    // Welcome back. Your files stay in your browser either way.
    intro: 'Bentornato. I tuoi file restano comunque nel tuo browser.',
    // Your email is verified. Sign in to continue.
    verified: 'Il tuo indirizzo email è stato verificato. Accedi per continuare.',
    // Your password was changed. Sign in with the new one.
    passwordChanged: 'La tua password è stata modificata. Accedi con la nuova password.',
    // New to PDF NOVA?
    footer: 'Non hai ancora un account PDF NOVA?',
    // Create an account
    footerLink: 'Crea un account',
  },
  signUp: {
    meta: {
      // Create account
      title: 'Crea account',
      // Create a free PDF NOVA account.
      description: 'Crea un account PDF NOVA gratuito.',
    },
    // Create account
    title: 'Crea account',
    // Free, with any email address. Every free tool also works without one.
    intro: 'Gratuito, con qualsiasi indirizzo email. Ogni strumento gratuito funziona anche senza.',
    // Already have an account?
    footer: 'Hai già un account?',
    // Sign in
    footerLink: 'Accedi',
  },
  forgotPassword: {
    meta: {
      // Reset password
      title: 'Reimposta password',
      // Reset the password of your PDF NOVA account.
      description: 'Reimposta la password del tuo account PDF NOVA.',
    },
    // Reset password
    title: 'Reimposta password',
    // Enter your email and we will send you a link to choose a new password.
    intro: 'Inserisci la tua email e ti invieremo un link per scegliere una nuova password.',
    // Password reset by email is not available yet on this site, because it cannot send email.
    unavailableIntro:
      'La reimpostazione della password via email non è ancora disponibile su questo sito, perché non può inviare email.',
    // If you cannot sign in, you can create a new account with a different email address. The free tools keep working without an account.
    unavailableBody:
      'Se non riesci ad accedere, puoi creare un nuovo account con un altro indirizzo email. Gli strumenti gratuiti continuano a funzionare senza account.',
    // Back to sign in
    backToSignIn: 'Torna all’accesso',
  },
  resetPassword: {
    meta: {
      // Choose a new password
      title: 'Scegli una nuova password',
      // Choose a new password for your PDF NOVA account.
      description: 'Scegli una nuova password per il tuo account PDF NOVA.',
    },
    // Choose a new password
    title: 'Scegli una nuova password',
    // Pick a password you do not use anywhere else.
    intro: 'Scegli una password che non usi altrove.',
    // This link has expired or was already used.
    linkExpired: 'Questo link è scaduto o è già stato utilizzato.',
    // Password reset by email is not available yet on this site.
    unavailableIntro: 'La reimpostazione della password via email non è ancora disponibile su questo sito.',
    // Request a new link
    requestNewLink: 'Richiedi un nuovo link',
    // Back to sign in
    backToSignIn: 'Torna all’accesso',
  },
  page: {
    meta: {
      // Account
      title: 'Account',
      // Your PDF NOVA account: profile, plan, sign-in methods, sessions and security.
      description: 'Il tuo account PDF NOVA: profilo, piano, metodi di accesso, sessioni e sicurezza.',
    },
    notConfigured: {
      // Account
      title: 'Account',
      // Accounts are not set up on this site yet. Every free tool works without one, and your files stay in your browser.
      body: 'Gli account non sono ancora configurati su questo sito. Ogni strumento gratuito funziona senza account e i tuoi file restano nel tuo browser.',
      // Browse tools
      browseTools: 'Sfoglia gli strumenti',
    },
    // Account
    eyebrow: 'Account',
    // Your account
    heading: 'Il tuo account',
    // Manage your profile, sign-in methods and devices. The free tools keep working without signing in.
    intro:
      'Gestisci il tuo profilo, i metodi di accesso e i dispositivi. Gli strumenti gratuiti continuano a funzionare senza accedere.',
    plan: {
      // Plan
      title: 'Piano',
      // What your account includes.
      description: 'Cosa include il tuo account.',
      // Current plan
      current: 'Piano attuale',
      // Subscription
      subscription: 'Abbonamento',
      // No subscription — payments are not enabled yet.
      noSubscription: 'Nessun abbonamento — i pagamenti non sono ancora attivi.',
      // Devices
      devices: 'Dispositivi',
      // Up to {count} devices can be signed in at once.
      devicesLimit: 'Possono essere connessi contemporaneamente fino a {count} dispositivi.',
      // Compare plans
      compare: 'Confronta i piani',
    },
    // Not available yet
    notAvailable: 'Non ancora disponibile',
    cloudDrives: {
      // Cloud drives
      title: 'Cloud drive',
      // Google Drive, Dropbox, OneDrive and SharePoint.
      description: 'Google Drive, Dropbox, OneDrive e SharePoint.',
      // Open files from your own drives and save results back to them. Files travel directly between this browser and the drive, never through PDF NOVA. A connection lasts until you disconnect or close the tab.
      body: 'Apri file dai tuoi cloud drive e salva lì i risultati. I file passano direttamente tra questo browser e il drive, mai attraverso PDF NOVA. Un collegamento dura finché non lo scolleghi o chiudi la scheda.',
      // No cloud drive is set up on this site yet.
      notConfigured: 'Su questo sito non è ancora configurato nessun cloud drive.',
    },
    storage: {
      // Storage usage
      title: 'Spazio di archiviazione utilizzato',
      // Cloud storage for your documents.
      description: 'Archiviazione cloud per i tuoi documenti.',
      // PDF NOVA does not store documents for accounts yet, so there is nothing to measure. Your files stay in this browser unless you use a cloud tool, which deletes them shortly after processing.
      body: 'PDF NOVA non archivia ancora documenti per gli account, quindi non c’è nulla da misurare. I tuoi file restano in questo browser, a meno che tu non usi uno strumento cloud, che li elimina poco dopo l’elaborazione.',
    },
    billing: {
      // Billing
      title: 'Fatturazione e abbonamento',
      description: 'Il tuo piano, i pagamenti e le fatture.',
      // Payments are not enabled yet. You are not being charged and no payment details are stored.
      body: 'I pagamenti non sono ancora attivi. Non ti viene addebitato nulla e nessun dato di pagamento viene memorizzato.',
      status: 'Stato',
      price: 'Prezzo',
      perMonth: '{amount} / mese',
      perYear: '{amount} / anno',
      renewal: 'Prossimo rinnovo',
      ends: 'Termina il {date}',
      statuses: {
        active: 'Attivo',
        trialing: 'Prova',
        past_due: 'Pagamento non riuscito: Stripe sta riprovando. Aggiorna la carta.',
        unpaid: 'Non pagato: le funzioni a pagamento sono terminate',
        canceled: 'Annullato',
        incomplete: 'In attesa di pagamento',
        incomplete_expired: 'Scaduto',
        paused: 'In pausa',
      },
      lifetime: 'A vita — nessun rinnovo',
      /** {date} = the day the pass ends. */
      pass: 'Pass Pro 7 giorni, fino al {date}',
      grant: 'Concesso da PDF NOVA',
      none: 'Nessun abbonamento',
      upgrade: 'Passa a Pro',
      manage: 'Gestisci fatturazione',
      manageHint:
        'Cambia carta, disdici o riprendi l’abbonamento e scarica le fatture sulla pagina sicura di Stripe.',
      paymentProblem: {
        pastDue:
          'L’ultimo pagamento non è andato a buon fine. Stripe riproverà ad addebitare la carta nei prossimi giorni; aggiorna il metodo di pagamento con Gestisci fatturazione per mantenere il piano.',
        unpaid:
          'L’abbonamento non è stato pagato, quindi il piano a pagamento è disattivato. Aggiorna il metodo di pagamento con Gestisci fatturazione per riattivarlo.',
      },
      opening: 'Apertura…',
      history: 'Cronologia pagamenti',
      noPayments: 'Nessun pagamento finora.',
      columns: {
        date: 'Data',
        product: 'Prodotto',
        amount: 'Importo',
        status: 'Stato',
        documents: 'Documenti',
      },
      products: {
        'pro-monthly': 'Pro (mensile)',
        'pro-annual': 'Pro (annuale)',
        'pass-7day': 'Pass Pro 7 giorni',
        lifetime: 'Pro a vita',
        'enterprise-monthly': 'Enterprise (mensile)',
      },
      paymentStatuses: {
        paid: 'Pagato',
        refunded: 'Rimborsato',
        partlyRefunded: 'Rimborsato in parte',
        processing: 'In elaborazione',
        notCompleted: 'Non completato',
      },
      receipt: 'Ricevuta',
      invoice: 'Fattura',
      checkout: {
        confirming: 'Conferma del pagamento in corso…',
        active: '{name} è attivo. Grazie!',
        processing: 'Il pagamento è in elaborazione; l’attivazione può richiedere un minuto.',
        notConfirmed:
          'Pagamento non ancora confermato. Il tuo piano cambia non appena Stripe lo conferma: aggiorna questa pagina tra qualche minuto.',
      },
    },
    signOut: {
      // Sign out
      title: 'Esci',
      // Ends the session in this browser only.
      body: 'Termina la sessione solo in questo browser.',
    },
    exportData: {
      title: 'Scarica i miei dati',
      body: 'Una copia in JSON di ciò che conserviamo su di te: profilo, metodi di accesso, sessioni, fatturazione, ticket di assistenza e utilizzo. Password e segreti non sono mai inclusi.',
      button: 'Scarica i miei dati',
    },
  },
};

export default account;
