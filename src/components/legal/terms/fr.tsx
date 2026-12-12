import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'agreement',
    title: 'Accord',
    body: (
      <p>
        Ces conditions s’appliquent à l’application Android PDF NOVA et au site web pdf-nova.com (ensemble,
        «&nbsp;PDF NOVA&nbsp;»), édités par un développeur indépendant établi en France («&nbsp;nous&nbsp;»).
        En utilisant PDF NOVA, vous acceptez ces conditions et notre{' '}
        <Link href="/privacy">Politique de confidentialité</Link>. Si vous ne les acceptez pas, n’utilisez pas
        PDF NOVA.
      </p>
    ),
  },
  {
    id: 'service',
    title: 'Le service',
    body: (
      <p>
        PDF NOVA fournit des outils pour consulter, créer, modifier, convertir, organiser, signer, protéger et
        comprendre des documents. La plupart des outils sont gratuits ; certaines fonctionnalités ou limites
        plus élevées nécessitent PDF NOVA Pro. Certaines fonctionnalités nécessitent une connexion internet ou
        un serveur, comme indiqué dans chaque outil. Nous améliorons PDF NOVA en continu : des fonctionnalités
        peuvent donc être ajoutées, modifiées ou supprimées. Nous pouvons aussi limiter l’utilisation pour que
        le service reste disponible pour tous (par exemple la taille des fichiers, le nombre de documents ou
        de requêtes d’IA).
      </p>
    ),
  },
  {
    id: 'content',
    title: 'Votre contenu',
    body: (
      <>
        <p>
          Vos documents restent les vôtres. Nous n’en revendiquons aucune propriété. Lorsque vous utilisez une
          fonctionnalité qui envoie du contenu à un serveur, vous nous autorisez, ainsi que nos prestataires,
          à traiter ce contenu uniquement pour renvoyer votre résultat, comme décrit dans la Politique de
          confidentialité.
        </p>
        <p>
          Vous êtes responsable des documents sur lesquels vous travaillez et devez avoir le droit de les
          utiliser, les modifier, les convertir ou les partager. Gardez vos propres copies des fichiers
          importants : PDF NOVA ne modifie jamais l’original que vous ouvrez, mais nous ne pouvons pas
          garantir qu’un fichier stocké uniquement dans l’application ne sera jamais perdu (par exemple si
          vous désinstallez l’application ou effacez son stockage).
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Utilisation acceptable',
    body: (
      <>
        <p>Vous vous engagez à ne pas :</p>
        <ul>
          <li>
            utiliser PDF NOVA pour quoi que ce soit d’illégal, ni pour traiter un contenu que vous n’avez pas
            le droit de traiter ;
          </li>
          <li>retirer la protection de documents que vous n’êtes pas autorisé à ouvrir ou à modifier ;</li>
          <li>créer des documents ou signatures falsifiés, frauduleux ou trompeurs ;</li>
          <li>
            envoyer des logiciels malveillants ou du contenu conçu pour nuire à nos serveurs ou aux autres
            utilisateurs ;
          </li>
          <li>
            surcharger ou attaquer nos serveurs, y accéder par des moyens automatisés au-delà d’un usage
            normal, ni contourner les limites, les publicités ou les récompenses ;
          </li>
          <li>copier, revendre ou rétroconcevoir PDF NOVA, sauf lorsque la loi l’autorise expressément.</li>
        </ul>
        <p>Nous pouvons suspendre l’accès ou un compte qui enfreint ces règles.</p>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Comptes',
    body: (
      <p>
        Un compte est facultatif. Si vous en créez un, fournissez des informations exactes, protégez votre mot
        de passe et prévenez-nous si vous pensez que quelqu’un d’autre a utilisé votre compte. Vous devez
        avoir au moins 13 ans (ou l’âge minimum supérieur dans votre pays) pour créer un compte. Vous pouvez
        supprimer votre compte à tout moment ; voir <Link href="/delete-account">Supprimer votre compte</Link>
        .
      </p>
    ),
  },
  {
    id: 'pro',
    title: 'PDF NOVA Pro et paiements',
    body: (
      <>
        <p>Dans l’application Android, PDF NOVA Pro est vendu via Google Play :</p>
        <ul>
          <li>
            <strong>Les formules mensuelle et annuelle</strong> sont des abonnements qui se renouvellent
            automatiquement à la fin de chaque période jusqu’à votre résiliation. Vous pouvez résilier à tout
            moment dans Google Play &rarr; Paiements et abonnements ; Pro reste actif jusqu’à la fin de la
            période déjà payée.
          </li>
          <li>
            <strong>À vie</strong>, lorsqu’elle est proposée, est un achat unique qui débloque Pro aussi
            longtemps que PDF NOVA Pro est proposé.
          </li>
          <li>
            Les prix, les taxes et tout essai gratuit sont affichés par Google Play avant l’achat. Si un essai
            est proposé, l’abonnement commence à la fin de l’essai, sauf si vous résiliez avant.
          </li>
          <li>
            Les paiements, remboursements et questions de facturation sont gérés par Google selon les
            conditions et la politique de remboursement de Google Play. Désinstaller l’application ne résilie
            pas un abonnement.
          </li>
        </ul>
        <p>
          Si vous vous connectez, votre achat Pro peut être utilisé sur vos autres appareils avec le même
          compte. Si nous modifions le prix d’un abonnement, Google Play vous en informe à l’avance et vous
          pouvez résilier avant l’application du nouveau prix.
        </p>
      </>
    ),
  },
  {
    id: 'web-purchases',
    title: 'Acheter sur pdf-nova.com',
    body: (
      <>
        <p>
          Sur le site, PDF NOVA Pro, Pro à vie et Enterprise sont vendus par nous. Les paiements sont traités
          par Stripe ; nous ne voyons ni ne conservons jamais les données de votre carte. Il vous faut un
          compte avec une adresse e-mail vérifiée. Le prix, la devise et les éventuelles taxes sont indiqués
          sur la page <Link href="/pricing">Tarifs</Link> puis à nouveau sur la page de paiement avant que
          vous payiez.
        </p>
        <ul>
          <li>
            <strong>Les formules mensuelles</strong> (Pro, Enterprise) se renouvellent automatiquement chaque
            mois et sont débitées sur votre moyen de paiement jusqu’à ce que vous résiliiez. Vous pouvez
            résilier à tout moment dans Compte &rarr; Gérer la facturation ; votre formule reste active
            jusqu’à la fin du mois déjà payé, et le reste de ce mois n’est pas remboursé. Vous pouvez aussi y
            passer de Pro à Enterprise et inversement.
          </li>
          <li>
            Si un paiement de renouvellement échoue, Stripe le retente pendant une courte période et votre
            formule reste active entre-temps. S’il échoue toujours, l’abonnement prend fin et votre compte
            repasse à la formule gratuite.
          </li>
          <li>
            <strong>À vie</strong> est un paiement unique qui débloque Pro sur pdf-nova.com pour votre compte
            aussi longtemps que PDF NOVA Pro est proposé. Il est personnel et ne peut pas être transféré.
          </li>
          <li>
            Si nous modifions le prix d’une formule mensuelle, nous vous prévenons par e-mail au moins 30
            jours avant l’application du nouveau prix, et vous pouvez résilier d’ici là.
          </li>
          <li>
            Les <strong>offres annuelles</strong> (Pro) fonctionnent comme les offres mensuelles mais se
            renouvellent et sont facturées une fois par an ; votre offre reste active jusqu’à la fin de
            l’année déjà payée.
          </li>
          <li>
            Le <strong>pass 7 jours</strong> est un paiement unique qui débloque Pro sur pdf-nova.com pour
            votre compte pendant 7 jours à compter du paiement. Il ne se renouvelle pas. Un pass acheté
            pendant qu’un autre est en cours commence à la fin du premier.
          </li>
        </ul>
        <p>
          <strong>Droit de rétractation (consommateurs de l’UE et du Royaume-Uni).</strong> Vous disposez
          normalement de 14 jours pour vous rétracter d’un achat. Comme PDF NOVA est fourni en ligne
          immédiatement, la page de paiement vous demande de solliciter son démarrage sans attendre :
        </p>
        <ul>
          <li>
            pour une <strong>formule mensuelle</strong>, vous pouvez toujours vous rétracter dans les 14 jours
            suivant votre premier paiement en nous écrivant ; nous vous remboursons sous 14 jours, déduction
            faite de la partie du mois déjà utilisée ;
          </li>
          <li>
            pour <strong>À vie</strong>, vous acceptez expressément que l’accès commence immédiatement et
            reconnaissez perdre votre droit de rétractation dès qu’il commence.
          </li>
          <li>
            pour une <strong>offre annuelle</strong>, vous pouvez vous rétracter dans les 14 jours suivant
            votre premier paiement en nous écrivant ; nous vous remboursons sous 14 jours, déduction faite de
            la part de l’année déjà utilisée ;
          </li>
          <li>
            pour le <strong>pass 7 jours</strong>, vous acceptez expressément que l’accès commence
            immédiatement et reconnaissez perdre votre droit de rétractation dès qu’il commence.
          </li>
        </ul>
        <p>
          Un paiement intégralement remboursé ou annulé (rétrofacturation) peut mettre fin à l’accès qu’il
          avait payé. En dehors de ces cas, les paiements ne sont pas remboursables, sauf si la loi l’exige ;
          si quelque chose ne fonctionne pas comme décrit, contactez-nous d’abord et nous essaierons de le
          corriger ou de vous rembourser. Les reçus et factures sont envoyés par e-mail et sont disponibles
          dans Compte &rarr; Gérer la facturation.
        </p>
      </>
    ),
  },
  {
    id: 'ads',
    title: 'Publicités et récompenses',
    body: (
      <p>
        L’application gratuite affiche des publicités. Certaines fonctionnalités peuvent être débloquées en
        regardant une publicité récompensée facultative. Les récompenses (comme des documents ou des étapes
        d’IA supplémentaires) n’ont aucune valeur en espèces, ne sont pas transférables et peuvent être
        annulées si elles ont été obtenues par fraude ou en contournant le système publicitaire.
      </p>
    ),
  },
  {
    id: 'ai',
    title: 'Fonctionnalités d’IA',
    body: (
      <p>
        Les résumés, réponses, tâches extraites, traductions et supports d’étude sont générés automatiquement
        et peuvent être incomplets ou erronés. Vérifiez-les toujours par rapport au document avant de vous y
        fier. Ils ne constituent pas un conseil juridique, médical, financier ou un autre conseil
        professionnel.
      </p>
    ),
  },
  {
    id: 'results',
    title: 'Conversions, OCR et signatures',
    body: (
      <>
        <p>
          La conversion et la reconnaissance de texte visent des résultats fidèles mais ne peuvent pas être
          parfaites pour tous les documents ; vérifiez les résultats importants. Le caviardage supprime le
          contenu que vous marquez ; vérifiez le résultat avant de le partager.
        </p>
        <p>
          Les outils de signature placent votre signature sur un document. La validité juridique d’une
          signature dépend du document et de la loi de votre pays. PDF NOVA ne fournit pas de signatures
          électroniques qualifiées ou certifiées, sauf si un outil l’indique explicitement.
        </p>
      </>
    ),
  },
  {
    id: 'third-party',
    title: 'Services tiers',
    body: (
      <p>
        PDF NOVA peut se connecter à des services que vous choisissez, tels que Google Drive, OneDrive,
        SharePoint, Dropbox, ou la connexion avec Google ou Microsoft. Leurs propres conditions s’appliquent à
        votre utilisation de ces services. Nous ne sommes pas responsables de ces services ni de leur
        disponibilité.
      </p>
    ),
  },
  {
    id: 'ip',
    title: 'Nos droits',
    body: (
      <p>
        PDF NOVA, son nom, son logo, sa conception et son logiciel nous appartiennent. Nous vous accordons un
        droit personnel, non exclusif et non transférable d’utiliser l’application et le site web selon ces
        conditions. Les composants open source conservent leurs propres licences, qui prévalent pour ces
        composants.
      </p>
    ),
  },
  {
    id: 'warranty',
    title: 'Absence de garantie',
    body: (
      <p>
        PDF NOVA est fourni «&nbsp;en l’état&nbsp;» et «&nbsp;selon disponibilité&nbsp;». Dans la mesure où la
        loi le permet, nous ne promettons pas qu’il fonctionnera sans interruption, sans erreur ou qu’il
        conviendra à un usage particulier. Rien dans ces conditions ne limite les droits dont vous disposez en
        tant que consommateur et auxquels il ne peut être renoncé selon la loi de votre pays.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation de responsabilité',
    body: (
      <p>
        Dans la mesure où la loi le permet, nous ne sommes pas responsables des pertes indirectes ou
        consécutives, de la perte de données, de bénéfices ou d’activité, et notre responsabilité totale pour
        toute réclamation est limitée au montant que vous nous avez payé pour PDF NOVA au cours des 12 mois
        précédant la réclamation (ou 10 USD si vous n’avez rien payé). Cela ne limite pas la responsabilité en
        cas de négligence grave, de faute intentionnelle, ou de tout autre cas qui ne peut être limité par la
        loi.
      </p>
    ),
  },
  {
    id: 'termination',
    title: 'Fin de l’accord',
    body: (
      <p>
        Vous pouvez cesser d’utiliser PDF NOVA à tout moment en désinstallant l’application et en supprimant
        votre compte. Nous pouvons suspendre ou mettre fin à l’accès si vous enfreignez gravement ou
        régulièrement ces conditions, ou si nous cessons de proposer PDF NOVA ; dans ce cas, nous vous
        donnerons un préavis raisonnable lorsque c’est possible. Les abonnements de l’application sont alors
        traités selon la politique de remboursement de Google Play ; si nous cessons de proposer PDF NOVA Pro
        sur le site, nous remboursons la partie non utilisée d’une formule mensuelle déjà payée.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Modifications de ces conditions',
    body: (
      <p>
        Nous pouvons mettre à jour ces conditions lorsque PDF NOVA évolue ou que la loi l’exige. La date de
        «&nbsp;Dernière mise à jour&nbsp;» indique la version en vigueur. Pour les changements importants,
        nous vous en informerons dans l’application ou sur le site web avant leur application. Si vous
        continuez à utiliser PDF NOVA après une modification, les nouvelles conditions s’appliquent.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Loi applicable',
    body: (
      <p>
        Ces conditions sont régies par la loi française, et les tribunaux français sont compétents. Si vous
        êtes un consommateur, vous conservez la protection des règles impératives du pays où vous vivez et
        pouvez saisir ses tribunaux. Avant d’aller en justice, merci de nous contacter afin que nous essayions
        de résoudre le problème.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        Questions sur ces conditions : <Mail subject="Conditions d’utilisation" />.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Conditions d’utilisation',
  description:
    'Les conditions d’utilisation de l’application Android PDF NOVA et de pdf-nova.com : votre contenu, utilisation acceptable, abonnements PDF NOVA Pro, publicités, fonctionnalités d’IA et responsabilité.',
  eyebrow: 'Juridique',
  intro: (
    <p>Les règles d’utilisation de l’application Android PDF NOVA et de pdf-nova.com, en langage clair.</p>
  ),
  sections,
};
export default doc;
