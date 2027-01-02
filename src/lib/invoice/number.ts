/** The invoice number after this one: the trailing digits go up by one and keep their width (INV-009 → INV-010). */
export function nextInvoiceNumber(number: string): string {
  const m = /^(.*?)(\d+)$/.exec(number.trim());
  if (!m) return number.trim() ? `${number.trim()}-2` : '001';
  const next = String(Number(m[2]) + 1);
  return m[1] + next.padStart(m[2].length, '0');
}
