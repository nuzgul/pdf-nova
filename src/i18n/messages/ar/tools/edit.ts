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
      // Free Online PDF Editor — Edit PDF, Add Text & Sign
      title: 'محرر PDF عبر الإنترنت — تعليقات ونصوص وتوقيع',
      // Edit PDF files online for free: change text, move or replace images, clean up scans, add shapes and signatures. Runs in your browser, nothing to install.
      description:
        'حرّر ملفات PDF مجانًا عبر الإنترنت: غيّر النص، وانقل الصور أو استبدلها، ونظّف المسح الضوئي، وأضف الأشكال والتواقيع. في المتصفح ودون تثبيت.',
      // Online PDF Editor
      h1: 'محرر PDF عبر الإنترنت',
      // Open a PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, and move, replace or delete the pictures already on the page, even on scans. Then download the edited PDF — all on your device.
      intro:
        'افتح ملف PDF في مساحة تحرير بمستوى برامج سطح المكتب. أضف مربعات النص والصور والأشكال والتظليلات والتعليقات والروابط والتواقيع، وانقلها وغيّر حجمها، وانقل الصور الموجودة أصلًا في الصفحة أو استبدلها أو احذفها، حتى في المستندات الممسوحة ضوئيًا. ثم نزّل ملف PDF المعدَّل، كل ذلك على جهازك.',
    },
    howTo: [
      // Open a PDF in the editor.
      'افتح ملف PDF في المحرر.',
      // Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.
      'اختر أداة من شريط الأدوات — نص أو تمييز أو رسم أو شكل أو صورة أو توقيع — ثم انقر على الصفحة.',
      // To change a picture already in the PDF, click it with Select & Move, then move, resize, replace or delete it. On a scanned page, the click takes the picture off the page first.
      'لتغيير صورة موجودة أصلًا في ملف PDF، انقر عليها بأداة «تحديد ونقل» ثم انقلها أو غيّر حجمها أو استبدلها أو احذفها. في الصفحة الممسوحة ضوئيًا، تفصل النقرة الصورة عن الصفحة أولًا.',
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
        // Works on scans and pictures
        title: 'يعمل مع المسح الضوئي والصور',
        // Click a picture already in the PDF to move, resize, replace or delete it. On a scanned page, Whiteout rebuilds the paper from the paper around the area instead of leaving a white box, and ruled lines that cross it are kept.
        body: 'انقر على صورة موجودة أصلًا في ملف PDF لنقلها أو تغيير حجمها أو استبدالها أو حذفها. في الصفحة الممسوحة ضوئيًا، تعيد أداة «تغطية بيضاء» بناء الورق من الورق المحيط بالمنطقة بدل ترك مربع أبيض، وتبقى الخطوط المسطّرة التي تعبر المنطقة.',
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
      {
        // Can I move or replace an image in a PDF?
        q: 'هل يمكنني نقل صورة في ملف PDF أو استبدالها؟',
        // Yes. With Select & Move, click one of the page’s own images, then move, resize, replace or delete it. A moved image is saved as the same image, not compressed again. On a scanned page, clicking a photo, logo or stamp takes it off the page so you can do the same.
        a: 'نعم. باستخدام «تحديد ونقل»، انقر على إحدى صور الصفحة ثم انقلها أو غيّر حجمها أو استبدلها أو احذفها. تُحفظ الصورة المنقولة كما هي نفسها دون ضغط جديد. في الصفحة الممسوحة ضوئيًا، تفصل النقرة على صورة فوتوغرافية أو شعار أو ختم العنصر عن الصفحة لتفعل الشيء نفسه.',
      },
      {
        // Can I remove something from a scanned PDF?
        q: 'هل يمكنني إزالة شيء من ملف PDF ممسوح ضوئيًا؟',
        // Yes. Whiteout clears an area and rebuilds the paper from the paper around it, with no white box, and ruled lines that cross the area are kept. Changes on a scan are drawn over the scan and the original stays in the file underneath, so this is not a redaction: use Redact PDF to remove content for good. Text recognition can misread, so check what you change.
        a: 'نعم. تمسح أداة «تغطية بيضاء» منطقة وتعيد بناء الورق من الورق المحيط بها دون مربع أبيض، وتبقى الخطوط المسطّرة التي تعبر المنطقة. تُرسم التغييرات على المسح الضوئي فوقه ويبقى الأصل في الملف تحته، لذا فهذا ليس تنقيحًا: استخدم «تنقيح ملف PDF» لإزالة المحتوى نهائيًا. قد يخطئ التعرف على النص، فراجع ما تغيّره.',
      },
      {
        // What if the PDF’s font lacks a letter I type?
        q: 'ماذا لو كان خط ملف PDF يفتقر إلى حرف أكتبه؟',
        // A close look-alike font is used. In desktop Chrome and Edge you can let the editor use the same font from your computer instead: choose “Use this computer’s fonts” and allow the permission the browser asks for.
        a: 'يُستخدم خط شبيه جدًا. في Chrome وEdge على سطح المكتب يمكنك جعل المحرر يستخدم الخط نفسه من جهازك بدلًا من ذلك: اختر «استخدام خطوط هذا الكمبيوتر» واسمح بالإذن الذي يطلبه المتصفح.',
      },
      {
        // Is PDF Editor free?
        q: 'هل محرر PDF مجاني؟',
        // Yes. PDF Editor is free to use without an account and does not add a watermark to your file.
        a: 'نعم. محرر PDF مجاني للاستخدام دون حساب ولا يضيف أي علامة مائية إلى ملفك.',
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
      // Fix typos and update dates, names and prices in a PDF, scans included. Edit a whole paragraph, move it, add text, adjust font and colour. Runs in your browser.
      description:
        'صحّح الأخطاء الإملائية وحدّث التواريخ والأسماء والأسعار في ملف PDF، بما في ذلك الممسوح ضوئيًا. حرّر فقرة كاملة وانقلها وأضف نصًا واضبط الخط واللون. في المتصفح.',
      // Edit PDF Text
      h1: 'تحرير نص ملف PDF',
      // Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font. Scanned pages work too: the editor reads them on your device.
      intro:
        'صحّح خطأً إملائيًا أو حدّث سعرًا أو غيّر اسمًا. انقر على أي نص لتحرير فقرته كاملة، أو اسحبه إلى مكان آخر: يحتفظ المحرر بالحجم واللون وفواصل الأسطر الأصلية ويستخدم أقرب خط متاح. الصفحات الممسوحة ضوئيًا مدعومة أيضًا: يقرؤها المحرر على جهازك.',
    },
    howTo: [
      // Open the PDF you need to change.
      'افتح ملف PDF الذي تريد تغييره.',
      // With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.
      'مع تحديد «تحرير النص»، انقر على نص لتحرير فقرته، أو اسحبه لنقله؛ واضبط الخط والحجم واللون في لوحة الخصائص.',
      // On a scan, click a line of text to change it, or click a picture to take it off the page and move, replace or delete it.
      'في المسح الضوئي، انقر على سطر نصي لتغييره، أو على صورة لفصلها عن الصفحة ونقلها أو استبدالها أو حذفها.',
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
        // Works on scanned pages too
        title: 'يعمل مع الصفحات الممسوحة ضوئيًا أيضًا',
        // On a scan, click a line to change it, click a picture to move or replace it, or use Whiteout to clear an area: the paper is rebuilt from the paper around it, so there is no white box.
        body: 'في المسح الضوئي، انقر على سطر لتغييره، أو على صورة لنقلها أو استبدالها، أو استخدم «تغطية بيضاء» لمسح منطقة: يُعاد بناء الورق من الورق المحيط بها، فلا يظهر مربع أبيض.',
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
        // Most PDFs, yes. PDFs created from text (for example exported from Word) have paragraphs you can edit or move. On a scanned page, the editor reads the lines on your device (OCR): click a line to change it, and the new words are drawn to look like the scan while the words you leave alone keep their own pixels. The old words stay in the picture underneath, and OCR can misread, so check the line you change. Text converted to shapes (outlines) cannot be edited as text.
        a: 'معظمها نعم. ملفات PDF المنشأة من نص (مثل المصدّرة من Word) تحتوي على فقرات يمكنك تحريرها أو نقلها. في الصفحة الممسوحة ضوئيًا، يقرأ المحرر الأسطر على جهازك (OCR): انقر على سطر لتغييره، فتُرسم الكلمات الجديدة لتشبه المسح الضوئي وتحتفظ الكلمات التي لا تلمسها بنقاطها الأصلية. تبقى الكلمات القديمة في الصورة أسفلها، وقد يخطئ OCR، لذا تحقق من السطر الذي تغيّره. النص المحوّل إلى أشكال (مخططات) لا يمكن تحريره كنص.',
      },
      {
        // Is the old text removed?
        q: 'هل يُزال النص القديم؟',
        // Usually yes: when you save, the original text of a paragraph you replaced is removed from the page content, so it can no longer be selected, searched or extracted. Text the editor cannot rewrite safely (inside a shared page object, text that also clips the page, or fonts it cannot read) is covered in the page colour instead and stays in the file underneath — the editor says “Covered, original kept underneath” before you save. Use Redact PDF when content must be removed permanently from images too.
        a: 'عادةً نعم: عند الحفظ يُزال النص الأصلي للفقرة التي استبدلتها من محتوى الصفحة، فلا يمكن بعد ذلك تحديده أو البحث فيه أو استخراجه. أما النص الذي لا يستطيع المحرر إعادة كتابته بأمان (داخل عنصر صفحة مشترك، أو نص يعمل أيضًا كقناع اقتصاص للصفحة، أو خطوط لا يستطيع قراءتها) فيُغطّى بلون الصفحة بدلًا من ذلك ويبقى في الملف تحته — ويعرض المحرر عبارة «Covered, original kept underneath» (أي: مغطّى، والأصل محفوظ تحته) قبل الحفظ. استخدم أداة تنقيح ملف PDF عندما يجب إزالة المحتوى نهائيًا من الصور أيضًا.',
      },
      {
        // Can I edit text inside a scanned picture on a normal page?
        q: 'هل يمكنني تحرير النص داخل صورة ممسوحة ضوئيًا في صفحة عادية؟',
        // Yes. On a page that has real text and a scanned picture, click the text inside the picture: the editor reads it on your device, and you then edit it like the text of a scan. It can misread, so check the line you change.
        a: 'نعم. في صفحة تحتوي على نص حقيقي وصورة ممسوحة ضوئيًا، انقر على النص داخل الصورة: يقرؤه المحرر على جهازك ثم تحرّره كما تحرّر نص مسح ضوئي. قد يخطئ في القراءة، فراجع السطر الذي تغيّره.',
      },
      {
        // Can I move or remove a picture in a scanned PDF?
        q: 'هل يمكنني نقل صورة في ملف PDF ممسوح ضوئيًا أو إزالتها؟',
        // Yes. Click a photo, logo or stamp on a scanned page and it comes off the page, so you can move it, resize it, replace it with another picture or delete it. In a text-based PDF, click one of the page’s images with Select & Move for the same choices; a moved image is saved as the same image, not compressed again.
        a: 'نعم. انقر على صورة فوتوغرافية أو شعار أو ختم في صفحة ممسوحة ضوئيًا فينفصل عن الصفحة، ويمكنك نقله أو تغيير حجمه أو استبداله بصورة أخرى أو حذفه. في ملف PDF نصي، انقر على إحدى صور الصفحة بأداة «تحديد ونقل» لتحصل على الخيارات نفسها؛ وتُحفظ الصورة المنقولة كما هي نفسها دون ضغط جديد.',
      },
      {
        // Is the original removed when I change a scan?
        q: 'هل يُزال الأصل عندما أغيّر مسحًا ضوئيًا؟',
        // No. Changes on a scan are drawn over the scan, and the original stays in the file underneath, so this is not a redaction. Use Redact PDF when content must be removed for good.
        a: 'لا. تُرسم التغييرات على المسح الضوئي فوقه ويبقى الأصل في الملف تحته، لذا فهذا ليس تنقيحًا. استخدم «تنقيح ملف PDF» عندما يجب إزالة المحتوى نهائيًا.',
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
  'add-header-footer': {
    // Add Header & Footer
    name: 'إضافة رأس وتذييل',
    // Add headers and footers with text, page numbers, dates or a logo.
    summary: 'أضف رؤوسًا وتذييلات تتضمن نصًا أو أرقام صفحات أو تواريخ أو شعارًا.',
    // Add Header & Footer
    cta: 'إضافة رأس وتذييل',
    seo: {
      // Add Header and Footer to PDF — Free & Private
      title: 'إضافة رأس وتذييل إلى PDF — مجانًا وبخصوصية',
      // Add headers and footers to a PDF: text, page numbers, title, date, file name or a logo in six positions. Skip the first page or pick a page range. Free.
      description:
        'أضف رأسًا وتذييلًا إلى ملف PDF: نص أو أرقام صفحات أو عنوان أو تاريخ أو اسم الملف أو شعار في ستة مواضع. تخطَّ الصفحة الأولى أو اختر نطاق صفحات. مجانًا.',
      // Add a Header and Footer to a PDF
      h1: 'إضافة رأس وتذييل إلى ملف PDF',
      // Put a title, company name, confidentiality notice, date or logo at the top or bottom of every page. Choose left, centre or right, a different first page, and which pages get it.
      intro:
        'ضع عنوانًا أو اسم شركة أو تنبيه سرية أو تاريخًا أو شعارًا أعلى كل صفحة أو أسفلها. اختر اليسار أو الوسط أو اليمين، وصفحة أولى مختلفة، والصفحات التي تحصل عليه.',
    },
    howTo: [
      // Open the PDF you want to add a header or footer to.
      'افتح ملف PDF الذي تريد إضافة رأس أو تذييل إليه.',
      // Fill the header and footer zones with text, page numbers, the date or a logo, or start from a preset.
      'املأ مناطق الرأس والتذييل بنص أو أرقام الصفحات أو التاريخ أو شعار، أو ابدأ من قالب جاهز.',
      // Select “Apply header & footer” and download the result.
      'اختر «تطبيق الرأس والتذييل» ونزّل النتيجة.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Six zones, full control
        title: 'ست مناطق وتحكم كامل',
        // Left, centre and right in the header and footer, each with its own text, font, size and colour, plus a different first page and page ranges.
        body: 'اليسار والوسط واليمين في الرأس والتذييل، لكل منها نصه وخطه وحجمه ولونه، إضافة إلى صفحة أولى مختلفة ونطاقات صفحات.',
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
        // Is Add Header & Footer free?
        q: 'هل أداة إضافة رأس وتذييل مجانية؟',
        // Yes. Add Header & Footer is free to use without an account and does not add a watermark to your file.
        a: 'نعم. أداة إضافة رأس وتذييل مجانية دون حساب ولا تضيف أي علامة مائية إلى ملفك.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'هل يتم رفع ملفاتي إلى أي مكان؟',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'لا. تعمل هذه الأداة بالكامل داخل متصفح الويب باستخدام JavaScript وWeb Workers. يُقرأ الملف من جهازك ويُعالَج في الذاكرة ويُحفَظ على جهازك مرة أخرى.',
      },
      {
        // Can I leave the cover page without a header?
        q: 'هل يمكنني ترك صفحة الغلاف بلا رأس؟',
        // Yes. Turn on a different first page and leave its zones empty, or choose a page range so only some pages get the header and footer.
        a: 'نعم. فعّل صفحة أولى مختلفة واترك مناطقها فارغة، أو اختر نطاق صفحات حتى تحصل بعض الصفحات فقط على الرأس والتذييل.',
      },
    ],
  },
};

export default tools;
