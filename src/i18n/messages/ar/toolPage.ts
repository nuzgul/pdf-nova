import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/toolPage.ts). Missing or '' keys fall back to English. */
const toolPage: DeepPartial<Messages['toolPage']> = {
  // Breadcrumb
  breadcrumb: 'مسار التنقل',
  // {tool} tool
  toolSection: 'أداة {tool}',
  chips: {
    // Runs in your browser — no upload
    local: 'يعمل في متصفحك — دون رفع',
    // Browser + secure cloud processing
    hybrid: 'المتصفح + المعالجة السحابية الآمنة',
    // Secure cloud processing
    cloud: 'معالجة سحابية آمنة',
    // PDF NOVA Pro
    pro: 'PDF NOVA Pro',
    // Free — no sign-up
    free: 'مجاني — دون تسجيل',
    // Not available yet
    notAvailable: 'غير متاح بعد',
  },
  // {tool} is not available on this site yet. Explore the working alternatives below.
  unavailableIntro: 'أداة {tool} غير متاحة على هذا الموقع بعد. استكشف البدائل العاملة أدناه.',
  // How to use {tool}
  howToTitle: 'كيفية استخدام أداة {tool}',
  // Why use {tool} on {brand}
  whyTitle: 'لماذا تستخدم أداة {tool} في {brand}',
  // Processing on your device
  privacyLocalTitle: 'المعالجة على جهازك',
  // How your files are handled
  privacyOtherTitle: 'كيف يتم التعامل مع ملفاتك',
  privacy: {
    // Document text, the file name and your questions are sent through PDF NOVA to Groq to generate the response. The original PDF stays in your browser. PDF NOVA does not save this content to a database or application logs; the provider has its own retention and data-use terms.
    ai: 'يُرسَل نص المستند واسم الملف وأسئلتك عبر PDF NOVA إلى Groq لإنشاء الرد. يبقى ملف PDF الأصلي في متصفحك. لا يحفظ PDF NOVA هذا المحتوى في قاعدة بيانات أو في سجلات التطبيق؛ ولدى المزوّد شروطه الخاصة للاحتفاظ بالبيانات واستخدامها.',
    // The in-browser converter processes your PDF on your device without uploading it. If the optional cloud engine is available and you choose it, your file is sent to the configured conversion provider, which has its own retention terms.
    pdfToWord:
      'يعالج المحوّل الذي يعمل في المتصفح ملف PDF على جهازك دون رفعه. وإذا كان المحرك السحابي الاختياري متاحًا واخترتَه، يُرسَل ملفك إلى مزوّد التحويل المُعدّ، ولدى هذا المزوّد شروطه الخاصة للاحتفاظ بالبيانات.',
    // {tool} processes your file in your browser on your device. The file is not uploaded for processing. Download the result to keep a permanent copy. Your active PDF is saved locally in this browser for recovery across refreshes. Close Document removes it; recovery expires after 24 hours and is cleaned up when PDF NOVA next opens. Unsaved changes are not restored.
    local:
      'تعالج أداة {tool} ملفك في متصفحك على جهازك. لا يتم رفع الملف من أجل المعالجة. نزّل النتيجة للاحتفاظ بنسخة دائمة. يُحفَظ ملف PDF النشط محليًا في هذا المتصفح لاسترداده بعد تحديث الصفحة. يؤدي «إغلاق المستند» إلى إزالته؛ وتنتهي صلاحية الاسترداد بعد 24 ساعة ويتم تنظيفه عند فتح PDF NOVA في المرة التالية. لا تتم استعادة التغييرات غير المحفوظة.',
    // Your file is sent to the configured conversion service to produce the result. PDF NOVA does not keep a document history or log document contents. Its local converter removes temporary files after each request; external providers have their own retention terms.
    cloud:
      'يُرسَل ملفك إلى خدمة التحويل المُعدّة لإنتاج النتيجة. لا يحتفظ PDF NOVA بسجل للمستندات ولا يسجّل محتوياتها. يزيل المحوّل المحلي التابع له الملفات المؤقتة بعد كل طلب؛ وللمزوّدين الخارجيين شروطهم الخاصة للاحتفاظ بالبيانات.',
  },
  // Related PDF tools
  relatedTitle: 'أدوات PDF ذات صلة',
  guidesTitle: 'أدلة لهذه الأداة',
  video: {
    title: 'فيديو تعليمي',
    play: 'تشغيل الفيديو: {title}',
    note: 'لا يُحمَّل الفيديو من YouTube (youtube-nocookie.com) إلا عند الضغط على زر التشغيل. التعليق الصوتي باللغة الإنجليزية.',
  },
  // Frequently asked questions
  faqTitle: 'الأسئلة الشائعة',
  unavailable: {
    // {tool} is not available yet
    notAvailableTitle: 'أداة {tool} غير متاحة بعد',
    // {tool} is coming soon
    comingSoonTitle: 'ستتوفر أداة {tool} قريبًا',
    // {tool} is not open for use on this site yet. Try one of the available tools below while access to this service is being prepared.
    notAvailableBody:
      'أداة {tool} غير متاحة للاستخدام على هذا الموقع بعد. جرّب إحدى الأدوات المتاحة أدناه ريثما يتم تجهيز الوصول إلى هذه الخدمة.',
    // {tool} is planned but not implemented yet. You can use the available tools below today.
    comingSoonBody: 'أداة {tool} مخطط لها ولم يتم تنفيذها بعد. يمكنك استخدام الأدوات المتاحة أدناه اليوم.',
    // Available today
    availableToday: 'متاحة اليوم',
    // Browse all tools
    browseAll: 'تصفّح جميع الأدوات',
  },
  card: {
    // About {tool}
    info: 'حول {tool}',
  },
};

export default toolPage;
