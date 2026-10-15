import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/errors.ts). Missing or '' keys fall back to English. */
const errors: DeepPartial<WorkspaceMessages['errors']> = {
  pdf: {
    // This PDF is password-protected. Unlock it first, then try again.
    encrypted: '',
    // This PDF is password-protected. Unlock it first, then repair it.
    encryptedRepair: '',
    // This file could not be read as a PDF. It may be damaged or not a PDF.
    invalidPdf: '',
    // No pages could be recovered from this file. It may not be a PDF, or too much of it is missing.
    nothingRecovered: '',
    // Page {page} does not exist in this document.
    pageMissing: '',
    // Add at least one PDF to merge.
    mergeNoInput: '',
    // No pages were selected.
    noPagesSelected: '',
    // Choose at least one range to split.
    splitNoRange: '',
    // A PDF needs at least one page.
    needOnePage: '',
    // Rotation must be a multiple of 90°.
    rotationStep: '',
    // Unknown source document.
    unknownSource: '',
    // The margins are larger than page {page}. Reduce them and try again.
    marginsTooLarge: '',
    // Unknown page size.
    unknownPageSize: '',
    // The format must include {n} where the page number goes.
    numberFormat: '',
    // Enter the watermark text.
    watermarkText: '',
    // The watermark image could not be read. Use a PNG or JPG file.
    watermarkImage: '',
    // Add at least one image.
    noImages: '',
    // One of the images could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: '',
    // Unknown compression level.
    unknownCompression: '',
    // Keep the document under 200,000 characters.
    createTooLong: '',
    // This template is limited to 300 pages.
    createTooManyPages: '',
    // The selected font cannot display every character. Choose a compatible font in Font Library.
    createFontChars: '',
    // Use a three-letter currency code and no more than 200 invoice items.
    invoiceItems: '',
    // Invoice quantities and prices must be valid non-negative numbers.
    invoiceNumbers: '',
    // The original font cannot be reused for this text. Choose another font.
    originalFontUnusable: '',
    // The original font ({font}) cannot be reused for this text. Choose another font.
    originalFontUnusableNamed: '',
    // An edit refers to a missing page.
    editMissingPage: '',
    // One of the images could not be embedded.
    imageEmbed: '',
    // Some characters in your text are not supported by the built-in PDF fonts (Latin alphabets only for now).
    standardFontChars: '',
    // The selected font does not contain all characters in this text. Choose another font.
    customFontChars: '',
    // The original font cannot show some characters of this text. Choose another font.
    originalFontChars: '',
    // The original font ({font}) cannot show some characters of this text. Choose another font.
    originalFontCharsNamed: '',
    // XFA forms cannot be extended here. Use a standard PDF or AcroForm.
    xfaForm: '',
    // Add no more than 500 fields per document.
    tooManyFields: '',
    // Every field needs a unique name (no periods or control characters), up to 120 characters.
    fieldName: '',
    // Fields must be at least 8 points wide and high.
    fieldSize: '',
    // Keep form fields inside the page.
    fieldInside: '',
    // Form values currently require a Latin-compatible character set.
    formLatin: '',
    // Choose between 1 and 50 distinct options.
    fieldOptions: '',
    // The default value must match an option.
    defaultValue: '',
    // Make the radio group taller so each option has room.
    radioHeight: '',
    // The form in this PDF could not be read.
    formUnreadable: '',
    // The field “{name}” does not exist in this form.
    fieldMissing: '',
    // “{name}” allows at most {max} characters.
    fieldMaxLength: '',
    // “{name}” contains characters this form’s font can’t write (only Latin letters, digits and common symbols).
    fieldChars: '',
    // OCR result refers to a missing page.
    ocrMissingPage: '',
    // The text layer for page {page} could not be read.
    ocrLayer: '',
    // Mark at least one area to redact.
    redactNone: '',
    // A redacted page is outside the document.
    redactOutside: '',
    // The result could not be verified, so it was not saved. Please try again.
    outputInvalid: '',
    // Unknown task: {task}
    unknownTask: '',
    // The document is not loaded in the engine.
    notLoaded: '',
    // Something went wrong while processing the PDF. Please try again.
    internal: '',
    // Your browser ran out of memory processing this file. Try fewer or smaller files.
    workerCrashed: '',
    // Cancelled.
    cancelled: '',
    // The OCR engine or language model could not load or process this page. Check your connection and try again.
    ocrEngine: '',
    // OCR stopped responding. Try again with fewer pages or a smaller scan.
    ocrTimeout: '',
  },
  ranges: {
    // The document has no pages.
    noPages: '',
    // Enter at least one page or range, e.g. 1-3, 5.
    empty: '',
    // “{part}” is not a valid page or range.
    invalidPart: '',
    // Page numbers start at 1.
    startAtOne: '',
    pageMissing: {
      // zero: Page {page} does not exist — the document has {count} pages.
      zero: '',
      // one: Page {page} does not exist — the document has {count} page.
      one: '',
      // two: Page {page} does not exist — the document has {count} pages.
      two: '',
      // few: Page {page} does not exist — the document has {count} pages.
      few: '',
      // many: Page {page} does not exist — the document has {count} pages.
      many: '',
      // other: Page {page} does not exist — the document has {count} pages.
      other: '',
    },
    // “{part}” goes backwards. Use {to}-{from} instead.
    backwards: '',
    // Chunk size must be a whole number of at least 1.
    chunkSize: '',
  },
  api: {
    // Something went wrong. Please try again.
    internal: '',
    // Could not reach the server. Check your connection and try again.
    network: '',
    // The request failed (HTTP {status}).
    httpFailed: '',
    // This tool is part of the {plan} plan.
    upgradeRequired: '',
    rateLimited: {
      // zero: Too many requests from your connection. Please try again in {count} seconds.
      zero: '',
      // one: Too many requests from your connection. Please try again in {count} second.
      one: '',
      // two: Too many requests from your connection. Please try again in {count} seconds.
      two: '',
      // few: Too many requests from your connection. Please try again in {count} seconds.
      few: '',
      // many: Too many requests from your connection. Please try again in {count} seconds.
      many: '',
      // other: Too many requests from your connection. Please try again in {count} seconds.
      other: '',
    },
    // The processing service is unavailable right now. Please try again later.
    serviceUnavailable: '',
    // Expected a JSON body.
    expectedJson: '',
    // Expected a multipart form upload.
    expectedUpload: '',
    // No file was uploaded.
    noFile: '',
    // Files up to {size} MB are supported.
    fileTooLarge: '',
    // This file type is not supported by this tool.
    unsupportedType: '',
    // That request is too large.
    requestTooLarge: '',
    // {tool} is not available on this site yet.
    toolUnavailable: '',
    // Unknown conversion tool.
    unknownConversion: '',
    // Unknown operation.
    unknownOperation: '',
    // The converter is busy right now. Please try again in a minute.
    converterBusy: '',
    // The conversion service is busy. Try again shortly.
    conversionBusy: '',
    // The conversion service could not convert this file.
    conversionFailed: '',
    // The converted file could not be downloaded.
    conversionDownload: '',
    // This document took too long to convert. Try a smaller file.
    conversionTimeout: '',
    // This document could not be converted.
    conversionError: '',
    // This document could not be converted. It may be damaged or password-protected.
    conversionRefused: '',
    // This tool needs the processing service, which is not set up.
    processingNotConfigured: '',
    // The file could not be processed.
    processingFailed: '',
    // The processing service is busy. Try again shortly.
    processingBusy: '',
    // The processing service could not handle this file.
    processingError: '',
    // Invalid options.
    invalidOptions: '',
    // Choose between one and three languages.
    languageCount: '',
    // Unsupported language.
    unsupportedLanguage: '',
    // The AI assistant is not set up on this site.
    aiNotConfigured: '',
    // This document is too long for the AI assistant in one go.
    aiTooLong: '',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    aiTooLongSplit: '',
    // This part of the document is too long to translate in one go.
    translateTooLong: '',
    // The AI service is busy. Please try again in a moment.
    aiBusy: '',
    // The AI service is misconfigured.
    aiMisconfigured: '',
    // The AI service could not answer right now.
    aiUnavailable: '',
    // The AI assistant declined to answer this request.
    aiRefused: '',
    // The AI assistant declined to translate this text.
    translateRefused: '',
    // The translation came back incomplete. Please try again.
    translationIncomplete: '',
    // Unknown AI tool.
    unknownAiTool: '',
    // Add at least one document.
    addDocument: '',
    tooManyDocuments: {
      // zero: This tool accepts up to {count} documents.
      zero: '',
      // one: This tool accepts up to {count} document.
      one: '',
      // two: This tool accepts up to {count} documents.
      two: '',
      // few: This tool accepts up to {count} documents.
      few: '',
      // many: This tool accepts up to {count} documents.
      many: '',
      // other: This tool accepts up to {count} documents.
      other: '',
    },
    // Each document needs its page text.
    pageTextMissing: '',
    // Invalid page data.
    invalidPageData: '',
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: '',
    // No text was found. If the PDF is a scan, run OCR PDF first.
    noTextShort: '',
    // Type a question.
    typeQuestion: '',
    // Please shorten your question.
    shortenQuestion: '',
    // Invalid history.
    invalidHistory: '',
    // Choose a language to translate into.
    chooseLanguage: '',
    // Unknown source language.
    unknownSourceLanguage: '',
    // Nothing to translate.
    nothingToTranslate: '',
    // Too many pages in one request.
    tooManyPages: '',
    // Accounts are not set up on this site yet.
    accountsNotConfigured: '',
    // Sign in to delete your account.
    signInToDelete: '',
    // Sign in to add a password.
    signInToAddPassword: '',
    // Sign in to see your sessions.
    signInToSeeSessions: '',
    // Sign in to change this setting.
    signInToChange: '',
    // Sign in again to continue.
    signInAgain: '',
    // This step expired. Please sign in again.
    stepExpired: '',
    // Choose a session to sign out.
    chooseSession: '',
    // That session no longer exists.
    sessionGone: '',
    // Use Sign out to end this session.
    useSignOut: '',
    // This request did not come from the site.
    foreignOrigin: '',
    // That password is not correct.
    wrongPassword: '',
    // That code is not correct.
    wrongCode: '',
    // Too many attempts. Please try again later.
    tooManyAttempts: '',
    // Choose a different password.
    choosePassword: '',
    // This account already has a password. Use “Change password” instead.
    passwordAlreadySet: '',
    // You already have the maximum number of sessions.
    maxSessions: '',
    // Enter your password.
    enterPassword: '',
    // Enter your password to delete your account.
    passwordToDelete: '',
    // Enter a code from your authenticator app, or a backup code.
    enterCode: '',
    // For your security, sign in again and retry within {minutes} minutes.
    freshSession: '',
    // For your security, sign in again and then add the password within {minutes} minutes.
    freshSessionPassword: '',
    // Verify your email address first, then add a password.
    verifyEmailFirst: '',
    // Two-factor sign-in is not turned on for this account.
    twoFactorOff: '',
    // That request could not be completed.
    requestFailed: '',
  },
  links: {
    // Use a web address starting with https://
    httpsOnly: '',
    // Enter a full web address, e.g. https://example.com
    fullUrl: '',
    // Enter a valid email address.
    email: '',
    // Enter a phone number (digits, spaces, +).
    phone: '',
    // Choose a page between 1 and {count}.
    page: '',
  },
};

export default errors;
