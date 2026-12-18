import type { ToolDictionary } from '@/i18n/tools';
import edit from './edit';
import organize from './organize';
import ai from './ai';
import convert from './convert';
import security from './security';
import signForms from './sign-forms';
import create from './create';

/**
 * ar: tool names and landing-page copy. Missing or '' values fall back to the English registry; a tool page is published in this language once its name, title, description, H1 and intro are translated.
 */
const dictionary: ToolDictionary = {
  categories: {
    edit: {
      // Edit & Markup
      name: 'التحرير والتعليق التوضيحي',
      // Edit text, annotate pages, and add page numbers, headers and footers.
      description: 'حرّر النصوص، وأضف تعليقات توضيحية إلى الصفحات، وأضف أرقام الصفحات والرؤوس والتذييلات.',
    },
    organize: {
      // Organize & Pages
      name: 'التنظيم والصفحات',
      // Reorder, split, merge, compress and restructure multi-page documents.
      description: 'أعد ترتيب المستندات متعددة الصفحات وقسّمها وادمجها واضغطها وأعد هيكلتها.',
    },
    ai: {
      // AI & Document Intelligence
      name: 'الذكاء الاصطناعي وذكاء المستندات',
      // Ask questions, summarize, translate, study and compare documents with cited answers.
      description: 'اطرح الأسئلة ولخّص المستندات وترجمها وادرسها وقارنها، مع إجابات موثَّقة بالاستشهادات.',
    },
    convert: {
      // Convert & Export
      name: 'التحويل والتصدير',
      // Convert PDFs to and from Office formats, images and text, and recognise scanned text.
      description:
        'حوّل ملفات PDF من صيغ Office والصور والنصوص وإليها، وتعرّف على النص في المستندات الممسوحة ضوئيًا.',
    },
    security: {
      // Security & Privacy
      name: 'الأمان والخصوصية',
      // Protect, unlock, redact, watermark, repair and clean up documents before sharing.
      description: 'احمِ المستندات وافتح قفلها ونقّحها وأضف إليها علامات مائية وأصلحها ونظّفها قبل مشاركتها.',
    },
    'sign-forms': {
      // Sign & Forms
      name: 'التوقيع والنماذج',
      // Sign documents, fill in forms and build fillable PDF forms.
      description: 'وقّع المستندات واملأ النماذج وأنشئ نماذج PDF قابلة للتعبئة.',
    },
    create: {
      // Templates & Create
      name: 'القوالب والإنشاء',
      // Create new PDFs from professionally designed templates.
      description: 'أنشئ ملفات PDF جديدة من قوالب مصمَّمة باحترافية.',
    },
  },
  tools: { ...edit, ...organize, ...ai, ...convert, ...security, ...signForms, ...create },
};

export default dictionary;
