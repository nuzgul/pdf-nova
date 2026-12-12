import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'agreement',
    title: 'Agreement',
    body: (
      <p>
        These terms apply to the PDF NOVA Android app and the website pdf-nova.com (together, &ldquo;PDF
        NOVA&rdquo;), published by an individual developer based in France (&ldquo;we&rdquo;,
        &ldquo;us&rdquo;). By using PDF NOVA you accept these terms and our{' '}
        <Link href="/privacy">Privacy Policy</Link>. If you do not accept them, do not use PDF NOVA.
      </p>
    ),
  },
  {
    id: 'service',
    title: 'The service',
    body: (
      <p>
        PDF NOVA provides tools to view, create, edit, convert, organise, sign, protect and understand
        documents. Most tools are free; some features or higher limits require PDF NOVA Pro. Some features
        need an internet connection or a server, as described in each tool. We improve PDF NOVA continuously,
        so features may be added, changed or removed. We may also limit use to keep the service available to
        everyone (for example file size, number of documents or AI requests).
      </p>
    ),
  },
  {
    id: 'content',
    title: 'Your content',
    body: (
      <>
        <p>
          Your documents remain yours. We claim no ownership of them. When you use a feature that sends
          content to a server, you allow us and our providers to process that content only to return your
          result, as described in the Privacy Policy.
        </p>
        <p>
          You are responsible for the documents you work on and must have the right to use, edit, convert or
          share them. Keep your own copies of important files: PDF NOVA never changes the original you open,
          but we cannot guarantee that a file stored only in the app will never be lost (for example if you
          uninstall the app or clear its storage).
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>use PDF NOVA for anything illegal, or to process content you have no right to process;</li>
          <li>remove protection from documents you are not authorised to open or modify;</li>
          <li>create forged, fraudulent or misleading documents or signatures;</li>
          <li>upload malware or content designed to harm our servers or other users;</li>
          <li>
            overload or attack our servers, use automated means to access them beyond normal use, or work
            around limits, ads or rewards;
          </li>
          <li>copy, resell or reverse-engineer PDF NOVA except where the law expressly allows it.</li>
        </ul>
        <p>We may suspend access or an account that breaks these rules.</p>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Accounts',
    body: (
      <p>
        An account is optional. If you create one, give accurate information, keep your password safe and tell
        us if you think someone else has used your account. You must be at least 13 years old (or the higher
        minimum age in your country) to create an account. You can delete your account at any time; see{' '}
        <Link href="/delete-account">Delete your account</Link>.
      </p>
    ),
  },
  {
    id: 'pro',
    title: 'PDF NOVA Pro and payments',
    body: (
      <>
        <p>In the Android app, PDF NOVA Pro is sold through Google Play:</p>
        <ul>
          <li>
            <strong>Monthly and yearly plans</strong> are subscriptions that renew automatically at the end of
            each period until you cancel. You can cancel at any time in Google Play &rarr; Payments &amp;
            subscriptions; Pro stays active until the end of the period already paid.
          </li>
          <li>
            <strong>Lifetime</strong>, when offered, is a one-time purchase that unlocks Pro for as long as
            PDF NOVA Pro is offered.
          </li>
          <li>
            Prices, taxes and any free trial are shown by Google Play before you buy. If a trial is offered,
            the subscription starts at the end of the trial unless you cancel before.
          </li>
          <li>
            Payments, refunds and billing questions are handled by Google under the Google Play terms and
            refund policy. Uninstalling the app does not cancel a subscription.
          </li>
        </ul>
        <p>
          If you sign in, your Pro purchase can be used on your other devices with the same account. If we
          change the price of a subscription, Google Play tells you in advance and you can cancel before the
          new price applies.
        </p>
      </>
    ),
  },
  {
    id: 'web-purchases',
    title: 'Buying on pdf-nova.com',
    body: (
      <>
        <p>
          On the website, PDF NOVA Pro, Pro Lifetime and Enterprise are sold by us. Payments are processed by
          Stripe; we never see or store your card details. You need an account with a verified email address.
          The price, currency and any tax are shown on the <Link href="/pricing">Pricing</Link> page and again
          on the payment page before you pay.
        </p>
        <ul>
          <li>
            <strong>Monthly plans</strong> (Pro, Enterprise) renew automatically every month and are charged
            to your payment method until you cancel. You can cancel at any time in Account &rarr; Manage
            billing; your plan stays active until the end of the month already paid, and no refund is given
            for the rest of that month. You can also switch between Pro and Enterprise there.
          </li>
          <li>
            If a renewal payment fails, Stripe retries it for a short period and your plan stays active
            meanwhile. If it still fails, the subscription ends and your account returns to the Free plan.
          </li>
          <li>
            <strong>Lifetime</strong> is a one-time payment that unlocks Pro on pdf-nova.com for your account
            for as long as PDF NOVA Pro is offered. It is personal and cannot be transferred.
          </li>
          <li>
            If we change the price of a monthly plan, we tell you by email at least 30 days before the new
            price applies, and you can cancel before then.
          </li>
          <li>
            <strong>Yearly plans</strong> (Pro) work like monthly plans but renew and are charged once a year;
            your plan stays active until the end of the year already paid.
          </li>
          <li>
            The <strong>7-day pass</strong> is a one-time payment that unlocks Pro on pdf-nova.com for your
            account for 7 days from the payment. It does not renew. A pass bought while another runs starts
            when the first one ends.
          </li>
        </ul>
        <p>
          <strong>Right of withdrawal (EU and UK consumers).</strong> You normally have 14 days to withdraw
          from a purchase. Because PDF NOVA is supplied online immediately, the payment page asks you to
          request that it starts right away:
        </p>
        <ul>
          <li>
            for a <strong>monthly plan</strong>, you can still withdraw within 14 days of your first payment
            by writing to us; we refund you within 14 days, minus the part of the month you have already used;
          </li>
          <li>
            for <strong>Lifetime</strong>, you expressly agree that access starts immediately and acknowledge
            that you lose your right of withdrawal once it starts.
          </li>
          <li>
            for a <strong>yearly plan</strong>, you can withdraw within 14 days of your first payment by
            writing to us; we refund you within 14 days, minus the part of the year you have already used;
          </li>
          <li>
            for the <strong>7-day pass</strong>, you expressly agree that access starts immediately and
            acknowledge that you lose your right of withdrawal once it starts.
          </li>
        </ul>
        <p>
          A payment that is fully refunded or reversed (chargeback) may end the access it paid for. Outside
          these cases, payments are not refundable unless the law requires it; if something does not work as
          described, contact us first and we will try to fix it or refund you. Receipts and invoices are sent
          by email and are available in Account &rarr; Manage billing.
        </p>
      </>
    ),
  },
  {
    id: 'ads',
    title: 'Ads and rewards',
    body: (
      <p>
        The free app shows ads. Some features can be unlocked by watching an optional rewarded ad. Rewards
        (such as extra documents or AI steps) have no cash value, cannot be transferred and may be cancelled
        if they were obtained by fraud or by working around the ad system.
      </p>
    ),
  },
  {
    id: 'ai',
    title: 'AI features',
    body: (
      <p>
        Summaries, answers, extracted tasks, translations and study material are generated automatically and
        can be incomplete or wrong. Always check them against the document before relying on them. They are
        not legal, medical, financial or other professional advice.
      </p>
    ),
  },
  {
    id: 'results',
    title: 'Conversions, OCR and signatures',
    body: (
      <>
        <p>
          Conversion and text recognition aim for faithful results but cannot be perfect for every document;
          check important output. Redaction removes the content you mark; review the result before sharing it.
        </p>
        <p>
          The signature tools place your signature on a document. Whether a signature is legally valid depends
          on the document and the law of your country. PDF NOVA does not provide qualified or certified
          electronic signatures unless a tool explicitly says so.
        </p>
      </>
    ),
  },
  {
    id: 'third-party',
    title: 'Third-party services',
    body: (
      <p>
        PDF NOVA can connect to services you choose, such as Google Drive, OneDrive, SharePoint, Dropbox, or
        sign-in with Google or Microsoft. Their own terms apply to your use of them. We are not responsible
        for those services or for their availability.
      </p>
    ),
  },
  {
    id: 'ip',
    title: 'Our rights',
    body: (
      <p>
        PDF NOVA, its name, logo, design and software belong to us. We give you a personal, non-exclusive,
        non-transferable right to use the app and website under these terms. Open-source components keep their
        own licences, which take precedence for those components.
      </p>
    ),
  },
  {
    id: 'warranty',
    title: 'No warranty',
    body: (
      <p>
        PDF NOVA is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the extent the law allows,
        we do not promise that it will be uninterrupted, error-free or suitable for a particular purpose.
        Nothing in these terms limits rights you have as a consumer that cannot be waived under the law of
        your country.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <p>
        To the extent the law allows, we are not liable for indirect or consequential loss, loss of data,
        profits or business, and our total liability for any claim is limited to the amount you paid us for
        PDF NOVA in the 12 months before the claim (or USD 10 if you paid nothing). This does not limit
        liability for gross negligence, intentional misconduct, or anything else that cannot be limited by
        law.
      </p>
    ),
  },
  {
    id: 'termination',
    title: 'Ending the agreement',
    body: (
      <p>
        You can stop using PDF NOVA at any time by uninstalling the app and deleting your account. We may
        suspend or end access if you seriously or repeatedly break these terms, or if we stop offering PDF
        NOVA; in that case we will give reasonable notice where possible. App subscriptions are then handled
        under the Google Play refund policy; if we stop offering PDF NOVA Pro on the website, we refund the
        unused part of a monthly plan already paid.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: (
      <p>
        We may update these terms when PDF NOVA changes or the law requires it. The &ldquo;Last updated&rdquo;
        date shows the current version. For important changes we will tell you in the app or on the website
        before they apply. If you keep using PDF NOVA after a change, the new terms apply.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Applicable law',
    body: (
      <p>
        These terms are governed by French law, and the French courts have jurisdiction. If you are a
        consumer, you keep the protection of the mandatory rules of the country where you live and may bring a
        claim before its courts. Before going to court, please contact us so we can try to solve the problem.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        Questions about these terms: <Mail subject="Terms of Use" />.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Terms of Use',
  description:
    'The terms for using the PDF NOVA Android app and pdf-nova.com: your content, acceptable use, PDF NOVA Pro subscriptions, ads, AI features and liability.',
  eyebrow: 'Legal',
  intro: <p>The rules for using the PDF NOVA Android app and pdf-nova.com, in plain language.</p>,
  sections,
};
export default doc;
