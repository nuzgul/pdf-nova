import Link from '@/i18n/Link';
import { siteConfig } from '@/config/site';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Chi siamo',
    body: (
      <>
        <p>
          {siteConfig.name} è pubblicato da uno sviluppatore individuale con sede in Francia («noi»). Questa
          informativa riguarda l’<strong>app Android PDF NOVA</strong> (pacchetto <code>com.pdfnova.app</code>
          ) e il sito <strong>pdf-nova.com</strong>. Siamo il titolare del trattamento dei dati personali qui
          descritti.
        </p>
        <p>
          Contatto per qualsiasi cosa in questa informativa: <Mail subject="Privacy" />.
        </p>
      </>
    ),
  },
  {
    id: 'summary',
    title: 'In breve',
    body: (
      <ul>
        <li>
          La maggior parte degli strumenti funziona interamente sul tuo telefono o nel tuo browser. Quei file
          non vengono mai caricati.
        </li>
        <li>
          Un file o un testo lascia il tuo dispositivo solo quando avvii una funzione che richiede un server
          (IA nel cloud, conversione nel cloud, cloud drive, Vault Sync). L’app te lo chiede prima e ti dice
          cosa verrà inviato.
        </li>
        <li>
          Non ti serve un account. Senza account, non conserviamo sui nostri server alcun dato personale su di
          te.
        </li>
        <li>
          L’app Android gratuita mostra annunci di Google. Gli annunci non ricevono mai i tuoi documenti. Pro
          rimuove gli annunci.
        </li>
        <li>Non vendiamo dati personali e non usiamo i tuoi documenti per addestrare modelli di IA.</li>
      </ul>
    ),
  },
  {
    id: 'files',
    title: 'I tuoi documenti',
    body: (
      <>
        <p>
          <strong>App Android.</strong> Visualizzazione, scansione, OCR, modifica, firma, oscuramento,
          strumenti per le pagine, conversione da e verso immagini e testo, confronto, lettura ad alta voce e
          la ricerca con IA sul dispositivo funzionano sul tuo telefono. I file che apri vengono copiati
          nell’archivio privato dell’app; l’originale, dov’è, non viene mai modificato. Il backup di Android e
          il trasferimento del dispositivo sono disattivati per l’app, quindi questi file non finiscono nel
          tuo backup di Google. Le firme salvate vengono conservate solo se selezioni «Salva nel vault». Le
          password dei PDF restano solo in memoria. I file di lavoro temporanei vengono eliminati a ogni
          avvio.
        </p>
        <p>
          <strong>Sito web.</strong> Gli strumenti locali (ad esempio Unisci, Dividi, Comprimi, OCR, Proteggi
          e il convertitore da PDF a Word nel browser) elaborano il file nel tuo browser e non caricano nulla.
          Per sopravvivere all’aggiornamento della pagina, il PDF aperto e la sua ultima versione salvata
          vengono conservati nell’archivio del tuo browser (IndexedDB) per un massimo di 24 ore e rimossi
          quando scegli Chiudi documento. Le firme salvate vengono conservate solo se lo scegli.
        </p>
      </>
    ),
  },
  {
    id: 'server-features',
    title: 'Funzioni che inviano dati a un server',
    body: (
      <>
        <p>Si attivano solo quando le avvii. Nell’app, la modalità offline le disattiva tutte.</p>
        <ul>
          <li>
            <strong>IA nel cloud</strong> (riassunti, domande, attività e materiale di studio oltre la
            modalità sul dispositivo): l’app invia i passaggi del documento che corrispondono alla tua
            richiesta, più la tua domanda, al server di PDF NOVA, che li inoltra a un fornitore di modelli di
            IA (Cloudflare Workers AI, o Groq quando abilitato). Il file intero non viene inviato. L’app
            chiede prima il tuo consenso; puoi revocarlo nelle Impostazioni. Non conserviamo i testi, le
            domande o le risposte. Sul sito, le funzioni di IA (quando disponibili) inviano il testo estratto,
            il nome del file e la tua domanda al nostro fornitore di IA, Groq.
          </li>
          <li>
            <strong>Conversione nel cloud</strong> (ad esempio da e verso PDF per Word, Excel o PowerPoint
            quando il convertitore sul dispositivo non può farlo): il file che hai scelto viene caricato via
            HTTPS sul nostro server di conversione (LibreOffice) oppure, per alcuni formati, su Adobe PDF
            Services, e viene eliminato dopo la restituzione del risultato. L’app chiede prima del primo
            caricamento. I convertitori lato server del sito funzionano allo stesso modo; un motore opzionale
            ad alta fedeltà può usare CloudConvert. Ogni strumento indica, prima del caricamento, che il file
            lascerà il tuo browser.
          </li>
          <li>
            <strong>Pagina web in PDF</strong> (app): l’app scarica l’indirizzo che inserisci direttamente da
            quel sito web.
          </li>
          <li>
            <strong>Cloud drive</strong> (Google Drive, OneDrive, SharePoint, Dropbox): i file passano
            direttamente tra il tuo dispositivo e il drive che hai collegato; non transitano dai nostri
            server. I token di accesso sono conservati nell’archivio cifrato dell’app e vengono eliminati
            quando scolleghi il drive. L’app apre solo i file che scegli e salva solo dove lo chiedi. Su
            pdf-nova.com accedi dalla pagina Google, Dropbox o Microsoft del drive stesso; l’accesso che
            concede resta solo nella memoria della scheda del browser aperta e viene dimenticato quando
            scolleghi il drive o chiudi la scheda.
          </li>
          <li>
            <strong>Vault Sync</strong> (app, con un account): i documenti sono cifrati sul tuo dispositivo
            prima del caricamento. Il nostro server memorizza solo dati cifrati e non può leggere i tuoi
            documenti né i loro nomi.
          </li>
        </ul>
        <p>
          I fornitori esterni applicano i propri termini di conservazione; li scegliamo e li configuriamo in
          modo che i contenuti siano usati solo per restituirti il risultato.
        </p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Account',
    body: (
      <>
        <p>Ogni strumento locale funziona senza un account.</p>
        <p>
          <strong>Account dell’app (facoltativo).</strong> L’accesso (email e password, Google o Microsoft) è
          gestito da Google Firebase Authentication, che conserva il tuo indirizzo email, il nome, il
          fornitore di accesso e un ID utente. Il nostro server memorizza solo ciò che serve alle funzioni
          dell’account: il tuo ID utente, lo stato dell’acquisto su Google Play (per darti Pro su ogni
          dispositivo), piccole preferenze dell’app e i dati di Vault Sync, che sono cifrati. Puoi eliminare
          l’account nell’app in qualsiasi momento; vedi{' '}
          <Link href="/delete-account">Elimina il tuo account</Link>.
        </p>
        <p>
          <strong>Account del sito (facoltativo).</strong> Su pdf-nova.com puoi registrarti con email e
          password, o continuare con Google, Microsoft o Facebook. Conserviamo il tuo indirizzo email, il
          nome, una password con hash (mai la password in chiaro) o il fornitore di accesso che hai usato, il
          tuo piano e le tue sessioni attive (con l’indirizzo IP e il tipo di browser, così puoi vedere ed
          eseguire la disconnessione dei tuoi dispositivi). Quando continui con Google, Microsoft o Facebook,
          quel fornitore condivide solo il tuo nome, l’indirizzo email e il link all’immagine del profilo; non
          chiediamo nient’altro e non pubblichiamo né leggiamo mai nulla in quell’account. Puoi scollegare un
          fornitore o eliminare il tuo account dalla pagina Account in qualsiasi momento.
        </p>
        <p>
          L’uso da parte di PDF NOVA delle informazioni ricevute dalle API di Google (accesso e Google Drive)
          rispetta la{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , compresi i requisiti di Uso limitato. I file di Google Drive che apri o salvi non vengono mai
          inviati al nostro server, usati per la pubblicità o usati per addestrare modelli di IA.
        </p>
      </>
    ),
  },
  {
    id: 'purchases',
    title: 'Acquisti',
    body: (
      <p>
        PDF NOVA Pro nell’app è venduto tramite Google Play. Google gestisce il pagamento; non vediamo mai i
        dati della tua carta o del tuo conto. L’app e il nostro server ricevono da Google Play il prodotto, il
        token di acquisto e il suo stato, così possiamo verificare che Pro sia attivo. Per il pagamento si
        applica l’informativa sulla privacy di Google.
      </p>
    ),
  },
  {
    id: 'ads',
    title: 'Pubblicità (app Android gratuita)',
    body: (
      <>
        <p>
          La versione gratuita dell’app mostra annunci di <strong>Google AdMob</strong>, compresi annunci con
          ricompensa facoltativi che sbloccano documenti extra o passaggi di IA. Per mostrare e misurare gli
          annunci e per prevenire le frodi, Google può raccogliere l’ID pubblicitario del tuo dispositivo,
          l’indirizzo IP, informazioni sul dispositivo e sull’app e il modo in cui interagisci con gli
          annunci. Le richieste di annunci fatte da PDF NOVA non includono mai i tuoi documenti né il loro
          contenuto.
        </p>
        <p>
          Nello Spazio economico europeo, nel Regno Unito e in Svizzera ti viene chiesto il consenso prima che
          vengano mostrati annunci personalizzati, e puoi cambiare la tua scelta in qualsiasi momento in
          Impostazioni &rarr; «Scelte di privacy per la pubblicità». Puoi anche reimpostare o eliminare il tuo
          ID pubblicitario nelle impostazioni di Android. Quando guardi un annuncio con ricompensa, Google lo
          conferma al nostro server in modo che la ricompensa non possa essere falsificata; conserviamo quella
          conferma insieme a un ID di installazione casuale (o al tuo ID account), al tipo di ricompensa e
          all’orario. Pro rimuove tutti gli annunci.
        </p>
        <p>
          Per saperne di più:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            come Google usa le informazioni delle app che utilizzano i suoi servizi
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'website-ads',
    title: 'Pubblicità (sito web)',
    body: (
      <>
        <p>
          I visitatori del piano gratuito di pdf-nova.com possono vedere annunci di{' '}
          <strong>Google AdSense</strong> sotto gli strumenti e tra le sezioni delle pagine. I piani a
          pagamento (Pro, Lifetime, Enterprise) non vedono annunci. Per mostrare e misurare gli annunci e
          prevenire le frodi, Google e i suoi partner possono usare cookie o tecnologie simili e ricevere il
          tuo indirizzo IP e informazioni sul browser, e &mdash; con il tuo consenso dove la legge lo richiede
          (Spazio economico europeo, Regno Unito, Svizzera) &mdash; usarli per personalizzare gli annunci.
          Puoi dare, rifiutare o modificare il consenso in qualsiasi momento nel messaggio di consenso di
          Google. Le richieste di annunci non includono mai i tuoi documenti né il loro contenuto.
        </p>
        <p>
          Per ogni spazio pubblicitario contiamo, al giorno, quanti annunci sono stati richiesti e se ne è
          stato mostrato uno. Questi contatori non contengono alcun identificativo, indirizzo IP, account o
          indirizzo di pagina.
        </p>
        <p>
          Per saperne di più:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            come Google utilizza le informazioni dei siti che usano i suoi servizi
          </a>
          . Puoi disattivare gli annunci personalizzati su{' '}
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
    title: 'Cookie del sito e archivio del browser',
    body: (
      <>
        <p>
          A parte i cookie pubblicitari che Google può impostare per i visitatori del piano gratuito (vedi
          «Pubblicità (sito web)», con consenso dove richiesto), il sito non usa cookie di analisi né altri
          tracker di terze parti (le sue statistiche di utilizzo non usano cookie, vedi «Dati tecnici e log»).
          Usa solo:
        </p>
        <ul>
          <li>
            l’archivio locale del tuo browser per preferenze come il tema chiaro o scuro e i font recenti;
          </li>
          <li>IndexedDB per il recupero dei documenti entro 24 ore descritto sopra;</li>
          <li>
            quando si apriranno gli account del sito, un cookie di accesso (<code>pdfnova.session_token</code>
            , valido 7 giorni) che ti mantiene connesso.
          </li>
        </ul>
        <p>
          Sono strettamente necessari per le funzioni che usi e non richiedono consenso. I cookie pubblicitari
          sono gestiti dal messaggio di consenso di Google.
        </p>
        <p>
          <strong>Video tutorial (YouTube).</strong> La pagina «Modifica testo PDF» può mostrare un video
          tutorial ospitato su YouTube. Nulla viene caricato da YouTube finché non fai clic sul video. Quando
          ci fai clic, il lettore viene caricato da youtube-nocookie.com, la modalità di privacy avanzata di
          YouTube: Google riceve quindi il tuo indirizzo IP e informazioni sul tuo browser, e può memorizzare
          dati sul tuo dispositivo per riprodurre il video, secondo l’informativa sulla privacy di Google
          stessa.
        </p>
      </>
    ),
  },
  {
    id: 'technical',
    title: 'Dati tecnici e log',
    body: (
      <>
        <p>
          Come ogni servizio online, i nostri server ricevono il tuo indirizzo IP e informazioni di base sulla
          richiesta (orario, indirizzo richiesto, versione del browser o dell’app, esito). Li usiamo per
          erogare il servizio, limitare gli abusi (ad esempio i limiti di richieste per IP) e correggere gli
          errori, e li conserviamo solo per poco tempo. Non registriamo mai il contenuto dei documenti, il
          testo estratto, i nomi dei file, le password né le domande e risposte dell’IA. L’app Android non
          contiene alcun SDK di analisi o di segnalazione dei crash.
        </p>
        <p>
          <strong>Statistiche di utilizzo dell’app Android.</strong> Salvo che tu le disattivi nell’app
          (Impostazioni &rarr; «Condividi statistiche di utilizzo anonime»), l’app Android invia al nostro
          server conteggi anonimi delle funzioni utilizzate (ad esempio «unione usata 2 volte») insieme alla
          versione dell’app, quando l’app passa in background. Non contengono alcun identificativo di utente,
          dispositivo, installazione o pubblicità, nessun indirizzo IP, nessun documento, nome di file o
          testo, e non possono essere collegati a te. In modalità offline non viene inviato nulla.
        </p>
        <p>
          <strong>Statistiche di utilizzo del sito.</strong> Per sapere quante persone visitano pdf-nova.com e
          quali strumenti vengono usati, il sito invia al nostro server una breve notifica quando si apre una
          pagina (quale pagina, senza nulla di ciò che segue il suo indirizzo e, per la prima pagina di una
          visita, il nome del sito web da cui provieni, ad esempio google.com), quando uno strumento termina
          un’operazione (il nome dello strumento e se è andata a buon fine) e quando una richiesta viene
          rifiutata perché richiede un piano a pagamento. Il server annota inoltre se il dispositivo è uno
          smartphone, un tablet o un computer, in base alla versione del browser. Non contiene nulla sui tuoi
          file: né nomi, né contenuti, né testi, né dimensioni, né impostazioni. Non viene usato alcun cookie
          né archivio del browser e non è coinvolta alcuna terza parte. Ogni notifica viene inoltre conservata
          in un registro delle visite con il tuo indirizzo IP, il paese a cui corrisponde (cercato sul nostro
          server in una copia del database DB-IP, quindi l’indirizzo non viene inviato a nessuno), l’ora, il
          tipo di dispositivo, il suo sistema operativo e il browser (ad esempio Android e Chrome), il sito da
          cui arrivi nella prima pagina di una visita (ad esempio google.com), lapagina o lo strumento,
          l’esito dello strumento e, se hai effettuato l’accesso, il tuo account e il tuo piano. Usiamo questo
          registro per la sicurezza, per prevenire gli abusi e per sapere da quali paesi provengono i
          visitatori; solo i nostri Super Admin e Admin possono consultarlo, e ogni voce viene eliminata dopo
          30 giorni. Le statistiche conservate più a lungo contengono il paese ma mai l’indirizzo: per i
          visitatori senza account, il server trasforma l’indirizzo IP e la versione del browser in un codice
          casuale che cambia ogni giorno (la chiave viene eliminata a mezzanotte); per gli utenti connessi la
          statistica è collegata all’account e al suo piano. Se il tuo browser invia Global Privacy Control o
          Do Not Track, non viene registrato nulla.
        </p>
        <p>
          <strong>Download gratuiti di Modifica PDF.</strong> Per contare i 3 download gratuiti al giorno di
          Modifica PDF, il nostro server conserva, solo per il giorno corrente e quello precedente, il numero
          di download insieme allo stesso tipo di codice casuale giornaliero (o al tuo account, se hai
          effettuato l’accesso). Non contiene alcun indirizzo IP né nulla sui tuoi file.
        </p>
      </>
    ),
  },
  {
    id: 'permissions',
    title: 'Autorizzazioni di Android',
    body: (
      <ul>
        <li>
          <strong>Fotocamera</strong>: solo per lo scanner di documenti, richiesta al primo utilizzo.
        </li>
        <li>
          <strong>Internet e stato della rete</strong>: annunci, acquisti e le funzioni online facoltative
          descritte sopra.
        </li>
        <li>
          <strong>Biometria</strong> (blocco dell’app facoltativo): il controllo è eseguito da Android; PDF
          NOVA non riceve né memorizza mai dati biometrici.
        </li>
      </ul>
    ),
  },
  {
    id: 'providers',
    title: 'Fornitori di servizi',
    body: (
      <>
        <p>Usiamo questi fornitori, ciascuno solo per lo scopo indicato:</p>
        <ul>
          <li>
            <strong>Google</strong> (Firebase Authentication, AdMob, Google Play Billing): account, annunci,
            acquisti.
          </li>
          <li>
            <strong>Cloudflare</strong>: ospita il server dell’app (dati dell’account, Vault Sync, richieste
            di IA) e gestisce Cloudflare Workers AI.
          </li>
          <li>
            <strong>Groq</strong> e <strong>Anthropic</strong>: risposte di IA, quando quei motori sono
            abilitati.
          </li>
          <li>
            <strong>Adobe PDF Services</strong> e <strong>CloudConvert</strong>: alcune conversioni nel cloud,
            quando abilitati.
          </li>
          <li>
            <strong>OVH</strong> (Francia): ospita pdf-nova.com e il nostro server di conversione.
          </li>
          <li>
            <strong>YouTube</strong> (Google): il lettore del video tutorial della pagina «Modifica testo
            PDF», solo dopo che fai clic sul video.
          </li>
          <li>
            <strong>Google, Microsoft, Dropbox</strong>: solo se colleghi il tuo cloud drive o accedi con
            loro; per quegli account si applicano le loro informative sulla privacy.
          </li>
        </ul>
        <p>
          Alcuni fornitori trattano i dati fuori dal tuo paese, anche negli Stati Uniti. Dove la legge lo
          richiede, i trasferimenti si basano sulle clausole contrattuali standard dei fornitori o su garanzie
          equivalenti.
        </p>
      </>
    ),
  },
  {
    id: 'legal-bases',
    title: 'Perché usiamo i tuoi dati (basi giuridiche)',
    body: (
      <ul>
        <li>Per fornirti le funzioni che richiedi, il tuo account e Pro (esecuzione di un contratto).</li>
        <li>
          Per inviare contenuti all’IA o alla conversione nel cloud, e per gli annunci personalizzati dove
          richiesto (il tuo consenso).
        </li>
        <li>
          Per la sicurezza, la prevenzione delle frodi, la correzione degli errori, le statistiche aggregate
          di utilizzo del sito e dell’app Android e il registro delle visite (i nostri legittimi interessi).
        </li>
        <li>Per conservare i registri richiesti dalla legge (obbligo legale).</li>
      </ul>
    ),
  },
  {
    id: 'retention',
    title: 'Per quanto tempo conserviamo i dati',
    body: (
      <ul>
        <li>File sul tuo dispositivo: finché non li elimini o disinstalli l’app.</li>
        <li>File inviati per la conversione o l’IA: solo mentre la richiesta è in corso.</li>
        <li>
          Dati dell’account, stato Pro, preferenze e dati di Vault Sync: finché non elimini l’account (o il
          vault).
        </li>
        <li>
          Conferme degli annunci con ricompensa: per il tempo necessario a prevenire le frodi sulle
          ricompense.
        </li>
        <li>Log del server: per poco tempo, per sicurezza e risoluzione dei problemi.</li>
        <li>
          Registro delle visite al sito (indirizzo IP, paese, tipo di dispositivo, sistema operativo, browser,
          sito di provenienza, pagina o strumento): 30 giorni, poi viene eliminato.
        </li>
        <li>Statistiche di utilizzo del sito (senza indirizzi IP): fino a 13 mesi, poi vengono eliminate.</li>
        <li>Conteggi di utilizzo dell’app Android: fino a 3 mesi, poi vengono eliminati.</li>
        <li>
          Richieste di assistenza (sito web): i file allegati 90 giorni dopo la chiusura della richiesta, la
          richiesta stessa 2 anni dopo la chiusura; entrambi subito se elimini il tuo account.
        </li>
      </ul>
    ),
  },
  {
    id: 'security',
    title: 'Sicurezza',
    body: (
      <p>
        Tutto il traffico usa HTTPS. Vault Sync è cifrato end-to-end. I token dei cloud drive e le chiavi di
        Vault Sync sono protetti dall’Android Keystore. Le azioni sensibili sull’account ti chiedono di
        accedere di nuovo. Nessun sistema è perfettamente sicuro; se una violazione riguarda i tuoi dati, ti
        informeremo, così come le autorità, nei modi previsti dalla legge.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'I tuoi diritti',
    body: (
      <>
        <p>
          Puoi chiedere di accedere ai tuoi dati personali, correggerli, esportarli o eliminarli, opporti al
          loro uso o limitarlo e revocare il consenso in qualsiasi momento (ciò non pregiudica quanto fatto
          prima). Molte di queste azioni sono già integrate: elimina documenti e firme nell’app, elimina il
          tuo account, cambia le scelte sugli annunci o disattiva le funzioni cloud.
        </p>
        <p>
          Per qualsiasi altra cosa, scrivi a <Mail subject="Richiesta sulla privacy" />. Rispondiamo entro 30
          giorni. Puoi anche presentare un reclamo alla tua autorità per la protezione dei dati (in Francia la
          CNIL; altrove, l’autorità del tuo paese).
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Minori',
    body: (
      <p>
        PDF NOVA non è rivolto ai minori di 13 anni (o dell’età minima più alta prevista nel tuo paese) e non
        raccogliamo consapevolmente i loro dati personali. Se ritieni che un minore abbia creato un account,
        contattaci e lo elimineremo.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Modifiche a questa informativa',
    body: (
      <p>
        Aggiorneremo questa pagina quando il prodotto cambia, con una nuova data di «Ultimo aggiornamento». Se
        una modifica riguarda il modo in cui usiamo dati che ci hai già fornito, te lo comunicheremo nell’app
        o sul sito prima che abbia effetto.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Informativa sulla privacy',
  description:
    'Come l’app Android PDF NOVA e pdf-nova.com trattano i tuoi file e i tuoi dati personali: cosa resta sul tuo dispositivo, cosa raggiunge un server e quando, annunci, account e i tuoi diritti.',
  eyebrow: 'Privacy per progettazione',
  intro: (
    <p>
      PDF NOVA è progettato in modo che i tuoi documenti restino sul tuo dispositivo. Questa pagina spiega
      cosa trattiamo, quando e perché. Vedi anche le <Link href="/terms">Condizioni d’uso</Link>.
    </p>
  ),
  sections,
};
export default doc;
