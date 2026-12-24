import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/errors.ts). Missing or '' keys fall back to English. */
const errors: DeepPartial<WorkspaceMessages['errors']> = {
  pdf: {
    // This PDF is password-protected. Unlock it first, then try again.
    encrypted: 'ملف PDF هذا محمي بكلمة مرور. افتح قفله أولًا ثم أعد المحاولة.',
    // This PDF is password-protected. Unlock it first, then repair it.
    encryptedRepair: 'ملف PDF هذا محمي بكلمة مرور. افتح قفله أولًا ثم أصلحه.',
    // This file could not be read as a PDF. It may be damaged or not a PDF.
    invalidPdf: 'تعذّرت قراءة هذا الملف بصفته ملف PDF. قد يكون تالفًا أو ليس ملف PDF.',
    // No pages could be recovered from this file. It may not be a PDF, or too much of it is missing.
    nothingRecovered: 'تعذّر استرداد أي صفحة من هذا الملف. قد لا يكون ملف PDF، أو أن جزءًا كبيرًا منه مفقود.',
    // Page {page} does not exist in this document.
    pageMissing: 'الصفحة {page} غير موجودة في هذا المستند.',
    // Add at least one PDF to merge.
    mergeNoInput: 'أضف ملف PDF واحدًا على الأقل لدمجه.',
    // No pages were selected.
    noPagesSelected: 'لم يتم تحديد أي صفحات.',
    // Choose at least one range to split.
    splitNoRange: 'اختر نطاقًا واحدًا على الأقل للتقسيم.',
    // A PDF needs at least one page.
    needOnePage: 'يجب أن يحتوي ملف PDF على صفحة واحدة على الأقل.',
    // Rotation must be a multiple of 90°.
    rotationStep: 'يجب أن يكون التدوير من مضاعفات 90°.',
    // Unknown source document.
    unknownSource: 'مستند المصدر غير معروف.',
    // The margins are larger than page {page}. Reduce them and try again.
    marginsTooLarge: 'الهوامش أكبر من الصفحة {page}. قلّلها ثم أعد المحاولة.',
    // Unknown page size.
    unknownPageSize: 'حجم الصفحة غير معروف.',
    // The format must include {n} where the page number goes.
    numberFormat: 'يجب أن يتضمّن التنسيق {n} في موضع رقم الصفحة.',
    // Enter the watermark text.
    watermarkText: 'أدخل نص العلامة المائية.',
    // The watermark image could not be read. Use a PNG or JPG file.
    watermarkImage: 'تعذّرت قراءة صورة العلامة المائية. استخدم ملف PNG أو JPG.',
    // Add at least one image.
    noImages: 'أضف صورة واحدة على الأقل.',
    // One of the images could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: 'تعذّرت قراءة إحدى الصور. جرّب إعادة حفظها بصيغة JPG أو PNG.',
    // Unknown compression level.
    unknownCompression: 'مستوى الضغط غير معروف.',
    // Keep the document under 200,000 characters.
    createTooLong: 'اجعل المستند أقل من 200,000 حرف.',
    // This template is limited to 300 pages.
    createTooManyPages: 'هذا القالب محدود بـ 300 صفحة.',
    // The font of this design cannot show these characters: {chars}. Remove or replace them and try again. In Create PDF you can also pick a Font Library font that has them.
    createFontChars:
      'لا يستطيع خط هذا التصميم عرض هذه الأحرف: {chars}. احذفها أو استبدلها ثم أعد المحاولة. في أداة إنشاء PDF يمكنك أيضًا اختيار خط من مكتبة الخطوط يحتوي عليها.',
    // Use a PNG or JPG picture of at most 5 MB.
    createImage: 'استخدم صورة PNG أو JPG بحجم 5 ميغابايت على الأكثر.',
    // Use a three-letter currency code and no more than 200 invoice items.
    invoiceItems: 'استخدم رمز عملة من ثلاثة أحرف وبحد أقصى 200 بند في الفاتورة.',
    // Invoice quantities and prices must be valid non-negative numbers.
    invoiceNumbers: 'يجب أن تكون كميات الفاتورة وأسعارها أرقامًا صالحة غير سالبة.',
    // The original font cannot be reused for this text. Choose another font.
    originalFontUnusable: 'تعذّرت إعادة استخدام الخط الأصلي لهذا النص. اختر خطًا آخر.',
    // The original font ({font}) cannot be reused for this text. Choose another font.
    originalFontUnusableNamed: 'تعذّرت إعادة استخدام الخط الأصلي ({font}) لهذا النص. اختر خطًا آخر.',
    // An edit refers to a missing page.
    editMissingPage: 'يشير أحد التعديلات إلى صفحة غير موجودة.',
    // One of the images could not be embedded.
    imageEmbed: 'تعذّر تضمين إحدى الصور.',
    // Some characters in your text are not supported by the built-in PDF fonts (Latin alphabets only). Choose a font from the font library, such as Noto Sans Arabic.
    standardFontChars:
      'بعض الأحرف في نصك غير مدعومة في خطوط PDF المدمجة (الأبجديات اللاتينية فقط). اختر خطًا من مكتبة الخطوط، مثل Noto Sans Arabic.',
    // The selected font does not contain all characters in this text. Choose another font.
    customFontChars: 'الخط المحدد لا يحتوي على كل الأحرف الموجودة في هذا النص. اختر خطًا آخر.',
    // The original font cannot show some characters of this text. Choose another font.
    originalFontChars: 'لا يستطيع الخط الأصلي عرض بعض أحرف هذا النص. اختر خطًا آخر.',
    // The original font ({font}) cannot show some characters of this text. Choose another font.
    originalFontCharsNamed: 'لا يستطيع الخط الأصلي ({font}) عرض بعض أحرف هذا النص. اختر خطًا آخر.',
    // XFA forms cannot be extended here. Use a standard PDF or AcroForm.
    xfaForm: 'لا يمكن توسيع نماذج XFA هنا. استخدم ملف PDF عاديًا أو نموذج AcroForm.',
    // Add no more than 500 fields per document.
    tooManyFields: 'لا تضف أكثر من 500 حقل في المستند الواحد.',
    // Every field needs a unique name (no periods or control characters), up to 120 characters.
    fieldName: 'يحتاج كل حقل إلى اسم فريد (بلا نقاط أو أحرف تحكم)، بحد أقصى 120 حرفًا.',
    // Fields must be at least 8 points wide and high.
    fieldSize: 'يجب ألا يقل عرض الحقول وارتفاعها عن 8 نقاط.',
    // Keep form fields inside the page.
    fieldInside: 'أبقِ حقول النموذج داخل الصفحة.',
    // Form values currently require a Latin-compatible character set.
    formLatin: 'تتطلب قيم النموذج حاليًا مجموعة أحرف متوافقة مع اللاتينية.',
    // Choose between 1 and 50 distinct options.
    fieldOptions: 'اختر بين خيار واحد و50 خيارًا مختلفًا.',
    // The default value must match an option.
    defaultValue: 'يجب أن تطابق القيمة الافتراضية أحد الخيارات.',
    // Make the radio group taller so each option has room.
    radioHeight: 'اجعل مجموعة أزرار الاختيار أطول ليتسع المكان لكل خيار.',
    // The form in this PDF could not be read.
    formUnreadable: 'تعذّرت قراءة النموذج الموجود في ملف PDF هذا.',
    // The field “{name}” does not exist in this form.
    fieldMissing: 'الحقل «{name}» غير موجود في هذا النموذج.',
    // “{name}” allows at most {max} characters.
    fieldMaxLength: 'يسمح الحقل «{name}» بحد أقصى {max} حرفًا.',
    // “{name}” contains characters this form’s font can’t write (only Latin letters, digits and common symbols).
    fieldChars:
      'يحتوي الحقل «{name}» على أحرف لا يستطيع خط هذا النموذج كتابتها (الأحرف اللاتينية والأرقام والرموز الشائعة فقط).',
    // OCR result refers to a missing page.
    ocrMissingPage: 'تشير نتيجة OCR إلى صفحة غير موجودة.',
    // The text layer for page {page} could not be read.
    ocrLayer: 'تعذّرت قراءة طبقة النص الخاصة بالصفحة {page}.',
    // Mark at least one area to redact.
    redactNone: 'حدّد منطقة واحدة على الأقل للتنقيح.',
    // A redacted page is outside the document.
    redactOutside: 'توجد صفحة منقّحة خارج المستند.',
    // The result could not be verified, so it was not saved. Please try again.
    outputInvalid: 'تعذّر التحقق من النتيجة، لذلك لم تُحفظ. يُرجى المحاولة مرة أخرى.',
    // This file could not be redacted safely: the result still held content from a redacted page, so nothing was saved.
    redactionLeak:
      'تعذّر تنقيح هذا الملف بأمان: كانت النتيجة لا تزال تحتوي على محتوى من صفحة منقّحة، لذلك لم يُحفظ أي شيء.',
    // Unknown task: {task}
    unknownTask: 'مهمة غير معروفة: {task}',
    // The document is not loaded in the engine.
    notLoaded: 'المستند غير محمّل في المحرّك.',
    // Something went wrong while processing the PDF. Please try again.
    internal: 'حدث خطأ أثناء معالجة ملف PDF. يُرجى المحاولة مرة أخرى.',
    // Your browser ran out of memory processing this file. Try fewer or smaller files.
    workerCrashed: 'نفدت ذاكرة متصفحك أثناء معالجة هذا الملف. جرّب عددًا أقل من الملفات أو ملفات أصغر.',
    // Cancelled.
    cancelled: 'تم الإلغاء.',
    // The OCR engine or language model could not load or process this page. Check your connection and try again.
    ocrEngine:
      'تعذّر على محرّك OCR أو نموذج اللغة التحميل أو معالجة هذه الصفحة. تحقق من اتصالك وأعد المحاولة.',
    // OCR stopped responding. Try again with fewer pages or a smaller scan.
    ocrTimeout: 'توقف OCR عن الاستجابة. أعد المحاولة بعدد أقل من الصفحات أو بمسح ضوئي أصغر.',
  },
  ranges: {
    // The document has no pages.
    noPages: 'لا يحتوي المستند على صفحات.',
    // Enter at least one page or range, e.g. 1-3, 5.
    empty: 'أدخل صفحة أو نطاقًا واحدًا على الأقل، مثل 1-3, 5.',
    // “{part}” is not a valid page or range.
    invalidPart: '«{part}» ليس صفحة أو نطاقًا صالحًا.',
    // Page numbers start at 1.
    startAtOne: 'تبدأ أرقام الصفحات من 1.',
    pageMissing: {
      // zero: Page {page} does not exist — the document has {count} pages.
      zero: 'الصفحة {page} غير موجودة — يحتوي المستند على {count} صفحة.',
      // one: Page {page} does not exist — the document has {count} page.
      one: 'الصفحة {page} غير موجودة — يحتوي المستند على صفحة واحدة.',
      // two: Page {page} does not exist — the document has {count} pages.
      two: 'الصفحة {page} غير موجودة — يحتوي المستند على صفحتين.',
      // few: Page {page} does not exist — the document has {count} pages.
      few: 'الصفحة {page} غير موجودة — يحتوي المستند على {count} صفحات.',
      // many: Page {page} does not exist — the document has {count} pages.
      many: 'الصفحة {page} غير موجودة — يحتوي المستند على {count} صفحة.',
      // other: Page {page} does not exist — the document has {count} pages.
      other: 'الصفحة {page} غير موجودة — يحتوي المستند على {count} صفحة.',
    },
    // “{part}” goes backwards. Use {to}-{from} instead.
    backwards: '«{part}» نطاق معكوس. استخدم {to}-{from} بدلًا منه.',
    // Chunk size must be a whole number of at least 1.
    chunkSize: 'يجب أن يكون حجم الجزء عددًا صحيحًا لا يقل عن 1.',
  },
  api: {
    // Something went wrong. Please try again.
    internal: 'حدث خطأ ما. يُرجى المحاولة مرة أخرى.',
    // Could not reach the server. Check your connection and try again.
    network: 'تعذّر الوصول إلى الخادم. تحقق من اتصالك وأعد المحاولة.',
    // The request failed (HTTP {status}).
    httpFailed: 'فشل الطلب (HTTP {status}).',
    // This tool is part of the {plan} plan.
    upgradeRequired: 'هذه الأداة جزء من خطة {plan}.',
    rateLimited: {
      // zero: Too many requests from your connection. Please try again in {count} seconds.
      zero: 'طلبات كثيرة جدًا من اتصالك. يُرجى المحاولة مرة أخرى بعد {count} ثانية.',
      // one: Too many requests from your connection. Please try again in {count} second.
      one: 'طلبات كثيرة جدًا من اتصالك. يُرجى المحاولة مرة أخرى بعد ثانية واحدة.',
      // two: Too many requests from your connection. Please try again in {count} seconds.
      two: 'طلبات كثيرة جدًا من اتصالك. يُرجى المحاولة مرة أخرى بعد ثانيتين.',
      // few: Too many requests from your connection. Please try again in {count} seconds.
      few: 'طلبات كثيرة جدًا من اتصالك. يُرجى المحاولة مرة أخرى بعد {count} ثوانٍ.',
      // many: Too many requests from your connection. Please try again in {count} seconds.
      many: 'طلبات كثيرة جدًا من اتصالك. يُرجى المحاولة مرة أخرى بعد {count} ثانية.',
      // other: Too many requests from your connection. Please try again in {count} seconds.
      other: 'طلبات كثيرة جدًا من اتصالك. يُرجى المحاولة مرة أخرى بعد {count} ثانية.',
    },
    // The processing service is unavailable right now. Please try again later.
    serviceUnavailable: 'خدمة المعالجة غير متاحة حاليًا. يُرجى المحاولة لاحقًا.',
    // Expected a JSON body.
    expectedJson: 'كان المتوقع طلبًا بصيغة JSON.',
    // Expected a multipart form upload.
    expectedUpload: 'كان المتوقع رفع ملف عبر نموذج بصيغة multipart.',
    // No file was uploaded.
    noFile: 'لم يتم رفع أي ملف.',
    // Files up to {size} MB are supported. Compress or split the file first, then try again.
    fileTooLarge: 'الملفات المدعومة بحجم يصل إلى {size} MB. اضغط الملف أو قسّمه أولًا، ثم حاول مرة أخرى.',
    // This file type is not supported by this tool.
    unsupportedType: 'نوع الملف هذا غير مدعوم في هذه الأداة.',
    // That request is too large.
    requestTooLarge: 'هذا الطلب كبير جدًا.',
    // {tool} is not available on this site yet.
    toolUnavailable: '{tool} غير متاحة على هذا الموقع بعد.',
    // Unknown conversion tool.
    unknownConversion: 'أداة التحويل غير معروفة.',
    // Unknown operation.
    unknownOperation: 'عملية غير معروفة.',
    // The converter is busy right now. Please try again in a minute.
    converterBusy: 'المحوّل مشغول حاليًا. يُرجى المحاولة مرة أخرى بعد دقيقة.',
    // The conversion service is busy. Try again shortly.
    conversionBusy: 'خدمة التحويل مشغولة. أعد المحاولة بعد قليل.',
    // The conversion service could not convert this file.
    conversionFailed: 'تعذّر على خدمة التحويل تحويل هذا الملف.',
    // The converted file could not be downloaded.
    conversionDownload: 'تعذّر تنزيل الملف المحوَّل.',
    // This document took too long to convert. Try a smaller file.
    conversionTimeout: 'استغرق تحويل هذا المستند وقتًا طويلًا. جرّب ملفًا أصغر.',
    // This document could not be converted.
    conversionError: 'تعذّر تحويل هذا المستند.',
    // This document could not be converted. It may be damaged or password-protected.
    conversionRefused: 'تعذّر تحويل هذا المستند. قد يكون تالفًا أو محميًا بكلمة مرور.',
    // This tool needs the processing service, which is not set up.
    processingNotConfigured: 'تحتاج هذه الأداة إلى خدمة المعالجة، وهي غير مُعدّة.',
    // The file could not be processed.
    processingFailed: 'تعذّرت معالجة الملف.',
    // The processing service is busy. Try again shortly.
    processingBusy: 'خدمة المعالجة مشغولة. أعد المحاولة بعد قليل.',
    // The processing service could not handle this file.
    processingError: 'تعذّر على خدمة المعالجة التعامل مع هذا الملف.',
    // Invalid options.
    invalidOptions: 'خيارات غير صالحة.',
    // Choose between one and three languages.
    languageCount: 'اختر لغة واحدة إلى ثلاث لغات.',
    // Unsupported language.
    unsupportedLanguage: 'لغة غير مدعومة.',
    // The AI assistant is not set up on this site.
    aiNotConfigured: 'مساعد الذكاء الاصطناعي غير مُعدّ على هذا الموقع.',
    // You have used this month’s AI allowance. It renews on {date}.
    aiAllowanceUsed: 'لقد استخدمت رصيد الذكاء الاصطناعي لهذا الشهر. يتجدد في {date}.',
    // This document is too long for the AI assistant in one go.
    aiTooLong: 'هذا المستند أطول من أن يعالجه مساعد الذكاء الاصطناعي دفعة واحدة.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    aiTooLongSplit:
      'هذا المستند أطول من أن يعالجه مساعد الذكاء الاصطناعي دفعة واحدة. قسّمه إلى أجزاء أصغر وأعد المحاولة.',
    // This part of the document is too long to translate in one go.
    translateTooLong: 'هذا الجزء من المستند أطول من أن يُترجم دفعة واحدة.',
    // The AI service is busy. Please try again in a moment.
    aiBusy: 'خدمة الذكاء الاصطناعي مشغولة. يُرجى المحاولة بعد قليل.',
    // The AI service is misconfigured.
    aiMisconfigured: 'خدمة الذكاء الاصطناعي غير مضبوطة بشكل صحيح.',
    // The AI service could not answer right now.
    aiUnavailable: 'تعذّر على خدمة الذكاء الاصطناعي الإجابة حاليًا.',
    // The AI assistant declined to answer this request.
    aiRefused: 'امتنع مساعد الذكاء الاصطناعي عن الإجابة عن هذا الطلب.',
    // The AI assistant declined to translate this text.
    translateRefused: 'امتنع مساعد الذكاء الاصطناعي عن ترجمة هذا النص.',
    // The translation came back incomplete. Please try again.
    translationIncomplete: 'جاءت الترجمة ناقصة. يُرجى المحاولة مرة أخرى.',
    // Unknown AI tool.
    unknownAiTool: 'أداة ذكاء اصطناعي غير معروفة.',
    // Add at least one document.
    addDocument: 'أضف مستندًا واحدًا على الأقل.',
    tooManyDocuments: {
      // zero: This tool accepts up to {count} documents.
      zero: 'تقبل هذه الأداة حتى {count} مستند.',
      // one: This tool accepts up to {count} document.
      one: 'تقبل هذه الأداة حتى مستند واحد.',
      // two: This tool accepts up to {count} documents.
      two: 'تقبل هذه الأداة حتى مستندين.',
      // few: This tool accepts up to {count} documents.
      few: 'تقبل هذه الأداة حتى {count} مستندات.',
      // many: This tool accepts up to {count} documents.
      many: 'تقبل هذه الأداة حتى {count} مستندًا.',
      // other: This tool accepts up to {count} documents.
      other: 'تقبل هذه الأداة حتى {count} مستند.',
    },
    // Each document needs its page text.
    pageTextMissing: 'يحتاج كل مستند إلى نص صفحاته.',
    // Invalid page data.
    invalidPageData: 'بيانات الصفحة غير صالحة.',
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'لم يُعثر على نص في ملف PDF هذا. إذا كان ممسوحًا ضوئيًا، فشغّل «OCR لملف PDF» أولًا.',
    // No text was found. If the PDF is a scan, run OCR PDF first.
    noTextShort: 'لم يُعثر على نص. إذا كان ملف PDF ممسوحًا ضوئيًا، فشغّل «OCR لملف PDF» أولًا.',
    // Type a question.
    typeQuestion: 'اكتب سؤالًا.',
    // Please shorten your question.
    shortenQuestion: 'يُرجى اختصار سؤالك.',
    // Invalid history.
    invalidHistory: 'السجل غير صالح.',
    // Choose a language to translate into.
    chooseLanguage: 'اختر لغة للترجمة إليها.',
    // Unknown source language.
    unknownSourceLanguage: 'لغة المصدر غير معروفة.',
    // Nothing to translate.
    nothingToTranslate: 'لا يوجد ما يمكن ترجمته.',
    // Too many pages in one request.
    tooManyPages: 'عدد الصفحات في الطلب الواحد كبير جدًا.',
    // Accounts are not set up on this site yet.
    accountsNotConfigured: 'لم يتم إعداد الحسابات على هذا الموقع بعد.',
    // Sign in to delete your account.
    signInToDelete: 'سجّل الدخول لحذف حسابك.',
    // Sign in to add a password.
    signInToAddPassword: 'سجّل الدخول لإضافة كلمة مرور.',
    // Sign in to see your sessions.
    signInToSeeSessions: 'سجّل الدخول لعرض جلساتك.',
    // Sign in to download your data.
    signInToExport: 'سجّل الدخول لتنزيل بياناتك.',
    // Sign in to change this setting.
    signInToChange: 'سجّل الدخول لتغيير هذا الإعداد.',
    // Sign in again to continue.
    signInAgain: 'سجّل الدخول مرة أخرى للمتابعة.',
    // This step expired. Please sign in again.
    stepExpired: 'انتهت صلاحية هذه الخطوة. يُرجى تسجيل الدخول مرة أخرى.',
    // Choose a session to sign out.
    chooseSession: 'اختر جلسة لتسجيل الخروج منها.',
    // That session no longer exists.
    sessionGone: 'هذه الجلسة لم تعد موجودة.',
    // Use Sign out to end this session.
    useSignOut: 'استخدم «تسجيل الخروج» لإنهاء هذه الجلسة.',
    // This request did not come from the site.
    foreignOrigin: 'لم يصدر هذا الطلب من الموقع.',
    // Payments are not available on this site yet.
    billingNotConfigured: 'الدفع غير متاح على هذا الموقع بعد.',
    // The payment service is not responding. Please try again in a few minutes.
    billingUnavailable: 'خدمة الدفع لا تستجيب. يُرجى المحاولة مرة أخرى بعد بضع دقائق.',
    // Sign in or create an account to buy a plan.
    signInToBuy: 'سجّل الدخول أو أنشئ حسابًا لشراء خطة.',
    // Confirm your email address before buying a plan.
    verifyEmailToBuy: 'أكّد عنوان بريدك الإلكتروني قبل شراء خطة.',
    // You already have this plan. Manage it from your account.
    alreadySubscribed: 'لديك هذه الخطة بالفعل. يمكنك إدارتها من حسابك.',
    // There is no billing account for this sign-in yet.
    noBillingAccount: 'لا يوجد حساب فوترة لهذا الحساب بعد.',
    // That payment could not be found.
    checkoutNotFound: 'تعذّر العثور على عملية الدفع هذه.',
    // That password is not correct.
    wrongPassword: 'كلمة المرور غير صحيحة.',
    // That code is not correct.
    wrongCode: 'الرمز غير صحيح.',
    // Too many attempts. Please try again later.
    tooManyAttempts: 'محاولات كثيرة جدًا. يُرجى المحاولة لاحقًا.',
    // Choose a different password.
    choosePassword: 'اختر كلمة مرور مختلفة.',
    // This account already has a password. Use “Change password” instead.
    passwordAlreadySet: 'لهذا الحساب كلمة مرور بالفعل. استخدم «تغيير كلمة المرور» بدلًا من ذلك.',
    // You already have the maximum number of sessions.
    maxSessions: 'لديك بالفعل الحد الأقصى من الجلسات.',
    // Enter your password.
    enterPassword: 'أدخل كلمة المرور.',
    // Enter your password to delete your account.
    passwordToDelete: 'أدخل كلمة المرور لحذف حسابك.',
    // Your subscription still renews. Cancel it first with “Manage billing” on this page, then delete your account.
    deleteCancelSubscription:
      'لا يزال اشتراكك يتجدد. ألغِه أولاً عبر «إدارة الفوترة» في هذه الصفحة، ثم احذف حسابك.',
    // Admin team members cannot delete their account. Leave the admin team first (a Super Admin can remove you).
    deleteLeaveTeam:
      'لا يمكن لأعضاء فريق الإدارة حذف حساباتهم. غادر فريق الإدارة أولاً (يمكن لمسؤول أعلى إزالتك).',
    // Enter a code from your authenticator app, or a backup code.
    enterCode: 'أدخل رمزًا من تطبيق المصادقة لديك، أو رمزًا احتياطيًا.',
    // For your security, sign in again and retry within {minutes} minutes.
    freshSession: 'حفاظًا على أمانك، سجّل الدخول مرة أخرى وأعد المحاولة خلال {minutes} دقيقة.',
    // For your security, sign in again and then add the password within {minutes} minutes.
    freshSessionPassword: 'حفاظًا على أمانك، سجّل الدخول مرة أخرى ثم أضف كلمة المرور خلال {minutes} دقيقة.',
    // Verify your email address first, then add a password.
    verifyEmailFirst: 'تحقق من عنوان بريدك الإلكتروني أولًا، ثم أضف كلمة مرور.',
    // Two-factor sign-in is not turned on for this account.
    twoFactorOff: 'تسجيل الدخول بخطوتين غير مفعّل لهذا الحساب.',
    // That request could not be completed.
    requestFailed: 'تعذّر إكمال هذا الطلب.',
    // Enter your name (up to {max} characters).
    supportInvalidName: 'أدخل اسمك (حتى {max} حرف).',
    // Enter a valid email address.
    supportInvalidEmail: 'أدخل عنوان بريد إلكتروني صالحًا.',
    // Enter a subject of {min} to {max} characters.
    supportInvalidSubject: 'أدخل عنوانًا من {min} إلى {max} حرف.',
    // Choose a topic.
    supportInvalidCategory: 'اختر موضوعًا.',
    // Write a message of {min} to {max} characters.
    supportInvalidMessage: 'اكتب رسالة من {min} إلى {max} حرف.',
    // Your request could not be sent. Please check it and try again in a moment.
    supportRejected: 'تعذّر إرسال طلبك. يُرجى مراجعته والمحاولة مرة أخرى بعد قليل.',
    // You have sent several requests in a short time. Please try again in a few minutes.
    supportTooMany: 'أرسلت عدة طلبات خلال وقت قصير. يُرجى المحاولة مرة أخرى بعد بضع دقائق.',
    // This ticket does not exist, or the link is not valid.
    supportNotFound: 'هذا الطلب غير موجود، أو الرابط غير صالح.',
    // Attach a PDF, PNG, JPEG or plain-text (.txt) file.
    supportAttachmentType: 'أرفق ملفًا بصيغة PDF أو PNG أو JPEG أو نص عادي (.txt).',
    // Attachments can be up to {size} MB.
    supportAttachmentSize: 'يمكن أن يصل حجم المرفقات إلى {size} ميغابايت.',
    // The upload was too slow and was stopped. Check your connection and try again.
    uploadTooSlow: 'كان الرفع بطيئًا جدًا فتم إيقافه. تحقّق من اتصالك ثم حاول مرة أخرى.',
    // The server is busy with other documents right now. Please try again in a minute.
    serverBusy: 'الخادم مشغول بمعالجة مستندات أخرى الآن. يُرجى المحاولة مرة أخرى بعد دقيقة.',
    // The converted file is too large. Please try a smaller document.
    outputTooLarge: 'الملف المحوَّل كبير جدًا. يُرجى تجربة مستند أصغر.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'يُرجى إكمال التحقق الأمني ثم المحاولة مرة أخرى. إذا لم يظهر، فاسمح بـ challenges.cloudflare.com لهذا الموقع أو راسلنا على support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'فشل التحقق الأمني أو انتهت صلاحيته. يُرجى إعادة المحاولة.',
    // This ticket has reached its limit of messages or attachments. Please open a new ticket.
    supportTicketFull: 'وصلت هذه التذكرة إلى الحد الأقصى من الرسائل أو المرفقات. يُرجى فتح تذكرة جديدة.',
  },
  links: {
    // Use a web address starting with https://
    httpsOnly: 'استخدم عنوان ويب يبدأ بـ https://',
    // Enter a full web address, e.g. https://example.com
    fullUrl: 'أدخل عنوان ويب كاملًا، مثل https://example.com',
    // Enter a valid email address.
    email: 'أدخل عنوان بريد إلكتروني صالحًا.',
    // Enter a phone number (digits, spaces, +).
    phone: 'أدخل رقم هاتف (أرقامًا ومسافات و+).',
    // Choose a page between 1 and {count}.
    page: 'اختر صفحة بين 1 و{count}.',
  },
};

export default errors;
