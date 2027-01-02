import Link from '@/i18n/Link';
import { siteConfig } from '@/config/site';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Qui sommes-nous',
    body: (
      <>
        <p>
          {siteConfig.name} est édité par un développeur indépendant établi en France («&nbsp;nous&nbsp;»).
          Cette politique couvre l’<strong>application Android PDF NOVA</strong> (package{' '}
          <code>com.pdfnova.app</code>) et le site web <strong>pdf-nova.com</strong>. Nous sommes le
          responsable du traitement des données personnelles décrites ici.
        </p>
        <p>
          Contact pour toute question relative à cette politique : <Mail subject="Confidentialité" />.
        </p>
      </>
    ),
  },
  {
    id: 'summary',
    title: 'En bref',
    body: (
      <ul>
        <li>
          La plupart des outils fonctionnent entièrement sur votre téléphone ou dans votre navigateur. Ces
          fichiers ne sont jamais envoyés.
        </li>
        <li>
          Un fichier ou un texte ne quitte votre appareil que lorsque vous lancez une fonctionnalité qui
          nécessite un serveur (IA dans le cloud, conversion dans le cloud, stockages cloud, Vault Sync).
          L’application vous demande d’abord et vous indique ce qui sera envoyé.
        </li>
        <li>
          Vous n’avez pas besoin de compte. Sans compte, nous ne conservons aucune donnée personnelle vous
          concernant sur nos serveurs.
        </li>
        <li>
          L’application Android gratuite affiche des publicités Google. Les publicités ne reçoivent jamais vos
          documents. Pro supprime les publicités.
        </li>
        <li>
          Nous ne vendons pas de données personnelles et nous n’utilisons pas vos documents pour entraîner des
          modèles d’IA.
        </li>
      </ul>
    ),
  },
  {
    id: 'files',
    title: 'Vos documents',
    body: (
      <>
        <p>
          <strong>Application Android.</strong> La lecture, la numérisation, l’OCR, l’édition, la signature,
          le caviardage, les outils de pages, la conversion depuis et vers des images et du texte, la
          comparaison, la lecture à voix haute et la recherche IA sur l’appareil s’exécutent sur votre
          téléphone. Les fichiers que vous ouvrez sont copiés dans le stockage privé de l’application ;
          l’original, ailleurs, n’est jamais modifié. La sauvegarde Android et le transfert d’appareil sont
          désactivés pour l’application : ces fichiers ne se retrouvent donc pas dans votre sauvegarde Google.
          Les signatures enregistrées ne sont conservées que si vous cochez «&nbsp;Enregistrer au
          coffre&nbsp;». Les mots de passe des PDF ne sont conservés qu’en mémoire. Les fichiers de travail
          temporaires sont supprimés à chaque lancement.
        </p>
        <p>
          <strong>Site web.</strong> Les outils locaux (par exemple Fusionner, Diviser, Compresser, OCR,
          Protéger et le convertisseur PDF vers Word dans le navigateur) traitent le fichier dans votre
          navigateur et n’envoient rien. Pour survivre à l’actualisation de la page, le PDF ouvert et sa
          dernière version enregistrée sont conservés dans le stockage de votre navigateur (IndexedDB) pendant
          24 heures au maximum, et supprimés lorsque vous choisissez Fermer le document. Les signatures
          enregistrées ne sont conservées que si vous l’acceptez.
        </p>
      </>
    ),
  },
  {
    id: 'server-features',
    title: 'Fonctionnalités qui envoient des données à un serveur',
    body: (
      <>
        <p>
          Elles ne s’exécutent que lorsque vous les lancez. Dans l’application, le mode hors ligne les
          désactive toutes.
        </p>
        <ul>
          <li>
            <strong>IA dans le cloud</strong> (résumés, questions, tâches et supports d’étude au-delà du mode
            sur l’appareil) : l’application envoie les passages du document correspondant à votre demande,
            ainsi que votre question, au serveur PDF NOVA, qui les transmet à un fournisseur de modèle d’IA
            (Cloudflare Workers AI, ou Groq lorsqu’il est activé). Le fichier entier n’est pas envoyé.
            L’application demande d’abord votre consentement ; vous pouvez le retirer dans les Paramètres.
            Nous ne conservons ni les textes, ni les questions, ni les réponses. Sur le site web, les
            fonctionnalités d’IA (lorsqu’elles sont disponibles) envoient le texte extrait, le nom du fichier
            et votre question à notre fournisseur d’IA, Groq.
          </li>
          <li>
            <strong>Conversion dans le cloud</strong> (par exemple Word, Excel ou PowerPoint vers et depuis
            PDF lorsque le convertisseur sur l’appareil ne peut pas le faire) : le fichier choisi est envoyé
            en HTTPS à notre serveur de conversion (LibreOffice) ou, pour certains formats, à Adobe PDF
            Services, puis supprimé une fois le résultat renvoyé. L’application demande avant le premier
            envoi. Les convertisseurs serveur du site web fonctionnent de la même manière ; un moteur
            optionnel haute fidélité peut utiliser CloudConvert. Chaque outil indique avant l’envoi que le
            fichier quittera votre navigateur.
          </li>
          <li>
            <strong>Page web vers PDF</strong> (application) : l’application télécharge l’adresse que vous
            saisissez directement depuis ce site web.
          </li>
          <li>
            <strong>Stockages cloud</strong> (Google Drive, OneDrive, SharePoint, Dropbox) : les fichiers
            circulent directement entre votre appareil et le stockage que vous avez connecté ; ils ne passent
            pas par nos serveurs. Les jetons d’accès sont conservés dans le stockage chiffré de l’application
            et supprimés lorsque vous vous déconnectez. L’application n’ouvre que les fichiers que vous
            choisissez et n’enregistre que là où vous le demandez. Sur pdf-nova.com, vous vous connectez sur
            la page Google, Dropbox ou Microsoft du stockage lui-même ; l’accès accordé n’est conservé que
            dans la mémoire de l’onglet du navigateur ouvert et est oublié lorsque vous vous déconnectez ou
            fermez l’onglet.
          </li>
          <li>
            <strong>Vault Sync</strong> (application, avec un compte) : les documents sont chiffrés sur votre
            appareil avant l’envoi. Notre serveur ne stocke que des données chiffrées et ne peut lire ni vos
            documents ni leurs noms.
          </li>
        </ul>
        <p>
          Les fournisseurs externes appliquent leurs propres conditions de conservation ; nous les choisissons
          et les configurons de sorte que le contenu ne serve qu’à renvoyer votre résultat.
        </p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Comptes',
    body: (
      <>
        <p>Tous les outils locaux fonctionnent sans compte.</p>
        <p>
          <strong>Compte de l’application (facultatif).</strong> La connexion (e-mail et mot de passe, Google
          ou Microsoft) est gérée par Google Firebase Authentication, qui conserve votre adresse e-mail, votre
          nom, votre fournisseur de connexion et un identifiant utilisateur. Notre serveur ne stocke que ce
          dont les fonctions du compte ont besoin : votre identifiant utilisateur, l’état de votre achat
          Google Play (pour vous donner Pro sur tous vos appareils), de petites préférences de l’application
          et les données Vault Sync, qui sont chiffrées. Vous pouvez supprimer le compte dans l’application à
          tout moment ; voir <Link href="/delete-account">Supprimer votre compte</Link>.
        </p>
        <p>
          <strong>Compte du site web (facultatif).</strong> Sur pdf-nova.com, vous pouvez vous inscrire avec
          une adresse e-mail et un mot de passe, ou continuer avec Google, Microsoft ou Facebook. Nous
          stockons votre adresse e-mail, votre nom, un mot de passe haché (jamais le mot de passe lui-même) ou
          le fournisseur de connexion utilisé, votre formule, et vos sessions actives (avec l’adresse IP et le
          type de navigateur, afin que vous puissiez voir vos appareils et les déconnecter). Lorsque vous
          continuez avec Google, Microsoft ou Facebook, ce fournisseur ne partage que votre nom, votre adresse
          e-mail et le lien de votre photo de profil ; nous ne demandons rien d’autre et ne publions ni ne
          lisons jamais rien dans ce compte. Vous pouvez à tout moment dissocier un fournisseur ou supprimer
          votre compte depuis votre page Compte.
        </p>
        <p>
          L’utilisation par PDF NOVA des informations reçues des API Google (connexion et Google Drive)
          respecte la{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , y compris les exigences d’utilisation limitée. Les fichiers Google Drive que vous ouvrez ou
          enregistrez ne sont jamais envoyés à notre serveur, utilisés à des fins publicitaires ni utilisés
          pour entraîner des modèles d’IA.
        </p>
      </>
    ),
  },
  {
    id: 'purchases',
    title: 'Achats',
    body: (
      <p>
        PDF NOVA Pro dans l’application est vendu via Google Play. Google gère le paiement ; nous ne voyons
        jamais vos données de carte ou de compte bancaire. L’application et notre serveur reçoivent de Google
        Play le produit, le jeton d’achat et son état afin que nous puissions vérifier que Pro est actif. La
        politique de confidentialité de Google s’applique au paiement.
      </p>
    ),
  },
  {
    id: 'ads',
    title: 'Publicité (application Android gratuite)',
    body: (
      <>
        <p>
          La version gratuite de l’application affiche des publicités de <strong>Google AdMob</strong>, y
          compris des publicités récompensées facultatives qui débloquent des documents ou des étapes d’IA
          supplémentaires. Pour diffuser et mesurer les publicités et prévenir la fraude, Google peut
          collecter l’identifiant publicitaire de votre appareil, votre adresse IP, des informations sur
          l’appareil et l’application, ainsi que la façon dont vous interagissez avec les publicités. Les
          demandes de publicité faites par PDF NOVA n’incluent jamais vos documents ni leur contenu.
        </p>
        <p>
          Dans l’Espace économique européen, au Royaume-Uni et en Suisse, votre consentement vous est demandé
          avant l’affichage de publicités personnalisées, et vous pouvez modifier votre choix à tout moment
          dans Réglages &rarr; «&nbsp;Choix de confidentialité publicitaire&nbsp;». Vous pouvez aussi
          réinitialiser ou supprimer votre identifiant publicitaire dans les paramètres Android. Lorsque vous
          regardez une publicité récompensée, Google la confirme à notre serveur afin que la récompense ne
          puisse pas être falsifiée ; nous conservons cette confirmation avec un identifiant d’installation
          aléatoire (ou votre identifiant de compte), le type de récompense et l’heure. Pro supprime toutes
          les publicités.
        </p>
        <p>
          En savoir plus :{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            comment Google utilise les informations provenant d’applications qui utilisent ses services
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'website-ads',
    title: 'Publicité (site web)',
    body: (
      <>
        <p>
          Les visiteurs du forfait gratuit de pdf-nova.com peuvent voir des annonces{' '}
          <strong>Google AdSense</strong> sous les outils et entre les sections des pages. Les forfaits
          payants (Pro, À vie, Enterprise) ne voient aucune annonce. Pour afficher et mesurer les annonces et
          prévenir la fraude, Google et ses partenaires peuvent utiliser des cookies ou des technologies
          similaires et recevoir votre adresse IP et des informations sur votre navigateur, et &mdash; avec
          votre consentement lorsque la loi l’exige (Espace économique européen, Royaume-Uni, Suisse) &mdash;
          les utiliser pour personnaliser les annonces. Vous pouvez donner, refuser ou modifier votre
          consentement à tout moment dans le message de consentement de Google. Les demandes d’annonces
          n’incluent jamais vos documents ni leur contenu.
        </p>
        <p>
          Pour chaque emplacement publicitaire, nous comptons, par jour, combien d’annonces ont été demandées
          et si une annonce a été affichée. Ces compteurs ne contiennent aucun identifiant, adresse IP, compte
          ni adresse de page.
        </p>
        <p>
          En savoir plus&nbsp;:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            comment Google utilise les informations des sites qui utilisent ses services
          </a>
          . Vous pouvez désactiver les annonces personnalisées sur{' '}
          <a href="https://adssettings.google.com" rel="noopener noreferrer">
            adssettings.google.com
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies du site web et stockage du navigateur',
    body: (
      <>
        <p>
          En dehors des cookies publicitaires que Google peut déposer pour les visiteurs du forfait gratuit
          (voir «&nbsp;Publicité (site web)&nbsp;», avec consentement lorsque requis), le site web n’utilise
          aucun cookie d’analyse et aucun autre traceur tiers (ses propres statistiques de fréquentation
          n’utilisent pas de cookies, voir «&nbsp;Données techniques et journaux&nbsp;»). Il utilise
          uniquement&nbsp;:
        </p>
        <ul>
          <li>
            le stockage local de votre navigateur pour des préférences comme le thème clair ou sombre et les
            polices récentes ;
          </li>
          <li>IndexedDB pour la récupération de document pendant 24 heures décrite plus haut ;</li>
          <li>
            lorsque les comptes du site web ouvriront, un cookie de connexion (
            <code>pdfnova.session_token</code>, valable 7 jours) qui vous garde connecté.
          </li>
        </ul>
        <p>
          Ils sont strictement nécessaires aux fonctionnalités que vous utilisez et ne demandent aucun
          consentement. Les cookies publicitaires relèvent du message de consentement de Google.
        </p>
        <p>
          <strong>Vidéo tutoriel (YouTube).</strong> La page «&nbsp;Modifier le texte d’un PDF&nbsp;» peut
          afficher une vidéo tutoriel hébergée sur YouTube. Rien n’est chargé depuis YouTube tant que vous ne
          cliquez pas sur la vidéo. Lorsque vous cliquez dessus, le lecteur se charge depuis
          youtube-nocookie.com, le mode de confidentialité renforcée de YouTube&nbsp;: Google reçoit alors
          votre adresse IP et des informations sur votre navigateur, et peut enregistrer des données sur votre
          appareil pour lire la vidéo, en vertu de la propre politique de confidentialité de Google.
        </p>
      </>
    ),
  },
  {
    id: 'technical',
    title: 'Données techniques et journaux',
    body: (
      <>
        <p>
          Comme tout service en ligne, nos serveurs reçoivent votre adresse IP et des informations de base sur
          la requête (heure, adresse demandée, version du navigateur ou de l’application, résultat). Nous les
          utilisons pour fournir le service, limiter les abus (par exemple par des limites de requêtes par
          adresse IP) et corriger les erreurs, et nous ne les conservons que peu de temps. Nous n’enregistrons
          jamais le contenu des documents, le texte extrait, les noms de fichiers, les mots de passe ni les
          questions et réponses de l’IA. L’application Android ne contient aucun SDK d’analyse ni de rapport
          de plantage.
        </p>
        <p>
          <strong>Statistiques d’utilisation de l’application Android.</strong> Sauf si vous les désactivez
          dans l’application (Réglages &rarr; «&nbsp;Partager des statistiques d’utilisation anonymes&nbsp;»),
          l’application Android envoie à notre serveur des comptages anonymes des fonctionnalités utilisées
          (par exemple «&nbsp;fusion utilisée 2 fois&nbsp;») avec la version de l’application, lorsque
          l’application passe en arrière-plan. Ils ne contiennent aucun identifiant d’utilisateur, d’appareil,
          d’installation ni publicitaire, aucune adresse IP, aucun document, nom de fichier ni texte, et ne
          peuvent pas être reliés à vous. Rien n’est envoyé en mode hors ligne.
        </p>
        <p>
          <strong>Statistiques de fréquentation du site web.</strong> Pour savoir combien de personnes
          visitent pdf-nova.com et quels outils sont utilisés, le site envoie à notre propre serveur une brève
          notification lorsqu’une page est ouverte (quelle page, sans rien de ce qui suit son adresse et, pour
          la première page d’une visite, le nom du site web d’où vous venez, par exemple google.com),
          lorsqu’un outil termine une tâche (le nom de l’outil et si elle a réussi) et lorsqu’une requête est
          refusée parce qu’elle nécessite une formule payante. Le serveur note également si l’appareil est un
          téléphone, une tablette ou un ordinateur, d’après la version du navigateur. Cette notification ne
          contient rien sur vos fichiers : ni noms, ni contenus, ni textes, ni tailles, ni réglages. Aucun
          cookie ni stockage du navigateur n’est utilisé et aucun tiers n’est impliqué. Chaque notification
          est aussi conservée dans un journal des visites avec votre adresse IP, le pays auquel elle
          correspond (recherché sur notre propre serveur dans une copie de la base DB-IP : l’adresse n’est
          donc envoyée à personne), l’heure, le type d’appareil, son système d’exploitation et le navigateur
          (Android et Chrome, par exemple), le site d’où vous venez sur la première page d’une visite
          (google.com, par exemple), la page ou l’outil, la réussite ou l’échec de l’outil et, si vous êtes
          connecté, votre compte et votre formule. Ce journal sert à la sécurité, à la prévention des abus et
          à savoir de quels pays viennent nos visiteurs ; seuls nos Super Admins et Admins peuvent le
          consulter, et chaque entrée est supprimée au bout de 30 jours. Les statistiques conservées plus
          longtemps contiennent le pays mais jamais l’adresse : pour les visiteurs sans compte, le serveur
          transforme l’adresse IP et la version du navigateur en un code aléatoire qui change chaque jour (la
          clé est supprimée à minuit) ; pour les utilisateurs connectés, la statistique est liée au compte et
          à sa formule. Si votre navigateur envoie Global Privacy Control ou Do Not Track, rien n’est
          enregistré.
        </p>
        <p>
          <strong>Téléchargements gratuits de Modifier un PDF.</strong> Pour compter les 3 téléchargements
          gratuits par jour de Modifier un PDF, notre serveur conserve, pour le jour en cours et la veille
          seulement, le nombre de téléchargements associé au même type de code aléatoire quotidien (ou à votre
          compte si vous êtes connecté). Il ne contient aucune adresse IP et rien sur vos fichiers.
        </p>
      </>
    ),
  },
  {
    id: 'permissions',
    title: 'Autorisations Android',
    body: (
      <ul>
        <li>
          <strong>Appareil photo</strong> : uniquement pour le scanner de documents, demandée lors de la
          première utilisation.
        </li>
        <li>
          <strong>Internet et état du réseau</strong> : publicités, achats et fonctionnalités en ligne
          facultatives ci-dessus.
        </li>
        <li>
          <strong>Biométrie</strong> (verrouillage facultatif de l’application) : la vérification est
          effectuée par Android ; PDF NOVA ne reçoit ni ne stocke jamais de données biométriques.
        </li>
      </ul>
    ),
  },
  {
    id: 'providers',
    title: 'Prestataires de services',
    body: (
      <>
        <p>Nous faisons appel à ces prestataires, chacun uniquement pour la finalité indiquée :</p>
        <ul>
          <li>
            <strong>Google</strong> (Firebase Authentication, AdMob, Google Play Billing) : comptes,
            publicités, achats.
          </li>
          <li>
            <strong>Cloudflare</strong> : héberge le serveur de l’application (données de compte, Vault Sync,
            requêtes d’IA) et exécute Cloudflare Workers AI.
          </li>
          <li>
            <strong>Groq</strong> et <strong>Anthropic</strong> : réponses de l’IA, lorsque ces moteurs sont
            activés.
          </li>
          <li>
            <strong>Adobe PDF Services</strong> et <strong>CloudConvert</strong> : certaines conversions dans
            le cloud, lorsqu’ils sont activés.
          </li>
          <li>
            <strong>OVH</strong> (France) : héberge pdf-nova.com et notre propre serveur de conversion.
          </li>
          <li>
            <strong>YouTube</strong> (Google)&nbsp;: le lecteur de la vidéo tutoriel de la page
            «&nbsp;Modifier le texte d’un PDF&nbsp;», uniquement après un clic sur la vidéo.
          </li>
          <li>
            <strong>Google, Microsoft, Dropbox</strong> : uniquement si vous connectez votre propre stockage
            cloud ou vous connectez avec eux ; leurs politiques de confidentialité s’appliquent à ces comptes.
          </li>
        </ul>
        <p>
          Certains prestataires traitent des données en dehors de votre pays, notamment aux États-Unis.
          Lorsque la loi l’exige, les transferts reposent sur les clauses contractuelles types des
          prestataires ou des garanties équivalentes.
        </p>
      </>
    ),
  },
  {
    id: 'legal-bases',
    title: 'Pourquoi nous utilisons vos données (bases légales)',
    body: (
      <ul>
        <li>
          Pour fournir les fonctionnalités que vous demandez, votre compte et Pro (exécution d’un contrat).
        </li>
        <li>
          Pour envoyer du contenu à l’IA ou à la conversion dans le cloud, et pour les publicités
          personnalisées lorsque cela est requis (votre consentement).
        </li>
        <li>
          Pour la sécurité, la prévention de la fraude, la correction des erreurs, les statistiques agrégées
          de fréquentation du site web et d’utilisation de l’application Android, et le journal des visites
          (nos intérêts légitimes).
        </li>
        <li>Pour conserver les enregistrements exigés par la loi (obligation légale).</li>
      </ul>
    ),
  },
  {
    id: 'retention',
    title: 'Durée de conservation des données',
    body: (
      <ul>
        <li>
          Fichiers sur votre appareil : jusqu’à ce que vous les supprimiez ou désinstalliez l’application.
        </li>
        <li>Fichiers envoyés pour conversion ou IA : uniquement pendant le traitement de la demande.</li>
        <li>
          Données de compte, état Pro, préférences et données Vault Sync : jusqu’à la suppression du compte
          (ou du coffre).
        </li>
        <li>
          Confirmations de publicités récompensées : aussi longtemps que nécessaire pour prévenir la fraude
          aux récompenses.
        </li>
        <li>Journaux du serveur : peu de temps, pour la sécurité et le dépannage.</li>
        <li>
          Journal des visites du site web (adresse IP, pays, type d’appareil, système d’exploitation,
          navigateur, site de provenance, page ou outil) : 30 jours, puis supprimé.
        </li>
        <li>
          Statistiques de fréquentation du site web (sans adresse IP) : jusqu’à 13 mois, puis supprimées.
        </li>
        <li>Comptages d’utilisation de l’application Android : jusqu’à 3 mois, puis supprimés.</li>
        <li>
          Demandes d’assistance (site web) : les fichiers joints 90 jours après la clôture de la demande, la
          demande elle-même 2 ans après sa clôture ; les deux immédiatement si vous supprimez votre compte.
        </li>
      </ul>
    ),
  },
  {
    id: 'security',
    title: 'Sécurité',
    body: (
      <p>
        Tout le trafic utilise HTTPS. Vault Sync est chiffré de bout en bout. Les jetons des stockages cloud
        et les clés Vault Sync sont protégés par l’Android Keystore. Les actions sensibles sur le compte vous
        demandent de vous reconnecter. Aucun système n’est parfaitement sûr ; si une violation touche vos
        données, nous vous en informerons, ainsi que les autorités, comme la loi l’exige.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Vos droits',
    body: (
      <>
        <p>
          Vous pouvez demander à accéder à vos données personnelles, à les corriger, à les exporter ou à les
          supprimer, vous opposer à leur utilisation ou la limiter, et retirer votre consentement à tout
          moment (cela n’affecte pas ce qui a été fait auparavant). Beaucoup de ces droits sont intégrés :
          supprimer des documents et des signatures dans l’application, supprimer votre compte, modifier vos
          choix de publicité ou désactiver les fonctionnalités cloud.
        </p>
        <p>
          Pour tout autre cas, écrivez à <Mail subject="Demande relative à la confidentialité" />. Nous
          répondons sous 30 jours. Vous pouvez aussi déposer une réclamation auprès de votre autorité de
          protection des données (en France la CNIL ; ailleurs, l’autorité de votre pays).
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Enfants',
    body: (
      <p>
        PDF NOVA ne s’adresse pas aux enfants de moins de 13 ans (ou à l’âge minimum supérieur dans votre
        pays) et nous ne collectons pas sciemment leurs données personnelles. Si vous pensez qu’un enfant a
        créé un compte, contactez-nous et nous le supprimerons.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Modifications de cette politique',
    body: (
      <p>
        Nous mettrons cette page à jour lorsque le produit évolue, avec une nouvelle date de «&nbsp;Dernière
        mise à jour&nbsp;». Si une modification affecte la façon dont nous utilisons des données que vous nous
        avez déjà fournies, nous vous en informerons dans l’application ou sur le site web avant son entrée en
        vigueur.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Politique de confidentialité',
  description:
    'Comment l’application Android PDF NOVA et pdf-nova.com traitent vos fichiers et vos données personnelles : ce qui reste sur votre appareil, ce qui atteint un serveur et quand, la publicité, les comptes et vos droits.',
  eyebrow: 'Confidentialité par conception',
  intro: (
    <p>
      PDF NOVA est conçu pour que vos documents restent sur votre appareil. Cette page explique ce que nous
      traitons, quand et pourquoi. Voir aussi les <Link href="/terms">Conditions d’utilisation</Link>.
    </p>
  ),
  sections,
};
export default doc;
