import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/drives.ts). Missing or '' keys fall back to English. */
const drives: DeepPartial<WorkspaceMessages['drives']> = {
  names: {
    // Google Drive
    google: 'Google Drive',
    // Dropbox
    dropbox: 'Dropbox',
    // OneDrive
    microsoft: 'OneDrive',
  },
  import: {
    // Or open from
    or: 'أو افتح من',
    // Open a file from {drive}
    one: 'فتح ملف من {drive}',
    // Open files from {drive}
    many: 'فتح ملفات من {drive}',
    // Opening from {drive}…
    busy: 'جارٍ الفتح من {drive}…',
  },
  save: {
    // Save to
    label: 'حفظ في',
    // Save to {drive}
    to: 'حفظ في {drive}',
    // Saving to {drive}…
    busy: 'جارٍ الحفظ في {drive}…',
    // Saved to {drive} as {name}
    done: 'تم الحفظ في {drive} باسم {name}',
    // Open in {drive}
    open: 'فتح في {drive}',
  },
  // Cancel
  cancel: 'إلغاء',
  account: {
    // Connect
    connect: 'ربط',
    // Disconnect
    disconnect: 'إلغاء الربط',
    // Connect {drive}
    connectDrive: 'ربط {drive}',
    // Disconnect {drive}
    disconnectDrive: 'إلغاء ربط {drive}',
    // Connected in this tab
    connected: 'مرتبط في علامة التبويب هذه',
    // Not connected
    notConnected: 'غير مرتبط',
    // Connecting…
    busy: 'جارٍ الربط…',
    // Personal, work or school accounts, including SharePoint libraries.
    microsoftNote: 'الحسابات الشخصية أو حسابات العمل أو المدرسة، بما في ذلك مكتبات SharePoint.',
  },
  picker: {
    // OneDrive file picker
    dialog: 'منتقي ملفات OneDrive',
    // Close
    close: 'إغلاق',
  },
  errors: {
    // Your browser blocked the {drive} window. Allow pop-ups for this site, then try again.
    popupBlocked: 'حظر متصفحك نافذة {drive}. اسمح بالنوافذ المنبثقة لهذا الموقع، ثم أعد المحاولة.',
    // {drive} did not give access. Try again and allow access to continue.
    denied: 'لم يمنح {drive} حق الوصول. أعد المحاولة واسمح بالوصول للمتابعة.',
    // Signing in to {drive} did not finish or has expired. Try again.
    auth: 'لم يكتمل تسجيل الدخول إلى {drive} أو انتهت صلاحيته. أعد المحاولة.',
    // {name} is larger than {max} MB, the limit for this tool.
    tooLarge: 'حجم {name} أكبر من {max} ميغابايت، وهو الحد الأقصى لهذه الأداة.',
    // Your {drive} storage is full.
    quota: 'مساحة التخزين في {drive} ممتلئة.',
    // Could not reach {drive}. Check your connection and try again.
    network: 'تعذّر الوصول إلى {drive}. تحقق من اتصالك وأعد المحاولة.',
    // {drive} reported an error. Try again.
    failed: 'أبلغ {drive} عن خطأ. أعد المحاولة.',
  },
};

export default drives;
