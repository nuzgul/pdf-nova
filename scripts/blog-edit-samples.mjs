// Fictional documents for the text-editing guides (scripts/blog-screenshots.mjs): a contract with a typo, an
// invoice, a quote, a CV and a menu, written in the guide's language (Arabic guides use the English documents).
// Fonts are OFL faces from public/fonts/library, embedded as subsets like real exported PDFs. Every builder
// returns the file and `spot(text)`: the page point (x, y from the top) in the middle of the line holding `text`.
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, rgb } from 'pdf-lib';
import sharp from 'sharp';

const font = (dir, file) => readFileSync(`public/fonts/library/${dir}/${file}.woff`);
const FACES = {
  lora: font('lora', 'lora-400-normal'),
  loraBold: font('lora', 'lora-700-normal'),
  sans: font('open-sans', 'open-sans-400-normal'),
  sansBold: font('open-sans', 'open-sans-700-normal'),
  carlito: font('carlito', 'carlito-latin-400-normal'),
  carlitoBold: font('carlito', 'carlito-latin-700-normal'),
};
const W = 595;
const H = 842;
const INK = rgb(0.13, 0.13, 0.15);
const MUTED = rgb(0.38, 0.38, 0.42);
const ACCENT = rgb(0.11, 0.2, 0.36);

/** A one-page writer that remembers where each line went. */
async function sheet(title, faces) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(title);
  const fonts = {};
  for (const name of faces) fonts[name] = await doc.embedFont(FACES[name], { subset: true });
  const page = doc.addPage([W, H]);
  const lines = [];
  const text = (s, x, y, size, face, color = INK, align = 'left') => {
    const missing = [...s].filter((ch) => !fonts[face].getCharacterSet().includes(ch.codePointAt(0)));
    if (missing.length) throw new Error(`${face} lacks ${missing.join(' ')} in "${s}"`);
    const width = fonts[face].widthOfTextAtSize(s, size);
    const left = align === 'right' ? x - width : x;
    page.drawText(s, { x: left, y, size, font: fonts[face], color });
    lines.push({ s, x: left, y, size, width });
  };
  /** Wrapped paragraph; returns the y below it. */
  const para = (s, x, y, size, face, max, lead = size * 1.45) => {
    let line = '';
    for (const word of s.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && fonts[face].widthOfTextAtSize(next, size) > max) {
        text(line, x, y, size, face);
        y -= lead;
        line = word;
      } else line = next;
    }
    text(line, x, y, size, face);
    return y - lead;
  };
  const done = async (name) => ({
    file: { name, mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) },
    spot(target) {
      const l = lines.find((l) => l.s.includes(target));
      if (!l) throw new Error(`"${target}" is not on the sample page`);
      const share = (l.s.indexOf(target) + target.length / 2) / l.s.length;
      const w = (l.width * target.length) / l.s.length;
      return { x: l.x + l.width * share, y: H - l.y - l.size * 0.35, w, h: l.size };
    },
  });
  return { page, fonts, text, para, done };
}

// ─── Contract with one typo ─────────────────────────────────────────────────────────────────────────────────────

const CONTRACT = {
  en: {
    file: 'Service agreement.pdf',
    title: 'Service agreement',
    parties: 'Between Bluefield Design Ltd (the Designer) and Harbour Bakery (the Client)',
    clauses: [
      [
        '1. Scope',
        'The Designer creates a logo, business cards and a website banner for the Client, as described in quote Q-2026-031.',
      ],
      [
        '2. Delivery',
        'The Designer delivers the final files within 10 working days after the Client approves the first draft.',
      ],
      ['3. Payment', 'The Client pays each invoice within 30 days of recieving it, by bank transfer.'],
      [
        '4. Revisions',
        'Two rounds of changes are included. Further changes are quoted separately before any work starts.',
      ],
    ],
    signed: 'Signed in Bristol on 6 November 2026',
    typo: ['recieving', 'receiving'],
  },
  fr: {
    file: 'Contrat de prestation.pdf',
    title: 'Contrat de prestation',
    parties: 'Entre l’Atelier Bleu Clair (le Prestataire) et la Boulangerie du Port (le Client)',
    clauses: [
      [
        '1. Objet',
        'Le Prestataire crée un logo, des cartes de visite et une bannière web pour le Client, selon le devis D-2026-031.',
      ],
      [
        '2. Livraison',
        'Le Prestataire livre les fichiers définitifs sous 10 jours ouvrés aprés validation de la première maquette.',
      ],
      ['3. Paiement', 'Le Client règle chaque facture sous 30 jours à réception, par virement bancaire.'],
      [
        '4. Modifications',
        'Deux séries de corrections sont incluses. Toute autre modification fait l’objet d’un devis préalable.',
      ],
    ],
    signed: 'Fait à Bordeaux, le 6 novembre 2026',
    typo: ['aprés', 'après'],
  },
  es: {
    file: 'Contrato de servicios.pdf',
    title: 'Contrato de prestación de servicios',
    parties: 'Entre Estudio Azul Claro (el Diseñador) y Panadería del Puerto (el Cliente)',
    clauses: [
      [
        '1. Objeto',
        'El Diseñador crea un logotipo, tarjetas de visita y un banner web para el Cliente, según el presupuesto P-2026-031.',
      ],
      [
        '2. Entrega',
        'El Diseñador entrega los archivos finales en un plazo de 10 días hábiles tras la aprobación del primer boceto.',
      ],
      [
        '3. Pago',
        'El Cliente abona cada factura en un plazo de 30 días desde su recepcion, mediante transferencia bancaria.',
      ],
      [
        '4. Cambios',
        'Se incluyen dos rondas de correcciones. Cualquier otro cambio se presupuesta antes de empezar.',
      ],
    ],
    signed: 'Firmado en Valencia, el 6 de noviembre de 2026',
    typo: ['recepcion', 'recepción'],
  },
  de: {
    file: 'Dienstleistungsvertrag.pdf',
    title: 'Dienstleistungsvertrag',
    parties: 'Zwischen Studio Hellblau (Auftragnehmer) und Bäckerei am Hafen (Auftraggeber)',
    clauses: [
      [
        '1. Gegenstand',
        'Der Auftragnehmer gestaltet ein Logo, Visitenkarten und ein Webbanner für den Auftraggeber gemäß Angebot A-2026-031.',
      ],
      [
        '2. Lieferung',
        'Die finalen Dateien werden innerhalb von 10 Werktagen nach Freigabe des ersten Entwurfs geliefert.',
      ],
      [
        '3. Zahlung',
        'Der Auftraggeber bezahlt jede Rechnug innerhalb von 30 Tagen nach Erhalt per Überweisung.',
      ],
      [
        '4. Änderungen',
        'Zwei Korrekturrunden sind enthalten. Weitere Änderungen werden vorab gesondert angeboten.',
      ],
    ],
    signed: 'Hamburg, den 6. November 2026',
    typo: ['Rechnug', 'Rechnung'],
  },
  it: {
    file: 'Contratto di servizio.pdf',
    title: 'Contratto di servizio',
    parties: 'Tra Studio Azzurro Chiaro (il Fornitore) e Panificio del Porto (il Cliente)',
    clauses: [
      [
        '1. Oggetto',
        'Il Fornitore realizza un logo, biglietti da visita e un banner web per il Cliente, come da preventivo P-2026-031.',
      ],
      [
        '2. Consegna',
        'Il Fornitore consegna i file definitivi entro 10 giorni lavorativi dall’approvazione della prima bozza.',
      ],
      [
        '3. Pagamento',
        'Il Cliente paga ogni fatura entro 30 giorni dal ricevimento, tramite bonifico bancario.',
      ],
      [
        '4. Modifiche',
        'Sono incluse due serie di correzioni. Ulteriori modifiche vengono preventivate prima di iniziare.',
      ],
    ],
    signed: 'Torino, 6 novembre 2026',
    typo: ['fatura', 'fattura'],
  },
};

async function contract(lang) {
  const c = CONTRACT[lang] ?? CONTRACT.en;
  const s = await sheet(c.title, ['lora', 'loraBold']);
  s.text(c.title, 60, 760, 22, 'loraBold', ACCENT);
  let y = s.para(c.parties, 60, 728, 11, 'lora', 475) - 12;
  for (const [head, body] of c.clauses) {
    s.text(head, 60, y, 12.5, 'loraBold');
    y = s.para(body, 60, y - 19, 11, 'lora', 475) - 14;
  }
  s.text(c.signed, 60, y - 10, 11, 'lora', MUTED);
  return { ...(await s.done(c.file)), edit: c.typo };
}

// ─── Invoice and quote ──────────────────────────────────────────────────────────────────────────────────────────

const ROWS = (logo, cards, banner, money) => [
  [logo, '1', money(900), money(900)],
  [cards, '1', money(120), money(120)],
  [banner, '2', money(75), money(150)],
];
const gbp = (n) => `£${n.toLocaleString('en-GB', { minimumFractionDigits: 2 })}`;
/** Euro amounts written the way each country writes them (plain spaces, no narrow no-break space). */
const eur = (sep) => (n) =>
  `${n
    .toFixed(2)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, sep)} €`;

const INVOICE = {
  en: {
    file: ['Invoice INV-2026-0147.pdf', 'Quote Q-2026-031.pdf'],
    title: ['INVOICE', 'QUOTE'],
    seller: ['Bluefield Design Ltd', '12 Harbour Street, Bristol'],
    meta: [
      [
        ['Invoice no.', 'INV-2026-0147'],
        ['Invoice date', '6 November 2026'],
        ['Due date', '6 December 2026'],
      ],
      [
        ['Quote no.', 'Q-2026-031'],
        ['Date', '2 November 2026'],
        ['Valid until', '2 December 2026'],
      ],
    ],
    to: ['Bill to', 'Harbour Bakery', '3 Quay Road, Bristol'],
    head: ['Description', 'Qty', 'Unit price', 'Amount'],
    rows: ROWS('Logo design', 'Business cards (500)', 'Website banner', gbp),
    totals: [
      ['Subtotal', gbp(1170)],
      ['VAT 20%', gbp(234)],
      ['Total due', gbp(1404)],
    ],
    note: ['Payment by bank transfer. Thank you for your business.', 'This quote is valid for 30 days.'],
    edit: [
      ['6 December 2026', '20 December 2026'],
      [gbp(900), gbp(950)],
    ],
  },
  fr: {
    file: ['Facture FA-2026-0147.pdf', 'Devis D-2026-031.pdf'],
    title: ['FACTURE', 'DEVIS'],
    seller: ['Atelier Bleu Clair', '12 rue des Lilas, 33000 Bordeaux'],
    meta: [
      [
        ['Facture n°', 'FA-2026-0147'],
        ['Date de facture', '6 novembre 2026'],
        ['Échéance', '6 décembre 2026'],
      ],
      [
        ['Devis n°', 'D-2026-031'],
        ['Date', '2 novembre 2026'],
        ['Valable jusqu’au', '2 décembre 2026'],
      ],
    ],
    to: ['Facturé à', 'Boulangerie du Port', '3 rue du Port, 33000 Bordeaux'],
    head: ['Désignation', 'Qté', 'Prix unitaire HT', 'Montant HT'],
    rows: ROWS('Création de logo', 'Cartes de visite (500)', 'Bannière web', eur(' ')),
    totals: [
      ['Total HT', eur(' ')(1170)],
      ['TVA 20 %', eur(' ')(234)],
      ['Total TTC', eur(' ')(1404)],
    ],
    note: ['Paiement par virement bancaire. Merci de votre confiance.', 'Devis valable 30 jours.'],
    edit: [
      ['6 décembre 2026', '20 décembre 2026'],
      [eur(' ')(900), eur(' ')(950)],
    ],
  },
  es: {
    file: ['Factura F-2026-0147.pdf', 'Presupuesto P-2026-031.pdf'],
    title: ['FACTURA', 'PRESUPUESTO'],
    seller: ['Estudio Azul Claro', 'Calle Mayor 12, 46001 Valencia'],
    meta: [
      [
        ['N.º de factura', 'F-2026-0147'],
        ['Fecha de factura', '6 de noviembre de 2026'],
        ['Vencimiento', '6 de diciembre de 2026'],
      ],
      [
        ['N.º de presupuesto', 'P-2026-031'],
        ['Fecha', '2 de noviembre de 2026'],
        ['Válido hasta', '2 de diciembre de 2026'],
      ],
    ],
    to: ['Facturar a', 'Panadería del Puerto', 'Calle del Puerto 3, 46001 Valencia'],
    head: ['Concepto', 'Cant.', 'Precio unitario', 'Importe'],
    rows: ROWS('Diseño de logotipo', 'Tarjetas de visita (500)', 'Banner web', eur('.')),
    totals: [
      ['Base imponible', eur('.')(1170)],
      ['IVA 21 %', eur('.')(245.7)],
      ['Total', eur('.')(1415.7)],
    ],
    note: [
      'Pago por transferencia bancaria. Gracias por su confianza.',
      'Presupuesto válido durante 30 días.',
    ],
    edit: [
      ['6 de diciembre de 2026', '20 de diciembre de 2026'],
      [eur('.')(900), eur('.')(950)],
    ],
  },
  de: {
    file: ['Rechnung RE-2026-0147.pdf', 'Angebot A-2026-031.pdf'],
    title: ['RECHNUNG', 'ANGEBOT'],
    seller: ['Studio Hellblau', 'Hafenstraße 12, 20457 Hamburg'],
    meta: [
      [
        ['Rechnungsnr.', 'RE-2026-0147'],
        ['Rechnungsdatum', '6. November 2026'],
        ['Fällig am', '6. Dezember 2026'],
      ],
      [
        ['Angebotsnr.', 'A-2026-031'],
        ['Datum', '2. November 2026'],
        ['Gültig bis', '2. Dezember 2026'],
      ],
    ],
    to: ['Rechnung an', 'Bäckerei am Hafen', 'Kaiweg 3, 20457 Hamburg'],
    head: ['Beschreibung', 'Menge', 'Einzelpreis', 'Betrag'],
    rows: ROWS('Logo-Gestaltung', 'Visitenkarten (500)', 'Webbanner', eur('.')),
    totals: [
      ['Nettobetrag', eur('.')(1170)],
      ['USt. 19 %', eur('.')(222.3)],
      ['Gesamtbetrag', eur('.')(1392.3)],
    ],
    note: ['Zahlbar per Überweisung. Vielen Dank für Ihren Auftrag.', 'Dieses Angebot gilt 30 Tage.'],
    edit: [
      ['6. Dezember 2026', '20. Dezember 2026'],
      [eur('.')(900), eur('.')(950)],
    ],
  },
  it: {
    file: ['Fattura FT-2026-0147.pdf', 'Preventivo P-2026-031.pdf'],
    title: ['FATTURA', 'PREVENTIVO'],
    seller: ['Studio Azzurro Chiaro', 'Via del Porto 12, 10121 Torino'],
    meta: [
      [
        ['Fattura n.', 'FT-2026-0147'],
        ['Data fattura', '6 novembre 2026'],
        ['Scadenza', '6 dicembre 2026'],
      ],
      [
        ['Preventivo n.', 'P-2026-031'],
        ['Data', '2 novembre 2026'],
        ['Valido fino al', '2 dicembre 2026'],
      ],
    ],
    to: ['Intestata a', 'Panificio del Porto', 'Via Roma 3, 10121 Torino'],
    head: ['Descrizione', 'Q.tà', 'Prezzo unitario', 'Importo'],
    rows: ROWS('Progettazione logo', 'Biglietti da visita (500)', 'Banner web', eur('.')),
    totals: [
      ['Imponibile', eur('.')(1170)],
      ['IVA 22%', eur('.')(257.4)],
      ['Totale', eur('.')(1427.4)],
    ],
    note: ['Pagamento tramite bonifico bancario. Grazie per la fiducia.', 'Preventivo valido 30 giorni.'],
    edit: [
      ['6 dicembre 2026', '20 dicembre 2026'],
      [eur('.')(900), eur('.')(950)],
    ],
  },
};

/** kind 0 = invoice (edit: the due date), 1 = quote (edit: the first unit price). */
async function invoice(lang, kind = 0) {
  const v = INVOICE[lang] ?? INVOICE.en;
  const s = await sheet(v.file[kind].replace(/\.pdf$/, ''), ['sans', 'sansBold']);
  s.page.drawRectangle({ x: 0, y: 812, width: W, height: 30, color: ACCENT });
  s.text(v.title[kind], 50, 752, 26, 'sansBold', ACCENT);
  s.text(v.seller[0], 545, 762, 11, 'sansBold', INK, 'right');
  s.text(v.seller[1], 545, 746, 10, 'sans', MUTED, 'right');
  let y = 700;
  for (const [label, value] of v.meta[kind]) {
    s.text(label, 50, y, 10.5, 'sans', MUTED);
    s.text(value, 170, y, 10.5, 'sans');
    y -= 18;
  }
  s.text(v.to[0], 360, 700, 10.5, 'sans', MUTED);
  s.text(v.to[1], 360, 682, 10.5, 'sansBold');
  s.text(v.to[2], 360, 664, 10.5, 'sans');
  y = 600;
  s.page.drawRectangle({ x: 50, y: y - 7, width: 495, height: 24, color: rgb(0.93, 0.94, 0.96) });
  const cols = [
    [58, 'left'],
    [330, 'right'],
    [440, 'right'],
    [537, 'right'],
  ];
  v.head.forEach((h, i) => s.text(h, cols[i][0], y, 10, 'sansBold', INK, cols[i][1]));
  y -= 30;
  for (const row of v.rows) {
    row.forEach((cell, i) => s.text(cell, cols[i][0], y, 10.5, 'sans', INK, cols[i][1]));
    s.page.drawLine({
      start: { x: 50, y: y - 9 },
      end: { x: 545, y: y - 9 },
      thickness: 0.5,
      color: rgb(0.85, 0.86, 0.88),
    });
    y -= 26;
  }
  y -= 8;
  v.totals.forEach(([label, value], i) => {
    const last = i === v.totals.length - 1;
    s.text(label, 360, y, last ? 12 : 10.5, last ? 'sansBold' : 'sans');
    s.text(value, 537, y, last ? 12 : 10.5, last ? 'sansBold' : 'sans', INK, 'right');
    y -= last ? 0 : 20;
  });
  s.text(v.note[kind], 50, 120, 10, 'sans', MUTED);
  return { ...(await s.done(v.file[kind])), edit: v.edit[kind] };
}

// ─── CV ─────────────────────────────────────────────────────────────────────────────────────────────────────────

const CV = {
  en: {
    file: 'Alex Morgan CV.pdf',
    name: 'Alex Morgan',
    title: 'Marketing Coordinator',
    contact: 'alex.morgan@example.com  ·  +44 7700 900123  ·  Bristol',
    profile: [
      'Profile',
      'Marketing coordinator with five years of experience in small food and design businesses. I plan campaigns, write content and track the results.',
    ],
    experience: [
      'Experience',
      [
        [
          'Marketing Coordinator, Harbour Bakery',
          '2022 – present',
          [
            'Planned seasonal campaigns for three shops and an online store.',
            'Wrote the weekly newsletter and managed the social media accounts.',
          ],
        ],
        [
          'Marketing Assistant, Bluefield Design',
          '2019 – 2022',
          ['Prepared client presentations and product photos.', 'Organised two trade fair stands.'],
        ],
      ],
    ],
    education: ['Education', 'BA in Communication, Westbridge College', '2016 – 2019'],
    skills: ['Skills', 'Copywriting  ·  Email marketing  ·  Photo editing  ·  Web analytics  ·  French (B2)'],
    edit: ['Marketing Coordinator', 'Marketing Manager'],
  },
  fr: {
    file: 'CV Camille Laurent.pdf',
    name: 'Camille Laurent',
    title: 'Chargée de marketing',
    contact: 'camille.laurent@example.com  ·  06 39 98 12 34  ·  Bordeaux',
    profile: [
      'Profil',
      'Chargée de marketing avec cinq ans d’expérience dans l’alimentation et le design. Je prépare les campagnes, rédige les contenus et suis les résultats.',
    ],
    experience: [
      'Expérience',
      [
        [
          'Chargée de marketing, Boulangerie du Port',
          '2022 – aujourd’hui',
          [
            'Campagnes saisonnières pour trois boutiques et une boutique en ligne.',
            'Rédaction de la newsletter hebdomadaire et gestion des réseaux sociaux.',
          ],
        ],
        [
          'Assistante marketing, Atelier Bleu Clair',
          '2019 – 2022',
          [
            'Préparation des présentations clients et des photos produits.',
            'Organisation de deux stands sur des salons professionnels.',
          ],
        ],
      ],
    ],
    education: ['Formation', 'Licence Information-Communication, Université de Westbridge', '2016 – 2019'],
    skills: [
      'Compétences',
      'Rédaction  ·  Emailing  ·  Retouche photo  ·  Analyse d’audience  ·  Anglais (C1)',
    ],
    edit: ['Chargée de marketing', 'Responsable marketing'],
  },
  es: {
    file: 'CV Lucía Romero.pdf',
    name: 'Lucía Romero',
    title: 'Coordinadora de marketing',
    contact: 'lucia.romero@example.com  ·  +34 600 000 123  ·  Valencia',
    profile: [
      'Perfil',
      'Coordinadora de marketing con cinco años de experiencia en pequeñas empresas de alimentación y diseño. Planifico campañas, redacto contenidos y mido los resultados.',
    ],
    experience: [
      'Experiencia',
      [
        [
          'Coordinadora de marketing, Panadería del Puerto',
          '2022 – actualidad',
          [
            'Campañas de temporada para tres tiendas y una tienda en línea.',
            'Redacción del boletín semanal y gestión de las redes sociales.',
          ],
        ],
        [
          'Asistente de marketing, Estudio Azul Claro',
          '2019 – 2022',
          [
            'Presentaciones para clientes y fotos de producto.',
            'Organización de dos estands en ferias profesionales.',
          ],
        ],
      ],
    ],
    education: ['Formación', 'Grado en Comunicación, Escuela Westbridge', '2016 – 2019'],
    skills: [
      'Competencias',
      'Redacción  ·  Email marketing  ·  Retoque fotográfico  ·  Analítica web  ·  Inglés (C1)',
    ],
    edit: ['Coordinadora de marketing', 'Responsable de marketing'],
  },
  de: {
    file: 'Lebenslauf Jonas Becker.pdf',
    name: 'Jonas Becker',
    title: 'Marketing-Koordinator',
    contact: 'jonas.becker@example.com  ·  +49 151 0000 1234  ·  Hamburg',
    profile: [
      'Profil',
      'Marketing-Koordinator mit fünf Jahren Erfahrung in kleinen Unternehmen aus Lebensmittelhandel und Design. Ich plane Kampagnen, schreibe Inhalte und werte die Ergebnisse aus.',
    ],
    experience: [
      'Berufserfahrung',
      [
        [
          'Marketing-Koordinator, Bäckerei am Hafen',
          '2022 – heute',
          [
            'Saisonale Kampagnen für drei Filialen und einen Onlineshop.',
            'Wöchentlicher Newsletter und Betreuung der Social-Media-Kanäle.',
          ],
        ],
        [
          'Marketing-Assistent, Studio Hellblau',
          '2019 – 2022',
          ['Kundenpräsentationen und Produktfotos vorbereitet.', 'Zwei Messestände organisiert.'],
        ],
      ],
    ],
    education: ['Ausbildung', 'B.A. Kommunikation, Westbridge College', '2016 – 2019'],
    skills: [
      'Kenntnisse',
      'Texten  ·  E-Mail-Marketing  ·  Bildbearbeitung  ·  Webanalyse  ·  Englisch (C1)',
    ],
    edit: ['Marketing-Koordinator', 'Marketing-Manager'],
  },
  it: {
    file: 'CV Giulia Rossi.pdf',
    name: 'Giulia Rossi',
    title: 'Coordinatrice marketing',
    contact: 'giulia.rossi@example.com  ·  +39 300 000 1234  ·  Torino',
    profile: [
      'Profilo',
      'Coordinatrice marketing con cinque anni di esperienza in piccole aziende del settore alimentare e del design. Pianifico campagne, scrivo contenuti e misuro i risultati.',
    ],
    experience: [
      'Esperienza',
      [
        [
          'Coordinatrice marketing, Panificio del Porto',
          '2022 – oggi',
          [
            'Campagne stagionali per tre negozi e un negozio online.',
            'Newsletter settimanale e gestione dei canali social.',
          ],
        ],
        [
          'Assistente marketing, Studio Azzurro Chiaro',
          '2019 – 2022',
          [
            'Presentazioni per i clienti e foto dei prodotti.',
            'Organizzazione di due stand in fiere di settore.',
          ],
        ],
      ],
    ],
    education: ['Formazione', 'Laurea in Scienze della Comunicazione, Westbridge College', '2016 – 2019'],
    skills: [
      'Competenze',
      'Copywriting  ·  Email marketing  ·  Fotoritocco  ·  Web analytics  ·  Inglese (C1)',
    ],
    edit: ['Coordinatrice marketing', 'Responsabile marketing'],
  },
};

async function cv(lang) {
  const c = CV[lang] ?? CV.en;
  const s = await sheet(c.file.replace(/\.pdf$/, ''), ['carlito', 'carlitoBold']);
  s.text(c.name, 60, 760, 28, 'carlitoBold', ACCENT);
  s.text(c.title, 60, 732, 15, 'carlito');
  s.text(c.contact, 60, 710, 10.5, 'carlito', MUTED);
  s.page.drawLine({ start: { x: 60, y: 694 }, end: { x: 535, y: 694 }, thickness: 1, color: ACCENT });
  const head = (t, y) => s.text(t.toUpperCase(), 60, y, 11.5, 'carlitoBold', ACCENT);
  head(c.profile[0], 668);
  let y = s.para(c.profile[1], 60, 648, 11, 'carlito', 475) - 14;
  head(c.experience[0], y);
  y -= 22;
  for (const [role, dates, points] of c.experience[1]) {
    s.text(role, 60, y, 11.5, 'carlitoBold');
    s.text(dates, 535, y, 11, 'carlito', MUTED, 'right');
    y -= 17;
    for (const p of points) {
      s.text(`•  ${p}`, 70, y, 11, 'carlito');
      y -= 16;
    }
    y -= 10;
  }
  head(c.education[0], y);
  s.text(c.education[1], 60, y - 22, 11, 'carlito');
  s.text(c.education[2], 535, y - 22, 11, 'carlito', MUTED, 'right');
  head(c.skills[0], y - 56);
  s.text(c.skills[1], 60, y - 78, 11, 'carlito');
  return { ...(await s.done(c.file)), edit: c.edit };
}

// ─── Menu (font guide): one edit with letters the subset has, one with letters it lacks ─────────────────────

const MENU = {
  en: {
    file: 'Autumn menu.pdf',
    title: 'Autumn menu',
    sub: 'Harbour Bakery  ·  served from 12 to 3 pm',
    items: [
      ['Pumpkin soup with toasted seeds', gbp(6.5)],
      ['Leek and cheddar tart', gbp(8)],
      ['Roast vegetable salad', gbp(7.5)],
      ['Apple crumble', gbp(4.5)],
      ['Hot chocolate', gbp(3.2)],
    ],
    foot: 'Please tell us about any allergies before you order.',
    edit: [
      ['Apple', 'Pear'],
      ['Hot chocolate', 'Hot chocolate & hazelnut'],
    ],
  },
  fr: {
    file: 'Menu d’automne.pdf',
    title: 'Menu d’automne',
    sub: 'Boulangerie du Port  ·  servi de 12 h à 15 h',
    items: [
      ['Velouté de potiron aux graines grillées', eur(' ')(6.5)],
      ['Tarte aux poireaux et au comté', eur(' ')(8)],
      ['Salade de légumes rôtis', eur(' ')(7.5)],
      ['Crumble aux pommes', eur(' ')(4.5)],
      ['Chocolat chaud', eur(' ')(3.2)],
    ],
    foot: 'Signalez-nous vos allergies avant de commander.',
    edit: [
      ['pommes', 'poires'],
      ['Chocolat chaud', 'Chocolat chaud, chantilly'],
    ],
  },
  es: {
    file: 'Menú de otoño.pdf',
    title: 'Menú de otoño',
    sub: 'Panadería del Puerto  ·  de 12 a 15 h',
    items: [
      ['Crema de calabaza con semillas tostadas', eur('.')(6.5)],
      ['Tarta de puerros y queso', eur('.')(8)],
      ['Ensalada de verduras asadas', eur('.')(7.5)],
      ['Crumble de manzana', eur('.')(4.5)],
      ['Chocolate caliente', eur('.')(3.2)],
    ],
    foot: 'Avísenos de cualquier alergia antes de pedir.',
    edit: [
      ['manzana', 'pera'],
      ['Chocolate caliente', 'Chocolate caliente con jengibre'],
    ],
  },
  de: {
    file: 'Herbstkarte.pdf',
    title: 'Herbstkarte',
    sub: 'Bäckerei am Hafen  ·  12 bis 15 Uhr',
    items: [
      ['Kürbissuppe mit gerösteten Kernen', eur('.')(6.5)],
      ['Lauchtarte mit Bergkäse', eur('.')(8)],
      ['Salat mit Ofengemüse', eur('.')(7.5)],
      ['Apfel-Crumble', eur('.')(4.5)],
      ['Heiße Schokolade', eur('.')(3.2)],
    ],
    foot: 'Bitte nennen Sie uns vor der Bestellung mögliche Allergien.',
    edit: [
      ['Apfel', 'Birnen'],
      ['Heiße Schokolade', 'Heiße Schokolade mit Zimt'],
    ],
  },
  it: {
    file: 'Menù d’autunno.pdf',
    title: 'Menù d’autunno',
    sub: 'Panificio del Porto  ·  dalle 12 alle 15',
    items: [
      ['Vellutata di zucca con semi tostati', eur('.')(6.5)],
      ['Torta salata di porri e formaggio', eur('.')(8)],
      ['Insalata di verdure arrosto', eur('.')(7.5)],
      ['Crumble di mele', eur('.')(4.5)],
      ['Cioccolata calda', eur('.')(3.2)],
    ],
    foot: 'Segnalateci eventuali allergie prima di ordinare.',
    edit: [
      ['mele', 'pere'],
      ['Cioccolata calda', 'Cioccolata calda con chantilly'],
    ],
  },
};

/** step 0 = an edit inside the font's subset, 1 = an edit with letters the subset lacks. */
async function menu(lang, step = 0) {
  const m = MENU[lang] ?? MENU.en;
  const s = await sheet(m.title, ['lora', 'loraBold']);
  s.text(
    m.title,
    297.5 + s.fonts.loraBold.widthOfTextAtSize(m.title, 30) / 2,
    740,
    30,
    'loraBold',
    ACCENT,
    'right',
  );
  s.text(m.sub, 297.5 + s.fonts.lora.widthOfTextAtSize(m.sub, 11) / 2, 712, 11, 'lora', MUTED, 'right');
  let y = 660;
  for (const [item, price] of m.items) {
    s.text(item, 90, y, 14, 'lora');
    s.text(price, 505, y, 14, 'lora', INK, 'right');
    y -= 36;
  }
  s.text(m.foot, 90, y - 20, 10.5, 'lora', MUTED);
  return { ...(await s.done(m.file)), edit: m.edit[step] };
}

// ─── Product page with a picture (picture guide): a drawn JPEG next to some text ────────────────────────────────

const PICTURE_TEXT = {
  title: 'Harbour Bakery: autumn leaflet',
  paras: [
    'Our autumn menu starts on the first of October. Soups, tarts and warm puddings are baked every morning.',
    'The bakery is open from seven in the morning until six in the evening, from Tuesday to Saturday.',
    'Orders for large groups are welcome. Please tell us about any allergies before you order.',
  ],
};

/** A flat landscape (sky, sun, two hills) as a JPEG, made here: no real photo. */
function landscape() {
  return sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc1e3"/><stop offset="1" stop-color="#e8f1f5"/></linearGradient></defs>
      <rect width="720" height="480" fill="url(#g)"/><circle cx="540" cy="130" r="58" fill="#f6d365"/>
      <ellipse cx="190" cy="470" rx="330" ry="170" fill="#5c9a6b"/><ellipse cx="560" cy="500" rx="300" ry="150" fill="#3f7d57"/></svg>`),
  )
    .jpeg({ quality: 88 })
    .toBuffer();
}

/** One page: a heading, text, and a picture on the left; `spot` is the centre of the picture. */
async function picture() {
  const s = await sheet('Autumn leaflet', ['lora', 'loraBold']);
  s.text(PICTURE_TEXT.title, 60, 760, 22, 'loraBold', ACCENT);
  s.page.drawImage(await s.page.doc.embedJpg(await landscape()), { x: 60, y: 545, width: 220, height: 146 });
  let y = 690;
  for (const p of PICTURE_TEXT.paras.slice(0, 2)) y = s.para(p, 330, y, 11, 'lora', 205) - 10;
  y = 500;
  y = s.para(PICTURE_TEXT.paras[2], 60, y, 11, 'lora', 475) - 10;
  const sample = await s.done('Autumn leaflet.pdf');
  return { ...sample, spot: () => ({ x: 170, y: H - 618, w: 220, h: 146 }) };
}

export const EDIT_SAMPLES = {
  picture,
  contract,
  invoice: (lang) => invoice(lang, 0),
  quote: (lang) => invoice(lang, 1),
  cv,
  menu: (lang) => menu(lang, 0),
  menuMissing: (lang) => menu(lang, 1),
};
