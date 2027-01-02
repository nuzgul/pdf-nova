#!/usr/bin/env python3
"""Rebuild public/fonts/library (the editor's lazy-loaded font library) from pinned upstream sources.

Offline-reproducible: every download is pinned by URL (commit or release tag) and SHA-256 and
checked before use. Needs Python 3.10+ and `python -m pip install --user fonttools brotli`
(a build tool, not a repository dependency). Run from anywhere:

    python scripts/fonts/build-library.py [--cache DIR]

How each family is produced (see docs/FONTS.md):
- instance: static weight instances of a variable font (fontTools.varLib.instancer; pdf-lib's
  subsetter ignores font variations), then subset.
- subset:   upstream static fonts, subset.
  Subsetting keeps Basic Latin, Latin-1, Latin Extended-A/B and common punctuation/symbols (Arabic
  families: Arabic + Basic Latin + digits + punctuation in one file), keeps GSUB/GPOS/kern, drops
  hinting and writes WOFF 1.0 (the format pdf-lib + fontkit embedding is proven with).
- upstream: Reserved Font Name families. The author's own WOFF files, byte for byte.
- wrap:     Reserved Font Name families without upstream WOFF. The unmodified static font,
  losslessly wrapped as WOFF 1.0 (every table byte-identical; OFL FAQ permits this without renaming).
- keep:     Reserved Font Name families kept as the committed Fontsource 5.3.0 'latin' files.
Modified (instanced/subset) fonts are only made from families whose licence declares no Reserved
Font Name. The script refuses to subset or instance a family whose licence declares one.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import logging
import re
import struct
import sys
import tempfile
import urllib.request
import zipfile
import zlib
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.sfnt import SFNTReader
from fontTools.varLib import instancer

logging.getLogger('fontTools').setLevel(logging.WARNING)

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public' / 'fonts' / 'library'
GF = 'https://raw.githubusercontent.com/google/fonts/9710da1eacb3be272583c3224dcb70f9da6eadbb/ofl/'
GH = 'https://github.com/'
RAW = 'https://raw.githubusercontent.com/'

LATIN = ','.join([
    'U+0000-024F',  # Basic Latin, Latin-1, Latin Extended-A and -B
    'U+0259,U+02BB-02BC,U+02C6-02C7,U+02C9,U+02D8-02DD',
    'U+0300-0304,U+0306-0308,U+030A-030C,U+0327-0328',  # combining marks used by European letters
    'U+1E9E,U+2000-206F,U+20A0-20C0,U+2116,U+2122,U+2190-2193',
    'U+2212,U+2215,U+2219,U+221E,U+2248,U+2260,U+2264-2265,U+FB01-FB02,U+FEFF,U+FFFD',
])
ARABIC = ','.join([
    'U+0000-00FF',  # Basic Latin (digits, space, punctuation) and Latin-1 for mixed Arabic/French text
    'U+0600-06FF,U+0750-077F',  # Arabic, Arabic Supplement
    'U+FB50-FDFF,U+FE70-FEFF',  # presentation forms (text pasted from older PDFs)
    'U+200B-200F,U+2010-2027,U+2030-203A,U+2066-2069,U+25CC,U+FFFD',
])


WEIGHT_NAMES = {300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold'}
STYLES = ('normal', 'italic')


def vf(family_dir: str, roman: str, italic: str | None, weights: list[int], unicodes: str = LATIN):
    """Variable-font family: one instance per weight, roman and (when given) italic."""
    faces = {}
    for w in weights:
        faces[(w, 'normal')] = GF + f'{family_dir}/{roman}'
        if italic:
            faces[(w, 'italic')] = GF + f'{family_dir}/{italic}'
    return dict(mode='instance', faces=faces, unicodes=unicodes, license=GF + f'{family_dir}/OFL.txt')


def statics(family_dir: str, files: dict[tuple[int, str], str], license: str | None = None):
    return dict(
        mode='subset',
        faces={k: GF + f'{family_dir}/{v}' for k, v in files.items()},
        unicodes=LATIN,
        license=license or GF + f'{family_dir}/OFL.txt',
    )


RIBBI = lambda prefix: {  # noqa: E731
    (400, 'normal'): f'{prefix}-Regular.ttf',
    (400, 'italic'): f'{prefix}-Italic.ttf',
    (700, 'normal'): f'{prefix}-Bold.ttf',
    (700, 'italic'): f'{prefix}-BoldItalic.ttf',
}
W6 = [300, 400, 500, 600, 700, 800]
ADOBE_STYLE = {300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold'}


def adobe(zip_url: str, prefix: str, stem: str, weights: list[int], license: str):
    faces = {}
    for w in weights:
        faces[(w, 'normal')] = f'{prefix}{stem}-{ADOBE_STYLE[w]}.ttf.woff'
        faces[(w, 'italic')] = f'{prefix}{stem}-{"It" if w == 400 else ADOBE_STYLE[w] + "It"}.ttf.woff'
    return dict(mode='upstream', zip=zip_url, faces=faces, license=license)


def keep(family_dir: str, *faces: tuple[int, str]):
    """Committed Fontsource files; the upstream licence decides the Reserved Font Names."""
    return dict(mode='keep', faces={f: None for f in faces}, license=GF + f'{family_dir}/OFL.txt')


PLAYFAIR = RAW + 'clauseggers/Playfair/6e115d70ee7ff6ed887babf3829ccd1de65fd2bd/'  # tag 1.202
LORA = GH + 'cyrealtype/Lora-Cyrillic/releases/download/v3.021/'
NORMAL_ITALIC = [(400, 'normal'), (400, 'italic'), (700, 'normal'), (700, 'italic')]

# id -> build recipe. Ids match the editor's registry (font-library.ts): name, lower case, spaces as '-'.
FAMILIES: dict[str, dict] = {
    'arimo': vf('arimo', 'Arimo%5Bwght%5D.ttf', 'Arimo-Italic%5Bwght%5D.ttf', [400, 500, 600, 700]),
    'tinos': statics(
        'tinos', RIBBI('Tinos'), RAW + 'googlefonts/tinos/3b4482a99b80ea5fc75f187b1be3120a3f5905b3/OFL.txt'
    ),
    'cousine': statics('cousine', RIBBI('Cousine')),
    'carlito': keep('carlito', *NORMAL_ITALIC),
    'caladea': statics('caladea', RIBBI('Caladea')),
    'gelasio': vf('gelasio', 'Gelasio%5Bwght%5D.ttf', 'Gelasio-Italic%5Bwght%5D.ttf', [400, 500, 600, 700]),
    'roboto-mono': vf('robotomono', 'RobotoMono%5Bwght%5D.ttf', 'RobotoMono-Italic%5Bwght%5D.ttf', W6[:-1]),
    'source-code-pro': adobe(
        GH + 'adobe-fonts/source-code-pro/releases/download/2.042R-u/1.062R-i/1.026R-vf/'
        'WOFF-source-code-pro-2.042R-u_1.062R-i_1.026Rvf.zip',
        'WOFF/TTF/', 'SourceCodePro', W6[:-1],
        RAW + 'adobe-fonts/source-code-pro/2.042R-u/1.062R-i/1.026R-vf/LICENSE.md',
    ),
    'noto-sans-mono': vf('notosansmono', 'NotoSansMono%5Bwdth,wght%5D.ttf', None, W6),
    'noto-sans-arabic': vf(
        'notosansarabic', 'NotoSansArabic%5Bwdth,wght%5D.ttf', None, W6, ARABIC
    ),
    'noto-naskh-arabic': vf(
        'notonaskharabic', 'NotoNaskhArabic%5Bwght%5D.ttf', None, [400, 500, 600, 700], ARABIC
    ),
    'inter': vf('inter', 'Inter%5Bopsz,wght%5D.ttf', 'Inter-Italic%5Bopsz,wght%5D.ttf', W6),
    'roboto': vf('roboto', 'Roboto%5Bwdth,wght%5D.ttf', 'Roboto-Italic%5Bwdth,wght%5D.ttf', W6),
    'open-sans': vf('opensans', 'OpenSans%5Bwdth,wght%5D.ttf', 'OpenSans-Italic%5Bwdth,wght%5D.ttf', W6),
    'lato': keep('lato', *NORMAL_ITALIC),
    'montserrat': vf('montserrat', 'Montserrat%5Bwght%5D.ttf', 'Montserrat-Italic%5Bwght%5D.ttf', W6),
    'poppins': statics(
        'poppins',
        {
            (w, s): f'Poppins-{"" if w == 400 and s == "italic" else WEIGHT_NAMES[w]}{"Italic" if s == "italic" else ""}.ttf'
            for w in W6
            for s in STYLES
        },
    ),
    'nunito': vf('nunito', 'Nunito%5Bwght%5D.ttf', 'Nunito-Italic%5Bwght%5D.ttf', W6),
    'source-sans-3': adobe(
        GH + 'adobe-fonts/source-sans/releases/download/3.052R/WOFF-source-sans-3.052R.zip',
        'WOFF/TTF/', 'SourceSans3', W6[:-1],
        RAW + 'adobe-fonts/source-sans/3.052R/LICENSE.md',
    ),
    'noto-sans': vf('notosans', 'NotoSans%5Bwdth,wght%5D.ttf', 'NotoSans-Italic%5Bwdth,wght%5D.ttf', W6),
    'work-sans': vf('worksans', 'WorkSans%5Bwght%5D.ttf', 'WorkSans-Italic%5Bwght%5D.ttf', W6),
    'noto-serif': vf('notoserif', 'NotoSerif%5Bwdth,wght%5D.ttf', 'NotoSerif-Italic%5Bwdth,wght%5D.ttf', W6),
    'source-serif-4': adobe(
        GH + 'adobe-fonts/source-serif/releases/download/4.005R/source-serif-4.005_WOFF.zip',
        'source-serif-4.005_WOFF/TTF/', 'SourceSerif4', [300, 400, 600, 700],
        RAW + 'adobe-fonts/source-serif/4.005R/LICENSE.md',
    ),
    'merriweather': keep('merriweather', *NORMAL_ITALIC),
    'libre-baskerville': keep('librebaskerville', *NORMAL_ITALIC),
    'lora': dict(
        mode='wrap',
        zip=LORA + 'Lora.zip',
        faces={
            (w, s): f'ttf/Lora-{"" if w == 400 and s == "italic" else WEIGHT_NAMES[w]}{"Italic" if s == "italic" else ""}.ttf'
            for w in (400, 500, 600, 700)
            for s in STYLES
        },
        license=LORA + 'OFL.txt',
    ),
    'playfair-display': dict(
        mode='upstream',
        faces={
            (400, 'normal'): PLAYFAIR + 'fonts/WOFF/PlayfairDisplay-Regular.woff',
            (400, 'italic'): PLAYFAIR + 'fonts/WOFF/PlayfairDisplay-Italic.woff',
            (700, 'normal'): PLAYFAIR + 'fonts/WOFF/PlayfairDisplay-Bold.woff',
            (700, 'italic'): PLAYFAIR + 'fonts/WOFF/PlayfairDisplay-BoldItalic.woff',
        },
        license=PLAYFAIR + 'OFL.txt',
    ),
    'caveat': vf('caveat', 'Caveat%5Bwght%5D.ttf', None, [400, 500, 600, 700]),
    'dancing-script': keep('dancingscript', (400, 'normal'), (700, 'normal')),
    'pacifico': statics('pacifico', {(400, 'normal'): 'Pacifico-Regular.ttf'}),
}

# Every download, pinned: URL (fixed commit or release tag) -> SHA-256. A mismatch stops the build.
PINS = {
    GF + 'arimo/OFL.txt': '11cce536cd2f3864d767003af5dcd739e2e15818cf2279b6175edeadd3960992',
    GF + 'arimo/Arimo%5Bwght%5D.ttf': 'e43898b143ec826ac8cb4034816458a7047fbe0836558de2a1f8c6223ae3e0ca',
    GF + 'arimo/Arimo-Italic%5Bwght%5D.ttf': 'a80fc54fd0233c1dfe298577c4d00f5ae81d5bb83510975e473c47e699b7f4ed',
    RAW + 'googlefonts/tinos/3b4482a99b80ea5fc75f187b1be3120a3f5905b3/OFL.txt': 'cb3382d4643e8b02c12e322c220a3c76a5020d667e4fd4e7c75e744cca6caa6b',
    GF + 'tinos/Tinos-Regular.ttf': '60a0e8ef0c04dd5dd69ffe91025fa2ae5836cbd35600a82ba031977557e2cb61',
    GF + 'tinos/Tinos-Italic.ttf': '5942266ed398b155d7dc23e36833e7ec6be988f2439bdbeb8ef1bede808eaa91',
    GF + 'tinos/Tinos-Bold.ttf': '393269dbab8899f938db19783eca5eac92eb431f7ae0ab45b8349ca895f1a06b',
    GF + 'tinos/Tinos-BoldItalic.ttf': 'a5de79f0fe863ea0954757acb3d47b3ccd0a930ce3dd5b97230cd3866790a06e',
    GF + 'cousine/OFL.txt': 'b81c4d4dc0a9f72c9155e78187316e016e2012a8102468804173dc61468b906d',
    GF + 'cousine/Cousine-Regular.ttf': '1da22250675fc4c42fcf3a9736c44bc0570516105331443b663fd5cfbd1412fe',
    GF + 'cousine/Cousine-Italic.ttf': 'ea2a76ae3d0ece9cd59f0d30fdc08dd70e8f5f457beee5b0852a7b50c2286c7c',
    GF + 'cousine/Cousine-Bold.ttf': '17c8a7245156d2253531c9e529474937b09d9f641c5ae7695c5e33f22822eef4',
    GF + 'cousine/Cousine-BoldItalic.ttf': '848e858726fee0ae27b754e4cd6a2755209bf1428a8c91f747696d58c33906c3',
    GF + 'caladea/OFL.txt': 'ccdab61d371d8c8683a128a92cd7d498dbdb1d37689f7cb21f1bf6b16658d213',
    GF + 'caladea/Caladea-Regular.ttf': 'f1e899278b7b4491aba5b6a8253c4b04c050cc59b21865be5c37559a775153cd',
    GF + 'caladea/Caladea-Italic.ttf': '4359a8e24f748b6447b1ff6d7a174febe70961d29f8bb8634b56dacd740a3deb',
    GF + 'caladea/Caladea-Bold.ttf': 'ae3cb2dcbc925809dd29d2a44e9802211cab66be541bacbfc9c08c74b27c3742',
    GF + 'caladea/Caladea-BoldItalic.ttf': 'ccabaa7b7e2fdf253d2b1a5fa699dd8a3df8d835a9eb285ad82631a677eb76c0',
    GF + 'gelasio/OFL.txt': 'b393cb01867c919b44381512120dc3e4c954c7b47e2035c405f3a324799a4d29',
    GF + 'gelasio/Gelasio%5Bwght%5D.ttf': '4daecea457258c9ebeb8bc99ed3fd24353618bfad3ea4b93fa0b5d0468fc04e4',
    GF + 'gelasio/Gelasio-Italic%5Bwght%5D.ttf': '52559e845a4d33514e5f93bb9ae7dbeae1894a53f2c565a15f18af40cd337c09',
    GF + 'robotomono/OFL.txt': '50ab8dd54680d3473f649c9db86fece88434d097c7834475c1c72d2f8c429215',
    GF + 'robotomono/RobotoMono%5Bwght%5D.ttf': '66a80e79d17e4c7cabd162e2916578a4cc08fd19eef6e2a643305eae9c567b2b',
    GF + 'robotomono/RobotoMono-Italic%5Bwght%5D.ttf': '49ac343bb7b070071e53f0a8a501d68d140ed98ebd0a43b6b8fb96cf22f09ff7',
    RAW + 'adobe-fonts/source-code-pro/2.042R-u/1.062R-i/1.026R-vf/LICENSE.md': '7c940e28a5388e9bba866cf0e408edda45fe0899ba98665b8f6ab31dc5e4b8ff',
    GH + 'adobe-fonts/source-code-pro/releases/download/2.042R-u/1.062R-i/1.026R-vf/WOFF-source-code-pro-2.042R-u_1.062R-i_1.026Rvf.zip': 'ea95c116907b3a02dbe903db5ac32e4dbacd183dd58ff4b5a175312c6ddaf28a',
    GF + 'notosansmono/OFL.txt': 'cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a',
    GF + 'notosansmono/NotoSansMono%5Bwdth,wght%5D.ttf': '2cb2adb378a8f574213e23df697050b83c54c27df465a2015552740b2769a081',
    GF + 'notosansarabic/OFL.txt': '07fc70bfeb985cc1a87a8587d0a0c80bab11c86c9dc3fd95b6f0cb332f983e96',
    GF + 'notosansarabic/NotoSansArabic%5Bwdth,wght%5D.ttf': '63111b5b2e074dd48cc67692e0a2726d86ee94c1c37fe8598257b7b4e87e869e',
    GF + 'notonaskharabic/OFL.txt': 'a7a5a25eb188bf1cd96982030d53e23c33485c69b1044a562254226857ee13af',
    GF + 'notonaskharabic/NotoNaskhArabic%5Bwght%5D.ttf': '67b5a525a661b607971fbd3f96a81b89d3a768e74534fca84f18ac97e6fab72f',
    GF + 'inter/OFL.txt': '5b9321a4298cfeb6b34354164a1c3afc3db114569984c502b9b35d988fd58c57',
    GF + 'inter/Inter%5Bopsz,wght%5D.ttf': '29160a80ff49ddcab2c97711247e08b1fab27a484a329ce8b813d820dc559031',
    GF + 'inter/Inter-Italic%5Bopsz,wght%5D.ttf': 'acd98e64795781b2058f07b18475e0ecee2a0fe2b42a49e2f9e37d0d6bf66ce6',
    GF + 'roboto/OFL.txt': '061402327a96aadb0bfb694a960ed289ecd38d383e396243831ab81feb109c41',
    GF + 'roboto/Roboto%5Bwdth,wght%5D.ttf': 'd7598e12c5dbef095ff8272cfc55da0250bd07fbdecbac8a530b9b277872a134',
    GF + 'roboto/Roboto-Italic%5Bwdth,wght%5D.ttf': '9725a847af6b460ffca162ae66d20dad48b01876137947180b42d7dcd7887182',
    GF + 'opensans/OFL.txt': 'fbbbcfef55318de350562559b671360de6d597112ecc5c73881b05092db89602',
    GF + 'opensans/OpenSans%5Bwdth,wght%5D.ttf': '36643644f318a812aab2d2ed3bb98f8cf0872527f835fe9398d95fe6b9adb878',
    GF + 'opensans/OpenSans-Italic%5Bwdth,wght%5D.ttf': 'fe269381e992f32e135801740998544d6235061e37c93ec067ad2be3edd5b17b',
    GF + 'montserrat/OFL.txt': '8b7141c03fa4f8d44e6345d5d4931709290f0f67875e452e95ac1fd3a027802e',
    GF + 'montserrat/Montserrat%5Bwght%5D.ttf': '0f7b311b2f3279e4eef9b2f968bcdbab6e28f4daeb1f049f4f278a902bcd82f7',
    GF + 'montserrat/Montserrat-Italic%5Bwght%5D.ttf': '51607f316bc020e59f03cbf51543eecffbea501c0b31d73e5b82927c5cca442c',
    GF + 'poppins/OFL.txt': '6be04893d770899a015649c7aa3b582f871b272f8747a92b78b17c3e5c8b2573',
    GF + 'poppins/Poppins-Light.ttf': '650ba57fa99d12ec40c31ccfb680be656be4497fbe14164617d67e32ffe9cd46',
    GF + 'poppins/Poppins-LightItalic.ttf': 'b8f9c5be59723fadf8e5447fa1245c2c53b60a3464a24d6ece9ee3c283d8917b',
    GF + 'poppins/Poppins-Regular.ttf': '7e65201e9b79159e2300267cc885e16c8dcef2424cdfa09a29bfb0980a94a7ba',
    GF + 'poppins/Poppins-Italic.ttf': '4fa76ae75b40f926420514044722cb97f32186cafd3b38263cc34dad7174d46d',
    GF + 'poppins/Poppins-Medium.ttf': '90373e7d838d32468438fc3e152dca0bdb12edcab99ea639f158790b1ba1fd05',
    GF + 'poppins/Poppins-MediumItalic.ttf': '765addf6c7c11ec3c54325cacd68cabd05df8e4b6455302d812a9b9bafd1c614',
    GF + 'poppins/Poppins-SemiBold.ttf': 'd3bf1bdaf0550e83da9ac0b1d1d9fe6db086835a83aa28578e609a394b9a0286',
    GF + 'poppins/Poppins-SemiBoldItalic.ttf': '16bb118aa232c9a13fa238027d24d7854dd1a1d9cbaf99b17fec4388d56b432c',
    GF + 'poppins/Poppins-Bold.ttf': '983676516167748b74de6f4771fb384c664fd913acb8b471122ecacf5da5ea6c',
    GF + 'poppins/Poppins-BoldItalic.ttf': '3572ac8116a0ac7317d342262b29937bcbaf94d8f03f90df6fe666fa7e2fb43a',
    GF + 'poppins/Poppins-ExtraBold.ttf': 'f2ab17c1a63a0ecc12c2461848fc8a469395e3cd2d641803e889c643d9f958e1',
    GF + 'poppins/Poppins-ExtraBoldItalic.ttf': 'dc00a2eb988373e9f4e99bf8ff76c6315ee21d36b341cbbff024e4c18cc7ac03',
    GF + 'nunito/OFL.txt': '580df76c95a1ec5ab878ceb25bb3d85c6a076804e9c970c8c6972aea775fdf65',
    GF + 'nunito/Nunito%5Bwght%5D.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
    GF + 'nunito/Nunito-Italic%5Bwght%5D.ttf': 'b520cc871868b0acfca1beda875df7f4a44ebce914f8a89f83977fc9c09529c8',
    RAW + 'adobe-fonts/source-sans/3.052R/LICENSE.md': '89ad2c4f66dd29127527493e729c31e731f111cf10faf5774c3db9275ed0c22c',
    GH + 'adobe-fonts/source-sans/releases/download/3.052R/WOFF-source-sans-3.052R.zip': '6b0006cd84d0bc0b7e4ca72e9530aaaeeb7a98f470b726bb2a803d4bb3849288',
    GF + 'notosans/OFL.txt': 'cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a',
    GF + 'notosans/NotoSans%5Bwdth,wght%5D.ttf': 'bfb7bb691513f12e734dc346c03a03f784912432d7e3fa8e56efcf906fe86b3d',
    GF + 'notosans/NotoSans-Italic%5Bwdth,wght%5D.ttf': '58e6e0ebd1931b29a365aa2d3e2ee9a9e831a3af7cf3ad1462d4e72154f0b291',
    GF + 'worksans/OFL.txt': '749aca05078664ce682dce1b1b10096ac397cb088c1a6df4e1bb56f0092a9272',
    GF + 'worksans/WorkSans%5Bwght%5D.ttf': 'f50f61f2ba738e239442d40bf1069adb195c224b6a5a73a581fc2f3ed62a9f63',
    GF + 'worksans/WorkSans-Italic%5Bwght%5D.ttf': '0a9f935ea490d3477fc97e40248f356c29bce11a1973939056c4316b122341ec',
    GF + 'notoserif/OFL.txt': 'cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a',
    GF + 'notoserif/NotoSerif%5Bwdth,wght%5D.ttf': '4d8e6761424656867019081a1a01336f3cb086982682698714054fc33f782713',
    GF + 'notoserif/NotoSerif-Italic%5Bwdth,wght%5D.ttf': 'e87acbc6c0efd0d9a20d6a8cbbda2b266c14be3a3a6f5af8ec9d7b2460570ad1',
    RAW + 'adobe-fonts/source-serif/4.005R/LICENSE.md': '75784a295293a8992f5a8d99210566e0064a012e6dab6731305e3787f15896c7',
    GH + 'adobe-fonts/source-serif/releases/download/4.005R/source-serif-4.005_WOFF.zip': '687254dbc6de2029506a986f37b97ea311949dffa91c89405cf0ee78bf17a8e0',
    GH + 'cyrealtype/Lora-Cyrillic/releases/download/v3.021/OFL.txt': '1d9a970809ac804b582a6ce7f0ebc4e7fefcbfd7ff6299cad35ee656a21be716',
    GH + 'cyrealtype/Lora-Cyrillic/releases/download/v3.021/Lora.zip': '19061972d1124d258dffd41f3ad12ce2db513f9b31fb98ece7afe7b538e8647f',
    RAW + 'clauseggers/Playfair/6e115d70ee7ff6ed887babf3829ccd1de65fd2bd/OFL.txt': 'e414e07f7a4da16ed47ebec80d52dd79f21d3ca42bc92385a755d8078a038814',
    RAW + 'clauseggers/Playfair/6e115d70ee7ff6ed887babf3829ccd1de65fd2bd/fonts/WOFF/PlayfairDisplay-Regular.woff': 'b2365ee39b5f7dc76ad688131a7a629325e0009e21a7ff6ccb4e5aa90bfa98d4',
    RAW + 'clauseggers/Playfair/6e115d70ee7ff6ed887babf3829ccd1de65fd2bd/fonts/WOFF/PlayfairDisplay-Italic.woff': '9a314aaabee2a59d308cb4fd585f513160b27102d51bd070570a03cb733d8e65',
    RAW + 'clauseggers/Playfair/6e115d70ee7ff6ed887babf3829ccd1de65fd2bd/fonts/WOFF/PlayfairDisplay-Bold.woff': 'f768b73ea589a7813140c5a32c1255432b9565329061a57752b2ecccdb0b313d',
    RAW + 'clauseggers/Playfair/6e115d70ee7ff6ed887babf3829ccd1de65fd2bd/fonts/WOFF/PlayfairDisplay-BoldItalic.woff': '3a0d87e5edb304f7fdb49c394ca6da1f5d83e2ec5d2e9d9f25659e91f70b4670',
    GF + 'caveat/OFL.txt': '1f9d81d094273d82f3898a1ee8b598a717d050ecbf5ff7bede105b704880157b',
    GF + 'caveat/Caveat%5Bwght%5D.ttf': '0bdb6b660482d31531b3945849fba5916b3ef8695da7024a9e6b9ee3c4157988',
    GF + 'pacifico/OFL.txt': 'a47e5daeda73568969395c656823102678f2eefb0d7d7ecb47aac4cc17e42204',
    GF + 'pacifico/Pacifico-Regular.ttf': '5b6c0d5334a7bf77dea52b975c5a0c408878c0f7115ed5b6fb151f634b7bf701',
    GF + 'carlito/OFL.txt': '58402f82a7c332a700294988fe7554fbb0a63a8d27ccc1ee3bbc640311990a00',
    GF + 'lato/OFL.txt': '74ba064d03f1f1c4a952da936c3eb71866c34404916734de3cae73b34357e59e',
    GF + 'merriweather/OFL.txt': '715bd349bfa6116f99e351e1548321dcfa25b91df65502d22ca8d624557697d2',
    GF + 'librebaskerville/OFL.txt': '3624eddd4c8f8a908130a417ae7cd089c9da69899c4e0ca1a5217d0a6fae16fd',
    GF + 'dancingscript/OFL.txt': '6f090277c00af96651ce6dbcc38ff1591047a3bffef486e80b6a32e8276a8201',
}

# Coverage labels in the manifest and the editor registry: every probe must be in the cmap.
PROBES = {'latin': [0x41, 0x7A, 0xE9], 'latin-ext': [0x141, 0x103, 0x10D, 0x151, 0x11F], 'arabic': [0x627, 0x644, 0x6CC]}


def face_file(family_id: str, weight: int, style: str, mode: str) -> str:
    # The committed Fontsource files keep their published names: they are 'latin' subsets only.
    return f'{family_id}-{"latin-" if mode == "keep" else ""}{weight}-{style}.woff'


class Fetcher:
    def __init__(self, cache: Path):
        self.cache = cache
        cache.mkdir(parents=True, exist_ok=True)

    def get(self, url: str) -> bytes:
        pin = PINS.get(url)
        path = self.cache / hashlib.sha256(url.encode()).hexdigest()
        if path.exists():
            data = path.read_bytes()
        else:
            print(f'  download {url}', file=sys.stderr)
            with urllib.request.urlopen(url, timeout=120) as response:  # noqa: S310 (pinned https URLs)
                data = response.read(64 * 1024 * 1024 + 1)
            if len(data) > 64 * 1024 * 1024:
                raise SystemExit(f'{url}: larger than 64 MB')
        digest = hashlib.sha256(data).hexdigest()
        if pin != digest:
            raise SystemExit(f'{url}\n  expected sha256 {pin}\n  got      {digest}')
        path.write_bytes(data)
        return data

    def member(self, zip_url: str, name: str) -> bytes:
        with zipfile.ZipFile(io.BytesIO(self.get(zip_url))) as z:
            info = z.getinfo(name)
            if info.file_size > 16 * 1024 * 1024:
                raise SystemExit(f'{zip_url}:{name} is too large')
            return z.read(info)


def reserved_names(licence: str) -> list[str]:
    """'with Reserved Font Name "Lato"', '... Name 'Source'', '... Name Libre Baskerville.'"""
    pattern = r'Reserved Font Names?\s+(?:[\'"“‘]([^\'"”’]+)[\'"”’]|([A-Z][\w ]*?)\.)'
    return sorted({(quoted or bare).strip() for quoted, bare in re.findall(pattern, licence)})


def lossless_woff(sfnt: bytes) -> bytes:
    """WOFF 1.0 container around an sfnt: every table is copied byte for byte (zlib only)."""
    flavor, num = struct.unpack('>4sH', sfnt[:6])
    entries = []
    for i in range(num):
        tag, checksum, offset, length = struct.unpack('>4sIII', sfnt[12 + 16 * i : 28 + 16 * i])
        if offset + length > len(sfnt):
            raise SystemExit('Truncated font table')
        entries.append((tag, checksum, sfnt[offset : offset + length]))
    entries.sort(key=lambda e: e[0])
    header_size = 44 + 20 * num
    directory, blobs, offset = b'', b'', header_size
    for tag, checksum, data in entries:
        packed = zlib.compress(data, 9)
        stored = packed if len(packed) < len(data) else data
        directory += struct.pack('>4sIIII', tag, offset, len(stored), len(data), checksum)
        padded = stored + b'\0' * (-len(stored) % 4)
        blobs += padded
        offset += len(padded)
    total_sfnt = 12 + 16 * num + sum(len(d) + (-len(d) % 4) for _, _, d in entries)
    header = struct.pack('>4s4sIHHIHHIIIII', b'wOFF', flavor, header_size + len(blobs), num, 0, total_sfnt, 1, 0, 0, 0, 0, 0, 0)
    woff = header + directory + blobs
    # Prove it is lossless: fontTools decodes the same table bytes.
    original, wrapped = SFNTReader(io.BytesIO(sfnt)), SFNTReader(io.BytesIO(woff))
    if sorted(original.keys()) != sorted(wrapped.keys()) or any(original[t] != wrapped[t] for t in original.keys()):
        raise SystemExit('WOFF wrapping changed a table')
    return woff


def set_names(font: TTFont, family: str, weight: int, italic: bool) -> None:
    """Names, weight class and style bits for a static instance (the family has no Reserved Font Name)."""
    style = WEIGHT_NAMES[weight]
    ribbi = weight in (400, 700)
    full_style = ('Italic' if style == 'Regular' else f'{style} Italic') if italic else style
    legacy_family = family if ribbi else f'{family} {style}'
    legacy_style = {(False, False): 'Regular', (False, True): 'Italic', (True, False): 'Bold', (True, True): 'Bold Italic'}[
        (weight == 700, italic)
    ]
    ps = f'{family.replace(" ", "")}-{full_style.replace(" ", "")}'
    version = font['name'].getDebugName(5) or 'Version 1.000'
    table = font['name']
    for rec in list(table.names):
        if rec.nameID in (1, 2, 3, 4, 6, 16, 17, 21, 22, 25):
            table.removeNames(nameID=rec.nameID)
    values = {1: legacy_family, 2: legacy_style, 3: f'{version.removeprefix("Version ")};{ps}', 4: f'{family} {full_style}', 6: ps}
    if not ribbi:
        values.update({16: family, 17: full_style})
    for name_id, value in values.items():
        table.setName(value, name_id, 3, 1, 0x409)
    os2 = font['OS/2']
    os2.usWeightClass = weight
    os2.fsSelection = (os2.fsSelection & ~0b1100001) | (1 if italic else 0) | (0b100000 if weight == 700 else 0) | (
        0b1000000 if weight == 400 and not italic else 0
    )
    font['head'].macStyle = (1 if weight == 700 else 0) | (2 if italic else 0)


def subset_font(font: TTFont, unicodes: str) -> bytes:
    options = subset.Options()
    options.layout_features = subset.Options().layout_features  # defaults: kern, liga, mark, Arabic forms, ...
    options.legacy_kern = True
    options.hinting = False
    options.name_IDs = ['*']
    options.notdef_outline = True
    options.flavor = 'woff'
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=subset.parse_unicodes(unicodes))
    subsetter.subset(font)
    font.flavor = 'woff'
    font.recalcTimestamp = False
    out = io.BytesIO()
    font.save(out)
    return out.getvalue()


def build_face(fetch: Fetcher, recipe: dict, family_name: str, weight: int, style: str) -> bytes:
    source = recipe['faces'][(weight, style)]
    mode = recipe['mode']
    if mode == 'upstream':
        return fetch.member(recipe['zip'], source) if 'zip' in recipe else fetch.get(source)
    if mode == 'wrap':
        return lossless_woff(fetch.member(recipe['zip'], source))
    font = TTFont(io.BytesIO(fetch.get(source)), recalcTimestamp=False)
    if mode == 'instance':
        axes = {a.axisTag: a for a in font['fvar'].axes}
        wght = axes['wght']
        if not wght.minValue <= weight <= wght.maxValue:
            raise SystemExit(f'{family_name}: weight {weight} outside {wght.minValue}-{wght.maxValue}')
        location = {tag: (weight if tag == 'wght' else a.defaultValue) for tag, a in axes.items()}
        font = instancer.instantiateVariableFont(font, location, static=True)
        if 'STAT' in font:
            del font['STAT']  # describes axes that no longer exist
        set_names(font, family_name, weight, style == 'italic')
    return subset_font(font, recipe['unicodes'])


def describe(data: bytes) -> dict:
    font = TTFont(io.BytesIO(data), lazy=True)
    cmap = font.getBestCmap() or {}
    if 'fvar' in font:
        raise SystemExit('A variable font reached the output')
    return {
        'postscriptName': font['name'].getDebugName(6),
        'version': (font['name'].getDebugName(5) or '').split(';')[0].strip(),
        'coverage': [script for script, probes in PROBES.items() if all(cp in cmap for cp in probes)],
    }


def to_json(value) -> str:
    """Indented JSON with scalar arrays on one line, as Prettier formats it (npm run format leaves it alone)."""
    text = json.dumps(value, indent=2, ensure_ascii=False)
    return re.sub(r'\[[^\[\]{}]*\]', lambda m: json.dumps(json.loads(m.group(0)), ensure_ascii=False), text) + '\n'


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--cache', type=Path, default=Path(tempfile.gettempdir()) / 'pdf-nova-font-sources')
    args = parser.parse_args()
    fetch = Fetcher(args.cache)
    manifest = []
    total = 0
    for family_id, recipe in FAMILIES.items():
        mode = recipe['mode']
        directory = OUT / family_id
        directory.mkdir(parents=True, exist_ok=True)
        licence = fetch.get(recipe['license']).decode('utf-8')
        if mode != 'keep':
            for stale in directory.iterdir():
                stale.unlink()
        (directory / 'OFL.txt').write_text(licence, encoding='utf-8', newline='\n')
        if 'SIL Open Font License' not in licence or 'Version 1.1' not in licence:
            raise SystemExit(f'{family_id}: licence is not OFL 1.1')
        rfn = reserved_names(licence)
        if rfn and mode in ('instance', 'subset'):
            raise SystemExit(f'{family_id}: Reserved Font Name {rfn}; must not be modified under its name')
        faces, coverage, versions = [], None, set()
        name = family_id.replace('-', ' ').title()
        for weight, style in sorted(recipe['faces']):
            file = face_file(family_id, weight, style, mode)
            if mode == 'keep':
                data = (directory / file).read_bytes()
            else:
                data = build_face(fetch, recipe, name, weight, style)
                (directory / file).write_bytes(data)
            if data[:4] != b'wOFF':
                raise SystemExit(f'{file}: not WOFF 1.0')
            info = describe(data)
            face_coverage = set(info.pop('coverage'))
            coverage = face_coverage if coverage is None else coverage & face_coverage
            versions.add(info.pop('version'))
            faces.append({'file': file, 'weight': weight, 'style': style, 'bytes': len(data), **info})
            total += len(data)
            print(f'{file:44} {len(data):>8,} B  {info["postscriptName"]}  {"+".join(sorted(face_coverage))}')
        manifest.append(
            {
                'id': family_id,
                'version': ', '.join(sorted(versions)),
                'method': mode if mode != 'keep' else 'fontsource-5.3.0-latin',
                'license': 'OFL-1.1',
                'licenseFiles': ['OFL.txt', 'LICENSE'] if mode == 'keep' else ['OFL.txt'],
                'reservedFontNames': rfn,
                'source': 'Fontsource 5.3.0' if mode == 'keep' else recipe.get('zip') or next(iter(recipe['faces'].values())).rsplit('/', 1)[0],
                'coverage': sorted(coverage, key=list(PROBES).index),
                'faces': faces,
            }
        )
    (OUT / 'manifest.json').write_text(to_json(manifest), encoding='utf-8', newline='\n')
    print(f'{sum(len(f["faces"]) for f in manifest)} faces, {total:,} bytes', file=sys.stderr)


if __name__ == '__main__':
    main()
