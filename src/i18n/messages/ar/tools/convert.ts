import type { ToolDictionary } from '@/i18n/tools';

/**
 * ar: tool text for the "convert" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/convert.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-to-word': {
    // PDF to Word
    name: 'PDF إلى Word',
    // Convert PDFs into editable Word (DOCX) documents.
    summary: 'حوّل ملفات PDF إلى مستندات Word (DOCX) قابلة للتحرير.',
    // Convert to DOCX
    cta: 'التحويل إلى DOCX',
    seo: {
      // PDF to Word Converter — Editable DOCX
      title: 'محوّل PDF إلى Word — DOCX قابل للتحرير',
      // Convert PDF to an editable Word document in your browser. Paragraphs, headings, lists, bold and italic text and images become a DOCX you can edit.
      description:
        'حوّل PDF إلى مستند Word قابل للتحرير داخل متصفحك. تتحول الفقرات والعناوين والقوائم والنص الغامق والمائل والصور إلى ملف DOCX يمكنك تحريره.',
      // Convert PDF to Word
      h1: 'تحويل PDF إلى Word',
      // Turn a PDF back into an editable Word document. Text is rebuilt as real paragraphs, headings and lists, and embedded images are copied, so you can revise the content instead of retyping it.
      intro:
        'حوّل ملف PDF إلى مستند Word قابل للتحرير. يُعاد بناء النص على هيئة فقرات وعناوين وقوائم حقيقية، وتُنسخ الصور المضمَّنة، لتتمكن من تعديل المحتوى بدلًا من إعادة كتابته.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'افتح ملف PDF الذي تريد تحويله.',
      // Choose the pages and whether to include images.
      'اختر الصفحات وما إذا كنت تريد تضمين الصور.',
      // Download the Word document and open it in Word, Google Docs or LibreOffice.
      'نزّل مستند Word وافتحه في Word أو Google Docs أو LibreOffice.',
    ],
    benefits: [
      {
        // Editable text, not text boxes
        title: 'نص قابل للتحرير، لا مربعات نص',
        // Lines are joined into flowing paragraphs, with headings, bullet lists, bold and italic text rebuilt as Word formatting.
        body: 'تُدمج الأسطر في فقرات متدفقة، وتُعاد العناوين والقوائم النقطية والنص الغامق والمائل بتنسيق Word.',
      },
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Works with Word and Google Docs
        title: 'يعمل مع Word وGoogle Docs',
        // The DOCX output opens in Microsoft Word, LibreOffice, Pages and Google Docs.
        body: 'يُفتح ملف DOCX الناتج في Microsoft Word وLibreOffice وPages وGoogle Docs.',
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
        // Will the Word file look exactly like the PDF?
        q: 'هل سيبدو ملف Word مطابقًا لملف PDF تمامًا؟',
        // The text, headings, lists, bold/italic styling and images are kept. Tables, text colours, multi-column layouts and exact positions are not reproduced by the in-browser converter; the text flows as normal Word paragraphs instead.
        a: 'يتم الحفاظ على النص والعناوين والقوائم والتنسيق الغامق/المائل والصور. أما الجداول وألوان النص والتخطيطات متعددة الأعمدة والمواضع الدقيقة فلا يعيد المحوّل الذي يعمل في المتصفح إنتاجها؛ بل ينساب النص كفقرات Word عادية.',
      },
      {
        // Can I convert a scanned PDF to Word?
        q: 'هل يمكنني تحويل ملف PDF ممسوح ضوئيًا إلى Word؟',
        // Scanned PDFs contain pictures of text. Run OCR PDF first so the text is recognised, then convert the result to Word.
        a: 'تحتوي ملفات PDF الممسوحة ضوئيًا على صور للنص. شغّل أداة OCR لملف PDF أولًا ليتم التعرف على النص، ثم حوّل الناتج إلى Word.',
      },
    ],
  },
  'word-to-pdf': {
    // Word to PDF
    name: 'Word إلى PDF',
    // Convert DOC and DOCX files into PDFs that look the same everywhere.
    summary: 'حوّل ملفات DOC وDOCX إلى ملفات PDF تبدو متطابقة في كل مكان.',
    // Create PDF
    cta: 'إنشاء PDF',
    seo: {
      // Word to PDF Converter — DOCX to PDF Online
      title: 'محوّل Word إلى PDF — DOCX إلى PDF عبر الإنترنت',
      // Convert Word documents (DOC, DOCX, ODT, RTF) to PDF with fonts, images and layout preserved. Share documents that look identical on every device.
      description:
        'حوّل مستندات Word (DOC وDOCX وODT وRTF) إلى PDF مع الحفاظ على الخطوط والصور والتخطيط. شارك مستندات تبدو متطابقة على كل جهاز.',
      // Convert Word to PDF
      h1: 'تحويل Word إلى PDF',
      // Turn Word documents into PDFs that look the same on every screen and printer. Text, images, tables and page layout are kept, and the fonts used are embedded in the PDF.
      intro:
        'حوّل مستندات Word إلى ملفات PDF تبدو متطابقة على كل شاشة وطابعة. يتم الحفاظ على النص والصور والجداول وتخطيط الصفحة، وتُضمَّن الخطوط المستخدمة في ملف PDF.',
    },
    howTo: [
      // Upload a DOC, DOCX, ODT or RTF file.
      'ارفع ملف DOC أو DOCX أو ODT أو RTF.',
      // Wait a moment while it is converted.
      'انتظر قليلًا ريثما يتم التحويل.',
      // Download your PDF.
      'نزّل ملف PDF.',
    ],
    benefits: [
      {
        // Print-ready output
        title: 'مخرجات جاهزة للطباعة',
        // Page size, margins and fonts are fixed in the PDF so the document prints the same everywhere.
        body: 'يتم تثبيت حجم الصفحة والهوامش والخطوط في ملف PDF ليُطبَع المستند بالشكل نفسه في كل مكان.',
      },
      {
        // Secure cloud processing
        title: 'معالجة سحابية آمنة',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'ترسل هذه الأداة ملفك إلى خدمة تحويل مُعدّة. لا يحتفظ PDF NOVA بسجل للمستندات؛ ولدى المزوّد المحدد شروطه الخاصة للتعامل مع البيانات والاحتفاظ بها.',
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
        // Is Word to PDF free?
        q: 'هل أداة Word إلى PDF مجانية؟',
        // Yes. Word to PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة Word إلى PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Is it safe to upload my document?
        q: 'هل رفع مستندي آمن؟',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'يُرسَل ملفك إلى مزوّد التحويل المُعدّ لإنتاج النتيجة. لا يحفظ PDF NOVA الملفات المرفوعة في قاعدة بيانات للمستندات أو في سجلات التطبيق. تزيل خدمة التحويل المحلية التابعة له الملفات المؤقتة بعد كل طلب؛ وللمزوّدين الخارجيين شروطهم الخاصة للاحتفاظ بالبيانات.',
      },
      {
        // Which formats are supported?
        q: 'ما الصيغ المدعومة؟',
        // DOC, DOCX, ODT and RTF files.
        a: 'ملفات DOC وDOCX وODT وRTF.',
      },
      {
        // Why does a font look different?
        q: 'لماذا يبدو أحد الخطوط مختلفًا؟',
        // If a document uses a font that is not available on the conversion server, a similar font with the same spacing is used instead. Embed fonts in Word (File › Options › Save) for an exact match.
        a: 'إذا كان المستند يستخدم خطًا غير متوفر على خادم التحويل، يُستخدم بدلًا منه خط مشابه بالمسافات نفسها. ضمِّن الخطوط في Word (ملف › خيارات › حفظ) للحصول على تطابق تام.',
      },
    ],
  },
  'pdf-to-jpg': {
    // PDF to JPG
    name: 'PDF إلى JPG',
    // Convert each PDF page into a high-resolution JPG image.
    summary: 'حوّل كل صفحة من ملف PDF إلى صورة JPG عالية الدقة.',
    // Convert to JPG
    cta: 'التحويل إلى JPG',
    seo: {
      // PDF to JPG — Convert PDF Pages to Images
      title: 'PDF إلى JPG — تحويل صفحات PDF إلى صور',
      // Convert PDF pages to JPG images at 72, 150 or 300 DPI. Pick pages, set quality and download single images or a ZIP. Runs in your browser, no upload.
      description:
        'حوّل صفحات PDF إلى صور JPG بدقة 72 أو 150 أو 300 DPI. اختر الصفحات واضبط الجودة ونزّل الصور منفردة أو بصيغة ZIP. يعمل في متصفحك، دون رفع.',
      // Convert PDF to JPG
      h1: 'تحويل PDF إلى JPG',
      // Save PDF pages as JPG images for slides, social posts, websites or messaging apps. Choose the resolution and quality, convert selected pages or the whole document.
      intro:
        'احفظ صفحات PDF كصور JPG للشرائح أو منشورات التواصل الاجتماعي أو المواقع أو تطبيقات المراسلة. اختر الدقة والجودة، وحوّل صفحات محددة أو المستند كاملًا.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'افتح ملف PDF الذي تريد تحويله.',
      // Choose the resolution (DPI), JPG quality and which pages to convert.
      'اختر الدقة (DPI) وجودة JPG والصفحات المراد تحويلها.',
      // Download each image or all images as a ZIP file.
      'نزّل كل صورة على حدة أو جميع الصور في ملف ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Up to 300 DPI
        title: 'حتى 300 DPI',
        // Render crisp images suitable for print and presentations, or smaller 72–150 DPI images for the web.
        body: 'أنشئ صورًا حادة مناسبة للطباعة والعروض التقديمية، أو صورًا أصغر بدقة 72–150 DPI للويب.',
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
        // Is PDF to JPG free?
        q: 'هل أداة PDF إلى JPG مجانية؟',
        // Yes. PDF to JPG is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة PDF إلى JPG مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Which resolution should I choose?
        q: 'ما الدقة التي ينبغي أن أختارها؟',
        // 72–96 DPI is fine for screens and email, 150 DPI suits most documents, and 300 DPI is best for printing or zooming in on detail.
        a: 'تكفي دقة 72–96 DPI للشاشات والبريد الإلكتروني، وتناسب دقة 150 DPI معظم المستندات، وأفضل دقة للطباعة أو لتكبير التفاصيل هي 300 DPI.',
      },
    ],
  },
  'pdf-to-png': {
    // PDF to PNG
    name: 'PDF إلى PNG',
    // Convert PDF pages into lossless PNG images.
    summary: 'حوّل صفحات PDF إلى صور PNG بلا فقدان في الجودة.',
    // Convert to PNG
    cta: 'التحويل إلى PNG',
    seo: {
      // PDF to PNG — Lossless Page Images Online
      title: 'PDF إلى PNG — صور صفحات بلا فقدان في الجودة',
      // Convert PDF pages to lossless PNG images with sharp text and line art. Choose DPI and pages, download a ZIP. Processing stays on your device.
      description:
        'حوّل صفحات PDF إلى صور PNG بلا فقدان في الجودة مع نصوص ورسومات خطية حادة. اختر الدقة والصفحات ونزّل ملف ZIP. تبقى المعالجة على جهازك.',
      // Convert PDF to PNG
      h1: 'تحويل PDF إلى PNG',
      // PNG keeps text, diagrams and screenshots perfectly sharp with no compression artefacts. Convert whole documents or selected pages at the resolution you need.
      intro:
        'يحافظ PNG على حدة النصوص والمخططات ولقطات الشاشة تمامًا دون عيوب ضغط. حوّل مستندات كاملة أو صفحات محددة بالدقة التي تحتاج إليها.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'افتح ملف PDF الذي تريد تحويله.',
      // Choose the resolution and pages to export.
      'اختر الدقة والصفحات المراد تصديرها.',
      // Download the PNG images individually or as a ZIP.
      'نزّل صور PNG كلًّا على حدة أو بصيغة ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Crisp text and diagrams
        title: 'نصوص ومخططات حادة',
        // Lossless PNG output avoids the blurry edges JPG can introduce around text and line art.
        body: 'يتجنب إخراج PNG بلا فقدان الحواف الضبابية التي قد يُحدثها JPG حول النصوص والرسومات الخطية.',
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
        // Is PDF to PNG free?
        q: 'هل أداة PDF إلى PNG مجانية؟',
        // Yes. PDF to PNG is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة PDF إلى PNG مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // PNG or JPG — which should I use?
        q: 'PNG أم JPG — أيهما أستخدم؟',
        // Use PNG for text, charts and diagrams where sharpness matters. Use JPG for photo-heavy pages where a smaller file size matters more.
        a: 'استخدم PNG للنصوص والرسوم البيانية والمخططات حيث تهم الحدة. واستخدم JPG للصفحات الغنية بالصور حيث يكون صغر حجم الملف أهم.',
      },
    ],
  },
  'image-to-pdf': {
    // Image to PDF
    name: 'صورة إلى PDF',
    // Combine JPG, PNG and WebP images into a single PDF.
    summary: 'اجمع صور JPG وPNG وWebP في ملف PDF واحد.',
    // Create PDF
    cta: 'إنشاء PDF',
    seo: {
      // Image to PDF — Convert JPG & PNG to PDF
      title: 'صورة إلى PDF — تحويل JPG وPNG إلى PDF',
      // Convert JPG, PNG, WebP and other images into one PDF. Reorder images, choose page size, orientation and margins. Free, fast and private.
      description:
        'حوّل صور JPG وPNG وWebP وغيرها إلى ملف PDF واحد. أعد ترتيب الصور واختر حجم الصفحة واتجاهها والهوامش. مجانًا وبسرعة وبخصوصية.',
      // Convert Images to PDF
      h1: 'تحويل الصور إلى PDF',
      // Turn photos, screenshots and scanned pages into a single PDF. Arrange the images in order, pick a page size and margin, and download a document that is easy to share or print.
      intro:
        'حوّل الصور الفوتوغرافية ولقطات الشاشة والصفحات الممسوحة ضوئيًا إلى ملف PDF واحد. رتّب الصور، واختر حجم الصفحة والهامش، ونزّل مستندًا يسهل مشاركته أو طباعته.',
    },
    howTo: [
      // Add your images (JPG, PNG, WebP, GIF or BMP).
      'أضف صورك (JPG أو PNG أو WebP أو GIF أو BMP).',
      // Drag them into order and choose page size, orientation and margins.
      'اسحبها إلى الترتيب المطلوب واختر حجم الصفحة واتجاهها والهوامش.',
      // Select “Create PDF” to download the document.
      'اختر «إنشاء PDF» لتنزيل المستند.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Fit to any page size
        title: 'مناسبة لأي حجم صفحة',
        // Keep each image at its natural size or fit it onto A4 or US Letter pages with even margins.
        body: 'أبقِ كل صورة بحجمها الطبيعي أو ضعها على صفحات A4 أو US Letter بهوامش متساوية.',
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
        // Is Image to PDF free?
        q: 'هل أداة صورة إلى PDF مجانية؟',
        // Yes. Image to PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة صورة إلى PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Which image formats can I use?
        q: 'ما صيغ الصور التي يمكنني استخدامها؟',
        // JPG/JPEG, PNG, WebP, GIF (first frame) and BMP. JPG images are embedded without re-compression to preserve quality.
        a: 'JPG/JPEG وPNG وWebP وGIF (الإطار الأول) وBMP. تُضمَّن صور JPG دون إعادة ضغط للحفاظ على الجودة.',
      },
    ],
  },
  'pdf-to-excel': {
    // PDF to Excel
    name: 'PDF إلى Excel',
    // Extract tables from PDFs into editable Excel spreadsheets.
    summary: 'استخرج الجداول من ملفات PDF إلى جداول بيانات Excel قابلة للتحرير.',
    // Convert to XLSX
    cta: 'التحويل إلى XLSX',
    seo: {
      // PDF to Excel Converter — Tables to XLSX
      title: 'محوّل PDF إلى Excel — الجداول إلى XLSX',
      // Convert PDF tables into editable Excel spreadsheets in your browser. Rows and columns are detected and numbers become real cells you can sum and sort.
      description:
        'حوّل جداول PDF إلى جداول بيانات Excel قابلة للتحرير داخل متصفحك. يتم اكتشاف الصفوف والأعمدة وتتحول الأرقام إلى خلايا حقيقية يمكنك جمعها وفرزها.',
      // Convert PDF to Excel
      h1: 'تحويل PDF إلى Excel',
      // Stop retyping numbers from bank statements, invoices and reports. Tables are detected from how the text lines up and exported as rows and columns in an Excel workbook — on your device.
      intro:
        'كفاك إعادة كتابة الأرقام من كشوف الحسابات المصرفية والفواتير والتقارير. يتم اكتشاف الجداول من طريقة محاذاة النص وتصديرها كصفوف وأعمدة في مصنف Excel — على جهازك.',
    },
    howTo: [
      // Open the PDF containing tables.
      'افتح ملف PDF الذي يحتوي على جداول.',
      // Choose one sheet per page or one sheet for everything, and which pages to convert.
      'اختر ورقة لكل صفحة أو ورقة واحدة للكل، وحدّد الصفحات المراد تحويلها.',
      // Check the preview and download the XLSX workbook.
      'تحقق من المعاينة ونزّل مصنف XLSX.',
    ],
    benefits: [
      {
        // Real cells, not images
        title: 'خلايا حقيقية لا صور',
        // Numbers land in separate cells as real numbers (1,250.00, (300) and 12% included), so formulas, sorting and filtering work straight away.
        body: 'تقع الأرقام في خلايا منفصلة كأرقام حقيقية (بما في ذلك 1,250.00 و(300) و12%)، فتعمل الصيغ والفرز والتصفية فورًا.',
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
        // Does it work with scanned statements?
        q: 'هل يعمل مع الكشوف الممسوحة ضوئيًا؟',
        // Scanned PDFs need OCR first so the numbers can be read. Digitally created PDFs convert directly.
        a: 'تحتاج ملفات PDF الممسوحة ضوئيًا إلى OCR أولًا لتتم قراءة الأرقام. أما ملفات PDF المنشأة رقميًا فتُحوَّل مباشرة.',
      },
      {
        // Will merged cells and borders be kept?
        q: 'هل سيتم الاحتفاظ بالخلايا المدمجة والحدود؟',
        // No. Columns are found from how the text lines up; cell borders, colours and merged cells are not copied. Text outside tables is kept in column A in reading order.
        a: 'لا. تُحدَّد الأعمدة من طريقة محاذاة النص؛ ولا تُنسخ حدود الخلايا والألوان والخلايا المدمجة. ويُحتفظ بالنص الواقع خارج الجداول في العمود A بترتيب القراءة.',
      },
    ],
  },
  'excel-to-pdf': {
    // Excel to PDF
    name: 'Excel إلى PDF',
    // Convert spreadsheets into print-ready PDF pages.
    summary: 'حوّل جداول البيانات إلى صفحات PDF جاهزة للطباعة.',
    // Create PDF
    cta: 'إنشاء PDF',
    seo: {
      // Excel to PDF Converter — XLSX to PDF
      title: 'محوّل Excel إلى PDF — XLSX إلى PDF',
      // Convert Excel workbooks (XLS, XLSX, ODS, CSV) to PDF with gridlines, formatting and page breaks intact. Share spreadsheets that anyone can open.
      description:
        'حوّل مصنفات Excel (XLS وXLSX وODS وCSV) إلى PDF مع بقاء خطوط الشبكة والتنسيق وفواصل الصفحات سليمة. شارك جداول بيانات يستطيع أي شخص فتحها.',
      // Convert Excel to PDF
      h1: 'تحويل Excel إلى PDF',
      // Share spreadsheets as PDFs that open anywhere and cannot be accidentally edited. Formatting, column widths and page breaks from your workbook are respected.
      intro:
        'شارك جداول البيانات كملفات PDF تُفتح في أي مكان ولا يمكن تعديلها عن طريق الخطأ. تُراعى فيها التنسيقات وعروض الأعمدة وفواصل الصفحات من مصنفك.',
    },
    howTo: [
      // Upload an XLS, XLSX, ODS or CSV file.
      'ارفع ملف XLS أو XLSX أو ODS أو CSV.',
      // Wait for the conversion.
      'انتظر اكتمال التحويل.',
      // Download the PDF.
      'نزّل ملف PDF.',
    ],
    benefits: [
      {
        // Respects print settings
        title: 'يراعي إعدادات الطباعة',
        // Print areas, page orientation and scaling defined in the workbook are used for the PDF pages.
        body: 'تُستخدم مناطق الطباعة واتجاه الصفحة والتحجيم المعرَّفة في المصنف لصفحات PDF.',
      },
      {
        // Secure cloud processing
        title: 'معالجة سحابية آمنة',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'ترسل هذه الأداة ملفك إلى خدمة تحويل مُعدّة. لا يحتفظ PDF NOVA بسجل للمستندات؛ ولدى المزوّد المحدد شروطه الخاصة للتعامل مع البيانات والاحتفاظ بها.',
      },
    ],
    faqs: [
      {
        // Is Excel to PDF free?
        q: 'هل أداة Excel إلى PDF مجانية؟',
        // Yes. Excel to PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة Excel إلى PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Is it safe to upload my document?
        q: 'هل رفع مستندي آمن؟',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'يُرسَل ملفك إلى مزوّد التحويل المُعدّ لإنتاج النتيجة. لا يحفظ PDF NOVA الملفات المرفوعة في قاعدة بيانات للمستندات أو في سجلات التطبيق. تزيل خدمة التحويل المحلية التابعة له الملفات المؤقتة بعد كل طلب؛ وللمزوّدين الخارجيين شروطهم الخاصة للاحتفاظ بالبيانات.',
      },
    ],
  },
  'pdf-to-powerpoint': {
    // PDF to PowerPoint
    name: 'PDF إلى PowerPoint',
    // Turn PDF pages into PowerPoint slides with editable text boxes.
    summary: 'حوّل صفحات PDF إلى شرائح PowerPoint بمربعات نص قابلة للتحرير.',
    // Convert to PPTX
    cta: 'التحويل إلى PPTX',
    seo: {
      // PDF to PowerPoint — Convert PDF to Editable PPTX
      title: 'PDF إلى PowerPoint — تحويل PDF إلى PPTX قابل للتحرير',
      // Convert PDF pages into PowerPoint slides in your browser. Text comes back as editable text boxes in its original size, weight, colour and position.
      description:
        'حوّل صفحات PDF إلى شرائح PowerPoint داخل متصفحك. يعود النص إلى الشرائح في مربعات نص قابلة للتحرير بحجمه ووزنه ولونه وموضعه الأصلي.',
      // Convert PDF to PowerPoint
      h1: 'تحويل PDF إلى PowerPoint',
      // Got a deck only as a PDF? Turn every page into a slide with the text in real text boxes you can edit, while pictures and backgrounds stay exactly where they were. The conversion runs on your device.
      intro:
        'هل لديك عرض تقديمي بصيغة PDF فقط؟ حوّل كل صفحة إلى شريحة بنصوص في مربعات نص حقيقية يمكنك تحريرها، بينما تبقى الصور والخلفيات في أماكنها تمامًا. يتم التحويل على جهازك.',
    },
    howTo: [
      // Open the PDF presentation.
      'افتح عرض PDF التقديمي.',
      // Choose editable text or an exact picture of each page, and which pages to convert.
      'اختر نصًا قابلًا للتحرير أو صورة مطابقة لكل صفحة، وحدّد الصفحات المراد تحويلها.',
      // Download the PPTX and open it in PowerPoint, Keynote or Google Slides.
      'نزّل ملف PPTX وافتحه في PowerPoint أو Keynote أو Google Slides.',
    ],
    benefits: [
      {
        // Editable slides
        title: 'شرائح قابلة للتحرير',
        // Text is lifted off the page and placed back in text boxes with the original size, weight and colour, so you can change wording without rebuilding slides.
        body: 'يُستخرج النص من الصفحة ويُعاد وضعه في مربعات نص بالحجم والوزن واللون الأصلي، فتتمكن من تغيير الصياغة دون إعادة بناء الشرائح.',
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
        // Are pictures, charts and shapes editable too?
        q: 'هل الصور والمخططات والأشكال قابلة للتحرير أيضًا؟',
        // No. Text becomes editable text boxes; pictures, shapes, charts and backgrounds stay together as one picture behind the text. Choose “Exact look” if you only need to present the pages.
        a: 'لا. يتحول النص إلى مربعات نص قابلة للتحرير؛ أما الصور والأشكال والمخططات والخلفيات فتبقى معًا كصورة واحدة خلف النص. اختر «مظهر مطابق» إذا كنت تحتاج فقط إلى عرض الصفحات.',
      },
      {
        // Will the fonts match?
        q: 'هل ستتطابق الخطوط؟',
        // Fonts embedded in the PDF are replaced by the closest font installed with PowerPoint (for example Helvetica becomes Arial), so line widths can differ slightly from the original.
        a: 'تُستبدل الخطوط المضمَّنة في PDF بأقرب خط مثبَّت مع PowerPoint (فمثلًا يصبح Helvetica هو Arial)، لذا قد تختلف عروض الأسطر قليلًا عن الأصل.',
      },
      {
        // Does it work with scanned PDFs?
        q: 'هل يعمل مع ملفات PDF الممسوحة ضوئيًا؟',
        // Scanned pages are kept as pictures. Run OCR PDF first if you need their text to be editable.
        a: 'تبقى الصفحات الممسوحة ضوئيًا كصور. شغّل أداة OCR لملف PDF أولًا إذا كنت تحتاج إلى أن يكون نصها قابلًا للتحرير.',
      },
    ],
  },
  'powerpoint-to-pdf': {
    // PowerPoint to PDF
    name: 'PowerPoint إلى PDF',
    // Publish PPT and PPTX decks as crisp PDF slides.
    summary: 'انشر عروض PPT وPPTX التقديمية كشرائح PDF حادة.',
    // Create PDF
    cta: 'إنشاء PDF',
    seo: {
      // PowerPoint to PDF — Convert PPTX to PDF
      title: 'PowerPoint إلى PDF — تحويل PPTX إلى PDF',
      // Convert PowerPoint presentations (PPT, PPTX, ODP) to PDF. Slides keep their fonts, images and layout — ideal for sharing handouts and board packs.
      description:
        'حوّل عروض PowerPoint التقديمية (PPT وPPTX وODP) إلى PDF. تحتفظ الشرائح بخطوطها وصورها وتخطيطها — وهو مثالي لمشاركة المطبوعات وملفات اجتماعات مجلس الإدارة.',
      // Convert PowerPoint to PDF
      h1: 'تحويل PowerPoint إلى PDF',
      // Share presentations as PDFs that look the same on every device, even without PowerPoint installed. Each slide becomes one crisp PDF page.
      intro:
        'شارك العروض التقديمية كملفات PDF تبدو متطابقة على كل جهاز، حتى دون تثبيت PowerPoint. تتحول كل شريحة إلى صفحة PDF حادة واحدة.',
    },
    howTo: [
      // Upload a PPT, PPTX or ODP file.
      'ارفع ملف PPT أو PPTX أو ODP.',
      // Wait for the conversion.
      'انتظر اكتمال التحويل.',
      // Download the PDF.
      'نزّل ملف PDF.',
    ],
    benefits: [
      {
        // One slide per page
        title: 'شريحة واحدة لكل صفحة',
        // Each slide is converted to a page with vector text, so it stays sharp when zoomed or printed.
        body: 'تُحوَّل كل شريحة إلى صفحة بنص متجه، فتبقى حادة عند التكبير أو الطباعة.',
      },
      {
        // Secure cloud processing
        title: 'معالجة سحابية آمنة',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'ترسل هذه الأداة ملفك إلى خدمة تحويل مُعدّة. لا يحتفظ PDF NOVA بسجل للمستندات؛ ولدى المزوّد المحدد شروطه الخاصة للتعامل مع البيانات والاحتفاظ بها.',
      },
    ],
    faqs: [
      {
        // Is PowerPoint to PDF free?
        q: 'هل أداة PowerPoint إلى PDF مجانية؟',
        // Yes. PowerPoint to PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة PowerPoint إلى PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Is it safe to upload my document?
        q: 'هل رفع مستندي آمن؟',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'يُرسَل ملفك إلى مزوّد التحويل المُعدّ لإنتاج النتيجة. لا يحفظ PDF NOVA الملفات المرفوعة في قاعدة بيانات للمستندات أو في سجلات التطبيق. تزيل خدمة التحويل المحلية التابعة له الملفات المؤقتة بعد كل طلب؛ وللمزوّدين الخارجيين شروطهم الخاصة للاحتفاظ بالبيانات.',
      },
    ],
  },
  'html-to-pdf': {
    // HTML to PDF
    name: 'HTML إلى PDF',
    // Convert an uploaded HTML file into a PDF.
    summary: 'حوّل ملف HTML مرفوعًا إلى PDF.',
    // Convert Page
    cta: 'تحويل الصفحة',
    seo: {
      // HTML to PDF — Convert an HTML File
      title: 'HTML إلى PDF — تحويل ملف HTML',
      // Upload an HTML file and convert it to PDF through the configured conversion service. Page size and margins use the provider defaults.
      description:
        'ارفع ملف HTML من جهازك وحوّله إلى ملف PDF عبر خدمة التحويل المُعدّة. يستخدم حجم الصفحة والهوامش الإعدادات الافتراضية للمزوّد.',
      // Convert HTML to PDF
      h1: 'تحويل HTML إلى PDF',
      // Convert a saved HTML file into a PDF for sharing or offline reading. Upload the file to the configured conversion service; URL capture and custom page settings are not available yet.
      intro:
        'حوّل ملف HTML محفوظًا إلى PDF للمشاركة أو القراءة دون اتصال. ارفع الملف إلى خدمة التحويل المُعدّة؛ والتقاط عناوين URL وإعدادات الصفحة المخصصة غير متاحين بعد.',
    },
    howTo: [
      // Upload an HTML file.
      'ارفع ملف HTML.',
      // Select Convert & Download to use the provider defaults.
      'اختر «تحويل وتنزيل» لاستخدام الإعدادات الافتراضية للمزوّد.',
      // Review the downloaded PDF.
      'راجِع ملف PDF الذي نزّلته.',
    ],
    benefits: [
      {
        // PDF from saved HTML
        title: 'PDF من HTML محفوظ',
        // Convert a local HTML file without installing a desktop converter. External images, fonts and styles depend on what the conversion service can access.
        body: 'حوّل ملف HTML محليًا دون تثبيت محوّل على سطح المكتب. تعتمد الصور والخطوط والأنماط الخارجية على ما تستطيع خدمة التحويل الوصول إليه.',
      },
      {
        // Secure cloud processing
        title: 'معالجة سحابية آمنة',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'ترسل هذه الأداة ملفك إلى خدمة تحويل مُعدّة. لا يحتفظ PDF NOVA بسجل للمستندات؛ ولدى المزوّد المحدد شروطه الخاصة للتعامل مع البيانات والاحتفاظ بها.',
      },
    ],
    faqs: [
      {
        // Is HTML to PDF free?
        q: 'هل أداة HTML إلى PDF مجانية؟',
        // Yes. HTML to PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة HTML إلى PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Is it safe to upload my document?
        q: 'هل رفع مستندي آمن؟',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'يُرسَل ملفك إلى مزوّد التحويل المُعدّ لإنتاج النتيجة. لا يحفظ PDF NOVA الملفات المرفوعة في قاعدة بيانات للمستندات أو في سجلات التطبيق. تزيل خدمة التحويل المحلية التابعة له الملفات المؤقتة بعد كل طلب؛ وللمزوّدين الخارجيين شروطهم الخاصة للاحتفاظ بالبيانات.',
      },
    ],
  },
  'pdf-to-text': {
    // PDF to Text
    name: 'PDF إلى نص',
    // Extract the text from a PDF as plain text or Markdown.
    summary: 'استخرج النص من ملف PDF كنص عادي أو بصيغة Markdown.',
    // Extract Text
    cta: 'استخراج النص',
    seo: {
      // PDF to Text — Extract Text from PDF Online
      title: 'PDF إلى نص — استخراج النص من PDF عبر الإنترنت',
      // Extract all text from a PDF as plain text or Markdown, page by page. Copy it or download a .txt/.md file. Runs locally in your browser for privacy.
      description:
        'استخرج كل النص من ملف PDF كنص عادي أو بصيغة Markdown صفحة بصفحة. انسخه أو نزّله بصيغة TXT أو MD. يعمل محليًا داخل متصفحك حفاظًا على الخصوصية.',
      // Extract Text from PDF
      h1: 'استخراج النص من ملف PDF',
      // Pull the text out of a PDF to reuse it in notes, emails, code or AI tools. Choose plain text or Markdown, keep page breaks if you need them, and copy or download the result.
      intro:
        'استخرج النص من ملف PDF لإعادة استخدامه في الملاحظات أو رسائل البريد الإلكتروني أو الأكواد البرمجية أو أدوات الذكاء الاصطناعي. اختر نصًا عاديًا أو Markdown، واحتفظ بفواصل الصفحات إن احتجت إليها، ثم انسخ النتيجة أو نزّلها.',
    },
    howTo: [
      // Open the PDF.
      'افتح ملف PDF.',
      // Choose plain text or Markdown and whether to include page separators.
      'اختر نصًا عاديًا أو Markdown، وحدّد ما إذا كنت تريد تضمين فواصل الصفحات.',
      // Copy the extracted text or download it as a file.
      'انسخ النص المستخرج أو نزّله كملف.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Copy-ready output
        title: 'مخرجات جاهزة للنسخ',
        // Text is joined into readable lines and paragraphs instead of the broken fragments you get from copy-and-paste.
        body: 'يُدمج النص في أسطر وفقرات مقروءة بدلًا من الأجزاء المتقطعة التي تحصل عليها من النسخ واللصق.',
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
        // Is PDF to Text free?
        q: 'هل أداة PDF إلى نص مجانية؟',
        // Yes. PDF to Text is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة PDF إلى نص مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Why is no text found in my PDF?
        q: 'لماذا لا يُعثر على نص في ملف PDF لديّ؟',
        // The PDF is probably a scan, which contains images rather than text. Use OCR PDF to recognise the text first.
        a: 'من المرجح أن يكون ملف PDF ممسوحًا ضوئيًا، وهو يحتوي على صور لا نص. استخدم أداة OCR لملف PDF للتعرف على النص أولًا.',
      },
    ],
  },
  'extract-pdf-images': {
    // Extract Images from PDF
    name: 'استخراج الصور من ملف PDF',
    // Save the pictures stored inside a PDF as JPG or PNG files.
    summary: 'احفظ الصور المخزَّنة داخل ملف PDF كملفات JPG أو PNG.',
    // Extract Images
    cta: 'استخراج الصور',
    seo: {
      // Extract Images from PDF — JPG and PNG
      title: 'استخراج الصور من PDF — JPG وPNG',
      // Extract the pictures stored in a PDF in your browser. JPEGs are saved exactly as embedded, other images as PNG with transparency. Download singly or as a ZIP.
      description:
        'استخرج الصور المخزَّنة في ملف PDF داخل متصفحك. تُحفظ صور JPEG كما هي مضمَّنة تمامًا، وتُحفظ الصور الأخرى بصيغة PNG مع الشفافية. نزّلها منفردة أو بصيغة ZIP.',
      // Extract Images from a PDF
      h1: 'استخراج الصور من ملف PDF',
      // Get the photos, logos and scans out of a PDF at their original size. Every picture is listed once with a preview, its size and the pages it appears on; pick the ones you want and download them individually or as a ZIP.
      intro:
        'استخرج الصور والشعارات والمسوحات الضوئية من ملف PDF بحجمها الأصلي. تُدرج كل صورة مرة واحدة مع معاينة وحجمها والصفحات التي تظهر فيها؛ اختر ما تريده ونزّله على حدة أو بصيغة ZIP.',
    },
    howTo: [
      // Open the PDF and choose which pages to read.
      'افتح ملف PDF واختر الصفحات المراد قراءتها.',
      // Select “Extract images” and look through the previews. Hide tiny icons with the size filter.
      'اختر «استخراج الصور» وتصفّح المعاينات. أخفِ الأيقونات الصغيرة جدًا بمرشّح الحجم.',
      // Tick the pictures you want and download them one by one or as a ZIP file.
      'حدّد الصور التي تريدها ونزّلها واحدة تلو الأخرى أو في ملف ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // JPEGs are not re-encoded
        title: 'لا تُعاد ترميز صور JPEG',
        // A JPEG picture is saved byte for byte as it is stored in the PDF, so there is no second round of compression. Other pictures are written losslessly as PNG, with their transparency.
        body: 'تُحفظ صورة JPEG بايتًا ببايت كما هي مخزَّنة في ملف PDF، فلا توجد جولة ضغط ثانية. أما الصور الأخرى فتُكتب بلا فقدان بصيغة PNG مع شفافيتها.',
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
        // Is Extract Images from PDF free?
        q: 'هل أداة استخراج الصور من PDF مجانية؟',
        // Yes. Extract Images from PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة استخراج الصور من PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Which pictures can be extracted?
        q: 'ما الصور التي يمكن استخراجها؟',
        // The images stored in the file: photos, logos, scans and masked pictures, including those drawn inside page templates. Vector graphics, charts drawn as lines and text are not pictures and are not listed; pictures embedded directly in a page’s content stream (inline images) are not extracted.
        a: 'الصور المخزَّنة في الملف: الصور الفوتوغرافية والشعارات والمسوحات الضوئية والصور المقنَّعة، بما في ذلك المرسومة داخل قوالب الصفحات. الرسومات المتجهة والمخططات المرسومة بخطوط والنصوص ليست صورًا ولا تُدرج؛ والصور المضمَّنة مباشرةً في تدفق محتوى الصفحة (الصور المضمَّنة داخل السطر) لا يتم استخراجها.',
      },
      {
        // Why is a picture a PNG and not a JPG?
        q: 'لماذا تكون الصورة PNG وليست JPG؟',
        // Only pictures that the PDF stores as ordinary RGB or grey JPEG data can be copied unchanged. CMYK, indexed-colour, black-and-white, JPEG 2000 and masked or transparent pictures are decoded first and saved as PNG. CMYK colours are converted to RGB, so they can differ slightly from the printed colours.
        a: 'لا يمكن نسخ الصور دون تغيير إلا إذا كان PDF يخزنها كبيانات JPEG عادية بنظام RGB أو بتدرجات الرمادي. أما صور CMYK والصور ذات الألوان المفهرسة والأبيض والأسود وJPEG 2000 والصور المقنَّعة أو الشفافة فيتم فك ترميزها أولًا وحفظها بصيغة PNG. وتُحوَّل ألوان CMYK إلى RGB، لذا قد تختلف قليلًا عن الألوان المطبوعة.',
      },
      {
        // Why does a scanned PDF give one big picture per page?
        q: 'لماذا يعطي ملف PDF الممسوح ضوئيًا صورة كبيرة واحدة لكل صفحة؟',
        // A scan stores each page as a single picture of the whole page. Extracting it returns that page image; use OCR PDF if you want the text.
        a: 'يخزّن المسح الضوئي كل صفحة كصورة واحدة للصفحة بأكملها. ويعيد استخراجها صورة تلك الصفحة؛ استخدم أداة OCR لملف PDF إذا أردت النص.',
      },
      {
        // Are there limits?
        q: 'هل توجد حدود؟',
        // Pictures that have to be decoded are skipped above 80 megapixels, and decoding stops once the output reaches about 600 MB so the browser does not run out of memory — extract the remaining pages with a custom page range. JPEGs that are copied unchanged have no size limit. Password-protected PDFs must be unlocked first.
        a: 'تُتخطّى الصور التي يلزم فك ترميزها إذا زادت على 80 ميغابكسل، ويتوقف فك الترميز عندما تبلغ المخرجات نحو 600 MB حتى لا تنفد ذاكرة المتصفح — استخرج الصفحات المتبقية بنطاق صفحات مخصص. أما صور JPEG المنسوخة دون تغيير فلا حد لحجمها. ويجب فتح قفل ملفات PDF المحمية بكلمة مرور أولًا.',
      },
    ],
  },
  'pdf-to-csv': {
    // PDF to CSV
    name: 'PDF إلى CSV',
    // Turn tables, statements and receipts in a PDF into CSV files.
    summary: 'حوّل الجداول والكشوف والإيصالات الموجودة في ملف PDF إلى ملفات CSV.',
    // Convert to CSV
    cta: 'التحويل إلى CSV',
    seo: {
      // PDF to CSV — Extract Tables and Receipts
      title: 'PDF إلى CSV — استخراج الجداول والإيصالات',
      // Convert tables, bank statements and receipts in a PDF to CSV in your browser. One file per table or page, comma or semicolon, Excel-ready. Nothing is uploaded.
      description:
        'حوّل الجداول وكشوف الحسابات المصرفية والإيصالات في ملف PDF إلى CSV داخل متصفحك. ملف لكل جدول أو صفحة، بفاصلة أو فاصلة منقوطة، وجاهز لـ Excel. لا يتم رفع أي شيء.',
      // Convert PDF Tables to CSV
      h1: 'تحويل جداول PDF إلى CSV',
      // Pull tables, statements and receipts out of a PDF as CSV for Excel, Google Sheets or an accounting tool. Tables are detected from how the text lines up, shown in a preview, and exported one file per table or per page.
      intro:
        'استخرج الجداول والكشوف والإيصالات من ملف PDF بصيغة CSV لاستخدامها في Excel أو Google Sheets أو أداة محاسبة. يتم اكتشاف الجداول من طريقة محاذاة النص، وتُعرض في معاينة، وتُصدَّر بملف لكل جدول أو لكل صفحة.',
    },
    howTo: [
      // Open the PDF. The tables on every page are detected on your device.
      'افتح ملف PDF. يتم اكتشاف الجداول في كل صفحة على جهازك.',
      // Check the preview, choose one CSV per table or per page, and set the delimiter and number format.
      'تحقق من المعاينة، واختر ملف CSV لكل جدول أو لكل صفحة، وحدّد الفاصل وتنسيق الأرقام.',
      // Download the selected tables as a single CSV or as a ZIP.
      'نزّل الجداول المحددة كملف CSV واحد أو بصيغة ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Excel-ready files
        title: 'ملفات جاهزة لـ Excel',
        // Fields are quoted correctly, UTF-8 comes with an optional byte order mark so accents survive in Excel, and you can choose comma or semicolon delimiters and a decimal point or comma.
        body: 'تُوضع الحقول بين علامات اقتباس بشكل صحيح، ويأتي UTF-8 مع علامة ترتيب البايت (BOM) الاختيارية حتى تُعرض الأحرف المعلَّمة (مثل الأحرف ذات اللكنات) بشكل صحيح في Excel، ويمكنك اختيار الفاصلة أو الفاصلة المنقوطة كفاصل، والنقطة أو الفاصلة كعلامة عشرية.',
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
        // Is PDF to CSV free?
        q: 'هل أداة PDF إلى CSV مجانية؟',
        // Yes. PDF to CSV is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة PDF إلى CSV مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // How are tables found?
        q: 'كيف يتم العثور على الجداول؟',
        // Columns are detected from how the text lines up on the page, using the same method as PDF to Excel. Lines with two or more aligned columns form a table; a large vertical gap starts a new one. Borders, colours and merged cells are not used, so check the preview.
        a: 'تُكتشف الأعمدة من طريقة محاذاة النص على الصفحة، بالأسلوب نفسه المستخدم في أداة PDF إلى Excel. تشكّل الأسطر التي تضم عمودين محاذيين أو أكثر جدولًا؛ وتبدأ فجوة رأسية كبيرة جدولًا جديدًا. لا تُستخدم الحدود والألوان والخلايا المدمجة، لذا تحقق من المعاينة.',
      },
      {
        // Does it work with scanned receipts and photos?
        q: 'هل يعمل مع الإيصالات والصور الممسوحة ضوئيًا؟',
        // Not directly: a scan contains an image, not text. Run OCR PDF first to add a text layer, then open the result here.
        a: 'ليس مباشرةً: فالمسح الضوئي يحتوي على صورة لا نص. شغّل أداة OCR لملف PDF أولًا لإضافة طبقة نص، ثم افتح الناتج هنا.',
      },
      {
        // What happens to numbers?
        q: 'ماذا يحدث للأرقام؟',
        // By default numbers such as 1,250.00, (84.20) or $1,200 are written as plain numbers (1250, -84.2, 1200) so a spreadsheet can add them up; turn this off to keep the text as printed. Cells that begin with = + - or @ and are not numbers get a leading apostrophe so a spreadsheet does not run them as formulas.
        a: 'افتراضيًا تُكتب الأرقام مثل 1,250.00 أو (84.20) أو $1,200 كأرقام عادية (1250 و-84.2 و1200) ليتمكن جدول البيانات من جمعها؛ أوقف هذا الخيار للإبقاء على النص كما هو مطبوع. أما الخلايا التي تبدأ بـ = أو + أو - أو @ وليست أرقامًا فيُضاف إليها فاصلة عليا (apostrophe) في البداية حتى لا يشغّلها جدول البيانات كصيغ.',
      },
    ],
  },
  'read-pdf-aloud': {
    // Read PDF Aloud
    name: 'قراءة ملف PDF بصوت عالٍ',
    // Listen to a PDF read aloud, sentence by sentence, with your browser’s voices.
    summary: 'استمع إلى قراءة ملف PDF بصوت عالٍ، جملةً بجملة، بأصوات متصفحك.',
    // Read Aloud
    cta: 'قراءة بصوت عالٍ',
    seo: {
      // Read PDF Aloud — Text to Speech for PDFs
      title: 'قراءة PDF بصوت عالٍ — تحويل نص PDF إلى كلام',
      // Listen to a PDF with your browser’s built-in voices. Pick a language and voice, set the speed, skip by sentence or page and follow the highlight. No upload.
      description:
        'استمع إلى ملف PDF بالأصوات المدمجة في متصفحك. اختر اللغة والصوت واضبط السرعة وتنقّل بين الجمل أو الصفحات وتابع التمييز. دون رفع.',
      // Read a PDF Aloud
      h1: 'قراءة ملف PDF بصوت عالٍ',
      // Have a document read to you while you do something else. The text is taken from the PDF in reading order and spoken one sentence at a time with the voices on your device; the sentence being read is highlighted, and you can pause, skip, change the speed and jump to any page.
      intro:
        'دع مستندًا يُقرأ لك بينما تنشغل بشيء آخر. يُؤخذ النص من ملف PDF بترتيب القراءة وينطق جملةً جملةً بالأصوات الموجودة على جهازك؛ وتُميَّز الجملة قيد القراءة، ويمكنك الإيقاف المؤقت والتخطي وتغيير السرعة والانتقال إلى أي صفحة.',
    },
    howTo: [
      // Open the PDF. Its text is extracted on your device.
      'افتح ملف PDF. يُستخرج نصه على جهازك.',
      // Choose a language, a voice and a speed.
      'اختر لغة وصوتًا وسرعة.',
      // Press Play. Use the skip buttons or select a sentence to jump around; the current sentence is highlighted.
      'اضغط «تشغيل». استخدم أزرار التخطي أو حدّد جملة للانتقال؛ وتُميَّز الجملة الحالية.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Your own voices
        title: 'أصواتك الخاصة',
        // Speech comes from the voices installed in your browser or operating system, in every language they offer, with adjustable speed. PDF NOVA has no speech service.
        body: 'يأتي الكلام من الأصوات المثبَّتة في متصفحك أو نظام التشغيل، بكل اللغات التي توفرها، مع سرعة قابلة للضبط. لا يملك PDF NOVA خدمة كلام.',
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
        // Is Read PDF Aloud free?
        q: 'هل أداة قراءة ملف PDF بصوت عالٍ مجانية؟',
        // Yes. Read PDF Aloud is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة قراءة ملف PDF بصوت عالٍ مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Is anything sent to a speech service?
        q: 'هل يُرسَل أي شيء إلى خدمة كلام؟',
        // PDF NOVA never uploads the document. Voices that run on your device read it locally. Some browsers also offer online voices (marked “online” in the list), which send each sentence to the browser’s speech provider; choose a voice without that mark to keep everything on the device.
        a: 'لا يرفع PDF NOVA المستند أبدًا. تقرؤه الأصوات التي تعمل على جهازك محليًا. وتوفر بعض المتصفحات أيضًا أصواتًا عبر الإنترنت (موسومة بعبارة «online» في القائمة) ترسل كل جملة إلى مزوّد الكلام الخاص بالمتصفح؛ اختر صوتًا بلا هذه العلامة لإبقاء كل شيء على الجهاز.',
      },
      {
        // Why is there no voice to choose?
        q: 'لماذا لا يوجد صوت للاختيار؟',
        // Your browser or system has no text-to-speech voices installed. Add a voice in your system’s speech settings, or try another current browser, then reload the page.
        a: 'لا توجد أصوات لتحويل النص إلى كلام مثبَّتة في متصفحك أو نظامك. أضف صوتًا من إعدادات الكلام في نظامك، أو جرّب متصفحًا حديثًا آخر، ثم أعد تحميل الصفحة.',
      },
      {
        // Why does it say there is no text?
        q: 'لماذا يظهر أنه لا يوجد نص؟',
        // The PDF is probably a scan, which holds pictures of pages instead of text. Run OCR PDF first to recognise the text, then open the result here.
        a: 'من المرجح أن يكون ملف PDF ممسوحًا ضوئيًا، فهو يحتوي على صور للصفحات بدلًا من النص. شغّل أداة OCR لملف PDF أولًا للتعرف على النص، ثم افتح الناتج هنا.',
      },
      {
        // Where does it resume after a pause?
        q: 'من أين تستأنف القراءة بعد الإيقاف المؤقت؟',
        // At the start of the sentence that was being read, because not every browser can pause in the middle of a sentence.
        a: 'من بداية الجملة التي كانت تُقرأ، إذ لا تستطيع كل المتصفحات التوقف في منتصف الجملة.',
      },
    ],
  },
  'pdf-to-pdfa': {
    // PDF to PDF/A
    name: 'PDF إلى PDF/A',
    // Convert PDFs to PDF/A for long-term archiving.
    summary: 'حوّل ملفات PDF إلى PDF/A للأرشفة طويلة الأمد.',
    // Convert to PDF/A
    cta: 'التحويل إلى PDF/A',
    seo: {
      // PDF to PDF/A Converter — Archival PDFs
      title: 'محوّل PDF إلى PDF/A — ملفات PDF للأرشفة',
      // Convert a PDF to PDF/A-2b through the configured Gotenberg service. Verify the result against your archive or filing requirements before submitting it.
      description:
        'حوّل ملف PDF إلى صيغة PDF/A-2b عبر خدمة Gotenberg المُعدّة. تحقق من النتيجة وفق متطلبات الأرشيف أو الإيداع لديك قبل تقديمها.',
      // Convert PDF to PDF/A
      h1: 'تحويل PDF إلى PDF/A',
      // Create a PDF that targets the PDF/A-2b archival format using Gotenberg. This tool uses a fixed conformance level; check the output against the requirements of the archive or service receiving it.
      intro:
        'أنشئ ملف PDF يستهدف صيغة الأرشفة PDF/A-2b باستخدام Gotenberg. تستخدم هذه الأداة مستوى توافق ثابتًا؛ تحقق من المخرجات وفق متطلبات الأرشيف أو الجهة التي ستستلمها.',
    },
    howTo: [
      // Upload your PDF.
      'ارفع ملف PDF.',
      // Select Convert & Download to target PDF/A-2b.
      'اختر «تحويل وتنزيل» لاستهداف PDF/A-2b.',
      // Validate the downloaded PDF against your archival requirements.
      'تحقق من صحة ملف PDF الذي نزّلته وفق متطلبات الأرشفة لديك.',
    ],
    benefits: [
      {
        // PDF/A-2b target
        title: 'استهداف PDF/A-2b',
        // The conversion service is configured for PDF/A-2b. PDF NOVA does not independently certify the output against the standard.
        body: 'خدمة التحويل مُعدّة لـ PDF/A-2b. ولا يصدر PDF NOVA شهادة مستقلة تثبت مطابقة المخرجات للمعيار.',
      },
      {
        // Secure cloud processing
        title: 'معالجة سحابية آمنة',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'ترسل هذه الأداة ملفك إلى خدمة تحويل مُعدّة. لا يحتفظ PDF NOVA بسجل للمستندات؛ ولدى المزوّد المحدد شروطه الخاصة للتعامل مع البيانات والاحتفاظ بها.',
      },
    ],
    faqs: [
      {
        // Is it safe to upload my document?
        q: 'هل رفع مستندي آمن؟',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'يُرسَل ملفك إلى مزوّد التحويل المُعدّ لإنتاج النتيجة. لا يحفظ PDF NOVA الملفات المرفوعة في قاعدة بيانات للمستندات أو في سجلات التطبيق. تزيل خدمة التحويل المحلية التابعة له الملفات المؤقتة بعد كل طلب؛ وللمزوّدين الخارجيين شروطهم الخاصة للاحتفاظ بالبيانات.',
      },
      {
        // Can I choose another PDF/A level?
        q: 'هل يمكنني اختيار مستوى PDF/A آخر؟',
        // This tool currently targets PDF/A-2b only. Check the receiving archive or service for its required level; PDF/A-1b and PDF/A-3b are not selectable here.
        a: 'تستهدف هذه الأداة حاليًا PDF/A-2b فقط. تحقق من المستوى الذي يطلبه الأرشيف أو الجهة المستلمة؛ ولا يمكن اختيار PDF/A-1b وPDF/A-3b هنا.',
      },
    ],
  },
  'ocr-pdf': {
    // OCR PDF
    name: 'OCR لملف PDF',
    // Recognise text in scanned PDFs and images — English, French, Arabic, Spanish, German, Italian.
    summary:
      'تعرّف على النص في ملفات PDF والصور الممسوحة ضوئيًا — الإنجليزية والفرنسية والعربية والإسبانية والألمانية والإيطالية.',
    // Recognise Text
    cta: 'التعرف على النص',
    seo: {
      // OCR PDF — Recognise Text in Scans & Images
      title: 'OCR لملف PDF — التعرف على النص في المسوحات والصور',
      // Free OCR in your browser: recognise text in scans and photos in English, French, Arabic, Spanish, German and Italian. Get a searchable PDF or text — no upload.
      description:
        'OCR مجاني في متصفحك: تعرّف على النص بالإنجليزية والفرنسية والعربية والإسبانية والألمانية والإيطالية. احصل على PDF قابل للبحث أو نص عادي — دون رفع.',
      // OCR PDF — Recognise Text in Scans
      h1: 'OCR لملف PDF — التعرف على النص في المسوحات الضوئية',
      // Scanned documents are just pictures of text. OCR (optical character recognition) reads the words and adds an invisible text layer, so you can search, select and copy text — or export it as plain text. Recognition runs on your device.
      intro:
        'المستندات الممسوحة ضوئيًا ليست سوى صور للنص. يقرأ OCR (التعرف الضوئي على الحروف) الكلمات ويضيف طبقة نص غير مرئية، لتتمكن من البحث في النص وتحديده ونسخه — أو تصديره كنص عادي. يتم التعرف على جهازك.',
    },
    howTo: [
      // Open a scanned PDF, or photos/scans of pages (JPG, PNG, WebP).
      'افتح ملف PDF ممسوحًا ضوئيًا، أو صورًا/مسوحات للصفحات (JPG أو PNG أو WebP).',
      // Choose the document language(s) — up to three.
      'اختر لغة (أو لغات) المستند — حتى ثلاث لغات.',
      // Run OCR, check the confidence per page, then download the searchable PDF or the text.
      'شغّل OCR، وتحقق من درجة الثقة لكل صفحة، ثم نزّل ملف PDF القابل للبحث أو النص.',
    ],
    benefits: [
      {
        // Searchable PDFs
        title: 'ملفات PDF قابلة للبحث',
        // Each page keeps its original look; an invisible text layer is added on top, so the PDF becomes searchable and copyable.
        body: 'تحتفظ كل صفحة بمظهرها الأصلي؛ وتُضاف فوقها طبقة نص غير مرئية، فيصبح ملف PDF قابلًا للبحث والنسخ.',
      },
      {
        // Six languages
        title: 'ست لغات',
        // English, French, Arabic, Spanish, German and Italian, including accents and right-to-left Arabic.
        body: 'الإنجليزية والفرنسية والعربية والإسبانية والألمانية والإيطالية، بما في ذلك العلامات المميزة (اللكنات) والعربية المكتوبة من اليمين إلى اليسار.',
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
        // How accurate is OCR?
        q: 'ما مدى دقة OCR؟',
        // Clean, upright scans at 300 DPI usually recognise very accurately. Low-resolution photos, handwriting, skewed or sideways pages and decorative fonts reduce accuracy — words with low confidence are highlighted so you can check them.
        a: 'تُعرَف المسوحات النظيفة المستقيمة بدقة 300 DPI عادةً بدقة عالية جدًا. وتقلل الصور منخفضة الدقة والكتابة اليدوية والصفحات المائلة أو الجانبية والخطوط الزخرفية من الدقة — وتُميَّز الكلمات منخفضة الثقة لتتمكن من فحصها.',
      },
      {
        // Why is the first run slower?
        q: 'لماذا يكون التشغيل الأول أبطأ؟',
        // The recognition engine and the language model (1–3 MB per language) are downloaded once, then cached by your browser.
        a: 'يتم تنزيل محرك التعرف ونموذج اللغة (1–3 MB لكل لغة) مرة واحدة، ثم يخزّنهما المتصفح مؤقتًا.',
      },
    ],
  },
  'searchable-pdf': {
    // Make PDF Searchable
    name: 'جعل ملف PDF قابلًا للبحث',
    // Add a hidden text layer to scanned PDFs so you can search, select and copy text.
    summary: 'أضف طبقة نص مخفية إلى ملفات PDF الممسوحة ضوئيًا لتتمكن من البحث في النص وتحديده ونسخه.',
    // Make Searchable
    cta: 'جعله قابلًا للبحث',
    seo: {
      // Make PDF Searchable — Add a Text Layer to Scans
      title: 'جعل PDF قابلًا للبحث — إضافة طبقة نص إلى المسوحات',
      // Turn scanned PDFs into searchable PDFs. OCR adds an invisible text layer so you can find words, select and copy text. Free, private, runs in your browser.
      description:
        'حوّل ملفات PDF الممسوحة ضوئيًا إلى ملفات قابلة للبحث. يضيف OCR طبقة نص غير مرئية لتعثر على الكلمات وتحدد النص وتنسخه. مجانًا وبخصوصية، ويعمل داخل متصفحك.',
      // Make a Scanned PDF Searchable
      h1: 'جعل ملف PDF الممسوح ضوئيًا قابلًا للبحث',
      // Ctrl+F finds nothing in a scanned PDF because the pages are images. This tool recognises the text and adds it as an invisible layer exactly over the words, so search, selection and copy work while the pages look unchanged.
      intro:
        'لا يعثر Ctrl+F على شيء في ملف PDF ممسوح ضوئيًا لأن الصفحات صور. تتعرف هذه الأداة على النص وتضيفه كطبقة غير مرئية فوق الكلمات تمامًا، فتعمل ميزات البحث والتحديد والنسخ بينما تبدو الصفحات دون تغيير.',
    },
    howTo: [
      // Open the scanned PDF.
      'افتح ملف PDF الممسوح ضوئيًا.',
      // Pick the document language(s) and keep “Skip pages with text” to leave digital pages untouched.
      'اختر لغة (أو لغات) المستند وأبقِ خيار «تخطي الصفحات التي تحتوي على نص» لإبقاء الصفحات الرقمية دون مساس.',
      // Run OCR and download the searchable PDF.
      'شغّل OCR ونزّل ملف PDF القابل للبحث.',
    ],
    benefits: [
      {
        // Looks exactly the same
        title: 'يبدو مطابقًا تمامًا',
        // The original page content is kept; only an invisible text layer is added.
        body: 'يُحتفظ بمحتوى الصفحة الأصلي؛ وتُضاف فقط طبقة نص غير مرئية.',
      },
      {
        // Skips digital pages
        title: 'يتخطى الصفحات الرقمية',
        // Pages that already contain real text are detected and left as they are.
        body: 'تُكتشف الصفحات التي تحتوي بالفعل على نص حقيقي وتُترك كما هي.',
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
        // Will the file get much bigger?
        q: 'هل سيصبح الملف أكبر بكثير؟',
        // Only slightly: the text layer is a few kilobytes per page. The page images are not re-encoded.
        a: 'قليلًا فقط: فطبقة النص بضعة كيلوبايتات لكل صفحة. ولا يُعاد ترميز صور الصفحات.',
      },
    ],
  },
  'scan-to-pdf': {
    // Scan to PDF
    name: 'مسح ضوئي إلى PDF',
    // Turn photos of documents into straight, clean, scanner-quality PDFs.
    summary: 'حوّل صور المستندات إلى ملفات PDF مستقيمة ونظيفة بجودة الماسح الضوئي.',
    // Scan Document
    cta: 'مسح المستند ضوئيًا',
    seo: {
      // Scan to PDF Online — Turn Photos into Scanned PDFs
      title: 'مسح ضوئي إلى PDF عبر الإنترنت — حوّل الصور إلى PDF',
      // Free online document scanner. Upload a photo or use your camera: the page is found, straightened, cleaned of shadows and saved as a PDF. Nothing is uploaded.
      description:
        'ماسح مستندات مجاني عبر الإنترنت. ارفع صورة أو استخدم كاميرتك: تُكتشف الصفحة وتُسوّى وتُزال ظلالها وتُحفظ بصيغة PDF. لا يُرفع أي شيء.',
      // Scan Photos to PDF — Online Document Scanner
      h1: 'مسح الصور ضوئيًا إلى PDF — ماسح مستندات عبر الإنترنت',
      // Upload a photo of a document or take one with your camera. PDF NOVA finds the page, even on a dark desk or patterned cloth, removes the desk around it, corrects the perspective, evens out shadows and yellow light, and saves a clean PDF — in your browser, without installing an app.
      intro:
        'ارفع صورة لمستند أو التقطها بالكاميرا. يعثر PDF NOVA على الصفحة، حتى على مكتب داكن أو قماش مزخرف، ويزيل ما حولها ويصحّح المنظور ويخفف الظلال والإضاءة الصفراء ويحفظ ملف PDF نظيفًا، في متصفحك ودون تثبيت أي تطبيق.',
    },
    howTo: [
      // Upload one or more photos of your pages, or take them with your camera.
      'ارفع صورة أو أكثر لصفحاتك، أو التقطها بكاميرتك.',
      // Check the automatic crop — drag a corner if needed, especially when the tool asks you to — read any note about the photo, and pick a filter.
      'راجع القص التلقائي (اسحب زاوية عند الحاجة، خصوصًا حين تطلب الأداة ذلك)، واقرأ أي ملاحظة عن الصورة، ثم اختر مرشحًا.',
      // Download one PDF with all pages, searchable if you turn on text recognition.
      'نزّل ملف PDF واحدًا يضم كل الصفحات، ويكون قابلًا للبحث إذا فعّلت التعرّف على النص.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Finds and flattens the page
        title: 'يجد الصفحة ويسوّيها',
        // The four corners are detected, the background is cropped away and the perspective is corrected, so a page photographed at an angle comes out rectangular.
        body: 'تُكتشف الزوايا الأربع ويُقتص الخلفية ويُصحَّح المنظور، فتظهر الصفحة المصوّرة بزاوية مائلة مستطيلة الشكل.',
      },
      {
        // Clean, readable scans
        title: 'مسح نظيف وواضح',
        // Shadows, uneven light and yellow tint are evened out. Filters for colour, grayscale, black and white and receipts keep signatures and stamps.
        body: 'تُوازَن الظلال والإضاءة غير المتساوية والصبغة الصفراء. وتحافظ مرشحات الألوان والتدرج الرمادي والأبيض والأسود والإيصالات على التوقيعات والأختام.',
      },
      {
        // Tells you when a photo falls short
        title: 'يخبرك عندما لا تكفي الصورة',
        // If a reflection, a black shadow or blur has made part of the page unreadable in the photo, the scanner says so instead of inventing the text, and asks you to check the corners when it is not sure of the page outline.
        body: 'إذا جعل انعكاس أو ظل أسود أو ضبابية جزءًا من الصفحة غير مقروء في الصورة، يخبرك الماسح بذلك بدل اختلاق النص، ويطلب منك مراجعة الزوايا حين لا يكون متأكدًا من حدود الصفحة.',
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
        // Do I need a scanner or an app?
        q: 'هل أحتاج إلى ماسح ضوئي أو تطبيق؟',
        // No. A phone, tablet or laptop with a browser is enough: upload a photo or use the camera. Nothing is installed.
        a: 'لا. يكفي هاتف أو جهاز لوحي أو حاسوب محمول مزوّد بمتصفح: ارفع صورة أو استخدم الكاميرا. لا يُثبَّت أي شيء.',
      },
      {
        // How is this different from Image to PDF?
        q: 'ما الفرق بينها وبين أداة صورة إلى PDF؟',
        // Image to PDF places pictures on pages as they are. Scan to PDF processes a photo of a document: it finds the page, crops away the surroundings, corrects the perspective and cleans the paper, so the result looks scanned.
        a: 'تضع أداة صورة إلى PDF الصور في الصفحات كما هي. أما مسح ضوئي إلى PDF فتعالج صورة المستند: تجد الصفحة وتقتصّ ما حولها وتصحّح المنظور وتنظّف الورق، فتبدو النتيجة كأنها ممسوحة ضوئيًا.',
      },
      {
        // What if the page is not detected correctly?
        q: 'ماذا لو لم تُكتشف الصفحة بشكل صحيح؟',
        // When the edges are hard to see — white paper on a white table, or a page partly outside the photo — the tool asks you to check the corners. Drag them into place with the magnifier; you can always go back to the automatic result.
        a: 'عندما يصعب رؤية الحواف — كورقة بيضاء على طاولة بيضاء، أو صفحة خارج الصورة جزئيًا — تطلب منك الأداة التحقق من الزوايا. اسحبها إلى مكانها بمساعدة المكبّر، ويمكنك العودة إلى النتيجة التلقائية في أي وقت.',
      },
      {
        // Can it remove every shadow?
        q: 'هل يمكنها إزالة كل الظلال؟',
        // Soft and deep shadows, uneven lighting and colour casts are evened out. A reflection that burnt out part of the page, a black shadow or an out-of-focus photo can lose text in the photo itself: the scanner tells you instead of inventing it, so retake the photo in even light.
        a: 'تُوازَن الظلال الخفيفة والعميقة والإضاءة غير المتساوية وانحرافات اللون. أما الانعكاس الذي أحرق جزءًا من الصفحة أو الظل الأسود أو الصورة غير الواضحة فقد يفقد النص في الصورة نفسها: يخبرك الماسح بذلك بدل اختلاقه، فأعد التقاط الصورة في إضاءة متساوية.',
      },
      {
        // Does it work on a dark desk, patterned cloth or a folded sheet?
        q: 'هل يعمل على مكتب داكن أو قماش مزخرف أو ورقة مطوية؟',
        // Yes. The page is found on dark desks and on patterned cloth, and a folded sheet works. A curled page is flattened with straight edges.
        a: 'نعم. يُعثر على الصفحة على المكاتب الداكنة والأقمشة المزخرفة، وتعمل الورقة المطوية. تُسطَّح الصفحة المتموجة بحواف مستقيمة.',
      },
      {
        // What if my photo has glare?
        q: 'ماذا لو كان في صورتي انعكاس للضوء؟',
        // If a reflection burnt out part of the page, the scanner tells you that the photo itself has lost that text, instead of inventing it. Retake the photo from a slightly different angle or in even light.
        a: 'إذا أحرق انعكاس جزءًا من الصفحة، يخبرك الماسح أن الصورة نفسها فقدت ذلك النص بدل اختلاقه. أعد التقاط الصورة من زاوية مختلفة قليلًا أو في إضاءة متساوية.',
      },
      {
        // Why did my cream paper turn white?
        q: 'لماذا تحوّل ورقي بلون الكريم إلى الأبيض؟',
        // In Auto, cream or tinted paper turns white. Choose Enhanced colour to keep the paper colour.
        a: 'في وضع «تلقائي» يتحول الورق الكريمي أو الملوّن إلى الأبيض. اختر «ألوان محسّنة» للاحتفاظ بلون الورق.',
      },
      {
        // Can I make the PDF searchable?
        q: 'هل يمكنني جعل ملف PDF قابلًا للبحث؟',
        // Yes. Turn on Searchable PDF and choose the language. Text recognition runs on your device and adds an invisible text layer in English, French, Spanish, German, Italian or Arabic. Recognition is not perfect, especially for handwriting.
        a: 'نعم. فعّل «قابل للبحث» واختر اللغة. يعمل التعرّف على النص على جهازك ويضيف طبقة نص غير مرئية بالإنجليزية أو الفرنسية أو الإسبانية أو الألمانية أو الإيطالية أو العربية. والتعرّف ليس دقيقًا تمامًا، خاصة في الخط اليدوي.',
      },
      {
        // Which photos work best?
        q: 'ما أفضل الصور لهذه الأداة؟',
        // The whole page in the frame, on a surface darker than the paper, in even light, with the camera roughly above the page. JPG, PNG and WebP are accepted; HEIC opens in browsers that can decode it, such as Safari.
        a: 'صفحة كاملة داخل الإطار، على سطح أغمق من الورق، في إضاءة متساوية، والكاميرا فوق الصفحة تقريبًا. تُقبل صور JPG وPNG وWebP، وتُفتح صور HEIC في المتصفحات القادرة على فك ترميزها مثل Safari.',
      },
    ],
  },
};

export default tools;
