import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'أدلة PDF: تعديل الملفات وتحويلها وتوقيعها',
    description: 'مقالات وأدلة للعمل مع ملفات PDF من فريق PDF NOVA.',
  },
  title: 'أدلة ودروس PDF',
  intro: 'أدلة وأخبار حول PDF NOVA والعمل مع مستندات PDF.',
  empty: 'لم يُنشر أي مقال بهذه اللغة بعد.',
  published: 'نُشر في {date}',
  readMore: 'اقرأ المقال',
  allArticles: 'كل المقالات',
  updated: 'آخر تحديث في {date}',
  readingTime: 'وقت القراءة: {n} دقيقة',
  topicsLabel: 'تصفّح حسب الموضوع',
  topics: {
    edit: 'التعديل والتوقيع والنماذج',
    convert: 'تحويل ملفات PDF',
    organize: 'التنظيم والضغط',
    scan: 'المسح الضوئي وOCR',
    security: 'الأمان والخصوصية',
    ai: 'أدوات الذكاء الاصطناعي',
    guides: 'نصائح وحل المشكلات',
  },
  ctaTitle: 'هل أنت مستعد للتجربة؟',
  ctaButton: 'افتح {tool}',
  ctaInline: 'افتح {tool} الآن',
  related: 'أدلة ذات صلة',
};

export default blog;
