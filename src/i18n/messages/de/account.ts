import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/account.ts). Missing or '' keys fall back to English. */
const account: DeepPartial<Messages['account']> = {
  signIn: {
    meta: {
      // Sign in
      title: 'Anmelden',
      // Sign in to your PDF NOVA account.
      description: 'Melden Sie sich bei Ihrem Konto bei PDF NOVA an.',
    },
    // Sign in
    title: 'Anmelden',
    // Welcome back. Your files stay in your browser either way.
    intro: 'Willkommen zurück. Ihre Dateien bleiben in jedem Fall in Ihrem Browser.',
    // Your email is verified. Sign in to continue.
    verified: 'Ihre E-Mail-Adresse ist bestätigt. Melden Sie sich an, um fortzufahren.',
    // Your password was changed. Sign in with the new one.
    passwordChanged: 'Ihr Passwort wurde geändert. Melden Sie sich mit dem neuen Passwort an.',
    // New to PDF NOVA?
    footer: 'Neu bei PDF NOVA?',
    // Create an account
    footerLink: 'Konto erstellen',
  },
  signUp: {
    meta: {
      // Create account
      title: 'Konto erstellen',
      // Create a free PDF NOVA account.
      description: 'Erstellen Sie ein kostenloses Konto bei PDF NOVA.',
    },
    // Create account
    title: 'Konto erstellen',
    // Free, with any email address. Every free tool also works without one.
    intro: 'Kostenlos, mit jeder E-Mail-Adresse. Jedes kostenlose Werkzeug funktioniert auch ohne Konto.',
    // Already have an account?
    footer: 'Sie haben bereits ein Konto?',
    // Sign in
    footerLink: 'Anmelden',
  },
  forgotPassword: {
    meta: {
      // Reset password
      title: 'Passwort zurücksetzen',
      // Reset the password of your PDF NOVA account.
      description: 'Setzen Sie das Passwort Ihres Kontos bei PDF NOVA zurück.',
    },
    // Reset password
    title: 'Passwort zurücksetzen',
    // Enter your email and we will send you a link to choose a new password.
    intro:
      'Geben Sie Ihre E-Mail-Adresse ein, und wir senden Ihnen einen Link zum Festlegen eines neuen Passworts.',
    // Password reset by email is not available yet on this site, because it cannot send email.
    unavailableIntro:
      'Das Zurücksetzen des Passworts per E-Mail ist auf dieser Website noch nicht verfügbar, da sie keine E-Mails versenden kann.',
    // If you cannot sign in, you can create a new account with a different email address. The free tools keep working without an account.
    unavailableBody:
      'Wenn Sie sich nicht anmelden können, können Sie mit einer anderen E-Mail-Adresse ein neues Konto erstellen. Die kostenlosen Werkzeuge funktionieren weiterhin ohne Konto.',
    // Back to sign in
    backToSignIn: 'Zurück zur Anmeldung',
  },
  resetPassword: {
    meta: {
      // Choose a new password
      title: 'Neues Passwort festlegen',
      // Choose a new password for your PDF NOVA account.
      description: 'Legen Sie ein neues Passwort für Ihr Konto bei PDF NOVA fest.',
    },
    // Choose a new password
    title: 'Neues Passwort festlegen',
    // Pick a password you do not use anywhere else.
    intro: 'Wählen Sie ein Passwort, das Sie nirgendwo sonst verwenden.',
    // This link has expired or was already used.
    linkExpired: 'Dieser Link ist abgelaufen oder wurde bereits verwendet.',
    // Password reset by email is not available yet on this site.
    unavailableIntro:
      'Das Zurücksetzen des Passworts per E-Mail ist auf dieser Website noch nicht verfügbar.',
    // Request a new link
    requestNewLink: 'Neuen Link anfordern',
    // Back to sign in
    backToSignIn: 'Zurück zur Anmeldung',
  },
  page: {
    meta: {
      // Account
      title: 'Konto',
      // Your PDF NOVA account: profile, plan, sign-in methods, sessions and security.
      description: 'Ihr Konto bei PDF NOVA: Profil, Tarif, Anmeldemethoden, Sitzungen und Sicherheit.',
    },
    notConfigured: {
      // Account
      title: 'Konto',
      // Accounts are not set up on this site yet. Every free tool works without one, and your files stay in your browser.
      body: 'Konten sind auf dieser Website noch nicht eingerichtet. Jedes kostenlose Werkzeug funktioniert auch ohne Konto, und Ihre Dateien bleiben in Ihrem Browser.',
      // Browse tools
      browseTools: 'Werkzeuge ansehen',
    },
    // Account
    eyebrow: 'Konto',
    // Your account
    heading: 'Ihr Konto',
    // Manage your profile, sign-in methods and devices. The free tools keep working without signing in.
    intro:
      'Verwalten Sie Ihr Profil, Ihre Anmeldemethoden und Geräte. Die kostenlosen Werkzeuge funktionieren weiterhin ohne Anmeldung.',
    plan: {
      // Plan
      title: 'Tarif',
      // What your account includes.
      description: 'Das ist in Ihrem Konto enthalten.',
      // Current plan
      current: 'Aktueller Tarif',
      // Subscription
      subscription: 'Abonnement',
      // No subscription — payments are not enabled yet.
      noSubscription: 'Kein Abonnement – Zahlungen sind noch nicht aktiviert.',
      // Devices
      devices: 'Geräte',
      // Up to {count} devices can be signed in at once.
      devicesLimit: 'Bis zu {count} Geräte können gleichzeitig angemeldet sein.',
      // Compare plans
      compare: 'Tarife vergleichen',
    },
    // Not available yet
    notAvailable: 'Noch nicht verfügbar',
    cloudDrives: {
      // Cloud drives
      title: 'Cloud-Laufwerke',
      // Google Drive, Dropbox, OneDrive and SharePoint.
      description: 'Google Drive, Dropbox, OneDrive und SharePoint.',
      // Open files from your own drives and save results back to them. Files travel directly between this browser and the drive, never through PDF NOVA. A connection lasts until you disconnect or close the tab.
      body: 'Öffnen Sie Dateien aus Ihren eigenen Laufwerken und speichern Sie Ergebnisse dort. Dateien gehen direkt zwischen diesem Browser und dem Laufwerk hin und her, nie über PDF NOVA. Eine Verbindung besteht, bis Sie sie trennen oder den Tab schließen.',
      // No cloud drive is set up on this site yet.
      notConfigured: 'Auf dieser Website ist noch kein Cloud-Laufwerk eingerichtet.',
    },
    storage: {
      // Storage usage
      title: 'Speichernutzung',
      // Cloud storage for your documents.
      description: 'Cloud-Speicher für Ihre Dokumente.',
      // PDF NOVA does not store documents for accounts yet, so there is nothing to measure. Your files stay in this browser unless you use a cloud tool, which deletes them shortly after processing.
      body: 'PDF NOVA speichert noch keine Dokumente für Konten, daher gibt es nichts zu messen. Ihre Dateien bleiben in diesem Browser, es sei denn, Sie nutzen ein Cloud-Werkzeug, das sie kurz nach der Verarbeitung löscht.',
    },
    billing: {
      // Billing
      title: 'Abrechnung & Abonnement',
      description: 'Ihr Tarif, Ihre Zahlungen und Rechnungen.',
      // Payments are not enabled yet. You are not being charged and no payment details are stored.
      body: 'Zahlungen sind noch nicht aktiviert. Ihnen wird nichts berechnet, und es werden keine Zahlungsdaten gespeichert.',
      status: 'Status',
      price: 'Preis',
      perMonth: '{amount} / Monat',
      perYear: '{amount} / Jahr',
      renewal: 'Nächste Verlängerung',
      ends: 'Endet am {date}',
      statuses: {
        active: 'Aktiv',
        trialing: 'Testphase',
        past_due: 'Zahlung fehlgeschlagen – Stripe versucht es erneut. Aktualisieren Sie Ihre Karte.',
        unpaid: 'Unbezahlt – die kostenpflichtigen Funktionen sind beendet',
        canceled: 'Gekündigt',
        incomplete: 'Zahlung ausstehend',
        incomplete_expired: 'Abgelaufen',
        paused: 'Pausiert',
      },
      lifetime: 'Lifetime – keine Verlängerungen',
      /** {date} = the day the pass ends. */
      pass: 'Pro-7-Tage-Pass, bis {date}',
      grant: 'Von PDF NOVA gewährt',
      none: 'Kein Abonnement',
      upgrade: 'Auf Pro upgraden',
      manage: 'Abrechnung verwalten',
      manageHint:
        'Karte ändern, kündigen oder fortsetzen und Rechnungen herunterladen – auf der sicheren Seite von Stripe.',
      paymentProblem: {
        pastDue:
          'Ihre letzte Zahlung ist fehlgeschlagen. Stripe versucht es in den nächsten Tagen erneut; aktualisieren Sie Ihre Zahlungsmethode über „Abrechnung verwalten“, um Ihren Tarif zu behalten.',
        unpaid:
          'Ihr Abonnement ist unbezahlt, daher ist der kostenpflichtige Tarif deaktiviert. Aktualisieren Sie Ihre Zahlungsmethode über „Abrechnung verwalten“, um ihn wieder zu aktivieren.',
      },
      opening: 'Wird geöffnet …',
      history: 'Zahlungsverlauf',
      noPayments: 'Noch keine Zahlungen.',
      columns: {
        date: 'Datum',
        product: 'Produkt',
        amount: 'Betrag',
        status: 'Status',
        documents: 'Belege',
      },
      products: {
        'pro-monthly': 'Pro (monatlich)',
        'pro-annual': 'Pro (jährlich)',
        'pass-7day': 'Pro-7-Tage-Pass',
        lifetime: 'Pro Lifetime',
        'enterprise-monthly': 'Enterprise (monatlich)',
      },
      paymentStatuses: {
        paid: 'Bezahlt',
        refunded: 'Erstattet',
        partlyRefunded: 'Teilweise erstattet',
        processing: 'In Bearbeitung',
        notCompleted: 'Nicht abgeschlossen',
      },
      receipt: 'Beleg',
      invoice: 'Rechnung',
      checkout: {
        confirming: 'Ihre Zahlung wird bestätigt …',
        active: '{name} ist aktiv. Vielen Dank!',
        processing: 'Ihre Zahlung wird verarbeitet; die Aktivierung kann eine Minute dauern.',
        notConfirmed:
          'Zahlung noch nicht bestätigt. Ihr Tarif ändert sich, sobald Stripe sie bestätigt – laden Sie diese Seite in einigen Minuten neu.',
      },
    },
    signOut: {
      // Sign out
      title: 'Abmelden',
      // Ends the session in this browser only.
      body: 'Beendet die Sitzung nur in diesem Browser.',
    },
    exportData: {
      title: 'Meine Daten herunterladen',
      body: 'Eine Kopie dessen, was wir über Sie speichern, als JSON-Datei: Profil, Anmeldemethoden, Sitzungen, Abrechnung, Support-Tickets und Nutzung. Passwörter und Geheimnisse sind nie enthalten.',
      button: 'Meine Daten herunterladen',
    },
  },
};

export default account;
