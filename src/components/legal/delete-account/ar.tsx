import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'in-app',
    title: 'احذف حسابك من التطبيق',
    body: (
      <>
        <ol>
          <li>افتح PDF NOVA واضغط على زر الملف الشخصي أعلى الشاشة.</li>
          <li>
            انتقل إلى <strong>الأمان</strong> &larr; <strong>حذف الحساب</strong>.
          </li>
          <li>اقرأ الملخص، ثم أكّد بتسجيل الدخول مجددًا (بكلمة المرور أو Google أو Microsoft).</li>
        </ol>
        <p>يُحذف الحساب وبياناته على الخادم فورًا.</p>
      </>
    ),
  },
  {
    id: 'by-email',
    title: 'احذف حسابك دون التطبيق',
    body: (
      <p>
        إذا لم يعد التطبيق لديك، فراسل <Mail subject="حذف حسابي في PDF NOVA" /> من عنوان بريد حسابك، بعنوان
        الرسالة «حذف حسابي في PDF NOVA». قد نطلب منك تأكيد أن الحساب لك. نحذفه خلال 30 يومًا ونؤكد ذلك بالبريد
        الإلكتروني.
      </p>
    ),
  },
  {
    id: 'deleted',
    title: 'ما الذي يُحذف',
    body: (
      <ul>
        <li>
          حساب PDF NOVA الخاص بك (البريد الإلكتروني والاسم وطرق تسجيل الدخول ومعرّف المستخدم، المحفوظة في
          Firebase Authentication).
        </li>
        <li>سجل حالة Pro ورمز شراء Google Play المرتبط بالحساب.</li>
        <li>تفضيلات التطبيق المتزامنة.</li>
        <li>كل خزنات Vault Sync وأجهزتك ومستنداتك المشفّرة على خادمنا.</li>
        <li>على الجهاز الذي تحذف منه: جلسة تسجيل الدخول ومفاتيح Vault Sync وكل تخزين سحابي متصل.</li>
      </ul>
    ),
  },
  {
    id: 'kept',
    title: 'ما الذي لا يُحذف',
    body: (
      <ul>
        <li>
          <strong>المستندات على هاتفك.</strong> لا يحذفها حذف الحساب أبدًا. أزلها من التطبيق أو ألغِ تثبيته
          (أو استخدم إعدادات Android &larr; التطبيقات &larr; PDF NOVA &larr; التخزين &larr; مسح التخزين).
        </li>
        <li>
          <strong>الاشتراكات.</strong> حذف الحساب لا يلغي اشتراك Google Play. ألغِه من Google Play &larr;
          المدفوعات والاشتراكات.
        </li>
        <li>
          <strong>الملفات في تخزينك السحابي الخاص</strong> (Google Drive وOneDrive وDropbox) تبقى في ذلك
          التخزين.
        </li>
        <li>
          السجلات التي تحتفظ بها Google عن مشترياتك، وسجلات الخادم قصيرة الأمد، تُزال وفق جدولها المعتاد (راجع{' '}
          <Link href="/privacy">سياسة الخصوصية</Link>).
        </li>
      </ul>
    ),
  },
  {
    id: 'partial',
    title: 'احذف بعض البيانات فقط',
    body: (
      <ul>
        <li>
          <strong>Vault Sync فقط:</strong> في الإعدادات &larr; Vault Sync اختر حذف الخزنة من الخادم؛ ويبقى
          حسابك.
        </li>
        <li>
          <strong>المستندات والتواقيع المحفوظة:</strong> احذفها واحدًا واحدًا في التطبيق.
        </li>
        <li>
          <strong>بيانات الإعلانات:</strong> غيّر اختيارك في الإعدادات &larr; خيارات خصوصية الإعلانات، أو أعد
          تعيين معرّف الإعلانات في إعدادات Android.
        </li>
      </ul>
    ),
  },
];

const doc: LegalDoc = {
  title: 'حذف حسابك في PDF NOVA',
  description:
    'كيف تحذف حسابك في PDF NOVA وبياناته، من تطبيق Android أو بالبريد الإلكتروني، وما الذي يُحذف وما الذي يبقى.',
  eyebrow: 'الحساب',
  intro: (
    <p>
      يمكنك حذف حسابك في PDF NOVA وبياناته في أي وقت، من التطبيق أو بالبريد الإلكتروني. تطبيق PDF NOVA ينشره
      Innova Mobile &amp; Web (فرنسا)؛ راسل <Mail /> لأي سؤال.
    </p>
  ),
  sections,
};
export default doc;
