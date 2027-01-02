"""Rebuild the derived fixture fonts in this folder (offline except one pinned download).

Run from the repository root:  python tests/fixtures/fonts/build-fonts.py
Needs Python fonttools (pip install fonttools); it is not a repo dependency.

Every font here is SIL OFL 1.1 without a Reserved Font Name, so subsetting and converting is allowed.
The licence travels next to each file.

- arimo/, carlito/, tinos/, montserrat/: unmodified copies of the Fontsource 5.3.0 'latin' WOFF files in
  public/fonts/library, so fixtures do not change when the editor library is rebuilt.
- arimo/arimo-cff-400-normal.otf: arimo-latin-400-normal.woff limited to Basic Latin + Latin-1, with its
  TrueType outlines converted to CFF (cubic, exact). It gives the fixtures a CFF (FontFile3) font.
- noto-naskh-arabic/NotoNaskhArabic-Regular.subset.ttf: Noto Naskh Arabic from google/fonts, instanced at
  wght=400 (pdf-lib cannot embed variable fonts) and subset to Arabic + digits + punctuation, keeping GSUB/GPOS.
"""

import hashlib
import shutil
import sys
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = Path(__file__).resolve().parent
LIBRARY = HERE.parents[2] / "public" / "fonts" / "library"
NOTO_COMMIT = "35ddfc50b8c0dda6a1e0eb5d48d962c26a2ec5ff"
NOTO = {
    "NotoNaskhArabic%5Bwght%5D.ttf": "67b5a525a661b607971fbd3f96a81b89d3a768e74534fca84f18ac97e6fab72f",
    "OFL.txt": "a7a5a25eb188bf1cd96982030d53e23c33485c69b1044a562254226857ee13af",
}
COPIES = {
    "arimo": ["arimo-latin-400-normal.woff", "arimo-latin-400-italic.woff", "arimo-latin-700-normal.woff",
              "arimo-latin-700-italic.woff"],
    "carlito": ["carlito-latin-400-normal.woff", "carlito-latin-700-normal.woff"],
    "tinos": ["tinos-latin-400-normal.woff"],
    "montserrat": ["montserrat-latin-700-normal.woff"],
}
LATIN = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100))
ARABIC = (
    list(range(0x20, 0x40))  # space, ASCII punctuation and digits
    + list(range(0x0600, 0x0700))
    + list(range(0x200C, 0x2010))  # ZWNJ, ZWJ, LRM, RLM
    + [0x00A0, 0x00AB, 0x00BB]
)


def fetch(name: str, sha: str) -> bytes:
    url = f"https://raw.githubusercontent.com/google/fonts/{NOTO_COMMIT}/ofl/notonaskharabic/{name}"
    data = urllib.request.urlopen(url, timeout=60).read()
    if hashlib.sha256(data).hexdigest() != sha:
        sys.exit(f"SHA-256 mismatch for {url}")
    return data


def subset_font(font: TTFont, unicodes: list[int]) -> None:
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(font)


def to_cff(src: TTFont, out: Path) -> None:
    order = src.getGlyphOrder()
    glyphs = src.getGlyphSet()
    charstrings = {}
    for name in order:
        pen = T2CharStringPen(glyphs[name].width, glyphs)
        glyphs[name].draw(pen)
        charstrings[name] = pen.getCharString()
    names = src["name"]
    family = names.getDebugName(1)
    ps_name = names.getDebugName(6)
    os2, hhea = src["OS/2"], src["hhea"]
    fb = FontBuilder(src["head"].unitsPerEm, isTTF=False)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(src.getBestCmap())
    fb.setupCFF(ps_name, {"FullName": names.getDebugName(4), "FamilyName": family}, charstrings, {})
    fb.setupHorizontalMetrics({n: src["hmtx"][n] for n in order})
    fb.setupHorizontalHeader(ascent=hhea.ascent, descent=hhea.descent, lineGap=hhea.lineGap)
    fb.setupNameTable({
        "copyright": names.getDebugName(0),
        "familyName": family,
        "styleName": names.getDebugName(2),
        "psName": ps_name,
        "licenseDescription": "SIL Open Font License 1.1",
    })
    fb.setupOS2(
        usWeightClass=os2.usWeightClass, fsType=os2.fsType, sTypoAscender=os2.sTypoAscender,
        sTypoDescender=os2.sTypoDescender, sTypoLineGap=os2.sTypoLineGap, usWinAscent=os2.usWinAscent,
        usWinDescent=os2.usWinDescent, sxHeight=getattr(os2, "sxHeight", 0),
        sCapHeight=getattr(os2, "sCapHeight", 0), achVendID=os2.achVendID,
    )
    fb.setupPost(isFixedPitch=src["post"].isFixedPitch, italicAngle=src["post"].italicAngle)
    fb.save(str(out))


def main() -> None:
    for family, files in COPIES.items():
        (HERE / family).mkdir(exist_ok=True)
        shutil.copyfile(LIBRARY / family / "LICENSE", HERE / family / "LICENSE")
        for f in files:
            shutil.copyfile(LIBRARY / family / f, HERE / family / f)

    arimo = TTFont(str(LIBRARY / "arimo" / "arimo-latin-400-normal.woff"))
    arimo.flavor = None
    subset_font(arimo, LATIN)
    to_cff(arimo, HERE / "arimo" / "arimo-cff-400-normal.otf")

    noto_dir = HERE / "noto-naskh-arabic"
    noto_dir.mkdir(exist_ok=True)
    (noto_dir / "OFL.txt").write_bytes(fetch("OFL.txt", NOTO["OFL.txt"]))
    tmp = noto_dir / "variable.tmp.ttf"
    tmp.write_bytes(fetch("NotoNaskhArabic%5Bwght%5D.ttf", NOTO["NotoNaskhArabic%5Bwght%5D.ttf"]))
    noto = TTFont(str(tmp))
    instantiateVariableFont(noto, {"wght": 400}, inplace=True, updateFontNames=True)
    subset_font(noto, ARABIC)
    noto.save(str(noto_dir / "NotoNaskhArabic-Regular.subset.ttf"))
    noto.close()
    tmp.unlink()
    for f in sorted(HERE.rglob("*")):
        if f.is_file() and f.suffix in {".woff", ".otf", ".ttf"}:
            print(f"{f.relative_to(HERE)}  {f.stat().st_size} B  sha256={hashlib.sha256(f.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    main()
