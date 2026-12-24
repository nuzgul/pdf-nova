---
title: PDF mit KI zusammenfassen und das Ergebnis prüfen
description: So funktionieren PDF zusammenfassen und PDF befragen, was an die KI gesendet wird, wie Sie Antworten mit Seitenangaben prüfen und wann OCR nötig ist.
image: /blog/summarize-pdf-with-ai/workspace-de.webp
---
Einen Bericht mit 60 Seiten, einen langen Vertrag oder eine wissenschaftliche Arbeit muss man beim ersten Durchgang selten Wort für Wort lesen. Oft brauchen Sie die Gliederung, die wichtigsten Entscheidungen und Kennzahlen sowie einen schnellen Weg zu einer bestimmten Klausel. Dabei kann KI helfen, solange Sie sie als Lesehilfe betrachten und nicht als Ersatz für das Dokument.

PDF NOVA hat dafür zwei Tools: [PDF zusammenfassen](/summarize-pdf), das einen Überblick erstellt, und [PDF befragen](/ask-pdf), das Fragen zu einem Dokument beantwortet. Diese Anleitung erklärt, wie Sie sie nutzen, was wohin gesendet wird und wie Sie die Ausgabe prüfen. Beide sind Cloud-Tools und gehören zum Pro-Tarif.

## Zusammenfassen oder fragen: Was passt?

- **PDF zusammenfassen** liefert einen kurzen Überblick, gefolgt von Kernpunkten, Entscheidungen und Zahlen, jeweils mit Seitenverweis. Nutzen Sie es, um zu verstehen, worum es in einem Dokument geht, oder um sich vor dem gründlichen Lesen vorzubereiten.
- **PDF befragen** ist ein Gespräch. Sie stellen eine Frage in normaler Sprache, etwa „Wie lang ist die Kündigungsfrist?“, und erhalten eine Antwort mit Links zu den Seiten, aus denen sie stammt. Nutzen Sie es, wenn Sie etwas Bestimmtes suchen.

Beide lassen sich gut kombinieren: erst zusammenfassen, um sich zu orientieren, dann Folgefragen zu den wichtigen Teilen stellen.

Zum Pro-Tarif gehören drei weitere KI-Tools für verwandte Aufgaben: [Mehrere PDFs befragen](/ask-multiple-pdfs) stellt eine Frage an mehrere Dokumente zugleich, [KI-Lernhilfe](/pdf-study-guide) macht aus einem Dokument Kernkonzepte, Definitionen und Wiederholungsfragen, und [PDF übersetzen](/translate-pdf) übersetzt den Text und zeigt ihn neben dem Original.

## Schritt für Schritt: ein PDF zusammenfassen

1. Öffnen Sie [PDF zusammenfassen](/summarize-pdf). Die Seite zeigt die Schaltfläche **PDF auswählen**.
2. Fügen Sie Ihr PDF hinzu. Der Text wird zuerst in Ihrem Browser gelesen; Sie sehen die Fortschrittsmeldung „Text wird gelesen …“, dann die Seitenzahl.
3. Klicken Sie auf **Zusammenfassen**.
4. Lesen Sie das Ergebnis. Es beginnt mit einem Überblick, dann folgen Kernpunkte, Entscheidungen und Zahlen. Jeder Eintrag trägt einen Seitenverweis wie „S. 12“.
5. Wählen Sie einen Seitenverweis, um im Bereich **Quelle** die zitierte Passage und die zugehörige Seite zu sehen.
6. Mit **Kopieren** übernehmen Sie die Zusammenfassung an anderer Stelle, mit **.md herunterladen** speichern Sie sie als Markdown-Datei. **Neu erstellen** fordert eine neue Version an, wenn die erste nicht Ihren Wünschen entspricht.

![Die Seite PDF zusammenfassen bei PDF NOVA, bevor ein Dokument hinzugefügt wurde](/blog/summarize-pdf-with-ai/start-de.webp "Das Tool beim Öffnen, bevor ein PDF gewählt wurde")

![Die Seite PDF zusammenfassen mit geladenem Beispiel-PDF](/blog/summarize-pdf-with-ai/workspace-de.webp "Ein geladenes Dokument, bereit zum Zusammenfassen")

## Schritt für Schritt: Fragen stellen

1. Öffnen Sie [PDF befragen](/ask-pdf) und fügen Sie Ihr PDF hinzu.
2. Tippen Sie Ihre Frage in das Feld („Stellen Sie eine Frage zum Dokument …“) und senden Sie sie ab.
3. Lesen Sie die Antwort und wählen Sie eine Quellenangabe, um zur zitierten Passage zu springen.
4. Stellen Sie eine Folgefrage oder öffnen Sie die zitierte Seite, um den Wortlaut zu bestätigen.

Gute Fragen sind konkret und beziehen sich auf Dinge, die das Dokument tatsächlich enthält: „Welche Zahlungsbedingungen stehen in Abschnitt 4?“, „Nenne die erwähnten Fristen“, „Wie wird vertrauliche Information definiert?“ Vage Fragen wie „Ist dieser Vertrag gut?“ liefern vage Antworten, und das Tool kann nur wiedergeben, was das Dokument sagt, keine fachliche Beratung ersetzen.

## So prüfen Sie das Ergebnis

KI-Ausgaben können unvollständig oder falsch sein. Die Tools sagen das selbst, und genau dafür gibt es die Seitenverweise. Eine sinnvolle Routine:

- **Öffnen Sie die zitierte Seite** bei jeder Zahl, jedem Datum, Namen und jeder Pflicht, auf die Sie sich verlassen wollen.
- **Vergleichen Sie den Wortlaut.** Eine Zusammenfassung kann abschwächen oder verallgemeinern. Kommt es bei einer Klausel darauf an („kann“ oder „muss“), lesen Sie den Originalsatz.
- **Achten Sie auf Fehlendes.** Eine Zusammenfassung zeigt, was das Modell für bemerkenswert hielt, nicht alles. Suchen Sie ein bestimmtes Thema, fragen Sie direkt danach.
- **Seien Sie vorsichtig bei Tabellen und Abbildungen.** Aus komplexen Layouts, Diagrammen oder mehrspaltigen Seiten extrahierter Text kann durcheinander geraten, was die Antwort beeinflusst.
- **Verlassen Sie sich bei rechtlichen, medizinischen oder finanziellen Entscheidungen nie allein darauf.** Nutzen Sie es, um die richtigen Seiten zu finden, und lesen Sie diese dann.

Erreicht eine Antwort die Längenbegrenzung, zeigt das Tool einen Hinweis, dass sie gekürzt wurde; stellen Sie dann eine engere Frage.

## Grenzen, die Sie kennen sollten

- **Das PDF braucht auswählbaren Text.** Die Tools lesen die Textebene. Sehen Sie die Meldung, dass kein Text gefunden wurde, ist die Datei wahrscheinlich ein Scan oder Foto, führen Sie dann zuerst [OCR PDF](/ocr-pdf) aus. Die Anleitung [gescannte PDFs per OCR durchsuchbar machen](/blog/ocr-scanned-pdf-searchable) führt Sie durch die Schritte.
- **Länge.** Jede Anfrage akzeptiert bis zu 1,2 Millionen Zeichen extrahierten Text. Längere Dokumente werden abgelehnt, nicht stillschweigend gekürzt. Erreichen Sie die Grenze, teilen Sie die Datei mit [PDF teilen](/split-pdf) und verarbeiten die Teile; siehe [PDF teilen und Seiten extrahieren](/blog/split-pdf-extract-pages).
- **Sprache und Inhalt.** Die Ergebnisse hängen vom Dokument und vom Modell ab. Prüfen Sie technische oder fremdsprachige Dokumente sorgfältiger.
- **Tarif.** Die KI-Tools gehören zu PDF NOVA Pro. Das Tool sagt Ihnen, wenn ein Tarif nötig ist.

## Datenschutz: Was wird wohin gesendet?

Dies sind Cloud-Tools, im Gegensatz zu den meisten Tools von PDF NOVA ist hier also ein Server beteiligt. Laut den Tool-Texten und der Datenschutzerklärung:

- Der Text wird in Ihrem Browser extrahiert. Die PDF-Datei selbst wird nicht an den KI-Dienst hochgeladen.
- Der extrahierte Text, der Dateiname und Ihre Frage werden über PDF NOVA an den KI-Anbieter (auf den Tool-Seiten als Groq genannt) gesendet, um die Antwort zu erzeugen.
- PDF NOVA gibt an, diese Inhalte weder in einer Datenbank noch in Protokollen zu speichern und Dokumente nicht zum Training von KI-Modellen zu verwenden. Der Anbieter behandelt übermittelte Daten nach seinen eigenen Aufbewahrungsbedingungen, lesen Sie diese bei sensiblen Dokumenten.

Enthält ein PDF Informationen, die Sie nicht an Dritte weitergeben dürfen, nutzen Sie dafür kein Cloud-KI-Tool oder entfernen Sie diese Informationen vorher. Einen weiteren Blick darauf, wie sich jedes Online-Tool beurteilen lässt, bietet [Sind Online-PDF-Tools sicher?](/blog/are-online-pdf-tools-safe).

## Tipps für bessere Zusammenfassungen

- **Fassen Sie den relevanten Teil zusammen.** Interessiert Sie nur Kapitel 3, trennen Sie es heraus und fassen Sie nur dieses zusammen, nicht das ganze Buch.
- **Nutzen Sie die Zusammenfassung zur Leseplanung.** Notieren Sie die Seitenverweise und lesen Sie diese Seiten selbst.
- **Erstellen Sie einmal neu**, wenn das Ergebnis zu oberflächlich ist; erwarten Sie nicht jedes Mal dieselbe Ausgabe.
- **Speichern Sie die Markdown-Datei** neben dem Original, damit Sie wissen, welche Version des Dokuments sie beschreibt.
- **Müssen Sie die Quelle danach ändern?** Lesen Sie [Text in PDFs online bearbeiten](/blog/edit-pdf-text-online).

## FAQ

### Lädt PDF zusammenfassen mein PDF hoch?

Die Datei selbst wird nicht an den KI-Dienst hochgeladen. Der Text wird in Ihrem Browser extrahiert, und nur dieser Text wird mit dem Dateinamen und Ihrer Anfrage über PDF NOVA an den KI-Anbieter gesendet.

### Warum heißt es, es wurde kein Text gefunden?

Das PDF besteht wahrscheinlich aus Bildern, etwa einem Scan. Führen Sie zuerst OCR PDF aus, um eine Textebene zu erstellen, und versuchen Sie es dann erneut.

### Kann die KI sich irren?

Ja. Sie kann Details übersehen oder etwas falsch darstellen, deshalb tragen Antworten Seitenangaben. Prüfen Sie alles Wichtige anhand der zitierten Seiten.

### Gibt es eine Größenbeschränkung?

Jede Anfrage akzeptiert bis zu 1,2 Millionen Zeichen extrahierten Text. Längere Dokumente werden abgelehnt; teilen Sie sie vorher in kleinere Teile.

### Was ist der Unterschied zwischen PDF zusammenfassen und PDF befragen?

Zusammenfassen liefert einen strukturierten Überblick mit Kernpunkten, Entscheidungen und Zahlen. Befragen beantwortet Ihre eigenen Fragen, mit Quellenangaben, eine nach der anderen.
