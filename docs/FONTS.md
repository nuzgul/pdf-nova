# Font library

The editor (Edit Text, text boxes, Header & Footer) embeds fonts from `public/fonts/library`. Every family is
licensed under the SIL Open Font License 1.1. Nothing in the library loads at startup: the editor fetches one face
(one weight and style of one family) when a picker row scrolls into view, when the user chooses a font, weight or
style, or when existing text in the open PDF needs a matching family. Each face is fetched once per page load
(`libraryFont` in `src/features/editor/font-library.ts` memoises it), and a failed fetch is reported, never faked.

- Registry: `FONT_REGISTRY` in `src/features/editor/font-library.ts` (category, real weights and italic weights,
  scripts, metric-compatible and look-alike proprietary names, licence). `closestWeight()` applies the CSS Fonts 4
  weight-matching rule, and `libraryFont(name, weight | bold, italic)` loads the closest real face. It never
  synthesises bold or italic.
- Files: `public/fonts/library/<id>/<id>-<weight>-<normal|italic>.woff`, plus `OFL.txt` (the upstream licence).
  Families kept from Fontsource keep their published names (`<id>-latin-<weight>-<style>.woff`) and their Fontsource
  `LICENSE`.
- Manifest: `public/fonts/library/manifest.json`, written by the build script. It lists, per family, the version,
  build method, licence files, Reserved Font Names, source, verified coverage, and every face's file, weight, style,
  byte size and PostScript name.
- Tests: `src/features/editor/font-library.test.ts` covers several checks:
  - The registry matches the manifest and the files on disk.
  - Every face covers the scripts it claims, checked with fontkit `hasGlyphForCodePoint` (U+0141 Ł for latin-ext,
    U+0627 for Arabic). Its OS/2 weight class equals the registry weight.
  - Arimo, Tinos and Cousine match the Helvetica, Times and Courier advance widths for printable ASCII.
  - Every one of the 225 faces is written by the editor export (`applyEdits`, pdf-lib + fontkit, `subset: true`),
    reopened with pdf.js and checked for text, BaseFont (the face's own PostScript name), size and rendered ink.
    Each heavier weight must draw more ink than the lighter one before it.

## Format: WOFF 1.0

Every file is WOFF 1.0. pdf-lib embedding through `@pdf-lib/fontkit` is proven with WOFF 1.0 by the export test.
pdf-lib cannot subset a WOFF2 file as it is: WOFF2 stores `glyf`/`loca` transformed, and the subsetter copies glyph
data by the raw `loca` offsets, so every glyph comes out empty (`woff2.test.ts` shows it). Uploaded WOFF2 fonts are
therefore converted to a plain TTF/OTF in the font worker (`src/lib/pdf/woff2.ts`) before they are stored or embedded.
The library stays WOFF 1.0, which is embedded as it is. Switching would save about 25-30% (see the editor plan, S17).

## Families

Weights are CSS weights. "Italic" lists the italic weights. Sizes are per face, in KiB.

| Family            | Category | Weights                 | Italic | Build    | Coverage          | Faces | KiB / face | KiB total |
| ----------------- | -------- | ----------------------- | ------ | -------- | ----------------- | ----: | ---------: | --------: |
| Arimo             | document | 400 500 600 700         | same   | instance | latin + latin-ext |     8 |      36-42 |       314 |
| Tinos             | document | 400 700                 | same   | subset   | latin + latin-ext |     4 |      34-39 |       148 |
| Cousine           | document | 400 700                 | same   | subset   | latin + latin-ext |     4 |      29-32 |       122 |
| Carlito           | document | 400 700                 | same   | kept     | latin             |     4 |      22-24 |        93 |
| Caladea           | document | 400 700                 | same   | subset   | latin + latin-ext |     4 |      23-24 |        95 |
| Gelasio           | document | 400 500 600 700         | same   | instance | latin + latin-ext |     8 |      34-39 |       294 |
| Roboto Mono       | mono     | 300 400 500 600 700     | same   | instance | latin + latin-ext |    10 |      21-24 |       222 |
| Source Code Pro   | mono     | 300 400 500 600 700     | same   | upstream | latin + latin-ext |    10 |      77-94 |       855 |
| Noto Sans Mono    | mono     | 300 400 500 600 700 800 | none   | instance | latin + latin-ext |     6 |      31-32 |       191 |
| Noto Sans Arabic  | arabic   | 300 400 500 600 700 800 | none   | instance | latin + arabic    |     6 |      58-63 |       364 |
| Noto Naskh Arabic | arabic   | 400 500 600 700         | none   | instance | latin + arabic    |     4 |      64-67 |       263 |
| Inter             | sans     | 300 400 500 600 700 800 | same   | instance | latin + latin-ext |    12 |      47-52 |       601 |
| Roboto            | sans     | 300 400 500 600 700 800 | same   | instance | latin + latin-ext |    12 |      25-28 |       322 |
| Open Sans         | sans     | 300 400 500 600 700 800 | same   | instance | latin + latin-ext |    12 |      21-24 |       270 |
| Lato              | sans     | 400 700                 | same   | kept     | latin             |     4 |      17-18 |        71 |
| Montserrat        | sans     | 300 400 500 600 700 800 | same   | instance | latin + latin-ext |    12 |      35-39 |       445 |
| Poppins           | sans     | 300 400 500 600 700 800 | same   | subset   | latin + latin-ext |    12 |      14-16 |       178 |
| Nunito            | sans     | 300 400 500 600 700 800 | same   | instance | latin + latin-ext |    12 |      30-33 |       376 |
| Source Sans 3     | sans     | 300 400 500 600 700     | same   | upstream | latin + latin-ext |    10 |    141-184 |      1630 |
| Noto Sans         | sans     | 300 400 500 600 700 800 | same   | instance | latin + latin-ext |    12 |      36-40 |       463 |
| Work Sans         | sans     | 300 400 500 600 700 800 | same   | instance | latin + latin-ext |    12 |      35-39 |       447 |
| Noto Serif        | serif    | 300 400 500 600 700 800 | same   | instance | latin + latin-ext |    12 |      40-46 |       518 |
| Source Serif 4    | serif    | 300 400 600 700         | same   | upstream | latin + latin-ext |     8 |     76-108 |       739 |
| Merriweather      | serif    | 400 700                 | same   | kept     | latin             |     4 |      65-69 |       269 |
| Libre Baskerville | serif    | 400 700                 | same   | kept     | latin             |     4 |      24-26 |       100 |
| Lora              | serif    | 400 500 600 700         | same   | wrap     | latin + latin-ext |     8 |     93-106 |       817 |
| Playfair Display  | display  | 400 700                 | same   | upstream | latin + latin-ext |     4 |     92-102 |       389 |
| Caveat            | script   | 400 500 600 700         | none   | instance | latin + latin-ext |     4 |      68-72 |       283 |
| Dancing Script    | script   | 400 700                 | none   | kept     | latin             |     2 |      28-30 |        58 |
| Pacifico          | script   | 400                     | none   | subset   | latin + latin-ext |     1 |         41 |        41 |

Totals: 30 families and 225 faces. The faces take 11,243,432 bytes, and all files including licences and the
manifest take 11,452,659 bytes. The previous library had 18 families, 65 faces and 1,596,721 bytes. A typical
editing session fetches 1-4 faces of 14-184 KiB each.

Coverage labels are verified from each file's cmap by the build script and by the unit test:

- latin: A, z and é.
- latin-ext: Ł, ă, č, ő and ğ (Latin Extended-A).
- arabic: ا, ل and ی.

Where the source has them, subset faces also keep Latin Extended-B (for example Ș and ț), general punctuation,
currency signs, № and ™. Caladea has no ţ, Ș or ț (U+0163, U+0218, U+021B), Poppins has no №, and the families
marked "kept" stop at Latin-1. For a character a face lacks, the export refuses it and the editor reports it. It is
never replaced silently.

## Metric-compatible and look-alike fonts

Families with matching advance widths keep line breaks and layout when they replace a proprietary font. These
are metric-compatible (`compatibleWith`):

| Proprietary font                                       | Library family | Evidence                                                          |
| ------------------------------------------------------ | -------------- | ----------------------------------------------------------------- |
| Arial, Helvetica, Liberation Sans, Nimbus Sans         | Arimo          | Tested: equal to the Helvetica AFM widths, regular/bold/italic.   |
| Times New Roman, Times, Liberation Serif, Nimbus Roman | Tinos          | Tested: equal to the Times AFM widths, regular/bold/italic.       |
| Courier New, Courier, Liberation Mono, Nimbus Mono     | Cousine        | Tested: equal to the Courier AFM widths (600/1000), regular/bold. |
| Calibri                                                | Carlito        | Designed metric-compatible. Not testable without Calibri.         |
| Cambria                                                | Caladea        | Designed metric-compatible. Not testable without Cambria.         |
| Georgia                                                | Gelasio        | Designed metric-compatible. Not testable without Georgia.         |

No OFL metric-compatible font exists for Verdana, Tahoma, Trebuchet MS, Segoe UI or Helvetica Neue. These and other
proprietary fonts only appear in `similarTo` (the closest design), for example Verdana and Tahoma → Noto Sans and
Trebuchet MS → Source Sans 3. A `similarTo` match is always a fallback, and the editor must show it as "Closest
available font: …", never as the same font. A name can be listed by more than one family when the scripts differ:
Tahoma is listed by Noto Sans for Latin and by Noto Sans Arabic for Arabic.

## Licences and Reserved Font Names

Every family is OFL 1.1. The OFL forbids a Modified Version from using a Reserved Font Name (RFN). Instancing or
subsetting is a modification, so the build only modifies families whose licence declares no RFN. The script reads
the RFN from the licence and refuses to subset or instance such a family. RFN families are therefore shipped as
follows:

- Source Sans 3, Source Serif 4 and Source Code Pro (RFN "Source"): Adobe's own WOFF files from the official
  GitHub releases, byte for byte (TTF-flavoured, text optical size for Source Serif 4).
- Playfair Display (RFN "Playfair Display"): the author's own WOFF files from release 1.202. That is the last
  release with static faces, which are 400, 700 and 900. 900 is not shipped.
- Lora (RFN "Lora"): the unmodified static TTFs from release v3.021, wrapped losslessly as WOFF 1.0. Every table is
  byte-identical, and the script proves it by decoding the result. The OFL FAQ allows this without renaming.
- Carlito, Lato, Merriweather, Libre Baskerville and Dancing Script: the committed Fontsource 5.3.0 'latin' files
  are kept unchanged, with their Fontsource `LICENSE` and the upstream `OFL.txt`. Unmodified upstream faces would
  cost about 270-330 KB each (Carlito, Lato 2), or upstream has only variable fonts (Merriweather, Libre
  Baskerville, Dancing Script). These families therefore keep 400/700 and Latin-1 coverage. `closestWeight()` maps
  other requests to the nearest real face, for example Lato 300 → 400 and 600 → 700.

## Sources and build

`scripts/fonts/build-library.py` rebuilds everything except the kept files. It pins every URL to a fixed commit
or release tag together with its SHA-256, and a mismatch stops the build. Sources:

- `github.com/google/fonts` at commit `9710da1eacb3be272583c3224dcb70f9da6eadbb`: variable and static fonts, and
  `OFL.txt` files.
- `googlefonts/tinos` at commit `3b4482a99b80…`: Tinos `OFL.txt`. google/fonts ships the Tinos binaries without a
  licence file.
- `adobe-fonts/source-sans` 3.052R, `adobe-fonts/source-serif` 4.005R and `adobe-fonts/source-code-pro`
  2.042R-u/1.062R-i/1.026R-vf: release WOFF zips and `LICENSE.md`.
- `cyrealtype/Lora-Cyrillic` v3.021: `Lora.zip` and `OFL.txt` release assets.
- `clauseggers/Playfair` (formerly Playfair-Display) tag 1.202 (`6e115d70…`): `fonts/WOFF/*` and `OFL.txt`.

Processing, non-RFN families only:

1. Variable fonts get static instances from `fontTools.varLib.instancer`. wght is set to the face weight, and
   every other axis (opsz, wdth) stays at its default. Instances are needed because pdf-lib's subsetter ignores
   font variations. The script then sets the instance's names (family, style, PostScript name such as
   `Inter-SemiBold`), OS/2 weight class and style bits.
2. `fontTools.subset` keeps the ranges listed above, with the default layout features (kern, liga, mark/mkmk,
   ccmp, locl, Arabic init/medi/fina/rlig and so on), the GSUB, GPOS and GDEF tables and any legacy `kern` table.
   It drops hinting, which keeps files small. PDF viewers and browsers render them unhinted.
3. Arabic families keep Arabic, Arabic Supplement, presentation forms, Basic Latin, Latin-1, digits and
   punctuation in one file.

Run it with:

```sh
python -m pip install --user fonttools brotli   # build tools only, not a repository dependency
python scripts/fonts/build-library.py           # downloads into a temp cache; --cache DIR to choose it
```

The output is byte-for-byte reproducible: two consecutive runs gave identical SHA-256 for all 225 faces. It takes
about 9 minutes, mostly instancing the large Noto variable fonts.

## Known limits

- Arabic export: Noto's Arabic fonts draw some dots as separate glyphs (beh → dotless beh + dot below) through
  `ccmp`. Those glyphs have no code point, so pdf-lib writes no ToUnicode entry for them, and pdf.js reads them as
  U+0005 in extracted or copied text. The page renders correctly. The `it.fails` test in `font-library.test.ts`
  tracks this for the RTL text writer (plan S23). Bidi ordering of mixed Arabic/Latin/digit runs is also S23.
- Kept Fontsource families (Carlito, Lato, Merriweather, Libre Baskerville, Dancing Script) cover Latin-1 only
  and have 400/700 only.
- Playfair Display ships 400/700 (version 1.202). The newer upstream "Playfair" 2.x is a different variable
  family with an optical-size axis.
- WOFF2 would save about 25-30%; library faces would have to go through `woff2ToSfnt` before embedding (see above).
