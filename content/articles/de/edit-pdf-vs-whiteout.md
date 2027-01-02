---
title: Text in PDF weiß abdecken oder bearbeiten?
description: Eine weiße Box verbirgt PDF-Text nur optisch, er bleibt in der Datei kopierbar. Was sich ändert, wenn Sie den Text bearbeiten, und wann Sie besser schwärzen.
image: /blog/edit-pdf-vs-whiteout/whiteout-de.webp
---
Es gibt zwei Wege, Text in einem PDF zu „ändern“. Sie können ein weißes Rechteck über den alten Text legen und den neuen Text darüber tippen, oder Sie ändern den Text selbst. Auf dem Bildschirm können beide identisch aussehen. In der Datei sind sie völlig verschieden, und der Unterschied zeigt sich, sobald jemand das verschickte Dokument durchsucht, kopiert oder maschinell verarbeitet.

Kurz gesagt: Eine weiße Box (Weiß abdecken) legt nur eine Form über die Seite; der alte Text bleibt in der Datei und lässt sich markieren, kopieren, durchsuchen und von Software lesen. Beim Bearbeiten werden die Zeichen im Seiteninhalt ersetzt, der alte Text ist also weg. Muss etwas aus Gründen der Vertraulichkeit verschwinden, nutzen Sie das Schwärzen, das Inhalte dauerhaft entfernt. [PDF-Text bearbeiten](/edit-pdf) auf PDF NOVA macht die bearbeitende Variante und sagt Ihnen in den seltenen Fällen Bescheid, in denen es stattdessen abdecken muss.

## Was eine weiße Box wirklich tut

Eine PDF-Seite ist eine Liste von Zeichenanweisungen: Zeichne diesen Text hier in dieser Schrift, zeichne diese Linie, zeichne dieses Bild. „Weiß abdecken“ fügt am Ende eine weitere Anweisung hinzu: Zeichne hier ein weißes Rechteck. Der Text darunter wird zuerst gezeichnet und dann übermalt.

Das hat Folgen:

- **Die Suche findet ihn.** Drücken Sie in einem beliebigen PDF-Reader Strg+F und tippen Sie das abgedeckte Wort: Der Reader springt zur weißen Box.
- **Kopieren verrät ihn.** Markieren Sie den Bereich oder die ganze Seite, kopieren Sie und fügen Sie in einen Texteditor ein: Der versteckte Text kommt zurück.
- **Software liest ihn.** Bewerbermanagement-Systeme, Buchhaltungsprogramme, Suchmaschinen und Screenreader arbeiten mit dem Text, nicht mit dem Bild der Seite. Für sie existiert die weiße Box nicht.
- **Die Box lässt sich entfernen.** Jeder mit einem PDF-Editor kann das Rechteck markieren und löschen.

Der Editor von PDF NOVA hat ein Werkzeug **Weiß abdecken**, und der Inspektor sagt deutlich, was es tut: »„Weiß abdecken“ deckt Inhalt nur optisch ab. Der darunterliegende Text lässt sich weiterhin markieren oder extrahieren – verwenden Sie PDF schwärzen, um ihn dauerhaft zu entfernen.«

![Eine weiße Box über einem Preis in einem Angebot, der Inspektor warnt, dass Weiß abdecken Inhalt nur optisch abdeckt](/blog/edit-pdf-vs-whiteout/whiteout-de.webp "Weiß abdecken verbirgt den alten Preis auf dem Bildschirm, und der Inspektor warnt, dass der Text darunter in der Datei bleibt")

## Was das Bearbeiten des Textes bewirkt

Mit **Text bearbeiten** ändert PDF NOVA die Zeichenanweisung selbst. Beim Speichern schreibt es das Textstück, das Ihre Änderung enthält, im Seiteninhalt neu, tauscht die alten Buchstabencodes gegen die neuen in derselben Schrift, Größe, Laufweite, Farbe und Position und lässt alles andere unberührt. Danach liest es die Seite erneut und prüft, ob jeder Buchstabe genau dort sitzt, wo er geplant war; wenn nicht, stellt es die Seite wieder her und geht einen sichereren Weg.

Das Ergebnis: Der alte Text steht nicht mehr in der Datei. Die Suche findet ihn nicht, Kopieren liefert den neuen Text, und Software liest, was Sie sehen. Der Inspektor sagt es vor dem Speichern: „Originaltext: wird beim Speichern aus der Datei entfernt.“

![Derselbe Preis mit Text bearbeiten geändert, der Inspektor sagt, dass der Originaltext beim Speichern entfernt wird](/blog/edit-pdf-vs-whiteout/edited-de.webp "Text bearbeiten ersetzt den Preis selbst: Der Inspektor sagt, dass der alte Text beim Speichern die Datei verlässt")

## Wenn der Editor stattdessen abdecken muss

In wenigen Situationen könnte das Umschreiben des Textes die Seite beschädigen: Der Text ist Teil eines gemeinsam genutzten Objekts, das an mehreren Stellen gezeichnet wird, er dient zugleich als Beschnittform für anderen Inhalt, oder seine Schrift lässt sich nicht zuverlässig lesen. PDF NOVA rät in diesen Fällen nicht. Es deckt den alten Text mit der Seitenfarbe ab, schreibt den neuen Text darüber und kennzeichnet das deutlich: „Abgedeckt, Original bleibt darunter erhalten“, mit dem Grund. Sie wissen genau, welche Teile Ihres Dokuments abgedeckt statt entfernt sind.

## Warum das beim Versenden der Datei zählt

- **Rechnungen und Angebote.** Ein abgedeckter alter Preis steht noch in der Datei. Ein Kunde, der danach sucht, oder ein Buchhaltungssystem, das ihn liest, kann ihn finden.
- **Lebensläufe.** Jobbörsen lesen den Text Ihres Lebenslaufs aus. Ein abgedeckter Jobtitel kann neben dem neuen auftauchen (siehe [Lebenslauf als PDF bearbeiten](/blog/edit-pdf-cv-resume)).
- **Verträge.** Wer eine Klausel aus dem PDF in eine E-Mail kopiert, holt womöglich den abgedeckten Wortlaut zurück.
- **Barrierefreiheit.** Screenreader lesen den abgedeckten Text vor, Menschen, die darauf angewiesen sind, hören also etwas anderes als das, was Sie gemeint haben.
- **Personenbezogene Daten.** Eine weiß abgedeckte Ausweis- oder Kontonummer ist nicht entfernt. Bei allem Vertraulichen reicht auch das Bearbeiten nicht: Nutzen Sie [PDF schwärzen](/redact-pdf), das den Inhalt entfernt und das Ergebnis prüft. Unsere Anleitung [PDF dauerhaft schwärzen](/blog/redact-pdf-permanently) erklärt, warum schwarze und weiße Boxen scheitern.

## So prüfen Sie jedes PDF selbst

Sie müssen keinem Werkzeug vertrauen, auch unserem nicht. Drei schnelle Tests an der Datei, die Sie verschicken wollen:

1. Öffnen Sie sie in Ihrem gewohnten PDF-Reader und suchen Sie (Strg+F) nach dem alten Wort oder der alten Zahl.
2. Markieren Sie den gesamten Text der Seite (Strg+A), kopieren Sie ihn und fügen Sie ihn in einen einfachen Texteditor ein.
3. Extrahieren Sie den Text mit [PDF in Text](/pdf-to-text), das in Ihrem Browser läuft, und suchen Sie nach dem alten Wert.

Taucht der alte Text in einem davon auf, steht er noch in der Datei.

## Was wann verwenden

- **Text bearbeiten**, um Text zu korrigieren oder zu aktualisieren: ein Tippfehler, ein Datum, ein Preis, ein Name, ein Jobtitel. Der alte Text verlässt die Datei.
- **Weiß abdecken**, um etwas auf der Seite zu verbergen, wenn es nicht darauf ankommt, dass es in der Datei bleibt, etwa um ein gedrucktes Formularfeld zu leeren, bevor Sie hineinschreiben, oder eine Markierung abzudecken, die kein Text ist.
- **Schwärzen**, wenn Inhalte aus Gründen der Vertraulichkeit weg sein müssen: Namen, Nummern, Unterschriften, Teile von Bildern.

## Schritt für Schritt: Text ändern statt abdecken

1. Öffnen Sie [PDF-Text bearbeiten](/edit-pdf) und wählen Sie Ihr PDF.
2. Wählen Sie **Text bearbeiten** in der Werkzeugzeile (nicht **Weiß abdecken**).
3. Klicken Sie auf den Text, markieren Sie den Teil, der sich ändert, und tippen Sie den neuen Wert.
4. Prüfen Sie den Inspektor: „Originaltext: wird beim Speichern aus der Datei entfernt“ bedeutet, dass der alte Text entfernt wird.
5. Wählen Sie **PDF herunterladen** und führen Sie dann einen der obigen Tests an der neuen Datei durch.

Der Editor läuft in Ihrem Browser, die Datei wird nicht hochgeladen, und er ist kostenlos, ohne Konto und ohne Wasserzeichen. Für konkrete Fälle lesen Sie [Tippfehler in PDF korrigieren](/blog/fix-typo-in-pdf-without-word) und [Datum oder Betrag in einer Rechnung ändern](/blog/change-date-amount-in-pdf-invoice).

## FAQ

### Ist eine schwarze Box sicherer als eine weiße?

Nein. Ein schwarzes Rechteck ist dieselbe Art Form wie ein weißes; nur die Farbe ändert sich. Der Text darunter bleibt in der Datei.

### Entfernt das Verflachen oder „Als PDF drucken“ den versteckten Text?

Das Drucken in ein neues PDF behält den Text unter der Box oft, weil der Text weiter Teil der Seite ist. Nur ein Werkzeug, das den Text selbst entfernt oder die Seite in ein Bild umwandelt, wird ihn los, und das Umwandeln von Seiten in Bilder macht allen Text unsuchbar.

### Kann ich sehen, welche Teile meiner Datei abgedeckt statt bearbeitet wurden?

Ja. Vor dem Speichern ist jeder abgedeckte Absatz im Inspektor mit „Abgedeckt, Original bleibt darunter erhalten“ gekennzeichnet, und das Exportfeld zählt sie.

### Funktioniert Text bearbeiten bei gescannten PDFs?

Ja. Auf einer gescannten Seite liest der Editor die Zeilen auf Ihrem Gerät (OCR), Sie klicken auf eine Zeile und tippen sie neu, und die geänderte Zeile wird so gezeichnet, dass sie wie der Scan aussieht. Die neuen Wörter werden jedoch über das Bild gezeichnet und die alten bleiben darin erhalten, weshalb ein Scan mit vertraulichen Angaben [PDF schwärzen](/redact-pdf) braucht.
