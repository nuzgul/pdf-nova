| Case | Scenario | Path | Gap absorbs | Outside px (2× / 4×) | vs reference px (2× / 4×) | Other pages px | Text | Font, size, colour | Structure | Round trip px | After-save check | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A1-helvetica-equal-width | A single letter, equal width | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A2-helvetica-wider-absorbed | A single letter, wider (gap absorbs) | line rewritten | yes | 692 / 2181 | 692 / 2181 | 0 | true | same | true | 0 / 0 | clean | FAIL |
| A3-helvetica-much-wider-shifts | A single letter, much wider (rest of line moves) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A4-times-narrower | A single letter, narrower | line rewritten | yes | 741 / 2628 | 742 / 2631 | 0 | true | same | true | 0 / 0 | clean | FAIL |
| A5-arial-truetype-end | A simple TrueType font, last character | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A6-calibri-type0-subset | A subset Type0 font (letter in the subset) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A7-myriad-type1c | A CFF (Type1C) font | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A8-first-letter-of-line | A first letter of a line | line rewritten | yes | 1779 / 5974 | 1792 / 5974 | 0 | true | same | true | 0 / 0 | clean | FAIL |
| A9-courier-monospace | A monospaced font | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| A10-arial-bold-type0 | A Type0 Identity-H font | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B1-total-amount | B amount in a sentence | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B2-invoice-number-tt | B invoice number, TrueType | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B3-table-amount | B amount in a table cell | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B4-date-times | B date digit | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| B5-phone-positioned-gaps | B digits between positioned gaps | line rewritten | no | 235 / 600 | 277 / 689 | 0 | true | same | true | 277 / 689 | clean | FAIL |
| C1-helvetica-bold-title | C bold title | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| C2-calibri-bold-label-regular-value | C bold label + regular value on one line | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 2 / 7 | clean | FAIL |
| C3-times-bold | C bold serif | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| C4-arial-bold-tt-inside-word | C bold TrueType, letter inside a word | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D1-red-rgb | D red text | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D2-blue-cmyk | D CMYK blue text | line rewritten | yes | 162 / 524 | 162 / 524 | 0 | true | same | true | 0 / 0 | clean | FAIL |
| D3-gray | D grey text | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D4-custom-green | D custom RGB colour | line rewritten | yes | 642 / 1968 | 642 / 1968 | 0 | true | same | true | 0 / 0 | clean | FAIL |
| D5-separation-spot | D spot colour (Separation) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| D6-two-colours-one-line | D two colours on one line | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| E1-footnote-7.5pt | E 7.5 pt text | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| E2-tiny-5pt | E 5 pt text | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| E3-large-36pt | E 36 pt heading | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F1-tj-kerning | F TJ kerning numbers | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F2-kerned-word-letter | F letter inside a kerned word | line rewritten | yes | 439 / 1358 | 439 / 1358 | 0 | true | same | true | 0 / 0 | clean | FAIL |
| F3-custom-encoding-swapped | F non-standard encoding (Differences) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F4-symbols | F symbols (degree, plus-minus, euro) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F5-letter-and-word-spacing | F Tc and Tw | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F6-condensed-tz | F horizontal scaling (Tz 80) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F7-ligatures | F ligatures elsewhere in the line | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| F8-render-mode-outline | F outlined text (Tr 1) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G1-french-accent | G French accent | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G2-spanish | G Spanish | line rewritten | yes | 1245 / 4035 | 1245 / 4035 | 0 | true | same | true | 0 / 0 | clean | FAIL |
| G3-german | G German umlaut and sharp s | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G4-italian | G Italian | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| G5-french-type0 | G accents in a subset font | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| H1-slanted | H slanted text (synthetic italic) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| H2-page-rotate-90 | H page /Rotate 90, text upright on screen | line rewritten | no | 0 / 0 | 95 / 177 | 0 | true | same | true | 124 / 386 | clean | FAIL |
| H3-rotated-90 | H text rotated 90 degrees | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| H4-rotated-30 | H text rotated 30 degrees | line rewritten | no | 106 / 378 | 119 / 455 | 0 | true | same | true | 136 / 459 | clean | FAIL |
| I1-table-cell-letter | I letter in a cell with borders and header fill | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| I2-cell-under-highlight | I cell under a multiply highlight drawn after it | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| I3-cell-clipped | I text clipped to its cell | line rewritten | no | 1273 / 4158 | 1273 / 4158 | 0 | true | same | true | 1273 / 4158 | clean | FAIL |
| J1-page-15-of-30 | J one letter on page 15 of 30, outline, link, form field, metadata | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| K1-scan-image-only | K scanned page (image only) |  |  |  |  | 0 |  |  |  |  |  | PASS — 0 editable paragraphs detected |
| K2-scan-with-ocr-layer | K scanned page with an invisible OCR layer |  |  |  |  | 0 |  |  |  |  |  | PASS — 0 editable paragraphs detected |
| Z1-watermark-over-text | Z semi-transparent watermark drawn over the text | line rewritten | no | 117 / 369 | 119 / 369 | 0 | true | same | true | 119 / 369 | clean | FAIL |
| Z2-text-opacity | Z text drawn at 50 % opacity (ExtGState) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| Z3-tagged-pdf | Z tagged PDF (marked content, structure tree) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true, TAGS LOST | 0 / 0 | clean | FAIL |
| Z4-form-xobject | Z text in a form XObject drawn once | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| Z5-image-over-text | Z opaque image drawn over the end of the line | line rewritten | no | 329 / 1129 | 329 / 1129 | 0 | true | same | true | 329 / 1129 | clean | FAIL |
| Z6-multi-line-paragraph-middle | Z middle line of a long paragraph, other lines untouched | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| Z7-two-edits-same-word-length | Z two letters swapped in one word | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true | same | true | 0 / 0 | clean | PASS |
| S1-digit-missing-from-bold-subset | S letter the subset lacks (look-alike face) | line rewritten | no | 0 / 0 | 0 / 0 | 0 | true |  | true |  | clean | PASS |
| S2-letter-missing-from-subset | S letter the subset lacks, mid-line | line rewritten | yes | 1193 / 3956 | 1193 / 3956 | 0 | true |  | true |  | clean | FAIL |
