import type { SampleSet } from '../templates';

/**
 * Ready-made sample content of the 48 Create PDF templates (German). Every person, company, address and number is
 * fictional (example.com mail, 555-01xx phone numbers). Body syntax: see `contentHint` in the create messages.
 */
const samples: SampleSet = {
  'letter-classic': {
    title: 'Jordan Ellis',
    subtitle: 'jordan.ellis@example.com | +1 555 0142 | Riverton, OR',
    body: `14. März 2026

Personalabteilung
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Sehr geehrte Damen und Herren,

hiermit bewerbe ich mich auf die auf Ihrer Karriereseite ausgeschriebene Stelle als Datenanalyst. Seit drei Jahren verwandle ich operative Rohdaten in klare, entscheidungsreife Berichte und würde mich freuen, das Analytics-Team von Brightline zu verstärken.

In meiner aktuellen Position bei Coastal Freight Co. habe ich ein wöchentliches Performance-Dashboard aufgebaut, das den Berichtsaufwand um 40 % senkte und den Regionalleitern half, Lieferverzögerungen zwei Tage früher zu erkennen. Ich arbeite sicher mit SQL, Python und modernen BI-Tools und erkläre Ergebnisse gern auch Menschen, die nicht in Tabellen zu Hause sind.

Besonders reizt mich Ihr Fokus auf praxisnahe, messbare Ergebnisse für kleine Unternehmen. Dieselbe Sorgfalt und Klarheit würde ich auch für Ihre Kunden einbringen.

Vielen Dank für Ihre Aufmerksamkeit. Gern erläutere ich Ihnen in einem Gespräch, wie ich Ihr Team unterstützen kann.

Mit freundlichen Grüßen,`,
  },
  'letter-business': {
    title: 'Morgan Avery',
    subtitle: 'Harbor & Pine Interiors | 48 Market Street, Lakeview | hello@example.com | +1 555 0178',
    body: `2. April 2026

Frau Dana Whitfield
Einkaufsleiterin
Oakline Furniture Supply
75 Industrial Way
Lakeview, CA 90000

Betreff: Bestätigung unserer Liefervereinbarung

Sehr geehrte Frau Whitfield,

vielen Dank für das Gespräch mit unserem Team in der vergangenen Woche. Gern bestätige ich, dass Harbor & Pine Interiors ab dem 1. Mai 2026 Oakline als bevorzugten Lieferanten für Massivholzmöbel einsetzen wird.

Die Vereinbarung umfasst wie besprochen:
- Quartalsbestellungen von mindestens 60 Stücken aus Ihren Kollektionen Heritage und Linea
- Lieferung innerhalb von 21 Tagen nach jeder Bestellung, inklusive Montage vor Ort
- 12 % Händlerrabatt und ein Zahlungsziel von 30 Tagen ab Rechnungsdatum

Unser Betriebsleiter Chris Patel sendet Ihnen die erste Bestellung und den Lieferplan bis zum 20. April. Bitte teilen Sie mir mit, falls vor der Unterzeichnung des endgültigen Vertrags noch etwas angepasst werden muss.

Wir freuen uns auf eine lange und erfolgreiche Partnerschaft.

Mit freundlichen Grüßen,`,
  },
  'letter-minimal': {
    title: 'Sam Rivera',
    subtitle: 'sam.rivera@example.com | +1 555 0123',
    body: `9. Mai 2026

Sehr geehrte Frau Okafor,

vielen Dank, dass Sie sich gestern Zeit für ein Gespräch über die Stelle als Customer Success Manager genommen haben. Es war aufschlussreich zu erfahren, wie Ihr Team neue Kunden in den ersten neunzig Tagen begleitet, und unser Austausch über Onboarding-Leitfäden hat mir viele Denkanstöße gegeben.

Nach unserem Gespräch begeistert mich die Position noch mehr. Meine Erfahrung als Leiter eines Teams von vier Support-Spezialisten, mit dem wir die Kundenzufriedenheit von 82 % auf 94 % steigerten, passt gut zu den Zielen, die Sie beschrieben haben.

Bei weiteren Fragen melden Sie sich gern jederzeit bei mir. Ich freue mich auf Ihre Rückmeldung.

Mit herzlichem Dank,`,
  },
  'letter-complaint': {
    title: 'Taylor Brooks',
    subtitle: '16 Cedar Court, Lakeview, CA 90000 | taylor.brooks@example.com | +1 555 0131',
    body: `22. April 2026

Kundenservice
Oakline Home Store
75 Industrial Way
Lakeview, CA 90000

> Betreff: Bestellung 48213 vom 3. April 2026 – beschädigter Esstisch

Sehr geehrte Damen und Herren,

ich schreibe Ihnen wegen des Eichen-Esstischs (Modell Linea 180), der am 18. April bei mir geliefert wurde. Beim Auspacken stellten wir einen tiefen Riss in der Tischplatte und ein loses hinteres Bein fest. Ich habe Fotos gemacht, und der Fahrer hat den Schaden auf dem Lieferschein vermerkt.

Für den Tisch habe ich 1.240,00 € bezahlt und durfte erwarten, dass er in einwandfreiem Zustand ankommt. Ich bitte Sie daher, entweder:
1. den Tisch innerhalb von 14 Tagen gegen ein unbeschädigtes Exemplar auszutauschen oder
2. den vollen Kaufpreis einschließlich der Liefergebühr von 60,00 € zu erstatten.

Kopien von Kaufbeleg, Lieferschein und Fotos füge ich bei. Bitte antworten Sie bis zum 6. Mai 2026, damit wir die Angelegenheit zügig klären können.

Mit freundlichen Grüßen,`,
  },
  'letter-resignation': {
    title: 'Casey Morgan',
    subtitle: 'casey.morgan@example.com | +1 555 0119',
    body: `30. Juni 2026

Herrn Daniel Reyes
Marketingleiter
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Sehr geehrter Herr Reyes,

hiermit kündige ich mein Arbeitsverhältnis als Marketing Coordinator fristgerecht. Entsprechend meiner vierwöchigen Kündigungsfrist ist mein letzter Arbeitstag der 28. Juli 2026.

Ich bin dankbar für die Möglichkeiten der vergangenen drei Jahre, insbesondere dafür, unsere erste Produkteinführungskampagne leiten und zwei neue Teammitglieder einarbeiten zu dürfen.

Damit die Übergabe reibungslos verläuft, dokumentiere ich meine laufenden Projekte, übergebe den Kampagnenkalender und unterstütze in den kommenden Wochen die Einarbeitung meiner Nachfolge.

Nochmals vielen Dank für Ihre Unterstützung und Begleitung. Ich wünsche Ihnen und dem Team weiterhin viel Erfolg.

Beste Grüße,`,
  },
  'letter-executive': {
    title: 'Elena Marsh',
    subtitle:
      'Marsh & Cole Advisory | 1 Example Plaza, Suite 400, Lakeview | elena.marsh@example.com | +1 555 0190',
    body: `6. Mai 2026

Herrn Victor Lang
Vorstandsvorsitzender
Fieldstone Logistics Ltd.
9 Example Road
Lakeview, CA 90000

Sehr geehrter Herr Lang,

vielen Dank, dass Sie Marsh & Cole Advisory eingeladen haben, die Wachstumspläne von Fieldstone zu begleiten. Nach unseren Gesprächen mit Ihrer Geschäftsleitung lege ich Ihnen gern unser Angebot für eine zwölfwöchige Betriebsanalyse vor.

Unser Auftrag würde sich auf drei Ergebnisse konzentrieren:
- Eine klare Übersicht Ihrer Lager- und Versandkosten, nach Region und Kunde
- Ein priorisierter Plan, die Lieferzeiten um mindestens 15 % zu senken
- Ein Dashboard für Ihre Führungskräfte, das wöchentlich auf Ihren vorhandenen Daten aufbaut

> Investition: 48.000 € in drei Monatsraten, mit 10 % Honorarnachlass, falls die vereinbarten Einsparungen nicht binnen sechs Monaten erreicht werden.

Unser Team aus drei Senior-Beratern kann am 1. Juni 2026 beginnen. Gern erläutere ich Ihnen den detaillierten Plan zu einem Termin Ihrer Wahl.

Mit freundlichen Grüßen,`,
  },
  'letter-recommendation': {
    title: 'Adrian Whitlock',
    subtitle:
      'Professor für Volkswirtschaftslehre | Westbrook University | a.whitlock@example.com | +1 555 0104',
    body: `12. Januar 2026

Zulassungsausschuss
Graduate School of Public Policy
Northfield Institute

Sehr geehrte Damen und Herren des Ausschusses,

es ist mir eine Freude, Mia Laurent für Ihren Masterstudiengang Public Policy zu empfehlen. Ich kenne Mia seit drei Jahren, zunächst als Studentin in meinem Seminar zur Entwicklungsökonomie und später als meine wissenschaftliche Hilfskraft.

Mia zeichnet sich durch Neugier und Disziplin aus. Für unsere Studie zu Mikrofinanzierung in ländlichen Gemeinden bereinigte und analysierte sie einen Datensatz von mehr als 9.000 Haushaltsbefragungen; ihre sorgfältigen Prüfungen deckten einen Stichprobenfehler auf, den das übrige Team übersehen hatte. Ihre Abschlussarbeit über den Kreditzugang für Kleinbauern wurde als beste ihres Jahrgangs bewertet.

Über ihre fachliche Begabung hinaus setzt sich Mia großzügig für andere ein. Sie organisierte eine wöchentliche Lerngruppe für Erstsemester und vertrat ihre Kommilitonen im Fakultätsrat.

Ich empfehle Mia uneingeschränkt. Sie wird eine herausragende Studentin Ihres Programms sein, und für Rückfragen stehe ich gern zur Verfügung.

Mit freundlichen Grüßen,`,
  },
  'letter-sidebar': {
    title: 'Riley Chen',
    subtitle: 'Markendesigner | riley.chen@example.com | +1 555 0165 | portfolio.example.com | Portland, OR',
    body: `# Eckdaten
- 7 Jahre Markendesign
- 40+ Markenauftritte realisiert
- Figma, Adobe CC, Webflow

# Sprachen
- Englisch [100%]
- Spanisch [70%]
---
18. Mai 2026

Creative Director
Studio North
140 River Street
Portland, OR 97000

Sehr geehrte Damen und Herren,

mit großem Interesse habe ich gesehen, dass Studio North einen Senior Brand Designer sucht. Ihr jüngster Markenauftritt für den Riverside Food Market, mit handgezeichneter Typografie und warmer Farbwelt, ist genau die Art von Arbeit, die ich liebe.

In den letzten sieben Jahren habe ich Markenauftritte für unabhängige Geschäfte, Restaurants und junge Technologieunternehmen gestaltet. Bei Harbor & Pine Digital leitete ich das Rebranding einer regionalen Bäckereikette, von den ersten Skizzen bis zu Verpackung und Beschilderung; ihr Online-Umsatz stieg dadurch binnen eines Jahres um 35 %.

Ich arbeite gern eng mit Kunden zusammen, präsentiere Ideen klar und mache aus Feedback stärkere Konzepte. Diese Energie würde ich gern in Ihr Team einbringen.

Eine Auswahl meiner Arbeiten finden Sie unter portfolio.example.com. Vielen Dank für Ihre Zeit und Ihr Interesse.

Beste Grüße,`,
  },
  'letter-notice': {
    title: 'Jamie Fowler',
    subtitle:
      'Hausverwalter, Oakridge Residences | 75 Example Avenue, Lakeview | rentals@example.com | +1 555 0110',
    body: `1. April 2026

Frau Hannah Lee
Wohnung 4B, Oakridge Residences
75 Example Avenue
Lakeview, CA 90000

# Mietvertragsverlängerung und Mietanpassung

Sehr geehrte Frau Lee,

Ihr aktueller Mietvertrag für Wohnung 4B endet am 30. Juni 2026. Gern bieten wir Ihnen eine Verlängerung um weitere zwölf Monate, vom 1. Juli 2026 bis zum 30. Juni 2027, zu folgenden Konditionen an:

| Position | Aktuell | Ab 1. Juli 2026 |
| Monatsmiete | 1.450,00 € | 1.495,00 € |
| Stellplatz | 60,00 € | 60,00 € |
| Gesamt pro Monat | 1.510,00 € | 1.555,00 € |

Die Anpassung berücksichtigt gestiegene Kosten für Gebäudeversicherung und Instandhaltung. Alle übrigen Vertragsbedingungen bleiben unverändert.

> Bitte bestätigen Sie die Verlängerung, indem Sie die beiliegende Vereinbarung bis zum 31. Mai 2026 unterschrieben zurücksenden.

Bei Fragen oder falls Sie ausziehen möchten, wenden Sie sich bitte an unser Büro. Vielen Dank, dass Sie Bewohnerin von Oakridge sind.

Mit freundlichen Grüßen,`,
  },
  'letter-pitch': {
    title: 'Noa Bennett',
    subtitle: 'Freie Fotografin | noa@example.com | +1 555 0137 | noabennett.example.com',
    body: `3. März 2026

Frau Lucia Romero
Gründerin, Oakridge Coffee Roasters
310 Market Street
Lakeview, CA 90000

# Erzählen wir die Geschichte Ihres Kaffees

Liebe Frau Romero,

seit zwei Jahren bin ich Stammgast in Ihrem Café in der Market Street, und jeder Besuch zeigt mir, wie viel Sorgfalt in jeder Tasse steckt. Gern helfe ich Ihnen, diese Geschichte mit den Menschen zu teilen, die Sie noch nicht kennen.

Ich bin Food- und Lifestyle-Fotografin und möchte Ihnen für Ihre neue Website und Ihre Social-Media-Kanäle eine Frühlings-Fotoserie vorschlagen:
- 40 bearbeitete Fotos von Ihrem Team, Ihrer Röstung und Ihren Signature-Getränken
- 6 kurze Hochformat-Videos für Instagram und TikTok
- Ein halbtägiges Shooting im Café, abgestimmt auf Ihre ruhigen Zeiten

> Einführungsangebot: 1.200 € für die gesamte Serie, alle Fotos für zwei Jahre für Ihr eigenes Marketing lizenziert.

Gern zeige ich Ihnen nächste Woche bei einem Kaffee meine neuesten Arbeiten für lokale Bäckereien und Restaurants.

Herzliche Grüße,`,
  },
  'letter-legal': {
    title: 'Chris Donovan',
    subtitle:
      'Betriebsleiter, Fieldstone Logistics Ltd. | 9 Example Road, Lakeview | legal@example.com | +1 555 0188',
    body: `15. September 2026

Brightwater Cleaning Services
Buchhaltung
48 Example Street
Lakeview, CA 90000

# Kündigung des Dienstleistungsvertrags

Sehr geehrte Damen und Herren,

wir beziehen uns auf den Büroreinigungsvertrag zwischen Fieldstone Logistics Ltd. und Brightwater Cleaning Services vom 1. Februar 2024 (der „Vertrag“).

Gemäß Ziffer 11.2 des Vertrags kündigen wir den Vertrag hiermit.

> Kündigung zum 31. Oktober 2026. Die im Vertrag vorgesehene Kündigungsfrist von 45 Tagen ist eingehalten.

Bis zum Wirksamwerden der Kündigung bitten wir Sie:
1. die Leistungen weiterhin in vollem Umfang gemäß Anlage A zu erbringen
2. alle Zugangskarten und Schlüssel bis zum 31. Oktober 2026 an unserem Empfang abzugeben
3. Ihre Schlussrechnung spätestens bis zum 15. November 2026 zu senden

Bitte bestätigen Sie den Erhalt dieses Schreibens schriftlich. Wir danken Ihnen für Ihre Leistungen in den vergangenen zwei Jahren.

Mit freundlichen Grüßen,`,
  },
  'letter-gratitude': {
    title: 'Isabel Moreau',
    subtitle: 'Gründerin, Atelier Lumen | hello@example.com | +1 555 0156 | Lakeview',
    body: `20. Dezember 2026

Herrn und Frau Hartley
22 Willow Lane
Lakeview, CA 90000

Liebe Emma, lieber Thomas,

zum Jahresende möchte ich Ihnen persönlich danken, dass Sie Atelier Lumen mit der Renovierung Ihres Hauses betraut haben.

Von unserem ersten Rundgang im Februar bis zum letzten Styling-Tag im Oktober war die Zusammenarbeit mit Ihnen eine Freude. Ihre Offenheit für neue Ideen, vom tiefgrünen Küchenton bis zur Leseecke unter der Treppe, machte dieses Projekt zu einem unserer liebsten des Jahres.

Beiliegend finden Sie ein kleines Geschenk für Ihr neues Wohnzimmer sowie die Pflegehinweise für Ihre Eichendielen und Leinenvorhänge.

Wenn wir Ihnen jemals weiterhelfen können, freuen wir uns, von Ihnen zu hören. Wir wünschen Ihnen eine warme und frohe Weihnachtszeit in Ihrem neuen Zuhause.

Mit herzlichem Dank,`,
  },

  'resume-classic': {
    title: 'Daniel Price',
    subtitle: 'Finanzanalyst | daniel.price@example.com | +1 555 0147 | Chicago, IL',
    body: `# Profil
Detailorientierter Finanzanalyst mit fünf Jahren Erfahrung in Budgetierung, Prognose und Abweichungsanalyse für mittelständische Fertigungsunternehmen. Bekannt für klares Reporting und einen zuverlässigen Monatsabschluss.

# Berufserfahrung
## Senior Financial Analyst, Granite Ridge Manufacturing | 2022 – heute
- Verantwortlich für das Jahresbudget von 48 Mio. € für vier Werke; monatliche Abweichungsberichte an den CFO
- Prognosemodell neu aufgebaut und den Prognosefehler von 9 % auf 4 % gesenkt
- 30 wiederkehrende Berichte mit Power BI und SQL automatisiert, 20 Stunden pro Monat eingespart
## Financial Analyst, Alder & Finch Consulting | 2019 – 2022
- Finanzmodelle für mehr als 15 Kundenprojekte in Handel und Logistik erstellt
- Due Diligence für zwei Übernahmen mit einem Gesamtwert von 120 Mio. € begleitet

# Ausbildung
## B.Sc. Finance, Westbrook University | 2015 – 2019
Abschluss mit Auszeichnung; Präsident des Investment Clubs.

# Kenntnisse
Finanzmodellierung · Prognosen · Excel (fortgeschritten) · Power BI · SQL · SAP · IFRS

# Zertifikate
CFA Level II (Kandidat) · Financial Modeling & Valuation Analyst (FMVA)`,
  },
  'resume-modern': {
    title: 'Priya Nair',
    subtitle: 'Softwareentwicklerin | priya.nair@example.com | +1 555 0128 | github.com/example | Austin, TX',
    body: `# Kurzprofil
Full-Stack-Entwicklerin mit vier Jahren Erfahrung in der Entwicklung schneller, barrierefreier Webanwendungen mit TypeScript, React und Node.js. Schätzt saubere Architektur, gute Tests und kleine Verbesserungen jede Woche.

# Berufserfahrung
## Softwareentwicklerin, Lumen Works | 2023 – heute
- Kunden-Dashboard in React und TypeScript neu aufgebaut, Ladezeit um 45 % verbessert
- REST- und Webhook-API entworfen, die von mehr als 300 Partnerintegrationen genutzt wird
- End-to-End-Tests mit Playwright eingeführt, Produktionsfehler um ein Drittel reduziert
## Junior-Entwicklerin, Brightline Analytics | 2021 – 2023
- Interne Tools für Datenimport und Reporting mit Node.js und PostgreSQL entwickelt
- Zwei Praktikanten betreut und den Onboarding-Leitfaden des Teams geschrieben

# Projekte
## Open-Source-Beitragende, Example UI Kit | 2022 – heute
Maintainerin der Datepicker- und Tabellenkomponenten (über 1.200 Sterne).

# Kenntnisse
- Sprachen: TypeScript, JavaScript, Python, SQL
- Frameworks: React, Next.js, Node.js, Express
- Tools: PostgreSQL, Docker, AWS, GitHub Actions, Playwright

# Ausbildung
## B.Sc. Informatik, Westbrook University | 2017 – 2021`,
  },
  'resume-graduate': {
    title: 'Lena Fischer',
    subtitle: 'Absolventin Umweltwissenschaften | lena.fischer@example.com | +1 555 0151 | Seattle, WA',
    body: `# Kenntnisse
- Datenanalyse [85%]
- GIS-Kartierung [75%]
- Feldforschung [80%]
- Berichtsverfassung [90%]

# Sprachen
- Englisch (Muttersprache)
- Deutsch (fließend)
- Französisch (Grundkenntnisse)

# Interessen
Wandern, Wildtierfotografie, ehrenamtliche Arbeit im Stadtgarten.
---
# Profil
Motivierte Absolventin der Umweltwissenschaften mit praktischer Felderfahrung und fundierten Datenkenntnissen. Auf der Suche nach einer Einstiegsposition in der Nachhaltigkeitsberatung oder im Umweltmonitoring.

# Ausbildung
## B.Sc. Umweltwissenschaften, Westbrook University | 2022 – 2026
- Abschlussarbeit: „Stadtbaumbestand und Sommertemperaturen in Seattler Stadtteilen“ (Note 1,0)
- Relevante Kurse: Ökologie, Statistik, GIS, Umweltpolitik

# Berufserfahrung
## Forschungspraktikantin, Green Valley Conservation Trust | Sommer 2025
- Wasserproben an 12 Flussstellen entnommen und analysiert
- Karten in QGIS für den Jahresbericht der Stiftung erstellt
## Studentische Botschafterin, Westbrook University | 2023 – 2025
- Campusführungen für Studieninteressierte und ihre Familien geleitet

# Projekte
## Abfallaudit auf dem Campus | 2024
Team von 8 Studierenden koordiniert; unsere Empfehlungen senkten das Deponieabfallaufkommen um 18 %.`,
  },
  'resume-sales': {
    title: 'Marcus Reed',
    subtitle: 'Vertriebsleiter | marcus.reed@example.com | +1 555 0170 | Denver, CO',
    body: `# Profil
Ergebnisorientierter Vertriebsleiter mit acht Jahren B2B-Erfahrung in Software und Büroausstattung. Baut motivierte Teams, klare Pipelines und langfristige Kundenbeziehungen auf.

# Wichtigste Erfolge
- Regionalumsatz in zwei Jahren von 3,2 Mio. € auf 5,1 Mio. € gesteigert
- Drei Quartale in Folge bester Regionalleiter
- Durchschnittlichen Verkaufszyklus durch einen neuen Qualifizierungsprozess von 74 auf 51 Tage verkürzt

# Berufserfahrung
## Regionaler Vertriebsleiter, Oakline Office Systems | 2021 – heute
- Leitung von 9 Account Executives in fünf Bundesstaaten
- Wöchentliche Pipeline-Reviews und ein gemeinsames CRM-Dashboard eingeführt
- Rahmenverträge mit 12 Großkunden verhandelt
## Senior Account Executive, Brightline Software | 2017 – 2021
- Jahresziel jedes Jahr übertroffen, 2020 mit 132 %
- 40 Neukunden im Bildungs- und Gesundheitswesen gewonnen

# Ausbildung
## B.A. Betriebswirtschaft, Northfield University | 2013 – 2017

# Kenntnisse
Teamführung · Verhandlung · Salesforce · Prognosen · Key-Account-Management · Präsentation`,
  },
  'resume-nurse': {
    title: 'Grace Thompson, RN',
    subtitle: 'Gesundheits- und Krankenpflegerin | grace.thompson@example.com | +1 555 0115 | Portland, OR',
    body: `# Profil
Einfühlsame Gesundheits- und Krankenpflegerin mit sechs Jahren Erfahrung in der Notaufnahme und der chirurgisch-internistischen Pflege. Ruhig unter Druck, aufmerksam im Detail und engagiert für Patientenaufklärung und -sicherheit.

# Berufserfahrung
## Pflegekraft Notaufnahme, Riverside General Hospital | 2022 – heute
- Triage und Versorgung von 25–30 Patienten pro Schicht in einer Notaufnahme mit 40 Betten
- Anleitung neuer Absolventinnen und Absolventen, monatliche Sepsis-Schulungen
- Beitrag zur Verkürzung der durchschnittlichen Zeit bis zum Arztkontakt um 18 Minuten
## Pflegekraft Chirurgie/Innere Medizin, Lakeview Community Hospital | 2020 – 2022
- Betreuung von bis zu 6 postoperativen Patienten pro Schicht
- Entlassungsmerkblätter der Station in verständlicher Sprache überarbeitet

# Ausbildung
## Bachelor of Science in Nursing, Westbrook University | 2016 – 2020

# Zulassungen und Zertifikate
- Registered Nurse, Bundesstaat Oregon (Lizenz-Nr. RN-000000)
- Basic Life Support (BLS) und Advanced Cardiac Life Support (ACLS)
- Trauma Nursing Core Course (TNCC)

# Kenntnisse
Patientenbeurteilung · Infusionstherapie · Wundversorgung · Elektronische Patientenakte · Patientenaufklärung`,
  },
  'resume-executive': {
    title: 'Victoria Hayes',
    subtitle:
      'Betriebsdirektorin | victoria.hayes@example.com | +1 555 0193 | linkedin.com/in/example | Boston, MA',
    body: `# Expertise
- Betriebsstrategie [95%]
- Lieferkette [90%]
- GuV-Verantwortung [85%]
- Veränderungsführung [90%]

# Sprachen
- Englisch [100%]
- Französisch [70%]

# Ausbildung
MBA, Northfield Business School
B.Sc. Wirtschaftsingenieurwesen, Westbrook University
---
# Profil
Betriebsleiterin mit 15 Jahren Erfahrung in der Führung von Distributions- und Produktionsnetzwerken. Macht komplexe Abläufe zu einfachen, messbaren Systemen und baut Teams auf, die sie stetig verbessern.

# Berufserfahrung
## Direktorin Betrieb, Fieldstone Logistics | 2020 – heute
- Leitung von 6 Distributionszentren, 850 Mitarbeitenden und einem Betriebsbudget von 210 Mio. €
- Kosten pro Auftrag durch Netzwerkumbau und Automatisierung um 22 % gesenkt
- Sicherheitsprogramm gestartet, das die Ausfallunfälle in zwei Jahren halbierte
## Leiterin Lieferkette, Granite Ridge Manufacturing | 2015 – 2020
- 40 Lieferanten zu 12 strategischen Partnern konsolidiert, 6,5 Mio. € pro Jahr eingespart
- Integrierte Absatz- und Produktionsplanung in vier Werken eingeführt
## Betriebsleiterin, Oakline Office Systems | 2011 – 2015
- Verantwortlich für das Zentrallager und eine Flotte von 30 Fahrzeugen

# Gremien und Auszeichnungen
- Vorstandsmitglied, Regional Logistics Association (2022 – heute)
- „Operations Leader of the Year“, Example Supply Chain Awards 2024`,
  },
  'resume-designer': {
    title: 'Ava Lindqvist',
    subtitle: 'Produktdesignerin | ava.lindqvist@example.com | +1 555 0162 | ava.example.com',
    body: `# Kenntnisse
- UX-Forschung [90%]
- Interaktionsdesign [100%]
- Visuelles Design [80%]
- Prototyping [90%]
- Designsysteme [80%]

# Tools
Figma, FigJam, Framer, Adobe Illustrator, Maze, Notion

# Sprachen
- Englisch [100%]
- Schwedisch [100%]
- Deutsch [60%]
---
# Über mich
Produktdesignerin mit sechs Jahren Erfahrung in der Gestaltung ruhiger, barrierefreier Apps für Finanzen und Gesundheit. Ich starte mit echten Nutzerinnen und Nutzern, teste früh und halte Entwürfe so einfach, dass sie schnell umsetzbar sind.

# Berufserfahrung
## Senior-Produktdesignerin, Lumen Health | 2023 – heute
- Buchungsablauf für Termine neu gestaltet, Abschlussquote von 61 % auf 84 % gesteigert
- Designsystem des Unternehmens mit 120 Komponenten aufgebaut, genutzt von 4 Produktteams
## Produktdesignerin, Brightline Banking | 2020 – 2023
- Budgetfunktion entworfen, genutzt von 250.000 monatlich aktiven Nutzern
- Über 40 Usability-Tests durchgeführt und Erkenntnisse in monatlichen Reviews geteilt

# Ausgewählte Projekte
## App Calm Money | 2024
Eine Finanz-App für Spar-Einsteiger; ausgezeichnet bei den Example Design Awards.
## Check-in-Terminal für Kliniken | 2023
Touchscreen-Check-in für 30 Kliniken, mit Blick auf ältere Patienten entworfen.

# Ausbildung
## B.A. Interaktionsdesign, Northfield School of Design | 2014 – 2018`,
  },
  'resume-tech': {
    title: 'Omar Haddad',
    subtitle:
      'Engineering Lead, Datenplattformen | omar.haddad@example.com | +1 555 0179 | github.com/example | Toronto',
    body: `# Wirkung
! 12 | Entwickler in zwei Teams geführt
! 99,95 % | Plattformverfügbarkeit 2025
! -40 % | Cloud-Kosten in einem Jahr

# Kenntnisse
- Python [95%]
- SQL und dbt [90%]
- Kafka und Spark [85%]
- AWS und Terraform [80%]

# Zertifikate
- AWS Solutions Architect
- Kubernetes Administrator
---
# Profil
Engineering Lead mit neun Jahren Erfahrung im Aufbau zuverlässiger Datenplattformen. Verbindet praktische Architekturarbeit mit dem Coaching von Entwicklern und setzt Geschäftsfragen in robuste Pipelines um.

# Berufserfahrung
## Engineering Lead, Brightline Analytics | 2022 – heute
- Leitung zweier Teams für die Echtzeit-Analyseplattform hinter 30 Kunden-Dashboards
- 200 Batch-Jobs mit Kafka auf Streaming umgestellt, Datenverzögerung von Stunden auf Sekunden verkürzt
- Bereitschafts-Runbooks und Error Budgets eingeführt, 99,95 % Verfügbarkeit erreicht
## Senior Data Engineer, Fieldstone Logistics | 2018 – 2022
- Data Warehouse des Unternehmens auf Snowflake und dbt entworfen
- Pipelines zur Routenoptimierung gebaut, die 1,2 Millionen km pro Jahr einsparen
## Data Engineer, Granite Ridge Manufacturing | 2016 – 2018
- Fabriksensoren für vorausschauende Wartung an einen zentralen Data Lake angebunden

# Open Source
## Maintainer, example-etl | 2019 – heute
Eine schlanke Python-Bibliothek zur Datenvalidierung mit über 3.000 Sternen.

# Ausbildung
## M.Sc. Informatik, Northfield University | 2014 – 2016`,
  },
  'resume-elegant': {
    title: 'Sophie Laurent',
    subtitle: 'Marketingleiterin | sophie.laurent@example.com | +1 555 0144 | New York, NY',
    body: `# Expertise
- Markenstrategie [90%]
- Content-Marketing [95%]
- Bezahlte Medien [80%]
- Analytics [75%]

# Ausbildung
## MA Marketing, Northfield University
2016 – 2018
## BA Kommunikation, Westbrook University
2012 – 2016

# Sprachen
- Englisch [100%]
- Französisch [100%]
- Italienisch [60%]
---
# Profil
Marketingleiterin mit neun Jahren Erfahrung bei Beauty- und Lifestyle-Marken. Verbindet kreatives Storytelling mit sorgfältiger Erfolgsmessung, um treue Zielgruppen und profitable Kampagnen aufzubauen.

# Berufserfahrung
## Marketingleiterin, Maison Clair Cosmetics | 2021 – heute
- Leitung eines Teams von sechs Personen und eines Jahresbudgets von 3,4 Mio. € in 12 Märkten
- Kampagne „Skin First“ gestartet: 18 Millionen Menschen erreicht, Umsatz um 27 % gesteigert
- Erstes Treueprogramm der Marke aufgebaut, inzwischen mit 140.000 Mitgliedern
## Senior Brand Specialist, Atelier Lumen | 2018 – 2021
- Influencer-Partnerschaften mit über 60 Creators gesteuert
- Newsletter-Abonnenten von 20.000 auf 95.000 gesteigert

# Erfolge
- Example Marketing Awards 2024 – Beste integrierte Kampagne
- Referentin beim Northfield Brand Summit 2025`,
  },
  'resume-bold': {
    title: 'Ethan Brooks',
    subtitle: 'Senior-Projektleiter, PMP | ethan.brooks@example.com | +1 555 0186 | Phoenix, AZ',
    body: `# Kernkompetenzen
- Agile Umsetzung [95%]
- Stakeholder-Management [90%]
- Budgetkontrolle [85%]
- Risikomanagement [85%]

# Zertifikate
- PMP, Project Management Institute
- Certified ScrumMaster
- PRINCE2 Practitioner

# Tools
Jira, Confluence, MS Project, Smartsheet, Power BI
---
# Profil
Senior-Projektleiter mit zehn Jahren Erfahrung in der termin- und budgetgerechten Umsetzung von Software- und Infrastrukturprojekten. Bringt Struktur in komplexe Programme und hält Teams auf Ergebnisse fokussiert.

# Berufserfahrung
## Senior-Projektleiter, Fieldstone Logistics | 2021 – heute
- Lagerautomatisierungsprogramm über 9 Mio. € an 4 Standorten zwei Wochen früher abgeschlossen
- 5 Dienstleister und 60 Teammitglieder mit einem integrierten Plan koordiniert
- Monatliche Nutzenreviews eingeführt, die jährliche Einsparungen von 2,3 Mio. € bestätigten
## Projektleiter, Brightline Software | 2017 – 2021
- 14 Kundeneinführungen des ERP-Produkts des Unternehmens geleitet
- Kundenzufriedenheit nach Go-live von 7,1 auf 8,8 von 10 gesteigert
## Projektkoordinator, Granite Ridge Manufacturing | 2015 – 2017
- Einführung eines neuen Qualitätssystems in drei Werken unterstützt

# Ausbildung
## B.Sc. Wirtschaftsinformatik, Westbrook University | 2011 – 2015`,
  },
  'resume-teacher': {
    title: 'Helen Carter',
    subtitle: 'Lehrerin für Mathematik, Sekundarstufe | helen.carter@example.com | +1 555 0108 | Madison, WI',
    body: `# Profil
Engagierte Mathematiklehrerin mit acht Jahren Erfahrung an weiterführenden Schulen. Macht abstrakte Ideen mit Beispielen aus dem Alltag, klaren Abläufen und viel Ermutigung greifbar.

# Unterrichtserfahrung
## Mathematiklehrerin, Lakeside High School | 2020 – heute
- Unterricht in Algebra, Geometrie und Statistik für Klassen mit 25–30 Schülern von 13 bis 18 Jahren
- Bestehensquote in der staatlichen Abschlussprüfung von 78 % auf 91 % gesteigert
- Leitung der Mathe-AG am Nachmittag und des regionalen Mathematik-Olympiade-Teams
## Mathematiklehrerin, Riverside Middle School | 2017 – 2020
- Projektbasierte Unterrichtseinheit zum Thema Budgetplanung entwickelt, heute von der gesamten Fachschaft genutzt

> 2024 vom Elternverein der Lakeside High School als „Lehrerin des Jahres“ ausgezeichnet.

# Ausbildung
## M.Ed. Mathematikdidaktik, Westbrook University | 2015 – 2017
## B.Sc. Mathematik, Westbrook University | 2011 – 2015

# Kenntnisse
- Differenzierter Unterricht [90%]
- Technik im Klassenzimmer [80%]
- Leistungsbewertung [90%]
- Elternkommunikation [100%]`,
  },
  'resume-architect': {
    title: 'Julien Moreau',
    subtitle: 'Architekt | julien.moreau@example.com | +1 555 0153 | moreau.example.com | San Francisco, CA',
    body: `# Kenntnisse
- Entwurfsplanung [95%]
- Nachhaltiges Bauen [90%]
- Baugenehmigungen [80%]
- Bauleitung [85%]

# Software
Revit, AutoCAD, Rhino, SketchUp, Enscape, Adobe CC

# Sprachen
- Englisch [100%]
- Französisch [100%]
- Spanisch [50%]
---
# Profil
Zugelassener Architekt mit elf Jahren Erfahrung bei Wohn- und Kulturbauten. Entwirft lichtdurchflutete, energiesparende Gebäude, die ihre Umgebung und ihr Budget respektieren.

# Berufserfahrung
## Projektarchitekt, Linea Architects | 2019 – heute
- Leitender Architekt eines Holzwohnbauprojekts mit 48 Einheiten, Passivhaus-zertifiziert
- Leitung von Planungsteams mit 4–6 Personen und Koordination von Ingenieuren und Bauunternehmen
- Seit 2021 drei von fünf Wettbewerben gewonnen
## Architekt, Studio North | 2014 – 2019
- Erweiterung der Riverside Library entworfen, 2018 im Budget fertiggestellt
- Bauanträge für über 20 Privathäuser erstellt

# Ausgewählte Projekte
## Erweiterung Riverside Library | 2018
Neuer Lesesaalflügel mit 1.200 m² Fläche, Gründach und natürlicher Belüftung.
## Wohnanlage Cedar Court | 2024
48 bezahlbare Wohnungen in Brettsperrholz.

# Ausbildung
## Master of Architecture, Northfield School of Design | 2011 – 2013`,
  },

  'report-business': {
    title: 'Überprüfung der Kundenbindung',
    subtitle: 'Erkenntnisse und Empfehlungen | Erstellt für die Geschäftsleitung | Strategiebüro | März 2026',
    body: `# Zusammenfassung
Die Kundenbindung sank in den letzten vier Quartalen von 88 % auf 81 %. Der Rückgang geht überwiegend auf Kleinunternehmen im ersten Kundenjahr zurück. Dieser Bericht erläutert die Ursachen und schlägt vier Maßnahmen vor, um die Bindung bis Ende 2026 wieder über 87 % zu bringen.

# Wichtigste Erkenntnisse
| Segment | Kunden | Bindung 2024 | Bindung 2025 |
| Großkunden | 120 | 95 % | 94 % |
| Mittelstand | 640 | 90 % | 87 % |
| Kleinunternehmen | 2.350 | 85 % | 76 % |

- Zwei Drittel der verlorenen Kleinunternehmen haben das Onboarding nie abgeschlossen
- Die Antwortzeiten im Support verdoppelten sich in der Hochsaison im November
- Kunden, die drei oder mehr Funktionen nutzen, verlängern 2,4-mal so häufig

> Ein besseres Onboarding für Kleinunternehmen ist der schnellste Weg, die Gesamtbindung zu erhöhen.

# Empfehlungen
1. Ein geführtes 30-Tage-Onboarding für neue Kleinunternehmen starten
2. Zwei saisonale Support-Mitarbeitende für Oktober bis Dezember ergänzen
3. In der App jede Woche einen Tipp zu einer neuen Funktion anbieten
4. Die Bindungsergebnisse monatlich mit der Geschäftsleitung besprechen

# Nächste Schritte
Das Strategiebüro stellt in der Leitungssitzung im April einen detaillierten Plan samt Budget vor.`,
  },
  'report-status': {
    title: 'Website-Relaunch – Projektstatus',
    subtitle: 'Statusbericht Nr. 6 | Berichtszeitraum: 1.–15. April 2026 | Projektleiter: Ethan Brooks',
    body: `# Zusammenfassung
! Im Plan | Gesamtstatus
! 62 % | Budget verbraucht
! 7 von 11 | Meilensteine erreicht

Das Projekt liegt weiterhin im Zeitplan für den Start am 2. Juni. Design und Inhalte sind abgeschlossen; die Entwicklung des Checkouts liegt eine Woche hinter dem Plan, kann aber in der Testphase aufgeholt werden.

# Meilensteine
| Meilenstein | Verantwortlich | Fällig | Status |
| Designsystem freigegeben | Ava L. | 6. März | Erledigt |
| Inhaltsmigration | Sam R. | 3. April | Erledigt |
| Checkout-Integration | Priya N. | 17. April | Verzögert |
| Abnahmetest | Ethan B. | 8. Mai | Geplant |
| Start | Ethan B. | 2. Juni | Geplant |

# Risiken und Probleme
> Der Sandbox-Zugang des Zahlungsanbieters kam verspätet. Gegenmaßnahme: Zwei Entwickler arbeiten bis zum 24. April am Checkout.

- Die spanische Übersetzung der Produktseiten braucht eine letzte Prüfung
- Der Lasttest muss bis zum 25. April beim Hosting-Partner gebucht werden`,
  },
  'report-minutes': {
    title: 'Wöchentliche Besprechung des Produktteams',
    subtitle: 'Protokoll | 12. März 2026, 10:00–11:00 Uhr | Raum 3B und online',
    body: `# Teilnehmende
Ava Lindqvist (Vorsitz), Priya Nair, Omar Haddad, Sam Rivera, Grace Thompson (Protokoll)
Entschuldigt: Marcus Reed

# Tagesordnung
1. Rückblick auf die Aufgaben der Vorwoche
2. Release 3.2 der mobilen App
3. Kundenfeedback aus der März-Umfrage
4. Verschiedenes

# Diskussion
## Release 3.2 der mobilen App
Priya berichtete, dass alle Funktionen fertig sind. Im Offline-Modus bleiben zwei kleinere Fehler. Das Team beschloss, sie vor dem Release zu beheben, statt ihn zu verschieben.
## Kundenfeedback
Sam stellte die März-Umfrage vor: 412 Antworten, Zufriedenheit 4,3 von 5. Die meistgewünschte Verbesserung ist ein dunkles Design, gefolgt von schnellerer Suche.

# Beschlüsse
- Release 3.2 erscheint nach den beiden Fehlerbehebungen am 19. März
- Das dunkle Design wird in die Roadmap für das zweite Quartal aufgenommen

# Aufgaben
| Aufgabe | Verantwortlich | Fällig |
| Offline-Sync-Fehler beheben | Priya Nair | 16. März |
| Release Notes vorbereiten | Sam Rivera | 18. März |
| Spezifikation des dunklen Designs entwerfen | Ava Lindqvist | 26. März |
| Umfrageergebnisse mit dem Support teilen | Grace Thompson | 15. März |

Nächste Besprechung: 19. März 2026, 10:00 Uhr, Raum 3B.`,
  },
  'report-research': {
    title: 'Remote-Arbeit und Teamkommunikation',
    subtitle:
      'Eine Umfrage unter 240 Beschäftigten in kleinen Unternehmen | R. Okafor und L. Brandt, Westbrook University | Arbeitspapier, Februar 2026',
    body: `> Zusammenfassung. Dieses Papier untersucht, wie sich Remote- und Hybridarbeit auf die Kommunikation in Unternehmen mit weniger als 50 Beschäftigten auswirken. Auf Grundlage einer Umfrage unter 240 Beschäftigten in 31 Unternehmen zeigen wir, dass Teams mit festem wöchentlichem Besprechungsrhythmus höhere Klarheit und weniger Stress angeben, unabhängig davon, wie viele Tage sie remote arbeiten.

# Einleitung
Seit 2020 haben viele kleine Unternehmen Remote- oder Hybridarbeit eingeführt. Die meiste Forschung konzentriert sich auf Großorganisationen, doch kleinen Teams fehlen oft formale Kommunikationsprozesse. Diese Studie fragt, welche Praktiken kleinen Teams helfen, aufeinander abgestimmt zu bleiben.

# Methode
Wir befragten zwischen September und November 2025 insgesamt 240 Beschäftigte. Die Teilnehmenden bewerteten Kommunikationsklarheit, Arbeitsbelastung und Stress auf einer fünfstufigen Skala. Wir gruppierten die Teams nach ihrem Remote-Anteil und ihren Besprechungspraktiken.

# Ergebnisse
| Arbeitsmodell | Befragte | Klarheit (1–5) | Stress (1–5) |
| Vollständig vor Ort | 64 | 3,9 | 2,8 |
| Hybrid, fester Rhythmus | 98 | 4,2 | 2,5 |
| Hybrid, ohne Rhythmus | 47 | 3,3 | 3,4 |
| Vollständig remote | 31 | 3,8 | 2,7 |

Teams mit festem wöchentlichem Rhythmus gaben die höchste Klarheit und den geringsten Stress an. Der Anteil der Remote-Tage wirkte sich weniger aus als regelmäßige Teambesprechungen.`,
  },
  'report-kpi': {
    title: 'Monatlicher KPI-Bericht – März 2026',
    subtitle: 'E-Commerce-Leistung | Erstellt vom Analytics-Team | 4. April 2026',
    body: `# Highlights
! 412.800 € | Umsatz (+8 % ggü. Feb.)
! 3,1 % | Conversion-Rate
! 68,40 € | Ø Bestellwert
! 4,6 / 5 | Kundenbewertung

# Umsatz nach Kanal
| Kanal | Bestellungen | Umsatz | Veränderung |
| Onlineshop | 4.210 | 287.960 € | +11 % |
| Marktplatz | 1.380 | 86.400 € | +4 % |
| Großhandel | 125 | 38.440 € | -2 % |
| Gesamt | 5.715 | 412.800 € | +8 % |

# Website
| Kennzahl | Februar | März |
| Sitzungen | 172.400 | 184.300 |
| Absprungrate | 41 % | 38 % |
| Mobilanteil | 64 % | 66 % |

# Kommentare
- Die Einführung der Frühjahrskollektion sorgte für eine starke zweite Monatshälfte
- Der Großhandel lag niedriger, weil ein großer Kunde seine Bestellung auf April verschob
- Die Retouren blieben mit 6,2 % der Bestellungen stabil`,
  },
  'report-annual': {
    title: 'Geschäftsbericht 2025',
    subtitle: 'Gemeinsam und verantwortungsvoll wachsen | Lumen Works Ltd. | Veröffentlicht im April 2026',
    body: `# Ein Wort unseres CEO
2025 war ein Jahr stetigen, verantwortungsvollen Wachstums. Wir haben 1.200 neue Kunden gewonnen, unser zweites Büro eröffnet und unseren CO2-Fußabdruck das dritte Jahr in Folge verringert. Ich danke unserem Team, unseren Kunden und unseren Partnern für ihr Vertrauen.

! 18,4 Mio. € | Umsatz (+21 %)
! 3.900 | Aktive Kunden
! 142 | Mitarbeitende
! -18 % | CO2-Emissionen je Mitarbeitenden

# Finanzielle Highlights
| (in Tsd. €) | 2024 | 2025 | Veränderung |
| Umsatz | 15.200 | 18.400 | +21 % |
| Rohertrag | 9.880 | 12.150 | +23 % |
| Betriebsergebnis | 1.940 | 2.760 | +42 % |
| Jahresüberschuss | 1.410 | 2.030 | +44 % |
| Liquidität zum Jahresende | 4.300 | 5.850 | +36 % |

# Unser Jahr im Rückblick
## Kunden
- Self-Service-Onboarding eingeführt, genutzt von 70 % der Neukunden
- Kundenzufriedenheit von 4,4 auf 4,6 von 5 gestiegen
## Menschen
- Neues Büro in Riverton eröffnet und 31 Kolleginnen und Kollegen eingestellt
- Jede Mitarbeiterin und jeder Mitarbeiter absolvierte mindestens 40 Stunden Weiterbildung
## Umwelt
- 100 % Ökostrom in beiden Büros
- 60 % der Geschäftsflüge durch Bahnreisen ersetzt

> Wir investieren jedes Jahr 5 % unseres Gewinns in Weiterbildung, lokale Gemeinschaften und Klimaprojekte.

# Ausblick auf 2026
Wir erwarten ein Umsatzwachstum von 15–18 %, getragen von unserem neuen Analytics-Produkt und der Expansion in zwei Nachbarregionen. Wir investieren weiter in unsere Mitarbeitenden und halten an unserem Ziel fest, bis 2030 Netto-Null-Emissionen zu erreichen.`,
  },
  'report-proposal': {
    title: 'Angebot für den Website-Relaunch',
    subtitle:
      'Erstellt für Fieldstone Logistics | Harbor & Pine Digital | Angebot Nr. 2026-018 | 2. April 2026',
    body: `# Überblick
Die Website von Fieldstone ist die erste Anlaufstelle für neue Kunden und Bewerber. Heute ist sie auf Mobilgeräten langsam, schwer zu pflegen und spiegelt die Qualität Ihrer Leistung nicht wider. Wir schlagen einen kompletten Relaunch vor, der Ihre Seite schnell, klar und für Ihr Team leicht pflegbar macht.

# Umfang und Zeitplan
| Phase | Ergebnisse | Dauer |
| Analyse | Interviews, Analytics-Auswertung, Sitemap | 2 Wochen |
| Design | Aktualisierung der Markenidentität, Seitenentwürfe, Prototyp | 4 Wochen |
| Umsetzung | Content-Management-System, Seiten, Formulare | 5 Wochen |
| Start | Tests, Schulung, Unterstützung beim Go-live | 1 Woche |

# Investition
| Position | Betrag |
| Analyse und Design | 14.500 € |
| Entwicklung | 21.000 € |
| Schulung und Startunterstützung | 2.500 € |
| Gesamt (zzgl. Steuern) | 38.000 € |

> Zahlung: 40 % bei Unterzeichnung, 40 % bei Designfreigabe, 20 % beim Start.

# Warum Harbor & Pine
! 120+ | Websites gestartet
! 4,9 / 5 | Ø Kundenbewertung
! 12 | Logistikkunden`,
  },
  'report-quarterly': {
    title: 'Quartalsbericht Q1 2026',
    subtitle: 'Quartalsergebnisse und Prioritäten | Brightline Analytics | Für den Vorstand, 15. April 2026',
    body: `# Das Quartal im Überblick
! 4,6 Mio. € | Umsatz (+14 % ggü. Vj.)
! 118 % | Net Revenue Retention
! 37 | Neukunden
! 92 % | Projekte termingerecht

# Ergebnisse nach Produkt
| Produkt | Q1 2025 | Q1 2026 | Veränderung |
| Analytics Cloud | 2,10 Mio. € | 2,55 Mio. € | +21 % |
| Data Services | 1,30 Mio. € | 1,42 Mio. € | +9 % |
| Schulungen | 0,64 Mio. € | 0,63 Mio. € | -2 % |
| Gesamt | 4,04 Mio. € | 4,60 Mio. € | +14 % |

# Was gut lief
- Unser größter Vertrag bisher: ein dreijähriger Vertrag mit einem regionalen Einzelhändler
- Durchschnittliche Zeit bis zum ersten Dashboard von 21 auf 12 Tage verkürzt
- Mitarbeiterengagement auf 8,1 von 10 gestiegen

# Was Aufmerksamkeit braucht
- Der Umsatz mit Schulungen stagniert; wir verlagern die Kurse im zweiten Quartal ins Netz
- Die Besetzung zweier Senior-Data-Engineer-Stellen liegt hinter dem Plan

> Priorität für Q2: die Self-Service-Connector-Bibliothek starten und 5 Mio. € Quartalsumsatz erreichen.

# Prioritäten für Q2
1. Connector-Bibliothek am 15. Mai starten
2. Die beiden Senior-Engineering-Stellen besetzen
3. Partnerprogramm mit drei Beratungsfirmen beginnen`,
  },
  'report-whitepaper': {
    title: 'Der praktische Leitfaden zum papierlosen Büro',
    subtitle: 'Whitepaper für kleine und mittlere Unternehmen | Lumen Works Research | Mai 2026',
    body: `# Warum Papier mehr kostet, als Sie denken
Eine typische Bürokraft druckt rund 10.000 Seiten pro Jahr. Neben Papier und Toner kostet es Zeit, gedruckte Dokumente abzulegen, zu suchen und weiterzugeben. Unsere Analyse von 50 kleinen Unternehmen zeigt, dass der Umstieg auf digitale Dokumente pro Mitarbeitenden und Woche durchschnittlich 3,5 Stunden spart.

! 3,5 Std. | pro Mitarbeitenden und Woche gespart
! 62 % | weniger gedruckte Seiten nach einem Jahr
! 9 Monate | durchschnittliche Amortisationszeit

# Fünf Schritte zum papierlosen Büro
1. Erfassen Sie die Dokumente, die Sie erstellen, erhalten und aufbewahren
2. Wählen Sie für jede Dokumentart einen gemeinsamen, sicheren Ablageort
3. Scannen Sie Ihr Archiv in Etappen, beginnend mit den meistgenutzten Dateien
4. Ersetzen Sie Papierunterschriften und Formulare durch digitale
5. Schulen Sie Ihr Team und prüfen Sie den Fortschritt jedes Quartal

> Beginnen Sie mit einem Prozess, etwa Lieferantenrechnungen, und erweitern Sie ihn, sobald Ihr Team den Nutzen sieht.

# Häufige Hindernisse
| Hindernis | So überwinden Sie es |
| „Wir brauchen Papier aus rechtlichen Gründen“ | Die meisten Dokumente dürfen digital aufbewahrt werden; Aufbewahrungsfristen prüfen |
| Alte Gewohnheiten | In jedem Team eine Ansprechperson benennen und schnelle Erfolge feiern |
| Sicherheitsbedenken | Verschlüsselung, Zugriffsrechte und regelmäßige Backups nutzen |

# Fazit
Das papierlose Büro ist kein einzelnes Projekt, sondern eine Reihe kleiner, praktischer Veränderungen. Unternehmen, die jetzt beginnen, arbeiten schneller, sparen Geld und schützen ihre Informationen besser.`,
  },
  'report-marketing': {
    title: 'Marketingplan Frühjahrskampagne',
    subtitle: 'Einführung der Outdoor-Kollektion Linea | Oakline Home Store | März – Mai 2026',
    body: `# Ziele
! 250.000 € | Umsatzziel der Kampagne
! 15.000 | neue Newsletter-Abonnenten
! 4,5-fach | angestrebter Return on Ad Spend

# Zielgruppe
Hausbesitzer zwischen 28 und 45 Jahren in Vororten, die gern Gäste bewirten und langlebige, gut gestaltete Gartenmöbel zu fairem Preis suchen.

# Kernbotschaft
> „Ihr Garten, Ihr zweites Wohnzimmer.“ Langlebige Möbel für lange Sommerabende.

# Kanäle und Budget
| Kanal | Aktivität | Budget |
| Social Media | Reels, Karussells und Creator-Partnerschaften | 18.000 € |
| Suchanzeigen | Produkt- und Markenkampagnen | 12.000 € |
| E-Mail | 6 Newsletter und eine Willkommensserie | 2.500 € |
| Im Geschäft | Displays und ein Launch-Wochenende | 7.500 € |
| Gesamt | | 40.000 € |

# Zeitplan
## Teaser-Phase | 1.–21. März
- Einblicke hinter die Kulissen aus dem Designstudio
## Launch | 22. März – 30. April
- Launch-Wochenende in drei Filialen, bezahlte Kampagnen starten
## Verstetigung | Mai
- Kundenfotos, Bewertungen und ein Gastgeber-Leitfaden für den Sommer

# Erfolgsmessung
Wir berichten wöchentlich über Umsatz, Werbeausgaben und Abonnenten und passen die Budgets zwischen den Kanälen alle zwei Wochen an.`,
  },
  'report-casestudy': {
    title: 'Fallstudie: 30 % kürzere Lieferzeiten',
    subtitle: 'Wie Fieldstone Logistics seine Disposition modernisierte | Brightline Analytics | 2026',
    body: `! -30 % | durchschnittliche Lieferzeit
! 1,2 Mio. km | pro Jahr eingespart
! 6 Wochen | von Kick-off bis Go-live

# Der Kunde
Fieldstone Logistics liefert Möbel und Haushaltsgeräte für 40 Händler aus sechs Distributionszentren. Die Disponenten planten die Touren jeden Abend manuell mit Tabellen.

# Die Herausforderung
- Die Touren wurden jeden Abend in 3 Stunden geplant, oft bis spät in die Nacht
- Die Lkw waren durchschnittlich nur zu 68 % ausgelastet
- Kunden erhielten ein Lieferfenster von einem ganzen Tag

# Die Lösung
Brightline band das Auftragssystem von Fieldstone an eine Routenoptimierung an und baute eine einfache Planungsansicht für die Disponenten. Touren werden nun in Minuten automatisch vorgeschlagen, und die Disponenten prüfen nur noch Ausnahmen.

# Die Ergebnisse
| Kennzahl | Vorher | Nachher |
| Planungszeit pro Abend | 3 Stunden | 25 Minuten |
| Durchschnittliche Lkw-Auslastung | 68 % | 86 % |
| Lieferfenster | Ganzer Tag | 2 Stunden |
| Durchschnittliche Lieferzeit | 2,7 Tage | 1,9 Tage |

> „Wir planen jetzt in Minuten, was uns früher den ganzen Abend gekostet hat, und unsere Kunden lieben das Zwei-Stunden-Lieferfenster.“ – Victoria Hayes, Direktorin Betrieb, Fieldstone Logistics`,
  },
  'report-board': {
    title: 'Management-Zusammenfassung für den Vorstand',
    subtitle: 'Quartal zum 31. März 2026 | Erstellt vom Büro des CEO | Vertraulich',
    body: `# Highlights
! 18,9 Mio. € | Quartalsumsatz
! 24,5 % | EBITDA-Marge
! 6,2 Mio. € | Liquidität

# Finanzielle Entwicklung
| (in Mio. €) | Budget | Ist | Abweichung |
| Umsatz | 18,0 | 18,9 | +0,9 |
| Betriebskosten | 13,8 | 14,3 | -0,5 |
| EBITDA | 4,2 | 4,6 | +0,4 |
| Investitionen | 1,5 | 1,1 | +0,4 |

# Strategischer Fortschritt
- Das neue Distributionszentrum in Riverton wurde im Februar termingerecht eröffnet
- Die Kundenabwanderung sank auf 1,8 % pro Monat, den niedrigsten Wert seit drei Jahren
- Die digitale Rechnungsstellung erreicht inzwischen 85 % der Kunden

# Gewünschte Beschlüsse des Vorstands
1. Ein Investitionsbudget von 3,2 Mio. € für die Lagerautomatisierung 2026 genehmigen
2. Die Bestellung eines unabhängigen Abschlussprüfers für die nächsten drei Jahre genehmigen
3. Das aktualisierte Risikoregister zur Kenntnis nehmen

> Hauptrisiko: Die Kraftstoffpreise stiegen im Quartal um 12 %. Absicherungen decken bis Dezember 60 % des erwarteten Verbrauchs.`,
  },

  'invoice-freelance': {
    title: 'Riley Chen Design',
    subtitle: '22 Example Lane, Portland, OR 97000 | riley.chen@example.com | +1 555 0165',
    body: '',
    invoice: {
      number: '2026-014',
      currency: 'EUR',
      issueDate: '3. März 2026',
      dueDate: '17. März 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Oakridge Coffee Roasters\nz. Hd. Lucia Romero\n310 Market Street\nLakeview, CA 90000',
      notes:
        'Zahlung per Überweisung innerhalb von 14 Tagen.\nExample Bank · Konto 000-123456-7 · Verwendungszweck 2026-014\nVielen Dank für Ihren Auftrag!',
      items: [
        { description: 'Logogestaltung – finale Dateien in allen Formaten', quantity: 1, price: 1200 },
        { description: 'Markenrichtlinien (24 Seiten)', quantity: 1, price: 850 },
        { description: 'Gestaltung Etikett Kaffeebeutel', quantity: 3, price: 240 },
        { description: 'Zusätzliche Korrekturrunden (Std.)', quantity: 4, price: 65 },
      ],
    },
  },
  'invoice-consulting': {
    title: 'Avery Strategy Consulting',
    subtitle: '1 Example Plaza, Suite 210, Lakeview, CA 90000 | billing@example.com | Steuer-Nr. 00-0000000',
    body: '',
    invoice: {
      number: 'ASC-0042',
      currency: 'EUR',
      issueDate: '31. März 2026',
      dueDate: '30. April 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Fieldstone Logistics Ltd.\nz. Hd. Victor Lang, CEO\n9 Example Road\nLakeview, CA 90000',
      notes:
        'Stunden laut beiliegendem Zeitnachweis für März 2026.\nZahlung innerhalb von 30 Tagen per Überweisung an Example Bank, Konto 000-765432-1.',
      items: [
        { description: 'Strategieworkshop mit der Geschäftsleitung (Std.)', quantity: 6, price: 150 },
        { description: 'Markt- und Wettbewerbsanalyse (Std.)', quantity: 14, price: 150 },
        { description: 'Berichterstellung und Präsentation (Std.)', quantity: 5.5, price: 150 },
        { description: 'Reisekosten (Belege anbei)', quantity: 1, price: 186.4 },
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
      issueDate: '12. April 2026',
      dueDate: '26. April 2026',
      taxRate: 8,
      discount: 5,
      billTo: 'The Corner Pantry\nz. Hd. Mei Tanaka\n14 Harbor Street\nRiverton, OR 97000',
      notes:
        'Die Ware bleibt bis zur vollständigen Bezahlung unser Eigentum.\nRückgabe innerhalb von 30 Tagen in Originalverpackung möglich.',
      items: [
        { description: 'Steinzeug-Becherset (4 Stück)', quantity: 24, price: 18.5 },
        { description: 'Leinenservietten, 4er-Pack', quantity: 30, price: 12 },
        { description: 'Bambus-Servierbrett, groß', quantity: 12, price: 34 },
        { description: 'Vorratsglas, 1 Liter', quantity: 48, price: 6.75 },
      ],
    },
  },
  'invoice-services': {
    title: 'Brightwater Plumbing & Heating',
    subtitle: '48 Example Street, Lakeview, CA 90000 | service@example.com | +1 555 0133 | Lizenz-Nr. 000000',
    body: '',
    invoice: {
      number: 'BW-2291',
      currency: 'EUR',
      issueDate: '8. Februar 2026',
      dueDate: 'Sofort fällig',
      taxRate: 7.5,
      discount: 0,
      billTo: 'Hannah Lee\nWohnung 4B, Oakridge Residences\n75 Example Avenue\nLakeview, CA 90000',
      notes:
        'Auf Teile gewähren wir 12 Monate Garantie, auf Arbeitsleistung 90 Tage.\nWir akzeptieren Karte, Bargeld oder Überweisung.',
      items: [
        { description: 'Notdienst-Anfahrt', quantity: 1, price: 85 },
        { description: 'Arbeitszeit – Heizkesselreparatur (Std.)', quantity: 2.5, price: 70 },
        { description: 'Ersatz-Druckventil', quantity: 1, price: 48.9 },
        { description: 'Heizkörper entlüften und Anlagenprüfung', quantity: 1, price: 40 },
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
      issueDate: '1. Mai 2026',
      dueDate: '15. Mai 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Lakeside Dental Clinic\nz. Hd. Dr. Paul Okafor\n120 Lake Road\nMadison, WI 53000',
      notes:
        'Vielen Dank für Ihr anhaltendes Vertrauen.\nBitte geben Sie bei der Zahlung die Rechnungsnummer an.',
      items: [
        { description: 'Laufende Buchhaltung – April 2026', quantity: 1, price: 450 },
        { description: 'Lohnabrechnung (Mitarbeitende)', quantity: 9, price: 18 },
        { description: 'Vierteljährliche Umsatzsteuererklärung', quantity: 1, price: 120 },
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
      issueDate: '1. April 2026',
      dueDate: '15. April 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Maison Clair Cosmetics\nz. Hd. Sophie Laurent, Marketingleiterin\n500 Example Avenue, Floor 12\nNew York, NY 10000',
      notes:
        'Retainer-Zeitraum: April 2026. Werbeausgaben werden zum Selbstkostenpreis berechnet, Belege im Monatsbericht.\nZahlung innerhalb von 14 Tagen an Example Bank, Konto 000-246810-3.',
      items: [
        { description: 'Monatlicher Retainer – Content und Social Media', quantity: 1, price: 4800 },
        { description: 'Steuerung bezahlter Medien (Meta und Google)', quantity: 1, price: 1500 },
        { description: 'Produktfotografie-Tag', quantity: 1, price: 1650 },
        { description: 'Werbeausgaben – April (durchlaufender Posten)', quantity: 1, price: 6200 },
        { description: 'Monatlicher Performance-Bericht', quantity: 1, price: 0 },
      ],
    },
  },
  'invoice-quote': {
    title: 'Fieldstone Builders',
    subtitle: '9 Example Road, Lakeview, CA 90000 | quotes@example.com | +1 555 0181 | Lizenz-Nr. 000000',
    body: '',
    invoice: {
      number: 'Q-2026-077',
      currency: 'EUR',
      issueDate: '14. April 2026',
      dueDate: '14. Mai 2026',
      taxRate: 10,
      discount: 0,
      billTo: 'Emma und Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        '> Konditionen: 30 % Anzahlung bei Annahme, 40 % nach Fertigstellung des Rohbaus, 30 % bei Übergabe. Baubeginn innerhalb von drei Wochen nach Annahme möglich.\nPreise inklusive Material und Entsorgung. Zusätzliche Arbeiten werden vor Beginn separat angeboten.',
      items: [
        { description: 'Baustellenvorbereitung und Aushub', quantity: 1, price: 3200 },
        { description: 'Betonfundament (m²)', quantity: 28, price: 145 },
        { description: 'Holzrahmenbau und Dämmung (m²)', quantity: 28, price: 310 },
        { description: 'Dacharbeiten mit Dachfenster', quantity: 1, price: 5400 },
        { description: 'Elektroinstallation', quantity: 1, price: 2850 },
        { description: 'Innenausbau und Malerarbeiten (m²)', quantity: 28, price: 95 },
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
      issueDate: '20. Juni 2026',
      dueDate: '4. Juli 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emily Carter und James Wood\n7 Orchard Road\nLakeview, CA 90000',
      notes:
        'Hochzeit vom 13. Juni 2026. Ihre Online-Galerie bleibt 12 Monate abrufbar.\nMit herzlichen Wünschen für Ihr gemeinsames Leben!',
      items: [
        { description: 'Ganztägige Hochzeitsbegleitung (10 Stunden)', quantity: 1, price: 2400 },
        { description: 'Zweite Fotografin', quantity: 1, price: 600 },
        { description: 'Bearbeitete Online-Galerie (500+ Fotos)', quantity: 1, price: 0 },
        { description: 'Fotoalbum mit Leineneinband, 30 Seiten', quantity: 1, price: 480 },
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
      issueDate: '1. Juni 2026',
      dueDate: '1. Juli 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Lakeside Dental Clinic\nz. Hd. Praxismanagement\n120 Lake Road\nMadison, WI 53000',
      notes:
        'Leistungszeitraum: Juni 2026. Support-Zeiten: Montag bis Freitag, 8:00 bis 18:00 Uhr.\nZahlung per Lastschrift zum Fälligkeitsdatum.',
      items: [
        { description: 'Betreuter IT-Support (pro Gerät)', quantity: 25, price: 32 },
        { description: 'Office-Softwarelizenzen (pro Nutzer)', quantity: 18, price: 12.5 },
        { description: 'Cloud-Backup-Speicher (pro TB)', quantity: 2, price: 45 },
        { description: 'Einsatz vor Ort – Netzwerk-Upgrade (Std.)', quantity: 3, price: 95 },
        { description: 'Firewall-Sicherheitsabonnement', quantity: 1, price: 60 },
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
      issueDate: '30. April 2026',
      dueDate: '30. Mai 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Granite Ridge Manufacturing\nz. Hd. Rechtsabteilung\n400 Example Parkway\nChicago, IL 60000',
      notes:
        'Mandat: Neuverhandlung des Lieferantenvertrags (Az. GR-2026-07).\nDetaillierte Zeitnachweise auf Anfrage.',
      items: [
        { description: 'Vertragsprüfung und Änderungsentwürfe (Std.)', quantity: 7.5, price: 280 },
        { description: 'Verhandlungstermine (Std.)', quantity: 4, price: 280 },
        { description: 'Rechtsgutachten', quantity: 1, price: 950 },
        { description: 'Einreichungs- und Kurierkosten', quantity: 1, price: 64.5 },
      ],
    },
  },
  'invoice-wholesale': {
    title: 'Greenleaf Wholesale',
    subtitle:
      '88 Example Boulevard, Riverton, OR 97000 | trade@example.com | +1 555 0102 | Händlerkonto TA-2201',
    body: '',
    invoice: {
      number: 'GW-77814',
      currency: 'EUR',
      issueDate: '5. Mai 2026',
      dueDate: '4. Juni 2026',
      taxRate: 0,
      discount: 10,
      billTo: 'Oakline Home Store\nz. Hd. Einkauf\n75 Industrial Way\nLakeview, CA 90000',
      notes:
        'Händlerrabatt von 10 % angewendet. Lieferung per Palette innerhalb von 5 Werktagen.\nWiederverkäuferbescheinigung liegt vor: keine Umsatzsteuer berechnet.',
      items: [
        { description: 'Steinzeug-Speiseteller, 6er-Set (Art.-Nr. SW-206)', quantity: 40, price: 42 },
        { description: 'Leinentischdecke 140 x 240 cm (Art.-Nr. LN-240)', quantity: 60, price: 28.5 },
        { description: 'Glaskaraffe 1 Liter (Art.-Nr. GC-100)', quantity: 120, price: 9.8 },
        { description: 'Bambus-Besteckset (Art.-Nr. BC-024)', quantity: 80, price: 15.25 },
        { description: 'Palettenlieferung', quantity: 2, price: 95 },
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
      issueDate: '15. Oktober 2026',
      dueDate: '29. Oktober 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emma und Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        'Es war uns eine Freude, Ihr Zuhause gemeinsam mit Ihnen zu gestalten.\nZahlung per Überweisung an Example Bank, Konto 000-112233-4.',
      items: [
        { description: 'Einrichtungskonzept und Moodboards', quantity: 1, price: 2800 },
        { description: 'Beschaffung von Möbeln und Beleuchtung (Honorar)', quantity: 1, price: 1900 },
        { description: 'Projektleitung (Std.)', quantity: 22, price: 85 },
        { description: 'Styling-Tag mit Accessoires', quantity: 1, price: 750 },
      ],
    },
  },
};

// The ATS-safe resume (Resume Builder) shows the classic one-column sample: same content, plainer design.
samples['resume-ats'] = samples['resume-classic'];

export default samples;
