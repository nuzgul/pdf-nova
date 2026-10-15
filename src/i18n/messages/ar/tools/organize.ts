import type { ToolDictionary } from '@/i18n/tools';

/**
 * ar: tool text for the "organize" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/organize.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'merge-pdf': {
    // Merge PDF
    name: 'دمج ملفات PDF',
    // Combine multiple PDFs into a single document in the order you choose.
    summary: 'اجمع عدة ملفات PDF في مستند واحد بالترتيب الذي تختاره.',
    // Merge Files
    cta: 'دمج الملفات',
    seo: {
      // Merge PDF Files Online — Free & Private
      title: 'دمج ملفات PDF عبر الإنترنت — مجانًا وبخصوصية',
      // Combine multiple PDF files into one document in seconds. Reorder files, pick page ranges and merge in your browser — no upload, no sign-up, no watermark.
      description:
        'ادمج عدة ملفات PDF في مستند واحد خلال ثوانٍ. أعد ترتيب الملفات وحدّد نطاقات الصفحات وادمجها داخل متصفحك — دون رفع ودون تسجيل ودون علامة مائية.',
      // Merge PDF Files Online
      h1: 'دمج ملفات PDF عبر الإنترنت',
      // Combine contracts, reports, scans and receipts into one tidy PDF. Drop in your files, drag them into the right order, choose which pages to include and download a single merged document.
      intro:
        'اجمع العقود والتقارير والمستندات الممسوحة ضوئيًا والإيصالات في ملف PDF واحد منظم. أفلت ملفاتك، واسحبها إلى الترتيب الصحيح، واختر الصفحات التي تريد تضمينها، ثم نزّل مستندًا واحدًا مدمجًا.',
    },
    howTo: [
      // Add two or more PDF files, or drop them onto the page.
      'أضف ملفَّي PDF أو أكثر، أو أفلتها على الصفحة.',
      // Drag the files into the order you want. Optionally limit each file to a page range such as 1-3, 5.
      'اسحب الملفات إلى الترتيب الذي تريده. ويمكنك اختياريًا قصر كل ملف على نطاق صفحات مثل 1-3, 5.',
      // Select “Merge PDF” and download the combined file.
      'اختر «دمج ملفات PDF» ونزّل الملف المدمج.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Pick exactly which pages
        title: 'اختر الصفحات بدقة',
        // Use page ranges per file to leave out cover sheets, blank backs or appendices without a separate split step.
        body: 'استخدم نطاقات الصفحات لكل ملف لاستبعاد أوراق الغلاف أو الأوجه الخلفية الفارغة أو الملاحق دون خطوة تقسيم منفصلة.',
      },
      {
        // Keeps pages intact
        title: 'يحافظ على الصفحات سليمة',
        // Pages are copied as-is, so text stays selectable and vector graphics stay sharp. Nothing is re-rendered or re-compressed.
        body: 'تُنسخ الصفحات كما هي، فيبقى النص قابلًا للتحديد وتبقى الرسومات المتجهة حادة. لا يُعاد عرض أي شيء أو ضغطه من جديد.',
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
        // Is Merge PDF free?
        q: 'هل أداة دمج ملفات PDF مجانية؟',
        // Yes. Merge PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة دمج ملفات PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // How many PDFs can I merge at once?
        q: 'كم عدد ملفات PDF التي يمكنني دمجها دفعة واحدة؟',
        // There is no fixed limit. Because merging happens in your browser, the practical limit is your device memory — dozens of typical documents merge in a few seconds.
        a: 'لا يوجد حد ثابت. ولأن الدمج يتم داخل متصفحك، فإن الحد العملي هو ذاكرة جهازك — إذ يمكن دمج عشرات المستندات المعتادة في بضع ثوانٍ.',
      },
      {
        // Can I merge only some pages of each PDF?
        q: 'هل يمكنني دمج بعض صفحات كل ملف PDF فقط؟',
        // Yes. Enter a page range for any file (for example 1-4, 7, 10-12) and only those pages are added to the merged document.
        a: 'نعم. أدخل نطاق صفحات لأي ملف (مثل 1-4, 7, 10-12) وستُضاف تلك الصفحات وحدها إلى المستند المدمج.',
      },
      {
        // Will merging reduce the quality of my PDFs?
        q: 'هل يقلل الدمج من جودة ملفات PDF؟',
        // No. Pages are copied without re-rendering, so text, images and fonts are preserved exactly as they were.
        a: 'لا. تُنسخ الصفحات دون إعادة عرض، فتبقى النصوص والصور والخطوط كما كانت تمامًا.',
      },
    ],
  },
  'split-pdf': {
    // Split PDF
    name: 'تقسيم ملف PDF',
    // Extract page ranges or split every page into its own PDF.
    summary: 'استخرج نطاقات من الصفحات أو قسّم كل صفحة إلى ملف PDF مستقل.',
    // Split Pages
    cta: 'تقسيم الصفحات',
    seo: {
      // Split PDF — Separate Pages Online for Free
      title: 'تقسيم PDF — افصل الصفحات عبر الإنترنت مجانًا',
      // Split a PDF into multiple files by page range, into fixed-size chunks or into single pages. Runs in your browser, so your document is never uploaded.
      description:
        'قسّم ملف PDF إلى عدة ملفات حسب نطاق الصفحات، أو إلى أجزاء ثابتة الحجم، أو إلى صفحات منفردة. يعمل في متصفحك، لذا لا يتم رفع مستندك أبدًا.',
      // Split PDF Online
      h1: 'تقسيم ملف PDF عبر الإنترنت',
      // Break a large PDF into smaller documents. Split by custom page ranges, into equal chunks, or burst every page into its own file — then download the parts individually or as a ZIP.
      intro:
        'قسّم ملف PDF كبيرًا إلى مستندات أصغر. قسّمه حسب نطاقات صفحات مخصصة، أو إلى أجزاء متساوية، أو افصل كل صفحة في ملف مستقل — ثم نزّل الأجزاء كلًّا على حدة أو بصيغة ZIP.',
    },
    howTo: [
      // Choose the PDF you want to split.
      'اختر ملف PDF الذي تريد تقسيمه.',
      // Pick a strategy: custom ranges (e.g. 1-5, 8, 12-24), every N pages, or one file per page.
      'اختر أسلوب التقسيم: نطاقات مخصصة (مثل 1-5, 8, 12-24)، أو كل N صفحة، أو ملف واحد لكل صفحة.',
      // Select “Split PDF” and download the resulting files or a ZIP archive.
      'اختر «تقسيم ملف PDF» ونزّل الملفات الناتجة أو أرشيف ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Flexible split modes
        title: 'أوضاع تقسيم مرنة',
        // Custom ranges, fixed-size chunks, odd/even pages or single pages — covering the common ways people need to break up a document.
        body: 'نطاقات مخصصة، أو أجزاء ثابتة الحجم، أو الصفحات الفردية/الزوجية، أو كل صفحة على حدة — بما يغطي الطرق الشائعة لتقسيم المستند.',
      },
      {
        // One-click ZIP download
        title: 'تنزيل ZIP بنقرة واحدة',
        // When a split produces several files, download them together as a single ZIP archive with clear file names.
        body: 'عندما ينتج التقسيم عدة ملفات، نزّلها معًا في أرشيف ZIP واحد بأسماء ملفات واضحة.',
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
        // Is Split PDF free?
        q: 'هل أداة تقسيم ملف PDF مجانية؟',
        // Yes. Split PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة تقسيم ملف PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // How do I write page ranges?
        q: 'كيف أكتب نطاقات الصفحات؟',
        // Separate ranges with commas. Use a hyphen for a range: “1-3, 5, 9-12” creates three files containing pages 1–3, page 5 and pages 9–12.
        a: 'افصل النطاقات بفواصل. استخدم الشرطة للدلالة على نطاق: يؤدي «1-3, 5, 9-12» إلى إنشاء ثلاثة ملفات تحتوي على الصفحات 1–3 والصفحة 5 والصفحات 9–12.',
      },
      {
        // Does splitting change the content of my pages?
        q: 'هل يغيّر التقسيم محتوى صفحاتي؟',
        // No. Pages are copied without modification, so text remains searchable and images keep their original quality.
        a: 'لا. تُنسخ الصفحات دون تعديل، فيبقى النص قابلًا للبحث وتحتفظ الصور بجودتها الأصلية.',
      },
    ],
  },
  'organize-pdf': {
    // Organize PDF
    name: 'تنظيم ملف PDF',
    // Reorder, rotate and delete pages with a visual thumbnail grid.
    summary: 'أعد ترتيب الصفحات وأدِرها واحذفها عبر شبكة مصغّرات مرئية.',
    // Organize Pages
    cta: 'تنظيم الصفحات',
    seo: {
      // Organize PDF Pages — Reorder, Rotate & Delete
      title: 'تنظيم صفحات PDF — إعادة ترتيب وتدوير وحذف',
      // Rearrange PDF pages by drag and drop, rotate sideways scans and remove pages you do not need. Visual page manager that runs privately in your browser.
      description:
        'أعد ترتيب صفحات PDF بالسحب والإفلات، وأدِر المسوحات الجانبية، واحذف الصفحات غير المطلوبة. مدير صفحات مرئي يعمل بخصوصية داخل متصفحك.',
      // Organize PDF Pages
      h1: 'تنظيم صفحات PDF',
      // See every page as a thumbnail, then drag pages into a new order, rotate the ones that are sideways and delete the ones you do not need. Save the result as a new PDF.
      intro:
        'شاهد كل صفحة كصورة مصغّرة، ثم اسحب الصفحات إلى ترتيب جديد، وأدِر الصفحات الجانبية، واحذف ما لا تحتاج إليه. احفظ النتيجة كملف PDF جديد.',
    },
    howTo: [
      // Open your PDF — every page appears as a thumbnail.
      'افتح ملف PDF — تظهر كل صفحة كصورة مصغّرة.',
      // Drag pages to reorder them, use the rotate buttons to fix orientation and remove any page you do not need.
      'اسحب الصفحات لإعادة ترتيبها، واستخدم أزرار التدوير لتصحيح الاتجاه، وأزل أي صفحة لا تحتاج إليها.',
      // Select “Save PDF” to download the reorganized document.
      'اختر «حفظ PDF» لتنزيل المستند بعد إعادة تنظيمه.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Visual page grid
        title: 'شبكة صفحات مرئية',
        // Work with real page previews instead of page numbers, so it is obvious what you are moving or deleting.
        body: 'اعمل بمعاينات حقيقية للصفحات بدلًا من أرقامها، ليكون واضحًا ما الذي تنقله أو تحذفه.',
      },
      {
        // Keyboard accessible
        title: 'قابل للاستخدام بلوحة المفاتيح',
        // Every action — move, rotate, delete — is available from the keyboard as well as by drag and drop.
        body: 'كل إجراء — النقل والتدوير والحذف — متاح من لوحة المفاتيح، إضافةً إلى السحب والإفلات.',
      },
    ],
    faqs: [
      {
        // Is Organize PDF free?
        q: 'هل أداة تنظيم ملف PDF مجانية؟',
        // Yes. Organize PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة تنظيم ملف PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Can I undo a change?
        q: 'هل يمكنني التراجع عن تغيير؟',
        // Yes. Nothing is written until you save, and you can reset the page order at any time before downloading.
        a: 'نعم. لا يُكتب أي شيء إلى أن تحفظ، ويمكنك إعادة تعيين ترتيب الصفحات في أي وقت قبل التنزيل.',
      },
    ],
  },
  'rotate-pdf': {
    // Rotate PDF
    name: 'تدوير ملف PDF',
    // Rotate all pages or individual pages by 90°, 180° or 270°.
    summary: 'أدِر جميع الصفحات أو صفحات محددة بزاوية 90° أو 180° أو 270°.',
    // Rotate Pages
    cta: 'تدوير الصفحات',
    seo: {
      // Rotate PDF Pages Online — Free & Permanent
      title: 'تدوير صفحات PDF عبر الإنترنت — مجانًا وبشكل دائم',
      // Rotate PDF pages permanently. Turn every page or just the sideways ones by 90° or 180°, preview the result and download — all in your browser.
      description:
        'أدِر صفحات PDF بشكل دائم. دوّر كل الصفحات أو الجانبية منها فقط بزاوية 90° أو 180°، وعاين النتيجة ونزّلها — كل ذلك داخل متصفحك.',
      // Rotate PDF Pages
      h1: 'تدوير صفحات PDF',
      // Fix sideways or upside-down scans for good. Rotate the whole document at once or click individual pages to turn them, then save a PDF that opens the right way up everywhere.
      intro:
        'أصلح المسوحات الجانبية أو المقلوبة رأسًا على عقب بشكل نهائي. أدِر المستند كله دفعة واحدة أو انقر على صفحات محددة لتدويرها، ثم احفظ ملف PDF يُفتح بالاتجاه الصحيح في كل مكان.',
    },
    howTo: [
      // Open the PDF with the pages you want to rotate.
      'افتح ملف PDF الذي يحتوي على الصفحات التي تريد تدويرها.',
      // Rotate all pages at once, or select individual pages and rotate them left or right.
      'أدِر جميع الصفحات دفعة واحدة، أو حدّد صفحات بعينها وأدِرها يسارًا أو يمينًا.',
      // Select “Save PDF” to download the corrected file.
      'اختر «حفظ PDF» لتنزيل الملف بعد تصحيحه.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Permanent rotation
        title: 'تدوير دائم',
        // The rotation is saved in the file itself, so the pages display correctly in every PDF reader and when printed.
        body: 'يُحفَظ التدوير في الملف نفسه، فتظهر الصفحات بشكل صحيح في كل قارئ PDF وعند الطباعة.',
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
        // Is Rotate PDF free?
        q: 'هل أداة تدوير ملف PDF مجانية؟',
        // Yes. Rotate PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة تدوير ملف PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Is the rotation permanent?
        q: 'هل التدوير دائم؟',
        // Yes. The page rotation is written into the PDF you download, unlike the temporary “rotate view” option in most readers.
        a: 'نعم. يُكتب تدوير الصفحة في ملف PDF الذي تنزّله، بخلاف خيار «تدوير العرض» المؤقت في معظم القارئات.',
      },
    ],
  },
  'delete-pdf-pages': {
    // Delete PDF Pages
    name: 'حذف صفحات PDF',
    // Remove unwanted pages from a PDF and save the rest.
    summary: 'أزل الصفحات غير المرغوب فيها من ملف PDF واحفظ الباقي.',
    // Delete Pages
    cta: 'حذف الصفحات',
    seo: {
      // Delete Pages from PDF — Remove Pages Online
      title: 'حذف صفحات من PDF — إزالة الصفحات عبر الإنترنت',
      // Remove pages from a PDF in a few clicks. Select the pages you do not need from thumbnails and download a clean copy. Private, free and no sign-up.
      description:
        'احذف صفحات من ملف PDF ببضع نقرات. حدّد الصفحات التي لا تحتاج إليها من المصغّرات ونزّل نسخة نظيفة. خصوصية تامة ومجانًا ودون تسجيل.',
      // Delete Pages from a PDF
      h1: 'حذف صفحات من ملف PDF',
      // Strip out cover sheets, blank pages, ads or confidential sections. Select pages visually from thumbnails and save a new PDF that contains only what you want to keep.
      intro:
        'احذف أوراق الغلاف والصفحات الفارغة والإعلانات أو الأقسام السرية. حدّد الصفحات بصريًا من المصغّرات واحفظ ملف PDF جديدًا لا يحتوي إلا على ما تريد الاحتفاظ به.',
    },
    howTo: [
      // Open the PDF you want to edit.
      'افتح ملف PDF الذي تريد تحريره.',
      // Click the pages you want to remove (or type a range like 2-4, 9).
      'انقر على الصفحات التي تريد إزالتها (أو اكتب نطاقًا مثل 2-4, 9).',
      // Select “Save PDF” to download the document without those pages.
      'اختر «حفظ PDF» لتنزيل المستند بدون تلك الصفحات.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // See before you delete
        title: 'شاهد قبل أن تحذف',
        // Thumbnails make it easy to confirm you are removing the right pages before anything is saved.
        body: 'تسهّل المصغّرات التأكد من أنك تزيل الصفحات الصحيحة قبل حفظ أي شيء.',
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
        // Is Delete PDF Pages free?
        q: 'هل أداة حذف صفحات PDF مجانية؟',
        // Yes. Delete PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة حذف صفحات PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Does deleting pages reduce the file size?
        q: 'هل يقلل حذف الصفحات حجم الملف؟',
        // Usually, yes. Resources that were only used by the deleted pages — such as their images — are dropped from the new file.
        a: 'عادةً نعم. تُستبعد من الملف الجديد الموارد التي كانت تستخدمها الصفحات المحذوفة وحدها — مثل صورها.',
      },
    ],
  },
  'extract-pdf-pages': {
    // Extract PDF Pages
    name: 'استخراج صفحات PDF',
    // Pull selected pages out of a PDF into a new document.
    summary: 'استخرج صفحات محددة من ملف PDF إلى مستند جديد.',
    // Extract Pages
    cta: 'استخراج الصفحات',
    seo: {
      // Extract Pages from PDF — Save Selected Pages
      title: 'استخراج صفحات من PDF — حفظ الصفحات المحددة',
      // Extract specific pages from a PDF into a new file. Choose pages by number or range and download instantly. Works offline in your browser, free.
      description:
        'استخرج صفحات محددة من ملف PDF إلى ملف جديد. اختر الصفحات بالرقم أو النطاق ونزّلها فورًا. يعمل دون اتصال بالإنترنت داخل متصفحك، مجانًا.',
      // Extract Pages from a PDF
      h1: 'استخراج صفحات من ملف PDF',
      // Need just a few pages from a long document? Choose the pages you want — for example 3, 7-9 — and save them as a new, smaller PDF while leaving the original untouched.
      intro:
        'هل تحتاج إلى بضع صفحات فقط من مستند طويل؟ اختر الصفحات التي تريدها — مثل 3, 7-9 — واحفظها كملف PDF جديد أصغر مع ترك الأصل دون مساس.',
    },
    howTo: [
      // Open the PDF that contains the pages you need.
      'افتح ملف PDF الذي يحتوي على الصفحات التي تحتاج إليها.',
      // Enter the pages to extract, such as 1-2, 6, 10-12, or select them from the thumbnails.
      'أدخل الصفحات المراد استخراجها، مثل 1-2, 6, 10-12، أو حدّدها من المصغّرات.',
      // Select “Extract pages” to download them as one new PDF.
      'اختر «استخراج الصفحات» لتنزيلها كملف PDF جديد واحد.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Original stays untouched
        title: 'يبقى الأصل دون مساس',
        // A new file is created with the selected pages; your source document is never modified.
        body: 'يُنشأ ملف جديد بالصفحات المحددة؛ ولا يتم تعديل مستندك المصدر أبدًا.',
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
        // Is Extract PDF Pages free?
        q: 'هل أداة استخراج صفحات PDF مجانية؟',
        // Yes. Extract PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة استخراج صفحات PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // What is the difference between extract and split?
        q: 'ما الفرق بين الاستخراج والتقسيم؟',
        // Extract saves the pages you choose into one new PDF. Split breaks a document into several files, for example one file per range or per page.
        a: 'يحفظ الاستخراج الصفحات التي تختارها في ملف PDF جديد واحد. أما التقسيم فيجزّئ المستند إلى عدة ملفات، مثل ملف لكل نطاق أو لكل صفحة.',
      },
    ],
  },
  'remove-blank-pages': {
    // Remove Blank Pages
    name: 'إزالة الصفحات الفارغة',
    // Detect and remove empty pages — ideal for duplex scans.
    summary: 'اكتشف الصفحات الفارغة وأزلها — مثالية للمسح الضوئي على الوجهين.',
    // Remove Blanks
    cta: 'إزالة الفارغة',
    seo: {
      // Remove Blank Pages from PDF Automatically
      title: 'إزالة الصفحات الفارغة من PDF تلقائيًا',
      // Automatically find and delete blank or nearly empty pages in scanned PDFs. Review detected pages, adjust sensitivity and download a clean file.
      description:
        'اعثر تلقائيًا على الصفحات الفارغة أو شبه الفارغة في ملفات PDF الممسوحة ضوئيًا واحذفها. راجِع الصفحات المكتشفة واضبط الحساسية ونزّل ملفًا نظيفًا.',
      // Remove Blank Pages from PDF
      h1: 'إزالة الصفحات الفارغة من ملف PDF',
      // Duplex scanners often capture empty backs of single-sided pages. This tool analyses every page, flags the blank ones for your review and removes them in one step.
      intro:
        'كثيرًا ما تلتقط الماسحات الضوئية ثنائية الوجه ظهور الصفحات الفارغة للأوراق ذات الوجه الواحد. تحلل هذه الأداة كل صفحة، وتضع علامة على الفارغة منها لمراجعتك، وتزيلها في خطوة واحدة.',
    },
    howTo: [
      // Open a scanned or exported PDF.
      'افتح ملف PDF ممسوحًا ضوئيًا أو مصدَّرًا.',
      // Review the pages flagged as blank and adjust the sensitivity if needed — you can keep or remove any page manually.
      'راجِع الصفحات المعلَّمة بأنها فارغة واضبط الحساسية عند الحاجة — ويمكنك إبقاء أي صفحة أو إزالتها يدويًا.',
      // Select “Remove blank pages” and download the cleaned PDF.
      'اختر «إزالة الصفحات الفارغة» ونزّل ملف PDF المنظَّف.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Adjustable sensitivity
        title: 'حساسية قابلة للضبط',
        // Pages with only scanner noise, faint bleed-through or a stray mark can still be detected by tuning the ink threshold.
        body: 'يمكن اكتشاف الصفحات التي لا تحتوي إلا على ضوضاء الماسح أو أثر خافت نافذ من الوجه الآخر أو علامة عابرة، وذلك بضبط عتبة الحبر.',
      },
      {
        // You stay in control
        title: 'تبقى متحكمًا',
        // Detected pages are shown for review first, so nothing important is removed by mistake.
        body: 'تُعرض الصفحات المكتشفة للمراجعة أولًا، فلا يُزال شيء مهم عن طريق الخطأ.',
      },
    ],
    faqs: [
      {
        // Is Remove Blank Pages free?
        q: 'هل أداة إزالة الصفحات الفارغة مجانية؟',
        // Yes. Remove Blank Pages is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة إزالة الصفحات الفارغة مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // How does blank page detection work?
        q: 'كيف يعمل اكتشاف الصفحات الفارغة؟',
        // Each page is rendered at low resolution in your browser and the share of non-white pixels is measured. Pages below the threshold you set are marked as blank.
        a: 'تُعرض كل صفحة بدقة منخفضة في متصفحك وتُقاس نسبة البكسلات غير البيضاء. وتُعلَّم الصفحات التي تقل عن العتبة التي تحددها بأنها فارغة.',
      },
    ],
  },
  'compress-pdf': {
    // Compress PDF
    name: 'ضغط ملف PDF',
    // Reduce PDF file size by optimising images and file structure.
    summary: 'قلّل حجم ملف PDF بتحسين الصور وبنية الملف.',
    // Reduce Size
    cta: 'تقليل الحجم',
    seo: {
      // Compress PDF — Reduce PDF File Size Online
      title: 'ضغط PDF — تقليل حجم ملف PDF عبر الإنترنت',
      // Make PDF files smaller for email and uploads. Choose a compression level, see the exact size saved and download — processed privately in your browser.
      description:
        'صغّر حجم ملفات PDF للبريد الإلكتروني والرفع. اختر مستوى الضغط وشاهد الحجم الدقيق الذي تم توفيره ونزّل الملف — تتم المعالجة بخصوصية داخل متصفحك.',
      // Compress PDF Files
      h1: 'ضغط ملفات PDF',
      // Shrink PDFs that are too large to email or upload. Images are resampled and recompressed and the file structure is optimised, while text stays sharp and selectable.
      intro:
        'صغّر ملفات PDF الكبيرة جدًا بحيث يتعذر إرسالها بالبريد الإلكتروني أو رفعها. يُعاد أخذ عينات الصور وضغطها وتُحسَّن بنية الملف، بينما يبقى النص حادًا وقابلًا للتحديد.',
    },
    howTo: [
      // Open the PDF you want to make smaller.
      'افتح ملف PDF الذي تريد تصغيره.',
      // Choose a compression level: high quality, balanced or maximum compression.
      'اختر مستوى الضغط: جودة عالية أو متوازن أو أقصى ضغط.',
      // Compare the before and after size and download the compressed PDF.
      'قارن الحجم قبل الضغط وبعده ونزّل ملف PDF المضغوط.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Smart image recompression
        title: 'إعادة ضغط ذكية للصور',
        // Large photos and scans are downsampled to a sensible resolution for the chosen level; text and vector graphics are left untouched.
        body: 'تُخفَّض دقة الصور الكبيرة والمسوحات الضوئية إلى دقة معقولة تناسب المستوى المختار؛ ويُترك النص والرسومات المتجهة دون مساس.',
      },
      {
        // Honest results
        title: 'نتائج صريحة',
        // You see the exact original and new size. If a file is already optimised, we tell you instead of producing a bigger file.
        body: 'ترى الحجم الأصلي والجديد بدقة. وإذا كان الملف محسَّنًا بالفعل، نخبرك بذلك بدلًا من إنتاج ملف أكبر.',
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
        // Is Compress PDF free?
        q: 'هل أداة ضغط ملف PDF مجانية؟',
        // Yes. Compress PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة ضغط ملف PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // How much smaller will my PDF get?
        q: 'ما مقدار تصغير حجم ملف PDF؟',
        // It depends on the content. Scanned and photo-heavy PDFs often shrink by 50–90%. Text-only PDFs are usually already compact and shrink less.
        a: 'يعتمد ذلك على المحتوى. غالبًا ما تنكمش ملفات PDF الممسوحة ضوئيًا أو الغنية بالصور بنسبة 50–90%. أما ملفات PDF النصية فقط فتكون مضغوطة غالبًا بالفعل وتنكمش بدرجة أقل.',
      },
      {
        // Will compression make text blurry?
        q: 'هل يجعل الضغط النص ضبابيًا؟',
        // No. Text and vector graphics are not rasterised or resampled — only embedded images are recompressed.
        a: 'لا. لا تُحوَّل النصوص والرسومات المتجهة إلى صور نقطية ولا يُعاد أخذ عيناتها — إنما تُضغط الصور المضمَّنة فقط من جديد.',
      },
    ],
  },
  'crop-pdf': {
    // Crop PDF
    name: 'اقتصاص ملف PDF',
    // Trim margins and white space from PDF pages.
    summary: 'قصّ الهوامش والمساحات البيضاء من صفحات PDF.',
    // Crop Pages
    cta: 'اقتصاص الصفحات',
    seo: {
      // Crop PDF — Trim Margins & White Space Online
      title: 'اقتصاص PDF — قصّ الهوامش والمساحات البيضاء',
      // Crop PDF pages to remove wide margins, printer marks or white space. Set margins visually or in millimetres and apply to all pages. Free and private.
      description:
        'اقتصّ صفحات PDF لإزالة الهوامش العريضة أو علامات الطباعة أو المساحات البيضاء. حدّد الهوامش بصريًا أو بالملّيمتر وطبّقها على كل الصفحات. مجانًا وبخصوصية.',
      // Crop PDF Pages
      h1: 'اقتصاص صفحات PDF',
      // Trim excess margins so documents read better on phones and tablets, or cut away printer marks and scanner edges. Preview the crop box on your pages before saving.
      intro:
        'قصّ الهوامش الزائدة لتسهل قراءة المستندات على الهواتف والأجهزة اللوحية، أو أزل علامات الطباعة وحواف الماسح الضوئي. عاين مربع الاقتصاص على صفحاتك قبل الحفظ.',
    },
    howTo: [
      // Open the PDF you want to crop.
      'افتح ملف PDF الذي تريد اقتصاصه.',
      // Set the top, bottom, left and right margins to trim, or drag the crop box on the preview.
      'حدّد الهوامش العلوية والسفلية واليسرى واليمنى المراد قصّها، أو اسحب مربع الاقتصاص على المعاينة.',
      // Apply to all pages or the current page, then download the cropped PDF.
      'طبّق على كل الصفحات أو على الصفحة الحالية، ثم نزّل ملف PDF المقتصّ.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Precise margins
        title: 'هوامش دقيقة',
        // Enter exact values in millimetres or points for consistent results across every page.
        body: 'أدخل قيمًا دقيقة بالملّيمتر أو بالنقاط للحصول على نتائج متسقة في كل صفحة.',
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
        // Is Crop PDF free?
        q: 'هل أداة اقتصاص ملف PDF مجانية؟',
        // Yes. Crop PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة اقتصاص ملف PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Does cropping delete the hidden content?
        q: 'هل يحذف الاقتصاص المحتوى المخفي؟',
        // Cropping sets the visible area of each page. Content outside the crop box is hidden in every PDF reader but not permanently erased — use Redact PDF to permanently remove sensitive content.
        a: 'يحدد الاقتصاص المنطقة المرئية من كل صفحة. يكون المحتوى الواقع خارج مربع الاقتصاص مخفيًا في كل قارئ PDF لكنه غير ممحو نهائيًا — استخدم أداة تنقيح ملف PDF لإزالة المحتوى الحساس نهائيًا.',
      },
    ],
  },
  'resize-pdf': {
    // Resize PDF Pages
    name: 'تغيير حجم صفحات PDF',
    // Change page size to A4, US Letter, Legal and more.
    summary: 'غيّر حجم الصفحة إلى A4 وUS Letter وLegal وغيرها.',
    // Resize Pages
    cta: 'تغيير حجم الصفحات',
    seo: {
      // Resize PDF Pages to A4, Letter or Legal
      title: 'تغيير حجم صفحات PDF إلى A4 أو Letter أو Legal',
      // Change the page size of a PDF to A4, US Letter, Legal, A3 or a custom size. Content is scaled to fit without distortion. Runs in your browser.
      description:
        'غيّر حجم صفحة ملف PDF إلى A4 أو US Letter أو Legal أو A3 أو حجم مخصص. يُحجَّم المحتوى ليناسب الصفحة دون تشويه. يعمل في متصفحك.',
      // Resize PDF Pages
      h1: 'تغيير حجم صفحات PDF',
      // Standardise documents with mixed page sizes, or convert between US Letter and A4 before printing. Each page is scaled proportionally and centred on the new page size.
      intro:
        'وحّد المستندات ذات أحجام الصفحات المختلطة، أو حوّل بين US Letter وA4 قبل الطباعة. تُحجَّم كل صفحة بنسبة متناسبة وتُوسَّط على حجم الصفحة الجديد.',
    },
    howTo: [
      // Open the PDF you want to resize.
      'افتح ملف PDF الذي تريد تغيير حجمه.',
      // Choose a target page size and orientation.
      'اختر حجم الصفحة المطلوب واتجاهها.',
      // Select “Resize PDF” and download the result.
      'اختر «تغيير حجم PDF» ونزّل النتيجة.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Scaled to fit
        title: 'تحجيم ليناسب الصفحة',
        // Content is scaled proportionally and centred, so nothing is stretched or cut off.
        body: 'يُحجَّم المحتوى بنسبة متناسبة ويُوسَّط، فلا يُمطّ شيء ولا يُقتطع.',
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
        // Is Resize PDF free?
        q: 'هل أداة تغيير حجم PDF مجانية؟',
        // Yes. Resize PDF is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة تغيير حجم PDF مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Will the text still be selectable?
        q: 'هل سيبقى النص قابلًا للتحديد؟',
        // Yes. Pages are scaled as vector content, so text stays sharp and selectable.
        a: 'نعم. تُحجَّم الصفحات كمحتوى متجه، فيبقى النص حادًا وقابلًا للتحديد.',
      },
    ],
  },
};

export default tools;
