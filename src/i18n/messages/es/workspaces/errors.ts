import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/errors.ts). Missing or '' keys fall back to English. */
const errors: DeepPartial<WorkspaceMessages['errors']> = {
  pdf: {
    // This PDF is password-protected. Unlock it first, then try again.
    encrypted: 'Este PDF está protegido con contraseña. Desbloquéelo primero e inténtelo de nuevo.',
    // This PDF is password-protected. Unlock it first, then repair it.
    encryptedRepair: 'Este PDF está protegido con contraseña. Desbloquéelo primero y luego repárelo.',
    // This file could not be read as a PDF. It may be damaged or not a PDF.
    invalidPdf: 'No se ha podido leer este archivo como PDF. Puede que esté dañado o que no sea un PDF.',
    // No pages could be recovered from this file. It may not be a PDF, or too much of it is missing.
    nothingRecovered:
      'No se ha podido recuperar ninguna página de este archivo. Puede que no sea un PDF o que le falte demasiado contenido.',
    // Page {page} does not exist in this document.
    pageMissing: 'La página {page} no existe en este documento.',
    // Add at least one PDF to merge.
    mergeNoInput: 'Añada al menos un PDF para unir.',
    // No pages were selected.
    noPagesSelected: 'No se ha seleccionado ninguna página.',
    // Choose at least one range to split.
    splitNoRange: 'Elija al menos un intervalo para dividir.',
    // A PDF needs at least one page.
    needOnePage: 'Un PDF necesita al menos una página.',
    // Rotation must be a multiple of 90°.
    rotationStep: 'El giro debe ser un múltiplo de 90°.',
    // Unknown source document.
    unknownSource: 'Documento de origen desconocido.',
    // The margins are larger than page {page}. Reduce them and try again.
    marginsTooLarge: 'Los márgenes son mayores que la página {page}. Redúzcalos e inténtelo de nuevo.',
    // Unknown page size.
    unknownPageSize: 'Tamaño de página desconocido.',
    // The format must include {n} where the page number goes.
    numberFormat: 'El formato debe incluir {n} donde va el número de página.',
    // Enter the watermark text.
    watermarkText: 'Introduzca el texto de la marca de agua.',
    // The watermark image could not be read. Use a PNG or JPG file.
    watermarkImage: 'No se ha podido leer la imagen de la marca de agua. Use un archivo PNG o JPG.',
    // Add at least one image.
    noImages: 'Añada al menos una imagen.',
    // One of the images could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: 'No se ha podido leer una de las imágenes. Pruebe a volver a guardarla como JPG o PNG.',
    // Unknown compression level.
    unknownCompression: 'Nivel de compresión desconocido.',
    // Keep the document under 200,000 characters.
    createTooLong: 'Mantenga el documento por debajo de 200 000 caracteres.',
    // This template is limited to 300 pages.
    createTooManyPages: 'Esta plantilla está limitada a 300 páginas.',
    // The font of this design cannot show these characters: {chars}. Remove or replace them and try again. In Create PDF you can also pick a Font Library font that has them.
    createFontChars:
      'La fuente de este diseño no puede mostrar estos caracteres: {chars}. Elimínelos o sustitúyalos y vuelva a intentarlo. En Crear PDF también puede elegir una fuente de la Biblioteca de fuentes que los incluya.',
    // Use a PNG or JPG picture of at most 5 MB.
    createImage: 'Use una imagen PNG o JPG de 5 MB como máximo.',
    // Use a three-letter currency code and no more than 200 invoice items.
    invoiceItems: 'Use un código de moneda de tres letras y no más de 200 conceptos de factura.',
    // Invoice quantities and prices must be valid non-negative numbers.
    invoiceNumbers: 'Las cantidades y los precios de la factura deben ser números válidos no negativos.',
    // The original font cannot be reused for this text. Choose another font.
    originalFontUnusable: 'La fuente original no se puede reutilizar para este texto. Elija otra fuente.',
    // The original font ({font}) cannot be reused for this text. Choose another font.
    originalFontUnusableNamed:
      'La fuente original ({font}) no se puede reutilizar para este texto. Elija otra fuente.',
    // An edit refers to a missing page.
    editMissingPage: 'Una edición hace referencia a una página que no existe.',
    // One of the images could not be embedded.
    imageEmbed: 'No se ha podido incrustar una de las imágenes.',
    // Some characters in your text are not supported by the built-in PDF fonts (Latin alphabets only). Choose a font from the font library, such as Noto Sans Arabic.
    standardFontChars:
      'Algunos caracteres de su texto no son compatibles con las fuentes PDF integradas (solo alfabetos latinos). Elija una fuente de la biblioteca de fuentes, como Noto Sans Arabic.',
    // The selected font does not contain all characters in this text. Choose another font.
    customFontChars:
      'La fuente seleccionada no contiene todos los caracteres de este texto. Elija otra fuente.',
    // The original font cannot show some characters of this text. Choose another font.
    originalFontChars:
      'La fuente original no puede mostrar algunos caracteres de este texto. Elija otra fuente.',
    // The original font ({font}) cannot show some characters of this text. Choose another font.
    originalFontCharsNamed:
      'La fuente original ({font}) no puede mostrar algunos caracteres de este texto. Elija otra fuente.',
    // XFA forms cannot be extended here. Use a standard PDF or AcroForm.
    xfaForm: 'Los formularios XFA no se pueden ampliar aquí. Use un PDF estándar o un AcroForm.',
    // Add no more than 500 fields per document.
    tooManyFields: 'No añada más de 500 campos por documento.',
    // Every field needs a unique name (no periods or control characters), up to 120 characters.
    fieldName:
      'Cada campo necesita un nombre único (sin puntos ni caracteres de control), de hasta 120 caracteres.',
    // Fields must be at least 8 points wide and high.
    fieldSize: 'Los campos deben medir al menos 8 puntos de ancho y de alto.',
    // Keep form fields inside the page.
    fieldInside: 'Mantenga los campos del formulario dentro de la página.',
    // Form values currently require a Latin-compatible character set.
    formLatin:
      'Los valores del formulario requieren por ahora un conjunto de caracteres compatible con el alfabeto latino.',
    // Choose between 1 and 50 distinct options.
    fieldOptions: 'Elija entre 1 y 50 opciones distintas.',
    // The default value must match an option.
    defaultValue: 'El valor predeterminado debe coincidir con una opción.',
    // Make the radio group taller so each option has room.
    radioHeight: 'Aumente la altura del grupo de botones de opción para que cada opción tenga espacio.',
    // The form in this PDF could not be read.
    formUnreadable: 'No se ha podido leer el formulario de este PDF.',
    // The field “{name}” does not exist in this form.
    fieldMissing: 'El campo «{name}» no existe en este formulario.',
    // “{name}” allows at most {max} characters.
    fieldMaxLength: '«{name}» admite como máximo {max} caracteres.',
    // “{name}” contains characters this form’s font can’t write (only Latin letters, digits and common symbols).
    fieldChars:
      '«{name}» contiene caracteres que la fuente de este formulario no puede escribir (solo letras latinas, dígitos y símbolos habituales).',
    // OCR result refers to a missing page.
    ocrMissingPage: 'El resultado del OCR hace referencia a una página que no existe.',
    // The text layer for page {page} could not be read.
    ocrLayer: 'No se ha podido leer la capa de texto de la página {page}.',
    // Mark at least one area to redact.
    redactNone: 'Marque al menos un área que censurar.',
    // A redacted page is outside the document.
    redactOutside: 'Una página censurada está fuera del documento.',
    // The result could not be verified, so it was not saved. Please try again.
    outputInvalid: 'No se ha podido verificar el resultado, así que no se ha guardado. Inténtelo de nuevo.',
    // This file could not be redacted safely: the result still held content from a redacted page, so nothing was saved.
    redactionLeak:
      'Este archivo no se pudo censurar de forma segura: el resultado aún contenía contenido de una página censurada, así que no se ha guardado nada.',
    // Unknown task: {task}
    unknownTask: 'Tarea desconocida: {task}',
    // The document is not loaded in the engine.
    notLoaded: 'El documento no está cargado en el motor.',
    // Something went wrong while processing the PDF. Please try again.
    internal: 'Algo ha salido mal al procesar el PDF. Inténtelo de nuevo.',
    // Your browser ran out of memory processing this file. Try fewer or smaller files.
    workerCrashed:
      'Su navegador se ha quedado sin memoria al procesar este archivo. Pruebe con menos archivos o con archivos más pequeños.',
    // Cancelled.
    cancelled: 'Cancelado.',
    // The OCR engine or language model could not load or process this page. Check your connection and try again.
    ocrEngine:
      'El motor de OCR o el modelo de idioma no han podido cargarse o procesar esta página. Compruebe su conexión e inténtelo de nuevo.',
    // OCR stopped responding. Try again with fewer pages or a smaller scan.
    ocrTimeout:
      'El OCR ha dejado de responder. Inténtelo de nuevo con menos páginas o con un escaneo más pequeño.',
  },
  ranges: {
    // The document has no pages.
    noPages: 'El documento no tiene páginas.',
    // Enter at least one page or range, e.g. 1-3, 5.
    empty: 'Introduzca al menos una página o un intervalo, p. ej., 1-3, 5.',
    // “{part}” is not a valid page or range.
    invalidPart: '«{part}» no es una página ni un intervalo válidos.',
    // Page numbers start at 1.
    startAtOne: 'Los números de página empiezan en 1.',
    pageMissing: {
      // one: Page {page} does not exist — the document has {count} page.
      one: 'La página {page} no existe: el documento tiene {count} página.',
      // other: Page {page} does not exist — the document has {count} pages.
      other: 'La página {page} no existe: el documento tiene {count} páginas.',
    },
    // “{part}” goes backwards. Use {to}-{from} instead.
    backwards: '«{part}» va hacia atrás. Use {to}-{from} en su lugar.',
    // Chunk size must be a whole number of at least 1.
    chunkSize: 'El tamaño de los bloques debe ser un número entero de al menos 1.',
  },
  api: {
    // Something went wrong. Please try again.
    internal: 'Algo ha salido mal. Inténtelo de nuevo.',
    // Could not reach the server. Check your connection and try again.
    network: 'No se ha podido conectar con el servidor. Compruebe su conexión e inténtelo de nuevo.',
    // The request failed (HTTP {status}).
    httpFailed: 'La solicitud ha fallado (HTTP {status}).',
    // This tool is part of the {plan} plan.
    upgradeRequired: 'Esta herramienta forma parte del plan {plan}.',
    rateLimited: {
      // one: Too many requests from your connection. Please try again in {count} second.
      one: 'Demasiadas solicitudes desde su conexión. Inténtelo de nuevo dentro de {count} segundo.',
      // other: Too many requests from your connection. Please try again in {count} seconds.
      other: 'Demasiadas solicitudes desde su conexión. Inténtelo de nuevo dentro de {count} segundos.',
    },
    // The processing service is unavailable right now. Please try again later.
    serviceUnavailable:
      'El servicio de procesamiento no está disponible en este momento. Inténtelo de nuevo más tarde.',
    // Expected a JSON body.
    expectedJson: 'Se esperaba un cuerpo JSON.',
    // Expected a multipart form upload.
    expectedUpload: 'Se esperaba una subida de formulario multipart.',
    // No file was uploaded.
    noFile: 'No se ha subido ningún archivo.',
    // Files up to {size} MB are supported. Compress or split the file first, then try again.
    fileTooLarge:
      'Se admiten archivos de hasta {size} MB. Comprime o divide primero el archivo y vuelve a intentarlo.',
    // This file type is not supported by this tool.
    unsupportedType: 'Esta herramienta no admite este tipo de archivo.',
    // That request is too large.
    requestTooLarge: 'Esa solicitud es demasiado grande.',
    // {tool} is not available on this site yet.
    toolUnavailable: '{tool} aún no está disponible en este sitio.',
    // Unknown conversion tool.
    unknownConversion: 'Herramienta de conversión desconocida.',
    // Unknown operation.
    unknownOperation: 'Operación desconocida.',
    // The converter is busy right now. Please try again in a minute.
    converterBusy: 'El conversor está ocupado en este momento. Inténtelo de nuevo dentro de un minuto.',
    // The conversion service is busy. Try again shortly.
    conversionBusy: 'El servicio de conversión está ocupado. Inténtelo de nuevo en breve.',
    // The conversion service could not convert this file.
    conversionFailed: 'El servicio de conversión no ha podido convertir este archivo.',
    // The converted file could not be downloaded.
    conversionDownload: 'No se ha podido descargar el archivo convertido.',
    // This document took too long to convert. Try a smaller file.
    conversionTimeout:
      'Este documento ha tardado demasiado en convertirse. Pruebe con un archivo más pequeño.',
    // This document could not be converted.
    conversionError: 'No se ha podido convertir este documento.',
    // This document could not be converted. It may be damaged or password-protected.
    conversionRefused:
      'No se ha podido convertir este documento. Puede que esté dañado o protegido con contraseña.',
    // This tool needs the processing service, which is not set up.
    processingNotConfigured:
      'Esta herramienta necesita el servicio de procesamiento, que no está configurado.',
    // The file could not be processed.
    processingFailed: 'No se ha podido procesar el archivo.',
    // The processing service is busy. Try again shortly.
    processingBusy: 'El servicio de procesamiento está ocupado. Inténtelo de nuevo en breve.',
    // The processing service could not handle this file.
    processingError: 'El servicio de procesamiento no ha podido gestionar este archivo.',
    // Invalid options.
    invalidOptions: 'Opciones no válidas.',
    // Choose between one and three languages.
    languageCount: 'Elija entre uno y tres idiomas.',
    // Unsupported language.
    unsupportedLanguage: 'Idioma no admitido.',
    // The AI assistant is not set up on this site.
    aiNotConfigured: 'El asistente de IA no está configurado en este sitio.',
    // You have used this month’s AI allowance. It renews on {date}.
    aiAllowanceUsed: 'Ha usado la asignación de IA de este mes. Se renueva el {date}.',
    // This document is too long for the AI assistant in one go.
    aiTooLong: 'Este documento es demasiado largo para que el asistente de IA lo procese de una vez.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    aiTooLongSplit:
      'Este documento es demasiado largo para que el asistente de IA lo procese de una vez. Divídalo en partes más pequeñas e inténtelo de nuevo.',
    // This part of the document is too long to translate in one go.
    translateTooLong: 'Esta parte del documento es demasiado larga para traducirla de una vez.',
    // The AI service is busy. Please try again in a moment.
    aiBusy: 'El servicio de IA está ocupado. Inténtelo de nuevo en un momento.',
    // The AI service is misconfigured.
    aiMisconfigured: 'El servicio de IA está mal configurado.',
    // The AI service could not answer right now.
    aiUnavailable: 'El servicio de IA no ha podido responder en este momento.',
    // The AI assistant declined to answer this request.
    aiRefused: 'El asistente de IA se ha negado a responder a esta solicitud.',
    // The AI assistant declined to translate this text.
    translateRefused: 'El asistente de IA se ha negado a traducir este texto.',
    // The translation came back incomplete. Please try again.
    translationIncomplete: 'La traducción ha llegado incompleta. Inténtelo de nuevo.',
    // Unknown AI tool.
    unknownAiTool: 'Herramienta de IA desconocida.',
    // Add at least one document.
    addDocument: 'Añada al menos un documento.',
    tooManyDocuments: {
      // one: This tool accepts up to {count} document.
      one: 'Esta herramienta admite hasta {count} documento.',
      // other: This tool accepts up to {count} documents.
      other: 'Esta herramienta admite hasta {count} documentos.',
    },
    // Each document needs its page text.
    pageTextMissing: 'Cada documento necesita el texto de sus páginas.',
    // Invalid page data.
    invalidPageData: 'Datos de página no válidos.',
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'No se ha encontrado texto en este PDF. Si es un escaneo, ejecute antes OCR de PDF.',
    // No text was found. If the PDF is a scan, run OCR PDF first.
    noTextShort: 'No se ha encontrado texto. Si el PDF es un escaneo, ejecute antes OCR de PDF.',
    // Type a question.
    typeQuestion: 'Escriba una pregunta.',
    // Please shorten your question.
    shortenQuestion: 'Acorte su pregunta.',
    // Invalid history.
    invalidHistory: 'Historial no válido.',
    // Choose a language to translate into.
    chooseLanguage: 'Elija un idioma al que traducir.',
    // Unknown source language.
    unknownSourceLanguage: 'Idioma de origen desconocido.',
    // Nothing to translate.
    nothingToTranslate: 'No hay nada que traducir.',
    // Too many pages in one request.
    tooManyPages: 'Demasiadas páginas en una sola solicitud.',
    // Accounts are not set up on this site yet.
    accountsNotConfigured: 'Las cuentas aún no están configuradas en este sitio.',
    // Sign in to delete your account.
    signInToDelete: 'Inicie sesión para eliminar su cuenta.',
    // Sign in to add a password.
    signInToAddPassword: 'Inicie sesión para añadir una contraseña.',
    // Sign in to see your sessions.
    signInToSeeSessions: 'Inicie sesión para ver sus sesiones.',
    // Sign in to download your data.
    signInToExport: 'Inicie sesión para descargar sus datos.',
    // Sign in to change this setting.
    signInToChange: 'Inicie sesión para cambiar este ajuste.',
    // Sign in again to continue.
    signInAgain: 'Inicie sesión de nuevo para continuar.',
    // This step expired. Please sign in again.
    stepExpired: 'Este paso ha caducado. Inicie sesión de nuevo.',
    // Choose a session to sign out.
    chooseSession: 'Elija una sesión de la que cerrar sesión.',
    // That session no longer exists.
    sessionGone: 'Esa sesión ya no existe.',
    // Use Sign out to end this session.
    useSignOut: 'Use Cerrar sesión para finalizar esta sesión.',
    // This request did not come from the site.
    foreignOrigin: 'Esta solicitud no procede del sitio.',
    // Payments are not available on this site yet.
    billingNotConfigured: 'Los pagos aún no están disponibles en este sitio.',
    // The payment service is not responding. Please try again in a few minutes.
    billingUnavailable: 'El servicio de pago no responde. Vuelva a intentarlo dentro de unos minutos.',
    // Sign in or create an account to buy a plan.
    signInToBuy: 'Inicie sesión o cree una cuenta para comprar un plan.',
    // Confirm your email address before buying a plan.
    verifyEmailToBuy: 'Confirme su dirección de correo electrónico antes de comprar un plan.',
    // You already have this plan. Manage it from your account.
    alreadySubscribed: 'Ya tiene este plan. Gestiónelo desde su cuenta.',
    // There is no billing account for this sign-in yet.
    noBillingAccount: 'Todavía no hay una cuenta de facturación para este inicio de sesión.',
    // That payment could not be found.
    checkoutNotFound: 'No se ha encontrado ese pago.',
    // That password is not correct.
    wrongPassword: 'Esa contraseña no es correcta.',
    // That code is not correct.
    wrongCode: 'Ese código no es correcto.',
    // Too many attempts. Please try again later.
    tooManyAttempts: 'Demasiados intentos. Inténtelo de nuevo más tarde.',
    // Choose a different password.
    choosePassword: 'Elija una contraseña distinta.',
    // This account already has a password. Use “Change password” instead.
    passwordAlreadySet: 'Esta cuenta ya tiene una contraseña. Use «Cambiar contraseña» en su lugar.',
    // You already have the maximum number of sessions.
    maxSessions: 'Ya tiene el número máximo de sesiones.',
    // Enter your password.
    enterPassword: 'Introduzca su contraseña.',
    // Enter your password to delete your account.
    passwordToDelete: 'Introduzca su contraseña para eliminar su cuenta.',
    // Your subscription still renews. Cancel it first with “Manage billing” on this page, then delete your account.
    deleteCancelSubscription:
      'Su suscripción aún se renueva. Cancélela primero con «Gestionar la facturación» en esta página y luego elimine su cuenta.',
    // Admin team members cannot delete their account. Leave the admin team first (a Super Admin can remove you).
    deleteLeaveTeam:
      'Los miembros del equipo de administración no pueden eliminar su cuenta. Salga primero del equipo (un Super Admin puede retirarle).',
    // Enter a code from your authenticator app, or a backup code.
    enterCode: 'Introduzca un código de su aplicación de autenticación o un código de respaldo.',
    // For your security, sign in again and retry within {minutes} minutes.
    freshSession:
      'Por su seguridad, inicie sesión de nuevo y vuelva a intentarlo en un plazo de {minutes} minutos.',
    // For your security, sign in again and then add the password within {minutes} minutes.
    freshSessionPassword:
      'Por su seguridad, inicie sesión de nuevo y añada la contraseña en un plazo de {minutes} minutos.',
    // Verify your email address first, then add a password.
    verifyEmailFirst: 'Verifique primero su dirección de correo electrónico y luego añada una contraseña.',
    // Two-factor sign-in is not turned on for this account.
    twoFactorOff: 'El inicio de sesión de dos factores no está activado en esta cuenta.',
    // That request could not be completed.
    requestFailed: 'No se ha podido completar esa solicitud.',
    // Enter your name (up to {max} characters).
    supportInvalidName: 'Escribe tu nombre (hasta {max} caracteres).',
    // Enter a valid email address.
    supportInvalidEmail: 'Introduce una dirección de correo electrónico válida.',
    // Enter a subject of {min} to {max} characters.
    supportInvalidSubject: 'Escribe un asunto de {min} a {max} caracteres.',
    // Choose a topic.
    supportInvalidCategory: 'Elige un tema.',
    // Write a message of {min} to {max} characters.
    supportInvalidMessage: 'Escribe un mensaje de {min} a {max} caracteres.',
    // Your request could not be sent. Please check it and try again in a moment.
    supportRejected: 'No se ha podido enviar tu solicitud. Revísala e inténtalo de nuevo en un momento.',
    // You have sent several requests in a short time. Please try again in a few minutes.
    supportTooMany:
      'Has enviado varias solicitudes en poco tiempo. Inténtalo de nuevo dentro de unos minutos.',
    // This ticket does not exist, or the link is not valid.
    supportNotFound: 'Esta solicitud no existe o el enlace no es válido.',
    // Attach a PDF, PNG, JPEG or plain-text (.txt) file.
    supportAttachmentType: 'Adjunta un archivo PDF, PNG, JPEG o de texto sin formato (.txt).',
    // Attachments can be up to {size} MB.
    supportAttachmentSize: 'Los archivos adjuntos pueden ocupar hasta {size} MB.',
    // The upload was too slow and was stopped. Check your connection and try again.
    uploadTooSlow: 'La subida era demasiado lenta y se detuvo. Comprueba tu conexión y vuelve a intentarlo.',
    // The server is busy with other documents right now. Please try again in a minute.
    serverBusy:
      'El servidor está procesando otros documentos en este momento. Inténtalo de nuevo en un minuto.',
    // The converted file is too large. Please try a smaller document.
    outputTooLarge: 'El archivo convertido es demasiado grande. Prueba con un documento más pequeño.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'Completa la verificación de seguridad y vuelve a intentarlo. Si no aparece, permite challenges.cloudflare.com en este sitio o escribe a support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'La verificación de seguridad falló o caducó. Vuelve a intentarlo.',
    // This ticket has reached its limit of messages or attachments. Please open a new ticket.
    supportTicketFull:
      'Este ticket ha alcanzado su límite de mensajes o archivos adjuntos. Abre un ticket nuevo.',
  },
  links: {
    // Use a web address starting with https://
    httpsOnly: 'Use una dirección web que empiece por https://',
    // Enter a full web address, e.g. https://example.com
    fullUrl: 'Introduzca una dirección web completa, p. ej., https://example.com',
    // Enter a valid email address.
    email: 'Introduzca una dirección de correo electrónico válida.',
    // Enter a phone number (digits, spaces, +).
    phone: 'Introduzca un número de teléfono (dígitos, espacios, +).',
    // Choose a page between 1 and {count}.
    page: 'Elija una página entre 1 y {count}.',
  },
};

export default errors;
