/**
 * Text without the characters XML 1.0 cannot hold: C0 controls other than tab, line feed and carriage return,
 * U+FFFE, U+FFFF and unpaired surrogates. A PDF with a broken ToUnicode map yields them, and Word, Excel and
 * PowerPoint refuse a file that contains one. Not escaped: for writers that escape on their own (docx).
 */
export const xmlSafe = (s: string): string =>
  s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿\ud800-\udfff]/gu, '');
