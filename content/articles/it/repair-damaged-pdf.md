---
title: Come riparare un PDF danneggiato o corrotto
description: Il PDF non si apre o mostra errori? Scopri cosa può riparare Ripara PDF, cosa no, le cause più comuni del danno e come leggere il suo rapporto.
image: /blog/repair-damaged-pdf/workspace-it.webp
---
Un PDF che non si apre, che si apre come una finestra vuota o che segnala che il file è danneggiato spesso si può sistemare. Il testo e le immagini possono essere ancora nel file, mentre l'"indice" che dice al lettore dove si trova ogni cosa si è rotto. [Ripara PDF](/repair-pdf) ricostruisce quell'indice e recupera ciò che può.

Non può restituire dati che nel file non ci sono. Questa guida spiega cosa fa, come leggere il suo rapporto e cosa provare quando non basta.

## Perché i PDF si danneggiano

- **Un download incompleto.** La connessione è caduta e il file è stato interrotto prima della fine.
- **Un allegato email troncato** oppure una copia non riuscita su una chiavetta USB o in una cartella di rete.
- **Un'esportazione difettosa** da un programma che ha scritto il file in modo errato.
- **Dati in più** aggiunti prima del file, come testo di una pagina web o di un gateway di posta.

In tutti questi casi la fine del file o la sua tabella interna manca o è sbagliata. Le pagine in sé possono essere intatte.

## Passo dopo passo

1. Apri [Ripara PDF](/repair-pdf) e seleziona il file con **Scegli un PDF danneggiato**, oppure trascinalo sulla pagina.
2. Leggi lo stato. Dice "Questo file non può essere aperto così com'è." oppure "Questo PDF si apre, ma potrebbe avere ancora problemi strutturali."
3. Seleziona **Ripara PDF**. Mentre lavora vedi "Lettura del file e ricostruzione della sua struttura in corso…".
4. Leggi il **Rapporto di riparazione**. **Problemi rilevati** elenca cosa non andava e **Riparazioni effettuate** elenca cosa è stato fatto.
5. Controlla le **Pagine recuperate** e scarica il file riparato.

![La pagina Ripara PDF di PDF NOVA prima di aggiungere un file](/blog/repair-damaged-pdf/start-it.webp "La pagina Ripara PDF appena aperta, con l'opzione per scegliere un PDF danneggiato")

![L'area di lavoro di Ripara PDF con un PDF caricato](/blog/repair-damaged-pdf/workspace-it.webp "L'area di lavoro con un documento caricato, con lo stato e il rapporto di riparazione")

## Cosa fa la riparazione

Lo strumento legge i byte grezzi del file e controlla l'intestazione, il marcatore di fine e la tabella dei riferimenti incrociati, cioè l'indice che punta a ogni oggetto. Può segnalare problemi come:

- Manca l'intestazione del PDF, oppure ci sono dati imprevisti prima.
- Manca la fine del file e potrebbe essere stato troncato.
- Il puntatore o la tabella dei riferimenti incrociati punta alla posizione sbagliata.
- Manca l'elenco delle pagine.

Le riparazioni ne conseguono: rimuovere i dati prima dell'intestazione o i dati danneggiati alla fine, scrivere una nuova tabella dei riferimenti incrociati e un nuovo trailer del file oppure, quando l'elenco delle pagine è perso, ritrovare le pagine e rimetterle nell'ordine del file. In quel caso il rapporto ti chiede di controllare l'ordine.

Se la struttura non può essere sistemata sul posto, le pagine vengono copiate in un nuovo file. Il rapporto allora dice che segnalibri e campi del modulo non sono stati mantenuti. Se il file era già a posto, dice "Nessun problema strutturale. Il file è stato riscritto in modo pulito."

## Cosa non può fare

La pagina lo dice senza giri di parole: il contenuto mancante dal file non può essere riportato indietro. In pratica:

- Un download interrotto a metà non si può completare; le pagine mai ricevute sono perse. La soluzione più rapida è scaricare di nuovo il file o chiedere una nuova copia al mittente.
- Se il danno è dentro il contenuto di una pagina o in un'immagine, quella pagina può tornare vuota o non tornare affatto. Il titolo del risultato indica quante pagine sono state recuperate, quindi confrontale con il numero di pagine che ti aspetti.
- Il file riparato è una copia riscritta. L'originale non viene modificato, quindi conservalo finché il risultato non ti soddisfa.

Apri il file scaricato e sfoglialo prima di farci affidamento, soprattutto se il rapporto dice che le pagine sono state rimesse nell'ordine del file.

## Se il file è protetto da password

Ripara PDF non può leggere un file cifrato. Lo stato dice "Questo PDF è protetto da password." e suggerisce di sbloccarlo prima con la sua password, poi di riparare la copia sbloccata. Usa [Sblocca PDF](/unlock-pdf), come descritto in [sbloccare un PDF di cui conosci la password](/blog/unlock-pdf-remove-password). Senza la password non si può fare nulla.

## Dopo la riparazione

Quando il file si apre, puoi usare normalmente gli altri strumenti:

- Alleggeriscilo se è pesante: vedi [ridurre la dimensione di un PDF per l'email](/blog/reduce-pdf-size-for-email).
- Tieni le pagine buone con [Dividi PDF](/blog/split-pdf-extract-pages), oppure ricostruisci un documento da più parti con [Unisci PDF](/blog/merge-pdf-files-in-order).
- Per una scansione che torna solo come immagini, esegui l'OCR: [come rendere ricercabile un PDF scansionato](/blog/ocr-scanned-pdf-searchable).

Diversi strumenti, come Proteggi PDF e Sblocca PDF, suggeriscono di eseguire prima Ripara PDF quando non riescono a leggere un file, quindi è un buon passaggio prima di cifrare o convertire un documento ostinato.

## Privacy

Ripara PDF funziona nel browser e la pagina dice che non viene caricato nulla. È utile per i file danneggiati che non puoi condividere facilmente. Per approfondire, vedi [gli strumenti PDF online sono sicuri?](/blog/are-online-pdf-tools-safe)

## Domande frequenti

### Ripara PDF è gratuito?

Sì. Funziona senza account.

### Recupererà ogni pagina?

Non sempre. Recupera ciò che è ancora nel file. Il rapporto e il numero di pagine recuperate mostrano cosa è stato salvato.

### Può sistemare un PDF scaricato solo in parte?

Può riparare la fine troncata e recuperare le pagine arrivate, ma non può creare le pagine mancanti. Se puoi, scarica di nuovo il file.

### Segnalibri e campi del modulo si salveranno?

A volte no. Se le pagine hanno dovuto essere copiate in un nuovo file, il rapporto dice che segnalibri e campi del modulo non sono stati mantenuti.
