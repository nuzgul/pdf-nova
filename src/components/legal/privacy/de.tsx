import Link from '@/i18n/Link';
import { siteConfig } from '@/config/site';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Wer wir sind',
    body: (
      <>
        <p>
          {siteConfig.name} wird von einem einzelnen Entwickler mit Sitz in Frankreich herausgegeben („wir“,
          „uns“). Diese Erklärung gilt für die <strong>PDF NOVA Android-App</strong> (Paket{' '}
          <code>com.pdfnova.app</code>) und die Website <strong>pdf-nova.com</strong>. Wir sind der
          Verantwortliche für die hier beschriebenen personenbezogenen Daten.
        </p>
        <p>
          Kontakt zu allem, was in dieser Erklärung steht: <Mail subject="Datenschutz" />.
        </p>
      </>
    ),
  },
  {
    id: 'summary',
    title: 'Die Kurzfassung',
    body: (
      <ul>
        <li>
          Die meisten Tools laufen vollständig auf Ihrem Telefon oder in Ihrem Browser. Diese Dateien werden
          nie hochgeladen.
        </li>
        <li>
          Eine Datei oder ein Text verlässt Ihr Gerät nur, wenn Sie eine Funktion starten, die einen Server
          braucht (Cloud-KI, Cloud-Konvertierung, Cloud-Laufwerke, Vault Sync). Die App fragt vorher nach und
          sagt Ihnen, was gesendet wird.
        </li>
        <li>
          Sie brauchen kein Konto. Ohne Konto speichern wir keine personenbezogenen Daten über Sie auf unseren
          Servern.
        </li>
        <li>
          Die kostenlose Android-App zeigt Google-Werbung. Werbung erhält nie Ihre Dokumente. Pro entfernt die
          Werbung.
        </li>
        <li>
          Wir verkaufen keine personenbezogenen Daten und verwenden Ihre Dokumente nicht zum Training von
          KI-Modellen.
        </li>
      </ul>
    ),
  },
  {
    id: 'files',
    title: 'Ihre Dokumente',
    body: (
      <>
        <p>
          <strong>Android-App.</strong> Anzeigen, Scannen, OCR, Bearbeiten, Signieren, Schwärzen,
          Seitenwerkzeuge, Konvertierung von und zu Bildern und Text, Vergleichen, Vorlesen und die KI-Suche
          auf dem Gerät laufen auf Ihrem Telefon. Dateien, die Sie öffnen, werden in den privaten Speicher der
          App kopiert; das Original an seinem Ort wird nie verändert. Android-Backup und Gerätewechsel sind
          für die App ausgeschaltet, sodass diese Dateien nicht in Ihrem Google-Backup landen. Gespeicherte
          Signaturen werden nur aufbewahrt, wenn Sie „Im Tresor speichern“ ankreuzen. PDF-Passwörter werden
          nur im Arbeitsspeicher gehalten. Temporäre Arbeitsdateien werden bei jedem Start gelöscht.
        </p>
        <p>
          <strong>Website.</strong> Lokale Tools (zum Beispiel Zusammenführen, Teilen, Komprimieren, OCR,
          Schützen und der PDF-zu-Word-Konverter im Browser) verarbeiten die Datei in Ihrem Browser und laden
          nichts hoch. Damit die Arbeit eine Seitenaktualisierung übersteht, werden das geöffnete PDF und
          seine zuletzt gespeicherte Version bis zu 24 Stunden im Speicher Ihres Browsers (IndexedDB)
          aufbewahrt und entfernt, wenn Sie „Dokument schließen“ wählen. Gespeicherte Signaturen werden nur
          aufbewahrt, wenn Sie zustimmen.
        </p>
      </>
    ),
  },
  {
    id: 'server-features',
    title: 'Funktionen, die Daten an einen Server senden',
    body: (
      <>
        <p>Diese laufen nur, wenn Sie sie starten. In der App schaltet der Offline-Modus alle davon aus.</p>
        <ul>
          <li>
            <strong>Cloud-KI</strong> (Zusammenfassungen, Fragen, Aufgaben und Lernmaterial über den Modus auf
            dem Gerät hinaus): Die App sendet die Textstellen des Dokuments, die zu Ihrer Anfrage passen,
            zusammen mit Ihrer Frage an den PDF NOVA-Server, der sie an einen Anbieter von KI-Modellen
            weiterleitet (Cloudflare Workers AI oder, wenn aktiviert, Groq). Die gesamte Datei wird nicht
            gesendet. Die App fragt zuerst nach Ihrer Einwilligung; Sie können sie in den Einstellungen
            widerrufen. Wir speichern weder die Texte noch die Fragen oder Antworten. Auf der Website senden
            KI-Funktionen (wenn verfügbar) extrahierten Text, den Dateinamen und Ihre Frage an unseren
            KI-Anbieter Groq.
          </li>
          <li>
            <strong>Cloud-Konvertierung</strong> (zum Beispiel Word, Excel oder PowerPoint von und zu PDF,
            wenn der Konverter auf dem Gerät es nicht kann): Die gewählte Datei wird per HTTPS auf unseren
            Konvertierungsserver (LibreOffice) oder, für einige Formate, zu Adobe PDF Services hochgeladen und
            gelöscht, sobald das Ergebnis zurückgegeben wurde. Die App fragt vor dem ersten Upload nach. Die
            Server-Konverter der Website funktionieren genauso; eine optionale Engine mit hoher
            Wiedergabetreue kann CloudConvert nutzen. Jedes Tool sagt vor dem Upload, dass die Datei Ihren
            Browser verlässt.
          </li>
          <li>
            <strong>Webseite in PDF</strong> (App): Die App lädt die von Ihnen eingegebene Adresse direkt von
            dieser Website herunter.
          </li>
          <li>
            <strong>Cloud-Laufwerke</strong> (Google Drive, OneDrive, SharePoint, Dropbox): Dateien werden
            direkt zwischen Ihrem Gerät und dem verbundenen Laufwerk übertragen; sie laufen nicht über unsere
            Server. Zugriffstoken werden im verschlüsselten Speicher der App aufbewahrt und beim Trennen
            gelöscht. Die App öffnet nur die Dateien, die Sie auswählen, und speichert nur dort, wo Sie es
            verlangen. Auf pdf-nova.com melden Sie sich auf der eigenen Google-, Dropbox- oder Microsoft-Seite
            des Laufwerks an; der damit gewährte Zugriff wird nur im Speicher des geöffneten Browser-Tabs
            gehalten und vergessen, wenn Sie die Verbindung trennen oder den Tab schließen.
          </li>
          <li>
            <strong>Vault Sync</strong> (App, mit Konto): Dokumente werden vor dem Hochladen auf Ihrem Gerät
            verschlüsselt. Unser Server speichert nur verschlüsselte Daten und kann Ihre Dokumente oder deren
            Namen nicht lesen.
          </li>
        </ul>
        <p>
          Externe Anbieter wenden ihre eigenen Aufbewahrungsbedingungen an; wir wählen und konfigurieren sie
          so, dass Inhalte nur verwendet werden, um Ihnen Ihr Ergebnis zurückzugeben.
        </p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Konten',
    body: (
      <>
        <p>Jedes lokale Tool funktioniert ohne Konto.</p>
        <p>
          <strong>App-Konto (optional).</strong> Die Anmeldung (E-Mail und Passwort, Google oder Microsoft)
          wird von Google Firebase Authentication abgewickelt, das Ihre E-Mail-Adresse, Ihren Namen, den
          Anmeldeanbieter und eine Benutzer-ID speichert. Unser Server speichert nur, was die Kontofunktionen
          brauchen: Ihre Benutzer-ID, Ihren Google-Play-Kaufstatus (damit Sie Pro auf jedem Gerät erhalten),
          kleine App-Einstellungen und Vault-Sync-Daten, die verschlüsselt sind. Sie können das Konto
          jederzeit in der App löschen; siehe <Link href="/delete-account">Ihr Konto löschen</Link>.
        </p>
        <p>
          <strong>Website-Konto (optional).</strong> Auf pdf-nova.com können Sie sich mit E-Mail und Passwort
          registrieren oder mit Google, Microsoft oder Facebook fortfahren. Wir speichern Ihre E-Mail-Adresse,
          Ihren Namen, ein gehashtes Passwort (nie das Passwort selbst) oder den verwendeten Anmeldeanbieter,
          Ihren Tarif und Ihre aktiven Sitzungen (mit IP-Adresse und Browsertyp, damit Sie Ihre Geräte sehen
          und abmelden können). Wenn Sie mit Google, Microsoft oder Facebook fortfahren, teilt dieser Anbieter
          nur Ihren Namen, Ihre E-Mail-Adresse und den Link zu Ihrem Profilbild; wir fragen nach nichts
          anderem und veröffentlichen oder lesen nie etwas in diesem Konto. Sie können jederzeit auf Ihrer
          Kontoseite einen Anbieter trennen oder Ihr Konto löschen.
        </p>
        <p>
          Die Verwendung von Informationen, die PDF NOVA aus Google-APIs erhält (Anmeldung und Google Drive),
          entspricht der{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , einschließlich der Limited-Use-Anforderungen. Google-Drive-Dateien, die Sie öffnen oder speichern,
          werden nie an unseren Server gesendet, nie für Werbung verwendet und nie zum Training von
          KI-Modellen genutzt.
        </p>
      </>
    ),
  },
  {
    id: 'purchases',
    title: 'Käufe',
    body: (
      <p>
        PDF NOVA Pro wird in der App über Google Play verkauft. Google wickelt die Zahlung ab; wir sehen nie
        Ihre Karten- oder Bankdaten. Die App und unser Server erhalten von Google Play das Produkt, das
        Kauftoken und dessen Status, damit wir prüfen können, ob Pro aktiv ist. Für die Zahlung gilt die
        eigene Datenschutzerklärung von Google.
      </p>
    ),
  },
  {
    id: 'ads',
    title: 'Werbung (kostenlose Android-App)',
    body: (
      <>
        <p>
          Die kostenlose Version der App zeigt Werbung von <strong>Google AdMob</strong>, darunter optionale
          Belohnungsanzeigen, die zusätzliche Dokumente oder KI-Schritte freischalten. Um Werbung auszuliefern
          und zu messen und um Betrug zu verhindern, kann Google die Werbe-ID Ihres Geräts, Ihre IP-Adresse,
          Geräte- und App-Informationen sowie Ihre Interaktion mit Anzeigen erfassen. Werbeanfragen von PDF
          NOVA enthalten nie Ihre Dokumente oder deren Inhalt.
        </p>
        <p>
          Im Europäischen Wirtschaftsraum, im Vereinigten Königreich und in der Schweiz werden Sie um
          Einwilligung gebeten, bevor personalisierte Werbung angezeigt wird, und Sie können Ihre Wahl
          jederzeit unter Einstellungen &rarr; „Datenschutzoptionen für Werbung“ ändern. Sie können Ihre
          Werbe-ID auch in den Android-Einstellungen zurücksetzen oder löschen. Wenn Sie eine
          Belohnungsanzeige ansehen, bestätigt Google dies unserem Server, damit die Belohnung nicht gefälscht
          werden kann; wir speichern diese Bestätigung mit einer zufälligen Installations-ID (oder Ihrer
          Konto-ID), der Art der Belohnung und der Uhrzeit. Pro entfernt alle Werbung.
        </p>
        <p>
          Mehr erfahren:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            wie Google Informationen aus Apps verwendet, die seine Dienste nutzen
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'website-ads',
    title: 'Werbung (Website)',
    body: (
      <>
        <p>
          Besucher im kostenlosen Tarif von pdf-nova.com sehen möglicherweise Anzeigen von{' '}
          <strong>Google AdSense</strong> unter den Tools und zwischen Seitenabschnitten. Bezahlte Tarife
          (Pro, Lifetime, Enterprise) sehen keine Anzeigen. Um Anzeigen auszuliefern und zu messen und Betrug
          zu verhindern, können Google und seine Partner Cookies oder ähnliche Technologien verwenden und Ihre
          IP-Adresse sowie Browserinformationen erhalten und &mdash; mit Ihrer Einwilligung, wo das Gesetz sie
          verlangt (Europäischer Wirtschaftsraum, Vereinigtes Königreich, Schweiz) &mdash; diese zur
          Personalisierung von Anzeigen nutzen. Sie können Ihre Einwilligung jederzeit in der
          Einwilligungsmeldung von Google erteilen, verweigern oder ändern. Anzeigenanfragen enthalten nie
          Ihre Dokumente oder deren Inhalt.
        </p>
        <p>
          Für jeden Anzeigenplatz zählen wir pro Tag, wie viele Anzeigen angefordert wurden und ob eine
          angezeigt wurde. Diese Zähler enthalten keine Kennung, IP-Adresse, kein Konto und keine
          Seitenadresse.
        </p>
        <p>
          Mehr erfahren:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            wie Google Informationen von Websites nutzt, die seine Dienste verwenden
          </a>
          . Personalisierte Anzeigen können Sie unter{' '}
          <a href="https://adssettings.google.com" rel="noopener noreferrer">
            adssettings.google.com
          </a>{' '}
          deaktivieren.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Website-Cookies und Browser-Speicher',
    body: (
      <>
        <p>
          Abgesehen von den Werbe-Cookies, die Google für Besucher im kostenlosen Tarif setzen kann (siehe
          „Werbung (Website)“, mit Einwilligung, wo erforderlich), verwendet die Website keine Analyse-Cookies
          und keine anderen Tracker von Drittanbietern (die eigenen Nutzungsstatistiken kommen ohne Cookies
          aus, siehe „Technische Daten und Protokolle“). Sie verwendet nur:
        </p>
        <ul>
          <li>
            den lokalen Speicher Ihres Browsers für Einstellungen wie das helle oder dunkle Design und zuletzt
            verwendete Schriften;
          </li>
          <li>IndexedDB für die oben beschriebene 24-Stunden-Dokumentwiederherstellung;</li>
          <li>
            sobald Website-Konten verfügbar sind, ein Anmelde-Cookie (<code>pdfnova.session_token</code>, 7
            Tage gültig), das Sie angemeldet hält.
          </li>
        </ul>
        <p>
          Diese sind für die von Ihnen genutzten Funktionen unbedingt erforderlich und benötigen keine
          Einwilligung. Werbe-Cookies werden über die Einwilligungsmeldung von Google geregelt.
        </p>
        <p>
          <strong>Tutorial-Video (YouTube).</strong> Die Seite „PDF-Text bearbeiten“ kann ein auf YouTube
          gehostetes Tutorial-Video anzeigen. Von YouTube wird nichts geladen, bevor Sie auf das Video
          klicken. Wenn Sie darauf klicken, wird der Player von youtube-nocookie.com geladen, dem erweiterten
          Datenschutzmodus von YouTube: Google erhält dann Ihre IP-Adresse und Informationen über Ihren
          Browser und kann Daten auf Ihrem Gerät speichern, um das Video abzuspielen, nach Googles eigener
          Datenschutzerklärung.
        </p>
      </>
    ),
  },
  {
    id: 'technical',
    title: 'Technische Daten und Protokolle',
    body: (
      <>
        <p>
          Wie jeder Online-Dienst erhalten unsere Server Ihre IP-Adresse und grundlegende Anfrageinformationen
          (Zeit, angeforderte Adresse, Browser- oder App-Version, Ergebnis). Wir nutzen sie, um den Dienst
          bereitzustellen, Missbrauch zu begrenzen (zum Beispiel durch Ratenlimits pro IP) und Fehler zu
          beheben, und speichern sie nur kurz. Wir protokollieren nie Dokumentinhalte, extrahierten Text,
          Dateinamen, Passwörter oder KI-Fragen und -Antworten. Die Android-App enthält kein Analyse- oder
          Absturzberichts-SDK.
        </p>
        <p>
          <strong>Nutzungsstatistiken der Android-App.</strong> Sofern Sie dies nicht in der App ausschalten
          (Einstellungen &rarr; „Anonyme Nutzungsstatistiken teilen“), sendet die Android-App unserem Server
          anonyme Zählungen, welche Funktionen genutzt wurden (zum Beispiel „Zusammenführen 2-mal genutzt“),
          zusammen mit der App-Version, wenn die App in den Hintergrund wechselt. Sie enthalten keine Nutzer-,
          Geräte-, Installations- oder Werbe-ID, keine IP-Adresse, kein Dokument, keinen Dateinamen und keinen
          Text und können Ihnen nicht zugeordnet werden. Im Offline-Modus wird nichts gesendet.
        </p>
        <p>
          <strong>Website-Nutzungsstatistiken.</strong> Um zu wissen, wie viele Personen pdf-nova.com besuchen
          und welche Tools genutzt werden, sendet die Website an unseren eigenen Server eine kurze Meldung,
          wenn eine Seite geöffnet wird (welche Seite, ohne alles, was nach ihrer Adresse folgt, und bei der
          ersten Seite eines Besuchs der Name der Website, von der Sie kommen, z. B. google.com), wenn ein
          Tool eine Aufgabe beendet (der Name des Tools und ob es funktioniert hat) und wenn eine Anfrage
          abgelehnt wird, weil sie einen kostenpflichtigen Tarif erfordert. Der Server vermerkt außerdem
          anhand der Browser-Version, ob das Gerät ein Smartphone, ein Tablet oder ein Computer ist. Sie
          enthält nichts über Ihre Dateien: keine Namen, Inhalte, Texte, Größen oder Einstellungen. Es werden
          weder Cookies noch Browser-Speicher verwendet, und es ist kein Dritter beteiligt. Jede Meldung wird
          außerdem in einem Besucherprotokoll gespeichert, mit Ihrer IP-Adresse, dem zugehörigen Land (auf
          unserem eigenen Server in einer Kopie der DB-IP-Datenbank ermittelt, die Adresse wird also an
          niemanden gesendet), der Uhrzeit, der Geräteart, dem Betriebssystem und dem Browser (z. B. Android
          und Chrome), der Website, von der Sie kamen, auf der ersten Seite eines Besuchs (z. B. google.com),
          der Seite oder dem Tool, ob das Tool funktioniert hat und, wenn Sie angemeldet sind, Ihrem Konto und
          Tarif. Wir nutzen dieses Protokoll für die Sicherheit, zur Verhinderung von Missbrauch und um zu
          sehen, aus welchen Ländern unsere Besucher kommen; nur unsere Super Admins und Admins können es
          einsehen, und jeder Eintrag wird nach 30 Tagen gelöscht. Die länger aufbewahrten Statistiken
          enthalten das Land, aber nie die Adresse: Bei Besuchern ohne Konto macht der Server aus IP-Adresse
          und Browser-Version einen zufälligen Code, der sich jeden Tag ändert (der Schlüssel wird um
          Mitternacht gelöscht); bei angemeldeten Nutzern wird die Statistik mit dem Konto und seinem Tarif
          verknüpft. Wenn Ihr Browser Global Privacy Control oder Do Not Track sendet, wird nichts
          aufgezeichnet.
        </p>
        <p>
          <strong>Kostenlose Downloads beim PDF-Bearbeiten.</strong> Um die 3 kostenlosen Downloads pro Tag
          beim PDF-Bearbeiten zu zählen, speichert unser Server nur für den aktuellen und den vorherigen Tag
          die Zahl der Downloads zusammen mit derselben Art von täglichem Zufallscode (oder Ihrem Konto, wenn
          Sie angemeldet sind). Sie enthält keine IP-Adresse und nichts über Ihre Dateien.
        </p>
      </>
    ),
  },
  {
    id: 'permissions',
    title: 'Android-Berechtigungen',
    body: (
      <ul>
        <li>
          <strong>Kamera</strong>: nur für den Dokumentenscanner, angefragt bei der ersten Nutzung.
        </li>
        <li>
          <strong>Internet und Netzwerkstatus</strong>: Werbung, Käufe und die oben genannten optionalen
          Online-Funktionen.
        </li>
        <li>
          <strong>Biometrie</strong> (optionale App-Sperre): Die Prüfung erfolgt durch Android; PDF NOVA
          erhält oder speichert nie biometrische Daten.
        </li>
      </ul>
    ),
  },
  {
    id: 'providers',
    title: 'Dienstleister',
    body: (
      <>
        <p>Wir nutzen diese Anbieter, jeweils nur für den genannten Zweck:</p>
        <ul>
          <li>
            <strong>Google</strong> (Firebase Authentication, AdMob, Google Play Billing): Konten, Werbung,
            Käufe.
          </li>
          <li>
            <strong>Cloudflare</strong>: hostet den Server der App (Kontodaten, Vault Sync, KI-Anfragen) und
            betreibt Cloudflare Workers AI.
          </li>
          <li>
            <strong>Groq</strong> und <strong>Anthropic</strong>: KI-Antworten, wenn diese Engines aktiviert
            sind.
          </li>
          <li>
            <strong>Adobe PDF Services</strong> und <strong>CloudConvert</strong>: einige
            Cloud-Konvertierungen, wenn aktiviert.
          </li>
          <li>
            <strong>OVH</strong> (Frankreich): hostet pdf-nova.com und unseren eigenen Konvertierungsserver.
          </li>
          <li>
            <strong>YouTube</strong> (Google): der Player des Tutorial-Videos auf der Seite „PDF-Text
            bearbeiten“, erst nachdem Sie auf das Video klicken.
          </li>
          <li>
            <strong>Google, Microsoft, Dropbox</strong>: nur wenn Sie Ihr eigenes Cloud-Laufwerk verbinden
            oder sich damit anmelden; für diese Konten gelten deren Datenschutzerklärungen.
          </li>
        </ul>
        <p>
          Einige Anbieter verarbeiten Daten außerhalb Ihres Landes, auch in den Vereinigten Staaten. Wo das
          Gesetz es verlangt, stützen sich Übermittlungen auf die Standardvertragsklauseln der Anbieter oder
          gleichwertige Garantien.
        </p>
      </>
    ),
  },
  {
    id: 'legal-bases',
    title: 'Warum wir Ihre Daten verwenden (Rechtsgrundlagen)',
    body: (
      <ul>
        <li>
          Um die von Ihnen gewünschten Funktionen, Ihr Konto und Pro bereitzustellen (Vertragserfüllung).
        </li>
        <li>
          Um Inhalte an Cloud-KI oder Konvertierung zu senden und, wo erforderlich, für personalisierte
          Werbung (Ihre Einwilligung).
        </li>
        <li>
          Für Sicherheit, Betrugsprävention, Fehlerbehebung, aggregierte Nutzungsstatistiken der Website und
          der Android-App und das Besucherprotokoll der Website (unsere berechtigten Interessen).
        </li>
        <li>Um Aufzeichnungen zu führen, die das Gesetz verlangt (rechtliche Verpflichtung).</li>
      </ul>
    ),
  },
  {
    id: 'retention',
    title: 'Wie lange wir Daten aufbewahren',
    body: (
      <ul>
        <li>Dateien auf Ihrem Gerät: bis Sie sie löschen oder die App deinstallieren.</li>
        <li>Für Konvertierung oder KI gesendete Dateien: nur, solange die Anfrage läuft.</li>
        <li>
          Kontodaten, Pro-Status, Einstellungen und Vault-Sync-Daten: bis Sie das Konto (oder den Vault)
          löschen.
        </li>
        <li>Bestätigungen von Belohnungsanzeigen: so lange, wie nötig, um Belohnungsbetrug zu verhindern.</li>
        <li>Server-Protokolle: kurze Zeit, für Sicherheit und Fehlersuche.</li>
        <li>
          Besucherprotokoll der Website (IP-Adresse, Land, Geräteart, Betriebssystem, Browser, verweisende
          Website, Seite oder Tool): 30 Tage, danach wird es gelöscht.
        </li>
        <li>Website-Nutzungsstatistiken (ohne IP-Adressen): bis zu 13 Monate, danach werden sie gelöscht.</li>
        <li>Nutzungszählungen der Android-App: bis zu 3 Monate, danach werden sie gelöscht.</li>
        <li>
          Support-Anfragen (Website): angehängte Dateien 90 Tage nach Abschluss der Anfrage, die Anfrage
          selbst 2 Jahre nach Abschluss; beides sofort, wenn Sie Ihr Konto löschen.
        </li>
      </ul>
    ),
  },
  {
    id: 'security',
    title: 'Sicherheit',
    body: (
      <p>
        Der gesamte Datenverkehr nutzt HTTPS. Vault Sync ist Ende-zu-Ende-verschlüsselt. Cloud-Laufwerk-Token
        und Vault-Sync-Schlüssel sind durch den Android Keystore geschützt. Sensible Kontoaktionen verlangen
        eine erneute Anmeldung. Kein System ist vollkommen sicher; wenn eine Datenpanne Ihre Daten betrifft,
        informieren wir Sie und die Behörden, wie es das Gesetz verlangt.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Ihre Rechte',
    body: (
      <>
        <p>
          Sie können verlangen, Ihre personenbezogenen Daten einzusehen, zu berichtigen, zu exportieren oder
          zu löschen, ihrer Nutzung zu widersprechen oder sie einzuschränken und Ihre Einwilligung jederzeit
          zu widerrufen (das berührt nicht, was zuvor geschehen ist). Vieles davon ist bereits eingebaut:
          Dokumente und Signaturen in der App löschen, Ihr Konto löschen, Werbeoptionen ändern oder
          Cloud-Funktionen ausschalten.
        </p>
        <p>
          Für alles Weitere schreiben Sie an <Mail subject="Datenschutzanfrage" />. Wir antworten innerhalb
          von 30 Tagen. Sie können sich auch bei Ihrer Datenschutzbehörde beschweren (in Frankreich die CNIL;
          anderswo die Behörde Ihres Landes).
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Kinder',
    body: (
      <p>
        PDF NOVA richtet sich nicht an Kinder unter 13 Jahren (oder das höhere Mindestalter in Ihrem Land),
        und wir erfassen wissentlich keine personenbezogenen Daten von ihnen. Wenn Sie glauben, dass ein Kind
        ein Konto erstellt hat, kontaktieren Sie uns, und wir löschen es.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Änderungen dieser Erklärung',
    body: (
      <p>
        Wir aktualisieren diese Seite, wenn sich das Produkt ändert, mit einem neuen Datum bei „Zuletzt
        aktualisiert“. Wenn eine Änderung betrifft, wie wir bereits von Ihnen erhaltene Daten verwenden,
        informieren wir Sie in der App oder auf der Website, bevor sie wirksam wird.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Datenschutzerklärung',
  description:
    'Wie die PDF NOVA Android-App und pdf-nova.com mit Ihren Dateien und personenbezogenen Daten umgehen: was auf Ihrem Gerät bleibt, was wann einen Server erreicht, Werbung, Konten und Ihre Rechte.',
  eyebrow: 'Datenschutz durch Architektur',
  intro: (
    <p>
      PDF NOVA ist so gebaut, dass Ihre Dokumente auf Ihrem Gerät bleiben. Diese Seite erklärt, was wir
      verarbeiten, wann und warum. Siehe auch die <Link href="/terms">Nutzungsbedingungen</Link>.
    </p>
  ),
  sections,
};
export default doc;
