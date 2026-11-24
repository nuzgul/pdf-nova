/**
 * Word lists for the resume tools: section headings, action verbs and stop words in English, French, Spanish,
 * German, Italian (headings also in Arabic). Pure data and tiny helpers; the lists are heuristics, not a dictionary.
 */
export type SectionKey = 'summary' | 'experience' | 'education' | 'skills' | 'languages' | 'certifications';

/** Lower case without accents or marks, single spaces: the form headings are compared in. */
export const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const ALIASES: Record<SectionKey, string> = {
  summary:
    'summary|professional summary|profile|professional profile|about me|objective|career objective|' +
    'profil|profil professionnel|resume|a propos|objectif|perfil|perfil profesional|resumen|sobre mi|objetivo|' +
    'zusammenfassung|berufsprofil|uber mich|kurzprofil|ziel|profilo|profilo professionale|sommario|riepilogo|obiettivo|' +
    'ملخص|الملخص المهني|نبذة|نبذة عني',
  experience:
    'experience|work experience|professional experience|employment|employment history|work history|career history|' +
    'experience professionnelle|experiences professionnelles|parcours professionnel|' +
    'experiencia|experiencia laboral|experiencia profesional|' +
    'berufserfahrung|arbeitserfahrung|beruflicher werdegang|werdegang|' +
    'esperienza|esperienza lavorativa|esperienze professionali|' +
    'الخبرة|الخبرات|الخبرة العملية|الخبرات العملية',
  education:
    'education|academic background|qualifications|training|formation|formation academique|etudes|diplomes|' +
    'educacion|formacion|formacion academica|estudios|ausbildung|bildung|akademischer werdegang|studium|' +
    'istruzione|formazione|formazione accademica|studi|التعليم|المؤهلات|المؤهلات العلمية|التعليم والتدريب',
  skills:
    'skills|technical skills|key skills|core competencies|competencies|expertise|' +
    'competences|competences cles|competences techniques|savoir-faire|' +
    'habilidades|competencias|aptitudes|conocimientos|kenntnisse|fahigkeiten|kompetenzen|fachkenntnisse|' +
    'competenze|abilita|competenze tecniche|المهارات|مهارات|الكفاءات',
  languages:
    'languages|language skills|langues|competences linguistiques|idiomas|sprachen|sprachkenntnisse|' +
    'lingue|conoscenze linguistiche|اللغات|اللغة',
  certifications:
    'certifications|certificates|licenses|licences|certifications and licenses|certificats|certificaciones|' +
    'certificados|zertifikate|zertifizierungen|weiterbildung|certificazioni|certificati|الشهادات|شهادات|الدورات',
};
const LOOKUP = new Map<string, SectionKey>(
  (Object.keys(ALIASES) as SectionKey[]).flatMap((key) => ALIASES[key].split('|').map((a) => [a, key] as const)),
);

/** The resume section a heading line names ("Work Experience:", "Expérience professionnelle"), or null. */
export function sectionOf(heading: string): SectionKey | null {
  const text = fold(heading.replace(/[:：]+\s*$/, '').replace(/^[#\s]+/, ''));
  return text.length <= 48 ? (LOOKUP.get(text) ?? null) : null;
}

const EN_VERBS = new Set(
  (
    'led built ran won grew cut drove wrote sold own lead manage build design develop create drive run deliver support ' +
    'maintain coordinate analyze analyse mentor collect present launch improve increase reduce implement automate ' +
    'organize organise plan execute resolve train negotiate establish streamline optimize optimise achieve generate ' +
    'supervise direct oversee initiate consolidate conduct perform administer prepare process handle assist contribute ' +
    'research test deploy ship program engineer architect spearhead found close recruit hire advise evaluate monitor ' +
    'audit review forecast model scale secure boost save introduce migrate redesign rebuild'
  ).split(' '),
);

/** Whether a bullet opens with an action verb (heuristic: word lists plus the usual past-tense endings). */
export function startsWithActionVerb(bullet: string): boolean {
  const word = (bullet.replace(/^[^\p{L}]+/u, '').match(/^\p{L}+/u)?.[0] ?? '').toLowerCase();
  if (word.length < 3) return false;
  const plain = fold(word);
  return (
    EN_VERBS.has(word) ||
    /^[a-z]{3,}ed$/.test(word) || // English past tense
    /[éè](e|s|es)?$/u.test(word) || // French participle: dirigé, géré, développée
    /(ado|ido|ó|é|í)$/u.test(word) || // Spanish: gestionado, lideré, dirigí
    /^[a-zäöüß]{4,}te$/u.test(word) || // German past: entwickelte, leitete
    /(ato|ito|uto)$/.test(plain) // Italian participle: gestito, sviluppato
  );
}

const STOP =
  'the and for with that this from are was were has have had not but you your our their his her its can will would ' +
  'should could may must all any one per via into out over under more most such than then them they who whom what which ' +
  'while within without about also been being both each other some these those very well able need needs needed ' +
  'experience work working team teams role roles job looking ability years year strong skills skill knowledge ' +
  'join company candidate candidates required requirements responsibilities responsible including etc ' +
  'le la les des une un du de et en pour avec sur dans par est sont que qui ' +
  'el los las del una por con para como que sus ' +
  'der die das und mit fur von zu ein eine einer den dem des auf ist sind nicht ' +
  'il lo gli dei delle della che con per una nel sul sono';
const STOP_WORDS = new Set(STOP.split(' '));

/** Distinct comparable words of a text: lower case, accents removed, stop words and numbers dropped. */
export function keywordsOf(text: string): string[] {
  const out = new Map<string, number>();
  for (const raw of fold(text).match(/[\p{L}\p{N}][\p{L}\p{N}+#.\-/]*/gu) ?? []) {
    const word = raw.replace(/[.\-/]+$/, '');
    const symbol = /[+#]/.test(word);
    if ((word.length < 3 && !symbol) || STOP_WORDS.has(word) || /^[\d.\-/]+$/.test(word)) continue;
    out.set(word, (out.get(word) ?? 0) + 1);
  }
  return [...out.entries()].sort((a, b) => b[1] - a[1]).map(([w]) => w);
}

const stem = (w: string) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w);

/** The words a job ad asks for (most repeated first, at most `limit`), split into those the resume has and lacks. */
export function matchKeywords(
  resume: string,
  jobAd: string,
  limit = 25,
): { matched: string[]; missing: string[] } {
  const have = new Set(keywordsOf(resume).map(stem));
  const wanted = keywordsOf(jobAd).slice(0, limit);
  return {
    matched: wanted.filter((w) => have.has(stem(w))),
    missing: wanted.filter((w) => !have.has(stem(w))),
  };
}
