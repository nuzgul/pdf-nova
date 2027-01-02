/**
 * Extra search words per tool slug, for the tool finder only (never shown to visitors). All six site languages
 * are mixed in one lower-case string; matching ignores accents and case (see tool-search.ts).
 * Only words for what the tool really does: no feature the tool does not have.
 */
export const SEARCH_SYNONYMS: Record<string, string> = {
  'pdf-editor':
    'modify change markup | modifier changer retoucher | modificar cambiar retocar | ändern bearbeiten anpassen | modificare cambiare ritoccare | تعديل تغيير تحرير',
  'edit-pdf':
    'change text fix typo modify paragraph rewrite | modifier texte corriger faute changer paragraphe | cambiar texto corregir errata modificar párrafo | text ändern korrigieren tippfehler absatz | cambiare testo correggere refuso paragrafo | تعديل نص تصحيح خطأ تغيير فقرة',
  'annotate-pdf':
    'highlight comment draw note markup sticky arrow | surligner commenter dessiner noter flèche | resaltar comentar dibujar nota flecha | markieren kommentieren zeichnen notiz pfeil | evidenziare commentare disegnare nota freccia | تمييز تعليق رسم ملاحظة سهم',
  'fill-pdf-form':
    'fill in form complete form checkbox type into fields | remplir formulaire compléter cocher saisir | rellenar formulario completar casilla | ausfüllen formular ausfüllbar kästchen | compilare modulo completare casella | تعبئة نموذج ملء استمارة',
  'add-page-numbers':
    'number pages pagination page count numbering | numéroter pagination numérotation | numerar páginas paginación numeración | seitenzahlen nummerieren paginierung | numerare pagine paginazione numerazione | ترقيم الصفحات أرقام الصفحات',
  'add-header-footer':
    'letterhead date footer top bottom text logo | en-tête pied de page logo date | encabezado pie de página logotipo fecha | kopfzeile fußzeile logo datum | intestazione piè di pagina logo data | رأس الصفحة تذييل شعار تاريخ',
  'merge-pdf':
    'combine join concatenate assemble put together append | combiner assembler joindre regrouper réunir fusionner | unir combinar juntar fusionar | zusammenfügen verbinden zusammenführen | unire combinare accorpare | دمج ضم جمع توحيد',
  'split-pdf':
    'divide separate cut break up one page per file | diviser séparer couper découper | dividir separar cortar partir | teilen trennen aufteilen schneiden | dividere separare tagliare | تقسيم فصل تجزئة قص',
  'organize-pdf':
    'reorder rearrange sort pages move pages thumbnails | réorganiser trier déplacer pages miniatures | reordenar ordenar mover páginas miniaturas | umsortieren sortieren verschieben seiten miniaturen | riordinare ordinare spostare pagine miniature | ترتيب إعادة ترتيب نقل صفحات',
  'rotate-pdf':
    'turn flip sideways upside down landscape portrait | pivoter tourner retourner paysage portrait | girar voltear horizontal vertical | drehen wenden hochformat querformat | ruotare girare capovolgere orizzontale verticale | تدوير قلب لف',
  'delete-pdf-pages':
    'remove pages erase drop discard cut out pages | supprimer enlever retirer effacer pages | eliminar quitar borrar páginas | löschen entfernen seiten streichen | eliminare rimuovere cancellare pagine | حذف إزالة مسح صفحات',
  'extract-pdf-pages':
    'pull out take out select pages save some pages new pdf | extraire isoler sélectionner garder pages | extraer sacar seleccionar páginas | herausziehen auswählen extrahieren seiten | estrarre selezionare isolare pagine | استخراج صفحات اختيار فصل صفحات',
  'remove-blank-pages':
    'delete empty pages blank sheets duplex scan clean up | supprimer pages vides feuilles blanches nettoyer | eliminar páginas vacías hojas en blanco limpiar | leere seiten löschen leerseiten entfernen | eliminare pagine vuote fogli bianchi pulire | حذف صفحات فارغة صفحات بيضاء',
  'compress-pdf':
    'shrink reduce size smaller lighter optimize file size email | réduire taille alléger optimiser poids | reducir tamaño comprimir aligerar optimizar peso | verkleinern komprimieren dateigröße reduzieren optimieren | ridurre dimensione alleggerire ottimizzare peso | ضغط تقليل الحجم تصغير حجم الملف',
  'crop-pdf':
    'trim cut margins white space borders | rogner couper marges bordures | recortar cortar márgenes bordes | beschneiden zuschneiden ränder | ritagliare tagliare margini bordi | قص اقتطاع هوامش حواف',
  'resize-pdf':
    'page size a4 letter legal change format paper size | changer format taille de page papier | cambiar tamaño formato papel | seitengröße format papier ändern | cambiare formato dimensione pagina carta | تغيير حجم الصفحة مقاس الورق',
  'pdf-to-word':
    'docx doc convert to word editable text export | docx convertir en word éditable exporter | docx convertir a word editable exportar | docx in word umwandeln bearbeitbar exportieren | docx convertire in word modificabile esportare | docx تحويل إلى وورد قابل للتعديل تصدير',
  'word-to-pdf':
    'docx doc word document save as pdf print to pdf | docx document word enregistrer en pdf | docx documento word guardar como pdf | docx word dokument als pdf speichern | docx documento word salvare come pdf | docx مستند وورد حفظ كـ بي دي اف',
  'pdf-to-jpg':
    'jpeg jpg image picture photo convert to image screenshot | jpeg image photo convertir en image | jpeg imagen foto convertir en imagen | jpeg bild foto in bild umwandeln | jpeg immagine foto convertire in immagine | jpeg صورة تحويل إلى صورة',
  'pdf-to-png':
    'png image picture lossless convert to image transparent | png image convertir en image sans perte | png imagen convertir en imagen sin pérdida | png bild in bild umwandeln verlustfrei | png immagine convertire in immagine senza perdita | png صورة تحويل إلى صورة',
  'image-to-pdf':
    'jpg jpeg png webp photo picture combine images into pdf | jpg jpeg png webp photo image convertir images en pdf | jpg jpeg png webp foto imagen convertir imágenes en pdf | jpg jpeg png webp foto bild bilder in pdf umwandeln | jpg jpeg png webp foto immagine convertire immagini in pdf | jpg jpeg png webp صورة تحويل الصور إلى',
  'pdf-to-excel':
    'xlsx xls spreadsheet table convert to excel data | xlsx tableur tableau convertir en excel données | xlsx hoja de cálculo tabla convertir a excel datos | xlsx tabelle tabellenkalkulation in excel umwandeln daten | xlsx foglio di calcolo tabella convertire in excel dati | xlsx جدول جداول بيانات تحويل إلى إكسل',
  'excel-to-pdf':
    'xlsx xls spreadsheet sheet workbook save as pdf print | xlsx tableur feuille classeur enregistrer en pdf | xlsx hoja de cálculo libro guardar como pdf | xlsx tabelle arbeitsmappe als pdf speichern | xlsx foglio di calcolo cartella salvare come pdf | xlsx جدول ورقة عمل حفظ كـ',
  'pdf-to-powerpoint':
    'pptx ppt slides presentation convert to slides deck | pptx diapositives présentation convertir en diaporama | pptx diapositivas presentación convertir a diapositivas | pptx folien präsentation in folien umwandeln | pptx diapositive presentazione convertire in diapositive | pptx شرائح عرض تقديمي تحويل إلى بوربوينت',
  'powerpoint-to-pdf':
    'pptx ppt slides presentation deck save as pdf | pptx diapositives présentation diaporama enregistrer en pdf | pptx diapositivas presentación guardar como pdf | pptx folien präsentation als pdf speichern | pptx diapositive presentazione salvare come pdf | pptx شرائح عرض تقديمي حفظ كـ',
  'html-to-pdf':
    'html htm web page website save as pdf print | html page web site enregistrer en pdf | html página web sitio guardar como pdf | html webseite website als pdf speichern | html pagina web sito salvare come pdf | html صفحة ويب موقع حفظ كـ',
  'pdf-to-text':
    'txt plain text markdown md copy text extract words | txt texte brut copier extraire texte | txt texto plano copiar extraer texto | txt klartext kopieren text auslesen | txt testo semplice copiare estrarre testo | txt نص عادي نسخ النص استخراج نص',
  'extract-pdf-images':
    'save pictures photos graphics pull out images jpg png | enregistrer images photos récupérer extraire images | guardar imágenes fotos sacar extraer imágenes | bilder speichern fotos herausziehen extrahieren | salvare immagini foto estrarre immagini | حفظ الصور استخراج الصور صور من',
  'pdf-to-csv':
    'csv table statement receipt spreadsheet data extract | csv tableau relevé reçu données extraire | csv tabla extracto recibo datos extraer | csv tabelle kontoauszug beleg daten extrahieren | csv tabella estratto conto ricevuta dati estrarre | csv جدول كشف حساب إيصال بيانات استخراج',
  'read-pdf-aloud':
    'listen text to speech tts voice narrate audio speak | écouter synthèse vocale voix lire à voix haute audio | escuchar texto a voz voz narrar audio | vorlesen anhören sprachausgabe stimme audio | ascoltare sintesi vocale voce leggere ad alta voce audio | استماع قراءة بصوت عال صوت نطق',
  'pdf-to-pdfa':
    'archive archival long term pdf/a convert archiving | archiver archivage long terme conversion | archivar archivo largo plazo convertir | archivieren archivierung langzeit umwandeln | archiviare archiviazione lungo termine convertire | أرشفة حفظ طويل الأمد تحويل',
  'ocr-pdf':
    'scanned recognize text read scan image to text | numérisé reconnaître texte lire scan image en texte | escaneado reconocer texto leer escaneo imagen a texto | gescannt texterkennung scan bild in text | scansionato riconoscere testo leggere scansione immagine in testo | ممسوح ضوئيا التعرف على النص قراءة صورة إلى نص',
  'searchable-pdf':
    'scanned selectable copyable text layer find words make searchable | numérisé sélectionnable copiable couche de texte rechercher | escaneado seleccionable copiable capa de texto buscar | gescannt durchsuchbar kopierbar textebene suchen | scansionato selezionabile copiabile livello di testo cercare | ممسوح ضوئيا قابل للبحث قابل للنسخ طبقة نص بحث',
  'scan-to-pdf':
    'camera photo document scanner scan paper phone straighten | appareil photo scanner numériser papier téléphone redresser | cámara foto escáner escanear papel teléfono enderezar | kamera foto scanner einscannen papier handy begradigen | fotocamera foto scanner scansionare carta telefono raddrizzare | كاميرا صورة ماسح ضوئي مسح ورق هاتف',
  'create-pdf':
    'new blank page invoice resume cv letter report template make | nouveau page vierge facture cv lettre rapport modèle créer | nuevo página en blanco factura currículum carta informe plantilla crear | neu leere seite rechnung lebenslauf brief bericht vorlage erstellen | nuovo pagina vuota fattura curriculum lettera rapporto modello creare | جديد صفحة فارغة فاتورة سيرة ذاتية رسالة تقرير قالب إنشاء',
  'resume-builder':
    'cv resume curriculum vitae builder maker ats score checker rate review job application | cv curriculum créer score ats analyser candidature | cv currículum crear puntuación ats analizar candidatura | lebenslauf erstellen ats bewerbung prüfen bewertung | cv curriculum creare punteggio ats analizzare candidatura | سيرة ذاتية إنشاء تقييم ats طلب وظيفة',
  'invoice-generator':
    'invoice bill quote estimate receipt vat tax sales tax gst generator signature stamp | facture devis tva taxe générateur signature tampon cachet | factura presupuesto iva impuesto generador firma sello | rechnung angebot mehrwertsteuer mwst ust generator unterschrift stempel | fattura preventivo iva imposta generatore firma timbro | فاتورة عرض سعر ضريبة القيمة المضافة مولد توقيع ختم',
  'sign-pdf':
    'signature sign esign e-sign initials autograph draw type upload signature | signature signer parapher manuscrite dessiner | firma firmar rubricar manuscrita dibujar | unterschrift unterschreiben signatur zeichnen | firma firmare siglare autografa disegnare | توقيع إمضاء رسم توقيع',
  'pdf-form-builder':
    'create form fillable fields checkbox dropdown text field make interactive | créer formulaire remplissable champs case à cocher liste déroulante | crear formulario rellenable campos casilla lista desplegable | formular erstellen ausfüllbar felder kontrollkästchen dropdown | creare modulo compilabile campi casella elenco a discesa | إنشاء نموذج حقول قابلة للتعبئة مربع اختيار قائمة منسدلة',
  'protect-pdf':
    'password encrypt lock secure restrict printing copying | mot de passe chiffrer verrouiller sécuriser restreindre | contraseña cifrar bloquear proteger restringir | passwort verschlüsseln sperren sichern beschränken | password crittografare bloccare proteggere limitare | كلمة مرور تشفير قفل تأمين تقييد',
  'unlock-pdf':
    'remove password decrypt open restrictions unprotect | enlever mot de passe déchiffrer ouvrir restrictions déprotéger | quitar contraseña descifrar abrir restricciones desproteger | passwort entfernen entschlüsseln öffnen beschränkungen aufheben | rimuovere password decifrare aprire restrizioni sproteggere | إزالة كلمة المرور فك التشفير فتح القيود',
  'redact-pdf':
    'black out censor hide sensitive blackout erase text permanently | noircir censurer masquer confidentiel caviarder | tachar censurar ocultar confidencial ennegrecer | schwärzen zensieren verbergen vertraulich | oscurare censurare nascondere riservato annerire | حجب إخفاء طمس معلومات حساسة',
  'remove-pdf-metadata':
    'strip clean author properties info anonymize scrub hidden data | effacer nettoyer auteur propriétés infos anonymiser | borrar limpiar autor propiedades información anonimizar | entfernen bereinigen autor eigenschaften infos anonymisieren | cancellare pulire autore proprietà informazioni anonimizzare | مسح تنظيف المؤلف خصائص معلومات إخفاء الهوية',
  'watermark-pdf':
    'stamp confidential draft logo overlay text across pages | tampon confidentiel brouillon logo superposer texte | sello confidencial borrador logotipo superponer texto | stempel vertraulich entwurf logo überlagern text | timbro riservato bozza logo sovrapporre testo | ختم سري مسودة شعار علامة مائية نص',
  'repair-pdf':
    'fix broken damaged corrupted recover cannot open restore | réparer cassé endommagé corrompu récupérer impossible à ouvrir | arreglar roto dañado corrupto recuperar no abre | reparieren kaputt beschädigt korrupt wiederherstellen lässt sich nicht öffnen | riparare rotto danneggiato corrotto recuperare non si apre | إصلاح تالف معطوب استرجاع لا يفتح',
  'ask-pdf':
    'chat question answer talk to document ai assistant citations | discuter question réponse parler au document assistant ia citations | chatear pregunta respuesta hablar con documento asistente ia citas | chat frage antwort mit dokument sprechen ki assistent zitate | chattare domanda risposta parlare con documento assistente ia citazioni | دردشة سؤال جواب محادثة مع المستند مساعد ذكاء اصطناعي',
  'ask-multiple-pdfs':
    'chat several documents many files cross search question ai | discuter plusieurs documents plusieurs fichiers question ia | chatear varios documentos varios archivos pregunta ia | chat mehrere dokumente mehrere dateien frage ki | chattare più documenti più file domanda ia | دردشة عدة مستندات عدة ملفات سؤال ذكاء اصطناعي',
  'summarize-pdf':
    'summary overview key points tldr digest shorten abstract | résumé aperçu points clés synthèse abrégé | resumen vista general puntos clave síntesis abreviar | zusammenfassung überblick kernpunkte kurzfassung | riassunto panoramica punti chiave sintesi abbreviare | ملخص نظرة عامة نقاط رئيسية اختصار',
  'translate-pdf':
    'translation language convert language side by side foreign | traduction langue convertir la langue côte à côte étranger | traducción idioma convertir idioma lado a lado extranjero | übersetzung sprache sprache umwandeln nebeneinander fremdsprache | traduzione lingua convertire lingua affiancato straniero | ترجمة لغة تحويل اللغة جنبا إلى جنب أجنبي',
  'pdf-study-guide':
    'study revision flashcards quiz questions exam learn concepts definitions | étude révision fiches quiz questions examen apprendre définitions | estudio repaso tarjetas cuestionario preguntas examen aprender definiciones | lernen wiederholung karteikarten quiz fragen prüfung definitionen | studio ripasso schede quiz domande esame imparare definizioni | دراسة مراجعة بطاقات اختبار أسئلة امتحان تعلم تعريفات',
  'compare-pdf':
    'diff differences changes versions two files side by side compare | différences changements versions deux fichiers côte à côte | diferencias cambios versiones dos archivos lado a lado | unterschiede änderungen versionen zwei dateien nebeneinander | differenze modifiche versioni due file affiancati | فروقات اختلافات تغييرات نسخ ملفين جنبا إلى جنب',
};
