import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/errors.ts). Missing or '' keys fall back to English. */
const errors: DeepPartial<WorkspaceMessages['errors']> = {
  pdf: {
    // This PDF is password-protected. Unlock it first, then try again.
    encrypted: 'Questo PDF è protetto da password. Sbloccalo prima, poi riprova.',
    // This PDF is password-protected. Unlock it first, then repair it.
    encryptedRepair: 'Questo PDF è protetto da password. Sbloccalo prima, poi ripara.',
    // This file could not be read as a PDF. It may be damaged or not a PDF.
    invalidPdf: 'Impossibile leggere questo file come PDF. Potrebbe essere danneggiato o non essere un PDF.',
    // No pages could be recovered from this file. It may not be a PDF, or too much of it is missing.
    nothingRecovered:
      'Non è stato possibile recuperare alcuna pagina da questo file. Potrebbe non essere un PDF, oppure ne manca una parte troppo grande.',
    // Page {page} does not exist in this document.
    pageMissing: 'La pagina {page} non esiste in questo documento.',
    // Add at least one PDF to merge.
    mergeNoInput: 'Aggiungi almeno un PDF da unire.',
    // No pages were selected.
    noPagesSelected: 'Non è stata selezionata alcuna pagina.',
    // Choose at least one range to split.
    splitNoRange: 'Scegli almeno un intervallo da dividere.',
    // A PDF needs at least one page.
    needOnePage: 'Un PDF deve avere almeno una pagina.',
    // Rotation must be a multiple of 90°.
    rotationStep: 'La rotazione deve essere un multiplo di 90°.',
    // Unknown source document.
    unknownSource: 'Documento di origine sconosciuto.',
    // The margins are larger than page {page}. Reduce them and try again.
    marginsTooLarge: 'I margini sono più grandi della pagina {page}. Riducili e riprova.',
    // Unknown page size.
    unknownPageSize: 'Formato di pagina sconosciuto.',
    // The format must include {n} where the page number goes.
    numberFormat: 'Il formato deve includere {n} nel punto in cui va il numero di pagina.',
    // Enter the watermark text.
    watermarkText: 'Inserisci il testo della filigrana.',
    // The watermark image could not be read. Use a PNG or JPG file.
    watermarkImage: 'Impossibile leggere l’immagine della filigrana. Usa un file PNG o JPG.',
    // Add at least one image.
    noImages: 'Aggiungi almeno un’immagine.',
    // One of the images could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: 'Impossibile leggere una delle immagini. Prova a salvarla di nuovo come JPG o PNG.',
    // Unknown compression level.
    unknownCompression: 'Livello di compressione sconosciuto.',
    // Keep the document under 200,000 characters.
    createTooLong: 'Mantieni il documento sotto i 200.000 caratteri.',
    // This template is limited to 300 pages.
    createTooManyPages: 'Questo modello è limitato a 300 pagine.',
    // The font of this design cannot show these characters: {chars}. Remove or replace them and try again. In Create PDF you can also pick a Font Library font that has them.
    createFontChars:
      'Il font di questo modello non può mostrare questi caratteri: {chars}. Rimuovili o sostituiscili e riprova. In Crea PDF puoi anche scegliere un font della Libreria font che li contiene.',
    // Use a PNG or JPG picture of at most 5 MB.
    createImage: 'Usa un’immagine PNG o JPG di massimo 5 MB.',
    // Use a three-letter currency code and no more than 200 invoice items.
    invoiceItems: 'Usa un codice valuta di tre lettere e non più di 200 voci di fattura.',
    // Invoice quantities and prices must be valid non-negative numbers.
    invoiceNumbers: 'Quantità e prezzi della fattura devono essere numeri validi non negativi.',
    // The original font cannot be reused for this text. Choose another font.
    originalFontUnusable:
      'Il font originale non può essere riutilizzato per questo testo. Scegli un altro font.',
    // The original font ({font}) cannot be reused for this text. Choose another font.
    originalFontUnusableNamed:
      'Il font originale ({font}) non può essere riutilizzato per questo testo. Scegli un altro font.',
    // An edit refers to a missing page.
    editMissingPage: 'Una modifica fa riferimento a una pagina mancante.',
    // One of the images could not be embedded.
    imageEmbed: 'Impossibile incorporare una delle immagini.',
    // Some characters in your text are not supported by the built-in PDF fonts (Latin alphabets only). Choose a font from the font library, such as Noto Sans Arabic.
    standardFontChars:
      'Alcuni caratteri del testo non sono supportati dai font PDF integrati (solo alfabeti latini). Scegli un font dalla libreria dei font, ad esempio Noto Sans Arabic.',
    // The selected font does not contain all characters in this text. Choose another font.
    customFontChars:
      'Il font selezionato non contiene tutti i caratteri di questo testo. Scegli un altro font.',
    // The original font cannot show some characters of this text. Choose another font.
    originalFontChars:
      'Il font originale non può mostrare alcuni caratteri di questo testo. Scegli un altro font.',
    // The original font ({font}) cannot show some characters of this text. Choose another font.
    originalFontCharsNamed:
      'Il font originale ({font}) non può mostrare alcuni caratteri di questo testo. Scegli un altro font.',
    // XFA forms cannot be extended here. Use a standard PDF or AcroForm.
    xfaForm: 'I moduli XFA non possono essere estesi qui. Usa un PDF standard o AcroForm.',
    // Add no more than 500 fields per document.
    tooManyFields: 'Aggiungi non più di 500 campi per documento.',
    // Every field needs a unique name (no periods or control characters), up to 120 characters.
    fieldName:
      'Ogni campo richiede un nome univoco (senza punti né caratteri di controllo), fino a 120 caratteri.',
    // Fields must be at least 8 points wide and high.
    fieldSize: 'I campi devono essere larghi e alti almeno 8 punti.',
    // Keep form fields inside the page.
    fieldInside: 'Mantieni i campi del modulo all’interno della pagina.',
    // Form values currently require a Latin-compatible character set.
    formLatin: 'I valori del modulo richiedono al momento un set di caratteri compatibile con il latino.',
    // Choose between 1 and 50 distinct options.
    fieldOptions: 'Scegli da 1 a 50 opzioni distinte.',
    // The default value must match an option.
    defaultValue: 'Il valore predefinito deve corrispondere a un’opzione.',
    // Make the radio group taller so each option has room.
    radioHeight: 'Rendi il gruppo di pulsanti di opzione più alto, così che ogni opzione abbia spazio.',
    // The form in this PDF could not be read.
    formUnreadable: 'Impossibile leggere il modulo contenuto in questo PDF.',
    // The field “{name}” does not exist in this form.
    fieldMissing: 'Il campo “{name}” non esiste in questo modulo.',
    // “{name}” allows at most {max} characters.
    fieldMaxLength: '“{name}” consente al massimo {max} caratteri.',
    // “{name}” contains characters this form’s font can’t write (only Latin letters, digits and common symbols).
    fieldChars:
      '“{name}” contiene caratteri che il font di questo modulo non può scrivere (solo lettere latine, cifre e simboli comuni).',
    // OCR result refers to a missing page.
    ocrMissingPage: 'Il risultato dell’OCR fa riferimento a una pagina mancante.',
    // The text layer for page {page} could not be read.
    ocrLayer: 'Impossibile leggere il livello di testo della pagina {page}.',
    // Mark at least one area to redact.
    redactNone: 'Segna almeno un’area da oscurare.',
    // A redacted page is outside the document.
    redactOutside: 'Una pagina oscurata è fuori dal documento.',
    // The result could not be verified, so it was not saved. Please try again.
    outputInvalid: 'Non è stato possibile verificare il risultato, quindi non è stato salvato. Riprova.',
    // This file could not be redacted safely: the result still held content from a redacted page, so nothing was saved.
    redactionLeak:
      'Questo file non può essere oscurato in modo sicuro: il risultato conteneva ancora contenuti di una pagina oscurata, quindi non è stato salvato nulla.',
    // Unknown task: {task}
    unknownTask: 'Attività sconosciuta: {task}',
    // The document is not loaded in the engine.
    notLoaded: 'Il documento non è caricato nel motore.',
    // Something went wrong while processing the PDF. Please try again.
    internal: 'Si è verificato un problema durante l’elaborazione del PDF. Riprova.',
    // Your browser ran out of memory processing this file. Try fewer or smaller files.
    workerCrashed:
      'Il browser ha esaurito la memoria durante l’elaborazione di questo file. Prova con file meno numerosi o più piccoli.',
    // Cancelled.
    cancelled: 'Annullato.',
    // The OCR engine or language model could not load or process this page. Check your connection and try again.
    ocrEngine:
      'Il motore OCR o il modello linguistico non è riuscito a caricarsi o a elaborare questa pagina. Controlla la connessione e riprova.',
    // OCR stopped responding. Try again with fewer pages or a smaller scan.
    ocrTimeout: 'L’OCR ha smesso di rispondere. Riprova con meno pagine o con una scansione più piccola.',
  },
  ranges: {
    // The document has no pages.
    noPages: 'Il documento non ha pagine.',
    // Enter at least one page or range, e.g. 1-3, 5.
    empty: 'Inserisci almeno una pagina o un intervallo, ad esempio 1-3, 5.',
    // “{part}” is not a valid page or range.
    invalidPart: '“{part}” non è una pagina o un intervallo valido.',
    // Page numbers start at 1.
    startAtOne: 'I numeri di pagina iniziano da 1.',
    pageMissing: {
      // one: Page {page} does not exist — the document has {count} page.
      one: 'La pagina {page} non esiste — il documento ha {count} pagina.',
      // other: Page {page} does not exist — the document has {count} pages.
      other: 'La pagina {page} non esiste — il documento ha {count} pagine.',
    },
    // “{part}” goes backwards. Use {to}-{from} instead.
    backwards: '“{part}” va all’indietro. Usa invece {to}-{from}.',
    // Chunk size must be a whole number of at least 1.
    chunkSize: 'La dimensione del blocco deve essere un numero intero pari ad almeno 1.',
  },
  api: {
    // Something went wrong. Please try again.
    internal: 'Si è verificato un problema. Riprova.',
    // Could not reach the server. Check your connection and try again.
    network: 'Impossibile raggiungere il server. Controlla la connessione e riprova.',
    // The request failed (HTTP {status}).
    httpFailed: 'La richiesta non è riuscita (HTTP {status}).',
    // This tool is part of the {plan} plan.
    upgradeRequired: 'Questo strumento fa parte del piano {plan}.',
    rateLimited: {
      // one: Too many requests from your connection. Please try again in {count} second.
      one: 'Troppe richieste dalla tua connessione. Riprova tra {count} secondo.',
      // other: Too many requests from your connection. Please try again in {count} seconds.
      other: 'Troppe richieste dalla tua connessione. Riprova tra {count} secondi.',
    },
    // The processing service is unavailable right now. Please try again later.
    serviceUnavailable: 'Il servizio di elaborazione non è disponibile al momento. Riprova più tardi.',
    // Expected a JSON body.
    expectedJson: 'Era previsto un corpo JSON.',
    // Expected a multipart form upload.
    expectedUpload: 'Era previsto un caricamento tramite modulo multipart.',
    // No file was uploaded.
    noFile: 'Non è stato caricato alcun file.',
    // Files up to {size} MB are supported. Compress or split the file first, then try again.
    fileTooLarge: 'Sono supportati file fino a {size} MB. Comprimi o dividi prima il file, poi riprova.',
    // This file type is not supported by this tool.
    unsupportedType: 'Questo tipo di file non è supportato da questo strumento.',
    // That request is too large.
    requestTooLarge: 'Questa richiesta è troppo grande.',
    // {tool} is not available on this site yet.
    toolUnavailable: '{tool} non è ancora disponibile su questo sito.',
    // Unknown conversion tool.
    unknownConversion: 'Strumento di conversione sconosciuto.',
    // Unknown operation.
    unknownOperation: 'Operazione sconosciuta.',
    // The converter is busy right now. Please try again in a minute.
    converterBusy: 'Il convertitore è occupato al momento. Riprova tra un minuto.',
    // The conversion service is busy. Try again shortly.
    conversionBusy: 'Il servizio di conversione è occupato. Riprova a breve.',
    // The conversion service could not convert this file.
    conversionFailed: 'Il servizio di conversione non è riuscito a convertire questo file.',
    // The converted file could not be downloaded.
    conversionDownload: 'Impossibile scaricare il file convertito.',
    // This document took too long to convert. Try a smaller file.
    conversionTimeout:
      'La conversione di questo documento ha richiesto troppo tempo. Prova con un file più piccolo.',
    // This document could not be converted.
    conversionError: 'Impossibile convertire questo documento.',
    // This document could not be converted. It may be damaged or password-protected.
    conversionRefused:
      'Impossibile convertire questo documento. Potrebbe essere danneggiato o protetto da password.',
    // This tool needs the processing service, which is not set up.
    processingNotConfigured: 'Questo strumento richiede il servizio di elaborazione, che non è configurato.',
    // The file could not be processed.
    processingFailed: 'Impossibile elaborare il file.',
    // The processing service is busy. Try again shortly.
    processingBusy: 'Il servizio di elaborazione è occupato. Riprova a breve.',
    // The processing service could not handle this file.
    processingError: 'Il servizio di elaborazione non è riuscito a gestire questo file.',
    // Invalid options.
    invalidOptions: 'Opzioni non valide.',
    // Choose between one and three languages.
    languageCount: 'Scegli da una a tre lingue.',
    // Unsupported language.
    unsupportedLanguage: 'Lingua non supportata.',
    // The AI assistant is not set up on this site.
    aiNotConfigured: 'L’assistente IA non è configurato su questo sito.',
    // You have used this month’s AI allowance. It renews on {date}.
    aiAllowanceUsed: 'Hai usato l’assegnazione IA di questo mese. Si rinnova il {date}.',
    // This document is too long for the AI assistant in one go.
    aiTooLong: 'Questo documento è troppo lungo per l’assistente IA in una sola volta.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    aiTooLongSplit:
      'Questo documento è troppo lungo per l’assistente IA in una sola volta. Dividilo in parti più piccole e riprova.',
    // This part of the document is too long to translate in one go.
    translateTooLong: 'Questa parte del documento è troppo lunga per essere tradotta in una sola volta.',
    // The AI service is busy. Please try again in a moment.
    aiBusy: 'Il servizio IA è occupato. Riprova tra un momento.',
    // The AI service is misconfigured.
    aiMisconfigured: 'Il servizio IA è configurato in modo errato.',
    // The AI service could not answer right now.
    aiUnavailable: 'Il servizio IA non è riuscito a rispondere in questo momento.',
    // The AI assistant declined to answer this request.
    aiRefused: 'L’assistente IA ha rifiutato di rispondere a questa richiesta.',
    // The AI assistant declined to translate this text.
    translateRefused: 'L’assistente IA ha rifiutato di tradurre questo testo.',
    // The translation came back incomplete. Please try again.
    translationIncomplete: 'La traduzione è arrivata incompleta. Riprova.',
    // Unknown AI tool.
    unknownAiTool: 'Strumento IA sconosciuto.',
    // Add at least one document.
    addDocument: 'Aggiungi almeno un documento.',
    tooManyDocuments: {
      // one: This tool accepts up to {count} document.
      one: 'Questo strumento accetta fino a {count} documento.',
      // other: This tool accepts up to {count} documents.
      other: 'Questo strumento accetta fino a {count} documenti.',
    },
    // Each document needs its page text.
    pageTextMissing: 'Ogni documento richiede il testo delle sue pagine.',
    // Invalid page data.
    invalidPageData: 'Dati di pagina non validi.',
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'Non è stato trovato testo in questo PDF. Se è una scansione, esegui prima OCR PDF.',
    // No text was found. If the PDF is a scan, run OCR PDF first.
    noTextShort: 'Non è stato trovato testo. Se il PDF è una scansione, esegui prima OCR PDF.',
    // Type a question.
    typeQuestion: 'Scrivi una domanda.',
    // Please shorten your question.
    shortenQuestion: 'Accorcia la tua domanda.',
    // Invalid history.
    invalidHistory: 'Cronologia non valida.',
    // Choose a language to translate into.
    chooseLanguage: 'Scegli una lingua in cui tradurre.',
    // Unknown source language.
    unknownSourceLanguage: 'Lingua di origine sconosciuta.',
    // Nothing to translate.
    nothingToTranslate: 'Niente da tradurre.',
    // Too many pages in one request.
    tooManyPages: 'Troppe pagine in una sola richiesta.',
    // Accounts are not set up on this site yet.
    accountsNotConfigured: 'Gli account non sono ancora configurati su questo sito.',
    // Sign in to delete your account.
    signInToDelete: 'Accedi per eliminare il tuo account.',
    // Sign in to add a password.
    signInToAddPassword: 'Accedi per aggiungere una password.',
    // Sign in to see your sessions.
    signInToSeeSessions: 'Accedi per vedere le tue sessioni.',
    // Sign in to download your data.
    signInToExport: 'Accedi per scaricare i tuoi dati.',
    // Sign in to change this setting.
    signInToChange: 'Accedi per modificare questa impostazione.',
    // Sign in again to continue.
    signInAgain: 'Accedi di nuovo per continuare.',
    // This step expired. Please sign in again.
    stepExpired: 'Questo passaggio è scaduto. Accedi di nuovo.',
    // Choose a session to sign out.
    chooseSession: 'Scegli una sessione da chiudere.',
    // That session no longer exists.
    sessionGone: 'Questa sessione non esiste più.',
    // Use Sign out to end this session.
    useSignOut: 'Usa Esci per terminare questa sessione.',
    // This request did not come from the site.
    foreignOrigin: 'Questa richiesta non proviene dal sito.',
    // Payments are not available on this site yet.
    billingNotConfigured: 'I pagamenti non sono ancora disponibili su questo sito.',
    // The payment service is not responding. Please try again in a few minutes.
    billingUnavailable: 'Il servizio di pagamento non risponde. Riprova tra qualche minuto.',
    // Sign in or create an account to buy a plan.
    signInToBuy: 'Accedi o crea un account per acquistare un piano.',
    // Confirm your email address before buying a plan.
    verifyEmailToBuy: 'Conferma il tuo indirizzo email prima di acquistare un piano.',
    // You already have this plan. Manage it from your account.
    alreadySubscribed: 'Hai già questo piano. Gestiscilo dal tuo account.',
    // There is no billing account for this sign-in yet.
    noBillingAccount: 'Non esiste ancora un account di fatturazione per questo accesso.',
    // That payment could not be found.
    checkoutNotFound: 'Impossibile trovare questo pagamento.',
    // That password is not correct.
    wrongPassword: 'Questa password non è corretta.',
    // That code is not correct.
    wrongCode: 'Questo codice non è corretto.',
    // Too many attempts. Please try again later.
    tooManyAttempts: 'Troppi tentativi. Riprova più tardi.',
    // Choose a different password.
    choosePassword: 'Scegli una password diversa.',
    // This account already has a password. Use “Change password” instead.
    passwordAlreadySet: 'Questo account ha già una password. Usa invece “Cambia password”.',
    // You already have the maximum number of sessions.
    maxSessions: 'Hai già raggiunto il numero massimo di sessioni.',
    // Enter your password.
    enterPassword: 'Inserisci la tua password.',
    // Enter your password to delete your account.
    passwordToDelete: 'Inserisci la tua password per eliminare il tuo account.',
    // Your subscription still renews. Cancel it first with “Manage billing” on this page, then delete your account.
    deleteCancelSubscription:
      'Il tuo abbonamento si rinnova ancora. Annullalo prima con «Gestisci fatturazione» in questa pagina, poi elimina il tuo account.',
    // Admin team members cannot delete their account. Leave the admin team first (a Super Admin can remove you).
    deleteLeaveTeam:
      'I membri del team di amministrazione non possono eliminare il proprio account. Lascia prima il team (un Super Admin può rimuoverti).',
    // Enter a code from your authenticator app, or a backup code.
    enterCode: 'Inserisci un codice dalla tua app di autenticazione, oppure un codice di backup.',
    // For your security, sign in again and retry within {minutes} minutes.
    freshSession: 'Per la tua sicurezza, accedi di nuovo e riprova entro {minutes} minuti.',
    // For your security, sign in again and then add the password within {minutes} minutes.
    freshSessionPassword:
      'Per la tua sicurezza, accedi di nuovo e poi aggiungi la password entro {minutes} minuti.',
    // Verify your email address first, then add a password.
    verifyEmailFirst: 'Verifica prima il tuo indirizzo email, poi aggiungi una password.',
    // Two-factor sign-in is not turned on for this account.
    twoFactorOff: 'L’accesso a due fattori non è attivo per questo account.',
    // That request could not be completed.
    requestFailed: 'Impossibile completare la richiesta.',
    // Enter your name (up to {max} characters).
    supportInvalidName: 'Inserisci il tuo nome (fino a {max} caratteri).',
    // Enter a valid email address.
    supportInvalidEmail: 'Inserisci un indirizzo email valido.',
    // Enter a subject of {min} to {max} characters.
    supportInvalidSubject: 'Inserisci un oggetto da {min} a {max} caratteri.',
    // Choose a topic.
    supportInvalidCategory: 'Scegli un argomento.',
    // Write a message of {min} to {max} characters.
    supportInvalidMessage: 'Scrivi un messaggio da {min} a {max} caratteri.',
    // Your request could not be sent. Please check it and try again in a moment.
    supportRejected: 'Non è stato possibile inviare la richiesta. Controllala e riprova tra un momento.',
    // You have sent several requests in a short time. Please try again in a few minutes.
    supportTooMany: 'Hai inviato diverse richieste in poco tempo. Riprova tra qualche minuto.',
    // This ticket does not exist, or the link is not valid.
    supportNotFound: 'Questa richiesta non esiste oppure il link non è valido.',
    // Attach a PDF, PNG, JPEG or plain-text (.txt) file.
    supportAttachmentType: 'Allega un file PDF, PNG, JPEG o di solo testo (.txt).',
    // Attachments can be up to {size} MB.
    supportAttachmentSize: 'Gli allegati possono pesare fino a {size} MB.',
    // The upload was too slow and was stopped. Check your connection and try again.
    uploadTooSlow:
      'Il caricamento era troppo lento ed è stato interrotto. Controlla la connessione e riprova.',
    // The server is busy with other documents right now. Please try again in a minute.
    serverBusy: 'Il server sta elaborando altri documenti in questo momento. Riprova tra un minuto.',
    // The converted file is too large. Please try a smaller document.
    outputTooLarge: 'Il file convertito è troppo grande. Prova con un documento più piccolo.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'Completa il controllo di sicurezza, poi riprova. Se non compare, consenti challenges.cloudflare.com per questo sito o scrivi a support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'Il controllo di sicurezza non è riuscito o è scaduto. Riprova.',
    // This ticket has reached its limit of messages or attachments. Please open a new ticket.
    supportTicketFull: 'Questo ticket ha raggiunto il limite di messaggi o allegati. Apri un nuovo ticket.',
  },
  links: {
    // Use a web address starting with https://
    httpsOnly: 'Usa un indirizzo web che inizi con https://',
    // Enter a full web address, e.g. https://example.com
    fullUrl: 'Inserisci un indirizzo web completo, ad esempio https://example.com',
    // Enter a valid email address.
    email: 'Inserisci un indirizzo email valido.',
    // Enter a phone number (digits, spaces, +).
    phone: 'Inserisci un numero di telefono (cifre, spazi, +).',
    // Choose a page between 1 and {count}.
    page: 'Scegli una pagina tra 1 e {count}.',
  },
};

export default errors;
