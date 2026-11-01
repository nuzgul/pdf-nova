import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Who we are',
    body: (
      <p>
        PDF NOVA is made and run by Hanoon LABS, an independent developer based in France. We design, build
        and maintain the website pdf-nova.com and the PDF NOVA Android app ourselves, and we answer the
        support messages ourselves too. There is no large company or investor behind the product: it is paid
        for by PDF NOVA Pro subscriptions and, on the free website, by advertising.
      </p>
    ),
  },
  {
    id: 'what',
    title: 'What PDF NOVA does',
    body: (
      <>
        <p>
          PDF NOVA brings everyday PDF work into one place: edit text and images, merge, split, compress,
          rotate and organize pages, convert to and from Word, Excel, PowerPoint and images, fill and sign
          forms, run OCR on scanned documents, protect or unlock files, and ask questions about a long
          document with AI. See <Link href="/tools">all tools</Link>.
        </p>
        <p>
          Most tools are free and need no account. PDF NOVA Pro adds the AI tools and higher limits; see{' '}
          <Link href="/pricing">pricing</Link>. The website is available in English, French, Spanish, German,
          Italian and Arabic.
        </p>
      </>
    ),
  },
  {
    id: 'files',
    title: 'How your files are handled',
    body: (
      <>
        <p>We built PDF NOVA so that your documents stay with you whenever that is technically possible:</p>
        <ul>
          <li>
            <strong>Browser tools</strong> (merge, split, compress, edit, sign, OCR and many more) run
            entirely in your web browser. The file is never uploaded: there is nothing on our side to delete.
          </li>
          <li>
            <strong>Server tools</strong> (some Office conversions and the AI tools) need a server. Each tool
            says so before anything leaves your browser. Converted files are deleted once the result is
            returned, and we do not keep the text, questions or answers of the AI tools.
          </li>
          <li>We do not sell personal data, and we do not use your documents to train AI models.</li>
        </ul>
        <p>
          The details are in our <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'guides',
    title: 'Guides',
    body: (
      <p>
        Our <Link href="/blog">blog</Link> has step-by-step guides for common tasks, such as making a scanned
        PDF searchable, compressing a PDF for email or signing a document without printing it. They are
        written from the real tools, with their limits and the problems people actually run into.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        Questions, ideas or a bug to report: write to <Mail subject="About PDF NOVA" /> or see the{' '}
        <Link href="/contact">contact page</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'About PDF NOVA',
  description:
    'Who makes PDF NOVA, what the tools do and how your files are handled: most tools run in your browser, so your documents stay on your device.',
  eyebrow: 'About',
  intro: (
    <p>
      PDF NOVA is a set of online PDF tools built to be simple, fast and private: most of the work happens in
      your own browser, not on our servers.
    </p>
  ),
  sections,
};
export default doc;
