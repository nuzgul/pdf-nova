import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/errors.ts). Missing or '' keys fall back to English. */
const errors: DeepPartial<WorkspaceMessages['errors']> = {
  pdf: {
    // This PDF is password-protected. Unlock it first, then try again.
    encrypted: 'Dieses PDF ist passwortgeschützt. Entsperren Sie es zuerst und versuchen Sie es dann erneut.',
    // This PDF is password-protected. Unlock it first, then repair it.
    encryptedRepair: 'Dieses PDF ist passwortgeschützt. Entsperren Sie es zuerst und reparieren Sie es dann.',
    // This file could not be read as a PDF. It may be damaged or not a PDF.
    invalidPdf:
      'Diese Datei konnte nicht als PDF gelesen werden. Sie ist möglicherweise beschädigt oder kein PDF.',
    // No pages could be recovered from this file. It may not be a PDF, or too much of it is missing.
    nothingRecovered:
      'Aus dieser Datei konnten keine Seiten wiederhergestellt werden. Sie ist möglicherweise kein PDF, oder es fehlt zu viel davon.',
    // Page {page} does not exist in this document.
    pageMissing: 'Seite {page} existiert in diesem Dokument nicht.',
    // Add at least one PDF to merge.
    mergeNoInput: 'Fügen Sie mindestens ein PDF zum Zusammenfügen hinzu.',
    // No pages were selected.
    noPagesSelected: 'Es wurden keine Seiten ausgewählt.',
    // Choose at least one range to split.
    splitNoRange: 'Wählen Sie mindestens einen Bereich zum Teilen aus.',
    // A PDF needs at least one page.
    needOnePage: 'Ein PDF benötigt mindestens eine Seite.',
    // Rotation must be a multiple of 90°.
    rotationStep: 'Die Drehung muss ein Vielfaches von 90° sein.',
    // Unknown source document.
    unknownSource: 'Unbekanntes Quelldokument.',
    // The margins are larger than page {page}. Reduce them and try again.
    marginsTooLarge:
      'Die Ränder sind größer als Seite {page}. Verkleinern Sie sie und versuchen Sie es erneut.',
    // Unknown page size.
    unknownPageSize: 'Unbekanntes Seitenformat.',
    // The format must include {n} where the page number goes.
    numberFormat: 'Das Format muss {n} enthalten, wo die Seitenzahl stehen soll.',
    // Enter the watermark text.
    watermarkText: 'Geben Sie den Wasserzeichentext ein.',
    // The watermark image could not be read. Use a PNG or JPG file.
    watermarkImage:
      'Das Wasserzeichenbild konnte nicht gelesen werden. Verwenden Sie eine PNG- oder JPG-Datei.',
    // Add at least one image.
    noImages: 'Fügen Sie mindestens ein Bild hinzu.',
    // One of the images could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable:
      'Eines der Bilder konnte nicht gelesen werden. Speichern Sie es erneut als JPG oder PNG.',
    // Unknown compression level.
    unknownCompression: 'Unbekannte Komprimierungsstufe.',
    // Keep the document under 200,000 characters.
    createTooLong: 'Das Dokument darf höchstens 200.000 Zeichen lang sein.',
    // This template is limited to 300 pages.
    createTooManyPages: 'Diese Vorlage ist auf 300 Seiten begrenzt.',
    // The font of this design cannot show these characters: {chars}. Remove or replace them and try again. In Create PDF you can also pick a Font Library font that has them.
    createFontChars:
      'Die Schrift dieses Designs kann diese Zeichen nicht darstellen: {chars}. Entfernen oder ersetzen Sie sie und versuchen Sie es erneut. In „PDF erstellen“ können Sie auch eine Schrift aus der Schriftbibliothek wählen, die sie enthält.',
    // Use a PNG or JPG picture of at most 5 MB.
    createImage: 'Verwenden Sie ein PNG- oder JPG-Bild mit höchstens 5 MB.',
    // Use a three-letter currency code and no more than 200 invoice items.
    invoiceItems: 'Verwenden Sie einen dreistelligen Währungscode und höchstens 200 Rechnungspositionen.',
    // Invoice quantities and prices must be valid non-negative numbers.
    invoiceNumbers: 'Mengen und Preise der Rechnung müssen gültige, nicht negative Zahlen sein.',
    // The original font cannot be reused for this text. Choose another font.
    originalFontUnusable:
      'Die Originalschrift kann für diesen Text nicht wiederverwendet werden. Wählen Sie eine andere Schrift.',
    // The original font ({font}) cannot be reused for this text. Choose another font.
    originalFontUnusableNamed:
      'Die Originalschrift ({font}) kann für diesen Text nicht wiederverwendet werden. Wählen Sie eine andere Schrift.',
    // An edit refers to a missing page.
    editMissingPage: 'Eine Änderung bezieht sich auf eine fehlende Seite.',
    // One of the images could not be embedded.
    imageEmbed: 'Eines der Bilder konnte nicht eingebettet werden.',
    // Some characters in your text are not supported by the built-in PDF fonts (Latin alphabets only). Choose a font from the font library, such as Noto Sans Arabic.
    standardFontChars:
      'Einige Zeichen Ihres Textes werden von den integrierten PDF-Schriften nicht unterstützt (nur lateinische Alphabete). Wählen Sie eine Schrift aus der Schriftbibliothek, zum Beispiel Noto Sans Arabic.',
    // The selected font does not contain all characters in this text. Choose another font.
    customFontChars:
      'Die gewählte Schrift enthält nicht alle Zeichen dieses Textes. Wählen Sie eine andere Schrift.',
    // The original font cannot show some characters of this text. Choose another font.
    originalFontChars:
      'Die Originalschrift kann einige Zeichen dieses Textes nicht darstellen. Wählen Sie eine andere Schrift.',
    // The original font ({font}) cannot show some characters of this text. Choose another font.
    originalFontCharsNamed:
      'Die Originalschrift ({font}) kann einige Zeichen dieses Textes nicht darstellen. Wählen Sie eine andere Schrift.',
    // XFA forms cannot be extended here. Use a standard PDF or AcroForm.
    xfaForm: 'XFA-Formulare lassen sich hier nicht erweitern. Verwenden Sie ein Standard-PDF oder AcroForm.',
    // Add no more than 500 fields per document.
    tooManyFields: 'Fügen Sie höchstens 500 Felder pro Dokument hinzu.',
    // Every field needs a unique name (no periods or control characters), up to 120 characters.
    fieldName:
      'Jedes Feld braucht einen eindeutigen Namen (ohne Punkte oder Steuerzeichen) mit bis zu 120 Zeichen.',
    // Fields must be at least 8 points wide and high.
    fieldSize: 'Felder müssen mindestens 8 Punkt breit und hoch sein.',
    // Keep form fields inside the page.
    fieldInside: 'Halten Sie Formularfelder innerhalb der Seite.',
    // Form values currently require a Latin-compatible character set.
    formLatin: 'Formularwerte erfordern derzeit einen lateinkompatiblen Zeichensatz.',
    // Choose between 1 and 50 distinct options.
    fieldOptions: 'Wählen Sie zwischen 1 und 50 verschiedenen Optionen.',
    // The default value must match an option.
    defaultValue: 'Der Standardwert muss einer Option entsprechen.',
    // Make the radio group taller so each option has room.
    radioHeight: 'Machen Sie die Optionsgruppe höher, damit jede Option Platz hat.',
    // The form in this PDF could not be read.
    formUnreadable: 'Das Formular in diesem PDF konnte nicht gelesen werden.',
    // The field “{name}” does not exist in this form.
    fieldMissing: 'Das Feld „{name}“ existiert in diesem Formular nicht.',
    // “{name}” allows at most {max} characters.
    fieldMaxLength: '„{name}“ erlaubt höchstens {max} Zeichen.',
    // “{name}” contains characters this form’s font can’t write (only Latin letters, digits and common symbols).
    fieldChars:
      '„{name}“ enthält Zeichen, die die Schrift dieses Formulars nicht schreiben kann (nur lateinische Buchstaben, Ziffern und gängige Symbole).',
    // OCR result refers to a missing page.
    ocrMissingPage: 'Das OCR-Ergebnis bezieht sich auf eine fehlende Seite.',
    // The text layer for page {page} could not be read.
    ocrLayer: 'Die Textebene für Seite {page} konnte nicht gelesen werden.',
    // Mark at least one area to redact.
    redactNone: 'Markieren Sie mindestens einen Bereich zum Schwärzen.',
    // A redacted page is outside the document.
    redactOutside: 'Eine geschwärzte Seite liegt außerhalb des Dokuments.',
    // The result could not be verified, so it was not saved. Please try again.
    outputInvalid:
      'Das Ergebnis konnte nicht überprüft werden und wurde daher nicht gespeichert. Bitte versuchen Sie es erneut.',
    // This file could not be redacted safely: the result still held content from a redacted page, so nothing was saved.
    redactionLeak:
      'Diese Datei konnte nicht sicher geschwärzt werden: Das Ergebnis enthielt noch Inhalte einer geschwärzten Seite, daher wurde nichts gespeichert.',
    // Unknown task: {task}
    unknownTask: 'Unbekannte Aufgabe: {task}',
    // The document is not loaded in the engine.
    notLoaded: 'Das Dokument ist nicht in die Engine geladen.',
    // Something went wrong while processing the PDF. Please try again.
    internal: 'Bei der Verarbeitung des PDFs ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.',
    // Your browser ran out of memory processing this file. Try fewer or smaller files.
    workerCrashed:
      'Ihrem Browser ging bei der Verarbeitung dieser Datei der Speicher aus. Versuchen Sie weniger oder kleinere Dateien.',
    // Cancelled.
    cancelled: 'Abgebrochen.',
    // The OCR engine or language model could not load or process this page. Check your connection and try again.
    ocrEngine:
      'Die OCR-Engine oder das Sprachmodell konnte diese Seite nicht laden oder verarbeiten. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    // OCR stopped responding. Try again with fewer pages or a smaller scan.
    ocrTimeout:
      'OCR reagiert nicht mehr. Versuchen Sie es mit weniger Seiten oder einem kleineren Scan erneut.',
  },
  ranges: {
    // The document has no pages.
    noPages: 'Das Dokument hat keine Seiten.',
    // Enter at least one page or range, e.g. 1-3, 5.
    empty: 'Geben Sie mindestens eine Seite oder einen Bereich ein, z. B. 1-3, 5.',
    // “{part}” is not a valid page or range.
    invalidPart: '„{part}“ ist keine gültige Seite und kein gültiger Bereich.',
    // Page numbers start at 1.
    startAtOne: 'Seitenzahlen beginnen bei 1.',
    pageMissing: {
      // one: Page {page} does not exist — the document has {count} page.
      one: 'Seite {page} existiert nicht – das Dokument hat {count} Seite.',
      // other: Page {page} does not exist — the document has {count} pages.
      other: 'Seite {page} existiert nicht – das Dokument hat {count} Seiten.',
    },
    // “{part}” goes backwards. Use {to}-{from} instead.
    backwards: '„{part}“ läuft rückwärts. Verwenden Sie stattdessen {to}-{from}.',
    // Chunk size must be a whole number of at least 1.
    chunkSize: 'Die Gruppengröße muss eine ganze Zahl von mindestens 1 sein.',
  },
  api: {
    // Something went wrong. Please try again.
    internal: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.',
    // Could not reach the server. Check your connection and try again.
    network: 'Der Server ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    // The request failed (HTTP {status}).
    httpFailed: 'Die Anfrage ist fehlgeschlagen (HTTP {status}).',
    // This tool is part of the {plan} plan.
    upgradeRequired: 'Dieses Werkzeug gehört zum Tarif {plan}.',
    rateLimited: {
      // one: Too many requests from your connection. Please try again in {count} second.
      one: 'Zu viele Anfragen von Ihrer Verbindung. Bitte versuchen Sie es in {count} Sekunde erneut.',
      // other: Too many requests from your connection. Please try again in {count} seconds.
      other: 'Zu viele Anfragen von Ihrer Verbindung. Bitte versuchen Sie es in {count} Sekunden erneut.',
    },
    // The processing service is unavailable right now. Please try again later.
    serviceUnavailable:
      'Der Verarbeitungsdienst ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.',
    // Expected a JSON body.
    expectedJson: 'Es wurde ein JSON-Body erwartet.',
    // Expected a multipart form upload.
    expectedUpload: 'Es wurde ein Multipart-Formular-Upload erwartet.',
    // No file was uploaded.
    noFile: 'Es wurde keine Datei hochgeladen.',
    // Files up to {size} MB are supported. Compress or split the file first, then try again.
    fileTooLarge:
      'Dateien bis {size} MB werden unterstützt. Komprimiere oder teile die Datei zuerst und versuche es dann erneut.',
    // This file type is not supported by this tool.
    unsupportedType: 'Dieser Dateityp wird von diesem Werkzeug nicht unterstützt.',
    // That request is too large.
    requestTooLarge: 'Diese Anfrage ist zu groß.',
    // {tool} is not available on this site yet.
    toolUnavailable: '{tool} ist auf dieser Website noch nicht verfügbar.',
    // Unknown conversion tool.
    unknownConversion: 'Unbekanntes Konvertierungswerkzeug.',
    // Unknown operation.
    unknownOperation: 'Unbekannter Vorgang.',
    // The converter is busy right now. Please try again in a minute.
    converterBusy: 'Der Konverter ist derzeit ausgelastet. Bitte versuchen Sie es in einer Minute erneut.',
    // The conversion service is busy. Try again shortly.
    conversionBusy: 'Der Konvertierungsdienst ist ausgelastet. Versuchen Sie es in Kürze erneut.',
    // The conversion service could not convert this file.
    conversionFailed: 'Der Konvertierungsdienst konnte diese Datei nicht konvertieren.',
    // The converted file could not be downloaded.
    conversionDownload: 'Die konvertierte Datei konnte nicht heruntergeladen werden.',
    // This document took too long to convert. Try a smaller file.
    conversionTimeout:
      'Die Konvertierung dieses Dokuments hat zu lange gedauert. Versuchen Sie es mit einer kleineren Datei.',
    // This document could not be converted.
    conversionError: 'Dieses Dokument konnte nicht konvertiert werden.',
    // This document could not be converted. It may be damaged or password-protected.
    conversionRefused:
      'Dieses Dokument konnte nicht konvertiert werden. Es ist möglicherweise beschädigt oder passwortgeschützt.',
    // This tool needs the processing service, which is not set up.
    processingNotConfigured: 'Dieses Werkzeug benötigt den Verarbeitungsdienst, der nicht eingerichtet ist.',
    // The file could not be processed.
    processingFailed: 'Die Datei konnte nicht verarbeitet werden.',
    // The processing service is busy. Try again shortly.
    processingBusy: 'Der Verarbeitungsdienst ist ausgelastet. Versuchen Sie es in Kürze erneut.',
    // The processing service could not handle this file.
    processingError: 'Der Verarbeitungsdienst konnte diese Datei nicht verarbeiten.',
    // Invalid options.
    invalidOptions: 'Ungültige Optionen.',
    // Choose between one and three languages.
    languageCount: 'Wählen Sie zwischen einer und drei Sprachen.',
    // Unsupported language.
    unsupportedLanguage: 'Nicht unterstützte Sprache.',
    // The AI assistant is not set up on this site.
    aiNotConfigured: 'Der KI-Assistent ist auf dieser Website nicht eingerichtet.',
    // You have used this month’s AI allowance. It renews on {date}.
    aiAllowanceUsed: 'Sie haben das KI-Kontingent dieses Monats aufgebraucht. Es erneuert sich am {date}.',
    // This document is too long for the AI assistant in one go.
    aiTooLong: 'Dieses Dokument ist zu lang, als dass der KI-Assistent es auf einmal verarbeiten könnte.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    aiTooLongSplit:
      'Dieses Dokument ist zu lang, als dass der KI-Assistent es auf einmal verarbeiten könnte. Teilen Sie es in kleinere Teile auf und versuchen Sie es erneut.',
    // This part of the document is too long to translate in one go.
    translateTooLong: 'Dieser Teil des Dokuments ist zu lang, um ihn auf einmal zu übersetzen.',
    // The AI service is busy. Please try again in a moment.
    aiBusy: 'Der KI-Dienst ist ausgelastet. Bitte versuchen Sie es gleich noch einmal.',
    // The AI service is misconfigured.
    aiMisconfigured: 'Der KI-Dienst ist falsch konfiguriert.',
    // The AI service could not answer right now.
    aiUnavailable: 'Der KI-Dienst konnte derzeit nicht antworten.',
    // The AI assistant declined to answer this request.
    aiRefused: 'Der KI-Assistent hat es abgelehnt, diese Anfrage zu beantworten.',
    // The AI assistant declined to translate this text.
    translateRefused: 'Der KI-Assistent hat es abgelehnt, diesen Text zu übersetzen.',
    // The translation came back incomplete. Please try again.
    translationIncomplete: 'Die Übersetzung kam unvollständig zurück. Bitte versuchen Sie es erneut.',
    // Unknown AI tool.
    unknownAiTool: 'Unbekanntes KI-Werkzeug.',
    // Add at least one document.
    addDocument: 'Fügen Sie mindestens ein Dokument hinzu.',
    tooManyDocuments: {
      // one: This tool accepts up to {count} document.
      one: 'Dieses Werkzeug akzeptiert bis zu {count} Dokument.',
      // other: This tool accepts up to {count} documents.
      other: 'Dieses Werkzeug akzeptiert bis zu {count} Dokumente.',
    },
    // Each document needs its page text.
    pageTextMissing: 'Jedes Dokument benötigt seinen Seitentext.',
    // Invalid page data.
    invalidPageData: 'Ungültige Seitendaten.',
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'In diesem PDF wurde kein Text gefunden. Falls es ein Scan ist, führen Sie zuerst OCR PDF aus.',
    // No text was found. If the PDF is a scan, run OCR PDF first.
    noTextShort: 'Es wurde kein Text gefunden. Falls das PDF ein Scan ist, führen Sie zuerst OCR PDF aus.',
    // Type a question.
    typeQuestion: 'Geben Sie eine Frage ein.',
    // Please shorten your question.
    shortenQuestion: 'Bitte kürzen Sie Ihre Frage.',
    // Invalid history.
    invalidHistory: 'Ungültiger Verlauf.',
    // Choose a language to translate into.
    chooseLanguage: 'Wählen Sie eine Zielsprache für die Übersetzung.',
    // Unknown source language.
    unknownSourceLanguage: 'Unbekannte Ausgangssprache.',
    // Nothing to translate.
    nothingToTranslate: 'Es gibt nichts zu übersetzen.',
    // Too many pages in one request.
    tooManyPages: 'Zu viele Seiten in einer Anfrage.',
    // Accounts are not set up on this site yet.
    accountsNotConfigured: 'Konten sind auf dieser Website noch nicht eingerichtet.',
    // Sign in to delete your account.
    signInToDelete: 'Melden Sie sich an, um Ihr Konto zu löschen.',
    // Sign in to add a password.
    signInToAddPassword: 'Melden Sie sich an, um ein Passwort hinzuzufügen.',
    // Sign in to see your sessions.
    signInToSeeSessions: 'Melden Sie sich an, um Ihre Sitzungen zu sehen.',
    // Sign in to download your data.
    signInToExport: 'Melden Sie sich an, um Ihre Daten herunterzuladen.',
    // Sign in to change this setting.
    signInToChange: 'Melden Sie sich an, um diese Einstellung zu ändern.',
    // Sign in again to continue.
    signInAgain: 'Melden Sie sich erneut an, um fortzufahren.',
    // This step expired. Please sign in again.
    stepExpired: 'Dieser Schritt ist abgelaufen. Bitte melden Sie sich erneut an.',
    // Choose a session to sign out.
    chooseSession: 'Wählen Sie eine Sitzung zum Abmelden aus.',
    // That session no longer exists.
    sessionGone: 'Diese Sitzung existiert nicht mehr.',
    // Use Sign out to end this session.
    useSignOut: 'Verwenden Sie „Abmelden“, um diese Sitzung zu beenden.',
    // This request did not come from the site.
    foreignOrigin: 'Diese Anfrage stammt nicht von der Website.',
    // Payments are not available on this site yet.
    billingNotConfigured: 'Zahlungen sind auf dieser Website noch nicht verfügbar.',
    // The payment service is not responding. Please try again in a few minutes.
    billingUnavailable:
      'Der Zahlungsdienst antwortet nicht. Bitte versuchen Sie es in einigen Minuten erneut.',
    // Sign in or create an account to buy a plan.
    signInToBuy: 'Melden Sie sich an oder erstellen Sie ein Konto, um einen Tarif zu kaufen.',
    // Confirm your email address before buying a plan.
    verifyEmailToBuy: 'Bestätigen Sie Ihre E-Mail-Adresse, bevor Sie einen Tarif kaufen.',
    // You already have this plan. Manage it from your account.
    alreadySubscribed: 'Sie haben diesen Tarif bereits. Verwalten Sie ihn in Ihrem Konto.',
    // There is no billing account for this sign-in yet.
    noBillingAccount: 'Für diese Anmeldung gibt es noch kein Abrechnungskonto.',
    // That payment could not be found.
    checkoutNotFound: 'Diese Zahlung wurde nicht gefunden.',
    // That password is not correct.
    wrongPassword: 'Dieses Passwort ist nicht korrekt.',
    // That code is not correct.
    wrongCode: 'Dieser Code ist nicht korrekt.',
    // Too many attempts. Please try again later.
    tooManyAttempts: 'Zu viele Versuche. Bitte versuchen Sie es später erneut.',
    // Choose a different password.
    choosePassword: 'Wählen Sie ein anderes Passwort.',
    // This account already has a password. Use “Change password” instead.
    passwordAlreadySet: 'Dieses Konto hat bereits ein Passwort. Verwenden Sie stattdessen „Passwort ändern“.',
    // You already have the maximum number of sessions.
    maxSessions: 'Sie haben bereits die maximale Anzahl an Sitzungen.',
    // Enter your password.
    enterPassword: 'Geben Sie Ihr Passwort ein.',
    // Enter your password to delete your account.
    passwordToDelete: 'Geben Sie Ihr Passwort ein, um Ihr Konto zu löschen.',
    // Your subscription still renews. Cancel it first with “Manage billing” on this page, then delete your account.
    deleteCancelSubscription:
      'Ihr Abonnement verlängert sich noch. Kündigen Sie es zuerst über „Abrechnung verwalten“ auf dieser Seite und löschen Sie dann Ihr Konto.',
    // Admin team members cannot delete their account. Leave the admin team first (a Super Admin can remove you).
    deleteLeaveTeam:
      'Mitglieder des Admin-Teams können ihr Konto nicht löschen. Verlassen Sie zuerst das Team (ein Super Admin kann Sie entfernen).',
    // Enter a code from your authenticator app, or a backup code.
    enterCode: 'Geben Sie einen Code aus Ihrer Authenticator-App oder einen Backup-Code ein.',
    // For your security, sign in again and retry within {minutes} minutes.
    freshSession:
      'Melden Sie sich aus Sicherheitsgründen erneut an und versuchen Sie es innerhalb von {minutes} Minuten noch einmal.',
    // For your security, sign in again and then add the password within {minutes} minutes.
    freshSessionPassword:
      'Melden Sie sich aus Sicherheitsgründen erneut an und fügen Sie das Passwort dann innerhalb von {minutes} Minuten hinzu.',
    // Verify your email address first, then add a password.
    verifyEmailFirst: 'Bestätigen Sie zuerst Ihre E-Mail-Adresse und fügen Sie dann ein Passwort hinzu.',
    // Two-factor sign-in is not turned on for this account.
    twoFactorOff: 'Die Zwei-Faktor-Anmeldung ist für dieses Konto nicht aktiviert.',
    // That request could not be completed.
    requestFailed: 'Diese Anfrage konnte nicht abgeschlossen werden.',
    // Enter your name (up to {max} characters).
    supportInvalidName: 'Geben Sie Ihren Namen ein (bis zu {max} Zeichen).',
    // Enter a valid email address.
    supportInvalidEmail: 'Geben Sie eine gültige E-Mail-Adresse ein.',
    // Enter a subject of {min} to {max} characters.
    supportInvalidSubject: 'Geben Sie einen Betreff mit {min} bis {max} Zeichen ein.',
    // Choose a topic.
    supportInvalidCategory: 'Wählen Sie ein Thema.',
    // Write a message of {min} to {max} characters.
    supportInvalidMessage: 'Schreiben Sie eine Nachricht mit {min} bis {max} Zeichen.',
    // Your request could not be sent. Please check it and try again in a moment.
    supportRejected:
      'Ihre Anfrage konnte nicht gesendet werden. Bitte prüfen Sie sie und versuchen Sie es gleich noch einmal.',
    // You have sent several requests in a short time. Please try again in a few minutes.
    supportTooMany:
      'Sie haben in kurzer Zeit mehrere Anfragen gesendet. Bitte versuchen Sie es in einigen Minuten erneut.',
    // This ticket does not exist, or the link is not valid.
    supportNotFound: 'Diese Anfrage existiert nicht, oder der Link ist ungültig.',
    // Attach a PDF, PNG, JPEG or plain-text (.txt) file.
    supportAttachmentType: 'Hängen Sie eine PDF-, PNG-, JPEG- oder Textdatei (.txt) an.',
    // Attachments can be up to {size} MB.
    supportAttachmentSize: 'Anhänge dürfen bis zu {size} MB groß sein.',
    // The upload was too slow and was stopped. Check your connection and try again.
    uploadTooSlow:
      'Der Upload war zu langsam und wurde abgebrochen. Prüfe deine Verbindung und versuche es erneut.',
    // The server is busy with other documents right now. Please try again in a minute.
    serverBusy: 'Der Server verarbeitet gerade andere Dokumente. Bitte versuche es in einer Minute erneut.',
    // The converted file is too large. Please try a smaller document.
    outputTooLarge: 'Die konvertierte Datei ist zu groß. Bitte versuche es mit einem kleineren Dokument.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'Bitte schließe die Sicherheitsprüfung ab und versuche es erneut. Wenn sie nicht erscheint, erlaube challenges.cloudflare.com für diese Website oder schreibe an support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'Die Sicherheitsprüfung ist fehlgeschlagen oder abgelaufen. Bitte versuche es erneut.',
    // This ticket has reached its limit of messages or attachments. Please open a new ticket.
    supportTicketFull:
      'Dieses Ticket hat sein Limit an Nachrichten oder Anhängen erreicht. Bitte eröffne ein neues Ticket.',
  },
  links: {
    // Use a web address starting with https://
    httpsOnly: 'Verwenden Sie eine Webadresse, die mit https:// beginnt',
    // Enter a full web address, e.g. https://example.com
    fullUrl: 'Geben Sie eine vollständige Webadresse ein, z. B. https://example.com',
    // Enter a valid email address.
    email: 'Geben Sie eine gültige E-Mail-Adresse ein.',
    // Enter a phone number (digits, spaces, +).
    phone: 'Geben Sie eine Telefonnummer ein (Ziffern, Leerzeichen, +).',
    // Choose a page between 1 and {count}.
    page: 'Wählen Sie eine Seite zwischen 1 und {count}.',
  },
};

export default errors;
