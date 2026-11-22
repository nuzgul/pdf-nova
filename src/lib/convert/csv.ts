import { cellValue } from './pdf-tables';

/**
 * CSV writer for PDF → CSV. Pure — unit tested.
 *
 * RFC 4180 quoting (a field with the delimiter, a quote or a line break is quoted, quotes doubled),
 * CRLF line ends and an optional UTF-8 byte order mark, which Excel needs to read accented letters.
 */
export interface CsvOptions {
  delimiter: ',' | ';';
  /** Prefix the file with a UTF-8 BOM so Excel detects the encoding. */
  bom: boolean;
  /** Turn numbers such as "1,250.00", "(300)" or "$1,200" into plain numbers (1250, -300, 1200). */
  numbers: boolean;
  /** Decimal separator of those plain numbers; use "," together with a ";" delimiter for European Excel. */
  decimal: '.' | ',';
}

export const DEFAULT_CSV_OPTIONS: CsvOptions = { delimiter: ',', bom: true, numbers: true, decimal: '.' };

/** A number as it is printed in a statement, with an optional sign, currency symbol, grouping and %. */
const NUMBER_LIKE = /^\(?[-+−]?\s?[$€£¥]?\s?\d[\d.,\s  ]*\s?[$€£¥]?%?\)?$/;

/**
 * Spreadsheets run cells that begin with = + - @ (or a tab / carriage return) as formulas, and a PDF can
 * contain any text. Such cells get a leading apostrophe unless they are just a number.
 */
function neutralise(text: string): string {
  return /^[=+\-−@\t\r]/.test(text) && !NUMBER_LIKE.test(text) ? `'${text}` : text;
}

/** One cell as plain text, after the number and formula handling. */
export function csvCell(text: string, options: CsvOptions, inTable = true): string {
  if (options.numbers && inTable) {
    const value = cellValue(text, options.decimal);
    if (typeof value !== 'string' && value.format !== 'percent') {
      const plain = String(value.value);
      return options.decimal === ',' ? plain.replace('.', ',') : plain;
    }
  }
  return neutralise(text);
}

function quote(field: string, delimiter: string): string {
  return /["\r\n]/.test(field) || field.includes(delimiter) || field !== field.trim()
    ? `"${field.replaceAll('"', '""')}"`
    : field;
}

/** Serialise rows (padded to the widest row) as CSV text. Rows of a single cell are text, not table data. */
export function toCsv(rows: string[][], options: CsvOptions = DEFAULT_CSV_OPTIONS): string {
  const width = Math.max(1, ...rows.map((r) => r.length));
  const body = rows
    .map((row) =>
      Array.from({ length: width }, (_, i) =>
        quote(csvCell(row[i] ?? '', options, row.length > 1), options.delimiter),
      ).join(options.delimiter),
    )
    .join('\r\n');
  return (options.bom ? '﻿' : '') + body + '\r\n';
}

/** UTF-8 bytes of {@link toCsv}. */
export function csvBytes(rows: string[][], options: CsvOptions = DEFAULT_CSV_OPTIONS): Uint8Array {
  return new TextEncoder().encode(toCsv(rows, options));
}
