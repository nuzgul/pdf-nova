import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'agreement',
    title: 'Vereinbarung',
    body: (
      <p>
        Diese Bedingungen gelten für die PDF NOVA Android-App und die Website pdf-nova.com (zusammen „PDF
        NOVA“), herausgegeben von einem einzelnen Entwickler mit Sitz in Frankreich („wir“, „uns“). Mit der
        Nutzung von PDF NOVA akzeptieren Sie diese Bedingungen und unsere{' '}
        <Link href="/privacy">Datenschutzerklärung</Link>. Wenn Sie sie nicht akzeptieren, nutzen Sie PDF NOVA
        nicht.
      </p>
    ),
  },
  {
    id: 'service',
    title: 'Der Dienst',
    body: (
      <p>
        PDF NOVA bietet Tools, um Dokumente anzuzeigen, zu erstellen, zu bearbeiten, zu konvertieren, zu
        organisieren, zu signieren, zu schützen und zu verstehen. Die meisten Tools sind kostenlos; einige
        Funktionen oder höhere Limits erfordern PDF NOVA Pro. Einige Funktionen brauchen eine
        Internetverbindung oder einen Server, wie bei jedem Tool beschrieben. Wir verbessern PDF NOVA laufend,
        daher können Funktionen hinzugefügt, geändert oder entfernt werden. Wir können die Nutzung auch
        begrenzen, um den Dienst für alle verfügbar zu halten (zum Beispiel Dateigröße, Anzahl der Dokumente
        oder KI-Anfragen).
      </p>
    ),
  },
  {
    id: 'content',
    title: 'Ihre Inhalte',
    body: (
      <>
        <p>
          Ihre Dokumente bleiben Ihre. Wir beanspruchen kein Eigentum daran. Wenn Sie eine Funktion nutzen,
          die Inhalte an einen Server sendet, erlauben Sie uns und unseren Anbietern, diese Inhalte nur zu
          verarbeiten, um Ihnen Ihr Ergebnis zurückzugeben, wie in der Datenschutzerklärung beschrieben.
        </p>
        <p>
          Sie sind für die Dokumente verantwortlich, mit denen Sie arbeiten, und müssen das Recht haben, sie
          zu verwenden, zu bearbeiten, zu konvertieren oder weiterzugeben. Bewahren Sie eigene Kopien
          wichtiger Dateien auf: PDF NOVA verändert nie das Original, das Sie öffnen, aber wir können nicht
          garantieren, dass eine nur in der App gespeicherte Datei nie verloren geht (zum Beispiel wenn Sie
          die App deinstallieren oder ihren Speicher löschen).
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Zulässige Nutzung',
    body: (
      <>
        <p>Sie verpflichten sich, Folgendes nicht zu tun:</p>
        <ul>
          <li>
            PDF NOVA für etwas Illegales zu nutzen oder Inhalte zu verarbeiten, zu deren Verarbeitung Sie kein
            Recht haben;
          </li>
          <li>den Schutz von Dokumenten zu entfernen, die Sie nicht öffnen oder ändern dürfen;</li>
          <li>gefälschte, betrügerische oder irreführende Dokumente oder Signaturen zu erstellen;</li>
          <li>
            Schadsoftware oder Inhalte hochzuladen, die unseren Servern oder anderen Nutzern schaden sollen;
          </li>
          <li>
            unsere Server zu überlasten oder anzugreifen, automatisierte Mittel über die normale Nutzung
            hinaus für den Zugriff darauf einzusetzen oder Limits, Werbung oder Belohnungen zu umgehen;
          </li>
          <li>
            PDF NOVA zu kopieren, weiterzuverkaufen oder zurückzuentwickeln, außer wo das Gesetz es
            ausdrücklich erlaubt.
          </li>
        </ul>
        <p>Wir können den Zugang oder ein Konto sperren, das gegen diese Regeln verstößt.</p>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Konten',
    body: (
      <p>
        Ein Konto ist optional. Wenn Sie eines erstellen, machen Sie richtige Angaben, halten Sie Ihr Passwort
        sicher und sagen Sie uns Bescheid, wenn Sie glauben, dass jemand anderes Ihr Konto benutzt hat. Zum
        Erstellen eines Kontos müssen Sie mindestens 13 Jahre alt sein (oder das höhere Mindestalter in Ihrem
        Land erreicht haben). Sie können Ihr Konto jederzeit löschen; siehe{' '}
        <Link href="/delete-account">Ihr Konto löschen</Link>.
      </p>
    ),
  },
  {
    id: 'pro',
    title: 'PDF NOVA Pro und Zahlungen',
    body: (
      <>
        <p>In der Android-App wird PDF NOVA Pro über Google Play verkauft:</p>
        <ul>
          <li>
            <strong>Monats- und Jahrespläne</strong> sind Abonnements, die sich am Ende jedes Zeitraums
            automatisch verlängern, bis Sie kündigen. Sie können jederzeit in Google Play &rarr; Zahlungen und
            Abos kündigen; Pro bleibt bis zum Ende des bereits bezahlten Zeitraums aktiv.
          </li>
          <li>
            <strong>Lifetime</strong>, wenn angeboten, ist ein Einmalkauf, der Pro freischaltet, solange PDF
            NOVA Pro angeboten wird.
          </li>
          <li>
            Preise, Steuern und eine eventuelle kostenlose Testphase zeigt Google Play vor dem Kauf an. Wenn
            eine Testphase angeboten wird, beginnt das Abonnement am Ende der Testphase, sofern Sie nicht
            vorher kündigen.
          </li>
          <li>
            Zahlungen, Erstattungen und Abrechnungsfragen werden von Google gemäß den Google-Play-Bedingungen
            und der Erstattungsrichtlinie abgewickelt. Das Deinstallieren der App kündigt kein Abonnement.
          </li>
        </ul>
        <p>
          Wenn Sie sich anmelden, kann Ihr Pro-Kauf auf Ihren anderen Geräten mit demselben Konto genutzt
          werden. Wenn wir den Preis eines Abonnements ändern, informiert Sie Google Play im Voraus, und Sie
          können kündigen, bevor der neue Preis gilt.
        </p>
      </>
    ),
  },
  {
    id: 'web-purchases',
    title: 'Kaufen auf pdf-nova.com',
    body: (
      <>
        <p>
          Auf der Website werden PDF NOVA Pro, Pro Lifetime und Enterprise von uns verkauft. Zahlungen werden
          von Stripe abgewickelt; wir sehen oder speichern Ihre Kartendaten nie. Sie benötigen ein Konto mit
          bestätigter E-Mail-Adresse. Preis, Währung und etwaige Steuern werden auf der Seite{' '}
          <Link href="/pricing">Preise</Link> und vor der Zahlung erneut auf der Zahlungsseite angezeigt.
        </p>
        <ul>
          <li>
            <strong>Monatspläne</strong> (Pro, Enterprise) verlängern sich jeden Monat automatisch und werden
            Ihrem Zahlungsmittel belastet, bis Sie kündigen. Sie können jederzeit unter Konto &rarr;
            Abrechnung verwalten kündigen; Ihr Plan bleibt bis zum Ende des bereits bezahlten Monats aktiv,
            und der Rest dieses Monats wird nicht erstattet. Dort können Sie auch zwischen Pro und Enterprise
            wechseln.
          </li>
          <li>
            Schlägt eine Verlängerungszahlung fehl, versucht Stripe sie für kurze Zeit erneut, und Ihr Plan
            bleibt in dieser Zeit aktiv. Schlägt sie weiterhin fehl, endet das Abonnement und Ihr Konto
            wechselt zurück zum kostenlosen Plan.
          </li>
          <li>
            <strong>Lifetime</strong> ist eine Einmalzahlung, die Pro auf pdf-nova.com für Ihr Konto
            freischaltet, solange PDF NOVA Pro angeboten wird. Sie ist persönlich und nicht übertragbar.
          </li>
          <li>
            Wenn wir den Preis eines Monatsplans ändern, informieren wir Sie mindestens 30 Tage vor Geltung
            des neuen Preises per E-Mail, und Sie können vorher kündigen.
          </li>
          <li>
            <strong>Jahrestarife</strong> (Pro) funktionieren wie Monatstarife, verlängern sich aber einmal
            jährlich und werden einmal jährlich berechnet; Ihr Tarif bleibt bis zum Ende des bereits bezahlten
            Jahres aktiv.
          </li>
          <li>
            Der <strong>7-Tage-Pass</strong> ist eine einmalige Zahlung, die Pro auf pdf-nova.com für Ihr
            Konto für 7 Tage ab der Zahlung freischaltet. Er verlängert sich nicht. Ein Pass, der gekauft
            wird, während ein anderer läuft, beginnt, wenn der erste endet.
          </li>
        </ul>
        <p>
          <strong>Widerrufsrecht (Verbraucher in der EU und im Vereinigten Königreich).</strong> Normalerweise
          haben Sie 14 Tage Zeit, einen Kauf zu widerrufen. Da PDF NOVA sofort online bereitgestellt wird,
          bittet Sie die Zahlungsseite, den sofortigen Beginn zu verlangen:
        </p>
        <ul>
          <li>
            bei einem <strong>Monatsplan</strong> können Sie trotzdem innerhalb von 14 Tagen nach Ihrer ersten
            Zahlung durch eine Nachricht an uns widerrufen; wir erstatten Ihnen den Betrag innerhalb von 14
            Tagen, abzüglich des bereits genutzten Teils des Monats;
          </li>
          <li>
            bei <strong>Lifetime</strong> stimmen Sie ausdrücklich zu, dass der Zugang sofort beginnt, und
            bestätigen, dass Sie Ihr Widerrufsrecht mit Beginn des Zugangs verlieren.
          </li>
          <li>
            bei einem <strong>Jahrestarif</strong> können Sie innerhalb von 14 Tagen nach Ihrer ersten Zahlung
            durch eine Nachricht an uns widerrufen; wir erstatten Ihnen den Betrag innerhalb von 14 Tagen
            abzüglich des bereits genutzten Teils des Jahres;
          </li>
          <li>
            beim <strong>7-Tage-Pass</strong> stimmen Sie ausdrücklich zu, dass der Zugang sofort beginnt, und
            nehmen zur Kenntnis, dass Sie Ihr Widerrufsrecht mit Beginn des Zugangs verlieren.
          </li>
        </ul>
        <p>
          Eine vollständig erstattete oder zurückgebuchte Zahlung (Chargeback) kann den damit bezahlten Zugang
          beenden. Außerhalb dieser Fälle sind Zahlungen nicht erstattungsfähig, sofern das Gesetz nichts
          anderes verlangt; wenn etwas nicht wie beschrieben funktioniert, kontaktieren Sie uns zuerst, und
          wir versuchen, es zu beheben oder Ihnen den Betrag zu erstatten. Quittungen und Rechnungen werden
          per E-Mail gesendet und sind unter Konto &rarr; Abrechnung verwalten verfügbar.
        </p>
      </>
    ),
  },
  {
    id: 'ads',
    title: 'Werbung und Belohnungen',
    body: (
      <p>
        Die kostenlose App zeigt Werbung. Einige Funktionen lassen sich durch Ansehen einer optionalen
        Belohnungsanzeige freischalten. Belohnungen (wie zusätzliche Dokumente oder KI-Schritte) haben keinen
        Geldwert, sind nicht übertragbar und können widerrufen werden, wenn sie durch Betrug oder durch
        Umgehen des Werbesystems erlangt wurden.
      </p>
    ),
  },
  {
    id: 'ai',
    title: 'KI-Funktionen',
    body: (
      <p>
        Zusammenfassungen, Antworten, extrahierte Aufgaben, Übersetzungen und Lernmaterial werden automatisch
        erzeugt und können unvollständig oder falsch sein. Prüfen Sie sie immer am Dokument, bevor Sie sich
        darauf verlassen. Sie sind keine rechtliche, medizinische, finanzielle oder sonstige professionelle
        Beratung.
      </p>
    ),
  },
  {
    id: 'results',
    title: 'Konvertierungen, OCR und Signaturen',
    body: (
      <>
        <p>
          Konvertierung und Texterkennung streben originalgetreue Ergebnisse an, können aber nicht für jedes
          Dokument perfekt sein; prüfen Sie wichtige Ergebnisse. Das Schwärzen entfernt den Inhalt, den Sie
          markieren; prüfen Sie das Ergebnis, bevor Sie es weitergeben.
        </p>
        <p>
          Die Signaturwerkzeuge platzieren Ihre Signatur auf einem Dokument. Ob eine Signatur rechtlich gültig
          ist, hängt vom Dokument und dem Recht Ihres Landes ab. PDF NOVA bietet keine qualifizierten oder
          zertifizierten elektronischen Signaturen an, es sei denn, ein Tool sagt dies ausdrücklich.
        </p>
      </>
    ),
  },
  {
    id: 'third-party',
    title: 'Dienste von Drittanbietern',
    body: (
      <p>
        PDF NOVA kann sich mit Diensten verbinden, die Sie wählen, wie Google Drive, OneDrive, SharePoint,
        Dropbox oder die Anmeldung mit Google oder Microsoft. Für Ihre Nutzung dieser Dienste gelten deren
        eigene Bedingungen. Wir sind weder für diese Dienste noch für deren Verfügbarkeit verantwortlich.
      </p>
    ),
  },
  {
    id: 'ip',
    title: 'Unsere Rechte',
    body: (
      <p>
        PDF NOVA, sein Name, Logo, Design und seine Software gehören uns. Wir gewähren Ihnen ein persönliches,
        nicht ausschließliches, nicht übertragbares Recht, die App und die Website nach diesen Bedingungen zu
        nutzen. Open-Source-Komponenten behalten ihre eigenen Lizenzen, die für diese Komponenten Vorrang
        haben.
      </p>
    ),
  },
  {
    id: 'warranty',
    title: 'Keine Gewährleistung',
    body: (
      <p>
        PDF NOVA wird „wie besehen“ und „wie verfügbar“ bereitgestellt. Soweit das Gesetz es erlaubt,
        versprechen wir nicht, dass es unterbrechungsfrei, fehlerfrei oder für einen bestimmten Zweck geeignet
        ist. Nichts in diesen Bedingungen schränkt Rechte ein, die Sie als Verbraucher haben und auf die nach
        dem Recht Ihres Landes nicht verzichtet werden kann.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Haftungsbeschränkung',
    body: (
      <p>
        Soweit das Gesetz es erlaubt, haften wir nicht für mittelbare Schäden oder Folgeschäden, für den
        Verlust von Daten, Gewinn oder Geschäft, und unsere Gesamthaftung für jeden Anspruch ist auf den
        Betrag begrenzt, den Sie in den 12 Monaten vor dem Anspruch für PDF NOVA an uns gezahlt haben (oder 10
        USD, wenn Sie nichts gezahlt haben). Dies beschränkt nicht die Haftung für grobe Fahrlässigkeit,
        vorsätzliches Fehlverhalten oder alles andere, was gesetzlich nicht beschränkt werden kann.
      </p>
    ),
  },
  {
    id: 'termination',
    title: 'Beendigung der Vereinbarung',
    body: (
      <p>
        Sie können PDF NOVA jederzeit nicht mehr nutzen, indem Sie die App deinstallieren und Ihr Konto
        löschen. Wir können den Zugang sperren oder beenden, wenn Sie schwer oder wiederholt gegen diese
        Bedingungen verstoßen oder wenn wir PDF NOVA nicht mehr anbieten; in diesem Fall kündigen wir, wo
        möglich, mit angemessener Frist an. App-Abonnements werden dann nach der
        Google-Play-Erstattungsrichtlinie behandelt; wenn wir PDF NOVA Pro auf der Website nicht mehr
        anbieten, erstatten wir den ungenutzten Teil eines bereits bezahlten Monatsplans.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Änderungen dieser Bedingungen',
    body: (
      <p>
        Wir können diese Bedingungen aktualisieren, wenn sich PDF NOVA ändert oder das Gesetz es verlangt. Das
        Datum bei „Zuletzt aktualisiert“ zeigt die aktuelle Fassung. Bei wichtigen Änderungen informieren wir
        Sie in der App oder auf der Website, bevor sie gelten. Wenn Sie PDF NOVA nach einer Änderung weiter
        nutzen, gelten die neuen Bedingungen.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Anwendbares Recht',
    body: (
      <p>
        Diese Bedingungen unterliegen französischem Recht, und die französischen Gerichte sind zuständig. Wenn
        Sie Verbraucher sind, behalten Sie den Schutz durch die zwingenden Vorschriften des Landes, in dem Sie
        leben, und können Ansprüche vor dessen Gerichten geltend machen. Bevor Sie vor Gericht gehen,
        kontaktieren Sie uns bitte, damit wir versuchen können, das Problem zu lösen.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Kontakt',
    body: (
      <p>
        Fragen zu diesen Bedingungen: <Mail subject="Nutzungsbedingungen" />.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Nutzungsbedingungen',
  description:
    'Die Bedingungen für die Nutzung der PDF NOVA Android-App und von pdf-nova.com: Ihre Inhalte, zulässige Nutzung, PDF NOVA Pro-Abonnements, Werbung, KI-Funktionen und Haftung.',
  eyebrow: 'Rechtliches',
  intro: (
    <p>Die Regeln für die Nutzung der PDF NOVA Android-App und von pdf-nova.com, in einfacher Sprache.</p>
  ),
  sections,
};
export default doc;
