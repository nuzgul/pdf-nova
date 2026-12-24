import type { SampleSet } from '../templates';

/**
 * Ready-made sample content of the 48 Create PDF templates (Italian). Every person, company, address and number is
 * fictional (example.com mail, 555-01xx phone numbers). Body syntax: see `contentHint` in the create messages.
 */
const samples: SampleSet = {
  'letter-classic': {
    title: 'Jordan Ellis',
    subtitle: 'jordan.ellis@example.com | +1 555 0142 | Riverton, OR',
    body: `14 marzo 2026

Team Selezione del Personale
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Gentile Team Selezione,

Vi scrivo per candidarmi alla posizione di Data Analyst pubblicata nella vostra pagina carriere. Con tre anni di esperienza nel trasformare dati operativi grezzi in report chiari e pronti per le decisioni, sarei lieto di entrare a far parte del team di analisi di Brightline.

Nel mio ruolo attuale presso Coastal Freight Co. ho creato una dashboard settimanale delle prestazioni che ha ridotto del 40% i tempi di reportistica e ha permesso ai responsabili regionali di individuare i ritardi nelle consegne con due giorni di anticipo. Lavoro con facilità con SQL, Python e i moderni strumenti di BI, e mi piace spiegare i risultati a chi non vive tra i fogli di calcolo.

Ciò che mi attrae di Brightline è la vostra attenzione a risultati pratici e misurabili per le piccole imprese. Porterei la stessa cura per l’accuratezza e la chiarezza ai vostri clienti.

Vi ringrazio per l’attenzione dedicata alla mia candidatura. Sarò lieto di illustrarvi come la mia esperienza possa supportare il vostro team.

Cordiali saluti,`,
  },
  'letter-business': {
    title: 'Morgan Avery',
    subtitle: 'Harbor & Pine Interiors | 48 Market Street, Lakeview | hello@example.com | +1 555 0178',
    body: `2 aprile 2026

Gentile Dott.ssa Dana Whitfield
Responsabile Acquisti
Oakline Furniture Supply
75 Industrial Way
Lakeview, CA 90000

Oggetto: Conferma del nostro accordo di fornitura

Gentile Dott.ssa Whitfield,

La ringrazio per l’incontro con il nostro team della scorsa settimana. Sono lieta di confermarLe che Harbor & Pine Interiors proseguirà con Oakline come fornitore preferenziale di mobili in legno massello a partire dal 1° maggio 2026.

Come concordato, l’accordo prevede:
- Ordini trimestrali di almeno 60 pezzi dalle vostre collezioni Heritage e Linea
- Consegna entro 21 giorni da ogni ordine di acquisto, montaggio in sede incluso
- Uno sconto commerciale del 12% e pagamento a 30 giorni dalla data fattura

Il nostro responsabile operativo, Chris Patel, invierà il primo ordine di acquisto e il calendario delle consegne entro il 20 aprile. Mi faccia sapere se qualche dettaglio richiede modifiche prima della firma del contratto definitivo.

Siamo certi che sarà una collaborazione lunga e proficua.

Distinti saluti,`,
  },
  'letter-minimal': {
    title: 'Sam Rivera',
    subtitle: 'sam.rivera@example.com | +1 555 0123',
    body: `9 maggio 2026

Gentile Dott.ssa Okafor,

La ringrazio per il tempo dedicatomi ieri per parlare del ruolo di Customer Success Manager. Mi ha fatto piacere scoprire come il Suo team supporta i nuovi clienti nei primi novanta giorni, e il nostro confronto sui playbook di onboarding mi ha offerto molti spunti di riflessione.

Dopo il nostro colloquio sono ancora più motivato verso questo ruolo. La mia esperienza alla guida di un team di quattro specialisti del supporto, con un indice di soddisfazione passato dall’82% al 94%, risponde pienamente agli obiettivi che mi ha descritto.

Resto a disposizione per qualsiasi ulteriore informazione. Attendo con interesse un Suo riscontro.

Con gratitudine,`,
  },
  'letter-complaint': {
    title: 'Taylor Brooks',
    subtitle: '16 Cedar Court, Lakeview, CA 90000 | taylor.brooks@example.com | +1 555 0131',
    body: `22 aprile 2026

Ufficio Relazioni con i Clienti
Oakline Home Store
75 Industrial Way
Lakeview, CA 90000

> Oggetto: Ordine 48213 del 3 aprile 2026 – tavolo da pranzo danneggiato

Spettabile Ufficio Relazioni con i Clienti,

Vi scrivo in merito al tavolo da pranzo in rovere (modello Linea 180) consegnato a casa mia il 18 aprile. Quando gli addetti alla consegna lo hanno disimballato, abbiamo trovato una profonda crepa sul piano e una gamba posteriore allentata. Ho scattato delle foto sul momento e il corriere ha annotato il danno sulla bolla di consegna.

Ho pagato questo tavolo 1.240,00 € e mi aspettavo che arrivasse in perfette condizioni. Vi chiedo pertanto di scegliere una delle due soluzioni:
1. Sostituire il tavolo con uno integro entro 14 giorni, oppure
2. Rimborsare l’intero prezzo di acquisto, comprese le spese di consegna di 60,00 €.

Allego copia della ricevuta, della bolla di consegna e delle foto. Vi prego di rispondere entro il 6 maggio 2026, così da risolvere rapidamente la questione.

Distinti saluti,`,
  },
  'letter-resignation': {
    title: 'Casey Morgan',
    subtitle: 'casey.morgan@example.com | +1 555 0119',
    body: `30 giugno 2026

Gentile Dott. Daniel Reyes
Responsabile Marketing
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Gentile Daniel,

con la presente Le comunico formalmente le mie dimissioni dal ruolo di Marketing Coordinator. In linea con il periodo di preavviso di quattro settimane, il mio ultimo giorno lavorativo sarà il 28 luglio 2026.

Sono grato per le opportunità avute negli ultimi tre anni, in particolare per la possibilità di guidare la nostra prima campagna di lancio prodotto e di fare da mentore a due nuovi colleghi.

Per rendere il passaggio di consegne il più agevole possibile, documenterò i miei progetti in corso, consegnerò il calendario delle campagne e contribuirò alla formazione del mio sostituto nelle prossime settimane.

La ringrazio ancora per il sostegno e la guida. Auguro a Lei e al team un successo continuo.

Cordiali saluti,`,
  },
  'letter-executive': {
    title: 'Elena Marsh',
    subtitle:
      'Marsh & Cole Advisory | 1 Example Plaza, Suite 400, Lakeview | elena.marsh@example.com | +1 555 0190',
    body: `6 maggio 2026

Gentile Dott. Victor Lang
Amministratore Delegato
Fieldstone Logistics Ltd.
9 Example Road
Lakeview, CA 90000

Gentile Dott. Lang,

La ringrazio per aver invitato Marsh & Cole Advisory a supportare i piani di crescita di Fieldstone. Dopo i confronti con il Suo team dirigenziale, sono lieta di presentarLe la nostra proposta per una revisione operativa di dodici settimane.

Il nostro intervento si concentrerebbe su tre risultati:
- Una mappa chiara dei costi di magazzino e spedizione, per regione e per cliente
- Un piano prioritario per ridurre i tempi di consegna di almeno il 15%
- Una dashboard che i Suoi responsabili possano usare ogni settimana, basata sui dati già disponibili

> Investimento: 48.000 € in tre rate mensili, con una riduzione del 10% del compenso se i risparmi concordati non vengono raggiunti entro sei mesi.

Il nostro team di tre consulenti senior può iniziare il 1° giugno 2026. Sarò lieta di illustrarLe il piano dettagliato quando preferisce.

Con i migliori saluti,`,
  },
  'letter-recommendation': {
    title: 'Adrian Whitlock',
    subtitle: 'Professore di Economia | Westbrook University | a.whitlock@example.com | +1 555 0104',
    body: `12 gennaio 2026

Commissione di Ammissione
Graduate School of Public Policy
Northfield Institute

Gentili Membri della Commissione,

è con piacere che raccomando Mia Laurent per il vostro corso di laurea magistrale in Politiche Pubbliche. Conosco Mia da tre anni, prima come studentessa del mio seminario di Economia dello Sviluppo e poi come mia assistente di ricerca.

Mia si distingue per curiosità e disciplina. Per il nostro studio sulla microfinanza nelle comunità rurali ha ripulito e analizzato un insieme di dati di oltre 9.000 indagini sulle famiglie, e i suoi controlli accurati hanno portato alla luce un errore di campionamento sfuggito al resto del gruppo. La sua tesi finale sull’accesso al credito per i piccoli agricoltori ha ottenuto il voto più alto del suo anno.

Oltre alle capacità accademiche, Mia è generosa del proprio tempo. Ha organizzato un gruppo di studio settimanale per le matricole e ha rappresentato i compagni nel consiglio di facoltà.

Raccomando Mia senza riserve. Sarà un’ottima studentessa per il vostro corso e sono a disposizione per rispondere a qualsiasi domanda.

Distinti saluti,`,
  },
  'letter-sidebar': {
    title: 'Riley Chen',
    subtitle: 'Brand Designer | riley.chen@example.com | +1 555 0165 | portfolio.example.com | Portland, OR',
    body: `# In sintesi
- 7 anni di brand design
- Oltre 40 identità lanciate
- Figma, Adobe CC, Webflow

# Lingue
- Inglese [100%]
- Spagnolo [70%]
---
18 maggio 2026

Direttore Creativo
Studio North
140 River Street
Portland, OR 97000

Gentile Direttore Creativo,

ho letto con entusiasmo che Studio North cerca un Senior Brand Designer. La vostra recente identità per il Riverside Food Market, con le lettere disegnate a mano e la palette calda, è esattamente il tipo di lavoro che amo realizzare.

Negli ultimi sette anni ho progettato identità di marca per negozi indipendenti, ristoranti e giovani aziende tecnologiche. Presso Harbor & Pine Digital ho guidato il rebranding di una catena regionale di panifici, dai primi schizzi al packaging e alla segnaletica, contribuendo a far crescere le loro vendite online del 35% in un anno.

Mi piace lavorare a stretto contatto con i clienti, presentare le idee con chiarezza e trasformare i feedback in concept più solidi. Porterei volentieri questa energia nel vostro team.

Una selezione dei miei lavori è disponibile su portfolio.example.com. Vi ringrazio per il tempo e l’attenzione.

Cordiali saluti,`,
  },
  'letter-notice': {
    title: 'Jamie Fowler',
    subtitle:
      'Amministratore di immobili, Oakridge Residences | 75 Example Avenue, Lakeview | rentals@example.com | +1 555 0110',
    body: `1° aprile 2026

Gentile Sig.ra Hannah Lee
Appartamento 4B, Oakridge Residences
75 Example Avenue
Lakeview, CA 90000

# Rinnovo del contratto di locazione e adeguamento del canone

Gentile Sig.ra Lee,

il Suo contratto di locazione per l’Appartamento 4B scade il 30 giugno 2026. Siamo lieti di offrirLe un rinnovo per ulteriori dodici mesi, dal 1° luglio 2026 al 30 giugno 2027, alle seguenti condizioni:

| Voce | Attuale | Dal 1° luglio 2026 |
| Canone mensile | 1.450,00 € | 1.495,00 € |
| Posto auto | 60,00 € | 60,00 € |
| Totale mensile | 1.510,00 € | 1.555,00 € |

L’adeguamento riflette l’aumento dei costi di assicurazione e manutenzione dell’edificio. Tutte le altre condizioni del contratto restano invariate.

> La preghiamo di confermare il rinnovo firmando e restituendo l’accordo allegato entro il 31 maggio 2026.

Per qualsiasi domanda, o se intende lasciare l’alloggio, la invitiamo a contattare il nostro ufficio. Grazie per essere una preziosa residente di Oakridge.

Cordiali saluti,`,
  },
  'letter-pitch': {
    title: 'Noa Bennett',
    subtitle: 'Fotografa indipendente | noa@example.com | +1 555 0137 | noabennett.example.com',
    body: `3 marzo 2026

Gentile Sig.ra Lucia Romero
Fondatrice, Oakridge Coffee Roasters
310 Market Street
Lakeview, CA 90000

# Raccontiamo la storia del tuo caffè

Gentile Lucia,

da due anni sono una cliente abituale del vostro caffè in Market Street e ogni visita mi ricorda quanta cura c’è in ogni tazza. Mi piacerebbe aiutarvi a raccontare questa storia a chi non vi ha ancora scoperto.

Sono una fotografa di food e lifestyle e vorrei proporvi una serie fotografica primaverile per il vostro nuovo sito web e per i canali social:
- 40 foto ritoccate del vostro team, del processo di tostatura e delle bevande più rappresentative
- 6 brevi video verticali pronti per Instagram e TikTok
- Un servizio fotografico di mezza giornata nel locale, pianificato negli orari più tranquilli

> Offerta di lancio: 1.200 € per l’intera serie, con tutte le foto concesse in licenza per il vostro marketing per due anni.

Sarò lieta di mostrarvi i miei ultimi lavori per panifici e ristoranti locali davanti a un caffè la prossima settimana.

Un caro saluto,`,
  },
  'letter-legal': {
    title: 'Chris Donovan',
    subtitle:
      'Responsabile Operativo, Fieldstone Logistics Ltd. | 9 Example Road, Lakeview | legal@example.com | +1 555 0188',
    body: `15 settembre 2026

Spettabile Brightwater Cleaning Services
Ufficio Amministrazione
48 Example Street
Lakeview, CA 90000

# Disdetta del contratto di servizio

Spettabile Società,

facciamo riferimento al contratto di pulizia degli uffici stipulato tra Fieldstone Logistics Ltd. e Brightwater Cleaning Services in data 1° febbraio 2024 (il «Contratto»).

Ai sensi dell’articolo 11.2 del Contratto, con la presente vi comunichiamo la disdetta del Contratto.

> Data di efficacia della disdetta: 31 ottobre 2026. Il preavviso di 45 giorni richiesto dal Contratto è rispettato.

Fino alla data di efficacia vi chiediamo di:
1. Continuare a prestare i servizi integralmente, come indicato nell’Allegato A
2. Riconsegnare tutte le tessere di accesso e le chiavi alla nostra reception entro il 31 ottobre 2026
3. Inviare la fattura finale entro e non oltre il 15 novembre 2026

Vi preghiamo di confermare per iscritto la ricezione della presente. Vi ringraziamo per i servizi prestati negli ultimi due anni.

Distinti saluti,`,
  },
  'letter-gratitude': {
    title: 'Isabel Moreau',
    subtitle: 'Fondatrice, Atelier Lumen | hello@example.com | +1 555 0156 | Lakeview',
    body: `20 dicembre 2026

Gentili Signori Hartley
22 Willow Lane
Lakeview, CA 90000

Cari Emma e Thomas,

mentre quest’anno volge al termine, desidero ringraziarvi personalmente per aver affidato ad Atelier Lumen la ristrutturazione della vostra casa.

Dal nostro primo sopralluogo a febbraio fino all’ultima giornata di styling a ottobre, è stato un piacere lavorare con voi. La vostra apertura alle nuove idee, dalla cucina verde intenso all’angolo lettura sotto le scale, ha reso questo uno dei nostri progetti preferiti dell’anno.

Troverete allegato un piccolo regalo per il vostro nuovo soggiorno, insieme alla guida alla cura dei pavimenti in rovere e delle tende in lino.

Se ci fosse mai qualcosa in cui possiamo esservi utili, saremo sempre felici di sentirvi. Vi auguro delle feste calde e serene nella vostra nuova casa.

Con sincera gratitudine,`,
  },

  'resume-classic': {
    title: 'Daniel Price',
    subtitle: 'Analista finanziario | daniel.price@example.com | +1 555 0147 | Chicago, IL',
    body: `# Profilo
Analista finanziario attento ai dettagli, con cinque anni di esperienza in budgeting, forecasting e analisi degli scostamenti per aziende manifatturiere di medie dimensioni. Noto per la reportistica chiara e per una chiusura mensile affidabile.

# Esperienza
## Senior Financial Analyst, Granite Ridge Manufacturing | 2022 – oggi
- Gestisco il budget annuale di 48 mln € di quattro stabilimenti e presento ogni mese al CFO i report sugli scostamenti
- Ho ricostruito il modello previsionale, riducendo l’errore di previsione dal 9% al 4%
- Ho automatizzato 30 report ricorrenti con Power BI e SQL, risparmiando 20 ore al mese
## Analista finanziario, Alder & Finch Consulting | 2019 – 2022
- Ho sviluppato modelli finanziari per oltre 15 progetti clienti nei settori retail e logistica
- Ho supportato la due diligence di due acquisizioni per un valore complessivo di 120 mln €

# Formazione
## Laurea in Finanza, Westbrook University | 2015 – 2019
Laureato con lode; presidente dell’Investment Club.

# Competenze
Modellazione finanziaria · Forecasting · Excel (avanzato) · Power BI · SQL · SAP · IFRS

# Certificazioni
Candidato CFA Livello II · Financial Modeling & Valuation Analyst (FMVA)`,
  },
  'resume-modern': {
    title: 'Priya Nair',
    subtitle:
      'Ingegnere del software | priya.nair@example.com | +1 555 0128 | github.com/example | Austin, TX',
    body: `# Sintesi
Ingegnere del software full-stack con quattro anni di esperienza nello sviluppo di applicazioni web veloci e accessibili con TypeScript, React e Node.js. Apprezza l’architettura pulita, i buoni test e il rilascio di piccoli miglioramenti ogni settimana.

# Esperienza
## Ingegnere del software, Lumen Works | 2023 – oggi
- Ho ricostruito la dashboard clienti in React e TypeScript, migliorando i tempi di caricamento del 45%
- Ho progettato un’API REST e webhook utilizzata da oltre 300 integrazioni di partner
- Ho introdotto test end-to-end con Playwright, riducendo di un terzo i bug in produzione
## Sviluppatrice junior, Brightline Analytics | 2021 – 2023
- Ho sviluppato strumenti interni per l’importazione dei dati e la reportistica con Node.js e PostgreSQL
- Ho fatto da mentore a due stagisti e redatto la guida di onboarding del team

# Progetti
## Contributrice open source, Example UI Kit | 2022 – oggi
Maintainer dei componenti date picker e tabella (oltre 1.200 stelle).

# Competenze
- Linguaggi: TypeScript, JavaScript, Python, SQL
- Framework: React, Next.js, Node.js, Express
- Strumenti: PostgreSQL, Docker, AWS, GitHub Actions, Playwright

# Formazione
## Laurea in Informatica, Westbrook University | 2017 – 2021`,
  },
  'resume-graduate': {
    title: 'Lena Fischer',
    subtitle: 'Laureata in Scienze ambientali | lena.fischer@example.com | +1 555 0151 | Seattle, WA',
    body: `# Competenze
- Analisi dei dati [85%]
- Mappatura GIS [75%]
- Ricerca sul campo [80%]
- Redazione di report [90%]

# Lingue
- Inglese (madrelingua)
- Tedesco (fluente)
- Francese (base)

# Interessi
Escursionismo, fotografia naturalistica, volontariato presso l’orto comunitario della città.
---
# Profilo
Laureata in scienze ambientali motivata, con esperienza pratica di ricerca sul campo e solide competenze sui dati. Cerca un ruolo entry-level nella consulenza per la sostenibilità o nel monitoraggio ambientale.

# Formazione
## Laurea in Scienze ambientali, Westbrook University | 2022 – 2026
- Tesi: «Copertura arborea urbana e temperature estive nei quartieri di Seattle» (voto A)
- Corsi rilevanti: Ecologia, Statistica, GIS, Politiche ambientali

# Esperienza
## Tirocinante di ricerca, Green Valley Conservation Trust | estate 2025
- Ho raccolto e analizzato campioni di qualità dell’acqua in 12 siti fluviali
- Ho realizzato mappe in QGIS per il rapporto annuale del trust
## Student Ambassador, Westbrook University | 2023 – 2025
- Ho guidato visite del campus per futuri studenti e le loro famiglie

# Progetti
## Audit dei rifiuti del campus | 2024
Ho coordinato un gruppo di 8 studenti; le nostre raccomandazioni hanno ridotto del 18% i rifiuti destinati alla discarica.`,
  },
  'resume-sales': {
    title: 'Marcus Reed',
    subtitle: 'Sales Manager | marcus.reed@example.com | +1 555 0170 | Denver, CO',
    body: `# Profilo
Sales manager orientato ai risultati, con otto anni di esperienza B2B nei settori software e attrezzature per ufficio. Costruisce team motivati, pipeline chiare e relazioni durature con i clienti.

# Risultati principali
- Ho portato il fatturato regionale da 3,2 a 5,1 mln € in due anni
- Primo responsabile regionale per tre trimestri consecutivi
- Ho ridotto il ciclo di vendita medio da 74 a 51 giorni con un nuovo processo di qualificazione

# Esperienza
## Regional Sales Manager, Oakline Office Systems | 2021 – oggi
- Guido un team di 9 account executive su cinque stati
- Ho introdotto revisioni settimanali della pipeline e una dashboard CRM condivisa
- Ho negoziato accordi quadro con 12 clienti enterprise
## Senior Account Executive, Brightline Software | 2017 – 2021
- Ho superato la quota annuale ogni anno, raggiungendo il 132% nel 2020
- Ho acquisito 40 nuovi clienti nei settori istruzione e sanità

# Formazione
## Laurea in Economia aziendale, Northfield University | 2013 – 2017

# Competenze
Leadership di team · Negoziazione · Salesforce · Forecasting · Gestione dei key account · Public speaking`,
  },
  'resume-nurse': {
    title: 'Grace Thompson, RN',
    subtitle: 'Infermiera professionale | grace.thompson@example.com | +1 555 0115 | Portland, OR',
    body: `# Profilo
Infermiera professionale empatica con sei anni di esperienza in assistenza d’emergenza e medico-chirurgica. Calma sotto pressione, attenta ai dettagli e impegnata nell’educazione e nella sicurezza del paziente.

# Esperienza
## Infermiera di Pronto Soccorso, Riverside General Hospital | 2022 – oggi
- Eseguo il triage e curo 25–30 pazienti per turno in un pronto soccorso da 40 posti letto
- Affianco i neolaureati in infermieristica e guido sessioni mensili di formazione sulla sepsi
- Ho contribuito a ridurre di 18 minuti il tempo medio di attesa prima della visita medica
## Infermiera medico-chirurgica, Lakeview Community Hospital | 2020 – 2022
- Ho assistito fino a 6 pazienti post-operatori per turno
- Ho aggiornato con un linguaggio semplice i fogli di dimissione dei pazienti del reparto

# Formazione
## Laurea in Scienze infermieristiche, Westbrook University | 2016 – 2020

# Abilitazioni e certificazioni
- Infermiera professionale, Stato dell’Oregon (licenza n. RN-000000)
- Basic Life Support (BLS) e Advanced Cardiac Life Support (ACLS)
- Trauma Nursing Core Course (TNCC)

# Competenze
Valutazione del paziente · Terapia endovenosa · Cura delle ferite · Cartelle cliniche elettroniche · Educazione del paziente`,
  },
  'resume-executive': {
    title: 'Victoria Hayes',
    subtitle:
      'Direttrice Operativa | victoria.hayes@example.com | +1 555 0193 | linkedin.com/in/example | Boston, MA',
    body: `# Competenze chiave
- Strategia operativa [95%]
- Supply chain [90%]
- Gestione del P&L [85%]
- Guida del cambiamento [90%]

# Lingue
- Inglese [100%]
- Francese [70%]

# Formazione
MBA, Northfield Business School
Laurea in Ingegneria gestionale, Westbrook University
---
# Profilo
Dirigente operativa con 15 anni di esperienza alla guida di reti di distribuzione e produzione. Trasforma operazioni complesse in sistemi semplici e misurabili e crea team che continuano a migliorarli.

# Esperienza
## Direttrice Operativa, Fieldstone Logistics | 2020 – oggi
- Guido 6 centri di distribuzione, 850 dipendenti e un budget operativo di 210 mln €
- Ho ridotto del 22% il costo per ordine grazie alla riprogettazione della rete e all’automazione
- Ho lanciato un programma per la sicurezza che ha dimezzato gli infortuni con perdita di giornate in due anni
## Responsabile Supply Chain, Granite Ridge Manufacturing | 2015 – 2020
- Ho consolidato 40 fornitori in 12 partner strategici, con un risparmio di 6,5 mln € l’anno
- Ho introdotto la pianificazione integrata vendite e operazioni in quattro stabilimenti
## Responsabile Operativa, Oakline Office Systems | 2011 – 2015
- Ho gestito il magazzino centrale e una flotta di 30 veicoli

# Incarichi e riconoscimenti
- Membro del consiglio, Regional Logistics Association (2022 – oggi)
- «Operations Leader of the Year», Example Supply Chain Awards 2024`,
  },
  'resume-designer': {
    title: 'Ava Lindqvist',
    subtitle: 'Product Designer | ava.lindqvist@example.com | +1 555 0162 | ava.example.com',
    body: `# Competenze
- UX research [90%]
- Interaction design [100%]
- Visual design [80%]
- Prototipazione [90%]
- Design system [80%]

# Strumenti
Figma, FigJam, Framer, Adobe Illustrator, Maze, Notion

# Lingue
- Inglese [100%]
- Svedese [100%]
- Tedesco [60%]
---
# Chi sono
Product designer con sei anni di esperienza nella creazione di app calme e accessibili per finanza e salute. Mi piace partire dagli utenti reali, testare presto e mantenere i progetti abbastanza semplici da realizzare in fretta.

# Esperienza
## Senior Product Designer, Lumen Health | 2023 – oggi
- Ho ridisegnato il flusso di prenotazione degli appuntamenti, portando il completamento dal 61% all’84%
- Ho costruito il design system aziendale con 120 componenti usati da 4 team di prodotto
## Product Designer, Brightline Banking | 2020 – 2023
- Ho progettato la funzione di budgeting usata da 250.000 utenti attivi al mese
- Ho condotto oltre 40 test di usabilità e condiviso gli insight nelle revisioni mensili

# Progetti selezionati
## App Calm Money | 2024
Un’app di finanza personale per chi inizia a risparmiare; premiata agli Example Design Awards.
## Totem per il check-in in clinica | 2023
Check-in touch-screen per 30 cliniche, progettato pensando ai pazienti anziani.

# Formazione
## Laurea in Interaction Design, Northfield School of Design | 2014 – 2018`,
  },
  'resume-tech': {
    title: 'Omar Haddad',
    subtitle:
      'Engineering Lead, Data Platform | omar.haddad@example.com | +1 555 0179 | github.com/example | Toronto',
    body: `# Risultati
! 12 | ingegneri guidati in due team
! 99,95% | uptime della piattaforma nel 2025
! -40% | costi cloud in un anno

# Competenze
- Python [95%]
- SQL e dbt [90%]
- Kafka e Spark [85%]
- AWS e Terraform [80%]

# Certificazioni
- AWS Solutions Architect
- Kubernetes Administrator
---
# Profilo
Engineering lead con nove anni di esperienza nella realizzazione di data platform affidabili. Unisce il lavoro pratico sull’architettura al coaching degli ingegneri e alla trasformazione delle esigenze di business in pipeline robuste.

# Esperienza
## Engineering Lead, Brightline Analytics | 2022 – oggi
- Guido due team che sviluppano la piattaforma di analisi in tempo reale alla base di 30 dashboard clienti
- Ho migrato 200 job batch allo streaming con Kafka, riducendo il ritardo dei dati da ore a secondi
- Ho introdotto runbook di reperibilità ed error budget, raggiungendo il 99,95% di uptime
## Senior Data Engineer, Fieldstone Logistics | 2018 – 2022
- Ho progettato il data warehouse aziendale su Snowflake e dbt
- Ho realizzato pipeline di ottimizzazione dei percorsi che fanno risparmiare 1,2 milioni di km l’anno
## Data Engineer, Granite Ridge Manufacturing | 2016 – 2018
- Ho collegato i sensori di fabbrica a un data lake centrale per la manutenzione predittiva

# Open source
## Maintainer, example-etl | 2019 – oggi
Una libreria Python leggera per la validazione dei dati con oltre 3.000 stelle.

# Formazione
## Laurea magistrale in Informatica, Northfield University | 2014 – 2016`,
  },
  'resume-elegant': {
    title: 'Sophie Laurent',
    subtitle: 'Marketing Manager | sophie.laurent@example.com | +1 555 0144 | New York, NY',
    body: `# Competenze
- Strategia di marca [90%]
- Content marketing [95%]
- Paid media [80%]
- Analytics [75%]

# Formazione
## Laurea magistrale in Marketing, Northfield University
2016 – 2018
## Laurea in Comunicazione, Westbrook University
2012 – 2016

# Lingue
- Inglese [100%]
- Francese [100%]
- Italiano [60%]
---
# Profilo
Marketing manager con nove anni di esperienza in marchi di bellezza e lifestyle. Unisce uno storytelling creativo a una misurazione accurata per far crescere pubblici fedeli e campagne redditizie.

# Esperienza
## Marketing Manager, Maison Clair Cosmetics | 2021 – oggi
- Guido un team di sei persone e un budget annuale di 3,4 mln € su 12 mercati
- Ho lanciato la campagna «Skin First», che ha raggiunto 18 milioni di persone e aumentato le vendite del 27%
- Ho creato il primo programma fedeltà del marchio, oggi con 140.000 iscritti
## Senior Brand Specialist, Atelier Lumen | 2018 – 2021
- Ho gestito collaborazioni con oltre 60 creator
- Ho portato gli iscritti alla newsletter da 20.000 a 95.000

# Riconoscimenti
- Example Marketing Awards 2024 – Miglior campagna integrata
- Relatrice al Northfield Brand Summit 2025`,
  },
  'resume-bold': {
    title: 'Ethan Brooks',
    subtitle: 'Senior Project Manager, PMP | ethan.brooks@example.com | +1 555 0186 | Phoenix, AZ',
    body: `# Competenze chiave
- Delivery agile [95%]
- Gestione degli stakeholder [90%]
- Controllo del budget [85%]
- Gestione dei rischi [85%]

# Certificazioni
- PMP, Project Management Institute
- Certified ScrumMaster
- PRINCE2 Practitioner

# Strumenti
Jira, Confluence, MS Project, Smartsheet, Power BI
---
# Profilo
Senior project manager con dieci anni di esperienza nella consegna di progetti software e infrastrutturali nei tempi e nei budget previsti. Porta struttura nei programmi complessi e mantiene i team concentrati sui risultati.

# Esperienza
## Senior Project Manager, Fieldstone Logistics | 2021 – oggi
- Ho completato con due settimane di anticipo un programma di automazione di magazzino da 9 mln € su 4 sedi
- Ho coordinato 5 fornitori e 60 persone con un unico piano integrato
- Ho introdotto revisioni mensili dei benefici, confermando 2,3 mln € di risparmi annui
## Project Manager, Brightline Software | 2017 – 2021
- Ho guidato 14 implementazioni presso i clienti del prodotto ERP dell’azienda
- Ho portato la soddisfazione dei clienti dopo il go-live da 7,1 a 8,8 su 10
## Project Coordinator, Granite Ridge Manufacturing | 2015 – 2017
- Ho supportato l’introduzione di un nuovo sistema qualità in tre stabilimenti

# Formazione
## Laurea in Economia e Sistemi informativi, Westbrook University | 2011 – 2015`,
  },
  'resume-teacher': {
    title: 'Helen Carter',
    subtitle:
      'Docente di scuola secondaria, Matematica | helen.carter@example.com | +1 555 0108 | Madison, WI',
    body: `# Profilo
Insegnante di matematica entusiasta, con otto anni di esperienza nella scuola secondaria. Rende concrete le idee astratte con esempi di vita reale, routine chiare e molto incoraggiamento.

# Esperienza di insegnamento
## Docente di Matematica, Lakeside High School | 2020 – oggi
- Insegno algebra, geometria e statistica a classi di 25–30 studenti dai 13 ai 18 anni
- Ho portato il tasso di promozione all’esame finale statale dal 78% al 91%
- Coordino il club di matematica del doposcuola e la squadra regionale delle olimpiadi di matematica
## Docente di Matematica, Riverside Middle School | 2017 – 2020
- Ho progettato un’unità didattica per progetti sul budgeting, oggi usata da tutto il dipartimento

> Premiata come «Insegnante dell’anno» dall’Associazione genitori di Lakeside nel 2024.

# Formazione
## Master in Didattica della Matematica, Westbrook University | 2015 – 2017
## Laurea in Matematica, Westbrook University | 2011 – 2015

# Competenze
- Didattica differenziata [90%]
- Tecnologie per la classe [80%]
- Progettazione delle verifiche [90%]
- Comunicazione con i genitori [100%]`,
  },
  'resume-architect': {
    title: 'Julien Moreau',
    subtitle: 'Architetto | julien.moreau@example.com | +1 555 0153 | moreau.example.com | San Francisco, CA',
    body: `# Competenze
- Progettazione concettuale [95%]
- Progettazione sostenibile [90%]
- Permessi edilizi [80%]
- Direzione lavori [85%]

# Software
Revit, AutoCAD, Rhino, SketchUp, Enscape, Adobe CC

# Lingue
- Inglese [100%]
- Francese [100%]
- Spagnolo [50%]
---
# Profilo
Architetto abilitato con undici anni di esperienza in progetti residenziali e culturali. Progetta edifici luminosi e a basso consumo energetico, rispettosi del contesto e dei budget.

# Esperienza
## Project Architect, Linea Architects | 2019 – oggi
- Architetto responsabile di un progetto residenziale in legno da 48 alloggi con certificazione Passive House
- Gestisco team di progettazione di 4–6 persone e coordino ingegneri e imprese
- Ho vinto 3 concorsi di progettazione su 5 a cui ho partecipato dal 2021
## Architetto, Studio North | 2014 – 2019
- Ho progettato l’ampliamento della Riverside Library, completato nel budget nel 2018
- Ho preparato pratiche edilizie per oltre 20 abitazioni private

# Progetti selezionati
## Ampliamento della Riverside Library | 2018
Nuova ala lettura di 1.200 m² con tetto verde e ventilazione naturale.
## Cedar Court Housing | 2024
48 alloggi a prezzi accessibili in legno lamellare incrociato.

# Formazione
## Laurea magistrale in Architettura, Northfield School of Design | 2011 – 2013`,
  },

  'report-business': {
    title: 'Analisi della fidelizzazione dei clienti',
    subtitle:
      'Risultati e raccomandazioni | Preparato per il team dirigenziale | Ufficio Strategia | marzo 2026',
    body: `# Sintesi esecutiva
La fidelizzazione dei clienti è scesa dall’88% all’81% negli ultimi quattro trimestri. Gran parte del calo riguarda i clienti delle piccole imprese nel primo anno. Il presente rapporto ne spiega le cause e propone quattro azioni per riportare la fidelizzazione sopra l’87% entro la fine del 2026.

# Risultati principali
| Segmento | Clienti | Fidelizzazione 2024 | Fidelizzazione 2025 |
| Enterprise | 120 | 95% | 94% |
| Mid-market | 640 | 90% | 87% |
| Piccole imprese | 2.350 | 85% | 76% |

- Due terzi dei clienti persi tra le piccole imprese non hanno mai completato l’onboarding
- I tempi di risposta del supporto sono raddoppiati durante l’alta stagione di novembre
- I clienti che usano tre o più funzioni rinnovano 2,4 volte più spesso

> Migliorare l’onboarding dei clienti delle piccole imprese è il modo più rapido per aumentare la fidelizzazione complessiva.

# Raccomandazioni
1. Lanciare un programma di onboarding guidato di 30 giorni per i nuovi clienti delle piccole imprese
2. Aggiungere due addetti al supporto stagionali da ottobre a dicembre
3. Offrire suggerimenti nell’app che presentino una nuova funzione ogni settimana
4. Esaminare ogni mese i risultati di fidelizzazione con il team dirigenziale

# Prossimi passi
L’Ufficio Strategia presenterà un piano dettagliato e il budget alla riunione dirigenziale di aprile.`,
  },
  'report-status': {
    title: 'Rilancio del sito web – Stato del progetto',
    subtitle: 'Rapporto di avanzamento n. 6 | Periodo: 1–15 aprile 2026 | Project manager: Ethan Brooks',
    body: `# Sintesi
! In linea | Stato generale
! 62% | Budget utilizzato
! 7 su 11 | Milestone completate

Il progetto resta in linea con la tabella di marcia per il lancio del 2 giugno. Design e contenuti sono completi; lo sviluppo del checkout ha una settimana di ritardo rispetto al piano, ma può essere recuperato nella fase di test.

# Milestone
| Milestone | Responsabile | Scadenza | Stato |
| Design system approvato | Ava L. | 6 marzo | Completata |
| Migrazione dei contenuti | Sam R. | 3 aprile | Completata |
| Integrazione del checkout | Priya N. | 17 aprile | In ritardo |
| Test di accettazione utente | Ethan B. | 8 maggio | Pianificata |
| Lancio | Ethan B. | 2 giugno | Pianificata |

# Rischi e criticità
> L’accesso alla sandbox del fornitore di pagamenti è arrivato in ritardo. Mitigazione: due sviluppatori sono stati spostati sul checkout fino al 24 aprile.

- La traduzione in spagnolo delle pagine prodotto richiede una revisione finale
- I test di carico devono essere prenotati con il partner di hosting entro il 25 aprile`,
  },
  'report-minutes': {
    title: 'Riunione settimanale del team prodotto',
    subtitle: 'Verbale | 12 marzo 2026, 10:00–11:00 | Sala 3B e online',
    body: `# Partecipanti
Ava Lindqvist (presidente), Priya Nair, Omar Haddad, Sam Rivera, Grace Thompson (verbalizzante)
Assenti giustificati: Marcus Reed

# Ordine del giorno
1. Verifica delle azioni della settimana scorsa
2. Rilascio 3.2 dell’app mobile
3. Feedback dei clienti dal sondaggio di marzo
4. Varie ed eventuali

# Discussione
## Rilascio 3.2 dell’app mobile
Priya ha riferito che tutte le funzioni sono complete. Restano due bug minori nella modalità offline. Il team ha deciso di correggerli prima del rilascio anziché rinviarli.
## Feedback dei clienti
Sam ha presentato il sondaggio di marzo: 412 risposte, soddisfazione 4,3 su 5. Il miglioramento più richiesto è un tema scuro, seguito da una ricerca più rapida.

# Decisioni
- Il rilascio 3.2 uscirà il 19 marzo dopo le due correzioni
- Il tema scuro verrà aggiunto alla roadmap per il secondo trimestre

# Azioni da svolgere
| Azione | Responsabile | Scadenza |
| Correggere i bug di sincronizzazione offline | Priya Nair | 16 marzo |
| Preparare le note di rilascio | Sam Rivera | 18 marzo |
| Redigere la specifica del tema scuro | Ava Lindqvist | 26 marzo |
| Condividere i risultati del sondaggio con il supporto | Grace Thompson | 15 marzo |

Prossima riunione: 19 marzo 2026, 10:00, Sala 3B.`,
  },
  'report-research': {
    title: 'Lavoro da remoto e comunicazione nei team',
    subtitle:
      'Un’indagine su 240 dipendenti di piccole imprese | R. Okafor e L. Brandt, Westbrook University | Working paper, febbraio 2026',
    body: `> Abstract. Questo studio esamina come il lavoro da remoto e ibrido incida sulla comunicazione nelle aziende con meno di 50 dipendenti. Sulla base di un’indagine condotta su 240 dipendenti di 31 aziende, emerge che i team con appuntamenti settimanali fissi riferiscono maggiore chiarezza e minore stress, indipendentemente dal numero di giorni lavorati da remoto.

# Introduzione
Dal 2020 molte piccole imprese hanno adottato il lavoro da remoto o ibrido. La maggior parte delle ricerche si concentra sulle grandi organizzazioni, mentre i piccoli team spesso non dispongono di processi di comunicazione formali. Questo studio si chiede quali pratiche aiutino i piccoli team a restare allineati.

# Metodo
Abbiamo intervistato 240 dipendenti tra settembre e novembre 2025. Gli intervistati hanno valutato chiarezza della comunicazione, carico di lavoro e stress su una scala a cinque punti. Abbiamo raggruppato i team in base alla quota di lavoro da remoto e alle pratiche di riunione.

# Risultati
| Modalità di lavoro | Intervistati | Chiarezza (1–5) | Stress (1–5) |
| Interamente in sede | 64 | 3,9 | 2,8 |
| Ibrido, ritmo fisso | 98 | 4,2 | 2,5 |
| Ibrido, senza ritmo | 47 | 3,3 | 3,4 |
| Interamente da remoto | 31 | 3,8 | 2,7 |

I team con un ritmo settimanale fisso hanno riportato la maggiore chiarezza e il minore stress. La quota di giorni da remoto ha avuto un effetto minore rispetto alla presenza di riunioni di team regolari.`,
  },
  'report-kpi': {
    title: 'Report KPI mensile – marzo 2026',
    subtitle: 'Performance e-commerce | Preparato dal team Analytics | 4 aprile 2026',
    body: `# In evidenza
! 412.800 € | Fatturato (+8% su febbraio)
! 3,1% | Tasso di conversione
! 68,40 € | Valore medio dell’ordine
! 4,6 / 5 | Valutazione dei clienti

# Vendite per canale
| Canale | Ordini | Fatturato | Variazione |
| Negozio online | 4.210 | 287.960 € | +11% |
| Marketplace | 1.380 | 86.400 € | +4% |
| Ingrosso | 125 | 38.440 € | -2% |
| Totale | 5.715 | 412.800 € | +8% |

# Sito web
| Metrica | Febbraio | Marzo |
| Sessioni | 172.400 | 184.300 |
| Frequenza di rimbalzo | 41% | 38% |
| Quota mobile | 64% | 66% |

# Commenti
- Il lancio della collezione primaverile ha trainato una seconda metà del mese molto forte
- L’ingrosso è stato più basso perché un grande cliente ha rinviato l’ordine ad aprile
- I resi sono rimasti stabili al 6,2% degli ordini`,
  },
  'report-annual': {
    title: 'Bilancio annuale 2025',
    subtitle: 'Crescere insieme, in modo responsabile | Lumen Works Ltd. | Pubblicato ad aprile 2026',
    body: `# Il messaggio del nostro CEO
Il 2025 è stato un anno di crescita costante e responsabile. Abbiamo accolto 1.200 nuovi clienti, aperto la seconda sede e ridotto la nostra impronta di carbonio per il terzo anno consecutivo. Desidero ringraziare il nostro team, i nostri clienti e i nostri partner per la fiducia.

! 18,4 mln € | Fatturato (+21%)
! 3.900 | Clienti attivi
! 142 | Dipendenti
! -18% | Emissioni di CO2 per dipendente

# Dati finanziari salienti
| (in migliaia di euro) | 2024 | 2025 | Variazione |
| Fatturato | 15.200 | 18.400 | +21% |
| Utile lordo | 9.880 | 12.150 | +23% |
| Utile operativo | 1.940 | 2.760 | +42% |
| Utile netto | 1.410 | 2.030 | +44% |
| Liquidità a fine anno | 4.300 | 5.850 | +36% |

# Il nostro anno in sintesi
## Clienti
- Abbiamo lanciato l’onboarding self-service, usato dal 70% dei nuovi clienti
- La soddisfazione dei clienti è salita da 4,4 a 4,6 su 5
## Persone
- Abbiamo aperto la nuova sede a Riverton e assunto 31 colleghi
- Ogni dipendente ha completato almeno 40 ore di formazione
## Pianeta
- Elettricità 100% rinnovabile in entrambe le sedi
- Abbiamo sostituito il 60% dei voli aziendali con viaggi in treno

> Ogni anno investiremo il 5% del nostro utile in formazione, comunità locali e progetti per il clima.

# Prospettive per il 2026
Prevediamo una crescita del fatturato del 15–18%, trainata dal nostro nuovo prodotto di analisi e dall’espansione in due regioni limitrofe. Continueremo a investire nelle nostre persone e manterremo l’impegno di raggiungere le emissioni nette zero entro il 2030.`,
  },
  'report-proposal': {
    title: 'Proposta di restyling del sito web',
    subtitle:
      'Preparata per Fieldstone Logistics | Harbor & Pine Digital | Proposta n. 2026-018 | 2 aprile 2026',
    body: `# Panoramica
Il sito web di Fieldstone è il primo luogo in cui nuovi clienti e candidati incontrano la vostra azienda. Oggi è lento da mobile, difficile da aggiornare e non riflette la qualità del vostro servizio. Proponiamo un restyling completo che renda il sito veloce, chiaro e facile da gestire per il vostro team.

# Ambito e tempistiche
| Fase | Deliverable | Durata |
| Analisi | Interviste, revisione delle analytics, mappa del sito | 2 settimane |
| Design | Aggiornamento dell’identità visiva, progetto delle pagine, prototipo | 4 settimane |
| Sviluppo | Sistema di gestione dei contenuti, pagine, moduli | 5 settimane |
| Lancio | Test, formazione, assistenza al go-live | 1 settimana |

# Investimento
| Voce | Importo |
| Analisi e design | 14.500 € |
| Sviluppo | 21.000 € |
| Formazione e assistenza al lancio | 2.500 € |
| Totale (IVA esclusa) | 38.000 € |

> Pagamento: 40% alla firma, 40% all’approvazione del design, 20% al lancio.

# Perché Harbor & Pine
! 120+ | siti web lanciati
! 4,9 / 5 | valutazione media dei clienti
! 12 | clienti nella logistica`,
  },
  'report-quarterly': {
    title: 'Revisione aziendale Q1 2026',
    subtitle:
      'Risultati trimestrali e priorità | Brightline Analytics | Preparato per il consiglio di amministrazione, 15 aprile 2026',
    body: `# Il trimestre in sintesi
! 4,6 mln € | Fatturato (+14% su base annua)
! 118% | Net revenue retention
! 37 | Nuovi clienti
! 92% | Progetti consegnati in tempo

# Risultati per prodotto
| Prodotto | Q1 2025 | Q1 2026 | Variazione |
| Analytics Cloud | 2,10 mln € | 2,55 mln € | +21% |
| Data Services | 1,30 mln € | 1,42 mln € | +9% |
| Formazione | 0,64 mln € | 0,63 mln € | -2% |
| Totale | 4,04 mln € | 4,60 mln € | +14% |

# Cosa è andato bene
- Il nostro contratto più grande di sempre, un accordo triennale con un retailer regionale
- Il tempo medio per la prima dashboard è sceso da 21 a 12 giorni
- L’indice di coinvolgimento dei dipendenti è salito a 8,1 su 10

# Cosa richiede attenzione
- I ricavi della formazione sono stabili; sposteremo i corsi online nel Q2
- L’assunzione di due senior data engineer è in ritardo rispetto al piano

> Priorità per il Q2: lanciare la libreria di connettori self-service e raggiungere 5 mln € di fatturato trimestrale.

# Priorità per il Q2
1. Lanciare la libreria di connettori il 15 maggio
2. Coprire i due ruoli di ingegneria senior
3. Avviare il programma partner con tre società di consulenza`,
  },
  'report-whitepaper': {
    title: 'La guida pratica all’ufficio senza carta',
    subtitle: 'White paper per le piccole e medie imprese | Lumen Works Research | maggio 2026',
    body: `# Perché la carta costa più di quanto si pensi
Un tipico impiegato stampa circa 10.000 pagine l’anno. Oltre a carta e inchiostro, i documenti stampati richiedono tempo per essere archiviati, ricercati e condivisi. La nostra analisi su 50 piccole imprese mostra che il passaggio ai documenti digitali fa risparmiare in media 3,5 ore per dipendente ogni settimana.

! 3,5 h | risparmiate per dipendente ogni settimana
! 62% | pagine stampate in meno dopo un anno
! 9 mesi | periodo medio di ritorno dell’investimento

# Cinque passi verso l’ufficio senza carta
1. Mappare i documenti che create, ricevete e conservate
2. Scegliere un unico luogo condiviso e sicuro per ogni tipo di documento
3. Digitalizzare l’archivio a lotti, partendo dai file più usati
4. Sostituire firme e moduli cartacei con quelli digitali
5. Formare il team e verificare i progressi ogni trimestre

> Iniziate da un solo processo, come le fatture dei fornitori, ed estendetelo quando il team ne vedrà i benefici.

# Ostacoli comuni
| Ostacolo | Come superarlo |
| «Ci serve la carta per motivi legali» | La maggior parte dei documenti può essere conservata in digitale; verificate le norme locali di conservazione |
| Vecchie abitudini | Nominate un referente in ogni team e festeggiate i primi successi |
| Timori per la sicurezza | Usate crittografia, diritti di accesso e backup regolari |

# Conclusione
Eliminare la carta non è un singolo progetto, ma una serie di piccoli cambiamenti pratici. Le aziende che iniziano ora lavoreranno più velocemente, risparmieranno denaro e proteggeranno meglio le proprie informazioni.`,
  },
  'report-marketing': {
    title: 'Piano marketing della campagna primaverile',
    subtitle: 'Lancio della collezione outdoor Linea | Oakline Home Store | marzo – maggio 2026',
    body: `# Obiettivi
! 250.000 € | obiettivo di fatturato della campagna
! 15.000 | nuovi iscritti alla newsletter
! 4,5x | ritorno atteso sulla spesa pubblicitaria

# Pubblico target
Proprietari di casa tra i 28 e i 45 anni che vivono in aree residenziali, amano ricevere amici e cercano arredi da esterno durevoli e ben progettati a un prezzo equo.

# Messaggio chiave
> «Il tuo giardino, il tuo secondo soggiorno». Arredi durevoli, pensati per lunghe sere d’estate.

# Canali e budget
| Canale | Attività | Budget |
| Social media | Reel, caroselli e collaborazioni con creator | 18.000 € |
| Annunci di ricerca | Campagne di prodotto e di marca | 12.000 € |
| Email | 6 newsletter e una serie di benvenuto | 2.500 € |
| In negozio | Allestimenti e un evento nel weekend di lancio | 7.500 € |
| Totale | | 40.000 € |

# Calendario
## Fase teaser | 1 – 21 marzo
- Contenuti dietro le quinte dallo studio di design
## Lancio | 22 marzo – 30 aprile
- Evento nel weekend di lancio in tre negozi, partono le campagne a pagamento
## Consolidamento | maggio
- Foto dei clienti, recensioni e una guida per ricevere ospiti in estate

# Misurazione dei risultati
Riporteremo ogni settimana su fatturato, spesa pubblicitaria e iscritti, e riequilibreremo i budget tra i canali ogni due settimane.`,
  },
  'report-casestudy': {
    title: 'Caso di studio: tempi di consegna ridotti del 30%',
    subtitle: 'Come Fieldstone Logistics ha modernizzato le spedizioni | Brightline Analytics | 2026',
    body: `! -30% | tempo medio di consegna
! 1,2 mln km | risparmiati ogni anno
! 6 settimane | dal kick-off al go-live

# Il cliente
Fieldstone Logistics consegna mobili ed elettrodomestici per 40 rivenditori da sei centri di distribuzione. I suoi addetti alle spedizioni pianificavano i percorsi a mano ogni sera con i fogli di calcolo.

# La sfida
- I percorsi venivano pianificati in 3 ore ogni sera, spesso fino a notte fonda
- I camion erano pieni in media solo al 68%
- I clienti ricevevano una finestra di consegna di un’intera giornata

# La soluzione
Brightline ha collegato il sistema ordini di Fieldstone a un motore di ottimizzazione dei percorsi e ha realizzato una semplice schermata di pianificazione per gli addetti. I percorsi ora vengono proposti automaticamente in pochi minuti e gli addetti controllano solo le eccezioni.

# I risultati
| Indicatore | Prima | Dopo |
| Tempo di pianificazione per sera | 3 ore | 25 minuti |
| Carico medio dei camion | 68% | 86% |
| Finestra di consegna | Intera giornata | 2 ore |
| Tempo medio di consegna | 2,7 giorni | 1,9 giorni |

> «Ora pianifichiamo in pochi minuti ciò che prima ci impegnava tutta la sera, e ai nostri clienti piace la finestra di consegna di due ore.» – Victoria Hayes, Direttrice Operativa, Fieldstone Logistics`,
  },
  'report-board': {
    title: 'Sintesi per il consiglio di amministrazione',
    subtitle: 'Trimestre chiuso il 31 marzo 2026 | Preparata dall’Ufficio del CEO | Riservato',
    body: `# In evidenza
! 18,9 mln € | Fatturato trimestrale
! 24,5% | Margine EBITDA
! 6,2 mln € | Posizione di cassa

# Performance finanziaria
| (in milioni di euro) | Budget | Consuntivo | Scostamento |
| Fatturato | 18,0 | 18,9 | +0,9 |
| Costi operativi | 13,8 | 14,3 | -0,5 |
| EBITDA | 4,2 | 4,6 | +0,4 |
| Spese in conto capitale | 1,5 | 1,1 | +0,4 |

# Avanzamento strategico
- Il nuovo centro di distribuzione di Riverton è stato aperto nei tempi previsti a febbraio
- Il tasso di abbandono dei clienti è sceso all’1,8% mensile, il più basso degli ultimi tre anni
- La fatturazione digitale copre ora l’85% dei clienti

# Decisioni richieste al consiglio
1. Approvare un budget di investimento di 3,2 mln € per l’automazione dei magazzini nel 2026
2. Approvare la nomina di un revisore indipendente per i prossimi tre anni
3. Prendere atto del registro dei rischi aggiornato

> Rischio principale: i prezzi del carburante sono aumentati del 12% nel trimestre. La copertura riguarda il 60% del consumo previsto fino a dicembre.`,
  },

  'invoice-freelance': {
    title: 'Riley Chen Design',
    subtitle: '22 Example Lane, Portland, OR 97000 | riley.chen@example.com | +1 555 0165',
    body: '',
    invoice: {
      number: '2026-014',
      currency: 'EUR',
      issueDate: '3 marzo 2026',
      dueDate: '17 marzo 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Oakridge Coffee Roasters\nAlla c.a. Lucia Romero\n310 Market Street\nLakeview, CA 90000',
      notes:
        'Pagamento con bonifico bancario entro 14 giorni.\nExample Bank · Conto 000-123456-7 · Causale 2026-014\nGrazie per la fiducia!',
      items: [
        { description: 'Design del logo – file finali in tutti i formati', quantity: 1, price: 1200 },
        { description: 'Linee guida del brand (24 pagine)', quantity: 1, price: 850 },
        { description: 'Design delle etichette per i sacchetti di caffè', quantity: 3, price: 240 },
        { description: 'Giri di revisione aggiuntivi (ore)', quantity: 4, price: 65 },
      ],
    },
  },
  'invoice-consulting': {
    title: 'Avery Strategy Consulting',
    subtitle: '1 Example Plaza, Suite 210, Lakeview, CA 90000 | billing@example.com | Partita IVA 00-0000000',
    body: '',
    invoice: {
      number: 'ASC-0042',
      currency: 'EUR',
      issueDate: '31 marzo 2026',
      dueDate: '30 aprile 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Fieldstone Logistics Ltd.\nAlla c.a. Victor Lang, CEO\n9 Example Road\nLakeview, CA 90000',
      notes:
        'Ore come da timesheet allegato per marzo 2026.\nPagamento entro 30 giorni con bonifico bancario a Example Bank, conto 000-765432-1.',
      items: [
        { description: 'Workshop strategico con il team dirigenziale (ore)', quantity: 6, price: 150 },
        { description: 'Analisi di mercato e dei concorrenti (ore)', quantity: 14, price: 150 },
        { description: 'Redazione del rapporto e presentazione (ore)', quantity: 5.5, price: 150 },
        { description: 'Spese di viaggio (ricevute allegate)', quantity: 1, price: 186.4 },
      ],
    },
  },
  'invoice-product': {
    title: 'Greenleaf Home Goods',
    subtitle: '88 Example Boulevard, Riverton, OR 97000 | orders@example.com | +1 555 0102',
    body: '',
    invoice: {
      number: 'GL-10387',
      currency: 'EUR',
      issueDate: '12 aprile 2026',
      dueDate: '26 aprile 2026',
      taxRate: 8,
      discount: 5,
      billTo: 'The Corner Pantry\nAlla c.a. Mei Tanaka\n14 Harbor Street\nRiverton, OR 97000',
      notes:
        'La merce resta di nostra proprietà fino al pagamento integrale.\nResi accettati entro 30 giorni nella confezione originale.',
      items: [
        { description: 'Set tazze in gres (4 pezzi)', quantity: 24, price: 18.5 },
        { description: 'Tovaglioli in lino, confezione da 4', quantity: 30, price: 12 },
        { description: 'Tagliere da portata in bambù, grande', quantity: 12, price: 34 },
        { description: 'Barattolo in vetro per conserve, 1 litro', quantity: 48, price: 6.75 },
      ],
    },
  },
  'invoice-services': {
    title: 'Brightwater Plumbing & Heating',
    subtitle: '48 Example Street, Lakeview, CA 90000 | service@example.com | +1 555 0133 | Licenza n. 000000',
    body: '',
    invoice: {
      number: 'BW-2291',
      currency: 'EUR',
      issueDate: '8 febbraio 2026',
      dueDate: 'Al ricevimento',
      taxRate: 7.5,
      discount: 0,
      billTo: 'Hannah Lee\nAppartamento 4B, Oakridge Residences\n75 Example Avenue\nLakeview, CA 90000',
      notes:
        'I ricambi sono coperti da garanzia di 12 mesi; la manodopera da garanzia di 90 giorni.\nAccettiamo carta, contanti o bonifico bancario.',
      items: [
        { description: 'Diritto di chiamata urgente', quantity: 1, price: 85 },
        { description: 'Manodopera – riparazione caldaia (ore)', quantity: 2.5, price: 70 },
        { description: 'Valvola di pressione sostitutiva', quantity: 1, price: 48.9 },
        { description: 'Spurgo dei radiatori e controllo dell’impianto', quantity: 1, price: 40 },
      ],
    },
  },
  'invoice-classic': {
    title: 'Hale & Partners Bookkeeping',
    subtitle: '5 Example Square, Madison, WI 53000 | accounts@example.com | +1 555 0106',
    body: '',
    invoice: {
      number: '000318',
      currency: 'EUR',
      issueDate: '1° maggio 2026',
      dueDate: '15 maggio 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Lakeside Dental Clinic\nAlla c.a. Dott. Paul Okafor\n120 Lake Road\nMadison, WI 53000',
      notes: 'Grazie per la continua fiducia.\nSi prega di indicare il numero di fattura nel pagamento.',
      items: [
        { description: 'Contabilità mensile – aprile 2026', quantity: 1, price: 450 },
        { description: 'Elaborazione paghe (dipendenti)', quantity: 9, price: 18 },
        { description: 'Dichiarazione trimestrale dell’imposta sulle vendite', quantity: 1, price: 120 },
      ],
    },
  },
  'invoice-agency': {
    title: 'Lumen Works Agency',
    subtitle:
      '200 Harbor Road, Riverton, OR 97000 | finance@example.com | +1 555 0197 | lumenworks.example.com',
    body: '',
    invoice: {
      number: 'LW-2026-041',
      currency: 'EUR',
      issueDate: '1° aprile 2026',
      dueDate: '15 aprile 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Maison Clair Cosmetics\nAlla c.a. Sophie Laurent, Marketing Manager\n500 Example Avenue, Floor 12\nNew York, NY 10000',
      notes:
        'Periodo di retainer: aprile 2026. La spesa pubblicitaria è fatturata al costo, con le ricevute nel report mensile.\nPagamento entro 14 giorni a Example Bank, conto 000-246810-3.',
      items: [
        { description: 'Retainer mensile – contenuti e social media', quantity: 1, price: 4800 },
        { description: 'Gestione del paid media (Meta e Google)', quantity: 1, price: 1500 },
        { description: 'Giornata di fotografia di prodotto', quantity: 1, price: 1650 },
        { description: 'Spesa pubblicitaria – aprile (addebito a costo)', quantity: 1, price: 6200 },
        { description: 'Report mensile sulle performance', quantity: 1, price: 0 },
      ],
    },
  },
  'invoice-quote': {
    title: 'Fieldstone Builders',
    subtitle: '9 Example Road, Lakeview, CA 90000 | quotes@example.com | +1 555 0181 | Licenza n. 000000',
    body: '',
    invoice: {
      number: 'Q-2026-077',
      currency: 'EUR',
      issueDate: '14 aprile 2026',
      dueDate: '14 maggio 2026',
      taxRate: 10,
      discount: 0,
      billTo: 'Emma e Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        '> Condizioni: acconto del 30% all’accettazione, 40% al completamento della struttura, 30% alla consegna. I lavori possono iniziare entro tre settimane dall’accettazione.\nI prezzi includono materiali e smaltimento dei rifiuti. Eventuali lavori extra saranno preventivati separatamente prima dell’avvio.',
      items: [
        { description: 'Preparazione del cantiere e scavo', quantity: 1, price: 3200 },
        { description: 'Fondazione in calcestruzzo (m²)', quantity: 28, price: 145 },
        { description: 'Struttura in legno e isolamento (m²)', quantity: 28, price: 310 },
        { description: 'Copertura con lucernario', quantity: 1, price: 5400 },
        { description: 'Impianto elettrico', quantity: 1, price: 2850 },
        { description: 'Finiture interne e tinteggiatura (m²)', quantity: 28, price: 95 },
      ],
    },
  },
  'invoice-photo': {
    title: 'Noa Bennett Photography',
    subtitle: 'noa@example.com | +1 555 0137 | noabennett.example.com',
    body: '',
    invoice: {
      number: 'NB-0612',
      currency: 'EUR',
      issueDate: '20 giugno 2026',
      dueDate: '4 luglio 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emily Carter e James Wood\n7 Orchard Road\nLakeview, CA 90000',
      notes:
        'Matrimonio del 13 giugno 2026. La vostra galleria online resterà disponibile per 12 mesi.\nCon i migliori auguri per la vostra nuova vita insieme!',
      items: [
        {
          description: 'Copertura fotografica del matrimonio per l’intera giornata (10 ore)',
          quantity: 1,
          price: 2400,
        },
        { description: 'Secondo fotografo', quantity: 1, price: 600 },
        { description: 'Galleria online con foto ritoccate (oltre 500 foto)', quantity: 1, price: 0 },
        { description: 'Album fotografico rilegato in lino, 30 pagine', quantity: 1, price: 480 },
      ],
    },
  },
  'invoice-it': {
    title: 'Brightline IT Services',
    subtitle: '200 Harbor Road, Riverton, OR 97000 | support@example.com | +1 555 0174',
    body: '',
    invoice: {
      number: 'BIT-5530',
      currency: 'EUR',
      issueDate: '1° giugno 2026',
      dueDate: '1° luglio 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Lakeside Dental Clinic\nAlla c.a. Responsabile dello studio\n120 Lake Road\nMadison, WI 53000',
      notes:
        'Periodo di servizio: giugno 2026. Orari del supporto: dal lunedì al venerdì, dalle 8:00 alle 18:00.\nPagamento con addebito diretto alla data di scadenza.',
      items: [
        { description: 'Assistenza IT gestita (per dispositivo)', quantity: 25, price: 32 },
        { description: 'Licenze software per ufficio (per utente)', quantity: 18, price: 12.5 },
        { description: 'Spazio di backup nel cloud (per TB)', quantity: 2, price: 45 },
        { description: 'Intervento in sede – potenziamento della rete (ore)', quantity: 3, price: 95 },
        { description: 'Abbonamento di sicurezza firewall', quantity: 1, price: 60 },
      ],
    },
  },
  'invoice-legal': {
    title: 'Whitlock & Hale Advisors',
    subtitle: '1 Example Plaza, Suite 900, Boston, MA 02000 | accounts@example.com | +1 555 0109',
    body: '',
    invoice: {
      number: 'WH-26-0193',
      currency: 'EUR',
      issueDate: '30 aprile 2026',
      dueDate: '30 maggio 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Granite Ridge Manufacturing\nAlla c.a. Ufficio Legale\n400 Example Parkway\nChicago, IL 60000',
      notes:
        'Pratica: rinegoziazione del contratto di fornitura (rif. GR-2026-07).\nI dettagli delle ore prestate sono disponibili su richiesta.',
      items: [
        { description: 'Revisione del contratto e modifiche (ore)', quantity: 7.5, price: 280 },
        { description: 'Incontri di negoziazione (ore)', quantity: 4, price: 280 },
        { description: 'Memorandum di ricerca giuridica', quantity: 1, price: 950 },
        { description: 'Spese di deposito e corriere', quantity: 1, price: 64.5 },
      ],
    },
  },
  'invoice-wholesale': {
    title: 'Greenleaf Wholesale',
    subtitle:
      '88 Example Boulevard, Riverton, OR 97000 | trade@example.com | +1 555 0102 | Conto commerciale TA-2201',
    body: '',
    invoice: {
      number: 'GW-77814',
      currency: 'EUR',
      issueDate: '5 maggio 2026',
      dueDate: '4 giugno 2026',
      taxRate: 0,
      discount: 10,
      billTo: 'Oakline Home Store\nAlla c.a. Ufficio Acquisti\n75 Industrial Way\nLakeview, CA 90000',
      notes:
        'Applicato sconto commerciale del 10%. Consegna su bancale entro 5 giorni lavorativi.\nCertificato di rivendita in archivio: nessuna imposta sulle vendite applicata.',
      items: [
        { description: 'Piatto piano in gres, set da 6 (SKU SW-206)', quantity: 40, price: 42 },
        { description: 'Tovaglia in lino 140 x 240 cm (SKU LN-240)', quantity: 60, price: 28.5 },
        { description: 'Caraffa in vetro da 1 litro (SKU GC-100)', quantity: 120, price: 9.8 },
        { description: 'Set di posate in bambù (SKU BC-024)', quantity: 80, price: 15.25 },
        { description: 'Consegna su bancale', quantity: 2, price: 95 },
      ],
    },
  },
  'invoice-interior': {
    title: 'Atelier Lumen Interiors',
    subtitle: '14 Example Mews, Lakeview, CA 90000 | hello@example.com | +1 555 0156',
    body: '',
    invoice: {
      number: 'AL-2026-09',
      currency: 'EUR',
      issueDate: '15 ottobre 2026',
      dueDate: '29 ottobre 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emma e Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        'È stato un piacere progettare la vostra casa insieme a voi.\nPagamento con bonifico bancario a Example Bank, conto 000-112233-4.',
      items: [
        { description: 'Concept di interior design e moodboard', quantity: 1, price: 2800 },
        { description: 'Ricerca di arredi e illuminazione (compenso)', quantity: 1, price: 1900 },
        { description: 'Gestione del progetto (ore)', quantity: 22, price: 85 },
        { description: 'Giornata di styling con accessori', quantity: 1, price: 750 },
      ],
    },
  },
};

// The ATS-safe resume (Resume Builder) shows the classic one-column sample: same content, plainer design.
samples['resume-ats'] = samples['resume-classic'];

export default samples;
