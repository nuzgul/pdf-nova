import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ai.ts). Missing or '' keys fall back to English. */
const ai: DeepPartial<WorkspaceMessages['ai']> = {
  documents: {
    // Document
    titleOne: 'المستند',
    // Documents
    titleMany: 'المستندات',
    // Choose a PDF
    choose: 'اختيار ملف PDF',
    // Add another PDF
    addAnother: 'إضافة ملف PDF آخر',
    // Reading text… {percent}%
    reading: 'جارٍ قراءة النص… {percent}%',
    // Could not read this PDF
    failed: 'تعذّرت قراءة ملف PDF هذا',
    pages: {
      // zero: {count} pages
      zero: '{count} صفحة',
      // one: {count} page
      one: 'صفحة واحدة',
      // two: {count} pages
      two: 'صفحتان',
      // few: {count} pages
      few: '{count} صفحات',
      // many: {count} pages
      many: '{count} صفحة',
      // other: {count} pages
      other: '{count} صفحة',
    },
    // Remove {name}
    remove: 'إزالة {name}',
    limit: {
      // zero: This tool accepts up to {count} PDFs.
      zero: 'تقبل هذه الأداة حتى {count} ملف PDF.',
      // one: This tool accepts up to {count} PDF.
      one: 'تقبل هذه الأداة حتى ملف PDF واحد.',
      // two: This tool accepts up to {count} PDFs.
      two: 'تقبل هذه الأداة حتى ملفي PDF.',
      // few: This tool accepts up to {count} PDFs.
      few: 'تقبل هذه الأداة حتى {count} ملفات PDF.',
      // many: This tool accepts up to {count} PDFs.
      many: 'تقبل هذه الأداة حتى {count} ملف PDF.',
      // other: This tool accepts up to {count} PDFs.
      other: 'تقبل هذه الأداة حتى {count} ملف PDF.',
    },
    // The text is extracted in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to answer your request.
    privacy:
      'يُستخرج النص في متصفحك. لا يُرسل إلى مزوّد الذكاء الاصطناعي لدينا (Anthropic) إلا ذلك النص — وليس الملف — للإجابة عن طلبك.',
  },
  notices: {
    // No text was found in this PDF. If it is a scan, run OCR PDF first.
    noText: 'لم يُعثر على نص في ملف PDF هذا. إذا كان ممسوحًا ضوئيًا، فشغّل «OCR لملف PDF» أولًا.',
    // This document is too long for the AI assistant in one go. Split it into smaller parts and try again.
    tooLong:
      'هذا المستند أطول من أن يعالجه مساعد الذكاء الاصطناعي دفعة واحدة. قسّمه إلى أجزاء أصغر وأعد المحاولة.',
  },
  chat: {
    // Ask anything about the document. Answers link to the pages they come from.
    emptyReady: 'اسأل أي شيء عن المستند. ترتبط الإجابات بالصفحات التي أتت منها.',
    // Add a PDF to start.
    emptyWaiting: 'أضف ملف PDF للبدء.',
    // Your question
    questionLabel: 'سؤالك',
    // Ask a question about the document…
    placeholder: 'اطرح سؤالًا عن المستند…',
    // Ask
    ask: 'اسأل',
    // Reading the document…
    reading: 'جارٍ قراءة المستند…',
  },
  result: {
    // Writing…
    writing: 'جارٍ الكتابة…',
    // Get an overview and the key points, each linked to its page.
    summarizeHint: 'احصل على نظرة عامة والنقاط الرئيسية، مرتبطة كل منها بصفحتها.',
    // Get key concepts, definitions and review questions, each linked to its page.
    studyHint: 'احصل على المفاهيم الرئيسية والتعريفات وأسئلة المراجعة، مرتبطة كل منها بصفحتها.',
    // Summarize
    summarize: 'تلخيص',
    // Create study guide
    studyGuide: 'إنشاء دليل دراسة',
    // Regenerate
    regenerate: 'إعادة الإنشاء',
    // Copy
    copy: 'نسخ',
    // Copied
    copied: 'تم النسخ',
    // Download .md
    downloadMd: 'تنزيل .md',
    // summary
    nameSummary: 'ملخص',
    // study_guide
    nameStudyGuide: 'دليل_الدراسة',
    // document
    nameDocument: 'مستند',
  },
  answer: {
    // The answer was cut short because it reached the length limit.
    truncated: 'قُطعت الإجابة لأنها بلغت حد الطول.',
    // p. {page}
    page: 'ص. {page}',
    // pp. {start}–{end}
    pages: 'ص. {start}–{end}',
    // {name}, {pages}
    inDocument: '{name}، {pages}',
    // Document
    document: 'المستند',
  },
  source: {
    // Source
    title: 'المصدر',
    // Select a page reference in an answer to see the quoted passage and the page it comes from.
    hint: 'اختر مرجع صفحة في إجابة لرؤية المقطع المقتبس والصفحة التي أتى منها.',
    // {name} • {pages}
    inDocument: '{name} • {pages}',
    // Page {page}
    page: 'الصفحة {page}',
    // Pages {start}–{end}
    pages: 'الصفحات {start}–{end}',
  },
};

export default ai;
