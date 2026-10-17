import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'المدونة',
    description: 'مقالات وأدلة للعمل مع ملفات PDF من فريق PDF NOVA.',
  },
  title: 'المدونة',
  intro: 'أدلة وأخبار حول PDF NOVA والعمل مع مستندات PDF.',
  empty: 'لم يُنشر أي مقال بهذه اللغة بعد.',
  published: 'نُشر في {date}',
  readMore: 'اقرأ المقال',
  allArticles: 'كل المقالات',
};

export default blog;
