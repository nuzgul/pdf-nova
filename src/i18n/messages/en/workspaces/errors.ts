import type { Plural } from '@/i18n/format';

/**
 * Errors the PDF engine (src/lib/pdf, src/lib/ocr) and the API (src/app/api, src/services) report to people.
 * The engine and the server build the English text from this file and send the key along; the page shows the
 * translation (`errorText()` in src/i18n/errors.ts). Sent with every tool page. Keep `{placeholders}` and
 * typed examples ("1-3, 5", "{n}", "https://") exactly; "PDF NOVA", "AcroForm", "XFA", "PNG", "JPG" stay as is.
 */
const errors = {
  /** PDF engine (runs in the browser). */
  pdf: {
    encrypted: 'This PDF is password-protected. Unlock it first, then try again.',
    encryptedRepair: 'This PDF is password-protected. Unlock it first, then repair it.',
    invalidPdf: 'This file could not be read as a PDF. It may be damaged or not a PDF.',
    nothingRecovered:
      'No pages could be recovered from this file. It may not be a PDF, or too much of it is missing.',
    /** {page} is a page number. */
    pageMissing: 'Page {page} does not exist in this document.',
    mergeNoInput: 'Add at least one PDF to merge.',
    noPagesSelected: 'No pages were selected.',
    splitNoRange: 'Choose at least one range to split.',
    needOnePage: 'A PDF needs at least one page.',
    rotationStep: 'Rotation must be a multiple of 90°.',
    unknownSource: 'Unknown source document.',
    /** {page} is a page number. */
    marginsTooLarge: 'The margins are larger than page {page}. Reduce them and try again.',
    unknownPageSize: 'Unknown page size.',
    /** "{n}" is typed literally by the user in the format field: keep it as is. */
    numberFormat: 'The format must include {n} where the page number goes.',
    watermarkText: 'Enter the watermark text.',
    watermarkImage: 'The watermark image could not be read. Use a PNG or JPG file.',
    noImages: 'Add at least one image.',
    imageUnreadable: 'One of the images could not be read. Try re-saving it as JPG or PNG.',
    unknownCompression: 'Unknown compression level.',
    createTooLong: 'Keep the document under 200,000 characters.',
    createTooManyPages: 'This template is limited to 300 pages.',
    createFontChars:
      'The font of this design cannot show these characters: {chars}. Remove or replace them and try again. In Create PDF you can also pick a Font Library font that has them.',
    createImage: 'Use a PNG or JPG picture of at most 5 MB.',
    invoiceItems: 'Use a three-letter currency code and no more than 200 invoice items.',
    invoiceNumbers: 'Invoice quantities and prices must be valid non-negative numbers.',
    /** Editor export. */
    originalFontUnusable: 'The original font cannot be reused for this text. Choose another font.',
    /** {font} is the font's name. */
    originalFontUnusableNamed:
      'The original font ({font}) cannot be reused for this text. Choose another font.',
    editMissingPage: 'An edit refers to a missing page.',
    imageEmbed: 'One of the images could not be embedded.',
    standardFontChars:
      'Some characters in your text are not supported by the built-in PDF fonts (Latin alphabets only). Choose a font from the font library, such as Noto Sans Arabic.',
    customFontChars: 'The selected font does not contain all characters in this text. Choose another font.',
    originalFontChars: 'The original font cannot show some characters of this text. Choose another font.',
    /** {font} is the font's name. */
    originalFontCharsNamed:
      'The original font ({font}) cannot show some characters of this text. Choose another font.',
    /** Form builder. */
    xfaForm: 'XFA forms cannot be extended here. Use a standard PDF or AcroForm.',
    tooManyFields: 'Add no more than 500 fields per document.',
    fieldName: 'Every field needs a unique name (no periods or control characters), up to 120 characters.',
    fieldSize: 'Fields must be at least 8 points wide and high.',
    fieldInside: 'Keep form fields inside the page.',
    formLatin: 'Form values currently require a Latin-compatible character set.',
    fieldOptions: 'Choose between 1 and 50 distinct options.',
    defaultValue: 'The default value must match an option.',
    radioHeight: 'Make the radio group taller so each option has room.',
    /** Fill form. {name} is a form field's name, {max} a number. */
    formUnreadable: 'The form in this PDF could not be read.',
    fieldMissing: 'The field “{name}” does not exist in this form.',
    fieldMaxLength: '“{name}” allows at most {max} characters.',
    fieldChars:
      '“{name}” contains characters this form’s font can’t write (only Latin letters, digits and common symbols).',
    /** OCR text layer. {page} is a page number. */
    ocrMissingPage: 'OCR result refers to a missing page.',
    ocrLayer: 'The text layer for page {page} could not be read.',
    redactNone: 'Mark at least one area to redact.',
    redactOutside: 'A redacted page is outside the document.',
    outputInvalid: 'The result could not be verified, so it was not saved. Please try again.',
    redactionLeak:
      'This file could not be redacted safely: the result still held content from a redacted page, so nothing was saved.',
    /** Internal errors (a bug): {task} is a code name. */
    unknownTask: 'Unknown task: {task}',
    notLoaded: 'The document is not loaded in the engine.',
    internal: 'Something went wrong while processing the PDF. Please try again.',
    workerCrashed: 'Your browser ran out of memory processing this file. Try fewer or smaller files.',
    cancelled: 'Cancelled.',
    ocrEngine:
      'The OCR engine or language model could not load or process this page. Check your connection and try again.',
    ocrTimeout: 'OCR stopped responding. Try again with fewer pages or a smaller scan.',
  },

  /** Page ranges typed by the user, e.g. "1-3, 5". */
  ranges: {
    noPages: 'The document has no pages.',
    empty: 'Enter at least one page or range, e.g. 1-3, 5.',
    /** {part} is what the user typed. */
    invalidPart: '“{part}” is not a valid page or range.',
    startAtOne: 'Page numbers start at 1.',
    /** {page} is the page asked for, {count} the document's page count. */
    pageMissing: {
      one: 'Page {page} does not exist — the document has {count} page.',
      other: 'Page {page} does not exist — the document has {count} pages.',
    } as Plural,
    /** {part} is what the user typed; "{to}-{from}" is the corrected range. */
    backwards: '“{part}” goes backwards. Use {to}-{from} instead.',
    chunkSize: 'Chunk size must be a whole number of at least 1.',
  },

  /** Server answers (src/app/api, src/services): JSON `{ error: { code, message, key, params } }`. */
  api: {
    internal: 'Something went wrong. Please try again.',
    /** Shown by the page when the server cannot be reached / answered without details. {status} is a number. */
    network: 'Could not reach the server. Check your connection and try again.',
    httpFailed: 'The request failed (HTTP {status}).',
    /** {plan} is a plan name ("Pro"). */
    upgradeRequired: 'This tool is part of the {plan} plan.',
    /** {count} is a number of seconds. */
    rateLimited: {
      one: 'Too many requests from your connection. Please try again in {count} second.',
      other: 'Too many requests from your connection. Please try again in {count} seconds.',
    } as Plural,
    serviceUnavailable: 'The processing service is unavailable right now. Please try again later.',
    expectedJson: 'Expected a JSON body.',
    expectedUpload: 'Expected a multipart form upload.',
    noFile: 'No file was uploaded.',
    /** {size} is a whole number of megabytes. */
    fileTooLarge: 'Files up to {size} MB are supported. Compress or split the file first, then try again.',
    unsupportedType: 'This file type is not supported by this tool.',
    requestTooLarge: 'That request is too large.',
    /** {tool} is a tool name. */
    toolUnavailable: '{tool} is not available on this site yet.',
    unknownConversion: 'Unknown conversion tool.',
    unknownOperation: 'Unknown operation.',
    /** Server-side conversion (LibreOffice / Gotenberg / CloudConvert). */
    converterBusy: 'The converter is busy right now. Please try again in a minute.',
    conversionBusy: 'The conversion service is busy. Try again shortly.',
    conversionFailed: 'The conversion service could not convert this file.',
    conversionDownload: 'The converted file could not be downloaded.',
    conversionTimeout: 'This document took too long to convert. Try a smaller file.',
    conversionError: 'This document could not be converted.',
    conversionRefused: 'This document could not be converted. It may be damaged or password-protected.',
    /** Server-side processing (OCR service). */
    processingNotConfigured: 'This tool needs the processing service, which is not set up.',
    processingFailed: 'The file could not be processed.',
    processingBusy: 'The processing service is busy. Try again shortly.',
    processingError: 'The processing service could not handle this file.',
    invalidOptions: 'Invalid options.',
    languageCount: 'Choose between one and three languages.',
    unsupportedLanguage: 'Unsupported language.',
    /** AI tools. */
    aiNotConfigured: 'The AI assistant is not set up on this site.',
    /** The plan's monthly AI allowance is used up. {date} is the renewal date (YYYY-MM-DD). */
    aiAllowanceUsed: 'You have used this month’s AI allowance. It renews on {date}.',
    aiTooLong: 'This document is too long for the AI assistant in one go.',
    aiTooLongSplit:
      'This document is too long for the AI assistant in one go. Split it into smaller parts and try again.',
    translateTooLong: 'This part of the document is too long to translate in one go.',
    aiBusy: 'The AI service is busy. Please try again in a moment.',
    aiMisconfigured: 'The AI service is misconfigured.',
    aiUnavailable: 'The AI service could not answer right now.',
    aiRefused: 'The AI assistant declined to answer this request.',
    translateRefused: 'The AI assistant declined to translate this text.',
    translationIncomplete: 'The translation came back incomplete. Please try again.',
    unknownAiTool: 'Unknown AI tool.',
    addDocument: 'Add at least one document.',
    /** {count} is the maximum number of documents. */
    tooManyDocuments: {
      one: 'This tool accepts up to {count} document.',
      other: 'This tool accepts up to {count} documents.',
    } as Plural,
    pageTextMissing: 'Each document needs its page text.',
    invalidPageData: 'Invalid page data.',
    /** "OCR PDF" is a tool name. */
    noText: 'No text was found in this PDF. If it is a scan, run OCR PDF first.',
    noTextShort: 'No text was found. If the PDF is a scan, run OCR PDF first.',
    typeQuestion: 'Type a question.',
    shortenQuestion: 'Please shorten your question.',
    invalidHistory: 'Invalid history.',
    chooseLanguage: 'Choose a language to translate into.',
    unknownSourceLanguage: 'Unknown source language.',
    nothingToTranslate: 'Nothing to translate.',
    tooManyPages: 'Too many pages in one request.',
    /** Accounts. "Change password" and "Sign out" are button names on the account page. */
    accountsNotConfigured: 'Accounts are not set up on this site yet.',
    signInToDelete: 'Sign in to delete your account.',
    signInToAddPassword: 'Sign in to add a password.',
    signInToSeeSessions: 'Sign in to see your sessions.',
    signInToExport: 'Sign in to download your data.',
    signInToChange: 'Sign in to change this setting.',
    signInAgain: 'Sign in again to continue.',
    stepExpired: 'This step expired. Please sign in again.',
    chooseSession: 'Choose a session to sign out.',
    sessionGone: 'That session no longer exists.',
    useSignOut: 'Use Sign out to end this session.',
    foreignOrigin: 'This request did not come from the site.',
    // Billing (Stripe)
    billingNotConfigured: 'Payments are not available on this site yet.',
    billingUnavailable: 'The payment service is not responding. Please try again in a few minutes.',
    signInToBuy: 'Sign in or create an account to buy a plan.',
    verifyEmailToBuy: 'Confirm your email address before buying a plan.',
    alreadySubscribed: 'You already have this plan. Manage it from your account.',
    noBillingAccount: 'There is no billing account for this sign-in yet.',
    checkoutNotFound: 'That payment could not be found.',
    wrongPassword: 'That password is not correct.',
    wrongCode: 'That code is not correct.',
    tooManyAttempts: 'Too many attempts. Please try again later.',
    choosePassword: 'Choose a different password.',
    passwordAlreadySet: 'This account already has a password. Use “Change password” instead.',
    maxSessions: 'You already have the maximum number of sessions.',
    enterPassword: 'Enter your password.',
    passwordToDelete: 'Enter your password to delete your account.',
    deleteCancelSubscription:
      'Your subscription still renews. Cancel it first with “Manage billing” on this page, then delete your account.',
    deleteLeaveTeam:
      'Admin team members cannot delete their account. Leave the admin team first (a Super Admin can remove you).',
    enterCode: 'Enter a code from your authenticator app, or a backup code.',
    /** {minutes} is a number of minutes. */
    freshSession: 'For your security, sign in again and retry within {minutes} minutes.',
    freshSessionPassword:
      'For your security, sign in again and then add the password within {minutes} minutes.',
    verifyEmailFirst: 'Verify your email address first, then add a password.',
    twoFactorOff: 'Two-factor sign-in is not turned on for this account.',
    requestFailed: 'That request could not be completed.',
    /** Support form and tickets. {min}/{max} are numbers of characters, {size} a number of megabytes. */
    supportInvalidName: 'Enter your name (up to {max} characters).',
    supportInvalidEmail: 'Enter a valid email address.',
    supportInvalidSubject: 'Enter a subject of {min} to {max} characters.',
    supportInvalidCategory: 'Choose a topic.',
    supportInvalidMessage: 'Write a message of {min} to {max} characters.',
    supportRejected: 'Your request could not be sent. Please check it and try again in a moment.',
    supportTooMany: 'You have sent several requests in a short time. Please try again in a few minutes.',
    supportNotFound: 'This ticket does not exist, or the link is not valid.',
    supportAttachmentType: 'Attach a PDF, PNG, JPEG or plain-text (.txt) file.',
    supportAttachmentSize: 'Attachments can be up to {size} MB.',
    uploadTooSlow: 'The upload was too slow and was stopped. Check your connection and try again.',
    serverBusy: 'The server is busy with other documents right now. Please try again in a minute.',
    outputTooLarge: 'The converted file is too large. Please try a smaller document.',
    captchaRequired:
      'Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.',
    captchaFailed: 'The security check failed or expired. Please try it again.',
    supportTicketFull:
      'This ticket has reached its limit of messages or attachments. Please open a new ticket.',
  },

  /** Link targets in the editor. Keep "https://" and the example address. */
  links: {
    httpsOnly: 'Use a web address starting with https://',
    fullUrl: 'Enter a full web address, e.g. https://example.com',
    email: 'Enter a valid email address.',
    phone: 'Enter a phone number (digits, spaces, +).',
    /** {count} is the document's page count. */
    page: 'Choose a page between 1 and {count}.',
  },
};

export default errors;
