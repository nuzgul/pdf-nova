import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'agreement',
    title: 'Accordo',
    body: (
      <p>
        Queste condizioni si applicano all’app Android PDF NOVA e al sito pdf-nova.com (insieme, «PDF NOVA»),
        pubblicati da uno sviluppatore individuale con sede in Francia («noi»). Usando PDF NOVA accetti queste
        condizioni e la nostra <Link href="/privacy">Informativa sulla privacy</Link>. Se non le accetti, non
        usare PDF NOVA.
      </p>
    ),
  },
  {
    id: 'service',
    title: 'Il servizio',
    body: (
      <p>
        PDF NOVA offre strumenti per visualizzare, creare, modificare, convertire, organizzare, firmare,
        proteggere e comprendere i documenti. La maggior parte degli strumenti è gratuita; alcune funzioni o
        limiti più alti richiedono PDF NOVA Pro. Alcune funzioni richiedono una connessione a internet o un
        server, come indicato in ogni strumento. Miglioriamo PDF NOVA di continuo, quindi le funzioni possono
        essere aggiunte, modificate o rimosse. Possiamo anche limitare l’uso per mantenere il servizio
        disponibile a tutti (ad esempio dimensione dei file, numero di documenti o richieste di IA).
      </p>
    ),
  },
  {
    id: 'content',
    title: 'I tuoi contenuti',
    body: (
      <>
        <p>
          I tuoi documenti restano tuoi. Non ne rivendichiamo la proprietà. Quando usi una funzione che invia
          contenuti a un server, autorizzi noi e i nostri fornitori a elaborare quei contenuti solo per
          restituirti il risultato, come descritto nell’Informativa sulla privacy.
        </p>
        <p>
          Sei responsabile dei documenti su cui lavori e devi avere il diritto di usarli, modificarli,
          convertirli o condividerli. Conserva le tue copie dei file importanti: PDF NOVA non modifica mai
          l’originale che apri, ma non possiamo garantire che un file salvato solo nell’app non vada mai perso
          (ad esempio se disinstalli l’app o cancelli i suoi dati).
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Uso consentito',
    body: (
      <>
        <p>Ti impegni a non:</p>
        <ul>
          <li>
            usare PDF NOVA per scopi illeciti o per elaborare contenuti che non hai il diritto di elaborare;
          </li>
          <li>rimuovere la protezione da documenti che non sei autorizzato ad aprire o modificare;</li>
          <li>creare documenti o firme falsi, fraudolenti o ingannevoli;</li>
          <li>caricare malware o contenuti progettati per danneggiare i nostri server o altri utenti;</li>
          <li>
            sovraccaricare o attaccare i nostri server, usare mezzi automatizzati per accedervi oltre il
            normale utilizzo, o aggirare limiti, annunci o ricompense;
          </li>
          <li>copiare, rivendere o decompilare PDF NOVA, salvo dove la legge lo consente espressamente.</li>
        </ul>
        <p>Possiamo sospendere l’accesso o un account che viola queste regole.</p>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Account',
    body: (
      <p>
        L’account è facoltativo. Se ne crei uno, fornisci informazioni corrette, custodisci la tua password e
        avvisaci se pensi che qualcun altro abbia usato il tuo account. Per creare un account devi avere
        almeno 13 anni (o l’età minima più alta prevista nel tuo paese). Puoi eliminare il tuo account in
        qualsiasi momento; vedi <Link href="/delete-account">Elimina il tuo account</Link>.
      </p>
    ),
  },
  {
    id: 'pro',
    title: 'PDF NOVA Pro e pagamenti',
    body: (
      <>
        <p>Nell’app Android, PDF NOVA Pro è venduto tramite Google Play:</p>
        <ul>
          <li>
            <strong>I piani mensile e annuale</strong> sono abbonamenti che si rinnovano automaticamente alla
            fine di ogni periodo finché non li annulli. Puoi annullare in qualsiasi momento in Google Play
            &rarr; Pagamenti e abbonamenti; Pro resta attivo fino alla fine del periodo già pagato.
          </li>
          <li>
            <strong>Lifetime</strong>, quando è offerto, è un acquisto una tantum che sblocca Pro finché PDF
            NOVA Pro è offerto.
          </li>
          <li>
            Prezzi, imposte ed eventuale prova gratuita sono mostrati da Google Play prima dell’acquisto. Se è
            offerta una prova, l’abbonamento inizia alla fine della prova, a meno che tu non annulli prima.
          </li>
          <li>
            Pagamenti, rimborsi e questioni di fatturazione sono gestiti da Google secondo i termini di Google
            Play e la sua politica di rimborso. Disinstallare l’app non annulla un abbonamento.
          </li>
        </ul>
        <p>
          Se accedi, il tuo acquisto Pro può essere usato sugli altri tuoi dispositivi con lo stesso account.
          Se cambiamo il prezzo di un abbonamento, Google Play ti avvisa in anticipo e puoi annullare prima
          che il nuovo prezzo si applichi.
        </p>
      </>
    ),
  },
  {
    id: 'web-purchases',
    title: 'Acquistare su pdf-nova.com',
    body: (
      <>
        <p>
          Sul sito, PDF NOVA Pro, Pro Lifetime ed Enterprise sono venduti da noi. I pagamenti sono gestiti da
          Stripe; non vediamo né conserviamo mai i dati della tua carta. Ti serve un account con un indirizzo
          email verificato. Il prezzo, la valuta e le eventuali imposte sono indicati nella pagina{' '}
          <Link href="/pricing">Prezzi</Link> e di nuovo nella pagina di pagamento prima di pagare.
        </p>
        <ul>
          <li>
            <strong>I piani mensili</strong> (Pro, Enterprise) si rinnovano automaticamente ogni mese e
            vengono addebitati sul tuo metodo di pagamento finché non li disdici. Puoi disdire in qualsiasi
            momento in Account &rarr; Gestisci fatturazione; il piano resta attivo fino alla fine del mese già
            pagato e il resto di quel mese non viene rimborsato. Lì puoi anche passare da Pro a Enterprise e
            viceversa.
          </li>
          <li>
            Se un pagamento di rinnovo non va a buon fine, Stripe lo ritenta per un breve periodo e nel
            frattempo il piano resta attivo. Se continua a non riuscire, l’abbonamento termina e il tuo
            account torna al piano gratuito.
          </li>
          <li>
            <strong>Lifetime</strong> è un pagamento unico che sblocca Pro su pdf-nova.com per il tuo account
            finché PDF NOVA Pro è offerto. È personale e non può essere trasferito.
          </li>
          <li>
            Se cambiamo il prezzo di un piano mensile, te lo comunichiamo via email almeno 30 giorni prima che
            il nuovo prezzo si applichi, e puoi disdire prima.
          </li>
          <li>
            I <strong>piani annuali</strong> (Pro) funzionano come quelli mensili, ma si rinnovano e vengono
            addebitati una volta l’anno; il tuo piano resta attivo fino alla fine dell’anno già pagato.
          </li>
          <li>
            Il <strong>pass di 7 giorni</strong> è un pagamento unico che sblocca Pro su pdf-nova.com per il
            tuo account per 7 giorni dal pagamento. Non si rinnova. Un pass acquistato mentre un altro è
            attivo inizia quando finisce il primo.
          </li>
        </ul>
        <p>
          <strong>Diritto di recesso (consumatori dell’UE e del Regno Unito).</strong> Normalmente hai 14
          giorni per recedere da un acquisto. Poiché PDF NOVA viene fornito online immediatamente, la pagina
          di pagamento ti chiede di richiederne l’avvio subito:
        </p>
        <ul>
          <li>
            per un <strong>piano mensile</strong>, puoi comunque recedere entro 14 giorni dal primo pagamento
            scrivendoci; ti rimborsiamo entro 14 giorni, detratta la parte del mese già utilizzata;
          </li>
          <li>
            per <strong>Lifetime</strong>, accetti espressamente che l’accesso inizi subito e riconosci di
            perdere il diritto di recesso non appena inizia.
          </li>
          <li>
            per un <strong>piano annuale</strong>, puoi recedere entro 14 giorni dal primo pagamento
            scrivendoci; ti rimborsiamo entro 14 giorni, detratta la parte dell’anno già utilizzata;
          </li>
          <li>
            per il <strong>pass di 7 giorni</strong>, accetti espressamente che l’accesso inizi subito e
            riconosci di perdere il diritto di recesso non appena inizia.
          </li>
        </ul>
        <p>
          Un pagamento interamente rimborsato o stornato (chargeback) può porre fine all’accesso che aveva
          pagato. Al di fuori di questi casi, i pagamenti non sono rimborsabili, salvo quando la legge lo
          richiede; se qualcosa non funziona come descritto, contattaci prima e cercheremo di risolvere il
          problema o di rimborsarti. Ricevute e fatture vengono inviate via email e sono disponibili in
          Account &rarr; Gestisci fatturazione.
        </p>
      </>
    ),
  },
  {
    id: 'ads',
    title: 'Annunci e ricompense',
    body: (
      <p>
        L’app gratuita mostra annunci. Alcune funzioni possono essere sbloccate guardando un annuncio con
        ricompensa facoltativo. Le ricompense (come documenti extra o passaggi di IA) non hanno valore in
        denaro, non sono trasferibili e possono essere annullate se ottenute con frode o aggirando il sistema
        pubblicitario.
      </p>
    ),
  },
  {
    id: 'ai',
    title: 'Funzioni di IA',
    body: (
      <p>
        Riassunti, risposte, attività estratte, traduzioni e materiale di studio sono generati automaticamente
        e possono essere incompleti o sbagliati. Controllali sempre sul documento prima di fare affidamento su
        di essi. Non costituiscono consulenza legale, medica, finanziaria o di altro tipo professionale.
      </p>
    ),
  },
  {
    id: 'results',
    title: 'Conversioni, OCR e firme',
    body: (
      <>
        <p>
          La conversione e il riconoscimento del testo mirano a risultati fedeli, ma non possono essere
          perfetti per ogni documento; controlla i risultati importanti. L’oscuramento rimuove il contenuto
          che contrassegni; controlla il risultato prima di condividerlo.
        </p>
        <p>
          Gli strumenti di firma applicano la tua firma a un documento. La validità legale di una firma
          dipende dal documento e dalla legge del tuo paese. PDF NOVA non fornisce firme elettroniche
          qualificate o certificate, a meno che uno strumento non lo dica esplicitamente.
        </p>
      </>
    ),
  },
  {
    id: 'third-party',
    title: 'Servizi di terze parti',
    body: (
      <p>
        PDF NOVA può collegarsi a servizi che scegli tu, come Google Drive, OneDrive, SharePoint, Dropbox, o
        l’accesso con Google o Microsoft. Al loro uso si applicano i loro termini. Non siamo responsabili di
        quei servizi né della loro disponibilità.
      </p>
    ),
  },
  {
    id: 'ip',
    title: 'I nostri diritti',
    body: (
      <p>
        PDF NOVA, il suo nome, il logo, il design e il software ci appartengono. Ti concediamo un diritto
        personale, non esclusivo e non trasferibile di usare l’app e il sito secondo queste condizioni. I
        componenti open source mantengono le proprie licenze, che prevalgono per quei componenti.
      </p>
    ),
  },
  {
    id: 'warranty',
    title: 'Nessuna garanzia',
    body: (
      <p>
        PDF NOVA è fornito «così com’è» e «come disponibile». Nei limiti consentiti dalla legge, non
        promettiamo che sarà ininterrotto, privo di errori o adatto a uno scopo particolare. Nulla in queste
        condizioni limita i diritti che hai come consumatore e a cui non si può rinunciare secondo la legge
        del tuo paese.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Limitazione di responsabilità',
    body: (
      <p>
        Nei limiti consentiti dalla legge, non rispondiamo di perdite indirette o consequenziali, di perdita
        di dati, profitti o attività, e la nostra responsabilità totale per qualsiasi reclamo è limitata
        all’importo che ci hai pagato per PDF NOVA nei 12 mesi precedenti il reclamo (o 10 USD se non hai
        pagato nulla). Ciò non limita la responsabilità per colpa grave, dolo o qualsiasi altra cosa che non
        possa essere limitata per legge.
      </p>
    ),
  },
  {
    id: 'termination',
    title: 'Fine dell’accordo',
    body: (
      <p>
        Puoi smettere di usare PDF NOVA in qualsiasi momento disinstallando l’app ed eliminando il tuo
        account. Possiamo sospendere o terminare l’accesso se violi in modo grave o ripetuto queste
        condizioni, o se smettiamo di offrire PDF NOVA; in tal caso daremo un ragionevole preavviso dove
        possibile. Gli abbonamenti dell’app sono poi gestiti secondo la politica di rimborso di Google Play;
        se smettiamo di offrire PDF NOVA Pro sul sito, rimborsiamo la parte non utilizzata di un piano mensile
        già pagato.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Modifiche a queste condizioni',
    body: (
      <p>
        Possiamo aggiornare queste condizioni quando PDF NOVA cambia o la legge lo richiede. La data di
        «Ultimo aggiornamento» indica la versione attuale. Per le modifiche importanti ti avviseremo nell’app
        o sul sito prima che si applichino. Se continui a usare PDF NOVA dopo una modifica, si applicano le
        nuove condizioni.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Legge applicabile',
    body: (
      <p>
        Queste condizioni sono regolate dalla legge francese e i tribunali francesi hanno competenza. Se sei
        un consumatore, mantieni la tutela delle norme imperative del paese in cui vivi e puoi presentare un
        reclamo davanti ai suoi tribunali. Prima di rivolgerti a un tribunale, contattaci così possiamo
        cercare di risolvere il problema.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contatti',
    body: (
      <p>
        Domande su queste condizioni: <Mail subject="Condizioni d’uso" />.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Condizioni d’uso',
  description:
    'Le condizioni per usare l’app Android PDF NOVA e pdf-nova.com: i tuoi contenuti, uso consentito, abbonamenti PDF NOVA Pro, annunci, funzioni di IA e responsabilità.',
  eyebrow: 'Note legali',
  intro: <p>Le regole per usare l’app Android PDF NOVA e pdf-nova.com, in parole semplici.</p>,
  sections,
};
export default doc;
