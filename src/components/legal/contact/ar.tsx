import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'help',
    title: 'مساعدة بشأن أداة أو حسابك',
    body: (
      <p>
        إذا لم تعمل أداة كما تتوقع، أو كان لديك سؤال عن حسابك أو عن عملية دفع، فافتح طلبًا في صفحة{' '}
        <Link href="/support">المساعدة والدعم</Link>. يمكنك إرفاق الملف الذي يسبب المشكلة، ومتابعة الرد في
        الصفحة نفسها.
      </p>
    ),
  },
  {
    id: 'email',
    title: 'كل ما عدا ذلك',
    body: (
      <p>
        للأسئلة العامة والملاحظات والشراكات والصحافة، راسلنا على <Mail subject="Contact" />. نقرأ كل رسالة
        ونحاول الرد خلال أيام عمل قليلة.
      </p>
    ),
  },
  {
    id: 'privacy',
    title: 'طلبات الخصوصية',
    body: (
      <p>
        للاطّلاع على بياناتك الشخصية أو تصحيحها أو حذفها، راسلنا على <Mail subject="Privacy request" /> أو
        احذف حسابك بنفسك؛ راجع <Link href="/delete-account">حذف حسابك في PDF NOVA</Link> و
        <Link href="/privacy">سياسة الخصوصية</Link> الخاصة بنا.
      </p>
    ),
  },
  {
    id: 'who',
    title: 'إلى من تكتب',
    body: (
      <p>
        يتولّى إدارة PDF NOVA مطوّرٌ مستقل مقيم في فرنسا يعمل باسم Hanoon LABS. اقرأ المزيد في صفحة{' '}
        <Link href="/about">عن الموقع</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'تواصل مع PDF NOVA',
  description:
    'كيف تتواصل مع PDF NOVA: صفحة المساعدة والدعم للأسئلة عن أداة أو حسابك أو عملية دفع، وcontact@pdf-nova.com لكل ما عدا ذلك.',
  eyebrow: 'التواصل',
  intro: <p>يسعدنا أن نسمع منك. اختر الخيار الذي يناسب سؤالك.</p>,
  sections,
};
export default doc;
