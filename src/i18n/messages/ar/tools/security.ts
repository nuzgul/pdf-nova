import type { ToolDictionary } from '@/i18n/tools';

/**
 * ar: tool text for the "security" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/security.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'protect-pdf': {
    // Protect PDF
    name: 'حماية ملف PDF',
    // Add a password to a PDF, Word or Excel file, and set PDF printing and copying permissions.
    summary: 'أضف كلمة مرور إلى ملف PDF أو Word أو Excel، وحدّد أذونات الطباعة والنسخ لملفات PDF.',
    // Protect File
    cta: 'حماية الملف',
    seo: {
      // Protect PDF with a Password — AES Encryption
      title: 'حماية PDF بكلمة مرور — تشفير AES',
      // Password-protect a PDF with AES-256 encryption in your browser. Require a password to open the file and restrict printing, copying and editing.
      description:
        'احمِ ملف PDF بكلمة مرور وبتشفير AES-256 داخل متصفحك. اشترط كلمة مرور لفتح الملف، وقيّد الطباعة ونسخ المحتوى وتحرير الملف.',
      // Password Protect a PDF
      h1: 'حماية ملف PDF بكلمة مرور',
      // Encrypt a PDF so only people with the password can open it. You can also set an owner password that restricts printing, copying text and editing. Word, Excel and PowerPoint files (.docx, .xlsx, .pptx) can be password-protected here too.
      intro:
        'شفّر ملف PDF بحيث لا يستطيع فتحه إلا من يملك كلمة المرور. ويمكنك أيضًا تعيين كلمة مرور المالك التي تقيّد الطباعة ونسخ النص والتحرير. يمكن هنا أيضًا حماية ملفات Word و Excel و PowerPoint (.docx و .xlsx و .pptx) بكلمة مرور.',
    },
    howTo: [
      // Add the PDF you want to protect.
      'أضف ملف PDF الذي تريد حمايته.',
      // Enter an open password and choose which permissions to allow.
      'أدخل كلمة مرور الفتح واختر الأذونات التي تريد السماح بها.',
      // Download the encrypted PDF.
      'نزّل ملف PDF المشفَّر.',
    ],
    benefits: [
      {
        // AES-256 encryption
        title: 'تشفير AES-256',
        // Uses the strongest encryption defined by the PDF standard, supported by all modern PDF readers.
        body: 'يستخدم أقوى تشفير يحدده معيار PDF، وتدعمه جميع قارئات PDF الحديثة.',
      },
      {
        // Granular permissions
        title: 'أذونات دقيقة',
        // Allow full printing, low-quality printing only, or none, and separately allow or block copying and editing.
        body: 'اسمح بالطباعة الكاملة أو بالطباعة منخفضة الجودة فقط أو امنعها، واسمح بالنسخ والتحرير أو امنعهما كلًّا على حدة.',
      },
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
    ],
    faqs: [
      {
        // Is Protect PDF free?
        q: 'هل أداة حماية ملف PDF مجانية؟',
        // Yes. Protect PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة حماية ملف PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Do permission restrictions stop everyone?
        q: 'هل تمنع قيود الأذونات الجميع؟',
        // Adobe Acrobat and most PDF apps honour them, but some software ignores them. The open password is what keeps a file private; restrictions are a courtesy layer on top.
        a: 'يحترمها Adobe Acrobat ومعظم تطبيقات PDF، لكن بعض البرامج تتجاهلها. كلمة مرور الفتح هي ما يحافظ على خصوصية الملف؛ أما القيود فطبقة إضافية قائمة على حسن النية فقط.',
      },
      {
        // Can you recover my password if I forget it?
        q: 'هل يمكنكم استرداد كلمة مروري إذا نسيتها؟',
        // No. The password is not stored anywhere. Keep it in a password manager — without it the file cannot be opened.
        a: 'لا. لا تُخزَّن كلمة المرور في أي مكان. احتفظ بها في مدير كلمات مرور — فبدونها لا يمكن فتح الملف.',
      },
      {
        // Can I password-protect Word and Excel files too?
        q: 'هل يمكنني حماية ملفات Word و Excel بكلمة مرور أيضًا؟',
        // Yes. Add a .docx, .xlsx or .pptx file and set a password. It is encrypted with AES-256, the same way Microsoft Office does it, so Word, Excel, PowerPoint and LibreOffice ask for the password to open it. Printing and copying permissions exist for PDFs only.
        a: 'نعم. أضف ملف .docx أو .xlsx أو .pptx واختر كلمة مرور. يُشفَّر الملف بمعيار AES-256 بالطريقة نفسها التي يستخدمها Microsoft Office، فيطلب Word و Excel و PowerPoint و LibreOffice كلمة المرور لفتحه. أذونات الطباعة والنسخ متاحة لملفات PDF فقط.',
      },
    ],
  },
  'unlock-pdf': {
    // Unlock PDF
    name: 'فتح قفل ملف PDF',
    // Remove the password from a PDF you are authorised to open.
    summary: 'أزل كلمة المرور من ملف PDF مصرَّح لك بفتحه.',
    // Unlock File
    cta: 'فتح قفل الملف',
    seo: {
      // Unlock PDF — Remove a Known PDF Password
      title: 'فتح قفل PDF — إزالة كلمة مرور معروفة',
      // Remove password protection from a PDF when you know the password. Runs in your browser: the file and password are never uploaded.
      description:
        'أزل الحماية بكلمة مرور من ملف PDF عندما تكون كلمة المرور معروفة لديك. يعمل في متصفحك: لا يتم رفع الملف ولا كلمة المرور أبدًا.',
      // Unlock a PDF
      h1: 'فتح قفل ملف PDF',
      // Tired of typing the same password every time? If you know the password, create an unlocked copy of the PDF. Removing printing, copying or editing restrictions needs the permissions (owner) password.
      intro:
        'سئمت من كتابة كلمة المرور نفسها في كل مرة؟ إذا كنت تعرف كلمة المرور، فأنشئ نسخة غير مقفلة من ملف PDF. أما إزالة قيود الطباعة أو النسخ أو التحرير فتتطلب كلمة مرور الأذونات (المالك).',
    },
    howTo: [
      // Add the password-protected PDF.
      'أضف ملف PDF المحمي بكلمة مرور.',
      // Enter the document password.
      'أدخل كلمة مرور المستند.',
      // Download the unlocked copy.
      'نزّل النسخة غير المقفلة.',
    ],
    benefits: [
      {
        // For files you own
        title: 'للملفات التي تملكها',
        // Unlocking requires the correct password. This tool does not crack, guess or bypass passwords.
        body: 'يتطلب فتح القفل كلمة المرور الصحيحة. لا تكسر هذه الأداة كلمات المرور ولا تخمّنها ولا تتجاوزها.',
      },
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // No sign-up, no watermark
        title: 'بلا تسجيل وبلا علامة مائية',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'افتح الصفحة وابدأ العمل. النتائج ملفات PDF نظيفة بلا أي علامة تجارية مضافة.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Can you unlock a PDF without the password?
        q: 'هل يمكن فتح قفل ملف PDF دون كلمة المرور؟',
        // No. You need the password to remove encryption. Only unlock documents you are authorised to access.
        a: 'لا. تحتاج إلى كلمة المرور لإزالة التشفير. افتح قفل المستندات المصرَّح لك بالوصول إليها فقط.',
      },
      {
        // Why is the open password not enough to remove restrictions?
        q: 'لماذا لا تكفي كلمة مرور الفتح لإزالة القيود؟',
        // If the author also blocked printing, copying or editing, removing the password would lift those restrictions too. That needs the permissions (owner) password the author set.
        a: 'إذا كان المؤلف قد منع الطباعة أو النسخ أو التحرير أيضًا، فإن إزالة كلمة المرور سترفع تلك القيود كذلك. وهذا يتطلب كلمة مرور الأذونات (المالك) التي عيّنها المؤلف.',
      },
    ],
  },
  'redact-pdf': {
    // Redact PDF
    name: 'تنقيح ملف PDF',
    // Permanently remove sensitive text and images.
    summary: 'أزل النصوص والصور الحساسة نهائيًا.',
    // Redact
    cta: 'تنقيح',
    seo: {
      // Redact PDF — Permanently Remove Sensitive Data
      title: 'تنقيح PDF — إزالة البيانات الحساسة نهائيًا',
      // Permanently remove names, account numbers and other sensitive information from PDFs in your browser. Search for words and patterns, review, then redact.
      description:
        'أزل الأسماء وأرقام الحسابات وغيرها من المعلومات الحساسة من ملفات PDF نهائيًا داخل متصفحك. ابحث عن الكلمات والأنماط، وراجِع، ثم نقّح.',
      // Redact a PDF
      h1: 'تنقيح ملف PDF',
      // Drawing a black box is not enough — the text underneath is still there. Redaction permanently removes what is under your marks from the file before you share it, and the result is checked for leftover text.
      intro:
        'رسم مستطيل أسود لا يكفي — فالنص الموجود تحته ما زال موجودًا. يزيل التنقيح نهائيًا من الملف ما يقع تحت علاماتك قبل أن تشاركه، ويُفحَص الناتج بحثًا عن أي نص متبقٍّ.',
    },
    howTo: [
      // Open the PDF you need to share.
      'افتح ملف PDF الذي تريد مشاركته.',
      // Mark areas to redact, or search for words and patterns such as email addresses or card numbers.
      'حدّد المناطق المراد تنقيحها، أو ابحث عن كلمات وأنماط مثل عناوين البريد الإلكتروني أو أرقام البطاقات.',
      // Review the marks and apply redaction to download a sanitized copy.
      'راجِع العلامات وطبّق التنقيح لتنزيل نسخة منقّاة.',
    ],
    benefits: [
      {
        // True removal
        title: 'إزالة حقيقية',
        // Pages with marks are rebuilt from their image with the marked areas painted black, so the text, images and drawings under them are gone from the file.
        body: 'تُعاد بناء الصفحات التي تحمل علامات من صورتها مع طلاء المناطق المحددة بالأسود، فتختفي النصوص والصور والرسومات الموجودة تحتها من الملف.',
      },
      {
        // Pattern search
        title: 'البحث بالأنماط',
        // Find every occurrence of a word or phrase, email addresses, phone numbers or card numbers across all pages, then review each match.
        body: 'اعثر على كل ورود لكلمة أو عبارة، أو عناوين بريد إلكتروني أو أرقام هواتف أو أرقام بطاقات في جميع الصفحات، ثم راجِع كل تطابق.',
      },
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Is a black rectangle the same as redaction?
        q: 'هل المستطيل الأسود هو نفسه التنقيح؟',
        // No. A drawn rectangle hides content visually but the text remains in the file. Redaction removes it permanently.
        a: 'لا. المستطيل المرسوم يخفي المحتوى بصريًا لكن النص يبقى في الملف. أما التنقيح فيزيله نهائيًا.',
      },
      {
        // Can I still search the redacted pages?
        q: 'هل يمكنني البحث في الصفحات المنقَّحة؟',
        // Redacted pages become images, so their remaining text is no longer selectable. Run OCR PDF on the result to make the visible text searchable again. Pages without marks are not changed.
        a: 'تتحول الصفحات المنقَّحة إلى صور، لذا لم يعد نصها المتبقي قابلًا للتحديد. شغّل أداة OCR لملف PDF على الناتج لجعل النص المرئي قابلًا للبحث مرة أخرى. أما الصفحات التي لا تحمل علامات فلا تتغير.',
      },
      {
        // What else is removed?
        q: 'ما الذي يُزال أيضًا؟',
        // Bookmarks, attachments, form fields, scripts and hidden metadata of the original are not carried over. You can choose to keep the title and author.
        a: 'لا تُنقل الإشارات المرجعية والمرفقات وحقول النماذج والبرامج النصية والبيانات الوصفية المخفية من الملف الأصلي. ويمكنك اختيار الاحتفاظ بالعنوان والمؤلف.',
      },
    ],
  },
  'remove-pdf-metadata': {
    // Remove PDF Metadata
    name: 'إزالة البيانات الوصفية من PDF',
    // Strip author, title, software and date information from a PDF.
    summary: 'أزل معلومات المؤلف والعنوان والبرنامج والتاريخ من ملف PDF.',
    // Clean File
    cta: 'تنظيف الملف',
    seo: {
      // Remove PDF Metadata — Clean Author & Properties
      title: 'إزالة البيانات الوصفية من PDF — تنظيف المؤلف والخصائص',
      // View and remove hidden PDF metadata such as author, creator software, title, keywords and dates before sharing. Runs privately in your browser.
      description:
        'اعرض البيانات الوصفية المخفية في PDF مثل المؤلف وبرنامج الإنشاء والعنوان والكلمات المفتاحية والتواريخ وأزلها قبل المشاركة. يعمل بخصوصية داخل متصفحك.',
      // Remove Metadata from a PDF
      h1: 'إزالة البيانات الوصفية من ملف PDF',
      // PDFs quietly carry information about who created them, with which software and when. Inspect the document properties and strip them before you send the file outside your organisation.
      intro:
        'تحمل ملفات PDF في طياتها معلومات عن منشئها والبرنامج المستخدم ووقت الإنشاء. افحص خصائص المستند وأزلها قبل إرسال الملف خارج مؤسستك.',
    },
    howTo: [
      // Open the PDF to see its current metadata.
      'افتح ملف PDF لعرض بياناته الوصفية الحالية.',
      // Choose which fields to clear or edit.
      'اختر الحقول التي تريد مسحها أو تعديلها.',
      // Download the cleaned PDF.
      'نزّل ملف PDF المنظَّف.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // See what is hidden
        title: 'اكتشف ما هو مخفي',
        // Every document information field is listed, and an embedded XMP metadata packet is flagged, before you remove anything.
        body: 'تُعرض كل حقول معلومات المستند، ويُشار إلى حزمة بيانات XMP الوصفية المضمَّنة، قبل أن تزيل أي شيء.',
      },
      {
        // No sign-up, no watermark
        title: 'بلا تسجيل وبلا علامة مائية',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'افتح الصفحة وابدأ العمل. النتائج ملفات PDF نظيفة بلا أي علامة تجارية مضافة.',
      },
    ],
    faqs: [
      {
        // Is Remove PDF Metadata free?
        q: 'هل أداة إزالة البيانات الوصفية من PDF مجانية؟',
        // Yes. Remove PDF Metadata is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة إزالة البيانات الوصفية من PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // What metadata is removed?
        q: 'ما البيانات الوصفية التي تُزال؟',
        // Title, author, subject, keywords, creator application, producer, creation and modification dates, and the embedded XMP metadata packet.
        a: 'العنوان والمؤلف والموضوع والكلمات المفتاحية وتطبيق الإنشاء والمنتج وتاريخا الإنشاء والتعديل، وحزمة بيانات XMP الوصفية المضمَّنة.',
      },
    ],
  },
  'watermark-pdf': {
    // Watermark PDF
    name: 'إضافة علامة مائية إلى PDF',
    // Stamp text such as CONFIDENTIAL, or a logo image, across pages.
    summary: 'ضع نصًا مثل «سري»، أو صورة شعار، على الصفحات.',
    // Add Watermark
    cta: 'إضافة علامة مائية',
    seo: {
      // Add Watermark to PDF — Text and Image Stamps
      title: 'إضافة علامة مائية إلى PDF — أختام نصية وصورية',
      // Add a text or image watermark (logo, stamp) to PDF pages. Control position, size, angle, tiling and opacity; PNG transparency is kept. Free, in your browser.
      description:
        'أضف علامة مائية نصية أو صورية (شعار أو ختم) إلى صفحات PDF. تحكّم في الموضع والحجم والزاوية والتكرار والشفافية؛ مع الحفاظ على شفافية PNG. مجانًا وداخل متصفحك.',
      // Add a Watermark to a PDF
      h1: 'إضافة علامة مائية إلى ملف PDF',
      // Mark documents as confidential, draft or copyrighted, or stamp your logo on every page. Choose text or a PNG or JPG image, set its size, angle, opacity and position, preview it on your pages and apply it to the whole document.
      intro:
        'ضع على المستندات علامة «سري» أو «مسودة» أو «محمي بحقوق النشر»، أو ضع شعارك على كل صفحة. اختر نصًا أو صورة PNG أو JPG، وحدّد حجمها وزاويتها وشفافيتها وموضعها، وعاينها على صفحاتك ثم طبّقها على المستند كاملًا.',
    },
    howTo: [
      // Open the PDF you want to watermark.
      'افتح ملف PDF الذي تريد إضافة علامة مائية إليه.',
      // Choose Text and type the watermark, or choose Image and pick a PNG or JPG; adjust size, opacity, rotation and position.
      'اختر «نص» واكتب العلامة المائية، أو اختر «صورة» وحدّد ملف PNG أو JPG؛ واضبط الحجم والشفافية والتدوير والموضع.',
      // Select “Add watermark” and download the stamped PDF.
      'اختر «إضافة علامة مائية» ونزّل ملف PDF المختوم.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Subtle or bold
        title: 'خفيفة أو بارزة',
        // Tune opacity and angle so the watermark is clearly visible without making the page hard to read.
        body: 'اضبط الشفافية والزاوية بحيث تظهر العلامة المائية بوضوح دون أن تجعل الصفحة صعبة القراءة.',
      },
      {
        // Logos with transparency
        title: 'شعارات بخلفية شفافة',
        // An image watermark keeps the transparent parts of a PNG, can sit in a corner, in the centre or be repeated across the page, and is stored once in the file.
        body: 'تحتفظ العلامة المائية الصورية بالأجزاء الشفافة من صورة PNG، ويمكن وضعها في زاوية أو في المنتصف أو تكرارها على الصفحة، وتُخزَّن مرة واحدة في الملف.',
      },
      {
        // No sign-up, no watermark
        title: 'بلا تسجيل وبلا علامة مائية',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'افتح الصفحة وابدأ العمل. النتائج ملفات PDF نظيفة بلا أي علامة تجارية مضافة.',
      },
    ],
    faqs: [
      {
        // Is Watermark PDF free?
        q: 'هل أداة إضافة علامة مائية إلى PDF مجانية؟',
        // Yes. Watermark PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة إضافة علامة مائية إلى PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Can I use my logo as a watermark?
        q: 'هل يمكنني استخدام شعاري كعلامة مائية؟',
        // Yes. Choose Image, pick a PNG (transparency is kept) or JPG, and set its size as a share of the page width, its opacity, angle and position. Other image types are converted to PNG in your browser first.
        a: 'نعم. اختر «صورة»، وحدّد ملف PNG (تُحفظ الشفافية) أو JPG، واضبط حجمها كنسبة من عرض الصفحة، وشفافيتها وزاويتها وموضعها. أما أنواع الصور الأخرى فتُحوَّل أولًا إلى PNG داخل متصفحك.',
      },
      {
        // Can the watermark be removed?
        q: 'هل يمكن إزالة العلامة المائية؟',
        // The watermark is drawn into the page content. Determined users with editing software may still remove it, so combine it with Protect PDF for sensitive files.
        a: 'تُرسم العلامة المائية ضمن محتوى الصفحة. وقد يتمكن المستخدمون المصرّون الذين يملكون برامج تحرير من إزالتها، لذا استخدمها مع أداة حماية ملف PDF للملفات الحساسة.',
      },
    ],
  },
  'repair-pdf': {
    // Repair PDF
    name: 'إصلاح ملف PDF',
    // Recover damaged or corrupted PDF files.
    summary: 'استرجع ملفات PDF التالفة أو المعطوبة.',
    // Repair File
    cta: 'إصلاح الملف',
    seo: {
      // Repair PDF — Fix Corrupted or Damaged PDFs
      title: 'إصلاح PDF — معالجة الملفات التالفة أو المعطوبة',
      // Repair PDFs that will not open or show errors, in your browser. Rebuilds the file structure and recovers as many pages as possible, with a report.
      description:
        'أصلح ملفات PDF التي لا تُفتح أو تُظهر أخطاءً داخل متصفحك. يعيد بناء بنية الملف ويسترجع أكبر عدد ممكن من الصفحات، مع تقرير.',
      // Repair a Damaged PDF
      h1: 'إصلاح ملف PDF تالف',
      // Interrupted downloads, failed email attachments and faulty exports can leave PDFs unreadable. Repair rebuilds the internal cross-reference structure and recovers the pages it can.
      intro:
        'قد تجعل التنزيلات المقطوعة والمرفقات البريدية الفاشلة والتصديرات المعيبة ملفات PDF غير قابلة للقراءة. يعيد الإصلاح بناء بنية المراجع المتقاطعة الداخلية ويسترجع الصفحات التي يمكنه استرجاعها.',
    },
    howTo: [
      // Open the damaged PDF.
      'افتح ملف PDF التالف.',
      // Repair it: the report lists what was wrong and what was fixed.
      'أصلحه: يسرد التقرير ما كان معطوبًا وما تم إصلاحه.',
      // Check the recovered pages and download the repaired file.
      'تحقق من الصفحات المسترجعة ونزّل الملف المُصلَح.',
    ],
    benefits: [
      {
        // Structure reconstruction
        title: 'إعادة بناء البنية',
        // Broken cross-reference tables, cut-off endings, junk before the header and lost page lists are rebuilt so readers can open the file again.
        body: 'تُعاد بناء جداول المراجع المتقاطعة المكسورة والنهايات المقطوعة والبيانات الزائدة قبل الترويسة وقوائم الصفحات المفقودة، بحيث تتمكن القارئات من فتح الملف من جديد.',
      },
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Can every PDF be repaired?
        q: 'هل يمكن إصلاح كل ملفات PDF؟',
        // Not always. If parts of the file are missing entirely, those pages cannot be recovered, but the remaining content usually can.
        a: 'ليس دائمًا. إذا كانت أجزاء من الملف مفقودة تمامًا، فلا يمكن استرجاع تلك الصفحات، لكن المحتوى المتبقي يمكن استرجاعه عادةً.',
      },
    ],
  },
};

export default tools;
