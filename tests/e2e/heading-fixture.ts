import { PDFDocument, StandardFonts, type PDFFont } from 'pdf-lib';
import type { Locator } from '@playwright/test';

/** A two-line centred heading like the owner's report (2026-12-30), for the cursor specs. */
export const LINES = ["Avis d'Opéré", "d'achat de Titres en Bourse"];
export const TEXT = LINES.join(' ');
const SIZE = 12.6;
/** PDF baselines (from the bottom) of the two lines, centred on x = 304. */
export const BASELINES = [546, 531.36];
const CENTRE = 304;

export interface Sheet {
  buffer: Buffer;
  /** Where character k of a line starts (page points from the left). */
  x: (line: number, k: number) => number;
  /** The middle of a line's letters (page points from the top). */
  y: (line: number) => number;
}

export async function heading(): Promise<Sheet> {
  const doc = await PDFDocument.create();
  const font: PDFFont = await doc.embedFont(StandardFonts.TimesRomanBold);
  const sheet = doc.addPage([595, 842]);
  // Character by character: the page is written without kerning (pdf-lib measures a whole string with it).
  const width = (text: string) => [...text].reduce((w, ch) => w + font.widthOfTextAtSize(ch, SIZE), 0);
  const left = LINES.map((text) => CENTRE - width(text) / 2);
  LINES.forEach((text, i) => sheet.drawText(text, { x: left[i], y: BASELINES[i], size: SIZE, font }));
  return {
    buffer: Buffer.from(await doc.save()),
    x: (line, k) => left[line] + width(LINES[line].slice(0, k)),
    y: (line) => 842 - BASELINES[line] - SIZE / 3,
  };
}

/**
 * Where a page point (points from the top left) is on screen, scrolled to the middle of the window when it is not
 * well inside it: clear of the toolbars that stay on top, whatever the zoom.
 */
export async function onScreen(surface: Locator, x: number, y: number): Promise<[number, number]> {
  return surface.evaluate(
    (el, [px, py]) => {
      const at = () => {
        const r = el.getBoundingClientRect();
        return [r.left + (px * r.width) / 595, r.top + (py * r.width) / 595];
      };
      // Already well inside the window: left where it is (two clicks on one spot would be a double click).
      const inside = (v: number, size: number) => v > size * 0.25 && v < size * 0.75;
      if (inside(at()[0], innerWidth) && inside(at()[1], innerHeight)) return at() as [number, number];
      // At once: a smooth scroll would still be moving when the place is read.
      for (let a = el.parentElement; a; a = a.parentElement) {
        const style = getComputedStyle(a);
        const r = a.getBoundingClientRect();
        a.scrollBy({
          left: /auto|scroll/.test(style.overflowX) ? at()[0] - (r.left + r.width / 2) : 0,
          top: /auto|scroll/.test(style.overflowY) ? at()[1] - (r.top + r.height / 2) : 0,
          behavior: 'instant',
        });
      }
      window.scrollBy({
        left: at()[0] - innerWidth / 2,
        top: at()[1] - innerHeight / 2,
        behavior: 'instant',
      });
      return at() as [number, number];
    },
    [x, y],
  );
}
