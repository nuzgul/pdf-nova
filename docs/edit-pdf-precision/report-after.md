| Case | Scenario | Path | Gap absorbs | Outside px (2× / 4×) | vs reference px (2× / 4×) | Other pages px | Text | Font, size, colour | Structure | Round trip px | After-save check | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A1-helvetica-equal-width | A single letter, equal width | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A2-helvetica-wider-absorbed | A single letter, wider (gap absorbs) | in place | yes | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A3-helvetica-much-wider-shifts | A single letter, much wider (rest of line moves) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A4-times-narrower | A single letter, narrower | in place | yes | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A5-arial-truetype-end | A simple TrueType font, last character | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A6-calibri-type0-subset | A subset Type0 font (letter in the subset) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A7-myriad-type1c | A CFF (Type1C) font | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A8-first-letter-of-line | A first letter of a line | in place | yes | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A9-courier-monospace | A monospaced font | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A10-arial-bold-type0 | A Type0 Identity-H font | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B1-total-amount | B amount in a sentence | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B2-invoice-number-tt | B invoice number, TrueType | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B3-table-amount | B amount in a table cell | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B4-date-times | B date digit | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B5-phone-positioned-gaps | B digits between positioned gaps | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| C1-helvetica-bold-title | C bold title | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| C2-calibri-bold-label-regular-value | C bold label + regular value on one line | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| C3-times-bold | C bold serif | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| C4-arial-bold-tt-inside-word | C bold TrueType, letter inside a word | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D1-red-rgb | D red text | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D2-blue-cmyk | D CMYK blue text | in place | yes | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D3-gray | D grey text | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D4-custom-green | D custom RGB colour | in place | yes | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D5-separation-spot | D spot colour (Separation) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D6-two-colours-one-line | D two colours on one line | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| E1-footnote-7.5pt | E 7.5 pt text | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| E2-tiny-5pt | E 5 pt text | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| E3-large-36pt | E 36 pt heading | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F1-tj-kerning | F TJ kerning numbers | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F2-kerned-word-letter | F letter inside a kerned word | in place | yes | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F3-custom-encoding-swapped | F non-standard encoding (Differences) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F4-symbols | F symbols (degree, plus-minus, euro) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F5-letter-and-word-spacing | F Tc and Tw | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F6-condensed-tz | F horizontal scaling (Tz 80) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F7-ligatures | F ligatures elsewhere in the line | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F8-render-mode-outline | F outlined text (Tr 1) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G1-french-accent | G French accent | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G2-spanish | G Spanish | in place | yes | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G3-german | G German umlaut and sharp s | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G4-italian | G Italian | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G5-french-type0 | G accents in a subset font | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| H1-slanted | H slanted text (synthetic italic) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| H2-page-rotate-90 | H page /Rotate 90, text upright on screen | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| H3-rotated-90 | H text rotated 90 degrees | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| H4-rotated-30 | H text rotated 30 degrees | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| I1-table-cell-letter | I letter in a cell with borders and header fill | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| I2-cell-under-highlight | I cell under a multiply highlight drawn after it | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| I3-cell-clipped | I text clipped to its cell | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| J1-page-15-of-30 | J one letter on page 15 of 30, outline, link, form field, metadata | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| K1-scan-image-only | K scanned page (image only) |  |  |  |  | 0 |  |  |  |  |  | PASS — 0 editable paragraphs detected |
| K2-scan-with-ocr-layer | K scanned page with an invisible OCR layer |  |  |  |  | 0 |  |  |  |  |  | PASS — 0 editable paragraphs detected |
| Z1-watermark-over-text | Z semi-transparent watermark drawn over the text | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| Z2-text-opacity | Z text drawn at 50 % opacity (ExtGState) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| Z3-tagged-pdf | Z tagged PDF (marked content, structure tree) | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true, tags kept | 0 / 0 | clean | PASS |
| Z4-form-xobject | Z text in a form XObject drawn once | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| Z5-image-over-text | Z opaque image drawn over the end of the line | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| Z6-multi-line-paragraph-middle | Z middle line of a long paragraph, other lines untouched | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| Z7-two-edits-same-word-length | Z two letters swapped in one word | in place | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| S1-digit-missing-from-bold-subset | S letter the subset lacks (look-alike face) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true |  | true |  | clean | PASS |
| S2-letter-missing-from-subset | S letter the subset lacks, mid-line | line rewritten | yes | 0 / 0 | 0 / 0 | 0 | true |  | true |  | clean | PASS |
