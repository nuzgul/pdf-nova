import type { ToolDictionary } from '@/i18n/tools';

/**
 * ar: tool text for the "edit" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/edit.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-editor': {
    // PDF Editor
    name: 'محرر PDF',
    // Full workspace to annotate, add text, images, shapes and signatures.
    summary: 'مساحة عمل كاملة للتعليق التوضيحي وإضافة النصوص والصور والأشكال والتوقيعات.',
    // Open Editor
    cta: 'فتح المحرر',
    seo: {
      // Online PDF Editor — Annotate, Add Text & Sign
      title: 'محرر PDF عبر الإنترنت — تعليقات ونصوص وتوقيع',
      // A full PDF editor in your browser: add text, images, shapes, highlights, comments, links and signatures. Page thumbnails, zoom and undo — nothing to install.
      description:
        'محرر PDF كامل في متصفحك: أضف نصوصًا وصورًا وأشكالًا وتمييزًا وتعليقات وروابط وتوقيعات. مصغّرات للصفحات وتكبير وتراجع — دون تثبيت أي برنامج.',
      // Online PDF Editor
      h1: 'محرر PDF عبر الإنترنت',
      // Open any PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, then download the edited PDF — all on your device.
      intro:
        'افتح أي ملف PDF في مساحة تحرير بمستوى برامج سطح المكتب. أضف مربعات نص وصورًا وأشكالًا وتمييزًا وتعليقات وروابط وتوقيعات، وحرّكها وغيّر أحجامها، ثم نزّل ملف PDF المحرَّر — كل ذلك على جهازك.',
    },
    howTo: [
      // Open a PDF in the editor.
      'افتح ملف PDF في المحرر.',
      // Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.
      'اختر أداة من شريط الأدوات — نص أو تمييز أو رسم أو شكل أو صورة أو توقيع — ثم انقر على الصفحة.',
      // Export the edited PDF when you are done.
      'صدّر ملف PDF المحرَّر عند الانتهاء.',
    ],
    benefits: [
      {
        // Everything in one place
        title: 'كل شيء في مكان واحد',
        // Text, images, shapes, highlights, comments, links, whiteout and signatures share one workspace with undo/redo.
        body: 'النصوص والصور والأشكال والتمييز والتعليقات والروابط والتغطية بالأبيض والتوقيعات في مساحة عمل واحدة مع التراجع والإعادة.',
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
        // Do I need to install software?
        q: 'هل أحتاج إلى تثبيت برنامج؟',
        // No. The editor runs in modern browsers on Windows, macOS, Linux, ChromeOS, iPad and Android tablets.
        a: 'لا. يعمل المحرر في المتصفحات الحديثة على أنظمة Windows وmacOS وLinux وChromeOS وأجهزة iPad والأجهزة اللوحية العاملة بنظام Android.',
      },
      {
        // Can I edit the existing text in a PDF?
        q: 'هل يمكنني تحرير النص الموجود في ملف PDF؟',
        // Yes. Click text to edit its whole paragraph. Your new text uses the PDF’s own font when it has every character, else a matching or the closest available font (the editor says which). When you save, the original text is removed from the page; where that is not safe (for example text inside a shared page object) it is covered instead and stays in the file underneath, and the editor tells you so.
        a: 'نعم. انقر على نص لتحرير فقرته بالكامل. يستخدم نصك الجديد خط ملف PDF نفسه إذا كان يتضمن كل الأحرف، وإلا فخطًا مطابقًا أو أقرب خط متاح (ويذكر المحرر أيهما). عند الحفظ يُزال النص الأصلي من الصفحة؛ وحيثما لا يكون ذلك آمنًا (مثل النص داخل عنصر صفحة مشترك) يُغطَّى بدلًا من ذلك ويبقى في الملف تحته، ويخبرك المحرر بذلك.',
      },
    ],
  },
  'edit-pdf': {
    // Edit PDF Text
    name: 'تحرير نص ملف PDF',
    // Edit or move existing paragraphs, add new text, fix typos and update details.
    summary: 'حرّر الفقرات الحالية أو انقلها، وأضف نصًا جديدًا، وصحّح الأخطاء المطبعية، وحدّث التفاصيل.',
    // Launch Editor
    cta: 'فتح المحرر',
    seo: {
      // Edit PDF Text Online — Change Words & Fonts
      title: 'تحرير نص PDF عبر الإنترنت — غيّر الكلمات والخطوط',
      // Fix typos, update dates, names and prices in a PDF. Click text to edit the whole paragraph, drag it to move it, add new text, and adjust font, size and colour. Runs in your browser.
      description:
        'صحّح الأخطاء وحدّث التواريخ والأسماء والأسعار في PDF. انقر على النص لتحرير فقرته كاملة، واسحبه لنقله، وأضف نصًا، واضبط الخط والحجم واللون. يعمل في متصفحك.',
      // Edit PDF Text
      h1: 'تحرير نص ملف PDF',
      // Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font.
      intro:
        'صحّح خطأً مطبعيًا أو حدّث سعرًا أو غيّر اسمًا. انقر على أي نص لتحرير فقرته بالكامل، أو اسحبه إلى مكان آخر — يحتفظ المحرر بالحجم واللون وفواصل الأسطر الأصلية ويستخدم أقرب خط متاح.',
    },
    howTo: [
      // Open the PDF you need to change.
      'افتح ملف PDF الذي تريد تغييره.',
      // With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.
      'مع تحديد «تحرير النص»، انقر على نص لتحرير فقرته، أو اسحبه لنقله؛ واضبط الخط والحجم واللون في لوحة الخصائص.',
      // Save and download the updated PDF.
      'احفظ ملف PDF المحدَّث ونزّله.',
    ],
    benefits: [
      {
        // Edit whole paragraphs
        title: 'تحرير فقرات كاملة',
        // Paragraphs are detected on the page; click one to edit it in place with its size, colour and line breaks, or drag it to move it.
        body: 'يكتشف المحرر الفقرات في الصفحة؛ انقر على إحداها لتحريرها في موضعها بحجمها ولونها وفواصل أسطرها، أو اسحبها لنقلها.',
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
        // Can every PDF be edited?
        q: 'هل يمكن تحرير كل ملفات PDF؟',
        // PDFs created from text (for example exported from Word) have detectable paragraphs you can edit or move. Scanned PDFs contain images of text — run OCR first, or use whiteout and Add Text.
        a: 'تحتوي ملفات PDF المنشأة من نص (مثل المصدَّرة من Word) على فقرات يمكن اكتشافها وتحريرها أو نقلها. أما ملفات PDF الممسوحة ضوئيًا فتحتوي على صور للنص — شغّل OCR أولًا، أو استخدم التغطية بالأبيض وإضافة نص.',
      },
      {
        // Is the old text removed?
        q: 'هل يُزال النص القديم؟',
        // Usually yes: when you save, the original text of a paragraph you replaced is removed from the page content, so it can no longer be selected, searched or extracted. Text the editor cannot rewrite safely (inside a shared page object, text that also clips the page, or fonts it cannot read) is covered in the page colour instead and stays in the file underneath — the editor says “Covered, original kept underneath” before you save. Use Redact PDF when content must be removed permanently from images too.
        a: 'عادةً نعم: عند الحفظ يُزال النص الأصلي للفقرة التي استبدلتها من محتوى الصفحة، فلا يمكن بعد ذلك تحديده أو البحث فيه أو استخراجه. أما النص الذي لا يستطيع المحرر إعادة كتابته بأمان (داخل عنصر صفحة مشترك، أو نص يعمل أيضًا كقناع اقتصاص للصفحة، أو خطوط لا يستطيع قراءتها) فيُغطّى بلون الصفحة بدلًا من ذلك ويبقى في الملف تحته — ويعرض المحرر عبارة «Covered, original kept underneath» (أي: مغطّى، والأصل محفوظ تحته) قبل الحفظ. استخدم أداة تنقيح ملف PDF عندما يجب إزالة المحتوى نهائيًا من الصور أيضًا.',
      },
    ],
  },
  'annotate-pdf': {
    // Annotate PDF
    name: 'التعليق التوضيحي على PDF',
    // Highlight, comment, draw, add shapes, arrows and text on PDF pages.
    summary: 'ميّز النصوص وعلّق وارسم وأضف أشكالًا وأسهمًا ونصوصًا على صفحات PDF.',
    // Annotate
    cta: 'إضافة تعليقات',
    seo: {
      // Annotate PDF — Highlight, Comment & Draw
      title: 'التعليق التوضيحي على PDF — تمييز وتعليقات ورسم',
      // Highlight text, add sticky-note comments, draw freehand, and add arrows, shapes and text to PDFs. Comments are standard PDF annotations that open in any reader.
      description:
        'ميّز النصوص، وأضف تعليقات بملاحظات لاصقة، وارسم بحرية، وأضف أسهمًا وأشكالًا ونصوصًا إلى ملفات PDF. التعليقات توضيحية قياسية في PDF تُفتح في أي قارئ.',
      // Annotate PDF Online
      h1: 'التعليق التوضيحي على PDF عبر الإنترنت',
      // Review documents the way you would on paper: highlight key passages, leave comments, point things out with arrows and sketch notes in the margin.
      intro:
        'راجع المستندات كما تفعل على الورق: ميّز المقاطع المهمة، واترك تعليقات، وأشِر إلى النقاط بالأسهم، ودوّن ملاحظات بالرسم في الهامش.',
    },
    howTo: [
      // Open the PDF you want to review.
      'افتح ملف PDF الذي تريد مراجعته.',
      // Choose Highlight, Comment, Draw, Arrow or a shape, and mark up the page.
      'اختر «تمييز» أو «تعليق» أو «رسم» أو «سهم» أو شكلًا، ثم علّق على الصفحة.',
      // Download the annotated PDF to share it.
      'نزّل ملف PDF المُعلَّق عليه لمشاركته.',
    ],
    benefits: [
      {
        // Works in every reader
        title: 'يعمل في كل قارئ',
        // Comments are saved as standard PDF note annotations; highlights, drawings and shapes are drawn onto the page, so they look the same everywhere.
        body: 'تُحفظ التعليقات كتعليقات ملاحظات PDF قياسية؛ أما التمييز والرسومات والأشكال فتُرسم على الصفحة، لذا تظهر بالشكل نفسه في كل مكان.',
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
        // Can other people see my comments?
        q: 'هل يستطيع الآخرون رؤية تعليقاتي؟',
        // Yes. Everything you add is saved in the downloaded PDF, so anyone who opens it sees your highlights, drawings and comments.
        a: 'نعم. كل ما تضيفه يُحفظ في ملف PDF الذي تنزّله، لذا يرى أي شخص يفتحه التمييز والرسومات والتعليقات التي أضفتها.',
      },
    ],
  },
  'add-page-numbers': {
    // Add Page Numbers
    name: 'إضافة أرقام الصفحات',
    // Number pages and add headers or footers with custom formats.
    summary: 'رقّم الصفحات وأضف رؤوسًا أو تذييلات بصيغ مخصصة.',
    // Add Numbers
    cta: 'إضافة الأرقام',
    seo: {
      // Add Page Numbers to PDF — Headers & Footers
      title: 'إضافة أرقام الصفحات إلى PDF — رؤوس وتذييلات',
      // Insert page numbers into a PDF with your choice of position, format and starting number. Add header or footer text such as a title or date. Free.
      description:
        'أدرج أرقام الصفحات في ملف PDF مع اختيار الموضع والصيغة ورقم البداية. أضف نص رأس أو تذييل مثل العنوان أو التاريخ. مجانًا.',
      // Add Page Numbers to a PDF
      h1: 'إضافة أرقام الصفحات إلى ملف PDF',
      // Number pages for print, legal filings or reports. Choose where numbers appear, the format (1, Page 1, Page 1 of 10) and where numbering starts, and add optional header or footer text.
      intro:
        'رقّم الصفحات للطباعة أو الملفات القانونية أو التقارير. اختر موضع ظهور الأرقام، والصيغة (1 أو صفحة 1 أو صفحة 1 من 10)، ومكان بدء الترقيم، وأضف نص رأس أو تذييل اختياريًا.',
    },
    howTo: [
      // Open the PDF you want to number.
      'افتح ملف PDF الذي تريد ترقيمه.',
      // Choose the position, format, font size, margin and the page to start from.
      'اختر الموضع والصيغة وحجم الخط والهامش والصفحة التي يبدأ منها الترقيم.',
      // Select “Add page numbers” and download the result.
      'اختر «إضافة أرقام الصفحات» ونزّل النتيجة.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Flexible formats
        title: 'صيغ مرنة',
        // Use plain numbers, “Page X”, “Page X of Y” or your own pattern, and skip the cover page if you need to.
        body: 'استخدم أرقامًا عادية أو «صفحة X» أو «صفحة X من Y» أو نمطك الخاص، وتخطَّ صفحة الغلاف إن لزم.',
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
        // Is Add Page Numbers free?
        q: 'هل أداة إضافة أرقام الصفحات مجانية؟',
        // Yes. Add Page Numbers is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة إضافة أرقام الصفحات مجانية الاستخدام بدون حساب ولا تضيف علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Can I start numbering from a page other than 1?
        q: 'هل يمكنني بدء الترقيم من صفحة غير الأولى؟',
        // Yes. Choose the first page to number and the number to start counting from — useful when a document has a cover or table of contents.
        a: 'نعم. اختر أول صفحة تريد ترقيمها والرقم الذي يبدأ منه العد — وهذا مفيد عندما يتضمن المستند غلافًا أو جدول محتويات.',
      },
    ],
  },
};

export default tools;
