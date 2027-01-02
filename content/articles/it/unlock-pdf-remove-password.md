---
title: Sbloccare un PDF: rimuovere una password che conosci
description: Rimuovi la password da un PDF di cui la conosci. Scopri la differenza tra password di apertura e password delle autorizzazioni e cosa non si può fare.
image: /blog/unlock-pdf-remove-password/workspace-it.webp
---
Se un PDF ti chiede la password ogni volta che lo apri, e tu la conosci, puoi salvare una copia sbloccata e smettere di digitarla. [Sblocca PDF](/unlock-pdf) fa proprio questo: gli dai la password e scrive un nuovo file senza la protezione.

È importante sapere cosa non fa. Serve per i file che sei autorizzato ad aprire. Non indovina, non viola e non aggira le password, e non può aprire un file la cui password nessuno ricorda.

## Due tipi di password in un PDF

Un PDF può avere due password diverse e lo strumento le gestisce entrambe.

- La **password di apertura** serve prima ancora di poter leggere il documento.
- La **password delle autorizzazioni**, detta anche password del proprietario, controlla le restrizioni su stampa, copia e modifica. Un file può aprirsi liberamente e avere comunque queste restrizioni.

Quando sblocchi un file, il risultato non ha né l'una né l'altra: si apre senza password e non ha restrizioni. Lo strumento lo verifica da solo dopo aver scritto il file e lo comunica; se la verifica fallisce, il file non viene salvato.

## Passo dopo passo

1. Apri [Sblocca PDF](/unlock-pdf) e scegli il file con **Scegli un PDF**, oppure trascinalo sulla pagina.
2. Leggi il pannello **Protezione rilevata**. Mostra se la **Password di apertura** è **Richiesta** o **Non richiesta**, il tipo di **Cifratura** e lo stato delle **Restrizioni** per stampa, copia e modifica. Finché non sblocchi il file, alcuni valori compaiono come "Nascosta fino allo sblocco" o "Nascosta".
3. Digita la password in **Password del documento**. Il pulsante a forma di occhio ti permette di controllare ciò che hai scritto.
4. Seleziona **Sblocca e scarica**.

![La pagina Sblocca PDF di PDF NOVA prima di aggiungere un file](/blog/unlock-pdf-remove-password/start-it.webp "La pagina Sblocca PDF appena aperta, con l'opzione per scegliere un PDF")

![L'area di lavoro di Sblocca PDF con un PDF protetto caricato](/blog/unlock-pdf-remove-password/workspace-it.webp "L'area di lavoro con un documento protetto caricato, con la protezione rilevata e il campo della password")

Il risultato dice "Il tuo PDF è sbloccato". Il file originale resta intatto: ricevi una nuova copia.

Se il file non ha una password, la pagina indica "Questo PDF non è protetto da password" e propone **Proteggilo invece**.

## Quale password devo digitare?

Il suggerimento sul campo dice che è la password che apre il PDF, oppure la sua password delle autorizzazioni (del proprietario). In pratica:

- Se il file non si apre, digita la password che usi per aprirlo.
- Se si apre ma non puoi stampare, copiare o modificare, digita la password delle autorizzazioni. La pagina ti avvisa "Questo PDF si apre liberamente ma limita alcune azioni" e te la chiede.
- Se la password che hai digitato apre il file ma l'autore lo ha anche limitato, ti viene chiesta la password delle autorizzazioni per rimuovere tutta la protezione.

Di norma la password delle autorizzazioni ce l'ha solo chi ha protetto il file. Se non sei tu, chiedila a quella persona.

## Cosa Sblocca PDF non può fare

La pagina lo dice chiaramente: qui le password dimenticate non possono essere recuperate né indovinate. Non esiste una modalità di violazione e non viene memorizzato nulla che si possa consultare in seguito, quindi le strade sono due: ritrovare la password (il tuo gestore di password, l'email arrivata con il file, il mittente) oppure chiedere al mittente una copia non protetta.

Sblocca solo i documenti a cui sei autorizzato ad accedere. Togliere la protezione a un file che non hai il diritto di aprire può essere contrario alla legge o ai termini del proprietario del documento.

## Errori comuni

- **Questa password non è corretta.** Controlla il blocco maiuscole, il layout della tastiera e gli spazi copiati da un'email. Se ti hanno dato due password, prova l'altra.
- **Impossibile decifrare questo PDF. Potrebbe essere danneggiato.** La struttura del file potrebbe essere rotta. Prova [Ripara PDF](/repair-pdf), come spiegato in [come riparare un PDF danneggiato](/blog/repair-damaged-pdf). Ripara PDF non può leggere un file cifrato, quindi se il file è protetto e danneggiato ti serve una copia funzionante o un altro download.
- **Impossibile leggere questo file come PDF.** Il messaggio suggerisce prima Ripara PDF, per lo stesso motivo.

## Perché sbloccare un PDF

- Per non dover riscrivere la password di un file che usi spesso, su un dispositivo di cui ti fidi.
- Per unire, dividere, modificare o comprimere il file. [Unire file PDF](/blog/merge-pdf-files-in-order) e [dividerli](/blog/split-pdf-extract-pages) funziona su una copia sbloccata.
- Per stampare o copiare da un documento le cui restrizioni le avevi impostate tu e che hai dimenticato.

Ricorda che una copia sbloccata può essere letta da chiunque la riceva. Se dopo ti serve ancora la protezione, aggiungila di nuovo con [Proteggi PDF](/protect-pdf), come spiegato in [proteggere un PDF con una password](/blog/protect-pdf-with-password). Per togliere i dati nascosti, come il nome dell'autore, vedi [come rimuovere i metadati di un PDF](/blog/remove-pdf-metadata).

## Privacy

Sblocca PDF funziona sul tuo dispositivo con il motore qpdf. La pagina dice che il file e la password non lasciano mai il tuo browser: non viene caricato nulla. Per un quadro generale, vedi [gli strumenti PDF online sono sicuri?](/blog/are-online-pdf-tools-safe)

## Domande frequenti

### Sblocca PDF è gratuito?

Sì. Funziona senza account.

### Può rimuovere una password che ho dimenticato?

No. Serve la password corretta e non indovina né viola nulla.

### Sbloccare modifica il file originale?

No. Scarichi una nuova copia sbloccata.

### Il file si apre ma non riesco a stamparlo. E ora?

Ha una restrizione, non una password di apertura. Inserisci la password delle autorizzazioni (del proprietario) in **Password del documento**.
