import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { LegalDocument, Mail, legalMetadata, type LegalSection } from '@/components/legal/LegalDocument';

export function generateMetadata() {
  return legalMetadata({
    title: 'Delete Your PDF NOVA Account',
    description:
      'How to delete your PDF NOVA account and its data, from the Android app or by email, and what is deleted or kept.',
    path: '/delete-account',
  });
}

const sections: LegalSection[] = [
  {
    id: 'in-app',
    title: 'Delete your account in the app',
    body: (
      <>
        <ol>
          <li>Open PDF NOVA and tap the profile button at the top of the screen.</li>
          <li>
            Go to <strong>Security</strong> &rarr; <strong>Delete account</strong>.
          </li>
          <li>Read the summary, then confirm by signing in again (password, Google or Microsoft).</li>
        </ol>
        <p>The account and its server data are deleted immediately.</p>
      </>
    ),
  },
  {
    id: 'by-email',
    title: 'Delete your account without the app',
    body: (
      <p>
        If you no longer have the app, email <Mail subject="Delete my PDF NOVA account" /> from the address of
        your account, with the subject &ldquo;Delete my PDF NOVA account&rdquo;. We may ask you to confirm
        that the account is yours. We delete it within 30 days and confirm by email.
      </p>
    ),
  },
  {
    id: 'deleted',
    title: 'What is deleted',
    body: (
      <ul>
        <li>
          Your PDF NOVA account (email address, name, sign-in methods and user ID, held by Firebase
          Authentication).
        </li>
        <li>Your Pro status record and the Google Play purchase token linked to the account.</li>
        <li>Your synced app preferences.</li>
        <li>All your Vault Sync vaults, devices and encrypted documents on our server.</li>
        <li>
          On the device you delete from: the sign-in session, Vault Sync keys and every connected cloud drive.
        </li>
      </ul>
    ),
  },
  {
    id: 'kept',
    title: 'What is not deleted',
    body: (
      <ul>
        <li>
          <strong>Documents on your phone.</strong> They are never deleted by account deletion. Remove them in
          the app or uninstall it (or use Android Settings &rarr; Apps &rarr; PDF NOVA &rarr; Storage &rarr;
          Clear storage).
        </li>
        <li>
          <strong>Subscriptions.</strong> Deleting the account does not cancel a Google Play subscription.
          Cancel it in Google Play &rarr; Payments &amp; subscriptions.
        </li>
        <li>
          <strong>Files in your own cloud drives</strong> (Google Drive, OneDrive, Dropbox) stay in those
          drives.
        </li>
        <li>
          Records Google keeps about your purchases, and short-lived server logs, are removed on their normal
          schedule (see the <Link href="/privacy">Privacy Policy</Link>).
        </li>
      </ul>
    ),
  },
  {
    id: 'partial',
    title: 'Delete some data only',
    body: (
      <ul>
        <li>
          <strong>Vault Sync only:</strong> in Settings &rarr; Vault Sync choose Delete vault from server;
          your account stays.
        </li>
        <li>
          <strong>Documents and saved signatures:</strong> delete them one by one in the app.
        </li>
        <li>
          <strong>Ad data:</strong> change your choice in Settings &rarr; Ad privacy choices, or reset your
          advertising ID in Android settings.
        </li>
      </ul>
    ),
  },
];

export default async function DeleteAccountPage() {
  return (
    <LegalDocument
      eyebrow="Account"
      eyebrowIcon={<Icon name="delete" size={14} />}
      title="Delete your PDF NOVA account"
      path="/delete-account"
      intro={
        <p>
          You can delete your PDF NOVA account and its data at any time, from the app or by email. The PDF
          NOVA app is published by an individual developer; contact <Mail /> for any question.
        </p>
      }
      sections={sections}
    />
  );
}
