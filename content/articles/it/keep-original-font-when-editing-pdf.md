---
title: Perché cambia il font quando modifichi un PDF
description: Il testo modificato in un PDF cambia font? Scopri perché i PDF contengono solo parte del font, come tenere l’originale e cosa fare se manca una lettera.
image: /blog/keep-original-font-when-editing-pdf/edited-it.webp
---
Cambi una parola in un PDF e torna in Arial o Times, un po’ più grande o un po’ più in grassetto del testo intorno. Il resto della riga usa un elegante serif, la tua correzione sembra incollata. È la lamentela più comune sugli editor PDF, e ha una causa precisa.

Un PDF raramente contiene font completi. Per tenere i file piccoli e rispettare le licenze dei font, la maggior parte dei programmi incorpora solo le lettere che il documento usa davvero, un cosiddetto sottoinsieme (subset). Un editor che non può riutilizzare quel font incorporato, o che ha bisogno di una lettera che il sottoinsieme non contiene, deve scrivere il tuo testo in un altro font. [Modifica testo PDF](/edit-pdf) su PDF NOVA riutilizza il font del documento per ogni lettera che ha, scrive solo le lettere mancanti nel font più simile che riesce a trovare e ti dice esattamente quale font ha usato.

## Perché i font cambiano quando modifichi un PDF

In un PDF tipico succedono tre cose:

- **Il font è un sottoinsieme.** Se la parola "chantilly" non compare mai in un menu, la lettera "y" potrebbe semplicemente non essere nel file. Se la scrivi, non esiste una forma per essa.
- **Il font non è sul tuo computer.** Il documento è stato fatto con un font che non hai mai installato. Molti editor ripiegano allora su un font standard come Helvetica o Times, per tutta la riga o il paragrafo.
- **Il testo è impaginato lettera per lettera.** Dimensione, spaziatura tra le lettere, spaziatura tra le parole e scala orizzontale sono memorizzate per ogni pezzo di testo. Un editor che riscrive la riga con i propri valori predefiniti li cambia, anche con il font giusto.

Quindi "mantenere il font originale" significa tre cose: riutilizzare il font incorporato dove possibile, trovare la corrispondenza reale più vicina per ciò che manca e mantenere dimensione e spaziatura del testo originale.

## Come PDF NOVA sceglie il font del testo modificato

Quando cambi il testo, l’editor prova queste opzioni in ordine:

1. **Il font del documento.** Se il font incorporato contiene ogni carattere del tuo nuovo testo, il testo viene scritto con quel font, lettera per lettera. La maggior parte delle correzioni, come date, numeri, nomi fatti di lettere che il documento già usa, rientra in questo caso.
2. **Lo stesso font da un’altra fonte.** Se mancano lettere, l’editor cerca la stessa famiglia: un font PDF standard con quel nome, un font che hai caricato, o un font della libreria con lo stesso nome o fatto per corrispondere. Arial è abbinato ad Arimo, Times New Roman a Tinos, Courier New a Cousine, Calibri a Carlito, Cambria a Caladea e Georgia a Gelasio. Hanno le stesse larghezze delle lettere, quindi la riga mantiene la sua lunghezza.
3. **Il disegno più simile disponibile.** Solo quando non esiste una corrispondenza ripiega su un font dall’aspetto simile, e solo allora l’Ispettore dice "Font più simile disponibile".

Le lettere che il font originale ha restano nel font originale. Solo quelle mancanti usano la corrispondenza, e in ogni caso l’editor mantiene dimensione, spaziatura e colore del testo originale.

## Passo dopo passo: modificare il testo mantenendo il font originale

1. Apri [Modifica testo PDF](/edit-pdf) e scegli il PDF.
2. Con **Modifica testo** selezionato, clicca sul testo da cambiare.
3. Leggi la sezione **Tipografia** dell’**Ispettore**: inizia con "Font originale:" e il nome trovato nel file.
4. Scrivi la tua modifica e guarda l’Ispettore. Se ogni lettera è disponibile, non viene mostrato altro. Se alcune non lo sono, una riga come "Glifi originali mantenuti; i caratteri assenti nel font originale (h y) usano Lora." elenca i caratteri mancanti e il font usato per essi.
5. Seleziona **Scarica PDF** quando il risultato ti convince.

![Un menu aperto in Modifica testo PDF con una riga modificata e l’Ispettore che mostra il font originale](/blog/keep-original-font-when-editing-pdf/edited-it.webp "Il nome del dolce modificato è scritto con il font incorporato del menu; l’Ispettore ne mostra il nome")

![L’Ispettore che elenca i caratteri che il font incorporato non ha e il font usato per essi](/blog/keep-original-font-when-editing-pdf/missing-it.webp "Le nuove lettere che non sono nel sottoinsieme incorporato sono elencate nell’Ispettore, con il font usato per esse")

In questo esempio il font del menu è Lora, che esiste anche nella libreria di font di PDF NOVA, quindi i caratteri mancanti ("h" e "y" in "Cioccolata calda con chantilly") vengono dalla stessa famiglia. Con un font commerciale che non può essere distribuito, ottieni il font corrispondente dall’elenco qui sopra, oppure il disegno più simile.

## Cosa fare quando manca una lettera

- **Riformula.** Sembra banale, ma funziona: "con panna montata" al posto di "con chantilly", o un sinonimo, mantiene tutto nel font incorporato.
- **Carica il font se ce l’hai.** Nell’Ispettore apri la **Libreria font** e scegli **Carica font** (TTF, OTF, WOFF o WOFF2, fino a 5 MB). Devi confermare di avere il permesso di incorporare il font nei PDF. Il font caricato resta sul tuo dispositivo e viene incorporato nel PDF che scarichi, e l’editor lo userà per le lettere mancanti di quella famiglia.
- **Accetta la corrispondenza.** Per le coppie compatibili nelle misure come Calibri e Carlito, la differenza è difficile da vedere a dimensione di lettura normale.

Grassetto e corsivo richiedono un vero font in grassetto o in corsivo. L’editor non li simula ispessendo o inclinando le lettere, perché questi stili sintetici non vengono esportati. Se carichi un font, carica anche il file in grassetto o corsivo quando ti serve.

## Dimensione, spaziatura e lunghezza della riga

I font sono solo metà dell’aspetto. L’editor legge anche dimensione, spaziatura tra le lettere, spaziatura tra le parole e scala orizzontale di ogni pezzo di testo, e le nuove lettere usano gli stessi valori. Quando una parola nuova è più larga della vecchia, lo spazio che segue assorbe la differenza, quindi il resto della riga non si sposta a meno che lo spazio diventi troppo piccolo. Se cambi tu la dimensione o il font nell’Ispettore, il paragrafo viene impaginato di nuovo con le tue impostazioni. La sezione "Quando il testo è più lungo" (Auto, Adatta, Espandi, A capo) decide cosa succede quando il nuovo testo non sta più nella sua casella.

Dopo il download, l’editor rilegge il file salvato. Se testo, font o posizione nel file differiscono da ciò che hai visto, lo dice: "Il PDF salvato potrebbe differire da ciò che vedi", seguito dai dettagli.

## Limiti

- Una scansione non contiene un file di font da conservare: l’editor stima dall’immagine un carattere simile (può mostrare un font della libreria, come Gelasio), quindi il risultato è una corrispondenza vicina, non il font originale.
- Il testo arabo viene composto come un intero paragrafo, quindi una modifica lì viene impaginata di nuovo anziché cambiata lettera per lettera.
- Alcuni font non si possono leggere abbastanza bene per riscrivere il testo in sicurezza. L’editor allora copre il vecchio testo invece di rimuoverlo e dice "Coperto, originale conservato sotto" con il motivo. Vedi [modificare o coprire con un riquadro bianco](/blog/edit-pdf-vs-whiteout).
- I font caricati la cui licenza vieta l’incorporamento vengono rifiutati con un messaggio.

## Domande frequenti

### Posso estrarre il font dal PDF e installarlo?

Di solito no. Il font incorporato è spesso un sottoinsieme con solo alcune lettere, e i font sono concessi in licenza separatamente dai documenti che li usano.

### Che cosa fa "Usa i font PDF standard"?

Passa il testo selezionato a uno dei font integrati in ogni lettore PDF (Helvetica, Times o Courier). Si vedono uguali in ogni lettore, ma il testo non usa più il font del documento.

### Perché il testo modificato sembra leggermente diverso a schermo rispetto al file scaricato?

La pagina che vedi mentre modifichi è un’anteprima disegnata dal tuo browser. Conta il file scaricato: aprilo nel tuo lettore PDF abituale, e se differisce, il controllo dell’editor dopo il salvataggio ti dice dove.

Per le correzioni di tutti i giorni, vedi [come correggere un errore in un PDF senza il file Word](/blog/fix-typo-in-pdf-without-word) e la guida generale a [modificare il testo di un PDF online](/blog/edit-pdf-text-online).
