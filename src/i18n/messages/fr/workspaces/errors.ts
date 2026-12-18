import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/errors.ts). Missing or '' keys fall back to English. */
const errors: DeepPartial<WorkspaceMessages['errors']> = {
  pdf: {
    // This PDF is password-protected. Unlock it first, then try again.
    encrypted: 'Ce PDF est protégé par mot de passe. Déverrouillez-le d’abord, puis réessayez.',
    // This PDF is password-protected. Unlock it first, then repair it.
    encryptedRepair: 'Ce PDF est protégé par mot de passe. Déverrouillez-le d’abord, puis réparez-le.',
    // This file could not be read as a PDF. It may be damaged or not a PDF.
    invalidPdf:
      'Ce fichier n’a pas pu être lu comme un PDF. Il est peut-être endommagé, ou ce n’est pas un PDF.',
    // No pages could be recovered from this file. It may not be a PDF, or too much of it is missing.
    nothingRecovered:
      'Aucune page n’a pu être récupérée dans ce fichier. Ce n’est peut-être pas un PDF, ou il en manque une trop grande partie.',
    // Page {page} does not exist in this document.
    pageMissing: 'La page {page} n’existe pas dans ce document.',
    // Add at least one PDF to merge.
    mergeNoInput: 'Ajoutez au moins un PDF à fusionner.',
    // No pages were selected.
    noPagesSelected: 'Aucune page n’a été sélectionnée.',
    // Choose at least one range to split.
    splitNoRange: 'Choisissez au moins une plage à extraire.',
    // A PDF needs at least one page.
    needOnePage: 'Un PDF doit contenir au moins une page.',
    // Rotation must be a multiple of 90°.
    rotationStep: 'La rotation doit être un multiple de 90°.',
    // Unknown source document.
    unknownSource: 'Document source inconnu.',
    // The margins are larger than page {page}. Reduce them and try again.
    marginsTooLarge: 'Les marges sont plus grandes que la page {page}. Réduisez-les, puis réessayez.',
    // Unknown page size.
    unknownPageSize: 'Format de page inconnu.',
    // The format must include {n} where the page number goes.
    numberFormat: 'Le format doit contenir {n} à l’endroit du numéro de page.',
    // Enter the watermark text.
    watermarkText: 'Saisissez le texte du filigrane.',
    // The watermark image could not be read. Use a PNG or JPG file.
    watermarkImage: 'L’image du filigrane n’a pas pu être lue. Utilisez un fichier PNG ou JPG.',
    // Add at least one image.
    noImages: 'Ajoutez au moins une image.',
    // One of the images could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable:
      'Une des images n’a pas pu être lue. Essayez de l’enregistrer à nouveau en JPG ou en PNG.',
    // Unknown compression level.
    unknownCompression: 'Niveau de compression inconnu.',
    // Keep the document under 200,000 characters.
    createTooLong: 'Le document doit compter moins de 200 000 caractères.',
    // This template is limited to 300 pages.
    createTooManyPages: 'Ce modèle est limité à 300 pages.',
    // The font of this design cannot show these characters: {chars}. Remove or replace them and try again. In Create PDF you can also pick a Font Library font that has them.
    createFontChars:
      'La police de ce modèle ne peut pas afficher ces caractères : {chars}. Supprimez-les ou remplacez-les, puis réessayez. Dans Créer un PDF, vous pouvez aussi choisir une police de la bibliothèque qui les contient.',
    // Use a PNG or JPG picture of at most 5 MB.
    createImage: 'Utilisez une image PNG ou JPG de 5 Mo au maximum.',
    // Use a three-letter currency code and no more than 200 invoice items.
    invoiceItems: 'Utilisez un code de devise à trois lettres et 200 lignes de facture au maximum.',
    // Invoice quantities and prices must be valid non-negative numbers.
    invoiceNumbers: 'Les quantités et les prix de la facture doivent être des nombres valides et positifs.',
    // The original font cannot be reused for this text. Choose another font.
    originalFontUnusable:
      'La police d’origine ne peut pas être réutilisée pour ce texte. Choisissez une autre police.',
    // The original font ({font}) cannot be reused for this text. Choose another font.
    originalFontUnusableNamed:
      'La police d’origine ({font}) ne peut pas être réutilisée pour ce texte. Choisissez une autre police.',
    // An edit refers to a missing page.
    editMissingPage: 'Une modification fait référence à une page inexistante.',
    // One of the images could not be embedded.
    imageEmbed: 'Une des images n’a pas pu être intégrée.',
    // Some characters in your text are not supported by the built-in PDF fonts (Latin alphabets only). Choose a font from the font library, such as Noto Sans Arabic.
    standardFontChars:
      'Certains caractères de votre texte ne sont pas pris en charge par les polices PDF intégrées (alphabets latins uniquement). Choisissez une police de la bibliothèque de polices, par exemple Noto Sans Arabic.',
    // The selected font does not contain all characters in this text. Choose another font.
    customFontChars:
      'La police choisie ne contient pas tous les caractères de ce texte. Choisissez une autre police.',
    // The original font cannot show some characters of this text. Choose another font.
    originalFontChars:
      'La police d’origine ne peut pas afficher certains caractères de ce texte. Choisissez une autre police.',
    // The original font ({font}) cannot show some characters of this text. Choose another font.
    originalFontCharsNamed:
      'La police d’origine ({font}) ne peut pas afficher certains caractères de ce texte. Choisissez une autre police.',
    // XFA forms cannot be extended here. Use a standard PDF or AcroForm.
    xfaForm:
      'Les formulaires XFA ne peuvent pas être complétés ici. Utilisez un PDF standard ou un formulaire AcroForm.',
    // Add no more than 500 fields per document.
    tooManyFields: 'Ajoutez 500 champs au maximum par document.',
    // Every field needs a unique name (no periods or control characters), up to 120 characters.
    fieldName:
      'Chaque champ doit avoir un nom unique (sans points ni caractères de contrôle), de 120 caractères au maximum.',
    // Fields must be at least 8 points wide and high.
    fieldSize: 'Les champs doivent mesurer au moins 8 points de large et de haut.',
    // Keep form fields inside the page.
    fieldInside: 'Gardez les champs du formulaire à l’intérieur de la page.',
    // Form values currently require a Latin-compatible character set.
    formLatin: 'Les valeurs de formulaire nécessitent pour l’instant un jeu de caractères latin.',
    // Choose between 1 and 50 distinct options.
    fieldOptions: 'Choisissez entre 1 et 50 options distinctes.',
    // The default value must match an option.
    defaultValue: 'La valeur par défaut doit correspondre à une option.',
    // Make the radio group taller so each option has room.
    radioHeight: 'Agrandissez le groupe de boutons radio pour que chaque option ait sa place.',
    // The form in this PDF could not be read.
    formUnreadable: 'Le formulaire de ce PDF n’a pas pu être lu.',
    // The field “{name}” does not exist in this form.
    fieldMissing: 'Le champ « {name} » n’existe pas dans ce formulaire.',
    // “{name}” allows at most {max} characters.
    fieldMaxLength: '« {name} » accepte {max} caractères au maximum.',
    // “{name}” contains characters this form’s font can’t write (only Latin letters, digits and common symbols).
    fieldChars:
      '« {name} » contient des caractères que la police de ce formulaire ne peut pas écrire (uniquement lettres latines, chiffres et symboles courants).',
    // OCR result refers to a missing page.
    ocrMissingPage: 'Le résultat de l’OCR fait référence à une page inexistante.',
    // The text layer for page {page} could not be read.
    ocrLayer: 'La couche de texte de la page {page} n’a pas pu être lue.',
    // Mark at least one area to redact.
    redactNone: 'Marquez au moins une zone à caviarder.',
    // A redacted page is outside the document.
    redactOutside: 'Une page caviardée se trouve hors du document.',
    // The result could not be verified, so it was not saved. Please try again.
    outputInvalid: 'Le résultat n’a pas pu être vérifié, il n’a donc pas été enregistré. Veuillez réessayer.',
    // This file could not be redacted safely: the result still held content from a redacted page, so nothing was saved.
    redactionLeak:
      'Ce fichier n’a pas pu être caviardé en toute sécurité : le résultat contenait encore du contenu d’une page caviardée, rien n’a donc été enregistré.',
    // Unknown task: {task}
    unknownTask: 'Tâche inconnue : {task}',
    // The document is not loaded in the engine.
    notLoaded: 'Le document n’est pas chargé dans le moteur.',
    // Something went wrong while processing the PDF. Please try again.
    internal: 'Une erreur s’est produite pendant le traitement du PDF. Veuillez réessayer.',
    // Your browser ran out of memory processing this file. Try fewer or smaller files.
    workerCrashed:
      'Votre navigateur a manqué de mémoire pendant le traitement de ce fichier. Essayez avec moins de fichiers ou des fichiers plus petits.',
    // Cancelled.
    cancelled: 'Annulé.',
    // The OCR engine or language model could not load or process this page. Check your connection and try again.
    ocrEngine:
      'Le moteur OCR ou le modèle de langue n’a pas pu charger ou traiter cette page. Vérifiez votre connexion et réessayez.',
    // OCR stopped responding. Try again with fewer pages or a smaller scan.
    ocrTimeout: 'L’OCR ne répond plus. Réessayez avec moins de pages ou un scan plus petit.',
  },
  ranges: {
    // The document has no pages.
    noPages: 'Le document ne contient aucune page.',
    // Enter at least one page or range, e.g. 1-3, 5.
    empty: 'Saisissez au moins une page ou une plage, par exemple 1-3, 5.',
    // “{part}” is not a valid page or range.
    invalidPart: '« {part} » n’est pas une page ou une plage valide.',
    // Page numbers start at 1.
    startAtOne: 'Les numéros de page commencent à 1.',
    pageMissing: {
      // one: Page {page} does not exist — the document has {count} page.
      one: 'La page {page} n’existe pas : le document compte {count} page.',
      // other: Page {page} does not exist — the document has {count} pages.
      other: 'La page {page} n’existe pas : le document compte {count} pages.',
    },
    // “{part}” goes backwards. Use {to}-{from} instead.
    backwards: '« {part} » est inversée. Utilisez plutôt {to}-{from}.',
    // Chunk size must be a whole number of at least 1.
    chunkSize: 'La taille des groupes doit être un nombre entier d’au moins 1.',
  },
  api: {
    // Something went wrong. Please try again.
    internal: 'Une erreur s’est produite. Veuillez réessayer.',
    // Could not reach the server. Check your connection and try again.
    network: 'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.',
    // The request failed (HTTP {status}).
    httpFailed: 'La requête a échoué (HTTP {status}).',
    // This tool is part of the {plan} plan.
    upgradeRequired: 'Cet outil fait partie de l’offre {plan}.',
    rateLimited: {
      // one: Too many requests from your connection. Please try again in {count} second.
      one: 'Trop de requêtes depuis votre connexion. Veuillez réessayer dans {count} seconde.',
      // other: Too many requests from your connection. Please try again in {count} seconds.
      other: 'Trop de requêtes depuis votre connexion. Veuillez réessayer dans {count} secondes.',
    },
    // The processing service is unavailable right now. Please try again later.
    serviceUnavailable:
      'Le service de traitement est indisponible pour le moment. Veuillez réessayer plus tard.',
    // Expected a JSON body.
    expectedJson: 'Un corps JSON était attendu.',
    // Expected a multipart form upload.
    expectedUpload: 'Un envoi de formulaire multipart était attendu.',
    // No file was uploaded.
    noFile: 'Aucun fichier n’a été envoyé.',
    // Files up to {size} MB are supported. Compress or split the file first, then try again.
    fileTooLarge:
      'Les fichiers jusqu’à {size} Mo sont pris en charge. Compressez ou divisez d’abord le fichier, puis réessayez.',
    // This file type is not supported by this tool.
    unsupportedType: 'Ce type de fichier n’est pas pris en charge par cet outil.',
    // That request is too large.
    requestTooLarge: 'Cette requête est trop volumineuse.',
    // {tool} is not available on this site yet.
    toolUnavailable: '{tool} n’est pas encore disponible sur ce site.',
    // Unknown conversion tool.
    unknownConversion: 'Outil de conversion inconnu.',
    // Unknown operation.
    unknownOperation: 'Opération inconnue.',
    // The converter is busy right now. Please try again in a minute.
    converterBusy: 'Le convertisseur est occupé pour le moment. Veuillez réessayer dans une minute.',
    // The conversion service is busy. Try again shortly.
    conversionBusy: 'Le service de conversion est occupé. Réessayez dans quelques instants.',
    // The conversion service could not convert this file.
    conversionFailed: 'Le service de conversion n’a pas pu convertir ce fichier.',
    // The converted file could not be downloaded.
    conversionDownload: 'Le fichier converti n’a pas pu être téléchargé.',
    // This document took too long to convert. Try a smaller file.
    conversionTimeout:
      'La conversion de ce document a pris trop de temps. Essayez avec un fichier plus petit.',
    // This document could not be converted.
    conversionError: 'Ce document n’a pas pu être converti.',
    // This document could not be converted. It may be damaged or password-protected.
    conversionRefused:
      'Ce document n’a pas pu être converti. Il est peut-être endommagé ou protégé par mot de passe.',
    // This tool needs the processing service, which is not set up.
    processingNotConfigured: 'Cet outil nécessite le service de traitement, qui n’est pas configuré.',
    // The file could not be processed.
    processingFailed: 'Le fichier n’a pas pu être traité.',
    // The processing service is busy. Try again shortly.
    processingBusy: 'Le service de traitement est occupé. Réessayez dans quelques instants.',
    // The processing service could not handle this file.
    processingError: 'Le service de traitement n’a pas pu traiter ce fichier.',
    // Invalid options.
    invalidOptions: 'Options non valides.',
    // Choose between one and three languages.
    languageCount: 'Choisissez entre une et trois langues.',
    // Unsupported language.
    unsupportedLanguage: 'Langue non prise en charge.',
    // The AI assistant is not set up on this site.
    aiNotConfigured: 'L’assistant IA n’est pas configuré sur ce site.',
    // You have used this month’s AI allowance. It renews on {date}.
    aiAllowanceUsed: 'Vous avez utilisé l’allocation d’IA de ce mois. Elle se renouvelle le {date}.',
    // This document is too long for the AI assistant in one go.
    aiTooLong: 'Ce document est trop long pour être traité en une seule fois par l’assistant IA.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    aiTooLongSplit:
      'Ce document est trop long pour être traité en une seule fois par l’assistant IA. Divisez-le en parties plus petites, puis réessayez.',
    // This part of the document is too long to translate in one go.
    translateTooLong: 'Cette partie du document est trop longue pour être traduite en une seule fois.',
    // The AI service is busy. Please try again in a moment.
    aiBusy: 'Le service d’IA est occupé. Veuillez réessayer dans un instant.',
    // The AI service is misconfigured.
    aiMisconfigured: 'Le service d’IA est mal configuré.',
    // The AI service could not answer right now.
    aiUnavailable: 'Le service d’IA n’a pas pu répondre pour le moment.',
    // The AI assistant declined to answer this request.
    aiRefused: 'L’assistant IA a refusé de répondre à cette demande.',
    // The AI assistant declined to translate this text.
    translateRefused: 'L’assistant IA a refusé de traduire ce texte.',
    // The translation came back incomplete. Please try again.
    translationIncomplete: 'La traduction est revenue incomplète. Veuillez réessayer.',
    // Unknown AI tool.
    unknownAiTool: 'Outil d’IA inconnu.',
    // Add at least one document.
    addDocument: 'Ajoutez au moins un document.',
    tooManyDocuments: {
      // one: This tool accepts up to {count} document.
      one: 'Cet outil accepte {count} document au maximum.',
      // other: This tool accepts up to {count} documents.
      other: 'Cet outil accepte {count} documents au maximum.',
    },
    // Each document needs its page text.
    pageTextMissing: 'Chaque document doit contenir le texte de ses pages.',
    // Invalid page data.
    invalidPageData: 'Données de page non valides.',
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'Aucun texte n’a été trouvé dans ce PDF. S’il s’agit d’un scan, utilisez d’abord OCR PDF.',
    // No text was found. If the PDF is a scan, run OCR PDF first.
    noTextShort: 'Aucun texte n’a été trouvé. Si le PDF est un scan, utilisez d’abord OCR PDF.',
    // Type a question.
    typeQuestion: 'Saisissez une question.',
    // Please shorten your question.
    shortenQuestion: 'Veuillez raccourcir votre question.',
    // Invalid history.
    invalidHistory: 'Historique non valide.',
    // Choose a language to translate into.
    chooseLanguage: 'Choisissez la langue de traduction.',
    // Unknown source language.
    unknownSourceLanguage: 'Langue source inconnue.',
    // Nothing to translate.
    nothingToTranslate: 'Rien à traduire.',
    // Too many pages in one request.
    tooManyPages: 'Trop de pages dans une seule requête.',
    // Accounts are not set up on this site yet.
    accountsNotConfigured: 'Les comptes ne sont pas encore disponibles sur ce site.',
    // Sign in to delete your account.
    signInToDelete: 'Connectez-vous pour supprimer votre compte.',
    // Sign in to add a password.
    signInToAddPassword: 'Connectez-vous pour ajouter un mot de passe.',
    // Sign in to see your sessions.
    signInToSeeSessions: 'Connectez-vous pour voir vos sessions.',
    // Sign in to download your data.
    signInToExport: 'Connectez-vous pour télécharger vos données.',
    // Sign in to change this setting.
    signInToChange: 'Connectez-vous pour modifier ce réglage.',
    // Sign in again to continue.
    signInAgain: 'Reconnectez-vous pour continuer.',
    // This step expired. Please sign in again.
    stepExpired: 'Cette étape a expiré. Veuillez vous reconnecter.',
    // Choose a session to sign out.
    chooseSession: 'Choisissez une session à déconnecter.',
    // That session no longer exists.
    sessionGone: 'Cette session n’existe plus.',
    // Use Sign out to end this session.
    useSignOut: 'Utilisez « Se déconnecter » pour mettre fin à cette session.',
    // This request did not come from the site.
    foreignOrigin: 'Cette requête ne provient pas du site.',
    // Payments are not available on this site yet.
    billingNotConfigured: 'Les paiements ne sont pas encore disponibles sur ce site.',
    // The payment service is not responding. Please try again in a few minutes.
    billingUnavailable: 'Le service de paiement ne répond pas. Réessayez dans quelques minutes.',
    // Sign in or create an account to buy a plan.
    signInToBuy: 'Connectez-vous ou créez un compte pour acheter une formule.',
    // Confirm your email address before buying a plan.
    verifyEmailToBuy: 'Confirmez votre adresse e-mail avant d’acheter une formule.',
    // You already have this plan. Manage it from your account.
    alreadySubscribed: 'Vous avez déjà cette formule. Gérez-la depuis votre compte.',
    // There is no billing account for this sign-in yet.
    noBillingAccount: 'Aucun compte de facturation n’existe encore pour cette connexion.',
    // That payment could not be found.
    checkoutNotFound: 'Ce paiement est introuvable.',
    // That password is not correct.
    wrongPassword: 'Ce mot de passe est incorrect.',
    // That code is not correct.
    wrongCode: 'Ce code est incorrect.',
    // Too many attempts. Please try again later.
    tooManyAttempts: 'Trop de tentatives. Veuillez réessayer plus tard.',
    // Choose a different password.
    choosePassword: 'Choisissez un autre mot de passe.',
    // This account already has a password. Use “Change password” instead.
    passwordAlreadySet: 'Ce compte a déjà un mot de passe. Utilisez plutôt « Modifier le mot de passe ».',
    // You already have the maximum number of sessions.
    maxSessions: 'Vous avez déjà atteint le nombre maximal de sessions.',
    // Enter your password.
    enterPassword: 'Saisissez votre mot de passe.',
    // Enter your password to delete your account.
    passwordToDelete: 'Saisissez votre mot de passe pour supprimer votre compte.',
    // Your subscription still renews. Cancel it first with “Manage billing” on this page, then delete your account.
    deleteCancelSubscription:
      'Votre abonnement se renouvelle encore. Résiliez-le d’abord avec « Gérer la facturation » sur cette page, puis supprimez votre compte.',
    // Admin team members cannot delete their account. Leave the admin team first (a Super Admin can remove you).
    deleteLeaveTeam:
      'Les membres de l’équipe d’administration ne peuvent pas supprimer leur compte. Quittez d’abord l’équipe (un Super Admin peut vous retirer).',
    // Enter a code from your authenticator app, or a backup code.
    enterCode: 'Saisissez un code de votre application d’authentification, ou un code de secours.',
    // For your security, sign in again and retry within {minutes} minutes.
    freshSession: 'Pour votre sécurité, reconnectez-vous et réessayez dans les {minutes} minutes.',
    // For your security, sign in again and then add the password within {minutes} minutes.
    freshSessionPassword:
      'Pour votre sécurité, reconnectez-vous puis ajoutez le mot de passe dans les {minutes} minutes.',
    // Verify your email address first, then add a password.
    verifyEmailFirst: 'Vérifiez d’abord votre adresse e-mail, puis ajoutez un mot de passe.',
    // Two-factor sign-in is not turned on for this account.
    twoFactorOff: 'La validation en deux étapes n’est pas activée pour ce compte.',
    // That request could not be completed.
    requestFailed: 'Cette requête n’a pas pu aboutir.',
    // Enter your name (up to {max} characters).
    supportInvalidName: 'Indiquez votre nom (jusqu’à {max} caractères).',
    // Enter a valid email address.
    supportInvalidEmail: 'Saisissez une adresse e-mail valide.',
    // Enter a subject of {min} to {max} characters.
    supportInvalidSubject: 'Indiquez un objet de {min} à {max} caractères.',
    // Choose a topic.
    supportInvalidCategory: 'Choisissez un sujet.',
    // Write a message of {min} to {max} characters.
    supportInvalidMessage: 'Écrivez un message de {min} à {max} caractères.',
    // Your request could not be sent. Please check it and try again in a moment.
    supportRejected: 'Votre demande n’a pas pu être envoyée. Vérifiez-la et réessayez dans un instant.',
    // You have sent several requests in a short time. Please try again in a few minutes.
    supportTooMany: 'Vous avez envoyé plusieurs demandes en peu de temps. Réessayez dans quelques minutes.',
    // This ticket does not exist, or the link is not valid.
    supportNotFound: 'Cette demande n’existe pas, ou le lien n’est pas valide.',
    // Attach a PDF, PNG, JPEG or plain-text (.txt) file.
    supportAttachmentType: 'Joignez un fichier PDF, PNG, JPEG ou texte brut (.txt).',
    // Attachments can be up to {size} MB.
    supportAttachmentSize: 'Les pièces jointes peuvent faire jusqu’à {size} Mo.',
    // The upload was too slow and was stopped. Check your connection and try again.
    uploadTooSlow: 'L’envoi était trop lent et a été interrompu. Vérifiez votre connexion et réessayez.',
    // The server is busy with other documents right now. Please try again in a minute.
    serverBusy: 'Le serveur traite d’autres documents en ce moment. Réessayez dans une minute.',
    // The converted file is too large. Please try a smaller document.
    outputTooLarge: 'Le fichier converti est trop volumineux. Essayez avec un document plus petit.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'Veuillez effectuer la vérification de sécurité, puis réessayez. Si elle ne s’affiche pas, autorisez challenges.cloudflare.com pour ce site ou écrivez à support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'La vérification de sécurité a échoué ou a expiré. Veuillez la refaire.',
    // This ticket has reached its limit of messages or attachments. Please open a new ticket.
    supportTicketFull:
      'Ce ticket a atteint sa limite de messages ou de pièces jointes. Veuillez ouvrir un nouveau ticket.',
  },
  links: {
    // Use a web address starting with https://
    httpsOnly: 'Utilisez une adresse web commençant par https://',
    // Enter a full web address, e.g. https://example.com
    fullUrl: 'Saisissez une adresse web complète, par exemple https://example.com',
    // Enter a valid email address.
    email: 'Saisissez une adresse e-mail valide.',
    // Enter a phone number (digits, spaces, +).
    phone: 'Saisissez un numéro de téléphone (chiffres, espaces, +).',
    // Choose a page between 1 and {count}.
    page: 'Choisissez une page entre 1 et {count}.',
  },
};

export default errors;
