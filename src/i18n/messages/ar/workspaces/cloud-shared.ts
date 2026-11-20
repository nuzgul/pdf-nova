import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-shared.ts). Missing or '' keys fall back to English. */
const cloudShared: DeepPartial<WorkspaceMessages['cloud-shared']> = {
  upload: {
    // This tool runs on our server: your file is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    file: 'تعمل هذه الأداة على خادمنا: يُرسَل ملفك عبر اتصال مشفّر، ويُعالَج، ثم يُعاد إليك. لا يحتفظ PDF NOVA به بعد انتهاء الطلب.',
    // This tool runs on our server: your PDF is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    pdf: 'تعمل هذه الأداة على خادمنا: يُرسَل ملف PDF الخاص بك عبر اتصال مشفّر، ويُعالَج، ثم يُعاد إليك. لا يحتفظ PDF NOVA به بعد انتهاء الطلب.',
    // Privacy details
    privacy: 'تفاصيل الخصوصية',
  },
  upgrade: {
    // See plans
    seePlans: 'عرض الخطط',
    // Sign in
    signIn: 'تسجيل الدخول',
    // This tool is part of the {plan} plan.
    required: 'هذه الأداة جزء من خطة {plan}.',
  },
  allowance: {
    // AI allowance: {percent}% used this month · renews on {date}
    used: 'رصيد الذكاء الاصطناعي: استُخدم {percent}٪ هذا الشهر · يتجدد في {date}',
    // This month’s AI allowance is used up · renews on {date}
    usedUp: 'نفد رصيد الذكاء الاصطناعي لهذا الشهر · يتجدد في {date}',
  },
  // {size} • uploaded only when you start
  fileSummary: '{size} • يُرفع فقط عند بدء العملية',
  rejected: {
    // This file type is not supported by this tool.
    type: 'نوع الملف هذا غير مدعوم في هذه الأداة.',
    // Files up to {max} MB are supported. Compress or split the file first, then try again.
    size: 'الملفات المدعومة بحجم يصل إلى {max} MB. اضغط الملف أو قسّمه أولًا، ثم حاول مرة أخرى.',
  },
  // Checksum computed on this device for the file you received.
  checksumNote: 'المجموع الاختباري محسوب على هذا الجهاز للملف الذي تلقّيته.',
};

export default cloudShared;
