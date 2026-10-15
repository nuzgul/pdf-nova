import type { ToolDictionary } from '@/i18n/tools';

/**
 * ar: tool text for the "ai" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/ai.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'ask-pdf': {
    // Ask PDF
    name: 'اسأل ملف PDF',
    // Chat with your PDF and get answers with page citations.
    summary: 'تحدّث مع ملف PDF واحصل على إجابات مع استشهادات بأرقام الصفحات.',
    // Start Chat
    cta: 'بدء المحادثة',
    seo: {
      // Ask PDF — Chat with Your PDF Using AI
      title: 'اسأل ملف PDF — تحدّث مع ملفك بالذكاء الاصطناعي',
      // Ask questions about any PDF and get clear answers with page citations. Find clauses, figures and definitions in long documents in seconds.
      description:
        'اطرح أسئلة عن أي ملف PDF واحصل على إجابات واضحة مع استشهادات بأرقام الصفحات. اعثر على البنود والأرقام والتعريفات في المستندات الطويلة خلال ثوانٍ.',
      // Chat with Your PDF
      h1: 'تحدّث مع ملف PDF',
      // Ask a question in plain language — “What is the notice period?” or “Summarise section 4” — and get an answer grounded in your document, with links to the exact pages it came from.
      intro:
        'اطرح سؤالًا بلغة واضحة — مثل «ما مدة الإشعار؟» أو «لخّص القسم 4» — واحصل على إجابة مستندة إلى مستندك، مع روابط إلى الصفحات التي استُمدت منها بالضبط.',
    },
    howTo: [
      // Open a PDF.
      'افتح ملف PDF.',
      // Type a question about the document.
      'اكتب سؤالًا عن المستند.',
      // Read the answer and click a citation to jump to the source page.
      'اقرأ الإجابة وانقر على أحد الاستشهادات للانتقال إلى صفحة المصدر.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'إجابات مع استشهادات بأرقام الصفحات',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'تتيح لك مراجع الصفحات فتح المصدر المستشهَد به ومطابقة الإجابة مع مستندك. قد يرتكب الذكاء الاصطناعي أخطاء، لذا تحقق من التفاصيل المهمة.',
      },
      {
        // Your document stays yours
        title: 'يبقى مستندك ملكك',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'يُستخرَج النص في متصفحك ويُرسَل إلى Anthropic عبر PDF NOVA للرد على طلبك. لا يتم رفع ملف PDF الأصلي إلى خدمة الذكاء الاصطناعي.',
      },
      {
        // Faster than scrolling
        title: 'أسرع من التمرير',
        // Locate definitions, obligations, figures and dates across hundreds of pages without reading every one.
        body: 'حدّد التعريفات والالتزامات والأرقام والتواريخ عبر مئات الصفحات دون قراءة كل صفحة.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'ماذا يحدث لمستندي؟',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'يُرسَل نص ملف PDF واسم الملف وأسئلتك عبر PDF NOVA إلى Anthropic لإنشاء الرد. لا يحفظ PDF NOVA هذا المحتوى في قاعدة بيانات أو في سجلات التطبيق. ويتعامل المزوّد مع البيانات المرسَلة وفق شروطه الخاصة للاحتفاظ بالبيانات واستخدامها.',
      },
      {
        // Can the AI make mistakes?
        q: 'هل يمكن أن يخطئ الذكاء الاصطناعي؟',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'نعم. قد تكون مخرجات الذكاء الاصطناعي ناقصة أو خاطئة، ولهذا تتضمن الإجابات استشهادات بأرقام الصفحات. تحقق دائمًا من الحقائق المهمة بالرجوع إلى الصفحات المستشهَد بها.',
      },
      {
        // Does it work with scanned PDFs?
        q: 'هل يعمل مع ملفات PDF الممسوحة ضوئيًا؟',
        // The AI reads the text layer of the PDF. For scans, run OCR PDF first so the text is available.
        a: 'يقرأ الذكاء الاصطناعي طبقة النص في ملف PDF. وبالنسبة إلى الملفات الممسوحة ضوئيًا، شغّل أداة OCR لملف PDF أولًا ليتوفر النص.',
      },
    ],
  },
  'ask-multiple-pdfs': {
    // Ask Across PDFs
    name: 'اسأل عبر ملفات PDF',
    // Ask one question across several PDFs at once.
    summary: 'اطرح سؤالًا واحدًا على عدة ملفات PDF في آن واحد.',
    // Start Chat
    cta: 'بدء المحادثة',
    seo: {
      // Chat with Multiple PDFs — Cross-Document AI
      title: 'المحادثة مع عدة ملفات PDF — ذكاء اصطناعي عبر المستندات',
      // Ask questions across several PDFs at once. Compare contracts, papers or reports and get answers that cite the document and page for every claim.
      description:
        'اطرح أسئلة على عدة ملفات PDF في آن واحد. قارن العقود أو الأوراق البحثية أو التقارير واحصل على إجابات تذكر المستند والصفحة لكل عبارة.',
      // Ask Questions Across Multiple PDFs
      h1: 'اطرح أسئلة عبر عدة ملفات PDF',
      // Load a set of contracts, research papers or reports and ask one question across all of them. Answers name the document and page behind every statement.
      intro:
        'حمّل مجموعة من العقود أو الأوراق البحثية أو التقارير واطرح سؤالًا واحدًا على جميعها. تذكر الإجابات المستند والصفحة اللذين تستند إليهما كل عبارة.',
    },
    howTo: [
      // Add several PDFs.
      'أضف عدة ملفات PDF.',
      // Ask a question that spans the documents.
      'اطرح سؤالًا يشمل المستندات.',
      // Follow the citations to each source.
      'تتبّع الاستشهادات إلى كل مصدر.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'إجابات مع استشهادات بأرقام الصفحات',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'تتيح لك مراجع الصفحات فتح المصدر المستشهَد به ومطابقة الإجابة مع مستندك. قد يرتكب الذكاء الاصطناعي أخطاء، لذا تحقق من التفاصيل المهمة.',
      },
      {
        // Your document stays yours
        title: 'يبقى مستندك ملكك',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'يُستخرَج النص في متصفحك ويُرسَل إلى Anthropic عبر PDF NOVA للرد على طلبك. لا يتم رفع ملف PDF الأصلي إلى خدمة الذكاء الاصطناعي.',
      },
      {
        // Compare at a glance
        title: 'قارن بنظرة سريعة',
        // Ask how terms, results or figures differ between documents and get a side-by-side answer.
        body: 'اسأل عن الفروق في الشروط أو النتائج أو الأرقام بين المستندات واحصل على إجابة متقابلة.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'ماذا يحدث لمستندي؟',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'يُرسَل نص ملف PDF واسم الملف وأسئلتك عبر PDF NOVA إلى Anthropic لإنشاء الرد. لا يحفظ PDF NOVA هذا المحتوى في قاعدة بيانات أو في سجلات التطبيق. ويتعامل المزوّد مع البيانات المرسَلة وفق شروطه الخاصة للاحتفاظ بالبيانات واستخدامها.',
      },
      {
        // Can the AI make mistakes?
        q: 'هل يمكن أن يخطئ الذكاء الاصطناعي؟',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'نعم. قد تكون مخرجات الذكاء الاصطناعي ناقصة أو خاطئة، ولهذا تتضمن الإجابات استشهادات بأرقام الصفحات. تحقق دائمًا من الحقائق المهمة بالرجوع إلى الصفحات المستشهَد بها.',
      },
    ],
  },
  'summarize-pdf': {
    // Summarize PDF
    name: 'تلخيص ملف PDF',
    // Get an overview, key points, decisions and figures with page references.
    summary: 'احصل على نظرة عامة والنقاط الرئيسية والقرارات والأرقام مع مراجع الصفحات.',
    // Summarize File
    cta: 'تلخيص الملف',
    seo: {
      // Summarize PDF with AI — Overview & Key Points
      title: 'تلخيص PDF بالذكاء الاصطناعي — نظرة عامة ونقاط رئيسية',
      // Generate a PDF overview with key points, decisions and figures. Follow AI page references to verify the summary against your document.
      description:
        'أنشئ نظرة عامة على ملف PDF مع النقاط الرئيسية والقرارات والأرقام. تتبّع مراجع الصفحات التي يوفرها الذكاء الاصطناعي للتحقق من الملخص بمقارنته بمستندك.',
      // Summarize a PDF with AI
      h1: 'تلخيص ملف PDF بالذكاء الاصطناعي',
      // Get an overview of a report, paper or contract followed by key points, decisions and figures. Use the page references to check the generated summary against the source.
      intro:
        'احصل على نظرة عامة على تقرير أو ورقة بحثية أو عقد، تليها النقاط الرئيسية والقرارات والأرقام. استخدم مراجع الصفحات للتحقق من الملخص الناتج بمقارنته بالمصدر.',
    },
    howTo: [
      // Open a PDF with selectable text, or run OCR first.
      'افتح ملف PDF يحتوي على نص قابل للتحديد، أو شغّل OCR أولًا.',
      // Select Summarize.
      'اختر «تلخيص».',
      // Review the page references, then copy or download the summary as Markdown.
      'راجِع مراجع الصفحات، ثم انسخ الملخص أو نزّله بصيغة Markdown.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'إجابات مع استشهادات بأرقام الصفحات',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'تتيح لك مراجع الصفحات فتح المصدر المستشهَد به ومطابقة الإجابة مع مستندك. قد يرتكب الذكاء الاصطناعي أخطاء، لذا تحقق من التفاصيل المهمة.',
      },
      {
        // Your document stays yours
        title: 'يبقى مستندك ملكك',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'يُستخرَج النص في متصفحك ويُرسَل إلى Anthropic عبر PDF NOVA للرد على طلبك. لا يتم رفع ملف PDF الأصلي إلى خدمة الذكاء الاصطناعي.',
      },
      {
        // Overview and key details
        title: 'نظرة عامة وتفاصيل رئيسية',
        // The summary starts with a short overview, then lists key points, decisions and figures. Copy the result or download it as Markdown.
        body: 'يبدأ الملخص بنظرة عامة موجزة، ثم يسرد النقاط الرئيسية والقرارات والأرقام. انسخ النتيجة أو نزّلها بصيغة Markdown.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'ماذا يحدث لمستندي؟',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'يُرسَل نص ملف PDF واسم الملف وأسئلتك عبر PDF NOVA إلى Anthropic لإنشاء الرد. لا يحفظ PDF NOVA هذا المحتوى في قاعدة بيانات أو في سجلات التطبيق. ويتعامل المزوّد مع البيانات المرسَلة وفق شروطه الخاصة للاحتفاظ بالبيانات واستخدامها.',
      },
      {
        // Can the AI make mistakes?
        q: 'هل يمكن أن يخطئ الذكاء الاصطناعي؟',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'نعم. قد تكون مخرجات الذكاء الاصطناعي ناقصة أو خاطئة، ولهذا تتضمن الإجابات استشهادات بأرقام الصفحات. تحقق دائمًا من الحقائق المهمة بالرجوع إلى الصفحات المستشهَد بها.',
      },
      {
        // How long can the PDF be?
        q: 'ما الحد الأقصى لطول ملف PDF؟',
        // Each request accepts up to 1.2 million characters of extracted document text. Longer documents are rejected rather than shortened silently; split them into smaller parts first. Scans need OCR before summarization.
        a: 'يقبل كل طلب ما يصل إلى 1.2 مليون حرف من النص المستخرج من المستند. تُرفَض المستندات الأطول بدلًا من اقتطاعها بصمت؛ قسّمها إلى أجزاء أصغر أولًا. تحتاج الملفات الممسوحة ضوئيًا إلى OCR قبل التلخيص.',
      },
    ],
  },
  'translate-pdf': {
    // Translate PDF
    name: 'ترجمة ملف PDF',
    // Translate PDF text into 45 languages and compare side by side.
    summary: 'ترجم نص ملف PDF إلى 45 لغة وقارنه جنبًا إلى جنب.',
    // Translate Now
    cta: 'ترجم الآن',
    seo: {
      // Translate PDF — AI Document Translation
      title: 'ترجمة PDF — ترجمة المستندات بالذكاء الاصطناعي',
      // Translate the text of a PDF into 45 languages with AI. Review the original and the translation side by side, page by page, and download it as a Word document or text.
      description:
        'ترجم نص ملف PDF إلى 45 لغة بالذكاء الاصطناعي. راجِع الأصل والترجمة جنبًا إلى جنب صفحة بصفحة، ونزّلها كمستند Word أو كنص.',
      // Translate a PDF
      h1: 'ترجمة ملف PDF',
      // Translate contracts, manuals and research papers page by page. Headings, paragraphs and lists are kept, and you can read the original and the translation side by side before downloading it as Word or text.
      intro:
        'ترجم العقود والأدلة والأوراق البحثية صفحة بصفحة. تُحفَظ العناوين والفقرات والقوائم، ويمكنك قراءة الأصل والترجمة جنبًا إلى جنب قبل تنزيلها بصيغة Word أو كنص.',
    },
    howTo: [
      // Open a PDF with selectable text (run OCR PDF first for scans).
      'افتح ملف PDF يحتوي على نص قابل للتحديد (شغّل أداة OCR لملف PDF أولًا للملفات الممسوحة ضوئيًا).',
      // Choose the language to translate into, and which pages.
      'اختر اللغة التي تريد الترجمة إليها، والصفحات المطلوبة.',
      // Review the side-by-side translation and download it as Word or text.
      'راجِع الترجمة المعروضة جنبًا إلى جنب ونزّلها بصيغة Word أو كنص.',
    ],
    benefits: [
      {
        // Your document stays yours
        title: 'يبقى مستندك ملكك',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'يُستخرَج النص في متصفحك ويُرسَل إلى Anthropic عبر PDF NOVA للرد على طلبك. لا يتم رفع ملف PDF الأصلي إلى خدمة الذكاء الاصطناعي.',
      },
      {
        // Side-by-side review
        title: 'مراجعة جنبًا إلى جنب',
        // Each page shows the original and the translation next to each other, so you can check the meaning as you read.
        body: 'تعرض كل صفحة الأصل والترجمة جنبًا إلى جنب، لتتحقق من المعنى أثناء القراءة.',
      },
      {
        // 45 languages
        title: '45 لغة',
        // Translate into major world languages, including right-to-left scripts such as Arabic and Hebrew. The source language is detected automatically.
        body: 'ترجم إلى اللغات العالمية الرئيسية، بما في ذلك الكتابات من اليمين إلى اليسار مثل العربية والعبرية. يتم اكتشاف لغة المصدر تلقائيًا.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'ماذا يحدث لمستندي؟',
        // The text of your PDF is read in your browser and sent in parts through PDF NOVA to Anthropic to translate it; the file itself and its name are not sent. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'تُقرأ نصوص ملف PDF في متصفحك وتُرسَل على أجزاء عبر PDF NOVA إلى Anthropic لترجمتها؛ أما الملف نفسه واسمه فلا يُرسَلان. لا يحفظ PDF NOVA هذا المحتوى في قاعدة بيانات أو في سجلات التطبيق. ويتعامل المزوّد مع البيانات المرسَلة وفق شروطه الخاصة للاحتفاظ بالبيانات واستخدامها.',
      },
      {
        // Is the page layout kept?
        q: 'هل يُحتفظ بتخطيط الصفحة؟',
        // Headings, paragraphs and list items are kept and exported as a Word document or plain text. The original page layout, pictures and tables are not recreated.
        a: 'تُحفَظ العناوين والفقرات وعناصر القوائم وتُصدَّر كمستند Word أو كنص عادي. أما تخطيط الصفحة الأصلي والصور والجداول فلا يُعاد إنشاؤها.',
      },
      {
        // Is machine translation good enough for legal documents?
        q: 'هل الترجمة الآلية كافية للمستندات القانونية؟',
        // It is useful for understanding content, but important legal or medical documents should be reviewed by a qualified human translator.
        a: 'هي مفيدة لفهم المحتوى، لكن ينبغي أن يراجع مترجم بشري مؤهَّل المستندات القانونية أو الطبية المهمة.',
      },
    ],
  },
  'pdf-study-guide': {
    // AI Study Guide
    name: 'دليل دراسة بالذكاء الاصطناعي',
    // Create key concepts, definitions and review questions from a PDF.
    summary: 'أنشئ مفاهيم رئيسية وتعريفات وأسئلة مراجعة من ملف PDF.',
    // Start Studying
    cta: 'ابدأ الدراسة',
    seo: {
      // AI PDF Study Guide — Concepts & Review Questions
      title: 'دليل دراسة PDF بالذكاء الاصطناعي — مفاهيم وأسئلة مراجعة',
      // Create a study guide from PDF lecture notes or papers: key concepts, definitions and five review questions with answers and page references.
      description:
        'أنشئ دليل دراسة من ملاحظات المحاضرات أو الأوراق البحثية بصيغة PDF: مفاهيم رئيسية وتعريفات وخمسة أسئلة مراجعة مع إجاباتها ومراجع الصفحات.',
      // Create a Study Guide from a PDF
      h1: 'إنشاء دليل دراسة من ملف PDF',
      // Open lecture slides, a textbook chapter or a paper to generate key concepts, terms with definitions and five review questions with answers. Check the page references as you study.
      intro:
        'افتح شرائح محاضرة أو فصلًا من كتاب دراسي أو ورقة بحثية لإنشاء مفاهيم رئيسية ومصطلحات مع تعريفاتها وخمسة أسئلة مراجعة مع إجاباتها. تحقق من مراجع الصفحات أثناء الدراسة.',
    },
    howTo: [
      // Open your study material.
      'افتح مادتك الدراسية.',
      // Select Create study guide.
      'اختر «إنشاء دليل دراسة».',
      // Review the guide and page references, then copy it or download it as Markdown.
      'راجِع الدليل ومراجع الصفحات، ثم انسخه أو نزّله بصيغة Markdown.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'إجابات مع استشهادات بأرقام الصفحات',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'تتيح لك مراجع الصفحات فتح المصدر المستشهَد به ومطابقة الإجابة مع مستندك. قد يرتكب الذكاء الاصطناعي أخطاء، لذا تحقق من التفاصيل المهمة.',
      },
      {
        // Your document stays yours
        title: 'يبقى مستندك ملكك',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'يُستخرَج النص في متصفحك ويُرسَل إلى Anthropic عبر PDF NOVA للرد على طلبك. لا يتم رفع ملف PDF الأصلي إلى خدمة الذكاء الاصطناعي.',
      },
      {
        // Questions for review
        title: 'أسئلة للمراجعة',
        // Use the generated questions to review what you have learned, then check the answers and the source document.
        body: 'استخدم الأسئلة المُنشأة لمراجعة ما تعلمته، ثم تحقق من الإجابات ومن المستند المصدر.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'ماذا يحدث لمستندي؟',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'يُرسَل نص ملف PDF واسم الملف وأسئلتك عبر PDF NOVA إلى Anthropic لإنشاء الرد. لا يحفظ PDF NOVA هذا المحتوى في قاعدة بيانات أو في سجلات التطبيق. ويتعامل المزوّد مع البيانات المرسَلة وفق شروطه الخاصة للاحتفاظ بالبيانات واستخدامها.',
      },
      {
        // Can the AI make mistakes?
        q: 'هل يمكن أن يخطئ الذكاء الاصطناعي؟',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'نعم. قد تكون مخرجات الذكاء الاصطناعي ناقصة أو خاطئة، ولهذا تتضمن الإجابات استشهادات بأرقام الصفحات. تحقق دائمًا من الحقائق المهمة بالرجوع إلى الصفحات المستشهَد بها.',
      },
    ],
  },
  'compare-pdf': {
    // Compare PDF
    name: 'مقارنة ملفات PDF',
    // Highlight the differences between two versions of a PDF.
    summary: 'أبرز الفروق بين نسختين من ملف PDF.',
    // Compare Files
    cta: 'مقارنة الملفات',
    seo: {
      // Compare PDF Files — Find Differences Online
      title: 'مقارنة ملفات PDF — اكتشف الفروق عبر الإنترنت',
      // Compare two PDF versions side by side. Additions, deletions and changes are highlighted so you can review contract and document revisions quickly.
      description:
        'قارن بين نسختين من ملف PDF جنبًا إلى جنب. يتم إبراز الإضافات والحذف والتغييرات لتتمكن من مراجعة تعديلات العقود والمستندات بسرعة.',
      // Compare Two PDF Files
      h1: 'مقارنة ملفَّي PDF',
      // Spot what changed between two versions of a contract, policy or report. Text additions and deletions are highlighted side by side, with a list of every change.
      intro:
        'اكتشف ما تغيّر بين نسختين من عقد أو سياسة أو تقرير. تُبرَز إضافات النص وحذفه جنبًا إلى جنب، مع قائمة بكل تغيير.',
    },
    howTo: [
      // Add the original and the revised PDF.
      'أضف ملف PDF الأصلي والمعدَّل.',
      // Review highlighted differences page by page.
      'راجِع الفروق المبرزة صفحة بصفحة.',
      // Export the list of changes.
      'صدّر قائمة التغييرات.',
    ],
    benefits: [
      {
        // Every change listed
        title: 'كل تغيير مدرج',
        // A change list lets you step through each insertion and deletion instead of hunting visually.
        body: 'تتيح لك قائمة التغييرات التنقل بين كل إضافة وحذف بدلًا من البحث عنها بصريًا.',
      },
      {
        // Side-by-side view
        title: 'عرض جنبًا إلى جنب',
        // Read extracted text side by side with additions and deletions highlighted. Images and formatting are not compared.
        body: 'اقرأ النص المستخرج جنبًا إلى جنب مع إبراز الإضافات والحذف. لا تتم مقارنة الصور والتنسيق.',
      },
    ],
    faqs: [
      {
        // Can I compare scanned documents?
        q: 'هل يمكنني مقارنة المستندات الممسوحة ضوئيًا؟',
        // Text comparison needs a text layer. Run OCR PDF on scanned versions first.
        a: 'تتطلب مقارنة النصوص وجود طبقة نص. شغّل أداة OCR لملف PDF على النسخ الممسوحة ضوئيًا أولًا.',
      },
    ],
  },
};

export default tools;
