import type { ToolDictionary } from '@/i18n/tools';

/**
 * ar: tool text for the "sign-forms" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/sign-forms.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'fill-pdf-form': {
    // Fill PDF Form
    name: 'تعبئة نموذج PDF',
    // Complete fillable PDF forms: text fields, checkboxes and dropdowns.
    summary: 'أكمل نماذج PDF القابلة للتعبئة: الحقول النصية ومربعات الاختيار والقوائم المنسدلة.',
    // Fill Form
    cta: 'تعبئة النموذج',
    seo: {
      // Fill PDF Forms Online — Free & Private
      title: 'تعبئة نماذج PDF عبر الإنترنت — مجانًا وبخصوصية',
      // Fill in PDF forms online: type into text fields, tick checkboxes and choose options, then save or flatten the completed form. No printing required.
      description:
        'عبّئ نماذج PDF عبر الإنترنت: اكتب في الحقول النصية، وحدّد مربعات الاختيار، واختر الخيارات، ثم احفظ النموذج المكتمل أو سطّحه. دون الحاجة إلى الطباعة.',
      // Fill PDF Forms Online
      h1: 'تعبئة نماذج PDF عبر الإنترنت',
      // Complete application forms, tax forms and contracts without printing. Interactive fields are detected automatically; type your answers and download the completed PDF.
      intro:
        'أكمل نماذج الطلبات والنماذج الضريبية والعقود دون طباعة. يتم اكتشاف الحقول التفاعلية تلقائيًا؛ اكتب إجاباتك ونزّل ملف PDF المكتمل.',
    },
    howTo: [
      // Open a fillable PDF form.
      'افتح نموذج PDF قابلًا للتعبئة.',
      // Fill in the detected text fields, checkboxes, radio buttons and dropdowns.
      'املأ الحقول النصية ومربعات الاختيار وأزرار الاختيار والقوائم المنسدلة التي تم اكتشافها.',
      // Download the completed form — optionally flattened so it cannot be changed.
      'نزّل النموذج المكتمل — مع إمكانية تسطيحه كي لا يمكن تغييره.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Optional flattening
        title: 'تسطيح اختياري',
        // Flatten the form to turn your answers into regular page content that recipients cannot edit.
        body: 'سطّح النموذج لتحويل إجاباتك إلى محتوى عادي في الصفحة لا يستطيع المستلمون تعديله.',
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
        // What if my PDF has no fillable fields?
        q: 'ماذا لو لم يحتوِ ملف PDF لديّ على حقول قابلة للتعبئة؟',
        // Use Edit PDF to type text, add check marks and sign anywhere on the page.
        a: 'استخدم أداة تحرير ملف PDF لكتابة النص وإضافة علامات الاختيار والتوقيع في أي مكان على الصفحة.',
      },
      {
        // Which forms are supported?
        q: 'ما النماذج المدعومة؟',
        // Standard interactive (AcroForm) PDF forms: text fields, checkboxes, radio buttons, dropdowns and lists. Dynamic XFA-only forms need Adobe Acrobat or Reader. Answers are written with a Latin font, so other scripts are not supported yet.
        a: 'نماذج PDF التفاعلية القياسية (AcroForm): الحقول النصية ومربعات الاختيار وأزرار الاختيار والقوائم المنسدلة والقوائم. أما النماذج الديناميكية المعتمدة على XFA فقط فتحتاج إلى Adobe Acrobat أو Reader. تُكتب الإجابات بخط لاتيني، لذا فأنظمة الكتابة الأخرى غير مدعومة بعد.',
      },
    ],
  },
  'sign-pdf': {
    // Sign PDF
    name: 'توقيع ملف PDF',
    // Draw, type or upload your signature and place it on the PDF.
    summary: 'ارسم توقيعك أو اكتبه أو ارفعه وضعه على ملف PDF.',
    // Sign Document
    cta: 'توقيع المستند',
    seo: {
      // Sign PDF Online — Add Your Signature Free
      title: 'توقيع PDF عبر الإنترنت — أضف توقيعك مجانًا',
      // Sign PDF documents online. Draw, type or upload a signature, place it anywhere on the page, add the date, and download the signed PDF.
      description:
        'وقّع مستندات PDF عبر الإنترنت. ارسم توقيعًا أو اكتبه أو ارفعه، وضعه في أي مكان على الصفحة، وأضف التاريخ، ثم نزّل ملف PDF الموقَّع.',
      // Sign a PDF Online
      h1: 'توقيع ملف PDF عبر الإنترنت',
      // Sign contracts, forms and letters without printing and scanning. Create your signature by drawing, typing or uploading an image, then drag it into place on the page.
      intro:
        'وقّع العقود والنماذج والخطابات دون طباعة ومسح ضوئي. أنشئ توقيعك بالرسم أو الكتابة أو رفع صورة، ثم اسحبه إلى موضعه على الصفحة.',
    },
    howTo: [
      // Open the PDF you need to sign.
      'افتح ملف PDF الذي تريد توقيعه.',
      // Create your signature — draw it, type it or upload an image.
      'أنشئ توقيعك — ارسمه أو اكتبه أو ارفع صورة.',
      // Place and resize it on the page, add a date if needed and download the signed PDF.
      'ضعه على الصفحة وغيّر حجمه، وأضف تاريخًا عند الحاجة، ثم نزّل ملف PDF الموقَّع.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Draw, type or upload
        title: 'ارسم أو اكتب أو ارفع',
        // Use a mouse, trackpad, stylus or finger — or type your name in a handwriting style.
        body: 'استخدم الفأرة أو لوحة اللمس أو القلم أو إصبعك — أو اكتب اسمك بنمط خط اليد.',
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
        // Is an electronic signature legally binding?
        q: 'هل التوقيع الإلكتروني ملزم قانونيًا؟',
        // In many jurisdictions (including under the US ESIGN Act and the EU eIDAS regulation) simple electronic signatures are legally valid for most agreements. Some documents require advanced or qualified signatures — check the requirements for your document.
        a: 'في كثير من الاختصاصات القضائية (ومنها بموجب قانون ESIGN الأمريكي ولائحة eIDAS الأوروبية) تكون التوقيعات الإلكترونية البسيطة صالحة قانونيًا لمعظم الاتفاقيات. وتتطلب بعض المستندات توقيعات متقدمة أو مؤهَّلة — تحقق من متطلبات مستندك.',
      },
      {
        // What is the difference between a signature image and a digital signature?
        q: 'ما الفرق بين صورة التوقيع والتوقيع الرقمي؟',
        // A signature image shows your signature on the page — that is what this tool adds. A cryptographic digital signature additionally proves the document has not changed since signing; certificate-based signing is not available yet.
        a: 'تعرض صورة التوقيع توقيعك على الصفحة — وهذا ما تضيفه هذه الأداة. أما التوقيع الرقمي التشفيري فيثبت فوق ذلك أن المستند لم يتغير منذ توقيعه؛ والتوقيع المعتمد على الشهادات غير متاح بعد.',
      },
    ],
  },
  'pdf-form-builder': {
    // PDF Form Builder
    name: 'منشئ نماذج PDF',
    // Add fillable text fields, checkboxes and dropdowns to any PDF.
    summary: 'أضف حقولًا نصية قابلة للتعبئة ومربعات اختيار وقوائم منسدلة إلى أي ملف PDF.',
    // Build Form
    cta: 'إنشاء النموذج',
    seo: {
      // Create Fillable PDF Forms — Form Builder
      title: 'إنشاء نماذج PDF قابلة للتعبئة — منشئ النماذج',
      // Turn any PDF into a fillable form. Add text fields, checkboxes, radio buttons and dropdowns, then share a form anyone can complete.
      description:
        'حوّل أي ملف PDF إلى نموذج قابل للتعبئة. أضف حقولًا نصية ومربعات اختيار وأزرار اختيار وقوائم منسدلة، ثم شارك نموذجًا يستطيع أي شخص إكماله.',
      // Create a Fillable PDF Form
      h1: 'إنشاء نموذج PDF قابل للتعبئة',
      // Convert a flat PDF into an interactive form. Drag fields onto the page, name them, set required fields and defaults, and download a standard AcroForm that works in readers that support AcroForms.
      intro:
        'حوّل ملف PDF ثابتًا إلى نموذج تفاعلي. اسحب الحقول إلى الصفحة، وسمِّها، وحدّد الحقول المطلوبة والقيم الافتراضية، ثم نزّل نموذج AcroForm قياسيًا يعمل في القارئات التي تدعم AcroForms.',
    },
    howTo: [
      // Open the PDF you want to turn into a form.
      'افتح ملف PDF الذي تريد تحويله إلى نموذج.',
      // Drag text fields, checkboxes, radio groups and dropdowns onto the page.
      'اسحب الحقول النصية ومربعات الاختيار ومجموعات أزرار الاختيار والقوائم المنسدلة إلى الصفحة.',
      // Configure each field and download the fillable PDF.
      'اضبط إعدادات كل حقل ونزّل ملف PDF القابل للتعبئة.',
    ],
    benefits: [
      {
        // Standard AcroForms
        title: 'نماذج AcroForm قياسية',
        // Fields are standard PDF form fields, compatible with Acrobat, Preview, browsers and mobile PDF apps.
        body: 'الحقول هي حقول نماذج PDF قياسية، متوافقة مع Acrobat وPreview والمتصفحات وتطبيقات PDF على الجوال.',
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
        // Can recipients fill the form without special software?
        q: 'هل يستطيع المستلمون تعبئة النموذج دون برنامج خاص؟',
        // Yes. Any modern PDF reader, including the one built into web browsers, can fill standard PDF forms.
        a: 'نعم. يستطيع أي قارئ PDF حديث، بما في ذلك القارئ المدمج في متصفحات الويب، تعبئة نماذج PDF القياسية.',
      },
    ],
  },
};

export default tools;
