import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/toolPage.ts). Missing or '' keys fall back to English. */
const toolPage: DeepPartial<Messages['toolPage']> = {
  // Breadcrumb
  breadcrumb: 'Navigationspfad',
  // {tool} tool
  toolSection: 'Werkzeug {tool}',
  chips: {
    // Runs in your browser — no upload
    local: 'Läuft in Ihrem Browser – ohne Upload',
    // Browser + secure cloud processing
    hybrid: 'Browser + sichere Cloud-Verarbeitung',
    // Secure cloud processing
    cloud: 'Sichere Cloud-Verarbeitung',
    // PDF NOVA Pro
    pro: 'PDF NOVA Pro',
    // Free — no sign-up
    free: 'Kostenlos – ohne Anmeldung',
    // Not available yet
    notAvailable: 'Noch nicht verfügbar',
  },
  // {tool} is not available on this site yet. Explore the working alternatives below.
  unavailableIntro:
    'Das Werkzeug „{tool}“ ist auf dieser Website noch nicht verfügbar. Entdecken Sie unten die funktionierenden Alternativen.',
  // How to use {tool}
  howToTitle: 'So verwenden Sie „{tool}“',
  // Why use {tool} on {brand}
  whyTitle: 'Warum „{tool}“ mit {brand} nutzen',
  // Processing on your device
  privacyLocalTitle: 'Verarbeitung auf Ihrem Gerät',
  // How your files are handled
  privacyOtherTitle: 'So werden Ihre Dateien verarbeitet',
  privacy: {
    // Document text, the file name and your questions are sent through PDF NOVA to Groq to generate the response. The original PDF stays in your browser. PDF NOVA does not save this content to a database or application logs; the provider has its own retention and data-use terms.
    ai: 'Dokumenttext, der Dateiname und Ihre Fragen werden über PDF NOVA an Groq gesendet, um die Antwort zu erzeugen. Das ursprüngliche PDF bleibt in Ihrem Browser. PDF NOVA speichert diese Inhalte weder in einer Datenbank noch in Anwendungsprotokollen; der Anbieter hat eigene Bedingungen zur Aufbewahrung und Datennutzung.',
    // The in-browser converter processes your PDF on your device without uploading it. If the optional cloud engine is available and you choose it, your file is sent to the configured conversion provider, which has its own retention terms.
    pdfToWord:
      'Der Konverter im Browser verarbeitet Ihr PDF auf Ihrem Gerät, ohne es hochzuladen. Wenn die optionale Cloud-Engine verfügbar ist und Sie sie wählen, wird Ihre Datei an den konfigurierten Konvertierungsanbieter gesendet, der eigene Aufbewahrungsbedingungen hat.',
    // {tool} processes your file in your browser on your device. The file is not uploaded for processing. Download the result to keep a permanent copy. Your active PDF is saved locally in this browser for recovery across refreshes. Close Document removes it; recovery expires after 24 hours and is cleaned up when PDF NOVA next opens. Unsaved changes are not restored.
    local:
      'Das Werkzeug „{tool}“ verarbeitet Ihre Datei in Ihrem Browser auf Ihrem Gerät. Die Datei wird zur Verarbeitung nicht hochgeladen. Laden Sie das Ergebnis herunter, um eine dauerhafte Kopie zu behalten. Ihr aktives PDF wird lokal in diesem Browser gespeichert, damit es nach einem Neuladen wiederhergestellt werden kann. „Dokument schließen“ entfernt es; die Wiederherstellung läuft nach 24 Stunden ab und wird bereinigt, wenn PDF NOVA das nächste Mal geöffnet wird. Nicht gespeicherte Änderungen werden nicht wiederhergestellt.',
    // Your file is sent to the configured conversion service to produce the result. PDF NOVA does not keep a document history or log document contents. Its local converter removes temporary files after each request; external providers have their own retention terms.
    cloud:
      'Ihre Datei wird an den konfigurierten Konvertierungsdienst gesendet, um das Ergebnis zu erzeugen. PDF NOVA führt keinen Dokumentverlauf und protokolliert keine Dokumentinhalte. Der lokale Konverter löscht temporäre Dateien nach jeder Anfrage; externe Anbieter haben eigene Aufbewahrungsbedingungen.',
  },
  // Related PDF tools
  relatedTitle: 'Ähnliche PDF-Werkzeuge',
  guidesTitle: 'Anleitungen zu diesem Werkzeug',
  video: {
    title: 'Video-Anleitung',
    play: 'Video abspielen: {title}',
    note: 'Das Video wird erst beim Abspielen von YouTube (youtube-nocookie.com) geladen. Sprache: Englisch.',
  },
  // Frequently asked questions
  faqTitle: 'Häufig gestellte Fragen',
  unavailable: {
    // {tool} is not available yet
    notAvailableTitle: 'Das Werkzeug „{tool}“ ist noch nicht verfügbar',
    // {tool} is coming soon
    comingSoonTitle: 'Das Werkzeug „{tool}“ kommt bald',
    // {tool} is not open for use on this site yet. Try one of the available tools below while access to this service is being prepared.
    notAvailableBody:
      'Das Werkzeug „{tool}“ ist auf dieser Website noch nicht freigegeben. Probieren Sie unten eines der verfügbaren Werkzeuge aus, während der Zugang zu diesem Dienst vorbereitet wird.',
    // {tool} is planned but not implemented yet. You can use the available tools below today.
    comingSoonBody:
      'Das Werkzeug „{tool}“ ist geplant, aber noch nicht umgesetzt. Die unten aufgeführten verfügbaren Werkzeuge können Sie schon heute nutzen.',
    // Available today
    availableToday: 'Heute verfügbar',
    // Browse all tools
    browseAll: 'Alle Werkzeuge ansehen',
  },
  card: {
    // About {tool}
    info: 'Über {tool}',
  },
};

export default toolPage;
