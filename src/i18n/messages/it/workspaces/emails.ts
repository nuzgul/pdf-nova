import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/emails.ts). Missing or '' keys fall back to English. */
const emails: DeepPartial<WorkspaceMessages['emails']> = {
  common: {
    // If the button does not work, copy this link into your browser:
    linkFallback: 'Se il pulsante non funziona, copia questo link nel browser:',
    // This e-mail is about your account on the {site} website ({url}), not the {site} mobile app. Questions: {support}
    aboutWebsite:
      'Questa e-mail riguarda il tuo account sul sito {site} ({url}), non l’app mobile {site}. Domande: {support}',
  },
  account: {
    verify: {
      // Verify your email for {site}
      subject: 'Conferma la tua e-mail per {site}',
      // Verify your email address
      heading: 'Conferma il tuo indirizzo e-mail',
      // Confirm that this address belongs to you to finish setting up your {site} account. The link works for 24 hours.
      body: 'Conferma che questo indirizzo è tuo per completare la creazione del tuo account {site}. Il link è valido per 24 ore.',
      // Verify email
      action: 'Conferma e-mail',
      // If you did not create this account, you can ignore this email.
      footer: 'Se non hai creato tu questo account, puoi ignorare questa e-mail.',
    },
    reset: {
      // Reset your {site} password
      subject: 'Reimposta la password di {site}',
      // Reset your password
      heading: 'Reimposta la password',
      // Someone asked to reset the password for this account. The link works for one hour and can be used once.
      body: 'Qualcuno ha chiesto di reimpostare la password di questo account. Il link è valido per un’ora e si può usare una sola volta.',
      // Choose a new password
      action: 'Scegli una nuova password',
      // If you did not ask for this, ignore this email — your password stays the same.
      footer: 'Se non l’hai chiesto tu, ignora questa e-mail: la tua password resta invariata.',
    },
    existing: {
      // You already have a {site} account
      subject: 'Hai già un account {site}',
      // You already have an account
      heading: 'Hai già un account',
      // Someone tried to create a {site} account with this email address, but one already exists. You can sign in, or reset your password from the sign-in page if you forgot it.
      body: 'Qualcuno ha provato a creare un account {site} con questo indirizzo e-mail, ma ne esiste già uno. Puoi accedere, oppure reimpostare la password dalla pagina di accesso se l’hai dimenticata.',
      // Go to sign in
      action: 'Vai all’accesso',
      // If this was not you, you can ignore this email.
      footer: 'Se non sei stato tu, puoi ignorare questa e-mail.',
    },
  },
  billing: {
    // Payments are processed by Stripe. Questions about a charge: reply to the support address below.
    footer:
      'I pagamenti sono gestiti da Stripe. Domande su un addebito: scrivi all’indirizzo di assistenza qui sotto.',
    // Open your account
    openAccount: 'Apri il tuo account',
    started: {
      // {product} is active
      subject: '{product} è attivo',
      // Thank you! Your payment was confirmed by Stripe and your account now has the paid features. Your receipt comes from Stripe.
      body: 'Grazie! Stripe ha confermato il pagamento e il tuo account ora ha le funzioni a pagamento. La ricevuta ti arriva da Stripe.',
    },
    lifetime: {
      // PDF NOVA Pro Lifetime is yours
      subject: 'PDF NOVA Pro Lifetime è tuo',
      // Thank you! Stripe confirmed your one-time payment of {amount}. Pro features stay on your account with no renewals.
      body: 'Grazie! Stripe ha confermato il tuo pagamento unico di {amount}. Le funzioni Pro restano sul tuo account, senza rinnovi.',
      // View receipt
      receipt: 'Vedi la ricevuta',
    },
    canceling: {
      // {product} will not renew
      subject: '{product} non verrà rinnovato',
      // Your subscription is cancelled at the end of the current billing period. You keep the paid features until then and will not be charged again. You can resume it from your account before it ends.
      body: 'L’abbonamento termina alla fine del periodo di fatturazione in corso. Fino ad allora mantieni le funzioni a pagamento e non riceverai altri addebiti. Puoi riattivarlo dal tuo account prima della scadenza.',
      // Manage billing
      action: 'Gestisci fatturazione',
    },
    ended: {
      // {product} has ended
      subject: '{product} è terminato',
      // Your subscription has ended and your account is back on the Free plan. Your account and free tools stay available.
      body: 'L’abbonamento è terminato e il tuo account è tornato al piano gratuito. Il tuo account e gli strumenti gratuiti restano disponibili.',
      // See plans
      action: 'Vedi i piani',
    },
    failed: {
      // Your PDF NOVA payment did not go through
      subject: 'Il pagamento PDF NOVA non è andato a buon fine',
      // Your payment did not go through
      heading: 'Il pagamento non è andato a buon fine',
      // Stripe could not charge {amount} for {product}. Stripe will retry automatically; please update your payment method to keep your plan.
      body: 'Stripe non è riuscito ad addebitare {amount} per {product}. Stripe riproverà automaticamente; aggiorna il metodo di pagamento per mantenere il piano.',
      // Update payment method
      action: 'Aggiorna metodo di pagamento',
    },
    refunded: {
      // Your PDF NOVA refund
      subject: 'Il tuo rimborso PDF NOVA',
      // Refund issued
      heading: 'Rimborso emesso',
      // A refund of {amount} for {product} was issued through Stripe. It usually reaches your card within 5–10 business days.
      body: 'È stato emesso tramite Stripe un rimborso di {amount} per {product}. Di solito arriva sulla carta entro 5–10 giorni lavorativi.',
    },
  },
};

export default emails;
