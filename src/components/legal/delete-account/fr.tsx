import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'in-app',
    title: 'Supprimer votre compte dans l’application',
    body: (
      <>
        <ol>
          <li>Ouvrez PDF NOVA et appuyez sur le bouton de profil en haut de l’écran.</li>
          <li>
            Allez dans <strong>Sécurité</strong> &rarr; <strong>Supprimer le compte</strong>.
          </li>
          <li>Lisez le résumé, puis confirmez en vous reconnectant (mot de passe, Google ou Microsoft).</li>
        </ol>
        <p>Le compte et ses données sur le serveur sont supprimés immédiatement.</p>
      </>
    ),
  },
  {
    id: 'by-email',
    title: 'Supprimer votre compte sans l’application',
    body: (
      <p>
        Si vous n’avez plus l’application, envoyez un e-mail à{' '}
        <Mail subject="Supprimer mon compte PDF NOVA" /> depuis l’adresse de votre compte, avec l’objet
        «&nbsp;Supprimer mon compte PDF NOVA&nbsp;». Nous pouvons vous demander de confirmer que le compte est
        le vôtre. Nous le supprimons sous 30 jours et le confirmons par e-mail.
      </p>
    ),
  },
  {
    id: 'deleted',
    title: 'Ce qui est supprimé',
    body: (
      <ul>
        <li>
          Votre compte PDF NOVA (adresse e-mail, nom, méthodes de connexion et identifiant utilisateur,
          conservés par Firebase Authentication).
        </li>
        <li>L’enregistrement de votre état Pro et le jeton d’achat Google Play associé au compte.</li>
        <li>Vos préférences d’application synchronisées.</li>
        <li>Tous vos coffres Vault Sync, appareils et documents chiffrés sur notre serveur.</li>
        <li>
          Sur l’appareil depuis lequel vous supprimez : la session de connexion, les clés Vault Sync et chaque
          stockage cloud connecté.
        </li>
      </ul>
    ),
  },
  {
    id: 'kept',
    title: 'Ce qui n’est pas supprimé',
    body: (
      <ul>
        <li>
          <strong>Les documents sur votre téléphone.</strong> Ils ne sont jamais supprimés par la suppression
          du compte. Supprimez-les dans l’application ou désinstallez-la (ou utilisez Paramètres Android
          &rarr; Applications &rarr; PDF NOVA &rarr; Stockage &rarr; Effacer le stockage).
        </li>
        <li>
          <strong>Les abonnements.</strong> Supprimer le compte ne résilie pas un abonnement Google Play.
          Résiliez-le dans Google Play &rarr; Paiements et abonnements.
        </li>
        <li>
          <strong>Les fichiers dans vos propres stockages cloud</strong> (Google Drive, OneDrive, Dropbox)
          restent dans ces stockages.
        </li>
        <li>
          Les enregistrements que Google conserve sur vos achats, et les journaux de serveur de courte durée,
          sont supprimés selon leur calendrier normal (voir la{' '}
          <Link href="/privacy">Politique de confidentialité</Link>).
        </li>
      </ul>
    ),
  },
  {
    id: 'partial',
    title: 'Supprimer seulement certaines données',
    body: (
      <ul>
        <li>
          <strong>Vault Sync uniquement :</strong> dans Paramètres &rarr; Vault Sync, choisissez Supprimer le
          coffre du serveur ; votre compte reste.
        </li>
        <li>
          <strong>Documents et signatures enregistrées :</strong> supprimez-les un par un dans l’application.
        </li>
        <li>
          <strong>Données publicitaires :</strong> modifiez votre choix dans Paramètres &rarr; Choix de
          confidentialité des publicités, ou réinitialisez votre identifiant publicitaire dans les paramètres
          Android.
        </li>
      </ul>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Supprimer votre compte PDF NOVA',
  description:
    'Comment supprimer votre compte PDF NOVA et ses données, depuis l’application Android ou par e-mail, et ce qui est supprimé ou conservé.',
  eyebrow: 'Compte',
  intro: (
    <p>
      Vous pouvez supprimer votre compte PDF NOVA et ses données à tout moment, depuis l’application ou par
      e-mail. L’application PDF NOVA est publiée par Innova Mobile &amp; Web (France) ; contactez <Mail /> pour
      toute question.
    </p>
  ),
  sections,
};
export default doc;
