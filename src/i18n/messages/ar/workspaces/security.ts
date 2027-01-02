import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/security.ts). Missing or '' keys fall back to English. */
const security: DeepPartial<WorkspaceMessages['security']> = {
  passwords: {
    // Passwords
    title: 'كلمات المرور',
    // Password to open
    open: 'كلمة المرور للفتح',
    // Confirm password
    confirm: 'تأكيد كلمة المرور',
    // The passwords do not match.
    mismatch: 'كلمتا المرور غير متطابقتين.',
    // Permissions password
    owner: 'كلمة مرور الأذونات',
    // Permissions password (optional)
    ownerOptional: 'كلمة مرور الأذونات (اختيارية)',
    // Needed to change or remove the restrictions. Must differ from the open password.
    ownerHint: 'مطلوبة لتغيير القيود أو إزالتها. يجب أن تختلف عن كلمة مرور الفتح.',
    // We can’t recover a forgotten password — nothing is stored or sent anywhere.
    noRecovery: 'لا يمكننا استرداد كلمة مرور منسية — لا يتم تخزين أي شيء أو إرساله إلى أي مكان.',
    // Show password to open
    showOpen: 'إظهار كلمة مرور الفتح',
    // Hide password to open
    hideOpen: 'إخفاء كلمة مرور الفتح',
    // Show confirm password
    showConfirm: 'إظهار تأكيد كلمة المرور',
    // Hide confirm password
    hideConfirm: 'إخفاء تأكيد كلمة المرور',
    // Show permissions password
    showOwner: 'إظهار كلمة مرور الأذونات',
    // Hide permissions password
    hideOwner: 'إخفاء كلمة مرور الأذونات',
    // Show document password
    showDocument: 'إظهار كلمة مرور المستند',
    // Hide document password
    hideDocument: 'إخفاء كلمة مرور المستند',
    // Estimated strength
    strengthLabel: 'القوة المقدّرة',
    // {label} (~{bits} bits)
    strengthValue: '{label} (~{bits} بت)',
    // Weak
    weak: 'ضعيفة',
    // Fair
    fair: 'مقبولة',
    // Strong
    strong: 'قوية',
    // Very strong
    veryStrong: 'قوية جدًا',
    // Password
    unlockTitle: 'كلمة المرور',
    // Document password
    document: 'كلمة مرور المستند',
    // This PDF opens freely but restricts some actions: enter its permissions (owner) password.
    ownerOnlyHint:
      'يُفتح ملف PDF هذا بحرية لكنه يقيّد بعض الإجراءات: أدخل كلمة مرور الأذونات (المالك) الخاصة به.',
    // The password that opens the PDF, or its permissions (owner) password.
    documentHint: 'كلمة المرور التي تفتح ملف PDF، أو كلمة مرور الأذونات (المالك) الخاصة به.',
    // Only unlock files you are allowed to. Forgotten passwords can’t be recovered or guessed here.
    unlockNote:
      'لا تفتح قفل إلا الملفات المسموح لك بفتحها. لا يمكن استرداد كلمات المرور المنسية أو تخمينها هنا.',
  },
  encryption: {
    // Encryption
    title: 'التشفير',
    // AES-256 (PDF 2.0 standard). Opens in Adobe Acrobat X and later, browsers, and current PDF apps.
    protect:
      'AES-256 (معيار PDF 2.0). يُفتح في Adobe Acrobat X وما بعده، وفي المتصفحات، وفي تطبيقات PDF الحالية.',
    // Runs on this device with qpdf. The file and password never leave your browser.
    unlock: 'يعمل على هذا الجهاز باستخدام qpdf. لا يغادر الملف وكلمة المرور متصفحك أبدًا.',
  },
  file: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
    // Preview
    previewTitle: 'المعاينة',
    // This PDF needs a password to open. It will be shown here once unlocked.
    previewNeedsPassword: 'يحتاج ملف PDF هذا إلى كلمة مرور لفتحه. ستظهر المعاينة هنا بعد فتح قفله.',
    // Reading the file…
    reading: 'جارٍ قراءة الملف…',
    // This PDF isn’t password-protected
    notProtectedTitle: 'ملف PDF هذا غير محمي بكلمة مرور',
    // There is nothing to unlock.
    notProtectedBody: 'لا يوجد ما يُفتح قفله.',
    // Protect it instead
    protectInstead: 'احمِه بدلًا من ذلك',
    // This PDF could not be read.
    unreadable: 'تعذّرت قراءة ملف PDF هذا.',
  },
  office: {
    // Choose a PDF, Word or Excel file
    choose: 'اختر ملف PDF أو Word أو Excel',
    // AES-256, the encryption Microsoft Office uses. Opens with the password in Word, Excel and PowerPoint 2010 and later, and in LibreOffice.
    encryption:
      'AES-256، التشفير الذي يستخدمه Microsoft Office. يُفتح بكلمة المرور في Word و Excel و PowerPoint 2010 والإصدارات الأحدث، وفي LibreOffice.',
    // Word, Excel and PowerPoint files are encrypted on this device. They have no preview here.
    noPreview: 'تُشفَّر ملفات Word و Excel و PowerPoint على هذا الجهاز. لا توجد لها معاينة هنا.',
    // Printing and copying permissions exist for PDFs only. This file gets a password that is needed to open it.
    permissionsNote: 'أذونات الطباعة والنسخ متاحة لملفات PDF فقط. يحصل هذا الملف على كلمة مرور لازمة لفتحه.',
    // Your file is protected
    protectedTitle: 'ملفك محمي',
    // Word, Excel, PowerPoint and LibreOffice now ask for the password to open this file.
    protectedNote: 'يطلب Word و Excel و PowerPoint و LibreOffice الآن كلمة المرور لفتح هذا الملف.',
    // This file could not be read as a Word, Excel or PowerPoint document.
    unreadable: 'تعذّرت قراءة هذا الملف كمستند Word أو Excel أو PowerPoint.',
    // This file is already password-protected or uses an old format (.doc, .xls, .ppt). Save it as .docx, .xlsx or .pptx first.
    legacy:
      'هذا الملف محمي بكلمة مرور بالفعل أو يستخدم تنسيقًا قديمًا (.doc أو .xls أو .ppt). احفظه أولًا بتنسيق .docx أو .xlsx أو .pptx.',
    // Office passwords can have at most 255 characters.
    passwordTooLong: 'كلمات مرور Office يمكن أن تحتوي على 255 حرفًا كحد أقصى.',
  },
  actions: {
    // Encrypt & Download
    encrypt: 'تشفير وتنزيل',
    // Unlock & Download
    unlock: 'فتح القفل والتنزيل',
  },
  steps: {
    // Enter a password to open the PDF.
    needPassword: 'أدخل كلمة مرور لفتح ملف PDF.',
    // Encrypting with AES-256…
    encrypting: 'جارٍ التشفير باستخدام AES-256…',
    // Checking the password and removing protection…
    unlocking: 'جارٍ التحقق من كلمة المرور وإزالة الحماية…',
    // AES-256 encrypted
    encryptedDetail: 'مشفّر بـ AES-256',
    // No password
    unlockedDetail: 'بلا كلمة مرور',
    // Your PDF is protected
    protectedTitle: 'ملف PDF الخاص بك محمي',
    // Your PDF is unlocked
    unlockedTitle: 'تم فتح قفل ملف PDF الخاص بك',
    // Verified: the new file needs the password to open and has the permissions you chose.
    protectedVerified: 'تم التحقق: يحتاج الملف الجديد إلى كلمة المرور لفتحه، وله الأذونات التي اخترتها.',
    // Verified: the new file opens without a password and has no restrictions.
    unlockedVerified: 'تم التحقق: يُفتح الملف الجديد دون كلمة مرور وليس عليه أي قيود.',
  },
  permissions: {
    // Permissions
    title: 'الأذونات',
    // Printing
    printing: 'الطباعة',
    // Allowed
    allowed: 'مسموحة',
    // Low quality
    lowQuality: 'جودة منخفضة',
    // Blocked
    blocked: 'محظورة',
    // Allow copying text and images
    allowCopying: 'السماح بنسخ النصوص والصور',
    // Allow editing, forms and comments
    allowEditing: 'السماح بالتحرير والنماذج والتعليقات',
    // Restrictions need a permissions password. Most PDF apps honour them, but they are not a substitute for the open password.
    restricted:
      'تتطلب القيود كلمة مرور للأذونات. تحترمها معظم تطبيقات PDF، لكنها ليست بديلًا عن كلمة مرور الفتح.',
    // No restrictions: anyone with the open password can print, copy and edit.
    unrestricted: 'بلا قيود: يمكن لأي شخص يملك كلمة مرور الفتح الطباعة والنسخ والتحرير.',
  },
  found: {
    // Protection found
    title: 'الحماية المكتشفة',
    // Reading the file…
    reading: 'جارٍ قراءة الملف…',
    // Add a PDF to see how it is protected.
    addFile: 'أضف ملف PDF لمعرفة كيفية حمايته.',
    // Password to open
    passwordToOpen: 'كلمة المرور للفتح',
    // Required
    required: 'مطلوبة',
    // Not required
    notRequired: 'غير مطلوبة',
    // Encryption
    encryption: 'التشفير',
    // Hidden until unlocked
    hidden: 'مخفي حتى فتح القفل',
    // RC4 (weak)
    rc4: 'RC4 (ضعيف)',
    // Restrictions
    restrictions: 'القيود',
    // Printing
    printing: 'الطباعة',
    // Copying
    copying: 'النسخ',
    // Editing
    editing: 'التحرير',
    // Hidden
    unknown: 'مخفي',
    // Not encrypted.
    notEncrypted: 'غير مشفّر.',
  },
  failures: {
    // This file could not be read as a PDF. Try Repair PDF first.
    unreadable: 'تعذّرت قراءة هذا الملف بصفته ملف PDF. جرّب «إصلاح ملف PDF» أولًا.',
    // Enter a password.
    enterPassword: 'أدخل كلمة مرور.',
    // To restrict printing, copying or editing, set a permissions password that differs from the open password.
    ownerPasswordNeeded:
      'لتقييد الطباعة أو النسخ أو التحرير، عيّن كلمة مرور للأذونات تختلف عن كلمة مرور الفتح.',
    // This PDF is already password-protected. Unlock it first, then protect it again.
    alreadyEncrypted: 'ملف PDF هذا محمي بكلمة مرور بالفعل. افتح قفله أولًا ثم احمِه مرة أخرى.',
    // This PDF could not be encrypted. Try Repair PDF first.
    encryptFailed: 'تعذّر تشفير ملف PDF هذا. جرّب «إصلاح ملف PDF» أولًا.',
    // The protected file could not be verified, so it was not saved.
    protectedNotVerified: 'تعذّر التحقق من الملف المحمي، لذلك لم يُحفظ.',
    // This PDF isn’t password-protected, so there is nothing to unlock.
    notEncrypted: 'ملف PDF هذا غير محمي بكلمة مرور، فلا يوجد ما يُفتح قفله.',
    // That password is not correct.
    wrongPassword: 'كلمة المرور هذه غير صحيحة.',
    // Enter the permissions (owner) password to remove the restrictions.
    enterOwnerPassword: 'أدخل كلمة مرور الأذونات (المالك) لإزالة القيود.',
    // That password opens the PDF, but its author also restricted printing, copying or editing. Enter the permissions (owner) password to remove all protection.
    userPasswordRestricted:
      'كلمة المرور هذه تفتح ملف PDF، لكن مؤلفه قيّد أيضًا الطباعة أو النسخ أو التحرير. أدخل كلمة مرور الأذونات (المالك) لإزالة كل أشكال الحماية.',
    // This PDF opens without a password, but its author restricted printing, copying or editing. Enter the permissions (owner) password to remove the restrictions.
    opensRestricted:
      'يُفتح ملف PDF هذا دون كلمة مرور، لكن مؤلفه قيّد الطباعة أو النسخ أو التحرير. أدخل كلمة مرور الأذونات (المالك) لإزالة القيود.',
    // This PDF could not be decrypted. It may be damaged.
    decryptFailed: 'تعذّر فك تشفير ملف PDF هذا. قد يكون تالفًا.',
    // The unlocked file could not be verified, so it was not saved.
    unlockedNotVerified: 'تعذّر التحقق من الملف الذي فُتح قفله، لذلك لم يُحفظ.',
    // The encryption engine stopped unexpectedly.
    engineStopped: 'توقف محرك التشفير بشكل غير متوقع.',
    // The encryption engine stopped responding. Please try again.
    engineNotResponding: 'توقف محرك التشفير عن الاستجابة. يُرجى المحاولة مرة أخرى.',
    // The encryption engine could not start. Check your connection and try again.
    engineNotStarted: 'تعذّر تشغيل محرك التشفير. تحقق من اتصالك وأعد المحاولة.',
  },
};

export default security;
